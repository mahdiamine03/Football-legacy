import React, { useMemo } from "react";
import { CustomPlayer, JourneyState } from "../types";
import { ClubLogo } from "./ClubLogo";
import { formatSalaryYearly, formatSalaryWeekly } from "../utils/contractFormatter";
import { calculateOvr } from "../utils/ovrSystem";
import { getHistoricalLeagueSpec, getContinentalCompetitionsForYear } from "../utils/historicalCompetitions";
import { getRegionForLeague } from "../engine/SeasonStageEngine";
import { isTournamentYear } from "../engine/TournamentEngine";
import {
  Trophy,
  Target,
  Users,
  Shield,
  Zap,
  TrendingUp,
  Coins,
  Dumbbell,
  Compass,
  Shirt,
  Briefcase,
  Globe,
  Award,
  ChevronRight,
  ArrowUpRight,
  Heart,
  CheckCircle,
  Database,
  AlertTriangle,
} from "lucide-react";
import { motion } from "motion/react";

interface SeasonOverviewTabProps {
  player: CustomPlayer;
  state: JourneyState;
  prepPointsLeft: number;
  onNavigateTab: (tab: any) => void;
  onOpenFreeAgency: () => void;
  onOpenHistoricalDatabase?: () => void;
}

const SeasonOverviewTabInner: React.FC<SeasonOverviewTabProps> = ({
  player,
  state,
  prepPointsLeft,
  onNavigateTab,
  onOpenFreeAgency,
  onOpenHistoricalDatabase,
}) => {
  const ovr = useMemo(
    () => (player.attributes ? calculateOvr(player.attributes, player.position) : 0) || state.ovr || 75,
    [player.attributes, player.position, state.ovr]
  );
  const mgrTrust = state.managerRel || 50;

  const clubLeagueRaw = typeof state.club === "object" ? state.club?.league || "Premier League" : (state as any).league || "Premier League";
  const leagueSpec = useMemo(
    () => getHistoricalLeagueSpec(clubLeagueRaw, state.year),
    [clubLeagueRaw, state.year]
  );
  const topContinental = useMemo(
    () => getContinentalCompetitionsForYear(state.year, getRegionForLeague(clubLeagueRaw))[0],
    [state.year, clubLeagueRaw]
  );
  const hasIntlSummer = useMemo(
    () => isTournamentYear(state.year, player.nation),
    [state.year, player.nation]
  );

  const { filteredSeasons, totalHonors, totalTrophies } = useMemo(() => {
    const raw = state.careerSeasons || [];
    let honors = 0;
    let trophies = 0;
    for (const s of raw) {
      honors += s.individualAwards?.length || 0;
      trophies += s.trophies?.length || 0;
    }
    return {
      filteredSeasons: raw.filter((s) => s.club !== "Past Career Summary"),
      totalHonors: honors,
      totalTrophies: trophies,
    };
  }, [state.careerSeasons]);

  // Determine squad role based on OVR and manager trust
  const squadRole = useMemo(() => {
    if (ovr >= 88) return { title: "Crucial Super-Star", color: "text-amber-500 bg-amber-500/10 border-amber-500/30" };
    if (ovr >= 82) return { title: "First-Team Regular", color: "text-indigo-400 bg-indigo-500/10 border-indigo-500/30" };
    if (ovr >= 75) return { title: "Squad Rotation", color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30" };
    return { title: "Promising Prospect", color: "text-blue-400 bg-blue-500/10 border-blue-500/30" };
  }, [ovr]);

  return (
    <div className="space-y-4">
      {/* Contract Expiry / Loan Status Alert Banner */}
      {((state.contractYearsLeft || 0) <= 1 || state.parentClub) && (
        <div
          className={`p-3.5 sm:p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs ${
            (state.contractYearsLeft || 0) <= 0
              ? "bg-rose-500/10 border-rose-500/35 text-rose-800 dark:text-rose-200"
              : state.parentClub
              ? "bg-blue-500/10 border-blue-500/35 text-blue-800 dark:text-blue-200"
              : "bg-amber-500/10 border-amber-500/35 text-amber-900 dark:text-amber-200"
          }`}
        >
          <div className="flex items-start sm:items-center gap-3">
            <AlertTriangle
              className={`w-5 h-5 shrink-0 mt-0.5 sm:mt-0 ${
                (state.contractYearsLeft || 0) <= 0
                  ? "text-rose-600 dark:text-rose-400"
                  : state.parentClub
                  ? "text-blue-600 dark:text-blue-400"
                  : "text-amber-600 dark:text-amber-400"
              }`}
            />
            <div>
              <h4 className="text-xs sm:text-sm font-black uppercase tracking-wider">
                {state.parentClub
                  ? `Active 1-Year Loan Spell from ${state.parentClub.name}`
                  : (state.contractYearsLeft || 0) <= 0
                  ? "Contract Expired — Free Agent Status Active"
                  : "Final Year of Contract — Bosman Window Approaching"}
              </h4>
              <p className="text-[11px] sm:text-xs opacity-90 mt-0.5">
                {state.parentClub
                  ? `You are on loan at ${state.club.name} for the ${state.year} campaign and will return to ${state.parentClub.name} at season's end.`
                  : (state.contractYearsLeft || 0) <= 0
                  ? `You must sign a new contract or negotiate with a suitor club before kicking off the ${state.year} season.`
                  : `Only 1 year remains on your deal with ${state.club.name}. Renew now or explore Bosman free-agency offers.`}
              </p>
            </div>
          </div>

          {!state.parentClub && (
            <button
              type="button"
              onClick={onOpenFreeAgency}
              className={`px-3.5 py-2 rounded-lg text-xs font-black uppercase tracking-wider shrink-0 transition cursor-pointer flex items-center justify-center gap-1.5 ${
                (state.contractYearsLeft || 0) <= 0
                  ? "bg-rose-600 hover:bg-rose-500 text-white shadow-sm"
                  : "bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-sm"
              }`}
            >
              <Briefcase className="w-3.5 h-3.5" />
              <span>{(state.contractYearsLeft || 0) <= 0 ? "Sign Contract Now" : "Negotiate Renewal"}</span>
            </button>
          )}
        </div>
      )}

      {/* Top Banner: Club & Season Status Card */}
      <div className="paper-darker p-4 sm:p-5 rounded-xl border border-[var(--border-color)] relative overflow-hidden shadow-xs">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 sm:gap-5 relative z-10">
          <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] p-2 flex items-center justify-center shadow-xs shrink-0">
              <ClubLogo clubName={typeof state.club === "object" ? state.club?.name || "" : state.club} year={state.year} className="w-full h-full object-contain" />
            </div>

            <div className="min-w-0">
              <div className="inline-flex flex-wrap items-center gap-x-2 gap-y-0.5 mb-1 text-[10px] sm:text-[11px] font-mono font-bold uppercase tracking-wider">
                <span className="text-indigo-600 dark:text-indigo-400">
                  {leagueSpec.eraDisplayName}
                </span>
                <span aria-hidden="true" className="text-[var(--text-faint)]">·</span>
                <span className="text-[var(--theme-accent)]">
                  {squadRole.title}
                </span>
                <span aria-hidden="true" className="text-[var(--text-faint)]">·</span>
                <span className="text-[var(--text-muted)] tabular-nums">
                  {state.isMidSeason ? `JAN ${state.year} (MID-SEASON)` : `SEASON ${state.year}`}
                </span>
              </div>

              <h3 className="text-xl sm:text-3xl font-display font-black text-[var(--text-primary)] uppercase tracking-wide truncate">
                {typeof state.club === "object" ? state.club?.name : state.club}
              </h3>
              <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-0.5">
                Manager: <span className="font-bold text-[var(--text-secondary)]">{state.manager.name}</span> · Style:{" "}
                <span className="font-bold text-amber-700 dark:text-amber-400">{state.manager.style || "Dynamic Tactical"}</span>
              </p>
            </div>
          </div>

          {/* Quick Metrics Cluster */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5 shrink-0">
            <div className="p-2.5 sm:p-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] flex flex-col justify-center">
              <span className="text-[10px] font-black uppercase tracking-wider text-[var(--text-muted)] mb-0.5">
                Player Rating
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-xl sm:text-2xl font-black font-mono text-amber-700 dark:text-amber-400 tabular-nums">{ovr}</span>
                <span className="text-[11px] font-bold text-[var(--text-muted)]">OVR</span>
              </div>
            </div>

            <div className="p-2.5 sm:p-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] flex flex-col justify-center">
              <span className="text-[10px] font-black uppercase tracking-wider text-[var(--text-muted)] mb-0.5">
                Weak-Foot
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-xl sm:text-2xl font-black font-mono text-amber-700 dark:text-amber-400 tabular-nums">{player.weakFoot || 3}★</span>
                <span className="text-[11px] font-bold text-[var(--text-muted)]">Stars</span>
              </div>
            </div>

            <div className="p-2.5 sm:p-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] flex flex-col justify-center">
              <span className="text-[10px] font-black uppercase tracking-wider text-[var(--text-muted)] mb-0.5">
                Manager Trust
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className={`text-xl sm:text-2xl font-black font-mono tabular-nums ${mgrTrust >= 70 ? "text-emerald-700 dark:text-emerald-400" : mgrTrust >= 40 ? "text-amber-700 dark:text-amber-400" : "text-rose-700 dark:text-rose-400"}`}>
                  {mgrTrust}%
                </span>
              </div>
            </div>

            <div className="p-2.5 sm:p-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] flex flex-col justify-center">
              <span className="text-[10px] font-black uppercase tracking-wider text-[var(--text-muted)] mb-0.5">
                Action Points
              </span>
              <div className="flex items-center gap-1.5">
                <Zap className="w-4 h-4 fill-amber-500 text-amber-600 dark:text-amber-400 shrink-0" />
                <span className="text-xl sm:text-2xl font-black font-mono text-amber-700 dark:text-amber-400 tabular-nums">{prepPointsLeft}</span>
                <span className="text-[11px] font-bold text-[var(--text-muted)]">AP</span>
              </div>
            </div>
          </div>
        </div>

        {/* Era League & Continental Format Strip */}
        <div className="mt-3.5 pt-3 border-t border-[var(--border-color)] flex flex-col md:flex-row md:items-center justify-between gap-2.5 text-xs relative z-10">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-mono text-[var(--text-secondary)]">
            <span className="font-bold text-amber-700 dark:text-amber-400 tabular-nums">
              {leagueSpec.teamCount} Clubs · {leagueSpec.matchesPerSeason} Matches · {leagueSpec.pointsPerWin} Pts/Win
            </span>
            {topContinental && (
              <>
                <span aria-hidden="true" className="text-[var(--text-faint)]">·</span>
                <span className="inline-flex items-center gap-1 font-semibold text-indigo-700 dark:text-indigo-400">
                  <Globe className="w-3.5 h-3.5 shrink-0" />
                  <span>{topContinental.name} ({topContinental.formatDescription})</span>
                </span>
              </>
            )}
            {hasIntlSummer && (
              <>
                <span aria-hidden="true" className="text-[var(--text-faint)]">·</span>
                <span className="inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-400">
                  <Trophy className="w-3.5 h-3.5 shrink-0" />
                  <span>International Summer ({player.nation})</span>
                </span>
              </>
            )}
          </div>

          {onOpenHistoricalDatabase && (
            <button
              type="button"
              onClick={onOpenHistoricalDatabase}
              className="px-3 py-1.5 rounded-lg bg-[var(--bg-primary)] hover:bg-indigo-500/10 text-[var(--text-secondary)] hover:text-indigo-700 dark:hover:text-indigo-400 border border-[var(--border-color)] hover:border-indigo-500/40 font-bold text-[11px] uppercase tracking-wider transition-colors flex items-center gap-1.5 self-start md:self-auto cursor-pointer shrink-0 whitespace-nowrap"
            >
              <Database className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>Inspect {state.year} Era Database</span>
            </button>
          )}
        </div>
      </div>

      {/* Live Form Cycle & Medical Condition Status Cards */}
      {(state.activeFormStreak || state.activeInjury) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {state.activeFormStreak && (
            <div className="p-3.5 rounded-xl paper-bg border border-amber-500/40 flex items-center justify-between gap-4 shadow-xs">
              <div className="space-y-0.5 min-w-0">
                <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-amber-700 dark:text-amber-400">
                  Active Form Cycle
                </div>
                <h4 className="font-bold text-sm text-[var(--text-primary)]">{state.activeFormStreak.name}</h4>
                <p className="text-xs text-[var(--text-secondary)]">{state.activeFormStreak.description}</p>
              </div>
              <div className="text-right font-mono tabular-nums shrink-0">
                <div className="text-xs font-bold text-amber-700 dark:text-amber-400">
                  {state.activeFormStreak.conversionModifier >= 1 ? `+${Math.round((state.activeFormStreak.conversionModifier - 1) * 100)}% Finishing` : `${Math.round((state.activeFormStreak.conversionModifier - 1) * 100)}% Slump`}
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  {state.activeFormStreak.matchesRemaining ?? state.activeFormStreak.matchesDuration} Matches
                </div>
              </div>
            </div>
          )}

          {state.activeInjury && (
            <div className="p-3.5 rounded-xl paper-bg border border-rose-500/40 flex items-center justify-between gap-4 shadow-xs">
              <div className="space-y-0.5 min-w-0">
                <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-rose-700 dark:text-rose-400">
                  Medical Alert
                </div>
                <h4 className="font-bold text-sm text-[var(--text-primary)]">{state.activeInjury.name}</h4>
                <p className="text-xs text-[var(--text-secondary)]">{state.activeInjury.impactSummary}</p>
              </div>
              <div className="text-right font-mono tabular-nums shrink-0">
                <div className="text-xs font-bold text-rose-700 dark:text-rose-400">
                  {state.activeInjury.daysOut} Days Out
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  Missed {state.activeInjury.matchesMissed} Fixtures
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Grid: Season Targets & Contract Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5 sm:gap-4">
        {/* Card 1: Club Competition Targets */}
        <div className="p-4 sm:p-5 rounded-xl paper-darker border border-[var(--border-color)] flex flex-col justify-between shadow-xs">
          <div>
            <div className="flex items-center gap-2 mb-3.5 pb-2.5 border-b border-[var(--border-color)]">
              <Trophy className="w-4 h-4 text-amber-500" />
              <h4 className="font-bold text-xs uppercase tracking-wider text-[var(--text-primary)]">
                {state.year} Competition Targets
              </h4>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-[var(--bg-primary)] border border-[var(--border-color)]">
                <span className="font-semibold text-[var(--text-secondary)] truncate">{leagueSpec.eraDisplayName}</span>
                <span className="font-bold text-amber-600 dark:text-amber-400 shrink-0 tabular-nums">{leagueSpec.matchesPerSeason}M · Title Push</span>
              </div>

              <div className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-[var(--bg-primary)] border border-[var(--border-color)]">
                <span className="font-semibold text-[var(--text-secondary)]">Domestic Cup</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400 shrink-0">Knockout Final</span>
              </div>

              <div className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-[var(--bg-primary)] border border-[var(--border-color)]">
                <span className="font-semibold text-[var(--text-secondary)] truncate">{topContinental ? topContinental.name : "Continental Cup"}</span>
                <span className="font-bold text-indigo-600 dark:text-indigo-400 shrink-0">{topContinental ? "Deep Run" : "Uncontested"}</span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[var(--border-color)] flex items-center justify-between text-[11px] text-[var(--text-muted)]">
            <span>Scoring System: {leagueSpec.pointsPerWin} Pts/Win</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">100% Focus</span>
          </div>
        </div>

        {/* Card 2: Contract & Wage Status */}
        <div className="p-4 sm:p-5 rounded-xl paper-darker border border-[var(--border-color)] flex flex-col justify-between shadow-xs">
          <div>
            <div className="flex items-center justify-between mb-3.5 pb-2.5 border-b border-[var(--border-color)]">
              <div className="flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
                <h4 className="font-bold text-xs uppercase tracking-wider text-[var(--text-primary)]">
                  Contract & Wage
                </h4>
              </div>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                (state.contractYearsLeft || 0) <= 1 ? "bg-rose-500/15 text-rose-700 dark:text-rose-400 border border-rose-500/30" : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30"
              }`}>
                {state.contractYearsLeft || 0} Years Left
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-muted)]">Weekly Wage:</span>
                <span className="font-mono font-bold text-[var(--text-primary)] tabular-nums">{formatSalaryWeekly(state.currentWage || 0)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-muted)]">Annual Salary:</span>
                <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">{formatSalaryYearly(state.currentWage || 0)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-muted)]">Personal Bank:</span>
                <span className="font-mono font-bold text-amber-700 dark:text-amber-400 tabular-nums">{(state.money || 0).toLocaleString()}</span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[var(--border-color)]">
            <button
              type="button"
              onClick={onOpenFreeAgency}
              className="w-full h-9 px-3 rounded-lg paper-bg border border-[var(--border-color)] hover:border-[var(--theme-accent)] text-xs font-bold text-[var(--text-primary)] hover:text-[var(--theme-accent)] transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Briefcase className="w-3.5 h-3.5" />
              <span>Manage Contract & Free Agency</span>
            </button>
          </div>
        </div>

        {/* Card 3: Season Preparation Shortcuts */}
        <div className="p-4 sm:p-5 rounded-xl paper-darker border border-[var(--border-color)] flex flex-col justify-between shadow-xs">
          <div>
            <div className="flex items-center gap-2 mb-3.5 pb-2.5 border-b border-[var(--border-color)]">
              <Compass className="w-4 h-4 text-amber-500" />
              <h4 className="font-bold text-xs uppercase tracking-wider text-[var(--text-primary)]">
                Preparation Hub
              </h4>
            </div>

            <div className="space-y-2">
              <button
                onClick={() => onNavigateTab("training")}
                className="w-full p-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] hover:border-indigo-500 text-left transition-colors flex items-center justify-between group cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
                    <Dumbbell className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[var(--text-primary)] group-hover:text-indigo-400">
                      Training Drills
                    </div>
                    <div className="text-[10px] text-[var(--text-muted)]">
                      Spend {prepPointsLeft} AP on positional drills
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
              </button>

              <button
                onClick={() => onNavigateTab("lookbook")}
                className="w-full p-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] hover:border-amber-500 text-left transition-colors flex items-center justify-between group cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400">
                    <Shirt className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[var(--text-primary)] group-hover:text-amber-400">
                      Avatar & Gear Studio
                    </div>
                    <div className="text-[10px] text-[var(--text-muted)]">
                      Customize kit, boots, hairstyle & drip
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
              </button>

              <button
                onClick={() => onNavigateTab("transfer_market")}
                className="w-full p-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] hover:border-blue-500 text-left transition-colors flex items-center justify-between group cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400">
                    <Globe className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[var(--text-primary)] group-hover:text-blue-400">
                      Transfer Market
                    </div>
                    <div className="text-[10px] text-[var(--text-muted)]">
                      Scout interested clubs & blockbuster bids
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
              </button>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[var(--border-color)] text-[11px] text-[var(--text-muted)] flex items-center justify-between">
            <span>Ready for the season?</span>
            <span className="font-bold text-amber-700 dark:text-amber-400">Simulate Season</span>
          </div>
        </div>
      </div>

      {/* Live Career Log: Season-by-Season Stats, Trophies & Individual Honors */}
      {filteredSeasons.length > 0 && (
        <div className="p-4 sm:p-5 rounded-xl paper-darker border border-[var(--border-color)] shadow-xs cv-auto">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5 pb-3 border-b border-[var(--border-color)]">
            <div className="flex items-center gap-2.5">
              <Award className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <div>
                <h4 className="font-black text-xs sm:text-sm uppercase tracking-wider text-[var(--text-primary)]">
                  Career Season Log &amp; Individual Honors
                </h4>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Season-by-season record of appearances, goals, assists, awards, and major silverware
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 text-[11px] font-mono font-bold tabular-nums">
              <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400">
                <Award className="w-3.5 h-3.5 shrink-0" />
                {totalHonors} Honors
              </span>
              <span aria-hidden="true" className="text-[var(--text-faint)]">·</span>
              <span className="inline-flex items-center gap-1 text-sky-700 dark:text-sky-400">
                <Trophy className="w-3.5 h-3.5 shrink-0" />
                {totalTrophies} Trophies
              </span>
            </div>
          </div>

          <div className="overflow-x-auto table-paint-contain">
            <table className="w-full text-left border-collapse text-xs font-mono tabular-nums">
              <thead>
                <tr className="border-b border-[var(--border-color)] text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                  <th className="py-2 px-2">Season</th>
                  <th className="py-2 px-2">Age</th>
                  <th className="py-2 px-2">Club</th>
                  <th className="py-2 px-2 text-center">OVR</th>
                  <th className="py-2 px-2 text-right">Apps</th>
                  <th className="py-2 px-2 text-right">Gls</th>
                  <th className="py-2 px-2 text-right">Ast</th>
                  <th className="py-2 px-2 text-center">Rtg</th>
                  <th className="py-2 px-2">Individual Honors &amp; Trophies</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-color)]/40">
                {filteredSeasons.map((s, idx) => {
                    const awards = s.individualAwards || [];
                    const trophies = s.trophies || [];
                    return (
                      <tr key={idx} className="hover:bg-[var(--bg-primary)]/60">
                        <td className="py-2 px-2 font-bold text-[var(--text-primary)] whitespace-nowrap">
                          {s.year - 1}/{String(s.year).slice(-2)}
                        </td>
                        <td className="py-2 px-2 text-[var(--text-muted)]">{s.age}</td>
                        <td className="py-2 px-2 font-sans font-bold text-[var(--text-primary)]">
                          <div className="flex items-center gap-1.5">
                            <ClubLogo clubName={s.club} year={s.year} className="w-4 h-4 object-contain shrink-0" />
                            <span className="truncate max-w-[140px]">{s.club}</span>
                          </div>
                        </td>
                        <td className="py-2 px-2 text-center font-black text-amber-700 dark:text-amber-400">
                          {s.ovr || "-"}
                        </td>
                        <td className="py-2 px-2 text-right text-[var(--text-secondary)]">
                          {s.matches}
                        </td>
                        <td className="py-2 px-2 text-right font-bold text-emerald-700 dark:text-emerald-400">
                          {s.goals}
                        </td>
                        <td className="py-2 px-2 text-right font-bold text-sky-700 dark:text-sky-400">
                          {s.assists}
                        </td>
                        <td className="py-2 px-2 text-center font-bold text-[var(--text-primary)]">
                          {typeof s.averageRating === "number" ? s.averageRating.toFixed(2) : "7.00"}
                        </td>
                        <td className="py-2 px-2 font-sans">
                          {awards.length > 0 || trophies.length > 0 ? (
                            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-semibold">
                              {awards.map((award, aIdx) => {
                                const displayAward =
                                  award === "Golden Boot" && s.league
                                    ? `${s.league} Golden Boot`
                                    : award;
                                const isBoot = displayAward.includes("Golden Boot");
                                return (
                                  <span
                                    key={`ov-award-${aIdx}`}
                                    className={`inline-flex items-center gap-1 ${
                                      isBoot
                                        ? "text-emerald-700 dark:text-emerald-400"
                                        : "text-amber-700 dark:text-amber-400"
                                    }`}
                                  >
                                    <Award className="w-3 h-3 shrink-0" />
                                    <span>{displayAward}</span>
                                  </span>
                                );
                              })}
                              {trophies.map((trophy, tIdx) => (
                                <span
                                  key={`ov-trophy-${tIdx}`}
                                  className="inline-flex items-center gap-1 text-sky-700 dark:text-sky-400"
                                >
                                  <Trophy className="w-3 h-3 shrink-0" />
                                  <span>{trophy}</span>
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-[var(--text-faint)]">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export const SeasonOverviewTab = React.memo(SeasonOverviewTabInner);
