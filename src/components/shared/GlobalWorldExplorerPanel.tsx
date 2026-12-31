import React, { useMemo, useState } from "react";
import {
  ArrowRightLeft,
  ChevronRight,
  Database,
  Filter,
  Globe,
  Layers,
  Search,
  Trophy,
  Users,
} from "lucide-react";
import type {
  CanonicalPlayer,
  CanonicalTransferRecord,
  DataVerificationStatus,
  SharedWorldSnapshot,
  WorldGenderScope,
} from "../../types/globalDatabase";
import type { ScoutPlayerKnowledge } from "../../types/scoutCareer";
import {
  queryCanonicalPlayers,
} from "../../engine/GlobalDatabaseEngine";
import {
  DEFAULT_SHARED_UNIVERSE_ID,
  getOrInitSharedWorld,
  sharedSnapshotToLeagueSchedule,
} from "../../engine/SharedWorldStore";
import { LeagueScheduleAndStandingsPanel } from "./LeagueScheduleAndStandingsPanel";
import { ClubLogo } from "../ClubLogo";
import { CompetitionLogo } from "../CompetitionLogo";

export interface GlobalWorldExplorerPanelProps {
  mode: "AGENT" | "SCOUT";
  universeId?: string;
  seasonYear?: number;
  scoutKnowledge?: Record<string, ScoutPlayerKnowledge>;
  highlightedClubs?: Array<{ clubName: string; tag: string }>;
  onSelectPlayer?: (player: CanonicalPlayer) => void;
  selectActionLabel?: string;
}

type ExplorerTab = "PLAYERS" | "COMPETITIONS" | "TRANSFERS";

const POSITIONS = [
  "ALL",
  "GK",
  "CB",
  "LB",
  "RB",
  "CDM",
  "CM",
  "CAM",
  "LW",
  "RW",
  "CF",
  "ST",
];

function formatProvenanceLabel(status: DataVerificationStatus): string {
  if (status === "VERIFIED_REAL") return "Verified Real";
  if (status === "ESTIMATED") return "Estimated Profile";
  return "Simulated";
}

function formatProvenanceTone(status: DataVerificationStatus): string {
  if (status === "VERIFIED_REAL") return "text-emerald-600 dark:text-emerald-400";
  if (status === "ESTIMATED") return "text-amber-600 dark:text-amber-400";
  return "text-[var(--text-secondary)]";
}

