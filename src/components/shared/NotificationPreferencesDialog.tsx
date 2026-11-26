"use client";

import * as React from "react";
import { Mail } from "lucide-react";
import { ErrorState } from "@/components/shared/ErrorState";
import { NotificationPreferencesFields } from "@/components/shared/NotificationPreferencesFields";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useUpdateUserPreferences } from "@/services/user/mutations";
import { useGetUserPreferences } from "@/services/user/queries";
import { useAuthStore } from "@/stores/auth-store";

export interface NotificationPreferencesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Modal dialog for toggling server-persisted live alert and email notification preferences. */
export function NotificationPreferencesDialog({
  open,
  onOpenChange,
}: NotificationPreferencesDialogProps) {
  const role = useAuthStore((state) => state.user?.role);
  const isAdmin = role === "ADMIN";

  const {
    data: prefs,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetUserPreferences(open);
  const updatePrefsMutation = useUpdateUserPreferences();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <Mail className="size-4 text-primary" />
            <DialogTitle>Notification Preferences</DialogTitle>
          </div>
          <DialogDescription>
            {isAdmin
              ? "Choose whether store alerts arrive in your live bell, email inbox, or both."
              : "Control how you receive order updates and account alerts."}
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <Skeleton className="h-24 w-full rounded-lg" />
            <Skeleton className="h-24 w-full rounded-lg" />
          </div>
        ) : isError ? (
          <ErrorState
            title="Could not load preferences"
            message={error.message}
            onRetry={() => refetch()}
          />
        ) : (
          <NotificationPreferencesFields
            preferences={prefs}
            isLoading={isLoading}
            isPending={updatePrefsMutation.isPending}
            onUpdate={(payload) => updatePrefsMutation.mutate(payload)}
            pushDescription={
              isAdmin
                ? "Receive live order, stock, and review alerts in the admin header bell."
                : undefined
            }
            emailDescription={
              isAdmin
                ? "Receive emails for paid orders, customer cancellations, and out-of-stock alerts."
                : "Receive emails for payment confirmation, delivery readiness, and cancellations/refunds."
            }
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
