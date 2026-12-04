import type { Pole, Reading } from '../../shared/types';

interface DisplayPanelProps {
  poles: Pole[];
  selectedPoleId: string | null;
  onSelectPole: (id: string) => void;
  reading: Reading | null;
}

function formatTime(date: string | null | undefined) {
  if (!date) return 'No data';
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime())
    ? 'Unknown'
    : new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' }).format(parsed);
}

export default function DisplayPanel({
  poles,
  selectedPoleId,
  onSelectPole,
  reading,
}: DisplayPanelProps) {
  return (
    <section className="panel" id="display">
      <div className="section-heading">
        <div>
          <span className="eyebrow">NETWORK OVERVIEW</span>
          <h2>Pole display</h2>
        </div>
        <span className="count-chip">
          {poles.length} {poles.length === 1 ? 'pole' : 'poles'}
        </span>
      </div>
      <div className="pole-table-wrap">
        <table className="pole-table">
          <thead>
            <tr>
              <th>POLE</th>
              <th>LCD / FW</th>
              <th>STATUS</th>
              <th>LAMP</th>
              <th>LAST SEEN</th>
            </tr>
          </thead>
          <tbody>
            {poles.map((pole) => {
              const isSelected = pole.pole_id === selectedPoleId;
              const relay = isSelected && reading ? reading.relay : pole.state?.relay;
              const lampLabel = relay === undefined ? null : relay ? 'on' : 'off';
              const lcdText = (isSelected && reading ? reading.lcd_text : pole.state?.lcd_text) || '—';
              const fw = (isSelected && reading ? reading.fw : pole.state?.fw) || null;
              const lastSeen = isSelected && reading ? reading.ts : pole.last_seen;

              return (
                <tr
                  className={isSelected ? 'selected-row' : ''}
                  key={pole.pole_id}
                  onClick={() => onSelectPole(pole.pole_id)}
                >
                  <td>
                    <span className="table-pole-icon">⌁</span>
                    <span className="pole-name">{pole.pole_id}</span>
                    {pole.state?.rssi != null && (
                      <span className="pole-code">{pole.state.rssi} dBm</span>
                    )}
                  </td>
                  <td>
                    <span>{lcdText}</span>
                    {fw && <span className="pole-code">fw {fw}</span>}
                  </td>
                  <td>
                    <span className={`status-pill ${pole.status}`}>{pole.status}</span>
                  </td>
                  <td>
                    {lampLabel ? (
                      <span className={`lamp-state ${lampLabel}`}>{lampLabel}</span>
                    ) : (
                      <span className="muted">—</span>
                    )}
                  </td>
                  <td>{formatTime(lastSeen)}</td>
                </tr>
              );
            })}
            {poles.length === 0 && (
              <tr>
                <td className="empty-row" colSpan={5}>
                  No poles returned by the API.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
