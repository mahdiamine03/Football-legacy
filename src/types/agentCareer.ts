import { Club, CustomPlayer, PlayerAttributes, RealInjuryRecord, SeasonResult, ContractDetails } from "./index";
import type { LeagueSeasonSchedule } from "../engine/LeagueScheduleEngine";
import type { LeagueTableEntry } from "./scoutCareer";
import type { CharacterMemoryEntry, IndustryPersonality } from "./industryCharacters";

export type AgentBackground =
  | "FORMER_PLAYER"
  | "LAWYER_BUSINESS"
  | "SCOUT"
  | "UNKNOWN";

export type AgentGender = "Male" | "Female" | "Non-Binary";

export type AgentExperienceLevel =
  | "BEGINNER"
  | "JUNIOR_AGENT"
  | "EXPERIENCED_AGENT"
  | "ESTABLISHED_AGENT"
  | "ELITE_AGENT";

export type AgentStartingSituation =
  | "INDEPENDENT_AGENT"
  | "SMALL_AGENCY_EMPLOYEE"
  | "AGENCY_FOUNDER"
  | "ESTABLISHED_AGENT"
  | "AGENCY_DIRECTOR";

export type AgentPrimarySpecialization =
  | "YOUNG_PROSPECTS"
  | "LOWER_LEAGUE"
  | "DOMESTIC_TRANSFERS"
  | "INTERNATIONAL_TRANSFERS"
  | "ELITE_PLAYERS"
  | "GOALKEEPERS"
  | "DEFENDERS"
  | "MIDFIELDERS"
  | "ATTACKERS";

export type StaffDelegationTask =
  | "IDLE"
  | "MANAGE_CLIENT"
  | "FIND_CLIENTS"
  | "MONITOR_TRANSFERS"
  | "HANDLE_RENEWALS"
  | "CONTACT_CLUBS";

export interface RepresentationAgreement {
  id: string;
  playerId: string;
  databasePlayerId?: string;
  playerName: string;
  agencyName: string;
  signedDate: string;
  signedYear: number;
  durationYears: number;
  expiryYear: number;
  renewalDate: string;
  exclusive: boolean;
  commissionPercent: number; // e.g., 5 - 12%
  servicesOffered: string[]; // e.g., Contract Negotiation, Transfer Representation, Legal Review, Commercial Deals, Career Advisory
  responsibilities: string[];
  terminationCondition: string;
  status: "ACTIVE" | "EXPIRING_SOON" | "TERMINATED" | "EXPIRED";
}

export interface PendingRepresentationApproach {
  id: string;
  prospectId: string;
  playerName: string;
  playerAge: number;
  playerPosition: string;
  playerClub: string;
  playerOvr: number;
  playerMarketValue: number;
  submittedDate: string;
  daysRemaining: number;
  proposedDurationYears: number;
  proposedExclusive: boolean;
  proposedCommissionPercent: number;
  proposedServices: string[];
  terminationCondition: string;
  promise: string;
  signingBonus: number;
  acceptanceProbability: number;
  status: "PENDING" | "ACCEPTED" | "COUNTER_OFFER" | "REJECTED";
  decisionNotes?: string;
  counterTerms?: {
    commissionPercent: number;
    durationYears: number;
    signingBonus: number;
    note: string;
  };
}

export interface EmployerAgencyContract {
  agencyName: string;
  directorName: string;
  directorTitle: string;
  colleagues: { name: string; role: string }[];
  monthlySalary: number; // € per month
  commissionSharePercent: number; // e.g., 25% of deals the player closes
  assignedClientIds: string[];
  directorMandate: string;
  performanceTarget: string;
  joinedDate: string;
  status: "EMPLOYED" | "RESIGNED";
}

export interface AgentEthicsProfile {
  ethicsRating: number; // 0-100
  confidentialityScore: number; // 0-100
  transparencyScore: number; // 0-100
  conflictOfInterestWarnings: number;
  unethicalIncidents: { date: string; summary: string; repPenalty: number }[];
  standingLabel: "Exemplary" | "Professional" | "Pragmatic" | "Questionable" | "Under Investigation";
}

export interface AgentFinancialLedgerEntry {
  id: string;
  date: string;
  category:
    | "SALARY"
    | "TRANSFER_COMMISSION"
    | "WAGE_COMMISSION"
    | "ENDORSEMENT"
    | "OPERATING_EXPENSE"
    | "STAFF_PAYROLL"
    | "OFFICE_LEASE"
    | "SIGNING_BONUS"
    | "AGENCY_SETUP"
    | "SCOUTING";
  label: string;
  amount: number; // positive = income, negative = expense
}

export type AgentNegotiationStyle =
  | "Relentless"
  | "Balanced"
  | "PlayerFirst"
  | "MoneyFirst"
  | "Tactful";

export type AgentPersonality =
  | "Aggressive"
  | "Diplomatic"
  | "Charismatic"
  | "Analytical"
  | "Loyal"
  | "Pragmatic";

export type AgencyTier =
  | "LOCAL"
  | "NATIONAL"
  | "CONTINENTAL"
  | "GLOBAL_ELITE";

export type ClientDevelopmentPlan =
  | "BALANCED"
  | "PHYSICAL"
  | "TECHNICAL"
  | "TACTICAL"
  | "FIRST_TEAM_PRIORITY"
  | "LONGEVITY";

export type ClientRelationshipStatus =
  | "Lifelong"
  | "Loyal"
  | "Content"
  | "Questioning"
  | "Dissatisfied"
  | "Demanding Move";

export interface AgencyDepartmentUpgrades {
  office: number; // 1 to 5
  scouting: number; // 1 to 5
  legal: number; // 1 to 5
  marketing: number; // 1 to 5
  analytics: number; // 1 to 5
  recruitment: number; // 1 to 5
}

export interface AgencyReputationBreakdown {
  overall: number; // 0 to 100
  negotiation: number; // 0 to 100 (wage extraction, release clauses, mega-deals)
  playerDevelopment: number; // 0 to 100 (nurturing youth to peak OVR)
  youthScouting: number; // 0 to 100 (wonderkid discovery & accuracy)
  elitePlayer?: number; // 0 to 100
  elitePlayers?: number; // 0 to 100 (managing 85+ OVR superstars)
  clubRelationship?: number; // 0 to 100
  clubRelationships?: number; // 0 to 100 (trust with Sporting Directors & Managers)
  commercial: number; // 0 to 100 (endorsements, brand deals, image rights)
  international: number; // 0 to 100 (cross-border transfers & global reach)
}

export type AgencySpecializationType =
  | "Wonderkids"
  | "Superstars"
  | "Veterans"
  | "Free Agents"
  | "Lower-League Players"
  | "African Football"
  | "South American Football"
  | "European Transfers"
  | "Goalkeepers"
  | "Defenders"
  | "Attackers"
  | "Contract Negotiation"
  | "Commercial Deals"
  | "WONDERKID_FACTORY"
  | "SUPER_CLUB_POWER_BROKER"
  | "SUPERSTAR_BROKERS"
  | "VETERAN_REVITALIZERS"
  | "SOUTH_AMERICAN_PIPELINE"
  | "AFRICAN_PIPELINE"
  | "COMMERCIAL_MOGUL"
  | "COMMERCIAL_TITANS"
  | "PREMIER_LEAGUE_SPECIALIST"
  | "FREE_AGENT_KING"
  | "LOWER_LEAGUE_GRINDERS"
  | "ATTACKING_PRODIGIES";

export interface AgencySpecializationProgress {
  type: AgencySpecializationType;
  score: number; // 0-100
  unlocked: boolean;
  perkDescription: string;
}

export type StaffRole =
  | "Licensed Agent"
  | "Recruitment Specialist"
  | "Lawyer"
  | "Contract Specialist"
  | "Financial Manager"
  | "Administrative Staff"
  | "Scout"
  | "Chief Scout"
  | "Youth Specialist"
  | "Negotiator"
  | "Lead Negotiator"
  | "Legal Counsel"
  | "Accountant"
  | "PR Specialist"
  | "PR Manager"
  | "Player Care Rep"
  | "Player-Care Representative"
  | "Data Analyst"
  | "Performance Analyst"
  | "Sports Psychologist"
  | "Regional Director";

export type StaffPersonality =
  | "Loyal"
  | "Ambitious"
  | "Meticulous"
  | "Aggressive"
  | "Maverick";

export interface AgencyStaffMember {
  id: string;
  name: string;
  age?: number;
  nationality?: string;
  role: StaffRole | string;
  experience: number; // 1-100
  specialization?: string; // e.g. "South American Prodigies", "Premier League Legal", "Superstar Logistics"
  specialPerk?: string;
  monthlySalary: number; // in Euros €
  hiringCost?: number;
  reputation?: number; // 1-100
  accuracy?: number; // 1-100
  personality?: StaffPersonality;
  assignedRegion?: ScoutRegion;
  assignedClientIds?: string[];
  delegatedTask?: StaffDelegationTask;
  delegatedClientId?: string;
  delegatedNotes?: string;
  lastTaskSummary?: string;
  hireYear?: number;
  hiredYear?: number;
  morale: number; // 0-100
  contractYearsLeft: number;
  blundersCount?: number;
  achievementsCount?: number;
  // Phase 4: Departmental leadership, abilities, reliability, ambition & authority limits
  department?: AgencyDepartmentKey;
  authorityLimit?: "ADVISORY_ONLY" | "STANDARD_DELEGATION" | "SENIOR_AUTONOMY";
  reliability?: number; // 1-100
  ambition?: number; // 1-100
  negotiationSkill?: number; // 1-100
  scoutingSkill?: number; // 1-100
  clientCareSkill?: number; // 1-100
  industryPersonality?: IndustryPersonality;
  performanceScore?: number; // 0-100
  monthsAtAgency?: number;
}

