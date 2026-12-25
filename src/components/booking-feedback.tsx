"use client";

import { useState, type FormEvent } from "react";
import { Flag, Star } from "lucide-react";
import { StarRating } from "@/components/star-rating";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui-kit/motion-toast";
import { ApiError, apiFetch } from "@/lib/api";
import {
  bookingIssueInputSchema,
  bookingReviewInputSchema,
  bookingSchema,
  type Booking,
} from "@/lib/booking-types";
import { parseApiEnvelope } from "@/lib/public-api";
import { cn } from "@/lib/utils";

type FeedbackProps = Readonly<{
  booking: Booking;
  onUpdated: (booking: Booking) => void;
}>;

async function sendFeedback(
  booking: Booking,
  action: "review" | "issue",
  body: unknown,
) {
  const payload = await apiFetch<unknown>(
    `/api/customer/bookings/${encodeURIComponent(booking.id)}/${action}`,
    { method: "POST", body: JSON.stringify(body) },
  );
  return parseApiEnvelope(payload, bookingSchema);
}

function errorMessage(error: unknown, fallback: string) {
  return error instanceof ApiError ? error.message : fallback;
}

export function BookingReview({ booking, onUpdated }: FeedbackProps) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  if (booking.status !== "Completed") return null;

  if (booking.review) {
    return (
      <section className="rounded-card border border-border bg-card p-5 sm:p-6">
        <h2 className="font-display text-xl font-semibold">Your review</h2>
        <StarRating className="mt-3" rating={booking.review.rating} />
        <p className="mt-3 leading-relaxed">“{booking.review.comment}”</p>
      </section>
    );
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = bookingReviewInputSchema.safeParse({ rating, comment });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check your review.");
      return;
    }
    setPending(true);
    try {
      onUpdated(await sendFeedback(booking, "review", parsed.data));
      toast.success("Thank you. Your review is published.");
    } catch (submitError) {
      toast.error(errorMessage(submitError, "Your review could not be sent."));
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      className="rounded-card border border-border bg-card p-5 sm:p-6"
      noValidate
      onSubmit={(event) => void submit(event)}
    >
      <h2 className="font-display text-xl font-semibold">Review this service</h2>
      <fieldset className="mt-4">
        <legend className="text-sm font-medium">Your rating</legend>
        <div className="mt-2 flex gap-1">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              aria-label={`${value} star${value === 1 ? "" : "s"}`}
              aria-pressed={rating === value}
              className="inline-flex size-11 items-center justify-center rounded-control hover:bg-muted"
              key={value}
              onClick={() => {
                setRating(value);
                setError("");
              }}
              type="button"
            >
              <Star
                aria-hidden="true"
                className={cn(
                  "size-6",
                  value <= rating
                    ? "fill-accent text-accent"
                    : "text-border-strong",
                )}
              />
            </button>
          ))}
        </div>
      </fieldset>
      <Label className="mt-4" htmlFor="review-comment">
        Your experience
      </Label>
      <Textarea
        aria-describedby={error ? "review-error" : undefined}
        aria-invalid={Boolean(error)}
        className="mt-2 min-h-24"
        id="review-comment"
        maxLength={600}
        onChange={(event) => {
          setComment(event.target.value);
          setError("");
        }}
        placeholder="How were the food, service, and timing?"
        value={comment}
      />
      {error ? (
        <p className="mt-2 text-sm text-destructive" id="review-error" role="alert">
          {error}
        </p>
      ) : null}
      <Button className="mt-4" disabled={pending} type="submit">
        {pending ? "Publishing…" : "Publish review"}
      </Button>
    </form>
  );
}

export function BookingIssue({ booking, onUpdated }: FeedbackProps) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const issue = booking.issue;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = bookingIssueInputSchema.safeParse({ message });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Describe the problem.");
      return;
    }
    setPending(true);
    try {
      onUpdated(await sendFeedback(booking, "issue", parsed.data));
      setOpen(false);
      setMessage("");
      toast.success("Issue reported. An administrator will review it.");
    } catch (submitError) {
      toast.error(errorMessage(submitError, "The issue could not be reported."));
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="rounded-card border border-border bg-card p-5 sm:p-6">
      <h2 className="font-display text-xl font-semibold">Need help?</h2>
      {issue ? (
        <div className="mt-3 rounded-control bg-muted/50 p-4 text-sm">
          <p className="font-semibold">
            {issue.status === "Open"
              ? "Issue under review by CaterPro"
              : "Issue resolved"}
          </p>
          <p className="mt-1 text-muted-foreground">{issue.message}</p>
          {issue.resolution ? (
            <p className="mt-2">CaterPro: {issue.resolution}</p>
          ) : null}
        </div>
      ) : (
        <p className="mt-2 text-sm text-muted-foreground">
          Report a problem with this booking and a CaterPro administrator will
          look into it.
        </p>
      )}
      {issue?.status === "Open" ? null : open ? (
        <form
          className="mt-4"
          noValidate
          onSubmit={(event) => void submit(event)}
        >
          <Label htmlFor="issue-message">What went wrong?</Label>
          <Textarea
            aria-describedby={error ? "issue-error" : undefined}
            aria-invalid={Boolean(error)}
            className="mt-2 min-h-24"
            id="issue-message"
            maxLength={1000}
            onChange={(event) => {
              setMessage(event.target.value);
              setError("");
            }}
            value={message}
          />
          {error ? (
            <p className="mt-2 text-sm text-destructive" id="issue-error" role="alert">
              {error}
            </p>
          ) : null}
          <div className="mt-4 flex flex-wrap gap-2">
            <Button disabled={pending} type="submit">
              {pending ? "Sending…" : "Send report"}
            </Button>
            <Button
              disabled={pending}
              onClick={() => setOpen(false)}
              type="button"
              variant="ghost"
            >
              Cancel
            </Button>
          </div>
        </form>
      ) : (
        <Button className="mt-4" onClick={() => setOpen(true)} variant="outline">
          <Flag aria-hidden="true" className="size-4" />
          Report an issue
        </Button>
      )}
    </section>
  );
}
