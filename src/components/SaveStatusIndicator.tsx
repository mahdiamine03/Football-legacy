import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  AlertTriangle,
  HardDrive,
  RefreshCw,
  Save,
  FolderSync,
  Check,
  Home,
  BookOpen,
  Layers,
  History,
  Compass,
  Trophy,
  Briefcase,
  Brain,
  Award,
  Settings,
  Sparkles,
  Clock,
  Activity,
} from "lucide-react";
import {
  TourFlagIcon,
  SaveVaultIcon,
  SaveSyncedIcon,
  HomeStadiumIcon,
  SystemsCodexIcon,
  ArchiveTrophyIcon,
  SettingsDialIcon,
  AgentBriefcaseIcon,
  ScoutLensIcon,
  GuideCompassIcon,
  SimLabIcon,
} from "./TacticalIcons";
import {
  SaveStatusState,
  getSaveStatus,
  subscribeSaveStatus,
  reconnectOrSaveNow,
} from "../utils/storage";
import { playSound } from "../utils/audio";

interface SaveStatusProps {
  onRestoredFromBackup?: () => void;
  onNotify?: (message: string, type?: "info" | "success" | "warning") => void;
  compact?: boolean;
}

export const SaveStatusIndicator: React.FC<SaveStatusProps> = ({
  onRestoredFromBackup,
  onNotify,
  compact = false,
}) => {
  const [statusState, setStatusState] = useState<SaveStatusState>(() =>
    getSaveStatus(),
  );
  const [isBusy, setIsBusy] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    return subscribeSaveStatus((next) => {
      setStatusState(next);
    });
  }, []);

  const handleActionClick = async (forcePromptFile = false) => {
    if (isBusy) return;
    setIsBusy(true);
    try {
      const ok = await reconnectOrSaveNow(
        forcePromptFile,
        onRestoredFromBackup,
      );
      if (ok) {
        playSound("save_chime");
        setJustSaved(true);
        setTimeout(() => setJustSaved(false), 1800);
        const latest = getSaveStatus();
        if (latest.mode === "local_file" && latest.fileName) {
          onNotify?.(`Synced career data to ${latest.fileName}`, "success");
        } else {
          onNotify?.("Career progress saved to browser & backup store", "success");
        }
      } else if (statusState.status === "permission_needed") {
        playSound("fail");
        onNotify?.(
          "Write permission was not granted for the local save file.",
          "warning",
        );
      }
    } finally {
      setIsBusy(false);
    }
  };

  const formattedTime = statusState.lastSavedAt
    ? new Date(statusState.lastSavedAt).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  const isLocalFile = statusState.mode === "local_file";
  const isSaving = statusState.status === "saving" || isBusy;
  const needsReconnect =
    isLocalFile &&
    (statusState.status === "permission_needed" ||
      statusState.status === "disconnected");

  const stampTone = needsReconnect
    ? "bg-amber-500/12 border-amber-500/45 text-amber-800 dark:text-amber-300"
    : isSaving
      ? "bg-sky-500/12 border-sky-500/35 text-sky-800 dark:text-sky-300"
      : "bg-emerald-500/10 border-emerald-600/30 text-emerald-800 dark:text-emerald-300";

  return (
    <div className="inline-flex items-center gap-1.5 text-xs font-sans">
      {/* Architectural Sync Seal (replaces generic candy dot pill) */}
      <div
        className={`fl-status-stamp ${stampTone}`}
        title={
          isLocalFile && statusState.fileName
            ? `Synced to ${statusState.fileName}`
            : "Automatic local & backup storage is active"
        }
      >
        {needsReconnect ? (
          <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" strokeWidth={2} />
        ) : isSaving ? (
          <RefreshCw className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 animate-spin shrink-0" strokeWidth={2} />
        ) : isLocalFile ? (
          <FolderSync className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" strokeWidth={2} />
        ) : (
          <SaveSyncedIcon className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
        )}

        <span className="font-bold tracking-tight whitespace-nowrap text-[11px]">
          {needsReconnect
            ? statusState.status === "permission_needed"
              ? "Permission Needed"
              : "File Disconnected"
            : isSaving
              ? "Saving"
              : isLocalFile
                ? "File Synced"
                : "Saved"}
        </span>

        {!compact && formattedTime && !needsReconnect && (
          <span className="hidden xs:inline-flex items-center text-[10px] font-mono opacity-80 tabular-nums border-l border-current/25 pl-1.5">
            {formattedTime}
          </span>
        )}
      </div>

      {/* Quick Save / Reconnect Trigger */}
      {needsReconnect ? (
        <button
          type="button"
          onClick={() => handleActionClick(true)}
          disabled={isBusy}
          className="fl-btn fl-btn-compact bg-amber-500 hover:bg-amber-400 border-amber-600 text-slate-950 font-bold"
          title="Grant write access and sync your career save to disk"
        >
          <HardDrive className="w-3.5 h-3.5" strokeWidth={2} />
          <span>Reconnect</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => handleActionClick(false)}
          disabled={isBusy}
          className="fl-btn fl-btn-compact"
          title="Save all career progress immediately"
        >
          {justSaved ? (
            <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" strokeWidth={2.4} />
          ) : (
            <SaveVaultIcon className="w-3.5 h-3.5 text-[var(--text-primary)]" />
          )}
          <span className="hidden sm:inline">{justSaved ? "Synced" : "Save"}</span>
        </button>
      )}
    </div>
  );
};

interface ModeDescriptor {
  label: string;
  section: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  accentClass: string;
  wide?: boolean;
}

