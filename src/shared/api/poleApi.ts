
import type { Pole, Telemetry, TelemetryInput } from '../types';

const USE_MOCK_DATA = true;

const mockPoles: Pole[] = Array.from({ length: 100 }, (_, index) => ({
  id: index + 1,
  name: `Pole ${index + 1}`,
  pole_code: `P${String(index + 1).padStart(3, '0')}`,
  location_description: `Zone ${Math.ceil((index + 1) / 10)}`,
  status: index % 5 === 0 ? 'offline' : 'online',
}));

const mockTelemetry: Record<number, Telemetry[]> = {};

mockPoles.forEach((pole) => {
  const voltage = 220;
  const current = 0.5 + (pole.id % 4) * 0.1;

  mockTelemetry[pole.id] = [{
    id: pole.id,
    pole_id: pole.id,
    recorded_at: new Date().toISOString(),
    temperature_c: 24 + (pole.id % 7),
    voltage_v: voltage,
    current_a: current,
    power_w: voltage * current,
    light_level_lux: 300 + (pole.id % 5) * 100,
    brightness_percent: pole.status === 'online' ? 80 : 0,
    lamp_status: pole.status === 'online' ? 'on' : 'off',
    raw_data: null,
  }];
});

async function request<T>(
  path: string,
  init?: RequestInit,
): Promise<{ data: T }> {
  const response = await fetch(path, {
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
  getPoles: async (): Promise<Pole[]> => {
    if (USE_MOCK_DATA) return mockPoles;

    return request<Pole[]>('/api/poles').then((r) => r.data);
  },

  getTelemetry: async (poleId: number): Promise<Telemetry[]> => {
    if (USE_MOCK_DATA) return mockTelemetry[poleId] ?? [];

    return request<Telemetry[]>(
      `/api/poles/${poleId}/telemetry`,
    ).then((r) => r.data);
  },

  createTelemetry: async (
    poleId: number,
    telemetry: TelemetryInput,
  ): Promise<Telemetry> => {
    if (USE_MOCK_DATA) {
      const previous = mockTelemetry[poleId] ?? [];
      const latest = previous[0];

      const voltage = telemetry.voltage_v ?? latest?.voltage_v ?? null;
      const current = telemetry.current_a ?? latest?.current_a ?? null;

      const newTelemetry: Telemetry = {
        id: Date.now(),
        pole_id: poleId,
        recorded_at: new Date().toISOString(),
        temperature_c: telemetry.temperature_c ?? latest?.temperature_c ?? null,
        voltage_v: voltage,
        current_a: current,
        power_w:
          voltage !== null && current !== null
            ? voltage * current
            : null,
        light_level_lux: latest?.light_level_lux ?? null,
        brightness_percent: latest?.brightness_percent ?? null,
        lamp_status: telemetry.lamp_status ?? latest?.lamp_status ?? null,
        raw_data: null,
      };

      mockTelemetry[poleId] = [newTelemetry, ...previous];

      return newTelemetry;
    }

    return request<Telemetry>(
      `/api/poles/${poleId}/telemetry`,
      {
        method: 'POST',
        body: JSON.stringify(telemetry),
      },
    ).then((r) => r.data);
  },
};
