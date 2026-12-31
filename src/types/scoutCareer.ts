import type { PlayerContinentRegion, PlayerLeagueTierCategory } from "../data/global2026Database";
import type { LeagueSeasonSchedule } from "../engine/LeagueScheduleEngine";
import type { CharacterMemoryEntry, IndustryPersonality } from "./industryCharacters";

export type ScoutBackground =
  | "BEGINNER"
  | "FORMER_FOOTBALLER"
  | "FOOTBALL_ANALYST"
  | "JUNIOR_SCOUT"
  | "EXPERIENCED_SCOUT";

export type ScoutStartingExperience =
  | "BEGINNER"
  | "JUNIOR"
  | "EXPERIENCED"
  | "SENIOR"
  | "CHIEF_SCOUT";

export type ScoutCareerRank =
  | "AMATEUR_INDEPENDENT"
  | "JUNIOR_SCOUT"
  | "REGIONAL_SCOUT"
  | "FIRST_TEAM_SCOUT"
  | "SENIOR_SCOUT"
  | "REGIONAL_CHIEF_SCOUT"
  | "LEAD_SCOUT"
  | "CHIEF_SCOUT"
  | "HEAD_OF_RECRUITMENT"
  | "DIRECTOR_OF_RECRUITMENT"
  | "DIRECTOR_OF_SCOUTING"
  | "SPORTING_DIRECTOR";

export type ScoutSpecialization =
  | "YOUTH_WONDERKIDS"
  | "FIRST_TEAM_READY"
  | "LOWER_LEAGUE_SCOUTING"
  | "GOALKEEPER_SCOUTING"
  | "TACTICAL_FIT"
  | "TECHNICAL_DATA"
  | "GENERAL_SCOUTING"
  | "VALUE_BARGAINS"
  | "EMERGING_MARKETS"
  | "PHYSICAL_ASSESSMENT";

export type StartingEmploymentMode =
  | "INDEPENDENT"
  | "UNEMPLOYED"
  | "CLUB_POSITION"
  | "FREELANCE"
  | "CLUB_CONTRACT";

export type PlayerMonitoringStatus =
  | "NONE"
  | "WATCHLIST"
  | "LONGLIST"
  | "SHORTLIST"
  | "RECOMMENDED"
  | "REJECTED";

export interface ScoutAvatarConfig {
  skin?: string;
  faceShape?: string;
  hairStyle?: string;
  hairColor?: string;
  eyeColor?: string;
  eyebrows?: string;
  eyes?: string;
  facialHair?: string;
  mouth?: string;
  accessory?: string;
  collarStyle?: "athletic-notch" | "crew" | "v-neck" | "polo" | "modern-tech";
}

export type ScoutPlayerPoolMode =
  | "GENERATED_WORLD"
  | "HYBRID_GENERATED_FIRST"
  | "REAL_WORLD_PLUS_REGENS";

export type ScoutRegionFocus = PlayerContinentRegion;

export type ScoutingKnowledgeStage = 1 | 2 | 3 | 4;

export type ScoutDiscoverySource =
  | "MATCH_ATTENDANCE"
  | "COMPETITION_SCOUTING"
  | "CLUB_ASSIGNMENT"
  | "NETWORK_REFERRAL"
  | "YOUTH_TOURNAMENT"
  | "DATABASE_RESEARCH"
  | "STAFF_SCOUT";

export type TransferWindowPhase =
  | "SUMMER_OPEN"
  | "AUTUMN_PLANNING"
  | "WINTER_PREP"
  | "JANUARY_OPEN"
  | "SPRING_SCOUTING"
  | "SEASON_ROLLOVER";

export type FixtureCompetitionType =
  | "DOMESTIC_LEAGUE"
  | "LOWER_DIVISION"
  | "DOMESTIC_CUP"
  | "CONTINENTAL"
  | "INTERNATIONAL"
  | "YOUTH_TOURNAMENT";

export interface ScoutDate {
  year: number;
  month: number; // 1..12
  day: number; // 1..28
}

export interface ScoutSkillAttributes {
  technicalAssessment: number; // 35..99
  mentalAssessment: number; // 35..99
  physicalAssessment: number; // 35..99
  potentialJudgment: number; // 35..99
  tacticalKnowledge: number; // 35..99
  playerKnowledge: number; // 35..99
  regionalKnowledge: number; // 35..99
  experienceRating: number; // 35..99
}

export interface ScoutProfile {
  name: string;
  nationality: string;
  age: number;
  biography?: string;
  avatarConfig?: ScoutAvatarConfig;
  background?: ScoutBackground;
  startingSituation?: StartingEmploymentMode;
  initialCountryFocus?: string;
  startingExperience: ScoutStartingExperience;
  rank: ScoutCareerRank;
  preferredRegions: ScoutRegionFocus[];
  specializations: ScoutSpecialization[];
  scoutAttributes?: ScoutSkillAttributes;
  reputation: number; // 1..100
  accuracyScore: number; // 0..100
  reportQualityScore: number; // 0..100
  networkStrength: number; // 0..100
  clubSatisfaction: number; // 0..100
  careerXp: number;
  personalFunds: number; // € (used for freelance travel / personal career earnings)
  travelBudget: number; // € (club-funded or self-funded monthly scouting allowance)
  seasonsCompleted: number;
  lowerLeagueReputation?: number; // 0..100 reputation in overlooked / lower-division markets
  lowerLeagueDiscoveries?: number;
  hasAnalyticsSubscription?: boolean;
  languages?: string[];
  qualifications?: string;
  preferredLeagues?: string[];
}

export interface ScoutEmployment {
  status: "FREELANCE" | "UNEMPLOYED" | "EMPLOYED";
  clubName: string | null;
  league: string | null;
  clubTier: number; // 1..5
  roleTitle: ScoutCareerRank;
  monthlySalary: number; // €
  contractEndDate: ScoutDate | null;
  joinedDate: ScoutDate | null;
  boardTrust: number; // 0..100
  managerTrust: number; // 0..100
  assignmentsCompletedAtClub: number;
  failedDeadlinesAtClub: number;
  boardWarningCount?: number;
  lastBoardReviewDate?: ScoutDate | null;
  supervisorName?: string | null;
  supervisorRole?: string | null;
  assignedTerritory?: string | null;
  clubExpectations?: string[];
}