export type RegionalOfficeLocation =
  | "Europe"
  | "South America"
  | "Africa"
  | "North America"
  | "Asia"
  | "Middle East"
  | "Oceania"
  | "EUROPE"
  | "SOUTH_AMERICA"
  | "AFRICA"
  | "NORTH_AMERICA"
  | "ASIA";

export interface RegionalOffice {
  id: string;
  region: RegionalOfficeLocation | string;
  cityName?: string;
  city?: string;
  country?: string;
  tier: number; // 1 (Local Desk), 2 (Regional Branch), 3 (Continental Hub)
  isOpen: boolean;
  establishedYear?: number;
  localReputation?: number;
  monthlyCost?: number; // in Euros €
  monthlyLeaseCost?: number;
  setupCost?: number;
  directorStaffId?: string;
  staffAssignedCount?: number;
  staffCount?: number;
  scoutingBonus?: number; // %
  scoutingReachBonus?: number;
  scoutingDiscoveryBonus?: number;
  clubRelationBonus?: number; // %
  clubRelationshipBonus?: number;
  localSpecialty?: string;
  specialLocalPerk?: string;
  wonderkidsDiscovered?: number;
  localTransfersBrokered?: number;
  // Phase 4: Progressive international expansion (gradual penetration + local representative)
  marketPenetrationPct?: number; // 0-100 (starts low, grows via representative & activity)
  localRepAssigned?: boolean;
  localRepName?: string;
  localRepMonthlySalary?: number;
  clubsConnectedCount?: number;
}

export interface AgencyFinancialStatement {
  monthlyIncome?: {
    clientWagesCommission?: number;
    wageCommissions?: number;
    commercialDealsCommission?: number;
    endorsementCuts?: number;
    transferFeeCommission?: number;
    transferCommissions?: number;
    consultationFees?: number;
    total: number;
  };
  monthlyExpenses?: {
    staffSalaries?: number;
    regionalOfficeRent?: number;
    officeLeases?: number;
    travelAndHospitality?: number;
    scoutingOperations?: number;
    legalAndRetainers?: number;
    legalRetainers?: number;
    marketingAndPR?: number;
    playerCareServices?: number;
    total: number;
  };
  netMonthlyProfit?: number;
  agencyValuation: number; // in Millions €
  currentCashBalance?: number;
  highestPayingClient?: { name: string; monthlyPayout: number };
  totalCareerEarnings?: number;
  totalTransferCommissions?: number;
  totalAnnualRevenue?: number;
  totalAnnualExpenses?: number;
  transferCommissions?: number;
  wageCommissions?: number;
  commercialEndorsementCuts?: number;
  staffSalaries?: number;
  scoutingOperations?: number;
  officeLeases?: number;
  netProfit?: number;
}

export type NetworkContactCategory =
  | "CLUB_DIRECTOR"
  | "MANAGER"
  | "SCOUT"
  | "PLAYER"
  | "OTHER_AGENT"
  | "JOURNALIST"
  | "SPONSOR";

export interface AgentNetworkContact {
  id: string;
  name: string;
  role?: string;
  roleTitle?: string;
  organization?: string;
  tier?: number | string;
  category?: NetworkContactCategory;
  relationship?: number; // 0-100
  relationshipScore?: number;
  relationshipLevel?: number;
  influence?: number; // 1-5
  influenceScore?: number;
  perkDescription?: string;
  favoredPlayerProfile?: string;
  knownPreferences?: string | string[];
  favorsOwed?: number;
  dealsDoneTogether?: number;
  dealsCompletedTogether?: number;
  lastContactDate?: string;
  lastInteractionDate?: string;
}

export interface PoachingAlert {
  id: string;
  clientId: string;
  clientName: string;
  clientOvr?: number;
  clientClub?: string;
  rivalAgentId?: string;
  rivalAgentName: string;
  rivalAgencyName: string;
  severity?: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  pitchSummary?: string;
  triggerReason?: string;
  poachRisk?: number;
  warningSign?: string;
  timeRemainingWeeks?: number;
  availableActions?: (string | any)[];
  clientInterest?: number; // 0-100
  dateReported?: string;
  resolved?: boolean;
  resolutionOutcome?: string;
}

export interface AgencyAchievement {
  id: string;
  name?: string;
  title?: string;
  desc?: string;
  description?: string;
  tier?: number | string;
  rewardText?: string;
  category: "CLIENTS" | "TRANSFERS" | "FINANCES" | "AWARDS" | "LONGEVITY" | "OPERATIONS" | "COMMERCIAL" | "DEVELOPMENT" | "TROPHIES" | "LOYALTY";
  target?: number;
  progress?: number;
  unlockedYear?: number;
  isUnlocked: boolean;
  rewardReputation?: number;
  rewardReputationBonus?: number;
  icon?: string;
  iconName?: string;
}

export interface AgencyAllTimeRecord {
  id: string;
  title?: string;
  recordTitle?: string;
  category?: string;
  holderName: string;
  detail?: string;
  contextDetails?: string;
  valueNumeric?: number;
  value?: number | string;
  unit?: string;
  yearAchieved: number;
}

export interface FormerClientRecord {
  id: string;
  clientId?: string;
  name: string;
  nationality: string;
  position: string;
  yearsWithAgency?: number;
  peakOvr: number;
  careerGoals?: number;
  careerAppearances?: number;
  trophiesWon?: number;
  departureReason?: "RETIRED" | "POACHED_BY_RIVAL" | "POACHED" | "RELEASED" | "TRANSFERRED_AWAY" | "CONTRACT_EXPIRED";
  departureYear?: number;
  totalCommissionsGenerated: number;
  currentOccupation?: string;
  relationshipWithAgent?: string;
  notableStory?: string;
  signedYear?: number;
  reason?: "RETIRED" | "POACHED" | "RELEASED" | "TRANSFERRED_AWAY" | "CONTRACT_EXPIRED";
  trophiesWithAgency?: number;
  currentRole?: string;
  notes?: string;
}

export type AgencySuccessionOutcome =
  | "PASS_TO_PROTEGE"
  | "SELL_AGENCY"
  | "MERGE_RIVAL"
  | "FAMILY_SUCCESSOR"
  | "FULL_RETIREMENT";

export interface AgencySuccessionPlan {
  successorName: string;
  successorBackground?: string;
  relationship?: string;
  preparednessScore?: number;
  targetYear?: number;
  specializationBonus?: string;
  outcomeType?: AgencySuccessionOutcome;
  saleValuationEarned?: number;
  legacyRankTitle?: string;
  yearRetired?: number;
}

export interface AgentProfileState {
  id: string;
  name: string;
  nationality: string;
  age: number;
  dateOfBirth?: string;
  gender?: AgentGender;
  languages?: string[];
  preferredMarkets?: string[];
  preferredPlayerSpecialities?: string[];
  experienceLevel?: AgentExperienceLevel;
  startingSituation?: AgentStartingSituation;
  primarySpecialization?: AgentPrimarySpecialization;
  agencyTagline?: string;
  agencyUnlocked?: boolean;
  agencyEstablishedDate?: string;
  employerAgency?: EmployerAgencyContract | null;
  ethics?: AgentEthicsProfile;
  monthlyPersonalExpenses?: number; // Personal business expenses for independent agents
  avatar?: any;
  background: AgentBackground;
  reputation: number; // 0 to 100
  reputationBreakdown?: AgencyReputationBreakdown;
  reputationStars: number; // 1 to 5
  personality: AgentPersonality;
  negotiationStyle: AgentNegotiationStyle;
  networkLevel: number; // 1 to 10
  funds: number; // in Euros €
  agencyName: string;
  foundedYear?: number;
  founder?: string;
  globalRanking?: number;
  agencyValuation?: number; // in Millions €
  agencyTier: AgencyTier;
  licenseTier?: AgencyTier;
  tier?: AgencyTier;
  isInsolvent?: boolean;
  overdraftAlertActive?: boolean;
  clubRelationships: Record<string, number>; // Club name -> -100 to 100
  mediaTitle: string; // The Wonderkid Hunter, etc.
  industryArchetype?: string; // "The Agent Who Gets Players Paid", "The Wonderkid Developer", etc.
  upgrades: AgencyDepartmentUpgrades;
  departmentUpgrades?: AgencyDepartmentUpgrades;
  identityTitle: string; // e.g. "The Wonderkid Finder", "The Super Agent"
  activeStaffCount?: number;
  activeOfficesCount?: number;
  totalFormerClientsCount?: number;
  specializations?: AgencySpecializationType[];
  specializationProgress?: Record<AgencySpecializationType, number>;
  careerStats: {
    totalCommissionsEarned: number;
    totalTransferValueNegotiated: number;
    totalWagesNegotiated: number;
    totalTrophiesWon: number;
    ballonDorsWon: number;
    goldenBoysWon: number;
    playersDiscovered: number;
    transfersCompleted: number;
    biggestDeal: {
      playerName: string;
      fromClub: string;
      toClub: string;
      fee: number;
      year: number;
    } | null;
  };
}

