import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { AdminOrderDetailView } from "../(components)/AdminOrderDetailView";

async function AdminOrderDetailLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <AdminOrderDetailView orderId={id} />;
}

export default function AdminOrderDetailPage({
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
      <AdminOrderDetailLoader params={params} />
    </Suspense>
  );
}