export interface EmploymentHistoryEntry {
  clubName: string;
  league: string;
  role: ScoutCareerRank;
  startDate: ScoutDate;
  endDate: ScoutDate | null;
  outcome: "ACTIVE" | "PROMOTED" | "RESIGNED" | "CONTRACT_ENDED" | "DISMISSED";
  notableDiscoveries: number;
}

export interface TruePlayerAttributes {
  // Technical
  finishing: number;
  passing: number;
  dribbling: number;
  firstTouch: number;
  tackling: number;
  crossing: number;
  // Mental
  vision: number;
  composure: number;
  positioning: number;
  workRate: number;
  decisionMaking: number;
  leadership: number;
  // Physical
  pace: number;
  acceleration: number;
  stamina: number;
  strength: number;
  agility: number;
  aerial: number;
}

export interface PlayerInjuryRecord {
  date: ScoutDate;
  type: string;
  weeksOut: number;
  severity: "Minor" | "Moderate" | "Major";
}

export interface ScoutWorldPlayer {
  id: string;
  name: string;
  nationality: string;
  birthYear: number;
  age: number;
  position: string;
  secondaryPositions: string[];
  club: string;
  league: string;
  region: ScoutRegionFocus;
  leagueTier: PlayerLeagueTierCategory;
  height: number;
  preferredFoot: "Left" | "Right" | "Both";
  playingStyle: string;
  personality:
    | "Professional"
    | "Ambitious"
    | "Leader"
    | "Maverick"
    | "Loyalist"
    | "Showboat"
    | "Temperamental"
    | "Enigma";
  recentHonors: string;
  // Hidden authoritative ground truth (never altered by scouting uncertainty)
  trueOvr: number;
  truePotential: number;
  trueAttributes: TruePlayerAttributes;
  marketValue: number; // €M
  weeklyWage: number; // €k/wk
  contractYearsLeft: number;
  transferStatus: "UNTROUBLED" | "AVAILABLE" | "LOAN_LISTED" | "EXPIRING" | "IN_DEMAND";
  injuryStatus: {
    injured: boolean;
    type?: string;
    weeksRemaining: number;
  };
  injuryHistory: PlayerInjuryRecord[];
  // Dynamic season stats & living form (driven by LayeredMatchSimulation)
  seasonApps: number;
  seasonGoals: number;
  seasonAssists: number;
  seasonCleanSheets?: number;
  seasonMinutes?: number;
  seasonXG?: number;
  seasonXA?: number;
  seasonShots?: number;
  seasonKeyPasses?: number;
  seasonTackles?: number;
  seasonInterceptions?: number;
  seasonDribbles?: number;
  seasonPassAccuracy?: number; // 0..100
  seasonDuelsWonPct?: number; // 0..100
  avgMatchRating: number;
  form?: number; // 4.5..9.5 rolling form
  recentMatchLog?: PlayerRecentMatch[];
  characteristics?: string[]; // On-pitch behavioral habits & tactical traits
  lastOvrSnapshot: number;
  lastValueSnapshot: number;
  previousClubs: string[];
  hasMadeSeniorDebut: boolean;
  isBreakoutProspect: boolean;
  isGenerated?: boolean;
  intakeYear?: number;
  // Hidden realism traits for tactical simulation
  hiddenConsistency?: number; // 40..95
  hiddenBigMatch?: number; // 40..95
  hiddenInjuryProneness?: number; // 15..85
  // Lower-league discovery & competition metadata
  divisionLevel?: number; // 1 = top flight, 2 = 2nd tier, 3 = 3rd tier, 4 = 4th/regional, 5 = reserve/academy
  discoveryArchetype?: PlayerDiscoveryArchetype;
  rivalInterest?: RivalScoutInterest[];
}

export type PlayerDiscoveryArchetype =
  | "UNKNOWN_PROSPECT"
  | "UNDERRATED_GEM"
  | "LATE_DEVELOPER"
  | "AMATEUR_TO_PRO"
  | "OUTPERFORMING_VETERAN"
  | "EXPIRING_BARGAIN"
  | "OVERLOOKED_RESERVE";

export interface RivalScoutInterest {
  clubName: string;
  league: string;
  intensity: "MONITORING" | "SCOUTING_LIVE" | "PREPARING_BID";
  detectedDate: ScoutDate;
}

export interface PlayerRecentMatch {
  dateLabel: string;
  opponent: string;
  competition: string;
  score: string;
  minutes: number;
  goals: number;
  assists: number;
  xg: number;
  xa: number;
  keyPasses: number;
  tackles: number;
  dribbles: number;
  saves: number;
  passAccuracy: number;
  rating: number;
  scoutedLive?: boolean;
}

export type ScoutMatchFocusLens =
  | "BALANCED"
  | "BALL_PROGRESSION"
  | "DEFENSIVE_STRUCTURE"
  | "FINAL_THIRD"
  | "YOUTH_MENTALITY";

export interface AttributeRange {
  min: number;
  max: number;
}

export interface ScoutObservationReport {
  id: string;
  date: ScoutDate;
  authorName: string; // Player scout or department staff scout
  authorRole: string;
  source: ScoutDiscoverySource;
  matchContext?: string;
  matchRating?: number;
  stageAtReport: ScoutingKnowledgeStage;
  confidenceAtReport: number;
  estOvrRange: AttributeRange;
  estPotRange: AttributeRange;
  summary: string;
  tacticalNotes: string;
  strengthsObserved: string[];
  weaknessesObserved: string[];
  recommendation:
    | "SIGN_IMMEDIATELY"
    | "PRIORITY_SHORTLIST"
    | "MONITOR_CLOSELY"
    | "DEPTH_OPTION"
    | "PASS";
  subjectiveNote?: string;
  isManualReport?: boolean;
  suggestedRole?: string;
}

export interface WatchlistTimelineEvent {
  id: string;
  date: ScoutDate;
  category:
    | "DEBUT"
    | "DEVELOPMENT"
    | "TRANSFER"
    | "CONTRACT"
    | "INJURY"
    | "VALUE_SURGE"
    | "BREAKOUT"
    | "REPORT";
  headline: string;
  detail: string;
}

