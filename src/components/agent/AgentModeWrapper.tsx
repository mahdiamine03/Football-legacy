import React, { useState, useEffect, useCallback, useRef } from "react";
import { AgentCareerSave } from "../../types/agentCareer";
import { AgentCareerHub } from "./AgentCareerHub";
import { AgentModeMenu } from "./AgentModeMenu";
import { AgentCareerSetup } from "./AgentCareerSetup";
import { LoadSaveScreen } from "./LoadSaveScreen";
import { DatabaseExplorer } from "./DatabaseExplorer";
import { AgentSettingsScreen } from "./AgentSettingsScreen";
import { getGameStorage, reportStorageError } from "../../utils/storage";
import {
  hydrateScheduleForSave,
  stripWorldScheduleForPersist,
} from "../../engine/SharedWorldStore";
import {
  AgentIdbSlotMeta,
  clearAllAgentSavesFromIdb,
  loadAgentSavesFromIdb,
  saveAgentSlotToIdb,
} from "../../utils/idb";

interface Props {
  initialSave: AgentCareerSave | null;
  onExitToMainMenu: () => void;
  onSetSave: (save: AgentCareerSave | null) => void;
}

export type AgentSubState = "MENU" | "SETUP" | "HUB" | "LOAD" | "DATABASE" | "SETTINGS";

function safeAgentStringify(save: AgentCareerSave): string {
  try {
    return JSON.stringify(save);
  } catch {
    const seen = new WeakSet<object>();
    return JSON.stringify(save, (_key, val) => {
      if (typeof val === "object" && val !== null) {
        if (typeof window !== "undefined" && val === window) return undefined;
        if (seen.has(val)) return undefined;
        seen.add(val);
      }
      return val;
    });
  }
}

function buildAgentSlotMeta(save: AgentCareerSave): AgentIdbSlotMeta {
  return {
    id: save.id || `agent_${save.createdAt || Date.now()}`,
    agentName: save.agent?.name || "Agent",
    agencyName: save.agent?.agencyName || "Independent Agency",
    seasonYear: save.currentYear || 2026,
    dateLabel: save.dateString || `Season ${save.currentYear || 2026}`,
    clientsCount: (save.clients || []).filter((c) => c.status === "ACTIVE").length,
    funds: save.agent?.funds ?? 0,
    reputation: save.agent?.reputation ?? 0,
    licenseTier: save.agent?.agencyTier,
    updatedAt: Date.now(),
  };
}

