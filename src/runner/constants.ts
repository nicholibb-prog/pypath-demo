export const PYODIDE_VERSION = "0.27.7";
/**
 * Served from this origin. The build copies the runtime out of node_modules
 * (see localPyodide in vite.config.ts), so the app executes no remote code and
 * the CSP needs no third-party script origin.
 */
export const PYODIDE_INDEX = `${import.meta.env?.BASE_URL ?? "/"}pyodide/`;
export const STDOUT_LIMIT = 20_000;
export const DEFAULT_TIMEOUT_MS = 5_000;
export const PROJECT_TIMEOUT_MS = 10_000;
