import React, { useState } from "react";
import { AgentDilemma, AgentDilemmaOption, AgentProfileState } from "../../types/agentCareer";
import { MessageSquare, CheckCircle2, ChevronRight, Heart, DollarSign, X } from "lucide-react";

interface Props {
  dilemma: AgentDilemma;
  agent: AgentProfileState;
  onClose: () => void;
  onResolveOption: (optionIndex: number, outcome: AgentDilemmaOption) => void;
}

export const AgentDilemmaModal: React.FC<Props> = ({
  dilemma,
  onClose,
  onResolveOption,
}) => {
  const [resolvedOutcome, setResolvedOutcome] = useState<AgentDilemmaOption | null>(null);

  const handleSelectOption = (idx: number) => {
    const chosen = dilemma.options[idx];
    setResolvedOutcome(chosen);
    onResolveOption(idx, chosen);
  };

  return (
    <div id="agent-dilemma-modal" className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-md p-0 sm:p-6">
      <div className="relative w-full max-w-2xl paper-darker border border-[var(--border-color)] rounded-t-3xl sm:rounded-2xl p-4 sm:p-6 text-[var(--text-primary)] space-y-5 shadow-2xl overflow-hidden flex flex-col max-h-[90dvh] pb-safe">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-4 gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-500 shrink-0">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-[10px] bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 font-extrabold px-2.5 py-0.5 rounded-full border border-indigo-500/30 uppercase tracking-wider">
                {dilemma.category} DILEMMA
              </span>
              <h2 className="text-base sm:text-xl font-black text-[var(--text-primary)] mt-1 truncate">{dilemma.title}</h2>
            </div>
          </div>
          {!resolvedOutcome && (
            <button
              onClick={onClose}
              className="text-[var(--text-muted)] hover:text-[var(--text-primary)] min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl hover:bg-[var(--bg-tertiary)] transition-colors shrink-0"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {!resolvedOutcome ? (
          <div className="space-y-4 overflow-y-auto pr-1 flex-1">
            <div className="p-4 rounded-xl paper-bg border border-[var(--border-color)] space-y-2.5 shadow-inner">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-extrabold text-amber-500">
                  {dilemma.clientName}{" "}
                  <span className="text-[var(--text-muted)] font-normal">
                    ({dilemma.clientPosition}, {dilemma.clientClub})
                  </span>
                </span>
                <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] bg-[var(--bg-primary)] px-2 py-0.5 rounded border border-[var(--border-color)]">
                  Seeking Advice
                </span>
              </div>
              <p className="text-sm sm:text-base text-[var(--text-primary)] italic font-semibold leading-relaxed border-l-2 border-amber-400 pl-3 py-0.5">
                "{dilemma.prompt}"
              </p>
              <p className="text-xs text-[var(--text-muted)] pt-1.5 border-t border-[var(--border-color)] leading-relaxed">
                <strong className="text-[var(--text-secondary)]">Context:</strong> {dilemma.contextNarrative}
              </p>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-xs font-extrabold text-[var(--text-muted)] uppercase tracking-wider">
                Select Your Strategic Counsel
              </h3>

              {dilemma.options.map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectOption(idx)}
                  className="w-full text-left p-4 rounded-xl paper-bg hover:bg-[var(--bg-tertiary)] border border-[var(--border-color)] hover:border-amber-500/80 transition-all cursor-pointer space-y-2 group shadow-md"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[var(--text-primary)] text-sm sm:text-base group-hover:text-amber-500 transition-colors">
                      {opt.label}
                    </span>
                    <ChevronRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-amber-500 transition-colors shrink-0" />
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{opt.description}</p>

                  <div className="flex flex-wrap items-center gap-2.5 pt-1 text-[11px] font-bold">
                    <span
                      className={
                        opt.trustImpact >= 0
                          ? "text-emerald-700 dark:text-emerald-400 bg-emerald-500/15 border border-emerald-500/25 px-2.5 py-0.5 rounded flex items-center gap-1"
                          : "text-rose-700 dark:text-rose-400 bg-rose-500/15 border border-rose-500/25 px-2.5 py-0.5 rounded flex items-center gap-1"
                      }
                    >
                      <Heart className="w-3 h-3" /> Trust: {opt.trustImpact >= 0 ? `+${opt.trustImpact}` : opt.trustImpact}%
                    </span>
                    {opt.agentFeeEarned && (
                      <span className="text-amber-700 dark:text-amber-300 bg-amber-500/15 border border-amber-500/25 px-2.5 py-0.5 rounded flex items-center gap-1">
                        <DollarSign className="w-3 h-3" /> Agency Fee: +€{opt.agentFeeEarned}k
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4 text-center py-6">
            <div className="w-14 h-14 rounded-full mx-auto flex items-center justify-center bg-emerald-500/20 text-emerald-500 border border-emerald-500/30">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-black text-[var(--text-primary)]">Advice Delivered Successfully</h3>
            <div className="p-4 rounded-xl paper-bg border border-[var(--border-color)] text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed italic max-w-lg mx-auto">
              "{resolvedOutcome.outcomeText}"
            </div>
            <button
              onClick={onClose}
              className="min-h-[44px] px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs sm:text-sm transition-colors shadow-lg"
            >
              Continue Career
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