export interface ClientEndorsement {
  id: string;
  brand: string;
  category: "Boots" | "Apparel" | "Luxury" | "Beverage" | "Tech";
  annualValue: number; // in thousands €/year
  agencyCutPercent: number;
  yearsLeft: number;
}

export interface PlayerPersonalityTraits {
  ambition: number; // 0-100
  loyalty: number; // 0-100
  moneyMotivation: number; // 0-100
  patience: number; // 0-100
  riskTaking: number; // 0-100
  professionalism: number; // 0-100
  ego: number; // 0-100
  familyImportance: number; // 0-100
  pressureHandling: number; // 0-100
  mediaPersonality: "Quiet" | "Outspoken" | "Charismatic" | "Controversial" | "Professional";
}

export type PlayerEmotionalState =
  | "Happy"
  | "Satisfied"
  | "Frustrated"
  | "Unhappy"
  | "Angry"
  | "Career Concerned"
  | "Ecstatic"
  | "Motivated"
  | "Determined"
  | "Focused"
  | "Relieved"
  | "Content"
  | "Concerned"
  | "Anxious";

export type AgentTrustStage =
  | "New Relationship"
  | "Developing Trust"
  | "Trusted Advisor"
  | "Close Partner"
  | "Career Architect";

export interface PlayerCareerGoalItem {
  id: string;
  text: string;
  category: "SHORT_TERM" | "LONG_TERM" | "LEGACY";
  status: "IN_PROGRESS" | "COMPLETED" | "FAILED";
}

export interface PlayerTrustLogItem {
  id: string;
  date: string;
  change: number; // e.g. +15 or -10
  reason: string;
  newTrust: number;
}

export interface AgentPlayerPromise {
  id: string;
  description: string;
  type: string;
  targetYear: number;
  status: "PENDING" | "KEPT" | "BROKEN";
  createdYear: number;
}

export interface PlayerConflictItem {
  id: string;
  type:
    | "BENCH_WARMER"
    | "TRANSFER_BLOCKED"
    | "MANAGER_DISPUTE"
    | "CONTRACT_COLLAPSED"
    | "WAGE_DISPUTE"
    | "FAN_CRITICISM";
  title: string;
  description: string;
  severity: "MINOR" | "MODERATE" | "CRITICAL";
  agentActionTaken?: string;
  resolvedDate?: string;
}

export interface PlayerLoyaltyStoryChapter {
  year: number;
  age: number;
  title: string;
  storyText: string;
  icon?: string;
}

export interface ClientTimelineEvent {
  id: string;
  year: number;
  age: number;
  title: string;
  description: string;
  category: "DEBUT" | "FIRST_GOAL" | "AGENT_SIGNED" | "TRANSFER" | "CONTRACT" | "AWARD" | "TROPHY" | "INJURY" | "RETIREMENT" | "LEGACY";
  club: string;
  icon?: string;
}

export interface AgentImpactTracking {
  beforeAgent: {
    appearances: number;
    goals: number;
    assists: number;
    trophies: number;
    awards: number;
    startWage: number;
    startMarketVal: number;
    summary: string;
  };
  duringAgent: {
    appearances: number;
    goals: number;
    assists: number;
    trophies: number;
    awards: number;
    totalTransfersFee: number;
    wageGrowthPercent: number;
    majorDecisionsHandled: number;
    agentCommissionEarned: number;
  };
  keyMilestones: {
    year: number;
    milestone: string;
    impactText: string;
  }[];
}

export interface AgentClient {
  id: string;
  name: string;
  nationality: string;
  birthYear: number;
  age: number;
  height: number;
  weight: number;
  position: string;
  preferredFoot: "Left" | "Right" | "Both";
  club: Club;
  contract: ContractDetails;
  salary: number; // in thousands €/week
  marketValue: number; // in millions €
  attributes: PlayerAttributes;
  ovr: number;
  potential: number;
  peakAge: number;
  retireAge: number;
  personality:
    | "Professional"
    | "Maverick"
    | "Leader"
    | "Ambitious"
    | "Loyalist"
    | "Showboat"
    | "Temperamental"
    | "Enigma";
  personalityTraits: PlayerPersonalityTraits;
  emotionalState: PlayerEmotionalState;
  trustStage: AgentTrustStage;
  playingStyle: string;
  archetype?: string;
  careerGoals: string[];
  careerGoalsList?: PlayerCareerGoalItem[];
  trustWithAgent: number; // 0-100
  trustHistory?: PlayerTrustLogItem[];
  happiness: number; // 0-100
  relationshipStatus: ClientRelationshipStatus;
  promises: { id: string; type: string; targetYear: number; status: "PENDING" | "KEPT" | "BROKEN" }[];
  agentPromisesList?: AgentPlayerPromise[];
  activeConflict?: PlayerConflictItem | null;
  loyaltyStory?: PlayerLoyaltyStoryChapter[];
  relationshipDurationYears?: number;
  form: "hot" | "good" | "neutral" | "poor";
  seasons: SeasonResult[];
  transferHistory: {
    year: number;
    fromClub: string;
    toClub: string;
    fee: number;
    wage: number;
  }[];
  injuryHistory: RealInjuryRecord[];
  trophyCabinet: { trophy: string; year: number; club: string }[];
  awardsWon: { award: string; year: number }[];
  endorsements: ClientEndorsement[];
  developmentPlan: ClientDevelopmentPlan;
  isRealPlayer: boolean;
  discoveredYear: number;
  signedWithAgentYear: number;
  agentCommissionCut: number; // e.g. 10%
  avatar?: any;
  shirtNumber?: string;
  status: "ACTIVE" | "RETIRED" | "RELEASED" | "POACHED";
  transferListed?: boolean;
  loanListed?: boolean;
  demandedWageIncrease?: boolean;
  lastSeasonGrowthDelta?: number;
  growthHistory?: { year: number; ovrDelta: number; summary: string }[];
  clientStory?: string;
  currentProblem?: string;
  currentGoal?: string;
  careerRisks?: string[];
  careerOpportunities?: string[];
  recentPerformances?: { date: string; match: string; rating: number; goals: number; assists: number }[];
  timelineEvents?: ClientTimelineEvent[];
  agentImpact?: AgentImpactTracking;
  recordsBook?: any[];
  recordsBroken?: string[];
  goatScore?: number;
  archetypeEvolution?: { year: number; oldArchetype: string; newArchetype: string; reason: string }[];
  postRetirement?: { pathName: string; narrativeText: string; badgeStyle: string; legacyRank?: number };
  hiddenDevArchetype?: "STEADY" | "LATE_BLOOMER" | "EARLY_PEAKER" | "INJURY_PRONE" | "VOLATILE_HYPE";
  hiddenBustRisk?: "LOW" | "MODERATE" | "HIGH" | "VOLATILE";
  entourageProfile?: string;
  databasePlayerId?: string;
  representationAgreement?: RepresentationAgreement;
  assignedByEmployer?: boolean;
  // === Phase 3: Dynamic Client Loyalty & Retention ===
  loyaltyScore?: number; // 0-100
  satisfactionScore?: number; // 0-100
  professionalConfidence?: number; // 0-100
  careerAmbitionScore?: number; // 0-100
  financialExpectationScore?: number; // 0-100
  communicationQuality?: number; // 0-100
  lastContactDay?: number;
  clientExpectationFocus?: ClientExpectationFocus;
  loyaltyDrivers?: string[];
  clientMemoryLog?: CharacterMemoryEntry[];
}

export type ScoutRegion =
  | "EUROPE"
  | "SOUTH_AMERICA"
  | "NORTH_AMERICA"
  | "AFRICA"
  | "ASIA"
  | "OCEANIA";

export type ScoutType =
  | "Local Scout"
  | "Youth Scout"
  | "Data Scout"
  | "Former Player Scout"
  | "Network Scout";

export type ScoutFocus =
  | "YOUTH_WONDERKIDS"
  | "EXPIRING_CONTRACTS"
  | "FREE_AGENTS"
  | "UNDERVALUED_GEMS"
  | "DATA_ANALYTICS"
  | "AMATEUR_GEMS";

export interface ScoutingRegionProfile {
  region: ScoutRegion;
  name: string;
  footballCulture: string;
  talentProductionRate: string; // High, Very High, Medium, Rare
  averageProfiles: string;
  competitionLevel: string;
  scoutingDifficulty: "Easy" | "Moderate" | "Hard" | "Challenging";
  icon: string;
}

export type RarityTier = "Professional" | "High Level" | "Elite" | "Generational";

