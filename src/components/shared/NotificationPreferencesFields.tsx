"use client";

import * as React from "react";
import type {
  IUpdateUserPreferencesPayload,
  IUserPreference,
} from "@/services/user/types";

export interface NotificationPreferencesFieldsProps {
  preferences?: IUserPreference;
  isLoading: boolean;
  isPending: boolean;
  onUpdate: (payload: IUpdateUserPreferencesPayload) => void;
  pushDescription?: string;
  emailDescription?: string;
}

/** Shared toggle checkboxes for persisted `pushNotification` and `emailNotification` preferences. */
export function NotificationPreferencesFields({
  preferences,
  isLoading,
  isPending,
  onUpdate,
  pushDescription = "Receive real-time order status updates in the header bell.",
  emailDescription = "Receive important order confirmation and delivery emails.",
}: NotificationPreferencesFieldsProps) {
  const disabled = isLoading || isPending;

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-border p-4 hover:bg-accent/40">
        <input
          type="checkbox"
          className="mt-0.5 size-4 cursor-pointer rounded border-input accent-primary"
          checked={preferences?.pushNotification ?? true}
          disabled={disabled}
          onChange={(e) => onUpdate({ pushNotification: e.target.checked })}
        />
        <div>
          <p className="text-sm font-medium text-foreground">
            Live In-App Alerts
          </p>
          <p className="text-xs text-muted-foreground">{pushDescription}</p>
        </div>
      </label>

      <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-border p-4 hover:bg-accent/40">
        <input
          type="checkbox"
          className="mt-0.5 size-4 cursor-pointer rounded border-input accent-primary"
          checked={preferences?.emailNotification ?? true}
          disabled={disabled}
          onChange={(e) => onUpdate({ emailNotification: e.target.checked })}
        />
        <div>
          <p className="text-sm font-medium text-foreground">
            Email Notifications
          </p>
          <p className="text-xs text-muted-foreground">{emailDescription}</p>
        </div>
      </label>
    </div>
  );
}
