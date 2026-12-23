import { describe, expect, it } from "vitest";
import type { VoiceOption } from "./types";
import { bestVoice, isOnlineVoice, rankVoices, scoreVoice } from "./voice-ranking";

function voice(id: string, label: string, local = true, lang = "en-US"): VoiceOption {
  return { id, label, lang, local };
}

describe("scoreVoice", () => {
  it("prefers a natural-sounding voice over a legacy one", () => {
    const legacy = voice("a", "Albert");
    const natural = voice("b", "Samantha");
    expect(scoreVoice(natural)).toBeGreaterThan(scoreVoice(legacy));
  });

  it("treats novelty engines as a last resort", () => {
    expect(scoreVoice(voice("a", "Bubbles"))).toBeLessThan(scoreVoice(voice("b", "Daniel")));
    expect(scoreVoice(voice("a", "Zarvox"))).toBeLessThan(scoreVoice(voice("b", "Karen")));
  });

  it("rewards labels that advertise a neural engine", () => {
    const plain = voice("a", "English (US)");
    const neural = voice("b", "English (US) Natural");
    expect(scoreVoice(neural)).toBeGreaterThan(scoreVoice(plain));
  });

  it("ranks an on-device voice above an otherwise equal cloud voice", () => {
    const local = voice("a", "Samantha", true);
    const cloud = voice("b", "Samantha", false);
    expect(scoreVoice(local)).toBeGreaterThan(scoreVoice(cloud));
  });

  it("scores a non-English voice below an English one", () => {
    expect(scoreVoice(voice("a", "Samantha", true, "fr-FR"))).toBeLessThan(
      scoreVoice(voice("b", "Samantha", true, "en-US")),
    );
  });

  it("treats Edge online voices as online even when the browser claims they are local", () => {
    const edge = voice("edge-aria", "Microsoft Aria Online (Natural) - English (United States)", true);
    expect(isOnlineVoice(edge)).toBe(true);
    expect(scoreVoice(edge)).toBeLessThan(scoreVoice(voice("local", "Samantha", true)));
  });
});

describe("scoreVoice with online consent", () => {
  const edgeAria = voice("edge-aria", "Microsoft Aria Online (Natural) - English (United States)", false);
  const localNatural = voice("local-jenny", "Microsoft Jenny Natural", true);

  it("promotes a cloud Natural voice above a good on-device voice only after consent", () => {
    expect(scoreVoice(edgeAria)).toBeLessThan(scoreVoice(localNatural));
    expect(scoreVoice(edgeAria, { allowOnline: true })).toBeGreaterThan(scoreVoice(localNatural));
  });

  it("does not promote a cloud voice that advertises no neural engine", () => {
    const cloudLegacy = voice("google", "Google US English", false);
    expect(scoreVoice(cloudLegacy, { allowOnline: true })).toBeLessThan(scoreVoice(localNatural));
  });
});

describe("rankVoices", () => {
  it("sorts best-first", () => {
    const ranked = rankVoices([
      voice("legacy", "Albert"),
      voice("good", "Samantha"),
      voice("better", "Microsoft Aria Natural"),
    ]);
    expect(ranked.map((v) => v.id)).toEqual(["better", "good", "legacy"]);
  });

  it("keeps on-device voices only when one exists", () => {
    const ranked = rankVoices([
      voice("cloud", "Google US English", false),
      voice("local", "Samantha", true),
    ]);
    expect(ranked.map((v) => v.id)).toEqual(["local"]);
  });

  it("ranks the full list only when online voices are explicitly allowed", () => {
    const ranked = rankVoices(
      [voice("cloud", "Google US English", false), voice("local", "Samantha", true)],
      { localOnly: false },
    );
    expect(ranked.map((v) => v.id)).toContain("cloud");
    expect(ranked[0]?.id).toBe("local");
  });

  it("puts an Edge Natural voice first once the learner consents", () => {
    const ranked = rankVoices(
      [
        voice("local", "Microsoft Jenny Natural", true),
        voice("edge", "Microsoft Aria Online (Natural) - English (United States)", false),
      ],
      { localOnly: false, allowOnline: true },
    );
    expect(ranked.map((v) => v.id)).toEqual(["edge", "local"]);
  });

  it("does not let consent alone bypass the on-device filter", () => {
    const ranked = rankVoices(
      [voice("local", "Samantha", true), voice("edge", "Microsoft Aria Online (Natural)", false)],
      { allowOnline: true },
    );
    expect(ranked.map((v) => v.id)).toEqual(["local"]);
  });

  it("falls back to the full list when no local voice exists", () => {
    const ranked = rankVoices([voice("cloud", "Google US English", false)]);
    expect(ranked.map((v) => v.id)).toEqual(["cloud"]);
  });

  it("is stable for equal scores", () => {
    const a = voice("a", "First");
    const b = voice("b", "Second");
    expect(rankVoices([a, b]).map((v) => v.id)).toEqual(["a", "b"]);
  });
});

describe("bestVoice", () => {
  it("returns null for an empty list", () => {
    expect(bestVoice([])).toBeNull();
  });

  it("never picks a novelty voice while a real one exists", () => {
    const best = bestVoice([voice("joke", "Bubbles"), voice("real", "Michelle")]);
    expect(best?.id).toBe("real");
  });
});
