import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Binoculars,
  FolderOpen,
  Home,
  Palette,
  Play,
  Plus,
} from "lucide-react";
import type { ScoutCareerSave } from "../../types/scoutCareer";
import {
  formatScoutDate,
  getWindowPhaseLabel,
  SCOUT_RANK_META,
} from "../../engine/ScoutCareerEngine";
import {
  deleteScoutSlotFromIdb,
  getBackupSnapshot,
  loadScoutSavesFromIdb,
  loadScoutSlotByIdFromIdb,
  renameScoutSlotInIdb,
  saveScoutSlotToIdb,
  type ScoutIdbSlotMeta,
} from "../../utils/idb";
import { getGameStorage, reportStorageError } from "../../utils/storage";
import {
  hydrateScheduleForSave,
  stripWorldScheduleForPersist,
} from "../../engine/SharedWorldStore";
import { playSound } from "../../utils/audio";
import { ClubLogo } from "../ClubLogo";
import { ThemeSwitcherModal } from "../ThemeSwitcherModal";
import { ScoutCareerSetup } from "./ScoutCareerSetup";
import { ScoutCareerHub } from "./ScoutCareerHub";
import { ScoutSavesModal } from "./ScoutSavesModal";

const LEGACY_ACTIVE_SAVE_KEY = "legacy_active_scout_career";
const LEGACY_SAVE_SLOTS_KEY = "legacy_scout_career_saves";
const SCOUT_SLOTS_SUMMARY_KEY = "legacy_scout_slots_summary";
const SCOUT_ACTIVE_ID_KEY = "legacy_scout_active_id";
const SCOUT_SESSION_VIEW_KEY = "legacy_scout_session_view";

interface Props {
  onExitToMainMenu: () => void;
}

type ScoutSubScreen = "MENU" | "SETUP" | "LOAD" | "HUB";

export type SaveSlotMeta = ScoutIdbSlotMeta;

const MAX_SCOUT_SLOTS = 24;

// Fast module-level session mirror so tab/screen transitions are instant and resilient even if IDB is restricted
let sessionActiveSave: ScoutCareerSave | null = null;
let sessionSlots: SaveSlotMeta[] = [];
const sessionSlotJsonMirror = new Map<string, string>();

const cloneScoutSave = (src: ScoutCareerSave): ScoutCareerSave => {
  if (typeof structuredClone === "function") {
    try {
      return structuredClone(src);
    } catch {
      // Fallback below
    }
  }
  return JSON.parse(JSON.stringify(src));
};

function buildSlotMeta(save: ScoutCareerSave, existingMeta?: SaveSlotMeta): SaveSlotMeta {
  return {
    id: save.id,
    slotName: save.slotName || existingMeta?.slotName,
    scoutName: save.profile.name,
    rank: SCOUT_RANK_META[save.profile.rank]?.shortLabel || save.profile.rank,
    clubName: save.employment.clubName,
    seasonLabel: save.seasonLabel,
    dateLabel: formatScoutDate(save.currentDate),
    reputation: save.profile.reputation,
    discoveries: Object.keys(save.knowledge || {}).length,
    matchesAttended: save.stats?.matchesAttended || 0,
    updatedAt: Date.now(),
  };
}

function setSessionView(view: ScoutSubScreen | null) {
  try {
    if (typeof window !== "undefined" && window.sessionStorage) {
      if (view) {
        window.sessionStorage.setItem(SCOUT_SESSION_VIEW_KEY, view);
      } else {
        window.sessionStorage.removeItem(SCOUT_SESSION_VIEW_KEY);
      }
    }
  } catch {
    // ignore restricted sessionStorage
  }
}

function getSessionView(): ScoutSubScreen | null {
  try {
    if (typeof window !== "undefined" && window.sessionStorage) {
      const val = window.sessionStorage.getItem(SCOUT_SESSION_VIEW_KEY);
      if (val === "HUB" || val === "MENU" || val === "LOAD" || val === "SETUP") {
        return val;
      }
    }
  } catch {
    // ignore
  }
  return null;
}

