/** Largest export (bytes / chars) we accept; real exports are far smaller (history is capped at 400 events). */
export const MAX_IMPORT_SIZE = 5 * 1024 * 1024;

export class LearnerImportError extends Error {}
