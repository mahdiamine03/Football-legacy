import { TournamentState } from "../engine/TournamentEngine";
export * from "./frivolities";
export * from "./agentCareer";


export interface FormStreak {
  type: "hot" | "cold" | "neutral";
  name: string;
  badge: string;
  description: string;
  ratingModifier: number; // e.g. 1.15 for hot, 0.88 for cold
  conversionModifier: number; // e.g. 1.25 for hot, 0.80 for cold
  matchesDuration: number;
  matchesRemaining?: number;
  triggerReason: string;
  headline: string;
  isActive: boolean;
}

export type InjurySeverity = "minor" | "moderate" | "major" | "severe" | "catastrophic";

export interface RealInjuryRecord {
  id: string;
  name: string;
  category: "Muscular" | "Ligament" | "Bone" | "Joint" | "Head/Other";
  severity: InjurySeverity;
  daysOut: number;
  matchesMissed: number;
  seasonYear: number;
  age: number;
  club: string;
  rehabMethod: string;
  isRecurring?: boolean;
  bodyPart: "Knee" | "Hamstring" | "Ankle" | "Foot" | "Groin" | "Calf" | "Shoulder" | "Head" | "Thigh";
  impactSummary: string;
  recoveryStatus: "Recovered" | "In Rehabilitation" | "Residual Vulnerability";
  vulnerabilityPercent?: number; // 0-100% recurrence risk
}

export interface PlaystyleTrait {
  id: string;
  name: string;
  category: "Scoring" | "Playmaking" | "Dribbling" | "Defending" | "Physical" | "Goalkeeping" | "Mental";
  description: string;
  icon: string;
  requiredAttributes: Record<string, number>;
  recommendedPositions: string[];
  inGameEffect: string;
  isPhysicalPaceBased?: boolean; // May fade after age 31
  fadesWithAge?: boolean;
}

export interface PositionRetraining {
  targetPosition: string;
  progress: number; // 0 to 100
  matchesTrained: number;
  suitabilityScore: number; // 0-100
  projectedOvr: number;
  reason?: string;
  isRetrainingActive: boolean;
}

export type AttributeName =
  | "finishing"
  | "longShots"
  | "volleys"
  | "shotPower"
  | "passing"
  | "longPassing"
  | "curve"
  | "vision"
  | "dribbling"
  | "ballControl"
  | "agility"
  | "balance"
  | "reactions"
  | "composure"
  | "pace"
  | "acceleration"
  | "strength"
  | "stamina"
  | "jumping"
  | "aggression"
  | "heading"
  | "positioning"
  | "crossing"
  | "freeKicks"
  | "penalties"
  | "defensiveAwareness"
  | "tackling"
  | "slidingTackle"
  | "interceptions"
  | "gkDiving"
  | "gkHandling"
  | "gkKicking"
  | "gkPositioning"
  | "gkReflexes";

export interface HiddenAttributes {
  leadership: number;
  clutchFactor: number;
  consistency: number;
  bigMatchPerformance: number;
  longevity: number;
  injuryRisk: number;
  dynamicPotential?: number;
  basePotential?: number;
  careerPeakOffset?: number;
  professionalism?: number;
  trainingWorkRate?: number;
  loyalty?: number;
  mediaHandling?: number;
  [key: string]: number | undefined;
}

export interface PlayerAttributes extends HiddenAttributes {
  finishing: number;
  longShots: number;
  volleys: number;
  shotPower: number;
  passing: number;
  longPassing: number;
  curve: number;
  vision: number;
  crossing: number;
  freeKicks: number;
  dribbling: number;
  ballControl: number;
  agility: number;
  balance: number;
  reactions: number;
  composure: number;
  pace: number;
  acceleration: number;
  strength: number;
  stamina: number;
  jumping: number;
  aggression: number;
  heading: number;
  positioning: number;
  penalties: number;
  defensiveAwareness: number;
  tackling: number; // stand tackle
  slidingTackle: number;
  interceptions: number;
  saves?: number;
  gkDiving?: number;
  gkHandling?: number;
  gkKicking?: number;
  gkPositioning?: number;
  gkReflexes?: number;
}

