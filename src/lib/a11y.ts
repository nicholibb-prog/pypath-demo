export interface A11yFlags {
  fontScale: number;
  reducedMotion: boolean;
  highContrast: boolean;
  screenReaderHints: boolean;
}

function channel(value: number): number {
  const s = value / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

/** WCAG relative luminance for a #rrggbb color. */
export function relativeLuminance(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  const r = channel((n >> 16) & 255);
  const g = channel((n >> 8) & 255);
  const b = channel(n & 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio. 4.5 is AA for normal text; 3 is AA for large text and UI. */
export function contrastRatio(foreground: string, background: string): number {
  const a = relativeLuminance(foreground);
  const b = relativeLuminance(background);
  const [hi, lo] = a > b ? [a, b] : [b, a];
  return (hi + 0.05) / (lo + 0.05);
}

/** Apply accessibility prefs to the document. prefers-reduced-motion wins over the checkbox. */
export function applyA11y(prefs: A11yFlags, prefersReducedMotion: boolean): void {
  const root = document.documentElement;
  root.style.setProperty("--font-scale", String(prefs.fontScale));
  root.classList.toggle("reduce-motion", prefs.reducedMotion || prefersReducedMotion);
  root.classList.toggle("high-contrast", prefs.highContrast);
  root.classList.toggle("sr-hints", prefs.screenReaderHints);
}
