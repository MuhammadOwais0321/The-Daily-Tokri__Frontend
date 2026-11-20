"use client";

import * as React from "react";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useGetPublicBanners } from "@/services/banners/queries";

export function PromotionalBanners() {
  const { data, isLoading, isError } = useGetPublicBanners();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const banners = data?.data ?? [];
  const safeIndex = banners.length > 0 ? activeIndex % banners.length : 0;

  useEffect(() => {
    if (banners.length <= 1 || isPaused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [banners.length, isPaused]);

  if (isLoading) {
    return <Skeleton className="h-52 w-full rounded-lg sm:h-64" />;
  }

  if (isError || banners.length === 0) {
    return null;
  }

  const current = banners[safeIndex];
  const isExternalLink =
    Boolean(current.linkUrl) && /^https?:\/\//i.test(current.linkUrl ?? "");

  return (
    <section
      aria-label="Promotional banners"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative overflow-hidden rounded-lg border border-border bg-card"
    >
      <div className="relative h-52 w-full overflow-hidden bg-muted sm:h-64">
        <Image
          src={current.imageUrl}
          alt={current.title || "Store promotion"}
          fill
          unoptimized
          sizes="(max-width: 1152px) 100vw, 1152px"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/40 to-transparent" />

        <div className="absolute bottom-5 left-6 right-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            {current.title ? (
              <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                {current.title}
              </h2>
            ) : null}
            {current.subtitle ? (
              <p className="max-w-xl text-sm text-muted-foreground">
                {current.subtitle}
              </p>
            ) : null}
          </div>

          {current.linkUrl ? (
            isExternalLink ? (
              <Button asChild variant="cta" size="sm">
                <a
                  href={current.linkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Explore Offer
                  <ArrowRight className="size-4" />
                </a>
              </Button>
            ) : (
              <Button asChild variant="cta" size="sm">
                <Link href={current.linkUrl}>
                  Explore Offer
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            )
          ) : null}
        </div>

        {banners.length > 1 ? (
          <>
            <Button
              type="button"
              size="icon"
              variant="secondary"
              aria-label="Previous banner"
              className="absolute top-1/2 left-3 -translate-y-1/2 opacity-85 hover:opacity-100"
              onClick={() =>
                setActiveIndex((prev) => (prev - 1 + banners.length) % banners.length)
              }
            >
              <ChevronLeft className="size-4" />
            </Button>
            <Button
              type="button"
              size="icon"
              variant="secondary"
              aria-label="Next banner"
              className="absolute top-1/2 right-3 -translate-y-1/2 opacity-85 hover:opacity-100"
              onClick={() => setActiveIndex((prev) => (prev + 1) % banners.length)}
            >
              <ChevronRight className="size-4" />
            </Button>
          </>
        ) : null}
      </div>

      {banners.length > 1 ? (
        <div className="flex items-center justify-center gap-2 border-t border-border bg-card py-2.5">
          {banners.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              aria-label={`View banner ${idx + 1}`}
              onClick={() => setActiveIndex(idx)}
              className={cn(
                "h-2 rounded-full transition-all cursor-pointer",
                idx === safeIndex ? "w-6 bg-primary" : "w-2 bg-muted-foreground/40",
              )}
            />
          ))}
        </div>
      ) : null}
    </section>
  );
}
