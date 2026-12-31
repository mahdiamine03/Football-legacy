import React, { useState } from "react";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Compass,
  DollarSign,
  MessageSquare,
  Shield,
  Target,
  Users,
  X,
} from "lucide-react";
import type { ScoutCareerSave } from "../../types/scoutCareer";
import { formatScoutDate, SCOUT_RANK_META } from "../../engine/ScoutCareerEngine";
import { ClubLogo } from "../ClubLogo";

export type OnboardingQuestionTopic = "AMBITIONS" | "SQUAD" | "TACTICS" | "BUDGET" | "EXPECTATIONS";

interface Props {
  save: ScoutCareerSave;
  onComplete: () => void;
  onJumpToAssignment: () => void;
  onJumpToStaff: () => void;
  onAskStaffQuestion?: (staffId: string, topic: OnboardingQuestionTopic) => void;
}

const QUESTION_TOPICS: Array<{ id: OnboardingQuestionTopic; label: string }> = [
  { id: "AMBITIONS", label: "Club Ambitions" },
  { id: "SQUAD", label: "Urgent Squad Needs" },
  { id: "TACTICS", label: "Tactical Priorities" },
  { id: "BUDGET", label: "Budget Guardrails" },
  { id: "EXPECTATIONS", label: "First-30-Day Criteria" },
];

