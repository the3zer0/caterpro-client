"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { BookingEventDetails, BookingPackageSnapshot, BookingPaymentStatus, BookingStatusTimeline, BookingTotals, formatBookingDate } from "@/components/booking-display";
import { buttonVariants } from "@/components/ui/button";
import { ErrorState } from "@/components/ui-kit/error-state";
import { LoadingSkeletons } from "@/components/ui-kit/loading-skeletons";
import { StatusBadge } from "@/components/ui-kit/status-badge";
import { BookingIssue, BookingReview } from "@/components/booking-feedback";
import { PayNowButton } from "@/components/pay-now-button";
import { ApiError, apiFetch } from "@/lib/api";
import { bookingSchema, type Booking } from "@/lib/booking-types";
import { parseApiEnvelope } from "@/lib/public-api";
import { cn } from "@/lib/utils";

export function CustomerBookingDetailClient({
  id,
}: Readonly<{ id: string }>) {
  const [attempt, setAttempt] = useState(0);
  const [resource, setResource] = useState<{
    data: Booking | null;
    error: string | null;
    completedAttempt: number;
  }>({ data: null, error: null, completedAttempt: -1 });
  const loading = resource.completedAttempt !== attempt;

  useEffect(() => {
    const controller = new AbortController();
    void apiFetch<unknown>(
      `/api/customer/bookings/${encodeURIComponent(id)}`,
      { signal: controller.signal },
    )
      .then((payload) => parseApiEnvelope(payload, bookingSchema))
      .then((data) =>
        setResource({ data, error: null, completedAttempt: attempt }),
      )
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setResource({
          data: null,
          error:
            error instanceof ApiError
              ? error.message
              : error instanceof Error
                ? error.message
                : "This booking could not be loaded.",
          completedAttempt: attempt,
        });
      });

    return () => controller.abort();
  }, [attempt, id]);

  if (loading) {
    return <LoadingSkeletons columns={2} count={4} variant="table" />;
  }
  if (resource.error || !resource.data) {
    return (
      <ErrorState
        description={resource.error ?? "This booking could not be found."}
        onRetry={() => setAttempt((value) => value + 1)}
      />
    );
  }

  const booking = resource.data;
  const updateBooking = (data: Booking) =>
    setResource((current) => ({ ...current, data }));

  return (
    <div className="space-y-7">
      <Link
        className={cn(buttonVariants({ variant: "ghost" }), "w-fit")}
        href="/dashboard/customer/bookings"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Back to my bookings
      </Link>
      <header className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold tracking-[0.12em] text-accent uppercase">
            Booking details
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold">
            {booking.packageSnapshot.name}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Requested {formatBookingDate(booking.createdAt, true)}
          </p>
        </div>
        <StatusBadge status={booking.status} />
      </header>
      {booking.cancellation ? (
        <p
          className="rounded-control border border-destructive/25 bg-destructive/5 p-4 text-sm"
          role="status"
        >
          CaterPro cancelled this booking: {booking.cancellation.reason}
        </p>
      ) : null}
      <BookingStatusTimeline status={booking.status} />
      <div className="grid items-start gap-6 lg:grid-cols-2 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <BookingPackageSnapshot booking={booking} />
        <div className="min-w-0 space-y-6">
          <BookingEventDetails booking={booking} />
          <BookingTotals booking={booking} />
          <div className="space-y-4">
            <BookingPaymentStatus booking={booking} />
            <PayNowButton booking={booking} />
          </div>
          <BookingReview booking={booking} onUpdated={updateBooking} />
          <BookingIssue booking={booking} onUpdated={updateBooking} />
        </div>
      </div>
      {booking.completedAt ? (
        <p className="rounded-control border border-success/25 bg-success/5 p-4 text-sm text-success">
          Event completed {formatBookingDate(booking.completedAt, true)}.
        </p>
      ) : null}
    </div>
  );
}
