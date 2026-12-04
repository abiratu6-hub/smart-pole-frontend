import { type FormEvent, useEffect, useState } from 'react';
import type { Command, Pole, Reading } from '../../shared/types';

interface ControlPanelProps {
  pole: Pole | null;
  reading: Reading | null;
  onSendRelay: (state: boolean) => Promise<Command>;
  onSendLcd: (text: string) => Promise<Command>;
  submitting: boolean;
}

export default function ControlPanel({
  pole,
  reading,
  onSendRelay,
  onSendLcd,
  submitting,
}: ControlPanelProps) {
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [lcdInput, setLcdInput] = useState('');

  const relayState = reading?.relay ?? pole?.state?.relay ?? null;
  const lampStatus = relayState === null ? null : relayState ? 'on' : 'off';
  const currentLcd = reading?.lcd_text ?? pole?.state?.lcd_text ?? '';

  useEffect(() => {
    setMessage('');
    setIsError(false);
    setLcdInput('');
  }, [pole?.pole_id]);

  async function handleRelay(state: boolean) {
    setMessage('');
    setIsError(false);
    try {
      const cmd = await onSendRelay(state);
      setMessage(
        `Relay ${state ? 'ON' : 'OFF'} command sent (status: ${cmd.status}).`,
      );
    } catch (cause) {
      setIsError(true);
      setMessage(cause instanceof Error ? cause.message : 'Unable to send relay command.');
    }
  }

  async function handleLcdSubmit(event: FormEvent) {
    event.preventDefault();
    setMessage('');
    setIsError(false);
    try {
      const cmd = await onSendLcd(lcdInput);
      setMessage(`LCD command sent (status: ${cmd.status}).`);
      setLcdInput('');
    } catch (cause) {
      setIsError(true);
      setMessage(cause instanceof Error ? cause.message : 'Unable to send LCD command.');
    }
  }

  return (
    <section className="panel control-panel" id="control">
      <div className="section-heading">
        <div>
          <span className="eyebrow">OPERATIONS</span>
          <h2>Control</h2>
        </div>
        <span className="control-tag">MQTT COMMANDS</span>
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
          <div className="control-status-row">
            <span className="control-overline">STREET LIGHT</span>
            <span className={`lamp-status-pill ${lampStatus ?? 'unknown'}`}>
              <span className="lamp-status-dot" />
              {lampStatus ? `Lamp ${lampStatus}` : 'Unknown'}
            </span>
          </div>
          <h3>{lampStatus ? `Lamp is ${lampStatus}` : 'Lamp status unknown'}</h3>
          <p>
            Send a live relay or LCD command to the selected pole through the backend API and MQTT broker.
          </p>
          <div className="control-actions">
            <button
              type="button"
              className={`button button-lamp-on ${lampStatus === 'on' ? 'is-active' : ''}`}
              disabled={submitting || !pole || lampStatus === 'on'}
              onClick={() => void handleRelay(true)}
            >
              <span className="btn-icon" aria-hidden="true">☀</span>
              Turn on
            </button>
            <button
              type="button"
              className={`button button-lamp-off ${lampStatus === 'off' ? 'is-active' : ''}`}
              disabled={submitting || !pole || lampStatus === 'off'}
              onClick={() => void handleRelay(false)}
            >
              <span className="btn-icon" aria-hidden="true">⏻</span>
              Turn off
            </button>
          </div>

          <form className="lcd-form" onSubmit={(e) => void handleLcdSubmit(e)}>
            <input
              type="text"
              maxLength={32}
              value={lcdInput}
              onChange={(e) => setLcdInput(e.target.value)}
              disabled={submitting || !pole}
              placeholder={currentLcd ? `LCD: ${currentLcd}` : 'Send LCD text (max 32 chars)'}
            />
            <button
              type="submit"
              className="button button-secondary"
              disabled={submitting || !pole || !lcdInput.trim()}
            >
              Send LCD
            </button>
          </form>

          {!pole && (
            <p className="form-message">Select a pole to send hardware commands.</p>
          )}
          {message && (
            <p className={`form-message ${isError ? 'error-text' : ''}`} role="status">
              {message}
            </p>
          )}
        </div>
        <div className="control-side-note">
          <span className="side-note-icon">i</span>
          <span>Commands are persisted and published to the pole over MQTT.</span>
        </div>
      </div>
    </section>
  );
}
