import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  Activity,
  Trophy,
  ChevronLeft,
  ChevronRight,
  Layers,
  Award,
  ListOrdered,
  Compass,
  TrendingUp,
  Lock,
} from "lucide-react";
import { SeasonStageData, isTopDivisionLeague, computeScaledLeagueStandings } from "../engine/SeasonStageEngine";
import {
  StageDecisionOption,
  getDefaultStageDecisions,
  getPositionRoleLabel,
  getStageDecisionsForPosition,
  getTacticalPositionGroup,
  normalizeStageDecisionsForPosition,
} from "../engine/StageTacticsEngine";
import { getHistoricalLeagueSpec } from "../utils/historicalCompetitions";
import { getLeagueBroadcastTheme } from "../utils/leagueBroadcastThemes";
import { CompetitionLogo } from "./CompetitionLogo";
import { TournamentBracketView } from "./TournamentBracketView";

export type { StageDecisionOption };

function renderEffectSegments(effectText: string) {
  const parts = effectText.split(/,\s*/).map((p) => p.trim()).filter(Boolean);
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 leading-snug tabular-nums">
      {parts.map((trimmed, idx) => {
        const isNegative =
          /^-\d+/.test(trimmed) ||
          /if benched/i.test(trimmed);
        const isPositive =
          /^\+\d+/.test(trimmed) ||
          /\+\s*starts/i.test(trimmed) ||
          /negates|reduced|boost|higher profile|wage/i.test(trimmed);
        const colorClass = isNegative
          ? "text-rose-600 dark:text-rose-400 font-semibold"
          : isPositive
          ? "text-emerald-700 dark:text-emerald-400 font-semibold"
          : "text-[var(--text-secondary)] font-medium";
        return (
          <span key={idx} className={`${colorClass} whitespace-nowrap`}>
            {trimmed}
          </span>
        );
      })}
    </div>
  );
}

interface LeagueTeamRow {
  name: string;
  rank: number;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  gd: number;
  points: number;
  isPlayerTeam?: boolean;
  status?: string;
}

