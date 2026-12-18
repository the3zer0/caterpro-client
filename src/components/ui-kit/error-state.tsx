import Link from "next/link";
import { AlertCircle, RotateCcw } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function ErrorState({
  title = "We couldn’t load this information",
  description = "Please try again. If the problem continues, return to the home page.",
  onRetry,
  retrying = false,
  className,
}: Readonly<{
  title?: string;
  description?: string;
  onRetry: () => void;
  retrying?: boolean;
  className?: string;
}>) {
  return (
    <section
      className={cn(
        "flex flex-col items-center rounded-card border border-border bg-card px-6 py-12 text-center",
        className,
      )}
      role="alert"
    >
      <span className="mb-5 flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <AlertCircle aria-hidden="true" className="size-7" />
      </span>
      <h2 className="font-display text-2xl font-semibold">{title}</h2>
      <p className="mt-2 max-w-xl text-base text-muted-foreground">
        {description}
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button disabled={retrying} onClick={onRetry} variant="outline">
          <RotateCcw
            aria-hidden="true"
            className={cn("size-4", retrying && "animate-spin")}
          />
          {retrying ? "Retrying…" : "Retry"}
        </Button>
        <Link
          href="/"
          className={cn(buttonVariants({ variant: "ghost" }))}
        >
          Go home
        </Link>
      </div>
    </section>
  );
}
