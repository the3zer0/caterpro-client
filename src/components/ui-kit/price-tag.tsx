import { cn } from "@/lib/utils";

const bdtFormatter = new Intl.NumberFormat("en-BD", {
  maximumFractionDigits: 2,
});

export function PriceTag({
  amount,
  perPerson = false,
  className,
}: Readonly<{
  amount: number;
  perPerson?: boolean;
  className?: string;
}>) {
  return (
    <span
      className={cn("font-semibold tabular-nums text-accent", className)}
    >
      BDT {bdtFormatter.format(amount)}
      {perPerson ? " / person" : null}
    </span>
  );
}
