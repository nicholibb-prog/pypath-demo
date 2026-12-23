export const INTERESTS = [
  "games",
  "music",
  "sports",
  "pets",
  "recipes",
  "budgeting",
  "travel",
  "stories",
  "productivity",
] as const;

export function pickContext(interests: string[], fallback: string): string {
  return interests[0] ?? fallback;
}

/** Matching context tags move ahead. Relative order of each group stays authored. */
export function orderByInterest<T extends { contextTag?: string }>(items: T[], interests: string[]): T[] {
  if (!interests.length) return [...items];
  const wanted = new Set(interests);
  const matched: T[] = [];
  const rest: T[] = [];
  for (const item of items) {
    if (item.contextTag && wanted.has(item.contextTag)) matched.push(item);
    else rest.push(item);
  }
  return [...matched, ...rest];
}

export function formatInterests(interests: string[]): string {
  if (interests.length === 0) return "";
  if (interests.length === 1) return interests[0]!;
  if (interests.length === 2) return `${interests[0]} and ${interests[1]}`;
  return `${interests.slice(0, -1).join(", ")}, and ${interests[interests.length - 1]}`;
}
