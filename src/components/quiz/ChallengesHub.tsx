import React, { useState, useEffect, useRef } from "react";
import {
  QuizUserProfile,
  ChallengeRunPreset,
  ChallengeRunPresetConfig,
  ChallengeRunSummary,
  RunStep,
  WhoAmIItem,
  CareerPathItem,
  MissingLinkItem,
  StatComparisonItem,
  HigherLowerItem,
  TransferQuizItem,
  QuizQuestion,
  TypingPrompt,
  QuestionDossier,
} from "../../types/quiz";
import { CHALLENGE_RUN_PRESETS, QUIZ_CHALLENGES, TYPING_PROMPTS } from "../../data/quizDatabase";
import { QuizEngine, calculateFootballIQRank, saveQuizProfile, getRankProgress } from "../../engine/QuizEngine";
import { PostQuestionDossier } from "./PostQuestionDossier";
import { QuizHowToPlayModal } from "./QuizHowToPlayModal";
import { CareerTimelineVisualizer } from "./CareerViewVisualizer";
import { scrollAppTo } from "../../utils/scroll";
import {
  ArrowLeft,
  Flame,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Clock,
  RotateCcw,
  Trophy,
  Award,
  Zap,
  TrendingUp,
  TrendingDown,
  Compass,
  Play,
  Shield,
  Search,
  ChevronRight,
  Star,
  Check,
  X,
  Share2,
  Calendar,
  Layers,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface Props {
  userProfile: QuizUserProfile;
  onUpdateProfile: (updated: QuizUserProfile) => void;
  onBackToHub: () => void;
}

const getDifficultyColor = (tier: string) => {
  switch (tier) {
    case "ROOKIE": return "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/35";
    case "FAN": return "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/35";
    case "EXPERT": return "bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-500/35";
    case "ANALYST": return "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/35";
    case "HISTORIAN": return "bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/35";
    case "LEGENDARY": return "bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/35";
    default: return "bg-[var(--bg-tertiary)] text-[var(--text-muted)] border-[var(--border-color)]";
  }
};

export function ChallengesHub({ userProfile, onUpdateProfile, onBackToHub }: Props) {
  // Navigation: "SELECT_RUN" | "ACTIVE_RUN" | "RUN_SUMMARY"
  const [viewState, setViewState] = useState<"SELECT_RUN" | "ACTIVE_RUN" | "RUN_SUMMARY">("SELECT_RUN");
  const [activePreset, setActivePreset] = useState<ChallengeRunPresetConfig>(CHALLENGE_RUN_PRESETS[0]);

  // Active Run State
  const [runSteps, setRunSteps] = useState<RunStep[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [runScore, setRunScore] = useState(0);
  const [runStreak, setRunStreak] = useState(0);
  const [maxRunStreak, setMaxRunStreak] = useState(0);
  const [strikesRemaining, setStrikesRemaining] = useState(3);
  const [runStartTime, setRunStartTime] = useState<number>(0);
  const [runSummary, setRunSummary] = useState<ChallengeRunSummary | null>(null);
  const [showHowToPlay, setShowHowToPlay] = useState(false);
  const [showQuitConfirmModal, setShowQuitConfirmModal] = useState(false);
  const [reviewDossier, setReviewDossier] = useState<QuestionDossier | null>(null);

  // Step Interaction States
  const [stepAnswered, setStepAnswered] = useState(false);
  const [stepIsCorrect, setStepIsCorrect] = useState<boolean | null>(null);
  const [stepPointsGained, setStepPointsGained] = useState(0);
  const [activeDossier, setActiveDossier] = useState<QuestionDossier | null>(null);

  // Sub-game specific temporary states
  const [whoAmIRevealedCount, setWhoAmIRevealedCount] = useState(1);
  const [whoAmISelected, setWhoAmISelected] = useState<string | null>(null);

  const [careerPathSelected, setCareerPathSelected] = useState<string | null>(null);
  const [missingLinkSelected, setMissingLinkSelected] = useState<number | null>(null);
  const [statCompAnswered, setStatCompAnswered] = useState<"A" | "B" | null>(null);
  const [transferSelected, setTransferSelected] = useState<number | null>(null);
  const [standardQuizSelected, setStandardQuizSelected] = useState<number | null>(null);

  // Typing state
  const [typingFound, setTypingFound] = useState<string[]>([]);
  const [typingInput, setTypingInput] = useState("");
  const [typingTimeLeft, setTypingTimeLeft] = useState(60);
  const [isTypingActive, setIsTypingActive] = useState(false);
  const [typingCombo, setTypingCombo] = useState(0);
  const [lastFoundName, setLastFoundName] = useState<string | null>(null);
  const earnedEagleEyeRef = useRef<boolean>(false);
  const typingFoundRef = useRef<string[]>([]);
  const survivalTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    typingFoundRef.current = typingFound;
  }, [typingFound]);

  useEffect(() => {
    return () => {
      if (survivalTimeoutRef.current) clearTimeout(survivalTimeoutRef.current);
    };
  }, []);

  // Scroll stabilization: Whenever step changes or view state changes, scroll smoothly to the top of the container
  useEffect(() => {
    scrollAppTo({ top: 0, behavior: "instant" });
  }, [currentStepIndex, viewState]);

  // Escape-key dismissal for active modals
  useEffect(() => {
    if (!showHowToPlay && !showQuitConfirmModal && !reviewDossier) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (reviewDossier) setReviewDossier(null);
        else if (showQuitConfirmModal) setShowQuitConfirmModal(false);
        else if (showHowToPlay) setShowHowToPlay(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showHowToPlay, showQuitConfirmModal, reviewDossier]);

  // Start a new Run
  const handleStartRun = (preset: ChallengeRunPresetConfig) => {
    if (survivalTimeoutRef.current) {
      clearTimeout(survivalTimeoutRef.current);
      survivalTimeoutRef.current = null;
    }
    setActivePreset(preset);
    const steps = QuizEngine.generateChallengeRun(preset);
    setRunSteps(steps);
    setCurrentStepIndex(0);
    setRunScore(0);
    setRunStreak(0);
    setMaxRunStreak(0);
    setStrikesRemaining(3);
    earnedEagleEyeRef.current = false;
    setRunStartTime(Date.now());
    setViewState("ACTIVE_RUN");
    resetStepUIState(steps[0]);
  };

  // Reset UI inputs for a new step
  const resetStepUIState = (step?: RunStep) => {
    setStepAnswered(false);
    setStepIsCorrect(null);
    setStepPointsGained(0);
    setActiveDossier(null);

    setWhoAmIRevealedCount(1);
    setWhoAmISelected(null);
    setCareerPathSelected(null);
    setMissingLinkSelected(null);
    setStatCompAnswered(null);
    setTransferSelected(null);
    setStandardQuizSelected(null);

    // Typing reset
    if (step && step.mode === "TYPING_CHALLENGE") {
      const prompt: TypingPrompt = step.data;
      typingFoundRef.current = [];
      setTypingFound([]);
      setTypingInput("");
      setTypingTimeLeft(prompt?.timeLimitSeconds || 60);
      setIsTypingActive(true);
      setTypingCombo(0);
      setLastFoundName(null);
    } else {
      setIsTypingActive(false);
    }
  };

  // Typing timer
  useEffect(() => {
    let timer: any;
    if (isTypingActive && typingTimeLeft > 0 && !stepAnswered) {
      timer = setInterval(() => {
        setTypingTimeLeft((prev) => {
          if (prev <= 1) {
            handleTypingFinish();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isTypingActive, typingTimeLeft, stepAnswered]);

  const handleTypingFinish = () => {
    setIsTypingActive(false);
    const step = runSteps[currentStepIndex];
    const prompt: TypingPrompt = step?.data;
    const totalPossible = prompt?.acceptedAnswers?.length || 10;
    const foundCount = typingFoundRef.current.length;
    const isSuccess = foundCount >= Math.ceil(totalPossible * 0.35); // 35% threshold to pass sprint
    const points = foundCount * 140 + (foundCount === totalPossible ? 600 : 0);

    completeStep(isSuccess, points, {
      title: `${prompt.title} • Sprint Finished (${foundCount}/${totalPossible})`,
      facts: [
        `Found ${foundCount} of ${totalPossible} target answers (${Math.round((foundCount / totalPossible) * 100)}%).`,
        `Answers included: ${prompt.acceptedAnswers.slice(0, 6).join(", ")}...`,
      ],
      legacyImpact: "Demonstrates rapid memory recall under high-speed tournament conditions.",
    });
  };

  // Text normalization helper for typing matching
  const normalizeText = (str: string) => {
    return str
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "") // remove accents
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, "") // remove punctuation
      .trim();
  };

  const handleTypingInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawVal = e.target.value;
    setTypingInput(rawVal);
    const step = runSteps[currentStepIndex];
    const prompt: TypingPrompt = step?.data;
    if (!prompt || !isTypingActive) return;

    const normInput = normalizeText(rawVal);
    if (!normInput || normInput.length < 2) return;

    // Common nickname / club / nation aliases
    const ALIAS_MAP: Record<string, string[]> = {
      "cr7": ["cristiano ronaldo", "ronaldo"],
      "r9": ["ronaldo", "ronaldo nazario"],
      "zizou": ["zinedine zidane", "zidane"],
      "dinho": ["ronaldinho"],
      "sheva": ["andriy shevchenko", "shevchenko"],
      "kaka": ["kaka", "kaká"],
      "pele": ["pele", "pelé"],
      "modric": ["luka modric", "modric"],
      "benzema": ["karim benzema", "benzema"],
      "lewa": ["robert lewandowski", "lewandowski"],
      "bappe": ["kylian mbappe", "mbappe"],
      "mbappe": ["kylian mbappe", "mbappe"],
      "haaland": ["erling haaland", "haaland"],
      "kdb": ["kevin de bruyne", "de bruyne"],
      "man utd": ["manchester united", "man utd"],
      "man city": ["manchester city", "man city"],
      "real": ["real madrid"],
      "barca": ["barcelona", "fc barcelona"],
      "juve": ["juventus"],
      "bvb": ["borussia dortmund"],
      "psg": ["paris saint-germain", "psg"],
      "inter": ["inter milan", "internazionale"],
      "bayern": ["bayern munich", "bayern"]
    };

    const expandedInputAliases = ALIAS_MAP[normInput] || [normInput];

    const match = prompt.acceptedAnswers.find((ans) => {
      const normAns = normalizeText(ans);
      const nameParts = normAns.split(/\s+/).filter(Boolean);

      return expandedInputAliases.some((input) => {
        // 1. Exact full text match (e.g. "lionel messi", "cristiano ronaldo")
        if (input === normAns) return true;

        // 2. Matches any single complete word (e.g. first name "lionel" or last name "messi")
        if (nameParts.some((part) => part.length >= 2 && part === input)) return true;

        // 3. Matches compound combinations (e.g. "van dijk", "de bruyne", "del piero", "van basten", "van nistelrooy", "di maria")
        if (nameParts.length >= 2) {
          for (let start = 0; start < nameParts.length; start++) {
            for (let end = start + 1; end <= nameParts.length; end++) {
              const combo = nameParts.slice(start, end).join(" ");
              if (combo.length >= 2 && combo === input) return true;
            }
          }
        }

        // 4. Starts with or ends with full word boundary
        if (input.length >= 4 && (normAns.startsWith(input + " ") || normAns.endsWith(" " + input))) return true;

        return false;
      });
    });

    if (match && !typingFoundRef.current.includes(match)) {
      const nextFound = [...typingFoundRef.current, match];
      typingFoundRef.current = nextFound;
      setTypingFound(nextFound);
      setTypingInput("");
      setTypingCombo((prev) => prev + 1);
      setLastFoundName(match);

      if (nextFound.length === prompt.acceptedAnswers.length) {
        setIsTypingActive(false);
        const points = nextFound.length * 160 + 600;
        completeStep(true, points, {
          title: `${prompt.title} • 100% PERFECT SPRINT!`,
          facts: [
            `Named all ${prompt.acceptedAnswers.length} entries before the timer expired!`,
            `Flawless historical encyclopedic recall.`,
          ],
          legacyImpact: "Achieved maximum score on high-speed typing gauntlet.",
        });
      }
    }
  };

  // Submit & Record Step Result
  const completeStep = (correct: boolean, points: number, dossier?: QuestionDossier) => {
    if (stepAnswered) return;
    setStepAnswered(true);
    setStepIsCorrect(correct);
    
    const currentStepItem = runSteps[currentStepIndex];
    let difficultyBonus = 1.0;
    if (currentStepItem?.difficultyParams) {
      difficultyBonus = 0.8 + (currentStepItem.difficultyParams.baseDifficultyScore / 100) * 1.2;
    }

    // Multiplier based on combo streak & difficulty
    const streakMultiplier = correct ? Math.min(2.5, 1 + runStreak * 0.15) : 1;
    const finalPoints = correct ? Math.round(points * streakMultiplier * difficultyBonus) : 0;
    setStepPointsGained(finalPoints);

    const nextScore = runScore + finalPoints;
    const nextStreak = correct ? runStreak + 1 : 0;
    const nextMaxStreak = Math.max(maxRunStreak, nextStreak);

    setRunScore(nextScore);
    setRunStreak(nextStreak);
    setMaxRunStreak(nextMaxStreak);

    if (dossier) {
      setActiveDossier(dossier);
    }

    // Update current step record
    const updatedSteps = [...runSteps];
    updatedSteps[currentStepIndex] = {
      ...updatedSteps[currentStepIndex],
      isCorrect: correct,
      scoreEarned: finalPoints,
    };
    setRunSteps(updatedSteps);

    // Handle Survival strikes
    if (activePreset.id === "SURVIVAL_RUN" && !correct) {
      const nextStrikes = strikesRemaining - 1;
      setStrikesRemaining(nextStrikes);
      if (nextStrikes <= 0) {
        // Game Over in Survival
        if (survivalTimeoutRef.current) clearTimeout(survivalTimeoutRef.current);
        survivalTimeoutRef.current = setTimeout(
          () => finishRun(updatedSteps, nextScore, nextMaxStreak),
          1500,
        );
        return;
      }
    }
  };

  // Advance to Next Step or Finish Run
  const handleNextStep = () => {
    if (currentStepIndex + 1 < runSteps.length) {
      const nextIdx = currentStepIndex + 1;
      setCurrentStepIndex(nextIdx);
      resetStepUIState(runSteps[nextIdx]);
    } else {
      finishRun(runSteps, runScore, maxRunStreak);
    }
  };

  // Finish Run & Generate Rating Summary
  const finishRun = (steps: RunStep[], finalScore: number, finalMaxStreak: number) => {
    const elapsedSeconds = Math.round((Date.now() - runStartTime) / 1000);
    const summary = QuizEngine.calculateRunSummary(
      activePreset,
      steps,
      finalScore,
      finalMaxStreak,
      elapsedSeconds
    );
    setRunSummary(summary);

    // Update Profile safely with synced counters
    const nextIQ = (userProfile.footballIQ || 0) + summary.iqEarned;
    const prevAnswered = Math.max(userProfile.totalAnswered || 0, userProfile.totalQuestionsAnswered || 0);
    const prevCorrect = Math.max(userProfile.totalCorrect || 0, userProfile.totalQuestionsCorrect || 0);
    const prevBestStreak = Math.max(userProfile.bestStreak || 0, userProfile.highestStreak || 0);
    const nextAnswered = prevAnswered + steps.length;
    const nextCorrect = prevCorrect + summary.correctCount;
    const nextBestStreak = Math.max(prevBestStreak, finalMaxStreak);
    const existingAchievements = userProfile.achievements || [];
    const nextAchievements =
      earnedEagleEyeRef.current && !existingAchievements.includes("eagle_eye")
        ? [...existingAchievements, "eagle_eye"]
        : existingAchievements;

    const updatedProfile: QuizUserProfile = {
      ...userProfile,
      footballIQ: nextIQ,
      rank: calculateFootballIQRank(nextIQ),
      gamesPlayed: (userProfile.gamesPlayed || 0) + 1,
      gamesWon: (userProfile.gamesWon || 0) + (summary.accuracyPercentage >= 50 ? 1 : 0),
      totalAnswered: nextAnswered,
      totalQuestionsAnswered: nextAnswered,
      totalCorrect: nextCorrect,
      totalQuestionsCorrect: nextCorrect,
      bestStreak: nextBestStreak,
      highestStreak: nextBestStreak,
      unlockedCards: Array.from(new Set([...(userProfile.unlockedCards || []), ...(summary.unlockedRewards.cards || [])])),
      unlockedBadges: Array.from(new Set([...(userProfile.unlockedBadges || []), ...(summary.unlockedRewards.badges || [])])),
      unlockedExhibits: Array.from(new Set([...(userProfile.unlockedExhibits || []), ...(summary.unlockedRewards.museumRelics || [])])),
      achievements: nextAchievements,
    };

    saveQuizProfile(updatedProfile);
    onUpdateProfile(updatedProfile);
    setViewState("RUN_SUMMARY");
  };

  // --- STEP HANDLERS ---

  // 1. Who Am I handler
  const handleWhoAmIGuess = (guess: string) => {
    const step = runSteps[currentStepIndex];
    const item: WhoAmIItem = step.data;
    if (!item || whoAmISelected) return;

    setWhoAmISelected(guess);
    const correct = guess === item.correctAnswer;
    if (correct && whoAmIRevealedCount <= 2) {
      earnedEagleEyeRef.current = true;
    }
    const gained = correct ? Math.max(250, 1000 - (whoAmIRevealedCount - 1) * 140) : 0;
    completeStep(correct, gained, item.revealDossier);
  };

  // 2. Career Path handler
  const handleCareerPathGuess = (guess: string) => {
    const step = runSteps[currentStepIndex];
    const item: CareerPathItem = step.data;
    if (!item || careerPathSelected) return;

    setCareerPathSelected(guess);
    const correct = guess === item.correctAnswer;
    const gained = correct ? 600 : 0;
    completeStep(correct, gained, item.dossier);
  };

  // 3. Missing Link handler
  const handleMissingLinkGuess = (optIndex: number) => {
    const step = runSteps[currentStepIndex];
    const item: MissingLinkItem = step.data;
    if (!item || missingLinkSelected !== null) return;

    setMissingLinkSelected(optIndex);
    const correct = optIndex === item.correctIndex;
    const gained = correct ? 650 : 0;
    completeStep(correct, gained, item.dossier);
  };

  // 4. Stat Comparison handler
  const handleStatCompGuess = (choice: "A" | "B") => {
    const step = runSteps[currentStepIndex];
    const item: StatComparisonItem = step.data;
    if (!item || statCompAnswered) return;

    setStatCompAnswered(choice);
    const correct = choice === item.correctPlayer;
    const gained = correct ? 500 : 0;

    completeStep(correct, gained, {
      title: `${item.statCategory} • Official Stat Verdict`,
      facts: [
        `${item.playerA.name}: ${item.playerA.statValue} ${item.playerA.statLabel} (${item.playerA.club})`,
        `${item.playerB.name}: ${item.playerB.statValue} ${item.playerB.statLabel} (${item.playerB.club})`,
        item.explanation,
      ],
      legacyImpact: "Verified statistical breakdown from historical competition archives.",
    });
  };

  // 5. Higher or Lower handler
  const handleHigherLowerGuess = (guessedHigher: boolean) => {
    const step = runSteps[currentStepIndex];
    const item: HigherLowerItem = step.data;
    if (!step || stepAnswered) return;

    const correct = guessedHigher === item.isHigher;
    const gained = correct ? 450 : 0;

    completeStep(correct, gained, {
      title: `${item.playerName} vs ${item.comparisonTarget.playerName}`,
      facts: [
        `${item.playerName}: ${item.statValue} ${item.statUnit}`,
        `${item.comparisonTarget.playerName}: ${item.comparisonTarget.statValue} ${item.statUnit}`,
        item.explanation,
      ],
      legacyImpact: "Verified from historical competition records.",
    });
  };

  // 6. Transfer Quiz handler
  const handleTransferGuess = (idx: number) => {
    const step = runSteps[currentStepIndex];
    const item: TransferQuizItem = step.data;
    if (!item || transferSelected !== null) return;

    setTransferSelected(idx);
    const correct = idx === item.correctIndex;
    const gained = correct ? 550 : 0;
    completeStep(correct, gained, item.dossier);
  };

  // 7. Standard 4-Option Quiz Question handler
  const handleStandardQuizGuess = (idx: number) => {
    const step = runSteps[currentStepIndex];
    const item: QuizQuestion = step.data;
    if (!item || standardQuizSelected !== null) return;

    setStandardQuizSelected(idx);
    const correct = idx === item.correctIndex;
    const difficultyMultiplier =
      item.difficulty === "legendary" ? 900 : item.difficulty === "hard" ? 700 : item.difficulty === "medium" ? 500 : 350;
    const gained = correct ? difficultyMultiplier : 0;
    completeStep(correct, gained, item.dossier);
  };

  // ==========================================
  // VIEW 1: RUN SELECTION HUB
  // ==========================================
  if (viewState === "SELECT_RUN") {
    return (
      <div className="space-y-6 w-full pb-12">
        {/* Top Hub Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[var(--border-color)] pb-4">
          <button
            type="button"
            onClick={onBackToHub}
            className="min-h-[44px] flex items-center gap-2 px-3.5 py-2 rounded-xl paper-darker border border-[var(--border-color)] text-xs font-bold text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:paper-bg transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>Quiz Main Menu</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowHowToPlay(true)}
              className="min-h-[44px] px-3 py-2 rounded-xl paper-bg border border-[var(--border-color)] text-xs font-bold text-[var(--text-secondary)] hover:text-amber-700 dark:hover:text-amber-400 hover:border-amber-500/40 transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
              <span className="hidden sm:inline">How to Play</span>
            </button>

            <div className="min-h-[44px] px-3.5 py-2 rounded-xl paper-bg border border-amber-500/35 text-amber-800 dark:text-amber-400 text-xs font-bold flex items-center gap-1.5 shadow-sm">
              <Trophy className="w-3.5 h-3.5 shrink-0" />
              <span>IQ: {userProfile.footballIQ.toLocaleString()} ({userProfile.rank})</span>
            </div>
          </div>
        </div>

        {/* Hero Banner */}
        <div className="p-5 sm:p-8 rounded-3xl paper-bg border-2 border-amber-500/30 relative overflow-hidden space-y-3 shadow-xl">
          <div className="flex items-center flex-wrap gap-2 text-[11px] font-mono font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400">
            <Trophy className="w-3.5 h-3.5 shrink-0" />
            <span>Football Legacy Challenge Gauntlets</span>
            <span aria-hidden="true">·</span>
            <span className="text-[var(--text-secondary)]">10 Tactical Disciplines</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black font-display tracking-tight text-[var(--text-primary)]">
            CHALLENGE EXPEDITION RUNS
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-2xl leading-relaxed">
            Embark on procedural challenge gauntlets combining detective mystery clues, complete club timelines, head-to-head stat battles, and transfer valuations. Complete each run to earn official ratings, Football IQ ranks, and museum relics!
          </p>
        </div>

        {/* Featured Ultimate Run: The Grand Football Gauntlet */}
        <div className="p-5 sm:p-6 rounded-3xl paper-bg border-2 border-amber-500/50 relative overflow-hidden bg-gradient-to-br from-amber-500/10 via-[var(--bg-secondary)] to-orange-500/10 shadow-2xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center flex-wrap gap-2">
                <span className="text-2xl">👑</span>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500 text-slate-950 text-[10px] font-black uppercase tracking-wider">
                  Featured Marathon
                </span>
                <span className="text-xs font-mono text-[var(--text-muted)]">10 Progressive Stages</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black font-display text-[var(--text-primary)]">
                The Grand Football Gauntlet
              </h3>
              <p className="text-xs text-[var(--text-secondary)] max-w-xl">
                The supreme test of football intellect. Rotates across Detective Clues, Career Journeys, Stat Battles, Transfer Valuation, and Historical Heritage with combo multipliers and comprehensive end-of-run IQ ratings.
              </p>
            </div>

            <button
              type="button"
              onClick={() => handleStartRun(CHALLENGE_RUN_PRESETS[0])}
              className="min-h-[48px] px-6 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-sm uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 transition-all hover:scale-[1.02] shrink-0 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-slate-950 shrink-0" />
              <span>Start Gauntlet Run</span>
            </button>
          </div>
        </div>

        {/* Specialized Challenge Run Grid */}
        <div className="space-y-3">
          <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-2">
            <Layers className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
            <span>Specialized Gauntlet Runs</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {CHALLENGE_RUN_PRESETS.slice(1).map((preset) => (
              <button
                type="button"
                key={preset.id}
                onClick={() => handleStartRun(preset)}
                className="p-5 rounded-3xl paper-bg border border-[var(--border-color)] hover:border-amber-500/50 transition-all cursor-pointer flex flex-col justify-between gap-4 group hover:-translate-y-0.5 shadow-md text-left"
              >
                <div className="space-y-2.5 w-full">
                  <div className="flex items-center justify-between">
                    <span className="text-3xl group-hover:scale-110 transition-transform">{preset.icon}</span>
                    <span className="px-2 py-0.5 rounded-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-[10px] font-mono font-bold text-[var(--text-muted)]">
                      {preset.length} Stages
                    </span>
                  </div>

                  <div>
                    <h4 className="text-base font-black font-display text-[var(--text-primary)] group-hover:text-amber-700 dark:group-hover:text-amber-400 transition-colors">
                      {preset.title}
                    </h4>
                    <p className="text-[11px] text-amber-700 dark:text-amber-400 font-mono font-bold">{preset.subtitle}</p>
                  </div>

                  <p className="text-xs text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
                    {preset.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-[var(--border-color)] flex items-center justify-between text-xs font-bold w-full">
                  <span className="text-[10px] font-mono uppercase text-[var(--text-muted)]">
                    Difficulty: {preset.difficulty}
                  </span>
                  <span className="text-amber-700 dark:text-amber-400 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    Start Run <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Individual Challenge Modes Quick-Play Selector */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-2">
              <Compass className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
              <span>Solo Discipline Training (10 Modes)</span>
            </h3>
            <span className="text-[11px] font-mono text-[var(--text-muted)]">
              Play any single game directly
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {QUIZ_CHALLENGES.map((challenge) => {
              const singleModePreset: ChallengeRunPresetConfig = {
                id: `SOLO_${challenge.id}`,
                title: challenge.title,
                subtitle: challenge.subtitle,
                description: challenge.description,
                icon: challenge.icon,
                badge: challenge.badge,
                length: challenge.id === "TYPING_CHALLENGE" ? 1 : 5,
                difficulty: challenge.difficulty,
                color: challenge.color,
                modesIncluded: [challenge.id],
              };

              return (
                <button
                  type="button"
                  key={challenge.id}
                  onClick={() => handleStartRun(singleModePreset)}
                  className="min-h-[116px] p-4 rounded-2xl paper-bg border border-[var(--border-color)] hover:border-amber-500/50 transition-all flex flex-col items-center text-center gap-2 group hover:-translate-y-0.5 shadow-sm active:scale-95 cursor-pointer"
                >
                  <span className="text-3xl group-hover:scale-110 transition-transform">
                    {challenge.icon}
                  </span>
                  <div className="w-full">
                    <span className="text-xs font-black font-display text-[var(--text-primary)] group-hover:text-amber-700 dark:group-hover:text-amber-400 transition-colors line-clamp-1 block">
                      {challenge.title}
                    </span>
                    <span className="text-[10px] font-mono text-[var(--text-muted)] block mt-0.5">
                      {challenge.badge}
                    </span>
                  </div>
                  <span className="mt-1 px-2 py-0.5 rounded-full bg-[var(--bg-tertiary)] text-[9px] font-mono font-bold text-amber-800 dark:text-amber-400 border border-[var(--border-color)] group-hover:border-amber-500/40">
                    Play Solo
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {showHowToPlay && (
          <QuizHowToPlayModal
            defaultTab="CHALLENGES"
            onClose={() => setShowHowToPlay(false)}
          />
        )}
      </div>
    );
  }

  // ==========================================
  // VIEW 3: RUN SUMMARY & RATING BREAKDOWN
  // ==========================================
  if (viewState === "RUN_SUMMARY" && runSummary) {
    return (
      <div className="w-full space-y-6 pb-12">
        {/* Celebration Header */}
        <div className="p-6 sm:p-10 rounded-3xl paper-bg border-2 border-amber-500/50 text-center space-y-4 shadow-2xl relative overflow-hidden bg-gradient-to-b from-amber-500/10 to-transparent">
          <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-widest text-amber-800 dark:text-amber-400">
            <Award className="w-4 h-4 shrink-0" />
            <span>Run Completed · Official Evaluation</span>
          </div>

          <h2 className="text-2xl sm:text-5xl font-black font-display text-[var(--text-primary)]">
            {runSummary.runTitle}
          </h2>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 pt-2">
            {/* Grade Badge */}
            <div className="flex items-center gap-3 px-6 py-3 rounded-2xl bg-amber-500 text-slate-950 shadow-lg">
              <span className="text-3xl sm:text-4xl font-black font-display">{runSummary.grade}</span>
              <div className="text-left">
                <span className="text-[10px] font-black uppercase tracking-wider block opacity-80">Final Grade</span>
                <span className="text-xs sm:text-sm font-black">{runSummary.rankTitle}</span>
              </div>
            </div>

            {/* Score & IQ Gain */}
            <div className="text-center sm:text-left space-y-0.5">
              <div className="text-2xl sm:text-3xl font-black font-mono text-amber-700 dark:text-amber-400">
                {runSummary.totalScore.toLocaleString()} PTS
              </div>
              <div className="text-xs font-mono text-emerald-700 dark:text-emerald-400 font-bold">
                +{runSummary.iqEarned.toLocaleString()} Football IQ Points Earned
              </div>
            </div>
          </div>
        </div>

        {/* Run Analytics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-4 rounded-2xl paper-bg border border-[var(--border-color)] text-center space-y-1">
            <span className="text-[10px] font-mono text-[var(--text-muted)] uppercase block">Accuracy</span>
            <span className="text-xl font-black font-mono text-emerald-700 dark:text-emerald-400">
              {runSummary.accuracyPercentage}%
            </span>
            <span className="text-[10px] text-[var(--text-secondary)] block">
              {runSummary.correctCount} / {runSummary.totalSteps} Solved
            </span>
          </div>

          <div className="p-4 rounded-2xl paper-bg border border-[var(--border-color)] text-center space-y-1">
            <span className="text-[10px] font-mono text-[var(--text-muted)] uppercase block">Max Streak</span>
            <span className="text-xl font-black font-mono text-orange-700 dark:text-orange-400">
              {runSummary.maxStreak}x
            </span>
            <span className="text-[10px] text-[var(--text-secondary)] block">In a row</span>
          </div>

          <div className="p-4 rounded-2xl paper-bg border border-[var(--border-color)] text-center space-y-1">
            <span className="text-[10px] font-mono text-[var(--text-muted)] uppercase block">Run Duration</span>
            <span className="text-xl font-black font-mono text-blue-700 dark:text-blue-400">
              {Math.floor(runSummary.timeTotalSeconds / 60)}m {runSummary.timeTotalSeconds % 60}s
            </span>
            <span className="text-[10px] text-[var(--text-secondary)] block">Total time</span>
          </div>

          <div className="p-4 rounded-2xl paper-bg border border-[var(--border-color)] text-center space-y-1">
            <span className="text-[10px] font-mono text-[var(--text-muted)] uppercase block">Player Rank</span>
            <span className="text-lg sm:text-xl font-black font-display text-amber-700 dark:text-amber-400 truncate block">
              {userProfile.rank}
            </span>
            <span className="text-[10px] text-[var(--text-secondary)] block">Global IQ Rank</span>
          </div>
        </div>

        {/* Live Rank Progress Banner */}
        {(() => {
          const rankInfo = getRankProgress(userProfile.footballIQ);
          return (
            <div className="p-4 sm:p-5 rounded-2xl paper-bg border border-amber-500/30 space-y-2.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{rankInfo.currentTier.icon}</span>
                  <div>
                    <span className="font-mono text-[10px] text-[var(--text-muted)] uppercase block">Prestige Status</span>
                    <span className="font-black text-sm text-[var(--text-primary)]">
                      {userProfile.rank} • {userProfile.footballIQ.toLocaleString()} IQ
                    </span>
                  </div>
                </div>

                <div className="text-left sm:text-right font-mono">
                  <span className="text-[11px] text-[var(--text-muted)] block">
                    {rankInfo.nextTier ? `Next Rank: ${rankInfo.nextTier.rank}` : "Max Rank Reached"}
                  </span>
                  <span className="text-xs font-bold text-amber-700 dark:text-amber-400">
                    {rankInfo.nextTier ? `${rankInfo.pointsToNext.toLocaleString()} IQ needed (${rankInfo.progressPercent}%)` : "Immortal Legend"}
                  </span>
                </div>
              </div>

              <div className="w-full h-2.5 rounded-full bg-[var(--bg-primary)] border border-[var(--border-color)] overflow-hidden p-0.5">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-500 to-yellow-400 transition-all duration-500"
                  style={{ width: `${rankInfo.progressPercent}%` }}
                />
              </div>
            </div>
          );
        })()}

        {/* Stage-by-Stage Performance & Dossier Review */}
        <div className="p-4 sm:p-6 rounded-3xl paper-bg border border-[var(--border-color)] space-y-4 shadow-md">
          <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-3 gap-2">
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 flex items-center gap-2">
              <Zap className="w-4 h-4 shrink-0" /> Stage Performance Breakdown
            </h3>
            <span className="text-[11px] font-mono text-[var(--text-muted)] shrink-0">
              {runSteps.filter((s) => s.isCorrect).length} of {runSteps.length} Passed
            </span>
          </div>

          <div className="space-y-2.5">
            {runSteps.map((step, idx) => {
              const rawDossier = step.data?.dossier || step.data?.revealDossier;
              const dossier: QuestionDossier = rawDossier || {
                title: `${step.title} • Stage ${idx + 1} Performance Dossier`,
                facts: [
                  `Challenge Mode: ${step.badge}`,
                  `Target Focus: ${step.subtitle || step.title}`,
                  step.data?.correctAnswer ? `Official Correct Target: ${step.data.correctAnswer}` : "",
                  step.data?.question ? `Scenario: "${step.data.question}"` : "",
                  step.data?.explanation ? step.data.explanation : `Points Earned: +${step.scoreEarned?.toLocaleString() || 0} PTS`,
                ].filter(Boolean),
                legacyImpact: step.isCorrect
                  ? "Flawlessly solved under tournament pressure. Tactical intuition verified."
                  : "Archival record updated. Review the match context for future gauntlets.",
              };

              return (
                <div
                  key={idx}
                  className={`p-3.5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                    step.isCorrect
                      ? "bg-emerald-500/5 border-emerald-500/30"
                      : "bg-rose-500/5 border-rose-500/30"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-7 h-7 rounded-xl flex items-center justify-center font-mono text-xs font-black shrink-0 ${
                        step.isCorrect
                          ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border border-emerald-500/40"
                          : "bg-rose-500/20 text-rose-700 dark:text-rose-400 border border-rose-500/40"
                      }`}
                    >
                      {step.isCorrect ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center flex-wrap gap-1.5">
                        <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-800 dark:text-amber-400 font-bold">
                          Stage {idx + 1} • {step.badge}
                        </span>
                        {step.difficultyParams && (
                          <span className={`text-[9px] font-mono uppercase px-1.5 py-0.5 rounded border ${getDifficultyColor(step.difficultyParams.tier)}`}>
                            {step.difficultyParams.tier}
                          </span>
                        )}
                      </div>
                      <h4 className="text-xs font-black font-display text-[var(--text-primary)] mt-0.5">
                        {step.title}: {step.subtitle}
                      </h4>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                    <span className="text-xs font-mono font-bold text-amber-700 dark:text-amber-400">
                      +{step.scoreEarned?.toLocaleString() || 0} PTS
                    </span>

                    <button
                      type="button"
                      onClick={() => setReviewDossier(dossier)}
                      className="min-h-[38px] px-3 py-1.5 rounded-xl paper-darker border border-[var(--border-color)] text-[11px] font-bold text-[var(--text-secondary)] hover:text-amber-700 dark:hover:text-amber-400 hover:border-amber-500/40 transition-colors cursor-pointer"
                    >
                      View Dossier
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Unlocked Rewards Showcase */}
        {runSummary.unlockedRewards && (
          <div className="p-5 rounded-3xl paper-bg border border-amber-500/30 space-y-3">
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 flex items-center gap-1.5">
              <Award className="w-4 h-4 shrink-0" /> Rewards & Card Unlocks
            </h3>

            <div className="flex flex-wrap gap-2">
              {runSummary.unlockedRewards.cards?.map((card, i) => (
                <span
                  key={i}
                  className="px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/35 text-amber-800 dark:text-amber-300 text-xs font-bold flex items-center gap-1.5"
                >
                  <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>Card Unlocked: {card}</span>
                </span>
              ))}

              {runSummary.unlockedRewards.badges?.map((badge, i) => (
                <span
                  key={i}
                  className="px-3 py-1.5 rounded-xl bg-purple-500/10 border border-purple-500/35 text-purple-800 dark:text-purple-300 text-xs font-bold flex items-center gap-1.5"
                >
                  <Trophy className="w-3.5 h-3.5 text-purple-700 dark:text-purple-400 shrink-0" />
                  <span>Badge: {badge.replace(/_/g, " ").toUpperCase()}</span>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={() => setViewState("SELECT_RUN")}
            className="min-h-[44px] w-full sm:w-auto px-6 py-3 rounded-2xl paper-darker border border-[var(--border-color)] text-xs font-black uppercase tracking-wider text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:paper-bg transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>Select Another Gauntlet</span>
          </button>

          <button
            type="button"
            onClick={() => handleStartRun(activePreset)}
            className="min-h-[48px] w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-sm uppercase tracking-wider shadow-xl flex items-center justify-center gap-2 transition-all hover:scale-[1.02] cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 shrink-0" />
            <span>Play Fresh Run (New Questions)</span>
          </button>
        </div>

        {/* Review Dossier Modal */}
        {reviewDossier && (
          <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
            <div className="w-full max-w-xl paper-bg border-2 border-amber-500/40 rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 space-y-4 shadow-2xl animate-in fade-in zoom-in duration-150 max-h-[90dvh] sm:max-h-[85vh] overflow-y-auto pb-safe">
              <div className="flex items-start justify-between gap-3 border-b border-[var(--border-color)] pb-3">
                <div>
                  <span className="text-[10px] font-mono text-amber-700 dark:text-amber-400 uppercase font-bold">
                    Official Historical Archive
                  </span>
                  <h3 className="text-base sm:text-lg font-black font-display text-[var(--text-primary)]">
                    {reviewDossier.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setReviewDossier(null)}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl paper-darker border border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer shrink-0"
                  aria-label="Close Archive Dossier"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {reviewDossier.facts && reviewDossier.facts.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-mono font-bold uppercase text-[var(--text-muted)]">Verified Records</h4>
                  <ul className="space-y-1.5 text-xs text-[var(--text-secondary)] leading-relaxed">
                    {reviewDossier.facts.map((fact, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-amber-700 dark:text-amber-400 font-bold">•</span>
                        <span>{fact}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {reviewDossier.achievements && reviewDossier.achievements.length > 0 && (
                <div className="p-3 rounded-2xl paper-darker border border-[var(--border-color)] space-y-1">
                  <h4 className="text-xs font-mono font-bold uppercase text-amber-700 dark:text-amber-400">Major Achievements</h4>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    {reviewDossier.achievements.join(" • ")}
                  </p>
                </div>
              )}

              {reviewDossier.legacyImpact && (
                <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/35 space-y-1">
                  <h4 className="text-xs font-mono font-bold uppercase text-amber-800 dark:text-amber-400">Legacy Impact</h4>
                  <p className="text-xs text-[var(--text-primary)] leading-relaxed">{reviewDossier.legacyImpact}</p>
                </div>
              )}

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setReviewDossier(null)}
                  className="min-h-[44px] w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase cursor-pointer"
                >
                  Close Archive Dossier
                </button>
              </div>
            </div>
          </div>
        )}

        {showHowToPlay && (
          <QuizHowToPlayModal
            defaultTab="CHALLENGES"
            onClose={() => setShowHowToPlay(false)}
          />
        )}
      </div>
    );
  }

  // ==========================================
  // VIEW 2: ACTIVE RUN HUD & STAGE CONTAINER
  // ==========================================
  const currentStep = runSteps[currentStepIndex];

  return (
    <div className={`w-full space-y-6 ${stepAnswered ? "pb-24 sm:pb-12" : "pb-12"}`}>
      {/* Run Top HUD */}
      <div className="p-3.5 sm:p-5 rounded-3xl paper-bg border border-[var(--border-color)] space-y-3 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => setShowQuitConfirmModal(true)}
            className="min-h-[44px] flex items-center gap-1.5 px-3 py-1.5 rounded-xl paper-darker border border-[var(--border-color)] text-xs font-bold text-[var(--text-muted)] hover:text-rose-600 dark:hover:text-rose-400 hover:border-rose-500/30 transition-colors shadow-sm cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
            <span>Quit Run</span>
          </button>

          <div className="flex items-center gap-2 min-w-0">
            <span className="text-lg shrink-0">{activePreset.icon}</span>
            <span className="text-xs sm:text-sm font-black font-display text-[var(--text-primary)] truncate max-w-[140px] sm:max-w-none">
              {activePreset.title}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowHowToPlay(true)}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl paper-darker border border-[var(--border-color)] text-[var(--text-muted)] hover:text-amber-700 dark:hover:text-amber-400 hover:paper-bg transition-colors cursor-pointer"
              title="How to Play & Guide"
              aria-label="How to Play"
            >
              <HelpCircle className="w-4 h-4" />
            </button>

            {activePreset.id === "SURVIVAL_RUN" ? (
              <div className="min-h-[44px] flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-500/10 border border-rose-500/35 text-rose-700 dark:text-rose-400 text-xs font-bold">
                <Shield className="w-3.5 h-3.5 shrink-0" />
                <span>Lives: {strikesRemaining}</span>
              </div>
            ) : (
              <div className="min-h-[44px] flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/35 text-amber-800 dark:text-amber-400 text-xs font-black font-mono">
                <Trophy className="w-3.5 h-3.5 shrink-0" />
                <span>{runScore.toLocaleString()} PTS</span>
              </div>
            )}
          </div>
        </div>

        {/* Stage Navigation & Step Dots */}
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[var(--text-muted)]">
            <span className="font-bold text-[var(--text-primary)] flex items-center flex-wrap gap-2">
              <span>Stage {currentStepIndex + 1} of {runSteps.length} • {currentStep?.badge}</span>
              {currentStep?.difficultyParams && (
                <span className={`px-2 py-0.5 rounded-md text-[9px] font-black tracking-wider border ${getDifficultyColor(currentStep.difficultyParams.tier)}`}>
                  {currentStep.difficultyParams.tier}
                </span>
              )}
            </span>
            {runStreak > 1 && (
              <span className="text-orange-700 dark:text-orange-400 font-bold flex items-center gap-1">
                <Flame className="w-3 h-3 fill-orange-500 text-orange-600 dark:text-orange-400 shrink-0" /> Combo {runStreak}x ({(1 + runStreak * 0.15).toFixed(2)}x)
              </span>
            )}
          </div>

          <div
            className="grid gap-1.5"
            style={{ gridTemplateColumns: `repeat(${Math.max(1, runSteps.length)}, minmax(0, 1fr))` }}
          >
            {runSteps.map((step, idx) => {
              const isCurrent = idx === currentStepIndex;
              const isPast = idx < currentStepIndex;
              return (
                <div
                  key={idx}
                  className={`h-2 rounded-full transition-all ${
                    isCurrent
                      ? "bg-amber-500 scale-y-125 shadow-sm"
                      : isPast
                      ? step.isCorrect
                        ? "bg-emerald-500"
                        : "bg-rose-500"
                      : "bg-[var(--border-color)]"
                  }`}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Challenge Stage Card with Min-Height to prevent scroll reset */}
      <div className="min-h-[420px] relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep?.stepNumber || currentStepIndex}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.15 }}
            className="space-y-6"
          >
            {/* Header of Stage */}
            <div className="p-4 sm:p-6 rounded-3xl paper-bg border border-[var(--border-color)] space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/35 text-amber-800 dark:text-amber-400 text-[10px] font-mono font-bold uppercase">
                  {currentStep?.title}
                </span>
              </div>
              <p className="text-xs text-[var(--text-secondary)]">{currentStep?.subtitle}</p>
            </div>

          {/* Render Mode Content */}
          {/* 1. WHO AM I STAGE */}
          {currentStep?.mode === "WHO_AM_I" && (
            <WhoAmIStage
              item={currentStep.data as WhoAmIItem}
              revealedCount={whoAmIRevealedCount}
              onRevealClue={() => setWhoAmIRevealedCount((prev) => Math.min(6, prev + 1))}
              selectedGuess={whoAmISelected}
              onGuess={handleWhoAmIGuess}
              stepAnswered={stepAnswered}
            />
          )}

          {/* 2. CAREER PATH STAGE */}
          {currentStep?.mode === "CAREER_PATH" && (
            <CareerPathStage
              item={currentStep.data as CareerPathItem}
              selectedGuess={careerPathSelected}
              onGuess={handleCareerPathGuess}
              stepAnswered={stepAnswered}
            />
          )}

          {/* 3. MISSING LINK / TIMELINE STAGE */}
          {currentStep?.mode === "PLAYER_CAREER" && (
            <MissingLinkStage
              item={currentStep.data as MissingLinkItem}
              selectedOption={missingLinkSelected}
              onGuess={handleMissingLinkGuess}
              stepAnswered={stepAnswered}
            />
          )}

          {/* 4. STAT COMPARISON STAGE */}
          {currentStep?.mode === "STAT_COMPARISON" && (
            <StatComparisonStage
              item={currentStep.data as StatComparisonItem}
              answeredChoice={statCompAnswered}
              onGuess={handleStatCompGuess}
              stepAnswered={stepAnswered}
            />
          )}

          {/* 5. HIGHER OR LOWER STAGE */}
          {currentStep?.mode === "HIGHER_OR_LOWER" && (
            <HigherLowerStage
              item={currentStep.data as HigherLowerItem}
              onGuess={handleHigherLowerGuess}
              stepAnswered={stepAnswered}
              isCorrect={stepIsCorrect}
            />
          )}

          {/* 6. TRANSFER MARKET STAGE */}
          {currentStep?.mode === "TRANSFER_QUIZ" && (
            <TransferQuizStage
              item={currentStep.data as TransferQuizItem}
              selectedOption={transferSelected}
              onGuess={handleTransferGuess}
              stepAnswered={stepAnswered}
            />
          )}

          {/* 7. CLUB / ERA / LEGACY STANDARD QUIZ STAGES */}
          {(currentStep?.mode === "CLUB_QUIZ" ||
            currentStep?.mode === "ERA_QUIZ" ||
            currentStep?.mode === "LEGACY_QUIZ") && (
            <StandardQuizStage
              question={currentStep.data as QuizQuestion}
              selectedOption={standardQuizSelected}
              onGuess={handleStandardQuizGuess}
              stepAnswered={stepAnswered}
            />
          )}

          {/* 8. TYPING CHALLENGE STAGE */}
          {currentStep?.mode === "TYPING_CHALLENGE" && (
            <TypingStage
              prompt={currentStep.data as TypingPrompt}
              foundAnswers={typingFound}
              inputVal={typingInput}
              onInputChange={handleTypingInputChange}
              timeLeft={typingTimeLeft}
              isActive={isTypingActive}
              stepAnswered={stepAnswered}
              onManualFinish={handleTypingFinish}
              combo={typingCombo}
              lastFound={lastFoundName}
            />
          )}

          {/* Post-Stage Dossier & Next Stage Transition */}
          {stepAnswered && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <div
                className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  stepIsCorrect
                    ? "bg-emerald-500/10 border-emerald-500/35 text-emerald-800 dark:text-emerald-300"
                    : "bg-rose-500/10 border-rose-500/35 text-rose-800 dark:text-rose-300"
                }`}
              >
                <div className="flex items-center gap-3">
                  {stepIsCorrect ? (
                    <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  ) : (
                    <AlertCircle className="w-6 h-6 text-rose-600 dark:text-rose-400 shrink-0" />
                  )}
                  <div>
                    <h4 className="text-sm font-black font-display">
                      {stepIsCorrect ? "STAGE SOLVED • CORRECT!" : "STAGE MISSED • INCORRECT"}
                    </h4>
                    <p className="text-xs font-mono">
                      {stepIsCorrect
                        ? `+${stepPointsGained.toLocaleString()} points earned ${runStreak > 1 ? `(${runStreak}x Combo Bonus!)` : ""}`
                        : "No points awarded for this challenge stage."}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleNextStep}
                  className="hidden sm:flex min-h-[44px] px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black uppercase tracking-wider items-center justify-center gap-1.5 shadow-md transition-all hover:scale-105 cursor-pointer shrink-0"
                >
                  <span>{currentStepIndex + 1 < runSteps.length ? "Next Stage" : "View Final Rating"}</span>
                  <ChevronRight className="w-4 h-4 shrink-0" />
                </button>
              </div>

              {activeDossier && (
                <PostQuestionDossier
                  dossier={activeDossier}
                  isCorrect={stepIsCorrect || false}
                  onClose={() => setActiveDossier(null)}
                  onNext={handleNextStep}
                  nextButtonLabel={currentStepIndex + 1 < runSteps.length ? "Next Stage" : "View Final Rating"}
                />
              )}
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>
      </div>

      {/* Sticky Bottom Action Bar on Mobile after solving a stage */}
      {stepAnswered && (
        <div className="sticky-mobile-bar sm:hidden flex items-center justify-between gap-3">
          <div className="text-xs font-mono font-bold text-[var(--text-primary)] truncate">
            {stepIsCorrect ? `+${stepPointsGained.toLocaleString()} PTS` : "Stage Complete"}
          </div>
          <button
            type="button"
            onClick={handleNextStep}
            className="min-h-[44px] flex-1 max-w-[220px] px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-md cursor-pointer"
          >
            <span>{currentStepIndex + 1 < runSteps.length ? "Next Stage" : "View Final Rating"}</span>
            <ChevronRight className="w-4 h-4 shrink-0" />
          </button>
        </div>
      )}

      {/* Quit Run In-App Confirmation Modal */}
      {showQuitConfirmModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-md paper-bg border-2 border-rose-500/40 rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 space-y-5 shadow-2xl animate-in fade-in zoom-in duration-150 pb-safe">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-500/10 border border-rose-500/35 text-rose-600 dark:text-rose-400 flex items-center justify-center font-black shrink-0">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-black font-display text-[var(--text-primary)]">
                  Quit Challenge Run?
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Active Run: {activePreset.title}
                </p>
              </div>
            </div>

            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Are you sure you want to exit your active challenge run? Your current progress, {runScore.toLocaleString()} PTS, and {runStreak}x combo streak will be forfeited.
            </p>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowQuitConfirmModal(false)}
                className="min-h-[44px] px-4 py-2.5 rounded-xl paper-darker border border-[var(--border-color)] text-xs font-bold text-[var(--text-primary)] hover:paper-bg transition-colors cursor-pointer"
              >
                Keep Playing
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowQuitConfirmModal(false);
                  setViewState("SELECT_RUN");
                  setCurrentStepIndex(0);
                  setRunScore(0);
                  setRunStreak(0);
                  setMaxRunStreak(0);
                  setStepAnswered(false);
                  setStepIsCorrect(null);
                  setActiveDossier(null);
                }}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-black uppercase tracking-wider transition-colors shadow-md cursor-pointer"
              >
                Confirm & Exit
              </button>
            </div>
          </div>
        </div>
      )}

      {showHowToPlay && (
        <QuizHowToPlayModal
          defaultTab="CHALLENGES"
          onClose={() => setShowHowToPlay(false)}
        />
      )}
    </div>
  );
}

// ==========================================
// SUB-COMPONENTS FOR CHALLENGE STAGES
// ==========================================

// 1. Who Am I Stage
function WhoAmIStage({
  item,
  revealedCount,
  onRevealClue,
  selectedGuess,
  onGuess,
  stepAnswered,
}: {
  item: WhoAmIItem;
  revealedCount: number;
  onRevealClue: () => void;
  selectedGuess: string | null;
  onGuess: (g: string) => void;
  stepAnswered: boolean;
}) {
  return (
    <div className="space-y-5">
      {/* Clues Card */}
      <div className="p-4 sm:p-6 rounded-3xl paper-bg border border-[var(--border-color)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-[var(--border-color)] pb-3">
          <div className="flex items-center flex-wrap gap-2.5">
            <span className="text-xs font-mono font-bold text-amber-700 dark:text-amber-400">
              Detective Dossier ({revealedCount} / {item.clues.length} Clues)
            </span>
            <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/35 text-emerald-700 dark:text-emerald-400 text-[10px] font-mono font-bold">
              Pot: {Math.max(250, 1000 - (revealedCount - 1) * 140)} PTS
            </span>
          </div>
          {revealedCount < item.clues.length && !stepAnswered && (
            <button
              type="button"
              onClick={onRevealClue}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-amber-500/15 border border-amber-500/35 text-amber-800 dark:text-amber-400 text-xs font-bold hover:bg-amber-500/25 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Search className="w-3.5 h-3.5 shrink-0" />
              <span>Reveal Clue #{revealedCount + 1} (-140 PTS)</span>
            </button>
          )}
        </div>

        {/* Visual Clue Slot Progress */}
        <div className="grid grid-cols-6 gap-1.5">
          {item.clues.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all ${
                i < revealedCount ? "bg-amber-500" : "bg-[var(--border-color)] opacity-50"
              }`}
            />
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {item.clues.slice(0, revealedCount).map((clue, idx) => (
            <div
              key={idx}
              className="p-3.5 rounded-2xl paper-darker border border-[var(--border-color)] flex items-start justify-between gap-3 relative overflow-hidden"
            >
              <div className="space-y-0.5">
                <div className="flex items-center gap-1.5">
                  <span className="px-1.5 py-0.2 rounded bg-amber-500/15 text-amber-800 dark:text-amber-400 font-mono text-[9px] font-black">
                    CLUE #{idx + 1}
                  </span>
                  <span className="text-[10px] font-mono text-[var(--text-muted)] uppercase">
                    {clue.label}
                  </span>
                </div>
                <span className="text-xs sm:text-sm font-bold text-[var(--text-primary)] block pt-0.5">
                  {clue.value}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4 Options Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {item.options.map((opt, idx) => {
          const isSelected = selectedGuess === opt;
          const isCorrect = opt === item.correctAnswer;
          return (
            <button
              type="button"
              key={idx}
              disabled={stepAnswered}
              onClick={() => onGuess(opt)}
              className={`min-h-[54px] p-4 rounded-2xl border text-left font-bold text-sm transition-all flex items-center justify-between gap-3 cursor-pointer ${
                stepAnswered
                  ? isCorrect
                    ? "bg-emerald-500/20 border-emerald-500 text-emerald-800 dark:text-emerald-300"
                    : isSelected
                    ? "bg-rose-500/20 border-rose-500 text-rose-800 dark:text-rose-300"
                    : "opacity-45 paper-bg border-[var(--border-color)] text-[var(--text-muted)]"
                  : "paper-bg border-[var(--border-color)] text-[var(--text-primary)] hover:border-amber-500/60 hover:paper-darker"
              }`}
            >
              <span>{opt}</span>
              {stepAnswered && isCorrect && <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />}
              {stepAnswered && isSelected && !isCorrect && <X className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// 2. Career Path Stage (Enhanced Visualizer)
function CareerPathStage({
  item,
  selectedGuess,
  onGuess,
  stepAnswered,
}: {
  item: CareerPathItem;
  selectedGuess: string | null;
  onGuess: (g: string) => void;
  stepAnswered: boolean;
}) {
  return (
    <CareerTimelineVisualizer
      mode="CAREER_PATH"
      playerName={item.playerName}
      nation={item.nation}
      position={item.position}
      stints={item.stints}
      options={item.options}
      correctAnswer={item.correctAnswer}
      selectedGuess={selectedGuess}
      onGuess={onGuess}
      stepAnswered={stepAnswered}
      dossier={item.dossier}
    />
  );
}

// 3. Missing Link Stage (Enhanced Visualizer)
function MissingLinkStage({
  item,
  selectedOption,
  onGuess,
  stepAnswered,
}: {
  item: MissingLinkItem;
  selectedOption: number | null;
  onGuess: (idx: number) => void;
  stepAnswered: boolean;
}) {
  return (
    <CareerTimelineVisualizer
      mode="MISSING_LINK"
      playerName={item.playerName}
      nation={item.nation}
      position="Footballer"
      stints={item.stintsWithMissing}
      options={item.options}
      correctAnswer={item.correctIndex}
      missingClubName={item.missingClub}
      selectedGuess={selectedOption}
      onGuess={onGuess}
      stepAnswered={stepAnswered}
      dossier={item.dossier}
    />
  );
}

// 4. Stat Comparison Stage
function StatComparisonStage({
  item,
  answeredChoice,
  onGuess,
  stepAnswered,
}: {
  item: StatComparisonItem;
  answeredChoice: "A" | "B" | null;
  onGuess: (c: "A" | "B") => void;
  stepAnswered: boolean;
}) {
  return (
    <div className="space-y-5">
      <div className="p-4 rounded-2xl paper-bg border border-[var(--border-color)] text-center">
        <h3 className="text-sm sm:text-base font-black font-display text-[var(--text-primary)]">
          {item.question}
        </h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Player A Card */}
        <div
          onClick={() => !stepAnswered && onGuess("A")}
          className={`p-5 sm:p-6 rounded-3xl border transition-all cursor-pointer text-center space-y-3 ${
            stepAnswered
              ? item.correctPlayer === "A"
                ? "bg-emerald-500/20 border-emerald-500"
                : answeredChoice === "A"
                ? "bg-rose-500/20 border-rose-500"
                : "opacity-45 paper-bg border-[var(--border-color)]"
              : "paper-bg border-[var(--border-color)] hover:border-amber-500/60 hover:paper-darker"
          }`}
        >
          <div className="space-y-1">
            <span className="text-[10px] font-mono uppercase text-amber-700 dark:text-amber-400 font-bold">{item.playerA.nation}</span>
            <h4 className="text-lg sm:text-xl font-black font-display text-[var(--text-primary)]">
              {item.playerA.name}
            </h4>
            <span className="text-xs text-[var(--text-muted)] block">{item.playerA.club}</span>
          </div>

          {stepAnswered ? (
            <div className="pt-2 border-t border-[var(--border-color)]">
              <span className="text-2xl font-black font-mono text-amber-700 dark:text-amber-400">
                {item.playerA.statValue.toLocaleString()} {item.playerA.statLabel}
              </span>
            </div>
          ) : (
            <button
              type="button"
              className="min-h-[44px] w-full py-2.5 rounded-xl bg-amber-500/15 border border-amber-500/35 text-amber-800 dark:text-amber-400 font-bold text-xs cursor-pointer"
            >
              Select {item.playerA.name}
            </button>
          )}
        </div>

        {/* Player B Card */}
        <div
          onClick={() => !stepAnswered && onGuess("B")}
          className={`p-5 sm:p-6 rounded-3xl border transition-all cursor-pointer text-center space-y-3 ${
            stepAnswered
              ? item.correctPlayer === "B"
                ? "bg-emerald-500/20 border-emerald-500"
                : answeredChoice === "B"
                ? "bg-rose-500/20 border-rose-500"
                : "opacity-45 paper-bg border-[var(--border-color)]"
              : "paper-bg border-[var(--border-color)] hover:border-amber-500/60 hover:paper-darker"
          }`}
        >
          <div className="space-y-1">
            <span className="text-[10px] font-mono uppercase text-amber-700 dark:text-amber-400 font-bold">{item.playerB.nation}</span>
            <h4 className="text-lg sm:text-xl font-black font-display text-[var(--text-primary)]">
              {item.playerB.name}
            </h4>
            <span className="text-xs text-[var(--text-muted)] block">{item.playerB.club}</span>
          </div>

          {stepAnswered ? (
            <div className="pt-2 border-t border-[var(--border-color)]">
              <span className="text-2xl font-black font-mono text-amber-700 dark:text-amber-400">
                {item.playerB.statValue.toLocaleString()} {item.playerB.statLabel}
              </span>
            </div>
          ) : (
            <button
              type="button"
              className="min-h-[44px] w-full py-2.5 rounded-xl bg-amber-500/15 border border-amber-500/35 text-amber-800 dark:text-amber-400 font-bold text-xs cursor-pointer"
            >
              Select {item.playerB.name}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// 5. Higher or Lower Stage
function HigherLowerStage({
  item,
  onGuess,
  stepAnswered,
}: {
  item: HigherLowerItem;
  onGuess: (higher: boolean) => void;
  stepAnswered: boolean;
  isCorrect: boolean | null;
}) {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Baseline Target */}
        <div className="p-5 sm:p-6 rounded-3xl paper-bg border border-[var(--border-color)] text-center space-y-2">
          <span className="text-[10px] font-mono uppercase text-[var(--text-muted)]">Benchmark Record</span>
          <h4 className="text-lg sm:text-xl font-black font-display text-[var(--text-primary)]">
            {item.comparisonTarget.playerName}
          </h4>
          <div className="text-2xl font-black font-mono text-amber-700 dark:text-amber-400">
            {item.comparisonTarget.statValue.toLocaleString()} {item.statUnit}
          </div>
          <span className="text-xs text-[var(--text-secondary)] block">{item.statName}</span>
        </div>

        {/* Incoming Challenger */}
        <div className="p-5 sm:p-6 rounded-3xl paper-bg border-2 border-amber-500/40 text-center space-y-3">
          <span className="text-[10px] font-mono uppercase text-amber-700 dark:text-amber-400 font-bold">Challenger</span>
          <h4 className="text-lg sm:text-xl font-black font-display text-[var(--text-primary)]">
            {item.playerName}
          </h4>
          <span className="text-xs text-[var(--text-muted)] block">
            {item.nation} • {item.club}
          </span>

          {stepAnswered ? (
            <div className="text-2xl font-black font-mono text-amber-700 dark:text-amber-400 pt-2 border-t border-[var(--border-color)]">
              {item.statValue.toLocaleString()} {item.statUnit}
            </div>
          ) : (
            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => onGuess(true)}
                className="min-h-[48px] flex-1 py-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-800 dark:text-emerald-300 font-black text-xs uppercase flex items-center justify-center gap-1.5 hover:bg-emerald-500/25 transition-colors cursor-pointer"
              >
                <TrendingUp className="w-4 h-4 shrink-0" /> Higher
              </button>
              <button
                type="button"
                onClick={() => onGuess(false)}
                className="min-h-[48px] flex-1 py-3 rounded-2xl bg-rose-500/15 border border-rose-500/40 text-rose-800 dark:text-rose-300 font-black text-xs uppercase flex items-center justify-center gap-1.5 hover:bg-rose-500/25 transition-colors cursor-pointer"
              >
                <TrendingDown className="w-4 h-4 shrink-0" /> Lower
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// 6. Transfer Quiz Stage
function TransferQuizStage({
  item,
  selectedOption,
  onGuess,
  stepAnswered,
}: {
  item: TransferQuizItem;
  selectedOption: number | null;
  onGuess: (idx: number) => void;
  stepAnswered: boolean;
}) {
  return (
    <div className="space-y-5">
      {/* Transfer Card */}
      <div className="p-5 sm:p-6 rounded-3xl paper-bg border border-[var(--border-color)] space-y-3 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 text-amber-800 dark:text-yellow-400 border border-amber-500/35 text-[10px] font-mono font-bold uppercase">
          Year {item.year} • {item.playerName}
        </div>
        <h3 className="text-sm sm:text-base font-black font-display text-[var(--text-primary)]">
          {item.question}
        </h3>
        <p className="text-xs font-mono text-[var(--text-muted)]">
          Transfer Route: {item.fromClub} ➔ {item.toClub}
        </p>
      </div>

      {/* 4 Options Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {item.options.map((opt, idx) => {
          const isSelected = selectedOption === idx;
          const isCorrect = idx === item.correctIndex;
          return (
            <button
              type="button"
              key={idx}
              disabled={stepAnswered}
              onClick={() => onGuess(idx)}
              className={`min-h-[54px] p-4 rounded-2xl border text-left font-bold text-sm transition-all flex items-center justify-between gap-3 cursor-pointer ${
                stepAnswered
                  ? isCorrect
                    ? "bg-emerald-500/20 border-emerald-500 text-emerald-800 dark:text-emerald-300"
                    : isSelected
                    ? "bg-rose-500/20 border-rose-500 text-rose-800 dark:text-rose-300"
                    : "opacity-45 paper-bg border-[var(--border-color)] text-[var(--text-muted)]"
                  : "paper-bg border-[var(--border-color)] text-[var(--text-primary)] hover:border-amber-500/60 hover:paper-darker"
              }`}
            >
              <span>{opt}</span>
              {stepAnswered && isCorrect && <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />}
              {stepAnswered && isSelected && !isCorrect && <X className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// 7. Standard 4-Option Quiz Question Stage
function StandardQuizStage({
  question,
  selectedOption,
  onGuess,
  stepAnswered,
}: {
  question: QuizQuestion;
  selectedOption: number | null;
  onGuess: (idx: number) => void;
  stepAnswered: boolean;
}) {
  return (
    <div className="space-y-5">
      <div className="p-5 sm:p-6 rounded-3xl paper-bg border border-[var(--border-color)] space-y-2 text-center">
        <h3 className="text-sm sm:text-base font-black font-display text-[var(--text-primary)] leading-relaxed">
          {question.question}
        </h3>
        {question.historicalContext && (
          <p className="text-[11px] text-[var(--text-muted)] italic font-mono">{question.historicalContext}</p>
        )}
      </div>

      {/* 4 Options Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {question.options.map((opt, idx) => {
          const isSelected = selectedOption === idx;
          const isCorrect = idx === question.correctIndex;
          return (
            <button
              type="button"
              key={idx}
              disabled={stepAnswered}
              onClick={() => onGuess(idx)}
              className={`min-h-[54px] p-4 rounded-2xl border text-left font-bold text-sm transition-all flex items-center justify-between gap-3 cursor-pointer ${
                stepAnswered
                  ? isCorrect
                    ? "bg-emerald-500/20 border-emerald-500 text-emerald-800 dark:text-emerald-300"
                    : isSelected
                    ? "bg-rose-500/20 border-rose-500 text-rose-800 dark:text-rose-300"
                    : "opacity-45 paper-bg border-[var(--border-color)] text-[var(--text-muted)]"
                  : "paper-bg border-[var(--border-color)] text-[var(--text-primary)] hover:border-amber-500/60 hover:paper-darker"
              }`}
            >
              <span>{opt}</span>
              {stepAnswered && isCorrect && <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />}
              {stepAnswered && isSelected && !isCorrect && <X className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// 8. Typing Sprint Stage
function TypingStage({
  prompt,
  foundAnswers,
  inputVal,
  onInputChange,
  timeLeft,
  stepAnswered,
  onManualFinish,
  combo = 0,
  lastFound = null,
}: {
  prompt: TypingPrompt;
  foundAnswers: string[];
  inputVal: string;
  onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  timeLeft: number;
  isActive: boolean;
  stepAnswered: boolean;
  onManualFinish: () => void;
  combo?: number;
  lastFound?: string | null;
}) {
  const total = prompt.displayHints?.length || prompt.acceptedAnswers.length;
  const foundCount = foundAnswers.length;
  const progressPct = Math.round((foundCount / Math.max(1, total)) * 100);

  return (
    <div className="space-y-5">
      {/* Header & Speed Timer */}
      <div className="p-4 sm:p-5 rounded-3xl paper-bg border border-[var(--border-color)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center flex-wrap gap-2">
            <span className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/35 text-amber-800 dark:text-amber-400 text-[10px] font-mono font-bold uppercase">
              Speed Typing Sprint
            </span>
            {combo >= 2 && (
              <span className="px-2 py-0.5 rounded-full bg-orange-500/15 border border-orange-500/40 text-orange-700 dark:text-orange-300 text-[10px] font-mono font-black animate-pulse flex items-center gap-1">
                <Flame className="w-3 h-3" /> {combo}x COMBO!
              </span>
            )}
          </div>
          <h4 className="text-base font-black font-display text-[var(--text-primary)]">{prompt.title}</h4>
          <p className="text-xs text-[var(--text-secondary)]">{prompt.description}</p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="min-h-[44px] flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500/10 border border-amber-500/35 text-amber-800 dark:text-amber-400 font-mono font-black text-sm shadow-inner">
            <Clock className="w-4 h-4" />
            <span>{timeLeft}s</span>
          </div>

          {!stepAnswered && (
            <button
              type="button"
              onClick={onManualFinish}
              className="min-h-[44px] px-3.5 py-2 rounded-xl paper-darker border border-[var(--border-color)] text-xs font-bold text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              Finish Early
            </button>
          )}
        </div>
      </div>

      {/* Progress Bar & Counter */}
      <div className="space-y-1.5 px-1">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="text-[var(--text-secondary)]">
            Progress: <strong className="text-[var(--text-primary)]">{foundCount}</strong> of {total} Solved
          </span>
          <span className="font-bold text-amber-700 dark:text-amber-400">{progressPct}% Complete</span>
        </div>
        <div className="h-2 rounded-full bg-[var(--border-color)] overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-amber-500 to-emerald-400"
            initial={{ width: 0 }}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.2 }}
          />
        </div>
      </div>

      {/* Active Input Field */}
      {!stepAnswered && (
        <div className="space-y-2">
          <div className="relative">
            <input
              type="text"
              value={inputVal}
              onChange={onInputChange}
              placeholder="Type player, team or legend name..."
              className="w-full px-4 sm:px-5 py-3.5 sm:py-4 pr-11 rounded-2xl paper-bg border-2 border-amber-500/60 text-sm font-bold text-[var(--text-primary)] focus:outline-none focus:border-amber-400 shadow-md"
            />
            <Search className="w-4 h-4 text-amber-600 dark:text-amber-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {lastFound && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-xs font-mono text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5 px-2 font-bold"
            >
              <Check className="w-3.5 h-3.5 shrink-0" /> Found: "{lastFound}"! Keep going!
            </motion.div>
          )}
        </div>
      )}

      {/* Grid of Slots / Found and Missed Items */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
        {prompt.displayHints.map((hint, idx) => {
          const isFound = foundAnswers.some((ans) => {
            const cleanAns = ans.toLowerCase();
            const cleanKey = hint.key.toLowerCase();
            const cleanLabel = hint.label.toLowerCase();
            return (
              cleanAns.includes(cleanKey) ||
              cleanKey.includes(cleanAns) ||
              cleanAns.includes(cleanLabel) ||
              cleanLabel.includes(cleanAns)
            );
          });

          return (
            <div
              key={idx}
              className={`p-3 rounded-2xl border text-center transition-all flex flex-col justify-center min-h-[64px] ${
                isFound
                  ? "bg-emerald-500/15 border-emerald-500/50 text-emerald-800 dark:text-emerald-300 font-bold shadow-sm"
                  : stepAnswered
                  ? "bg-rose-500/10 border-rose-500/35 text-rose-800 dark:text-rose-300"
                  : "paper-darker border-[var(--border-color)] text-[var(--text-muted)]"
              }`}
            >
              <span className="text-[10px] font-mono block opacity-75">{hint.yearOrTeam}</span>
              <span className="text-xs truncate font-black mt-0.5 block">
                {isFound ? (
                  <span className="inline-flex items-center gap-1">
                    <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400 inline shrink-0" /> {hint.label}
                  </span>
                ) : stepAnswered ? (
                  <span className="opacity-90 font-mono">{hint.label}</span>
                ) : (
                  "???"
                )}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
