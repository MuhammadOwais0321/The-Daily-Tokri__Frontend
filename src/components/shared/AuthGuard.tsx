"use client";

import * as React from "react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/networking/request";
import { adminRoutes, publicRoutes } from "@/lib/routes/routes";
import { useGetMe } from "@/services/auth/queries";
import type { UserRole } from "@/services/auth/types";
import { useAuthStore } from "@/stores/auth-store";

export interface AuthGuardProps {
  expectedRole?: UserRole;
  children: React.ReactNode;
}

/**
 * Client-side route protection guard.
 * Waits for Zustand hydration, verifies the session via `GET /auth/me`,
 * logs out only on 401/403 (preserving session on transient network/5xx errors),
 * and redirects mismatched roles to their respective area.
 */
export function AuthGuard({ expectedRole, children }: AuthGuardProps) {
  const router = useRouter();
  const hasHydrated = useAuthStore((state) => state._hasHydrated);
  const token = useAuthStore((state) => state.token);
  const storeUser = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const logout = useAuthStore((state) => state.logout);

  const { data: verifiedUser, error, isLoading } = useGetMe(hasHydrated && Boolean(token));

  useEffect(() => {
    if (verifiedUser) {
      setUser(verifiedUser);
    }
  }, [verifiedUser, setUser]);

  useEffect(() => {
    if (!hasHydrated) return;

    if (!token) {
      router.replace(publicRoutes.login);
      return;
    }

    if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
      logout();
      router.replace(publicRoutes.login);
      return;
    }

    const activeUser = verifiedUser ?? storeUser;
    if (expectedRole && activeUser && activeUser.role !== expectedRole) {
      router.replace(
        activeUser.role === "ADMIN" ? adminRoutes.dashboard : publicRoutes.shop,
      );
    }
  }, [hasHydrated, token, error, verifiedUser, storeUser, expectedRole, logout, router]);

  if (!hasHydrated || !token || (isLoading && !storeUser)) {
    return (
      <div className="mx-auto w-full max-w-5xl space-y-4 p-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  const activeUser = verifiedUser ?? storeUser;
  if (expectedRole && activeUser && activeUser.role !== expectedRole) {
    return null;
  }

  return <>{children}</>;
}
