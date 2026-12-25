"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Bell, BellRing, Check, LoaderCircle } from "lucide-react";
import { toast } from "@/components/ui-kit/motion-toast";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { ApiError, apiFetch } from "@/lib/api";
import {
  bookingNotificationSchema,
  type BookingNotification,
} from "@/lib/booking-types";
import { parseApiEnvelope } from "@/lib/public-api";
import { z } from "zod";

const notificationListSchema = z.array(bookingNotificationSchema);

function notificationDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Date unavailable"
    : new Intl.DateTimeFormat("en-BD", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(date);
}

export function NotificationBell({
  role,
}: Readonly<{ role: "customer" | "manager" | "admin" }>) {
  const [open, setOpen] = useState(false);
  const [readingId, setReadingId] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [resource, setResource] = useState<{
    data: BookingNotification[] | null;
    error: string | null;
    completedAttempt: number;
  }>({ data: null, error: null, completedAttempt: -1 });

  useEffect(() => {
    const controller = new AbortController();
    void apiFetch<unknown>("/api/notifications", { signal: controller.signal })
      .then((payload) => parseApiEnvelope(payload, notificationListSchema))
      .then((data) => setResource({ data, error: null, completedAttempt: attempt }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setResource({
          data: null,
          error:
            error instanceof ApiError
              ? error.message
              : error instanceof Error
                ? error.message
                : "Notifications could not be loaded.",
          completedAttempt: attempt,
        });
      });

    return () => controller.abort();
  }, [attempt]);

  const loading = resource.completedAttempt !== attempt;
  const notifications = resource.data ?? [];
  const loadError =
    resource.completedAttempt === attempt ? resource.error : null;
  const unreadCount = notifications.filter(
    (notification) => !notification.read,
  ).length;

  async function markAsRead(notification: BookingNotification) {
    if (notification.read) {
      return;
    }
    setReadingId(notification.id);
    try {
      await apiFetch(`/api/notifications/${encodeURIComponent(notification.id)}/read`, {
        method: "PATCH",
      });
      setResource((current) => ({
        ...current,
        data:
          current.data?.map((item) =>
            item.id === notification.id ? { ...item, read: true } : item,
          ) ?? [],
      }));
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "This notification could not be marked as read.",
      );
    } finally {
      setReadingId(null);
    }
  }

  return (
    <>
      <Button
        aria-label={
          loading ? "Notifications, loading" : `Notifications, ${unreadCount} unread`
        }
        className="relative"
        onClick={() => setOpen(true)}
        size="icon"
        variant="outline"
      >
        {unreadCount > 0 ? (
          <BellRing aria-hidden="true" className="size-5" />
        ) : (
          <Bell aria-hidden="true" className="size-5" />
        )}
        {unreadCount > 0 ? (
          <span
            aria-hidden="true"
            className="absolute -top-1 -right-1 inline-flex min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs font-semibold text-primary-foreground"
          >
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        ) : null}
      </Button>
      <span aria-atomic="true" aria-live="polite" className="sr-only">
        {loading
          ? "Loading notifications"
          : unreadCount === 0
          ? "No unread notifications"
          : `${unreadCount} unread ${unreadCount === 1 ? "notification" : "notifications"}`}
      </span>
      <Sheet onOpenChange={setOpen} open={open}>
        <SheetContent className="w-full overflow-y-auto p-0 sm:max-w-lg" side="right">
          <SheetHeader className="border-b border-border p-6 pr-16">
            <SheetTitle className="font-display text-2xl">
              Notifications
            </SheetTitle>
            <SheetDescription>
              {unreadCount} unread notification{unreadCount === 1 ? "" : "s"}
            </SheetDescription>
          </SheetHeader>
          <div className="space-y-3 p-4 sm:p-6">
            {loading ? (
              <p className="py-8 text-center text-muted-foreground" role="status">
                Loading notifications…
              </p>
            ) : loadError ? (
              <div className="rounded-card border border-destructive/25 bg-destructive/5 p-5 text-center">
                <p className="text-sm text-destructive" role="alert">
                  {loadError}
                </p>
                <Button
                  className="mt-4"
                  onClick={() => setAttempt((value) => value + 1)}
                  variant="outline"
                >
                  Retry
                </Button>
              </div>
            ) : notifications.length ? (
              notifications.map((notification) => {
                const bookingHref = !notification.bookingId
                  ? null
                  : role === "admin"
                    ? `/dashboard/admin/bookings?booking=${encodeURIComponent(notification.bookingId)}`
                    : role === "manager"
                    ? `/dashboard/manager/bookings?booking=${encodeURIComponent(notification.bookingId)}`
                    : `/dashboard/customer/bookings/${encodeURIComponent(notification.bookingId)}`;

                return (
                  <article
                    className={
                      notification.read
                        ? "rounded-card border border-border bg-card p-4"
                        : "rounded-card border border-primary/25 bg-primary/5 p-4"
                    }
                    key={notification.id}
                  >
                    <h3 className="font-semibold">{notification.title}</h3>
                    <p className="break-words text-sm leading-relaxed">
                      {notification.message}
                    </p>
                    <p className="mt-2 text-xs text-muted-foreground">
                      {notificationDate(notification.createdAt)}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {bookingHref ? <Link
                        className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-primary underline underline-offset-4"
                        href={bookingHref}
                        onClick={() => {
                          setOpen(false);
                          void markAsRead(notification);
                        }}
                      >
                        View booking
                      </Link> : null}
                      {!notification.read ? (
                        <Button
                          disabled={readingId === notification.id}
                          onClick={() => void markAsRead(notification)}
                          size="sm"
                          variant="ghost"
                        >
                          {readingId === notification.id ? (
                            <LoaderCircle
                              aria-hidden="true"
                              className="size-4 animate-spin motion-reduce:animate-none"
                            />
                          ) : (
                            <Check aria-hidden="true" className="size-4" />
                          )}
                          Mark read
                        </Button>
                      ) : null}
                    </div>
                  </article>
                );
              })
            ) : (
              <p className="rounded-card border border-dashed border-border-strong px-6 py-10 text-center text-muted-foreground">
                You’re all caught up. New booking updates will appear here.
              </p>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