export type Rarity = "Common" | "Rare" | "Epic" | "Legendary";

export interface HistoricalPlayerSeason {
  id: string;
  name: string;
  year: number;
  nation: string;
  club: string;
  attributes: PlayerAttributes;
  archetype?: string;
  rarity: Rarity;
  rating?: number;
  position?: string;
}

export interface BrokenRecordEvent {
  recordId: string;
  recordName: string;
  category: string;
  previousHolder: string;
  previousValue: number;
  newValue: number;
  year: number;
  club: string;
  dateBroken: string;
}

export interface FootballRecord {
  id: string;
  name: string;
  category:
    | "club"
    | "league"
    | "international"
    | "seasonal"
    | "career"
    | "transfer"
    | "longevity"
    | "award"
    | "legacy";
  description: string;
  holder: string;
  value: number;
  unit: string;
  scope?: string;
  previousHolders?: { holder: string; value: number; year: number }[];
  brokenByPlayer?: boolean;
  brokenYear?: number;
  playerValueAtBreak?: number;
  dateBroken?: string;
}

export interface StakeholderImpact {
  label: string;
  change: string;
  isPositive?: boolean;
  type?: "manager" | "fans" | "teammates" | "fitness" | "morale" | "money" | "reputation" | "injury";
}

export interface MemorabiliaItem {
  id: string;
  type:
    | "shirt"
    | "selfie_photo"
    | "signed_ball"
    | "charity_plaque"
    | "autograph_card"
    | "contract";
  title: string;
  description: string;
  year: number;
  club: string;
  clubName?: string;
  fanName: string;
  signatureDataUrl?: string; // Draw on canvas for shirt signings
  dateCollected: string;
  jerseyColors?: {
    primary: string;
    secondary: string;
    number: number;
    name: string;
  };
  shirtNumber?: number;
  reputationBoost?: number;
}

export interface CollectibleCard {
  id: string;
  name: string;
  playerName: string;
  club: string;
  nation: string;
  position: string;
  year: number;
  seasonCount: number;
  ovr: number;
  tier:
    | "Common"
    | "Rare"
    | "Elite"
    | "Epic"
    | "Legendary"
    | "Mythic"
    | "Immortal";
  rarityPercentage?: number; // e.g. 0.01 for 0.01% of players have this card
  theme: string;
  achievements: string[];
  backgroundColor: string;
  borderColor: string;
  textColor: string;
  flavorText: string;
  isPinned?: boolean;
}

export interface MagazineIssue {
  id: string;
  year: number;
  month?: string;
  magazineName: string;
  coverHeadline: string;
  subHeadlines: string[];
  theme: string;
  rarity:
    | "Common"
    | "Rare"
    | "Elite"
    | "Epic"
    | "Legendary"
    | "Mythic"
    | "Immortal";
  backgroundColor: string;
  textColor: string;
  accentColor: string;
  articles: {
    title: string;
    content: string;
    author?: string;
  }[];
}

export interface PlayerSocialProfile {
  followers: number;
  following: number;
  posts: number;
  engagement: number;
  popularity: number;
  isVerified: boolean;
  sponsorshipStatus: string;
  history: EvolutiveSocialPost[];
}

export interface EvolutiveSocialPost {
  id: string;
  year: number;
  era: "PRE_INTERNET" | "EARLY_INTERNET" | "SOCIAL_MEDIA";
  type: "CLUB" | "PERSONAL" | "MATCH" | "TROPHY" | "VIRAL" | "DEBATE";
  author: string;
  authorType: "CLUB" | "PLAYER" | "MEDIA" | "FAN";
  avatarColor: string;
  verified?: boolean;
  content: string;
  headline?: string; // Used for pre-internet or articles
  imageTheme?: string;
  likes: number; // or "Readers" or "Views" in older eras
  comments: number;
  shares: number;
  rarity: "Common" | "Rare" | "Epic" | "Legendary" | "Mythic" | "Secret";
  rarityPercentage: number;
  reactions: string[];
}

