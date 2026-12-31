const DB_NAME = "FootballLegacyDB";
const DB_VERSION = 6;
const STORE_NAME = "handles";
const SCOUT_STORE_NAME = "scoutSaves";
const AGENT_STORE_NAME = "agentSaves";
const JOURNEY_STORE_NAME = "journeySaves";
const SHARED_WORLD_STORE_NAME = "sharedWorlds";

function openLegacyDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB unavailable"));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = (e: any) => {
      const db: IDBDatabase = e.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
      if (!db.objectStoreNames.contains(SCOUT_STORE_NAME)) {
        db.createObjectStore(SCOUT_STORE_NAME);
      }
      if (!db.objectStoreNames.contains(AGENT_STORE_NAME)) {
        db.createObjectStore(AGENT_STORE_NAME);
      }
      if (!db.objectStoreNames.contains(JOURNEY_STORE_NAME)) {
        db.createObjectStore(JOURNEY_STORE_NAME);
      }
      if (!db.objectStoreNames.contains(SHARED_WORLD_STORE_NAME)) {
        db.createObjectStore(SHARED_WORLD_STORE_NAME);
      }
    };
    request.onsuccess = (e: any) => resolve(e.target.result);
    request.onerror = () => reject(request.error);
  });
}

export const setFileHandle = async (handle: any): Promise<boolean> => {
  try {
    const db = await openLegacyDB();
    return await new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, "readwrite");
      const store = transaction.objectStore(STORE_NAME);
      const putReq = headOrDelete(store, handle, "saveFile");
      putReq.onsuccess = () => resolve(true);
      putReq.onerror = () => reject(putReq.error);
    });
  } catch (e) {
    console.warn("IndexedDB setFileHandle error:", e);
    return false;
  }
};

function headOrDelete(store: IDBObjectStore, value: any, key: string): IDBRequest {
  if (value === null || value === undefined) {
    return store.delete(key);
  }
  return store.put(value, key);
}

export const getFileHandle = async (): Promise<any> => {
  try {
    const db = await openLegacyDB();
    return await new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, "readonly");
      const store = transaction.objectStore(STORE_NAME);
      const getReq = store.get("saveFile");
      getReq.onsuccess = () => resolve(getReq.result ?? null);
      getReq.onerror = () => reject(getReq.error);
    });
  } catch (e) {
    console.warn("IndexedDB getFileHandle error:", e);
    return null;
  }
};

export const setBackupSnapshot = async (snapshot: Record<string, string>): Promise<boolean> => {
  try {
    const db = await openLegacyDB();
    return await new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, "readwrite");
      const store = transaction.objectStore(STORE_NAME);
      const payload = {
        updatedAt: Date.now(),
        data: snapshot,
      };
      const putReq = store.put(payload, "careerBackupSnapshot");
      putReq.onsuccess = () => resolve(true);
      putReq.onerror = () => reject(putReq.error);
    });
  } catch (e) {
    console.warn("IndexedDB setBackupSnapshot error:", e);
    return false;
  }
};

export const getBackupSnapshot = async (): Promise<{
  updatedAt: number;
  data: Record<string, string>;
} | null> => {
  try {
    const db = await openLegacyDB();
    return await new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, "readonly");
      const store = transaction.objectStore(STORE_NAME);
      const getReq = store.get("careerBackupSnapshot");
      getReq.onsuccess = () => resolve(getReq.result ?? null);
      getReq.onerror = () => reject(getReq.error);
    });
  } catch (e) {
    console.warn("IndexedDB getBackupSnapshot error:", e);
    return null;
  }
};

export const clearBackupSnapshot = async (): Promise<boolean> => {
  try {
    const db = await openLegacyDB();
    return await new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, "readwrite");
      const store = transaction.objectStore(STORE_NAME);
      const delReq = store.delete("careerBackupSnapshot");
      delReq.onsuccess = () => resolve(true);
      delReq.onerror = () => reject(delReq.error);
    });
  } catch (e) {
    console.warn("IndexedDB clearBackupSnapshot error:", e);
    return false;
  }
};

