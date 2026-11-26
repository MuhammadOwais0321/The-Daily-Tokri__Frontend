"use client";

import * as React from "react";
import { ShieldCheck, ShieldOff } from "lucide-react";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { PageHeader } from "@/components/shared/PageHeader";
import { Pagination } from "@/components/shared/Pagination";
import { SearchInput } from "@/components/shared/SearchInput";
import { SelectField } from "@/components/shared/SelectField";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { TableSkeleton } from "@/components/shared/TableSkeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useUpdateCustomerStatus } from "@/services/customers/mutations";
import { useGetAdminCustomers } from "@/services/customers/queries";
import type { IAdminCustomer } from "@/services/customers/types";

const PAGE_LIMIT = 15;

const STATUS_FILTER_OPTIONS = [
  { value: "all", label: "All customers" },
  { value: "active", label: "Active only" },
  { value: "inactive", label: "Inactive only" },
] as const;

function formatDate(value: string | null): string {
  if (!value) return "Never";
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
  }).format(new Date(value));
}

export function AdminCustomersView() {
  const [page, setPage] = React.useState(1);
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<
    "all" | "active" | "inactive"
  >("all");
  const [targetCustomer, setTargetCustomer] =
    React.useState<IAdminCustomer | null>(null);

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetAdminCustomers({
      page,
      limit: PAGE_LIMIT,
      ...(search.trim() ? { search: search.trim() } : {}),
      ...(statusFilter !== "all"
        ? { isActive: statusFilter === "active" }
        : {}),
    });

  const updateStatusMutation = useUpdateCustomerStatus();

  const customers = data?.data ?? [];
  const meta = data?.meta;
  const hasFilters = Boolean(search.trim()) || statusFilter !== "all";

  const handleConfirmToggle = () => {
    if (!targetCustomer) return;
    updateStatusMutation.mutate(
      {
        id: targetCustomer.id,
        payload: { isActive: !targetCustomer.isActive },
      },
      {
        onSuccess: () => setTargetCustomer(null),
      },
    );
  };

  return (
    <main className="space-y-6">
      <PageHeader
        title="Customers"
        description="View registered customer accounts, order totals, and manage account access."
      />

      <Card>
        <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-end">
          <div className="flex-1">
            <p className="mb-1.5 text-xs font-medium text-muted-foreground">
              Search Customers
            </p>
            <SearchInput
              value={search}
              onSearchChange={(val) => {
                setSearch(val);
                setPage(1);
              }}
              placeholder="Search by name, email, or phone..."
            />
          </div>

          <div className="w-full sm:w-52">
            <SelectField
              id="admin-customers-status-filter"
              label="Account Status"
              value={statusFilter}
              onValueChange={(val) => {
                setStatusFilter(val as "all" | "active" | "inactive");
                setPage(1);
              }}
              options={STATUS_FILTER_OPTIONS}
            />
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <TableSkeleton rows={6} columns={6} />
      ) : isError ? (
        <ErrorState
          title="Could not load customers"
          message={error.message}
          onRetry={() => refetch()}
        />
      ) : customers.length === 0 ? (
        <EmptyState
          title="No customers found"
          message={
            hasFilters
              ? "No customers match your current search or filter."
              : "Customer accounts will appear here after registration."
          }
          action={
            hasFilters ? (
              <Button
                variant="outline"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("all");
                  setPage(1);
                }}
              >
                Reset Filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-4">
          {isFetching ? (
            <p className="text-xs text-muted-foreground">
              Refreshing customers...
            </p>
          ) : null}

          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead className="text-right">Orders</TableHead>
                  <TableHead className="text-right">Total Spent</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Joined / Last Login</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {customers.map((customer) => (
                  <TableRow key={customer.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-foreground">
                          {customer.name}
                        </p>
                        {customer.isEmailVerified ? (
                          <Badge variant="outline" className="text-xs">
                            Verified
                          </Badge>
                        ) : null}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {customer.email}
                      </p>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {customer.phone ?? "—"}
                    </TableCell>
                    <TableCell className="text-right font-medium text-foreground">
                      {customer.totalOrders}
                    </TableCell>
                    <TableCell className="text-right font-semibold text-foreground">
                      £{customer.totalSpent}
                    </TableCell>
                    <TableCell>
                      <StatusBadge
                        status={customer.isActive ? "ACTIVE" : "INACTIVE"}
                      />
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      <p>Joined: {formatDate(customer.createdAt)}</p>
                      <p>Last login: {formatDate(customer.lastLoginAt)}</p>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        type="button"
                        size="sm"
                        variant={customer.isActive ? "outline" : "default"}
                        className={
                          customer.isActive
                            ? "text-destructive hover:bg-destructive/10 hover:text-destructive"
                            : undefined
                        }
                        onClick={() => setTargetCustomer(customer)}
                      >
                        {customer.isActive ? (
                          <>
                            <ShieldOff className="size-3.5" />
                            Deactivate
                          </>
                        ) : (
                          <>
                            <ShieldCheck className="size-3.5" />
                            Activate
                          </>
                        )}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>

          {meta ? (
            <Pagination
              currentPage={meta.currentPage}
              totalPages={meta.pages}
              total={meta.total}
              limit={meta.limit}
              onPageChange={setPage}
              itemLabel="customers"
            />
          ) : null}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(targetCustomer)}
        onOpenChange={(open) => {
          if (!open) setTargetCustomer(null);
        }}
        onConfirm={handleConfirmToggle}
        title={
          targetCustomer?.isActive
            ? `Deactivate ${targetCustomer.name}?`
            : `Activate ${targetCustomer?.name ?? "customer"}?`
        }
        description={
          targetCustomer?.isActive
            ? "Deactivating this customer blocks all API requests and prevents them from logging in until reactivated."
            : "Activating this customer restores their access to shop and place orders."
        }
        confirmLabel={targetCustomer?.isActive ? "Deactivate" : "Activate"}
        destructive={Boolean(targetCustomer?.isActive)}
        isPending={updateStatusMutation.isPending}
      />
    </main>
  );
}
