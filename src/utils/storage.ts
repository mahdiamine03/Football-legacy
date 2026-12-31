import {
  setFileHandle,
  getFileHandle,
  setBackupSnapshot,
  getBackupSnapshot,
  clearBackupSnapshot,
  clearAllScoutSavesFromIdb,
  clearAllAgentSavesFromIdb,
  clearAllJourneySavesFromIdb,
  clearAllSharedWorldsFromIdb,
} from "./idb";

export type SaveSyncStatus =
  | "synced"
  | "saving"
  | "permission_needed"
  | "disconnected"
  | "error";

export interface SaveStatusState {
  mode: "browser" | "local_file";
  status: SaveSyncStatus;
  lastSavedAt: number | null;
  fileName: string | null;
  errorMessage?: string;
}

let activeFileHandle: any = null;
let lastWrittenJsonPayload = "";
let isWritingToDisk = false;
let pendingWriteAfterCurrent = false;

export const CAREER_KEYS = [
  "legacy_profile_name",
  "legacy_profile_nickname",
  "legacy_profile_number",
  "legacy_profile_nation",
  "legacy_profile_position",
  "legacy_global_profile",
  "legacy_manager_name",
  "legacy_setup_complete",
  "legacy_active_game_state",
  "legacy_active_player",
  "legacy_active_player_info",
  "legacy_active_what_if_msg",
  "legacy_active_what_if_scenario",
  "legacy_journey_player_name",
  "legacy_journey_active_player",
  "legacy_journey_state",
  "legacy_journey_phase",
  "legacy_journey_latest_season_result",
  "legacy_journey_hub_tab",
  "legacy_journey_prep_points",
  "legacy_journey_completed_actions",
  "legacy_journey_current_scenario",
  "legacy_active_agent_career",
  "legacy_active_scout_career",
  "legacy_scout_career_saves",
  "legacy_career_slots",
  "legacy_career_slots_meta",
  "legacy_active_slot_id",
  "legacy_journey_slot_id",
  "legacy_hall_of_fame",
  "legacy_draft_player_name",
  "legacy_draft_current_step",
  "legacy_drafted_stats",
  "legacy_draft_history",
  "sound_enabled",
  "fast_sim",
  "hard_mode",
  "career_loyalty_mode",
  "currency",
  "app_currency",
  "app_theme",
  "quiz_user_profile",
  "save_mode",
  "legacy_tutorials_seen",
];

// In-Memory fallback store to ensure zero crash on quota limits or storage restrictions
const memoryStore = new Map<string, string>();

// Pre-populate memory store safely
try {
  if (typeof window !== "undefined" && window.localStorage) {
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (key) {
        const val = window.localStorage.getItem(key);
        if (val !== null) {
          memoryStore.set(key, val);
        }
      }
    }
  }
} catch (e) {
  console.warn(
    "Direct localStorage access is restricted or unavailable; memory storage activated.",
    e,
  );
}

function safeGetItem(key: string): string | null {
  if (memoryStore.has(key)) {
    return memoryStore.get(key) ?? null;
  }
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      const val = window.localStorage.getItem(key);
      if (val !== null) {
        memoryStore.set(key, val);
      }
      return val;
    }
  } catch {
    // Ignore error and fallback to memory store
  }
  return null;
}

let pendingStorageError: string | null = null;

export function reportStorageError(message: string): void {
  pendingStorageError = message;
  console.warn("[Storage]", message);
  try {
    updateSaveStatus({
      status: "error",
      errorMessage: message,
    });
  } catch {
    // status listeners not yet initialized during module boot
  }
}

export function clearStorageError(): void {
  if (!pendingStorageError) return;
  pendingStorageError = null;
  try {
    updateSaveStatus({
      status: saveStatusState.mode === "local_file" && !activeFileHandle ? "disconnected" : "synced",
      errorMessage: undefined,
    });
  } catch {
    // ignore
  }
}

