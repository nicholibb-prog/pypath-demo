import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { VoiceEngine, VoiceOption, VoiceStatus } from "../voice/types";
import { NarrationControls, TEST_SENTENCE, TEST_UTTERANCE_ID } from "./NarrationControls";

const mocked = vi.hoisted(() => ({ narrator: null as unknown }));

vi.mock("../voice", () => ({
  useNarrator: () => mocked.narrator,
}));

const VOICES: VoiceOption[] = [
  { id: "samantha", label: "Samantha", lang: "en-US", local: true },
  { id: "daniel", label: "Daniel", lang: "en-GB", local: true },
];

function makeNarrator({
  enabled = true,
  voiceId = "samantha",
  rate = 1,
  voices = VOICES,
  status = "ready" as VoiceStatus,
  engine = "system" as VoiceEngine,
  neuralVoice = null as string | null,
  allowOnlineVoices = false,
  progress = 0,
}: {
  enabled?: boolean;
  voiceId?: string | null;
  rate?: number;
  voices?: VoiceOption[];
  status?: VoiceStatus;
  engine?: VoiceEngine;
  neuralVoice?: string | null;
  allowOnlineVoices?: boolean;
  progress?: number;
} = {}) {
  return {
    narrator: { speak: vi.fn() },
    prefs: { enabled, voiceId, rate, engine, neuralVoice, allowOnlineVoices },
    voices,
    status,
    progress,
    setPrefs: vi.fn(),
  };
}

beforeEach(() => {
  mocked.narrator = makeNarrator();
});

describe("NarrationControls", () => {
  it("binds the toggle, voice list, rate, and test button to the narrator", async () => {
    const user = userEvent.setup();
    const narrator = makeNarrator({ enabled: true });
    mocked.narrator = narrator;
    render(<NarrationControls />);

    const toggle = screen.getByRole("checkbox", { name: "Spoken narration" });
    expect(toggle).toBeChecked();
    expect(toggle).toBeEnabled();

    const select = screen.getByRole("combobox", { name: "Voice" });
    expect(select).toBeEnabled();
    expect(screen.getByRole("option", { name: "Samantha (en-US)" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Daniel (en-GB)" })).toBeInTheDocument();
    await user.selectOptions(select, "daniel");
    expect(narrator.setPrefs).toHaveBeenCalledWith({ voiceId: "daniel" });

    const slider = screen.getByRole("slider", { name: "Speaking rate" });
    expect(slider).toHaveAttribute("min", "0.5");
    expect(slider).toHaveAttribute("max", "2");
    expect(slider).toHaveAttribute("step", "0.1");
    expect(screen.getByText("1.0×")).toBeInTheDocument();
    fireEvent.change(slider, { target: { value: "1.5" } });
    expect(narrator.setPrefs).toHaveBeenCalledWith({ rate: 1.5 });

    await user.click(screen.getByRole("button", { name: "Test voice" }));
    expect(narrator.narrator.speak).toHaveBeenCalledWith(TEST_SENTENCE, TEST_UTTERANCE_ID);
  });

  it("reports the toggle state and sends changes", async () => {
    const user = userEvent.setup();
    const narrator = makeNarrator({ enabled: false });
    mocked.narrator = narrator;
    render(<NarrationControls />);

    const toggle = screen.getByRole("checkbox", { name: "Spoken narration" });
    expect(toggle).not.toBeChecked();
    await user.click(toggle);
    expect(narrator.setPrefs).toHaveBeenCalledWith({ enabled: true });
  });

  it("disables the voice picker while the list is empty", () => {
    mocked.narrator = makeNarrator({ voices: [] });
    render(<NarrationControls />);
    expect(screen.getByRole("combobox", { name: "Voice" })).toBeDisabled();
    expect(screen.getByRole("option", { name: "No voices available" })).toBeInTheDocument();
  });

  it("keeps every control disabled and explains when speech is unsupported", () => {
    mocked.narrator = makeNarrator({ status: "unsupported" });
    render(<NarrationControls />);

    expect(screen.getByText("Your browser has no speech voices, so steps will be shown as text.")).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Spoken narration" })).toBeDisabled();
    expect(screen.getByRole("combobox", { name: "Voice" })).toBeDisabled();
    expect(screen.getByRole("slider", { name: "Speaking rate" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Test voice" })).toBeDisabled();
  });

  it("does not throw when the narrator has no speak function", () => {
    mocked.narrator = { ...makeNarrator({ status: "unsupported" }), narrator: {} };
    expect(() => render(<NarrationControls />)).not.toThrow();
    expect(screen.getByRole("button", { name: "Test voice" })).toBeDisabled();
  });

  it("hides online voices until the learner opts in", () => {
    const online: VoiceOption = {
      id: "edge-aria",
      label: "Microsoft Aria Online (Natural) - English (United States)",
      lang: "en-US",
      local: false,
    };
    mocked.narrator = makeNarrator({ voices: [...VOICES, online] });
    render(<NarrationControls />);

    const consent = screen.getByRole("checkbox", { name: /online natural voices/i });
    expect(consent).not.toBeChecked();
    expect(screen.queryByRole("option", { name: /Aria Online/ })).not.toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Samantha (en-US)" })).toBeInTheDocument();
  });

  it("offers Edge Natural voices and records consent when switched on", async () => {
    const user = userEvent.setup();
    const online: VoiceOption = {
      id: "edge-aria",
      label: "Microsoft Aria Online (Natural) - English (United States)",
      lang: "en-US",
      local: false,
    };
    const narrator = makeNarrator({ voices: [...VOICES, online], allowOnlineVoices: true });
    mocked.narrator = narrator;
    render(<NarrationControls />);

    const consent = screen.getByRole("checkbox", { name: /online natural voices/i });
    expect(consent).toBeChecked();
    expect(screen.getByRole("option", { name: /Aria Online.*· online/ })).toBeInTheDocument();

    await user.click(consent);
    expect(narrator.setPrefs).toHaveBeenCalledWith({ allowOnlineVoices: false });
  });

  it("explains when every installed voice is online and consent is off", () => {
    mocked.narrator = makeNarrator({
      voices: [{ id: "edge-aria", label: "Microsoft Aria Online (Natural)", lang: "en-US", local: false }],
    });
    render(<NarrationControls />);

    expect(screen.getByRole("combobox", { name: "Voice" })).toBeDisabled();
    expect(screen.getByRole("option", { name: "Online voices are switched off" })).toBeInTheDocument();
  });

  it("points Edge users at the online voices when none are installed", () => {
    render(<NarrationControls />);
    expect(screen.getByText(/open PyPath in Microsoft Edge on Windows/)).toBeInTheDocument();
  });
});
