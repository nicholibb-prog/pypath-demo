import { describe, expect, it } from "vitest";
import { PROBES } from "../pages/Onboarding";
import { placementChoice } from "./placement";

describe("placementChoice", () => {
  it("records == answered as 2 on assign.eq, not the first option's concept", () => {
    const probe = PROBES[2]!;
    expect(probe.options[0]?.concept).toBe("if.else");
    const chosen = placementChoice(probe.options, "b");
    expect(chosen?.text).toBe("2");
    expect(chosen?.concept).toBe("assign.eq");
    expect(chosen?.ok).toBe(false);
  });

  it("does not score a skipped probe", () => {
    expect(placementChoice(PROBES[0]!.options, undefined)).toBeUndefined();
  });
});
