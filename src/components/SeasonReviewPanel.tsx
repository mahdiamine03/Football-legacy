import { getCurrency } from "../utils/currency";
import React, { useState } from "react";
import { AwardBadge } from "./AwardBadge";
import { motion, AnimatePresence } from "motion/react";
import { CustomPlayer, JourneyState, SeasonResult } from "../types";
import { ChevronRight, Heart, Trophy, Star, TrendingUp, Activity, Award, Film, History, Users, Globe, BarChart2, ArrowRightLeft, Calendar, MapPin } from "lucide-react";
import { PlayerAvatar } from "./PlayerAvatar";
import { CompetitionLogo } from "./CompetitionLogo";
import { ClubLogo } from "./ClubLogo";
import {
  getOvrBenchmark,
  getPotentialValue,
  getPotentialTier,
  getLeagueAndClubStandard,
} from "../utils/ovrSystem";
import { formatSalaryYearly, formatTransferFee } from "../utils/contractFormatter";
import { PositionStatsSpotlight } from "./PositionStatsSpotlight";
import { DetailedSeasonStatsModal } from "./DetailedSeasonStatsModal";
import { ScrollableTabs } from "./ScrollableTabs";
import { getSofascoreBadgeStyle, formatSofascoreRating } from "../utils/sofascoreRating";
import { getSeasonStatLeaders } from "../utils/statLeaders";
import { StatLeaderStrip } from "./StatLeaderBadge";

interface Props {
  player: CustomPlayer;
  state: JourneyState;
  season: SeasonResult;
  reviewTab: "overview" | "awards" | "documentary" | "timeline" | "world";
  setReviewTab: (tab: "overview" | "awards" | "documentary" | "timeline" | "world") => void;
  showRetireConfirm: boolean;
  setShowRetireConfirm: (show: boolean) => void;
  handleManualRetire: () => void;
  advanceToNext: () => void;
  playSound: (sound: string) => void;
}

