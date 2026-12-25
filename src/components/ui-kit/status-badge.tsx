import {
  CalendarCheck2,
  ChefHat,
  CircleCheck,
  CircleSlash,
  CircleX,
  Clock3,
  CreditCard,
  RotateCcw,
  UtensilsCrossed,
  Archive,
  Eye,
  EyeOff,
  PackageCheck,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type BookingStatus =
  | "Pending"
  | "Confirmed"
  | "Preparation"
  | "In Progress"
  | "Completed"
  | "Cancelled"
  | "Rejected";

export type PaymentStatus =
  | "Pending"
  | "Awaiting Payment"
  | "Unpaid"
  | "Paid"
  | "Failed"
  | "Refunded";

export type PackageStatus =
  | "Published"
  | "Hidden"
  | "Archived"
  | "Available"
  | "Unavailable";

export type AccountStatus = "Active" | "Inactive";

export type Status =
  | BookingStatus
  | PaymentStatus
  | PackageStatus
  | AccountStatus;

const statusStyles: Record<
  Status,
  { icon: LucideIcon; className: string }
> = {
  Pending: {
    icon: Clock3,
    className: "border-warning/30 bg-warning-surface text-warning",
  },
  Confirmed: {
    icon: CalendarCheck2,
    className: "border-info/25 bg-info/10 text-info",
  },
  Preparation: {
    icon: ChefHat,
    className: "border-info/25 bg-info/10 text-info",
  },
  "In Progress": {
    icon: UtensilsCrossed,
    className: "border-info/25 bg-info/10 text-info",
  },
  Completed: {
    icon: CircleCheck,
    className: "border-success/25 bg-success/10 text-success",
  },
  "Awaiting Payment": {
    icon: CreditCard,
    className: "border-warning/30 bg-warning-surface text-warning",
  },
  Unpaid: {
    icon: CreditCard,
    className: "border-warning/30 bg-warning-surface text-warning",
  },
  Paid: {
    icon: CircleCheck,
    className: "border-success/25 bg-success/10 text-success",
  },
  Failed: {
    icon: CircleX,
    className: "border-destructive/25 bg-destructive/10 text-destructive",
  },
  Refunded: {
    icon: RotateCcw,
    className: "border-border-strong/30 bg-muted text-muted-foreground",
  },
  Cancelled: {
    icon: CircleSlash,
    className: "border-border-strong/30 bg-muted text-muted-foreground",
  },
  Rejected: {
    icon: CircleX,
    className: "border-destructive/25 bg-destructive/10 text-destructive",
  },
  Published: {
    icon: Eye,
    className: "border-success/25 bg-success/10 text-success",
  },
  Hidden: {
    icon: EyeOff,
    className: "border-border-strong/30 bg-muted text-muted-foreground",
  },
  Archived: {
    icon: Archive,
    className: "border-border-strong/30 bg-muted text-muted-foreground",
  },
  Available: {
    icon: PackageCheck,
    className: "border-success/25 bg-success/10 text-success",
  },
  Unavailable: {
    icon: CircleSlash,
    className: "border-warning/30 bg-warning-surface text-warning",
  },
  Active: {
    icon: CircleCheck,
    className: "border-success/25 bg-success/10 text-success",
  },
  Inactive: {
    icon: CircleSlash,
    className: "border-warning/30 bg-warning-surface text-warning",
  },
};

export function StatusBadge({
  status,
  className,
}: Readonly<{ status: Status; className?: string }>) {
  const { icon: Icon, className: statusClassName } = statusStyles[status];

  return (
    <Badge
      variant="outline"
      className={cn(
        "inline-flex min-h-7 items-center gap-1.5 rounded-full px-2.5 font-medium",
        statusClassName,
        className,
      )}
    >
      <Icon aria-hidden="true" className="size-4 shrink-0" />
      <span>{status}</span>
    </Badge>
  );
}
