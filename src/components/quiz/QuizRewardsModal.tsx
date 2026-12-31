import React, { useState } from "react";
import { QuizUserProfile } from "../../types/quiz";
import { FOOTBALL_IQ_RANKS_CONFIG, getRankProgress } from "../../engine/QuizEngine";
import { Trophy, Award, BookOpen, Sparkles, X, Star, Shield, Zap, ChevronRight, Lock } from "lucide-react";
import { motion } from "motion/react";

interface Props {
  userProfile: QuizUserProfile;
  onClose: () => void;
}

export const BADGES_DATA: { id: string; name: string; desc: string; icon: string }[] = [
  { id: "rookie_historian", name: "Rookie Historian", desc: "Completed your first Football Legacy quiz.", icon: "📜" },
  { id: "millionaire_winner", name: "Millionaire Victor", desc: "Won the €1,000,000 Grand Prize ladder.", icon: "💰" },
  { id: "streak_master", name: "Streak Master", desc: "Achieved a 15+ question streak in Higher/Lower.", icon: "🔥" },
  { id: "calcio_scholar", name: "Calcio Scholar", desc: "Mastered 90s & 2000s Italian football history.", icon: "🇮🇹" },
  { id: "ucl_encyclopedia", name: "UCL Encyclopedia", desc: "Answered 25+ Champions League questions correctly.", icon: "⭐" },
  { id: "transfer_guru", name: "Transfer Guru", desc: "Solved 15+ world-record transfer milestones.", icon: "💼" },
];

