import jwt from 'jsonwebtoken';
import type { Types } from 'mongoose';

function requireSecret(name: string, value: string | undefined): string {
  if (value) return value;
  if (process.env.NODE_ENV === 'production') {
    throw new Error(`${name} must be set in production`);
  }
  console.warn(
    `[auth] ${name} is not set — using an insecure development default. Set a real value in .env before deploying.`,
  );
  return `dev-only-insecure-default-${name.toLowerCase()}`;
}

const ACCESS_SECRET = requireSecret('JWT_ACCESS_SECRET', process.env.JWT_ACCESS_SECRET);
const REFRESH_SECRET = requireSecret('JWT_REFRESH_SECRET', process.env.JWT_REFRESH_SECRET);
const ACCESS_EXPIRES_IN = process.env.JWT_ACCESS_EXPIRES_IN ?? '15m';
const REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN ?? '30d';

export interface AccessTokenPayload {
  sub: string;
}

export function signAccessToken(userId: Types.ObjectId | string): string {
  return jwt.sign({ sub: userId.toString() }, ACCESS_SECRET, {
    expiresIn: ACCESS_EXPIRES_IN,
  } as jwt.SignOptions);
}

export function signRefreshToken(userId: Types.ObjectId | string): string {
  return jwt.sign({ sub: userId.toString() }, REFRESH_SECRET, {
    expiresIn: REFRESH_EXPIRES_IN,
  } as jwt.SignOptions);
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  return jwt.verify(token, ACCESS_SECRET) as AccessTokenPayload;
}

export function verifyRefreshToken(token: string): AccessTokenPayload {
  return jwt.verify(token, REFRESH_SECRET) as AccessTokenPayload;
}
