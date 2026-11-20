import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";

export default function OrdersPage() {
  return (
    <main className="space-y-6">
      <PageHeader title="My Orders" description="Track and manage your orders." />
      <EmptyState
        title="Orders module ready"
        message="Connect customer orders list here."
      />
    </main>
  );
}
