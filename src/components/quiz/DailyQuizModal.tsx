import React, { useState, useEffect } from "react";
import { QuizQuestion, QuizUserProfile } from "../../types/quiz";
import { QuizEngine, calculateFootballIQRank, saveQuizProfile } from "../../engine/QuizEngine";
import { PostQuestionDossier } from "./PostQuestionDossier";
import { Calendar, Trophy, Award, CheckCircle2, X, Sparkles, Clock, AlertCircle } from "lucide-react";
import { motion } from "motion/react";

interface Props {
  userProfile: QuizUserProfile;
  onUpdateProfile: (updated: QuizUserProfile) => void;
  onClose: () => void;
}

export function DailyQuizModal({ userProfile, onUpdateProfile, onClose }: Props) {
  const todayStr = new Date().toISOString().split("T")[0];
  const completedDates = userProfile.dailyCompletedDates ?? [];
  const isAlreadyCompleted = completedDates.includes(todayStr);

  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [lastEarnedIQ, setLastEarnedIQ] = useState<number | null>(null);
  const [isCompleted, setIsCompleted] = useState(isAlreadyCompleted);

  useEffect(() => {
    const dailyQuestions = QuizEngine.generateDailyQuiz(todayStr);
    setQuestions(dailyQuestions);
  }, [todayStr]);

  const currentQ = questions[currentIndex];

  const handleSelectOption = (idx: number) => {
    if (selectedOption !== null || !currentQ) return;
    setSelectedOption(idx);
    setShowResult(true);

    const isCorrect = idx === currentQ.correctIndex;
    if (isCorrect) {
      setScore((prev) => prev + 100);
    }
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setShowResult(false);
    } else {
      // Completed Daily
      setIsCompleted(true);
      const updated: QuizUserProfile = {
        ...userProfile,
        dailyCompletedDates: [...(userProfile.dailyCompletedDates ?? [])],
      };
      if (!updated.dailyCompletedDates!.includes(todayStr)) {
        updated.dailyCompletedDates!.push(todayStr);
      }
      // Calibrated daily IQ reward
      const correctAnswers = Math.round(score / 100);
      const isPerfect = correctAnswers === questions.length && questions.length > 0;
      const dailyEarnedIQ = correctAnswers * 10 + 20 + (isPerfect ? 15 : 0);
      setLastEarnedIQ(dailyEarnedIQ);

      updated.footballIQ += dailyEarnedIQ;
      updated.totalAnswered = (updated.totalAnswered || 0) + questions.length;
      updated.totalQuestionsAnswered = updated.totalAnswered;
      updated.totalCorrect = (updated.totalCorrect || 0) + correctAnswers;
      updated.totalQuestionsCorrect = updated.totalCorrect;
      updated.rank = calculateFootballIQRank(updated.footballIQ);
      onUpdateProfile(updated);
      saveQuizProfile(updated);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (isCompleted || !currentQ) return;
      if (!showResult) {
        const keyMap: Record<string, number> = { "1": 0, "2": 1, "3": 2, "4": 3, a: 0, b: 1, c: 2, d: 3 };
        const mapped = keyMap[e.key.toLowerCase()];
        if (mapped !== undefined && mapped < currentQ.options.length) {
          e.preventDefault();
          handleSelectOption(mapped);
        }
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isCompleted, currentQ, showResult, onClose]);

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        className="w-full max-w-2xl paper-bg border-2 border-amber-500/40 rounded-t-3xl sm:rounded-3xl p-5 sm:p-8 pb-safe space-y-5 shadow-2xl relative max-h-[92dvh] overflow-y-auto"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-4 gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-400">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-amber-700 dark:text-amber-400 block">
                Daily Football Legacy Challenge
              </span>
              <h3 className="text-base sm:text-lg font-black text-[var(--text-primary)]">
                {new Date().toLocaleDateString(undefined, {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close Daily Challenge"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl paper-darker border border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Completed State */}
        {isCompleted ? (
          <div className="text-center space-y-4 py-6">
            <Trophy className="w-14 h-14 text-amber-500 mx-auto animate-bounce" />
            <h4 className="text-xl font-black text-[var(--text-primary)]">
              Daily Challenge Completed!
            </h4>
            <p className="text-xs text-[var(--text-secondary)] max-w-md mx-auto">
              {lastEarnedIQ !== null
                ? `You earned +${lastEarnedIQ} Football IQ (${Math.round(score / 100)}/${questions.length} correct). Come back tomorrow for a brand new set of 10 curated historical questions!`
                : "You have already completed today's Daily Challenge. Come back tomorrow for a brand new set of 10 curated historical questions!"}
            </p>
            <div className="p-4 rounded-2xl paper-darker border border-amber-500/30 max-w-xs mx-auto">
              <span className="text-xs text-[var(--text-muted)] block">Total Daily Days Mastered</span>
              <span className="text-2xl font-black font-mono text-amber-700 dark:text-amber-400">
                {(userProfile.dailyCompletedDates ?? []).length} Days
              </span>
            </div>
            <button
              onClick={onClose}
              className="min-h-[44px] px-6 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-black text-xs uppercase tracking-wider hover:scale-105 transition-transform"
            >
              Return to Quiz Hub
            </button>
          </div>
        ) : (
          /* Active Question */
          currentQ && (
            <div className="space-y-5">
              <div className="flex items-center justify-between text-xs font-bold text-[var(--text-muted)]">
                <span className="font-mono tabular-nums">Question {currentIndex + 1} of {questions.length}</span>
                <span className="font-mono tabular-nums text-amber-700 dark:text-amber-400">Score: {score} pts</span>
              </div>

              {/* Question Text */}
              <div className="p-5 sm:p-6 rounded-2xl paper-darker border border-[var(--border-color)] text-center space-y-2">
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-400 font-mono text-[10px] uppercase font-bold">
                  {currentQ.category.toUpperCase()} • {currentQ.era.toUpperCase()}
                </span>
                <h4 className="text-base sm:text-lg font-black text-[var(--text-primary)]">
                  "{currentQ.question}"
                </h4>
              </div>

              {/* Options */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentQ.options.map((option, idx) => {
                  let style = "paper-bg border-[var(--border-color)] hover:border-amber-500/40 text-[var(--text-primary)]";
                  if (showResult) {
                    if (idx === currentQ.correctIndex) {
                      style = "bg-emerald-500/20 border-emerald-500 text-emerald-700 dark:text-emerald-300";
                    } else if (selectedOption === idx) {
                      style = "bg-rose-500/20 border-rose-500 text-rose-700 dark:text-rose-300";
                    }
                  }

                  return (
                    <button
                      key={idx}
                      disabled={showResult}
                      onClick={() => handleSelectOption(idx)}
                      className={`min-h-[48px] p-4 rounded-2xl border-2 font-bold text-xs sm:text-sm text-left transition-all flex items-center gap-3 ${style}`}
                    >
                      <span className="w-6 h-6 rounded-lg paper-darker border border-[var(--border-color)] flex items-center justify-center text-[11px] font-mono font-bold text-[var(--text-muted)] shrink-0">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="flex-1">{option}</span>
                    </button>
                  );
                })}
              </div>

              {/* Explanation & Next */}
              {showResult && (
                <div className="p-4 rounded-2xl paper-darker border border-amber-500/30 space-y-3">
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    {currentQ.explanation}
                  </p>
                  <button
                    onClick={handleNext}
                    className="min-h-[44px] w-full py-2.5 rounded-xl bg-amber-500 text-slate-950 font-black text-xs uppercase tracking-wider hover:scale-[1.01] transition-transform"
                  >
                    {currentIndex < questions.length - 1 ? "Next Question" : "Complete Daily Challenge"}
                  </button>
                </div>
              )}
            </div>
          )
        )}
      </motion.div>
    </div>
  );
}
