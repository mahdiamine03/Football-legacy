import {
  QuizQuestion,
  QuizDifficulty,
  QuizCategory,
  QuizEra,
  LegendAdvice,
  VarReport,
  ScoutReportData,
  AgentCallAdvice,
  QuizUserProfile,
  FootballIQRanks,
  RankTierConfig,
  RankProgressInfo,
  WhoAmIItem,
  CareerPathItem,
  StatComparisonItem,
  HigherLowerItem,
  TransferQuizItem,
  MissingLinkItem,
  ChallengeRunPresetConfig,
  ChallengeRunSummary,
  RunStep,
  QuestionDossier,
} from "../types/quiz";
import { RAW_PLAYERS, PlayerTemplate } from "../data/players";
import { VERIFIED_HISTORIES } from "../data/verifiedHistories";
import { REAL_LIFE_WIKIPEDIA_DB, RealLifePlayerStats } from "../data/realLifeWikipediaDatabase";
import { INITIAL_RECORDS } from "../data/recordsBook";
import { CLUBS } from "../data/db";
import { HISTORICAL_LEGENDS, ICONIC_TRANSFERS, TYPING_PROMPTS } from "../data/quizDatabase";
import { COMPREHENSIVE_CURATED_QUESTIONS } from "../data/curatedQuizQuestions";
import { MILLIONAIRE_QUESTION_POOLS } from "../data/millionaireQuestions";
import { KnowledgeEngine } from "../data/expansion/knowledgeEngine";
import { ChallengeDifficultyEngine } from "./ChallengeDifficultyEngine";
import { SmartDistractorEngine } from "./SmartDistractorEngine";
import { AntiDuplicationEngine } from "./AntiDuplicationEngine";
import { MysteryDeductionEngine } from "./MysteryDeductionEngine";
import { GLOBAL_FOOTBALL_DATABASE } from "../data/expansion/globalFootballDatabase";
import { SEPTEMBER_2026_ROSTER } from "../data/september2026Roster";
import { getGameStorage } from "../utils/storage";
import { checkQuizAchievements } from "../data/achievements";

// Storage Keys
const QUIZ_PROFILE_KEY = "football_legacy_quiz_profile_v1";
const LEGACY_GAUNTLET_PROFILE_KEY = "football_legacy_quiz_user_profile";

// Default Profile
export const DEFAULT_QUIZ_PROFILE: QuizUserProfile = {
  userId: "local_player",
  footballIQ: 100,
  rank: "Casual Viewer",
  totalAnswered: 0,
  totalCorrect: 0,
  totalQuestionsAnswered: 0,
  totalQuestionsCorrect: 0,
  bestStreak: 0,
  highestStreak: 0,
  currentStreak: 0,
  gamesPlayed: 0,
  gamesWon: 0,
  highestLevelReached: 1,
  millionaireWins: 0,
  highestMillionairePrize: 0,
  highestMillionaireSecured: 0,
  millionaireGamesPlayed: 0,
  millionaireQuestionsAnswered: 0,
  millionaireLifelinesUsed: 0,
  millionaireLongestStreak: 0,
  categoriesMastered: {
    players: 0,
    clubs: 0,
    transfers: 0,
    records: 0,
    ucl: 0,
    world_cup: 0,
    ballon_dor: 0,
    museum: 0,
    frivolities: 0,
    eras: 0,
    tactics: 0,
    stadiums: 0,
  },
  categoryStats: {},
  erasMastered: {
    all: 0,
    "1980s": 0,
    "1990s": 0,
    "2000s": 0,
    "2010s": 0,
    "2020s": 0,
    future: 0,
  },
  unlockedCards: ["Lionel Messi", "Cristiano Ronaldo", "Zinedine Zidane"],
  unlockedExhibits: ["trophy-wc", "award-bdo-8"],
  unlockedMuseumItems: [],
  unlockedBadges: ["rookie_historian"],
  achievements: [],
  careerConnectionsEncountered: [],
  dailyCompletedDates: [],
  typingBestWpm: 0,
  higherLowerBestScore: 0,
  whoAmIBestScore: 0,
};

// Calibrated 8-Tier Football IQ Rank Ladder & Configurations (Unified across Hub, Gauntlet, Millionaire, Challenges)
export const FOOTBALL_IQ_RANKS_CONFIG: RankTierConfig[] = [
  {
    rank: "Casual Viewer",
    minIQ: 0,
    maxIQ: 499,
    title: "Casual Viewer",
    badgeColor: "text-slate-700 dark:text-slate-300 bg-slate-500/10 border-slate-500/30",
    description: "Entry level. Familiar with marquee superstars and World Cup highlights.",
    icon: "🧭",
  },
  {
    rank: "Football Fan",
    minIQ: 500,
    maxIQ: 1499,
    title: "Football Fan",
    badgeColor: "text-blue-700 dark:text-blue-300 bg-blue-500/10 border-blue-500/30",
    description: "Knows major league champions, domestic rivalries, and modern European finalists.",
    icon: "🛡️",
  },
  {
    rank: "Dedicated Fan",
    minIQ: 1500,
    maxIQ: 3499,
    title: "Dedicated Fan",
    badgeColor: "text-cyan-700 dark:text-cyan-300 bg-cyan-500/10 border-cyan-500/30",
    description: "Tracks transfer windows, continental records, and iconic starting lineups.",
    icon: "⚽",
  },
  {
    rank: "Football Expert",
    minIQ: 3500,
    maxIQ: 7499,
    title: "Football Expert",
    badgeColor: "text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 border-emerald-500/30",
    description: "Comprehensive command of Golden Boots, runner-ups, and international squads.",
    icon: "🎖️",
  },
  {
    rank: "Analyst",
    minIQ: 7500,
    maxIQ: 14999,
    title: "Analyst",
    badgeColor: "text-purple-700 dark:text-purple-300 bg-purple-500/10 border-purple-500/30",
    description: "Deep knowledge of tactical shifts, journeymen, and 1990s vintage tournaments.",
    icon: "⚡",
  },
  {
    rank: "Historian",
    minIQ: 15000,
    maxIQ: 27999,
    title: "Historian",
    badgeColor: "text-amber-700 dark:text-amber-300 bg-amber-500/10 border-amber-500/30",
    description: "Encyclopedic grasp of pre-1990 European Cups, AFCON legends, and cult icons.",
    icon: "📜",
  },
  {
    rank: "Football Encyclopedia",
    minIQ: 28000,
    maxIQ: 49999,
    title: "Football Encyclopedia",
    badgeColor: "text-rose-700 dark:text-rose-300 bg-rose-500/10 border-rose-500/30",
    description: "A walking football archive. Able to distinguish the most deceptive distractors.",
    icon: "⭐",
  },
  {
    rank: "Football Legend",
    minIQ: 50000,
    maxIQ: Infinity,
    title: "Football Legend",
    badgeColor: "text-amber-800 dark:text-amber-300 bg-amber-500/20 border-amber-500/50",
    description: "The zenith of football wisdom. Immortal standing in the Hall of Knowledge.",
    icon: "🏆",
  },
];

// Calculate Rank from Football IQ
export function calculateFootballIQRank(iq: number): FootballIQRanks {
  if (iq >= 50000) return "Football Legend";
  if (iq >= 28000) return "Football Encyclopedia";
  if (iq >= 15000) return "Historian";
  if (iq >= 7500) return "Analyst";
  if (iq >= 3500) return "Football Expert";
  if (iq >= 1500) return "Dedicated Fan";
  if (iq >= 500) return "Football Fan";
  return "Casual Viewer";
}

// Get comprehensive rank progress and next milestone details
export function getRankProgress(iq: number): RankProgressInfo {
  const ranks = FOOTBALL_IQ_RANKS_CONFIG;
  const currentIdx = ranks.findIndex((r) => iq >= r.minIQ && iq <= r.maxIQ);
  const activeIndex = currentIdx === -1 ? ranks.length - 1 : currentIdx;
  const currentTier = ranks[activeIndex];
  const nextTier = activeIndex < ranks.length - 1 ? ranks[activeIndex + 1] : null;

  let progressPercent = 100;
  let pointsToNext = 0;
  const nextThreshold = nextTier ? nextTier.minIQ : null;

  if (nextTier) {
    const range = nextTier.minIQ - currentTier.minIQ;
    const progress = Math.max(0, iq - currentTier.minIQ);
    progressPercent = Math.min(100, Math.max(0, Math.round((progress / range) * 100)));
    pointsToNext = Math.max(0, nextTier.minIQ - iq);
  }

  return {
    currentRank: currentTier.rank,
    currentTier,
    nextTier,
    currentIQ: iq,
    minIQ: currentTier.minIQ,
    nextThreshold,
    progressPercent,
    pointsToNext,
  };
}

export function normalizeQuizProfile(rawInput: Partial<QuizUserProfile>): QuizUserProfile {
  const footballIQ = typeof rawInput.footballIQ === "number" && !Number.isNaN(rawInput.footballIQ)
    ? rawInput.footballIQ
    : DEFAULT_QUIZ_PROFILE.footballIQ;
  const totalAnswered = Math.max(
    rawInput.totalAnswered || 0,
    rawInput.totalQuestionsAnswered || 0
  );
  const totalCorrect = Math.max(
    rawInput.totalCorrect || 0,
    rawInput.totalQuestionsCorrect || 0
  );
  const bestStreak = Math.max(
    rawInput.bestStreak || 0,
    rawInput.highestStreak || 0
  );

  return {
    ...DEFAULT_QUIZ_PROFILE,
    ...rawInput,
    footballIQ,
    rank: calculateFootballIQRank(footballIQ),
    totalAnswered,
    totalQuestionsAnswered: totalAnswered,
    totalCorrect,
    totalQuestionsCorrect: totalCorrect,
    bestStreak,
    highestStreak: bestStreak,
    currentStreak: rawInput.currentStreak || 0,
    gamesPlayed: rawInput.gamesPlayed || 0,
    gamesWon: rawInput.gamesWon || 0,
    highestLevelReached: rawInput.highestLevelReached || 1,
    categoriesMastered: {
      ...DEFAULT_QUIZ_PROFILE.categoriesMastered,
      ...(rawInput.categoriesMastered || {}),
    },
    categoryStats: {
      ...(rawInput.categoryStats || {}),
    },
    erasMastered: {
      ...DEFAULT_QUIZ_PROFILE.erasMastered,
      ...(rawInput.erasMastered || {}),
    },
    unlockedCards: Array.isArray(rawInput.unlockedCards) ? rawInput.unlockedCards : [...(DEFAULT_QUIZ_PROFILE.unlockedCards || [])],
    unlockedExhibits: Array.isArray(rawInput.unlockedExhibits) ? rawInput.unlockedExhibits : [...(DEFAULT_QUIZ_PROFILE.unlockedExhibits || [])],
    unlockedMuseumItems: Array.isArray(rawInput.unlockedMuseumItems) ? rawInput.unlockedMuseumItems : [],
    unlockedBadges: Array.isArray(rawInput.unlockedBadges) ? rawInput.unlockedBadges : [...(DEFAULT_QUIZ_PROFILE.unlockedBadges || [])],
    achievements: Array.isArray(rawInput.achievements) ? rawInput.achievements : [],
    careerConnectionsEncountered: Array.isArray(rawInput.careerConnectionsEncountered) ? rawInput.careerConnectionsEncountered : [],
    dailyCompletedDates: Array.isArray(rawInput.dailyCompletedDates) ? rawInput.dailyCompletedDates : [],
  };
}

// Load & Save User Quiz Profile (Unified via SafeStorage + Legacy Gauntlet Key Migration)
export function loadQuizProfile(): QuizUserProfile {
  try {
    const storage = getGameStorage();
    const raw = storage.getItem(QUIZ_PROFILE_KEY);
    const legacyRaw = storage.getItem(LEGACY_GAUNTLET_PROFILE_KEY);

    if (!raw && !legacyRaw) {
      return normalizeQuizProfile(DEFAULT_QUIZ_PROFILE);
    }

    const parsed = raw ? JSON.parse(raw) : {};
    if (legacyRaw) {
      try {
        const legacyParsed = JSON.parse(legacyRaw);
        const mergedCategoryStats = { ...(legacyParsed.categoryStats || {}), ...(parsed.categoryStats || {}) };
        const merged: Partial<QuizUserProfile> = {
          ...legacyParsed,
          ...parsed,
          footballIQ: Math.max(
            typeof parsed.footballIQ === "number" ? parsed.footballIQ : DEFAULT_QUIZ_PROFILE.footballIQ,
            typeof legacyParsed.footballIQ === "number" ? legacyParsed.footballIQ : 0
          ),
          totalAnswered: (parsed.totalAnswered || 0) + (legacyParsed.totalQuestionsAnswered || 0),
          totalQuestionsAnswered: (parsed.totalQuestionsAnswered || parsed.totalAnswered || 0) + (legacyParsed.totalQuestionsAnswered || 0),
          totalCorrect: (parsed.totalCorrect || 0) + (legacyParsed.totalQuestionsCorrect || 0),
          totalQuestionsCorrect: (parsed.totalQuestionsCorrect || parsed.totalCorrect || 0) + (legacyParsed.totalQuestionsCorrect || 0),
          bestStreak: Math.max(parsed.bestStreak || 0, legacyParsed.highestStreak || 0),
          highestStreak: Math.max(parsed.highestStreak || parsed.bestStreak || 0, legacyParsed.highestStreak || 0),
          categoryStats: mergedCategoryStats,
          achievements: Array.from(new Set([...(legacyParsed.achievements || []), ...(parsed.achievements || [])])),
          unlockedMuseumItems: Array.from(new Set([...(legacyParsed.unlockedMuseumItems || []), ...(parsed.unlockedMuseumItems || [])])),
        };
        const normalized = normalizeQuizProfile(merged);
        storage.setItem(QUIZ_PROFILE_KEY, JSON.stringify(normalized));
        storage.removeItem(LEGACY_GAUNTLET_PROFILE_KEY);
        return normalized;
      } catch {
        // Ignore malformed legacy payload
      }
    }

    return normalizeQuizProfile(parsed);
  } catch {
    return normalizeQuizProfile(DEFAULT_QUIZ_PROFILE);
  }
}

