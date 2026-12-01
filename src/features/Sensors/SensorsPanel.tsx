
import type { Telemetry } from '../../shared/types';

interface SensorsPanelProps {
  telemetry: Telemetry | null;
}

const sensors = [
  {
    label: 'Temperature',
    key: 'temperature_c',
    unit: '°C',
    icon: 'temp',
    color: 'orange',
  },
  {
    label: 'Voltage',
    key: 'voltage_v',
    unit: 'V',
    icon: 'bolt',
    color: 'blue',
  },
  {
    label: 'Current',
    key: 'current_a',
    unit: 'A',
    icon: 'wave',
    color: 'purple',
  },
  {
    label: 'Power',
    key: 'power_w',
    unit: 'W',
    icon: 'power',
    color: 'green',
  },
] as const;

export default function SensorsPanel({
  telemetry,
}: SensorsPanelProps) {
  return (
    <section className="panel" id="sensors">
      <div className="section-heading">
        <div>
          <span className="eyebrow">LIVE MONITORING</span>
          <h2>Sensor Readings</h2>
        </div>

        <span className="updated-label">
          <span className="live-dot" />
          Latest available
        </span>
      </div>

      <div className="sensor-grid">
        {sensors.map((sensor) => {
          const value = telemetry?.[sensor.key];

          return (
            <article
              className="sensor-card"
              key={sensor.key}
            >
              <div className="sensor-card-top">
                <span
                  className={`sensor-icon ${sensor.color}`}
                  aria-hidden="true"
                >
                  {sensor.icon === 'temp'
                    ? '°'
                    : sensor.icon === 'bolt'
                      ? 'ϟ'
                      : sensor.icon === 'power'
                        ? '⚡'
                        : '∿'}
                </span>

                <span className="sensor-label">
                  {sensor.label}
                </span>

                <span className="sensor-menu">
                  ···
                </span>
              </div>

              <div className="sensor-reading">
                <strong>
                  {value == null ? '—' : value}
                </strong>

                <span>{sensor.unit}</span>
              </div>

              <div className="sensor-footnote">
                {value == null
                  ? 'No reading available'
                  : 'Most recent measurement'}
              </div>

              <div
                className={`sensor-accent ${sensor.color}`}
              />
            </article>
          );
        })}
      </div>
    </section>
  );
}
