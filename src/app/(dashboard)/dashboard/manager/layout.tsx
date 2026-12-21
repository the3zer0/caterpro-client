import type { ReactNode } from "react";
import { requireDashboardSession } from "@/lib/server-auth";

export default async function ManagerDashboardLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  await requireDashboardSession("manager");
  return children;
}
