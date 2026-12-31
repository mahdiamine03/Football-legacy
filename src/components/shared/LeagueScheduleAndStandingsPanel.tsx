import React, { useMemo, useState, useEffect } from "react";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Eye,
  Filter,
  Globe,
  Layers,
  Trophy,
} from "lucide-react";
import {
  getDivisionTierLabel,
  getSortedDivisionList,
  type LeagueSeasonSchedule,
  type ScheduledMatchFixture,
} from "../../engine/LeagueScheduleEngine";
import type { ScoutDate } from "../../types/scoutCareer";
import { getHistoricalLeagueSpec } from "../../utils/historicalCompetitions";
import { ClubLogo, preloadClubLogos } from "../ClubLogo";
import { CompetitionLogo } from "../CompetitionLogo";
import { getLeagueBroadcastTheme } from "../../utils/leagueBroadcastThemes";

const MONTH_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function formatShortDate(d: ScoutDate): string {
  return `${d.day} ${MONTH_SHORT[Math.max(0, Math.min(11, d.month - 1))]} ${d.year}`;
}

interface LeagueScheduleAndStandingsPanelProps {
  schedule: LeagueSeasonSchedule;
  currentDate: ScoutDate;
  defaultLeague?: string;
  selectedLeagueOverride?: string;
  onLeagueChange?: (league: string) => void;
  highlightedClubs?: Array<{ clubName: string; tag: string }>;
  onAttendScheduledFixture?: (fixture: ScheduledMatchFixture) => void;
  onInspectClubTactics?: (clubName: string) => void;
  attendButtonLabel?: string;
  accentColor?: "emerald" | "indigo";
}

const LeagueScheduleAndStandingsPanelInner: React.FC<
  LeagueScheduleAndStandingsPanelProps
