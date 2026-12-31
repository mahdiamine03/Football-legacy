import { CustomPlayer, JourneyState } from "../types";
import { getGameStorage, registerStorageResetListener } from "./storage";
import { calculateOvr } from "./ovrSystem";
import {
  saveJourneySlotToIdb,
  saveAllJourneySlotsToIdb,
  loadJourneySavesFromIdb,
  deleteJourneySlotFromIdb,
} from "./idb";

export interface SaveSlotSummary {
  playerName: string;
  position: string;
  nation: string;
  currentClub: string;
  currentYear: number;
  age: number;
  ovr: number;
  trophiesCount: number;
  ballonDorCount: number;
  totalGoals: number;
  avatar?: any;
  shirtNumber?: string;
  archetype?: string;
}

export interface CareerSaveSlot {
  id: string;
  slotName: string;
  createdAt: number;
  updatedAt: number;
  player: CustomPlayer;
  playerInfo: any;
  journeyState?: JourneyState | null;
  journeyPhase?: string;
  gameState: string;
  latestSeasonResult?: any;
  whatIfMsg?: string;
  whatIfScenario?: any;
  summary: SaveSlotSummary;
  /** Approx payload bytes when known */
  payloadBytes?: number;
  /** True only when a slot has not yet hydrated from IndexedDB */
  _isMetaOnly?: boolean;
}

export interface CareerSaveSlotMeta {
  id: string;
  slotName: string;
  createdAt: number;
  updatedAt: number;
  journeyPhase?: string;
  gameState: string;
  summary: SaveSlotSummary;
  payloadBytes?: number;
}

export const MAX_JOURNEY_SLOTS = 24;

const LEGACY_STORAGE_KEY = "legacy_career_slots";
const META_STORAGE_KEY = "legacy_career_slots_meta";
const ACTIVE_SLOT_KEY = "legacy_active_slot_id";

const fullSlotsMap = new Map<string, CareerSaveSlot>();
let cachedMetaRaw: string | null = null;
let cachedSlotsView: CareerSaveSlot[] | null = null;
let idbHydrated = false;
let idbHydratePromise: Promise<CareerSaveSlot[]> | null = null;

const cloneDeep = <T,>(obj: T): T => {
  if (typeof structuredClone === "function") {
    try {
      return structuredClone(obj);
    } catch {
      // Fallback below
    }
  }
  return JSON.parse(JSON.stringify(obj));
};

const writeIfChanged = (
  storage: ReturnType<typeof getGameStorage>,
  key: string,
  val: string,
) => {
  if (storage.getItem(key) !== val) {
    storage.setItem(key, val);
  }
};

const toSlotMeta = (slot: CareerSaveSlot): CareerSaveSlotMeta => ({
  id: slot.id,
  slotName: slot.slotName,
  createdAt: slot.createdAt,
  updatedAt: slot.updatedAt,
  journeyPhase: slot.journeyPhase,
  gameState: slot.gameState,
  summary: slot.summary,
  payloadBytes: slot.payloadBytes,
});

const buildMetaPlaceholderSlot = (meta: CareerSaveSlotMeta): CareerSaveSlot => ({
  id: meta.id,
  slotName: meta.slotName,
  createdAt: meta.createdAt,
  updatedAt: meta.updatedAt,
  journeyPhase: meta.journeyPhase,
  gameState: meta.gameState || "CAREER_JOURNEY",
  summary: meta.summary,
  payloadBytes: meta.payloadBytes,
  player: {
    name: meta.summary.playerName,
    position: meta.summary.position,
    nation: meta.summary.nation,
    ovr: meta.summary.ovr,
    shirtNumber: meta.summary.shirtNumber,
    archetype: meta.summary.archetype,
    avatar: meta.summary.avatar,
  } as unknown as CustomPlayer,
  playerInfo: {},
  journeyState: null,
  _isMetaOnly: true,
});

const persistSlimMeta = (
  storage: ReturnType<typeof getGameStorage>,
  slots: CareerSaveSlot[],
) => {
  const metas = slots.map(toSlotMeta);
  const serializedMeta = JSON.stringify(metas);
  cachedMetaRaw = serializedMeta;
  cachedSlotsView = slots;
  writeIfChanged(storage, META_STORAGE_KEY, serializedMeta);
};

