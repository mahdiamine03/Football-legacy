import React, { useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Binoculars,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Edit2,
  FolderOpen,
  Home,
  Play,
  Plus,
  Save,
  Search,
  Trash2,
  Upload,
  X,
  AlertCircle,
} from "lucide-react";
import type { ScoutCareerSave } from "../../types/scoutCareer";
import type { ScoutIdbSlotMeta } from "../../utils/idb";
import { ClubLogo } from "../ClubLogo";

interface Props {
  slots: ScoutIdbSlotMeta[];
  activeSave: ScoutCareerSave | null;
  maxSlots?: number;
  variant?: "modal" | "page";
  loadingSlotId: string | null;
  notice: { type: "success" | "error"; text: string } | null;
  onDismissNotice: () => void;
  onClose?: () => void;
  onManualSave?: () => Promise<boolean>;
  onSaveNewCopy?: (customName?: string) => Promise<boolean>;
  onDuplicateSlot: (slot: ScoutIdbSlotMeta) => Promise<void>;
  onRenameSlot: (id: string, newName: string) => Promise<void>;
  onLoadSlot: (slot: ScoutIdbSlotMeta) => Promise<void>;
  onDeleteSlot: (id: string) => Promise<void>;
  onExportSlot: (slot: ScoutIdbSlotMeta) => Promise<void>;
  onImportFile: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>;
  onStartNewCareer?: () => void;
  onBackToScoutMenu?: () => void;
  onBackToMainMenu?: () => void;
}

type SortKey = "RECENT" | "REP" | "DOSSIERS" | "MATCHES";

