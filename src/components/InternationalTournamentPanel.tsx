import React, { useMemo, useState } from "react";
import { CustomPlayer } from "../types";
import {
  simulateKnockoutRound,
  simulateGroupStage,
  simulateGroupMatchday,
  simulateQualifierMatchday,
  simulateQualifierPlayoff,
  TACTIC_MODIFIERS,
  TacticStyle,
  TournamentState,
  TournamentTeam,
  MatchResult,
  PlayerMatchContext,
} from "../engine/TournamentEngine";
import {
  Trophy,
  Swords,
  Shield,
  Globe,
  Award,
  Sparkles,
  ChevronRight,
  Layers,
  LayoutGrid,
  CheckCircle2,
  Zap,
  Target,
  Activity,
  Flame,
  Clock,
  AlertCircle,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { getNationFlagUrl } from "../utils/logos";
import { CompetitionLogo } from "./CompetitionLogo";
import { TournamentBracketView, UniversalBracketMatch } from "./TournamentBracketView";

interface InternationalTournamentPanelProps {
  player: CustomPlayer;
  state?: any;
  tournamentData: TournamentState;
  onComplete: (updatedTournament: TournamentState) => void;
  onProgress?: (updatedTournament: TournamentState) => void;
}

interface TournamentDesignConfig {
  officialTitle: string;
  subtitle: string;
  tagline: string;
  headerBg: string;
  accentText: string;
  badgeBg: string;
  borderColor: string;
  confederation: string;
}

const TOURNAMENT_DESIGNS: Record<string, TournamentDesignConfig> = {
  "FIFA World Cup": {
    officialTitle: "FIFA WORLD CUP™",
    subtitle: "THE PINNACLE OF GLOBAL FOOTBALL",
    tagline: "Celebrating World Glory",
    headerBg: "bg-gradient-to-r from-emerald-950 via-slate-900 to-amber-950",
    accentText: "text-amber-400",
    badgeBg: "bg-amber-500/20 text-amber-300 border-amber-500/40",
    borderColor: "border-amber-500/30",
    confederation: "FIFA WORLDWIDE",
  },
  "World Cup": {
    officialTitle: "FIFA WORLD CUP™",
    subtitle: "THE PINNACLE OF GLOBAL FOOTBALL",
    tagline: "Celebrating World Glory",
    headerBg: "bg-gradient-to-r from-emerald-950 via-slate-900 to-amber-950",
    accentText: "text-amber-400",
    badgeBg: "bg-amber-500/20 text-amber-300 border-amber-500/40",
    borderColor: "border-amber-500/30",
    confederation: "FIFA WORLDWIDE",
  },
  "UEFA European Championship": {
    officialTitle: "UEFA EURO™ CHAMPIONSHIP",
    subtitle: "EUROPEAN FOOTBALL SUPREMACY",
    tagline: "United By Football",
    headerBg: "bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950",
    accentText: "text-cyan-400",
    badgeBg: "bg-cyan-500/20 text-cyan-300 border-cyan-500/40",
    borderColor: "border-cyan-500/30",
    confederation: "UEFA EUROPE",
  },
  "European Championship": {
    officialTitle: "UEFA EURO™ CHAMPIONSHIP",
    subtitle: "EUROPEAN FOOTBALL SUPREMACY",
    tagline: "United By Football",
    headerBg: "bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950",
    accentText: "text-cyan-400",
    badgeBg: "bg-cyan-500/20 text-cyan-300 border-cyan-500/40",
    borderColor: "border-cyan-500/30",
    confederation: "UEFA EUROPE",
  },
  "Copa América": {
    officialTitle: "CONMEBOL COPA AMÉRICA™",
    subtitle: "VIBRANZA Y PASIÓN SUDAMERICANA",
    tagline: "Rocking South America",
    headerBg: "bg-gradient-to-r from-sky-950 via-slate-900 to-rose-950",
    accentText: "text-sky-400",
    badgeBg: "bg-sky-500/20 text-sky-300 border-sky-500/40",
    borderColor: "border-sky-500/30",
    confederation: "CONMEBOL",
  },
  "South American Championship": {
    officialTitle: "SOUTH AMERICAN CHAMPIONSHIP",
    subtitle: "CAMPEONATO SUDAMERICANO DE FÚTBOL",
    tagline: "Historic CONMEBOL Glory",
    headerBg: "bg-gradient-to-r from-sky-950 via-slate-900 to-rose-950",
    accentText: "text-sky-400",
    badgeBg: "bg-sky-500/20 text-sky-300 border-sky-500/40",
    borderColor: "border-sky-500/30",
    confederation: "CONMEBOL",
  },
  "African Cup of Nations": {
    officialTitle: "CAF AFRICA CUP OF NATIONS™",
    subtitle: "THE PRIDE OF AFRICAN FOOTBALL",
    tagline: "TotalEnergies AFCON",
    headerBg: "bg-gradient-to-r from-emerald-950 via-slate-900 to-yellow-950",
    accentText: "text-emerald-400",
    badgeBg: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40",
    borderColor: "border-emerald-500/30",
    confederation: "CAF AFRICA",
  },
  "AFC Asian Cup": {
    officialTitle: "AFC ASIAN CUP™",
    subtitle: "ASIA'S GREATEST FOOTBALL STAGE",
    tagline: "Hayya Asia",
    headerBg: "bg-gradient-to-r from-red-950 via-slate-900 to-amber-950",
    accentText: "text-amber-400",
    badgeBg: "bg-amber-500/20 text-amber-300 border-amber-500/40",
    borderColor: "border-amber-500/30",
    confederation: "AFC ASIA",
  },
  "CONCACAF Gold Cup": {
    officialTitle: "CONCACAF GOLD CUP™",
    subtitle: "NORTH & CENTRAL AMERICAN CHAMPIONSHIP",
    tagline: "Battle for North America",
    headerBg: "bg-gradient-to-r from-amber-950 via-slate-900 to-yellow-950",
    accentText: "text-yellow-400",
    badgeBg: "bg-yellow-500/20 text-yellow-300 border-yellow-500/40",
    borderColor: "border-yellow-500/30",
    confederation: "CONCACAF",
  },
  "CONCACAF Championship": {
    officialTitle: "CONCACAF CHAMPIONSHIP",
    subtitle: "NORTH & CENTRAL AMERICAN FINALS",
    tagline: "Regional Title",
    headerBg: "bg-gradient-to-r from-amber-950 via-slate-900 to-yellow-950",
    accentText: "text-yellow-400",
    badgeBg: "bg-yellow-500/20 text-yellow-300 border-yellow-500/40",
    borderColor: "border-yellow-500/30",
    confederation: "CONCACAF",
  },
  "Continental Cup": {
    officialTitle: "INTERNATIONAL CONTINENTAL CUP",
    subtitle: "REGIONAL CHAMPIONSHIP QUEST",
    tagline: "Continental Excellence",
    headerBg: "bg-gradient-to-r from-indigo-950 via-slate-900 to-purple-950",
    accentText: "text-purple-400",
    badgeBg: "bg-purple-500/20 text-purple-300 border-purple-500/40",
    borderColor: "border-purple-500/30",
    confederation: "INTERNATIONAL",
  },
};

const FlagImg: React.FC<{ nation: string; className?: string }> = ({ nation, className = "w-5 h-3.5" }) => {
  const [failed, setFailed] = useState(false);
  if (failed) {
    const initials = (nation || "?")
      .split(/\s+/)
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
    return (
      <span
        className={`${className} inline-flex items-center justify-center rounded-[2px] bg-slate-700 text-[8px] font-black text-slate-200 border border-slate-600 shrink-0`}
        title={nation}
      >
        {initials}
      </span>
    );
  }
  return (
    <img
      src={getNationFlagUrl(nation)}
      alt={nation}
      onError={() => setFailed(true)}
      className={`${className} object-cover rounded-[2px] border border-white/15 shrink-0`}
    />
  );
};

const sortTableCopy = (teams: TournamentTeam[]): TournamentTeam[] =>
  [...teams].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.gd !== a.gd) return b.gd - a.gd;
    if (b.gf !== a.gf) return b.gf - a.gf;
    return (b.won ?? 0) - (a.won ?? 0);
  });

