import type { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import User, { type IUser } from '../models/User.js';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt.js';
import { generateRawToken, hashToken } from '../utils/tokens.js';
import { sendMail, verificationEmail, passwordResetEmail } from '../services/email.js';

const ACCESS_COOKIE = 'accessToken';
const REFRESH_COOKIE = 'refreshToken';
const isProd = process.env.NODE_ENV === 'production';
const CLIENT_URL = process.env.CLIENT_URL ?? 'http://localhost:5173';

const FIFTEEN_MINUTES_MS = 15 * 60 * 1000;
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

function cookieOptions(maxAgeMs: number) {
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: 'strict' as const,
    maxAge: maxAgeMs,
    path: '/',
  };
}

function setAuthCookies(res: Response, accessToken: string, refreshToken: string): void {
  res.cookie(ACCESS_COOKIE, accessToken, cookieOptions(FIFTEEN_MINUTES_MS));
  res.cookie(REFRESH_COOKIE, refreshToken, cookieOptions(THIRTY_DAYS_MS));
}

function clearAuthCookies(res: Response): void {
  res.clearCookie(ACCESS_COOKIE, { path: '/' });
  res.clearCookie(REFRESH_COOKIE, { path: '/' });
}

function publicUser(user: IUser) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    avatarUrl: user.avatarUrl,
    theme: user.theme,
    isEmailVerified: user.isEmailVerified,
    gardenPoints: user.gardenPoints,
    createdAt: user.createdAt,
  };
}

async function issueSession(user: IUser, userAgent: string | undefined): Promise<{ accessToken: string; refreshToken: string }> {
  const accessToken = signAccessToken(user._id);
  const refreshToken = signRefreshToken(user._id);
  user.refreshTokens.push({
    tokenHash: hashToken(refreshToken),
    userAgent,
    createdAt: new Date(),
    expiresAt: new Date(Date.now() + THIRTY_DAYS_MS),
  });
  await user.save();
  return { accessToken, refreshToken };
}

export async function register(req: Request, res: Response): Promise<void> {
  const { name, email, password } = req.body as { name: string; email: string; password: string };

  const existing = await User.findOne({ email });
  if (existing) {
    res.status(409).json({
      success: false,
      error: { message: 'An account with this email already exists', code: 'EMAIL_TAKEN' },
    });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const rawVerifyToken = generateRawToken();

  const user = await User.create({
    name,
    email,
    passwordHash,
    emailVerificationTokenHash: hashToken(rawVerifyToken),
    emailVerificationExpires: new Date(Date.now() + 24 * 60 * 60 * 1000),
  });

  const verifyUrl = `${CLIENT_URL}/verify-email/${rawVerifyToken}`;
  const { subject, html } = verificationEmail(user.name, verifyUrl);
  void sendMail({ to: user.email, subject, html });

  const { accessToken, refreshToken } = await issueSession(user, req.get('user-agent'));
  setAuthCookies(res, accessToken, refreshToken);
  res.status(201).json({ success: true, data: { user: publicUser(user) } });
}

/**
 * No form, no password — creates an account with a generated placeholder
 * email and drops straight into a real session. This is what "Get started"
 * on the landing page calls. The account is completely real (same schema,
 * same JWT session, same database row) — the only thing missing is a login
 * screen. See docs/01-architecture.md for why this replaced register/login
 * as the primary way in.
 */
export async function startGuestSession(req: Request, res: Response): Promise<void> {
  const placeholderEmail = `guest-${generateRawToken().slice(0, 20)}@guest.bloom.local`;

  const user = await User.create({
    name: 'Friend',
    email: placeholderEmail,
    authProvider: 'guest',
    isEmailVerified: true, // nothing to verify for an account with no real email
  });

  const { accessToken, refreshToken } = await issueSession(user, req.get('user-agent'));
  setAuthCookies(res, accessToken, refreshToken);
  res.status(201).json({ success: true, data: { user: publicUser(user) } });
}

export async function login(req: Request, res: Response): Promise<void> {
  const { email, password } = req.body as { email: string; password: string };

  const user = await User.findOne({ email }).select(
    '+passwordHash +refreshTokens +failedLoginAttempts +lockUntil',
  );

  const genericError = () =>
    res.status(401).json({
      success: false,
      error: { message: 'Incorrect email or password', code: 'INVALID_CREDENTIALS' },
    });

  if (!user || !user.passwordHash) {
    genericError();
    return;
  }

  if (user.lockUntil && user.lockUntil > new Date()) {
    res.status(423).json({
      success: false,
      error: { message: 'Too many failed attempts. Try again in a few minutes.', code: 'ACCOUNT_LOCKED' },
    });
    return;
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatches) {
    user.failedLoginAttempts += 1;
    if (user.failedLoginAttempts >= 5) {
      user.lockUntil = new Date(Date.now() + FIFTEEN_MINUTES_MS);
      user.failedLoginAttempts = 0;
    }
    await user.save();
    genericError();
    return;
  }

  user.failedLoginAttempts = 0;
  user.lockUntil = undefined;

  const { accessToken, refreshToken } = await issueSession(user, req.get('user-agent'));
  setAuthCookies(res, accessToken, refreshToken);
  res.json({ success: true, data: { user: publicUser(user) } });
}

export async function logout(req: Request, res: Response): Promise<void> {
  const refreshToken = req.cookies?.[REFRESH_COOKIE] as string | undefined;
  if (refreshToken) {
    try {
      const { sub } = verifyRefreshToken(refreshToken);
      await User.updateOne(
        { _id: sub },
        { $pull: { refreshTokens: { tokenHash: hashToken(refreshToken) } } },
      );
    } catch {
      // Token already invalid or expired — nothing to revoke.
    }
  }
  clearAuthCookies(res);
  res.json({ success: true, data: { message: 'Logged out' } });
}

export async function refresh(req: Request, res: Response): Promise<void> {
  const refreshToken = req.cookies?.[REFRESH_COOKIE] as string | undefined;
  if (!refreshToken) {
    res.status(401).json({ success: false, error: { message: 'Not authenticated', code: 'UNAUTHENTICATED' } });
    return;
  }

  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    clearAuthCookies(res);
    res.status(401).json({ success: false, error: { message: 'Session expired', code: 'TOKEN_INVALID' } });
    return;
  }

  const tokenHash = hashToken(refreshToken);
  const user = await User.findById(payload.sub).select('+refreshTokens');
  const storedToken = user?.refreshTokens.find((t) => t.tokenHash === tokenHash);

  if (!user || !storedToken) {
    // The token was valid JWT-wise but isn't in the allow-list — either it
    // was already rotated out, or someone replayed an old one. Either way,
    // revoke every session on this account as a precaution.
    if (user) {
      user.refreshTokens = [];
      await user.save();
    }
    clearAuthCookies(res);
    res.status(401).json({ success: false, error: { message: 'Session expired', code: 'TOKEN_REUSE_DETECTED' } });
    return;
  }

  user.refreshTokens = user.refreshTokens.filter((t) => t.tokenHash !== tokenHash);
  const { accessToken, refreshToken: newRefreshToken } = await issueSession(user, req.get('user-agent'));
  setAuthCookies(res, accessToken, newRefreshToken);
  res.json({ success: true, data: { message: 'Refreshed' } });
}

