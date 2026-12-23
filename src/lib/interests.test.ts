import { describe, expect, it } from "vitest";
import { formatInterests, orderByInterest } from "./interests";

describe("interests", () => {
  it("moves matching examples ahead and keeps everyone else in authored order", () => {
    const items = [
      { id: "a", contextTag: "sports" },
      { id: "b", contextTag: "recipes" },
      { id: "c" },
      { id: "d", contextTag: "games" },
    ];
    expect(orderByInterest(items, ["games", "recipes"]).map((item) => item.id)).toEqual(["b", "d", "a", "c"]);
    expect(orderByInterest(items, []).map((item) => item.id)).toEqual(["a", "b", "c", "d"]);
  });

  it("formats stored interests for a visible sentence", () => {
    expect(formatInterests(["games"])).toBe("games");
    expect(formatInterests(["games", "music"])).toBe("games and music");
    expect(formatInterests([])).toBe("");
  });
});