export function saveQuizProfile(profile: QuizUserProfile): void {
  try {
    const normalized = normalizeQuizProfile(profile);
    getGameStorage().setItem(QUIZ_PROFILE_KEY, JSON.stringify(normalized));
    checkQuizAchievements(normalized);
  } catch {
    // ignore
  }
}

// --- MASSIVE PROCEDURAL & CURATED QUIZ ENGINE ---
export class QuizEngine {
  // =========================================================================
  // MILLIONAIRE MODE — DEDICATED FIXED PROGRESSION ENGINE (20 Tiers)
  // Decoupled from player IQ/rank. Difficulty is 100% bound to ladder position.
  // Stage 1 (Levels 1-5: €100-€1k) -> Stage 2 (Levels 6-10: €2k-€32k)
  // -> Stage 3 (Levels 11-15: €50k-€300k) -> Stage 4 (Levels 16-20: €450k-€1M)
  // =========================================================================
  static generateMillionaireQuiz(_userIQ?: number, userCareer?: any): QuizQuestion[] {
    const questions: QuizQuestion[] = [];
    const usedQuestions = new Set<string>();

    // Stage question pools mapping
    const stagePools = {
      1: [...MILLIONAIRE_QUESTION_POOLS.stage1],
      2: [...MILLIONAIRE_QUESTION_POOLS.stage2],
      3: [...MILLIONAIRE_QUESTION_POOLS.stage3],
      4: [...MILLIONAIRE_QUESTION_POOLS.stage4],
    };

    const categoriesPool: QuizCategory[] = [
      "world_cup",
      "ucl",
      "ballon_dor",
      "transfers",
      "records",
      "clubs",
      "tactics",
      "players",
    ];
    let shuffledCategories = this.shuffle([...categoriesPool]);

    // Ladder Tier Mapping (1 to 20)
    for (let level = 1; level <= 20; level++) {
      let stage: 1 | 2 | 3 | 4 = 1;
      let minDifficulty: QuizDifficulty = "easy";

      if (level <= 5) {
        stage = 1;
        minDifficulty = "easy";
      } else if (level <= 10) {
        stage = 2;
        minDifficulty = "medium";
      } else if (level <= 15) {
        stage = 3;
        minDifficulty = "hard";
      } else {
        stage = 4;
        minDifficulty = "legendary";
      }

      if (shuffledCategories.length === 0) {
        shuffledCategories = this.shuffle([...categoriesPool]);
      }
      const preferredCategory = shuffledCategories.pop() || "all";

      // 1. Try to find an unused question from the dedicated stage pool
      const availableDedicated = stagePools[stage].filter((q) => !usedQuestions.has(q.id));
      let selectedQuestion: QuizQuestion | null = null;

      if (availableDedicated.length > 0) {
        // Prefer matching category if available for variety
        const matchingCategory = availableDedicated.filter((q) => q.category === preferredCategory);
        if (matchingCategory.length > 0) {
          selectedQuestion = matchingCategory[Math.floor(Math.random() * matchingCategory.length)];
        } else {
          selectedQuestion = availableDedicated[Math.floor(Math.random() * availableDedicated.length)];
        }
      }

      // 2. Fallback to general question generator with strict minimum difficulty constraint
      if (!selectedQuestion) {
        selectedQuestion = this.generateSingleQuestion(
          minDifficulty,
          preferredCategory,
          "all",
          usedQuestions,
          userCareer
        );
      }

      usedQuestions.add(selectedQuestion.id);
      let randomized = this.shuffleQuestionOptions(selectedQuestion);
      // Avoid 3 identical answer slots in a row for better game feel
      if (
        questions.length >= 2 &&
        questions[questions.length - 1].correctIndex === randomized.correctIndex &&
        questions[questions.length - 2].correctIndex === randomized.correctIndex
      ) {
        randomized = this.shuffleQuestionOptions(selectedQuestion);
      }
      questions.push(randomized);
    }

    return questions;
  }

  // Generate an Era-Specific Quiz
  static generateEraQuiz(era: QuizEra, count: number = 10): QuizQuestion[] {
    const questions: QuizQuestion[] = [];
    const used = new Set<string>();
    for (let i = 0; i < count; i++) {
      const difficulty: QuizDifficulty = i < 3 ? "easy" : i < 7 ? "medium" : "hard";
      const q = this.generateSingleQuestion(difficulty, "all", era, used);
      used.add(q.id);
      questions.push(q);
    }
    return questions;
  }

  // Generate a Category-Specific Quiz
  static generateCategoryQuiz(category: QuizCategory, count: number = 10): QuizQuestion[] {
    const questions: QuizQuestion[] = [];
    const used = new Set<string>();
    for (let i = 0; i < count; i++) {
      const difficulty: QuizDifficulty = i < 3 ? "easy" : i < 7 ? "medium" : "hard";
      const q = this.generateSingleQuestion(difficulty, category, "all", used);
      used.add(q.id);
      questions.push(q);
    }
    return questions;
  }

  // Generate Daily Challenge (10 deterministic questions based on date seed)
  static generateDailyQuiz(dateString?: string): QuizQuestion[] {
    const today = dateString || new Date().toISOString().split("T")[0];
    const seed = today.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const questions: QuizQuestion[] = [];
    const used = new Set<string>();

    for (let i = 0; i < 10; i++) {
      const difficulty: QuizDifficulty = i < 3 ? "easy" : i < 7 ? "medium" : i < 9 ? "hard" : "legendary";
      const q = this.generateSingleQuestion(difficulty, "all", "all", used, undefined, seed + i * 37);
      used.add(q.id);
      questions.push(q);
    }

    return questions;
  }

  // Public alias for generateSingleQuestion
  static generateQuestion(
    difficulty: QuizDifficulty,
    categoryFilter: QuizCategory | "all" = "all",
    eraFilter: QuizEra | "all" = "all",
    usedIds: Set<string> = new Set(),
    userCareer?: any,
    randomSeed?: number
  ): QuizQuestion {
    return QuizEngine.generateSingleQuestion(difficulty, categoryFilter, eraFilter, usedIds, userCareer, randomSeed);
  }

  // Dedicated Gauntlet Mode Stage Question Generator
  static generateGauntletStageQuestion(
    stage: number,
    usedIds: Set<string> = new Set()
  ): { question: QuizQuestion; isBoss: boolean; bossTitle?: string; baseTimerSeconds: number } {
    let difficulty: QuizDifficulty = "easy";
    let preferredCategory: QuizCategory | "all" = "all";
    let isBoss = false;
    let bossTitle: string | undefined = undefined;
    let baseTimerSeconds = 25;

    if (stage <= 4) {
      difficulty = "easy";
      baseTimerSeconds = 25;
    } else if (stage === 5) {
      difficulty = "easy";
      preferredCategory = "world_cup";
      isBoss = true;
      bossTitle = "Stage 5 Boss: World Cup Legacy";
      baseTimerSeconds = 25;
    } else if (stage <= 9) {
      difficulty = "medium";
      baseTimerSeconds = 21;
    } else if (stage === 10) {
      difficulty = "medium";
      preferredCategory = "ucl";
      isBoss = true;
      bossTitle = "Stage 10 Boss: Champions League Royalty";
      baseTimerSeconds = 20;
    } else if (stage <= 14) {
      difficulty = "hard";
      baseTimerSeconds = 18;
    } else if (stage === 15) {
      difficulty = "hard";
      preferredCategory = "ballon_dor";
      isBoss = true;
      bossTitle = "Stage 15 Boss: Ballon d'Or Pantheon";
      baseTimerSeconds = 17;
    } else if (stage <= 19) {
      difficulty = "hard";
      baseTimerSeconds = 15;
    } else if (stage === 20) {
      difficulty = "hard";
      preferredCategory = "tactics";
      isBoss = true;
      bossTitle = "Stage 20 Boss: Tactical Masterminds & Trebles";
      baseTimerSeconds = 14;
    } else if (stage <= 24) {
      difficulty = "legendary";
      baseTimerSeconds = 13;
    } else if (stage === 25) {
      difficulty = "legendary";
      preferredCategory = "history";
      isBoss = true;
      bossTitle = "Stage 25 Boss: Vintage European Dynasties";
      baseTimerSeconds = 12;
    } else if (stage <= 29) {
      difficulty = "legendary";
      baseTimerSeconds = 11;
    } else {
      // Stage 30 Final Boss
      difficulty = "legendary";
      isBoss = true;
      bossTitle = "Stage 30 Final Boss: The Grand Pantheon of Football Lore";
      baseTimerSeconds = 10;
    }

    const question = this.generateSingleQuestion(difficulty, preferredCategory, "all", usedIds);
    return {
      question,
      isBoss,
      bossTitle,
      baseTimerSeconds,
    };
  }

  // Core single question generator combining curated items & strictly calibrated procedural generation
  static generateSingleQuestion(
    difficulty: QuizDifficulty,
    categoryFilter: QuizCategory | "all" = "all",
    eraFilter: QuizEra | "all" = "all",
    usedIds: Set<string> = new Set(),
    userCareer?: any,
    randomSeed?: number
  ): QuizQuestion {
    // 1. Check curated questions database
    const matchingCurated = COMPREHENSIVE_CURATED_QUESTIONS.filter((q) => {
      if (usedIds.has(q.id)) return false;
      if (difficulty && q.difficulty !== difficulty) return false;
      if (categoryFilter !== "all" && q.category !== categoryFilter) return false;
      if (eraFilter !== "all" && q.era !== eraFilter && q.era !== "all") return false;
      return true;
    });

    if (matchingCurated.length > 0 && Math.random() < 0.55) {
      const picked = matchingCurated[Math.floor(Math.random() * matchingCurated.length)];
      return this.shuffleQuestionOptions(this.enrichQuestionDossier(picked), randomSeed);
    }

    // 2. Check expansive verified database foundation
    const expandedQuestion = KnowledgeEngine.getMatchingExpandedQuestion(
      difficulty,
      categoryFilter,
      eraFilter,
      usedIds
    );
    if (expandedQuestion && Math.random() < 0.65) {
      return this.shuffleQuestionOptions(this.enrichQuestionDossier(expandedQuestion), randomSeed);
    }

    // 3. Procedural Generation strictly calibrated to difficulty tier
    try {
      if (difficulty === "easy") {
        return this.shuffleQuestionOptions(this.enrichQuestionDossier(this.generateEasyProcedural(categoryFilter, eraFilter, usedIds)), randomSeed);
      } else if (difficulty === "medium") {
        return this.shuffleQuestionOptions(this.enrichQuestionDossier(this.generateMediumProcedural(categoryFilter, eraFilter, usedIds)), randomSeed);
      } else if (difficulty === "hard") {
        return this.shuffleQuestionOptions(this.enrichQuestionDossier(this.generateHardProcedural(categoryFilter, eraFilter, usedIds)), randomSeed);
      } else {
        return this.shuffleQuestionOptions(this.enrichQuestionDossier(this.generateLegendaryProcedural(categoryFilter, eraFilter, usedIds)), randomSeed);
      }
    } catch {
      // Fallback
    }

    // Fallback: pick matching expanded question, curated, or first available
    const expandedFallback = KnowledgeEngine.getMatchingExpandedQuestion(difficulty, categoryFilter, eraFilter, usedIds);
    if (expandedFallback) return this.shuffleQuestionOptions(this.enrichQuestionDossier(expandedFallback), randomSeed);

    const fallback = COMPREHENSIVE_CURATED_QUESTIONS.find((q) => !usedIds.has(q.id) && q.difficulty === difficulty) ||
      COMPREHENSIVE_CURATED_QUESTIONS.find((q) => !usedIds.has(q.id)) ||
      COMPREHENSIVE_CURATED_QUESTIONS[0];
    return this.shuffleQuestionOptions(this.enrichQuestionDossier(fallback), randomSeed);
  }

