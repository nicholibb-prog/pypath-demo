type Theme = "system" | "light" | "dark";

/** The learner's own choice wins. The device only decides when they picked "system". */
export function prefersDark(theme: Theme | undefined): boolean {
  return theme === "dark" || (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
}

export function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle("dark", prefersDark(theme));
}

export function useReducedMotion(flag: boolean) {
  document.documentElement.classList.toggle("reduce-motion", flag);
}
