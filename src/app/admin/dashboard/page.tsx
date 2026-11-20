import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";

export default function AdminDashboardPage() {
  return (
    <main className="space-y-6">
      <PageHeader title="Admin Dashboard" description="Store overview and KPIs." />
      <EmptyState
        title="Dashboard module ready"
        message="Connect admin dashboard summary here."
      />
    </main>
  );
}