export interface ScoutPlayerKnowledge {
  playerId: string;
  discoveredAt: ScoutDate;
  discoverySource: ScoutDiscoverySource;
  observationCount: number;
  knowledgeStage: ScoutingKnowledgeStage;
  confidence: number; // 15..98
  estOvrMin: number;
  estOvrMax: number;
  estPotMin: number;
  estPotMax: number;
  estMarketValueMin: number; // €M
  estMarketValueMax: number; // €M
  revealedTechnical: Partial<Record<keyof Pick<TruePlayerAttributes, "finishing" | "passing" | "dribbling" | "firstTouch" | "tackling" | "crossing">, AttributeRange>>;
  revealedMental: Partial<Record<keyof Pick<TruePlayerAttributes, "vision" | "composure" | "positioning" | "workRate" | "decisionMaking" | "leadership">, AttributeRange>>;
  revealedPhysical: Partial<Record<keyof Pick<TruePlayerAttributes, "pace" | "acceleration" | "stamina" | "strength" | "agility" | "aerial">, AttributeRange>>;
  strengths: string[];
  weaknesses: string[];
  tacticalSuitability: string[];
  playingStyleAssessment: string;
  developmentTrajectory: "RAPID_RISE" | "STEADY_GROWTH" | "PEAK_PRIME" | "PLATEAUING" | "DECLINING";
  recommendationVerdict:
    | "SIGN_IMMEDIATELY"
    | "PRIORITY_SHORTLIST"
    | "MONITOR_CLOSELY"
    | "DEPTH_OPTION"
    | "PASS";
  personalNotes: string;
  watched: boolean;
  monitoringStatus?: PlayerMonitoringStatus;
  watchPriority?: "HIGH" | "MEDIUM" | "LOW";
  watchGroup?: string;
  nextFollowUpDate: ScoutDate | null;
  lastObservedDate: ScoutDate;
  observedMatchCount?: number;
  performanceScoutGrade?:
    | "ELITE_IMPACT"
    | "STRONG_OUTPUT"
    | "SOLID_CONTRIBUTOR"
    | "INCONSISTENT"
    | "RAW_UNPROVEN";
  revealedCharacteristics?: string[];
  revealedConsistencyLabel?: string;
  revealedBigMatchLabel?: string;
  revealedInjuryRiskLabel?: string;
  reports: ScoutObservationReport[];
  watchTimeline: WatchlistTimelineEvent[];
  discoveredBeforeRivals?: boolean;
  competitionDifficultyTag?: "HIGH_MEDIA" | "REGIONAL_DATA" | "LIMITED_COVERAGE";
}

export interface MatchLineupPlayer {
  playerId: string;
  name: string;
  position: string;
  age: number;
  nationality: string;
  rating: number;
  goals: number;
  assists: number;
  minutesPlayed: number;
  shots?: number;
  shotsOnTarget?: number;
  passes?: number;
  completedPasses?: number;
  keyPasses?: number;
  crosses?: number;
  completedCrosses?: number;
  tackles?: number;
  tacklesWon?: number;
  interceptions?: number;
  clearances?: number;
  recoveries?: number;
  dribbles?: number;
  dribblesAttempted?: number;
  saves?: number;
  xg?: number;
  xa?: number;
  passAccuracy?: number;
  duels?: number;
  duelsWon?: number;
  fouls?: number;
  yellowCard?: boolean;
  redCard?: boolean;
  staminaRemaining?: number;
  minuteRatings?: number[];
  isSub?: boolean;
  subbedInMinute?: number;
  subbedOutMinute?: number;
  keyMoment?: string;
}

export interface MatchScoutEvent {
  minute: number;
  team: "HOME" | "AWAY";
  type:
    | "GOAL"
    | "ASSIST"
    | "KEY_PASS"
    | "TACKLE"
    | "SAVE"
    | "DRIBBLE"
    | "CARD"
    | "TACTICAL_SHIFT"
    | "SUB"
    | "BIG_CHANCE"
    | "INJURY";
  playerId?: string;
  playerName?: string;
  description: string;
  scoutingTag: string;
}

export interface ScoutMatchMinuteSnapshot {
  minute: number;
  homeScore: number;
  awayScore: number;
  homePossession: number;
  awayPossession: number;
  homeShots: number;
  awayShots: number;
  homeShotsOnTarget: number;
  awayShotsOnTarget: number;
  homeXG: number;
  awayXG: number;
  homePasses: number;
  awayPasses: number;
  homePassAccuracy: number;
  awayPassAccuracy: number;
  homeTackles: number;
  awayTackles: number;
  ballX: number;
  ballY: number;
  momentum: number;
}

export interface ScoutMatchResult {
  homeGoals: number;
  awayGoals: number;
  homeFormation?: string;
  awayFormation?: string;
  homePossession?: number;
  awayPossession?: number;
  homeShots?: number;
  awayShots?: number;
  homeShotsOnTarget?: number;
  awayShotsOnTarget?: number;
  homeXG?: number;
  awayXG?: number;
  homePasses?: number;
  awayPasses?: number;
  homePassAccuracy?: number;
  awayPassAccuracy?: number;
  homeTackles?: number;
  awayTackles?: number;
  homeSaves?: number;
  awaySaves?: number;
  manOfTheMatchId?: string;
  homeLineup: MatchLineupPlayer[];
  awayLineup: MatchLineupPlayer[];
  events: MatchScoutEvent[];
  tacticalObservations: string[];
  notableMoments: string[];
  standoutPlayerIds: string[];
  focusedPlayerIds: string[];
  focusLens?: ScoutMatchFocusLens;
  positionGroupFocus?: "ALL" | "DEFENSE_GK" | "MIDFIELD" | "ATTACK_WING" | "U21_PROSPECTS";
  engineSource?: "LAYERED_MATCH_SIMULATION" | "UNIFIED_TACTICAL_MATCH_ENGINE";
  observationMode?: "LIVE_ATTENDANCE" | "REMOTE_VIDEO";
  momentumTimeline?: Array<{ minute: number; homePressure: number; goalTeam?: "HOME" | "AWAY" }>;
  minuteSnapshots?: ScoutMatchMinuteSnapshot[];
  postMatchSummary: string;
}

