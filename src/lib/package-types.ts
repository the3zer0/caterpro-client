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

export type PackageFormValues = z.infer<typeof packageFormSchema>;

export type CateringCategory = Readonly<{
  id: string;
  name: string;
  slug: string;
  description: string;
  image?: string;
  icon?: string;
}>;

export type CateringPackage = Readonly<
  PackageFormValues & {
    id: string;
    managerId: string;
    createdAt: string;
    updatedAt: string;
  }
>;

export type ApiEnvelope<T> = Readonly<{
  success: true;
  data: T;
}>;
