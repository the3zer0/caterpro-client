import Link from "next/link";
import { ArrowRight, UsersRound } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { MotionCard } from "@/components/ui-kit/motion-primitives";
import { PriceTag } from "@/components/ui-kit/price-tag";
import { PublicImage } from "@/components/public-image";
import { cn } from "@/lib/utils";
import type { PublicPackage } from "@/lib/package-types";

export function PackageCard({
  item,
}: Readonly<{ item: PublicPackage }>) {
  return (
    <MotionCard className="flex h-full flex-col overflow-hidden rounded-card border border-border bg-card">
      <Link
        aria-label={`View ${item.name}`}
        className="group block overflow-hidden focus-visible:outline-none"
        href={`/packages/${encodeURIComponent(item.id)}`}
      >
        <PublicImage
          alt={item.name}
          className="aspect-[4/3] transition-transform duration-300 group-hover:scale-[1.02]"
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          src={item.images[0]}
        />
      </Link>
      <div className="flex flex-1 flex-col p-5">
        {item.categoryName ? (
          <p className="mb-2 text-xs font-semibold tracking-[0.12em] text-accent uppercase">
            {item.categoryName}
          </p>
        ) : null}
        <h3 className="font-display text-xl leading-snug font-semibold">
          {item.name}
        </h3>
        <p className="mt-2 line-clamp-2 min-h-12 text-sm text-muted-foreground">
          {item.description}
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <PriceTag amount={item.pricePerPerson} perPerson />
          <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
            <UsersRound aria-hidden="true" className="size-4" />
            {item.minGuests}+ guests
          </span>
        </div>
        <Link
          className={cn(
            buttonVariants({ variant: "outline" }),
            "mt-5 w-full justify-between",
          )}
          href={`/packages/${encodeURIComponent(item.id)}`}
        >
          View Details
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
    </MotionCard>
  );
}
