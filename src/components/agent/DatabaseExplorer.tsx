import React, { useState, useMemo } from "react";
import {
  ArrowLeft, Search, User, Shield, Star, Sparkles,
  Zap, ChevronRight, X, Compass, CheckCircle
} from "lucide-react";
import { AgentCareerSave } from "../../types/agentCareer";
import {
  RAW_PLAYERS,
  getFullAttributes,
  getSeasonalOvrForYear,
  getCalibratedPlayerPotential,
} from "../../data/players";
import { CLUBS } from "../../data/db";
import { SEPTEMBER_2026_ROSTER, inferPlayerLeagueTier, inferPlayerRegion } from "../../data/september2026Roster";
import { calculateOvr } from "../../utils/ovrSystem";
import { calculateDynamicMarketValue } from "../../engine/TransferMarketEngine";
import ClubLogo from "../ClubLogo";
import { HorizontalTabStrip } from "./HorizontalTabStrip";

interface Props {
  onBack: () => void;
  currentSave: AgentCareerSave | null;
}

interface ProcessedPlayer {
  id: string;
  name: string;
  nationality: string;
  club: string;
  position: string;
  ovr: number;
  potential: number;
  age: number;
  marketValue: number; // Always normalized to raw Euros
  attributes: any;
  realStats?: any;
  height: number;
  preferredFoot: string;
  isWonderkid: boolean;
  isSuperstar: boolean;
  isLegend: boolean;
  regionKey: string;
  leagueTier: "TOP_5" | "TIER_2" | "LOWER_DIV" | "ACADEMY";
  isFogged?: boolean;
  fogReportLevel?: 1 | 2 | 3;
  fogPotMin?: number;
  fogPotMax?: number;
}

const normalizeEuroValue = (
  rawVal: number | undefined,
  fallbackArgs: { age: number; ovr: number; potential: number; position: string }
): number => {
  if (typeof rawVal === "number" && rawVal > 0) {
    // Save clients & scoutedProspects store marketValue in €Millions (e.g. 1.2 or 45)
    return rawVal <= 5000 ? Math.round(rawVal * 1_000_000) : Math.round(rawVal);
  }
  return calculateDynamicMarketValue(fallbackArgs);
};

