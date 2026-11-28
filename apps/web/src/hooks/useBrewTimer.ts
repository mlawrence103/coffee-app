import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Stopwatch for the brew form. Measures from a start timestamp rather than counting
 * ticks, so it stays accurate if the app is backgrounded mid-brew.
 */
export function useBrewTimer() {
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const startedAt = useRef<number | null>(null);
  const offset = useRef(0);

  useEffect(() => {
    if (!running) return;
    const tick = () => {
      if (startedAt.current != null) {
        setSeconds(offset.current + Math.floor((Date.now() - startedAt.current) / 1000));
      }
    };
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [running]);

  const start = useCallback(() => {
    startedAt.current = Date.now();
    setRunning(true);
  }, []);

  const stop = useCallback(() => {
    if (startedAt.current != null) {
      offset.current += Math.floor((Date.now() - startedAt.current) / 1000);
      setSeconds(offset.current);
    }
    startedAt.current = null;
    setRunning(false);
  }, []);

  const reset = useCallback(() => {
    startedAt.current = null;
    offset.current = 0;
    setRunning(false);
    setSeconds(0);
  }, []);

  return { seconds, running, start, stop, reset };
}
