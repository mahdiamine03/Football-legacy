import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Trophy,
  Heart,
  Flame,
  Clock,
  ChevronRight,
  ShieldCheck,
  AlertTriangle,
  RotateCcw,
  Home,
  CheckCircle2,
  XCircle,
  Sparkles,
  BookOpen,
  Award,
  Zap,
  HelpCircle,
  Search,
  Hourglass,
  Lightbulb,
  Flag,
  Crown,
  ChevronDown,
  ChevronUp,
  MapPin,
  Check,
} from "lucide-react";
import { QuizQuestion, DifficultyTier } from "../../types/quiz";
import { QuizEngine } from "../../engine/QuizEngine";
import { QuizProgressionEngine } from "../../engine/QuizProgressionEngine";
import { AntiDuplicationEngine } from "../../engine/AntiDuplicationEngine";

interface QuizGauntletModeProps {
  onBackToHub: () => void;
  onProfileUpdated?: () => void;
}

export interface QuestionLogItem {
  stage: number;
  question: QuizQuestion;
  selectedOption: number;
  isCorrect: boolean;
  pointsEarned: number;
  isBoss?: boolean;
}

const TOTAL_STAGES = 30;

const STAGE_TIER_MAPPING: {
  min: number;
  max: number;
  tier: DifficultyTier;
  label: string;
  color: string;
  badgeBg: string;
  bossStage: number;
  bossName: string;
}[] = [
  {
    min: 1,
    max: 5,
    tier: "ROOKIE",
    label: "Stage 1–5: Rookie",
    color: "text-emerald-700 dark:text-emerald-300 border-emerald-500/35 bg-emerald-500/10",
    badgeBg: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/40",
    bossStage: 5,
    bossName: "World Cup Legacy Boss",
  },
  {
    min: 6,
    max: 10,
    tier: "FAN",
    label: "Stage 6–10: Fan",
    color: "text-blue-700 dark:text-blue-300 border-blue-500/35 bg-blue-500/10",
    badgeBg: "bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-500/40",
    bossStage: 10,
    bossName: "Champions League Royalty Boss",
  },
  {
    min: 11,
    max: 15,
    tier: "EXPERT",
    label: "Stage 11–15: Expert",
    color: "text-amber-800 dark:text-amber-300 border-amber-500/35 bg-amber-500/10",
    badgeBg: "bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/40",
    bossStage: 15,
    bossName: "Ballon d'Or Pantheon Boss",
  },
  {
    min: 16,
    max: 20,
    tier: "ANALYST",
    label: "Stage 16–20: Analyst",
    color: "text-purple-700 dark:text-purple-300 border-purple-500/35 bg-purple-500/10",
    badgeBg: "bg-purple-500/15 text-purple-700 dark:text-purple-300 border border-purple-500/40",
    bossStage: 20,
    bossName: "Tactical Architects & Trebles Boss",
  },
  {
    min: 21,
    max: 25,
    tier: "HISTORIAN",
    label: "Stage 21–25: Historian",
    color: "text-rose-700 dark:text-rose-300 border-rose-500/35 bg-rose-500/10",
    badgeBg: "bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/40",
    bossStage: 25,
    bossName: "Vintage European Dynasties Boss",
  },
  {
    min: 26,
    max: 30,
    tier: "LEGENDARY",
    label: "Stage 26–30: Legendary",
    color: "text-amber-900 dark:text-amber-300 border-amber-500/50 bg-amber-500/15 shadow-amber-500/10",
    badgeBg: "bg-amber-500/20 text-amber-900 dark:text-amber-200 border border-amber-500/50 shadow-sm",
    bossStage: 30,
    bossName: "The Grand Pantheon Final Boss",
  },
];

