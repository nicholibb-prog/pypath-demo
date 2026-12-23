import headersFile from "../public/_headers?raw";
import netlifyToml from "../netlify.toml?raw";
import vercelJson from "../vercel.json?raw";
import { DOCUMENT_CACHE, IMMUTABLE_ASSET_CACHE, PRODUCTION_HEADERS } from "../security-headers";
import { PYODIDE_INDEX } from "./runner/constants";

/** Only the catch-all "/*" rule; other path rules (e.g. asset caching) may differ. */
function parseHeadersFile(text: string): Record<string, string> {
  const out: Record<string, string> = {};
  let inCatchAll = false;
  for (const line of text.split(/\r?\n/)) {
    if (/^\S/.test(line)) inCatchAll = line.trim() === "/*";
    const m = /^\s+([A-Za-z-]+):\s*(.+?)\s*$/.exec(line);
    if (inCatchAll && m) out[m[1]!] = m[2]!;
  }
  return out;
}

function parseNetlifyHeaders(text: string): Record<string, string> {
  const out: Record<string, string> = {};
  const rule = text.split("[[headers]]").find((r) => /^\s*for\s*=\s*"\/\*"/m.test(r)) ?? "";
  const block = rule.split("[headers.values]")[1]?.split("[[")[0] ?? "";
  for (const line of block.split(/\r?\n/)) {
    const m = /^\s*([A-Za-z-]+)\s*=\s*"(.*)"\s*$/.exec(line);
    if (m) out[m[1]!] = m[2]!;
  }
  return out;
}

function parseVercelHeaders(text: string): Record<string, string> {
  const cfg = JSON.parse(text) as { headers: { source: string; headers: { key: string; value: string }[] }[] };
  const all = cfg.headers.find((h) => h.source === "/(.*)");
  return Object.fromEntries((all?.headers ?? []).map((h) => [h.key, h.value]));
}

function parseHeadersFileRules(text: string): Record<string, Record<string, string>> {
  const rules: Record<string, Record<string, string>> = {};
  let current: string | null = null;
  for (const line of text.split(/\r?\n/)) {
    if (/^\S/.test(line) && line.trim() && !line.trim().startsWith("#")) {
      current = line.trim();
      rules[current] = {};
    }
    const m = /^\s+([A-Za-z-]+):\s*(.+?)\s*$/.exec(line);
    if (current && m) rules[current]![m[1]!] = m[2]!;
  }
  return rules;
}

function parseNetlifyHeaderRules(text: string): Record<string, Record<string, string>> {
  const rules: Record<string, Record<string, string>> = {};
  for (const rule of text.split("[[headers]]").slice(1)) {
    const forMatch = /^\s*for\s*=\s*"([^"]+)"/m.exec(rule);
    if (!forMatch) continue;
    const block = rule.split("[headers.values]")[1]?.split("[[")[0] ?? "";
    const headers: Record<string, string> = {};
    for (const line of block.split(/\r?\n/)) {
      const m = /^\s*([A-Za-z-]+)\s*=\s*"(.*)"\s*$/.exec(line);
      if (m) headers[m[1]!] = m[2]!;
    }
    rules[forMatch[1]!] = headers;
  }
  return rules;
}

function parseVercelHeaderRules(text: string): Record<string, Record<string, string>> {
  const cfg = JSON.parse(text) as { headers: { source: string; headers: { key: string; value: string }[] }[] };
  return Object.fromEntries(cfg.headers.map((h) => [h.source, Object.fromEntries(h.headers.map((x) => [x.key, x.value]))]));
}

describe("deployed security headers", () => {
  it.each([
    ["public/_headers", parseHeadersFile(headersFile)],
    ["netlify.toml", parseNetlifyHeaders(netlifyToml)],
    ["vercel.json", parseVercelHeaders(vercelJson)],
  ])("%s matches security-headers.ts", (_name, parsed) => {
    expect(parsed).toEqual(PRODUCTION_HEADERS);
  });

  it("CSP does not allow inline or eval'd script", () => {
    const csp = PRODUCTION_HEADERS["Content-Security-Policy"]!;
    const scriptSrc = csp.split(";").find((d) => d.trim().startsWith("script-src")) ?? "";
    expect(scriptSrc).not.toMatch(/'unsafe-inline'|'unsafe-eval'|\*/);
    expect(csp).toMatch(/object-src 'none'/);
    expect(csp).toMatch(/frame-ancestors 'none'/);
  });

  it("Pyodide is served from this origin, never a third party", () => {
    expect(PYODIDE_INDEX.startsWith("/")).toBe(true);
    expect(PYODIDE_INDEX).not.toMatch(/^[a-z]+:\/\//i);
  });

  it("CSP grants no third-party script origin", () => {
    const csp = PRODUCTION_HEADERS["Content-Security-Policy"]!;
    const scriptSrc = csp.split(";").find((d) => d.trim().startsWith("script-src")) ?? "";
    expect(scriptSrc).not.toMatch(/https?:\/\//);
  });

  it("caches hashed assets and revalidates the HTML shell", () => {
    const fileRules = parseHeadersFileRules(headersFile);
    const netlifyRules = parseNetlifyHeaderRules(netlifyToml);
    const vercelRules = parseVercelHeaderRules(vercelJson);

    expect(fileRules["/*"]?.["Cache-Control"]).toBeUndefined();
    expect(fileRules["/assets/*"]?.["Cache-Control"]).toBe(IMMUTABLE_ASSET_CACHE);
    expect(fileRules["/index.html"]?.["Cache-Control"]).toBe(DOCUMENT_CACHE);
    expect(fileRules["/"]?.["Cache-Control"]).toBe(DOCUMENT_CACHE);

    expect(netlifyRules["/*"]?.["Cache-Control"]).toBeUndefined();
    expect(netlifyRules["/assets/*"]?.["Cache-Control"]).toBe(IMMUTABLE_ASSET_CACHE);
    expect(netlifyRules["/index.html"]?.["Cache-Control"]).toBe(DOCUMENT_CACHE);
    expect(netlifyRules["/"]?.["Cache-Control"]).toBe(DOCUMENT_CACHE);

    expect(vercelRules["/(.*)"]?.["Cache-Control"]).toBeUndefined();
    expect(vercelRules["/assets/(.*)"]?.["Cache-Control"]).toBe(IMMUTABLE_ASSET_CACHE);
    expect(vercelRules["/index.html"]?.["Cache-Control"]).toBe(DOCUMENT_CACHE);
    expect(vercelRules["/"]?.["Cache-Control"]).toBe(DOCUMENT_CACHE);
  });
});