export interface EraSettings {
  themeEnabled: boolean;
  visualEffects: {
    filmGrain: boolean;
    tvStatic: boolean;
    crtEffect: boolean;
    blackAndWhite: boolean;
    vintageColors: boolean;
    retroAnimations: boolean;
  };
}


export interface StageStat {
  stageName: string;
  matches: number;
  goals: number;
  assists: number;
  avgRating: number;
  cleanSheets?: number;
  highlight?: string;
}

export interface KeyMetric {
  label: string;
  value: string | number;
  badge?: string;
}

export interface InboxMessage {
  id: string;
  date: string;
  sender: string;
  subject: string;
  content?: string;
  body?: string;
  read: boolean;
  type?: 'transfer' | 'injury' | 'national' | 'stats' | 'general' | 'award' | 'contract' | 'fan_mail' | 'scout_report' | 'tactics' | string;
  priority?: 'high' | 'normal' | 'urgent';
  stageStats?: StageStat[];
  keyMetrics?: KeyMetric[];
  actions?: { id: string; label: string; actionType: 'reply' | 'claim_bonus' | 'accept_praise' | 'view_stats' }[];
  replied?: boolean;
  replyText?: string;
}

import { LifestyleData } from "./lifestyle";

export type PeakCurvePreset =
  | "early_peak"
  | "standard"
  | "late_bloomer"
  | "longevity_goat"
  | "custom";

export interface PlayerPeakConfig {
  peakOvr: number;
  peakStartAge: number;
  peakEndAge: number;
  curvePreset: PeakCurvePreset;
}

export interface CustomPlayer {
  careerLoyaltyMode?: "one_club_man" | "flexible" | "journeyman";
  careerType?: string;
  stayAtStartingClub?: boolean;
  lockClub?: boolean;
  transferFrequency?: string;
  noAutoTransfer?: boolean;
  origin?: "Local Academy" | "Elite Youth Academy" | "Street Football" | "Semi-Pro Club" | "School Football" | "University Football";
  backstory?: "Wonderkid" | "Hard Worker" | "Late Bloomer" | "Journeyman Prospect";
  name: string;
  nickname?: string;
  nation: string;
  secondNation?: string;
  avatar?: any;
  shirtNumber?: string;
  preferredNumber?: string | number;
  goals?: number;
  attributes: Record<AttributeName, number>;
  hiddenAttributes: HiddenAttributes;
  draftHistory: Record<AttributeName, HistoricalPlayerSeason | null>;
  chemistryBonuses: string[];
  chemistryScore: number;
  archetype: string;
  traits?: string[];
  playstyleXP?: Record<string, number>;
  retiredTraits?: string[];
  weakFoot?: number; // 1 to 5 stars
  weakFootProgress?: number; // 0 to 100 XP
  activeFormStreak?: FormStreak | null;
  formHistory?: FormStreak[];
  injuryHistory?: RealInjuryRecord[];
  activeInjury?: RealInjuryRecord | null;
  secondaryPositions?: string[];
  positionRetraining?: PositionRetraining | null;
  inbox?: InboxMessage[];
  position?: string;
  height?: number;
  weight?: number;
  bodyShape?: "Lean" | "Average" | "Stocky";
  personality?:
    | "Professional"
    | "Maverick"
    | "Leader"
    | "Ambitious"
    | "Loyalist"
    | "Showboat"
    | "Temperamental"
    | "Enigma";
  preferredFoot?: "Left" | "Right" | "Both";
  careerStats: CareerStats;
  preCareerBaseline?: Partial<CareerStats> & { note?: string };
  careerSeasons: SeasonResult[];
  goatScore: number;
  recordsBroken: string[];
  comparisonPlayer?: string;
  comparisonNation?: string;
  recordsBook?: FootballRecord[];
  recordsHistory?: BrokenRecordEvent[];
  memorabilia?: MemorabiliaItem[];
  cards?: CollectibleCard[];
  magazines?: MagazineIssue[];
  socialProfile?: PlayerSocialProfile;
  eraSettings?: EraSettings;
  signatureMoments?: any[];
  legacyCommentary?: any[];
  postRetirementDestiny?: {
    title: string;
    summary: string;
    path?: "tactical" | "media" | "ambassador" | "hermit";
  };
  savedSignature?: string;
  legacyMeters?: any;
  startClub?: string;
  club?: string;
  age?: number;
  stints?: any[];
  startAge?: number;
  ovr?: number;
  potentialTier?: string;
  startYear?: number;
  dna?: { name: string; percentage: number }[];
  objective?: string;
  selectedGuide?: string;
  whatIfTitle?: string;
  whatIfTheme?: string;
  isTimeTravelCareer?: boolean;
  roleEvolution?: "default" | "keep-role" | "winger-to-st" | "winger-to-cam" | "st-to-false9";
  evolutionAge?: number;
  targetEvolutionPosition?: string;
  scoringFocus?: "default" | "balanced" | "focal-scorer" | "historic-peak";
  signaturePeakNote?: string;
  peakConfig?: PlayerPeakConfig;
  realStats?: {
    goals: number;
    ucls: number;
    wcs: number;
    bdos: number;
    appearances?: number;
    assists?: number;
    leagueTitles?: number;
    domesticCups?: number;
    goldenBoots?: number;
    europeanGoldenShoes?: number;
    majorHonours?: string[];
    wikipediaSummary?: string;
  };
  secretCareerType?:
    | "genius"
    | "bloomer"
    | "immortal"
    | "survivor"
    | "mercenary"
    | "loyal"
    | "flop"
    | "injury_prone"
    | "none";
  storyline?: {
    title: string;
    type: "secret" | "standard";
    description: string;
    icon: string;
    badgeStyle: string; // Tailwind class styling for badge
  };
  whatIfBaselineStats?: CareerStats;
  postRetirement?: {
    pathName: string;
    narrativeText: string;
    badgeStyle: string;
    finalNetWorth?: number;
  };
  lifestyle?: LifestyleData;
}

