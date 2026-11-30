/**
 * src/hooks/useCatalogFetch.ts
 * Custom Hook untuk mengelola Server State (data, isLoading, error, refetch)
 * Menggunakan useRef untuk menyimpan callback fetcher dan blok finally
 * agar tidak pernah terjadi infinite re-fetch loop atau stuck loading.
 */

import {
  useState,
  useEffect,
  useCallback,
  useRef,
  DependencyList,
} from 'react';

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

  const fetcherRef = useRef<() => Promise<T>>(fetcher);
  fetcherRef.current = fetcher;

  const refetch = useCallback(() => {
    setReloadTrigger((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let isCancelled = false;

    const executeFetch = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const result = await fetcherRef.current();
        if (!isCancelled) {
          setData(result);
        }
      } catch (err: unknown) {
        if (!isCancelled) {
          const message =
            err instanceof Error
              ? err.message
              : 'Terjadi kesalahan saat menghubungi server API.';
          setError(message);
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    executeFetch();

    return () => {
      isCancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, reloadTrigger]);

  return { data, isLoading, error, refetch };
}