export const resetSaveSlotsMemoryCache = (): void => {
  fullSlotsMap.clear();
  cachedMetaRaw = null;
  cachedSlotsView = null;
  idbHydrated = false;
  idbHydratePromise = null;
};

registerStorageResetListener(resetSaveSlotsMemoryCache);

export const generateSlotSummary = (
  player: CustomPlayer,
  journeyState?: JourneyState | null,
  playerInfo?: any,
): SaveSlotSummary => {
  const years = journeyState?.careerSeasons || [];
  const trophiesCount = years.reduce(
    (acc, s) => acc + (s.trophies ? s.trophies.length : 0),
    0,
  );
  const ballonDorCount = years.reduce(
    (acc, s) => acc + (s.individualAwards?.includes("Ballon d'Or") ? 1 : 0),
    0,
  );
  const totalGoals = years.reduce((acc, s) => acc + (s.goals || 0), 0);

  const currentYear =
    journeyState?.year || playerInfo?.startYear || new Date().getFullYear();
  const age =
    journeyState?.age ||
    (player as any).age ||
    (player.startAge ? player.startAge : 18);
  const currentClub =
    journeyState?.club?.name || (player as any).club || "Free Agent";
  const ovr =
    player.ovr ||
    (player.attributes
      ? calculateOvr(player.attributes, player.position || "ST")
      : 75);

  return {
    playerName: player.name || playerInfo?.name || "Unknown Player",
    position: player.position || playerInfo?.position || "ST",
    nation: player.nation || playerInfo?.nation || "Unknown",
    currentClub,
    currentYear,
    age,
    ovr,
    trophiesCount,
    ballonDorCount,
    totalGoals,
    avatar: playerInfo?.avatar || player.avatar,
    shirtNumber: playerInfo?.shirtNumber || player.shirtNumber || "10",
    archetype: playerInfo?.archetype || player.archetype || "Balanced",
  };
};

export const getSlotApproxSizeKb = (slot: CareerSaveSlot): number => {
  if (typeof slot.payloadBytes === "number" && slot.payloadBytes > 0) {
    return Math.max(1, Math.round(slot.payloadBytes / 1024));
  }
  if (slot._isMetaOnly) return 0;
  try {
    return Math.max(1, Math.round(JSON.stringify(slot).length / 1024));
  } catch {
    return 0;
  }
};

