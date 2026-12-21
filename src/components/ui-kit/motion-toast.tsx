"use client";

import type { ReactNode } from "react";
import { CircleCheck, Info, OctagonX } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { toast as sonnerToast } from "sonner";

type ToastKind = "success" | "error" | "info";

function MotionToast({
  kind,
  message,
}: Readonly<{ kind: ToastKind; message: ReactNode }>) {
  const reducedMotion = useReducedMotion() !== false;
  const Icon =
    kind === "success" ? CircleCheck : kind === "error" ? OctagonX : Info;
  const color =
    kind === "success"
      ? "text-success"
      : kind === "error"
        ? "text-destructive"
        : "text-info";

  return (
    <motion.div
      animate={{ opacity: 1, y: 0 }}
      aria-atomic="true"
      aria-live={kind === "error" ? "assertive" : "polite"}
      className="flex items-start gap-3 rounded-control border border-border bg-popover p-4 text-popover-foreground shadow-lg"
      initial={reducedMotion ? false : { opacity: 0, y: 8 }}
      role={kind === "error" ? "alert" : "status"}
      transition={
        reducedMotion ? { duration: 0 } : { duration: 0.18, ease: "easeOut" }
      }
    >
      <Icon aria-hidden="true" className={`mt-0.5 size-5 shrink-0 ${color}`} />
      <span className="text-sm">{message}</span>
    </motion.div>
  );
}

function showMotionToast(kind: ToastKind, message: ReactNode) {
  return sonnerToast.custom(
    () => <MotionToast kind={kind} message={message} />,
    { duration: 5000 },
  );
}

export const toast = {
  success: (message: ReactNode) => showMotionToast("success", message),
  error: (message: ReactNode) => showMotionToast("error", message),
  info: (message: ReactNode) => showMotionToast("info", message),
};