function safeWriteLocalStorage(key: string, value: string): void {
  if (memoryStore.get(key) === value) return;
  memoryStore.set(key, value);
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem(key, value);
    }
  } catch (e: any) {
    if (
      e &&
      (e.name === "QuotaExceededError" ||
        e.code === 22 ||
        e.number === -2147024882)
    ) {
      const freed = pruneQuotaStorage();
      if (freed) {
        try {
          window.localStorage.setItem(key, value);
          return;
        } catch (retryErr: any) {
          reportStorageError(
            `Browser storage quota exceeded while saving "${key}" (${Math.round(value.length / 1024)} KB). Your progress is kept in memory for this session — export a backup or delete old saves.`,
          );
          console.warn("Quota retry failed:", key, retryErr?.message || retryErr);
          return;
        }
      }
      reportStorageError(
        `Browser storage quota full while saving "${key}" (${Math.round(value.length / 1024)} KB). Export a backup or clear unused saves to avoid losing progress.`,
      );
      return;
    }
    reportStorageError(
      `Failed to save "${key}" to browser storage: ${e?.message || "Unknown error"}`,
    );
  }
}

// Save status subscription management
let saveStatusState: SaveStatusState = {
  mode:
    (safeGetItem("save_mode") as "browser" | "local_file") === "local_file"
      ? "local_file"
      : "browser",
  status:
    (safeGetItem("save_mode") as "browser" | "local_file") === "local_file"
      ? "disconnected"
      : "synced",
  lastSavedAt: Date.now(),
  fileName: null,
};

const statusListeners = new Set<(state: SaveStatusState) => void>();

let lastStatusBroadcastAt = 0;

function updateSaveStatus(partial: Partial<SaveStatusState>) {
  const nextState: SaveStatusState = {
    ...saveStatusState,
    ...partial,
  };
  const structuralChange =
    nextState.mode !== saveStatusState.mode ||
    nextState.status !== saveStatusState.status ||
    nextState.fileName !== saveStatusState.fileName ||
    nextState.errorMessage !== saveStatusState.errorMessage;
  const now = Date.now();
  saveStatusState = nextState;
  if (!structuralChange && now - lastStatusBroadcastAt < 2500) {
    return;
  }
  lastStatusBroadcastAt = now;
  statusListeners.forEach((listener) => {
    try {
      listener(saveStatusState);
    } catch {}
  });
}

export const getSaveStatus = (): SaveStatusState => saveStatusState;

export const subscribeSaveStatus = (
  listener: (state: SaveStatusState) => void,
): (() => void) => {
  statusListeners.add(listener);
  listener(saveStatusState);
  return () => {
    statusListeners.delete(listener);
  };
};

export const collectExportSnapshot = (): Record<string, string> => {
  const exportData: Record<string, string> = {};
  CAREER_KEYS.forEach((key) => {
    const val = safeGetItem(key);
    if (val !== null) {
      exportData[key] = val;
    }
  });
  return exportData;
};

export const applyImportedSnapshot = (
  parsed: Record<string, any>,
): boolean => {
  if (!parsed || typeof parsed !== "object") return false;
  let hasCareerData = false;

  CAREER_KEYS.forEach((key) => {
    if (parsed[key] !== undefined && parsed[key] !== null) {
      const strVal =
        typeof parsed[key] === "string"
          ? parsed[key]
          : JSON.stringify(parsed[key]);
      safeWriteLocalStorage(key, strVal);
      hasCareerData = true;
    }
  });

  if (hasCareerData) {
    // Ensure setup is marked complete if career data exists
    if (!safeGetItem("legacy_setup_complete")) {
      safeWriteLocalStorage("legacy_setup_complete", "true");
    }
    void setBackupSnapshot(collectExportSnapshot());
  }

  return hasCareerData;
};

export const setActiveFileHandle = async (handle: any) => {
  activeFileHandle = handle;
  await setFileHandle(handle);

  if (handle) {
    safeWriteLocalStorage("save_mode", "local_file");
    updateSaveStatus({
      mode: "local_file",
      status: "synced",
      fileName: handle.name || "football_legacy_save.json",
      lastSavedAt: Date.now(),
      errorMessage: undefined,
    });
    // Immediately write current state to the newly selected file while user gesture is active
    await syncToFile(true);
  } else {
    updateSaveStatus({
      mode:
        safeGetItem("save_mode") === "local_file" ? "local_file" : "browser",
      status:
        safeGetItem("save_mode") === "local_file" ? "disconnected" : "synced",
      fileName: null,
      errorMessage: undefined,
    });
  }
};

