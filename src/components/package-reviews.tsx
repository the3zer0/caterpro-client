"use client";

import { StarRating } from "@/components/star-rating";
import { Button } from "@/components/ui/button";
import { formatBookingDate } from "@/components/booking-display";
import { packageReviewsSchema } from "@/lib/package-types";
import { useApiResource } from "@/lib/use-api-resource";

export function PackageReviews({ packageId }: Readonly<{ packageId: string }>) {
  const reviews = useApiResource(
    `/api/packages/${encodeURIComponent(packageId)}/reviews`,
    packageReviewsSchema,
  );

  return (
    <section aria-labelledby="package-reviews-heading" className="mt-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2
          className="font-display text-3xl font-semibold"
          id="package-reviews-heading"
        >
          Customer reviews
        </h2>
        {reviews.data?.total ? (
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <StarRating rating={reviews.data.average} />
            {reviews.data.average} from {reviews.data.total}{" "}
            {reviews.data.total === 1 ? "review" : "reviews"}
          </div>
        ) : null}
      </div>
      {reviews.loading ? (
        <p className="mt-6 text-muted-foreground" role="status">
          Loading reviews…
        </p>
      ) : reviews.error ? (
        <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          <span role="alert">Reviews could not be loaded.</span>
          <Button onClick={reviews.reload} size="sm" variant="outline">
            Retry
          </Button>
        </div>
      ) : reviews.data?.items.length ? (
        <ul className="mt-6 grid gap-4 md:grid-cols-2">
          {reviews.data.items.map((review) => (
            <li
              className="rounded-card border border-border bg-card p-5"
              key={review.id}
            >
              <StarRating rating={review.rating} />
              <p className="mt-3 leading-relaxed">“{review.comment}”</p>
              <p className="mt-3 text-sm text-muted-foreground">
                {review.name} · {formatBookingDate(review.createdAt)}
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-6 rounded-card border border-dashed border-border-strong px-6 py-10 text-center text-muted-foreground">
          No reviews yet. Customers can review this package after their event is
          completed.
        </p>
      )}
    </section>
  );
}
