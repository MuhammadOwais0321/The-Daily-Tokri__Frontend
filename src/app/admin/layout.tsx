import * as React from "react";
import { Suspense } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { AuthGuard } from "@/components/shared/AuthGuard";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard expectedRole="ADMIN">
      <Suspense fallback={<div className="min-h-screen bg-background" />}>
        <AdminShell>{children}</AdminShell>
      </Suspense>
    </AuthGuard>
  );
}
