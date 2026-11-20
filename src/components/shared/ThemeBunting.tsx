"use client";

import { useActiveTheme } from "@/hooks/use-active-theme";
import { cn } from "@/lib/utils";

export interface ThemeBuntingProps {
  /** Explicit bunting asset override (used in admin preview cards). */
  buntingUrl?: string;
  className?: string;
}

/**
 * Seamless horizontally-repeating hanging festive bunting ("leriyan") strip
 * driven by the active event theme.
 */
export function ThemeBunting({ buntingUrl, className }: ThemeBuntingProps) {
  const { theme } = useActiveTheme();
  const resolvedUrl = buntingUrl ?? theme.images.bunting;

  if (!resolvedUrl) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none h-9 w-full select-none", className)}
      style={{
        backgroundImage: `url("${resolvedUrl}")`,
        backgroundRepeat: "repeat-x",
        backgroundPosition: "top left",
        backgroundSize: "auto 100%",
      }}
    />
  );
}
