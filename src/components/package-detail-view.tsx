"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Check,
  ChevronRight,
  UsersRound,
} from "lucide-react";
import { PublicImage } from "@/components/public-image";
import { Button, buttonVariants } from "@/components/ui/button";
import { PriceTag } from "@/components/ui-kit/price-tag";
import { StatusBadge } from "@/components/ui-kit/status-badge";
import { PackageReviews } from "@/components/package-reviews";
import { BookingRequestDialog } from "@/components/booking-request-dialog";
import { authClient } from "@/lib/auth-client";
import { foodCategories, type PublicPackageDetails } from "@/lib/package-types";
import { cn } from "@/lib/utils";

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function BookingAction({
  item,
  onOpen,
}: Readonly<{
  item: PublicPackageDetails;
  onOpen: () => void;
}>) {
  const authConfigured = Boolean(process.env.NEXT_PUBLIC_APP_URL);
  return authConfigured ? (
    <AuthenticatedBookingAction item={item} onOpen={onOpen} />
  ) : (
    <Link
      className={cn(
        buttonVariants({ variant: "default", size: "lg" }),
        "mt-5 w-full",
      )}
      href={`/login?callbackURL=${encodeURIComponent(
        `/packages/${encodeURIComponent(item.id)}?startBooking=1`,
      )}`}
    >
      <CalendarDays aria-hidden="true" className="size-4" />
      Book This Package
    </Link>
  );
}

function AuthenticatedBookingAction({
  item,
  onOpen,
}: Readonly<{
  item: PublicPackageDetails;
  onOpen: () => void;
}>) {
  const router = useRouter();
  const { data, isPending } = authClient.useSession();
  const user = data?.user;
  const role =
    user && "role" in user ? user.role : undefined;

  useEffect(() => {
    if (isPending || role !== "customer") {
      return;
    }

    const url = new URL(window.location.href);
    if (url.searchParams.get("startBooking") === "1") {
      onOpen();
      url.searchParams.delete("startBooking");
      router.replace(`${url.pathname}${url.search}`, { scroll: false });
    }
  }, [isPending, onOpen, role, router]);

  if (isPending) {
    return (
      <Button className="mt-5 w-full" disabled size="lg">
        Checking your account…
      </Button>
    );
  }

  if (!user) {
    const returnUrl = `/packages/${encodeURIComponent(item.id)}?startBooking=1`;
    return (
      <Link
        className={cn(
          buttonVariants({ variant: "default", size: "lg" }),
          "mt-5 w-full",
        )}
        href={`/login?callbackURL=${encodeURIComponent(returnUrl)}`}
      >
        <CalendarDays aria-hidden="true" className="size-4" />
        Book This Package
      </Link>
    );
  }

  return role === "customer" ? (
    <Button className="mt-5 w-full" onClick={onOpen} size="lg">
      <CalendarDays aria-hidden="true" className="size-4" />
      Book This Package
    </Button>
  ) : (
    <p
      className="mt-5 rounded-control bg-muted px-4 py-3 text-center text-sm text-muted-foreground"
      role="status"
    >
      Booking requests are available to customer accounts.
    </p>
  );
}