export async function me(req: Request, res: Response): Promise<void> {
  const user = await User.findById(req.userId);
  if (!user) {
    res.status(404).json({ success: false, error: { message: 'User not found', code: 'NOT_FOUND' } });
    return;
  }
  res.json({ success: true, data: { user: publicUser(user) } });
}

export async function verifyEmail(req: Request, res: Response): Promise<void> {
  const tokenHash = hashToken(Array.isArray(req.params.token) ? req.params.token[0] : req.params.token ?? '');

  const user = await User.findOne({
    emailVerificationTokenHash: tokenHash,
    emailVerificationExpires: { $gt: new Date() },
  }).select('+emailVerificationTokenHash +emailVerificationExpires');

  if (!user) {
    res.status(400).json({
      success: false,
      error: { message: 'Invalid or expired verification link', code: 'TOKEN_INVALID' },
    });
    return;
  }

  user.isEmailVerified = true;
  user.emailVerificationTokenHash = undefined;
  user.emailVerificationExpires = undefined;
  await user.save();

  res.json({ success: true, data: { message: 'Email verified' } });
}

export async function forgotPassword(req: Request, res: Response): Promise<void> {
  const { email } = req.body as { email: string };
  const user = await User.findOne({ email });

  // Always 200, regardless of whether the account exists — this endpoint
  // otherwise becomes a way to check which emails have Bloom accounts.
  if (user) {
    const rawToken = generateRawToken();
    user.passwordResetTokenHash = hashToken(rawToken);
    user.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000);
    await user.save();

    const resetUrl = `${CLIENT_URL}/reset-password/${rawToken}`;
    const { subject, html } = passwordResetEmail(user.name, resetUrl);
    void sendMail({ to: user.email, subject, html });
  }

  res.json({ success: true, data: { message: 'If that email exists, a reset link has been sent.' } });
}

export async function resetPassword(req: Request, res: Response): Promise<void> {
  const tokenHash = hashToken(Array.isArray(req.params.token) ? req.params.token[0] : req.params.token ?? '');
  const { password } = req.body as { password: string };

  const user = await User.findOne({
    passwordResetTokenHash: tokenHash,
    passwordResetExpires: { $gt: new Date() },
  }).select('+passwordResetTokenHash +passwordResetExpires +refreshTokens');

  if (!user) {
    res.status(400).json({
      success: false,
      error: { message: 'Invalid or expired reset link', code: 'TOKEN_INVALID' },
    });
    return;
  }

  user.passwordHash = await bcrypt.hash(password, 12);
  user.passwordResetTokenHash = undefined;
  user.passwordResetExpires = undefined;
  // A password reset is also a "log out everywhere" — if the account was
  // compromised, this ends the attacker's session along with everyone else's.
  user.refreshTokens = [];
  await user.save();

  res.json({ success: true, data: { message: 'Password reset — please log in again.' } });
}