export const DatabaseExplorer: React.FC<Props> = ({ onBack, currentSave }) => {
  const [tab, setTab] = useState<"PLAYERS" | "CLUBS">("PLAYERS");
  const [search, setSearch] = useState("");
  const [positionFilter, setPositionFilter] = useState<string>("ALL");
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [regionFilter, setRegionFilter] = useState<string>("ALL");
  const [leagueTierFilter, setLeagueTierFilter] = useState<string>("ALL");
  const [sortBy, setSortBy] = useState<"OVR" | "POTENTIAL" | "VALUE" | "AGE" | "NAME">("OVR");
  const [visibleLimit, setVisibleLimit] = useState<number>(36);
  const [visibleClubLimit, setVisibleClubLimit] = useState<number>(36);

  const [selectedPlayer, setSelectedPlayer] = useState<ProcessedPlayer | null>(null);
  const [selectedClub, setSelectedClub] = useState<any | null>(null);

  const allPlayers = useMemo<ProcessedPlayer[]>(() => {
    const activeYear = currentSave?.currentYear || 2026;
    const seenNames = new Set<string>();
    const list: ProcessedPlayer[] = [];
    const rawPlayerByName = new Map<string, (typeof RAW_PLAYERS)[number]>();
    for (const rp of RAW_PLAYERS) {
      rawPlayerByName.set(rp.name.trim().toLowerCase(), rp);
    }

    if (currentSave) {
      (currentSave.clients || []).forEach((c, idx) => {
        const key = c.name.trim().toLowerCase();
        if (seenNames.has(key)) return;
        seenNames.add(key);
        const template = rawPlayerByName.get(key);
        const ovr = c.ovr || 75;
        const age = c.age || 22;
        const potential = template
          ? Math.max(ovr, c.potential || 0, getCalibratedPlayerPotential(template, age, ovr))
          : Math.max(ovr, c.potential || ovr);
        list.push({
          id: c.id || `db_client_${idx}`,
          name: c.name,
          nationality: c.nationality || "Unknown",
          club: c.club?.name || "Free Agent",
          position: c.position || "ST",
          ovr,
          potential,
          age,
          marketValue: normalizeEuroValue(c.marketValue, { age, ovr, potential, position: c.position || "ST" }),
          attributes: c.attributes || (template ? getFullAttributes(template) : {}),
          realStats: template?.realStats,
          height: c.height || 182,
          preferredFoot: c.preferredFoot || "Right",
          isWonderkid: potential >= 86 && age <= 21,
          isSuperstar: ovr >= 85,
          isLegend: Boolean(template?.realStats && (template.realStats.bdos > 0 || template.realStats.wcs > 0 || template.realStats.ucls >= 3)),
          regionKey: inferPlayerRegion(c.nationality || ""),
          leagueTier: inferPlayerLeagueTier(c.club?.league || "", c.club?.name, age),
        });
      });

      (currentSave.scoutedProspects || []).forEach((p, idx) => {
        const key = p.name.trim().toLowerCase();
        if (seenNames.has(key)) return;
        seenNames.add(key);
        const template = RAW_PLAYERS.find((rp) => rp.name.trim().toLowerCase() === key);
        const reportLevel = p.reportLevel ?? 1;
        const isFogged = reportLevel < 3;
        const ovr = isFogged ? (p.estimatedOvr || p.actualOvr || 72) : (p.actualOvr || p.estimatedOvr || 74);
        const age = p.age || 21;
        const potential = isFogged
          ? Math.round(((p.estimatedPotentialMin || ovr) + (p.estimatedPotentialMax || ovr + 6)) / 2)
          : Math.max(ovr, p.actualPotential || p.estimatedPotentialMax || ovr);
        list.push({
          id: p.id || `db_scout_${idx}`,
          name: p.name,
          nationality: p.nationality || "Unknown",
          club: p.club?.name || "Free Agent",
          position: p.position || "ST",
          ovr,
          potential,
          age,
          marketValue: normalizeEuroValue(p.marketValue, { age, ovr: p.actualOvr || ovr, potential: p.actualPotential || potential, position: p.position || "ST" }),
          attributes: p.attributes || (template ? getFullAttributes(template) : {}),
          realStats: template?.realStats,
          height: p.height || 182,
          preferredFoot: p.preferredFoot || "Right",
          isWonderkid: Boolean(p.isWonderkid || (potential >= 85 && age <= 21)),
          isSuperstar: ovr >= 85,
          isLegend: Boolean(template?.realStats && (template.realStats.bdos > 0 || template.realStats.wcs > 0 || template.realStats.ucls >= 3)),
          regionKey: p.regionKey || inferPlayerRegion(p.nationality || ""),
          leagueTier: p.leagueTier || inferPlayerLeagueTier(p.club?.league || "", p.club?.name, age),
          isFogged,
          fogReportLevel: reportLevel,
          fogPotMin: p.estimatedPotentialMin,
          fogPotMax: p.estimatedPotentialMax,
        });
      });
    }

    // Merge curated September 2026 global stars, wonderkids, Tier-2 & academy gems
    SEPTEMBER_2026_ROSTER.forEach((sp, idx) => {
      const key = sp.name.trim().toLowerCase();
      if (seenNames.has(key)) return;
      seenNames.add(key);
      const age = Math.max(16, Math.min(42, activeYear - sp.birthYear));
      const ovr = sp.ovr;
      const potential = Math.max(ovr, sp.potential);
      const mValue = Math.round(sp.marketValue * 1_000_000);
      list.push({
        id: `p_sep26_${idx}_${sp.name.replace(/\s+/g, "_")}`,
        name: sp.name,
        nationality: sp.nationality,
        club: sp.club,
        position: sp.position,
        ovr,
        potential,
        age,
        marketValue: mValue,
        attributes: {},
        height: sp.height || 181,
        preferredFoot: sp.preferredFoot || "Right",
        isWonderkid: age <= 21 && potential >= 84,
        isSuperstar: ovr >= 85,
        isLegend: false,
        regionKey: inferPlayerRegion(sp.nationality),
        leagueTier: inferPlayerLeagueTier(sp.league, sp.club, age),
      });
    });

    RAW_PLAYERS.forEach((p, index) => {
      const key = p.name.trim().toLowerCase();
      if (seenNames.has(key)) return;
      seenNames.add(key);

      const attributes = getFullAttributes(p);
      const peakOvr = calculateOvr(attributes, p.type);
      const birthYear = p.birthYear || (p.peakYear ? p.peakYear - 26 : 2000);
      const isHistoricalLegend = p.peakYear < 2022 && birthYear < 1986;

      const evalYear = isHistoricalLegend ? p.peakYear : activeYear;
      const age = Math.max(16, Math.min(42, evalYear - birthYear));
      const ovr = isHistoricalLegend
        ? peakOvr
        : getSeasonalOvrForYear(p, activeYear, peakOvr, attributes.longevity || 65);
      const potential = getCalibratedPlayerPotential(p, age, ovr);
      const mValue = calculateDynamicMarketValue({ age, ovr, potential, position: p.type });

      list.push({
        id: `p_raw_${index}_${p.name.replace(/\s+/g, "_")}`,
        name: p.name,
        nationality: p.nation,
        club: p.club || "Free Agent",
        position: p.type,
        ovr,
        potential,
        age,
        marketValue: mValue,
        attributes,
        realStats: p.realStats,
        height: p.height || 182,
        preferredFoot: p.preferredFoot || "Right",
        isWonderkid: !isHistoricalLegend && potential >= 86 && age <= 21,
        isSuperstar: ovr >= 85,
        isLegend: Boolean(
          isHistoricalLegend ||
            (p.realStats && (p.realStats.bdos > 0 || p.realStats.wcs > 0 || p.realStats.ucls >= 3))
        ),
        regionKey: inferPlayerRegion(p.nation || ""),
        leagueTier: inferPlayerLeagueTier("", p.club || "", age),
      });
    });

    return list;
  }, [currentSave]);

  const allClubs = useMemo(() => {
    if (currentSave && currentSave.clubProfiles && currentSave.clubProfiles.length > 0) {
      return currentSave.clubProfiles;
    }

    return CLUBS.map((c, index) => {
      const rep = c.reputation || 80;
      return {
        id: `club_db_${index}_${c.name.replace(/\s+/g, "_")}`,
        clubName: c.name,
        league: c.league || "Global Division 1",
        reputation: rep,
        tier: c.tier || 1,
        financialSituation: rep >= 87 ? "Wealthy" : rep >= 78 ? "Balanced" : "Financial Restraint",
        transferBudget: Math.round(Math.pow(1.08, rep - 50) * 8),
        wageBudget: Math.round(Math.pow(1.06, rep - 50) * 12),
        squadNeeds: c.tier === 1 ? ["ST", "CB", "CAM"] : ["CM", "RW", "ST"],
        preferredProfile: rep >= 86 ? "Galactico & Elite Superstars" : "Youth Development & High Value Prospect",
        tacticalNeed: "High Press & Dominant Possession",
      };
    });
  }, [currentSave]);

  const filteredPlayers = useMemo(() => {
    return allPlayers
      .filter((p) => {
        const matchesSearch =
          p.name.toLowerCase().includes(search.toLowerCase()) ||
          p.club.toLowerCase().includes(search.toLowerCase()) ||
          p.nationality.toLowerCase().includes(search.toLowerCase());
        if (!matchesSearch) return false;

        if (positionFilter === "FW" && !["ST", "CF", "RW", "LW"].includes(p.position)) return false;
        if (positionFilter === "MF" && !["CAM", "CM", "CDM", "RM", "LM"].includes(p.position)) return false;
        if (positionFilter === "DF" && !["CB", "LB", "RB", "LWB", "RWB"].includes(p.position)) return false;
        if (positionFilter === "GK" && p.position !== "GK") return false;

        if (categoryFilter === "SUPERSTAR" && !p.isSuperstar) return false;
        if (categoryFilter === "WONDERKID" && !p.isWonderkid) return false;
        if (categoryFilter === "FREE_AGENT" && p.club !== "Free Agent") return false;
        if (categoryFilter === "LEGEND" && !p.isLegend) return false;

        if (regionFilter !== "ALL" && p.regionKey !== regionFilter) return false;
        if (leagueTierFilter !== "ALL" && p.leagueTier !== leagueTierFilter) return false;

        return true;
      })
      .sort((a, b) => {
        if (sortBy === "OVR") return b.ovr - a.ovr;
        if (sortBy === "POTENTIAL") return b.potential - a.potential;
        if (sortBy === "VALUE") return b.marketValue - a.marketValue;
        if (sortBy === "AGE") return a.age - b.age;
        if (sortBy === "NAME") return a.name.localeCompare(b.name);
        return 0;
      });
  }, [allPlayers, search, positionFilter, categoryFilter, regionFilter, leagueTierFilter, sortBy]);

  const filteredClubs = useMemo(() => {
    return allClubs
      .filter((c: any) => {
        const name = c.clubName || c.name || "";
        const league = c.league || "";
        return (
          name.toLowerCase().includes(search.toLowerCase()) ||
          league.toLowerCase().includes(search.toLowerCase())
        );
      })
      .sort((a: any, b: any) => (b.reputation || 0) - (a.reputation || 0));
  }, [allClubs, search]);

  const getCoreStats = (att: any) => {
    if (!att) return { pace: 70, shooting: 70, passing: 70, dribbling: 70, defending: 70, physical: 70 };
    return {
      pace: Math.round(((att.sprintSpeed || att.pace || 70) + (att.acceleration || 70)) / 2),
      shooting: Math.round(((att.finishing || 70) + (att.shotPower || 70) + (att.positioning || 70)) / 3),
      passing: Math.round(((att.shortPassing || att.passing || 70) + (att.vision || 70) + (att.longPassing || 70)) / 3),
      dribbling: Math.round(((att.dribbling || 70) + (att.ballControl || 70) + (att.agility || 70)) / 3),
      defending: Math.round(((att.defending || att.defensiveAwareness || att.standingTackle || att.tackling || 70) + (att.interceptions || 70)) / 2),
      physical: Math.round(((att.stamina || 70) + (att.strength || 70) + (att.aggression || 70)) / 3),
    };
  };

  return (
    <div className="flex-1 flex flex-col min-h-[100dvh] h-full paper-bg text-[var(--text-primary)] overflow-hidden relative">
      {/* Top Bar */}
      <div className="px-3.5 py-3 sm:p-5 border-b border-[var(--border-color)] paper-darker flex items-center justify-between gap-2 shrink-0 z-10">
        <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
          <button
            onClick={onBack}
            className="hidden sm:flex items-center gap-2 px-3 py-2 min-h-[44px] rounded-xl paper-bg hover:bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all text-sm font-bold border border-[var(--border-color)] shrink-0"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Menu
          </button>
          <div className="min-w-0">
            <h1 className="text-base sm:text-xl font-black uppercase tracking-wider text-[var(--text-primary)] flex items-center gap-2 truncate">
              <Compass className="w-5 h-5 text-cyan-500 shrink-0" />
              <span className="truncate">Global Database Explorer</span>
            </h1>
            <p className="text-xs text-[var(--text-muted)] font-medium hidden sm:block">
              Scout top talents, wonderkids, real icons, and global club profiles
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {currentSave ? (
            <span className="text-[11px] sm:text-xs bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold px-2.5 sm:px-3 py-1 rounded-full border border-emerald-500/30 flex items-center gap-1.5">
              <CheckCircle className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden xs:inline">Save Sync</span> ({currentSave.currentYear})
            </span>
          ) : (
            <span className="text-[11px] sm:text-xs bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 font-bold px-2.5 sm:px-3 py-1 rounded-full border border-cyan-500/30 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Master Football Database</span>
              <span className="sm:hidden">Master DB</span>
            </span>
          )}
        </div>
      </div>

      {/* Control Tabs & Search Header */}
      <div className="p-3 sm:p-4 border-b border-[var(--border-color)] paper-darker flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-1.5 bg-[var(--bg-primary)] p-1 rounded-xl border border-[var(--border-color)] self-start overflow-x-auto scrollbar-none max-w-full">
          <button
            onClick={() => setTab("PLAYERS")}
            className={`px-3.5 sm:px-4 py-2 min-h-[44px] rounded-lg font-black text-xs sm:text-sm transition-all flex items-center gap-2 uppercase tracking-wide whitespace-nowrap ${
              tab === "PLAYERS"
                ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/20"
                : "text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)]"
            }`}
          >
            <User className="w-4 h-4" /> Players ({allPlayers.length})
          </button>
          <button
            onClick={() => setTab("CLUBS")}
            className={`px-3.5 sm:px-4 py-2 min-h-[44px] rounded-lg font-black text-xs sm:text-sm transition-all flex items-center gap-2 uppercase tracking-wide whitespace-nowrap ${
              tab === "CLUBS"
                ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/20"
                : "text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)]"
            }`}
          >
            <Shield className="w-4 h-4" /> Clubs ({allClubs.length})
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative flex-1 md:max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            placeholder={tab === "PLAYERS" ? "Search player, club, or nation..." : "Search club or league..."}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full min-h-[44px] bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl py-2.5 pl-10 pr-9 text-xs sm:text-sm text-[var(--text-primary)] outline-none focus:border-cyan-500 transition-all placeholder:text-[var(--text-muted)]"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Filter Toolbar for PLAYERS */}
      {tab === "PLAYERS" && (
        <div className="p-2.5 sm:px-4 paper-bg border-b border-[var(--border-color)] flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 shrink-0 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-[var(--text-muted)] font-bold uppercase tracking-wider text-[10px] shrink-0">Pos:</span>
            <HorizontalTabStrip
              items={[
                { id: "ALL", label: "All" },
                { id: "FW", label: "FW" },
                { id: "MF", label: "MF" },
                { id: "DF", label: "DF" },
                { id: "GK", label: "GK" },
              ]}
              activeId={positionFilter}
              onChange={(id) => setPositionFilter(id)}
              ariaLabel="Database position filter"
            />
          </div>

          <div className="flex items-center gap-2 min-w-0">
            <span className="text-[var(--text-muted)] font-bold uppercase tracking-wider text-[10px] shrink-0">Tier:</span>
            <HorizontalTabStrip
              items={[
                { id: "ALL", label: "All" },
                { id: "SUPERSTAR", label: "Superstars (85+)" },
                { id: "WONDERKID", label: "Wonderkids (86+)" },
                { id: "FREE_AGENT", label: "Free Agents" },
                { id: "LEGEND", label: "Real Icons" },
              ]}
              activeId={categoryFilter}
              onChange={(id) => setCategoryFilter(id)}
              ariaLabel="Database tier filter"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap shrink-0">
            <select
              value={regionFilter}
              onChange={(e) => { setRegionFilter(e.target.value); setVisibleLimit(60); }}
              className="min-h-[36px] bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--text-primary)] rounded-lg px-2.5 py-1 text-xs font-bold outline-none focus:border-cyan-500"
            >
              <option value="ALL">All Continents</option>
              <option value="EUROPE">Europe</option>
              <option value="EASTERN_EUROPE">Eastern Europe</option>
              <option value="SOUTH_AMERICA">South America</option>
              <option value="AFRICA">Africa</option>
              <option value="NORTH_AMERICA">North America</option>
              <option value="ASIA">Asia & Oceania</option>
            </select>

            <select
              value={leagueTierFilter}
              onChange={(e) => { setLeagueTierFilter(e.target.value); setVisibleLimit(60); }}
              className="min-h-[36px] bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--text-primary)] rounded-lg px-2.5 py-1 text-xs font-bold outline-none focus:border-cyan-500"
            >
              <option value="ALL">All League Tiers</option>
              <option value="TOP_5">Top-5 Leagues</option>
              <option value="TIER_2">Tier-2 Leagues</option>
              <option value="LOWER_DIV">Lower Divisions</option>
              <option value="ACADEMY">U18 Academies</option>
            </select>

            <span className="text-[var(--text-muted)] font-bold uppercase tracking-wider text-[10px]">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="min-h-[36px] bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--text-primary)] rounded-lg px-2.5 py-1 text-xs font-bold outline-none focus:border-cyan-500"
            >
              <option value="OVR">Current Rating (OVR)</option>
              <option value="POTENTIAL">Potential (POT)</option>
              <option value="VALUE">Market Value</option>
              <option value="AGE">Age (Youngest)</option>
              <option value="NAME">Name (A-Z)</option>
            </select>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-3.5 sm:p-6 pb-24 sm:pb-6">
        {tab === "PLAYERS" && (
          <div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
              {filteredPlayers.slice(0, visibleLimit).map((p) => (
                <div
                  key={p.id}
                  onClick={() => setSelectedPlayer(p)}
                  className="group relative paper-darker hover:bg-[var(--bg-tertiary)] border border-[var(--border-color)] hover:border-cyan-500/50 rounded-2xl p-4 transition-all duration-200 cursor-pointer shadow-lg hover:shadow-cyan-500/10 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-black bg-[var(--bg-tertiary)] text-[var(--text-primary)] px-2.5 py-0.5 rounded-md border border-[var(--border-color)]">
                        {p.position}
                      </span>
                      <div className="flex items-center gap-1.5 flex-wrap justify-end">
                        {p.isFogged && (
                          <span className="text-[10px] font-mono font-bold bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 px-2 py-0.5 rounded-md border border-indigo-500/30">
                            Lvl {p.fogReportLevel}/3
                          </span>
                        )}
                        {p.isSuperstar && (
                          <span className="text-[10px] font-bold bg-amber-500/20 text-amber-700 dark:text-amber-300 px-2 py-0.5 rounded-md border border-amber-500/30 flex items-center gap-1">
                            <Star className="w-2.5 h-2.5 fill-amber-500" /> STAR
                          </span>
                        )}
                        {p.isWonderkid && !p.isSuperstar && (
                          <span className="text-[10px] font-bold bg-purple-500/20 text-purple-700 dark:text-purple-300 px-2 py-0.5 rounded-md border border-purple-500/30 flex items-center gap-1">
                            <Zap className="w-2.5 h-2.5 fill-purple-500" /> GEM
                          </span>
                        )}
                        {p.isLegend && (
                          <span className="text-[10px] font-bold bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 px-2 py-0.5 rounded-md border border-cyan-500/30">
                            ICON
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-600 to-indigo-800 border border-[var(--border-color)] flex items-center justify-center font-black text-lg text-white shadow-inner shrink-0 group-hover:border-cyan-400 transition-colors">
                        {p.name.split(" ").map((n) => n[0]).join("").slice(0, 3)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-extrabold text-[var(--text-primary)] text-base truncate group-hover:text-cyan-500 transition-colors">
                          {p.name}
                        </h3>
                        <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] mt-0.5">
                          <span className="truncate">{p.nationality}</span>
                          <span>•</span>
                          <span className="shrink-0 font-mono tabular-nums">{p.age} yrs</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] mb-4 bg-[var(--bg-primary)] p-2 rounded-xl border border-[var(--border-color)]">
                      <ClubLogo clubName={p.club} className="w-4 h-4 shrink-0" />
                      <span className="truncate">{p.club}</span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[var(--border-color)] flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div>
                        <span className="text-[9px] uppercase font-bold text-[var(--text-muted)] block">OVR</span>
                        <span className="text-base font-black font-mono tabular-nums text-amber-500">
                          {p.isFogged ? `~${p.ovr}` : p.ovr}
                        </span>
                      </div>
                      <div className="w-px h-6 bg-[var(--border-color)]" />
                      <div>
                        <span className="text-[9px] uppercase font-bold text-[var(--text-muted)] block">POT</span>
                        <span className="text-base font-black font-mono tabular-nums text-emerald-500">
                          {p.isFogged && p.fogPotMin && p.fogPotMax ? `${p.fogPotMin}-${p.fogPotMax}` : p.potential}
                        </span>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-[9px] uppercase font-bold text-[var(--text-muted)] block">VALUE</span>
                      <span className="text-xs font-extrabold font-mono tabular-nums text-cyan-600 dark:text-cyan-400">
                        €{(p.marketValue / 1_000_000).toFixed(1)}M
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {filteredPlayers.length > visibleLimit && (
              <div className="flex justify-center mt-5">
                <button
                  onClick={() => setVisibleLimit((prev) => prev + 60)}
                  className="px-6 min-h-[44px] py-2.5 rounded-xl paper-darker hover:bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-xs font-black text-[var(--text-primary)] transition-all"
                >
                  Load More Players ({filteredPlayers.length - visibleLimit} remaining)
                </button>
              </div>
            )}

            {filteredPlayers.length === 0 && (
              <div className="text-center py-16 text-[var(--text-muted)]">
                <User className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p className="font-bold text-sm">No players matching filters found.</p>
              </div>
            )}
          </div>
        )}

        {tab === "CLUBS" && (
          <div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredClubs.slice(0, visibleClubLimit).map((c: any) => (
                <div
                  key={c.id || c.clubName}
                  onClick={() => setSelectedClub(c)}
                  className="cv-auto group paper-darker hover:bg-[var(--bg-tertiary)] border border-[var(--border-color)] hover:border-cyan-500/50 rounded-2xl p-5 transition-colors cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <ClubLogo clubName={c.clubName || c.name} className="w-10 h-10 shrink-0" />
                        <div className="min-w-0">
                          <h3 className="font-extrabold text-[var(--text-primary)] text-base truncate group-hover:text-cyan-500 transition-colors">
                            {c.clubName || c.name}
                          </h3>
                          <p className="text-xs text-[var(--text-muted)] font-medium truncate mt-0.5">
                            {c.league}
                          </p>
                        </div>
                      </div>

                      <span className="text-xs font-black bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 px-2.5 py-1 rounded-full border border-cyan-500/30 shrink-0 font-mono">
                        REP {c.reputation}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs mb-4">
                      <div className="bg-[var(--bg-primary)] p-2.5 rounded-xl border border-[var(--border-color)]">
                        <span className="text-[10px] text-[var(--text-muted)] uppercase font-bold block">Transfer Budget</span>
                        <span className="font-black font-mono text-emerald-500">€{c.transferBudget || 80}M</span>
                      </div>
                      <div className="bg-[var(--bg-primary)] p-2.5 rounded-xl border border-[var(--border-color)]">
                        <span className="text-[10px] text-[var(--text-muted)] uppercase font-bold block">Wage Budget</span>
                        <span className="font-black font-mono text-indigo-500 dark:text-indigo-400">€{c.wageBudget || 150}k/wk</span>
                      </div>
                    </div>

                    {c.squadNeeds && c.squadNeeds.length > 0 && (
                      <div className="mb-3">
                        <span className="text-[10px] text-[var(--text-muted)] font-bold uppercase block mb-1">Squad Targets</span>
                        <div className="flex flex-wrap gap-1">
                          {c.squadNeeds.map((need: string, i: number) => (
                            <span key={i} className="text-[10px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 px-2 py-0.5 rounded-md border border-amber-500/30">
                              {need}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-[var(--border-color)] flex items-center justify-between text-xs text-[var(--text-muted)] font-semibold">
                    <span>
                      Status: <strong className="text-[var(--text-primary)]">{c.financialSituation || "Balanced"}</strong>
                    </span>
                    <span className="text-cyan-600 dark:text-cyan-400 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                      View Profile <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {filteredClubs.length > visibleClubLimit && (
              <div className="mt-6 flex justify-center">
                <button
                  type="button"
                  onClick={() => setVisibleClubLimit((prev) => prev + 36)}
                  className="px-5 py-2.5 rounded-xl paper-darker border border-[var(--border-color)] hover:border-cyan-500/60 text-xs font-bold text-[var(--text-primary)] cursor-pointer"
                >
                  Load More Clubs ({filteredClubs.length - visibleClubLimit} remaining)
                </button>
              </div>
            )}

            {filteredClubs.length === 0 && (
              <div className="text-center py-16 text-[var(--text-muted)]">
                <Shield className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p className="font-bold text-sm">No clubs matching search found.</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Sticky Mobile Back Bar */}
      <div className="sm:hidden sticky-mobile-bar paper-darker border-t border-[var(--border-color)] px-4 py-2.5 flex items-center justify-between gap-3">
        <button
          onClick={onBack}
          className="flex-1 min-h-[44px] px-4 py-2 rounded-xl paper-bg border border-[var(--border-color)] text-[var(--text-primary)] font-bold text-xs flex items-center justify-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Agent Menu
        </button>
        <div className="text-[11px] font-mono font-bold text-[var(--text-muted)] shrink-0">
          {tab === "PLAYERS" ? `${filteredPlayers.length} Players` : `${filteredClubs.length} Clubs`}
        </div>
      </div>

      {/* PLAYER DOSSIER MODAL */}
      {selectedPlayer && (
        <div className="fixed inset-0 z-50 bg-black/78 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="paper-darker border border-[var(--border-color)] rounded-t-3xl sm:rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl relative space-y-5 max-h-[90dvh] overflow-y-auto pb-safe">
            <button
              onClick={() => setSelectedPlayer(null)}
              aria-label="Close player dossier"
              className="absolute top-3.5 right-3.5 min-w-[44px] min-h-[44px] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] p-2 rounded-xl paper-bg border border-[var(--border-color)]"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-4 pr-12">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-cyan-500 to-indigo-800 border border-cyan-400/40 flex items-center justify-center text-xl sm:text-2xl font-black text-white shadow-lg shrink-0">
                {selectedPlayer.name.split(" ").map((n) => n[0]).join("").slice(0, 3)}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-lg sm:text-xl font-black text-[var(--text-primary)] truncate">{selectedPlayer.name}</h2>
                  <span className="text-xs font-black bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 px-2.5 py-0.5 rounded-md border border-cyan-500/30">
                    {selectedPlayer.position}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)] font-medium mt-1">
                  <ClubLogo clubName={selectedPlayer.club} className="w-4 h-4 shrink-0" />
                  <span>{selectedPlayer.club}</span>
                  <span>•</span>
                  <span>{selectedPlayer.nationality}</span>
                  <span>•</span>
                  <span>{selectedPlayer.age} Yrs</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 sm:gap-3 bg-[var(--bg-primary)] p-3.5 sm:p-4 rounded-2xl border border-[var(--border-color)] text-center font-mono tabular-nums">
              <div>
                <span className="text-[10px] font-bold uppercase text-[var(--text-muted)] block">
                  {selectedPlayer.isFogged ? "Est. Rating" : "Rating"}
                </span>
                <span className="text-xl sm:text-2xl font-black text-amber-500">
                  {selectedPlayer.isFogged ? `~${selectedPlayer.ovr}` : selectedPlayer.ovr} OVR
                </span>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase text-[var(--text-muted)] block">
                  {selectedPlayer.isFogged ? "Scouted Range" : "Ceiling"}
                </span>
                <span className="text-xl sm:text-2xl font-black text-emerald-500">
                  {selectedPlayer.isFogged && selectedPlayer.fogPotMin && selectedPlayer.fogPotMax
                    ? `${selectedPlayer.fogPotMin}-${selectedPlayer.fogPotMax}`
                    : `${selectedPlayer.potential} POT`}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase text-[var(--text-muted)] block">Market Value</span>
                <span className="text-sm sm:text-base font-black text-cyan-600 dark:text-cyan-400 mt-1 block">
                  €{(selectedPlayer.marketValue / 1_000_000).toFixed(1)}M
                </span>
              </div>
            </div>

            {selectedPlayer.isFogged && (
              <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-xs text-indigo-700 dark:text-indigo-300 font-medium">
                Active Career Fog-of-War (Report Stage {selectedPlayer.fogReportLevel}/3): Commission deeper scouting in the Scouting Hub to uncover this player's exact OVR, true ceiling, and bust risk.
              </div>
            )}

            <div>
              <h3 className="text-xs font-black uppercase tracking-wider text-[var(--text-muted)] mb-2">Attribute Breakdown</h3>
              {(() => {
                const stats = getCoreStats(selectedPlayer.attributes);
                return (
                  <div className="grid grid-cols-2 gap-2 text-xs font-bold">
                    {[
                      { label: "Pace", val: stats.pace },
                      { label: "Shooting", val: stats.shooting },
                      { label: "Passing", val: stats.passing },
                      { label: "Dribbling", val: stats.dribbling },
                      { label: "Defending", val: stats.defending },
                      { label: "Physical", val: stats.physical },
                    ].map((st) => (
                      <div
                        key={st.label}
                        className="bg-[var(--bg-primary)] p-2.5 rounded-xl border border-[var(--border-color)] flex items-center justify-between"
                      >
                        <span className="text-[var(--text-muted)]">{st.label}</span>
                        <span className="text-[var(--text-primary)] font-black font-mono">{st.val}</span>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>

            <div className="bg-[var(--bg-primary)] p-4 rounded-2xl border border-[var(--border-color)] space-y-2 text-xs">
              <div className="flex justify-between gap-2 text-[var(--text-muted)]">
                <span>Height / Preferred Foot:</span>
                <strong className="text-[var(--text-primary)]">
                  {selectedPlayer.height} cm • {selectedPlayer.preferredFoot}
                </strong>
              </div>
              {selectedPlayer.realStats && (
                <div className="flex justify-between gap-2 text-[var(--text-muted)] border-t border-[var(--border-color)] pt-2">
                  <span>Icon Silverware & Trophies:</span>
                  <strong className="text-amber-500 text-right">
                    {selectedPlayer.realStats.bdos ? `${selectedPlayer.realStats.bdos}x Ballon d'Or ` : ""}
                    {selectedPlayer.realStats.ucls ? `${selectedPlayer.realStats.ucls}x Champions League` : ""}
                  </strong>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* CLUB DOSSIER MODAL */}
      {selectedClub && (
        <div className="fixed inset-0 z-50 bg-black/78 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="paper-darker border border-[var(--border-color)] rounded-t-3xl sm:rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl relative space-y-5 max-h-[90dvh] overflow-y-auto pb-safe">
            <button
              onClick={() => setSelectedClub(null)}
              aria-label="Close club dossier"
              className="absolute top-3.5 right-3.5 min-w-[44px] min-h-[44px] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] p-2 rounded-xl paper-bg border border-[var(--border-color)]"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-4 pr-12">
              <ClubLogo clubName={selectedClub.clubName || selectedClub.name} className="w-14 h-14 sm:w-16 sm:h-16 shrink-0" />
              <div className="min-w-0">
                <h2 className="text-lg sm:text-xl font-black text-[var(--text-primary)] truncate">
                  {selectedClub.clubName || selectedClub.name}
                </h2>
                <p className="text-xs text-[var(--text-muted)] font-medium">
                  {selectedClub.league} • Tier {selectedClub.tier || 1}
                </p>
                <span className="inline-block mt-1 text-[10px] font-bold bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 px-2 py-0.5 rounded-full border border-cyan-500/30">
                  Global Reputation: {selectedClub.reputation || 80}/100
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 bg-[var(--bg-primary)] p-4 rounded-2xl border border-[var(--border-color)] text-xs">
              <div>
                <span className="text-[var(--text-muted)] uppercase font-bold text-[10px] block">Transfer Budget</span>
                <span className="text-lg font-black font-mono text-emerald-500">€{selectedClub.transferBudget || 80}M</span>
              </div>
              <div>
                <span className="text-[var(--text-muted)] uppercase font-bold text-[10px] block">Wage Budget</span>
                <span className="text-lg font-black font-mono text-indigo-500 dark:text-indigo-400">€{selectedClub.wageBudget || 150}k/wk</span>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div className="bg-[var(--bg-primary)] p-3.5 rounded-xl border border-[var(--border-color)]">
                <span className="text-[var(--text-muted)] font-bold uppercase text-[10px] block mb-1">Recruitment Philosophy</span>
                <p className="font-semibold text-[var(--text-primary)]">{selectedClub.preferredProfile || "Elite & Youth Mix"}</p>
              </div>

              {selectedClub.squadNeeds && (
                <div className="bg-[var(--bg-primary)] p-3.5 rounded-xl border border-[var(--border-color)]">
                  <span className="text-[var(--text-muted)] font-bold uppercase text-[10px] block mb-1.5">Priority Transfer Targets</span>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedClub.squadNeeds.map((need: string, i: number) => (
                      <span
                        key={i}
                        className="text-xs font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 px-2.5 py-1 rounded-lg border border-amber-500/30"
                      >
                        {need} Position
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
