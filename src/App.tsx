import { useState } from 'react';
import AuthGate from './features/Auth/AuthGate';
import BrandLogo from './shared/components/BrandLogo';
import ControlPanel from './features/Control/ControlPanel';
import DisplayPanel from './features/Display/DisplayPanel';
import FaultPanel from './features/Fault/FaultPanel';
import SensorsPanel from './features/Sensors/SensorsPanel';
import { usePoleDashboard } from './shared/hooks/usePoleDashboard';

type ModuleId = 'overview' | 'sensors' | 'control' | 'display' | 'faults';

const navigation: {
  label: string;
  id: ModuleId;
  icon: string;
  title: string;
  subtitle: string;
  tagline: string;
}[] = [
    {
      label: 'Overview',
      id: 'overview',
      icon: '▦',
      title: 'Smart Pole Overview',
      subtitle: 'Monitor your network health, active poles, and live lamp status at a glance.',
      tagline: 'MAIN DASHBOARD',
    },
    {
      label: 'Sensors',
      id: 'sensors',
      icon: '⌁',
      title: 'Sensor Telemetry',
      subtitle: 'Inspect live temperature, voltage, current, and power measurements for the selected pole.',
      tagline: 'LIVE MONITORING',
    },
    {
      label: 'Control',
      id: 'control',
      icon: '◉',
      title: 'Lamp Control',
      subtitle: 'Send live relay and LCD commands to the selected smart pole.',
      tagline: 'OPERATIONS',
    },
    {
      label: 'Display',
      id: 'display',
      icon: '▤',
      title: 'Pole Display',
      subtitle: 'Browse all registered poles, their connectivity, LCD messages, and latest update times.',
      tagline: 'NETWORK DIRECTORY',
    },
    {
      label: 'Faults',
      id: 'faults',
      icon: '△',
      title: 'Faults & Alerts',
      subtitle: 'Review active diagnostics, offline alerts, and acknowledge or resolve backend alerts.',
      tagline: 'DIAGNOSTICS',
    },
  ];

