import { QuizUserProfile, FootballIQRanks, QuizCategory } from "../types/quiz";
import { loadQuizProfile, saveQuizProfile } from "./QuizEngine";

export interface CategoryMasteryStats {
  category: string;
  label: string;
  correct: number;
  total: number;
  percentage: number;
  tier: "Novice" | "Bronze" | "Silver" | "Gold" | "Platinum" | "Diamond";
}

export interface QuizAchievementItem {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: string;
  unlocked: boolean;
  progress: number;
  maxProgress: number;
  dateUnlocked?: string;
}

export const KNOWLEDGE_LEVEL_THRESHOLDS = [
  { minIQ: 0, maxIQ: 499, rank: "Casual Viewer", nextAt: 500, tierIndex: 1 },
  { minIQ: 500, maxIQ: 1499, rank: "Football Fan", nextAt: 1500, tierIndex: 2 },
  { minIQ: 1500, maxIQ: 3499, rank: "Dedicated Fan", nextAt: 3500, tierIndex: 3 },
  { minIQ: 3500, maxIQ: 7499, rank: "Football Expert", nextAt: 7500, tierIndex: 4 },
  { minIQ: 7500, maxIQ: 14999, rank: "Analyst", nextAt: 15000, tierIndex: 5 },
  { minIQ: 15000, maxIQ: 27999, rank: "Historian", nextAt: 28000, tierIndex: 6 },
  { minIQ: 28000, maxIQ: 49999, rank: "Football Encyclopedia", nextAt: 50000, tierIndex: 7 },
  { minIQ: 50000, maxIQ: Infinity, rank: "Football Legend", nextAt: 50000, tierIndex: 8 },
];

export const MASTERED_CATEGORIES_CONFIG = [
  { key: "players", label: "Players & Legends" },
  { key: "clubs", label: "Clubs & Dynasties" },
  { key: "transfers", label: "Transfers & Mercato" },
  { key: "competitions", label: "Continental Tournaments" },
  { key: "statistics", label: "Statistics & Records" },
  { key: "international", label: "World Cup & International" },
  { key: "history", label: "Historical Eras (Pre-1990)" },
  { key: "managers", label: "Managers & Tactical Systems" },
  { key: "awards", label: "Ballon d'Or & Global Awards" },
  { key: "african_football", label: "African Football & AFCON" },
  { key: "european_football", label: "European Domestic Leagues" },
  { key: "south_american_football", label: "South American & Libertadores" },
  { key: "world_football", label: "Asian & Global Frontiers" },
  { key: "legacy_universe", label: "Football Legacy Universe" },
];

export class QuizProgressionEngine {
  // Map legacy category keys to the 14 core mastery buckets
  public static mapToMasteryCategory(category: QuizCategory | string): string {
    switch (category) {
      case "ucl":
        return "competitions";
      case "world_cup":
        return "international";
      case "ballon_dor":
        return "awards";
      case "tactics":
        return "managers";
      case "records":
        return "statistics";
      case "eras":
      case "museum":
        return "history";
      case "frivolities":
      case "stadiums":
        return "legacy_universe";
      default:
        return category;
    }
  }

  // Get current knowledge rank
  public static getRankForIQ(iq: number): { rank: string; nextAt: number; progress: number; tierIndex: number } {
    const tier = KNOWLEDGE_LEVEL_THRESHOLDS.find((t) => iq >= t.minIQ && iq <= t.maxIQ) || KNOWLEDGE_LEVEL_THRESHOLDS[0];
    const prevMin = tier.minIQ;
    const nextMax = tier.nextAt;
    const progress = nextMax === prevMin ? 100 : Math.min(100, Math.max(0, Math.round(((iq - prevMin) / (nextMax - prevMin)) * 100)));

    return {
      rank: tier.rank,
      nextAt: tier.nextAt,
      progress,
      tierIndex: tier.tierIndex,
    };
  }

  // Load User Profile (Unified with QuizEngine via SafeStorage)
  public static getUserProfile(): QuizUserProfile {
    return loadQuizProfile();
  }

  // Save User Profile (Unified with QuizEngine via SafeStorage)
  public static saveUserProfile(profile: QuizUserProfile): void {
    saveQuizProfile(profile);
  }

