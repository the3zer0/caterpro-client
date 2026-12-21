import Link from "next/link";
import { ArrowRight, HeartHandshake, Salad, UtensilsCrossed } from "lucide-react";
import { PublicImage } from "@/components/public-image";
import { buttonVariants } from "@/components/ui/button";
import { RevealSection, MotionCard } from "@/components/ui-kit/motion-primitives";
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
      <RevealSection className="relative mt-4 overflow-hidden rounded-[28px] bg-[#2b1710] p-6 text-[#fff8f0] sm:p-10 lg:p-14">
        <div className="relative grid items-center gap-9 md:grid-cols-[0.9fr_1.1fr] lg:gap-14">
        <div>
          <p className="text-xs font-bold tracking-[0.22em] text-[#e9c46a] uppercase">A warmer way to plan</p>
          <h1 className="mt-4 font-display text-4xl leading-[1.02] tracking-[-0.04em] sm:text-5xl lg:text-6xl">About <em className="text-[#e9c46a]">CaterPro.</em></h1>
          <p className="mt-6 text-lg leading-relaxed text-[#c9b8ac]">
            CaterPro connects customers with catering businesses through clear
            package details, organized menus, and event planning tools. We want
            it to feel easier to explore choices and find the right table for
            your occasion.
          </p>
          <p className="mt-4 text-base leading-relaxed text-[#c9b8ac]">
            Catering partners can present their services and keep package
            information up to date, while customers can compare what matters
            before deciding what suits their gathering.
          </p>
          <Link
            className={cn(buttonVariants({ variant: "default" }), "mt-7 rounded-full px-6")}
            href="/packages"
          >
            Explore Catering Services
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
        <div className="relative">
        <PublicImage
          alt="A shared meal prepared for a gathering"
          className="aspect-[1.12] rounded-[24px] border border-white/15"
          sizes="(min-width: 768px) 50vw, 100vw"
          src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=85"
        />
        <div className="absolute -bottom-4 left-4 rounded-2xl border border-white/70 bg-[#fffaf3] px-5 py-4 text-[#2b1710] shadow-xl sm:-left-5 sm:bottom-6">
          <p className="text-[10px] font-bold tracking-[0.18em] text-[#8f6a0e] uppercase">At the heart of it</p>
          <p className="mt-1 font-display text-lg">People, food, together.</p>
        </div>
        </div>
        </div>
      </RevealSection>
      <RevealSection className="mt-16 grid grid-cols-1 gap-5 md:grid-cols-3">
        {principles.map(({ icon: Icon, title, description }) => (
          <MotionCard
            className="rounded-[22px] border border-border bg-card p-6 sm:p-7"
            key={title}
          >
            <span className="inline-flex size-12 items-center justify-center rounded-full bg-accent-soft/30 text-accent">
              <Icon aria-hidden="true" className="size-6" />
            </span>
            <h2 className="mt-5 font-display text-xl font-semibold">{title}</h2>
            <p className="mt-2 text-muted-foreground">{description}</p>
          </MotionCard>
        ))}
      </RevealSection>
    </main>
  );
}