function syncLightweightIndex(activeId: string | null, slots: SaveSlotMeta[]) {
  try {
    const storage = getGameStorage();
    if (activeId) {
      storage.setItem(SCOUT_ACTIVE_ID_KEY, activeId);
    } else {
      storage.removeItem(SCOUT_ACTIVE_ID_KEY);
    }
    storage.setItem(SCOUT_SLOTS_SUMMARY_KEY, JSON.stringify(slots));
  } catch {
    // ignore
  }
}

async function persistSaveRecord(save: ScoutCareerSave): Promise<SaveSlotMeta[]> {
  const existingMeta = sessionSlots.find((s) => s.id === save.id);
  const meta = buildSlotMeta(save, existingMeta);
  const slimSave =
    save.playerPoolMode !== "GENERATED_WORLD"
      ? stripWorldScheduleForPersist(save)
      : save;
  const saveJson = JSON.stringify(slimSave);
  sessionActiveSave = save;
  sessionSlotJsonMirror.set(save.id, saveJson);
  sessionSlots = [meta, ...sessionSlots.filter((s) => s.id !== save.id)].slice(0, MAX_SCOUT_SLOTS);
  syncLightweightIndex(save.id, sessionSlots);

  try {
    const idbSlots = await saveScoutSlotToIdb(meta, saveJson, true, MAX_SCOUT_SLOTS);
    sessionSlots = idbSlots;
    syncLightweightIndex(save.id, idbSlots);
    return idbSlots;
  } catch (err: any) {
    reportStorageError(
      `Failed to save Scout career slot to IndexedDB: ${err?.message || "Storage error"}`,
    );
    return sessionSlots;
  }
}

async function migrateLegacyLocalStorageSaves(): Promise<{
  migratedActive: ScoutCareerSave | null;
  migratedSlots: SaveSlotMeta[];
}> {
  const storage = getGameStorage();
  let rawActive = storage.getItem(LEGACY_ACTIVE_SAVE_KEY);
  let rawSlots = storage.getItem(LEGACY_SAVE_SLOTS_KEY);

  // Also inspect IndexedDB careerBackupSnapshot in case localStorage dropped oversized Scout keys
  if (!rawActive && !rawSlots) {
    try {
      const backup = await getBackupSnapshot();
      if (backup?.data) {
        rawActive = backup.data[LEGACY_ACTIVE_SAVE_KEY] || null;
        rawSlots = backup.data[LEGACY_SAVE_SLOTS_KEY] || null;
      }
    } catch {
      // ignore
    }
  }

  let migratedActive: ScoutCareerSave | null = null;
  const legacySaves: ScoutCareerSave[] = [];

  if (rawSlots) {
    try {
      const parsed = JSON.parse(rawSlots);
      if (Array.isArray(parsed)) {
        for (const item of parsed) {
          if (item?.data?.id && item?.data?.profile) {
            legacySaves.push(item.data as ScoutCareerSave);
          }
        }
      }
    } catch {
      // ignore corrupted legacy payload
    }
  }

  if (rawActive) {
    try {
      const parsedActive = JSON.parse(rawActive) as ScoutCareerSave;
      if (parsedActive?.id && parsedActive?.profile) {
        migratedActive = parsedActive;
        if (!legacySaves.some((s) => s.id === parsedActive.id)) {
          legacySaves.unshift(parsedActive);
        }
      }
    } catch {
      // ignore
    }
  }

  let migratedSlots: SaveSlotMeta[] = [];
  if (legacySaves.length > 0) {
    for (let i = legacySaves.length - 1; i >= 0; i--) {
      const candidate = legacySaves[i];
      const isTarget = migratedActive ? candidate.id === migratedActive.id : i === 0;
      const meta = buildSlotMeta(candidate);
      const json = JSON.stringify(candidate);
      sessionSlotJsonMirror.set(candidate.id, json);
      try {
        migratedSlots = await saveScoutSlotToIdb(meta, json, isTarget, MAX_SCOUT_SLOTS);
      } catch {
        migratedSlots = [meta, ...migratedSlots.filter((s) => s.id !== meta.id)];
      }
    }
    if (!migratedActive) migratedActive = legacySaves[0];
    // Free up localStorage quota immediately once migrated cleanly to IndexedDB
    storage.removeItem(LEGACY_ACTIVE_SAVE_KEY);
    storage.removeItem(LEGACY_SAVE_SLOTS_KEY);
  }

  return { migratedActive, migratedSlots };
}

