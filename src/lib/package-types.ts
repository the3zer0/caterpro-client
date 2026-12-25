import { z } from "zod";

export const foodCategories = [
  "Appetizer",
  "Main Course",
  "Dessert",
  "Beverage",
  "Side",
  "Other",
] as const;

const menuItemSchema = z
  .object({
    id: z.string().trim().min(1).max(128),
    name: z.string().trim().min(1).max(120),
    description: z.string().trim().max(1000),
    foodCategory: z.enum(foodCategories),
    image: z.union([z.string().url(), z.literal("")]).optional(),
  })
  .strict();

export const publicPackageSchema = z
  .object({
    id: z.string().min(1),
    name: z.string(),
    description: z.string(),
    categoryId: z.string().min(1),
    images: z.array(z.string().url()),
    pricePerPerson: z.number().finite().positive(),
    minGuests: z.number().int().min(1),
    availability: z.enum(["available", "unavailable"]),
    extraInfo: z.string(),
    menuItems: z.array(menuItemSchema),
    createdAt: z.string(),
    categoryName: z.string().optional(),
  })
  .strict();

export const publicPackageDetailSchema = publicPackageSchema
  .extend({
    category: z
      .object({
        name: z.string(),
        slug: z.string(),
        image: z.string().nullable().optional(),
        icon: z.string().nullable().optional(),
      })
      .nullable(),
    manager: z
      .object({
        name: z.string(),
        description: z.string(),
        image: z.string(),
      })
      .nullable(),
  })
  .strict();

export const packageListSchema = z
  .object({
    items: z.array(publicPackageSchema),
    total: z.number().int().nonnegative(),
    page: z.number().int().positive(),
    totalPages: z.number().int().nonnegative(),
  })
  .strict();

export const featuredReviewSchema = z
  .object({
    id: z.string().min(1),
    name: z.string(),
    image: z.string(),
    rating: z.number().min(1).max(5),
    comment: z.string(),
    createdAt: z.string(),
  })
  .strict();

export const packageReviewsSchema = z
  .object({
    average: z.number().min(0).max(5),
    total: z.number().int().nonnegative(),
    items: z.array(featuredReviewSchema),
  })
  .strict();

export const cateringCategorySchema = z
  .object({
    id: z.string().min(1),
    name: z.string(),
    slug: z.string(),
    description: z.string(),
    image: z.string().nullable().optional(),
    icon: z.string().nullable().optional(),
  })
  .strict();

export const packageFormSchema = z
  .object({
    name: z.string().trim().min(2, "Enter at least 2 characters.").max(120),
    description: z
      .string()
      .trim()
      .min(1, "Enter a package description.")
      .max(3000),
    categoryId: z.string().regex(/^[\da-f]{24}$/i, "Choose a category."),
    images: z
      .array(z.string().url("Upload a valid package image."))
      .min(1, "Upload at least one package image.")
      .max(20),
    pricePerPerson: z.number().finite().positive("Price must be greater than 0."),
    minGuests: z.number().int().min(1, "Minimum guests must be at least 1."),
    availability: z.enum(["available", "unavailable"]),
    extraInfo: z.string().max(2000),
    menuItems: z.array(menuItemSchema).max(100),
    status: z.enum(["published", "hidden"]),
  })
  .strict();

export const managerPackagePageSchema = z
  .object({
    items: z.array(
      packageFormSchema
        .extend({
          id: z.string().min(1),
          managerId: z.string().min(1),
          createdAt: z.string(),
          updatedAt: z.string(),
        })
        .strict(),
    ),
    total: z.number().int().nonnegative(),
    page: z.number().int().positive(),
    totalPages: z.number().int().nonnegative(),
  })
  .strict();

export type PackageFormValues = z.infer<typeof packageFormSchema>;

export type CateringCategory = z.infer<typeof cateringCategorySchema>;

export type CateringPackage = Readonly<
  PackageFormValues & {
    id: string;
    managerId: string;
    createdAt: string;
    updatedAt: string;
  }
>;

export type PublicPackage = z.infer<typeof publicPackageSchema>;
export type PublicPackageDetails = z.infer<typeof publicPackageDetailSchema>;
export type FeaturedReview = z.infer<typeof featuredReviewSchema>;
export type PublicPackageList = z.infer<typeof packageListSchema>;
export type ManagerPackagePage = z.infer<typeof managerPackagePageSchema>;

export type ApiEnvelope<T> = Readonly<{
  success: true;
  data: T;
}>;
