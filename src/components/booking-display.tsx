import { Check, Circle, Clock3 } from "lucide-react";
import { PublicImage } from "@/components/public-image";
import { PriceTag } from "@/components/ui-kit/price-tag";
import { StatusBadge } from "@/components/ui-kit/status-badge";
import type { Booking, BookingStatus } from "@/lib/booking-types";

const progressStatuses: readonly BookingStatus[] = [
  "Pending",
  "Confirmed",
  "Preparation",
  "In Progress",
  "Completed",
];

export function formatBookingDate(value: string, withTime = false): string {
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(`${value}T00:00:00`)
    : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat("en-BD", {
    dateStyle: "medium",
    ...(withTime ? { timeStyle: "short" as const } : {}),
  }).format(date);
}

export function BookingStatusTimeline({
  status,
}: Readonly<{ status: BookingStatus }>) {
  const terminal = status === "Cancelled" || status === "Rejected";
  const currentIndex = progressStatuses.indexOf(status);

  return (
    <section aria-label="Booking status timeline" className="@container">
      <h2 className="font-display text-xl font-semibold">Booking progress</h2>
      {terminal ? (
        <div className="mt-4 rounded-control border border-border bg-muted/50 p-4">
          <StatusBadge status={status} />
          <p className="mt-2 text-sm text-muted-foreground">
            This booking request has ended and cannot move through the event
            stages.
          </p>
        </div>
      ) : (
        <ol className="mt-5 grid grid-cols-1 gap-3 @xl:grid-cols-5">
          {progressStatuses.map((step, index) => {
            const complete = index < currentIndex;
            const current = index === currentIndex;
            const Icon = complete ? Check : current ? Clock3 : Circle;
            return (
              <li
                aria-current={current ? "step" : undefined}
                className="flex items-center gap-3 rounded-control border border-border bg-card p-3 @xl:flex-col @xl:items-start @xl:justify-center @xl:p-4"
                key={step}
              >
                <span
                  className={
                    complete || current
                      ? "inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-accent-soft/30 text-accent"
                      : "inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground"
                  }
                >
                  <Icon aria-hidden="true" className="size-4" />
                </span>
                <span
                  className={
                    current
                      ? "font-semibold"
                      : "text-sm text-muted-foreground"
                  }
                >
                  {step}
                  {current ? <span className="sr-only">, current step</span> : null}
                </span>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}

export function BookingPackageSnapshot({
  booking,
}: Readonly<{ booking: Booking }>) {
  const snapshot = booking.packageSnapshot;

  return (
    <section className="rounded-card border border-border bg-card p-5 sm:p-6">
      <p className="text-sm font-semibold tracking-[0.12em] text-accent uppercase">
        Package at time of booking
      </p>
      <div className="mt-4 grid gap-5 sm:grid-cols-[10rem_1fr]">
        <PublicImage
          alt={snapshot.name}
          className="aspect-[4/3] rounded-control"
          sizes="(min-width: 640px) 160px, 100vw"
          src={snapshot.images[0]}
        />
        <div>
          <h2 className="font-display text-xl font-semibold">{snapshot.name}</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {snapshot.description}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            <PriceTag amount={snapshot.pricePerPerson} perPerson />
            <span className="text-muted-foreground">
              Minimum {snapshot.minGuests} guests
            </span>
          </div>
        </div>
      </div>
      {snapshot.menuItems.length ? (
        <div className="mt-6 border-t border-border pt-5">
          <h3 className="font-display text-lg font-semibold">Saved menu</h3>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {snapshot.menuItems.map((menuItem) => (
              <li
                className="flex items-start gap-3 rounded-control bg-muted/50 p-3"
                key={menuItem.id}
              >
                {menuItem.image ? (
                  <PublicImage
                    alt=""
                    className="size-14 shrink-0 rounded-control"
                    sizes="56px"
                    src={menuItem.image}
                  />
                ) : null}
                <span>
                  <span className="block font-medium">{menuItem.name}</span>
                  <span className="block text-xs text-accent">
                    {menuItem.foodCategory}
                  </span>
                  {menuItem.description ? (
                    <span className="mt-1 block text-sm text-muted-foreground">
                      {menuItem.description}
                    </span>
                  ) : null}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

export function BookingTotals({
  booking,
}: Readonly<{ booking: Booking }>) {
  return (
    <section className="rounded-card border border-border bg-card p-5 sm:p-6">
      <h2 className="font-display text-xl font-semibold">Booking total</h2>
      <dl className="mt-4 space-y-3">
        <div className="flex justify-between gap-4 text-sm">
          <dt className="text-muted-foreground">
            BDT {booking.packageSnapshot.pricePerPerson} × {booking.guestCount}{" "}
            guests
          </dt>
          <dd className="font-medium tabular-nums">
            BDT{" "}
            {new Intl.NumberFormat("en-BD").format(
              booking.packageSnapshot.pricePerPerson * booking.guestCount,
            )}
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-4 border-t border-border pt-3">
          <dt className="font-semibold">Total</dt>
          <dd>
            <PriceTag amount={booking.totalAmount} className="text-xl" />
          </dd>
        </div>
      </dl>
      <p className="mt-3 text-xs text-muted-foreground">
        This total is stored with the booking and is based on the saved package
        price and guest count.
      </p>
    </section>
  );
}

export function BookingEventDetails({
  booking,
}: Readonly<{ booking: Booking }>) {
  return (
    <section className="rounded-card border border-border bg-card p-5 sm:p-6">
      <h2 className="font-display text-xl font-semibold">Event details</h2>
      <dl className="mt-4 grid gap-x-6 gap-y-4 sm:grid-cols-2">
        <div>
          <dt className="text-sm text-muted-foreground">Event type</dt>
          <dd className="mt-1 font-medium">{booking.eventType}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted-foreground">Event date</dt>
          <dd className="mt-1 font-medium">
            {formatBookingDate(booking.eventDate)}
          </dd>
        </div>
        <div>
          <dt className="text-sm text-muted-foreground">Location</dt>
          <dd className="mt-1 break-words font-medium">{booking.location}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted-foreground">Guest count</dt>
          <dd className="mt-1 font-medium">{booking.guestCount}</dd>
        </div>
        {booking.specialInstructions ? (
          <div className="sm:col-span-2">
            <dt className="text-sm text-muted-foreground">
              Special instructions
            </dt>
            <dd className="mt-1 whitespace-pre-line font-medium">
              {booking.specialInstructions}
            </dd>
          </div>
        ) : null}
      </dl>
    </section>
  );
}

export function PaymentBadge({
  booking,
}: Readonly<{ booking: Pick<Booking, "status" | "paymentStatus"> }>) {
  return (
    <StatusBadge
      status={
        booking.status === "Completed" && booking.paymentStatus === "Unpaid"
          ? "Awaiting Payment"
          : booking.paymentStatus
      }
    />
  );
}

export function BookingCustomerInfo({
  customer,
}: Readonly<{ customer: Booking["customer"] }>) {
  return (
    <section className="rounded-card border border-border bg-card p-5 sm:p-6">
      <h2 className="font-display text-xl font-semibold">Customer</h2>
      {customer ? (
        <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-muted-foreground">Name</dt>
            <dd className="mt-1 font-medium">{customer.name || "Not provided"}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Phone</dt>
            <dd className="mt-1 font-medium">{customer.phone || "Not provided"}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-muted-foreground">Email</dt>
            <dd className="mt-1 break-all font-medium">
              <a className="text-primary underline" href={`mailto:${customer.email}`}>
                {customer.email}
              </a>
            </dd>
          </div>
        </dl>
      ) : (
        <p className="mt-2 text-sm text-muted-foreground">
          Customer information is unavailable.
        </p>
      )}
    </section>
  );
}

export function BookingPaymentStatus({
  booking,
}: Readonly<{
  booking: Pick<Booking, "status" | "paymentStatus">;
}>) {
  return (
    <section className="rounded-card border border-border bg-card p-5 sm:p-6">
      <h2 className="font-display text-xl font-semibold">Payment</h2>
      <p className="mt-3 text-sm text-muted-foreground">
        {booking.paymentStatus === "Paid"
          ? "This booking is paid in full."
          : booking.status === "Completed"
            ? "The event is complete, so the full amount is now due."
            : booking.status === "Cancelled" || booking.status === "Rejected"
              ? "No payment is due for this booking."
              : "Payment is available after the event is marked complete."}
      </p>
      <div className="mt-3">
        <PaymentBadge booking={booking} />
      </div>
    </section>
  );
}
