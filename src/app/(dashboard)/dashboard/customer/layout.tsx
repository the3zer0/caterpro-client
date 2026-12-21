import type { ReactNode } from "react";
import { requireDashboardSession } from "@/lib/server-auth";

export default async function CustomerDashboardLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  await requireDashboardSession("customer");
  return children;
}
