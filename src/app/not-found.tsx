import Link from "next/link";
import { ArrowLeft, ArrowRight, ChefHat, Sparkles } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { BrandLink } from "@/components/brand-link";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <main
      className="relative flex min-h-[calc(100svh-2rem)] flex-1 items-center overflow-hidden bg-background px-4 py-12 sm:px-6 lg:px-8"
      id="main-content"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-32 size-96 rounded-full border border-accent/15 sm:-right-20 sm:-top-48 sm:size-[34rem]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-48 -left-40 size-[28rem] rounded-full border border-primary/10"
      />

      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
        <section className="max-w-2xl">
          <BrandLink />
          <p className="mt-12 inline-flex min-h-11 items-center gap-2 rounded-pill border border-border bg-card px-4 text-xs font-bold tracking-[0.18em] text-accent uppercase">
            <Sparkles aria-hidden="true" className="size-4" />
            A little detour
          </p>
          <p className="mt-8 font-display text-7xl leading-none font-semibold tracking-tight text-accent-soft sm:text-8xl">
            404
          </p>
          <h1 className="mt-5 max-w-xl font-display text-4xl leading-tight font-semibold tracking-tight sm:text-5xl lg:text-6xl">
            This page isn’t on today’s menu.
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-muted-foreground">
            The link may have changed, or this page may have found another
            table. Let’s get you back to the good stuff.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              className={cn(buttonVariants({ variant: "default", size: "lg" }))}
              href="/"
            >
              <ArrowLeft aria-hidden="true" className="size-4" />
              Back to home
            </Link>
            <Link
              className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
              href="/packages"
            >
              Browse catering
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </section>

        <aside
          aria-label="Page not found illustration"
          className="mx-auto flex aspect-square w-full max-w-md items-center justify-center rounded-card border border-on-dark/10 bg-surface-dark p-7 text-on-dark shadow-sm sm:p-10"
        >
          <div className="relative flex size-full items-center justify-center rounded-full border border-on-dark/15">
            <div
              aria-hidden="true"
              className="absolute inset-5 rounded-full border border-accent-soft/25 sm:inset-8"
            />
            <div
              aria-hidden="true"
              className="absolute inset-12 rounded-full border border-on-dark/10 sm:inset-16"
            />
            <div className="relative flex flex-col items-center text-center">
              <span className="flex size-16 items-center justify-center rounded-full bg-on-dark/10 text-accent-soft sm:size-20">
                <ChefHat aria-hidden="true" className="size-8 sm:size-10" />
              </span>
              <p className="mt-5 font-display text-5xl font-semibold tracking-tight text-on-dark sm:text-6xl">
                Oops!
              </p>
              <p className="mt-2 text-sm tracking-[0.16em] text-on-dark-muted uppercase">
                Table not found
              </p>
            </div>
            <Sparkles
              aria-hidden="true"
              className="absolute right-[18%] top-[20%] size-5 text-accent-soft"
            />
            <Sparkles
              aria-hidden="true"
              className="absolute bottom-[20%] left-[17%] size-4 text-accent-soft/70"
            />
          </div>
        </aside>
      </div>
    </main>
  );
}
