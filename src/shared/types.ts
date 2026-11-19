export type PoleStatus = 'online' | 'offline' | 'maintenance';
export type LampStatus = 'on' | 'off';

export interface Pole {
  id: number;
  pole_code: string;
  name: string;
  location_description: string | null;
  status: PoleStatus;
}

export interface Telemetry {
  id: number;
  pole_id: number;
  recorded_at: string;
  temperature_c: number | null;
  voltage_v: number | null;
  current_a: number | null;
  power_w: number | null;
  light_level_lux: number | null;
  brightness_percent: number | null;
  lamp_status: LampStatus | null;
  raw_data: object | null;
}

export type TelemetryInput = Partial<
  Pick<Telemetry, 'temperature_c' | 'voltage_v' | 'current_a' | 'lamp_status'>
>;
