/*
 * Keeps a full copy of the app and of Python on the device, so both open with no network.
 *
 * The build puts three constants above this file (see offlineCopy in vite.config.ts):
 *   FILES    every published file and the SHA-256 of its content
 *   ON_USE   files kept only once they are used (the optional natural voice)
 *   HEADERS  isolation and hardening headers that some hosts, such as GitHub Pages, cannot send
 *
 * How it stays correct:
 *   - Opening a page asks the network for the newest app first. The copy is for when that fails.
 *   - Each file is stored under its content hash and refused if the content does not match it,
 *     so an error page, or half of an old deploy, can never be kept.
 *   - A new version installs in full beside the old one and takes over when the app's tabs are
 *     closed. An open lesson never has its files changed under it.
 */
const SCOPE = new URL("./", self.location.href).href;
const CACHE = `pypath ${SCOPE}`;
const NETWORK_PATIENCE_MS = 4000;

const keyFor = (file) => `${SCOPE}${file}?sha256=${encodeURIComponent(FILES[file])}`;
const kept = async (file) => (await caches.open(CACHE)).match(keyFor(file));

/** Files being fetched for the copy right now. Asking twice for a large file at once can make the browser drop both. */
const underway = new Map();

/** Download a file, check it, keep it. Fetch itself rejects content that does not match the hash. */
function keep(file) {
  if (!underway.has(file)) underway.set(file, download(file).finally(() => underway.delete(file)));
  return underway.get(file);
}

async function download(file) {
  if (await kept(file)) return;
  const response = await fetch(SCOPE + file, { cache: "no-cache", integrity: `sha256-${FILES[file]}` });
  if (!response.ok) throw new Error(`${file}: status ${response.status}`);
  await (await caches.open(CACHE)).put(keyFor(file), response);
}

/** Keep what the page has just downloaded, if it is the right content. */
async function keepDownloaded(file, response) {
  if (!response.ok) return;
  const content = await response.arrayBuffer();
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", content));
  if (btoa(String.fromCharCode(...digest)) !== FILES[file]) return;
  await (await caches.open(CACHE)).put(keyFor(file), new Response(content, { headers: response.headers }));
}

const isPython = (file) => file.startsWith("pyodide/");

self.addEventListener("install", (event) => {
  event.waitUntil(Promise.all(Object.keys(FILES).filter((file) => !ON_USE.includes(file) && !isPython(file)).map(keep)));
});

/** Python is large, so the page asks for it when it is not busy downloading Python itself (see register.ts). */
self.addEventListener("message", (event) => {
  if (event.data === "keep python") event.waitUntil(Promise.allSettled(Object.keys(FILES).filter(isPython).map(keep)));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      const current = new Set(Object.keys(FILES).map(keyFor));
      for (const request of await cache.keys()) if (!current.has(request.url)) await cache.delete(request);
      await self.clients.claim();
    })(),
  );
});

/** Same response, plus the headers. Everything from this site needs them, or an isolated page may not use it. */
function withHeaders(response) {
  if (response.type === "opaque" || response.type === "error") return response;
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(HEADERS)) headers.set(name, value);
  const empty = response.status === 204 || response.status === 304;
  return new Response(empty ? null : response.body, { status: response.status, statusText: response.statusText, headers });
}

/** Every address in the app is the same page. GitHub Pages answers most of them with "404", so always ask for the page itself. */
async function openApp() {
  const fresh = fetch(`${SCOPE}index.html`, { cache: "no-cache" }).then((response) => {
    if (!response.ok) throw new Error(`status ${response.status}`);
    return response;
  });
  fresh.catch(() => undefined); // It may lose the race below and fail later, with nobody waiting.
  const patience = new Promise((_, reject) => setTimeout(() => reject(new Error("slow network")), NETWORK_PATIENCE_MS));
  try {
    return await Promise.race([fresh, patience]);
  } catch {
    return (await kept("index.html")) ?? fresh;
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || !url.href.startsWith(SCOPE)) return;
  const file = decodeURIComponent(url.pathname.slice(new URL(SCOPE).pathname.length));
  const published = Object.hasOwn(FILES, file) && file !== "index.html";

  if (request.mode === "navigate" && !published) {
    event.respondWith(openApp().then(withHeaders));
    return;
  }
  event.respondWith(
    (async () => {
      if (published) {
        await underway.get(file)?.catch(() => undefined);
        const copy = await kept(file);
        if (copy) return withHeaders(copy);
      }
      const response = await fetch(request);
      if (published) event.waitUntil(keepDownloaded(file, response.clone()).catch(() => undefined));
      return withHeaders(response);
    })(),
  );
});