const LeagueStandingsSideWidget = React.memo(function LeagueStandingsSideWidget({
  leagueDisplayName,
  year,
  rows,
  rankMovement,
  onOpenFullTable,
}: {
  leagueDisplayName: string;
  year: number;
  rows: LeagueTeamRow[];
  rankMovement: number;
  onOpenFullTable: () => void;
}) {
  const topRows = rows.slice(0, 8);
  const playerRow = rows.find((t) => t.isPlayerTeam);
  const playerOutsideTop8 = Boolean(playerRow && playerRow.rank > 8);

  return (
    <div className="paper-bg border border-[var(--border-color)] rounded-xl p-3 shadow-xs flex flex-col gap-2 [contain:layout_style]">
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border-color)] pb-2">
        <div className="flex items-center gap-2 min-w-0">
          <CompetitionLogo
            competitionName={leagueDisplayName}
            year={year}
            className="w-5 h-5 object-contain shrink-0"
          />
          <span className="font-sans text-xs font-bold text-[var(--text-primary)] truncate">
            {leagueDisplayName}
          </span>
          {playerRow && (
            <span className="font-mono text-[11px] font-bold text-blue-600 dark:text-blue-400 tabular-nums shrink-0">
              #{playerRow.rank}
              {rankMovement !== 0 && (
                <span className={rankMovement > 0 ? "text-emerald-600 dark:text-emerald-400 ml-1" : "text-rose-600 dark:text-rose-400 ml-1"}>
                  {rankMovement > 0 ? `▲${rankMovement}` : `▼${Math.abs(rankMovement)}`}
                </span>
              )}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={onOpenFullTable}
          className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-sans font-semibold whitespace-nowrap shrink-0 cursor-pointer"
        >
          Full Table →
        </button>
      </div>

      <div className="overflow-x-auto [contain:layout_style]">
        <table className="w-full text-left text-xs font-mono tabular-nums border-collapse">
          <thead>
            <tr className="text-[10px] font-sans font-semibold text-[var(--text-muted)] uppercase border-b border-[var(--border-color)]">
              <th className="py-1.5 px-1 text-center w-7">#</th>
              <th className="py-1.5 px-1">Club</th>
              <th className="py-1.5 px-1 text-center">P</th>
              <th className="py-1.5 px-1 text-center">GD</th>
              <th className="py-1.5 px-1 text-right">Pts</th>
            </tr>
          </thead>
          <tbody>
            {topRows.map((team, idx) => (
              <tr
                key={`${team.name}-${idx}`}
                className={`border-b border-[var(--border-color)]/40 last:border-b-0 ${
                  team.isPlayerTeam
                    ? "bg-blue-500/12 font-bold text-blue-700 dark:text-blue-300"
                    : team.rank <= 4
                    ? "text-[var(--text-primary)]"
                    : "text-[var(--text-muted)]"
                }`}
              >
                <td className="py-1.5 px-1 text-center font-bold">{team.rank}</td>
                <td className="py-1.5 px-1 font-sans font-medium truncate max-w-[140px]">
                  {team.name}
                  {team.isPlayerTeam && (
                    <span className="ml-1.5 text-[9px] font-bold text-blue-600 dark:text-blue-400">
                      · You
                    </span>
                  )}
                </td>
                <td className="py-1.5 px-1 text-center">{team.played}</td>
                <td className="py-1.5 px-1 text-center">{team.gd > 0 ? `+${team.gd}` : team.gd}</td>
                <td className="py-1.5 px-1 text-right font-bold">{team.points}</td>
              </tr>
            ))}
            {playerOutsideTop8 && playerRow && (
              <>
                <tr>
                  <td colSpan={5} className="py-0.5 text-center text-[10px] text-[var(--text-faint)] tracking-widest">
                    ···
                  </td>
                </tr>
                <tr className="bg-blue-500/12 font-bold text-blue-700 dark:text-blue-300 border-t border-blue-500/30">
                  <td className="py-1.5 px-1 text-center font-bold">{playerRow.rank}</td>
                  <td className="py-1.5 px-1 font-sans truncate max-w-[140px]">
                    {playerRow.name}
                    <span className="ml-1.5 text-[9px] font-bold text-blue-600 dark:text-blue-400">
                      · You
                    </span>
                  </td>
                  <td className="py-1.5 px-1 text-center">{playerRow.played}</td>
                  <td className="py-1.5 px-1 text-center">{playerRow.gd > 0 ? `+${playerRow.gd}` : playerRow.gd}</td>
                  <td className="py-1.5 px-1 text-right font-bold">{playerRow.points}</td>
                </tr>
              </>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
});

const FullLeagueStandingsTab = React.memo(function FullLeagueStandingsTab({
  leagueDisplayName,
  year,
  isTopDiv,
  rows,
  showFinalStatus,
}: {
  leagueDisplayName: string;
  year: number;
  isTopDiv: boolean;
  rows: LeagueTeamRow[];
  showFinalStatus: boolean;
}) {
  const leagueTheme = getLeagueBroadcastTheme(leagueDisplayName, year);

  return (
    <div className="flex-1 flex flex-col gap-3 [contain:layout_style]">
      <div
        className="border p-4 rounded-xl shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
        style={{ background: leagueTheme.headerGradient, borderColor: leagueTheme.borderColor }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-12 h-12 rounded-xl bg-black/30 p-2 flex items-center justify-center border border-white/15 shrink-0">
            <CompetitionLogo
              competitionName={leagueDisplayName}
              year={year}
              className="w-full h-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-lg sm:text-xl font-black font-display tracking-tight text-white uppercase truncate">
                {leagueTheme.leagueDisplay}
              </h3>
              <span className={`text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded border ${leagueTheme.badgeStyle}`}>
                {leagueTheme.eraLabel}
              </span>
            </div>
            <p className="text-xs font-mono" style={{ color: leagueTheme.headerSubtext }}>
              {year - 1}/{year} Season · {rows.length} Clubs · {leagueTheme.tagline}
            </p>
          </div>
        </div>
        {isTopDiv ? (
          <div className="text-xs font-sans font-semibold text-emerald-100 bg-black/30 px-3 py-1.5 rounded-lg border border-emerald-400/30 flex items-center gap-2 whitespace-nowrap">
            <Trophy className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
            <span>Top 4: Continental Qualification</span>
          </div>
        ) : (
          <div className="text-xs font-sans font-semibold text-blue-100 bg-black/30 px-3 py-1.5 rounded-lg border border-blue-400/30 flex items-center gap-2 whitespace-nowrap">
            <TrendingUp className="w-3.5 h-3.5 text-blue-300 shrink-0" />
            <span>Top 3: Promotion Push</span>
          </div>
        )}
      </div>

      <div
        className="overflow-x-auto border rounded-xl paper-bg shadow-sm table-paint-contain"
        style={{ borderColor: leagueTheme.borderColor }}
      >
        <table className="w-full text-left text-xs font-mono border-collapse">
          <thead>
            <tr
              className="border-b border-white/10 uppercase text-[10px] tracking-wider font-bold"
              style={{ background: leagueTheme.tableHeaderBg, color: leagueTheme.tableHeaderText }}
            >
              <th className="p-2 text-center">Pos</th>
              <th className="p-2">Club</th>
              <th className="p-2 text-center">Status</th>
              <th className="p-2 text-center">P</th>
              <th className="p-2 text-center">W</th>
              <th className="p-2 text-center">D</th>
              <th className="p-2 text-center">L</th>
              <th className="p-2 text-center">GD</th>
              <th className="p-2 text-center">Pts</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((team, idx) => (
              <tr
                key={`${team.name}-${idx}`}
                className={`border-b border-[var(--border-color)] last:border-b-0 ${
                  team.isPlayerTeam
                    ? "bg-blue-600/14 font-bold text-[var(--text-primary)]"
                    : team.rank <= 4
                    ? "bg-emerald-500/5"
                    : ""
                }`}
              >
                <td className="p-2 text-center font-bold">{team.rank}</td>
                <td className="p-2 font-bold">
                  <div className="flex items-center gap-2">
                    <span>{team.name}</span>
                    {team.isPlayerTeam && (
                      <span className="text-[9px] bg-blue-600 text-white px-1.5 py-0.5 rounded font-black">
                        YOU
                      </span>
                    )}
                  </div>
                </td>
                <td className="p-2 text-center">
                  {showFinalStatus && team.status === "CHAMPIONS" && (
                    <span className="text-[9px] bg-amber-500 text-slate-950 font-black px-1.5 py-0.5 rounded">
                      CHAMPION
                    </span>
                  )}
                  {showFinalStatus && team.status === "PROMOTED" && (
                    <span className="text-[9px] bg-emerald-600 text-white font-black px-1.5 py-0.5 rounded">
                      PROMOTED
                    </span>
                  )}
                  {showFinalStatus && team.status === "UCL" && (
                    <span className="text-[9px] bg-blue-600 text-white font-black px-1.5 py-0.5 rounded">
                      UCL
                    </span>
                  )}
                  {showFinalStatus && team.status === "UEL" && (
                    <span className="text-[9px] bg-amber-600 text-white font-black px-1.5 py-0.5 rounded">
                      UEL
                    </span>
                  )}
                  {showFinalStatus && team.status === "RELEGATED" && (
                    <span className="text-[9px] bg-rose-600 text-white font-black px-1.5 py-0.5 rounded">
                      RELEGATED
                    </span>
                  )}
                </td>
                <td className="p-2 text-center text-[var(--text-muted)]">{team.played}</td>
                <td className="p-2 text-center text-emerald-600 dark:text-emerald-400 font-bold">{team.won}</td>
                <td className="p-2 text-center text-[var(--text-muted)]">{team.drawn}</td>
                <td className="p-2 text-center text-rose-600 dark:text-rose-400">{team.lost}</td>
                <td className="p-2 text-center font-bold">{team.gd > 0 ? `+${team.gd}` : team.gd}</td>
                <td className="p-2 text-center font-black text-blue-600 dark:text-blue-400">{team.points}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
});

const ContinentalSwissTable = React.memo(function ContinentalSwissTable({
  rows,
}: {
  rows: LeagueTeamRow[];
}) {
  return (
    <div className="flex flex-col gap-2 [contain:layout_style]">
      <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono text-[var(--text-muted)] px-1">
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-emerald-600 inline-block" /> Top 8: Direct R16</span>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-amber-600 inline-block" /> 9–24: Knockout Play-offs</span>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-rose-900 inline-block" /> 25–36: Eliminated</span>
      </div>
      <div className="overflow-x-auto border border-[var(--border-color)] rounded-md paper-bg shadow-xs [contain:layout_style]">
        <table className="w-full text-left text-xs font-mono border-collapse">
          <thead>
            <tr className="paper-darker border-b border-[var(--border-color)] text-[var(--text-muted)] uppercase">
              <th className="p-2 text-center">Rank</th>
              <th className="p-2">Club</th>
              <th className="p-2 text-center">P</th>
              <th className="p-2 text-center">W</th>
              <th className="p-2 text-center">D</th>
              <th className="p-2 text-center">L</th>
              <th className="p-2 text-center">GD</th>
              <th className="p-2 text-center">Pts</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((team, idx) => (
              <tr
                key={`${team.name}-${idx}`}
                className={`border-b border-[var(--border-color)]/40 last:border-b-0 ${
                  team.isPlayerTeam
                    ? "bg-purple-600/25 font-bold text-[var(--text-primary)]"
                    : team.rank <= 8
                    ? "bg-emerald-500/10"
                    : team.rank <= 24
                    ? "bg-amber-500/5"
                    : "opacity-65"
                }`}
              >
                <td className="p-2 text-center font-bold tabular-nums">
                  <span
                    className={`inline-block w-5 h-5 leading-5 rounded text-[10px] ${
                      team.rank <= 8
                        ? "bg-emerald-600 text-white font-black"
                        : team.rank <= 24
                        ? "bg-amber-600 text-white"
                        : "bg-rose-900 text-white"
                    }`}
                  >
                    {team.rank}
                  </span>
                </td>
                <td className="p-2 font-bold">
                  <div className="flex items-center gap-2">
                    <span>{team.name}</span>
                    {team.isPlayerTeam && (
                      <span className="text-[9px] bg-purple-600 text-white px-1.5 py-0.5 rounded font-black">
                        YOU
                      </span>
                    )}
                  </div>
                </td>
                <td className="p-2 text-center text-[var(--text-muted)] tabular-nums">{team.played}</td>
                <td className="p-2 text-center text-emerald-500 font-bold tabular-nums">{team.won}</td>
                <td className="p-2 text-center text-[var(--text-muted)] tabular-nums">{team.drawn}</td>
                <td className="p-2 text-center text-rose-500 tabular-nums">{team.lost}</td>
                <td className="p-2 text-center font-bold tabular-nums">{team.gd > 0 ? `+${team.gd}` : team.gd}</td>
                <td className="p-2 text-center font-black text-purple-400 tabular-nums">{team.points}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
});

const ContinentalGroupsGrid = React.memo(function ContinentalGroupsGrid({
  groups,
}: {
  groups: Array<{ groupName: string; teams: LeagueTeamRow[] }>;
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-mono text-xs [contain:layout_style]">
      {groups.map((group) => (
        <div key={group.groupName} className="paper-bg border border-[var(--border-color)] rounded-lg overflow-hidden shadow-xs">
          <div className="paper-darker px-3 py-1.5 border-b border-[var(--border-color)] font-bold text-purple-400 uppercase flex items-center justify-between">
            <span>{group.groupName}</span>
            <span className="text-[10px] text-[var(--text-muted)]">Top 2 Advance</span>
          </div>
          <table className="w-full text-left text-[11px] border-collapse">
            <thead>
              <tr className="text-[var(--text-muted)] border-b border-[var(--border-color)]/60">
                <th className="p-1.5 text-center w-6">#</th>
                <th className="p-1.5">Club</th>
                <th className="p-1.5 text-center">P</th>
                <th className="p-1.5 text-center">W</th>
                <th className="p-1.5 text-center">D</th>
                <th className="p-1.5 text-center">L</th>
                <th className="p-1.5 text-center">GD</th>
                <th className="p-1.5 text-center">Pts</th>
              </tr>
            </thead>
            <tbody>
              {group.teams.map((team, idx) => (
                <tr
                  key={`${team.name}-${idx}`}
                  className={`border-b border-[var(--border-color)]/30 last:border-b-0 ${
                    team.isPlayerTeam
                      ? "bg-purple-600/25 font-bold text-[var(--text-primary)]"
                      : team.rank <= 2
                      ? "bg-emerald-500/8"
                      : ""
                  }`}
                >
                  <td className="p-1.5 text-center font-bold tabular-nums">{team.rank}</td>
                  <td className="p-1.5 truncate max-w-[140px]">
                    {team.name}
                    {team.isPlayerTeam && <span className="ml-1 text-[9px] text-purple-400 font-black">★</span>}
                  </td>
                  <td className="p-1.5 text-center text-[var(--text-muted)] tabular-nums">{team.played}</td>
                  <td className="p-1.5 text-center text-emerald-500 font-bold tabular-nums">{team.won}</td>
                  <td className="p-1.5 text-center text-[var(--text-muted)] tabular-nums">{team.drawn}</td>
                  <td className="p-1.5 text-center text-rose-500 tabular-nums">{team.lost}</td>
                  <td className="p-1.5 text-center tabular-nums">{team.gd > 0 ? `+${team.gd}` : team.gd}</td>
                  <td className="p-1.5 text-center font-black text-purple-400 tabular-nums">{team.points}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
});

export interface SimStepDelta {
  periodTitle: string;
  headline: string;
  stageNumber: number;
  matches: number;
  starts: number;
  goals: number;
  assists: number;
  cleanSheets: number;
  saves: number;
  tackles: number;
  interceptions: number;
  keyPasses: number;
  ratingDelta: number;
}

interface SeasonSimulationViewProps {
  stageData: SeasonStageData | null;
  simPeriod: string;
  simProgress: number;
  simStageNumber?: 1 | 2 | 3 | 4 | 5;
  simSeasonFraction?: number;
  simMode?: "first" | "second" | "full";
  simIntermediateStats: {
    goals: number;
    assists: number;
    matches: number;
    starts?: number;
    rating: number;
    cleanSheets?: number;
    saves?: number;
    tackles?: number;
    interceptions?: number;
    keyPasses?: number;
  };
  lastStepDelta?: SimStepDelta | null;
  simTickerLines: string[];
  clubName: string;
  year: number;
  playerPosition?: string;
  selectedDecisions?: Record<number, string>;
  onSelectDecision?: (stageNum: number, option: StageDecisionOption) => void;
  onFinishSim?: () => void;
  onNextStage?: () => void;
  isSimulating?: boolean;
}

export const SeasonSimulationView: React.FC<SeasonSimulationViewProps> = ({
  stageData,
  simPeriod,
  simProgress,
  simStageNumber,
  simSeasonFraction,
  simMode = "full",
  simIntermediateStats,
  lastStepDelta,
  simTickerLines,
  clubName,
  year,
  playerPosition,
  selectedDecisions: controlledSelectedDecisions,
  onSelectDecision,
  onFinishSim,
  onNextStage,
  isSimulating = true,
}) => {
  const [activeTab, setActiveTab] = useState<"broadcast" | "decisions" | "league" | "cup" | "ucl">("broadcast");
  const [activeUclTab, setActiveUclTab] = useState<"table" | "knockout">("table");
  const [focusedDecisionStage, setFocusedDecisionStage] = useState<number>(simStageNumber || 1);

  const posGroup = useMemo(() => getTacticalPositionGroup(playerPosition), [playerPosition]);
  const roleLabel = useMemo(() => getPositionRoleLabel(playerPosition), [playerPosition]);

  const isQualifiedForContinental = Boolean(stageData?.ucl?.isPlayerInUcl);
  const isQualifiedForCup = Boolean(
    stageData?.domesticCup && stageData.domesticCup.isPlayerInCup !== false
  );
  const isTopDiv = isTopDivisionLeague(stageData?.leagueName || "");

  // Ensure activeTab never stays on a competition tab the player isn't qualified for
  useEffect(() => {
    if (activeTab === "ucl" && !isQualifiedForContinental) {
      setActiveTab("broadcast");
    } else if (activeTab === "cup" && !isQualifiedForCup) {
      setActiveTab("broadcast");
    }
  }, [activeTab, isQualifiedForContinental, isQualifiedForCup]);

  // Internal fallback state if parent doesn't pass controlled selectedDecisions
  const [internalSelectedDecisions, setInternalSelectedDecisions] = useState<Record<number, string>>(() =>
    getDefaultStageDecisions(playerPosition)
  );

  useEffect(() => {
    if (!controlledSelectedDecisions) {
      setInternalSelectedDecisions((prev) => normalizeStageDecisionsForPosition(prev, playerPosition));
    }
  }, [playerPosition, controlledSelectedDecisions]);

  const selectedDecisions = useMemo(
    () => normalizeStageDecisionsForPosition(controlledSelectedDecisions ?? internalSelectedDecisions, playerPosition),
    [controlledSelectedDecisions, internalSelectedDecisions, playerPosition]
  );

  const [customTickerLines, setCustomTickerLines] = useState<string[]>([]);

  const currentStageNumber = useMemo(() => {
    if (simStageNumber && simStageNumber >= 1 && simStageNumber <= 5) {
      return simStageNumber;
    }
    const period = (simPeriod || "").toLowerCase();
    if (
      period.includes("august") ||
      period.includes("september") ||
      period.includes("october") ||
      period.includes("early campaign") ||
      period.includes("pre-season") ||
      period.includes("apertura opener") ||
      period.includes("spring kickoff") ||
      period.includes("march opening")
    ) {
      return 1;
    }
    if (
      period.includes("november") ||
      period.includes("december") ||
      period.includes("autumn") ||
      period.includes("hinrunde") ||
      period.includes("may fixtures") ||
      period.includes("june mid-season")
    ) {
      return 2;
    }
    if (
      period.includes("january") ||
      period.includes("february") ||
      period.includes("winter window") ||
      period.includes("winter break restart") ||
      period.includes("clausura") ||
      period.includes("july mid-season")
    ) {
      return 3;
    }
    if (
      period.includes("march") ||
      period.includes("april") ||
      period.includes("spring") ||
      period.includes("cup fever") ||
      period.includes("knockouts") ||
      period.includes("title battles") ||
      period.includes("september run-in") ||
      period.includes("october knockout")
    ) {
      return 4;
    }
    if (
      period.includes("may") ||
      period.includes("june") ||
      period.includes("grand finale") ||
      period.includes("season finale") ||
      period.includes("november–december finale") ||
      period.includes("trophy")
    ) {
      return 5;
    }
    return Math.min(5, Math.max(1, Math.floor((simProgress / 100) * 5) + 1));
  }, [simStageNumber, simPeriod, simProgress]);

  const isStageLocked = (stageNum: number): boolean => {
    if (stageNum < currentStageNumber) return true;
    if (simMode === "first" && stageNum > 2) return true;
    return false;
  };

  useEffect(() => {
    if (activeTab !== "decisions") {
      setFocusedDecisionStage(currentStageNumber);
    }
  }, [currentStageNumber, activeTab]);

  const currentPartIndex = currentStageNumber - 1;

  const currentStagePart = stageData?.parts[currentPartIndex];
  const currentOptions = useMemo(
    () => getStageDecisionsForPosition(currentStageNumber, playerPosition),
    [currentStageNumber, playerPosition]
  );
  const currentActiveDecision =
    currentOptions.find((opt) => opt.id === selectedDecisions[currentStageNumber]) || currentOptions[0];

  const handleSelectDecision = (stageNum: number, opt: StageDecisionOption) => {
    if (isStageLocked(stageNum)) return;
    if (!controlledSelectedDecisions) {
      setInternalSelectedDecisions((prev) => ({ ...prev, [stageNum]: opt.id }));
    }
    onSelectDecision?.(stageNum, opt);
    setCustomTickerLines((prev) => [
      `Stage ${stageNum} Focus — ${opt.title}: ${opt.commentaryLine}`,
      ...prev.slice(0, 7),
    ]);
  };

  const combinedTickerLines = [...customTickerLines, ...simTickerLines];

  // Calculate realistic stageFactor (0..1 across full season)
  const stageFactor = useMemo(() => {
    if (typeof simSeasonFraction === "number" && Number.isFinite(simSeasonFraction)) {
      if (simSeasonFraction <= 0.05) return 0;
      return Math.min(1, Math.max(0, simSeasonFraction));
    }

    const period = (simPeriod || "").toLowerCase();
    if (period.includes("pre-season") || period.includes("warm-up")) {
      return 0;
    }

    if (period.includes("september") || period.includes("march opening")) return 0.14;
    if (period.includes("october") || period.includes("april sprint")) return 0.25;
    if (period.includes("november") || period.includes("may fixtures")) return 0.38;
    if (period.includes("december") || period.includes("june mid-season")) return 0.50;

    if (period.includes("january") || period.includes("july mid-season") || period.includes("winter break restart")) return 0.55;
    if (period.includes("february") || period.includes("august summer")) return 0.66;
    if (period.includes("march") || period.includes("september run-in")) return 0.78;
    if (period.includes("april") || period.includes("october knockout")) return 0.90;
    if (period.includes("may") || period.includes("june") || period.includes("finale")) return 1.0;

    return Math.min(1, Math.max(0, simProgress / 100));
  }, [simSeasonFraction, simPeriod, simProgress]);

  const leaguePointsPerWin = useMemo(
    () =>
      stageData?.pointsPerWin ??
      getHistoricalLeagueSpec(stageData?.leagueName || "Premier League", year).pointsPerWin ??
      3,
    [stageData?.pointsPerWin, stageData?.leagueName, year]
  );

  const scaledLeagueTable = useMemo(() => {
    if (!stageData?.leagueTable) return [];
    return computeScaledLeagueStandings(
      stageData.leagueTable,
      stageFactor,
      leaguePointsPerWin,
      stageData.firstHalfLeagueTable
    );
  }, [stageData?.leagueTable, stageData?.firstHalfLeagueTable, stageFactor, leaguePointsPerWin]);

  // Track rank movement across simulation steps so users catch standings changes at a glance
  const currentPlayerRank = useMemo(
    () => scaledLeagueTable.find((t) => t.isPlayerTeam)?.rank ?? null,
    [scaledLeagueTable]
  );
  const rankTrackingRef = useRef<{ stepKey: string; prevRank: number | null; lastRank: number | null }>({
    stepKey: "",
    prevRank: null,
    lastRank: null,
  });
  const currentStepKey = `${year}-${simProgress}-${simPeriod}`;
  if (rankTrackingRef.current.stepKey !== currentStepKey) {
    rankTrackingRef.current = {
      stepKey: currentStepKey,
      prevRank: rankTrackingRef.current.lastRank,
      lastRank: currentPlayerRank,
    };
  }
  const rankMovement =
    currentPlayerRank !== null && rankTrackingRef.current.prevRank !== null
      ? rankTrackingRef.current.prevRank - currentPlayerRank
      : 0;

  const scaledUclTable = useMemo(() => {
    if (!stageData?.ucl?.swissTable) return [];
    const totalUclMatches = stageData.ucl.groups ? 6 : 8;
    
    let matchesPlayed = 0;
    if (stageFactor === 0) matchesPlayed = 0;
    else if (stageFactor <= 0.25) matchesPlayed = Math.min(totalUclMatches, 3);
    else if (stageFactor <= 0.50) matchesPlayed = Math.min(totalUclMatches, 6);
    else matchesPlayed = totalUclMatches;

    const uclFactor = totalUclMatches > 0 ? matchesPlayed / totalUclMatches : 0;

    const scaled = stageData.ucl.swissTable.map((team) => {
      const scaledPlayed = Math.max(0, Math.round(team.played * uclFactor));
      const scaledWon = Math.min(scaledPlayed, Math.round(team.won * uclFactor));
      const scaledDrawn = Math.min(scaledPlayed - scaledWon, Math.round(team.drawn * uclFactor));
      const scaledLost = Math.max(0, scaledPlayed - scaledWon - scaledDrawn);
      const scaledPts = scaledWon * 3 + scaledDrawn;
      const scaledGd = Math.round(team.gd * uclFactor);
      return {
        ...team,
        played: scaledPlayed,
        won: scaledWon,
        drawn: scaledDrawn,
        lost: scaledLost,
        points: scaledPts,
        gd: scaledGd,
      };
    });

    scaled.sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.gd !== a.gd) return b.gd - a.gd;
      return b.won - a.won;
    });

    return scaled.map((team, idx) => ({ ...team, rank: idx + 1 }));
  }, [stageData?.ucl?.swissTable, stageFactor, stageData?.ucl?.groups]);

  const scaledUclGroups = useMemo(() => {
    if (!stageData?.ucl?.groups) return [];
    const totalUclMatches = 6;
    let matchesPlayed = 0;
    if (stageFactor === 0) matchesPlayed = 0;
    else if (stageFactor <= 0.25) matchesPlayed = 3;
    else matchesPlayed = 6;
    
    const uclFactor = totalUclMatches > 0 ? matchesPlayed / totalUclMatches : 0;

    return stageData.ucl.groups.map(group => {
      const scaled = group.teams.map(team => {
        const scaledPlayed = Math.max(0, Math.round(team.played * uclFactor));
        const scaledWon = Math.min(scaledPlayed, Math.round(team.won * uclFactor));
        const scaledDrawn = Math.min(scaledPlayed - scaledWon, Math.round(team.drawn * uclFactor));
        const scaledLost = Math.max(0, scaledPlayed - scaledWon - scaledDrawn);
        const scaledPts = scaledWon * 3 + scaledDrawn;
        const scaledGd = Math.round(team.gd * uclFactor);
        return {
          ...team,
          played: scaledPlayed,
          won: scaledWon,
          drawn: scaledDrawn,
          lost: scaledLost,
          points: scaledPts,
          gd: scaledGd,
        };
      });
      
      scaled.sort((a, b) => {
        if (b.points !== a.points) return b.points - a.points;
        if (b.gd !== a.gd) return b.gd - a.gd;
        return b.won - a.won;
      });
      
      return { ...group, teams: scaled.map((team, idx) => ({ ...team, rank: idx + 1 })) };
    });
  }, [stageData?.ucl?.groups, stageFactor]);


  const leagueDisplayName = useMemo(
    () => getHistoricalLeagueSpec(stageData?.leagueName || "Premier League", year).eraDisplayName,
    [stageData?.leagueName, year]
  );

  const handleOpenLeagueTab = React.useCallback(() => setActiveTab("league"), []);

  return (
    <div className="paper-bg border border-[var(--border-color)] rounded-2xl shadow-sm relative overflow-hidden lg:h-full lg:min-h-0 flex flex-col">
      {/* Top Matchday Broadcast Header */}
      <div className="paper-bg border-b border-[var(--border-color)] px-3.5 py-2 flex items-center justify-between select-none shrink-0 relative z-10">
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-sm bg-rose-500/80 border border-[var(--border-color)]"></div>
          <div className="w-2.5 h-2.5 rounded-sm bg-amber-500/80 border border-[var(--border-color)]"></div>
          <div className="w-2.5 h-2.5 rounded-sm bg-emerald-500/80 border border-[var(--border-color)]"></div>
        </div>

        {/* Center Title */}
        <div className="flex items-center gap-2 overflow-hidden px-2">
          <Activity className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
          <span className="text-xs font-sans font-bold tracking-tight text-[var(--text-primary)] truncate tabular-nums">
            {clubName} · Season {year} · Stage {currentPartIndex + 1}/5
          </span>
        </div>

        <div className="hidden sm:flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-sans text-[11px] font-semibold tabular-nums">
          <span>{simProgress}% Complete</span>
        </div>
      </div>

      {/* Navigation Sub-Header Tabs */}
      <div className="paper-darker border-b border-[var(--border-color)] px-3 md:px-4 py-1.5 flex items-center justify-between gap-2 overflow-x-auto scrollbar-none shrink-0 z-10">
        <div className="flex items-center gap-1.5 font-sans text-xs">
          <button
            onClick={() => setActiveTab("broadcast")}
            className={`px-2.5 py-1 rounded-lg font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === "broadcast"
                ? "bg-blue-600 text-white shadow-xs"
                : "text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:paper-bg"
            }`}
          >
            <Activity className="w-3.5 h-3.5 shrink-0" />
            <span>Match Feed</span>
          </button>

          <button
            onClick={() => {
              setFocusedDecisionStage(currentStageNumber);
              setActiveTab("decisions");
            }}
            className={`px-2.5 py-1 rounded-lg font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === "decisions"
                ? "bg-amber-600 text-white shadow-xs"
                : "text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:paper-bg"
            }`}
          >
            <Compass className="w-3.5 h-3.5 shrink-0" />
            <span>Tactical Stages</span>
          </button>

          <button
            onClick={() => setActiveTab("league")}
            className={`px-2.5 py-1 rounded-lg font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === "league"
                ? "bg-emerald-600 text-white shadow-xs"
                : "text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:paper-bg"
            }`}
          >
            <CompetitionLogo
              competitionName={leagueDisplayName}
              year={year}
              className="w-4 h-4 object-contain shrink-0"
            />
            <span>{leagueDisplayName}</span>
          </button>

          {isQualifiedForCup && stageData?.domesticCup && (
            <button
              onClick={() => setActiveTab("cup")}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === "cup"
                  ? "bg-orange-600 text-white shadow-xs"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:paper-bg"
              }`}
            >
              <CompetitionLogo competitionName={stageData.domesticCup.name || "FA Cup"} year={year} className="w-4 h-4 object-contain shrink-0" />
              <span>{stageData.domesticCup.name || "Domestic Cup"}</span>
            </button>
          )}

          {isQualifiedForContinental && stageData?.ucl && (
            <button
              onClick={() => setActiveTab("ucl")}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === "ucl"
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:paper-bg"
              }`}
            >
              <CompetitionLogo competitionName={stageData.ucl.name} year={year} className="w-4 h-4 object-contain shrink-0" />
              <span>{stageData.ucl.shortName || stageData.ucl.name}</span>
            </button>
          )}
        </div>

        {/* Current Part indicator */}
        <div className="hidden lg:flex items-center gap-1.5 font-sans text-xs font-medium text-[var(--text-muted)] whitespace-nowrap shrink-0 tabular-nums">
          <Layers className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
          <span>Stage {currentPartIndex + 1} / 5</span>
        </div>
      </div>

      {/* Main Tab View Contents */}
      <div className="p-3 sm:p-4 flex-1 lg:min-h-0 flex flex-col gap-3 lg:overflow-y-auto custom-scrollbar lg:scroll-gpu-layer">
        {/* TAB 1: BROADCAST & MATCH FEED */}
        {activeTab === "broadcast" && (
          <div className="flex-1 flex flex-col gap-3 panel-enter">
            {/* Compact Matchday Period Banner + Progress Bar */}
            <div className="paper-darker border border-[var(--border-color)] rounded-xl p-3 font-sans flex flex-col gap-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[11px] font-medium text-[var(--text-muted)] flex flex-wrap items-center gap-x-2 gap-y-0.5 tabular-nums">
                    <span className="font-bold text-blue-600 dark:text-blue-400">
                      Stage {currentStageNumber} of 5
                    </span>
                    {currentStagePart && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>
                          {currentStagePart.leagueMatchesCount} League
                          {isQualifiedForCup && ` · ${currentStagePart.cupMatchesCount} Cup`}
                          {isQualifiedForContinental &&
                            ` · ${currentStagePart.uclMatchesCount} ${stageData?.ucl?.shortName || "Continental"}`}
                        </span>
                      </>
                    )}
                  </div>
                  <h2 className="text-lg sm:text-xl font-display font-extrabold text-[var(--text-primary)] tracking-tight leading-tight truncate">
                    {simPeriod}
                  </h2>
                </div>

                {/* Active Stage Decision Summary */}
                <div className="inline-flex flex-wrap items-center gap-x-1.5 gap-y-0.5 bg-amber-500/10 border border-amber-500/30 text-[var(--text-primary)] font-sans text-xs px-2.5 py-1 rounded-lg self-start sm:self-center">
                  <span className="font-bold text-amber-700 dark:text-amber-300">
                    S{currentStageNumber} Focus:
                  </span>
                  <span className="font-semibold">{currentActiveDecision.title}</span>
                </div>
              </div>

              {/* Progress bar */}
              <div className="flex items-center gap-2.5">
                <div className="flex-1 paper-bg border border-[var(--border-color)] rounded-md h-2.5 p-0.5 overflow-hidden relative flex items-center">
                  <div
                    className="h-full bg-blue-600 rounded-sm progress-smooth"
                    style={{ width: `${simProgress}%` }}
                  />
                </div>
                <span className="text-[11px] font-mono text-blue-600 dark:text-blue-400 font-bold tabular-nums shrink-0 w-9 text-right">
                  {simProgress}%
                </span>
              </div>

              {/* Latest Step Result Spotlight (so users effortlessly catch what just happened!) */}
              {lastStepDelta && (
                <div className="mt-0.5 pt-2 border-t border-[var(--border-color)]/80 flex flex-col lg:flex-row lg:items-center justify-between gap-2">
                  <div className="min-w-0 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 shrink-0">
                      Last Stage · {lastStepDelta.periodTitle}
                    </span>
                    <span className="text-xs font-medium text-[var(--text-primary)]">
                      {lastStepDelta.headline}
                    </span>
                  </div>

                  {/* Step Stat Gains */}
                  <div className="flex flex-wrap items-center gap-1.5 shrink-0 font-mono text-[11px] tabular-nums">
                    {lastStepDelta.matches > 0 && (
                      <span className="px-2 py-0.5 rounded bg-blue-500/12 border border-blue-500/25 text-blue-700 dark:text-blue-300 font-bold">
                        +{lastStepDelta.matches} Apps
                      </span>
                    )}
                    {posGroup === "GK" ? (
                      <>
                        {lastStepDelta.cleanSheets > 0 && (
                          <span className="px-2 py-0.5 rounded bg-emerald-500/12 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 font-bold">
                            +{lastStepDelta.cleanSheets} CS
                          </span>
                        )}
                        {lastStepDelta.saves > 0 && (
                          <span className="px-2 py-0.5 rounded bg-amber-500/12 border border-amber-500/25 text-amber-700 dark:text-amber-300 font-bold">
                            +{lastStepDelta.saves} Saves
                          </span>
                        )}
                      </>
                    ) : posGroup === "DEF" ? (
                      <>
                        {lastStepDelta.tackles + lastStepDelta.interceptions > 0 && (
                          <span className="px-2 py-0.5 rounded bg-emerald-500/12 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 font-bold">
                            +{lastStepDelta.tackles + lastStepDelta.interceptions} Def
                          </span>
                        )}
                        {lastStepDelta.cleanSheets > 0 && (
                          <span className="px-2 py-0.5 rounded bg-amber-500/12 border border-amber-500/25 text-amber-700 dark:text-amber-300 font-bold">
                            +{lastStepDelta.cleanSheets} CS
                          </span>
                        )}
                      </>
                    ) : (
                      <>
                        {lastStepDelta.goals > 0 && (
                          <span className="px-2 py-0.5 rounded bg-emerald-500/12 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 font-bold">
                            +{lastStepDelta.goals} {lastStepDelta.goals === 1 ? "Goal" : "Goals"}
                          </span>
                        )}
                        {lastStepDelta.assists > 0 && (
                          <span className="px-2 py-0.5 rounded bg-amber-500/12 border border-amber-500/25 text-amber-700 dark:text-amber-300 font-bold">
                            +{lastStepDelta.assists} {lastStepDelta.assists === 1 ? "Assist" : "Assists"}
                          </span>
                        )}
                      </>
                    )}
                    {lastStepDelta.ratingDelta !== 0 && (
                      <span
                        className={`px-2 py-0.5 rounded border font-bold ${
                          lastStepDelta.ratingDelta > 0
                            ? "bg-violet-500/12 border-violet-500/25 text-violet-700 dark:text-violet-300"
                            : "bg-rose-500/12 border-rose-500/25 text-rose-700 dark:text-rose-300"
                        }`}
                      >
                        {lastStepDelta.ratingDelta > 0 ? "+" : ""}
                        {lastStepDelta.ratingDelta.toFixed(2)} Rtg
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* PC Unified Side-by-Side Dashboard Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
              {/* Left Column: Match Feed, Stage Decisions, Bento Stats, Schedule, Commentary */}
              <div className="lg:col-span-7 flex flex-col gap-3">
                {/* Position-Aware Stage Tactical Focus Card */}
                <div className="paper-bg border border-[var(--border-color)] rounded-xl p-3 shadow-xs">
                  <div className="flex items-center justify-between gap-2 mb-2 pb-2 border-b border-[var(--border-color)]">
                    <div className="flex items-center gap-2 min-w-0">
                      <Compass className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                      <h3 className="text-xs sm:text-sm font-sans font-bold text-[var(--text-primary)] truncate">
                        Stage {currentStageNumber} Tactical Focus
                      </h3>
                      <span aria-hidden="true" className="text-[var(--text-faint)] text-xs">·</span>
                      <span className="text-[11px] font-sans text-[var(--text-muted)] whitespace-nowrap hidden sm:inline">
                        Applies to upcoming fixtures
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setFocusedDecisionStage(currentStageNumber);
                        setActiveTab("decisions");
                      }}
                      className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-sans font-semibold flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>View All 5 Stages</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {currentOptions.map((opt) => {
                      const isSelected = selectedDecisions[currentStageNumber] === opt.id;
                      return (
                        <button
                          type="button"
                          key={opt.id}
                          onClick={() => handleSelectDecision(currentStageNumber, opt)}
                          className={`text-left px-3.5 py-3 rounded-xl border transition-colors flex flex-col justify-between gap-1.5 cursor-pointer ${
                            isSelected
                              ? "bg-amber-500/10 border-amber-500 text-[var(--text-primary)]"
                              : "paper-darker border-[var(--border-color)] hover:border-amber-500/50 text-[var(--text-secondary)]"
                          }`}
                        >
                          <div className="flex items-baseline justify-between gap-2 w-full">
                            <span className="text-[13px] font-bold font-sans leading-snug text-[var(--text-primary)]">
                              {opt.title}
                            </span>
                            {isSelected && (
                              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300 shrink-0">
                                Active
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] font-mono">
                            {renderEffectSegments(opt.effectText)}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Position-Aware Incrementing Stats Bento Box with Live Step Deltas */}
                {(() => {
                  const startsCount = simIntermediateStats.starts ?? simIntermediateStats.matches;
                  const subsCount = Math.max(0, simIntermediateStats.matches - startsCount);
                  const d = lastStepDelta;
                  const formatDelta = (v: number | undefined, fixed = false) => {
                    if (!v) return null;
                    const rounded = fixed ? Number(v.toFixed(2)) : Math.round(v);
                    if (rounded === 0) return null;
                    return `${rounded > 0 ? "+" : ""}${fixed ? rounded.toFixed(2) : rounded}`;
                  };

                  const statCards =
                    posGroup === "GK"
                      ? [
                          {
                            label: "Appearances",
                            val: simIntermediateStats.matches,
                            delta: formatDelta(d?.matches),
                            deltaPos: (d?.matches ?? 0) >= 0,
                            color: "text-blue-600 dark:text-blue-400",
                            desc: `${startsCount} Starts · ${subsCount} Subs`,
                          },
                          {
                            label: "Clean Sheets",
                            val: simIntermediateStats.cleanSheets ?? 0,
                            delta: formatDelta(d?.cleanSheets),
                            deltaPos: (d?.cleanSheets ?? 0) >= 0,
                            color: "text-emerald-600 dark:text-emerald-400",
                            desc: "Shutouts kept",
                          },
                          {
                            label: "Saves",
                            val: simIntermediateStats.saves ?? 0,
                            delta: formatDelta(d?.saves),
                            deltaPos: (d?.saves ?? 0) >= 0,
                            color: "text-amber-600 dark:text-amber-400",
                            desc: "Shots stopped",
                          },
                          {
                            label: "Avg Rating",
                            val: simIntermediateStats.rating.toFixed(2),
                            delta: formatDelta(d?.ratingDelta, true),
                            deltaPos: (d?.ratingDelta ?? 0) >= 0,
                            color: "text-violet-600 dark:text-violet-400",
                            desc: "Season average",
                          },
                        ]
                      : posGroup === "DEF"
                      ? [
                          {
                            label: "Appearances",
                            val: simIntermediateStats.matches,
                            delta: formatDelta(d?.matches),
                            deltaPos: (d?.matches ?? 0) >= 0,
                            color: "text-blue-600 dark:text-blue-400",
                            desc: `${startsCount} Starts · ${subsCount} Subs`,
                          },
                          {
                            label: "Tackles & Int.",
                            val:
                              (simIntermediateStats.tackles ?? 0) +
                              (simIntermediateStats.interceptions ?? 0),
                            delta: formatDelta(
                              d ? d.tackles + d.interceptions : undefined
                            ),
                            deltaPos: true,
                            color: "text-emerald-600 dark:text-emerald-400",
                            desc: `${simIntermediateStats.tackles ?? 0} Tkl · ${simIntermediateStats.interceptions ?? 0} Int`,
                          },
                          {
                            label: "Clean Sheets",
                            val: simIntermediateStats.cleanSheets ?? 0,
                            delta: formatDelta(d?.cleanSheets),
                            deltaPos: (d?.cleanSheets ?? 0) >= 0,
                            color: "text-amber-600 dark:text-amber-400",
                            desc: `${simIntermediateStats.goals}G · ${simIntermediateStats.assists}A`,
                          },
                          {
                            label: "Avg Rating",
                            val: simIntermediateStats.rating.toFixed(2),
                            delta: formatDelta(d?.ratingDelta, true),
                            deltaPos: (d?.ratingDelta ?? 0) >= 0,
                            color: "text-violet-600 dark:text-violet-400",
                            desc: "Season average",
                          },
                        ]
                      : posGroup === "MID"
                      ? [
                          {
                            label: "Appearances",
                            val: simIntermediateStats.matches,
                            delta: formatDelta(d?.matches),
                            deltaPos: (d?.matches ?? 0) >= 0,
                            color: "text-blue-600 dark:text-blue-400",
                            desc: `${startsCount} Starts · ${subsCount} Subs`,
                          },
                          {
                            label: "Assists",
                            val: simIntermediateStats.assists,
                            delta: formatDelta(d?.assists),
                            deltaPos: (d?.assists ?? 0) >= 0,
                            color: "text-amber-600 dark:text-amber-400",
                            desc: `${simIntermediateStats.keyPasses ?? 0} Key Passes`,
                          },
                          {
                            label: "Goals",
                            val: simIntermediateStats.goals,
                            delta: formatDelta(d?.goals),
                            deltaPos: (d?.goals ?? 0) >= 0,
                            color: "text-emerald-600 dark:text-emerald-400",
                            desc: `${simIntermediateStats.tackles ?? 0} Tackles Won`,
                          },
                          {
                            label: "Avg Rating",
                            val: simIntermediateStats.rating.toFixed(2),
                            delta: formatDelta(d?.ratingDelta, true),
                            deltaPos: (d?.ratingDelta ?? 0) >= 0,
                            color: "text-violet-600 dark:text-violet-400",
                            desc: "Season average",
                          },
                        ]
                      : [
                          {
                            label: "Appearances",
                            val: simIntermediateStats.matches,
                            delta: formatDelta(d?.matches),
                            deltaPos: (d?.matches ?? 0) >= 0,
                            color: "text-blue-600 dark:text-blue-400",
                            desc: `${startsCount} Starts · ${subsCount} Subs`,
                          },
                          {
                            label: "Goals",
                            val: simIntermediateStats.goals,
                            delta: formatDelta(d?.goals),
                            deltaPos: (d?.goals ?? 0) >= 0,
                            color: "text-emerald-600 dark:text-emerald-400",
                            desc: "Goals scored",
                          },
                          {
                            label: "Assists",
                            val: simIntermediateStats.assists,
                            delta: formatDelta(d?.assists),
                            deltaPos: (d?.assists ?? 0) >= 0,
                            color: "text-amber-600 dark:text-amber-400",
                            desc: "Assists created",
                          },
                          {
                            label: "Avg Rating",
                            val: simIntermediateStats.rating.toFixed(2),
                            delta: formatDelta(d?.ratingDelta, true),
                            deltaPos: (d?.ratingDelta ?? 0) >= 0,
                            color: "text-violet-600 dark:text-violet-400",
                            desc: "Season average",
                          },
                        ];

                  return (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-sans">
                      {statCards.map((card, idx) => (
                        <div
                          key={idx}
                          className="paper-bg border border-[var(--border-color)] rounded-xl p-2.5 flex flex-col justify-between shadow-xs min-w-0 overflow-hidden"
                        >
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] truncate block">
                            {card.label}
                          </span>
                          <div className="flex items-baseline justify-between gap-1.5 min-w-0 my-0.5">
                            <span className={`text-lg sm:text-xl font-mono font-black tabular-nums leading-none ${card.color}`}>
                              {card.val}
                            </span>
                            {card.delta && (
                              <span
                                className={`text-[11px] font-mono font-bold tabular-nums shrink-0 leading-none ${
                                  card.deltaPos
                                    ? "text-emerald-700 dark:text-emerald-400"
                                    : "text-rose-700 dark:text-rose-400"
                                }`}
                              >
                                {card.delta}
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-[var(--text-faint)] font-mono truncate tabular-nums">
                            {card.desc}
                          </span>
                        </div>
                      ))}
                    </div>
                  );
                })()}

                {/* Match Highlights & Schedule in Current Stage */}
                {currentStagePart && (() => {
                  const visibleHighlights = currentStagePart.highlightMatches.filter((h) => {
                    const comp = (h.competition || "").toLowerCase();
                    if (!isQualifiedForContinental && /ucl|europa|conference|libertadores|sudamericana|champions/i.test(comp)) {
                      return false;
                    }
                    if (!isQualifiedForCup && /cup|pokal|copa|coupe|coppa|taça|taca/i.test(comp)) {
                      return false;
                    }
                    return true;
                  });
                  if (visibleHighlights.length === 0) return null;
                  return (
                    <div className="paper-bg border border-[var(--border-color)] rounded-xl p-3.5 shadow-sm">
                      <div className="text-[11px] font-sans font-bold text-blue-600 dark:text-blue-400 mb-2.5 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <Award className="w-3.5 h-3.5 shrink-0" />
                          <span>Stage Key Fixtures & Match Performance</span>
                        </div>
                        <span className="text-[11px] font-mono font-medium text-[var(--text-muted)] whitespace-nowrap shrink-0 tabular-nums">
                          {currentStagePart.leagueMatchesCount} Lg
                          {isQualifiedForCup && ` · ${currentStagePart.cupMatchesCount} Cup`}
                          {isQualifiedForContinental &&
                            ` · ${currentStagePart.uclMatchesCount} ${stageData?.ucl?.shortName || "Continental"}`}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {visibleHighlights.map((h, i) => {
                          const effectivePct = Math.round(stageFactor * 100);
                          const partStart = currentPartIndex * 20;
                          const matchRevealThreshold = partStart + ((i + 1) * (18 / (visibleHighlights.length + 1)));
                          const isRevealed = !currentStagePart.isUpcoming && (effectivePct >= matchRevealThreshold || simProgress === 100);
                          const resLetter = h.result === "WIN" ? "W" : h.result === "LOSS" ? "L" : "D";
                          const resScoreColor =
                            h.result === "WIN"
                              ? "text-emerald-700 dark:text-emerald-400"
                              : h.result === "LOSS"
                              ? "text-rose-700 dark:text-rose-400"
                              : "text-amber-700 dark:text-amber-400";
                          const resBadgeColor =
                            h.result === "WIN"
                              ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30"
                              : h.result === "LOSS"
                              ? "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30"
                              : "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30";

                          return (
                            <div
                              key={i}
                              className={`border p-2.5 rounded-lg flex items-center justify-between gap-2 ${
                                isRevealed
                                  ? "paper-darker border-[var(--border-color)]"
                                  : "paper-bg border-[var(--border-color)] opacity-70"
                              }`}
                            >
                              <div className="min-w-0">
                                <div className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 truncate">
                                  {h.competition}
                                </div>
                                <div className="font-bold text-xs text-[var(--text-primary)] truncate">
                                  vs {h.opponent}
                                </div>
                                <div className="text-[10px] text-[var(--text-muted)] font-sans mt-0.5 line-clamp-1">
                                  {isRevealed ? h.notes : "Awaiting fixture kickoff..."}
                                </div>
                              </div>
                              <div className="text-right shrink-0">
                                <div className="flex items-center justify-end gap-1.5">
                                  {isRevealed && (
                                    <span className={`px-1 py-0.5 rounded border text-[9px] font-mono font-black leading-none ${resBadgeColor}`}>
                                      {resLetter}
                                    </span>
                                  )}
                                  <span className={`text-sm font-black font-mono tabular-nums ${isRevealed ? resScoreColor : "text-[var(--text-muted)]"}`}>
                                    {isRevealed ? h.score : "? - ?"}
                                  </span>
                                </div>
                                <div className={`text-[10px] font-semibold font-mono tabular-nums mt-0.5 ${isRevealed ? "text-blue-600 dark:text-blue-400" : "text-transparent"}`}>
                                  {h.playerGoals}G · {h.playerAssists}A · {h.playerRating}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}

                {/* Live Ticker log feed */}
                <div className="paper-bg border border-[var(--border-color)] rounded-xl p-3 shadow-xs flex flex-col overflow-hidden min-h-[120px] max-h-[180px] font-sans">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] border-b border-[var(--border-color)] pb-1.5 mb-2 flex items-center justify-between font-mono shrink-0">
                    <div className="flex items-center gap-1.5">
                      <Activity className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                      <span>Matchday Feed</span>
                    </div>
                    <span className="text-[10px] font-normal tabular-nums">{combinedTickerLines.length} updates</span>
                  </div>
                  <div className="flex-1 overflow-y-auto overscroll-contain space-y-1 font-mono custom-scrollbar pr-1 [contain:layout_style]">
                    {combinedTickerLines
                      .map((line, idx) => (
                        <div
                          key={idx}
                          className={`text-xs px-2.5 py-1.5 rounded border flex items-baseline gap-2 ${
                            idx === 0
                              ? "paper-darker border-blue-500/35 text-[var(--text-primary)] font-semibold"
                              : "paper-bg border-[var(--border-color)] text-[var(--text-muted)]"
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className={`font-bold shrink-0 ${
                              idx === 0 ? "text-blue-600 dark:text-blue-400" : "text-[var(--text-faint)]"
                            }`}
                          >
                            ›
                          </span>
                          <span className="min-w-0 leading-snug">{line}</span>
                        </div>
                      ))}
                  </div>
                </div>
              </div>

              {/* Right Column: Qualified Competitions Overview */}
              <div className="lg:col-span-5 flex flex-col gap-3">
                {/* League Standings Side Widget */}
                {stageData && (
                  <LeagueStandingsSideWidget
                    leagueDisplayName={leagueDisplayName}
                    year={year}
                    rows={scaledLeagueTable}
                    rankMovement={rankMovement}
                    onOpenFullTable={handleOpenLeagueTab}
                  />
                )}

                {/* Domestic Cup Side Widget (only when club is eligible) */}
                {stageData && isQualifiedForCup && (
                  <div className="paper-bg border border-[var(--border-color)] rounded-xl p-4 shadow-sm flex flex-col gap-2.5">
                    <div className="flex items-center justify-between gap-2 border-b border-[var(--border-color)] pb-2.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <CompetitionLogo competitionName={stageData.domesticCup.name} year={year} className="w-5 h-5 object-contain shrink-0" />
                        <span className="font-sans text-xs font-bold text-[var(--text-primary)] truncate">
                          {stageData.domesticCup.name}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab("cup")}
                        className="text-xs text-orange-600 dark:text-orange-400 hover:underline font-sans font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Bracket →
                      </button>
                    </div>

                    <div className="flex items-center justify-between text-[11px] font-sans text-[var(--text-muted)]">
                      <span>Latest Knockout Ties</span>
                      <span className="font-semibold text-amber-700 dark:text-amber-400 whitespace-nowrap">
                        {stageFactor < 0.2 ? "Draw Scheduled" : stageFactor < 0.9 ? "Tournament Active" : stageData.domesticCup.playerReachedStage}
                      </span>
                    </div>

                    {(stageData.domesticCup.bracket[stageData.domesticCup.currentStage] ||
                      stageData.domesticCup.bracket["F"] ||
                      stageData.domesticCup.bracket["SF"] ||
                      Object.values(stageData.domesticCup.bracket).slice(-1)[0] ||
                      []).slice(0, 2).map((m, idx) => (
                      <div
                        key={idx}
                        className={`p-2.5 rounded-lg border text-xs font-sans flex flex-col gap-1 ${
                          m.isPlayerMatch
                            ? "bg-amber-500/12 border-amber-500/60 font-bold"
                            : "paper-darker border-[var(--border-color)]"
                        }`}
                      >
                        <div className="flex justify-between gap-2">
                          <span className={`truncate ${m.winner === m.home ? "font-bold text-emerald-700 dark:text-emerald-400" : "text-[var(--text-muted)]"}`}>
                            {m.home}
                          </span>
                          <span className="font-mono font-bold tabular-nums shrink-0 text-[var(--text-primary)]">
                            {m.homeScore}{m.decidedBy === "PENS" && m.homePens != null ? ` (${m.homePens}p)` : ""}
                          </span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className={`truncate ${m.winner === m.away ? "font-bold text-emerald-700 dark:text-emerald-400" : "text-[var(--text-muted)]"}`}>
                            {m.away}
                          </span>
                          <span className="font-mono font-bold tabular-nums shrink-0 text-[var(--text-primary)]">
                            {m.awayScore}{m.decidedBy === "PENS" && m.awayPens != null ? ` (${m.awayPens}p)` : ""}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Qualified Continental Competition Side Widget */}
                {stageData?.ucl && isQualifiedForContinental && (() => {
                  const playerSwissRow = scaledUclTable.find((t) => t.isPlayerTeam);
                  const topSwissRows = scaledUclTable.slice(0, playerSwissRow && playerSwissRow.rank > 5 ? 4 : 5);
                  const playerGroup = scaledUclGroups.find((g) => g.teams.some((t) => t.isPlayerTeam)) || scaledUclGroups[0];
                  const statusLabel =
                    stageFactor === 0
                      ? "Qualified"
                      : stageFactor < 0.75
                      ? stageData.ucl.format === "SWISS_36"
                        ? "League Phase"
                        : "Group Stage"
                      : stageData.ucl.playerReachedStage;

                  return (
                    <div
                      className={`bg-gradient-to-br ${
                        stageData.ucl.themeColor?.headerGradient ||
                        "from-slate-950 via-indigo-950 to-blue-950"
                      } border border-white/15 rounded-xl p-4 shadow-md text-white flex flex-col gap-3`}
                    >
                      <div className="flex items-center justify-between gap-2 border-b border-white/15 pb-2.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-white/10 border border-white/15 p-1 flex items-center justify-center shrink-0">
                            <CompetitionLogo competitionName={stageData.ucl.name} year={year} className="w-full h-full object-contain" />
                          </div>
                          <div className="min-w-0">
                            <div className="font-sans text-xs font-bold text-white truncate">
                              {stageData.ucl.name}
                            </div>
                            <div className="text-[11px] font-medium text-sky-200/90 whitespace-nowrap">
                              {statusLabel}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveTab("ucl")}
                          className="text-xs font-sans font-semibold text-sky-300 hover:text-white hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Full Table →
                        </button>
                      </div>

                      {stageData.ucl.format === "SWISS_36" && scaledUclTable.length > 0 ? (
                        <div className="text-xs space-y-1">
                          <div className="flex justify-between text-[10px] font-sans font-semibold uppercase tracking-wider text-slate-300 border-b border-white/15 pb-1.5">
                            <span>League Phase Top Clubs</span>
                            <span>Pts</span>
                          </div>
                          {topSwissRows.map((t, idx) => (
                            <div
                              key={`${t.name}-${idx}`}
                              className={`flex items-center justify-between gap-2 py-1 px-1.5 rounded ${
                                t.isPlayerTeam
                                  ? "bg-white/15 text-amber-300 font-bold"
                                  : "text-slate-100"
                              }`}
                            >
                              <span className="truncate flex items-center gap-2">
                                <span className="font-mono text-[11px] text-slate-400 tabular-nums w-5 shrink-0">
                                  #{t.rank}
                                </span>
                                <span className="truncate font-medium">
                                  {t.name}
                                  {t.isPlayerTeam && " · You"}
                                </span>
                              </span>
                              <span className="font-mono font-bold tabular-nums text-white shrink-0">
                                {t.points}
                              </span>
                            </div>
                          ))}
                          {playerSwissRow && playerSwissRow.rank > 5 && (
                            <>
                              <div className="text-center text-[10px] text-slate-400 tracking-widest leading-none py-0.5">
                                ···
                              </div>
                              <div className="flex items-center justify-between gap-2 py-1 px-1.5 rounded bg-white/15 text-amber-300 font-bold">
                                <span className="truncate flex items-center gap-2">
                                  <span className="font-mono text-[11px] text-amber-200 tabular-nums w-5 shrink-0">
                                    #{playerSwissRow.rank}
                                  </span>
                                  <span className="truncate">{playerSwissRow.name} · You</span>
                                </span>
                                <span className="font-mono font-bold tabular-nums text-white shrink-0">
                                  {playerSwissRow.points}
                                </span>
                              </div>
                            </>
                          )}
                        </div>
                      ) : stageData.ucl.format === "GROUPS_32" && playerGroup ? (
                        <div className="text-xs space-y-1">
                          <div className="flex justify-between text-[10px] font-sans font-semibold uppercase tracking-wider text-slate-300 border-b border-white/15 pb-1.5">
                            <span>{playerGroup.groupName}</span>
                            <span>Pts</span>
                          </div>
                          {playerGroup.teams.map((t, idx) => (
                            <div
                              key={`${t.name}-${idx}`}
                              className={`flex items-center justify-between gap-2 py-1 px-1.5 rounded ${
                                t.isPlayerTeam
                                  ? "bg-white/15 text-amber-300 font-bold"
                                  : "text-slate-100"
                              }`}
                            >
                              <span className="truncate flex items-center gap-2">
                                <span className="font-mono text-[11px] text-slate-400 tabular-nums w-5 shrink-0">
                                  #{t.rank}
                                </span>
                                <span className="truncate font-medium">
                                  {t.name}
                                  {t.isPlayerTeam && " · You"}
                                </span>
                              </span>
                              <span className="font-mono font-bold tabular-nums text-white shrink-0">
                                {t.points}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-xs text-slate-200 font-sans">
                          {stageFactor === 0
                            ? "Qualified · Opening knockout fixtures scheduled"
                            : stageData.ucl.winner && stageFactor >= 0.95
                            ? `Champions: ${stageData.ucl.winner}`
                            : `Knockout Round · ${stageData.ucl.playerReachedStage}`}
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: STAGE DECISIONS INTERVIEW & STRATEGY PANEL */}
        {activeTab === "decisions" && (() => {
          const stageMeta =
            stageData?.stageMeta && stageData.stageMeta.length === 5
              ? stageData.stageMeta
              : [
                  { num: 1 as const, period: "Aug – Oct", title: "Early Campaign" },
                  {
                    num: 2 as const,
                    period: "Nov – Dec",
                    title: isQualifiedForCup ? "Autumn & Cup" : "Autumn Schedule",
                  },
                  { num: 3 as const, period: "Jan – Feb", title: "Winter Crunch" },
                  { num: 4 as const, period: "Mar – Apr", title: "Title Race" },
                  { num: 5 as const, period: "May – Jun", title: "Season Finale" },
                ];
          const activeMeta = stageMeta[focusedDecisionStage - 1] || stageMeta[0];
          const focusedOptions = getStageDecisionsForPosition(focusedDecisionStage, playerPosition);
          const focusedSelectedId = selectedDecisions[focusedDecisionStage];
          const focusedSelectedOpt =
            focusedOptions.find((o) => o.id === focusedSelectedId) || focusedOptions[0];
          const isFocusedPastLocked = focusedDecisionStage < currentStageNumber;
          const isFocusedFutureHalfLocked = simMode === "first" && focusedDecisionStage > 2;
          const isFocusedLocked = isFocusedPastLocked || isFocusedFutureHalfLocked;

          return (
            <div className="flex-1 flex flex-col gap-4 panel-enter">
              {/* Clean Header */}
              <div className="border-b border-[var(--border-color)] pb-3 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-sans text-xs font-bold mb-1">
                    <Compass className="w-4 h-4 shrink-0" />
                    <span>
                      Seasonal Stage Tactical Planner · {roleLabel}{playerPosition ? ` (${playerPosition})` : ""}
                    </span>
                  </div>
                  <h3 className="text-xl md:text-2xl font-bold font-display text-[var(--text-primary)] tracking-tight">
                    Stage Decisions & Tactical Focuses
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] font-sans mt-0.5">
                    Tailored to your position. Active &amp; upcoming stages within this half shape your simulated stats; completed stages lock once played.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab("broadcast")}
                  className="self-start sm:self-auto px-3 py-1.5 rounded-lg paper-darker border border-[var(--border-color)] hover:border-blue-500/50 text-xs font-semibold text-[var(--text-primary)] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  ← Back to Match Feed
                </button>
              </div>

              {/* 5-Stage Interactive Roadmap Stepper */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                {stageMeta.map((s) => {
                  const isFocused = focusedDecisionStage === s.num;
                  const isCurrentLive = currentStageNumber === s.num;
                  const isCompleted = s.num < currentStageNumber;
                  const isFutureHalf = simMode === "first" && s.num > 2;
                  const stageOpts = getStageDecisionsForPosition(s.num, playerPosition);
                  const chosen =
                    stageOpts.find((o) => o.id === selectedDecisions[s.num]) || stageOpts[0];

                  return (
                    <button
                      type="button"
                      key={s.num}
                      onClick={() => setFocusedDecisionStage(s.num)}
                      className={`text-left p-3 rounded-xl border transition-all flex flex-col justify-between gap-2 cursor-pointer ${
                        isFocused
                          ? "bg-amber-500/10 border-amber-500 ring-1 ring-amber-500/35 shadow-sm"
                          : isCompleted || isFutureHalf
                          ? "paper-bg border-[var(--border-color)] opacity-75 hover:opacity-100 hover:border-amber-500/30"
                          : "paper-bg border-[var(--border-color)] hover:border-amber-500/40"
                      }`}
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center justify-between gap-1 text-[11px] font-sans">
                          <span
                            className={`font-bold ${
                              isFocused
                                ? "text-amber-700 dark:text-amber-300"
                                : "text-[var(--text-muted)]"
                            }`}
                          >
                            Stage {s.num} · {s.period}
                          </span>
                          {isCurrentLive ? (
                            <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                              Active
                            </span>
                          ) : isCompleted ? (
                            <span className="inline-flex items-center gap-0.5 text-[10px] font-medium text-[var(--text-faint)] whitespace-nowrap">
                              <Lock className="w-2.5 h-2.5" />
                              Locked
                            </span>
                          ) : isFutureHalf ? (
                            <span className="text-[10px] font-medium text-[var(--text-faint)] whitespace-nowrap">
                              2nd Half
                            </span>
                          ) : null}
                        </div>
                        <div className="text-xs font-bold font-sans text-[var(--text-primary)] truncate">
                          {s.title}
                        </div>
                      </div>

                      {chosen && (
                        <div className="pt-2 border-t border-[var(--border-color)]/70 text-[11px] font-medium text-[var(--text-secondary)] truncate">
                          {chosen.title}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Selected Stage Detail Editor */}
              <div className="paper-bg border border-[var(--border-color)] rounded-xl p-4 sm:p-5 shadow-sm flex flex-col gap-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--border-color)] pb-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-sans text-[var(--text-muted)]">
                      <span className="font-bold text-amber-600 dark:text-amber-400">
                        Stage {activeMeta.num} of 5
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{activeMeta.period}</span>
                      {focusedDecisionStage === currentStageNumber ? (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                            Currently Simulating
                          </span>
                        </>
                      ) : isFocusedPastLocked ? (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 font-semibold text-[var(--text-muted)]">
                            <Lock className="w-3 h-3" />
                            Completed &amp; Locked
                          </span>
                        </>
                      ) : isFocusedFutureHalfLocked ? (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 font-semibold text-indigo-600 dark:text-indigo-400">
                            <Lock className="w-3 h-3" />
                            Opens in Second Half
                          </span>
                        </>
                      ) : null}
                    </div>
                    <h4 className="text-lg font-display font-bold text-[var(--text-primary)] mt-0.5">
                      {activeMeta.title} — {isFocusedLocked ? "Recorded Tactical Focus" : "Select Tactical Focus"}
                    </h4>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={focusedDecisionStage <= 1}
                      onClick={() => setFocusedDecisionStage((s) => Math.max(1, s - 1))}
                      className="px-2.5 py-1.5 rounded-lg paper-darker border border-[var(--border-color)] text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-40 disabled:pointer-events-none flex items-center gap-1 whitespace-nowrap cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span>Prev</span>
                    </button>
                    <button
                      type="button"
                      disabled={focusedDecisionStage >= 5}
                      onClick={() => setFocusedDecisionStage((s) => Math.min(5, s + 1))}
                      className="px-2.5 py-1.5 rounded-lg paper-darker border border-[var(--border-color)] text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-40 disabled:pointer-events-none flex items-center gap-1 whitespace-nowrap cursor-pointer"
                    >
                      <span>Next</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {focusedOptions.map((opt) => {
                    const isSel = focusedSelectedId === opt.id;

                    return (
                      <button
                        type="button"
                        key={opt.id}
                        disabled={isFocusedLocked}
                        onClick={() => handleSelectDecision(focusedDecisionStage, opt)}
                        className={`text-left p-4 rounded-xl border transition-colors flex flex-col justify-between gap-2 ${
                          isFocusedLocked
                            ? isSel
                              ? "bg-amber-500/10 border-amber-500/60 opacity-90 cursor-not-allowed"
                              : "paper-darker border-[var(--border-color)] opacity-55 cursor-not-allowed"
                            : isSel
                            ? "bg-amber-500/10 border-amber-500 shadow-xs cursor-pointer"
                            : "paper-darker border-[var(--border-color)] hover:border-amber-500/50 cursor-pointer"
                        }`}
                      >
                        <div className="flex items-baseline justify-between gap-3 w-full">
                          <div className="text-sm font-bold font-sans text-[var(--text-primary)] leading-snug">
                            {opt.title}
                          </div>

                          {isSel && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300 whitespace-nowrap shrink-0">
                              {isFocusedLocked && <Lock className="w-3 h-3" />}
                              <span>{isFocusedLocked ? "Locked" : "Active"}</span>
                            </span>
                          )}
                        </div>

                        <div className="text-xs font-mono">
                          {renderEffectSegments(opt.effectText)}
                        </div>

                        <p className="text-xs font-sans text-[var(--text-muted)] leading-relaxed">
                          {opt.commentaryLine}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {focusedSelectedOpt && (
                  <div className="pt-2 border-t border-[var(--border-color)] flex flex-wrap items-center justify-between gap-2 text-xs font-sans text-[var(--text-muted)]">
                    <span>
                      {isFocusedLocked ? `Recorded for Stage ${focusedDecisionStage}:` : `Active for Stage ${focusedDecisionStage}:`}{" "}
                      <strong className="text-[var(--text-primary)]">{focusedSelectedOpt.title}</strong>
                    </span>
                    <span>{renderEffectSegments(focusedSelectedOpt.effectText)}</span>
                  </div>
                )}
              </div>
            </div>
          );
        })()}

        {/* TAB 3: LEAGUE TABLE */}
        {activeTab === "league" && (
          <FullLeagueStandingsTab
            leagueDisplayName={leagueDisplayName}
            year={year}
            isTopDiv={isTopDiv}
            rows={scaledLeagueTable}
            showFinalStatus={currentPartIndex === 4}
          />
        )}

        {/* TAB 4: DOMESTIC CUP */}
        {activeTab === "cup" && isQualifiedForCup && stageData?.domesticCup && (() => {
          const cupRoundUnlock: Record<string, number> = {
            R16: 0.20,
            QF: 0.45,
            SF: 0.70,
            F: 0.90,
          };
          const cupEntries = Object.entries(stageData.domesticCup.bracket);
          const unlockedCupCount = cupEntries.filter(([s]) => stageFactor >= (cupRoundUnlock[s] ?? 0.2)).length;
          const isCupComplete = stageFactor >= 0.90;
          const visibleCupStatus = !isCupComplete
            ? unlockedCupCount === 0
              ? "Draw Scheduled"
              : "Tournament Active"
            : stageData.domesticCup.playerReachedStage;

          return (
            <div className="flex-1 flex flex-col gap-3 panel-enter">
              <div className="paper-bg border border-[var(--border-color)] p-4 rounded-xl shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-amber-500/10 p-2 flex items-center justify-center border border-amber-500/20">
                    <CompetitionLogo competitionName={stageData.domesticCup.name || "FA Cup"} year={year} className="w-full h-full object-contain" />
                  </div>
                  <div>
                    <h3 className="text-xl font-black font-display tracking-tight text-[var(--text-primary)] uppercase flex items-center gap-2">
                      {stageData.domesticCup.name || "Domestic Cup"}
                    </h3>
                    <p className="text-xs text-[var(--text-muted)] font-mono">
                      Knockout Cup Tournament · {unlockedCupCount}/{cupEntries.length} Rounds Played
                    </p>
                  </div>
                </div>
                <div className="text-xs font-mono font-bold text-amber-500 bg-amber-500/10 px-3 py-1.5 rounded-lg border border-amber-500/20 whitespace-nowrap">
                  Status: {visibleCupStatus}
                </div>
              </div>

              {unlockedCupCount === 0 ? (
                <div className="paper-darker border border-amber-500/25 rounded-xl p-6 text-center font-mono">
                  <div className="text-2xl mb-2">🏆 ⏳</div>
                  <h4 className="text-sm font-bold text-amber-500 uppercase tracking-wide mb-1">
                    {stageData.domesticCup.name} Draw Awaits
                  </h4>
                  <p className="text-xs text-[var(--text-muted)] max-w-md mx-auto">
                    Round of 16 knockout ties begin once the autumn cup schedule kicks off in Stage 2.
                  </p>
                </div>
              ) : (
                <div className="paper-darker border border-[var(--border-color)] rounded-xl p-4">
                  <TournamentBracketView
                    brackets={stageData.domesticCup.bracket}
                    variant="club"
                    accent="amber"
                    userTeam={clubName}
                    year={year}
                    finalTitle="Cup Final"
                    isRoundUnlocked={(stageName) => stageFactor >= (cupRoundUnlock[stageName] ?? 0.2)}
                  />
                </div>
              )}
            </div>
          );
        })()}

        {/* TAB 5: CHAMPIONS LEAGUE / EUROPA LEAGUE / CONFERENCE LEAGUE / LIBERTADORES */}
        {activeTab === "ucl" && isQualifiedForContinental && stageData?.ucl && (() => {
          const isStraightKo = stageData.ucl.format === "EUROPEAN_CUP";
          const effectiveUclTab: "table" | "knockout" = isStraightKo ? "knockout" : activeUclTab;
          const uclKoUnlock: Record<string, number> = isStraightKo
            ? { R32: 0.15, R16: 0.35, QF: 0.58, SF: 0.78, F: 0.92 }
            : { PLAYOFFS: 0.50, R16: 0.62, QF: 0.75, SF: 0.85, F: 0.94 };
          const koEntries = Object.entries(stageData.ucl.knockoutBrackets || {});
          const hasAnyKoUnlocked = koEntries.some(([s]) => stageFactor >= (uclKoUnlock[s] ?? 0.65));

          return (
            <div className="flex-1 flex flex-col gap-3 panel-enter">
              <div className={`bg-gradient-to-r ${stageData.ucl.themeColor?.headerGradient || "from-slate-950 via-indigo-950 to-blue-950"} border border-white/20 p-4 sm:p-5 rounded-2xl shadow-lg text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-3 relative overflow-hidden`}>
                <div className="flex items-center gap-4 relative z-10">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-black/40 border border-white/20 p-2 flex items-center justify-center shrink-0">
                    <CompetitionLogo competitionName={stageData.ucl.name} year={year} className="w-full h-full object-contain" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-[10px] font-black uppercase font-mono tracking-widest ${stageData.ucl.themeColor?.badgeBg || "bg-purple-500/20 text-purple-300 border-purple-500/30"} px-2 py-0.5 rounded border`}>
                        {stageData.ucl.shortName || "CONTINENTAL"}
                      </span>
                      <span className="text-xs font-mono text-cyan-300 font-bold">
                        {stageData.ucl.isPlayerInUcl ? "QUALIFIED ★" : "CONTINENTAL FOOTBALL"}
                      </span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-black font-display tracking-tight uppercase text-white mt-0.5">
                      {stageData.ucl.name}
                    </h3>
                    <p className="text-xs text-slate-200/80 font-mono">
                      Format: {stageData.ucl.format === "SWISS_36"
                        ? "Swiss League Phase (36 Qualified Teams)"
                        : stageData.ucl.format === "EUROPEAN_CUP"
                          ? "Two-Legged Straight Knockout Cup"
                          : "32-Team Group Stage (8 Groups of 4)"}
                    </p>
                  </div>
                </div>

                {!isStraightKo && (
                  <div className="flex items-center gap-2 font-mono text-xs relative z-10 bg-black/35 p-1.5 rounded-xl border border-purple-500/30 w-full sm:w-auto">
                    <button
                      onClick={() => setActiveUclTab("table")}
                      className={`min-h-[40px] flex-1 sm:flex-none justify-center px-4 py-2 rounded-lg font-bold transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                        effectiveUclTab === "table" ? "bg-purple-600 text-white" : "text-purple-200 hover:text-white"
                      }`}
                    >
                      <ListOrdered className="w-3.5 h-3.5" />
                      <span>{stageData.ucl.format === "SWISS_36" ? "League Phase" : "Group Stage"}</span>
                    </button>
                    <button
                      onClick={() => setActiveUclTab("knockout")}
                      className={`min-h-[40px] flex-1 sm:flex-none justify-center px-4 py-2 rounded-lg font-bold transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                        effectiveUclTab === "knockout" ? "bg-purple-600 text-white" : "text-purple-200 hover:text-white"
                      }`}
                    >
                      <Trophy className="w-3.5 h-3.5" />
                      <span>Knockout Rounds</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Swiss Table (All 36 Clubs) */}
              {effectiveUclTab === "table" && stageData.ucl.format === "SWISS_36" && stageData.ucl.swissTable && (
                <ContinentalSwissTable rows={scaledUclTable} />
              )}

              {/* Classic 32-Team Group Stage (8 Groups A-H) */}
              {effectiveUclTab === "table" && stageData.ucl.format === "GROUPS_32" && scaledUclGroups.length > 0 && (
                <ContinentalGroupsGrid groups={scaledUclGroups} />
              )}

              {/* Continental Knockout Brackets (Progressive Stage Reveal) */}
              {effectiveUclTab === "knockout" && (
                !hasAnyKoUnlocked ? (
                  <div className="paper-darker border border-purple-500/30 rounded-xl p-6 text-center font-mono">
                    <div className="text-2xl mb-2">🌍 ⏳</div>
                    <h4 className="text-sm font-bold text-purple-400 uppercase tracking-wide mb-1">
                      {isStraightKo
                        ? `${stageData.ucl.name} Opening Ties Begin in Autumn`
                        : "Continental Knockout Phase Begins After League / Group Stage"}
                    </h4>
                    <p className="text-xs text-[var(--text-muted)] max-w-md mx-auto">
                      {stageFactor === 0
                        ? "Pre-season draws are underway. Advance to begin continental fixtures."
                        : "Group / League Phase fixtures are currently underway. Knockout brackets unlock as each round completes."}
                    </p>
                  </div>
                ) : (
                  <div className="paper-darker border border-[var(--border-color)] rounded-xl p-4">
                    <TournamentBracketView
                      brackets={stageData.ucl.knockoutBrackets || {}}
                      variant="club"
                      accent="violet"
                      userTeam={clubName}
                      year={year}
                      finalTitle={`${stageData.ucl.shortName || "Final"} Final`}
                      isRoundUnlocked={(stageName) => stageFactor >= (uclKoUnlock[stageName] ?? 0.65)}
                    />
                  </div>
                )
              )}
            </div>
          );
        })()}
      </div>

      {/* Manual Advancement Footer */}
      {(onNextStage || onFinishSim) && (
        <div className="border-t border-[var(--border-color)] bg-[var(--bg-primary)] px-3.5 py-2.5 flex flex-col sm:flex-row items-center justify-between gap-2 z-10 shrink-0">
          <div className="text-[11px] sm:text-xs font-mono text-[var(--text-muted)] text-center sm:text-left tabular-nums">
            {simProgress < 100
              ? `Stage ${currentStageNumber}/5 · ${simPeriod}`
              : "Stage fixtures completed. Ready to continue."}
          </div>
          <button
            type="button"
            onClick={() => {
              if (onNextStage) {
                onNextStage();
              } else if (onFinishSim) {
                onFinishSim();
              }
            }}
            className="w-full sm:w-auto px-5 py-2 bg-indigo-600 hover:bg-indigo-500 active:scale-[0.99] text-white font-bold rounded-lg shadow-sm font-sans uppercase tracking-wider text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            {simProgress < 100 ? "Simulate Next Fixture / Stage →" : "Continue to Season Hub / Review →"}
          </button>
        </div>
      )}
    </div>
  );
};
