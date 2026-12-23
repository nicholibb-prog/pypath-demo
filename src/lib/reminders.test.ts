import { describe, expect, it } from "vitest";
import { describeReminder, nextReminderDelayMs } from "./reminders";

describe("reminders", () => {
  it("describes a saved hour without notifying until the learner asks", () => {
    expect(describeReminder({ hour: 19, enabled: false, permission: "default" })).toMatch(/7:00/);
    expect(describeReminder({ hour: 19, enabled: false, permission: "default" })).toMatch(/not on/i);
    expect(describeReminder({ hour: 7, enabled: true, permission: "granted" })).toMatch(/7:00/);
    expect(describeReminder({ hour: 7, enabled: true, permission: "denied" })).toMatch(/blocked|denied/i);
    expect(describeReminder({ hour: 7, enabled: true, permission: "unsupported" })).toMatch(/not available/i);
  });

  it("waits until the saved hour and never schedules a negative delay", () => {
    const morning = new Date("2026-09-25T08:00:00");
    expect(nextReminderDelayMs(19, morning)).toBe(11 * 60 * 60 * 1000);
    const evening = new Date("2026-09-25T20:15:00");
    expect(nextReminderDelayMs(19, evening)).toBe((22 * 60 + 45) * 60 * 1000);
  });
});
