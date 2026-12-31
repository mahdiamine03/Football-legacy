import { PlayerArchetype } from "../data/players";

export type QuizDifficulty = "easy" | "medium" | "hard" | "legendary";

export type QuizCategory =
  | "players"
  | "clubs"
  | "transfers"
  | "records"
  | "ucl"
  | "world_cup"
  | "ballon_dor"
  | "museum"
  | "frivolities"
  | "eras"
  | "tactics"
  | "stadiums"
  | "competitions"
  | "statistics"
  | "international"
  | "history"
  | "managers"
  | "awards"
  | "african_football"
  | "european_football"
  | "south_american_football"
  | "world_football"
  | "legacy_universe";

export type QuizEra =
  | "all"
  | "1970s"
  | "1980s"
  | "1990s"
  | "2000s"
  | "2010s"
  | "2020s"
  | "future";

export interface QuestionDossier {
  title: string;
  subtitle?: string;
  image?: string;
  playerName?: string;
  clubName?: string;
  era?: string;
  facts: string[];
  careerTimeline?: { year: string | number; text: string }[];
  achievements?: string[];
  legacyImpact?: string;
  museumRef?: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  difficulty: QuizDifficulty;
  category: QuizCategory;
  era: QuizEra;
  explanation: string;
  historicalContext: string;
  sourceData?: {
    playerName?: string;
    clubName?: string;
    year?: number;
    competition?: string;
    statValue?: string | number;
    recordId?: string;
    frivolityId?: string;
  };
  dossier: QuestionDossier;
}

// Millionaire Ladder Constants
export interface MillionaireTier {
  level: number;
  amount: number;
  label: string;
  isMilestone: boolean;
  difficulty: QuizDifficulty;
}

export const MILLIONAIRE_LADDER: MillionaireTier[] = [
  { level: 1, amount: 100, label: "€100", isMilestone: false, difficulty: "easy" },
  { level: 2, amount: 200, label: "€200", isMilestone: false, difficulty: "easy" },
  { level: 3, amount: 300, label: "€300", isMilestone: false, difficulty: "easy" },
  { level: 4, amount: 500, label: "€500", isMilestone: false, difficulty: "easy" },
  { level: 5, amount: 1000, label: "€1,000", isMilestone: true, difficulty: "easy" },
  { level: 6, amount: 2000, label: "€2,000", isMilestone: false, difficulty: "medium" },
  { level: 7, amount: 4000, label: "€4,000", isMilestone: false, difficulty: "medium" },
  { level: 8, amount: 8000, label: "€8,000", isMilestone: false, difficulty: "medium" },
  { level: 9, amount: 16000, label: "€16,000", isMilestone: false, difficulty: "medium" },
  { level: 10, amount: 32000, label: "€32,000", isMilestone: true, difficulty: "medium" },
  { level: 11, amount: 50000, label: "€50,000", isMilestone: false, difficulty: "hard" },
  { level: 12, amount: 75000, label: "€75,000", isMilestone: false, difficulty: "hard" },
  { level: 13, amount: 125000, label: "€125,000", isMilestone: false, difficulty: "hard" },
  { level: 14, amount: 200000, label: "€200,000", isMilestone: false, difficulty: "hard" },
  { level: 15, amount: 300000, label: "€300,000", isMilestone: true, difficulty: "hard" },
  { level: 16, amount: 450000, label: "€450,000", isMilestone: false, difficulty: "legendary" },
  { level: 17, amount: 600000, label: "€600,000", isMilestone: false, difficulty: "legendary" },
  { level: 18, amount: 750000, label: "€750,000", isMilestone: false, difficulty: "legendary" },
  { level: 19, amount: 900000, label: "€900,000", isMilestone: false, difficulty: "legendary" },
  { level: 20, amount: 1000000, label: "€1,000,000", isMilestone: true, difficulty: "legendary" },
];

export type MillionaireLifeline =
  | "fiftyFifty"
  | "askTheLegend"
  | "varReview"
  | "scoutReport"
  | "agentCall";

export interface LegendAdvice {
  legendName: string;
  legendRole: string;
  quote: string;
  suggestedIndex: number;
  confidencePercent: number;
}