export interface ScoutIdbSlotMeta {
  id: string;
  slotName?: string;
  scoutName: string;
  rank: string;
  clubName: string | null;
  seasonLabel: string;
  dateLabel: string;
  reputation: number;
  discoveries: number;
  matchesAttended: number;
  updatedAt: number;
}

interface ScoutIdbMetaDoc {
  activeId: string | null;
  slots: ScoutIdbSlotMeta[];
}

function idbReq<T = any>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export const saveScoutSlotToIdb = async (
  meta: ScoutIdbSlotMeta,
  saveJson: string,
  setActive = true,
  maxSlots = 24,
): Promise<ScoutIdbSlotMeta[]> => {
  const db = await openLegacyDB();
  return await new Promise((resolve, reject) => {
    const tx = db.transaction(SCOUT_STORE_NAME, "readwrite");
    const store = tx.objectStore(SCOUT_STORE_NAME);
    const metaReq = store.get("meta");
    let resultSlots: ScoutIdbSlotMeta[] = [meta];

    metaReq.onsuccess = () => {
      const prev: ScoutIdbMetaDoc = metaReq.result || { activeId: null, slots: [] };
      const merged = [meta, ...(prev.slots || []).filter((s) => s.id !== meta.id)];
      const kept = merged.slice(0, maxSlots);
      const evicted = merged.slice(maxSlots);
      resultSlots = kept;

      store.put(saveJson, `slot:${meta.id}`);
      for (const drop of evicted) {
        store.delete(`slot:${drop.id}`);
      }
      store.put(
        {
          activeId: setActive ? meta.id : prev.activeId ?? meta.id,
          slots: kept,
        } satisfies ScoutIdbMetaDoc,
        "meta",
      );
    };

    tx.oncomplete = () => resolve(resultSlots);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error || new Error("Scout IDB transaction aborted"));
  });
};

export const loadScoutSavesFromIdb = async (): Promise<{
  activeId: string | null;
  activeSaveJson: string | null;
  slots: ScoutIdbSlotMeta[];
}> => {
  try {
    const db = await openLegacyDB();
    const tx = db.transaction(SCOUT_STORE_NAME, "readonly");
    const store = tx.objectStore(SCOUT_STORE_NAME);
    const metaDoc: ScoutIdbMetaDoc | undefined = await idbReq(store.get("meta"));
    const slots = Array.isArray(metaDoc?.slots) ? metaDoc!.slots : [];
    const targetId =
      metaDoc?.activeId && slots.some((s) => s.id === metaDoc.activeId)
        ? metaDoc.activeId
        : slots[0]?.id ?? null;

    if (!targetId) {
      return { activeId: null, activeSaveJson: null, slots };
    }
    const rawSave = await idbReq(store.get(`slot:${targetId}`));
    return {
      activeId: targetId,
      activeSaveJson: typeof rawSave === "string" ? rawSave : rawSave ? JSON.stringify(rawSave) : null,
      slots,
    };
  } catch (e) {
    console.warn("IndexedDB loadScoutSavesFromIdb error:", e);
    return { activeId: null, activeSaveJson: null, slots: [] };
  }
};

export const loadScoutSlotByIdFromIdb = async (
  id: string,
  markActive = true,
): Promise<string | null> => {
  try {
    const db = await openLegacyDB();
    const tx = db.transaction(SCOUT_STORE_NAME, markActive ? "readwrite" : "readonly");
    const store = tx.objectStore(SCOUT_STORE_NAME);
    const rawSave = await idbReq(store.get(`slot:${id}`));
    if (markActive && rawSave) {
      const metaDoc: ScoutIdbMetaDoc | undefined = await idbReq(store.get("meta"));
      if (metaDoc) {
        await idbReq(
          store.put(
            {
              activeId: id,
              slots: metaDoc.slots || [],
            } satisfies ScoutIdbMetaDoc,
            "meta",
          ),
        );
      }
    }
    return typeof rawSave === "string" ? rawSave : rawSave ? JSON.stringify(rawSave) : null;
  } catch (e) {
    console.warn("IndexedDB loadScoutSlotByIdFromIdb error:", e);
    return null;
  }
};

