import React, { useEffect, useMemo, useState } from "react";
import {
  AgentCareerSave,
  AgentClient,
  AgentClubProfile,
} from "../../types/agentCareer";
import {
  Building2,
  Search,
  Send,
  Handshake,
  GraduationCap,
  ArrowRightLeft,
  CheckCircle2,
  X,
  Users,
  Wallet,
  Sparkles,
} from "lucide-react";
import ClubLogo from "../ClubLogo";
import { HorizontalTabStrip } from "./HorizontalTabStrip";
import { playSound } from "../../utils/audio";

interface Props {
  saveState: AgentCareerSave;
  onPitchClientToClub: (club: AgentClubProfile, client?: AgentClient) => void;
  onHostExecutiveMeeting?: (club: AgentClubProfile) => void;
  onProposeYouthLoan?: (client: AgentClient, club: AgentClubProfile) => void;
  onSignAcademyPathway?: (club: AgentClubProfile) => void;
}

type LeagueFilterKey =
  | "ALL"
  | "Premier League"
  | "La Liga"
  | "Bundesliga"
  | "Serie A"
  | "Ligue 1"
  | "TALENT_FACTORIES"
  | "LOWER_EUROPE"
  | "SOUTH_AMERICA"
  | "REST_OF_WORLD";

export const AgentClubContactsHub: React.FC<Props> = ({
  saveState,
  onPitchClientToClub,
  onHostExecutiveMeeting,
  onProposeYouthLoan,
  onSignAcademyPathway,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [leagueFilter, setLeagueFilter] = useState<LeagueFilterKey>("ALL");
  const [tierFilter, setTierFilter] = useState<"ALL" | "1" | "2" | "3" | "4">("ALL");
  const [budgetFilter, setBudgetFilter] = useState<"ALL" | "ELITE" | "MID" | "VALUE">("ALL");
  const [eliteAcademyOnly, setEliteAcademyOnly] = useState(false);
  const [sortBy, setSortBy] = useState<"RELATIONSHIP" | "ACADEMY" | "BUDGET" | "REPUTATION">("RELATIONSHIP");

  const [pitchingClub, setPitchingClub] = useState<AgentClubProfile | null>(null);
  const [loaningClub, setLoaningClub] = useState<AgentClubProfile | null>(null);
  const [pathwayClub, setPathwayClub] = useState<AgentClubProfile | null>(null);

  const [visibleCount, setVisibleCount] = useState(24);

  const clubs = useMemo(
    () => (saveState.clubProfiles || []).filter((c) => c.id !== "club_free_agents"),
    [saveState.clubProfiles]
  );

  const { trustedCount, pathwayCount, eliteAcademiesCount } = useMemo(() => {
    let trusted = 0;
    let pathway = 0;
    let elite = 0;
    for (const c of clubs) {
      if (c.relationship >= 35) trusted++;
      if (c.youthPathwayActive) pathway++;
      if ((c.academy?.rating ?? 0) >= 90) elite++;
    }
    return { trustedCount: trusted, pathwayCount: pathway, eliteAcademiesCount: elite };
  }, [clubs]);

  useEffect(() => {
    setVisibleCount(24);
  }, [searchQuery, leagueFilter, tierFilter, budgetFilter, eliteAcademyOnly, sortBy]);

  const filteredClubs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return clubs
      .filter((club) => {
        if (leagueFilter === "TALENT_FACTORIES") {
          if (!["Eredivisie", "Liga Portugal"].includes(club.league)) return false;
        } else if (leagueFilter === "LOWER_EUROPE") {
          const topFiveAndFactories = ["Premier League", "La Liga", "Bundesliga", "Serie A", "Ligue 1", "Eredivisie", "Liga Portugal"];
          if (club.region !== "EUROPE" || topFiveAndFactories.includes(club.league)) return false;
        } else if (leagueFilter === "SOUTH_AMERICA") {
          if (club.region !== "SOUTH_AMERICA") return false;
        } else if (leagueFilter === "REST_OF_WORLD") {
          if (club.region !== "REST_OF_WORLD") return false;
        } else if (leagueFilter !== "ALL") {
          if (club.league !== leagueFilter) return false;
        }

        if (tierFilter !== "ALL" && String(club.tier) !== tierFilter) return false;

        if (budgetFilter === "ELITE" && club.transferBudget < 100) return false;
        if (budgetFilter === "MID" && (club.transferBudget < 40 || club.transferBudget >= 100)) return false;
        if (budgetFilter === "VALUE" && club.transferBudget >= 40) return false;

        if (eliteAcademyOnly && (club.academy?.rating ?? 0) < 90) return false;

        if (q) {
          const hay = [
            club.clubName,
            club.league,
            club.country || "",
            club.sportingDirector?.name || "",
            club.academy?.name || "",
            club.academy?.directorName || "",
            ...(club.academy?.notableGraduates || []),
            ...club.squadNeeds,
          ]
            .join(" ")
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "ACADEMY") return (b.academy?.rating ?? 0) - (a.academy?.rating ?? 0);
        if (sortBy === "BUDGET") return b.transferBudget - a.transferBudget;
        if (sortBy === "REPUTATION") return b.reputation - a.reputation;
        if (b.youthPathwayActive !== a.youthPathwayActive) {
          return Number(Boolean(b.youthPathwayActive)) - Number(Boolean(a.youthPathwayActive));
        }
        return b.relationship - a.relationship;
      });
  }, [clubs, leagueFilter, tierFilter, budgetFilter, eliteAcademyOnly, searchQuery, sortBy]);

  const getRelBadge = (rel: number) => {
    if (rel >= 65) return { label: "Inner Circle", textClass: "text-emerald-600 dark:text-emerald-400", barClass: "bg-emerald-500" };
    if (rel >= 35) return { label: "Trusted", textClass: "text-sky-600 dark:text-sky-400", barClass: "bg-sky-500" };
    if (rel >= 10) return { label: "Known", textClass: "text-amber-600 dark:text-amber-400", barClass: "bg-amber-500" };
    if (rel > -20) return { label: "Cold", textClass: "text-[var(--text-muted)]", barClass: "bg-slate-400" };
    return { label: "Hostile", textClass: "text-rose-600 dark:text-rose-400", barClass: "bg-rose-500" };
  };

  const estimateLoanOdds = (client: AgentClient, club: AgentClubProfile): number => {
    if ((client.club?.name || "").trim().toLowerCase() === club.clubName.trim().toLowerCase()) return 0;
    const academyOpenness = club.academy?.loanOpenness ?? 75;
    const needsPosition = club.squadNeeds.includes(client.position);
    const ovrGap = client.ovr - (club.reputation - 15);
    const pathwayBonus = club.youthPathwayActive ? 18 : 0;
    const relBonus = Math.round((club.relationship || 0) * 0.22);
    const repBonus = Math.round((saveState.agent.reputation || 15) * 0.12);
    const youthBonus = client.age <= 21 ? 10 : client.age <= 23 ? 4 : -12;
    let prob = 36 + Math.round((academyOpenness - 70) * 0.65) + pathwayBonus + relBonus + repBonus + youthBonus;
    if (needsPosition) prob += 14;
    if (ovrGap >= -6 && ovrGap <= 10) prob += 10;
    else if (ovrGap < -14) prob -= 26;
    else if (ovrGap > 14) prob -= 12;
    return Math.max(8, Math.min(95, prob));
  };

  const eligibleLoanClients = useMemo(
    () =>
      (saveState.clients || []).filter(
        (c) => c.age <= 24 || c.contract?.squadRole === "Prospect" || c.contract?.squadRole === "Rotation"
      ),
    [saveState.clients]
  );

  return (
    <div id="agent-club-contacts-hub" className="space-y-4">
      {/* Compact Directory Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-[var(--border-color)]">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
            <span className="font-semibold text-indigo-600 dark:text-indigo-400">Sporting Director & Academy Network</span>
            <span aria-hidden="true">·</span>
            <span>Top-5 Europe, Talent Factories & South America</span>
          </div>
          <h2 className="text-lg sm:text-xl font-black text-[var(--text-primary)] tracking-tight mt-0.5">
            Global Club Contacts & Youth Academies
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs font-mono tabular-nums shrink-0">
          <div>
            <span className="text-[var(--text-muted)] font-sans mr-1.5">Clubs</span>
            <strong className="text-sm font-black text-[var(--text-primary)]">{clubs.length}</strong>
          </div>
          <span className="text-[var(--border-color)]" aria-hidden="true">|</span>
          <div>
            <span className="text-[var(--text-muted)] font-sans mr-1.5">Trusted</span>
            <strong className="text-sm font-black text-sky-600 dark:text-sky-400">{trustedCount}</strong>
          </div>
          <span className="text-[var(--border-color)]" aria-hidden="true">|</span>
          <div>
            <span className="text-[var(--text-muted)] font-sans mr-1.5">90+ Academies</span>
            <strong className="text-sm font-black text-amber-600 dark:text-amber-400">{eliteAcademiesCount}</strong>
          </div>
          <span className="text-[var(--border-color)]" aria-hidden="true">|</span>
          <div>
            <span className="text-[var(--text-muted)] font-sans mr-1.5">Pathways</span>
            <strong className="text-sm font-black text-emerald-600 dark:text-emerald-400">{pathwayCount}</strong>
          </div>
        </div>
      </div>

      {/* Scrollable League Filter Tabs */}
      <HorizontalTabStrip
        items={[
          { id: "ALL", label: "All Leagues", count: clubs.length },
          { id: "Premier League", label: "Premier League", count: clubs.filter((c) => c.league === "Premier League").length },
          { id: "La Liga", label: "La Liga", count: clubs.filter((c) => c.league === "La Liga").length },
          { id: "Bundesliga", label: "Bundesliga", count: clubs.filter((c) => c.league === "Bundesliga").length },
          { id: "Serie A", label: "Serie A", count: clubs.filter((c) => c.league === "Serie A").length },
          { id: "Ligue 1", label: "Ligue 1", count: clubs.filter((c) => c.league === "Ligue 1").length },
          {
            id: "TALENT_FACTORIES",
            label: "Eredivisie & Portugal",
            count: clubs.filter((c) => ["Eredivisie", "Liga Portugal"].includes(c.league)).length,
          },
          {
            id: "LOWER_EUROPE",
            label: "Other Europe & Div 2+",
            count: clubs.filter(
              (c) =>
                c.region === "EUROPE" &&
                !["Premier League", "La Liga", "Bundesliga", "Serie A", "Ligue 1", "Eredivisie", "Liga Portugal"].includes(c.league)
            ).length,
          },
          {
            id: "SOUTH_AMERICA",
            label: "South America",
            count: clubs.filter((c) => c.region === "SOUTH_AMERICA").length,
          },
          {
            id: "REST_OF_WORLD",
            label: "Americas, Asia & Africa",
            count: clubs.filter((c) => c.region === "REST_OF_WORLD").length,
          },
        ]}
        activeId={leagueFilter}
        onChange={(id) => setLeagueFilter(id as LeagueFilterKey)}
        ariaLabel="Filter clubs by league"
      />

      {/* Search & Attribute Filter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 p-3 rounded-xl paper-darker border border-[var(--border-color)]">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search club, academy (La Masia, Cobham...), director, or need (ST, CB)..."
            className="w-full pl-9 pr-3 py-2 min-h-[40px] rounded-lg text-xs paper-bg text-[var(--text-primary)] border border-[var(--border-color)] outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            value={tierFilter}
            onChange={(e) => setTierFilter(e.target.value as "ALL" | "1" | "2" | "3" | "4")}
            className="px-2.5 py-2 min-h-[40px] rounded-lg paper-bg border border-[var(--border-color)] text-[var(--text-primary)] font-medium outline-none"
          >
            <option value="ALL">All Tiers</option>
            <option value="1">Tier 1 Top-Flight</option>
            <option value="2">Tier 2 Challenger</option>
            <option value="3">Tier 3 Lower Division</option>
            <option value="4">Tier 4 Grassroots</option>
          </select>

          <select
            value={budgetFilter}
            onChange={(e) => setBudgetFilter(e.target.value as "ALL" | "ELITE" | "MID" | "VALUE")}
            className="px-2.5 py-2 min-h-[40px] rounded-lg paper-bg border border-[var(--border-color)] text-[var(--text-primary)] font-medium outline-none"
          >
            <option value="ALL">Any Budget</option>
            <option value="ELITE">€100M+ Warchest</option>
            <option value="MID">€40M–€99M</option>
            <option value="VALUE">Under €40M</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-2.5 py-2 min-h-[40px] rounded-lg paper-bg border border-[var(--border-color)] text-[var(--text-primary)] font-medium outline-none"
          >
            <option value="RELATIONSHIP">Sort: Relationship</option>
            <option value="ACADEMY">Sort: Academy Rating</option>
            <option value="BUDGET">Sort: Transfer Budget</option>
            <option value="REPUTATION">Sort: Club Prestige</option>
          </select>

          <button
            type="button"
            onClick={() => setEliteAcademyOnly((prev) => !prev)}
            className={`px-3 py-2 min-h-[40px] rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap ${
              eliteAcademyOnly
                ? "bg-amber-500/15 border-amber-500/50 text-amber-700 dark:text-amber-300"
                : "paper-bg border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            Elite Academies (90+)
          </button>
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
        <span>
          Showing <strong className="text-[var(--text-primary)] font-mono tabular-nums">{filteredClubs.length}</strong> of{" "}
          <span className="font-mono tabular-nums">{clubs.length}</span> clubs
        </span>
        {(searchQuery || leagueFilter !== "ALL" || tierFilter !== "ALL" || budgetFilter !== "ALL" || eliteAcademyOnly) && (
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setLeagueFilter("ALL");
              setTierFilter("ALL");
              setBudgetFilter("ALL");
              setEliteAcademyOnly(false);
            }}
            className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline"
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* Club Directory Grid */}
      {filteredClubs.length === 0 ? (
        <div className="p-10 rounded-xl paper-darker border border-[var(--border-color)] text-center space-y-2">
          <Building2 className="w-8 h-8 text-[var(--text-muted)] mx-auto opacity-60" />
          <h3 className="text-sm font-bold text-[var(--text-primary)]">No matching clubs found</h3>
          <p className="text-xs text-[var(--text-muted)]">
            Try clearing one of your league, budget, or academy filters to see more clubs.
          </p>
        </div>
      ) : (
        <>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredClubs.slice(0, visibleCount).map((club) => {
            const rel = getRelBadge(club.relationship);
            const relPercent = Math.min(100, Math.max(0, Math.round((club.relationship + 100) / 2)));

            return (
              <div
                key={club.id}
                className="cv-auto p-4 sm:p-5 rounded-xl paper-darker border border-[var(--border-color)] hover:border-indigo-500/40 transition-colors flex flex-col justify-between gap-4"
              >
                {/* Top Header */}
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <ClubLogo clubName={club.clubName} className="w-10 h-10 object-contain shrink-0" />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-base font-black text-[var(--text-primary)] truncate">
                            {club.clubName}
                          </h3>
                          {club.youthPathwayActive && (
                            <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Pathway Active
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-[var(--text-muted)] flex flex-wrap items-center gap-1.5 mt-0.5">
                          <span>{club.league}</span>
                          {club.country && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{club.country}</span>
                            </>
                          )}
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">Rep {club.reputation}</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className={`text-xs font-bold block ${rel.textClass}`}>{rel.label}</span>
                      <span className="text-xs font-mono tabular-nums text-[var(--text-muted)]">
                        {club.relationship >= 0 ? `+${club.relationship}` : club.relationship} / 100
                      </span>
                    </div>
                  </div>

                  {/* Relationship Bar + Sporting Director */}
                  <div className="space-y-1.5">
                    <div className="w-full h-1.5 bg-[var(--bg-tertiary)] rounded-full overflow-hidden">
                      <div className={`h-full ${rel.barClass} transition-all`} style={{ width: `${relPercent}%` }} />
                    </div>
                    {club.sportingDirector && (
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                        <span>
                          Sporting Director:{" "}
                          <strong className="text-[var(--text-primary)]">{club.sportingDirector.name}</strong>
                        </span>
                        <span>{club.sportingDirector.style}</span>
                      </div>
                    )}
                  </div>

                  {/* Financials & Squad Needs Strip */}
                  <div className="grid grid-cols-3 gap-2 py-2.5 border-y border-[var(--border-color)] text-xs font-mono tabular-nums">
                    <div>
                      <span className="text-[11px] font-sans text-[var(--text-muted)] block">Transfer Budget</span>
                      <strong className="text-emerald-600 dark:text-emerald-400 font-black">€{club.transferBudget}M</strong>
                    </div>
                    <div>
                      <span className="text-[11px] font-sans text-[var(--text-muted)] block">Wage Cap</span>
                      <strong className="text-[var(--text-primary)] font-black">€{club.wageBudget}k/w</strong>
                    </div>
                    <div>
                      <span className="text-[11px] font-sans text-[var(--text-muted)] block">Priority Needs</span>
                      <strong className="text-amber-600 dark:text-amber-400 font-black">
                        {club.squadNeeds.join(" · ")}
                      </strong>
                    </div>
                  </div>

                  {/* Realistic Youth Academy Section */}
                  {club.academy && (
                    <div className="space-y-1.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[var(--text-primary)] flex items-center gap-1.5 truncate">
                          <GraduationCap className="w-4 h-4 text-indigo-500 shrink-0" />
                          <span className="truncate">{club.academy.name}</span>
                        </span>
                        <span className="font-mono tabular-nums font-black text-indigo-600 dark:text-indigo-400 shrink-0">
                          Academy {club.academy.rating}/100
                        </span>
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)] flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span>
                          Head of Youth: <strong className="text-[var(--text-secondary)]">{club.academy.directorName}</strong>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">Loan Openness {club.academy.loanOpenness}%</span>
                      </div>
                      <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
                        {club.academy.specialty}
                      </p>
                      <div className="text-[11px] text-[var(--text-muted)]">
                        <span className="font-semibold text-[var(--text-secondary)]">Graduates: </span>
                        {club.academy.notableGraduates.join(" · ")}
                      </div>
                    </div>
                  )}
                </div>

                {/* Action Footer (4 Wired Controls) */}
                <div className="pt-3 border-t border-[var(--border-color)] grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      playSound("click");
                      setPitchingClub(club);
                    }}
                    className="py-2 px-2.5 min-h-[38px] rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <Send className="w-3.5 h-3.5 shrink-0" />
                    <span>Pitch</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      playSound("click");
                      onHostExecutiveMeeting?.(club);
                    }}
                    className="py-2 px-2.5 min-h-[38px] rounded-lg paper-bg hover:bg-[var(--bg-tertiary)] text-[var(--text-primary)] border border-[var(--border-color)] font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <Handshake className="w-3.5 h-3.5 shrink-0 text-amber-500" />
                    <span>Meet</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      playSound("click");
                      setLoaningClub(club);
                    }}
                    className="py-2 px-2.5 min-h-[38px] rounded-lg paper-bg hover:bg-[var(--bg-tertiary)] text-[var(--text-primary)] border border-[var(--border-color)] font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <ArrowRightLeft className="w-3.5 h-3.5 shrink-0 text-sky-500" />
                    <span>Youth Loan</span>
                  </button>

                  <button
                    type="button"
                    disabled={club.youthPathwayActive}
                    onClick={() => {
                      playSound("click");
                      setPathwayClub(club);
                    }}
                    className={`py-2 px-2.5 min-h-[38px] rounded-lg border font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                      club.youthPathwayActive
                        ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400 cursor-default"
                        : "paper-bg hover:border-emerald-500/50 text-[var(--text-primary)] border-[var(--border-color)]"
                    }`}
                  >
                    <GraduationCap className="w-3.5 h-3.5 shrink-0 text-emerald-500" />
                    <span>{club.youthPathwayActive ? "Partnered" : "Pathway"}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        {filteredClubs.length > visibleCount && (
          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + 24)}
              className="px-5 py-2.5 rounded-lg paper-darker border border-[var(--border-color)] hover:border-[var(--theme-accent)] text-xs font-bold text-[var(--text-primary)] cursor-pointer"
            >
              Load More Clubs ({filteredClubs.length - visibleCount} remaining)
            </button>
          </div>
        )}
        </>
      )}

      {/* MODAL 1: PITCH CLIENT TO CLUB */}
      {pitchingClub && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 animate-fade-in">
          <div className="paper-darker border border-[var(--border-color)] rounded-2xl max-w-lg w-full p-5 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-[var(--border-color)] pb-3">
              <div>
                <h3 className="text-base font-black text-[var(--text-primary)]">
                  Pitch Client to {pitchingClub.clubName}
                </h3>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  Priority needs: {pitchingClub.squadNeeds.join(", ")} · Budget €{pitchingClub.transferBudget}M
                </p>
              </div>
              <button
                onClick={() => setPitchingClub(null)}
                className="p-1.5 rounded-lg paper-bg border border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 max-h-72 overflow-y-auto custom-scrollbar pr-1">
              {saveState.clients.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)] text-center py-6">
                  Sign clients to your agency roster before pitching transfers.
                </p>
              ) : (
                saveState.clients.map((client) => {
                  const isMatch = pitchingClub.squadNeeds.includes(client.position);
                  return (
                    <button
                      key={client.id}
                      onClick={() => {
                        onPitchClientToClub(pitchingClub, client);
                        setPitchingClub(null);
                      }}
                      className="w-full p-3 rounded-xl paper-bg hover:bg-[var(--bg-tertiary)] border border-[var(--border-color)] flex items-center justify-between text-left transition-colors"
                    >
                      <div>
                        <div className="text-xs font-bold text-[var(--text-primary)] flex items-center gap-2">
                          <span>{client.name}</span>
                          {isMatch && (
                            <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                              Positional Fit
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-[var(--text-muted)] font-mono tabular-nums">
                          {client.position} · Age {client.age} · {client.ovr} OVR · €{client.marketValue}M
                        </span>
                      </div>
                      <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">Open Talks →</span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: PROPOSE DEVELOPMENTAL YOUTH LOAN */}
      {loaningClub && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
          <div className="paper-darker border border-[var(--border-color)] rounded-2xl max-w-lg w-full p-5 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-[var(--border-color)] pb-3">
              <div>
                <h3 className="text-base font-black text-[var(--text-primary)]">
                  Propose Youth Loan to {loaningClub.clubName}
                </h3>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  {loaningClub.academy?.name || "Club Academy"} · Loan Openness {loaningClub.academy?.loanOpenness ?? 75}%
                  {loaningClub.youthPathwayActive ? " · +18% Pathway Bonus Active" : ""}
                </p>
              </div>
              <button
                onClick={() => setLoaningClub(null)}
                className="p-1.5 rounded-lg paper-bg border border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 max-h-72 overflow-y-auto custom-scrollbar pr-1">
              {eligibleLoanClients.length === 0 ? (
                <div className="text-center py-6 space-y-1">
                  <Users className="w-6 h-6 text-[var(--text-muted)] mx-auto opacity-60" />
                  <p className="text-xs text-[var(--text-muted)]">
                    No U24 or developing squad clients available for a developmental loan.
                  </p>
                </div>
              ) : (
                eligibleLoanClients.map((client) => {
                  const odds = estimateLoanOdds(client, loaningClub);
                  const sameClub = (client.club?.name || "").trim().toLowerCase() === loaningClub.clubName.trim().toLowerCase();
                  return (
                    <button
                      key={client.id}
                      disabled={sameClub}
                      onClick={() => {
                        onProposeYouthLoan?.(client, loaningClub);
                        setLoaningClub(null);
                      }}
                      className={`w-full p-3 rounded-xl paper-bg border border-[var(--border-color)] flex items-center justify-between text-left transition-colors ${
                        sameClub
                          ? "opacity-50 cursor-not-allowed"
                          : "hover:bg-[var(--bg-tertiary)] hover:border-sky-500/40"
                      }`}
                    >
                      <div>
                        <div className="text-xs font-bold text-[var(--text-primary)]">
                          {client.name} <span className="text-[var(--text-muted)] font-normal">({client.club?.name || "Free Agent"})</span>
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)] font-mono tabular-nums mt-0.5">
                          {client.position} · Age {client.age} · {client.ovr} OVR · Pot {client.potential}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <span
                          className={`text-xs font-mono tabular-nums font-black block ${
                            odds >= 65
                              ? "text-emerald-600 dark:text-emerald-400"
                              : odds >= 40
                              ? "text-amber-600 dark:text-amber-400"
                              : "text-rose-600 dark:text-rose-400"
                          }`}
                        >
                          {sameClub ? "Current Club" : `${odds}% Odds`}
                        </span>
                        {!sameClub && (
                          <span className="text-[11px] text-sky-600 dark:text-sky-400 font-semibold">Propose Loan →</span>
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: SIGN ACADEMY PATHWAY AGREEMENT */}
      {pathwayClub && pathwayClub.academy && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
          <div className="paper-darker border border-[var(--border-color)] rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-[var(--border-color)] pb-3">
              <div>
                <h3 className="text-base font-black text-[var(--text-primary)]">
                  Academy Pathway Agreement
                </h3>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  {pathwayClub.clubName} · {pathwayClub.academy.name}
                </p>
              </div>
              <button
                onClick={() => setPathwayClub(null)}
                className="p-1.5 rounded-lg paper-bg border border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <p className="text-[var(--text-secondary)] leading-relaxed">
                Establish an official talent-sharing partnership with Head of Youth{" "}
                <strong className="text-[var(--text-primary)]">{pathwayClub.academy.directorName}</strong> and Sporting
                Director <strong className="text-[var(--text-primary)]">{pathwayClub.sportingDirector?.name || "Board"}</strong>.
              </p>

              <div className="p-3 rounded-xl paper-bg border border-[var(--border-color)] space-y-1.5">
                <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-semibold">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>Immediate Stage-2 scouted U18 academy prospect added to your database</span>
                </div>
                <div className="flex items-center gap-2 text-sky-600 dark:text-sky-400 font-semibold">
                  <ArrowRightLeft className="w-3.5 h-3.5 shrink-0" />
                  <span>Permanent +18% approval boost on Youth Loan proposals to {pathwayClub.clubName}</span>
                </div>
                <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-semibold">
                  <Handshake className="w-3.5 h-3.5 shrink-0" />
                  <span>Instant +15 Club Relationship & +2 Agency Reputation</span>
                </div>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl paper-bg border border-[var(--border-color)] font-mono tabular-nums">
                <span className="font-sans text-[var(--text-muted)] flex items-center gap-1.5">
                  <Wallet className="w-3.5 h-3.5" /> Partnership Retainer
                </span>
                <strong className="text-sm font-black text-emerald-600 dark:text-emerald-400">
                  €{pathwayClub.academy.pathwayFee.toLocaleString()}
                </strong>
              </div>

              {saveState.agent.funds < pathwayClub.academy.pathwayFee && (
                <p className="text-rose-600 dark:text-rose-400 font-semibold">
                  Insufficient agency funds (Available: €{saveState.agent.funds.toLocaleString()}).
                </p>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--border-color)]">
              <button
                type="button"
                onClick={() => setPathwayClub(null)}
                className="px-4 py-2 rounded-lg paper-bg border border-[var(--border-color)] text-xs font-semibold text-[var(--text-secondary)]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saveState.agent.funds < pathwayClub.academy.pathwayFee}
                onClick={() => {
                  onSignAcademyPathway?.(pathwayClub);
                  setPathwayClub(null);
                }}
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-45 text-white font-bold text-xs transition-colors"
              >
                Sign Pathway Agreement
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