export interface ScoutFixture {
  id: string;
  date: ScoutDate;
  competition: string;
  competitionType: FixtureCompetitionType;
  region: ScoutRegionFocus;
  homeClub: string;
  awayClub: string;
  venue: string;
  travelCost: number; // €
  importance: "LOW" | "MEDIUM" | "HIGH" | "ELITE";
  attended: boolean;
  completed: boolean;
  matchday?: number;
  divisionLevel?: number;
  scheduleFixtureId?: string;
  result?: ScoutMatchResult;
}

export interface ClubRecruitmentNeed {
  id: string;
  position: string;
  roleProfile: string;
  maxAge: number;
  maxFee: number; // €M
  minOvrTarget: number;
  urgency: "CRITICAL" | "HIGH" | "MEDIUM" | "LONG_TERM";
  reason: string;
  requiredCharacteristics?: string[];
  targetMetricBenchmark?: string;
}

export interface ClubTacticalRoleDemand {
  position: string;
  roleTitle: string;
  requiredTraits: string[];
  minAttributes: Array<{ key: keyof TruePlayerAttributes; label: string; min: number }>;
  targetMetrics: string;
}

export interface ClubTacticalBlueprint {
  formation: string;
  managerStyleKey:
    | "possession"
    | "counter_attack"
    | "pressing"
    | "attacking"
    | "defensive"
    | "crossing"
    | "pragmatic";
  buildUpStyle: string;
  pressingIntensity: string;
  defensiveLine: string;
  widthProfile: string;
  transitionStyle: string;
  keyRoleDemands: ClubTacticalRoleDemand[];
}

export interface ClubSeasonObjectives {
  primaryGoal: string;
  secondaryGoal: string;
  targetFinishMax: number;
  currentLeaguePos: number;
  leagueSize: number;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  points: number;
  goalsFor: number;
  goalsAgainst: number;
  boardPressure: "CALM" | "EXPECTANT" | "HIGH_PRESSURE" | "CRITICAL";
}

export interface LeagueTableEntry {
  clubName: string;
  league: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  points: number;
  form: Array<"W" | "D" | "L">;
}

export interface WorldTransferRecord {
  id: string;
  date: ScoutDate;
  playerId: string;
  playerName: string;
  position: string;
  age: number;
  fromClub: string;
  toClub: string;
  toLeague: string;
  fee: number; // €M
  reason: string;
}

export interface WorldEvolutionRecord {
  season: string;
  headline: string;
  champions: Array<{ league: string; club: string }>;
  promotions: string[];
  relegations: string[];
}

export interface ClubRecruitmentProfile {
  clubName: string;
  league: string;
  region: ScoutRegionFocus;
  tier: number; // 1..5
  reputation: number; // 40..99
  transferBudget: number; // €M
  wageBudget: number; // €k/wk
  sportingDirector: string;
  managerName: string;
  formation: string;
  tacticalPhilosophy: string;
  recruitmentPhilosophy:
    | "YOUTH_DEVELOPMENT"
    | "GALACTICO_WIN_NOW"
    | "DATA_VALUE_HUNTER"
    | "BALANCED_COMPETITOR"
    | "SURVIVAL_EXPERIENCE";
  clubAmbition: string;
  squadCount: number;
  squadAvgOvr: number;
  squadAvgAge: number;
  expiringContractsCount: number;
  weakPositions: string[];
  priorityNeeds: ClubRecruitmentNeed[];
  tacticalBlueprint?: ClubTacticalBlueprint;
  seasonObjectives?: ClubSeasonObjectives;
  promotionRelegationStatus?: "CHAMPIONS" | "PROMOTED" | "RELEGATED" | "STABLE";
  // Club Board, Governance & Department Capabilities
  country?: string;
  divisionLevel?: number; // 1..5
  isReserveOrYouth?: boolean;
  presidentOrOwner?: string;
  generalManager?: string;
  headOfRecruitment?: string;
  recruitmentInfrastructure?: "BASIC" | "REGIONAL" | "NATIONAL" | "CONTINENTAL" | "ELITE_GLOBAL";
  staffCount?: number;
  scoutingBudgetMonthly?: number; // €
  geographicCoverage?: ScoutRegionFocus[];
  recruitmentIdentityLabel?: string;
}

export interface AssignmentRecommendation {
  playerId: string;
  playerName: string;
  submittedDate: ScoutDate;
  scoutConfidence: number;
  fitScore: number; // 0..100 evaluated by club
  clubVerdict:
    | "SHORTLISTED"
    | "UNDER_REVIEW"
    | "REJECTED_PRICE"
    | "REJECTED_WAGES"
    | "REJECTED_SQUAD_DEPTH"
    | "REJECTED_MANAGER_PROFILE"
    | "REJECTED_UNWILLING"
    | "REJECTED_FIT"
    | "REJECTED_LEVEL";
  clubFeedback: string;
  scoutNote: string;
}

export interface RecruitmentAssignment {
  id: string;
  clubName: string;
  issuedBy: string;
  title: string;
  targetPosition: string;
  desiredProfile: string;
  minAge: number;
  maxAge: number;
  budgetMax: number; // €M
  preferredRegions: ScoutRegionFocus[];
  preferredCompetitions: string[];
  keyTraits: string[];
  tacticalPreference: string;
  priority: "CRITICAL" | "HIGH" | "STANDARD";
  assignedDate: ScoutDate;
  deadlineDate: ScoutDate;
  status: "ACTIVE" | "COMPLETED" | "EXPIRED" | "FAILED";
  isPersonalProject?: boolean;
  isFreelanceCommission?: boolean;
  commissionReward?: number; // € paid on successful independent report submission
  recommendations: AssignmentRecommendation[];
  clubEvaluationScore?: number;
  clubSummaryFeedback?: string;
  // Phase 2 enriched recruitment criteria
  preferredRole?: string;
  tacticalProfile?: string;
  technicalRequirements?: string[];
  physicalRequirements?: string[];
  mentalRequirements?: string[];
  contractPreferences?: string;
}

export interface ShortlistEntry {
  playerId: string;
  addedDate: ScoutDate;
  targetRole: string;
  priority: "TIER_1_TARGET" | "TIER_2_ALTERNATIVE" | "EMERGING_WATCH";
  estimatedFee: number; // €M
  clubInterestLevel: number; // 0..100
  status: "SHORTLISTED" | "BID_PREPARING" | "SIGNED" | "REJECTED" | "LOST_TO_RIVAL";
  note: string;
}

