import { type FormEvent, useState } from 'react';
import BrandLogo from '../../shared/components/BrandLogo';
import type { AuthStatus } from '../../shared/types';

interface AuthGateProps {
  authStatus: AuthStatus | null;
  checking: boolean;
  submitting: boolean;
  error: string | null;
  onLogin: (username: string, password: string) => Promise<void>;
  onSetup: (username: string, password: string) => Promise<void>;
  onRetry: () => Promise<void>;
}

export default function AuthGate({
  authStatus,
  checking,
  submitting,
  error,
  onLogin,
  onSetup,
  onRetry,
}: AuthGateProps) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  const requiresSetup = Boolean(authStatus?.requires_setup);
  const displayError = localError || error;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setLocalError(null);
    if (!username.trim() || !password) {
      setLocalError('Enter both username and password.');
      return;
    }
    try {
      if (requiresSetup) {
        await onSetup(username.trim(), password);
      } else {
        await onLogin(username.trim(), password);
      }
    } catch {
      // Error surfaced via hook state
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="auth-brand">
          <BrandLogo />
          <span className="brand-copy">
            <strong>ESAA<span>.</span></strong>
            <small>SMART POLE MONITORING AND CONTROLLING</small>
          </span>
        </div>

        <h1>{requiresSetup ? 'Create Admin Account' : 'Sign in to Smart Pole'}</h1>
        <p className="auth-subtitle">
          {checking
            ? 'Checking backend authentication status...'
            : requiresSetup
              ? 'No admin credentials are configured yet. Claim the initial admin account to access the API.'
              : 'Input valid username and password to enter smart pole monitoring  and controlling dashboard.'}
        </p>

        {displayError && (
          <div className="error-banner" role="alert">
            <span className="error-banner-icon">!</span>
            <span>
              <strong>Authentication error</strong>
              <small>{displayError}</small>
            </span>
            {!authStatus && (
              <button type="button" onClick={() => void onRetry()}>
                Retry
              </button>
            )}
          </div>
        )}

        {!checking && authStatus && (
          <form className="auth-form" onSubmit={(e) => void handleSubmit(e)}>
            <label className="auth-field">
              <span>USERNAME</span>
              <input
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={submitting}
              />
            </label>
            <label className="auth-field">
              <span>PASSWORD</span>
              <input
                type="password"
                autoComplete={requiresSetup ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={submitting}
                placeholder="Enter password"
              />
            </label>
            <button type="submit" className="button button-lamp-on auth-submit" disabled={submitting}>
              {submitting
                ? 'Authenticating...'
                : requiresSetup
                  ? 'Create Admin & Sign In'
                  : 'Sign In'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
