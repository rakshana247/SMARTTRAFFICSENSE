import { useCallback, useEffect, useState } from 'react';
import { checkBackendHealth } from '../services/api.js';

export function useBackendStatus(pollIntervalMs = 30000) {
  const [status, setStatus] = useState({
    connected: false,
    checking: true,
    baseUrl: '',
    error: null,
    checkedAt: null,
  });

  const refresh = useCallback(async () => {
    setStatus((prev) => ({ ...prev, checking: true }));
    const res = await checkBackendHealth();
    setStatus({
      connected: res.connected,
      checking: false,
      baseUrl: res.baseUrl,
      error: res.error || null,
      checkedAt: res.checkedAt,
    });
    return res;
  }, []);

  useEffect(() => {
    refresh();
    if (!pollIntervalMs) return undefined;
    const timer = setInterval(refresh, pollIntervalMs);
    return () => clearInterval(timer);
  }, [refresh, pollIntervalMs]);

  return { ...status, refresh };
}
