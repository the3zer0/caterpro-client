import { z } from "zod";
import { bookingSchema } from "@/lib/booking-types";
import type { ApiEnvelope } from "@/lib/package-types";

export const paymentStatusSchema = z.enum([
  "Pending",
  "Paid",
  "Failed",
  "Refunded",
]);

const personSchema = z
  .object({ name: z.string(), email: z.string() })
  .nullable();

export const paymentTransactionSchema = z
  .object({
    id: z.string().min(1),
    transactionId: z.string().min(1).max(50),
    bookingId: z.string().regex(/^[\da-f]{24}$/i),
    amount: z.number().finite().nonnegative(),
    currency: z.literal("BDT"),
    method: z.literal("SSLCommerz"),
    status: paymentStatusSchema,
    createdAt: z.string(),
    updatedAt: z.string(),
    paidAt: z.string().optional(),
    customer: personSchema.optional(),
    manager: personSchema.optional(),
  })
  .strict();

export const paymentListSchema = z.array(paymentTransactionSchema);

export const paymentInitResponseSchema = z
  .object({
    success: z.literal(true),
    data: z
      .object({
        gatewayUrl: z.string().url(),
      })
      .strict(),
  })
  .strict();

export const adminTransactionPageSchema = z
  .object({
    items: paymentListSchema,
    total: z.number().int().nonnegative(),
    page: z.number().int().positive(),
    totalPages: z.number().int().nonnegative(),
  })
  .strict();

export const paymentSummarySchema = z
  .object({
    received: z.number().finite().nonnegative(),
    successfulTransactions: z.number().int().nonnegative(),
    awaitingCount: z.number().int().nonnegative(),
    awaitingTotal: z.number().finite().nonnegative(),
  })
  .strict();

export const awaitingBookingPageSchema = z
  .object({
    items: z.array(bookingSchema),
    total: z.number().int().nonnegative(),
    totalAmount: z.number().finite().nonnegative(),
    page: z.number().int().positive(),
    totalPages: z.number().int().nonnegative(),
  })
  .strict();

export const transactionDetailsSchema = paymentTransactionSchema
  .extend({
    booking: bookingSchema.nullable(),
    customer: personSchema,
    manager: personSchema,
  })
  .strict();

export type PaymentStatus = z.infer<typeof paymentStatusSchema>;
export type PaymentTransaction = z.infer<typeof paymentTransactionSchema>;
export type PaymentTransactionEnvelope = ApiEnvelope<PaymentTransaction>;