export const QuizGauntletMode: React.FC<QuizGauntletModeProps> = ({ onBackToHub, onProfileUpdated }) => {
  // Gauntlet State
  const [currentStage, setCurrentStage] = useState<number>(1);
  const [lives, setLives] = useState<number>(3);
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [highestStreak, setHighestStreak] = useState<number>(0);
  const [currentQuestion, setCurrentQuestion] = useState<QuizQuestion | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswerRevealed, setIsAnswerRevealed] = useState<boolean>(false);
  const [secondsRemaining, setSecondsRemaining] = useState<number>(25);
  const [isGameOver, setIsGameOver] = useState<boolean>(false);
  const [isVictory, setIsVictory] = useState<boolean>(false);
  const [showDossier, setShowDossier] = useState<boolean>(false);
  const [categoryBreakdown, setCategoryBreakdown] = useState<Record<string, { correct: number; total: number }>>({});

  // Gauntlet Enhancements: Boss, Power-Ups, Logs, Checkpoints
  const [isBossStage, setIsBossStage] = useState<boolean>(false);
  const [bossTitle, setBossTitle] = useState<string | undefined>(undefined);
  const [bossRewardClaimed, setBossRewardClaimed] = useState<boolean>(false);
  const [eliminatedOptions, setEliminatedOptions] = useState<number[]>([]);
  const [varUsesRemaining, setVarUsesRemaining] = useState<number>(2);
  const [extraTimeUsesRemaining, setExtraTimeUsesRemaining] = useState<number>(2);
  const [scoutClueUsesRemaining, setScoutClueUsesRemaining] = useState<number>(2);
  const [scoutClueActive, setScoutClueActive] = useState<boolean>(false);
  const [questionLog, setQuestionLog] = useState<QuestionLogItem[]>([]);
  const [showRoadmapModal, setShowRoadmapModal] = useState<boolean>(false);
  const [showReviewArchive, setShowReviewArchive] = useState<boolean>(false);
  const [expandedReviewIndex, setExpandedReviewIndex] = useState<number | null>(null);
  const [highestCheckpointReached, setHighestCheckpointReached] = useState<number>(1);
  const [hasUsedCheckpointThisRun, setHasUsedCheckpointThisRun] = useState<boolean>(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const gameOverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const handleTimeOutRef = useRef<() => void>(() => {});
  const handleSelectOptionRef = useRef<(idx: number) => void>(() => {});
  const handleNextStageRef = useRef<() => void>(() => {});
  const usedQuestionIds = useRef<Set<string>>(new Set());

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (gameOverTimerRef.current) clearTimeout(gameOverTimerRef.current);
    };
  }, []);

  // Determine current tier config
  const currentTierConfig = STAGE_TIER_MAPPING.find(
    (m) => currentStage >= m.min && currentStage <= m.max
  ) || STAGE_TIER_MAPPING[0];

  // Update checkpoints
  useEffect(() => {
    if (currentStage >= 21 && highestCheckpointReached < 21) {
      setHighestCheckpointReached(21);
    } else if (currentStage >= 11 && highestCheckpointReached < 11) {
      setHighestCheckpointReached(11);
    }
  }, [currentStage, highestCheckpointReached]);

  // Load question for a given stage using QuizEngine's calibrated generator
  const loadQuestionForStage = useCallback((stage: number) => {
    const generated = QuizEngine.generateGauntletStageQuestion(stage, usedQuestionIds.current);

    // Double-check duplication
    let q = generated.question;
    let attempts = 0;
    while (usedQuestionIds.current.has(q.id) && attempts < 6) {
      const reGen = QuizEngine.generateGauntletStageQuestion(stage, usedQuestionIds.current);
      q = reGen.question;
      attempts++;
    }

    usedQuestionIds.current.add(q.id);
    setCurrentQuestion(q);
    setIsBossStage(generated.isBoss);
    setBossTitle(generated.bossTitle);
    setBossRewardClaimed(false);
    setSelectedOption(null);
    setIsAnswerRevealed(false);
    setShowDossier(false);
    setEliminatedOptions([]);
    setScoutClueActive(false);
    setSecondsRemaining(generated.baseTimerSeconds);
  }, []);

  // Initialize Gauntlet run
  useEffect(() => {
    AntiDuplicationEngine.resetSession();
    usedQuestionIds.current.clear();
    loadQuestionForStage(1);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [loadQuestionForStage]);

  // Countdown timer
  useEffect(() => {
    if (isAnswerRevealed || isGameOver || isVictory) return;

    timerRef.current = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          handleTimeOutRef.current();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isAnswerRevealed, isGameOver, isVictory, currentQuestion]);

  // Time Out Handler
  const handleTimeOut = () => {
    if (isAnswerRevealed || !currentQuestion) return;

    setIsAnswerRevealed(true);
    setSelectedOption(-1); // timeout indicator

    const nextLives = lives - 1;
    setLives(nextLives);
    setStreak(0);

    updateCategoryStat(currentQuestion.category, false);

    // Record question in log
    setQuestionLog((prev) => [
      ...prev,
      {
        stage: currentStage,
        question: currentQuestion,
        selectedOption: -1,
        isCorrect: false,
        pointsEarned: 0,
        isBoss: isBossStage,
      },
    ]);

    // Save to user profile
    const profile = QuizProgressionEngine.getUserProfile();
    QuizProgressionEngine.recordAnswer(profile, currentQuestion.category, false, 0);
    if (onProfileUpdated) onProfileUpdated();

    if (nextLives <= 0) {
      if (gameOverTimerRef.current) clearTimeout(gameOverTimerRef.current);
      gameOverTimerRef.current = setTimeout(() => setIsGameOver(true), 1800);
    }
  };
  handleTimeOutRef.current = handleTimeOut;

  // Option selection
  const handleSelectOption = (idx: number) => {
    if (isAnswerRevealed || !currentQuestion || eliminatedOptions.includes(idx)) return;

    if (timerRef.current) clearInterval(timerRef.current);

    setSelectedOption(idx);
    setIsAnswerRevealed(true);

    const isCorrect = idx === currentQuestion.correctIndex;
    updateCategoryStat(currentQuestion.category, isCorrect);

    let pointsEarned = 0;

    if (isCorrect) {
      const multiplier = Math.min(4, 1 + (streak + 1) * 0.25);
      const speedBonus = Math.round(secondsRemaining * 6);
      const stageBasePoints = currentStage * 45;
      const bossBonus = isBossStage ? 250 : 0;
      pointsEarned = Math.round((stageBasePoints + speedBonus + bossBonus) * multiplier);

      setScore((prev) => prev + pointsEarned);
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      if (nextStreak > highestStreak) setHighestStreak(nextStreak);

      // Boss reward: Gain +1 life (up to 4 max)
      if (isBossStage && !bossRewardClaimed) {
        setBossRewardClaimed(true);
        setLives((prev) => Math.min(4, prev + 1));
      }

      // Save progression IQ
      const profile = QuizProgressionEngine.getUserProfile();
      QuizProgressionEngine.recordAnswer(profile, currentQuestion.category, true, pointsEarned);
      if (onProfileUpdated) onProfileUpdated();
    } else {
      const nextLives = lives - 1;
      setLives(nextLives);
      setStreak(0);

      const profile = QuizProgressionEngine.getUserProfile();
      QuizProgressionEngine.recordAnswer(profile, currentQuestion.category, false, 0);
      if (onProfileUpdated) onProfileUpdated();

      if (nextLives <= 0) {
        if (gameOverTimerRef.current) clearTimeout(gameOverTimerRef.current);
        gameOverTimerRef.current = setTimeout(() => setIsGameOver(true), 1800);
      }
    }

    // Record question in log
    setQuestionLog((prev) => [
      ...prev,
      {
        stage: currentStage,
        question: currentQuestion,
        selectedOption: idx,
        isCorrect,
        pointsEarned,
        isBoss: isBossStage,
      },
    ]);
  };

  // Power-Up 1: VAR Elimination (Removes 2 incorrect options)
  const handleUseVar = () => {
    if (varUsesRemaining <= 0 || isAnswerRevealed || !currentQuestion || eliminatedOptions.length > 0) return;

    const wrongIndices = [0, 1, 2, 3].filter((i) => i !== currentQuestion.correctIndex);
    const shuffledWrong = [...wrongIndices].sort(() => Math.random() - 0.5);
    const toEliminate = shuffledWrong.slice(0, 2);

    setEliminatedOptions(toEliminate);
    setVarUsesRemaining((prev) => prev - 1);
  };

  // Power-Up 2: Extra Time (+10 seconds)
  const handleUseExtraTime = () => {
    if (extraTimeUsesRemaining <= 0 || isAnswerRevealed) return;
    setSecondsRemaining((prev) => prev + 10);
    setExtraTimeUsesRemaining((prev) => prev - 1);
  };

  // Power-Up 3: Tactical Scout Briefing
  const handleUseScoutClue = () => {
    if (scoutClueUsesRemaining <= 0 || isAnswerRevealed || scoutClueActive) return;
    setScoutClueActive(true);
    setScoutClueUsesRemaining((prev) => prev - 1);
  };

  // Category breakdown helper
  const updateCategoryStat = (cat: string, isCorrect: boolean) => {
    setCategoryBreakdown((prev) => {
      const existing = prev[cat] || { correct: 0, total: 0 };
      return {
        ...prev,
        [cat]: {
          correct: existing.correct + (isCorrect ? 1 : 0),
          total: existing.total + 1,
        },
      };
    });
  };

  const recordRunCompletion = useCallback(
    (won: boolean, stageReached: number) => {
      const profile = QuizProgressionEngine.getUserProfile();
      const usedAnyLifeline =
        varUsesRemaining < 2 || extraTimeUsesRemaining < 2 || scoutClueUsesRemaining < 2;
      const existingAchievements = profile.achievements || [];
      const nextAchievements =
        won && !usedAnyLifeline && !existingAchievements.includes("pure_purist")
          ? [...existingAchievements, "pure_purist"]
          : existingAchievements;

      QuizProgressionEngine.saveUserProfile({
        ...profile,
        gamesPlayed: (profile.gamesPlayed || 0) + 1,
        gamesWon: (profile.gamesWon || 0) + (won ? 1 : 0),
        highestLevelReached: Math.max(profile.highestLevelReached || 1, stageReached),
        achievements: nextAchievements,
      });
      if (onProfileUpdated) onProfileUpdated();
    },
    [varUsesRemaining, extraTimeUsesRemaining, scoutClueUsesRemaining, onProfileUpdated]
  );

  // Advance to next stage or finish gauntlet
  const handleNextStage = () => {
    if (currentStage >= TOTAL_STAGES) {
      recordRunCompletion(true, TOTAL_STAGES);
      setIsVictory(true);
      return;
    }

    const next = currentStage + 1;
    setCurrentStage(next);
    loadQuestionForStage(next);
  };

  // Restart from Stage 1
  const handleRestartFull = () => {
    if (gameOverTimerRef.current) {
      clearTimeout(gameOverTimerRef.current);
      gameOverTimerRef.current = null;
    }
    setCurrentStage(1);
    setLives(3);
    setScore(0);
    setStreak(0);
    setHighestStreak(0);
    setIsGameOver(false);
    setIsVictory(false);
    setCategoryBreakdown({});
    setVarUsesRemaining(2);
    setExtraTimeUsesRemaining(2);
    setScoutClueUsesRemaining(2);
    setQuestionLog([]);
    setHighestCheckpointReached(1);
    setHasUsedCheckpointThisRun(false);
    usedQuestionIds.current.clear();
    loadQuestionForStage(1);
  };

  // Resume from unlocked Checkpoint (Stage 11 or 21)
  const handleResumeFromCheckpoint = (checkpointStage: number) => {
    if (gameOverTimerRef.current) {
      clearTimeout(gameOverTimerRef.current);
      gameOverTimerRef.current = null;
    }
    setHasUsedCheckpointThisRun(true);
    setCurrentStage(checkpointStage);
    setLives(2); // Resume with 2 fresh lives
    setStreak(0);
    setIsGameOver(false);
    setIsVictory(false);
    loadQuestionForStage(checkpointStage);
  };

  // Record game-over run stats once when transitioning to Game Over
  useEffect(() => {
    if (isGameOver) {
      recordRunCompletion(false, currentStage);
    }
  }, [isGameOver, currentStage, recordRunCompletion]);

  handleSelectOptionRef.current = handleSelectOption;
  handleNextStageRef.current = handleNextStage;

  // Scoped keyboard shortcuts: 1-4 / A-D select option, Enter/Space advances stage, Escape closes roadmap
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;

      if (e.key === "Escape") {
        if (showRoadmapModal) setShowRoadmapModal(false);
        return;
      }

      if (showRoadmapModal || isGameOver || isVictory || !currentQuestion) return;

      if (!isAnswerRevealed) {
        const keyMap: Record<string, number> = { "1": 0, "2": 1, "3": 2, "4": 3, a: 0, b: 1, c: 2, d: 3 };
        const mapped = keyMap[e.key.toLowerCase()];
        if (mapped !== undefined && mapped < currentQuestion.options.length && !eliminatedOptions.includes(mapped)) {
          e.preventDefault();
          handleSelectOptionRef.current(mapped);
        }
      } else if (lives > 0 && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        handleNextStageRef.current();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showRoadmapModal, isGameOver, isVictory, currentQuestion, isAnswerRevealed, eliminatedOptions, lives]);

  // Calculate run grade
  const calculateGrade = () => {
    if (isVictory && lives >= 3) return "S+";
    if (isVictory) return "S";
    if (currentStage >= 25) return "A";
    if (currentStage >= 18) return "B";
    if (currentStage >= 10) return "C";
    return "D";
  };

  // Render Game Over / Victory Summary
  if (isGameOver || isVictory) {
    const grade = calculateGrade();
    const canResumeCheckpoint =
      !isVictory &&
      highestCheckpointReached > 1 &&
      currentStage >= highestCheckpointReached &&
      !hasUsedCheckpointThisRun;

    return (
      <div className="w-full max-w-4xl mx-auto p-3 sm:p-6 space-y-6 animate-fadeIn pb-10">
        <div className="paper-bg border border-[var(--border-color)] rounded-3xl p-5 sm:p-10 text-center space-y-6 shadow-2xl relative overflow-hidden">
          {/* Top Icon Fanfare */}
          <div className="inline-flex items-center justify-center w-20 h-20 sm:w-24 sm:h-24 rounded-full paper-darker border border-[var(--border-color)] shadow-inner relative">
            {isVictory ? (
              <Trophy className="w-10 h-10 sm:w-12 sm:h-12 text-amber-600 dark:text-amber-400 animate-bounce" />
            ) : (
              <ShieldCheck className="w-10 h-10 sm:w-12 sm:h-12 text-rose-600 dark:text-rose-400" />
            )}
            {isVictory && (
              <Sparkles className="w-6 h-6 text-amber-500 dark:text-yellow-300 absolute -top-1 -right-1 animate-spin" />
            )}
          </div>

          <div>
            <h2 className="text-2xl sm:text-4xl font-black font-display text-[var(--text-primary)] tracking-tight">
              {isVictory ? "GAUNTLET CONQUERED!" : "GAUNTLET RUN TERMINATED"}
            </h2>
            <p className="text-[var(--text-muted)] text-sm sm:text-base mt-2 max-w-lg mx-auto">
              {isVictory
                ? "Incredible feat! You have mastered all 30 stages across every era of football history and defeated the Grand Pantheon."
                : `You pushed all the way to Stage ${currentStage} (${currentTierConfig.label}).`}
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 max-w-2xl mx-auto">
            <div className="p-3.5 sm:p-4 paper-darker border border-[var(--border-color)] rounded-2xl">
              <span className="text-[11px] uppercase font-semibold text-[var(--text-muted)]">Final Rank</span>
              <div className="text-2xl sm:text-3xl font-black text-amber-700 dark:text-amber-400 mt-1">{grade}</div>
            </div>
            <div className="p-3.5 sm:p-4 paper-darker border border-[var(--border-color)] rounded-2xl">
              <span className="text-[11px] uppercase font-semibold text-[var(--text-muted)]">Total Score</span>
              <div className="text-2xl sm:text-3xl font-black text-emerald-700 dark:text-emerald-400 mt-1">{score} IQ</div>
            </div>
            <div className="p-3.5 sm:p-4 paper-darker border border-[var(--border-color)] rounded-2xl">
              <span className="text-[11px] uppercase font-semibold text-[var(--text-muted)]">Stages Cleared</span>
              <div className="text-2xl sm:text-3xl font-black text-blue-700 dark:text-blue-400 mt-1">
                {isVictory ? 30 : Math.max(0, currentStage - 1)} / 30
              </div>
            </div>
            <div className="p-3.5 sm:p-4 paper-darker border border-[var(--border-color)] rounded-2xl">
              <span className="text-[11px] uppercase font-semibold text-[var(--text-muted)]">Max Streak</span>
              <div className="text-2xl sm:text-3xl font-black text-purple-700 dark:text-purple-400 mt-1">{highestStreak} 🔥</div>
            </div>
          </div>

          {/* Category breakdown */}
          <div className="border-t border-[var(--border-color)] pt-6 max-w-xl mx-auto text-left">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-3 flex items-center justify-between">
              <span>Category Accuracy Matrix</span>
              <span className="text-[11px] text-[var(--text-faint)] font-normal">{questionLog.length} questions answered</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {Object.entries(categoryBreakdown).map(([cat, stat]) => {
                const pct = Math.round((stat.correct / stat.total) * 100);
                return (
                  <div
                    key={cat}
                    className="flex items-center justify-between text-xs py-2 px-3 paper-darker rounded-xl border border-[var(--border-color)]"
                  >
                    <span className="capitalize text-[var(--text-secondary)] font-medium truncate mr-2">
                      {cat.replace(/_/g, " ")}
                    </span>
                    <span
                      className={`font-mono font-bold shrink-0 ${
                        pct >= 70
                          ? "text-emerald-700 dark:text-emerald-400"
                          : pct >= 40
                          ? "text-amber-700 dark:text-amber-400"
                          : "text-rose-700 dark:text-rose-400"
                      }`}
                    >
                      {stat.correct}/{stat.total} ({pct}%)
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-center gap-3 pt-4">
            {canResumeCheckpoint && (
              <button
                type="button"
                onClick={() => handleResumeFromCheckpoint(highestCheckpointReached)}
                className="min-h-[44px] px-5 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl transition flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/25 cursor-pointer"
              >
                <Flag className="w-4 h-4 text-amber-200 shrink-0" />
                <span>Resume Checkpoint (Stage {highestCheckpointReached})</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleRestartFull}
              className="min-h-[44px] px-6 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl transition flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 shrink-0" />
              <span>{canResumeCheckpoint ? "Full Restart (Stage 1)" : "Run Gauntlet Again"}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowReviewArchive(!showReviewArchive)}
              className="min-h-[44px] px-5 py-3 paper-darker hover:bg-[var(--bg-tertiary)] text-[var(--text-primary)] font-medium rounded-xl transition flex items-center justify-center gap-2 border border-[var(--border-color)] cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
              <span>{showReviewArchive ? "Hide Question Archive" : "Review Question Archive"}</span>
            </button>

            <button
              type="button"
              onClick={onBackToHub}
              className="min-h-[44px] px-5 py-3 bg-[var(--bg-primary)] hover:paper-darker text-[var(--text-muted)] hover:text-[var(--text-primary)] font-medium rounded-xl transition flex items-center justify-center gap-2 border border-[var(--border-color)] cursor-pointer"
            >
              <Home className="w-4 h-4 shrink-0" />
              <span>Return to Hub</span>
            </button>
          </div>

          {/* Question Archive Review Panel */}
          {showReviewArchive && questionLog.length > 0 && (
            <div className="border-t border-[var(--border-color)] pt-6 text-left max-w-2xl mx-auto space-y-3">
              <h4 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-700 dark:text-amber-400" />
                Gauntlet Question Log ({questionLog.length})
              </h4>
              <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                {questionLog.map((logItem, idx) => {
                  const isExpanded = expandedReviewIndex === idx;
                  return (
                    <div
                      key={idx}
                      className="p-3 paper-darker rounded-xl border border-[var(--border-color)] text-xs space-y-2"
                    >
                      <button
                        type="button"
                        className="w-full flex items-center justify-between gap-2 text-left min-h-[36px] cursor-pointer"
                        onClick={() => setExpandedReviewIndex(isExpanded ? null : idx)}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 ${
                              logItem.isCorrect
                                ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30"
                                : "bg-rose-500/20 text-rose-700 dark:text-rose-400 border border-rose-500/30"
                            }`}
                          >
                            {logItem.isCorrect ? <Check className="w-3 h-3" /> : "✕"}
                          </span>
                          <span className="font-bold text-[var(--text-secondary)] shrink-0">St.{logItem.stage}</span>
                          {logItem.isBoss && (
                            <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-800 dark:text-amber-300 text-[10px] font-bold shrink-0">
                              BOSS
                            </span>
                          )}
                          <span className="text-[var(--text-muted)] truncate">{logItem.question.question}</span>
                        </div>
                        <div className="flex items-center gap-2 text-[var(--text-muted)] shrink-0">
                          <span className="font-mono text-emerald-700 dark:text-emerald-400">+{logItem.pointsEarned} IQ</span>
                          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="pt-2 border-t border-[var(--border-color)] space-y-2 text-[var(--text-secondary)] text-xs">
                          <p className="font-medium text-[var(--text-primary)]">{logItem.question.question}</p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                            {logItem.question.options.map((opt, oIdx) => {
                              const isCorrectOpt = oIdx === logItem.question.correctIndex;
                              const isSelectedOpt = oIdx === logItem.selectedOption;
                              return (
                                <div
                                  key={oIdx}
                                  className={`p-2 rounded-lg border flex items-center justify-between gap-2 ${
                                    isCorrectOpt
                                      ? "bg-emerald-500/15 border-emerald-500/50 text-emerald-800 dark:text-emerald-300 font-semibold"
                                      : isSelectedOpt
                                      ? "bg-rose-500/15 border-rose-500/50 text-rose-800 dark:text-rose-300"
                                      : "bg-[var(--bg-primary)] border-[var(--border-color)] text-[var(--text-muted)]"
                                  }`}
                                >
                                  <span>
                                    {String.fromCharCode(65 + oIdx)}. {opt}
                                  </span>
                                  {isCorrectOpt && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />}
                                  {isSelectedOpt && !isCorrectOpt && <XCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0" />}
                                </div>
                              );
                            })}
                          </div>
                          <p className="text-[var(--text-muted)] italic bg-[var(--bg-primary)] p-2.5 rounded-lg border border-[var(--border-color)]">
                            {logItem.question.explanation}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (!currentQuestion) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-amber-500"></div>
      </div>
    );
  }

  const streakMultiplier = Math.min(4, 1 + streak * 0.25);

  return (
    <div className={`w-full max-w-4xl mx-auto p-3 sm:p-6 space-y-4 sm:space-y-6 animate-fadeIn ${isAnswerRevealed && lives > 0 ? "pb-24 sm:pb-6" : "pb-8 sm:pb-6"}`}>
      {/* Top Navigation & Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 paper-bg border border-[var(--border-color)] p-2.5 sm:p-4 rounded-2xl shadow-lg">
        <button
          type="button"
          onClick={onBackToHub}
          className="min-h-[44px] flex items-center gap-1.5 sm:gap-2 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] transition px-3 py-2 rounded-xl paper-darker border border-[var(--border-color)] cursor-pointer"
        >
          <Home className="w-4 h-4 shrink-0" />
          <span className="hidden sm:inline">Exit Gauntlet</span>
          <span className="sm:hidden">Exit</span>
        </button>

        {/* Current Tier Badge & Roadmap Button */}
        <button
          type="button"
          onClick={() => setShowRoadmapModal(true)}
          className={`min-h-[44px] flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl border text-[11px] sm:text-xs font-bold uppercase tracking-wider transition hover:scale-[1.02] cursor-pointer ${currentTierConfig.color}`}
          title="Click to view full 30-Stage Roadmap"
        >
          <MapPin className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate max-w-[125px] sm:max-w-none">{currentTierConfig.label}</span>
          <ChevronRight className="w-3 h-3 opacity-60 shrink-0" />
        </button>

        {/* Lives Counter with Max Capacity Indicator */}
        <div className="min-h-[40px] flex items-center gap-1 sm:gap-1.5 paper-darker px-2.5 sm:px-3 py-1.5 rounded-xl border border-[var(--border-color)]">
          <span className="text-[11px] sm:text-xs font-bold text-[var(--text-muted)] uppercase mr-0.5 sm:mr-1 hidden sm:inline">Lives:</span>
          {[...Array(4)].map((_, i) => (
            <Heart
              key={i}
              className={`w-3.5 h-3.5 sm:w-4 sm:h-4 transition-all duration-300 ${
                i < lives ? "text-rose-500 fill-rose-500 scale-100" : "text-[var(--text-faint)] scale-75 opacity-30"
              }`}
            />
          ))}
        </div>

        {/* Streak Multiplier */}
        <div className="min-h-[40px] flex items-center gap-1 sm:gap-1.5 bg-amber-500/10 border border-amber-500/35 px-2.5 sm:px-3 py-1.5 rounded-xl text-amber-700 dark:text-amber-400 text-[11px] sm:text-xs font-bold">
          <Flame className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          <span>{streak}</span>
          <span className="hidden sm:inline">Streak</span>
          {streak > 1 && (
            <span className="bg-amber-500/20 px-1.5 py-0.5 rounded text-[10px] text-amber-800 dark:text-amber-300 font-mono">
              x{streakMultiplier.toFixed(1)}
            </span>
          )}
        </div>

        {/* Total Score */}
        <div className="min-h-[40px] flex items-center gap-1.5 paper-darker px-2.5 sm:px-3 py-1.5 rounded-xl border border-[var(--border-color)] text-emerald-700 dark:text-emerald-400 font-mono tabular-nums font-bold text-[11px] sm:text-xs">
          <Sparkles className="w-3.5 h-3.5 shrink-0" />
          <span>{score} IQ</span>
        </div>
      </div>

      {/* Stage Roadmap Progress Bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-muted)] gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-[var(--text-primary)] font-bold">Stage {currentStage} of {TOTAL_STAGES}</span>
            {isBossStage && (
              <span className="text-amber-700 dark:text-amber-300 text-[10px] font-extrabold uppercase tracking-wider">
                · Boss Stage
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => setShowRoadmapModal(true)}
            className="min-h-[36px] text-xs text-amber-700 dark:text-amber-400 hover:underline font-semibold cursor-pointer shrink-0"
          >
            View Roadmap Map
          </button>
        </div>

        <div className="w-full paper-darker h-3 rounded-full overflow-hidden border border-[var(--border-color)] p-0.5 flex">
          <div
            className="bg-gradient-to-r from-emerald-500 via-amber-500 to-rose-500 h-full transition-all duration-500 rounded-full"
            style={{ width: `${(currentStage / TOTAL_STAGES) * 100}%` }}
          />
        </div>

        {/* Mini Stage Ticker */}
        <div className="flex justify-between text-[10px] font-mono text-[var(--text-muted)] px-1">
          <span>St.1</span>
          <span className="text-emerald-700 dark:text-emerald-400 font-semibold">St.5 👑</span>
          <span className="text-blue-700 dark:text-blue-400 font-semibold">St.10 👑</span>
          <span className="text-amber-700 dark:text-amber-400 font-semibold">St.15 👑</span>
          <span className="text-purple-700 dark:text-purple-400 font-semibold">St.20 👑</span>
          <span className="text-rose-700 dark:text-rose-400 font-semibold">St.25 👑</span>
          <span className="text-amber-800 dark:text-yellow-400 font-bold">St.30 ⚡</span>
        </div>
      </div>

      {/* Boss Stage Fanfare Banner */}
      {isBossStage && (
        <div className="p-3.5 sm:p-4 bg-gradient-to-r from-amber-500/15 via-purple-500/15 to-amber-500/15 border-2 border-amber-500/50 rounded-2xl flex items-center justify-between gap-3 sm:gap-4 shadow-md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center shrink-0">
              <Crown className="w-5 h-5 sm:w-6 sm:h-6 text-amber-700 dark:text-amber-300" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-black text-amber-800 dark:text-amber-300 tracking-wide uppercase">
                {bossTitle || "Boss Milestone Encounter"}
              </h4>
              <p className="text-xs text-[var(--text-secondary)]">
                Clear this stage to earn <strong className="text-emerald-700 dark:text-emerald-400">+1 Extra Life</strong> and <strong className="text-amber-700 dark:text-amber-400">+250 Bonus IQ</strong>!
              </p>
            </div>
          </div>
          <Zap className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 hidden sm:block" />
        </div>
      )}

      {/* Power-Ups Lifeline Bar */}
      <div className="grid grid-cols-3 gap-2">
        {/* VAR Lifeline */}
        <button
          type="button"
          onClick={handleUseVar}
          disabled={varUsesRemaining <= 0 || isAnswerRevealed || eliminatedOptions.length > 0}
          className={`min-h-[44px] p-2 sm:p-2.5 rounded-xl border flex items-center justify-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-bold transition ${
            varUsesRemaining > 0 && !isAnswerRevealed && eliminatedOptions.length === 0
              ? "paper-bg hover:paper-darker border-blue-500/40 text-blue-700 dark:text-blue-300 hover:border-blue-500 cursor-pointer shadow-sm"
              : "paper-darker border-[var(--border-color)] text-[var(--text-faint)] opacity-45 cursor-not-allowed"
          }`}
          title="Eliminates 2 incorrect options"
        >
          <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-600 dark:text-blue-400 shrink-0" />
          <span className="truncate">VAR 50:50 ({varUsesRemaining})</span>
        </button>

        {/* Extra Time Lifeline */}
        <button
          type="button"
          onClick={handleUseExtraTime}
          disabled={extraTimeUsesRemaining <= 0 || isAnswerRevealed}
          className={`min-h-[44px] p-2 sm:p-2.5 rounded-xl border flex items-center justify-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-bold transition ${
            extraTimeUsesRemaining > 0 && !isAnswerRevealed
              ? "paper-bg hover:paper-darker border-emerald-500/40 text-emerald-700 dark:text-emerald-300 hover:border-emerald-500 cursor-pointer shadow-sm"
              : "paper-darker border-[var(--border-color)] text-[var(--text-faint)] opacity-45 cursor-not-allowed"
          }`}
          title="Adds +10 seconds to the clock"
        >
          <Hourglass className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span className="truncate">+10s ({extraTimeUsesRemaining})</span>
        </button>

        {/* Tactical Clue Lifeline */}
        <button
          type="button"
          onClick={handleUseScoutClue}
          disabled={scoutClueUsesRemaining <= 0 || isAnswerRevealed || scoutClueActive}
          className={`min-h-[44px] p-2 sm:p-2.5 rounded-xl border flex items-center justify-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-bold transition ${
            scoutClueUsesRemaining > 0 && !isAnswerRevealed && !scoutClueActive
              ? "paper-bg hover:paper-darker border-amber-500/40 text-amber-800 dark:text-amber-300 hover:border-amber-500 cursor-pointer shadow-sm"
              : "paper-darker border-[var(--border-color)] text-[var(--text-faint)] opacity-45 cursor-not-allowed"
          }`}
          title="Reveals a strategic tactical scout clue"
        >
          <Lightbulb className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <span className="truncate">Clue ({scoutClueUsesRemaining})</span>
        </button>
      </div>

      {/* Scout Clue Card if Active */}
      {scoutClueActive && currentQuestion.dossier && (
        <div className="p-3.5 bg-amber-500/10 border border-amber-500/35 rounded-xl text-xs text-[var(--text-primary)] flex items-start gap-2.5 animate-fadeIn">
          <Lightbulb className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div>
            <strong className="text-amber-800 dark:text-amber-300">Scout Tactical Clue:</strong>{" "}
            {currentQuestion.dossier.facts && currentQuestion.dossier.facts.length > 0
              ? currentQuestion.dossier.facts[0]
              : currentQuestion.historicalContext || "Focus on the player's primary active era and tournament records."}
          </div>
        </div>
      )}

      {/* Main Question Card */}
      <div className="paper-bg border border-[var(--border-color)] rounded-3xl p-4 sm:p-8 space-y-5 sm:space-y-6 shadow-xl relative overflow-hidden">
        {/* Timer & Category Bar */}
        <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[var(--text-muted)] border-b border-[var(--border-color)] pb-3.5">
          <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap min-w-0">
            <span className="capitalize px-2.5 py-1 rounded-lg paper-darker text-[var(--text-primary)] border border-[var(--border-color)] font-bold">
              {currentQuestion.category.replace(/_/g, " ")}
            </span>
            <span className="text-[var(--text-faint)]">•</span>
            <span className="text-[var(--text-muted)] font-mono">Era: {currentQuestion.era}</span>
            <span className="text-[var(--text-faint)] hidden sm:inline">•</span>
            <span className="text-[var(--text-muted)] font-medium hidden sm:inline">
              Difficulty: <span className="capitalize text-[var(--text-primary)] font-semibold">{currentQuestion.difficulty}</span>
            </span>
          </div>

          <div
            className={`flex items-center gap-1.5 font-mono tabular-nums font-bold text-sm px-3 py-1 rounded-xl paper-darker border shrink-0 ${
              secondsRemaining <= 5
                ? "text-rose-700 dark:text-rose-400 border-rose-500/50 bg-rose-500/10 animate-pulse"
                : secondsRemaining <= 10
                ? "text-amber-700 dark:text-amber-400 border-amber-500/40"
                : "text-emerald-700 dark:text-emerald-400 border-emerald-500/40"
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>{secondsRemaining}s</span>
          </div>
        </div>

        {/* Question Text */}
        <div className="py-1 sm:py-2">
          <h3 className="text-base sm:text-xl font-extrabold font-display text-[var(--text-primary)] leading-relaxed">
            {currentQuestion.question}
          </h3>
        </div>

        {/* Multiple Choice Options */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          {currentQuestion.options.map((opt, idx) => {
            const isEliminated = eliminatedOptions.includes(idx);
            let optionStyles = "paper-darker hover:bg-[var(--bg-tertiary)] border-[var(--border-color)] text-[var(--text-primary)]";

            if (isEliminated) {
              optionStyles = "bg-[var(--bg-primary)] border-[var(--border-color)] text-[var(--text-faint)] line-through opacity-30 cursor-not-allowed";
            } else if (isAnswerRevealed) {
              if (idx === currentQuestion.correctIndex) {
                optionStyles = "bg-emerald-500/15 border-emerald-500/80 text-emerald-800 dark:text-emerald-300 font-semibold shadow-sm";
              } else if (idx === selectedOption) {
                optionStyles = "bg-rose-500/15 border-rose-500/80 text-rose-800 dark:text-rose-300 font-semibold";
              } else {
                optionStyles = "paper-darker border-[var(--border-color)] text-[var(--text-muted)] opacity-55";
              }
            }

            return (
              <button
                type="button"
                key={idx}
                disabled={isAnswerRevealed || isEliminated}
                onClick={() => handleSelectOption(idx)}
                className={`min-h-[56px] p-3.5 sm:p-4 rounded-2xl border text-left text-sm font-medium transition-all duration-200 flex items-center justify-between gap-3 ${optionStyles} ${
                  !isAnswerRevealed && !isEliminated ? "hover:border-amber-500/60 hover:shadow-md cursor-pointer active:scale-[0.99]" : ""
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-7 h-7 rounded-xl paper-bg border border-[var(--border-color)] flex items-center justify-center text-xs font-bold text-[var(--text-muted)] shrink-0">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="leading-snug">{opt}</span>
                </div>

                {isAnswerRevealed && idx === currentQuestion.correctIndex && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                )}
                {isAnswerRevealed && idx === selectedOption && idx !== currentQuestion.correctIndex && (
                  <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* Feedback Banner & Next Stage Button */}
        {isAnswerRevealed && (
          <div className="space-y-4 pt-4 border-t border-[var(--border-color)] animate-fadeIn">
            <div
              className={`p-4 rounded-2xl border flex items-start gap-3.5 ${
                selectedOption === currentQuestion.correctIndex
                  ? "bg-emerald-500/10 border-emerald-500/35 text-emerald-800 dark:text-emerald-300"
                  : "bg-rose-500/10 border-rose-500/35 text-rose-800 dark:text-rose-300"
              }`}
            >
              {selectedOption === currentQuestion.correctIndex ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              )}
              <div className="space-y-1 text-xs sm:text-sm">
                <p className="font-bold">
                  {selectedOption === currentQuestion.correctIndex
                    ? `Correct! (+${Math.round(
                        (currentStage * 45 + secondsRemaining * 6 + (isBossStage ? 250 : 0)) * streakMultiplier
                      )} IQ)${isBossStage ? " • 👑 BOSS DEFEATED: +1 Extra Life!" : ""}`
                    : selectedOption === -1
                    ? "Time Expired! You lost 1 life."
                    : `Incorrect! You lost 1 life. (Correct: ${currentQuestion.options[currentQuestion.correctIndex]})`}
                </p>
                <p className="text-[var(--text-secondary)] text-xs leading-relaxed">
                  {currentQuestion.explanation}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setShowDossier(!showDossier)}
                className="min-h-[44px] px-4 py-2.5 rounded-xl paper-darker hover:bg-[var(--bg-tertiary)] text-xs font-semibold text-[var(--text-primary)] border border-[var(--border-color)] flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400 shrink-0" />
                <span>{showDossier ? "Hide Historical Dossier" : "View Historical Dossier"}</span>
              </button>

              {lives > 0 && (
                <button
                  type="button"
                  onClick={handleNextStage}
                  className="hidden sm:flex min-h-[44px] px-7 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-sm items-center justify-center gap-2 transition shadow-lg shadow-amber-500/20 cursor-pointer active:scale-95"
                >
                  <span>{currentStage < TOTAL_STAGES ? `Proceed to Stage ${currentStage + 1}` : "Claim Complete Gauntlet Victory"}</span>
                  <ChevronRight className="w-4 h-4 shrink-0" />
                </button>
              )}
            </div>

            {/* Historical Dossier Expansion */}
            {showDossier && currentQuestion.dossier && (
              <div className="p-4 sm:p-5 bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl space-y-3 text-xs text-[var(--text-secondary)] animate-fadeIn">
                <div className="font-bold text-amber-700 dark:text-amber-400 text-sm flex items-center gap-2">
                  <Award className="w-4 h-4 shrink-0" />
                  <span>{currentQuestion.dossier.title}</span>
                </div>
                {currentQuestion.historicalContext && (
                  <p className="italic text-[var(--text-muted)] border-l-2 border-amber-500/50 pl-3">
                    {currentQuestion.historicalContext}
                  </p>
                )}
                {currentQuestion.dossier.facts && currentQuestion.dossier.facts.length > 0 && (
                  <ul className="list-disc list-inside space-y-1 text-[var(--text-secondary)] pl-1">
                    {currentQuestion.dossier.facts.map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                )}
                {currentQuestion.dossier.legacyImpact && (
                  <p className="text-[var(--text-muted)] text-[11px] pt-1">
                    <strong className="text-[var(--text-primary)]">Legacy Impact:</strong> {currentQuestion.dossier.legacyImpact}
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Mobile Sticky Action Bar when ready to advance */}
      {isAnswerRevealed && lives > 0 && (
        <div className="sticky-mobile-bar sm:hidden flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowDossier(!showDossier)}
            className="min-h-[44px] px-3.5 rounded-xl paper-darker border border-[var(--border-color)] text-[var(--text-primary)] text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-amber-700 dark:text-amber-400" />
            <span>Dossier</span>
          </button>
          <button
            type="button"
            onClick={handleNextStage}
            className="flex-1 min-h-[44px] px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-md cursor-pointer"
          >
            <span>{currentStage < TOTAL_STAGES ? `Stage ${currentStage + 1}` : "Claim Victory"}</span>
            <ChevronRight className="w-4 h-4 shrink-0" />
          </button>
        </div>
      )}

      {/* Roadmap Map Modal */}
      {showRoadmapModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="paper-bg border border-[var(--border-color)] rounded-t-3xl sm:rounded-3xl p-5 sm:p-8 max-w-2xl w-full space-y-5 shadow-2xl relative max-h-[90dvh] sm:max-h-[85vh] overflow-y-auto pb-safe">
            <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-4">
              <div className="flex items-center gap-2.5">
                <Trophy className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                <h3 className="text-base sm:text-lg font-black font-display text-[var(--text-primary)]">Gauntlet Stage Roadmap</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowRoadmapModal(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] text-sm font-bold rounded-xl paper-darker border border-[var(--border-color)] cursor-pointer"
                aria-label="Close Roadmap"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              {STAGE_TIER_MAPPING.map((tier, tIdx) => {
                const isCurrentTier = currentStage >= tier.min && currentStage <= tier.max;
                const isPastTier = currentStage > tier.max;

                return (
                  <div
                    key={tIdx}
                    className={`p-3.5 sm:p-4 rounded-2xl border transition ${
                      isCurrentTier
                        ? "paper-darker border-amber-500/60 shadow-md"
                        : isPastTier
                        ? "paper-bg border-[var(--border-color)] text-[var(--text-muted)]"
                        : "bg-[var(--bg-primary)] border-[var(--border-color)] opacity-65"
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 mb-2">
                      <div className="flex items-center flex-wrap gap-1.5">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${tier.badgeBg}`}>
                          {tier.label}
                        </span>
                        {tier.min === 11 && (
                          <span className="text-[10px] bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 px-2 py-0.5 rounded border border-indigo-500/30 font-semibold">
                            🚩 Checkpoint 1
                          </span>
                        )}
                        {tier.min === 21 && (
                          <span className="text-[10px] bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 px-2 py-0.5 rounded border border-indigo-500/30 font-semibold">
                            🚩 Checkpoint 2
                          </span>
                        )}
                      </div>
                      <span className="text-xs font-mono text-amber-700 dark:text-amber-400 font-bold">
                        👑 {tier.bossName} (St.{tier.bossStage})
                      </span>
                    </div>

                    {/* Stage Nodes in this Tier */}
                    <div className="grid grid-cols-5 gap-1.5 sm:gap-2 pt-2">
                      {Array.from({ length: 5 }, (_, i) => {
                        const stageNum = tier.min + i;
                        const isCleared = currentStage > stageNum;
                        const isCurrent = currentStage === stageNum;
                        const isBoss = stageNum === tier.bossStage;

                        let nodeStyle = "paper-bg border-[var(--border-color)] text-[var(--text-muted)]";
                        if (isCleared) {
                          nodeStyle = "bg-emerald-500/15 border-emerald-500/50 text-emerald-800 dark:text-emerald-300 font-bold";
                        } else if (isCurrent) {
                          nodeStyle = "bg-amber-500 border-amber-400 text-slate-950 font-black shadow-md scale-[1.03]";
                        }

                        return (
                          <div
                            key={stageNum}
                            className={`p-1.5 sm:p-2 rounded-xl border text-center text-xs flex flex-col items-center justify-center transition ${nodeStyle}`}
                          >
                            <span className="text-[9px] sm:text-[10px] uppercase opacity-75">{isBoss ? "Boss" : "St"}</span>
                            <span className="font-mono text-xs">{stageNum}</span>
                            {isCleared && <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400 mt-0.5" />}
                            {isBoss && !isCleared && <Crown className="w-3 h-3 text-amber-600 dark:text-amber-400 mt-0.5" />}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => setShowRoadmapModal(false)}
                className="min-h-[44px] w-full sm:w-auto px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl transition cursor-pointer"
              >
                Close Roadmap
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
