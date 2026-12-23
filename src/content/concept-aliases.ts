/**
 * Legacy / cheat-sheet ids that drifted from the day-file conceptIds.
 * Prefer the canonical (right-hand) id in new content; resolve old ids at the boundary.
 */
export const CONCEPT_ID_ALIASES: Record<string, string> = {
  "comp.list": "list.comp",
  "dict.basic": "dict.lookup",
  "exc.handle": "except.handle",
  "file.io": "file.read",
  "list.basic": "list.index",
  "test.assert": "assert.test",
  // No dedicated tuple/set day concept yet; nest.list is the closest taught structure.
  "tuple.set": "nest.list",
};

export function canonicalConceptId(id: string): string {
  return CONCEPT_ID_ALIASES[id] ?? id;
}
