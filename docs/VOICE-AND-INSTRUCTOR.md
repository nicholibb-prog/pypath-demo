# Voice narration and guided instructor

Two features, one shared idea: **speech is an enhancement on top of text that is always present.**

Nothing in this tree becomes audible-only. Every spoken string is also rendered, so every step stays usable with sound off, on a browser with no speech engine, and for a learner using a screen reader.

## Constraints that shaped the design

| Constraint | Consequence |
| --- | --- |
| PyPath has **no backend** (README: "No account, API key, or backend") | A server-side TTS engine (Piper, pyttsx3, Coqui) is not available. Narration must run in the browser. |
| Progress is local-only in IndexedDB/localStorage | Voice preferences cannot live in the learner model without a schema migration. They live in `pypath.voice.v1`. |
| `localStorage` throws in private mode and when disabled | Every read and write is guarded; a corrupt value falls back to defaults instead of breaking start-up. |
| The repo has an existing accessible-dialog pattern (`src/components/A11yDialog.tsx`) | The overlay is hand-rolled in that style rather than pulling in a tour library — no tour dependency. The two voice engines do add browser-only packages (`kokoro-js`, `@huggingface/transformers`), both loaded lazily. |
| React 18 StrictMode double-invokes effects | The narrator is a module-level singleton and prefs are written only in `setPrefs`, never in render or an effect. |

## Voice: two engines, one contract

```
types.ts                      Narrator, VoiceOption, NarratorEvent
prosody.ts                    text → speakable sentences
voice-ranking.ts              which installed voice is worth using
speech-synthesis-narrator.ts  Web Speech API backend (instant, OS voices)
neural/kokoro.ts              Kokoro-82M runtime, loaded on demand
neural-narrator.ts            model-backed backend, Web Audio playback
hybrid-narrator.ts            routes between the two, owns fallback
null-narrator.ts              captions-only backend, for unsupported browsers
prefs.ts                      pypath.voice.v1 read/write/validate
useNarrator.ts                one narrator per page + reactive prefs
```

The contract is deliberately narrow:

```ts
speak(text: string, id: string): void;   // returns immediately
cancel(): void;                          // cancellation is NOT completion
subscribe(fn: (event: NarratorEvent) => void): () => void;
```

`speak()` never blocks. Completion arrives as an event carrying the same `id` that was passed in. That id is the whole reason the system is safe: **a caller that has moved on can recognise and drop an event belonging to an utterance it abandoned.** Without it, a learner pressing "Next" 200 ms before a sentence ends advances two steps.

Cancellation never emits `end`. If a cancelled utterance fired `end`, "user interrupted" and "narration finished" would be indistinguishable, and every gated step would unlock when the learner wanted to skip.

### Why the OS voice was not enough

The Web Speech API can only use voices the operating system already has. On Windows/Chrome those are the legacy SAPI voices — flat, mechanical, and the reason the first version sounded robotic. A different device can sound completely different, so the product's voice was not something the product controlled.

The **natural voice** engine is Kokoro-82M (Apache-2.0, ~82 M parameters, q8), running in the page through `kokoro-js` and onnxruntime-web's CPU backend. It is loaded by dynamic import, so a learner who never turns narration on downloads none of it. The weights (~90 MB) come once from the Hugging Face hub and are cached by the browser; after that the engine is offline.

It also stays honest about locality:

- **No remote JavaScript.** transformers.js points onnxruntime at jsDelivr by default. The build copies the wasm loader and binary out of `node_modules` to `/ort/` (`vite.config.ts`), and `kokoro.ts` points the library there, so the only network traffic is model data from the Hub. `script-src` is unchanged.
- **No learner text leaves the machine by default.** Synthesis is local; the Hub only ever serves weights. The single exception is opt-in and clearly labelled: Edge/Chrome "Online (Natural)" voices (below) send the sentence to the voice provider, and they are off until the learner turns them on.
- **It degrades.** If the model cannot load (offline first run, blocked storage, no wasm), the router falls back to the device voices and the Settings panel says so instead of failing silently.

`HybridNarrator` owns the routing. Switching engines cancels the other one, so two voices can never overlap, and events are forwarded only from the engine that is actually speaking — a late event from the engine you just left is dropped, exactly like a stale utterance id.

### Prosody: the text is shaped before it is spoken

A good model reading raw markdown still sounds like a manual. `prosody.ts` shapes every string:

