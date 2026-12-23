/**
 * Which tutor messages have already been read aloud.
 *
 * This lives at module scope, not in a component ref, because Lesson mounts a
 * second TutorPanel inside its mobile dialog and remounts on navigation. A
 * per-instance record lets the newest message be spoken twice — and twice at
 * once when both panels are mounted.
 *
 * Kept as a bounded list rather than a Set so an unbounded lesson history
 * cannot grow without limit.
 */

const spoken: string[] = [];
const LIMIT = 50;

export function wasSpoken(key: string): boolean {
  return spoken.includes(key);
}

export function markSpoken(key: string): void {
  spoken.push(key);
  if (spoken.length > LIMIT) spoken.shift();
}

/** Test seam: module state must not leak between cases. */
export function resetSpokenLog(): void {
  spoken.length = 0;
}
