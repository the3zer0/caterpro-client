import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";
import { AuthSetupNotice } from "@/components/auth-setup-notice";
import { PageHeader } from "@/components/ui-kit/page-header";
import {
  getAppSetupIssues,
  redirectSignedInUser,
} from "@/lib/server-auth";

type LoginPageProps = Readonly<{
  searchParams?: Promise<{ callbackURL?: string | string[] }>;
}>;

function LoginFallback() {
  return (
    <main
      aria-busy="true"
      className="flex min-h-[60vh] flex-1 items-center justify-center px-4 py-12"
      id="main-content"
      role="status"
    >
      Checking your sign-in session…
    </main>
  );
}

export default function LoginPage(props: LoginPageProps) {
  return (
    <Suspense fallback={<LoginFallback />}>
      <LoginContent {...props} />
    </Suspense>
  );
}

async function LoginContent({ searchParams }: LoginPageProps) {
  await redirectSignedInUser();
  const setupIssues = getAppSetupIssues();
  const params = await searchParams;
  const callbackURL = Array.isArray(params?.callbackURL)
    ? params.callbackURL[0]
    : params?.callbackURL;

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6 lg:py-16" id="main-content">
      <PageHeader
        title={
          setupIssues.length ? "Sign-in setup is incomplete" : "Welcome back"
        }
        description={
          setupIssues.length
            ? "Configure the app environment before signing in."
            : "Sign in to continue planning your next gathering."
        }
      />
      <div className="mx-auto mt-8 max-w-md rounded-card border border-border bg-card p-6 sm:p-8">
        {setupIssues.length ? (
          <AuthSetupNotice issues={setupIssues} />
        ) : (
          <AuthForm callbackURL={callbackURL} mode="login" />
        )}
      </div>
    </main>
  );
}
