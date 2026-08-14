import { randomBytes, createHash } from 'node:crypto';

/** The raw token — this is what goes in the emailed link. Never stored. */
export function generateRawToken(): string {
  return randomBytes(32).toString('hex');
}

/** Only this hash is stored, so a database leak doesn't leak usable tokens. */
export function hashToken(rawToken: string): string {
  return createHash('sha256').update(rawToken).digest('hex');
}
