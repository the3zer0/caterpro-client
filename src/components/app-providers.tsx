"use client";

import type { ReactNode } from "react";
import { MotionConfig } from "motion/react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";

export function AppProviders({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <MotionConfig reducedMotion="user">
      <TooltipProvider delay={300}>
        {children}
        <Toaster position="top-right" duration={5000} />
      </TooltipProvider>
    </MotionConfig>
  );
}
