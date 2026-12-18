import { PageHeader } from "@/components/ui-kit/page-header";

export default function AboutPage() {
  return (
    <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-12 sm:px-6 lg:px-8 lg:py-16" id="main-content">
      <PageHeader
        title="About CaterPro"
        description="A simpler way to plan catering for the moments that bring people together."
      />
      <p className="mt-8 max-w-3xl text-lg leading-relaxed text-muted-foreground">
        CaterPro connects customers with catering businesses through clear
        package details, organized event requests, and booking progress in one
        place.
      </p>
    </main>
  );
}
