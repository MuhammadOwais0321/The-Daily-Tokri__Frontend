"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { API_ENDPOINTS } from "@/lib/api";
import {
  playNotificationChime,
  registerNotificationAudioUnlock,
} from "@/lib/notification-sound";
import { notificationKeys } from "@/services/notifications/queries";
import { adminOrderKeys, customerOrderKeys } from "@/services/orders/queries";
import { useAuthStore } from "@/stores/auth-store";
import { useNotificationPreferenceStore } from "@/stores/notification-preference-store";

function extractNotificationIdFromFrame(frame: string): {
  isNotification: boolean;
  id?: string;
} {
  const dataLines = frame
    .split("\n")
    .filter((line) => line.startsWith("data:"))
    .map((line) => line.slice(5).trim());

  if (dataLines.length === 0) {
    return { isNotification: false };
  }

  try {
    const parsed = JSON.parse(dataLines.join("\n")) as {
      type?: string;
      payload?: { id?: string };
    };
    if (parsed.type === "heartbeat") {
      return { isNotification: false };
    }
    return {
      isNotification: true,
      id: typeof parsed.payload?.id === "string" ? parsed.payload.id : undefined,
    };
  } catch {
    return { isNotification: true };
  }
}

/**
 * Opens an authenticated Server-Sent Events (SSE) connection to `/notifications/stream`,
 * invalidates notification + order queries, and plays an optional chime when live events arrive.
 */
export function useNotificationStream(enabled: boolean) {
  const queryClient = useQueryClient();
  const token = useAuthStore((state) => state.token);

  useEffect(() => {
    if (!enabled || !token) return;

    const releaseAudioUnlock = registerNotificationAudioUnlock();
    const controller = new AbortController();
    let retryTimer: ReturnType<typeof setTimeout> | null = null;
    let active = true;

    async function connect() {
      try {
        const res = await fetch(API_ENDPOINTS.notifications.stream, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "text/event-stream",
          },
          credentials: "include",
          signal: controller.signal,
        });

        if (!res.ok || !res.body) {
          throw new Error(`SSE HTTP ${res.status}`);
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (active) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const frames = buffer.split("\n\n");
          buffer = frames.pop() ?? "";

          for (const frame of frames) {
            if (!frame.trim()) continue;
            const { isNotification, id } = extractNotificationIdFromFrame(frame);
            if (!isNotification) continue;

            queryClient.invalidateQueries({ queryKey: notificationKeys.all });
            queryClient.invalidateQueries({ queryKey: customerOrderKeys.all });
            queryClient.invalidateQueries({ queryKey: adminOrderKeys.all });

            if (useNotificationPreferenceStore.getState().soundEnabled) {
              playNotificationChime(id);
            }
          }
        }
      } catch {
        // Reconnect silently on transient stream interruptions unless aborted
      }

      if (active && !controller.signal.aborted) {
        retryTimer = setTimeout(() => {
          if (active) void connect();
        }, 15_000);
      }
    }

    void connect();

    return () => {
      active = false;
      if (retryTimer) clearTimeout(retryTimer);
      controller.abort();
      releaseAudioUnlock();
    };
  }, [enabled, token, queryClient]);
}
