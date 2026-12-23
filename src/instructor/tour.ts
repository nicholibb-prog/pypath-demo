/**
 * The guided tour content.
 *
 * Data only: the sequencer, overlay and narrator all consume these steps.
 * Anchors are a closed set agreed with the overlay wiring:
 *   [data-tour="nav"] | [data-tour="today-card"] | [data-tour="tutor"] | [data-tour="speak"]
 * At most one step omits the anchor, which renders as a centred welcome card.
 */

import type { InstructorStep } from "./types";

export const TOUR_STEPS: InstructorStep[] = [
  {
    id: "welcome",
    title: "Welcome to PyPath",
    body: "A thirty-day Python course where you type real code and the tutor responds to what actually happened. No videos, no account, and it runs on your computer.",
    narration:
      "This is a thirty day Python course. You type real code, the tutor responds to what actually happened, and everything runs on your own computer.",
    gate: "manual",
  },
  {
    id: "thirty-day-path",
    title: "Thirty short missions",
    body: "One mission a day, ten to fifteen minutes each. Every mission ends with working code and a checkpoint you can come back to.",
    narration:
      "The course is thirty short missions, one a day. Each one ends with working code and a checkpoint you can revisit.",
    anchor: '[data-tour="nav"]',
    gate: "manual",
  },
  {
    id: "today-mission",
    title: "Today is a real program",
    body: "Day 1 is not a quiz. Read the goal, edit the code, press Run, and read the result; the mission is done when its tests pass.",
    narration:
      "Today begins with a real program. Read the goal, edit the code, run it, and the mission is done when its tests pass.",
    anchor: '[data-tour="today-card"]',
    gate: "manual",
  },
  {
    id: "real-mistakes",
    title: "Mistakes are the lesson",
    body: "Press Run on a wrong line and the tutor reads your code and the real error, then names the idea you missed instead of repeating the goal.",
    narration:
      "A wrong line is useful. The tutor reads your code and the real error, then names the idea you missed instead of repeating the goal.",
    code: 'print(Hello)\n\nNameError: name \'Hello\' is not defined',
    codeNote: "Quotes mark text. Without them Python looks for a variable called Hello, which does not exist yet.",
    anchor: '[data-tour="tutor"]',
    gate: "narration",
  },
  {
    id: "hints-that-climb",
    title: "Hints climb, one rung",
    body: "Each nudge goes one step deeper: name the idea, show the model, repair the line, then ask you to say it back in your own words.",
    narration:
      "Hints climb one rung at a time. Name the idea, show the model, repair the line, then ask you to explain it in your own words.",
    code:
      '1  Name it    Hello is read as a variable, not text.\n' +
      '2  Model it   Quotes make text; bare words are names.\n' +
      '3  Repair     print("Hello")\n' +
      '4  Transfer   What does print("2 + 2") show?',
    codeNote: "You decide how far to climb. The finished answer is never the first thing you get.",
    anchor: '[data-tour="tutor"]',
    gate: "manual",
  },
  {
    id: "voice-optional",
    title: "Voice is optional",
    body: "Every step can be read aloud by a private voice on this computer, with captions in sync. Use the speaker button to change voice or speed, or turn it off.",
    narration:
      "Reading aloud is optional and private, using a voice on your own computer. Use the speaker button to change the voice, the speed, or turn it off.",
    anchor: '[data-tour="speak"]',
    gate: "manual",
  },
  {
    id: "wrap-up",
    title: "Start with one line",
    body: "Open Today, press Start Day 1, and run the first line. The tutor handles the rest, including the parts you get wrong.",
    narration:
      "That is enough to begin. Open Today, start day one, and run your first line. Mistakes are where the teaching starts.",
    anchor: '[data-tour="nav"]',
    gate: "manual",
  },
];

/**
 * Anchors that actually exist on each page. A route that is not listed here
 * (or an empty/unknown path) gets the full tour.
 */
const ROUTE_ANCHORS: Record<string, readonly string[]> = {
  "/today": ["nav", "today-card", "speak"],
  "/learn": ["nav", "tutor", "speak"],
  "/roadmap": ["nav"],
  "/practice": ["nav"],
  "/projects": ["nav"],
  "/progress": ["nav"],
  "/reference": ["nav"],
  "/settings": ["nav", "speak"],
};

function routeKey(route: string): string {
  const withoutQuery = route.split("?")[0] ?? "";
  const withoutHash = withoutQuery.split("#")[0] ?? "";
  const trimmed = withoutHash.length > 1 && withoutHash.endsWith("/") ? withoutHash.slice(0, -1) : withoutHash;
  if (trimmed === "/learn" || trimmed.startsWith("/learn/")) return "/learn";
  return trimmed;
}

function anchorKey(step: InstructorStep): string | null {
  const match = /^\[data-tour="([a-z-]+)"\]$/.exec(step.anchor ?? "");
  return match?.[1] ?? null;
}

/**
 * The steps whose anchors make sense on `route`, in tour order. The centred
 * welcome card is always kept; unknown routes fall back to the full tour.
 */
export function tourStepsFor(route: string): InstructorStep[] {
  const allowed = ROUTE_ANCHORS[routeKey(route)];
  if (allowed === undefined) return TOUR_STEPS.slice();
  return TOUR_STEPS.filter((step) => {
    const key = anchorKey(step);
    return key === null || allowed.includes(key);
  });
}