export interface VarReport {
  timestampReview: string;
  tacticalNotes: string;
  refereeVerdict: string;
  eliminatedWrongIndex: number;
  highlightedIndex: number;
}

export interface ScoutReportData {
  scoutName: string;
  dossierSummary: string;
  topAttribute: string;
  clueSnippet: string;
}

export interface AgentCallAdvice {
  agentName: string;
  dialogue: string;
  recommendation: string;
  uncertaintyRating: string;
}

export type FootballIQRanks =
  | "Casual Fan"
  | "Casual Viewer"
  | "Football Fan"
  | "Dedicated Fan"
  | "Football Expert"
  | "Analyst"
  | "Football Analyst"
  | "Historian"
  | "Football Historian"
  | "Football Encyclopedia"
  | "Football Legend";

export interface RankTierConfig {
  rank: FootballIQRanks;
  minIQ: number;
  maxIQ: number;
  title: string;
  badgeColor: string;
  description: string;
  icon: string;
}

export interface RankProgressInfo {
  currentRank: FootballIQRanks;
  currentTier: RankTierConfig;
  nextTier: RankTierConfig | null;
  currentIQ: number;
  minIQ: number;
  nextThreshold: number | null;
  progressPercent: number;
  pointsToNext: number;
}

export interface QuizUserProfile {
  footballIQ: number; // Total XP / IQ points
  rank: FootballIQRanks;
  totalAnswered?: number;
  totalCorrect?: number;
  totalQuestionsAnswered?: number;
  totalQuestionsCorrect?: number;
  bestStreak?: number;
  highestStreak?: number;
  currentStreak: number;
  gamesPlayed?: number;
  gamesWon?: number;
  highestLevelReached?: number;
  millionaireWins?: number;
  highestMillionairePrize?: number;
  highestMillionaireSecured?: number;
  millionaireGamesPlayed?: number;
  millionaireQuestionsAnswered?: number;
  millionaireLifelinesUsed?: number;
  millionaireLongestStreak?: number;
  categoriesMastered?: Record<string, number>;
  categoryStats?: Record<string, { correct: number; total: number }>;
  erasMastered?: Record<string, number>;
  unlockedCards?: string[]; // player names
  unlockedExhibits?: string[]; // museum exhibit IDs
  unlockedMuseumItems?: string[];
  unlockedBadges?: string[];
  achievements?: string[];
  careerConnectionsEncountered?: string[];
  dailyCompletedDates?: string[];
  typingBestWpm?: number;
  higherLowerBestScore?: number;
  whoAmIBestScore?: number;
  userId?: string;
}

export type DifficultyTier =
  | "ROOKIE"
  | "FAN"
  | "EXPERT"
  | "ANALYST"
  | "HISTORIAN"
  | "LEGENDARY";

export interface DifficultyVariables {
  playerRecognitionScore: number; // 0-100 (100 = obscure)
  eraFactor: number; // 0-100 (100 = older era)
  clueAmount: number; // 0-100 (100 = very few clues)
  answerSimilarity: number; // 0-100 (100 = very similar)
  statComplexity: number; // 0-100 (100 = xG/advanced)
  baseDifficultyScore: number; // 0-100
  tier: DifficultyTier;
}

export interface ChallengeModeModifiers {
  blindCareer?: boolean;
  noClues?: boolean;
  eraLocked?: number; // e.g., 1990
  nationLocked?: string;
  positionLocked?: string;
  statMaster?: boolean;
  transferExpert?: boolean;
}

export type ChallengeModeType =
  | "WHO_AM_I"
  | "CAREER_PATH"
  | "PLAYER_CAREER"
  | "STAT_COMPARISON"
  | "HIGHER_OR_LOWER"
  | "TRANSFER_QUIZ"
  | "CLUB_QUIZ"
  | "ERA_QUIZ"
  | "LEGACY_QUIZ"
  | "TYPING_CHALLENGE";

export interface ChallengeDefinition {
  id: ChallengeModeType;
  title: string;
  subtitle: string;
  description: string;
  icon: string;
  badge: string;
  difficulty: string;
  color: string;
}

