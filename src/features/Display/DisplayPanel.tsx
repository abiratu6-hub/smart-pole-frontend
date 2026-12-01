
import type { Pole, Telemetry } from '../../shared/types';

interface DisplayPanelProps {
  poles: Pole[];
  selectedPoleId: number | null;
  onSelectPole: (id: number) => void;
  telemetry: Telemetry | null;
}

function formatTime(date: string | undefined) {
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
  telemetry,
}: DisplayPanelProps) {
  return (
    <section className="panel" id="display">
      <div className="section-heading">
        <div>
          <span className="eyebrow">NETWORK OVERVIEW</span>
          <h2>Pole display</h2>
        </div>
        <span className="count-chip">{poles.length} {poles.length === 1 ? 'pole' : 'poles'}</span>
      </div>
      <div className="pole-table-wrap">
        <table className="pole-table">
          <thead>
            <tr>
              <th>POLE</th>
              <th>LOCATION</th>
              <th>STATUS</th>
              <th>LAMP</th>
              <th>LAST UPDATE</th>
            </tr>
          </thead>
          <tbody>
            {poles.map((pole) => {
              const isSelected = pole.id === selectedPoleId;
              return (
                <tr
                  className={isSelected ? 'selected-row' : ''}
                  key={pole.id}
                  onClick={() => onSelectPole(pole.id)}
                >
                  <td>
                    <span className="table-pole-icon">⌁</span>
                    <span className="pole-name">{pole.name}</span>
                    <span className="pole-code">{pole.pole_code}</span>
                  </td>
                  <td>{pole.location_description || 'Location not set'}</td>
                  <td><span className={`status-pill ${pole.status}`}>{pole.status}</span></td>
                  <td>
                    {isSelected && telemetry?.lamp_status ? (
                      <span className={`lamp-state ${telemetry.lamp_status}`}>{telemetry.lamp_status}</span>
                    ) : <span className="muted">—</span>}
                  </td>
                  <td>{isSelected ? formatTime(telemetry?.recorded_at) : 'Select pole'}</td>
                </tr>
              );
            })}
            {poles.length === 0 && (
              <tr><td className="empty-row" colSpan={5}>No poles returned by the API.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
