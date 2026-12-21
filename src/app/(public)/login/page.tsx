import { AuthForm } from "@/components/auth-form";
import { PageHeader } from "@/components/ui-kit/page-header";
import { redirectSignedInUser } from "@/lib/server-auth";

type LoginPageProps = Readonly<{
  searchParams?: Promise<{ callbackURL?: string | string[] }>;
}>;

export default async function LoginPage({ searchParams }: LoginPageProps) {
  await redirectSignedInUser();
  const params = await searchParams;
  const callbackURL = Array.isArray(params?.callbackURL)
    ? params.callbackURL[0]
    : params?.callbackURL;

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6 lg:py-16" id="main-content">
      <PageHeader
        title="Welcome back"
        description="Sign in to continue planning your next gathering."
      />
      <div className="mx-auto mt-8 max-w-md rounded-card border border-border bg-card p-6 sm:p-8">
        <AuthForm callbackURL={callbackURL} mode="login" />
      </div>
    </main>
  );
}
