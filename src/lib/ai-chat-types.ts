import { z } from "zod";

const recommendedPackageSchema = z
  .object({
    id: z.string().min(1),
    name: z.string(),
    category: z.string(),
    pricePerPerson: z.number().finite().nonnegative(),
    minGuests: z.number().int().min(1),
    menuSummary: z.array(z.string()),
    estimatedTotal: z.number().finite().nonnegative().optional(),
  })
  .strict();

export const aiChatResponseSchema = z
  .object({
    reply: z.string(),
    packages: z.array(recommendedPackageSchema).max(8),
  })
  .strict();

export type RecommendedChatPackage = z.infer<typeof recommendedPackageSchema>;
