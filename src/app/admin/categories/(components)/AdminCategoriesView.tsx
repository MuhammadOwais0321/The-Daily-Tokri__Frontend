"use client";

import * as React from "react";
import { useRef, useState } from "react";
import Image from "next/image";
import { FolderTree, ImagePlus, List, Pencil, Plus, Trash2, X } from "lucide-react";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { PageHeader } from "@/components/shared/PageHeader";
import { Pagination } from "@/components/shared/Pagination";
import { SearchInput } from "@/components/shared/SearchInput";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { TableSkeleton } from "@/components/shared/TableSkeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { validateImageFile } from "@/lib/image-upload";
import { toastError } from "@/lib/toast";
import {
  useDeleteCategory,
  useDeleteCategoryImage,
  useUploadCategoryImage,
} from "@/services/categories/mutations";
import { useGetAdminCategories } from "@/services/categories/queries";
import {
  MAX_CATEGORY_IMAGE_SIZE,
  type ICategory,
} from "@/services/categories/types";
import { CategoryFormDialog } from "./CategoryFormDialog";
import { CategoryTreeView } from "./CategoryTreeView";

export function AdminCategoriesView() {
  const [viewMode, setViewMode] = useState<"table" | "tree">("table");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [depthFilter, setDepthFilter] = useState<"all" | "0" | "1" | "2">("all");

  const [formOpen, setFormOpen] = useState(false);
  const [defaultParentId, setDefaultParentId] = useState<string | undefined>(undefined);
  const [editingCategory, setEditingCategory] = useState<ICategory | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<ICategory | null>(null);
  const [uploadTargetId, setUploadTargetId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const queryParams = {
    page,
    limit: 10,
    search: search || undefined,
    isActive:
      statusFilter === "all" ? undefined : statusFilter === "active",
    depth: depthFilter === "all" ? undefined : Number(depthFilter),
  };

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetAdminCategories(queryParams);

  const deleteMutation = useDeleteCategory();
  const uploadImageMutation = useUploadCategoryImage();
  const deleteImageMutation = useDeleteCategoryImage();

  const categories = data?.data ?? [];
  const meta = data?.meta;

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const triggerImageUpload = (categoryId: string) => {
    setUploadTargetId(categoryId);
    fileInputRef.current?.click();
  };

  const handleImageFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    const targetId = uploadTargetId;
    setUploadTargetId(null);
    if (!file || !targetId) return;

    const validationError = validateImageFile(file, MAX_CATEGORY_IMAGE_SIZE);
    if (validationError) {
      toastError("Invalid image", validationError);
      return;
    }

    uploadImageMutation.mutate({ id: targetId, image: file });
  };

  return (
    <main className="space-y-6">
      <PageHeader
        title="Categories"
        description="Manage 3-level category hierarchy (parent -> sub -> leaf)."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div
              className="inline-flex rounded-md border border-border bg-card p-0.5"
              role="group"
              aria-label="Category view mode"
            >
              <Button
                type="button"
                size="sm"
                variant={viewMode === "table" ? "default" : "ghost"}
                onClick={() => setViewMode("table")}
              >
                <List className="size-4" />
                Table
              </Button>
              <Button
                type="button"
                size="sm"
                variant={viewMode === "tree" ? "default" : "ghost"}
                onClick={() => setViewMode("tree")}
              >
                <FolderTree className="size-4" />
                Tree
              </Button>
            </div>
            <Button
              type="button"
              variant="cta"
              onClick={() => {
                setEditingCategory(null);
                setDefaultParentId(undefined);
                setFormOpen(true);
              }}
            >
              <Plus className="size-4" />
              Add Category
            </Button>
          </div>
        }
      />

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="sr-only"
        onChange={handleImageFileChange}
      />

      {viewMode === "tree" ? (
        <CategoryTreeView
          onAddRoot={() => {
            setEditingCategory(null);
            setDefaultParentId(undefined);
            setFormOpen(true);
          }}
          onAddSubcategory={(parent) => {
            setEditingCategory(null);
            setDefaultParentId(parent.id);
            setFormOpen(true);
          }}
          onEdit={(cat) => {
            setEditingCategory(cat);
            setDefaultParentId(undefined);
            setFormOpen(true);
          }}
          onDelete={(cat) => setDeletingCategory(cat)}
          onUploadImage={triggerImageUpload}
          onRemoveImage={(id) => deleteImageMutation.mutate(id)}
          isRemovingImage={deleteImageMutation.isPending}
        />
      ) : (
        <>
          {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput
          value={search}
          onSearchChange={handleSearchChange}
          placeholder="Search categories..."
          className="sm:w-72"
        />

        <Select
          value={statusFilter}
          onValueChange={(val) => {
            setStatusFilter(val as "all" | "active" | "inactive");
            setPage(1);
          }}
        >
          <SelectTrigger className="sm:w-40" aria-label="Filter by status">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={depthFilter}
          onValueChange={(val) => {
            setDepthFilter(val as "all" | "0" | "1" | "2");
            setPage(1);
          }}
        >
          <SelectTrigger className="sm:w-40" aria-label="Filter by level">
            <SelectValue placeholder="Level" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Levels</SelectItem>
            <SelectItem value="0">Level 0 (Root)</SelectItem>
            <SelectItem value="1">Level 1 (Sub)</SelectItem>
            <SelectItem value="2">Level 2 (Leaf)</SelectItem>
          </SelectContent>
        </Select>

        {isFetching && !isLoading ? (
          <span className="text-xs text-muted-foreground sm:ml-auto">
            Refreshing...
          </span>
        ) : null}
      </div>

      {isLoading ? (
        <TableSkeleton rows={6} columns={6} />
      ) : isError ? (
        <ErrorState
          title="Could not load categories"
          message={error.message}
          onRetry={() => void refetch()}
        />
      ) : categories.length === 0 ? (
        <EmptyState
          title="No categories found"
          message="Create a root or child category to organize your product catalog."
          action={
            <Button
              type="button"
              variant="cta"
              onClick={() => {
                setEditingCategory(null);
                setDefaultParentId(undefined);
                setFormOpen(true);
              }}
            >
              <Plus className="size-4" />
              Create Category
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          <div className="rounded-lg border border-border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Category</TableHead>
                  <TableHead>Parent</TableHead>
                  <TableHead>Level</TableHead>
                  <TableHead>Products</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {categories.map((cat) => (
                  <TableRow key={cat.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="relative size-10 shrink-0 overflow-hidden rounded-md border border-border bg-muted">
                          {cat.imageUrl ? (
                            <Image
                              src={cat.imageUrl}
                              alt={cat.name}
                              fill
                              unoptimized
                              className="object-cover"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                              No img
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-medium text-foreground">
                              {cat.name}
                            </span>
                            {cat.bestCategory ? (
                              <Badge variant="info">Featured</Badge>
                            ) : null}
                            {cat.isLeaf ? (
                              <Badge variant="outline">Leaf</Badge>
                            ) : null}
                          </div>
                          <p className="truncate font-mono text-xs text-muted-foreground">
                            {cat.slug}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {cat.parent?.name ?? "—"}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">L{cat.depth}</Badge>
                    </TableCell>
                    <TableCell className="text-sm">{cat.productCount ?? 0}</TableCell>
                    <TableCell>
                      <StatusBadge status={cat.isActive ? "ACTIVE" : "INACTIVE"} />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1.5">
                        <Button
                          type="button"
                          size="icon"
                          variant="outline"
                          title="Upload image"
                          aria-label={`Upload image for ${cat.name}`}
                          onClick={() => triggerImageUpload(cat.id)}
                        >
                          <ImagePlus className="size-4" />
                        </Button>
                        {cat.imageUrl ? (
                          <Button
                            type="button"
                            size="icon"
                            variant="outline"
                            title="Remove image"
                            aria-label={`Remove image for ${cat.name}`}
                            disabled={deleteImageMutation.isPending}
                            onClick={() => deleteImageMutation.mutate(cat.id)}
                          >
                            <X className="size-4" />
                          </Button>
                        ) : null}
                        <Button
                          type="button"
                          size="icon"
                          variant="outline"
                          title="Edit category"
                          aria-label={`Edit ${cat.name}`}
                          onClick={() => {
                            setEditingCategory(cat);
                            setDefaultParentId(undefined);
                            setFormOpen(true);
                          }}
                        >
                          <Pencil className="size-4" />
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="destructive"
                          title="Delete category"
                          aria-label={`Delete ${cat.name}`}
                          onClick={() => setDeletingCategory(cat)}
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {meta ? (
            <Pagination
              currentPage={meta.currentPage}
              totalPages={meta.pages}
              total={meta.total}
              limit={meta.limit}
              onPageChange={setPage}
              itemLabel="categories"
            />
          ) : null}
        </div>
      )}
        </>
      )}

      {formOpen ? (
        <CategoryFormDialog
          key={`${editingCategory?.id ?? "new"}-${defaultParentId ?? "root"}`}
          open={formOpen}
          onOpenChange={setFormOpen}
          category={editingCategory}
          defaultParentId={defaultParentId}
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(deletingCategory)}
        onOpenChange={(open) => {
          if (!open) setDeletingCategory(null);
        }}
        onConfirm={() => {
          if (!deletingCategory) return;
          deleteMutation.mutate(deletingCategory.id, {
            onSuccess: () => setDeletingCategory(null),
          });
        }}
        destructive
        isPending={deleteMutation.isPending}
        title="Delete category?"
        description={`Delete "${deletingCategory?.name ?? ""}"? Categories with subcategories or products cannot be deleted.`}
        confirmLabel="Delete Category"
      />
    </main>
  );
}
