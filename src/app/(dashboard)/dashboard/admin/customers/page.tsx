import { AdminUsersClient } from "@/components/admin-users-client";

type AdminCustomersPageProps = Readonly<{
  searchParams: Promise<{ q?: string | string[] }>;
}>;

export default async function AdminCustomersPage({ searchParams }: AdminCustomersPageProps) {
  const params = await searchParams;
  const query = Array.isArray(params.q) ? params.q[0] ?? "" : params.q ?? "";
  return <AdminUsersClient initialQuery={query} role="customer" />;
}
