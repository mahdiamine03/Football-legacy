import React, { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import {
  Sparkles,
  TrendingUp,
  TrendingDown,
  Newspaper,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { StakeholderImpact } from "../types";
import { DecisionOutcomeSnapshot } from "../utils/decisionOutcomeHelper";

interface Props {
  title: string;
  outcomeHeadline: string;
  outcomeStory: string;
  impacts?: StakeholderImpact[];
  agentComment?: string;
  snapshotStats?: DecisionOutcomeSnapshot;
  onContinue: () => void;
  playSound?: (sound: string) => void;
}

export const DecisionOutcomeModal: React.FC<Props> = ({
  title,
  outcomeHeadline,
  outcomeStory,
  impacts = [],
  agentComment,
  snapshotStats,
  onContinue,
  playSound,
}) => {
  const triggeredRef = useRef(false);

  const handleContinue = () => {
    if (triggeredRef.current) return;
    triggeredRef.current = true;
    if (playSound) playSound("tick");
    onContinue();
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === "Escape") {
        e.preventDefault();
        handleContinue();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const positiveCount = impacts.filter((i) => i.isPositive !== false).length;
  const negativeCount = impacts.filter((i) => i.isPositive === false).length;

  const modalNode = (
    <div
      className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 overflow-y-auto font-sans sim-overlay-enter"
      role="dialog"
      aria-modal="true"
      aria-labelledby="decision-outcome-title"
    >
      <div className="w-full max-w-lg paper-bg border border-[var(--border-color)] rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90dvh] sm:my-auto pb-safe sim-modal-enter">
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-[0.12em] text-[var(--theme-accent)] mb-0.5">
              <Newspaper className="w-3.5 h-3.5 shrink-0" />
              <span>Decision Outcome</span>
              {impacts.length > 0 && (
                <span className="text-[var(--text-muted)] font-normal">
                  · {positiveCount > 0 ? `${positiveCount} Gain` : ""}{positiveCount > 0 && negativeCount > 0 ? " / " : ""}{negativeCount > 0 ? `${negativeCount} Cost` : ""}
                </span>
              )}
            </div>
            <h3
              id="decision-outcome-title"
              className="text-base sm:text-lg font-black text-[var(--text-primary)] font-display tracking-tight leading-snug"
            >
              {title}
            </h3>
          </div>
          <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
        </div>

        {/* Scrollable Body */}
        <div className="p-4 sm:p-5 space-y-3.5 overflow-y-auto custom-scrollbar">
          {/* Choice Taken & Story Resolution */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-mono text-[var(--text-muted)]">
              Choice Taken
            </div>
            <h4 className="text-sm sm:text-base font-bold text-[var(--text-primary)] font-display leading-snug">
              &ldquo;{outcomeHeadline}&rdquo;
            </h4>
            <p className="text-xs sm:text-[13px] text-[var(--text-secondary)] leading-relaxed pt-0.5">
              {outcomeStory}
            </p>
          </div>

          {/* Net Impact Ledger */}
          <div className="pt-3 border-t border-[var(--border-color)] space-y-2">
            <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)] font-mono">
              <span>Direct Impact</span>
              {impacts.length === 0 && <span className="font-normal normal-case">Narrative state updated</span>}
            </div>

            {impacts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {impacts.map((imp, idx) => (
                  <div
                    key={idx}
                    className={`px-3 py-2 rounded-lg text-xs border flex items-center justify-between gap-2 ${
                      imp.isPositive !== false
                        ? "bg-emerald-500/8 border-emerald-500/25 text-emerald-700 dark:text-emerald-300"
                        : "bg-rose-500/8 border-rose-500/25 text-rose-700 dark:text-rose-300"
                    }`}
                  >
                    <span className="flex items-center gap-1.5 font-medium truncate">
                      {imp.isPositive !== false ? (
                        <TrendingUp className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <TrendingDown className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span className="truncate">{imp.label}</span>
                    </span>
                    <span className="font-mono font-bold tabular-nums shrink-0">
                      {imp.change}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="px-3 py-2 rounded-lg border border-[var(--border-color)] paper-darker text-xs text-[var(--text-secondary)]">
                Your decision is logged in your career timeline without altering core meters.
              </div>
            )}
          </div>

          {/* Updated Career Standing Strip */}
          {snapshotStats && (
            <div className="pt-2.5 border-t border-[var(--border-color)]/70">
              <div className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)] font-mono mb-1.5">
                Updated Standing
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 text-[11px] font-mono tabular-nums">
                {[
                  { label: "Morale", val: `${snapshotStats.morale}%`, raw: snapshotStats.morale },
                  { label: "Manager", val: `${snapshotStats.managerRel}%`, raw: snapshotStats.managerRel },
                  { label: "Fans", val: `${snapshotStats.fansRel}%`, raw: snapshotStats.fansRel },
                  { label: "Squad", val: `${snapshotStats.teammatesRel}%`, raw: snapshotStats.teammatesRel },
                  { label: "Rep", val: `${snapshotStats.reputation}%`, raw: snapshotStats.reputation },
                  { label: "Fitness", val: `${snapshotStats.fitness}%`, raw: snapshotStats.fitness },
                ].map((m) => (
                  <div
                    key={m.label}
                    className="paper-darker border border-[var(--border-color)] rounded-md px-2 py-1 text-center"
                  >
                    <div className="text-[9px] font-sans text-[var(--text-muted)] leading-tight">
                      {m.label}
                    </div>
                    <div
                      className={`font-bold leading-tight mt-0.5 ${
                        m.raw >= 75
                          ? "text-emerald-700 dark:text-emerald-400"
                          : m.raw <= 35
                            ? "text-rose-700 dark:text-rose-400"
                            : "text-[var(--text-primary)]"
                      }`}
                    >
                      {m.val}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Agent Assessment */}
          {agentComment && (
            <div className="p-3 rounded-xl border text-xs flex items-start gap-2.5 bg-[var(--bg-tertiary)]/55 border-[var(--border-color)] text-[var(--text-primary)]">
              <Sparkles className="w-4 h-4 text-[var(--theme-accent)] shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="font-bold text-[var(--theme-accent)] font-mono text-[10px] uppercase tracking-wider">
                  Agent Note
                </div>
                <div className="italic mt-0.5 text-[var(--text-secondary)] leading-relaxed">
                  &ldquo;{agentComment}&rdquo;
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Footer CTA */}
        <div className="px-4 sm:px-5 py-3 border-t border-[var(--border-color)] bg-[var(--bg-secondary)]">
          <button
            type="button"
            autoFocus
            onClick={handleContinue}
            className="w-full h-10 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:scale-[0.99] text-white font-bold text-xs sm:text-sm uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-2"
          >
            <span>Continue Career Journey</span>
            <ArrowRight className="w-4 h-4" />
            <span className="hidden sm:inline text-[10px] font-mono opacity-75 ml-1">
              [Enter]
            </span>
          </button>
        </div>
      </div>
    </div>
  );

  return typeof document !== "undefined"
    ? createPortal(modalNode, document.body)
    : modalNode;
};
