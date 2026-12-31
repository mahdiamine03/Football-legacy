import React, { useState, useMemo } from "react";
import { AgentClient, AgentCareerSave } from "../../types/agentCareer";
import {
  FileText,
  AlertTriangle,
  Clock,
  DollarSign,
  ArrowUpRight,
  ShieldCheck,
  Search,
  Filter,
  Users,
  MessageSquare,
  Sparkles,
  TrendingUp,
  Percent,
  CheckCircle2,
  Calendar
} from "lucide-react";
import ClubLogo from "../ClubLogo";
import { HorizontalTabStrip } from "./HorizontalTabStrip";

interface Props {
  saveState: AgentCareerSave;
  onInitiateContractRenewal: (client: AgentClient) => void;
  onClientMeeting?: (client: AgentClient) => void;
  onShopReleaseClause?: (client: AgentClient) => void;
  onNegotiateBosman?: (client: AgentClient) => void;
  onArrangeDevelopmentLoan?: (client: AgentClient) => void;
  onAssignMentor?: (youthId: string, mentorId: string) => void;
}

export const AgentContractsHub: React.FC<Props> = ({
  saveState,
  onInitiateContractRenewal,
  onClientMeeting,
  onShopReleaseClause,
  onNegotiateBosman,
  onArrangeDevelopmentLoan,
  onAssignMentor,
}) => {
  const clients = saveState.clients || [];

  const [filter, setFilter] = useState<"ALL" | "EXPIRING" | "MID_TERM" | "LONG_TERM" | "HIGH_EARNER" | "HAS_CLAUSE">("ALL");
  const [sortBy, setSortBy] = useState<"EXPIRY" | "WAGE" | "OVR" | "VALUE" | "CLAUSE">("EXPIRY");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedYouthId, setSelectedYouthId] = useState<string>("");
  const [selectedMentorId, setSelectedMentorId] = useState<string>("");

  const expiringSoon = useMemo(() => clients.filter((c) => c.contract.yearsLeft <= 1), [clients]);
  const midTerm = useMemo(() => clients.filter((c) => c.contract.yearsLeft > 1 && c.contract.yearsLeft <= 3), [clients]);
  const longTerm = useMemo(() => clients.filter((c) => c.contract.yearsLeft > 3), [clients]);
  const highEarners = useMemo(() => clients.filter((c) => c.salary >= 50), [clients]);
  const withReleaseClause = useMemo(() => clients.filter((c) => !!c.contract.releaseClause), [clients]);

  const youthProspects = useMemo(() => clients.filter((c) => c.age <= 22 && c.status === "ACTIVE"), [clients]);
  const veteranMentors = useMemo(
    () => clients.filter((c) => (c.age >= 27 || c.ovr >= 82) && c.status === "ACTIVE"),
    [clients]
  );

  // Aggregate Portfolio Stats
  const totalAnnualWages = useMemo(() => {
    return clients.reduce((acc, c) => acc + (c.salary * 52 * 1000), 0);
  }, [clients]);

  const totalAnnualCommissions = useMemo(() => {
    return clients.reduce((acc, c) => {
      const cut = (c.agentCommissionCut || 10) / 100;
      return acc + (c.salary * 52 * 1000 * cut);
    }, 0);
  }, [clients]);

  const filteredClients = useMemo(() => {
    const filtered = clients.filter((c) => {
      const matchesSearch =
        (c.name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        (c.club?.name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        (c.position || "").toLowerCase().includes(searchQuery.toLowerCase());

      if (!matchesSearch) return false;

      if (filter === "EXPIRING") return c.contract.yearsLeft <= 1;
      if (filter === "MID_TERM") return c.contract.yearsLeft > 1 && c.contract.yearsLeft <= 3;
      if (filter === "LONG_TERM") return c.contract.yearsLeft > 3;
      if (filter === "HIGH_EARNER") return c.salary >= 50;
      if (filter === "HAS_CLAUSE") return !!c.contract.releaseClause;

      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "EXPIRY") return a.contract.yearsLeft - b.contract.yearsLeft;
      if (sortBy === "WAGE") return b.salary - a.salary;
      if (sortBy === "OVR") return b.ovr - a.ovr;
      if (sortBy === "VALUE") return b.marketValue - a.marketValue;
      if (sortBy === "CLAUSE") {
        const clauseA = a.contract.releaseClause || 0;
        const clauseB = b.contract.releaseClause || 0;
        return clauseB - clauseA;
      }
      return 0;
    });
  }, [clients, filter, sortBy, searchQuery]);

  const getContractBadge = (yearsLeft: number) => {
    if (yearsLeft <= 1) return "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30";
    if (yearsLeft <= 2) return "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30";
    return "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30";
  };

  return (
    <div id="agent-contracts-hub" className="space-y-6">
      {/* Header */}
      <div className="paper-darker rounded-2xl p-5 sm:p-6 border border-[var(--border-color)] shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-500 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-amber-500/20 shrink-0">
            <FileText className="w-6 h-6 sm:w-7 sm:h-7" />
          </div>
          <div>
            <span className="text-[10px] sm:text-xs uppercase font-extrabold text-[var(--text-muted)] tracking-wider block">
              Agency Contract Portfolio
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-[var(--text-primary)] tracking-tight">
              Contracts, Loans, Bosman & Mentorship Hub
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Oversee player wage structures, release clauses, Bosman pre-contracts, development loans, and veteran-to-wonderkid mentorship.
            </p>
          </div>
        </div>

        {/* Quick Expiry Warning Badge */}
        <div className="flex items-center gap-2">
          {expiringSoon.length > 0 ? (
            <div className="px-3.5 py-2 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs font-bold text-rose-600 dark:text-rose-400 flex items-center gap-2 animate-pulse">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{expiringSoon.length} Bosman / Expiring &le;1 Yr</span>
            </div>
          ) : (
            <div className="px-3.5 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>All Contracts Secured</span>
            </div>
          )}
        </div>
      </div>

      {/* Veteran-to-Wonderkid Agency Mentorship Studio */}
      {onAssignMentor && youthProspects.length > 0 && veteranMentors.length > 0 && (
        <div className="paper-darker rounded-2xl p-4 sm:p-5 border border-indigo-500/30 bg-gradient-to-r from-indigo-950/20 via-transparent to-amber-950/10 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="text-[10px] font-mono font-black uppercase tracking-wider text-indigo-400 block">
                Agency Internal Player Development
              </span>
              <h3 className="text-sm sm:text-base font-black text-[var(--text-primary)] flex items-center gap-2">
                <Users className="w-4 h-4 text-amber-400" /> Veteran-to-Wonderkid Mentorship Program
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Pair an experienced agency icon with a U-22 client to boost professionalism, prevent off-pitch crises, and accelerate seasonal OVR growth (+1 to +2 OVR).
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
            <select
              value={selectedYouthId || youthProspects[0]?.id || ""}
              onChange={(e) => setSelectedYouthId(e.target.value)}
              className="min-h-[38px] px-3 py-1.5 rounded-xl paper-bg border border-[var(--border-color)] text-xs font-bold text-[var(--text-primary)]"
            >
              {youthProspects.map((y) => (
                <option key={y.id} value={y.id}>
                  Mentee: {y.name} ({y.age}yo • {y.ovr}→{y.potential} POT)
                  {(y as any).mentorName ? ` [Mentored by ${(y as any).mentorName}]` : ""}
                </option>
              ))}
            </select>

            <select
              value={selectedMentorId || veteranMentors[0]?.id || ""}
              onChange={(e) => setSelectedMentorId(e.target.value)}
              className="min-h-[38px] px-3 py-1.5 rounded-xl paper-bg border border-[var(--border-color)] text-xs font-bold text-[var(--text-primary)]"
            >
              {veteranMentors.map((m) => (
                <option key={m.id} value={m.id}>
                  Mentor: {m.name} ({m.age}yo • {m.ovr} OVR • {m.club?.name || "Free Agent"})
                </option>
              ))}
            </select>

            <button
              onClick={() => {
                const yId = selectedYouthId || youthProspects[0]?.id;
                const mId = selectedMentorId || veteranMentors[0]?.id;
                if (yId && mId && yId !== mId) {
                  onAssignMentor(yId, mId);
                }
              }}
              className="min-h-[38px] px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow transition-all cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" /> Pair Mentorship Duo
            </button>
          </div>
        </div>
      )}

      {/* Portfolio Financial Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="paper-darker p-4 rounded-xl border border-[var(--border-color)]">
          <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] block">Total Represented Annual Wages</span>
          <span className="text-lg sm:text-xl font-black font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
            €{(totalAnnualWages / 1000000).toFixed(2)}M/yr
          </span>
          <span className="text-[10px] text-[var(--text-muted)] block mt-0.5">{clients.length} Active Players</span>
        </div>

        <div className="paper-darker p-4 rounded-xl border border-[var(--border-color)]">
          <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] block">Projected Agency Cut</span>
          <span className="text-lg sm:text-xl font-black font-mono tabular-nums text-indigo-600 dark:text-indigo-400">
            €{(totalAnnualCommissions / 1000).toFixed(0)}k/yr
          </span>
          <span className="text-[10px] text-[var(--text-muted)] block mt-0.5">Recurring Agent Retainer</span>
        </div>

        <div className="paper-darker p-4 rounded-xl border border-[var(--border-color)]">
          <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] block">Expiring Contracts (&le;1 Yr)</span>
          <span className="text-lg sm:text-xl font-black font-mono tabular-nums text-rose-600 dark:text-rose-400">
            {expiringSoon.length} Players
          </span>
          <span className="text-[10px] text-[var(--text-muted)] block mt-0.5">Eligible for Bosman Pre-Contracts</span>
        </div>

        <div className="paper-darker p-4 rounded-xl border border-[var(--border-color)]">
          <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] block">Active Release Clauses</span>
          <span className="text-lg sm:text-xl font-black font-mono tabular-nums text-amber-600 dark:text-amber-400">
            {withReleaseClause.length} Players
          </span>
          <span className="text-[10px] text-[var(--text-muted)] block mt-0.5">{longTerm.length} Locked &gt;3 Yrs</span>
        </div>
      </div>

      {/* Filter, Sort and Search Bar */}
      <div className="paper-darker rounded-xl p-3 sm:p-4 border border-[var(--border-color)] flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <div className="flex-1 min-w-0">
          <HorizontalTabStrip
            items={[
              { id: "ALL", label: "All", count: clients.length },
              { id: "EXPIRING", label: "Bosman / Expiring", count: expiringSoon.length, badgeTone: expiringSoon.length > 0 ? "alert" : "default" },
              { id: "MID_TERM", label: "Mid-Term", count: midTerm.length },
              { id: "LONG_TERM", label: "Long-Term", count: longTerm.length },
              { id: "HIGH_EARNER", label: "High Earners", count: highEarners.length },
              { id: "HAS_CLAUSE", label: "Release Clause", count: withReleaseClause.length },
            ]}
            activeId={filter}
            onChange={(id) => setFilter(id as any)}
            ariaLabel="Contract filter tabs"
          />
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="min-h-[38px] px-3 py-1.5 rounded-lg paper-bg border border-[var(--border-color)] text-xs font-bold text-[var(--text-primary)] focus:outline-none focus:border-amber-500"
          >
            <option value="EXPIRY">Sort: Expiry (Soonest)</option>
            <option value="WAGE">Sort: Weekly Wage (High-Low)</option>
            <option value="OVR">Sort: Overall Rating (High-Low)</option>
            <option value="VALUE">Sort: Market Value (High-Low)</option>
            <option value="CLAUSE">Sort: Release Clause (High-Low)</option>
          </select>

          <div className="relative w-full sm:w-56 shrink-0">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              placeholder="Search player or club..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full min-h-[38px] pl-8 pr-3 py-1.5 rounded-lg paper-bg border border-[var(--border-color)] text-xs text-[var(--text-primary)] focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>
      </div>

      {/* Contract Roster Grid */}
      <div className="space-y-4">
        {filteredClients.length === 0 ? (
          <div className="paper-darker rounded-2xl p-10 text-center border border-[var(--border-color)] text-[var(--text-muted)] space-y-2">
            <Users className="w-8 h-8 mx-auto opacity-50" />
            <h4 className="font-bold text-sm text-[var(--text-primary)]">No Client Contracts Found</h4>
            <p className="text-xs">Adjust your search query or portfolio filter.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredClients.map((client) => {
              const isExpiring = client.contract.yearsLeft <= 1;
              const rawClause = client.contract.releaseClause;
              const clauseMillions = rawClause
                ? rawClause > 10000
                  ? rawClause / 1000000
                  : rawClause
                : null;

              return (
                <div
                  key={client.id}
                  id={`contract-card-${client.id}`}
                  className={`paper-darker rounded-2xl p-4 sm:p-5 border transition-all space-y-4 shadow-sm flex flex-col justify-between ${
                    isExpiring
                      ? "border-rose-500/40 bg-rose-500/5 hover:border-rose-500"
                      : "border-[var(--border-color)] hover:border-amber-500/50"
                  }`}
                >
                  <div className="space-y-3">
                    {/* Top Row: Player Info & Badge */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-amber-500/20 to-orange-500/20 border border-amber-500/30 font-black text-amber-600 dark:text-amber-400 flex items-center justify-center text-sm font-mono shrink-0">
                          {client.position}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <h4 className="text-sm sm:text-base font-black text-[var(--text-primary)]">
                              {client.name}
                            </h4>
                            <span className="text-[10px] font-bold font-mono px-1.5 py-0.5 rounded bg-[var(--bg-tertiary)] text-[var(--text-muted)]">
                              OVR {client.ovr}
                            </span>
                            {(client as any).mentorName && (
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                                🎓 Mentor: {(client as any).mentorName}
                              </span>
                            )}
                            {(client as any).onDevelopmentLoan && (
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                                ✈️ Dev Loan ({(client as any).loanBuyOption ? `€${(client as any).loanBuyOption}M Buy Opt` : "Starter"})
                              </span>
                            )}
                            {client.demandedWageIncrease && (
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-400 border border-rose-500/30">
                                Wants Wage Raise
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[var(--text-muted)] flex items-center gap-1 mt-0.5">
                            <ClubLogo clubName={client.club?.name || "Free Agent"} year={saveState.currentYear} className="w-3.5 h-3.5 shrink-0" />
                            {client.club?.name || "Free Agent"} • Age {client.age} • €{client.marketValue}M Val
                          </p>
                        </div>
                      </div>

                      <span
                        className={`text-[10px] font-bold px-2.5 py-1 rounded-full border shrink-0 ${getContractBadge(
                          client.contract.yearsLeft
                        )}`}
                      >
                        {client.contract.yearsLeft <= 1
                          ? "⚠️ BOSMAN ELIGIBLE"
                          : `${client.contract.yearsLeft} Yrs Remaining`}
                      </span>
                    </div>

                    {/* Contract Terms Box */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 paper-bg p-3 rounded-xl border border-[var(--border-color)] text-xs">
                      <div>
                        <span className="text-[10px] text-[var(--text-muted)] font-bold block">Weekly Wage</span>
                        <span className="text-emerald-600 dark:text-emerald-400 font-black font-mono tabular-nums">
                          €{client.salary.toLocaleString()}k/wk
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-[var(--text-muted)] font-bold block">Release Clause</span>
                        <span className="text-amber-600 dark:text-amber-400 font-bold font-mono tabular-nums">
                          {clauseMillions !== null ? `€${clauseMillions.toFixed(1)}M` : "None"}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-[var(--text-muted)] font-bold block">Squad Role</span>
                        <span className="text-[var(--text-primary)] font-bold truncate block">
                          {client.contract.squadRole || "Key Player"}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-[var(--text-muted)] font-bold block">Agency Cut</span>
                        <span className="text-indigo-600 dark:text-indigo-400 font-bold font-mono tabular-nums">
                          {client.agentCommissionCut || 10}%
                        </span>
                      </div>
                    </div>

                    {/* Bonuses & Trust Meter */}
                    <div className="flex items-center justify-between text-xs px-1 text-[var(--text-muted)]">
                      <span>
                        Trust with Agent:{" "}
                        <strong
                          className={
                            client.trustWithAgent >= 70
                              ? "text-emerald-600 dark:text-emerald-400 font-mono"
                              : "text-amber-600 dark:text-amber-400 font-mono"
                          }
                        >
                          {client.trustWithAgent}%
                        </strong>
                      </span>
                      <span>
                        Goal Bonus: <strong className="font-mono text-[var(--text-primary)]">€{client.contract.goalBonus || 5}k</strong>
                      </span>
                    </div>

                    {/* Client Objective / Problem Context */}
                    {client.currentGoal && (
                      <p className="text-xs text-amber-700 dark:text-amber-300 italic bg-amber-500/10 p-2.5 rounded-lg border border-amber-500/20">
                        🎯 Client Objective: {client.currentGoal}
                      </p>
                    )}
                  </div>

                  {/* Actions Row */}
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--border-color)]">
                    <button
                      id={`btn-renew-contract-${client.id}`}
                      onClick={() => onInitiateContractRenewal(client)}
                      className="flex-1 min-w-[135px] min-h-[40px] py-2 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs shadow-md shadow-amber-500/20 flex items-center justify-center gap-1.5 transition-all"
                    >
                      <ArrowUpRight className="w-4 h-4 shrink-0" />
                      Boardroom Renewal
                    </button>

                    {isExpiring && onNegotiateBosman && (
                      <button
                        onClick={() => onNegotiateBosman(client)}
                        className="flex-1 min-w-[140px] min-h-[40px] py-2 px-3 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/40 text-indigo-400 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        title="Negotiate a Bosman Pre-Contract with interested clubs (Zero transfer fee, huge sign-on bonus & wage hike)"
                      >
                        <FileText className="w-3.5 h-3.5 shrink-0" />
                        Bosman Pre-Contract
                      </button>
                    )}

                    {client.age <= 22 && !(client as any).onDevelopmentLoan && onArrangeDevelopmentLoan && (
                      <button
                        onClick={() => onArrangeDevelopmentLoan(client)}
                        className="flex-1 min-w-[140px] min-h-[40px] py-2 px-3 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-cyan-400 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        title="Send U-22 talent on a guaranteed-starter development loan with an optional buy clause"
                      >
                        <TrendingUp className="w-3.5 h-3.5 shrink-0" />
                        Loan + Buy Option
                      </button>
                    )}

                    {clauseMillions !== null && onShopReleaseClause && (
                      <button
                        onClick={() => onShopReleaseClause(client)}
                        className="flex-1 min-w-[140px] min-h-[40px] py-2 px-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-400 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                        title="Shop client's buyout clause to European suitors to trigger an immediate release-clause bid"
                      >
                        <Sparkles className="w-3.5 h-3.5 shrink-0" />
                        Shop €{clauseMillions.toFixed(1)}M Clause
                      </button>
                    )}

                    {onClientMeeting && (
                      <button
                        onClick={() => onClientMeeting(client)}
                        className="flex-1 min-w-[130px] min-h-[40px] py-2 px-3 rounded-xl paper-bg hover:bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                        Strategy Meeting
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default AgentContractsHub;
