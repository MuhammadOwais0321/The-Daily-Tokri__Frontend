"use client";

import { useMemo, useState } from "react";
import { ChevronDown, ChevronRight, FolderTree } from "lucide-react";
import { ErrorState } from "@/components/shared/ErrorState";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useGetPublicCategoryTree } from "@/services/categories/queries";
import type { ICategoryTreeNode } from "@/services/categories/types";

export interface ShopCategorySidebarProps {
  selectedCategoryId: string;
  onSelectCategory: (categoryId: string) => void;
}

function findAncestorIds(
  nodes: ICategoryTreeNode[],
  targetId: string,
  trail: string[] = [],
): string[] | null {
  for (const node of nodes) {
    if (node.id === targetId) {
      return [...trail, node.id];
    }
    if (node.children.length > 0) {
      const found = findAncestorIds(node.children, targetId, [...trail, node.id]);
      if (found) return found;
    }
  }
  return null;
}

function SidebarTreeNode({
  node,
  selectedCategoryId,
  expandedIds,
  onToggleExpand,
  onSelectCategory,
}: {
  node: ICategoryTreeNode;
  selectedCategoryId: string;
  expandedIds: Set<string>;
  onToggleExpand: (id: string) => void;
  onSelectCategory: (id: string) => void;
}) {
  const hasChildren = node.children.length > 0;
  const isExpanded = expandedIds.has(node.id);
  const isSelected = selectedCategoryId === node.id;

  const indentClass =
    node.depth === 0 ? "pl-1" : node.depth === 1 ? "pl-5" : "pl-9";

  return (
    <div>
      <div className={cn("flex items-center gap-1 py-0.5", indentClass)}>
        {hasChildren ? (
          <button
            type="button"
            aria-label={isExpanded ? `Collapse ${node.name}` : `Expand ${node.name}`}
            onClick={() => onToggleExpand(node.id)}
            className="flex size-6 shrink-0 items-center justify-center rounded text-muted-foreground hover:bg-accent hover:text-accent-foreground cursor-pointer"
          >
            {isExpanded ? (
              <ChevronDown className="size-3.5" />
            ) : (
              <ChevronRight className="size-3.5" />
            )}
          </button>
        ) : (
          <span className="size-6 shrink-0" aria-hidden="true" />
        )}

        <button
          type="button"
          onClick={() => {
            onSelectCategory(node.id);
            if (hasChildren && !isExpanded) {
              onToggleExpand(node.id);
            }
          }}
          className={cn(
            "flex-1 truncate rounded-md px-2 py-1.5 text-left text-sm transition-colors cursor-pointer",
            isSelected
              ? "bg-primary font-semibold text-primary-foreground"
              : "text-foreground hover:bg-accent hover:text-accent-foreground",
          )}
        >
          {node.name}
        </button>
      </div>

      {hasChildren && isExpanded
        ? node.children.map((child) => (
            <SidebarTreeNode
              key={child.id}
              node={child}
              selectedCategoryId={selectedCategoryId}
              expandedIds={expandedIds}
              onToggleExpand={onToggleExpand}
              onSelectCategory={onSelectCategory}
            />
          ))
        : null}
    </div>
  );
}

export function ShopCategorySidebar({
  selectedCategoryId,
  onSelectCategory,
}: ShopCategorySidebarProps) {
  const [manualExpanded, setManualExpanded] = useState<Set<string>>(new Set());
  const { data: treeNodes = [], isLoading, isError, error, refetch } =
    useGetPublicCategoryTree();

  const ancestorIds = useMemo(() => {
    if (!selectedCategoryId) return [];
    return findAncestorIds(treeNodes, selectedCategoryId) ?? [];
  }, [treeNodes, selectedCategoryId]);

  const expandedIds = useMemo(() => {
    const combined = new Set(manualExpanded);
    for (const id of ancestorIds) {
      combined.add(id);
    }
    return combined;
  }, [manualExpanded, ancestorIds]);

  const toggleExpand = (id: string) => {
    setManualExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <aside className="rounded-lg border border-border bg-card p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-card-foreground">
          <FolderTree className="size-4 text-primary" />
          Categories
        </h2>
        {selectedCategoryId ? (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="h-7 px-2 text-xs"
            onClick={() => onSelectCategory("")}
          >
            Reset
          </Button>
        ) : null}
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Skeleton key={idx} className="h-7 w-full" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState
          title="Could not load categories"
          message={error.message}
          onRetry={() => void refetch()}
        />
      ) : (
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => onSelectCategory("")}
            className={cn(
              "w-full rounded-md px-2.5 py-1.5 text-left text-sm transition-colors cursor-pointer",
              !selectedCategoryId
                ? "bg-primary font-semibold text-primary-foreground"
                : "text-foreground hover:bg-accent hover:text-accent-foreground",
            )}
          >
            All Categories
          </button>

          {treeNodes.map((root) => (
            <SidebarTreeNode
              key={root.id}
              node={root}
              selectedCategoryId={selectedCategoryId}
              expandedIds={expandedIds}
              onToggleExpand={toggleExpand}
              onSelectCategory={onSelectCategory}
            />
          ))}
        </div>
      )}
    </aside>
  );
}
