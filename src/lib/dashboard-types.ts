import { z } from "zod";
import {
  bookingListSchema,
  bookingStatusSchema,
} from "@/lib/booking-types";

const countSchema = z.number().int().nonnegative();
const amountSchema = z.number().finite().nonnegative();

const monthlyRevenueSchema = z
  .object({
    month: z.string().regex(/^\d{4}-\d{2}$/),
    revenue: amountSchema,
    transactions: countSchema,
  })
  .strict();

const bookingDistributionSchema = z
  .object({
    status: bookingStatusSchema,
    bookings: countSchema,
  })
  .strict();

const popularPackageSchema = z
  .object({
    packageId: z.string().min(1),
    name: z.string(),
    bookings: countSchema,
  })
  .strict();

const managerBookingsSchema = z
  .object({
    managerId: z.string().min(1),
    managerName: z.string(),
    bookings: countSchema,
  })
  .strict();

export const customerDashboardSchema = z
  .object({
    role: z.literal("customer"),
    stats: z
      .object({
        totalBookings: countSchema,
        pendingBookings: countSchema,
        confirmedBookings: countSchema,
        completedBookings: countSchema,
        totalPaid: amountSchema,
      })
      .strict(),
    bookingDistribution: z.array(bookingDistributionSchema),
    monthlyPaid: z.array(monthlyRevenueSchema),
    recentBookings: bookingListSchema,
  })
  .strict();

export const managerDashboardSchema = z
  .object({
    role: z.literal("manager"),
    stats: z
      .object({
        totalPackages: countSchema,
        totalBookings: countSchema,
        bookingRequests: countSchema,
        confirmedBookings: countSchema,
        completedBookings: countSchema,
        totalRevenue: amountSchema,
        revenueReceived: amountSchema,
        successfulTransactions: countSchema,
        completedValue: amountSchema,
        completedAwaitingPayment: countSchema,
        awaitingPaymentTotal: amountSchema,
      })
      .strict(),
    monthlyRevenue: z.array(monthlyRevenueSchema),
    bookingDistribution: z.array(bookingDistributionSchema),
    popularPackages: z.array(popularPackageSchema),
    recentBookings: bookingListSchema,
    awaitingPaymentBookings: bookingListSchema,
  })
  .strict();

export const adminDashboardSchema = z
  .object({
    role: z.literal("admin"),
    stats: z
      .object({
        customers: countSchema,
        managers: countSchema,
        packages: countSchema,
        bookings: countSchema,
        completedEvents: countSchema,
        totalRevenue: amountSchema,
        successfulTransactions: countSchema,
        completedValue: amountSchema,
        completedAwaitingPayment: countSchema,
        awaitingPaymentTotal: amountSchema,
      })
      .strict(),
    monthlyRevenue: z.array(monthlyRevenueSchema),
    bookingDistribution: z.array(bookingDistributionSchema),
    bookingsPerManager: z.array(managerBookingsSchema),
    popularPackages: z.array(popularPackageSchema),
    recentBookings: bookingListSchema,
    awaitingPaymentBookings: bookingListSchema,
  })
  .strict();

export const dashboardSchema = z.discriminatedUnion("role", [
  customerDashboardSchema,
  managerDashboardSchema,
  adminDashboardSchema,
]);

export type DashboardSummary = z.infer<typeof dashboardSchema>;
export type CustomerDashboardSummary = z.infer<typeof customerDashboardSchema>;
export type ManagerDashboardSummary = z.infer<typeof managerDashboardSchema>;
export type AdminDashboardSummary = z.infer<typeof adminDashboardSchema>;