export interface PlayerBackgroundStory {
  title: string;
  description: string;
  traitBonus?: string;
}

export interface AgentScout {
  id: string;
  name: string;
  nationality: string;
  type: ScoutType;
  region: ScoutRegion;
  specialty: ScoutFocus;
  experience: number; // 1-10
  accuracy: number; // 1-10
  network: number; // 1-10
  regionalKnowledge: number; // 1-10
  positionKnowledge: number; // 1-10
  talentEvaluation: number; // 1-10
  annualSalary: number; // in thousands €
  currentAssignment?: {
    region: ScoutRegion;
    focus: ScoutFocus;
    targetAgeMin: number;
    targetAgeMax: number;
    targetPosition: string;
    progress: number; // 0-100%
    durationDays: number;
    daysRemaining: number;
  };
}

export interface ScoutingHistoryLogItem {
  id: string;
  playerName: string;
  discoveredYear: number;
  discoveredAge: number;
  region: ScoutRegion;
  scoutedRating: string; // e.g. "72-88 Potential"
  actualPeakOvr: number;
  outcome: "GENERATIONAL_SUCCESS" | "ELITE_SIGNING" | "MODEST_PROFIT" | "FAILED_PREDICTION" | "LOST_TO_RIVAL";
  agentDecision: string;
}

export interface ScoutedProspect {
  id: string;
  name: string;
  nationality: string;
  birthYear: number;
  age: number;
  height: number;
  weight: number;
  position: string;
  preferredFoot: "Left" | "Right" | "Both";
  club: Club;
  contract: ContractDetails;
  salary: number;
  marketValue: number;
  attributes: PlayerAttributes;
  actualOvr: number;
  actualPotential: number;
  rarityTier: RarityTier;
  estimatedOvr: number; // Revealed accuracy depends on scout
  estimatedPotentialMin: number;
  estimatedPotentialMax: number;
  reportLevel: 1 | 2 | 3; // 1 = Initial, 2 = Detailed, 3 = Master Dossier
  scoutConfidence: number; // 0-100%
  personality: string;
  playingStyle: string;
  backgroundStory: PlayerBackgroundStory;
  currentAgentName: string | null; // null if unrepresented
  rivalAgentInterested?: string | null;
  scoutedBy: string;
  discoveredDate: string;
  isWonderkid?: boolean;
  isRealPlayer?: boolean;
  willingnessToSign: number; // 0-100
  requiredTier?: AgencyTier;
  minimumReputation?: number;
  scoutStatus?: "RECOMMENDED" | "WATCHING" | "CONTACTED" | "NEGOTIATING" | "REJECTED" | "SIGNED";
  careerProjection?: string;
  riskLevel?: "LOW" | "MEDIUM" | "HIGH";
  strengths?: string[];
  weaknesses?: string[];
  regionKey?: "EUROPE" | "SOUTH_AMERICA" | "AFRICA" | "ASIA" | "NORTH_AMERICA" | "EASTERN_EUROPE";
  leagueTier?: "TOP_5" | "TIER_2" | "LOWER_DIV" | "ACADEMY";
  hiddenBustRisk?: "LOW" | "MODERATE" | "HIGH" | "VOLATILE";
  hiddenDevArchetype?: "STEADY" | "LATE_BLOOMER" | "EARLY_PEAKER" | "INJURY_PRONE" | "VOLATILE_HYPE";
  entourageProfile?: string;
  scoutingPending?: {
    targetLevel: 2 | 3;
    daysRemaining: number;
    scoutName: string;
    costPaid: number;
  } | null;
  rivalBidPressure?: {
    rivalAgentName: string;
    rivalAgencyName: string;
    offerStrength: number;
    daysLeft: number;
  } | null;
  scoutErrorOffset?: number;
}

export type ClubNegotiationPersonality =
  | "Elite Buyer"
  | "Wonderkid Club"
  | "Smart Market Club"
  | "Loyal Club"
  | "Financial Club"
  | "Big Spender"
  | "Wage Structure Protector"
  | "Bonus Heavy"
  | "Anti-Release Clause"
  | "Long Contract Focus"
  | "Youth Gambler";

export type AgentClubRelationshipLevel =
  | "Unfriendly"
  | "Unknown"
  | "Known"
  | "Trusted"
  | "Preferred"
  | "Partner";

export type TransferRumorStage =
  | "Rumor Sparks"
  | "Club Interest"
  | "Agent Contact"
  | "Formal Bid"
  | "Medical & Terms"
  | "Completed"
  | "Collapsed";

export type TransferWindowStatus =
  | "OPEN_SUMMER"
  | "OPEN_WINTER"
  | "DEADLINE_DAY"
  | "CLOSED";

export type TransferWindowPhase =
  | "PRE_WINDOW"
  | "OPENING"
  | "MID_WINDOW"
  | "DEADLINE_WEEK"
  | "DEADLINE_DAY"
  | "POST_WINDOW";

export type InboxMessagePriority = "URGENT" | "IMPORTANT" | "NORMAL" | "INFORMATION";

export interface AgentInboxMessage {
  id: string;
  sender: string;
  subject: string;
  body: string;
  priority: InboxMessagePriority;
  date: string;
  isRead: boolean;
  relatedClientId?: string;
  category: "CLIENT" | "CLUB" | "TRANSFER" | "SCOUTING" | "MEDIA" | "STAFF" | "FINANCE" | "OTHER";
  actionable?: boolean;
  actionId?: string;
}

export type TransferNegotiationStatus =
  | "INITIAL_APPROACH"
  | "FEE_NEGOTIATION"
  | "CONTRACT_NEGOTIATION"
  | "WAITING_FOR_PLAYER"
  | "WAITING_FOR_CLUB"
  | "COMPLETED"
  | "COLLAPSED";

export interface ActiveTransferNegotiation {
  id: string;
  clientId: string;
  clientName: string;
  buyingClub: string;
  sellingClub: string;
  status: TransferNegotiationStatus;
  proposedFee: number;
  proposedSalary: number;
  proposedRole: string;
  proposedYears: number;
  timeRemainingDays: number;
  deadlineWarning?: boolean;
  competingOffers?: string[];
  careerUpside?: string;
  developmentRisk?: string;
  financialUpside?: string;
  playerPreference?: string;
}

export interface WorldTransferEvent {
  id: string;
  playerName: string;
  fromClub: string;
  toClub: string;
  fee: number;
  date: string;
  impactsPositions?: string[];
}

export interface TransferRumorItem {
  id: string;
  playerName: string;
  fromClub: string;
  toClub: string;
  rumorStage: TransferRumorStage;
  estimatedFee: number;
  mediaSource: string;
  reliability: "Tier 1 Verified" | "Continental Insider" | "Social Media Speculation";
  urgency: "High" | "Medium" | "Low";
  agentFuelled?: boolean;
}

export interface CareerImpactAnalysisData {
  moneyRating: number; // 0-100
  developmentRating: number; // 0-100
  playingTimeRating: number; // 0-100
  championsLeague: boolean;
  growthVelocityMultiplier: number; // e.g. 1.25x
  riskLevel: "Low" | "Moderate" | "High";
  shortTermFinancials: string;
  longTermDevelopment: string;
  verdictText: string;
}

export interface TransferOfferItem {
  id: string;
  clientId: string;
  clientName: string;
  fromClub: string;
  toClub: Club;
  transferFee: number; // in Euros
  proposedWage: number; // per week
  contractYears: number;
  squadRole: "Crucial Starter" | "Key Player" | "Rotation" | "Prospect" | "Backup";
  signingBonus: number;
  releaseClause: number | null;
  isLoan?: boolean;
  loanDurationMonths?: number;
  wageSplitPercent?: number; // e.g. 70 means loan club pays 70%
  buyOptionFee?: number | null;
  recallClause?: boolean;
  careerImpact: CareerImpactAnalysisData;
  offerExpiresDays: number;
}

export interface FreeAgentClientRecord {
  id: string;
  playerName: string;
  age: number;
  position: string;
  ovr: number;
  potential: number;
  daysWithoutClub: number;
  fitnessLevel: number; // 0-100%
  demandedWage: number;
  lastClub: string;
  trialOffersCount: number;
  marketReputation: number;
}

export interface HistoricalTransferLogRecord {
  id: string;
  playerName: string;
  fromClub: string;
  toClub: string;
  fee: number; // in Euros
  weeklyWage: number;
  agentCommission: number;
  year: number;
  season: string;
  isLoan: boolean;
  transferRating: "Masterstroke" | "Bargain" | "Solid Deal" | "Overpaid" | "Flop";
  storyNarrative: string;
}

export interface ClubSportingDirectorProfile {
  name: string;
  style: "Data-Driven" | "Galactico Dealmaker" | "Youth Architect" | "Hard Bargainer" | "Relationship Builder";
  patience: number; // 1-100
}

export interface ClubAcademyProfile {
  name: string;
  directorName: string;
  rating: number; // 1-100
  specialty: string;
  loanOpenness: number; // 1-100 (likelihood to accept developmental youth loans)
  notableGraduates: string[];
  pathwayFee: number; // in Euros € to establish an official Academy Pathway Agreement
}

