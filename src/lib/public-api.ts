import { z } from "zod";

export function parseApiEnvelope<T extends z.ZodType>(
  payload: unknown,
  dataSchema: T,
): z.infer<T> {
  const envelope = z
    .object({
      success: z.literal(true),
      data: z.unknown(),
    })
    .strict()
    .parse(payload);

  return dataSchema.parse(envelope.data);
}
