/**
 * Small checks for saved and imported progress. They run on every visit, so they
 * must not pull a schema library onto the first page. import-schema.test.ts
 * compares them with the same rules written in Zod.
 */
export type Check = (value: unknown) => boolean;

export const text: Check = (v) => typeof v === "string";
export const flag: Check = (v) => typeof v === "boolean";
export const number: Check = (v) => typeof v === "number" && Number.isFinite(v);
export const shortText: Check = (v) => typeof v === "string" && v.length <= 64;

export const wholeNumber =
  (min = Number.MIN_SAFE_INTEGER, max = Number.MAX_SAFE_INTEGER): Check =>
  (v) => Number.isSafeInteger(v) && (v as number) >= min && (v as number) <= max;

export const oneOf =
  (...allowed: readonly unknown[]): Check =>
  (v) => allowed.includes(v);

export const optional =
  (check: Check): Check =>
  (v) => v === undefined || check(v);

export const nullable =
  (check: Check): Check =>
  (v) => v === null || check(v);

export const listOf =
  (check: Check): Check =>
  (v) => Array.isArray(v) && v.every(check);

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

export const recordOf =
  (check: Check): Check =>
  (v) => isRecord(v) && Object.values(v).every(check);

/** Every named field must pass. Extra fields are allowed only when `open` is set. */
export const shape =
  (fields: Record<string, Check>, open: "open" | "closed"): Check =>
  (v) =>
    isRecord(v) &&
    Object.entries(fields).every(([key, check]) => check(v[key])) &&
    (open === "open" || Object.keys(v).every((key) => Object.keys(fields).includes(key)));