export interface TransferOutcomeRecord {
  id: string;
  windowLabel: string;
  date: ScoutDate;
  clubName: string;
  playerId: string;
  playerName: string;
  playerPosition: string;
  playerAgeAtWindow: number;
  recommendedByUser: boolean;
  decision:
    | "SIGNED"
    | "PASSED_FINANCES"
    | "PASSED_WAGES"
    | "PASSED_FIT"
    | "PASSED_UNWILLING"
    | "LOST_TO_RIVAL"
    | "CLUB_REFUSED_SELL";
  feePaid: number; // €M
  decisionReason: string;
  ovrAtSigning: number;
  currentOvrAfterReview?: number;
  postWindowReviewDone: boolean;
  postWindowVerdict?: "MASTERSTROKE" | "SOLID_SIGNING" | "MIXED_RETURN" | "MISS" | "MISSED_OPPORTUNITY";
  postWindowNotes?: string;
}

export type BoardReviewActionType =
  | "PRESENT_DISCOVERY"
  | "DEFEND_ASSESSMENT"
  | "PROPOSE_NEW_REGION"
  | "REQUEST_BUDGET"
  | "REQUEST_CONTRACT_REVIEW";

export interface BoardSatisfactionFactors {
  assignmentCompletion: number; // 0..100
  recommendationQuality: number; // 0..100
  reportAccuracy: number; // 0..100
  budgetAwareness: number; // 0..100
  strategicAlignment: number; // 0..100
  overallScore: number; // 0..100
}

export interface BoardReviewSession {
  id: string;
  date: ScoutDate;
  clubName: string;
  attendees: Array<{ name: string; role: string }>;
  triggerReason: string;
  grade: "OUTSTANDING" | "STRONG" | "SATISFACTORY" | "CONCERNING" | "CRITICAL";
  boardSummary: string;
  factors: BoardSatisfactionFactors;
  resolved: boolean;
  chosenAction?: BoardReviewActionType;
  actionOutcome?: string;
}

export interface RecruitmentMeetingRecord {
  id: string;
  date: ScoutDate;
  windowLabel: string;
  clubName: string;
  attendees: string[];
  agenda: string;
  discussedPlayerIds: string[];
  decisions: string[];
}

export interface ScoutContact {
  id: string;
  name: string;
  role: "SPORTING_DIRECTOR" | "MANAGER" | "CHIEF_SCOUT" | "RECRUITMENT_ANALYST" | "PEER_SCOUT";
  clubName: string;
  league: string;
  region: ScoutRegionFocus;
  relationship: number; // 0..100
  trust: number; // 0..100
  lastContactDate: ScoutDate;
  specialty: string;
  openToRecommendations: boolean;
}

export interface JobOfferPayload {
  id: string;
  clubName: string;
  league: string;
  clubTier: number;
  offeredRole: ScoutCareerRank;
  monthlySalary: number;
  contractYears: number;
  travelBudget: number;
  departmentBudget?: number;
  requiresInterview: boolean;
  interviewCompleted?: boolean;
  interviewPassed?: boolean;
  expiresDate: ScoutDate;
  status: "PENDING" | "ACCEPTED" | "DECLINED" | "EXPIRED";
  pitch: string;
  // Rework rich job offer & interview details
  clubReputation?: number;
  country?: string;
  divisionLevel?: number;
  squadSituation?: string;
  financialPosition?: string;
  scoutingStructure?: string;
  responsibilities?: string[];
  reportingHierarchy?: string;
  clubAmbitions?: string;
  recruitmentExpectations?: string;
  negotiated?: boolean;
  askedQuestions?: string[];
  inquiryType?: "PUBLISHED_VACANCY" | "SPECULATIVE_INQUIRY";
  experienceRequirement?: string;
  recruitmentNeedsSummary?: string;
}

export interface ScoutInboxMessage {
  id: string;
  date: ScoutDate;
  fromName: string;
  fromRole: string;
  clubName?: string;
  category:
    | "JOB_OFFER"
    | "INTERVIEW"
    | "PROMOTION"
    | "DISMISSAL"
    | "ASSIGNMENT"
    | "PLAYER_ALERT"
    | "REFERRAL"
    | "TRANSFER_RESULT"
    | "STAFF_REPORT"
    | "MEETING"
    | "GENERAL";
  subject: string;
  body: string;
  read: boolean;
  actioned: boolean;
  jobOffer?: JobOfferPayload;
  playerId?: string;
  assignmentId?: string;
}

export interface DepartmentScout {
  id: string;
  name: string;
  nationality: string;
  specialization: ScoutSpecialization;
  judgingAbility: number; // 45..95
  judgingPotential: number; // 45..95
  tacticalKnowledge: number; // 45..95
  adaptability: number; // 45..95
  monthlySalary: number; // €
  accuracyRating: number; // 50..95
  assignedRegion: ScoutRegionFocus;
  assignedCountry?: string;
  assignedCompetition: string;
  assignedClub?: string;
  assignedPriority: "YOUTH" | "FIRST_TEAM" | "BARGAINS" | "EXPIRING_CONTRACTS" | "LOWER_LEAGUE_GEMS";
  reportsSubmitted: number;
  personality?: IndustryPersonality;
  regionSpecialty?: ScoutRegionFocus;
  experience?: number;
  reliability?: number; // 40..99
  strengths?: string[];
  weaknesses?: string[];
  regionalFamiliarity?: Partial<Record<ScoutRegionFocus, number>>;
  currentTaskNote?: string;
}

export interface PendingStaffReport {
  id: string;
  date: ScoutDate;
  staffScoutId: string;
  staffScoutName: string;
  playerId: string;
  playerName: string;
  playerClub: string;
  playerPosition: string;
  playerAge: number;
  headline: string;
  summary: string;
  recommendedAction: "SHORTLIST" | "PERSONAL_FOLLOWUP" | "DISMISS";
  reviewed: boolean;
}

export interface ScoutingDepartmentState {
  unlocked: boolean;
  monthlyBudget: number; // €
  staffScouts: DepartmentScout[];
  hireableCandidates: DepartmentScout[];
  pendingStaffReports: PendingStaffReport[];
  unlockedRegions?: ScoutRegionFocus[];
  budgetAllocation?: {
    travelPct: number;
    analyticsPct: number;
    youthPct: number;
  };
}