export interface TransferInfo {
  fee: number; // in millions
  wage: number; // in thousands per week
  marketValue?: number; // player market valuation in millions at time of move
  transferType?: "permanent" | "loan" | "loan_return" | "free";
  feeContext?: string; // e.g. "Contract Buyout", "Pre-Bosman Compensation", "Bosman Free Expiry"
  reason?: string;
  fromClub?: string;
  contractLength?: number;
}

export interface SignatureMatch {
  competition: string;
  opponent: string;
  isHome: boolean;
  homeScore: number;
  awayScore: number;
  performance: string;
  rating: number;
  significance: string;
  goals: number;
  assists: number;
  minutesPlayed: number;
  passes: number;
  passAccuracy: number;
  shots: number;
  tackles: number;
}

export interface CompetitionStatDetail {
  id: string;
  name: string;
  shortName: string;
  type: "league" | "cup" | "continental" | "national" | "super_cup";
  matches: number;
  starts: number;
  subs: number;
  goals: number;
  assists: number;
  averageRating: number;
  cleanSheets: number;
  yellowCards: number;
  redCards: number;
  xG: number;
  xA: number;
  shots: number;
  shotsOnTarget?: number;
  keyPasses: number;
  passes?: number;
  completedPasses?: number;
  dribbles: number;
  completedDribbles?: number;
  tackles: number;
  tacklesWon?: number;
  interceptions?: number;
  clearances?: number;
  saves?: number;
  stageReached: string;
  leagueTable?: any[];
  cupState?: any;
  uclState?: any;
}

export interface ClubStint {
  club: string;
  league: string;
  period?: "first_half" | "second_half" | "full";
  matches: number;
  starts?: number;
  subs?: number;
  minutesPlayed?: number;
  goals: number;
  assists: number;
  averageRating: number;
  leagueFinish?: number;
  cleanSheets?: number;
  yellowCards?: number;
  redCards?: number;
  xG?: number;
  xA?: number;
  shots?: number;
  shotsOnTarget?: number;
  keyPasses?: number;
  passes?: number;
  completedPasses?: number;
  dribbles?: number;
  completedDribbles?: number;
  tackles?: number;
  tacklesWon?: number;
  interceptions?: number;
  clearances?: number;
  recoveries?: number;
  motms?: number;
  trophies?: string[];
  stageData?: any;
  competitionBreakdown?: CompetitionStatDetail[];
}

