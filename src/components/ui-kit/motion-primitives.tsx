"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { motion, useReducedMotion, type HTMLMotionProps } from "motion/react";
import { cn } from "@/lib/utils";

const subscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export function RevealSection({
  children,
  className,
  ...props
}: Readonly<HTMLMotionProps<"section">>) {
  const prefersReducedMotion = useReducedMotion();
  const hasMounted = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);

  const shouldReveal = hasMounted && prefersReducedMotion === false;

  return (
    <motion.section
      animate={
        hasMounted ? (shouldReveal ? "hidden" : "visible") : undefined
      }
      className={className}
      initial={false}
      transition={
        shouldReveal
          ? { duration: 0.4, ease: "easeOut" }
          : { duration: 0 }
      }
      variants={{
        hidden: { opacity: 0, y: 16 },
        visible: { opacity: 1, y: 0 },
      }}
      viewport={{ once: true, margin: "-80px" }}
      whileInView={shouldReveal ? "visible" : undefined}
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