export interface AgentClubProfile {
  id: string;
  clubName: string;
  league: string;
  country?: string;
  region?: "EUROPE" | "SOUTH_AMERICA" | "REST_OF_WORLD";
  stadium?: string;
  reputation: number; // 1-100
  tier: number; // 1, 2, 3
  relationship: number; // -100 to +100
  relationshipLevel?: AgentClubRelationshipLevel;
  interestInAgency: number; // 0-100
  dealsWithAgency: number;
  totalSpentWithAgency: number; // in millions €
  preferredProfile: string;
  financialSituation: "Wealthy" | "Balanced" | "Financial Restraint";
  transferBudget: number; // in millions €
  wageBudget: number; // in thousands €/wk
  squadNeeds: string[]; // e.g. ["ST", "CB"]
  tacticalNeed: string;
  negotiationPersonality?: ClubNegotiationPersonality;
  managerPreferences?: string;
  leagueObjectives?: string;
  sportingDirector?: ClubSportingDirectorProfile;
  academy?: ClubAcademyProfile;
  youthPathwayActive?: boolean;
}

export interface AgentMatchFixture {
  id: string;
  date: string;
  day: number;
  month: number;
  year: number;
  homeClubName: string;
  awayClubName: string;
  venue?: string;
  homeStrength?: number;
  awayStrength?: number;
  isClientHome?: boolean;
  competition: string;
  matchday?: number;
  divisionLevel?: number;
  scheduleFixtureId?: string;
  featuredClientId?: string;
  featuredClientName?: string;
  featuredClientPosition?: string;
  featuredProspectId?: string;
  featuredProspectName?: string;
  importance: "CRITICAL" | "HIGH" | "NORMAL";
  attended?: boolean;
  matchResult?: {
    homeScore: number;
    awayScore: number;
    homeXG?: number;
    awayXG?: number;
    clientRating?: number;
    clientGoals?: number;
    clientAssists?: number;
    clientKeyStatLabel?: string;
    clientKeyStatValue?: number;
    cleanSheet?: boolean;
    summaryText: string;
    execMeetingOutcome?: string;
    clubRelationshipDelta?: number;
    scoutInterestTriggered?: boolean;
    shots?: number;
    shotsOnTarget?: number;
    passAccuracy?: number;
    keyPasses?: number;
    dribbles?: number;
    tackles?: number;
    interceptions?: number;
    saves?: number;
    clientXG?: number;
    clientXA?: number;
    managerStyle?: string;
    homeFormation?: string;
    awayFormation?: string;
    homePossession?: number;
    awayPossession?: number;
    homeShots?: number;
    awayShots?: number;
    homeShotsOnTarget?: number;
    awayShotsOnTarget?: number;
    homePassAccuracy?: number;
    awayPassAccuracy?: number;
    homeTackles?: number;
    awayTackles?: number;
    manOfTheMatchName?: string;
  };
}

export interface AgentCalendarEvent {
  id: string;
  date: string; // e.g. "15 July 2026"
  day: number;
  month: number;
  year: number;
  title: string;
  type: "CONTRACT_EXPIRY" | "BIRTHDAY" | "TRANSFER_WINDOW" | "SCOUT_REPORT" | "NEGOTIATION" | "MATCH" | "AWARDS";
  description: string;
  importance: "CRITICAL" | "HIGH" | "NORMAL";
  clientId?: string;
}

export type AgentActionType =
  | "SCOUT_PLAYERS"
  | "MEET_CLIENT"
  | "CONTACT_CLUB"
  | "NEGOTIATE_CONTRACT"
  | "ATTEND_MATCH"
  | "BUILD_RELATIONSHIP"
  | "MANAGE_AGENCY"
  | "MEDIA_LEAK"
  | "REST";

export interface RivalAgentState {
  id: string;
  name: string;
  agencyName: string;
  avatarIcon: string;
  reputationStars: number;
  clientCount: number;
  totalClientValue: number;
  specialization: string;
  aggression: number; // 1-10 (tendency to poach)
  relationshipWithUser: "Friendly" | "Neutral" | "Competitive" | "Fierce Rival";
  notableClients: string[];
}

export type RivalAgent = RivalAgentState;

export interface AgentDilemmaOption {
  label: string;
  description: string;
  agentFeeEarned?: number;
  trustImpact: number; // e.g. +15, -10
  happinessImpact: number;
  attributeImpact?: Partial<Record<keyof PlayerAttributes, number>>;
  marketValueImpactPercent?: number;
  clubRelationImpact?: number;
  transferTriggered?: boolean;
  riskDescription?: string;
  outcomeText: string;
}

export interface AgentDilemma {
  id: string;
  clientId: string;
  clientName: string;
  clientPosition: string;
  clientClub: string;
  title: string;
  category: "TRANSFER" | "CONTRACT" | "TRAINING" | "MEDIA" | "PERSONAL" | "TACTICAL";
  prompt: string;
  contextNarrative: string;
  options: AgentDilemmaOption[];
  year: number;
}

export interface NegotiationPartyState {
  name: string;
  role: string;
  avatar?: string;
  patience: number; // 0 to 100
  initialOffer: Partial<ContractDetails> & { transferFee?: number };
  currentOffer: Partial<ContractDetails> & { transferFee?: number };
  dealBreakerWage: number;
  dealBreakerFee?: number;
  flexibility: "Rigid" | "Moderate" | "Generous";
}

export interface ActiveNegotiationState {
  id: string;
  type: "CONTRACT_RENEWAL" | "CLUB_TRANSFER" | "SPONSORSHIP";
  client: AgentClient;
  targetClub: Club;
  transferFee?: number;
  proposedWage: number;
  suggestedYears: number;
  suggestedRole: "Crucial Starter" | "Key Player" | "Rotation" | "Prospect" | "Backup";
  signingBonus: number;
  goalBonus: number;
  assistBonus: number;
  cleanSheetBonus: number;
  trophyBonus: number;
  uclBonus: number;
  releaseClause: number | null;
  agentCommissionPercent: number;
  boardPatience: number; // 0-100
  boardDemandsSummary: string;
  dialogueHistory: { speaker: "BOARD" | "AGENT" | "CLIENT"; text: string }[];
  round: number;
  maxRounds: number;
  status: "IN_PROGRESS" | "ACCEPTED" | "REJECTED" | "WALKED_AWAY";
}

export interface AgentInboxItem {
  id: string;
  date: string;
  sender: string;
  senderRole: string;
  subject: string;
  body: string;
  type: "TRANSFER_OFFER" | "DILEMMA" | "SCOUT_REPORT" | "CONTRACT_EXPIRY" | "AWARD" | "NEWS" | "POACH_ALERT";
  actionRequired?: boolean;
  actionPayload?: any;
  isRead: boolean;
}

export interface WorldBallonDorPodiumEntry {
  rank: number;
  name: string;
  club: string;
  points: number;
  isClient: boolean;
  goals: number;
  assists: number;
  trophies: string[];
  ovr: number;
  position: string;
}

export interface AgentSeasonReviewData {
  year: number;
  agencyEarnings: number;
  totalClientGoals: number;
  totalClientAssists: number;
  totalClientCleanSheets: number;
  trophiesWonByClients: { trophy: string; clientName: string; club: string }[];
  awardsWonByClients: { award: string; clientName: string }[];
  topPerformingClient: { name: string; ovr: number; gPlusA: number; avgRating: number; club: string };
  biggestBreakthrough: { name: string; ovrGrowth: number; newOvr: number; club: string } | null;
  notableTransfers: { playerName: string; from: string; to: string; fee: number }[];
  clientMoraleSummary: { loyal: number; content: number; unhappy: number };
  newWonderkidsDiscovered: number;
  ballonDorWinner?: WorldBallonDorPodiumEntry;
  ballonDorTop5?: WorldBallonDorPodiumEntry[];
  goldenBoyWinner?: {
    name: string;
    club: string;
    isClient: boolean;
    ovr: number;
    age: number;
  };
  europeanGoldenShoeWinner?: {
    name: string;
    club: string;
    isClient: boolean;
    goals: number;
    league: string;
  };
}

export type WonderkidRegionKey =
  | "SOUTH_AMERICA"
  | "AFRICA"
  | "EUROPE"
  | "ASIA"
  | "NORTH_AMERICA"
  | "EASTERN_EUROPE"
  | "ASIA_NORTH_AMERICA";

export interface WonderkidAcademyHub {
  id: string;
  regionKey: WonderkidRegionKey;
  name: string;
  country: string;
  tier: number; // 1: Grassroots Post, 2: Elite Academy Center, 3: Continental Hotbed, 4: Global Wonderkid Factory
  level: number; // 1 to 5
  upgradeCost: number;
  facilities: string[];
  scoutReach: number; // 0-100
  wonderkidsDiscovered: number;
  rivalAgentPresence: "LOW" | "MODERATE" | "AGGRESSIVE" | "DOMINANT";
  specializedArchetypes: string[];
  unlocked: boolean;
  monthlyMaintenance: number;
  perkDescription: string;
}