export const deleteScoutSlotFromIdb = async (
  id: string,
): Promise<{
  activeId: string | null;
  activeSaveJson: string | null;
  slots: ScoutIdbSlotMeta[];
}> => {
  try {
    const db = await openLegacyDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(SCOUT_STORE_NAME, "readwrite");
      const store = tx.objectStore(SCOUT_STORE_NAME);
      const metaReq = store.get("meta");
      metaReq.onsuccess = () => {
        const prev: ScoutIdbMetaDoc = metaReq.result || { activeId: null, slots: [] };
        const nextSlots = (prev.slots || []).filter((s) => s.id !== id);
        const nextActiveId =
          prev.activeId === id ? nextSlots[0]?.id ?? null : prev.activeId;
        store.delete(`slot:${id}`);
        store.put(
          {
            activeId: nextActiveId,
            slots: nextSlots,
          } satisfies ScoutIdbMetaDoc,
          "meta",
        );
      };
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    return await loadScoutSavesFromIdb();
  } catch (e) {
    console.warn("IndexedDB deleteScoutSlotFromIdb error:", e);
    return { activeId: null, activeSaveJson: null, slots: [] };
  }
};

export const renameScoutSlotInIdb = async (
  id: string,
  newName: string,
): Promise<ScoutIdbSlotMeta[]> => {
  const cleanName = newName.trim();
  if (!cleanName) {
    const cur = await loadScoutSavesFromIdb();
    return cur.slots;
  }
  try {
    const db = await openLegacyDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(SCOUT_STORE_NAME, "readwrite");
      const store = tx.objectStore(SCOUT_STORE_NAME);
      const metaReq = store.get("meta");
      const slotReq = store.get(`slot:${id}`);
      let nextSlots: ScoutIdbSlotMeta[] = [];

      metaReq.onsuccess = () => {
        const prev: ScoutIdbMetaDoc = metaReq.result || { activeId: null, slots: [] };
        nextSlots = (prev.slots || []).map((s) =>
          s.id === id ? { ...s, slotName: cleanName, updatedAt: Date.now() } : s,
        );
        store.put(
          {
            activeId: prev.activeId,
            slots: nextSlots,
          } satisfies ScoutIdbMetaDoc,
          "meta",
        );
      };

      slotReq.onsuccess = () => {
        const raw = slotReq.result;
        if (typeof raw === "string") {
          try {
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed === "object") {
              parsed.slotName = cleanName;
              store.put(JSON.stringify(parsed), `slot:${id}`);
            }
          } catch {
            // Preserve raw string if unparseable
          }
        }
      };

      tx.oncomplete = () => resolve(nextSlots);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error || new Error("Rename scout slot aborted"));
    });
  } catch (e) {
    console.warn("IndexedDB renameScoutSlotInIdb error:", e);
    const cur = await loadScoutSavesFromIdb();
    return cur.slots;
  }
};

export const clearAllScoutSavesFromIdb = async (): Promise<boolean> => {
  try {
    const db = await openLegacyDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(SCOUT_STORE_NAME, "readwrite");
      const store = tx.objectStore(SCOUT_STORE_NAME);
      const req = store.clear();
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
    });
  } catch (e) {
    console.warn("IndexedDB clearAllScoutSavesFromIdb error:", e);
    return false;
  }
};

export interface AgentIdbSlotMeta {
  id: string;
  agentName: string;
  agencyName: string;
  seasonYear: number;
  dateLabel: string;
  clientsCount: number;
  funds: number;
  reputation: number;
  licenseTier?: string;
  updatedAt: number;
}

interface AgentIdbMetaDoc {
  activeId: string | null;
  slots: AgentIdbSlotMeta[];
}

