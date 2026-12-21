"use client";

import { useCallback, useEffect, useState } from "react";
import type { z } from "zod";
import { ApiError, apiFetch } from "@/lib/api";
import { parseApiEnvelope } from "@/lib/public-api";

type ResourceState<T> = Readonly<{
  requestKey: string;
  data: T | null;
  error: string | null;
  loading: boolean;
}>;

type ResourceResult<T> = Readonly<{
  data: T | null;
  error: string | null;
  loading: boolean;
}>;

export function useApiResource<T extends z.ZodType>(
  path: string,
  schema: T,
): ResourceResult<z.infer<T>> & { reload: () => void } {
  const [attempt, setAttempt] = useState(0);
  const requestKey = `${path}\u0000${attempt}`;
  const [resource, setResource] = useState<ResourceState<z.infer<T>>>({
    requestKey,
    data: null,
    error: null,
    loading: true,
  });

  useEffect(() => {
    const controller = new AbortController();
    void apiFetch<unknown>(path, { signal: controller.signal })
      .then((payload) => parseApiEnvelope(payload, schema))
      .then((data) => setResource({ requestKey, data, error: null, loading: false }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setResource({
          requestKey,
          data: null,
          error:
            error instanceof ApiError
              ? error.message
              : error instanceof Error
                ? error.message
                : "This information could not be loaded.",
          loading: false,
        });
      });
    return () => controller.abort();
  }, [attempt, path, requestKey, schema]);

  const reload = useCallback(() => {
    setAttempt((value) => value + 1);
  }, []);

  const isCurrentRequest = resource.requestKey === requestKey;
  return {
    data: isCurrentRequest ? resource.data : null,
    error: isCurrentRequest ? resource.error : null,
    loading: !isCurrentRequest || resource.loading,
    reload,
  };
}
