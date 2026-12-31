import React, { useState, useEffect, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  FolderOpen,
  Play,
  Trash2,
  Edit2,
  X,
  PlusCircle,
  Trophy,
  Award,
  Clock,
  Check,
  Star,
  Save,
  Copy,
  Download,
  Upload,
  Search,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { CustomPlayer, JourneyState } from "../types";
import {
  CareerSaveSlot,
  MAX_JOURNEY_SLOTS,
  getAllSaveSlots,
  getActiveSlotId,
  deleteSlot,
  renameSlot,
  loadFromSlotAsync,
  hydrateJourneySlotsFromIdb,
  createNewSlotId,
  saveToSlot,
  duplicateSlot,
  exportSlotToJson,
  importSlotFromJson,
  getSlotApproxSizeKb,
} from "../utils/saveSlots";
import { getNationFlagUrl } from "../utils/logos";
import { PlayerAvatar, DEFAULT_AVATAR } from "./PlayerAvatar";

export interface JourneyActiveSaveContext {
  currentSlotId?: string | null;
  player: CustomPlayer;
  journeyState: JourneyState;
  journeyPhase: string;
  latestSeasonResult?: any;
  onFlushSave?: () => void;
  onForkSaved?: (newSlot: CareerSaveSlot) => void;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSelectSlot: (slot: CareerSaveSlot) => void;
  onNewCareerInSlot?: () => void;
  activeContext?: JourneyActiveSaveContext;
}

type SortKey = "RECENT" | "OVR" | "YEAR" | "GOALS";

export function SavedCareersModal({
  isOpen,
  onClose,
  onSelectSlot,
  onNewCareerInSlot,
  activeContext,
}: Props) {
  const [slots, setSlots] = useState<CareerSaveSlot[]>([]);
  const [activeSlotId, setActiveSlotId] = useState<string | null>(null);
  const [editingSlotId, setEditingSlotId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortKey>("RECENT");
  const [forkName, setForkName] = useState("");
  const [busySlotId, setBusySlotId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);
  const noticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const pushNotice = (text: string, type: "success" | "error" = "success") => {
    setNotice({ text, type });
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = setTimeout(() => setNotice(null), 3500);
  };

  const reloadSlots = () => {
    const loaded = getAllSaveSlots();
    setSlots(loaded);
    setActiveSlotId(getActiveSlotId());
  };

  useEffect(() => {
    if (isOpen) {
      reloadSlots();
      void hydrateJourneySlotsFromIdb().then(() => {
        reloadSlots();
      });
    }
    return () => {
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    };
  }, [isOpen]);

  const filteredSlots = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = q
      ? slots.filter((slot) => {
          const hay = [
            slot.slotName,
            slot.summary?.playerName,
            slot.summary?.currentClub,
            slot.summary?.nation,
            slot.summary?.position,
            String(slot.summary?.currentYear || ""),
          ]
            .join(" ")
            .toLowerCase();
          return hay.includes(q);
        })
      : slots.slice();

    list.sort((a, b) => {
      if (sortBy === "OVR") {
        return (b.summary?.ovr || 0) - (a.summary?.ovr || 0);
      }
      if (sortBy === "YEAR") {
        return (b.summary?.currentYear || 0) - (a.summary?.currentYear || 0);
      }
      if (sortBy === "GOALS") {
        return (b.summary?.totalGoals || 0) - (a.summary?.totalGoals || 0);
      }
      return (b.updatedAt || 0) - (a.updatedAt || 0);
    });
    return list;
  }, [slots, searchQuery, sortBy]);

  if (!isOpen) return null;

  const handleLoad = async (slot: CareerSaveSlot) => {
    setBusySlotId(slot.id);
    try {
      const loaded = await loadFromSlotAsync(slot.id);
      if (loaded) {
        onSelectSlot(loaded);
        onClose();
      } else {
        pushNotice("Could not load save payload for this slot.", "error");
      }
    } finally {
      setBusySlotId(null);
    }
  };

  const handleSaveCurrentNow = () => {
    if (!activeContext) return;
    if (activeContext.onFlushSave) {
      activeContext.onFlushSave();
    } else {
      const targetId = getActiveSlotId() || createNewSlotId();
      saveToSlot(targetId, {
        player: activeContext.player,
        journeyState: activeContext.journeyState,
        journeyPhase: activeContext.journeyPhase,
        latestSeasonResult: activeContext.latestSeasonResult,
        gameState: "CAREER_JOURNEY",
      });
    }
    reloadSlots();
    pushNotice("Active career progress saved to slot.");
  };

  const handleForkCurrentCareer = () => {
    if (!activeContext) return;
    const newId = createNewSlotId();
    const defaultLabel = `${activeContext.player.name} (${activeContext.journeyState.year} Fork)`;
    const chosenName = forkName.trim() || defaultLabel;
    const cloneValue = <T,>(val: T): T =>
      typeof structuredClone === "function"
        ? structuredClone(val)
        : JSON.parse(JSON.stringify(val));

    const newSlot = saveToSlot(newId, {
      player: cloneValue(activeContext.player),
      journeyState: cloneValue(activeContext.journeyState),
      journeyPhase: activeContext.journeyPhase,
      latestSeasonResult: activeContext.latestSeasonResult
        ? cloneValue(activeContext.latestSeasonResult)
        : null,
      gameState: "CAREER_JOURNEY",
      slotName: chosenName,
    });

    setForkName("");
    reloadSlots();
    activeContext.onForkSaved?.(newSlot);
    pushNotice(`Created separate timeline "${newSlot.slotName}".`);
  };

  const handleDuplicate = async (slot: CareerSaveSlot) => {
    setBusySlotId(slot.id);
    try {
      const duplicated = await duplicateSlot(slot.id);
      if (duplicated) {
        reloadSlots();
        pushNotice(`Duplicated "${duplicated.slotName}".`);
      } else {
        pushNotice("Failed to duplicate save slot.", "error");
      }
    } finally {
      setBusySlotId(null);
    }
  };

  const handleExport = async (slot: CareerSaveSlot) => {
    setBusySlotId(slot.id);
    try {
      const exported = await exportSlotToJson(slot.id);
      if (!exported) {
        pushNotice("Could not export this save slot.", "error");
        return;
      }
      const blob = new Blob([exported.json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = exported.fileName;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);
      pushNotice(`Exported "${slot.slotName}".`);
    } catch {
      pushNotice("JSON backup export failed.", "error");
    } finally {
      setBusySlotId(null);
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const text = await file.text();
      const res = await importSlotFromJson(text);
      if (res.error || !res.slot) {
        pushNotice(res.error || "Invalid save file.", "error");
        return;
      }
      reloadSlots();
      pushNotice(`Imported "${res.slot.slotName}".`);
    } catch {
      pushNotice("Could not read selected file.", "error");
    }
  };

  const handleStartRename = (slot: CareerSaveSlot) => {
    setEditingSlotId(slot.id);
    setEditName(slot.slotName);
  };

  const handleSaveRename = (slotId: string) => {
    if (editName.trim()) {
      renameSlot(slotId, editName.trim());
      reloadSlots();
      pushNotice("Save slot renamed.");
    }
    setEditingSlotId(null);
  };

  const handleDelete = (slotId: string) => {
    deleteSlot(slotId);
    setDeleteConfirmId(null);
    reloadSlots();
    pushNotice("Save slot deleted.");
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-6 overflow-hidden">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 10 }}
          className="w-full max-w-4xl paper-bg border border-[var(--border-color)] rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92dvh] pb-safe sm:pb-0"
        >
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-[var(--border-color)] paper-darker flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="p-2.5 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] text-amber-500 shrink-0">
                <FolderOpen className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h2 className="text-base sm:text-lg font-black text-[var(--text-primary)] uppercase tracking-tight">
                    Journey Saves Manager
                  </h2>
                  <span className="text-xs font-mono tabular-nums font-semibold text-[var(--text-muted)]">
                    {slots.length} / {MAX_JOURNEY_SLOTS} Slots
                  </span>
                </div>
                <p className="text-[11px] sm:text-xs text-[var(--text-muted)] truncate">
                  Switch timelines, fork snapshots, rename archives, or export/import JSON backups.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <input
                ref={importInputRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(e) => void handleImportFile(e)}
              />
              <button
                type="button"
                onClick={() => importInputRef.current?.click()}
                className="min-h-[40px] px-3 py-2 rounded-xl paper-bg border border-[var(--border-color)] hover:border-[var(--theme-accent)] text-[var(--text-primary)] font-bold text-xs uppercase tracking-wider transition-colors flex items-center gap-1.5 cursor-pointer"
                title="Import a Journey JSON save backup"
              >
                <Upload className="w-3.5 h-3.5 text-[var(--theme-accent)]" />
                <span className="hidden sm:inline">Import JSON</span>
              </button>
              {onNewCareerInSlot && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNewCareerInSlot();
                  }}
                  className="min-h-[40px] px-3 sm:px-4 py-2 rounded-xl bg-[var(--theme-accent)] hover:opacity-90 text-white font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span className="hidden sm:inline">New Career</span>
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Close saves manager"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl paper-bg hover:paper-darker border border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Active Career Quick-Save & Fork Bar */}
          {activeContext && (
            <div className="px-4 sm:px-5 py-3 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={handleSaveCurrentNow}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Active Slot</span>
                </button>
                <span className="text-xs text-[var(--text-muted)] truncate hidden md:inline">
                  {activeContext.player.name} · {activeContext.journeyState.year}
                </span>
              </div>

              <div className="flex items-center gap-2 flex-1 sm:max-w-md justify-end">
                <input
                  type="text"
                  value={forkName}
                  onChange={(e) => setForkName(e.target.value)}
                  placeholder={`Fork name (${activeContext.player.name} ${activeContext.journeyState.year})`}
                  className="min-h-[38px] flex-1 min-w-0 px-3 py-1.5 rounded-lg bg-[var(--bg-primary)] border border-[var(--border-color)] focus:border-[var(--theme-accent)] text-xs text-[var(--text-primary)] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleForkCurrentCareer}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-lg paper-bg border border-[var(--border-color)] hover:border-amber-500/60 text-[var(--text-primary)] font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors"
                  title="Save a separate copy of your active career without overwriting the current slot"
                >
                  <Copy className="w-3.5 h-3.5 text-amber-500" />
                  <span>Save As Copy</span>
                </button>
              </div>
            </div>
          )}

          {/* Search, Sort & Notice Bar */}
          <div className="px-4 sm:px-5 py-2.5 border-b border-[var(--border-color)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 shrink-0">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by slot name, player, club, or nation..."
                className="w-full min-h-[36px] pl-8 pr-3 py-1 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] focus:border-[var(--theme-accent)] text-xs text-[var(--text-primary)] focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <label
                htmlFor="journey-save-sort"
                className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]"
              >
                Sort:
              </label>
              <select
                id="journey-save-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortKey)}
                className="min-h-[36px] px-2.5 py-1 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] text-xs font-semibold text-[var(--text-primary)] focus:outline-none cursor-pointer"
              >
                <option value="RECENT">Last Saved</option>
                <option value="OVR">Highest OVR</option>
                <option value="YEAR">Latest Year</option>
                <option value="GOALS">Career Goals</option>
              </select>
            </div>
          </div>

          {notice && (
            <div
              className={`mx-4 sm:mx-5 mt-3 px-3.5 py-2.5 rounded-lg border text-xs font-semibold flex items-center justify-between gap-2 shrink-0 ${
                notice.type === "error"
                  ? "border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-300"
                  : "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
              }`}
            >
              <span className="flex items-center gap-2">
                {notice.type === "error" ? (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                )}
                <span>{notice.text}</span>
              </span>
              <button
                type="button"
                onClick={() => setNotice(null)}
                className="p-0.5 opacity-70 hover:opacity-100 cursor-pointer"
                aria-label="Dismiss notification"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Slots List Container */}
          <div className="p-3 sm:p-5 overflow-y-auto flex-1 min-h-0 custom-scrollbar overscroll-contain touch-pan-y space-y-3">
            {slots.length === 0 ? (
              <div className="text-center py-12 px-4 border border-dashed border-[var(--border-color)] rounded-xl">
                <FolderOpen className="w-10 h-10 text-[var(--text-faint)] mx-auto mb-2.5 opacity-50" />
                <h3 className="text-sm font-bold text-[var(--text-primary)]">
                  No Saved Careers Found
                </h3>
                <p className="text-xs text-[var(--text-muted)] max-w-sm mx-auto mt-1 mb-5">
                  Start a new Journey career or import a saved JSON backup to populate your archive.
                </p>
                {onNewCareerInSlot && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onNewCareerInSlot();
                    }}
                    className="min-h-[42px] px-5 py-2.5 rounded-xl bg-[var(--theme-accent)] hover:opacity-90 text-white font-bold text-xs uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>Start New Career</span>
                  </button>
                )}
              </div>
            ) : filteredSlots.length === 0 ? (
              <div className="text-center py-10 px-4 border border-[var(--border-color)] rounded-xl bg-[var(--bg-secondary)]">
                <p className="text-xs text-[var(--text-muted)]">
                  No save slots match "{searchQuery}".
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3">
                {filteredSlots.map((slot) => {
                  const isActive = slot.id === activeSlotId;
                  const isEditing = slot.id === editingSlotId;
                  const isDeleting = slot.id === deleteConfirmId;
                  const isBusy = busySlotId === slot.id;
                  const flagUrl = getNationFlagUrl(slot.summary.nation);
                  const sizeKb = getSlotApproxSizeKb(slot);

                  return (
                    <div
                      key={slot.id}
                      className={`p-4 rounded-xl border transition-colors ${
                        isActive
                          ? "paper-darker border-amber-500/60"
                          : "bg-[var(--bg-secondary)] border-[var(--border-color)] hover:border-[var(--theme-accent)]/50"
                      }`}
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5">
                        {/* Player / Slot Info Left */}
                        <div className="flex items-start gap-3.5 min-w-0">
                          <div className="relative shrink-0">
                            <div className="w-13 h-13 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] overflow-hidden flex items-center justify-center p-1">
                              <PlayerAvatar
                                avatarOpts={slot.summary.avatar || DEFAULT_AVATAR}
                                size={46}
                              />
                            </div>
                            <span className="absolute -bottom-1 -right-1 px-1.5 py-0.5 rounded bg-[var(--theme-accent)] text-white font-black text-[10px] border border-[var(--border-color)]">
                              {slot.summary.position}
                            </span>
                          </div>

                          <div className="space-y-1 min-w-0 flex-1">
                            {isEditing ? (
                              <div className="flex items-center gap-1.5">
                                <input
                                  type="text"
                                  value={editName}
                                  onChange={(e) => setEditName(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter") handleSaveRename(slot.id);
                                    if (e.key === "Escape") setEditingSlotId(null);
                                  }}
                                  className="min-h-[36px] flex-1 min-w-0 px-2.5 py-1 rounded-lg bg-[var(--bg-primary)] border border-amber-500/60 text-sm font-bold text-[var(--text-primary)] focus:outline-none"
                                  autoFocus
                                />
                                <button
                                  type="button"
                                  onClick={() => handleSaveRename(slot.id)}
                                  className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
                                  title="Save name"
                                >
                                  <Check className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingSlotId(null)}
                                  className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg paper-bg border border-[var(--border-color)] text-[var(--text-muted)] cursor-pointer"
                                  title="Cancel"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2 flex-wrap">
                                <h3 className="text-sm sm:text-base font-black text-[var(--text-primary)] truncate">
                                  {slot.slotName}
                                </h3>
                                {isActive && (
                                  <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-amber-600 dark:text-amber-400">
                                    Active
                                  </span>
                                )}
                                <button
                                  type="button"
                                  onClick={() => handleStartRename(slot)}
                                  className="p-1 text-[var(--text-muted)] hover:text-amber-500 transition-colors cursor-pointer"
                                  title="Rename save slot"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}

                            <div className="flex items-center gap-x-2 gap-y-0.5 text-xs text-[var(--text-muted)] flex-wrap tabular-nums">
                              <span className="font-bold text-[var(--text-secondary)] flex items-center gap-1">
                                {flagUrl && (
                                  <img
                                    src={flagUrl}
                                    alt={slot.summary.nation}
                                    className="w-4 h-3 object-cover rounded-sm inline-block"
                                  />
                                )}
                                {slot.summary.playerName}
                              </span>
                              <span>·</span>
                              <span className="text-amber-600 dark:text-amber-400 font-bold">
                                OVR {slot.summary.ovr}
                              </span>
                              <span>·</span>
                              <span>
                                Age {slot.summary.age} ({slot.summary.currentYear})
                              </span>
                              <span>·</span>
                              <span className="text-[var(--text-secondary)] font-medium">
                                {slot.summary.currentClub}
                              </span>
                            </div>

                            <div className="flex items-center flex-wrap gap-x-4 gap-y-1 pt-0.5 text-[11px] text-[var(--text-muted)] tabular-nums">
                              <span className="flex items-center gap-1 font-semibold">
                                <Trophy className="w-3.5 h-3.5 text-amber-500" />
                                <span>{slot.summary.trophiesCount} Trophies</span>
                              </span>
                              <span className="flex items-center gap-1 font-semibold">
                                <Award className="w-3.5 h-3.5 text-yellow-500" />
                                <span>{slot.summary.ballonDorCount} Ballon d'Or</span>
                              </span>
                              <span className="flex items-center gap-1 font-semibold">
                                <Star className="w-3.5 h-3.5 text-indigo-500" />
                                <span>{slot.summary.totalGoals} Goals</span>
                              </span>
                              <span className="flex items-center gap-1 text-[10px] font-mono text-[var(--text-faint)]">
                                <Clock className="w-3 h-3" />
                                <span>
                                  {new Date(slot.updatedAt).toLocaleDateString()}
                                  {sizeKb > 0 ? ` · ${sizeKb} KB` : ""}
                                </span>
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Right Action Bar */}
                        <div className="flex items-center justify-end gap-1.5 pt-2.5 md:pt-0 border-t md:border-t-0 border-[var(--border-color)] shrink-0 flex-wrap">
                          {isDeleting ? (
                            <div className="flex items-center gap-1.5 bg-rose-500/12 border border-rose-500/45 px-2 py-1 rounded-lg">
                              <span className="text-[11px] text-rose-600 dark:text-rose-300 font-bold px-1">
                                Delete?
                              </span>
                              <button
                                type="button"
                                onClick={() => handleDelete(slot.id)}
                                className="min-h-[32px] px-2.5 py-1 rounded bg-rose-600 hover:bg-rose-500 text-white font-bold text-[11px] uppercase cursor-pointer"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteConfirmId(null)}
                                className="min-h-[32px] px-2 py-1 rounded paper-bg border border-[var(--border-color)] text-[var(--text-secondary)] text-[11px] cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => void handleDuplicate(slot)}
                                className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg paper-bg border border-[var(--border-color)] hover:border-[var(--theme-accent)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer disabled:opacity-50"
                                title="Duplicate save slot"
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => void handleExport(slot)}
                                className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg paper-bg border border-[var(--border-color)] hover:border-[var(--theme-accent)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer disabled:opacity-50"
                                title="Export JSON backup"
                              >
                                <Download className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteConfirmId(slot.id)}
                                className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg paper-bg border border-[var(--border-color)] hover:border-rose-500/60 hover:text-rose-500 text-[var(--text-muted)] transition-colors cursor-pointer"
                                title="Delete save slot"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => void handleLoad(slot)}
                                className={`min-h-[38px] px-4 py-1.5 rounded-lg font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50 ${
                                  isActive
                                    ? "bg-amber-500 hover:bg-amber-400 text-black"
                                    : "bg-[var(--theme-accent)] hover:opacity-90 text-white"
                                }`}
                              >
                                <Play className="w-3.5 h-3.5 fill-current" />
                                <span>
                                  {isBusy ? "Loading..." : isActive ? "Resume" : "Load"}
                                </span>
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-3 sm:p-4 border-t border-[var(--border-color)] paper-darker flex justify-between items-center gap-3 text-xs text-[var(--text-muted)] shrink-0">
            <span className="truncate">
              Saves are stored in IndexedDB so multi-season careers never hit browser quota limits.
            </span>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[38px] px-4 py-1.5 rounded-lg paper-bg border border-[var(--border-color)] hover:border-[var(--theme-accent)] text-[var(--text-primary)] font-bold shrink-0 cursor-pointer"
            >
              Close
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

