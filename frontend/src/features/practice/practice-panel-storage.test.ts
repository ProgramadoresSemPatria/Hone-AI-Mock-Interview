import { describe, expect, it } from "vitest";

import {
  getStoredPracticePanelCollapsed,
  PRACTICE_PANEL_COLLAPSED_KEY,
  setStoredPracticePanelCollapsed,
} from "./practice-panel-storage";

function memoryStorage() {
  const map = new Map<string, string>();
  return {
    map,
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => void map.set(key, value),
  };
}

const failing = {
  getItem: () => {
    throw new DOMException("blocked", "SecurityError");
  },
  setItem: () => {
    throw new DOMException("quota", "QuotaExceededError");
  },
};

describe("practice panel storage", () => {
  it("starts expanded when nothing is stored", () => {
    expect(getStoredPracticePanelCollapsed(memoryStorage())).toBe(false);
  });

  it("round-trips the collapsed choice", () => {
    const storage = memoryStorage();
    setStoredPracticePanelCollapsed(true, storage);
    expect(storage.map.get(PRACTICE_PANEL_COLLAPSED_KEY)).toBe("1");
    expect(getStoredPracticePanelCollapsed(storage)).toBe(true);

    setStoredPracticePanelCollapsed(false, storage);
    expect(getStoredPracticePanelCollapsed(storage)).toBe(false);
  });

  it("ignores unknown values", () => {
    const storage = memoryStorage();
    storage.map.set(PRACTICE_PANEL_COLLAPSED_KEY, "true");
    expect(getStoredPracticePanelCollapsed(storage)).toBe(false);
  });

  it("falls back to expanded without storage or when it throws", () => {
    expect(getStoredPracticePanelCollapsed(null)).toBe(false);
    expect(getStoredPracticePanelCollapsed(failing)).toBe(false);
    expect(() => setStoredPracticePanelCollapsed(true, failing)).not.toThrow();
    expect(() => setStoredPracticePanelCollapsed(true, null)).not.toThrow();
  });
});
