import { z } from "zod";
import { bookingSchema, bookingStatusSchema } from "@/lib/booking-types";
import { foodCategories, packageFormSchema } from "@/lib/package-types";

const userSchema = z
  .object({
    id: z.string().min(1),
    name: z.string(),
    email: z.string().email(),
    role: z.enum(["customer", "manager", "admin"]),
    isActive: z.boolean(),
    image: z.string(),
    phone: z.string(),
    address: z.string(),
    city: z.string(),
    businessName: z.string().optional(),
    businessDescription: z.string().optional(),
    businessImage: z.string().optional(),
    createdAt: z.string().optional(),
  })
  .strict();

export const adminUserSchema = userSchema;
export type AdminUser = z.infer<typeof adminUserSchema>;

const adminPackageSchema = packageFormSchema
  .extend({
    id: z.string().min(1),
    managerId: z.string().min(1),
    createdAt: z.string(),
    updatedAt: z.string(),
    status: z.enum(["published", "hidden", "archived"]),
    manager: z
      .object({
        id: z.string(),
        name: z.string(),
        email: z.string().email(),
        businessImage: z.string(),
      })
      .nullable()
      .optional(),
  })
  .strict();

const bookingDetailsSchema = bookingSchema
  .extend({
    customer: z
      .object({ id: z.string(), name: z.string(), email: z.string().email() })
      .nullable()
      .optional(),
    manager: z
      .object({ id: z.string(), name: z.string(), email: z.string().email() })
      .nullable()
      .optional(),
  })
  .strict();

export const adminBookingSchema = bookingDetailsSchema;
export type AdminBooking = z.infer<typeof adminBookingSchema>;
export type AdminPackage = z.infer<typeof adminPackageSchema>;

export const adminUserPageSchema = z
  .object({
    items: z.array(adminUserSchema),
    total: z.number().int().nonnegative(),
    page: z.number().int().positive(),
    totalPages: z.number().int().nonnegative(),
  })
  .strict();

export const adminUserDetailsSchema = z
  .object({
    user: adminUserSchema,
    packages: z.array(adminPackageSchema),
    bookings: z.array(bookingSchema),
  })
  .strict();

export const adminPackagePageSchema = z
  .object({
    items: z.array(adminPackageSchema),
    total: z.number().int().nonnegative(),
    page: z.number().int().positive(),
    totalPages: z.number().int().nonnegative(),
  })
  .strict();

export const adminBookingPageSchema = z
  .object({
    items: z.array(bookingDetailsSchema),
    total: z.number().int().nonnegative(),
    page: z.number().int().positive(),
    totalPages: z.number().int().nonnegative(),
  })
  .strict();

export const adminCategorySchema = z
  .object({
    id: z.string().min(1),
    name: z.string(),
    slug: z.string(),
    description: z.string(),
    image: z.string().nullable().optional(),
    icon: z.string().nullable().optional(),
    createdAt: z.string().optional(),
    updatedAt: z.string().optional(),
  })
  .strict();
export type AdminCategory = z.infer<typeof adminCategorySchema>;

export const adminCategoryPageSchema = z
  .object({
    items: z.array(adminCategorySchema),
    total: z.number().int().nonnegative(),
    page: z.number().int().positive(),
    totalPages: z.number().int().nonnegative(),
  })
  .strict();

export const adminCategoryInputSchema = z
  .object({
    name: z.string().trim().min(2, "Enter a category name.").max(80),
    slug: z
      .string()
      .trim()
      .min(2, "Enter a URL slug.")
      .max(100)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase words separated by hyphens."),
    description: z.string().trim().max(500),
    image: z.string().url("Enter a valid image URL.").or(z.literal("")),
    icon: z.string().trim().max(80),
  })
  .strict();

export const adminBookingFilterSchema = z
  .object({
    status: bookingStatusSchema.optional(),
    paymentStatus: z.enum(["Unpaid", "Pending", "Paid", "Failed", "Refunded"]).optional(),
    managerId: z.string().regex(/^[\da-f]{24}$/i).optional(),
  })
  .strict();

export const adminMenuItemCategories = z.enum(foodCategories);
