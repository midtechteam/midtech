const API_BASE = import.meta.env.VITE_API_URL || '/api/v1';
const CACHE_PREFIX = 'mid_content_cache_';

export function getCachedData<T>(key: string): T | undefined {
  if (typeof window === 'undefined' || !window.localStorage) return undefined;
  try {
    const item = localStorage.getItem(`${CACHE_PREFIX}${key}`);
    if (!item) return undefined;
    const parsed = JSON.parse(item);
    return parsed?.data as T;
  } catch {
    return undefined;
  }
}

export function setCachedData<T>(key: string, data: T): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    if (data !== undefined && data !== null) {
      localStorage.setItem(
        `${CACHE_PREFIX}${key}`,
        JSON.stringify({ data, timestamp: Date.now() })
      );
    }
  } catch (err) {
    console.warn(`Failed to persist cache for ${key}:`, err);
  }
}

export function clearCachedData(key: string): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    localStorage.removeItem(`${CACHE_PREFIX}${key}`);
  } catch {}
}

export async function apiFetch<T>(
  endpoint: string,
  options?: RequestInit,
): Promise<T> {
  const url = `${API_BASE}${endpoint}`;
  const res = await fetch(url, {
    cache: 'no-cache',
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(errorBody.detail || `Request failed: ${res.status}`);
  }

  return res.json() as Promise<T>;
}

export function getAuthHeaders(token: string): HeadersInit {
  return {
    Authorization: `Bearer ${token}`,
  };
}