  // Enriches any QuizQuestion's dossier with verified player career stats, club timelines, and honors
  private static enrichQuestionDossier(q: QuizQuestion): QuizQuestion {
    if (!q || !q.dossier) return q;
    const playerName = q.dossier.playerName || q.sourceData?.playerName;
    if (!playerName) return q;

    const existingFacts = Array.isArray(q.dossier.facts) ? [...q.dossier.facts] : [];
    const existingAchievements = Array.isArray(q.dossier.achievements) ? [...q.dossier.achievements] : [];
    let careerTimeline = q.dossier.careerTimeline ? [...q.dossier.careerTimeline] : undefined;

    const raw =
      RAW_PLAYERS[playerName] ||
      Object.values(RAW_PLAYERS).find((p) => SmartDistractorEngine.isSameEntity(p.name, playerName));
    const sep26 = SEPTEMBER_2026_ROSTER.find((p) => SmartDistractorEngine.isSameEntity(p.name, playerName));
    const histEntry = Object.entries(VERIFIED_HISTORIES).find(([name]) =>
      SmartDistractorEngine.isSameEntity(name, playerName),
    )?.[1];
    const wikiEntry = Object.entries(REAL_LIFE_WIKIPEDIA_DB).find(([name]) =>
      SmartDistractorEngine.isSameEntity(name, playerName),
    )?.[1];

    const pushUnique = (list: string[], value: string) => {
      if (!value) return;
      const lower = value.toLowerCase();
      if (!list.some((item) => item.toLowerCase().includes(lower.slice(0, 24)))) {
        list.push(value);
      }
    };

    if (sep26) {
      pushUnique(
        existingFacts,
        `Sep 2026 Status: ${sep26.club} (${sep26.position}, Age ${sep26.ageSep2026}, Market Value €${sep26.marketValue}M).`,
      );
      if (sep26.recentHonors && existingAchievements.length < 3) {
        sep26.recentHonors
          .split("•")
          .map((h) => h.trim())
          .filter(Boolean)
          .slice(0, 3)
          .forEach((h) => pushUnique(existingAchievements, h));
      }
    }

    if (raw) {
      if (raw.realStats?.goals && existingFacts.length < 4) {
        pushUnique(
          existingFacts,
          `Verified Career Output: ${raw.realStats.goals} goals${raw.realStats.assists ? ` & ${raw.realStats.assists} assists` : ""} (${raw.nation}).`,
        );
      }
      if (raw.realStats?.bdos && raw.realStats.bdos > 0) {
        pushUnique(existingAchievements, `${raw.realStats.bdos}x Ballon d'Or Winner`);
      }
      if (raw.realStats?.ucls && raw.realStats.ucls > 0) {
        pushUnique(existingAchievements, `${raw.realStats.ucls}x UEFA Champions League Winner`);
      }
      if (raw.realStats?.wcs && raw.realStats.wcs > 0) {
        pushUnique(existingAchievements, `${raw.realStats.wcs}x FIFA World Cup Champion`);
      }
    }

    if (wikiEntry && existingFacts.length < 4) {
      if (wikiEntry.realClubs && wikiEntry.realClubs.length > 0) {
        pushUnique(existingFacts, `Notable Clubs: ${wikiEntry.realClubs.slice(0, 4).join(", ")}.`);
      }
    }

    if (histEntry && histEntry.stints && histEntry.stints.length > 0 && !careerTimeline) {
      careerTimeline = histEntry.stints.slice(0, 5).map((s) => ({
        year: `${s.start}–${s.end}`,
        text: s.club,
      }));
    }

    return {
      ...q,
      dossier: {
        ...q.dossier,
        subtitle:
          q.dossier.subtitle ||
          (sep26
            ? `${sep26.nationality} • ${sep26.position} • ${sep26.club}`
            : raw
            ? `${raw.nation} • ${raw.type}`
            : q.dossier.subtitle),
        facts: existingFacts.slice(0, 5),
        achievements: existingAchievements.length > 0 ? existingAchievements.slice(0, 4) : q.dossier.achievements,
        careerTimeline,
      },
    };
  }

  // =========================================================================
  // EASY PROCEDURAL GENERATOR (Mainstream Icons, Famous Clubs, Core Records)
  // =========================================================================
  private static generateEasyProcedural(
    categoryFilter: QuizCategory | "all",
    eraFilter: QuizEra | "all",
    usedIds: Set<string>
  ): QuizQuestion {
    const generators = [
      // Easy Generator A: Prime iconic player and their famous club with Smart Distractors
      () => {
        const icons = [
          { name: "Lionel Messi", club: "Barcelona", era: "2010s" as QuizEra, years: "2004–2021", nation: "Argentina" },
          { name: "Cristiano Ronaldo", club: "Real Madrid", era: "2010s" as QuizEra, years: "2009–2018", nation: "Portugal" },
          { name: "Francesco Totti", club: "AS Roma", era: "2000s" as QuizEra, years: "1992–2017", nation: "Italy" },
          { name: "Paolo Maldini", club: "AC Milan", era: "1990s" as QuizEra, years: "1985–2009", nation: "Italy" },
          { name: "Steven Gerrard", club: "Liverpool", era: "2000s" as QuizEra, years: "1998–2015", nation: "England" },
          { name: "Paul Scholes", club: "Manchester United", era: "2000s" as QuizEra, years: "1993–2013", nation: "England" },
          { name: "Carles Puyol", club: "Barcelona", era: "2000s" as QuizEra, years: "1999–2014", nation: "Spain" },
          { name: "Philipp Lahm", club: "Bayern Munich", era: "2010s" as QuizEra, years: "2002–2017", nation: "Germany" },
          { name: "Thierry Henry", club: "Arsenal", era: "2000s" as QuizEra, years: "1999–2007", nation: "France" },
          { name: "Zinedine Zidane", club: "Real Madrid", era: "2000s" as QuizEra, years: "2001–2006", nation: "France" },
        ];
        const target = icons[Math.floor(Math.random() * icons.length)];
        const distractors = SmartDistractorEngine.getSmartClubDistractors(target.club, "ROOKIE", 3);
        const options = this.shuffle([target.club, ...distractors]) as [string, string, string, string];
        const correctIndex = options.indexOf(target.club);

        return {
          id: `proc_easy_club_${target.name.replace(/\s+/g, "_")}`,
          question: `Which iconic club is legendary superstar ${target.name} most famously associated with during his prime years (${target.years})?`,
          options,
          correctIndex,
          difficulty: "easy" as QuizDifficulty,
          category: "players" as QuizCategory,
          era: target.era,
          explanation: `${target.name} became a club legend representing ${target.club} between ${target.years}.`,
          historicalContext: `Regarded as one of the defining symbols of ${target.club}'s modern heritage.`,
          sourceData: { playerName: target.name, clubName: target.club },
          dossier: {
            title: `${target.name} • ${target.club} Legend`,
            playerName: target.name,
            clubName: target.club,
            facts: [`Represented ${target.club} from ${target.years}.`, `National team: ${target.nation}.`],
            legacyImpact: `A revered icon in ${target.club}'s illustrious history.`,
          },
        };
      },

      // Easy Generator B: Famous World Cup Winner Nations
      () => {
        const wcWinners = [
          { year: 2026, champion: "Spain", runnerUp: "Argentina", host: "North America", star: "Rodri" },
          { year: 2022, champion: "Argentina", runnerUp: "France", host: "Qatar", star: "Lionel Messi" },
          { year: 2018, champion: "France", runnerUp: "Croatia", host: "Russia", star: "Kylian Mbappé" },
          { year: 2014, champion: "Germany", runnerUp: "Argentina", host: "Brazil", star: "Mario Götze" },
          { year: 2010, champion: "Spain", runnerUp: "Netherlands", host: "South Africa", star: "Andrés Iniesta" },
          { year: 2006, champion: "Italy", runnerUp: "France", host: "Germany", star: "Fabio Cannavaro" },
          { year: 2002, champion: "Brazil", runnerUp: "Germany", host: "South Korea & Japan", star: "Ronaldo Nazário" },
          { year: 1998, champion: "France", runnerUp: "Brazil", host: "France", star: "Zinedine Zidane" },
        ];
        const target = wcWinners[Math.floor(Math.random() * wcWinners.length)];
        const nations = ["Brazil", "Germany", "Italy", "Argentina", "France", "Spain", "England", "Netherlands"];
        const distractors = this.shuffle(nations.filter((n) => n !== target.champion)).slice(0, 3);
        const options = this.shuffle([target.champion, ...distractors]) as [string, string, string, string];
        const correctIndex = options.indexOf(target.champion);

        return {
          id: `proc_easy_wc_${target.year}`,
          question: `Which national team won the ${target.year} FIFA World Cup hosted in ${target.host}?`,
          options,
          correctIndex,
          difficulty: "easy" as QuizDifficulty,
          category: "world_cup" as QuizCategory,
          era: this.getEraFromYear(target.year),
          explanation: `${target.champion} defeated ${target.runnerUp} to lift the FIFA World Cup trophy in ${target.year}.`,
          historicalContext: `Spearheaded by tournament star ${target.star} on their march to world glory.`,
          sourceData: { year: target.year, competition: "FIFA World Cup" },
          dossier: {
            title: `${target.champion} • ${target.year} World Cup Champions`,
            era: this.getEraFromYear(target.year),
            facts: [
              `Defeated ${target.runnerUp} in the final match in ${target.host}.`,
              `Tournament standout: ${target.star}.`,
            ],
            legacyImpact: `One of the celebrated World Cup triumphs in association football history.`,
          },
        };
      },

      // Easy Generator C: Iconic Champions League Winners with Smart Distractors
      () => {
        const uclWinners = [
          { year: 2026, winner: "Paris Saint-Germain", opponent: "Arsenal", venue: "Puskás Aréna (Budapest)" },
          { year: 2024, winner: "Real Madrid", opponent: "Borussia Dortmund", venue: "Wembley Stadium (London)" },
          { year: 2023, winner: "Manchester City", opponent: "Inter Milan", venue: "Atatürk Olympic Stadium (Istanbul)" },
          { year: 2022, winner: "Real Madrid", opponent: "Liverpool", venue: "Stade de France (Paris)" },
          { year: 2021, winner: "Chelsea", opponent: "Manchester City", venue: "Estádio do Dragão (Porto)" },
          { year: 2020, winner: "Bayern Munich", opponent: "PSG", venue: "Estádio da Luz (Lisbon)" },
          { year: 2019, winner: "Liverpool", opponent: "Tottenham Hotspur", venue: "Metropolitano Stadium (Madrid)" },
          { year: 2015, winner: "Barcelona", opponent: "Juventus", venue: "Olympiastadion (Berlin)" },
          { year: 2008, winner: "Manchester United", opponent: "Chelsea", venue: "Luzhniki Stadium (Moscow)" },
        ];
        const target = uclWinners[Math.floor(Math.random() * uclWinners.length)];
        const distractors = SmartDistractorEngine.getSmartClubDistractors(target.winner, "ROOKIE", 3, [target.opponent]);
        const options = this.shuffle([target.winner, ...distractors]) as [string, string, string, string];
        const correctIndex = options.indexOf(target.winner);

        return {
          id: `proc_easy_ucl_${target.year}`,
          question: `Which club was crowned UEFA Champions League winners in ${target.year} after defeating ${target.opponent} in the final?`,
          options,
          correctIndex,
          difficulty: "easy" as QuizDifficulty,
          category: "ucl" as QuizCategory,
          era: this.getEraFromYear(target.year),
          explanation: `${target.winner} defeated ${target.opponent} in ${target.venue} to win the ${target.year} Champions League.`,
          historicalContext: `A landmark continental triumph in European club football.`,
          sourceData: { clubName: target.winner, year: target.year, competition: "UEFA Champions League" },
          dossier: {
            title: `${target.winner} • ${target.year} Champions League Glory`,
            clubName: target.winner,
            era: this.getEraFromYear(target.year),
            facts: [`Defeated ${target.opponent} in the final.`, `Venue: ${target.venue}.`],
            legacyImpact: "Cemented the club's status among the elite European champions.",
          },
        };
      },

      // Easy Generator D: Global Household Icons from GLOBAL_FOOTBALL_DATABASE
      () => {
        const householdIcons = GLOBAL_FOOTBALL_DATABASE.filter((g) => g.popularityTier === "Household");
        const target = householdIcons[Math.floor(Math.random() * householdIcons.length)] || GLOBAL_FOOTBALL_DATABASE[0];
        const distractors = SmartDistractorEngine.getSmartPlayerDistractors(target.name, "ROOKIE", 3);
        const options = this.shuffle([target.name, ...distractors]) as [string, string, string, string];
        const correctIndex = options.indexOf(target.name);

        return {
          id: `proc_easy_global_${target.name.replace(/\s+/g, "_")}`,
          question: `Which world football superstar from ${target.nation} is celebrated for: ${target.careerHighlights[0]}?`,
          options,
          correctIndex,
          difficulty: "easy" as QuizDifficulty,
          category: "players" as QuizCategory,
          era: target.era,
          explanation: `${target.name} (${target.nation}) achieved: ${target.careerHighlights[0]}`,
          historicalContext: target.careerHighlights[1] || `A renowned superstar of ${target.nation} football history.`,
          sourceData: { playerName: target.name },
          dossier: {
            title: `${target.name} • Global Football Icon`,
            playerName: target.name,
            era: target.era,
            facts: target.careerHighlights,
            legacyImpact: target.uniqueSignatureClue,
          },
        };
      },
    ];

    const pick = generators[Math.floor(Math.random() * generators.length)];
    return pick();
  }

