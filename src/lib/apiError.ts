/**
 * Get a user-friendly message from an API error (axios or backend).
 * Handles backend { detail: string }, validation messages, and network errors.
 */
export function getApiErrorMessage(
  err: unknown,
  fallback = 'Something went wrong. Please try again.'
): string {
  const anyErr = err as {
    response?: { data?: { detail?: string | string[] }; status?: number };
    message?: string;
    code?: string;
  };
  const data = anyErr?.response?.data as { detail?: unknown; error?: unknown; message?: string } | undefined;
  const detail = data?.detail;
  if (typeof detail === 'string') return detail;
  if (data?.error != null && typeof data.error === 'string') return data.error;
  if (typeof data?.message === 'string' && data.message.length > 0) return data.message;
  if (Array.isArray(detail)) return detail.join('. ');
  if (anyErr?.response?.status === 401) return 'Invalid email or password.';
  if (anyErr?.response?.status === 403) return 'You do not have permission.';
  if (anyErr?.response?.status === 404) return 'Resource not found.';
  if (anyErr?.message) {
    if (anyErr.code === 'ERR_NETWORK' || anyErr.message === 'Network Error')
      return 'Cannot reach the API. For production: set apiBaseUrl in /config.json to your backend URL (e.g. https://your-api.com), or build with VITE_API_BASE_URL. Ensure backend CORS allows this origin.';
    return anyErr.message;
  }
  return fallback;
}
