"use client";

import * as React from "react";
import { useRef, useState } from "react";
import Image from "next/image";
import { ImagePlus, Pencil, Plus, Trash2, X } from "lucide-react";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { PageHeader } from "@/components/shared/PageHeader";
import { Pagination } from "@/components/shared/Pagination";
import { SearchInput } from "@/components/shared/SearchInput";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { TableSkeleton } from "@/components/shared/TableSkeleton";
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
  useDeleteBrand,
  useDeleteBrandLogo,
  useUploadBrandLogo,
} from "@/services/brands/mutations";
import { useGetAdminBrands } from "@/services/brands/queries";
import { MAX_BRAND_LOGO_SIZE, type IBrand } from "@/services/brands/types";
import { BrandFormDialog } from "./BrandFormDialog";

export function AdminBrandsView() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">(
    "all",
  );

  const [formOpen, setFormOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState<IBrand | null>(null);
  const [deletingBrand, setDeletingBrand] = useState<IBrand | null>(null);
  const [uploadTargetId, setUploadTargetId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const queryParams = {
    page,
    limit: 10,
    search: search || undefined,
    isActive:
      statusFilter === "all" ? undefined : statusFilter === "active",
  };

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetAdminBrands(queryParams);

  const deleteMutation = useDeleteBrand();
  const uploadLogoMutation = useUploadBrandLogo();
  const deleteLogoMutation = useDeleteBrandLogo();

  const brands = data?.data ?? [];
  const meta = data?.meta;

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const triggerLogoUpload = (brandId: string) => {
    setUploadTargetId(brandId);
    fileInputRef.current?.click();
  };

  const handleLogoFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    const targetId = uploadTargetId;
    setUploadTargetId(null);
    if (!file || !targetId) return;

    const validationError = validateImageFile(file, MAX_BRAND_LOGO_SIZE);
    if (validationError) {
      toastError("Invalid logo", validationError);
      return;
    }

    uploadLogoMutation.mutate({ id: targetId, logo: file });
  };

  return (
    <main className="space-y-6">
      <PageHeader
        title="Brands"
        description="Manage product brands, brand logos, and active availability."
        actions={
          <Button
            type="button"
            variant="cta"
            onClick={() => {
              setEditingBrand(null);
              setFormOpen(true);
            }}
          >
            <Plus className="size-4" />
            Add Brand
          </Button>
        }
      />

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="sr-only"
        onChange={handleLogoFileChange}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput
          value={search}
          onSearchChange={handleSearchChange}
          placeholder="Search brands..."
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

        {isFetching && !isLoading ? (
          <span className="text-xs text-muted-foreground sm:ml-auto">
            Refreshing...
          </span>
        ) : null}
      </div>

      {isLoading ? (
        <TableSkeleton rows={6} columns={5} />
      ) : isError ? (
        <ErrorState
          title="Could not load brands"
          message={error.message}
          onRetry={() => void refetch()}
        />
      ) : brands.length === 0 ? (
        <EmptyState
          title="No brands found"
          message="Create a brand to organize and label products in your store."
          action={
            <Button
              type="button"
              variant="cta"
              onClick={() => {
                setEditingBrand(null);
                setFormOpen(true);
              }}
            >
              <Plus className="size-4" />
              Create Brand
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          <div className="rounded-lg border border-border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Brand</TableHead>
                  <TableHead>Slug</TableHead>
                  <TableHead>Products</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {brands.map((brand) => (
                  <TableRow key={brand.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="relative size-10 shrink-0 overflow-hidden rounded-md border border-border bg-muted">
                          {brand.logoUrl ? (
                            <Image
                              src={brand.logoUrl}
                              alt={brand.name}
                              fill
                              unoptimized
                              className="object-contain p-1"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                              No img
                            </div>
                          )}
                        </div>
                        <span className="font-medium text-foreground">
                          {brand.name}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {brand.slug}
                    </TableCell>
                    <TableCell className="text-sm">{brand.productCount}</TableCell>
                    <TableCell>
                      <StatusBadge
                        status={brand.isActive ? "ACTIVE" : "INACTIVE"}
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1.5">
                        <Button
                          type="button"
                          size="icon"
                          variant="outline"
                          title="Upload logo"
                          aria-label={`Upload logo for ${brand.name}`}
                          disabled={uploadLogoMutation.isPending}
                          onClick={() => triggerLogoUpload(brand.id)}
                        >
                          <ImagePlus className="size-4" />
                        </Button>
                        {brand.logoUrl ? (
                          <Button
                            type="button"
                            size="icon"
                            variant="outline"
                            title="Remove logo"
                            aria-label={`Remove logo for ${brand.name}`}
                            disabled={deleteLogoMutation.isPending}
                            onClick={() => deleteLogoMutation.mutate(brand.id)}
                          >
                            <X className="size-4" />
                          </Button>
                        ) : null}
                        <Button
                          type="button"
                          size="icon"
                          variant="outline"
                          title="Edit brand"
                          aria-label={`Edit ${brand.name}`}
                          onClick={() => {
                            setEditingBrand(brand);
                            setFormOpen(true);
                          }}
                        >
                          <Pencil className="size-4" />
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="destructive"
                          title="Delete brand"
                          aria-label={`Delete ${brand.name}`}
                          onClick={() => setDeletingBrand(brand)}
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
              itemLabel="brands"
            />
          ) : null}
        </div>
      )}

      {formOpen ? (
        <BrandFormDialog
          key={editingBrand?.id ?? "new"}
          open={formOpen}
          onOpenChange={setFormOpen}
          brand={editingBrand}
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(deletingBrand)}
        onOpenChange={(open) => {
          if (!open) setDeletingBrand(null);
        }}
        onConfirm={() => {
          if (!deletingBrand) return;
          deleteMutation.mutate(deletingBrand.id, {
            onSuccess: () => setDeletingBrand(null),
          });
        }}
        destructive
        isPending={deleteMutation.isPending}
        title="Delete brand?"
        description={`Delete "${deletingBrand?.name ?? ""}"? Brands linked to existing products cannot be deleted.`}
        confirmLabel="Delete Brand"
      />
    </main>
  );
}