  // =========================================================================
  // MEDIUM PROCEDURAL GENERATOR (Tournament Finals, Mid-Career Transfers, Golden Boots)
  // =========================================================================
  private static generateMediumProcedural(
    categoryFilter: QuizCategory | "all",
    eraFilter: QuizEra | "all",
    usedIds: Set<string>
  ): QuizQuestion {
    const generators = [
      // Medium A: Mid-career verified club transfers with Smart Distractors
      () => {
        const transfers = [
          { name: "Ronaldo Nazário", club: "Inter Milan", years: "1997–2002", previous: "Barcelona" },
          { name: "Thierry Henry", club: "Barcelona", years: "2007–2010", previous: "Arsenal" },
          { name: "Zlatan Ibrahimović", club: "PSG", years: "2012–2016", previous: "AC Milan" },
          { name: "Luka Modrić", club: "Tottenham Hotspur", years: "2008–2012", previous: "Dinamo Zagreb" },
          { name: "Luis Suárez", club: "Liverpool", years: "2011–2014", previous: "Ajax" },
          { name: "Karim Benzema", club: "Lyon", years: "2004–2009", previous: "Youth Academy" },
          { name: "Kevin De Bruyne", club: "Wolfsburg", years: "2014–2015", previous: "Chelsea" },
          { name: "Mohamed Salah", club: "Roma", years: "2015–2017", previous: "Chelsea" },
          { name: "Robert Lewandowski", club: "Borussia Dortmund", years: "2010–2014", previous: "Lech Poznań" },
          { name: "Erling Haaland", club: "Borussia Dortmund", years: "2020–2022", previous: "Red Bull Salzburg" },
        ];
        const target = transfers[Math.floor(Math.random() * transfers.length)];
        const distractors = SmartDistractorEngine.getSmartClubDistractors(target.club, "FAN", 3, [target.previous]);
        const options = this.shuffle([target.club, ...distractors]) as [string, string, string, string];
        const correctIndex = options.indexOf(target.club);

        return {
          id: `proc_med_stint_${target.name.replace(/\s+/g, "_")}`,
          question: `Between ${target.years}, which club did ${target.name} represent after leaving ${target.previous}?`,
          options,
          correctIndex,
          difficulty: "medium" as QuizDifficulty,
          category: "transfers" as QuizCategory,
          era: this.getEraFromYear(parseInt(target.years.split("–")[0])),
          explanation: `${target.name} joined ${target.club} from ${target.previous} and played there between ${target.years}.`,
          historicalContext: `A pivotal chapter in ${target.name}'s ascent to world football stardom.`,
          sourceData: { playerName: target.name, clubName: target.club },
          dossier: {
            title: `${target.name} • ${target.club} Era (${target.years})`,
            playerName: target.name,
            clubName: target.club,
            facts: [`Represented ${target.club} from ${target.years}.`, `Transferred from: ${target.previous}.`],
            legacyImpact: "Showcased world-class ability in a top domestic and continental campaign.",
          },
        };
      },

      // Medium B: Ballon d'Or winners with Smart Distractors
      () => {
        const bdoWinners = [
          { year: 2026, winner: "Harry Kane", club: "Bayern Munich", runnerUp: "Kylian Mbappé", nation: "England" },
          { year: 2025, winner: "Ousmane Dembélé", club: "Paris Saint-Germain", runnerUp: "Lamine Yamal", nation: "France" },
          { year: 2024, winner: "Rodri", club: "Manchester City", runnerUp: "Vinícius Júnior", nation: "Spain" },
          { year: 2007, winner: "Kaká", club: "AC Milan", runnerUp: "Cristiano Ronaldo", nation: "Brazil" },
          { year: 2006, winner: "Fabio Cannavaro", club: "Juventus / Real Madrid", runnerUp: "Gianluigi Buffon", nation: "Italy" },
          { year: 2005, winner: "Ronaldinho", club: "Barcelona", runnerUp: "Frank Lampard", nation: "Brazil" },
          { year: 2004, winner: "Andriy Shevchenko", club: "AC Milan", runnerUp: "Deco", nation: "Ukraine" },
          { year: 2003, winner: "Pavel Nedvěd", club: "Juventus", runnerUp: "Thierry Henry", nation: "Czech Republic" },
          { year: 2001, winner: "Michael Owen", club: "Liverpool", runnerUp: "Raúl", nation: "England" },
          { year: 2000, winner: "Luís Figo", club: "Barcelona / Real Madrid", runnerUp: "Zinedine Zidane", nation: "Portugal" },
          { year: 1999, winner: "Rivaldo", club: "Barcelona", runnerUp: "David Beckham", nation: "Brazil" },
          { year: 1998, winner: "Zinedine Zidane", club: "Juventus", runnerUp: "Davor Šuker", nation: "France" },
          { year: 1995, winner: "George Weah", club: "PSG / AC Milan", runnerUp: "Jürgen Klinsmann", nation: "Liberia" },
        ];
        const target = bdoWinners[Math.floor(Math.random() * bdoWinners.length)];
        const distractors = SmartDistractorEngine.getSmartPlayerDistractors(target.winner, "FAN", 3, [target.runnerUp]);
        const options = this.shuffle([target.winner, ...distractors]) as [string, string, string, string];
        const correctIndex = options.indexOf(target.winner);

        return {
          id: `proc_med_bdo_${target.year}`,
          question: `Which superstar from ${target.nation} was awarded the prestigious Ballon d'Or in ${target.year} after an outstanding season for ${target.club}?`,
          options,
          correctIndex,
          difficulty: "medium" as QuizDifficulty,
          category: "ballon_dor" as QuizCategory,
          era: this.getEraFromYear(target.year),
          explanation: `${target.winner} won the ${target.year} Ballon d'Or, finishing ahead of ${target.runnerUp}.`,
          historicalContext: `Awarded annually by France Football to recognize the premier player in world football.`,
          sourceData: { playerName: target.winner, year: target.year, competition: "Ballon d'Or" },
          dossier: {
            title: `${target.winner} • ${target.year} Ballon d'Or Laureate`,
            playerName: target.winner,
            clubName: target.club,
            era: this.getEraFromYear(target.year),
            facts: [
              `Crowned Ballon d'Or winner in ${target.year}.`,
              `Runner-up in voting: ${target.runnerUp}.`,
            ],
            legacyImpact: "Recognized as the best footballer in the world during this peak season.",
          },
        };
      },

      // Medium C: World Cup Golden Boot Winners with Smart Distractors
      () => {
        const goldenBoots = [
          { year: 2014, winner: "James Rodríguez", goals: 6, nation: "Colombia" },
          { year: 2010, winner: "Thomas Müller", goals: 5, nation: "Germany" },
          { year: 2006, winner: "Miroslav Klose", goals: 5, nation: "Germany" },
          { year: 2002, winner: "Ronaldo Nazário", goals: 8, nation: "Brazil" },
          { year: 1998, winner: "Davor Šuker", goals: 6, nation: "Croatia" },
          { year: 1990, winner: "Salvatore Schillaci", goals: 6, nation: "Italy" },
          { year: 1986, winner: "Gary Lineker", goals: 6, nation: "England" },
        ];
        const target = goldenBoots[Math.floor(Math.random() * goldenBoots.length)];
        const distractors = SmartDistractorEngine.getSmartPlayerDistractors(target.winner, "FAN", 3);
        const options = this.shuffle([target.winner, ...distractors]) as [string, string, string, string];
        const correctIndex = options.indexOf(target.winner);

        return {
          id: `proc_med_wc_gb_${target.year}`,
          question: `Who won the FIFA World Cup Golden Boot as tournament top goalscorer in ${target.year} (${target.nation}) with ${target.goals} goals?`,
          options,
          correctIndex,
          difficulty: "medium" as QuizDifficulty,
          category: "world_cup" as QuizCategory,
          era: this.getEraFromYear(target.year),
          explanation: `${target.winner} scored ${target.goals} goals for ${target.nation} to claim the Golden Boot at the ${target.year} World Cup.`,
          historicalContext: `A memorable individual scoring performance on football's greatest stage.`,
          sourceData: { playerName: target.winner, statValue: target.goals, year: target.year },
          dossier: {
            title: `${target.winner} • ${target.year} World Cup Golden Boot`,
            playerName: target.winner,
            era: this.getEraFromYear(target.year),
            facts: [
              `Scored ${target.goals} goals for ${target.nation}.`,
              `Awarded the official FIFA World Cup Golden Boot.`,
            ],
            legacyImpact: "Entered the exclusive fraternity of World Cup top goalscorers.",
          },
        };
      },

      // Medium D: Cult Champions from GLOBAL_FOOTBALL_DATABASE
      () => {
        const cultHeroes = GLOBAL_FOOTBALL_DATABASE.filter((g) => g.popularityTier === "Recognizable");
        const target = cultHeroes[Math.floor(Math.random() * cultHeroes.length)] || GLOBAL_FOOTBALL_DATABASE[0];
        const distractors = SmartDistractorEngine.getSmartPlayerDistractors(target.name, "FAN", 3);
        const options = this.shuffle([target.name, ...distractors]) as [string, string, string, string];
        const correctIndex = options.indexOf(target.name);

        return {
          id: `proc_med_cult_${target.name.replace(/\s+/g, "_")}`,
          question: `Which renowned ${target.detailedRole} from ${target.nation} is celebrated for: ${target.careerHighlights[0]}?`,
          options,
          correctIndex,
          difficulty: "medium" as QuizDifficulty,
          category: "players" as QuizCategory,
          era: target.era,
          explanation: `${target.name} achieved: ${target.careerHighlights[0]} (Represented ${target.clubs.slice(0, 3).join(", ")}).`,
          historicalContext: target.uniqueSignatureClue,
          sourceData: { playerName: target.name, clubs: target.clubs },
          dossier: {
            title: `${target.name} • Cult Icon`,
            playerName: target.name,
            era: target.era,
            facts: target.careerHighlights,
            legacyImpact: target.uniqueSignatureClue,
          },
        };
      },
    ];

    const pick = generators[Math.floor(Math.random() * generators.length)];
    return pick();
  }

