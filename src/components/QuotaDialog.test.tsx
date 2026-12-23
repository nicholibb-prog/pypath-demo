import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { LearnerProfile } from "../interfaces/learner";
import { createLearner } from "../learner/model";
import { learnerStore } from "../learner/store";
import { parseImportPayload } from "../learner/storage-record";
import { getUiState, setModel } from "../store/app-store";
import { QuotaDialog } from "./QuotaDialog";
import { SettingsPage } from "../pages/Settings";

function readBlob(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsText(blob);
  });
}

const profile: LearnerProfile = {
  name: "Maya",
  dailyMinutes: 30,
  priorExperience: "none",
  interests: [],
  goal: "learn",
  a11y: { fontScale: 1, reducedMotion: false, highContrast: false, screenReaderHints: false },
};

describe("quota dialog", () => {
  beforeEach(async () => {
    localStorage.clear();
    await learnerStore.clear();
    await setModel(null);
  });

  it("stays closed when progress can be saved", async () => {
    await setModel(createLearner(profile));
    render(<QuotaDialog />);
    expect(screen.queryByRole("dialog", { name: "Storage is full" })).toBeNull();
  });

  it("offers a local export when storage refuses the write", async () => {
    const spy = vi.spyOn(learnerStore, "save").mockRejectedValue(
      new Error("Storage is full. Export your progress, then free some space."),
    );
    const blobs: Blob[] = [];
    const urlApi = URL as unknown as {
      createObjectURL?: (blob: Blob) => string;
      revokeObjectURL?: (url: string) => void;
    };
    const previousCreate = urlApi.createObjectURL;
    const previousRevoke = urlApi.revokeObjectURL;
    urlApi.createObjectURL = (blob) => {
      blobs.push(blob);
      return "blob:quota-export";
    };
    urlApi.revokeObjectURL = () => {};
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    try {
      await setModel(createLearner(profile));
      expect(getUiState().quotaError).toMatch(/Storage is full/);
      render(<QuotaDialog />);
      const dialog = screen.getByRole("dialog", { name: "Storage is full" });
      expect(dialog).toHaveTextContent(/does not upload/i);
      await userEvent.click(screen.getByRole("button", { name: "Export progress" }));
      await waitFor(() => expect(blobs).toHaveLength(1));
      const exported = parseImportPayload(await readBlob(blobs[0]!));
      expect(exported.profile.name).toBe("Maya");
      expect(screen.getByRole("status")).toHaveTextContent(/Nothing was uploaded/i);
      await userEvent.click(screen.getByRole("button", { name: "Close" }));
      expect(screen.queryByRole("dialog", { name: "Storage is full" })).toBeNull();
      expect(getUiState().quotaError).toMatch(/Storage is full/);
    } finally {
      spy.mockRestore();
      click.mockRestore();
      if (previousCreate) urlApi.createObjectURL = previousCreate;
      else Reflect.deleteProperty(URL, "createObjectURL");
      if (previousRevoke) urlApi.revokeObjectURL = previousRevoke;
      else Reflect.deleteProperty(URL, "revokeObjectURL");
    }
  });

  it("keeps an export action beside the Settings message", async () => {
    const spy = vi.spyOn(learnerStore, "save").mockRejectedValue(
      new Error("Storage is full. Export your progress, then free some space."),
    );
    try {
      await setModel(createLearner(profile));
      render(<SettingsPage />);
      expect(screen.getByRole("alert")).toHaveTextContent(/Storage is full/);
      expect(screen.getByRole("button", { name: "Export progress" })).toBeInTheDocument();
    } finally {
      spy.mockRestore();
    }
  });
});
