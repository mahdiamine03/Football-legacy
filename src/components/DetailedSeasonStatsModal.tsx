import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  Trophy,
  Award,
  Calendar,
  Shield,
  Search,
  ChevronRight,
  TrendingUp,
  BarChart2,
  List,
  Layers,
  Globe,
  Star,
  CheckCircle2,
  Medal,
  Activity,
  User,
  Target,
  Zap,
  Flame,
  Percent,
  ArrowRightLeft,
} from "lucide-react";
import { SeasonResult, Club } from "../types";
import { getDetailedSeasonStats } from "../utils/detailedSeasonStats";
import { getHistoricalLeagueSpec } from "../utils/historicalCompetitions";
import { CompetitionLogo } from "./CompetitionLogo";
import { ClubLogo } from "./ClubLogo";
import { AwardBadge } from "./AwardBadge";
import { TournamentBracketView } from "./TournamentBracketView";
import { getLeagueBroadcastTheme } from "../utils/leagueBroadcastThemes";
import { getSeasonStatLeaders } from "../utils/statLeaders";
import { StatLeaderStrip } from "./StatLeaderBadge";
import {
  calculateSofascoreSeasonRating,
  getSofascoreBadgeStyle,
  formatSofascoreRating,
} from "../utils/sofascoreRating";

interface Props {
  season: SeasonResult;
  playerClub?: Club | null;
  playerNation?: string;
  playerName?: string;
  playerAvatar?: string;
  isOpen: boolean;
  onClose: () => void;
}

