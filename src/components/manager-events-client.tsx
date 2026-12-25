"use client";

import { useState } from "react";
import { ArrowRight, CalendarCheck2, MapPin, UserRound, UsersRound, Wallet } from "lucide-react";
import { toast } from "@/components/ui-kit/motion-toast";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui-kit/empty-state";
import { ErrorState } from "@/components/ui-kit/error-state";
import { LoadingSkeletons } from "@/components/ui-kit/loading-skeletons";
import { PageHeader } from "@/components/ui-kit/page-header";
import { PriceTag } from "@/components/ui-kit/price-tag";
import { StatusBadge } from "@/components/ui-kit/status-badge";
import { ApiError, apiFetch } from "@/lib/api";
import {
  bookingDisplayStatus,
  type Booking,
  type BookingEnvelope,
  type BookingStatus,
} from "@/lib/booking-types";
import { formatBookingDate } from "@/components/booking-display";
import { useBookings } from "@/lib/use-bookings";

const nextEventStatus: Partial<Record<BookingStatus, BookingStatus>> = {
  Confirmed: "Preparation",
  Preparation: "In Progress",
  "In Progress": "Completed",
};

const eventSteps: readonly BookingStatus[] = [
  "Confirmed",
  "Preparation",
  "In Progress",
  "Completed",
];

type EventGroup = Readonly<{
  title: string;
  description: string;
  statuses: readonly BookingStatus[];
}>;

const eventGroups: readonly EventGroup[] = [
  {
    title: "Upcoming",
    description: "Confirmed events getting ready to take place.",
    statuses: ["Confirmed", "Preparation"],
  },
  {
    title: "Ongoing",
    description: "Events currently in progress.",
    statuses: ["In Progress"],
  },
  {
    title: "Completed",
    description: "Events marked complete by your team.",
    statuses: ["Completed"],
  },
];

function EventStatusStepper({ status }: Readonly<{ status: BookingStatus }>) {
  const index = eventSteps.indexOf(status);
  return (
    <ol aria-label="Event progress" className="flex flex-wrap gap-2">
      {eventSteps.map((step, stepIndex) => {
        const passed = stepIndex <= index;
        return (
          <li
            aria-current={step === status ? "step" : undefined}
            className={
              passed
                ? "inline-flex min-h-8 items-center rounded-full border border-success/25 bg-success/5 px-3 text-xs font-medium text-success"
                : "inline-flex min-h-8 items-center rounded-full border border-border bg-muted/50 px-3 text-xs text-muted-foreground"
            }
            key={step}
          >
            {step}
          </li>
        );
      })}
    </ol>
  );
}

function EventCard({
  booking,
  pending,
  onAdvance,
}: Readonly<{
  booking: Booking;
  pending: boolean;
  onAdvance: (booking: Booking, status: BookingStatus) => void;
}>) {
  const nextStatus = nextEventStatus[booking.status];
  return (
    <article className="flex h-full flex-col rounded-card border border-border bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold tracking-[0.12em] text-accent uppercase">
            {booking.eventType}
          </p>
          <h3 className="mt-1 font-display text-xl font-semibold">
            {booking.packageSnapshot.name}
          </h3>
        </div>
        <StatusBadge status={bookingDisplayStatus(booking)} />
      </div>
      <div className="mt-5 grid gap-3 text-sm text-muted-foreground sm:grid-cols-2">
        <p className="flex items-start gap-2">
          <CalendarCheck2 aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {formatBookingDate(booking.eventDate)}
        </p>
        <p className="flex items-start gap-2">
          <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span className="break-words">{booking.location}</span>
        </p>
        <p className="flex items-start gap-2">
          <UsersRound aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {booking.guestCount} guests
        </p>
        <p className="flex items-start gap-2">
          <Wallet aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <PriceTag amount={booking.totalAmount} />
        </p>
        <p className="flex min-w-0 items-start gap-2 sm:col-span-2">
          <UserRound aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span className="min-w-0 break-words">
            <span className="font-medium text-foreground">
              {booking.customer?.name || "Unknown customer"}
            </span>
            {booking.customer?.phone ? ` · ${booking.customer.phone}` : null}
            {booking.customer?.email ? ` · ${booking.customer.email}` : null}
          </span>
        </p>
      </div>
      <div className="mt-5 border-t border-border pt-4">
        <EventStatusStepper status={booking.status} />
      </div>
      {nextStatus ? (
        <Button
          className="mt-5 self-start"
          disabled={pending}
          onClick={() => onAdvance(booking, nextStatus)}
        >
          {pending ? "Updating…" : `Advance to ${nextStatus}`}
          <ArrowRight aria-hidden="true" className="size-4" />
        </Button>
      ) : (
        <p className="mt-auto pt-4 text-sm font-medium text-success">
          Event completed
        </p>
      )}
    </article>
  );
}

