import * as React from "react";
import { Suspense } from "react";
import { SiteHeader } from "@/components/customer/SiteHeader";
import { AuthGuard } from "@/components/shared/AuthGuard";

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Suspense fallback={<div className="h-16 border-b border-border bg-card" />}>
        <SiteHeader />
      </Suspense>
      <AuthGuard expectedRole="CUSTOMER">
        <div className="mx-auto w-full max-w-6xl flex-1 px-6 py-8">{children}</div>
      </AuthGuard>
    </>
  );
}
