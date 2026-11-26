import type { IPaginatedResponse } from "@/lib/types/pagination";

export type AuditActorType = "USER" | "ADMIN" | "SYSTEM_TRIGGER";

export interface IAuditLog {
  id: string;
  entityType: string;
  entityId: string | null;
  action: string;
  actorType: AuditActorType;
  actorId: string | null;
  details: Record<string, unknown> | null;
  createdAt: string;
}

export type IAuditLogListResponse = IPaginatedResponse<IAuditLog>;

export interface IListAuditLogsParams {
  page?: number;
  limit?: number;
  q?: string;
  entityType?: string;
  action?: string;
  entityId?: string;
  actorId?: string;
  actorType?: AuditActorType;
  dateFrom?: string;
  dateTo?: string;
  sortOrder?: "asc" | "desc";
}
