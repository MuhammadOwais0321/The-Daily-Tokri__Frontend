"use client";

import * as React from "react";
import {
  Calendar,
  Download,
  Eye,
  FileJson,
  RefreshCw,
  RotateCcw,
  Server,
  Shield,
  User,
} from "lucide-react";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { InputField } from "@/components/shared/InputField";
import { PageHeader } from "@/components/shared/PageHeader";
import { Pagination } from "@/components/shared/Pagination";
import { SearchInput } from "@/components/shared/SearchInput";
import { SelectField } from "@/components/shared/SelectField";
import { TableSkeleton } from "@/components/shared/TableSkeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { useGetAdminAuditLogs } from "@/services/audit/queries";
import type { AuditActorType, IAuditLog } from "@/services/audit/types";

const PAGE_LIMIT = 15;
const DEFAULT_DATE_PRESET = "30d";

type DatePreset = "today" | "7d" | "15d" | "30d" | "90d" | "custom";

const DATE_PRESET_OPTIONS: readonly { value: DatePreset; label: string; days?: number }[] = [
  { value: "today", label: "Today", days: 1 },
  { value: "7d", label: "Last 7 Days", days: 7 },
  { value: "15d", label: "Last 15 Days", days: 15 },
  { value: "30d", label: "Last 1 Month", days: 30 },
  { value: "90d", label: "Last 3 Months", days: 90 },
  { value: "custom", label: "Custom Range" },
];

const ACTOR_TYPE_OPTIONS = [
  { value: "all", label: "All Actors" },
  { value: "USER", label: "Customer (USER)" },
  { value: "ADMIN", label: "Staff (ADMIN)" },
  { value: "SYSTEM_TRIGGER", label: "System (CRON/JOB)" },
] as const;

const ENTITY_TYPE_OPTIONS = [
  { value: "all", label: "All Entities" },
  { value: "USER", label: "User" },
  { value: "ORDER", label: "Order" },
  { value: "PRODUCT", label: "Product" },
  { value: "CATEGORY", label: "Category" },
  { value: "INVENTORY", label: "Inventory" },
  { value: "PAYMENT", label: "Payment" },
  { value: "BATCH", label: "Batch" },
  { value: "INVENTORY_BATCH", label: "Inventory Batch" },
  { value: "REVIEW", label: "Review" },
  { value: "BANNER", label: "Banner" },
  { value: "THEME", label: "Theme" },
  { value: "BRAND", label: "Brand" },
  { value: "SUPPLIER", label: "Supplier" },
] as const;

const SORT_ORDER_OPTIONS = [
  { value: "desc", label: "Newest First" },
  { value: "asc", label: "Oldest First" },
] as const;

function getPresetIsoRange(preset: Exclude<DatePreset, "custom">): {
  dateFrom: string;
  dateTo: string;
} {
  const daysMap: Record<Exclude<DatePreset, "custom">, number> = {
    today: 1,
    "7d": 7,
    "15d": 15,
    "30d": 30,
    "90d": 90,
  };

  const now = new Date();
  const start = new Date(now);
  start.setDate(start.getDate() - (daysMap[preset] - 1));
  start.setHours(0, 0, 0, 0);

  const end = new Date(now);
  end.setHours(23, 59, 59, 999);

  return {
    dateFrom: start.toISOString(),
    dateTo: end.toISOString(),
  };
}

function toLocalDateInputBounds(
  fromDate: string,
  toDate: string,
): { dateFrom?: string; dateTo?: string } {
  const result: { dateFrom?: string; dateTo?: string } = {};
  if (fromDate) {
    result.dateFrom = new Date(`${fromDate}T00:00:00.000`).toISOString();
  }
  if (toDate) {
    result.dateTo = new Date(`${toDate}T23:59:59.999`).toISOString();
  }
  return result;
}

function hasAuditDetails(details: unknown): boolean {
  if (details === null || details === undefined) return false;
  if (Array.isArray(details)) return details.length > 0;
  if (typeof details === "object") return Object.keys(details).length > 0;
  return true;
}

