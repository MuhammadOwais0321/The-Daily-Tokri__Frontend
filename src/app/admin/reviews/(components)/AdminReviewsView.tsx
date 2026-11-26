"use client";

import * as React from "react";
import Image from "next/image";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CheckCircle2,
  LoaderCircle,
  MessageSquareReply,
  Package,
  Trash2,
  XCircle,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { PageHeader } from "@/components/shared/PageHeader";
import { Pagination } from "@/components/shared/Pagination";
import { SearchInput } from "@/components/shared/SearchInput";
import { SelectField } from "@/components/shared/SelectField";
import { StarRating } from "@/components/shared/StarRating";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { TableSkeleton } from "@/components/shared/TableSkeleton";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import {
  adminModerateReviewSchema,
  adminReplyReviewSchema,
  type AdminModerateReviewFormData,
  type AdminReplyReviewFormData,
} from "@/modules/zod/review.model";
import {
  useDeleteAdminReply,
  useDeleteAdminReview,
  useModerateReview,
  useReplyToReview,
} from "@/services/reviews/mutations";
import { useGetAdminReviews } from "@/services/reviews/queries";
import {
  REVIEW_RATING_FILTER_OPTIONS,
  REVIEW_SORT_OPTIONS,
  REVIEW_STATUS_FILTER_OPTIONS,
  type IReview,
  type ReviewSortBy,
  type ReviewStatus,
} from "@/services/reviews/types";

const PAGE_LIMIT = 10;

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));
}

