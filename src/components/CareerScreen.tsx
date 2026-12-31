import { AwardBadge } from "./AwardBadge";
import { AccoladeTrophyGraphic } from "./AccoladeTrophyGraphic";
import { CustomPlayer, SeasonResult } from "../types";
import { formatSalaryYearly, formatTransferFee } from "../utils/contractFormatter";
import { AchievementIcon } from "./AchievementIcon";
import { motion } from "motion/react";
import {
  Trophy,
  Star,
  Medal,
  RotateCcw,
  ChevronDown,
  Award,
  User,
  Shield,
  ArrowRightLeft,
  ArrowLeft,
  Home,
  HeartPulse,
  Activity,
  Sparkles,
  Infinity,
  BarChart2,
  CheckCircle2,
  Crown,
  Target,
  FileCheck2,
} from "lucide-react";
import React, { useMemo, useState } from "react";
import { DetailedSeasonStatsModal } from "./DetailedSeasonStatsModal";
import { NewRecordNotificationModal } from "./NewRecordNotificationModal";
import { FrivolityExplorer } from "./FrivolityExplorer";
import { discoverAllFrivolities } from "../engine/FrivolityEngine";
import { FrivolityItem } from "../types/frivolities";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

import { NATION_CODES, getNationFlagUrl } from "../utils/logos";
import { RealPlayerImage } from "./RealPlayerImage";
import { PlayerAvatar } from "./PlayerAvatar";
import { ClubLogo } from "./ClubLogo";
import { CompetitionLogo } from "./CompetitionLogo";
import { GOAT_RANKINGS } from "../data/rankings";
import { RealVsWhatIfComparison } from "./RealVsWhatIfComparison";
import { calculateGoatScore, calculateGoatBreakdown } from "../utils/goatScore";
import { playSound } from "../utils/audio";

import { TrophyRoom } from "./TrophyRoom";
import { DynamicNewspaper } from "./DynamicNewspaper";
import { getSofascoreBadgeStyle, formatSofascoreRating } from "../utils/sofascoreRating";
import { evaluateCareerObjective } from "../data/careerObjectives";

interface Props {
  player: CustomPlayer;
  onRestart?: () => void;
  onBackToTimeTravel?: () => void;
  onSaveToHallOfFame?: (player: CustomPlayer) => void;
  isSaved?: boolean;
  isTimeTravel?: boolean;
  hideHeader?: boolean;
}

