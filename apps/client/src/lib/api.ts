import type { ApiResponse } from '@vietcraft/shared';

const API_BASE = '/api/v1';

export async function apiGet<T>(path: string): Promise<ApiResponse<T>> {
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers: {
      Accept: 'application/json',
    },
  });
  return (await response.json()) as ApiResponse<T>;
}

export async function apiPost<T, B = unknown>(path: string, body: B): Promise<ApiResponse<T>> {
  const response = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(body),
  });
  return (await response.json()) as ApiResponse<T>;
}
