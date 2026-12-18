import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { PackageOpen } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type EmptyStateAction =
  | Readonly<{ label: string; href: string }>
  | Readonly<{ label: string; onClick: () => void }>;

export function EmptyState({
  title,
  description,
  action,
  icon: Icon = PackageOpen,
  className,
}: Readonly<{
  title: string;
  description: string;
  action: EmptyStateAction;
  icon?: LucideIcon;
  className?: string;
}>) {
  return (
    <section
      className={cn(
        "flex flex-col items-center rounded-card border border-border bg-card px-6 py-12 text-center",
        className,
      )}
    >
      <span className="mb-5 flex size-14 items-center justify-center rounded-full bg-accent-soft/35 text-accent">
        <Icon aria-hidden="true" className="size-7" />
      </span>
      <h2 className="font-display text-2xl font-semibold">{title}</h2>
      <p className="mt-2 max-w-xl text-base text-muted-foreground">
        {description}
      </p>
      {"href" in action ? (
        <Link
          href={action.href}
          className={cn(buttonVariants({ variant: "outline" }), "mt-6")}
        >
          {action.label}
        </Link>
      ) : (
        <Button className="mt-6" onClick={action.onClick} variant="outline">
          {action.label}
        </Button>
      )}
    </section>
  );
}
