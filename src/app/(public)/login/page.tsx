import { PageHeader } from "@/components/ui-kit/page-header";

export default function LoginPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6 lg:py-16" id="main-content">
      <PageHeader
        title="Welcome back"
        description="Sign-in will be available when authentication is configured."
      />
    </main>
  );
}
