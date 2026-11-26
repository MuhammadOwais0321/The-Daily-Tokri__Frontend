"use client";

import * as React from "react";
import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Package,
  ShoppingBag,
  ShoppingCart,
  Store,
  User as UserIcon,
  X,
} from "lucide-react";
import { ThemeBunting } from "@/components/shared/ThemeBunting";
import { ThemeEventBanner } from "@/components/shared/ThemeEventBanner";
import { ThemeModeToggle } from "@/components/shared/ThemeModeToggle";
import { NotificationBell } from "@/components/shared/NotificationBell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { adminRoutes, customerRoutes, publicRoutes } from "@/lib/routes/routes";
import { cn } from "@/lib/utils";
import { useLogout } from "@/services/auth/mutations";
import { useGetCart } from "@/services/cart/queries";
import { useAuthStore } from "@/stores/auth-store";

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const hasHydrated = useAuthStore((state) => state._hasHydrated);
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const logoutMutation = useLogout();

  const isAuthenticated = hasHydrated && Boolean(token && user);
  const isCustomer = isAuthenticated && user?.role === "CUSTOMER";
  const isAdmin = hasHydrated && isAuthenticated && user?.role === "ADMIN";
  const { data: cart } = useGetCart(isCustomer);
  const cartCount = cart?.totalQuantity ?? 0;

  const navLinks = [
    { href: publicRoutes.home, label: "Home", icon: Store },
    { href: publicRoutes.shop, label: "Shop", icon: ShoppingBag },
    ...(isCustomer
      ? [
          { href: customerRoutes.cart, label: "Cart", icon: ShoppingCart },
          { href: customerRoutes.orders, label: "Orders", icon: Package },
          { href: customerRoutes.addresses, label: "Addresses", icon: MapPin },
          { href: customerRoutes.profile, label: "Profile", icon: UserIcon },
        ]
      : []),
  ];

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSettled: () => {
        setMobileOpen(false);
        router.replace(publicRoutes.login);
      },
    });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border border-t-2 border-t-primary bg-card/95 backdrop-blur">
      <ThemeEventBanner />
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-6">
        <Link
          href={publicRoutes.home}
          className="flex items-center gap-2 font-bold tracking-tight text-foreground"
        >
          <span className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Store className="size-4" />
          </span>
          <span>The-Daily-Tokri</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {navLinks.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Button
                key={item.href}
                asChild
                size="sm"
                variant={active ? "secondary" : "ghost"}
                className={cn(active && "font-semibold")}
              >
                <Link href={item.href}>
                  <Icon className="size-4" />
                  {item.label}
                  {item.href === customerRoutes.cart && cartCount > 0 ? (
                    <Badge variant="default" className="ml-0.5 px-1.5 py-0 text-xs">
                      {cartCount}
                    </Badge>
                  ) : null}
                </Link>
              </Button>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <NotificationBell />
          <ThemeModeToggle />
          {isAuthenticated && user ? (
            <>
              {isAdmin ? (
                <Button asChild size="sm" variant="default">
                  <Link href={adminRoutes.dashboard}>
                    <LayoutDashboard className="size-4" />
                    Admin Console
                  </Link>
                </Button>
              ) : null}
              {isCustomer ? (
                <Link
                  href={customerRoutes.profile}
                  className="flex items-center gap-2 rounded-md border border-border bg-background px-2.5 py-1 text-xs transition-colors hover:bg-accent"
                  title={user.email}
                >
                  <UserIcon className="size-3.5 text-muted-foreground" />
                  <span className="max-w-32 truncate font-medium text-foreground">
                    {user.name}
                  </span>
                  <Badge variant="secondary">{user.role}</Badge>
                </Link>
              ) : (
                <div
                  className="flex items-center gap-2 rounded-md border border-border bg-background px-2.5 py-1 text-xs"
                  title={user.email}
                >
                  <UserIcon className="size-3.5 text-muted-foreground" />
                  <span className="max-w-32 truncate font-medium text-foreground">
                    {user.name}
                  </span>
                  <Badge variant="secondary">{user.role}</Badge>
                </div>
              )}
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={logoutMutation.isPending}
                onClick={handleLogout}
              >
                <LogOut className="size-4" />
                Logout
              </Button>
            </>
          ) : (
            <>
              <Button asChild size="sm" variant="ghost">
                <Link href={publicRoutes.login}>Sign In</Link>
              </Button>
              <Button asChild size="sm" variant="cta">
                <Link href={publicRoutes.register}>Register</Link>
              </Button>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          {isAdmin ? (
            <Button asChild size="sm" variant="default">
              <Link href={adminRoutes.dashboard}>
                <LayoutDashboard className="size-4" />
                Admin
              </Link>
            </Button>
          ) : null}
          <NotificationBell />
          <ThemeModeToggle />
          <Button
            type="button"
            size="icon"
            variant="ghost"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </Button>
        </div>
      </div>

      {mobileOpen ? (
        <div className="border-t border-border bg-card px-6 py-4 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Button
                  key={item.href}
                  asChild
                  size="sm"
                  variant={active ? "secondary" : "ghost"}
                  className="justify-start"
                  onClick={() => setMobileOpen(false)}
                >
                  <Link href={item.href}>
                    <Icon className="size-4" />
                    {item.label}
                    {item.href === customerRoutes.cart && cartCount > 0 ? (
                      <Badge variant="default" className="ml-auto px-1.5 py-0 text-xs">
                        {cartCount}
                      </Badge>
                    ) : null}
                  </Link>
                </Button>
              );
            })}
          </nav>

          <div className="mt-4 flex flex-col gap-2 border-t border-border pt-4">
            {isAuthenticated && user ? (
              <>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">{user.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                  </div>
                  <Badge variant="secondary">{user.role}</Badge>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={logoutMutation.isPending}
                  onClick={handleLogout}
                >
                  <LogOut className="size-4" />
                  Logout
                </Button>
              </>
            ) : (
              <div className="flex gap-2">
                <Button
                  asChild
                  size="sm"
                  variant="outline"
                  className="flex-1"
                  onClick={() => setMobileOpen(false)}
                >
                  <Link href={publicRoutes.login}>Sign In</Link>
                </Button>
                <Button
                  asChild
                  size="sm"
                  variant="cta"
                  className="flex-1"
                  onClick={() => setMobileOpen(false)}
                >
                  <Link href={publicRoutes.register}>Register</Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      ) : null}
      <div className="pointer-events-none absolute top-full right-0 left-0">
        <ThemeBunting />
      </div>
    </header>
  );
}
