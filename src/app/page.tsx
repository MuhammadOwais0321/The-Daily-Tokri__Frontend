import Link from "next/link";
import { ArrowRight, Leaf, ShieldCheck, Truck } from "lucide-react";
import { FeaturedCategoriesSection } from "@/components/customer/FeaturedCategoriesSection";
import { PromotionalBanners } from "@/components/customer/PromotionalBanners";
import { SiteHeader } from "@/components/customer/SiteHeader";
import { ThemedHeroBanner } from "@/components/shared/ThemedHeroBanner";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { publicRoutes } from "@/lib/routes/routes";

const STORE_HIGHLIGHTS = [
  {
    title: "Fresh Daily Groceries",
    description:
      "Hand-picked produce, pantry staples, and everyday essentials stocked fresh.",
    icon: Leaf,
  },
  {
    title: "Delivery or Store Pickup",
    description:
      "Get groceries delivered to your door or schedule a quick store pickup.",
    icon: Truck,
  },
  {
    title: "Trusted & Transparent",
    description:
      "Clear pricing, live stock availability, and easy order status tracking.",
    icon: ShieldCheck,
  },
] as const;

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-10 px-6 py-10">
        <ThemedHeroBanner
          title="The-Daily-Tokri Grocery Store"
          subtitle="Fresh groceries, seasonal specials, and fast delivery or pickup."
          actions={
            <Button asChild variant="cta">
              <Link href={publicRoutes.shop}>
                Browse Shop
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          }
        />

        <PromotionalBanners />

        <FeaturedCategoriesSection />

        <section aria-label="Store highlights" className="grid gap-4 md:grid-cols-3">
          {STORE_HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.title}>
                <CardHeader className="space-y-3">
                  <div className="flex size-10 items-center justify-center rounded-md bg-primary/10 text-primary">
                    <Icon className="size-5" />
                  </div>
                  <div className="space-y-1">
                    <CardTitle className="text-base">{item.title}</CardTitle>
                    <CardDescription>{item.description}</CardDescription>
                  </div>
                </CardHeader>
              </Card>
            );
          })}
        </section>

        <section className="flex flex-col items-start justify-between gap-4 rounded-lg border border-border bg-card p-6 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-card-foreground">
              Explore our latest catalog
            </h2>
            <p className="text-sm text-muted-foreground">
              Search products, filter by category, and build your grocery basket in minutes.
            </p>
          </div>
          <Button asChild variant="cta">
            <Link href={publicRoutes.shop}>
              Start Shopping
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </section>
      </main>
    </>
  );
}