- `speakableCode` reads operators as words (`==` → "equals", `//` → "floor divided by"), drops syntax with no spoken meaning, and splits `snake_case`/`camelCase` into words.
- `normalizeForSpeech` expands `e.g.`/`i.e.`, strips markdown emphasis and bullets, and reads fenced code line by line.
- `splitIntoUtterances` merges very short sentences (choppy speech) and cuts very long ones at clause boundaries, so each utterance is a comfortable breath.

### Voice ranking: first English is usually wrong

`voice-ranking.ts` scores installed voices: "Natural"/"Neural" labels above plain, on-device above cloud, familiar voices above novelty engines (`Bubbles`, `Zarvox`), English above other languages. On-device voices are also the only ones considered by default, so the ranking can never quietly send learner text to a server.

### Online Natural voices: the best voice a browser can offer

Microsoft Edge on Windows exposes Azure's "Online (Natural)" voices through the same Web Speech API. They are the most human-sounding voices available in a browser, are free, and need no API key — but each sentence is synthesized by Microsoft, so using one is a privacy decision. The design treats it that way:

- `allowOnlineVoices` in `pypath.voice.v1` is the consent bit. It defaults to `false`, and older payloads read as declined.
- With consent off, online voices are not listed in the picker, never auto-selected, and a saved online voice is ignored rather than spoken. The Settings panel shows one clearly-worded switch ("Online natural voices … Each sentence is sent to the voice provider … Off by default") instead of hiding the option.
- With consent on, cloud voices that advertise a neural engine get a ranking bonus large enough to beat a good on-device voice (the point of the opt-in). Cloud voices that advertise nothing neural still rank below local ones.
- Edge names its voices "… Online (Natural) - English (…)" and some builds report `localService: true` anyway. `voice-ranking.ts` treats the name as authoritative when the flag disagrees, so the app's own privacy labelling and the picker agree.

The trade-off is stated rather than smoothed over: the on-device Kokoro voice is private and good; Edge's online voices are better and not private. The learner picks.

### Failure ladder

1. Device voices present → narration works instantly.
2. Voices resolve asynchronously; `onvoiceschanged` updates the picker.
3. A stored voice id that no longer exists falls back to the best local voice, then any local voice, then the browser default.
4. Natural voice selected → the model loads with a visible 0–100 % progress bar; the test button stays disabled until it is ready.
5. Model load fails → the device engine speaks instead; the panel says the natural voice could not load and leaves the controls live so the learner can switch back.
6. No speech API at all → `status() === "unsupported"`, the hook hands back the null narrator, the UI says so and disables its controls.
7. Any utterance error → the instructor sets `captionsOnly` and unlocks the step. Silence never blocks progress.

## Instructor: teaching, not just hinting

The tutor already detected misconceptions; it did not *use* them. Four upgrades make it behave like a teacher:

### Diagnosis before explanation

`src/tutor/diagnose.ts` turns detections into an ordered diagnosis: known ids only, deduped, sorted by detector confidence (a wrong click at 0.9 outranks a source regex at 0.55), capped at two so feedback stays teachable. Feedback leads with the choice-specific `whyWrong` when there is one, then names the idea — *"This looks like print asks the user to type."* Two competing ideas are named together, with which to fix first.

### Depth follows the hint rung

The same misconception is explained differently at each rung: name it (0), add the mental model (1), show a worked repair (2), then pose the transfer question (3). A learner who has used three hints no longer gets the paragraph they already read.

### "I'm stuck" uses real context

The button used to send a canned `minutesOnStep: 4, failedRuns: 3`. It now escalates one rung from the learner's actual rung, with the last graded attempt's misconceptions and real elapsed time, so the answer names what actually went wrong instead of guessing.

### Recap explain-back is graded

The recap's "explain it back" box now grades on the same two-key-idea bar as an `explain` exercise, but the message is prose-specific: which ideas were covered, which are missing. A pass writes an `explain-back` history event, a win, and the lesson answer, so it counts as evidence rather than a free-text box nobody reads.

### Failed tests are named

`grade.ts` used to collapse any failed hidden test to "A test failed". It now names the first failing case and the difference: `Test "second-name" expected Hello, Maya but got Hello, Sam.`

## The guided tour: `src/instructor/`

A step is data:

```ts
{ id, title, body, narration, code?, codeNote?, anchor?, skippable?, gate? }
```

`code` and `codeNote` carry a worked example — real code plus the error it produces, or the four
hint rungs. The tour is a short lesson about how the teaching works, not an inventory of buttons:
one step shows `print(Hello)` failing with `NameError` and why quotes matter, and the next shows the
hint ladder (name it, model it, repair it, transfer) on the same bug. Steps without a `code` block
are plain captions.

