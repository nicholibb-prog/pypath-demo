/** The build for the public demo on GitHub Pages. It lives in a sub-folder there, so every address needs that folder. */
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const vite = path.join(root, "node_modules", "vite", "bin", "vite.js");
const { status } = spawnSync(process.execPath, [vite, "build", "--outDir", "dist-pages", "--emptyOutDir"], {
  cwd: root,
  stdio: "inherit",
  env: { ...process.env, VITE_BASE: process.env.VITE_BASE ?? "/pypath-demo/" },
});
process.exitCode = status ?? 1;