  // Record an answer result and update category mastery + IQ
  public static recordAnswer(
    profile: QuizUserProfile,
    category: QuizCategory | string,
    isCorrect: boolean,
    iqGain: number = 25
  ): { updatedProfile: QuizUserProfile; rankChanged: boolean; newRank: string } {
    const p: QuizUserProfile = {
      ...profile,
      categoryStats: { ...(profile.categoryStats || {}) },
      categoriesMastered: { ...(profile.categoriesMastered || {}) },
    };
    const initialRank = this.getRankForIQ(p.footballIQ).rank;

    const prevAnswered = Math.max(p.totalQuestionsAnswered || 0, p.totalAnswered || 0);
    const prevCorrect = Math.max(p.totalQuestionsCorrect || 0, p.totalCorrect || 0);
    const prevBestStreak = Math.max(p.highestStreak || 0, p.bestStreak || 0);

    p.totalQuestionsAnswered = prevAnswered + 1;
    p.totalAnswered = p.totalQuestionsAnswered;

    if (isCorrect) {
      p.totalQuestionsCorrect = prevCorrect + 1;
      p.totalCorrect = p.totalQuestionsCorrect;
      p.footballIQ += iqGain;
      p.currentStreak = (p.currentStreak || 0) + 1;
      p.highestStreak = Math.max(prevBestStreak, p.currentStreak);
      p.bestStreak = p.highestStreak;
    } else {
      p.currentStreak = 0;
      p.totalQuestionsCorrect = prevCorrect;
      p.totalCorrect = prevCorrect;
      p.highestStreak = prevBestStreak;
      p.bestStreak = prevBestStreak;
    }

    // Update category tracking
    const targetKey = this.mapToMasteryCategory(category);
    if (!p.categoryStats![targetKey]) {
      p.categoryStats![targetKey] = { correct: 0, total: 0 };
    }
    p.categoryStats![targetKey].total += 1;
    if (isCorrect) {
      p.categoryStats![targetKey].correct += 1;
      p.categoriesMastered![category] = (p.categoriesMastered![category] || 0) + 1;
    }

    const { rank: newRank } = this.getRankForIQ(p.footballIQ);
    p.rank = newRank as FootballIQRanks;

    this.saveUserProfile(p);
    return {
      updatedProfile: p,
      rankChanged: initialRank !== newRank,
      newRank,
    };
  }

  // Get breakdown of all 14 categories
  public static getCategoryMasteries(profile: QuizUserProfile): CategoryMasteryStats[] {
    return MASTERED_CATEGORIES_CONFIG.map((cfg) => {
      const stat = profile.categoryStats?.[cfg.key] || { correct: 0, total: 0 };
      const percentage = stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : 0;
      let tier: "Novice" | "Bronze" | "Silver" | "Gold" | "Platinum" | "Diamond" = "Novice";

      if (stat.correct >= 50) tier = "Diamond";
      else if (stat.correct >= 30) tier = "Platinum";
      else if (stat.correct >= 20) tier = "Gold";
      else if (stat.correct >= 10) tier = "Silver";
      else if (stat.correct >= 3) tier = "Bronze";

      return {
        category: cfg.key,
        label: cfg.label,
        correct: stat.correct,
        total: stat.total,
        percentage,
        tier,
      };
    });
  }