  // =========================================================================
  // HARD PROCEDURAL GENERATOR (Runner-Ups, Obscure Early Stints, Historical Records)
  // =========================================================================
  private static generateHardProcedural(
    categoryFilter: QuizCategory | "all",
    eraFilter: QuizEra | "all",
    usedIds: Set<string>
  ): QuizQuestion {
    const generators = [
      // Hard A: Champions League Final Losing Finalists / Runner-ups with Smart Distractors
      () => {
        const uclRunnerUps = [
          { year: 2004, runnerUp: "AS Monaco", champion: "Porto", score: "3-0", venue: "Gelsenkirchen" },
          { year: 2002, runnerUp: "Bayer Leverkusen", champion: "Real Madrid", score: "2-1", venue: "Glasgow" },
          { year: 2001, runnerUp: "Valencia", champion: "Bayern Munich", score: "1-1 (5-4 pen)", venue: "Milan" },
          { year: 2000, runnerUp: "Valencia", champion: "Real Madrid", score: "3-0", venue: "Paris" },
          { year: 2006, runnerUp: "Arsenal", champion: "Barcelona", score: "2-1", venue: "Paris" },
          { year: 2013, runnerUp: "Borussia Dortmund", champion: "Bayern Munich", score: "2-1", venue: "London" },
          { year: 2014, runnerUp: "Atlético Madrid", champion: "Real Madrid", score: "4-1 (aet)", venue: "Lisbon" },
          { year: 2019, runnerUp: "Tottenham Hotspur", champion: "Liverpool", score: "2-0", venue: "Madrid" },
        ];
        const target = uclRunnerUps[Math.floor(Math.random() * uclRunnerUps.length)];
        const distractors = SmartDistractorEngine.getSmartClubDistractors(target.runnerUp, "EXPERT", 3, [target.champion]);
        const options = this.shuffle([target.runnerUp, ...distractors]) as [string, string, string, string];
        const correctIndex = options.indexOf(target.runnerUp);

        return {
          id: `proc_hard_ucl_runner_${target.year}`,
          question: `In the ${target.year} UEFA Champions League Final in ${target.venue}, which underdog/runner-up club was defeated by ${target.champion} (${target.score})?`,
          options,
          correctIndex,
          difficulty: "hard" as QuizDifficulty,
          category: "ucl" as QuizCategory,
          era: this.getEraFromYear(target.year),
          explanation: `${target.runnerUp} reached the ${target.year} Champions League Final, narrowly missing out to ${target.champion}.`,
          historicalContext: `A memorable continental campaign that captured the imagination of European football fans.`,
          sourceData: { clubName: target.runnerUp, year: target.year, competition: "UEFA Champions League" },
          dossier: {
            title: `${target.runnerUp} • ${target.year} Champions League Finalist`,
            clubName: target.runnerUp,
            era: this.getEraFromYear(target.year),
            facts: [
              `Finished as runner-up in ${target.year} to ${target.champion} (${target.score}).`,
              `Final played at ${target.venue}.`,
            ],
            legacyImpact: "A historic high watermark in the club's continental story.",
          },
        };
      },

      // Hard B: Ballon d'Or Runner-Ups / 2nd Place Finishers with Smart Distractors
      () => {
        const podiums = [
          { year: 2010, winner: "Lionel Messi", runnerUp: "Andrés Iniesta", third: "Xavi Hernández" },
          { year: 2013, winner: "Cristiano Ronaldo", runnerUp: "Lionel Messi", third: "Franck Ribéry" },
          { year: 2019, winner: "Lionel Messi", runnerUp: "Virgil van Dijk", third: "Cristiano Ronaldo" },
          { year: 2021, winner: "Lionel Messi", runnerUp: "Robert Lewandowski", third: "Jorginho" },
          { year: 2023, winner: "Lionel Messi", runnerUp: "Erling Haaland", third: "Kylian Mbappé" },
          { year: 2003, winner: "Pavel Nedvěd", runnerUp: "Thierry Henry", third: "Paolo Maldini" },
          { year: 2004, winner: "Andriy Shevchenko", runnerUp: "Deco", third: "Ronaldinho" },
          { year: 1999, winner: "Rivaldo", runnerUp: "David Beckham", third: "Andriy Shevchenko" },
        ];
        const target = podiums[Math.floor(Math.random() * podiums.length)];
        const distractors = SmartDistractorEngine.getSmartPlayerDistractors(target.runnerUp, "EXPERT", 3, [target.winner]);
        const options = this.shuffle([target.runnerUp, ...distractors]) as [string, string, string, string];
        const correctIndex = options.indexOf(target.runnerUp);

        return {
          id: `proc_hard_bdo_runner_${target.year}`,
          question: `Who finished in 2nd place (runner-up) in the ${target.year} Ballon d'Or voting behind winner ${target.winner}?`,
          options,
          correctIndex,
          difficulty: "hard" as QuizDifficulty,
          category: "ballon_dor" as QuizCategory,
          era: this.getEraFromYear(target.year),
          explanation: `${target.runnerUp} finished 2nd in the ${target.year} Ballon d'Or voting, while ${target.third} finished 3rd.`,
          historicalContext: `A fiercely debated voting outcome following exceptional club and international campaigns.`,
          sourceData: { playerName: target.runnerUp, year: target.year, competition: "Ballon d'Or" },
          dossier: {
            title: `${target.runnerUp} • ${target.year} Ballon d'Or Silver Award`,
            playerName: target.runnerUp,
            era: this.getEraFromYear(target.year),
            facts: [
              `Finished 2nd behind ${target.winner} in ${target.year}.`,
              `3rd place finisher: ${target.third}.`,
            ],
            legacyImpact: "Acknowledged among the top two individual performers on the planet that year.",
          },
        };
      },

      // Hard C: Obscure or early career club stints of legends with Smart Distractors
      () => {
        const earlyStints = [
          { name: "Dennis Bergkamp", club: "Inter Milan", years: "1993–1995", note: "Won the 1994 UEFA Cup before joining Arsenal" },
          { name: "Thierry Henry", club: "Juventus", years: "1999", note: "Played 19 games before Arsène Wenger signed him for Arsenal" },
          { name: "Samuel Eto'o", club: "Real Madrid", years: "1997–2000", note: "Made only 3 senior league appearances before breaking out at Mallorca" },
          { name: "Andrea Pirlo", club: "Inter Milan", years: "1998–2001", note: "Played as an attacking midfielder before Carlo Ancelotti moved him to deep-lying playmaker at AC Milan" },
          { name: "Clarence Seedorf", club: "Sampdoria", years: "1995–1996", note: "Spent one season in Serie A before moving to Real Madrid" },
          { name: "Pep Guardiola", club: "Brescia", years: "2001–2002", note: "Played alongside Roberto Baggio in Serie A after leaving Barcelona" },
          { name: "Roberto Baggio", club: "Bologna", years: "1997–1998", note: "Scored 22 Serie A goals in one season to earn his spot at the 1998 World Cup" },
          { name: "Zlatan Ibrahimović", club: "Malmö FF", years: "1999–2001", note: "Boyhood club where he scored 16 goals before moving to Ajax" },
        ];
        const target = earlyStints[Math.floor(Math.random() * earlyStints.length)];
        const distractors = SmartDistractorEngine.getSmartClubDistractors(target.club, "EXPERT", 3);
        const options = this.shuffle([target.club, ...distractors]) as [string, string, string, string];
        const correctIndex = options.indexOf(target.club);

        return {
          id: `proc_hard_early_${target.name.replace(/\s+/g, "_")}`,
          question: `In his earlier career (${target.years}), which club did ${target.name} represent? (${target.note})`,
          options,
          correctIndex,
          difficulty: "hard" as QuizDifficulty,
          category: "players" as QuizCategory,
          era: this.getEraFromYear(parseInt(target.years.split("–")[0])),
          explanation: `${target.name} represented ${target.club} during the ${target.years} period. ${target.note}.`,
          historicalContext: `A fascinating and often overlooked milestone in a legendary player's career.`,
          sourceData: { playerName: target.name, clubName: target.club },
          dossier: {
            title: `${target.name} • ${target.club} Chapter (${target.years})`,
            playerName: target.name,
            clubName: target.club,
            facts: [target.note],
            legacyImpact: "A formative period that paved the way for subsequent historic triumphs.",
          },
        };
      },

      // Hard D: Regional Icons & Rare Milestones from GLOBAL_FOOTBALL_DATABASE
      () => {
        const cultHeroes = GLOBAL_FOOTBALL_DATABASE.filter(
          (g) => g.popularityTier === "Hardcore" || g.popularityTier === "Obscure"
        );
        const target = cultHeroes[Math.floor(Math.random() * cultHeroes.length)] || GLOBAL_FOOTBALL_DATABASE[0];
        const distractors = SmartDistractorEngine.getSmartPlayerDistractors(target.name, "EXPERT", 3);
        const options = this.shuffle([target.name, ...distractors]) as [string, string, string, string];
        const correctIndex = options.indexOf(target.name);

        return {
          id: `proc_hard_global_${target.name.replace(/\s+/g, "_")}`,
          question: `Which renowned ${target.nation} ${target.detailedRole} is celebrated for: ${target.careerHighlights[0]}?`,
          options,
          correctIndex,
          difficulty: "hard" as QuizDifficulty,
          category: "history" as QuizCategory,
          era: target.era,
          explanation: `${target.name} (${target.nation}) made ${target.internationalCaps} caps and was famous for: ${target.uniqueSignatureClue}`,
          historicalContext: `Key clubs represented: ${target.clubs.slice(0, 3).join(", ")}.`,
          sourceData: { playerName: target.name, clubs: target.clubs },
          dossier: {
            title: `${target.name} • Deep Lore Icon`,
            playerName: target.name,
            era: target.era,
            facts: target.careerHighlights,
            legacyImpact: target.uniqueSignatureClue,
          },
        };
      },
    ];

    const pick = generators[Math.floor(Math.random() * generators.length)];
    return pick();
  }

  // =========================================================================
  // LEGENDARY PROCEDURAL GENERATOR (Pre-1990 European Cup, Rare BDO, Pioneers)
  // =========================================================================
  private static generateLegendaryProcedural(
    categoryFilter: QuizCategory | "all",
    eraFilter: QuizEra | "all",
    usedIds: Set<string>
  ): QuizQuestion {
    const legendaryQuestions: QuizQuestion[] = [
      {
        id: "proc_leg_1967_celtic_lisbon",
        question: "In the 1967 European Cup Final in Lisbon, Celtic defeated Helenio Herrera's Inter Milan 2-1 to become the first British club to conquer Europe. What famous nickname was given to this squad?",
        options: ["The Lisbon Lions", "The Celtic Crusaders", "The Lisbon Immortals", "The Green Warriors"],
        correctIndex: 0,
        difficulty: "legendary",
        category: "ucl",
        era: "all",
        explanation: "Managed by Jock Stein, the entire 11-man starting lineup were born within 30 miles of Celtic Park in Glasgow, earning the immortal moniker 'The Lisbon Lions'.",
        historicalContext: "Tommy Gemmell and Stevie Chalmers scored Celtic's goals in the 2-1 triumph at the Estádio Nacional.",
        sourceData: { clubName: "Celtic", year: 1967, competition: "European Cup" },
        dossier: {
          title: "The Lisbon Lions • Celtic 1967 European Cup",
          clubName: "Celtic",
          era: "all",
          facts: [
            "First British club to win the European Cup.",
            "All players born within a 30-mile radius of Celtic Park.",
          ],
          legacyImpact: "Celebrated as the ultimate triumph of local roots and attacking football over defensive Catenaccio.",
        },
      },
      {
        id: "proc_leg_bdo_1986_belanov",
        question: "Which Dynamo Kyiv and Soviet Union forward won the 1986 Ballon d'Or after a spectacular World Cup hat-trick against Belgium and European Cup Winners' Cup glory?",
        options: ["Igor Belanov", "Oleg Blokhin", "Rinat Dasayev", "Aleksandr Zavarov"],
        correctIndex: 0,
        difficulty: "legendary",
        category: "ballon_dor",
        era: "1980s",
        explanation: "Igor Belanov won the 1986 Ballon d'Or with 84 points ahead of Gary Lineker (62 pts) and Emilio Butragueño (59 pts).",
        historicalContext: "Belanov was the spearhead of Valeriy Lobanovskyi's tactically revolutionized Dynamo Kyiv side.",
        sourceData: { playerName: "Igor Belanov", year: 1986, competition: "Ballon d'Or" },
        dossier: {
          title: "Igor Belanov • 1986 Ballon d'Or Laureate",
          playerName: "Igor Belanov",
          clubName: "Dynamo Kyiv / Soviet Union",
          era: "1980s",
          facts: [
            "Won the 1986 Ballon d'Or for Dynamo Kyiv.",
            "Scored a memorable hat-trick in the 1986 World Cup round of 16.",
          ],
          legacyImpact: "A testament to the scientific and physical footballing revolution of Soviet tactical systems.",
        },
      },
      {
        id: "proc_leg_tactics_catenaccio",
        question: "Which Argentine-French coach perfected the ultra-defensive 'Catenaccio' tactical system with a sweeper (libero) at Inter Milan in the 1960s ('La Grande Inter')?",
        options: ["Helenio Herrera", "Nereo Rocco", "Rinus Michels", "Béla Guttmann"],
        correctIndex: 0,
        difficulty: "legendary",
        category: "tactics",
        era: "all",
        explanation: "Helenio Herrera guided Inter Milan to back-to-back European Cups (1964, 1965) with his rigorous implementation of Catenaccio, featuring Armando Picchi as libero and Giacinto Facchetti as attacking full-back.",
        historicalContext: "Herrera was also a pioneer in sports psychology, strict player diets, and motivational slogans inside the dressing room.",
        sourceData: { playerName: "Helenio Herrera", competition: "Tactical Innovations" },
        dossier: {
          title: "Helenio Herrera • Master of Catenaccio & La Grande Inter",
          playerName: "Helenio Herrera",
          clubName: "Inter Milan",
          era: "all",
          facts: [
            "Won back-to-back European Cups (1964, 1965) and 3 Serie A titles with Inter Milan.",
            "Popularized the modern psychological and tactical discipline of professional managers.",
          ],
          legacyImpact: "One of the most influential and revolutionary tactical figures in world football history.",
        },
      },
      {
        id: "proc_leg_just_fontaine_13_goals",
        question: "At the 1958 FIFA World Cup in Sweden, French striker Just Fontaine set the all-time single-tournament scoring record by scoring how many goals in just 6 games?",
        options: ["13 Goals (All-Time Record)", "11 Goals", "15 Goals", "10 Goals"],
        correctIndex: 0,
        difficulty: "legendary",
        category: "records",
        era: "all",
        explanation: "Just Fontaine scored 13 goals in 6 matches in 1958 (including 4 against West Germany in the third-place match), wearing borrowed boots from teammate Stéphane Bruey.",
        historicalContext: "Fontaine's 13 goals in a single tournament is a World Cup record that has stood for over 65 years.",
        sourceData: { playerName: "Just Fontaine", statValue: "13 Goals in 1 Tournament", year: 1958 },
        dossier: {
          title: "Just Fontaine • 13 Goals at Sweden 1958",
          playerName: "Just Fontaine",
          clubName: "France / Reims",
          era: "all",
          facts: [
            "13 goals in 6 games (2.17 goals per game).",
            "Scored in every single match of the 1958 World Cup.",
          ],
          legacyImpact: "Widely regarded by sports historians as an unbreakable World Cup tournament milestone.",
        },
      },
      {
        id: "proc_leg_scirea_libero",
        question: "Which legendary Juventus and Italy libero won the 1982 World Cup and every UEFA club competition while famously receiving zero red cards throughout his 700+ career appearances?",
        options: ["Gaetano Scirea", "Franco Baresi", "Ruud Krol", "Daniel Passarella"],
        correctIndex: 0,
        difficulty: "legendary",
        category: "players",
        era: "1980s",
        explanation: "Gaetano Scirea was renowned for his elegance, sportsmanship, and tactical intelligence as a libero, winning 7 Serie A titles, the 1982 World Cup, and every UEFA competition with Juventus.",
        historicalContext: "Scirea tragically passed away in a car accident in Poland in 1989 while scouting an upcoming European opponent.",
        sourceData: { playerName: "Gaetano Scirea", clubName: "Juventus" },
        dossier: {
          title: "Gaetano Scirea • The Gentleman Libero",
          playerName: "Gaetano Scirea",
          era: "1980s",
          facts: ["Zero red cards in 700+ appearances.", "1982 World Cup Champion with Italy."],
          legacyImpact: "The ultimate archetype of elegance and clean defensive mastery.",
        },
      },
      {
        id: "proc_leg_figueroa_chile",
        question: "Which Chilean defender was voted South American Footballer of the Year three consecutive times (1974, 1975, 1976) ahead of Zico and Rivelino?",
        options: ["Elías Figueroa", "Héctor Chumpitaz", "Daniel Passarella", "Alberto Quintano"],
        correctIndex: 0,
        difficulty: "legendary",
        category: "history",
        era: "all",
        explanation: "Elías Figueroa was celebrated as 'Don Elías', conquering Brazilian football with Internacional (scoring the famous 'Illuminated Goal' in 1975) and leading Peñarol to Uruguayan dominance.",
        historicalContext: "Pelé famously remarked: 'Figueroa is the only defender who was as good as I was as an attacker.'",
        sourceData: { playerName: "Elías Figueroa", clubName: "Internacional / Peñarol" },
        dossier: {
          title: "Elías Figueroa • Don Elías",
          playerName: "Elías Figueroa",
          era: "all",
          facts: ["3-time South American Footballer of the Year.", "Led Internacional to back-to-back Brasileirão championships."],
          legacyImpact: "Widely regarded as the greatest South American center-back in football history.",
        },
      },
    ];

    return legendaryQuestions[Math.floor(Math.random() * legendaryQuestions.length)];
  }

