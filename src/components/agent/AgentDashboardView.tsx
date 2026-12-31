import React from "react";
import { AgentActionType, AgentCareerSave } from "../../types/agentCareer";
import {
  DollarSign,
  Users,
  ArrowUpRight,
  ArrowDownRight,
  Zap,
  Play,
  FastForward,
  Newspaper,
  AlertTriangle,
  CheckCircle2,
  ArrowRightLeft,
  Sparkles,
  ChevronRight,
  Star,
  FileText,
  AlertCircle,
  BookOpen,
  Award,
  Compass,
  Ticket,
  Building2,
  SkipForward,
  X,
  Briefcase,
  UserCheck,
} from "lucide-react";
import ClubLogo from "../ClubLogo";
import { playSound } from "../../utils/audio";
import { computeAccurateMonthlyAgencyExpenses } from "../../engine/AgentReworkEngine";

interface Props {
  saveState: AgentCareerSave;
  onAdvanceDays: (days: number) => void;
  onAdvanceToNextEvent?: () => void;
  onAdvanceSeason?: () => void;
  onExecuteAction?: (actionType: AgentActionType, targetClientId?: string, targetClubId?: string) => void;
  onNavigateTab: (tabId: string) => void;
  onOpenCrisisModal?: () => void;
  onOpenDilemmaModal?: () => void;
  onOpenDeadlineDayFrenzy?: () => void;
  onOpenHandbook?: () => void;
  onOpenLicensingModal?: () => void;
  onDismissFirstDayGuide?: () => void;
  onOpenEstablishAgency?: () => void;
  onResolvePendingDecision?: (decisionId: string, optionId: string) => void;
  onOpenMonthlyEvaluation?: (evalId: string) => void;
}

