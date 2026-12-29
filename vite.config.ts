import { createHash } from "node:crypto";
import { createReadStream, existsSync, mkdirSync, copyFileSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import {
  DEV_HEADERS,
  DOCUMENT_CACHE,
  IMMUTABLE_ASSET_CACHE,
  META_CONTENT_SECURITY_POLICY,
  OFFLINE_HEADERS,
  PRODUCTION_HEADERS,
} from "./security-headers";

const root = path.dirname(fileURLToPath(import.meta.url));

/**
 * onnxruntime-web loads its wasm loader (`ort-wasm-*.mjs`) with a dynamic
 * import and then the `.wasm` binary. transformers.js points both at jsDelivr
 * by default, which would mean remote code — so copy the runtime that ships in
 * node_modules to `/ort/` and point the library at the same-origin copy. The
 * model weights still come from the Hugging Face hub, but no JavaScript does.
 */
const ORT_SOURCE = path.join(root, "node_modules", "@huggingface", "transformers", "dist");
const ORT_PUBLIC_PATH = "/ort/";
const ORT_FILE = /^ort-wasm-[\w.-]+\.(mjs|wasm)$/;

function localOnnxRuntime(): Plugin {
  let outDir = path.join(root, "dist");
  const runtimeFiles = (): string[] => {
    try {
      return readdirSync(ORT_SOURCE).filter((name) => ORT_FILE.test(name));
    } catch {
      // A clean install without transformers: the natural voice is optional, so
      // the app must still build and the engine simply falls back at runtime.
      return [];
    }
  };

  return {
    name: "pypath-local-onnx-runtime",
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = withoutBase(req.url, server.config.base);
        if (!url.startsWith(ORT_PUBLIC_PATH)) return next();
        const name = path.basename(url);
        const file = path.join(ORT_SOURCE, name);
        if (!ORT_FILE.test(name) || !existsSync(file)) return next();
        res.setHeader("Content-Type", name.endsWith(".wasm") ? "application/wasm" : "text/javascript");
        createReadStream(file).pipe(res);
      });
    },
    generateBundle(_options, bundle) {
      // The library also asks the bundler for its own 21 MB copy. The voice only ever uses `/ort/`.
      if (runtimeFiles().length === 0) return;
      for (const name of Object.keys(bundle)) if (/ort-wasm-[\w.-]+\.wasm$/.test(name)) delete bundle[name];
    },
    closeBundle() {
      const files = runtimeFiles();
      if (files.length === 0) return;
      const dest = path.join(outDir, "ort");
      mkdirSync(dest, { recursive: true });
      for (const name of files) copyFileSync(path.join(ORT_SOURCE, name), path.join(dest, name));
    },
  };
}

/**
 * Pyodide is a runtime dependency, not a CDN import. Copy the core files that
 * `pyodide.mjs` and its lock file expect into `/pyodide/` so the app executes no
 * remote code, needs no third-party script origin in the CSP, and works offline
 * after the first visit. A build with no pyodide installed fails loudly rather
 * than shipping an app that silently tries the network.
 */
const PYODIDE_SOURCE = path.join(root, "node_modules", "pyodide");
const PYODIDE_PUBLIC_PATH = "/pyodide/";
const PYODIDE_FILE = /^(pyodide(\.asm)?\.(mjs|js|wasm)|python_stdlib\.zip|pyodide-lock\.json)$/;

function localPyodide(): Plugin {
  let outDir = path.join(root, "dist");
  const runtimeFiles = (): string[] => {
    try {
      return readdirSync(PYODIDE_SOURCE).filter((name) => PYODIDE_FILE.test(name));
    } catch {
      return [];
    }
  };
  const contentType = (name: string): string => {
    if (name.endsWith(".wasm")) return "application/wasm";
    if (name.endsWith(".json")) return "application/json";
    if (name.endsWith(".zip")) return "application/zip";
    return "text/javascript";
  };

  return {
    name: "pypath-local-pyodide",
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = withoutBase(req.url, server.config.base);
        if (!url.startsWith(PYODIDE_PUBLIC_PATH)) return next();
        const name = path.basename(url);
        const file = path.join(PYODIDE_SOURCE, name);
        if (!PYODIDE_FILE.test(name) || !existsSync(file)) return next();
        res.setHeader("Content-Type", contentType(name));
        createReadStream(file).pipe(res);
      });
    },
    closeBundle() {
      const files = runtimeFiles();
      if (files.length === 0) {
        throw new Error("pyodide is not installed: run `npm install` so the runtime can be self-hosted.");
      }
      const dest = path.join(outDir, "pyodide");
      mkdirSync(dest, { recursive: true });
      for (const name of files) copyFileSync(path.join(PYODIDE_SOURCE, name), path.join(dest, name));
    },
  };
}

/** Request path without the query or the configured base folder. */
function withoutBase(url: string | undefined, base: string): string {
  const pathname = url?.split("?")[0] ?? "";
  return base !== "/" && pathname.startsWith(base) ? pathname.slice(base.length - 1) : pathname;
}

