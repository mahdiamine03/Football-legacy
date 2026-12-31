import React from "react";
import { Award, ArrowRight, CheckCircle2, TrendingUp, Trophy, X } from "lucide-react";
import type { ScoutCareerSave, WorldEvolutionRecord } from "../../types/scoutCareer";
import { SCOUT_RANK_META } from "../../engine/ScoutCareerEngine";
import { ClubLogo } from "../ClubLogo";

interface Props {
  save: ScoutCareerSave;
  record?: WorldEvolutionRecord;
  previousSeasonLabel: string;
  onClose: () => void;
}

export const ScoutSeasonReviewModal: React.FC<Props> = ({
  save,
  record,
  previousSeasonLabel,
  onClose,
}) => {
  const rankMeta = SCOUT_RANK_META[save.profile.rank];
  const totalDossiers = Object.keys(save.knowledge || {}).length;
  const stage4Dossiers = Object.values(save.knowledge || {}).filter(
    (k) => k.knowledgeStage >= 4,
  ).length;
  const champions = (record?.champions || []).slice(0, 8);
  const promotions = (record?.promotions || []).slice(0, 6);
  const relegations = (record?.relegations || []).slice(0, 6);

  return (
    <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-3 sm:p-6">
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col border border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-primary)] overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] flex items-start justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--accent-primary)]">
              End of Campaign Digest · {previousSeasonLabel}
            </div>
            <h2 className="text-lg sm:text-xl font-black tracking-tight mt-0.5 flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-500 shrink-0" />
              Season Complete — Welcome to {save.seasonLabel}
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              {record?.headline ||
                "Global tables finalized, promotions and relegations applied, and youth academy cohorts refreshed."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 border border-[var(--border-color)] hover:border-[var(--accent-primary)] shrink-0 cursor-pointer"
            aria-label="Close season review"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Scout Career Snapshot */}
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-2.5 flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
              Your Scouting Career Summary
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="p-3 border border-[var(--border-color)] bg-[var(--bg-secondary)]">
                <div className="text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                  Reputation
                </div>
                <div className="text-xl font-black font-mono tabular-nums mt-0.5">
                  {save.profile.reputation}
                </div>
                <div className="text-[10px] text-[var(--accent-primary)] truncate">
                  {rankMeta?.shortLabel || save.profile.rank}
                </div>
              </div>
              <div className="p-3 border border-[var(--border-color)] bg-[var(--bg-secondary)]">
                <div className="text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                  Accuracy
                </div>
                <div className="text-xl font-black font-mono tabular-nums text-emerald-600 dark:text-emerald-400 mt-0.5">
                  {save.profile.accuracyScore}%
                </div>
                <div className="text-[10px] text-[var(--text-secondary)]">
                  Seasons: {save.profile.seasonsCompleted}
                </div>
              </div>
              <div className="p-3 border border-[var(--border-color)] bg-[var(--bg-secondary)]">
                <div className="text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                  Dossiers Built
                </div>
                <div className="text-xl font-black font-mono tabular-nums mt-0.5">
                  {totalDossiers}
                </div>
                <div className="text-[10px] text-[var(--text-secondary)]">
                  {stage4Dossiers} full Stage 4
                </div>
              </div>
              <div className="p-3 border border-[var(--border-color)] bg-[var(--bg-secondary)]">
                <div className="text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                  Matches Scouted
                </div>
                <div className="text-xl font-black font-mono tabular-nums mt-0.5">
                  {save.stats?.matchesAttended || 0}
                </div>
                <div className="text-[10px] font-mono tabular-nums text-[var(--text-secondary)]">
                  €{(save.profile.travelBudget || 0).toLocaleString()} left
                </div>
              </div>
            </div>
          </div>

          {/* Domestic & Global Champions */}
          {champions.length > 0 && (
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-2 flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-amber-500" />
                League Champions ({previousSeasonLabel})
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {champions.map((ch) => (
                  <div
                    key={`${ch.league}-${ch.club}`}
                    className="px-3 py-2 border border-[var(--border-color)] bg-[var(--bg-secondary)] flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <ClubLogo clubName={ch.club} year={save.currentDate.year} className="w-5 h-5 object-contain shrink-0" />
                      <span className="font-bold truncate">{ch.club}</span>
                    </div>
                    <span className="text-[10px] font-mono text-[var(--text-secondary)] truncate max-w-[48%]">
                      {ch.league}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Promotions & Relegations */}
          {(promotions.length > 0 || relegations.length > 0) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {promotions.length > 0 && (
                <div className="p-3 border border-[var(--border-color)] bg-[var(--bg-secondary)] space-y-1.5">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    Promotions ({record?.promotions.length || promotions.length})
                  </div>
                  <div className="space-y-1 text-xs">
                    {promotions.map((p, idx) => (
                      <div key={idx} className="truncate text-[var(--text-primary)]">
                        {p}
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {relegations.length > 0 && (
                <div className="p-3 border border-[var(--border-color)] bg-[var(--bg-secondary)] space-y-1.5">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                    Relegations ({record?.relegations.length || relegations.length})
                  </div>
                  <div className="space-y-1 text-xs">
                    {relegations.map((r, idx) => (
                      <div key={idx} className="truncate text-[var(--text-primary)]">
                        {r}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="p-3 border border-[var(--border-color)] bg-[var(--bg-secondary)] flex items-start gap-2.5 text-xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            <div className="text-[var(--text-secondary)]">
              Transfer ledger updated, U18 academy intakes added to global clubs, and player valuations recalibrated for{" "}
              <strong className="text-[var(--text-primary)]">{save.seasonLabel}</strong>.
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-[var(--border-color)] bg-[var(--bg-secondary)] flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] hover:opacity-90 cursor-pointer"
          >
            Continue to {save.seasonLabel}
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
