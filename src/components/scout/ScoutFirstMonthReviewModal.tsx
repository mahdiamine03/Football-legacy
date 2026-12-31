import React from "react";
import {
  Award,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  TrendingUp,
  X,
} from "lucide-react";
import type { ScoutCareerSave, ScoutPerformanceReview } from "../../types/scoutCareer";
import { formatScoutDate } from "../../engine/ScoutCareerEngine";
import { ClubLogo } from "../ClubLogo";

interface Props {
  save: ScoutCareerSave;
  review: ScoutPerformanceReview;
  onAcknowledge: (reviewId: string) => void;
}

const SUPERVISION_META: Record<
  NonNullable<ScoutPerformanceReview["supervisionImpact"]>,
  { label: string; colorClass: string; desc: string }
> = {
  ADDITIONAL_RESPONSIBILITIES: {
    label: "Expanded Responsibilities & Autonomy",
    colorClass: "text-emerald-600 dark:text-emerald-400",
    desc: "Leadership increased your trust, travel backing, and recruitment influence.",
  },
  STANDARD_AUTONOMY: {
    label: "Standard Department Autonomy",
    colorClass: "text-[var(--accent-primary)]",
    desc: "Steady opening month — continue delivering verified live dossiers on your briefs.",
  },
  CLOSER_SUPERVISION: {
    label: "Closer Supervision Active",
    colorClass: "text-amber-600 dark:text-amber-400",
    desc: "Leadership wants sharper live accuracy and tighter budget discipline over the next cycle.",
  },
};

export const ScoutFirstMonthReviewModal: React.FC<Props> = ({
  save,
  review,
  onAcknowledge,
}) => {
  const dimensions: Array<{ label: string; value: number }> = [
    { label: "Assignment Progress", value: review.assignmentCompletionScore ?? 65 },
    { label: "Report Quality", value: review.reportQualityScore ?? review.riskDetectionScore },
    { label: "Tactical Alignment", value: review.tacticalAlignmentScore },
    { label: "Evaluation Accuracy", value: review.reportAccuracyScore },
    { label: "Manager Satisfaction", value: review.managerSatisfactionScore ?? save.employment.managerTrust },
    { label: "Recruitment Dept Standing", value: review.recruitmentDeptSatisfactionScore ?? review.financialJudgmentScore },
    { label: "Reliability & Activity", value: review.reliabilityScore ?? 68 },
    { label: "Staff Relationships", value: review.relationshipDevelopmentScore ?? 65 },
  ];

  const supervision =
    SUPERVISION_META[review.supervisionImpact || "STANDARD_AUTONOMY"];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div className="w-full max-w-3xl max-h-[92vh] overflow-y-auto bg-[var(--bg-primary)] border border-[var(--border-color)] shadow-2xl">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] flex items-start justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <ClubLogo
              clubName={review.clubName}
              year={save.currentDate.year}
              className="w-12 h-12 object-contain shrink-0"
            />
            <div className="min-w-0">
              <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-[var(--accent-primary)] font-bold">
                Club Recruitment Evaluation · {formatScoutDate(review.date)}
              </div>
              <h2 className="text-xl font-bold text-[var(--text-primary)] truncate">
                {review.periodLabel}
              </h2>
              <div className="text-xs text-[var(--text-secondary)]">
                {review.clubName} · Outcome: {review.outcome.replace(/_/g, " ")}
                {review.salaryChange ? ` · Salary +€${review.salaryChange.toLocaleString()}/mo` : ""}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="text-right font-mono tabular-nums">
              <div className="text-[10px] font-sans uppercase tracking-wider text-[var(--text-secondary)]">
                Overall Grade
              </div>
              <div className="text-2xl font-bold text-[var(--accent-primary)] leading-none mt-0.5">
                {review.overallGrade}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onAcknowledge(review.id)}
              className="p-2 border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] cursor-pointer"
              aria-label="Close performance review"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Executive Summary */}
          <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)]/45 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold uppercase tracking-wider flex items-center gap-1.5 text-[var(--text-primary)]">
                <ShieldCheck className="w-4 h-4 text-[var(--accent-primary)]" />
                Leadership Assessment
              </span>
              <span className={`font-bold ${supervision.colorClass}`}>
                {supervision.label}
              </span>
            </div>
            <p className="text-sm text-[var(--text-primary)] leading-relaxed">
              {review.summary}
            </p>
            <p className="text-xs text-[var(--text-secondary)]">
              {supervision.desc}
            </p>
          </div>

          {/* 8 Evaluation Dimensions */}
          <div className="space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
              <Award className="w-4 h-4 text-[var(--accent-primary)]" />
              8-Dimension First-Month Scorecard
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {dimensions.map((d) => {
                const barClass =
                  d.value >= 78
                    ? "bg-emerald-500"
                    : d.value >= 62
                      ? "bg-[var(--accent-primary)]"
                      : "bg-amber-500";
                const textClass =
                  d.value >= 78
                    ? "text-emerald-600 dark:text-emerald-400"
                    : d.value >= 62
                      ? "text-[var(--accent-primary)]"
                      : "text-amber-600 dark:text-amber-400";
                return (
                  <div
                    key={d.label}
                    className="p-3 border border-[var(--border-color)] bg-[var(--bg-secondary)]/30 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[var(--text-secondary)] font-medium">{d.label}</span>
                      <span className={`font-mono tabular-nums font-bold ${textClass}`}>
                        {d.value}/100
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-[var(--bg-primary)] border border-[var(--border-color)]/60 overflow-hidden">
                      <div
                        className={`h-full ${barClass}`}
                        style={{ width: `${Math.min(100, Math.max(5, d.value))}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Strengths vs Areas to Improve */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)]/25 space-y-2">
              <div className="font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                What Went Well
              </div>
              <ul className="space-y-1.5 text-[var(--text-primary)] leading-relaxed">
                {(review.whatWentWell || []).map((item, idx) => (
                  <li key={idx}>· {item}</li>
                ))}
              </ul>
            </div>

            <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)]/25 space-y-2">
              <div className="font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" />
                Priorities for Next Month
              </div>
              <ul className="space-y-1.5 text-[var(--text-primary)] leading-relaxed">
                {(review.needsImprovement || []).map((item, idx) => (
                  <li key={idx}>· {item}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Career Standing Impact */}
          <div className="p-3.5 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40 flex flex-wrap items-center justify-between gap-3 text-xs font-mono tabular-nums">
            <span className="font-sans text-[var(--text-secondary)] flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-[var(--accent-primary)]" />
              Updated Club Standing
            </span>
            <span className="text-[var(--text-primary)]">
              Board Trust {save.employment.boardTrust}% · Manager Trust {save.employment.managerTrust}% · Salary €
              {save.employment.monthlySalary.toLocaleString()}/mo · Travel €
              {save.profile.travelBudget.toLocaleString()}/mo
            </span>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[var(--border-color)] bg-[var(--bg-secondary)] flex items-center justify-end">
          <button
            type="button"
            onClick={() => onAcknowledge(review.id)}
            className="px-5 py-2.5 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] hover:opacity-90 cursor-pointer"
          >
            Acknowledge Review &amp; Continue
          </button>
        </div>
      </div>
    </div>
  );
};
