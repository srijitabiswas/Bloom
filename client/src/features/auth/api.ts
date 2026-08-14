import { api } from '../../lib/axios';
import type { ApiSuccess, User } from '../../types';

/**
 * No form — creates a real account with a generated placeholder email and
 * returns a logged-in session. This is what "Get started" calls.
 */
export async function startGuestSessionRequest(): Promise<User> {
  const { data } = await api.post<ApiSuccess<{ user: User }>>('/auth/guest');
  return data.data.user;
}

export async function fetchCurrentUser(): Promise<User | null> {
  try {
    const { data } = await api.get<ApiSuccess<{ user: User }>>('/auth/me');
    return data.data.user;
  } catch {
    return null;
  }
}
