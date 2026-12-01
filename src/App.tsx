import { useState } from 'react';
import ControlPanel from './features/Control/ControlPanel';
import DisplayPanel from './features/Display/DisplayPanel';
import FaultPanel from './features/Fault/FaultPanel';
import SensorsPanel from './features/Sensors/SensorsPanel';
import { usePoleDashboard } from './shared/hooks/usePoleDashboard';

const navigation = [
  { label: 'Overview', id: 'overview', icon: '▦' },
  { label: 'Sensors', id: 'sensors', icon: '⌁' },
  { label: 'Control', id: 'control', icon: '◉' },
  { label: 'Display', id: 'display', icon: '▤' },
  { label: 'Faults', id: 'faults', icon: '△' },
];

export default function App() {
  const dashboard = usePoleDashboard();
  const [activeNav, setActiveNav] = useState('overview');
  const selectedPole = dashboard.selectedPole;

  function navigateTo(id: string) {
    setActiveNav(id);
  }

  const poleDataUnavailable = !dashboard.hasLoadedPoles;

  const onlineCount = dashboard.poles.filter(
    (pole) => pole.status === 'online'
  ).length;

  const offlineCount = dashboard.poles.filter(
    (pole) => pole.status !== 'online'
  ).length;

  return (
    <div className="app-shell">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <div className="workspace-label">WORKSPACE</div>

        <nav className="side-nav" aria-label="Main navigation">
          {navigation.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${
                activeNav === item.id ? 'active' : ''
              }`}
              onClick={() => navigateTo(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>

              {item.label}

              {item.id === 'faults' && offlineCount > 0 && (
                <span className="nav-alert">
                  {offlineCount}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">

          <div className="connection-indicator">
            <span
              className={
                dashboard.error
                  ? 'connection-dot disconnected'
                  : 'connection-dot'
              }
            />

            <span>
              <strong>
                {dashboard.error
  ? 'Connection error'
  : 'Demo mode active'}
              </strong>

          <small>100 demo poles</small>
            </span>
          </div>

          <div className="profile">
            <div className="avatar">SP</div>

            <div>
              <strong>Pole operator</strong>
              <small>Operations team</small>
            </div>

            <span className="profile-menu">···</span>
          </div>

        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        {/* TOP BAR */}
        <header className="topbar">

          <div className="breadcrumbs">
            <span>Workspace</span>

            <span className="crumb-slash">/</span>

            <strong>
              {
                navigation.find(
                  (item) => item.id === activeNav
                )?.label
              }
            </strong>
          </div>

          <div className="topbar-actions">

            <span className="today-label">
              SMART CITY OPERATIONS
            </span>

            <button
              className="icon-button"
              aria-label="Refresh data"
              onClick={() => void dashboard.refresh()}
              disabled={dashboard.loading}
            >
              ↻
            </button>

            <div className="topbar-avatar">
              SP
            </div>

          </div>
        </header>

        <div className="page-content">

          {/* ========================= */}
          {/* OVERVIEW */}
          {/* ========================= */}

          {activeNav === 'overview' && (
            <>
              <div className="page-title-row">

                <div>

                  <div className="welcome-line">
                    GOOD DAY <span>✦</span>
                  </div>

                  <h1>
                    Smart Pole Overview
                  </h1>

                  <p className="page-subtitle">
                    Monitor your network, readings, and pole health.
                  </p>

                </div>

                <label className="pole-select-wrap">

                  <span>
                    SELECT POLE
                  </span>

                  <select
                    value={dashboard.selectedPoleId ?? ''}
                    onChange={(event) =>
                      dashboard.setSelectedPoleId(
                        Number(event.target.value)
                      )
                    }
                    disabled={!dashboard.poles.length}
                  >

                    {dashboard.poles.length === 0 && (
                      <option value="">
                        No poles available
                      </option>
                    )}

                    {dashboard.poles.map((pole) => (
                      <option
                        key={pole.id}
                        value={pole.id}
                      >
                        {pole.name} · {pole.pole_code}
                      </option>
                    ))}

                  </select>

                </label>

              </div>

              {/* ERROR */}
              {dashboard.error && (
                <div
                  className="error-banner"
                  role="alert"
                >
                  <span className="error-banner-icon">
                    !
                  </span>

                  <span>
                    <strong>
                      Could not load live data
                    </strong>

                    <small>
                      {dashboard.error}.
                      Confirm the API is running and try again.
                    </small>
                  </span>

                  <button
                    onClick={() =>
                      void dashboard.refresh()
                    }
                  >
                    Retry
                  </button>
                </div>
              )}

              {/* SUMMARY CARDS */}
              <div className="summary-grid">

                <article className="summary-card summary-primary">

                  <div className="summary-top">
                    <span className="summary-label">
                      TOTAL POLES
                    </span>

                    <span className="summary-symbol">
                      ⌁
                    </span>
                  </div>

                  <div className="summary-value">
                    {poleDataUnavailable
                      ? '—'
                      : dashboard.poles.length}
                  </div>

                  <div className="summary-foot">
                    Registered in your network
                  </div>

                  <div className="summary-decoration">
                    ⌁
                  </div>

                </article>

                <article className="summary-card">

                  <div className="summary-top">

                    <span className="summary-label">
                      ONLINE NOW
                    </span>

                    <span className="summary-symbol green">
                      ◉
                    </span>

                  </div>

                  <div className="summary-value">

                    {poleDataUnavailable
                      ? '—'
                      : onlineCount}

                    {!poleDataUnavailable && (
                      <span className="summary-unit">
                        poles
                      </span>
                    )}

                  </div>

                  <div className="summary-foot">
                    <span className="tiny-green-dot" />
                    Connected and reporting
                  </div>

                </article>

                <article className="summary-card">

                  <div className="summary-top">

                    <span className="summary-label">
                      NEEDS ATTENTION
                    </span>

                    <span className="summary-symbol amber">
                      △
                    </span>

                  </div>

                  <div className="summary-value">

                    {poleDataUnavailable
                      ? '—'
                      : offlineCount}

                    {!poleDataUnavailable && (
                      <span className="summary-unit">
                        poles
                      </span>
                    )}

                  </div>

                  <div className="summary-foot">

                    {poleDataUnavailable
                      ? 'Status unavailable'
                      : offlineCount
                        ? 'Offline or under maintenance'
                        : 'All poles reporting online'}

                  </div>

                </article>

                <article className="summary-card">

                  <div className="summary-top">

                    <span className="summary-label">
                      CURRENT LAMP
                    </span>

                    <span className="summary-symbol blue">
                      ✳
                    </span>

                  </div>

                  <div className="summary-value lamp-summary">

                    {dashboard.latestTelemetry?.lamp_status ??
                      '—'}

                  </div>

                  <div className="summary-foot">

                    {selectedPole?.name ??
                      'Select a pole to view status'}

                  </div>

                </article>

              </div>
            </>
          )}

          {/* ========================= */}
          {/* SENSORS */}
          {/* ========================= */}

          {activeNav === 'sensors' && (
            <SensorsPanel
              telemetry={dashboard.latestTelemetry}
            />
          )}

          {/* ========================= */}
          {/* CONTROL */}
          {/* ========================= */}

          {activeNav === 'control' && (
            <ControlPanel
              telemetry={dashboard.latestTelemetry}
              onRecord={dashboard.recordTelemetry}
              submitting={dashboard.submitting}
            />
          )}

          {/* ========================= */}
          {/* FAULTS */}
          {/* ========================= */}

          {activeNav === 'faults' && (
            <FaultPanel
              pole={selectedPole}
              telemetry={dashboard.latestTelemetry}
              loading={dashboard.loading}
              error={dashboard.error}
            />
          )}

          {/* ========================= */}
          {/* DISPLAY */}
          {/* ========================= */}

          {activeNav === 'display' && (
            <DisplayPanel
              poles={dashboard.poles}
              selectedPoleId={dashboard.selectedPoleId}
              onSelectPole={dashboard.setSelectedPoleId}
              telemetry={dashboard.latestTelemetry}
            />
          )}

        </div>
      </main>
    </div>
  );
}