export const GlobalWorldExplorerPanel: React.FC<GlobalWorldExplorerPanelProps> = ({
  mode,
  universeId = DEFAULT_SHARED_UNIVERSE_ID,
  seasonYear = 2026,
  scoutKnowledge,
  highlightedClubs = [],
  onSelectPlayer,
  selectActionLabel,
}) => {
  const [activeTab, setActiveTab] = useState<ExplorerTab>("PLAYERS");

  // Player Search & Filters
  const [search, setSearch] = useState("");
  const [genderFilter, setGenderFilter] = useState<"ALL" | WorldGenderScope>("ALL");
  const [posFilter, setPosFilter] = useState("ALL");
  const [divisionFilter, setDivisionFilter] = useState<number | "ALL">("ALL");
  const [maxAge, setMaxAge] = useState<number>(40);
  const [expiringOnly, setExpiringOnly] = useState(false);
  const [freeAgentsOnly, setFreeAgentsOnly] = useState(false);
  const [unrepresentedOnly, setUnrepresentedOnly] = useState(false);
  const [seekingMoveOnly, setSeekingMoveOnly] = useState(false);
  const [provenanceFilter, setProvenanceFilter] = useState<"ALL" | DataVerificationStatus>("ALL");
  const [sortBy, setSortBy] = useState<"OVR" | "POTENTIAL" | "VALUE" | "AGE" | "CONTRACT" | "FORM">("OVR");
  const [visibleLimit, setVisibleLimit] = useState(60);

  // Competitions state
  const [selectedLeague, setSelectedLeague] = useState<string>("");

  // Transfer Ledger filter
  const [ledgerSourceFilter, setLedgerSourceFilter] = useState<
    "ALL" | "AGENT_CAREER" | "SCOUT_CAREER" | "WORLD_SIM"
  >("ALL");

  const world: SharedWorldSnapshot = useMemo(
    () => getOrInitSharedWorld(seasonYear, universeId),
    [seasonYear, universeId],
  );

  const schedule = useMemo(() => sharedSnapshotToLeagueSchedule(world), [world]);

  const filteredPlayers = useMemo(() => {
    return queryCanonicalPlayers(world, {
      search,
      gender: genderFilter,
      position: posFilter,
      divisionLevel: divisionFilter,
      maxAge: maxAge < 40 ? maxAge : undefined,
      contractExpiringOnly: expiringOnly,
      freeAgentsOnly,
      unrepresentedOnly,
      unhappyOrTransferSeekingOnly: seekingMoveOnly,
      verificationStatus: provenanceFilter,
      sortBy,
    });
  }, [
    world,
    search,
    genderFilter,
    posFilter,
    divisionFilter,
    maxAge,
    expiringOnly,
    freeAgentsOnly,
    unrepresentedOnly,
    seekingMoveOnly,
    provenanceFilter,
    sortBy,
  ]);

  const displayedPlayers = useMemo(
    () => filteredPlayers.slice(0, visibleLimit),
    [filteredPlayers, visibleLimit],
  );

  const competitionsList = useMemo(
    () =>
      Object.values(world.competitionsById).sort(
        (a, b) => a.divisionLevel - b.divisionLevel || a.country.localeCompare(b.country),
      ),
    [world],
  );

  const activeCompetition = useMemo(() => {
    if (selectedLeague) {
      const found = competitionsList.find((c) => c.name === selectedLeague);
      if (found) return found;
    }
    return competitionsList[0];
  }, [competitionsList, selectedLeague]);

  const filteredLedger: CanonicalTransferRecord[] = useMemo(() => {
    if (ledgerSourceFilter === "ALL") return world.transferLedger;
    return world.transferLedger.filter((t) => t.initiatedBy === ledgerSourceFilter);
  }, [world.transferLedger, ledgerSourceFilter]);

  const stats = world.stats;
  const monthShort = [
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
  ][Math.max(0, Math.min(11, world.currentDate.month - 1))];

  return (
    <div className="space-y-4">
      {/* World Coverage & Provenance Header Strip */}
      <div className="border border-[var(--border-color)] bg-[var(--bg-secondary)]">
        <div className="px-4 py-3 border-b border-[var(--border-color)] flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-primary)]">
              <Database className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
              <span>Global Football Database &amp; Shared World Index</span>
            </div>
            <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
              Canonical world date {world.currentDate.day} {monthShort} {world.currentDate.year} ·{" "}
              {world.seasonLabel} · Synchronized across Agent &amp; Scout Careers
              {mode === "SCOUT" ? " · Scout Fog-of-War Active" : ""}
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 border border-[var(--border-color)] bg-[var(--bg-primary)]">
            <button
              type="button"
              onClick={() => setActiveTab("PLAYERS")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === "PLAYERS"
                  ? "bg-[var(--accent-primary)] text-[var(--accent-foreground)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              Global Players
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("COMPETITIONS")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === "COMPETITIONS"
                  ? "bg-[var(--accent-primary)] text-[var(--accent-foreground)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Trophy className="w-3.5 h-3.5" />
              Competitions &amp; Tables
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("TRANSFERS")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === "TRANSFERS"
                  ? "bg-[var(--accent-primary)] text-[var(--accent-foreground)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <ArrowRightLeft className="w-3.5 h-3.5" />
              Global Transfer Ledger ({world.transferLedger.length})
            </button>
          </div>
        </div>

        {/* Tabular KPI Coverage Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 divide-y sm:divide-y-0 sm:divide-x divide-[var(--border-color)]">
          <div className="px-3.5 py-2.5">
            <div className="text-[11px] text-[var(--text-secondary)]">Total Players</div>
            <div className="text-base font-bold font-mono tabular-nums">
              {stats.totalPlayers.toLocaleString()}
            </div>
          </div>
          <div className="px-3.5 py-2.5">
            <div className="text-[11px] text-[var(--text-secondary)]">Verified Real</div>
            <div className="text-base font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
              {stats.verifiedRealPlayers.toLocaleString()}
            </div>
          </div>
          <div className="px-3.5 py-2.5">
            <div className="text-[11px] text-[var(--text-secondary)]">Simulated</div>
            <div className="text-base font-bold font-mono tabular-nums">
              {stats.simulatedPlayers.toLocaleString()}
            </div>
          </div>
          <div className="px-3.5 py-2.5">
            <div className="text-[11px] text-[var(--text-secondary)]">Women&apos;s Game</div>
            <div className="text-base font-bold font-mono tabular-nums">
              {stats.womenPlayers.toLocaleString()}
            </div>
          </div>
          <div className="px-3.5 py-2.5">
            <div className="text-[11px] text-[var(--text-secondary)]">Free Agents</div>
            <div className="text-base font-bold font-mono tabular-nums">
              {stats.freeAgentsCount.toLocaleString()}
            </div>
          </div>
          <div className="px-3.5 py-2.5">
            <div className="text-[11px] text-[var(--text-secondary)]">Active Clubs</div>
            <div className="text-base font-bold font-mono tabular-nums">
              {stats.totalClubs.toLocaleString()}
            </div>
          </div>
          <div className="px-3.5 py-2.5">
            <div className="text-[11px] text-[var(--text-secondary)]">Competitions</div>
            <div className="text-base font-bold font-mono tabular-nums">
              {stats.totalCompetitions.toLocaleString()}
            </div>
          </div>
          <div className="px-3.5 py-2.5">
            <div className="text-[11px] text-[var(--text-secondary)]">Countries</div>
            <div className="text-base font-bold font-mono tabular-nums">
              {stats.countriesCount.toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      {/* TAB 1: GLOBAL PLAYERS */}
      {activeTab === "PLAYERS" && (
        <div className="space-y-3">
          {/* Filter Bar */}
          <div className="p-3.5 border border-[var(--border-color)] bg-[var(--bg-secondary)] space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-4 h-4 text-[var(--text-secondary)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setVisibleLimit(60);
                  }}
                  placeholder="Search player, club, league, or nationality..."
                  className="w-full pl-9 pr-3 py-1.5 text-xs border border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
                />
              </div>

              <div className="flex items-center border border-[var(--border-color)] bg-[var(--bg-primary)] divide-x divide-[var(--border-color)]">
                {(["ALL", "MEN", "WOMEN"] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => {
                      setGenderFilter(g);
                      setVisibleLimit(60);
                    }}
                    className={`px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                      genderFilter === g
                        ? "bg-[var(--accent-primary)] text-[var(--accent-foreground)]"
                        : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {g === "ALL" ? "All Pools" : g === "MEN" ? "Men's" : "Women's"}
                  </button>
                ))}
              </div>

              <select
                value={posFilter}
                onChange={(e) => {
                  setPosFilter(e.target.value);
                  setVisibleLimit(60);
                }}
                aria-label="Filter by position"
                className="px-2.5 py-1.5 text-xs border border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-primary)]"
              >
                {POSITIONS.map((pos) => (
                  <option key={pos} value={pos}>
                    {pos === "ALL" ? "All Positions" : pos}
                  </option>
                ))}
              </select>

              <select
                value={divisionFilter === "ALL" ? "ALL" : String(divisionFilter)}
                onChange={(e) => {
                  const val = e.target.value;
                  setDivisionFilter(val === "ALL" ? "ALL" : Number(val));
                  setVisibleLimit(60);
                }}
                aria-label="Filter by division tier"
                className="px-2.5 py-1.5 text-xs border border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-primary)]"
              >
                <option value="ALL">All Divisions</option>
                <option value="1">Tier 1 (Top Flight)</option>
                <option value="2">Tier 2 (Second Div)</option>
                <option value="3">Tier 3 (Third Div)</option>
                <option value="4">Tier 4 (Fourth Div)</option>
                <option value="5">Tier 5 (National / Regional)</option>
                <option value="6">Tier 6 (Lower Non-League)</option>
                <option value="7">Tier 7 (Grassroots)</option>
              </select>

              <select
                value={provenanceFilter}
                onChange={(e) => {
                  setProvenanceFilter(e.target.value as "ALL" | DataVerificationStatus);
                  setVisibleLimit(60);
                }}
                aria-label="Filter by provenance"
                className="px-2.5 py-1.5 text-xs border border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-primary)]"
              >
                <option value="ALL">All Provenance</option>
                <option value="VERIFIED_REAL">Verified Real Only</option>
                <option value="ESTIMATED">Estimated Only</option>
                <option value="SIMULATED">Simulated Only</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                aria-label="Sort players"
                className="px-2.5 py-1.5 text-xs border border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-primary)]"
              >
                <option value="OVR">Sort: Rating</option>
                <option value="POTENTIAL">Sort: Potential</option>
                <option value="VALUE">Sort: Market Value</option>
                <option value="AGE">Sort: Youngest</option>
                <option value="CONTRACT">Sort: Contract Expiry</option>
                <option value="FORM">Sort: Match Form</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[var(--border-color)] text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 text-[11px] text-[var(--text-secondary)] mr-1">
                  <Filter className="w-3 h-3" /> Quick Filters:
                </span>
                <button
                  type="button"
                  onClick={() => setMaxAge((m) => (m === 21 ? 40 : 21))}
                  className={`px-2.5 py-1 text-xs border whitespace-nowrap shrink-0 cursor-pointer ${
                    maxAge <= 21
                      ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-foreground)] font-semibold"
                      : "border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-secondary)]"
                  }`}
                >
                  U21 Prospects
                </button>
                <button
                  type="button"
                  onClick={() => setExpiringOnly((v) => !v)}
                  className={`px-2.5 py-1 text-xs border whitespace-nowrap shrink-0 cursor-pointer ${
                    expiringOnly
                      ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-foreground)] font-semibold"
                      : "border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-secondary)]"
                  }`}
                >
                  Expiring ≤ 1y
                </button>
                <button
                  type="button"
                  onClick={() => setFreeAgentsOnly((v) => !v)}
                  className={`px-2.5 py-1 text-xs border whitespace-nowrap shrink-0 cursor-pointer ${
                    freeAgentsOnly
                      ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-foreground)] font-semibold"
                      : "border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-secondary)]"
                  }`}
                >
                  Free Agents
                </button>
                <button
                  type="button"
                  onClick={() => setUnrepresentedOnly((v) => !v)}
                  className={`px-2.5 py-1 text-xs border whitespace-nowrap shrink-0 cursor-pointer ${
                    unrepresentedOnly
                      ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-foreground)] font-semibold"
                      : "border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-secondary)]"
                  }`}
                >
                  Unrepresented
                </button>
                <button
                  type="button"
                  onClick={() => setSeekingMoveOnly((v) => !v)}
                  className={`px-2.5 py-1 text-xs border whitespace-nowrap shrink-0 cursor-pointer ${
                    seekingMoveOnly
                      ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-foreground)] font-semibold"
                      : "border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-secondary)]"
                  }`}
                >
                  Seeking Transfer
                </button>
              </div>

              <div className="font-mono tabular-nums text-[11px] text-[var(--text-secondary)]">
                Showing {displayedPlayers.length} of {filteredPlayers.length.toLocaleString()} matches
              </div>
            </div>
          </div>

          {/* Data Table */}
          <div className="border border-[var(--border-color)] bg-[var(--bg-secondary)] overflow-x-auto">
            {displayedPlayers.length === 0 ? (
              <div className="p-8 text-center text-xs text-[var(--text-secondary)] space-y-2">
                <div>No players match the selected database filters.</div>
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setGenderFilter("ALL");
                    setPosFilter("ALL");
                    setDivisionFilter("ALL");
                    setMaxAge(40);
                    setExpiringOnly(false);
                    setFreeAgentsOnly(false);
                    setUnrepresentedOnly(false);
                    setSeekingMoveOnly(false);
                    setProvenanceFilter("ALL");
                  }}
                  className="px-3 py-1.5 text-xs font-semibold border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-color)] bg-[var(--bg-primary)] text-[11px] text-[var(--text-secondary)]">
                    <th className="py-2.5 px-3 font-semibold">Player</th>
                    <th className="py-2.5 px-2.5 font-semibold">Pos / Age</th>
                    <th className="py-2.5 px-2.5 font-semibold">Club &amp; Competition</th>
                    <th className="py-2.5 px-2.5 font-semibold text-right">OVR / POT</th>
                    <th className="py-2.5 px-2.5 font-semibold text-right">Value / Wage</th>
                    <th className="py-2.5 px-2.5 font-semibold">Contract &amp; Agent</th>
                    <th className="py-2.5 px-2.5 font-semibold">Provenance</th>
                    {onSelectPlayer && <th className="py-2.5 px-3 text-right font-semibold">Action</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-color)]">
                  {displayedPlayers.map((p) => {
                    const known = mode === "SCOUT" ? scoutKnowledge?.[p.id] : undefined;
                    const isMasked = mode === "SCOUT" && !known;

                    const ovrText = isMasked
                      ? "??"
                      : mode === "SCOUT" && known
                        ? `${known.estOvrMin}–${known.estOvrMax}`
                        : String(p.ovr);
                    const potText = isMasked
                      ? "??"
                      : mode === "SCOUT" && known
                        ? `${known.estPotMin}–${known.estPotMax}`
                        : String(p.potential);
                    const valueText = isMasked
                      ? "Est. Pending"
                      : mode === "SCOUT" && known
                        ? `€${known.estMarketValueMin}–${known.estMarketValueMax}M`
                        : `€${p.marketValueM.toFixed(1)}M`;

                    const agentSummary =
                      p.representationStatus === "PLAYER_AGENCY"
                        ? p.currentAgencyName || "User Agency Client"
                        : p.representationStatus !== "UNREPRESENTED"
                          ? p.currentAgencyName ||
                            (p.representationStatus === "EXPIRING_AGENCY"
                              ? "Expiring Agency"
                              : "Represented")
                          : "Unrepresented";

                    return (
                      <tr
                        key={p.id}
                        className="hover:bg-[var(--bg-primary)]/60 transition-colors"
                      >
                        <td className="py-2.5 px-3">
                          <div className="font-semibold text-[var(--text-primary)]">{p.name}</div>
                          <div className="text-[11px] text-[var(--text-secondary)]">
                            {p.nationality} · {p.gender === "WOMEN" ? "Women" : "Men"} · Form{" "}
                            <span className="font-mono tabular-nums">{p.form.toFixed(1)}</span>
                          </div>
                        </td>
                        <td className="py-2.5 px-2.5 font-mono tabular-nums whitespace-nowrap">
                          {p.position} · {p.age}y
                        </td>
                        <td className="py-2.5 px-2.5">
                          <div className="flex items-center gap-1.5 font-medium text-[var(--text-primary)]">
                            {!p.isFreeAgent && (
                              <ClubLogo clubName={p.clubName} year={world.currentDate.year} className="w-4 h-4 shrink-0" />
                            )}
                            <span className="truncate max-w-[160px]">{p.clubName}</span>
                          </div>
                          <div className="text-[11px] text-[var(--text-secondary)] truncate max-w-[190px]">
                            {p.league} · Tier {p.divisionLevel}
                          </div>
                        </td>
                        <td className="py-2.5 px-2.5 text-right font-mono tabular-nums whitespace-nowrap">
                          <span className="font-bold text-[var(--text-primary)]">{ovrText}</span>
                          <span className="text-[var(--text-secondary)]"> / {potText}</span>
                          {mode === "SCOUT" && (
                            <div className="text-[10px] text-[var(--text-secondary)]">
                              {known ? `Stage ${known.knowledgeStage}/4` : "Unscouted"}
                            </div>
                          )}
                        </td>
                        <td className="py-2.5 px-2.5 text-right font-mono tabular-nums whitespace-nowrap">
                          <div className="font-semibold text-[var(--text-primary)]">{valueText}</div>
                          <div className="text-[11px] text-[var(--text-secondary)]">
                            {p.isFreeAgent ? "Free Agent" : `€${p.weeklyWageK}k/w`}
                          </div>
                        </td>
                        <td className="py-2.5 px-2.5">
                          <div className="font-mono tabular-nums text-[var(--text-primary)]">
                            {p.isFreeAgent
                              ? "No club contract"
                              : `${p.contractYearsLeft}y left (${p.contractExpiresYear})`}
                          </div>
                          <div className="text-[11px] text-[var(--text-secondary)] truncate max-w-[165px]">
                            {agentSummary}
                          </div>
                        </td>
                        <td className="py-2.5 px-2.5 whitespace-nowrap">
                          <div className={`font-semibold ${formatProvenanceTone(p.provenance.verificationStatus)}`}>
                            {formatProvenanceLabel(p.provenance.verificationStatus)}
                          </div>
                          <div className="text-[10px] text-[var(--text-secondary)] truncate max-w-[140px]">
                            {p.provenance.source}
                          </div>
                        </td>
                        {onSelectPlayer && (
                          <td className="py-2.5 px-3 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => onSelectPlayer(p)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] cursor-pointer"
                            >
                              <span>{selectActionLabel || (mode === "SCOUT" ? "Open Dossier" : "Inspect")}</span>
                              <ChevronRight className="w-3 h-3" />
                            </button>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          {filteredPlayers.length > visibleLimit && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setVisibleLimit((v) => v + 60)}
                className="px-4 py-2 text-xs font-semibold border border-[var(--border-color)] bg-[var(--bg-secondary)] hover:border-[var(--accent-primary)] cursor-pointer"
              >
                Load 60 More Players ({filteredPlayers.length - visibleLimit} remaining)
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: COMPETITIONS & TABLES */}
      {activeTab === "COMPETITIONS" && (
        <div className="space-y-4">
          {activeCompetition && (
            <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)] flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <CompetitionLogo competitionName={activeCompetition.name} className="w-8 h-8 shrink-0" />
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[var(--text-primary)] truncate">
                    {activeCompetition.name}
                  </div>
                  <div className="text-[11px] text-[var(--text-secondary)]">
                    {activeCompetition.country} · Tier {activeCompetition.divisionLevel} ·{" "}
                    {activeCompetition.gender === "WOMEN" ? "Women's Pyramid" : "Men's Pyramid"} ·{" "}
                    {activeCompetition.format.replace(/_/g, " ")} ·{" "}
                    <span className={formatProvenanceTone(activeCompetition.provenance.verificationStatus)}>
                      {activeCompetition.isOfficialSchedule ? "Official Schedule" : "Simulated Schedule"}
                    </span>
                  </div>
                </div>
              </div>

              {activeCompetition.historicalChampions.length > 0 && (
                <div className="text-right text-[11px]">
                  <div className="text-[var(--text-secondary)] font-semibold">Recent Champions</div>
                  <div className="font-mono tabular-nums text-[var(--text-primary)]">
                    {activeCompetition.historicalChampions
                      .slice(0, 3)
                      .map((c) => `${c.seasonYear}: ${c.champion} (${formatProvenanceLabel(c.verificationStatus)})`)
                      .join(" · ")}
                  </div>
                </div>
              )}
            </div>
          )}

          <LeagueScheduleAndStandingsPanel
            schedule={schedule}
            currentDate={world.currentDate}
            defaultLeague={activeCompetition?.name}
            selectedLeagueOverride={selectedLeague || undefined}
            onLeagueChange={(lg) => setSelectedLeague(lg)}
            highlightedClubs={highlightedClubs}
            accentColor={mode === "AGENT" ? "indigo" : "emerald"}
          />
        </div>
      )}

      {/* TAB 3: GLOBAL TRANSFER LEDGER */}
      {activeTab === "TRANSFERS" && (
        <div className="space-y-3">
          <div className="p-3.5 border border-[var(--border-color)] bg-[var(--bg-secondary)] flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-[var(--text-secondary)]">
              <span className="font-semibold text-[var(--text-primary)]">Canonical Transfer Ledger:</span>{" "}
              Every completed transfer across Agent Career, Scout Career, and AI World Simulation.
            </div>
            <div className="flex items-center border border-[var(--border-color)] bg-[var(--bg-primary)] divide-x divide-[var(--border-color)]">
              {(
                [
                  { id: "ALL", label: "All Sources" },
                  { id: "AGENT_CAREER", label: "Agent Deals" },
                  { id: "SCOUT_CAREER", label: "Scout Signings" },
                  { id: "WORLD_SIM", label: "World AI" },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLedgerSourceFilter(item.id)}
                  className={`px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                    ledgerSourceFilter === item.id
                      ? "bg-[var(--accent-primary)] text-[var(--accent-foreground)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="border border-[var(--border-color)] bg-[var(--bg-secondary)] overflow-x-auto">
            {filteredLedger.length === 0 ? (
              <div className="p-8 text-center text-xs text-[var(--text-secondary)] space-y-1">
                <Globe className="w-6 h-6 mx-auto opacity-60" />
                <div className="font-semibold text-[var(--text-primary)]">No Transfers Recorded Yet</div>
                <div>
                  Advance the calendar into an active transfer window or complete client / scouting deals to populate the shared ledger.
                </div>
              </div>
            ) : (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-color)] bg-[var(--bg-primary)] text-[11px] text-[var(--text-secondary)]">
                    <th className="py-2.5 px-3 font-semibold">Date</th>
                    <th className="py-2.5 px-2.5 font-semibold">Player</th>
                    <th className="py-2.5 px-2.5 font-semibold">Move</th>
                    <th className="py-2.5 px-2.5 font-semibold text-right">Fee / Terms</th>
                    <th className="py-2.5 px-2.5 font-semibold">Origin</th>
                    <th className="py-2.5 px-3 font-semibold">Reason</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-color)]">
                  {filteredLedger.slice(0, 100).map((t) => (
                    <tr key={t.id} className="hover:bg-[var(--bg-primary)]/60 transition-colors">
                      <td className="py-2.5 px-3 font-mono tabular-nums whitespace-nowrap text-[var(--text-secondary)]">
                        {t.dateLabel}
                      </td>
                      <td className="py-2.5 px-2.5">
                        <div className="font-semibold text-[var(--text-primary)]">{t.playerName}</div>
                        <div className="text-[11px] text-[var(--text-secondary)]">
                          {t.position} · {t.age}y · {t.gender === "WOMEN" ? "Women" : "Men"}
                        </div>
                      </td>
                      <td className="py-2.5 px-2.5">
                        <div className="text-[var(--text-primary)]">
                          {t.fromClubName} → <span className="font-semibold">{t.toClubName}</span>
                        </div>
                        <div className="text-[11px] text-[var(--text-secondary)]">{t.toLeague}</div>
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono tabular-nums whitespace-nowrap">
                        <div className="font-semibold text-[var(--text-primary)]">
                          {t.dealType === "FREE" ? "Free" : `€${t.feeM.toFixed(1)}M`}
                        </div>
                        <div className="text-[11px] text-[var(--text-secondary)]">
                          {t.contractYears}y · €{t.weeklyWageK}k/w
                        </div>
                      </td>
                      <td className="py-2.5 px-2.5 whitespace-nowrap text-[var(--text-secondary)]">
                        <div>
                          {t.initiatedBy === "AGENT_CAREER"
                            ? "Agent Deal"
                            : t.initiatedBy === "SCOUT_CAREER"
                              ? "Scout Signing"
                              : "World Sim"}
                        </div>
                        <div className="text-[10px]">
                          <Layers className="w-3 h-3 inline mr-1 opacity-70" />
                          {formatProvenanceLabel(t.verificationStatus)}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-[var(--text-secondary)] max-w-[260px]">
                        {t.reason}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
