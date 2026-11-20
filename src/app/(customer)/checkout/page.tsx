import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";

export default function CheckoutPage() {
  return (
    <main className="space-y-6">
      <PageHeader title="Checkout" description="Select delivery or pickup and pay." />
      <EmptyState
        title="Checkout module ready"
        message="Connect order creation and mock payment flow here."
      />
    </main>
  );
}
