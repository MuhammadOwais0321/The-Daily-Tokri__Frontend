"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Eye,
  LoaderCircle,
  Package,
  ShieldAlert,
  ShoppingCart,
  X,
} from "lucide-react";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { Pagination } from "@/components/shared/Pagination";
import { SearchInput } from "@/components/shared/SearchInput";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { publicRoutes } from "@/lib/routes/routes";
import { toastError } from "@/lib/toast";
import { useAddToCart } from "@/services/cart/mutations";
import { useGetCart } from "@/services/cart/queries";
import type { ICartItemResponse } from "@/services/cart/types";
import { useGetPublicCategoryTree } from "@/services/categories/queries";
import type { ICategoryTreeNode } from "@/services/categories/types";
import { useGetPublicProducts } from "@/services/products/queries";
import {
  STORAGE_TYPES,
  UK_ALLERGENS,
  type IProductListParams,
  type IPublicProductSummary,
  type StorageType,
} from "@/services/products/types";
import { useAuthStore } from "@/stores/auth-store";
import { ProductDetailDialog } from "./ProductDetailDialog";
import { ShopCategorySidebar } from "./ShopCategorySidebar";

type SortOption =
  | "newest"
  | "a_z"
  | "z_a"
  | "price_low_to_high"
  | "price_high_to_low";

function findTreeNodeById(
  nodes: ICategoryTreeNode[],
  id: string,
): ICategoryTreeNode | null {
  for (const node of nodes) {
    if (node.id === id) return node;
    const found = findTreeNodeById(node.children, id);
    if (found) return found;
  }
  return null;
}

function collectLeafCategories(node: ICategoryTreeNode): ICategoryTreeNode[] {
  if (node.children.length === 0) return [node];
  return node.children.flatMap(collectLeafCategories);
}