function formatTimestamp(isoString: string): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}

function escapeCsvValue(value: unknown): string {
  const raw =
    value === null || value === undefined
      ? ""
      : typeof value === "string"
        ? value
        : JSON.stringify(value);
  return `"${raw.replace(/"/g, '""')}"`;
}

function downloadAuditLogsCsv(logs: IAuditLog[]) {
  const headers = [
    "ID",
    "Timestamp",
    "Actor Type",
    "Actor ID",
    "Action",
    "Entity Type",
    "Entity ID",
    "Details",
  ];

  const rows = logs.map((log) =>
    [
      log.id,
      log.createdAt,
      log.actorType,
      log.actorId ?? "",
      log.action,
      log.entityType,
      log.entityId ?? "",
      log.details ?? "",
    ]
      .map(escapeCsvValue)
      .join(","),
  );

  const csv = [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `audit-logs-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

function ActorBadge({ type }: { type: AuditActorType }) {
  switch (type) {
    case "ADMIN":
      return (
        <Badge variant="default" className="gap-1 font-mono text-xs">
          <Shield className="size-3" />
          ADMIN
        </Badge>
      );
    case "USER":
      return (
        <Badge variant="secondary" className="gap-1 font-mono text-xs">
          <User className="size-3" />
          CUSTOMER
        </Badge>
      );
    case "SYSTEM_TRIGGER":
      return (
        <Badge variant="outline" className="gap-1 font-mono text-xs text-muted-foreground">
          <Server className="size-3" />
          SYSTEM
        </Badge>
      );
    default:
      return <Badge variant="outline">{type}</Badge>;
  }
}

export function AdminAuditLogsView() {
  const [page, setPage] = React.useState(1);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [entityFilter, setEntityFilter] = React.useState("all");
  const [actorFilter, setActorFilter] = React.useState<"all" | AuditActorType>("all");
  const [sortOrder, setSortOrder] = React.useState<"desc" | "asc">("desc");
  const [datePreset, setDatePreset] = React.useState<DatePreset>(DEFAULT_DATE_PRESET);
  const [customFrom, setCustomFrom] = React.useState("");
  const [customTo, setCustomTo] = React.useState("");
  const [selectedLog, setSelectedLog] = React.useState<IAuditLog | null>(null);

  const isInvalidCustomRange =
    datePreset === "custom" && Boolean(customFrom && customTo && customFrom > customTo);

  const dateBounds = React.useMemo(() => {
    if (datePreset === "custom") {
      return toLocalDateInputBounds(customFrom, customTo);
    }
    return getPresetIsoRange(datePreset);
  }, [datePreset, customFrom, customTo]);

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetAdminAuditLogs(
      {
        page,
        limit: PAGE_LIMIT,
        sortOrder,
        ...(searchQuery.trim() ? { q: searchQuery.trim() } : {}),
        ...(entityFilter !== "all" ? { entityType: entityFilter } : {}),
        ...(actorFilter !== "all" ? { actorType: actorFilter } : {}),
        ...(dateBounds.dateFrom ? { dateFrom: dateBounds.dateFrom } : {}),
        ...(dateBounds.dateTo ? { dateTo: dateBounds.dateTo } : {}),
      },
      !isInvalidCustomRange,
    );

  const logs = data?.data ?? [];
  const meta = data?.meta;

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    entityFilter !== "all" ||
    actorFilter !== "all" ||
    sortOrder !== "desc" ||
    datePreset !== DEFAULT_DATE_PRESET ||
    Boolean(customFrom) ||
    Boolean(customTo);

  const handleSearchChange = React.useCallback((val: string) => {
    setSearchQuery(val);
    setPage(1);
  }, []);

  const handleClearFilters = () => {
    setSearchQuery("");
    setEntityFilter("all");
    setActorFilter("all");
    setSortOrder("desc");
    setDatePreset(DEFAULT_DATE_PRESET);
    setCustomFrom("");
    setCustomTo("");
    setPage(1);
  };

  const handlePresetChange = (preset: DatePreset) => {
    setDatePreset(preset);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit Trail"
        description="Immutable activity history with automatic 90-day (3-month) retention. Records older than 3 months are purged daily."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => downloadAuditLogsCsv(logs)}
              disabled={logs.length === 0}
              className="gap-1.5"
            >
              <Download className="size-3.5" />
              Export Page CSV
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void refetch()}
              disabled={isFetching || isInvalidCustomRange}
              className="gap-1.5"
            >
              <RefreshCw className={cn("size-3.5", isFetching && "animate-spin")} />
              Refresh
            </Button>
          </div>
        }
      />

      {/* Filter toolbar */}
      <Card>
        <CardContent className="space-y-4 p-4">
          {/* Date Range Presets */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-xs font-medium text-muted-foreground">
                Timeframe:
              </span>
              {DATE_PRESET_OPTIONS.map((preset) => (
                <Button
                  key={preset.value}
                  type="button"
                  size="sm"
                  variant={datePreset === preset.value ? "default" : "outline"}
                  onClick={() => handlePresetChange(preset.value)}
                  className="h-8 px-3 text-xs"
                >
                  {preset.label}
                </Button>
              ))}
            </div>

            {hasActiveFilters ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleClearFilters}
                className="h-8 gap-1.5 text-xs text-muted-foreground hover:text-foreground"
              >
                <RotateCcw className="size-3.5" />
                Reset Filters
              </Button>
            ) : null}
          </div>

          {/* Custom Date Range Pickers */}
          {datePreset === "custom" ? (
            <div className="space-y-2 rounded-md border border-border bg-muted/30 p-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <InputField
                  id="audit-date-from"
                  type="date"
                  label="From Date"
                  value={customFrom}
                  onChange={(e) => {
                    setCustomFrom(e.target.value);
                    setPage(1);
                  }}
                />
                <InputField
                  id="audit-date-to"
                  type="date"
                  label="To Date"
                  value={customTo}
                  error={
                    isInvalidCustomRange
                      ? "End date must be on or after start date."
                      : undefined
                  }
                  onChange={(e) => {
                    setCustomTo(e.target.value);
                    setPage(1);
                  }}
                />
              </div>
            </div>
          ) : null}

          {/* Search & Attribute Filters */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-12">
            <div className="space-y-1.5 sm:col-span-2 lg:col-span-5">
              <Label htmlFor="audit-search">Search Logs</Label>
              <SearchInput
                id="audit-search"
                value={searchQuery}
                onSearchChange={handleSearchChange}
                placeholder="Search action, entity, entity ID, or actor ID..."
              />
            </div>

            <div className="lg:col-span-3">
              <SelectField
                id="entity-filter"
                label="Entity Type"
                value={entityFilter}
                onValueChange={(val) => {
                  setEntityFilter(val);
                  setPage(1);
                }}
                options={ENTITY_TYPE_OPTIONS}
              />
            </div>

            <div className="lg:col-span-2">
              <SelectField
                id="actor-filter"
                label="Actor Type"
                value={actorFilter}
                onValueChange={(val) => {
                  setActorFilter(val as "all" | AuditActorType);
                  setPage(1);
                }}
                options={ACTOR_TYPE_OPTIONS}
              />
            </div>

            <div className="lg:col-span-2">
              <SelectField
                id="sort-order"
                label="Sort"
                value={sortOrder}
                onValueChange={(val) => {
                  setSortOrder(val as "desc" | "asc");
                  setPage(1);
                }}
                options={SORT_ORDER_OPTIONS}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Table Content */}
      {isInvalidCustomRange ? (
        <EmptyState
          title="Invalid date range"
          message="Please select a valid date range where 'From Date' is before or equal to 'To Date'."
          action={
            <Button type="button" variant="outline" onClick={handleClearFilters}>
              Reset Filters
            </Button>
          }
        />
      ) : isLoading ? (
        <TableSkeleton rows={8} columns={5} />
      ) : isError ? (
        <ErrorState
          title="Could not load audit logs"
          message={error?.message ?? "An error occurred while fetching audit trail."}
          onRetry={() => void refetch()}
        />
      ) : logs.length === 0 ? (
        <EmptyState
          title="No audit entries found"
          message={
            hasActiveFilters
              ? "No audit records match the selected timeframe or filters. Try expanding the date range or resetting filters."
              : "No activity has been recorded in this timeframe yet."
          }
          action={
            hasActiveFilters ? (
              <Button type="button" variant="outline" onClick={handleClearFilters}>
                Reset Filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-4">
          <div className="overflow-x-auto rounded-lg border border-border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-48">Timestamp</TableHead>
                  <TableHead className="w-40">Actor</TableHead>
                  <TableHead className="w-48">Action</TableHead>
                  <TableHead>Target Entity</TableHead>
                  <TableHead className="w-24 text-right">Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.map((log) => {
                  const showDetails = hasAuditDetails(log.details);

                  return (
                    <TableRow key={log.id}>
                      <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="size-3.5 text-muted-foreground/70" />
                          <span>{formatTimestamp(log.createdAt)}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <ActorBadge type={log.actorType} />
                          {log.actorId ? (
                            <p
                              className="max-w-36 truncate font-mono text-xs text-muted-foreground"
                              title={log.actorId}
                            >
                              {log.actorId}
                            </p>
                          ) : null}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className="text-xs font-semibold uppercase tracking-wide"
                        >
                          {log.action}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <span className="font-mono text-xs font-semibold text-foreground">
                            {log.entityType}
                          </span>
                          {log.entityId ? (
                            <p
                              className="max-w-56 truncate font-mono text-xs text-muted-foreground"
                              title={log.entityId}
                            >
                              ID: {log.entityId}
                            </p>
                          ) : null}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        {showDetails ? (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-8 gap-1 px-2.5 text-xs text-primary hover:text-primary"
                            onClick={() => setSelectedLog(log)}
                          >
                            <Eye className="size-3.5" />
                            View
                          </Button>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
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
              itemLabel="audit records"
            />
          ) : null}
        </div>
      )}

      {/* JSON Details Inspector Dialog */}
      <Dialog
        open={Boolean(selectedLog)}
        onOpenChange={(open) => {
          if (!open) setSelectedLog(null);
        }}
      >
        <DialogContent className="max-w-lg sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base font-semibold">
              <FileJson className="size-4 text-primary" />
              Audit Log Details
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              {selectedLog?.action} on {selectedLog?.entityType} (
              {selectedLog ? formatTimestamp(selectedLog.createdAt) : ""})
            </DialogDescription>
          </DialogHeader>

          {selectedLog ? (
            <div className="space-y-3 pt-2">
              <div className="grid grid-cols-1 gap-2 rounded-md border border-border bg-muted/30 p-3 text-xs sm:grid-cols-2">
                <div>
                  <span className="text-muted-foreground">Action:</span>{" "}
                  <strong className="text-foreground">{selectedLog.action}</strong>
                </div>
                <div>
                  <span className="text-muted-foreground">Entity:</span>{" "}
                  <strong className="text-foreground">{selectedLog.entityType}</strong>
                </div>
                <div>
                  <span className="text-muted-foreground">Actor:</span>{" "}
                  <strong className="text-foreground">{selectedLog.actorType}</strong>
                </div>
                <div className="break-all">
                  <span className="text-muted-foreground">Actor ID:</span>{" "}
                  <span className="font-mono text-muted-foreground">
                    {selectedLog.actorId ?? "N/A"}
                  </span>
                </div>
                <div className="break-all sm:col-span-2">
                  <span className="text-muted-foreground">Entity ID:</span>{" "}
                  <span className="font-mono text-muted-foreground">
                    {selectedLog.entityId ?? "N/A"}
                  </span>
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-xs font-semibold text-foreground">
                  Payload / Details:
                </span>
                <pre className="max-h-64 overflow-auto rounded-md border border-border bg-muted p-3 font-mono text-xs text-foreground">
                  {JSON.stringify(selectedLog.details, null, 2)}
                </pre>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
