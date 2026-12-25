import { Suspense } from "react";
import { PackagesBrowser } from "@/components/packages-browser";
import { LoadingSkeletons } from "@/components/ui-kit/loading-skeletons";
import { PageHeader } from "@/components/ui-kit/page-header";

export default function CustomerPackagesPage() {
  return (
    <div className="space-y-7">
      <PageHeader
        description="Search, filter, and compare catering packages, then open one to request a booking."
        title="Explore packages"
      />
      <Suspense fallback={<LoadingSkeletons count={6} variant="card-grid" />}>
        <PackagesBrowser />
      </Suspense>
    </div>
  );
}