export const getActiveFileHandle = () => activeFileHandle;

/**
 * Restores the persisted FileSystemFileHandle on startup and automatically recovers
 * career data from the linked local JSON file (or IndexedDB snapshot) if browser cache was cleared.
 */
export const initFileHandle = async (
  onRestoredFromBackup?: () => void,
): Promise<boolean> => {
  let restoredAnyData = false;
  const currentMode =
    safeGetItem("save_mode") === "local_file" ? "local_file" : "browser";

  // 1. Check if browser localStorage was cleared or is missing active career data
  const hasLocalSetup = Boolean(safeGetItem("legacy_setup_complete"));
  const hasLocalSlots = Boolean(safeGetItem("legacy_career_slots"));
  const hasLocalPlayer = Boolean(
    safeGetItem("legacy_active_player") ||
      safeGetItem("legacy_journey_active_player"),
  );
  const isBrowserCacheEmpty =
    !hasLocalSetup && !hasLocalSlots && !hasLocalPlayer;

  // 2. Restore FileSystemFileHandle from IndexedDB if available
  try {
    const handle = await getFileHandle();
    if (handle) {
      activeFileHandle = handle;
      const fileName = handle.name || "football_legacy_save.json";

      let readWritePerm: string = "granted";
      let readPerm: string = "granted";
      if (typeof handle.queryPermission === "function") {
        try {
          readWritePerm = await handle.queryPermission({ mode: "readwrite" });
          readPerm = await handle.queryPermission({ mode: "read" });
        } catch {
          readWritePerm = "prompt";
          readPerm = "prompt";
        }
      }

      // If browser cache is empty and we have read access to the local file, auto-restore from disk!
      if (
        isBrowserCacheEmpty &&
        (readPerm === "granted" || readWritePerm === "granted")
      ) {
        try {
          const file = await handle.getFile();
          const text = await file.text();
          if (text && text.trim().startsWith("{")) {
            const parsed = JSON.parse(text);
            if (applyImportedSnapshot(parsed)) {
              lastWrittenJsonPayload = JSON.stringify(
                collectExportSnapshot(),
                null,
                2,
              );
              restoredAnyData = true;
            }
          }
        } catch (readErr) {
          console.warn("Could not auto-read linked local save file:", readErr);
        }
      }

      updateSaveStatus({
        mode: "local_file",
        status: readWritePerm === "granted" ? "synced" : "permission_needed",
        fileName,
        lastSavedAt: Date.now(),
      });
    } else if (currentMode === "local_file") {
      updateSaveStatus({
        mode: "local_file",
        status: "disconnected",
        fileName: null,
      });
    } else {
      updateSaveStatus({
        mode: "browser",
        status: "synced",
        fileName: null,
        lastSavedAt: Date.now(),
      });
    }
  } catch (e) {
    console.warn("Failed to restore file handle from IndexedDB:", e);
  }

  // 3. Fallback: If browser cache is still empty, check IndexedDB snapshot mirror
  if (isBrowserCacheEmpty && !restoredAnyData) {
    try {
      const idbBackup = await getBackupSnapshot();
      if (idbBackup && idbBackup.data) {
        if (applyImportedSnapshot(idbBackup.data)) {
          restoredAnyData = true;
        }
      }
    } catch (e) {
      console.warn("Failed to restore from IndexedDB backup snapshot:", e);
    }
  } else {
    // Keep IndexedDB mirror warm with current state
    void setBackupSnapshot(collectExportSnapshot());
  }

  if (restoredAnyData && onRestoredFromBackup) {
    onRestoredFromBackup();
  }

  return restoredAnyData;
};

/**
 * Must be called inside a user gesture (click). Verifies or requests readwrite permission
 * on the active local file handle, restores data if local storage was empty, and syncs immediately.
 */
