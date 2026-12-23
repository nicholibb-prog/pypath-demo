import { describe, expect, it } from "vitest";
import {
  MAX_UTTERANCE_CHARS,
  normalizeForSpeech,
  speakableCode,
  splitIntoUtterances,
  toUtterances,
} from "./prosody";

describe("speakableCode", () => {
  it("speaks operators as words instead of symbols", () => {
    expect(speakableCode("x == 3")).toBe("x equals 3");
    expect(speakableCode("total // count")).toBe("total floor divided by count");
    expect(speakableCode("a != b")).toBe("a is not equal to b");
  });

  it("drops punctuation that has no spoken meaning", () => {
    expect(speakableCode('print("Hi")')).toBe("print Hi");
    expect(speakableCode("values[0]")).toBe("values 0");
  });

  it("splits snake_case and camelCase into words", () => {
    expect(speakableCode("first_name = myValue")).toContain("first name");
    expect(speakableCode("first_name = myValue")).toContain("my Value");
  });

  it("turns a trailing colon into a block cue", () => {
    expect(speakableCode("if ready:")).toBe("if ready, then");
  });

  it("leaves an empty fragment empty", () => {
    expect(speakableCode("   ")).toBe("");
  });
});

describe("normalizeForSpeech", () => {
  it("expands abbreviations that engines mangle", () => {
    expect(normalizeForSpeech("Use a list, e.g. [1, 2].")).toContain("for example");
    expect(normalizeForSpeech("Mutable, i.e. changeable.")).toContain("that is");
  });

  it("reads inline code as words", () => {
    expect(normalizeForSpeech("Call `print` to show text.")).toBe("Call print to show text.");
  });

  it("strips markdown emphasis and bullets", () => {
    expect(normalizeForSpeech("- **Important** step")).toBe("Important step");
  });

  it("reads fenced code line by line", () => {
    const spoken = normalizeForSpeech("Try:\n```python\nprint(1)\nx = 2\n```\nDone.");
    expect(spoken).toContain("print 1");
    expect(spoken).toContain("x equals 2");
  });

  it("turns arrows and dashes into speech", () => {
    expect(normalizeForSpeech("input → value")).toContain("leads to");
    expect(normalizeForSpeech("wait — then run")).toContain(", then run");
  });
});

describe("splitIntoUtterances", () => {
  it("returns nothing for blank text", () => {
    expect(splitIntoUtterances("   ")).toEqual([]);
  });

  it("merges short sentences so speech is not choppy", () => {
    expect(splitIntoUtterances("Yes. It does.")).toEqual(["Yes. It does."]);
  });

  it("keeps sentences that are long enough on their own", () => {
    const first = "A sentence that is comfortably longer than the merge threshold.";
    const second = "Another sentence that is also comfortably longer than the threshold.";
    expect(splitIntoUtterances(`${first} ${second}`)).toEqual([first, second]);
  });

  it("cuts a very long sentence at a clause boundary", () => {
    const long = `${"a".repeat(60)}, ${"b".repeat(60)}, ${"c".repeat(60)}`;
    const pieces = splitIntoUtterances(long, 120);
    expect(pieces.length).toBeGreaterThan(1);
    for (const piece of pieces) expect(piece.length).toBeLessThanOrEqual(MAX_UTTERANCE_CHARS);
  });

  it("never returns a piece over the requested limit when a space exists", () => {
    const long = Array.from({ length: 80 }, (_, i) => `word${i}`).join(" ");
    for (const piece of splitIntoUtterances(long, 50)) {
      expect(piece.length).toBeLessThanOrEqual(50);
    }
  });
});

describe("toUtterances", () => {
  it("shapes and splits in one call", () => {
    const spoken = toUtterances("`print` shows text. `input` asks for text.");
    expect(spoken).toEqual(["print shows text. input asks for text."]);
  });

  it("keeps the learning content rather than symbols", () => {
    const spoken = toUtterances("`x == 3` is a comparison.");
    expect(spoken.join(" ")).toContain("x equals 3");
    expect(spoken.join(" ")).not.toContain("==");
  });
});