export function PackageDetailView({
  item,
}: Readonly<{ item: PublicPackageDetails }>) {
  const [selectedImage, setSelectedImage] = useState(item.images[0] ?? "");
  const [bookingOpen, setBookingOpen] = useState(false);
  const openBooking = useCallback(() => setBookingOpen(true), []);
  const groupedMenu = foodCategories
    .map((category) => ({
      category,
      items: item.menuItems.filter((menuItem) => menuItem.foodCategory === category),
    }))
    .filter((group) => group.items.length > 0);
  return (
    <div>
      <Link
        className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
        href="/packages"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Back to catering services
      </Link>

      <div className="mt-5 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
        <div>
          <PublicImage
            alt={item.name}
            className="aspect-[4/3] rounded-card"
            sizes="(min-width: 1024px) 55vw, 100vw"
            src={selectedImage}
          />
          {item.images.length > 1 ? (
            <div className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-5">
              {item.images.map((image, index) => (
                <button
                  aria-label={`Show package image ${index + 1}`}
                  aria-pressed={selectedImage === image}
                  className={cn(
                    "min-h-16 overflow-hidden rounded-control border-2 focus-visible:outline-none",
                    selectedImage === image
                      ? "border-primary"
                      : "border-transparent",
                  )}
                  key={`${image}-${index}`}
                  onClick={() => setSelectedImage(image)}
                  type="button"
                >
                  <PublicImage
                    alt=""
                    className="aspect-square"
                    sizes="20vw"
                    src={image}
                  />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="flex flex-col">
          {item.category ? (
            <p className="text-sm font-semibold tracking-[0.12em] text-accent uppercase">
              {item.category.name}
            </p>
          ) : null}
          <h1 className="mt-2 font-display text-3xl leading-tight font-semibold sm:text-4xl">
            {item.name}
          </h1>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <StatusBadge
              status={
                item.availability === "available" ? "Available" : "Unavailable"
              }
            />
            <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
              <UsersRound aria-hidden="true" className="size-4" />
              Minimum {item.minGuests} guests
            </span>
          </div>
          <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
            {item.description}
          </p>

          <div className="mt-6 rounded-card border border-border bg-card p-5">
            <p className="text-sm text-muted-foreground">Package price</p>
            <PriceTag
              amount={item.pricePerPerson}
              className="mt-1 block text-2xl"
              perPerson
            />
            <p className="mt-2 text-sm text-muted-foreground">
              Final booking total is confirmed using the selected guest count.
            </p>
            {item.availability === "available" ? (
              <BookingAction item={item} onOpen={openBooking} />
            ) : (
              <span className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-control bg-muted px-5 font-medium text-muted-foreground">
                Currently unavailable
              </span>
            )}
          </div>

          {item.manager ? (
            <section className="mt-6 flex items-start gap-4 rounded-card border border-border bg-card p-5">
              <PublicImage
                alt=""
                className="size-14 shrink-0 rounded-full"
                src={item.manager.image}
                fallback={
                  <span
                    aria-label={item.manager.name || "Catering partner"}
                    className="flex size-full items-center justify-center rounded-full bg-accent-soft/30 font-semibold text-accent"
                    role="img"
                  >
                    {initials(item.manager.name) || "CP"}
                  </span>
                }
              />
              <div>
                <p className="text-sm text-muted-foreground">
                  Catering partner
                </p>
                <h2 className="font-display text-lg font-semibold">
                  {item.manager.name || "Catering partner"}
                </h2>
                {item.manager.description ? (
                  <p className="mt-1 text-sm text-muted-foreground">
                    {item.manager.description}
                  </p>
                ) : null}
              </div>
            </section>
          ) : null}
        </div>
      </div>

      <section className="mt-14">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold tracking-[0.12em] text-accent uppercase">
              What’s on the menu
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold">
              Menu details
            </h2>
          </div>
          <ChevronRight
            aria-hidden="true"
            className="mb-1 hidden size-6 text-accent sm:block"
          />
        </div>
        {groupedMenu.length ? (
          <div className="mt-6 space-y-8">
            {groupedMenu.map(({ category, items }) => (
              <section key={category}>
                <h3 className="font-display text-xl font-semibold">
                  {category}
                </h3>
                <div className="mt-4 grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((menuItem) => (
                    <article
                      className="flex h-full overflow-hidden rounded-card border border-border bg-card"
                      key={menuItem.id}
                    >
                      {menuItem.image ? (
                        <PublicImage
                          alt=""
                          className="aspect-square w-24 shrink-0 sm:w-32"
                          sizes="128px"
                          src={menuItem.image}
                        />
                      ) : null}
                      <div className="flex flex-1 flex-col p-4">
                        <h4 className="font-semibold">{menuItem.name}</h4>
                        {menuItem.description ? (
                          <p className="mt-1 text-sm text-muted-foreground">
                            {menuItem.description}
                          </p>
                        ) : null}
                        <span className="mt-auto inline-flex items-center gap-1 pt-3 text-xs font-medium text-success">
                          <Check aria-hidden="true" className="size-4" />
                          Included in menu
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <p className="mt-6 rounded-card border border-dashed border-border-strong px-6 py-10 text-center text-muted-foreground">
            Menu items have not been added to this package yet.
          </p>
        )}
      </section>

      {item.extraInfo ? (
        <section className="mt-12 rounded-card bg-accent-soft/15 p-6 sm:p-8">
          <h2 className="font-display text-2xl font-semibold">
            Additional details
          </h2>
          <p className="mt-3 whitespace-pre-line text-muted-foreground">
            {item.extraInfo}
          </p>
        </section>
      ) : null}
      <PackageReviews packageId={item.id} />
      <BookingRequestDialog
        item={item}
        onOpenChange={setBookingOpen}
        open={bookingOpen}
      />
    </div>
  );
}
