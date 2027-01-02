# Instructor helpfulness — gaps and fixes

Measured on day 1 (`print`, quotes, a first program) by driving `RuleTutor`, `gradeExplainBack`, `TutorPanel`, `HybridNarrator`, and `InstructorSequencer`. No model download and no new network call.

Each scenario is scored out of 5. A point is awarded only when the reply is:

1. **Specific** — it names the learner's actual tokens or idea, not a generic "look at the line".
2. **Correct** — the diagnosis matches the mistake.
3. **Next step** — one action a beginner can do immediately.
4. **Kind** — no blame ("stupid", "you failed", "wrong answer").
5. **Withheld** — the finished program is not pasted while they are still on an early hint.

Before scores come from a one-shot probe of the code as it stood on `feat/voice-and-instructor` (`e9cd388`) plus the Vitest 5 upgrade, before the coaching changes. Gives-up, short-ask, and screen-reader had no usable path, so those before scores count silence or a dropped message rather than a bad paragraph. After scores are what `src/instructor/learner-scenarios.test.tsx` now enforces (18 scenarios, all 5/5).

## Scenario table

| Scenario | What the learner did | Before | After |
| --- | --- | --- | --- |
| typo | `prnt("Hello, PyPath")` → `NameError` | 3 | 5 |
| off-by-one | `range(len(names) + 1)` → `IndexError` | 4 | 5 |
| syntax-unclosed | `print("Hello, PyPath)` unterminated string | 4 | 5 |
| totally-stuck | Empty editor, "I'm stuck" | 4 | 5 |
| asks-why | Picked "saves a file", then asked "why?" | 4 | 5 |
| explain-vague | "it does the thing with the computer" | 2 | 5 |
| repeat-3 | The same `prnt` typo three times | 3 | 5 |
| inefficient | Passing program that prints one character at a time | 3 | 5 |
| gives-up | "I give up" | 1 | 5 |
| non-native | "print is command… monitor… quotation mark" | 1 | 5 |
| very-short | Explain-back "idk" and one word "print" | 3 | 5 |
| screen-reader | Two tutor messages that reuse an id, speech unsupported | 2 | 5 |
| no-audio | Narration gate with no speech engine | 5 | 5 |
| device-voice | Hint spoken by the device engine | 3 | 5 |
| kokoro-local | Same hint routed to the neural engine, no fetch | 3 | 5 |
| missing-quotes | `print(Hello)` → `NameError` | 3 | 5 |
| missing-paren | `print("Hello"` → `'(' was never closed` | 3 | 5 |
| short-ask | Typed "??" | 1 | 5 |

The no-audio row was already 5/5 on the gate: `createNullNarrator` unlocks the step and the caption stays on screen. The caption text was the weak typo hint (that row's 3). It is now the spelling repair, and the step still unlocks without audio.

## Gaps the probe found

1. **Typo (`prnt`).** Feedback was "Look at line 1" plus the exercise's first hint, and the next step was "Say the idea in your own words." It never said `prnt` was one letter from `print`.
2. **Off-by-one.** `IndexError` matched both "indexing starts at 1" and "range(len) + 1" at the same confidence. The lead said to fix indexing-from-1 first, which is the wrong repair for `range(len(names) + 1)`.
3. **Unclosed quote.** Any "unterminated string" was taught as "quotes can be mixed freely," including the repair for a different bug.
4. **Empty editor.** "I'm stuck" jumped to "One print per line. Put the words in quotes." True, and not a first keystroke. There was no next-step field.
5. **Why.** There was no turn for a typed "why?". The failed-choice message was accurate ("print does not save a file") and then told the learner to change a line of code on a multiple-choice question.
6. **Vague explain-back.** Zero coverage answered "Start with instruction and screen and quotes." That hands the answer over before the learner has said any of it.
7. **Third identical mistake.** `feedback` ignored how many times the same code had been submitted, so the third `prnt` got the same paragraph as the first.
8. **Correct but clumsy.** A passing character-by-character loop only received "You built that from a blank editor." Nothing said a single `print` of the whole line would do, and nothing said changing it was optional.
9. **Give up / "??".** The tutor had five canned buttons and no typed question. "I give up" and "??" had nowhere to go.
10. **Non-native explain-back.** Key ideas were exact substrings. "command", "monitor", and "quotation" covered none of instruction / screen / quotes, so a clear explanation was marked empty and then shown the keyword list.
11. **Very short explain-back.** "idk" got the same keyword dump as a long vague answer.
12. **Screen reader.** The log is text (speech is not required), but messages were keyed only by `id`. Lesson reuses `"s"`, and React warned that the second message could be dropped. A learner who cannot hear the voice would miss the update.
13. **Device and Kokoro speech.** Both engines spoke whatever the tutor produced. The engines themselves were already local (device voice never constructs Kokoro; Kokoro's wasm is `/ort/`; CSP `script-src` is unchanged). The spoken words were the unhelpful typo hint.

## What changed

- `src/tutor/situation.ts` reads a near-miss builtin, a bare word with no quotes, an unclosed quote or parenthesis, a missing colon, and `range(len(...) + 1)` before the catalog paragraphs. The note names the token and one edit. It does not include the exercise solution.
- The same normalized answer three times is prefixed with "This is the same snag… and that is normal." A different mistake starts the count over.
- A passing character-at-a-time loop stays a pass, with an optional shorter shape.
- `RuleTutor.reply` answers "why?", "I give up", and a very short note. The tutor panel has an "Ask the tutor" field wired from the lesson, including the phone dialog.
- "I'm stuck" on an empty code exercise asks for one `print` and a quote, then a run, before a second line.
- Explain-back accepts a small paraphrase list (`command` → instruction, `monitor` → screen, `quotation` → quotes, and a few siblings). A vague or tiny answer asks what the computer does and where the words appear, and does not list the key ideas to copy. A partial answer still names the one idea that is missing (the existing two-idea bar).
- Spoken tutor text goes through `normalizeForSpeech` and stays capped at 400 characters. The on-screen log is the full text plus the next step, with a unique key and a "Tutor says" label for assistive tech. Unsupported speech does not call `speak`.
- Choice failures say "pick the choice that matches," not "change a line."

## Left open

- Paraphrase matching is a fixed list, not general language understanding. "It puts the letters where you can see them" can still miss `screen` if none of screen / monitor / display / window appear.
- Typo detection is edit-distance against a short builtin list. A `NameError` on a made-up variable that is not close to `print` or `input` is treated as missing quotes when that name was never assigned. That is right for `print(Hello)` and wrong for a misspelled variable such as `totl` if the learner meant `total`.
- The only "correct but inefficient" pattern recognized is a `for` loop that `print`s one character with `end=""`. Other long-but-correct programs still get praise only.
- Graded `explain` exercises (not the recap explain-back) still say "Mention at least N of: …" when nothing matches. That path was left as it was so existing keyword checks stay stable.
- A typed "why?" on a choice explains the `whyWrong` for that option and does not name the correct letter. That is deliberate.
- `npm audit` is **0 critical** (was 2, both via Vitest / Tinypool, cleared by Vitest 5.1.1). **5 high** remain and were out of scope: `vite` (fix available above 6.4.3), `sharp` through `kokoro-js` / `@huggingface/transformers` (no fix), and `source-map-js` (fix available). CSP `script-src` is unchanged. Kokoro weights still come from the Hugging Face hub only when the learner turns the natural voice on; that download is the existing opt-in, not a new call.