`gate` decides what "Next" waits for:

| Gate | Next unlocks when |
| --- | --- |
| `narration` | The spoken utterance for this step ends. |
| `manual` | Immediately — explain-only steps and steps that invite a click. |

Two failure paths are handled so the tour can never strand the learner on audio that will not arrive:

- **Utterance error** → `captionsOnly` is set and the step unlocks. Captions stay the channel for the rest of that tour, even if the engine recovers later.
- **Preemption** → the voice is one shared channel, so the tutor panel or the Settings test button can cancel the tour's utterance, and cancellation emits no `end`. A `start` event for a different utterance id therefore unlocks the current step. Preemption does not set `captionsOnly`; narration continues on later steps.

Gating on the learner clicking a specific anchor was designed and then removed: the overlay is click-through by design, so a click cannot be observed reliably across the portal boundary. Steps that invite a click use `manual` and enable Next straight away.

The sequencer is a plain class with an injected `Speaker`, so its entire state machine is unit-tested with no DOM and no speech engine.

### The three invariants

1. **Monotonic sequence ids.** Every transition bumps a counter embedded in the utterance id (`"4:today-mission"`). Events for any other id are ignored.
2. **Cancel ≠ complete.** `next()` while narrating cancels and bumps the sequence, so the cancelled utterance's late callback arrives stale and is dropped.
3. **Known-silent means never gated.** If `captionsOnly` is already true, a step is entered as `ready` and `speak()` is not called at all. The tour cannot wait on audio that will not arrive.

### Tour content

Seven steps in `src/instructor/tour.ts`, anchored to `data-tour` attributes that exist in the shell:

| Anchor | Lives in |
| --- | --- |
| `[data-tour="nav"]` | `src/components/Layout.tsx` — primary nav |
| `[data-tour="today-card"]` | `src/pages/Today.tsx` — the day heading block |
| `[data-tour="tutor"]` | `src/components/TutorPanel.tsx` — tutor aside |
| `[data-tour="speak"]` | `src/components/Layout.tsx` — narration toggle |

`tourStepsFor(route)` filters against a fixed per-route allow-list, so a step is skipped when its anchor is not expected on that page; unknown routes get the full tour and fall back to a centred card. Starting a tour on a new page rebuilds the step list, and navigating mid-tour ends the tour rather than pointing at elements that no longer exist.

## Using it

- **Turn narration on:** Settings → Voice, the speaker button in the desktop sidebar, or the "Sound on/off" button in the phone tabbar.
- **Choose the voice:** Settings → Spoken narration. "Device voice" starts instantly; "Natural voice" downloads the on-device model once (90 MB, cached) and has a test button with a live progress bar. The natural engine offers eight Kokoro voices (Heart, Bella, Nicole, Sarah, Michael, Fenrir, Emma, George); changing the picker changes what **Test voice** speaks.
- **Audition before committing:** the preview server also serves `http://127.0.0.1:4173/samples/` — a page with all eight voices reading the same tutor sentence, plus two clips captured from the app after switching the picker. Regenerate with `node out/render-samples.mjs` (about a minute) and copy `out/samples` to `dist/samples`.
- **Want the best-sounding voice?** Open PyPath in Microsoft Edge on Windows, choose "Device voice", and switch on "Online natural voices". Edge's Azure Natural voices then appear in the picker (marked "· online") and are chosen ahead of the local ones. The words being read are sent to Microsoft to make the audio; switching it off returns to private, on-device speech.
- **Hearing nothing?** Open `/audio-test.html` (also linked from Settings). It plays a generated tone and a device-voice sentence with no model involved, and prints the voice count and whether these headers are active. A tone but no speech means the browser has no voices; neither means the tab, volume, or output device.
- **Replay the tour:** "Show me around" in the sidebar, or "Tour" in the phone tabbar.
- **Keyboard:** Escape skips the tour; ArrowRight / ArrowLeft move between steps; Tab stays inside the card; focus returns to the opener when the tour closes.
- **Silence everything:** turn the toggle off. The tutor and the tour both go silent immediately, including mid-tour, and no step is ever gated on audio that is switched off. Nothing speaks unless enabled — there is no autoplay.

## The preview stays local

