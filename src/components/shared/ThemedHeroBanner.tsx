"use client";

import * as React from "react";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { useActiveTheme } from "@/hooks/use-active-theme";
import { cn } from "@/lib/utils";

export interface ThemedHeroBannerProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  className?: string;
}

/**
 * Storefront hero banner showcasing the active theme's hero imagery,
 * repeating pattern overlay, and event greeting.
 */
export function ThemedHeroBanner({
  title,
  subtitle,
  actions,
  className,
}: ThemedHeroBannerProps) {
  const { theme } = useActiveTheme();

  return (
    <section
      className={cn(
        "relative overflow-hidden rounded-lg border border-primary/25 bg-card text-card-foreground shadow-sm",
        className,
      )}
    >
      <div className="relative h-52 w-full overflow-hidden bg-muted sm:h-60">
        <Image
          src={theme.images.hero}
          alt={`${theme.name} storefront banner`}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 1152px"
          unoptimized={theme.images.hero.endsWith(".svg")}
          className="object-cover"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            backgroundImage: `url("${theme.images.pattern}")`,
            backgroundRepeat: "repeat",
            backgroundSize: "120px 120px",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/45 to-transparent" />

        <div className="absolute right-6 bottom-5 left-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="default">
                {theme.eventBanner?.tag ?? theme.name}
              </Badge>
              {theme.category === "event" ? (
                <Badge variant="secondary">Event Theme</Badge>
              ) : null}
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {title}
            </h1>
            <p className="text-sm text-muted-foreground">
              {theme.eventBanner?.message ?? subtitle}
            </p>
            {theme.eventBanner?.message && subtitle ? (
              <p className="text-xs text-muted-foreground">{subtitle}</p>
            ) : null}
          </div>

          {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
        </div>
      </div>
    </section>
  );
}
