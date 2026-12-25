"use client";

import { z } from "zod";
import { authClient } from "@/lib/auth-client";

const apiErrorPayloadSchema = z.object({
  success: z.literal(false),
  message: z.string(),
  errors: z.unknown().optional(),
});

export class ApiError extends Error {
  readonly status: number;
  readonly errors?: unknown;

  constructor(
    status: number,
    message: string,
    errors?: unknown,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

// These endpoints never need an identity, so skip the session round trips.
const publicPathPattern = /^\/?api\/(?:packages|categories|reviews|public)(?:[/?]|$)/;
const tokenLifetimeMs = 60_000;
let cachedToken: { value: string; expiresAt: number } | null = null;
let pendingToken: Promise<string | null> | null = null;

/** Call whenever the signed-in account may have changed. */
export function clearAuthToken() {
  cachedToken = null;
  pendingToken = null;
}

if (typeof window !== "undefined") {
  // Another tab may have signed in as someone else.
  window.addEventListener("focus", clearAuthToken);
}

/** Reuses one short-lived token for requests that a page sends together. */
async function getBearerToken(): Promise<string | null> {
  if (typeof window === "undefined") return requestBearerToken();
  if (cachedToken && cachedToken.expiresAt > Date.now()) {
    return cachedToken.value;
  }
  if (!pendingToken) {
    const request: Promise<string | null> = requestBearerToken()
      .then((token) => {
        if (pendingToken === request && token) {
          cachedToken = { value: token, expiresAt: Date.now() + tokenLifetimeMs };
        }
        return token;
      })
      .finally(() => {
        if (pendingToken === request) pendingToken = null;
      });
    pendingToken = request;
  }
  return pendingToken;
}

async function requestBearerToken(): Promise<string | null> {
  if (!process.env.NEXT_PUBLIC_APP_URL?.trim()) {
    return null;
  }

  const sessionResult = await authClient.$fetch<{
    session: unknown;
    user: unknown;
  } | null>("/get-session", { method: "GET" });
  if (sessionResult.error) {
    if (sessionResult.error.status === 401 || sessionResult.error.status === 403) {
      return null;
    }
    throw new ApiError(
      sessionResult.error.status,
      sessionResult.error.message || "Unable to retrieve the current session.",
    );
  }
  if (!sessionResult.data?.session) {
    return null;
  }

  const { data, error } = await authClient.$fetch<{ token: string }>("/token", {
    method: "GET",
  });

  if (error) {
    if (error.status === 401 || error.status === 403) {
      return null;
    }

    throw new ApiError(
      error.status,
      error.message || "Unable to retrieve an authentication token.",
    );
  }

  return data?.token ?? null;
}

async function readErrorPayload(response: Response): Promise<ApiError> {
  const rawBody = await response.text();
  let payload: unknown;

  if (rawBody) {
    try {
      payload = JSON.parse(rawBody) as unknown;
    } catch (error) {
      if (!(error instanceof SyntaxError)) {
        throw error;
      }
    }
  }

  const result = apiErrorPayloadSchema.safeParse(payload);

  if (result.success && result.data.message.trim()) {
    return new ApiError(
      response.status,
      result.data.message,
      result.data.errors,
    );
  }

  return new ApiError(
    response.status,
    `The request failed with status ${response.status}.`,
  );
}

export async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const configuredApiUrl = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "");
  if (!configuredApiUrl) {
    throw new ApiError(0, "NEXT_PUBLIC_API_URL is not configured.");
  }

  const apiUrl = typeof window === "undefined"
    ? configuredApiUrl
    : window.location.origin;

  const token = publicPathPattern.test(path) ? null : await getBearerToken();
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");

  const isFormData =
    typeof FormData !== "undefined" && init.body instanceof FormData;
  if (init.body && !isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let response: Response;
  try {
    const requestPath = path.replace(/^\/+/, "");
    const fetchPath =
      typeof window === "undefined"
        ? requestPath
        : `api/backend/${requestPath.replace(/^api\/?/, "")}`;
    response = await fetch(new URL(fetchPath, `${apiUrl}/`), {
      ...init,
      credentials: "include",
      headers,
    });
  } catch (error) {
    if (error instanceof TypeError) {
      throw new ApiError(0, "Unable to connect to the CaterPro server.", undefined, {
        cause: error,
      });
    }
    throw error;
  }

  if (!response.ok) {
    if (response.status === 401) clearAuthToken();
    throw await readErrorPayload(response);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const body = await response.text();
  if (!body) {
    return undefined as T;
  }

  try {
    return JSON.parse(body) as T;
  } catch (error) {
    if (!(error instanceof SyntaxError)) {
      throw error;
    }
    throw new ApiError(
      response.status,
      "The server returned an invalid JSON response.",
      undefined,
      { cause: error },
    );
  }
}
