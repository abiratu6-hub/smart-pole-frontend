import { useState } from 'react';
import type { LampStatus, Telemetry, TelemetryInput } from '../../shared/types';

interface ControlPanelProps {
  telemetry: Telemetry | null;
  onRecord: (data: TelemetryInput) => Promise<void>;
  submitting: boolean;
}

export default function ControlPanel({ telemetry, onRecord, submitting }: ControlPanelProps) {
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const lampStatus = telemetry?.lamp_status ?? null;
  const hasMeasurement = telemetry?.temperature_c != null ||
    telemetry?.voltage_v != null ||
    telemetry?.current_a != null;

  async function recordLampStatus(status: LampStatus) {
    setMessage('');
    setIsError(false);
    const input: TelemetryInput = { lamp_status: status };
    if (telemetry?.temperature_c != null) input.temperature_c = telemetry.temperature_c;
    if (telemetry?.voltage_v != null) input.voltage_v = telemetry.voltage_v;
    if (telemetry?.current_a != null) input.current_a = telemetry.current_a;
    try {
      await onRecord(input);
      setMessage(`Lamp ${status} state recorded.`);
    } catch (cause) {
      setIsError(true);
      setMessage(cause instanceof Error ? cause.message : 'Unable to record lamp state.');
    }
  }

  return (
    <section className="panel control-panel" id="control">
      <div className="section-heading">
        <div>
          <span className="eyebrow">OPERATIONS</span>
          <h2>Control</h2>
        </div>
        <span className="control-tag">TELEMETRY</span>
      </div>
      <div className="control-content">
        <div className="lamp-illustration" aria-hidden="true">
          <span className={`lamp-glow ${lampStatus === 'on' ? 'lit' : ''}`} />
          <span className="lamp-head" />
          <span className="lamp-arm" />
          <span className="lamp-pole" />
          <span className="lamp-base" />
        </div>
        <div className="control-copy">
          <span className="control-overline">STREET LIGHT</span>
          <h3>{lampStatus ? `Lamp is ${lampStatus}` : 'Lamp status unknown'}</h3>
          <p>Record the lamp state for this pole. The available API records telemetry; it does not send a hardware command.</p>
          <div className="control-actions">
            <button
              className={`button ${lampStatus === 'on' ? 'button-active' : 'button-secondary'}`}
              disabled={submitting || lampStatus === 'on' || !hasMeasurement}
              onClick={() => void recordLampStatus('on')}
            >
              Turn on
            </button>
            <button
              className={`button ${lampStatus === 'off' ? 'button-active' : 'button-secondary'}`}
              disabled={submitting || lampStatus === 'off' || !hasMeasurement}
              onClick={() => void recordLampStatus('off')}
            >
              Turn off
            </button>
          </div>
          {!hasMeasurement && (
            <p className="form-message">A numeric sensor reading is required to record a lamp state.</p>
          )}
          {message && <p className={`form-message ${isError ? 'error-text' : ''}`} role="status">{message}</p>}
        </div>
        <div className="control-side-note">
          <span className="side-note-icon">i</span>
          <span>Changes are saved as telemetry, not applied to the pole.</span>
        </div>
      </div>
    </section>
  );
}
