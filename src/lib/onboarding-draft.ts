import type { DailyMinutes, PaceMode } from "../interfaces/learner";

export const ONBOARDING_DRAFT_KEY = "pypath.onboarding.draft.v1";

const PRIORS = ["none", "seen-code", "other-language", "some-python"] as const;
const SCALES = [1, 1.15, 1.3] as const;

export interface OnboardingDraft {
  step: number;
  name: string;
  prior: (typeof PRIORS)[number];
  interests: string[];
  goal: string;
  minutes: DailyMinutes;
  paceMode: PaceMode;
  fontScale: 1 | 1.15 | 1.3;
  reduced: boolean;
  highContrast: boolean;
  sr: boolean;
  answers: string[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function parseOnboardingDraft(raw: string | null): OnboardingDraft | null {
  if (!raw) return null;
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isRecord(value)) return null;
  const step = value.step;
  const minutes = value.minutes;
  const fontScale = value.fontScale;
  const prior = value.prior;
  const paceMode = value.paceMode;
  if (typeof step !== "number" || step < 0 || step > 4 || !Number.isInteger(step)) return null;
  if (typeof value.name !== "string" || typeof value.goal !== "string") return null;
  if (typeof prior !== "string" || !PRIORS.includes(prior as (typeof PRIORS)[number])) return null;
  if (minutes !== 30 && minutes !== 45 && minutes !== 60) return null;
  if (paceMode !== "calm" && paceMode !== "push") return null;
  if (typeof fontScale !== "number" || !SCALES.includes(fontScale as (typeof SCALES)[number])) return null;
  if (!Array.isArray(value.interests) || value.interests.some((item) => typeof item !== "string")) return null;
  if (!Array.isArray(value.answers) || value.answers.some((item) => typeof item !== "string")) return null;
  if (typeof value.reduced !== "boolean" || typeof value.highContrast !== "boolean" || typeof value.sr !== "boolean") {
    return null;
  }
  return {
    step,
    name: value.name,
    prior: prior as OnboardingDraft["prior"],
    interests: value.interests as string[],
    goal: value.goal,
    minutes,
    paceMode,
    fontScale: fontScale as OnboardingDraft["fontScale"],
    reduced: value.reduced,
    highContrast: value.highContrast,
    sr: value.sr,
    answers: value.answers as string[],
  };
}

export function serializeOnboardingDraft(draft: OnboardingDraft): string {
  return JSON.stringify(parseOnboardingDraft(JSON.stringify(draft)) ?? draft);
}

export function loadOnboardingDraft(): OnboardingDraft | null {
  try {
    return parseOnboardingDraft(localStorage.getItem(ONBOARDING_DRAFT_KEY));
  } catch {
    return null;
  }
}

export function saveOnboardingDraft(draft: OnboardingDraft): void {
  try {
    localStorage.setItem(ONBOARDING_DRAFT_KEY, serializeOnboardingDraft(draft));
  } catch {
    /* a full disk must not block the wizard */
  }
}

export function clearOnboardingDraft(): void {
  try {
    localStorage.removeItem(ONBOARDING_DRAFT_KEY);
  } catch {
    /* ignore */
  }
}