> = ({
  schedule,
  currentDate,
  defaultLeague,
  selectedLeagueOverride,
  onLeagueChange,
  highlightedClubs = [],
  onAttendScheduledFixture,
  onInspectClubTactics,
  attendButtonLabel = "Attend",
  accentColor = "emerald",
}) => {
  const divisions = useMemo(() => getSortedDivisionList(schedule), [schedule]);

  const countries = useMemo(() => {
    const set = new Set<string>();
    divisions.forEach((d) => set.add(d.country));
    return Array.from(set);
  }, [divisions]);

  const [selectedCountry, setSelectedCountry] = useState<string>("ALL");
  const [selectedTier, setSelectedTier] = useState<number | "ALL">("ALL");

  const filteredDivisions = useMemo(() => {
    return divisions.filter((d) => {
      if (selectedCountry !== "ALL" && d.country !== selectedCountry) return false;
      if (selectedTier !== "ALL" && d.divisionLevel !== selectedTier) return false;
      return true;
    });
  }, [divisions, selectedCountry, selectedTier]);

  const [internalLeague, setInternalLeague] = useState<string>(() => {
    if (defaultLeague && schedule.standings[defaultLeague]) return defaultLeague;
    return divisions[0]?.league || "Premier League";
  });

  const selectedLeague =
    selectedLeagueOverride && schedule.standings[selectedLeagueOverride]
      ? selectedLeagueOverride
      : internalLeague;

  const setLeague = (lg: string) => {
    setInternalLeague(lg);
    onLeagueChange?.(lg);
  };

  useEffect(() => {
    if (
      filteredDivisions.length > 0 &&
      !filteredDivisions.some((d) => d.league === selectedLeague)
    ) {
      setLeague(filteredDivisions[0].league);
    }
  }, [filteredDivisions, selectedLeague]);

  const activeMeta = schedule.divisionMeta[selectedLeague];
  const leagueEraNameMap = useMemo(() => {
    const map = new Map<string, string>();
    divisions.forEach((d) => {
      map.set(d.league, getHistoricalLeagueSpec(d.league, currentDate.year).eraDisplayName || d.league);
    });
    return map;
  }, [divisions, currentDate.year]);
  const activeEraName = leagueEraNameMap.get(selectedLeague) || getHistoricalLeagueSpec(selectedLeague, currentDate.year).eraDisplayName || selectedLeague;
  const leagueTheme = useMemo(
    () => getLeagueBroadcastTheme(activeEraName, currentDate.year),
    [activeEraName, currentDate.year]
  );
  const standings = schedule.standings[selectedLeague] || [];
  const leagueFixtures = schedule.fixturesByLeague[selectedLeague] || [];
  const totalMatchdays = activeMeta?.totalMatchdays || 38;

  const activeMatchdayDefault = useMemo(() => {
    if (leagueFixtures.length === 0) return 1;
    const firstUnplayed = leagueFixtures.find((f) => !f.played);
    if (firstUnplayed) return firstUnplayed.matchday;
    return leagueFixtures[leagueFixtures.length - 1]?.matchday || 1;
  }, [leagueFixtures]);

  const [selectedMatchday, setSelectedMatchday] = useState<number>(activeMatchdayDefault);

  useEffect(() => {
    setSelectedMatchday(activeMatchdayDefault);
  }, [selectedLeague, activeMatchdayDefault]);

  const roundFixtures = useMemo(() => {
    return leagueFixtures.filter((f) => f.matchday === selectedMatchday);
  }, [leagueFixtures, selectedMatchday]);

  const highlightedMap = useMemo(() => {
    const map = new Map<string, string>();
    highlightedClubs.forEach((h) => {
      if (h.clubName) map.set(h.clubName.toLowerCase(), h.tag);
    });
    return map;
  }, [highlightedClubs]);

  const playedCount = useMemo(
    () => leagueFixtures.filter((f) => f.played).length,
    [leagueFixtures]
  );

  useEffect(() => {
    const names = standings.map((s) => s.clubName);
    if (names.length > 0) {
      preloadClubLogos(names, currentDate.year);
    }
  }, [standings, currentDate.year]);

  const tierSummaryCounts = useMemo(() => {
    const counts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0 };
    divisions.forEach((d) => {
      counts[d.divisionLevel] = (counts[d.divisionLevel] || 0) + 1;
    });
    return counts;
  }, [divisions]);

  const accentBg =
    accentColor === "indigo"
      ? "bg-indigo-600 hover:bg-indigo-500 text-white"
      : "bg-emerald-600 hover:bg-emerald-500 text-white";
  const accentSoft =
    accentColor === "indigo"
      ? "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/35"
      : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35";

  return (
    <div className="space-y-4">
      {/* Top Filter & Pyramid Selector Strip */}
      <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              <Layers className="w-3.5 h-3.5" />
              <span>
                Global Football Pyramid · {schedule.seasonLabel} ({divisions.length}{" "}
                Divisions · {countries.length} Nations · Tiers 1–7)
              </span>
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <CompetitionLogo
                competitionName={activeEraName}
                year={currentDate.year}
                className="w-6 h-6 object-contain shrink-0"
              />
              <h3 className="text-base sm:text-lg font-extrabold text-[var(--text-primary)]">
                {activeEraName}
              </h3>
              {activeMeta && (
                <span
                  className={`inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-bold ${accentSoft}`}
                >
                  {activeMeta.country} · {getDivisionTierLabel(activeMeta.divisionLevel)}
                </span>
              )}
              <span className="text-xs font-mono text-[var(--text-secondary)] tabular-nums">
                {playedCount}/{leagueFixtures.length} played · {formatShortDate(currentDate)}
              </span>
            </div>
          </div>

          {/* Filter Dropdowns */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] px-2.5 py-1.5">
              <Globe className="w-3.5 h-3.5 text-[var(--text-secondary)] shrink-0" />
              <select
                value={selectedCountry}
                onChange={(e) => setSelectedCountry(e.target.value)}
                aria-label="Filter by country"
                className="bg-transparent text-xs font-semibold text-[var(--text-primary)] focus:outline-none cursor-pointer"
              >
                <option value="ALL">All Nations ({countries.length})</option>
                {countries.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1.5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] px-2.5 py-1.5">
              <Filter className="w-3.5 h-3.5 text-[var(--text-secondary)] shrink-0" />
              <select
                value={selectedTier === "ALL" ? "ALL" : String(selectedTier)}
                onChange={(e) =>
                  setSelectedTier(
                    e.target.value === "ALL" ? "ALL" : Number(e.target.value)
                  )
                }
                aria-label="Filter by division tier"
                className="bg-transparent text-xs font-semibold text-[var(--text-primary)] focus:outline-none cursor-pointer"
              >
                <option value="ALL">All Tiers (1–7)</option>
                <option value="1">Tier 1 · Top Flight ({tierSummaryCounts[1]})</option>
                <option value="2">Tier 2 · Second Div ({tierSummaryCounts[2]})</option>
                <option value="3">Tier 3 · Third Div ({tierSummaryCounts[3]})</option>
                <option value="4">Tier 4 · Fourth Div ({tierSummaryCounts[4]})</option>
                <option value="5">Tier 5 · National ({tierSummaryCounts[5]})</option>
                <option value="6">Tier 6 · Regional Semi-Pro ({tierSummaryCounts[6]})</option>
                {tierSummaryCounts[7] > 0 && (
                  <option value="7">Tier 7 · Step 3 Non-League ({tierSummaryCounts[7]})</option>
                )}
              </select>
            </div>

            <div className="flex items-center gap-1.5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] px-2.5 py-1.5">
              <Trophy className="w-3.5 h-3.5 text-[var(--text-secondary)] shrink-0" />
              <select
                value={selectedLeague}
                onChange={(e) => setLeague(e.target.value)}
                aria-label="Select league"
                className="bg-transparent text-xs font-semibold text-[var(--text-primary)] focus:outline-none cursor-pointer max-w-[240px]"
              >
                {filteredDivisions.map((d) => {
                  const eraLabel = leagueEraNameMap.get(d.league) || d.league;
                  return (
                    <option key={d.league} value={d.league}>
                      {d.country} · T{d.divisionLevel} {eraLabel} ({d.clubCount})
                    </option>
                  );
                })}
              </select>
            </div>
          </div>
        </div>

        {/* Quick Tier Shortcut Strip */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-[var(--border-color)]/70 pt-3">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)] mr-1">
            Quick Jump:
          </span>
          {[
            { league: "Premier League", tier: 1 },
            { league: "Championship", tier: 2 },
            { league: "League Two", tier: 4 },
            { league: "National League", tier: 5 },
            { league: "National League North/South", tier: 6 },
            { league: "Northern / Southern / Isthmian Premier", tier: 7 },
            { league: "Tercera Federación", tier: 5 },
            { league: "Oberliga", tier: 5 },
            { league: "Eccellenza", tier: 5 },
            { league: "National 3", tier: 5 },
            { league: "USL Championship", tier: 2 },
            { league: "J2 League", tier: 2 },
            { league: "Série D", tier: 4 },
          ]
            .filter((item) => Boolean(schedule.standings[item.league]))
            .map((item) => {
              const active = selectedLeague === item.league;
              const eraShort = leagueEraNameMap.get(item.league) || item.league;
              return (
                <button
                  key={item.league}
                  type="button"
                  onClick={() => {
                    setSelectedCountry("ALL");
                    setSelectedTier("ALL");
                    setLeague(item.league);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded border px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? accentSoft
                      : "border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <CompetitionLogo
                    competitionName={eraShort}
                    year={currentDate.year}
                    className="w-3.5 h-3.5 shrink-0"
                  />
                  <span>
                    {eraShort} (T{item.tier})
                  </span>
                </button>
              );
            })}
        </div>
      </div>

      {/* Main Split: Live Standings Table + Round-by-Round Matchday Schedule */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.35fr_1fr]">
        {/* LIVE STANDINGS TABLE */}
        <div
          className="rounded-xl border bg-[var(--bg-secondary)] overflow-hidden flex flex-col"
          style={{ borderColor: leagueTheme.borderColor }}
        >
          <div
            className="flex items-center justify-between px-4 py-3 border-b"
            style={{ background: leagueTheme.headerGradient, borderColor: leagueTheme.borderColor }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-black/30 border border-white/15 p-1.5 flex items-center justify-center shrink-0">
                <CompetitionLogo
                  competitionName={activeEraName}
                  year={currentDate.year}
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="text-sm font-black uppercase tracking-wider text-white truncate">
                    {leagueTheme.leagueDisplay}
                  </h4>
                  <span className={`text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded border ${leagueTheme.badgeStyle}`}>
                    {leagueTheme.eraLabel}
                  </span>
                </div>
                <p className="text-[11px] mt-0.5 truncate" style={{ color: leagueTheme.headerSubtext }}>
                  {leagueTheme.tagline}
                </p>
              </div>
            </div>
            <span className="text-xs font-mono font-bold text-white/90 bg-black/30 px-2.5 py-1 rounded-lg border border-white/15 tabular-nums shrink-0">
              {standings.length} Clubs
            </span>
          </div>

          <div className="overflow-x-auto table-paint-contain">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr
                  className="border-b border-white/10 text-[10px] font-bold uppercase tracking-wider"
                  style={{ background: leagueTheme.tableHeaderBg, color: leagueTheme.tableHeaderText }}
                >
                  <th className="py-2.5 pl-3 pr-2 w-9">#</th>
                  <th className="py-2.5 px-2">Club</th>
                  <th className="py-2.5 px-1.5 text-center">P</th>
                  <th className="py-2.5 px-1.5 text-center">W</th>
                  <th className="py-2.5 px-1.5 text-center">D</th>
                  <th className="py-2.5 px-1.5 text-center">L</th>
                  <th className="py-2.5 px-1.5 text-center hidden sm:table-cell">GF:GA</th>
                  <th className="py-2.5 px-1.5 text-center">GD</th>
                  <th className="py-2.5 px-2 text-center text-white">Pts</th>
                  <th className="py-2.5 px-2 text-right hidden md:table-cell">Form</th>
                  {onInspectClubTactics && (
                    <th className="py-2.5 pl-1 pr-3 text-right">Tactics</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-color)]/60 text-xs">
                {standings.map((row, idx) => {
                  const pos = idx + 1;
                  const total = standings.length;
                  const promoEnd = activeMeta?.promotionSpots || 0;
                  const playoffEnd = promoEnd + (activeMeta?.playoffSpots || 0);
                  const contEnd = activeMeta?.continentalSpots || 0;
                  const relStart = total - (activeMeta?.relegationSpots || 0) + 1;

                  let zoneBorder = "border-l-[3px] border-l-transparent";
                  if (promoEnd > 0 && pos <= promoEnd) {
                    zoneBorder = "border-l-[3px] border-l-emerald-500";
                  } else if (playoffEnd > promoEnd && pos <= playoffEnd) {
                    zoneBorder = "border-l-[3px] border-l-sky-500";
                  } else if (promoEnd === 0 && contEnd > 0 && pos <= contEnd) {
                    zoneBorder =
                      pos <= Math.min(4, contEnd)
                        ? "border-l-[3px] border-l-indigo-500"
                        : "border-l-[3px] border-l-sky-500";
                  } else if (activeMeta && activeMeta.relegationSpots > 0 && pos >= relStart) {
                    zoneBorder = "border-l-[3px] border-l-rose-500";
                  }

                  const highlightTag = highlightedMap.get(row.clubName.toLowerCase());
                  const gd = row.goalsFor - row.goalsAgainst;

                  return (
                    <tr
                      key={`${row.clubName}-${idx}`}
                      className={`${zoneBorder} ${
                        highlightTag
                          ? "bg-emerald-500/12"
                          : idx % 2 === 1
                          ? "bg-[var(--bg-primary)]/35 hover:bg-[var(--bg-tertiary)]/50"
                          : "hover:bg-[var(--bg-tertiary)]/50"
                      }`}
                    >
                      <td className="py-2 pl-3 pr-2 font-mono font-bold text-[var(--text-secondary)] tabular-nums">
                        {pos}
                      </td>
                      <td className="py-2 px-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <ClubLogo
                            clubName={row.clubName}
                            year={currentDate.year}
                            className="w-4 h-4 object-contain shrink-0"
                          />
                          <span className="font-semibold text-[var(--text-primary)] truncate">
                            {row.clubName}
                          </span>
                          {highlightTag && (
                            <span
                              className={`shrink-0 rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide border ${accentSoft}`}
                            >
                              {highlightTag}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-2 px-1.5 text-center font-mono text-[var(--text-secondary)] tabular-nums">
                        {row.played}
                      </td>
                      <td className="py-2 px-1.5 text-center font-mono text-emerald-700 dark:text-emerald-400 tabular-nums">
                        {row.won}
                      </td>
                      <td className="py-2 px-1.5 text-center font-mono text-[var(--text-secondary)] tabular-nums">
                        {row.drawn}
                      </td>
                      <td className="py-2 px-1.5 text-center font-mono text-rose-700 dark:text-rose-400 tabular-nums">
                        {row.lost}
                      </td>
                      <td className="py-2 px-1.5 text-center font-mono text-[var(--text-secondary)] tabular-nums hidden sm:table-cell">
                        {row.goalsFor}:{row.goalsAgainst}
                      </td>
                      <td
                        className={`py-2 px-1.5 text-center font-mono font-semibold tabular-nums ${
                          gd > 0
                            ? "text-emerald-700 dark:text-emerald-400"
                            : gd < 0
                            ? "text-rose-700 dark:text-rose-400"
                            : "text-[var(--text-secondary)]"
                        }`}
                      >
                        {gd > 0 ? `+${gd}` : gd}
                      </td>
                      <td className="py-2 px-2 text-center font-mono font-extrabold text-[var(--text-primary)] tabular-nums">
                        {row.points}
                      </td>
                      <td className="py-2 px-2 text-right hidden md:table-cell">
                        <div className="inline-flex items-center gap-0.5 font-mono">
                          {(row.form || []).slice(-5).map((res, fi) => (
                            <span
                              key={fi}
                              className={`inline-flex h-4 w-4 items-center justify-center rounded text-[9px] font-bold ${
                                res === "W"
                                  ? "bg-emerald-500/20 text-emerald-800 dark:text-emerald-300"
                                  : res === "D"
                                  ? "bg-amber-500/20 text-amber-800 dark:text-amber-300"
                                  : "bg-rose-500/20 text-rose-800 dark:text-rose-300"
                              }`}
                            >
                              {res}
                            </span>
                          ))}
                        </div>
                      </td>
                      {onInspectClubTactics && (
                        <td className="py-2 pl-1 pr-3 text-right">
                          <button
                            type="button"
                            onClick={() => onInspectClubTactics(row.clubName)}
                            className="text-[10px] font-bold uppercase tracking-wider text-[var(--accent-primary)] hover:underline whitespace-nowrap"
                          >
                            View →
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Qualification / Promotion / Relegation Legend */}
          {activeMeta && (
            <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-[var(--border-color)] bg-[var(--bg-primary)]/60 px-4 py-2.5 text-[11px] text-[var(--text-secondary)]">
              {activeMeta.promotionSpots > 0 && (
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-1 rounded-sm bg-emerald-500" />
                  Automatic Promotion (Top {activeMeta.promotionSpots})
                </span>
              )}
              {activeMeta.playoffSpots > 0 && (
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-1 rounded-sm bg-sky-500" />
                  Promotion Playoffs ({activeMeta.playoffSpots} clubs)
                </span>
              )}
              {activeMeta.promotionSpots === 0 && activeMeta.continentalSpots > 0 && (
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-1 rounded-sm bg-indigo-500" />
                  Continental Qualification (Top {activeMeta.continentalSpots})
                </span>
              )}
              {activeMeta.relegationSpots > 0 && (
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-1 rounded-sm bg-rose-500" />
                  Relegation Zone (Bottom {activeMeta.relegationSpots})
                </span>
              )}
            </div>
          )}
        </div>

        {/* ROUND-BY-ROUND MATCHDAY SCHEDULE */}
        <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] overflow-hidden flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-color)] px-4 py-3">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)] flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
                <span>Matchday Schedule</span>
              </h4>
              <p className="text-[11px] font-mono text-[var(--text-secondary)] tabular-nums mt-0.5">
                Round {selectedMatchday} of {totalMatchdays}
                {roundFixtures[0] ? ` · ${formatShortDate(roundFixtures[0].date)}` : ""}
              </p>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setSelectedMatchday((m) => Math.max(1, m - 1))}
                disabled={selectedMatchday <= 1}
                aria-label="Previous matchday"
                className="rounded border border-[var(--border-color)] bg-[var(--bg-primary)] p-1.5 text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] disabled:opacity-40"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>

              <select
                value={selectedMatchday}
                onChange={(e) => setSelectedMatchday(Number(e.target.value))}
                aria-label="Select matchday"
                className="rounded border border-[var(--border-color)] bg-[var(--bg-primary)] px-2 py-1 text-xs font-mono font-bold text-[var(--text-primary)] tabular-nums focus:outline-none cursor-pointer"
              >
                {Array.from({ length: totalMatchdays }, (_, i) => i + 1).map((md) => (
                  <option key={md} value={md}>
                    MD {md}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() =>
                  setSelectedMatchday((m) => Math.min(totalMatchdays, m + 1))
                }
                disabled={selectedMatchday >= totalMatchdays}
                aria-label="Next matchday"
                className="rounded border border-[var(--border-color)] bg-[var(--bg-primary)] p-1.5 text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] disabled:opacity-40"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>

              {selectedMatchday !== activeMatchdayDefault && (
                <button
                  type="button"
                  onClick={() => setSelectedMatchday(activeMatchdayDefault)}
                  className="ml-1 rounded border border-[var(--border-color)] bg-[var(--bg-primary)] px-2 py-1 text-[11px] font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] whitespace-nowrap"
                >
                  Current
                </button>
              )}
            </div>
          </div>

          <div className="divide-y divide-[var(--border-color)]/60 overflow-y-auto max-h-[600px] scroll-gpu-layer custom-scrollbar">
            {roundFixtures.length === 0 ? (
              <div className="p-8 text-center text-xs text-[var(--text-secondary)]">
                No fixtures scheduled for Matchday {selectedMatchday}.
              </div>
            ) : (
              roundFixtures.map((fix, fixIdx) => {
                const homeHighlight = highlightedMap.get(fix.homeClub.toLowerCase());
                const awayHighlight = highlightedMap.get(fix.awayClub.toLowerCase());
                const isHighlighted = Boolean(homeHighlight || awayHighlight);

                return (
                  <div
                    key={`${fix.id}-${fixIdx}`}
                    className={`px-3.5 py-2.5 flex items-center justify-between gap-2 ${
                      isHighlighted
                        ? "bg-emerald-500/10"
                        : "hover:bg-[var(--bg-primary)]/50"
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-xs">
                        <div className="flex items-center justify-end gap-1.5 min-w-0">
                          <span
                            className={`text-right truncate ${
                              homeHighlight
                                ? "font-extrabold text-[var(--text-primary)]"
                                : "font-semibold text-[var(--text-primary)]"
                            }`}
                          >
                            {fix.homeClub}
                          </span>
                          <ClubLogo
                            clubName={fix.homeClub}
                            year={currentDate.year}
                            className="w-4 h-4 object-contain shrink-0"
                          />
                        </div>

                        {fix.played ? (
                          <span className="rounded border border-[var(--border-color)] bg-[var(--bg-primary)] px-2 py-0.5 text-xs font-mono font-extrabold text-[var(--text-primary)] tabular-nums">
                            {fix.homeGoals} – {fix.awayGoals}
                          </span>
                        ) : (
                          <span className="rounded border border-[var(--border-color)] px-2 py-0.5 text-[10px] font-mono font-bold text-[var(--text-secondary)] tabular-nums">
                            VS
                          </span>
                        )}

                        <div className="flex items-center justify-start gap-1.5 min-w-0">
                          <ClubLogo
                            clubName={fix.awayClub}
                            year={currentDate.year}
                            className="w-4 h-4 object-contain shrink-0"
                          />
                          <span
                            className={`text-left truncate ${
                              awayHighlight
                                ? "font-extrabold text-[var(--text-primary)]"
                                : "font-semibold text-[var(--text-primary)]"
                            }`}
                          >
                            {fix.awayClub}
                          </span>
                        </div>
                      </div>

                      <div className="mt-1 flex items-center justify-center gap-2 text-[10px] font-mono text-[var(--text-secondary)] tabular-nums">
                        <span>{formatShortDate(fix.date)}</span>
                        {fix.played && typeof fix.homeXG === "number" && (
                          <span>
                            · xG {fix.homeXG.toFixed(1)}–{(fix.awayXG ?? 0).toFixed(1)}
                          </span>
                        )}
                        {fix.attended && (
                          <span className="font-bold text-emerald-700 dark:text-emerald-400">
                            · Attended Live
                          </span>
                        )}
                      </div>
                    </div>

                    {!fix.played && onAttendScheduledFixture && (
                      <button
                        type="button"
                        onClick={() => onAttendScheduledFixture(fix)}
                        className={`shrink-0 inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-[11px] font-bold transition whitespace-nowrap ${accentBg}`}
                      >
                        <Eye className="w-3 h-3" />
                        <span>{attendButtonLabel}</span>
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const LeagueScheduleAndStandingsPanel = React.memo(LeagueScheduleAndStandingsPanelInner);
