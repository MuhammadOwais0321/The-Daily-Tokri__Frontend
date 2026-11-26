"use client";

import * as React from "react";
import { useState } from "react";
import { Mail, Pencil, Phone, Plus, Trash2 } from "lucide-react";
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
import { useDeleteSupplier } from "@/services/suppliers/mutations";
import { useGetAdminSuppliers } from "@/services/suppliers/queries";
import type { ISupplier } from "@/services/suppliers/types";
import { SupplierFormDialog } from "./SupplierFormDialog";

export function AdminSuppliersView() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">(
    "all",
  );

  const [formOpen, setFormOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<ISupplier | null>(null);
  const [deletingSupplier, setDeletingSupplier] = useState<ISupplier | null>(
    null,
  );

  const queryParams = {
    page,
    limit: 10,
    search: search || undefined,
    isActive:
      statusFilter === "all" ? undefined : statusFilter === "active",
  };

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetAdminSuppliers(queryParams);
  const deleteMutation = useDeleteSupplier();

  const suppliers = data?.data ?? [];
  const meta = data?.meta;

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  return (
    <main className="space-y-6">
      <PageHeader
        title="Suppliers"
        description="Manage product suppliers, contact persons, and active sourcing partners."
        actions={
          <Button
            type="button"
            variant="cta"
            onClick={() => {
              setEditingSupplier(null);
              setFormOpen(true);
            }}
          >
            <Plus className="size-4" />
            Add Supplier
          </Button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput
          value={search}
          onSearchChange={handleSearchChange}
          placeholder="Search name, email, phone, contact..."
          className="sm:w-80"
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
        <TableSkeleton rows={6} columns={6} />
      ) : isError ? (
        <ErrorState
          title="Could not load suppliers"
          message={error.message}
          onRetry={() => void refetch()}
        />
      ) : suppliers.length === 0 ? (
        <EmptyState
          title="No suppliers found"
          message="Add suppliers to track where products are sourced from."
          action={
            <Button
              type="button"
              variant="cta"
              onClick={() => {
                setEditingSupplier(null);
                setFormOpen(true);
              }}
            >
              <Plus className="size-4" />
              Add First Supplier
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          <div className="rounded-lg border border-border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Supplier</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Address</TableHead>
                  <TableHead>Products</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {suppliers.map((sup) => (
                  <TableRow key={sup.id}>
                    <TableCell>
                      <div className="min-w-0">
                        <p className="font-medium text-foreground">{sup.name}</p>
                        {sup.contactPerson ? (
                          <p className="text-xs text-muted-foreground">
                            Attn: {sup.contactPerson}
                          </p>
                        ) : null}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-0.5 text-xs">
                        <p className="flex items-center gap-1.5 text-foreground">
                          <Mail className="size-3.5 shrink-0 text-muted-foreground" />
                          <span className="truncate">{sup.email}</span>
                        </p>
                        <p className="flex items-center gap-1.5 font-mono text-muted-foreground">
                          <Phone className="size-3.5 shrink-0" />
                          <span>{sup.phone}</span>
                        </p>
                      </div>
                    </TableCell>
                    <TableCell className="max-w-56 text-xs text-muted-foreground">
                      <span className="line-clamp-2">{sup.address ?? "—"}</span>
                    </TableCell>
                    <TableCell className="text-sm">{sup.productCount}</TableCell>
                    <TableCell>
                      <StatusBadge
                        status={sup.isActive ? "ACTIVE" : "INACTIVE"}
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1.5">
                        <Button
                          type="button"
                          size="icon"
                          variant="outline"
                          title="Edit supplier"
                          aria-label={`Edit ${sup.name}`}
                          onClick={() => {
                            setEditingSupplier(sup);
                            setFormOpen(true);
                          }}
                        >
                          <Pencil className="size-4" />
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="destructive"
                          title="Delete supplier"
                          aria-label={`Delete ${sup.name}`}
                          onClick={() => setDeletingSupplier(sup)}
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
              itemLabel="suppliers"
            />
          ) : null}
        </div>
      )}

      {formOpen ? (
        <SupplierFormDialog
          key={editingSupplier?.id ?? "new"}
          open={formOpen}
          onOpenChange={setFormOpen}
          supplier={editingSupplier}
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(deletingSupplier)}
        onOpenChange={(open) => {
          if (!open) setDeletingSupplier(null);
        }}
        onConfirm={() => {
          if (!deletingSupplier) return;
          deleteMutation.mutate(deletingSupplier.id, {
            onSuccess: () => setDeletingSupplier(null),
          });
        }}
        destructive
        isPending={deleteMutation.isPending}
        title="Delete supplier?"
        description={`Delete "${deletingSupplier?.name ?? ""}"? Suppliers linked to existing products cannot be deleted.`}
        confirmLabel="Delete Supplier"
      />
    </main>
  );
}