export const getAllSaveSlots = (): CareerSaveSlot[] => {
  const storage = getGameStorage();
  const metaRaw = storage.getItem(META_STORAGE_KEY);

  // Fast path: unchanged metadata and view already cached
  if (metaRaw && metaRaw === cachedMetaRaw && cachedSlotsView) {
    return cachedSlotsView;
  }

  // Legacy migration path: move monolithic localStorage array to IDB + slim metadata index
  const legacyRaw = storage.getItem(LEGACY_STORAGE_KEY);
  if (legacyRaw) {
    try {
      const legacySlots: CareerSaveSlot[] = JSON.parse(legacyRaw);
      if (Array.isArray(legacySlots) && legacySlots.length > 0) {
        const normalized: CareerSaveSlot[] = [];
        const idbEntries: Array<{ id: string; json: string }> = [];

        for (const rawSlot of legacySlots) {
          if (!rawSlot || !rawSlot.id || !rawSlot.player) continue;
          const summary =
            rawSlot.summary ||
            generateSlotSummary(
              rawSlot.player,
              rawSlot.journeyState,
              rawSlot.playerInfo,
            );
          const cleanSlot: CareerSaveSlot = {
            ...rawSlot,
            summary,
            _isMetaOnly: false,
          };
          const json = JSON.stringify(cleanSlot);
          cleanSlot.payloadBytes = json.length;
          fullSlotsMap.set(cleanSlot.id, cleanSlot);
          normalized.push(cleanSlot);
          idbEntries.push({ id: cleanSlot.id, json });
        }

        persistSlimMeta(storage, normalized);
        const activeId = storage.getItem(ACTIVE_SLOT_KEY) || normalized[0]?.id || null;
        void saveAllJourneySlotsToIdb(idbEntries, activeId).then((ok) => {
          if (ok) {
            storage.removeItem(LEGACY_STORAGE_KEY);
          }
        });
        return normalized;
      } else {
        storage.removeItem(LEGACY_STORAGE_KEY);
      }
    } catch (e) {
      console.error("Failed to parse legacy save slots during migration", e);
    }
  }

  let slots: CareerSaveSlot[] = [];

  if (metaRaw) {
    try {
      const metas: CareerSaveSlotMeta[] = JSON.parse(metaRaw);
      if (Array.isArray(metas)) {
        slots = metas.map((m) => {
          const full = fullSlotsMap.get(m.id);
          if (full && !full._isMetaOnly) {
            return full;
          }
          return buildMetaPlaceholderSlot(m);
        });
        cachedMetaRaw = metaRaw;
        cachedSlotsView = slots;
      }
    } catch (e) {
      console.error("Failed to parse career slot metadata index", e);
      slots = [];
    }
  } else if (fullSlotsMap.size > 0) {
    slots = Array.from(fullSlotsMap.values());
    persistSlimMeta(storage, slots);
    return slots;
  } else {
    cachedMetaRaw = null;
    cachedSlotsView = null;
  }

  // First-run single-save migration: If no slots exist yet, migrate active legacy single-save keys into Slot 1
  if (slots.length === 0 && !metaRaw) {
    const activePlayerRaw =
      storage.getItem("legacy_journey_active_player") ||
      storage.getItem("legacy_active_player");
    const activeStateRaw = storage.getItem("legacy_journey_state");
    const activeInfoRaw = storage.getItem("legacy_active_player_info");

    if (activePlayerRaw) {
      try {
        const player: CustomPlayer = JSON.parse(activePlayerRaw);
        const journeyState: JourneyState | null = activeStateRaw
          ? JSON.parse(activeStateRaw)
          : null;
        const playerInfo = activeInfoRaw ? JSON.parse(activeInfoRaw) : {};
        const latestResRaw = storage.getItem("legacy_journey_latest_season_result");

        const migratedSlot: CareerSaveSlot = {
          id: "slot_1",
          slotName: `${player.name} (${player.position || "ST"})`,
          createdAt: Date.now(),
          updatedAt: Date.now(),
          player,
          playerInfo,
          journeyState,
          journeyPhase: storage.getItem("legacy_journey_phase") || "PRE_SEASON_HUB",
          gameState: storage.getItem("legacy_active_game_state") || "CAREER_JOURNEY",
          latestSeasonResult: latestResRaw ? JSON.parse(latestResRaw) : null,
          summary: generateSlotSummary(player, journeyState, playerInfo),
          _isMetaOnly: false,
        };
        const slotJson = JSON.stringify(migratedSlot);
        migratedSlot.payloadBytes = slotJson.length;
        fullSlotsMap.set(migratedSlot.id, migratedSlot);
        slots.push(migratedSlot);
        persistSlimMeta(storage, slots);
        writeIfChanged(storage, ACTIVE_SLOT_KEY, "slot_1");
        void saveJourneySlotToIdb("slot_1", slotJson, "slot_1");
      } catch (e) {
        console.error("Failed to migrate legacy single save", e);
      }
    }
  }

  return slots;
};

/**
 * Hydrate full CareerSaveSlot objects from IndexedDB into the in-memory cache.
 * Safe to invoke multiple times; deduplicates concurrent reads.
 */
export const hydrateJourneySlotsFromIdb = async (
  force = false,
): Promise<CareerSaveSlot[]> => {
  if (idbHydrated && !force) {
    return getAllSaveSlots();
  }
  if (idbHydratePromise && !force) {
    return idbHydratePromise;
  }

  idbHydratePromise = (async () => {
    try {
      // Ensure any pending localStorage migration triggers first
      const currentList = getAllSaveSlots();
      const { activeId, slotsById } = await loadJourneySavesFromIdb();
      const storage = getGameStorage();
      let hydratedAny = false;

      for (const [id, rawJson] of Object.entries(slotsById)) {
        try {
          const parsed = JSON.parse(rawJson) as CareerSaveSlot;
          if (parsed && parsed.id && parsed.player) {
            parsed.payloadBytes = rawJson.length;
            parsed._isMetaOnly = false;
            if (!parsed.summary) {
              parsed.summary = generateSlotSummary(
                parsed.player,
                parsed.journeyState,
                parsed.playerInfo,
              );
            }
            fullSlotsMap.set(id, parsed);
            hydratedAny = true;
          }
        } catch (err) {
          console.warn(`Corrupted Journey IDB slot ${id}:`, err);
        }
      }

      if (hydratedAny || currentList.length > 0) {
        // Merge metadata ordering with IDB records (IDB records without meta also restored!)
        const ordered: CareerSaveSlot[] = [];
        const seen = new Set<string>();
        for (const existing of currentList) {
          const full = fullSlotsMap.get(existing.id);
          if (full) {
            ordered.push(full);
            seen.add(existing.id);
          } else if (!existing._isMetaOnly) {
            fullSlotsMap.set(existing.id, existing);
            ordered.push(existing);
            seen.add(existing.id);
          } else {
            ordered.push(existing);
            seen.add(existing.id);
          }
        }
        for (const [id, full] of fullSlotsMap.entries()) {
          if (!seen.has(id)) {
            ordered.push(full);
          }
        }
        ordered.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
        persistSlimMeta(storage, ordered);

        if (activeId && !storage.getItem(ACTIVE_SLOT_KEY)) {
          writeIfChanged(storage, ACTIVE_SLOT_KEY, activeId);
        }
      }

      idbHydrated = true;
      return getAllSaveSlots();
    } catch (e) {
      console.warn("hydrateJourneySlotsFromIdb failed:", e);
      return getAllSaveSlots();
    } finally {
      idbHydratePromise = null;
    }
  })();

  return idbHydratePromise;
};

