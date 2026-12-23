import { useState } from "react";
import { downloadLearnerProgress } from "../lib/learner-export";
import { useAppState } from "../store/app-store";
import { A11yDialog } from "./A11yDialog";

/** Shown on every page when a save cannot be stored. Export is a file download, not a sync. */
export function QuotaDialog() {
  const { quotaError } = useAppState();
  const [dismissedFor, setDismissedFor] = useState<string | null>(null);
  const [exportNote, setExportNote] = useState("");
  if (!quotaError || dismissedFor === quotaError) return null;

  async function exportProgress() {
    try {
      await downloadLearnerProgress();
      setExportNote("Download started. The file stays on this device. Nothing was uploaded.");
    } catch (err) {
      setExportNote(err instanceof Error ? err.message : "Could not export.");
    }
  }

  return (
    <A11yDialog
      label="Storage is full"
      onClose={() => setDismissedFor(quotaError)}
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/40 p-3 sm:items-center"
    >
      <div className="card w-full max-w-md p-4" style={{ background: "var(--bg-elev)" }}>
        <h2 className="text-lg font-semibold">Storage is full</h2>
        <p className="mt-2">{quotaError}</p>
        <p className="muted mt-2 text-sm">
          Export downloads a JSON file you can import later. PyPath does not upload progress.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            className="min-h-11 rounded-xl bg-indigo-600 px-4 text-white"
            onClick={() => void exportProgress()}
          >
            Export progress
          </button>
          <button
            type="button"
            className="min-h-11 rounded-xl border px-4"
            style={{ borderColor: "var(--line)" }}
            onClick={() => setDismissedFor(quotaError)}
          >
            Close
          </button>
        </div>
        {exportNote ? (
          <p className="mt-2 text-sm" role="status">
            {exportNote}
          </p>
        ) : null}
      </div>
    </A11yDialog>
  );
}