export interface RawWonderkidTalent {
  id: string;
  name: string;
  age: number; // typically 16 (15-17)
  nationality: string;
  position: string;
  academyOrigin: string;
  regionKey: WonderkidRegionKey;
  ovr: number;
  actualPotential?: number;
  potentialMin: number;
  potentialMax: number;
  reportLevel?: 1 | 2 | 3;
  rarityTier: RarityTier;
  rawPlaystyle: string;
  backgroundStory: string;
  scoutAccuracy: number;
  scoutConfidence: number;
  scoutedByStaffId?: string;
  unrepresented: boolean;
  requiredTier?: AgencyTier;
  minimumReputation?: number;
  hiddenBustRisk?: "LOW" | "MODERATE" | "HIGH" | "VOLATILE";
  hiddenDevArchetype?: "STEADY" | "LATE_BLOOMER" | "EARLY_PEAKER" | "INJURY_PRONE" | "VOLATILE_HYPE";
  entourageProfile?: string;
  scoutingPending?: {
    targetLevel: 2 | 3;
    daysRemaining: number;
    costPaid: number;
  } | null;
  rivalAgentsChasing: {
    agentName: string;
    agencyName: string;
    offerStrength: number; // 1-100
    daysLeft: number;
  }[];
  familyDemands: {
    signingBonus: number;
    schoolingArrangement: boolean;
    familyRelocation: boolean;
  };
  representationPitchStatus?: "UNCONTACTED" | "PITCHED" | "SIGNED" | "LOST_TO_RIVAL";
  riskFactors: string[];
  discoveredDate: string;
  estimatedValue: number;
  marketInterestCount: number;
}

export interface JournalistPressContact {
  id: string;
  name: string;
  outlet: string;
  tier: 1 | 2 | 3;
  tierLabel: "Tier 1 Verified" | "Continental Insider" | "Viral Media Outlets";
  avatarIcon?: string;
  reliability: number; // 0-100
  leakCost: number;
  relationship: number; // 0-100
  favoredLeagues: string[];
  specialty: "Price Deflation" | "Bidding Wars" | "Board Pressure" | "Global Buzz";
  description: string;
}

export interface MediaLeakEvent {
  id: string;
  type: "LEAK_RUMOR" | "BOARD_PRESSURE" | "ENGINEER_BIDDING_WAR" | "DISSATISFACTION_STORM";
  clientId: string;
  clientName: string;
  targetClubName: string;
  journalistName: string;
  outlet: string;
  headline: string;
  date: string;
  impactSummary: string;
  feeInflationPercent: number;
  boardPressureEffect: string;
  outcomeStatus: "ACTIVE" | "SUCCESS" | "BACKFIRED";
}

export interface TransferDominoChain {
  id: string;
  title: string;
  catalystTransfer: {
    playerName: string;
    fromClub: string;
    toClub: string;
    fee: number;
  };
  dominoStages: {
    stage: number;
    club: string;
    roleNeeded: string;
    budgetAvailable: number;
    recommendedClient?: string;
    status: "TRIGGERED" | "PENDING" | "RESOLVED";
    opportunityDescription: string;
  }[];
  potentialAgencyCommission: number;
  active: boolean;
}

export interface MultiClubSwapDeal {
  id: string;
  title: string;
  primaryClub: string;
  secondaryClub: string;
  offeredClientId: string;
  offeredClientName: string;
  incomingPlayerName: string;
  cashAdjustment: number; // in Millions € (+ means primary club pays cash to secondary)
  dealStatus: "PROPOSED" | "NEGOTIATING" | "ACCEPTED" | "REJECTED";
  narrative: string;
  agentCommission: number;
}

export interface ClientEmotionalCrisisOption {
  id: string;
  label: string;
  description: string;
  actionType: "PSYCHOLOGY" | "MEDIA_SPIN" | "BOARD_CONFRONTATION" | "WAGE_DEMAND" | "REST_LEAVE" | "TRANSFER_DEMAND" | "ENTOURAGE_CLEANUP";
  cost: number;
  trustImpact: number;
  happinessImpact: number;
  clubRelationImpact: number;
  outcomeNarrative: string;
}

export interface ClientEmotionalCrisis {
  id: string;
  clientId: string;
  clientName: string;
  type: "BURNOUT" | "CONTRACT_DISPUTE" | "BENCHING_PROTEST" | "PRIVATE_LIFE_SCANDAL" | "HOMESICKNESS" | "ENTOURAGE_DISPUTE" | "MANAGER_FEUD";
  title: string;
  description: string;
  severity: "LOW" | "MODERATE" | "HIGH" | "CRITICAL";
  rootCause: string;
  moraleDrop: number;
  trustThreat: number;
  poachingRisk: number;
  daysUnresolved: number;
  options: ClientEmotionalCrisisOption[];
  resolved: boolean;
  resolvedDate?: string;
  resolutionStory?: string;
}

export interface AgentCareerSave {
  id: string;
  slotName: string;
  createdAt: number;
  updatedAt: number;
  startYear: number;
  currentYear: number;
  agent: AgentProfileState;
  clients: AgentClient[];
  scouts: AgentScout[];
  scoutedProspects: ScoutedProspect[];
  wonderkidAcademies?: WonderkidAcademyHub[];
  rawWonderkids?: RawWonderkidTalent[];
  pressContacts?: JournalistPressContact[];
  mediaLeaks?: MediaLeakEvent[];
  transferDominoes?: TransferDominoChain[];
  swapDeals?: MultiClubSwapDeal[];
  clientCrises?: ClientEmotionalCrisis[];
  rivalAgents: RivalAgentState[];
  inbox: AgentInboxItem[];
  pendingDilemmas: AgentDilemma[];
  agencyHistory: {
    year: number;
    funds: number;
    commissionsEarned: number;
    clientsCount: number;
    totalWagesNegotiated: number;
    transferSpendNegotiated: number;
    trophiesWon: number;
    ballonDorsWon: number;
    notableEvents: string[];
  }[];
  activeNegotiation: ActiveNegotiationState | null;
  seasonReviewData: AgentSeasonReviewData | null;
  isGameOver: boolean;
  currentDay?: number;
  currentMonth?: number;
  dateString?: string;
  actionPoints?: number;
  maxActionPoints?: number;
  clubProfiles?: AgentClubProfile[];
  upcomingMatches?: AgentMatchFixture[];
  calendarEvents?: AgentCalendarEvent[];
  newsTicker?: string[];
  transferWindowStatus?: TransferWindowStatus;
  transferWindowPhase?: TransferWindowPhase;
  transferWindowDaysRemaining?: number;
  inboxMessages?: AgentInboxMessage[];
  activeNegotiations?: ActiveTransferNegotiation[];
  worldTransferFeed?: WorldTransferEvent[];
  deadlineDayHoursRemaining?: number;
  transferRumors?: TransferRumorItem[];
  transferOffers?: TransferOfferItem[];
  freeAgents?: FreeAgentClientRecord[];
  historicalTransfers?: HistoricalTransferLogRecord[];
  staff?: AgencyStaffMember[];
  staffCandidates?: AgencyStaffMember[];
  regionalOffices?: RegionalOffice[];
  formerClients?: FormerClientRecord[];
  networkContacts?: AgentNetworkContact[];
  poachingAlerts?: PoachingAlert[];
  achievements?: AgencyAchievement[];
  agencyRecords?: AgencyAllTimeRecord[];
  financials?: AgencyFinancialStatement;
  successionPlan?: AgencySuccessionPlan | null;
  scoutingHistory?: ScoutingHistoryLogItem[];
  clubMeetingCooldowns?: Record<string, number>;
  rejectedSponsorCooldowns?: Record<string, number>;
  poachCooldowns?: Record<string, number>;
  worldSettings?: AgentWorldSettings;
  pendingApproaches?: PendingRepresentationApproach[];
  financialLedger?: AgentFinancialLedgerEntry[];
  firstDayGuideDismissed?: boolean;
  daysAdvanced?: number;
  worldSchedule?: LeagueSeasonSchedule;
  leagueStandings?: Record<string, LeagueTableEntry[]>;
  // === Rework: New Agency Creation, Progression, Acquisition Meetings & 2-Stage Transfers ===
  agencyBranding?: AgencyBranding;
  agencyStage?: AgencyStage;
  negotiationAbilities?: AgentNegotiationAbilities;
  startingFinanceBreakdown?: AgentStartingFinanceBreakdown;
  firstDayState?: AgentFirstDayState;
  activeAcquisitionMeetings?: ClientAcquisitionMeeting[];
  twoStageDeals?: TwoStageTransferDeal[];
  clubProposalRequests?: ClubClientProposalRequest[];
  unlockedDepartments?: AgencyDepartmentKey[];
  // === Phase 2: First Playable 30-Day Experience ===
  prospectWatchlistIds?: string[];
  approachStats?: {
    total: number;
    accepted: number;
    countered: number;
    rejected: number;
    ignored: number;
  };
  clientObligations?: AgentClientObligation[];
  pendingAgentDecisions?: AgentPendingDecision[];
  monthlyEvaluations?: AgentMonthlyEvaluation[];
  pendingMonthlyEvaluationId?: string | null;
  careerHistoryLog?: AgentCareerHistoryEntry[];
  firstMonthObjectiveDeadlineDay?: number;
  // === Phase 3: Competitive Agency Business, 10-Stage Transfers, 9-Factor Rep, Recovery ===
  competingAgencies?: CompetingAgencyProfile[];
  rivalIndividualAgents?: RivalIndividualAgent[];
  rivalMarketThreats?: RivalMarketThreat[];
  reputationBreakdown?: ReputationFactorBreakdown;
  agencyMilestones?: AgencyMilestoneItem[];
  agencyRecoveryPlan?: AgentRecoveryPlan | null;
  triggeredEventKeys?: string[];
  clubDirectorMemory?: Record<string, CharacterMemoryEntry[]>;
  // === Phase 4: Elite Progression, Dynamic Competition, Awards & Legacy ===
  industryAwards?: AgencyIndustryAward[];
  legacyTimeline?: AgentLegacySnapshot[];
  stageProgressAudit?: {
    qualified: boolean;
    score: number;
    blockers: string[];
    strengths: string[];
  };
  // === Phase 5: Shared Global World Synchronization ===
  sharedUniverseId?: string;
}

