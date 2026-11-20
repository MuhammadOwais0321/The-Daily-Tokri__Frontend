"use client";

import Link from "next/link";
import {
  ArrowRight,
  Flag,
  Gift,
  MoonStar,
  Snowflake,
  Sparkles,
  Sun,
  Tag,
} from "lucide-react";
import { useActiveTheme } from "@/hooks/use-active-theme";
import { publicRoutes } from "@/lib/routes/routes";

function ThemeEventIcon({ themeId }: { themeId: string }) {
  switch (themeId) {
    case "ramadan":
    case "qurbani-eid":
      return <MoonStar className="size-4 shrink-0" />;
    case "pakistan-day":
      return <Flag className="size-4 shrink-0" />;
    case "winter":
      return <Snowflake className="size-4 shrink-0" />;
    case "summer":
      return <Sun className="size-4 shrink-0" />;
    case "christmas":
      return <Gift className="size-4 shrink-0" />;
    case "discount-sale":
      return <Tag className="size-4 shrink-0" />;
    default:
      return <Sparkles className="size-4 shrink-0" />;
  }
}

export interface ThemeEventBannerProps {
  showShopCta?: boolean;
}

/**
 * Top storefront ribbon announcing the active event or seasonal campaign theme.
 */
export function ThemeEventBanner({ showShopCta = true }: ThemeEventBannerProps) {
  const { theme } = useActiveTheme();

  if (!theme.eventBanner) {
    return null;
  }

  return (
    <div className="relative overflow-hidden border-b border-primary/20 bg-primary text-primary-foreground">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage: `url("${theme.images.pattern}")`,
          backgroundRepeat: "repeat",
          backgroundSize: "112px 112px",
        }}
      />
      <div className="relative mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-3 gap-y-1 px-6 py-2 text-xs sm:justify-between">
        <div className="flex flex-wrap items-center justify-center gap-2 text-center sm:justify-start sm:text-left">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-foreground/15 px-2.5 py-0.5 font-semibold tracking-wide">
            <ThemeEventIcon themeId={theme.id} />
            {theme.eventBanner.tag}
          </span>
          <span className="font-medium text-primary-foreground/95">
            {theme.eventBanner.message}
          </span>
        </div>

        {showShopCta ? (
          <Link
            href={publicRoutes.shop}
            className="inline-flex items-center gap-1 font-semibold text-primary-foreground underline-offset-4 hover:underline"
          >
            Shop Now
            <ArrowRight className="size-3.5" />
          </Link>
        ) : null}
      </div>
    </div>
  );
}
