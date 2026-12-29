import { describe, expect, it } from "vitest";
import { readAttempt } from "./situation";

const read = (code: string) => readAttempt({ code, hintLevel: 0 as never });

describe("missing quotes advice", () => {
  it("stays quiet when the printed name was assigned", () => {
    for (const code of [
      "total = 5\nprint(total)",
      "total=5\nprint(total)",
      'name = "Ada"\nprint(name)',
      "for item in cart:\n    print(item)",
      "first, last = row\nprint(last)",
      "for i, item in enumerate(cart):\n    print(item)",
    ]) {
      expect(read(code)?.id).not.toBe("missing-quotes");
    }
  });

  it("still speaks up for text without quotes", () => {
    expect(read("print(hello)")?.id).toBe("missing-quotes");
    expect(read("if hello == 5:\n    print(hello)")?.id).toBe("missing-quotes");
  });
});
