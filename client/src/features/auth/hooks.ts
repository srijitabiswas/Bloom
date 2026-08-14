import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { startGuestSessionRequest, fetchCurrentUser } from './api';
import type { User } from '../../types';

const CURRENT_USER_KEY = ['currentUser'];

export function useCurrentUser() {
  return useQuery({
    queryKey: CURRENT_USER_KEY,
    queryFn: fetchCurrentUser,
    staleTime: 5 * 60 * 1000,
  });
}

export function useStartGuestSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: startGuestSessionRequest,
    onSuccess: (user: User) => queryClient.setQueryData(CURRENT_USER_KEY, user),
  });
}
