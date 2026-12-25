import { z } from "zod";
import type { ApiEnvelope } from "@/lib/package-types";

export function createBookingRequestSchema(
  minimumGuests: number,
  firstAvailableDate: string,
) {
  return z
    .object({
      packageId: z.string().regex(/^[\da-f]{24}$/i, "Package not found."),
      eventType: z.string().trim().min(2, "Enter an event type.").max(100),
      eventDate: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid event date.")
        .refine((date) => {
          const parsed = new Date(`${date}T00:00:00.000Z`);
          return (
            !Number.isNaN(parsed.getTime()) &&
            parsed.toISOString().slice(0, 10) === date
          );
        }, "Choose a valid event date.")
        .refine(
          (date) => date >= firstAvailableDate,
          "Choose a date at least tomorrow.",
        ),
      location: z.string().trim().min(3, "Enter the event location.").max(500),
      guestCount: z.coerce
        .number()
        .int("Guest count must be a whole number.")
        .refine(Number.isSafeInteger, "Guest count is too large.")
        .min(minimumGuests, `This package requires at least ${minimumGuests} guests.`),
      specialInstructions: z.string().trim().max(2000).default(""),
    })
    .strict();
}

export type BookingRequestInput = z.input<
  ReturnType<typeof createBookingRequestSchema>
>;
export type BookingRequestValues = z.output<
  ReturnType<typeof createBookingRequestSchema>
>;

export type BookingStatus =
  | "Pending"
  | "Confirmed"
  | "Preparation"
  | "In Progress"
  | "Completed"
  | "Cancelled"
  | "Rejected";

export const bookingStatusSchema = z.enum([
  "Pending",
  "Confirmed",
  "Preparation",
  "In Progress",
  "Completed",
  "Cancelled",
  "Rejected",
]);

const bookingMenuItemSchema = z
  .object({
    id: z.string(),
    name: z.string(),
    description: z.string(),
    foodCategory: z.string(),
    image: z.string().optional(),
  })
  .strict();

const bookingSnapshotSchema = z
  .object({
    packageId: z.string(),
    name: z.string(),
    description: z.string(),
    categoryId: z.string(),
    images: z.array(z.string()),
    pricePerPerson: z.number().finite().positive(),
    minGuests: z.number().int().positive(),
    extraInfo: z.string(),
    menuItems: z.array(bookingMenuItemSchema),
  })
  .strict();

export const bookingReviewInputSchema = z
  .object({
    rating: z.number().int().min(1, "Choose a star rating.").max(5),
    comment: z.string().trim().min(10, "Write at least 10 characters.").max(600),
  })
  .strict();

export const bookingIssueInputSchema = z
  .object({
    message: z.string().trim().min(10, "Write at least 10 characters.").max(1000),
  })
  .strict();

export const bookingSchema = z
  .object({
    id: z.string().min(1),
    packageId: z.string(),
    packageSnapshot: bookingSnapshotSchema,
    eventType: z.string(),
    eventDate: z.string(),
    location: z.string(),
    guestCount: z.number().int().positive(),
    specialInstructions: z.string(),
    totalAmount: z.number().finite().nonnegative(),
    status: bookingStatusSchema,
    paymentStatus: z.enum(["Unpaid", "Pending", "Paid", "Failed", "Refunded"]),
    customerId: z.string(),
    managerId: z.string(),
    createdAt: z.string(),
    updatedAt: z.string(),
    completedAt: z.string().optional(),
    review: z
      .object({
        rating: z.number().int().min(1).max(5),
        comment: z.string(),
        createdAt: z.string(),
      })
      .optional(),
    issue: z
      .object({
        message: z.string(),
        status: z.enum(["Open", "Resolved"]),
        reportedAt: z.string(),
        resolution: z.string().optional(),
        resolvedAt: z.string().optional(),
      })
      .optional(),
    cancellation: z
      .object({ by: z.string(), reason: z.string(), cancelledAt: z.string() })
      .optional(),
    customer: z
      .object({
        id: z.string(),
        name: z.string(),
        email: z.string(),
        phone: z.string().optional(),
      })
      .nullable()
      .optional(),
  })
  .strict();

export const bookingListSchema = z.array(bookingSchema);

export const bookingPageSchema = z
  .object({
    items: bookingListSchema,
    total: z.number().int().nonnegative(),
    page: z.number().int().positive(),
    totalPages: z.number().int().nonnegative(),
  })
  .strict();

export type BookingMenuItem = Readonly<{
  id: string;
  name: string;
  description: string;
  foodCategory: string;
  image?: string;
}>;

export type BookingSnapshot = Readonly<{
  packageId: string;
  name: string;
  description: string;
  categoryId: string;
  images: string[];
  pricePerPerson: number;
  minGuests: number;
  extraInfo: string;
  menuItems: BookingMenuItem[];
}>;

export type Booking = Readonly<{
  id: string;
  packageId: string;
  packageSnapshot: BookingSnapshot;
  eventType: string;
  eventDate: string;
  location: string;
  guestCount: number;
  specialInstructions: string;
  totalAmount: number;
  status: BookingStatus;
  paymentStatus: "Unpaid" | "Pending" | "Paid" | "Failed" | "Refunded";
  customerId: string;
  managerId: string;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  review?: Readonly<{ rating: number; comment: string; createdAt: string }>;
  issue?: Readonly<{
    message: string;
    status: "Open" | "Resolved";
    reportedAt: string;
    resolution?: string;
    resolvedAt?: string;
  }>;
  cancellation?: Readonly<{ by: string; reason: string; cancelledAt: string }>;
  customer?: Readonly<{
    id: string;
    name: string;
    email: string;
    phone?: string;
  }> | null;
}>;

export function bookingDisplayStatus(
  booking: Pick<Booking, "status" | "paymentStatus">,
): BookingStatus | "Awaiting Payment" | "Failed" | "Refunded" {
  if (booking.status !== "Completed") {
    return booking.status;
  }
  if (booking.paymentStatus === "Unpaid") {
    return "Awaiting Payment";
  }
  if (booking.paymentStatus === "Failed" || booking.paymentStatus === "Refunded") {
    return booking.paymentStatus;
  }
  return "Completed";
}

export type BookingEnvelope = ApiEnvelope<Booking>;

export type BookingNotification = Readonly<{
  id: string;
  title: string;
  bookingId?: string;
  type: string;
  message: string;
  read: boolean;
  createdAt: string;
  readAt?: string;
}>;

export const bookingNotificationSchema = z
  .object({
    id: z.string().min(1),
    title: z.string(),
    bookingId: z.string().min(1).optional(),
    type: z.string(),
    message: z.string(),
    read: z.boolean(),
    createdAt: z.string(),
    readAt: z.string().optional(),
  })
  .strict();

export type NotificationEnvelope = ApiEnvelope<BookingNotification[]>;
