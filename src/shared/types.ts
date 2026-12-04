export type PoleStatus = 'online' | 'offline';
export type CommandStatus = 'PENDING' | 'SENT' | 'ACKED' | 'FAILED';
export type AlertStatus = 'OPEN' | 'ACKNOWLEDGED' | 'RESOLVED';
export type AlertSeverity = 'low' | 'medium' | 'high';

export interface PoleState {
  voltage_v: number | null;
  current_a: number | null;
  power_w: number | null;
  temperature_c: number | null;
  relay: boolean;
  lcd_text: string;
  sensor_errors: string[];
  rssi: number | null;
  fw: string | null;
}

export interface Pole {
  id: string;
  pole_id: string;
  online: boolean;
  status: PoleStatus;
  last_seen: string | null;
  offline_at: string | null;
  created_at: string;
  state: PoleState;
}

export interface Reading {
  ts: string;
  pole_id: string;
  voltage_v: number | null;
  current_a: number | null;
  power_w: number | null;
  temperature_c: number | null;
  relay: boolean;
  lcd_text: string;
  sensor_errors: string[];
  rssi: number | null;
  fw: string | null;
}

export interface Command {
  id: string;
  cmd_id: string;
  pole_id: string;
  type: 'relay' | 'lcd';
  payload: Record<string, unknown>;
  status: CommandStatus;
  created_at: string;
  sent_at: string | null;
  acked_at: string | null;
  detail: string | null;
}

export type SendCommandRequest =
  | { type: 'relay'; command: { state: boolean } }
  | { type: 'lcd'; command: { mode: 'text'; text: string } | { mode: 'char'; char: string } };

export interface Alert {
  id: string;
  pole_id: string;
  type: string;
  severity: AlertSeverity;
  message: string;
  value: number | null;
  status: AlertStatus;
  source: 'backend' | 'pole';
  created_at: string;
  acknowledged_at: string | null;
  resolved_at: string | null;
}

export interface AuthStatus {
  configured: boolean;
  requires_setup: boolean;
  source: string;
}

export interface AuthSession {
  token: string;
  expires_in: number;
  username: string;
}
