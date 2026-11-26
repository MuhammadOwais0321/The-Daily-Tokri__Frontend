"use client";

import * as React from "react";
import { useState } from "react";
import {
  ArrowUpDown,
  Boxes,
  CalendarClock,
  History,
  Plus,
  SlidersHorizontal,
} from "lucide-react";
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
import { useGetAdminInventory } from "@/services/inventory/queries";
import type { IInventorySummary } from "@/services/inventory/types";
import type { StockStatus } from "@/services/products/types";
import { AdjustStockDialog } from "./AdjustStockDialog";
import { CreateInventoryDialog } from "./CreateInventoryDialog";
import { GlobalTransactionsPanel } from "./GlobalTransactionsPanel";
import { InventoryBatchesDialog } from "./InventoryBatchesDialog";
import { InventoryTransactionsDialog } from "./InventoryTransactionsDialog";
import { ThresholdDialog } from "./ThresholdDialog";

export function AdminInventoryView() {
  const [viewMode, setViewMode] = useState<"stock" | "ledger">("stock");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [stockFilter, setStockFilter] = useState<"all" | StockStatus>("all");

  const [createOpen, setCreateOpen] = useState(false);
  const [adjustTarget, setAdjustTarget] = useState<IInventorySummary | null>(null);
  const [batchesTarget, setBatchesTarget] =
    useState<IInventorySummary | null>(null);
  const [thresholdTarget, setThresholdTarget] =
    useState<IInventorySummary | null>(null);
  const [ledgerTarget, setLedgerTarget] = useState<IInventorySummary | null>(null);

  const queryParams = {
    page,
    limit: 10,
    search: search || undefined,
    stockStatus: stockFilter === "all" ? undefined : stockFilter,
  };

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetAdminInventory(queryParams);

  const records = data?.data ?? [];
  const meta = data?.meta;

  return (
    <main className="space-y-6">
      <PageHeader
        title="Inventory"
        description="Track stock on hand, low-stock thresholds, adjustments, and ledger history."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div
              className="inline-flex rounded-md border border-border bg-card p-0.5"
              role="group"
              aria-label="Inventory view mode"
            >
              <Button
                type="button"
                size="sm"
                variant={viewMode === "stock" ? "secondary" : "ghost"}
                onClick={() => setViewMode("stock")}
              >
                <Boxes className="size-4" />
                Stock Overview
              </Button>
              <Button
                type="button"
                size="sm"
                variant={viewMode === "ledger" ? "secondary" : "ghost"}
                onClick={() => setViewMode("ledger")}
              >
                <History className="size-4" />
                All Transactions
              </Button>
            </div>

            <Button type="button" variant="cta" onClick={() => setCreateOpen(true)}>
              <Plus className="size-4" />
              Initialize Stock
            </Button>
          </div>
        }
      />

      {viewMode === "ledger" ? (
        <GlobalTransactionsPanel />
      ) : (
        <>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput
          value={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          placeholder="Search product or SKU..."
          className="sm:w-72"
        />

        <Select
          value={stockFilter}
          onValueChange={(val) => {
            setStockFilter(val as "all" | StockStatus);
            setPage(1);
          }}
        >
          <SelectTrigger className="sm:w-48" aria-label="Filter by stock status">
            <SelectValue placeholder="All Stock Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Stock Status</SelectItem>
            <SelectItem value="IN_STOCK">In Stock</SelectItem>
            <SelectItem value="LOW_STOCK">Low Stock</SelectItem>
            <SelectItem value="OUT_OF_STOCK">Out of Stock</SelectItem>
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
          title="Could not load inventory"
          message={error.message}
          onRetry={() => void refetch()}
        />
      ) : records.length === 0 ? (
        <EmptyState
          title="No inventory records found"
          message="Initialize inventory for an active product to start tracking stock."
          action={
            <Button type="button" variant="cta" onClick={() => setCreateOpen(true)}>
              <Plus className="size-4" />
              Initialize Stock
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
                  <TableHead>On Hand</TableHead>
                  <TableHead>Threshold</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {records.map((inv) => (
                  <TableRow key={inv.id}>
                    <TableCell>
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="font-medium text-foreground">
                            {inv.productName}
                          </p>
                          {inv.batchTracked ? (
                            <Badge variant="outline">
                              Batch ({inv.batchCount ?? 0})
                            </Badge>
                          ) : null}
                        </div>
                        <p className="font-mono text-xs text-muted-foreground">
                          {inv.productSku} · £{inv.price}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {inv.categoryName ?? "—"}
                    </TableCell>
                    <TableCell className="font-mono font-semibold">
                      {inv.qtyOnHand}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {inv.lowStockThreshold}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={inv.stockStatus} />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1.5">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => setAdjustTarget(inv)}
                        >
                          <ArrowUpDown className="size-3.5" />
                          Adjust
                        </Button>
                        {inv.batchTracked || (inv.batchCount ?? 0) > 0 ? (
                          <Button
                            type="button"
                            size="icon"
                            variant="outline"
                            title="View batches & expiry"
                            aria-label={`View batches for ${inv.productName}`}
                            onClick={() => setBatchesTarget(inv)}
                          >
                            <CalendarClock className="size-4" />
                          </Button>
                        ) : null}
                        <Button
                          type="button"
                          size="icon"
                          variant="outline"
                          title="Edit threshold"
                          aria-label={`Edit threshold for ${inv.productName}`}
                          onClick={() => setThresholdTarget(inv)}
                        >
                          <SlidersHorizontal className="size-4" />
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="outline"
                          title="View stock ledger"
                          aria-label={`View transactions for ${inv.productName}`}
                          onClick={() => setLedgerTarget(inv)}
                        >
                          <History className="size-4" />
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
              itemLabel="inventory items"
            />
          ) : null}
        </div>
      )}
        </>
      )}

      {createOpen ? (
        <CreateInventoryDialog open={createOpen} onOpenChange={setCreateOpen} />
      ) : null}

      {adjustTarget ? (
        <AdjustStockDialog
          key={adjustTarget.id}
          open={Boolean(adjustTarget)}
          onOpenChange={(open) => {
            if (!open) setAdjustTarget(null);
          }}
          inventory={adjustTarget}
        />
      ) : null}

      {batchesTarget ? (
        <InventoryBatchesDialog
          key={batchesTarget.id}
          open={Boolean(batchesTarget)}
          onOpenChange={(open) => {
            if (!open) setBatchesTarget(null);
          }}
          inventory={batchesTarget}
        />
      ) : null}

      {thresholdTarget ? (
        <ThresholdDialog
          key={thresholdTarget.id}
          open={Boolean(thresholdTarget)}
          onOpenChange={(open) => {
            if (!open) setThresholdTarget(null);
          }}
          inventory={thresholdTarget}
        />
      ) : null}

      {ledgerTarget ? (
        <InventoryTransactionsDialog
          key={ledgerTarget.id}
          open={Boolean(ledgerTarget)}
          onOpenChange={(open) => {
            if (!open) setLedgerTarget(null);
          }}
          inventory={ledgerTarget}
        />
      ) : null}
    </main>
  );
}
