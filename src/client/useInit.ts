import { useCallback, useEffect, useState } from 'react';
import type { InitResponse } from '../shared/types';
import { api } from './api';

export function useInit() {
  const [data, setData] = useState<InitResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(() => {
    setError(null);
    api.init().then(setData, (e: Error) => setError(e.message));
  }, []);
  useEffect(load, [load]);
  return { data, setData, error, retry: load };
}

/** "7h 12m" until the given instant, refreshed every 30 seconds. */
export function useCountdown(iso: string | undefined) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);
  if (!iso) return '';
  const minutes = Math.max(0, Math.ceil((Date.parse(iso) - now) / 60_000));
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}
