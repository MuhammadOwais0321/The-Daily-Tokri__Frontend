"use client";

import * as React from "react";
import { useMemo, useState } from "react";
import Image from "next/image";
import {
  ChevronDown,
  ChevronRight,
  ChevronsDownUp,
  ChevronsUpDown,
  FolderPlus,
  ImagePlus,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { SearchInput } from "@/components/shared/SearchInput";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { TableSkeleton } from "@/components/shared/TableSkeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useGetAdminCategoryTree } from "@/services/categories/queries";
import {
  CATEGORY_MAX_DEPTH,
  type ICategory,
  type ICategoryTreeNode,
} from "@/services/categories/types";

export interface CategoryTreeViewProps {
  onAddRoot: () => void;
  onAddSubcategory: (parent: ICategory) => void;
  onEdit: (category: ICategory) => void;
  onDelete: (category: ICategory) => void;
  onUploadImage: (categoryId: string) => void;
  onRemoveImage: (categoryId: string) => void;
  isRemovingImage?: boolean;
}

function collectExpandableIds(nodes: ICategoryTreeNode[]): string[] {
  const ids: string[] = [];
  for (const node of nodes) {
    if (node.children.length > 0) {
      ids.push(node.id);
      ids.push(...collectExpandableIds(node.children));
    }
  }
  return ids;
}

function filterTree(
  nodes: ICategoryTreeNode[],
  term: string,
): { filtered: ICategoryTreeNode[]; matchedParentIds: string[] } {
  const q = term.trim().toLowerCase();
  if (!q) {
    return { filtered: nodes, matchedParentIds: [] };
  }

  const matchedParentIds: string[] = [];

  const walk = (items: ICategoryTreeNode[]): ICategoryTreeNode[] => {
    const result: ICategoryTreeNode[] = [];
    for (const node of items) {
      const selfMatches =
        node.name.toLowerCase().includes(q) ||
        node.slug.toLowerCase().includes(q) ||
        (node.description?.toLowerCase().includes(q) ?? false);

      const filteredChildren = walk(node.children);

      if (selfMatches || filteredChildren.length > 0) {
        if (filteredChildren.length > 0) {
          matchedParentIds.push(node.id);
        }
        result.push({
          ...node,
          children: selfMatches && filteredChildren.length === 0
            ? node.children
            : filteredChildren,
        });
      }
    }
    return result;
  };

  return { filtered: walk(nodes), matchedParentIds };
}

function TreeNodeRow({
  node,
  expandedIds,
  onToggleExpand,
  onAddSubcategory,
  onEdit,
  onDelete,
  onUploadImage,
  onRemoveImage,
  isRemovingImage,
}: {
  node: ICategoryTreeNode;
  expandedIds: Set<string>;
  onToggleExpand: (id: string) => void;
  onAddSubcategory: (parent: ICategory) => void;
  onEdit: (category: ICategory) => void;
  onDelete: (category: ICategory) => void;
  onUploadImage: (categoryId: string) => void;
  onRemoveImage: (categoryId: string) => void;
  isRemovingImage?: boolean;
}) {
  const hasChildren = node.children.length > 0;
  const isExpanded = expandedIds.has(node.id);
  const canHaveChildren =
    node.depth < CATEGORY_MAX_DEPTH && (node.productCount ?? 0) === 0;

  const indentClass =
    node.depth === 0 ? "pl-3" : node.depth === 1 ? "pl-10" : "pl-16";

  return (
    <>
      <div
        className={cn(
          "flex flex-col gap-3 border-b border-border py-3 pr-4 transition-colors last:border-b-0 hover:bg-muted/30 sm:flex-row sm:items-center sm:justify-between",
          indentClass,
        )}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          {hasChildren ? (
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="size-7 shrink-0"
              aria-label={isExpanded ? `Collapse ${node.name}` : `Expand ${node.name}`}
              aria-expanded={isExpanded}
              onClick={() => onToggleExpand(node.id)}
            >
              {isExpanded ? (
                <ChevronDown className="size-4" />
              ) : (
                <ChevronRight className="size-4" />
              )}
            </Button>
          ) : (
            <span
              className="flex size-7 shrink-0 items-center justify-center text-muted-foreground"
              aria-hidden="true"
            >
              <span className="size-1.5 rounded-full bg-border" />
            </span>
          )}

          <div className="relative size-9 shrink-0 overflow-hidden rounded-md border border-border bg-muted">
            {node.imageUrl ? (
              <Image
                src={node.imageUrl}
                alt={node.name}
                fill
                unoptimized
                className="object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                L{node.depth}
              </div>
            )}
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-medium text-foreground">{node.name}</span>
              <Badge variant="secondary">L{node.depth}</Badge>
              {node.bestCategory ? <Badge variant="info">Featured</Badge> : null}
              {node.isLeaf ? <Badge variant="outline">Leaf</Badge> : null}
              <StatusBadge status={node.isActive ? "ACTIVE" : "INACTIVE"} />
            </div>
            <p className="truncate font-mono text-xs text-muted-foreground">
              {node.slug}
              {hasChildren
                ? ` · ${node.children.length} ${node.children.length === 1 ? "subcategory" : "subcategories"}`
                : ""}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
          {canHaveChildren ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              title="Add subcategory"
              onClick={() => onAddSubcategory(node)}
            >
              <FolderPlus className="size-3.5" />
              Add Sub
            </Button>
          ) : null}
          <Button
            type="button"
            size="icon"
            variant="outline"
            title="Upload image"
            aria-label={`Upload image for ${node.name}`}
            onClick={() => onUploadImage(node.id)}
          >
            <ImagePlus className="size-4" />
          </Button>
          {node.imageUrl ? (
            <Button
              type="button"
              size="icon"
              variant="outline"
              title="Remove image"
              aria-label={`Remove image for ${node.name}`}
              disabled={isRemovingImage}
              onClick={() => onRemoveImage(node.id)}
            >
              <X className="size-4" />
            </Button>
          ) : null}
          <Button
            type="button"
            size="icon"
            variant="outline"
            title="Edit category"
            aria-label={`Edit ${node.name}`}
            onClick={() => onEdit(node)}
          >
            <Pencil className="size-4" />
          </Button>
          <Button
            type="button"
            size="icon"
            variant="destructive"
            title="Delete category"
            aria-label={`Delete ${node.name}`}
            onClick={() => onDelete(node)}
          >
            <Trash2 className="size-4" />
          </Button>
        </div>
      </div>

      {hasChildren && isExpanded
        ? node.children.map((child) => (
            <TreeNodeRow
              key={child.id}
              node={child}
              expandedIds={expandedIds}
              onToggleExpand={onToggleExpand}
              onAddSubcategory={onAddSubcategory}
              onEdit={onEdit}
              onDelete={onDelete}
              onUploadImage={onUploadImage}
              onRemoveImage={onRemoveImage}
              isRemovingImage={isRemovingImage}
            />
          ))
        : null}
    </>
  );
}