export const ScoutModeWrapper: React.FC<Props> = ({ onExitToMainMenu }) => {
  const [isHydrating, setIsHydrating] = useState<boolean>(() => !sessionActiveSave && sessionSlots.length === 0);
  const [activeSave, setActiveSave] = useState<ScoutCareerSave | null>(() => sessionActiveSave);
  const [slots, setSlots] = useState<SaveSlotMeta[]>(() => sessionSlots);
  const [subScreen, setSubScreen] = useState<ScoutSubScreen>(() => {
    const view = getSessionView();
    if (view === "HUB" && sessionActiveSave) return "HUB";
    if (sessionActiveSave || sessionSlots.length > 0) return "MENU";
    return "SETUP";
  });
  const [showThemeModal, setShowThemeModal] = useState(false);
  const [showSavesModal, setShowSavesModal] = useState(false);
  const [loadingSlotId, setLoadingSlotId] = useState<string | null>(null);
  const [loadNotice, setLoadNotice] = useState<{ text: string; type: "success" | "error" } | null>(null);

  const showLoadNotice = useCallback((text: string, type: "success" | "error" = "success") => {
    setLoadNotice({ text, type });
    window.setTimeout(() => {
      setLoadNotice((prev) => (prev?.text === text ? null : prev));
    }, 3500);
  }, []);

  const latestSaveRef = useRef<ScoutCareerSave | null>(activeSave);
  const flushTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const idleHandleRef = useRef<number | null>(null);
  const dirtySaveRef = useRef<boolean>(false);
  const lastPersistedVersionRef = useRef<string>("");

  useEffect(() => {
    latestSaveRef.current = activeSave;
  }, [activeSave]);

  useEffect(() => {
    if (!isHydrating) {
      setSessionView(subScreen);
    }
  }, [subScreen, isHydrating]);

  // Hydrate full Scout saves + slots directly from IndexedDB on mount (survives page reloads & quota limits)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const idbResult = await loadScoutSavesFromIdb();
        let nextActive: ScoutCareerSave | null = sessionActiveSave;
        let nextSlots: SaveSlotMeta[] = idbResult.slots;

        if (idbResult.activeSaveJson) {
          try {
            const parsedRaw = JSON.parse(idbResult.activeSaveJson) as ScoutCareerSave;
            if (parsedRaw?.id && parsedRaw?.profile) {
              const parsed =
                parsedRaw.playerPoolMode !== "GENERATED_WORLD"
                  ? hydrateScheduleForSave(parsedRaw, parsedRaw.currentDate?.year || 2026)
                  : parsedRaw;
              nextActive = parsed;
              sessionActiveSave = parsed;
              sessionSlotJsonMirror.set(parsed.id, idbResult.activeSaveJson);
            }
          } catch {
            // ignore corrupt JSON
          }
        }

        // Migrate any legacy localStorage saves if IndexedDB has none yet
        if (nextSlots.length === 0) {
          const migrated = await migrateLegacyLocalStorageSaves();
          if (migrated.migratedSlots.length > 0 || migrated.migratedActive) {
            nextSlots = migrated.migratedSlots;
            if (migrated.migratedActive) {
              nextActive = migrated.migratedActive;
              sessionActiveSave = migrated.migratedActive;
            }
          }
        }

        if (nextSlots.length > 0) {
          sessionSlots = nextSlots;
          syncLightweightIndex(nextActive?.id || idbResult.activeId, nextSlots);
        }

        if (cancelled) return;

        if (nextActive) {
          setActiveSave(nextActive);
          latestSaveRef.current = nextActive;
        }
        if (nextSlots.length > 0) {
          setSlots(nextSlots);
        }

        const savedView = getSessionView();
        if (savedView === "HUB" && nextActive) {
          setSubScreen("HUB");
        } else if (savedView === "LOAD" && nextSlots.length > 0) {
          setSubScreen("LOAD");
        } else if (nextActive || nextSlots.length > 0) {
          setSubScreen("MENU");
        } else {
          setSubScreen("SETUP");
        }
      } finally {
        if (!cancelled) {
          setIsHydrating(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const flushPendingSave = useCallback(async (explicitSave?: ScoutCareerSave): Promise<boolean> => {
    if (flushTimerRef.current) {
      clearTimeout(flushTimerRef.current);
      flushTimerRef.current = null;
    }
    const win = typeof window !== "undefined" ? (window as unknown as { cancelIdleCallback?: (id: number) => void }) : null;
    if (idleHandleRef.current !== null && win?.cancelIdleCallback) {
      win.cancelIdleCallback(idleHandleRef.current);
      idleHandleRef.current = null;
    }
    const target = explicitSave || latestSaveRef.current;
    if (!target) return false;
    dirtySaveRef.current = false;
    lastPersistedVersionRef.current = `${target.id}:${target.updatedAt}:${target.slotName || ""}`;
    const updatedSlots = await persistSaveRecord(target);
    setSlots(updatedSlots);
    return true;
  }, []);

  // Ensure pending edits flush cleanly when tab is hidden, closed, or unmounted
  useEffect(() => {
    const handleVisibilityOrHide = () => {
      if (dirtySaveRef.current && latestSaveRef.current) {
        void flushPendingSave(latestSaveRef.current);
      }
    };
    const handleVisibility = () => {
      if (document.visibilityState === "hidden") {
        handleVisibilityOrHide();
      }
    };
    window.addEventListener("pagehide", handleVisibilityOrHide);
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      window.removeEventListener("pagehide", handleVisibilityOrHide);
      document.removeEventListener("visibilitychange", handleVisibility);
      if (flushTimerRef.current) {
        clearTimeout(flushTimerRef.current);
        flushTimerRef.current = null;
      }
      if (dirtySaveRef.current && latestSaveRef.current) {
        void persistSaveRecord(latestSaveRef.current);
      }
    };
  }, [flushPendingSave]);

  const handleSaveUpdate = useCallback((next: ScoutCareerSave) => {
    setActiveSave(next);
    latestSaveRef.current = next;
    sessionActiveSave = next;
    dirtySaveRef.current = true;

    const existingMeta = sessionSlots.find((s) => s.id === next.id);
    const optimisticMeta = buildSlotMeta(next, existingMeta);
    setSlots((prev) => {
      const merged = [optimisticMeta, ...prev.filter((s) => s.id !== next.id)].slice(0, MAX_SCOUT_SLOTS);
      sessionSlots = merged;
      return merged;
    });

    if (flushTimerRef.current) {
      clearTimeout(flushTimerRef.current);
    }
    const win = window as unknown as {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (idleHandleRef.current !== null && win.cancelIdleCallback) {
      win.cancelIdleCallback(idleHandleRef.current);
      idleHandleRef.current = null;
    }

    flushTimerRef.current = setTimeout(() => {
      flushTimerRef.current = null;
      const runPersist = () => {
        idleHandleRef.current = null;
        const target = latestSaveRef.current;
        if (!target) return;
        const versionKey = `${target.id}:${target.updatedAt}:${target.slotName || ""}`;
        if (!dirtySaveRef.current && lastPersistedVersionRef.current === versionKey) {
          return;
        }
        dirtySaveRef.current = false;
        lastPersistedVersionRef.current = versionKey;
        void persistSaveRecord(target).then((updatedSlots) => {
          setSlots(updatedSlots);
        });
      };

      if (win.requestIdleCallback) {
        idleHandleRef.current = win.requestIdleCallback(runPersist, { timeout: 1000 });
      } else {
        runPersist();
      }
    }, 850);
  }, []);

  const handleSaveNewCopy = useCallback(
    async (current: ScoutCareerSave, customName?: string): Promise<boolean> => {
      const copyId = `scout_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const cloned: ScoutCareerSave = {
        ...cloneScoutSave(current),
        id: copyId,
        updatedAt: Date.now(),
        slotName:
          (customName && customName.trim()) ||
          `${current.slotName || current.profile.name} (${current.seasonLabel} Copy)`,
      };
      setActiveSave(cloned);
      latestSaveRef.current = cloned;
      dirtySaveRef.current = false;
      const updatedSlots = await persistSaveRecord(cloned);
      setSlots(updatedSlots);
      showLoadNotice(`Saved separate copy "${cloned.slotName}".`);
      return true;
    },
    [showLoadNotice],
  );

  const handleDuplicateSlot = useCallback(
    async (slot: SaveSlotMeta) => {
      playSound("click");
      try {
        const raw =
          (await loadScoutSlotByIdFromIdb(slot.id, false)) ||
          sessionSlotJsonMirror.get(slot.id) ||
          null;
        if (!raw) {
          showLoadNotice("Could not duplicate this save slot.", "error");
          return;
        }
        const parsed = JSON.parse(raw) as ScoutCareerSave;
        const copyId = `scout_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        const baseName = (slot.slotName || slot.scoutName || parsed.profile.name).replace(
          /\s*\(Copy\)$/i,
          "",
        );
        const duplicated: ScoutCareerSave = {
          ...parsed,
          id: copyId,
          updatedAt: Date.now(),
          slotName: `${baseName} (Copy)`,
        };
        const slimDup =
          duplicated.playerPoolMode !== "GENERATED_WORLD"
            ? stripWorldScheduleForPersist(duplicated)
            : duplicated;
        const json = JSON.stringify(slimDup);
        sessionSlotJsonMirror.set(copyId, json);
        const meta = buildSlotMeta(duplicated);
        const updatedSlots = await saveScoutSlotToIdb(meta, json, false, MAX_SCOUT_SLOTS);
        sessionSlots = updatedSlots;
        setSlots(updatedSlots);
        syncLightweightIndex(activeSave?.id || null, updatedSlots);
        showLoadNotice(`Duplicated "${duplicated.slotName}".`);
      } catch {
        showLoadNotice("Failed to duplicate Scout save slot.", "error");
      }
    },
    [activeSave?.id, showLoadNotice],
  );

  const handleRenameSlot = useCallback(
    async (id: string, newName: string) => {
      const clean = newName.trim();
      if (!clean) return;
      const updatedSlots = await renameScoutSlotInIdb(id, clean);
      sessionSlots = updatedSlots;
      setSlots(updatedSlots);
      if (activeSave && activeSave.id === id) {
        const nextActive = { ...activeSave, slotName: clean, updatedAt: Date.now() };
        setActiveSave(nextActive);
        latestSaveRef.current = nextActive;
        sessionActiveSave = nextActive;
      }
      syncLightweightIndex(activeSave?.id || null, updatedSlots);
      showLoadNotice(`Renamed save to "${clean}".`);
    },
    [activeSave, showLoadNotice],
  );

  const handleLoadSlot = async (slot: SaveSlotMeta) => {
    playSound("click");
    setLoadingSlotId(slot.id);
    try {
      if (dirtySaveRef.current && latestSaveRef.current && latestSaveRef.current.id !== slot.id) {
        await flushPendingSave(latestSaveRef.current);
      }
      let loaded: ScoutCareerSave | null = null;
      const idbRaw = await loadScoutSlotByIdFromIdb(slot.id, true);
      if (idbRaw) {
        loaded = JSON.parse(idbRaw) as ScoutCareerSave;
      } else if (sessionSlotJsonMirror.has(slot.id)) {
        loaded = JSON.parse(sessionSlotJsonMirror.get(slot.id)!) as ScoutCareerSave;
      }
      if (loaded) {
        if (loaded.playerPoolMode !== "GENERATED_WORLD") {
          loaded = hydrateScheduleForSave(loaded, loaded.currentDate?.year || 2026);
        }
        if (!loaded.slotName && slot.slotName) {
          loaded.slotName = slot.slotName;
        }
        sessionActiveSave = loaded;
        setActiveSave(loaded);
        latestSaveRef.current = loaded;
        syncLightweightIndex(loaded.id, slots);
        setShowSavesModal(false);
        setSubScreen("HUB");
      } else {
        showLoadNotice("Could not load save payload for this slot.", "error");
      }
    } finally {
      setLoadingSlotId(null);
    }
  };

  const handleDeleteSlot = async (id: string) => {
    playSound("click");
    sessionSlotJsonMirror.delete(id);
    const res = await deleteScoutSlotFromIdb(id);
    const nextSlots = res.slots.length > 0 ? res.slots : sessionSlots.filter((s) => s.id !== id);
    sessionSlots = nextSlots;
    setSlots(nextSlots);

    if (activeSave?.id === id) {
      let fallback: ScoutCareerSave | null = null;
      if (res.activeSaveJson) {
        try {
          fallback = JSON.parse(res.activeSaveJson) as ScoutCareerSave;
        } catch {
          fallback = null;
        }
      }
      sessionActiveSave = fallback;
      setActiveSave(fallback);
      latestSaveRef.current = fallback;
      syncLightweightIndex(fallback?.id || null, nextSlots);
      if (!fallback && subScreen === "HUB") {
        setShowSavesModal(false);
        setSubScreen(nextSlots.length > 0 ? "LOAD" : "MENU");
      }
    } else {
      syncLightweightIndex(activeSave?.id || null, nextSlots);
    }
    showLoadNotice("Scout save slot removed.");
  };

  const handleExportSlot = async (slot: SaveSlotMeta) => {
    playSound("click");
    try {
      const raw =
        (await loadScoutSlotByIdFromIdb(slot.id, false)) ||
        sessionSlotJsonMirror.get(slot.id) ||
        null;
      if (!raw) {
        showLoadNotice("Could not export this save slot.", "error");
        return;
      }
      const blob = new Blob([raw], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const safeName = (slot.scoutName || "scout").toLowerCase().replace(/[^a-z0-9]+/g, "_");
      a.href = url;
      a.download = `football_legacy_scout_${safeName}_${slot.seasonLabel.replace(/[^a-z0-9]+/gi, "-")}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showLoadNotice(`Exported "${slot.scoutName}" backup.`);
    } catch {
      showLoadNotice("Export failed.", "error");
    }
  };

  const handleImportScoutFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as ScoutCareerSave;
      if (
        !parsed ||
        typeof parsed !== "object" ||
        !parsed.profile ||
        typeof parsed.profile.name !== "string" ||
        !parsed.profile.name.trim() ||
        !parsed.employment ||
        !parsed.currentDate
      ) {
        showLoadNotice("Invalid Scout Career backup file.", "error");
        return;
      }
      const baseLabel = (parsed.slotName || parsed.profile.name).replace(/\s*\(Imported\)$/i, "");
      const imported: ScoutCareerSave = {
        ...parsed,
        id: `scout_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        slotName: `${baseLabel} (Imported)`,
        updatedAt: Date.now(),
      };
      const updatedSlots = await persistSaveRecord(imported);
      setSlots(updatedSlots);
      setActiveSave(imported);
      latestSaveRef.current = imported;
      playSound("contract_sign");
      showLoadNotice(`Imported "${imported.slotName}" successfully.`);
    } catch {
      showLoadNotice("Could not parse the selected JSON file.", "error");
    }
  };

  const handleExitFromScoutToMainMenu = useCallback(() => {
    if (latestSaveRef.current) {
      void flushPendingSave(latestSaveRef.current);
    }
    setSessionView(null);
    onExitToMainMenu();
  }, [flushPendingSave, onExitToMainMenu]);

  if (isHydrating) {
    return (
      <div className="scout-theme-shell w-full h-full flex items-center justify-center p-6">
        <div className="border border-[var(--border-color)] bg-[var(--bg-secondary)] px-6 py-5 text-center space-y-2 max-w-sm w-full">
          <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--accent-primary)]">
            Scout Career Archives
          </div>
          <div className="text-sm font-semibold text-[var(--text-primary)]">
            Loading saved careers...
          </div>
        </div>
      </div>
    );
  }

  if (subScreen === "SETUP") {
    return (
      <ScoutCareerSetup
        onBack={() => {
          if (activeSave || slots.length > 0) {
            setSubScreen("MENU");
          } else {
            handleExitFromScoutToMainMenu();
          }
        }}
        onExitToMainMenu={handleExitFromScoutToMainMenu}
        onStartCareer={(save) => {
          setActiveSave(save);
          latestSaveRef.current = save;
          void flushPendingSave(save);
          setSubScreen("HUB");
        }}
      />
    );
  }

  if (subScreen === "HUB" && activeSave) {
    return (
      <>
        <ScoutCareerHub
          key={activeSave.id}
          save={activeSave}
          onUpdateSave={handleSaveUpdate}
          onManualSave={() => flushPendingSave(latestSaveRef.current || activeSave)}
          onSaveNewSlot={() => handleSaveNewCopy(latestSaveRef.current || activeSave)}
          onOpenLoadScreen={() => {
            if (latestSaveRef.current) {
              void flushPendingSave(latestSaveRef.current);
            }
            setShowSavesModal(true);
          }}
          onExitToMenu={() => {
            if (latestSaveRef.current) {
              void flushPendingSave(latestSaveRef.current);
            }
            setSubScreen("MENU");
          }}
          onExitToMainMenu={handleExitFromScoutToMainMenu}
        />

        {showSavesModal && (
          <ScoutSavesModal
            variant="modal"
            slots={slots}
            activeSave={activeSave}
            maxSlots={MAX_SCOUT_SLOTS}
            loadingSlotId={loadingSlotId}
            notice={loadNotice}
            onDismissNotice={() => setLoadNotice(null)}
            onClose={() => setShowSavesModal(false)}
            onManualSave={() => flushPendingSave(latestSaveRef.current || activeSave)}
            onSaveNewCopy={(customName) =>
              handleSaveNewCopy(latestSaveRef.current || activeSave, customName)
            }
            onDuplicateSlot={handleDuplicateSlot}
            onRenameSlot={handleRenameSlot}
            onLoadSlot={handleLoadSlot}
            onDeleteSlot={handleDeleteSlot}
            onExportSlot={handleExportSlot}
            onImportFile={handleImportScoutFile}
          />
        )}
      </>
    );
  }

  if (subScreen === "LOAD") {
    return (
      <ScoutSavesModal
        variant="page"
        slots={slots}
        activeSave={activeSave}
        maxSlots={MAX_SCOUT_SLOTS}
        loadingSlotId={loadingSlotId}
        notice={loadNotice}
        onDismissNotice={() => setLoadNotice(null)}
        onClose={() => {
          playSound("click");
          setSubScreen("HUB");
        }}
        onManualSave={
          activeSave ? () => flushPendingSave(latestSaveRef.current || activeSave) : undefined
        }
        onSaveNewCopy={
          activeSave
            ? (customName) => handleSaveNewCopy(latestSaveRef.current || activeSave, customName)
            : undefined
        }
        onDuplicateSlot={handleDuplicateSlot}
        onRenameSlot={handleRenameSlot}
        onLoadSlot={handleLoadSlot}
        onDeleteSlot={handleDeleteSlot}
        onExportSlot={handleExportSlot}
        onImportFile={handleImportScoutFile}
        onStartNewCareer={() => {
          playSound("click");
          setSubScreen("SETUP");
        }}
        onBackToScoutMenu={() => {
          playSound("click");
          setSubScreen("MENU");
        }}
        onBackToMainMenu={() => {
          playSound("click");
          handleExitFromScoutToMainMenu();
        }}
      />
    );
  }

  // MENU SCREEN
  return (
    <div className="scout-theme-shell w-full h-full overflow-y-auto flex items-center justify-center p-4 sm:p-8">
      <div className="scout-surface w-full max-w-4xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6 sm:p-10">
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border-color)] pb-6">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.24em] text-[var(--accent-primary)]">
              Football Legacy · Recruitment Simulation
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mt-1">
              Scout Career
            </h1>
            <p className="text-sm text-[var(--text-secondary)] mt-2 max-w-2xl leading-relaxed">
              Rise from an independent talent spotter to Head of Recruitment. Attend live fixtures across global leagues, build multi-stage player dossiers through authentic fog-of-war, fulfill club recruitment briefs, and lead an entire scouting department.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                playSound("click");
                setShowThemeModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold uppercase tracking-wider border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] whitespace-nowrap cursor-pointer"
              title="Switch Visual Theme"
            >
              <Palette className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
              Themes
            </button>
            <button
              type="button"
              onClick={() => {
                playSound("click");
                handleExitFromScoutToMainMenu();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold uppercase tracking-wider border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] whitespace-nowrap cursor-pointer"
            >
              <Home className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
              Main Menu
            </button>
          </div>
        </div>

        {/* Active Save Resume Card */}
        {activeSave && (
          <div className="mt-6 p-5 border border-[var(--accent-primary)]/60 bg-[var(--bg-primary)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              {activeSave.employment.clubName ? (
                <ClubLogo
                  clubName={activeSave.employment.clubName}
                  className="w-12 h-12 object-contain shrink-0"
                />
              ) : (
                <div className="w-12 h-12 border border-[var(--border-color)] bg-[var(--bg-secondary)] flex items-center justify-center shrink-0">
                  <Binoculars className="w-6 h-6 text-[var(--accent-primary)]" />
                </div>
              )}
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--accent-primary)]">
                  Active Career · {activeSave.seasonLabel}
                </div>
                <div className="text-lg font-bold truncate">{activeSave.profile.name}</div>
                <div className="text-xs text-[var(--text-secondary)]">
                  {SCOUT_RANK_META[activeSave.profile.rank].label} ·{" "}
                  {activeSave.employment.clubName || "Independent Scout"} ·{" "}
                  {formatScoutDate(activeSave.currentDate)}
                </div>
                <div className="text-[11px] font-mono tabular-nums text-[var(--text-secondary)] mt-1">
                  REP {activeSave.profile.reputation} · ACC {activeSave.profile.accuracyScore}% ·{" "}
                  {Object.keys(activeSave.knowledge).length} Dossiers ·{" "}
                  {getWindowPhaseLabel(activeSave.windowPhase)}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                playSound("click");
                setSubScreen("HUB");
              }}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 text-xs font-bold uppercase tracking-widest bg-[var(--accent-primary)] text-[var(--accent-foreground)] hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              Continue Career
            </button>
          </div>
        )}

        {/* Primary Menu Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
          <button
            type="button"
            onClick={() => {
              playSound("click");
              setSubScreen("SETUP");
            }}
            className="p-5 border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] text-left transition-colors group cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold uppercase tracking-wider">
                New Scout Career
              </span>
              <Plus className="w-4 h-4 text-[var(--accent-primary)]" />
            </div>
            <p className="text-xs text-[var(--text-secondary)] mt-1.5 leading-relaxed">
              Configure your scout background, starting situation, specialisation, initial scouting region, and professional profile in a 6-stage career setup.
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              playSound("click");
              setSubScreen("LOAD");
            }}
            className="p-5 border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] text-left transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold uppercase tracking-wider">
                Load Saved Career ({slots.length})
              </span>
              <FolderOpen className="w-4 h-4 text-[var(--accent-primary)]" />
            </div>
            <p className="text-xs text-[var(--text-secondary)] mt-1.5 leading-relaxed">
              Resume any saved Scout Career slot with full dossiers, watchlists, transfer window history, and department staff.
            </p>
          </button>
        </div>

        {/* Core Pillars Footer */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-[var(--border-color)] text-xs">
          <div>
            <div className="font-bold">Live Match Scouting</div>
            <div className="text-[var(--text-secondary)] mt-0.5">
              Attend real domestic, cup, continental, international & youth matches.
            </div>
          </div>
          <div>
            <div className="font-bold">Authentic Fog-of-War</div>
            <div className="text-[var(--text-secondary)] mt-0.5">
              Knowledge grows across 4 observation stages—never instant attribute leaks.
            </div>
          </div>
          <div>
            <div className="font-bold">Dynamic Club Briefs</div>
            <div className="text-[var(--text-secondary)] mt-0.5">
              Real squad gaps drive club assignments, shortlists & transfer windows.
            </div>
          </div>
          <div>
            <div className="font-bold">Department Leadership</div>
            <div className="text-[var(--text-secondary)] mt-0.5">
              Hire staff scouts, assign regions, manage budgets & chair meetings.
            </div>
          </div>
        </div>
      </div>

      <ThemeSwitcherModal
        isOpen={showThemeModal}
        onClose={() => setShowThemeModal(false)}
      />
    </div>
  );
};