export const saveAgentSlotToIdb = async (
  meta: AgentIdbSlotMeta,
  saveJson: string,
  setActive = true,
  maxSlots = 24,
): Promise<AgentIdbSlotMeta[]> => {
  const db = await openLegacyDB();
  return await new Promise((resolve, reject) => {
    const tx = db.transaction(AGENT_STORE_NAME, "readwrite");
    const store = tx.objectStore(AGENT_STORE_NAME);
    const metaReq = store.get("meta");
    let resultSlots: AgentIdbSlotMeta[] = [meta];

    metaReq.onsuccess = () => {
      const prev: AgentIdbMetaDoc = metaReq.result || { activeId: null, slots: [] };
      const merged = [meta, ...(prev.slots || []).filter((s) => s.id !== meta.id)];
      const kept = merged.slice(0, maxSlots);
      const evicted = merged.slice(maxSlots);
      resultSlots = kept;

      store.put(saveJson, `slot:${meta.id}`);
      for (const drop of evicted) {
        store.delete(`slot:${drop.id}`);
      }
      store.put(
        {
          activeId: setActive ? meta.id : prev.activeId ?? meta.id,
          slots: kept,
        } satisfies AgentIdbMetaDoc,
        "meta",
      );
    };

    tx.oncomplete = () => resolve(resultSlots);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error || new Error("Agent IDB transaction aborted"));
  });
};

export const loadAgentSavesFromIdb = async (): Promise<{
  activeId: string | null;
  activeSaveJson: string | null;
  slots: AgentIdbSlotMeta[];
}> => {
  try {
    const db = await openLegacyDB();
    const tx = db.transaction(AGENT_STORE_NAME, "readonly");
    const store = tx.objectStore(AGENT_STORE_NAME);
    const metaDoc: AgentIdbMetaDoc | undefined = await idbReq(store.get("meta"));
    const slots = Array.isArray(metaDoc?.slots) ? metaDoc!.slots : [];
    const targetId =
      metaDoc?.activeId && slots.some((s) => s.id === metaDoc.activeId)
        ? metaDoc.activeId
        : slots[0]?.id ?? null;

    if (!targetId) {
      return { activeId: null, activeSaveJson: null, slots };
    }
    const rawSave = await idbReq(store.get(`slot:${targetId}`));
    return {
      activeId: targetId,
      activeSaveJson: typeof rawSave === "string" ? rawSave : rawSave ? JSON.stringify(rawSave) : null,
      slots,
    };
  } catch (e) {
    console.warn("IndexedDB loadAgentSavesFromIdb error:", e);
    return { activeId: null, activeSaveJson: null, slots: [] };
  }
};

export const loadAgentSlotByIdFromIdb = async (
  id: string,
  markActive = true,
): Promise<string | null> => {
  try {
    const db = await openLegacyDB();
    const tx = db.transaction(AGENT_STORE_NAME, markActive ? "readwrite" : "readonly");
    const store = tx.objectStore(AGENT_STORE_NAME);
    const rawSave = await idbReq(store.get(`slot:${id}`));
    if (markActive && rawSave) {
      const metaDoc: AgentIdbMetaDoc | undefined = await idbReq(store.get("meta"));
      if (metaDoc) {
        await idbReq(
          store.put(
            {
              activeId: id,
              slots: metaDoc.slots || [],
            } satisfies AgentIdbMetaDoc,
            "meta",
          ),
        );
      }
    }
    return typeof rawSave === "string" ? rawSave : rawSave ? JSON.stringify(rawSave) : null;
  } catch (e) {
    console.warn("IndexedDB loadAgentSlotByIdFromIdb error:", e);
    return null;
  }
};

export const deleteAgentSlotFromIdb = async (
  id: string,
): Promise<{
  activeId: string | null;
  activeSaveJson: string | null;
  slots: AgentIdbSlotMeta[];
}> => {
  try {
    const db = await openLegacyDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(AGENT_STORE_NAME, "readwrite");
      const store = tx.objectStore(AGENT_STORE_NAME);
      const metaReq = store.get("meta");
      metaReq.onsuccess = () => {
        const prev: AgentIdbMetaDoc = metaReq.result || { activeId: null, slots: [] };
        const nextSlots = (prev.slots || []).filter((s) => s.id !== id);
        const nextActiveId =
          prev.activeId === id ? nextSlots[0]?.id ?? null : prev.activeId;
        store.delete(`slot:${id}`);
        store.put(
          {
            activeId: nextActiveId,
            slots: nextSlots,
          } satisfies AgentIdbMetaDoc,
          "meta",
        );
      };
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    return await loadAgentSavesFromIdb();
  } catch (e) {
    console.warn("IndexedDB deleteAgentSlotFromIdb error:", e);
    return { activeId: null, activeSaveJson: null, slots: [] };
  }
};

