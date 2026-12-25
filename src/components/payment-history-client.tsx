"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CreditCard, ExternalLink, Eye } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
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
import { ApiError, apiFetch } from "@/lib/api";
import { parseApiEnvelope } from "@/lib/public-api";
import {
  adminTransactionPageSchema,
  awaitingBookingPageSchema,
  paymentSummarySchema,
  transactionDetailsSchema,
  type PaymentTransaction,
} from "@/lib/payment-types";
import { cn } from "@/lib/utils";
import { useApiResource } from "@/lib/use-api-resource";

function paymentDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Date unavailable"
    : new Intl.DateTimeFormat("en-BD", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(date);
}

function TransactionTable({
  transactions,
  bookingHref,
  onSelect,
}: Readonly<{
  transactions: readonly PaymentTransaction[];
  bookingHref?: (transaction: PaymentTransaction) => string;
  onSelect?: (transaction: PaymentTransaction) => void;
}>) {
  const showCustomer = transactions.some((item) => item.customer !== undefined);
  const showManager = showCustomer && !bookingHref;
  return (
    <>
      <div className="hidden overflow-hidden rounded-card border border-border bg-card sm:block">
        <div className="max-h-[70vh] overflow-auto">
          <table className="w-full min-w-[820px] border-collapse text-left text-sm">
            <thead className="sticky top-0 z-10 bg-muted text-foreground">
              <tr>
                <th className="h-12 px-4 font-semibold" scope="col">Transaction</th>
                {showCustomer ? <th className="h-12 px-4 font-semibold" scope="col">Customer</th> : null}
                {showManager ? <th className="h-12 px-4 font-semibold" scope="col">Manager</th> : null}
                <th className="h-12 px-4 font-semibold" scope="col">Date</th>
                <th className="h-12 px-4 font-semibold" scope="col">Method</th>
                <th className="h-12 px-4 font-semibold" scope="col">Amount</th>
                <th className="h-12 px-4 font-semibold" scope="col">Status</th>
                <th className="h-12 px-4 text-right font-semibold" scope="col">Booking / details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {transactions.map((transaction) => (
                <tr key={transaction.id}>
                  <td className="px-4 py-3 font-medium">
                    <span className="break-all">{transaction.transactionId}</span>
                  </td>
                  {showCustomer ? <td className="px-4 py-3">{transaction.customer?.name || "Unavailable"}</td> : null}
                  {showManager ? <td className="px-4 py-3">{transaction.manager?.name || "Unavailable"}</td> : null}
                  <td className="px-4 py-3">{paymentDate(transaction.createdAt)}</td>
                  <td className="px-4 py-3">{transaction.method}</td>
                  <td className="px-4 py-3">
                    <PriceTag amount={transaction.amount} />
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={transaction.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {bookingHref ? (
                        <Link
                          className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
                          href={bookingHref(transaction)}
                        >
                          <ExternalLink aria-hidden="true" className="size-4" />
                          View booking
                        </Link>
                      ) : null}
                      {onSelect ? (
                        <Button
                          aria-label={`View transaction ${transaction.transactionId}`}
                          onClick={() => onSelect(transaction)}
                          size="sm"
                          variant="ghost"
                        >
                          <Eye aria-hidden="true" className="size-4" />
                          Details
                        </Button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="space-y-4 sm:hidden">
        {transactions.map((transaction) => (
          <article
            className="flex h-full flex-col gap-4 rounded-card border border-border bg-card p-4"
            key={transaction.id}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="break-all text-sm font-semibold">
                  {transaction.transactionId}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {paymentDate(transaction.createdAt)}
                </p>
                {showCustomer ? (
                  <p className="mt-2 text-sm">
                    {transaction.customer?.name || "Unknown customer"}
                    {showManager ? ` · ${transaction.manager?.name || "Unknown manager"}` : null}
                  </p>
                ) : null}
              </div>
              <StatusBadge status={transaction.status} />
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm text-muted-foreground">
                {transaction.method}
              </span>
              <PriceTag amount={transaction.amount} />
            </div>
            {bookingHref ? (
              <Link
                className={cn(buttonVariants({ variant: "outline" }), "w-full")}
                href={bookingHref(transaction)}
              >
                <ExternalLink aria-hidden="true" className="size-4" />
                View booking
              </Link>
            ) : (
              <p className="break-all text-xs text-muted-foreground">
                Booking: {transaction.bookingId}
              </p>
            )}
            {onSelect ? (
              <Button className="w-full" onClick={() => onSelect(transaction)} variant="ghost">
                <Eye aria-hidden="true" className="size-4" />
                Transaction details
              </Button>
            ) : null}
          </article>
        ))}
      </div>
    </>
  );
}

export function PaymentHistoryClient({
  role,
}: Readonly<{ role: "customer" | "manager" }>) {
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [selectedTransaction, setSelectedTransaction] = useState<string | null>(null);
  const requestKey = `${role}\u0000${page}\u0000${attempt}`;
  const [resource, setResource] = useState<{
    requestKey: string;
    data: ReturnType<typeof adminTransactionPageSchema.parse> | null;
    error: string | null;
    completedAttempt: number;
  }>({ requestKey: "", data: null, error: null, completedAttempt: -1 });
  const loading = resource.requestKey !== requestKey || resource.completedAttempt !== attempt;

  useEffect(() => {
    const controller = new AbortController();
    const endpoint = `/api/${role}/payments?page=${page}&limit=20`;
    void apiFetch<unknown>(endpoint, { signal: controller.signal })
      .then((payload) => parseApiEnvelope(payload, adminTransactionPageSchema))
      .then((data) =>
        setResource({ requestKey, data, error: null, completedAttempt: attempt }),
      )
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
                : "Payment history could not be loaded.",
          completedAttempt: attempt,
        });
      });
    return () => controller.abort();
  }, [attempt, page, requestKey, role]);

  if (loading) {
    return <LoadingSkeletons columns={6} count={5} variant="table" />;
  }
  if (resource.error) {
    return (
      <ErrorState
        description={resource.error}
        onRetry={() => setAttempt((value) => value + 1)}
      />
    );
  }

  const pageData = resource.requestKey === requestKey ? resource.data : null;
  const transactions = pageData?.items ?? [];
  const isCustomer = role === "customer";
  const bookingHref = (transaction: PaymentTransaction) =>
    isCustomer
      ? `/dashboard/customer/bookings/${encodeURIComponent(transaction.bookingId)}`
      : `/dashboard/manager/bookings?booking=${encodeURIComponent(transaction.bookingId)}`;

  return (
    <div className="space-y-7">
      <PageHeader
        description={
          isCustomer
            ? "Review payments for your completed catering bookings."
            : "Review payments received for your completed bookings."
        }
        title="Payment history"
      />
      {role === "manager" ? <PaymentAnalytics role="manager" /> : null}
      {transactions.length === 0 ? (
        <EmptyState
          action={{
            label: isCustomer ? "View my bookings" : "View booking requests",
            href: isCustomer
              ? "/dashboard/customer/bookings"
              : "/dashboard/manager/bookings",
          }}
          description="Completed and paid booking transactions will appear here."
          icon={CreditCard}
          title="No payment transactions yet"
        />
      ) : (
        <>
          <TransactionTable
            bookingHref={bookingHref}
            onSelect={
              role === "manager"
                ? (transaction) => setSelectedTransaction(transaction.transactionId)
                : undefined
            }
            transactions={transactions}
          />
          {pageData ? (
            <nav aria-label="Payment history pages" className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">
                {pageData.total} {pageData.total === 1 ? "transaction" : "transactions"} · Page {pageData.page} of {Math.max(pageData.totalPages, 1)}
              </p>
              <div className="flex gap-2">
                <Button disabled={page <= 1 || loading} onClick={() => setPage((value) => value - 1)} variant="outline">Previous</Button>
                <Button disabled={page >= pageData.totalPages || loading} onClick={() => setPage((value) => value + 1)} variant="outline">Next</Button>
              </div>
            </nav>
          ) : null}
        </>
      )}
      {selectedTransaction ? (
        <TransactionDetailsDialog
          onClose={() => setSelectedTransaction(null)}
          role="manager"
          transactionId={selectedTransaction}
        />
      ) : null}
    </div>
  );
}

function PaymentAnalytics({ role }: Readonly<{ role: "manager" | "admin" }>) {
  const summaryEndpoint = role === "manager" ? "/api/manager/payments/summary" : "/api/admin/transactions/summary";
  const awaitingEndpoint = role === "manager" ? "/api/manager/payments/awaiting" : "/api/admin/transactions/awaiting";
  const summary = useApiResource(summaryEndpoint, paymentSummarySchema);
  const [page, setPage] = useState(1);
  const awaiting = useApiResource(
    `${awaitingEndpoint}?page=${page}&limit=10`,
    awaitingBookingPageSchema,
  );
  return (
    <div className="space-y-5">
      {summary.loading && !summary.data ? <LoadingSkeletons variant="card-grid" count={3} /> : null}
      {summary.error && !summary.data ? <ErrorState description={summary.error} onRetry={summary.reload} /> : null}
      {summary.data ? (
        <div className="grid gap-4 sm:grid-cols-3">
          <article className="rounded-card border border-border bg-card p-5"><p className="text-sm text-muted-foreground">Revenue received</p><PriceTag amount={summary.data.received} className="mt-3 text-2xl" /></article>
          <article className="rounded-card border border-border bg-card p-5"><p className="text-sm text-muted-foreground">Successful transactions</p><p className="mt-3 font-display text-2xl font-semibold tabular-nums">{summary.data.successfulTransactions}</p></article>
          <article className="rounded-card border border-warning/30 bg-warning-surface/30 p-5"><p className="text-sm text-muted-foreground">Completed awaiting payment</p><PriceTag amount={summary.data.awaitingTotal} className="mt-3 text-2xl" /><p className="mt-1 text-xs text-muted-foreground">{summary.data.awaitingCount} {summary.data.awaitingCount === 1 ? "booking" : "bookings"}</p></article>
        </div>
      ) : null}
      <section className="rounded-card border border-border bg-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-semibold" id="awaiting-payments">Completed bookings awaiting payment</h2>
          {awaiting.data ? <PriceTag amount={awaiting.data.totalAmount} /> : null}
        </div>
        {awaiting.loading && !awaiting.data ? <div className="mt-4"><LoadingSkeletons variant="table" count={3} columns={3} /></div> : null}
        {awaiting.error && !awaiting.data ? <div className="mt-4"><ErrorState description={awaiting.error} onRetry={awaiting.reload} /></div> : null}
        {awaiting.data && awaiting.data.items.length === 0 ? <p className="mt-4 text-sm text-muted-foreground">No completed bookings are awaiting payment.</p> : null}
        {awaiting.data && awaiting.data.items.length > 0 ? (
          <>
            <ul className="mt-3 divide-y divide-border">
              {awaiting.data.items.map((booking) => (
                <li className="flex flex-wrap items-center justify-between gap-3 py-3" key={booking.id}>
                  <div><p className="font-medium">{booking.packageSnapshot.name}</p><p className="mt-1 text-sm text-muted-foreground">{booking.eventType} · {booking.eventDate}</p></div>
                  <div className="flex items-center gap-3"><StatusBadge status="Awaiting Payment" /><PriceTag amount={booking.totalAmount} /><Link className="text-sm font-medium text-primary underline" href={role === "manager" ? `/dashboard/manager/bookings?booking=${encodeURIComponent(booking.id)}` : `/dashboard/admin/bookings?booking=${encodeURIComponent(booking.id)}`}>Details</Link></div>
                </li>
              ))}
            </ul>
            <nav aria-label="Awaiting payment booking pages" className="mt-4 flex items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">Page {awaiting.data.page} of {Math.max(awaiting.data.totalPages, 1)}</p>
              <div className="flex gap-2"><Button disabled={page <= 1 || awaiting.loading} onClick={() => setPage((value) => value - 1)} variant="outline">Previous</Button><Button disabled={page >= awaiting.data.totalPages || awaiting.loading} onClick={() => setPage((value) => value + 1)} variant="outline">Next</Button></div>
            </nav>
          </>
        ) : null}
      </section>
    </div>
  );
}

function TransactionDetailsDialog({
  role,
  transactionId,
  onClose,
}: Readonly<{
  role: "manager" | "admin";
  transactionId: string;
  onClose: () => void;
}>) {
  const resource = useApiResource(
    `/api/${role === "admin" ? "admin/transactions" : "manager/payments"}/${encodeURIComponent(transactionId)}`,
    transactionDetailsSchema,
  );
  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">Transaction details</DialogTitle>
          <DialogDescription>Transaction status is read from the server-verified payment record.</DialogDescription>
        </DialogHeader>
        {resource.loading && !resource.data ? <LoadingSkeletons variant="card-grid" count={2} /> : null}
        {resource.error && !resource.data ? <ErrorState description={resource.error} onRetry={resource.reload} /> : null}
        {resource.data ? (
          <div className="space-y-4">
            <section className="rounded-control bg-muted/40 p-4">
              <p className="break-all font-mono text-sm">{resource.data.transactionId}</p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3"><StatusBadge status={resource.data.status} /><PriceTag amount={resource.data.amount} className="text-xl" /></div>
              <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                <div><dt className="text-muted-foreground">Customer</dt><dd>{resource.data.customer?.name || "Unavailable"} · {resource.data.customer?.email || "Unavailable"}</dd></div>
                <div><dt className="text-muted-foreground">Manager</dt><dd>{resource.data.manager?.name || "Unavailable"} · {resource.data.manager?.email || "Unavailable"}</dd></div>
                <div><dt className="text-muted-foreground">Booking reference</dt><dd className="break-all">{resource.data.bookingId}</dd></div>
                <div><dt className="text-muted-foreground">Created</dt><dd>{paymentDate(resource.data.createdAt)}</dd></div>
              </dl>
            </section>
            {resource.data.booking ? (
              <section className="rounded-control border border-border p-4">
                <h2 className="font-semibold">{resource.data.booking.packageSnapshot.name}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{resource.data.booking.eventType} · {resource.data.booking.eventDate}</p>
                <p className="mt-2 text-sm">{resource.data.booking.location} · {resource.data.booking.guestCount} guests</p>
                <p className="mt-2 text-sm">Booking status: {resource.data.booking.status}</p>
              </section>
            ) : null}
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

export function AdminTransactionsClient() {
  const [searchText, setSearchText] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [selectedTransaction, setSelectedTransaction] = useState<string | null>(null);
  const requestKey = `${page}\u0000${query}\u0000${status}\u0000${attempt}`;
  const [resource, setResource] = useState<{
    requestKey: string;
    data: ReturnType<typeof adminTransactionPageSchema.parse> | null;
    error: string | null;
    completedAttempt: number;
  }>({ requestKey: "", data: null, error: null, completedAttempt: -1 });
  const loading = resource.requestKey !== requestKey || resource.completedAttempt !== attempt;

  useEffect(() => {
    const controller = new AbortController();
    const search = new URLSearchParams({ page: String(page), limit: "25" });
    if (status) search.set("status", status);
    if (query.trim()) search.set("q", query.trim());
    void apiFetch<unknown>(`/api/admin/transactions?${search}`, {
      signal: controller.signal,
    })
      .then((payload) => parseApiEnvelope(payload, adminTransactionPageSchema))
      .then((data) =>
        setResource({ requestKey, data, error: null, completedAttempt: attempt }),
      )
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
                : "Transactions could not be loaded.",
          completedAttempt: attempt,
        });
      });
    return () => controller.abort();
  }, [attempt, page, query, requestKey, status]);

  if (loading) {
    return <LoadingSkeletons columns={6} count={5} variant="table" />;
  }
  if (resource.error && !resource.data) {
    return (
      <ErrorState
        description={resource.error}
        onRetry={() => setAttempt((value) => value + 1)}
      />
    );
  }

  const pageData = resource.requestKey === requestKey ? resource.data : null;
  return (
    <div className="space-y-7">
      <PageHeader
        description="Search transaction IDs, filter payment status, and review the latest platform payments."
        title="Transactions"
      />
      <PaymentAnalytics role="admin" />
      <form
        className="grid gap-3 rounded-card border border-border bg-card p-4 sm:grid-cols-2 lg:grid-cols-[minmax(12rem,1fr)_12rem_auto]"
        onSubmit={(event) => {
          event.preventDefault();
          setQuery(searchText.trim());
          setPage(1);
          setAttempt((value) => value + 1);
        }}
      >
        <label className="grid gap-1.5 text-sm font-medium">
          Search payments
          <input
            className="h-11 min-w-0 rounded-control border border-input bg-background px-3 font-normal outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40"
            onChange={(event) => setSearchText(event.target.value)}
            placeholder="Transaction ID, customer name or email"
            value={searchText}
          />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          Payment status
          <select
            className="h-11 rounded-control border border-input bg-background px-3 font-normal outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40"
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
            value={status}
          >
            <option value="">All statuses</option>
            <option value="Pending">Pending</option>
            <option value="Paid">Paid</option>
            <option value="Failed">Failed</option>
            <option value="Refunded">Refunded</option>
          </select>
        </label>
        <button
          className={cn(buttonVariants(), "justify-self-start self-end sm:col-span-2 lg:col-span-1")}
          type="submit"
        >
          Apply filters
        </button>
      </form>
      {resource.error ? (
        <p className="rounded-control border border-destructive/25 bg-destructive/5 p-3 text-sm text-destructive" role="alert">
          {resource.error}
        </p>
      ) : null}
      {!pageData || pageData.items.length === 0 ? (
        <EmptyState
          action={{ label: "Clear filters", onClick: () => {
            setQuery("");
            setSearchText("");
            setStatus("");
            setPage(1);
            setAttempt((value) => value + 1);
          } }}
          description="No transactions match the current filters."
          icon={CreditCard}
          title="No transactions found"
        />
      ) : (
        <>
          <p className="text-sm text-muted-foreground">
            {pageData.total} transaction{pageData.total === 1 ? "" : "s"}
          </p>
          <TransactionTable
            transactions={pageData.items}
            onSelect={(transaction) => setSelectedTransaction(transaction.transactionId)}
          />
          <nav
            aria-label="Transaction pages"
            className="flex flex-wrap items-center justify-between gap-3"
          >
            <p className="text-sm text-muted-foreground">
              Page {pageData.page} of {Math.max(pageData.totalPages, 1)}
            </p>
            <div className="flex gap-2">
              <button
                className={cn(buttonVariants({ variant: "outline" }))}
                disabled={pageData.page <= 1 || loading}
                onClick={() => setPage((value) => value - 1)}
                type="button"
              >
                Previous
              </button>
              <button
                className={cn(buttonVariants({ variant: "outline" }))}
                disabled={pageData.page >= pageData.totalPages || loading}
                onClick={() => setPage((value) => value + 1)}
                type="button"
              >
                Next
              </button>
            </div>
          </nav>
        </>
      )}
      {selectedTransaction ? (
        <TransactionDetailsDialog
          onClose={() => setSelectedTransaction(null)}
          role="admin"
          transactionId={selectedTransaction}
        />
      ) : null}
    </div>
  );
}