export const AgentDashboardView: React.FC<Props> = ({
  saveState,
  onAdvanceDays,
  onAdvanceToNextEvent,
  onAdvanceSeason,
  onExecuteAction,
  onNavigateTab,
  onOpenCrisisModal,
  onOpenDilemmaModal,
  onOpenHandbook,
  onOpenLicensingModal,
  onDismissFirstDayGuide,
  onOpenEstablishAgency,
  onResolvePendingDecision,
  onOpenMonthlyEvaluation,
}) => {
  const agent = saveState.agent;
  const clients = saveState.clients || [];
  const currentDateStr = saveState.dateString || `1 July ${saveState.currentYear}`;
  const newsTicker = saveState.newsTicker || [
    "SUMMER TRANSFER WINDOW IS OPEN!",
    `FIFA certifies ${agent.agencyName} under lead agent ${agent.name}.`,
    "Clubs actively scouting young talents across European lower tiers.",
  ];

  const isEmployed = agent.employerAgency?.status === "EMPLOYED";
  const isAgencyUnlocked = agent.agencyUnlocked !== false;
  const commissionKeepRate = isEmployed
    ? (agent.employerAgency?.commissionSharePercent || 25) / 100
    : 1;

  // Scenario-aware monthly income and expenses (mirrors advanceAgentTime)
  let monthlyIncome = isEmployed ? agent.employerAgency?.monthlySalary || 0 : 0;
  clients.forEach((c) => {
    if (c.status === "ACTIVE") {
      const weeklyComm = c.salary * 1000 * ((c.agentCommissionCut || 10) / 100);
      monthlyIncome += Math.round(weeklyComm * 4.33 * commissionKeepRate);
      c.endorsements?.forEach((e) => {
        monthlyIncome += Math.round(
          ((e.annualValue * 1000) / 12) * (e.agencyCutPercent / 100) * commissionKeepRate
        );
      });
    }
  });

  let monthlyExpenses = 0;
  if (!isAgencyUnlocked) {
    monthlyExpenses = isEmployed ? agent.monthlyPersonalExpenses || 0 : agent.monthlyPersonalExpenses ?? 1200;
  } else if (saveState.startingFinanceBreakdown) {
    monthlyExpenses = computeAccurateMonthlyAgencyExpenses(saveState);
  } else {
    (saveState.scouts || []).forEach((s) => {
      monthlyExpenses += Math.round((s.annualSalary * 1000) / 12);
    });
    (saveState.staff || []).forEach((st) => {
      monthlyExpenses += Math.round(st.monthlySalary || 0);
    });
    (saveState.regionalOffices || []).forEach((off) => {
      if (off.isOpen) {
        monthlyExpenses += Math.round(off.monthlyCost || off.monthlyLeaseCost || 0);
      }
    });
    const deptUpgrades = agent.departmentUpgrades || agent.upgrades;
    const totalDeptLevels =
      (deptUpgrades?.office || 1) +
      (deptUpgrades?.scouting || 1) +
      (deptUpgrades?.legal || 1) +
      (deptUpgrades?.marketing || 1) +
      (deptUpgrades?.analytics || 1);
    monthlyExpenses += totalDeptLevels * 2500;
  }

  const netMonthlyCashflow = monthlyIncome - monthlyExpenses;

  const activeClientsList = clients.filter((c) => c.status === "ACTIVE");
  const totalPortfolioValueM = activeClientsList.reduce((acc, c) => acc + (c.marketValue || 0), 0);
  const unhappyClients = activeClientsList.filter((c) => c.happiness < 65);
  const expiringClients = activeClientsList.filter((c) => c.contract.yearsLeft <= 1);
  const activeOffers = saveState.transferOffers || [];
  const crises = (saveState.clientCrises || []).filter((c) => !c.resolved);
  const dilemmas = saveState.pendingDilemmas || [];
  const pendingApproaches = (saveState.pendingApproaches || []).filter(
    (a) => a.status === "PENDING" || a.status === "COUNTER_OFFER"
  );
  const counterOffersCount = pendingApproaches.filter((a) => a.status === "COUNTER_OFFER").length;

  const topClients = [...activeClientsList]
    .sort((a, b) => b.marketValue - a.marketValue)
    .slice(0, 4);

  const priorityCount =
    (expiringClients.length > 0 ? 1 : 0) +
    (activeOffers.length > 0 ? 1 : 0) +
    (crises.length > 0 ? 1 : 0) +
    (dilemmas.length > 0 ? 1 : 0) +
    (unhappyClients.length > 0 ? 1 : 0) +
    (pendingApproaches.length > 0 ? 1 : 0);

  const actionPointsLeft = saveState.actionPoints ?? 3;
  const unattendedMatches = (saveState.upcomingMatches || []).filter((m) => !m.attended && !m.matchResult);
  const showRoadmap = !saveState.firstDayGuideDismissed;

  const formattedCapital =
    agent.funds >= 1000000
      ? `€${(agent.funds / 1000000).toFixed(2)}M`
      : `€${Math.round(agent.funds).toLocaleString()}`;

  const daysElapsed = saveState.daysAdvanced || 0;
  const firstMonthDaysLeft = Math.max(0, 30 - daysElapsed);
  const unresolvedDecisions = (saveState.pendingAgentDecisions || []).filter((d) => !d.resolved);
  const activeObligations = (saveState.clientObligations || []).filter((o) => o.status === "ACTIVE");
  const pendingEval = saveState.pendingMonthlyEvaluationId
    ? (saveState.monthlyEvaluations || []).find((e) => e.id === saveState.pendingMonthlyEvaluationId)
    : null;
  const businessObjectives = saveState.firstDayState?.objectives || [];

  return (
    <div id="agent-dashboard-view" className="space-y-6">
      {/* Phase 2: Pending Month-1 Evaluation Alert */}
      {pendingEval && onOpenMonthlyEvaluation && (
        <div className="p-4 border border-[var(--theme-accent)] bg-[var(--theme-accent)]/10 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[10px] font-mono uppercase tracking-[0.14em] text-[var(--theme-accent)] font-bold">
              Month {pendingEval.monthIndex} Agency Progress Review Ready
            </div>
            <div className="text-sm font-bold text-[var(--text-primary)]">
              Grade {pendingEval.grade} · {pendingEval.clientsSigned} Client{pendingEval.clientsSigned !== 1 ? "s" : ""} · €{pendingEval.currentBalance.toLocaleString()} Balance
            </div>
          </div>
          <button
            type="button"
            onClick={() => onOpenMonthlyEvaluation(pendingEval.id)}
            className="px-4 py-2 text-xs font-bold uppercase tracking-wider bg-[var(--theme-accent)] text-[var(--bg-primary)] cursor-pointer"
          >
            Open Agency Review
          </button>
        </div>
      )}

      {/* Phase 3: Active Recovery Plan & Rival Market Threats Alerts */}
      {saveState.agencyRecoveryPlan && saveState.agencyRecoveryPlan.status !== "RECOVERED" && (
        <div className="p-4 border border-amber-500/50 bg-amber-500/10 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[10px] font-mono uppercase tracking-[0.14em] text-amber-700 dark:text-amber-300 font-bold">
              Agency Recovery Plan · {saveState.agencyRecoveryPlan.status.replace(/_/g, " ")}
            </div>
            <div className="text-xs font-semibold text-[var(--text-primary)] mt-0.5">
              {saveState.agencyRecoveryPlan.reason}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab("HEADQUARTERS")}
            className="px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider border border-amber-500/60 bg-[var(--bg-primary)] text-[var(--text-primary)] hover:border-[var(--theme-accent)] cursor-pointer"
          >
            Open Recovery Desk
          </button>
        </div>
      )}

      {(saveState.rivalMarketThreats || []).filter((t) => t.status === "ACTIVE").length > 0 && (
        <div className="p-4 border border-rose-500/40 bg-rose-500/8 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[10px] font-mono uppercase tracking-[0.14em] text-rose-600 dark:text-rose-400 font-bold">
              Active Rival Market Threat · {(saveState.rivalMarketThreats || []).filter((t) => t.status === "ACTIVE").length} Alert(s)
            </div>
            <div className="text-xs font-semibold text-[var(--text-primary)] mt-0.5">
              {(saveState.rivalMarketThreats || []).find((t) => t.status === "ACTIVE")?.rivalOfferSummary}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab("LEADERBOARD")}
            className="px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider bg-[var(--theme-accent)] text-[var(--bg-primary)] cursor-pointer"
          >
            Respond in Market
          </button>
        </div>
      )}

      {/* Phase 2: Pending Daily Operations Decisions */}
      {unresolvedDecisions.length > 0 && onResolvePendingDecision && (
        <div className="border border-[var(--border-color)] bg-[var(--bg-primary)]">
          <div className="px-4 py-2.5 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] flex items-center justify-between">
            <span className="text-[11px] font-mono uppercase tracking-wider font-bold text-[var(--theme-accent)]">
              Action Required · Desk Decisions ({unresolvedDecisions.length})
            </span>
            <span className="text-[11px] text-[var(--text-secondary)]">Respond to keep momentum</span>
          </div>
          <div className="divide-y divide-[var(--border-color)]">
            {unresolvedDecisions.slice(0, 2).map((dec) => (
              <div key={dec.id} className="p-4 space-y-3">
                <div>
                  <div className="text-xs font-bold text-[var(--text-primary)]">
                    {dec.title} <span className="font-mono font-normal text-[11px] text-[var(--text-secondary)]">· {dec.date}</span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">{dec.summary}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {dec.options.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onResolvePendingDecision(dec.id, opt.id)}
                      className="px-3 py-1.5 text-xs font-semibold border border-[var(--border-color)] hover:border-[var(--theme-accent)] bg-[var(--bg-secondary)]/50 text-[var(--text-primary)] cursor-pointer"
                    >
                      {opt.label} <span className="font-mono text-[10px] text-[var(--theme-accent)] ml-1">{opt.effectTag}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Phase 2: Business Objectives & Client Obligations Summary */}
      {isAgencyUnlocked && businessObjectives.length > 0 && (
        <div className="border border-[var(--border-color)] bg-[var(--bg-primary)]">
          <div className="px-4 py-2.5 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] flex flex-wrap items-center justify-between gap-2">
            <div className="text-[11px] font-mono uppercase tracking-wider font-bold text-[var(--text-primary)]">
              Agency Business Objectives · Day {Math.min(30, daysElapsed)}/30
            </div>
            <div className="text-[11px] font-mono text-[var(--text-secondary)] tabular-nums">
              {firstMonthDaysLeft > 0 ? `${firstMonthDaysLeft}d until Month-1 Review` : "Month-1 Review window reached"} ·{" "}
              {(saveState.prospectWatchlistIds || []).length} Prospects · {activeObligations.length} Obligations
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[var(--border-color)] text-xs">
            {businessObjectives.map((obj) => (
              <div key={obj.id} className="p-3.5 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[var(--text-primary)]">{obj.title}</span>
                  <span
                    className={`font-mono text-[10px] font-bold shrink-0 ${
                      obj.completed ? "text-emerald-600 dark:text-emerald-400" : "text-[var(--text-secondary)]"
                    }`}
                  >
                    {obj.completed ? "DONE" : "ACTIVE"}
                  </span>
                </div>
                <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">{obj.description}</p>
              </div>
            ))}
          </div>
          {activeObligations.length > 0 && (
            <div className="px-4 py-2.5 border-t border-[var(--border-color)] bg-[var(--bg-secondary)]/30 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="text-[var(--text-primary)]">
                <span className="font-mono text-[10px] uppercase text-[var(--theme-accent)] font-bold mr-2">
                  Client Obligation
                </span>
                <strong>{activeObligations[0].title}</strong> ({activeObligations[0].dueInDays}d left)
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab("TRANSFERS")}
                className="text-[11px] font-bold text-[var(--theme-accent)] hover:underline cursor-pointer"
              >
                Open Transfers &amp; Requests
              </button>
            </div>
          )}
        </div>
      )}

      {/* Scenario-Specific Day-1 Roadmap Banner */}
      {showRoadmap && (
        <div className="paper-darker rounded-2xl p-4 sm:p-5 border border-[var(--border-color)] space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--theme-accent)]">
                <Briefcase className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {isEmployed
                    ? `Employee Assignment · ${agent.employerAgency?.agencyName}`
                    : !isAgencyUnlocked
                    ? "Independent Agent Roadmap"
                    : `${agent.agencyName} — Founding Operations`}
                </span>
              </div>
              <h2 className="text-sm sm:text-base font-extrabold text-[var(--text-primary)] mt-1">
                {isEmployed
                  ? `Reporting to Managing Director ${agent.employerAgency?.directorName}`
                  : !isAgencyUnlocked && activeClientsList.length === 0
                  ? "Start from scratch: sign your first player representation agreement"
                  : !isAgencyUnlocked
                  ? "Grow your client book and incorporate your own licensed agency"
                  : "Delegate work to employees, expand your roster, and broker deals"}
              </h2>
            </div>
            {onDismissFirstDayGuide && (
              <button
                type="button"
                onClick={() => {
                  playSound("click");
                  onDismissFirstDayGuide();
                }}
                className="w-7 h-7 rounded-lg paper-bg border border-[var(--border-color)] hover:border-[var(--theme-accent)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] shrink-0"
                title="Dismiss career roadmap"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {isEmployed && agent.employerAgency ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-xl paper-bg border border-[var(--border-color)] space-y-1">
                <span className="text-[10px] uppercase tracking-wider font-bold text-[var(--text-muted)] block">
                  Employment Terms
                </span>
                <div className="font-mono tabular-nums font-extrabold text-[var(--text-primary)]">
                  €{agent.employerAgency.monthlySalary.toLocaleString()}/mo · {agent.employerAgency.commissionSharePercent}% comm. share
                </div>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Joined {agent.employerAgency.joinedDate} · {agent.employerAgency.colleagues.length} agency colleagues
                </p>
              </div>
              <div className="p-3 rounded-xl paper-bg border border-[var(--border-color)] space-y-1">
                <span className="text-[10px] uppercase tracking-wider font-bold text-[var(--text-muted)] block">
                  Director Mandate
                </span>
                <p className="text-[11px] text-[var(--text-primary)] font-semibold leading-snug">
                  {agent.employerAgency.directorMandate}
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Target: {agent.employerAgency.performanceTarget}
                </p>
              </div>
              <div className="p-3 rounded-xl paper-bg border border-[var(--border-color)] flex flex-col justify-between gap-2">
                <div className="text-[11px] text-[var(--text-muted)]">
                  Manage assigned clients, pitch new lower-tier prospects, or resign once you save €20,000 to establish your own firm.
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigateTab("ROSTER")}
                    className="px-2.5 py-1.5 rounded-lg bg-[var(--theme-accent)] text-[var(--bg-primary)] text-[11px] font-extrabold"
                  >
                    Assigned Clients ({activeClientsList.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => (onOpenEstablishAgency ? onOpenEstablishAgency() : onNavigateTab("AGENCY"))}
                    className="px-2.5 py-1.5 rounded-lg paper-darker border border-[var(--border-color)] hover:border-[var(--theme-accent)] text-[11px] font-bold text-[var(--text-primary)]"
                  >
                    Found Own Agency
                  </button>
                </div>
              </div>
            </div>
          ) : !isAgencyUnlocked ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
              {[
                {
                  step: "1",
                  title: "Open Player Market",
                  desc: "Filter unrepresented & expiring-contract players matching your reputation.",
                  done: activeClientsList.length > 0 || pendingApproaches.length > 0,
                  actionLabel: "Browse Market",
                  onClick: () => onNavigateTab("SCOUTING"),
                },
                {
                  step: "2",
                  title: "Pitch Representation",
                  desc: "Set mandate length, exclusivity, commission %, and career services.",
                  done: activeClientsList.length > 0 || pendingApproaches.length > 0,
                  actionLabel: pendingApproaches.length > 0 ? `${pendingApproaches.length} Pending` : "Find Prospects",
                  onClick: () => onNavigateTab("SCOUTING"),
                },
                {
                  step: "3",
                  title: "Await Player Reply",
                  desc: "Players deliberate 2–5 days. Use Next Event to jump to their decision.",
                  done: activeClientsList.length > 0,
                  actionLabel: "Next Event",
                  onClick: () => (onAdvanceToNextEvent ? onAdvanceToNextEvent() : onAdvanceDays(3)),
                },
                {
                  step: "4",
                  title: "Establish Agency",
                  desc: "With 1+ client (or 12+ Rep) and €20,000 capital, register your firm & hire staff.",
                  done: false,
                  actionLabel: "Agency Setup",
                  onClick: () => (onOpenEstablishAgency ? onOpenEstablishAgency() : onNavigateTab("AGENCY")),
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="p-3 rounded-xl paper-bg border border-[var(--border-color)] flex flex-col justify-between gap-2"
                >
                  <div>
                    <div className="flex items-center justify-between gap-1 font-bold text-[var(--text-primary)]">
                      <span>
                        {item.step}. {item.title}
                      </span>
                      {item.done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />}
                    </div>
                    <p className="text-[11px] text-[var(--text-muted)] mt-1 leading-snug">{item.desc}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      playSound("click");
                      item.onClick();
                    }}
                    className="text-left text-[11px] font-bold text-[var(--theme-accent)] hover:underline flex items-center gap-1"
                  >
                    <span>{item.actionLabel}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
              <p className="text-[var(--text-secondary)]">
                Your agency <strong className="text-[var(--text-primary)]">{agent.agencyName}</strong> is active with{" "}
                <span className="font-mono font-bold text-[var(--text-primary)]">{activeClientsList.length}</span> clients and{" "}
                <span className="font-mono font-bold text-[var(--text-primary)]">{(saveState.staff || []).length}</span> employees.
                Assign staff delegations to automate scouting, client care, and club outreach.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onNavigateTab("EMPLOYEES")}
                  className="px-3 py-1.5 rounded-lg paper-bg border border-[var(--border-color)] hover:border-[var(--theme-accent)] font-bold text-[var(--text-primary)]"
                >
                  Delegate Employees
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab("SCOUTING")}
                  className="px-3 py-1.5 rounded-lg bg-[var(--theme-accent)] text-[var(--bg-primary)] font-extrabold"
                >
                  Open Player Market
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3-Step Progression Playbook ("How to Progress This Cycle") */}
      <div
        data-tour="agent-playbook"
        className="paper-darker rounded-2xl p-4 sm:p-5 border border-[var(--border-color)] space-y-4"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-[var(--border-color)]">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
              <span className="font-bold text-[var(--theme-accent)]">Cycle Playbook</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums font-bold text-[var(--text-primary)]">{currentDateStr}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums font-bold text-amber-600 dark:text-amber-400">
                {actionPointsLeft} / {saveState.maxActionPoints || 3} AP Ready
              </span>
            </div>
            <p className="text-xs text-[var(--text-secondary)] truncate mt-0.5">
              {newsTicker[0]} {newsTicker[1] ? ` · ${newsTicker[1]}` : ""}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              id="btn-dash-advance-1-day"
              type="button"
              onClick={() => {
                playSound("click");
                onAdvanceDays(1);
              }}
              className="px-3.5 py-2 min-h-[40px] rounded-xl paper-bg hover:border-[var(--theme-accent)] text-[var(--text-primary)] text-xs font-bold border border-[var(--border-color)] flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>+1 Day</span>
            </button>
            {onAdvanceToNextEvent && (
              <button
                id="btn-dash-next-event"
                type="button"
                onClick={() => {
                  playSound("click");
                  onAdvanceToNextEvent();
                }}
                className="px-3.5 py-2 min-h-[40px] rounded-xl paper-bg hover:border-indigo-500 text-[var(--text-primary)] text-xs font-bold border border-[var(--border-color)] flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                title="Advance automatically until a player replies, a transfer window shifts, a matchday arrives, or priority mail lands"
              >
                <SkipForward className="w-3.5 h-3.5 text-indigo-500" />
                <span>Next Event</span>
              </button>
            )}
            <button
              id="btn-dash-advance-1-week"
              type="button"
              onClick={() => {
                playSound("click");
                onAdvanceDays(7);
              }}
              className="px-4 py-2 min-h-[40px] rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 text-xs font-black flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <FastForward className="w-3.5 h-3.5" />
              <span>+1 Week</span>
            </button>
            {onAdvanceSeason && (
              <button
                type="button"
                onClick={() => {
                  playSound("click");
                  onAdvanceSeason();
                }}
                className="px-3.5 py-2 min-h-[40px] rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <Newspaper className="w-3.5 h-3.5" />
                <span>Sim Season</span>
              </button>
            )}
          </div>
        </div>

        {/* 3 Clear Steps + One-Click Quick AP Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-xl paper-bg border border-[var(--border-color)] flex flex-col justify-between gap-2">
            <div>
              <div className="flex items-center justify-between font-bold text-[var(--text-primary)]">
                <span>1. Clear Priority Desk</span>
                <span className="font-mono tabular-nums text-amber-600 dark:text-amber-400">{priorityCount} open</span>
              </div>
              <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                Answer client dilemmas, pending pitches, transfer bids, and expiring deals first.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                playSound("click");
                if (crises.length > 0 && onOpenCrisisModal) onOpenCrisisModal();
                else if (dilemmas.length > 0 && onOpenDilemmaModal) onOpenDilemmaModal();
                else if (counterOffersCount > 0) onNavigateTab("SCOUTING");
                else if (activeOffers.length > 0) onNavigateTab("TRANSFERS");
                else if (expiringClients.length > 0) onNavigateTab("CONTRACTS");
                else if (activeClientsList.length === 0) onNavigateTab("SCOUTING");
                else onNavigateTab("ROSTER");
              }}
              className="text-left text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
            >
              <span>
                {priorityCount > 0
                  ? "Handle top priority"
                  : activeClientsList.length === 0
                  ? "Find your first client"
                  : "Inspect client roster"}
              </span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="p-3 rounded-xl paper-bg border border-[var(--border-color)] flex flex-col justify-between gap-2">
            <div>
              <div className="flex items-center justify-between font-bold text-[var(--text-primary)]">
                <span>2. Spend Action Points</span>
                <span className="font-mono tabular-nums text-emerald-600 dark:text-emerald-400">{actionPointsLeft} AP left</span>
              </div>
              <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                Use 1 AP on high-impact networking or client moves before advancing time.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                disabled={actionPointsLeft <= 0 || activeClientsList.length === 0}
                onClick={() => {
                  playSound("click");
                  if (onExecuteAction) onExecuteAction("MEET_CLIENT", activeClientsList[0]?.id);
                  else onNavigateTab("ACTIONS");
                }}
                className="px-2 py-1 rounded-lg paper-darker border border-[var(--border-color)] hover:border-amber-500 disabled:opacity-45 text-[11px] font-bold text-[var(--text-primary)] flex items-center gap-1"
              >
                <Users className="w-3 h-3 text-amber-500" /> Meet Client
              </button>
              <button
                type="button"
                disabled={actionPointsLeft <= 0}
                onClick={() => {
                  playSound("click");
                  if (onExecuteAction) onExecuteAction("CONTACT_CLUB", undefined, saveState.clubProfiles?.[0]?.id);
                  else onNavigateTab("CLUBS");
                }}
                className="px-2 py-1 rounded-lg paper-darker border border-[var(--border-color)] hover:border-indigo-500 disabled:opacity-45 text-[11px] font-bold text-[var(--text-primary)] flex items-center gap-1"
              >
                <Building2 className="w-3 h-3 text-indigo-500" /> Call Club
              </button>
              <button
                type="button"
                onClick={() => {
                  playSound("click");
                  onNavigateTab("MATCHES");
                }}
                className="px-2 py-1 rounded-lg paper-darker border border-[var(--border-color)] hover:border-emerald-500 text-[11px] font-bold text-[var(--text-primary)] flex items-center gap-1"
              >
                <Ticket className="w-3 h-3 text-emerald-500" /> Watch ({unattendedMatches.length})
              </button>
            </div>
          </div>

          <div className="p-3 rounded-xl paper-bg border border-[var(--border-color)] flex flex-col justify-between gap-2">
            <div>
              <div className="flex items-center justify-between font-bold text-[var(--text-primary)]">
                <span>3. Advance & Grow</span>
                <span className="font-mono tabular-nums text-[var(--text-muted)]">{saveState.currentYear}</span>
              </div>
              <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                Advance to Next Event for player replies, or +1 Week to refill AP and sim matches.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                playSound("click");
                if (onAdvanceToNextEvent) onAdvanceToNextEvent();
                else onAdvanceDays(7);
              }}
              className="text-left text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1"
            >
              <span>{onAdvanceToNextEvent ? "Jump to next decision or event" : "Advance 1 week & refresh AP"}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* 4-Column Executive KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="paper-darker rounded-2xl p-4 sm:p-5 border border-[var(--border-color)] space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] font-bold">
              {isAgencyUnlocked ? "Agency Capital" : "Personal Funds"}
            </span>
            <DollarSign className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="text-2xl font-black font-mono tabular-nums text-[var(--text-primary)]">
            {formattedCapital}
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            {isAgencyUnlocked
              ? "Available for staff, offices & signing advances"
              : "€20,000 needed to incorporate your own agency"}
          </p>
        </div>

        <div className="paper-darker rounded-2xl p-4 sm:p-5 border border-[var(--border-color)] space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] font-bold">Monthly Cashflow</span>
            {netMonthlyCashflow >= 0 ? (
              <ArrowUpRight className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <ArrowDownRight className="w-4 h-4 text-rose-600 dark:text-rose-400" />
            )}
          </div>
          <div
            className={`text-2xl font-black font-mono tabular-nums ${
              netMonthlyCashflow >= 0
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-rose-600 dark:text-rose-400"
            }`}
          >
            {netMonthlyCashflow >= 0 ? "+" : "-"}€{Math.abs(netMonthlyCashflow).toLocaleString()}
          </div>
          <p className="text-xs text-[var(--text-muted)] font-mono tabular-nums">
            +€{monthlyIncome.toLocaleString()} in · -€{monthlyExpenses.toLocaleString()} out
          </p>
        </div>

        <div className="paper-darker rounded-2xl p-4 sm:p-5 border border-[var(--border-color)] space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] font-bold">Client Portfolio</span>
            <Users className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-2xl font-black font-mono tabular-nums text-[var(--text-primary)]">
            {activeClientsList.length}{" "}
            <span className="text-xs font-sans font-semibold text-[var(--text-muted)]">clients</span>
          </div>
          <p className="text-xs text-[var(--text-muted)] font-mono tabular-nums">
            €{totalPortfolioValueM.toFixed(1)}M combined market value
          </p>
        </div>

        <div className="paper-darker rounded-2xl p-4 sm:p-5 border border-[var(--border-color)] space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] font-bold">Accreditation & Rep</span>
            <Award className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black font-mono tabular-nums text-[var(--text-primary)]">
            {agent.reputation}
            <span className="text-xs font-semibold text-[var(--text-muted)]">/100</span>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            {agent.agencyTier.replace("_", " ")} Tier · {agent.identityTitle}
          </p>
        </div>
      </div>

      {/* Main 2-Column Executive Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* LEFT COLUMN (7 cols): Priority Action Queue + Top Portfolio Assets */}
        <div className="xl:col-span-7 space-y-6">
          {/* Priority Action Queue */}
          <div
            data-tour="agent-priority-desk"
            className="paper-darker rounded-2xl p-5 border border-[var(--border-color)] space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-color)]">
              <div>
                <h3 className="text-sm font-extrabold text-[var(--text-primary)]">Priority Desk</h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Items that need your immediate attention before advancing the calendar.
                </p>
              </div>
              <span className="font-mono text-xs font-bold tabular-nums text-[var(--text-muted)]">
                {priorityCount} open
              </span>
            </div>

            {priorityCount === 0 ? (
              <div className="py-6 px-4 text-center space-y-3 rounded-xl paper-bg border border-[var(--border-color)]">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
                <div>
                  <p className="text-sm font-bold text-[var(--text-primary)]">All Urgent Matters Resolved</p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    Scout new global wonderkids, spend your weekly Action Points, or advance the calendar.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                  <button
                    onClick={() => onNavigateTab("SCOUTING")}
                    className="px-3.5 py-2 rounded-xl bg-[var(--theme-accent)] text-[var(--bg-primary)] font-extrabold text-xs"
                  >
                    Scout Global Talent
                  </button>
                  <button
                    onClick={() => onNavigateTab("ACTIONS")}
                    className="px-3.5 py-2 rounded-xl paper-darker border border-[var(--border-color)] text-[var(--text-primary)] font-bold text-xs"
                  >
                    Spend Action Points ({saveState.actionPoints ?? 3})
                  </button>
                </div>
              </div>
            ) : (
              <div className="divide-y divide-[var(--border-color)]">
                {crises.length > 0 && (
                  <div className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                      <div className="min-w-0">
                        <span className="text-xs sm:text-sm font-bold text-[var(--text-primary)] block truncate">
                          {crises.length} Active Client {crises.length === 1 ? "Crisis" : "Crises"}
                        </span>
                        <span className="text-xs text-[var(--text-muted)] block truncate">
                          Intervene before morale or loyalty collapses.
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => (onOpenCrisisModal ? onOpenCrisisModal() : onNavigateTab("ROSTER"))}
                      className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shrink-0"
                    >
                      Resolve
                    </button>
                  </div>
                )}

                {dilemmas.length > 0 && (
                  <div className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                      <div className="min-w-0">
                        <span className="text-xs sm:text-sm font-bold text-[var(--text-primary)] block truncate">
                          {dilemmas.length} Career {dilemmas.length === 1 ? "Decision" : "Decisions"} Awaiting Counsel
                        </span>
                        <span className="text-xs text-[var(--text-muted)] block truncate">
                          {dilemmas[0].clientName}: {dilemmas[0].title}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => (onOpenDilemmaModal ? onOpenDilemmaModal() : onNavigateTab("ROSTER"))}
                      className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs shrink-0"
                    >
                      Counsel
                    </button>
                  </div>
                )}

                {pendingApproaches.length > 0 && (
                  <div className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <UserCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                      <div className="min-w-0">
                        <span className="text-xs sm:text-sm font-bold text-[var(--text-primary)] block truncate">
                          {counterOffersCount > 0
                            ? `${counterOffersCount} Representation Counter-Offer${counterOffersCount === 1 ? "" : "s"} Ready`
                            : `${pendingApproaches.length} Pending Representation ${pendingApproaches.length === 1 ? "Pitch" : "Pitches"}`}
                        </span>
                        <span className="text-xs text-[var(--text-muted)] block truncate">
                          {counterOffersCount > 0
                            ? "Players proposed revised terms — review and sign in Player Market."
                            : `Awaiting player replies (${pendingApproaches[0]?.playerName}: ${pendingApproaches[0]?.daysRemaining}d left).`}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => onNavigateTab("SCOUTING")}
                      className="px-3 py-1.5 rounded-lg paper-bg border border-[var(--border-color)] hover:border-[var(--theme-accent)] text-[var(--text-primary)] font-bold text-xs shrink-0"
                    >
                      {counterOffersCount > 0 ? "Review Terms" : "Track Pitches"}
                    </button>
                  </div>
                )}

                {activeOffers.length > 0 && (
                  <div className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <ArrowRightLeft className="w-4 h-4 text-indigo-500 shrink-0" />
                      <div className="min-w-0">
                        <span className="text-xs sm:text-sm font-bold text-[var(--text-primary)] block truncate">
                          {activeOffers.length} Incoming Transfer {activeOffers.length === 1 ? "Bid" : "Bids"}
                        </span>
                        <span className="text-xs text-[var(--text-muted)] block truncate">
                          Clubs have submitted formal proposals for your players.
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => onNavigateTab("TRANSFERS")}
                      className="px-3 py-1.5 rounded-lg paper-bg border border-[var(--border-color)] hover:border-[var(--theme-accent)] text-[var(--text-primary)] font-bold text-xs shrink-0"
                    >
                      Review Bids
                    </button>
                  </div>
                )}

                {expiringClients.length > 0 && (
                  <div className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
                      <div className="min-w-0">
                        <span className="text-xs sm:text-sm font-bold text-[var(--text-primary)] block truncate">
                          {expiringClients.length} Expiring {expiringClients.length === 1 ? "Contract" : "Contracts"} (≤1 Yr)
                        </span>
                        <span className="text-xs text-[var(--text-muted)] block truncate">
                          Renew now or prepare a Bosman free-transfer package.
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => onNavigateTab("CONTRACTS")}
                      className="px-3 py-1.5 rounded-lg paper-bg border border-[var(--border-color)] hover:border-[var(--theme-accent)] text-[var(--text-primary)] font-bold text-xs shrink-0"
                    >
                      Open Contracts
                    </button>
                  </div>
                )}

                {unhappyClients.length > 0 && (
                  <div className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <Users className="w-4 h-4 text-amber-500 shrink-0" />
                      <div className="min-w-0">
                        <span className="text-xs sm:text-sm font-bold text-[var(--text-primary)] block truncate">
                          {unhappyClients.length} Unsettled {unhappyClients.length === 1 ? "Client" : "Clients"}
                        </span>
                        <span className="text-xs text-[var(--text-muted)] block truncate">
                          Schedule a 1-on-1 meeting or explore a fresh club move.
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => onNavigateTab("ROSTER")}
                      className="px-3 py-1.5 rounded-lg paper-bg border border-[var(--border-color)] hover:border-[var(--theme-accent)] text-[var(--text-primary)] font-bold text-xs shrink-0"
                    >
                      Inspect Roster
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Top Portfolio Assets */}
          {topClients.length > 0 && (
            <div className="paper-darker rounded-2xl p-5 border border-[var(--border-color)] space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-[var(--border-color)]">
                <h3 className="text-sm font-extrabold text-[var(--text-primary)] flex items-center gap-2">
                  <Star className="w-4 h-4 text-amber-500" /> Top Valued Clients
                </h3>
                <button
                  onClick={() => onNavigateTab("ROSTER")}
                  className="text-xs font-bold text-[var(--theme-accent)] hover:underline flex items-center gap-1"
                >
                  All Clients <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="divide-y divide-[var(--border-color)]">
                {topClients.map((c) => (
                  <div
                    key={c.id}
                    onClick={() => onNavigateTab("ROSTER")}
                    className="py-3 first:pt-1 last:pb-0 flex items-center justify-between gap-3 cursor-pointer group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-9 h-9 rounded-xl paper-bg border border-[var(--border-color)] flex items-center justify-center font-mono text-xs font-black text-[var(--text-primary)] shrink-0">
                        {c.position}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-[var(--text-primary)] group-hover:text-[var(--theme-accent)] transition-colors truncate">
                          {c.name}
                        </div>
                        <div className="text-xs text-[var(--text-muted)] flex items-center gap-1.5 truncate">
                          <ClubLogo clubName={c.club?.name || "Free Agent"} year={saveState.currentYear} className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{c.club?.name || "Free Agent"}</span>
                          <span>·</span>
                          <span className="font-mono">{c.ovr} OVR</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0 font-mono tabular-nums">
                      <span className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400 block">
                        €{c.marketValue}M
                      </span>
                      <span className="text-[11px] text-[var(--text-muted)] block">€{c.salary}k/wk</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN (5 cols): Focused Workflow Desk */}
        <div className="xl:col-span-5">
          <div className="paper-darker rounded-2xl p-5 border border-[var(--border-color)] space-y-3 h-full">
            <div className="pb-2 border-b border-[var(--border-color)]">
              <h3 className="text-sm font-extrabold text-[var(--text-primary)]">Core Workflows</h3>
              <p className="text-xs text-[var(--text-muted)]">
                Jump directly into the key rooms that grow your agency.
              </p>
            </div>

            <div className="space-y-2.5">
              {[
                {
                  title: "Scout Global Wonderkids",
                  desc: "Commission Stage 2–3 reports and pitch promising prospects.",
                  icon: Compass,
                  onClick: () => onNavigateTab("SCOUTING"),
                },
                {
                  title: `Spend Action Points (${saveState.actionPoints ?? 3} left)`,
                  desc: "Network with directors, leak press stories, or check in on clients.",
                  icon: Zap,
                  onClick: () => onNavigateTab("ACTIONS"),
                },
                {
                  title: "Transfer Market & Bids",
                  desc: "Negotiate club moves, swaps, and deadline day drama.",
                  icon: ArrowRightLeft,
                  onClick: () => onNavigateTab("TRANSFERS"),
                },
                {
                  title: "Contracts & Renewals",
                  desc: "Secure wage increases, release clauses, and Bosman deals.",
                  icon: FileText,
                  onClick: () => onNavigateTab("CONTRACTS"),
                },
                ...(onOpenLicensingModal
                  ? [
                      {
                        title: "FIFA Licensing & Accreditation",
                        desc: "Upgrade your agency tier to unlock higher FFAR caps & elite players.",
                        icon: Award,
                        onClick: onOpenLicensingModal,
                      },
                    ]
                  : []),
                ...(onOpenHandbook
                  ? [
                      {
                        title: "Super-Agent Handbook",
                        desc: "Quick reference for scouting stages, commission rules, and progression.",
                        icon: BookOpen,
                        onClick: onOpenHandbook,
                      },
                    ]
                  : []),
              ].map((wf) => {
                const Icon = wf.icon;
                return (
                  <button
                    key={wf.title}
                    type="button"
                    onClick={() => {
                      playSound("click");
                      wf.onClick();
                    }}
                    className="w-full p-3.5 rounded-xl paper-bg border border-[var(--border-color)] hover:border-[var(--theme-accent)] text-left flex items-center justify-between gap-3 transition-all group"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-lg paper-darker border border-[var(--border-color)] flex items-center justify-center text-[var(--theme-accent)] shrink-0 mt-0.5">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <span className="text-xs sm:text-sm font-bold text-[var(--text-primary)] group-hover:text-[var(--theme-accent)] transition-colors block truncate">
                          {wf.title}
                        </span>
                        <span className="text-xs text-[var(--text-muted)] block leading-snug mt-0.5">
                          {wf.desc}
                        </span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--theme-accent)] group-hover:translate-x-0.5 transition-all shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AgentDashboardView;
