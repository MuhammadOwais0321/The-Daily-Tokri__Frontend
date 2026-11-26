const DEFAULT_API_URL = "https://the-daily-tokri-api.onrender.com/api/v1";

const rawApiUrl =
  process.env.NEXT_PUBLIC_API_URL?.trim() ||
  process.env.NEXT_PUBLIC_BASE_URL?.trim() ||
  "";

if (
  typeof window !== "undefined" &&
  process.env.NODE_ENV === "production" &&
  !rawApiUrl
) {
  console.warn(
    `[config] NEXT_PUBLIC_API_URL is not set; falling back to ${DEFAULT_API_URL}`,
  );
}

/** Public client configuration. Keep all `process.env` reads centralized here. */
export const config = {
  apiUrl: (rawApiUrl || DEFAULT_API_URL).replace(/\/+$/, ""),
} as const;
