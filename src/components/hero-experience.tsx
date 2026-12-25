"use client";

import Link from "next/link";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, ArrowRight, Sparkles, Sprout } from "lucide-react";
import { PublicImage } from "@/components/public-image";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function HeroExperience() {
  const root = useRef<HTMLElement>(null);
  const visual = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return;
    const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
    intro
      .from("[data-hero-kicker]", { y: 14, opacity: 0, duration: 0.55 })
      .from("[data-hero-title] .hero-line", { yPercent: 110, rotate: 2, opacity: 0, duration: 0.8, stagger: 0.12 }, "-=0.2")
      .from("[data-hero-copy], [data-hero-actions]", { y: 18, opacity: 0, duration: 0.65, stagger: 0.12 }, "-=0.35")
      .from(visual.current, { scale: 0.94, y: 26, rotate: 1.5, opacity: 0, duration: 1 }, "-=0.7")
      .from("[data-float-card]", { x: 20, y: 12, opacity: 0, duration: 0.6 }, "-=0.25");

    gsap.to("[data-hero-image]", {
      yPercent: 7,
      ease: "none",
      scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: 0.7 },
    });
  }, { scope: root });

  return (
    <section ref={root} className="relative isolate overflow-hidden bg-[#f7eddf]">
      <div aria-hidden="true" className="pointer-events-none absolute -right-32 -top-36 size-[34rem] rounded-full border border-[#d7c1a5]/45" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-8 -top-12 size-[22rem] rounded-full border border-[#d7c1a5]/35" />
      <div className="mx-auto grid min-h-[680px] w-full max-w-[1320px] items-center gap-10 px-5 py-14 sm:px-8 md:grid-cols-[0.92fr_1.08fr] lg:gap-16 lg:px-12 lg:py-20">
        <div className="relative z-10 max-w-xl">
          <p data-hero-kicker className="mb-6 inline-flex items-center gap-2 text-xs font-bold tracking-[0.23em] text-[#8f6a0e] uppercase">
            <Sparkles aria-hidden="true" className="size-4" /> Made for gathering
          </p>
          <h1 data-hero-title className="font-display text-[clamp(3.1rem,7vw,6.5rem)] leading-[0.94] tracking-[-0.055em] text-[#2b1710]">
            <span className="-mb-[0.14em] block overflow-hidden pb-[0.2em]"><span className="hero-line block">A table</span></span>
            <span className="-mb-[0.14em] block overflow-hidden pb-[0.2em]"><span className="hero-line block">worth</span></span>
            <span className="-mb-[0.14em] block overflow-hidden pb-[0.2em] text-[#a33b2d]"><span className="hero-line block italic">gathering</span></span>
            <span className="-mb-[0.14em] block overflow-hidden pb-[0.2em]"><span className="hero-line block">around.</span></span>
          </h1>
          <p data-hero-copy className="mt-7 max-w-[43ch] text-lg leading-relaxed text-[#6b5b53] sm:text-xl">
            Thoughtful menus, trusted local caterers, and a little more room to enjoy the people you brought together.
          </p>
          <div data-hero-actions className="mt-8 flex flex-wrap items-center gap-3">
            <Link className={cn(buttonVariants({ size: "lg" }), "rounded-full px-6 shadow-[0_10px_25px_-14px_#7a241d]")} href="/packages">
              Explore Catering Services <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <Link className={cn(buttonVariants({ variant: "outline", size: "lg" }), "rounded-full border-[#ad9a87] px-6")} href="/contact?topic=partner">Become a Catering Partner</Link>
          </div>
          <div className="mt-9 flex items-center gap-3 text-sm text-[#6b5b53]">
            <span className="grid size-9 place-items-center rounded-full bg-white/75 text-[#39734a]"><Sprout aria-hidden="true" className="size-4" /></span>
            <span>Local kitchens <span className="mx-2 text-[#b7a28d]">·</span> clear per-person pricing</span>
          </div>
        </div>

        <div ref={visual} className="relative mx-auto aspect-[0.93] w-full max-w-[610px] md:aspect-[0.92]">
          <div aria-hidden="true" className="absolute left-[7%] top-[8%] size-[86%] rounded-[48%] bg-[#e7d3b7]" />
          <div className="absolute inset-[5%_3%_7%_10%] overflow-hidden rounded-[48%_48%_44%_44%] border-[7px] border-[#fffaf3] shadow-[0_30px_70px_-34px_#4b2a1d] sm:border-[10px]">
            <div data-hero-image className="absolute inset-[-8%]">
              <PublicImage alt="A richly set catering table with shared dishes and warm candlelight" className="size-full" sizes="(min-width: 768px) 48vw, 94vw" src="https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1500&q=90" />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-[#21120dcc] via-transparent to-[#21120d12]" />
            <div className="absolute bottom-[9%] left-[9%] max-w-[78%] text-white">
              <p className="text-[10px] font-bold tracking-[0.24em] text-white/75 uppercase">The good part</p>
              <p className="mt-2 font-display text-2xl leading-tight sm:text-3xl">When everyone finds their seat.</p>
            </div>
          </div>
          <div data-float-card className="absolute right-0 top-[14%] rotate-2 rounded-2xl border border-white/80 bg-[#fffaf3]/95 p-4 shadow-[0_18px_42px_-20px_#45251b] backdrop-blur-sm sm:right-[-2%] sm:p-5">
            <p className="text-[10px] font-bold tracking-[0.18em] text-[#92710f] uppercase">A good plan, served</p>
            <p className="mt-1 font-display text-lg font-semibold text-[#2b1710]">Menus to remember</p>
            <p className="mt-1 text-xs text-[#6b5b53]">Find your gathering’s fit</p>
          </div>
          <Link aria-label="Scroll to featured catering services" className="absolute bottom-[3%] left-[2%] grid size-14 place-items-center rounded-full bg-[#2b1710] text-[#fff8f0] shadow-lg transition-transform hover:-translate-y-1" href="#featured-catering">
            <ArrowDown aria-hidden="true" className="size-5" />
          </Link>
          <div aria-hidden="true" className="absolute bottom-[13%] right-[1%] size-16 rounded-full border border-[#a33b2d]/40 sm:size-20" />
        </div>
      </div>
      <div aria-hidden="true" className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#bfa98e] to-transparent" />
    </section>
  );
}
