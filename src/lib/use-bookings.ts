"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiError, apiFetch } from "@/lib/api";
import {
  bookingPageSchema,
  type Booking,
} from "@/lib/booking-types";
import { parseApiEnvelope } from "@/lib/public-api";

type BookingResource = Readonly<{
  data: Booking[] | null;
  pagination: Readonly<{ total: number; page: number; totalPages: number }> | null;
  loading: boolean;
  error: string | null;
  retry: () => void;
}>;

export function useBookings(path: string, page = 1): BookingResource {
  const [attempt, setAttempt] = useState(0);
  const requestKey = `${path}\u0000${page}\u0000${attempt}`;
  const [resource, setResource] = useState<{
    requestKey: string;
    data: ReturnType<typeof bookingPageSchema.parse> | null;
    error: string | null;
    completedAttempt: number;
  }>({ requestKey: "", data: null, error: null, completedAttempt: -1 });
  const retry = useCallback(() => setAttempt((value) => value + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    const endpoint = `${path}${path.includes("?") ? "&" : "?"}page=${page}&limit=20`;
    void apiFetch<unknown>(endpoint, { signal: controller.signal })
      .then((payload) => parseApiEnvelope(payload, bookingPageSchema))
      .then((data) =>
        setResource({ requestKey, data, error: null, completedAttempt: attempt }),
      )
      .catch((error: unknown) => {
        if (controller.signal.aborted) {
          return;
        }
        setResource({
          requestKey,
          data: null,
          error:
            error instanceof ApiError
              ? error.message
              : error instanceof Error
                ? error.message
                : "Bookings could not be loaded.",
          completedAttempt: attempt,
        });
      });

    return () => controller.abort();
  }, [attempt, page, path, requestKey]);

  const isCurrentRequest = resource.requestKey === requestKey;
  return {
    data: isCurrentRequest ? resource.data?.items ?? null : null,
    pagination: isCurrentRequest && resource.data
      ? {
          total: resource.data.total,
          page: resource.data.page,
          totalPages: resource.data.totalPages,
        }
      : null,
    error: isCurrentRequest ? resource.error : null,
    loading: !isCurrentRequest || resource.completedAttempt !== attempt,
    retry,
  };
}
