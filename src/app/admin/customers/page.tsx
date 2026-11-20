import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";

export default function AdminCustomersPage() {
  return (
    <main className="space-y-6">
      <PageHeader title="Customers" description="View and manage customer statuses." />
      <EmptyState
        title="Customers module ready"
        message="Connect customer directory and status controls here."
      />
    </main>
  );
}
