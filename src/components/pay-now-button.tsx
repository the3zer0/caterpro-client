"use client";

import { useState } from "react";
import { CreditCard } from "lucide-react";
import { toast } from "@/components/ui-kit/motion-toast";
import { Button } from "@/components/ui/button";
import type { Booking } from "@/lib/booking-types";
import { apiFetch, ApiError } from "@/lib/api";
import { paymentInitResponseSchema } from "@/lib/payment-types";

export function PayNowButton({
  booking,
}: Readonly<{ booking: Pick<Booking, "id" | "status" | "paymentStatus"> }>) {
  const [pending, setPending] = useState(false);

  if (booking.status !== "Completed" || booking.paymentStatus === "Paid") {
    return null;
  }

  async function beginPayment() {
    setPending(true);
    try {
      const payload = await apiFetch<unknown>("/api/payments/init", {
        method: "POST",
        body: JSON.stringify({ bookingId: booking.id }),
      });
      const result = paymentInitResponseSchema.parse(payload);
      const gatewayUrl = new URL(result.data.gatewayUrl);
      if (
        gatewayUrl.protocol !== "https:" ||
        gatewayUrl.hostname !== "sandbox.sslcommerz.com"
      ) {
        throw new Error("The server returned an untrusted payment URL.");
      }
      window.location.assign(gatewayUrl.toString());
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : error instanceof Error
            ? error.message
            : "Payment could not be started.",
      );
      setPending(false);
    }
  }

  return (
    <Button disabled={pending} onClick={() => void beginPayment()}>
      <CreditCard aria-hidden="true" className="size-4" />
      {pending ? "Redirecting…" : "Pay now"}
    </Button>
  );
}
