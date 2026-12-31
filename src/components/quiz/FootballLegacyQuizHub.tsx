import React, { useState, useEffect } from "react";
import { QuizUserProfile } from "../../types/quiz";
import { loadQuizProfile, saveQuizProfile, getRankProgress } from "../../engine/QuizEngine";
import { MillionaireMode } from "./MillionaireMode";
import { ChallengesHub } from "./ChallengesHub";
import { QuizGauntletMode } from "./QuizGauntletMode";
import { KnowledgeMasteryHub } from "./KnowledgeMasteryHub";
import { DailyQuizModal } from "./DailyQuizModal";
import { QuizRewardsModal } from "./QuizRewardsModal";
import { QuizHowToPlayModal } from "./QuizHowToPlayModal";
import { scrollAppTo } from "../../utils/scroll";
import {
  Trophy,
  Award,
  Play,
  Calendar,
  Flame,
  ArrowLeft,
  Compass,
  DollarSign,
  BookOpen,
  Zap,
  Shield,
  HelpCircle,
  Brain,
  Layers,
  CheckCircle2,
  ChevronRight,
} from "lucide-react";
import { motion } from "motion/react";
import { SemanticIcon } from "../SemanticIcon";
import { useTutorial } from "../tutorials/TutorialContext";
import { SpotlightTourOverlay } from "../tutorials/SpotlightTourOverlay";
import {
  buildQuizSteps,
  getQuizSubModeTourConfig,
  TOUR_INTROS,
} from "../tutorials/tutorialScripts";

interface Props {
  onBackToMainMenu: () => void;
}

