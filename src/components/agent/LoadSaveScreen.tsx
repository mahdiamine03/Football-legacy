import React, { useState, useEffect, useRef } from "react";
import {
  ArrowLeft,
  Trash2,
  Play,
  Download,
  Upload,
  Plus,
  Briefcase,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { AgentCareerSave } from "../../types/agentCareer";
import {
  AgentIdbSlotMeta,
  deleteAgentSlotFromIdb,
  loadAgentSavesFromIdb,
  loadAgentSlotByIdFromIdb,
  saveAgentSlotToIdb,
} from "../../utils/idb";
import { getGameStorage } from "../../utils/storage";
import {
  hydrateScheduleForSave,
  stripWorldScheduleForPersist,
} from "../../engine/SharedWorldStore";
import { playSound } from "../../utils/audio";

interface Props {
  activeSaveId?: string | null;
  onBack: () => void;
  onNewCareer?: () => void;
  onLoadSave: (save: AgentCareerSave) => void;
  onDeleteActiveSave?: (fallbackSave: AgentCareerSave | null) => void;
  onSlotsChanged?: (slots: AgentIdbSlotMeta[]) => void;
}

function buildAgentMeta(save: AgentCareerSave): AgentIdbSlotMeta {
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

export const LoadSaveScreen: React.FC<Props> = ({
  activeSaveId,
  onBack,
  onNewCareer,
  onLoadSave,
  onDeleteActiveSave,
  onSlotsChanged,
}) => {
  const [slots, setSlots] = useState<AgentIdbSlotMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingSlotId, setLoadingSlotId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ text: string; type: "success" | "error" } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const showNotice = (text: string, type: "success" | "error" = "success") => {
    setNotice({ text, type });
    window.setTimeout(() => {
      setNotice((prev) => (prev?.text === text ? null : prev));
    }, 3500);
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await loadAgentSavesFromIdb();
        let nextSlots = res.slots;

        // Ensure any legacy single-slot localStorage save is migrated into IndexedDB
        if (nextSlots.length === 0) {
          const legacyRaw = getGameStorage().getItem("legacy_active_agent_career");
          if (legacyRaw) {
            try {
              const parsed = JSON.parse(legacyRaw) as AgentCareerSave;
              if (parsed?.agent && Array.isArray(parsed.clients)) {
                if (!parsed.id) {
                  parsed.id = `agent_${parsed.createdAt || Date.now()}`;
                }
                const meta = buildAgentMeta(parsed);
                nextSlots = await saveAgentSlotToIdb(
                  meta,
                  JSON.stringify(stripWorldScheduleForPersist(parsed)),
                  true,
                  8,
                );
              }
            } catch {
              // ignore corrupt legacy data
            }
          }
        }

        if (!cancelled) {
          setSlots(nextSlots);
          onSlotsChanged?.(nextSlots);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [onSlotsChanged]);

  const handleLoad = async (slot: AgentIdbSlotMeta) => {
    playSound("click");
    setLoadingSlotId(slot.id);
    try {
      const raw = await loadAgentSlotByIdFromIdb(slot.id, true);
      if (raw) {
        const parsed = JSON.parse(raw) as AgentCareerSave;
        if (parsed?.agent && Array.isArray(parsed.clients)) {
          onLoadSave(hydrateScheduleForSave(parsed, parsed.currentYear || 2026));
          return;
        }
      }
      showNotice("Could not read this save slot.", "error");
    } catch {
      showNotice("Save file appears corrupted.", "error");
    } finally {
      setLoadingSlotId(null);
    }
  };

  const handleDelete = async (slotId: string) => {
    playSound("click");
    const res = await deleteAgentSlotFromIdb(slotId);
    setSlots(res.slots);
    onSlotsChanged?.(res.slots);
    setConfirmDeleteId(null);

    if (res.slots.length === 0) {
      try {
        getGameStorage().removeItem("legacy_active_agent_career");
      } catch {
        // ignore
      }
    }

    if (activeSaveId === slotId || res.slots.length === 0) {
      let fallback: AgentCareerSave | null = null;
      if (res.activeSaveJson) {
        try {
          const parsedFb = JSON.parse(res.activeSaveJson) as AgentCareerSave;
          fallback = hydrateScheduleForSave(parsedFb, parsedFb.currentYear || 2026);
        } catch {
          fallback = null;
        }
      }
      onDeleteActiveSave?.(fallback);
    }
    showNotice("Save slot removed.");
  };

  const handleExport = async (slot: AgentIdbSlotMeta) => {
    playSound("click");
    try {
      const raw = await loadAgentSlotByIdFromIdb(slot.id, false);
      if (!raw) {
        showNotice("Unable to export save slot.", "error");
        return;
      }
      const blob = new Blob([raw], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const safeName = (slot.agencyName || slot.agentName || "agent")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "_");
      a.href = url;
      a.download = `football_legacy_agent_${safeName}_${slot.seasonYear}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showNotice(`Exported "${slot.agencyName}" backup.`);
    } catch {
      showNotice("Export failed.", "error");
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as AgentCareerSave;
      if (!parsed?.agent || !Array.isArray(parsed.clients)) {
        showNotice("Invalid Agent Career backup file.", "error");
        return;
      }
      const imported: AgentCareerSave = {
        ...parsed,
        id: `agent_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      };
      const meta = buildAgentMeta(imported);
      const nextSlots = await saveAgentSlotToIdb(
        meta,
        JSON.stringify(stripWorldScheduleForPersist(imported)),
        true,
        8,
      );
      setSlots(nextSlots);
      onSlotsChanged?.(nextSlots);
      playSound("contract_sign");
      showNotice(`Imported "${meta.agencyName}" successfully.`);
    } catch {
      showNotice("Could not parse the selected JSON file.", "error");
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-[100dvh] bg-[var(--bg-primary)] text-[var(--text-primary)] p-4 sm:p-6 overflow-y-auto">
      <div className="max-w-4xl mx-auto w-full space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border-color)]">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="min-h-[40px] px-3 py-1.5 rounded-lg paper-bg border border-[var(--border-color)] hover:border-[var(--theme-accent)] flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
            <div className="min-w-0">
              <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-amber-600 dark:text-amber-400">
                Agent Career Archives
              </div>
              <h1 className="text-lg sm:text-2xl font-black tracking-tight truncate">
                Saved Agencies ({slots.length}/8)
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => void handleImportFile(e)}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[38px] px-3 py-1.5 rounded-lg paper-bg border border-[var(--border-color)] hover:border-[var(--theme-accent)] text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-indigo-500" />
              Import JSON
            </button>
            {onNewCareer && (
              <button
                type="button"
                onClick={onNewCareer}
                className="min-h-[38px] px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                New Agency
              </button>
            )}
          </div>
        </div>

        {notice && (
          <div
            className={`p-3 rounded-xl border text-xs font-bold flex items-center gap-2 ${
              notice.type === "error"
                ? "bg-rose-500/12 border-rose-500/35 text-rose-700 dark:text-rose-300"
                : "bg-emerald-500/12 border-emerald-500/35 text-emerald-700 dark:text-emerald-300"
            }`}
          >
            {notice.type === "error" ? (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            )}
            <span>{notice.text}</span>
          </div>
        )}

        {loading ? (
          <div className="p-12 text-center paper-bg rounded-xl border border-[var(--border-color)] text-xs font-bold text-[var(--text-muted)]">
            Loading saved agency archives...
          </div>
        ) : slots.length === 0 ? (
          <div className="text-center p-10 paper-bg rounded-xl border border-[var(--border-color)] space-y-4">
            <Briefcase className="w-8 h-8 text-[var(--text-muted)] mx-auto" />
            <div>
              <p className="text-sm font-bold text-[var(--text-primary)]">No saved agency careers found.</p>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                Start a new career or import an existing JSON backup file.
              </p>
            </div>
            {onNewCareer && (
              <button
                type="button"
                onClick={onNewCareer}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs uppercase tracking-wider cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Start New Agency
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {slots.map((slot) => {
              const isActive = activeSaveId === slot.id;
              const isLoading = loadingSlotId === slot.id;
              const confirming = confirmDeleteId === slot.id;
              return (
                <div
                  key={slot.id}
                  className={`p-4 sm:p-5 rounded-xl paper-darker border transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    isActive
                      ? "border-amber-500/70"
                      : "border-[var(--border-color)] hover:border-[var(--theme-accent)]/60"
                  }`}
                >
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base sm:text-lg font-black text-[var(--text-primary)] truncate">
                        {slot.agencyName}
                      </h3>
                      {isActive && (
                        <span className="text-[10px] font-mono font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                          Active
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-[var(--text-secondary)]">
                      {slot.agentName} · {slot.dateLabel}
                      {slot.licenseTier ? ` · ${slot.licenseTier.replace(/_/g, " ")}` : ""}
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[var(--text-muted)] font-mono tabular-nums">
                      <span>{slot.clientsCount} Clients</span>
                      <span>€{(slot.funds / 1_000_000).toFixed(2)}M Funds</span>
                      <span>REP {slot.reputation}</span>
                      <span>
                        Saved {new Date(slot.updatedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
                    <button
                      type="button"
                      onClick={() => void handleExport(slot)}
                      className="min-h-[38px] px-3 py-1.5 rounded-lg paper-bg border border-[var(--border-color)] hover:border-[var(--theme-accent)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-1.5 text-xs font-bold cursor-pointer"
                      title="Export JSON Backup"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Export
                    </button>
                    {confirming ? (
                      <>
                        <button
                          type="button"
                          onClick={() => void handleDelete(slot.id)}
                          className="min-h-[38px] px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer"
                        >
                          Confirm Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="min-h-[38px] px-3 py-1.5 rounded-lg paper-bg border border-[var(--border-color)] text-xs font-bold cursor-pointer"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(slot.id)}
                        className="min-w-[38px] min-h-[38px] p-2 rounded-lg paper-bg border border-[var(--border-color)] text-rose-500 hover:border-rose-500 flex items-center justify-center cursor-pointer"
                        title="Delete Save"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={isLoading}
                      onClick={() => void handleLoad(slot)}
                      className="min-h-[38px] px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      {isLoading ? "Loading..." : "Load"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
