import { getGameStorage } from "./storage";

export type UiFontScale = "compact" | "default" | "large";

export interface UiPreferences {
  reducedMotion: boolean;
  compactTables: boolean;
  fontScale: UiFontScale;
  autoPauseEvents: boolean;
}

const REDUCED_MOTION_KEY = "ui_reduced_motion";
const COMPACT_TABLES_KEY = "ui_compact_tables";
const FONT_SCALE_KEY = "ui_font_scale";
const AUTO_PAUSE_KEY = "auto_pause_events";

export function getUiPreferences(): UiPreferences {
  const s = getGameStorage();
  const scaleRaw = s.getItem(FONT_SCALE_KEY);
  const fontScale: UiFontScale =
    scaleRaw === "compact" || scaleRaw === "large" ? scaleRaw : "default";
  return {
    reducedMotion: s.getItem(REDUCED_MOTION_KEY) === "true",
    compactTables: s.getItem(COMPACT_TABLES_KEY) === "true",
    fontScale,
    autoPauseEvents: s.getItem(AUTO_PAUSE_KEY) !== "false",
  };
}

export function applyUiPreferences(prefs: UiPreferences): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (prefs.reducedMotion) {
    root.setAttribute("data-reduced-motion", "true");
  } else {
    root.removeAttribute("data-reduced-motion");
  }

  if (prefs.compactTables) {
    root.setAttribute("data-compact-tables", "true");
  } else {
    root.removeAttribute("data-compact-tables");
  }

  if (prefs.fontScale !== "default") {
    root.setAttribute("data-ui-scale", prefs.fontScale);
  } else {
    root.removeAttribute("data-ui-scale");
  }
}

export function saveUiPreferences(partial: Partial<UiPreferences>): UiPreferences {
  const current = getUiPreferences();
  const next: UiPreferences = { ...current, ...partial };
  const s = getGameStorage();
  s.setItem(REDUCED_MOTION_KEY, String(next.reducedMotion));
  s.setItem(COMPACT_TABLES_KEY, String(next.compactTables));
  s.setItem(FONT_SCALE_KEY, next.fontScale);
  s.setItem(AUTO_PAUSE_KEY, String(next.autoPauseEvents));
  applyUiPreferences(next);
  return next;
}

export function applyStoredUiPreferences(): void {
  applyUiPreferences(getUiPreferences());
}
