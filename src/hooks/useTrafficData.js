import { useCallback, useEffect, useState } from 'react';

export function useTrafficData(fetcher, deps = []) {
  const [state, setState] = useState({
    loading: true,
    data: null,
    isDemo: false,
    connected: false,
    error: null,
  });

  const reload = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true }));
    try {
      const result = await fetcher();
      setState({
        loading: false,
        data: result.data ?? result,
        isDemo: Boolean(result.isDemo),
        connected: Boolean(result.connected),
        error: result.error || null,
      });
    } catch (err) {
      setState({
        loading: false,
        data: null,
        isDemo: false,
        connected: false,
        error: err.message || 'Failed to load data',
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    reload();
  }, [reload]);

  return { ...state, reload };
}