export function ShopView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialCategoryId = searchParams.get("categoryId") ?? "";

  const [categoryOverride, setCategoryOverride] = useState<string | null>(null);
  const selectedCategoryId = categoryOverride ?? initialCategoryId;

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [storageFilter, setStorageFilter] = useState<"all" | StorageType>("all");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [minPriceText, setMinPriceText] = useState("");
  const [maxPriceText, setMaxPriceText] = useState("");
  const [excludedAllergens, setExcludedAllergens] = useState<string[]>([]);
  const [allergensOpen, setAllergensOpen] = useState(false);
  const [detailProductId, setDetailProductId] = useState<string | null>(null);
  const [addingProductId, setAddingProductId] = useState<string | null>(null);

  const hasHydrated = useAuthStore((state) => state._hasHydrated);
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const isAdmin = hasHydrated && user?.role === "ADMIN";
  const isCustomer = hasHydrated && Boolean(token && user?.role === "CUSTOMER");

  const addToCartMutation = useAddToCart();
  const { data: cart } = useGetCart(isCustomer);
  const { data: treeNodes = [] } = useGetPublicCategoryTree();

  const cartItemByProductId = useMemo(() => {
    const map = new Map<string, ICartItemResponse>();
    for (const item of cart?.items ?? []) {
      map.set(item.productId, item);
    }
    return map;
  }, [cart?.items]);
  const detailCartItem = detailProductId
    ? cartItemByProductId.get(detailProductId)
    : undefined;

  const selectedCategoryNode = useMemo(
    () =>
      selectedCategoryId ? findTreeNodeById(treeNodes, selectedCategoryId) : null,
    [treeNodes, selectedCategoryId],
  );

  const childSubcategories = useMemo(() => {
    if (!selectedCategoryNode || selectedCategoryNode.children.length === 0) {
      return [];
    }
    return collectLeafCategories(selectedCategoryNode);
  }, [selectedCategoryNode]);

  const parsedMin = minPriceText.trim() ? Number(minPriceText) : undefined;
  const parsedMax = maxPriceText.trim() ? Number(maxPriceText) : undefined;
  const priceRangeInvalid =
    parsedMin !== undefined &&
    parsedMax !== undefined &&
    !Number.isNaN(parsedMin) &&
    !Number.isNaN(parsedMax) &&
    parsedMin > parsedMax;

  const queryParams: IProductListParams = {
    page,
    limit: 12,
    q: search || undefined,
    categoryId:
      selectedCategoryId && childSubcategories.length === 0
        ? selectedCategoryId
        : undefined,
    storageType: storageFilter === "all" ? undefined : storageFilter,
    minPrice:
      !priceRangeInvalid && parsedMin !== undefined && !Number.isNaN(parsedMin)
        ? parsedMin
        : undefined,
    maxPrice:
      !priceRangeInvalid && parsedMax !== undefined && !Number.isNaN(parsedMax)
        ? parsedMax
        : undefined,
    allergens: excludedAllergens.length > 0 ? excludedAllergens : undefined,
    sortBy,
  };

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetPublicProducts(queryParams);

  const products = data?.data ?? [];
  const meta = data?.meta;

  const handleSelectCategory = (nextId: string) => {
    setCategoryOverride(nextId);
    setPage(1);
  };

  const handleToggleAllergen = (code: string) => {
    setExcludedAllergens((prev) =>
      prev.includes(code)
        ? prev.filter((item) => item !== code)
        : [...prev, code],
    );
    setPage(1);
  };

  const handleClearFilters = () => {
    setCategoryOverride("");
    setSearch("");
    setStorageFilter("all");
    setSortBy("newest");
    setMinPriceText("");
    setMaxPriceText("");
    setExcludedAllergens([]);
    setPage(1);
    if (initialCategoryId) {
      router.replace(publicRoutes.shop);
    }
  };

  const handleAddToCart = (productId: string, quantity: number) => {
    if (!isCustomer) {
      if (isAdmin) {
        toastError(
          "Customer account required",
          "Admin accounts cannot add items to a shopping cart.",
        );
        return;
      }
      toastError(
        "Sign in required",
        "Please sign in as a customer to add items to your cart.",
      );
      router.push(publicRoutes.login);
      return;
    }

    setAddingProductId(productId);
    addToCartMutation.mutate(
      { productId, quantity },
      { onSettled: () => setAddingProductId(null) },
    );
  };

  const hasActiveFilters = Boolean(
    selectedCategoryId ||
      search ||
      storageFilter !== "all" ||
      minPriceText ||
      maxPriceText ||
      excludedAllergens.length > 0 ||
      sortBy !== "newest",
  );

  return (
    <div className="grid gap-6 lg:grid-cols-4">
      <div className="lg:col-span-1">
        <ShopCategorySidebar
          selectedCategoryId={selectedCategoryId}
          onSelectCategory={handleSelectCategory}
        />
      </div>

      <div className="space-y-5 lg:col-span-3">
        {/* Search, filter & sort toolbar */}
        <div className="space-y-3 rounded-lg border border-border bg-card p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <SearchInput
              value={search}
              onSearchChange={(val) => {
                setSearch(val);
                setPage(1);
              }}
              placeholder="Search fresh groceries, SKU..."
              className="flex-1"
            />

            <Select
              value={sortBy}
              onValueChange={(val) => {
                setSortBy(val as SortOption);
                setPage(1);
              }}
            >
              <SelectTrigger className="sm:w-48" aria-label="Sort products">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest</SelectItem>
                <SelectItem value="a_z">Name: A to Z</SelectItem>
                <SelectItem value="z_a">Name: Z to A</SelectItem>
                <SelectItem value="price_low_to_high">Price: Low to High</SelectItem>
                <SelectItem value="price_high_to_low">Price: High to Low</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Select
              value={storageFilter}
              onValueChange={(val) => {
                setStorageFilter(val as "all" | StorageType);
                setPage(1);
              }}
            >
              <SelectTrigger className="w-40" aria-label="Filter by storage">
                <SelectValue placeholder="Storage" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Storage</SelectItem>
                {STORAGE_TYPES.map((st) => (
                  <SelectItem key={st} value={st}>
                    {st}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="flex items-center gap-2">
              <Input
                type="number"
                min={0}
                step="0.01"
                placeholder="Min £"
                aria-label="Minimum price"
                value={minPriceText}
                onChange={(e) => {
                  setMinPriceText(e.target.value);
                  setPage(1);
                }}
                className="w-24"
              />
              <span className="text-xs text-muted-foreground">to</span>
              <Input
                type="number"
                min={0}
                step="0.01"
                placeholder="Max £"
                aria-label="Maximum price"
                value={maxPriceText}
                onChange={(e) => {
                  setMaxPriceText(e.target.value);
                  setPage(1);
                }}
                className="w-24"
              />
            </div>

            <Button
              type="button"
              size="sm"
              variant={
                allergensOpen || excludedAllergens.length > 0
                  ? "secondary"
                  : "outline"
              }
              aria-expanded={allergensOpen}
              onClick={() => setAllergensOpen((prev) => !prev)}
            >
              <ShieldAlert className="size-3.5" />
              Avoid Allergens
              {excludedAllergens.length > 0 ? (
                <Badge variant="default" className="ml-0.5 px-1.5 py-0 text-xs">
                  {excludedAllergens.length}
                </Badge>
              ) : null}
            </Button>

            {hasActiveFilters ? (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={handleClearFilters}
              >
                <X className="size-3.5" />
                Clear filters
              </Button>
            ) : null}

            {isFetching && !isLoading ? (
              <span className="ml-auto text-xs text-muted-foreground">
                Updating...
              </span>
            ) : null}
          </div>

          {priceRangeInvalid ? (
            <p className="text-xs font-medium text-destructive">
              Minimum price cannot be greater than maximum price.
            </p>
          ) : null}

          {allergensOpen || excludedAllergens.length > 0 ? (
            <div className="space-y-2 border-t border-border pt-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-muted-foreground">
                  Exclude products marked as <strong className="text-foreground">Contains</strong> or{" "}
                  <strong className="text-foreground">May Contain</strong> for selected allergens:
                </p>
                {excludedAllergens.length > 0 ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="h-7 px-2 text-xs"
                    onClick={() => {
                      setExcludedAllergens([]);
                      setPage(1);
                    }}
                  >
                    Clear allergens
                  </Button>
                ) : null}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {UK_ALLERGENS.map((item) => {
                  const selected = excludedAllergens.includes(item.value);
                  return (
                    <Button
                      key={item.value}
                      type="button"
                      size="sm"
                      variant={selected ? "default" : "outline"}
                      aria-pressed={selected}
                      className="h-7 px-2.5 text-xs"
                      onClick={() => handleToggleAllergen(item.value)}
                    >
                      {item.label}
                    </Button>
                  );
                })}
              </div>
            </div>
          ) : null}

          {selectedCategoryNode ? (
            <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3 text-xs">
              <span className="text-muted-foreground">
                Category: <strong className="text-foreground">{selectedCategoryNode.name}</strong>
              </span>
              {childSubcategories.length > 0 ? (
                <>
                  <span className="text-muted-foreground">· Pick a subcategory:</span>
                  {childSubcategories.map((leaf) => (
                    <Button
                      key={leaf.id}
                      type="button"
                      size="sm"
                      variant="outline"
                      className="h-7 px-2.5 text-xs"
                      onClick={() => handleSelectCategory(leaf.id)}
                    >
                      {leaf.name}
                    </Button>
                  ))}
                </>
              ) : null}
            </div>
          ) : null}
        </div>

        {/* Products Grid */}
        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <Skeleton key={idx} className="h-80 w-full rounded-lg" />
            ))}
          </div>
        ) : isError ? (
          <ErrorState
            title="Could not load products"
            message={error.message}
            onRetry={() => void refetch()}
          />
        ) : products.length === 0 ? (
          <EmptyState
            title="No products found"
            message="Try clearing filters or selecting another category."
            action={
              hasActiveFilters ? (
                <Button type="button" variant="outline" onClick={handleClearFilters}>
                  Reset Filters
                </Button>
              ) : undefined
            }
          />
        ) : (
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((product: IPublicProductSummary) => {
                const isOutOfStock = product.stockStatus === "OUT_OF_STOCK";
                const isThisAdding =
                  addingProductId === product.id && addToCartMutation.isPending;
                const cartItem = cartItemByProductId.get(product.id);
                const cartQty = cartItem?.quantity ?? 0;
                const effectiveMax = Math.min(
                  product.maximumOrderQuantity,
                  product.maxAllowedQuantity ?? product.maximumOrderQuantity,
                  cartItem && cartItem.maxAllowedQuantity > 0
                    ? cartItem.maxAllowedQuantity
                    : product.maximumOrderQuantity,
                );
                const isMaxInCart = !isOutOfStock && cartQty > 0 && cartQty >= effectiveMax;
                const quickAddQty =
                  cartQty > 0
                    ? Math.min(1, Math.max(0, effectiveMax - cartQty))
                    : product.minimumOrderQuantity;

                return (
                  <Card
                    key={product.id}
                    className="flex flex-col overflow-hidden transition-shadow hover:shadow-md"
                  >
                    <button
                      type="button"
                      onClick={() => setDetailProductId(product.id)}
                      className="relative h-44 w-full overflow-hidden border-b border-border bg-muted text-left cursor-pointer"
                    >
                      {product.primaryImage ? (
                        <Image
                          src={product.primaryImage}
                          alt={product.name}
                          fill
                          unoptimized
                          className="object-cover transition-transform duration-300 hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-muted-foreground">
                          <Package className="size-10" />
                        </div>
                      )}
                      {product.stockStatus ? (
                        <div className="absolute top-2.5 left-2.5">
                          <StatusBadge status={product.stockStatus} />
                        </div>
                      ) : null}
                    </button>

                    <CardContent className="flex flex-1 flex-col justify-between gap-3 p-4">
                      <div className="space-y-1.5">
                        {product.categoryName ? (
                          <Badge variant="secondary">{product.categoryName}</Badge>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => setDetailProductId(product.id)}
                          className="block text-left font-semibold text-card-foreground hover:text-primary cursor-pointer"
                        >
                          {product.name}
                        </button>
                        <p className="text-xs text-muted-foreground">
                          Min {product.minimumOrderQuantity} · Max{" "}
                          {effectiveMax} · {product.storageType}
                        </p>
                      </div>

                      <div className="flex items-baseline justify-between">
                        <p className="text-lg font-bold text-foreground">
                          £{product.price}
                          <span className="ml-1 text-xs font-normal text-muted-foreground">
                            / {product.unitOfMeasure.toLowerCase()}
                          </span>
                        </p>
                      </div>
                    </CardContent>

                    <CardFooter className="gap-2 border-t border-border p-3">
                      <Button
                        type="button"
                        size="icon"
                        variant="outline"
                        title="View product details"
                        aria-label={`View details for ${product.name}`}
                        onClick={() => setDetailProductId(product.id)}
                      >
                        <Eye className="size-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="cta"
                        className="flex-1"
                        disabled={
                          isOutOfStock || isMaxInCart || isAdmin || isThisAdding
                        }
                        onClick={() => handleAddToCart(product.id, quickAddQty)}
                      >
                        {isThisAdding ? (
                          <LoaderCircle className="size-4 animate-spin" />
                        ) : (
                          <ShoppingCart className="size-4" />
                        )}
                        {isOutOfStock
                          ? "Out of Stock"
                          : isMaxInCart
                            ? `Max in Cart (${cartQty})`
                            : isAdmin
                              ? "Customer Only"
                              : "Add to Cart"}
                      </Button>
                    </CardFooter>
                  </Card>
                );
              })}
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
      </div>

      {detailProductId ? (
        <ProductDetailDialog
          key={detailProductId}
          open={Boolean(detailProductId)}
          onOpenChange={(open) => {
            if (!open) setDetailProductId(null);
          }}
          productId={detailProductId}
          onAddToCart={handleAddToCart}
          isAdding={
            addingProductId === detailProductId && addToCartMutation.isPending
          }
          isAdmin={isAdmin}
          cartQuantity={detailCartItem?.quantity ?? 0}
          cartMaxAllowedQuantity={detailCartItem?.maxAllowedQuantity}
        />
      ) : null}
    </div>
  );
}
