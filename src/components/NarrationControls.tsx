import { useId } from "react";
import { useNarrator } from "../voice";
import { KOKORO_DOWNLOAD_MB, KOKORO_VOICES, DEFAULT_KOKORO_VOICE } from "../voice/neural/voices";

/** Fixed id so repeated test presses replace, rather than queue, the sample. */
export const TEST_UTTERANCE_ID = "narration-controls-test";
export const TEST_SENTENCE = "This is how your tutor will sound.";

/**
 * Voice preferences: on/off, engine, voice and speed.
 *
 * Two engines are offered because they trade off differently. The OS voices
 * start instantly but are often the legacy ones shipped with Windows. The
 * on-device neural voice sounds human but needs a one-time download; it runs
 * locally, so nothing is sent anywhere either way.
 *
 * A third path needs no engine of its own: Microsoft Edge exposes Azure
 * "Online (Natural)" voices through the same Web Speech API. They are the most
 * human-sounding voices a browser can offer, so they are one checkbox away —
 * off by default, because those sentences leave the machine.
 */
export function NarrationControls(): JSX.Element {
  const { narrator, prefs, setPrefs, voices, status, progress } = useNarrator({ listVoices: true });
  const toggleId = useId();
  const voiceId = useId();
  const rateId = useId();
  const rateValueId = useId();
  const engineName = useId();

  const neural = prefs.engine === "neural";
  const unsupported = status === "unsupported";
  const loading = status === "loading";
  // With no device voices and no neural engine there is nothing to control.
  // If the neural model failed we leave the controls live so the learner can
  // switch back to the device voices.
  const controlsOff = unsupported && !neural;
  const noVoices = !neural && voices.length === 0;
  const rate = typeof prefs.rate === "number" ? prefs.rate : 1;
  const allowOnline = prefs.allowOnlineVoices === true;
  const onlineVoices = voices.filter((voice) => !voice.local);
  // Online voices are listed only after the learner opts in. Offering them
  // silently would make a privacy decision on their behalf.
  const offeredVoices = neural ? [] : allowOnline ? voices : voices.filter((voice) => voice.local);
  const onlineHidden = !neural && !noVoices && offeredVoices.length === 0;
  const options = neural
    ? KOKORO_VOICES.map((voice) => ({ id: voice.id, label: voice.label, local: true, lang: "" }))
    : offeredVoices.map((voice) => ({ id: voice.id, label: voice.label, local: voice.local, lang: voice.lang }));
  const selected = neural
    ? prefs.neuralVoice ?? DEFAULT_KOKORO_VOICE
    : prefs.voiceId && offeredVoices.some((voice) => voice.id === prefs.voiceId)
      ? prefs.voiceId
      : "";

  return (
    <section className="card space-y-3 p-3" aria-label="Spoken narration settings">
      <h3 className="font-semibold">Spoken narration</h3>
      {unsupported && !neural ? (
        <p className="muted text-sm">Your browser has no speech voices, so steps will be shown as text.</p>
      ) : null}
      {unsupported && neural ? (
        <p className="text-sm" role="status">
          The natural voice could not load, so your device voices are being used instead. Nothing is broken:
          narration still works.
        </p>
      ) : null}

      <label htmlFor={toggleId} className="flex min-h-11 items-center gap-2 text-sm">
        <input
          id={toggleId}
          type="checkbox"
          className="h-5 w-5"
          disabled={controlsOff}
          checked={prefs.enabled}
          onChange={(event) => setPrefs({ enabled: event.target.checked })}
        />
        Spoken narration
      </label>

      <fieldset className="grid gap-2">
        <legend className="text-sm">Voice engine</legend>

        <label className="flex min-h-11 items-start gap-2 text-sm">
          <input
            type="radio"
            name={engineName}
            className="mt-1 h-4 w-4"
            checked={!neural}
            onChange={() => setPrefs({ engine: "system" })}
          />
          <span>
            <span className="font-medium">Device voice</span>
            <span className="muted block text-xs">Instant. Quality depends on the voices installed.</span>
          </span>
        </label>

        <label className="flex min-h-11 items-start gap-2 text-sm">
          <input
            type="radio"
            name={engineName}
            className="mt-1 h-4 w-4"
            checked={neural}
            onChange={() => setPrefs({ engine: "neural" })}
          />
          <span>
            <span className="font-medium">Natural voice</span>
            <span className="muted block text-xs">
              Human-sounding. Runs on this computer; {KOKORO_DOWNLOAD_MB} MB download once, then offline.
            </span>
          </span>
        </label>
      </fieldset>

      {!neural && !controlsOff ? (
        <div className="grid gap-1 rounded-xl border p-3" style={{ borderColor: "var(--line)" }}>
          <label className="flex min-h-11 items-start gap-2 text-sm">
            <input
              type="checkbox"
              className="mt-1 h-4 w-4"
              checked={allowOnline}
              onChange={(event) => setPrefs({ allowOnlineVoices: event.target.checked })}
            />
            <span>
              <span className="font-medium">Online natural voices</span>
              <span className="muted block text-xs">
                The most human-sounding option when Microsoft Edge provides its Natural voices. Each sentence is
                sent to the voice provider to make the audio. Off by default.
              </span>
            </span>
          </label>
          {onlineVoices.length === 0 ? (
            <p className="muted text-xs">
              This browser exposes no online voices. For the most natural sound, open PyPath in Microsoft Edge on
              Windows and turn this on.
            </p>
          ) : null}
        </div>
      ) : null}

      {neural && loading ? (
        <div className="space-y-1" role="status" aria-live="polite">
          <p className="text-sm">Preparing the natural voice… {progress > 0 ? `${progress}%` : ""}</p>
          <progress className="w-full" max={100} value={progress} aria-label="Natural voice download" />
        </div>
      ) : null}

      <div className="grid gap-1">
        <label htmlFor={voiceId} className="text-sm">
          Voice
        </label>
        <select
          id={voiceId}
          className="min-h-11 w-full rounded-xl border px-3 text-sm"
          style={{ borderColor: "var(--line)" }}
          value={selected}
          disabled={noVoices || onlineHidden || loading || controlsOff}
          onChange={(event) =>
            setPrefs(
              neural
                ? { neuralVoice: event.target.value === "" ? null : event.target.value }
                : { voiceId: event.target.value === "" ? null : event.target.value },
            )
          }
        >
          {noVoices ? <option value="">No voices available</option> : null}
          {onlineHidden ? <option value="">Online voices are switched off</option> : null}
          {!neural && !noVoices && !onlineHidden ? (
            <option value="">Automatic (best available)</option>
          ) : null}
          {options.map((voice) => (
            <option key={voice.id} value={voice.id}>
              {voice.lang ? `${voice.label} (${voice.lang})` : voice.label}
              {voice.local ? "" : " · online"}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-1">
        <label htmlFor={rateId} className="text-sm">
          Speaking rate
        </label>
        <div className="flex min-h-11 items-center gap-3">
          <input
            id={rateId}
            type="range"
            min={0.5}
            max={2}
            step={0.1}
            value={rate}
            className="w-full min-h-11"
            disabled={controlsOff}
            aria-describedby={rateValueId}
            onChange={(event) => setPrefs({ rate: Number(event.target.value) })}
          />
          <output id={rateValueId} htmlFor={rateId} className="w-12 text-sm tabular-nums">
            {rate.toFixed(1)}×
          </output>
        </div>
      </div>

      <button
        type="button"
        className="min-h-11 rounded-xl border px-4 text-sm disabled:opacity-60"
        style={{ borderColor: "var(--line)" }}
        disabled={loading || controlsOff || typeof narrator.speak !== "function"}
        onClick={() => narrator.speak(TEST_SENTENCE, TEST_UTTERANCE_ID)}
      >
        Test voice
      </button>

      <p className="muted text-xs">
        Hearing nothing?{" "}
        <a className="underline" href={`${import.meta.env.BASE_URL}audio-test.html`}>
          Run the audio check
        </a>
        .{" "}
        It plays a tone and a device voice, no model required.
      </p>
    </section>
  );
}
