import { useState } from 'react';
import type { Alert, Pole, Reading } from '../../shared/types';

interface FaultPanelProps {
  pole: Pole | null;
  reading: Reading | null;
  alerts: Alert[];
  loading: boolean;
  error: string | null;
  onUpdateAlert: (alertId: string, status: 'ACKNOWLEDGED' | 'RESOLVED') => Promise<void>;
}

export default function FaultPanel({
  pole,
  reading,
  alerts,
  loading,
  error,
  onUpdateAlert,
}: FaultPanelProps) {
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const activeAlerts = alerts.filter((alert) => alert.status !== 'RESOLVED');
  const sensorErrors = reading?.sensor_errors ?? pole?.state?.sensor_errors ?? [];

  async function handleAction(alertId: string, status: 'ACKNOWLEDGED' | 'RESOLVED') {
    setUpdatingId(alertId);
    setActionError(null);
    try {
      await onUpdateAlert(alertId, status);
    } catch (cause) {
      setActionError(cause instanceof Error ? cause.message : 'Failed to update alert.');
    } finally {
      setUpdatingId(null);
    }
  }

  const totalCount = activeAlerts.length + sensorErrors.length + (pole?.status === 'offline' ? 1 : 0);

  return (
    <section className="panel fault-panel" id="faults">
      <div className="section-heading">
        <div>
          <span className="eyebrow">ATTENTION</span>
          <h2>Faults &amp; alerts</h2>
        </div>
        <span className={`alert-count ${totalCount ? 'has-alert' : ''}`}>
          {error && !pole ? '—' : totalCount} active
        </span>
      </div>

      {actionError && (
        <p className="form-message error-text" role="alert">
          {actionError}
        </p>
      )}

      {loading ? (
        <div className="fault-empty">Checking pole health…</div>
      ) : error && !pole && activeAlerts.length === 0 ? (
        <div className="fault-empty">
          <span className="fault-symbol warning">!</span>
          <div>
            <strong>Health status unavailable</strong>
            <span>Connect to the pole API to check fault conditions.</span>
          </div>
        </div>
      ) : totalCount > 0 ? (
        <div className="fault-list">
          {pole?.status === 'offline' && (
            <article className="fault-item">
              <span className="fault-symbol warning" aria-hidden="true">!</span>
              <div className="fault-text">
                <strong>Pole is offline</strong>
                <span>The pole status reported by the API is offline.</span>
              </div>
              <span className="fault-scope">{pole.pole_id}</span>
            </article>
          )}

          {sensorErrors.map((errCode) => (
            <article className="fault-item" key={`sensor-${errCode}`}>
              <span className="fault-symbol warning" aria-hidden="true">!</span>
              <div className="fault-text">
                <strong>Sensor error: {errCode}</strong>
                <span>Reported in the latest telemetry reading.</span>
              </div>
              <span className="fault-scope">{pole?.pole_id}</span>
            </article>
          ))}

          {activeAlerts.map((alert) => (
            <article className="fault-item" key={alert.id}>
              <span
                className={`fault-symbol ${alert.severity === 'low' ? 'info' : 'warning'}`}
                aria-hidden="true"
              >
                {alert.severity === 'low' ? 'i' : '!'}
              </span>
              <div className="fault-text">
                <strong>
                  {alert.type} · {alert.status}
                </strong>
                <span>{alert.message}</span>
              </div>
              <div className="fault-actions">
                <span className="fault-scope">{alert.pole_id}</span>
                {alert.status === 'OPEN' && (
                  <button
                    type="button"
                    className="button-mini"
                    disabled={updatingId === alert.id}
                    onClick={() => void handleAction(alert.id, 'ACKNOWLEDGED')}
                  >
                    Acknowledge
                  </button>
                )}
                <button
                  type="button"
                  className="button-mini"
                  disabled={updatingId === alert.id}
                  onClick={() => void handleAction(alert.id, 'RESOLVED')}
                >
                  Resolve
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="fault-empty">
          <span className="check-mark">✓</span>
          <div>
            <strong>No reported faults</strong>
            <span>All poles and alerts are clear.</span>
          </div>
        </div>
      )}
    </section>
  );
}
