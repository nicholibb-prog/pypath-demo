import { getUiState, subscribeUi } from "../store/app-store";

/** Resolves when this page is not in the middle of its own Python download. */
function pythonIsQuiet(): Promise<void> {
  const quiet = () => (getUiState().runnerProgress?.fraction ?? 1) >= 1;
  return new Promise((resolve) => {
    if (quiet()) return resolve();
    const stop = subscribeUi(() => {
      if (!quiet()) return;
      stop();
      resolve();
    });
  });
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function start(): Promise<void> {
  await navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`);
  const { active } = await navigator.serviceWorker.ready;
  // A lesson starts Python by itself. Give that a moment to show, so the two downloads never overlap.
  await wait(2000);
  await pythonIsQuiet();
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  if (!connection?.saveData) active?.postMessage("keep python");
}

/** Keep the app and Python on the device after the first visit. See service-worker.js. */
export function keepOfflineCopy(): void {
  if (!("serviceWorker" in navigator)) return;
  if (!import.meta.env.PROD) {
    // The preview and the dev server share an address. A copy left by the preview must not serve dev pages.
    void navigator.serviceWorker.getRegistrations().then((all) => Promise.all(all.map((r) => r.unregister())));
    return;
  }
  // If it fails the app works as before, only not offline. Private windows often refuse.
  const run = () => void start().catch(() => undefined);
  if (document.readyState === "complete") run();
  else window.addEventListener("load", run, { once: true });
}