export interface WhoAmIClue {
  label: string;
  value: string;
  costPoints: number; // deducts from max 1000 pts
}

export interface WhoAmIItem {
  id: string;
  playerName: string;
  nation: string;
  position: string;
  clues: WhoAmIClue[];
  options: string[];
  correctAnswer: string;
  revealDossier: QuestionDossier;
}

export interface CareerPathItem {
  id: string;
  playerName: string;
  nation: string;
  position: string;
  stints: { club: string; years: string }[];
  options: string[];
  correctAnswer: string;
  dossier: QuestionDossier;
}

export interface StatComparisonItem {
  id: string;
  playerA: {
    name: string;
    nation: string;
    club: string;
    statValue: number;
    statLabel: string;
  };
  playerB: {
    name: string;
    nation: string;
    club: string;
    statValue: number;
    statLabel: string;
  };
  question: string;
  correctPlayer: "A" | "B";
  statCategory: string;
  explanation: string;
}

export interface HigherLowerItem {
  id: string;
  playerName: string;
  nation: string;
  club: string;
  position: string;
  statName: string;
  statValue: number;
  statUnit: string;
  comparisonTarget: {
    playerName: string;
    statValue: number;
  };
  isHigher: boolean;
  explanation: string;
}

export interface TransferQuizItem {
  id: string;
  playerName: string;
  fromClub: string;
  toClub: string;
  feeEuros: number;
  feeFormatted: string;
  year: number;
  quizType: "GUESS_FEE" | "GUESS_DESTINATION" | "GUESS_PLAYER";
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  dossier: QuestionDossier;
}

export interface TypingPrompt {
  id: string;
  title: string;
  description: string;
  category: string;
  timeLimitSeconds: number;
  acceptedAnswers: string[]; // canonical answers
  displayHints: { label: string; yearOrTeam: string; key: string }[];
}

export interface MissingLinkItem {
  id: string;
  playerName: string;
  nation: string;
  position: string;
  stintsWithMissing: { club: string; years: string; isMissing?: boolean }[];
  missingClub: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  dossier: QuestionDossier;
}

export type ChallengeRunPreset =
  | "GRAND_GAUNTLET"
  | "MASTER_EXPEDITION"
  | "ULTIMATE_CHAMPIONSHIP"
  | "SURVIVAL_RUN"
  | "SPRINT_GAUNTLET"
  | "WHO_AM_I_RUN"
  | "CAREER_PATH_RUN"
  | "CAREER_MASTER_RUN"
  | "MISSING_LINK_GAUNTLET"
  | "MERCATO_MADNESS"
  | "STAT_BATTLE_RUN"
  | "TRANSFER_RUN"
  | "ERA_TIME_WARP"
  | "CLUB_HERITAGE_RUN"
  | string;

export interface ChallengeRunPresetConfig {
  id: ChallengeRunPreset;
  title: string;
  subtitle: string;
  description: string;
  icon: string;
  badge: string;
  length: number; // e.g. 10 stages
  difficulty: string;
  color: string;
  modesIncluded: ChallengeModeType[];
}

export interface RunStep {
  stepNumber: number;
  totalSteps: number;
  mode: ChallengeModeType;
  title: string;
  subtitle: string;
  badge: string;
  data: any;
  userAnswer?: any;
  isCorrect?: boolean;
  scoreEarned?: number;
  timeSeconds?: number;
  difficultyParams?: DifficultyVariables;
}

export interface ChallengeRunSummary {
  runId: string;
  runTitle: string;
  preset: ChallengeRunPreset;
  totalScore: number;
  correctCount: number;
  totalSteps: number;
  accuracyPercentage: number;
  maxStreak: number;
  grade: "S+" | "S" | "A" | "B" | "C" | "D";
  rankTitle: string;
  iqEarned: number;
  timeTotalSeconds: number;
  categoryBreakdown: Record<string, { total: number; correct: number }>;
  unlockedRewards: {
    cards: string[];
    badges: string[];
    museumRelics: string[];
  };
  steps: RunStep[];
}