export interface BallonDorRankingEntry {
  name: string;
  points: number;
  club?: string;
  league?: string;
  position?: string;
  goals?: number;
  assists?: number;
  cleanSheets?: number;
  keyPasses?: number;
  saves?: number;
  savePercentage?: number;
  tackles?: number;
  interceptions?: number;
  matches?: number;
  averageRating?: number;
  trophies?: string[];
  isPlayer?: boolean;
}

export interface PuskasGoalDetails {
  technique: string;
  distance: string;
  opponent: string;
  competition: string;
  minute: number;
  description: string;
}

export interface PersistedStandingRow {
  rank: number;
  name: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  gf: number;
  ga: number;
  gd: number;
  points: number;
  ovr: number;
  isPlayerTeam: boolean;
  status?: "CHAMPIONS" | "PROMOTED" | "UCL" | "UEL" | "RELEGATED";
}

export interface SeasonResult {
  position?: string;
  archetype?: string;
  internationalTournament?: TournamentState;
  year: number;
  age: number;
  club: string;
  league: string;
  leagueFinish?: number;
  shirtNumber?: number;
  stints?: ClubStint[];
  ovr?: number;
  potential?: number;
  ovrChange?: number;
  devMilestone?: string;
  matches: number;
  starts?: number;
  subs?: number;
  minutesPlayed?: number;
  squadRole?: string;
  appearances?: number;
  goals: number;
  assists: number;
  shots?: number;
  shotsOnTarget?: number;
  xG?: number;
  xA?: number;
  nationalMatches?: number;
  nationalGoals?: number;
  nationalAssists?: number;
  averageRating: number;
  attributes?: Record<string, number>;
  globalRankings?: { name: string; rating: number }[];
  dribbles: number;
  passAccuracy: number;
  keyPasses: number;
  tackles: number;
  tacklesWon?: number;
  interceptions: number;
  clearances?: number;
  recoveries?: number;
  duels?: number;
  duelsWon?: number;
  crosses?: number;
  completedCrosses?: number;
  passes?: number;
  completedPasses?: number;
  completedDribbles?: number;
  goalsConceded?: number;
  fouls?: number;
  shotConversionPercent?: number;
  savePercentage?: number;
  bigChancesCreated?: number;
  bigChancesScored?: number;
  saves?: number;
  cleanSheets: number;
  motms?: number;
  highestMatchRating?: number;
  perfectTenMatches?: number;
  ninePlusMatches?: number;
  eightPlusMatches?: number;
  sofascoreSubRatings?: {
    attacking: number;
    creativity: number;
    passing: number;
    defending: number;
    discipline: number;
  };
  daysInjured?: number;
  yellowCards?: number;
  redCards?: number;
  marketValue?: number;
  trophies: string[];
  individualAwards: string[];
  puskasGoalDetails?: PuskasGoalDetails;
  events: string[];
  manager: string;
  story: string[];
  isTransfer?: boolean;
  transferInfo?: TransferInfo;
  ballonDorRanking?: BallonDorRankingEntry[];
  signatureMatch?: SignatureMatch;
  competitionBreakdown?: CompetitionStatDetail[];
  stageData?: any;
  leagueTableSnapshot?: PersistedStandingRow[];
  activeFormStreak?: FormStreak;
  injuriesOccurred?: RealInjuryRecord[];
  traitsDeveloped?: string[];
  traitsFaded?: string[];
  weakFootUpgraded?: boolean;
  positionChanged?: { from: string; to: string };