export default function App() {
  const dashboard = usePoleDashboard();
  const [activeNav, setActiveNav] = useState<ModuleId>('overview');
  const selectedPole = dashboard.selectedPole;

  if (dashboard.authChecking || !dashboard.authenticated) {
    return (
      <AuthGate
        authStatus={dashboard.authStatus}
        checking={dashboard.authChecking}
        submitting={dashboard.authSubmitting}
        error={dashboard.authError}
        onLogin={dashboard.login}
        onSetup={dashboard.setupAdmin}
        onRetry={dashboard.refresh}
      />
    );
  }

  function navigateTo(id: ModuleId) {
    setActiveNav(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const activeModule = navigation.find((item) => item.id === activeNav) ?? navigation[0];
  const poleDataUnavailable = !dashboard.hasLoadedPoles;
  const onlineCount = dashboard.poles.filter((pole) => pole.status === 'online').length;
  const offlineCount = dashboard.poles.filter((pole) => pole.status !== 'online').length;
  const openAlertsCount = dashboard.alerts.filter((alert) => alert.status !== 'RESOLVED').length;
  const attentionBadge = openAlertsCount + offlineCount;

  const relayState = dashboard.latestReading?.relay ?? selectedPole?.state?.relay;
  const currentLampLabel = relayState === undefined ? '—' : relayState ? 'on' : 'off';

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a
          className="brand"
          href="#overview"
          onClick={(event) => {
            event.preventDefault();
            navigateTo('overview');
          }}
        >
          <BrandLogo />
          <span className="brand-copy"><strong>ESAA<span>.</span></strong><small>SMART POLE </small></span>
        </a>
        <div className="workspace-label">MODULES</div>
        <nav className="side-nav" aria-label="Main navigation">
          {navigation.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-item ${activeNav === item.id ? 'active' : ''}`}
              onClick={() => navigateTo(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
              {item.id === 'faults' && attentionBadge > 0 && (
                <span className="nav-alert">{attentionBadge}</span>
              )}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="connection-indicator">
            <span className={dashboard.error ? 'connection-dot disconnected' : 'connection-dot'} />
            <span>
              <strong>{dashboard.error ? 'API disconnected' : 'API connected'}</strong>
              <small>/api/v1</small>
            </span>
          </div>
          <div className="profile">
            <div className="avatar">SP</div>
            <div>
              <strong>{dashboard.username ?? 'Pole operator'}</strong>
              <small>Operations team</small>
            </div>
            {dashboard.authStatus?.configured && (
              <button
                type="button"
                className="logout-button"
                onClick={dashboard.logout}
                title="Sign out"
              >
                Sign out
              </button>
            )}
          </div>
        </div>
      </aside>

      <main className="main-content" id="overview">
        <header className="topbar">
          <div className="breadcrumbs">
            <span>Workspace</span>
            <span className="crumb-slash">/</span>
            <strong>{activeModule.label}</strong>
          </div>
          <div className="topbar-actions">
            <span className="today-label">SMART POLE OPERATION</span>
            <button
              type="button"
              className="icon-button"
              aria-label="Refresh data"
              onClick={() => void dashboard.refresh()}
              disabled={dashboard.loading}
            >
              ↻
            </button>
            <div className="topbar-avatar">SP</div>
          </div>
        </header>

        <div className="page-content">
          <div className="page-title-row">
            <div>
              <div className="welcome-line">{activeModule.tagline} <span>✦</span></div>
              <h1>{activeModule.title}</h1>
              <p className="page-subtitle">{activeModule.subtitle}</p>
            </div>
            <label className="pole-select-wrap">
              <span>SELECT POLE</span>
              <select
                value={dashboard.selectedPoleId ?? ''}
                onChange={(event) => dashboard.setSelectedPoleId(event.target.value || null)}
                disabled={!dashboard.poles.length}
              >
                {dashboard.poles.length === 0 && <option value="">No poles available</option>}
                {dashboard.poles.map((pole) => (
                  <option key={pole.pole_id} value={pole.pole_id}>
                    {pole.pole_id} · {pole.status}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {dashboard.error && (
            <div className="error-banner" role="alert">
              <span className="error-banner-icon">!</span>
              <span>
                <strong>Could not load live data</strong>
                <small>{dashboard.error}. Confirm the API is running and try again.</small>
              </span>
              <button type="button" onClick={() => void dashboard.refresh()}>Retry</button>
            </div>
          )}

          {activeNav === 'overview' && (
            <section className="module-stage" aria-label="Overview dashboard">
              <div className="summary-grid">
                <article className="summary-card summary-primary">
                  <div className="summary-top"><span className="summary-label">TOTAL POLES</span><span className="summary-symbol">⌁</span></div>
                  <div className="summary-value">{poleDataUnavailable ? '—' : dashboard.poles.length}</div>
                  <div className="summary-foot">Registered in your network</div>
                  <div className="summary-decoration">⌁</div>
                </article>
                <article className="summary-card">
                  <div className="summary-top"><span className="summary-label">ONLINE NOW</span><span className="summary-symbol green">◉</span></div>
                  <div className="summary-value">
                    {poleDataUnavailable ? '—' : onlineCount}
                    {!poleDataUnavailable && <span className="summary-unit">poles</span>}
                  </div>
                  <div className="summary-foot"><span className="tiny-green-dot" /> Connected and reporting</div>
                </article>
                <article className="summary-card">
                  <div className="summary-top"><span className="summary-label">NEEDS ATTENTION</span><span className="summary-symbol amber">△</span></div>
                  <div className="summary-value">
                    {poleDataUnavailable ? '—' : attentionBadge}
                    {!poleDataUnavailable && <span className="summary-unit">items</span>}
                  </div>
                  <div className="summary-foot">
                    {poleDataUnavailable
                      ? 'Status unavailable'
                      : attentionBadge
                        ? `${offlineCount} offline · ${openAlertsCount} open alerts`
                        : 'All poles and alerts clear'}
                  </div>
                </article>
                <article className="summary-card">
                  <div className="summary-top"><span className="summary-label">CURRENT LAMP</span><span className="summary-symbol blue">✳</span></div>
                  <div className="summary-value lamp-summary">{currentLampLabel}</div>
                  <div className="summary-foot">{selectedPole?.pole_id ?? 'Select a pole to view status'}</div>
                </article>
              </div>

              <div className="overview-modules-section">
                <div className="section-heading">
                  <div>
                    <span className="eyebrow">QUICK ACCESS</span>
                    <h2>Operational Modules</h2>
                  </div>
                  <span className="count-chip">4 modules</span>
                </div>
                <div className="overview-module-grid">
                  {navigation
                    .filter((item) => item.id !== 'overview')
                    .map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        className="module-shortcut-card"
                        onClick={() => navigateTo(item.id)}
                      >
                        <div className="module-shortcut-top">
                          <span className={`module-shortcut-icon ${item.id}`}>{item.icon}</span>
                          <span className="module-shortcut-arrow">→</span>
                        </div>
                        <strong>{item.label}</strong>
                        <p>{item.subtitle}</p>
                        <span className="module-shortcut-cta">Open {item.label.toLowerCase()} module</span>
                      </button>
                    ))}
                </div>
              </div>
            </section>
          )}

          {activeNav === 'sensors' && (
            <section className="module-stage" aria-label="Sensors module">
              <SensorsPanel reading={dashboard.latestReading} poleState={selectedPole?.state} />
            </section>
          )}

          {activeNav === 'control' && (
            <section className="module-stage" aria-label="Control module">
              <ControlPanel
                pole={selectedPole}
                reading={dashboard.latestReading}
                onSendRelay={dashboard.sendRelayCommand}
                onSendLcd={dashboard.sendLcdCommand}
                submitting={dashboard.submitting}
              />
            </section>
          )}

          {activeNav === 'display' && (
            <section className="module-stage" aria-label="Display module">
              <DisplayPanel
                poles={dashboard.poles}
                selectedPoleId={dashboard.selectedPoleId}
                onSelectPole={dashboard.setSelectedPoleId}
                reading={dashboard.latestReading}
              />
            </section>
          )}

          {activeNav === 'faults' && (
            <section className="module-stage" aria-label="Faults module">
              <FaultPanel
                pole={selectedPole}
                reading={dashboard.latestReading}
                alerts={dashboard.alerts}
                loading={dashboard.loading}
                error={dashboard.error}
                onUpdateAlert={dashboard.updateAlertStatus}
              />
            </section>
          )}

          <footer className="page-footer">
            <span>© 2026 Smart Pole </span>
            <span>Readings and commands are served by your connected Smart Pole backend.</span>
          </footer>
        </div>
      </main>
    </div>
  );
}