export const ScoutClubOnboardingModal: React.FC<Props> = ({
  save,
  onComplete,
  onJumpToAssignment,
  onJumpToStaff,
  onAskStaffQuestion,
}) => {
  const onboarding = save.clubOnboarding;
  const staff = save.clubStaffPersonas || [];
  const [selectedStaffId, setSelectedStaffId] = useState<string>(staff[0]?.id || "");

  if (!onboarding) return null;

  const activeStaffId = staff.some((s) => s.id === selectedStaffId)
    ? selectedStaffId
    : staff[0]?.id || "";
  const activeStaff = staff.find((s) => s.id === activeStaffId);
  const askedLog = onboarding.askedQuestionsLog || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div className="w-full max-w-5xl max-h-[92vh] overflow-y-auto bg-[var(--bg-primary)] border border-[var(--border-color)] shadow-2xl">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] flex items-start justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <ClubLogo
              clubName={onboarding.clubName}
              year={save.currentDate.year}
              className="w-14 h-14 object-contain shrink-0"
            />
            <div className="min-w-0">
              <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-[var(--accent-primary)] font-bold">
                Club Recruitment Onboarding · {formatScoutDate(onboarding.joinedDate)}
              </div>
              <h2 className="text-xl font-bold text-[var(--text-primary)] truncate">
                Welcome to {onboarding.clubName}
              </h2>
              <div className="text-xs text-[var(--text-secondary)]">
                Appointed {SCOUT_RANK_META[onboarding.roleTitle].label} · {onboarding.league} (Division{" "}
                {onboarding.divisionLevel})
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onComplete}
            className="p-2 border border-[var(--border-color)] hover:border-[var(--accent-primary)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Welcome Briefing */}
          <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40 text-sm text-[var(--text-primary)] leading-relaxed">
            {onboarding.welcomeSummary}
          </div>

          {/* Club Leadership Hierarchy (scaled to club size!) */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold uppercase tracking-wider flex items-center gap-2 text-[var(--text-primary)]">
                <Users className="w-4 h-4 text-[var(--accent-primary)]" />
                Club Leadership &amp; Recruitment Hierarchy ({staff.length} key decision-makers)
              </div>
              <button
                type="button"
                onClick={onJumpToStaff}
                className="text-xs font-semibold text-[var(--accent-primary)] hover:underline cursor-pointer"
              >
                Meet Staff in Relationships Tab →
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {staff.map((person) => {
                const isSelected = person.id === activeStaffId;
                return (
                  <button
                    key={person.id}
                    type="button"
                    onClick={() => setSelectedStaffId(person.id)}
                    className={`p-3.5 text-left border transition-colors space-y-1.5 cursor-pointer ${
                      isSelected
                        ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/10"
                        : "border-[var(--border-color)] bg-[var(--bg-secondary)]/30 hover:border-[var(--accent-primary)]/50"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[var(--text-primary)]">{person.name}</span>
                      <span className="text-[10px] font-mono text-[var(--accent-primary)] font-semibold">
                        {person.roleLabel}
                      </span>
                    </div>
                    <div className="text-[11px] text-[var(--text-secondary)]">
                      <strong>Priority:</strong> {person.priorityFocus}
                    </div>
                    <div className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
                      {person.recruitmentPhilosophy}
                    </div>
                    <div className="text-[10px] font-mono tabular-nums text-[var(--text-secondary)]">
                      Trust {person.trust}% · Relationship {person.relationship}%
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Initial Leadership Q&A */}
          {onAskStaffQuestion && activeStaff && (
            <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)]/30 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-bold uppercase tracking-wider flex items-center gap-2 text-[var(--text-primary)]">
                  <MessageSquare className="w-4 h-4 text-[var(--accent-primary)]" />
                  Initial Meeting Q&amp;A — Ask {activeStaff.name} ({activeStaff.roleLabel})
                </div>
                <span className="text-[11px] font-mono text-[var(--text-secondary)]">
                  {askedLog.length} questions asked
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {QUESTION_TOPICS.map((t) => {
                  const asked = askedLog.some((q) => q.id === `${activeStaff.id}_${t.id}`);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => onAskStaffQuestion(activeStaff.id, t.id)}
                      className={`px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                        asked
                          ? "border-emerald-500/45 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                          : "border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] text-[var(--text-primary)]"
                      }`}
                    >
                      {asked ? "✓ " : ""}
                      {t.label}
                    </button>
                  );
                })}
              </div>

              {askedLog.length > 0 && (
                <div className="divide-y divide-[var(--border-color)] border border-[var(--border-color)] bg-[var(--bg-primary)] max-h-48 overflow-y-auto">
                  {askedLog
                    .slice()
                    .reverse()
                    .map((entry) => (
                      <div key={entry.id} className="p-3 space-y-1 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-[var(--text-primary)]">
                            {entry.staffName} · {entry.staffRole}
                          </span>
                          {entry.trustDelta > 0 && (
                            <span className="font-mono text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                              +{entry.trustDelta} Trust
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-[var(--text-secondary)]">Q: {entry.question}</div>
                        <div className="text-[var(--text-primary)] leading-relaxed">{entry.answer}</div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}

          {/* 4-Card Club Situation Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 border border-[var(--border-color)] space-y-1.5">
              <div className="font-bold uppercase tracking-wider flex items-center gap-2 text-[var(--text-primary)]">
                <Building2 className="w-4 h-4 text-[var(--accent-primary)]" />
                Club Ambitions &amp; Squad Situation
              </div>
              <p className="text-[var(--text-secondary)] leading-relaxed">{onboarding.ambitionsSummary}</p>
              <p className="text-[var(--text-primary)] leading-relaxed">{onboarding.squadAnalysisSummary}</p>
            </div>

            <div className="p-4 border border-[var(--border-color)] space-y-1.5">
              <div className="font-bold uppercase tracking-wider flex items-center gap-2 text-[var(--text-primary)]">
                <DollarSign className="w-4 h-4 text-emerald-500" />
                Financial &amp; Recruitment Philosophy
              </div>
              <p className="font-mono text-[var(--text-primary)]">{onboarding.financialSummary}</p>
              <p className="text-[var(--text-secondary)] leading-relaxed">{onboarding.recruitmentPhilosophySummary}</p>
            </div>

            <div className="p-4 border border-[var(--border-color)] space-y-1.5">
              <div className="font-bold uppercase tracking-wider flex items-center gap-2 text-[var(--text-primary)]">
                <Compass className="w-4 h-4 text-[var(--accent-primary)]" />
                Tactical Identity &amp; Manager Preferences
              </div>
              <p className="text-[var(--text-secondary)] leading-relaxed">{onboarding.tacticalIdentitySummary}</p>
            </div>

            <div className="p-4 border border-[var(--border-color)] space-y-1.5">
              <div className="font-bold uppercase tracking-wider flex items-center gap-2 text-[var(--text-primary)]">
                <Shield className="w-4 h-4 text-amber-500" />
                Performance Expectations
              </div>
              <ul className="space-y-1 text-[var(--text-secondary)]">
                {onboarding.performanceExpectations.map((exp, i) => (
                  <li key={i}>· {exp}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Initial Data-Driven Scouting Objective */}
          <div className="p-4 border border-[var(--accent-primary)]/45 bg-[var(--accent-primary)]/8 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent-primary)] font-bold flex items-center gap-1.5">
                <Target className="w-4 h-4" />
                Immediate First Scouting Objective
              </div>
              <div className="text-sm font-bold text-[var(--text-primary)]">{onboarding.initialObjectiveTitle}</div>
              <div className="text-xs text-[var(--text-secondary)]">
                Generated directly from {onboarding.clubName}&apos;s live squad depth, contract expiry profile, formation, and transfer budget.
              </div>
            </div>
            <button
              type="button"
              onClick={onJumpToAssignment}
              className="px-4 py-2 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] inline-flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              Open First Assignment
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Immediate Checklist */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            {onboarding.immediateResponsibilities.map((r, i) => (
              <div key={i} className="flex items-start gap-2 text-[var(--text-secondary)]">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>{r}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="px-6 py-4 border-t border-[var(--border-color)] bg-[var(--bg-secondary)] flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onComplete}
            className="px-5 py-2 text-xs font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] cursor-pointer"
          >
            Begin Role at {onboarding.clubName}
          </button>
        </div>
      </div>
    </div>
  );
};
