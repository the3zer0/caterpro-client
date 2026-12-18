import { PageHeader } from "@/components/ui-kit/page-header";

export default function RegisterPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6 lg:py-16" id="main-content">
      <PageHeader
        title="Create your account"
        description="Registration will be available when authentication is configured."
      />
    </main>
  );
}
