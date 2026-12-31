import React, { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  Database,
  Shield,
  Globe,
  Trophy,
  Calendar,
  Search,
  CheckCircle2,
  Clock,
  Info,
  Layers,
} from "lucide-react";
import { CLUBS } from "../data/db";
import { generateLeagueSeason } from "../engine/SeasonStageEngine";
import { applyHistoricalClubDivision } from "../utils/clubUtils";
import {
  getClubLogoUrl,
  getClubCrestEraInfo,
} from "../utils/logos";
import { ClubLogo } from "./ClubLogo";
import { CompetitionLogo } from "./CompetitionLogo";
import {
  getClubFoundedYear,
  isClubActiveInYear,
  getHistoricalClubDisplayName,
  getHistoricalLeagueSpec,
  getHistoricalLeagueRosterNames,
  getContinentalCompetitionsForYear,
  getInternationalTournamentsForYear,
} from "../utils/historicalCompetitions";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  initialYear?: number;
}

const INSPECTOR_LEAGUES: { label: string; value: string; country: string }[] = [
  { label: "Premier League / First Division (ENG 1)", value: "Premier League", country: "England" },
  { label: "EFL Championship / Second Division (ENG 2)", value: "Championship", country: "England" },
  { label: "EFL League One / Third Division (ENG 3)", value: "League One", country: "England" },
  { label: "EFL League Two / Fourth Division (ENG 4)", value: "League Two", country: "England" },
  { label: "La Liga / Primera División (ESP 1)", value: "La Liga", country: "Spain" },
  { label: "Segunda División (ESP 2)", value: "Segunda División", country: "Spain" },
  { label: "Serie A (ITA 1)", value: "Serie A", country: "Italy" },
  { label: "Serie B (ITA 2)", value: "Serie B", country: "Italy" },
  { label: "Bundesliga / Oberliga (GER 1)", value: "Bundesliga", country: "Germany" },
  { label: "2. Bundesliga / Regionalliga (GER 2)", value: "2. Bundesliga", country: "Germany" },
  { label: "Ligue 1 / Division 1 (FRA 1)", value: "Ligue 1", country: "France" },
  { label: "Ligue 2 / Division 2 (FRA 2)", value: "Ligue 2", country: "France" },
  { label: "Eredivisie (NED 1)", value: "Eredivisie", country: "Netherlands" },
  { label: "Primeira Liga (POR 1)", value: "Primeira Liga", country: "Portugal" },
  { label: "Brasileirão Série A (BRA 1)", value: "Brasileirão", country: "Brazil" },
  { label: "Primera División (ARG 1)", value: "Primera División", country: "Argentina" },
  { label: "Scottish Premiership / Division One (SCO 1)", value: "Scottish Premiership", country: "Scotland" },
  { label: "Süper Lig / Milli Lig (TUR 1)", value: "Süper Lig", country: "Turkey" },
  { label: "Saudi Pro League (KSA 1)", value: "Saudi Pro League", country: "Saudi Arabia" },
  { label: "Major League Soccer (USA 1996+)", value: "MLS", country: "USA" },
  { label: "North American Soccer League (NASL 1968–84)", value: "NASL", country: "USA" },
];

const QUICK_ERA_YEARS = [1950, 1958, 1966, 1974, 1982, 1990, 1998, 2004, 2012, 2020, 2025];

