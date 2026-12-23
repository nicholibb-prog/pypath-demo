import type { HintLadder } from "../interfaces/content";

export function ladder(parts: {
  nudge: string;
  clue: string;
  partial: string;
  full: string;
}): HintLadder {
  return { 0: parts.nudge, 1: parts.clue, 2: parts.partial, 3: parts.full };
}
