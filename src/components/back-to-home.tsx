import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function BackToHome() {
  return (
    <Link
      className={cn(buttonVariants({ variant: "outline" }), "mt-6")}
      href="/"
    >
      <ArrowLeft aria-hidden="true" className="size-4" />
      Back to home
    </Link>
  );
}
