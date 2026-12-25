"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  ArrowRight,
  CalendarDays,
  Check,
  ChefHat,
  HeartHandshake,
  MapPin,
  UtensilsCrossed,
} from "lucide-react";
import { PackageCard } from "@/components/package-card";
import { StarRating } from "@/components/star-rating";
import { PublicImage } from "@/components/public-image";
import { buttonVariants } from "@/components/ui/button";
import {
  HoverLift,
  MotionCard,
  RevealSection,
} from "@/components/ui-kit/motion-primitives";
import { CardGridSkeleton } from "@/components/ui-kit/loading-skeletons";
import { EmptyState } from "@/components/ui-kit/empty-state";
import { ErrorState } from "@/components/ui-kit/error-state";
import { SectionHeading } from "@/components/ui-kit/section-heading";
import { apiFetch } from "@/lib/api";
import {
  cateringCategorySchema,
  featuredReviewSchema,
  publicPackageSchema,
  type CateringCategory,
  type FeaturedReview,
  type PublicPackage,
} from "@/lib/package-types";
import { parseApiEnvelope } from "@/lib/public-api";
import { cn } from "@/lib/utils";
import { z } from "zod";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const publicPackageArraySchema = z.array(publicPackageSchema);
const categoryArraySchema = z.array(cateringCategorySchema);
const reviewArraySchema = z.array(featuredReviewSchema);

type Resource<T> = Readonly<{
  data: T | null;
  loading: boolean;
  error: string | null;
}>;

function usePublicResource<T>(
  path: string,
  schema: z.ZodType<T>,
): [Resource<T>, () => void] {
  const [resource, setResource] = useState<{
    data: T | null;
    error: string | null;
    completedAttempt: number;
  }>({ data: null, error: null, completedAttempt: -1 });
  const [attempt, setAttempt] = useState(0);

  const retry = useCallback(() => setAttempt((value) => value + 1), []);

  useEffect(() => {
    const controller = new AbortController();

    void apiFetch<unknown>(path, { signal: controller.signal })
      .then((payload) => parseApiEnvelope(payload, schema))
      .then((data) =>
        setResource({ data, error: null, completedAttempt: attempt }),
      )
      .catch((error: unknown) => {
        if (controller.signal.aborted) {
          return;
        }
        setResource({
          data: null,
          completedAttempt: attempt,
          error:
            error instanceof Error
              ? error.message
              : "Unable to load this information.",
        });
      });

    return () => controller.abort();
  }, [attempt, path, schema]);

  return [
    { ...resource, loading: resource.completedAttempt !== attempt },
    retry,
  ];
}

function CategoryCard({ category }: Readonly<{ category: CateringCategory }>) {
  return (
    <HoverLift className="h-full transition-shadow hover:shadow-md">
      <Link
        className="group flex min-h-32 h-full items-center gap-4 rounded-card border border-border bg-card p-4 transition-colors hover:border-accent/50 hover:bg-accent-soft/10"
        href={`/packages?category=${encodeURIComponent(category.slug)}`}
      >
        <PublicImage
          alt=""
          className="size-20 shrink-0 rounded-control"
          fallback={
            <span className="flex size-full items-center justify-center bg-accent-soft/25 text-accent">
              <UtensilsCrossed aria-hidden="true" className="size-7" />
            </span>
          }
          src={category.image}
        />
        <span className="min-w-0">
          <span className="block font-display text-lg font-semibold">
            {category.name}
          </span>
          <span className="mt-1 block line-clamp-2 text-sm text-muted-foreground">
            {category.description || "Explore packages in this category."}
          </span>
        </span>
      </Link>
    </HoverLift>
  );
}

