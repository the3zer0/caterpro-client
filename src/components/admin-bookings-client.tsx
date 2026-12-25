"use client";

import { useState, type FormEvent } from "react";
import { CalendarDays, Eye, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui-kit/empty-state";
import { ErrorState } from "@/components/ui-kit/error-state";
import { LoadingSkeletons } from "@/components/ui-kit/loading-skeletons";
import { PageHeader } from "@/components/ui-kit/page-header";
import { PriceTag } from "@/components/ui-kit/price-tag";
import { StatusBadge } from "@/components/ui-kit/status-badge";
import {
  BookingEventDetails,
  BookingPackageSnapshot,
  BookingPaymentStatus,
  BookingStatusTimeline,
  PaymentBadge,
} from "@/components/booking-display";
import { AdminBookingModeration } from "@/components/admin-booking-moderation";
import { ManagerSelect } from "@/components/manager-select";
import {
  adminBookingPageSchema,
  adminBookingSchema,
  type AdminBooking,
} from "@/lib/admin-types";
import { bookingDisplayStatus } from "@/lib/booking-types";
import { useApiResource } from "@/lib/use-api-resource";

const bookingStatuses = ["Pending", "Confirmed", "Preparation", "In Progress", "Completed", "Cancelled", "Rejected"] as const;
const paymentStatuses = ["Unpaid", "Pending", "Paid", "Failed", "Refunded"] as const;

function BookingDetails({
  id,
  onClose,
  onChanged,
}: Readonly<{ id: string; onClose: () => void; onChanged: () => void }>) {
  const resource = useApiResource(
    `/api/admin/bookings/${encodeURIComponent(id)}`,
    adminBookingSchema,
  );
  const [updated, setUpdated] = useState<AdminBooking | null>(null);
  const booking = updated ?? resource.data;
  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">Booking details</DialogTitle>
          <DialogDescription>Event and account information recorded with this booking.</DialogDescription>
        </DialogHeader>
        {resource.error ? (
          <ErrorState description={resource.error} onRetry={resource.reload} />
        ) : !booking ? (
          <LoadingSkeletons count={2} variant="card-grid" />
        ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="break-all text-sm text-muted-foreground">Booking {booking.id}</p>
            <StatusBadge status={bookingDisplayStatus(booking)} />
          </div>
          <div className="grid gap-3 rounded-control border border-border p-4 sm:grid-cols-2">
            <div><p className="text-xs text-muted-foreground">Customer</p><p className="mt-1 font-medium">{booking.customer?.name || "Unknown"} · {booking.customer?.email || "Unavailable"}</p></div>
            <div><p className="text-xs text-muted-foreground">Manager</p><p className="mt-1 font-medium">{booking.manager?.name || "Unknown"} · {booking.manager?.email || "Unavailable"}</p></div>
          </div>
          <AdminBookingModeration
            booking={booking}
            onUpdated={(data) => {
              setUpdated(data);
              onChanged();
            }}
          />
          <BookingPackageSnapshot booking={booking} />
          <BookingEventDetails booking={booking} />
          <BookingStatusTimeline status={booking.status} />
          <div className="grid gap-5 sm:grid-cols-2">
              <section className="rounded-card border border-border bg-card p-5">
                <h2 className="font-display text-lg font-semibold">Amount</h2>
                <PriceTag amount={booking.totalAmount} className="mt-3 text-xl" />
              </section>
              <BookingPaymentStatus booking={booking} />
          </div>
        </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function AdminBookingsClient({
  initialBookingId = "",
}: Readonly<{ initialBookingId?: string }>) {
  const [queryInput, setQueryInput] = useState("");
  const [query, setQuery] = useState("");
  const [managerId, setManagerId] = useState("");
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);
  const [issue, setIssue] = useState("");
  const [selectedId, setSelectedId] = useState(initialBookingId);

  const params = new URLSearchParams({ page: String(page), limit: "20" });
  if (query) params.set("q", query);
  if (managerId) params.set("managerId", managerId);
  if (status) params.set("status", status);
  if (paymentStatus) params.set("paymentStatus", paymentStatus);
  if (issue) params.set("issue", issue);
  if (dateFrom) params.set("eventDateFrom", dateFrom);
  if (dateTo) params.set("eventDateTo", dateTo);
  const resource = useApiResource(`/api/admin/bookings?${params}`, adminBookingPageSchema);

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (dateFrom && dateTo && dateFrom > dateTo) return;
    setQuery(queryInput.trim());
    setPage(1);
  }

  function clearFilters() {
    setQueryInput("");
    setQuery("");
    setManagerId("");
    setIssue("");
    setStatus("");
    setPaymentStatus("");
    setDateFrom("");
    setDateTo("");
    setPage(1);
  }

  return (
    <div className="space-y-7">
      <PageHeader
        description="Search customer identity and filter all booking activity by manager, event dates, and status."
        title="Bookings"
      />
      <form className="grid gap-3 rounded-card border border-border bg-card p-4 sm:grid-cols-2 xl:grid-cols-4" onSubmit={applyFilters}>
        <label className="grid gap-1.5 text-sm font-medium sm:col-span-2">
          Search customer
          <span className="relative">
            <Search aria-hidden="true" className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <input className="h-11 w-full rounded-control border border-input bg-background pr-3 pl-10 font-normal" onChange={(event) => setQueryInput(event.target.value)} placeholder="Name or email" value={queryInput} />
          </span>
        </label>
        <ManagerSelect
          onChange={(value) => { setManagerId(value); setPage(1); }}
          value={managerId}
        />
        <label className="grid gap-1.5 text-sm font-medium">
          Reported issues
          <select className="h-11 rounded-control border border-input bg-background px-3 font-normal" onChange={(event) => { setIssue(event.target.value); setPage(1); }} value={issue}>
            <option value="">All bookings</option>
            <option value="Open">Open issues</option>
            <option value="Resolved">Resolved issues</option>
          </select>
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          Booking status
          <select className="h-11 rounded-control border border-input bg-background px-3 font-normal" onChange={(event) => { setStatus(event.target.value); setPage(1); }} value={status}>
            <option value="">All statuses</option>
            {bookingStatuses.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          Payment status
          <select className="h-11 rounded-control border border-input bg-background px-3 font-normal" onChange={(event) => { setPaymentStatus(event.target.value); setPage(1); }} value={paymentStatus}>
            <option value="">All payment statuses</option>
            {paymentStatuses.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          Event date from
          <input className="h-11 rounded-control border border-input bg-background px-3 font-normal" onChange={(event) => { setDateFrom(event.target.value); setPage(1); }} type="date" value={dateFrom} />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          Event date to
          <input className="h-11 rounded-control border border-input bg-background px-3 font-normal" onChange={(event) => { setDateTo(event.target.value); setPage(1); }} type="date" value={dateTo} />
        </label>
        <div className="flex flex-wrap items-end gap-2 sm:col-span-2 xl:col-span-4">
          <Button type="submit">Apply filters</Button>
          <Button onClick={clearFilters} type="button" variant="outline">Clear filters</Button>
          {dateFrom && dateTo && dateFrom > dateTo ? <p className="pb-2 text-sm text-destructive">Start date must be on or before end date.</p> : null}
        </div>
      </form>

      {resource.loading && !resource.data ? <LoadingSkeletons variant="table" count={5} columns={6} /> : null}
      {resource.error && !resource.data ? <ErrorState description={resource.error} onRetry={resource.reload} /> : null}
      {resource.data ? (
        <>
          <p className="text-sm text-muted-foreground">{resource.data.total} bookings</p>
          {!resource.data.items.length ? (
            <EmptyState action={{ label: "Clear filters", onClick: clearFilters }} description="No booking records match the selected filters." icon={CalendarDays} title="No bookings found" />
          ) : (
            <>
              <div className="hidden overflow-x-auto rounded-card border border-border bg-card sm:block">
                <table className="w-full min-w-[860px] text-left text-sm">
                  <thead className="bg-muted"><tr>
                    <th className="h-12 px-3" scope="col">Customer</th>
                    <th className="h-12 px-3" scope="col">Package / event</th>
                    <th className="h-12 px-3" scope="col">Event date</th>
                    <th className="h-12 px-3" scope="col">Total</th>
                    <th className="h-12 px-3" scope="col">Booking</th>
                    <th className="h-12 px-3" scope="col">Payment</th>
                    <th className="h-12 px-3 text-right" scope="col">Details</th>
                  </tr></thead>
                  <tbody className="divide-y divide-border">
                    {resource.data.items.map((booking) => (
                      <tr key={booking.id}>
                        <td className="max-w-56 px-3 py-3"><span className="block truncate font-medium">{booking.customer?.name || "Unknown customer"}</span><span className="block truncate text-xs text-muted-foreground">{booking.customer?.email}</span></td>
                        <td className="px-3 py-3"><span className="font-medium">{booking.packageSnapshot.name}</span><span className="block text-xs text-muted-foreground">{booking.eventType}</span></td>
                        <td className="px-3 py-3">{booking.eventDate}</td>
                        <td className="px-3 py-3"><PriceTag amount={booking.totalAmount} /></td>
                        <td className="px-3 py-3"><StatusBadge status={booking.status} />{booking.issue?.status === "Open" ? <span className="mt-1 block text-xs font-semibold text-destructive">Issue reported</span> : null}</td>
                        <td className="px-3 py-3"><PaymentBadge booking={booking} /></td>
                        <td className="px-3 py-3 text-right"><Button onClick={() => setSelectedId(booking.id)} size="sm" variant="outline"><Eye aria-hidden="true" className="size-4" />Details</Button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <ul className="space-y-3 sm:hidden">
                {resource.data.items.map((booking) => (
                  <li className="rounded-card border border-border bg-card p-4" key={booking.id}>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div><h2 className="font-semibold">{booking.packageSnapshot.name}</h2><p className="mt-1 text-sm text-muted-foreground">{booking.eventType} · {booking.eventDate}</p></div>
                      <StatusBadge status={bookingDisplayStatus(booking)} />
                    </div>
                    <p className="mt-3 text-sm">{booking.customer?.name || "Unknown customer"}</p>
                    <div className="mt-3 flex items-center justify-between gap-2"><PriceTag amount={booking.totalAmount} /><Button onClick={() => setSelectedId(booking.id)} size="sm" variant="outline">Details</Button></div>
                  </li>
                ))}
              </ul>
              <nav aria-label="Booking pages" className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-muted-foreground">Page {resource.data.page} of {Math.max(resource.data.totalPages, 1)}</p>
                <div className="flex gap-2">
                  <Button disabled={resource.data.page <= 1 || resource.loading} onClick={() => setPage((value) => value - 1)} variant="outline">Previous</Button>
                  <Button disabled={resource.data.page >= resource.data.totalPages || resource.loading} onClick={() => setPage((value) => value + 1)} variant="outline">Next</Button>
                </div>
              </nav>
            </>
          )}
        </>
      ) : null}
      {selectedId ? <BookingDetails id={selectedId} key={selectedId} onChanged={resource.reload} onClose={() => setSelectedId("")} /> : null}
    </div>
  );
}
