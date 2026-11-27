const STORAGE_KEY_BASE_URL = 'trafficsense_api_base_url';

export function getApiBaseUrl() {
  const override = typeof window !== 'undefined' ? window.localStorage.getItem(STORAGE_KEY_BASE_URL) : null;
  const envUrl = import.meta.env.VITE_API_BASE_URL;
  const raw = override || envUrl || 'http://localhost:8000';
  return raw.replace(/\/+$/, '');
}

export function setApiBaseUrl(url) {
  if (typeof window === 'undefined') return;
  const cleaned = (url || '').trim().replace(/\/+$/, '');
  if (!cleaned) {
    window.localStorage.removeItem(STORAGE_KEY_BASE_URL);
  } else {
    window.localStorage.setItem(STORAGE_KEY_BASE_URL, cleaned);
  }
}

export class ApiError extends Error {
  constructor(message, { status = 0, isNetworkError = false, endpoint = '' } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.isNetworkError = isNetworkError;
    this.endpoint = endpoint;
  }
}

export async function apiRequest(path, options = {}) {
  const baseUrl = getApiBaseUrl();
  const url = `${baseUrl}${path.startsWith('/') ? path : `/${path}`}`;
  const controller = new AbortController();
  const timeoutMs = options.timeoutMs ?? 4000;
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(options.headers || {}),
  };

  try {
    const response = await fetch(url, {
      ...options,
      headers,
      signal: controller.signal,
    });

    if (!response.ok) {
      let detail = `HTTP ${response.status}`;
      try {
        const body = await response.json();
        detail = body.detail || body.message || detail;
      } catch {
        // ignore non-json error body
      }
      throw new ApiError(detail, { status: response.status, isNetworkError: false, endpoint: url });
    }

    if (response.status === 204) return null;
    return await response.json();
  } catch (err) {
    if (err instanceof ApiError) throw err;
    throw new ApiError(
      err?.name === 'AbortError'
        ? `Request to ${url} timed out (${timeoutMs}ms)`
        : `FastAPI backend unreachable at ${baseUrl}`,
      { status: 0, isNetworkError: true, endpoint: url }
    );
  } finally {
    clearTimeout(timer);
  }
}

export async function checkBackendHealth() {
  try {
    const data = await apiRequest('/health', { method: 'GET', timeoutMs: 2500 });
    return {
      connected: true,
      baseUrl: getApiBaseUrl(),
      details: data,
      checkedAt: new Date().toISOString(),
    };
  } catch (err) {
    return {
      connected: false,
      baseUrl: getApiBaseUrl(),
      error: err.message,
      checkedAt: new Date().toISOString(),
    };
  }
}
