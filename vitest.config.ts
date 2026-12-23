import { defineConfig, type Plugin } from "vitest/config";

/**
 * Node runs `scripts/*.mjs` with a leading shebang. Vitest evaluates the
 * transformed module inside `vm.runInThisContext`, where `#!` is a syntax
 * error — including when Vite's SSR transform hoists imports above it.
 * Strip that line before any other transform, and only for those scripts.
 */
function stripScriptShebangs(): Plugin {
  return {
    name: "strip-script-shebangs",
    enforce: "pre",
    transform(code, id) {
      const file = id.split("?")[0] ?? id;
      if (!file.endsWith(".mjs") || !/(?:^|[/\\])scripts[/\\][^/\\]+\.mjs$/.test(file)) return null;
      if (!code.startsWith("#!")) return null;
      const newline = code.indexOf("\n");
      return { code: newline === -1 ? "" : code.slice(newline + 1), map: null };
    },
  };
}

export default defineConfig({
  plugins: [stripScriptShebangs()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./src/test/setup.ts",
    include: ["src/**/*.test.ts", "src/**/*.test.tsx"],
  },
});
