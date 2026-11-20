import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";

export default function AdminOrdersPage() {
  return (
    <main className="space-y-6">
      <PageHeader title="Orders" description="Fulfill and manage customer orders." />
      <EmptyState
        title="Admin orders module ready"
        message="Connect admin order workflow here."
      />
    </main>
  );
}
