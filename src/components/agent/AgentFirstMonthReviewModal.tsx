import React from "react";
import {
  Award,
  CheckCircle2,
  ClipboardCheck,
  TrendingUp,
  Users,
  Wallet,
  X,
} from "lucide-react";
import type { AgentCareerSave, AgentMonthlyEvaluation } from "../../types/agentCareer";

interface Props {
  save: AgentCareerSave;
  evaluation: AgentMonthlyEvaluation;
  onAcknowledge: (evalId: string) => void;
  onClose: () => void;
}

export const AgentFirstMonthReviewModal: React.FC<Props> = ({
  save,
  evaluation,
  onAcknowledge,
  onClose,
}) => {
  const repDelta = evaluation.reputationAfter - evaluation.reputationBefore;
  const gradeTone =
    evaluation.grade === "A"
      ? "text-emerald-600 dark:text-emerald-400 border-emerald-500/40 bg-emerald-500/10"
      : evaluation.grade === "B"
        ? "text-sky-600 dark:text-sky-400 border-sky-500/40 bg-sky-500/10"
        : evaluation.grade === "C"
          ? "text-amber-600 dark:text-amber-400 border-amber-500/40 bg-amber-500/10"
          : "text-rose-600 dark:text-rose-400 border-rose-500/40 bg-rose-500/10";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-3xl max-h-[92vh] overflow-y-auto bg-[var(--bg-primary)] border border-[var(--border-color)] shadow-2xl">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] flex items-center justify-between gap-4">
          <div>
            <div className="text-[10px] font-mono uppercase tracking-[0.16em] text-[var(--accent-primary)] font-bold">
              Month {evaluation.monthIndex} Progress Evaluation · Day {evaluation.daysElapsed}
            </div>
            <h2 className="text-lg font-bold text-[var(--text-primary)]">
              {save.agent.agencyName} — First-Month Agency Review
            </h2>
            <div className="text-xs text-[var(--text-secondary)]">{evaluation.date}</div>
          </div>
          <div className="flex items-center gap-3">
            <div className={`px-3 py-1.5 border text-center font-mono ${gradeTone}`}>
              <div className="text-[10px] uppercase tracking-wider">Grade</div>
              <div className="text-xl font-black leading-none">{evaluation.grade}</div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-2 border border-[var(--border-color)] hover:border-[var(--accent-primary)] cursor-pointer"
              aria-label="Close review"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-5">
          {/* Executive Summary */}
          <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40 text-sm text-[var(--text-primary)] leading-relaxed">
            {evaluation.summary}
          </div>

          {/* Key Performance Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 border border-[var(--border-color)] bg-[var(--bg-primary)] space-y-1">
              <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase text-[var(--text-secondary)]">
                <Users className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                Clients Signed
              </div>
              <div className="text-xl font-black font-mono tabular-nums text-[var(--text-primary)]">
                {evaluation.clientsSigned}
              </div>
              <div className="text-[11px] text-[var(--text-secondary)]">
                Avg Satisfaction: {evaluation.clientsSigned > 0 ? `${evaluation.avgClientSatisfaction}%` : "N/A"}
              </div>
            </div>

            <div className="p-3 border border-[var(--border-color)] bg-[var(--bg-primary)] space-y-1">
              <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase text-[var(--text-secondary)]">
                <ClipboardCheck className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                Approaches
              </div>
              <div className="text-xl font-black font-mono tabular-nums text-[var(--text-primary)]">
                {evaluation.successfulApproaches} / {evaluation.successfulApproaches + evaluation.failedApproaches + evaluation.ignoredApproaches}
              </div>
              <div className="text-[11px] text-[var(--text-secondary)]">
                {evaluation.failedApproaches} declined · {evaluation.ignoredApproaches} ignored
              </div>
            </div>

            <div className="p-3 border border-[var(--border-color)] bg-[var(--bg-primary)] space-y-1">
              <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase text-[var(--text-secondary)]">
                <Wallet className="w-3.5 h-3.5 text-emerald-500" />
                Cash & Burn
              </div>
              <div className="text-lg font-black font-mono tabular-nums text-[var(--text-primary)]">
                €{evaluation.currentBalance.toLocaleString()}
              </div>
              <div className="text-[11px] text-[var(--text-secondary)] font-mono tabular-nums">
                Burn €{evaluation.monthlyExpenses.toLocaleString()}/mo · Comm €{evaluation.commissionsEarned.toLocaleString()}
              </div>
            </div>

            <div className="p-3 border border-[var(--border-color)] bg-[var(--bg-primary)] space-y-1">
              <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase text-[var(--text-secondary)]">
                <TrendingUp className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                Reputation
              </div>
              <div className="text-xl font-black font-mono tabular-nums text-[var(--text-primary)]">
                {evaluation.reputationAfter}
                <span className="text-xs font-semibold ml-1 text-emerald-600 dark:text-emerald-400">
                  ({repDelta >= 0 ? `+${repDelta}` : repDelta})
                </span>
              </div>
              <div className="text-[11px] text-[var(--text-secondary)]">
                {evaluation.activeNegotiationsCount} active negotiations
              </div>
            </div>
          </div>

          {/* Upcoming Opportunities */}
          <div className="border border-[var(--border-color)] bg-[var(--bg-primary)]">
            <div className="px-4 py-2.5 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] text-[11px] font-mono uppercase tracking-wider font-bold text-[var(--text-primary)]">
              Upcoming Market & Roster Opportunities
            </div>
            <div className="p-4 space-y-1.5 text-xs text-[var(--text-secondary)]">
              {evaluation.upcomingOpportunities.map((opp, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <span className="text-[var(--accent-primary)] font-bold">·</span>
                  <span className="text-[var(--text-primary)]">{opp}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Next Month Objectives */}
          <div className="border border-[var(--border-color)] bg-[var(--bg-primary)]">
            <div className="px-4 py-2.5 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] text-[11px] font-mono uppercase tracking-wider font-bold text-[var(--text-primary)] flex items-center gap-2">
              <Award className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
              Next Month Business Objectives
            </div>
            <div className="divide-y divide-[var(--border-color)]">
              {evaluation.nextMonthObjectives.map((obj) => (
                <div key={obj.id} className="px-4 py-3 flex items-start justify-between gap-3 text-xs">
                  <div>
                    <div className="font-bold text-[var(--text-primary)]">{obj.title}</div>
                    <div className="text-[11px] text-[var(--text-secondary)] mt-0.5">{obj.description}</div>
                  </div>
                  <span className="text-[10px] font-mono text-[var(--accent-primary)] shrink-0">
                    {obj.rewardText}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Footer Action */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                onAcknowledge(evaluation.id);
                onClose();
              }}
              className="px-5 py-2.5 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] hover:opacity-90 inline-flex items-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              Confirm Review & Set Next Month Objectives
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
