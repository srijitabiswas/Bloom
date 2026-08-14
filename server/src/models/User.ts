import { Schema, model, type Document } from 'mongoose';

export type AuthProvider = 'local' | 'google' | 'guest';
export type ThemeName = 'light' | 'dark' | 'cream' | 'lavender' | 'pink' | 'sage';

interface IRefreshToken {
  tokenHash: string;
  userAgent?: string;
  createdAt: Date;
  expiresAt: Date;
}

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash?: string;
  authProvider: AuthProvider;
  googleId?: string;
  avatarUrl?: string;

  isEmailVerified: boolean;
  emailVerificationTokenHash?: string;
  emailVerificationExpires?: Date;
  passwordResetTokenHash?: string;
  passwordResetExpires?: Date;

  refreshTokens: IRefreshToken[];
  failedLoginAttempts: number;
  lockUntil?: Date;

  gardenPoints: number;
  theme: ThemeName;
  notificationPreferences: {
    email: boolean;
    reminders: boolean;
  };

  createdAt: Date;
  updatedAt: Date;
}

const refreshTokenSchema = new Schema<IRefreshToken>(
  {
    tokenHash: { type: String, required: true },
    userAgent: String,
    createdAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, required: true },
  },
  { _id: false },
);

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    // select: false on every sensitive field below — a plain find()/findById()
    // never returns these; callers must opt in with .select('+passwordHash') etc.
    passwordHash: { type: String, select: false },
    authProvider: { type: String, enum: ['local', 'google', 'guest'], default: 'local' },
    googleId: { type: String, index: true, sparse: true },
    avatarUrl: String,

    isEmailVerified: { type: Boolean, default: false },
    emailVerificationTokenHash: { type: String, select: false },
    emailVerificationExpires: { type: Date, select: false },
    passwordResetTokenHash: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },

    refreshTokens: { type: [refreshTokenSchema], select: false, default: [] },
    failedLoginAttempts: { type: Number, default: 0, select: false },
    lockUntil: { type: Date, select: false },

    gardenPoints: { type: Number, default: 0, min: 0 },
    theme: {
      type: String,
      enum: ['light', 'dark', 'cream', 'lavender', 'pink', 'sage'],
      default: 'cream',
    },
    notificationPreferences: {
      email: { type: Boolean, default: true },
      reminders: { type: Boolean, default: true },
    },
  },
  { timestamps: true },
);

export default model<IUser>('User', userSchema);