export const verifyFilePermission = async (
  onRestoredFromBackup?: () => void,
): Promise<boolean> => {
  if (!activeFileHandle) return false;
  try {
    let status = "granted";
    if (typeof activeFileHandle.queryPermission === "function") {
      status = await activeFileHandle.queryPermission({ mode: "readwrite" });
      if (
        status !== "granted" &&
        typeof activeFileHandle.requestPermission === "function"
      ) {
        status = await activeFileHandle.requestPermission({
          mode: "readwrite",
        });
      }
    }

    if (status === "granted") {
      // Check if browser storage was wiped before permission was granted; if so, read from the file first!
      const hasLocalSlots = Boolean(safeGetItem("legacy_career_slots"));
      const hasLocalPlayer = Boolean(
        safeGetItem("legacy_active_player") ||
          safeGetItem("legacy_journey_active_player"),
      );
      if (!hasLocalSlots && !hasLocalPlayer) {
        try {
          const file = await activeFileHandle.getFile();
          const text = await file.text();
          if (text && text.trim().startsWith("{")) {
            const parsed = JSON.parse(text);
            if (applyImportedSnapshot(parsed) && onRestoredFromBackup) {
              onRestoredFromBackup();
            }
          }
        } catch {}
      }

      updateSaveStatus({
        mode: "local_file",
        status: "synced",
        fileName: activeFileHandle.name || "football_legacy_save.json",
        errorMessage: undefined,
      });
      await syncToFile(true);
      return true;
    } else {
      updateSaveStatus({
        mode: "local_file",
        status: "permission_needed",
        fileName: activeFileHandle.name || "football_legacy_save.json",
      });
      return false;
    }
  } catch (e) {
    console.warn("File permission verification failed", e);
    return false;
  }
};

/**
 * Interactive one-click action for the header Save Status button:
 * - If a file handle exists but needs permission, requests permission and syncs.
 * - If in local_file mode with no handle (or if user wants to link a file), prompts showSaveFilePicker.
 * - Otherwise flushes all current data to localStorage, IndexedDB, and the active file immediately.
 */
export const reconnectOrSaveNow = async (
  promptIfNoHandle = false,
  onRestoredFromBackup?: () => void,
): Promise<boolean> => {
  const snapshot = collectExportSnapshot();
  await setBackupSnapshot(snapshot);

  if (activeFileHandle) {
    const ok = await verifyFilePermission(onRestoredFromBackup);
    if (ok) {
      await syncToFile(true);
      return true;
    }
    return false;
  }

  if (
    (safeGetItem("save_mode") === "local_file" || promptIfNoHandle) &&
    typeof window !== "undefined" &&
    "showSaveFilePicker" in window
  ) {
    try {
      const handle = await (window as any).showSaveFilePicker({
        suggestedName: `football_legacy_save.json`,
        types: [
          {
            description: "JSON Save File",
            accept: { "application/json": [".json"] },
          },
        ],
      });
      await setActiveFileHandle(handle);
      return true;
    } catch {
      return false;
    }
  }

  updateSaveStatus({
    mode: "browser",
    status: "synced",
    lastSavedAt: Date.now(),
  });
  return true;
};

// Emergency cleanup helper if quota is hit
function pruneQuotaStorage(): boolean {
  try {
    if (typeof window === "undefined" || !window.localStorage) return false;

    const disposableKeys = [
      "legacy_draft_history",
      "legacy_draft_current_step",
      "legacy_drafted_stats",
      "legacy_journey_current_scenario",
      "legacy_active_scout_career",
      "legacy_scout_career_saves",
    ];

    let freed = false;
    for (const k of disposableKeys) {
      if (window.localStorage.getItem(k) !== null) {
        window.localStorage.removeItem(k);
        freed = true;
      }
    }

    const hof = window.localStorage.getItem("legacy_hall_of_fame");
    if (hof && hof.length > 50000) {
      try {
        const parsed = JSON.parse(hof);
        if (Array.isArray(parsed) && parsed.length > 25) {
          const trimmed = JSON.stringify(parsed.slice(0, 25));
          window.localStorage.setItem("legacy_hall_of_fame", trimmed);
          memoryStore.set("legacy_hall_of_fame", trimmed);
          freed = true;
        }
      } catch {}
    }

    return freed;
  } catch {
    return false;
  }
}

let writeTimeout: any = null;

