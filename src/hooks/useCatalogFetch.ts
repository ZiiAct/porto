/**
 * src/hooks/useCatalogFetch.ts
 * Custom Hook untuk mengelola Server State (data, isLoading, error, refetch)
 * pada pemanggilan asynchronous API (Jikan API & Open Library API).
 */

import { useState, useEffect, useCallback, DependencyList } from 'react';

export interface ServerState<T> {
  data: T | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useCatalogFetch<T>(
  fetcher: () => Promise<T>,
  deps: DependencyList = []
): ServerState<T> {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTrigger, setReloadTrigger] = useState<number>(0);

  const refetch = useCallback(() => {
    setReloadTrigger((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let isCancelled = false;
    setIsLoading(true);
    setError(null);

    fetcher()
      .then((result) => {
        if (!isCancelled) {
          setData(result);
          setIsLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (!isCancelled) {
          const message =
            err instanceof Error
              ? err.message
              : 'Terjadi kesalahan saat menghubungi server API.';
          setError(message);
          setIsLoading(false);
        }
      });

    return () => {
      isCancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, reloadTrigger]);

  return { data, isLoading, error, refetch };
}
