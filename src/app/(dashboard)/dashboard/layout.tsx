import type { ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { requireDashboardSession } from "@/lib/server-auth";

export default async function DashboardLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  await requireDashboardSession();
  return <DashboardShell>{children}</DashboardShell>;
}
