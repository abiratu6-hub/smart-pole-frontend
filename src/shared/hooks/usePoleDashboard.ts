import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ApiError,
  clearAuthSession,
  getStoredToken,
  getStoredUsername,
  poleApi,
  saveAuthSession,
} from '../api/poleApi';
import type { Alert, AuthStatus, Command, Pole, Reading } from '../types';

export function usePoleDashboard() {
  const [authStatus, setAuthStatus] = useState<AuthStatus | null>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [authenticated, setAuthenticated] = useState(() => Boolean(getStoredToken()));
  const [username, setUsername] = useState<string | null>(() => getStoredUsername());
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [poles, setPoles] = useState<Pole[]>([]);
  const [selectedPoleId, setSelectedPoleId] = useState<string | null>(null);
  const [readingsByPole, setReadingsByPole] = useState<Record<string, Reading[]>>({});
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasLoadedPoles, setHasLoadedPoles] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const readingsRequestRef = useRef(0);

  const handleApiError = useCallback((cause: unknown, fallbackMessage: string) => {
    if (cause instanceof ApiError && cause.status === 401) {
      clearAuthSession();
      setAuthenticated(false);
      setUsername(null);
      setAuthError('Session expired. Please sign in again.');
      return;
    }
    setError(cause instanceof Error ? cause.message : fallbackMessage);
  }, []);

  const checkAuth = useCallback(async () => {
    setAuthChecking(true);
    setAuthError(null);
    try {
      const status = await poleApi.getAuthStatus();
      setAuthStatus(status);
      if (status.requires_setup) {
        clearAuthSession();
        setAuthenticated(false);
        setUsername(null);
      } else {
        setAuthenticated(Boolean(getStoredToken()));
      }
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 404) {
        // Auth endpoints disabled on backend
        setAuthStatus({ configured: false, requires_setup: false, source: 'disabled' });
        setAuthenticated(true);
      } else {
        setAuthError(cause instanceof Error ? cause.message : 'Unable to reach backend API.');
      }
    } finally {
      setAuthChecking(false);
    }
  }, []);

  const loadReadings = useCallback(
    async (poleId: string) => {
      const requestId = ++readingsRequestRef.current;
      try {
        const result = await poleApi.getReadings(poleId);
        if (readingsRequestRef.current !== requestId) return;
        setReadingsByPole((current) => ({ ...current, [poleId]: result }));
        setError(null);
      } catch (cause) {
        if (readingsRequestRef.current !== requestId) return;
        handleApiError(cause, 'Unable to load readings.');
      }
    },
    [handleApiError],
  );

  const loadAlerts = useCallback(async () => {
    try {
      const result = await poleApi.getAlerts({ limit: 100 });
      setAlerts(result);
    } catch (cause) {
      handleApiError(cause, 'Unable to load alerts.');
    }
  }, [handleApiError]);

  const loadPoles = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await poleApi.getPoles();
      setPoles(result);
      setHasLoadedPoles(true);
      const nextPoleId =
        selectedPoleId !== null && result.some((pole) => pole.pole_id === selectedPoleId)
          ? selectedPoleId
          : result[0]?.pole_id ?? null;
      setSelectedPoleId(nextPoleId);
      return nextPoleId;
    } catch (cause) {
      handleApiError(cause, 'Unable to load poles.');
      return null;
    } finally {
      setLoading(false);
    }
  }, [handleApiError, selectedPoleId]);

  useEffect(() => {
    void checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (!authenticated || authChecking) return;
    void loadPoles();
    void loadAlerts();
    // Load initial dashboard data once authenticated
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authenticated, authChecking]);

  useEffect(() => {
    if (!authenticated || selectedPoleId === null) return;
    void loadReadings(selectedPoleId);
  }, [authenticated, selectedPoleId, loadReadings]);

  const refresh = useCallback(async () => {
    if (!authenticated) {
      await checkAuth();
      return;
    }
    const [activePoleId] = await Promise.all([loadPoles(), loadAlerts()]);
    if (activePoleId !== null) {
      await loadReadings(activePoleId);
    }
  }, [authenticated, checkAuth, loadAlerts, loadPoles, loadReadings]);

  const login = useCallback(async (user: string, password: string) => {
    setAuthSubmitting(true);
    setAuthError(null);
    try {
      const session = await poleApi.login(user, password);
      saveAuthSession(session);
      setUsername(session.username);
      setAuthenticated(true);
    } catch (cause) {
      setAuthError(cause instanceof Error ? cause.message : 'Login failed.');
      throw cause;
    } finally {
      setAuthSubmitting(false);
    }
  }, []);

  const setupAdmin = useCallback(async (user: string, password: string) => {
    setAuthSubmitting(true);
    setAuthError(null);
    try {
      const session = await poleApi.setupAdmin(user, password);
      saveAuthSession(session);
      setAuthStatus({ configured: true, requires_setup: false, source: 'database' });
      setUsername(session.username);
      setAuthenticated(true);
    } catch (cause) {
      setAuthError(cause instanceof Error ? cause.message : 'Setup failed.');
      throw cause;
    } finally {
      setAuthSubmitting(false);
    }
  }, []);

  const logout = useCallback(() => {
    clearAuthSession();
    setAuthenticated(false);
    setUsername(null);
    setPoles([]);
    setReadingsByPole({});
    setAlerts([]);
    setSelectedPoleId(null);
    setHasLoadedPoles(false);
  }, []);

  const readings = selectedPoleId === null ? [] : readingsByPole[selectedPoleId] ?? [];
  const latestReading = useMemo(
    () =>
      [...readings].sort(
        (a, b) => new Date(b.ts).getTime() - new Date(a.ts).getTime(),
      )[0] ?? null,
    [readings],
  );
  const selectedPole = poles.find((pole) => pole.pole_id === selectedPoleId) ?? null;

  const sendRelayCommand = useCallback(
    async (state: boolean): Promise<Command> => {
      if (selectedPoleId === null) throw new Error('Select a pole before sending a command.');
      setSubmitting(true);
      try {
        const command = await poleApi.sendCommand(selectedPoleId, {
          type: 'relay',
          command: { state },
        });
        await Promise.all([loadPoles(), loadReadings(selectedPoleId)]);
        return command;
      } catch (cause) {
        handleApiError(cause, 'Unable to send relay command.');
        throw cause;
      } finally {
        setSubmitting(false);
      }
    },
    [handleApiError, loadPoles, loadReadings, selectedPoleId],
  );

  const sendLcdCommand = useCallback(
    async (text: string): Promise<Command> => {
      if (selectedPoleId === null) throw new Error('Select a pole before sending a command.');
      const trimmed = text.trim();
      if (!trimmed) throw new Error('Enter LCD text before sending.');
      setSubmitting(true);
      try {
        const command = await poleApi.sendCommand(selectedPoleId, {
          type: 'lcd',
          command: { mode: 'text', text: trimmed },
        });
        await Promise.all([loadPoles(), loadReadings(selectedPoleId)]);
        return command;
      } catch (cause) {
        handleApiError(cause, 'Unable to send LCD command.');
        throw cause;
      } finally {
        setSubmitting(false);
      }
    },
    [handleApiError, loadPoles, loadReadings, selectedPoleId],
  );

  const updateAlertStatus = useCallback(
    async (alertId: string, status: 'ACKNOWLEDGED' | 'RESOLVED') => {
      try {
        const updated = await poleApi.updateAlert(alertId, status);
        setAlerts((current) =>
          current.map((item) => (item.id === updated.id ? updated : item)),
        );
      } catch (cause) {
        handleApiError(cause, 'Unable to update alert.');
        throw cause;
      }
    },
    [handleApiError],
  );

  return {
    authStatus,
    authChecking,
    authenticated,
    username,
    authError,
    authSubmitting,
    login,
    setupAdmin,
    logout,
    poles,
    selectedPole,
    selectedPoleId,
    setSelectedPoleId,
    readings,
    latestReading,
    alerts,
    loading,
    hasLoadedPoles,
    error,
    submitting,
    refresh,
    sendRelayCommand,
    sendLcdCommand,
    updateAlertStatus,
  };
}
