import { pyodideWarmBytes, runtimeDownloadFraction } from "./pyodide-progress";

describe("runtimeDownloadFraction", () => {
  it("stays inside the download phase", () => {
    expect(runtimeDownloadFraction(0, pyodideWarmBytes())).toBeCloseTo(0.05);
    expect(runtimeDownloadFraction(pyodideWarmBytes() / 2, pyodideWarmBytes())).toBeCloseTo(0.375);
    expect(runtimeDownloadFraction(pyodideWarmBytes(), pyodideWarmBytes())).toBeCloseTo(0.7);
    expect(runtimeDownloadFraction(pyodideWarmBytes() * 2, pyodideWarmBytes())).toBe(0.7);
  });

  it("uses a small placeholder when the total is unknown", () => {
    expect(runtimeDownloadFraction(0, 0)).toBe(0.08);
  });
});