const TACTIC_KEYS: TacticStyle[] = ["BALANCED", "ATTACKING", "HIGH_PRESS", "COUNTER", "LOW_BLOCK"];

const STAGE_LABELS: Record<string, string> = {
  QUALIFIERS: "Qualifiers",
  GROUP: "Groups",
  R32: "R32",
  R16: "R16",
  QF: "QF",
  SF: "SF",
  F: "Final",
  FINISHED: "Done",
};

export const InternationalTournamentPanel: React.FC<InternationalTournamentPanelProps> = ({
  player,
  state,
  tournamentData,
  onComplete,
  onProgress,
}) => {
  const [tournament, setTournament] = useState<TournamentState>(tournamentData);
  const [isSimulating, setIsSimulating] = useState(false);
  const [selectedTactic, setSelectedTactic] = useState<TacticStyle>(
    tournamentData.selectedTactic || "BALANCED"
  );
  const [viewTab, setViewTab] = useState<"qualifiers" | "groups" | "bracket" | "log">(
    tournamentData.currentStage === "QUALIFIERS"
      ? "qualifiers"
      : tournamentData.currentStage === "GROUP"
      ? "groups"
      : "bracket"
  );
  const [groupDisplayMode, setGroupDisplayMode] = useState<"single" | "all">("single");

  const playerGroupKey = useMemo(() => {
    if (tournament.playerGroupName && tournament.groups[tournament.playerGroupName]) {
      return tournament.playerGroupName;
    }
    return (
      Object.keys(tournament.groups).find((k) =>
        tournament.groups[k].some((t) => t.isPlayerTeam || t.name === tournament.playerNation)
      ) || "A"
    );
  }, [tournament]);

  const [selectedGroup, setSelectedGroup] = useState<string>(playerGroupKey);
  const design = TOURNAMENT_DESIGNS[tournament.type] || TOURNAMENT_DESIGNS["Continental Cup"];
  const groupKeys = Object.keys(tournament.groups);
  const hasQualifiers = Boolean(tournament.qualifierGroup && tournament.qualifierGroup.length > 0);
  const hasR32 = groupKeys.length === 12 || Boolean(tournament.knockoutBrackets["R32"]);
  const hasR16 = groupKeys.length >= 6 || Boolean(tournament.knockoutBrackets["R16"]);

  const stageSequence = useMemo(() => {
    const seq: string[] = [];
    if (hasQualifiers) seq.push("QUALIFIERS");
    seq.push("GROUP");
    if (hasR32) seq.push("R32");
    if (hasR16) seq.push("R16");
    seq.push("QF", "SF", "F");
    return seq;
  }, [hasQualifiers, hasR32, hasR16]);

  const currentStageIdx =
    tournament.currentStage === "FINISHED"
      ? stageSequence.length
      : stageSequence.indexOf(tournament.currentStage);

  const playerContext: PlayerMatchContext = useMemo(
    () => ({
      tactic: selectedTactic,
      form: typeof state?.form === "number" ? Math.max(0.75, Math.min(1.25, state.form / 75)) : 1.0,
      stamina: typeof state?.fitness === "number" ? state.fitness : 92,
      clutch: player.hiddenAttributes?.clutchFactor ?? 55,
      attributes: player.attributes as Record<string, number> | undefined,
    }),
    [selectedTactic, state?.form, state?.fitness, player.hiddenAttributes?.clutchFactor, player.attributes]
  );

  const applyTournamentUpdate = (nextState: TournamentState, autoSwitchTab = true) => {
    setTournament(nextState);
    if (onProgress) onProgress(nextState);
    if (autoSwitchTab) {
      if (nextState.currentStage === "GROUP" && tournament.currentStage === "QUALIFIERS") {
        setViewTab("groups");
        setSelectedGroup(nextState.playerGroupName || playerGroupKey);
      } else if (
        ["R32", "R16", "QF", "SF", "F"].includes(nextState.currentStage) &&
        tournament.currentStage === "GROUP"
      ) {
        setViewTab("bracket");
      }
    }
  };

  const runAction = (fn: () => TournamentState, delayMs = 260) => {
    if (isSimulating) return;
    setIsSimulating(true);
    setTimeout(() => {
      const next = fn();
      applyTournamentUpdate(next);
      setIsSimulating(false);
    }, delayMs);
  };

  const handlePlayQualifierMatchday = () =>
    runAction(() =>
      simulateQualifierMatchday(
        { ...tournament, selectedTactic },
        player.ovr || 80,
        player.position || "ST",
        player.name || "You",
        playerContext
      )
    );

  const handlePlayQualifierPlayoff = () =>
    runAction(() =>
      simulateQualifierPlayoff(
        { ...tournament, selectedTactic },
        player.ovr || 80,
        player.position || "ST",
        player.name || "You",
        playerContext
      )
    );

  const handleQuickSimQualifiers = () =>
    runAction(() => {
      let curr: TournamentState = { ...tournament, selectedTactic };
      let guard = 0;
      while (curr.currentStage === "QUALIFIERS" && guard < 8) {
        if (curr.isPlayoffPending) {
          curr = simulateQualifierPlayoff(curr, player.ovr || 80, player.position || "ST", player.name || "You", playerContext);
        } else {
          curr = simulateQualifierMatchday(curr, player.ovr || 80, player.position || "ST", player.name || "You", playerContext);
        }
        guard++;
      }
      return curr;
    }, 320);

  const handlePlayGroupMatchday = () =>
    runAction(() =>
      simulateGroupMatchday(
        { ...tournament, selectedTactic },
        player.ovr || 80,
        player.position || "ST",
        player.name || "You",
        playerContext
      )
    );

  const handleQuickSimGroups = () =>
    runAction(() =>
      simulateGroupStage(
        { ...tournament, selectedTactic },
        player.ovr || 80,
        player.position || "ST",
        player.name || "You",
        playerContext
      )
    , 320);

  const handlePlayKnockoutRound = () =>
    runAction(() =>
      simulateKnockoutRound(
        { ...tournament, selectedTactic },
        player.ovr || 80,
        player.position || "ST",
        player.name || "You",
        playerContext
      )
    );

  const avgRating =
    tournament.playerStats.ratings.length > 0
      ? (
          tournament.playerStats.ratings.reduce((a, b) => a + b, 0) /
          tournament.playerStats.ratings.length
        ).toFixed(2)
      : "—";

  const qualMdsPlayed = tournament.qualifierMatchesPlayed || 0;
  const qualTotalMds = tournament.qualifierTotalMatchdays || 3;
  const groupMaxMds = Math.max(1, (tournament.groups[playerGroupKey]?.length || 4) - 1);
  const groupMdsPlayed = tournament.groupMatchesPlayed || 0;

  const renderFixtureRow = (m: MatchResult, idx: number, highlightNation: string) => {
    const involvesPlayer =
      m.home.isPlayerTeam ||
      m.away.isPlayerTeam ||
      m.home.name === highlightNation ||
      m.away.name === highlightNation;
    return (
      <div
        key={`${m.home.name}-${m.away.name}-${idx}`}
        className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg border text-xs ${
          involvesPlayer
            ? "bg-emerald-500/10 border-emerald-500/35 text-white"
            : "bg-slate-900/50 border-white/5 text-slate-300"
        }`}
      >
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <FlagImg nation={m.home.name} className="w-4 h-3" />
          <span className={`truncate font-semibold ${m.home.isPlayerTeam ? "text-emerald-300" : ""}`}>
            {m.home.name}
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0 font-mono font-black tabular-nums px-2 py-0.5 rounded bg-slate-950/70 border border-white/10">
          <span>{m.homeScore}</span>
          <span className="text-slate-500">-</span>
          <span>{m.awayScore}</span>
          {m.homePens !== undefined && m.awayPens !== undefined && (
            <span className="text-[10px] text-amber-400 font-bold ml-1">
              ({m.homePens}-{m.awayPens}p)
            </span>
          )}
        </div>
        <div className="flex items-center justify-end gap-2 min-w-0 flex-1">
          <span className={`truncate font-semibold text-right ${m.away.isPlayerTeam ? "text-emerald-300" : ""}`}>
            {m.away.name}
          </span>
          <FlagImg nation={m.away.name} className="w-4 h-3" />
        </div>
      </div>
    );
  };

  const renderStandingsTable = (
    teams: TournamentTeam[],
    title: string,
    opts?: { autoSpots?: number; playoffSpot?: number; highlightHeader?: boolean; compact?: boolean }
  ) => {
    const sorted = sortTableCopy(teams);
    const autoSpots = opts?.autoSpots ?? 2;
    const playoffSpot = opts?.playoffSpot;
    return (
      <div
        className={`rounded-xl border overflow-hidden ${
          opts?.highlightHeader
            ? `${design.borderColor} bg-slate-900/80 shadow-lg`
            : "border-white/10 bg-slate-900/60"
        }`}
      >
        <div
          className={`px-3.5 py-2 flex items-center justify-between border-b border-white/10 ${
            opts?.highlightHeader ? "bg-white/5" : "bg-slate-950/50"
          }`}
        >
          <span className="text-xs font-black uppercase tracking-wider text-slate-200 flex items-center gap-2">
            {title}
            {opts?.highlightHeader && (
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Your Nation
              </span>
            )}
          </span>
          {!opts?.compact && (
            <div className="flex items-center gap-3 text-[10px] font-bold text-slate-400">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" /> Qualify
              </span>
              {playoffSpot && (
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" /> Play-off
                </span>
              )}
            </div>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-[10px] font-bold uppercase text-slate-400 border-b border-white/5">
                <th className="py-2 pl-3 text-left w-7">#</th>
                <th className="py-2 px-2 text-left">Nation</th>
                <th className="py-2 px-1.5 text-center w-8">MP</th>
                <th className="py-2 px-1.5 text-center w-7">W</th>
                <th className="py-2 px-1.5 text-center w-7">D</th>
                <th className="py-2 px-1.5 text-center w-7">L</th>
                {!opts?.compact && (
                  <>
                    <th className="py-2 px-1.5 text-center w-8">GF</th>
                    <th className="py-2 px-1.5 text-center w-8">GA</th>
                  </>
                )}
                <th className="py-2 px-1.5 text-center w-9">GD</th>
                <th className="py-2 pr-3 pl-1.5 text-center w-10 text-white">PTS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {sorted.map((team, i) => {
                const rank = i + 1;
                const isAuto = rank <= autoSpots;
                const isPlayoff = Boolean(playoffSpot && rank === playoffSpot);
                const isPlayer = Boolean(team.isPlayerTeam || team.name === tournament.playerNation);
                const mp = team.played ?? (team.won ?? 0) + (team.drawn ?? 0) + (team.lost ?? 0);
                return (
                  <tr
                    key={`${title}-${team.name}`}
                    className={`transition-colors ${
                      isPlayer ? "bg-emerald-500/15 font-bold" : "hover:bg-white/[0.03]"
                    }`}
                  >
                    <td className="py-2 pl-3 tabular-nums font-black">
                      <span
                        className={`inline-flex w-4 h-4 items-center justify-center rounded text-[10px] ${
                          isAuto
                            ? "bg-emerald-500/20 text-emerald-300"
                            : isPlayoff
                            ? "bg-amber-500/20 text-amber-300"
                            : "text-slate-500"
                        }`}
                      >
                        {rank}
                      </span>
                    </td>
                    <td className="py-2 px-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <FlagImg nation={team.name} className="w-5 h-3.5" />
                        <span className={`truncate ${isPlayer ? "text-emerald-200 font-black" : "text-slate-100"}`}>
                          {team.name}
                        </span>
                        <span className="text-[10px] font-mono text-slate-500 ml-auto shrink-0 hidden sm:inline">
                          {team.ovr}
                        </span>
                      </div>
                    </td>
                    <td className="py-2 px-1.5 text-center tabular-nums text-slate-300">{mp}</td>
                    <td className="py-2 px-1.5 text-center tabular-nums text-slate-300">{team.won ?? 0}</td>
                    <td className="py-2 px-1.5 text-center tabular-nums text-slate-400">{team.drawn ?? 0}</td>
                    <td className="py-2 px-1.5 text-center tabular-nums text-slate-400">{team.lost ?? 0}</td>
                    {!opts?.compact && (
                      <>
                        <td className="py-2 px-1.5 text-center tabular-nums text-slate-400">{team.gf}</td>
                        <td className="py-2 px-1.5 text-center tabular-nums text-slate-400">{team.ga}</td>
                      </>
                    )}
                    <td
                      className={`py-2 px-1.5 text-center tabular-nums font-bold ${
                        team.gd > 0 ? "text-emerald-400" : team.gd < 0 ? "text-rose-400" : "text-slate-400"
                      }`}
                    >
                      {team.gd > 0 ? `+${team.gd}` : team.gd}
                    </td>
                    <td className="py-2 pr-3 pl-1.5 text-center tabular-nums font-black text-white">
                      {team.points}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderTacticSelector = () => {
    if (tournament.currentStage === "FINISHED" || tournament.isPlayerEliminated) return null;
    return (
      <div className="bg-slate-900/70 border border-white/10 rounded-xl p-3">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-200">
            <Target className="w-3.5 h-3.5 text-cyan-400" />
            Matchday Gameplan
          </div>
          <span className="text-[11px] text-slate-400">
            {TACTIC_MODIFIERS[selectedTactic].shortDesc}
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
          {TACTIC_KEYS.map((key) => {
            const active = selectedTactic === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedTactic(key)}
                className={`px-2.5 py-2 rounded-lg text-[11px] font-bold transition-all border cursor-pointer ${
                  active
                    ? "bg-cyan-500/20 border-cyan-400/60 text-cyan-200 shadow-sm"
                    : "bg-slate-950/60 border-white/10 text-slate-400 hover:text-slate-200 hover:border-white/25"
                }`}
              >
                {TACTIC_MODIFIERS[key].label}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const activeStageBracketRounds = ["R32", "R16", "QF", "SF", "F"].filter(
    (r) => tournament.knockoutBrackets[r] && tournament.knockoutBrackets[r].length > 0
  );

  const bracketViewData = useMemo<Record<string, UniversalBracketMatch[]>>(() => {
    const mapped: Record<string, UniversalBracketMatch[]> = {};
    for (const [roundKey, matches] of Object.entries(tournament.knockoutBrackets || {})) {
      if (!Array.isArray(matches)) continue;
      mapped[roundKey] = matches.map((m) => {
        const homeName = typeof m.home === "string" ? m.home : m.home?.name || "TBD";
        const awayName = typeof m.away === "string" ? m.away : m.away?.name || "TBD";
        const hasPens = m.homePens != null && m.awayPens != null;
        const winnerName =
          m.homeScore > m.awayScore
            ? homeName
            : m.awayScore > m.homeScore
              ? awayName
              : hasPens
                ? m.homePens! > m.awayPens!
                  ? homeName
                  : awayName
                : undefined;
        const isPlayerMatch = Boolean(
          (typeof m.home === "object" && m.home?.isPlayerTeam) ||
            (typeof m.away === "object" && m.away?.isPlayerTeam) ||
            homeName === tournament.playerNation ||
            awayName === tournament.playerNation
        );
        return {
          home: homeName,
          away: awayName,
          homeScore: m.homeScore,
          awayScore: m.awayScore,
          homePens: m.homePens,
          awayPens: m.awayPens,
          decidedBy: hasPens ? "PENS" : undefined,
          winner: winnerName,
          isPlayerMatch,
        };
      });
    }
    return mapped;
  }, [tournament.knockoutBrackets, tournament.playerNation]);

  const playerWonTournament = tournament.winner === tournament.playerNation;
  const failedQualifiers = tournament.didQualify === false;

  return (
    <div className="w-full max-w-6xl mx-auto rounded-2xl overflow-hidden border border-white/10 bg-slate-950 text-white shadow-2xl">
      {/* Header Banner */}
      <div className={`${design.headerBg} px-5 sm:px-7 py-5 border-b ${design.borderColor}`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-12 h-12 rounded-xl bg-black/30 border border-white/15 flex items-center justify-center shrink-0">
              <CompetitionLogo competitionName={tournament.type} year={tournament.year} className="w-8 h-8" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-0.5">
                <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded border ${design.badgeBg}`}>
                  {design.confederation} · {tournament.year}
                </span>
                <span className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
                  <FlagImg nation={tournament.playerNation} className="w-4 h-3" />
                  {tournament.playerNation}
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight truncate">
                {tournament.currentStage === "QUALIFIERS" && tournament.qualifierName
                  ? tournament.qualifierName
                  : design.officialTitle}
              </h2>
              <p className="text-xs text-slate-300/80 truncate">{design.subtitle}</p>
            </div>
          </div>

          {/* Player Campaign Stats Bar */}
          <div className="flex items-center gap-3 sm:gap-4 bg-black/35 border border-white/10 rounded-xl px-4 py-2.5">
            <div className="text-center">
              <div className="text-[10px] font-bold uppercase text-slate-400">Apps</div>
              <div className="text-sm font-black tabular-nums">{tournament.playerStats.matches}</div>
            </div>
            <div className="w-px h-6 bg-white/10" />
            <div className="text-center">
              <div className="text-[10px] font-bold uppercase text-slate-400">Goals</div>
              <div className="text-sm font-black tabular-nums text-emerald-400">{tournament.playerStats.goals}</div>
            </div>
            <div className="w-px h-6 bg-white/10" />
            <div className="text-center">
              <div className="text-[10px] font-bold uppercase text-slate-400">Ast</div>
              <div className="text-sm font-black tabular-nums text-sky-400">{tournament.playerStats.assists}</div>
            </div>
            <div className="w-px h-6 bg-white/10" />
            <div className="text-center">
              <div className="text-[10px] font-bold uppercase text-slate-400">CS</div>
              <div className="text-sm font-black tabular-nums text-amber-300">
                {tournament.playerStats.cleanSheets || 0}
              </div>
            </div>
            <div className="w-px h-6 bg-white/10" />
            <div className="text-center">
              <div className="text-[10px] font-bold uppercase text-slate-400">Avg</div>
              <div className="text-sm font-black tabular-nums text-white">{avgRating}</div>
            </div>
          </div>
        </div>

        {/* Stage Progress Stepper */}
        <div className="mt-4 flex items-center gap-1.5 overflow-x-auto pb-1">
          {stageSequence.map((stage, idx) => {
            const isPast = idx < currentStageIdx;
            const isCurrent = tournament.currentStage === stage;
            return (
              <React.Fragment key={stage}>
                <div
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-black uppercase tracking-wider shrink-0 border transition-colors ${
                    isCurrent
                      ? "bg-white text-slate-950 border-white"
                      : isPast
                      ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/35"
                      : "bg-black/25 text-slate-400 border-white/10"
                  }`}
                >
                  {isPast ? <CheckCircle2 className="w-3 h-3" /> : null}
                  {STAGE_LABELS[stage] || stage}
                </div>
                {idx < stageSequence.length - 1 && (
                  <ChevronRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Main Content Body */}
      <div className="p-4 sm:p-6 space-y-4">
        {/* Outcome Banner when Finished */}
        {tournament.currentStage === "FINISHED" && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className={`rounded-xl p-5 border flex flex-wrap items-center justify-between gap-4 ${
              playerWonTournament
                ? "bg-gradient-to-r from-amber-500/20 via-emerald-500/15 to-amber-500/20 border-amber-400/50"
                : failedQualifiers
                ? "bg-rose-500/10 border-rose-500/35"
                : "bg-slate-900 border-white/15"
            }`}
          >
            <div className="flex items-center gap-3.5">
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                  playerWonTournament
                    ? "bg-amber-400 text-slate-950"
                    : failedQualifiers
                    ? "bg-rose-500/20 text-rose-300"
                    : "bg-slate-800 text-slate-200"
                }`}
              >
                {playerWonTournament ? <Trophy className="w-6 h-6" /> : failedQualifiers ? <AlertCircle className="w-6 h-6" /> : <Award className="w-6 h-6" />}
              </div>
              <div>
                <div className="text-lg font-black">
                  {playerWonTournament
                    ? `${tournament.playerNation} are ${tournament.type} Champions!`
                    : failedQualifiers
                    ? `Failed to Qualify for ${tournament.year} ${tournament.type}`
                    : `${tournament.winner || "Tournament"} lifted the ${tournament.type}`}
                </div>
                <div className="text-xs text-slate-300 flex flex-wrap items-center gap-3 mt-1">
                  {tournament.goldenBootWinner && (
                    <span>
                      Golden Boot: <strong className="text-amber-300">{tournament.goldenBootWinner.name}</strong> ({tournament.goldenBootWinner.goals}G)
                    </span>
                  )}
                  {tournament.bestPlayer && (
                    <span>
                      Player of the Tournament:{" "}
                      <strong className="text-cyan-300">{tournament.bestPlayer.name}</strong> ({tournament.bestPlayer.avgRating})
                    </span>
                  )}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onComplete(tournament)}
              className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm flex items-center gap-2 transition-colors cursor-pointer"
            >
              Continue Season Review <ChevronRight className="w-4 h-4" />
            </button>
          </motion.div>
        )}

        {/* Active Stage Action Bar & Tactics */}
        {tournament.currentStage !== "FINISHED" && (
          <div className="space-y-3">
            {renderTacticSelector()}

            <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/90 border border-white/10 rounded-xl px-4 py-3">
              <div className="flex items-center gap-2.5">
                {tournament.currentStage === "QUALIFIERS" ? (
                  <Globe className="w-5 h-5 text-cyan-400" />
                ) : tournament.currentStage === "GROUP" ? (
                  <Layers className="w-5 h-5 text-emerald-400" />
                ) : (
                  <Swords className="w-5 h-5 text-amber-400" />
                )}
                <div>
                  <div className="text-sm font-black">
                    {tournament.currentStage === "QUALIFIERS"
                      ? tournament.isPlayoffPending
                        ? "Qualification Play-off Decider"
                        : `Qualifiers · Matchday ${Math.min(qualMdsPlayed + 1, qualTotalMds)} of ${qualTotalMds}`
                      : tournament.currentStage === "GROUP"
                      ? `Group Stage · Matchday ${Math.min(groupMdsPlayed + 1, groupMaxMds)} of ${groupMaxMds}`
                      : `Knockout Stage · ${
                          tournament.currentStage === "F"
                            ? "Grand Final"
                            : tournament.currentStage === "SF"
                            ? "Semi-Finals"
                            : tournament.currentStage === "QF"
                            ? "Quarter-Finals"
                            : tournament.currentStage
                        }`}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {tournament.currentStage === "QUALIFIERS"
                      ? tournament.isPlayoffPending
                        ? `Winner vs ${tournament.playoffOpponent?.name} advances to the finals`
                        : "Top 2 qualify automatically · 3rd enters a single-match play-off"
                      : tournament.currentStage === "GROUP"
                      ? "Your attributes, form, and gameplan shape every matchday result"
                      : tournament.isPlayerEliminated
                      ? `${tournament.playerNation} eliminated · simulate remaining ties to finish`
                      : "Single-elimination knockout · level scores go to penalties"}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {tournament.currentStage === "QUALIFIERS" && !tournament.isPlayoffPending && (
                  <>
                    <button
                      type="button"
                      disabled={isSimulating}
                      onClick={handlePlayQualifierMatchday}
                      className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-60 text-slate-950 font-black text-xs sm:text-sm flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Flame className="w-4 h-4" />
                      {isSimulating ? "Playing..." : `Play MD ${Math.min(qualMdsPlayed + 1, qualTotalMds)}`}
                    </button>
                    <button
                      type="button"
                      disabled={isSimulating}
                      onClick={handleQuickSimQualifiers}
                      className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Zap className="w-3.5 h-3.5 text-amber-300" />
                      Quick Sim Qualifiers
                    </button>
                  </>
                )}

                {tournament.currentStage === "QUALIFIERS" && tournament.isPlayoffPending && (
                  <button
                    type="button"
                    disabled={isSimulating}
                    onClick={handlePlayQualifierPlayoff}
                    className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-slate-950 font-black text-sm flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <Swords className="w-4 h-4" />
                    {isSimulating ? "Playing Play-off..." : `Play Play-off vs ${tournament.playoffOpponent?.name}`}
                  </button>
                )}

                {tournament.currentStage === "GROUP" && (
                  <>
                    <button
                      type="button"
                      disabled={isSimulating}
                      onClick={handlePlayGroupMatchday}
                      className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-slate-950 font-black text-xs sm:text-sm flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Flame className="w-4 h-4" />
                      {isSimulating ? "Playing..." : `Play Group MD ${Math.min(groupMdsPlayed + 1, groupMaxMds)}`}
                    </button>
                    <button
                      type="button"
                      disabled={isSimulating}
                      onClick={handleQuickSimGroups}
                      className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Zap className="w-3.5 h-3.5 text-amber-300" />
                      Quick Sim Groups
                    </button>
                  </>
                )}

                {["R32", "R16", "QF", "SF", "F"].includes(tournament.currentStage) && (
                  <button
                    type="button"
                    disabled={isSimulating}
                    onClick={handlePlayKnockoutRound}
                    className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-slate-950 font-black text-sm flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <Trophy className="w-4 h-4" />
                    {isSimulating
                      ? "Playing Round..."
                      : tournament.currentStage === "F"
                      ? "Play the Final"
                      : `Play ${STAGE_LABELS[tournament.currentStage]}`}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
          <div className="flex items-center gap-1.5">
            {hasQualifiers && (
              <button
                type="button"
                onClick={() => setViewTab("qualifiers")}
                className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider transition-colors cursor-pointer ${
                  viewTab === "qualifiers"
                    ? "bg-white text-slate-950"
                    : "text-slate-400 hover:text-white hover:bg-white/10"
                }`}
              >
                Qualifiers
              </button>
            )}
            <button
              type="button"
              onClick={() => setViewTab("groups")}
              className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider transition-colors cursor-pointer ${
                viewTab === "groups"
                  ? "bg-white text-slate-950"
                  : "text-slate-400 hover:text-white hover:bg-white/10"
              }`}
            >
              Group Stage
            </button>
            <button
              type="button"
              onClick={() => setViewTab("bracket")}
              className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider transition-colors cursor-pointer ${
                viewTab === "bracket"
                  ? "bg-white text-slate-950"
                  : "text-slate-400 hover:text-white hover:bg-white/10"
              }`}
            >
              Knockouts
            </button>
            <button
              type="button"
              onClick={() => setViewTab("log")}
              className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider transition-colors cursor-pointer ${
                viewTab === "log"
                  ? "bg-white text-slate-950"
                  : "text-slate-400 hover:text-white hover:bg-white/10"
              }`}
            >
              Campaign Log ({tournament.matchLog?.length || 0})
            </button>
          </div>

          {viewTab === "groups" && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setGroupDisplayMode(groupDisplayMode === "single" ? "all" : "single")}
                className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-bold text-slate-300 flex items-center gap-1.5 cursor-pointer"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                {groupDisplayMode === "single" ? "Show All Groups" : "Single Group"}
              </button>
            </div>
          )}
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {viewTab === "qualifiers" && hasQualifiers && tournament.qualifierGroup && (
            <motion.div
              key="qualifiers"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-4"
            >
              <div className="lg:col-span-7 space-y-3">
                {renderStandingsTable(
                  tournament.qualifierGroup,
                  tournament.qualifierName || "Qualification Group",
                  {
                    autoSpots: tournament.qualifierTargetSpots || 2,
                    playoffSpot: (tournament.qualifierTargetSpots || 2) + 1,
                    highlightHeader: true,
                  }
                )}
                {tournament.playoffMatch && (
                  <div className="rounded-xl border border-amber-400/40 bg-amber-500/10 p-3 space-y-2">
                    <div className="text-[11px] font-black uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                      <Swords className="w-3.5 h-3.5" /> Qualification Play-off Result
                    </div>
                    {renderFixtureRow(tournament.playoffMatch, 0, tournament.playerNation)}
                  </div>
                )}
              </div>
              <div className="lg:col-span-5 space-y-2">
                <div className="text-xs font-black uppercase tracking-wider text-slate-300 px-1 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-cyan-400" /> Qualifier Results
                </div>
                {(tournament.qualifierFixtures || []).length === 0 ? (
                  <div className="rounded-xl border border-dashed border-white/15 bg-slate-900/40 p-6 text-center text-xs text-slate-400">
                    Pick your gameplan and play Matchday 1 to kick off qualification.
                  </div>
                ) : (
                  <div className="space-y-1.5 max-h-[340px] overflow-y-auto pr-1">
                    {(tournament.qualifierFixtures || []).map((m, idx) =>
                      renderFixtureRow(m, idx, tournament.playerNation)
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {viewTab === "groups" && (
            <motion.div
              key="groups"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="space-y-3"
            >
              {groupDisplayMode === "single" ? (
                <>
                  <div className="flex flex-wrap gap-1.5">
                    {groupKeys.map((gKey) => {
                      const active = selectedGroup === gKey;
                      const isPlayerGroup = gKey === playerGroupKey;
                      return (
                        <button
                          key={gKey}
                          type="button"
                          onClick={() => setSelectedGroup(gKey)}
                          className={`px-3 py-1 rounded-lg text-xs font-black border transition-colors cursor-pointer ${
                            active
                              ? "bg-emerald-500 text-slate-950 border-emerald-400"
                              : isPlayerGroup
                              ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/40"
                              : "bg-slate-900 text-slate-400 border-white/10 hover:text-white"
                          }`}
                        >
                          Group {gKey}
                        </button>
                      );
                    })}
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                    <div className="lg:col-span-7">
                      {tournament.groups[selectedGroup] &&
                        renderStandingsTable(tournament.groups[selectedGroup], `Group ${selectedGroup}`, {
                          autoSpots: 2,
                          playoffSpot: groupKeys.length === 6 || groupKeys.length === 12 || groupKeys.length === 3 ? 3 : undefined,
                          highlightHeader: selectedGroup === playerGroupKey,
                        })}
                    </div>
                    <div className="lg:col-span-5 space-y-2">
                      <div className="text-xs font-black uppercase tracking-wider text-slate-300 px-1 flex items-center gap-1.5">
                        <Activity className="w-3.5 h-3.5 text-emerald-400" /> Group {selectedGroup} Matches
                      </div>
                      {(tournament.groupFixtures?.[selectedGroup] || []).length === 0 ? (
                        <div className="rounded-xl border border-dashed border-white/15 bg-slate-900/40 p-6 text-center text-xs text-slate-400">
                          No group fixtures played yet.
                        </div>
                      ) : (
                        <div className="space-y-1.5 max-h-[300px] overflow-y-auto pr-1">
                          {(tournament.groupFixtures?.[selectedGroup] || []).map((m, idx) =>
                            renderFixtureRow(m, idx, tournament.playerNation)
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {groupKeys.map((gKey) => (
                    <div key={gKey}>
                      {renderStandingsTable(tournament.groups[gKey], `Group ${gKey}`, {
                        autoSpots: 2,
                        playoffSpot: groupKeys.length === 6 || groupKeys.length === 12 || groupKeys.length === 3 ? 3 : undefined,
                        highlightHeader: gKey === playerGroupKey,
                        compact: true,
                      })}
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {viewTab === "bracket" && (
            <motion.div
              key="bracket"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="space-y-4"
            >
              {activeStageBracketRounds.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/15 bg-slate-900/40 p-10 text-center">
                  <Shield className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                  <p className="text-sm font-bold text-slate-300">Knockout bracket not drawn yet</p>
                  <p className="text-xs text-slate-500 mt-1">
                    {tournament.currentStage === "QUALIFIERS"
                      ? "Complete qualifiers and the group stage to unlock the knockout bracket."
                      : "Complete the Group Stage matchdays to draw the knockout ties."}
                  </p>
                </div>
              ) : (
                <div className="rounded-xl border border-white/10 bg-slate-900/55 p-4">
                  <TournamentBracketView
                    brackets={bracketViewData}
                    variant="nation"
                    accent="gold"
                    userTeam={tournament.playerNation}
                    year={tournament.year}
                    finalTitle={`${design.officialTitle.replace(/™/g, "").trim()} Final`}
                    forceDark
                  />
                </div>
              )}
            </motion.div>
          )}

          {viewTab === "log" && (
            <motion.div
              key="log"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="space-y-2"
            >
              {(tournament.matchLog || []).length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/15 bg-slate-900/40 p-10 text-center text-xs text-slate-400">
                  Your international matchday performances will be logged here as you play each stage.
                </div>
              ) : (
                (tournament.matchLog || []).map((entry, idx) => (
                  <div
                    key={`${entry.stage}-${entry.matchday || idx}-${idx}`}
                    className={`rounded-xl border px-4 py-3 flex flex-wrap items-center justify-between gap-3 ${
                      entry.isWin
                        ? "bg-emerald-500/10 border-emerald-500/30"
                        : entry.isDraw
                        ? "bg-slate-900/70 border-white/10"
                        : "bg-rose-500/10 border-rose-500/30"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-wider text-slate-400">
                        <span>
                          {entry.stage}
                          {entry.matchday ? ` · MD ${entry.matchday}` : ""}
                        </span>
                        <span>•</span>
                        <span className="text-cyan-300">{TACTIC_MODIFIERS[entry.tactic]?.label || entry.tactic}</span>
                      </div>
                      <div className="text-sm font-black text-white mt-0.5 flex flex-wrap items-center gap-2">
                        <FlagImg nation={entry.homeName} className="w-4 h-3" />
                        <span>{entry.homeName}</span>
                        <span className="font-mono text-amber-300 px-1.5 py-0.5 rounded bg-black/40 text-xs">
                          {entry.score}
                          {entry.pens ? ` (${entry.pens})` : ""}
                        </span>
                        <span>{entry.awayName}</span>
                        <FlagImg nation={entry.awayName} className="w-4 h-3" />
                      </div>
                      <div className="text-xs text-slate-300 mt-0.5">{entry.summary}</div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        <div className="text-[10px] font-bold uppercase text-slate-400">Rating</div>
                        <div
                          className={`text-base font-black tabular-nums ${
                            entry.rating >= 8.0
                              ? "text-teal-300"
                              : entry.rating >= 7.0
                              ? "text-emerald-400"
                              : entry.rating >= 6.2
                              ? "text-amber-300"
                              : "text-rose-400"
                          }`}
                        >
                          {entry.rating.toFixed(1)}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom Footer Summary */}
        <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            {design.tagline} · Player OVR, attributes, form & tactics directly drive results
          </span>
          {tournament.currentStage === "FINISHED" && (
            <button
              type="button"
              onClick={() => onComplete(tournament)}
              className="text-emerald-400 hover:text-emerald-300 font-black flex items-center gap-1 cursor-pointer"
            >
              Exit to Season Review <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