function FeatureList({
  title,
  description,
  items,
}: Readonly<{
  title: string;
  description: string;
  items: ReadonlyArray<string>;
}>) {
  return (
    <MotionCard className="rounded-card border border-border bg-card p-6 sm:p-8">
      <h3 className="font-display text-2xl font-semibold">{title}</h3>
      <p className="mt-3 text-muted-foreground">{description}</p>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {items.map((item) => (
          <li className="flex items-start gap-3" key={item}>
            <Check
              aria-hidden="true"
              className="mt-0.5 size-5 shrink-0 text-success"
            />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </MotionCard>
  );
}

function ReviewCard({ review }: Readonly<{ review: FeaturedReview }>) {
  return (
    <HoverLift className="h-full transition-shadow hover:shadow-md">
      <figure className="flex h-full flex-col rounded-card border border-border bg-card p-6">
        <StarRating rating={review.rating} />
        <blockquote className="mt-4 flex-1 text-base leading-relaxed">
          “{review.comment}”
        </blockquote>
        <figcaption className="mt-5 flex items-center gap-3">
        <PublicImage
          alt=""
          className="size-11 shrink-0 rounded-full"
          fallback={
            <span className="flex size-full items-center justify-center bg-accent-soft/30 font-semibold text-accent">
              {review.name.charAt(0).toUpperCase()}
            </span>
          }
          src={review.image}
        />
        <span className="font-semibold">{review.name}</span>
        </figcaption>
      </figure>
    </HoverLift>
  );
}

export function HomeDataSections() {
  const [packages, retryPackages] = usePublicResource(
    "/api/packages/featured?limit=3",
    publicPackageArraySchema,
  );
  const [categories, retryCategories] = usePublicResource(
    "/api/categories",
    categoryArraySchema,
  );
  const [reviews, retryReviews] = usePublicResource(
    "/api/reviews/featured",
    reviewArraySchema,
  );

  return (
    <>
      <RevealSection className="relative overflow-hidden bg-[#f7eddf]" id="featured-catering">
        <div className="relative mx-auto w-full max-w-[1200px] px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <div className="flex flex-col gap-7 border-b border-[#d8c4aa] pb-7 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-[0.22em] text-[#8f6a0e] uppercase">From the CaterPro table</p>
            <h2 className="mt-3 font-display text-4xl leading-tight tracking-[-0.04em] text-[#2b1710] sm:text-5xl">Good things, <em className="text-[#a33b2d]">served here.</em></h2>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-[#6b5b53]">Meet the menus and local kitchens ready to make your next gathering feel like yours.</p>
          </div>
          <Link className={cn(buttonVariants({ variant: "outline" }), "w-fit rounded-full border-[#ad9a87] px-5")} href="/packages">
            Browse all services <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
        <div className="mt-8">
          {packages.loading ? (
            <CardGridSkeleton count={3} />
          ) : packages.error ? (
            <ErrorState
              description={packages.error}
              onRetry={retryPackages}
            />
          ) : packages.data?.length ? (
            <div className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {packages.data.map((item: PublicPackage) => (
                <PackageCard item={item} key={item.id} />
              ))}
            </div>
          ) : (
            <EmptyState
              action={{ label: "Browse services", href: "/packages" }}
              description="There are no published catering packages to feature yet. Check back as our partners add their menus."
              title="No featured packages yet"
              icon={UtensilsCrossed}
            />
          )}
        </div>
        </div>
      </RevealSection>

      <RevealSection className="bg-card/50">
        <div className="mx-auto w-full max-w-[1200px] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <SectionHeading
            action={
              <Link
                className={cn(buttonVariants({ variant: "outline" }))}
                href="/packages"
              >
                Explore categories
              </Link>
            }
            description="Find a starting point for the kind of gathering you have in mind."
            eyebrow="Find your fit"
            title="Popular categories"
          />
          <div className="mt-8">
            {categories.loading ? (
              <div
                aria-label="Loading categories"
                className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
                role="status"
              >
                {Array.from({ length: 3 }, (_, index) => (
                  <div
                    className="h-32 animate-pulse rounded-card bg-muted motion-reduce:animate-none"
                    key={index}
                  />
                ))}
                <span className="sr-only">Loading categories</span>
              </div>
            ) : categories.error ? (
              <ErrorState
                description={categories.error}
                onRetry={retryCategories}
              />
            ) : categories.data?.length ? (
              <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {categories.data.slice(0, 6).map((category) => (
                  <CategoryCard category={category} key={category.id} />
                ))}
              </div>
            ) : (
              <p className="rounded-card border border-dashed border-border-strong bg-card px-6 py-10 text-center text-muted-foreground">
                Categories will appear here as soon as they are added to the
                catalog.
              </p>
            )}
          </div>
        </div>
      </RevealSection>

      <RevealSection className="mx-auto grid w-full max-w-[1200px] gap-8 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-20">
        <FeatureList
          description="CaterPro keeps the planning process clear from the first browse to the event day."
          items={[
            "Compare menus and per-person prices",
            "See minimum guest requirements up front",
            "Keep package details easy to revisit",
            "Connect with catering businesses",
            "Plan with a clear view of your choices",
          ]}
          title="Why choose CaterPro"
        />
        <MotionCard className="rounded-card bg-surface-dark p-6 text-on-dark sm:p-8">
          <span className="inline-flex size-12 items-center justify-center rounded-full bg-on-dark/10 text-accent-soft">
            <HeartHandshake aria-hidden="true" className="size-6" />
          </span>
          <h3 className="mt-5 font-display text-2xl font-semibold">
            A better way to share your craft
          </h3>
          <p className="mt-3 text-on-dark-muted">
            Bring your catering business online, show customers what you do
            best, and manage your packages from one workspace.
          </p>
          <Link
            className={cn(
              buttonVariants({ variant: "secondary" }),
              "mt-6 bg-on-dark text-surface-dark hover:bg-on-dark/90",
            )}
            href="/contact?topic=partner"
          >
            Become a Catering Partner
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </MotionCard>
      </RevealSection>

        <RevealSection className="bg-card/50">
          <div className="mx-auto w-full max-w-[1200px] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
            <SectionHeading
              description="Feedback shared by customers after their events."
              eyebrow="Customer stories"
              title="From our community"
            />
            <div className="mt-8">
              {reviews.loading ? (
                <CardGridSkeleton count={3} />
              ) : reviews.error ? (
                <ErrorState description={reviews.error} onRetry={retryReviews} />
              ) : reviews.data?.length ? (
                <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {reviews.data.map((review) => (
                    <ReviewCard key={review.id} review={review} />
                  ))}
                </div>
              ) : (
                <p className="rounded-card border border-dashed border-border-strong bg-card px-6 py-10 text-center text-muted-foreground">
                  Reviews appear here after customers complete an event. Book
                  your first gathering and be the one to start.
                </p>
              )}
            </div>
          </div>
        </RevealSection>
    </>
  );
}

export function HowItWorks() {
  const stepsRoot = useRef<HTMLDivElement>(null);
  const steps = [
    {
      icon: MapPin,
      title: "Explore",
      description: "Browse real catering packages and compare menus.",
    },
    {
      icon: CalendarDays,
      title: "Choose",
      description: "Review guest minimums and per-person pricing.",
    },
    {
      icon: ChefHat,
      title: "Connect",
      description: "Continue with the package that fits your gathering.",
    },
    {
      icon: HeartHandshake,
      title: "Celebrate",
      description: "Keep event planning details moving in one place.",
    },
  ];

  useGSAP(
    () => {
      const root = stepsRoot.current;
      if (!root) return;

      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const stepElements = gsap.utils.toArray<HTMLElement>(
          ".how-works-step",
          root,
        );
        if (stepElements.length === 0) return;

        gsap.set(stepElements, { autoAlpha: 0, y: 16 });
        gsap
          .timeline({
            scrollTrigger: {
              trigger: root,
              start: "top 80%",
              once: true,
            },
          })
          .to(
            stepElements,
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.4,
              stagger: 0.08,
              ease: "power2.out",
            },
            0,
          );
      });

      return () => media.revert();
    },
    { scope: stepsRoot, dependencies: [] },
  );

  return (
    <RevealSection className="relative overflow-hidden bg-[#2b1710] text-[#fff8f0]">
      <div
        className="relative mx-auto w-full max-w-[1200px] px-4 py-20 sm:px-6 lg:px-8 lg:py-24"
        ref={stepsRoot}
      >
        <div className="max-w-2xl">
          <p className="text-xs font-bold tracking-[0.22em] text-[#e9c46a] uppercase">A little less planning, a lot more gathering</p>
          <h2 className="mt-3 font-display text-4xl leading-tight tracking-[-0.04em] sm:text-5xl">How CaterPro <em className="text-[#e9c46a]">works.</em></h2>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-[#c9b8ac]">From your first menu browse to the last plate, keep every important detail in one place.</p>
        </div>
        <div className="relative mt-8">
          <ol className="relative grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(({ icon: Icon, title, description }, index) => (
            <li
              className="how-works-step rounded-[22px] border border-white/15 bg-white/[0.045] p-5 transition-colors hover:bg-white/[0.085] sm:p-6"
              key={title}
            >
              <span className="relative z-20 inline-flex size-11 items-center justify-center rounded-full border border-[#e9c46a]/60 bg-[#2b1710] text-[#e9c46a]">
                <Icon aria-hidden="true" className="size-5" />
              </span>
              <p className="mt-4 text-xs font-bold tracking-[0.16em] text-[#e9c46a] uppercase">
                0{index + 1} / Your plan
              </p>
              <h3 className="mt-1 font-display text-2xl font-semibold text-[#fff8f0]">
                {title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#c9b8ac]">
                {description}
              </p>
            </li>
          ))}
          </ol>
        </div>
        <div className="mt-8 flex justify-center">
          <Link
            className={cn(buttonVariants({ variant: "default" }), "rounded-full px-6")}
            href="/packages"
          >
            Start exploring
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </div>
    </RevealSection>
  );
}
