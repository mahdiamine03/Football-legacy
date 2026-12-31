import React from "react";
import { QuestionDossier } from "../../types/quiz";
import { Award, BookOpen, Clock, Globe, Shield, Sparkles, CheckCircle2, X } from "lucide-react";
import { motion } from "motion/react";

interface Props {
  dossier: QuestionDossier;
  isCorrect: boolean;
  onClose: () => void;
  onNext?: () => void;
  nextButtonLabel?: string;
}

export function PostQuestionDossier({
  dossier,
  isCorrect,
  onClose,
  onNext,
  nextButtonLabel = "Next Question",
}: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: 10 }}
      className="p-5 sm:p-6 rounded-2xl paper-bg border-2 border-amber-500/40 shadow-2xl space-y-4 max-w-2xl mx-auto"
    >
      {/* Top Banner Status */}
      <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-3">
        <div className="flex items-center gap-2.5">
          <span
            className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-sm shrink-0 ${
              isCorrect
                ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20"
                : "bg-rose-500 text-white shadow-md shadow-rose-500/20"
            }`}
          >
            {isCorrect ? "✓" : "✕"}
          </span>
          <div>
            <span
              className={`text-xs font-black uppercase tracking-wider block ${
                isCorrect ? "text-emerald-500" : "text-rose-500"
              }`}
            >
              {isCorrect ? "Correct Historical Answer!" : "Incorrect Answer"}
            </span>
            <h4 className="text-sm sm:text-base font-extrabold text-[var(--text-primary)] leading-snug">
              {dossier.title}
            </h4>
          </div>
        </div>

        <button
          onClick={onClose}
          aria-label="Close dossier"
          className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl paper-darker border border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Main Historical Insights Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        {/* Core Facts */}
        <div className="p-3.5 rounded-xl paper-darker border border-[var(--border-color)] space-y-2">
          <span className="font-extrabold text-amber-700 dark:text-amber-400 flex items-center gap-1.5 uppercase tracking-wider text-[10px]">
            <BookOpen className="w-3.5 h-3.5" /> Historical Facts & Context
          </span>
          <ul className="space-y-1.5 text-[var(--text-secondary)]">
            {dossier.facts.map((fact, idx) => (
              <li key={idx} className="flex items-start gap-1.5 leading-relaxed">
                <span className="text-amber-700 dark:text-amber-400 font-bold">•</span>
                <span>{fact}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Timeline / Clubs if available */}
        {dossier.careerTimeline && dossier.careerTimeline.length > 0 ? (
          <div className="p-3.5 rounded-xl paper-darker border border-[var(--border-color)] space-y-2">
            <span className="font-extrabold text-indigo-700 dark:text-indigo-400 flex items-center gap-1.5 uppercase tracking-wider text-[10px]">
              <Clock className="w-3.5 h-3.5" /> Career Milestones
            </span>
            <div className="space-y-1.5">
              {dossier.careerTimeline.map((item, idx) => (
                <div key={idx} className="flex items-start gap-2 text-[11px]">
                  <span className="px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-800 dark:text-indigo-300 font-mono font-bold text-[9px] shrink-0">
                    {item.year}
                  </span>
                  <span className="text-[var(--text-secondary)] leading-snug">{item.text}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="p-3.5 rounded-xl paper-darker border border-[var(--border-color)] space-y-2">
            <span className="font-extrabold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5 uppercase tracking-wider text-[10px]">
              <Award className="w-3.5 h-3.5" /> Major Honours
            </span>
            <p className="text-[var(--text-secondary)] leading-relaxed text-[11px]">
              {dossier.achievements && dossier.achievements.length > 0
                ? dossier.achievements.join(" • ")
                : "Celebrated across world football records and continental competition archives."}
            </p>
          </div>
        )}
      </div>

      {/* Legacy Impact Footnote */}
      {dossier.legacyImpact && (
        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-[var(--text-secondary)] flex items-start gap-2 leading-relaxed">
          <Sparkles className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-amber-700 dark:text-amber-400 block uppercase text-[9px] tracking-wider mb-0.5">
              Football Legacy Impact
            </span>
            {dossier.legacyImpact}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex items-center justify-end gap-3 pt-2">
        {onNext && (
          <button
            onClick={onNext}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-amber-500/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
          >
            <span>{nextButtonLabel}</span>
            <span>➔</span>
          </button>
        )}
      </div>
    </motion.div>
  );
}