  // New Journey Features
  seasonStory?: {
    title: string;
    storyline: string;
  };
  seasonReview?: {
    grade: string;
    bestMatch: string;
    bestGoal: string;
    biggestAchievement: string;
    biggestDisappointment: string;
    breakthroughPlayer: string;
    biggestRival: string;
    signatureMoment: string;
    careerProgress: string;
    legacyGain: string;
  };
  seasonAwards?: {
    leagueAwards: string[];
    tots: string[]; // names of players
    ballonDorRankings: BallonDorRankingEntry[];
    goldenBoot: string;
    goldenGlove: string;
    youngPlayerAwards: string[];
  };
  seasonDocumentary?: string;
  seasonMemories?: string[];
  seasonReputation?: string;
  seasonGrade?: string;
  seasonMood?: string;
  seasonPredictions?: {
    expectedFinish: string;
    expectedGoals: number;
    ballonDorChances: string;
    trophyChances: string;
    expectedOvrGrowth: number;
    predictedMarketValue: string;
    fanExpectations: string;
  };
}

export interface CareerStats {
  totalMatches: number;
  totalGoals: number;
  totalAssists: number;
  averageRating: number;
  attributes?: Record<string, number>;
  globalRankings?: { name: string; rating: number }[];
  ballonDors: number;
  championsLeagues: number;
  leagueTitles: number;
  domesticCups?: number;
  worldCups: number;
  continentalCups: number;
  goldenBoots: number;
  europeanGoldenShoes: number;
  legendarySeasons?: number;
  highestMatchRating?: number;
  totalPerfectTens?: number;
  domesticSuperCups?: number;
  leagueCups?: number;
  nationalMatches?: number;
  nationalGoals?: number;
  nationalAssists?: number;
  highestSeasonRating?: number;
  totalMotms?: number;
  totalSaves?: number;
  highestConsecutive8?: number;
  highestConsecutive7?: number;
  totalCleanSheets?: number;
  recordsBroken?: string[];
}

export interface Club {
  id: string;
  name: string;
  league: string;
  country?: string;
  reputation: number; // 0-100
  tier: number; // 1 (Elite) to 5 (Lower)
  manager?: { name: string; style: string };
  wage?: number;
  stadiumName?: string;
  style?: string;
  role?: string;
}

export interface Manager {
  name: string;
  style: string;
  weight: number;
}

export interface GameEvent {
  id: string;
  name: string;
  description: string;
  effect: (playerInfo: any, seasonStats: any) => any;
  probability: number;
}

export interface CareerProjections {
  expectedBallonDors: number;
  expectedGoals: number;
  expectedTrophies: number;
  expectedLegacyRanking: number;
  expectedPeakOVR: number;
  // Hold initials so we can evaluate overachievements at retirement
  initialBallonDors: number;
  initialGoals: number;
  initialTrophies: number;
  initialLegacyRanking: number;
  initialPeakOVR: number;
}

export interface SocialComment {
  id: string;
  username: string;
  avatarColor: string;
  text: string;
  likes: number;
  verified?: boolean;
}

export interface SocialPost {
  id: string;
  sender: string;
  username: string;
  avatarColor: string;
  verified?: boolean;
  content: string;
  likes: number;
  reposts: number;
  type:
    | "breaking"
    | "rumor"
    | "award"
    | "celebration"
    | "meme"
    | "poll"
    | "pundit"
    | "manager"
    | "match";
  year: number;
  poll?: {
    question: string;
    options: string[];
    votes: number[];
    hasVoted?: boolean;
    userVoteIndex?: number;
  };
  comments: SocialComment[];
}

export interface AgentProfile {
  id: string;
  name: string;
  title: string;
  specialization: "SALARY" | "BIG_CLUB" | "YOUTH_DEV" | "GLOBAL_BRAND" | "CLUB_RELATIONS";
  specializationName: string;
  icon: string;
  description: string;
  reputationStars: number; // 1-5
  commissionPercent: number; // 0 - 15
  salaryMultiplier: number; // e.g. 1.20 = +20% salary leverage
  bigClubInterestBoost: number; // e.g. 1.30 = +30% interest from Tier 1 clubs
  youthProgressionBoost: number; // e.g. 1.25 = +25% training growth
  brandPayoutBoost: number; // e.g. 1.30 = +30% sponsor revenue
  patienceDrainMultiplier: number; // e.g. 0.70 = 30% slower board patience drain
  perks: string[];
}