export const ScoutSavesModal: React.FC<Props> = ({
  slots,
  activeSave,
  maxSlots = 24,
  variant = "modal",
  loadingSlotId,
  notice,
  onDismissNotice,
  onClose,
  onManualSave,
  onSaveNewCopy,
  onDuplicateSlot,
  onRenameSlot,
  onLoadSlot,
  onDeleteSlot,
  onExportSlot,
  onImportFile,
  onStartNewCareer,
  onBackToScoutMenu,
  onBackToMainMenu,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortKey>("RECENT");
  const [copyName, setCopyName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [isSavingAction, setIsSavingAction] = useState(false);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const filteredSlots = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = q
      ? slots.filter((slot) => {
          const hay = [
            slot.slotName || "",
            slot.scoutName,
            slot.clubName || "Independent",
            slot.rank,
            slot.seasonLabel,
            slot.dateLabel,
          ]
            .join(" ")
            .toLowerCase();
          return hay.includes(q);
        })
      : slots.slice();

    list.sort((a, b) => {
      if (sortBy === "REP") return (b.reputation || 0) - (a.reputation || 0);
      if (sortBy === "DOSSIERS") return (b.discoveries || 0) - (a.discoveries || 0);
      if (sortBy === "MATCHES") return (b.matchesAttended || 0) - (a.matchesAttended || 0);
      return (b.updatedAt || 0) - (a.updatedAt || 0);
    });
    return list;
  }, [slots, searchQuery, sortBy]);

  const handleSaveCurrent = async () => {
    if (!onManualSave || isSavingAction) return;
    setIsSavingAction(true);
    try {
      await onManualSave();
    } finally {
      setIsSavingAction(false);
    }
  };

  const handleSaveCopy = async () => {
    if (!onSaveNewCopy || isSavingAction) return;
    setIsSavingAction(true);
    try {
      const ok = await onSaveNewCopy(copyName.trim() || undefined);
      if (ok) setCopyName("");
    } finally {
      setIsSavingAction(false);
    }
  };

  const commitRename = async (id: string) => {
    if (editValue.trim()) {
      await onRenameSlot(id, editValue.trim());
    }
    setEditingId(null);
  };

  const content = (
    <div
      className={
        variant === "modal"
          ? "w-full max-w-4xl border border-[var(--border-color)] bg-[var(--bg-secondary)] shadow-2xl flex flex-col max-h-[90dvh] overflow-hidden"
          : "max-w-4xl mx-auto"
      }
    >
      {/* Header */}
      <div
        className={
          variant === "modal"
            ? "p-4 sm:p-5 border-b border-[var(--border-color)] bg-[var(--bg-primary)] flex flex-wrap items-center justify-between gap-3 shrink-0"
            : "flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-[var(--border-color)]"
        }
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 border border-[var(--border-color)] bg-[var(--bg-secondary)] flex items-center justify-center shrink-0">
            <FolderOpen className="w-5 h-5 text-[var(--accent-primary)]" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--accent-primary)]">
                Scout Career Archives
              </span>
              <span className="text-xs font-mono tabular-nums text-[var(--text-secondary)]">
                {slots.length} / {maxSlots} Slots
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold tracking-tight">
              Scout Saves Manager
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <input
            ref={importInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => void onImportFile(e)}
          />
          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold uppercase tracking-wider border border-[var(--border-color)] bg-[var(--bg-secondary)] hover:border-[var(--accent-primary)] cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
            Import JSON
          </button>

          {variant === "page" && activeSave && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Resume Active
            </button>
          )}
          {variant === "page" && onBackToScoutMenu && (
            <button
              type="button"
              onClick={onBackToScoutMenu}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold uppercase tracking-wider border border-[var(--border-color)] bg-[var(--bg-secondary)] hover:border-[var(--accent-primary)] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Scout Menu
            </button>
          )}
          {variant === "page" && onBackToMainMenu && (
            <button
              type="button"
              onClick={onBackToMainMenu}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold uppercase tracking-wider border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] cursor-pointer"
            >
              <Home className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
              Main Menu
            </button>
          )}
          {variant === "modal" && onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close scout saves manager"
              className="w-9 h-9 flex items-center justify-center border border-[var(--border-color)] bg-[var(--bg-secondary)] hover:border-[var(--accent-primary)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Active Career Quick-Save & Fork Toolbar */}
      {activeSave && (onManualSave || onSaveNewCopy) && (
        <div
          className={
            variant === "modal"
              ? "px-4 sm:px-5 py-3 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shrink-0"
              : "mt-4 p-3.5 border border-[var(--border-color)] bg-[var(--bg-secondary)] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
          }
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {onManualSave && (
              <button
                type="button"
                disabled={isSavingAction}
                onClick={() => void handleSaveCurrent()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] hover:opacity-90 disabled:opacity-60 shrink-0 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                Save Current
              </button>
            )}
            <span className="text-xs text-[var(--text-secondary)] truncate hidden md:inline">
              {activeSave.profile.name} · {activeSave.seasonLabel}
            </span>
          </div>

          {onSaveNewCopy && (
            <div className="flex items-center gap-2 flex-1 sm:max-w-md justify-end">
              <input
                type="text"
                value={copyName}
                onChange={(e) => setCopyName(e.target.value)}
                placeholder={`New archive name (${activeSave.profile.name} ${activeSave.seasonLabel})`}
                className="min-h-[36px] flex-1 min-w-0 px-3 py-1.5 bg-[var(--bg-primary)] border border-[var(--border-color)] focus:border-[var(--accent-primary)] text-xs focus:outline-none"
              />
              <button
                type="button"
                disabled={isSavingAction}
                onClick={() => void handleSaveCopy()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold uppercase tracking-wider border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] disabled:opacity-60 shrink-0 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                Save As Copy
              </button>
            </div>
          )}
        </div>
      )}

      {/* Search & Sort Strip */}
      <div
        className={
          variant === "modal"
            ? "px-4 sm:px-5 py-2.5 border-b border-[var(--border-color)] bg-[var(--bg-primary)]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shrink-0"
            : "mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
        }
      >
        <div className="relative flex-1 max-w-sm">
          <Search className="w-3.5 h-3.5 text-[var(--text-secondary)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search save name, scout, club, or season..."
            className="w-full min-h-[36px] pl-8 pr-3 py-1 bg-[var(--bg-primary)] border border-[var(--border-color)] focus:border-[var(--accent-primary)] text-xs focus:outline-none"
          />
        </div>
        <div className="flex items-center gap-2">
          <label
            htmlFor={`scout-save-sort-${variant}`}
            className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]"
          >
            Sort:
          </label>
          <select
            id={`scout-save-sort-${variant}`}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            className="min-h-[36px] px-2.5 py-1 bg-[var(--bg-primary)] border border-[var(--border-color)] text-xs font-semibold focus:outline-none cursor-pointer"
          >
            <option value="RECENT">Last Saved</option>
            <option value="REP">Reputation</option>
            <option value="DOSSIERS">Dossiers Built</option>
            <option value="MATCHES">Matches Attended</option>
          </select>
        </div>
      </div>

      {notice && (
        <div
          className={`${variant === "modal" ? "mx-4 sm:mx-5 mt-3" : "mt-4"} px-3.5 py-2.5 border text-xs font-bold flex items-center justify-between gap-2 shrink-0 ${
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
            onClick={onDismissNotice}
            className="p-0.5 opacity-70 hover:opacity-100 cursor-pointer"
            aria-label="Dismiss notice"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Slots List */}
      <div
        className={
          variant === "modal"
            ? "p-4 sm:p-5 overflow-y-auto flex-1 min-h-0 space-y-3"
            : "mt-5 space-y-3"
        }
      >
        {slots.length === 0 ? (
          <div className="p-10 text-center border border-[var(--border-color)] bg-[var(--bg-secondary)]">
            <p className="text-sm text-[var(--text-secondary)]">
              No saved Scout Careers yet. Start a new career or import a backup JSON file.
            </p>
            {onStartNewCareer && (
              <button
                type="button"
                onClick={onStartNewCareer}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                New Scout Career
              </button>
            )}
          </div>
        ) : filteredSlots.length === 0 ? (
          <div className="p-8 text-center border border-[var(--border-color)] bg-[var(--bg-primary)]">
            <p className="text-xs text-[var(--text-secondary)]">
              No Scout archives match "{searchQuery}".
            </p>
          </div>
        ) : (
          filteredSlots.map((slot) => {
            const isActive = activeSave?.id === slot.id;
            const isLoading = loadingSlotId === slot.id;
            const isEditing = editingId === slot.id;
            const displayTitle = slot.slotName || slot.scoutName;

            return (
              <div
                key={slot.id}
                className={`p-4 border bg-[var(--bg-primary)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  isActive
                    ? "border-[var(--accent-primary)]/75"
                    : "border-[var(--border-color)]"
                }`}
              >
                <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
                  {slot.clubName ? (
                    <ClubLogo
                      clubName={slot.clubName}
                      className="w-10 h-10 object-contain shrink-0"
                    />
                  ) : (
                    <div className="w-10 h-10 border border-[var(--border-color)] bg-[var(--bg-secondary)] flex items-center justify-center shrink-0">
                      <Binoculars className="w-5 h-5 text-[var(--accent-primary)]" />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    {isEditing ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") void commitRename(slot.id);
                            if (e.key === "Escape") setEditingId(null);
                          }}
                          className="min-h-[34px] flex-1 min-w-0 px-2.5 py-1 bg-[var(--bg-secondary)] border border-[var(--accent-primary)] text-sm font-bold focus:outline-none"
                          autoFocus
                        />
                        <button
                          type="button"
                          onClick={() => void commitRename(slot.id)}
                          className="w-8 h-8 flex items-center justify-center bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
                          title="Save name"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="w-8 h-8 flex items-center justify-center border border-[var(--border-color)] bg-[var(--bg-secondary)] cursor-pointer"
                          title="Cancel"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-base font-bold truncate">
                          {displayTitle}
                        </span>
                        {isActive && (
                          <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--accent-primary)] font-bold">
                            Active
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(slot.id);
                            setEditValue(displayTitle);
                          }}
                          className="p-1 text-[var(--text-secondary)] hover:text-[var(--accent-primary)] cursor-pointer"
                          title="Rename save archive"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}

                    <div className="text-xs text-[var(--text-secondary)] mt-0.5">
                      {slot.slotName && slot.slotName !== slot.scoutName
                        ? `${slot.scoutName} · `
                        : ""}
                      {slot.rank} · {slot.clubName || "Independent"} ·{" "}
                      {slot.seasonLabel} ({slot.dateLabel})
                    </div>

                    <div className="text-[11px] font-mono tabular-nums text-[var(--text-secondary)] mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5">
                      <span>REP {slot.reputation}</span>
                      <span>{slot.discoveries} Dossiers</span>
                      <span>{slot.matchesAttended} Matches Attended</span>
                      <span className="inline-flex items-center gap-1 opacity-75">
                        <Clock className="w-3 h-3" />
                        {new Date(slot.updatedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0 flex-wrap justify-end">
                  {confirmDeleteId === slot.id ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmDeleteId(null);
                          void onDeleteSlot(slot.id);
                        }}
                        className="px-3 py-2 text-xs font-bold bg-red-600 hover:bg-red-500 text-white cursor-pointer"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2.5 py-2 text-xs border border-[var(--border-color)] bg-[var(--bg-secondary)] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => void onDuplicateSlot(slot)}
                        className="p-2 border border-[var(--border-color)] bg-[var(--bg-secondary)] hover:border-[var(--accent-primary)] cursor-pointer"
                        title="Duplicate save slot"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void onExportSlot(slot)}
                        className="p-2 border border-[var(--border-color)] bg-[var(--bg-secondary)] hover:border-[var(--accent-primary)] cursor-pointer"
                        title="Export JSON Backup"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(slot.id)}
                        className="p-2 border border-[var(--border-color)] bg-[var(--bg-secondary)] text-red-600 dark:text-red-400 hover:border-red-500 cursor-pointer"
                        title="Delete save"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={isLoading}
                        onClick={() => void onLoadSlot(slot)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] hover:opacity-90 disabled:opacity-60 cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        {isLoading ? "Loading..." : isActive ? "Resume" : "Load"}
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );

  if (variant === "modal") {
    return (
      <div
        className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
        aria-label="Scout Saves Manager"
      >
        {content}
      </div>
    );
  }

  return (
    <div className="scout-theme-shell w-full h-full overflow-y-auto p-6">
      {content}
    </div>
  );
};
