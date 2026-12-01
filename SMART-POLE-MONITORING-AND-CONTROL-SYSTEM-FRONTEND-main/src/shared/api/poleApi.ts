import type { Pole, Telemetry, TelemetryInput } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '';

async function request<T>(path: string, init?: RequestInit): Promise<{ data: T }> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...init?.headers,
    },
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Request failed (${response.status})`);
  }

  return response.json() as Promise<{ data: T }>;
}

export const poleApi = {
  getPoles: () => request<Pole[]>('/api/poles').then((r) => r.data),
  getTelemetry: (poleId: number) =>
    request<Telemetry[]>(`/api/poles/${poleId}/telemetry`).then((r) => r.data),
  createTelemetry: (poleId: number, telemetry: TelemetryInput) =>
    request<Telemetry>(`/api/poles/${poleId}/telemetry`, {
      method: 'POST',
      body: JSON.stringify(telemetry),
    }).then((r) => r.data),
};
