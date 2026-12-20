"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { api, ApiClientError } from "@/lib/api";

export interface UseFetchOptions {
  enabled?: boolean;
  auth?: boolean;
}

export interface UseFetchResult<T> {
  data: T | null;
  error: ApiClientError | null;
  isLoading: boolean;
  refetch: () => Promise<void>;
}

export function useFetch<T>(
  url: string | null,
  options: UseFetchOptions = {},
): UseFetchResult<T> {
  const { enabled = true, auth = true } = options;
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<ApiClientError | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(Boolean(enabled && url));
  const abortRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef(0);

  const execute = useCallback(async () => {
    if (!enabled || !url) {
      setIsLoading(false);
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const reqId = ++requestIdRef.current;

    setIsLoading(true);
    setError(null);

    try {
      const result = await api.get<T>(url, {
        auth,
        signal: controller.signal,
      });
      if (reqId === requestIdRef.current) {
        setData(result);
      }
    } catch (err) {
      if (controller.signal.aborted || reqId !== requestIdRef.current) {
        return;
      }
      if (err instanceof ApiClientError) {
        setError(err);
      } else {
        setError(
          new ApiClientError(
            500,
            err instanceof Error ? err.message : "Failed to load data",
          ),
        );
      }
    } finally {
      if (reqId === requestIdRef.current) {
        setIsLoading(false);
      }
    }
  }, [url, enabled, auth]);

  useEffect(() => {
    void execute();
    return () => {
      abortRef.current?.abort();
    };
  }, [execute]);

  return { data, error, isLoading, refetch: execute };
}
