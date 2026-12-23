import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { LearnerProfile } from "../interfaces/learner";
import { createLearner } from "../learner/model";
import { learnerStore } from "../learner/store";
import { getUiState, setModel } from "../store/app-store";
import { SettingsPage } from "./Settings";

const profile: LearnerProfile = {
  name: "Maya",
  dailyMinutes: 30,
  priorExperience: "none",
  interests: [],
  goal: "learn",
  a11y: { fontScale: 1, reducedMotion: false, highContrast: false, screenReaderHints: false },
};

describe("Settings persistence controls", () => {
  beforeEach(async () => {
    localStorage.clear();
    await learnerStore.clear();
    await setModel(createLearner(profile));
  });

  it("revokes the export object URL after the download starts", async () => {
    const revoked: string[] = [];
    const urlApi = URL as unknown as {
      createObjectURL?: (blob: Blob) => string;
      revokeObjectURL?: (url: string) => void;
    };
    const previousCreate = urlApi.createObjectURL;
    const previousRevoke = urlApi.revokeObjectURL;
    const created: Blob[] = [];
    urlApi.createObjectURL = (blob) => {
      created.push(blob);
      return "blob:pypath-export";
    };
    urlApi.revokeObjectURL = (url) => {
      revoked.push(url);
    };
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    try {
      render(<SettingsPage />);
      await userEvent.click(screen.getByRole("button", { name: "Export JSON" }));
      await waitFor(() => expect(revoked).toEqual(["blob:pypath-export"]));
      expect(created).toHaveLength(1);
      expect(created[0]!.size).toBeGreaterThan(0);
      const exported = JSON.parse(await learnerStore.export()) as {
        pypath?: number;
        model?: { profile?: { name?: string } };
      };
      expect(exported.pypath).toBe(1);
      expect(exported.model?.profile?.name).toBe("Maya");
      expect(click).toHaveBeenCalled();
    } finally {
      click.mockRestore();
      if (previousCreate) urlApi.createObjectURL = previousCreate;
      else Reflect.deleteProperty(URL, "createObjectURL");
      if (previousRevoke) urlApi.revokeObjectURL = previousRevoke;
      else Reflect.deleteProperty(URL, "revokeObjectURL");
    }
  });

  it("restores the import backup after a later save of the same import", async () => {
    await setModel(createLearner({ ...profile, name: "Kept" }));
    const imported = await learnerStore.import(JSON.stringify(createLearner({ ...profile, name: "Imported" })));
    await setModel(imported);
    vi.spyOn(window, "confirm").mockReturnValue(true);
    render(<SettingsPage />);
    await userEvent.click(await screen.findByRole("button", { name: "Restore backup" }));
    expect(await screen.findByText("Restored the backup saved on this device.")).toBeTruthy();
    expect(getUiState().model?.profile.name).toBe("Kept");
    expect((await learnerStore.load())?.profile.name).toBe("Kept");
  });

  it("saves a daily-minutes choice on the profile", async () => {
    const user = userEvent.setup();
    render(<SettingsPage />);
    await user.click(screen.getByRole("radio", { name: "45 min" }));
    expect(getUiState().model?.profile.dailyMinutes).toBe(45);
    await user.click(screen.getByRole("radio", { name: "60 min" }));
    expect(getUiState().model?.profile.dailyMinutes).toBe(60);
  });

  it("hides restore when this device has no backup", async () => {
    render(<SettingsPage />);
    expect(screen.queryByRole("button", { name: "Restore backup" })).toBeNull();
  });
});
