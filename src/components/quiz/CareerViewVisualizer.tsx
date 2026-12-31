import React, { useState } from "react";
import { ClubLogo } from "../ClubLogo";
import { QuestionDossier } from "../../types/quiz";
import {
  MapPin,
  Calendar,
  Sparkles,
  HelpCircle,
  Trophy,
  ArrowRight,
  Shield,
  Layers,
  ChevronRight,
  Eye,
  Check,
  X,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export interface StintData {
  club: string;
  years: string;
  isMissing?: boolean;
}

interface CareerTimelineVisualizerProps {
  mode: "CAREER_PATH" | "MISSING_LINK";
  playerName?: string;
  nation: string;
  position: string;
  stints: StintData[];
  options: string[];
  correctAnswer: string | number; // string for player name, number for missing club index
  missingClubName?: string;
  selectedGuess: string | number | null;
  onGuess: (val: any) => void;
  stepAnswered: boolean;
  dossier?: QuestionDossier;
}

// Nation flag emoji map
const NATION_FLAGS: Record<string, string> = {
  Argentina: "🇦🇷",
  Brazil: "🇧🇷",
  France: "🇫🇷",
  England: "🏴󠁧󠁢󠁥󠁮󠁧󠁿",
  Spain: "🇪🇸",
  Germany: "🇩🇪",
  Italy: "🇮🇹",
  Portugal: "🇵🇹",
  Netherlands: "🇳🇱",
  Belgium: "🇧🇪",
  Croatia: "🇭🇷",
  Uruguay: "🇺🇾",
  Colombia: "🇨🇴",
  Norway: "🇳🇴",
  Poland: "🇵🇱",
  USA: "🇺🇸",
  Japan: "🇯🇵",
  Nigeria: "🇳🇬",
  Senegal: "🇸🇳",
  Morocco: "🇲🇦",
  Egypt: "🇪🇬",
  Algeria: "🇩🇿",
  Ghana: "🇬🇭",
  "Ivory Coast": "🇨🇮",
  Cameroon: "🇨🇲",
  Mexico: "🇲🇽",
  Chile: "🇨🇱",
  Peru: "🇵🇪",
  Sweden: "🇸🇪",
  Denmark: "🇩🇰",
  Austria: "🇦🇹",
  Switzerland: "🇨🇭",
  Serbia: "🇷🇸",
  Ukraine: "🇺🇦",
  Turkey: "🇹🇷",
  Greece: "🇬🇷",
  Scotland: "🏴󠁧󠁢󠁳󠁣󠁴󠁿",
  Wales: "🏴󠁧󠁢󠁷󠁬󠁳󠁿",
  Czechia: "🇨🇿",
  "Czech Republic": "🇨🇿",
  Hungary: "🇭🇺",
  Romania: "🇷🇴",
  Bulgaria: "🇧🇬",
  Slovakia: "🇸🇰",
  Slovenia: "🇸🇮",
  Bosnia: "🇧🇦",
  Ecuador: "🇪🇨",
  Paraguay: "🇵🇾",
  Canada: "🇨🇦",
  Australia: "🇦🇺",
  "South Korea": "🇰🇷",
};

export const CareerTimelineVisualizer: React.FC<CareerTimelineVisualizerProps> = ({
  mode,
  playerName,
  nation,
  position,
  stints,
  options,
  correctAnswer,
  missingClubName,
  selectedGuess,
  onGuess,
  stepAnswered,
}) => {
  const [activeStepIndex, setActiveStepIndex] = useState<number | null>(null);

  const flagEmoji = NATION_FLAGS[nation] || "🌍";

  // Calculate total career span
  const firstYear = stints[0]?.years.split("–")[0] || "";
  const lastYear = stints[stints.length - 1]?.years.split("–")[1] || "";
  const careerSpanText = firstYear && lastYear ? `${firstYear} – ${lastYear}` : "";

  return (
    <div className="space-y-6">
      {/* 1. Header Passport Card */}
      <div className="p-5 sm:p-6 rounded-3xl paper-bg border border-[var(--border-color)] relative overflow-hidden shadow-xl bg-gradient-to-r from-[var(--bg-secondary)] via-transparent to-[var(--bg-secondary)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xl sm:text-2xl" role="img" aria-label={nation}>
                {flagEmoji}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-400 font-mono font-bold text-[10px] uppercase tracking-wider">
                {mode === "CAREER_PATH" ? "Club Odyssey Dossier" : "Milestone Chronicle"}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-700 dark:text-blue-400 font-mono font-bold text-[10px] uppercase tracking-wider">
                {position}
              </span>
              {careerSpanText && (
                <span className="hidden sm:inline-block px-2 py-0.5 rounded-full paper-darker border border-[var(--border-color)] text-[10px] font-mono text-[var(--text-muted)]">
                  {careerSpanText}
                </span>
              )}
            </div>

            <h3 className="text-xl sm:text-2xl font-black font-display text-[var(--text-primary)] flex flex-wrap items-center gap-2">
              {mode === "CAREER_PATH" ? (
                <>
                  <span>Mystery Player Journey</span>
                  <span className="text-xs font-mono font-normal text-[var(--text-muted)]">
                    ({stints.length} Official Stints)
                  </span>
                </>
              ) : (
                <>
                  <span className="text-amber-700 dark:text-amber-400">{playerName}</span>
                  <span className="text-xs font-mono font-normal text-[var(--text-muted)]">
                    • Missing Link
                  </span>
                </>
              )}
            </h3>

            <p className="text-xs text-[var(--text-secondary)]">
              {mode === "CAREER_PATH"
                ? "Examine the sequential club milestones, eras, and transitions below to deduce the mystery footballer."
                : `Navigate ${playerName}'s career progression and identify which club fits into the missing milestone slot.`}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
            <div className="px-3 py-1.5 rounded-2xl paper-darker border border-[var(--border-color)] text-right">
              <span className="text-[9px] font-mono uppercase tracking-wider text-[var(--text-muted)] block">
                Total Stints
              </span>
              <span className="text-sm font-black font-mono text-amber-700 dark:text-amber-400">
                {stints.length} Clubs
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Interactive Career Metro Line / Timeline */}
      <div className="p-4 sm:p-7 rounded-3xl paper-bg border border-[var(--border-color)] space-y-5 shadow-xl relative">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Chronological Career Track
            </span>
          </div>

          <span className="text-[11px] font-mono text-[var(--text-muted)] hidden sm:inline">
            Scroll or tap any milestone to inspect
          </span>
        </div>

        {/* Horizontal Timeline Scroll Track */}
        <div className="overflow-x-auto pb-4 pt-2 -mx-2 px-2 scrollbar-none">
          <div className="inline-flex items-center gap-2 sm:gap-3 min-w-full">
            {stints.map((stint, idx) => {
              const isFirst = idx === 0;
              const isLast = idx === stints.length - 1;
              const isMissing = !!stint.isMissing;
              const isSelectedNode = activeStepIndex === idx;

              const clubTitle =
                isMissing && !stepAnswered
                  ? "??? (Missing)"
                  : isMissing && stepAnswered
                  ? missingClubName || stint.club
                  : stint.club;

              return (
                <React.Fragment key={idx}>
                  <div
                    onClick={() => setActiveStepIndex(isSelectedNode ? null : idx)}
                    className={`relative p-3.5 sm:p-4 rounded-2xl border transition-all cursor-pointer select-none flex flex-col items-center text-center w-36 sm:w-44 shrink-0 group ${
                      isMissing
                        ? stepAnswered
                          ? "bg-amber-500/20 border-amber-500 text-amber-800 dark:text-amber-300 shadow-lg shadow-amber-500/10"
                          : "bg-amber-500/10 border-2 border-dashed border-amber-500 text-amber-800 dark:text-amber-300 animate-pulse hover:border-amber-400"
                        : isSelectedNode
                        ? "paper-darker border-amber-500 shadow-md ring-2 ring-amber-500/30"
                        : "paper-darker border-[var(--border-color)] hover:border-amber-500/50 hover:scale-[1.02]"
                    }`}
                  >
                    <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full paper-bg border border-[var(--border-color)] text-[9px] font-mono font-bold text-[var(--text-muted)] shadow-sm whitespace-nowrap">
                      {isFirst ? "Debut" : isLast ? "Current / Final" : `Stage ${idx + 1}`}
                    </div>

                    <div className="w-12 h-12 sm:w-14 sm:h-14 my-2 flex items-center justify-center rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-color)]/60 shadow-inner group-hover:scale-105 transition-transform overflow-hidden p-1.5">
                      {isMissing && !stepAnswered ? (
                        <div className="text-2xl font-black font-display text-amber-600 dark:text-amber-400">?</div>
                      ) : (
                        <ClubLogo
                          clubName={isMissing && stepAnswered ? missingClubName || stint.club : stint.club}
                          className="w-full h-full object-contain drop-shadow"
                        />
                      )}
                    </div>

                    <div className="w-full">
                      <span
                        className={`text-xs font-black line-clamp-1 block ${
                          isMissing
                            ? "text-amber-700 dark:text-amber-400 font-display text-sm tracking-wide"
                            : "text-[var(--text-primary)] group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors"
                        }`}
                        title={clubTitle}
                      >
                        {clubTitle}
                      </span>
                      <span className="text-[10px] font-mono font-bold text-amber-700 dark:text-amber-400 block mt-0.5">
                        {stint.years}
                      </span>
                    </div>

                    {isMissing && (
                      <span className="mt-2 px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-800 dark:text-amber-300 text-[9px] font-mono font-black uppercase tracking-wider">
                        Target Slot
                      </span>
                    )}
                  </div>

                  {!isLast && (
                    <div className="flex flex-col items-center justify-center shrink-0 text-[var(--text-muted)] px-1">
                      <div className="w-4 sm:w-6 h-[2px] bg-gradient-to-r from-amber-500/30 to-amber-500/70" />
                      <span className="text-[11px] text-amber-600 dark:text-amber-400 font-bold -mt-1.5">➔</span>
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Milestone Detail Inspector */}
        {activeStepIndex !== null && stints[activeStepIndex] && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-3.5 rounded-2xl paper-darker border border-amber-500/30 flex items-center justify-between text-xs gap-3"
          >
            <div className="flex items-center gap-3">
              <span className="p-2 rounded-xl bg-amber-500/10 text-amber-700 dark:text-amber-400 font-mono font-bold text-xs">
                #{activeStepIndex + 1}
              </span>
              <div>
                <span className="font-bold text-[var(--text-primary)]">
                  {stints[activeStepIndex].isMissing && !stepAnswered
                    ? "Unknown Club (Select from options below)"
                    : stints[activeStepIndex].isMissing && stepAnswered
                    ? missingClubName
                    : stints[activeStepIndex].club}
                </span>
                <span className="text-[11px] text-amber-700 dark:text-amber-400 font-mono block">
                  Active Period: {stints[activeStepIndex].years}
                </span>
              </div>
            </div>
            <button
              onClick={() => setActiveStepIndex(null)}
              className="min-h-[44px] px-3 text-[11px] font-mono text-[var(--text-muted)] hover:text-amber-600 dark:hover:text-amber-400 underline shrink-0"
            >
              Close
            </button>
          </motion.div>
        )}
      </div>

      {/* 3. High-Contrast Options Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            {mode === "CAREER_PATH" ? "Select the matching footballer:" : "Select the missing club:"}
          </span>
          {stepAnswered && (
            <span className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400">
              Analysis Completed
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {options.map((opt, idx) => {
            const isSelected =
              mode === "CAREER_PATH" ? selectedGuess === opt : selectedGuess === idx;
            const isCorrect =
              mode === "CAREER_PATH" ? opt === correctAnswer : idx === correctAnswer;

            return (
              <button
                key={idx}
                disabled={stepAnswered}
                onClick={() => onGuess(mode === "CAREER_PATH" ? opt : idx)}
                className={`min-h-[54px] p-4 sm:p-5 rounded-2xl border text-left font-bold text-sm sm:text-base transition-all flex items-center justify-between gap-3 group relative overflow-hidden ${
                  stepAnswered
                    ? isCorrect
                      ? "bg-emerald-500/20 border-emerald-500 text-emerald-800 dark:text-emerald-300 ring-2 ring-emerald-500/30"
                      : isSelected
                      ? "bg-rose-500/20 border-rose-500 text-rose-800 dark:text-rose-300"
                      : "opacity-40 paper-bg border-[var(--border-color)]"
                    : "paper-bg border-[var(--border-color)] hover:border-amber-500/60 hover:paper-darker hover:scale-[1.01] shadow-sm active:scale-[0.99]"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-7 h-7 rounded-xl flex items-center justify-center font-mono text-xs font-black shrink-0 transition-colors ${
                      stepAnswered
                        ? isCorrect
                          ? "bg-emerald-500 text-slate-950"
                          : isSelected
                          ? "bg-rose-500 text-white"
                          : "paper-darker text-[var(--text-muted)]"
                        : "paper-darker text-[var(--text-muted)] group-hover:bg-amber-500 group-hover:text-slate-950"
                    }`}
                  >
                    {String.fromCharCode(65 + idx)}
                  </span>

                  {mode === "MISSING_LINK" && (
                    <div className="w-8 h-8 rounded-lg bg-[var(--bg-primary)] border border-[var(--border-color)] p-1 shrink-0 flex items-center justify-center">
                      <ClubLogo clubName={opt} className="w-full h-full object-contain" />
                    </div>
                  )}

                  <span className="truncate group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                    {opt}
                  </span>
                </div>

                {stepAnswered && isCorrect && (
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-xs font-mono font-bold shrink-0">
                    <Check className="w-4 h-4 stroke-[3]" />
                    <span className="hidden sm:inline">Correct</span>
                  </div>
                )}
                {stepAnswered && isSelected && !isCorrect && (
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-rose-500/20 text-rose-700 dark:text-rose-400 text-xs font-mono font-bold shrink-0">
                    <X className="w-4 h-4 stroke-[3]" />
                    <span className="hidden sm:inline">Incorrect</span>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
export default CareerTimelineVisualizer;
