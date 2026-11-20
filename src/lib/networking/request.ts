import { API_ENDPOINTS } from "@/lib/api";
import type { IAuthUser } from "@/services/auth/types";
import { useAuthStore } from "@/stores/auth-store";

/** Typed HTTP error thrown by `request()` on non-2xx responses or timeouts. */
export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  token?: string;
  contentType?: "application/json" | "multipart/form-data";
  signal?: AbortSignal;
  timeoutMs?: number;
  headers?: Record<string, string>;
  skipAuthRefresh?: boolean;
}

export interface ApiResponse<T> {
  status: number;
  data: T | null;
}

const GENERIC_HTTP_LABELS = new Set([
  "Bad Request",
  "Unauthorized",
  "Forbidden",
  "Not Found",
  "Conflict",
  "Too Many Requests",
  "Internal Server Error",
]);

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  try {
    const res = await fetch(API_ENDPOINTS.auth.refresh, {
      method: "POST",
      headers: { Accept: "application/json" },
      credentials: "include",
    });

    if (!res.ok) {
      if (res.status === 401 || res.status === 403) {
        useAuthStore.getState().logout();
      }
      return null;
    }

    const payload = (await res.json()) as {
      accessToken?: string;
      user?: IAuthUser;
    };

    if (!payload?.accessToken || !payload?.user) {
      useAuthStore.getState().logout();
      return null;
    }

    useAuthStore.getState().setAuth(payload.accessToken, payload.user);
    return payload.accessToken;
  } catch {
    // Preserve session on transient network failure
    return null;
  }
}

function getSharedRefreshToken(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = refreshAccessToken().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

/** Extracts a human-readable message from NestJS / Prisma error response shapes. */
export function extractApiMessage(payload: unknown, fallback: string): string {
  if (typeof payload === "string" && payload.trim()) {
    return payload.trim();
  }

  if (!isRecord(payload)) {
    return fallback;
  }

  const rawMessage = payload.message;
  if (typeof rawMessage === "string" && rawMessage.trim()) {
    return rawMessage.trim();
  }

  if (Array.isArray(rawMessage) && rawMessage.length > 0) {
    const joined = rawMessage
      .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
      .join(", ");
    if (joined) return joined;
  }

  if (isRecord(rawMessage) && typeof rawMessage.message === "string" && rawMessage.message.trim()) {
    return rawMessage.message.trim();
  }

  if (Array.isArray(payload.errors) && payload.errors.length > 0) {
    const first = payload.errors[0];
    if (typeof first === "string" && first.trim()) return first.trim();
    if (isRecord(first) && typeof first.message === "string" && first.message.trim()) {
      return first.message.trim();
    }
  }

  if (typeof payload.error === "string" && payload.error.trim() && !GENERIC_HTTP_LABELS.has(payload.error.trim())) {
    return payload.error.trim();
  }

  return fallback;
}

/** Centralized fetch wrapper attaching auth headers, refreshing expired tokens on 401, and parsing NestJS errors. */
export async function request<T>(
  url: string,
  data?: unknown,
  options: RequestOptions = {},
): Promise<ApiResponse<T>> {
  const {
    method = "GET",
    token,
    contentType = "application/json",
    signal,
    timeoutMs,
    headers: customHeaders = {},
    skipAuthRefresh = false,
  } = options;

  const headers: Record<string, string> = {
    Accept: "application/json",
    ...customHeaders,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let body: BodyInit | undefined;
  if (data !== undefined && method !== "GET") {
    if (data instanceof FormData) {
      body = data;
    } else {
      headers["Content-Type"] = contentType;
      body = JSON.stringify(data);
    }
  }

  const timeoutController = timeoutMs ? new AbortController() : undefined;
  const timeoutId = timeoutMs
    ? setTimeout(() => timeoutController?.abort(), timeoutMs)
    : undefined;

  const combinedSignal =
    signal && timeoutController
      ? AbortSignal.any([signal, timeoutController.signal])
      : (signal ?? timeoutController?.signal);

  try {
    const res = await fetch(url, {
      method,
      headers,
      body,
      credentials: "include",
      signal: combinedSignal,
    });

    if (res.status === 204) {
      return { status: 204, data: null };
    }

    const text = await res.text();
    let parsed: unknown = null;
    if (text) {
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = text;
      }
    }

    if (!res.ok) {
      if (
        res.status === 401 &&
        typeof window !== "undefined" &&
        Boolean(token) &&
        !skipAuthRefresh
      ) {
        const refreshedToken = await getSharedRefreshToken();
        if (refreshedToken) {
          return request<T>(url, data, {
            ...options,
            token: refreshedToken,
            skipAuthRefresh: true,
          });
        }
      }

      const message = extractApiMessage(
        parsed,
        res.statusText || `Request failed with status ${res.status}`,
      );
      throw new ApiError(res.status, message);
    }

    return {
      status: res.status,
      data: parsed as T,
    };
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    if (error instanceof DOMException && error.name === "AbortError" && timeoutController?.signal.aborted) {
      throw new ApiError(408, "Request timed out. Please try again.");
    }

    throw error;
  } finally {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
  }
}
