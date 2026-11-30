import { handleDemoRequest } from './demoStore';

const API_BASE = import.meta.env.VITE_API_URL || '';

function getStoredToken() {
  return localStorage.getItem('foundlium_token');
}

function shouldUseStandaloneDemo() {
  if (import.meta.env.VITE_DEMO_MODE === 'true') return true;
  if (!API_BASE && typeof window !== 'undefined') {
    const host = window.location.hostname;
    if (host.endsWith('.vercel.app')) return true;
  }
  return false;
}

async function request(path, options = {}) {
  if (shouldUseStandaloneDemo()) {
    return handleDemoRequest(path, options);
  }

  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers
    });

    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return handleDemoRequest(path, options);
    }

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error(data.message || 'Request failed');
      error.status = response.status;
      error.errors = data.errors;
      throw error;
    }
    return data;
  } catch (err) {
    if (err && typeof err.status === 'number') {
      throw err;
    }
    return handleDemoRequest(path, options);
  }
}

export const apiClient = {
  get: (path) => request(path, { method: 'GET' }),
  post: (path, body) => request(path, { method: 'POST', body: JSON.stringify(body) }),
  put: (path, body) => request(path, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (path) => request(path, { method: 'DELETE' })
};
