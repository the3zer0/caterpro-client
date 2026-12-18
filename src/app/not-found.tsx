import { CircleHelp } from "lucide-react";
import { BackToHome } from "@/components/back-to-home";

export default function NotFound() {
  return (
    <main
      className="flex min-h-[70vh] flex-1 flex-col items-center justify-center px-4 py-16 text-center"
      id="main-content"
    >
      <CircleHelp aria-hidden="true" className="size-12 text-accent" />
      <p className="mt-5 text-sm font-semibold tracking-[0.15em] text-accent uppercase">
        404
      </p>
      <h1 className="mt-2 font-display text-4xl font-semibold">
        Page not found
      </h1>
      <p className="mt-3 max-w-lg text-muted-foreground">
        The page you’re looking for may have moved or is no longer available.
      </p>
      <BackToHome />
    </main>
  );
}
