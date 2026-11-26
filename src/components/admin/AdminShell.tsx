"use client";

import * as React from "react";
import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Boxes,
  FolderTree,
  History,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  Package,
  Palette,
  ShoppingBag,
  ShoppingCart,
  Store,
  Tag,
  Truck,
  Users,
  X,
} from "lucide-react";
import { NotificationBell } from "@/components/shared/NotificationBell";
import { NotificationPreferencesDialog } from "@/components/shared/NotificationPreferencesDialog";
import { ThemeModeToggle } from "@/components/shared/ThemeModeToggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useActiveTheme } from "@/hooks/use-active-theme";
import { adminRoutes, publicRoutes } from "@/lib/routes/routes";
import { cn } from "@/lib/utils";
import { useLogout } from "@/services/auth/mutations";
import { useAuthStore } from "@/stores/auth-store";

const ADMIN_NAV_ITEMS = [
  { href: adminRoutes.dashboard, label: "Dashboard", icon: LayoutDashboard },
  { href: adminRoutes.categories, label: "Categories", icon: FolderTree },
  { href: adminRoutes.brands, label: "Brands", icon: Tag },
  { href: adminRoutes.suppliers, label: "Suppliers", icon: Truck },
  { href: adminRoutes.products, label: "Products", icon: ShoppingBag },
  { href: adminRoutes.inventory, label: "Inventory", icon: Boxes },
  { href: adminRoutes.orders, label: "Orders", icon: ShoppingCart },
  { href: adminRoutes.customers, label: "Customers", icon: Users },
  { href: adminRoutes.reviews, label: "Reviews", icon: MessageSquare },
  { href: adminRoutes.banners, label: "Banners", icon: ImageIcon },
  { href: adminRoutes.theme, label: "Theme Settings", icon: Palette },
  { href: adminRoutes.auditLogs, label: "Audit Logs", icon: History },
] as const;

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [prefsOpen, setPrefsOpen] = useState(false);

  const user = useAuthStore((state) => state.user);
  const logoutMutation = useLogout();
  const { theme } = useActiveTheme();

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSettled: () => {
        setSidebarOpen(false);
        router.replace(publicRoutes.login);
      },
    });
  };

  const renderNavLinks = (onNavigate?: () => void) => (
    <nav className="flex flex-col gap-1" aria-label="Admin navigation">
      {ADMIN_NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors",
              isActive
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
            )}
          >
            <Icon className="size-4 shrink-0" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen flex-1 bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-card lg:flex">
        <div className="flex h-16 items-center gap-2 border-b border-border px-5">
          <span className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Package className="size-4" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-foreground">
              The-Daily-Tokri
            </p>
            <p className="text-xs text-muted-foreground">Admin Console</p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4">{renderNavLinks()}</div>

        <div className="border-t border-border p-4">
          <Button asChild variant="outline" size="sm" className="w-full justify-start">
            <Link href={publicRoutes.shop}>
              <Store className="size-4" />
              View Storefront
            </Link>
          </Button>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-foreground/40"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 flex w-64 flex-col border-r border-border bg-card">
            <div className="flex h-16 items-center justify-between border-b border-border px-5">
              <span className="text-sm font-bold text-foreground">Admin Console</span>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                aria-label="Close admin menu"
                onClick={() => setSidebarOpen(false)}
              >
                <X className="size-4" />
              </Button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              {renderNavLinks(() => setSidebarOpen(false))}
            </div>
            <div className="border-t border-border p-4">
              <Button
                asChild
                variant="outline"
                size="sm"
                className="w-full justify-start"
                onClick={() => setSidebarOpen(false)}
              >
                <Link href={publicRoutes.shop}>
                  <Store className="size-4" />
                  View Storefront
                </Link>
              </Button>
            </div>
          </aside>
        </div>
      ) : null}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border border-t-2 border-t-primary bg-card/95 px-6 backdrop-blur">
          <div className="flex items-center gap-3">
            <Button
              type="button"
              size="icon"
              variant="outline"
              className="lg:hidden"
              aria-label="Open admin menu"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="size-4" />
            </Button>
            <span className="text-sm font-semibold text-foreground lg:hidden">
              Admin Console
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href={adminRoutes.theme}
              className="hidden items-center gap-1.5 rounded-md border border-border bg-secondary/70 px-2.5 py-1 text-xs font-medium text-secondary-foreground hover:bg-secondary sm:inline-flex"
              title="Manage storewide theme"
            >
              <Palette className="size-3.5 text-primary" />
              <span>{theme.eventBanner?.tag ?? theme.name}</span>
            </Link>
            <NotificationBell />
            <Button
              type="button"
              size="icon"
              variant="outline"
              aria-label="Notification preferences"
              title="Email & alert preferences"
              onClick={() => setPrefsOpen(true)}
            >
              <Mail className="size-4" />
            </Button>
            <ThemeModeToggle />
            {user ? (
              <div className="hidden items-center gap-2 text-xs sm:flex">
                <span className="font-medium text-foreground">{user.name}</span>
                <Badge variant="info">{user.role}</Badge>
              </div>
            ) : null}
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
          </div>
        </header>

        <div className="mx-auto w-full max-w-6xl flex-1 px-6 py-8">{children}</div>
      </div>

      <NotificationPreferencesDialog
        open={prefsOpen}
        onOpenChange={setPrefsOpen}
      />
    </div>
  );
}
