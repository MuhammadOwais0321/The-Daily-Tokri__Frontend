"use client";

import * as React from "react";
import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { ThemePageBackdrop } from "@/components/shared/ThemePageBackdrop";
import { ThemeSync } from "@/components/shared/ThemeSync";

/** Global client providers: TanStack Query + ThemeSync + ThemePageBackdrop + Sonner toast notifications. */
export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 5 * 60 * 1000,
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeSync />
      <ThemePageBackdrop />
      {children}
      <Toaster richColors position="top-right" />
    </QueryClientProvider>
  );
}