export const syncToFile = async (forceWrite = false): Promise<boolean> => {
  const snapshot = collectExportSnapshot();
  // Always mirror snapshot to IndexedDB for crash-proof local resilience
  void setBackupSnapshot(snapshot);

  const isLocalFileMode = safeGetItem("save_mode") === "local_file";
  if (!isLocalFileMode) {
    if (pendingStorageError) {
      updateSaveStatus({
        mode: "browser",
        status: "error",
        lastSavedAt: Date.now(),
        fileName: null,
        errorMessage: pendingStorageError,
      });
      return false;
    }
    updateSaveStatus({
      mode: "browser",
      status: "synced",
      lastSavedAt: Date.now(),
      fileName: null,
      errorMessage: undefined,
    });
    return true;
  }

  if (!activeFileHandle) {
    updateSaveStatus({
      mode: "local_file",
      status: "disconnected",
      fileName: null,
    });
    return false;
  }

  const serialized = JSON.stringify(snapshot, null, 2);
  if (!forceWrite && serialized === lastWrittenJsonPayload) {
    // Nothing changed on disk; skip redundant file write!
    return true;
  }

  if (isWritingToDisk) {
    pendingWriteAfterCurrent = true;
    return false;
  }

  try {
    // IMPORTANT: Never call requestPermission() inside background timers (causes browser focus issues/rejections).
    // Only queryPermission() here; requestPermission() is handled by user gesture in verifyFilePermission().
    if (typeof activeFileHandle.queryPermission === "function") {
      const perm = await activeFileHandle.queryPermission({
        mode: "readwrite",
      });
      if (perm !== "granted") {
        updateSaveStatus({
          mode: "local_file",
          status: "permission_needed",
          fileName: activeFileHandle.name || "football_legacy_save.json",
        });
        return false;
      }
    }

    isWritingToDisk = true;
    updateSaveStatus({
      mode: "local_file",
      status: "saving",
      fileName: activeFileHandle.name || "football_legacy_save.json",
    });

    const writable = await activeFileHandle.createWritable();
    await writable.write(serialized);
    await writable.close();

    lastWrittenJsonPayload = serialized;
    isWritingToDisk = false;

    updateSaveStatus({
      mode: "local_file",
      status: "synced",
      lastSavedAt: Date.now(),
      fileName: activeFileHandle.name || "football_legacy_save.json",
      errorMessage: undefined,
    });

    if (pendingWriteAfterCurrent) {
      pendingWriteAfterCurrent = false;
      void syncToFile(false);
    }
    return true;
  } catch (e: any) {
    isWritingToDisk = false;
    console.warn("Auto-save to file skipped or permission pending", e);
    updateSaveStatus({
      mode: "local_file",
      status: "permission_needed",
      fileName: activeFileHandle?.name || "football_legacy_save.json",
      errorMessage: e?.message || "Permission required",
    });
    return false;
  }
};

let idleSyncHandle: number | null = null;

const cancelPendingSync = () => {
  if (writeTimeout) {
    clearTimeout(writeTimeout);
    writeTimeout = null;
  }
  if (idleSyncHandle !== null && typeof window !== "undefined" && "cancelIdleCallback" in window) {
    (window as any).cancelIdleCallback(idleSyncHandle);
    idleSyncHandle = null;
  }
};

const triggerSync = () => {
  cancelPendingSync();
  writeTimeout = setTimeout(() => {
    writeTimeout = null;
    if (typeof window !== "undefined" && "requestIdleCallback" in window) {
      idleSyncHandle = (window as any).requestIdleCallback(
        () => {
          idleSyncHandle = null;
          void syncToFile(false);
        },
        { timeout: 2000 }
      );
    } else {
      void syncToFile(false);
    }
  }, 1200);
};

// Flush pending writes when switching tabs or minimizing browser
if (typeof window !== "undefined") {
  window.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      cancelPendingSync();
      void syncToFile(false);
    }
  });
  window.addEventListener("pagehide", () => {
    cancelPendingSync();
    void syncToFile(false);
  });
}

export interface SafeStorageEngine {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
  clear: () => void;
  key?: (index: number) => string | null;
  length?: number;
}

