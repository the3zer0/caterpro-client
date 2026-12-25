"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowRight,
  CalendarDays,
  ClipboardList,
  Clock3,
  CreditCard,
  PackageOpen,
  UsersRound,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui-kit/empty-state";
import { ErrorState } from "@/components/ui-kit/error-state";
import { LoadingSkeletons } from "@/components/ui-kit/loading-skeletons";
import { MotionCard } from "@/components/ui-kit/motion-primitives";
import { PageHeader } from "@/components/ui-kit/page-header";
import { PriceTag } from "@/components/ui-kit/price-tag";
import { StatusBadge } from "@/components/ui-kit/status-badge";
import { ApiError, apiFetch } from "@/lib/api";
import type { Booking } from "@/lib/booking-types";
import {
  dashboardSchema,
  type AdminDashboardSummary,
  type CustomerDashboardSummary,
  type DashboardSummary,
  type ManagerDashboardSummary,
} from "@/lib/dashboard-types";
import { parseApiEnvelope } from "@/lib/public-api";
import { cn } from "@/lib/utils";

const chartColors = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
];

function formatMonth(month: string) {
  const date = new Date(`${month}-01T00:00:00.000Z`);
  return Number.isNaN(date.getTime())
    ? month
    : new Intl.DateTimeFormat("en", { month: "short", year: "2-digit" }).format(date);
}

function SummaryCard({
  label,
  value,
  note,
  icon: Icon,
}: Readonly<{
  label: string;
  value: ReactNode;
  note?: string;
  icon: typeof CalendarDays;
}>) {
  return (
    <MotionCard className="flex h-full flex-col rounded-card border border-border bg-card p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-accent-soft/30 text-accent">
          <Icon aria-hidden="true" className="size-5" />
        </span>
      </div>
      <p className="mt-4 font-display text-3xl font-semibold tabular-nums">
        {value}
      </p>
      {note ? <p className="mt-1 text-xs text-muted-foreground">{note}</p> : null}
    </MotionCard>
  );
}

