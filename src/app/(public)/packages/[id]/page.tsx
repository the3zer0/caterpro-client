import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PackageDetailView } from "@/components/package-detail-view";
import { getPublicPackage } from "@/lib/public-package-data";

type PackagePageProps = Readonly<{
  params: Promise<{ id: string }>;
}>;

export async function generateMetadata({
  params,
}: PackagePageProps): Promise<Metadata> {
  const { id } = await params;
  const item = await getPublicPackage(id);

  if (!item) {
    return { title: "Catering package not found" };
  }

  return {
    title: `${item.name} | CaterPro`,
    description: item.description.slice(0, 160),
    openGraph: {
      title: `${item.name} | CaterPro`,
      description: item.description.slice(0, 160),
      images: item.images[0] ? [item.images[0]] : undefined,
    },
  };
}

export default async function PackagePage({ params }: PackagePageProps) {
  const { id } = await params;
  const item = await getPublicPackage(id);

  if (!item) {
    notFound();
  }

  return (
    <main
      className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-10 sm:px-6 lg:px-8 lg:py-14"
      id="main-content"
    >
      <PackageDetailView item={item} />
    </main>
  );
}
