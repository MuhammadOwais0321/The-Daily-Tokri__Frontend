"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, FolderTree } from "lucide-react";
import { ErrorState } from "@/components/shared/ErrorState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { publicRoutes } from "@/lib/routes/routes";
import { useGetPublicCategories } from "@/services/categories/queries";

/**
 * Home storefront section showcasing up to 4 admin-selected Featured Categories
 * (falling back to top-level active categories when none are marked featured).
 */
export function FeaturedCategoriesSection() {
  const {
    data: featuredData,
    isLoading: isFeaturedLoading,
    isError: isFeaturedError,
    error: featuredError,
    refetch: refetchFeatured,
  } = useGetPublicCategories({ bestCategory: true, limit: 4 });

  const featuredList = featuredData?.data ?? [];
  const shouldFallbackToRoot = !isFeaturedLoading && !isFeaturedError && featuredList.length === 0;

  const {
    data: rootData,
    isLoading: isRootLoading,
  } = useGetPublicCategories({ depth: 0, limit: 4 }, shouldFallbackToRoot);

  const categories =
    featuredList.length > 0 ? featuredList : (rootData?.data ?? []);
  const isShowingFeatured = featuredList.length > 0;
  const isLoading = isFeaturedLoading || (shouldFallbackToRoot && isRootLoading);

  if (isLoading) {
    return (
      <section aria-label="Featured categories" className="space-y-4">
        <div className="flex items-center justify-between">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-9 w-28" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <Skeleton key={idx} className="h-52 w-full rounded-lg" />
          ))}
        </div>
      </section>
    );
  }

  if (isFeaturedError) {
    return (
      <ErrorState
        title="Could not load categories"
        message={featuredError.message}
        onRetry={() => void refetchFeatured()}
      />
    );
  }

  if (categories.length === 0) {
    return null;
  }

  return (
    <section aria-label="Featured categories" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            {isShowingFeatured ? "Featured Categories" : "Shop by Category"}
          </h2>
          <p className="text-sm text-muted-foreground">
            {isShowingFeatured
              ? "Hand-picked grocery departments highlighted by our store."
              : "Browse our fresh top-level grocery departments."}
          </p>
        </div>

        <Button asChild variant="outline" size="sm">
          <Link href={publicRoutes.shop}>
            View All
            <ArrowRight className="size-4" />
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`${publicRoutes.shop}?categoryId=${encodeURIComponent(cat.id)}`}
            className="group block"
          >
            <Card className="flex h-full flex-col overflow-hidden transition-shadow group-hover:shadow-md">
              <div className="relative h-36 w-full overflow-hidden border-b border-border bg-muted">
                {cat.imageUrl ? (
                  <Image
                    src={cat.imageUrl}
                    alt={cat.name}
                    fill
                    unoptimized
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-muted-foreground">
                    <FolderTree className="size-10" />
                  </div>
                )}
                {cat.bestCategory ? (
                  <Badge variant="info" className="absolute top-2.5 left-2.5">
                    Featured
                  </Badge>
                ) : null}
              </div>

              <CardContent className="flex flex-1 flex-col justify-between gap-2 p-4">
                <div className="space-y-1">
                  <h3 className="font-semibold text-card-foreground group-hover:text-primary">
                    {cat.name}
                  </h3>
                  {cat.description ? (
                    <p className="line-clamp-2 text-xs text-muted-foreground">
                      {cat.description}
                    </p>
                  ) : null}
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-primary">
                  Browse products
                  <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </section>
  );
}
