"use client";

import * as React from "react";
import Link from "next/link";
import {
  Bell,
  Check,
  CheckCheck,
  ExternalLink,
  LoaderCircle,
  SlidersHorizontal,
  Volume2,
  VolumeX,
} from "lucide-react";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { NotificationPreferencesDialog } from "@/components/shared/NotificationPreferencesDialog";
import { Pagination } from "@/components/shared/Pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useNotificationStream } from "@/hooks/use-notification-stream";
import { playNotificationChime } from "@/lib/notification-sound";
import { adminRoutes, customerRoutes } from "@/lib/routes/routes";
import { cn } from "@/lib/utils";
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
} from "@/services/notifications/mutations";
import {
  useGetNotifications,
  useGetUnreadNotificationCount,
} from "@/services/notifications/queries";
import type { INotification } from "@/services/notifications/types";
import { useAuthStore } from "@/stores/auth-store";
import { useNotificationPreferenceStore } from "@/stores/notification-preference-store";

const PAGE_LIMIT = 8;

function formatTime(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));
}

function resolveNotificationHref(
  notification: INotification,
  role?: string,
): string | null {
  if (!notification.referenceId || !notification.referenceEvent) return null;
  const event = notification.referenceEvent.toUpperCase();
  if (event.startsWith("ORDER_")) {
    return role === "ADMIN"
      ? adminRoutes.orderDetail(notification.referenceId)
      : customerRoutes.orderDetail(notification.referenceId);
  }
  if (event.startsWith("STOCK_") && role === "ADMIN") {
    return adminRoutes.inventory;
  }
  return null;
}