export function ManagerEventsClient() {
  const [page, setPage] = useState(1);
  const { data: bookings, pagination, loading, error, retry } = useBookings(
    "/api/manager/bookings?scope=events",
    page,
  );
  const [pendingBookingId, setPendingBookingId] = useState<string | null>(null);

  async function advanceEvent(booking: Booking, status: BookingStatus) {
    setPendingBookingId(booking.id);
    try {
      await apiFetch<BookingEnvelope>(
        `/api/manager/bookings/${encodeURIComponent(booking.id)}/progress`,
        {
          method: "PATCH",
          body: JSON.stringify({ status }),
        },
      );
      toast.success(`Event moved to ${status.toLowerCase()}.`);
      retry();
    } catch (actionError) {
      toast.error(
        actionError instanceof ApiError
          ? actionError.message
          : "Event progress could not be updated.",
      );
    } finally {
      setPendingBookingId(null);
    }
  }

  if (loading) {
    return <LoadingSkeletons variant="card-grid" count={3} />;
  }
  if (error) {
    return <ErrorState description={error} onRetry={retry} />;
  }

  const activeBookings = (bookings ?? []).filter((booking) =>
    eventSteps.includes(booking.status),
  );

  return (
    <div className="space-y-8">
      <PageHeader
        description="Track confirmed events and advance each one through its allowed stages."
        title="Events"
      />
      {activeBookings.length === 0 ? (
        <EmptyState
          action={{ label: "View booking requests", href: "/dashboard/manager/bookings" }}
          description="Confirmed and completed events will appear here. Pending, rejected, and cancelled requests stay in Booking requests."
          icon={CalendarCheck2}
          title="No events to track"
        />
      ) : (
        eventGroups.map((group) => {
          const items = activeBookings
            .filter((booking) => group.statuses.includes(booking.status))
            .sort((left, right) =>
              group.title === "Completed"
                ? right.eventDate.localeCompare(left.eventDate)
                : left.eventDate.localeCompare(right.eventDate),
            );

          return (
            <section aria-labelledby={`events-${group.title}`} key={group.title}>
              <header className="mb-4">
                <h2
                  className="font-display text-2xl font-semibold"
                  id={`events-${group.title}`}
                >
                  {group.title}
                  <span className="ml-2 align-middle font-sans text-sm font-medium text-muted-foreground">
                    {items.length}
                  </span>
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {group.description}
                </p>
              </header>
              {items.length ? (
                <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-2">
                  {items.map((booking) => (
                    <EventCard
                      booking={booking}
                      key={booking.id}
                      onAdvance={(item, status) =>
                        void advanceEvent(item, status)
                      }
                      pending={pendingBookingId === booking.id}
                    />
                  ))}
                </div>
              ) : (
                <p className="rounded-card border border-dashed border-border-strong px-5 py-6 text-sm text-muted-foreground">
                  No {group.title.toLowerCase()} events right now.
                </p>
              )}
            </section>
          );
        })
      )}
      {pagination && pagination.totalPages > 1 ? (
        <nav aria-label="Event pages" className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            {pagination.total} events · Page {pagination.page} of {pagination.totalPages}
          </p>
          <div className="flex gap-2">
            <Button disabled={page <= 1 || loading} onClick={() => setPage((value) => value - 1)} variant="outline">Previous</Button>
            <Button disabled={page >= pagination.totalPages || loading} onClick={() => setPage((value) => value + 1)} variant="outline">Next</Button>
          </div>
        </nav>
      ) : null}
    </div>
  );
}
