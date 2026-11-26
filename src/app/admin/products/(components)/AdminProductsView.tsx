"use client";

import * as React from "react";
import { useState } from "react";
import Image from "next/image";
import { Image as ImageIcon, Pencil, Plus, ShieldAlert, Trash2 } from "lucide-react";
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
import { useGetAdminBrands } from "@/services/brands/queries";
import { useGetAdminCategories } from "@/services/categories/queries";
import { useGetAdminSuppliers } from "@/services/suppliers/queries";
import { useDeleteProduct } from "@/services/products/mutations";
import { useGetAdminProducts } from "@/services/products/queries";
import type { IAdminProductSummary } from "@/services/products/types";
import { ProductAllergensDialog } from "./ProductAllergensDialog";
import { ProductFormDialog } from "./ProductFormDialog";
import { ProductImagesDialog } from "./ProductImagesDialog";

export function AdminProductsView() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [brandFilter, setBrandFilter] = useState("all");
  const [supplierFilter, setSupplierFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">(
    "all",
  );

  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] =
    useState<IAdminProductSummary | null>(null);
  const [imagesProduct, setImagesProduct] =
    useState<IAdminProductSummary | null>(null);
  const [allergensProduct, setAllergensProduct] =
    useState<IAdminProductSummary | null>(null);
  const [deletingProduct, setDeletingProduct] =
    useState<IAdminProductSummary | null>(null);

  const { data: categoriesData } = useGetAdminCategories({
    isLeaf: true,
    limit: 100,
  });
  const { data: brandsData } = useGetAdminBrands({
    limit: 100,
  });
  const { data: suppliersData } = useGetAdminSuppliers({
    limit: 100,
  });

  const queryParams = {
    page,
    limit: 10,
    q: search || undefined,
    categoryId: categoryFilter === "all" ? undefined : categoryFilter,
    brandId: brandFilter === "all" ? undefined : brandFilter,
    supplierId: supplierFilter === "all" ? undefined : supplierFilter,
    isActive:
      statusFilter === "all" ? undefined : statusFilter === "active",
  };

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetAdminProducts(queryParams);
  const deleteMutation = useDeleteProduct();

  const products = data?.data ?? [];
  const meta = data?.meta;

  return (
    <main className="space-y-6">
      <PageHeader
        title="Products"
        description="Manage store products, pricing, order limits, and product images."
        actions={
          <Button
            type="button"
            variant="cta"
            onClick={() => {
              setEditingProduct(null);
              setFormOpen(true);
            }}
          >
            <Plus className="size-4" />
            Add Product
          </Button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput
          value={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          placeholder="Search name or SKU..."
          className="sm:w-72"
        />

        <Select
          value={categoryFilter}
          onValueChange={(val) => {
            setCategoryFilter(val);
            setPage(1);
          }}
        >
          <SelectTrigger className="sm:w-52" aria-label="Filter by category">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {(categoriesData?.data ?? []).map((cat) => (
              <SelectItem key={cat.id} value={cat.id}>
                {cat.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={brandFilter}
          onValueChange={(val) => {
            setBrandFilter(val);
            setPage(1);
          }}
        >
          <SelectTrigger className="sm:w-44" aria-label="Filter by brand">
            <SelectValue placeholder="All Brands" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Brands</SelectItem>
            {(brandsData?.data ?? []).map((brand) => (
              <SelectItem key={brand.id} value={brand.id}>
                {brand.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={supplierFilter}
          onValueChange={(val) => {
            setSupplierFilter(val);
            setPage(1);
          }}
        >
          <SelectTrigger className="sm:w-44" aria-label="Filter by supplier">
            <SelectValue placeholder="All Suppliers" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Suppliers</SelectItem>
            {(suppliersData?.data ?? []).map((sup) => (
              <SelectItem key={sup.id} value={sup.id}>
                {sup.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={statusFilter}
          onValueChange={(val) => {
            setStatusFilter(val as "all" | "active" | "inactive");
            setPage(1);
          }}
        >
          <SelectTrigger className="sm:w-40" aria-label="Filter by status">
            <SelectValue placeholder="All Status" />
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
        <TableSkeleton rows={6} columns={6} />
      ) : isError ? (
        <ErrorState
          title="Could not load products"
          message={error.message}
          onRetry={() => void refetch()}
        />
      ) : products.length === 0 ? (
        <EmptyState
          title="No products found"
          message="Add products to an active leaf category, then initialize their inventory."
          action={
            <Button
              type="button"
              variant="cta"
              onClick={() => {
                setEditingProduct(null);
                setFormOpen(true);
              }}
            >
              <Plus className="size-4" />
              Add First Product
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          <div className="rounded-lg border border-border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="relative size-10 shrink-0 overflow-hidden rounded-md border border-border bg-muted">
                          {product.primaryImage ? (
                            <Image
                              src={product.primaryImage}
                              alt={product.name}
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
                          <p className="truncate font-medium text-foreground">
                            {product.name}
                          </p>
                          <p className="font-mono text-xs text-muted-foreground">
                            {product.sku} · {product.unitOfMeasure}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      <p>{product.categoryName ?? "—"}</p>
                      {product.brandName ? (
                        <p className="text-xs text-muted-foreground">
                          Brand: {product.brandName}
                        </p>
                      ) : null}
                      {product.supplierName ? (
                        <p className="text-xs text-muted-foreground">
                          Supplier: {product.supplierName}
                        </p>
                      ) : null}
                    </TableCell>
                    <TableCell className="font-medium">£{product.price}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {product.stockStatus ? (
                          <StatusBadge status={product.stockStatus} />
                        ) : (
                          <Badge variant="outline">No Inventory</Badge>
                        )}
                        {product.qtyOnHand !== undefined ? (
                          <span className="text-xs text-muted-foreground">
                            ({product.qtyOnHand})
                          </span>
                        ) : null}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1.5">
                        <StatusBadge
                          status={product.isActive ? "ACTIVE" : "INACTIVE"}
                        />
                        {!product.isVisible ? (
                          <Badge variant="outline">Hidden</Badge>
                        ) : null}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1.5">
                        <Button
                          type="button"
                          size="icon"
                          variant="outline"
                          title="Manage allergens"
                          aria-label={`Manage allergens for ${product.name}`}
                          onClick={() => setAllergensProduct(product)}
                        >
                          <ShieldAlert className="size-4" />
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="outline"
                          title="Manage images"
                          aria-label={`Manage images for ${product.name}`}
                          onClick={() => setImagesProduct(product)}
                        >
                          <ImageIcon className="size-4" />
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="outline"
                          title="Edit product"
                          aria-label={`Edit ${product.name}`}
                          onClick={() => {
                            setEditingProduct(product);
                            setFormOpen(true);
                          }}
                        >
                          <Pencil className="size-4" />
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="destructive"
                          title="Delete product"
                          aria-label={`Delete ${product.name}`}
                          onClick={() => setDeletingProduct(product)}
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
              itemLabel="products"
            />
          ) : null}
        </div>
      )}

      {formOpen ? (
        <ProductFormDialog
          key={editingProduct?.id ?? "new"}
          open={formOpen}
          onOpenChange={setFormOpen}
          productSummary={editingProduct}
        />
      ) : null}

      {imagesProduct ? (
        <ProductImagesDialog
          open={Boolean(imagesProduct)}
          onOpenChange={(open) => {
            if (!open) setImagesProduct(null);
          }}
          productId={imagesProduct.id}
          productName={imagesProduct.name}
        />
      ) : null}

      {allergensProduct ? (
        <ProductAllergensDialog
          open={Boolean(allergensProduct)}
          onOpenChange={(open) => {
            if (!open) setAllergensProduct(null);
          }}
          productId={allergensProduct.id}
          productName={allergensProduct.name}
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(deletingProduct)}
        onOpenChange={(open) => {
          if (!open) setDeletingProduct(null);
        }}
        onConfirm={() => {
          if (!deletingProduct) return;
          deleteMutation.mutate(deletingProduct.id, {
            onSuccess: () => setDeletingProduct(null),
          });
        }}
        destructive
        isPending={deleteMutation.isPending}
        title="Delete product?"
        description={`Delete "${deletingProduct?.name ?? ""}"? Products linked to orders, cart, or inventory cannot be deleted (deactivate instead).`}
        confirmLabel="Delete Product"
      />
    </main>
  );
}
