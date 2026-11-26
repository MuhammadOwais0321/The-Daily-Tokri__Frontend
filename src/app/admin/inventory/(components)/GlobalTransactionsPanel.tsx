"use client";

import * as React from "react";
import { useState } from "react";
import { Download, RotateCcw } from "lucide-react";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { Pagination } from "@/components/shared/Pagination";
import { SearchInput } from "@/components/shared/SearchInput";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { TableSkeleton } from "@/components/shared/TableSkeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { cn } from "@/lib/utils";
import { useGetAllInventoryTransactions } from "@/services/inventory/queries";
import {
  TRANSACTION_TYPE_OPTIONS,
  type IInventoryTransaction,
  type TransactionType,
} from "@/services/inventory/types";

const PAGE_LIMIT = 15;

function formatReasonLabel(reason: string | null): string {
  if (!reason) return "—";
  return reason
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function escapeCsvCell(value: unknown): string {
  const raw =
    value === null || value === undefined ? "" : String(value);
  return `"${raw.replace(/"/g, '""')}"`;
}

function downloadLedgerCsv(rows: IInventoryTransaction[]): void {
  const header = [
    "Product",
    "SKU",
    "Type",
    "Quantity",
    "Reason",
    "Note",
    "Order Item ID",
    "Created At",
  ];
  const lines = rows.map((txn) =>
    [
      txn.productName ?? "",
      txn.productSku ?? "",
      txn.type,
      txn.quantity,
      txn.reason ?? "",
      txn.note ?? "",
      txn.orderItemId ?? "",
      txn.createdAt,
    ]
      .map(escapeCsvCell)
      .join(","),
  );
  const csv = [header.join(","), ...lines].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `inventory-ledger-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

/** Store-wide searchable and filterable stock transaction ledger. */
export function GlobalTransactionsPanel() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | TransactionType>("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const hasInvalidDateRange =
    Boolean(dateFrom && dateTo) && dateFrom > dateTo;

  const queryParams = {
    page,
    limit: PAGE_LIMIT,
    q: search || undefined,
    type: typeFilter === "all" ? undefined : typeFilter,
    dateFrom: !hasInvalidDateRange && dateFrom ? dateFrom : undefined,
    dateTo: !hasInvalidDateRange && dateTo ? dateTo : undefined,
  };

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetAllInventoryTransactions(queryParams, !hasInvalidDateRange);

  const transactions = data?.data ?? [];
  const meta = data?.meta;
  const hasActiveFilters =
    Boolean(search) ||
    typeFilter !== "all" ||
    Boolean(dateFrom) ||
    Boolean(dateTo);

  const handleResetFilters = () => {
    setSearch("");
    setTypeFilter("all");
    setDateFrom("");
    setDateTo("");
    setPage(1);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <SearchInput
            value={search}
            onSearchChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
            placeholder="Search product or SKU..."
            className="sm:w-64"
          />

          <Select
            value={typeFilter}
            onValueChange={(val) => {
              setTypeFilter(val as "all" | TransactionType);
              setPage(1);
            }}
          >
            <SelectTrigger
              className="sm:w-48"
              aria-label="Filter by transaction type"
            >
              <SelectValue placeholder="All Types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              {TRANSACTION_TYPE_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="flex items-center gap-2">
            <Input
              type="date"
              value={dateFrom}
              max={dateTo || undefined}
              aria-label="From date"
              onChange={(e) => {
                setDateFrom(e.target.value);
                setPage(1);
              }}
              className="w-auto"
            />
            <span className="text-xs text-muted-foreground">to</span>
            <Input
              type="date"
              value={dateTo}
              min={dateFrom || undefined}
              aria-label="To date"
              onChange={(e) => {
                setDateTo(e.target.value);
                setPage(1);
              }}
              className="w-auto"
            />
          </div>

          {hasActiveFilters ? (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={handleResetFilters}
            >
              <RotateCcw className="size-3.5" />
              Reset
            </Button>
          ) : null}
        </div>

        <div className="flex items-center gap-3">
          {isFetching && !isLoading ? (
            <span className="text-xs text-muted-foreground">Refreshing...</span>
          ) : null}
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={transactions.length === 0}
            onClick={() => downloadLedgerCsv(transactions)}
          >
            <Download className="size-4" />
            Export Page CSV
          </Button>
        </div>
      </div>

      {hasInvalidDateRange ? (
        <ErrorState
          title="Invalid date range"
          message="The 'From' date cannot be later than the 'To' date."
        />
      ) : isLoading ? (
        <TableSkeleton rows={8} columns={5} />
      ) : isError ? (
        <ErrorState
          title="Could not load transaction ledger"
          message={error.message}
          onRetry={() => void refetch()}
        />
      ) : transactions.length === 0 ? (
        <EmptyState
          title="No stock transactions found"
          message={
            hasActiveFilters
              ? "Try adjusting your search, type, or date range filters."
              : "Inventory movements across your catalog will appear here."
          }
          action={
            hasActiveFilters ? (
              <Button type="button" variant="outline" onClick={handleResetFilters}>
                Clear Filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-4">
          <div className="rounded-lg border border-border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Qty Change</TableHead>
                  <TableHead>Reason / Note</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map((txn) => (
                  <TableRow key={txn.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium text-foreground">
                          {txn.productName ?? "Unknown Product"}
                        </p>
                        {txn.productSku ? (
                          <p className="font-mono text-xs text-muted-foreground">
                            {txn.productSku}
                          </p>
                        ) : null}
                      </div>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={txn.type} />
                    </TableCell>
                    <TableCell
                      className={cn(
                        "font-mono font-semibold",
                        txn.quantity > 0
                          ? "text-primary"
                          : txn.quantity < 0
                            ? "text-destructive"
                            : "text-foreground",
                      )}
                    >
                      {txn.quantity > 0 ? `+${txn.quantity}` : txn.quantity}
                    </TableCell>
                    <TableCell className="max-w-xs text-xs text-muted-foreground">
                      <span className="font-medium text-foreground">
                        {formatReasonLabel(txn.reason)}
                      </span>
                      {txn.note ? (
                        <p className="truncate" title={txn.note}>
                          {txn.note}
                        </p>
                      ) : null}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                      {formatDateTime(txn.createdAt)}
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
              itemLabel="transactions"
            />
          ) : null}
        </div>
      )}
    </div>
  );
}
