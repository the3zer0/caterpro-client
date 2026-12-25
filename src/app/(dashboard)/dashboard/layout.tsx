import { Suspense, type ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { requireDashboardSession } from "@/lib/server-auth";

function DashboardFallback() {
  return (
    <main
      aria-busy="true"
      className="grid min-h-[60vh] flex-1 place-items-center px-4 py-12 text-muted-foreground"
      role="status"
    >
      Checking your dashboard session…
    </main>
  );
}

export default function DashboardLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <Suspense fallback={<DashboardFallback />}>
      <AuthenticatedDashboard>{children}</AuthenticatedDashboard>
    </Suspense>
  );
}

async function AuthenticatedDashboard({
  children,
}: Readonly<{ children: ReactNode }>) {
  await requireDashboardSession();
  return <DashboardShell>{children}</DashboardShell>;
}
