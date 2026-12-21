import { AdminUsersClient } from "@/components/admin-users-client";

type AdminManagersPageProps = Readonly<{
  searchParams: Promise<{ q?: string | string[] }>;
}>;

export default async function AdminManagersPage({ searchParams }: AdminManagersPageProps) {
  const params = await searchParams;
  const query = Array.isArray(params.q) ? params.q[0] ?? "" : params.q ?? "";
  return <AdminUsersClient initialQuery={query} role="manager" />;
}
