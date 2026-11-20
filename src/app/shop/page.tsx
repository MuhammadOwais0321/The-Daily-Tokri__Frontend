import { Suspense } from "react";
import { PromotionalBanners } from "@/components/customer/PromotionalBanners";
import { SiteHeader } from "@/components/customer/SiteHeader";
import { ThemedHeroBanner } from "@/components/shared/ThemedHeroBanner";
import { Skeleton } from "@/components/ui/skeleton";
import { ShopView } from "./(components)/ShopView";

export default function ShopPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-6 py-8">
        <ThemedHeroBanner
          title="Shop"
          subtitle="Browse active products and categories."
        />
        <PromotionalBanners />
        <Suspense
          fallback={
            <div className="grid gap-6 lg:grid-cols-4">
              <Skeleton className="h-72 w-full rounded-lg" />
              <div className="grid gap-4 sm:grid-cols-2 lg:col-span-3 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <Skeleton key={idx} className="h-80 w-full rounded-lg" />
                ))}
              </div>
            </div>
          }
        >
          <ShopView />
        </Suspense>
      </main>
    </>
  );
}
