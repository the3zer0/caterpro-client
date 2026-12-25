"use client";

import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";
import { BackToHome } from "@/components/back-to-home";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: Readonly<{
  error: Error & { digest?: string };
  reset: () => void;
}>) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main
      className="flex min-h-[70vh] flex-1 flex-col items-center justify-center px-4 py-16 text-center"
      id="main-content"
    >
      <AlertTriangle aria-hidden="true" className="size-12 text-destructive" />
      <h1 className="mt-5 font-display text-3xl font-semibold text-balance sm:text-4xl">
        Something went wrong
      </h1>
      <p className="mt-3 max-w-lg text-muted-foreground">
        We couldn’t complete that request. Please try again or return home.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button onClick={reset}>
          Try again
        </Button>
        <BackToHome />
      </div>
    </main>
  );
}
