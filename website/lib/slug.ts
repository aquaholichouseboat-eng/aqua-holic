/**
 * Normalize a CMS or URL slug (handles URL-encoded spaces, uppercase, and trailing whitespace)
 * so links and dynamic route lookups never 404 due to formatting differences.
 */
export function normalizeSlug(raw?: string | null): string {
  if (!raw) return '';
  let decoded = raw;
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    decoded = raw;
  }
  return decoded
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