export function FootballLegacyQuizHub({ onBackToMainMenu }: Props) {
  const [activeTab, setActiveTab] = useState<"HUB" | "MILLIONAIRE" | "CHALLENGES" | "GAUNTLET" | "MASTERY">("HUB");
  const [userProfile, setUserProfile] = useState<QuizUserProfile>(loadQuizProfile());
  const [showDailyModal, setShowDailyModal] = useState(false);
  const [showRewardsModal, setShowRewardsModal] = useState(false);
  const [showHowToPlayModal, setShowHowToPlayModal] = useState(false);

  const { triggerFirstTimeTour, openTour, activeTour } = useTutorial();
  const quizTourSteps = React.useMemo(() => buildQuizSteps(), []);
  const subModeTourConfig = React.useMemo(
    () => getQuizSubModeTourConfig(activeTab),
    [activeTab],
  );

  useEffect(() => {
    const loaded = loadQuizProfile();
    setUserProfile(loaded);
  }, []);

  useEffect(() => {
    if (activeTab === "HUB") {
      const timer = setTimeout(() => triggerFirstTimeTour("quiz"), 300);
      return () => clearTimeout(timer);
    }
    if (!activeTour) {
      const cfg = getQuizSubModeTourConfig(activeTab);
      if (cfg) {
        const timer = setTimeout(() => triggerFirstTimeTour(cfg.id), 280);
        return () => clearTimeout(timer);
      }
    }
  }, [activeTab, activeTour, triggerFirstTimeTour]);

  // Scroll stabilization on tab changes
  useEffect(() => {
    scrollAppTo({ top: 0, behavior: "instant" });
  }, [activeTab]);

  const handleUpdateProfile = (updated: QuizUserProfile) => {
    setUserProfile(updated);
    saveQuizProfile(updated);
  };

  // Sub-modes render
  if (activeTab === "GAUNTLET") {
    return (
      <div data-tour="quiz-submode-body" className="w-full max-w-full min-h-[calc(100dvh-4.5rem)] text-[var(--text-primary)] py-2 sm:py-4">
        <QuizGauntletMode
          onBackToHub={() => {
            setUserProfile(loadQuizProfile());
            setActiveTab("HUB");
          }}
          onProfileUpdated={() => setUserProfile(loadQuizProfile())}
        />
        {subModeTourConfig && (
          <SpotlightTourOverlay
            key={subModeTourConfig.id}
            tourId={subModeTourConfig.id}
            tourTitle={subModeTourConfig.title}
            steps={subModeTourConfig.steps}
          />
        )}
      </div>
    );
  }

  if (activeTab === "MASTERY") {
    return (
      <div data-tour="quiz-submode-body" className="w-full max-w-full min-h-[calc(100dvh-4.5rem)] text-[var(--text-primary)] py-2 sm:py-4">
        <div className="mb-5 flex items-center justify-between gap-2">
          <button
            onClick={() => setActiveTab("HUB")}
            className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-lg paper-bg border border-[var(--border-color)] text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer shadow-xs"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Quiz Hub</span>
          </button>
          {subModeTourConfig && (
            <button
              type="button"
              onClick={() => openTour(subModeTourConfig.id)}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg paper-bg border border-[var(--border-color)] hover:border-[var(--theme-accent)] text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5 text-[var(--theme-accent)]" />
              <span>Guide</span>
            </button>
          )}
        </div>
        <KnowledgeMasteryHub
          userProfile={userProfile}
          onClose={() => setActiveTab("HUB")}
        />
        {subModeTourConfig && (
          <SpotlightTourOverlay
            key={subModeTourConfig.id}
            tourId={subModeTourConfig.id}
            tourTitle={subModeTourConfig.title}
            steps={subModeTourConfig.steps}
          />
        )}
      </div>
    );
  }

  if (activeTab === "MILLIONAIRE") {
    return (
      <div data-tour="quiz-submode-body" className="w-full max-w-full min-h-[calc(100dvh-4.5rem)] text-[var(--text-primary)] py-2 sm:py-4">
        <MillionaireMode
          userProfile={userProfile}
          onUpdateProfile={handleUpdateProfile}
          onBackToHub={() => setActiveTab("HUB")}
        />
        {subModeTourConfig && (
          <SpotlightTourOverlay
            key={subModeTourConfig.id}
            tourId={subModeTourConfig.id}
            tourTitle={subModeTourConfig.title}
            steps={subModeTourConfig.steps}
          />
        )}
      </div>
    );
  }

  if (activeTab === "CHALLENGES") {
    return (
      <div data-tour="quiz-submode-body" className="w-full max-w-full min-h-[calc(100dvh-4.5rem)] text-[var(--text-primary)] py-2 sm:py-4">
        <ChallengesHub
          userProfile={userProfile}
          onUpdateProfile={handleUpdateProfile}
          onBackToHub={() => setActiveTab("HUB")}
        />
        {subModeTourConfig && (
          <SpotlightTourOverlay
            key={subModeTourConfig.id}
            tourId={subModeTourConfig.id}
            tourTitle={subModeTourConfig.title}
            steps={subModeTourConfig.steps}
          />
        )}
      </div>
    );
  }

  return (
    <div className="w-full max-w-full min-h-[calc(100dvh-4.5rem)] text-[var(--text-primary)] py-2 sm:py-4 space-y-6">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-color)] pb-4">
        <button
          onClick={onBackToMainMenu}
          className="min-h-[42px] flex items-center gap-2 px-3.5 py-2 rounded-lg paper-bg border border-[var(--border-color)] text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:paper-darker transition-colors cursor-pointer shadow-xs"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          <span>Main Menu</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => openTour("quiz")}
            className="min-h-[44px] px-3.5 py-2 rounded-xl paper-bg border border-[var(--border-color)] text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--theme-accent)] transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer whitespace-nowrap"
          >
            <Compass className="w-4 h-4 text-[var(--theme-accent)] shrink-0" />
            <span>Replay Tour</span>
          </button>

          <button
            type="button"
            onClick={() => setShowHowToPlayModal(true)}
            className="min-h-[44px] px-3.5 py-2 rounded-xl paper-bg border border-[var(--border-color)] text-xs font-bold text-[var(--text-secondary)] hover:text-amber-600 dark:hover:text-amber-400 hover:border-amber-500/40 transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer whitespace-nowrap"
          >
            <HelpCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>How to Play</span>
          </button>

          <button
            type="button"
            onClick={() => setShowRewardsModal(true)}
            className="min-h-[44px] px-3.5 py-2 rounded-xl paper-bg border border-amber-500/30 text-amber-700 dark:text-amber-400 text-xs font-bold flex items-center gap-1.5 hover:paper-darker transition-colors shadow-sm cursor-pointer whitespace-nowrap"
          >
            <Trophy className="w-3.5 h-3.5 shrink-0" />
            <span>IQ: {userProfile.footballIQ.toLocaleString()} ({userProfile.rank})</span>
          </button>
        </div>
      </div>

      {/* Hero Welcome Banner with Live Rank Tracker */}
      {(() => {
        const rankInfo = getRankProgress(userProfile.footballIQ);
        return (
          <div data-tour="quiz-hero" className="p-5 sm:p-7 rounded-xl paper-bg border border-[var(--border-color)] relative overflow-hidden shadow-xs">
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="max-w-2xl space-y-2.5">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                  <Trophy className="w-3.5 h-3.5" />
                  <span>Football Legacy Knowledge Arena</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[var(--text-muted)]">450+ Prompts</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-black font-display tracking-tight text-[var(--text-primary)] leading-tight uppercase">
                  Football Legacy Quiz
                </h2>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                  Test your football history knowledge across iconic player careers, record transfers, world records, Champions League finals, and Ballon d'Or milestones.
                </p>
              </div>

              {/* Rank Prestige Card */}
              <div className="w-full lg:w-80 shrink-0 p-4 rounded-xl paper-darker border border-[var(--border-color)] space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-10 h-10 rounded-lg bg-amber-500/12 border border-amber-500/30 flex items-center justify-center shrink-0">
                      <SemanticIcon
                        icon={rankInfo.currentTier.icon}
                        className="w-5 h-5 text-amber-500"
                        fallback="trophy"
                      />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)] block">
                        Current Rank
                      </span>
                      <span className="text-sm font-black font-display text-[var(--text-primary)] truncate block">
                        {userProfile.rank}
                      </span>
                    </div>
                  </div>
                  <span className="text-sm font-bold tabular-nums text-amber-700 dark:text-amber-400 shrink-0">
                    {userProfile.footballIQ.toLocaleString()} IQ
                  </span>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-[var(--border-color)]">
                  <div className="flex items-center justify-between text-[11px] font-medium">
                    <span className="text-[var(--text-muted)]">
                      {rankInfo.nextTier ? `Next: ${rankInfo.nextTier.rank}` : "Max Rank Achieved"}
                    </span>
                    <span className="text-amber-700 dark:text-amber-400 font-bold tabular-nums">
                      {rankInfo.nextTier ? `${rankInfo.pointsToNext.toLocaleString()} IQ left` : "Immortal"}
                    </span>
                  </div>

                  <div className="w-full h-2 rounded-full bg-[var(--bg-primary)] border border-[var(--border-color)] overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-amber-500 to-yellow-400 transition-all duration-500"
                      style={{ width: `${rankInfo.progressPercent}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Quick Action Cards: Daily, Mastery Hub, Badges & How to Play */}
      <div data-tour="quiz-quick-actions" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Daily Challenge Card */}
        <button
          type="button"
          data-tour="quiz-daily-btn"
          onClick={() => setShowDailyModal(true)}
          className="min-h-[68px] p-4 rounded-xl paper-bg border border-[var(--border-color)] hover:border-amber-500/50 transition-all cursor-pointer flex items-center justify-between gap-3 group text-left shadow-xs"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Calendar className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] uppercase tracking-wider text-amber-700 dark:text-amber-400 font-bold block">
                Daily Cup
              </span>
              <h4 className="text-xs sm:text-sm font-bold text-[var(--text-primary)] truncate">
                Daily Challenge
              </h4>
              <p className="text-[11px] text-[var(--text-muted)] flex items-center gap-1">
                {(userProfile.dailyCompletedDates ?? []).includes(new Date().toISOString().split("T")[0]) ? (
                  <>
                    <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0" />
                    <span>Completed today</span>
                  </>
                ) : (
                  <span>Bonus XP &amp; IQ</span>
                )}
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-amber-500 group-hover:translate-x-0.5 transition-all shrink-0" />
        </button>

        {/* Football IQ & Mastery Hub Card */}
        <button
          type="button"
          data-tour="quiz-mastery-btn"
          onClick={() => setActiveTab("MASTERY")}
          className="min-h-[68px] p-4 rounded-xl paper-bg border border-[var(--border-color)] hover:border-emerald-500/50 transition-all cursor-pointer flex items-center justify-between gap-3 group text-left shadow-xs"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Brain className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] uppercase tracking-wider text-emerald-700 dark:text-emerald-400 font-bold block">
                Mastery Radar
              </span>
              <h4 className="text-xs sm:text-sm font-bold text-[var(--text-primary)] truncate">
                Football IQ &amp; Stats
              </h4>
              <p className="text-[11px] text-[var(--text-muted)] truncate">
                Category depth &amp; ranks
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-emerald-500 group-hover:translate-x-0.5 transition-all shrink-0" />
        </button>

        {/* Hall of Knowledge & Badges Card */}
        <button
          type="button"
          data-tour="quiz-badges-btn"
          onClick={() => setShowRewardsModal(true)}
          className="min-h-[68px] p-4 rounded-xl paper-bg border border-[var(--border-color)] hover:border-indigo-500/50 transition-all cursor-pointer flex items-center justify-between gap-3 group text-left shadow-xs"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-indigo-500/10 border border-indigo-500/30 text-indigo-700 dark:text-indigo-400 flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] uppercase tracking-wider text-indigo-700 dark:text-indigo-400 font-bold block">
                Trophies
              </span>
              <h4 className="text-xs sm:text-sm font-bold text-[var(--text-primary)] truncate">
                Hall of Badges
              </h4>
              <p className="text-[11px] text-[var(--text-muted)] tabular-nums">
                {(userProfile.unlockedBadges ?? []).length} Badges Unlocked
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-indigo-500 group-hover:translate-x-0.5 transition-all shrink-0" />
        </button>

        {/* How to Play Guide Card */}
        <button
          type="button"
          onClick={() => setShowHowToPlayModal(true)}
          className="min-h-[68px] p-4 rounded-xl paper-bg border border-[var(--border-color)] hover:border-amber-500/50 transition-all cursor-pointer flex items-center justify-between gap-3 group text-left shadow-xs"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">
              <HelpCircle className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] uppercase tracking-wider text-amber-700 dark:text-amber-400 font-bold block">
                Rules &amp; Guide
              </span>
              <h4 className="text-xs sm:text-sm font-bold text-[var(--text-primary)] truncate">
                How to Play
              </h4>
              <p className="text-[11px] text-[var(--text-muted)] truncate">
                Lifelines &amp; tactics
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-amber-500 group-hover:translate-x-0.5 transition-all shrink-0" />
        </button>
      </div>

      {/* Main Game Modes Selection */}
      <div data-tour="quiz-modes" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]">
            Select Game Mode
          </h3>
          <span className="text-[11px] text-[var(--text-muted)] font-medium">
            Smart Distractor Engine · Randomized Answers
          </span>
        </div>

        {/* Featured Mode: The 30-Stage Gauntlet */}
        <div
          data-tour="quiz-gauntlet"
          onClick={() => setActiveTab("GAUNTLET")}
          className="p-5 sm:p-7 rounded-xl paper-bg border border-emerald-500/40 hover:border-emerald-500 transition-all cursor-pointer shadow-xs relative overflow-hidden group"
        >
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="w-10 h-10 rounded-lg bg-emerald-500/12 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <Zap className="w-5 h-5" />
                </span>
                <span className="px-2 py-0.5 rounded-sm bg-emerald-500/12 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 font-mono font-bold text-[10px] uppercase tracking-wider">
                  Flagship Knowledge Odyssey
                </span>
                <span className="text-[11px] font-medium text-[var(--text-muted)] tabular-nums">
                  30 Dynamic Stages
                </span>
              </div>

              <h4 className="text-xl sm:text-2xl font-black font-display text-[var(--text-primary)] group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors uppercase">
                Football Gauntlet
              </h4>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                Climb through 6 ascending knowledge tiers from <strong className="text-emerald-700 dark:text-emerald-400 font-semibold">Rookie</strong> to <strong className="text-amber-700 dark:text-amber-400 font-semibold">Immortal Legend</strong> with plausible distractors and fresh questions every run.
              </p>
            </div>

            <div className="shrink-0 flex flex-col items-stretch sm:items-end justify-center space-y-2">
              <button className="min-h-[42px] px-6 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider transition-colors shadow-xs flex items-center justify-center gap-2 cursor-pointer">
                <Zap className="w-4 h-4" />
                <span>Enter 30-Stage Gauntlet</span>
              </button>
              <span className="text-[11px] text-[var(--text-muted)] text-center sm:text-right tabular-nums">
                Stage 1 to Stage 30 · 3 Lives
              </span>
            </div>
          </div>
        </div>

        {/* Dual Mode Cards: Millionaire & Challenges */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {/* Mode 1: Football Millionaire */}
          <div
            data-tour="quiz-millionaire"
            onClick={() => setActiveTab("MILLIONAIRE")}
            className="p-5 sm:p-6 rounded-xl paper-bg border border-[var(--border-color)] hover:border-amber-500/60 transition-all cursor-pointer space-y-5 flex flex-col justify-between shadow-xs group"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="w-10 h-10 rounded-lg bg-amber-500/12 border border-amber-500/30 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                  <DollarSign className="w-5 h-5" />
                </span>
                <span className="text-xs font-bold tabular-nums text-amber-700 dark:text-amber-400">
                  €1,000,000 Grand Prize
                </span>
              </div>

              <h4 className="text-xl font-black font-display text-[var(--text-primary)] group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors uppercase">
                Football Millionaire
              </h4>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                Climb the 20-tier prize ladder from €100 to €1,000,000. Use realistic lifelines: 50/50, Ask The Legend, VAR Review, Scout Report, and Agent Calls.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--border-color)]">
              <span className="text-xs text-[var(--text-muted)] tabular-nums">
                Safe Nets: €1k · €32k · €300k
              </span>
              <button className="min-h-[40px] px-5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase tracking-wider transition-colors shadow-xs cursor-pointer">
                Start Millionaire Ladder
              </button>
            </div>
          </div>

          {/* Mode 2: Football Challenges */}
          <div
            data-tour="quiz-challenges"
            onClick={() => setActiveTab("CHALLENGES")}
            className="p-5 sm:p-6 rounded-xl paper-bg border border-[var(--border-color)] hover:border-indigo-500/60 transition-all cursor-pointer space-y-5 flex flex-col justify-between shadow-xs group"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="w-10 h-10 rounded-lg bg-indigo-500/12 border border-indigo-500/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                  <Trophy className="w-5 h-5" />
                </span>
                <span className="text-xs font-bold tabular-nums text-indigo-700 dark:text-indigo-400">
                  10 Mini-Games
                </span>
              </div>

              <h4 className="text-xl font-black font-display text-[var(--text-primary)] group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors uppercase">
                Football Challenges
              </h4>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                10 specialized quiz categories: Who Am I?, Career Path, Head-to-Head Stat Comparison, Higher/Lower Streak, Transfer Market, Club Heritage, Era Time Machine, and 60-Sec Typing Sprint.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--border-color)]">
              <span className="text-xs text-[var(--text-muted)]">
                10 Mini-Game Vault
              </span>
              <button className="min-h-[40px] px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider transition-colors shadow-xs cursor-pointer">
                Explore 10 Challenges
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      {showDailyModal && (
        <DailyQuizModal
          userProfile={userProfile}
          onUpdateProfile={handleUpdateProfile}
          onClose={() => setShowDailyModal(false)}
        />
      )}

      {showRewardsModal && (
        <QuizRewardsModal
          userProfile={userProfile}
          onClose={() => setShowRewardsModal(false)}
        />
      )}

      {showHowToPlayModal && (
        <QuizHowToPlayModal
          onClose={() => setShowHowToPlayModal(false)}
        />
      )}

      <SpotlightTourOverlay
        tourId="quiz"
        tourTitle="Football Legacy Quiz Tour"
        steps={quizTourSteps}
        intro={TOUR_INTROS.quiz}
      />
    </div>
  );
}
