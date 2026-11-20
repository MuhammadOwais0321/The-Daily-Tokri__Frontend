"use client";

import * as React from "react";
import Image from "next/image";
import { Check, Sparkles } from "lucide-react";
import { ThemeBunting } from "@/components/shared/ThemeBunting";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { ThemeCategory, ThemeConfig } from "@/lib/themes";
import { cn } from "@/lib/utils";

const CATEGORY_LABELS: Record<ThemeCategory, string> = {
  default: "Default",
  event: "Event Theme",
  "non-event": "Non-Event",
};

const CATEGORY_BADGE_VARIANTS: Record<
  ThemeCategory,
  "success" | "info" | "secondary"
> = {
  default: "success",
  event: "info",
  "non-event": "secondary",
};

export interface ThemePreviewCardProps {
  theme: ThemeConfig;
  isActiveOnServer: boolean;
  isSelected: boolean;
  onSelect: (themeId: string) => void;
  disabled?: boolean;
}

/**
 * Displays a theme's hero/pattern assets, token-scoped live UI preview,
 * and semantic color swatches without hardcoding color classes.
 */
export function ThemePreviewCard({
  theme,
  isActiveOnServer,
  isSelected,
  onSelect,
  disabled = false,
}: ThemePreviewCardProps) {
  const scopedThemeVars = theme.colors as unknown as React.CSSProperties;

  return (
    <Card
      className={cn(
        "flex flex-col overflow-hidden transition-shadow",
        isSelected && "ring-2 ring-primary ring-offset-2 ring-offset-background",
      )}
    >
      {/* Visual hero + pattern preview */}
      <div
        style={scopedThemeVars}
        className="relative h-36 w-full overflow-hidden border-b border-border bg-background"
      >
        <Image
          src={theme.images.hero}
          alt={`${theme.name} theme preview`}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          unoptimized={theme.images.hero.endsWith(".svg")}
          className="object-cover"
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-35"
          style={{
            backgroundImage: `url("${theme.images.pattern}")`,
            backgroundRepeat: "repeat",
            backgroundSize: "96px 96px",
          }}
        />
        {theme.images.bunting ? (
          <div className="pointer-events-none absolute top-0 right-0 left-0">
            <ThemeBunting buntingUrl={theme.images.bunting} className="h-7" />
          </div>
        ) : null}
        <div className="absolute bottom-3 left-3 flex items-center gap-2">
          <Badge variant={CATEGORY_BADGE_VARIANTS[theme.category]}>
            {CATEGORY_LABELS[theme.category]}
          </Badge>
          {isActiveOnServer ? (
            <Badge variant="default" className="gap-1">
              <Sparkles className="size-3" />
              Live
            </Badge>
          ) : null}
        </div>
      </div>

      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base">{theme.name}</CardTitle>
          <span className="rounded bg-muted px-2 py-0.5 font-mono text-xs text-muted-foreground">
            {theme.id}
          </span>
        </div>
        <CardDescription className="line-clamp-2 text-xs">
          {theme.description}
        </CardDescription>
      </CardHeader>

      <CardContent className="flex-1 space-y-4">
        {/* Scoped mini UI preview using semantic tokens from this theme */}
        <div
          style={scopedThemeVars}
          className="rounded-md border border-border bg-background p-3 text-foreground"
        >
          <div className="flex items-center justify-between gap-2 rounded bg-card p-2 border border-border">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-card-foreground">
                Storefront Sample
              </p>
              <p className="text-xs text-muted-foreground">Fresh groceries</p>
            </div>
            <span className="inline-flex items-center rounded bg-primary px-2 py-1 text-xs font-medium text-primary-foreground">
              Shop
            </span>
          </div>

          {/* Color swatches rendered via semantic token classes inside scoped theme */}
          <div className="mt-3 flex items-center gap-2" aria-label="Theme color swatches">
            <span
              title={`Background: ${theme.colors["--background"]}`}
              className="size-5 rounded-full border border-border bg-background"
            />
            <span
              title={`Primary: ${theme.colors["--primary"]}`}
              className="size-5 rounded-full border border-border bg-primary"
            />
            <span
              title={`Secondary: ${theme.colors["--secondary"]}`}
              className="size-5 rounded-full border border-border bg-secondary"
            />
            <span
              title={`Accent: ${theme.colors["--accent"]}`}
              className="size-5 rounded-full border border-border bg-accent"
            />
            <span
              title={`Foreground: ${theme.colors["--foreground"]}`}
              className="size-5 rounded-full border border-border bg-foreground"
            />
            <span className="ml-auto font-mono text-xs text-muted-foreground">
              {theme.colors["--primary"]}
            </span>
          </div>
        </div>

        <p className="text-xs text-muted-foreground">{theme.usageNote}</p>
      </CardContent>

      <CardFooter className="pt-0">
        <Button
          type="button"
          variant={isSelected ? "default" : "outline"}
          className="w-full"
          disabled={disabled}
          onClick={() => onSelect(theme.id)}
        >
          {isSelected ? (
            <>
              <Check className="size-4" />
              Selected
            </>
          ) : (
            "Select Theme"
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
