export type PlacementOption = { id: string; concept: string; ok: boolean };

/** The concept the learner actually chose — not the first option on the probe. */
export function placementChoice<T extends PlacementOption>(
  options: T[],
  answerId: string | undefined,
): T | undefined {
  if (!answerId) return undefined;
  return options.find((o) => o.id === answerId);
}
