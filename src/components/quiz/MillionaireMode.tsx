import React, { useState, useEffect, useRef } from "react";
import {
  QuizQuestion,
  MILLIONAIRE_LADDER,
  MillionaireLifeline,
  LegendAdvice,
  VarReport,
  ScoutReportData,
  AgentCallAdvice,
  QuizUserProfile,
} from "../../types/quiz";
import { QuizEngine, calculateFootballIQRank, saveQuizProfile } from "../../engine/QuizEngine";
import { PostQuestionDossier } from "./PostQuestionDossier";
import { QuizHowToPlayModal } from "./QuizHowToPlayModal";
import { playSound } from "../../utils/audio";
import { scrollAppTo } from "../../utils/scroll";
import {
  HelpCircle,
  Shield,
  Phone,
  Eye,
  Tv,
  Award,
  Trophy,
  Flame,
  ArrowLeft,
  DollarSign,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Clock,
  RotateCcw,
  BookOpen,
  ChevronRight,
  TrendingUp,
  Lock,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface Props {
  userProfile: QuizUserProfile;
  onUpdateProfile: (updated: QuizUserProfile) => void;
  onBackToHub: () => void;
}

interface AnswerHistoryItem {
  question: QuizQuestion;
  selectedIndex: number;
  isCorrect: boolean;
  tierLabel: string;
  level: number;
}

function getStageInfo(level: number) {
  if (level <= 5) {
    return {
      stageNumber: 1,
      stageName: "Foundations & Openers",
      stageBadge: "Stage 1 • Foundations",
      stageColor: "text-amber-800 dark:text-amber-400 bg-amber-500/10 border-amber-500/30",
      stageTag: "Warm-Up Tier",
      atmosphereGlow: "from-amber-500/5 via-transparent to-transparent",
    };
  }
  if (level <= 10) {
    return {
      stageNumber: 2,
      stageName: "Continental Arena & Dynasties",
      stageBadge: "Stage 2 • Continental Arena",
      stageColor: "text-emerald-800 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/30",
      stageTag: "European Class",
      atmosphereGlow: "from-emerald-500/10 via-transparent to-transparent",
    };
  }
  if (level <= 15) {
    return {
      stageNumber: 3,
      stageName: "Grandmaster Circuit",
      stageBadge: "Stage 3 • Grandmaster Circuit",
      stageColor: "text-indigo-800 dark:text-indigo-400 bg-indigo-500/10 border-indigo-500/30",
      stageTag: "Archival Depth",
      atmosphereGlow: "from-indigo-500/15 via-transparent to-transparent",
    };
  }
  return {
    stageNumber: 4,
    stageName: "The Immortal €1,000,000 Vault",
    stageBadge: "Stage 4 • The Immortal Vault",
    stageColor: "text-amber-900 dark:text-amber-300 bg-amber-400/20 border-amber-500/60 shadow-lg shadow-amber-500/20",
    stageTag: "€1M Glory",
    atmosphereGlow: "from-amber-500/20 via-yellow-500/5 to-transparent",
  };
}

export function MillionaireMode({ userProfile, onUpdateProfile, onBackToHub }: Props) {
  // Questions State
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswerLocked, setIsAnswerLocked] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [gameStatus, setGameStatus] = useState<"PLAYING" | "WALK_AWAY" | "WON" | "LOST">("PLAYING");
  const [bankedAmount, setBankedAmount] = useState(0);
  const [guaranteedAmount, setGuaranteedAmount] = useState(0);

  // Lifelines State
  const [lifelinesUsed, setLifelinesUsed] = useState<Record<MillionaireLifeline, boolean>>({
    fiftyFifty: false,
    askTheLegend: false,
    varReview: false,
    scoutReport: false,
    agentCall: false,
  });
  const [eliminatedOptions, setEliminatedOptions] = useState<number[]>([]);
  const [activeLegendAdvice, setActiveLegendAdvice] = useState<LegendAdvice | null>(null);
  const [activeVarReport, setActiveVarReport] = useState<VarReport | null>(null);
  const [activeScoutReport, setActiveScoutReport] = useState<ScoutReportData | null>(null);
  const [activeAgentCall, setActiveAgentCall] = useState<AgentCallAdvice | null>(null);
  const [showDossierModal, setShowDossierModal] = useState(false);
  const [showHowToPlay, setShowHowToPlay] = useState(false);
  const [showQuitConfirmModal, setShowQuitConfirmModal] = useState(false);
  const [showWalkAwayModal, setShowWalkAwayModal] = useState(false);
  const [showReviewHistoryModal, setShowReviewHistoryModal] = useState(false);
  const [runHistory, setRunHistory] = useState<AnswerHistoryItem[]>([]);
  const [selectedReviewDossier, setSelectedReviewDossier] = useState<QuizQuestion | null>(null);
  const userProfileRef = useRef<QuizUserProfile>(userProfile);
  const lockTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearLockTimers = () => {
    lockTimersRef.current.forEach((t) => clearTimeout(t));
    lockTimersRef.current = [];
  };

  useEffect(() => {
    userProfileRef.current = userProfile;
  }, [userProfile]);

  useEffect(() => {
    return () => clearLockTimers();
  }, []);

  // Initialize Game with Dynamic Scaling based on User IQ
  useEffect(() => {
    startNewGame();
  }, []);

  // Scroll stabilization on question changes
  useEffect(() => {
    scrollAppTo({ top: 0, behavior: "instant" });
  }, [currentIndex, gameStatus]);

  const startNewGame = () => {
    clearLockTimers();
    playSound("whoosh");
    const newQuestions = QuizEngine.generateMillionaireQuiz(userProfile.footballIQ);
    setQuestions(newQuestions);
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsAnswerLocked(false);
    setShowResult(false);
    setIsCorrect(null);
    setGameStatus("PLAYING");
    setBankedAmount(0);
    setGuaranteedAmount(0);
    setLifelinesUsed({
      fiftyFifty: false,
      askTheLegend: false,
      varReview: false,
      scoutReport: false,
      agentCall: false,
    });
    setEliminatedOptions([]);
    setActiveLegendAdvice(null);
    setActiveVarReport(null);
    setActiveScoutReport(null);
    setActiveAgentCall(null);
    setShowDossierModal(false);
    setShowWalkAwayModal(false);
    setShowReviewHistoryModal(false);
    setRunHistory([]);
    setSelectedReviewDossier(null);
  };

  const currentQ = questions[currentIndex];
  const currentTier = MILLIONAIRE_LADDER[currentIndex] || MILLIONAIRE_LADDER[0];
  const stageInfo = getStageInfo(currentTier.level);

  // Count unused lifelines
  const unusedLifelinesCount = Object.values(lifelinesUsed).filter((used) => !used).length;

  // Lifeline Handlers
  const recordLifelineUsed = () => {
    const latest = userProfileRef.current;
    const updated: QuizUserProfile = {
      ...latest,
      millionaireLifelinesUsed: (latest.millionaireLifelinesUsed || 0) + 1,
    };
    userProfileRef.current = updated;
    onUpdateProfile(updated);
    saveQuizProfile(updated);
  };

  const handleUseFiftyFifty = () => {
    if (lifelinesUsed.fiftyFifty || !currentQ || isAnswerLocked) return;
    playSound("click");
    const toEliminate = QuizEngine.calculateFiftyFifty(currentQ);
    setEliminatedOptions(toEliminate);
    setLifelinesUsed((prev) => ({ ...prev, fiftyFifty: true }));
    recordLifelineUsed();
  };

  const handleUseAskTheLegend = () => {
    if (lifelinesUsed.askTheLegend || !currentQ || isAnswerLocked) return;
    playSound("click");
    const advice = QuizEngine.calculateAskTheLegend(currentQ, currentIndex);
    setActiveLegendAdvice(advice);
    setLifelinesUsed((prev) => ({ ...prev, askTheLegend: true }));
    recordLifelineUsed();
  };

  const handleUseVarReview = () => {
    if (lifelinesUsed.varReview || !currentQ || isAnswerLocked) return;
    playSound("click");
    const varData = QuizEngine.calculateVarReview(currentQ);
    setActiveVarReport(varData);
    setEliminatedOptions((prev) => [...prev, varData.eliminatedWrongIndex]);
    setLifelinesUsed((prev) => ({ ...prev, varReview: true }));
    recordLifelineUsed();
  };

  const handleUseScoutReport = () => {
    if (lifelinesUsed.scoutReport || !currentQ || isAnswerLocked) return;
    playSound("click");
    const scout = QuizEngine.calculateScoutReport(currentQ);
    setActiveScoutReport(scout);
    setLifelinesUsed((prev) => ({ ...prev, scoutReport: true }));
    recordLifelineUsed();
  };

  const handleUseAgentCall = () => {
    if (lifelinesUsed.agentCall || !currentQ || isAnswerLocked) return;
    playSound("click");
    const agent = QuizEngine.calculateAgentCall(currentQ, currentIndex);
    setActiveAgentCall(agent);
    setLifelinesUsed((prev) => ({ ...prev, agentCall: true }));
    recordLifelineUsed();
  };

  // Option selection
  const handleSelectOption = (idx: number) => {
    if (isAnswerLocked || gameStatus !== "PLAYING") return;
    playSound("tick");
    setSelectedOption(idx);
  };

  // Lock Answer & Evaluate
  const handleLockInAnswer = () => {
    if (selectedOption === null || !currentQ || isAnswerLocked) return;
    setIsAnswerLocked(true);
    playSound("milestone");

    const lockTimer = setTimeout(() => {
      const correct = selectedOption === currentQ.correctIndex;
      setIsCorrect(correct);
      setShowResult(true);

      // Record to run history
      setRunHistory((prev) => [
        ...prev,
        {
          question: currentQ,
          selectedIndex: selectedOption,
          isCorrect: correct,
          tierLabel: currentTier.label,
          level: currentTier.level,
        },
      ]);

      const latest = userProfileRef.current;
      const prevAnswered = Math.max(latest.totalAnswered || 0, latest.totalQuestionsAnswered || 0);
      const prevCorrect = Math.max(latest.totalCorrect || 0, latest.totalQuestionsCorrect || 0);
      const prevBestStreak = Math.max(latest.bestStreak || 0, latest.highestStreak || 0);

      const updatedProfile: QuizUserProfile = {
        ...latest,
        totalAnswered: prevAnswered + 1,
        totalQuestionsAnswered: prevAnswered + 1,
        millionaireQuestionsAnswered: (latest.millionaireQuestionsAnswered || 0) + 1,
        categoriesMastered: { ...(latest.categoriesMastered || {}) },
      };

      if (correct) {
        playSound("trophy");
        updatedProfile.totalCorrect = prevCorrect + 1;
        updatedProfile.totalQuestionsCorrect = prevCorrect + 1;
        updatedProfile.currentStreak = (latest.currentStreak || 0) + 1;
        updatedProfile.bestStreak = Math.max(prevBestStreak, updatedProfile.currentStreak);
        updatedProfile.highestStreak = updatedProfile.bestStreak;
        updatedProfile.millionaireLongestStreak = Math.max(
          latest.millionaireLongestStreak || 0,
          updatedProfile.currentStreak
        );

        // Calibrated progressive IQ reward per ladder tier (20 Tiers)
        const iqPerTier = [4, 5, 6, 8, 10, 12, 14, 16, 18, 20, 25, 30, 35, 45, 55, 70, 85, 100, 120, 160];
        const stepIq = iqPerTier[currentIndex] || 15;
        updatedProfile.footballIQ = (latest.footballIQ || 0) + stepIq;

        updatedProfile.categoriesMastered![currentQ.category] =
          (updatedProfile.categoriesMastered![currentQ.category] || 0) + 1;
        updatedProfile.rank = calculateFootballIQRank(updatedProfile.footballIQ);

        // Update safe haven
        const wonAmt = currentTier.amount;
        setBankedAmount(wonAmt);
        if (currentTier.isMilestone) {
          setGuaranteedAmount(wonAmt);
          updatedProfile.highestMillionaireSecured = Math.max(
            latest.highestMillionaireSecured || 0,
            wonAmt
          );
        }

        // Check if finished €1,000,000 Jackpot
        if (currentIndex === MILLIONAIRE_LADDER.length - 1) {
          setGameStatus("WON");
          playSound("award");
          updatedProfile.millionaireWins = (latest.millionaireWins || 0) + 1;
          updatedProfile.millionaireGamesPlayed = (latest.millionaireGamesPlayed || 0) + 1;
          updatedProfile.highestMillionairePrize = 1000000;
          updatedProfile.highestMillionaireSecured = 1000000;
          const lifelineBonus = unusedLifelinesCount * 15;
          updatedProfile.footballIQ += 150 + lifelineBonus;
          updatedProfile.rank = calculateFootballIQRank(updatedProfile.footballIQ);
        } else {
          const dossierTimer = setTimeout(() => {
            setShowDossierModal(true);
          }, 600);
          lockTimersRef.current.push(dossierTimer);
        }
      } else {
        // Wrong Answer
        playSound("fail");
        updatedProfile.totalCorrect = prevCorrect;
        updatedProfile.totalQuestionsCorrect = prevCorrect;
        updatedProfile.bestStreak = prevBestStreak;
        updatedProfile.highestStreak = prevBestStreak;
        updatedProfile.currentStreak = 0;
        setGameStatus("LOST");
        setBankedAmount(guaranteedAmount);
        updatedProfile.millionaireGamesPlayed = (latest.millionaireGamesPlayed || 0) + 1;
        updatedProfile.highestMillionairePrize = Math.max(
          latest.highestMillionairePrize || 0,
          guaranteedAmount
        );
        updatedProfile.highestMillionaireSecured = Math.max(
          latest.highestMillionaireSecured || 0,
          guaranteedAmount
        );
      }

      userProfileRef.current = updatedProfile;
      onUpdateProfile(updatedProfile);
      saveQuizProfile(updatedProfile);
    }, 1400);
    lockTimersRef.current.push(lockTimer);
  };

  // Walk Away confirmed
  const handleConfirmWalkAway = () => {
    setShowWalkAwayModal(false);
    setGameStatus("WALK_AWAY");
    playSound("milestone");

    const latest = userProfileRef.current;
    const updated: QuizUserProfile = { ...latest };
    updated.millionaireGamesPlayed = (latest.millionaireGamesPlayed || 0) + 1;
    updated.highestMillionairePrize = Math.max(latest.highestMillionairePrize || 0, bankedAmount);
    updated.highestMillionaireSecured = Math.max(latest.highestMillionaireSecured || 0, bankedAmount);
    const walkAwayBonus = Math.min(50, Math.floor(bankedAmount / 25000));
    const lifelineBonus = unusedLifelinesCount * 10;
    updated.footballIQ = (latest.footballIQ || 0) + walkAwayBonus + lifelineBonus;
    updated.rank = calculateFootballIQRank(updated.footballIQ);
    userProfileRef.current = updated;
    onUpdateProfile(updated);
    saveQuizProfile(updated);
  };

  // Next Question
  const handleNextQuestion = () => {
    setShowDossierModal(false);
    if (isCorrect && currentIndex < MILLIONAIRE_LADDER.length - 1) {
      playSound("whoosh");
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setIsAnswerLocked(false);
      setShowResult(false);
      setIsCorrect(null);
      setEliminatedOptions([]);
      setActiveLegendAdvice(null);
      setActiveVarReport(null);
      setActiveScoutReport(null);
      setActiveAgentCall(null);
    }
  };

  // Keyboard shortcuts: 1-4 / A-D select option, Enter locks or advances, Escape closes overlays
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;

      if (e.key === "Escape") {
        if (selectedReviewDossier) setSelectedReviewDossier(null);
        else if (showReviewHistoryModal) setShowReviewHistoryModal(false);
        else if (showWalkAwayModal) setShowWalkAwayModal(false);
        else if (showQuitConfirmModal) setShowQuitConfirmModal(false);
        else if (showHowToPlay) setShowHowToPlay(false);
        else if (showDossierModal) setShowDossierModal(false);
        return;
      }

      if (showHowToPlay || showWalkAwayModal || showQuitConfirmModal || showReviewHistoryModal) return;

      if (gameStatus === "PLAYING" && !isAnswerLocked && currentQ) {
        const keyMap: Record<string, number> = { "1": 0, "2": 1, "3": 2, "4": 3, a: 0, b: 1, c: 2, d: 3 };
        const mapped = keyMap[e.key.toLowerCase()];
        if (mapped !== undefined && mapped < currentQ.options.length && !eliminatedOptions.includes(mapped)) {
          e.preventDefault();
          handleSelectOption(mapped);
          return;
        }
        if (e.key === "Enter" && selectedOption !== null) {
          e.preventDefault();
          handleLockInAnswer();
          return;
        }
      } else if (showResult && isCorrect && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        handleNextQuestion();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    selectedReviewDossier,
    showReviewHistoryModal,
    showWalkAwayModal,
    showQuitConfirmModal,
    showHowToPlay,
    showDossierModal,
    gameStatus,
    isAnswerLocked,
    currentQ,
    eliminatedOptions,
    selectedOption,
    showResult,
    isCorrect,
  ]);

  if (!currentQ) {
    return (
      <div className="p-12 text-center text-[var(--text-muted)] font-bold">
        Loading Football Millionaire questions...
      </div>
    );
  }

  return (
    <div className={`space-y-6 w-full pb-24 sm:pb-12 transition-all bg-gradient-to-b ${stageInfo.atmosphereGlow}`}>
      {/* Top Header Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-color)] pb-4">
        <button
          onClick={() => {
            if (gameStatus === "PLAYING" && currentIndex > 0) {
              setShowQuitConfirmModal(true);
            } else {
              onBackToHub();
            }
          }}
          className="min-h-[44px] flex items-center gap-2 px-3.5 py-2 rounded-xl paper-darker border border-[var(--border-color)] text-xs font-bold text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:paper-bg transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quiz Hub</span>
        </button>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <button
            onClick={() => setShowHowToPlay(true)}
            className="min-h-[44px] px-3 py-2 rounded-xl paper-bg border border-[var(--border-color)] text-xs font-bold text-[var(--text-secondary)] hover:text-amber-600 dark:hover:text-amber-400 hover:border-amber-500/40 transition-colors flex items-center gap-1.5 shadow-sm"
          >
            <HelpCircle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span className="hidden sm:inline">How to Play</span>
          </button>

          <div className="min-h-[44px] px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-400 font-mono tabular-nums font-black text-xs sm:text-sm flex items-center gap-1.5 shadow-sm">
            <DollarSign className="w-4 h-4 text-amber-700 dark:text-amber-400" />
            <span>Banked: €{bankedAmount.toLocaleString()}</span>
          </div>

          <div className="min-h-[44px] px-3 py-2 rounded-xl paper-darker border border-[var(--border-color)] text-emerald-700 dark:text-emerald-400 font-mono tabular-nums font-bold text-xs sm:text-sm flex items-center gap-1.5 shadow-sm">
            <Shield className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
            <span>Safe Net: €{guaranteedAmount.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Main Millionaire Arena */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Question & Answer Stage (Left 3 Columns) */}
        <div className="lg:col-span-3 space-y-5">
          {/* Active Stage & Lifelines Bar */}
          <div className="p-3 sm:p-4 rounded-2xl paper-bg border border-[var(--border-color)] flex flex-wrap items-center justify-between gap-3 shadow-sm">
            <div className="flex items-center gap-2">
              <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider border ${stageInfo.stageColor}`}>
                {stageInfo.stageBadge}
              </span>
              <span className="text-xs font-bold text-[var(--text-muted)] hidden md:inline">
                {stageInfo.stageName}
              </span>
            </div>

            {/* Lifelines */}
            <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto scrollbar-none w-full sm:w-auto py-0.5">
              <button
                onClick={handleUseFiftyFifty}
                disabled={lifelinesUsed.fiftyFifty || isAnswerLocked || gameStatus !== "PLAYING"}
                className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-black border transition-all flex items-center gap-1.5 shrink-0 ${
                  lifelinesUsed.fiftyFifty
                    ? "opacity-30 paper-darker border-transparent line-through text-[var(--text-muted)] cursor-not-allowed"
                    : "paper-darker border-[var(--border-color)] hover:border-amber-500 text-amber-700 dark:text-amber-400 shadow-sm hover:scale-105 active:scale-95"
                }`}
                title="Remove two incorrect options"
              >
                <span>50:50</span>
              </button>

              <button
                onClick={handleUseAskTheLegend}
                disabled={lifelinesUsed.askTheLegend || isAnswerLocked || gameStatus !== "PLAYING"}
                className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-black border transition-all flex items-center gap-1.5 shrink-0 ${
                  lifelinesUsed.askTheLegend
                    ? "opacity-30 paper-darker border-transparent line-through text-[var(--text-muted)] cursor-not-allowed"
                    : "paper-darker border-[var(--border-color)] hover:border-indigo-500 text-indigo-700 dark:text-indigo-400 shadow-sm hover:scale-105 active:scale-95"
                }`}
                title="Consult an immortal football legend for strategic advice"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Legend Hint</span>
                <span className="sm:hidden">Legend</span>
              </button>

              <button
                onClick={handleUseVarReview}
                disabled={lifelinesUsed.varReview || isAnswerLocked || gameStatus !== "PLAYING"}
                className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-black border transition-all flex items-center gap-1.5 shrink-0 ${
                  lifelinesUsed.varReview
                    ? "opacity-30 paper-darker border-transparent line-through text-[var(--text-muted)] cursor-not-allowed"
                    : "paper-darker border-[var(--border-color)] hover:border-cyan-500 text-cyan-700 dark:text-cyan-400 shadow-sm hover:scale-105 active:scale-95"
                }`}
                title="Request VAR tactical footage check"
              >
                <Tv className="w-3.5 h-3.5" />
                <span>VAR</span>
              </button>

              <button
                onClick={handleUseScoutReport}
                disabled={lifelinesUsed.scoutReport || isAnswerLocked || gameStatus !== "PLAYING"}
                className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-black border transition-all flex items-center gap-1.5 shrink-0 ${
                  lifelinesUsed.scoutReport
                    ? "opacity-30 paper-darker border-transparent line-through text-[var(--text-muted)] cursor-not-allowed"
                    : "paper-darker border-[var(--border-color)] hover:border-emerald-500 text-emerald-700 dark:text-emerald-400 shadow-sm hover:scale-105 active:scale-95"
                }`}
                title="Review Chief Scout intelligence dossier"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Scout</span>
              </button>

              <button
                onClick={handleUseAgentCall}
                disabled={lifelinesUsed.agentCall || isAnswerLocked || gameStatus !== "PLAYING"}
                className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-black border transition-all flex items-center gap-1.5 shrink-0 ${
                  lifelinesUsed.agentCall
                    ? "opacity-30 paper-darker border-transparent line-through text-[var(--text-muted)] cursor-not-allowed"
                    : "paper-darker border-[var(--border-color)] hover:border-rose-500 text-rose-700 dark:text-rose-400 shadow-sm hover:scale-105 active:scale-95"
                }`}
                title="Phone a high-profile agent"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Agent</span>
              </button>
            </div>
          </div>

          {/* Active Lifeline Modals/Banners */}
          <AnimatePresence>
            {activeLegendAdvice && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="p-4 rounded-2xl bg-indigo-500/15 border border-indigo-500/40 text-xs text-[var(--text-primary)] space-y-1.5 shadow-xl"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 font-bold text-indigo-700 dark:text-indigo-300">
                  <span className="flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    {activeLegendAdvice.legendName} ({activeLegendAdvice.legendRole})
                  </span>
                  <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-[10px] font-mono border border-indigo-500/30">
                    {activeLegendAdvice.confidencePercent}% Confidence
                  </span>
                </div>
                <p className="italic text-[var(--text-secondary)] leading-relaxed font-serif text-sm">
                  "{activeLegendAdvice.quote}"
                </p>
              </motion.div>
            )}

            {activeVarReport && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="p-4 rounded-2xl bg-cyan-500/15 border border-cyan-500/40 text-xs text-[var(--text-primary)] space-y-1.5 shadow-xl"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 font-bold text-cyan-800 dark:text-cyan-300 uppercase tracking-wider text-[10px]">
                  <span className="flex items-center gap-1.5">
                    <Tv className="w-4 h-4 text-cyan-700 dark:text-cyan-400" /> {activeVarReport.timestampReview}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-cyan-500/20 font-mono">1 OPTION ELIMINATED</span>
                </div>
                <p className="text-[var(--text-secondary)] leading-relaxed">{activeVarReport.tacticalNotes}</p>
                <p className="font-bold text-cyan-800 dark:text-cyan-300 pt-0.5">{activeVarReport.refereeVerdict}</p>
              </motion.div>
            )}

            {activeScoutReport && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-xs text-[var(--text-primary)] space-y-1.5 shadow-xl"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 font-bold text-emerald-800 dark:text-emerald-300">
                  <span className="flex items-center gap-1.5">
                    <Eye className="w-4 h-4 text-emerald-700 dark:text-emerald-400" /> {activeScoutReport.scoutName}
                  </span>
                  <span className="text-[10px] uppercase tracking-wider text-emerald-800 dark:text-emerald-300 font-mono px-2 py-0.5 rounded bg-emerald-500/20">
                    {activeScoutReport.topAttribute}
                  </span>
                </div>
                <p className="text-[var(--text-secondary)] leading-relaxed">{activeScoutReport.clueSnippet}</p>
              </motion.div>
            )}

            {activeAgentCall && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="p-4 rounded-2xl bg-rose-500/15 border border-rose-500/40 text-xs text-[var(--text-primary)] space-y-1.5 shadow-xl"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 font-bold text-rose-800 dark:text-rose-300">
                  <span className="flex items-center gap-1.5">
                    <Phone className="w-4 h-4 text-rose-700 dark:text-rose-400" /> {activeAgentCall.agentName} (Boardroom Hotline)
                  </span>
                  <span className="text-[10px] text-rose-800 dark:text-rose-300 font-mono px-2 py-0.5 rounded bg-rose-500/20">
                    {activeAgentCall.uncertaintyRating}
                  </span>
                </div>
                <p className="italic text-[var(--text-secondary)] leading-relaxed font-serif text-sm">
                  {activeAgentCall.dialogue}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Question Box */}
          <div className="p-5 sm:p-8 rounded-3xl paper-bg border-2 border-amber-500/30 text-center space-y-3.5 shadow-xl relative overflow-hidden">
            <div className="flex flex-wrap items-center justify-center gap-2">
              <span className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/30 text-[10px] font-black uppercase tracking-widest">
                Question {currentIndex + 1} of {MILLIONAIRE_LADDER.length} • Tier: {currentTier.label}
              </span>
              <span className="px-2.5 py-1 rounded-full paper-darker border border-[var(--border-color)] text-[10px] font-mono text-[var(--text-muted)] uppercase">
                Category: {currentQ.category.replace("_", " ").toUpperCase()}
              </span>
              <span className="px-2.5 py-1 rounded-full paper-darker border border-[var(--border-color)] text-[10px] font-mono text-[var(--text-muted)] uppercase">
                Era: {currentQ.era.toUpperCase()}
              </span>
            </div>

            <h3 className="text-lg sm:text-2xl font-black font-display text-[var(--text-primary)] leading-snug max-w-2xl mx-auto">
              "{currentQ.question}"
            </h3>
          </div>

          {/* 4 Answers Hex Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {currentQ.options.map((option, idx) => {
              const letter = ["A", "B", "C", "D"][idx];
              const isEliminated = eliminatedOptions.includes(idx);
              const isSelected = selectedOption === idx;

              let btnStyle = "paper-bg border-[var(--border-color)] hover:border-amber-500/60 hover:paper-darker";

              if (isEliminated) {
                btnStyle = "opacity-20 paper-darker border-transparent cursor-not-allowed line-through";
              } else if (showResult) {
                if (idx === currentQ.correctIndex) {
                  btnStyle = "bg-emerald-500/20 border-emerald-500 text-emerald-800 dark:text-emerald-300 ring-2 ring-emerald-500/40 shadow-lg shadow-emerald-500/20";
                } else if (isSelected) {
                  btnStyle = "bg-rose-500/20 border-rose-500 text-rose-800 dark:text-rose-300 ring-2 ring-rose-500/40";
                }
              } else if (isSelected) {
                btnStyle = isAnswerLocked
                  ? "bg-amber-500/30 border-amber-500 text-amber-800 dark:text-amber-300 ring-2 ring-amber-500 shadow-lg shadow-amber-500/25"
                  : "bg-amber-500/20 border-amber-500 text-amber-800 dark:text-amber-300 shadow-md ring-1 ring-amber-500/50";
              }

              return (
                <button
                  key={idx}
                  disabled={isEliminated || isAnswerLocked || gameStatus !== "PLAYING"}
                  onClick={() => handleSelectOption(idx)}
                  className={`min-h-[56px] p-4 rounded-2xl border-2 transition-all text-left flex items-center gap-3.5 ${btnStyle}`}
                >
                  <span className="w-8 h-8 rounded-xl paper-darker border border-[var(--border-color)] font-mono font-black text-xs text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">
                    {letter}
                  </span>
                  <span className="font-extrabold text-sm sm:text-base text-[var(--text-primary)] leading-snug flex-1">
                    {option}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Action Control Buttons (Desktop / Full End State) */}
          <div className="hidden sm:flex flex-row items-center justify-between gap-3 pt-2">
            <button
              onClick={() => setShowWalkAwayModal(true)}
              disabled={isAnswerLocked || gameStatus !== "PLAYING" || currentIndex === 0}
              className={`min-h-[44px] px-4 py-2.5 rounded-xl border text-xs font-extrabold uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
                currentIndex === 0 || isAnswerLocked || gameStatus !== "PLAYING"
                  ? "opacity-40 cursor-not-allowed paper-darker border-transparent text-[var(--text-muted)]"
                  : "paper-darker border-[var(--border-color)] hover:border-amber-500/40 text-[var(--text-muted)] hover:text-[var(--text-primary)] shadow-sm"
              }`}
            >
              <DollarSign className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
              <span>Walk Away with €{bankedAmount.toLocaleString()}</span>
            </button>

            {gameStatus === "PLAYING" && !showResult && (
              <button
                onClick={handleLockInAnswer}
                disabled={selectedOption === null || isAnswerLocked}
                className={`min-h-[48px] px-6 sm:px-8 py-3 rounded-2xl font-black text-sm uppercase tracking-wider transition-all shadow-lg flex items-center justify-center gap-2 ${
                  selectedOption === null || isAnswerLocked
                    ? "opacity-50 paper-darker text-[var(--text-muted)] cursor-not-allowed"
                    : "bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 hover:scale-105 active:scale-95 shadow-amber-500/25"
                }`}
              >
                <span>{isAnswerLocked ? "Reviewing Final Answer..." : "Lock In Final Answer"}</span>
                <span>➔</span>
              </button>
            )}

            {showResult && isCorrect && (
              <button
                onClick={handleNextQuestion}
                className="min-h-[48px] px-6 sm:px-8 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-black text-sm uppercase tracking-wider hover:scale-105 active:scale-95 transition-all shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2"
              >
                <span>Climb to Next Ladder Tier</span>
                <span>➔</span>
              </button>
            )}

            {gameStatus !== "PLAYING" && (
              <div className="flex items-center gap-2">
                {runHistory.length > 0 && (
                  <button
                    onClick={() => setShowReviewHistoryModal(true)}
                    className="min-h-[44px] px-5 py-3 rounded-2xl paper-darker border border-[var(--border-color)] text-[var(--text-primary)] hover:border-amber-500 font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-1.5"
                  >
                    <BookOpen className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    <span>Review Run Dossiers</span>
                  </button>
                )}
                <button
                  onClick={startNewGame}
                  className="min-h-[44px] px-8 py-3 rounded-2xl bg-amber-500 text-slate-950 font-black text-sm uppercase tracking-wider hover:scale-105 transition-all flex items-center gap-2 shadow-lg shadow-amber-500/20"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Play Again</span>
                </button>
              </div>
            )}
          </div>

          {/* Post-Question Dossier Drawer */}
          {showDossierModal && (
            <PostQuestionDossier
              dossier={currentQ.dossier}
              isCorrect={!!isCorrect}
              onClose={() => setShowDossierModal(false)}
              onNext={isCorrect && currentIndex < MILLIONAIRE_LADDER.length - 1 ? handleNextQuestion : undefined}
              nextButtonLabel="Next Ladder Question"
            />
          )}

          {/* Game Over Banner (Loss) */}
          {gameStatus === "LOST" && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-6 rounded-3xl bg-rose-500/15 border-2 border-rose-500/40 text-center space-y-4 shadow-xl"
            >
              <AlertCircle className="w-10 h-10 text-rose-600 dark:text-rose-400 mx-auto" />
              <h3 className="text-xl font-black text-[var(--text-primary)]">Quiz Over!</h3>
              <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto leading-relaxed">
                You reached Tier {currentIndex + 1} ({currentTier.label}) and walked away with your guaranteed safe haven of{" "}
                <span className="font-bold text-amber-700 dark:text-amber-400">€{bankedAmount.toLocaleString()}</span>.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  onClick={() => setShowReviewHistoryModal(true)}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl paper-darker border border-rose-500/30 text-[var(--text-primary)] font-bold text-xs uppercase tracking-wider hover:paper-bg transition-colors flex items-center gap-1.5"
                >
                  <BookOpen className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  <span>Review Match Questions</span>
                </button>
                <button
                  onClick={startNewGame}
                  className="min-h-[44px] px-6 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-black text-xs uppercase tracking-wider hover:scale-105 transition-transform"
                >
                  Try Another Millionaire Run
                </button>
              </div>
            </motion.div>
          )}

          {/* Game Over Banner (Walk Away) */}
          {gameStatus === "WALK_AWAY" && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-6 rounded-3xl bg-amber-500/15 border-2 border-amber-500/40 text-center space-y-4 shadow-xl"
            >
              <Shield className="w-10 h-10 text-amber-700 dark:text-amber-400 mx-auto" />
              <h3 className="text-xl font-black text-[var(--text-primary)]">Strategic Walk Away!</h3>
              <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto leading-relaxed">
                You wisely secured your banked prize of{" "}
                <span className="font-extrabold text-amber-700 dark:text-amber-400">€{bankedAmount.toLocaleString()}</span> and preserved your Football IQ streak.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  onClick={() => setShowReviewHistoryModal(true)}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl paper-darker border border-amber-500/30 text-[var(--text-primary)] font-bold text-xs uppercase tracking-wider hover:paper-bg transition-colors flex items-center gap-1.5"
                >
                  <BookOpen className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  <span>Review Run Dossiers</span>
                </button>
                <button
                  onClick={startNewGame}
                  className="min-h-[44px] px-6 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-black text-xs uppercase tracking-wider hover:scale-105 transition-transform"
                >
                  Start New Campaign
                </button>
              </div>
            </motion.div>
          )}

          {/* Game Over Banner (Win €1,000,000) */}
          {gameStatus === "WON" && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-6 sm:p-8 rounded-3xl bg-amber-500/20 border-2 border-amber-500 text-center space-y-4 shadow-2xl"
            >
              <Trophy className="w-14 h-14 text-amber-600 dark:text-amber-400 mx-auto animate-bounce" />
              <h3 className="text-2xl sm:text-3xl font-black font-display text-amber-700 dark:text-amber-400">
                FOOTBALL MILLIONAIRE CHAMPION!
              </h3>
              <p className="text-sm text-[var(--text-primary)] max-w-lg mx-auto leading-relaxed">
                You conquered all {MILLIONAIRE_LADDER.length} tiers and claimed the ultimate{" "}
                <span className="font-extrabold text-amber-700 dark:text-amber-400">€1,000,000 Grand Prize</span>!
                Unused lifelines bonus: <span className="font-bold text-amber-700 dark:text-amber-300">+{unusedLifelinesCount * 15} IQ</span>.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  onClick={() => setShowReviewHistoryModal(true)}
                  className="min-h-[44px] px-6 py-3 rounded-2xl paper-darker border border-amber-500/50 text-[var(--text-primary)] font-bold text-xs uppercase tracking-wider hover:paper-bg transition-colors flex items-center gap-1.5"
                >
                  <BookOpen className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  <span>Review {runHistory.length} Championship Dossiers</span>
                </button>
                <button
                  onClick={startNewGame}
                  className="min-h-[44px] px-8 py-3 rounded-2xl bg-amber-500 text-slate-950 font-black text-sm uppercase tracking-wider hover:scale-105 transition-transform shadow-lg"
                >
                  Play Another Campaign
                </button>
              </div>
            </motion.div>
          )}
        </div>

        {/* Millionaire Prize Ladder (Right Column) */}
        <div className="p-4 rounded-3xl paper-bg border border-[var(--border-color)] space-y-3 flex flex-col justify-between shadow-sm">
          <div>
            <div className="flex items-center justify-between px-2 mb-3">
              <span className="text-xs font-black uppercase tracking-widest text-[var(--text-muted)]">
                Prize Ladder
              </span>
              <Trophy className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            </div>

            <div className="space-y-1.5">
              {[...MILLIONAIRE_LADDER].reverse().map((tier) => {
                const isCurrent = tier.level === currentIndex + 1;
                const isPassed = tier.level < currentIndex + 1;
                const isMilestone = tier.isMilestone;

                let rowStyle = "paper-darker text-[var(--text-muted)] border-transparent";
                if (isCurrent) {
                  rowStyle = "bg-amber-500 border-amber-500 text-slate-950 font-black shadow-md ring-2 ring-amber-500/40 scale-[1.02]";
                } else if (isPassed) {
                  rowStyle = "bg-emerald-500/15 border-emerald-500/30 text-emerald-700 dark:text-emerald-400 font-bold";
                } else if (isMilestone) {
                  rowStyle = "paper-darker border-[var(--border-color)] text-[var(--text-primary)] font-extrabold";
                }

                return (
                  <div
                    key={tier.level}
                    className={`px-3 py-1.5 rounded-xl border text-xs flex items-center justify-between transition-all ${rowStyle}`}
                  >
                    <span className="font-mono font-bold text-[11px] w-6">
                      {tier.level < 10 ? `0${tier.level}` : tier.level}
                    </span>
                    <span className="font-mono font-black text-[12px]">{tier.label}</span>
                    {isMilestone && (
                      <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-[var(--bg-primary)]/70 border border-[var(--border-color)] text-[var(--text-primary)]">
                        SAFE
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-3 border-t border-[var(--border-color)] text-center text-[10px] text-[var(--text-muted)] space-y-1">
            <span className="font-bold block text-[var(--text-secondary)]">Guaranteed Safety Nets:</span>
            <span>Level 5 (€1,000) • Level 10 (€32,000) • Level 15 (€300,000) • Level 20 (€1,000,000)</span>
          </div>
        </div>
      </div>

      {/* Sticky Mobile Bottom Action Bar */}
      {gameStatus === "PLAYING" && (
        <div className="sticky-mobile-bar sm:hidden flex items-center gap-2">
          <button
            onClick={() => setShowWalkAwayModal(true)}
            disabled={isAnswerLocked || currentIndex === 0}
            className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-1 shrink-0 ${
              currentIndex === 0 || isAnswerLocked
                ? "opacity-40 cursor-not-allowed paper-darker border-transparent text-[var(--text-muted)]"
                : "paper-darker border-[var(--border-color)] text-[var(--text-primary)]"
            }`}
          >
            <DollarSign className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>€{bankedAmount.toLocaleString()}</span>
          </button>

          {!showResult ? (
            <button
              onClick={handleLockInAnswer}
              disabled={selectedOption === null || isAnswerLocked}
              className={`min-h-[44px] flex-1 px-4 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 ${
                selectedOption === null || isAnswerLocked
                  ? "opacity-50 paper-darker text-[var(--text-muted)] cursor-not-allowed"
                  : "bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 shadow-lg"
              }`}
            >
              <span>{isAnswerLocked ? "Checking..." : "Lock In Answer"}</span>
              <span>➔</span>
            </button>
          ) : isCorrect ? (
            <button
              onClick={handleNextQuestion}
              className="min-h-[44px] flex-1 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-lg"
            >
              <span>Next Ladder Tier</span>
              <span>➔</span>
            </button>
          ) : null}
        </div>
      )}

      {/* Walk Away Confirmation Modal */}
      {showWalkAwayModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-md paper-bg border-2 border-amber-500/40 rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 pb-safe space-y-5 shadow-2xl animate-in fade-in zoom-in duration-150">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-400 flex items-center justify-center font-black">
                <DollarSign className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-black font-display text-[var(--text-primary)]">
                  Walk Away with Banked Prize?
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Level {currentIndex + 1} • {currentTier.label}
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl paper-darker border border-[var(--border-color)] space-y-2 text-xs">
              <div className="flex items-center justify-between text-[var(--text-secondary)]">
                <span>Current Banked Prize:</span>
                <span className="font-mono font-bold text-amber-700 dark:text-amber-400 text-sm">€{bankedAmount.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between text-[var(--text-secondary)]">
                <span>Safe Net if Wrong:</span>
                <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">€{guaranteedAmount.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between text-[var(--text-secondary)]">
                <span>Preserved Lifelines Bonus:</span>
                <span className="font-mono font-bold text-amber-700 dark:text-amber-400">+{unusedLifelinesCount * 10} IQ</span>
              </div>
            </div>

            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              Walking away locks in your current prize and preserves your Football IQ streak. If you attempt this question and get it wrong, you drop to €{guaranteedAmount.toLocaleString()}.
            </p>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={() => setShowWalkAwayModal(false)}
                className="min-h-[44px] px-4 py-2.5 rounded-xl paper-darker border border-[var(--border-color)] text-xs font-bold text-[var(--text-primary)] hover:paper-bg transition-colors"
              >
                Keep Playing
              </button>
              <button
                onClick={handleConfirmWalkAway}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-black uppercase tracking-wider transition-colors shadow-md"
              >
                Bank €{bankedAmount.toLocaleString()}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Exit to Hub Confirmation Modal */}
      {showQuitConfirmModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-md paper-bg border-2 border-rose-500/40 rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 pb-safe space-y-5 shadow-2xl animate-in fade-in zoom-in duration-150">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-400 flex items-center justify-center font-black">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-black font-display text-[var(--text-primary)]">
                  Exit Football Millionaire?
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Active Tier: {currentTier.label} (Level {currentIndex + 1})
                </p>
              </div>
            </div>

            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Are you sure you want to return to the Quiz Hub? Your current run will be settled at your safety net amount (€{guaranteedAmount.toLocaleString()}).
            </p>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={() => setShowQuitConfirmModal(false)}
                className="min-h-[44px] px-4 py-2.5 rounded-xl paper-darker border border-[var(--border-color)] text-xs font-bold text-[var(--text-primary)] hover:paper-bg transition-colors"
              >
                Keep Playing
              </button>
              <button
                onClick={() => {
                  setShowQuitConfirmModal(false);
                  onBackToHub();
                }}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-xs font-black uppercase tracking-wider transition-colors shadow-md"
              >
                Confirm & Exit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Review Match Questions Modal */}
      {showReviewHistoryModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-2xl max-h-[90dvh] paper-bg border-2 border-[var(--border-color)] rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 pb-safe space-y-5 shadow-2xl flex flex-col animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-3 shrink-0 gap-3">
              <div className="flex items-center gap-2.5">
                <BookOpen className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                <h3 className="text-base font-black font-display text-[var(--text-primary)]">
                  Millionaire Run Questions Review ({runHistory.length})
                </h3>
              </div>
              <button
                onClick={() => setShowReviewHistoryModal(false)}
                className="min-h-[44px] px-3 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] font-bold rounded-xl paper-darker border border-[var(--border-color)]"
              >
                Close
              </button>
            </div>

            <div className="space-y-3 overflow-y-auto pr-1 flex-1">
              {runHistory.map((item, idx) => (
                <div
                  key={idx}
                  className={`p-4 rounded-2xl border text-xs space-y-2 ${
                    item.isCorrect
                      ? "bg-emerald-500/10 border-emerald-500/30"
                      : "bg-rose-500/10 border-rose-500/30"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-amber-700 dark:text-amber-400">
                      Level {item.level} ({item.tierLabel})
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        item.isCorrect
                          ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-400"
                          : "bg-rose-500/20 text-rose-700 dark:text-rose-400"
                      }`}
                    >
                      {item.isCorrect ? "Correct" : "Incorrect"}
                    </span>
                  </div>

                  <p className="font-bold text-[var(--text-primary)] text-sm">
                    "{item.question.question}"
                  </p>

                  <div className="text-[11px] text-[var(--text-secondary)] space-y-0.5">
                    <div>
                      <span className="text-[var(--text-muted)]">Your choice: </span>
                      <span className={item.isCorrect ? "text-emerald-700 dark:text-emerald-400 font-bold" : "text-rose-700 dark:text-rose-400 font-bold"}>
                        {item.question.options[item.selectedIndex]}
                      </span>
                    </div>
                    {!item.isCorrect && (
                      <div>
                        <span className="text-[var(--text-muted)]">Correct answer: </span>
                        <span className="text-emerald-700 dark:text-emerald-400 font-bold">
                          {item.question.options[item.question.correctIndex]}
                        </span>
                      </div>
                    )}
                  </div>

                  <p className="text-[11px] text-[var(--text-muted)] italic pt-1 border-t border-[var(--border-color)]">
                    {item.question.explanation}
                  </p>

                  <button
                    onClick={() => setSelectedReviewDossier(item.question)}
                    className="min-h-[36px] text-[10px] font-bold text-amber-700 dark:text-amber-400 hover:underline pt-1 block"
                  >
                    View Historical Dossier ➔
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Nested Single Dossier Explorer */}
      {selectedReviewDossier && (
        <PostQuestionDossier
          dossier={selectedReviewDossier.dossier}
          isCorrect={true}
          onClose={() => setSelectedReviewDossier(null)}
        />
      )}

      {showHowToPlay && (
        <QuizHowToPlayModal
          defaultTab="MILLIONAIRE"
          onClose={() => setShowHowToPlay(false)}
        />
      )}
    </div>
  );
}