export function NotificationBell() {
  const hasHydrated = useAuthStore((state) => state._hasHydrated);
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);

  const isAuthenticated = hasHydrated && Boolean(token && user);

  const [open, setOpen] = React.useState(false);
  const [prefsOpen, setPrefsOpen] = React.useState(false);
  const [page, setPage] = React.useState(1);
  const [unreadOnly, setUnreadOnly] = React.useState(false);

  useNotificationStream(isAuthenticated);

  const { data: unreadData } = useGetUnreadNotificationCount(isAuthenticated);
  const unreadCount = unreadData?.count ?? 0;

  const {
    data: listData,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetNotifications(
    {
      page,
      limit: PAGE_LIMIT,
      ...(unreadOnly ? { unreadOnly: true } : {}),
    },
    isAuthenticated && open,
  );

  const markReadMutation = useMarkNotificationRead();
  const markAllMutation = useMarkAllNotificationsRead();
  const soundEnabled = useNotificationPreferenceStore(
    (state) => state.soundEnabled,
  );
  const toggleSound = useNotificationPreferenceStore(
    (state) => state.toggleSound,
  );

  const handleToggleSound = () => {
    const nextEnabled = !soundEnabled;
    toggleSound();
    if (nextEnabled) {
      playNotificationChime();
    }
  };

  if (!isAuthenticated) return null;

  const notifications = listData?.data ?? [];
  const meta = listData?.meta;

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="icon"
        className="relative"
        aria-label={`Notifications (${unreadCount} unread)`}
        title="Notifications"
        onClick={() => {
          setPage(1);
          setOpen(true);
        }}
      >
        <Bell className="size-4" />
        {unreadCount > 0 ? (
          <span className="absolute -top-1.5 -right-1.5 flex min-w-5 items-center justify-center rounded-full bg-destructive px-1 py-0.5 text-xs leading-none font-bold text-destructive-foreground">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        ) : null}
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[85vh] max-w-xl overflow-y-auto">
          <DialogHeader>
            <div className="flex flex-wrap items-center justify-between gap-2 pr-6">
              <div>
                <DialogTitle>Notifications</DialogTitle>
                <DialogDescription>
                  Live updates for your orders and account activity.
                </DialogDescription>
              </div>
              {unreadCount > 0 ? (
                <Badge variant="info">{unreadCount} unread</Badge>
              ) : null}
            </div>
          </DialogHeader>

          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant={!unreadOnly ? "default" : "outline"}
                onClick={() => {
                  setUnreadOnly(false);
                  setPage(1);
                }}
              >
                All
              </Button>
              <Button
                type="button"
                size="sm"
                variant={unreadOnly ? "default" : "outline"}
                onClick={() => {
                  setUnreadOnly(true);
                  setPage(1);
                }}
              >
                Unread only
              </Button>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                aria-pressed={soundEnabled}
                title={
                  soundEnabled
                    ? "Mute notification sound"
                    : "Enable notification sound"
                }
                onClick={handleToggleSound}
              >
                {soundEnabled ? (
                  <Volume2 className="size-3.5" />
                ) : (
                  <VolumeX className="size-3.5 text-muted-foreground" />
                )}
                {soundEnabled ? "Sound On" : "Muted"}
              </Button>

              <Button
                type="button"
                size="sm"
                variant="outline"
                title="Manage email & live alert preferences"
                onClick={() => setPrefsOpen(true)}
              >
                <SlidersHorizontal className="size-3.5" />
                Email & Alerts
              </Button>

              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={unreadCount === 0 || markAllMutation.isPending}
                onClick={() => markAllMutation.mutate()}
              >
                {markAllMutation.isPending ? (
                  <LoaderCircle className="size-3.5 animate-spin" />
                ) : (
                  <CheckCheck className="size-3.5" />
                )}
                Mark all read
              </Button>
            </div>
          </div>

          {isLoading ? (
            <div className="space-y-2.5 py-2">
              {Array.from({ length: 4 }).map((_, idx) => (
                <Skeleton key={idx} className="h-20 w-full rounded-md" />
              ))}
            </div>
          ) : isError ? (
            <ErrorState
              title="Could not load notifications"
              message={error.message}
              onRetry={() => refetch()}
            />
          ) : notifications.length === 0 ? (
            <EmptyState
              title={unreadOnly ? "No unread notifications" : "No notifications yet"}
              message={
                unreadOnly
                  ? "You are all caught up!"
                  : "Order updates and store alerts will appear here."
              }
            />
          ) : (
            <div className="space-y-3">
              <div className="space-y-2">
                {notifications.map((item) => {
                  const href = resolveNotificationHref(item, user?.role);
                  const isMarkingThis =
                    markReadMutation.isPending &&
                    markReadMutation.variables === item.id;

                  return (
                    <div
                      key={item.id}
                      className={cn(
                        "rounded-lg border p-3.5 transition-colors",
                        item.isRead
                          ? "border-border bg-card"
                          : "border-primary/40 bg-primary/5",
                      )}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-2">
                            {!item.isRead ? (
                              <span
                                className="size-2 shrink-0 rounded-full bg-primary"
                                aria-label="Unread"
                              />
                            ) : null}
                            <p className="text-sm font-semibold text-foreground">
                              {item.title}
                            </p>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {item.message}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {formatTime(item.createdAt)}
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-1">
                          {href ? (
                            <Button
                              variant="outline"
                              size="sm"
                              asChild
                              onClick={() => {
                                if (!item.isRead) {
                                  markReadMutation.mutate(item.id);
                                }
                                setOpen(false);
                              }}
                            >
                              <Link href={href}>
                                View
                                <ExternalLink className="size-3" />
                              </Link>
                            </Button>
                          ) : null}
                          {!item.isRead ? (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              disabled={isMarkingThis}
                              aria-label="Mark notification as read"
                              onClick={() => markReadMutation.mutate(item.id)}
                            >
                              {isMarkingThis ? (
                                <LoaderCircle className="size-3.5 animate-spin" />
                              ) : (
                                <Check className="size-3.5" />
                              )}
                            </Button>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {meta ? (
                <Pagination
                  currentPage={meta.currentPage}
                  totalPages={meta.pages}
                  total={meta.total}
                  limit={meta.limit}
                  onPageChange={setPage}
                  itemLabel="notifications"
                />
              ) : null}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <NotificationPreferencesDialog
        open={prefsOpen}
        onOpenChange={setPrefsOpen}
      />
    </>
  );
}
