import { redirect } from "next/navigation";
import { requireDashboardSession, dashboardPathForRole } from "@/lib/server-auth";

export default async function DashboardIndexPage() {
  const session = await requireDashboardSession();
  redirect(dashboardPathForRole(session.user.role));
}