export interface ReputationSnapshot {
  dateLabel: string;
  reputation: number;
  accuracy: number;
  discoveries: number;
}

export interface ScoutCareerStats {
  matchesAttended: number;
  playersDiscovered: number;
  reportsAuthored: number;
  manualReportsAuthored?: number;
  daysAdvanced?: number;
  wonderkidsFound: number;
  assignmentsCompleted: number;
  assignmentsFailed: number;
  recommendationsSubmitted: number;
  recommendationsShortlisted: number;
  recommendedSigningsCompleted: number;
  successfulSignings: number;
  missedSignings: number;
  accurateAssessments: number;
  totalAuditedAssessments: number;
  reputationHistory: ReputationSnapshot[];
  milestones: { date: ScoutDate; title: string; detail: string }[];
}

export interface ScoutCalendarEvent {
  id: string;
  date: ScoutDate;
  type:
    | "TRANSFER_WINDOW_OPEN"
    | "TRANSFER_WINDOW_CLOSE"
    | "ASSIGNMENT_DEADLINE"
    | "FOLLOW_UP"
    | "RECRUITMENT_MEETING"
    | "TOURNAMENT"
    | "CONTRACT_REVIEW";
  title: string;
  detail: string;
}

export interface ScoutCareerSave {
  id: string;
  slotName?: string;
  createdAt: number;
  updatedAt: number;
  seasonLabel: string;
  currentDate: ScoutDate;
  careerStartDate?: ScoutDate;
  onboardingDismissed?: boolean;
  windowPhase: TransferWindowPhase;
  playerPoolMode?: ScoutPlayerPoolMode;
  profile: ScoutProfile;
  employment: ScoutEmployment;
  employmentHistory: EmploymentHistoryEntry[];
  // World database state (reused from Football Legacy)
  players: Record<string, ScoutWorldPlayer>;
  clubProfiles: Record<string, ClubRecruitmentProfile>;
  leagueStandings?: Record<string, LeagueTableEntry[]>;
  worldSchedule?: LeagueSeasonSchedule;
  worldEvolutionLog?: WorldEvolutionRecord[];
  recentWorldTransfers?: WorldTransferRecord[];
  // Separate scouting knowledge / uncertainty layer
  knowledge: Record<string, ScoutPlayerKnowledge>;
  watchlistGroups?: string[];
  // Active simulation systems
  fixtures: ScoutFixture[];
  assignments: RecruitmentAssignment[];
  shortlist: ShortlistEntry[];
  transferOutcomes: TransferOutcomeRecord[];
  recruitmentMeetings: RecruitmentMeetingRecord[];
  pendingBoardReview?: BoardReviewSession | null;
  boardReviewHistory?: BoardReviewSession[];
  contacts: ScoutContact[];
  inbox: ScoutInboxMessage[];
  jobOffers: JobOfferPayload[];
  department: ScoutingDepartmentState;
  calendarEvents: ScoutCalendarEvent[];
  stats: ScoutCareerStats;
  // === Rework: Club Onboarding, Staff Conversations, 9-Stage Formal Recommendations, Reviews ===
  clubOnboarding?: ClubOnboardingData | null;
  clubStaffPersonas?: ClubStaffPersona[];
  staffConversationLog?: StaffConversationEntry[];
  formalRecommendations?: FormalScoutRecommendation[];
  performanceReviews?: ScoutPerformanceReview[];
  clubJobApplications?: ScoutClubApplication[];
  // === Phase 2: First Playable 30-Day Experience ===
  targetClubName?: string | null;
  targetClubOrigin?: "VACANCY" | "SPECULATIVE_INQUIRY" | null;
  daysEmployedAtCurrentClub?: number;
  pendingPerformanceReviewId?: string | null;
  careerHistoryLog?: ScoutCareerHistoryEntry[];
  firstMonthMilestonesTriggered?: string[];
  // === Phase 3: Scheduled Meetings, Disagreements, Staff Reports, Recovery & Dedupe ===
  scheduledMeetings?: ScheduledRecruitmentMeeting[];
  requestedStaffReports?: RequestedStaffReport[];
  colleagueComparisons?: ColleagueComparisonEntry[];
  scoutRecoveryArc?: ScoutRecoveryArc | null;
  triggeredEventKeys?: string[];
  // === Phase 4: Head of Recruitment Strategy, Director Strategic Plans & Awards ===
  recruitmentStrategy?: ClubRecruitmentStrategyConfig;
  strategicPlans?: LongTermStrategicPlan[];
  scoutAwards?: ScoutIndustryAward[];
  // === Phase 5: Shared Global World Synchronization ===
  sharedUniverseId?: string;
}

export type ClubStaffRole =
  | "CHAIRMAN"
  | "SPORTING_DIRECTOR"
  | "GENERAL_MANAGER"
  | "DIRECTOR_OF_RECRUITMENT"
  | "HEAD_OF_RECRUITMENT"
  | "CHIEF_SCOUT"
  | "FIRST_TEAM_SCOUT"
  | "REGIONAL_SCOUT"
  | "YOUTH_SCOUT"
  | "MANAGER"
  | "ASSISTANT_MANAGER";

export interface ClubStaffPersona {
  id: string;
  name: string;
  role: ClubStaffRole;
  roleLabel: string;
  clubName: string;
  personality:
    | "DATA_DRIVEN"
    | "OLD_SCHOOL"
    | "PRAGMATIC"
    | "AMBITIOUS"
    | "COST_CONSCIOUS"
    | IndustryPersonality;
  industryPersonality?: IndustryPersonality;
  recruitmentPhilosophy: string;
  priorityFocus: string;
  preferences?: string[];
  experience?: number; // 1-99
  authority?: number; // 0-100
  trust: number; // 0-100
  relationship: number; // 0-100
  opinionOfScout: string;
  memoryLog: CharacterMemoryEntry[];
}

export type StaffConversationTopic =
  | "PRESENT_RECOMMENDATION"
  | "EXPLAIN_PROFILE_NEED"
  | "DEFEND_ASSESSMENT"
  | "REQUEST_BUDGET"
  | "DISCUSS_PRIORITIES"
  | "REQUEST_NEW_REGION"
  | "PERFORMANCE_FEEDBACK"
  | "NEGOTIATE_RESPONSIBILITIES"
  | "CONTRACT_RENEWAL";

