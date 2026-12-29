/**
 * The tutor's wording and its list of common mistakes are about a fifth of a
 * lesson page. A lesson is readable without them, so they load right after it.
 */
type TutorKit = typeof import("./kit");

let kit: TutorKit | null = null;
let loading: Promise<TutorKit> | null = null;

export function loadTutor(): Promise<TutorKit> {
  loading ??= import("./kit").then(
    (loaded) => (kit = loaded),
    (err: unknown) => {
      // Let the next attempt try again, for example after a dropped connection.
      loading = null;
      throw err;
    },
  );
  return loading;
}

/** Runs at once when the tutor is loaded, otherwise as soon as it is. */
export function withTutor(run: (kit: TutorKit) => void): void {
  if (kit) run(kit);
  else void loadTutor().then(run, () => undefined);
}
