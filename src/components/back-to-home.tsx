import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function BackToHome({ className }: Readonly<{ className?: string }>) {
  return (
    <Link
      className={cn(buttonVariants({ variant: "outline" }), className)}
      href="/"
    >
      <ArrowLeft aria-hidden="true" className="size-4" />
      Back to home
    </Link>
  );
}
