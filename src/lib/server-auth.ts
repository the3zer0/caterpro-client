import "server-only";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getAuth } from "@/lib/auth";

export type DashboardRole = "admin" | "manager" | "customer";

const requiredAppEnvironment = [
  "NEXT_PUBLIC_API_URL",
  "NEXT_PUBLIC_APP_URL",
  "BETTER_AUTH_URL",
  "BETTER_AUTH_SECRET",
  "MONGODB_URI",
  "MONGODB_DB",
  "BETTER_AUTH_AUDIENCE",
] as const;

const dashboardPaths: Record<DashboardRole, string> = {
  admin: "/dashboard/admin",
  manager: "/dashboard/manager",
  customer: "/dashboard/customer",
};

function isExactOrigin(value: string) {
  try {
    const url = new URL(value);
    const localHttp =
      url.protocol === "http:" &&
      ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    return (
      !value.includes("*") &&
      url.origin === value &&
      (url.protocol === "https:" || localHttp)
    );
  } catch (error) {
    if (error instanceof TypeError) {
      return false;
    }
    throw error;
  }
}

export function getAppSetupIssues() {
  const issues = requiredAppEnvironment
    .filter((name) => !process.env[name]?.trim())
    .map((name) => `${name} is not configured.`);

  for (const name of ["NEXT_PUBLIC_APP_URL", "BETTER_AUTH_URL"] as const) {
    const value = process.env[name]?.trim();
    if (value && !isExactOrigin(value)) {
      issues.push(`${name} must be an exact HTTPS origin (localhost may use HTTP).`);
    }
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
  const authUrl = process.env.BETTER_AUTH_URL?.trim();
  if (
    appUrl &&
    authUrl &&
    isExactOrigin(appUrl) &&
    isExactOrigin(authUrl) &&
    appUrl !== authUrl
  ) {
    issues.push("BETTER_AUTH_URL must match NEXT_PUBLIC_APP_URL.");
  }

  const hasGoogleClientId = Boolean(process.env.GOOGLE_CLIENT_ID?.trim());
  const hasGoogleClientSecret = Boolean(
    process.env.GOOGLE_CLIENT_SECRET?.trim(),
  );
  if (hasGoogleClientId !== hasGoogleClientSecret) {
    issues.push("Configure both Google OAuth credentials or leave both empty.");
  }

  return issues;
}

export function dashboardPathForRole(role: unknown): string {
  return isDashboardRole(role) ? dashboardPaths[role] : "/unauthorized";
}

function isDashboardRole(role: unknown): role is DashboardRole {
  return role === "admin" || role === "manager" || role === "customer";
}

export async function getServerSession() {
  const auth = await getAuth();
  return auth.api.getSession({ headers: await headers() });
}

export async function requireDashboardSession(
  expectedRole?: DashboardRole,
) {
  await connection();
  if (getAppSetupIssues().length > 0) {
    redirect("/login");
  }

  const session = await getServerSession();
  if (!session) {
    redirect("/login");
  }
  if ("isActive" in session.user && session.user.isActive === false) {
    redirect("/unauthorized");
  }

  const role = session.user.role;
  if (!isDashboardRole(role)) {
    redirect("/unauthorized");
  }
  if (expectedRole && role !== expectedRole) {
    redirect(dashboardPaths[role]);
  }
  return session;
}

export async function redirectSignedInUser() {
  await connection();
  if (getAppSetupIssues().length > 0) {
    return;
  }

  const session = await getServerSession();
  if (!session) {
    return;
  }
  const role = session.user.role;
  if ("isActive" in session.user && session.user.isActive === false) {
    redirect("/unauthorized");
  }
  redirect(isDashboardRole(role) ? dashboardPaths[role] : "/unauthorized");
}