  // --- CHALLENGE 1: WHO AM I GENERATOR (HIGH-DIFFICULTY LOGICAL DISTRACTORS & INFORMATION ENTROPY) ---
  static generateWhoAmIChallenge(): WhoAmIItem {
    return MysteryDeductionEngine.generateMysteryPlayer("career", "EXPERT");
  }

  // --- CHALLENGE 2: CAREER PATH GENERATOR (CLOSE PEERS & ERA MATCHED) ---
  static generateCareerPathChallenge(): CareerPathItem {
    const names = Object.keys(VERIFIED_HISTORIES);
    const eligible = names.filter((n) => VERIFIED_HISTORIES[n].stints && VERIFIED_HISTORIES[n].stints.length >= 2);
    const chosen = eligible[Math.floor(Math.random() * eligible.length)] || "Cristiano Ronaldo";
    const hist = VERIFIED_HISTORIES[chosen];
    const raw = RAW_PLAYERS[chosen] || Object.values(RAW_PLAYERS).find((p) => p.name === chosen);
    const birthYear = raw?.birthYear || hist?.birthYear || 1990;
    const position = raw?.type || "Forward";

    const stints = hist.stints.map((s) => ({
      club: s.club,
      years: `${s.start}–${s.end}`,
    }));

    const otherEligible = eligible.filter((n) => n !== chosen);

    // Pick distractors who are peers in the same era and position
    const closePeers = otherEligible.filter((n) => {
      const otherRaw = RAW_PLAYERS[n] || Object.values(RAW_PLAYERS).find((p) => p.name === n);
      const otherHist = VERIFIED_HISTORIES[n];
      const otherYear = otherRaw?.birthYear || otherHist?.birthYear || 1990;
      const otherPos = otherRaw?.type || "Forward";
      return (otherPos === position && Math.abs(otherYear - birthYear) <= 7) || otherRaw?.nation === raw?.nation;
    });

    const candidatePool = closePeers.length >= 3 ? closePeers : otherEligible;
    const distractors = this.shuffle(candidatePool).slice(0, 3);
    const options = this.shuffle([chosen, ...distractors]);

    return {
      id: `path_${chosen.replace(/\s+/g, "_")}_${Date.now()}_${Math.random()}`,
      playerName: chosen,
      nation: raw?.nation || "International",
      position,
      stints,
      options,
      correctAnswer: chosen,
      dossier: {
        title: `${chosen} • Complete Career Path`,
        playerName: chosen,
        facts: stints.map((s) => `${s.club} (${s.years})`),
        legacyImpact: "A legendary football journey across domestic and continental leagues.",
      },
    };
  }

  // --- CHALLENGE 3: MISSING LINK / TIMELINE CHALLENGE (LEAGUE-ALIGNED LOGICAL CLUBS) ---
  static generateMissingLinkChallenge(): MissingLinkItem {
    const names = Object.keys(VERIFIED_HISTORIES);
    const eligible = names.filter((n) => VERIFIED_HISTORIES[n].stints && VERIFIED_HISTORIES[n].stints.length >= 3);
    const chosen = eligible[Math.floor(Math.random() * eligible.length)] || "Zlatan Ibrahimovic";
    const hist = VERIFIED_HISTORIES[chosen];
    const raw = RAW_PLAYERS[chosen] || Object.values(RAW_PLAYERS).find((p) => p.name === chosen);

    // Pick a random stint in the middle to mask
    const missingIndex = Math.floor(Math.random() * (hist.stints.length - 2)) + 1;
    const targetStint = hist.stints[missingIndex];

    const stintsWithMissing = hist.stints.map((s, idx) => ({
      club: idx === missingIndex ? "???" : s.club,
      years: `${s.start}–${s.end}`,
      isMissing: idx === missingIndex,
    }));

    // Curated European League Top Clubs for logical, close distractors
    const LEAGUE_CLUSTERS: Record<string, string[]> = {
      premier_league: [
        "Manchester United", "Manchester City", "Liverpool", "Arsenal", "Chelsea",
        "Tottenham Hotspur", "Newcastle United", "Aston Villa", "Everton", "West Ham United",
        "Leicester City", "Leeds United", "Southampton"
      ],
      la_liga: [
        "Real Madrid", "Barcelona", "FC Barcelona", "Atlético Madrid", "Sevilla", "Valencia",
        "Athletic Bilbao", "Villarreal", "Real Sociedad", "Real Betis", "Deportivo La Coruña", "Espanyol", "Mallorca"
      ],
      serie_a: [
        "Juventus", "Inter Milan", "AC Milan", "AS Roma", "Lazio", "Napoli", "Fiorentina",
        "Atalanta", "Parma", "Sampdoria", "Bologna", "Brescia", "Udinese"
      ],
      bundesliga: [
        "Bayern Munich", "Borussia Dortmund", "Bayer Leverkusen", "RB Leipzig", "Schalke 04",
        "Wolfsburg", "Stuttgart", "Werder Bremen", "Borussia Mönchengladbach", "Eintracht Frankfurt", "Hamburg"
      ],
      ligue_1: [
        "PSG", "Paris Saint-Germain", "Marseille", "Olympique de Marseille", "Lyon", "Olympique Lyonnais",
        "AS Monaco", "Monaco", "Lille", "Bordeaux", "Nice", "Rennes"
      ],
      other_elites: [
        "Ajax", "PSV Eindhoven", "Feyenoord", "Benfica", "Porto", "Sporting CP",
        "Celtic", "Rangers", "Galatasaray", "Fenerbahçe", "Boca Juniors", "River Plate", "Santos"
      ]
    };

    const targetClub = targetStint.club;
    const realClubs = hist.stints.map((s) => s.club);

    // Find which league/cluster contains the target club
    let matchingCluster: string[] = [];
    for (const cluster of Object.values(LEAGUE_CLUSTERS)) {
      if (cluster.some((c) => c.toLowerCase() === targetClub.toLowerCase() || targetClub.toLowerCase().includes(c.toLowerCase()) || c.toLowerCase().includes(targetClub.toLowerCase()))) {
        matchingCluster = cluster;
        break;
      }
    }

    // If not found in a specific cluster, pool all elite clubs
    if (matchingCluster.length === 0) {
      matchingCluster = [
        ...LEAGUE_CLUSTERS.premier_league,
        ...LEAGUE_CLUSTERS.la_liga,
        ...LEAGUE_CLUSTERS.serie_a,
        ...LEAGUE_CLUSTERS.bundesliga,
        ...LEAGUE_CLUSTERS.ligue_1
      ];
    }

    // Filter out clubs the player actually played for
    const distractorPool = matchingCluster.filter(
      (c) => !realClubs.some((r) => r.toLowerCase() === c.toLowerCase() || c.toLowerCase() === r.toLowerCase())
    );

    const randomDistractors = this.shuffle(distractorPool.length >= 3 ? distractorPool : Object.values(CLUBS).map((c) => c.name).filter((c) => !realClubs.includes(c))).slice(0, 3);
    const options = this.shuffle([targetStint.club, ...randomDistractors]) as [string, string, string, string];
    const correctIndex = options.indexOf(targetStint.club);

    return {
      id: `missing_link_${chosen.replace(/\s+/g, "_")}_${missingIndex}`,
      playerName: chosen,
      nation: raw?.nation || "International",
      position: raw?.type || "Forward",
      stintsWithMissing,
      missingClub: targetStint.club,
      options,
      correctIndex,
      explanation: `${chosen} represented ${targetStint.club} between ${targetStint.start} and ${targetStint.end}.`,
      dossier: {
        title: `${chosen} • Missing Milestone Solved`,
        playerName: chosen,
        facts: [
          `Represented ${targetStint.club} from ${targetStint.start} to ${targetStint.end}.`,
          `Complete journey: ${hist.stints.map((s) => s.club).join(" ➔ ")}`,
        ],
        legacyImpact: "Demonstrates mastery of comprehensive player transfers and career timelines.",
      },
    };
  }

