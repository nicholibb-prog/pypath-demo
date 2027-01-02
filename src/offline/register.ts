import { getUiState, subscribeUi } from "../store/app-store";

/** Resolves once a lesson has started Python and its own download is over. Python is 6 MB, so other pages never cause it. */
function pythonWasLoaded(): Promise<void> {
  const loaded = () => (getUiState().runnerProgress?.fraction ?? 0) >= 1;
  return new Promise((resolve) => {
    if (loaded()) return resolve();
    const stop = subscribeUi(() => {
      if (!loaded()) return;
      stop();
      resolve();
    });
  });
}

async function start(): Promise<void> {
  await navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`);
  const { active } = await navigator.serviceWorker.ready;
  await pythonWasLoaded();
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  if (!connection?.saveData) active?.postMessage("keep python");
}

/** Keep the app on the device after the first visit, and Python after the first lesson. See service-worker.js. */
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