export interface ContractDetails {
  wage: number; // in thousands € per week (e.g. 50 = €50k/wk)
  yearsLeft: number; // e.g. 1 to 5
  totalYears: number; // e.g. 3 or 5
  squadRole: "Crucial Starter" | "Key Player" | "Rotation" | "Prospect" | "Backup";
  signingBonus: number; // in thousands €
  appearanceBonus?: number; // in thousands € per match
  goalBonus: number; // in thousands € per goal scored
  assistBonus: number; // in thousands € per assist
  cleanSheetBonus: number; // in thousands € per clean sheet (GK/Def)
  trophyBonus: number; // in thousands € per trophy won
  uclBonus?: number; // in thousands € for Champions League qualification
  ballonDorBonus?: number; // in thousands € for winning Ballon d'Or
  releaseClause: number | null; // in millions € (e.g. 80 = €80M) or null if no clause
  sellOnClause?: number; // percentage (0%, 10%, 15%, 20%)
  imageRightsPercent?: number; // % retained by player (0 - 100%)
  performanceEscalator?: boolean; // +10% wage bump upon reaching 20 apps or title
  loyaltyBonus: number; // in thousands € per season completed
  isLoan?: boolean;
  agentCommissionPercent?: number; // Agent commission cut %
  isPreContract?: boolean;
}

export interface ContractNegotiationOffer {
  id?: string;
  club: Club;
  manager: Manager;
  fee: number; // in millions €
  proposedWage: number; // in thousands €/wk
  suggestedYears: number;
  suggestedRole: "Crucial Starter" | "Key Player" | "Rotation" | "Prospect" | "Backup";
  signingBonus: number; // in thousands €
  appearanceBonus?: number;
  goalBonus: number;
  assistBonus: number;
  cleanSheetBonus: number;
  trophyBonus: number;
  uclBonus?: number;
  ballonDorBonus?: number;
  releaseClause: number | null;
  sellOnClause?: number;
  imageRightsPercent?: number;
  performanceEscalator?: boolean;
  situationContext?: string;
  isLoan?: boolean;
  isExtension?: boolean;
  isPreContract?: boolean;
  offerType?: "rival_bid" | "homecoming" | "dream_club" | "champions_push" | "rebuild_project" | "sunset_marquee" | "standard";
  rivalryDetails?: any;
  homecomingDetails?: any;
  boardStance?: string;
  fanBacklashRisk?: number;
  mediaContext?: string;
  squadContext?: string;
}

export type TrainingMode = "manual" | "auto";

export type AutoSkillFocus =
  | "position_core"
  | "balanced"
  | "attacking"
  | "playmaking"
  | "physical"
  | "defending"
  | "goalkeeping";

export interface TrainingAutomationConfig {
  mode: TrainingMode;
  skillFocus: AutoSkillFocus;
  autoPlaystyle: boolean;
  targetPlaystyle?: string | null;
  autoWeakFoot: boolean;
  autoPositionRetrain: boolean;
  fitnessGuard: boolean;
}

