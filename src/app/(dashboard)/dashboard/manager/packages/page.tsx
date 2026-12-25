import { ManagerPackagesClient } from "./manager-packages-client";

type ManagerPackagesPageProps = Readonly<{
  searchParams: Promise<{ q?: string | string[] }>;
}>;

export default async function ManagerPackagesPage({ searchParams }: ManagerPackagesPageProps) {
  const params = await searchParams;
  const query = Array.isArray(params.q) ? params.q[0] ?? "" : params.q ?? "";
  return <ManagerPackagesClient initialSearch={query} key={query} />;
}
