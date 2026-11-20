"use client";

import * as React from "react";
import { useState } from "react";
import { LoaderCircle, Palette, Save } from "lucide-react";
import { ErrorState } from "@/components/shared/ErrorState";
import { PageHeader } from "@/components/shared/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DEFAULT_THEME_ID,
  getThemeConfig,
  THEME_LIST,
  type ThemeCategory,
} from "@/lib/themes";
import { updateThemeSchema } from "@/modules/zod/theme.model";
import { toastError } from "@/lib/toast";
import { useUpdateTheme } from "@/services/theme/mutations";
import { useGetActiveTheme } from "@/services/theme/queries";
import { ThemePreviewCard } from "./ThemePreviewCard";

type FilterTab = "all" | ThemeCategory;

const FILTER_TABS: readonly { id: FilterTab; label: string }[] = [
  { id: "all", label: "All Themes" },
  { id: "default", label: "Default" },
  { id: "event", label: "Event Themes (6)" },
  { id: "non-event", label: "Non-Event (3)" },
];

export function ThemeManagementView() {
  const { data, isLoading, isError, error, refetch } = useGetActiveTheme();
  const updateThemeMutation = useUpdateTheme();

  const serverThemeId = data?.activeTheme ?? DEFAULT_THEME_ID;
  const [draftThemeId, setDraftThemeId] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<FilterTab>("all");

  const selectedThemeId = draftThemeId ?? serverThemeId;
  const activeThemeConfig = getThemeConfig(serverThemeId);
  const selectedThemeConfig = getThemeConfig(selectedThemeId);
  const hasUnsavedChanges = selectedThemeId !== serverThemeId;

  const filteredThemes =
    activeFilter === "all"
      ? THEME_LIST
      : THEME_LIST.filter((item) => item.category === activeFilter);

  const handleSaveTheme = () => {
    const parsed = updateThemeSchema.safeParse({ activeTheme: selectedThemeId });
    if (!parsed.success) {
      toastError("Invalid theme", parsed.error.issues[0]?.message ?? "Invalid theme ID");
      return;
    }
    updateThemeMutation.mutate(parsed.data, {
      onSuccess: () => setDraftThemeId(null),
    });
  };

  if (isLoading) {
    return (
      <main className="space-y-6">
        <PageHeader
          title="Theme Settings"
          description="Select and preview the active storefront theme."
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Skeleton key={idx} className="h-80 w-full rounded-lg" />
          ))}
        </div>
      </main>
    );
  }

  if (isError) {
    return (
      <main className="space-y-6">
        <PageHeader
          title="Theme Settings"
          description="Select and preview the active storefront theme."
        />
        <ErrorState
          title="Could not load theme settings"
          message={error.message}
          onRetry={() => void refetch()}
        />
      </main>
    );
  }

  return (
    <main className="space-y-6">
      <PageHeader
        title="Theme Settings"
        description="Choose from 9 event and non-event themes or the year-round default."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {hasUnsavedChanges ? (
              <Button
                type="button"
                variant="outline"
                disabled={updateThemeMutation.isPending}
                onClick={() => setDraftThemeId(null)}
              >
                Reset
              </Button>
            ) : null}
            <Button
              type="button"
              variant="cta"
              disabled={!hasUnsavedChanges || updateThemeMutation.isPending}
              onClick={handleSaveTheme}
            >
              {updateThemeMutation.isPending ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : (
                <Save className="size-4" />
              )}
              Save Active Theme
            </Button>
          </div>
        }
      />

      {/* Current active vs pending summary bar */}
      <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-md bg-primary/10 text-primary">
            <Palette className="size-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-medium text-foreground">
                Current Live Theme:
              </span>
              <Badge variant="success">{activeThemeConfig.name}</Badge>
              {hasUnsavedChanges ? (
                <Badge variant="warning">
                  Pending Selection: {selectedThemeConfig.name}
                </Badge>
              ) : null}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Changes apply store-wide on save via <code>PATCH /admin/theme</code>.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {FILTER_TABS.map((tab) => (
            <Button
              key={tab.id}
              type="button"
              size="sm"
              variant={activeFilter === tab.id ? "default" : "outline"}
              onClick={() => setActiveFilter(tab.id)}
            >
              {tab.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Theme preview grid */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filteredThemes.map((theme) => (
          <ThemePreviewCard
            key={theme.id}
            theme={theme}
            isActiveOnServer={theme.id === serverThemeId}
            isSelected={theme.id === selectedThemeId}
            disabled={updateThemeMutation.isPending}
            onSelect={setDraftThemeId}
          />
        ))}
      </div>
    </main>
  );
}