export const clearAllAgentSavesFromIdb = async (): Promise<boolean> => {
  try {
    const db = await openLegacyDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(AGENT_STORE_NAME, "readwrite");
      const store = tx.objectStore(AGENT_STORE_NAME);
      const req = store.clear();
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
    });
  } catch (e) {
    console.warn("IndexedDB clearAllAgentSavesFromIdb error:", e);
    return false;
  }
};

interface JourneyIdbIndexDoc {
  activeId: string | null;
  slotIds: string[];
}

export const saveJourneySlotToIdb = async (
  slotId: string,
  slotJson: string,
  activeId?: string | null,
): Promise<boolean> => {
  try {
    const db = await openLegacyDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(JOURNEY_STORE_NAME, "readwrite");
      const store = tx.objectStore(JOURNEY_STORE_NAME);
      const indexReq = store.get("index");

      indexReq.onsuccess = () => {
        const prev: JourneyIdbIndexDoc = indexReq.result || { activeId: null, slotIds: [] };
        const slotIds = [slotId, ...(prev.slotIds || []).filter((id) => id !== slotId)];
        store.put(slotJson, `slot:${slotId}`);
        store.put(
          {
            activeId: activeId !== undefined ? activeId : prev.activeId ?? slotId,
            slotIds,
          } satisfies JourneyIdbIndexDoc,
          "index",
        );
      };

      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error || new Error("Journey save IDB aborted"));
    });
  } catch (e) {
    console.warn("IndexedDB saveJourneySlotToIdb error:", e);
    return false;
  }
};

export const saveAllJourneySlotsToIdb = async (
  entries: Array<{ id: string; json: string }>,
  activeId?: string | null,
): Promise<boolean> => {
  try {
    const db = await openLegacyDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(JOURNEY_STORE_NAME, "readwrite");
      const store = tx.objectStore(JOURNEY_STORE_NAME);
      const slotIds = entries.map((e) => e.id);
      for (const entry of entries) {
        store.put(entry.json, `slot:${entry.id}`);
      }
      store.put(
        {
          activeId: activeId ?? slotIds[0] ?? null,
          slotIds,
        } satisfies JourneyIdbIndexDoc,
        "index",
      );
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error || new Error("Journey batch save IDB aborted"));
    });
  } catch (e) {
    console.warn("IndexedDB saveAllJourneySlotsToIdb error:", e);
    return false;
  }
};

export const loadJourneySavesFromIdb = async (): Promise<{
  activeId: string | null;
  slotsById: Record<string, string>;
}> => {
  try {
    const db = await openLegacyDB();
    const tx = db.transaction(JOURNEY_STORE_NAME, "readonly");
    const store = tx.objectStore(JOURNEY_STORE_NAME);
    const indexDoc: JourneyIdbIndexDoc | undefined = await idbReq(store.get("index"));
    const slotIds = Array.isArray(indexDoc?.slotIds) ? indexDoc!.slotIds : [];
    const slotsById: Record<string, string> = {};

    await Promise.all(
      slotIds.map(async (id) => {
        const raw = await idbReq(store.get(`slot:${id}`));
        if (typeof raw === "string") {
          slotsById[id] = raw;
        } else if (raw && typeof raw === "object") {
          slotsById[id] = JSON.stringify(raw);
        }
      }),
    );

    return {
      activeId: indexDoc?.activeId ?? null,
      slotsById,
    };
  } catch (e) {
    console.warn("IndexedDB loadJourneySavesFromIdb error:", e);
    return { activeId: null, slotsById: {} };
  }
};