function ModerateDialog({
  target,
  onOpenChange,
}: {
  target: { review: IReview; status: "APPROVED" | "REJECTED" } | null;
  onOpenChange: (open: boolean) => void;
}) {
  const moderateMutation = useModerateReview();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AdminModerateReviewFormData>({
    resolver: zodResolver(adminModerateReviewSchema),
    mode: "onChange",
    values: {
      status: target?.status ?? "APPROVED",
      adminReply: target?.review.adminReply ?? "",
    },
  });

  const isPending = isSubmitting || moderateMutation.isPending;

  const onSubmit = (data: AdminModerateReviewFormData) => {
    if (!target) return;
    const reply = data.adminReply?.trim();
    moderateMutation.mutate(
      {
        id: target.review.id,
        payload: {
          status: target.status,
          ...(reply ? { adminReply: reply } : {}),
        },
      },
      {
        onSuccess: () => onOpenChange(false),
      },
    );
  };

  return (
    <Dialog open={Boolean(target)} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {target?.status === "APPROVED" ? "Approve Review" : "Reject Review"}
          </DialogTitle>
          <DialogDescription>
            {target?.status === "APPROVED"
              ? "Approved reviews become visible on the public product page."
              : "Rejected reviews stay hidden from public storefront."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="moderate-admin-reply">
              Store Reply (Optional)
            </Label>
            <textarea
              id="moderate-admin-reply"
              rows={3}
              maxLength={500}
              disabled={isPending}
              placeholder="Thank the customer or address their feedback..."
              aria-invalid={Boolean(errors.adminReply)}
              className={cn(
                "flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive",
              )}
              {...register("adminReply")}
            />
            {errors.adminReply ? (
              <p className="text-xs font-medium text-destructive">
                {errors.adminReply.message}
              </p>
            ) : null}
          </div>

          <DialogFooter className="bg-modal-footer -mx-6 -mb-6 mt-2 rounded-b-lg border-t border-border px-6 py-4">
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant={target?.status === "REJECTED" ? "destructive" : "cta"}
              disabled={isPending}
            >
              {isPending ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : null}
              {target?.status === "APPROVED" ? "Approve" : "Reject"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ReplyDialog({
  review,
  onOpenChange,
}: {
  review: IReview | null;
  onOpenChange: (open: boolean) => void;
}) {
  const replyMutation = useReplyToReview();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AdminReplyReviewFormData>({
    resolver: zodResolver(adminReplyReviewSchema),
    mode: "onChange",
    values: {
      adminReply: review?.adminReply ?? "",
    },
  });

  const isPending = isSubmitting || replyMutation.isPending;

  const onSubmit = (data: AdminReplyReviewFormData) => {
    if (!review) return;
    replyMutation.mutate(
      {
        id: review.id,
        payload: { adminReply: data.adminReply.trim() },
      },
      {
        onSuccess: () => onOpenChange(false),
      },
    );
  };

  return (
    <Dialog open={Boolean(review)} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Store Reply</DialogTitle>
          <DialogDescription>
            Write or update the store response shown below this customer review.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="admin-reply-input">Reply *</Label>
            <textarea
              id="admin-reply-input"
              rows={3}
              maxLength={500}
              disabled={isPending}
              placeholder="Write your reply..."
              aria-invalid={Boolean(errors.adminReply)}
              className={cn(
                "flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive",
              )}
              {...register("adminReply")}
            />
            {errors.adminReply ? (
              <p className="text-xs font-medium text-destructive">
                {errors.adminReply.message}
              </p>
            ) : null}
          </div>

          <DialogFooter className="bg-modal-footer -mx-6 -mb-6 mt-2 rounded-b-lg border-t border-border px-6 py-4">
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="cta" disabled={isPending}>
              {isPending ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : null}
              Save Reply
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function AdminReviewsView() {
  const [page, setPage] = React.useState(1);
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("ALL");
  const [ratingFilter, setRatingFilter] = React.useState("ALL");
  const [sortBy, setSortBy] = React.useState<ReviewSortBy>("newest");

  const [moderateTarget, setModerateTarget] = React.useState<{
    review: IReview;
    status: "APPROVED" | "REJECTED";
  } | null>(null);
  const [replyReview, setReplyReview] = React.useState<IReview | null>(null);
  const [deletingReview, setDeletingReview] = React.useState<IReview | null>(
    null,
  );

  const deleteReplyMutation = useDeleteAdminReply();
  const deleteReviewMutation = useDeleteAdminReview();

  const hasFilters =
    Boolean(search.trim()) ||
    statusFilter !== "ALL" ||
    ratingFilter !== "ALL" ||
    sortBy !== "newest";

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetAdminReviews({
      page,
      limit: PAGE_LIMIT,
      sortBy,
      ...(search.trim() ? { search: search.trim() } : {}),
      ...(statusFilter !== "ALL" ? { status: statusFilter as ReviewStatus } : {}),
      ...(ratingFilter !== "ALL" ? { rating: Number(ratingFilter) } : {}),
    });

  const reviews = data?.data ?? [];
  const meta = data?.meta;

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("ALL");
    setRatingFilter("ALL");
    setSortBy("newest");
    setPage(1);
  };

  return (
    <main className="space-y-6">
      <PageHeader
        title="Reviews"
        description="Moderate verified-purchase reviews, publish store replies, or remove inappropriate content."
      />

      <Card>
        <CardContent className="grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="sm:col-span-2">
            <p className="mb-1.5 text-xs font-medium text-muted-foreground">
              Search Reviews
            </p>
            <SearchInput
              value={search}
              onSearchChange={(val) => {
                setSearch(val);
                setPage(1);
              }}
              placeholder="Search comment, customer, or product..."
            />
          </div>

          <SelectField
            id="admin-reviews-status"
            label="Moderation Status"
            value={statusFilter}
            onValueChange={(val) => {
              setStatusFilter(val);
              setPage(1);
            }}
            options={REVIEW_STATUS_FILTER_OPTIONS}
          />

          <SelectField
            id="admin-reviews-rating"
            label="Rating"
            value={ratingFilter}
            onValueChange={(val) => {
              setRatingFilter(val);
              setPage(1);
            }}
            options={REVIEW_RATING_FILTER_OPTIONS}
          />

          <SelectField
            id="admin-reviews-sort"
            label="Sort By"
            value={sortBy}
            onValueChange={(val) => {
              setSortBy(val as ReviewSortBy);
              setPage(1);
            }}
            options={REVIEW_SORT_OPTIONS}
          />
        </CardContent>
      </Card>

      {isLoading ? (
        <TableSkeleton rows={5} columns={4} />
      ) : isError ? (
        <ErrorState
          title="Could not load reviews"
          message={error.message}
          onRetry={() => refetch()}
        />
      ) : reviews.length === 0 ? (
        <EmptyState
          title="No reviews found"
          message={
            hasFilters
              ? "Try clearing your search or moderation filters."
              : "Customer reviews will appear here after orders are delivered."
          }
          action={
            hasFilters ? (
              <Button variant="outline" onClick={resetFilters}>
                Reset Filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-4">
          {isFetching ? (
            <p className="text-xs text-muted-foreground">
              Refreshing reviews...
            </p>
          ) : null}

          <div className="space-y-3">
            {reviews.map((review) => (
              <Card key={review.id}>
                <CardContent className="space-y-3 p-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex items-start gap-3">
                      <div className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border bg-muted">
                        {review.product?.primaryImage ? (
                          <Image
                            src={review.product.primaryImage}
                            alt={review.product.name}
                            fill
                            unoptimized
                            className="object-cover"
                          />
                        ) : (
                          <Package className="size-5 text-muted-foreground" />
                        )}
                      </div>

                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-semibold text-foreground">
                            {review.product?.name ?? "Product"}
                          </p>
                          <StatusBadge status={review.status} />
                          <StarRating value={review.rating} />
                        </div>
                        <p className="text-xs text-muted-foreground">
                          By{" "}
                          <strong className="text-foreground">
                            {review.user?.name ?? "Customer"}
                          </strong>
                          {review.user?.email ? ` (${review.user.email})` : ""}
                          {review.orderNumber
                            ? ` · Order #${review.orderNumber}`
                            : ""}
                          {` · ${formatDate(review.createdAt)}`}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {review.status !== "APPROVED" ? (
                        <Button
                          type="button"
                          size="sm"
                          variant="cta"
                          onClick={() =>
                            setModerateTarget({ review, status: "APPROVED" })
                          }
                        >
                          <CheckCircle2 className="size-3.5" />
                          Approve
                        </Button>
                      ) : null}

                      {review.status !== "REJECTED" ? (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                          onClick={() =>
                            setModerateTarget({ review, status: "REJECTED" })
                          }
                        >
                          <XCircle className="size-3.5" />
                          Reject
                        </Button>
                      ) : null}

                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => setReplyReview(review)}
                      >
                        <MessageSquareReply className="size-3.5" />
                        {review.adminReply ? "Edit Reply" : "Reply"}
                      </Button>

                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => setDeletingReview(review)}
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </div>

                  {review.comment ? (
                    <p className="text-sm text-foreground">{review.comment}</p>
                  ) : (
                    <p className="text-xs italic text-muted-foreground">
                      No written comment provided.
                    </p>
                  )}

                  {review.images.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {review.images.map((img) => (
                        <div
                          key={img.id}
                          className="relative size-16 overflow-hidden rounded-md border border-border bg-muted"
                        >
                          <Image
                            src={img.url}
                            alt="Review photo"
                            fill
                            unoptimized
                            className="object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  ) : null}

                  {review.adminReply ? (
                    <div className="flex items-start justify-between gap-3 rounded-md border border-border bg-muted/50 p-3 text-xs">
                      <div>
                        <p className="font-semibold text-foreground">
                          Store Reply
                        </p>
                        <p className="mt-0.5 text-muted-foreground">
                          {review.adminReply}
                        </p>
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        disabled={deleteReplyMutation.isPending}
                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => deleteReplyMutation.mutate(review.id)}
                      >
                        Remove
                      </Button>
                    </div>
                  ) : null}
                </CardContent>
              </Card>
            ))}
          </div>

          {meta ? (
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

      <ModerateDialog
        target={moderateTarget}
        onOpenChange={(open) => {
          if (!open) setModerateTarget(null);
        }}
      />

      <ReplyDialog
        review={replyReview}
        onOpenChange={(open) => {
          if (!open) setReplyReview(null);
        }}
      />

      <ConfirmDialog
        open={Boolean(deletingReview)}
        onOpenChange={(open) => {
          if (!open) setDeletingReview(null);
        }}
        onConfirm={() => {
          if (!deletingReview) return;
          deleteReviewMutation.mutate(deletingReview.id, {
            onSuccess: () => setDeletingReview(null),
          });
        }}
        title="Delete Review?"
        description="This permanently removes the review and any attached images."
        confirmLabel="Delete Review"
        destructive
        isPending={deleteReviewMutation.isPending}
      />
    </main>
  );
}