export function SeasonReviewPanel({
  player,
  state,
  season,
  reviewTab,
  setReviewTab,
  showRetireConfirm,
  setShowRetireConfirm,
  handleManualRetire,
  advanceToNext,
  playSound,
}: Props) {
  const [showDetailedModal, setShowDetailedModal] = useState(false);
  const reviewContentScrollRef = React.useRef<HTMLDivElement>(null);
  const previousSeason = state.careerSeasons.length > 1 ? state.careerSeasons[state.careerSeasons.length - 2] : null;
  const isBallonDorWinner = season.individualAwards?.includes("Ballon d'Or");
  const totalApps = season.matches ?? season.appearances ?? 0;

  React.useEffect(() => {
    if (reviewContentScrollRef.current) {
      reviewContentScrollRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [reviewTab]);

  return (
    <motion.div
      key="review"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
      className="paper-bg border border-[var(--border-color)] rounded-xl shadow-xs flex flex-col w-full lg:h-full lg:min-h-0 overflow-hidden relative z-10"
    >
      <DetailedSeasonStatsModal
        season={season}
        playerClub={state.club}
        playerNation={player.nation}
        playerName={player.name}
        isOpen={showDetailedModal}
        onClose={() => setShowDetailedModal(false)}
      />

      {/* Compact Editorial Header */}
      <div className="px-4 sm:px-5 py-3 border-b border-[var(--border-color)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 shrink-0 relative z-10">
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
            <h2 className="text-lg sm:text-xl font-display tracking-wide uppercase font-black text-[var(--text-primary)] leading-tight truncate">
              {season.seasonStory?.title || "Season Complete"}
            </h2>
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[var(--text-faint)] tabular-nums shrink-0">
              {season.year} Season
            </span>
          </div>
          <p className="text-[var(--text-muted)] text-xs italic truncate mt-0.5">
            &ldquo;{season.seasonStory?.storyline || "Review your performance"}&rdquo;
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              playSound("tick");
              setShowDetailedModal(true);
            }}
            className="min-h-[32px] px-3 py-1.5 rounded-lg text-[11px] font-black bg-amber-500 hover:bg-amber-400 text-slate-950 uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <BarChart2 className="w-3.5 h-3.5 shrink-0" />
            <span>Detailed Stats</span>
          </button>
        </div>
      </div>

      {/* Slim 1-Row Executive Telemetry Strip (zero nested cards) */}
      <div className="grid grid-cols-3 lg:grid-cols-6 divide-x divide-y lg:divide-y-0 divide-[var(--border-color)] border-b border-[var(--border-color)] paper-darker shrink-0 relative z-10 tabular-nums">
        <div className="px-3 py-1.5 min-w-0">
          <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-[var(--text-muted)] block truncate">
            Output
          </span>
          <span className="text-xs font-black font-mono text-[var(--text-primary)] truncate block">
            {totalApps}A · {season.goals || 0}G / {season.assists || 0}A
          </span>
        </div>
        <div className="px-3 py-1.5 min-w-0">
          <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-[var(--text-muted)] block truncate">
            Avg Rating
          </span>
          <span className="text-xs font-black font-mono text-[var(--theme-accent)] truncate block">
            {formatSofascoreRating(season.averageRating || 7.0)} / 10
          </span>
        </div>
        <div className="px-3 py-1.5 min-w-0">
          <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-[var(--text-muted)] block truncate">
            OVR Delta
          </span>
          <span className="text-xs font-black font-mono text-[var(--text-primary)] truncate block">
            {season.ovr || state.ovr}{" "}
            {season.ovrChange ? (
              <span className={season.ovrChange > 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}>
                ({season.ovrChange > 0 ? `+${season.ovrChange}` : season.ovrChange})
              </span>
            ) : (
              <span className="text-[var(--text-muted)]">(±0)</span>
            )}
          </span>
        </div>
        <div className="px-3 py-1.5 min-w-0">
          <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-[var(--text-muted)] block truncate">
            League Finish
          </span>
          <span className="text-xs font-black font-mono text-[var(--text-primary)] truncate block" title={season.leagueFinish ? `#${season.leagueFinish} in ${season.league}` : season.league || state.club?.league}>
            {season.leagueFinish ? `#${season.leagueFinish} · ${season.league}` : season.league || state.club?.league}
          </span>
        </div>
        <div className="px-3 py-1.5 min-w-0">
          <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-[var(--text-muted)] block truncate">
            Honors
          </span>
          <span className="text-xs font-black font-mono text-amber-700 dark:text-amber-400 truncate block">
            {(season.trophies?.length || 0) + (season.individualAwards?.length || 0) > 0
              ? `${season.trophies?.length || 0} Team · ${season.individualAwards?.length || 0} Indiv.`
              : "None"}
          </span>
        </div>
        <div className="px-3 py-1.5 min-w-0">
          <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-[var(--text-muted)] block truncate">
            Contract
          </span>
          <span className="text-xs font-black font-mono text-[var(--text-primary)] truncate block">
            {state.contractYearsLeft !== undefined
              ? `${state.contractYearsLeft} Yr${state.contractYearsLeft === 1 ? "" : "s"} Left`
              : "Active Deal"}
          </span>
        </div>
      </div>

      {/* Leading Stat Signs Banner (only when player leads at least one stat) */}
      {(() => {
        const leaderSignals = getSeasonStatLeaders(season);
        if (leaderSignals.length === 0) return null;
        return (
          <div className="px-4 sm:px-5 py-2 border-b border-[var(--border-color)] bg-amber-500/8 flex flex-wrap items-center gap-2 shrink-0">
            <span className="text-[10px] font-black uppercase tracking-wider text-amber-700 dark:text-amber-300">
              Leading Stats:
            </span>
            <StatLeaderStrip signals={leaderSignals} />
          </div>
        );
      })()}

      {/* Full-Width Compact Tab Bar */}
      <div className="px-4 sm:px-5 py-2 border-b border-[var(--border-color)] shrink-0 relative z-10">
        <ScrollableTabs containerClassName="w-full" className="gap-1.5" showButtons={true}>
          {[
            { id: "overview", label: "Stats Review", icon: Activity },
            { id: "awards", label: "Awards Night", icon: Trophy },
            { id: "documentary", label: "Documentary", icon: Film },
            { id: "timeline", label: "Memories", icon: History },
            { id: "world", label: "World", icon: Globe },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                playSound("tick");
                setReviewTab(tab.id as any);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                reviewTab === tab.id
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "paper-darker text-[var(--text-muted)] border border-[var(--border-color)] hover:text-[var(--text-primary)]"
              }`}
            >
              <tab.icon className="w-3.5 h-3.5 shrink-0" />
              <span>{tab.label}</span>
            </button>
          ))}
        </ScrollableTabs>
      </div>

      {/* Generous Scrollable Review Body */}
      <div
        ref={reviewContentScrollRef}
        className="flex-1 min-h-[260px] overflow-y-auto overscroll-contain custom-scrollbar px-4 sm:px-5 py-3.5 sm:py-4 relative z-10 [contain:layout_style]"
      >
        <AnimatePresence mode="wait">
          {reviewTab === "overview" && (
            <motion.div
              key="overview"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.14 }}
              className="space-y-4 pb-3"
            >
              {/* OVR & Potential Development Ledger */}
              <div className="p-4 paper-darker border border-[var(--border-color)] rounded-xl relative overflow-hidden flex flex-col xl:flex-row xl:items-center gap-4 justify-between">
                <div className="flex items-center gap-3.5 relative z-10 min-w-0">
                  <div className="relative w-16 h-16 rounded-xl paper-bg border border-[var(--border-color)] flex flex-col items-center justify-center shrink-0">
                    <span className="text-2xl font-black font-display tracking-wide uppercase text-[var(--text-primary)] leading-none tabular-nums">
                      {season.ovr || state.ovr || 75}
                    </span>
                    <span className="text-[9px] uppercase font-extrabold tracking-wider text-[var(--text-muted)] mt-1">
                      OVR
                    </span>
                    {season.ovrChange !== undefined && season.ovrChange !== 0 && (
                      <div
                        className={`absolute -top-2 -right-2 px-1.5 py-0.5 rounded text-[10px] font-black shadow-xs font-mono tabular-nums ${
                          season.ovrChange > 0
                            ? "bg-emerald-600 text-white"
                            : "bg-rose-600 text-white"
                        }`}
                      >
                        {season.ovrChange > 0 ? "+" : ""}
                        {season.ovrChange}
                      </div>
                    )}
                  </div>
                  <div className="text-left min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] font-mono font-bold uppercase tracking-wider mb-0.5">
                      {(() => {
                        const bench = getOvrBenchmark(season.ovr || state.ovr || 75, player.position);
                        return <span className="text-emerald-700 dark:text-emerald-400">{bench.shortBadge}</span>;
                      })()}
                      {(season.seasonGrade || season.seasonReview?.grade) && (
                        <>
                          <span aria-hidden="true" className="text-[var(--text-faint)]">·</span>
                          <span className="text-indigo-700 dark:text-indigo-400">
                            Grade {season.seasonGrade || season.seasonReview?.grade}
                          </span>
                        </>
                      )}
                      {season.seasonReputation && (
                        <>
                          <span aria-hidden="true" className="text-[var(--text-faint)]">·</span>
                          <span className="text-sky-700 dark:text-sky-400">
                            {season.seasonReputation}
                          </span>
                        </>
                      )}
                    </div>
                    <h4 className="text-[var(--text-primary)] font-black text-base sm:text-lg font-display tracking-wide uppercase leading-tight">
                      {season.devMilestone || "Developing"}
                      {season.ovrChange !== undefined && season.ovrChange > 0 && (
                        <span className="ml-2 text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400">
                          +{season.ovrChange} Growth
                        </span>
                      )}
                    </h4>
                    <p className="text-[var(--text-muted)] text-xs mt-0.5">
                      Current career milestone following seasonal performance evaluations.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2.5 justify-start xl:justify-end text-left w-full xl:w-auto relative z-10 tabular-nums">
                  {(() => {
                    const currentOvrVal = season.ovr || state.ovr || 75;
                    const dynPotVal = Math.round(
                      player.hiddenAttributes?.dynamicPotential ||
                        state.dynamicPotential ||
                        getPotentialValue({ ...player, ovr: currentOvrVal, age: season.age || state.age })
                    );
                    const dynPotTier = getPotentialTier(dynPotVal);
                    const leagueStd = getLeagueAndClubStandard(state.club, season.year);
                    return (
                      <>
                        <div className="paper-bg px-3 py-2 rounded-lg border border-[var(--border-color)] shrink-0">
                          <p className="text-[9px] text-[var(--text-muted)] font-mono font-bold uppercase tracking-wider leading-none mb-1">
                            Dynamic Potential
                          </p>
                          <p className="text-xs font-black text-amber-700 dark:text-amber-400 font-display tracking-wide uppercase flex items-center gap-1.5">
                            <span>{dynPotTier}</span>
                            <span className="text-[11px] font-mono text-[var(--text-primary)]">
                              · {dynPotVal} POT
                            </span>
                          </p>
                        </div>
                        <div className="paper-bg px-3 py-2 rounded-lg border border-[var(--border-color)] shrink-0">
                          <p className="text-[9px] text-[var(--text-muted)] font-mono font-bold uppercase tracking-wider leading-none mb-1">
                            {leagueStd.leagueName} Benchmark
                          </p>
                          <p className="text-xs font-mono font-bold text-[var(--text-primary)]">
                            League {leagueStd.leagueStrength} · Club XI {leagueStd.clubExpectedOvr}
                          </p>
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>

              {/* Core Stats Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 gap-2.5 sm:gap-3">
                {season.ovrChange !== undefined && season.ovrChange !== 0 && (
                  <StatCard 
                    label="Overall Growth" 
                    value={`${season.ovrChange > 0 ? "+" : ""}${season.ovrChange} OVR`} 
                    highlight={season.ovrChange > 0} 
                  />
                )}
                <StatCard 
                  label="Matches (Starts)" 
                  value={season.starts !== undefined ? `${season.matches} (${season.starts} starts)` : season.matches} 
                />
                <StatCard label="Goals" value={season.goals} />
                <StatCard label="Assists" value={season.assists} />
                {["RW", "LW", "RM", "LM", "AM", "CAM", "ST", "CF"].includes(player.position || "") && season.dribbles !== undefined && (
                  <StatCard label="Dribbles" value={season.dribbles} />
                )}
                <StatCard label="Sofascore Rating" value={formatSofascoreRating(season.averageRating)} isRating={true} />
                {season.highestMatchRating !== undefined && season.highestMatchRating > 0 && (
                  <StatCard label="Peak Match Rtg" value={formatSofascoreRating(season.highestMatchRating)} isRating={true} />
                )}
                {season.perfectTenMatches !== undefined && season.perfectTenMatches > 0 && (
                  <StatCard label="10.0 Perfect Games" value={`★ ${season.perfectTenMatches}`} />
                )}
                {season.motms !== undefined && season.motms > 0 && (
                  <StatCard label="Man of the Match" value={season.motms} />
                )}
                {season.daysInjured !== undefined && season.daysInjured > 0 && (
                  <StatCard label="🚑 Days Injured" value={season.daysInjured} highlight={true} />
                )}
                <StatCard label="Pass Acc" value={`${season.passAccuracy}%`} />
                {["CB", "LB", "RB", "LWB", "RWB", "CDM", "DM", "CM"].includes(player.position || "") && season.tackles !== undefined && (
                  <StatCard label="Tackles" value={season.tackles} />
                )}
                {["CB", "CDM", "DM"].includes(player.position || "") && season.interceptions !== undefined && (
                  <StatCard label="Interceptions" value={season.interceptions} />
                )}
                {season.cleanSheets > 0 && (
                  <StatCard label="Clean Sheets" value={season.cleanSheets} />
                )}
                {season.saves !== undefined && season.saves > 0 && (
                  <StatCard label="Saves" value={season.saves} />
                )}
              </div>

              {/* Mid-Season Transfer Stint Breakdown (if transferred in January) */}
              {((season.stints && season.stints.length > 1) || (season.club && season.club.includes(" & "))) && (
                <div className="p-5 paper-darker border border-amber-500/30 rounded-xl space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-2 border-b border-[var(--border-color)] pb-2.5">
                    <div className="flex items-center gap-2">
                      <ArrowRightLeft className="w-4 h-4 text-amber-500" />
                      <h4 className="text-xs font-black uppercase tracking-wider text-amber-500">
                        Mid-Season Transfer Breakdown
                      </h4>
                    </div>
                    <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider">
                      Individual Stints & Combined Total
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {(() => {
                      const stints = season.stints && season.stints.length > 1
                        ? season.stints
                        : [
                            {
                              club: season.club.split(" & ")[0].trim(),
                              league: season.league || "First Half Club",
                              period: "first_half",
                              matches: Math.round(season.matches * 0.48),
                              goals: Math.round(season.goals * 0.45),
                              assists: Math.round(season.assists * 0.45),
                              averageRating: season.averageRating,
                              leagueFinish: season.leagueFinish || 6,
                            },
                            {
                              club: season.club.split(" & ")[1].trim(),
                              league: season.league || "Second Half Club",
                              period: "second_half",
                              matches: season.matches - Math.round(season.matches * 0.48),
                              goals: season.goals - Math.round(season.goals * 0.45),
                              assists: season.assists - Math.round(season.assists * 0.45),
                              averageRating: season.averageRating,
                              leagueFinish: season.leagueFinish || 2,
                            },
                          ];

                      return stints.map((stint, idx) => (
                        <div
                          key={idx}
                          className="p-3.5 paper-bg border border-[var(--border-color)] rounded-lg space-y-2.5 shadow-sm"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="w-8 h-8 rounded-lg bg-[var(--bg-tertiary)] border border-[var(--border-color)] p-1 flex items-center justify-center shrink-0">
                                <ClubLogo clubName={stint.club} year={season.year} className="w-full h-full object-contain" />
                              </div>
                              <div className="min-w-0">
                                <span className="text-[9px] font-bold uppercase tracking-wider text-amber-500 block">
                                  {stint.period === "first_half" ? "1st Half Stint (Pre-Jan)" : "2nd Half Stint (Post-Jan)"}
                                </span>
                                <h5 className="text-sm font-black uppercase text-[var(--text-primary)] truncate">
                                  {stint.club}
                                </h5>
                              </div>
                            </div>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[var(--bg-tertiary)] text-[var(--text-muted)] border border-[var(--border-color)] shrink-0">
                              {stint.league || "League"}
                            </span>
                          </div>

                          <div className="grid grid-cols-4 gap-1.5 text-center pt-1 border-t border-[var(--border-color)]/60">
                            <div className="p-1 rounded bg-[var(--bg-tertiary)]/50">
                              <span className="text-[8px] uppercase text-[var(--text-muted)] block font-bold">Apps</span>
                              <span className="text-xs font-black text-[var(--text-primary)]">{stint.matches}</span>
                            </div>
                            <div className="p-1 rounded bg-[var(--bg-tertiary)]/50">
                              <span className="text-[8px] uppercase text-emerald-500 block font-bold">Goals</span>
                              <span className="text-xs font-black text-emerald-500">{stint.goals}</span>
                            </div>
                            <div className="p-1 rounded bg-[var(--bg-tertiary)]/50">
                              <span className="text-[8px] uppercase text-blue-500 block font-bold">Assists</span>
                              <span className="text-xs font-black text-blue-500">{stint.assists}</span>
                            </div>
                            <div className="p-1 rounded bg-[var(--bg-tertiary)]/50">
                              <span className="text-[8px] uppercase text-amber-500 block font-bold">Rating</span>
                              <span className="text-xs font-black text-amber-500">{Number(stint.averageRating || 7.2).toFixed(2)}</span>
                            </div>
                          </div>
                        </div>
                      ));
                    })()}
                  </div>
                </div>
              )}

              {/* Position Specific Performance Spotlight */}
              <PositionStatsSpotlight position={player.position} season={season} />

              {/* Form Cycle, Medical & Playstyle Evolution Highlights */}
              {(season.activeFormStreak || (season.injuriesOccurred && season.injuriesOccurred.length > 0) || (season.traitsDeveloped && season.traitsDeveloped.length > 0) || (season.traitsFaded && season.traitsFaded.length > 0)) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {season.activeFormStreak && (
                    <div className="p-4 rounded-xl paper-darker border border-amber-500/40 shadow-md flex items-center justify-between gap-4">
                      <div className="space-y-1">
                        <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded bg-amber-500/20 text-amber-500 border border-amber-500/40">
                          {season.activeFormStreak.badge} Form Cycle
                        </span>
                        <h4 className="font-black text-sm text-[var(--text-primary)]">{season.activeFormStreak.name}</h4>
                        <p className="text-[11px] text-[var(--text-muted)]">{season.activeFormStreak.description}</p>
                      </div>
                      <div className="text-right font-mono shrink-0">
                        <span className="text-xs font-black text-amber-500">
                          {season.activeFormStreak.conversionModifier >= 1 ? `+${Math.round((season.activeFormStreak.conversionModifier - 1) * 100)}% Finishing` : `${Math.round((season.activeFormStreak.conversionModifier - 1) * 100)}% Slump`}
                        </span>
                      </div>
                    </div>
                  )}

                  {season.injuriesOccurred && season.injuriesOccurred.length > 0 && (
                    <div className="p-4 rounded-xl paper-darker border border-rose-500/40 shadow-md space-y-1.5">
                      <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded bg-rose-500/20 text-rose-400 border border-rose-500/40">
                        🏥 Medical Bulletin
                      </span>
                      {season.injuriesOccurred.map((inj, idx) => (
                        <div key={idx} className="flex items-center justify-between text-xs pt-1">
                          <span className="font-bold text-[var(--text-primary)]">{inj.name} ({inj.severity})</span>
                          <span className="font-mono text-rose-400 font-bold">{inj.daysOut}d out / {inj.matchesMissed} games</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {season.traitsDeveloped && season.traitsDeveloped.length > 0 && (
                    <div className="p-4 rounded-xl paper-darker border border-purple-500/40 shadow-md space-y-1.5 col-span-full">
                      <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded bg-purple-500/20 text-purple-400 border border-purple-500/40">
                        🧬 Playstyle Trait Evolution
                      </span>
                      <div className="flex flex-wrap gap-2 pt-1">
                        {season.traitsDeveloped.map((tr, idx) => (
                          <span key={idx} className="px-2.5 py-1 rounded-lg bg-purple-500/20 text-purple-300 border border-purple-500/40 font-bold text-xs">
                            ✨ Developed: {tr}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Season Awards & Trophies Summary */}
              {((season.trophies && season.trophies.length > 0) || (season.individualAwards && season.individualAwards.length > 0)) && (
                <div className="flex flex-col md:flex-row items-center gap-6 p-6 paper-bg border border-[var(--border-color)] rounded-md shadow-sm mb-6">
                   <div className="w-24 h-24 shrink-0 rounded-md overflow-hidden border border-[var(--border-color)] paper-bg shadow-xl relative">
                      <PlayerAvatar playerName={player.name} avatarOpts={player.avatar} clubName={state.club.name} nationName={player.nation} sponsorBrand={state.activeSponsor?.brand} holdingAward={isBallonDorWinner ? "ballondor" : (season.trophies && season.trophies.length > 0) ? "trophy" : "none"} className="w-full h-full object-cover" />
                      <div className="absolute inset-0  from-black/50 to-transparent"></div>
                   </div>
                   <div className="flex-1 space-y-3 w-full">
                      <h4 className="text-amber-600 font-bold uppercase tracking-widest text-xs flex items-center justify-center md:justify-start gap-2">
                        <Trophy className="w-4 h-4" /> Season Honours
                      </h4>
                      {season.trophies && season.trophies.length > 0 && (
                        <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                           {season.trophies.map((t, i) => (
                             <AwardBadge key={`t-${i}`} award={t} size="sm" />
                           ))}
                        </div>
                      )}
                      {season.individualAwards && season.individualAwards.length > 0 && (
                        <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                           {season.individualAwards.map((a, i) => (
                             <AwardBadge key={`a-${i}`} award={a} size="sm" />
                           ))}
                        </div>
                      )}
                   </div>
                </div>
              )}
              {season.internationalTournament && (
                <div className="flex flex-col md:flex-row items-center gap-6 p-6 paper-darker border border-[var(--border-color)] rounded-md shadow-sm mb-6">
                  <div className="flex-1 space-y-3 w-full">
                    <h4 className="text-blue-600 font-bold uppercase tracking-widest text-xs flex items-center justify-center md:justify-start gap-2">
                      International Duty: {season.internationalTournament.year} {season.internationalTournament.type}
                    </h4>
                    <div className="text-[var(--text-tertiary)] text-sm flex gap-4 justify-center md:justify-start font-medium">
                       <div>Matches: <span className="text-[var(--text-primary)]">{season.internationalTournament.playerStats.matches}</span></div>
                       <div>Goals: <span className="text-[var(--text-primary)]">{season.internationalTournament.playerStats.goals}</span></div>
                       <div>Assists: <span className="text-[var(--text-primary)]">{season.internationalTournament.playerStats.assists}</span></div>
                    </div>
                    <div className="text-[var(--text-muted)] text-xs mt-2 text-center md:text-left">
                       Winner: <span className={season.internationalTournament.winner === player.nation ? "text-emerald-600 font-bold" : "text-[var(--text-primary)]"}>{season.internationalTournament.winner || "Unknown"}</span>
                    </div>
                  </div>
                </div>
              )}
              <div className="text-center text-[var(--text-faint)] text-[10px] sm:text-xs paper-bg py-2.5 px-4 rounded-sm flex flex-wrap items-center justify-center gap-2.5 w-full border border-[var(--border-color)] font-mono">
                <span className="font-bold text-[var(--text-muted)] uppercase tracking-wide">
                  Sofascore Rating Tiers:
                </span>
                <span className="px-1.5 py-0.5 rounded bg-rose-600 text-white font-bold">&lt;6.5 Poor</span>
                <span className="px-1.5 py-0.5 rounded bg-amber-500 text-slate-950 font-bold">6.5–6.9 Average</span>
                <span className="px-1.5 py-0.5 rounded bg-emerald-500 text-slate-950 font-bold">7.0–7.9 Good</span>
                <span className="px-1.5 py-0.5 rounded bg-sky-500 text-white font-bold">8.0–8.9 Great</span>
                <span className="px-1.5 py-0.5 rounded bg-indigo-600 text-white font-bold border border-amber-300/60">9.0–10.0 Masterclass ★</span>
              </div>

              {/* Next Season Predictions */}
            </motion.div>
          )}

          {reviewTab === "awards" && (
            <motion.div
              key="awards"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-8 pb-8"
            >
              {isBallonDorWinner && (
                <div className=" paper-bg   border-2 border-[var(--border-color)] rounded-md p-6 md:p-8 flex flex-col md:flex-row items-center gap-8 relative overflow-hidden group shadow-sm text-center md:text-left">
                  <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,rgba(234,179,8,0.1),transparent_70%)] opacity-70 pointer-events-none"></div>
                  <div className="absolute top-2 right-2 px-3 py-1 bg-[linear-gradient(to_right,var(--color-amber-500),var(--color-yellow-500))] text-slate-950 font-black text-[10px] uppercase tracking-widest rounded-sm shadow-lg z-20">
                    GOLDEN AWARD
                  </div>
                  
                  <div className="relative shrink-0 z-10 hidden md:block">
                    <div className="relative w-32 h-32 rounded-md overflow-hidden border-2 border-[var(--border-color)] shadow-sm paper-bg">
                      <PlayerAvatar playerName={player.name} avatarOpts={player.avatar} clubName={state.club.name} nationName={player.nation} holdingAward="ballondor" className="w-full h-full object-cover opacity-90" />
                      <div className="absolute -bottom-2 -right-2">
                        <Trophy className="w-16 h-16 text-yellow-500 -rotate-12" />
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 flex flex-col items-center md:items-start relative z-10">
                    <div className="md:hidden relative w-24 h-24 mb-4 rounded-sm overflow-hidden border-2 border-[var(--border-color)] shadow-sm paper-bg">
                      <PlayerAvatar playerName={player.name} avatarOpts={player.avatar} clubName={state.club.name} nationName={player.nation} holdingAward="ballondor" className="w-full h-full object-cover opacity-90" />
                      <div className="absolute -bottom-1 -right-1">
                        <Trophy className="w-10 h-10 text-yellow-500 -rotate-12" />
                      </div>
                    </div>
                    <h3 className="text-2xl font-black text-[var(--text-primary)]  bg-[linear-gradient(to_bottom,var(--color-yellow-300),var(--color-yellow-400),var(--color-amber-500))] tracking-tight uppercase">
                      🏆 BALLON D'OR WINNER! 🏆
                    </h3>
                    <p className="text-[var(--text-tertiary)] text-xs sm:text-sm mt-3 leading-relaxed font-sans max-w-xl">
                      You have reached the absolute zenith of your profession! Your breathtaking skill and historic displays earned you the prestigious Ballon d'Or trophy!
                    </p>
                  </div>
                </div>
              )}

              {season.trophies.length > 0 && (
                <div className="p-6 paper-bg border border-[var(--border-color)] rounded-sm">
                  <h3 className="text-amber-600 font-bold uppercase tracking-wider text-xs mb-3 flex items-center gap-2">
                    <Trophy className="w-4 h-4" /> Silverware Won
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {season.trophies.map((t, i) => (
                      <span
                        key={i}
                        className="flex items-center gap-1.5 px-3 py-1 paper-bg border border-[var(--border-color)] text-amber-700 rounded font-medium text-sm"
                      >
                        <CompetitionLogo competitionName={t} year={season.year} className="w-4 h-4 object-contain brightness-150" />
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {season.seasonAwards && season.seasonAwards.leagueAwards.length > 0 && (
                <div className="p-6 paper-bg border border-[var(--border-color)] rounded-sm">
                  <h3 className="text-purple-600 font-bold uppercase tracking-wider text-xs mb-3 flex items-center gap-2">
                    <Award className="w-4 h-4" /> Individual Accolades
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {season.seasonAwards.leagueAwards.map((a, i) => (
                      <span
                        key={i}
                        className="px-3 py-1 paper-bg border border-[var(--border-color)] text-purple-700 rounded font-medium text-sm"
                      >
                        {a}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {season.ballonDorRanking && season.ballonDorRanking.length > 0 && (
                <div className="p-6 paper-bg border border-[var(--border-color)] rounded-sm relative overflow-hidden">
                  <div className="absolute -right-4 -bottom-4 opacity-10 pointer-events-none">
                    <Trophy className="w-32 h-32 text-amber-600 dark:text-amber-500" />
                  </div>
                  <h3 className="text-amber-600 dark:text-amber-500 font-black font-display tracking-wide uppercase uppercase tracking-widest text-sm mb-4 relative z-10 flex items-center gap-2">
                    <Star className="w-4 h-4" /> Ballon d'Or Rankings
                  </h3>
                  <div className="space-y-2 relative z-10">
                    {season.ballonDorRanking.slice(0, 5).map((rank, idx) => (
                      <div
                        key={idx}
                        className={`flex justify-between items-center px-4 py-2 rounded-sm border ${
                          rank.name === player.name
                            ? "paper-bg border-[var(--border-color)] relative"
                            : "paper-bg border-[var(--border-color)]"
                        }`}
                      >
                        <div className="flex gap-3 items-center">
                          <span className={`font-mono font-black text-lg ${rank.name === player.name ? "text-yellow-600" : "text-[var(--text-faint)]"}`}>
                            {idx + 1}
                          </span>
                          <span className={`font-medium ${rank.name === player.name ? "text-[var(--text-primary)] font-bold" : "text-[var(--text-tertiary)]"}`}>
                            {rank.name}
                          </span>
                        </div>
                        <span className="font-mono text-sm text-[var(--text-muted)]">{rank.points} pts</span>
                        {rank.name === player.name && idx === 0 && (
                          <span className="absolute -top-2 -right-2 bg-yellow-500 text-yellow-950 text-[10px] font-black uppercase px-2 py-0.5 rounded shadow">
                            Winner
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {reviewTab === "documentary" && (
            <motion.div
              key="documentary"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-8 pb-8 flex flex-col items-center justify-center min-h-[300px]"
            >
              <div className="max-w-2xl text-center space-y-6">
                <Film className="w-16 h-16 text-blue-600/50 mx-auto" />
                <h3 className="text-2xl font-black font-display tracking-wide uppercase text-[var(--text-primary)] uppercase tracking-widest">
                  {season.seasonStory?.title || "Season Recap"}
                </h3>
                <div className="paper-darker p-8 rounded-md border border-[var(--border-color)] shadow-2xl relative">
                  <div className="absolute top-0 left-0 w-full h-1  from-transparent  to-transparent"></div>
                  <p className="text-lg text-[var(--text-tertiary)] leading-relaxed font-serif italic">
                    "{season.seasonDocumentary || `A solid season playing for ${season.club}, marking another chapter in the journey.`}"
                  </p>
                </div>
                
                {season.seasonReview && (
                  <div className="grid grid-cols-2 gap-4 mt-8 text-left">
                    <div className="paper-bg p-4 rounded-sm border border-[var(--border-color)]">
                      <p className="text-[10px] text-[var(--text-faint)] font-bold uppercase tracking-widest mb-1">Signature Moment</p>
                      <p className="text-[var(--text-tertiary)] text-sm font-medium">{season.seasonReview.signatureMoment}</p>
                    </div>
                    <div className="paper-bg p-4 rounded-sm border border-[var(--border-color)]">
                      <p className="text-[10px] text-[var(--text-faint)] font-bold uppercase tracking-widest mb-1">Biggest Achievement</p>
                      <p className="text-emerald-600 text-sm font-bold">{season.seasonReview.biggestAchievement}</p>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {reviewTab === "timeline" && (
            <motion.div
              key="timeline"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6 pb-8 pl-4 border-[var(--border-color)] border-[var(--border-color)] ml-4 relative"
            >
              {season.isTransfer && season.transferInfo && (
                <div className="relative pl-6">
                   <div className="absolute -left-[35px] top-1 w-4 h-4 rounded-sm bg-emerald-500 shadow-sm border-2 border-[var(--border-color)]"></div>
                   <h4 className="text-emerald-600 font-bold">
                     {season.transferInfo.transferType === "loan"
                       ? "Season-Long Loan"
                       : season.transferInfo.transferType === "loan_return"
                         ? "Loan Return"
                         : season.transferInfo.transferType === "free" || season.transferInfo.fee === 0
                           ? "Free Transfer (Bosman)"
                           : "Transfer Blockbuster"}
                   </h4>
                   <p className="text-[var(--text-muted)] text-sm">
                     {season.transferInfo.reason
                       ? `${season.transferInfo.reason} (${formatSalaryYearly(season.transferInfo.wage)} salary).`
                       : season.transferInfo.fee > 0
                         ? `Joined ${season.club} for ${formatTransferFee(season.transferInfo.fee)} on a ${formatSalaryYearly(season.transferInfo.wage)} contract.`
                         : `Joined ${season.club} on a ${formatSalaryYearly(season.transferInfo.wage)} contract.`}
                   </p>
                </div>
              )}
              
              {season.seasonMemories?.map((memory, i) => (
                <div key={i} className="relative pl-6">
                   <div className="absolute -left-[35px] top-1 w-4 h-4 rounded-sm bg-indigo-500 border-2 border-[var(--border-color)]"></div>
                   <p className="text-[var(--text-secondary)] font-medium">{memory}</p>
                </div>
              ))}
              
              {(!season.seasonMemories || season.seasonMemories.length === 0) && (
                <div className="relative pl-6">
                   <div className="absolute -left-[35px] top-1 w-4 h-4 rounded-sm paper-bg border-2 border-[var(--border-color)]"></div>
                   <p className="text-[var(--text-muted)] font-medium italic">Standard season milestones achieved.</p>
                </div>
              )}
            </motion.div>
          )}

          {reviewTab === "world" && (
            <motion.div
              key="world"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-8 pb-8"
            >
              <div className="paper-bg border border-[var(--border-color)] p-6 rounded-sm">
                <h3 className="text-xl font-bold text-[var(--text-secondary)] flex items-center gap-2 mb-6">
                  <Globe className="w-6 h-6 text-blue-600" />
                  Live World Ecosystem
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Top Players Panel */}
                  <div className="paper-bg p-5 rounded-sm border border-[var(--border-color)]">
                    <h4 className="font-bold text-amber-600 mb-4 uppercase tracking-wider text-sm">Top Global Players ({season.year})</h4>
                    <div className="space-y-3">
                      {season.globalRankings ? season.globalRankings.map((r, i) => (
                        <div key={i} className="flex items-center justify-between p-3 paper-bg rounded-md">
                          <span className="font-bold text-[var(--text-secondary)]">#{i + 1} {r.name}</span>
                          <span className="text-amber-600 font-bold">{Math.round(r.rating)} OVR</span>
                        </div>
                      )) : (
                        <p className="text-[var(--text-faint)] text-sm italic">Global rankings unavailable for this era.</p>
                      )}
                    </div>
                  </div>

                  {/* Attribute Progression Panel */}
                  <div className="paper-bg p-5 rounded-sm border border-[var(--border-color)]">
                    <h4 className="font-bold text-blue-600 mb-4 uppercase tracking-wider text-sm">Dynamic Attribute Progression</h4>
                    {season.attributes ? (
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-3">
                          {["pace", "finishing", "passing", "dribbling", "strength", "vision", "stamina", "defensiveAwareness"].map((attr) => {
                             let delta = 0;
                             if (previousSeason?.attributes && previousSeason.attributes[attr] && season.attributes && season.attributes[attr]) {
                               delta = season.attributes[attr] - previousSeason.attributes[attr];
                             }
                             let deltaElement = null;
                             if (delta > 0) {
                               deltaElement = <span className="text-emerald-500 text-[10px] ml-1">(+{delta})</span>;
                             } else if (delta < 0) {
                               deltaElement = <span className="text-rose-500 text-[10px] ml-1">({delta})</span>;
                             }
                             const val = season.attributes![attr];
                             if (!val) return null;
                             return (
                               <div key={attr} className="flex flex-col gap-1">
                                 <div className="flex justify-between text-xs font-semibold text-[var(--text-muted)] uppercase">
                                   <span>{attr}</span>
                                   <div className="flex items-center"><span className={val >= 90 ? "text-emerald-600" : val >= 80 ? "text-blue-600" : "text-[var(--text-tertiary)]"}>{val}</span>{deltaElement}</div>
                                 </div>
                                 <div className="w-full h-1.5 paper-darker rounded-sm overflow-hidden">
                                   <div className="h-full bg-indigo-500" style={{ width: `${val}%` }} />
                                 </div>
                               </div>
                             );
                          })}
                        </div>
                        <p className="text-xs text-[var(--text-faint)] italic mt-4">
                          Attributes naturally progress based on match experience and age, and may decline in the later stages of a career.
                        </p>
                      </div>
                    ) : (
                      <p className="text-[var(--text-faint)] text-sm italic">Detailed attributes unavailable for this record.</p>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>

      {/* Compact Sticky Footer Actions */}
      <div className="px-4 sm:px-5 py-2.5 border-t border-[var(--border-color)] shrink-0 relative z-20 paper-bg pb-safe">
        {!showRetireConfirm ? (
          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2.5 w-full">
            <button
              type="button"
              onClick={() => {
                playSound("tick");
                setShowRetireConfirm(true);
              }}
              className="min-h-[38px] py-2 px-4 rounded-xl font-bold text-xs border border-[var(--border-color)] text-rose-700 dark:text-rose-400 hover:bg-rose-500/10 hover:border-rose-500/40 transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Heart className="w-3.5 h-3.5 shrink-0" />
              <span>Hang Up Boots</span>
            </button>

            <button
              type="button"
              onClick={() => advanceToNext()}
              className="min-h-[40px] py-2 px-6 rounded-xl font-black text-xs sm:text-sm bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm transition-colors flex items-center justify-center gap-2 group cursor-pointer sm:min-w-[260px] whitespace-nowrap"
            >
              <span className="tracking-wide uppercase">
                Continue to Next Season
              </span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform shrink-0" />
            </button>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-3.5 paper-darker border border-[var(--border-color)] rounded-xl text-left flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <h3 className="text-rose-700 dark:text-rose-400 font-bold uppercase tracking-wider text-[11px] font-sans">
                Voluntary Retirement Crossroad
              </h3>
              <p className="text-[var(--text-secondary)] text-xs mt-0.5 leading-snug font-sans">
                Finalize your career stats and enter the Hall of Fame museum permanently? This choice is final.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleManualRetire}
                className="min-h-[36px] px-4 py-1.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-black rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                Yes, Retire Now
              </button>
              <button
                type="button"
                onClick={() => {
                  playSound("tick");
                  setShowRetireConfirm(false);
                }}
                className="min-h-[36px] px-4 py-1.5 paper-bg border border-[var(--border-color)] hover:border-[var(--theme-accent)] text-[var(--text-primary)] text-xs font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                Keep Playing
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}

function StatCard({ label, value, isRating, highlight }: any) {
  if (isRating) {
    const v = parseFloat(value);
    const badge = getSofascoreBadgeStyle(v);
    return (
      <div className="paper-bg p-2.5 sm:p-3 rounded-xl text-center border border-[var(--border-color)] flex flex-col items-center justify-center">
        <p className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider font-bold mb-1 font-sans">
          {label}
        </p>
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-base sm:text-lg font-black font-mono tabular-nums border ${badge.bgClass} ${badge.textClass} ${badge.borderClass} ${badge.glowClass || ""}`}
        >
          {value}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`paper-bg p-2.5 sm:p-3 rounded-xl text-center border border-[var(--border-color)] ${highlight ? "paper-darker" : ""}`}
    >
      <p className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider font-bold mb-0.5 font-sans">
        {label}
      </p>
      <p
        className={`text-lg sm:text-xl font-black font-display tracking-wide uppercase tabular-nums ${highlight ? "text-rose-700 dark:text-rose-400" : "text-[var(--text-primary)]"}`}
      >
        {value}
      </p>
    </div>
  );
}
