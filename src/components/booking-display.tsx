import { Check, Circle, Clock3 } from "lucide-react";
import { PublicImage } from "@/components/public-image";
import { PriceTag } from "@/components/ui-kit/price-tag";
import { StatusBadge } from "@/components/ui-kit/status-badge";
import type { Booking, BookingStatus } from "@/lib/booking-types";
import { cn } from "@/lib/utils";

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
        <ol className="mt-5 grid grid-cols-1 rounded-card border border-border bg-card p-5 @xl:grid-cols-5 @xl:px-3 @xl:py-6">
          {progressStatuses.map((step, index) => {
            const complete = index < currentIndex;
            const current = index === currentIndex;
            const Icon = complete ? Check : current ? Clock3 : Circle;
            return (
              <li
                aria-current={current ? "step" : undefined}
                className="relative flex items-center gap-3 pb-5 last:pb-0 @xl:flex-col @xl:gap-2.5 @xl:pb-0 @xl:text-center"
                key={step}
              >
                {index < progressStatuses.length - 1 ? (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute top-9 bottom-0 left-[17px] w-0.5 @xl:top-[17px] @xl:bottom-auto @xl:left-[calc(50%+18px)] @xl:h-0.5 @xl:w-[calc(100%-36px)]",
                      complete ? "bg-accent" : "bg-border",
                    )}
                  />
                ) : null}
                <span
                  className={cn(
                    "inline-flex size-9 shrink-0 items-center justify-center rounded-full",
                    complete && "bg-accent text-accent-foreground",
                    current && "bg-accent-soft/30 text-accent ring-2 ring-accent",
                    !complete && !current && "bg-muted text-muted-foreground",
                  )}
                >
                  <Icon aria-hidden="true" className="size-4" />
                </span>
                <span
                  className={cn(
                    "text-sm",
                    current ? "font-semibold" : "text-muted-foreground",
                  )}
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
    <section className="@container min-w-0 rounded-card border border-border bg-card p-5 sm:p-6">
      <p className="text-xs font-semibold tracking-[0.12em] text-accent uppercase">
        Package at time of booking
      </p>
      <div className="mt-4 grid gap-5 @lg:grid-cols-[12rem_minmax(0,1fr)]">
        <PublicImage
          alt={snapshot.name}
          className="aspect-[16/9] rounded-control @lg:aspect-[4/3]"
          sizes="(min-width: 1024px) 50vw, 100vw"
          src={snapshot.images[0]}
        />
        <div className="min-w-0">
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
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="font-display text-lg font-semibold">Saved menu</h3>
            <span className="text-sm text-muted-foreground">
              {snapshot.menuItems.length}{" "}
              {snapshot.menuItems.length === 1 ? "dish" : "dishes"}
            </span>
          </div>
          <ul className="mt-2 divide-y divide-border">
            {snapshot.menuItems.map((menuItem) => (
              <li
                className="flex items-start gap-4 py-4 last:pb-0"
                key={menuItem.id}
              >
                {menuItem.image ? (
                  <PublicImage
                    alt=""
                    className="size-16 shrink-0 rounded-control"
                    sizes="64px"
                    src={menuItem.image}
                  />
                ) : null}
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                    <span className="min-w-0 font-semibold break-words">
                      {menuItem.name}
                    </span>
                    <span className="rounded-pill bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                      {menuItem.foodCategory}
                    </span>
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
