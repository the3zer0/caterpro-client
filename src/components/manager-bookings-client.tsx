"use client";

import { useState } from "react";
import { Eye, FileCheck2, XCircle } from "lucide-react";
import { toast } from "@/components/ui-kit/motion-toast";
import { BookingCustomerInfo, BookingEventDetails, BookingPackageSnapshot, BookingPaymentStatus, BookingStatusTimeline, BookingTotals, formatBookingDate } from "@/components/booking-display";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { ConfirmDialog } from "@/components/ui-kit/confirm-dialog";
import { EmptyState } from "@/components/ui-kit/empty-state";
import { ErrorState } from "@/components/ui-kit/error-state";
import { LoadingSkeletons } from "@/components/ui-kit/loading-skeletons";
import { PageHeader } from "@/components/ui-kit/page-header";
import { PriceTag } from "@/components/ui-kit/price-tag";
import { StatusBadge } from "@/components/ui-kit/status-badge";
import { bookingDisplayStatus, bookingSchema, bookingStatusSchema, type Booking, type BookingEnvelope } from "@/lib/booking-types";
import { ApiError, apiFetch } from "@/lib/api";
import { useApiResource } from "@/lib/use-api-resource";
import { useBookings } from "@/lib/use-bookings";

/** Opens a booking by id, even when it is not on the loaded page. */
function ManagerBookingDetails({ id }: Readonly<{ id: string }>) {
  const resource = useApiResource(
    `/api/manager/bookings/${encodeURIComponent(id)}`,
    bookingSchema,
  );
  if (resource.error) {
    return (
      <div className="p-4 sm:p-6">
        <ErrorState description={resource.error} onRetry={resource.reload} />
      </div>
    );
  }
  if (!resource.data) {
    return (
      <div className="p-4 sm:p-6">
        <LoadingSkeletons count={2} variant="card-grid" />
      </div>
    );
  }
  const booking = resource.data;
  return (
    <div className="space-y-6 p-4 sm:p-6">
      <div className="flex items-center justify-between gap-4">
        <h3 className="font-display text-xl font-semibold">
          {booking.packageSnapshot.name}
        </h3>
        <StatusBadge status={booking.status} />
      </div>
      {booking.cancellation ? (
        <p className="rounded-control border border-destructive/25 bg-destructive/5 p-4 text-sm">
          CaterPro cancelled this booking: {booking.cancellation.reason}
        </p>
      ) : null}
      <BookingCustomerInfo customer={booking.customer} />
      <BookingEventDetails booking={booking} />
      <BookingPackageSnapshot booking={booking} />
      <BookingTotals booking={booking} />
      <BookingPaymentStatus booking={booking} />
      <BookingStatusTimeline status={booking.status} />
    </div>
  );
}

type BookingDecision = "accept" | "reject";