export interface StaffConversationEntry {
  id: string;
  date: ScoutDate;
  staffId: string;
  staffName: string;
  staffRole: string;
  topic: StaffConversationTopic;
  scoutLine: string;
  staffReply: string;
  effectSummary: string;
  trustDelta: number;
  relationshipDelta: number;
}

export interface ClubOnboardingData {
  completed: boolean;
  clubName: string;
  league: string;
  divisionLevel: number;
  joinedDate: ScoutDate;
  roleTitle: ScoutCareerRank;
  welcomeSummary: string;
  ambitionsSummary: string;
  financialSummary: string;
  squadAnalysisSummary: string;
  tacticalIdentitySummary: string;
  recruitmentPhilosophySummary: string;
  immediateResponsibilities: string[];
  performanceExpectations: string[];
  initialObjectiveTitle: string;
  initialAssignmentId?: string;
  // Phase 2 interactive onboarding meeting Q&A
  askedQuestionsLog?: {
    id: string;
    staffId: string;
    staffName: string;
    staffRole: string;
    topic: string;
    question: string;
    answer: string;
    trustDelta: number;
  }[];
}

export type FormalRecommendationVerdict =
  | "STRONGLY_RECOMMEND"
  | "RECOMMEND"
  | "MONITOR_FURTHER"
  | "NOT_CURRENTLY_SUITABLE"
  | "DO_NOT_RECOMMEND";

export type FormalRecommendationStatus =
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "FURTHER_SCOUTING_REQUESTED"
  | "APPROVED_FOR_RECRUITMENT"
  | "REJECTED"
  | "ADDED_TO_SHORTLIST"
  | "NEGOTIATIONS_STARTED"
  | "SIGNED"
  | "NO_LONGER_AVAILABLE";

export interface FormalScoutRecommendation {
  id: string;
  dateSubmitted: ScoutDate;
  lastUpdated: ScoutDate;
  playerId: string;
  playerName: string;
  playerClub: string;
  playerLeague: string;
  playerPosition: string;
  playerAge: number;
  targetClubName: string;
  assignmentId?: string;
  assignmentTitle?: string;
  verdict: FormalRecommendationVerdict;
  status: FormalRecommendationStatus;
  tacticalRationale: string;
  financialRationale: string;
  estimatedFeeRange: string;
  affordabilityLabel: "AFFORDABLE" | "STRETCH" | "OVER_BUDGET";
  resalePotential: "HIGH" | "MODERATE" | "LOW";
  mainStrengths: string[];
  mainRisks: string[];
  confidenceLevel: number; // 0-100
  additionalObservationsNeeded: boolean;
  managerOpinion: string;
  sportingDirectorOpinion: string;
  boardOpinion: string;
  accuracyAuditScore?: number; // 0-100
  accuracyAuditFeedback?: string;
  statusHistory: { date: ScoutDate; status: FormalRecommendationStatus; note: string }[];
  // Phase 2 club feedback & follow-up actions
  clubResponseType?:
    | "ACCEPTED_SHORTLIST"
    | "MORE_SCOUTING_REQUIRED"
    | "REQUEST_ADDITIONAL_INFO"
    | "MANAGER_WANTS_TO_DISCUSS"
    | "SPORTING_DIRECTOR_REJECTS"
    | "CLUB_CANNOT_AFFORD"
    | "STRATEGY_MISMATCH";
  clubResponseMessage?: string;
  scoutDefended?: boolean;
  additionalEvidenceSubmitted?: boolean;
  alternativeOfRecommendationId?: string;
  // === Phase 3: Decision-Time Audit & Deep Tactical Matrix ===
  decisionTimeAudit?: DecisionTimeFairnessAudit;
  tacticalMatrix?: TacticalCompatibilityMatrix;
}

export interface ScoutPerformanceReview {
  id: string;
  date: ScoutDate;
  clubName: string;
  periodLabel: string;
  overallGrade: "A+" | "A" | "B+" | "B" | "C" | "D";
  reportAccuracyScore: number;
  tacticalAlignmentScore: number;
  financialJudgmentScore: number;
  riskDetectionScore: number;
  assignmentsCompleted: number;
  outcome: "PROMOTION" | "SALARY_RAISE" | "CONTINUED" | "WARNING" | "DISMISSAL";
  newRank?: ScoutCareerRank;
  salaryChange?: number;
  summary: string;
  // Phase 2 8-dimension first-month review metrics
  assignmentCompletionScore?: number;
  reportQualityScore?: number;
  managerSatisfactionScore?: number;
  recruitmentDeptSatisfactionScore?: number;
  reliabilityScore?: number;
  relationshipDevelopmentScore?: number;
  whatWentWell?: string[];
  needsImprovement?: string[];
  supervisionImpact?: "ADDITIONAL_RESPONSIBILITIES" | "STANDARD_AUTONOMY" | "CLOSER_SUPERVISION";
  acknowledged?: boolean;
}

export interface ScoutClubApplication {
  id: string;
  clubName: string;
  league: string;
  divisionLevel: number;
  positionApplied: ScoutCareerRank;
  appliedDate: ScoutDate;
  status: "PENDING" | "INTERVIEW_INVITE" | "OFFER_SENT" | "REJECTED";
  responseNote?: string;
  inquiryType?: "PUBLISHED_VACANCY" | "SPECULATIVE_INQUIRY";
}

export interface ScoutCareerHistoryEntry {
  id: string;
  date: ScoutDate;
  category:
    | "CAREER_STARTED"
    | "APPLICATION_SENT"
    | "SPECULATIVE_CONTACT"
    | "INTERVIEW"
    | "CLUB_JOINED"
    | "ASSIGNMENT"
    | "DISCOVERY"
    | "RECOMMENDATION"
    | "RECRUITMENT_OUTCOME"
    | "STAFF_MEETING"
    | "PERFORMANCE_REVIEW";
  title: string;
  detail: string;
  clubName?: string;
}

export interface ScoutSetupConfig {
  scoutName: string;
  age?: number;
  nationality: string;
  languages?: string[];
  qualifications?: string;
  biography?: string;
  avatarConfig?: ScoutAvatarConfig;
  background?: ScoutBackground;
  startingExperience: ScoutStartingExperience;
  preferredRegions: ScoutRegionFocus[];
  preferredLeagues?: string[];
  initialCountryFocus?: string;
  specializations: ScoutSpecialization[];
  employmentMode: StartingEmploymentMode;
  startingClubName?: string;
  targetClubOrigin?: "VACANCY" | "SPECULATIVE_INQUIRY";
  startYear: number;
  playerPoolMode?: ScoutPlayerPoolMode;
}

