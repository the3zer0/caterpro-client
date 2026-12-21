import { cache } from "react";
import {
  publicPackageDetailSchema,
  type PublicPackageDetails,
} from "@/lib/package-types";
import { parseApiEnvelope } from "@/lib/public-api";

export const getPublicPackage = cache(async function getPublicPackage(
  id: string,
): Promise<PublicPackageDetails | null> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "");
  if (!apiUrl) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured.");
  }

  const response = await fetch(
    new URL(`api/packages/${encodeURIComponent(id)}`, `${apiUrl}/`),
    { cache: "no-store" },
  );

  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(
      `Unable to load this package (server returned ${response.status}).`,
    );
  }

  const payload: unknown = await response.json();
  return parseApiEnvelope(payload, publicPackageDetailSchema);
});
