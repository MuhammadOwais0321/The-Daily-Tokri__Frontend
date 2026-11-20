import * as React from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { AuthGuard } from "@/components/shared/AuthGuard";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard expectedRole="ADMIN">
      <AdminShell>{children}</AdminShell>
    </AuthGuard>
  );
}
