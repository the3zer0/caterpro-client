import { PageHeader } from "@/components/ui-kit/page-header";

export default function PackagesPage() {
  return (
    <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-12 sm:px-6 lg:px-8 lg:py-16" id="main-content">
      <PageHeader
        title="Catering Services"
        description="Explore catering packages for your next gathering."
      />
      <p className="mt-8 max-w-2xl text-muted-foreground">
        Package listings will appear here when the service catalog is connected.
      </p>
    </main>
  );
}
