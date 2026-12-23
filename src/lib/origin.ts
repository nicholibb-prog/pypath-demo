/** Progress is stored per browser origin. This is the only supported address. */
export const CANONICAL_ORIGIN = "http://127.0.0.1:4173";

/**
 * Returns a warning when `href` is not the canonical origin.
 * Paths under that origin (`/today`, `/settings`) are the same bucket.
 */
export function describeOriginMismatch(href: string): string | null {
  let origin = "";
  try {
    origin = new URL(href).origin;
  } catch {
    return `PyPath keeps progress for ${CANONICAL_ORIGIN} only. Open that address to use the studio saved on this device.`;
  }
  if (origin === CANONICAL_ORIGIN) return null;
  return `This page is ${origin}. PyPath keeps progress for ${CANONICAL_ORIGIN} only. Open that address to see the progress saved there. localhost, another port, and https are different storage buckets.`;
}
