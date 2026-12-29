/** Tutor text marks code with backticks so the voice can say it properly. On screen the marks are noise. */
export const plainCode = (text: string): string => text.replaceAll("`", "");