// ============================================================================
// PHASE 3: RECRUITMENT MEETINGS, DISAGREEMENTS, TACTICAL MATRIX & RECOVERY
// ============================================================================

export type MeetingActionType =
  | "PRESENT_PLAYER"
  | "EXPLAIN_TACTICAL_SUITABILITY"
  | "DISCUSS_FINANCIAL_VALUE"
  | "DEFEND_ASSESSMENT"
  | "RECOMMEND_ALTERNATIVE"
  | "RAISE_CONCERNS"
  | "REQUEST_FURTHER_SCOUTING"
  | "PROPOSE_NEW_REGION";

export interface RecruitmentDisagreement {
  id: string;
  topic:
    | "YOUTH_VS_EXPERIENCE"
    | "WIN_NOW_VS_RESALE"
    | "TACTICAL_PROFILE_CLASH"
    | "WAGE_STRUCTURE"
    | "HIDDEN_GEM_VS_PRESTIGE";
  title: string;
  sideAStaffName: string;
  sideARole: string;
  sideAPosition: string;
  sideBStaffName: string;
  sideBRole: string;
  sideBPosition: string;
  relatedPlayerId?: string;
  relatedPlayerName?: string;
  resolved: boolean;
  resolutionSummary?: string;
  favoredSide?: "A" | "B" | "COMPROMISE";
}

export interface ScheduledRecruitmentMeeting {
  id: string;
  date: ScoutDate;
  clubName: string;
  triggerReason: string;
  agendaTitle: string;
  squadGapContext: string[];
  attendees: Array<{
    staffId: string;
    name: string;
    roleLabel: string;
    personality: IndustryPersonality;
    authority: number;
  }>;
  focusPlayerIds: string[];
  disagreements: RecruitmentDisagreement[];
  actionsTaken: Array<{
    action: MeetingActionType;
    playerName?: string;
    region?: string;
    summary: string;
    persuasionScore: number;
  }>;
  status: "SCHEDULED" | "IN_PROGRESS" | "COMPLETED";
  outcomeSummary?: string;
}

export interface TacticalCompatibilityMatrix {
  overallScore: number; // 0-100
  formationFit: number;
  playingStyleFit: number;
  pressingFit: number;
  defensiveLineFit: number;
  buildUpTransitionFit: number;
  roleDemandFit: number;
  squadDepthNeed: number;
  managerPreferenceFit: number;
  attributesAndFormFit: number;
  recommendedRoleTitle: string;
  strengthsNarrative: string[];
  concernsNarrative: string[];
  verdictSummary: string;
}

export interface RequestedStaffReport {
  id: string;
  requestedDate: ScoutDate;
  completedDate: ScoutDate;
  staffScoutId: string;
  staffScoutName: string;
  targetType: "PLAYER" | "REGION";
  targetLabel: string;
  playerId?: string;
  region?: ScoutRegionFocus;
  estimatedOvrRange: string;
  estimatedPotRange: string;
  staffVerdict: string;
  keyFindings: string[];
  confidence: number;
  comparedToUserNote?: string;
}

export interface ColleagueComparisonEntry {
  id: string;
  date: ScoutDate;
  colleagueName: string;
  colleagueRole: string;
  playerId: string;
  playerName: string;
  colleaguePosition: string;
  colleagueVerdict: string;
  userVerdict: string;
  divergenceNote: string;
  resolvedWinner?: "USER" | "COLLEAGUE" | "PENDING";
}

export interface DecisionTimeFairnessAudit {
  submittedStage: ScoutingKnowledgeStage;
  confidenceAtSubmission: number;
  visibleStrengthsAtTime: string[];
  visibleRisksAtTime: string[];
  affordabilityAtTime: string;
  processQualityScore: number; // 0-100 (independent of luck)
  realizedOutcomeScore: number; // 0-100
  fairVerdict: string;
}

export interface ScoutRecoveryArc {
  status: "NONE" | "PROBATION" | "CLOSER_SUPERVISION" | "DISMISSED_RECOVERY" | "RECOVERED";
  reason: string;
  startedDate: ScoutDate;
  targetAccuracy: number;
  targetTrust: number;
  missionsCompleted: number;
  requiredMissions: number;
  guidanceNotes: string[];
}

export interface ClubRecruitmentStrategyConfig {
  clubName: string;
  mode: "FREE_AND_LOANS" | "YOUTH_RESALE" | "WIN_NOW_PRIME" | "BALANCED_VALUE";
  maxTargetAge: number;
  maxTransferFeeM: number;
  youthQuotaPct: number;
  priorityPositions: string[];
  targetRegions: ScoutRegionFocus[];
  approvedByBoard: boolean;
  boardPushbackNote?: string;
  lastUpdatedDate?: ScoutDate;
}

export interface LongTermStrategicPlan {
  id: string;
  createdDate: ScoutDate;
  clubName: string;
  title: string;
  targetLeagueFinish: string;
  academyIntegrationPct: number;
  netSpendCapM: number;
  requestedDeptBudgetEur: number;
  recommendedStaffCapacity: number;
  boardApprovalStatus: "APPROVED" | "CONDITIONAL" | "REJECTED";
  boardCondition: string;
}

export interface TraceableScoutOutcome {
  recommendationId: string;
  playerId: string;
  playerName: string;
  position: string;
  targetClubName: string;
  verdict: FormalRecommendationVerdict;
  stageReached: "RECOMMENDED" | "SHORTLISTED" | "SIGNED" | "PROVEN_SUCCESS" | "REJECTED_OR_LOST";
  feePaidM?: number;
  currentOvr?: number;
  avgRatingAfterMove?: number;
  summary: string;
}

export interface ScoutIndustryAward {
  id: string;
  seasonLabel: string;
  title: string;
  category: "TALENT_DISCOVERY" | "TRANSFER_IMPACT" | "DEPARTMENT_LEADERSHIP" | "RECRUITMENT_DIRECTOR";
  detail: string;
  awardedDate: ScoutDate;
}
