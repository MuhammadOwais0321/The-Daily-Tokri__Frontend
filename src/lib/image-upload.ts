export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
] as const;

/** Validates an image file's MIME type and byte limit before upload. */
export function validateImageFile(file: File, maxBytes: number): string | null {
  if (
    !ALLOWED_IMAGE_MIME_TYPES.includes(
      file.type.toLowerCase() as (typeof ALLOWED_IMAGE_MIME_TYPES)[number],
    )
  ) {
    return "Invalid image format. Allowed formats: JPEG, PNG, WEBP, GIF.";
  }

  if (file.size > maxBytes) {
    const maxMb = Math.round((maxBytes / (1024 * 1024)) * 10) / 10;
    return `Image size must not exceed ${maxMb} MB.`;
  }

  return null;
}
