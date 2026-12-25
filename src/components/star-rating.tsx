import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function StarRating({
  rating,
  className,
}: Readonly<{ rating: number; className?: string }>) {
  return (
    <div
      aria-label={`${rating} out of 5 stars`}
      className={cn("flex gap-1", className)}
      role="img"
    >
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          aria-hidden="true"
          className={cn(
            "size-4",
            index < Math.round(rating)
              ? "fill-accent text-accent"
              : "text-border-strong/40",
          )}
          key={index}
        />
      ))}
    </div>
  );
}
