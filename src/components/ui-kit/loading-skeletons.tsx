import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export function CardGridSkeleton({
  count = 6,
  columnsClassName = "sm:grid-cols-2 lg:grid-cols-3",
}: Readonly<{ count?: number; columnsClassName?: string }>) {
  return (
    <div
      aria-label="Loading cards"
      className={cn("grid grid-cols-1 gap-6", columnsClassName)}
      role="status"
    >
      {Array.from({ length: count }, (_, index) => (
        <div
          className="flex h-full flex-col overflow-hidden rounded-card border border-border bg-card shadow-sm"
          key={index}
        >
          <Skeleton className="aspect-[4/3] w-full rounded-none" />
          <div className="flex flex-1 flex-col p-5">
            <Skeleton className="h-7 w-3/4" />
            <Skeleton className="mt-3 h-4 w-full" />
            <Skeleton className="mt-2 h-4 w-2/3" />
            <Skeleton className="mt-6 h-4 w-1/2" />
            <Skeleton className="mt-8 h-7 w-2/5" />
            <Skeleton className="mt-4 h-11 w-full rounded-control" />
          </div>
        </div>
      ))}
      <span className="sr-only">Loading</span>
    </div>
  );
}

export function TableSkeleton({
  rows = 5,
  columns = 5,
}: Readonly<{ rows?: number; columns?: number }>) {
  return (
    <div
      aria-label="Loading table"
      className="overflow-hidden rounded-card border border-border bg-card p-4"
      role="status"
    >
      <div className="space-y-4">
        {Array.from({ length: rows + 1 }, (_, row) => (
          <div
            aria-hidden="true"
            className="grid min-h-11 items-center gap-4"
            key={row}
            style={{
              gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
            }}
          >
            {Array.from({ length: columns }, (_, column) => (
              <Skeleton
                className={row === 0 ? "h-5 w-3/4" : "h-4 w-full"}
                key={`${row}-${column}`}
              />
            ))}
          </div>
        ))}
      </div>
      <span className="sr-only">Loading</span>
    </div>
  );
}

export function LoadingSkeletons({
  variant,
  count,
  columns,
}: Readonly<{
  variant: "card-grid" | "table";
  count?: number;
  columns?: number;
}>) {
  return variant === "card-grid" ? (
    <CardGridSkeleton count={count} />
  ) : (
    <TableSkeleton rows={count} columns={columns} />
  );
}