  // --- CHALLENGE 4: STAT COMPARISON GENERATOR (CLOSE RIVALS & CALIBRATED STATS) ---
  static generateStatComparison(): StatComparisonItem {
    // Curated high-calibre rivalries & close peer matchups
    const CURATED_SHOWDOWNS = [
      {
        playerA: "Lionel Messi", clubA: "Inter Miami / Barcelona", nationA: "Argentina", statA: 388,
        playerB: "Cristiano Ronaldo", clubB: "Al Nassr / Real Madrid", nationB: "Portugal", statB: 260,
        statLabel: "Career Assists", category: "Career Assists", unit: "Assists",
        question: "Who has accumulated more official career assists in senior professional football?",
        winner: "A" as const,
        explanation: "Lionel Messi leads with 388 official career assists, compared to Cristiano Ronaldo's 260 assists."
      },
      {
        playerA: "Cristiano Ronaldo", clubA: "Al Nassr / Real Madrid", nationA: "Portugal", statA: 140,
        playerB: "Lionel Messi", clubB: "Inter Miami / Barcelona", nationB: "Argentina", statB: 129,
        statLabel: "UEFA Champions League Goals", category: "UCL Goals", unit: "UCL Goals",
        question: "Who is the all-time leading goalscorer in UEFA Champions League history?",
        winner: "A" as const,
        explanation: "Cristiano Ronaldo is UCL's all-time record goalscorer with 140 goals, ahead of Lionel Messi's 129."
      },
      {
        playerA: "Zinedine Zidane", clubA: "Real Madrid / Juventus", nationA: "France", statA: 1,
        playerB: "Ronaldinho", clubB: "Barcelona / AC Milan", nationB: "Brazil", statB: 1,
        statLabel: "Ballon d'Or Trophies", category: "Ballon d'Ors", unit: "Ballon d'Ors",
        question: "Who won more Ballon d'Or awards during their career?",
        winner: "A" as const,
        explanation: "Both Zinedine Zidane (1998) and Ronaldinho (2005) won exactly 1 Ballon d'Or trophy each in their peak careers!"
      },
      {
        playerA: "Thierry Henry", clubA: "Arsenal / Barcelona", nationA: "France", statA: 4,
        playerB: "Alan Shearer", clubB: "Newcastle / Blackburn", nationB: "England", statB: 3,
        statLabel: "Premier League Golden Boots", category: "Golden Boots", unit: "Golden Boots",
        question: "Who has won more Premier League Golden Boot awards as top goalscorer?",
        winner: "A" as const,
        explanation: "Thierry Henry won a record 4 Premier League Golden Boots (2002, 2004, 2005, 2006), surpassing Alan Shearer's 3."
      },
      {
        playerA: "Luka Modrić", clubA: "Real Madrid", nationA: "Croatia", statA: 6,
        playerB: "Xavi Hernández", clubB: "Barcelona", nationB: "Spain", statB: 4,
        statLabel: "UEFA Champions League Titles", category: "UCL Titles", unit: "UCL Medals",
        question: "Who has lifted more UEFA Champions League trophies?",
        winner: "A" as const,
        explanation: "Luka Modrić has won 6 Champions League titles with Real Madrid, compared to Xavi's 4 with Barcelona."
      },
      {
        playerA: "Paolo Maldini", clubA: "AC Milan", nationA: "Italy", statA: 5,
        playerB: "Sergio Ramos", clubB: "Real Madrid / Sevilla", nationB: "Spain", statB: 4,
        statLabel: "European Cup / UCL Medals", category: "European Cups", unit: "Titles",
        question: "Which legendary defender has won more European Cup / Champions League titles?",
        winner: "A" as const,
        explanation: "Paolo Maldini won 5 European Cup/Champions League titles with AC Milan (1989, 1990, 1994, 2003, 2007), while Sergio Ramos won 4."
      },
      {
        playerA: "Erling Haaland", clubA: "Manchester City", nationA: "Norway", statA: 36,
        playerB: "Mohamed Salah", clubB: "Liverpool", nationB: "Egypt", statB: 32,
        statLabel: "Single-Season PL Goal Record", category: "Premier League Record", unit: "Goals in a Season",
        question: "Who holds the record for the most goals in a single 38-game Premier League season?",
        winner: "A" as const,
        explanation: "Erling Haaland set the 38-game record with 36 goals in 2022/23, breaking Mohamed Salah's previous record of 32 goals in 2017/18."
      },
      {
        playerA: "Robert Lewandowski", clubA: "Barcelona / Bayern", nationA: "Poland", statA: 41,
        playerB: "Gerd Müller", clubB: "Bayern Munich", nationB: "Germany", statB: 40,
        statLabel: "Single-Season Bundesliga Goals", category: "Bundesliga Record", unit: "Goals in a Season",
        question: "Who holds the all-time record for the most goals in a single Bundesliga campaign?",
        winner: "A" as const,
        explanation: "Robert Lewandowski scored 41 Bundesliga goals in 2020/21, eclipsing Gerd Müller's 49-year-old record of 40 goals."
      }
    ];

    const pick = CURATED_SHOWDOWNS[Math.floor(Math.random() * CURATED_SHOWDOWNS.length)];

    return {
      id: `stat_comp_${pick.playerA.replace(/\s+/g, "_")}_vs_${pick.playerB.replace(/\s+/g, "_")}_${Date.now()}`,
      playerA: {
        name: pick.playerA,
        nation: pick.nationA,
        club: pick.clubA,
        statValue: pick.statA,
        statLabel: pick.unit,
      },
      playerB: {
        name: pick.playerB,
        nation: pick.nationB,
        club: pick.clubB,
        statValue: pick.statB,
        statLabel: pick.unit,
      },
      question: pick.question,
      correctPlayer: pick.winner,
      statCategory: pick.statLabel,
      explanation: pick.explanation,
    };
  }

  // --- CHALLENGE 5: HIGHER OR LOWER DYNAMIC GENERATOR (CLOSE PROXIMITY STATS) ---
  static generateHigherLowerItem(currentScore: number = 0): HigherLowerItem {
    const list: { name: string; stat: string; val: number; unit: string }[] = [];

    // Populate from REAL_LIFE_WIKIPEDIA_DB
    Object.entries(REAL_LIFE_WIKIPEDIA_DB).forEach(([name, data]) => {
      if (data.goals && data.goals > 150) {
        list.push({ name, stat: "All-Time Senior Career Goals", val: data.goals, unit: "Goals" });
      }
      if (data.appearances && data.appearances > 400) {
        list.push({ name, stat: "Total Senior Appearances", val: data.appearances, unit: "Appearances" });
      }
      if (data.championsLeagues && data.championsLeagues >= 1) {
        list.push({ name, stat: "UEFA Champions League Medals", val: data.championsLeagues, unit: "UCL Titles" });
      }
      if (data.leagueTitles && data.leagueTitles >= 3) {
        list.push({ name, stat: "Career Domestic League Titles", val: data.leagueTitles, unit: "League Titles" });
      }
    });

    if (list.length < 5) {
      list.push(
        { name: "Cristiano Ronaldo", stat: "All-Time Senior Goals", val: 938, unit: "Goals" },
        { name: "Lionel Messi", stat: "All-Time Senior Goals", val: 865, unit: "Goals" },
        { name: "Pelé", stat: "All-Time Senior Goals", val: 762, unit: "Goals" },
        { name: "Robert Lewandowski", stat: "All-Time Senior Goals", val: 660, unit: "Goals" },
        { name: "Zlatan Ibrahimović", stat: "All-Time Senior Goals", val: 573, unit: "Goals" },
        { name: "Karim Benzema", stat: "All-Time Senior Goals", val: 485, unit: "Goals" },
        { name: "Luis Suárez", stat: "All-Time Senior Goals", val: 570, unit: "Goals" }
      );
    }

    // Pick two items with the SAME stat category and CLOSE stat values
    const statsAvailable = Array.from(new Set(list.map((i) => i.stat)));
    const chosenStat = statsAvailable[Math.floor(Math.random() * statsAvailable.length)];
    const matching = list.filter((i) => i.stat === chosenStat);

    const idxA = Math.floor(Math.random() * matching.length);
    const targetA = matching[idxA];

    // Find candidates within a reasonable ratio (not 900 vs 20)
    const validB = matching.filter((b, idx) => idx !== idxA && b.val !== targetA.val && (b.val / targetA.val >= 0.5 && b.val / targetA.val <= 2.0));
    const incomingB = validB.length > 0 ? validB[Math.floor(Math.random() * validB.length)] : matching[(idxA + 1) % matching.length];

    const isHigher = incomingB.val > targetA.val;
    const rawB = RAW_PLAYERS[incomingB.name] || Object.values(RAW_PLAYERS).find((p) => p.name === incomingB.name);

    return {
      id: `hl_${incomingB.name.replace(/\s+/g, "_")}_vs_${targetA.name.replace(/\s+/g, "_")}_${Date.now()}`,
      playerName: incomingB.name,
      nation: rawB?.nation || "International",
      club: rawB?.club || "Elite Club",
      position: rawB?.type || "Forward",
      statName: incomingB.stat,
      statValue: incomingB.val,
      statUnit: incomingB.unit,
      comparisonTarget: {
        playerName: targetA.name,
        statValue: targetA.val,
      },
      isHigher,
      explanation: `${incomingB.name} has ${incomingB.val} ${incomingB.unit} compared to ${targetA.name}'s ${targetA.val} ${targetA.unit}.`,
    };
  }

  // --- CHALLENGE RUN GENERATOR (BATCH SYSTEM FOR RUNS) ---
  static generateChallengeRun(preset: ChallengeRunPresetConfig): RunStep[] {
    const steps: RunStep[] = [];
    const usedIds = new Set<string>();

    for (let i = 0; i < preset.length; i++) {
      const mode = preset.modesIncluded[i % preset.modesIncluded.length];
      let stepData: any = null;
      let title = "";
      let subtitle = "";
      let badge = "";

      let difficultyParams: any = undefined;

      if (mode === "WHO_AM_I") {
        stepData = this.generateWhoAmIChallenge();
        difficultyParams = ChallengeDifficultyEngine.evaluateWhoAmI(stepData, 1);
        title = "Who Am I? Detective Dossier";
        subtitle = "Identify the mystery player with fewest clues";
        badge = "Deduction";
      } else if (mode === "CAREER_PATH") {
        stepData = this.generateCareerPathChallenge();
        difficultyParams = ChallengeDifficultyEngine.evaluateCareerPath(stepData, false);
        title = "Career Path Sequence";
        subtitle = "Trace the club journey across leagues";
        badge = "Transfers";
      } else if (mode === "PLAYER_CAREER") {
        stepData = this.generateMissingLinkChallenge();
        difficultyParams = ChallengeDifficultyEngine.evaluateMissingLink(stepData);
        title = "Missing Link Milestone";
        subtitle = "Find the missing club in the timeline";
        badge = "Timeline";
      } else if (mode === "STAT_COMPARISON") {
        stepData = this.generateStatComparison();
        difficultyParams = ChallengeDifficultyEngine.evaluateStatComparison(stepData);
        title = "Head-to-Head Stat Battle";
        subtitle = "Compare official career achievements";
        badge = "Analytics";
      } else if (mode === "HIGHER_OR_LOWER") {
        stepData = this.generateHigherLowerItem(i * 100);
        difficultyParams = ChallengeDifficultyEngine.evaluateHigherLower(stepData);
        title = "Higher or Lower Stat Rush";
        subtitle = "Predict if the incoming player's stat is higher";
        badge = "Streak";
      } else if (mode === "TRANSFER_QUIZ") {
        const transferItem = ICONIC_TRANSFERS[Math.floor(Math.random() * ICONIC_TRANSFERS.length)];
        stepData = this.shuffleQuestionOptions(transferItem);
        difficultyParams = ChallengeDifficultyEngine.getGenericDifficultyFromTier("medium"); // default
        title = "Transfer Market Valuation";
        subtitle = "World records & blockbuster switches";
        badge = "Mercato";
      } else if (mode === "CLUB_QUIZ") {
        const difficultyLevel = i < 3 ? "easy" : i < 6 ? "medium" : "hard";
        const q = this.generateSingleQuestion(
          difficultyLevel,
          "clubs",
          "all",
          usedIds
        );
        usedIds.add(q.id);
        stepData = q;
        difficultyParams = ChallengeDifficultyEngine.getGenericDifficultyFromTier(difficultyLevel);
        title = "Club Heritage & Stadium Lore";
        subtitle = "Cathedrals, derbies, and dynasties";
        badge = "Heritage";
      } else if (mode === "ERA_QUIZ") {
        const eraList: QuizEra[] = ["1980s", "1990s", "2000s", "2010s", "2020s"];
        const chosenEra = eraList[Math.floor(Math.random() * eraList.length)];
        const difficultyLevel = i < 4 ? "medium" : "hard";
        const q = this.generateSingleQuestion(
          difficultyLevel,
          "all",
          chosenEra,
          usedIds
        );
        usedIds.add(q.id);
        stepData = q;
        difficultyParams = ChallengeDifficultyEngine.getGenericDifficultyFromTier(difficultyLevel);
        title = `Era Time Machine • ${chosenEra.toUpperCase()}`;
        subtitle = `Strictly era-locked historical trivia`;
        badge = chosenEra;
      } else if (mode === "LEGACY_QUIZ") {
        const difficultyLevel = i < 4 ? "hard" : "legendary";
        const q = this.generateSingleQuestion(
          difficultyLevel,
          "records",
          "all",
          usedIds
        );
        usedIds.add(q.id);
        stepData = q;
        difficultyParams = ChallengeDifficultyEngine.getGenericDifficultyFromTier(difficultyLevel);
        title = "World Records & Legacy Lore";
        subtitle = "Museum artifacts & historical anomalies";
        badge = "Museum";
      } else if (mode === "TYPING_CHALLENGE") {
        const prompt = TYPING_PROMPTS[Math.floor(Math.random() * TYPING_PROMPTS.length)];
        stepData = prompt;
        difficultyParams = ChallengeDifficultyEngine.getGenericDifficultyFromTier("hard");
        title = `Speed Sprint: ${prompt.title}`;
        subtitle = prompt.description;
        badge = "Speed";
      }

      steps.push({
        stepNumber: i + 1,
        totalSteps: preset.length,
        mode,
        title,
        subtitle,
        badge,
        data: stepData,
        difficultyParams,
      });
    }

    return steps;
  }

