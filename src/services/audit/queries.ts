"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { auditService } from "./index";
import type { IListAuditLogsParams } from "./types";

export const adminAuditKeys = {
  all: ["adminAuditLogs"] as const,
  list: (params: IListAuditLogsParams) =>
    ["adminAuditLogs", "list", params] as const,
};

export function useGetAdminAuditLogs(
  params: IListAuditLogsParams = {},
  enabled = true,
) {
  return useQuery({
    queryKey: adminAuditKeys.list(params),
    queryFn: ({ signal }) => auditService.list(params, signal),
    placeholderData: keepPreviousData,
    enabled,
  });
}
