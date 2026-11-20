"use client";

import * as React from "react";
import { useState } from "react";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { Pagination } from "@/components/shared/Pagination";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { TableSkeleton } from "@/components/shared/TableSkeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useGetInventoryTransactions } from "@/services/inventory/queries";
import type { IInventorySummary } from "@/services/inventory/types";

export interface InventoryTransactionsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  inventory: IInventorySummary;
}

export function InventoryTransactionsDialog({
  open,
  onOpenChange,
  inventory,
}: InventoryTransactionsDialogProps) {
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, error, refetch } =
    useGetInventoryTransactions(inventory.id, page, open);

  const transactions = data?.data ?? [];
  const meta = data?.meta;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Stock Ledger — {inventory.productName}</DialogTitle>
          <DialogDescription>
            Audit history of received stock, adjustments, order consumptions, and releases.
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <TableSkeleton rows={5} columns={4} />
        ) : isError ? (
          <ErrorState
            title="Could not load transactions"
            message={error.message}
            onRetry={() => void refetch()}
          />
        ) : transactions.length === 0 ? (
          <EmptyState
            title="No transactions yet"
            message="Inventory movements will appear here."
          />
        ) : (
          <div className="space-y-4">
            <div className="rounded-md border border-border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Type</TableHead>
                    <TableHead>Qty</TableHead>
                    <TableHead>Reason / Note</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.map((txn) => (
                    <TableRow key={txn.id}>
                      <TableCell>
                        <StatusBadge status={txn.type} />
                      </TableCell>
                      <TableCell className="font-mono font-medium">
                        {txn.quantity > 0 ? `+${txn.quantity}` : txn.quantity}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        <span className="font-medium text-foreground">
                          {txn.reason ?? "—"}
                        </span>
                        {txn.note ? ` · ${txn.note}` : ""}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {new Date(txn.createdAt).toLocaleString()}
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
                itemLabel="entries"
              />
            ) : null}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
