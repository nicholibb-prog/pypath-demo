/**
 * Response headers for every deployed file. Keep public/_headers, netlify.toml
 * and vercel.json in sync — src/security-headers.test.ts fails if they drift.
 *
 * Pyodide is served from this origin (dist/pyodide), so script-src needs no
 * third-party host at all; 'wasm-unsafe-eval' lets it compile WebAssembly
 * without 'unsafe-eval'. connect-src still limits where learner Python
 * (`import js`) can send data.
 *
 * The natural-voice model is the one exception, and it is a data-only one. Its
 * code (transformers.js and the onnxruntime wasm loader) is bundled or copied
 * to /ort/, so script-src stays unchanged; only the Kokoro weights come from
 * the Hugging Face hub. That fetch happens after the learner turns the natural
 * voice on, and the browser caches it for later offline use.
 */
export const MODEL_HOSTS = "https://huggingface.co https://*.hf.co";

export const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self' 'wasm-unsafe-eval'",
  `connect-src 'self' ${MODEL_HOSTS}`,
  "worker-src 'self' blob:",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

/** For the policy tag inside the page. Browsers ignore frame-ancestors there, and say so in the console. */
export const META_CONTENT_SECURITY_POLICY = CONTENT_SECURITY_POLICY.split("; ")
  .filter((rule) => !rule.startsWith("frame-ancestors"))
  .join("; ");

/** Needed for SharedArrayBuffer (input() and interrupt in the Python worker). */
export const ISOLATION_HEADERS = {
  "Cross-Origin-Opener-Policy": "same-origin",
  "Cross-Origin-Embedder-Policy": "credentialless",
} as const;

export const HARDENING_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "no-referrer",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains; preload",
} as const;

/**
 * What the service worker adds to every page and file, for hosts that cannot send
 * headers. HSTS only counts from the network. The content policy is in the page itself.
 */
export const OFFLINE_HEADERS: Record<string, string> = Object.fromEntries(
  Object.entries({ ...ISOLATION_HEADERS, ...HARDENING_HEADERS }).filter(([name]) => name !== "Strict-Transport-Security"),
);

/** Vite dev injects inline scripts (React refresh) and an HMR socket, so CSP is production/preview only. */
export const DEV_HEADERS: Record<string, string> = { ...ISOLATION_HEADERS, ...HARDENING_HEADERS };

export const PRODUCTION_HEADERS: Record<string, string> = {
  ...DEV_HEADERS,
  "Content-Security-Policy": CONTENT_SECURITY_POLICY,
};

/**
 * Hashed Vite files under /assets/ can be cached forever. The HTML shell must
 * revalidate so a new deploy is picked up. These are path-specific; the
 * catch-all security rule does not set Cache-Control.
 */
export const IMMUTABLE_ASSET_CACHE = "public, max-age=31536000, immutable";
export const DOCUMENT_CACHE = "no-cache";
