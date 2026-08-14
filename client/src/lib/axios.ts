import axios, { type AxiosError } from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000/api',
  withCredentials: true,
});

let isRefreshing = false;
let pendingRequests: Array<() => void> = [];

// Access tokens are short-lived (15 min) on purpose. Rather than making every
// feature remember to handle a 401, one interceptor retries the original
// request once after a silent refresh. Concurrent requests that all 401 at
// once queue behind a single refresh call instead of each firing their own.
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const { config, response } = error;
    if (response?.status !== 401 || !config || config.url === '/auth/refresh') {
      throw error;
    }

    if (isRefreshing) {
      await new Promise<void>((resolve) => pendingRequests.push(resolve));
      return api(config);
    }

    isRefreshing = true;
    try {
      await api.post('/auth/refresh');
      pendingRequests.forEach((resolve) => resolve());
      pendingRequests = [];
      return api(config);
    } catch (refreshError) {
      pendingRequests = [];
      throw refreshError;
    } finally {
      isRefreshing = false;
    }
  },
);
