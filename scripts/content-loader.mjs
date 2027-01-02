import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** Load the app's own TypeScript in Node, so checks use the real lessons and the real grader. */
export async function withAppModules(use) {
  const server = await createServer({
    root,
    configFile: false,
    appType: "custom",
    logLevel: "error",
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
  });
  try {
    return await use((file) => server.ssrLoadModule(`/src/${file}`));
  } finally {
    await server.close();
  }
}
