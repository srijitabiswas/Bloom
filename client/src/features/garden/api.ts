import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/axios';
import type { ApiSuccess, GardenState } from '../../types';

async function fetchGarden(): Promise<GardenState> {
  const { data } = await api.get<ApiSuccess<GardenState>>('/garden');
  return data.data;
}

export function useGarden() {
  return useQuery({ queryKey: ['garden'], queryFn: fetchGarden });
}
