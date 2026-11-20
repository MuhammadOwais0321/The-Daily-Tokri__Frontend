"use client";

import { useActiveTheme } from "@/hooks/use-active-theme";
import { cn } from "@/lib/utils";

/**
 * Full-viewport subtle repeating pattern backdrop driven by the active theme's
 * `pattern.svg` so seasonal/event motifs are visible across every page.
 */
export function ThemePageBackdrop() {
  const { theme } = useActiveTheme();
  const isDefault = theme.id === "default";

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none fixed inset-0 -z-10 transition-opacity duration-300",
        isDefault ? "opacity-35" : "opacity-80",
      )}
      style={{
        backgroundImage: `url("${theme.images.pattern}")`,
        backgroundRepeat: "repeat",
        backgroundSize: "160px 160px",
      }}
    />
  );
}
