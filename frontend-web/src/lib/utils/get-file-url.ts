const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

/**
 * Converts a relative file path (e.g. `/uploads/profiles/xxx.jpeg`)
 * to a full URL using the API base URL.
 * Returns undefined if the input is null/undefined so AvatarImage gracefully
 * falls back to AvatarFallback.
 */
export function getFileUrl(path: string | null | undefined): string | undefined {
  if (!path) return undefined;
  // Already an absolute URL (e.g. from an external provider)
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${API_URL}${path}`;
}
