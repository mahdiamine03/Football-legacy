import React, { useState } from "react";
import {
  Trophy,
  Award,
  BookOpen,
  Sparkles,
  Flame,
  CheckCircle2,
  Lock,
  ChevronRight,
  Globe,
  TrendingUp,
  Activity,
  Shield,
  Star,
  Users,
} from "lucide-react";
import { QuizProgressionEngine, CategoryMasteryStats, QuizAchievementItem } from "../../engine/QuizProgressionEngine";
import { QuizUserProfile } from "../../types/quiz";

interface KnowledgeMasteryHubProps {
  userProfile: QuizUserProfile;
  onClose?: () => void;
}

export const KnowledgeMasteryHub: React.FC<KnowledgeMasteryHubProps> = ({ userProfile, onClose }) => {
  const [activeTab, setActiveTab] = useState<"ranks" | "categories" | "achievements">("ranks");

  const rankInfo = QuizProgressionEngine.getRankForIQ(userProfile.footballIQ);
  const categories = QuizProgressionEngine.getCategoryMasteries(userProfile);
  const achievements = QuizProgressionEngine.getAchievements(userProfile);

  const totalAnswered = userProfile.totalQuestionsAnswered || userProfile.totalAnswered || 0;
  const totalCorrect = userProfile.totalQuestionsCorrect || userProfile.totalCorrect || 0;
  const accuracyPct = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  return (
    <div className="w-full max-w-full space-y-6 pb-8">
      {/* Header Banner */}
      <div className="paper-bg border border-[var(--border-color)] rounded-xl p-5 sm:p-7 shadow-xs relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-400 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              Football Knowledge Level {rankInfo.tierIndex} of 8
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[var(--text-primary)] tracking-tight">
              {rankInfo.rank}
            </h2>
            <p className="text-[var(--text-secondary)] text-xs sm:text-sm max-w-lg">
              Earn Football IQ across Quiz Gauntlet, Millionaire Mode, and Daily Challenges to master world football history.
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-3 gap-2 sm:gap-4 paper-darker p-3.5 sm:p-4 rounded-xl border border-[var(--border-color)] shrink-0">
            <div className="text-center px-1 sm:px-2">
              <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] block">Total IQ</span>
              <div className="text-lg sm:text-xl font-mono font-black text-amber-700 dark:text-amber-400">
                {userProfile.footballIQ.toLocaleString()}
              </div>
            </div>
            <div className="text-center px-1 sm:px-2 border-x border-[var(--border-color)]">
              <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] block">Accuracy</span>
              <div className="text-lg sm:text-xl font-mono font-black text-emerald-700 dark:text-emerald-400">
                {accuracyPct}%
              </div>
            </div>
            <div className="text-center px-1 sm:px-2">
              <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] block">Badges</span>
              <div className="text-lg sm:text-xl font-mono font-black text-purple-700 dark:text-purple-400">
                {unlockedCount}/{achievements.length}
              </div>
            </div>
          </div>
        </div>

        {/* Level Progress Bar */}
        <div className="mt-6 space-y-2">
          <div className="flex flex-wrap justify-between gap-2 text-xs font-semibold text-[var(--text-muted)]">
            <span>Progress to Next Rank</span>
            <span>{userProfile.footballIQ.toLocaleString()} / {rankInfo.nextAt.toLocaleString()} IQ ({rankInfo.progress}%)</span>
          </div>
          <div className="w-full bg-[var(--bg-primary)] h-2.5 rounded-full overflow-hidden border border-[var(--border-color)]">
            <div
              className="bg-gradient-to-r from-amber-500 to-emerald-400 h-full rounded-full transition-all duration-500"
              style={{ width: `${rankInfo.progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-[var(--border-color)] pb-2 overflow-x-auto scrollbar-none">
        <button
          onClick={() => setActiveTab("ranks")}
          className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer shrink-0 whitespace-nowrap ${
            activeTab === "ranks"
              ? "bg-amber-500 text-slate-950 shadow-md"
              : "text-[var(--text-muted)] hover:text-[var(--text-primary)] paper-darker border border-[var(--border-color)]"
          }`}
        >
          <Trophy className="w-3.5 h-3.5" />
          8 Knowledge Levels
        </button>
        <button
          onClick={() => setActiveTab("categories")}
          className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer shrink-0 whitespace-nowrap ${
            activeTab === "categories"
              ? "bg-amber-500 text-slate-950 shadow-md"
              : "text-[var(--text-muted)] hover:text-[var(--text-primary)] paper-darker border border-[var(--border-color)]"
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          14 Category Masteries
        </button>
        <button
          onClick={() => setActiveTab("achievements")}
          className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer shrink-0 whitespace-nowrap ${
            activeTab === "achievements"
              ? "bg-amber-500 text-slate-950 shadow-md"
              : "text-[var(--text-muted)] hover:text-[var(--text-primary)] paper-darker border border-[var(--border-color)]"
          }`}
        >
          <Award className="w-3.5 h-3.5" />
          Badges & Milestones ({unlockedCount})
        </button>
      </div>

      {/* TAB 1: 8 KNOWLEDGE LEVELS */}
      {activeTab === "ranks" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { level: 1, title: "Casual Viewer", min: 0, max: 499, desc: "Entry level. Familiar with marquee superstars and World Cup highlights." },
            { level: 2, title: "Football Fan", min: 500, max: 1499, desc: "Knows major league champions, domestic rivalries, and modern European finalists." },
            { level: 3, title: "Dedicated Fan", min: 1500, max: 3499, desc: "Tracks transfer windows, continental records, and starting lineups." },
            { level: 4, title: "Football Expert", min: 3500, max: 7499, desc: "Comprehensive command of Golden Boots, runner-ups, and international squads." },
            { level: 5, title: "Analyst", min: 7500, max: 14999, desc: "Deep knowledge of tactical shifts, journeymen, and 1990s vintage tournaments." },
            { level: 6, title: "Historian", min: 15000, max: 27999, desc: "Encyclopedic grasp of pre-1990 European Cups, African AFCON legends, and cult icons." },
            { level: 7, title: "Football Encyclopedia", min: 28000, max: 49999, desc: "A walking football archive. Able to distinguish the most deceptive distractors." },
            { level: 8, title: "Football Legend", min: 50000, max: "50,000+", desc: "The zenith of football wisdom. Unrivaled historical and global comprehension." },
          ].map((item) => {
            const isCurrent = rankInfo.rank === item.title;
            const isUnlocked = userProfile.footballIQ >= item.min;

            return (
              <div
                key={item.level}
                className={`p-5 rounded-xl border transition-all ${
                  isCurrent
                    ? "bg-amber-500/10 border-amber-500/80 shadow-lg shadow-amber-500/10"
                    : isUnlocked
                    ? "paper-bg border-[var(--border-color)]"
                    : "paper-darker border-[var(--border-color)] opacity-60"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${
                        isCurrent
                          ? "bg-amber-500 text-slate-950"
                          : isUnlocked
                          ? "paper-darker border border-[var(--border-color)] text-[var(--text-primary)]"
                          : "paper-darker text-[var(--text-muted)]"
                      }`}
                    >
                      {item.level}
                    </div>
                    <div>
                      <h4 className={`text-sm font-bold ${isCurrent ? "text-amber-700 dark:text-amber-400" : "text-[var(--text-primary)]"}`}>
                        {item.title}
                      </h4>
                      <span className="text-[11px] font-mono text-[var(--text-muted)]">
                        {item.min.toLocaleString()} – {typeof item.max === "number" ? item.max.toLocaleString() : item.max} IQ
                      </span>
                    </div>
                  </div>

                  {isCurrent ? (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-slate-950 uppercase shrink-0">
                      Current
                    </span>
                  ) : isUnlocked ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                  ) : (
                    <Lock className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                  )}
                </div>

                <p className="text-xs text-[var(--text-secondary)] mt-3 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: 14 CATEGORY MASTERIES */}
      {activeTab === "categories" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat) => {
            const tierColors: Record<string, string> = {
              Novice: "text-[var(--text-muted)] border-[var(--border-color)] paper-darker",
              Bronze: "text-amber-800 dark:text-amber-500 border-amber-700/50 bg-amber-500/10",
              Silver: "text-slate-700 dark:text-slate-300 border-slate-400/50 bg-slate-500/15",
              Gold: "text-amber-700 dark:text-amber-400 border-amber-400/50 bg-amber-500/20",
              Platinum: "text-cyan-700 dark:text-cyan-300 border-cyan-400/50 bg-cyan-500/20",
              Diamond: "text-indigo-700 dark:text-indigo-300 border-indigo-400/50 bg-indigo-500/20",
            };

            return (
              <div key={cat.category} className="p-4 paper-bg border border-[var(--border-color)] rounded-xl space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[var(--text-primary)]">{cat.label}</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold border shrink-0 ${tierColors[cat.tier]}`}>
                    {cat.tier}
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-semibold text-[var(--text-muted)]">
                    <span>{cat.correct} / {cat.total} Correct</span>
                    <span>{cat.percentage}%</span>
                  </div>
                  <div className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                      style={{ width: `${cat.percentage}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 3: ACHIEVEMENTS */}
      {activeTab === "achievements" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {achievements.map((ach) => (
            <div
              key={ach.id}
              className={`p-4 rounded-xl border space-y-2 transition ${
                ach.unlocked
                  ? "paper-bg border-amber-500/40 shadow-sm"
                  : "paper-darker border-[var(--border-color)] opacity-60"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className={`text-xs font-bold ${ach.unlocked ? "text-amber-700 dark:text-amber-400" : "text-[var(--text-primary)]"}`}>
                  {ach.title}
                </span>
                {ach.unlocked ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                ) : (
                  <Lock className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                )}
              </div>

              <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
                {ach.description}
              </p>

              <div className="space-y-1 pt-1">
                <div className="flex justify-between text-[10px] font-semibold text-[var(--text-muted)]">
                  <span>Progress</span>
                  <span>{ach.progress} / {ach.maxProgress}</span>
                </div>
                <div className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-amber-500 h-full rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(100, (ach.progress / ach.maxProgress) * 100)}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
