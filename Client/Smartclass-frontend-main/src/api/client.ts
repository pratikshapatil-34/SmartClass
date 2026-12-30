
import axios from 'axios';

const baseURL =
  import.meta.env.VITE_API_BASE_URL?.trim() ||
  'http://localhost:5000/api';

export const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function getApiErrorMessage(
  error: unknown,
  fallback: string
): string {
  if (axios.isAxiosError(error)) {
    return (
      (typeof error.response?.data?.message === 'string' &&
        error.response.data.message) ||
      fallback
    );
  }

  return fallback;
}