  // --- RUN RATING & SUMMARY CALCULATION ---
  static calculateRunSummary(
    presetConfig: ChallengeRunPresetConfig,
    completedSteps: RunStep[],
    totalScore: number,
    maxStreak: number,
    totalTimeSeconds: number
  ): ChallengeRunSummary {
    const totalSteps = completedSteps.length;
    const correctCount = completedSteps.filter((s) => s.isCorrect).length;
    const accuracyPercentage = totalSteps > 0 ? Math.round((correctCount / totalSteps) * 100) : 0;

    // Rating / Grade Calculation
    let grade: "S+" | "S" | "A" | "B" | "C" | "D" = "C";
    let rankTitle = "Sunday League Observer";

    if (accuracyPercentage >= 95 && maxStreak >= 5) {
      grade = "S+";
      rankTitle = "Ballon d'Or Football Genius";
    } else if (accuracyPercentage >= 85) {
      grade = "S";
      rankTitle = "Tactical Mastermind";
    } else if (accuracyPercentage >= 70) {
      grade = "A";
      rankTitle = "Elite Chief Scout";
    } else if (accuracyPercentage >= 50) {
      grade = "B";
      rankTitle = "Seasoned Football Pundit";
    } else if (accuracyPercentage >= 30) {
      grade = "C";
      rankTitle = "Stadium Regular";
    } else {
      grade = "D";
      rankTitle = "Sunday League Observer";
    }

    // Calibrated IQ Earned (Skill & Accuracy Driven)
    const baseStageIQ = completedSteps.reduce((acc, step) => {
      if (!step.isCorrect) return acc;
      const tier = step.difficultyParams?.tier;
      if (tier === "LEGENDARY" || tier === "HISTORIAN") return acc + 25;
      if (tier === "ANALYST" || tier === "EXPERT") return acc + 18;
      if (tier === "FAN") return acc + 12;
      return acc + 8; // ROOKIE
    }, 0);

    const gradeBonus = grade === "S+" ? 35 : grade === "S" ? 20 : grade === "A" ? 10 : grade === "B" ? 5 : 0;
    const flawlessBonus = accuracyPercentage === 100 && totalSteps >= 5 ? 15 : 0;
    const streakBonusIQ = maxStreak >= 10 ? 25 : maxStreak >= 5 ? 12 : maxStreak >= 3 ? 6 : 0;
    const iqEarned = Math.max(5, baseStageIQ + gradeBonus + flawlessBonus + streakBonusIQ);

    // Category Breakdown
    const categoryBreakdown: Record<string, { total: number; correct: number }> = {};
    completedSteps.forEach((s) => {
      const modeKey = s.badge || s.mode;
      if (!categoryBreakdown[modeKey]) {
        categoryBreakdown[modeKey] = { total: 0, correct: 0 };
      }
      categoryBreakdown[modeKey].total += 1;
      if (s.isCorrect) categoryBreakdown[modeKey].correct += 1;
    });

    // Unlocked Rewards
    const unlockedRewards = {
      cards: [] as string[],
      badges: [] as string[],
      museumRelics: [] as string[],
    };

    if (grade === "S+" || grade === "S") {
      const rewardCards = [
        "Johan Cruyff",
        "Pelé",
        "Diego Maradona",
        "Zinedine Zidane",
        "Thierry Henry",
        "Paolo Maldini",
        "Ronaldo Nazário",
        "Ronaldinho",
        "Franz Beckenbauer",
        "Marco van Basten",
        "Luka Modrić",
        "Andrés Iniesta",
      ];
      unlockedRewards.cards.push(rewardCards[Math.floor(Math.random() * rewardCards.length)]);
      unlockedRewards.badges.push(`gauntlet_champion_${presetConfig.id.toLowerCase()}`);
      unlockedRewards.museumRelics.push(`relic_${presetConfig.id.toLowerCase()}`);
    } else if (grade === "A") {
      unlockedRewards.badges.push(`gauntlet_veteran_${presetConfig.id.toLowerCase()}`);
    }

    if (maxStreak >= 5) {
      unlockedRewards.badges.push(`hot_streak_${maxStreak >= 10 ? "unstoppable_10x" : "blazing_5x"}`);
    }

    return {
      runId: `run_${presetConfig.id}_${Date.now()}`,
      runTitle: presetConfig.title,
      preset: presetConfig.id,
      totalScore,
      correctCount,
      totalSteps,
      accuracyPercentage,
      maxStreak,
      grade,
      rankTitle,
      iqEarned,
      timeTotalSeconds: totalTimeSeconds,
      categoryBreakdown,
      unlockedRewards,
      steps: completedSteps,
    };
  }


  // --- LIFELINE CALCULATIONS ---

  // 50/50: remove 2 wrong options, strategically keeping the closest distractor
  static calculateFiftyFifty(question: QuizQuestion): number[] {
    const wrongIndices = [0, 1, 2, 3].filter((idx) => idx !== question.correctIndex);
    // Keep the first most plausible distractor and eliminate the other two
    const shuffledWrong = this.shuffle(wrongIndices);
    return [shuffledWrong[0], shuffledWrong[1]]; // indices to eliminate
  }

  // Ask The Legend Lifeline (calibrated by difficulty tier)
  static calculateAskTheLegend(question: QuizQuestion, tierIndex: number = 0): LegendAdvice {
    const legend = HISTORICAL_LEGENDS[Math.floor(Math.random() * HISTORICAL_LEGENDS.length)];
    // On earlier levels legends are ~95% sure, on high-stakes (tier 8+) ~78-85% sure with genuine debate
    const accuracyThreshold = tierIndex < 4 ? 0.96 : tierIndex < 8 ? 0.88 : 0.80;
    const isAccurate = Math.random() < accuracyThreshold;
    const suggestedIndex = isAccurate
      ? question.correctIndex
      : [0, 1, 2, 3].filter((i) => i !== question.correctIndex)[0];

    const isHighTier = tierIndex >= 8;
    const quotes: Record<string, string> = {
      "Johan Cruyff": isHighTier
        ? `This goes into deep footballing philosophy. While the choices look deceiving, my instincts and understanding of spatial play tell me it must be "${question.options[suggestedIndex]}".`
        : `Look at the geometry and the weight of history. In my view, the answer is clearly "${question.options[suggestedIndex]}". Football is simple, but simple is the hardest thing.`,
      "Pelé": isHighTier
        ? `I remember those great vintage battles from my playing days. If I have to trust my memory for this milestone, it has to be "${question.options[suggestedIndex]}".`
        : `I remember those great matches vividly. My heart and my memory say it has to be "${question.options[suggestedIndex]}".`,
      "Sir Alex Ferguson": isHighTier
        ? `At this level of the ladder, it's squeaky bum time. But when you look at the track record, "${question.options[suggestedIndex]}" is the standard of excellence.`
        : `No doubt about it, son. In big moments like this, "${question.options[suggestedIndex]}" is the only answer that stands up to scrutiny.`,
      "Zinedine Zidane": isHighTier
        ? `In moments of maximum pressure, you need clarity. With calm tactical analysis, "${question.options[suggestedIndex]}" is the choice to make.`
        : `With calm analysis and tactical clarity, the correct choice here is "${question.options[suggestedIndex]}". Trust the technique.`,
      "Paolo Maldini": isHighTier
        ? `I have studied world football archives for decades. The timing and historical context line up with "${question.options[suggestedIndex]}".`
        : `I defended against the greatest for 25 years. I can tell you with certainty it is "${question.options[suggestedIndex]}".`,
      "Arsène Wenger": isHighTier
        ? `Evaluating the chronology and statistical evidence, my conviction points to "${question.options[suggestedIndex]}".`
        : `Statistically and historically speaking, the data points overwhelmingly toward "${question.options[suggestedIndex]}".`,
    };

    const minConfidence = isHighTier ? 75 : 85;
    const maxConfidenceAdd = isHighTier ? 14 : 14;

    return {
      legendName: legend.name,
      legendRole: legend.role,
      quote: quotes[legend.name] || `My wisdom and memory point toward "${question.options[suggestedIndex]}".`,
      suggestedIndex,
      confidencePercent: isAccurate ? Math.floor(Math.random() * maxConfidenceAdd) + minConfidence : Math.floor(Math.random() * 20) + 50,
    };
  }

  // VAR Review Lifeline
  static calculateVarReview(question: QuizQuestion): VarReport {
    const wrongIndices = [0, 1, 2, 3].filter((i) => i !== question.correctIndex);
    const eliminated = wrongIndices[Math.floor(Math.random() * wrongIndices.length)];

    return {
      timestampReview: "MATCH ARCHIVE VAR REVIEW • FRAME-BY-FRAME ANALYSIS",
      tacticalNotes: `Official match-log inspection confirms option "${question.options[eliminated]}" is demonstrably FALSE according to official tournament logs.`,
      refereeVerdict: `VAR RULING: Primary archive footage heavily supports "${question.options[question.correctIndex]}".`,
      eliminatedWrongIndex: eliminated,
      highlightedIndex: question.correctIndex,
    };
  }

  // Scout Report Lifeline
  static calculateScoutReport(question: QuizQuestion): ScoutReportData {
    return {
      scoutName: "Chief European Scouting & Tactical Director",
      dossierSummary: `Intelligence Dossier: [${question.category.toUpperCase()}] • Era [${question.era.toUpperCase()}] • Difficulty [${question.difficulty.toUpperCase()}].`,
      topAttribute: question.sourceData?.playerName ? `Primary Target: ${question.sourceData.playerName}` : question.sourceData?.clubName ? `Club File: ${question.sourceData.clubName}` : `Category: ${question.category.toUpperCase()}`,
      clueSnippet: question.historicalContext || question.explanation.slice(0, 100) + "...",
    };
  }

  // Agent Call Lifeline
  static calculateAgentCall(question: QuizQuestion, tierIndex: number = 0): AgentCallAdvice {
    const agents = ["Jorge Mendes", "Mino Raiola (Legacy)", "Pini Zahavi", "Jonathan Barnett"];
    const agent = agents[Math.floor(Math.random() * agents.length)];
    const isAccurate = Math.random() < (tierIndex >= 8 ? 0.78 : 0.85);
    const suggestedIndex = isAccurate
      ? question.correctIndex
      : [0, 1, 2, 3].filter((i) => i !== question.correctIndex)[0];

    const dialogues: Record<string, string> = {
      "Jorge Mendes": `"Listen to me, amigo. I know every contract, every boardroom, and every trophy presentation in Europe. In my book, '${question.options[suggestedIndex]}' is the undisputed winning move!"`,
      "Mino Raiola (Legacy)": `"Look, I don't waste time on second place. My clients make history. Go with '${question.options[suggestedIndex]}' and let the world talk."`,
      "Pini Zahavi": `"I was in the room when these records were set. Trust my experience: '${question.options[suggestedIndex]}' is the one you want."`,
      "Jonathan Barnett": `"From London to Madrid, our analysis is clear. We rate '${question.options[suggestedIndex]}' as the highest value option on the board."`,
    };

    return {
      agentName: agent,
      dialogue: dialogues[agent] || `"Trust my network: '${question.options[suggestedIndex]}' is the answer!"`,
      recommendation: question.options[suggestedIndex],
      uncertaintyRating: isAccurate ? (tierIndex >= 8 ? "Strong Assessment (82%)" : "High Confidence (90%)") : "Calculated Speculation (58%)",
    };
  }

  // Non-mutating Fisher-Yates answer option shuffler preserving exact correctIndex
  public static shuffleQuestionOptions<T extends { options: string[]; correctIndex: number }>(
    item: T,
    seed?: number
  ): T {
    if (!item || !Array.isArray(item.options) || item.options.length < 2) {
      return item;
    }
    const indices = item.options.map((_, idx) => idx);
    let state = seed !== undefined ? (Math.abs(Math.floor(seed)) || 1) % 2147483647 : 0;
    const nextRand = () => {
      if (seed !== undefined) {
        state = (state * 16807) % 2147483647;
        return (state - 1) / 2147483646;
      }
      return Math.random();
    };

    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(nextRand() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }

    const shuffledOptions = indices.map((origIdx) => item.options[origIdx]);
    const newCorrectIndex = indices.indexOf(item.correctIndex);

    return {
      ...item,
      options: (shuffledOptions.length === 4
        ? (shuffledOptions as [string, string, string, string])
        : shuffledOptions) as T["options"],
      correctIndex: newCorrectIndex >= 0 ? newCorrectIndex : 0,
    };
  }

  // Helper shuffle
  private static shuffle<T>(array: T[]): T[] {
    const copy = [...array];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  // Helper era from year
  private static getEraFromYear(year: number): QuizEra {
    if (year < 1990) return "1980s";
    if (year < 2000) return "1990s";
    if (year < 2010) return "2000s";
    if (year < 2020) return "2010s";
    if (year <= 2026) return "2020s";
    return "future";
  }
}
