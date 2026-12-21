import Link from "next/link";
import { ArrowRight, HeartHandshake, Salad, UtensilsCrossed } from "lucide-react";
import { PublicImage } from "@/components/public-image";
import { buttonVariants } from "@/components/ui/button";
import { PageHeader } from "@/components/ui-kit/page-header";
import { cn } from "@/lib/utils";

const principles = [
  {
    icon: UtensilsCrossed,
    title: "Clarity before commitment",
    description:
      "Package details, menus, guest minimums, and per-person pricing are easy to review.",
  },
  {
    icon: HeartHandshake,
    title: "Built around partnership",
    description:
      "Customers discover catering businesses, while partners manage their own service listings.",
  },
  {
    icon: Salad,
    title: "Room for every gathering",
    description:
      "From a small family table to a larger celebration, explore options that suit your plans.",
  },
];

export default function AboutPage() {
  return (
    <main
      className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-12 sm:px-6 lg:px-8 lg:py-16"
      id="main-content"
    >
      <PageHeader
        title="About CaterPro"
        description="A simpler way to plan catering for the moments that bring people together."
      />
      <section className="mt-10 grid items-center gap-8 md:grid-cols-2 lg:gap-12">
        <div>
          <p className="text-lg leading-relaxed text-muted-foreground">
            CaterPro connects customers with catering businesses through clear
            package details, organized menus, and event planning tools. We want
            it to feel easier to explore choices and find the right table for
            your occasion.
          </p>
          <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
            Catering partners can present their services and keep package
            information up to date, while customers can compare what matters
            before deciding what suits their gathering.
          </p>
          <Link
            className={cn(buttonVariants({ variant: "default" }), "mt-7")}
            href="/packages"
          >
            Explore Catering Services
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
        <PublicImage
          alt="A shared meal prepared for a gathering"
          className="aspect-[4/3] rounded-card"
          sizes="(min-width: 768px) 50vw, 100vw"
          src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=85"
        />
      </section>
      <section className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-3">
        {principles.map(({ icon: Icon, title, description }) => (
          <article
            className="rounded-card border border-border bg-card p-6"
            key={title}
          >
            <span className="inline-flex size-12 items-center justify-center rounded-full bg-accent-soft/30 text-accent">
              <Icon aria-hidden="true" className="size-6" />
            </span>
            <h2 className="mt-5 font-display text-xl font-semibold">{title}</h2>
            <p className="mt-2 text-muted-foreground">{description}</p>
          </article>
        ))}
      </section>
    </main>
  );
}
