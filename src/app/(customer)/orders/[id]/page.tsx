import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { CustomerOrderDetailView } from "../(components)/CustomerOrderDetailView";

async function OrderDetailLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <CustomerOrderDetailView orderId={id} />;
}

export default function CustomerOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <Skeleton className="h-12 w-64" />
          <Skeleton className="h-64 w-full rounded-lg" />
        </div>
      }
    >
      <OrderDetailLoader params={params} />
    </Suspense>
  );
}
