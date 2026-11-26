"use client";

import * as React from "react";
import Image from "next/image";
import { MessageSquareReply } from "lucide-react";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { Pagination } from "@/components/shared/Pagination";
import { StarRating } from "@/components/shared/StarRating";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetProductReviews } from "@/services/reviews/queries";
import {
  REVIEW_SORT_OPTIONS,
  type ReviewSortBy,
} from "@/services/reviews/types";

const PAGE_LIMIT = 5;

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
  }).format(new Date(iso));
}

export function ProductReviewsSection({ productId }: { productId: string }) {
  const [page, setPage] = React.useState(1);
  const [sortBy, setSortBy] = React.useState<ReviewSortBy>("newest");

  const { data, isLoading, isError, error, refetch } = useGetProductReviews(
    productId,
    { page, limit: PAGE_LIMIT, sortBy },
  );

  const summary = data?.summary;
  const reviews = data?.data ?? [];
  const meta = data?.meta;

  return (
    <div className="space-y-4 border-t border-border pt-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-foreground">
            Customer Reviews
          </h3>
          {summary ? (
            <p className="text-xs text-muted-foreground">
              {summary.totalReviews} verified review
              {summary.totalReviews === 1 ? "" : "s"}
            </p>
          ) : null}
        </div>

        <Select
          value={sortBy}
          onValueChange={(val) => {
            setSortBy(val as ReviewSortBy);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-40" aria-label="Sort product reviews">
            <SelectValue placeholder="Sort reviews" />
          </SelectTrigger>
          <SelectContent>
            {REVIEW_SORT_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-20 w-full rounded-md" />
          <Skeleton className="h-24 w-full rounded-md" />
        </div>
      ) : isError ? (
        <ErrorState
          title="Could not load reviews"
          message={error.message}
          onRetry={() => refetch()}
        />
      ) : !summary || summary.totalReviews === 0 ? (
        <EmptyState
          title="No reviews yet"
          message="Verified customers who receive this product can leave a review."
        />
      ) : (
        <div className="space-y-4">
          <div className="grid gap-4 rounded-lg border border-border bg-muted/30 p-4 sm:grid-cols-3">
            <div className="flex flex-col justify-center">
              <p className="text-3xl font-bold text-foreground">
                {summary.averageRating.toFixed(1)}
                <span className="text-sm font-normal text-muted-foreground">
                  {" "}
                  / 5
                </span>
              </p>
              <div className="mt-1">
                <StarRating value={summary.averageRating} />
              </div>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              {([5, 4, 3, 2, 1] as const).map((star) => {
                const count = summary.ratingBreakdown[star] ?? 0;
                const pct =
                  summary.totalReviews > 0
                    ? Math.round((count / summary.totalReviews) * 100)
                    : 0;
                return (
                  <div
                    key={star}
                    className="flex items-center gap-2 text-xs text-muted-foreground"
                  >
                    <span className="w-8 shrink-0">{star}★</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-8 shrink-0 text-right">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            {reviews.map((review) => (
              <div
                key={review.id}
                className="space-y-2 rounded-lg border border-border bg-card p-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <StarRating value={review.rating} />
                    <span className="text-xs font-semibold text-foreground">
                      {review.user?.name ?? "Customer"}
                    </span>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {formatDate(review.createdAt)}
                  </span>
                </div>

                {review.comment ? (
                  <p className="text-sm text-foreground">{review.comment}</p>
                ) : null}

                {review.images.length > 0 ? (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {review.images.map((img) => (
                      <div
                        key={img.id}
                        className="relative size-14 overflow-hidden rounded-md border border-border bg-muted"
                      >
                        <Image
                          src={img.url}
                          alt="Customer review photo"
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      </div>
                    ))}
                  </div>
                ) : null}

                {review.adminReply ? (
                  <div className="flex items-start gap-2 rounded-md border border-border bg-muted/50 p-2.5 text-xs">
                    <MessageSquareReply className="mt-0.5 size-3.5 shrink-0 text-primary" />
                    <div>
                      <p className="font-semibold text-foreground">
                        Store Reply
                      </p>
                      <p className="text-muted-foreground">{review.adminReply}</p>
                    </div>
                  </div>
                ) : null}
              </div>
            ))}
          </div>

          {meta && meta.pages > 1 ? (
            <Pagination
              currentPage={meta.currentPage}
              totalPages={meta.pages}
              total={meta.total}
              limit={meta.limit}
              onPageChange={setPage}
              itemLabel="reviews"
            />
          ) : null}
        </div>
      )}
    </div>
  );
}
