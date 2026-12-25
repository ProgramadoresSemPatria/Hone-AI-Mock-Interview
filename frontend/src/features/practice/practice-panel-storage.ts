/**
 * Whether the practice panel is collapsed into its rail on desktop. Stored
 * per browser so the choice survives reloads; any storage error (private
 * mode, quota, blocked storage) falls back to the expanded panel.
 */

export const PRACTICE_PANEL_COLLAPSED_KEY = "hone:practice-panel-collapsed";

type PanelStorage = Pick<Storage, "getItem" | "setItem">;

function defaultStorage(): PanelStorage | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function getStoredPracticePanelCollapsed(
  storage: PanelStorage | null = defaultStorage(),
): boolean {
  try {
    return storage?.getItem(PRACTICE_PANEL_COLLAPSED_KEY) === "1";
  } catch {
    return false;
  }
}

export function setStoredPracticePanelCollapsed(
  collapsed: boolean,
  storage: PanelStorage | null = defaultStorage(),
): void {
  try {
    storage?.setItem(PRACTICE_PANEL_COLLAPSED_KEY, collapsed ? "1" : "0");
  } catch {
    // Not remembered this time; the panel still toggles.
  }
}
