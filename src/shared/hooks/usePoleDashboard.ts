import { useCallback, useEffect, useMemo, useState } from 'react';
import { poleApi } from '../api/poleApi';
import type { Pole, Telemetry, TelemetryInput } from '../types';

export function usePoleDashboard() {
  const [poles, setPoles] = useState<Pole[]>([]);
  const [selectedPoleId, setSelectedPoleId] = useState<number | null>(null);
  const [telemetryByPole, setTelemetryByPole] = useState<Record<number, Telemetry[]>>({});
  const [loading, setLoading] = useState(true);
  const [hasLoadedPoles, setHasLoadedPoles] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadPoles = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await poleApi.getPoles();
      setPoles(result);
      setHasLoadedPoles(true);
      setSelectedPoleId((current) =>
        current !== null && result.some((pole) => pole.id === current)
          ? current
          : result[0]?.id ?? null,
      );
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to load poles.');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadTelemetry = useCallback(async (poleId: number) => {
    try {
      const result = await poleApi.getTelemetry(poleId);
      setTelemetryByPole((current) => ({ ...current, [poleId]: result }));
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to load telemetry.');
    }
  }, []);

  useEffect(() => {
    void loadPoles();
  }, [loadPoles]);

  useEffect(() => {
    if (selectedPoleId !== null) void loadTelemetry(selectedPoleId);
  }, [selectedPoleId, loadTelemetry]);

  const telemetry = selectedPoleId === null ? [] : telemetryByPole[selectedPoleId] ?? [];
  const latestTelemetry = useMemo(
    () =>
      [...telemetry].sort(
        (a, b) => new Date(b.recorded_at).getTime() - new Date(a.recorded_at).getTime(),
      )[0] ?? null,
    [telemetry],
  );
  const selectedPole = poles.find((pole) => pole.id === selectedPoleId) ?? null;

  const recordTelemetry = useCallback(
    async (data: TelemetryInput) => {
      if (selectedPoleId === null) throw new Error('Select a pole before recording telemetry.');
      if (!Object.values(data).some((value) => value !== undefined)) {
        throw new Error('Enter at least one measurement.');
      }

      setSubmitting(true);
      try {
        await poleApi.createTelemetry(selectedPoleId, data);
        await loadTelemetry(selectedPoleId);
      } finally {
        setSubmitting(false);
      }
    },
    [loadTelemetry, selectedPoleId],
  );

  return {
    poles,
    selectedPole,
    selectedPoleId,
    setSelectedPoleId,
    telemetry,
    latestTelemetry,
    loading,
    hasLoadedPoles,
    error,
    submitting,
    refresh: loadPoles,
    recordTelemetry,
  };
}