`npm run preview` binds `127.0.0.1:4173`, and that is intentional: no LAN exposure, no tunnel, no
public URL. A Cloudflare quick tunnel was tried once to reach a machine that shared no route with
this host, and it was removed immediately: a public link that relays page traffic is the opposite of
what this app promises. If a second device needs the build, copy `dist/` to it or start the preview
explicitly with `--host` on a network you control — but nothing in this repository opens a port to
the internet on its own.

### When this is published for real

PyPath is a personal project and is local-only today; publishing it later is a deliberate decision,
not something the preview should do by accident. Nothing is in the way: `dist/` is a static bundle
with no backend, no database, and no secrets, so it can be hosted anywhere that serves files. Carry
these with the build:

- the headers in `public/_headers`, `netlify.toml` and `vercel.json` — `COOP: same-origin` and
  `COEP: credentialless` are what keep the page cross-origin isolated, which the neural engine needs;
- the CSP exactly as written (no `unsafe-eval`, no wildcard) plus `connect-src` for the model hosts;
- a decision on learner data: it lives in `localStorage` on the learner's device, so a hosted copy
  still sends no profile, code or answers to the server.

A tunnel to a laptop preview is not the way to do that; a static host is.

## Testing

```bash
npx vitest run        # full suite
node out/live-check.mjs   # real Chromium, real model, captured audio
```

`jsdom` has no speech engine, so tests stub `window.speechSynthesis` and a `SpeechSynthesisUtterance` class, then drive `onend`/`onerror` by hand. The neural engine is injected as a stub in tests, so ordering, cancellation, fallback and progress are asserted without a model download. That makes the interesting cases cheap: stale end after cancel, cancel without end, error forcing fallback, two rapid Next presses, a cancelled synthesis never playing.

`out/live-check.mjs` is the part unit tests cannot cover. It drives the installed Chromium over CDP (Playwright refuses Node 18), loads `/settings` against the built preview server, downloads the real model, presses the real **Test voice** button, and taps `AudioBufferSourceNode.prototype.start` to capture the PCM that was actually played. It writes:

- `out/voice-live.wav` — 2.38 s at 24 kHz, RMS 0.064, peak 0.49: real synthesized speech, not silence.
- `out/live-check.json` — every check with its evidence (32/32 on the final build).

It also asserts that every onnxruntime request came from `/ort/` on this app, that no request left for an unapproved host, that the online-voice switch appears on the device engine, defaults to off, and survives a click, and that the console stayed clean.

`out/verify-all.mjs` covers the one thing this host lacks: Edge. It installs a fake Web Speech surface **before any app module runs** — the four real Edge voices, the 250 ms asynchronous `voiceschanged`, and the quirk where `localService` is true for the cloud Aria voice — then records the voice the app actually hands to `speechSynthesis.speak`. That exercises consent off/on, the picker's hidden/visible states, automatic ranking, an explicit online choice, withdrawal, re-enabling, reload, and hand-edited storage. It also checks the built bundle (not just source) contains the consent copy, the live CSP matches all four config files, every route renders without the error boundary, phone width does not scroll sideways, and the captured WAV has speech dynamics. **41/41 on the final build**; `out/VERIFY.md` is the table of claims and evidence.

`out/voice-picker-check.mjs` proves the picker is wired to the engine, not just the UI: it selects `af_heart`, presses **Test voice**, captures the PCM; repeats with `bf_emma`; and asserts the saved `neuralVoice` follows each choice, both clips are audible 24 kHz speech, and the two clips are genuinely different audio (relative RMS difference 1.78, 2.38 s vs 2.88 s). **10/10.**

**Judging quality is still a human step.** This host has no audio device, so the WAV is the artifact to listen to; the checks prove it is real 24 kHz speech of the right length and level, not that it sounds good.

## Deliberate non-goals

- **No cloud TTS by default.** The product's own engines run on the learner's machine. The one opt-in exception is the browser's online Natural voices, which are off until enabled and labelled as online wherever they appear.
- **No cloud API keys.** Edge's online voices need none, which is why they are the offered quality path rather than ElevenLabs or Gemini.
- **No per-learner voice cloning or custom voices.** The model ships eight built-in voices; cloning is a different privacy story.
- **No word-level highlighting during speech.** It needs boundary events that engines implement inconsistently.
- **No speech input.** Microphone capture is a different feature with different privacy implications; nothing here requests mic permission.
- **No spotlight on phones.** The desktop-only anchors are `display:none` below 768px, so the overlay falls back to a centred card there. The tour is fully usable; it just does not point at a hidden control.
