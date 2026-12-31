import React from "react";
import {
  AlertTriangle,
  Award,
  Building2,
  CheckCircle2,
  Lock,
  ShieldAlert,
  TrendingUp,
  UserCheck,
  UserX,
} from "lucide-react";
import type { AgencyDepartmentKey, AgentCareerSave } from "../../types/agentCareer";
import {
  AGENCY_DEPARTMENTS_CATALOG,
  AGENCY_STAGE_META,
  AGENCY_STAGE_ORDER,
  computeAgencyStage,
  getNextAgencyStage,
  manageAgencyStaffAction,
  unlockAgencyDepartment,
} from "../../engine/AgentReworkEngine";
import {
  evaluateAgencyMilestones,
  evaluateReputationNineFactors,
  executeAgentRecoveryAction,
} from "../../engine/AgentPhase3Engine";
import { replaceUnderperformingEmployee } from "../../engine/AgentPhase4Engine";
import { AgencyEmblemBadge } from "./AgencyEmblemBadge";

interface Props {
  save: AgentCareerSave;
  onUpdateSave: (next: AgentCareerSave) => void;
  onToast?: (msg: string, type?: "success" | "error" | "info") => void;
}

export const AgentAgencyGrowthPanel: React.FC<Props> = ({ save, onUpdateSave, onToast }) => {
  const currentStage = save.agencyStage || computeAgencyStage(save);
  const currentMeta = AGENCY_STAGE_META[currentStage];
  const nextMeta = getNextAgencyStage(currentStage);
  const activeClients = (save.clients || []).filter((c) => c.status === "ACTIVE").length;
  const completedDeals = save.agent.careerStats?.transfersCompleted || 0;

  const handleUnlockDept = (dept: AgencyDepartmentKey) => {
    const res = unlockAgencyDepartment(save, dept);
    onUpdateSave(res.updatedSave);
    if (onToast) onToast(res.message, res.success ? "success" : "error");
  };

  const handleStaffAction = (staffId: string, action: "PROMOTE" | "DISMISS") => {
    const res = manageAgencyStaffAction(save, staffId, action);
    onUpdateSave(res.updatedSave);
    if (onToast) onToast(res.message, "info");
  };

  const handleRecoveryAction = (action: "TAKE_BRIDGE_LOAN" | "CUT_MARKETING" | "QUICK_FEE_HUNT") => {
    const res = executeAgentRecoveryAction(save, action);
    onUpdateSave(res.updatedSave);
    if (onToast) onToast(res.message, "info");
  };

  const repBreakdown = save.reputationBreakdown || evaluateReputationNineFactors(save);
  const milestones = save.agencyMilestones && save.agencyMilestones.length > 0
    ? save.agencyMilestones
    : evaluateAgencyMilestones(save);
  const unlockedMilestonesCount = milestones.filter((m) => m.unlocked).length;
  const recoveryPlan = save.agencyRecoveryPlan;

  const repFactors: Array<{ label: string; score: number }> = [
    { label: "Client Quality", score: repBreakdown.clientQuality },
    { label: "Negotiation Record", score: repBreakdown.successfulNegotiations },
    { label: "Client Satisfaction", score: repBreakdown.clientSatisfaction },
    { label: "Reliability & Ethics", score: repBreakdown.professionalReliability },
    { label: "Financial Stability", score: repBreakdown.financialStability },
    { label: "International Reach", score: repBreakdown.internationalReach },
    { label: "Club Relationships", score: repBreakdown.clubRelationships },
    { label: "Staff Performance", score: repBreakdown.employeePerformance },
    { label: "Transfer Track Record", score: repBreakdown.transferHistory },
  ];

  const stageAudit = save.stageProgressAudit;

  return (
    <div className="space-y-6">
      {/* Agency Identity & 6-Stage Holistic Progression Ladder */}
      <div className="p-5 border border-[var(--border-color)] bg-[var(--bg-primary)] space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <AgencyEmblemBadge branding={save.agencyBranding} agencyName={save.agent.agencyName} size={60} />
            <div>
              <div className="text-[11px] font-mono uppercase tracking-[0.15em] text-[var(--accent-primary)] font-bold">
                Stage {currentMeta.order} of 6 · {currentMeta.label}
              </div>
              <h2 className="text-xl font-bold text-[var(--text-primary)]">{save.agent.agencyName}</h2>
              <p className="text-xs text-[var(--text-secondary)]">
                HQ: {save.agencyBranding?.headquartersCity || "London"},{" "}
                {save.agencyBranding?.headquartersCountry || save.agent.nationality} · Elite Access:{" "}
                <strong className="text-[var(--text-primary)]">{currentMeta.eliteAccessLabel}</strong>
              </p>
            </div>
          </div>
          <div className="text-right font-mono text-xs tabular-nums">
            <div className="font-bold text-[var(--text-primary)]">Reputation {save.agent.reputation}/100</div>
            <div className="text-[var(--text-secondary)]">
              {activeClients} Clients · {completedDeals} Deals · {(save.staff || []).length}/{currentMeta.maxStaff} Staff
            </div>
          </div>
        </div>

        {/* 6-Stage Ladder */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {AGENCY_STAGE_ORDER.map((stageKey) => {
            const meta = AGENCY_STAGE_META[stageKey];
            const achieved = meta.order <= currentMeta.order;
            const current = stageKey === currentStage;
            return (
              <div
                key={stageKey}
                className={`p-3 border space-y-1 ${
                  current
                    ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/10"
                    : achieved
                      ? "border-emerald-500/40 bg-emerald-500/5"
                      : "border-[var(--border-color)] bg-[var(--bg-secondary)]/30 opacity-75"
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="font-bold">Stage {meta.order}</span>
                  {achieved ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
                  )}
                </div>
                <div className="text-xs font-bold text-[var(--text-primary)]">{meta.shortLabel}</div>
                <div className="text-[10px] text-[var(--text-secondary)] font-mono">
                  {meta.minReputation} REP · {meta.minClients} Clients · {meta.minCompletedDeals} Deals
                </div>
              </div>
            );
          })}
        </div>

        {nextMeta && (
          <div className="p-3.5 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40 text-xs space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
                <span>
                  Next Stage: <strong>{nextMeta.label}</strong> (Holistic Index {stageAudit?.score ?? 20}/100)
                </span>
              </div>
              <span className="font-mono text-[11px] text-[var(--accent-primary)]">
                Unlocks up to {nextMeta.maxStaff} staff · {nextMeta.eliteAccessLabel}
              </span>
            </div>
            {stageAudit && (stageAudit.blockers.length > 0 || stageAudit.strengths.length > 0) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-[var(--border-color)] text-[11px]">
                <div>
                  <div className="font-mono uppercase text-[10px] text-emerald-600 dark:text-emerald-400 font-bold mb-1">
                    Verified Strengths
                  </div>
                  {stageAudit.strengths.length > 0 ? (
                    <ul className="space-y-0.5 text-[var(--text-secondary)]">
                      {stageAudit.strengths.map((s, i) => (
                        <li key={i}>• {s}</li>
                      ))}
                    </ul>
                  ) : (
                    <span className="text-[var(--text-muted)]">Build founding portfolio and club links.</span>
                  )}
                </div>
                <div>
                  <div className="font-mono uppercase text-[10px] text-amber-600 dark:text-amber-400 font-bold mb-1">
                    Remaining Advancement Requirements
                  </div>
                  {stageAudit.blockers.length > 0 ? (
                    <ul className="space-y-0.5 text-[var(--text-secondary)]">
                      {stageAudit.blockers.map((b, i) => (
                        <li key={i}>• {b}</li>
                      ))}
                    </ul>
                  ) : (
                    <span className="text-emerald-500">All stage thresholds satisfied.</span>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Phase 3: Agency Recovery Plan (Active when cash crunch or credibility setback occurs) */}
      {recoveryPlan && recoveryPlan.status !== "RECOVERED" && (
        <div className="border border-amber-500/50 bg-amber-500/8 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
              <AlertTriangle className="w-4 h-4" />
              Agency Recovery Plan · {recoveryPlan.status.replace(/_/g, " ")}
            </div>
            <span className="text-[11px] font-mono tabular-nums text-[var(--text-secondary)]">
              Target: €{recoveryPlan.targetCapital.toLocaleString()} Capital · {recoveryPlan.targetReputation} REP
            </span>
          </div>
          <p className="text-xs text-[var(--text-primary)]">{recoveryPlan.reason}</p>
          <div className="flex flex-wrap gap-2">
            {recoveryPlan.bridgeLoanAvailable && !recoveryPlan.bridgeLoanTaken && (
              <button
                type="button"
                onClick={() => handleRecoveryAction("TAKE_BRIDGE_LOAN")}
                className="px-3 py-1.5 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] cursor-pointer"
              >
                Take €{(recoveryPlan.bridgeLoanAmount || 18000).toLocaleString()} Bridge Credit
              </button>
            )}
            <button
              type="button"
              onClick={() => handleRecoveryAction("CUT_MARKETING")}
              className="px-3 py-1.5 text-xs font-semibold border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] text-[var(--text-primary)] cursor-pointer"
            >
              Cut Marketing Burn 50%
            </button>
            <button
              type="button"
              onClick={() => handleRecoveryAction("QUICK_FEE_HUNT")}
              className="px-3 py-1.5 text-xs font-semibold border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] text-[var(--text-primary)] cursor-pointer"
            >
              Source Quick Fee Mandate
            </button>
          </div>
        </div>
      )}

      {/* Phase 3: 9-Factor Reputation & Market Access Evaluation */}
      <div className="border border-[var(--border-color)] bg-[var(--bg-primary)]">
        <div className="px-4 py-3 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-bold uppercase tracking-wider flex items-center gap-2 text-[var(--text-primary)]">
            <ShieldAlert className="w-4 h-4 text-[var(--accent-primary)]" />
            9-Factor Agency Reputation &amp; Market Standing
          </div>
          <span className="text-xs font-mono tabular-nums font-bold text-[var(--accent-primary)]">
            Composite Standing {repBreakdown.overall}/100
          </span>
        </div>
        <div className="p-4 space-y-3">
          <div className="text-xs text-[var(--text-secondary)]">
            Market Access: <strong className="text-[var(--text-primary)]">{repBreakdown.marketAccessSummary}</strong>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {repFactors.map((rf) => (
              <div key={rf.label} className="p-3 border border-[var(--border-color)] bg-[var(--bg-secondary)]/30 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[var(--text-primary)]">{rf.label}</span>
                  <span className="font-mono tabular-nums font-bold text-[var(--accent-primary)]">{rf.score}</span>
                </div>
                <div className="h-1.5 bg-[var(--bg-secondary)] border border-[var(--border-color)] overflow-hidden">
                  <div
                    className="h-full bg-[var(--accent-primary)]"
                    style={{ width: `${Math.min(100, Math.max(4, rf.score))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Phase 3: 10 Major Gameplay-Earned Agency Milestones */}
      <div className="border border-[var(--border-color)] bg-[var(--bg-primary)]">
        <div className="px-4 py-3 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-bold uppercase tracking-wider flex items-center gap-2 text-[var(--text-primary)]">
            <Award className="w-4 h-4 text-[var(--accent-primary)]" />
            Major Agency Milestones
          </div>
          <span className="text-xs font-mono tabular-nums text-[var(--text-secondary)]">
            {unlockedMilestonesCount} / {milestones.length} Achieved
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:gap-px bg-[var(--border-color)]">
          {milestones.map((m) => (
            <div key={m.key} className="p-3.5 bg-[var(--bg-primary)] flex items-start justify-between gap-3 text-xs">
              <div className="space-y-0.5 min-w-0">
                <div className="font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                  {m.unlocked ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                  )}
                  <span className="truncate">{m.title}</span>
                </div>
                <div className="text-[11px] text-[var(--text-secondary)]">{m.description}</div>
                {m.unlockedDetail && (
                  <div className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400">{m.unlockedDetail}</div>
                )}
              </div>
              <div className="text-right shrink-0 font-mono text-[10px]">
                {m.unlocked ? (
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold">{m.unlockedDate || "EARNED"}</span>
                ) : (
                  <span className="text-[var(--text-muted)]">LOCKED</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Specialized Agency Departments */}
      <div className="border border-[var(--border-color)] bg-[var(--bg-primary)]">
        <div className="px-4 py-3 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] flex items-center justify-between">
          <div className="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
            <Building2 className="w-4 h-4 text-[var(--accent-primary)]" />
            Specialized Agency Departments & Expansion
          </div>
          <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400">
            Available Capital: €{save.agent.funds.toLocaleString()}
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 p-4">
          {(Object.keys(AGENCY_DEPARTMENTS_CATALOG) as AgencyDepartmentKey[]).map((key) => {
            const dept = AGENCY_DEPARTMENTS_CATALOG[key];
            const owned = (save.unlockedDepartments || []).includes(key);
            const stageLocked = AGENCY_STAGE_META[currentStage].order < AGENCY_STAGE_META[dept.minStage].order;
            return (
              <div
                key={key}
                className={`p-3.5 border flex flex-col justify-between gap-3 ${
                  owned
                    ? "border-emerald-500/40 bg-emerald-500/5"
                    : "border-[var(--border-color)] bg-[var(--bg-secondary)]/30"
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[var(--text-primary)]">{dept.label}</span>
                    {owned && <span className="text-[10px] font-mono font-bold text-emerald-500">ACTIVE</span>}
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary)]">{dept.benefit}</p>
                  <div className="text-[11px] font-mono text-[var(--text-secondary)]">
                    Setup €{dept.cost.toLocaleString()} · Upkeep €{dept.monthlyUpkeep.toLocaleString()}/mo
                  </div>
                </div>
                {!owned && (
                  <button
                    type="button"
                    disabled={stageLocked || save.agent.funds < dept.cost}
                    onClick={() => handleUnlockDept(key)}
                    className="w-full py-1.5 text-[11px] font-bold uppercase tracking-wider border border-[var(--accent-primary)] text-[var(--accent-primary)] hover:bg-[var(--accent-primary)] hover:text-[var(--accent-foreground)] disabled:opacity-40 cursor-pointer"
                  >
                    {stageLocked ? `Requires ${AGENCY_STAGE_META[dept.minStage].shortLabel}` : "Establish Department"}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Quick Staff Promotion & Review */}
      {(save.staff || []).length > 0 && (
        <div className="border border-[var(--border-color)] bg-[var(--bg-primary)]">
          <div className="px-4 py-3 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] text-xs font-bold uppercase tracking-wider flex items-center gap-2">
            <Award className="w-4 h-4 text-[var(--accent-primary)]" />
            Employee Performance, Promotions & Management
          </div>
          <div className="divide-y divide-[var(--border-color)]">
            {(save.staff || []).map((st) => (
              <div key={st.id} className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div>
                  <div className="font-bold text-[var(--text-primary)]">
                    {st.name} · <span className="text-[var(--accent-primary)]">{st.role}</span>
                  </div>
                  <div className="text-[11px] text-[var(--text-secondary)] font-mono">
                    Dept {(st.department || "PLAYER_REPRESENTATION").replace(/_/g, " ")} · Authority{" "}
                    {(st.authorityLimit || "STANDARD_DELEGATION").replace(/_/g, " ")} · Rel {st.reliability ?? 68} · Perf{" "}
                    {st.performanceScore ?? st.experience} · €{st.monthlySalary.toLocaleString()}/mo
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleStaffAction(st.id, "PROMOTE")}
                    className="px-3 py-1.5 text-[11px] font-semibold border border-emerald-500/50 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    Promote
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const res = replaceUnderperformingEmployee(save, st.id);
                      onUpdateSave(res.updatedSave);
                      if (onToast) onToast(res.message, "info");
                    }}
                    className="px-3 py-1.5 text-[11px] font-semibold border border-rose-500/50 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <UserX className="w-3.5 h-3.5" />
                    Replace
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Phase 4: Simulated Industry Awards & Agency Legacy Timeline */}
      {((save.industryAwards || []).length > 0 || (save.legacyTimeline || []).length > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="border border-[var(--border-color)] bg-[var(--bg-primary)]">
            <div className="px-4 py-3 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] flex items-center justify-between text-xs">
              <span className="font-bold uppercase tracking-wider text-[var(--text-primary)]">
                Simulated Industry Awards &amp; Rankings
              </span>
              <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                {(save.industryAwards || []).filter((a) => a.isUserAgency).length} Won
              </span>
            </div>
            {(save.industryAwards || []).length === 0 ? (
              <div className="p-4 text-xs text-[var(--text-secondary)]">
                Industry awards are evaluated every 6 months based on portfolio value, client retention, transfers, and expansion.
              </div>
            ) : (
              <div className="divide-y divide-[var(--border-color)] max-h-60 overflow-y-auto">
                {(save.industryAwards || []).slice(0, 12).map((aw) => (
                  <div key={aw.id} className="px-4 py-2.5 flex items-center justify-between gap-2 text-xs">
                    <div>
                      <div className="font-bold text-[var(--text-primary)]">{aw.title}</div>
                      <div className="text-[11px] text-[var(--text-secondary)]">
                        {aw.recipientAgencyName} · {aw.metricSummary}
                      </div>
                    </div>
                    <span
                      className={`font-mono text-[10px] font-bold ${
                        aw.isUserAgency ? "text-emerald-600 dark:text-emerald-400" : "text-[var(--text-muted)]"
                      }`}
                    >
                      {aw.isUserAgency ? "WON" : aw.awardedDate}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border border-[var(--border-color)] bg-[var(--bg-primary)]">
            <div className="px-4 py-3 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] flex items-center justify-between text-xs">
              <span className="font-bold uppercase tracking-wider text-[var(--text-primary)]">
                Agency Legacy Timeline
              </span>
              <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                {(save.legacyTimeline || []).length} chapters
              </span>
            </div>
            <div className="divide-y divide-[var(--border-color)] max-h-60 overflow-y-auto">
              {(save.legacyTimeline || []).slice(0, 12).map((snap) => (
                <div key={snap.id} className="px-4 py-2.5 text-xs flex items-start justify-between gap-2">
                  <div>
                    <div className="font-bold text-[var(--text-primary)]">{snap.headline}</div>
                    <div className="text-[11px] text-[var(--text-secondary)]">{snap.detail}</div>
                  </div>
                  <span className="font-mono text-[10px] text-[var(--text-muted)] shrink-0">{snap.date}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Persistent Agency Career History */}
      {(save.careerHistoryLog || []).length > 0 && (
        <div className="border border-[var(--border-color)] bg-[var(--bg-primary)]">
          <div className="px-4 py-3 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] flex items-center justify-between text-xs">
            <span className="font-bold uppercase tracking-wider text-[var(--text-primary)]">
              Agency Career History &amp; Ledger
            </span>
            <span className="font-mono text-[11px] text-[var(--text-secondary)] tabular-nums">
              {(save.careerHistoryLog || []).length} recorded events
            </span>
          </div>
          <div className="divide-y divide-[var(--border-color)] max-h-72 overflow-y-auto">
            {(save.careerHistoryLog || []).slice(0, 20).map((entry) => (
              <div key={entry.id} className="px-4 py-2.5 flex items-start justify-between gap-3 text-xs">
                <div className="min-w-0">
                  <div className="font-semibold text-[var(--text-primary)]">{entry.title}</div>
                  <div className="text-[11px] text-[var(--text-secondary)]">{entry.detail}</div>
                </div>
                <div className="text-right shrink-0 font-mono text-[11px] tabular-nums">
                  <div className="text-[var(--text-secondary)]">{entry.date}</div>
                  {typeof entry.amountEur === "number" && (
                    <div className={entry.amountEur >= 0 ? "text-emerald-600 dark:text-emerald-400 font-bold" : "text-rose-600 dark:text-rose-400"}>
                      {entry.amountEur >= 0 ? "+" : ""}€{entry.amountEur.toLocaleString()}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
