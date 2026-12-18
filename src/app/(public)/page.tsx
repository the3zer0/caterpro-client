import Link from "next/link";
import { ArrowRight, HandPlatter } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function Home() {
  return (
    <main
      className="flex flex-1 items-center px-4 py-16 sm:px-8 sm:py-24 lg:py-28"
      id="main-content"
    >
      <section className="mx-auto grid w-full max-w-[1200px] items-center gap-10 md:grid-cols-[1.1fr_0.9fr] lg:gap-16">
        <div className="max-w-2xl">
          <p className="mb-4 text-sm font-semibold tracking-[0.18em] text-accent uppercase">
            A well-laid table
          </p>
          <h1 className="font-display text-4xl leading-[1.08] font-semibold sm:text-5xl lg:text-6xl">
            Make room for a memorable gathering.
          </h1>
          <p className="mt-6 max-w-[60ch] text-lg text-muted-foreground">
            Discover catering services, compare packages, and keep your event
            details together in one place.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              className={cn(buttonVariants({ variant: "default", size: "lg" }))}
              href="/packages"
            >
              Explore Catering Services
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <Link
              className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
              href="/register"
            >
              Become a Catering Partner
            </Link>
          </div>
        </div>
        <div
          aria-hidden="true"
          className="relative mx-auto flex aspect-[4/3] w-full max-w-xl items-center justify-center overflow-hidden rounded-card border border-border bg-accent-soft/20"
        >
          <div className="absolute inset-5 rounded-card border border-accent/20" />
          <div className="flex size-36 items-center justify-center rounded-full border border-accent/30 bg-card text-accent shadow-sm sm:size-44">
            <HandPlatter className="size-16 sm:size-20" strokeWidth={1.5} />
          </div>
        </div>
      </section>
    </main>
  );
}
