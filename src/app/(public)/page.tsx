import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  Leaf,
  Sparkles,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { HomeDataSections, HowItWorks } from "@/components/home-data-sections";
import { PublicImage } from "@/components/public-image";
import { cn } from "@/lib/utils";

export default function Home() {
  return (
    <main className="flex-1" id="main-content">
      <section className="mx-auto grid w-full max-w-[1200px] items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 md:grid-cols-[0.95fr_1.05fr] lg:gap-16 lg:px-8 lg:py-20">
        <div className="max-w-2xl">
          <p className="mb-4 inline-flex items-center gap-2 text-sm font-semibold tracking-[0.16em] text-accent uppercase">
            <Sparkles aria-hidden="true" className="size-4" />
            Made for gathering
          </p>
          <h1 className="font-display text-4xl leading-[1.08] font-semibold sm:text-5xl lg:text-6xl">
            Good food makes room for a little more together.
          </h1>
          <p className="mt-6 max-w-[58ch] text-lg text-muted-foreground">
            Find catering services for the moments you want to make memorable.
            Compare real menus and clear per-person pricing, all in one place.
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
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-2">
              <Leaf aria-hidden="true" className="size-4 text-success" />
              Menus made by local partners
            </span>
            <span className="inline-flex items-center gap-2">
              <ArrowDownRight aria-hidden="true" className="size-4 text-accent" />
              Pricing per person
            </span>
          </div>
        </div>
        <div className="relative mx-auto aspect-[4/3] w-full max-w-xl overflow-hidden rounded-card border border-border bg-muted">
          <PublicImage
            alt="A thoughtfully arranged table ready for a shared meal"
            className="absolute inset-0"
            sizes="(min-width: 768px) 50vw, 100vw"
            src="https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1400&q=85"
          />
          <div className="absolute inset-x-4 bottom-4 rounded-control border border-on-dark/20 bg-surface-dark/90 p-4 text-on-dark backdrop-blur sm:inset-x-6 sm:bottom-6 sm:p-5">
            <p className="font-display text-lg font-semibold sm:text-xl">
              Your next gathering starts here.
            </p>
            <p className="mt-1 text-sm text-on-dark-muted">
              Explore packages, menus, and the people behind them.
            </p>
          </div>
        </div>
      </section>

      <HowItWorks />
      <HomeDataSections />
    </main>
  );
}