export type AgencyStage =
  | "STARTUP_AGENCY"
  | "SMALL_AGENCY"
  | "ESTABLISHED_DOMESTIC"
  | "RECOGNIZED_INTERNATIONAL"
  | "MAJOR_INTERNATIONAL"
  | "ELITE_GLOBAL";

export type AgencyBusinessStrategy =
  | "LOCAL_TALENT_PIPELINE"
  | "BARGAIN_OPPORTUNISTS"
  | "RELATIONSHIP_BOUTIQUE"
  | "HIGH_VOLUME_BROKERAGE"
  | "PREMIUM_REPRESENTATION";

export type AgencyEmblemShape = "SHIELD" | "HEXAGON" | "CREST" | "DIAMOND" | "CIRCLE";
export type AgencyEmblemIcon = "CROWN" | "STAR" | "COMPASS" | "SCALE" | "BOLT" | "GLOBE";

export interface AgencyBranding {
  emblemShape: AgencyEmblemShape;
  emblemIcon: AgencyEmblemIcon;
  primaryColor: string;
  accentColor: string;
  headquartersCountry: string;
  headquartersCity: string;
  businessStrategy: AgencyBusinessStrategy;
}

export interface AgentNegotiationAbilities {
  persuasion: number; // 15-95
  contractLaw: number; // 15-95
  talentEye: number; // 15-95
  networkReach: number; // 15-95
  marketSavvy: number; // 15-95
}

export interface AgentStartingFinanceBreakdown {
  initialCapital: number;
  monthlyOfficeExpenses: number;
  monthlyOperatingCosts: number;
  registrationFeePaid: number;
  monthlyMarketingCosts: number;
  monthlyEmployeeSalaries: number;
  emergencyReserve: number;
}

export interface AgentFirstDayObjective {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  rewardText: string;
}

export interface AgentFirstDayState {
  dismissed: boolean;
  agencyIntro: string;
  marketOverview: string;
  objectives: AgentFirstDayObjective[];
  featuredProspectIds: string[];
}

export type DiscoverySourceTag =
  | "LOWER_LEAGUE"
  | "YOUTH_TEAM"
  | "RESERVE_B_TEAM"
  | "EXPIRING_CONTRACT"
  | "UNREPRESENTED"
  | "UNHAPPY_AT_CLUB"
  | "TRANSFER_SEEKING"
  | "LIMITED_MINUTES"
  | "CONTACT_RECOMMENDATION"
  | "CLIENT_REFERRAL";

export interface DiscoverableMarketPlayer {
  id: string;
  name: string;
  age: number;
  nationality: string;
  position: string;
  clubName: string;
  league: string;
  divisionLevel: number;
  region: string;
  ovr: number;
  pot: number;
  marketValueM: number;
  weeklyWageK: number;
  contractYearsLeft: number;
  representationStatus: "UNREPRESENTED" | "EXPIRING_AGENCY" | "SMALL_AGENCY" | "MAJOR_AGENCY";
  currentAgencyName?: string;
  clubSituation: "KEY_STARTER" | "ROTATION" | "BENCHED_FRUSTRATED" | "YOUTH_BREAKTHROUGH" | "TRANSFER_LISTED";
  discoverySources: DiscoverySourceTag[];
  recommendedBy?: string;
  ambitionLevel: number; // 1-100
  loyaltyToCurrentAgent: number; // 0-100
  realisticInterestSummary: string;
}

export type AcquisitionMeetingStage =
  | "PROFILE_STUDY"
  | "CONTACT_SENT"
  | "MEETING_ARRANGED"
  | "AMBITIONS_DISCUSSED"
  | "AGENCY_PITCHED"
  | "TERMS_NEGOTIATED"
  | "ACCEPTED"
  | "COUNTERED"
  | "REJECTED"
  | "IGNORED";

export interface ClientAcquisitionMeeting {
  id: string;
  player: DiscoverableMarketPlayer;
  startedDate: string;
  stage: AcquisitionMeetingStage;
  playerAmbitions: string[];
  playerRequirements: string[];
  pitchAngle?: "CAREER_PATHWAY" | "FINANCIAL_MAXIMIZATION" | "PERSONAL_ATTENTION" | "TRANSFER_PIPELINE";
  proposedCommission: number; // 4-15%
  proposedYears: number; // 1-4
  proposedExclusive: boolean;
  proposedServices: string[];
  signingIncentive: number; // €
  competingAgencies: string[];
  counterOffer?: {
    commission: number;
    years: number;
    signingIncentive: number;
    note: string;
  };
  decisionScore?: number;
  decisionFactors?: { label: string; impact: number; detail: string }[];
  outcomeMessage?: string;
  notesLog: string[];
}

export type TwoStageDealType =
  | "PERMANENT"
  | "LOAN"
  | "LOAN_TO_BUY"
  | "FREE_TRANSFER"
  | "CONTRACT_RENEWAL";

export type TwoStageDealPhase =
  | "CLUB_TO_CLUB"
  | "PLAYER_CONTRACT"
  | "COMPLETED"
  | "COLLAPSED";

export interface TwoStageTransferDeal {
  id: string;
  dealType: TwoStageDealType;
  phase: TwoStageDealPhase;
  startedDate: string;
  clientId: string;
  clientName: string;
  clientPosition: string;
  clientAge: number;
  clientOvr: number;
  fromClubName: string;
  toClubName: string;
  toClubLeague: string;
  toClubDivision: number;
  toClubBudgetM: number;
  competingClubName?: string;
  deadlineDays: number;
  round: number;
  maxRounds: number;
  // Stage 1: Club-to-Club terms
  clubTerms: {
    transferFeeM: number;
    loanFeeM: number;
    buyOptionM: number;
    wageContributionPct: number;
    sellOnClausePct: number;
    performanceAddOnsM: number;
    clubCounterFeeM?: number;
    clubPatience: number; // 0-100
    clubInterestLevel: number; // 0-100
    clubNeedAssessment: string;
    agreed: boolean;
  };
  // Stage 2: Player Personal Contract terms
  playerTerms: {
    weeklyWageK: number;
    contractYears: number;
    signingBonusK: number;
    goalAppearanceBonusK: number;
    releaseClauseM: number;
    squadRolePromise: "Key Player" | "First-Team Starter" | "Rotation" | "Prospect";
    agentCommissionPct: number;
    agentFeeAmount: number;
    playerSatisfaction: number; // 0-100
    clubWageCeilingK: number;
    agreed: boolean;
  };
  history: {
    round: number;
    phase: TwoStageDealPhase;
    actor: "AGENT" | "SELLING_CLUB" | "BUYING_CLUB" | "PLAYER";
    summary: string;
  }[];
  // === Phase 3: 10-Stage Major Transfer Lifecycle ===
  majorStage?: MajorTransferStage;
  playerInterestNote?: string;
  destinationCandidates?: DestinationEvaluation[];
  competingOffers?: CompetingTransferOffer[];
  agentEvaluationNote?: string;
  counterOfferHistory?: string[];
}

export interface ClubClientProposalRequest {
  id: string;
  date: string;
  clubName: string;
  league: string;
  divisionLevel: number;
  contactName: string;
  contactRole: string;
  positionNeeded: string;
  preferredAgeMax: number;
  minOvrExpected: number;
  maxBudgetM: number;
  maxWeeklyWageK: number;
  dealPreference: "PERMANENT" | "LOAN" | "FREE_OR_BARGAIN";
  brief: string;
  status: "OPEN" | "PROPOSED" | "NEGOTIATING" | "DECLINED" | "FILLED";
  proposedClientId?: string;
  proposedClientName?: string;
  clubFeedback?: string;
}

export type AgencyDepartmentKey =
  | "PLAYER_REPRESENTATION"
  | "TALENT_SCOUTING"
  | "CONTRACT_NEGOTIATIONS"
  | "CONTRACT_LEGAL"
  | "FINANCE_ADMIN"
  | "INTERNATIONAL_DESK"
  | "COMMERCIAL_MEDIA"
  | "PERFORMANCE_ANALYTICS";

