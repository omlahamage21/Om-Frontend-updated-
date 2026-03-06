/**
 * Backend API base URL – single source for all requests to the backend.
 * Value is read only from .env: VITE_API_BASE_URL (no trailing slash).
 * Set it in gympoint/.env for local and production.
 */
const API_BASE_URL =
  typeof import.meta.env.VITE_API_BASE_URL === 'string' && import.meta.env.VITE_API_BASE_URL.trim() !== ''
    ? import.meta.env.VITE_API_BASE_URL.trim().replace(/\/$/, '')
    : 'http://localhost:8000';

export default API_BASE_URL;
