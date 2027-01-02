/** Progress is stored per browser origin. This is the only supported address. */
export const CANONICAL_ORIGIN = "http://127.0.0.1:4173";

/**
 * Returns a warning when `href` is a local address other than the canonical one.
 * A hosted copy, such as the public demo, is its own home and gets no warning.
 * Paths under that origin (`/today`, `/settings`) are the same bucket.
 */
export function describeOriginMismatch(href: string): string | null {
  let origin = "";
  let hostname = "";
  try {
    ({ origin, hostname } = new URL(href));
  } catch {
    return `PyPath keeps progress for ${CANONICAL_ORIGIN} only. Open that address to use the studio saved on this device.`;
  }
  if (origin === CANONICAL_ORIGIN) return null;
  if (!/^(localhost|127(\.\d+){3}|\[::1\])$/.test(hostname)) return null;
  return `This page is ${origin}. PyPath keeps progress for ${CANONICAL_ORIGIN} only. Open that address to see the progress saved there. localhost, another port, and https are different storage buckets.`;
}
