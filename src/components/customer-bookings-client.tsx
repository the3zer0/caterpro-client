"use client";

import Link from "next/link";
import { useState } from "react";
import { Ban, CalendarDays, Eye } from "lucide-react";
import { toast } from "@/components/ui-kit/motion-toast";
import { Button, buttonVariants } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui-kit/confirm-dialog";
import { EmptyState } from "@/components/ui-kit/empty-state";
import { ErrorState } from "@/components/ui-kit/error-state";
import { LoadingSkeletons } from "@/components/ui-kit/loading-skeletons";
import { PageHeader } from "@/components/ui-kit/page-header";
import { PriceTag } from "@/components/ui-kit/price-tag";
import { StatusBadge } from "@/components/ui-kit/status-badge";
import { PayNowButton } from "@/components/pay-now-button";
import { ApiError, apiFetch } from "@/lib/api";
import { type Booking, type BookingEnvelope } from "@/lib/booking-types";
import { formatBookingDate, PaymentBadge } from "@/components/booking-display";
import { useBookings } from "@/lib/use-bookings";
import { cn } from "@/lib/utils";

function BookingActions({
  booking,
  onCancel,
  pending,
}: Readonly<{
  booking: Booking;
  onCancel: (booking: Booking) => void;
  pending: boolean;
}>) {
  return (
    <div className="flex flex-wrap gap-2 sm:flex-nowrap sm:justify-end">
      <Link
        className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
        href={`/dashboard/customer/bookings/${encodeURIComponent(booking.id)}`}
      >
        <Eye aria-hidden="true" className="size-4" />
        Details
      </Link>
      <PayNowButton booking={booking} />
      {booking.status === "Pending" ? (
        <Button
          disabled={pending}
          onClick={() => onCancel(booking)}
          size="sm"
          variant="ghost"
        >
          <Ban aria-hidden="true" className="size-4" />
          Cancel
        </Button>
      ) : null}
    </div>
  );
}

export function CustomerBookingsClient() {
  const [page, setPage] = useState(1);
  const { data: bookings, pagination, loading, error, retry } = useBookings(
    "/api/customer/bookings",
    page,
  );
  const [bookingToCancel, setBookingToCancel] = useState<Booking | null>(null);
  const [cancelPending, setCancelPending] = useState(false);

  async function cancelBooking() {
    if (!bookingToCancel) return;
    setCancelPending(true);
    try {
      await apiFetch<BookingEnvelope>(
        `/api/customer/bookings/${encodeURIComponent(bookingToCancel.id)}/cancel`,
        { method: "PATCH" },
      );
      toast.success("Booking cancelled.");
      setBookingToCancel(null);
      retry();
    } catch (cancelError) {
      toast.error(
        cancelError instanceof ApiError
          ? cancelError.message
          : "The booking could not be cancelled.",
      );
    } finally {
      setCancelPending(false);
    }
  }

  if (loading) {
    return <LoadingSkeletons columns={7} count={5} variant="table" />;
  }
  if (error) {
    return <ErrorState description={error} onRetry={retry} />;
  }

  const items = bookings ?? [];

  return (
    <div className="space-y-7">
      <PageHeader
        description="Review event details, track booking progress, and manage pending requests."
        title="My bookings"
      />
      {items.length === 0 ? (
        <EmptyState
          action={{ label: "Explore catering services", href: "/dashboard/customer/packages" }}
          description="Your booking requests will appear here after you request a package."
          icon={CalendarDays}
          title="No bookings yet"
        />
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-card border border-border bg-card sm:block">
            <div className="max-h-[70vh] overflow-auto">
              <table className="w-full min-w-[820px] border-collapse text-left text-sm">
                <thead className="sticky top-0 z-10 bg-muted text-foreground">
                  <tr>
                    <th className="h-12 px-3 font-semibold" scope="col">
                      Package
                    </th>
                    <th className="h-12 px-3 font-semibold" scope="col">
                      Date
                    </th>
                    <th className="h-12 px-3 font-semibold" scope="col">
                      Guests
                    </th>
                    <th className="h-12 px-3 font-semibold" scope="col">
                      Total
                    </th>
                    <th className="h-12 px-3 font-semibold" scope="col">
                      Booking
                    </th>
                    <th className="h-12 px-3 font-semibold" scope="col">
                      Payment
                    </th>
                    <th className="h-12 px-3 text-right font-semibold" scope="col">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {items.map((booking) => (
                    <tr key={booking.id}>
                      <td className="max-w-56 px-3 py-3">
                        <p className="font-semibold">
                          {booking.packageSnapshot.name}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {booking.eventType}
                        </p>
                      </td>
                      <td className="px-3 py-3">
                        {formatBookingDate(booking.eventDate)}
                      </td>
                      <td className="px-3 py-3">{booking.guestCount}</td>
                      <td className="px-3 py-3">
                        <PriceTag amount={booking.totalAmount} />
                      </td>
                      <td className="px-3 py-3">
                        <StatusBadge status={booking.status} />
                      </td>
                      <td className="px-3 py-3">
                        <PaymentBadge booking={booking} />
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex justify-end">
                          <BookingActions
                            booking={booking}
                            onCancel={setBookingToCancel}
                            pending={cancelPending}
                          />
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
                    {booking.eventType}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-muted-foreground">Event date</p>
                    <p className="mt-1 font-medium">
                      {formatBookingDate(booking.eventDate)}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Guests</p>
                    <p className="mt-1 font-medium">{booking.guestCount}</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <PriceTag amount={booking.totalAmount} />
                  <div className="flex flex-wrap gap-2">
                    <StatusBadge status={booking.status} />
                    <PaymentBadge booking={booking} />
                  </div>
                </div>
                <BookingActions
                  booking={booking}
                  onCancel={setBookingToCancel}
                  pending={cancelPending}
                />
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
        cancelLabel="Keep booking"
        confirmLabel="Cancel booking"
        description="This will cancel your pending request. It cannot be cancelled after the manager confirms it."
        destructive
        onConfirm={() => void cancelBooking()}
        onOpenChange={(open) => {
          if (!cancelPending && !open) setBookingToCancel(null);
        }}
        open={Boolean(bookingToCancel)}
        pending={cancelPending}
        title="Cancel this booking?"
      />
    </div>
  );
}