/** Preview matches deploy: immutable hashed assets, revalidated HTML shell. */
function previewCacheHeaders(): Plugin {
  return {
    name: "pypath-preview-cache",
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        const path = req.url?.split("?")[0] ?? "";
        if (path.startsWith("/assets/")) res.setHeader("Cache-Control", IMMUTABLE_ASSET_CACHE);
        else if (path === "/" || path === "/index.html" || path === "/sw.js") res.setHeader("Cache-Control", DOCUMENT_CACHE);
        next();
      });
    },
  };
}

/** GitHub Pages cannot send headers, so the page carries its own policy. */
function policyInPage(): Plugin {
  return {
    name: "pypath-policy-in-page",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler: (html) =>
        html.replace(
          '<meta charset="UTF-8" />',
          `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${META_CONTENT_SECURITY_POLICY}" />`,
        ),
    },
  };
}

/** Writes the service worker, with the list of files it keeps, once every other file is in place. Must be the last plugin. */
function offlineCopy(): Plugin {
  let outDir = path.join(root, "dist");
  return {
    name: "pypath-offline-copy",
    apply: "build",
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      if (!existsSync(path.join(outDir, "index.html"))) return;
      const files: Record<string, string> = {};
      for (const entry of readdirSync(outDir, { recursive: true, withFileTypes: true })) {
        const full = path.join(entry.parentPath, entry.name);
        const name = path.relative(outDir, full).replaceAll("\\", "/");
        if (!entry.isFile() || /^(_headers|404\.html|\.nojekyll|sw\.js)$/.test(name)) continue;
        files[name] = createHash("sha256").update(readFileSync(full)).digest("base64");
      }
      const onUse = Object.keys(files).filter((name) => /^ort\/|^assets\/(kokoro|transformers)/.test(name));
      const worker = readFileSync(path.join(root, "src", "offline", "service-worker.js"), "utf8");
      const constants = `const FILES = ${JSON.stringify(files)};\nconst ON_USE = ${JSON.stringify(onUse)};\nconst HEADERS = ${JSON.stringify(OFFLINE_HEADERS)};\n`;
      writeFileSync(path.join(outDir, "sw.js"), constants + worker);
      // GitHub Pages: open any address in the app, and publish files as they are.
      copyFileSync(path.join(outDir, "index.html"), path.join(outDir, "404.html"));
      writeFileSync(path.join(outDir, ".nojekyll"), "");
    },
  };
}

/** React Router's default entry is its development build. The shipped app uses the smaller production one. */
const ROUTER = path.join(root, "node_modules", "react-router", "dist", "production");
const productionRouter = [
  { find: /^react-router$/, replacement: path.join(ROUTER, "index.mjs") },
  { find: /^react-router\/dom$/, replacement: path.join(ROUTER, "dom-export.mjs") },
];

export default defineConfig(({ command }) => ({
  base: process.env.VITE_BASE ?? "/",
  resolve: { alias: command === "build" ? productionRouter : [] },
  plugins: [react(), previewCacheHeaders(), policyInPage(), localOnnxRuntime(), localPyodide(), offlineCopy()],
  worker: { format: "es" },
  build: {
    // Vite 7's own default list. It saves about 1 KB a page over the 2020 list that Vite 6 still uses.
    target: ["chrome107", "edge107", "firefox104", "safari16"],
    // modulepreload is baseline in current evergreen browsers; skip the injected polyfill.
    modulePreload: { polyfill: false },
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules")) {
            if (id.includes("@codemirror") || id.includes("codemirror")) return "codemirror";
            if (id.includes("react-dom") || id.includes("/react/") || id.includes("\\react\\") || id.includes("scheduler"))
              return "react-vendor";
            if (id.includes("zod")) return "zod";
          }
          // A few hundred bytes each and on nearly every page: one file compresses better than ten.
          const own = id.replaceAll("\\", "/").split("/src/")[1] ?? "";
          if (/^learner\/(history|path-core)\.ts$|^interfaces\/learner\.ts$/.test(own)) return "core";
          if (/^(lib\/(a11y|interests|labels|reminders|theme)|learner\/(habit|model|path|scheduler)|components\/Flame)\.tsx?$/.test(own)) {
            return "helpers";
          }
          // Keep the tiny hint helper out of the drills chunk so a day file
          // does not download the whole drill bank.
          if (id.includes("/content/ladder") || id.includes("\\content\\ladder")) return "ladder";
          if (id.includes("/content/misconceptions") || id.includes("\\content\\misconceptions")) return "misconceptions";
          if (id.includes("/content/drills") || id.includes("\\content\\drills")) return "drills";
        },
      },
    },
  },
  // One origin only: 127.0.0.1:4173. Mixing localhost / 5173 / 4173
  // splits IndexedDB so progress looks "lost". Bind IPv4 explicitly —
  // Windows localhost often listens on ::1, which refuses 127.0.0.1.
  server: {
    headers: DEV_HEADERS,
    host: "127.0.0.1",
    port: 4173,
    strictPort: true,
  },
  preview: {
    headers: PRODUCTION_HEADERS,
    host: "127.0.0.1",
    port: 4173,
    strictPort: true,
  },
}));