export function ManagerBookingsClient({
  initialBookingId = "",
}: Readonly<{ initialBookingId?: string }>) {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");
  const { data: bookings, pagination, loading, error, retry } = useBookings(
    statusFilter
      ? `/api/manager/bookings?status=${encodeURIComponent(statusFilter)}`
      : "/api/manager/bookings",
    page,
  );
  const [selectedBookingId, setSelectedBookingId] =
    useState(initialBookingId);
  const [decision, setDecision] = useState<{
    booking: Booking;
    value: BookingDecision;
  } | null>(null);
  const [decisionPending, setDecisionPending] = useState(false);

  async function submitDecision() {
    if (!decision) return;
    setDecisionPending(true);
    try {
      await apiFetch<BookingEnvelope>(
        `/api/manager/bookings/${encodeURIComponent(decision.booking.id)}/decision`,
        {
          method: "PATCH",
          body: JSON.stringify({ decision: decision.value }),
        },
      );
      toast.success(
        decision.value === "accept" ? "Booking accepted." : "Booking rejected.",
      );
      setDecision(null);
      setSelectedBookingId("");
      retry();
    } catch (actionError) {
      toast.error(
        actionError instanceof ApiError
          ? actionError.message
          : "The booking decision could not be saved.",
      );
    } finally {
      setDecisionPending(false);
    }
  }

  const items = bookings ?? [];

  function BookingActions({ booking }: Readonly<{ booking: Booking }>) {
    return (
      <div className="flex flex-wrap gap-2">
        <Button
          onClick={() => setSelectedBookingId(booking.id)}
          size="sm"
          variant="outline"
        >
          <Eye aria-hidden="true" className="size-4" />
          Details
        </Button>
        {booking.status === "Pending" ? (
          <>
            <Button
              onClick={() => setDecision({ booking, value: "accept" })}
              size="sm"
              variant="secondary"
            >
              <FileCheck2 aria-hidden="true" className="size-4" />
              Accept
            </Button>
            <Button
              onClick={() => setDecision({ booking, value: "reject" })}
              size="sm"
              variant="ghost"
            >
              <XCircle aria-hidden="true" className="size-4" />
              Reject
            </Button>
          </>
        ) : null}
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <PageHeader
        description="Review requests for your packages, make a decision, and open saved booking details."
        title="Booking requests"
      />
      <label className="grid w-full gap-1.5 text-sm font-medium sm:w-64">
        Booking status
        <select
          className="h-11 rounded-control border border-input bg-card px-3 font-normal"
          onChange={(event) => {
            setStatusFilter(event.target.value);
            setPage(1);
          }}
          value={statusFilter}
        >
          <option value="">All statuses</option>
          {bookingStatusSchema.options.map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
      </label>
      {loading ? (
        <LoadingSkeletons columns={7} count={5} variant="table" />
      ) : error ? (
        <ErrorState description={error} onRetry={retry} />
      ) : items.length === 0 && statusFilter ? (
        <EmptyState
          action={{ label: "Show all bookings", onClick: () => setStatusFilter("") }}
          description={`No bookings are ${statusFilter.toLowerCase()} right now.`}
          icon={FileCheck2}
          title="No matching bookings"
        />
      ) : items.length === 0 ? (
        <EmptyState
          action={{ label: "Manage my packages", href: "/dashboard/manager/packages" }}
          description="Customer booking requests for your packages will appear here."
          icon={FileCheck2}
          title="No booking requests yet"
        />
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-card border border-border bg-card sm:block">
            <div className="max-h-[70vh] overflow-auto">
              <table className="w-full min-w-[900px] border-collapse text-left text-sm">
                <thead className="sticky top-0 z-10 bg-muted text-foreground">
                  <tr>
                    <th className="h-12 px-3 font-semibold" scope="col">Customer</th>
                    <th className="h-12 px-3 font-semibold" scope="col">Package / event</th>
                    <th className="h-12 px-3 font-semibold" scope="col">Date / location</th>
                    <th className="h-12 px-3 font-semibold" scope="col">Guests</th>
                    <th className="h-12 px-3 font-semibold" scope="col">Total</th>
                    <th className="h-12 px-3 font-semibold" scope="col">Status</th>
                    <th className="h-12 px-3 text-right font-semibold" scope="col">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {items.map((booking) => (
                    <tr key={booking.id}>
                      <td className="max-w-48 px-3 py-3">
                        <span className="block truncate font-medium">
                          {booking.customer?.name || "Unknown customer"}
                        </span>
                        <span className="block truncate text-xs text-muted-foreground">
                          {booking.customer?.phone || booking.customer?.email}
                        </span>
                      </td>
                      <td className="max-w-56 px-3 py-3">
                        <span className="block font-semibold">
                          {booking.packageSnapshot.name}
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          {booking.eventType}
                        </span>
                      </td>
                      <td className="max-w-52 px-3 py-3">
                        {formatBookingDate(booking.eventDate)}
                        <span className="block truncate text-xs text-muted-foreground" title={booking.location}>
                          {booking.location}
                        </span>
                      </td>
                      <td className="px-3 py-3">{booking.guestCount}</td>
                      <td className="px-3 py-3">
                        <PriceTag amount={booking.totalAmount} />
                      </td>
                      <td className="px-3 py-3">
                        <StatusBadge status={bookingDisplayStatus(booking)} />
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex justify-end">
                          <BookingActions booking={booking} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="space-y-4 sm:hidden">
            {items.map((booking) => (
              <article
                className="flex h-full flex-col gap-4 rounded-card border border-border bg-card p-4"
                key={booking.id}
              >
                <div>
                  <h2 className="font-display text-xl font-semibold">
                    {booking.packageSnapshot.name}
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {booking.eventType} · {formatBookingDate(booking.eventDate)}
                  </p>
                  <p className="mt-2 text-sm">
                    {booking.customer?.name || "Unknown customer"}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {booking.location}
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-sm text-muted-foreground">
                    {booking.guestCount} guests
                  </span>
                  <PriceTag amount={booking.totalAmount} />
                </div>
                <StatusBadge status={bookingDisplayStatus(booking)} />
                <BookingActions booking={booking} />
              </article>
            ))}
          </div>
        </>
      )}
      {pagination && pagination.totalPages > 1 ? (
        <nav aria-label="Booking pages" className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            {pagination.total} bookings · Page {pagination.page} of {pagination.totalPages}
          </p>
          <div className="flex gap-2">
            <Button disabled={page <= 1 || loading} onClick={() => setPage((value) => value - 1)} variant="outline">Previous</Button>
            <Button disabled={page >= pagination.totalPages || loading} onClick={() => setPage((value) => value + 1)} variant="outline">Next</Button>
          </div>
        </nav>
      ) : null}

      <ConfirmDialog
        cancelLabel="Go back"
        confirmLabel={decision?.value === "accept" ? "Accept booking" : "Reject booking"}
        description={
          decision?.value === "accept"
            ? "This confirms the customer's booking request. You can then advance event progress from the Events page."
            : "This rejects the customer's pending request. This decision cannot be reversed."
        }
        destructive={decision?.value === "reject"}
        onConfirm={() => void submitDecision()}
        onOpenChange={(open) => {
          if (!decisionPending && !open) setDecision(null);
        }}
        open={Boolean(decision)}
        pending={decisionPending}
        title={
          decision?.value === "accept"
            ? "Accept this booking?"
            : "Reject this booking?"
        }
      />

      <Sheet
        onOpenChange={(open) => {
          if (!open) setSelectedBookingId("");
        }}
        open={Boolean(selectedBookingId)}
      >
        <SheetContent className="w-full overflow-y-auto p-0 sm:max-w-2xl" side="right">
          <SheetHeader className="border-b border-border p-6 pr-16">
            <SheetTitle className="font-display text-2xl">
              Booking details
            </SheetTitle>
            <SheetDescription>
              Saved package and customer event details.
            </SheetDescription>
          </SheetHeader>
          {selectedBookingId ? (
            <ManagerBookingDetails id={selectedBookingId} />
          ) : null}
        </SheetContent>
      </Sheet>
    </div>
  );
}
