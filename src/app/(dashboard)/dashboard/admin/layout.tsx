import type { ReactNode } from "react";
import { requireDashboardSession } from "@/lib/server-auth";

export default async function AdminDashboardLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  await requireDashboardSession("admin");
  return children;
}
