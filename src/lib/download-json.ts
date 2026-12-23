export interface DownloadEnv {
  createObjectURL: (blob: Blob) => string;
  revokeObjectURL: (url: string) => void;
  doc: Document;
}

/** Trigger a JSON download and release the object URL. */
export function downloadJson(filename: string, json: string, env?: DownloadEnv): void {
  const createObjectURL = env?.createObjectURL ?? URL.createObjectURL.bind(URL);
  const revokeObjectURL = env?.revokeObjectURL ?? URL.revokeObjectURL.bind(URL);
  const doc = env?.doc ?? document;
  const blob = new Blob([json], { type: "application/json" });
  const url = createObjectURL(blob);
  const anchor = doc.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = "noopener";
  doc.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  revokeObjectURL(url);
}