function DynamicPoster({
  player,
  isTimeTravel,
}: {
  player: CustomPlayer;
  isTimeTravel: boolean;
  nationCode: string;
}) {
  const initial = player.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();

  const peakOvr = Math.max(
    player.ovr || 78,
    ...(player.careerSeasons || []).map((s) => s.ovr || 0),
  );

  return (
    <div
      className={`relative w-52 sm:w-64 aspect-[3/4] rounded-md overflow-hidden border border-[var(--border-color)] paper-darker flex flex-col justify-between shadow-lg ${
        isTimeTravel ? "ring-1 ring-amber-500/40" : ""
      }`}
    >
      {/* Top Editorial Registration Strip */}
      <div className="px-3.5 py-2 border-b border-[var(--border-color)] flex items-center justify-between bg-[var(--bg-primary)]/70">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--text-muted)]">
            {player.position || "PRO"}
          </span>
          <span className="text-[var(--text-faint)] text-[10px]">/</span>
          <span className="font-mono text-[11px] font-black tabular-nums text-[var(--text-primary)]">
            PK {peakOvr}
          </span>
        </div>
        <div className="w-6 h-4 rounded-[2px] overflow-hidden border border-[var(--border-color)]">
          <img
            src={getNationFlagUrl(player.nation)}
            alt={player.nation}
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Portrait Canvas */}
      <div className="relative flex-1 flex items-center justify-center overflow-hidden p-3">
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden">
          <span className="text-7xl sm:text-8xl font-black font-display uppercase tracking-tighter text-[var(--text-primary)] opacity-[0.05]">
            {initial}
          </span>
        </div>
        {player.avatar ? (
          <div className="w-28 h-28 sm:w-36 sm:h-36 shrink-0 flex items-center justify-center overflow-hidden relative z-10">
            <PlayerAvatar
              playerName={player.name}
              avatarOpts={player.avatar}
              size={132}
              nationName={player.nation}
            />
          </div>
        ) : (
          <RealPlayerImage
            name={player.name}
            fallbackBg="transparent"
            position={player.position}
            className="w-28 h-28 sm:w-36 sm:h-36 object-cover relative z-10"
          />
        )}
      </div>

      {/* Bottom Nameplate & Hairline Tabular Ledger */}
      <div className="border-t border-[var(--border-color)] bg-[var(--bg-primary)]">
        <div className="px-3.5 py-2.5 border-b border-[var(--border-color)]/60 text-left">
          <div className="text-base sm:text-lg font-black font-display uppercase tracking-tight text-[var(--text-primary)] truncate leading-tight">
            {player.name}
          </div>
          <div className="text-[10px] font-mono uppercase tracking-[0.12em] text-[var(--text-muted)] truncate mt-0.5">
            {player.archetype || "Complete Footballer"}
          </div>
        </div>

        <div className="grid grid-cols-3 divide-x divide-[var(--border-color)]/60 text-center">
          <div className="py-2 px-1">
            <div className="text-[8px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">
              GLS
            </div>
            <div className="text-xs sm:text-sm font-black font-mono tabular-nums text-[var(--text-primary)]">
              {player.careerStats?.totalGoals || 0}
            </div>
          </div>
          <div className="py-2 px-1">
            <div className="text-[8px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">
              AST
            </div>
            <div className="text-xs sm:text-sm font-black font-mono tabular-nums text-[var(--text-primary)]">
              {player.careerStats?.totalAssists || 0}
            </div>
          </div>
          <div className="py-2 px-1">
            <div className="text-[8px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">
              RTG
            </div>
            <div className="text-xs sm:text-sm font-black font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
              {(player.careerStats?.averageRating ?? 0).toFixed(2)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const CustomChartTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[var(--bg-tertiary)]/80 border border-[var(--border-color)] p-4 rounded-sm shadow-2xl ">
        <p className="text-xs font-extrabold uppercase tracking-widest text-[var(--text-faint)] mb-2">
          {label}
        </p>
        <div className="space-y-1.5 text-xs">
          {payload.map((item: any, idx: number) => (
            <div
              key={`${item.name}-${idx}`}
              className="flex items-center gap-4 justify-between"
            >
              <span className="font-bold" style={{ color: item.color }}>
                {item.name}:
              </span>
              <span className="font-black font-mono text-[var(--text-primary)]">
                {item.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
};

const getAchievements = (player: CustomPlayer) => {
  const seasons = (player.careerSeasons || []).filter(
    (s) => s.club !== "Past Career Summary",
  );
  const stats = player.careerStats || {
    totalGoals: 0,
    totalAssists: 0,
    worldCups: 0,
    championsLeagues: 0,
    leagueTitles: 0,
    ballonDors: 0,
  };

  let consecutiveTitles = 0;
  let maxConsecutiveTitles = 0;
  for (const s of seasons) {
    const wonLeague =
      s.trophies?.some(
        (t) =>
          t.toLowerCase().includes("title") ||
          t.toLowerCase().includes("champion"),
      ) || false;
    if (wonLeague) {
      consecutiveTitles++;
      if (consecutiveTitles > maxConsecutiveTitles) {
        maxConsecutiveTitles = consecutiveTitles;
      }
    } else {
      consecutiveTitles = 0;
    }
  }

  const list = [
    {
      id: "prolific_finisher",
      title: "Prolific Finisher",
      description: "Score 50+ goals in a single season.",
      category: "Stats",
      isUnlocked: seasons.some((s) => s.goals >= 50),
      iconStyle: "paper-bg  text-[var(--text-primary)]",
      badgeIcon: "🔥",
    },
    {
      id: "super_playmaker",
      title: "Super Playmaker",
      description: "Record 25+ assists in a single season.",
      category: "Stats",
      isUnlocked: seasons.some((s) => s.assists >= 25),
      iconStyle: "paper-bg  text-[var(--text-primary)]",
      badgeIcon: "🎯",
    },
    {
      id: "three_peat",
      title: "League Dynast",
      description: "Win 3 consecutive league titles.",
      category: "Trophies",
      isUnlocked: maxConsecutiveTitles >= 3,
      iconStyle: "paper-bg  text-[var(--text-primary)]",
      badgeIcon: "👑",
    },
    {
      id: "ucl_trilogy",
      title: "Champions Trilogy",
      description: "Win 3 or more Champions Leagues.",
      category: "Trophies",
      isUnlocked: stats.championsLeagues >= 3,
      iconStyle: "paper-bg  text-[var(--text-primary)]",
      badgeIcon: "⭐",
    },
    {
      id: "golden_boy",
      title: "Golden Boy Legacy",
      description: "Win the Golden Boy or Kopa Trophy.",
      category: "Global",
      isUnlocked: seasons.some(
        (s) =>
          s.individualAwards?.includes("Golden Boy") ||
          s.individualAwards?.includes("Kopa Trophy"),
      ),
      iconStyle: "paper-bg  text-[var(--text-primary)]",
      badgeIcon: "🌟",
    },
    {
      id: "ballon_dor",
      title: "Ballon d'Or Triumph",
      description: "Win the Ballon d'Or.",
      category: "Global",
      isUnlocked: stats.ballonDors >= 1,
      iconStyle: "paper-bg  text-[var(--text-primary)]",
      badgeIcon: "🏆",
    },
    {
      id: "world_cup",
      title: "National Hero",
      description: "Win the World Cup with your nation.",
      category: "Global",
      isUnlocked: stats.worldCups >= 1,
      iconStyle: "paper-bg  text-[var(--text-primary)]",
      badgeIcon: "🌍",
    },
    {
      id: "one_club",
      title: "One-Club Loyalist",
      description:
        "Stay at a single club for an entire long career (8+ seasons).",
      category: "Loyalty",
      isUnlocked:
        seasons.length >= 8 && new Set(seasons.map((s) => s.club)).size === 1,
      iconStyle: "paper-bg  text-[var(--text-primary)]",
      badgeIcon: "❤️",
    },
    {
      id: "superstar_season",
      title: "The Elite Rating",
      description: "Exceed an 8.4 average rating in a season.",
      category: "Stats",
      isUnlocked: seasons.some((s) => s.averageRating >= 8.4),
      iconStyle: "paper-bg  text-[var(--text-primary)]",
      badgeIcon: "📊",
    },
    {
      id: "immortal",
      title: "Century of Goals",
      description: "Reach 800+ career goals.",
      category: "Stats",
      isUnlocked: stats.totalGoals >= 800,
      iconStyle: "paper-bg  text-[var(--text-primary)]",
      badgeIcon: "⚡",
    },
    {
      id: "ageless",
      title: "Ageless Legend",
      description: "Play 15 or more simulated career seasons.",
      category: "Loyalty",
      isUnlocked: seasons.length >= 15,
      iconStyle: "paper-bg  text-[var(--text-primary)]",
      badgeIcon: "🦾",
    },
    {
      id: "grand_slam",
      title: "Ultimate Grand Slam",
      description: "Win World Cup, UCL, League Title, and Ballon d'Or.",
      category: "Global",
      isUnlocked:
        stats.worldCups >= 1 &&
        stats.championsLeagues >= 1 &&
        stats.leagueTitles >= 1 &&
        stats.ballonDors >= 1,
      iconStyle:
        "paper-bg text-[var(--text-primary)] shadow-sm",
      badgeIcon: "🌌",
    },
  ];

  return list;
};

export function CareerScreen({
  player,
  onRestart,
  onBackToTimeTravel,
  onSaveToHallOfFame,
  isSaved: initialIsSaved,
  isTimeTravel,
  hideHeader,
}: Props) {
  const [expandedSeason, setExpandedSeason] = useState<number | null>(null);
  const [isJustSaved, setIsJustSaved] = useState(false);
  const [selectedDetailedSeason, setSelectedDetailedSeason] = useState<SeasonResult | null>(null);
  const [inspectedRecord, setInspectedRecord] = useState<FrivolityItem | null>(null);
  const [showFrivolityModal, setShowFrivolityModal] = useState(false);
  const [ledgerTab, setLedgerTab] = useState<"seasons" | "honours">("seasons");
  const [ledgerCompFilter, setLedgerCompFilter] = useState<
    "all" | "league" | "continental" | "domestic_cup" | "international" | "honours_only"
  >("all");
  const [expandedLedgerIdx, setExpandedLedgerIdx] = useState<number | null>(null);

  const handleInspectRecord = (recordTitle: string) => {
    try {
      const allFrivolities = discoverAllFrivolities(player);
      const matched = allFrivolities.find(
        (f) => f.title.toLowerCase() === recordTitle.toLowerCase() ||
          f.title.toLowerCase().includes(recordTitle.toLowerCase()) ||
          recordTitle.toLowerCase().includes(f.title.toLowerCase())
      );
      if (matched) {
        setInspectedRecord(matched);
        return;
      }
    } catch {
      // Fallback below
    }
    const lastSeason =
      player.careerSeasons && player.careerSeasons.length > 0
        ? player.careerSeasons[player.careerSeasons.length - 1]
        : null;
    const lastYear = lastSeason ? lastSeason.year : new Date().getFullYear();
    setInspectedRecord({
      id: `rec_${recordTitle}`,
      section: "PERSONAL_CAREER",
      category: "career_age",
      title: recordTitle,
      value: player.careerStats?.totalGoals || 1,
      unit: "",
      playerName: player.name,
      position: player.position,
      clubName: lastSeason?.club || player.nation || "Career Record",
      competitionName: lastSeason?.league || "All Competitions",
      seasonYear: lastYear,
      explanation: `${player.name} etched this landmark into the Football Legacy record books over an unforgettable career.`,
      rarity: "LEGENDARY",
      isUserPlayer: true,
      isNewRecord: true,
      famousRating: 92,
      unusualRating: 55,
      tags: ["career", "record"],
    });
  };

  const goatBreakdown = useMemo(
    () =>
      calculateGoatBreakdown(
        player,
        {
          totalGoals: player.careerStats?.totalGoals || 0,
          totalAssists: player.careerStats?.totalAssists || 0,
          totalMatches: player.careerStats?.totalMatches || 0,
          totalSaves: player.careerStats?.totalSaves || 0,
          ballonDors: player.careerStats?.ballonDors || 0,
          goldenBoots: player.careerStats?.goldenBoots || 0,
          europeanGoldenShoes: player.careerStats?.europeanGoldenShoes || 0,
          ucls: player.careerStats?.championsLeagues || 0,
          leagues: player.careerStats?.leagueTitles || 0,
          worldCups: player.careerStats?.worldCups || 0,
          averageRating: player.careerStats?.averageRating || 7.0,
          recordsBroken: player.careerStats?.recordsBroken || [],
        },
        player.careerSeasons || [],
      ),
    [player]
  );

  const careerAchievements = useMemo(() => getAchievements(player), [player]);

  const effectiveGoatScore = player.goatScore || goatBreakdown.totalScore;

  const handleSave = () => {
    if (onSaveToHallOfFame) {
      playSound("trophy");
      onSaveToHallOfFame(player);
      setIsJustSaved(true);
    }
  };

  const getGoatTier = (score: number) => {
    if (score > 14000)
      return {
        label: "The Undisputed GOAT",
        color: "text-amber-600",
        bg: "bg-amber-400",
      };
    if (score > 10000)
      return {
        label: "Mount Rushmore",
        color: "text-purple-600",
        bg: "bg-purple-400",
      };
    if (score > 7500)
      return {
        label: "All-Time Great",
        color: "text-blue-600",
        bg: "bg-indigo-400",
      };
    if (score > 5000)
      return { label: "Legend", color: "text-blue-600", bg: "bg-blue-400" };
    if (score > 2500)
      return {
        label: "World Class",
        color: "text-emerald-600",
        bg: "bg-emerald-400",
      };
    return { label: "Cult Hero", color: "text-[var(--text-muted)]", bg: "bg-slate-400" };
  };

  const combinedRankings = [
    ...GOAT_RANKINGS,
    { name: player.name, score: effectiveGoatScore, isPlayer: true },
  ].sort((a, b) => b.score - a.score);
  const playerRankIndex = combinedRankings.findIndex(
    (r) => r.name === player.name && (r as any).isPlayer,
  );

  // Get top 10 around the player to show in the list
  let startIdx = Math.max(0, playerRankIndex - 5);
  let endIdx = Math.min(combinedRankings.length, startIdx + 11);
  if (endIdx - startIdx < 11 && startIdx > 0) {
    startIdx = Math.max(0, endIdx - 11);
  }
  const displayRankings = combinedRankings.slice(startIdx, endIdx);

  const tier = getGoatTier(effectiveGoatScore);
  const flagUrl = getNationFlagUrl(player.nation);
  const nationCode = NATION_CODES[player.nation] || "un";

  const timeTravelActive =
    isTimeTravel || player.objective === "Rewrite History";

  return (
    <div
      className={`flex-1 flex flex-col space-y-10 pb-16 pt-2 w-full px-2 sm:px-5 relative ${timeTravelActive ? "theme-timetravel" : ""}`}
    >
      <div className="absolute inset-0 pointer-events-none z-[-1] overflow-hidden rounded-[3rem]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-amber-500/10 via-transparent to-transparent opacity-80"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,_var(--tw-gradient-stops))] from-amber-500/10 via-transparent to-transparent opacity-80"></div>
      </div>

      {!hideHeader && (
        <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 paper-bg border border-[var(--border-color)] rounded-xl px-3.5 sm:px-5 py-3 shadow-xs">
          <div className="flex flex-wrap items-center gap-2">
            {timeTravelActive && onBackToTimeTravel && (
              <button
                type="button"
                onClick={onBackToTimeTravel}
                className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-lg paper-darker hover:bg-[var(--bg-tertiary)] text-[var(--text-primary)] border border-[var(--border-color)] text-xs font-semibold tracking-wide transition-all cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span>Back to Time Traveler</span>
              </button>
            )}
            {onRestart && (
              <button
                type="button"
                onClick={onRestart}
                className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-lg paper-darker hover:bg-rose-500/10 text-[var(--text-secondary)] hover:text-rose-600 dark:hover:text-rose-400 border border-[var(--border-color)] hover:border-rose-500/30 text-xs font-semibold tracking-wide transition-all cursor-pointer"
              >
                <Home className="w-3.5 h-3.5" />
                <span>Main Menu</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onSaveToHallOfFame &&
              (initialIsSaved || isJustSaved ? (
                <div className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 text-xs font-semibold tracking-wide select-none">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span>Saved to Hall of Fame</span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleSave}
                  className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-lg paper-darker hover:bg-[var(--bg-tertiary)] text-[var(--text-primary)] border border-[var(--border-color)] text-xs font-semibold tracking-wide transition-all cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  <span>Save Career</span>
                </button>
              ))}
          </div>
        </div>
      )}

      {!hideHeader && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="paper-bg rounded-xl p-5 sm:p-8 border border-[var(--border-color)] shadow-xs relative overflow-hidden"
        >
          {/* Editorial Top Classification Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-6 border-b border-[var(--border-color)] text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            <span className="inline-flex items-center gap-2 text-[var(--text-secondary)]">
              <FileCheck2 className="w-3.5 h-3.5 text-emerald-500" />
              <span>
                {timeTravelActive ? "Alternate Timeline Record" : "Verified Career Record"}
              </span>
            </span>
            <span className="tabular-nums">
              Seasons: {(player.careerSeasons || []).filter((s) => s.club !== "Past Career Summary").length} · Longevity:{" "}
              {player.hiddenAttributes?.longevity ?? 62}
            </span>
          </div>

          <div className="relative z-10 flex flex-col md:flex-row gap-6 sm:gap-10 items-center md:items-start">
            <div className="flex-shrink-0 flex justify-center md:justify-start relative">
              <DynamicPoster
                player={player}
                isTimeTravel={timeTravelActive ?? false}
                nationCode={nationCode}
              />
            </div>
            <div className="flex-1 text-center md:text-left flex flex-col justify-center min-w-0 w-full">
              <h1 className="text-3xl sm:text-5xl md:text-6xl font-black mb-2 font-display uppercase tracking-tight text-[var(--text-primary)] break-words leading-none">
                {player.name}
              </h1>

              {/* Clean Typographic Metadata Line (Zero Pill Clutter) */}
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-3 gap-y-1 text-xs sm:text-sm font-mono uppercase tracking-[0.1em] text-[var(--text-tertiary)] pb-4 mb-5 border-b border-[var(--border-color)]/70">
                <span className="font-bold text-[var(--text-primary)]">{player.nation}</span>
                <span className="text-[var(--text-faint)]">/</span>
                <span className="font-bold text-emerald-600">{player.position || "N/A"}</span>
                <span className="text-[var(--text-faint)]">/</span>
                <span className="font-semibold text-[var(--text-secondary)]">{player.archetype}</span>
                {player.hiddenAttributes?.longevity !== undefined && (
                  <>
                    <span className="text-[var(--text-faint)]">/</span>
                    <span className="tabular-nums text-[var(--text-muted)]">
                      {player.hiddenAttributes.longevity >= 85
                        ? `IRONMAN (${player.hiddenAttributes.longevity})`
                        : `ENDURANCE ${player.hiddenAttributes.longevity}`}
                    </span>
                  </>
                )}
              </div>

              {player.chemistryBonuses &&
                player.chemistryBonuses.length > 0 && (
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 justify-center md:justify-start mb-5 text-xs font-mono">
                    <span className="text-[10px] uppercase tracking-[0.15em] text-[var(--text-muted)] font-bold">
                      TRAITS & MASTERY:
                    </span>
                    {player.chemistryBonuses.map((bonus, idx) => (
                      <span
                        key={idx}
                        className="text-xs font-bold text-[var(--text-primary)] flex items-center gap-1 border-b border-[var(--border-color)] pb-0.5"
                      >
                        <Star className="w-3 h-3 text-amber-500 shrink-0" />
                        {bonus}
                      </span>
                    ))}
                  </div>
                )}

              {player.storyline && (
                <div className="mt-2 mb-6 p-4 rounded-md bg-[var(--bg-tertiary)]/80 border border-[var(--border-color)] flex flex-col sm:flex-row items-start gap-4 transition-all hover:border-[var(--border-color)] text-left">
                  <div
                    className={`p-3 rounded-sm border flex-shrink-0 flex items-center justify-center ${player.storyline.badgeStyle}`}
                  >
                    {player.storyline.icon === "sparkles" && (
                      <Sparkles className="w-5 h-5" />
                    )}
                    {player.storyline.icon === "infinity" && (
                      <Infinity className="w-5 h-5" />
                    )}
                    {player.storyline.icon === "activity" && (
                      <Activity className="w-5 h-5" />
                    )}
                    {player.storyline.icon === "coins" && (
                      <User className="w-5 h-5" />
                    )}
                    {player.storyline.icon === "heart" && (
                      <Star className="w-5 h-5" />
                    )}
                    {player.storyline.icon === "trophy" && (
                      <Trophy className="w-5 h-5" />
                    )}
                    {player.storyline.icon === "award" && (
                      <Award className="w-5 h-5" />
                    )}
                    {player.storyline.icon === "sword" && (
                      <Medal className="w-5 h-5" />
                    )}
                    {player.storyline.icon === "shield" && (
                      <Shield className="w-5 h-5" />
                    )}
                    {[
                      "sparkles",
                      "infinity",
                      "activity",
                      "coins",
                      "heart",
                      "trophy",
                      "award",
                      "sword",
                      "shield",
                    ].indexOf(player.storyline.icon) === -1 && (
                      <Award className="w-5 h-5" />
                    )}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="text-md font-bold text-[var(--text-primary)] font-display tracking-wide uppercase tracking-tight">
                        {player.storyline.title}
                      </span>
                      <span
                        className={`text-[9px] font-black uppercase px-2 py-0.5 rounded border tracking-wider select-none ${
                          player.storyline.type === "secret"
                            ? "paper-bg text-amber-700 dark:text-amber-400 border-[var(--border-color)]"
                            : "bg-[var(--bg-tertiary)] text-[var(--text-secondary)] border-[var(--border-color)]"
                        }`}
                      >
                        {player.storyline.type === "secret"
                          ? "🌟 Secret Career"
                          : "📖 Storyline"}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed font-sans">
                      {player.storyline.description}
                    </p>
                  </div>
                </div>
              )}

              <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                <StatBox
                  label="Total Goals"
                  value={player.careerStats.totalGoals}
                  icon={<Award className="w-5 h-5 text-blue-600" />}
                />
                <StatBox
                  label="Total Assists"
                  value={player.careerStats.totalAssists}
                  icon={<Award className="w-5 h-5 text-blue-600" />}
                />

                {player.careerStats.totalSaves !== undefined && player.careerStats.totalSaves > 0 && (
                  <StatBox
                    label="Total Saves"
                    value={player.careerStats.totalSaves}
                    icon={<Award className="w-5 h-5 text-emerald-600" />}
                  />
                )}
                <StatBox
                  label="Matches Played"
                  value={player.careerStats.totalMatches}
                  icon={<Activity className="w-5 h-5 text-[var(--text-muted)]" />}
                />
                <StatBox
                  label="Sofascore Career Rtg"
                  value={formatSofascoreRating(player.careerStats.averageRating)}
                  icon={<Star className="w-5 h-5 text-amber-500" />}
                />

                {(() => {
                  const totalTens =
                    player.careerStats.totalPerfectTens ??
                    (player.careerSeasons || []).reduce(
                      (acc, s) => acc + (s.perfectTenMatches || 0),
                      0,
                    );
                  return (
                    <StatBox
                      label="10.0 Perfect Matches"
                      value={`★ ${totalTens}`}
                      icon={<Star className="w-5 h-5 text-indigo-500" />}
                    />
                  );
                })()}

                {player.careerStats.highestMatchRating !== undefined && (
                  <>
                    <StatBox
                      label="Highest Match Rating"
                      value={formatSofascoreRating(player.careerStats.highestMatchRating)}
                      icon={<Star className="w-5 h-5 text-amber-500" />}
                    />
                    <StatBox
                      label="Highest Season Rating"
                      value={
                        player.careerStats.highestSeasonRating
                          ? formatSofascoreRating(player.careerStats.highestSeasonRating)
                          : "-"
                      }
                      icon={<Star className="w-5 h-5 text-amber-500" />}
                    />
                    <StatBox
                      label="Man of the Match Awards"
                      value={player.careerStats.totalMotms || 0}
                      icon={<Award className="w-5 h-5 text-amber-500" />}
                    />
                    <StatBox
                      label="Streaks (8.0+ / 7.0+)"
                      value={`${player.careerStats.highestConsecutive8 || 0} / ${player.careerStats.highestConsecutive7 || 0}`}
                      icon={<Activity className="w-5 h-5 text-emerald-600" />}
                    />
                  </>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Legacy and Trophies */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease: "easeOut", delay: 0.2 }}
          className="lg:col-span-1  paper-bg  rounded-md p-5 sm:p-8 border border-[var(--border-color)] flex flex-col justify-center items-center text-center shadow-xl"
        >
          <div className="text-sm uppercase tracking-widest text-[var(--text-muted)] font-bold mb-4">
            Legacy Score
          </div>
          <div className="text-5xl sm:text-6xl font-black mb-2 text-[var(--text-primary)] drop-shadow-[0_0_15px_rgba(99,102,241,0.3)] tabular-nums">
            {effectiveGoatScore.toLocaleString()}
          </div>
          <div className={`text-xl font-bold ${tier.color} mb-8`}>
            {tier.label}
          </div>

          <div className="flex flex-col gap-3.5 w-full max-w-[240px]">
            {onSaveToHallOfFame &&
              (initialIsSaved || isJustSaved ? (
                <div className="flex items-center justify-center gap-2 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 px-4 py-3 rounded-lg font-bold text-xs uppercase tracking-wider select-none w-full">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span>Saved to Hall of Fame</span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleSave}
                  className="group flex items-center justify-center gap-2 paper-bg hover:bg-[var(--bg-tertiary)] text-[var(--text-primary)] border border-[var(--border-color)] px-4 py-3 rounded-lg font-bold text-xs uppercase tracking-wider transition-all shadow-xs w-full cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-amber-500 group-hover:rotate-12 transition-transform duration-300" />
                  <span>Save Career</span>
                </button>
              ))}

            {timeTravelActive && onBackToTimeTravel && (
              <button
                type="button"
                onClick={onBackToTimeTravel}
                className="group flex items-center justify-center gap-2 paper-darker hover:bg-[var(--bg-tertiary)] border border-amber-500/40 px-4 py-3.5 rounded-sm transition-all duration-300 text-amber-600 hover:text-amber-500 font-bold text-xs uppercase tracking-wider w-full hover:scale-[1.03] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Time Traveler</span>
              </button>
            )}

            {onRestart && (
              <button
                type="button"
                onClick={onRestart}
                className="group flex items-center justify-center gap-2 paper-darker hover:paper-darker border border-[var(--border-color)] px-4 py-3.5 rounded-sm transition-all duration-300 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] font-bold text-xs uppercase tracking-wider w-full hover:scale-[1.03] cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 group-hover:-rotate-180 transition-transform duration-500" />
                <span>Exit to Main Menu</span>
              </button>
            )}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease: "easeOut", delay: 0.3 }}
          className="lg:col-span-2 paper-darker rounded-md p-5 sm:p-8 border border-[var(--border-color)]"
        >
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
            <Trophy className="text-yellow-500" /> Trophy Cabinet
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 sm:gap-5 mb-6">
            <TrophyItem
              count={player.careerStats?.ballonDors || 0}
              label="Ballon d'Ors"
              trophyType="ballon_dor"
              years={(player.careerSeasons || [])
                .filter((s) => s.individualAwards?.includes("Ballon d'Or"))
                .map((s) => s.year)}
            />
            <TrophyItem
              count={player.careerStats?.worldCups || 0}
              label="World Cups"
              trophyType="world_cup"
              years={(player.careerSeasons || [])
                .filter((s) => s.trophies?.some((t) => t.toLowerCase().includes("world cup") && !t.toLowerCase().includes("club")))
                .map((s) => s.year)}
            />
            <TrophyItem
              count={player.careerStats?.championsLeagues || 0}
              label="Continental Cups"
              trophyType="champions_league"
              years={(player.careerSeasons || [])
                .filter((s) =>
                  s.trophies?.some((t) => {
                    const tl = t.toLowerCase();
                    return (
                      tl.includes("champions league") ||
                      tl.includes("ucl") ||
                      tl.includes("european cup") ||
                      tl.includes("european champion clubs") ||
                      tl.includes("copa libertadores") ||
                      tl.includes("asian club championship") ||
                      tl.includes("concacaf champions") ||
                      tl.includes("african cup of champions")
                    );
                  }),
                )
                .map((s) => `${s.year - 1}/${s.year.toString().slice(2)}`)}
            />
            <TrophyItem
              count={player.careerStats?.leagueTitles || 0}
              label="League Titles"
              trophyType="league_title"
              years={(player.careerSeasons || [])
                .filter((s) => s.trophies?.some((t) =>
                  t.includes("Premier League") ||
                  t.includes("La Liga") ||
                  t.includes("Bundesliga") ||
                  t.includes("Serie A") ||
                  t.includes("Ligue 1") ||
                  t.includes("Eredivisie") ||
                  t.includes("Primeira") ||
                  t.includes("Domestic League") ||
                  t.toLowerCase().includes("title") ||
                  t.toLowerCase().includes("league championship")
                ))
                .map((s) => `${s.year - 1}/${s.year.toString().slice(2)}`)}
            />
            <TrophyItem
              count={player.careerStats?.europeanGoldenShoes || 0}
              label="Golden Shoes"
              trophyType="golden_shoe"
              years={(player.careerSeasons || [])
                .filter((s) =>
                  s.individualAwards?.includes("European Golden Shoe"),
                )
                .map((s) => `${s.year - 1}/${s.year.toString().slice(2)}`)}
            />
            <TrophyItem
              count={
                Math.max(
                  player.careerStats?.goldenBoots || 0,
                  (player.careerSeasons || []).filter((s) =>
                    s.individualAwards?.some(
                      (a) =>
                        a === "Golden Boot" ||
                        (a.includes("Golden Boot") &&
                          !a.includes("World Cup") &&
                          !a.includes("Champions League") &&
                          !a.includes("Euro") &&
                          !a.includes("Copa")),
                    ),
                  ).length,
                )
              }
              label="Golden Boots"
              trophyType="golden_boot"
              years={(player.careerSeasons || [])
                .filter((s) =>
                  s.individualAwards?.some(
                    (a) =>
                      a === "Golden Boot" ||
                      (a.includes("Golden Boot") &&
                        !a.includes("World Cup") &&
                        !a.includes("Champions League") &&
                        !a.includes("Euro") &&
                        !a.includes("Copa")),
                  ),
                )
                .map((s) => `${s.year - 1}/${s.year.toString().slice(2)}`)}
            />
          </div>

          {player.recordsBroken && player.recordsBroken.length > 0 && (
            <div className="mt-8 border-t border-[var(--border-color)] pt-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <h4 className="text-sm uppercase tracking-widest text-emerald-700 dark:text-emerald-400 font-bold flex items-center gap-2">
                  <Medal className="w-4 h-4" /> Records Broken
                </h4>
                <button
                  type="button"
                  onClick={() => setShowFrivolityModal(true)}
                  className="text-xs font-bold text-amber-700 dark:text-amber-400 hover:underline cursor-pointer"
                >
                  Open Full Records Book →
                </button>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {player.recordsBroken.map((record, rIdx) => (
                  <button
                    type="button"
                    key={`${record}-${rIdx}`}
                    onClick={() => handleInspectRecord(record)}
                    className="paper-bg hover:border-amber-500/60 text-[var(--text-primary)] border border-[var(--border-color)] px-3 py-1.5 rounded-sm text-sm font-medium shadow-sm transition-colors cursor-pointer"
                  >
                    {record}
                  </button>
                ))}
              </div>
            </div>
          )}

          {player.objective &&
            (() => {
              const goalEval = evaluateCareerObjective(player.objective, {
                careerStats: player.careerStats,
                careerSeasons: player.careerSeasons,
                goatScore: player.goatScore,
                isRetired: true,
              });
              return (
                <div className="mt-6 border-t border-[var(--border-color)] pt-6">
                  <h4 className="text-sm uppercase tracking-widest text-amber-500 font-bold mb-4 flex items-center gap-2">
                    <Star className="w-4 h-4" /> Career Objective
                  </h4>
                  <div className="paper-bg border border-[var(--border-color)] p-4 rounded-sm text-[var(--text-secondary)] space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="font-bold text-[var(--text-primary)]">
                        {goalEval.def.label}
                      </div>
                      <span className="text-xs font-mono text-[var(--text-muted)] tabular-nums">
                        {goalEval.progressText} · {goalEval.progressPercent}%
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-muted)]">
                      {goalEval.def.description}
                    </p>
                    <div className="h-1.5 w-full rounded-full bg-[var(--bg-tertiary)] overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          goalEval.completed ? "bg-emerald-500" : "bg-rose-500"
                        }`}
                        style={{ width: `${goalEval.progressPercent}%` }}
                      />
                    </div>
                    <div className="text-sm opacity-95 flex items-center gap-2 pt-0.5">
                      {goalEval.completed ? (
                        <>
                          <span className="w-2 h-2 rounded-sm bg-emerald-400"></span>
                          <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                            Objective Completed
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="w-2 h-2 rounded-sm bg-rose-400"></span>
                          <span className="text-[#b91c1c] dark:text-rose-400 font-bold">
                            Objective Failed
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })()}

          {player.dna && player.dna.length > 0 && (
            <div className="mt-6 border-t border-[var(--border-color)] pt-6">
              <h4 className="text-sm uppercase tracking-widest text-blue-600 font-bold mb-4 flex items-center gap-2">
                <Activity className="w-4 h-4" /> Football DNA
              </h4>
              <div className="flex flex-wrap gap-2">
                {player.dna.map((d, i) => (
                  <div
                    key={i}
                    className="flex gap-2 items-center paper-bg border border-[var(--border-color)] px-3 py-1.5 rounded-sm"
                  >
                    <span className="text-[var(--text-tertiary)] text-sm font-medium">
                      {d.name}
                    </span>
                    <span className="text-blue-600 font-mono font-bold text-sm paper-bg px-1 rounded">
                      {d.percentage}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </div>

      {/* GOAT Leaderboard & 5-Pillar Formula Breakdown */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1], delay: 0.35 }}
        className="w-full paper-bg rounded-md p-6 sm:p-8 border border-[var(--border-color)] shadow-xl"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-color)] pb-4 mb-6">
          <div>
            <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-[var(--text-muted)]">
              MULTI-PILLAR HISTORICAL INDEX • {goatBreakdown.positionGroup} CALIBRATION
            </div>
            <h3 className="text-xl sm:text-2xl font-black font-display tracking-wide uppercase flex items-center gap-2 text-[var(--text-primary)]">
              <Star className="text-amber-500 w-6 h-6" /> All-Time GOAT Pantheon & Score Matrix
            </h3>
          </div>
          <div className="flex items-center gap-3 paper-darker px-4 py-2 rounded border border-[var(--border-color)]">
            <div>
              <div className="text-[9px] font-mono uppercase tracking-widest text-[var(--text-muted)]">
                ALL-TIME STANDING
              </div>
              <div className="text-lg font-black font-mono text-[var(--text-primary)]">
                #{playerRankIndex + 1}{" "}
                <span className={`text-xs font-sans font-bold ${tier.color}`}>
                  ({tier.label})
                </span>
              </div>
            </div>
            <div className="h-7 w-px bg-[var(--border-color)]" />
            <div className="text-right">
              <div className="text-[9px] font-mono uppercase tracking-widest text-[var(--text-muted)]">
                TOTAL INDEX
              </div>
              <div className="text-lg font-black font-mono text-amber-500 tabular-nums">
                {effectiveGoatScore.toLocaleString()} PTS
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left 7 Cols: 5-Pillar GOAT Breakdown */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
                <BarChart2 className="w-4 h-4 text-amber-500" /> 5-Pillar Legacy Formula Breakdown
              </span>
              {playerRankIndex > 0 && (
                <span className="text-[11px] font-mono text-[var(--text-muted)]">
                  Next Legend:{" "}
                  <strong className="text-[var(--text-primary)]">
                    #{playerRankIndex} {combinedRankings[playerRankIndex - 1].name}
                  </strong>{" "}
                  (+
                  {(
                    combinedRankings[playerRankIndex - 1].score - effectiveGoatScore
                  ).toLocaleString()}{" "}
                  pts)
                </span>
              )}
            </div>

            <div className="space-y-3">
              {goatBreakdown.pillarList.map((pillar) => {
                const pctOfMax = Math.min(
                  100,
                  Math.round((pillar.score / pillar.maxBenchmark) * 100),
                );
                const sharePct =
                  goatBreakdown.totalScore > 0
                    ? Math.round((pillar.score / goatBreakdown.totalScore) * 100)
                    : 0;
                const barColor =
                  pillar.id === "trophies"
                    ? "bg-amber-500"
                    : pillar.id === "awards"
                      ? "bg-purple-500"
                      : pillar.id === "peak"
                        ? "bg-blue-500"
                        : pillar.id === "stats"
                          ? "bg-emerald-500"
                          : "bg-indigo-500";

                return (
                  <div
                    key={pillar.id}
                    className="p-3.5 rounded-sm paper-darker border border-[var(--border-color)] space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="text-xs sm:text-sm font-black uppercase tracking-tight text-[var(--text-primary)] flex items-center gap-2">
                          <span>{pillar.label}</span>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[var(--bg-primary)] text-[var(--text-muted)] border border-[var(--border-color)]">
                            {sharePct}% of total
                          </span>
                        </div>
                        <div className="text-[11px] font-mono text-[var(--text-muted)] mt-0.5">
                          {pillar.summary}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-sm sm:text-base font-black font-mono tabular-nums text-[var(--text-primary)]">
                          +{pillar.score.toLocaleString()}
                        </div>
                        <div className="text-[9px] font-mono uppercase text-[var(--text-faint)]">
                          PTS
                        </div>
                      </div>
                    </div>

                    <div className="w-full h-2 bg-[var(--bg-tertiary)] rounded-full overflow-hidden">
                      <div
                        className={`h-full ${barColor} transition-all duration-500`}
                        style={{ width: `${Math.max(4, pctOfMax)}%` }}
                      />
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {pillar.details.map((detail, dIdx) => (
                        <span
                          key={dIdx}
                          className="text-[10px] font-mono px-2 py-0.5 rounded-sm bg-[var(--bg-primary)] text-[var(--text-secondary)] border border-[var(--border-color)]/70"
                        >
                          {detail}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right 5 Cols: Contextual GOAT Leaderboard */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="text-xs font-black uppercase tracking-wider text-[var(--text-secondary)] mb-3 flex items-center justify-between">
              <span>Historical Pantheon Ladder</span>
              <span className="text-[10px] font-mono text-[var(--text-muted)]">
                Top 120 All-Time
              </span>
            </div>
            <div className="space-y-1.5 flex-1">
              {displayRankings.map((rankPlayer, idx) => {
                const isUser = (rankPlayer as any).isPlayer;
                const actualRank =
                  combinedRankings.findIndex((r) => r === rankPlayer) + 1;
                return (
                  <div
                    key={idx}
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-sm border transition-colors ${
                      isUser
                        ? "bg-amber-500/10 border-amber-500/50 shadow-sm"
                        : "paper-darker border-[var(--border-color)]"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-7 h-7 flex items-center justify-center rounded-sm font-mono font-black text-xs shrink-0 ${
                          actualRank <= 3
                            ? "bg-amber-500/20 text-amber-500 border border-amber-500/40"
                            : isUser
                              ? "bg-blue-600 text-white"
                              : "bg-[var(--bg-tertiary)] text-[var(--text-muted)]"
                        }`}
                      >
                        #{actualRank}
                      </div>
                      <div
                        className={`font-bold text-sm sm:text-base truncate ${
                          isUser
                            ? "text-[var(--text-primary)] font-black"
                            : "text-[var(--text-tertiary)]"
                        }`}
                      >
                        {rankPlayer.name}
                        {isUser && (
                          <span className="ml-2 text-[10px] font-mono bg-amber-500/20 text-amber-500 border border-amber-500/40 px-1.5 py-0.5 rounded-sm uppercase tracking-wider">
                            YOU
                          </span>
                        )}
                      </div>
                    </div>
                    <div
                      className={`font-black font-mono text-sm tabular-nums shrink-0 ${
                        isUser ? "text-amber-500" : "text-[var(--text-muted)]"
                      }`}
                    >
                      {rankPlayer.score.toLocaleString()}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Career Analytics & Achievements */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1], delay: 0.4 }}
        className="grid grid-cols-1 lg:grid-cols-3 gap-8 w-full"
      >
        {/* Recharts Career Curve Chart (2 cols) */}
        <div className="lg:col-span-2 paper-bg  rounded-md p-5 sm:p-8 border border-[var(--border-color)] shadow-xl flex flex-col justify-between">
          <div>
            <h3 className="text-xl font-bold font-display tracking-wide uppercase text-[var(--text-primary)] flex items-center gap-2 mb-2">
              <Activity className="text-blue-600 dark:text-blue-400 w-5 h-5" /> Career Growth
              Curve
            </h3>
            <p className="text-xs text-[var(--text-muted)] mb-6 font-medium">
              Tracking your overall rating progression (OVR) matched against
              seasonal goal scoring output.
            </p>
          </div>
          <div className="w-full h-72 sm:h-96 min-h-[280px]">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart
                data={(player.careerSeasons || [])
                  .filter((s) => s.club !== "Past Career Summary")
                  .map((season, idx) => {
                    const startAge = player.startAge || 18;
                    const age = season.age;
                    let estOvr = 80;
                    if (age < 21) estOvr = 75 + (age - startAge) * 2;
                    else if (age <= 29) estOvr = 85;
                    else estOvr = 85 - (age - 29) * 1.5;

                    return {
                      name: `Yr ${idx + 1}`,
                      Year: season.year,
                      OVR: season.ovr || Math.round(estOvr),
                      Goals: season.goals,
                      Rating: season.averageRating,
                    };
                  })}
                margin={{ top: 10, right: 12, left: -4, bottom: 5 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#334155"
                  opacity={0.2}
                />
                <XAxis
                  dataKey="name"
                  stroke="#94a3b8"
                  fontSize={11}
                  fontWeight="bold"
                  tickLine={false}
                />
                <YAxis
                  width={36}
                  stroke="#94a3b8"
                  fontSize={11}
                  fontWeight="bold"
                  tickLine={false}
                  domain={[0, "auto"]}
                />
                <Tooltip content={<CustomChartTooltip />} />
                <Legend
                  wrapperStyle={{
                    fontSize: "11px",
                    fontWeight: "bold",
                    paddingTop: "15px",
                  }}
                />
                <Line
                  name="Player OVR"
                  type="monotone"
                  dataKey="OVR"
                  stroke="#fbbf24"
                  strokeWidth={3}
                  activeDot={{ r: 8 }}
                  dot={{ stroke: "#f59e0b", strokeWidth: 2, r: 4 }}
                />
                <Line
                  name="Goals Scored"
                  type="monotone"
                  dataKey="Goals"
                  stroke="#6366f1"
                  strokeWidth={2.5}
                  activeDot={{ r: 8 }}
                  dot={{ stroke: "#4f46e5", strokeWidth: 2, r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Milestone Badges Panel (1 col) */}
        <div className="lg:col-span-1 paper-bg rounded-md p-5 sm:p-8 border border-[var(--border-color)] shadow-xl flex flex-col justify-between">
          <div className="mb-4">
            <h3 className="text-xl font-bold font-display tracking-wide uppercase text-[var(--text-primary)] flex items-center gap-2 mb-1">
              <Award className="text-amber-500 w-5 h-5" /> Career Achievements
            </h3>
            <p className="text-xs text-[var(--text-muted)] font-medium leading-relaxed">
              Unlock unique high-contrast badges based on legendary milestones
              achieved.
            </p>
          </div>

          <div className="flex-1 overflow-y-auto max-h-[340px] pr-2 space-y-3 custom-scrollbar">
            {careerAchievements.map((achievement) => (
              <div
                key={achievement.id}
                className={`cv-auto p-3.5 rounded-xl border transition-colors flex items-center gap-3.5 ${
                  achievement.isUnlocked
                    ? "paper-darker border-[var(--border-color)] shadow-inner hover:border-amber-500/50"
                    : "bg-[var(--bg-tertiary)]/80 border-[var(--border-color)] opacity-50 hover:opacity-75"
                }`}
              >
                <AchievementIcon
                  achievementId={achievement.id}
                  category={achievement.category}
                  isUnlocked={achievement.isUnlocked}
                  size="md"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-extrabold text-xs sm:text-sm text-[var(--text-primary)] truncate leading-tight">
                      {achievement.title}
                    </span>
                    {achievement.isUnlocked && (
                      <span className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[9px] font-bold uppercase px-2 py-0.5 rounded-full border border-emerald-500/30 select-none tracking-wider shrink-0 inline-flex items-center gap-1">
                        <CheckCircle2 className="w-2.5 h-2.5" />
                        <span>Unlocked</span>
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)] leading-normal mt-0.5">
                    {achievement.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Editorial Career Season Ledger Table & Major Honours Hub */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut", delay: 0.38 }}
        className="w-full paper-bg rounded-md border border-[var(--border-color)] overflow-hidden shadow-xl"
      >
        {/* Ledger Header & Navigation Bar */}
        <div className="p-4 sm:p-5 border-b border-[var(--border-color)] bg-[var(--bg-secondary)]/60 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-[var(--text-muted)] flex items-center gap-2">
              <span>COMPLETE STATISTICAL ARCHIVE</span>
              <span className="text-[var(--text-faint)]">•</span>
              <span className="text-amber-500 font-bold">INTERACTIVE TACTICAL LEDGER</span>
            </div>
            <h3 className="text-lg sm:text-2xl font-black font-display uppercase tracking-tight text-[var(--text-primary)]">
              Season-by-Season Tactical Ledger
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* View Tab Toggle */}
            <div className="flex items-center bg-[var(--bg-primary)] p-1 rounded-sm border border-[var(--border-color)]">
              <button
                type="button"
                onClick={() => setLedgerTab("seasons")}
                className={`px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-sm transition-all ${
                  ledgerTab === "seasons"
                    ? "bg-amber-500 text-slate-950 shadow-sm"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                Seasons Matrix
              </button>
              <button
                type="button"
                onClick={() => setLedgerTab("honours")}
                className={`px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-sm transition-all flex items-center gap-1.5 ${
                  ledgerTab === "honours"
                    ? "bg-amber-500 text-slate-950 shadow-sm"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                <Trophy className="w-3.5 h-3.5" />
                <span>Roll of Honours</span>
              </button>
            </div>
          </div>
        </div>

        {/* Career Transfer History & Market Valuation Summary Bar */}
        {(() => {
          const simSeasons = (player.careerSeasons || []).filter(
            (s) => s.club !== "Past Career Summary",
          );
          const transferMoves = simSeasons.filter(
            (s, idx) =>
              (idx > 0 && s.club !== simSeasons[idx - 1].club) ||
              Boolean(s.isTransfer && s.transferInfo),
          );
          const totalTransferFees = transferMoves.reduce(
            (sum, s) => sum + (s.transferInfo?.fee || 0),
            0,
          );
          const highestFeeMove = transferMoves.reduce<{
            fee: number;
            club: string;
            year: number;
          }>(
            (best, s) => {
              const fee = s.transferInfo?.fee || 0;
              return fee > best.fee
                ? { fee, club: s.club, year: s.year }
                : best;
            },
            { fee: 0, club: "-", year: 0 },
          );
          const peakMarketValue = Math.max(
            0,
            ...simSeasons.map((s) => {
              if (s.transferInfo?.marketValue) return s.transferInfo.marketValue;
              if (s.transferInfo?.fee) return s.transferInfo.fee;
              const ovr = s.ovr || 75;
              const ageFactor = s.age <= 27 ? 1.15 : s.age <= 31 ? 0.85 : 0.35;
              return Math.round(
                Math.max(1, Math.pow(Math.max(0, ovr - 62), 2.15) * 45000 * ageFactor),
              );
            }),
          );
          const loanCount = transferMoves.filter(
            (s) => s.transferInfo?.transferType === "loan",
          ).length;
          const permCount = Math.max(0, transferMoves.length - loanCount);

          return (
            <div className="px-4 py-2.5 bg-[var(--bg-secondary)]/40 border-b border-[var(--border-color)] grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono tabular-nums">
              <div className="flex flex-col">
                <span className="text-[9px] uppercase tracking-widest text-[var(--text-muted)]">
                  Cumulative Transfer Fees
                </span>
                <span className="text-sm font-black text-emerald-500">
                  {totalTransferFees > 0
                    ? formatTransferFee(totalTransferFees)
                    : "€0 (One-Club / Free)"}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-[9px] uppercase tracking-widest text-[var(--text-muted)]">
                  Record Career Move
                </span>
                <span className="text-sm font-black text-[var(--text-primary)] truncate">
                  {highestFeeMove.fee > 0
                    ? `${formatTransferFee(highestFeeMove.fee)} (${highestFeeMove.club}, ${highestFeeMove.year})`
                    : transferMoves.length > 0
                      ? "Free / Loan Moves Only"
                      : "Loyal One-Club Icon"}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-[9px] uppercase tracking-widest text-[var(--text-muted)]">
                  Peak Market Valuation
                </span>
                <span className="text-sm font-black text-amber-500">
                  {peakMarketValue > 0 ? formatTransferFee(peakMarketValue) : "—"}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-[9px] uppercase tracking-widest text-[var(--text-muted)]">
                  Career Mobility
                </span>
                <span className="text-sm font-black text-[var(--text-secondary)]">
                  {transferMoves.length === 0
                    ? "0 Moves (1 Club)"
                    : `${permCount} Transfer${permCount !== 1 ? "s" : ""}${loanCount > 0 ? ` • ${loanCount} Loan${loanCount !== 1 ? "s" : ""}` : ""}`}
                </span>
              </div>
            </div>
          );
        })()}

        {/* Competition Filter Pills (Active in Seasons View) */}
        {ledgerTab === "seasons" && (
          <div className="px-4 py-2.5 bg-[var(--bg-primary)]/70 border-b border-[var(--border-color)] flex flex-col lg:flex-row lg:items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5 lg:pb-0 w-full lg:w-auto">
              <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] mr-1 shrink-0">
                Filter:
              </span>
              {(
                [
                  { id: "all", label: "All Campaigns" },
                  { id: "league", label: "League Focus" },
                  { id: "continental", label: "Champions League / Continental" },
                  { id: "domestic_cup", label: "Domestic Cups" },
                  { id: "international", label: "International Caps" },
                  { id: "honours_only", label: "Trophy Seasons Only" },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setLedgerCompFilter(f.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    ledgerCompFilter === f.id
                      ? "bg-[var(--text-primary)] text-[var(--bg-primary)] font-bold shadow-xs"
                      : "paper-darker border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {f.id === "honours_only" && <Trophy className="w-3 h-3 text-amber-500" />}
                  <span>{f.label}</span>
                </button>
              ))}
            </div>
            <span className="text-[10px] font-mono text-[var(--text-muted)] hidden lg:inline-block shrink-0">
              Click any row to open competition dossier
            </span>
          </div>
        )}

        {/* View 1: Seasons Matrix Table */}
        {ledgerTab === "seasons" ? (
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-color)] bg-[var(--bg-secondary)]/80 text-[10px] font-mono uppercase tracking-[0.14em] text-[var(--text-muted)]">
                  <th className="py-3 px-3 sm:px-4">Season</th>
                  <th className="py-3 px-2 text-center">Age</th>
                  <th className="py-3 px-3 sm:px-4">Club</th>
                  <th className="py-3 px-2 text-center">OVR</th>
                  <th className="py-3 px-2 text-right">Apps</th>
                  <th className="py-3 px-2 text-right">Gls</th>
                  <th className="py-3 px-2 text-right">Ast</th>
                  <th className="py-3 px-2 text-right hidden md:table-cell">Pass%</th>
                  <th className="py-3 px-2 text-right hidden lg:table-cell">Drb</th>
                  <th className="py-3 px-2 text-right hidden lg:table-cell">Tkl</th>
                  <th className="py-3 px-3 text-right">Rtg</th>
                  <th className="py-3 px-3 sm:px-4 hidden sm:table-cell">Major Honours & Accolades</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-color)]/50 text-xs sm:text-sm font-mono tabular-nums">
                {(() => {
                  const rawSeasons = (player.careerSeasons || []).filter(
                    (s) => s.club !== "Past Career Summary",
                  );
                  const peakSeasonOvr = Math.max(0, ...rawSeasons.map((s) => s.ovr || 0));

                  const filteredSeasons = rawSeasons.filter((s) => {
                    if (ledgerCompFilter === "honours_only") {
                      return (
                        (s.trophies?.length || 0) > 0 ||
                        (s.individualAwards?.length || 0) > 0
                      );
                    }
                    if (ledgerCompFilter === "international") {
                      return (s.nationalMatches || 0) > 0;
                    }
                    if (ledgerCompFilter === "continental") {
                      return (
                        (s.trophies || []).some((t) =>
                          /champions league|copa libertadores|europa/i.test(t),
                        ) || (s.matches || 0) >= 36
                      );
                    }
                    if (ledgerCompFilter === "domestic_cup") {
                      return (s.trophies || []).some((t) =>
                        /cup|copa|dfb|fa cup|supercopa|super cup/i.test(t),
                      );
                    }
                    return true;
                  });

                  if (filteredSeasons.length === 0) {
                    return (
                      <tr>
                        <td
                          colSpan={12}
                          className="py-12 text-center text-sm font-sans text-[var(--text-muted)]"
                        >
                          No seasons matched this filter criteria.
                        </td>
                      </tr>
                    );
                  }

                  return filteredSeasons.map((s, idx) => {
                    const honoursCount =
                      (s.trophies?.length || 0) + (s.individualAwards?.length || 0);
                    const isPeakSeason = (s.ovr || 0) === peakSeasonOvr && peakSeasonOvr > 0;
                    const prevSeason = idx > 0 ? filteredSeasons[idx - 1] : null;
                    const isNewClub = prevSeason && prevSeason.club !== s.club;
                    const isExpanded = expandedLedgerIdx === idx;

                    return (
                      <React.Fragment key={`ledger-row-${s.year}-${idx}`}>
                        <tr
                          onClick={() => {
                            playSound("tick");
                            setExpandedLedgerIdx(isExpanded ? null : idx);
                          }}
                          className={`hover:bg-[var(--bg-secondary)]/70 transition-colors cursor-pointer ${
                            isExpanded ? "bg-[var(--bg-secondary)]/50" : ""
                          }`}
                        >
                          <td className="py-2.5 px-3 sm:px-4 font-bold text-[var(--text-secondary)] whitespace-nowrap">
                            <div className="flex items-center gap-1.5">
                              <span>
                                {s.year - 1}/{String(s.year).slice(-2)}
                              </span>
                              {isPeakSeason && (
                                <span className="text-[9px] font-black px-1.5 py-0.2 rounded bg-amber-500 text-slate-950 uppercase tracking-wider">
                                  PEAK
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-2.5 px-2 text-center text-[var(--text-muted)]">
                            {s.age}
                          </td>
                          <td className="py-2.5 px-3 sm:px-4 font-sans font-bold text-[var(--text-primary)]">
                            <div className="flex items-center gap-2 flex-wrap">
                              <ClubLogo
                                clubName={s.club}
                                year={s.year}
                                className="w-4 h-4 object-contain shrink-0"
                              />
                              <span className="truncate max-w-[130px] sm:max-w-[180px]">
                                {s.club}
                              </span>
                              {(isNewClub || s.isTransfer) && (
                                <span
                                  title={s.transferInfo?.feeContext || s.transferInfo?.reason || undefined}
                                  className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-500 border border-emerald-500/30 uppercase shrink-0"
                                >
                                  {s.transferInfo?.transferType === "loan"
                                    ? "Loan"
                                    : s.transferInfo?.transferType === "loan_return"
                                      ? "Return"
                                      : s.transferInfo?.transferType === "free" ||
                                          s.transferInfo?.fee === 0
                                        ? "Free"
                                        : s.transferInfo?.fee
                                          ? formatTransferFee(s.transferInfo.fee)
                                          : "Move"}
                                </span>
                              )}
                              {(isNewClub || s.isTransfer) &&
                                s.transferInfo?.marketValue &&
                                s.transferInfo.marketValue > 0 && (
                                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-500 border border-amber-500/25 uppercase shrink-0 hidden xl:inline-block">
                                    MV {formatTransferFee(s.transferInfo.marketValue)}
                                  </span>
                                )}
                            </div>
                            {/* Compact Individual Honors & Trophy Badges on mobile where Honours column is hidden */}
                            {honoursCount > 0 && (
                              <div className="flex flex-wrap items-center gap-1 mt-1 sm:hidden">
                                {s.individualAwards?.map((award, aIdx) => {
                                  const displayAward =
                                    award === "Golden Boot" && s.league
                                      ? `${s.league} Golden Boot`
                                      : award;
                                  return (
                                    <span
                                      key={`mob-award-${aIdx}`}
                                      className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/35"
                                    >
                                      <span className="shrink-0">
                                        {displayAward.includes("Ballon d'Or") ? (
                                          <Crown className="w-2.5 h-2.5 text-amber-500" />
                                        ) : displayAward.includes("Golden Shoe") ? (
                                          <Award className="w-2.5 h-2.5 text-amber-500" />
                                        ) : displayAward.includes("Golden Boot") ? (
                                          <Target className="w-2.5 h-2.5 text-emerald-500" />
                                        ) : (
                                          <Medal className="w-2.5 h-2.5 text-amber-500" />
                                        )}
                                      </span>
                                      <span>{displayAward}</span>
                                    </span>
                                  );
                                })}
                                {s.trophies?.map((trophy, tIdx) => (
                                  <span
                                    key={`mob-trophy-${tIdx}`}
                                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-blue-500/15 text-blue-700 dark:text-blue-400 border border-blue-500/35"
                                  >
                                    <Trophy className="w-2.5 h-2.5 shrink-0" />
                                    <span>{trophy}</span>
                                  </span>
                                ))}
                              </div>
                            )}
                          </td>
                          <td className="py-2.5 px-2 text-center font-black text-[var(--text-primary)]">
                            <span
                              className={
                                isPeakSeason
                                  ? "text-amber-500 font-black"
                                  : "text-[var(--text-primary)]"
                              }
                            >
                              {s.ovr || "-"}
                            </span>
                          </td>
                          <td className="py-2.5 px-2 text-right text-[var(--text-secondary)]">
                            {s.matches}
                          </td>
                          <td className="py-2.5 px-2 text-right font-bold text-[var(--text-primary)]">
                            {s.goals}
                          </td>
                          <td className="py-2.5 px-2 text-right font-bold text-[var(--text-primary)]">
                            {s.assists}
                          </td>
                          <td className="py-2.5 px-2 text-right text-[var(--text-muted)] hidden md:table-cell">
                            {s.passAccuracy}%
                          </td>
                          <td className="py-2.5 px-2 text-right text-[var(--text-muted)] hidden lg:table-cell">
                            {s.dribbles}
                          </td>
                          <td className="py-2.5 px-2 text-right text-[var(--text-muted)] hidden lg:table-cell">
                            {s.tackles}
                          </td>
                          <td className="py-2.5 px-3 text-right font-black">
                            {(() => {
                              const sBadge = getSofascoreBadgeStyle(s.averageRating);
                              return (
                                <span
                                  className={`inline-block px-2 py-0.5 rounded text-xs font-black font-mono tabular-nums border ${sBadge.bgClass} ${sBadge.textClass} ${sBadge.borderClass}`}
                                >
                                  {formatSofascoreRating(s.averageRating)}
                                </span>
                              );
                            })()}
                          </td>
                          <td className="py-2.5 px-3 sm:px-4 font-sans text-xs text-[var(--text-tertiary)] hidden sm:table-cell">
                            {honoursCount > 0 ? (
                              <div className="flex flex-wrap items-center gap-1.5">
                                {s.individualAwards?.map((award, aIdx) => {
                                  const displayAward =
                                    award === "Golden Boot" && s.league
                                      ? `${s.league} Golden Boot`
                                      : award;
                                  const isBdo = displayAward.includes("Ballon d'Or");
                                  const isGoldenShoe = displayAward.includes("Golden Shoe");
                                  const isGoldenBoot = displayAward.includes("Golden Boot");
                                  return (
                                    <span
                                      key={`award-${aIdx}`}
                                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold border ${
                                        isBdo
                                          ? "bg-amber-500/20 text-amber-700 dark:text-amber-400 border-amber-500/50 shadow-xs"
                                          : isGoldenShoe
                                            ? "bg-yellow-500/15 text-yellow-700 dark:text-yellow-400 border-yellow-500/40"
                                            : isGoldenBoot
                                              ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/40"
                                              : "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30"
                                      }`}
                                    >
                                      <span className="shrink-0">
                                        {isBdo ? (
                                          <Crown className="w-3 h-3 text-amber-500" />
                                        ) : isGoldenShoe ? (
                                          <Award className="w-3 h-3 text-amber-500" />
                                        ) : isGoldenBoot ? (
                                          <Target className="w-3 h-3 text-emerald-500" />
                                        ) : (
                                          <Medal className="w-3 h-3 text-amber-500" />
                                        )}
                                      </span>
                                      <span>{displayAward}</span>
                                    </span>
                                  );
                                })}
                                {s.trophies?.map((trophy, tIdx) => (
                                  <span
                                    key={`trophy-${tIdx}`}
                                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-blue-500/10 text-blue-700 dark:text-blue-400 border border-blue-500/30"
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

                        {/* Inline Expandable Season Breakdown Drawer */}
                        {isExpanded && (
                          <tr className="bg-[var(--bg-primary)]/90 border-b border-[var(--border-color)]">
                            <td colSpan={12} className="p-4 sm:p-5">
                              <div className="rounded border border-[var(--border-color)] paper-darker p-4 space-y-4">
                                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-color)] pb-3">
                                  <div className="flex items-center gap-3">
                                    <ClubLogo
                                      clubName={s.club}
                                      year={s.year}
                                      className="w-6 h-6 object-contain"
                                    />
                                    <div>
                                      <h4 className="font-display font-black text-base uppercase text-[var(--text-primary)]">
                                        {s.club} • Season {s.year - 1}/{String(s.year).slice(-2)} Campaign Breakdown
                                      </h4>
                                      <div className="text-xs font-mono text-[var(--text-muted)]">
                                        Age {s.age} • OVR {s.ovr || "-"} • Finished:{" "}
                                        {s.trophies && s.trophies.length > 0
                                          ? s.trophies.join(", ")
                                          : "Competitive Season"}
                                      </div>
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      playSound("tick");
                                      setSelectedDetailedSeason(s);
                                    }}
                                    className="px-3 py-1.5 rounded text-xs font-bold uppercase tracking-wider bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors"
                                  >
                                    Open Full Match Dossier →
                                  </button>
                                </div>

                                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
                                  <div className="p-2.5 rounded bg-[var(--bg-primary)] border border-[var(--border-color)]">
                                    <div className="text-[9px] font-mono uppercase text-[var(--text-muted)]">
                                      Match Record
                                    </div>
                                    <div className="text-sm font-black font-mono text-[var(--text-primary)]">
                                      {s.matches} Apps
                                    </div>
                                  </div>
                                  <div className="p-2.5 rounded bg-[var(--bg-primary)] border border-[var(--border-color)]">
                                    <div className="text-[9px] font-mono uppercase text-[var(--text-muted)]">
                                      Goal Involvements
                                    </div>
                                    <div className="text-sm font-black font-mono text-emerald-500">
                                      {s.goals + s.assists} ({s.goals}G + {s.assists}A)
                                    </div>
                                  </div>
                                  <div className="p-2.5 rounded bg-[var(--bg-primary)] border border-[var(--border-color)]">
                                    <div className="text-[9px] font-mono uppercase text-[var(--text-muted)]">
                                      Expected Goals (xG)
                                    </div>
                                    <div className="text-sm font-black font-mono text-[var(--text-primary)]">
                                      {s.xG ? s.xG.toFixed(1) : (s.goals * 0.9).toFixed(1)}
                                    </div>
                                  </div>
                                  <div className="p-2.5 rounded bg-[var(--bg-primary)] border border-[var(--border-color)]">
                                    <div className="text-[9px] font-mono uppercase text-[var(--text-muted)]">
                                      Key Passes / xA
                                    </div>
                                    <div className="text-sm font-black font-mono text-[var(--text-primary)]">
                                      {s.keyPasses || s.assists * 2} / {s.xA ? s.xA.toFixed(1) : (s.assists * 0.85).toFixed(1)}
                                    </div>
                                  </div>
                                  <div className="p-2.5 rounded bg-[var(--bg-primary)] border border-[var(--border-color)]">
                                    <div className="text-[9px] font-mono uppercase text-[var(--text-muted)]">
                                      Sofascore Rtg
                                    </div>
                                    <div className="text-sm font-black font-mono text-amber-500">
                                      {formatSofascoreRating(s.averageRating)}
                                    </div>
                                  </div>
                                  <div className="p-2.5 rounded bg-[var(--bg-primary)] border border-[var(--border-color)]">
                                    <div className="text-[9px] font-mono uppercase text-[var(--text-muted)]">
                                      International
                                    </div>
                                    <div className="text-sm font-black font-mono text-[var(--text-secondary)]">
                                      {s.nationalMatches || 0} Apps ({s.nationalGoals || 0}G)
                                    </div>
                                  </div>
                                </div>

                                {honoursCount > 0 && (
                                  <div className="pt-1">
                                    <div className="text-[10px] font-mono uppercase text-[var(--text-muted)] mb-1.5">
                                      Honours & Accolades Earned This Season:
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                      {s.individualAwards?.map((award, aIdx) => {
                                        const displayAward =
                                          award === "Golden Boot" && s.league
                                            ? `${s.league} Golden Boot`
                                            : award;
                                        return (
                                          <span
                                            key={`exp-award-${aIdx}`}
                                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-bold bg-amber-500/15 text-amber-400 border border-amber-500/40"
                                          >
                                            <Star className="w-3.5 h-3.5" />
                                            <span>{displayAward}</span>
                                          </span>
                                        );
                                      })}
                                      {s.trophies?.map((trophy, tIdx) => (
                                        <span
                                          key={`exp-trophy-${tIdx}`}
                                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-bold bg-blue-500/15 text-blue-400 border border-blue-500/40"
                                        >
                                          <Trophy className="w-3.5 h-3.5" />
                                          <span>{trophy}</span>
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  });
                })()}
              </tbody>

              {/* Career Totals and Averages Footer Row */}
              {(() => {
                const seasons = (player.careerSeasons || []).filter(
                  (s) => s.club !== "Past Career Summary",
                );
                const totalApps = seasons.reduce((sum, s) => sum + (s.matches || 0), 0);
                const totalGoals = seasons.reduce((sum, s) => sum + (s.goals || 0), 0);
                const totalAssists = seasons.reduce((sum, s) => sum + (s.assists || 0), 0);
                const totalTackles = seasons.reduce((sum, s) => sum + (s.tackles || 0), 0);
                const totalDribbles = seasons.reduce((sum, s) => sum + (s.dribbles || 0), 0);
                const avgPass =
                  seasons.length > 0
                    ? Math.round(
                        seasons.reduce((sum, s) => sum + (s.passAccuracy || 80), 0) /
                          seasons.length,
                      )
                    : 82;
                const avgRtg =
                  seasons.length > 0
                    ? seasons.reduce((sum, s) => sum + (s.averageRating || 7.0), 0) /
                      seasons.length
                    : 7.2;
                const totalTrophies = seasons.reduce(
                  (sum, s) => sum + (s.trophies?.length || 0),
                  0,
                );
                const totalAwards = seasons.reduce(
                  (sum, s) => sum + (s.individualAwards?.length || 0),
                  0,
                );

                return (
                  <tfoot className="border-t-2 border-[var(--border-color)] bg-[var(--bg-secondary)] text-xs sm:text-sm font-mono font-black tabular-nums">
                    <tr>
                      <td className="py-3 px-3 sm:px-4 text-[var(--text-primary)] uppercase tracking-wider">
                        CAREER TOTALS
                      </td>
                      <td className="py-3 px-2 text-center text-[var(--text-muted)]">
                        {seasons.length} Yrs
                      </td>
                      <td className="py-3 px-3 sm:px-4 text-[var(--text-muted)] font-sans text-xs">
                        {new Set(seasons.map((s) => s.club)).size} Clubs
                      </td>
                      <td className="py-3 px-2 text-center text-amber-500">
                        {Math.max(0, ...seasons.map((s) => s.ovr || 0))} PK
                      </td>
                      <td className="py-3 px-2 text-right text-[var(--text-primary)]">
                        {totalApps}
                      </td>
                      <td className="py-3 px-2 text-right text-emerald-500">
                        {totalGoals}
                      </td>
                      <td className="py-3 px-2 text-right text-blue-500">
                        {totalAssists}
                      </td>
                      <td className="py-3 px-2 text-right text-[var(--text-muted)] hidden md:table-cell">
                        {avgPass}%
                      </td>
                      <td className="py-3 px-2 text-right text-[var(--text-muted)] hidden lg:table-cell">
                        {totalDribbles}
                      </td>
                      <td className="py-3 px-2 text-right text-[var(--text-muted)] hidden lg:table-cell">
                        {totalTackles}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <span className="inline-block px-2 py-0.5 rounded text-xs font-black font-mono bg-emerald-500/10 text-emerald-500 border border-emerald-500/30">
                          {avgRtg.toFixed(2)}
                        </span>
                      </td>
                      <td className="py-3 px-3 sm:px-4 hidden sm:table-cell text-xs font-sans text-[var(--text-secondary)]">
                        <span className="text-amber-500 font-bold">
                          {totalTrophies} Trophies
                        </span>{" "}
                        •{" "}
                        <span className="text-purple-400 font-bold">
                          {totalAwards} Individual Accolades
                        </span>
                      </td>
                    </tr>
                  </tfoot>
                );
              })()}
            </table>
          </div>
        ) : (
          /* View 2: Dedicated Roll of Honours View */
          <div className="p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-3">
              <div>
                <h4 className="text-lg font-black font-display uppercase tracking-wide text-[var(--text-primary)]">
                  Career Silverware & Individual Accolades Ledger
                </h4>
                <p className="text-xs text-[var(--text-muted)]">
                  Complete chronology of team trophies, individual honors, and tournament awards.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Team Silverware Card */}
              <div className="p-5 rounded-md paper-darker border border-[var(--border-color)] space-y-3">
                <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-2.5">
                  <span className="text-sm font-black font-display uppercase text-blue-400 flex items-center gap-2">
                    <Trophy className="w-4 h-4" /> Team Silverware & Titles
                  </span>
                  <span className="text-xs font-mono font-bold text-[var(--text-muted)]">
                    {(player.careerSeasons || []).reduce(
                      (sum, s) => sum + (s.trophies?.length || 0),
                      0,
                    )}{" "}
                    Trophies
                  </span>
                </div>

                <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1 custom-scrollbar">
                  {(() => {
                    const seasons = (player.careerSeasons || []).filter(
                      (s) => s.club !== "Past Career Summary" && (s.trophies?.length || 0) > 0,
                    );
                    if (seasons.length === 0) {
                      return (
                        <div className="py-6 text-center text-xs text-[var(--text-muted)] font-mono">
                          No team silverware recorded in career.
                        </div>
                      );
                    }
                    return seasons.map((s, idx) => (
                      <div
                        key={`honour-trophy-${s.year}-${idx}`}
                        className="p-3 rounded bg-[var(--bg-primary)] border border-[var(--border-color)]/70 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <ClubLogo clubName={s.club} year={s.year} className="w-5 h-5 object-contain shrink-0" />
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-[var(--text-primary)] truncate">
                              {s.trophies?.join(", ")}
                            </div>
                            <div className="text-[10px] font-mono text-[var(--text-muted)]">
                              {s.club} • Season {s.year - 1}/{String(s.year).slice(-2)}
                            </div>
                          </div>
                        </div>
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/30 shrink-0">
                          {s.year}
                        </span>
                      </div>
                    ));
                  })()}
                </div>
              </div>

              {/* Individual Accolades Card */}
              <div className="p-5 rounded-md paper-darker border border-[var(--border-color)] space-y-3">
                <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-2.5">
                  <span className="text-sm font-black font-display uppercase text-amber-500 flex items-center gap-2">
                    <Star className="w-4 h-4" /> Individual Honors & Accolades
                  </span>
                  <span className="text-xs font-mono font-bold text-[var(--text-muted)]">
                    {(player.careerSeasons || []).reduce(
                      (sum, s) => sum + (s.individualAwards?.length || 0),
                      0,
                    )}{" "}
                    Awards
                  </span>
                </div>

                <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1 custom-scrollbar">
                  {(() => {
                    const seasons = (player.careerSeasons || []).filter(
                      (s) =>
                        s.club !== "Past Career Summary" &&
                        (s.individualAwards?.length || 0) > 0,
                    );
                    if (seasons.length === 0) {
                      return (
                        <div className="py-6 text-center text-xs text-[var(--text-muted)] font-mono">
                          No individual awards recorded in career.
                        </div>
                      );
                    }
                    return seasons.map((s, idx) => (
                      <div
                        key={`honour-award-${s.year}-${idx}`}
                        className="p-3 rounded bg-[var(--bg-primary)] border border-[var(--border-color)]/70 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <ClubLogo clubName={s.club} year={s.year} className="w-5 h-5 object-contain shrink-0" />
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-amber-500 truncate">
                              {s.individualAwards?.join(", ")}
                            </div>
                            <div className="text-[10px] font-mono text-[var(--text-muted)]">
                              {s.club} • Rating {s.averageRating.toFixed(2)} • {s.goals}G {s.assists}A
                            </div>
                          </div>
                        </div>
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-amber-500/10 text-amber-500 border border-amber-500/30 shrink-0">
                          {s.year}
                        </span>
                      </div>
                    ));
                  })()}
                </div>
              </div>
            </div>
          </div>
        )}
      </motion.div>

      {/* Season by Season Timeline */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1], delay: 0.4 }}
        className="w-full"
      >
        <div className="flex items-baseline justify-between border-b border-[var(--border-color)] pb-3 mb-8">
          <h3 className="text-2xl sm:text-3xl font-black font-display uppercase tracking-tight text-[var(--text-primary)]">
            {isTimeTravel
              ? "Chronicles of the Adjusted Timestream"
              : "Campaign Dossier Log"}
          </h3>
          <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--text-muted)]">
            CHRONOLOGICAL RECORD
          </span>
        </div>

        <div className="relative pl-6 sm:pl-10 md:pl-14 space-y-5">
          {/* The vertical branch line */}
          <div
            className="absolute left-[11px] sm:left-[18px] md:left-[27px] top-6 bottom-6 w-px bg-[var(--border-color)] z-0"
          ></div>

          {(() => {
            const displaySeasons = (player.careerSeasons || []).filter(
              (s) => s.club !== "Past Career Summary",
            );
            return displaySeasons.map((season, i) => {
              const isNewClub =
                i === 0 || season.club !== displaySeasons[i - 1].club;
              const isDivergenceYear =
                timeTravelActive &&
                player.startYear &&
                season.year === player.startYear;

              return (
                <div key={`${season.year}-${i}`} className="relative z-10">
                  {/* Club Node */}
                  <div
                    className={`absolute -left-[1.6rem] sm:-left-[2.3rem] md:-left-[3.1rem] top-5 w-9 h-9 sm:w-11 sm:h-11 rounded-sm paper-bg border ${isDivergenceYear ? "border-amber-500" : "border-[var(--border-color)]"} flex items-center justify-center overflow-hidden shadow-sm`}
                  >
                    <ClubLogo
                      clubName={season.club}
                      year={season.year}
                      className="w-6 h-6 sm:w-8 sm:h-8 object-contain"
                    />
                  </div>

                  {/* Transfer Notice & Divergence Notice */}
                  {( (isNewClub && i !== 0) || isDivergenceYear ) && (
                    <div className="mb-2 flex flex-wrap gap-2.5 items-center text-[11px] font-mono uppercase tracking-[0.1em]">
                      {isNewClub && i !== 0 && (
                        <>
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-sm bg-blue-500/10 border border-blue-500/30 text-blue-500 font-bold">
                            <ArrowRightLeft className="w-3 h-3" />{" "}
                            {season.transferInfo?.fromClub
                              ? `${season.transferInfo.fromClub} → ${season.club}`
                              : season.club}
                            {" // "}
                            {season.transferInfo?.transferType === "loan"
                              ? "SEASON LOAN"
                              : season.transferInfo?.transferType === "loan_return"
                                ? "LOAN RETURN"
                                : season.transferInfo?.transferType === "free" ||
                                    season.transferInfo?.fee === 0
                                  ? "FREE TRANSFER"
                                  : season.transferInfo?.fee
                                    ? `FEE: ${formatTransferFee(season.transferInfo.fee)}`
                                    : "CLUB TRANSFER"}
                          </span>
                          {season.transferInfo?.marketValue &&
                            season.transferInfo.marketValue > 0 && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-amber-500/10 border border-amber-500/30 text-amber-500 font-bold">
                                MV: {formatTransferFee(season.transferInfo.marketValue)}
                              </span>
                            )}
                          {season.transferInfo?.wage &&
                            season.transferInfo.wage > 0 && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm paper-darker border border-[var(--border-color)] text-[var(--text-secondary)]">
                                WAGE: {formatSalaryYearly(season.transferInfo.wage)}
                              </span>
                            )}
                        </>
                      )}
                      {isDivergenceYear && (
                        <span className="inline-flex items-center gap-1.5 text-amber-600 font-bold">
                          <RotateCcw className="w-3 h-3" /> TIMELINE DIVERGENCE POINT
                        </span>
                      )}
                    </div>
                  )}

                  {/* Season Card */}
                  <div
                    className={`relative paper-bg hover:paper-darker border ${isDivergenceYear ? "border-amber-500/60" : "border-[var(--border-color)]"} rounded-md overflow-hidden transition-colors`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedSeason(expandedSeason === i ? null : i)
                      }
                      className="w-full text-left cursor-pointer p-4 sm:p-5 relative z-10 block"
                    >
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div className="flex items-start sm:items-center gap-4">
                          <div
                            className="flex shrink-0 flex-col items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-sm paper-darker border border-[var(--border-color)] tabular-nums"
                          >
                            <span className="text-[8px] font-mono font-bold uppercase tracking-widest text-[var(--text-muted)]">
                              YR {i + 1}
                            </span>
                            <span className="text-sm sm:text-base font-black font-mono text-[var(--text-primary)] leading-tight">
                              {season.year}
                            </span>
                          </div>
                          <div className="flex flex-col min-w-0">
                            <div className="flex items-baseline gap-2.5 mb-1 flex-wrap">
                              <div className="text-base sm:text-xl font-black text-[var(--text-primary)] font-display uppercase tracking-tight leading-none">
                                {season.club}
                              </div>
                              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                                AGE {season.age}
                                {season.ovr ? ` • OVR ${season.ovr}` : ""}
                                {season.shirtNumber ? ` • #${season.shirtNumber}` : ""}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                              {season.individualAwards.map((award, idx) => (
                                <AwardBadge
                                  key={`award-${idx}`}
                                  award={
                                    award === "Golden Boot" && season.league
                                      ? `${season.league} Golden Boot`
                                      : award
                                  }
                                  size="sm"
                                />
                              ))}
                              {season.trophies.map((trophy, idx) => {
                                let label = trophy;
                                if (trophy === "Champions League")
                                  label = "UCL";
                                else if (trophy.includes("Title"))
                                  label = trophy.replace(" Title", "");

                                return (
                                  <span
                                    key={`trophy-${idx}`}
                                    className="inline-flex items-center gap-1 font-mono font-bold text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-sm paper-darker border border-[var(--border-color)] text-[var(--text-secondary)]"
                                  >
                                    <Trophy className="w-3 h-3 text-amber-500" /> {label}
                                  </span>
                                );
                              })}
                              {season.events.some((e) =>
                                e.includes("Injury"),
                              ) && (
                                <span className="inline-flex items-center gap-1 text-[#b91c1c] font-mono font-bold text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-sm border border-[#b91c1c]/30">
                                  <HeartPulse className="w-3 h-3" /> Injury
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-4 sm:flex items-center divide-x divide-[var(--border-color)]/60 border border-[var(--border-color)] rounded-sm paper-darker tabular-nums">
                          <div className="px-3 py-1.5 text-center sm:w-16">
                            <div className="text-[8px] font-mono font-bold text-[var(--text-muted)] uppercase tracking-widest">
                              APP
                            </div>
                            <div className="text-sm sm:text-base font-black font-mono text-[var(--text-secondary)]">
                              {season.matches}
                            </div>
                          </div>
                          <div className="px-3 py-1.5 text-center sm:w-16">
                            <div className="text-[8px] font-mono font-bold text-[var(--text-muted)] uppercase tracking-widest">
                              GLS
                            </div>
                            <div className="text-sm sm:text-base font-black font-mono text-[var(--text-primary)]">
                              {season.goals}
                            </div>
                          </div>
                          <div className="px-3 py-1.5 text-center sm:w-16">
                            <div className="text-[8px] font-mono font-bold text-[var(--text-muted)] uppercase tracking-widest">
                              AST
                            </div>
                            <div className="text-sm sm:text-base font-black font-mono text-[var(--text-primary)]">
                              {season.assists}
                            </div>
                          </div>
                          <div className="px-3 py-1.5 text-center sm:w-20">
                            <div className="text-[8px] font-mono font-bold text-[var(--text-muted)] uppercase tracking-widest mb-0.5">
                              SOFA RTG
                            </div>
                            {(() => {
                              const cardBadge = getSofascoreBadgeStyle(season.averageRating);
                              return (
                                <span
                                  className={`inline-block px-2 py-0.5 rounded text-xs sm:text-sm font-black font-mono tabular-nums border ${cardBadge.bgClass} ${cardBadge.textClass} ${cardBadge.borderClass}`}
                                >
                                  {formatSofascoreRating(season.averageRating)}
                                </span>
                              );
                            })()}
                          </div>
                        </div>
                      </div>
                    </button>

                    {/* Expanded Details */}
                    {expandedSeason === i && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        className="px-6 pb-6 pt-0 border-t border-[var(--border-color)]"
                      >
                        <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
                          {/* Story & Context */}
                          <div className="lg:col-span-2 space-y-6">
                            {season.isTransfer && season.transferInfo && (
                              <div>
                                <h4 className="text-xs font-bold text-emerald-500 uppercase tracking-widest mb-2 flex items-center gap-2">
                                  <ArrowRightLeft className="w-4 h-4" />{" "}
                                  {season.transferInfo.transferType === "loan"
                                    ? "Loan Agreement Details"
                                    : season.transferInfo.transferType === "loan_return"
                                      ? "Loan Return Details"
                                      : season.transferInfo.transferType === "free" || season.transferInfo.fee === 0
                                        ? "Free Transfer (Bosman) Details"
                                        : "Transfer Details"}
                                </h4>
                                <div className="paper-darker border border-[var(--border-color)] rounded-sm p-4 space-y-3">
                                  <div className="flex flex-wrap items-center gap-6">
                                    <div>
                                      <div className="text-[10px] text-emerald-600 uppercase font-bold tracking-widest mb-0.5">
                                        {season.transferInfo.transferType === "loan" ||
                                        season.transferInfo.transferType === "loan_return"
                                          ? "Move Type"
                                          : "Transfer Fee"}
                                      </div>
                                      <div className="text-xl font-bold font-mono text-[var(--text-secondary)]">
                                        {season.transferInfo.transferType === "loan"
                                          ? "Season Loan"
                                          : season.transferInfo.transferType === "loan_return"
                                            ? "Loan Return"
                                            : season.transferInfo.transferType === "free" ||
                                                season.transferInfo.fee === 0
                                              ? "Free Transfer"
                                              : formatTransferFee(season.transferInfo.fee)}
                                      </div>
                                    </div>
                                    {season.transferInfo.marketValue &&
                                      season.transferInfo.marketValue > 0 && (
                                        <>
                                          <div className="w-px h-8 paper-bg"></div>
                                          <div>
                                            <div className="text-[10px] text-amber-500 uppercase font-bold tracking-widest mb-0.5">
                                              Market Value
                                            </div>
                                            <div className="text-xl font-bold font-mono text-amber-500">
                                              {formatTransferFee(season.transferInfo.marketValue)}
                                            </div>
                                          </div>
                                        </>
                                      )}
                                    <div className="w-px h-8 paper-bg"></div>
                                    <div>
                                      <div className="text-[10px] text-emerald-600 uppercase font-bold tracking-widest mb-0.5">
                                        Salary
                                      </div>
                                      <div className="text-xl font-bold font-mono text-[var(--text-secondary)]">
                                        {formatSalaryYearly(season.transferInfo.wage)}
                                      </div>
                                    </div>
                                    {season.transferInfo.contractLength && (
                                      <>
                                        <div className="w-px h-8 paper-bg"></div>
                                        <div>
                                          <div className="text-[10px] text-emerald-600 uppercase font-bold tracking-widest mb-0.5">
                                            Contract
                                          </div>
                                          <div className="text-xl font-bold font-mono text-[var(--text-secondary)]">
                                            {season.transferInfo.transferType === "loan"
                                              ? "1-Yr Loan"
                                              : `${season.transferInfo.contractLength} Yrs`}
                                          </div>
                                        </div>
                                      </>
                                    )}
                                    {season.transferInfo.fromClub && (
                                      <>
                                        <div className="w-px h-8 paper-bg"></div>
                                        <div>
                                          <div className="text-[10px] text-emerald-600 uppercase font-bold tracking-widest mb-0.5">
                                            Origin Club
                                          </div>
                                          <div className="text-base font-bold font-mono text-[var(--text-secondary)]">
                                            {season.transferInfo.fromClub}
                                          </div>
                                        </div>
                                      </>
                                    )}
                                  </div>
                                  {season.transferInfo.reason && (
                                    <div className="pt-2 border-t border-[var(--border-color)] text-xs text-[var(--text-muted)] font-medium">
                                      {season.transferInfo.reason}
                                    </div>
                                  )}
                                </div>
                              </div>
                            )}

                            {season.story && season.story.length > 0 && (
                              <div>
                                <h4 className="text-xs font-bold text-[var(--text-faint)] uppercase tracking-widest mb-2">
                                  Campaign Narrative
                                </h4>
                                <div className="paper-bg border-[var(--border-color)] border-[var(--border-color)] p-4 rounded-r-xl">
                                  <ul className="space-y-1.5">
                                    {season.story.map((bullet, idx) => (
                                      <li
                                        key={idx}
                                        className="flex items-start gap-2 text-[var(--text-tertiary)] leading-relaxed font-medium"
                                      >
                                        <span className="text-blue-600 font-bold mt-0.5">
                                          •
                                        </span>
                                        <span>{bullet}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              </div>
                            )}

                            <div>
                              <h4 className="text-xs font-bold text-[var(--text-faint)] uppercase tracking-widest mb-2">
                                Technical Staff
                              </h4>
                              <div className="flex gap-2 items-center">
                                <div className="w-8 h-8 rounded-sm bg-[var(--bg-tertiary)] flex items-center justify-center border border-[var(--border-color)]">
                                  <User className="w-4 h-4 text-[var(--text-muted)]" />
                                </div>
                                <span className="font-bold text-[var(--text-secondary)]">
                                  {season.manager}
                                </span>
                              </div>
                            </div>

                            {season.events.length > 0 && (
                              <div>
                                <h4 className="text-xs font-bold text-[var(--text-faint)] uppercase tracking-widest mb-2">
                                  Key Events
                                </h4>
                                <ul className="space-y-2">
                                  {season.events.map((evt, idx) => (
                                    <li
                                      key={idx}
                                      className="flex items-center gap-2 text-sm text-[var(--text-tertiary)]"
                                    >
                                      <div className="w-1.5 h-1.5 rounded-sm bg-rose-500"></div>{" "}
                                      {evt}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>

                          {/* Stats & Trophies */}
                          <div className="space-y-6">
                            <div>
                              <h4 className="text-xs font-bold text-[var(--text-faint)] uppercase tracking-widest mb-2">
                                Metrics
                              </h4>
                              <div className="paper-bg rounded-sm p-4 border border-[var(--border-color)] space-y-2">
                                <div className="flex justify-between text-sm">
                                  <span className="text-[var(--text-muted)]">
                                    Matches (Started)
                                  </span>{" "}
                                  <span className="font-bold text-[var(--text-primary)]">
                                    {season.matches} {season.starts !== undefined ? `(${season.starts} started)` : ""}
                                  </span>
                                </div>
                                <div className="flex justify-between text-sm">
                                  <span className="text-[var(--text-muted)]">
                                    Pass Acc
                                  </span>{" "}
                                  <span className="font-bold text-[var(--text-primary)]">
                                    {season.passAccuracy}%
                                  </span>
                                </div>
                                {["RW", "LW", "RM", "LM", "AM", "CAM", "ST", "CF"].includes(player.position || "") && (
                                  <div className="flex justify-between text-sm">
                                    <span className="text-[var(--text-muted)]">
                                      Dribbles
                                    </span>{" "}
                                    <span className="font-bold text-[var(--text-primary)]">
                                      {season.dribbles}
                                    </span>
                                  </div>
                                )}
                                {(player.position === "AM" ||
                                  player.position === "CM" ||
                                  player.position === "CAM" ||
                                  player.position === "LM" ||
                                  player.position === "RM" ||
                                  player.position === "RW" ||
                                  player.position === "LW") && (
                                  <div className="flex justify-between text-sm">
                                    <span className="text-[var(--text-muted)]">
                                      Key Passes
                                    </span>{" "}
                                    <span className="font-bold text-[var(--text-primary)]">
                                      {season.keyPasses}
                                    </span>
                                  </div>
                                )}
                                {[
                                  "CB",
                                  "LB",
                                  "RB",
                                  "LWB",
                                  "RWB",
                                  "CDM",
                                  "DM",
                                  "CM",
                                ].includes(player.position || "") && (
                                  <div className="flex justify-between text-sm">
                                    <span className="text-[var(--text-muted)]">
                                      Tackles
                                    </span>{" "}
                                    <span className="font-bold text-[var(--text-primary)]">
                                      {season.tackles}
                                    </span>
                                  </div>
                                )}
                                {["CB", "CDM", "DM"].includes(
                                  player.position || "",
                                ) && (
                                  <div className="flex justify-between text-sm">
                                    <span className="text-[var(--text-muted)]">
                                      Interceptions
                                    </span>{" "}
                                    <span className="font-bold text-[var(--text-primary)]">
                                      {season.interceptions}
                                    </span>
                                  </div>
                                )}
                                {player.position === "GK" && season.saves !== undefined && (
                                  <div className="flex justify-between text-sm">
                                    <span className="text-[var(--text-muted)]">
                                      Saves
                                    </span>{" "}
                                    <span className="font-bold text-[var(--text-primary)]">
                                      {season.saves}
                                    </span>
                                  </div>
                                )}
                                {[
                                  "GK",
                                  "CB",
                                  "LB",
                                  "RB",
                                  "LWB",
                                  "RWB",
                                ].includes(player.position || "") && (
                                  <div className="flex justify-between text-sm">
                                    <span className="text-[var(--text-muted)]">
                                      Clean Sheets
                                    </span>{" "}
                                    <span className="font-bold text-[var(--text-primary)]">
                                      {season.cleanSheets}
                                    </span>
                                  </div>
                                )}
                                {season.motms !== undefined && (
                                  <div className="flex justify-between text-sm">
                                    <span className="text-[var(--text-muted)]">
                                      MOTMs
                                    </span>{" "}
                                    <span className="font-bold text-[var(--text-primary)]">
                                      {season.motms}
                                    </span>
                                  </div>
                                )}
                                {season.highestMatchRating !== undefined && (
                                  <div className="flex justify-between text-sm">
                                    <span className="text-[var(--text-muted)]">
                                      Peak Match Rating
                                    </span>{" "}
                                    <span className="font-bold font-mono tabular-nums text-sky-500">
                                      {formatSofascoreRating(season.highestMatchRating)}
                                    </span>
                                  </div>
                                )}
                                {season.perfectTenMatches !== undefined && season.perfectTenMatches > 0 && (
                                  <div className="flex justify-between text-sm">
                                    <span className="text-indigo-500 font-semibold">
                                      10.0 Perfect Matches
                                    </span>{" "}
                                    <span className="font-black font-mono tabular-nums text-amber-500">
                                      ★ {season.perfectTenMatches}
                                    </span>
                                  </div>
                                )}
                                {season.daysInjured &&
                                season.daysInjured > 0 ? (
                                  <div className="flex justify-between text-sm">
                                    <span className="text-[#b91c1c]">
                                      Days Injured
                                    </span>{" "}
                                    <span className="font-bold text-[#b91c1c]">
                                      {season.daysInjured}
                                    </span>
                                  </div>
                                ) : null}
                                <div className="flex justify-between text-sm">
                                  <span className="text-[var(--text-muted)]">Cards</span>{" "}
                                  <span className="font-bold text-[var(--text-secondary)]">
                                    {season.yellowCards || 0}🟨{" "}
                                    {season.redCards !== undefined &&
                                    season.redCards !== 0
                                      ? `${season.redCards}🟥`
                                      : ""}
                                  </span>
                                </div>
                                <div className="flex justify-between text-sm">
                                  <span className="text-[var(--text-muted)]">
                                    Est. Value
                                  </span>{" "}
                                  <span className="font-bold text-emerald-700 dark:text-emerald-400">
                                    €
                                    {season.marketValue ||
                                      Math.max(2, Math.round(((season.ovr || 75) - 62) * 1.4))}
                                    M
                                  </span>
                                </div>
                              </div>
                            </div>

                            {(season.trophies.length > 0 ||
                              season.individualAwards.length > 0) && (
                              <div>
                                <h4 className="text-xs font-bold text-[var(--text-faint)] uppercase tracking-widest mb-2">
                                  Honours
                                </h4>
                                <div className="flex flex-col gap-2">
                                  {season.trophies.map((t, idx) => (
                                    <div
                                      key={idx}
                                      className="flex items-center gap-2  paper-bg to-transparent p-2 rounded-sm border border-[var(--border-color)]"
                                    >
                                      <CompetitionLogo
                                        competitionName={t}
                                        year={season.year}
                                        className="w-5 h-5 object-contain brightness-150"
                                      />
                                      <span className="text-sm font-bold text-[var(--text-secondary)]">
                                        {t}
                                      </span>
                                    </div>
                                  ))}
                                  {season.individualAwards.map((a, idx) => {
                                    const formattedAward =
                                      a === "Golden Boot" && season.league
                                        ? `${season.league} Golden Boot`
                                        : a;
                                    return (
                                      <div
                                        key={idx}
                                        className="flex items-center justify-between gap-2 paper-bg to-transparent p-2 rounded-sm border border-[var(--border-color)]"
                                      >
                                        <AwardBadge award={formattedAward} size="sm" />
                                        <span className="text-[10px] font-mono uppercase tracking-wider text-amber-500 font-bold">
                                          Individual Honor
                                        </span>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            )}

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                playSound("tick");
                                setSelectedDetailedSeason(season);
                              }}
                              className="w-full mt-4 py-2.5 px-4 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-md flex items-center justify-center gap-2 border border-amber-400/50"
                            >
                              <BarChart2 className="w-4 h-4" /> View Detailed Competition Breakdown
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </div>
                </div>
              );
            });
          })()}
        </div>
      </motion.div>

      {/* Rankings Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1], delay: 0.5 }}
        className="mt-16 pt-16 border-t border-[var(--border-color)]"
      >
        <div className="text-center mb-8">
          <h3 className="text-3xl font-black mb-2">World Museum Standings</h3>
          <p className="text-[var(--text-muted)]">
            Where you stand among the absolute greatest.
          </p>
        </div>

        <div className="max-w-3xl mx-auto space-y-4">
          {displayRankings.map((entry, index) => {
            const rRank =
              combinedRankings.findIndex((r) => r === entry) + 1;
            const isPlayer = "isPlayer" in entry && (entry as any).isPlayer;
            return (
              <div
                key={entry.name + index}
                className={`flex items-center justify-between p-4 rounded-sm border ${isPlayer ? "paper-darker border-[var(--border-color)] shadow-lg shadow-indigo-500/10" : "paper-darker border-[var(--border-color)]"}`}
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`w-8 font-black text-xl text-center ${rRank === 1 ? "text-yellow-600" : rRank === 2 ? "text-[var(--text-tertiary)]" : rRank === 3 ? "text-amber-600" : "text-[var(--text-faint)]"}`}
                  >
                    #{rRank}
                  </div>
                  <div
                    className={`font-bold text-lg ${isPlayer ? "text-[var(--text-muted)]" : "text-[var(--text-primary)]"}`}
                  >
                    {entry.name} {isPlayer && "(You)"}
                  </div>
                </div>
                <div
                  className={`font-mono font-bold ${isPlayer ? "text-blue-600" : "text-[var(--text-muted)]"}`}
                >
                  {entry.score.toLocaleString()} PTS
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>

      {/* Timeline Deviations Section */}
      {timeTravelActive && (player as any).whatIfBaselineStats && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1], delay: 0.6 }}
          className="mt-20 pt-16 border-t border-[var(--border-color)] relative"
        >
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 paper-bg border border-[var(--border-color)] px-6 py-2 rounded-sm ">
            <div className="flex items-center gap-2 text-amber-500 font-bold uppercase tracking-widest text-sm">
              <RotateCcw className="w-4 h-4" />
              Timestream Variance Report
            </div>
          </div>

          <div className="text-center mb-12">
            <h3 className="text-4xl font-display tracking-wide uppercase font-black mb-4 text-[var(--text-primary)]">
              Timeline Deviations
            </h3>
            <p className="text-[var(--text-muted)] text-lg max-w-2xl mx-auto leading-relaxed">
              {player.whatIfTitle
                ? `Analysis of deviations caused by the "${player.whatIfTitle}" scenario.`
                : "Analysis of major historical deviations resulting from your temporal insertion."}
            </p>
          </div>

          <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(() => {
              const base = (player as any).whatIfBaselineStats;
              const newS = player.careerStats;
              if (!base) return null;

              const deviations = [];
              const goalDiff = newS.totalGoals - base.totalGoals;
              if (Math.abs(goalDiff) > 5) {
                deviations.push({
                  label: "Career Goals",
                  change: goalDiff > 0 ? `+${goalDiff}` : `${goalDiff}`,
                  desc:
                    goalDiff > 0
                      ? "You became far more prolific in front of goal."
                      : "You sacrificed personal scoring numbers.",
                  positive: goalDiff > 0,
                });
              }

              const uclDiff = newS.championsLeagues - base.championsLeagues;
              if (uclDiff !== 0) {
                deviations.push({
                  label: "European Dominance",
                  change: uclDiff > 0 ? `+${uclDiff} UCLs` : `${uclDiff} UCLs`,
                  desc:
                    uclDiff > 0
                      ? "Brought unprecedented European glory to your clubs."
                      : "Failed to replicate history's continental success.",
                  positive: uclDiff > 0,
                });
              }

              const bdoDiff = newS.ballonDors - base.ballonDors;
              if (bdoDiff !== 0) {
                deviations.push({
                  label: "Individual Recognition",
                  change:
                    bdoDiff > 0
                      ? `+${bdoDiff} Ballon d'Ors`
                      : `${bdoDiff} Ballon d'Ors`,
                  desc:
                    bdoDiff > 0
                      ? "The world recognized you as the undisputed best far more often."
                      : "You were overlooked for the top individual prize.",
                  positive: bdoDiff > 0,
                });
              }

              const wcDiff = newS.worldCups - base.worldCups;
              if (wcDiff !== 0) {
                deviations.push({
                  label: "Global Glory",
                  change:
                    wcDiff > 0
                      ? `+${wcDiff} World Cups`
                      : `${wcDiff} World Cups`,
                  desc:
                    wcDiff > 0
                      ? "You rewrote international football history and won the ultimate prize."
                      : "You failed to capture the World Cup glory of your original timeline.",
                  positive: wcDiff > 0,
                });
              }

              if (Math.abs(newS.totalAssists - base.totalAssists) > 20) {
                const diff = newS.totalAssists - base.totalAssists;
                deviations.push({
                  label: "Playmaking Legacy",
                  change: diff > 0 ? `+${diff} Assists` : `${diff} Assists`,
                  desc:
                    diff > 0
                      ? "You evolved into a much more creative force for your teammates."
                      : "You were more selfish, focusing less on creating for others.",
                  positive: diff > 0,
                });
              }

              const goatDiff =
                player.goatScore -
                calculateGoatScore(
                  { position: player.position },
                  {
                    totalGoals: base.totalGoals || 0,
                    totalAssists: base.totalAssists || 0,
                    totalMatches: base.totalMatches || 0,
                    totalSaves: base.totalSaves || 0,
                    ballonDors: base.ballonDors || 0,
                    ucls: base.championsLeagues || base.ucls || base.ucl || 0,
                    leagues: base.leagueTitles || base.leagues || 0,
                    worldCups: base.worldCups || base.wcs || 0,
                    averageRating: base.averageRating || 7.0,
                    recordsBroken: base.recordsBroken || [],
                  },
                );
              if (Math.abs(goatDiff) > 300) {
                deviations.push({
                  label: "Historical Resonance",
                  change:
                    goatDiff > 0
                      ? `+${Math.round(goatDiff / 100) * 100} PTS`
                      : `${Math.round(goatDiff / 100) * 100} PTS`,
                  desc:
                    goatDiff > 0
                      ? "You cemented a significantly greater legacy in the pantheon of football."
                      : "Your overall historical footprint was diminished.",
                  positive: goatDiff > 0,
                });
              }

              if (deviations.length === 0) {
                return (
                  <div className="col-span-full text-center p-12 paper-bg border border-[var(--border-color)] rounded-md">
                    <RotateCcw className="w-12 h-12 text-[var(--text-faint)] mx-auto mb-4 opacity-50" />
                    <h4 className="text-xl font-bold text-[var(--text-tertiary)] mb-2">
                      The timeline remained remarkably stable.
                    </h4>
                    <p className="text-[var(--text-faint)]">
                      Minimal historical deviations detected by the simulation.
                    </p>
                  </div>
                );
              }

              return deviations.map((dev, i) => (
                <div
                  key={i}
                  className={`p-8 rounded-md border transition-all hover:scale-[1.02] ${dev.positive ? "paper-darker border-[var(--border-color)]" : "paper-darker border-[var(--border-color)]"} relative overflow-hidden group`}
                >
                  <div
                    className={`absolute top-0 right-0 w-32 h-32 blur-[60px] opacity-20 mix-blend-screen pointer-events-none ${dev.positive ? "bg-emerald-500" : "bg-rose-500"}`}
                  ></div>

                  <div className="flex items-start justify-between gap-4 mb-4 relative z-10">
                    <span className="text-xs uppercase tracking-widest font-black text-[var(--text-faint)]">
                      {dev.label}
                    </span>
                    <span
                      className={`text-xl font-black font-mono px-3 py-1 bg-[var(--bg-tertiary)]/80 rounded-sm shadow-inner ${dev.positive ? "text-emerald-600" : "text-[#b91c1c]"}`}
                    >
                      {dev.change}
                    </span>
                  </div>
                  <p className="text-[var(--text-tertiary)] font-medium leading-relaxed relative z-10">
                    {dev.desc}
                  </p>
                </div>
              ));
            })()}
          </div>

          {/* Full Wikipedia Verified Comparison Component */}
          <div className="max-w-5xl mx-auto mt-10">
            <RealVsWhatIfComparison player={player} scenarioName={player.whatIfTitle} />
          </div>
        </motion.div>
      )}

      {/* Trophy Room */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1], delay: 0.6 }}
        className="w-full mt-12"
      >
        <TrophyRoom player={player} isTimeTravel={timeTravelActive ?? false} />
      </motion.div>

      {/* Dynamic Retirement Newspaper */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1], delay: 0.8 }}
        className="mt-16 w-full"
      >
        <DynamicNewspaper player={player} />
      </motion.div>

      {/* Bottom Summary Exit & Navigation Bar */}
      {!hideHeader && (
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 paper-bg rounded-xl p-5 border border-[var(--border-color)] shadow-xs">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] text-center sm:text-left">
            <FileCheck2 className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>Career Record Complete ·</span>
            <span className="font-bold text-[var(--text-primary)]">{player.name}</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5 w-full sm:w-auto">
            {onSaveToHallOfFame &&
              (initialIsSaved || isJustSaved ? (
                <div className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 text-xs font-semibold tracking-wide select-none">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span>Saved to Hall of Fame</span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleSave}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg paper-darker hover:bg-[var(--bg-tertiary)] text-[var(--text-primary)] border border-[var(--border-color)] text-xs font-semibold tracking-wide transition-all cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>Save Career</span>
                </button>
              ))}

            {timeTravelActive && onBackToTimeTravel && (
              <button
                type="button"
                onClick={onBackToTimeTravel}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg paper-darker hover:bg-[var(--bg-tertiary)] text-amber-600 border border-amber-500/40 text-xs font-semibold tracking-wide transition-all cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Time Traveler</span>
              </button>
            )}

            {onRestart && (
              <button
                type="button"
                onClick={onRestart}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-sm paper-bg hover:bg-rose-500/10 text-[var(--text-secondary)] hover:text-rose-600 border border-[var(--border-color)] hover:border-rose-500/30 text-xs font-mono font-bold uppercase tracking-wider transition-all cursor-pointer"
              >
                <Home className="w-4 h-4" />
                <span>Exit to Main Menu</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Detailed Season Stats Breakdown Modal */}
      {selectedDetailedSeason && (
        <DetailedSeasonStatsModal
          season={selectedDetailedSeason}
          playerName={player.name}
          playerNation={player.nation}
          isOpen={!!selectedDetailedSeason}
          onClose={() => setSelectedDetailedSeason(null)}
        />
      )}

      {/* Broken Record Celebration / Inspection Modal */}
      {inspectedRecord && (
        <NewRecordNotificationModal
          item={inspectedRecord}
          onClose={() => setInspectedRecord(null)}
          onOpenExplorer={() => setShowFrivolityModal(true)}
        />
      )}

      {/* Full Frivolity & World Records Explorer Modal */}
      {showFrivolityModal && (
        <div
          className="fixed inset-0 z-[130] bg-black/75 backdrop-blur-md flex items-center justify-center p-2 sm:p-6"
          onClick={() => setShowFrivolityModal(false)}
        >
          <div
            className="paper-bg border border-[var(--border-color)] rounded-2xl w-full max-w-5xl max-h-[90dvh] overflow-y-auto shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-20 flex items-center justify-between px-4 sm:px-6 py-3 paper-darker border-b border-[var(--border-color)]">
              <span className="text-xs font-black uppercase tracking-widest text-amber-700 dark:text-amber-400">
                World Records & Frivolities Explorer
              </span>
              <button
                type="button"
                onClick={() => setShowFrivolityModal(false)}
                className="min-w-[40px] min-h-[40px] px-3 py-1.5 rounded-lg paper-bg border border-[var(--border-color)] text-xs font-bold text-[var(--text-primary)] hover:opacity-80 cursor-pointer"
              >
                Close
              </button>
            </div>
            <div className="p-2 sm:p-4">
              <FrivolityExplorer player={player} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatBox({
  label,
  value,
  icon,
}: {
  label: string;
  value: number | string;
  icon: React.ReactNode;
}) {
  return (
    <div className="paper-darker rounded-sm p-4 border border-[var(--border-color)] flex flex-col justify-between items-start transition-colors">
      <div className="w-full flex items-center justify-between text-[var(--text-muted)] text-[10px] font-mono font-bold uppercase tracking-[0.14em] mb-2">
        <span>{label}</span>
        <span className="text-[var(--text-tertiary)] opacity-80">{icon}</span>
      </div>
      <div className="text-2xl sm:text-3xl font-black font-mono tabular-nums text-[var(--text-primary)] tracking-tight">
        {value}
      </div>
    </div>
  );
}

function TrophyItem({
  count,
  label,
  iconColor,
  years,
  competitionName,
  trophyType,
}: {
  count: number;
  label: string;
  iconColor?: string;
  years?: (number | string)[];
  competitionName?: string;
  trophyType?: string;
}) {
  const isBdor = label.toLowerCase().includes("ballon");
  const isUcl = label.toLowerCase().includes("champions");
  const isWc = label.toLowerCase().includes("world");
  const isGoldenBoot =
    label.toLowerCase().includes("boot") ||
    label.toLowerCase().includes("shoe");

  let borderStyle = "border-[var(--border-color)] paper-bg";
  let activeBorderStyle =
    "border-[var(--border-color)] hover:border-[var(--border-color)]  paper-bg  hover:shadow-[0_0_25px_rgba(255,255,255,0.05)]";
  let glowColor = "";

  if (isBdor) {
    activeBorderStyle =
      "border-[var(--border-color)] hover:border-[var(--border-color)]  paper-bg  hover:shadow-[0_0_30px_rgba(245,158,11,0.15)]";
    glowColor = "bg-amber-500/5";
  } else if (isUcl) {
    activeBorderStyle =
      "border-[var(--border-color)] hover:border-[var(--border-color)]  paper-bg  hover:shadow-[0_0_30px_rgba(59,130,246,0.15)]";
    glowColor = "bg-blue-500/5";
  } else if (isWc) {
    activeBorderStyle =
      "border-[var(--border-color)] hover:border-[var(--border-color)]  paper-bg  hover:shadow-[0_0_30px_rgba(234,179,8,0.15)]";
    glowColor = "bg-yellow-500/5";
  } else if (isGoldenBoot) {
    activeBorderStyle =
      "border-[var(--border-color)] hover:border-[var(--border-color)]  paper-bg  hover:shadow-[0_0_25px_rgba(250,204,21,0.1)]";
    glowColor = "bg-yellow-400/3";
  }

  const graphicKey = trophyType || label;

  if (count === 0) {
    return (
      <div
        className={`flex flex-col items-center p-5 rounded-md border ${borderStyle} shadow-sm opacity-40 grayscale transition-all h-full justify-center`}
      >
        <AccoladeTrophyGraphic
          type={graphicKey}
          className="w-12 h-12 mb-3 opacity-40 grayscale"
        />
        <div className="text-3xl font-black font-sans tracking-tight mb-1 text-[var(--text-faint)]">
          0
        </div>
        <div className="text-[9px] font-extrabold text-[var(--text-faint)] uppercase tracking-widest leading-tight text-center">
          {label}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col items-center p-5 rounded-md border ${activeBorderStyle} shadow-lg shadow-black/20 transition-all duration-300 hover:scale-[1.04] group relative overflow-hidden h-full`}
    >
      <div className="absolute inset-0 bg-[var(--bg-tertiary)] opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
      {glowColor && (
        <div
          className={`absolute -top-12 -right-12 w-24 h-24 ${glowColor} rounded-sm blur-2xl pointer-events-none group-hover:scale-125 transition-transform duration-500`}
        />
      )}

      <AccoladeTrophyGraphic
        type={graphicKey}
        className="w-12 h-12 mb-2.5 relative z-10 transition-transform group-hover:-translate-y-1 duration-300"
      />

      <div className="text-3xl sm:text-4xl font-black font-sans tracking-tight mb-1 text-[var(--text-primary)] relative z-10 drop-shadow-md">
        {count}
      </div>
      <div className="text-[10px] font-extrabold text-[var(--text-tertiary)] uppercase tracking-[0.12em] leading-tight text-center mb-3.5 relative z-10">
        {label}
      </div>

      {years && years.length > 0 && (
        <div
          className="w-full flex flex-wrap gap-1.5 justify-center relative z-10 mt-auto pt-3 border-t border-[var(--border-color)] max-h-24 overflow-y-auto custom-scrollbar"
          title={`Years won: ${years.join(", ")}`}
        >
          {years.map((y, idx) => (
            <span
              key={`${y}-${idx}`}
              className="text-[9px] bg-[var(--bg-tertiary)]/80 text-[var(--text-muted)] px-2 py-0.5 rounded shadow-inner font-sans border border-[var(--border-color)] font-extrabold"
            >
              {y}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