  // Load Achievements
  public static getAchievements(profile: QuizUserProfile): QuizAchievementItem[] {
    const highestStreak = Math.max(profile.highestStreak || 0, profile.bestStreak || 0);
    const totalCorrect = Math.max(profile.totalQuestionsCorrect || 0, profile.totalCorrect || 0);
    const gamesPlayed = profile.gamesPlayed || 0;

    const list: QuizAchievementItem[] = [
      {
        id: "streak_10",
        title: "Hot Streak",
        description: "Answer 10 questions correctly in a row.",
        icon: "Flame",
        category: "streaks",
        unlocked: highestStreak >= 10,
        progress: Math.min(10, highestStreak),
        maxProgress: 10,
      },
      {
        id: "streak_25",
        title: "Century Centurion",
        description: "Achieve a 25-question correct answering streak.",
        icon: "Award",
        category: "streaks",
        unlocked: highestStreak >= 25,
        progress: Math.min(25, highestStreak),
        maxProgress: 25,
      },
      {
        id: "gauntlet_conqueror",
        title: "Gauntlet Champion",
        description: "Complete 30 Gauntlet answers across runs.",
        icon: "ShieldAlert",
        category: "gauntlet",
        unlocked: gamesPlayed >= 1 && totalCorrect >= 30,
        progress: Math.min(30, totalCorrect),
        maxProgress: 30,
      },
      {
        id: "legendary_solver",
        title: "Legendary Conqueror",
        description: "Answer 15 questions correctly to reach top mastery.",
        icon: "Crown",
        category: "difficulty",
        unlocked: totalCorrect >= 15,
        progress: Math.min(5, Math.floor(totalCorrect / 3)),
        maxProgress: 5,
      },
      {
        id: "vintage_historian",
        title: "Calcio & Vintage Archivist",
        description: "Answer 10 historical era questions correctly.",
        icon: "Scroll",
        category: "history",
        unlocked: (profile.categoryStats?.["history"]?.correct || 0) >= 10,
        progress: Math.min(10, profile.categoryStats?.["history"]?.correct || 0),
        maxProgress: 10,
      },
      {
        id: "mercato_mogul",
        title: "Mercato Mogul",
        description: "Answer 10 transfer market questions correctly.",
        icon: "TrendingUp",
        category: "transfers",
        unlocked: (profile.categoryStats?.["transfers"]?.correct || 0) >= 10,
        progress: Math.min(10, profile.categoryStats?.["transfers"]?.correct || 0),
        maxProgress: 10,
      },
      {
        id: "african_crown",
        title: "African Golden Cup",
        description: "Answer 8 African football & AFCON questions correctly.",
        icon: "Globe",
        category: "continental",
        unlocked: (profile.categoryStats?.["african_football"]?.correct || 0) >= 8,
        progress: Math.min(8, profile.categoryStats?.["african_football"]?.correct || 0),
        maxProgress: 8,
      },
      {
        id: "south_american_maestro",
        title: "Copa Libertadores Master",
        description: "Answer 8 South American football questions correctly.",
        icon: "Trophy",
        category: "continental",
        unlocked: (profile.categoryStats?.["south_american_football"]?.correct || 0) >= 8,
        progress: Math.min(8, profile.categoryStats?.["south_american_football"]?.correct || 0),
        maxProgress: 8,
      },
      {
        id: "tactical_genius",
        title: "Tactical & Manager Master",
        description: "Answer 10 manager & tactical philosophy questions correctly.",
        icon: "Activity",
        category: "tactics",
        unlocked: (profile.categoryStats?.["managers"]?.correct || 0) >= 10,
        progress: Math.min(10, profile.categoryStats?.["managers"]?.correct || 0),
        maxProgress: 10,
      },
      {
        id: "encyclopedia_rank",
        title: "Football Encyclopedia",
        description: "Reach Football Knowledge Level 7 (28,000+ Football IQ).",
        icon: "BookOpen",
        category: "iq",
        unlocked: profile.footballIQ >= 28000,
        progress: Math.min(28000, profile.footballIQ),
        maxProgress: 28000,
      },
      {
        id: "eagle_eye",
        title: "Eagle Eye Sleuth",
        description: "Crack a Who Am I mystery in 2 or fewer clues.",
        icon: "Eye",
        category: "mystery",
        unlocked: (profile.achievements || []).includes("eagle_eye"),
        progress: (profile.achievements || []).includes("eagle_eye") ? 1 : 0,
        maxProgress: 1,
      },
      {
        id: "pure_purist",
        title: "Unassisted Purist",
        description: "Win Millionaire mode or Gauntlet without using lifelines.",
        icon: "Zap",
        category: "mastery",
        unlocked: (profile.achievements || []).includes("pure_purist"),
        progress: (profile.achievements || []).includes("pure_purist") ? 1 : 0,
        maxProgress: 1,
      },
    ];

    return list;
  }

  private static createDefaultProfile(): QuizUserProfile {
    return {
      userId: "local_player",
      footballIQ: 120,
      rank: "Casual Viewer" as FootballIQRanks,
      gamesPlayed: 0,
      gamesWon: 0,
      highestLevelReached: 1,
      totalQuestionsAnswered: 0,
      totalQuestionsCorrect: 0,
      currentStreak: 0,
      highestStreak: 0,
      unlockedMuseumItems: [],
      careerConnectionsEncountered: [],
      categoryStats: {},
      achievements: [],
    };
  }

  private static sanitizeProfile(parsed: any): QuizUserProfile {
    return {
      userId: parsed.userId || "local_player",
      footballIQ: typeof parsed.footballIQ === "number" ? parsed.footballIQ : 120,
      rank: parsed.rank || "Casual Viewer",
      gamesPlayed: parsed.gamesPlayed || 0,
      gamesWon: parsed.gamesWon || 0,
      highestLevelReached: parsed.highestLevelReached || 1,
      totalQuestionsAnswered: parsed.totalQuestionsAnswered || 0,
      totalQuestionsCorrect: parsed.totalQuestionsCorrect || 0,
      currentStreak: parsed.currentStreak || 0,
      highestStreak: parsed.highestStreak || 0,
      unlockedMuseumItems: parsed.unlockedMuseumItems || [],
      careerConnectionsEncountered: parsed.careerConnectionsEncountered || [],
      categoryStats: parsed.categoryStats || {},
      achievements: parsed.achievements || [],
    };
  }
}
