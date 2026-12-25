"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui-kit/motion-toast";
import { adminBookingSchema, type AdminBooking } from "@/lib/admin-types";
import { ApiError, apiFetch } from "@/lib/api";
import { parseApiEnvelope } from "@/lib/public-api";

type ModerationProps = Readonly<{
  booking: AdminBooking;
  onUpdated: (booking: AdminBooking) => void;
}>;

const cancellableStatuses = ["Pending", "Confirmed", "Preparation", "In Progress"];

function ModerationForm({
  booking,
  onUpdated,
  action,
  field,
  label,
  placeholder,
  minimum,
  submitLabel,
  success,
  destructive = false,
}: ModerationProps &
  Readonly<{
    action: "issue" | "cancel";
    field: "resolution" | "reason";
    label: string;
    placeholder: string;
    minimum: number;
    submitLabel: string;
    success: string;
    destructive?: boolean;
  }>) {
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const inputId = `moderation-${action}`;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = text.trim();
    if (value.length < minimum) {
      setError(`Write at least ${minimum} characters.`);
      return;
    }
    setPending(true);
    try {
      const payload = await apiFetch<unknown>(
        `/api/admin/bookings/${encodeURIComponent(booking.id)}/${action}`,
        { method: "PATCH", body: JSON.stringify({ [field]: value }) },
      );
      onUpdated(parseApiEnvelope(payload, adminBookingSchema));
      setText("");
      toast.success(success);
    } catch (submitError) {
      toast.error(
        submitError instanceof ApiError
          ? submitError.message
          : "The booking could not be updated.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="mt-4" noValidate onSubmit={(event) => void submit(event)}>
      <Label htmlFor={inputId}>{label}</Label>
      <Textarea
        aria-describedby={error ? `${inputId}-error` : undefined}
        aria-invalid={Boolean(error)}
        className="mt-2 min-h-20"
        id={inputId}
        maxLength={500}
        onChange={(event) => {
          setText(event.target.value);
          setError("");
        }}
        placeholder={placeholder}
        value={text}
      />
      {error ? (
        <p
          className="mt-2 text-sm text-destructive"
          id={`${inputId}-error`}
          role="alert"
        >
          {error}
        </p>
      ) : null}
      <Button
        className="mt-3"
        disabled={pending}
        type="submit"
        variant={destructive ? "destructive" : "default"}
      >
        {pending ? "Saving…" : submitLabel}
      </Button>
    </form>
  );
}

export function AdminBookingModeration({ booking, onUpdated }: ModerationProps) {
  const { issue, cancellation } = booking;
  const canCancel = cancellableStatuses.includes(booking.status);
  if (!issue && !cancellation && !canCancel) return null;

  return (
    <section className="space-y-5 rounded-card border border-border bg-card p-5">
      <h2 className="font-display text-lg font-semibold">Moderation</h2>
      {issue ? (
        <div className="rounded-control border border-warning/30 bg-warning-surface/30 p-4 text-sm">
          <p className="font-semibold">
            {issue.status === "Open"
              ? "Customer reported an issue"
              : "Reported issue resolved"}
          </p>
          <p className="mt-1">{issue.message}</p>
          {issue.resolution ? (
            <p className="mt-2 text-muted-foreground">
              Resolution: {issue.resolution}
            </p>
          ) : null}
          {issue.status === "Open" ? (
            <ModerationForm
              action="issue"
              booking={booking}
              field="resolution"
              label="Resolution sent to the customer"
              minimum={3}
              onUpdated={onUpdated}
              placeholder="Explain what was done"
              submitLabel="Mark as resolved"
              success="Issue resolved."
            />
          ) : null}
        </div>
      ) : null}
      {cancellation ? (
        <p className="text-sm">
          Cancelled by CaterPro: {cancellation.reason}
        </p>
      ) : null}
      {canCancel ? (
        <div>
          <p className="text-sm text-muted-foreground">
            Cancel this booking if it is inappropriate or fraudulent. The
            customer and the manager are both notified. This cannot be undone.
          </p>
          <ModerationForm
            action="cancel"
            booking={booking}
            destructive
            field="reason"
            label="Reason for cancelling"
            minimum={5}
            onUpdated={onUpdated}
            placeholder="For example: suspected fake event"
            submitLabel="Cancel booking"
            success="Booking cancelled."
          />
        </div>
      ) : null}
    </section>
  );
}
