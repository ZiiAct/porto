/**
 * src/hooks/useDebounce.ts
 * Custom Hook untuk menunda pembaruan nilai input pencarian (Debouncing)
 * agar tidak memicu request API berlebih pada setiap ketikan karakter.
 */

import { useState, useEffect } from 'react';

export function useDebounce<T>(value: T, delayMs: number = 450): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedValue(value);
    }, delayMs);

    return () => {
      window.clearTimeout(timer);
    };
  }, [value, delayMs]);

  return debouncedValue;
}
