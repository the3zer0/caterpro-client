"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, CircleCheck, Clock3, CircleX } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { LoadingSkeletons } from "@/components/ui-kit/loading-skeletons";
import { PageHeader } from "@/components/ui-kit/page-header";
import { PriceTag } from "@/components/ui-kit/price-tag";
import { StatusBadge } from "@/components/ui-kit/status-badge";
import { ApiError, apiFetch } from "@/lib/api";
import { parseApiEnvelope } from "@/lib/public-api";
import {
  paymentTransactionSchema,
  type PaymentTransaction,
} from "@/lib/payment-types";
import { cn } from "@/lib/utils";

export function PaymentResultClient({
  transactionId,
}: Readonly<{ transactionId: string }>) {
  const [attempt, setAttempt] = useState(0);
  const [resource, setResource] = useState<{
    data: PaymentTransaction | null;
    error: string | null;
    completedAttempt: number;
    loadedTransactionId: string;
  }>({
    data: null,
    error: null,
    completedAttempt: -1,
    loadedTransactionId: "",
  });
  const loading = Boolean(transactionId) &&
    (resource.completedAttempt !== attempt ||
      resource.loadedTransactionId !== transactionId);

  useEffect(() => {
    if (!transactionId) return;
    const controller = new AbortController();
    void apiFetch<unknown>(
      `/api/customer/payments/${encodeURIComponent(transactionId)}`,
      { signal: controller.signal },
    )
      .then((payload) => parseApiEnvelope(payload, paymentTransactionSchema))
      .then((data) =>
        setResource({
          data,
          error: null,
          completedAttempt: attempt,
          loadedTransactionId: transactionId,
        }),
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
                : "The payment status could not be loaded.",
          completedAttempt: attempt,
          loadedTransactionId: transactionId,
        });
      });
    return () => controller.abort();
  }, [attempt, transactionId]);

  if (!transactionId) {
    return (
      <div className="space-y-6">
        <PageHeader
          description="Payment status is always confirmed by CaterPro's server."
          title="Payment status unavailable"
        />
        <p className="rounded-card border border-border bg-card p-5 text-sm text-muted-foreground">
          No transaction reference was provided. Open payment history or your
          bookings to review a payment.
        </p>
        <Link
          className={cn(buttonVariants({ variant: "outline" }), "w-fit")}
          href="/dashboard/customer/bookings"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to my bookings
        </Link>
      </div>
    );
  }

  if (loading) {
    return <LoadingSkeletons columns={2} count={2} variant="table" />;
  }

  if (resource.error || !resource.data) {
    return (
      <div className="space-y-4">
        <PageHeader
          description="The URL is not proof of payment. Confirm the transaction below using your signed-in account."
          title="Check payment status"
        />
        <div
          className="rounded-card border border-border bg-card p-5"
          role="alert"
        >
          <p className="text-sm text-muted-foreground">
            {resource.error ?? "This transaction could not be found."}
          </p>
          <Button
            className="mt-4"
            onClick={() => setAttempt((value) => value + 1)}
            variant="outline"
          >
            Check again
          </Button>
        </div>
      </div>
    );
  }

  const transaction = resource.data;
  const copy =
    transaction.status === "Paid"
      ? {
          title: "Payment confirmed",
          description: "The server verified this payment with SSLCommerz.",
          icon: CircleCheck,
          className: "text-success",
        }
      : transaction.status === "Pending"
        ? {
            title: "Payment confirmation pending",
            description:
              "The provider has not confirmed this payment yet. Check again shortly; do not start another payment while this transaction is pending.",
            icon: Clock3,
            className: "text-warning",
          }
        : {
            title: "Payment not completed",
            description:
              "This transaction was not completed. If the booking remains unpaid, you can retry from its details page.",
            icon: CircleX,
            className: "text-destructive",
          };
  const Icon = copy.icon;

  return (
    <div className="mx-auto max-w-2xl space-y-7">
      <PageHeader
        description="This status was fetched from the server, not inferred from the return URL."
        title={copy.title}
      />
      <section className="rounded-card border border-border bg-card p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <Icon aria-hidden="true" className={cn("mt-0.5 size-6", copy.className)} />
            <div>
              <h2 className="font-display text-xl font-semibold">{copy.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {copy.description}
              </p>
            </div>
          </div>
          <StatusBadge status={transaction.status} />
        </div>
        <dl className="mt-6 grid gap-4 border-t border-border pt-5 sm:grid-cols-2">
          <div>
            <dt className="text-sm text-muted-foreground">Transaction ID</dt>
            <dd className="mt-1 break-all font-medium">{transaction.transactionId}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">Amount</dt>
            <dd className="mt-1"><PriceTag amount={transaction.amount} /></dd>
          </div>
        </dl>
        <div className="mt-6 flex flex-wrap gap-3">
          {transaction.status === "Pending" ? (
            <Button
              onClick={() => setAttempt((value) => value + 1)}
              variant="outline"
            >
              <Clock3 aria-hidden="true" className="size-4" />
              Refresh status
            </Button>
          ) : null}
          <Link
            className={cn(buttonVariants())}
            href={`/dashboard/customer/bookings/${encodeURIComponent(transaction.bookingId)}`}
          >
            View booking
          </Link>
          <Link
            className={cn(buttonVariants({ variant: "outline" }))}
            href="/dashboard/customer/payments"
          >
            Payment history
          </Link>
        </div>
      </section>
    </div>
  );
}
