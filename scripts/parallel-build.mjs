import { spawn } from "node:child_process";
import { rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** Typecheck failure wins. A green Vite build must not hide a type error. */
export function combineExitCodes(tscCode, viteCode) {
  if (tscCode !== 0) return tscCode || 1;
  return viteCode ?? 1;
}

/** `tsc -b` does not emit. If it fails, drop Vite's dist so the artifact matches the old sequential build. */
export function shouldDiscardDist(tscCode) {
  return tscCode !== 0;
}

function run(args) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, args, { cwd: root, stdio: "inherit" });
    child.on("error", () => resolve(1));
    child.on("exit", (code, signal) => {
      if (signal) resolve(1);
      else resolve(code ?? 1);
    });
  });
}

async function main() {
  const tscJs = path.join(root, "node_modules", "typescript", "lib", "tsc.js");
  const viteJs = path.join(root, "node_modules", "vite", "bin", "vite.js");
  // noEmit typecheck and the Vite bundle do not write the same files.
  const [tscCode, viteCode] = await Promise.all([run([tscJs, "-b"]), run([viteJs, "build"])]);
  if (shouldDiscardDist(tscCode)) {
    rmSync(path.join(root, "dist"), { recursive: true, force: true });
  }
  process.exitCode = combineExitCodes(tscCode, viteCode);
}

function invokedDirectly() {
  const entry = process.argv[1];
  if (!entry) return false;
  return path.resolve(entry) === path.resolve(fileURLToPath(import.meta.url));
}

if (invokedDirectly()) {
  await main();
}