export const HistoricalDatabaseModal: React.FC<Props> = ({
  isOpen,
  onClose,
  initialYear = 2025,
}) => {
  const [selectedYear, setSelectedYear] = useState<number>(initialYear);
  const [sliderYear, setSliderYear] = useState<number>(initialYear);
  const [selectedLeague, setSelectedLeague] = useState<string>("Premier League");
  const [activeTab, setActiveTab] = useState<"league_roster" | "competitions" | "global_audit">(
    "league_roster"
  );
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "unfounded">("all");

  useEffect(() => {
    if (sliderYear === selectedYear) return;
    const timer = window.setTimeout(() => {
      setSelectedYear(sliderYear);
    }, 65);
    return () => window.clearTimeout(timer);
  }, [sliderYear, selectedYear]);

  const selectYearInstant = (yr: number) => {
    setSliderYear(yr);
    setSelectedYear(yr);
  };

  const leagueSpec = useMemo(
    () => getHistoricalLeagueSpec(selectedLeague, selectedYear),
    [selectedLeague, selectedYear]
  );

  const isLeagueActiveInSelectedYear = useMemo(() => {
    if (selectedLeague === "MLS" && selectedYear < 1996) return false;
    if (selectedLeague === "NASL" && (selectedYear < 1968 || selectedYear > 1984)) return false;
    if (selectedLeague === "2. Bundesliga" && selectedYear < 1974) return false;
    if (selectedLeague === "League Two" && selectedYear < 1958) return false;
    return leagueSpec.teamCount > 0;
  }, [selectedLeague, selectedYear, leagueSpec.teamCount]);

  const simulatedStandings = useMemo(() => {
    if (!isOpen || !isLeagueActiveInSelectedYear) return [];
    try {
      const rosterNames = getHistoricalLeagueRosterNames(selectedLeague, selectedYear);
      const firstRosterClubName = rosterNames.find((n) =>
        isClubActiveInYear(n, selectedYear, selectedLeague)
      );
      const matchingDbClub = CLUBS.find(
        (c) =>
          (firstRosterClubName && c.name.toLowerCase() === firstRosterClubName.toLowerCase()) ||
          (c.league === selectedLeague && isClubActiveInYear(c.name, selectedYear, selectedLeague))
      );
      const seedClub = matchingDbClub
        ? { ...matchingDbClub, league: selectedLeague }
        : {
            id: "inspector_seed",
            name: firstRosterClubName || "Arsenal",
            league: selectedLeague,
            reputation: 84,
            tier: leagueSpec.tier as 1 | 2 | 3 | 4,
          };
      return generateLeagueSeason(seedClub, selectedYear, 1);
    } catch {
      return [];
    }
  }, [isOpen, selectedLeague, selectedYear, isLeagueActiveInSelectedYear, leagueSpec.tier]);

  const continentalComps = useMemo(
    () => (isOpen ? getContinentalCompetitionsForYear(selectedYear) : []),
    [isOpen, selectedYear]
  );

  const internationalTournaments = useMemo(
    () => (isOpen ? getInternationalTournamentsForYear(selectedYear) : []),
    [isOpen, selectedYear]
  );

  const auditedClubs = useMemo(() => {
    if (!isOpen || activeTab !== "global_audit") return [];
    const q = searchQuery.trim().toLowerCase();
    return CLUBS.map((club) => {
      const founded = getClubFoundedYear(club.name);
      const isActive = isClubActiveInYear(club.name, selectedYear);
      const eraClub = applyHistoricalClubDivision(club, selectedYear);
      const eraDisplayName = getHistoricalClubDisplayName(club.name, selectedYear);
      const logoUrl = getClubLogoUrl(club.name, selectedYear);
      const crestEra = getClubCrestEraInfo(club.name, selectedYear);
      return {
        canonicalName: club.name,
        eraDisplayName,
        crestEra,
        founded,
        isActive,
        eraLeague: eraClub.league,
        eraTier: eraClub.tier,
        eraOvr: eraClub.reputation,
        modernLeague: club.league,
        logoUrl,
      };
    })
      .filter((item) => {
        if (statusFilter === "active" && !item.isActive) return false;
        if (statusFilter === "unfounded" && item.isActive) return false;
        if (!q) return true;
        return (
          item.canonicalName.toLowerCase().includes(q) ||
          item.eraDisplayName.toLowerCase().includes(q) ||
          item.eraLeague.toLowerCase().includes(q) ||
          item.modernLeague.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.eraOvr - a.eraOvr);
  }, [isOpen, activeTab, selectedYear, searchQuery, statusFilter]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[1000] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-md overflow-hidden">
        <motion.div
          initial={{ opacity: 0, scale: 0.97, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.97, y: 12 }}
          className="relative w-full max-w-7xl h-[94dvh] sm:h-[92dvh] paper-bg border border-[var(--border-color)] rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden flex flex-col pb-safe"
        >
          {/* TOP HEADER */}
          <div className="px-4 py-3.5 sm:px-6 sm:py-4 border-b border-[var(--border-color)] bg-[var(--bg-tertiary)] flex items-center justify-between gap-4 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-lg bg-amber-500/15 border border-amber-500/40 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">
                <Database className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/40 text-amber-800 dark:text-amber-300 text-[10px] font-black uppercase tracking-wider">
                    1950–TODAY HISTORICAL ARCHIVE
                  </span>
                  <span className="text-xs text-[var(--text-muted)] hidden sm:inline">
                    Authentic League Rosters, Founding Years, Crests & Competition Formats
                  </span>
                </div>
                <h2 className="text-base sm:text-xl font-black font-display uppercase tracking-tight text-[var(--text-primary)] truncate">
                  Historical Club Database & Format Inspector
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close Database Inspector"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl paper-darker hover:paper-bg border border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer shrink-0"
              title="Close Database Inspector"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* ERA & LEAGUE CONTROL BAR */}
          <div className="p-3.5 sm:p-4 border-b border-[var(--border-color)] paper-darker space-y-3 shrink-0">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
              {/* Year Selector */}
              <div className="lg:col-span-7 flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-black uppercase tracking-widest text-[var(--text-muted)] flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-amber-400" />
                    Inspection Season Year
                  </label>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-amber-400 tabular-nums">
                      {sliderYear}/{String((sliderYear + 1) % 100).padStart(2, "0")} Season
                    </span>
                    <input
                      type="number"
                      min={1950}
                      max={2035}
                      value={sliderYear}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        if (!Number.isNaN(val)) {
                          selectYearInstant(Math.max(1950, Math.min(2035, val)));
                        }
                      }}
                      className="w-20 px-2 py-1 rounded paper-bg border border-[var(--border-color)] text-xs font-black text-[var(--text-primary)] tabular-nums text-center focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                <input
                  type="range"
                  min={1950}
                  max={2030}
                  value={sliderYear}
                  onChange={(e) => setSliderYear(Number(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />

                <div className="flex flex-wrap gap-1 pt-0.5">
                  {QUICK_ERA_YEARS.map((yr) => (
                    <button
                      key={yr}
                      type="button"
                      onClick={() => selectYearInstant(yr)}
                      className={`px-2 py-0.5 rounded text-[10px] font-black tabular-nums transition-colors cursor-pointer border ${
                        selectedYear === yr
                          ? "bg-amber-500 text-slate-950 border-amber-400"
                          : "paper-bg border-[var(--border-color)] text-[var(--text-secondary)] hover:border-amber-500/50"
                      }`}
                    >
                      {yr === 2025 ? "2025/26 (Now)" : yr}
                    </button>
                  ))}
                </div>
              </div>

              {/* League Selector & Tab Switcher */}
              <div className="lg:col-span-5 flex flex-col gap-2">
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-[var(--text-muted)] block mb-1">
                    Select Domestic Division
                  </label>
                  <select
                    value={selectedLeague}
                    onChange={(e) => setSelectedLeague(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg paper-bg border border-[var(--border-color)] text-xs font-bold text-[var(--text-primary)] focus:outline-none focus:border-amber-500"
                  >
                    {INSPECTOR_LEAGUES.map((lg) => (
                      <option key={lg.value} value={lg.value}>
                        {lg.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-1 p-1 rounded-lg paper-bg border border-[var(--border-color)]">
                  <button
                    type="button"
                    onClick={() => setActiveTab("league_roster")}
                    className={`flex-1 py-1.5 px-2 rounded text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                      activeTab === "league_roster"
                        ? "bg-amber-500 text-slate-950"
                        : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    <Shield className="w-3.5 h-3.5" />
                    League Roster
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("competitions")}
                    className={`flex-1 py-1.5 px-2 rounded text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                      activeTab === "competitions"
                        ? "bg-amber-500 text-slate-950"
                        : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    <Trophy className="w-3.5 h-3.5" />
                    Era Formats ({selectedYear})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("global_audit")}
                    className={`flex-1 py-1.5 px-2 rounded text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                      activeTab === "global_audit"
                        ? "bg-amber-500 text-slate-950"
                        : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    <Search className="w-3.5 h-3.5" />
                    All Clubs ({CLUBS.length})
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* MAIN SCROLLABLE BODY */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
            {/* TAB 1: LEAGUE ROSTER */}
            {activeTab === "league_roster" && (
              <div className="space-y-4">
                {/* Era League Header Summary Card */}
                <div className="p-4 rounded-xl paper-darker border border-[var(--border-color)] flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-xl paper-bg border border-[var(--border-color)] p-2 flex items-center justify-center shrink-0">
                      <CompetitionLogo
                        competitionName={leagueSpec.eraDisplayName}
                        year={selectedYear}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-base sm:text-lg font-black uppercase tracking-tight text-[var(--text-primary)]">
                          {leagueSpec.eraDisplayName}
                        </h3>
                        <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-400 text-[10px] font-black uppercase tabular-nums">
                          {selectedYear}/{String((selectedYear + 1) % 100).padStart(2, "0")}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--text-muted)] mt-0.5">
                        {leagueSpec.formatSummary}
                      </p>
                    </div>
                  </div>

                  {isLeagueActiveInSelectedYear && (
                    <div className="grid grid-cols-3 gap-2 sm:gap-3 shrink-0">
                      <div className="px-3 py-2 rounded-lg paper-bg border border-[var(--border-color)] text-center">
                        <div className="text-[9px] font-bold uppercase text-[var(--text-muted)]">
                          Clubs
                        </div>
                        <div className="text-sm font-black text-[var(--text-primary)] tabular-nums">
                          {leagueSpec.teamCount}
                        </div>
                      </div>
                      <div className="px-3 py-2 rounded-lg paper-bg border border-[var(--border-color)] text-center">
                        <div className="text-[9px] font-bold uppercase text-[var(--text-muted)]">
                          Matches
                        </div>
                        <div className="text-sm font-black text-amber-400 tabular-nums">
                          {leagueSpec.matchesPerSeason}
                        </div>
                      </div>
                      <div className="px-3 py-2 rounded-lg paper-bg border border-[var(--border-color)] text-center">
                        <div className="text-[9px] font-bold uppercase text-[var(--text-muted)]">
                          Win Points
                        </div>
                        <div className="text-sm font-black text-emerald-400 tabular-nums">
                          {leagueSpec.pointsPerWin} pts
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {!isLeagueActiveInSelectedYear ? (
                  <div className="p-8 rounded-xl paper-darker border border-[var(--border-color)] text-center space-y-2">
                    <Clock className="w-8 h-8 text-amber-400 mx-auto" />
                    <div className="text-sm font-black uppercase text-[var(--text-primary)]">
                      {selectedLeague} Was Not Active In {selectedYear}
                    </div>
                    <p className="text-xs text-[var(--text-muted)] max-w-md mx-auto">
                      {leagueSpec.formatSummary}. Select an active year for this competition (e.g.{" "}
                      {selectedLeague === "MLS" ? "1996–2026" : "1968–1984"}) to inspect its clubs.
                    </p>
                  </div>
                ) : (
                  <div className="rounded-xl border border-[var(--border-color)] overflow-hidden paper-darker">
                    <div className="px-4 py-2.5 border-b border-[var(--border-color)] bg-[var(--bg-tertiary)] flex items-center justify-between">
                      <span className="text-[11px] font-black uppercase tracking-wider text-[var(--text-secondary)]">
                        Verified {selectedYear} Division Roster ({simulatedStandings.length} Teams)
                      </span>
                      <span className="text-[10px] font-bold text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Founding-Year Gated & Era-Named
                      </span>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-[var(--border-color)] text-[10px] font-black uppercase tracking-wider text-[var(--text-muted)] bg-[var(--bg-primary)]/40">
                            <th className="py-2.5 px-3 w-10 text-center">#</th>
                            <th className="py-2.5 px-3">Club Crest & Era Name</th>
                            <th className="py-2.5 px-3 hidden sm:table-cell">Canonical DB Name</th>
                            <th className="py-2.5 px-3 text-center">Founded</th>
                            <th className="py-2.5 px-3 text-center">Era OVR</th>
                            <th className="py-2.5 px-3 text-right">
                              Sim Pts ({leagueSpec.matchesPerSeason} MP)
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--border-color)]/60 text-xs">
                          {simulatedStandings.map((row, idx) => {
                            const canonical = row.name;
                            const eraName = getHistoricalClubDisplayName(canonical, selectedYear);
                            const founded = getClubFoundedYear(canonical);
                            const crestEra = getClubCrestEraInfo(canonical, selectedYear);
                            return (
                              <tr
                                key={canonical + idx}
                                className="hover:bg-[var(--bg-primary)]/40 transition-colors"
                              >
                                <td className="py-2.5 px-3 font-black text-center text-[var(--text-muted)] tabular-nums">
                                  {idx + 1}
                                </td>
                                <td className="py-2.5 px-3">
                                  <div className="flex items-center gap-2.5">
                                    <div className="w-7 h-7 rounded bg-[var(--bg-primary)] border border-[var(--border-color)] p-1 flex items-center justify-center shrink-0">
                                      <ClubLogo
                                        clubName={canonical}
                                        year={selectedYear}
                                        className="w-full h-full object-contain"
                                      />
                                    </div>
                                    <div>
                                      <div className="font-bold text-[var(--text-primary)]">
                                        {eraName}
                                      </div>
                                      <div className="text-[10px] text-[var(--text-muted)]">
                                        {crestEra.eraLabel}
                                        {eraName !== canonical && (
                                          <span className="text-amber-400 font-semibold ml-1.5">
                                            • Modern: {canonical}
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                </td>
                                <td className="py-2.5 px-3 text-[var(--text-muted)] font-medium hidden sm:table-cell">
                                  {canonical}
                                </td>
                                <td className="py-2.5 px-3 text-center tabular-nums">
                                  <span className="px-2 py-0.5 rounded bg-[var(--bg-primary)] border border-[var(--border-color)] text-[10px] font-bold text-[var(--text-secondary)]">
                                    Est. {founded}
                                  </span>
                                </td>
                                <td className="py-2.5 px-3 text-center tabular-nums">
                                  <span className="font-black text-amber-400">{row.ovr}</span>
                                </td>
                                <td className="py-2.5 px-3 text-right font-black text-[var(--text-primary)] tabular-nums">
                                  {row.points} pts{" "}
                                  <span className="text-[10px] font-normal text-[var(--text-muted)]">
                                    ({row.won}W-{row.drawn}D-{row.lost}L)
                                  </span>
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
            )}

            {/* TAB 2: CLUB & INTERNATIONAL FORMATS FOR SELECTED YEAR */}
            {activeTab === "competitions" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {/* Continental & Global Club Formats */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-black uppercase tracking-widest text-amber-400 flex items-center gap-2">
                      <Layers className="w-4 h-4" />
                      Club Continental & Global Formats ({selectedYear})
                    </h3>
                    <span className="text-[10px] font-bold text-[var(--text-muted)]">
                      {continentalComps.length} Active Competitions
                    </span>
                  </div>

                  {continentalComps.length === 0 ? (
                    <div className="p-4 rounded-xl paper-darker border border-[var(--border-color)] text-xs text-[var(--text-muted)]">
                      No UEFA / CONMEBOL continental club tournaments had been inaugurated yet in{" "}
                      {selectedYear} (The European Champion Clubs' Cup & Inter-Cities Fairs Cup
                      began in 1955/56; Copa Libertadores in 1960).
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {continentalComps.map((comp) => (
                        <div
                          key={comp.id + comp.name}
                          className="p-3.5 rounded-xl paper-darker border border-[var(--border-color)] space-y-2"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="flex items-center gap-2">
                                <CompetitionLogo
                                  competitionName={comp.name}
                                  year={selectedYear}
                                  className="w-6 h-6 object-contain shrink-0"
                                />
                                <span className="px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[9px] font-black uppercase">
                                  {comp.shortName}
                                </span>
                                <h4 className="text-sm font-black text-[var(--text-primary)]">
                                  {comp.name}
                                </h4>
                              </div>
                              <div className="text-[11px] font-bold text-sky-400 mt-0.5">
                                Format: {comp.formatCode}
                              </div>
                            </div>
                            <div className="text-right shrink-0 tabular-nums">
                              <div className="text-xs font-black text-[var(--text-primary)]">
                                {comp.teamsCount} Clubs
                              </div>
                              <div className="text-[10px] font-bold text-[var(--text-muted)]">
                                Max {comp.maxMatches} Matches
                              </div>
                            </div>
                          </div>
                          <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                            {comp.formatDescription}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* International Formats */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-black uppercase tracking-widest text-sky-400 flex items-center gap-2">
                      <Globe className="w-4 h-4" />
                      International Tournaments In {selectedYear}
                    </h3>
                    <span className="text-[10px] font-bold text-[var(--text-muted)]">
                      {internationalTournaments.length} Scheduled In {selectedYear}
                    </span>
                  </div>

                  {internationalTournaments.length === 0 ? (
                    <div className="p-4 rounded-xl paper-darker border border-[var(--border-color)] text-xs text-[var(--text-muted)]">
                      No major FIFA / Continental finals tournament was contested in calendar year{" "}
                      {selectedYear} (Qualification & International Friendlies year). Try a World
                      Cup year (1950, 1954, 1958, 1970, 1982, 1986, 1998, 2022, 2026) or Continental
                      Championship year.
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {internationalTournaments.map((tour) => (
                        <div
                          key={tour.id + tour.name}
                          className="p-3.5 rounded-xl paper-darker border border-[var(--border-color)] space-y-2"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="flex items-center gap-2">
                                <CompetitionLogo
                                  competitionName={tour.name}
                                  year={selectedYear}
                                  className="w-6 h-6 object-contain shrink-0"
                                />
                                <span className="px-1.5 py-0.5 rounded bg-sky-500/15 border border-sky-500/30 text-sky-300 text-[9px] font-black uppercase">
                                  {tour.confederation}
                                </span>
                                <h4 className="text-sm font-black text-[var(--text-primary)]">
                                  {tour.name} ({selectedYear})
                                </h4>
                              </div>
                              <div className="text-[11px] font-bold text-amber-400 mt-0.5">
                                Stages: {tour.stages.join(" → ")}
                              </div>
                            </div>
                            <div className="text-right shrink-0 tabular-nums">
                              <div className="text-xs font-black text-[var(--text-primary)]">
                                {tour.teamsCount} Nations
                              </div>
                              <div className="text-[10px] font-bold text-[var(--text-muted)]">
                                Max {tour.maxMatches} Matches
                              </div>
                            </div>
                          </div>
                          <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                            {tour.formatDescription}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Timeline Reference Box */}
                  <div className="p-3.5 rounded-xl paper-bg border border-[var(--border-color)] space-y-1.5 text-[11px] text-[var(--text-muted)]">
                    <div className="font-black uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
                      <Info className="w-3.5 h-3.5 text-amber-400" />
                      Historical Format Milestones Enforced (1950–2026+)
                    </div>
                    <div>
                      • <strong>FIFA World Cup:</strong> 1950 (13/16-team final pool) → 1954–70 (16
                      teams, QF knockout) → 1974–78 (16 teams, dual group stages) → 1982 (24 teams,
                      dual groups) → 1986–94 (24 teams, R16) → 1998–2022 (32 teams) → 2026+ (48
                      teams, R32).
                    </div>
                    <div>
                      • <strong>UEFA Euro:</strong> 1960–76 (4 teams) → 1980–92 (8 teams) →
                      1996–2012 (16 teams) → 2016+ (24 teams; Euro 2020 held in 2021).
                    </div>
                    <div>
                      • <strong>European Cup / UCL:</strong> 1955–91 (Pure 2-legged knockout) →
                      1992–98 (Early UCL groups) → 1999–2002 (Dual group stages, 17 matches) →
                      2003–23 (32-team groups, 13 matches) → 2024+ (36-team Swiss phase).
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: GLOBAL CLUB & LOGO AUDITOR */}
            {activeTab === "global_audit" && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3.5 rounded-xl paper-darker border border-[var(--border-color)]">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search any club by name, historical title, or league (e.g. PSG, Leipzig, Inter Miami, Nottingham Forest, Reims)..."
                      className="w-full pl-9 pr-3 py-1.5 rounded-lg paper-bg border border-[var(--border-color)] text-xs font-bold text-[var(--text-primary)] focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div className="flex gap-1 p-1 rounded-lg paper-bg border border-[var(--border-color)] shrink-0">
                    {(
                      [
                        { id: "all", label: `All (${CLUBS.length})` },
                        {
                          id: "active",
                          label: `Active in ${selectedYear} (${
                            CLUBS.filter((c) => isClubActiveInYear(c.name, selectedYear)).length
                          })`,
                        },
                        {
                          id: "unfounded",
                          label: `Not Yet Founded (${
                            CLUBS.filter((c) => !isClubActiveInYear(c.name, selectedYear)).length
                          })`,
                        },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setStatusFilter(f.id)}
                        className={`px-2.5 py-1 rounded text-[10px] font-black uppercase transition-colors cursor-pointer ${
                          statusFilter === f.id
                            ? "bg-amber-500 text-slate-950"
                            : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {auditedClubs.slice(0, 90).map((club, cIdx) => (
                    <div
                      key={`${club.canonicalName}-${cIdx}`}
                      className={`p-3 rounded-xl border flex items-center justify-between gap-3 ${
                        club.isActive
                          ? "paper-darker border-[var(--border-color)]"
                          : "paper-bg border-rose-500/30 opacity-75"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-9 h-9 rounded-lg paper-bg border border-[var(--border-color)] p-1.5 flex items-center justify-center shrink-0">
                          <ClubLogo
                            clubName={club.canonicalName}
                            year={selectedYear}
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-black text-[var(--text-primary)] truncate">
                            {club.eraDisplayName}
                          </div>
                          <div className="text-[10px] text-amber-400/90 font-semibold truncate">
                            {club.crestEra.eraLabel}
                          </div>
                          <div className="text-[10px] text-[var(--text-muted)] truncate">
                            {club.eraLeague} • Tier {club.eraTier}
                          </div>
                          <div className="text-[10px] font-bold tabular-nums mt-0.5">
                            <span className="text-[var(--text-secondary)]">
                              Est. {club.founded}
                            </span>
                            {" • "}
                            {club.isActive ? (
                              <span className="text-emerald-400">Active in {selectedYear}</span>
                            ) : (
                              <span className="text-rose-400">
                                Gated (Founded {club.founded})
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0 tabular-nums">
                        <div className="text-xs font-black text-amber-400">{club.eraOvr}</div>
                        <div className="text-[9px] font-bold uppercase text-[var(--text-muted)]">
                          OVR
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
