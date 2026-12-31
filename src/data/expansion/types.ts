import { QuizCategory, QuizDifficulty, QuizEra, QuestionDossier } from "../../types/quiz";

export interface VerifiedManager {
  name: string;
  nationality: string;
  birthYear: number;
  clubsManaged: string[];
  championsLeagues: number;
  leagueTitles: number;
  domesticCups: number;
  tacticalStyle: string;
  famousEra: QuizEra;
  famousAchievement: string;
  iconicQuote?: string;
}

export interface VerifiedStadium {
  name: string;
  club: string;
  city: string;
  country: string;
  capacity: number;
  openedYear: number;
  historicMatchesHosted: string[];
  nickname?: string;
  architecturalFeature?: string;
}

export interface VerifiedCompetition {
  name: string;
  tier: "international" | "continental_club" | "domestic_league" | "domestic_cup";
  category: QuizCategory;
  mostTitlesClubOrNation: string;
  mostTitlesCount: number;
  allTimeTopScorer: string;
  allTimeTopScorerGoals?: number;
  reigningOrIconicWinners: { year: number; winner: string; runnerUp: string }[];
  foundedYear: number;
  description: string;
}

export interface VerifiedNationalTeam {
  name: string;
  confederation: "UEFA" | "CONMEBOL" | "CAF" | "CONCACAF" | "AFC" | "OFC";
  worldCupTitles: number;
  worldCupYears: number[];
  continentalTitles: number;
  allTimeTopScorer: string;
  allTimeTopScorerGoals: number;
  mostCapsPlayer: string;
  mostCapsCount: number;
  iconicTournamentMoment: string;
}

export interface VerifiedIconicMatch {
  id: string;
  title: string;
  competition: string;
  year: number;
  date: string;
  venue: string;
  homeTeam: string;
  awayTeam: string;
  score: string;
  keyProtagonist: string;
  storyline: string;
  decisiveMoment: string;
  category: QuizCategory;
  era: QuizEra;
  dossierFacts: string[];
}

export interface VerifiedAwardWinner {
  awardName: "Ballon d'Or" | "European Golden Shoe" | "Yashin Trophy" | "Golden Boy" | "FIFA The Best";
  year: number;
  winner: string;
  runnerUp: string;
  thirdPlace?: string;
  clubAtTime: string;
  keyStat: string;
  era: QuizEra;
}

export interface VerifiedRecordEntry {
  id: string;
  title: string;
  holder: string;
  recordValue: string | number;
  unit: string;
  yearSet: number;
  competition: string;
  category: QuizCategory;
  era: QuizEra;
  contextDetails: string;
  rivalBenchMark?: string;
}

export interface VerifiedTacticalStyle {
  term: string;
  roleType: "Tactical Philosophy" | "Player Role" | "Defensive System" | "Attacking System";
  originCountry: string;
  pioneeringManagerOrPlayer: string;
  keyAttributes: string[];
  description: string;
  famousExemplarPlayers: string[];
}

export interface DatabaseValidationResult {
  isValid: boolean;
  errors: string[];
}