export interface JourneyState {
  activeTournament?: TournamentState | null;
  squadRole?: string;
  wonBallonDor?: boolean;
  wonUcl?: boolean;
  isMidSeason?: boolean;
  inbox?: InboxMessage[];
  age: number;
  year: number;
  club: Club;
  manager: Manager;
  ovr?: number;
  potentialTier?: string;
  dynamicPotential?: number;
  reputation: number;
  morale: number;
  fitness: number;
  managerRel: number;
  fansRel: number;
  teammatesRel: number;
  careerSeasons: SeasonResult[];
  isRetired: boolean;
  historyEvents: string[];
  usedScenarios: string[];
  hasEvolvedPlaystyle?: boolean;
  money: number;
  currentWage?: number; // In thousands (e.g. 50 means 50k)
  contractYearsLeft?: number;
  contractDetails?: ContractDetails;
  currentAgent?: AgentProfile;
  hasSignedThisSeason?: boolean;
  signedContractPeriod?: { year: number; isMidSeason: boolean };
  contractLockoutMonthsRemaining?: number;
  contractSignedDate?: string;
  specialistHiresThisSeason?: Record<string, number>;
  activeSponsor?: {
    brand: string;
    yearsLeft: number;
    totalYears: number;
    annualPayout: number;
    category: string;
  };
  fans: number; // Corrected missing followers field to avoid runtime NaN values
  predictions?: CareerProjections;
  socialFeed?: SocialPost[];
  pendingTransfer?: { isTransfer: boolean; transferInfo?: TransferInfo; club?: Club; manager?: Manager; contractDetails?: ContractDetails };
  futureTransfer?: {
    club: Club;
    manager: Manager;
    wage: number;
    fee: number;
    date: string;
    seasonYear: number;
    managerRel: number;
    fansRel: number;
    teammatesRel: number;
    isLoan?: boolean;
    contractLength?: number;
    contractDetails?: ContractDetails;
  };
  pendingNegotiation?: {
    club: Club;
    manager: Manager;
    fee: number;
    wage: number;
    isLoan?: boolean;
    situationContext: string;
    years?: number;
    squadRole?: "Crucial Starter" | "Key Player" | "Rotation" | "Prospect" | "Backup";
    signingBonus?: number;
    goalBonus?: number;
    assistBonus?: number;
    cleanSheetBonus?: number;
    trophyBonus?: number;
    releaseClause?: number | null;
    isExtension?: boolean;
  };
  rejectedOffers?: string[];
  investments?: string[];
  shirtNumber?: number;
  injuryPenalty?: number;
  developmentBoost?: number; // Multiplier for attribute progression (e.g. 1.25 for +25% growth)
  developmentNotes?: string[];
  wonGoldenBoy?: boolean;
  wonKopa?: boolean;
  latestScenarioOutcome?: string;
  isForcingTransfer?: boolean;
  parentClub?: Club;
  recordsBook?: FootballRecord[];
  recordsHistory?: BrokenRecordEvent[];
  aura: number; // 0-100 Global presence and influence
  activeFormStreak?: FormStreak | null;
  activeInjury?: RealInjuryRecord | null;
  positionRetraining?: PositionRetraining | null;
  weakFoot?: number;
  trainingAutomation?: TrainingAutomationConfig;
  lastAutoTrainingSummary?: {
    year: number;
    isMidSeason: boolean;
    apSpent: number;
    summaryLines: string[];
  } | null;
  weakFootProgress?: number;
  agentLevel?: number; // 1-5
  agentTrust?: number; // 0-100
  potentialPenalty?: number;
  potentialFailureChecked?: boolean;
  careerCommentary?: {
    title: string;
    paragraphs: string[];
    goatDebate: string;
  };
  cards?: CollectibleCard[];
  magazines?: MagazineIssue[];
  summerVacationHistory?: Array<{
    year: number;
    destination: string;
    label: string;
    date: string;
    summary: string;
    moraleBoost?: number;
    fitnessBoost?: number;
  }>;
  lastVacationChoice?: {
    year: number;
    destination: string;
    title: string;
    image: string;
    effectsSummary: string;
    likes: number;
    comments: string[];
  };
  interestedClubs?: {
    club: Club;
    interestLevel: number;
    estimatedWage: number;
    expectedRole: string;
    motiveBadge?: string;
    motiveDescription?: string;
    isRival?: boolean;
    isFormerClub?: boolean;
    rivalryDetails?: any;
    homecomingDetails?: any;
  }[];
  divisionOverrides?: Record<string, { league: string; tier: number; reputation?: number }>;
  evolvedWorldYear?: number;
  activeFirstHalfSnapshot?: {
    year: number;
    clubName: string;
    leagueName: string;
    finish: number;
    table: PersistedStandingRow[];
  } | null;
}

export interface SummerVacationOption {
  id: string;
  title: string;
  destination: string;
  country: string;
  image: string;
  tagline: string;
  description: string;
  cost: number;
  moraleChange: number;
  fitnessChange: number;
  fameChange: number;
  managerRelChange?: number;
  fansRelChange?: number;
  teammatesRelChange?: number;
  staminaBonus?: number;
  agentComment: string;
}

