/**
 * Backend API base URL – single source for all requests.
 * Can be set from .env (build time) or /config.json (runtime, for deployment without rebuild).
 */

const fromEnv =
  typeof import.meta.env.VITE_API_BASE_URL === 'string' && import.meta.env.VITE_API_BASE_URL.trim() !== ''
    ? import.meta.env.VITE_API_BASE_URL.trim().replace(/\/$/, '')
    : 'http://localhost:8000';

let apiBaseUrl = fromEnv;

export function getApiBaseUrl(): string {
  return apiBaseUrl;
}

export function setApiBaseUrl(url: string): void {
  const trimmed = typeof url === 'string' ? url.trim().replace(/\/$/, '') : '';
  if (trimmed) apiBaseUrl = trimmed;
}

/**
 * Resolve API URL: fetch /config.json at runtime (for deployment).
 * If config.json has apiBaseUrl, use it; otherwise use .env value.
 */
export async function resolveApiBaseUrl(): Promise<string> {
  try {
    const base = typeof window !== 'undefined' && window.location?.origin ? window.location.origin : '';
    const res = await fetch(`${base}/config.json`, { cache: 'no-store' });
    if (!res.ok) return getApiBaseUrl();
    const data = (await res.json()) as { apiBaseUrl?: string };
    if (data && typeof data.apiBaseUrl === 'string' && data.apiBaseUrl.trim() !== '') {
      const url = data.apiBaseUrl.trim().replace(/\/$/, '');
      setApiBaseUrl(url);
      return url;
    }
  } catch {
    // ignore
  }
  return getApiBaseUrl();
}

