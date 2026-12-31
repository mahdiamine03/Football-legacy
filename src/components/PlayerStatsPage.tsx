import React, { useMemo, useState } from "react";
import { CustomPlayer, JourneyState, SeasonResult } from "../types";
import { getLeagueBroadcastTheme, getTopScorerAwardName } from "../utils/leagueBroadcastThemes";
import { buildSeasonLeaderboards, getSeasonStatLeaders, LeaderboardEntry } from "../utils/statLeaders";
import { StatLeaderBadge, StatLeaderStrip } from "./StatLeaderBadge";
import { CompetitionLogo } from "./CompetitionLogo";
import { ClubLogo } from "./ClubLogo";
import { getNationFlagUrl } from "../utils/logos";
import {
  BarChart2,
  Crown,
  Trophy,
  Globe,
  Shield,
  Sparkles,
  Target,
  TrendingUp,
  ArrowUpDown,
  Award,
} from "lucide-react";

interface PlayerStatsPageProps {
  player: CustomPlayer;
  state: JourneyState;
}

type SortKey = "year" | "matches" | "goals" | "assists" | "ga" | "rating";
type BoardKey = "goals" | "assists" | "ga" | "rating" | "cleanSheets";

export const PlayerStatsPage: React.FC<PlayerStatsPageProps> = ({ player, state }) => {
  const seasons = useMemo(
    () => (state.careerSeasons || player.careerSeasons || []).filter(Boolean) as SeasonResult[],
    [state.careerSeasons, player.careerSeasons]
  );

  const latestSeason = seasons.length > 0 ? seasons[seasons.length - 1] : null;
  const currentClubName = typeof state.club === "object" ? state.club?.name || "Club" : String(state.club || "Club");
  const currentLeagueName =
    typeof state.club === "object"
      ? state.club?.league || latestSeason?.league || "Premier League"
      : latestSeason?.league || "Premier League";

  const theme = useMemo(
    () => getLeagueBroadcastTheme(currentLeagueName, state.year),
    [currentLeagueName, state.year]
  );

  const [selectedBoard, setSelectedBoard] = useState<BoardKey>("goals");
  const [sortKey, setSortKey] = useState<SortKey>("year");
  const [sortDesc, setSortDesc] = useState<boolean>(true);
  const [selectedSeasonIdx, setSelectedSeasonIdx] = useState<number>(Math.max(0, seasons.length - 1));

  const inspectedSeason = seasons[selectedSeasonIdx] || latestSeason;
  const leaderboards = useMemo(
    () => buildSeasonLeaderboards(inspectedSeason, player.name || "Player", inspectedSeason?.club || currentClubName),
    [inspectedSeason, player.name, currentClubName]
  );

  const totals = useMemo(() => {
    let matches = 0;
    let goals = 0;
    let assists = 0;
    let cleanSheets = 0;
    let natMatches = 0;
    let natGoals = 0;
    let natAssists = 0;
    let trophies = 0;
    let goldenBoots = 0;
    let ratingSum = 0;
    let ratingWeight = 0;
    let leaderSeasons = 0;
    let peakGoals = 0;
    let peakAssists = 0;

    for (const s of seasons) {
      const m = s.matches ?? s.appearances ?? 0;
      const g = s.goals || 0;
      const a = s.assists || 0;
      matches += m;
      goals += g;
      assists += a;
      cleanSheets += s.cleanSheets || 0;
      natMatches += s.nationalMatches || 0;
      natGoals += s.nationalGoals || 0;
      natAssists += s.nationalAssists || 0;
      trophies += s.trophies?.length || 0;
      if (g > peakGoals) peakGoals = g;
      if (a > peakAssists) peakAssists = a;
      if (m > 0 && s.averageRating) {
        ratingSum += s.averageRating * m;
        ratingWeight += m;
      }
      const signals = getSeasonStatLeaders(s);
      if (signals.length > 0) leaderSeasons++;
      if (signals.some((sig) => sig.id === "goals")) goldenBoots++;
    }

    return {
      matches,
      goals,
      assists,
      ga: goals + assists,
      cleanSheets,
      natMatches,
      natGoals,
      natAssists,
      trophies,
      goldenBoots,
      leaderSeasons,
      avgRating: ratingWeight > 0 ? (ratingSum / ratingWeight).toFixed(2) : "—",
      gPerGame: matches > 0 ? (goals / matches).toFixed(2) : "0.00",
      peakGoals,
      peakAssists,
    };
  }, [seasons]);

  const sortedSeasons = useMemo(() => {
    const list = seasons.map((s, originalIdx) => ({ s, originalIdx }));
    list.sort((a, b) => {
      const val = (item: SeasonResult) => {
        if (sortKey === "year") return item.year || 0;
        if (sortKey === "matches") return item.matches ?? item.appearances ?? 0;
        if (sortKey === "goals") return item.goals || 0;
        if (sortKey === "assists") return item.assists || 0;
        if (sortKey === "ga") return (item.goals || 0) + (item.assists || 0);
        return item.averageRating || 0;
      };
      return sortDesc ? val(b.s) - val(a.s) : val(a.s) - val(b.s);
    });
    return list;
  }, [seasons, sortKey, sortDesc]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDesc(!sortDesc);
    else {
      setSortKey(key);
      setSortDesc(true);
    }
  };

  const scorerAwardTitle = getTopScorerAwardName(
    inspectedSeason?.league || currentLeagueName,
    inspectedSeason?.year || state.year
  );

  const boardTabs: { id: BoardKey; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "goals", label: scorerAwardTitle, icon: Crown },
    { id: "assists", label: "Assists", icon: Sparkles },
    { id: "ga", label: "G + A", icon: TrendingUp },
    { id: "rating", label: "Avg Rating", icon: Target },
    { id: "cleanSheets", label: "Clean Sheets", icon: Shield },
  ];

  const activeBoardRows: LeaderboardEntry[] = leaderboards[selectedBoard] || [];
  const playerBoardEntry = activeBoardRows.find((r) => r.isPlayer);
  const topBoardEntry = activeBoardRows[0];
  const isLeadingActiveBoard = Boolean(playerBoardEntry && playerBoardEntry.rank === 1);

  return (
    <div className="space-y-4">
      {/* Official Era League-Branded Hero Header */}
      <div
        className="rounded-2xl overflow-hidden border shadow-lg"
        style={{ background: theme.headerGradient, borderColor: theme.borderColor }}
      >
        <div className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-black/30 border border-white/15 p-2 flex items-center justify-center shrink-0">
              <CompetitionLogo
                competitionName={theme.leagueDisplay}
                year={state.year}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded border ${theme.badgeStyle}`}>
                  {theme.eraLabel}
                </span>
                <span className="text-[11px] font-bold text-white/80 flex items-center gap-1.5">
                  <img
                    src={getNationFlagUrl(player.nation)}
                    alt={player.nation}
                    className="w-4 h-3 rounded-[2px] object-cover border border-white/20"
                  />
                  {player.nation}
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white truncate">
                {player.name} — Player Stats Hub
              </h2>
              <p className="text-xs text-white/75 flex flex-wrap items-center gap-2 mt-0.5">
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <ClubLogo clubName={currentClubName} year={state.year} className="w-4 h-4 object-contain" />
                  {currentClubName}
                </span>
                <span>·</span>
                <span>{theme.leagueDisplay}</span>
                <span>·</span>
                <span className="font-mono">{player.position} · {state.ovr || player.ovr} OVR</span>
              </p>
            </div>
          </div>

          <div className="flex flex-col items-start lg:items-end gap-2 shrink-0">
            {leaderboards.activeSignals.length > 0 ? (
              <>
                <span className="text-[10px] font-black uppercase tracking-widest text-amber-300 flex items-center gap-1">
                  <Crown className="w-3.5 h-3.5" /> Active League Leader Signs
                </span>
                <StatLeaderStrip signals={leaderboards.activeSignals} />
              </>
            ) : (
              <span className="text-xs font-semibold text-white/75 bg-black/25 border border-white/10 rounded-lg px-3 py-1.5">
                {seasons.length === 0
                  ? "Play your first season to unlock stat leaderboards"
                  : "Push into #1 spot to earn League Leader signs"}
              </span>
            )}
          </div>
        </div>

        {/* Career Totals Strip */}
        <div className="grid grid-cols-3 sm:grid-cols-6 divide-x divide-y sm:divide-y-0 divide-white/10 bg-black/30 border-t border-white/10 tabular-nums">
          {[
            { label: "Club Apps", value: totals.matches, color: "text-white" },
            { label: "Club Goals", value: totals.goals, color: "text-emerald-300" },
            { label: "Club Assists", value: totals.assists, color: "text-sky-300" },
            { label: "Clean Sheets", value: totals.cleanSheets, color: "text-amber-200" },
            { label: "Avg Rating", value: totals.avgRating, color: "text-purple-200" },
            { label: "Intl Caps / G", value: `${totals.natMatches} / ${totals.natGoals}`, color: "text-cyan-200" },
          ].map((stat) => (
            <div key={stat.label} className="px-3 py-2.5 text-center">
              <div className="text-[9px] font-bold uppercase tracking-wider text-white/60">{stat.label}</div>
              <div className={`text-sm sm:text-base font-black font-mono ${stat.color}`}>{stat.value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Summary Milestones Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="paper-bg border border-[var(--border-color)] rounded-xl p-3.5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Crown className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">Top Scorer Titles</div>
            <div className="text-lg font-black font-mono text-[var(--text-primary)] tabular-nums">{totals.goldenBoots}</div>
          </div>
        </div>
        <div className="paper-bg border border-[var(--border-color)] rounded-xl p-3.5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">Goals / Game</div>
            <div className="text-lg font-black font-mono text-[var(--text-primary)] tabular-nums">{totals.gPerGame}</div>
          </div>
        </div>
        <div className="paper-bg border border-[var(--border-color)] rounded-xl p-3.5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">Leader Seasons</div>
            <div className="text-lg font-black font-mono text-[var(--text-primary)] tabular-nums">{totals.leaderSeasons}</div>
          </div>
        </div>
        <div className="paper-bg border border-[var(--border-color)] rounded-xl p-3.5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">Career Trophies</div>
            <div className="text-lg font-black font-mono text-[var(--text-primary)] tabular-nums">{totals.trophies}</div>
          </div>
        </div>
      </div>

      {/* Main Split: League Stat Leaderboards + Season Breakdown */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* League Leaderboards */}
        <div className="xl:col-span-5 paper-bg border border-[var(--border-color)] rounded-xl overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-[var(--border-color)] flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-black uppercase tracking-wider text-[var(--text-primary)] flex items-center gap-1.5">
                <BarChart2 className="w-4 h-4 text-[var(--theme-accent)]" />
                League Stat Leaderboards
              </h3>
              <p className="text-[11px] text-[var(--text-muted)]">
                {inspectedSeason ? `${inspectedSeason.year} · ${inspectedSeason.league}` : `${state.year} · ${theme.leagueDisplay}`}
              </p>
            </div>
            {seasons.length > 1 && (
              <select
                value={selectedSeasonIdx}
                onChange={(e) => setSelectedSeasonIdx(Number(e.target.value))}
                className="text-xs font-bold paper-darker border border-[var(--border-color)] rounded-lg px-2 py-1 text-[var(--text-primary)] cursor-pointer"
                aria-label="Select season for leaderboard"
              >
                {seasons.map((s, idx) => (
                  <option key={`${s.year}-${idx}`} value={idx}>
                    {s.year} ({s.club})
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="px-3 pt-3 flex flex-wrap gap-1.5">
            {boardTabs.map((t) => {
              const Icon = t.icon;
              const active = selectedBoard === t.id;
              const leading = leaderboards.activeSignals.some(
                (s) => s.id === (t.id === "cleanSheets" ? "cleansheets" : t.id)
              );
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedBoard(t.id)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                    active
                      ? "bg-[var(--theme-accent)] text-white border-transparent"
                      : "paper-darker text-[var(--text-secondary)] border-[var(--border-color)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <Icon className="w-3 h-3 shrink-0" />
                  <span>{t.label}</span>
                  {leading && (
                    <Crown className={`w-3 h-3 shrink-0 ${active ? "text-amber-300" : "text-amber-500"}`} />
                  )}
                </button>
              );
            })}
          </div>

          {/* Leader Status Banner */}
          {inspectedSeason && playerBoardEntry && topBoardEntry && (
            <div className="mx-3 mt-3 px-3 py-2 rounded-lg border border-[var(--border-color)] paper-darker flex items-center justify-between gap-2 text-xs">
              {isLeadingActiveBoard ? (
                <span className="font-black text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                  <Crown className="w-4 h-4 shrink-0" />
                  LEADING THE LEAGUE — Ranked #1 ({playerBoardEntry.valueFormatted})
                </span>
              ) : (
                <span className="font-semibold text-[var(--text-secondary)]">
                  Ranked <strong className="text-[var(--text-primary)]">#{playerBoardEntry.rank}</strong> ·{" "}
                  {(topBoardEntry.value - playerBoardEntry.value).toFixed(selectedBoard === "rating" ? 2 : 0)} behind #1 ({topBoardEntry.name})
                </span>
              )}
            </div>
          )}

          <div className="p-3 space-y-1.5 flex-1">
            {!inspectedSeason ? (
              <div className="py-10 text-center text-xs text-[var(--text-muted)]">
                Complete a season to populate league rankings and compare against stars of the era.
              </div>
            ) : (
              activeBoardRows.map((entry) => (
                <div
                  key={`${selectedBoard}-${entry.name}-${entry.rank}`}
                  className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg border text-xs ${
                    entry.isPlayer
                      ? "bg-amber-500/12 border-amber-500/45 font-bold"
                      : "paper-darker border-[var(--border-color)]/60"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-5 h-5 rounded flex items-center justify-center text-[10px] font-black shrink-0 ${
                        entry.rank === 1
                          ? "bg-amber-400 text-slate-950"
                          : "bg-[var(--bg-primary)] text-[var(--text-muted)] border border-[var(--border-color)]"
                      }`}
                    >
                      {entry.rank}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className={`truncate ${entry.isPlayer ? "text-[var(--text-primary)] font-black" : "text-[var(--text-primary)]"}`}>
                          {entry.name}
                        </span>
                        {entry.rank === 1 && (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-700 dark:text-amber-300 border border-amber-500/40 text-[9px] font-black uppercase shrink-0">
                            <Crown className="w-2.5 h-2.5" /> Lead
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-[var(--text-muted)] truncate">{entry.club}</div>
                    </div>
                  </div>
                  <div className="text-sm font-black font-mono tabular-nums text-[var(--text-primary)] shrink-0">
                    {entry.valueFormatted}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Career Season-by-Season Table */}
        <div className="xl:col-span-7 paper-bg border border-[var(--border-color)] rounded-xl overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-[var(--border-color)] flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-black uppercase tracking-wider text-[var(--text-primary)] flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-emerald-500" />
                Season-by-Season Career Ledger
              </h3>
              <p className="text-[11px] text-[var(--text-muted)]">
                Peak: {totals.peakGoals}G / {totals.peakAssists}A · Click any column header to sort
              </p>
            </div>
            <span className="text-[11px] font-mono font-bold text-[var(--text-muted)] tabular-nums">
              {seasons.length} Season{seasons.length === 1 ? "" : "s"}
            </span>
          </div>

          {seasons.length === 0 ? (
            <div className="p-10 text-center text-xs text-[var(--text-muted)]">
              No completed seasons yet. Simulate your first campaign to see your official career stats ledger.
            </div>
          ) : (
            <div className="overflow-x-auto table-paint-contain">
              <table className="w-full text-xs">
                <thead>
                  <tr className="paper-darker border-b border-[var(--border-color)] text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    <th className="py-2.5 pl-3 pr-2 text-left">
                      <button type="button" onClick={() => toggleSort("year")} className="inline-flex items-center gap-1 cursor-pointer hover:text-[var(--text-primary)]">
                        Year <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    <th className="py-2.5 px-2 text-left">Club & Era League</th>
                    <th className="py-2.5 px-1.5 text-center">
                      <button type="button" onClick={() => toggleSort("matches")} className="inline-flex items-center gap-0.5 cursor-pointer hover:text-[var(--text-primary)]">
                        Apps
                      </button>
                    </th>
                    <th className="py-2.5 px-1.5 text-center">
                      <button type="button" onClick={() => toggleSort("goals")} className="inline-flex items-center gap-0.5 cursor-pointer hover:text-[var(--text-primary)]">
                        G
                      </button>
                    </th>
                    <th className="py-2.5 px-1.5 text-center">
                      <button type="button" onClick={() => toggleSort("assists")} className="inline-flex items-center gap-0.5 cursor-pointer hover:text-[var(--text-primary)]">
                        A
                      </button>
                    </th>
                    <th className="py-2.5 px-1.5 text-center">
                      <button type="button" onClick={() => toggleSort("ga")} className="inline-flex items-center gap-0.5 cursor-pointer hover:text-[var(--text-primary)]">
                        G+A
                      </button>
                    </th>
                    <th className="py-2.5 px-1.5 text-center">
                      <button type="button" onClick={() => toggleSort("rating")} className="inline-flex items-center gap-0.5 cursor-pointer hover:text-[var(--text-primary)]">
                        Avg
                      </button>
                    </th>
                    <th className="py-2.5 pr-3 pl-2 text-left">Leader Signs</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-color)]/60 tabular-nums">
                  {sortedSeasons.map(({ s, originalIdx }) => {
                    const m = s.matches ?? s.appearances ?? 0;
                    const g = s.goals || 0;
                    const a = s.assists || 0;
                    const signals = getSeasonStatLeaders(s);
                    const sTheme = getLeagueBroadcastTheme(s.league || currentLeagueName, s.year);
                    return (
                      <tr
                        key={`${s.year}-${s.club}-${originalIdx}`}
                        onClick={() => setSelectedSeasonIdx(originalIdx)}
                        className={`cursor-pointer ${
                          selectedSeasonIdx === originalIdx
                            ? "bg-amber-500/10"
                            : "hover:bg-[var(--bg-tertiary)]/40"
                        }`}
                      >
                        <td className="py-2.5 pl-3 pr-2 font-mono font-black text-[var(--text-primary)] whitespace-nowrap">
                          {s.year}
                        </td>
                        <td className="py-2.5 px-2 min-w-[160px]">
                          <div className="flex items-center gap-2">
                            <CompetitionLogo competitionName={sTheme.leagueDisplay} year={s.year} className="w-4 h-4 shrink-0" />
                            <div className="min-w-0">
                              <div className="font-bold text-[var(--text-primary)] truncate">{s.club}</div>
                              <div className="text-[10px] text-[var(--text-muted)] truncate">{sTheme.leagueDisplay}</div>
                            </div>
                          </div>
                        </td>
                        <td className="py-2.5 px-1.5 text-center font-mono text-[var(--text-secondary)]">{m}</td>
                        <td className="py-2.5 px-1.5 text-center font-mono font-bold text-emerald-700 dark:text-emerald-400">{g}</td>
                        <td className="py-2.5 px-1.5 text-center font-mono font-bold text-sky-700 dark:text-sky-400">{a}</td>
                        <td className="py-2.5 px-1.5 text-center font-mono font-black text-[var(--text-primary)]">{g + a}</td>
                        <td className="py-2.5 px-1.5 text-center font-mono font-bold text-[var(--theme-accent)]">
                          {(s.averageRating || 0).toFixed(2)}
                        </td>
                        <td className="py-2.5 pr-3 pl-2">
                          {signals.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {signals.slice(0, 2).map((sig) => (
                                <StatLeaderBadge key={sig.id} signal={sig} compact />
                              ))}
                              {signals.length > 2 && (
                                <span className="text-[9px] font-bold text-[var(--text-muted)] self-center">
                                  +{signals.length - 2}
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-[10px] text-[var(--text-faint)]">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
