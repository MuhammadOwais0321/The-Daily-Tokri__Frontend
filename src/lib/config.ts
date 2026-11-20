/** Public client configuration. Keep all `process.env` reads centralized here. */
export const config = {
  apiUrl:
    process.env.NEXT_PUBLIC_API_URL ||
    process.env.NEXT_PUBLIC_BASE_URL ||
    "http://localhost:4000/api/v1",
} as const;
