import type { Pole, Telemetry } from '../../shared/types';

interface FaultPanelProps {
  pole: Pole | null;
  telemetry: Telemetry | null;
  loading: boolean;
  error: string | null;
}

export default function FaultPanel({ pole, telemetry, loading, error }: FaultPanelProps) {
  const issues: { title: string; detail: string; severity: 'warning' | 'info' }[] = [];

  if (pole?.status === 'offline') {
    issues.push({ title: 'Pole is offline', detail: 'The pole status reported by the API is offline.', severity: 'warning' });
  } else if (pole?.status === 'maintenance') {
    issues.push({ title: 'Maintenance in progress', detail: 'This pole is currently marked for maintenance.', severity: 'info' });
  }
  if (pole && !telemetry) {
    issues.push({ title: 'No telemetry received', detail: 'There are no readings available for the selected pole.', severity: 'warning' });
  }

  return (
    <section className="panel fault-panel" id="faults">
      <div className="section-heading">
        <div>
          <span className="eyebrow">ATTENTION</span>
          <h2>Faults &amp; alerts</h2>
        </div>
        <span className={`alert-count ${issues.length ? 'has-alert' : ''}`}>
          {error && !pole ? '—' : issues.length} active
        </span>
      </div>
      {loading ? (
        <div className="fault-empty">Checking pole health…</div>
      ) : error && !pole ? (
        <div className="fault-empty">
          <span className="fault-symbol warning">!</span>
          <div><strong>Health status unavailable</strong><span>Connect to the pole API to check fault conditions.</span></div>
        </div>
      ) : issues.length ? (
        <div className="fault-list">
          {issues.map((issue) => (
            <article className="fault-item" key={issue.title}>
              <span className={`fault-symbol ${issue.severity}`} aria-hidden="true">
                {issue.severity === 'warning' ? '!' : 'i'}
              </span>
              <div className="fault-text">
                <strong>{issue.title}</strong>
                <span>{issue.detail}</span>
              </div>
              <span className="fault-scope">{pole?.pole_code}</span>
            </article>
          ))}
        </div>
      ) : (
        <div className="fault-empty">
          <span className="check-mark">✓</span>
          <div><strong>No reported faults</strong><span>Health checks are based on pole status and telemetry availability.</span></div>
        </div>
      )}
    </section>
  );
}
