import { describe, expect, it } from "vitest";
import { day01 } from "../content/days/day-01";
import { coreTryExercises, levelUpExercises } from "./pace";

describe("day 1 transfer placement by pace", () => {
  const transferId = "d1-blank-x";

  it("calm keeps the transfer out of core Try and into Level Up", () => {
    const coreIds = coreTryExercises(day01, "calm").map((e) => e.id);
    const luIds = levelUpExercises(day01, "calm").map((e) => e.id);
    expect(coreIds).not.toContain(transferId);
    expect(luIds[0]).toBe(transferId);
    expect(coreIds.length).toBe(day01.try.length - 1);
  });

  it("push keeps the transfer in core Try", () => {
    const coreIds = coreTryExercises(day01, "push").map((e) => e.id);
    const luIds = levelUpExercises(day01, "push").map((e) => e.id);
    expect(coreIds).toContain(transferId);
    expect(luIds).not.toContain(transferId);
    expect(coreIds.length).toBe(day01.try.length);
  });
});
