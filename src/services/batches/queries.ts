"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { batchService } from "./index";
import type { IBatchListParams } from "./types";

export const batchKeys = {
  all: ["batches"] as const,
  list: (params: IBatchListParams) => ["batches", "list", params] as const,
  detail: (id: string) => ["batches", "detail", id] as const,
};

export function useGetAdminBatches(params: IBatchListParams = {}, enabled = true) {
  return useQuery({
    queryKey: batchKeys.list(params),
    queryFn: ({ signal }) => batchService.listAdmin(params, signal),
    enabled,
    placeholderData: keepPreviousData,
  });
}

export function useGetAdminBatchDetail(id: string, enabled = true) {
  return useQuery({
    queryKey: batchKeys.detail(id),
    queryFn: ({ signal }) => batchService.getAdminDetail(id, signal),
    enabled: enabled && Boolean(id),
  });
}
