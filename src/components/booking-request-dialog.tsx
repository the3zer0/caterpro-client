"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useRouter } from "next/navigation";
import { toast } from "@/components/ui-kit/motion-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PriceTag } from "@/components/ui-kit/price-tag";
import { ApiError, apiFetch } from "@/lib/api";
import {
  createBookingRequestSchema,
  type Booking,
  type BookingRequestInput,
  type BookingRequestValues,
} from "@/lib/booking-types";
import type { PublicPackageDetails, ApiEnvelope } from "@/lib/package-types";

function getFirstAvailableDate(): string {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const year = tomorrow.getFullYear();
  const month = String(tomorrow.getMonth() + 1).padStart(2, "0");
  const day = String(tomorrow.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function BookingRequestDialog({
  item,
  open,
  onOpenChange,
}: Readonly<{
  item: PublicPackageDetails;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}>) {
  const router = useRouter();
  const firstAvailableDate = getFirstAvailableDate();
  const schema = useMemo(
    () => createBookingRequestSchema(item.minGuests, firstAvailableDate),
    [firstAvailableDate, item.minGuests],
  );
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<BookingRequestInput, unknown, BookingRequestValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      packageId: item.id,
      eventType: "",
      eventDate: "",
      location: "",
      guestCount: item.minGuests,
      specialInstructions: "",
    },
  });
  const guestCountValue = Number(
    useWatch({ control, name: "guestCount" }),
  );
  const estimate =
    Number.isInteger(guestCountValue) && guestCountValue >= item.minGuests
      ? item.pricePerPerson * guestCountValue
      : null;

  async function submitBooking(values: BookingRequestValues) {
    const { packageId, ...bookingDetails } = values;

    try {
      const response = await apiFetch<ApiEnvelope<Booking>>("/api/bookings", {
        method: "POST",
        body: JSON.stringify({ ...bookingDetails, packageId }),
      });

      toast.success("Booking request sent.");
      onOpenChange(false);
      reset();
      router.push(`/dashboard/customer/bookings/${response.data.id}`);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        const returnUrl = `/packages/${encodeURIComponent(item.id)}?startBooking=1`;
        router.push(`/login?callbackURL=${encodeURIComponent(returnUrl)}`);
        return;
      }

      toast.error(
        error instanceof ApiError
          ? error.message
          : "Your booking request could not be sent.",
      );
    }
  }

  function closeDialog(nextOpen: boolean) {
    if (!isSubmitting && !nextOpen) {
      reset();
    }
    onOpenChange(nextOpen);
  }

  return (
    <Dialog onOpenChange={closeDialog} open={open}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">
            Request a booking
          </DialogTitle>
          <DialogDescription>
            Share a few event details for {item.name}. The final total is
            calculated and confirmed by the server.
          </DialogDescription>
        </DialogHeader>
        <form
          className="space-y-5"
          noValidate
          onSubmit={handleSubmit(submitBooking)}
        >
          <input type="hidden" {...register("packageId")} />
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="booking-event-type">Event type</Label>
              <Input
                id="booking-event-type"
                maxLength={100}
                aria-invalid={Boolean(errors.eventType)}
                {...register("eventType")}
              />
              {errors.eventType ? (
                <p className="text-sm text-destructive" role="alert">
                  {errors.eventType.message}
                </p>
              ) : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="booking-event-date">Event date</Label>
              <Input
                id="booking-event-date"
                min={firstAvailableDate}
                type="date"
                aria-invalid={Boolean(errors.eventDate)}
                {...register("eventDate")}
              />
              {errors.eventDate ? (
                <p className="text-sm text-destructive" role="alert">
                  {errors.eventDate.message}
                </p>
              ) : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="booking-location">Event location</Label>
              <Input
                id="booking-location"
                maxLength={500}
                aria-invalid={Boolean(errors.location)}
                {...register("location")}
              />
              {errors.location ? (
                <p className="text-sm text-destructive" role="alert">
                  {errors.location.message}
                </p>
              ) : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="booking-guest-count">
                Guest count (minimum {item.minGuests})
              </Label>
              <Input
                id="booking-guest-count"
                inputMode="numeric"
                min={item.minGuests}
                step={1}
                type="number"
                aria-invalid={Boolean(errors.guestCount)}
                {...register("guestCount", { valueAsNumber: true })}
              />
              {errors.guestCount ? (
                <p className="text-sm text-destructive" role="alert">
                  {errors.guestCount.message}
                </p>
              ) : null}
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="booking-special-instructions">
                Special instructions <span className="text-muted-foreground">(optional)</span>
              </Label>
              <Textarea
                className="min-h-24"
                id="booking-special-instructions"
                maxLength={2000}
                aria-invalid={Boolean(errors.specialInstructions)}
                {...register("specialInstructions")}
              />
              {errors.specialInstructions ? (
                <p className="text-sm text-destructive" role="alert">
                  {errors.specialInstructions.message}
                </p>
              ) : null}
            </div>
          </div>
          <div
            aria-live="polite"
            className="rounded-control border border-border bg-muted/50 p-4"
          >
            <p className="text-sm text-muted-foreground">
              Estimated total (estimate only)
            </p>
            {estimate === null ? (
              <p className="mt-1 font-semibold">
                Enter at least {item.minGuests} guests to see an estimate.
              </p>
            ) : (
              <PriceTag amount={estimate} className="mt-1 block text-xl" />
            )}
            <p className="mt-1 text-xs text-muted-foreground">
              The server calculates the final total using the current package
              price.
            </p>
          </div>
          <Button className="w-full sm:w-auto" disabled={isSubmitting} type="submit">
            {isSubmitting ? "Sending request…" : "Send booking request"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
