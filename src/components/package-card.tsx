import Link from "next/link";
import { ArrowRight, UsersRound, UtensilsCrossed } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { MotionCard } from "@/components/ui-kit/motion-primitives";
import { PriceTag } from "@/components/ui-kit/price-tag";
import { PublicImage } from "@/components/public-image";
import { cn } from "@/lib/utils";
import type { PublicPackage } from "@/lib/package-types";

export function PackageCard({
  item,
}: Readonly<{ item: PublicPackage }>) {
  const dishCount = item.menuItems.length;

  return (
    <MotionCard className="group relative flex h-full flex-col overflow-hidden rounded-card border border-border bg-card shadow-sm">
      <div className="relative overflow-hidden">
        <PublicImage
          alt={item.name}
          className="aspect-[4/3] transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.03]"
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          src={item.images[0]}
        />
        {item.categoryName ? (
          <p className="absolute bottom-3 left-3 max-w-[calc(100%-1.5rem)] truncate rounded-pill bg-card px-3 py-1 text-xs font-semibold text-foreground shadow-sm">
            {item.categoryName}
          </p>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-xl leading-snug font-semibold text-balance">
          {item.name}
        </h3>
        {/* No min-height here: it would expose part of the clamped third line. */}
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {item.description}
        </p>
        <div className="mt-auto pt-5">
          <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <UsersRound aria-hidden="true" className="size-4 text-accent" />
              {item.minGuests}+ guests
            </span>
            {dishCount ? (
              <span className="inline-flex items-center gap-1.5">
                <UtensilsCrossed
                  aria-hidden="true"
                  className="size-4 text-accent"
                />
                {dishCount} {dishCount === 1 ? "dish" : "dishes"}
              </span>
            ) : null}
          </div>
          <p className="mt-4 flex flex-wrap items-baseline gap-x-1.5 border-t border-border pt-4">
            <PriceTag
              amount={item.pricePerPerson}
              className="text-xl font-bold text-foreground"
            />
            <span className="text-sm text-muted-foreground">/ person</span>
          </p>
          {/*
            The link's ::after covers the card, so the whole card is one target.
            translate-none keeps the button's press effect from shrinking it.
          */}
          <Link
            aria-label={`View Details: ${item.name}`}
            className={cn(
              buttonVariants({ variant: "outline" }),
              "mt-4 w-full justify-between after:absolute after:inset-0 after:content-[''] hover:border-primary hover:bg-primary hover:text-primary-foreground active:not-aria-[haspopup]:translate-none",
            )}
            href={`/packages/${encodeURIComponent(item.id)}`}
          >
            View Details
            <ArrowRight
              aria-hidden="true"
              className="size-4 transition-transform motion-safe:group-hover:translate-x-1"
            />
          </Link>
        </div>
      </div>
    </MotionCard>
  );
}
