import { isAxiosError } from 'axios';
import type { ApiError } from '../types';

export function getErrorMessage(error: unknown): string {
  if (isAxiosError<ApiError>(error) && error.response?.data?.error?.message) {
    return error.response.data.error.message;
  }
  if (error instanceof Error) return error.message;
  return 'Something went wrong. Please try again.';
}
