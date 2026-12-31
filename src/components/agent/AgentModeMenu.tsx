import React from "react";
import {
  Play,
  FileText,
  Database,
  Settings,
  ArrowLeft,
  PlusCircle,
  Briefcase,
  ChevronRight,
  Users,
  TrendingUp,
  Calendar,
} from "lucide-react";
import { AgentCareerSave } from "../../types/agentCareer";
import { MODE_ARTWORK } from "../../utils/tutorials";

interface Props {
  hasActiveSave: boolean;
  activeSave?: AgentCareerSave | null;
  savedSlotsCount?: number;
  onContinue: () => void;
  onNew: () => void;
  onLoad: () => void;
  onDatabase: () => void;
  onSettings: () => void;
  onExit: () => void;
}

export const AgentModeMenu: React.FC<Props> = ({
  hasActiveSave,
  activeSave,
  savedSlotsCount = 0,
  onContinue,
  onNew,
  onLoad,
  onDatabase,
  onSettings,
  onExit,
}) => {
  const activeClientCount = (activeSave?.clients || []).filter((c) => c.status === "ACTIVE").length;
  const fundsM = activeSave?.agent?.funds ? (activeSave.agent.funds / 1_000_000).toFixed(2) : null;
  const rep = activeSave?.agent?.reputation;

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-8 bg-[var(--bg-primary)] relative min-h-[100dvh] overflow-y-auto text-[var(--text-primary)]">
      {/* Subtle editorial backdrop */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-[0.035] dark:opacity-[0.08] pointer-events-none"
        style={{ backgroundImage: `url(${MODE_ARTWORK.agent_career})` }}
      />

      <div className="relative z-10 w-full max-w-2xl space-y-6 panel-enter">
        {/* Top Return Bar */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] hover:text-[var(--text-primary)] px-3 py-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-secondary)] transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Main Menu</span>
          </button>

          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
            Football Representation Suite
          </span>
        </div>

        {/* Executive Masthead */}
        <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-5 border-b border-[var(--border-color)]">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-amber-500/15 border border-amber-500/35 text-amber-600 dark:text-amber-400 shrink-0">
              <Briefcase className="w-7 h-7 stroke-[2.2]" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-amber-600 dark:text-amber-400">
                Global Football Pyramid · 66 Divisions (Tiers 1–7)
              </div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[var(--text-primary)] mt-0.5">
                Agent Career Mode
              </h1>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
                Represent players from Step 3 non-league grounds to Champions League finals, negotiate multi-club transfers, and build a global agency.
              </p>
            </div>
          </div>

          {/* Active Career Resume Block (if available) */}
          {hasActiveSave && activeSave && (
            <button
              type="button"
              onClick={onContinue}
              className="group w-full p-4 sm:p-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-left flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors card-interactive"
            >
              <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                <div className="w-11 h-11 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                  <Play className="w-5 h-5 fill-white" />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-100">
                    Continue Active Career
                  </div>
                  <div className="text-base sm:text-lg font-extrabold tracking-tight truncate">
                    {activeSave.agent?.agencyName || activeSave.agent?.name || "Active Agency"}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-emerald-50/90 font-mono tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {activeSave.dateString || `Season ${activeSave.currentYear}`}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      {activeClientCount} Clients
                    </span>
                    {fundsM !== null && <span>€{fundsM}M Funds</span>}
                    {typeof rep === "number" && (
                      <span className="inline-flex items-center gap-1">
                        <TrendingUp className="w-3 h-3" />
                        Rep {rep}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 shrink-0 self-end sm:self-center group-hover:translate-x-1 transition-transform" />
            </button>
          )}

          {/* Primary Actions Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={onNew}
              className="group p-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-left flex items-center justify-between gap-3 transition-colors card-interactive"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-slate-950/10 flex items-center justify-center shrink-0">
                  <PlusCircle className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-extrabold uppercase tracking-wide leading-tight">
                    New Agent Career
                  </div>
                  <div className="text-xs text-slate-900/85 font-medium mt-0.5 truncate">
                    Launch an independent or firm career
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 shrink-0 group-hover:translate-x-0.5 transition-transform" />
            </button>

            <button
              type="button"
              onClick={onLoad}
              className="group p-4 rounded-xl bg-[var(--bg-primary)] hover:bg-[var(--bg-tertiary)] border border-[var(--border-color)] hover:border-indigo-500/50 text-left flex items-center justify-between gap-3 transition-colors card-interactive"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-extrabold text-[var(--text-primary)] uppercase tracking-wide">
                    Load Save File{savedSlotsCount > 0 ? ` (${savedSlotsCount})` : ""}
                  </div>
                  <div className="text-xs text-[var(--text-muted)] mt-0.5 truncate">
                    Multi-slot agency archives, export &amp; import
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[var(--text-muted)] shrink-0 group-hover:translate-x-0.5 transition-transform" />
            </button>

            <button
              type="button"
              onClick={onDatabase}
              className="group p-4 rounded-xl bg-[var(--bg-primary)] hover:bg-[var(--bg-tertiary)] border border-[var(--border-color)] hover:border-cyan-500/50 text-left flex items-center justify-between gap-3 transition-colors card-interactive"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-600 dark:text-cyan-400 shrink-0">
                  <Database className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-extrabold text-[var(--text-primary)] uppercase tracking-wide">
                    Database Explorer
                  </div>
                  <div className="text-xs text-[var(--text-muted)] mt-0.5 truncate">
                    Browse clubs, lower tiers & wonderkids
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[var(--text-muted)] shrink-0 group-hover:translate-x-0.5 transition-transform" />
            </button>

            <button
              type="button"
              onClick={onSettings}
              className="group p-4 rounded-xl bg-[var(--bg-primary)] hover:bg-[var(--bg-tertiary)] border border-[var(--border-color)] hover:border-[var(--theme-accent)]/50 text-left flex items-center justify-between gap-3 transition-colors card-interactive"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-[var(--bg-tertiary)] border border-[var(--border-color)] flex items-center justify-center text-[var(--text-secondary)] shrink-0">
                  <Settings className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-extrabold text-[var(--text-primary)] uppercase tracking-wide">
                    Settings
                  </div>
                  <div className="text-xs text-[var(--text-muted)] mt-0.5 truncate">
                    Realism, difficulty & display themes
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[var(--text-muted)] shrink-0 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