export const DetailedSeasonStatsModal: React.FC<Props> = ({
  season,
  playerClub,
  playerNation = "Player",
  playerName = "Player",
  playerAvatar,
  isOpen,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<
    "overview" | "league" | "cup" | "continental" | "national" | "timeline"
  >("overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCupRound, setSelectedCupRound] = useState<string>("all");
  const [compTableMode, setCompTableMode] = useState<"attacking" | "passing" | "defending">("attacking");

  const { stageData, competitionBreakdown, stints } = useMemo(() => {
    return getDetailedSeasonStats(season, playerClub, playerNation);
  }, [season, playerClub, playerNation]);

  if (!isOpen || !season) return null;

  const totalMatches = season.matches || 0;
  const totalGoals = season.goals || 0;
  const totalAssists = season.assists || 0;
  const avgRating =
    typeof season.averageRating === "number" &&
    !isNaN(season.averageRating) &&
    season.averageRating > 0
      ? season.averageRating
      : 7.2;

  // Comprehensive Advanced Stat Metrics with robust fallback calculation
  const seasonShots = typeof season.shots === "number" && season.shots > 0 ? season.shots : Math.max(totalGoals, Math.round(totalMatches * 2.8 + totalGoals * 0.8));
  const seasonShotsOnTarget = typeof season.shotsOnTarget === "number" && season.shotsOnTarget > 0 ? season.shotsOnTarget : Math.max(totalGoals, Math.round(seasonShots * 0.48));
  const seasonXG = typeof season.xG === "number" && season.xG > 0 ? season.xG : Number((totalGoals * 0.88 + Math.max(0, seasonShots - totalGoals) * 0.08).toFixed(1));
  const seasonXA = typeof season.xA === "number" && season.xA > 0 ? season.xA : Number((totalAssists * 0.86 + (season.keyPasses || totalMatches) * 0.1).toFixed(1));
  const seasonKeyPasses = typeof season.keyPasses === "number" && season.keyPasses > 0 ? season.keyPasses : Math.max(totalAssists, Math.round(totalMatches * 1.6 + totalAssists * 0.8));
  const seasonBigChancesCreated = season.bigChancesCreated || Math.round(seasonKeyPasses * 0.35);
  const seasonPasses = typeof season.passes === "number" && season.passes > 0 ? season.passes : Math.round(totalMatches * 38);
  const seasonCompletedPasses = typeof season.completedPasses === "number" ? season.completedPasses : Math.round(seasonPasses * ((season.passAccuracy || 82) / 100));
  const seasonPassAccuracy = seasonPasses > 0 ? Math.round((seasonCompletedPasses / seasonPasses) * 100) : (season.passAccuracy || 82);
  const seasonDribbles = typeof season.dribbles === "number" && season.dribbles > 0 ? season.dribbles : Math.round(totalMatches * 2.4);
  const seasonCompletedDribbles = typeof season.completedDribbles === "number" ? season.completedDribbles : Math.round(seasonDribbles * 0.62);
  const seasonDribbleSuccess = seasonDribbles > 0 ? Math.round((seasonCompletedDribbles / seasonDribbles) * 100) : 62;
  const seasonTackles = typeof season.tackles === "number" && season.tackles > 0 ? season.tackles : Math.round(totalMatches * 1.5);
  const seasonTacklesWon = typeof season.tacklesWon === "number" ? season.tacklesWon : Math.round(seasonTackles * 0.72);
  const seasonTackleSuccess = seasonTackles > 0 ? Math.round((seasonTacklesWon / seasonTackles) * 100) : 72;
  const seasonInterceptions = typeof season.interceptions === "number" ? season.interceptions : Math.round(totalMatches * 1.1);
  const seasonClearances = typeof season.clearances === "number" ? season.clearances : Math.round(totalMatches * 0.9);
  const seasonRecoveries = typeof season.recoveries === "number" ? season.recoveries : Math.round(totalMatches * 2.8);
  const seasonDuels = typeof season.duels === "number" ? season.duels : Math.round(totalMatches * 8.5);
  const seasonDuelsWon = typeof season.duelsWon === "number" ? season.duelsWon : Math.round(seasonDuels * 0.58);
  const seasonDuelSuccess = seasonDuels > 0 ? Math.round((seasonDuelsWon / seasonDuels) * 100) : 58;
  const seasonCrosses = typeof season.crosses === "number" ? season.crosses : Math.round(totalMatches * 1.4);
  const seasonCompletedCrosses = typeof season.completedCrosses === "number" ? season.completedCrosses : Math.round(seasonCrosses * 0.38);
  const seasonYellowCards = typeof season.yellowCards === "number" ? season.yellowCards : Math.round(totalMatches * 0.08);
  const seasonRedCards = typeof season.redCards === "number" ? season.redCards : 0;
  const seasonFouls = typeof season.fouls === "number" ? season.fouls : Math.round(totalMatches * 0.7);
  const seasonSaves = typeof season.saves === "number" ? season.saves : 0;
  const seasonSavePercentage = typeof season.savePercentage === "number" ? season.savePercentage : (seasonSaves > 0 ? 76 : undefined);
  const seasonCleanSheets = season.cleanSheets || 0;
  const seasonStarts = season.starts ?? Math.round(totalMatches * 0.85);
  const seasonSubs = season.subs ?? Math.max(0, totalMatches - seasonStarts);
  const seasonMinutes = season.minutesPlayed ?? (seasonStarts * 90 + seasonSubs * 25);

  const leagueComp = competitionBreakdown?.find((c) => c.type === "league");
  const cupComp = competitionBreakdown?.find((c) => c.type === "cup");
  const uclComp = competitionBreakdown?.find((c) => c.type === "continental");
  const natComp = competitionBreakdown?.find((c) => c.type === "national");

  const leagueTable = stageData?.leagueTable || [];
  const searchQueryLower = (searchQuery || "").toLowerCase();
  const filteredLeagueTable = leagueTable.filter((t: any) =>
    ((t && t.name) || "").toLowerCase().includes(searchQueryLower)
  );

  const domesticCup = stageData?.domesticCup;
  const uclState = stageData?.ucl;

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-md overflow-hidden animate-fadeIn">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        className="relative w-full max-w-5xl h-[94dvh] sm:h-auto sm:max-h-[94dvh] paper-bg text-[var(--text-primary)] border border-[var(--border-color)] rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden flex flex-col sm:my-auto pb-safe"
      >
        {/* Header Bar */}
        <div className="p-3 sm:p-5 bg-[var(--bg-secondary)] border-b border-[var(--border-color)] flex items-center justify-between shrink-0 gap-2.5">
          <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
            <div className="relative shrink-0">
              <ClubLogo
                clubName={season.club}
                year={season.year}
                className="w-9 h-9 sm:w-14 sm:h-14 object-contain p-1 rounded-xl bg-[var(--bg-tertiary)] border border-[var(--border-color)] shadow-md"
              />
              <div className="absolute -bottom-1 -right-1">
                <CompetitionLogo
                  competitionName={getHistoricalLeagueSpec(season.league, season.year).eraDisplayName}
                  year={season.year}
                  className="w-4 h-4 sm:w-6 sm:h-6 object-contain rounded-full bg-[var(--bg-primary)] border border-amber-500/60 p-0.5"
                />
              </div>
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                <span className="text-[9px] sm:text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 bg-amber-500/15 border border-amber-500/30 px-1.5 sm:px-2 py-0.5 rounded-full whitespace-nowrap">
                  {season.year - 1}/{String(season.year).slice(-2)} Campaign
                </span>
                <span className="text-[9px] sm:text-xs font-semibold text-[var(--text-muted)] whitespace-nowrap">
                  Age {season.age} • OVR {season.ovr || 82}
                </span>
              </div>
              <h2 className="text-base sm:text-2xl font-black font-display tracking-wide uppercase truncate text-[var(--text-primary)] mt-0.5">
                {season.club}{" "}
                <span className="text-[var(--text-muted)] text-[11px] sm:text-sm font-normal">
                  ({getHistoricalLeagueSpec(season.league, season.year).eraDisplayName})
                </span>
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close Detailed Stats"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] transition-colors shrink-0 border border-[var(--border-color)]/50 cursor-pointer"
            title="Close Detailed Stats"
          >
            <X className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        </div>

        {/* Top Summary Metrics Strip */}
        <div className="grid grid-cols-4 sm:grid-cols-4 lg:grid-cols-7 gap-1 sm:gap-2 p-1.5 sm:p-3 bg-[var(--bg-secondary)]/80 border-b border-[var(--border-color)] text-center shrink-0">
          <div className="p-1.5 sm:p-2 bg-[var(--bg-tertiary)]/80 rounded-lg sm:rounded-xl border border-[var(--border-color)]/60 shadow-sm">
            <span className="text-[8px] sm:text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] block truncate">
              Apps
            </span>
            <span className="text-xs sm:text-lg font-black text-[var(--text-primary)] block leading-tight">{totalMatches}</span>
            <span className="text-[7px] sm:text-[9px] text-[var(--text-faint)] block truncate">
              {season.starts || Math.round(totalMatches * 0.85)} St
            </span>
          </div>

          <div className="p-1.5 sm:p-2 bg-[var(--bg-tertiary)]/80 rounded-lg sm:rounded-xl border border-[var(--border-color)]/60 shadow-sm">
            <span className="text-[8px] sm:text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 block truncate">
              Goals
            </span>
            <span className="text-xs sm:text-lg font-black text-emerald-600 dark:text-emerald-400 block leading-tight">
              {totalGoals}
            </span>
            <span className="text-[7px] sm:text-[9px] text-[var(--text-faint)] block truncate">
              xG {season.xG || (totalGoals * 0.85).toFixed(1)}
            </span>
          </div>

          <div className="p-1.5 sm:p-2 bg-[var(--bg-tertiary)]/80 rounded-lg sm:rounded-xl border border-[var(--border-color)]/60 shadow-sm">
            <span className="text-[8px] sm:text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 block truncate">
              Assists
            </span>
            <span className="text-xs sm:text-lg font-black text-blue-600 dark:text-blue-400 block leading-tight">
              {totalAssists}
            </span>
            <span className="text-[7px] sm:text-[9px] text-[var(--text-faint)] block truncate">
              xA {season.xA || (totalAssists * 0.85).toFixed(1)}
            </span>
          </div>

          {(() => {
            const topRatingStyle = getSofascoreBadgeStyle(avgRating);
            return (
              <div className="p-1.5 sm:p-2 bg-[var(--bg-tertiary)]/80 rounded-lg sm:rounded-xl border border-[var(--border-color)]/60 shadow-sm flex flex-col items-center justify-center">
                <span className="text-[8px] sm:text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] block truncate mb-0.5">
                  Sofascore Rtg
                </span>
                <span
                  className={`px-2 py-0.5 rounded-md text-xs sm:text-base font-black font-mono tabular-nums border leading-tight ${topRatingStyle.bgClass} ${topRatingStyle.textClass} ${topRatingStyle.borderClass} ${topRatingStyle.glowClass || ""}`}
                >
                  {formatSofascoreRating(avgRating)}
                </span>
                <span className="text-[7px] sm:text-[9px] text-[var(--text-faint)] block truncate mt-0.5">
                  {topRatingStyle.label}
                </span>
              </div>
            );
          })()}

          <div className="p-1.5 sm:p-2 bg-[var(--bg-tertiary)]/80 rounded-lg sm:rounded-xl border border-[var(--border-color)]/60 shadow-sm">
            <span className="text-[8px] sm:text-[10px] font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400 block truncate">
              G+A
            </span>
            <span className="text-xs sm:text-lg font-black text-purple-600 dark:text-purple-400 block leading-tight">
              {totalGoals + totalAssists}
            </span>
            <span className="text-[7px] sm:text-[9px] text-[var(--text-faint)] block truncate">
              {totalMatches > 0
                ? ((totalGoals + totalAssists) / totalMatches).toFixed(2)
                : 0} /m
            </span>
          </div>

          <div className="p-1.5 sm:p-2 bg-[var(--bg-tertiary)]/80 rounded-lg sm:rounded-xl border border-[var(--border-color)]/60 shadow-sm">
            <span className="text-[8px] sm:text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] block truncate">
              Clean Sheets
            </span>
            <span className="text-xs sm:text-lg font-black text-[var(--text-primary)] block leading-tight">
              {season.cleanSheets || 0}
            </span>
            <span className="text-[7px] sm:text-[9px] text-[var(--text-faint)] block truncate">Def</span>
          </div>

          <div className="p-1.5 sm:p-2 bg-[var(--bg-tertiary)]/80 rounded-lg sm:rounded-xl border border-[var(--border-color)]/60 shadow-sm col-span-2 sm:col-span-1">
            <span className="text-[8px] sm:text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-500 block truncate">
              Trophies
            </span>
            <span className="text-xs sm:text-lg font-black text-amber-600 dark:text-amber-400 block leading-tight">
              {season.trophies ? season.trophies.length : 0}
            </span>
            <span className="text-[7px] sm:text-[9px] text-[var(--text-faint)] block truncate">Titles</span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 sm:gap-1.5 p-1.5 sm:p-2 bg-[var(--bg-secondary)] border-b border-[var(--border-color)] overflow-x-auto shrink-0 scrollbar-none overscroll-x-contain touch-pan-x" style={{ WebkitOverflowScrolling: "touch" }}>
          <button
            onClick={() => setActiveTab("overview")}
            className={`px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-xl text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap flex items-center gap-1 sm:gap-1.5 shrink-0 ${
              activeTab === "overview"
                ? "bg-amber-500 text-slate-950 shadow-md font-black"
                : "text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] border border-[var(--border-color)]/30"
            }`}
          >
            <BarChart2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> Overview & Comps
          </button>

          {leagueComp && (
            <button
              onClick={() => setActiveTab("league")}
              className={`px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-xl text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap flex items-center gap-1 sm:gap-1.5 shrink-0 ${
                activeTab === "league"
                  ? "bg-amber-500 text-slate-950 shadow-md font-black"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] border border-[var(--border-color)]/30"
              }`}
            >
              <Trophy className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> League Table
            </button>
          )}

          {cupComp && (
            <button
              onClick={() => setActiveTab("cup")}
              className={`px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-xl text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap flex items-center gap-1 sm:gap-1.5 shrink-0 ${
                activeTab === "cup"
                  ? "bg-amber-500 text-slate-950 shadow-md font-black"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] border border-[var(--border-color)]/30"
              }`}
            >
              <Shield className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> {cupComp.shortName || "Domestic Cup"}
            </button>
          )}

          {uclComp && (
            <button
              onClick={() => setActiveTab("continental")}
              className={`px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-xl text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap flex items-center gap-1 sm:gap-1.5 shrink-0 ${
                activeTab === "continental"
                  ? "bg-amber-500 text-slate-950 shadow-md font-black"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] border border-[var(--border-color)]/30"
              }`}
            >
              <Globe className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> {uclComp.shortName || "Continental"}
            </button>
          )}

          {natComp && (
            <button
              onClick={() => setActiveTab("national")}
              className={`px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-xl text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap flex items-center gap-1 sm:gap-1.5 shrink-0 ${
                activeTab === "national"
                  ? "bg-amber-500 text-slate-950 shadow-md font-black"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] border border-[var(--border-color)]/30"
              }`}
            >
              <Medal className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> National Team
            </button>
          )}

          <button
            onClick={() => setActiveTab("timeline")}
            className={`px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-xl text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap flex items-center gap-1 sm:gap-1.5 shrink-0 ${
              activeTab === "timeline"
                ? "bg-amber-500 text-slate-950 shadow-md font-black"
                : "text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] border border-[var(--border-color)]/30"
            }`}
          >
            <Activity className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> Match Timeline
          </button>
        </div>

        {/* Modal Tab Content */}
        <div className="p-3 sm:p-6 overflow-y-auto flex-1 space-y-4 sm:space-y-6 scroll-gpu-layer touch-pan-y custom-scrollbar">
          {/* TAB 1: OVERVIEW & COMPETITIONS */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              {/* Mid-Season Transfer Stint Breakdown (if transferred in January) */}
              {((season.stints && season.stints.length > 1) || (season.club && season.club.includes(" & ")) || (stints && stints.length > 1)) && (
                <div className="p-4 sm:p-5 bg-[var(--bg-secondary)]/90 border border-amber-500/30 rounded-2xl space-y-3.5 shadow-sm">
                  <div className="flex items-center justify-between flex-wrap gap-2 border-b border-[var(--border-color)] pb-2.5">
                    <div className="flex items-center gap-2">
                      <ArrowRightLeft className="w-4 h-4 text-amber-500" />
                      <h4 className="text-xs sm:text-sm font-black uppercase tracking-wider text-amber-500">
                        Mid-Season Transfer Stint Breakdown
                      </h4>
                    </div>
                    <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider">
                      Individual Club Performances & Combined Full-Season Total
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {(() => {
                      const rawList = (season.stints && season.stints.length > 1)
                        ? season.stints
                        : (stints && stints.length > 1)
                        ? stints.map((d: any) => (d.stint ? d.stint : d))
                        : (season.club && season.club.includes(" & "))
                        ? [
                            {
                              club: season.club.split(" & ")[0]?.trim() || "Club A",
                              league: season.league || "First Half Club",
                              period: "first_half",
                              matches: Math.round((season.matches || 0) * 0.48),
                              goals: Math.round((season.goals || 0) * 0.45),
                              assists: Math.round((season.assists || 0) * 0.45),
                              averageRating: season.averageRating || 7.0,
                              leagueFinish: season.leagueFinish || 6,
                            },
                            {
                              club: season.club.split(" & ")[1]?.trim() || "Club B",
                              league: season.league || "Second Half Club",
                              period: "second_half",
                              matches: (season.matches || 0) - Math.round((season.matches || 0) * 0.48),
                              goals: (season.goals || 0) - Math.round((season.goals || 0) * 0.45),
                              assists: (season.assists || 0) - Math.round((season.assists || 0) * 0.45),
                              averageRating: season.averageRating || 7.0,
                              leagueFinish: season.leagueFinish || 2,
                            },
                          ]
                        : [];

                      return rawList.map((rawStint: any, idx: number) => {
                        const stintClub = rawStint.club || rawStint.name || (idx === 0 ? "Club A" : "Club B");
                        const stintLeague = rawStint.league || season.league || "League";
                        const stintPeriod = rawStint.period || (idx === 0 ? "first_half" : "second_half");
                        const stintMatches = rawStint.matches ?? 0;
                        const stintGoals = rawStint.goals ?? 0;
                        const stintAssists = rawStint.assists ?? 0;
                        const stintRating = Number(rawStint.averageRating || season.averageRating || 7.2).toFixed(2);

                        return (
                          <div
                            key={idx}
                            className="p-3.5 bg-[var(--bg-tertiary)]/70 border border-[var(--border-color)] rounded-xl space-y-2.5 shadow-sm"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div className="w-8 h-8 rounded-lg bg-[var(--bg-primary)] border border-[var(--border-color)] p-1 flex items-center justify-center shrink-0">
                                  <ClubLogo clubName={stintClub} year={season.year} className="w-full h-full object-contain" />
                                </div>
                                <div className="min-w-0">
                                  <span className="text-[9px] font-bold uppercase tracking-wider text-amber-500 block">
                                    {stintPeriod === "first_half" ? "1st Half Stint (Pre-Jan)" : "2nd Half Stint (Post-Jan)"}
                                  </span>
                                  <h5 className="text-sm font-black uppercase text-[var(--text-primary)] truncate">
                                    {stintClub}
                                  </h5>
                                </div>
                              </div>
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[var(--bg-primary)] text-[var(--text-muted)] border border-[var(--border-color)] shrink-0">
                                {stintLeague}
                              </span>
                            </div>

                            <div className="grid grid-cols-4 gap-1.5 text-center pt-1 border-t border-[var(--border-color)]/60">
                              <div className="p-1.5 rounded bg-[var(--bg-primary)]/80">
                                <span className="text-[8px] uppercase text-[var(--text-muted)] block font-bold">Apps</span>
                                <span className="text-xs font-black text-[var(--text-primary)]">{stintMatches}</span>
                              </div>
                              <div className="p-1.5 rounded bg-[var(--bg-primary)]/80">
                                <span className="text-[8px] uppercase text-emerald-500 block font-bold">Goals</span>
                                <span className="text-xs font-black text-emerald-500">{stintGoals}</span>
                              </div>
                              <div className="p-1.5 rounded bg-[var(--bg-primary)]/80">
                                <span className="text-[8px] uppercase text-blue-500 block font-bold">Assists</span>
                                <span className="text-xs font-black text-blue-500">{stintAssists}</span>
                              </div>
                              <div className="p-1.5 rounded bg-[var(--bg-primary)]/80">
                                <span className="text-[8px] uppercase text-amber-500 block font-bold">Rating</span>
                                <span className="text-xs font-black text-amber-500">{stintRating}</span>
                              </div>
                            </div>
                          </div>
                        );
                      });
                    })()}
                  </div>
                </div>
              )}

              {/* Sofascore Official Season Performance Breakdown */}
              {(() => {
                const fallbackEval = calculateSofascoreSeasonRating({
                  position: "CM",
                  matches: totalMatches,
                  starts: seasonStarts,
                  minutesPlayed: seasonMinutes,
                  goals: totalGoals,
                  assists: totalAssists,
                  shots: seasonShots,
                  shotsOnTarget: seasonShotsOnTarget,
                  keyPasses: seasonKeyPasses,
                  bigChancesCreated: seasonBigChancesCreated,
                  passes: seasonPasses,
                  completedPasses: seasonCompletedPasses,
                  passAccuracy: seasonPassAccuracy,
                  dribbles: seasonDribbles,
                  completedDribbles: seasonCompletedDribbles,
                  tackles: seasonTackles,
                  tacklesWon: seasonTacklesWon,
                  interceptions: seasonInterceptions,
                  clearances: seasonClearances,
                  recoveries: seasonRecoveries,
                  duels: seasonDuels,
                  duelsWon: seasonDuelsWon,
                  cleanSheets: seasonCleanSheets,
                  saves: seasonSaves,
                  savePercentage: seasonSavePercentage,
                  yellowCards: seasonYellowCards,
                  redCards: seasonRedCards,
                  fouls: seasonFouls,
                  motms: season.motms || 0,
                  ovr: season.ovr || 80,
                });

                const subRatings = season.sofascoreSubRatings || fallbackEval.subRatings;
                const peakRating = season.highestMatchRating || fallbackEval.highestMatchRating;
                const perfectTens = season.perfectTenMatches ?? fallbackEval.perfectTenMatches;
                const ninePlus = season.ninePlusMatches ?? fallbackEval.ninePlusMatches;
                const eightPlus = season.eightPlusMatches ?? fallbackEval.eightPlusMatches;
                const mainBadge = getSofascoreBadgeStyle(avgRating);
                const peakBadge = getSofascoreBadgeStyle(peakRating);

                const subAxes = [
                  { label: "Attacking", value: subRatings.attacking },
                  { label: "Creativity", value: subRatings.creativity },
                  { label: "Passing", value: subRatings.passing },
                  { label: "Defending", value: subRatings.defending },
                  { label: "Discipline", value: subRatings.discipline },
                ];

                return (
                  <div className="bg-[var(--bg-secondary)]/90 border border-[var(--border-color)] rounded-2xl p-4 sm:p-6 space-y-4 shadow-sm">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--border-color)] pb-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={`px-3 py-1.5 rounded-xl font-black font-mono tabular-nums text-lg sm:text-2xl border shadow-md flex items-center gap-1.5 ${mainBadge.bgClass} ${mainBadge.textClass} ${mainBadge.borderClass} ${mainBadge.glowClass || ""}`}
                        >
                          {avgRating >= 9.95 && <Star className="w-4 h-4 fill-amber-300 text-amber-300" />}
                          <span>{formatSofascoreRating(avgRating)}</span>
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-sm sm:text-base font-black uppercase tracking-wide text-[var(--text-primary)]">
                              Sofascore Statistical Rating
                            </h3>
                            <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-[var(--text-secondary)]">
                              {mainBadge.label}
                            </span>
                          </div>
                          <p className="text-[10px] sm:text-xs text-[var(--text-muted)]">
                            6.50 baseline algorithm weighted by per-90 output, efficiency & match impact
                          </p>
                        </div>
                      </div>

                      {/* Peak & Milestone Counters */}
                      <div className="grid grid-cols-3 gap-2 sm:flex sm:items-center">
                        <div className="px-3 py-1.5 rounded-xl bg-[var(--bg-tertiary)]/80 border border-[var(--border-color)] text-center">
                          <span className="text-[9px] font-mono uppercase tracking-wider text-[var(--text-muted)] block">
                            Peak Match
                          </span>
                          <span
                            className={`inline-block mt-0.5 px-1.5 py-0.2 rounded text-xs font-black font-mono tabular-nums border ${peakBadge.bgClass} ${peakBadge.textClass} ${peakBadge.borderClass}`}
                          >
                            {formatSofascoreRating(peakRating)}
                          </span>
                        </div>

                        <div className="px-3 py-1.5 rounded-xl bg-[var(--bg-tertiary)]/80 border border-indigo-500/30 text-center">
                          <span className="text-[9px] font-mono uppercase tracking-wider text-indigo-400 block">
                            10.0 Perfect
                          </span>
                          <span className="text-xs sm:text-sm font-black font-mono tabular-nums text-amber-400 flex items-center justify-center gap-1 mt-0.5">
                            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                            {perfectTens}
                          </span>
                        </div>

                        <div className="px-3 py-1.5 rounded-xl bg-[var(--bg-tertiary)]/80 border border-[var(--border-color)] text-center">
                          <span className="text-[9px] font-mono uppercase tracking-wider text-[var(--text-muted)] block">
                            9.0+ / 8.0+
                          </span>
                          <span className="text-xs sm:text-sm font-black font-mono tabular-nums text-sky-400 block mt-0.5">
                            {ninePlus} / {eightPlus}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* 5-Axis Sub-Ratings Breakdown */}
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 sm:gap-3 pt-1">
                      {subAxes.map((axis) => {
                        const axisBadge = getSofascoreBadgeStyle(axis.value);
                        const pct = Math.max(15, Math.min(100, ((axis.value - 5.0) / 5.0) * 100));
                        return (
                          <div
                            key={axis.label}
                            className="p-2.5 rounded-xl bg-[var(--bg-tertiary)]/60 border border-[var(--border-color)]/70 space-y-1.5"
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                                {axis.label}
                              </span>
                              <span
                                className={`px-1.5 py-0.5 rounded text-[10px] font-black font-mono tabular-nums border ${axisBadge.bgClass} ${axisBadge.textClass} ${axisBadge.borderClass}`}
                              >
                                {axis.value.toFixed(1)}
                              </span>
                            </div>
                            <div className="w-full h-1.5 bg-[var(--bg-primary)] rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full ${axisBadge.bgClass}`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              {/* Competition Breakdown Table */}
              <div className="bg-[var(--bg-secondary)]/80 border border-[var(--border-color)] rounded-2xl p-4 sm:p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--border-color)] pb-3">
                  <div>
                    <h3 className="text-base sm:text-lg font-black uppercase tracking-wide flex items-center gap-2 text-amber-600 dark:text-amber-400">
                      <BarChart2 className="w-5 h-5" /> Per-Competition Detailed Breakdown
                    </h3>
                    <p className="text-[10px] sm:text-xs text-[var(--text-muted)]">
                      Calculated from match simulation engine
                    </p>
                  </div>

                  {/* Mode Selector */}
                  <div className="flex items-center gap-1 bg-[var(--bg-tertiary)] p-1 rounded-xl border border-[var(--border-color)] self-start sm:self-auto">
                    <button
                      onClick={() => setCompTableMode("attacking")}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase transition-all ${
                        compTableMode === "attacking"
                          ? "bg-amber-500 text-slate-950 font-black shadow-sm"
                          : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      Attacking (G/xG/Shots)
                    </button>
                    <button
                      onClick={() => setCompTableMode("passing")}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase transition-all ${
                        compTableMode === "passing"
                          ? "bg-blue-500 text-white font-black shadow-sm"
                          : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      Passing & Playmaking
                    </button>
                    <button
                      onClick={() => setCompTableMode("defending")}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase transition-all ${
                        compTableMode === "defending"
                          ? "bg-emerald-500 text-slate-950 font-black shadow-sm"
                          : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      Defending & Cards
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto rounded-xl border border-[var(--border-color)]">
                  <table className="w-full text-left text-sm min-w-[660px]">
                    <thead>
                      {compTableMode === "attacking" && (
                        <tr className="bg-[var(--bg-tertiary)]/80 text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)] border-b border-[var(--border-color)] pb-2">
                          <th className="py-2.5 px-3">Competition</th>
                          <th className="py-2.5 px-3">Finish / Stage</th>
                          <th className="py-2.5 px-3 text-center">Apps</th>
                          <th className="py-2.5 px-3 text-center text-emerald-600 dark:text-emerald-400">Goals</th>
                          <th className="py-2.5 px-3 text-center text-blue-600 dark:text-blue-400">Ast</th>
                          <th className="py-2.5 px-3 text-center text-amber-600 dark:text-amber-400">Rating</th>
                          <th className="py-2.5 px-3 text-center text-emerald-500 dark:text-emerald-300">xG</th>
                          <th className="py-2.5 px-3 text-center text-blue-500 dark:text-blue-300">xA</th>
                          <th className="py-2.5 px-3 text-center">Shots</th>
                          <th className="py-2.5 px-3 text-center">SoT</th>
                          <th className="py-2.5 px-3 text-center">Conv %</th>
                        </tr>
                      )}

                      {compTableMode === "passing" && (
                        <tr className="bg-[var(--bg-tertiary)]/80 text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)] border-b border-[var(--border-color)] pb-2">
                          <th className="py-2.5 px-3">Competition</th>
                          <th className="py-2.5 px-3">Finish / Stage</th>
                          <th className="py-2.5 px-3 text-center">Apps</th>
                          <th className="py-2.5 px-3 text-center text-blue-600 dark:text-blue-400">Ast</th>
                          <th className="py-2.5 px-3 text-center text-blue-500 dark:text-blue-300">xA</th>
                          <th className="py-2.5 px-3 text-center text-purple-600 dark:text-purple-300">Key Passes</th>
                          <th className="py-2.5 px-3 text-center">Passes</th>
                          <th className="py-2.5 px-3 text-center text-emerald-600 dark:text-emerald-400">Comp. Passes</th>
                          <th className="py-2.5 px-3 text-center text-amber-600 dark:text-amber-400">Pass Acc %</th>
                          <th className="py-2.5 px-3 text-center">Dribbles</th>
                        </tr>
                      )}

                      {compTableMode === "defending" && (
                        <tr className="bg-[var(--bg-tertiary)]/80 text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)] border-b border-[var(--border-color)] pb-2">
                          <th className="py-2.5 px-3">Competition</th>
                          <th className="py-2.5 px-3">Finish / Stage</th>
                          <th className="py-2.5 px-3 text-center">Apps</th>
                          <th className="py-2.5 px-3 text-center text-emerald-600 dark:text-emerald-400">Clean Sheets</th>
                          <th className="py-2.5 px-3 text-center text-sky-600 dark:text-sky-400">Tackles</th>
                          <th className="py-2.5 px-3 text-center text-emerald-500 dark:text-emerald-300">Tackles Won</th>
                          <th className="py-2.5 px-3 text-center text-purple-600 dark:text-purple-300">Interceptions</th>
                          <th className="py-2.5 px-3 text-center text-indigo-600 dark:text-indigo-300">Clearances</th>
                          <th className="py-2.5 px-3 text-center text-amber-600 dark:text-yellow-400">Yellow</th>
                          <th className="py-2.5 px-3 text-center text-rose-600 dark:text-red-400">Red</th>
                        </tr>
                      )}
                    </thead>
                    <tbody className="divide-y divide-[var(--border-color)]/40 font-medium">
                      {competitionBreakdown.map((comp) => {
                        const compShots = comp.shots || Math.round(seasonShots * (comp.matches / Math.max(1, totalMatches)));
                        const compSoT = comp.shotsOnTarget ?? Math.min(compShots, Math.max(comp.goals, Math.round(compShots * 0.48)));
                        const compPasses = comp.passes ?? Math.round(seasonPasses * (comp.matches / Math.max(1, totalMatches)));
                        const compCompPasses = comp.completedPasses ?? Math.round(compPasses * ((season.passAccuracy || 82) / 100));
                        const compPassAcc = compPasses > 0 ? Math.round((compCompPasses / compPasses) * 100) : (season.passAccuracy || 82);
                        const compTackles = comp.tackles || Math.round(seasonTackles * (comp.matches / Math.max(1, totalMatches)));
                        const compTacklesWon = comp.tacklesWon ?? Math.round(compTackles * 0.72);
                        const compInt = comp.interceptions ?? Math.round(seasonInterceptions * (comp.matches / Math.max(1, totalMatches)));
                        const compClear = comp.clearances ?? Math.round(seasonClearances * (comp.matches / Math.max(1, totalMatches)));

                        return (
                          <tr
                            key={comp.id}
                            className="hover:bg-[var(--bg-tertiary)]/40 transition-colors"
                          >
                            <td className="py-3 px-3">
                              <div className="flex items-center gap-2">
                                <CompetitionLogo
                                  competitionName={comp.type === "league" ? getHistoricalLeagueSpec(comp.name, season.year).eraDisplayName : comp.name}
                                  year={season.year}
                                  className="w-6 h-6 object-contain"
                                />
                                <div>
                                  <span className="font-bold text-[var(--text-primary)] block">
                                    {comp.type === "league" ? getHistoricalLeagueSpec(comp.name, season.year).eraDisplayName : comp.name}
                                  </span>
                                  <span className="text-[10px] text-[var(--text-muted)] capitalize">
                                    {comp.type}
                                  </span>
                                </div>
                              </div>
                            </td>

                            <td className="py-3 px-3 text-xs font-semibold text-amber-600 dark:text-amber-300">
                              {comp.stageReached}
                            </td>

                            <td className="py-3 px-3 text-center font-bold text-[var(--text-primary)]">
                              {comp.matches}{" "}
                              <span className="text-[10px] text-[var(--text-muted)] block font-normal">
                                ({comp.starts}S / {comp.subs}B)
                              </span>
                            </td>

                            {compTableMode === "attacking" && (
                              <>
                                <td className="py-3 px-3 text-center font-bold text-emerald-600 dark:text-emerald-400">
                                  {comp.goals}
                                </td>
                                <td className="py-3 px-3 text-center font-bold text-blue-600 dark:text-blue-400">
                                  {comp.assists}
                                </td>
                                <td className="py-3 px-3 text-center">
                                  {(() => {
                                    const compRtg =
                                      typeof comp.averageRating === "number" && !isNaN(comp.averageRating)
                                        ? comp.averageRating
                                        : avgRating;
                                    const cBadge = getSofascoreBadgeStyle(compRtg);
                                    return (
                                      <span
                                        className={`inline-block px-2 py-0.5 rounded text-xs font-black font-mono tabular-nums border ${cBadge.bgClass} ${cBadge.textClass} ${cBadge.borderClass}`}
                                      >
                                        {formatSofascoreRating(compRtg)}
                                      </span>
                                    );
                                  })()}
                                </td>
                                <td className="py-3 px-3 text-center text-emerald-600 dark:text-emerald-300 font-semibold">
                                  {comp.xG}
                                </td>
                                <td className="py-3 px-3 text-center text-blue-600 dark:text-blue-300 font-semibold">
                                  {comp.xA}
                                </td>
                                <td className="py-3 px-3 text-center text-[var(--text-secondary)]">
                                  {compShots}
                                </td>
                                <td className="py-3 px-3 text-center text-[var(--text-primary)] font-semibold">
                                  {compSoT}
                                </td>
                                <td className="py-3 px-3 text-center text-[var(--text-muted)]">
                                  {compShots > 0 ? `${Math.round((comp.goals / compShots) * 100)}%` : "0%"}
                                </td>
                              </>
                            )}

                            {compTableMode === "passing" && (
                              <>
                                <td className="py-3 px-3 text-center font-bold text-blue-600 dark:text-blue-400">
                                  {comp.assists}
                                </td>
                                <td className="py-3 px-3 text-center text-blue-600 dark:text-blue-300 font-semibold">
                                  {comp.xA}
                                </td>
                                <td className="py-3 px-3 text-center font-bold text-purple-600 dark:text-purple-300">
                                  {comp.keyPasses}
                                </td>
                                <td className="py-3 px-3 text-center text-[var(--text-secondary)]">
                                  {compPasses}
                                </td>
                                <td className="py-3 px-3 text-center font-semibold text-emerald-600 dark:text-emerald-400">
                                  {compCompPasses}
                                </td>
                                <td className="py-3 px-3 text-center font-bold text-amber-600 dark:text-amber-400">
                                  {compPassAcc}%
                                </td>
                                <td className="py-3 px-3 text-center text-[var(--text-secondary)]">
                                  {comp.dribbles}
                                </td>
                              </>
                            )}

                            {compTableMode === "defending" && (
                              <>
                                <td className="py-3 px-3 text-center font-bold text-emerald-600 dark:text-emerald-400">
                                  {comp.cleanSheets}
                                </td>
                                <td className="py-3 px-3 text-center text-sky-600 dark:text-sky-400 font-semibold">
                                  {compTackles}
                                </td>
                                <td className="py-3 px-3 text-center font-bold text-emerald-600 dark:text-emerald-300">
                                  {compTacklesWon}
                                </td>
                                <td className="py-3 px-3 text-center text-purple-600 dark:text-purple-300 font-semibold">
                                  {compInt}
                                </td>
                                <td className="py-3 px-3 text-center text-indigo-600 dark:text-indigo-300">
                                  {compClear}
                                </td>
                                <td className="py-3 px-3 text-center text-amber-600 dark:text-yellow-400 font-bold">
                                  {comp.yellowCards}
                                </td>
                                <td className="py-3 px-3 text-center text-rose-600 dark:text-red-400 font-bold">
                                  {comp.redCards}
                                </td>
                              </>
                            )}
                          </tr>
                        );
                      })}

                      {/* Total Summary Row */}
                      <tr className="bg-[var(--bg-tertiary)] font-black border-t-2 border-amber-500/50 text-[var(--text-primary)]">
                        <td className="py-3 px-3 uppercase text-amber-600 dark:text-amber-400">
                          Season Totals
                        </td>
                        <td className="py-3 px-3 text-xs text-amber-600 dark:text-amber-400">
                          {season.trophies?.length || 0} Silverware
                        </td>
                        <td className="py-3 px-3 text-center text-amber-600 dark:text-amber-400 font-black">
                          {totalMatches}
                        </td>

                        {compTableMode === "attacking" && (
                          <>
                            <td className="py-3 px-3 text-center text-emerald-600 dark:text-emerald-400 font-black">
                              {totalGoals}
                            </td>
                            <td className="py-3 px-3 text-center text-blue-600 dark:text-blue-400 font-black">
                              {totalAssists}
                            </td>
                            <td className="py-3 px-3 text-center">
                              {(() => {
                                const totalBadge = getSofascoreBadgeStyle(avgRating);
                                return (
                                  <span
                                    className={`inline-block px-2 py-0.5 rounded text-xs font-black font-mono tabular-nums border ${totalBadge.bgClass} ${totalBadge.textClass} ${totalBadge.borderClass}`}
                                  >
                                    {formatSofascoreRating(avgRating)}
                                  </span>
                                );
                              })()}
                            </td>
                            <td className="py-3 px-3 text-center text-emerald-600 dark:text-emerald-300 font-black">
                              {seasonXG}
                            </td>
                            <td className="py-3 px-3 text-center text-blue-600 dark:text-blue-300 font-black">
                              {seasonXA}
                            </td>
                            <td className="py-3 px-3 text-center text-[var(--text-primary)] font-black">
                              {seasonShots}
                            </td>
                            <td className="py-3 px-3 text-center text-[var(--text-primary)] font-black">
                              {seasonShotsOnTarget}
                            </td>
                            <td className="py-3 px-3 text-center text-[var(--text-primary)] font-black">
                              {seasonShots > 0 ? `${Math.round((totalGoals / seasonShots) * 100)}%` : "0%"}
                            </td>
                          </>
                        )}

                        {compTableMode === "passing" && (
                          <>
                            <td className="py-3 px-3 text-center text-blue-600 dark:text-blue-400 font-black">
                              {totalAssists}
                            </td>
                            <td className="py-3 px-3 text-center text-blue-600 dark:text-blue-300 font-black">
                              {seasonXA}
                            </td>
                            <td className="py-3 px-3 text-center text-purple-600 dark:text-purple-300 font-black">
                              {seasonKeyPasses}
                            </td>
                            <td className="py-3 px-3 text-center text-[var(--text-primary)] font-black">
                              {seasonPasses}
                            </td>
                            <td className="py-3 px-3 text-center text-emerald-600 dark:text-emerald-400 font-black">
                              {seasonCompletedPasses}
                            </td>
                            <td className="py-3 px-3 text-center text-amber-600 dark:text-amber-400 font-black">
                              {seasonPassAccuracy}%
                            </td>
                            <td className="py-3 px-3 text-center text-[var(--text-primary)] font-black">
                              {seasonDribbles}
                            </td>
                          </>
                        )}

                        {compTableMode === "defending" && (
                          <>
                            <td className="py-3 px-3 text-center text-emerald-600 dark:text-emerald-400 font-black">
                              {seasonCleanSheets}
                            </td>
                            <td className="py-3 px-3 text-center text-sky-600 dark:text-sky-400 font-black">
                              {seasonTackles}
                            </td>
                            <td className="py-3 px-3 text-center text-emerald-600 dark:text-emerald-300 font-black">
                              {seasonTacklesWon}
                            </td>
                            <td className="py-3 px-3 text-center text-purple-600 dark:text-purple-300 font-black">
                              {seasonInterceptions}
                            </td>
                            <td className="py-3 px-3 text-center text-indigo-600 dark:text-indigo-300 font-black">
                              {seasonClearances}
                            </td>
                            <td className="py-3 px-3 text-center text-amber-600 dark:text-yellow-400 font-black">
                              {seasonYellowCards}
                            </td>
                            <td className="py-3 px-3 text-center text-rose-600 dark:text-red-400 font-black">
                              {seasonRedCards}
                            </td>
                          </>
                        )}
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* COMPREHENSIVE CATEGORIZED ADVANCED POSITION STAT MATRICES */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black uppercase tracking-wider text-purple-600 dark:text-purple-400 flex items-center gap-2">
                    <Activity className="w-4 h-4" /> Full Campaign Performance Metrics & Positional Breakdown
                  </h3>
                  <span className="text-[10px] text-[var(--text-muted)]">
                    {totalMatches} Matches • {seasonMinutes} Minutes Played
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* Card 1: Attacking & Shooting */}
                  <div className="bg-[var(--bg-secondary)]/80 border border-[var(--border-color)] rounded-2xl p-4 space-y-3">
                    <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-2">
                      <span className="text-xs font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                        <Target className="w-3.5 h-3.5" /> Attacking & Shooting
                      </span>
                      <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">
                        {totalMatches > 0 ? (totalGoals / totalMatches).toFixed(2) : 0} G/M
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="p-2 rounded-xl bg-[var(--bg-tertiary)]/70 border border-[var(--border-color)]/60">
                        <span className="text-[9px] uppercase text-[var(--text-muted)] block font-bold">Goals / xG</span>
                        <span className="text-sm font-black text-emerald-600 dark:text-emerald-400 mt-0.5 block">{totalGoals} / {seasonXG}</span>
                        <span className="text-[8px] text-[var(--text-faint)]">
                          {totalGoals >= seasonXG ? `+${(totalGoals - seasonXG).toFixed(1)} xG diff` : `${(totalGoals - seasonXG).toFixed(1)} xG diff`}
                        </span>
                      </div>

                      <div className="p-2 rounded-xl bg-[var(--bg-tertiary)]/70 border border-[var(--border-color)]/60">
                        <span className="text-[9px] uppercase text-[var(--text-muted)] block font-bold">Shots (SoT)</span>
                        <span className="text-sm font-black text-[var(--text-primary)] mt-0.5 block">{seasonShots} ({seasonShotsOnTarget})</span>
                        <span className="text-[8px] text-[var(--text-faint)]">
                          {seasonShots > 0 ? `${Math.round((seasonShotsOnTarget / seasonShots) * 100)}% on target` : "0%"}
                        </span>
                      </div>

                      <div className="p-2 rounded-xl bg-[var(--bg-tertiary)]/70 border border-[var(--border-color)]/60">
                        <span className="text-[9px] uppercase text-[var(--text-muted)] block font-bold">Shot Conversion</span>
                        <span className="text-sm font-black text-amber-600 dark:text-amber-400 mt-0.5 block">
                          {seasonShots > 0 ? `${Math.round((totalGoals / seasonShots) * 100)}%` : "0%"}
                        </span>
                        <span className="text-[8px] text-[var(--text-faint)]">
                          {season.bigChancesScored ? `${season.bigChancesScored} big chances` : "Clinical finish"}
                        </span>
                      </div>

                      <div className="p-2 rounded-xl bg-[var(--bg-tertiary)]/70 border border-[var(--border-color)]/60">
                        <span className="text-[9px] uppercase text-[var(--text-muted)] block font-bold">Goals / 90 min</span>
                        <span className="text-sm font-black text-sky-600 dark:text-sky-400 mt-0.5 block">
                          {seasonMinutes > 0 ? ((totalGoals / seasonMinutes) * 90).toFixed(2) : "0.00"}
                        </span>
                        <span className="text-[8px] text-[var(--text-faint)]">Every {totalGoals > 0 ? Math.round(seasonMinutes / totalGoals) : 0} mins</span>
                      </div>
                    </div>
                  </div>

                  {/* Card 2: Playmaking & Passing */}
                  <div className="bg-[var(--bg-secondary)]/80 border border-[var(--border-color)] rounded-2xl p-4 space-y-3">
                    <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-2">
                      <span className="text-xs font-black uppercase tracking-wider text-blue-600 dark:text-blue-400 flex items-center gap-1.5">
                        <Zap className="w-3.5 h-3.5" /> Creation & Passing
                      </span>
                      <span className="text-[10px] text-blue-600 dark:text-blue-400 font-bold">
                        {totalMatches > 0 ? (totalAssists / totalMatches).toFixed(2) : 0} A/M
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="p-2 rounded-xl bg-[var(--bg-tertiary)]/70 border border-[var(--border-color)]/60">
                        <span className="text-[9px] uppercase text-[var(--text-muted)] block font-bold">Assists / xA</span>
                        <span className="text-sm font-black text-blue-600 dark:text-blue-400 mt-0.5 block">{totalAssists} / {seasonXA}</span>
                        <span className="text-[8px] text-[var(--text-faint)]">
                          {seasonBigChancesCreated} big chances
                        </span>
                      </div>

                      <div className="p-2 rounded-xl bg-[var(--bg-tertiary)]/70 border border-[var(--border-color)]/60">
                        <span className="text-[9px] uppercase text-[var(--text-muted)] block font-bold">Key Passes</span>
                        <span className="text-sm font-black text-purple-600 dark:text-purple-400 mt-0.5 block">{seasonKeyPasses}</span>
                        <span className="text-[8px] text-[var(--text-faint)]">
                          {totalMatches > 0 ? (seasonKeyPasses / totalMatches).toFixed(1) : 0} per match
                        </span>
                      </div>

                      <div className="p-2 rounded-xl bg-[var(--bg-tertiary)]/70 border border-[var(--border-color)]/60">
                        <span className="text-[9px] uppercase text-[var(--text-muted)] block font-bold">Pass Accuracy</span>
                        <span className="text-sm font-black text-emerald-600 dark:text-emerald-400 mt-0.5 block">{seasonPassAccuracy}%</span>
                        <span className="text-[8px] text-[var(--text-faint)]">
                          {seasonCompletedPasses}/{seasonPasses} completed
                        </span>
                      </div>

                      <div className="p-2 rounded-xl bg-[var(--bg-tertiary)]/70 border border-[var(--border-color)]/60">
                        <span className="text-[9px] uppercase text-[var(--text-muted)] block font-bold">Crosses</span>
                        <span className="text-sm font-black text-amber-600 dark:text-amber-400 mt-0.5 block">{seasonCrosses}</span>
                        <span className="text-[8px] text-[var(--text-faint)]">
                          {seasonCompletedCrosses} accurate ({seasonCrosses > 0 ? Math.round((seasonCompletedCrosses / seasonCrosses) * 100) : 0}%)
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Card 3: Defending & Ball Winning */}
                  <div className="bg-[var(--bg-secondary)]/80 border border-[var(--border-color)] rounded-2xl p-4 space-y-3">
                    <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-2">
                      <span className="text-xs font-black uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                        <Shield className="w-3.5 h-3.5" /> Defending & Possession
                      </span>
                      <span className="text-[10px] text-amber-600 dark:text-amber-400 font-bold">
                        {seasonCleanSheets} Clean Sheets
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="p-2 rounded-xl bg-[var(--bg-tertiary)]/70 border border-[var(--border-color)]/60">
                        <span className="text-[9px] uppercase text-[var(--text-muted)] block font-bold">Tackles (Won)</span>
                        <span className="text-sm font-black text-sky-600 dark:text-sky-400 mt-0.5 block">{seasonTackles} ({seasonTacklesWon})</span>
                        <span className="text-[8px] text-[var(--text-faint)]">{seasonTackleSuccess}% win rate</span>
                      </div>

                      <div className="p-2 rounded-xl bg-[var(--bg-tertiary)]/70 border border-[var(--border-color)]/60">
                        <span className="text-[9px] uppercase text-[var(--text-muted)] block font-bold">Interceptions</span>
                        <span className="text-sm font-black text-purple-600 dark:text-purple-400 mt-0.5 block">{seasonInterceptions}</span>
                        <span className="text-[8px] text-[var(--text-faint)]">{seasonRecoveries} ball recoveries</span>
                      </div>

                      <div className="p-2 rounded-xl bg-[var(--bg-tertiary)]/70 border border-[var(--border-color)]/60">
                        <span className="text-[9px] uppercase text-[var(--text-muted)] block font-bold">Clearances</span>
                        <span className="text-sm font-black text-indigo-600 dark:text-indigo-400 mt-0.5 block">{seasonClearances}</span>
                        <span className="text-[8px] text-[var(--text-faint)]">
                          {totalMatches > 0 ? (seasonClearances / totalMatches).toFixed(1) : 0} per match
                        </span>
                      </div>

                      <div className="p-2 rounded-xl bg-[var(--bg-tertiary)]/70 border border-[var(--border-color)]/60">
                        <span className="text-[9px] uppercase text-[var(--text-muted)] block font-bold">Goals Conceded</span>
                        <span className="text-sm font-black text-rose-600 dark:text-rose-400 mt-0.5 block">
                          {season.goalsConceded ?? (totalMatches > 0 ? Math.round(totalMatches * 1.1) : 0)}
                        </span>
                        <span className="text-[8px] text-[var(--text-faint)]">
                          {seasonCleanSheets > 0 ? `${seasonCleanSheets} clean sheets` : "Solid backline"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Card 4: Dribbles, Duels & Discipline */}
                  <div className="bg-[var(--bg-secondary)]/80 border border-[var(--border-color)] rounded-2xl p-4 space-y-3">
                    <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-2">
                      <span className="text-xs font-black uppercase tracking-wider text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                        <Flame className="w-3.5 h-3.5" /> Duels & Discipline
                      </span>
                      <span className="text-[10px] text-[var(--text-muted)] font-bold">
                        {season.motms || 0} MOTMs
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="p-2 rounded-xl bg-[var(--bg-tertiary)]/70 border border-[var(--border-color)]/60">
                        <span className="text-[9px] uppercase text-[var(--text-muted)] block font-bold">Dribbles (Comp)</span>
                        <span className="text-sm font-black text-purple-600 dark:text-purple-300 mt-0.5 block">{seasonDribbles} ({seasonCompletedDribbles})</span>
                        <span className="text-[8px] text-[var(--text-faint)]">{seasonDribbleSuccess}% success</span>
                      </div>

                      <div className="p-2 rounded-xl bg-[var(--bg-tertiary)]/70 border border-[var(--border-color)]/60">
                        <span className="text-[9px] uppercase text-[var(--text-muted)] block font-bold">Duels Won</span>
                        <span className="text-sm font-black text-amber-600 dark:text-amber-300 mt-0.5 block">{seasonDuelsWon} / {seasonDuels}</span>
                        <span className="text-[8px] text-[var(--text-faint)]">{seasonDuelSuccess}% contested</span>
                      </div>

                      <div className="p-2 rounded-xl bg-[var(--bg-tertiary)]/70 border border-[var(--border-color)]/60">
                        <span className="text-[9px] uppercase text-[var(--text-muted)] block font-bold">Cards (Y / R)</span>
                        <span className="text-sm font-black text-amber-600 dark:text-yellow-400 mt-0.5 block">
                          {seasonYellowCards} <span className="text-[var(--text-faint)]">/</span> <span className="text-rose-600 dark:text-red-400">{seasonRedCards}</span>
                        </span>
                        <span className="text-[8px] text-[var(--text-faint)]">{seasonFouls} fouls committed</span>
                      </div>

                      <div className="p-2 rounded-xl bg-[var(--bg-tertiary)]/70 border border-[var(--border-color)]/60">
                        <span className="text-[9px] uppercase text-[var(--text-muted)] block font-bold">Starts / Subs</span>
                        <span className="text-sm font-black text-sky-600 dark:text-sky-300 mt-0.5 block">{seasonStarts} / {seasonSubs}</span>
                        <span className="text-[8px] text-[var(--text-faint)]">{seasonMinutes} total mins</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Goalkeeping Spotlight if Goalkeeper or Saves Recorded */}
                {(seasonSaves > 0 || season.savePercentage !== undefined) && (
                  <div className="bg-[var(--bg-secondary)]/80 border border-sky-500/40 rounded-2xl p-4 space-y-3">
                    <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-2">
                      <span className="text-xs font-black uppercase tracking-wider text-sky-600 dark:text-sky-400 flex items-center gap-1.5">
                        <Shield className="w-3.5 h-3.5" /> Goalkeeping & Shot Stopping Masterclass
                      </span>
                      <span className="text-[10px] text-sky-600 dark:text-sky-300 font-bold">
                        {seasonSaves} Total Saves
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                      <div className="p-2.5 rounded-xl bg-[var(--bg-tertiary)]/70 border border-[var(--border-color)]/60 text-center">
                        <span className="text-[9px] uppercase text-[var(--text-muted)] block font-bold">Total Saves</span>
                        <span className="text-base font-black text-sky-600 dark:text-sky-400 mt-0.5 block">{seasonSaves}</span>
                        <span className="text-[9px] text-[var(--text-faint)]">{totalMatches > 0 ? (seasonSaves / totalMatches).toFixed(1) : 0} / Match</span>
                      </div>

                      <div className="p-2.5 rounded-xl bg-[var(--bg-tertiary)]/70 border border-[var(--border-color)]/60 text-center">
                        <span className="text-[9px] uppercase text-[var(--text-muted)] block font-bold">Save Percentage</span>
                        <span className="text-base font-black text-emerald-600 dark:text-emerald-400 mt-0.5 block">{seasonSavePercentage ?? 78}%</span>
                        <span className="text-[9px] text-[var(--text-faint)]">Shot-stopping efficiency</span>
                      </div>

                      <div className="p-2.5 rounded-xl bg-[var(--bg-tertiary)]/70 border border-[var(--border-color)]/60 text-center">
                        <span className="text-[9px] uppercase text-[var(--text-muted)] block font-bold">Clean Sheets</span>
                        <span className="text-base font-black text-amber-600 dark:text-amber-400 mt-0.5 block">{seasonCleanSheets}</span>
                        <span className="text-[9px] text-[var(--text-faint)]">{totalMatches > 0 ? `${Math.round((seasonCleanSheets / totalMatches) * 100)}% shutouts` : ""}</span>
                      </div>

                      <div className="p-2.5 rounded-xl bg-[var(--bg-tertiary)]/70 border border-[var(--border-color)]/60 text-center">
                        <span className="text-[9px] uppercase text-[var(--text-muted)] block font-bold">Goals Conceded</span>
                        <span className="text-base font-black text-rose-600 dark:text-rose-400 mt-0.5 block">{season.goalsConceded ?? Math.round(totalMatches * 0.95)}</span>
                        <span className="text-[9px] text-[var(--text-faint)]">{totalMatches > 0 ? ((season.goalsConceded ?? (totalMatches * 0.95)) / totalMatches).toFixed(2) : 0} per game</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Trophies & Individual Honors */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-[var(--bg-secondary)]/80 border border-[var(--border-color)] rounded-2xl p-4 sm:p-5 space-y-3">
                  <h4 className="text-sm font-black uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-2">
                    <Trophy className="w-4 h-4" /> Team Silverware & Trophies
                  </h4>
                  {season.trophies && season.trophies.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {season.trophies.map((trophy, idx) => (
                        <div
                          key={idx}
                          className="px-3 py-1.5 bg-amber-500/10 border border-amber-500/30 rounded-xl text-xs font-bold text-amber-600 dark:text-amber-300 flex items-center gap-1.5 shadow-sm"
                        >
                          <Trophy className="w-3.5 h-3.5 text-amber-500" />
                          {trophy}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-[var(--text-muted)] italic">
                      No team trophies won this campaign.
                    </p>
                  )}
                </div>

                <div className="bg-[var(--bg-secondary)]/80 border border-[var(--border-color)] rounded-2xl p-4 sm:p-5 space-y-3">
                  <h4 className="text-sm font-black uppercase tracking-wider text-purple-600 dark:text-purple-400 flex items-center gap-2">
                    <Award className="w-4 h-4" /> Individual Accolades & Awards
                  </h4>
                  {season.individualAwards && season.individualAwards.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {season.individualAwards.map((award, idx) => (
                        <AwardBadge key={idx} award={award} size="md" />
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-[var(--text-muted)] italic">
                      No individual awards collected this campaign.
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: LEAGUE TABLE */}
          {activeTab === "league" && (() => {
            const modalEraDisplay = getHistoricalLeagueSpec(season.league, season.year).eraDisplayName;
            const modalLeagueTheme = getLeagueBroadcastTheme(modalEraDisplay, season.year);
            const modalLeaderSignals = getSeasonStatLeaders(season);
            return (
            <div className="space-y-4">
              <div
                className="flex items-center justify-between gap-3 flex-wrap p-4 rounded-2xl border shadow-md"
                style={{ background: modalLeagueTheme.headerGradient, borderColor: modalLeagueTheme.borderColor }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-black/30 border border-white/15 p-1.5 flex items-center justify-center shrink-0">
                    <CompetitionLogo
                      competitionName={modalEraDisplay}
                      year={season.year}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base sm:text-lg font-black uppercase tracking-wide text-white truncate">
                        {modalLeagueTheme.leagueDisplay}
                      </h3>
                      <span className={`text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded border ${modalLeagueTheme.badgeStyle}`}>
                        {modalLeagueTheme.eraLabel}
                      </span>
                    </div>
                    <p className="text-[11px]" style={{ color: modalLeagueTheme.headerSubtext }}>
                      Season {season.year - 1}/{season.year} • {leagueTable.length} Clubs • {modalLeagueTheme.tagline}
                    </p>
                    {modalLeaderSignals.length > 0 && (
                      <div className="mt-1.5">
                        <StatLeaderStrip signals={modalLeaderSignals} compact />
                      </div>
                    )}
                  </div>
                </div>

                <div className="relative w-full sm:w-auto">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-white/60" />
                  <input
                    type="text"
                    placeholder="Search league club..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full sm:w-60 pl-9 pr-4 py-1.5 bg-black/35 border border-white/20 rounded-xl text-xs text-white placeholder-white/50 focus:outline-none focus:border-white/50"
                  />
                </div>
              </div>

              {/* League Table */}
              <div
                className="bg-[var(--bg-secondary)]/80 border rounded-2xl overflow-hidden shadow-sm table-paint-contain"
                style={{ borderColor: modalLeagueTheme.borderColor }}
              >
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm min-w-[620px]">
                    <thead>
                      <tr
                        className="text-[10px] font-bold uppercase tracking-widest border-b border-white/10"
                        style={{ background: modalLeagueTheme.tableHeaderBg, color: modalLeagueTheme.tableHeaderText }}
                      >
                        <th className="py-3 px-3 text-center w-12">Pos</th>
                        <th className="py-3 px-3">Club</th>
                        <th className="py-3 px-3 text-center">P</th>
                        <th className="py-3 px-3 text-center">W</th>
                        <th className="py-3 px-3 text-center">D</th>
                        <th className="py-3 px-3 text-center">L</th>
                        <th className="py-3 px-3 text-center">GF</th>
                        <th className="py-3 px-3 text-center">GA</th>
                        <th className="py-3 px-3 text-center">GD</th>
                        <th className="py-3 px-3 text-center text-white">Pts</th>
                        <th className="py-3 px-3 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-color)]/40 font-medium">
                      {(() => {
                        const clubLower = (season?.club || "").toLowerCase();
                        const clubParts = clubLower ? clubLower.split(" & ").map((c) => c.trim()) : [];
                        const stintClubSet = new Set((season?.stints || []).map((s) => (s.club || "").toLowerCase()));
                        return filteredLeagueTable.map((team: any, idx: number) => {
                        const tName = team?.name || "Club";
                        const teamLower = tName.toLowerCase();
                        const isPlayerClub =
                          team?.isPlayerTeam ||
                          (Boolean(clubLower) && (
                            teamLower === clubLower ||
                            stintClubSet.has(teamLower) ||
                            clubParts.includes(teamLower)
                          ));

                        let posBadgeColor = "text-[var(--text-muted)]";
                        if (team?.rank === 1) posBadgeColor = "bg-amber-500 text-slate-950 font-black";
                        else if (team?.rank <= 4) posBadgeColor = "bg-blue-500/20 text-blue-600 dark:text-blue-400 border border-blue-500/30 font-bold";
                        else if (team?.rank >= leagueTable.length - 2) posBadgeColor = "bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/30 font-bold";

                        return (
                          <tr
                            key={team?.id || team?.name || idx}
                            className={
                              isPlayerClub
                                ? "bg-amber-500/15 border-l-4 border-l-amber-500 font-bold text-[var(--text-primary)]"
                                : "hover:bg-[var(--bg-tertiary)]/40 text-[var(--text-secondary)]"
                            }
                          >
                            <td className="py-3 px-3 text-center font-bold">
                              <span
                                className={`inline-flex items-center justify-center w-6 h-6 rounded-lg text-xs ${posBadgeColor}`}
                              >
                                {team?.rank ?? idx + 1}
                              </span>
                            </td>

                            <td className="py-3 px-3">
                              <div className="flex items-center gap-2.5">
                                <ClubLogo
                                  clubName={tName}
                                  year={season.year}
                                  className="w-6 h-6 object-contain shrink-0"
                                />
                                <span
                                  className={`font-semibold ${
                                    isPlayerClub ? "text-amber-600 dark:text-amber-300 font-black" : "text-[var(--text-primary)]"
                                  }`}
                                >
                                  {tName}
                                </span>
                                {isPlayerClub && (
                                  <span className="text-[9px] uppercase font-bold tracking-widest bg-amber-500 text-slate-950 px-1.5 py-0.5 rounded">
                                    Your Club
                                  </span>
                                )}
                              </div>
                            </td>

                            <td className="py-3 px-3 text-center text-[var(--text-secondary)]">
                              {team.played}
                            </td>
                            <td className="py-3 px-3 text-center text-emerald-600 dark:text-emerald-400 font-bold">
                              {team.won}
                            </td>
                            <td className="py-3 px-3 text-center text-[var(--text-muted)]">
                              {team.drawn}
                            </td>
                            <td className="py-3 px-3 text-center text-rose-600 dark:text-rose-400">
                              {team.lost}
                            </td>
                            <td className="py-3 px-3 text-center text-[var(--text-secondary)]">
                              {team.gf}
                            </td>
                            <td className="py-3 px-3 text-center text-[var(--text-muted)]">
                              {team.ga}
                            </td>
                            <td className="py-3 px-3 text-center font-bold text-[var(--text-primary)]">
                              {team.gd > 0 ? `+${team.gd}` : team.gd}
                            </td>
                            <td className="py-3 px-3 text-center font-black text-amber-600 dark:text-amber-400 text-base">
                              {team.points}
                            </td>
                            <td className="py-3 px-3 text-right text-xs">
                              {team.rank === 1 && (
                                <span className="text-amber-600 dark:text-amber-400 font-bold flex items-center justify-end gap-1">
                                  <Trophy className="w-3.5 h-3.5" /> Champions
                                </span>
                              )}
                              {team.rank > 1 && team.rank <= 4 && (
                                <span className="text-blue-600 dark:text-blue-400 font-semibold">
                                  UCL Qualification
                                </span>
                              )}
                              {team.rank >= leagueTable.length - 2 && (
                                <span className="text-rose-600 dark:text-rose-400 font-semibold">
                                  Relegated
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                        });
                      })()}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
            );
          })()}

          {/* TAB 3: DOMESTIC CUP */}
          {activeTab === "cup" && domesticCup && (
            <div className="space-y-6">
              <div className="bg-[var(--bg-secondary)]/80 p-5 rounded-2xl border border-[var(--border-color)] flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-3">
                  <CompetitionLogo
                    competitionName={domesticCup.name}
                    year={season.year}
                    className="w-12 h-12 object-contain"
                  />
                  <div>
                    <h3 className="text-xl font-black uppercase tracking-wide text-[var(--text-primary)]">
                      {domesticCup.name}
                    </h3>
                    <p className="text-xs text-[var(--text-muted)]">
                      Stage Reached:{" "}
                      <span className="text-amber-600 dark:text-amber-400 font-bold">
                        {domesticCup.playerReachedStage || "Finals"}
                      </span>{" "}
                      • Cup Winner:{" "}
                      <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                        {domesticCup.winner}
                      </span>
                    </p>
                  </div>
                </div>

                {cupComp && (
                  <div className="flex items-center gap-4 bg-[var(--bg-tertiary)] p-3 rounded-xl border border-[var(--border-color)] text-center">
                    <div>
                      <span className="text-[10px] text-[var(--text-muted)] uppercase font-bold block">
                        Cup Apps
                      </span>
                      <span className="text-base font-black text-[var(--text-primary)]">
                        {cupComp.matches}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-[var(--text-muted)] uppercase font-bold block">
                        Cup Goals
                      </span>
                      <span className="text-base font-black text-emerald-600 dark:text-emerald-400">
                        {cupComp.goals}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-[var(--text-muted)] uppercase font-bold block">
                        Cup Assists
                      </span>
                      <span className="text-base font-black text-blue-600 dark:text-blue-400">
                        {cupComp.assists}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Domestic Cup Bracket View */}
              {domesticCup.bracket && (
                <div className="bg-[var(--bg-secondary)]/80 p-5 rounded-2xl border border-[var(--border-color)] space-y-4">
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <h4 className="text-sm font-black uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-2">
                      <Shield className="w-4 h-4" /> {domesticCup.name || "Domestic Cup"} Knockout Bracket
                    </h4>
                    <span className="text-xs text-[var(--text-muted)] font-mono">
                      Scroll horizontally to inspect the full path to the Final
                    </span>
                  </div>

                  <TournamentBracketView
                    brackets={domesticCup.bracket}
                    variant="club"
                    accent="amber"
                    userTeam={season?.club || ""}
                    year={season.year}
                    finalTitle="Cup Final"
                  />
                </div>
              )}
            </div>
          )}

          {/* TAB 4: CONTINENTAL CUP (UCL/UEL) */}
          {activeTab === "continental" && uclState && (
            <div className="space-y-6">
              <div className="bg-[var(--bg-secondary)]/80 p-5 rounded-2xl border border-[var(--border-color)] flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-3">
                  <CompetitionLogo
                    competitionName={uclState.name}
                    year={season.year}
                    className="w-12 h-12 object-contain"
                  />
                  <div>
                    <h3 className="text-xl font-black uppercase tracking-wide text-[var(--text-primary)]">
                      {uclState.name}
                    </h3>
                    <p className="text-xs text-[var(--text-muted)]">
                      Stage Reached:{" "}
                      <span className="text-amber-600 dark:text-amber-400 font-bold">
                        {uclState.playerReachedStage || "Quarter-Finals"}
                      </span>{" "}
                      • Winner:{" "}
                      <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                        {uclState.winner}
                      </span>
                    </p>
                  </div>
                </div>

                {uclComp && (
                  <div className="flex items-center gap-4 bg-[var(--bg-tertiary)] p-3 rounded-xl border border-[var(--border-color)] text-center">
                    <div>
                      <span className="text-[10px] text-[var(--text-muted)] uppercase font-bold block">
                        UCL Apps
                      </span>
                      <span className="text-base font-black text-[var(--text-primary)]">
                        {uclComp.matches}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-[var(--text-muted)] uppercase font-bold block">
                        UCL Goals
                      </span>
                      <span className="text-base font-black text-emerald-600 dark:text-emerald-400">
                        {uclComp.goals}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-[var(--text-muted)] uppercase font-bold block">
                        UCL Assists
                      </span>
                      <span className="text-base font-black text-blue-600 dark:text-blue-400">
                        {uclComp.assists}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Swiss Table or Groups */}
              {uclState.swissTable && uclState.swissTable.length > 0 && (
                <div className="bg-[var(--bg-secondary)]/80 border border-[var(--border-color)] rounded-2xl p-5 space-y-4 shadow-sm">
                  <h4 className="text-sm font-black uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-2">
                    <Globe className="w-4 h-4" /> 36-Club League Phase Table
                  </h4>

                  <div className="overflow-x-auto max-h-80 overflow-y-auto rounded-xl border border-[var(--border-color)]">
                    <table className="w-full text-left text-xs min-w-[520px]">
                      <thead className="sticky top-0 bg-[var(--bg-tertiary)] text-[var(--text-muted)] font-bold uppercase border-b border-[var(--border-color)]">
                        <tr>
                          <th className="p-2 text-center">Pos</th>
                          <th className="p-2">Club</th>
                          <th className="p-2 text-center">P</th>
                          <th className="p-2 text-center">W</th>
                          <th className="p-2 text-center">D</th>
                          <th className="p-2 text-center">L</th>
                          <th className="p-2 text-center">GF</th>
                          <th className="p-2 text-center">GA</th>
                          <th className="p-2 text-center font-bold text-amber-600 dark:text-amber-400">
                            Pts
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-color)]/40 font-medium">
                        {uclState.swissTable.map((t: any, idx: number) => {
                          const tName = t?.name || "Club";
                          const clubLower = (season?.club || "").toLowerCase();
                          const teamLower = tName.toLowerCase();
                          const isPlayerClub =
                            t?.isPlayerTeam ||
                            (Boolean(clubLower) && teamLower === clubLower);
                          return (
                            <tr
                              key={t?.id || t?.name || idx}
                              className={
                                isPlayerClub
                                  ? "bg-amber-500/15 font-bold text-[var(--text-primary)]"
                                  : "hover:bg-[var(--bg-tertiary)]/40 text-[var(--text-secondary)]"
                              }
                            >
                              <td className="p-2 text-center font-bold">
                                #{t?.rank ?? idx + 1}
                              </td>
                              <td className="p-2 flex items-center gap-2">
                                <ClubLogo
                                  clubName={tName}
                                  year={season.year}
                                  className="w-5 h-5 object-contain"
                                />
                                <span
                                  className={
                                    isPlayerClub ? "text-amber-600 dark:text-amber-300 font-black" : ""
                                  }
                                >
                                  {tName}
                                </span>
                              </td>
                              <td className="p-2 text-center">{t?.played ?? 8}</td>
                              <td className="p-2 text-center text-emerald-600 dark:text-emerald-400 font-bold">
                                {t?.won ?? 0}
                              </td>
                              <td className="p-2 text-center text-[var(--text-muted)]">
                                {t?.drawn ?? 0}
                              </td>
                              <td className="p-2 text-center text-rose-600 dark:text-rose-400">
                                {t?.lost ?? 0}
                              </td>
                              <td className="p-2 text-center">{t?.gf ?? 0}</td>
                              <td className="p-2 text-center">{t?.ga ?? 0}</td>
                              <td className="p-2 text-center font-black text-amber-600 dark:text-amber-400">
                                {t?.points ?? 0}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Knockout Brackets */}
              {uclState.knockoutBrackets && (
                <div className="bg-[var(--bg-secondary)]/80 border border-[var(--border-color)] rounded-2xl p-5 space-y-4 shadow-sm">
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <h4 className="text-sm font-black uppercase tracking-wider text-violet-600 dark:text-violet-300 flex items-center gap-2">
                      <Trophy className="w-4 h-4" /> {uclState.name || "Continental"} Knockout Bracket
                    </h4>
                    <span className="text-xs text-[var(--text-muted)] font-mono">
                      Two-legged ties show aggregate score &amp; individual legs
                    </span>
                  </div>

                  <TournamentBracketView
                    brackets={uclState.knockoutBrackets}
                    variant="club"
                    accent="violet"
                    userTeam={season?.club || ""}
                    year={season.year}
                    finalTitle={`${uclState.shortName || "Continental"} Final`}
                  />
                </div>
              )}
            </div>
          )}

          {/* TAB 5: NATIONAL TEAM */}
          {activeTab === "national" && natComp && (
            <div className="bg-[var(--bg-secondary)]/80 border border-[var(--border-color)] rounded-2xl p-6 space-y-4 shadow-sm">
              <div className="flex items-center gap-3 border-b border-[var(--border-color)] pb-4">
                <Medal className="w-8 h-8 text-amber-500" />
                <div>
                  <h3 className="text-xl font-black uppercase tracking-wide text-[var(--text-primary)]">
                    {natComp.name}
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    International Campaign Breakdown
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                <div className="bg-[var(--bg-tertiary)]/70 p-4 rounded-xl border border-[var(--border-color)]/60">
                  <span className="text-xs text-[var(--text-muted)] font-bold uppercase block">
                    Caps / Matches
                  </span>
                  <span className="text-2xl font-black text-[var(--text-primary)]">
                    {natComp.matches}
                  </span>
                </div>
                <div className="bg-[var(--bg-tertiary)]/70 p-4 rounded-xl border border-[var(--border-color)]/60">
                  <span className="text-xs text-[var(--text-muted)] font-bold uppercase block">
                    International Goals
                  </span>
                  <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                    {natComp.goals}
                  </span>
                </div>
                <div className="bg-[var(--bg-tertiary)]/70 p-4 rounded-xl border border-[var(--border-color)]/60">
                  <span className="text-xs text-[var(--text-muted)] font-bold uppercase block">
                    Assists
                  </span>
                  <span className="text-2xl font-black text-blue-600 dark:text-blue-400">
                    {natComp.assists}
                  </span>
                </div>
                <div className="bg-[var(--bg-tertiary)]/70 p-4 rounded-xl border border-[var(--border-color)]/60">
                  <span className="text-xs text-[var(--text-muted)] font-bold uppercase block">
                    Avg Rating
                  </span>
                  <span className="text-2xl font-black text-amber-600 dark:text-amber-400">
                    {(typeof natComp.averageRating === "number" && !isNaN(natComp.averageRating) ? natComp.averageRating : avgRating).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: TIMELINE & HIGHLIGHT MATCHES */}
          {activeTab === "timeline" && (
            <div className="space-y-6">
              <div className="bg-[var(--bg-secondary)]/80 border border-[var(--border-color)] rounded-2xl p-5 space-y-4 shadow-sm">
                <h3 className="text-lg font-black uppercase tracking-wide text-amber-600 dark:text-amber-400 flex items-center gap-2">
                  <Activity className="w-5 h-5" /> 5-Stage Seasonal Timeline & Match Highlights
                </h3>

                <div className="space-y-4">
                  {stageData.parts?.map((part) => (
                    <div
                      key={part.partIndex}
                      className="bg-[var(--bg-tertiary)]/70 p-4 rounded-xl border border-[var(--border-color)] space-y-3"
                    >
                      <div className="flex items-center justify-between flex-wrap gap-2 border-b border-[var(--border-color)]/60 pb-2">
                        <div>
                          <span className="text-[10px] uppercase font-bold text-amber-600 dark:text-amber-500 tracking-wider">
                            Stage {part.partIndex} • {part.period}
                          </span>
                          <h4 className="text-base font-bold text-[var(--text-primary)]">
                            {part.title}
                          </h4>
                        </div>

                        <div className="flex items-center gap-3 text-xs font-semibold text-[var(--text-secondary)]">
                          <span>{part.playerMatches} Apps</span>
                          <span className="text-emerald-600 dark:text-emerald-400">
                            {part.playerGoals} Goals
                          </span>
                          <span className="text-blue-600 dark:text-blue-400">
                            {part.playerAssists} Assists
                          </span>
                        </div>
                      </div>

                      {/* Highlights */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        {part.highlightMatches.map((h, hIdx) => (
                          <div
                            key={hIdx}
                            className="bg-[var(--bg-secondary)] p-3 rounded-lg border border-[var(--border-color)]/60 text-xs space-y-1 shadow-sm"
                          >
                            <div className="flex items-center justify-between text-[10px] text-[var(--text-muted)] font-bold uppercase">
                              <span>{h.competition}</span>
                              <span className="text-amber-600 dark:text-amber-400 font-bold">
                                Rating: {h.playerRating}
                              </span>
                            </div>

                            <div className="flex items-center justify-between font-bold text-[var(--text-primary)]">
                              <span>
                                vs {h.opponent}{" "}
                                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold ml-1">
                                  ({h.result})
                                </span>
                              </span>
                              <span className="px-2 py-0.5 bg-[var(--bg-tertiary)] rounded border border-[var(--border-color)] text-amber-600 dark:text-amber-400 font-black">
                                {h.score}
                              </span>
                            </div>

                            <p className="text-[11px] text-[var(--text-secondary)] italic pt-1">
                              "{h.notes}"
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-2.5 sm:p-4 bg-[var(--bg-secondary)] border-t border-[var(--border-color)] flex items-center justify-between shrink-0">
          <div className="text-[10px] sm:text-xs text-[var(--text-muted)] flex items-center gap-1.5 sm:gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-500" /> Fully verified
            tactical competition data
          </div>

          <button
            onClick={onClose}
            className="px-3 sm:px-5 py-1.5 sm:py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-[10px] sm:text-xs uppercase tracking-wider rounded-lg sm:rounded-xl transition-all shadow-md cursor-pointer"
          >
            Close Breakdown
          </button>
        </div>
      </motion.div>
    </div>
  );
};