export const deleteJourneySlotFromIdb = async (
  slotId: string,
  nextActiveId: string | null,
): Promise<boolean> => {
  try {
    const db = await openLegacyDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(JOURNEY_STORE_NAME, "readwrite");
      const store = tx.objectStore(JOURNEY_STORE_NAME);
      const indexReq = store.get("index");

      indexReq.onsuccess = () => {
        const prev: JourneyIdbIndexDoc = indexReq.result || { activeId: null, slotIds: [] };
        const nextIds = (prev.slotIds || []).filter((id) => id !== slotId);
        store.delete(`slot:${slotId}`);
        store.put(
          {
            activeId: nextActiveId,
            slotIds: nextIds,
          } satisfies JourneyIdbIndexDoc,
          "index",
        );
      };

      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error || new Error("Journey delete IDB aborted"));
    });
  } catch (e) {
    console.warn("IndexedDB deleteJourneySlotFromIdb error:", e);
    return false;
  }
};

export const clearAllJourneySavesFromIdb = async (): Promise<boolean> => {
  try {
    const db = await openLegacyDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(JOURNEY_STORE_NAME, "readwrite");
      const store = tx.objectStore(JOURNEY_STORE_NAME);
      const req = store.clear();
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
    });
  } catch (e) {
    console.warn("IndexedDB clearAllJourneySavesFromIdb error:", e);
    return false;
  }
};

export interface SharedWorldIdbResult {
  ok: boolean;
  error?: string;
}

export const saveSharedWorldToIdb = async (
  universeId: string,
  json: string,
): Promise<SharedWorldIdbResult> => {
  try {
    const db = await openLegacyDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(SHARED_WORLD_STORE_NAME, "readwrite");
      const store = tx.objectStore(SHARED_WORLD_STORE_NAME);
      const req = store.put(
        { universeId, json, updatedAt: Date.now() },
        `world:${universeId}`,
      );
      req.onerror = () => reject(req.error || new Error("SharedWorld IDB put failed"));
      tx.oncomplete = () => resolve({ ok: true });
      tx.onerror = () => reject(tx.error || new Error("SharedWorld IDB transaction failed"));
      tx.onabort = () => reject(tx.error || new Error("SharedWorld IDB transaction aborted"));
    });
  } catch (e: any) {
    const msg = e?.message || "Failed to persist shared world to IndexedDB";
    console.warn("IndexedDB saveSharedWorldToIdb error:", msg);
    return { ok: false, error: msg };
  }
};

export const loadSharedWorldFromIdb = async (
  universeId: string,
): Promise<string | null> => {
  try {
    const db = await openLegacyDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(SHARED_WORLD_STORE_NAME, "readonly");
      const store = tx.objectStore(SHARED_WORLD_STORE_NAME);
      const req = store.get(`world:${universeId}`);
      req.onsuccess = () => {
        const res = req.result;
        if (typeof res === "string") resolve(res);
        else if (res && typeof res.json === "string") resolve(res.json);
        else resolve(null);
      };
      req.onerror = () => reject(req.error);
    });
  } catch (e) {
    console.warn("IndexedDB loadSharedWorldFromIdb error:", e);
    return null;
  }
};

export const deleteSharedWorldFromIdb = async (
  universeId: string,
): Promise<boolean> => {
  try {
    const db = await openLegacyDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(SHARED_WORLD_STORE_NAME, "readwrite");
      const store = tx.objectStore(SHARED_WORLD_STORE_NAME);
      const req = store.delete(`world:${universeId}`);
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
    });
  } catch (e) {
    console.warn("IndexedDB deleteSharedWorldFromIdb error:", e);
    return false;
  }
};

export const clearAllSharedWorldsFromIdb = async (): Promise<boolean> => {
  try {
    const db = await openLegacyDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(SHARED_WORLD_STORE_NAME, "readwrite");
      const store = tx.objectStore(SHARED_WORLD_STORE_NAME);
      const req = store.clear();
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
    });
  } catch (e) {
    console.warn("IndexedDB clearAllSharedWorldsFromIdb error:", e);
    return false;
  }
};