export const AgentModeWrapper: React.FC<Props> = ({
  initialSave,
  onExitToMainMenu,
  onSetSave,
}) => {
  const [activeSave, setActiveSave] = useState<AgentCareerSave | null>(initialSave);
  const [slots, setSlots] = useState<AgentIdbSlotMeta[]>([]);
  const [subState, setSubState] = useState<AgentSubState>(initialSave ? "MENU" : "SETUP");
  const hydratedRef = useRef(false);
  const latestSaveRef = useRef<AgentCareerSave | null>(initialSave);

  useEffect(() => {
    latestSaveRef.current = activeSave;
  }, [activeSave]);

  // Hydrate multi-slot IndexedDB archives (and migrate legacy localStorage save seamlessly)
  useEffect(() => {
    if (hydratedRef.current) return;
    hydratedRef.current = true;
    let cancelled = false;
    (async () => {
      const idbRes = await loadAgentSavesFromIdb();
      let nextSlots = idbRes.slots;
      let nextActive: AgentCareerSave | null = initialSave;

      if (!nextActive && idbRes.activeSaveJson) {
        try {
          const parsed = JSON.parse(idbRes.activeSaveJson) as AgentCareerSave;
          if (parsed?.agent && Array.isArray(parsed.clients)) {
            nextActive = hydrateScheduleForSave(parsed, parsed.currentYear || 2026);
          }
        } catch {
          // ignore
        }
      }

      if (nextSlots.length === 0 && nextActive) {
        const ensuredId = nextActive.id || `agent_${nextActive.createdAt || Date.now()}`;
        const withId: AgentCareerSave = { ...nextActive, id: ensuredId };
        nextActive = withId;
        try {
          nextSlots = await saveAgentSlotToIdb(
            buildAgentSlotMeta(withId),
            safeAgentStringify(withId),
            true,
            8,
          );
        } catch {
          // ignore
        }
      }

      if (cancelled) return;
      setSlots(nextSlots);
      if (nextActive && (!initialSave || nextActive.id !== initialSave.id)) {
        setActiveSave(nextActive);
        latestSaveRef.current = nextActive;
        onSetSave(nextActive);
        setSubState("MENU");
      } else if (nextSlots.length > 0 && subState === "SETUP" && !initialSave) {
        setSubState("MENU");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [initialSave, onSetSave, subState]);

  useEffect(() => {
    if (subState === "HUB" && !activeSave) {
      setSubState("MENU");
    }
  }, [subState, activeSave]);

  const persistAgentSlot = useCallback(async (save: AgentCareerSave, setActive = true): Promise<boolean> => {
    const ensuredId = save.id || `agent_${save.createdAt || Date.now()}`;
    const normalized: AgentCareerSave = save.id ? save : { ...save, id: ensuredId };
    const slimForDisk = stripWorldScheduleForPersist(normalized);
    const json = safeAgentStringify(slimForDisk);
    try {
      const nextSlots = await saveAgentSlotToIdb(buildAgentSlotMeta(normalized), json, setActive, 8);
      setSlots(nextSlots);
      // Clear oversized legacy localStorage mirror so quota stays healthy
      try {
        getGameStorage().removeItem("legacy_active_agent_career");
      } catch {
        // ignore
      }
      return true;
    } catch (e: any) {
      reportStorageError(
        `Failed to save Agent career slot to IndexedDB: ${e?.message || "Storage error"}`,
      );
      return false;
    }
  }, []);

  const handleUpdateSave = useCallback(
    (save: AgentCareerSave | null) => {
      setActiveSave(save);
      latestSaveRef.current = save;
      onSetSave(save);
      if (save) {
        void persistAgentSlot(save, true);
      }
    },
    [onSetSave, persistAgentSlot],
  );

  const handleManualSave = useCallback(
    async (explicit?: AgentCareerSave): Promise<boolean> => {
      const target = explicit || latestSaveRef.current;
      if (!target) return false;
      return await persistAgentSlot(target, true);
    },
    [persistAgentSlot],
  );

  const handleSaveNewSlot = useCallback(
    async (explicit?: AgentCareerSave): Promise<boolean> => {
      const target = explicit || latestSaveRef.current;
      if (!target) return false;
      const copyId = `agent_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const cloned: AgentCareerSave = hydrateScheduleForSave(
        {
          ...JSON.parse(safeAgentStringify(stripWorldScheduleForPersist(target))),
          id: copyId,
        },
        target.currentYear || 2026,
      );
      setActiveSave(cloned);
      latestSaveRef.current = cloned;
      onSetSave(cloned);
      return await persistAgentSlot(cloned, true);
    },
    [onSetSave, persistAgentSlot],
  );

  const handleClearAllSaves = useCallback(() => {
    void clearAllAgentSavesFromIdb();
    setSlots([]);
    handleUpdateSave(null);
  }, [handleUpdateSave]);

  return (
    <div className="w-full h-full flex flex-col relative bg-[var(--bg-primary)]">
      {subState === "MENU" && (
        <AgentModeMenu
          hasActiveSave={!!activeSave}
          activeSave={activeSave}
          savedSlotsCount={slots.length}
          onContinue={() => setSubState("HUB")}
          onNew={() => setSubState("SETUP")}
          onLoad={() => setSubState("LOAD")}
          onDatabase={() => setSubState("DATABASE")}
          onSettings={() => setSubState("SETTINGS")}
          onExit={onExitToMainMenu}
        />
      )}
      {subState === "HUB" && activeSave && (
        <AgentCareerHub
          key={activeSave.id || activeSave.createdAt || "agent_hub"}
          initialSave={activeSave}
          onExitToMenu={() => setSubState("MENU")}
          onExitToMainMenu={onExitToMainMenu}
          onOpenLoadScreen={() => setSubState("LOAD")}
          onManualSave={handleManualSave}
          onSaveNewSlot={handleSaveNewSlot}
          onSaveGame={handleUpdateSave}
        />
      )}
      {subState === "SETUP" && (
        <AgentCareerSetup
          onBack={() => (activeSave || slots.length > 0 ? setSubState("MENU") : onExitToMainMenu())}
          onStartCareer={(save) => {
            const ensuredId = save.id || `agent_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
            const normalized: AgentCareerSave = { ...save, id: ensuredId };
            handleUpdateSave(normalized);
            setSubState("HUB");
          }}
        />
      )}
      {subState === "LOAD" && (
        <LoadSaveScreen
          activeSaveId={activeSave?.id || null}
          onBack={() => setSubState("MENU")}
          onNewCareer={() => setSubState("SETUP")}
          onSlotsChanged={setSlots}
          onLoadSave={(save) => {
            handleUpdateSave(save);
            setSubState("HUB");
          }}
          onDeleteActiveSave={(fallback) => {
            setActiveSave(fallback);
            latestSaveRef.current = fallback;
            onSetSave(fallback);
          }}
        />
      )}
      {subState === "DATABASE" && (
        <DatabaseExplorer
          onBack={() => setSubState("MENU")}
          currentSave={activeSave}
        />
      )}
      {subState === "SETTINGS" && (
        <AgentSettingsScreen
          onBack={() => setSubState("MENU")}
          onClearSave={handleClearAllSaves}
        />
      )}
    </div>
  );
};
