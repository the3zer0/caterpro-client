"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion, type HTMLMotionProps } from "motion/react";
import { cn } from "@/lib/utils";

export function RevealSection({
  children,
  className,
  ...props
}: Readonly<HTMLMotionProps<"section">>) {
  const reducedMotion = useReducedMotion() !== false;
  return (
    <motion.section
      className={className}
      initial={reducedMotion ? false : { opacity: 0, y: 16 }}
      transition={
        reducedMotion ? { duration: 0 } : { duration: 0.4, ease: "easeOut" }
      }
      viewport={{ once: true, margin: "-80px" }}
      whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
      {...props}
    >
      {children}
    </motion.section>
  );
}

export function HoverLift({
  children,
  className,
}: Readonly<{ children: ReactNode; className?: string }>) {
  const reducedMotion = useReducedMotion() !== false;
  return (
    <motion.div
      className={className}
      transition={reducedMotion ? { duration: 0 } : { duration: 0.2, ease: "easeOut" }}
      whileHover={reducedMotion ? undefined : { y: -4 }}
    >
      {children}
    </motion.div>
  );
}

export function MotionCard({
  children,
  className,
  ...props
}: Readonly<HTMLMotionProps<"article">>) {
  const reducedMotion = useReducedMotion() !== false;
  return (
    <motion.article
      className={cn("transition-shadow hover:shadow-md", className)}
      transition={reducedMotion ? { duration: 0 } : { duration: 0.2, ease: "easeOut" }}
      whileHover={reducedMotion ? undefined : { y: -4 }}
      {...props}
    >
      {children}
    </motion.article>
  );
}