export type AgentStartingScenario =
  | "BALANCED_LOCAL"
  | "YOUTH_INCUBATOR"
  | "BARGAIN_HUNTERS"
  | "VETERAN_FIXERS"
  | "SURPRISE";

export interface AgentWorldSettings {
  worldSize: "SMALL" | "STANDARD" | "FULL";
  playerGeneration: "REAL_ONLY" | "REAL_AND_GEN" | "FULLY_GENERATED";
  careerRealism: "REALISTIC" | "BALANCED" | "SANDBOX";
  transferActivity: "LOW" | "REALISTIC" | "HIGH";
  legendFrequency: "RARE" | "NORMAL" | "HIGH";
  injuryFrequency: "LOW" | "REALISTIC" | "HIGH";
  financialRealism: "STRICT" | "NORMAL" | "RELAXED";
  startingScenario?: AgentStartingScenario;
}

export interface AgentClientObligation {
  id: string;
  clientId: string;
  clientName: string;
  clubName: string;
  type: "PLAYING_TIME" | "CONTRACT_RENEWAL" | "LOAN_MOVE" | "TRANSFER_MOVE" | "CAREER_CHECKIN";
  title: string;
  description: string;
  createdDate: string;
  dueInDays: number;
  status: "ACTIVE" | "FULFILLED" | "OVERDUE";
}

export interface AgentPendingDecision {
  id: string;
  date: string;
  category:
    | "CLIENT_REQUEST"
    | "CLUB_INQUIRY"
    | "PROSPECT_INQUIRY"
    | "CONTACT_REFERRAL"
    | "FINANCIAL_PRESSURE";
  title: string;
  summary: string;
  clientId?: string;
  playerId?: string;
  clubName?: string;
  resolved: boolean;
  chosenOptionId?: string;
  resolutionNote?: string;
  options: {
    id: string;
    label: string;
    detail: string;
    effectTag: string;
  }[];
}

export interface AgentMonthlyEvaluation {
  id: string;
  monthIndex: number;
  date: string;
  daysElapsed: number;
  clientsSigned: number;
  successfulApproaches: number;
  failedApproaches: number;
  ignoredApproaches: number;
  currentBalance: number;
  monthlyExpenses: number;
  commissionsEarned: number;
  reputationBefore: number;
  reputationAfter: number;
  activeNegotiationsCount: number;
  avgClientSatisfaction: number;
  upcomingOpportunities: string[];
  grade: "A" | "B" | "C" | "D";
  summary: string;
  nextMonthObjectives: AgentFirstDayObjective[];
  acknowledged: boolean;
}

export interface AgentCareerHistoryEntry {
  id: string;
  date: string;
  category:
    | "AGENCY_FOUNDED"
    | "CLIENT_SIGNED"
    | "CLIENT_LOST"
    | "NEGOTIATION"
    | "TRANSFER_COMPLETED"
    | "COMMISSION_EARNED"
    | "FINANCE_MILESTONE"
    | "STAFF_HIRED"
    | "MONTHLY_REVIEW"
    | "DECISION";
  title: string;
  detail: string;
  amountEur?: number;
}

// ============================================================================
// PHASE 3: COMPETITIVE AGENCY BUSINESS, RIVAL AGENTS, LOYALTY & 10-STAGE DEALS
// ============================================================================

export type ClientExpectationFocus =
  | "REGULAR_MINUTES"
  | "LUCRATIVE_CONTRACT"
  | "BIGGER_CLUB"
  | "CLUB_EXIT"
  | "CAREER_STABILITY";

export interface CompetingAgencyProfile {
  id: string;
  name: string;
  hqCity: string;
  hqCountry: string;
  operatingRegions: string[];
  tier: AgencyStage;
  reputation: number; // 1-99
  financialStrengthM: number;
  clientCount: number;
  avgClientOvr: number;
  totalClientValueM: number;
  employeeCount: number;
  specialisations: string[];
  clubRelationships: { clubName: string; strength: number }[];
  negotiationInfluence: number; // 1-99
  businessHistory: string[];
  notableClientIds: string[];
  financialHealth?: "STRONG" | "STABLE" | "STRAINED";
  recentMoveSummary?: string;
}

export interface RivalIndividualAgent {
  id: string;
  name: string;
  agencyId: string;
  agencyName: string;
  nationality: string;
  personality: IndustryPersonality;
  reputation: number; // 1-99
  speciality: string;
  preferredRegions: string[];
  aggression: number; // 1-100
  commissionDiscountPct: number; // e.g. 5
  clubConnections: string[];
  relationshipWithUser: number; // 0-100
  memoryLog: CharacterMemoryEntry[];
  activePursuitPlayerIds: string[];
}

export interface RivalMarketThreat {
  id: string;
  type: "COMPETING_PROSPECT_PITCH" | "CLIENT_POACHING_APPROACH" | "TRANSFER_HIJACK";
  rivalAgentId: string;
  rivalAgentName: string;
  rivalAgencyName: string;
  playerId: string;
  playerName: string;
  clubName: string;
  threatLevel: "LOW" | "MODERATE" | "HIGH" | "CRITICAL";
  rivalOfferSummary: string;
  commissionOfferedPct: number;
  createdDay: number;
  expiresDay: number;
  status: "ACTIVE" | "COUNTERED" | "LOST" | "REPELLED";
  outcomeNote?: string;
}

export type MajorTransferStage =
  | "PLAYER_INTEREST"
  | "EVALUATE_DESTINATIONS"
  | "CONTACT_CLUBS"
  | "CLUB_INTEREST"
  | "CLUB_TO_CLUB"
  | "CONTRACT_PROPOSALS"
  | "AGENT_NEGOTIATION"
  | "PLAYER_EVALUATION"
  | "FINAL_DECISION"
  | "COMPLETED"
  | "COLLAPSED";

export interface DestinationEvaluation {
  clubName: string;
  league: string;
  divisionLevel: number;
  fitScore: number; // 0-100
  playingTimeOutlook: "STARTER" | "ROTATION" | "COMPETITIVE";
  budgetM: number;
  clubNeedSummary: string;
  directorInterest: number; // 0-100
  status: "EVALUATED" | "CONTACTED" | "INTERESTED" | "DECLINED" | "SELECTED";
}

export interface CompetingTransferOffer {
  id: string;
  clubName: string;
  league: string;
  feeM: number;
  weeklyWageK: number;
  contractYears: number;
  squadRole: "Key Player" | "First-Team Starter" | "Rotation" | "Prospect";
  projectScore: number; // 0-100
  status: "SUBMITTED" | "COUNTERED" | "WITHDRAWN" | "CHOSEN";
}

export interface ReputationFactorBreakdown {
  clientQuality: number;
  successfulNegotiations: number;
  clientSatisfaction: number;
  professionalReliability: number;
  financialStability: number;
  internationalReach: number;
  clubRelationships: number;
  employeePerformance: number;
  transferHistory: number;
  overall: number;
  marketAccessSummary: string;
}

export type AgencyMilestoneKey =
  | "FIRST_CLIENT"
  | "FIRST_PRO_CONTRACT"
  | "FIRST_TRANSFER"
  | "FIRST_INTERNATIONAL_CLIENT"
  | "FIRST_HIGH_VALUE_TRANSFER"
  | "FIRST_EMPLOYEE"
  | "FIRST_REGIONAL_OFFICE"
  | "FIRST_INTERNATIONALLY_RECOGNIZED_CLIENT"
  | "FIRST_ELITE_PLAYER"
  | "MAJOR_INTERNATIONAL_RECOGNITION";

export interface AgencyMilestoneItem {
  key: AgencyMilestoneKey;
  title: string;
  description: string;
  unlocked: boolean;
  unlockedDate?: string;
  unlockedDetail?: string;
}

export interface AgentRecoveryPlan {
  status: "WARNING" | "CASH_CRUNCH" | "REBUILDING" | "RECOVERED";
  reason: string;
  startedDay: number;
  targetCapital: number;
  targetReputation: number;
  bridgeLoanAvailable: boolean;
  bridgeLoanTaken: boolean;
  bridgeLoanAmount: number;
  actionsSuggested: string[];
}

export interface AgencyIndustryAward {
  id: string;
  season: number;
  category:
    | "LEADING_COUNTRY_AGENCY"
    | "MOST_VALUABLE_PORTFOLIO"
    | "INTERNATIONAL_EXPANSION"
    | "MAJOR_TRANSFER_BROKER"
    | "CLIENT_CARE_EXCELLENCE"
    | "LEADING_GLOBAL_AGENCY";
  title: string;
  recipientAgencyName: string;
  isUserAgency: boolean;
  metricSummary: string;
  awardedDate: string;
}

export interface AgentLegacySnapshot {
  id: string;
  date: string;
  stage: AgencyStage;
  headline: string;
  detail: string;
  category: "FOUNDING" | "EXPANSION" | "DEAL" | "STAFF" | "AWARD" | "SETBACK" | "LEGACY";
}