const MODE_META: Record<string, ModeDescriptor> = {
  MENU: {
    label: "Football Legacy",
    section: "Hub",
    icon: HomeStadiumIcon,
    accentClass: "text-[var(--text-primary)]",
  },
  GUIDE: {
    label: "Field Guide",
    section: "Handbook",
    icon: SystemsCodexIcon,
    accentClass: "text-[var(--text-primary)]",
  },
  DRAFTING: {
    label: "Player Draft",
    section: "Scouting Room",
    icon: Layers,
    accentClass: "text-[var(--theme-accent)]",
  },
  WHAT_IF_PREVIEW: {
    label: "What-If Timeline",
    section: "Scenario",
    icon: Sparkles,
    accentClass: "text-[var(--theme-accent)]",
  },
  TIME_TRAVEL_SELECT: {
    label: "Time Travel",
    section: "Era Archive",
    icon: History,
    accentClass: "text-[var(--theme-accent)]",
  },
  TIME_TRAVEL_PREVIEW: {
    label: "Time Travel",
    section: "Scenario",
    icon: Clock,
    accentClass: "text-[var(--theme-accent)]",
  },
  JOURNEY_CHOICE: {
    label: "Scouting Report",
    section: "Career Launch",
    icon: CheckCircle2,
    accentClass: "text-emerald-600 dark:text-emerald-400",
  },
  SIMULATING: {
    label: "Match Engine",
    section: "Live Sim",
    icon: SimLabIcon,
    accentClass: "text-[var(--text-primary)]",
  },
  RESULTS: {
    label: "Career Summary",
    section: "Player Record",
    icon: Award,
    accentClass: "text-[var(--theme-accent)]",
  },
  CAREER_JOURNEY: {
    label: "Career Journey",
    section: "Active Career",
    icon: SimLabIcon,
    accentClass: "text-[var(--text-primary)]",
    wide: true,
  },
  AGENT_CAREER: {
    label: "Agent Career",
    section: "Agency HQ",
    icon: AgentBriefcaseIcon,
    accentClass: "text-[var(--text-primary)]",
    wide: true,
  },
  SCOUT_CAREER: {
    label: "Scout Career",
    section: "Recruitment Desk",
    icon: ScoutLensIcon,
    accentClass: "text-[var(--text-primary)]",
    wide: true,
  },
  QUIZ: {
    label: "Football Quiz",
    section: "Knowledge Arena",
    icon: Brain,
    accentClass: "text-[var(--theme-accent)]",
  },
  HALL_OF_FAME: {
    label: "Hall of Fame",
    section: "Museum",
    icon: ArchiveTrophyIcon,
    accentClass: "text-[var(--text-primary)]",
  },
  WORLD_RECORDS: {
    label: "World Records",
    section: "Global Benchmarks",
    icon: ArchiveTrophyIcon,
    accentClass: "text-[var(--text-primary)]",
  },
  FRIVOLITIES: {
    label: "Football Quirks",
    section: "Archive",
    icon: GuideCompassIcon,
    accentClass: "text-[var(--text-primary)]",
  },
  SETTINGS: {
    label: "Settings",
    section: "Preferences",
    icon: SettingsDialIcon,
    accentClass: "text-[var(--text-primary)]",
  },
};

interface ModernUtilityBarProps {
  gameState: string;
  onRestoredFromBackup?: () => void;
  onNotify?: (message: string, type?: "info" | "success" | "warning") => void;
  onReplayTutorial?: () => void;
  tutorialLabel?: string;
}

export const ModernUtilityBar: React.FC<ModernUtilityBarProps> = ({
  gameState,
  onRestoredFromBackup,
  onNotify,
  onReplayTutorial,
  tutorialLabel = "Tutorial",
}) => {
  const meta = MODE_META[gameState] || MODE_META.MENU;
  const Icon = meta.icon;
  return (
    <div className="w-full shrink-0 border-b border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-primary)] sticky top-0 z-30 transform-gpu">
      <div className="w-full px-3 sm:px-4 lg:px-6 h-11 flex items-center justify-between gap-3">
        {/* Left Context Emblem */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="fl-icon-chip w-7 h-7 border border-[var(--border-color)] bg-[var(--bg-secondary)] shrink-0">
            <Icon className={`w-4 h-4 ${meta.accentClass}`} strokeWidth={1.9} />
          </div>
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xs sm:text-[13px] font-bold tracking-tight text-[var(--text-primary)] truncate">
              {meta.label}
            </span>
            <span aria-hidden="true" className="hidden sm:inline text-[var(--text-faint)] text-[10px]">
              /
            </span>
            <span className="hidden sm:inline text-[11px] font-medium text-[var(--text-muted)] truncate">
              {meta.section}
            </span>
          </div>
        </div>

        {/* Right Replay Tutorial + Save Seal & Sync Action */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {onReplayTutorial && (
            <button
              type="button"
              onClick={() => {
                playSound("click");
                onReplayTutorial();
              }}
              className="fl-btn fl-btn-compact"
              title="Replay interactive visual tutorial for this screen"
            >
              <TourFlagIcon className="w-3.5 h-3.5 text-[var(--text-primary)] shrink-0" />
              <span className="hidden sm:inline">{tutorialLabel}</span>
            </button>
          )}
          <div aria-hidden="true" className="hidden sm:block h-4 w-px bg-[var(--border-color)] mx-0.5" />
          <SaveStatusIndicator
            onRestoredFromBackup={onRestoredFromBackup}
            onNotify={onNotify}
          />
        </div>
      </div>
    </div>
  );
};
