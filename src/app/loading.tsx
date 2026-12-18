import Link from "next/link";
import { LoaderCircle } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function Loading() {
  return (
    <main
      aria-busy="true"
      className="flex min-h-[70vh] flex-1 flex-col items-center justify-center px-4 py-16 text-center"
      id="main-content"
    >
      <LoaderCircle
        aria-hidden="true"
        className="size-10 animate-spin text-primary motion-reduce:animate-none"
      />
      <p className="mt-4 text-muted-foreground">Loading your page…</p>
      <Link
        className={cn(buttonVariants({ variant: "outline" }), "mt-6")}
        href="/"
      >
        Back to home
      </Link>
    </main>
  );
}