export function CategoryTreeView({
  onAddRoot,
  onAddSubcategory,
  onEdit,
  onDelete,
  onUploadImage,
  onRemoveImage,
  isRemovingImage,
}: CategoryTreeViewProps) {
  const [search, setSearch] = useState("");
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(new Set());

  const {
    data: treeNodes = [],
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetAdminCategoryTree(false);

  const allExpandableIds = useMemo(
    () => collectExpandableIds(treeNodes),
    [treeNodes],
  );

  const { filtered, matchedParentIds } = useMemo(
    () => filterTree(treeNodes, search),
    [treeNodes, search],
  );

  // Default to expanded tree; auto-expand matching branches during search
  const expandedIds = useMemo(() => {
    if (search.trim()) {
      return new Set(matchedParentIds);
    }
    const next = new Set(allExpandableIds);
    for (const id of collapsedIds) {
      next.delete(id);
    }
    return next;
  }, [allExpandableIds, collapsedIds, matchedParentIds, search]);

  const handleToggleExpand = (id: string) => {
    setCollapsedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleExpandAll = () => setCollapsedIds(new Set());
  const handleCollapseAll = () => setCollapsedIds(new Set(allExpandableIds));

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchInput
          value={search}
          onSearchChange={setSearch}
          placeholder="Search inside category tree..."
          className="sm:w-72"
        />

        <div className="flex flex-wrap items-center gap-2">
          {isFetching && !isLoading ? (
            <span className="text-xs text-muted-foreground">Refreshing...</span>
          ) : null}
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={allExpandableIds.length === 0}
            onClick={handleExpandAll}
          >
            <ChevronsUpDown className="size-4" />
            Expand All
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={allExpandableIds.length === 0}
            onClick={handleCollapseAll}
          >
            <ChevronsDownUp className="size-4" />
            Collapse All
          </Button>
        </div>
      </div>

      {isLoading ? (
        <TableSkeleton rows={6} columns={4} />
      ) : isError ? (
        <ErrorState
          title="Could not load category tree"
          message={error.message}
          onRetry={() => void refetch()}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          title={search.trim() ? "No matching categories" : "No categories found"}
          message={
            search.trim()
              ? "Try a different search term or clear the search box."
              : "Create a root category to start building your hierarchy."
          }
          action={
            !search.trim() ? (
              <Button type="button" variant="cta" onClick={onAddRoot}>
                <Plus className="size-4" />
                Create Category
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          {filtered.map((root) => (
            <TreeNodeRow
              key={root.id}
              node={root}
              expandedIds={expandedIds}
              onToggleExpand={handleToggleExpand}
              onAddSubcategory={onAddSubcategory}
              onEdit={onEdit}
              onDelete={onDelete}
              onUploadImage={onUploadImage}
              onRemoveImage={onRemoveImage}
              isRemovingImage={isRemovingImage}
            />
          ))}
        </div>
      )}
    </div>
  );
}