export const safeGameStorage: SafeStorageEngine = {
  getItem: (key: string): string | null => {
    return safeGetItem(key);
  },

  setItem: (key: string, value: string): void => {
    const existing = memoryStore.get(key);
    safeWriteLocalStorage(key, value);

    if (key === "save_mode") {
      updateSaveStatus({
        mode: value === "local_file" ? "local_file" : "browser",
      });
    }

    // Only schedule disk/IDB sync if the value actually changed
    if (existing !== value) {
      triggerSync();
    }
  },

  removeItem: (key: string): void => {
    const existed = memoryStore.has(key);
    memoryStore.delete(key);
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        window.localStorage.removeItem(key);
      }
    } catch (e) {
      console.warn(`LocalStorage removeItem error on key "${key}"`, e);
    }
    if (existed) {
      triggerSync();
    }
  },

  clear: (): void => {
    memoryStore.clear();
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        window.localStorage.clear();
      }
    } catch (e) {
      console.warn("LocalStorage clear error", e);
    }
    triggerSync();
  },
};

export const getGameStorage = (): SafeStorageEngine => {
  return safeGameStorage;
};

const PRESERVED_SETTINGS_KEYS = new Set([
  "sound_enabled",
  "sound_volume",
  "sound_pack",
  "fast_sim",
  "hard_mode",
  "career_loyalty_mode",
  "currency",
  "app_currency",
  "app_theme",
  "legacy_tutorial_narration_prefs",
]);

const EXTRA_GAME_DATA_KEYS = [
  "legacy_journey_slot_id",
  "legacy_wall",
  "legacy_fallback",
  "legacy_goat_score",
  "legacy_different_clubs_champions",
  "legacy_ucl_distinct_clubs",
  "legacy_sim_tester_open",
  "legacy_sim_tester_state_v1",
  "legacy_universe",
  "legacy_intro_shown",
  "football_legacy_quiz_profile_v1",
  "football_legacy_quiz_seen_fingerprints_v2",
  "football_legacy_quiz_user_profile",
  "football_legacy_scout",
  "legacy_scout_active_id",
  "legacy_scout_slots_summary",
  "legacy_scout_last_screen",
  "save_mode",
];

const storageResetListeners = new Set<() => void>();

export const registerStorageResetListener = (listener: () => void): (() => void) => {
  storageResetListeners.add(listener);
  return () => {
    storageResetListeners.delete(listener);
  };
};

/**
 * Permanently wipes all careers, save slots, Museum/Hall of Fame records,
 * Agent/Scout/Quiz progress, and IndexedDB backup snapshots.
 */
export const resetAllGameData = async (options?: {
  preserveSettings?: boolean;
}): Promise<void> => {
  const preserveSettings = options?.preserveSettings !== false;

  cancelPendingSync();
  activeFileHandle = null;
  lastWrittenJsonPayload = "";
  isWritingToDisk = false;
  pendingWriteAfterCurrent = false;

  storageResetListeners.forEach((cb) => {
    try {
      cb();
    } catch {
      // Ignore reset listener errors
    }
  });

  const keysToDelete = new Set<string>([...CAREER_KEYS, ...EXTRA_GAME_DATA_KEYS]);

  for (const k of memoryStore.keys()) {
    keysToDelete.add(k);
  }

  try {
    if (typeof window !== "undefined" && window.localStorage) {
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i);
        if (k) keysToDelete.add(k);
      }
    }
  } catch {
    // Ignore storage enumeration restriction
  }

  keysToDelete.forEach((key) => {
    if (preserveSettings && PRESERVED_SETTINGS_KEYS.has(key)) {
      return;
    }
    const isGameKey =
      key.startsWith("legacy_") ||
      key.startsWith("football_legacy_") ||
      key === "quiz_user_profile" ||
      key === "save_mode" ||
      CAREER_KEYS.includes(key) ||
      EXTRA_GAME_DATA_KEYS.includes(key);

    if (!preserveSettings || isGameKey) {
      memoryStore.delete(key);
      try {
        if (typeof window !== "undefined" && window.localStorage) {
          window.localStorage.removeItem(key);
        }
      } catch {
        // Ignore individual removal errors
      }
    }
  });

  pendingStorageError = null;
  updateSaveStatus({
    mode: "browser",
    status: "synced",
    fileName: null,
    lastSavedAt: Date.now(),
    errorMessage: undefined,
  });

  await Promise.allSettled([
    setFileHandle(null),
    clearBackupSnapshot(),
    clearAllScoutSavesFromIdb(),
    clearAllAgentSavesFromIdb(),
    clearAllJourneySavesFromIdb(),
    clearAllSharedWorldsFromIdb(),
  ]);
};