export function QuizRewardsModal({ userProfile, onClose }: Props) {
  const [activeTab, setActiveTab] = useState<"LADDER" | "CATEGORIES" | "BADGES">("LADDER");
  const rankInfo = getRankProgress(userProfile.footballIQ);
  const totalAnswered = userProfile.totalAnswered ?? userProfile.totalQuestionsAnswered ?? 0;
  const totalCorrect = userProfile.totalCorrect ?? userProfile.totalQuestionsCorrect ?? 0;
  const bestStreak = userProfile.bestStreak ?? userProfile.highestStreak ?? 0;
  const unlockedBadges = userProfile.unlockedBadges ?? [];
  const categoriesMastered = userProfile.categoriesMastered ?? {};

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        className="w-full max-w-3xl paper-bg border-2 border-amber-500/40 rounded-t-3xl sm:rounded-3xl p-5 sm:p-8 pb-safe space-y-5 shadow-2xl relative max-h-[92dvh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-4 gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-400">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-amber-700 dark:text-amber-400 block">
                Hall of Knowledge & Archives
              </span>
              <h3 className="text-lg sm:text-xl font-black text-[var(--text-primary)]">
                Football IQ & Prestige Ladder
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close Rewards Modal"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl paper-darker border border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Profile Stats Hero Card */}
        <div className="p-5 sm:p-6 rounded-3xl paper-darker border border-amber-500/30 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            <div>
              <span className="text-[10px] uppercase font-mono text-[var(--text-muted)] block">Football IQ</span>
              <span className="text-2xl sm:text-3xl font-black font-mono text-amber-700 dark:text-amber-400">
                {userProfile.footballIQ.toLocaleString()}
              </span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-mono text-[var(--text-muted)] block">Current Rank</span>
              <span className="text-sm sm:text-base font-black text-[var(--text-primary)] block mt-1">
                {userProfile.rank}
              </span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-mono text-[var(--text-muted)] block">Total Accuracy</span>
              <span className="text-2xl sm:text-3xl font-black font-mono text-emerald-700 dark:text-emerald-400">
                {totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0}%
              </span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-mono text-[var(--text-muted)] block">Best Streak</span>
              <span className="text-2xl sm:text-3xl font-black font-mono text-rose-700 dark:text-rose-400">
                {bestStreak}
              </span>
            </div>
          </div>

          {/* Progress to next rank */}
          <div className="pt-3 border-t border-[var(--border-color)] space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-mono text-[var(--text-muted)] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span>Next Milestone:</span>
                <span className="font-bold text-[var(--text-primary)]">
                  {rankInfo.nextTier ? rankInfo.nextTier.rank : "Max Prestige Reached"}
                </span>
              </span>
              <span className="font-mono text-amber-700 dark:text-amber-400 font-bold">
                {rankInfo.nextTier
                  ? `${rankInfo.pointsToNext.toLocaleString()} IQ needed (${rankInfo.progressPercent}%)`
                  : "Immortal Legend"}
              </span>
            </div>

            <div className="w-full h-3 rounded-full bg-[var(--bg-primary)] border border-[var(--border-color)] overflow-hidden p-0.5">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${rankInfo.progressPercent}%` }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="h-full rounded-full bg-gradient-to-r from-amber-500 to-yellow-400 shadow-sm"
              />
            </div>
          </div>
        </div>

        {/* Modal Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-[var(--border-color)] pb-2 overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab("LADDER")}
            className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-colors flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
              activeTab === "LADDER"
                ? "bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/40"
                : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Trophy className="w-3.5 h-3.5" />
            <span>Prestige Ladder ({FOOTBALL_IQ_RANKS_CONFIG.length} Tiers)</span>
          </button>

          <button
            onClick={() => setActiveTab("CATEGORIES")}
            className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-colors flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
              activeTab === "CATEGORIES"
                ? "bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/40"
                : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Category Mastery</span>
          </button>

          <button
            onClick={() => setActiveTab("BADGES")}
            className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-colors flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
              activeTab === "BADGES"
                ? "bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/40"
                : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            <span>Badges ({unlockedBadges.length})</span>
          </button>
        </div>

        {/* TAB 1: PRESTIGE LADDER */}
        {activeTab === "LADDER" && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
              <span>Climb tiers by passing challenges, Gauntlet, and Millionaire ladders</span>
              <span className="font-mono font-bold text-amber-700 dark:text-amber-400">
                {FOOTBALL_IQ_RANKS_CONFIG.length} Total Tiers
              </span>
            </div>

            <div className="space-y-2">
              {FOOTBALL_IQ_RANKS_CONFIG.map((tier) => {
                const isCurrent = userProfile.rank === tier.rank;
                const isUnlocked = userProfile.footballIQ >= tier.minIQ;

                return (
                  <div
                    key={tier.rank}
                    className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      isCurrent
                        ? "paper-bg border-2 border-amber-500 bg-amber-500/10 shadow-lg"
                        : isUnlocked
                        ? "paper-darker border-emerald-500/30 opacity-90"
                        : "paper-darker border-transparent opacity-45"
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <span className="text-2xl">{tier.icon}</span>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-black text-[var(--text-primary)]">
                            {tier.title}
                          </span>
                          {isCurrent && (
                            <span className="px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 text-[9px] font-black uppercase tracking-wider font-mono">
                              Current Rank
                            </span>
                          )}
                          {!isCurrent && isUnlocked && (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-[9px] font-bold uppercase font-mono">
                              Achieved
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[var(--text-muted)] leading-snug mt-0.5">
                          {tier.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                      <div className="text-left sm:text-right">
                        <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] block">
                          Requirement
                        </span>
                        <span className="text-xs font-black font-mono text-amber-700 dark:text-amber-400">
                          {tier.minIQ.toLocaleString()}
                          {tier.maxIQ !== Infinity ? ` – ${tier.maxIQ.toLocaleString()}` : "+"} IQ
                        </span>
                      </div>
                      {!isUnlocked && <Lock className="w-4 h-4 text-[var(--text-muted)]" />}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: CATEGORY MASTERY MATRIX */}
        {activeTab === "CATEGORIES" && (
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-widest text-[var(--text-muted)] flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span>Category Knowledge Matrix</span>
            </h4>

            <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-3 gap-2.5">
              {Object.entries(categoriesMastered).map(([cat, count]) => (
                <div
                  key={cat}
                  className="p-3.5 rounded-2xl paper-darker border border-[var(--border-color)] flex items-center justify-between gap-2 text-xs"
                >
                  <span className="capitalize font-bold text-[var(--text-secondary)] truncate">
                    {cat.replace(/_/g, " ")}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-400 font-mono font-bold text-[11px] shrink-0">
                    {count} Solved
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: BADGES VAULT */}
        {activeTab === "BADGES" && (
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-widest text-[var(--text-muted)] flex items-center gap-1.5">
              <Award className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span>Achievements & Badges</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {BADGES_DATA.map((badge) => {
                const isUnlocked = unlockedBadges.includes(badge.id);
                return (
                  <div
                    key={badge.id}
                    className={`p-4 rounded-2xl border flex items-start gap-3 transition-all ${
                      isUnlocked
                        ? "paper-darker border-amber-500/40 shadow-sm"
                        : "paper-darker opacity-40 border-transparent"
                    }`}
                  >
                    <span className="text-2xl">{badge.icon}</span>
                    <div>
                      <span className="font-extrabold text-sm text-[var(--text-primary)] block">
                        {badge.name}
                      </span>
                      <p className="text-xs text-[var(--text-muted)] leading-snug">{badge.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
