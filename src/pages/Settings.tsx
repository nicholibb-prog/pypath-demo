import { useEffect, useState } from "react";
import { SkipAhead } from "../components/SkipAhead";
import { NarrationControls } from "../components/NarrationControls";
import { LearnerImportError, MAX_IMPORT_SIZE } from "../learner/import-errors";
import { parseImportPayload } from "../learner/storage-record";
import { learnerStore } from "../learner/store";
import { downloadLearnerProgress } from "../lib/learner-export";
import { downloadJson } from "../lib/download-json";
import { INTERESTS } from "../lib/interests";
import { describeReminder, formatHour, readNotificationPermission, type ReminderPermission } from "../lib/reminders";
import { patchModel, resetAll, setModel, useAppState } from "../store/app-store";
import { useNarrator } from "../voice";
import type { A11yPrefs } from "../interfaces/learner";

const DAILY_MINUTES = [30, 45, 60] as const;

export function SettingsPage() {
  const { model, quotaError } = useAppState();
  const { status: voiceStatus } = useNarrator({ listVoices: true });
  const [msg, setMsg] = useState("");
  const [asked, setAsked] = useState<ReminderPermission | null>(null);
  const [hasBackup, setHasBackup] = useState(false);
  useEffect(() => {
    let cancelled = false;
    void learnerStore.hasBackup().then((yes) => {
      if (!cancelled) setHasBackup(yes);
    });
    return () => {
      cancelled = true;
    };
  }, [msg]);
  if (!model) return null;
  const learner = model;
  const a11y = learner.profile.a11y;
  const hour = model.settings.reminderHour ?? 19;
  const reminderNote = describeReminder({
    hour,
    enabled: Boolean(model.settings.reminderEnabled),
    permission: asked ?? readNotificationPermission(),
  });

  function patchA11y(partial: Partial<A11yPrefs>) {
    patchModel((m) => ({
      ...m,
      profile: { ...m.profile, a11y: { ...m.profile.a11y, ...partial } },
      settings:
        partial.reducedMotion === undefined
          ? m.settings
          : { ...m.settings, reducedMotion: partial.reducedMotion },
    }));
  }

  async function turnOnReminder() {
    const nextHour = learner.settings.reminderHour ?? 19;
    patchModel((m) => ({ ...m, settings: { ...m.settings, reminderEnabled: true, reminderHour: nextHour } }));
    if (typeof Notification === "undefined") {
      setAsked("unsupported");
      return;
    }
    const permission = await Notification.requestPermission();
    setAsked(permission);
    if (permission === "granted") {
      new Notification("PyPath", { body: `Reminder set for ${formatHour(nextHour)}.` });
    }
  }
  return (
    <main id="main" tabIndex={-1} className="mx-auto max-w-xl px-4 py-6 pb-24">
      <h1 className="text-3xl font-semibold">Settings</h1>
      {quotaError ? (
        <div className="mt-2" role="alert">
          <p className="text-red-700">{quotaError}</p>
          <button
            type="button"
            className="mt-2 min-h-11 rounded-xl bg-indigo-600 px-4 text-white"
            onClick={() => void downloadLearnerProgress()}
          >
            Export progress
          </button>
        </div>
      ) : null}
      <label className="mt-4 grid gap-1">
        Theme
        <select
          className="min-h-11 rounded-xl border px-3"
          value={model.settings.theme}
          onChange={(e) => patchModel((m) => ({ ...m, settings: { ...m.settings, theme: e.target.value as "system" | "light" | "dark" } }))}
        >
          <option value="system">System</option>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
      </label>
      <label className="mt-4 grid gap-1">
        Code font size
        <input
          type="number"
          inputMode="numeric"
          min={12}
          max={22}
          className="min-h-11 rounded-xl border px-3"
          value={model.settings.codeFontSize}
          onChange={(e) => patchModel((m) => ({ ...m, settings: { ...m.settings, codeFontSize: Number(e.target.value) } }))}
        />
      </label>
      <label className="mt-4 grid gap-1">
        Text size
        <select
          className="min-h-11 w-full max-w-full rounded-xl border px-3"
          value={String(a11y.fontScale)}
          onChange={(e) => patchA11y({ fontScale: Number(e.target.value) as 1 | 1.15 | 1.3 })}
        >
          <option value="1">Default</option>
          <option value="1.15">Larger</option>
          <option value="1.3">Largest</option>
        </select>
      </label>
      <label className="mt-4 flex min-h-11 items-center gap-2">
        <input
          type="checkbox"
          checked={model.settings.reducedMotion || a11y.reducedMotion}
          onChange={(e) => patchA11y({ reducedMotion: e.target.checked })}
        />
        Reduce motion
      </label>
      <label className="flex min-h-11 items-center gap-2">
        <input type="checkbox" checked={a11y.highContrast} onChange={(e) => patchA11y({ highContrast: e.target.checked })} />
        Stronger contrast
      </label>
      <label className="flex min-h-11 items-center gap-2">
        <input
          type="checkbox"
          checked={a11y.screenReaderHints}
          onChange={(e) => patchA11y({ screenReaderHints: e.target.checked })}
        />
        Extra screen-reader hints
      </label>
      <section className="mt-6">
        <h2 className="font-semibold">Voice</h2>
        <p className="muted mt-1 text-sm">
          Hear tutor messages and tour steps read aloud. Everything spoken also appears as text on screen.
        </p>
        {voiceStatus === "unsupported" ? (
          <p className="mt-2 text-sm">
            This device has no system voices, so tutor messages and tour steps stay on screen as text. You can
            still turn on the natural voice below: it downloads once and then runs on this device.
          </p>
        ) : null}
        <div className="mt-2">
          <NarrationControls />
        </div>
      </section>
      <fieldset className="mt-6">
        <legend className="font-semibold">Interests</legend>
        <p className="muted mt-1 text-sm">Matching examples move ahead when a lesson has them. Saved on this device.</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {INTERESTS.map((interest) => (
            <label key={interest} className="flex min-h-11 items-center gap-2 rounded-xl border px-3" style={{ borderColor: "var(--line)" }}>
              <input
                type="checkbox"
                checked={model.profile.interests.includes(interest)}
                onChange={() =>
                  patchModel((m) => ({
                    ...m,
                    profile: {
                      ...m.profile,
                      interests: m.profile.interests.includes(interest)
                        ? m.profile.interests.filter((item) => item !== interest)
                        : [...m.profile.interests, interest],
                    },
                  }))
                }
              />
              {interest}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="mt-6">
        <legend className="font-semibold">Daily minutes</legend>
        <p className="muted mt-1 text-sm">How long a day should feel. Saved on this device. Progress uses this number.</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {DAILY_MINUTES.map((n) => (
            <label key={n} className="flex min-h-11 items-center gap-2 rounded-xl border px-3" style={{ borderColor: "var(--line)" }}>
              <input
                type="radio"
                name="daily-minutes"
                checked={learner.profile.dailyMinutes === n}
                onChange={() =>
                  patchModel((m) => ({
                    ...m,
                    profile: { ...m.profile, dailyMinutes: n },
                  }))
                }
              />
              {n} min
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="mt-6">
        <legend className="font-semibold">Learning pace</legend>
        <p className="muted mt-1 text-sm">Calm favors finishability (transfers in Level Up). Push keeps transfers in core. Same pass bars.</p>
        <div className="mt-2 grid gap-2">
          <label className="flex min-h-11 items-center gap-2">
            <input
              type="radio"
              name="pace"
              checked={model.settings.paceMode === "calm"}
              onChange={() => patchModel((m) => ({ ...m, settings: { ...m.settings, paceMode: "calm" } }))}
            />
            Calm
          </label>
          <label className="flex min-h-11 items-center gap-2">
            <input
              type="radio"
              name="pace"
              checked={model.settings.paceMode === "push"}
              onChange={() => patchModel((m) => ({ ...m, settings: { ...m.settings, paceMode: "push" } }))}
            />
            Push
          </label>
        </div>
      </fieldset>
      <SkipAhead heading="Continue from a later day" whenDone="note" anchor="continue-from-day" />
      <section className="mt-6">
        <h2 className="font-semibold">Shortcuts</h2>
        <ul className="mt-2 text-sm">
          <li>Ctrl/Cmd + Enter — Run</li>
          <li>Escape — leave the editor</li>
        </ul>
      </section>
      <section className="mt-6">
        <h2 className="font-semibold">Reminder</h2>
        <p className="muted text-sm">This app never phones home. Set a calendar reminder on your device if you want one.</p>
        <label className="mt-2 grid gap-1">
          Preferred hour (saved locally only)
          <input
            type="number"
            inputMode="numeric"
            min={0}
            max={23}
            className="min-h-11 w-full max-w-full rounded-xl border px-3"
            value={hour}
            onChange={(e) => patchModel((m) => ({ ...m, settings: { ...m.settings, reminderHour: Number(e.target.value) } }))}
          />
        </label>
        <button type="button" className="mt-2 min-h-11 rounded-xl border px-4" onClick={() => void turnOnReminder()}>
          Turn on a browser reminder
        </button>
        <p className="text-sm" aria-live="polite">{reminderNote}</p>
      </section>
      <section className="mt-6 grid gap-2">
        <h2 className="font-semibold">Your data</h2>
        <p className="text-sm">
          Export JSON downloads a backup file. Import and reset keep the previous progress on this device until you restore it or clear site data.
        </p>
        <button
          type="button"
          className="min-h-11 rounded-xl border px-4"
          onClick={async () => {
            const json = await learnerStore.export();
            downloadJson("pypath-learner.json", json);
          }}
        >
          Export JSON
        </button>
        <label className="min-h-11 rounded-xl border px-4 py-2">
          Import JSON
          <input
            className="mt-1 block w-full max-w-full text-sm"
            type="file"
            accept="application/json"
            aria-invalid={/too large|Could not import/.test(msg) || undefined}
            aria-describedby={msg ? "settings-status" : undefined}
            onChange={async (e) => {
              const input = e.currentTarget;
              const file = input.files?.[0];
              input.value = "";
              if (!file) return;
              if (file.size > MAX_IMPORT_SIZE) {
                setMsg("That file is too large to be a PyPath export.");
                return;
              }
              try {
                const text = await file.text();
                parseImportPayload(text);
                const ok = window.confirm(
                  "Replace progress on this device with this file? Current progress is kept as a backup.",
                );
                if (!ok) {
                  setMsg("Import cancelled. Nothing was changed.");
                  return;
                }
                const imported = await learnerStore.import(text);
                await setModel(imported);
                setHasBackup(true);
                setMsg("Imported. The progress that was on this device is saved as a backup.");
              } catch (err) {
                setMsg(err instanceof LearnerImportError ? err.message : "Could not import that file.");
              }
            }}
          />
        </label>
        {hasBackup ? (
          <button
            type="button"
            className="min-h-11 rounded-xl border px-4"
            onClick={async () => {
              if (!window.confirm("Replace current progress with the backup stored on this device?")) return;
              try {
                const restored = await learnerStore.restoreBackup();
                if (!restored) {
                  setHasBackup(false);
                  setMsg("No backup is stored on this device.");
                  return;
                }
                await setModel(restored);
                setHasBackup(true);
                setMsg("Restored the backup saved on this device.");
              } catch (err) {
                setMsg(err instanceof LearnerImportError ? err.message : "Could not restore the backup.");
              }
            }}
          >
            Restore backup
          </button>
        ) : null}
        <button
          type="button"
          className="min-h-11 rounded-xl border border-red-400 px-4"
          onClick={async () => {
            if (!window.confirm("Reset all progress on this device? Export first if you might want it back.")) return;
            try {
              await resetAll();
              const backed = await learnerStore.hasBackup();
              setHasBackup(backed);
              setMsg(
                backed
                  ? "Reset. Reload to onboard again. A backup of the previous progress is still on this device."
                  : "Reset. Reload to onboard again.",
              );
            } catch (err) {
              setMsg(err instanceof Error ? err.message : "Could not reset.");
            }
          }}
        >
          Reset all progress
        </button>
        {msg ? (
          <p id="settings-status" role="status" aria-live="polite">
            {msg}
          </p>
        ) : null}
      </section>
    </main>
  );
}
