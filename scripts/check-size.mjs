/**
 * Gzip size of what each page downloads, read from the built files.
 * Follows static imports (what the browser must have) from index.html, then from the page's own chunk.
 */
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, process.argv.slice(2).find((arg) => !arg.startsWith("--")) ?? "dist");
const assets = path.join(dist, "assets");

/** Limits in KB (1000 bytes) of gzip. Raise one only with a reason in the commit message. */
const LIMITS = {
  "every page": 75,
  "first visit": 84,
  "Today page": 92,
  "lesson without editor": 112,
  "longest lesson": 118,
  "lesson with editor": 235,
};
const SITE_LIMIT_MB = 40;

const names = readdirSync(assets);
const chunk = (prefix) => {
  const hits = names.filter((n) => n.startsWith(`${prefix}-`) && n.endsWith(".js"));
  if (hits.length !== 1) throw new Error(`expected one ${prefix} chunk, found ${hits.length}`);
  return hits[0];
};

const html = readFileSync(path.join(dist, "index.html"), "utf8");
const first = [...html.matchAll(/(?:src|href)="[^"]*\/assets\/([^"]+\.(?:js|css))"/g)].map((m) => m[1]);

function withImports(files, seen = new Set()) {
  for (const file of files) {
    if (seen.has(file)) continue;
    seen.add(file);
    if (!file.endsWith(".js")) continue;
    const code = readFileSync(path.join(assets, file), "utf8");
    withImports([...code.matchAll(/(?:from|import)\s*"\.\/([^"]+\.js)"/g)].map((m) => m[1]), seen);
  }
  return seen;
}
const kb = (files) => [...files].reduce((sum, f) => sum + gzipSync(readFileSync(path.join(assets, f)), { level: 9 }).length, 0) / 1000;

const frame = [...first, chunk("Layout")];
const lesson = [...frame, chunk("Lesson"), chunk("day-01")];
const longestDay = names.filter((n) => /^day-\d\d-.*\.js$/.test(n)).sort((a, b) => kb([b]) - kb([a]))[0];
const pages = {
  "every page": withImports(first),
  "first visit": withImports([...first, chunk("Onboarding")]),
  "Today page": withImports([...frame, chunk("Today")]),
  "lesson without editor": withImports(lesson),
  "longest lesson": withImports([...frame, chunk("Lesson"), longestDay]),
  "lesson with editor": withImports([...lesson, chunk("CodeEditor")]),
};

const problems = [];
for (const [page, files] of Object.entries(pages)) {
  const size = kb(files);
  console.log(`${page.padEnd(22)} ${size.toFixed(1).padStart(6)} KB gzip  (limit ${LIMITS[page]})`);
  if (process.argv.includes("--files")) for (const f of files) console.log(`    ${kb([f]).toFixed(1).padStart(6)}  ${f}`);
  if (size > LIMITS[page]) problems.push(`${page} is ${size.toFixed(1)} KB, over ${LIMITS[page]} KB`);
}

const all = readdirSync(dist, { recursive: true, withFileTypes: true }).filter((e) => e.isFile());
const bytes = all.map((e) => ({ name: path.join(e.parentPath, e.name), data: readFileSync(path.join(e.parentPath, e.name)) }));
const siteMb = bytes.reduce((sum, f) => sum + f.data.length, 0) / 1e6;
console.log(`${"whole site".padEnd(22)} ${siteMb.toFixed(1).padStart(6)} MB raw   (limit ${SITE_LIMIT_MB})`);
if (siteMb > SITE_LIMIT_MB) problems.push(`the site is ${siteMb.toFixed(1)} MB, over ${SITE_LIMIT_MB} MB`);

const big = bytes.filter((f) => f.data.length > 500_000);
for (const [i, a] of big.entries()) {
  for (const b of big.slice(i + 1)) {
    if (a.data.equals(b.data)) problems.push(`the same file is shipped twice: ${path.relative(dist, a.name)} and ${path.relative(dist, b.name)}`);
  }
}
if (names.some((n) => n.endsWith(".map"))) problems.push("source maps are in the build");

if (problems.length) {
  console.error(`\n- ${problems.join("\n- ")}`);
  process.exitCode = 1;
}
