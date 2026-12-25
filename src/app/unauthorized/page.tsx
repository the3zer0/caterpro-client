import { ShieldAlert } from "lucide-react";
import { BackToHome } from "@/components/back-to-home";

export default function UnauthorizedPage() {
  return (
    <main
      className="flex min-h-[70vh] flex-1 flex-col items-center justify-center px-4 py-16 text-center"
      id="main-content"
    >
      <ShieldAlert aria-hidden="true" className="size-12 text-destructive" />
      <h1 className="mt-5 font-display text-4xl font-semibold">
        Access not authorized
      </h1>
      <p className="mt-3 max-w-lg text-muted-foreground">
        You don’t have permission to view this page. Contact an administrator
        if you think this is a mistake.
      </p>
      <BackToHome className="mt-6" />
    </main>
  );
}