function RevenueChart({
  data,
  title,
}: Readonly<{
  data: readonly { month: string; revenue: number; transactions: number }[];
  title: string;
}>) {
  const hasRevenue = data.some((row) => row.revenue > 0);
  return (
    <section className="min-w-0 rounded-card border border-border bg-card p-5 sm:p-6">
      <h2 className="font-display text-xl font-semibold">{title}</h2>
      {hasRevenue ? (
        <div className="mt-4 h-64" role="img" aria-label={title}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              accessibilityLayer
              data={data}
              margin={{ top: 8, right: 12, bottom: 8, left: 0 }}
            >
              <CartesianGrid stroke="var(--border)" vertical={false} />
              <XAxis
                axisLine={false}
                dataKey="month"
                tickFormatter={formatMonth}
                tickLine={false}
                tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--card)",
                  borderColor: "var(--border)",
                  color: "var(--foreground)",
                  borderRadius: "var(--radius-card)",
                }}
                formatter={(value) => [`BDT ${value}`, "Revenue"]}
                labelFormatter={(label) => formatMonth(String(label))}
              />
              <Bar
                dataKey="revenue"
                fill="var(--chart-1)"
                isAnimationActive={false}
                name="Revenue"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <p className="mt-4 rounded-control bg-muted/50 p-5 text-sm text-muted-foreground">
          No successful transactions in the recent reporting period.
        </p>
      )}
      <table className="sr-only">
        <caption>{title} data table</caption>
        <thead>
          <tr><th>Month</th><th>Revenue in BDT</th><th>Transactions</th></tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={row.month}>
              <td>{row.month}</td><td>{row.revenue}</td><td>{row.transactions}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function StatusChart({
  data,
  title = "Booking status distribution",
}: Readonly<{
  data: readonly { status: string; bookings: number }[];
  title?: string;
}>) {
  const nonEmpty = data.filter((item) => item.bookings > 0);
  return (
    <section className="min-w-0 rounded-card border border-border bg-card p-5 sm:p-6">
      <h2 className="font-display text-xl font-semibold">{title}</h2>
      {nonEmpty.length ? (
        <div className="mt-4 grid items-center gap-4 sm:grid-cols-[minmax(0,1fr)_12rem]">
          <div className="h-56" role="img" aria-label={title}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart accessibilityLayer>
                <Pie
                  data={nonEmpty}
                  dataKey="bookings"
                  nameKey="status"
                  outerRadius="82%"
                  isAnimationActive={false}
                  labelLine={false}
                >
                  {nonEmpty.map((row, index) => (
                    <Cell fill={chartColors[index % chartColors.length]} key={row.status} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--card)",
                    borderColor: "var(--border)",
                    color: "var(--foreground)",
                    borderRadius: "var(--radius-card)",
                  }}
                  formatter={(value) => [value, "Bookings"]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="space-y-2">
            {nonEmpty.map((row, index) => (
              <li className="flex items-center justify-between gap-3 text-sm" key={row.status}>
                <span className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="size-3 rounded-sm"
                    style={{ backgroundColor: chartColors[index % chartColors.length] }}
                  />
                  {row.status}
                </span>
                <span className="font-semibold tabular-nums">{row.bookings}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="mt-4 rounded-control bg-muted/50 p-5 text-sm text-muted-foreground">
          Booking status data will appear when bookings are created.
        </p>
      )}
      <table className="sr-only">
        <caption>{title} data table</caption>
        <thead><tr><th>Status</th><th>Bookings</th></tr></thead>
        <tbody>
          {data.map((row) => (
            <tr key={row.status}><td>{row.status}</td><td>{row.bookings}</td></tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function PopularPackages({
  items,
}: Readonly<{
  items: readonly { packageId: string; name: string; bookings: number }[];
}>) {
  return (
    <section className="min-w-0 rounded-card border border-border bg-card p-5 sm:p-6">
      <h2 className="font-display text-xl font-semibold">Popular packages</h2>
      {items.length ? (
        <div className="mt-4 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              accessibilityLayer
              data={items}
              layout="vertical"
              margin={{ top: 4, right: 12, bottom: 4, left: 4 }}
            >
              <CartesianGrid stroke="var(--border)" horizontal={false} />
              <XAxis
                axisLine={false}
                type="number"
                tickLine={false}
                tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
              />
              <YAxis
                axisLine={false}
                dataKey="name"
                type="category"
                width={115}
                tickLine={false}
                tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--card)",
                  borderColor: "var(--border)",
                  color: "var(--foreground)",
                  borderRadius: "var(--radius-card)",
                }}
                formatter={(value) => [value, "Bookings"]}
              />
              <Bar
                dataKey="bookings"
                fill="var(--chart-2)"
                isAnimationActive={false}
                name="Bookings"
                radius={[0, 4, 4, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <p className="mt-4 rounded-control bg-muted/50 p-5 text-sm text-muted-foreground">
          Package activity will appear when bookings come in.
        </p>
      )}
      <table className="sr-only">
        <caption>Popular package data table</caption>
        <thead><tr><th>Package</th><th>Bookings</th></tr></thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.packageId}><td>{item.name}</td><td>{item.bookings}</td></tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function BookingsPerManagerChart({
  items,
}: Readonly<{
  items: readonly { managerId: string; managerName: string; bookings: number }[];
}>) {
  return (
    <section className="min-w-0 rounded-card border border-border bg-card p-5 sm:p-6">
      <h2 className="font-display text-xl font-semibold">Bookings per manager</h2>
      {items.length ? (
        <div className="mt-4 h-64" role="img" aria-label="Bookings per manager">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              accessibilityLayer
              data={items}
              layout="vertical"
              margin={{ top: 4, right: 12, bottom: 4, left: 4 }}
            >
              <CartesianGrid stroke="var(--border)" horizontal={false} />
              <XAxis
                axisLine={false}
                type="number"
                tickLine={false}
                tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
              />
              <YAxis
                axisLine={false}
                dataKey="managerName"
                type="category"
                width={115}
                tickLine={false}
                tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--card)",
                  borderColor: "var(--border)",
                  color: "var(--foreground)",
                  borderRadius: "var(--radius-card)",
                }}
                formatter={(value) => [value, "Bookings"]}
              />
              <Bar
                dataKey="bookings"
                fill="var(--chart-3)"
                isAnimationActive={false}
                name="Bookings"
                radius={[0, 4, 4, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <p className="mt-4 rounded-control bg-muted/50 p-5 text-sm text-muted-foreground">
          Manager booking activity will appear when bookings are created.
        </p>
      )}
      <table className="sr-only">
        <caption>Bookings per manager data table</caption>
        <thead><tr><th>Manager</th><th>Bookings</th></tr></thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.managerId}>
              <td>{item.managerName}</td><td>{item.bookings}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function BookingTable({
  bookings,
  role,
  title,
}: Readonly<{
  bookings: readonly Booking[];
  role: DashboardSummary["role"];
  title: string;
}>) {
  const hrefFor = (booking: Booking) =>
    role === "customer"
      ? `/dashboard/customer/bookings/${encodeURIComponent(booking.id)}`
      : role === "manager"
        ? `/dashboard/manager/bookings?booking=${encodeURIComponent(booking.id)}`
        : `/dashboard/admin/bookings?booking=${encodeURIComponent(booking.id)}`;
  return (
    <section className="min-w-0 rounded-card border border-border bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-xl font-semibold">{title}</h2>
        <Link
          className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-primary underline underline-offset-4"
          href={`/dashboard/${role}/bookings`}
        >
          View all <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
      {!bookings.length ? (
        <p className="mt-4 rounded-control bg-muted/50 p-5 text-sm text-muted-foreground">
          No bookings match this section yet.
        </p>
      ) : (
        <>
          {/* relative keeps the hidden header text inside this scroll area. */}
          <div className="relative mt-4 hidden overflow-x-auto sm:block">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-muted">
                <tr>
                  <th className="h-11 px-3 font-semibold" scope="col">Package</th>
                  <th className="h-11 px-3 font-semibold" scope="col">Event date</th>
                  <th className="h-11 px-3 font-semibold" scope="col">Total</th>
                  <th className="h-11 px-3 font-semibold" scope="col">Status</th>
                  <th className="h-11 px-3" scope="col"><span className="sr-only">Details</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {bookings.map((booking) => (
                  <tr key={booking.id}>
                    <td className="px-3 py-3 font-medium">{booking.packageSnapshot.name}</td>
                    <td className="px-3 py-3">{booking.eventDate}</td>
                    <td className="px-3 py-3"><PriceTag amount={booking.totalAmount} /></td>
                    <td className="px-3 py-3"><StatusBadge status={booking.status} /></td>
                    <td className="px-3 py-3 text-right">
                      <Link
                        aria-label={`View ${booking.packageSnapshot.name} booking`}
                        className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
                        href={hrefFor(booking)}
                      >
                        Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul className="mt-4 space-y-3 sm:hidden">
            {bookings.map((booking) => (
              <li className="rounded-control border border-border p-4" key={booking.id}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold">{booking.packageSnapshot.name}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {booking.eventType} · {booking.eventDate}
                    </p>
                  </div>
                  <StatusBadge status={booking.status} />
                </div>
                <div className="mt-3 flex items-center justify-between gap-3">
                  <PriceTag amount={booking.totalAmount} />
                  <Link className="text-sm font-medium text-primary underline" href={hrefFor(booking)}>
                    Details
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

function AwaitingPayments({
  bookings,
  role,
  count,
  total,
}: Readonly<{
  bookings: readonly Booking[];
  role: "manager" | "admin";
  count: number;
  total: number;
}>) {
  return (
    <section className="min-w-0 rounded-card border border-warning/30 bg-warning-surface/30 p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-semibold">Completed · awaiting payment</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {count} completed booking{count === 1 ? "" : "s"} ·{" "}
            <PriceTag amount={total} />
          </p>
        </div>
        {role === "admin" ? (
          <Link className="text-sm font-medium text-primary underline" href="/dashboard/admin/transactions#awaiting-payments">
            View all
          </Link>
        ) : null}
      </div>
      {bookings.length ? (
        <ul className="mt-4 divide-y divide-border">
          {bookings.map((booking) => (
            <li className="flex flex-wrap items-center justify-between gap-3 py-3" key={booking.id}>
              <div>
                <p className="font-medium">{booking.packageSnapshot.name}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {booking.eventType} · {booking.eventDate}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <PriceTag amount={booking.totalAmount} />
                <Link
                  aria-label={`Open ${booking.packageSnapshot.name} booking`}
                  className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
                  href={
                    role === "manager"
                      ? `/dashboard/manager/bookings?booking=${encodeURIComponent(booking.id)}`
                      : `/dashboard/admin/bookings?booking=${encodeURIComponent(booking.id)}`
                  }
                >
                  Details
                </Link>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-sm text-muted-foreground">
          No completed unpaid bookings are currently listed.
        </p>
      )}
    </section>
  );
}

function CustomerOverview({ data }: Readonly<{ data: CustomerDashboardSummary }>) {
  const stats = [
    { label: "Total bookings", value: statsNumber(data.stats.totalBookings), icon: ClipboardList },
    { label: "Pending", value: statsNumber(data.stats.pendingBookings), icon: CalendarDays },
    { label: "Confirmed / in progress", value: statsNumber(data.stats.confirmedBookings), icon: CalendarDays },
    { label: "Completed", value: statsNumber(data.stats.completedBookings), icon: PackageOpen },
    { label: "Total paid", value: <PriceTag amount={data.stats.totalPaid} />, icon: CreditCard },
  ];
  return (
    <div className="space-y-6">
      <PageHeader
        description="A clear view of your catering plans, booking progress, and payments."
        title="Customer overview"
        actions={
          <Link className={cn(buttonVariants())} href="/dashboard/customer/packages">
            Explore packages
          </Link>
        }
      />
      <div className="grid items-stretch gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map((item) => (
          <SummaryCard key={item.label} {...item} />
        ))}
      </div>
      <div className="grid items-stretch gap-5 xl:grid-cols-2">
        <StatusChart data={data.bookingDistribution} />
        <RevenueChart data={data.monthlyPaid} title="Monthly payments" />
      </div>
      <BookingTable bookings={data.recentBookings} role="customer" title="Recent bookings" />
      {data.recentBookings.length === 0 ? (
        <EmptyState
          action={{ label: "Explore catering services", href: "/dashboard/customer/packages" }}
          description="Your booking requests and payment history will appear here."
          icon={PackageOpen}
          title="Start planning an event"
        />
      ) : null}
    </div>
  );
}

function statsNumber(value: number) {
  return new Intl.NumberFormat("en-BD").format(value);
}

function ManagerOverview({ data }: Readonly<{ data: ManagerDashboardSummary }>) {
  const stats = [
    { label: "Total packages", value: statsNumber(data.stats.totalPackages), icon: PackageOpen },
    { label: "Total bookings", value: statsNumber(data.stats.totalBookings), icon: ClipboardList },
    { label: "Booking requests", value: statsNumber(data.stats.bookingRequests), icon: ClipboardList },
    { label: "Confirmed events", value: statsNumber(data.stats.confirmedBookings), icon: CalendarDays },
    { label: "Completed events", value: statsNumber(data.stats.completedBookings), icon: CalendarDays },
    { label: "Revenue received", value: <PriceTag amount={data.stats.revenueReceived} />, icon: CreditCard },
    {
      label: "Awaiting payment",
      value: <PriceTag amount={data.stats.awaitingPaymentTotal} />,
      note: `${statsNumber(data.stats.completedAwaitingPayment)} completed ${data.stats.completedAwaitingPayment === 1 ? "booking" : "bookings"}`,
      icon: CreditCard,
    },
    {
      label: "Successful transactions",
      value: statsNumber(data.stats.successfulTransactions),
      icon: CreditCard,
    },
  ];
  return (
    <div className="space-y-6">
      <PageHeader
        description="Monitor your packages, bookings, event delivery, and verified revenue."
        title="Manager overview"
        actions={
          <Link className={cn(buttonVariants())} href="/dashboard/manager/packages">
            Manage packages
          </Link>
        }
      />
      <div className="grid items-stretch gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => (
          <SummaryCard key={item.label} {...item} />
        ))}
      </div>
      <div className="grid items-stretch gap-5 xl:grid-cols-2">
        <RevenueChart data={data.monthlyRevenue} title="Monthly revenue received" />
        <StatusChart data={data.bookingDistribution} />
      </div>
      <div className="grid items-stretch gap-5 xl:grid-cols-2">
        <PopularPackages items={data.popularPackages} />
        <BookingTable bookings={data.recentBookings} role="manager" title="Recent bookings" />
      </div>
      <AwaitingPayments
        bookings={data.awaitingPaymentBookings}
        count={data.stats.completedAwaitingPayment}
        role="manager"
        total={data.stats.awaitingPaymentTotal}
      />
    </div>
  );
}

function AdminOverview({ data }: Readonly<{ data: AdminDashboardSummary }>) {
  const pendingBookings =
    data.bookingDistribution.find((item) => item.status === "Pending")
      ?.bookings ?? 0;
  const stats = [
    { label: "Customers", value: statsNumber(data.stats.customers), icon: UsersRound },
    { label: "Managers", value: statsNumber(data.stats.managers), icon: UsersRound },
    { label: "Packages", value: statsNumber(data.stats.packages), icon: PackageOpen },
    { label: "Bookings", value: statsNumber(data.stats.bookings), icon: ClipboardList },
    { label: "Pending bookings", value: statsNumber(pendingBookings), icon: Clock3 },
    { label: "Completed events", value: statsNumber(data.stats.completedEvents), icon: CalendarDays },
    { label: "Revenue received", value: <PriceTag amount={data.stats.totalRevenue} />, icon: CreditCard },
    {
      label: "Awaiting payment",
      value: <PriceTag amount={data.stats.awaitingPaymentTotal} />,
      note: `${statsNumber(data.stats.completedAwaitingPayment)} completed ${data.stats.completedAwaitingPayment === 1 ? "booking" : "bookings"}`,
      icon: CreditCard,
    },
    {
      label: "Successful transactions",
      value: statsNumber(data.stats.successfulTransactions),
      icon: CreditCard,
    },
  ];
  return (
    <div className="space-y-6">
      <PageHeader
        description="Platform-wide activity, verified revenue, and operational status."
        title="Admin overview"
        actions={
          <Link className={cn(buttonVariants({ variant: "outline" }))} href="/dashboard/admin/transactions">
            Review transactions
          </Link>
        }
      />
      <div className="grid items-stretch gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((item) => (
          <SummaryCard key={item.label} {...item} />
        ))}
      </div>
      <div className="grid items-stretch gap-5 xl:grid-cols-2">
        <RevenueChart data={data.monthlyRevenue} title="Monthly platform revenue" />
        <StatusChart data={data.bookingDistribution} />
      </div>
      <div className="grid items-stretch gap-5 xl:grid-cols-2">
        <PopularPackages items={data.popularPackages} />
        <BookingsPerManagerChart items={data.bookingsPerManager} />
      </div>
      <BookingTable bookings={data.recentBookings} role="admin" title="Recent bookings" />
      <AwaitingPayments
        bookings={data.awaitingPaymentBookings}
        count={data.stats.completedAwaitingPayment}
        role="admin"
        total={data.stats.awaitingPaymentTotal}
      />
    </div>
  );
}

export function DashboardOverviewClient({
  role,
}: Readonly<{ role: DashboardSummary["role"] }>) {
  const [attempt, setAttempt] = useState(0);
  const [resource, setResource] = useState<{
    data: DashboardSummary | null;
    error: string | null;
    completedAttempt: number;
  }>({ data: null, error: null, completedAttempt: -1 });
  const loading = resource.completedAttempt !== attempt;

  useEffect(() => {
    const controller = new AbortController();
    void apiFetch<unknown>(`/api/${role}/stats`, { signal: controller.signal })
      .then((payload) => parseApiEnvelope(payload, dashboardSchema))
      .then((data) => {
        if (data.role !== role) {
          throw new Error("The server returned a dashboard for another role.");
        }
        setResource({ data, error: null, completedAttempt: attempt });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setResource({
          data: null,
          error:
            error instanceof ApiError
              ? error.message
              : error instanceof Error
                ? error.message
                : "Dashboard data could not be loaded.",
          completedAttempt: attempt,
        });
      });
    return () => controller.abort();
  }, [attempt, role]);

  if (loading) {
    return <LoadingSkeletons variant="card-grid" count={5} />;
  }
  if (resource.error || !resource.data) {
    return (
      <ErrorState
        description={resource.error ?? "Dashboard data is unavailable."}
        onRetry={() => setAttempt((value) => value + 1)}
      />
    );
  }

  if (resource.data.role === "customer") {
    return <CustomerOverview data={resource.data} />;
  }
  if (resource.data.role === "manager") {
    return <ManagerOverview data={resource.data} />;
  }
  return <AdminOverview data={resource.data} />;
}