export const ensureFullSlot = async (
  slotId: string,
): Promise<CareerSaveSlot | null> => {
  const cached = fullSlotsMap.get(slotId);
  if (cached && !cached._isMetaOnly) {
    return cached;
  }
  await hydrateJourneySlotsFromIdb(true);
  const afterHydrate = fullSlotsMap.get(slotId);
  if (afterHydrate && !afterHydrate._isMetaOnly) {
    return afterHydrate;
  }
  return getAllSaveSlots().find((s) => s.id === slotId) || null;
};

export const getActiveSlotId = (): string | null => {
  return getGameStorage().getItem(ACTIVE_SLOT_KEY);
};

export const createNewSlotId = (): string => {
  return `slot_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
};

export const saveToSlot = (
  slotId: string,
  data: {
    player: CustomPlayer;
    playerInfo?: any;
    journeyState?: JourneyState | null;
    journeyPhase?: string;
    gameState?: string;
    latestSeasonResult?: any;
    whatIfMsg?: string;
    whatIfScenario?: any;
    slotName?: string;
  },
  preSerialized?: {
    playerJson?: string;
    journeyStateJson?: string;
    latestSeasonResultJson?: string;
  },
): CareerSaveSlot => {
  const storage = getGameStorage();
  const existingSlots = getAllSaveSlots().slice();
  const existingIdx = existingSlots.findIndex((s) => s.id === slotId);
  const existingFull = fullSlotsMap.get(slotId) || existingSlots[existingIdx];

  const defaultSlotName =
    data.slotName ||
    `${data.player.name} (${data.player.position || "ST"})`;

  const summary = generateSlotSummary(
    data.player,
    data.journeyState,
    data.playerInfo,
  );

  let updatedSlot: CareerSaveSlot;

  if (existingIdx >= 0 && existingFull) {
    updatedSlot = {
      ...existingFull,
      updatedAt: Date.now(),
      player: data.player,
      playerInfo: data.playerInfo ?? existingFull.playerInfo,
      journeyState:
        data.journeyState !== undefined
          ? data.journeyState
          : existingFull.journeyState,
      journeyPhase: data.journeyPhase ?? existingFull.journeyPhase,
      gameState: data.gameState ?? existingFull.gameState,
      latestSeasonResult:
        data.latestSeasonResult !== undefined
          ? data.latestSeasonResult
          : existingFull.latestSeasonResult,
      whatIfMsg: data.whatIfMsg ?? existingFull.whatIfMsg,
      whatIfScenario: data.whatIfScenario ?? existingFull.whatIfScenario,
      slotName: data.slotName || existingFull.slotName,
      summary,
      _isMetaOnly: false,
    };
    existingSlots[existingIdx] = updatedSlot;
  } else {
    updatedSlot = {
      id: slotId,
      slotName: defaultSlotName,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      player: data.player,
      playerInfo: data.playerInfo || {},
      journeyState: data.journeyState || null,
      journeyPhase: data.journeyPhase || "PRE_SEASON_HUB",
      gameState: data.gameState || "CAREER_JOURNEY",
      latestSeasonResult: data.latestSeasonResult || null,
      whatIfMsg: data.whatIfMsg || "",
      whatIfScenario: data.whatIfScenario || null,
      summary,
      _isMetaOnly: false,
    };
    existingSlots.unshift(updatedSlot);
    if (existingSlots.length > MAX_JOURNEY_SLOTS) {
      const evicted = existingSlots.slice(MAX_JOURNEY_SLOTS);
      existingSlots.length = MAX_JOURNEY_SLOTS;
      for (const drop of evicted) {
        fullSlotsMap.delete(drop.id);
        void deleteJourneySlotFromIdb(drop.id, slotId);
      }
    }
  }

  const slotJson = JSON.stringify(updatedSlot);
  updatedSlot.payloadBytes = slotJson.length;
  fullSlotsMap.set(slotId, updatedSlot);

  persistSlimMeta(storage, existingSlots);
  writeIfChanged(storage, ACTIVE_SLOT_KEY, slotId);
  void saveJourneySlotToIdb(slotId, slotJson, slotId);

  // Sync active runtime keys for seamless legacy compatibility
  writeIfChanged(storage, "legacy_journey_slot_id", slotId);
  writeIfChanged(storage, "legacy_journey_player_name", data.player.name);
  writeIfChanged(
    storage,
    "legacy_journey_active_player",
    preSerialized?.playerJson ?? JSON.stringify(data.player),
  );
  if (data.journeyState) {
    writeIfChanged(
      storage,
      "legacy_journey_state",
      preSerialized?.journeyStateJson ?? JSON.stringify(data.journeyState),
    );
  } else if (data.journeyState === null) {
    storage.removeItem("legacy_journey_state");
  }
  if (data.journeyPhase) {
    writeIfChanged(storage, "legacy_journey_phase", data.journeyPhase);
  }
  if (data.gameState) {
    writeIfChanged(storage, "legacy_active_game_state", data.gameState);
  }
  if (data.playerInfo) {
    writeIfChanged(
      storage,
      "legacy_active_player_info",
      JSON.stringify(data.playerInfo),
    );
  }
  if (data.whatIfMsg !== undefined) {
    if (data.whatIfMsg)
      writeIfChanged(storage, "legacy_active_what_if_msg", data.whatIfMsg);
    else storage.removeItem("legacy_active_what_if_msg");
  }
  if (data.whatIfScenario !== undefined) {
    if (data.whatIfScenario)
      writeIfChanged(
        storage,
        "legacy_active_what_if_scenario",
        JSON.stringify(data.whatIfScenario),
      );
    else storage.removeItem("legacy_active_what_if_scenario");
  }
  if (data.latestSeasonResult !== undefined) {
    if (data.latestSeasonResult)
      writeIfChanged(
        storage,
        "legacy_journey_latest_season_result",
        preSerialized?.latestSeasonResultJson ??
          JSON.stringify(data.latestSeasonResult),
      );
    else storage.removeItem("legacy_journey_latest_season_result");
  }

  return updatedSlot;
};

export const applyLoadedSlotToStorage = (slot: CareerSaveSlot): void => {
  const storage = getGameStorage();
  storage.setItem(ACTIVE_SLOT_KEY, slot.id);

  // Sync active keys & explicitly remove absent keys to prevent cross-slot bleed
  storage.setItem("legacy_journey_slot_id", slot.id);
  storage.setItem("legacy_journey_player_name", slot.player.name);
  const playerJson = JSON.stringify(slot.player);
  storage.setItem("legacy_journey_active_player", playerJson);
  storage.setItem("legacy_active_player", playerJson);

  if (slot.journeyState) {
    storage.setItem("legacy_journey_state", JSON.stringify(slot.journeyState));
  } else {
    storage.removeItem("legacy_journey_state");
  }

  if (slot.journeyPhase) {
    storage.setItem("legacy_journey_phase", slot.journeyPhase);
  } else {
    storage.removeItem("legacy_journey_phase");
  }

  // Clear transient volatile journey keys so previous slot actions/tabs don't bleed in
  storage.removeItem("legacy_journey_hub_tab");
  storage.removeItem("legacy_journey_prep_points");
  storage.removeItem("legacy_journey_completed_actions");
  storage.removeItem("legacy_journey_current_scenario");

  if (slot.gameState) {
    storage.setItem("legacy_active_game_state", slot.gameState);
  } else {
    storage.setItem("legacy_active_game_state", "CAREER_JOURNEY");
  }

  if (slot.playerInfo) {
    storage.setItem("legacy_active_player_info", JSON.stringify(slot.playerInfo));
  } else {
    storage.removeItem("legacy_active_player_info");
  }

  if (slot.latestSeasonResult) {
    storage.setItem(
      "legacy_journey_latest_season_result",
      JSON.stringify(slot.latestSeasonResult),
    );
  } else {
    storage.removeItem("legacy_journey_latest_season_result");
  }

  if (slot.whatIfMsg) {
    storage.setItem("legacy_active_what_if_msg", slot.whatIfMsg);
  } else {
    storage.removeItem("legacy_active_what_if_msg");
  }

  if (slot.whatIfScenario) {
    storage.setItem(
      "legacy_active_what_if_scenario",
      JSON.stringify(slot.whatIfScenario),
    );
  } else {
    storage.removeItem("legacy_active_what_if_scenario");
  }
};

export const loadFromSlot = (slotId: string): CareerSaveSlot | null => {
  const full = fullSlotsMap.get(slotId);
  const slot =
    full && !full._isMetaOnly
      ? full
      : getAllSaveSlots().find((s) => s.id === slotId);
  if (!slot || slot._isMetaOnly) return null;

  applyLoadedSlotToStorage(slot);
  return slot;
};

export const loadFromSlotAsync = async (
  slotId: string,
): Promise<CareerSaveSlot | null> => {
  const slot = await ensureFullSlot(slotId);
  if (!slot) return null;
  applyLoadedSlotToStorage(slot);
  return slot;
};

export const deleteSlot = (slotId: string): void => {
  const storage = getGameStorage();
  fullSlotsMap.delete(slotId);
  const slots = getAllSaveSlots().filter((s) => s.id !== slotId);
  persistSlimMeta(storage, slots);

  const wasActive = storage.getItem(ACTIVE_SLOT_KEY) === slotId;
  let nextActiveId = storage.getItem(ACTIVE_SLOT_KEY);

  if (wasActive) {
    storage.removeItem(ACTIVE_SLOT_KEY);
    if (slots.length > 0) {
      nextActiveId = slots[0].id;
      const loaded = loadFromSlot(nextActiveId);
      if (!loaded) {
        storage.setItem(ACTIVE_SLOT_KEY, nextActiveId);
      }
    } else {
      nextActiveId = null;
      storage.removeItem("legacy_journey_slot_id");
      storage.removeItem("legacy_journey_player_name");
      storage.removeItem("legacy_journey_active_player");
      storage.removeItem("legacy_journey_state");
      storage.removeItem("legacy_journey_phase");
      storage.removeItem("legacy_journey_hub_tab");
      storage.removeItem("legacy_journey_prep_points");
      storage.removeItem("legacy_journey_completed_actions");
      storage.removeItem("legacy_journey_current_scenario");
      storage.removeItem("legacy_journey_latest_season_result");
      storage.removeItem("legacy_active_player");
      storage.removeItem("legacy_active_player_info");
      storage.removeItem("legacy_active_game_state");
      storage.removeItem("legacy_active_what_if_msg");
      storage.removeItem("legacy_active_what_if_scenario");
    }
  }

  void deleteJourneySlotFromIdb(slotId, nextActiveId);
};

export const renameSlot = (slotId: string, newName: string): void => {
  const cleanName = newName.trim();
  if (!cleanName) return;

  const storage = getGameStorage();
  const slots = getAllSaveSlots().slice();
  const idx = slots.findIndex((s) => s.id === slotId);
  if (idx < 0) return;

  const full = fullSlotsMap.get(slotId) || slots[idx];
  const updated: CareerSaveSlot = {
    ...full,
    slotName: cleanName,
    updatedAt: Date.now(),
  };

  if (!updated._isMetaOnly) {
    fullSlotsMap.set(slotId, updated);
    const json = JSON.stringify(updated);
    updated.payloadBytes = json.length;
    void saveJourneySlotToIdb(slotId, json, storage.getItem(ACTIVE_SLOT_KEY));
  } else {
    void ensureFullSlot(slotId).then((hydrated) => {
      if (hydrated && !hydrated._isMetaOnly) {
        const renamedFull: CareerSaveSlot = {
          ...hydrated,
          slotName: cleanName,
          updatedAt: Date.now(),
        };
        const json = JSON.stringify(renamedFull);
        renamedFull.payloadBytes = json.length;
        fullSlotsMap.set(slotId, renamedFull);
        void saveJourneySlotToIdb(slotId, json, storage.getItem(ACTIVE_SLOT_KEY));
      }
    });
  }

  slots[idx] = updated;
  persistSlimMeta(storage, slots);
};

export const duplicateSlot = async (
  slotId: string,
  customName?: string,
  switchActive = false,
): Promise<CareerSaveSlot | null> => {
  const source = await ensureFullSlot(slotId);
  if (!source || !source.player) return null;

  const newId = createNewSlotId();
  const copyName =
    (customName && customName.trim()) ||
    `${source.slotName.replace(/\s*\(Copy(?:\s+\d+)?\)$/i, "")} (Copy)`;

  const cloned: CareerSaveSlot = {
    ...cloneDeep(source),
    id: newId,
    slotName: copyName,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    _isMetaOnly: false,
  };

  const storage = getGameStorage();
  const slots = getAllSaveSlots().slice();
  slots.unshift(cloned);

  if (slots.length > MAX_JOURNEY_SLOTS) {
    const evicted = slots.slice(MAX_JOURNEY_SLOTS);
    slots.length = MAX_JOURNEY_SLOTS;
    for (const drop of evicted) {
      fullSlotsMap.delete(drop.id);
      void deleteJourneySlotFromIdb(drop.id, storage.getItem(ACTIVE_SLOT_KEY));
    }
  }

  const slotJson = JSON.stringify(cloned);
  cloned.payloadBytes = slotJson.length;
  fullSlotsMap.set(newId, cloned);
  persistSlimMeta(storage, slots);

  if (switchActive) {
    applyLoadedSlotToStorage(cloned);
  }
  await saveJourneySlotToIdb(
    newId,
    slotJson,
    switchActive ? newId : storage.getItem(ACTIVE_SLOT_KEY),
  );

  return cloned;
};

export const exportSlotToJson = async (
  slotId: string,
): Promise<{ fileName: string; json: string } | null> => {
  const slot = await ensureFullSlot(slotId);
  if (!slot || !slot.player) return null;

  const exportPayload = {
    format: "football_legacy_journey_save_v1",
    exportedAt: new Date().toISOString(),
    slot: {
      ...slot,
      _isMetaOnly: undefined,
    },
  };

  const safeSlug = (slot.slotName || slot.summary?.playerName || "career")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);

  return {
    fileName: `${safeSlug || "career"}-${slot.summary?.currentYear || "save"}.json`,
    json: JSON.stringify(exportPayload, null, 2),
  };
};

export const importSlotFromJson = async (
  rawText: string,
  customName?: string,
): Promise<{ slot?: CareerSaveSlot; error?: string }> => {
  let parsed: any;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { error: "Selected file is not valid JSON." };
  }

  const candidate = parsed?.slot ?? parsed;
  if (!candidate || typeof candidate !== "object") {
    return { error: "Save file has an unrecognized structure." };
  }

  if (
    !candidate.player ||
    typeof candidate.player !== "object" ||
    typeof candidate.player.name !== "string" ||
    !candidate.player.name.trim()
  ) {
    return {
      error:
        "Save file is missing required player profile fields (player.name).",
    };
  }

  if (
    candidate.journeyState !== undefined &&
    candidate.journeyState !== null &&
    typeof candidate.journeyState !== "object"
  ) {
    return { error: "Save file contains invalid journeyState data." };
  }

  const newId = createNewSlotId();
  const baseName =
    (customName && customName.trim()) ||
    (typeof candidate.slotName === "string" && candidate.slotName.trim()) ||
    `${candidate.player.name} (${candidate.player.position || "ST"})`;

  const imported = saveToSlot(newId, {
    player: candidate.player as CustomPlayer,
    playerInfo: candidate.playerInfo || {},
    journeyState: candidate.journeyState ?? null,
    journeyPhase:
      typeof candidate.journeyPhase === "string"
        ? candidate.journeyPhase
        : "PRE_SEASON_HUB",
    gameState:
      typeof candidate.gameState === "string"
        ? candidate.gameState
        : "CAREER_JOURNEY",
    latestSeasonResult: candidate.latestSeasonResult ?? null,
    whatIfMsg: typeof candidate.whatIfMsg === "string" ? candidate.whatIfMsg : "",
    whatIfScenario: candidate.whatIfScenario ?? null,
    slotName: `${baseName} (Imported)`,
  });

  return { slot: imported };
};

