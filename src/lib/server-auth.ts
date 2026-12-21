import "server-only";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getAuth } from "@/lib/auth";

export type DashboardRole = "admin" | "manager" | "customer";

const dashboardPaths: Record<DashboardRole, string> = {
  admin: "/dashboard/admin",
  manager: "/dashboard/manager",
  customer: "/dashboard/customer",
};

function isDashboardRole(role: unknown): role is DashboardRole {
  return role === "admin" || role === "manager" || role === "customer";
}

export async function getServerSession() {
  await connection();
  const auth = await getAuth();
  return auth.api.getSession({ headers: await headers() });
}

export async function requireDashboardSession(
  expectedRole?: DashboardRole,
) {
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
