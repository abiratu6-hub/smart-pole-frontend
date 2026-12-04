import type {
  Alert,
  AlertStatus,
  AuthSession,
  AuthStatus,
  Command,
  Pole,
  Reading,
  SendCommandRequest,
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '';
const TOKEN_STORAGE_KEY = 'smart_pole_auth_token';
const USER_STORAGE_KEY = 'smart_pole_auth_user';

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(message: string, status: number, code = 'API_ERROR') {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function getStoredUsername(): string | null {
  try {
    return localStorage.getItem(USER_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function saveAuthSession(session: AuthSession): void {
  try {
    localStorage.setItem(TOKEN_STORAGE_KEY, session.token);
    localStorage.setItem(USER_STORAGE_KEY, session.username);
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

export function clearAuthSession(): void {
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

async function request<T>(path: string, init?: RequestInit, authenticated = true): Promise<T> {
  const token = authenticated ? getStoredToken() : null;
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init?.headers,
    },
  });

  if (!response.ok) {
    const raw = await response.text();
    let message = raw || `Request failed (${response.status})`;
    let code = 'API_ERROR';
    try {
      const parsed = JSON.parse(raw) as { error?: { code?: string; message?: string } };
      if (parsed?.error?.message) {
        message = parsed.error.message;
      }
      if (parsed?.error?.code) {
        code = parsed.error.code;
      }
    } catch {
      // Keep plain-text fallback
    }
    throw new ApiError(message, response.status, code);
  }

  return response.json() as Promise<T>;
}

export const poleApi = {
  getAuthStatus: () => request<AuthStatus>('/api/v1/auth/status', undefined, false),

  setupAdmin: (username: string, password: string) =>
    request<AuthSession>(
      '/api/v1/auth/setup',
      {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      },
      false,
    ),

  login: (username: string, password: string) =>
    request<AuthSession>(
      '/api/v1/auth/login',
      {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      },
      false,
    ),

  getPoles: () =>
    request<{ poles: Pole[]; count: number }>('/api/v1/poles').then((r) => r.poles),

  getReadings: (poleId: string, limit = 50) =>
    request<{ readings: Reading[]; count: number }>(
      `/api/v1/poles/${encodeURIComponent(poleId)}/readings?limit=${limit}`,
    ).then((r) => r.readings),

  sendCommand: (poleId: string, payload: SendCommandRequest) => {
    const idempotencyKey =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `cmd-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

    return request<{ command: Command }>(
      `/api/v1/poles/${encodeURIComponent(poleId)}/commands`,
      {
        method: 'POST',
        headers: { 'Idempotency-Key': idempotencyKey },
        body: JSON.stringify(payload),
      },
    ).then((r) => r.command);
  },

  getAlerts: (params?: { status?: AlertStatus; pole_id?: string; limit?: number }) => {
    const search = new URLSearchParams();
    if (params?.status) search.set('status', params.status);
    if (params?.pole_id) search.set('pole_id', params.pole_id);
    if (params?.limit) search.set('limit', String(params.limit));
    const query = search.toString();
    return request<{ alerts: Alert[]; count: number }>(
      `/api/v1/alerts${query ? `?${query}` : ''}`,
    ).then((r) => r.alerts);
  },

  updateAlert: (alertId: string, status: 'ACKNOWLEDGED' | 'RESOLVED') =>
    request<{ alert: Alert }>(`/api/v1/alerts/${encodeURIComponent(alertId)}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }).then((r) => r.alert),
};
