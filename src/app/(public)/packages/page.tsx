import { Suspense } from "react";
import { PackagesBrowser } from "@/components/packages-browser";
import { LoadingSkeletons } from "@/components/ui-kit/loading-skeletons";
import { PageHeader } from "@/components/ui-kit/page-header";

export default function PackagesPage() {
  return (
    <main
      className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-12 sm:px-6 lg:px-8 lg:py-16"
      id="main-content"
    >
      <PageHeader
        title="Catering Services"
        description="Explore real catering packages, compare menus, and find a fit for your gathering."
      />
      <div className="mt-8">
        <Suspense fallback={<LoadingSkeletons variant="card-grid" count={6} />}>
          <PackagesBrowser />
        </Suspense>
      </div>
    </main>
  );
}
