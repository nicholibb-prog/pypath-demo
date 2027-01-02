export const ONBOARDING_DRAFT_KEY = "pypath.onboarding.draft.v1";

export function clearOnboardingDraft(): void {
  try {
    localStorage.removeItem(ONBOARDING_DRAFT_KEY);
  } catch {
    /* ignore */
  }
}
