import { CLUBS } from "../data/db";
import { GLOBAL_CLUB_PROFILES_DATABASE } from "../data/globalClubContacts";
import {
  inferPlayerLeagueTier,
  inferPlayerRegion,
} from "../data/global2026Database";
import {
  getContinentalCompetitionsForYear,
  getHistoricalLeagueSpec,
  getInternationalTournamentsForYear,
} from "../utils/historicalCompetitions";
import {
  getCountryForLeague,
  getCupNameForLeague,
  isReserveOrBTeam,
  isTopDivisionLeague,
  isYouthLeagueName,
} from "../utils/clubUtils";
import {
  buildScoutWorldPlayers,
  derivePlayerCharacteristics,
  generateAnnualYouthIntake,
  inferDivisionLevel,
} from "./ScoutWorldGenerator";
import {
  buildClubTacticalBlueprint,
  buildInitialLeagueStandings,
  commitAttendedResultToSchedule,
  computePlayerPerformancePercentiles,
  evaluateDynamicManagerChanges,
  evaluatePerformanceScoutGrade,
  evaluatePlayerTacticalFitForClub,
  evolveScoutWorldSeason,
  hydrateOrBuildScoutWorldSchedule,
  recordAttendedFixtureInStandings,
  simulateScoutScheduleUpToDate,
  simulateWorldLeagueMatchdays,
  syncClubObjectivesFromStandings,
} from "./ScoutTacticsAndSimBridge";
import {
  canonicalizeScheduleLeague,
  getAllPyramidClubSeeds,
  getUpcomingScheduledFixtures,
  type LeagueSeasonSchedule,
} from "./LeagueScheduleEngine";
import {
  getLeagueCupNameForLeague,
  getSuperCupNameForLeague,
} from "./SeasonStageEngine";
import {
  buildClubGovernanceMetadata,
  buildLayeredFixtureMatchResult,
  buildBoardReviewSession,
  computeBoardSatisfactionFactors,
  DISCOVERY_ARCHETYPE_META,
  getDivisionLabel,
  resolveBoardReviewAction,
  simulateRivalScoutActivity,
} from "./ScoutBoardAndRealismEngine";
import {
  computeScoutReportReliability,
  getNextScoutRank,
  getScoutRankIndex,
  isScoutPromotionEligibleAtClub,
  tickScoutPhase4LivingWorldAndEndgame,
} from "./ScoutPhase4Engine";
import {
  advanceSharedWorld,
  DEFAULT_SHARED_UNIVERSE_ID,
  executeSharedTransfer,
  flushSharedWorld,
  getOrCommitAuthoritativeFixture,
  getOrInitSharedWorld,
  sharedSnapshotToLeagueSchedule,
  syncScoutSaveFromSharedWorld,
} from "./SharedWorldStore";
import {
  canonicalClubToRecruitmentProfile,
  canonicalPlayerToScoutWorldPlayer,
} from "./GlobalDatabaseEngine";
import type { CanonicalFixture } from "../types/globalDatabase";
export {
  buildClubTacticalBlueprint,
  computePlayerPerformancePercentiles,
  evaluatePerformanceScoutGrade,
  evaluatePlayerTacticalFitForClub,
} from "./ScoutTacticsAndSimBridge";
export {
  buildBoardReviewSession,
  computeBoardSatisfactionFactors,
  DISCOVERY_ARCHETYPE_META,
  getDivisionLabel,
  resolveBoardReviewAction,
} from "./ScoutBoardAndRealismEngine";
export type {
  PlayerPerformanceAnalysis,
  PlayerPerformancePercentileMetric,
  TacticalFitEvaluation,
} from "./ScoutTacticsAndSimBridge";
import type {
  AssignmentRecommendation,
  AttributeRange,
  ClubRecruitmentNeed,
  ClubRecruitmentProfile,
  DepartmentScout,
  FixtureCompetitionType,
  JobOfferPayload,
  LeagueTableEntry,
  MatchLineupPlayer,
  MatchScoutEvent,
  PendingStaffReport,
  PlayerMonitoringStatus,
  PlayerRecentMatch,
  RecruitmentAssignment,
  RecruitmentMeetingRecord,
  ScoutBackground,
  ScoutCalendarEvent,
  ScoutCareerRank,
  ScoutCareerSave,
  ScoutContact,
  ScoutDate,
  ScoutDiscoverySource,
  ScoutEmployment,
  ScoutFixture,
  ScoutInboxMessage,
  ScoutingKnowledgeStage,
  ScoutMatchFocusLens,
  ScoutMatchResult,
  ScoutObservationReport,
  ScoutPlayerKnowledge,
  ScoutProfile,
  ScoutRegionFocus,
  ScoutSetupConfig,
  ScoutSkillAttributes,
  ScoutSpecialization,
  ScoutStartingExperience,
  ScoutWorldPlayer,
  ShortlistEntry,
  StartingEmploymentMode,
  TransferOutcomeRecord,
  TransferWindowPhase,
  TruePlayerAttributes,
  WorldEvolutionRecord,
  WorldTransferRecord,
} from "../types/scoutCareer";

// ============================================================================
// CONSTANTS & METADATA
// ============================================================================

export const SCOUT_RANK_ORDER: ScoutCareerRank[] = [
  "AMATEUR_INDEPENDENT",
  "JUNIOR_SCOUT",
  "REGIONAL_SCOUT",
  "FIRST_TEAM_SCOUT",
  "SENIOR_SCOUT",
  "REGIONAL_CHIEF_SCOUT",
  "CHIEF_SCOUT",
  "HEAD_OF_RECRUITMENT",
  "DIRECTOR_OF_RECRUITMENT",
  "SPORTING_DIRECTOR",
];

export const SCOUT_RANK_META: Record<
  ScoutCareerRank,
  {
    label: string;
    shortLabel: string;
    minRep: number;
    minXp: number;
    baseSalary: number;
    travelAllowance: number;
    unlocksDepartment: boolean;
    description: string;
  }
> = {
  AMATEUR_INDEPENDENT: {
    label: "Amateur / Independent Scout",
    shortLabel: "Independent",
    minRep: 0,
    minXp: 0,
    baseSalary: 0,
    travelAllowance: 1200,
    unlocksDepartment: false,
    description: "Self-funded freelance talent spotter attending local, lower-league, and academy fixtures to build a portfolio.",
  },
  JUNIOR_SCOUT: {
    label: "Junior Scout",
    shortLabel: "Junior",
    minRep: 18,
    minXp: 110,
    baseSalary: 3100,
    travelAllowance: 2800,
    unlocksDepartment: false,
    description: "Entry-level club scout tasked with lower-league coverage, youth tournaments, and structured briefs.",
  },
  REGIONAL_SCOUT: {
    label: "Regional Scout",
    shortLabel: "Regional",
    minRep: 32,
    minXp: 290,
    baseSalary: 6000,
    travelAllowance: 5200,
    unlocksDepartment: false,
    description: "Covers dedicated geographic territories and secondary divisions for professional recruitment teams.",
  },
  FIRST_TEAM_SCOUT: {
    label: "First-Team Scout",
    shortLabel: "First-Team",
    minRep: 44,
    minXp: 560,
    baseSalary: 11000,
    travelAllowance: 9000,
    unlocksDepartment: false,
    description: "Evaluates starting-XI candidates across top-flight domestic and continental competitions.",
  },
  SENIOR_SCOUT: {
    label: "Senior Scout",
    shortLabel: "Senior",
    minRep: 56,
    minXp: 920,
    baseSalary: 17500,
    travelAllowance: 14000,
    unlocksDepartment: false,
    description: "Trusted recruitment specialist leading high-value international assignments for ambitious clubs.",
  },
  REGIONAL_CHIEF_SCOUT: {
    label: "Regional Chief Scout",
    shortLabel: "Regional Chief",
    minRep: 68,
    minXp: 1400,
    baseSalary: 26500,
    travelAllowance: 21000,
    unlocksDepartment: false,
    description: "Oversees multi-league regional scouting corridors and mentors field spotters ahead of department leadership.",
  },
  LEAD_SCOUT: {
    label: "Lead Scout",
    shortLabel: "Lead Scout",
    minRep: 64,
    minXp: 1200,
    baseSalary: 21500,
    travelAllowance: 17000,
    unlocksDepartment: false,
    description: "Coordinates priority position searches and mentors regional spotters ahead of executive promotion.",
  },
  CHIEF_SCOUT: {
    label: "Chief Scout",
    shortLabel: "Chief Scout",
    minRep: 74,
    minXp: 1750,
    baseSalary: 32000,
    travelAllowance: 25000,
    unlocksDepartment: true,
    description: "Manages club scouting networks, hires and assigns staff scouts, allocates department budgets, and reviews staff reports.",
  },
  HEAD_OF_RECRUITMENT: {
    label: "Head of Recruitment",
    shortLabel: "Head of Recruitment",
    minRep: 81,
    minXp: 2300,
    baseSalary: 44000,
    travelAllowance: 34000,
    unlocksDepartment: true,
    description: "Shapes club-wide recruitment philosophy, balances youth vs prime-age signings, and governs transfer shortlists.",
  },
  DIRECTOR_OF_RECRUITMENT: {
    label: "Director of Recruitment",
    shortLabel: "Recruitment Dir.",
    minRep: 89,
    minXp: 3100,
    baseSalary: 66000,
    travelAllowance: 52000,
    unlocksDepartment: true,
    description: "Proposes multi-window board strategic plans, negotiates scouting capacity, and steers club squad evolution.",
  },
  DIRECTOR_OF_SCOUTING: {
    label: "Director of Scouting",
    shortLabel: "Director of Scouting",
    minRep: 86,
    minXp: 2800,
    baseSalary: 56000,
    travelAllowance: 43000,
    unlocksDepartment: true,
    description: "Executive scouting architect steering multi-season talent pipelines, club strategy, and continental networks.",
  },
  SPORTING_DIRECTOR: {
    label: "Sporting Director",
    shortLabel: "Sporting Dir.",
    minRep: 92,
    minXp: 3600,
    baseSalary: 78000,
    travelAllowance: 60000,
    unlocksDepartment: true,
    description: "Senior football executive aligning manager, boardroom, academy, and global recruitment under fiscal discipline.",
  },
};

export interface ScoutBackgroundPreset {
  id: ScoutBackground;
  label: string;
  mappedExperience: ScoutStartingExperience;
  startingRank: ScoutCareerRank;
  defaultAge: number;
  reputation: number;
  accuracy: number;
  reportQuality: number;
  networkStrength: number;
  personalFunds: number;
  travelBudget: number;
  initialKnownCount: number;
  maxStartingClubTier: number;
  eligibleSituations: Array<"INDEPENDENT" | "UNEMPLOYED" | "CLUB_POSITION">;
  attributeBase: number;
  attributeBonuses: Partial<ScoutSkillAttributes>;
  summary: string;
  strengths: string[];
  limitations: string[];
  defaultBio: string;
}

export const SCOUT_BACKGROUND_PRESETS: Record<ScoutBackground, ScoutBackgroundPreset> = {
  BEGINNER: {
    id: "BEGINNER",
    label: "Beginner",
    mappedExperience: "BEGINNER",
    startingRank: "AMATEUR_INDEPENDENT",
    defaultAge: 24,
    reputation: 12,
    accuracy: 48,
    reportQuality: 50,
    networkStrength: 14,
    personalFunds: 4200,
    travelBudget: 1200,
    initialKnownCount: 0,
    maxStartingClubTier: 4,
    eligibleSituations: ["INDEPENDENT", "UNEMPLOYED"],
    attributeBase: 44,
    attributeBonuses: { experienceRating: -4 },
    summary: "No previous professional scouting experience. Start from scratch attending local & lower-league fixtures to build a real portfolio.",
    strengths: ["Clean slate with room for rapid growth", "Low expectations while learning live observation"],
    limitations: ["Very low initial reputation", "Limited contacts and funds", "No direct club employment on Day 1"],
    defaultBio: "A dedicated student of the game entering professional football scouting from the touchlines of regional and youth football.",
  },
  FORMER_FOOTBALLER: {
    id: "FORMER_FOOTBALLER",
    label: "Former Footballer",
    mappedExperience: "BEGINNER",
    startingRank: "AMATEUR_INDEPENDENT",
    defaultAge: 33,
    reputation: 18,
    accuracy: 56,
    reportQuality: 54,
    networkStrength: 36,
    personalFunds: 9500,
    travelBudget: 2200,
    initialKnownCount: 3,
    maxStartingClubTier: 4,
    eligibleSituations: ["INDEPENDENT", "UNEMPLOYED", "CLUB_POSITION"],
    attributeBase: 50,
    attributeBonuses: { tacticalKnowledge: 10, mentalAssessment: 8, physicalAssessment: 7 },
    summary: "Previous playing experience gives sharp positional instinct, tactical understanding, and dressing-room contacts—without an automatic scouting reputation.",
    strengths: ["Strong tactical & positional awareness", "Existing football contacts", "Eligible for entry-level regional club roles"],
    limitations: ["No automatic scouting reputation", "Still developing structured written report discipline"],
    defaultBio: "After hanging up the boots, transitioned straight into talent identification with an eye for movement, composure, and game intelligence.",
  },
  FOOTBALL_ANALYST: {
    id: "FOOTBALL_ANALYST",
    label: "Football Analyst",
    mappedExperience: "JUNIOR",
    startingRank: "AMATEUR_INDEPENDENT",
    defaultAge: 27,
    reputation: 20,
    accuracy: 64,
    reportQuality: 66,
    networkStrength: 22,
    personalFunds: 7200,
    travelBudget: 1800,
    initialKnownCount: 4,
    maxStartingClubTier: 4,
    eligibleSituations: ["INDEPENDENT", "UNEMPLOYED"],
    attributeBase: 50,
    attributeBonuses: { technicalAssessment: 12, playerKnowledge: 10, potentialJudgment: 6, experienceRating: -4 },
    summary: "Strong statistical and video-analysis background with crisp report quality, moving from data models into live touchline scouting.",
    strengths: ["Superior match-data & technical interpretation", "High initial report quality & accuracy"],
    limitations: ["Limited live stadium observation experience", "Starts independently to prove live-eye credibility"],
    defaultBio: "Performance and recruitment data analyst stepping out from behind the video desk to validate metrics in live stadiums.",
  },
  JUNIOR_SCOUT: {
    id: "JUNIOR_SCOUT",
    label: "Junior Scout",
    mappedExperience: "JUNIOR",
    startingRank: "JUNIOR_SCOUT",
    defaultAge: 29,
    reputation: 30,
    accuracy: 60,
    reportQuality: 61,
    networkStrength: 34,
    personalFunds: 12500,
    travelBudget: 2800,
    initialKnownCount: 6,
    maxStartingClubTier: 3,
    eligibleSituations: ["INDEPENDENT", "UNEMPLOYED", "CLUB_POSITION"],
    attributeBase: 56,
    attributeBonuses: { regionalKnowledge: 6, experienceRating: 4 },
    summary: "Previous entry-level scouting experience with professional contacts and a small portfolio of evaluations. Qualifies for junior club positions.",
    strengths: ["Starter portfolio of 6 evaluated prospects", "Active professional contacts", "Eligible for Tier 3–4 club roles"],
    limitations: ["Still proving readiness for top-flight first-team briefs"],
    defaultBio: "Cut my teeth filing weekend academy and lower-division reports, ready to step up into wider regional recruitment.",
  },
  EXPERIENCED_SCOUT: {
    id: "EXPERIENCED_SCOUT",
    label: "Experienced Scout",
    mappedExperience: "EXPERIENCED",
    startingRank: "REGIONAL_SCOUT",
    defaultAge: 36,
    reputation: 52,
    accuracy: 70,
    reportQuality: 72,
    networkStrength: 54,
    personalFunds: 28000,
    travelBudget: 6000,
    initialKnownCount: 12,
    maxStartingClubTier: 2,
    eligibleSituations: ["INDEPENDENT", "UNEMPLOYED", "CLUB_POSITION"],
    attributeBase: 66,
    attributeBonuses: { experienceRating: 8, regionalKnowledge: 6, playerKnowledge: 6 },
    summary: "Established professional scouting background with higher reputation, active club contacts, and an existing evaluation history.",
    strengths: ["Respected reputation & sporting director contacts", "12-player scouting portfolio", "Eligible for Tier 2–3 club positions"],
    limitations: ["Must still earn top-flight & Senior Department Director roles through results"],
    defaultBio: "Seasoned recruitment scout with years on the road across domestic pyramids and international youth tournaments.",
  },
};

export const PRIMARY_SPECIALIZATIONS: ScoutSpecialization[] = [
  "YOUTH_WONDERKIDS",
  "FIRST_TEAM_READY",
  "LOWER_LEAGUE_SCOUTING",
  "GOALKEEPER_SCOUTING",
  "TACTICAL_FIT",
  "TECHNICAL_DATA",
  "GENERAL_SCOUTING",
];

export const EXPERIENCE_PRESETS: Record<
  ScoutStartingExperience,
  {
    label: string;
    startingRank: ScoutCareerRank;
    reputation: number;
    accuracy: number;
    reportQuality: number;
    networkStrength: number;
    personalFunds: number;
    travelBudget: number;
    initialKnownCount: number;
    maxStartingClubTier: number;
    canStartEmployed: boolean;
    summary: string;
    responsibilities: string;
  }
> = {
  BEGINNER: {
    label: "Beginner Scout",
    startingRank: "AMATEUR_INDEPENDENT",
    reputation: 16,
    accuracy: 52,
    reportQuality: 54,
    networkStrength: 18,
    personalFunds: 6500,
    travelBudget: 1600,
    initialKnownCount: 6,
    maxStartingClubTier: 4,
    canStartEmployed: true,
    summary: "Limited reputation, small local network, grassroots & academy assignments.",
    responsibilities: "Build credibility via match observations, lower-division gems, and youth fixtures.",
  },
  JUNIOR: {
    label: "Junior Scout",
    startingRank: "JUNIOR_SCOUT",
    reputation: 30,
    accuracy: 60,
    reportQuality: 61,
    networkStrength: 32,
    personalFunds: 14000,
    travelBudget: 3200,
    initialKnownCount: 10,
    maxStartingClubTier: 3,
    canStartEmployed: true,
    summary: "Early professional footing with regional coverage and Tier 2–3 club openings.",
    responsibilities: "Deliver structured briefs on emerging prospects and affordable squad reinforcements.",
  },
  EXPERIENCED: {
    label: "Experienced Scout",
    startingRank: "REGIONAL_SCOUT",
    reputation: 48,
    accuracy: 68,
    reportQuality: 70,
    networkStrength: 50,
    personalFunds: 32000,
    travelBudget: 6500,
    initialKnownCount: 15,
    maxStartingClubTier: 2,
    canStartEmployed: true,
    summary: "Established market reputation, stronger director contacts, and major league assignments.",
    responsibilities: "Evaluate first-team ready profiles across multiple leagues and transfer windows.",
  },
  SENIOR: {
    label: "Senior Scout",
    startingRank: "SENIOR_SCOUT",
    reputation: 68,
    accuracy: 75,
    reportQuality: 77,
    networkStrength: 68,
    personalFunds: 75000,
    travelBudget: 15000,
    initialKnownCount: 20,
    maxStartingClubTier: 1,
    canStartEmployed: true,
    summary: "Respected specialist trusted by continental clubs with complex recruitment briefs.",
    responsibilities: "Lead marquee position searches, continental match scouting, and shortlist vetting.",
  },
  CHIEF_SCOUT: {
    label: "Chief Scout",
    startingRank: "CHIEF_SCOUT",
    reputation: 74,
    accuracy: 78,
    reportQuality: 80,
    networkStrength: 74,
    personalFunds: 95000,
    travelBudget: 18000,
    initialKnownCount: 22,
    maxStartingClubTier: 2,
    canStartEmployed: true,
    summary: "Established leader ready to command an active scouting department at an ambitious mid-tier club.",
    responsibilities: "Manage staff scouts, department budgets, recruitment meetings, and window strategy.",
  },
};

export const SPECIALIZATION_META: Record<
  ScoutSpecialization,
  { label: string; short: string; description: string }
> = {
  YOUTH_WONDERKIDS: {
    label: "Youth Talent Identification",
    short: "Youth Talent",
    description: "Sharper potential readings and faster confidence gain on U19/U21 academy prospects.",
  },
  FIRST_TEAM_READY: {
    label: "Senior Player Recruitment",
    short: "Senior Recruitment",
    description: "Tighter current-ability and immediate starting-XI readiness evaluations (ages 22–31).",
  },
  LOWER_LEAGUE_SCOUTING: {
    label: "Lower-League Scouting",
    short: "Lower-League",
    description: "Uncovers undervalued gems in 2nd–4th divisions and reserve squads with faster confidence gain and reduced local travel costs.",
  },
  GOALKEEPER_SCOUTING: {
    label: "Goalkeeper Scouting",
    short: "Goalkeepers",
    description: "Superior shot-stopping, aerial command, positioning, and distribution precision when evaluating goalkeepers.",
  },
  TACTICAL_FIT: {
    label: "Tactical & Opposition Scouting",
    short: "Tactical",
    description: "Unlocks tactical suitability, role compatibility, and mental traits earlier during live match observations.",
  },
  TECHNICAL_DATA: {
    label: "Data & Performance Analysis",
    short: "Data & Analysis",
    description: "Earlier revelation of technical attributes, sharper statistical interpretation, and higher report quality scores.",
  },
  GENERAL_SCOUTING: {
    label: "General Scouting",
    short: "General",
    description: "Balanced all-round eye across every position, age group, and competition tier without narrow blind spots.",
  },
  VALUE_BARGAINS: {
    label: "Value & Bargains",
    short: "Value",
    description: "Better market value precision and stronger fit scores on undervalued or expiring targets.",
  },
  EMERGING_MARKETS: {
    label: "Emerging Markets",
    short: "Emerging",
    description: "Reduced travel costs and deeper insight in South America, Africa, Asia, and Tier 2 leagues.",
  },
  PHYSICAL_ASSESSMENT: {
    label: "Physical Assessment",
    short: "Physical",
    description: "Sharper pace, stamina, duel-strength, and durability evaluations from initial viewings.",
  },
};

export const DEFAULT_WATCHLIST_GROUPS: string[] = [
  "Future Stars",
  "First-Team Targets",
  "Affordable Transfers",
  "Reassessment Needed",
];

export function buildInitialScoutAttributes(
  experience: ScoutStartingExperience,
  specializations: ScoutSpecialization[],
  background?: ScoutBackground,
): ScoutSkillAttributes {
  const baseByExp: Record<ScoutStartingExperience, number> = {
    BEGINNER: 46,
    JUNIOR: 56,
    EXPERIENCED: 66,
    SENIOR: 75,
    CHIEF_SCOUT: 83,
  };
  const bgPreset = background ? SCOUT_BACKGROUND_PRESETS[background] : undefined;
  const base = bgPreset ? bgPreset.attributeBase : (baseByExp[experience] ?? 55);
  const bgBonus = bgPreset?.attributeBonuses || {};
  const isGeneral = specializations.includes("GENERAL_SCOUTING");

  return {
    technicalAssessment: clamp(
      base +
        (bgBonus.technicalAssessment || 0) +
        (specializations.includes("TECHNICAL_DATA") ? 10 : 0) +
        (specializations.includes("GOALKEEPER_SCOUTING") ? 4 : 0) +
        (isGeneral ? 3 : 0),
      35,
      98,
    ),
    mentalAssessment: clamp(
      base +
        (bgBonus.mentalAssessment || 0) +
        (specializations.includes("TACTICAL_FIT") ? 9 : 0) +
        (specializations.includes("FIRST_TEAM_READY") ? 5 : 0) +
        (isGeneral ? 3 : 0),
      35,
      98,
    ),
    physicalAssessment: clamp(
      base +
        (bgBonus.physicalAssessment || 0) +
        (specializations.includes("PHYSICAL_ASSESSMENT") ? 12 : 0) +
        (specializations.includes("GOALKEEPER_SCOUTING") ? 6 : 0) +
        (specializations.includes("LOWER_LEAGUE_SCOUTING") ? 5 : 0) +
        (isGeneral ? 3 : 0),
      35,
      98,
    ),
    potentialJudgment: clamp(
      base +
        (bgBonus.potentialJudgment || 0) +
        (specializations.includes("YOUTH_WONDERKIDS") ? 12 : 0) +
        (specializations.includes("LOWER_LEAGUE_SCOUTING") ? 7 : 0) +
        (specializations.includes("VALUE_BARGAINS") ? 4 : 0) +
        (isGeneral ? 3 : 0),
      35,
      98,
    ),
    tacticalKnowledge: clamp(
      base +
        (bgBonus.tacticalKnowledge || 0) +
        (specializations.includes("TACTICAL_FIT") ? 11 : 0) +
        (specializations.includes("FIRST_TEAM_READY") ? 5 : 0) +
        (isGeneral ? 3 : 0),
      35,
      98,
    ),
    playerKnowledge: clamp(
      base +
        (bgBonus.playerKnowledge || 0) +
        (specializations.includes("VALUE_BARGAINS") ? 8 : 0) +
        (specializations.includes("TECHNICAL_DATA") ? 5 : 0) +
        (specializations.includes("FIRST_TEAM_READY") ? 5 : 0) +
        (isGeneral ? 3 : 0),
      35,
      98,
    ),
    regionalKnowledge: clamp(
      base +
        (bgBonus.regionalKnowledge || 0) +
        (specializations.includes("EMERGING_MARKETS") ? 12 : 0) +
        (specializations.includes("LOWER_LEAGUE_SCOUTING") ? 10 : 0) +
        (isGeneral ? 4 : 0),
      35,
      98,
    ),
    experienceRating: clamp(base + 2 + (bgBonus.experienceRating || 0), 35, 98),
  };
}

export function getEffectiveScoutAttributes(profile: ScoutProfile): ScoutSkillAttributes {
  if (profile.scoutAttributes) return profile.scoutAttributes;
  return buildInitialScoutAttributes(profile.startingExperience, profile.specializations);
}

export const REGION_META: Record<ScoutRegionFocus, { label: string; short: string }> = {
  EUROPE: { label: "Western & Central Europe", short: "Europe" },
  SOUTH_AMERICA: { label: "South America", short: "South America" },
  EASTERN_EUROPE: { label: "Eastern Europe & Balkans", short: "Eastern Europe" },
  NORTH_AMERICA: { label: "North America", short: "North America" },
  AFRICA: { label: "Africa", short: "Africa" },
  ASIA: { label: "Asia & Middle East", short: "Asia" },
};

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

// ============================================================================
// DATE & UTILITY HELPERS
// ============================================================================

export function formatScoutDate(d: ScoutDate): string {
  const m = MONTH_NAMES[Math.max(0, Math.min(11, d.month - 1))];
  return `${d.day} ${m} ${d.year}`;
}

export function formatScoutMonthYear(d: ScoutDate): string {
  const m = MONTH_NAMES[Math.max(0, Math.min(11, d.month - 1))];
  return `${m} ${d.year}`;
}

export function isScoutLeapYear(year: number): boolean {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

export function daysInScoutMonth(year: number, month: number): number {
  switch (month) {
    case 2:
      return isScoutLeapYear(year) ? 29 : 28;
    case 4:
    case 6:
    case 9:
    case 11:
      return 30;
    default:
      return 31;
  }
}

export function dateToSerial(d: ScoutDate): number {
  // Proleptic Gregorian day count (Howard Hinnant days_from_civil), timezone-independent
  let y = Math.floor(d.year);
  const m = Math.max(1, Math.min(12, Math.floor(d.month)));
  const maxDay = daysInScoutMonth(y, m);
  const day = Math.max(1, Math.min(maxDay, Math.floor(d.day)));
  y -= m <= 2 ? 1 : 0;
  const era = Math.floor(y / 400);
  const yoe = y - era * 400; // [0, 399]
  const doy = Math.floor((153 * (m + (m > 2 ? -3 : 9)) + 2) / 5) + day - 1; // [0, 365]
  const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy; // [0, 146096]
  return era * 146097 + doe - 719468;
}

export function compareDates(a: ScoutDate, b: ScoutDate): number {
  return dateToSerial(a) - dateToSerial(b);
}

export function daysBetween(from: ScoutDate, to: ScoutDate): number {
  return dateToSerial(to) - dateToSerial(from);
}

export function addDays(d: ScoutDate, days: number): ScoutDate {
  // Proleptic Gregorian inverse (Howard Hinnant civil_from_days), timezone-independent
  const z = dateToSerial(d) + Math.round(days) + 719468;
  const era = Math.floor(z / 146097);
  const doe = z - era * 146097; // [0, 146096]
  const yoe = Math.floor(
    (doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365,
  ); // [0, 399]
  let y = yoe + era * 400;
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100)); // [0, 365]
  const mp = Math.floor((5 * doy + 2) / 153); // [0, 11]
  const day = doy - Math.floor((153 * mp + 2) / 5) + 1; // [1, 31]
  const month = mp + (mp < 10 ? 3 : -9); // [1, 12]
  y += month <= 2 ? 1 : 0;
  return { year: y, month, day };
}

function listCrossedMonthStarts(from: ScoutDate, to: ScoutDate): ScoutDate[] {
  const result: ScoutDate[] = [];
  if (compareDates(to, from) <= 0) return result;
  let y = from.year;
  let m = from.month + 1;
  if (m > 12) {
    m = 1;
    y += 1;
  }
  while (y < to.year || (y === to.year && m <= to.month)) {
    result.push({ year: y, month: m, day: 1 });
    m += 1;
    if (m > 12) {
      m = 1;
      y += 1;
    }
  }
  return result;
}

export function getSeasonLabel(d: ScoutDate): string {
  const startYr = d.month >= 7 ? d.year : d.year - 1;
  return `${startYr}/${String(startYr + 1).slice(-2)}`;
}

export function getTransferWindowPhase(d: ScoutDate): TransferWindowPhase {
  if (d.month === 7 || d.month === 8) return "SUMMER_OPEN";
  if (d.month === 9 || d.month === 10) return "AUTUMN_PLANNING";
  if (d.month === 11 || d.month === 12) return "WINTER_PREP";
  if (d.month === 1) return "JANUARY_OPEN";
  if (d.month >= 2 && d.month <= 5) return "SPRING_SCOUTING";
  return "SEASON_ROLLOVER";
}

export function getWindowPhaseLabel(phase: TransferWindowPhase): string {
  switch (phase) {
    case "SUMMER_OPEN":
      return "Summer Transfer Window Open";
    case "AUTUMN_PLANNING":
      return "Autumn Scouting & Squad Audit";
    case "WINTER_PREP":
      return "January Pre-Window Planning";
    case "JANUARY_OPEN":
      return "January Transfer Window Open";
    case "SPRING_SCOUTING":
      return "Spring Priority & Summer Shortlisting";
    case "SEASON_ROLLOVER":
      return "End-of-Season Review & Pre-Summer Prep";
  }
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0);
}

function seededUnit(seed: string): number {
  return (hashSeed(seed) % 10000) / 10000;
}

let _scoutUidSeq = 0;

function uid(prefix: string): string {
  _scoutUidSeq += 1;
  return `${prefix}_${Date.now().toString(36)}_${_scoutUidSeq.toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

function normalizePosGroup(pos: string): "GK" | "DEF" | "MID" | "WING" | "FWD" {
  const p = pos.toUpperCase();
  if (p === "GK") return "GK";
  if (["CB", "LB", "RB", "LWB", "RWB", "DF", "SW"].includes(p)) return "DEF";
  if (["CDM", "CM", "CAM", "DM", "LM", "RM", "MF"].includes(p)) return "MID";
  if (["LW", "RW", "W"].includes(p)) return "WING";
  return "FWD";
}

function inferSecondaryPositions(pos: string): string[] {
  switch (pos.toUpperCase()) {
    case "ST":
      return ["CF", "LW"];
    case "CF":
      return ["ST", "CAM"];
    case "LW":
      return ["RW", "LM"];
    case "RW":
      return ["LW", "RM"];
    case "CAM":
      return ["CM", "RW"];
    case "CM":
      return ["CDM", "CAM"];
    case "CDM":
      return ["CM", "CB"];
    case "LB":
      return ["LWB", "CB"];
    case "RB":
      return ["RWB", "CB"];
    case "CB":
      return ["CDM", "RB"];
    default:
      return [];
  }
}

function inferLeagueOrNationRegion(league: string, nationality: string): ScoutRegionFocus {
  const l = (league || "").toLowerCase();
  if (/brasil|brasileir|argentin|primera div|primera nac|primera b|colombia|categoría primera|chile|uruguay|libertadores|ecuador|boliv|peru|paraguay|série/.test(l)) {
    return "SOUTH_AMERICA";
  }
  if (/mls|major league|liga mx|expansión mx|mexico|usa|canada|concacaf|usl|nasl/.test(l)) {
    return "NORTH_AMERICA";
  }
  if (/saudi|j1|j2|j3|j-league|k league|k-league|qatar|iran|persian gulf|uae|chinese|a-league|afc|asian/.test(l)) {
    return "ASIA";
  }
  if (/egypt|morocco|botola|south africa|psl|caf|nigeria|ghana|senegal|algeria|tunisia|ivory coast|congo|linafoot/.test(l)) {
    return "AFRICA";
  }
  if (/ukraine|ukrainian|russia|russian|serbia|serbian|croatia|croatian|hnl|poland|polish|ekstraklasa|czech|romania|romanian|greece|greek|turkey|turkish|süper lig|super lig|tff|hungary|bulgaria/.test(l)) {
    return "EASTERN_EUROPE";
  }
  if (/premier league|la liga|segunda|primera feder|segunda feder|tercera|serie a|serie b|serie c|serie d|eccellenza|bundesliga|ligue 1|ligue 2|championnat national|national 2|national 3|eredivisie|eerste divisie|tweede|primeira|liga portugal|liga 3|championship|league one|league two|national league|scottish|belgian|pro league|challenger|swiss|austrian|danish|superliga|swedish|allsvenskan|norwegian|eliteserien|primavera|youth league/.test(l)) {
    return "EUROPE";
  }
  return inferPlayerRegion(nationality);
}

// Unused helper kept minimal: true player world creation now lives in ScoutWorldGenerator.ts
let cachedClubPreviewProfiles: Record<string, ClubRecruitmentProfile> | null = null;

const DEFAULT_MANAGERS = [
  "Marco Rossi",
  "Julien Moreau",
  "Lukas Weber",
  "Carlos Mendoza",
  "Henrik Lindqvist",
  "David Gallagher",
  "Tomasz Kowalski",
  "Mateo Alvarez",
  "Soren Dalgaard",
  "Paulo Ferreira",
];

const DEFAULT_DIRECTORS = [
  "Andrea Bellini",
  "Olivier Laurent",
  "Stefan Richter",
  "Javier Navarro",
  "Martin van Dijk",
  "Graham Fletcher",
  "Rodrigo Costa",
  "Mikkel Hansen",
  "Koji Takahashi",
  "Eduardo Silva",
];

const FORMATIONS = ["4-3-3", "4-2-3-1", "3-4-2-1", "4-4-2", "3-5-2", "4-1-4-1"];

export function computeClubRecruitmentProfiles(
  players: Record<string, ScoutWorldPlayer>,
): Record<string, ClubRecruitmentProfile> {
  const squadsByClub = new Map<string, ScoutWorldPlayer[]>();
  for (const p of Object.values(players)) {
    const arr = squadsByClub.get(p.club) || [];
    arr.push(p);
    squadsByClub.set(p.club, arr);
  }

  const pyramidSeeds = getAllPyramidClubSeeds();
  const pyramidMap = new Map(pyramidSeeds.map((c) => [c.clubName.toLowerCase(), c]));
  const globalMap = new Map(GLOBAL_CLUB_PROFILES_DATABASE.map((c) => [c.clubName.toLowerCase(), c]));
  const dbClubMap = new Map(CLUBS.map((c) => [c.name.toLowerCase(), c]));

  const allClubNames = new Set<string>();
  GLOBAL_CLUB_PROFILES_DATABASE.forEach((c) => allClubNames.add(c.clubName));
  pyramidSeeds.forEach((c) => allClubNames.add(c.clubName));
  CLUBS.forEach((c) => allClubNames.add(c.name));
  squadsByClub.forEach((_, clubName) => allClubNames.add(clubName));

  const profiles: Record<string, ClubRecruitmentProfile> = {};

  for (const clubName of allClubNames) {
    const squad = squadsByClub.get(clubName) || [];
    const gc = globalMap.get(clubName.toLowerCase());
    const dbClub = dbClubMap.get(clubName.toLowerCase());
    const pyr = pyramidMap.get(clubName.toLowerCase());
    if (!gc && !dbClub && !pyr && squad.length < 2) continue;

    const rawLeague = gc?.league || pyr?.league || dbClub?.league || squad[0]?.league || "International League";
    const league = canonicalizeScheduleLeague(rawLeague);
    const sampleNat = squad[0]?.nationality || pyr?.country || gc?.country || dbClub?.country || "England";
    const region = pyr?.region || inferLeagueOrNationRegion(league, sampleNat);
    const reputation = clamp(
      gc?.reputation ?? dbClub?.reputation ?? pyr?.reputation ?? (squad.length ? Math.round(squad.reduce((s, p) => s + p.trueOvr, 0) / squad.length + 4) : 68),
      42,
      98,
    );
    const tier =
      gc?.tier ??
      pyr?.divisionLevel ??
      dbClub?.tier ??
      (reputation >= 85 ? 1 : reputation >= 75 ? 2 : reputation >= 66 ? 3 : reputation >= 58 ? 4 : 5);

    const squadAvgOvr = squad.length
      ? Math.round(squad.reduce((s, p) => s + p.trueOvr, 0) / squad.length)
      : clamp(reputation - 4, 58, 86);
    const squadAvgAge = squad.length
      ? Number((squad.reduce((s, p) => s + p.age, 0) / squad.length).toFixed(1))
      : 24.8;
    const expiringContractsCount = squad.filter((p) => p.contractYearsLeft <= 1).length;

    // Detect real weak positions from actual squad composition
    const posSlots: Array<{ pos: string; group: string; role: string }> = [
      { pos: "GK", group: "GK", role: "Sweeper-Keeper with calm distribution" },
      { pos: "CB", group: "DEF", role: "Ball-playing Centre-Back with aerial dominance" },
      { pos: "LB", group: "DEF", role: "Attacking Left-Back / Wing-Back" },
      { pos: "RB", group: "DEF", role: "Dynamic Two-Way Right-Back" },
      { pos: "CDM", group: "MID", role: "Press-resistant Defensive Midfielder" },
      { pos: "CM", group: "MID", role: "Progressive Box-to-Box Midfielder" },
      { pos: "CAM", group: "MID", role: "Creative Playmaker between the lines" },
      { pos: "LW", group: "WING", role: "Direct Inside Forward / Left Winger" },
      { pos: "RW", group: "WING", role: "Explosive Right Winger with final-third output" },
      { pos: "ST", group: "FWD", role: "Clinical Mobile Striker" },
    ];

    const weakPositions: string[] = [];
    const priorityNeeds: ClubRecruitmentNeed[] = [];

    const transferBudget =
      gc?.transferBudget ??
      Number(
        Math.max(
          0.6,
          tier === 1
            ? 95 + (reputation - 85) * 10
            : tier === 2
              ? 32
              : tier === 3
                ? 10
                : tier === 4
                  ? 2.6
                  : 1.0,
        ).toFixed(1),
      );
    const wageBudget =
      gc?.wageBudget ??
      Math.max(
        5,
        Math.round(tier === 1 ? 260 : tier === 2 ? 95 : tier === 3 ? 38 : tier === 4 ? 12 : 6),
      );

    const targetOvr = clamp(squadAvgOvr + (tier <= 2 ? 1 : -1), 56, 87);

    // Check explicit club squadNeeds first + actual squad gaps & injuries
    const seedNeeds = gc?.squadNeeds || [];
    for (const slot of posSlots) {
      const matching = squad.filter(
        (p) => p.position.toUpperCase() === slot.pos || p.secondaryPositions.includes(slot.pos),
      );
      const bestOvr = matching.length ? Math.max(...matching.map((p) => p.trueOvr)) : 0;
      const oldestStarter = matching.length ? Math.max(...matching.map((p) => p.age)) : 0;
      const hasExpiring = matching.some((p) => p.contractYearsLeft <= 1);
      const allInjured = matching.length > 0 && matching.every((p) => p.injuryStatus.injured);
      const isSeedNeed = seedNeeds.includes(slot.pos);

      let reason = "";
      let urgency: ClubRecruitmentNeed["urgency"] | null = null;

      if (isSeedNeed || matching.length === 0 || allInjured) {
        urgency = priorityNeeds.length === 0 ? "CRITICAL" : "HIGH";
        reason =
          allInjured
            ? `Injury crisis at ${slot.pos} — emergency cover required.`
            : matching.length === 0
              ? `No dedicated ${slot.pos} coverage in first-team squad.`
              : `Board & coaching staff flagged ${slot.pos} as priority upgrade.`;
      } else if (bestOvr < targetOvr - 3) {
        urgency = "HIGH";
        reason = `Current ${slot.pos} ceiling (${bestOvr}) trails squad ambition (${targetOvr}+).`;
      } else if (oldestStarter >= 31 || hasExpiring) {
        urgency = "MEDIUM";
        reason = hasExpiring
          ? `Contract expiring within 12 months at ${slot.pos}.`
          : `Succession planning required for aging ${slot.pos} starter (${oldestStarter}y).`;
      }

      if (urgency) {
        weakPositions.push(slot.pos);
        if (priorityNeeds.length < 4) {
          const maxAge =
            gc?.preferredProfile?.toLowerCase().includes("u23") || tier >= 3
              ? 24
              : urgency === "CRITICAL" && tier === 1
                ? 28
                : 25;
          priorityNeeds.push({
            id: `need_${hashSeed(clubName + "_" + slot.pos).toString(36)}`,
            position: slot.pos,
            roleProfile: slot.role,
            maxAge,
            maxFee: Number(Math.max(0.5, transferBudget * (urgency === "CRITICAL" ? 0.55 : 0.35)).toFixed(1)),
            minOvrTarget: clamp(targetOvr - (maxAge <= 22 ? 4 : 1), 54, 86),
            urgency,
            reason,
          });
        }
      }
    }

    if (priorityNeeds.length === 0) {
      const fallbackPos = posSlots[hashSeed(clubName) % posSlots.length];
      weakPositions.push(fallbackPos.pos);
      priorityNeeds.push({
        id: `need_${hashSeed(clubName + "_fb").toString(36)}`,
        position: fallbackPos.pos,
        roleProfile: fallbackPos.role,
        maxAge: 24,
        maxFee: Number(Math.max(0.5, transferBudget * 0.4).toFixed(1)),
        minOvrTarget: clamp(targetOvr - 2, 54, 84),
        urgency: "MEDIUM",
        reason: `Opportunistic squad depth and long-term value at ${fallbackPos.pos}.`,
      });
    }

    const philosophy: ClubRecruitmentProfile["recruitmentPhilosophy"] =
      tier === 1 && transferBudget >= 110
        ? "GALACTICO_WIN_NOW"
        : gc?.preferredProfile?.toLowerCase().includes("youth") ||
            gc?.preferredProfile?.toLowerCase().includes("u23") ||
            squadAvgAge <= 23.6
          ? "YOUTH_DEVELOPMENT"
          : gc?.financialSituation === "Financial Restraint" || tier >= 3
            ? "DATA_VALUE_HUNTER"
            : tier === 2
              ? "BALANCED_COMPETITOR"
              : "SURVIVAL_EXPERIENCE";

    const dirIdx = hashSeed(clubName + "_dir") % DEFAULT_DIRECTORS.length;
    const mgrIdx = hashSeed(clubName + "_mgr") % DEFAULT_MANAGERS.length;
    const formIdx = hashSeed(clubName + "_form") % FORMATIONS.length;
    const formation = FORMATIONS[formIdx];
    const tacticalPhilosophy =
      gc?.tacticalNeed ||
      gc?.managerPreferences ||
      "Structured high-intensity pressing with vertical transitions";
    const tacticalBlueprint = buildClubTacticalBlueprint(
      formation,
      tacticalPhilosophy,
      tier,
      philosophy,
      priorityNeeds,
    );
    const governance = buildClubGovernanceMetadata(
      clubName,
      league,
      region,
      tier,
      reputation,
      transferBudget,
      philosophy,
    );

    profiles[clubName] = {
      clubName,
      league,
      country: gc?.country || sampleNat,
      region,
      tier,
      ...governance,
      reputation,
      transferBudget,
      wageBudget,
      sportingDirector: gc?.sportingDirector?.name || DEFAULT_DIRECTORS[dirIdx],
      managerName: DEFAULT_MANAGERS[mgrIdx],
      formation,
      tacticalPhilosophy,
      recruitmentPhilosophy: philosophy,
      clubAmbition:
        gc?.leagueObjectives ||
        (tier === 1
          ? "Title contention & deep continental run"
          : tier === 2
            ? "European qualification & smart squad resale"
            : governance.divisionLevel >= 3
              ? "Promotion push & sustainable lower-league recruitment"
              : "Top-half finish & sustainable talent development"),
      squadCount: squad.length,
      squadAvgOvr,
      squadAvgAge,
      expiringContractsCount,
      weakPositions: weakPositions.slice(0, 4),
      priorityNeeds,
      tacticalBlueprint,
      promotionRelegationStatus: "STABLE",
    };
  }

  return profiles;
}

// ============================================================================
// SCOUTING UNCERTAINTY ENGINE (STRICTLY SEPARATE FROM TRUE PLAYER DATA)
// ============================================================================

export function computePlayerKnowledge(
  player: ScoutWorldPlayer,
  existing: ScoutPlayerKnowledge | undefined,
  profile: ScoutProfile,
  date: ScoutDate,
  source: ScoutDiscoverySource,
  observationDelta: number,
  authorName: string,
  authorRole: string,
  matchContext?: string,
  matchRating?: number,
): { knowledge: ScoutPlayerKnowledge; report: ScoutObservationReport } {
  const prevCount = existing?.observationCount ?? 0;
  const observationCount = Math.min(8, prevCount + Math.max(1, observationDelta));

  const knowledgeStage: ScoutingKnowledgeStage =
    observationCount >= 4 ? 4 : observationCount === 3 ? 3 : observationCount === 2 ? 2 : 1;

  // Specialization & individual scout skill bonus (narrows uncertainty without auto-revealing unscouted players)
  const skills = getEffectiveScoutAttributes(profile);
  let specBonus = 0;
  if (profile.specializations.includes("YOUTH_WONDERKIDS") && player.age <= 21) specBonus += 9;
  if (profile.specializations.includes("FIRST_TEAM_READY") && player.age >= 22 && player.age <= 31)
    specBonus += 7;
  if (
    profile.specializations.includes("VALUE_BARGAINS") &&
    (player.marketValue <= 18 || player.contractYearsLeft <= 1)
  )
    specBonus += 8;
  if (
    profile.specializations.includes("EMERGING_MARKETS") &&
    (player.leagueTier !== "TOP_5" || player.region !== "EUROPE")
  )
    specBonus += 8;
  if (profile.specializations.includes("TACTICAL_FIT") && source === "MATCH_ATTENDANCE") specBonus += 7;
  if (profile.specializations.includes("TECHNICAL_DATA")) specBonus += 5;
  if (profile.specializations.includes("PHYSICAL_ASSESSMENT")) specBonus += 5;
  if (profile.specializations.includes("GOALKEEPER_SCOUTING") && player.position === "GK") specBonus += 12;
  if (profile.preferredRegions.includes(player.region)) {
    specBonus += 3 + Math.round((skills.regionalKnowledge - 50) / 18);
  }

  const baseConfByStage: Record<ScoutingKnowledgeStage, number> = {
    1: 28,
    2: 52,
    3: 74,
    4: 91,
  };
  const divLevel = player.divisionLevel ?? inferDivisionLevel(player.league, player.club);
  const isLimitedCoverage = divLevel >= 3 || (player.leagueTier === "LOWER_DIV" && player.region !== "EUROPE");
  const isRegionalData = !isLimitedCoverage && (divLevel === 2 || player.leagueTier !== "TOP_5");
  const competitionDifficultyTag: ScoutPlayerKnowledge["competitionDifficultyTag"] = isLimitedCoverage
    ? "LIMITED_COVERAGE"
    : isRegionalData
      ? "REGIONAL_DATA"
      : "HIGH_MEDIA";

  // Lower-division & remote markets have scarcer video/data at Stage 1, but reward live stadium attendance strongly
  const coverageModifier =
    source === "MATCH_ATTENDANCE"
      ? isLimitedCoverage
        ? 8
        : 6
      : isLimitedCoverage && !profile.specializations.includes("EMERGING_MARKETS")
        ? -6
        : source === "STAFF_SCOUT"
          ? 2
          : 0;
  const accuracyFactor = Math.round((profile.accuracyScore - 55) * 0.22 + (skills.playerKnowledge - 55) * 0.12);
  const confidence = clamp(
    baseConfByStage[knowledgeStage] + specBonus + accuracyFactor + coverageModifier,
    16,
    98,
  );

  // Error half-width shrinks as confidence & stage increase
  const lowerDivExtraWidth =
    isLimitedCoverage && knowledgeStage === 1 && source !== "MATCH_ATTENDANCE" ? 1 : 0;
  const halfWidthOvr =
    knowledgeStage === 1
      ? Math.max(3, Math.round((100 - confidence) / 11) + lowerDivExtraWidth)
      : knowledgeStage === 2
        ? Math.max(2, Math.round((100 - confidence) / 14))
        : knowledgeStage === 3
          ? Math.max(1, Math.round((100 - confidence) / 18))
          : confidence >= 92
            ? 0
            : 1;

  const potExtraUncertainty = player.age <= 20 ? 3 : player.age <= 23 ? 2 : 0;
  const youthSpecReduction =
    (profile.specializations.includes("YOUTH_WONDERKIDS") ? 2 : 0) +
    (skills.potentialJudgment >= 78 ? 1 : 0);
  const halfWidthPot = Math.max(
    knowledgeStage === 4 ? 1 : 2,
    halfWidthOvr + potExtraUncertainty - youthSpecReduction,
  );

  // Deterministic scout bias per player (keeps perceived range consistent & realistic)
  const biasOvr = Math.round((seededUnit(player.id + "_bo_" + knowledgeStage) - 0.5) * halfWidthOvr);
  const biasPot = Math.round((seededUnit(player.id + "_bp_" + knowledgeStage) - 0.5) * halfWidthPot);

  const estOvrMin = clamp(player.trueOvr - halfWidthOvr + biasOvr, 45, player.trueOvr);
  const estOvrMax = clamp(player.trueOvr + halfWidthOvr + biasOvr, player.trueOvr, 98);
  const estPotMin = clamp(
    Math.max(estOvrMin, player.truePotential - halfWidthPot + biasPot),
    48,
    player.truePotential,
  );
  const estPotMax = clamp(
    Math.max(estOvrMax, player.truePotential + halfWidthPot + biasPot),
    player.truePotential,
    99,
  );

  const valSpread =
    knowledgeStage === 1 ? 0.35 : knowledgeStage === 2 ? 0.22 : knowledgeStage === 3 ? 0.12 : 0.06;
  const estMarketValueMin = Number(Math.max(0.2, player.marketValue * (1 - valSpread)).toFixed(1));
  const estMarketValueMax = Number(Math.max(0.5, player.marketValue * (1 + valSpread)).toFixed(1));

  // Staged Attribute Reveal — individual scout attributes tighten Technical / Mental / Physical precision
  const makeRange = (
    trueVal: number,
    key: string,
    category: "TECH" | "MENTAL" | "PHYS",
  ): AttributeRange => {
    const catSkill =
      category === "TECH"
        ? skills.technicalAssessment
        : category === "MENTAL"
          ? skills.mentalAssessment
          : skills.physicalAssessment;
    const skillTighten = catSkill >= 82 ? 2 : catSkill >= 68 ? 1 : 0;
    const baseSpread =
      knowledgeStage === 1 ? 9 : knowledgeStage === 2 ? 6 : knowledgeStage === 3 ? 3 : 1;
    const spread = Math.max(knowledgeStage === 4 ? 0 : 1, baseSpread - skillTighten);
    const offset = Math.round((seededUnit(player.id + key + knowledgeStage) - 0.5) * spread);
    return {
      min: clamp(trueVal - spread + offset, 25, trueVal),
      max: clamp(trueVal + spread + offset, trueVal, 99),
    };
  };

  const a = player.trueAttributes;
  const revealedTechnical: ScoutPlayerKnowledge["revealedTechnical"] = {};
  const revealedPhysical: ScoutPlayerKnowledge["revealedPhysical"] = {};
  const revealedMental: ScoutPlayerKnowledge["revealedMental"] = {};

  // Stage 1: basic impression (2 key physical + 2 technical)
  revealedTechnical.firstTouch = makeRange(a.firstTouch, "ft", "TECH");
  revealedTechnical.passing = makeRange(a.passing, "pas", "TECH");
  revealedPhysical.pace = makeRange(a.pace, "pac", "PHYS");
  revealedPhysical.stamina = makeRange(a.stamina, "sta", "PHYS");

  if (knowledgeStage >= 2 || profile.specializations.includes("PHYSICAL_ASSESSMENT")) {
    revealedPhysical.acceleration = makeRange(a.acceleration, "acc", "PHYS");
    revealedPhysical.strength = makeRange(a.strength, "str", "PHYS");
  }
  if (knowledgeStage >= 2 || profile.specializations.includes("TECHNICAL_DATA")) {
    revealedTechnical.dribbling = makeRange(a.dribbling, "dri", "TECH");
    revealedTechnical.finishing = makeRange(a.finishing, "fin", "TECH");
    revealedPhysical.acceleration = revealedPhysical.acceleration || makeRange(a.acceleration, "acc", "PHYS");
    revealedPhysical.strength = revealedPhysical.strength || makeRange(a.strength, "str", "PHYS");
  }
  if (knowledgeStage >= 2) {
    revealedTechnical.tackling = makeRange(a.tackling, "tac", "TECH");
    revealedTechnical.crossing = makeRange(a.crossing, "cro", "TECH");
    revealedPhysical.agility = makeRange(a.agility, "agi", "PHYS");
    revealedPhysical.aerial = makeRange(a.aerial, "aer", "PHYS");
  }
  if (knowledgeStage >= 3 || (knowledgeStage >= 2 && profile.specializations.includes("TACTICAL_FIT"))) {
    revealedMental.vision = makeRange(a.vision, "vis", "MENTAL");
    revealedMental.workRate = makeRange(a.workRate, "wrk", "MENTAL");
    revealedMental.positioning = makeRange(a.positioning, "pos", "MENTAL");
  }
  if (knowledgeStage >= 4) {
    revealedMental.composure = makeRange(a.composure, "com", "MENTAL");
    revealedMental.decisionMaking = makeRange(a.decisionMaking, "dec", "MENTAL");
    revealedMental.leadership = makeRange(a.leadership, "ldr", "MENTAL");
  }

  // Strengths & weaknesses derived from actual attributes
  const attrPairs: Array<{ label: string; val: number }> = [
    { label: "Explosive pace & transitions", val: Math.round((a.pace + a.acceleration) / 2) },
    { label: "Progressive passing range", val: a.passing },
    { label: "Close control & dribbling", val: Math.round((a.dribbling + a.firstTouch) / 2) },
    { label: "End-product & finishing", val: a.finishing },
    { label: "Defensive duels & tackling", val: a.tackling },
    { label: "Aerial dominance", val: a.aerial },
    { label: "Tactical vision & anticipation", val: Math.round((a.vision + a.positioning) / 2) },
    { label: "Composure under pressure", val: Math.round((a.composure + a.decisionMaking) / 2) },
    { label: "Relentless work rate & engine", val: Math.round((a.workRate + a.stamina) / 2) },
    { label: "Physical strength in duels", val: a.strength },
  ];
  attrPairs.sort((x, y) => y.val - x.val);

  const strengthCount = knowledgeStage === 1 ? 1 : knowledgeStage === 2 ? 2 : 3;
  const weaknessCount = knowledgeStage === 1 ? 1 : knowledgeStage === 2 ? 1 : 2;
  const strengths = attrPairs.slice(0, strengthCount).map((p) => p.label);
  const weaknesses = attrPairs
    .slice(-weaknessCount)
    .reverse()
    .map((p) => `Room to improve: ${p.label.toLowerCase()}`);

  const tacticalSuitability: string[] = [];
  if (a.pace >= 78 && a.workRate >= 74) tacticalSuitability.push("High-Press / Counter-Pressing");
  if (a.passing >= 77 && a.firstTouch >= 77) tacticalSuitability.push("Possession & Positional Play");
  if (a.pace >= 80 && a.dribbling >= 76) tacticalSuitability.push("Vertical Counter-Attack");
  if (a.strength >= 78 || a.aerial >= 78) tacticalSuitability.push("Direct Physical Duel System");
  if (tacticalSuitability.length === 0) tacticalSuitability.push("Balanced Mid-Block Structure");

  const developmentTrajectory: ScoutPlayerKnowledge["developmentTrajectory"] =
    player.age <= 20 && player.truePotential - player.trueOvr >= 9
      ? "RAPID_RISE"
      : player.age <= 23 && player.truePotential - player.trueOvr >= 4
        ? "STEADY_GROWTH"
        : player.age <= 29
          ? "PEAK_PRIME"
          : player.age <= 32
            ? "PLATEAUING"
            : "DECLINING";

  const midOvr = Math.round((estOvrMin + estOvrMax) / 2);
  const midPot = Math.round((estPotMin + estPotMax) / 2);
  const recommendationVerdict: ScoutPlayerKnowledge["recommendationVerdict"] =
    (midOvr >= 81 || (player.age <= 21 && midPot >= 85))
      ? "SIGN_IMMEDIATELY"
      : (midOvr >= 75 || (player.age <= 22 && midPot >= 81))
        ? "PRIORITY_SHORTLIST"
        : midOvr >= 70 || midPot >= 78
          ? "MONITOR_CLOSELY"
          : midOvr >= 65
            ? "DEPTH_OPTION"
            : "PASS";

  const stageLabel =
    knowledgeStage === 1
      ? "Initial live impression"
      : knowledgeStage === 2
        ? "Follow-up technical & physical check"
        : knowledgeStage === 3
          ? "Extended performance evaluation"
          : "Full recruitment dossier verification";

  const summary = matchContext
    ? `${stageLabel} in ${matchContext}${matchRating ? ` (Match Rating ${matchRating.toFixed(1)})` : ""}. Estimated ${estOvrMin}–${estOvrMax} OVR (${estPotMin}–${estPotMax} POT). ${player.playingStyle} showing ${strengths[0]?.toLowerCase() || "promising instincts"}.`
    : `${stageLabel} via ${source.replace(/_/g, " ").toLowerCase()}. Projects around ${estOvrMin}–${estOvrMax} current level with ${estPotMin}–${estPotMax} ceiling. ${player.contractYearsLeft <= 1 ? "Contract expires inside 12 months—high leverage opportunity." : `Under contract at ${player.club} (${player.contractYearsLeft}y left).`}`;

  const tacticalNotes =
    knowledgeStage >= 3
      ? `Best deployed in ${tacticalSuitability.join(" or ")} setups as a ${player.playingStyle}. ${player.personality} temperament fits structured dressing rooms.`
      : `Early tactical read suggests suitability for ${tacticalSuitability[0]}. Additional match footage needed to confirm off-ball mentality.`;

  const subjectiveNote =
    typeof matchRating === "number"
      ? matchRating < 6.3 && midPot >= 78
        ? `Subjective Scout Read: Quiet objective match rating (${matchRating.toFixed(1)}), yet underlying movement and ceiling (${estPotMin}–${estPotMax}) warrant follow-up live viewings rather than writing the player off.`
        : matchRating >= 7.6 && divLevel >= 2
          ? `Subjective Scout Read: Dominant ${matchRating.toFixed(1)} display in ${getDivisionLabel(divLevel)}—verify how his decision speed translates against higher-tier pressing.`
          : `Subjective Scout Read: Objective output (${matchRating.toFixed(1)}) aligns with projected ${estOvrMin}–${estOvrMax} OVR range (${confidence}% confidence).`
      : isLimitedCoverage
        ? `Limited remote coverage in ${player.league}; live stadium attendance strongly recommended to narrow OVR/POT uncertainty.`
        : `Desk evaluation based on available ${player.league} footage and competition telemetry.`;

  const report: ScoutObservationReport = {
    id: uid("rep"),
    date,
    authorName,
    authorRole,
    source,
    matchContext,
    matchRating,
    stageAtReport: knowledgeStage,
    confidenceAtReport: confidence,
    estOvrRange: { min: estOvrMin, max: estOvrMax },
    estPotRange: { min: estPotMin, max: estPotMax },
    summary,
    tacticalNotes,
    subjectiveNote,
    strengthsObserved: strengths,
    weaknessesObserved: weaknesses,
    recommendation: recommendationVerdict,
  };

  const watchTimeline = existing?.watchTimeline ? [...existing.watchTimeline] : [];
  if (existing?.watched) {
    watchTimeline.unshift({
      id: uid("wt"),
      date,
      category: "REPORT",
      headline: `Stage ${knowledgeStage} Scouting Report Filed`,
      detail: `${authorName} updated estimate to ${estOvrMin}–${estOvrMax} OVR (${confidence}% confidence).`,
    });
  }

  const observedMatchCount =
    (existing?.observedMatchCount ?? 0) +
    (source === "MATCH_ATTENDANCE" || source === "YOUTH_TOURNAMENT" ? 1 : 0);
  const performanceScoutGrade = evaluatePerformanceScoutGrade(player);
  const allCharacteristics =
    player.characteristics && player.characteristics.length > 0
      ? player.characteristics
      : derivePlayerCharacteristics(
          player.position,
          player.trueAttributes,
          player.playingStyle,
          player.personality,
          player.height,
        );
  const charRevealCount = clamp(
    knowledgeStage + (observedMatchCount > 0 && knowledgeStage < 4 ? 1 : 0),
    1,
    allCharacteristics.length,
  );
  const revealedCharacteristics = allCharacteristics.slice(0, charRevealCount);

  const conVal = player.hiddenConsistency ?? 68;
  const bigVal = player.hiddenBigMatch ?? 68;
  const injVal = player.hiddenInjuryProneness ?? 35;

  const revealedConsistencyLabel =
    knowledgeStage >= 3 || observedMatchCount >= 2
      ? conVal >= 80
        ? "Highly Consistent Performer"
        : conVal >= 64
          ? "Reliable Match-to-Match Floor"
          : "Streaky — High Variance Output"
      : undefined;

  const revealedBigMatchLabel =
    knowledgeStage >= 4 || (knowledgeStage >= 3 && observedMatchCount >= 1)
      ? bigVal >= 80
        ? "Thrives in High-Pressure Fixtures"
        : bigVal >= 62
          ? "Composed in Competitive Tests"
          : "Can Fade in High-Intensity Derbies"
      : undefined;

  const revealedInjuryRiskLabel =
    knowledgeStage >= 3
      ? injVal >= 65
        ? "Elevated Soft-Tissue Injury Risk"
        : injVal >= 42
          ? "Average Medical Durability"
          : "Robust Physical Availability"
      : undefined;

  const knowledge: ScoutPlayerKnowledge = {
    playerId: player.id,
    discoveredAt: existing?.discoveredAt ?? date,
    discoverySource: existing?.discoverySource ?? source,
    observationCount,
    knowledgeStage,
    confidence,
    estOvrMin,
    estOvrMax,
    estPotMin,
    estPotMax,
    estMarketValueMin,
    estMarketValueMax,
    revealedTechnical,
    revealedMental,
    revealedPhysical,
    strengths,
    weaknesses,
    tacticalSuitability: knowledgeStage >= 2 ? tacticalSuitability : [tacticalSuitability[0]],
    playingStyleAssessment:
      knowledgeStage >= 2
        ? `${player.playingStyle} (${player.preferredFoot}-footed)`
        : `Appears to operate as a ${player.position} (${player.preferredFoot}-footed)`,
    developmentTrajectory,
    recommendationVerdict,
    personalNotes: existing?.personalNotes ?? "",
    watched: existing?.watched ?? false,
    nextFollowUpDate: existing?.nextFollowUpDate ?? null,
    lastObservedDate: date,
    observedMatchCount,
    performanceScoutGrade,
    revealedCharacteristics,
    revealedConsistencyLabel,
    revealedBigMatchLabel,
    revealedInjuryRiskLabel,
    discoveredBeforeRivals:
      existing?.discoveredBeforeRivals ?? ((player.rivalInterest?.length ?? 0) === 0),
    competitionDifficultyTag,
    reports: [report, ...(existing?.reports ?? [])].slice(0, 12),
    watchTimeline: watchTimeline.slice(0, 20),
  };

  return { knowledge, report };
}

// ============================================================================
// FIXTURE GENERATOR (REUSES REAL CLUBS, COMPETITIONS & CALENDARS)
// ============================================================================

export function generateUpcomingFixtures(
  currentDate: ScoutDate,
  clubProfiles: Record<string, ClubRecruitmentProfile>,
  players: Record<string, ScoutWorldPlayer>,
  scoutRegions: ScoutRegionFocus[],
  scoutReputation = 40,
  worldSchedule?: LeagueSeasonSchedule,
): ScoutFixture[] {
  const clubsByLeague = new Map<string, ClubRecruitmentProfile[]>();
  const clubsByRegion = new Map<ScoutRegionFocus, ClubRecruitmentProfile[]>();
  const clubsByCountry = new Map<string, ClubRecruitmentProfile[]>();

  for (const c of Object.values(clubProfiles)) {
    if (c.squadCount < 6) continue;
    const lArr = clubsByLeague.get(c.league) || [];
    lArr.push(c);
    clubsByLeague.set(c.league, lArr);

    const rArr = clubsByRegion.get(c.region) || [];
    rArr.push(c);
    clubsByRegion.set(c.region, rArr);

    if (!isReserveOrBTeam(c.clubName)) {
      const country = c.country || getCountryForLeague(c.league);
      const cArr = clubsByCountry.get(country) || [];
      cArr.push(c);
      clubsByCountry.set(country, cArr);
    }
  }

  const fixtures: ScoutFixture[] = [];
  const usedPairs = new Set<string>();

  const isCalendarYearLeague = (leagueName: string) => {
    const l = (leagueName || "").toLowerCase();
    return (
      l.includes("brasileirão") ||
      l.includes("série b") ||
      l.includes("série c") ||
      l.includes("série d") ||
      l.includes("argentin") ||
      l.includes("primera nac") ||
      l.includes("primera b") ||
      l.includes("colombia") ||
      l.includes("categoría primera") ||
      l.includes("chilean") ||
      l.includes("uruguayan") ||
      l.includes("ecuadorian") ||
      l.includes("bolivian") ||
      l.includes("mls") ||
      l.includes("usl") ||
      l.includes("nasl") ||
      l.includes("j1") ||
      l.includes("j2") ||
      l.includes("j3") ||
      l.includes("j-league") ||
      l.includes("k league") ||
      l.includes("k-league") ||
      l.includes("chinese super") ||
      l.includes("allsvenskan") ||
      l.includes("eliteserien")
    );
  };

  // Snap ScoutDate to authentic weekend (Sat/Sun) or midweek (Tue/Wed/Thu) matchday slot within next 14 days
  const snapScoutDate = (baseOffset: number, slotType: "WEEKEND" | "MIDWEEK"): ScoutDate => {
    const preferred = slotType === "WEEKEND" ? [6, 0] : [2, 3, 4];
    for (let delta = 0; delta <= 6; delta++) {
      const d = addDays(currentDate, Math.max(1, baseOffset + delta));
      const dow = new Date(d.year, d.month - 1, d.day).getDay();
      if (preferred.includes(dow)) return d;
    }
    return addDays(currentDate, Math.max(1, baseOffset));
  };

  const makeTravelCost = (region: ScoutRegionFocus, compType: FixtureCompetitionType, divLevel = 1) => {
    const inPreferred = scoutRegions.includes(region);
    const base = inPreferred ? 220 : 860;
    const compAdd =
      compType === "CONTINENTAL" || compType === "INTERNATIONAL"
        ? 440
        : divLevel >= 5
          ? -140
          : compType === "YOUTH_TOURNAMENT" || compType === "LOWER_DIVISION"
            ? -100
            : 110;
    return Math.max(80, base + compAdd);
  };

  // 1. REAL SCHEDULED DOUBLE ROUND-ROBIN LEAGUE FIXTURES (All Global Leagues & Tiers 1–7 + Youth Leagues)
  const leagues = Array.from(clubsByLeague.entries()).filter(([, list]) => list.length >= 2);
  leagues.sort((a, b) => {
    const aPref = scoutRegions.includes(a[1][0].region) ? 1 : 0;
    const bPref = scoutRegions.includes(b[1][0].region) ? 1 : 0;
    if (bPref !== aPref) return bPref - aPref;

    const aAvgTier = a[1].reduce((s, c) => s + c.tier, 0) / a[1].length;
    const bAvgTier = b[1].reduce((s, c) => s + c.tier, 0) / b[1].length;
    if (scoutReputation < 45) {
      if (Math.abs(bAvgTier - aAvgTier) > 0.4) return bAvgTier - aAvgTier;
    }
    return b[1].length - a[1].length;
  });

  if (worldSchedule) {
    const scheduledPool = getUpcomingScheduledFixtures(worldSchedule, currentDate, 16);
    const perLeagueCount = new Map<string, number>();

    const rankedPool = [...scheduledPool].sort((a, b) => {
      const aBoth =
        (clubProfiles[a.homeClub]?.squadCount ?? 0) >= 4 && (clubProfiles[a.awayClub]?.squadCount ?? 0) >= 4
          ? 1
          : 0;
      const bBoth =
        (clubProfiles[b.homeClub]?.squadCount ?? 0) >= 4 && (clubProfiles[b.awayClub]?.squadCount ?? 0) >= 4
          ? 1
          : 0;
      if (bBoth !== aBoth) return bBoth - aBoth;

      const aPref = scoutRegions.includes(a.region) ? 1 : 0;
      const bPref = scoutRegions.includes(b.region) ? 1 : 0;
      if (bPref !== aPref) return bPref - aPref;

      if (scoutReputation < 45 && b.divisionLevel !== a.divisionLevel) {
        return b.divisionLevel - a.divisionLevel;
      }
      return compareDates(a.date, b.date);
    });

    // Pass 1: 1 fixture per league across as many world divisions as possible (max 40)
    // Pass 2: top up to 2 fixtures per league (max 48)
    for (const maxPerLeague of [1, 2]) {
      const cap = maxPerLeague === 1 ? 40 : 48;
      for (const sf of rankedPool) {
        if (fixtures.length >= cap) break;
        const lgCount = perLeagueCount.get(sf.league) || 0;
        if (lgCount >= maxPerLeague) continue;

        const pairKey = `${sf.homeClub}_${sf.awayClub}`;
        if (usedPairs.has(pairKey)) continue;
        usedPairs.add(pairKey);
        perLeagueCount.set(sf.league, lgCount + 1);

        const isYouthLg = sf.divisionLevel >= 8 || isYouthLeagueName(sf.league);
        const compType: FixtureCompetitionType = isYouthLg
          ? "YOUTH_TOURNAMENT"
          : sf.divisionLevel >= 2
            ? "LOWER_DIVISION"
            : "DOMESTIC_LEAGUE";
        const leagueSpec = getHistoricalLeagueSpec(sf.league, sf.date.year);
        const displayLeagueName = leagueSpec?.eraDisplayName || sf.league;

        fixtures.push({
          id: uid("fix"),
          date: sf.date,
          competition: displayLeagueName,
          competitionType: compType,
          region: sf.region,
          homeClub: sf.homeClub,
          awayClub: sf.awayClub,
          venue: `${sf.homeClub} Ground`,
          travelCost: makeTravelCost(sf.region, compType, sf.divisionLevel),
          importance:
            !isYouthLg && sf.divisionLevel === 1 && (sf.homeStrength >= 84 || sf.awayStrength >= 84)
              ? "HIGH"
              : isYouthLg || sf.divisionLevel >= 3
                ? "LOW"
                : "MEDIUM",
          attended: false,
          completed: false,
          matchday: sf.matchday,
          divisionLevel: sf.divisionLevel,
          scheduleFixtureId: sf.id,
        });
      }
    }
  }

  // Off-season / pre-season friendly fallback when scheduled pool is quiet (e.g. June/July)
  const selectedLeagues = leagues.slice(0, 20);
  if (fixtures.length < 10) {
    let weekCycle = 0;
    for (const [leagueName, list] of selectedLeagues) {
      if (fixtures.length >= 20) break;
      const isCalSeason = isCalendarYearLeague(leagueName);
      const isOffSeason = isCalSeason
        ? currentDate.month === 12 || currentDate.month === 1
        : currentDate.month === 6 || currentDate.month === 7;

      const leagueSpec = getHistoricalLeagueSpec(leagueName, currentDate.year);
      const displayLeagueName = isOffSeason ? "Pre-Season Friendly" : leagueSpec?.eraDisplayName || leagueName;

      const sorted = [...list].sort(
        (a, b) =>
          hashSeed(a.clubName + currentDate.month + currentDate.day + currentDate.year) -
          hashSeed(b.clubName + currentDate.month + currentDate.day + currentDate.year),
      );
      const matchCount = isOffSeason ? 1 : Math.min(2, Math.floor(sorted.length / 2));
      const divLvl = inferDivisionLevel(leagueName, sorted[0]?.clubName || "");
      const compType: FixtureCompetitionType = divLvl >= 2 ? "LOWER_DIVISION" : "DOMESTIC_LEAGUE";

      for (let i = 0; i < matchCount; i++) {
        const home = sorted[i * 2];
        const away = sorted[i * 2 + 1];
        if (!home || !away) continue;
        const pairKey = `${home.clubName}_${away.clubName}`;
        if (usedPairs.has(pairKey)) continue;
        usedPairs.add(pairKey);

        const matchDate = snapScoutDate(1 + ((weekCycle + i) % 2) * 7, "WEEKEND");
        fixtures.push({
          id: uid("fix"),
          date: matchDate,
          competition: displayLeagueName,
          competitionType: compType,
          region: home.region,
          homeClub: home.clubName,
          awayClub: away.clubName,
          venue: `${home.clubName} Ground`,
          travelCost: makeTravelCost(home.region, compType, divLvl),
          importance: isOffSeason ? "LOW" : divLvl >= 3 ? "LOW" : "MEDIUM",
          attended: false,
          completed: false,
          divisionLevel: divLvl,
        });
      }
      weekCycle += 1;
    }
  }

  // 2. Authentic Cross-Tier Domestic Cup, League Cup & Super Cup ties
  // Scheduled on midweek/weekend slots during active domestic calendar months
  const usedCupCountries = new Set<string>();
  const usedLeagueCupCountries = new Set<string>();
  const usedSuperCupCountries = new Set<string>();
  for (const [leagueName] of selectedLeagues) {
    if (usedCupCountries.size >= 4 && usedLeagueCupCountries.size >= 2) break;
    if (isYouthLeagueName(leagueName)) continue;
    const country = getCountryForLeague(leagueName);
    const countryClubs = clubsByCountry.get(country) || [];
    if (countryClubs.length < 2) continue;

    const isCalSeason = isCalendarYearLeague(leagueName);
    const isCupActive = isCalSeason
      ? currentDate.month >= 3 && currentDate.month <= 10
      : currentDate.month >= 9 || currentDate.month <= 5;
    const isSuperCupMonth = isCalSeason
      ? currentDate.month === 2 || currentDate.month === 3
      : currentDate.month === 8 || currentDate.month === 1;

    const isWomenClub = (c: ClubRecruitmentProfile) =>
      /\b(women|wsl|feminina|femminile|f[eé]minines?|femenin[oa]|frauen|arkema|nwsl|dames|kvinnor|kwinnen|liga f)\b/i.test(
        c.league,
      ) || /\b(women|frauen|femenin[oa]|f[eé]minines?|femminile|ladies)\b/i.test(c.clubName);
    const leagueIsWomen =
      /\b(women|wsl|feminina|femminile|f[eé]minines?|femenin[oa]|frauen|arkema|nwsl|dames|kvinnor|kwinnen|liga f)\b/i.test(
        leagueName,
      );
    const genderCountryClubs = countryClubs.filter((c) => isWomenClub(c) === leagueIsWomen);
    if (genderCountryClubs.length < 2) continue;

    const topTier = genderCountryClubs
      .filter((c) => isTopDivisionLeague(c.league) && !isYouthLeagueName(c.league))
      .sort((a, b) => b.reputation - a.reputation);
    const lowerTier = genderCountryClubs
      .filter((c) => !isTopDivisionLeague(c.league) && !isYouthLeagueName(c.league))
      .sort((a, b) => b.reputation - a.reputation);

    if (isSuperCupMonth && !usedSuperCupCountries.has(country) && topTier.length >= 2) {
      const sCupName = getSuperCupNameForLeague(leagueName, currentDate.year);
      if (sCupName && usedSuperCupCountries.size < 2) {
        usedSuperCupCountries.add(country);
        fixtures.push({
          id: uid("fix"),
          date: snapScoutDate(4, "WEEKEND"),
          competition: sCupName,
          competitionType: "DOMESTIC_CUP",
          region: topTier[0].region,
          homeClub: topTier[0].clubName,
          awayClub: topTier[1].clubName,
          venue: `${country} National Stadium`,
          travelCost: makeTravelCost(topTier[0].region, "DOMESTIC_CUP"),
          importance: "HIGH",
          attended: false,
          completed: false,
        });
      }
    }

    if (!isCupActive) continue;

    if (!usedCupCountries.has(country) && usedCupCountries.size < 4) {
      const home =
        lowerTier.length > 0
          ? lowerTier[hashSeed(country + currentDate.month + currentDate.day + "cup_h") % lowerTier.length]
          : genderCountryClubs[hashSeed(country + currentDate.month + "cup_h") % genderCountryClubs.length];
      const awayPool = (topTier.length > 0 ? topTier : genderCountryClubs).filter((c) => c.clubName !== home.clubName);
      if (awayPool.length > 0) {
        const away = awayPool[hashSeed(country + currentDate.month + currentDate.day + "cup_a") % awayPool.length];
        usedCupCountries.add(country);
        const cupName = getCupNameForLeague(leagueName, currentDate.year);
        fixtures.push({
          id: uid("fix"),
          date: snapScoutDate(3 + (usedCupCountries.size % 2) * 7, "MIDWEEK"),
          competition: cupName,
          competitionType: "DOMESTIC_CUP",
          region: home.region,
          homeClub: home.clubName,
          awayClub: away.clubName,
          venue: `${home.clubName} Stadium`,
          travelCost: makeTravelCost(home.region, "DOMESTIC_CUP"),
          importance: "MEDIUM",
          attended: false,
          completed: false,
        });
      }
    }

    if (!usedLeagueCupCountries.has(country) && usedLeagueCupCountries.size < 2) {
      const lCupName = getLeagueCupNameForLeague(leagueName, currentDate.year);
      if (lCupName && genderCountryClubs.length >= 4) {
        const hIdx = hashSeed(country + currentDate.month + "lcup_h") % genderCountryClubs.length;
        const aIdx = (hIdx + 1) % genderCountryClubs.length;
        const hClub = genderCountryClubs[hIdx];
        const aClub = genderCountryClubs[aIdx];
        if (hClub && aClub && hClub.clubName !== aClub.clubName) {
          usedLeagueCupCountries.add(country);
          fixtures.push({
            id: uid("fix"),
            date: snapScoutDate(4 + (usedLeagueCupCountries.size % 2) * 7, "MIDWEEK"),
            competition: lCupName,
            competitionType: "DOMESTIC_CUP",
            region: hClub.region,
            homeClub: hClub.clubName,
            awayClub: aClub.clubName,
            venue: `${hClub.clubName} Ground`,
            travelCost: makeTravelCost(hClub.region, "DOMESTIC_CUP"),
            importance: "MEDIUM",
            attended: false,
            completed: false,
          });
        }
      }
    }
  }

  // 3. Strictly Qualified Continental Competitions across ALL confederations (UEFA, CONMEBOL, AFC, CAF, CONCACAF)
  // Only genuine top-division, non-reserve, non-youth, high-reputation clubs from different nations compete on midweek European/continental nights!
  const pickContinentalPair = (
    regionClubs: ClubRecruitmentProfile[],
    minRep: number,
    seedTag: string,
    excludeNames: Set<string>,
  ): [ClubRecruitmentProfile, ClubRecruitmentProfile] | null => {
    const isWomenCompClub = (c: ClubRecruitmentProfile) =>
      /\b(women|wsl|feminina|femminile|f[eé]minines?|femenin[oa]|frauen|arkema|nwsl|dames|kvinnor|kwinnen|liga f)\b/i.test(
        c.league,
      ) || /\b(women|frauen|femenin[oa]|f[eé]minines?|femminile|ladies)\b/i.test(c.clubName);
    const qualified = regionClubs
      .filter(
        (c) =>
          !isWomenCompClub(c) &&
          !isReserveOrBTeam(c.clubName) &&
          !isYouthLeagueName(c.league) &&
          isTopDivisionLeague(c.league) &&
          c.reputation >= minRep &&
          !excludeNames.has(c.clubName),
      )
      .sort(
        (a, b) =>
          hashSeed(a.clubName + currentDate.month + currentDate.day + seedTag) -
          hashSeed(b.clubName + currentDate.month + currentDate.day + seedTag),
      );
    if (qualified.length < 2) return null;
    const home = qualified[0];
    const homeCountry = home.country || getCountryForLeague(home.league);
    const away = qualified.find((c) => (c.country || getCountryForLeague(c.league)) !== homeCountry) || qualified[1];
    excludeNames.add(home.clubName);
    excludeNames.add(away.clubName);
    return [home, away];
  };

  const usedContClubs = new Set<string>();

  // 3A. UEFA (Sep–May)
  const euroContSpecs = getContinentalCompetitionsForYear(currentDate.year, "EUROPE");
  const euroClubs = clubsByRegion.get("EUROPE") || [];
  if (euroContSpecs.length > 0 && currentDate.month !== 6 && currentDate.month !== 7 && currentDate.month !== 8) {
    const uclPair = pickContinentalPair(euroClubs, 84, "ucl", usedContClubs);
    if (uclPair) {
      fixtures.push({
        id: uid("fix"),
        date: snapScoutDate(3, "MIDWEEK"),
        competition: euroContSpecs[0].name,
        competitionType: "CONTINENTAL",
        region: "EUROPE",
        homeClub: uclPair[0].clubName,
        awayClub: uclPair[1].clubName,
        venue: `${uclPair[0].clubName} Arena`,
        travelCost: makeTravelCost("EUROPE", "CONTINENTAL"),
        importance: "ELITE",
        attended: false,
        completed: false,
      });
    }
    if (euroContSpecs[1]) {
      const uelPair = pickContinentalPair(euroClubs, 78, "uel", usedContClubs);
      if (uelPair) {
        fixtures.push({
          id: uid("fix"),
          date: snapScoutDate(4, "MIDWEEK"),
          competition: euroContSpecs[1].name,
          competitionType: "CONTINENTAL",
          region: "EUROPE",
          homeClub: uelPair[0].clubName,
          awayClub: uelPair[1].clubName,
          venue: `${uelPair[0].clubName} Stadium`,
          travelCost: makeTravelCost("EUROPE", "CONTINENTAL"),
          importance: "HIGH",
          attended: false,
          completed: false,
        });
      }
    }
  }

  // 3B. CONMEBOL (Copa Libertadores 1960+, Feb–Nov)
  const saContSpecs = getContinentalCompetitionsForYear(currentDate.year, "SOUTH_AMERICA");
  const saClubs = clubsByRegion.get("SOUTH_AMERICA") || [];
  if (saContSpecs.length > 0 && currentDate.year >= 1960 && currentDate.month >= 2 && currentDate.month <= 11) {
    const libPair = pickContinentalPair(saClubs, 76, "lib", usedContClubs);
    if (libPair) {
      fixtures.push({
        id: uid("fix"),
        date: snapScoutDate(5, "MIDWEEK"),
        competition: saContSpecs[0].name,
        competitionType: "CONTINENTAL",
        region: "SOUTH_AMERICA",
        homeClub: libPair[0].clubName,
        awayClub: libPair[1].clubName,
        venue: `${libPair[0].clubName} Stadium`,
        travelCost: makeTravelCost("SOUTH_AMERICA", "CONTINENTAL"),
        importance: "HIGH",
        attended: false,
        completed: false,
      });
    }
  }

  // 3C. AFC / CAF / CONCACAF Continental Ties (when era-active and scout covers those regions)
  const extraContRegions: Array<{
    region: ScoutRegionFocus;
    worldRegion: "ASIA" | "AFRICA" | "NORTH_AMERICA";
    minYear: number;
    minRep: number;
  }> = [
    { region: "ASIA", worldRegion: "ASIA", minYear: 1967, minRep: 70 },
    { region: "AFRICA", worldRegion: "AFRICA", minYear: 1964, minRep: 68 },
    { region: "NORTH_AMERICA", worldRegion: "NORTH_AMERICA", minYear: 1962, minRep: 70 },
  ];
  for (const cfg of extraContRegions) {
    if (currentDate.year < cfg.minYear || currentDate.month === 1 || currentDate.month === 12) continue;
    const rSpecs = getContinentalCompetitionsForYear(currentDate.year, cfg.worldRegion);
    const rClubs = clubsByRegion.get(cfg.region) || [];
    if (rSpecs.length === 0 || rClubs.length < 2) continue;
    const pair = pickContinentalPair(rClubs, cfg.minRep, cfg.region.toLowerCase(), usedContClubs);
    if (pair) {
      fixtures.push({
        id: uid("fix"),
        date: snapScoutDate(10, "MIDWEEK"),
        competition: rSpecs[0].name,
        competitionType: "CONTINENTAL",
        region: cfg.region,
        homeClub: pair[0].clubName,
        awayClub: pair[1].clubName,
        venue: `${pair[0].clubName} Stadium`,
        travelCost: makeTravelCost(cfg.region, "CONTINENTAL"),
        importance: "HIGH",
        attended: false,
        completed: false,
      });
    }
  }

  // 4. Youth / Academy Showcases (3 showcases per cycle—core scouting discovery ground!)
  const u21CountByClub = new Map<string, number>();
  for (const p of Object.values(players)) {
    if (p.age <= 21) {
      u21CountByClub.set(p.club, (u21CountByClub.get(p.club) || 0) + 1);
    }
  }
  const youthRichClubs = Object.values(clubProfiles)
    .map((c) => ({
      club: c,
      u21Count: u21CountByClub.get(c.clubName) || 0,
    }))
    .filter((x) => x.u21Count >= 2)
    .sort(
      (a, b) =>
        (scoutRegions.includes(b.club.region) ? 1 : 0) - (scoutRegions.includes(a.club.region) ? 1 : 0) ||
        hashSeed(a.club.clubName + currentDate.month + currentDate.day) -
          hashSeed(b.club.clubName + currentDate.month + currentDate.day),
    );

  if (youthRichClubs.length >= 6) {
    const isWomenClubY = (c: ClubRecruitmentProfile) =>
      /\b(women|wsl|feminina|femminile|f[eé]minines?|femenin[oa]|frauen|arkema|nwsl|dames|kvinnor|kwinnen|liga f)\b/i.test(
        c.league,
      ) || /\b(women|frauen|femenin[oa]|f[eé]minines?|femminile|ladies)\b/i.test(c.clubName);
    const youthMen = youthRichClubs.filter((x) => !isWomenClubY(x.club));
    const youthWomen = youthRichClubs.filter((x) => isWomenClubY(x.club));
    const youthPool = youthMen.length >= 6 ? youthMen : youthRichClubs;
    const youthFixtures = [
      { idxA: 0, idxB: 1, days: 2, name: currentDate.year >= 2013 ? "UEFA Youth League" : "European U19 Academy Cup" },
      { idxA: 2, idxB: 3, days: 6, name: "International U21 Prospect Cup" },
      { idxA: 4, idxB: 5, days: 11, name: "Regional U19 Academy Trials" },
    ];
    for (const yf of youthFixtures) {
      const cA = youthPool[yf.idxA]?.club;
      const cB = youthPool[yf.idxB]?.club;
      if (!cA || !cB || isWomenClubY(cA) !== isWomenClubY(cB)) continue;
      fixtures.push({
        id: uid("fix"),
        date: snapScoutDate(yf.days, "MIDWEEK"),
        competition: yf.name,
        competitionType: "YOUTH_TOURNAMENT",
        region: cA.region,
        homeClub: cA.clubName,
        awayClub: cB.clubName,
        venue: `${cA.clubName} Academy Complex`,
        travelCost: makeTravelCost(cA.region, "YOUTH_TOURNAMENT"),
        importance: "MEDIUM",
        attended: false,
        completed: false,
      });
    }
    if (youthWomen.length >= 2) {
      const wcA = youthWomen[0].club;
      const wcB = youthWomen[1].club;
      fixtures.push({
        id: uid("fix"),
        date: snapScoutDate(8, "MIDWEEK"),
        competition: "Women's U21 Elite Academy Showcase",
        competitionType: "YOUTH_TOURNAMENT",
        region: wcA.region,
        homeClub: wcA.clubName,
        awayClub: wcB.clubName,
        venue: `${wcA.clubName} Academy Complex`,
        travelCost: makeTravelCost(wcA.region, "YOUTH_TOURNAMENT"),
        importance: "MEDIUM",
        attended: false,
        completed: false,
      });
    }
  }

  // 5. Era-Matched International Fixtures (FIFA Windows: Mar, Jun, Jul, Sep, Oct, Nov)
  const intlSpecs = getInternationalTournamentsForYear(currentDate.year);
  if (
    currentDate.month === 9 ||
    currentDate.month === 10 ||
    currentDate.month === 11 ||
    currentDate.month === 3 ||
    currentDate.month === 6 ||
    currentDate.month === 7
  ) {
    const activeSummerTournament =
      (currentDate.month === 6 || currentDate.month === 7) && intlSpecs.length > 0 ? intlSpecs[0] : null;
    const intlName = activeSummerTournament
      ? activeSummerTournament.name
      : currentDate.year >= 2018 && (currentDate.month === 9 || currentDate.month === 10 || currentDate.month === 11)
        ? "UEFA Nations League"
        : "FIFA World Cup Qualifiers";

    const confed = activeSummerTournament?.confederation || "UEFA";
    const nationPools: Record<string, { region: ScoutRegionFocus; nations: string[] }> = {
      UEFA: { region: "EUROPE", nations: ["Spain", "France", "England", "Germany", "Portugal", "Netherlands", "Italy", "Croatia"] },
      CONMEBOL: { region: "SOUTH_AMERICA", nations: ["Argentina", "Brazil", "Uruguay", "Colombia", "Chile", "Ecuador"] },
      CAF: { region: "AFRICA", nations: ["Morocco", "Senegal", "Egypt", "Nigeria", "Ivory Coast", "Cameroon"] },
      AFC: { region: "ASIA", nations: ["Japan", "South Korea", "Iran", "Saudi Arabia", "Australia", "Qatar"] },
      CONCACAF: { region: "NORTH_AMERICA", nations: ["USA", "Mexico", "Canada", "Costa Rica", "Panama"] },
      FIFA: { region: "EUROPE", nations: ["Argentina", "France", "Brazil", "Spain", "England", "Germany", "Portugal", "Netherlands", "Morocco", "Japan"] },
    };
    const pool = nationPools[confed] || nationPools.FIFA;
    const idx = hashSeed(currentDate.year + "_" + currentDate.month + intlName) % pool.nations.length;
    const homeNation = pool.nations[idx];
    const awayNation = pool.nations[(idx + 1) % pool.nations.length];

    fixtures.push({
      id: uid("fix"),
      date: snapScoutDate(9, "WEEKEND"),
      competition: intlName,
      competitionType: "INTERNATIONAL",
      region: pool.region,
      homeClub: homeNation,
      awayClub: awayNation,
      venue: `${homeNation} National Stadium`,
      travelCost: makeTravelCost(pool.region, "INTERNATIONAL"),
      importance: "ELITE",
      attended: false,
      completed: false,
    });
  }

  return fixtures.sort((a, b) => compareDates(a.date, b.date));
}

// ============================================================================
// POSITION-BALANCED LINEUP BUILDER & TRUE TACTICAL MATCH ENGINE
// ============================================================================

export function getFixtureLineupCandidates(
  fixture: ScoutFixture,
  players: Record<string, ScoutWorldPlayer>,
): {
  homePlayers: ScoutWorldPlayer[];
  awayPlayers: ScoutWorldPlayer[];
  homeBench: ScoutWorldPlayer[];
  awayBench: ScoutWorldPlayer[];
} {
  const all = Object.values(players);

  const usedAcrossMatch = new Set<string>();

  const pickSquad = (teamName: string): { starters: ScoutWorldPlayer[]; bench: ScoutWorldPlayer[] } => {
    let squad: ScoutWorldPlayer[];
    if (fixture.competitionType === "INTERNATIONAL") {
      squad = all.filter(
        (p) => !usedAcrossMatch.has(p.id) && !p.injuryStatus?.injured && p.nationality.toLowerCase() === teamName.toLowerCase(),
      );
    } else if (fixture.competitionType === "YOUTH_TOURNAMENT") {
      const clubAll = all.filter((p) => !usedAcrossMatch.has(p.id) && !p.injuryStatus?.injured && p.club === teamName);
      const clubYouth = clubAll.filter((p) => p.age <= 22);
      squad = clubYouth.length >= 6 ? clubYouth : clubAll;
    } else {
      squad = all.filter((p) => !usedAcrossMatch.has(p.id) && !p.injuryStatus?.injured && p.club === teamName);
    }

    // If a club in an older save or during an injury crisis lacks a GK or 11 fit players,
    // first check if the club itself has an injured/reserve GK, then fill ONLY from same-league/lower-profile
    // squad players — NEVER pulling famous superstars from rival top clubs!
    const hasClubGk = squad.some((p) => p.position === "GK");
    if (!hasClubGk) {
      const ids = new Set(squad.map((p) => p.id));
      const ownClubSecondaryGk = squad.find((p) => p.secondaryPositions?.includes("GK"));
      if (!ownClubSecondaryGk) {
        const compLower = (fixture.competition || "").toLowerCase();
        const sameLeagueGk = all
          .filter(
            (p) =>
              p.position === "GK" &&
              !ids.has(p.id) &&
              !usedAcrossMatch.has(p.id) &&
              !p.injuryStatus?.injured &&
              ((p.league || "").toLowerCase() === compLower || p.region === fixture.region),
          )
          .sort((a, b) => a.marketValue - b.marketValue);
        if (sameLeagueGk[0]) {
          squad = [sameLeagueGk[0], ...squad];
        }
      }
    }

    if (squad.length < 11) {
      const ids = new Set(squad.map((p) => p.id));
      const compLower = (fixture.competition || "").toLowerCase();
      const sameLeagueReserves = all
        .filter(
          (p) =>
            !ids.has(p.id) &&
            !usedAcrossMatch.has(p.id) &&
            !p.injuryStatus?.injured &&
            (p.league || "").toLowerCase() === compLower &&
            p.club !== fixture.homeClub &&
            p.club !== fixture.awayClub &&
            (fixture.competitionType !== "YOUTH_TOURNAMENT" || p.age <= 22),
        )
        .sort((a, b) => a.marketValue - b.marketValue);
      const fallbackPool =
        sameLeagueReserves.length >= 11 - squad.length
          ? sameLeagueReserves
          : [
              ...sameLeagueReserves,
              ...all
                .filter(
                  (p) =>
                    !ids.has(p.id) &&
                    !usedAcrossMatch.has(p.id) &&
                    !p.injuryStatus?.injured &&
                    p.region === fixture.region &&
                    p.trueOvr <= 76 &&
                    p.marketValue <= 12 &&
                    !sameLeagueReserves.some((r) => r.id === p.id),
                )
                .sort((a, b) => a.marketValue - b.marketValue),
            ];
      squad = [...squad, ...fallbackPool.slice(0, 14 - squad.length)];
    }

    const ranker = (a: ScoutWorldPlayer, b: ScoutWorldPlayer) => {
      // Strongly prefer genuine club players over any emergency reserve call-ups
      const aOwn = a.club === teamName ? 1 : 0;
      const bOwn = b.club === teamName ? 1 : 0;
      if (aOwn !== bOwn) return bOwn - aOwn;
      if (fixture.competitionType === "YOUTH_TOURNAMENT") {
        return a.age - b.age || b.trueOvr - a.trueOvr;
      }
      const aScore = a.trueOvr + ((a.form ?? 6.8) - 6.8) * 3;
      const bScore = b.trueOvr + ((b.form ?? 6.8) - 6.8) * 3;
      return bScore - aScore;
    };

    // Pick position-balanced XI: 1 GK, 4 DEF, 3 MID, 3 ATT/WING
    const remaining = [...squad].sort(ranker);
    const chosen: ScoutWorldPlayer[] = [];
    const takeWhere = (pred: (p: ScoutWorldPlayer) => boolean, count: number) => {
      for (let i = 0; i < count; i++) {
        const idx = remaining.findIndex(pred);
        if (idx === -1) break;
        chosen.push(remaining.splice(idx, 1)[0]);
      }
    };

    takeWhere((p) => p.position === "GK", 1);
    takeWhere((p) => p.position === "CB", 2);
    takeWhere((p) => p.position === "LB" || p.position === "RB", 2);
    takeWhere((p) => ["CDM", "CM", "CAM"].includes(p.position), 3);
    takeWhere((p) => ["LW", "RW", "ST", "CF"].includes(p.position), 3);

    while (chosen.length < 11 && remaining.length > 0) {
      chosen.push(remaining.shift()!);
    }

    const posOrder: Record<string, number> = {
      GK: 0,
      RB: 1,
      CB: 2,
      LB: 3,
      CDM: 4,
      CM: 5,
      CAM: 6,
      RW: 7,
      LW: 8,
      CF: 9,
      ST: 10,
    };
    chosen.sort((a, b) => (posOrder[a.position] ?? 5) - (posOrder[b.position] ?? 5));

    // Bench favors own-club young prospects & attackers for exciting 2nd-half cameos
    const bench = remaining
      .filter((p) => p.position !== "GK")
      .sort((a, b) => {
        const aOwn = a.club === teamName ? 1 : 0;
        const bOwn = b.club === teamName ? 1 : 0;
        if (aOwn !== bOwn) return bOwn - aOwn;
        return a.age - b.age || b.truePotential - a.truePotential;
      })
      .slice(0, 3);

    for (const p of chosen) usedAcrossMatch.add(p.id);
    for (const p of bench) usedAcrossMatch.add(p.id);

    return { starters: chosen, bench };
  };

  const home = pickSquad(fixture.homeClub);
  const away = pickSquad(fixture.awayClub);

  return {
    homePlayers: home.starters,
    awayPlayers: away.starters,
    homeBench: home.bench,
    awayBench: away.bench,
  };
}

function canonicalFixtureToScoutMatchResult(
  cf: CanonicalFixture,
  fixture: ScoutFixture,
  initialFocusIds: string[],
  fallbackResult?: ScoutMatchResult,
): ScoutMatchResult {
  const homeGoals = cf.homeGoals ?? fallbackResult?.homeGoals ?? 0;
  const awayGoals = cf.awayGoals ?? fallbackResult?.awayGoals ?? 0;

  if (cf.homeLineup && cf.awayLineup && cf.homeLineup.length > 0 && cf.awayLineup.length > 0) {
    const allSorted = [...cf.homeLineup, ...cf.awayLineup].sort((a, b) => b.rating - a.rating);
    const standoutPlayerIds = allSorted.slice(0, 4).map((p) => p.playerId);
    const events = cf.events || [];
    const notableMoments = events
      .filter((e) => e.type === "GOAL" || e.type === "BIG_CHANCE" || e.type === "CARD")
      .slice(0, 6)
      .map((e) => `${e.minute}' ${e.description}`);

    return {
      homeGoals,
      awayGoals,
      homePossession: cf.homePossession ?? 50,
      awayPossession: cf.awayPossession ?? 50,
      homeShots: cf.homeShots ?? Math.max(homeGoals + 3, 8),
      awayShots: cf.awayShots ?? Math.max(awayGoals + 3, 7),
      homeShotsOnTarget: cf.homeShotsOnTarget ?? Math.max(homeGoals + 1, 3),
      awayShotsOnTarget: cf.awayShotsOnTarget ?? Math.max(awayGoals + 1, 2),
      homeXG: cf.homeXG ?? Number((homeGoals * 0.9 + 0.35).toFixed(2)),
      awayXG: cf.awayXG ?? Number((awayGoals * 0.9 + 0.35).toFixed(2)),
      manOfTheMatchId: allSorted[0]?.playerId,
      homeLineup: cf.homeLineup,
      awayLineup: cf.awayLineup,
      events,
      tacticalObservations: cf.tacticalObservations || [
        `${fixture.homeClub} and ${fixture.awayClub} contested an authoritative fixture in ${fixture.competition}.`,
      ],
      notableMoments,
      standoutPlayerIds,
      focusedPlayerIds: initialFocusIds,
      engineSource: "UNIFIED_TACTICAL_MATCH_ENGINE",
      postMatchSummary: `${fixture.homeClub} ${homeGoals}–${awayGoals} ${fixture.awayClub} (${fixture.competition})`,
    };
  }

  if (fallbackResult) {
    return {
      ...fallbackResult,
      homeGoals,
      awayGoals,
      homeXG: cf.homeXG ?? fallbackResult.homeXG,
      awayXG: cf.awayXG ?? fallbackResult.awayXG,
      postMatchSummary: `${fixture.homeClub} ${homeGoals}–${awayGoals} ${fixture.awayClub} (${fixture.competition})`,
    };
  }

  return {
    homeGoals,
    awayGoals,
    homeXG: cf.homeXG ?? 1.1,
    awayXG: cf.awayXG ?? 0.9,
    homeLineup: [],
    awayLineup: [],
    events: [],
    tacticalObservations: [],
    notableMoments: [],
    standoutPlayerIds: [],
    focusedPlayerIds: initialFocusIds,
    engineSource: "UNIFIED_TACTICAL_MATCH_ENGINE",
    postMatchSummary: `${fixture.homeClub} ${homeGoals}–${awayGoals} ${fixture.awayClub} (${fixture.competition})`,
  };
}

export function simulateScoutFixtureMatch(
  save: ScoutCareerSave,
  fixtureId: string,
  initialFocusIds: string[] = [],
): ScoutMatchResult {
  const fixture = save.fixtures.find((f) => f.id === fixtureId);
  if (!fixture) {
    throw new Error("Fixture not found");
  }
  // STRICT FIXTURE INTEGRITY: Never simulate a completed fixture twice
  if (fixture.completed && fixture.result) {
    return fixture.result;
  }

  const universeId = save.sharedUniverseId || DEFAULT_SHARED_UNIVERSE_ID;
  if (save.playerPoolMode !== "GENERATED_WORLD") {
    const canonFixture = getOrCommitAuthoritativeFixture(universeId, {
      fixtureId: fixture.scheduleFixtureId,
      league: fixture.competition,
      homeClub: fixture.homeClub,
      awayClub: fixture.awayClub,
      date: fixture.date,
      focusPlayerIds: initialFocusIds,
    });
    if (canonFixture && canonFixture.played) {
      if (canonFixture.homeLineup && canonFixture.awayLineup && canonFixture.homeLineup.length > 0) {
        return canonicalFixtureToScoutMatchResult(canonFixture, fixture, initialFocusIds);
      }
      // Background fast-sim already determined authoritative scoreline; align lineup simulation with authoritative score
      const { homePlayers, awayPlayers, homeBench, awayBench } = getFixtureLineupCandidates(
        fixture,
        save.players,
      );
      const fallback = buildLayeredFixtureMatchResult(
        fixture,
        homePlayers,
        awayPlayers,
        homeBench,
        awayBench,
        save.clubProfiles[fixture.homeClub],
        save.clubProfiles[fixture.awayClub],
        save.currentDate.year,
        initialFocusIds,
      );
      return canonicalFixtureToScoutMatchResult(canonFixture, fixture, initialFocusIds, fallback);
    }
  }

  const { homePlayers, awayPlayers, homeBench, awayBench } = getFixtureLineupCandidates(
    fixture,
    save.players,
  );
  const homeClubProf = save.clubProfiles[fixture.homeClub];
  const awayClubProf = save.clubProfiles[fixture.awayClub];

  return buildLayeredFixtureMatchResult(
    fixture,
    homePlayers,
    awayPlayers,
    homeBench,
    awayBench,
    homeClubProf,
    awayClubProf,
    save.currentDate.year,
    initialFocusIds,
  );
}

export function finalizeAttendedFixture(
  save: ScoutCareerSave,
  fixtureId: string,
  baseResult: ScoutMatchResult,
  finalFocusedPlayerIds: string[],
  focusLens: ScoutMatchFocusLens = "BALANCED",
  liveScoutNotes: Record<string, string> = {},
  remoteObservation: boolean = false,
  positionGroupFocus: ScoutMatchResult["positionGroupFocus"] = "ALL",
): { updatedSave: ScoutCareerSave; fixture: ScoutFixture; generatedReports: ScoutObservationReport[] } {
  const fixture = save.fixtures.find((f) => f.id === fixtureId);
  if (!fixture) {
    throw new Error("Fixture not found");
  }
  // STRICT FIXTURE IDEMPOTENCY: Never double-count standings, player stats, or reports for an already-completed fixture
  if (fixture.completed && fixture.result) {
    return { updatedSave: save, fixture, generatedReports: [] };
  }

  const maxSlots = remoteObservation ? 2 : 4;
  const uniqueFocusIds = Array.from(new Set(finalFocusedPlayerIds)).slice(0, maxSlots);
  const result: ScoutMatchResult = {
    ...baseResult,
    focusedPlayerIds: uniqueFocusIds,
    positionGroupFocus,
    focusLens,
    engineSource: baseResult.engineSource || "UNIFIED_TACTICAL_MATCH_ENGINE",
    observationMode: remoteObservation ? "REMOTE_VIDEO" : "LIVE_ATTENDANCE",
    postMatchSummary: `${fixture.homeClub} ${baseResult.homeGoals}–${baseResult.awayGoals} ${fixture.awayClub} (${fixture.competition}) · xG ${(baseResult.homeXG ?? 0).toFixed(2)}–${(baseResult.awayXG ?? 0).toFixed(2)} · ${remoteObservation ? "Remote Video" : "Live Stadium"} · ${uniqueFocusIds.length} focused dossier(s) filed.`,
  };

  const updatedFixture: ScoutFixture = {
    ...fixture,
    attended: true,
    completed: true,
    result,
  };

  const nextPlayers = { ...save.players };
  const nextKnowledge = { ...save.knowledge };
  const generatedReports: ScoutObservationReport[] = [];
  let newDiscoveries = 0;
  let lowerLeagueNewDiscoveries = 0;
  let wonderkidsFound = 0;

  const allLineup = [...result.homeLineup, ...result.awayLineup].sort((a, b) => b.rating - a.rating);
  const playersToScout = new Set<string>([
    ...uniqueFocusIds,
    ...result.standoutPlayerIds.slice(0, remoteObservation ? 1 : 3),
  ]);
  // Position Group Focus: allow observing an entire tactical unit (GK & Defense, Midfield, Attack & Wing, or U21 Prospects)
  if (positionGroupFocus && positionGroupFocus !== "ALL") {
    const matchesGroup = (l: MatchLineupPlayer) =>
      positionGroupFocus === "DEFENSE_GK"
        ? ["GK", "CB", "LB", "RB", "LWB", "RWB"].includes(l.position)
        : positionGroupFocus === "MIDFIELD"
          ? ["CDM", "CM", "CAM", "LM", "RM"].includes(l.position)
          : positionGroupFocus === "ATTACK_WING"
            ? ["LW", "RW", "ST", "CF"].includes(l.position)
            : l.age <= 21;
    allLineup
      .filter(matchesGroup)
      .slice(0, remoteObservation ? 2 : 5)
      .forEach((l) => playersToScout.add(l.playerId));
  }
  // Also auto-log up to 2 U21 prospects who featured on the pitch (including youth subs!)
  allLineup
    .filter((l) => l.age <= 21)
    .slice(0, remoteObservation ? 1 : 2)
    .forEach((l) => playersToScout.add(l.playerId));

  for (const lp of allLineup) {
    const wp = nextPlayers[lp.playerId];
    if (!wp) continue;
    const nextApps = wp.seasonApps + 1;
    const nextAvg = Number(((wp.avgMatchRating * wp.seasonApps + lp.rating) / nextApps).toFixed(2));
    const prevForm = wp.form ?? wp.avgMatchRating;
    const nextForm = Number(clamp(prevForm * 0.62 + lp.rating * 0.38, 4.8, 9.6).toFixed(2));
    const isHomePlayer = result.homeLineup.some((h) => h.playerId === lp.playerId);
    const conceded = isHomePlayer ? result.awayGoals : result.homeGoals;
    const cleanSheetAdd = conceded === 0 && ["GK", "CB", "LB", "RB"].includes(lp.position) ? 1 : 0;
    const oppName = isHomePlayer ? fixture.awayClub : fixture.homeClub;
    const prevPassAcc = wp.seasonPassAccuracy || lp.passAccuracy || 78;
    const nextPassAcc = Math.round((prevPassAcc * wp.seasonApps + (lp.passAccuracy || 78)) / nextApps);

    const recentMatch: PlayerRecentMatch = {
      dateLabel: `${MONTH_NAMES[clamp(fixture.date.month - 1, 0, 11)]} ${fixture.date.day}`,
      opponent: `${isHomePlayer ? "vs" : "@"} ${oppName}`,
      competition: fixture.competition,
      score: `${result.homeGoals}-${result.awayGoals}`,
      minutes: lp.minutesPlayed,
      goals: lp.goals,
      assists: lp.assists,
      xg: lp.xg || 0,
      xa: lp.xa || 0,
      keyPasses: lp.keyPasses || 0,
      tackles: (lp.tacklesWon || 0) + (lp.interceptions || 0),
      dribbles: lp.dribbles || 0,
      saves: lp.saves || 0,
      passAccuracy: lp.passAccuracy || 78,
      rating: lp.rating,
      scoutedLive: !remoteObservation,
    };

    const shouldStoreMatchLog =
      !remoteObservation ||
      playersToScout.has(lp.playerId) ||
      Boolean(nextKnowledge[lp.playerId]) ||
      uniqueFocusIds.includes(lp.playerId) ||
      save.shortlist.some((s) => s.playerId === lp.playerId);

    nextPlayers[lp.playerId] = {
      ...wp,
      seasonApps: nextApps,
      seasonGoals: wp.seasonGoals + lp.goals,
      seasonAssists: wp.seasonAssists + lp.assists,
      seasonCleanSheets: (wp.seasonCleanSheets || 0) + cleanSheetAdd,
      seasonMinutes: (wp.seasonMinutes || 0) + lp.minutesPlayed,
      seasonXG: Number(((wp.seasonXG || 0) + (lp.xg || 0)).toFixed(2)),
      seasonXA: Number(((wp.seasonXA || 0) + (lp.xa || 0)).toFixed(2)),
      seasonShots: (wp.seasonShots || 0) + (lp.shots || 0),
      seasonKeyPasses: (wp.seasonKeyPasses || 0) + (lp.keyPasses || 0),
      seasonTackles: (wp.seasonTackles || 0) + (lp.tacklesWon || 0),
      seasonInterceptions: (wp.seasonInterceptions || 0) + (lp.interceptions || 0),
      seasonDribbles: (wp.seasonDribbles || 0) + (lp.dribbles || 0),
      seasonPassAccuracy: nextPassAcc,
      avgMatchRating: nextAvg,
      form: nextForm,
      recentMatchLog: shouldStoreMatchLog
        ? [recentMatch, ...(wp.recentMatchLog || [])].slice(0, 4)
        : wp.recentMatchLog || [],
      hasMadeSeniorDebut: true,
    };

    // Match Focus Lens expands live scouting reach to matching roles
    const lensMatches =
      (focusLens === "FINAL_THIRD" && ["ST", "CF", "LW", "RW", "CAM"].includes(lp.position)) ||
      (focusLens === "DEFENSIVE_STRUCTURE" && ["GK", "CB", "LB", "RB", "CDM"].includes(lp.position)) ||
      (focusLens === "BALL_PROGRESSION" && ["CDM", "CM", "CAM", "LB", "RB", "CB"].includes(lp.position)) ||
      (focusLens === "YOUTH_MENTALITY" && lp.age <= 21);

    const liveNote = liveScoutNotes[lp.playerId]?.trim();
    if (playersToScout.has(lp.playerId) || Boolean(liveNote) || (!remoteObservation && lensMatches && lp.rating >= 7.1)) {
      const wasKnown = Boolean(nextKnowledge[lp.playerId]);
      const isFocused = uniqueFocusIds.includes(lp.playerId);
      const obsDelta = remoteObservation
        ? isFocused
          ? 1
          : 1
        : isFocused
          ? lensMatches
            ? 3
            : 2
          : lensMatches
            ? 2
            : 1;
      const { knowledge, report } = computePlayerKnowledge(
        nextPlayers[lp.playerId],
        nextKnowledge[lp.playerId],
        save.profile,
        fixture.date,
        remoteObservation
          ? "COMPETITION_SCOUTING"
          : fixture.competitionType === "YOUTH_TOURNAMENT"
            ? "YOUTH_TOURNAMENT"
            : "MATCH_ATTENDANCE",
        obsDelta,
        save.profile.name,
        SCOUT_RANK_META[save.profile.rank].shortLabel,
        `${fixture.homeClub} ${result.homeGoals}-${result.awayGoals} ${fixture.awayClub} (${fixture.competition}${remoteObservation ? " · Video" : ""})`,
        lp.rating,
      );
      if (liveNote) {
        const stamped = `[${formatScoutDate(fixture.date)} · ${fixture.homeClub} vs ${fixture.awayClub}] ${liveNote}`;
        report.tacticalNotes = `${report.tacticalNotes} Live Scout Tag: ${liveNote}.`;
        knowledge.personalNotes = knowledge.personalNotes
          ? `${stamped}\n${knowledge.personalNotes}`
          : stamped;
      }
      nextKnowledge[lp.playerId] = knowledge;
      generatedReports.push(report);
      if (!wasKnown) {
        newDiscoveries += 1;
        const pDiv = wp.divisionLevel ?? inferDivisionLevel(wp.league, wp.club);
        if (pDiv >= 2) lowerLeagueNewDiscoveries += 1;
        if (wp.age <= 21 && wp.truePotential >= 84) wonderkidsFound += 1;
      }
    }
  }

  // Deduct travel cost from travelBudget first, then personalFunds (0 for Remote Video)
  const effectiveCost = remoteObservation
    ? 0
    : save.profile.specializations.includes("EMERGING_MARKETS") && fixture.region !== "EUROPE"
      ? Math.round(fixture.travelCost * 0.72)
      : fixture.travelCost;

  let nextTravelBudget = save.profile.travelBudget;
  let nextPersonalFunds = save.profile.personalFunds;
  if (nextTravelBudget >= effectiveCost) {
    nextTravelBudget -= effectiveCost;
  } else {
    const rem = effectiveCost - nextTravelBudget;
    nextTravelBudget = 0;
    nextPersonalFunds = Math.max(0, nextPersonalFunds - rem);
  }

  const xpGain = (remoteObservation ? 12 : 22) + uniqueFocusIds.length * (remoteObservation ? 4 : 8) + newDiscoveries * 5;
  const repBump = !remoteObservation && newDiscoveries >= 3 ? 1 : 0;

  // Gradually evolve scout's 8 individual attributes based on observation lens & real live scouting
  const prevSkills = getEffectiveScoutAttributes(save.profile);
  const nextSkills: ScoutSkillAttributes = {
    ...prevSkills,
    experienceRating: clamp(prevSkills.experienceRating + (remoteObservation ? 0 : 1), 35, 99),
    playerKnowledge: clamp(prevSkills.playerKnowledge + (newDiscoveries >= 2 ? 1 : 0), 35, 99),
    tacticalKnowledge: clamp(
      prevSkills.tacticalKnowledge + (!remoteObservation && focusLens !== "BALANCED" ? 1 : 0),
      35,
      99,
    ),
    technicalAssessment: clamp(
      prevSkills.technicalAssessment + (focusLens === "BALL_PROGRESSION" || focusLens === "FINAL_THIRD" ? 1 : 0),
      35,
      99,
    ),
    mentalAssessment: clamp(
      prevSkills.mentalAssessment + (focusLens === "YOUTH_MENTALITY" || focusLens === "DEFENSIVE_STRUCTURE" ? 1 : 0),
      35,
      99,
    ),
    physicalAssessment: clamp(
      prevSkills.physicalAssessment + (focusLens === "DEFENSIVE_STRUCTURE" ? 1 : 0),
      35,
      99,
    ),
    potentialJudgment: clamp(
      prevSkills.potentialJudgment + (wonderkidsFound > 0 ? 1 : 0),
      35,
      99,
    ),
    regionalKnowledge: clamp(
      prevSkills.regionalKnowledge + (!remoteObservation && save.profile.preferredRegions.includes(fixture.region) ? 1 : 0),
      35,
      99,
    ),
  };

  const nextProfile: ScoutProfile = {
    ...save.profile,
    scoutAttributes: nextSkills,
    travelBudget: nextTravelBudget,
    personalFunds: nextPersonalFunds,
    careerXp: save.profile.careerXp + xpGain,
    reputation: clamp(save.profile.reputation + repBump, 1, 100),
    lowerLeagueReputation: clamp(
      (save.profile.lowerLeagueReputation ?? Math.max(10, save.profile.reputation - 5)) +
        (lowerLeagueNewDiscoveries > 0 ? Math.min(4, lowerLeagueNewDiscoveries * 2) : 0),
      1,
      100,
    ),
    lowerLeagueDiscoveries: (save.profile.lowerLeagueDiscoveries ?? 0) + lowerLeagueNewDiscoveries,
    reportQualityScore: clamp(
      save.profile.reportQualityScore + (uniqueFocusIds.length > 0 ? 1 : 0),
      30,
      99,
    ),
  };

  const nextDate =
    compareDates(fixture.date, save.currentDate) > 0 ? fixture.date : addDays(save.currentDate, 1);

  const nextWorldSchedule =
    updatedFixture.result && save.worldSchedule
      ? commitAttendedResultToSchedule(
          save.worldSchedule,
          updatedFixture.competition,
          updatedFixture.homeClub,
          updatedFixture.awayClub,
          updatedFixture.result.homeGoals,
          updatedFixture.result.awayGoals,
          updatedFixture.result.homeXG,
          updatedFixture.result.awayXG,
          updatedFixture.scheduleFixtureId,
        )
      : save.worldSchedule;

  const nextStandings = nextWorldSchedule
    ? nextWorldSchedule.standings
    : recordAttendedFixtureInStandings(save.leagueStandings, updatedFixture);
  const nextClubProfiles = nextStandings
    ? syncClubObjectivesFromStandings(save.clubProfiles, nextStandings)
    : save.clubProfiles;

  let updatedSave: ScoutCareerSave = {
    ...save,
    updatedAt: Date.now(),
    currentDate: nextDate,
    seasonLabel: getSeasonLabel(nextDate),
    windowPhase: getTransferWindowPhase(nextDate),
    profile: nextProfile,
    players: nextPlayers,
    clubProfiles: nextClubProfiles,
    leagueStandings: nextStandings,
    worldSchedule: nextWorldSchedule,
    knowledge: nextKnowledge,
    fixtures: save.fixtures.map((f) => (f.id === fixtureId ? updatedFixture : f)),
    stats: {
      ...save.stats,
      matchesAttended: save.stats.matchesAttended + 1,
      playersDiscovered: Object.keys(nextKnowledge).length,
      reportsAuthored: save.stats.reportsAuthored + generatedReports.length,
      wonderkidsFound: save.stats.wonderkidsFound + wonderkidsFound,
    },
  };

  updatedSave = evaluateCareerProgression(updatedSave);

  if (save.playerPoolMode !== "GENERATED_WORLD") {
    getOrCommitAuthoritativeFixture(save.sharedUniverseId || DEFAULT_SHARED_UNIVERSE_ID, {
      fixtureId: fixture.scheduleFixtureId,
      league: fixture.competition,
      homeClub: fixture.homeClub,
      awayClub: fixture.awayClub,
      date: fixture.date,
      attended: !remoteObservation,
      focusPlayerIds: uniqueFocusIds,
    });
  }

  return { updatedSave, fixture: updatedFixture, generatedReports };
}

export function attendFixtureAndScout(
  save: ScoutCareerSave,
  fixtureId: string,
  focusedPlayerIds: string[],
): { updatedSave: ScoutCareerSave; fixture: ScoutFixture; generatedReports: ScoutObservationReport[] } {
  const result = simulateScoutFixtureMatch(save, fixtureId, focusedPlayerIds);
  return finalizeAttendedFixture(save, fixtureId, result, focusedPlayerIds);
}

// ============================================================================
// DISCOVERY, WATCHLIST & PERSONAL FOLLOW-UPS
// ============================================================================

export function scoutPlayerDirectly(
  save: ScoutCareerSave,
  playerId: string,
  source: ScoutDiscoverySource = "DATABASE_RESEARCH",
): ScoutCareerSave {
  const player = save.players[playerId];
  if (!player) return save;

  const cost = source === "DATABASE_RESEARCH" ? 120 : 280;
  const wasKnown = Boolean(save.knowledge[playerId]);

  const { knowledge } = computePlayerKnowledge(
    player,
    save.knowledge[playerId],
    save.profile,
    save.currentDate,
    source,
    1,
    save.profile.name,
    SCOUT_RANK_META[save.profile.rank].shortLabel,
  );

  let travelBudget = save.profile.travelBudget;
  let personalFunds = save.profile.personalFunds;
  if (travelBudget >= cost) travelBudget -= cost;
  else {
    const rem = cost - travelBudget;
    travelBudget = 0;
    personalFunds = Math.max(0, personalFunds - rem);
  }

  const nextKnowledge = { ...save.knowledge, [playerId]: knowledge };

  return {
    ...save,
    updatedAt: Date.now(),
    profile: {
      ...save.profile,
      travelBudget,
      personalFunds,
      careerXp: save.profile.careerXp + 6,
    },
    knowledge: nextKnowledge,
    stats: {
      ...save.stats,
      playersDiscovered: Object.keys(nextKnowledge).length,
      reportsAuthored: save.stats.reportsAuthored + 1,
      wonderkidsFound:
        save.stats.wonderkidsFound + (!wasKnown && player.age <= 21 && player.truePotential >= 84 ? 1 : 0),
    },
  };
}

export function scoutCompetitionBatch(
  save: ScoutCareerSave,
  leagueName: string,
  focus: "ALL" | "U21" | "BARGAINS" | "EXPIRING",
): { updatedSave: ScoutCareerSave; discoveredIds: string[] } {
  const candidates = Object.values(save.players).filter((p) => {
    if (leagueName !== "ALL" && p.league !== leagueName) return false;
    if (focus === "U21" && p.age > 21) return false;
    if (focus === "BARGAINS" && p.marketValue > 15) return false;
    if (focus === "EXPIRING" && p.contractYearsLeft > 1) return false;
    return true;
  });

  // Prioritize unknown or low-stage players
  candidates.sort((a, b) => {
    const aKnown = save.knowledge[a.id]?.knowledgeStage ?? 0;
    const bKnown = save.knowledge[b.id]?.knowledgeStage ?? 0;
    if (aKnown !== bKnown) return aKnown - bKnown;
    return b.truePotential - a.truePotential;
  });

  const picked = candidates.slice(0, 4);
  if (picked.length === 0) return { updatedSave: save, discoveredIds: [] };

  let nextSave = save;
  for (const p of picked) {
    nextSave = scoutPlayerDirectly(nextSave, p.id, "COMPETITION_SCOUTING");
  }

  return { updatedSave: nextSave, discoveredIds: picked.map((p) => p.id) };
}

export function togglePlayerWatchlist(save: ScoutCareerSave, playerId: string): ScoutCareerSave {
  const existing = save.knowledge[playerId];
  if (!existing) return save;

  const watched = !existing.watched;
  const timeline = [...existing.watchTimeline];
  if (watched) {
    timeline.unshift({
      id: uid("wt"),
      date: save.currentDate,
      category: "REPORT",
      headline: "Added to Personal Watchlist",
      detail: "Long-term monitoring enabled for development, transfers, contracts, and injuries.",
    });
  }

  return {
    ...save,
    updatedAt: Date.now(),
    knowledge: {
      ...save.knowledge,
      [playerId]: {
        ...existing,
        watched,
        watchTimeline: timeline.slice(0, 20),
      },
    },
  };
}

export function schedulePlayerFollowUp(
  save: ScoutCareerSave,
  playerId: string,
  daysAhead: number,
): ScoutCareerSave {
  const existing = save.knowledge[playerId];
  const player = save.players[playerId];
  if (!existing || !player) return save;

  const followDate = addDays(save.currentDate, daysAhead);
  const calEvent: ScoutCalendarEvent = {
    id: uid("cal"),
    date: followDate,
    type: "FOLLOW_UP",
    title: `Follow-Up: ${player.name}`,
    detail: `Scheduled reassessment for ${player.name} (${player.position}, ${player.club}).`,
  };

  return {
    ...save,
    updatedAt: Date.now(),
    knowledge: {
      ...save.knowledge,
      [playerId]: {
        ...existing,
        watched: true,
        nextFollowUpDate: followDate,
      },
    },
    calendarEvents: [...save.calendarEvents, calEvent].sort((a, b) => compareDates(a.date, b.date)),
  };
}

export function updatePlayerPersonalNote(
  save: ScoutCareerSave,
  playerId: string,
  note: string,
): ScoutCareerSave {
  const existing = save.knowledge[playerId];
  if (!existing) return save;
  return {
    ...save,
    updatedAt: Date.now(),
    knowledge: {
      ...save.knowledge,
      [playerId]: {
        ...existing,
        personalNotes: note,
      },
    },
  };
}

// ============================================================================
// CLUB ASSIGNMENTS & RECRUITMENT EVALUATION
// ============================================================================

export function generateClubAssignment(
  club: ClubRecruitmentProfile,
  currentDate: ScoutDate,
  existingAssignments: RecruitmentAssignment[],
): RecruitmentAssignment {
  const activePositions = new Set(
    existingAssignments.filter((a) => a.status === "ACTIVE").map((a) => a.targetPosition),
  );
  const need =
    club.priorityNeeds.find((n) => !activePositions.has(n.position)) || club.priorityNeeds[0];

  const divLevel = club.divisionLevel ?? inferDivisionLevel(club.league, club.clubName);
  const seed = hashSeed(`${club.clubName}_${currentDate.year}_${currentDate.month}_${existingAssignments.length}`);
  const deadlineDays = need.urgency === "CRITICAL" ? 28 : need.urgency === "HIGH" ? 42 : 56;

  // Lower-league, emerging-market & club-philosophy tailored assignment templates
  const isLowerLeagueClub = divLevel >= 2 || club.tier >= 3;
  let title = `${need.position} Recruitment Brief — ${need.urgency === "CRITICAL" ? "Urgent" : "Priority"}`;
  let desiredProfile = need.roleProfile;
  let minAge = club.recruitmentPhilosophy === "YOUTH_DEVELOPMENT" ? 17 : 18;
  let maxAge = need.maxAge;
  let budgetMax = need.maxFee;
  let preferredRegions: ScoutRegionFocus[] =
    club.geographicCoverage && club.geographicCoverage.length > 0
      ? [...club.geographicCoverage]
      : club.tier <= 2
        ? Array.from(new Set([club.region, "EUROPE", "SOUTH_AMERICA"]))
        : [club.region];
  let preferredCompetitions: string[] = [club.league];

  const briefFlavor = seed % 5;
  if (isLowerLeagueClub && briefFlavor === 0) {
    title = `Affordable ${need.position} in 2nd–4th Divisions`;
    desiredProfile = `Cost-effective ${need.roleProfile} from lower divisions or reserve squads`;
    budgetMax = Number(Math.max(0.5, Math.min(need.maxFee, club.transferBudget * 0.45)).toFixed(1));
    preferredCompetitions = ["League One", "League Two", "3. Liga", "Primera Federación", "Serie C", "Championnat National"];
  } else if (club.recruitmentPhilosophy === "YOUTH_DEVELOPMENT" || briefFlavor === 1) {
    const marketRegion: ScoutRegionFocus =
      club.tier <= 2 && seed % 2 === 0 ? "SOUTH_AMERICA" : "EASTERN_EUROPE";
    title = `U21 High-Ceiling ${need.position} (${REGION_META[marketRegion].short})`;
    desiredProfile = `Promising U21 ${need.roleProfile} with strong resale trajectory`;
    minAge = 16;
    maxAge = 21;
    preferredRegions = Array.from(new Set([marketRegion, club.region]));
    preferredCompetitions =
      marketRegion === "SOUTH_AMERICA"
        ? ["Brasileirão", "Série B", "Primera División", "Primera Nacional"]
        : ["Ekstraklasa", "HNL", "SuperLiga", "Czech First League", "2nd/3rd Divisions"];
  } else if (club.promotionRelegationStatus === "PROMOTED" || briefFlavor === 2) {
    title = `Promotion-Ready ${need.position} Leader`;
    desiredProfile = `Experienced ${need.roleProfile} outperforming current division level`;
    minAge = 24;
    maxAge = 32;
    preferredCompetitions = [club.league, "2nd & 3rd Divisions"];
  } else if (briefFlavor === 3) {
    title = `Expiring-Contract ${need.position} Market Opportunity`;
    desiredProfile = `Low-fee or free-transfer ${need.roleProfile} entering final contract year`;
    budgetMax = Number(Math.max(0.4, need.maxFee * 0.65).toFixed(1));
  }

  const keyTraits =
    need.position === "GK"
      ? ["Shot-stopping", "Distribution", "Command of Box"]
      : ["CB", "CDM"].includes(need.position)
        ? ["Defensive IQ", "Aerial Presence", "Press Resistance"]
        : ["LB", "RB", "LW", "RW"].includes(need.position)
          ? ["Pace & Stamina", "Final-Third Delivery", "1v1 Dribbling"]
          : ["ST", "CF"].includes(need.position)
            ? ["Clinical Finishing", "Off-Ball Movement", "Composure"]
            : ["Progressive Passing", "Vision", "Work Rate"];

  return {
    id: uid("asg"),
    clubName: club.clubName,
    issuedBy: club.sportingDirector,
    title,
    targetPosition: need.position,
    desiredProfile,
    minAge,
    maxAge,
    budgetMax,
    preferredRegions,
    preferredCompetitions,
    keyTraits,
    tacticalPreference: club.tacticalPhilosophy,
    priority: need.urgency === "CRITICAL" ? "CRITICAL" : need.urgency === "HIGH" ? "HIGH" : "STANDARD",
    assignedDate: currentDate,
    deadlineDate: addDays(currentDate, deadlineDays),
    status: "ACTIVE",
    recommendations: [],
  };
}

export function submitRecommendationToAssignment(
  save: ScoutCareerSave,
  assignmentId: string,
  playerId: string,
  scoutNote: string,
): ScoutCareerSave {
  const assignment = save.assignments.find((a) => a.id === assignmentId);
  const player = save.players[playerId];
  const knowledge = save.knowledge[playerId];
  if (!assignment || !player || !knowledge || assignment.status !== "ACTIVE") return save;
  if (assignment.recommendations.some((r) => r.playerId === playerId)) return save;

  const club = save.clubProfiles[assignment.clubName];
  const clubLevel = club?.squadAvgOvr ?? 74;
  const clubSquadAtPos = Object.values(save.players).filter(
    (p) =>
      p.club === assignment.clubName &&
      (p.position.toUpperCase() === assignment.targetPosition.toUpperCase() ||
        p.secondaryPositions.includes(assignment.targetPosition.toUpperCase())),
  );
  const existingStarterAtPos = clubSquadAtPos.sort((a, b) => b.trueOvr - a.trueOvr)[0];
  const tacticalEval = club ? evaluatePlayerTacticalFitForClub(player, knowledge, club) : null;

  // Dynamic evaluation based on TRUE player data + scout's dossier depth + tactical fit
  let fitScore = 50;
  const exactPos = player.position.toUpperCase() === assignment.targetPosition.toUpperCase();
  const secondaryPos = player.secondaryPositions.includes(assignment.targetPosition.toUpperCase());
  if (exactPos) fitScore += 18;
  else if (secondaryPos) fitScore += 8;
  else fitScore -= 28;

  if (player.age >= assignment.minAge && player.age <= assignment.maxAge) fitScore += 12;
  else if (player.age <= assignment.maxAge + 2) fitScore += 3;
  else fitScore -= 16;

  const effectiveValuation =
    player.contractYearsLeft <= 1
      ? Number((player.marketValue * 0.72).toFixed(1))
      : player.marketValue;

  if (effectiveValuation <= assignment.budgetMax) fitScore += 12;
  else if (effectiveValuation <= assignment.budgetMax * 1.25) fitScore += 2;
  else fitScore -= 22;

  const levelDelta = player.trueOvr - (clubLevel - 2);
  if (levelDelta >= 2 || (player.age <= 21 && player.truePotential >= clubLevel + 4)) fitScore += 14;
  else if (levelDelta >= -3) fitScore += 5;
  else fitScore -= 18;

  if (knowledge.confidence >= 80 && knowledge.knowledgeStage >= 3) fitScore += 8;
  else if (knowledge.confidence >= 70) fitScore += 6;
  else if (knowledge.confidence < 40) fitScore -= 10;

  if (tacticalEval && tacticalEval.overallScore >= 78) fitScore += 5;
  else if (tacticalEval && tacticalEval.overallScore < 55) fitScore -= 10;

  if (player.club === assignment.clubName) fitScore = 10;

  fitScore = clamp(Math.round(fitScore), 5, 99);

  let clubVerdict: AssignmentRecommendation["clubVerdict"] = "UNDER_REVIEW";
  let clubFeedback = "";

  const wageCapWeekly = club ? Math.max(8, club.wageBudget * 0.28) : 60;
  const clubRep = club?.reputation ?? 72;
  const playerDiv = player.divisionLevel ?? inferDivisionLevel(player.league, player.club);
  const clubDiv = club?.divisionLevel ?? 1;
  const isPlayerUnwilling =
    player.trueOvr >= clubRep + 9 || (playerDiv === 1 && clubDiv >= 3 && player.age <= 29 && player.trueOvr >= clubLevel + 4);
  const isBlockedByDepth =
    Boolean(existingStarterAtPos) &&
    existingStarterAtPos.trueOvr >= player.trueOvr + 5 &&
    existingStarterAtPos.age <= 26 &&
    player.age >= 24;

  if (effectiveValuation > assignment.budgetMax * 1.25) {
    clubVerdict = "REJECTED_PRICE";
    clubFeedback = `Estimated valuation (€${effectiveValuation}M${player.contractYearsLeft <= 1 ? " with 1y remaining" : ""}) exceeds our €${assignment.budgetMax}M brief ceiling.`;
  } else if (player.weeklyWage > wageCapWeekly * 1.2) {
    clubVerdict = "REJECTED_WAGES";
    clubFeedback = `Current wage demands (~€${player.weeklyWage}k/wk) break ${assignment.clubName}'s salary structure (~€${Math.round(wageCapWeekly)}k/wk cap).`;
  } else if (isPlayerUnwilling) {
    clubVerdict = "REJECTED_UNWILLING";
    clubFeedback = `Agent feedback indicates ${player.name} is unwilling to drop down to ${assignment.clubName} at this stage of his career.`;
  } else if (!exactPos && !secondaryPos) {
    clubVerdict = "REJECTED_FIT";
    clubFeedback = `${player.name} (${player.position}) does not match the requested ${assignment.targetPosition} tactical role.`;
  } else if (isBlockedByDepth) {
    clubVerdict = "REJECTED_SQUAD_DEPTH";
    clubFeedback = `Squad audit shows ${existingStarterAtPos.name} (${existingStarterAtPos.age}y) already anchors ${assignment.targetPosition}; board declined adding duplicate depth.`;
  } else if (tacticalEval && tacticalEval.overallScore < 54) {
    clubVerdict = "REJECTED_MANAGER_PROFILE";
    clubFeedback = `Head coach ${club?.managerName || "staff"} rejected the profile—does not match ${club?.formation || "system"} tactical demands (${tacticalEval.overallScore}% fit).`;
  } else if (fitScore < 52) {
    clubVerdict = "REJECTED_LEVEL";
    clubFeedback = `Recruitment committee feels ${player.name}'s current profile falls short of our squad benchmark.`;
  } else if (fitScore >= 72) {
    clubVerdict = "SHORTLISTED";
    clubFeedback = `Strong dossier (${knowledge.confidence}% confidence). Added to ${assignment.clubName}'s active recruitment shortlist.`;
  } else {
    clubVerdict = "UNDER_REVIEW";
    clubFeedback = `Viable alternative. Analysts will monitor alongside primary targets before the window.`;
  }

  const rec: AssignmentRecommendation = {
    playerId,
    playerName: player.name,
    submittedDate: save.currentDate,
    scoutConfidence: knowledge.confidence,
    fitScore,
    clubVerdict,
    clubFeedback,
    scoutNote: scoutNote.trim() || `Recommended based on Stage ${knowledge.knowledgeStage} scouting dossier.`,
  };

  const nextRecs = [...assignment.recommendations, rec];
  const shortlistedCount = nextRecs.filter((r) => r.clubVerdict === "SHORTLISTED").length;
  const shouldComplete = assignment.isFreelanceCommission
    ? shortlistedCount >= 1 || nextRecs.length >= 2
    : shortlistedCount >= 2 || nextRecs.length >= 3;

  const avgFit = Math.round(nextRecs.reduce((s, r) => s + r.fitScore, 0) / nextRecs.length);
  const commissionPayout =
    shouldComplete && assignment.isFreelanceCommission
      ? Math.round((assignment.commissionReward || 1100) * (avgFit >= 65 ? 1 : 0.6))
      : 0;
  const updatedAssignment: RecruitmentAssignment = {
    ...assignment,
    recommendations: nextRecs,
    status: shouldComplete ? "COMPLETED" : "ACTIVE",
    clubEvaluationScore: shouldComplete ? avgFit : assignment.clubEvaluationScore,
    clubSummaryFeedback: shouldComplete
      ? assignment.isFreelanceCommission
        ? `Freelance scouting commission closed (${avgFit}/100). Fee of €${commissionPayout.toLocaleString()} credited to your personal account.`
        : avgFit >= 74
          ? `Excellent recruitment brief execution. ${shortlistedCount} candidate(s) progressed directly to the shortlist.`
          : avgFit >= 58
            ? `Solid shortlist options delivered on schedule; some refinements needed on value/fit.`
            : `Brief closed with mixed candidate fit. Sporting director expects sharper filtering next cycle.`
      : undefined,
  };

  // Auto-add SHORTLISTED recommendations to club shortlist (only when employed or club brief)
  let nextShortlist = [...save.shortlist];
  if (
    clubVerdict === "SHORTLISTED" &&
    !assignment.isFreelanceCommission &&
    !nextShortlist.some((s) => s.playerId === playerId)
  ) {
    nextShortlist.unshift({
      playerId,
      addedDate: save.currentDate,
      targetRole: assignment.targetPosition,
      priority: fitScore >= 84 ? "TIER_1_TARGET" : "TIER_2_ALTERNATIVE",
      estimatedFee: player.marketValue,
      clubInterestLevel: fitScore,
      status: "SHORTLISTED",
      note: `Shortlisted from ${assignment.title}`,
    });
  }

  // Update player's explicit monitoring pipeline status to RECOMMENDED (or SHORTLIST if accepted)
  const nextKnowledgeMap = {
    ...save.knowledge,
    [playerId]: {
      ...knowledge,
      monitoringStatus: (clubVerdict === "SHORTLISTED" ? "SHORTLIST" : "RECOMMENDED") as PlayerMonitoringStatus,
      watched: true,
    },
  };

  const trustDelta =
    clubVerdict === "SHORTLISTED" ? 5 : clubVerdict === "UNDER_REVIEW" ? 1 : -4;
  const repDelta = shouldComplete ? (avgFit >= 75 ? 3 : avgFit >= 60 ? 2 : -1) : 0;
  const xpDelta = clubVerdict === "SHORTLISTED" ? 28 : 12;

  let nextSave: ScoutCareerSave = {
    ...save,
    updatedAt: Date.now(),
    knowledge: nextKnowledgeMap,
    assignments: save.assignments.map((a) => (a.id === assignmentId ? updatedAssignment : a)),
    shortlist: nextShortlist,
    profile: {
      ...save.profile,
      reputation: clamp(save.profile.reputation + repDelta, 1, 100),
      clubSatisfaction: clamp(save.profile.clubSatisfaction + trustDelta, 5, 100),
      personalFunds: save.profile.personalFunds + commissionPayout,
      accuracyScore: clamp(
        save.profile.accuracyScore + (clubVerdict === "SHORTLISTED" ? 1 : clubVerdict.startsWith("REJECTED") ? -1 : 0),
        25,
        99,
      ),
      careerXp: save.profile.careerXp + xpDelta + (shouldComplete ? 45 : 0),
    },
    employment: {
      ...save.employment,
      boardTrust: clamp(save.employment.boardTrust + Math.round(trustDelta * 0.8), 5, 100),
      managerTrust: clamp(save.employment.managerTrust + trustDelta, 5, 100),
      assignmentsCompletedAtClub:
        save.employment.assignmentsCompletedAtClub + (shouldComplete && !assignment.isFreelanceCommission ? 1 : 0),
    },
    stats: {
      ...save.stats,
      recommendationsSubmitted: save.stats.recommendationsSubmitted + 1,
      recommendationsShortlisted:
        save.stats.recommendationsShortlisted + (clubVerdict === "SHORTLISTED" ? 1 : 0),
      assignmentsCompleted: save.stats.assignmentsCompleted + (shouldComplete ? 1 : 0),
    },
  };

  if (shouldComplete) {
    nextSave = {
      ...nextSave,
      inbox: [
        {
          id: uid("msg"),
          date: save.currentDate,
          fromName: assignment.issuedBy,
          fromRole: assignment.isFreelanceCommission ? "Client Recruitment Desk" : "Sporting Director",
          clubName: assignment.clubName,
          category: "ASSIGNMENT" as const,
          subject: assignment.isFreelanceCommission
            ? `Commission Paid (€${commissionPayout.toLocaleString()}): ${assignment.title}`
            : `Assignment Evaluated: ${assignment.title} (${avgFit}/100)`,
          body: updatedAssignment.clubSummaryFeedback || "Assignment evaluation logged.",
          read: false,
          actioned: true,
          assignmentId: assignment.id,
        },
        ...nextSave.inbox,
      ].slice(0, 60),
    };
    nextSave = evaluateCareerProgression(nextSave);
  }

  return nextSave;
}

export function addToClubShortlist(
  save: ScoutCareerSave,
  playerId: string,
  priority: ShortlistEntry["priority"] = "TIER_2_ALTERNATIVE",
  note = "",
): ScoutCareerSave {
  const player = save.players[playerId];
  if (!player) return save;
  if (save.shortlist.some((s) => s.playerId === playerId)) return save;

  const entry: ShortlistEntry = {
    playerId,
    addedDate: save.currentDate,
    targetRole: player.position,
    priority,
    estimatedFee: player.marketValue,
    clubInterestLevel: save.knowledge[playerId]?.confidence ? Math.min(92, save.knowledge[playerId].confidence + 10) : 58,
    status: "SHORTLISTED",
    note: note || `Added directly by ${save.profile.name}`,
  };

  return {
    ...save,
    updatedAt: Date.now(),
    shortlist: [entry, ...save.shortlist],
  };
}

export function removeFromClubShortlist(save: ScoutCareerSave, playerId: string): ScoutCareerSave {
  return {
    ...save,
    updatedAt: Date.now(),
    shortlist: save.shortlist.filter((s) => s.playerId !== playerId),
  };
}

export function holdRecruitmentMeeting(save: ScoutCareerSave): ScoutCareerSave {
  const clubName = save.employment.clubName;
  if (!clubName) return save;
  const club = save.clubProfiles[clubName];
  const activeShortlist = save.shortlist.filter((s) => s.status === "SHORTLISTED" || s.status === "BID_PREPARING");
  const discussed = activeShortlist.slice(0, 5);

  const decisions: string[] = [];
  const nextShortlist = save.shortlist.map((entry) => {
    if (!discussed.some((d) => d.playerId === entry.playerId)) return entry;
    const p = save.players[entry.playerId];
    if (!p) return entry;

    const affordable = !club || p.marketValue <= club.transferBudget * 0.7;
    if (affordable && entry.clubInterestLevel >= 65) {
      decisions.push(`Approved bid preparation for ${p.name} (${p.position}, est. €${p.marketValue}M).`);
      return { ...entry, status: "BID_PREPARING" as const, clubInterestLevel: clamp(entry.clubInterestLevel + 8, 0, 100) };
    } else {
      decisions.push(`Kept ${p.name} on standby—valuation (€${p.marketValue}M) requires alternative comparison.`);
      return entry;
    }
  });

  if (decisions.length === 0) {
    decisions.push(
      `Reviewed squad priorities (${club?.weakPositions.join(", ") || "Depth"}) ahead of the next transfer window.`,
    );
  }

  const meeting: RecruitmentMeetingRecord = {
    id: uid("mtg"),
    date: save.currentDate,
    windowLabel: `${getSeasonLabel(save.currentDate)} ${getWindowPhaseLabel(save.windowPhase)}`,
    clubName,
    attendees: [
      save.profile.name,
      club?.sportingDirector || "Sporting Director",
      club?.managerName || "Head Coach",
      ...(save.department.unlocked ? save.department.staffScouts.slice(0, 2).map((s) => s.name) : []),
    ],
    agenda: `Shortlist alignment & budget allocation (€${club?.transferBudget ?? 20}M budget)`,
    discussedPlayerIds: discussed.map((d) => d.playerId),
    decisions,
  };

  return {
    ...save,
    updatedAt: Date.now(),
    shortlist: nextShortlist,
    recruitmentMeetings: [meeting, ...save.recruitmentMeetings].slice(0, 20),
    profile: {
      ...save.profile,
      clubSatisfaction: clamp(save.profile.clubSatisfaction + 2, 0, 100),
      careerXp: save.profile.careerXp + 16,
    },
    inbox: [
      {
        id: uid("msg"),
        date: save.currentDate,
        fromName: club?.sportingDirector || "Sporting Director",
        fromRole: "Sporting Director",
        clubName,
        category: "MEETING" as const,
        subject: `Recruitment Committee Minutes — ${formatScoutDate(save.currentDate)}`,
        body: decisions.join(" "),
        read: false,
        actioned: true,
      },
      ...save.inbox,
    ].slice(0, 60),
  };
}

// ============================================================================
// TRANSFER WINDOW EXECUTION & POST-WINDOW REVIEWS
// ============================================================================

function executeTransferWindowCycle(save: ScoutCareerSave): ScoutCareerSave {
  const clubName = save.employment.clubName;
  if (!clubName) return save;
  const club = save.clubProfiles[clubName];
  if (!club) return save;

  const windowLabel = `${save.currentDate.month === 1 ? "January" : "Summer"} ${save.currentDate.year}`;
  const candidates = save.shortlist.filter(
    (s) => s.status === "BID_PREPARING" || s.status === "SHORTLISTED",
  );
  if (candidates.length === 0) return save;

  let remainingBudget = club.transferBudget;
  const nextPlayers = { ...save.players };
  const nextKnowledge = { ...save.knowledge };
  const newOutcomes: TransferOutcomeRecord[] = [];
  const nextInbox = [...save.inbox];
  let signedCount = 0;

  const updatedShortlist = save.shortlist.map((entry) => {
    if (entry.status !== "BID_PREPARING" && entry.status !== "SHORTLISTED") return entry;
    const p = nextPlayers[entry.playerId];
    if (!p || p.club === clubName) return entry;
    if (signedCount >= 2) return entry;

    const askFee = Number(
      (p.marketValue * (p.contractYearsLeft <= 1 ? 0.65 : p.transferStatus === "IN_DEMAND" ? 1.22 : 1.04)).toFixed(1),
    );
    const roll = seededUnit(windowLabel + "_" + p.id + "_" + clubName);

    let decision: TransferOutcomeRecord["decision"] = "SIGNED";
    let reason = "";
    const wageCap = Math.max(8, club.wageBudget * 0.3);

    if (askFee > remainingBudget) {
      decision = "PASSED_FINANCES";
      reason = `${p.club}'s €${askFee}M valuation exceeded remaining window budget (€${remainingBudget.toFixed(1)}M).`;
    } else if (p.weeklyWage > wageCap * 1.25) {
      decision = "PASSED_WAGES";
      reason = `Personal terms collapsed — ${p.name}'s €${p.weeklyWage}k/wk wage expectation breached ${clubName}'s salary structure.`;
    } else if (p.trueOvr > club.reputation + 8 && roll < 0.72) {
      decision = "PASSED_UNWILLING";
      reason = `${p.name} declined contract talks, preferring a higher-tier club or European competition.`;
    } else if ((p.rivalInterest?.some((r) => r.intensity === "PREPARING_BID") || p.trueOvr > club.reputation + 4) && roll < 0.58) {
      const rivalName = p.rivalInterest?.[0]?.clubName || "a continental rival";
      decision = "LOST_TO_RIVAL";
      reason = `Outbid during final talks — ${p.name} opted for ${rivalName} after their late recruitment push.`;
    } else if (p.transferStatus === "UNTROUBLED" && roll < 0.25) {
      decision = "CLUB_REFUSED_SELL";
      reason = `${p.club} rejected opening bids, unwilling to lose a starter mid-cycle.`;
    } else if (entry.clubInterestLevel < 60 && roll < 0.45) {
      decision = "PASSED_FIT";
      reason = `Head coach ${club.managerName} opted for an alternative profile after final tactical review.`;
    } else {
      decision = "SIGNED";
      signedCount += 1;
      remainingBudget = Math.max(0, remainingBudget - askFee);
      reason = `Deal completed for €${askFee}M. ${p.name} joins ${clubName} on a 4-year contract.`;

      // Update real world player club!
      nextPlayers[p.id] = {
        ...p,
        previousClubs: [...p.previousClubs, p.club],
        club: clubName,
        league: club.league,
        region: club.region,
        contractYearsLeft: 4,
        transferStatus: "UNTROUBLED",
      };

      if (save.playerPoolMode !== "GENERATED_WORLD") {
        executeSharedTransfer(save.sharedUniverseId || DEFAULT_SHARED_UNIVERSE_ID, {
          playerIdOrName: p.id,
          toClubIdOrName: clubName,
          feeM: askFee,
          weeklyWageK: p.weeklyWage,
          contractYears: 4,
          dealType: "PERMANENT",
          reason,
          initiatedBy: "SCOUT_CAREER",
          date: save.currentDate,
        });
      }

      if (nextKnowledge[p.id]?.watched) {
        nextKnowledge[p.id] = {
          ...nextKnowledge[p.id],
          watchTimeline: [
            {
              id: uid("wt"),
              date: save.currentDate,
              category: "TRANSFER" as const,
              headline: `Signed by ${clubName} (€${askFee}M)`,
              detail: `Completed transfer from ${p.club} based on your recruitment dossier.`,
            },
            ...nextKnowledge[p.id].watchTimeline,
          ].slice(0, 20),
        };
      }
    }

    const outcome: TransferOutcomeRecord = {
      id: uid("tx"),
      windowLabel,
      date: save.currentDate,
      clubName,
      playerId: p.id,
      playerName: p.name,
      playerPosition: p.position,
      playerAgeAtWindow: p.age,
      recommendedByUser: true,
      decision,
      feePaid: decision === "SIGNED" ? askFee : 0,
      decisionReason: reason,
      ovrAtSigning: p.trueOvr,
      postWindowReviewDone: false,
    };
    newOutcomes.push(outcome);

    nextInbox.unshift({
      id: uid("msg"),
      date: save.currentDate,
      fromName: club.sportingDirector,
      fromRole: "Sporting Director",
      clubName,
      category: "TRANSFER_RESULT",
      subject:
        decision === "SIGNED"
          ? `Transfer Completed: ${p.name} Signs for ${clubName}`
          : `Transfer Update: ${p.name} (${decision.replace(/_/g, " ")})`,
      body: reason,
      read: false,
      actioned: true,
      playerId: p.id,
    });

    return {
      ...entry,
      status:
        decision === "SIGNED"
          ? ("SIGNED" as const)
          : decision === "LOST_TO_RIVAL"
            ? ("LOST_TO_RIVAL" as const)
            : ("REJECTED" as const),
    };
  });

  if (newOutcomes.length === 0) return save;

  const nextProfiles = computeClubRecruitmentProfiles(nextPlayers);

  return {
    ...save,
    players: nextPlayers,
    knowledge: nextKnowledge,
    clubProfiles: nextProfiles,
    shortlist: updatedShortlist,
    transferOutcomes: [...newOutcomes, ...save.transferOutcomes].slice(0, 40),
    inbox: nextInbox.slice(0, 60),
    profile: {
      ...save.profile,
      reputation: clamp(save.profile.reputation + signedCount * 2, 1, 100),
      careerXp: save.profile.careerXp + signedCount * 55,
    },
    stats: {
      ...save.stats,
      recommendedSigningsCompleted: save.stats.recommendedSigningsCompleted + signedCount,
    },
  };
}

function runPostWindowOutcomeReviews(save: ScoutCareerSave): ScoutCareerSave {
  let repDelta = 0;
  let accDelta = 0;
  let successes = 0;
  let misses = 0;
  const newMessages: ScoutInboxMessage[] = [];

  const updatedOutcomes = save.transferOutcomes.map((o) => {
    if (o.postWindowReviewDone) return o;
    if (daysBetween(o.date, save.currentDate) < 120) return o;

    const p = save.players[o.playerId];
    if (!p) return { ...o, postWindowReviewDone: true };

    const growth = p.trueOvr - o.ovrAtSigning;
    let verdict: TransferOutcomeRecord["postWindowVerdict"] = "SOLID_SIGNING";
    let notes = "";

    if (o.decision === "SIGNED") {
      if (growth >= 3 || p.avgMatchRating >= 7.35) {
        verdict = "MASTERSTROKE";
        notes = `${p.name} thrived immediately (${p.trueOvr} OVR, ${p.avgMatchRating.toFixed(2)} avg rating). Board praised your scouting eye.`;
        repDelta += 4;
        accDelta += 3;
        successes += 1;
      } else if (growth >= 0 && p.avgMatchRating >= 6.75) {
        verdict = "SOLID_SIGNING";
        notes = `${p.name} settled reliably into the rotation (${p.trueOvr} OVR). Good return on €${o.feePaid}M fee.`;
        repDelta += 2;
        accDelta += 1;
        successes += 1;
      } else if (growth >= -1) {
        verdict = "MIXED_RETURN";
        notes = `${p.name} showed flashes but has yet to fully justify the €${o.feePaid}M investment.`;
      } else {
        verdict = "MISS";
        notes = `${p.name} struggled to adapt (${p.trueOvr} OVR). Recruitment panel noted concerns over initial valuation.`;
        repDelta -= 2;
        accDelta -= 2;
        misses += 1;
      }
    } else if (growth >= 3) {
      verdict = "MISSED_OPPORTUNITY";
      notes = `${p.name} surged to ${p.trueOvr} OVR after the club passed—validating your scouting accuracy!`;
      accDelta += 2;
      repDelta += 1;
    } else {
      verdict = "MIXED_RETURN";
      notes = `Passing on ${p.name} proved sensible as market trajectory remained steady.`;
    }

    newMessages.push({
      id: uid("msg"),
      date: save.currentDate,
      fromName: "Recruitment Analytics Review",
      fromRole: "Post-Window Audit",
      clubName: o.clubName,
      category: "TRANSFER_RESULT",
      subject: `Post-Window Verdict: ${o.playerName} — ${verdict.replace(/_/g, " ")}`,
      body: notes,
      read: false,
      actioned: true,
      playerId: o.playerId,
    });

    return {
      ...o,
      currentOvrAfterReview: p.trueOvr,
      postWindowReviewDone: true,
      postWindowVerdict: verdict,
      postWindowNotes: notes,
    };
  });

  if (newMessages.length === 0) return save;

  return {
    ...save,
    transferOutcomes: updatedOutcomes,
    inbox: [...newMessages, ...save.inbox].slice(0, 60),
    profile: {
      ...save.profile,
      reputation: clamp(save.profile.reputation + repDelta, 1, 100),
      accuracyScore: clamp(save.profile.accuracyScore + accDelta, 25, 99),
    },
    stats: {
      ...save.stats,
      successfulSignings: save.stats.successfulSignings + successes,
      missedSignings: save.stats.missedSignings + misses,
      accurateAssessments: save.stats.accurateAssessments + successes,
      totalAuditedAssessments: save.stats.totalAuditedAssessments + successes + misses,
    },
  };
}

// ============================================================================
// SCOUTING DEPARTMENT MANAGEMENT (CHIEF SCOUT / HEAD OF RECRUITMENT)
// ============================================================================

const STAFF_SCOUT_POOL: Array<{
  name: string;
  nationality: string;
  specialization: ScoutSpecialization;
  judgingAbility: number;
  judgingPotential: number;
  tacticalKnowledge: number;
  adaptability: number;
  monthlySalary: number;
  region: ScoutRegionFocus;
}> = [
  { name: "Matteo Conti", nationality: "Italy", specialization: "TACTICAL_FIT", judgingAbility: 78, judgingPotential: 75, tacticalKnowledge: 86, adaptability: 72, monthlySalary: 5800, region: "EUROPE" },
  { name: "Lucas Mendes", nationality: "Brazil", specialization: "YOUTH_WONDERKIDS", judgingAbility: 72, judgingPotential: 88, tacticalKnowledge: 68, adaptability: 82, monthlySalary: 5400, region: "SOUTH_AMERICA" },
  { name: "Claire Beaumont", nationality: "France", specialization: "TECHNICAL_DATA", judgingAbility: 81, judgingPotential: 82, tacticalKnowledge: 79, adaptability: 78, monthlySalary: 6900, region: "EUROPE" },
  { name: "Jonas Berg", nationality: "Sweden", specialization: "VALUE_BARGAINS", judgingAbility: 75, judgingPotential: 79, tacticalKnowledge: 74, adaptability: 84, monthlySalary: 4800, region: "EASTERN_EUROPE" },
  { name: "Samuel Osei", nationality: "Ghana", specialization: "EMERGING_MARKETS", judgingAbility: 71, judgingPotential: 85, tacticalKnowledge: 69, adaptability: 89, monthlySalary: 4400, region: "AFRICA" },
  { name: "Kenji Sato", nationality: "Japan", specialization: "TECHNICAL_DATA", judgingAbility: 74, judgingPotential: 81, tacticalKnowledge: 80, adaptability: 83, monthlySalary: 4900, region: "ASIA" },
  { name: "Diego Herrera", nationality: "Argentina", specialization: "YOUTH_WONDERKIDS", judgingAbility: 76, judgingPotential: 89, tacticalKnowledge: 73, adaptability: 79, monthlySalary: 6100, region: "SOUTH_AMERICA" },
  { name: "Callum Reid", nationality: "Scotland", specialization: "FIRST_TEAM_READY", judgingAbility: 83, judgingPotential: 72, tacticalKnowledge: 78, adaptability: 74, monthlySalary: 6400, region: "EUROPE" },
  { name: "Elena Popescu", nationality: "Romania", specialization: "VALUE_BARGAINS", judgingAbility: 73, judgingPotential: 80, tacticalKnowledge: 76, adaptability: 85, monthlySalary: 4200, region: "EASTERN_EUROPE" },
  { name: "Tyler Brooks", nationality: "USA", specialization: "EMERGING_MARKETS", judgingAbility: 72, judgingPotential: 78, tacticalKnowledge: 75, adaptability: 86, monthlySalary: 4600, region: "NORTH_AMERICA" },
];

function buildHireableStaffPool(): DepartmentScout[] {
  return STAFF_SCOUT_POOL.map((s, idx) => ({
    id: `staff_${idx}_${hashSeed(s.name).toString(36)}`,
    name: s.name,
    nationality: s.nationality,
    specialization: s.specialization,
    judgingAbility: s.judgingAbility,
    judgingPotential: s.judgingPotential,
    tacticalKnowledge: s.tacticalKnowledge,
    adaptability: s.adaptability,
    monthlySalary: s.monthlySalary,
    accuracyRating: Math.round((s.judgingAbility + s.judgingPotential) / 2),
    assignedRegion: s.region,
    assignedCompetition: "All Regional Leagues",
    assignedPriority: s.specialization === "YOUTH_WONDERKIDS" ? "YOUTH" : s.specialization === "VALUE_BARGAINS" ? "BARGAINS" : "FIRST_TEAM",
    reportsSubmitted: 0,
  }));
}

export function hireDepartmentScout(save: ScoutCareerSave, scoutId: string): ScoutCareerSave {
  if (!save.department.unlocked) return save;
  const candidate = save.department.hireableCandidates.find((c) => c.id === scoutId);
  if (!candidate) return save;

  const currentSpend = save.department.staffScouts.reduce((s, x) => s + x.monthlySalary, 0);
  if (currentSpend + candidate.monthlySalary > save.department.monthlyBudget) return save;

  return {
    ...save,
    updatedAt: Date.now(),
    department: {
      ...save.department,
      staffScouts: [...save.department.staffScouts, candidate],
      hireableCandidates: save.department.hireableCandidates.filter((c) => c.id !== scoutId),
    },
  };
}

export function fireDepartmentScout(save: ScoutCareerSave, scoutId: string): ScoutCareerSave {
  const scout = save.department.staffScouts.find((c) => c.id === scoutId);
  if (!scout) return save;
  return {
    ...save,
    updatedAt: Date.now(),
    department: {
      ...save.department,
      staffScouts: save.department.staffScouts.filter((c) => c.id !== scoutId),
      hireableCandidates: [scout, ...save.department.hireableCandidates],
    },
  };
}

export function updateStaffScoutAssignment(
  save: ScoutCareerSave,
  scoutId: string,
  region: ScoutRegionFocus,
  priority: DepartmentScout["assignedPriority"],
  options?: {
    assignedCountry?: string;
    assignedCompetition?: string;
    assignedClub?: string;
  },
): ScoutCareerSave {
  return {
    ...save,
    updatedAt: Date.now(),
    department: {
      ...save.department,
      staffScouts: save.department.staffScouts.map((s) =>
        s.id === scoutId
          ? {
              ...s,
              assignedRegion: region,
              assignedPriority: priority,
              assignedCountry: options?.assignedCountry ?? s.assignedCountry,
              assignedCompetition: options?.assignedCompetition ?? s.assignedCompetition,
              assignedClub: options?.assignedClub ?? s.assignedClub,
            }
          : s,
      ),
    },
  };
}

export function reviewStaffReport(
  save: ScoutCareerSave,
  reportId: string,
  action: "SHORTLIST" | "PERSONAL_FOLLOWUP" | "DISMISS",
): ScoutCareerSave {
  const rep = save.department.pendingStaffReports.find((r) => r.id === reportId);
  if (!rep) return save;

  let nextSave: ScoutCareerSave = {
    ...save,
    updatedAt: Date.now(),
    department: {
      ...save.department,
      pendingStaffReports: save.department.pendingStaffReports.map((r) =>
        r.id === reportId ? { ...r, reviewed: true } : r,
      ),
    },
  };

  if (action === "SHORTLIST") {
    nextSave = addToClubShortlist(nextSave, rep.playerId, "TIER_2_ALTERNATIVE", `Promoted from ${rep.staffScoutName}'s report`);
  } else if (action === "PERSONAL_FOLLOWUP") {
    nextSave = schedulePlayerFollowUp(nextSave, rep.playerId, 14);
  }

  return nextSave;
}

// ============================================================================
// NETWORK, INTERVIEWS, JOB OFFERS & CAREER PROGRESSION
// ============================================================================

export function requestContactReferral(save: ScoutCareerSave, contactId: string): ScoutCareerSave {
  const contact = save.contacts.find((c) => c.id === contactId);
  if (!contact) return save;

  const candidates = Object.values(save.players).filter(
    (p) => p.region === contact.region && !save.knowledge[p.id] && p.truePotential >= 76,
  );
  candidates.sort((a, b) => b.truePotential - a.truePotential);
  const picked = candidates[hashSeed(contact.id + save.currentDate.day + save.currentDate.month) % Math.max(1, Math.min(12, candidates.length))];
  if (!picked) return save;

  const { knowledge } = computePlayerKnowledge(
    picked,
    undefined,
    save.profile,
    save.currentDate,
    "NETWORK_REFERRAL",
    1,
    contact.name,
    contact.role.replace(/_/g, " "),
  );

  const msg: ScoutInboxMessage = {
    id: uid("msg"),
    date: save.currentDate,
    fromName: contact.name,
    fromRole: contact.role.replace(/_/g, " "),
    clubName: contact.clubName,
    category: "REFERRAL",
    subject: `Tip-Off: Keep an Eye on ${picked.name} (${picked.club})`,
    body: `${contact.name} flagged ${picked.name} (${picked.age}y ${picked.position}, ${picked.club}) as a talent worth observing live. Preliminary Stage 1 dossier opened.`,
    read: false,
    actioned: true,
    playerId: picked.id,
  };

  return {
    ...save,
    updatedAt: Date.now(),
    knowledge: { ...save.knowledge, [picked.id]: knowledge },
    contacts: save.contacts.map((c) =>
      c.id === contactId
        ? {
            ...c,
            relationship: clamp(c.relationship + 3, 0, 100),
            lastContactDate: save.currentDate,
          }
        : c,
    ),
    inbox: [msg, ...save.inbox].slice(0, 60),
    profile: {
      ...save.profile,
      networkStrength: clamp(save.profile.networkStrength + 1, 0, 100),
      careerXp: save.profile.careerXp + 8,
    },
    stats: {
      ...save.stats,
      playersDiscovered: Object.keys(save.knowledge).length + 1,
    },
  };
}

export function respondToJobOffer(
  save: ScoutCareerSave,
  offerId: string,
  action: "INTERVIEW" | "ACCEPT" | "DECLINE",
): ScoutCareerSave {
  const offer = save.jobOffers.find((o) => o.id === offerId);
  if (!offer || offer.status !== "PENDING") return save;

  if (action === "DECLINE") {
    return {
      ...save,
      updatedAt: Date.now(),
      jobOffers: save.jobOffers.map((o) => (o.id === offerId ? { ...o, status: "DECLINED" } : o)),
      inbox: save.inbox.map((m) => (m.jobOffer?.id === offerId ? { ...m, actioned: true, read: true } : m)),
    };
  }

  if (action === "INTERVIEW") {
    const passScore =
      save.profile.reputation * 0.45 +
      save.profile.accuracyScore * 0.3 +
      save.profile.reportQualityScore * 0.25;
    const threshold = offer.clubTier === 1 ? 62 : offer.clubTier === 2 ? 46 : 28;
    const passed = passScore >= threshold || seededUnit(offer.id + "_int") < 0.78;

    const updatedOffer: JobOfferPayload = {
      ...offer,
      interviewCompleted: true,
      interviewPassed: passed,
      status: passed ? "PENDING" : "EXPIRED",
    };

    const msg: ScoutInboxMessage = {
      id: uid("msg"),
      date: save.currentDate,
      fromName: save.clubProfiles[offer.clubName]?.sportingDirector || "Board of Directors",
      fromRole: "Sporting Director",
      clubName: offer.clubName,
      category: passed ? "JOB_OFFER" : "INTERVIEW",
      subject: passed
        ? `Contract Proposal: ${SCOUT_RANK_META[offer.offeredRole].label} at ${offer.clubName}`
        : `Interview Feedback from ${offer.clubName}`,
      body: passed
        ? `Your scouting presentation impressed the recruitment board. Formal contract offered: €${offer.monthlySalary.toLocaleString()}/month for ${offer.contractYears} years with €${offer.travelBudget.toLocaleString()} monthly travel budget.`
        : `Thank you for meeting with us. At this stage we decided to pursue a candidate with deeper experience in this tier. Continue building your dossier record.`,
      read: false,
      actioned: !passed,
      jobOffer: passed ? updatedOffer : undefined,
    };

    return {
      ...save,
      updatedAt: Date.now(),
      jobOffers: save.jobOffers.map((o) => (o.id === offerId ? updatedOffer : o)),
      inbox: [msg, ...save.inbox.map((m) => (m.jobOffer?.id === offerId ? { ...m, actioned: true, read: true } : m))].slice(0, 60),
    };
  }

  // ACCEPT CONTRACT
  const club = save.clubProfiles[offer.clubName];
  const prevHistory = save.employmentHistory.map((h) =>
    h.outcome === "ACTIVE" ? { ...h, endDate: save.currentDate, outcome: "RESIGNED" as const } : h,
  );

  const newRank =
    getScoutRankIndex(offer.offeredRole) > getScoutRankIndex(save.profile.rank)
      ? offer.offeredRole
      : save.profile.rank;

  const unlocksDept = SCOUT_RANK_META[offer.offeredRole].unlocksDepartment;
  const deptBudget =
    offer.departmentBudget ??
    (unlocksDept ? (offer.clubTier === 1 ? 36000 : offer.clubTier === 2 ? 22000 : 14000) : save.department.monthlyBudget);

  const initialAssignment = club ? generateClubAssignment(club, save.currentDate, []) : null;

  return {
    ...save,
    updatedAt: Date.now(),
    profile: {
      ...save.profile,
      rank: newRank,
      travelBudget: Math.max(save.profile.travelBudget, offer.travelBudget),
      clubSatisfaction: 74,
      reputation: clamp(save.profile.reputation + (offer.clubTier <= 2 ? 3 : 1), 1, 100),
    },
    employment: {
      status: "EMPLOYED",
      clubName: offer.clubName,
      league: offer.league,
      clubTier: offer.clubTier,
      roleTitle: offer.offeredRole,
      monthlySalary: offer.monthlySalary,
      contractEndDate: { ...save.currentDate, year: save.currentDate.year + offer.contractYears },
      joinedDate: save.currentDate,
      boardTrust: 74,
      managerTrust: 72,
      assignmentsCompletedAtClub: 0,
      failedDeadlinesAtClub: 0,
      supervisorName: club?.headOfRecruitment || club?.sportingDirector || "Head of Recruitment",
      supervisorRole: SCOUT_RANK_META[offer.offeredRole].unlocksDepartment
        ? "Sporting Director"
        : "Head of Recruitment",
      assignedTerritory: club ? `${REGION_META[club.region].short} · ${club.league}` : "Primary Region",
      clubExpectations: [
        `Deliver vetted recommendations matching ${club?.formation || "first-team"} tactical profile`,
        `Maintain dossier accuracy and meet recruitment deadlines before transfer windows`,
        `Surface value signings within ${offer.clubName}'s €${club?.transferBudget ?? 15}M transfer framework`,
      ],
    },
    employmentHistory: [
      {
        clubName: offer.clubName,
        league: offer.league,
        role: offer.offeredRole,
        startDate: save.currentDate,
        endDate: null,
        outcome: "ACTIVE",
        notableDiscoveries: 0,
      },
      ...prevHistory,
    ],
    assignments: initialAssignment ? [initialAssignment, ...save.assignments] : save.assignments,
    jobOffers: save.jobOffers.map((o) =>
      o.id === offerId ? { ...o, status: "ACCEPTED" } : o.status === "PENDING" ? { ...o, status: "DECLINED" } : o,
    ),
    department: {
      ...save.department,
      unlocked: unlocksDept,
      monthlyBudget: deptBudget,
      staffScouts:
        unlocksDept && save.department.staffScouts.length === 0
          ? save.department.hireableCandidates.slice(0, 2)
          : save.department.staffScouts,
      hireableCandidates:
        unlocksDept && save.department.staffScouts.length === 0
          ? save.department.hireableCandidates.slice(2)
          : save.department.hireableCandidates,
    },
    inbox: [
      {
        id: uid("msg"),
        date: save.currentDate,
        fromName: club?.sportingDirector || "Club Chairman",
        fromRole: "Sporting Director",
        clubName: offer.clubName,
        category: "ASSIGNMENT" as const,
        subject: `Welcome to ${offer.clubName} — First Recruitment Brief`,
        body: `Delighted to confirm your appointment as ${SCOUT_RANK_META[offer.offeredRole].label}. ${initialAssignment ? `Your first assignment (${initialAssignment.title}) is live in the Assignments hub.` : ""}`,
        read: false,
        actioned: true,
        assignmentId: initialAssignment?.id,
      },
      ...save.inbox.map((m) => (m.jobOffer?.id === offerId ? { ...m, actioned: true, read: true } : m)),
    ].slice(0, 60),
    stats: {
      ...save.stats,
      milestones: [
        {
          date: save.currentDate,
          title: `Joined ${offer.clubName}`,
          detail: `Appointed ${SCOUT_RANK_META[offer.offeredRole].label} (€${offer.monthlySalary.toLocaleString()}/mo).`,
        },
        ...save.stats.milestones,
      ].slice(0, 30),
    },
  };
}

export function applyForClubOpportunity(save: ScoutCareerSave, clubName: string): ScoutCareerSave {
  const club = save.clubProfiles[clubName];
  if (!club) return save;
  if (save.employment.clubName === clubName) return save;
  if (save.jobOffers.some((o) => o.clubName === clubName && o.status === "PENDING")) return save;

  const repGap = club.reputation - save.profile.reputation;
  if (repGap > 34) {
    return {
      ...save,
      updatedAt: Date.now(),
      inbox: [
        {
          id: uid("msg"),
          date: save.currentDate,
          fromName: club.sportingDirector,
          fromRole: "Sporting Director",
          clubName: club.clubName,
          category: "INTERVIEW" as const,
          subject: `Application Update — ${club.clubName}`,
          body: `${club.clubName} requires a higher scouting reputation (${Math.max(40, club.reputation - 32)}+) before considering external recruitment hires. Build your track record through match observations and club briefs.`,
          read: false,
          actioned: true,
        },
        ...save.inbox,
      ].slice(0, 60),
    };
  }

  const offeredRole = determineOfferRoleForScout(save.profile.rank, club.tier, save.profile.reputation);
  const rankMeta = SCOUT_RANK_META[offeredRole];
  const tierMult = club.tier === 1 ? 1.35 : club.tier === 2 ? 1.05 : club.tier === 3 ? 0.85 : 0.7;

  const offer: JobOfferPayload = {
    id: uid("job"),
    clubName: club.clubName,
    league: club.league,
    clubTier: club.tier,
    offeredRole,
    monthlySalary: Math.round(rankMeta.baseSalary * tierMult),
    contractYears: club.tier <= 2 ? 3 : 2,
    travelBudget: Math.round(rankMeta.travelAllowance * tierMult),
    departmentBudget: rankMeta.unlocksDepartment ? (club.tier === 1 ? 38000 : 22000) : undefined,
    requiresInterview: true,
    expiresDate: addDays(save.currentDate, 21),
    status: "PENDING",
    pitch: `${club.clubName} (${club.league}) invited you to interview for ${rankMeta.label} following your application.`,
  };

  return {
    ...save,
    updatedAt: Date.now(),
    jobOffers: [offer, ...save.jobOffers],
    inbox: [
      {
        id: uid("msg"),
        date: save.currentDate,
        fromName: club.sportingDirector,
        fromRole: "Sporting Director",
        clubName: club.clubName,
        category: "INTERVIEW" as const,
        subject: `Interview Invitation: ${rankMeta.label} at ${club.clubName}`,
        body: offer.pitch,
        read: false,
        actioned: false,
        jobOffer: offer,
      },
      ...save.inbox,
    ].slice(0, 60),
  };
}

export function resignFromCurrentClub(save: ScoutCareerSave): ScoutCareerSave {
  if (save.employment.status !== "EMPLOYED" || !save.employment.clubName) return save;
  const oldClub = save.employment.clubName;

  return {
    ...save,
    updatedAt: Date.now(),
    employment: {
      status: "FREELANCE",
      clubName: null,
      league: null,
      clubTier: 5,
      roleTitle: save.profile.rank,
      monthlySalary: 0,
      contractEndDate: null,
      joinedDate: null,
      boardTrust: 50,
      managerTrust: 50,
      assignmentsCompletedAtClub: 0,
      failedDeadlinesAtClub: 0,
    },
    employmentHistory: save.employmentHistory.map((h) =>
      h.outcome === "ACTIVE" ? { ...h, endDate: save.currentDate, outcome: "RESIGNED" } : h,
    ),
    assignments: save.assignments.map((a) =>
      a.status === "ACTIVE" ? { ...a, status: "EXPIRED" } : a,
    ),
    department: {
      ...save.department,
      unlocked: false,
    },
    inbox: [
      {
        id: uid("msg"),
        date: save.currentDate,
        fromName: "Career Office",
        fromRole: "Independent Status",
        category: "GENERAL" as ScoutInboxMessage["category"],
        subject: `Departed ${oldClub} — Operating as Independent Scout`,
        body: `You stepped down from ${oldClub}. Your personal dossiers, watchlist, and network contacts remain intact while you evaluate new club opportunities.`,
        read: false,
        actioned: true,
      },
      ...save.inbox,
    ].slice(0, 60),
  };
}

function determineOfferRoleForScout(
  currentRank: ScoutCareerRank,
  clubTier: number,
  reputation: number,
): ScoutCareerRank {
  if (reputation >= 91 && clubTier <= 2) return "SPORTING_DIRECTOR";
  if (reputation >= 86 && clubTier <= 2) return "DIRECTOR_OF_RECRUITMENT";
  if (reputation >= 80 && clubTier <= 2) return "HEAD_OF_RECRUITMENT";
  if (reputation >= 73 && clubTier <= 3) return "CHIEF_SCOUT";
  if (reputation >= 65 && clubTier <= 3) return "REGIONAL_CHIEF_SCOUT";
  if (reputation >= 56 && clubTier <= 3) return "SENIOR_SCOUT";
  if (reputation >= 44 && clubTier <= 3) return "FIRST_TEAM_SCOUT";
  if (reputation >= 32) return "REGIONAL_SCOUT";
  if (currentRank === "AMATEUR_INDEPENDENT" && reputation < 20) return "JUNIOR_SCOUT";
  return currentRank === "AMATEUR_INDEPENDENT" ? "JUNIOR_SCOUT" : currentRank;
}

function evaluateCareerProgression(save: ScoutCareerSave): ScoutCareerSave {
  // Phase 4 non-automatic progression rule:
  // XP & reputation NEVER auto-promote a scout silently. Internal promotions happen only through
  // formal Club Performance Reviews (checking accuracy, trust, assignments & club tier capacity),
  // while external promotions come through club applications, interviews & earned offers.
  const nextRank = getNextScoutRank(save.profile.rank);
  if (!nextRank || save.employment.status !== "EMPLOYED" || !save.employment.clubName) {
    return save;
  }

  const gate = isScoutPromotionEligibleAtClub(save, nextRank);
  if (!gate.eligible) return save;

  const promoKey = `promo_ready_${nextRank}_${save.employment.clubName}`;
  const triggered = new Set(save.triggeredEventKeys || []);
  if (triggered.has(promoKey)) return save;

  triggered.add(promoKey);
  const req = SCOUT_RANK_META[nextRank];
  return {
    ...save,
    triggeredEventKeys: Array.from(triggered),
    inbox: [
      {
        id: uid("msg"),
        date: save.currentDate,
        fromName: save.clubProfiles[save.employment.clubName]?.sportingDirector || "Club Board",
        fromRole: "Recruitment Leadership",
        clubName: save.employment.clubName,
        category: "GENERAL" as const,
        subject: `Promotion Review Eligible: ${req.label}`,
        body: `Your scouting accuracy (${save.profile.accuracyScore}%), board trust (${save.employment.boardTrust}/100), and completed assignments now qualify you for ${req.label}. Request a formal Performance Review in Career & Jobs to present your case to the board.`,
        read: false,
        actioned: false,
      },
      ...save.inbox,
    ].slice(0, 60),
  };
}

// ============================================================================
// TIME PROGRESSION & LIVING WORLD SIMULATION
// ============================================================================

export function advanceScoutTime(
  save: ScoutCareerSave,
  days: number,
  options?: { deferPersist?: boolean; deferWorldSync?: boolean },
): ScoutCareerSave {
  const prevDate = save.currentDate;
  const nextDate = addDays(prevDate, days);
  const crossedMonths = listCrossedMonthStarts(prevDate, nextDate);
  const crossedMonth = crossedMonths.length > 0;
  const crossedSeason = crossedMonths.some((m) => m.month === 7);
  const prevPhase = save.windowPhase;
  const nextPhase = getTransferWindowPhase(nextDate);

  let nextPlayers = save.players;
  let playersCloned = false;
  const ensurePlayers = (): Record<string, ScoutWorldPlayer> => {
    if (!playersCloned) {
      nextPlayers = { ...nextPlayers };
      playersCloned = true;
    }
    return nextPlayers;
  };
  let nextKnowledge = save.knowledge;
  let knowledgeCloned = false;
  const ensureKnowledge = (): Record<string, ScoutPlayerKnowledge> => {
    if (!knowledgeCloned) {
      nextKnowledge = { ...nextKnowledge };
      knowledgeCloned = true;
    }
    return nextKnowledge;
  };
  let nextInbox = [...save.inbox];
  let nextJobOffers = [...save.jobOffers];
  let nextAssignments = [...save.assignments];
  let nextProfile = { ...save.profile };
  let nextEmployment = { ...save.employment };
  let nextDepartment = { ...save.department };
  let nextStats = {
    ...save.stats,
    daysAdvanced: (save.stats.daysAdvanced || 0) + days,
  };

  // 1. Monthly salary, travel budget refresh, analytics tools, freelance commissions & staff scout reports
  // Process EVERY calendar month crossed so multi-month jumps never skip billing, salaries, or reports.
  if (crossedMonth) {
    const cachedPlayersList =
      nextDepartment.unlocked && nextDepartment.staffScouts.length > 0
        ? Object.values(nextPlayers)
        : [];
    const newStaffReports: PendingStaffReport[] = [];
    let workingStaff = nextDepartment.staffScouts;

    for (const monthDate of crossedMonths) {
      if (nextEmployment.status === "EMPLOYED") {
        nextProfile.personalFunds += nextEmployment.monthlySalary;
        const rankMeta = SCOUT_RANK_META[nextEmployment.roleTitle];
        nextProfile.travelBudget = Math.max(nextProfile.travelBudget, rankMeta.travelAllowance);
      } else {
        nextProfile.travelBudget = Math.max(nextProfile.travelBudget, 800);
        // Generate a fresh paid freelance scouting commission for independent/unemployed scouts if fewer than 2 active
        const activeIndependentCount = nextAssignments.filter((a) => a.status === "ACTIVE").length;
        if (activeIndependentCount < 2) {
          const comm = generateFreelanceCommission(
            save.clubProfiles,
            monthDate,
            nextProfile.preferredRegions,
            nextProfile.reputation,
          );
          if (comm) {
            nextAssignments.unshift(comm);
            nextInbox.unshift({
              id: uid("msg"),
              date: monthDate,
              fromName: comm.issuedBy,
              fromRole: "Client Recruitment Desk",
              clubName: comm.clubName,
              category: "ASSIGNMENT",
              subject: `Paid Freelance Brief (€${(comm.commissionReward || 1100).toLocaleString()}): ${comm.title}`,
              body: `${comm.clubName} requested an independent scouting report for ${comm.targetPosition} (${comm.desiredProfile}). Deliver a matching prospect before ${formatScoutDate(comm.deadlineDate)} to earn €${(comm.commissionReward || 1100).toLocaleString()}.`,
              read: false,
              actioned: false,
              assignmentId: comm.id,
            });
          }
        }
      }

      // Optional Scouting Analytics & Video Platform Subscription (€350/mo)
      if (nextProfile.hasAnalyticsSubscription) {
        if (nextProfile.personalFunds >= 350) {
          nextProfile.personalFunds -= 350;
          nextProfile.reportQualityScore = clamp(nextProfile.reportQualityScore + 1, 35, 99);
        } else {
          nextProfile.hasAnalyticsSubscription = false;
          nextInbox.unshift({
            id: uid("msg"),
            date: monthDate,
            fromName: "ScoutData Pro Billing",
            fromRole: "Analytics Provider",
            category: "GENERAL",
            subject: "Analytics Subscription Paused (Insufficient Personal Funds)",
            body: "Your €350/mo video & statistical analytics subscription was paused because personal funds dropped below €350.",
            read: false,
            actioned: true,
          });
        }
      }

      // Snapshot reputation history for each crossed month
      nextStats = {
        ...nextStats,
        reputationHistory: [
          ...nextStats.reputationHistory,
          {
            dateLabel: formatScoutMonthYear(monthDate),
            reputation: nextProfile.reputation,
            accuracy: nextProfile.accuracyScore,
            discoveries: Object.keys(nextKnowledge).length,
          },
        ].slice(-18),
      };

      // Staff scouts generate incoming reports for this month
      if (nextDepartment.unlocked && workingStaff.length > 0) {
        const monthReports: PendingStaffReport[] = [];
        workingStaff = workingStaff.map((st) => {
          const pool = cachedPlayersList.filter((p) => {
            if (p.region !== st.assignedRegion) return false;
            if (st.assignedCountry && st.assignedCountry !== "ALL" && p.nationality !== st.assignedCountry) return false;
            if (
              st.assignedCompetition &&
              st.assignedCompetition !== "All Regional Leagues" &&
              st.assignedCompetition !== "ALL" &&
              p.league !== st.assignedCompetition
            )
              return false;
            if (st.assignedClub && st.assignedClub !== "ALL" && p.club !== st.assignedClub) return false;
            if (st.assignedPriority === "YOUTH" && p.age > 21) return false;
            if (st.assignedPriority === "BARGAINS" && p.marketValue > 16) return false;
            if (st.assignedPriority === "EXPIRING_CONTRACTS" && p.contractYearsLeft > 1) return false;
            if (st.assignedPriority === "LOWER_LEAGUE_GEMS" && (p.divisionLevel ?? 1) < 2) return false;
            return true;
          });
          const finalPool =
            pool.length > 0
              ? pool
              : cachedPlayersList.filter((p) => p.region === st.assignedRegion);
          finalPool.sort((a, b) => b.truePotential - a.truePotential);
          const pick = finalPool[hashSeed(st.id + monthDate.month + monthDate.year) % Math.max(1, Math.min(18, finalPool.length))];
          if (!pick) return st;

          const relEval = computeScoutReportReliability(
            st,
            st.assignedRegion,
            nextDepartment.budgetAllocation,
          );
          const { knowledge } = computePlayerKnowledge(
            pick,
            nextKnowledge[pick.id],
            nextProfile,
            monthDate,
            "STAFF_SCOUT",
            relEval.effectiveAccuracy >= 80 ? 2 : 1,
            st.name,
            "Department Scout",
          );
          const noisyMin = clamp(knowledge.estOvrMin - (relEval.unfamiliarWarning ? 2 : 0), 40, 95);
          const noisyMax = clamp(knowledge.estOvrMax + (relEval.unfamiliarWarning ? 2 : 0), noisyMin, 99);
          ensureKnowledge()[pick.id] = {
            ...knowledge,
            estOvrMin: noisyMin,
            estOvrMax: noisyMax,
          };

          monthReports.push({
            id: uid("srep"),
            date: monthDate,
            staffScoutId: st.id,
            staffScoutName: st.name,
            playerId: pick.id,
            playerName: pick.name,
            playerClub: pick.club,
            playerPosition: pick.position,
            playerAge: pick.age,
            headline: `${pick.name} (${pick.age}y ${pick.position}) flagged in ${REGION_META[st.assignedRegion].short}`,
            summary: `${st.name} (Eff. ACC ${relEval.effectiveAccuracy}%) estimates ${noisyMin}–${noisyMax} OVR (${knowledge.estPotMin}–${knowledge.estPotMax} POT). ${pick.playingStyle}, est. €${knowledge.estMarketValueMin}–${knowledge.estMarketValueMax}M. ${relEval.unfamiliarWarning ? relEval.note : ""}`,
            recommendedAction: knowledge.recommendationVerdict === "SIGN_IMMEDIATELY" ? "SHORTLIST" : "PERSONAL_FOLLOWUP",
            reviewed: false,
          });

          return { ...st, reportsSubmitted: st.reportsSubmitted + 1 };
        });

        if (monthReports.length > 0) {
          newStaffReports.unshift(...monthReports);
          nextInbox.unshift({
            id: uid("msg"),
            date: monthDate,
            fromName: "Scouting Department Desk",
            fromRole: "Monthly Staff Briefing",
            clubName: nextEmployment.clubName || undefined,
            category: "STAFF_REPORT",
            subject: `${monthReports.length} New Staff Scouting Reports Ready`,
            body: `Your scouting staff filed reports on ${monthReports.map((r) => r.playerName).join(", ")}. Review them in the Scouting Department tab.`,
            read: false,
            actioned: false,
          });
        }
      }
    }

    if (nextDepartment.unlocked && workingStaff.length > 0 && newStaffReports.length > 0) {
      nextDepartment = {
        ...nextDepartment,
        staffScouts: workingStaff,
        pendingStaffReports: [...newStaffReports, ...nextDepartment.pendingStaffReports].slice(0, 24),
      };
    }
  }

  // 2. Watchlist & Living World Events (debuts, breakthroughs, injuries, contract expiry, market moves)
  const watchedIds = Object.values(nextKnowledge)
    .filter((k) => k.watched)
    .map((k) => k.playerId);

  for (const pid of watchedIds) {
    const p = nextPlayers[pid];
    const k = nextKnowledge[pid];
    if (!p || !k) continue;

    // Follow-up reminder check
    if (k.nextFollowUpDate && compareDates(k.nextFollowUpDate, nextDate) <= 0) {
      ensureKnowledge()[pid] = { ...k, nextFollowUpDate: null };
      nextInbox.unshift({
        id: uid("msg"),
        date: nextDate,
        fromName: "Watchlist Scheduler",
        fromRole: "Follow-Up Alert",
        category: "PLAYER_ALERT",
        subject: `Scheduled Follow-Up Due: ${p.name}`,
        body: `Your planned reassessment for ${p.name} (${p.club}) is due. Attend an upcoming fixture or file a fresh report to update your dossier.`,
        read: false,
        actioned: false,
        playerId: pid,
      });
    }

    // Dynamic development / debut / transfer availability alerts
    const eventRoll = seededUnit(pid + "_" + nextDate.year + "_" + nextDate.month + "_" + Math.floor(nextDate.day / 7));
    if (eventRoll < 0.08) {
      let alertCategory: "DEBUT" | "DEVELOPMENT" | "CONTRACT" | "INJURY" | "VALUE_SURGE" | "BREAKOUT" = "DEVELOPMENT";
      let headline = "";
      let detail = "";

      if (!p.hasMadeSeniorDebut && p.age <= 20) {
        alertCategory = "DEBUT";
        headline = `${p.name} Makes First-Team Debut`;
        detail = `${p.club} handed ${p.name} (${p.age}) his senior breakthrough appearance. Scouts across ${p.league} took notice.`;
        ensurePlayers()[pid] = {
          ...p,
          hasMadeSeniorDebut: true,
          trueOvr: Math.min(p.truePotential, p.trueOvr + 1),
          marketValue: Number((p.marketValue * 1.25).toFixed(1)),
        };
      } else if (p.age <= 22 && p.trueOvr < p.truePotential - 2) {
        alertCategory = "BREAKOUT";
        const newOvr = Math.min(p.truePotential, p.trueOvr + 2);
        const newVal = Number((p.marketValue * 1.28 + 1.5).toFixed(1));
        headline = `Breakout Development: ${p.name}`;
        detail = `${p.name} is experiencing a sharp upward surge at ${p.club}, driving estimated valuation higher.`;
        ensurePlayers()[pid] = { ...p, trueOvr: newOvr, marketValue: newVal, isBreakoutProspect: true };
      } else if (p.contractYearsLeft <= 1 && p.transferStatus !== "AVAILABLE") {
        alertCategory = "CONTRACT";
        headline = `${p.name} Enters Final Contract Year`;
        detail = `Contract talks at ${p.club} have stalled—${p.name} could be available below market value.`;
        ensurePlayers()[pid] = { ...p, transferStatus: "AVAILABLE" };
      } else if (!p.injuryStatus.injured && eventRoll < 0.025) {
        alertCategory = "INJURY";
        const weeks = 3 + (hashSeed(pid + nextDate.day) % 6);
        headline = `Injury Update: ${p.name} Sidelined (${weeks} wks)`;
        detail = `${p.name} sustained a muscle strain in training and is expected out for ${weeks} weeks.`;
        ensurePlayers()[pid] = {
          ...p,
          injuryStatus: { injured: true, type: "Muscle Strain", weeksRemaining: weeks },
          injuryHistory: [{ date: nextDate, type: "Muscle Strain", weeksOut: weeks, severity: weeks >= 6 ? "Moderate" : "Minor" }, ...p.injuryHistory],
        };
      }

      if (headline) {
        ensureKnowledge()[pid] = {
          ...nextKnowledge[pid],
          watchTimeline: [
            { id: uid("wt"), date: nextDate, category: alertCategory, headline, detail },
            ...nextKnowledge[pid].watchTimeline,
          ].slice(0, 20),
        };
        nextInbox.unshift({
          id: uid("msg"),
          date: nextDate,
          fromName: "Global Scouting Wire",
          fromRole: "Watchlist Monitor",
          category: "PLAYER_ALERT",
          subject: headline,
          body: detail,
          read: false,
          actioned: false,
          playerId: pid,
        });
      }
    }
  }

  // 2B & 2C & 3: World Competitions, Market Transfers & Season Rollover
  // When using the Phase 5 Shared Canonical World, advance it atomically once for both Agent & Scout Careers.
  let nextClubProfiles: Record<string, ClubRecruitmentProfile> = save.clubProfiles;
  let clubProfilesCloned = false;
  const ensureClubProfiles = (): Record<string, ClubRecruitmentProfile> => {
    if (!clubProfilesCloned) {
      nextClubProfiles = { ...nextClubProfiles };
      clubProfilesCloned = true;
    }
    return nextClubProfiles;
  };
  let nextWorldSchedule: LeagueSeasonSchedule = save.worldSchedule
    ? save.worldSchedule
    : hydrateOrBuildScoutWorldSchedule(nextClubProfiles, nextDate, save.worldSchedule);
  let nextStandings: Record<string, LeagueTableEntry[]> | undefined = nextWorldSchedule.standings;
  let nextEvolutionLog: WorldEvolutionRecord[] = save.worldEvolutionLog
    ? [...save.worldEvolutionLog]
    : [];
  let nextRecentTransfers: WorldTransferRecord[] = save.recentWorldTransfers
    ? [...save.recentWorldTransfers]
    : [];

  let latestSharedWorld: ReturnType<typeof advanceSharedWorld>["world"] | null = null;

  if (save.playerPoolMode !== "GENERATED_WORLD") {
    const universeId = save.sharedUniverseId || DEFAULT_SHARED_UNIVERSE_ID;
    const priorityLeagues = new Set<string>();
    if (nextEmployment.league) priorityLeagues.add(nextEmployment.league);
    for (const f of save.fixtures.slice(0, 8)) {
      if (f.competition) priorityLeagues.add(f.competition);
    }
    const sharedAdvance = advanceSharedWorld(universeId, nextDate, {
      priorityLeagues,
      sourceMode: "SCOUT",
      deferPersist: options?.deferPersist,
    });
    latestSharedWorld = sharedAdvance.world;

    if (crossedSeason || sharedAdvance.seasonDigest) {
      nextWorldSchedule = sharedSnapshotToLeagueSchedule(sharedAdvance.world);
      nextStandings = nextWorldSchedule.standings;

      for (const c of Object.values(sharedAdvance.world.clubsById)) {
        if (c.name === "Free Agent") continue;
        ensureClubProfiles()[c.name] = canonicalClubToRecruitmentProfile(c);
      }

      for (const canon of Object.values(sharedAdvance.world.playersById)) {
        if (canon.isRetired) {
          if (nextPlayers[canon.id] && (nextKnowledge[canon.id]?.watched || save.shortlist.some((s) => s.playerId === canon.id))) {
            nextInbox.unshift({
              id: uid("msg"),
              date: nextDate,
              fromName: "Global Career Wire",
              fromRole: "Retirement Alert",
              clubName: nextPlayers[canon.id].club,
              category: "PLAYER_ALERT",
              subject: `Player Retired: ${nextPlayers[canon.id].name} (${nextPlayers[canon.id].age})`,
              body: `Watched player ${nextPlayers[canon.id].name} (${nextPlayers[canon.id].position}, last at ${nextPlayers[canon.id].club}) has announced retirement from professional football.`,
              read: false,
              actioned: true,
              playerId: canon.id,
            });
          }
          delete ensurePlayers()[canon.id];
          continue;
        }
        ensurePlayers()[canon.id] = canonicalPlayerToScoutWorldPlayer(canon);
      }
    } else {
      for (const pid of watchedIds) {
        const canon = sharedAdvance.world.playersById[pid];
        if (canon && nextPlayers[pid]) {
          ensurePlayers()[pid] = {
            ...nextPlayers[pid],
            seasonGoals: canon.seasonGoals,
            seasonAssists: canon.seasonAssists,
            seasonApps: canon.seasonApps,
          };
        }
      }
    }

    // Watchlist notifications for canonical transfers
    for (const tr of sharedAdvance.transfers) {
      if (nextKnowledge[tr.playerId]?.watched || save.shortlist.some((s) => s.playerId === tr.playerId)) {
        if (nextKnowledge[tr.playerId]) {
          ensureKnowledge()[tr.playerId] = {
            ...nextKnowledge[tr.playerId],
            watchTimeline: [
              {
                id: uid("wt"),
                date: nextDate,
                category: "TRANSFER" as const,
                headline: `Transferred to ${tr.toClubName} (${tr.dealType === "FREE" ? "Free" : `€${tr.feeM}M`})`,
                detail: `${tr.toClubName} (${tr.toLeague}) signed ${tr.playerName} from ${tr.fromClubName}. ${tr.reason}`,
              },
              ...nextKnowledge[tr.playerId].watchTimeline,
            ].slice(0, 20),
          };
        }
        nextInbox.unshift({
          id: uid("msg"),
          date: nextDate,
          fromName: "Global Transfer Wire",
          fromRole: "Market Alert",
          clubName: tr.toClubName,
          category: "PLAYER_ALERT",
          subject: `Market Transfer: ${tr.playerName} Joins ${tr.toClubName}`,
          body: `${tr.toClubName} (${tr.toLeague}) signed ${tr.playerName} (${tr.age}y ${tr.position}) from ${tr.fromClubName} (${tr.reason}).`,
          read: false,
          actioned: false,
          playerId: tr.playerId,
        });
      }
    }

    nextRecentTransfers = sharedAdvance.world.transferLedger.slice(0, 60).map((t) => ({
      id: t.id,
      date: { ...t.date },
      playerId: t.playerId,
      playerName: t.playerName,
      position: t.position,
      age: t.age,
      fromClub: t.fromClubName,
      toClub: t.toClubName,
      toLeague: t.toLeague,
      fee: t.feeM,
      reason: t.reason,
    }));

    if (crossedSeason || sharedAdvance.seasonDigest) {
      nextProfile.seasonsCompleted += 1;
      if (nextEmployment.clubName && nextClubProfiles[nextEmployment.clubName]) {
        const empClub = nextClubProfiles[nextEmployment.clubName];
        nextEmployment = {
          ...nextEmployment,
          league: empClub.league,
          clubTier: empClub.tier,
        };
      }
      if (sharedAdvance.seasonDigest) {
        const dig = sharedAdvance.seasonDigest;
        const digestHeadline = `${dig.seasonLabel} Global Evolution: ${dig.transfersCount} Transfers & ${dig.promotions.length} Promotions`;
        nextEvolutionLog = [
          {
            season: dig.seasonLabel,
            headline: digestHeadline,
            champions: dig.champions.map((c) => ({ league: c.league, club: c.club })),
            promotions: dig.promotions.map((p) => `${p.clubName} -> ${p.toLeague}`),
            relegations: dig.relegations.map((r) => `${r.clubName} -> ${r.toLeague}`),
          },
          ...nextEvolutionLog,
        ].slice(0, 12);

        nextInbox.unshift({
          id: uid("msg"),
          date: nextDate,
          fromName: "Global Football Governance",
          fromRole: "Season Evolution Digest",
          category: "GENERAL",
          subject: digestHeadline,
          body: `${dig.youthIntakeCount} U18 academy prospects entered global squads (${dig.retirementsCount} veterans retired, ${dig.transfersCount} transfers recorded). Promotions & relegations applied across domestic pyramids.`,
          read: false,
          actioned: true,
        });
      }
    }
  } else {
    // Legacy isolated GENERATED_WORLD simulation branch
    nextWorldSchedule = hydrateOrBuildScoutWorldSchedule(
      nextClubProfiles,
      nextDate,
      save.worldSchedule,
    );
    nextStandings = nextWorldSchedule.standings;

    const schedSim = simulateScoutScheduleUpToDate(
      nextPlayers,
      nextClubProfiles,
      nextWorldSchedule,
      nextDate,
    );
    nextPlayers = schedSim.nextPlayers;
    nextWorldSchedule = schedSim.nextSchedule;
    nextStandings = schedSim.nextStandings;
    nextClubProfiles = schedSim.nextClubProfiles;

    if (days >= 7 && schedSim.simulatedCount > 0) {
      const mgrShift = evaluateDynamicManagerChanges(nextClubProfiles, nextDate);
      nextClubProfiles = mgrShift.nextClubProfiles;
      for (const h of mgrShift.headlines) {
        nextInbox.unshift({
          id: uid("msg"),
          date: nextDate,
          fromName: "Global Tactical Desk",
          fromRole: "Managerial Update",
          clubName: h.clubName,
          category: "GENERAL",
          subject: h.subject,
          body: h.body,
          read: false,
          actioned: true,
        });
      }
    }

    if (days >= 7) {
      const weeksPassed = Math.max(1, Math.floor(days / 7));
      for (const pid of Object.keys(nextPlayers)) {
        const p = nextPlayers[pid];
        if (p.injuryStatus.injured) {
          const rem = Math.max(0, p.injuryStatus.weeksRemaining - weeksPassed);
          ensurePlayers()[pid] = {
            ...p,
            injuryStatus: { injured: rem > 0, type: rem > 0 ? p.injuryStatus.type : undefined, weeksRemaining: rem },
          };
        }
      }
    }

    if ((nextPhase === "SUMMER_OPEN" || nextPhase === "JANUARY_OPEN") && days >= 7) {
      const allClubs = Object.values(nextClubProfiles).filter((c) => c.clubName !== nextEmployment.clubName);
      const buyers = allClubs.filter((c) => c.tier <= 3 && c.transferBudget >= 8);
      const hotTargets = Object.values(nextPlayers)
        .filter(
          (p) =>
            p.club !== nextEmployment.clubName &&
            (p.isBreakoutProspect ||
              p.contractYearsLeft <= 1 ||
              (p.form ?? 6.8) >= 7.25 ||
              p.transferStatus === "AVAILABLE" ||
              p.transferStatus === "IN_DEMAND") &&
            p.age <= 29,
        )
        .sort(
          (a, b) =>
            hashSeed(a.id + nextDate.year + nextDate.month + nextDate.day) -
            hashSeed(b.id + nextDate.year + nextDate.month + nextDate.day),
        )
        .slice(0, 12);

      let dealsThisTick = 0;
      for (const target of hotTargets) {
        if (dealsThisTick >= 4) break;
        if (seededUnit(`ai_tx_${target.id}_${nextDate.month}_${nextDate.day}`) > 0.45) continue;

        const sellerRep = nextClubProfiles[target.club]?.reputation ?? 62;
        const buyer =
          buyers.find(
            (b) =>
              b.clubName !== target.club &&
              b.reputation >= sellerRep + 2 &&
              b.transferBudget >= target.marketValue * 0.9 &&
              (b.weakPositions.includes(target.position) ||
                b.priorityNeeds.some((n) => n.position === target.position && target.age <= n.maxAge + 2)),
          ) ||
          buyers.find(
            (b) =>
              b.clubName !== target.club &&
              b.reputation >= sellerRep + 6 &&
              b.transferBudget >= target.marketValue * 1.05,
          );
        if (!buyer) continue;

        const fee = Number(
          Math.max(0.5, target.marketValue * (target.contractYearsLeft <= 1 ? 0.65 : 1.12)).toFixed(1),
        );
        const oldClub = target.club;
        const matchedNeed = buyer.priorityNeeds.find((n) => n.position === target.position);
        const reason = matchedNeed
          ? `Filled ${buyer.formation} ${matchedNeed.roleProfile} need`
          : target.contractYearsLeft <= 1
            ? "Expiring-contract market opportunity"
            : (target.form ?? 6.8) >= 7.25
              ? `Signed after ${(target.form ?? target.avgMatchRating).toFixed(2)} form surge`
              : "Long-term squad upgrade";

        ensurePlayers()[target.id] = {
          ...target,
          previousClubs: [...target.previousClubs, oldClub],
          club: buyer.clubName,
          league: buyer.league,
          region: buyer.region,
          contractYearsLeft: 4,
          transferStatus: "UNTROUBLED",
          marketValue: Number((fee * 1.08).toFixed(1)),
        };

        ensureClubProfiles()[buyer.clubName] = {
          ...buyer,
          transferBudget: Math.max(2, Math.round(buyer.transferBudget - fee)),
          weakPositions: buyer.weakPositions.filter((pos) => pos !== target.position),
        };
        const sellerProf = nextClubProfiles[oldClub];
        if (sellerProf) {
          ensureClubProfiles()[oldClub] = {
            ...sellerProf,
            transferBudget: Math.round(sellerProf.transferBudget + fee * 0.72),
          };
        }

        nextRecentTransfers.unshift({
          id: uid("wtx"),
          date: nextDate,
          playerId: target.id,
          playerName: target.name,
          position: target.position,
          age: target.age,
          fromClub: oldClub,
          toClub: buyer.clubName,
          toLeague: buyer.league,
          fee,
          reason,
        });
        dealsThisTick += 1;

        if (nextKnowledge[target.id]?.watched || save.shortlist.some((s) => s.playerId === target.id)) {
          if (nextKnowledge[target.id]) {
            ensureKnowledge()[target.id] = {
              ...nextKnowledge[target.id],
              watchTimeline: [
                {
                  id: uid("wt"),
                  date: nextDate,
                  category: "TRANSFER" as const,
                  headline: `Transferred to ${buyer.clubName} (€${fee}M)`,
                  detail: `${buyer.clubName} (${buyer.league}) moved quickly to sign ${target.name} from ${oldClub}. ${reason}.`,
                },
                ...nextKnowledge[target.id].watchTimeline,
              ].slice(0, 20),
            };
          }
          nextInbox.unshift({
            id: uid("msg"),
            date: nextDate,
            fromName: "Global Transfer Wire",
            fromRole: "Rival Market Alert",
            clubName: buyer.clubName,
            category: "PLAYER_ALERT",
            subject: `Rival Deal Alert: ${target.name} Signs for ${buyer.clubName} (€${fee}M)`,
            body: `${buyer.clubName} (${buyer.league}) completed a €${fee}M move for ${target.name} (${target.age}y ${target.position}) from ${oldClub}. (${reason})`,
            read: false,
            actioned: false,
            playerId: target.id,
          });
        }
      }
      nextRecentTransfers = nextRecentTransfers.slice(0, 40);
    }

    if (crossedSeason) {
      nextProfile.seasonsCompleted += 1;
      let retiredCount = 0;

      for (const pid of Object.keys(nextPlayers)) {
        const p = nextPlayers[pid];
        const newAge = p.age + 1;

        const retirementChance = newAge >= 41 ? 0.9 : newAge >= 40 ? 0.8 : 0.72;
        if (newAge >= 38 && seededUnit(pid + "ret" + nextDate.year) < retirementChance) {
          const isWatched = Boolean(nextKnowledge[pid]?.watched);
          const isShortlisted = save.shortlist.some((s) => s.playerId === pid);
          if (isWatched || isShortlisted) {
            if (nextKnowledge[pid]) {
              ensureKnowledge()[pid] = {
                ...nextKnowledge[pid],
                watched: false,
                monitoringStatus: "NONE",
                watchTimeline: [
                  {
                    id: uid("wt"),
                    date: nextDate,
                    category: "DEVELOPMENT" as const,
                    headline: `Retired at age ${newAge}`,
                    detail: `${p.name} concluded their playing career after representing ${p.club} (${p.league}).`,
                  },
                  ...nextKnowledge[pid].watchTimeline,
                ].slice(0, 20),
              };
            }
            nextInbox.unshift({
              id: uid("msg"),
              date: nextDate,
              fromName: "Global Career Wire",
              fromRole: "Retirement Alert",
              clubName: p.club,
              category: "PLAYER_ALERT",
              subject: `Player Retired: ${p.name} (${newAge})`,
              body: `Watched player ${p.name} (${p.position}, last at ${p.club}) has officially retired from professional football at age ${newAge}.`,
              read: false,
              actioned: true,
              playerId: pid,
            });
          }
          delete ensurePlayers()[pid];
          retiredCount += 1;
          continue;
        }

        const formBonus = (p.form ?? 6.8) >= 7.25 ? 1 : 0;
        let ovrDelta = 0;
        if (newAge <= 21 && p.trueOvr < p.truePotential) {
          ovrDelta = Math.min(
            p.truePotential - p.trueOvr,
            1 + formBonus + Math.floor(seededUnit(pid + nextDate.year) * 3),
          );
        } else if (newAge <= 25 && p.trueOvr < p.truePotential) {
          ovrDelta = Math.min(
            p.truePotential - p.trueOvr,
            (seededUnit(pid + nextDate.year) < 0.65 ? 1 : 0) + formBonus,
          );
        } else if (newAge >= 32) {
          ovrDelta = -(1 + (seededUnit(pid + nextDate.year) < 0.45 ? 1 : 0));
        }

        const nextOvr = clamp(p.trueOvr + ovrDelta, 48, 95);
        const nextContract = Math.max(1, p.contractYearsLeft - 1);
        const nextValue = Number(
          clamp(
            p.marketValue * (ovrDelta > 0 ? 1.18 : ovrDelta < 0 ? 0.8 : 0.98) * (nextContract === 1 ? 0.78 : 1),
            0.2,
            195,
          ).toFixed(1),
        );

        ensurePlayers()[pid] = {
          ...p,
          age: newAge,
          trueOvr: nextOvr,
          marketValue: nextValue,
          contractYearsLeft: nextContract === 1 && seededUnit(pid + "ren" + nextDate.year) < 0.48 ? 3 : nextContract,
          transferStatus: nextContract <= 1 ? "EXPIRING" : p.transferStatus,
          seasonApps: 0,
          seasonGoals: 0,
          seasonAssists: 0,
          seasonCleanSheets: 0,
          seasonMinutes: 0,
          lastOvrSnapshot: p.trueOvr,
          lastValueSnapshot: p.marketValue,
        };
      }

      const evo = evolveScoutWorldSeason(
        nextPlayers,
        nextClubProfiles,
        nextStandings,
        save.seasonLabel,
        nextDate.year,
      );
      nextPlayers = evo.nextPlayers;
      playersCloned = true;
      nextClubProfiles = evo.nextClubProfiles;
      clubProfilesCloned = true;
      const prevScheduleSnapshot = nextWorldSchedule;
      nextWorldSchedule = hydrateOrBuildScoutWorldSchedule(
        nextClubProfiles,
        nextDate,
        undefined,
        prevScheduleSnapshot,
      );
      nextStandings = nextWorldSchedule.standings;
      nextEvolutionLog = [evo.evolutionRecord, ...nextEvolutionLog].slice(0, 12);

      if (nextEmployment.clubName && nextClubProfiles[nextEmployment.clubName]) {
        const empClub = nextClubProfiles[nextEmployment.clubName];
        nextEmployment = {
          ...nextEmployment,
          league: empClub.league,
          clubTier: empClub.tier,
        };
      }

      const { newPlayers, headline } = generateAnnualYouthIntake(nextPlayers, nextDate.year);
      for (const np of newPlayers) {
        ensurePlayers()[np.id] = np;
      }

      nextInbox.unshift({
        id: uid("msg"),
        date: nextDate,
        fromName: "Global Football Governance",
        fromRole: "Season Evolution Digest",
        category: "GENERAL",
        subject: evo.evolutionRecord.headline,
        body: `${evo.evolutionRecord.promotions.length ? `Promoted: ${evo.evolutionRecord.promotions.join(", ")}. ` : ""}${evo.evolutionRecord.relegations.length ? `Relegated: ${evo.evolutionRecord.relegations.join(", ")}. ` : ""}Club transfer budgets, league divisions, and recruitment needs have updated for the new campaign.`,
        read: false,
        actioned: true,
      });

      nextInbox.unshift({
        id: uid("msg"),
        date: nextDate,
        fromName: "Global Academy Registry",
        fromRole: "Annual Youth Intake",
        category: "GENERAL",
        subject: headline,
        body: `A new class of ${newPlayers.length} generated U18 academy graduates has entered clubs across all 6 scouting regions (${retiredCount} veterans retired). Filter by U19 or attend Youth Showcase fixtures to uncover the next generation early.`,
        read: false,
        actioned: true,
      });
    }
  }

  // 4. Assignment Deadlines & New Club Assignments
  nextAssignments = nextAssignments.map((a) => {
    if (a.status !== "ACTIVE") return a;
    if (compareDates(a.deadlineDate, nextDate) < 0) {
      if (a.recommendations.length > 0) {
        const avgFit = Math.round(a.recommendations.reduce((s, r) => s + r.fitScore, 0) / a.recommendations.length);
        return {
          ...a,
          status: "COMPLETED",
          clubEvaluationScore: avgFit,
          clubSummaryFeedback: `Deadline reached with ${a.recommendations.length} recommendation(s) evaluated (${avgFit}/100).`,
        };
      }
      nextEmployment.boardTrust = clamp(nextEmployment.boardTrust - 8, 5, 100);
      nextEmployment.failedDeadlinesAtClub += 1;
      nextProfile.clubSatisfaction = clamp(nextProfile.clubSatisfaction - 8, 5, 100);
      nextStats.assignmentsFailed += 1;
      nextInbox.unshift({
        id: uid("msg"),
        date: nextDate,
        fromName: a.issuedBy,
        fromRole: "Sporting Director",
        clubName: a.clubName,
        category: "ASSIGNMENT",
        subject: `Missed Assignment Deadline: ${a.title}`,
        body: `No player recommendations were submitted before ${formatScoutDate(a.deadlineDate)}. Club trust has dropped.`,
        read: false,
        actioned: true,
        assignmentId: a.id,
      });
      return { ...a, status: "FAILED" };
    }
    return a;
  });

  if (crossedSeason) {
    const recomputed = computeClubRecruitmentProfiles(nextPlayers);
    const merged: Record<string, ClubRecruitmentProfile> = { ...recomputed };
    for (const [cname, evolved] of Object.entries(nextClubProfiles)) {
      const fresh = recomputed[cname];
      merged[cname] = fresh
        ? {
            ...fresh,
            league: evolved.league,
            tier: evolved.tier,
            reputation: evolved.reputation,
            transferBudget: evolved.transferBudget,
            promotionRelegationStatus: evolved.promotionRelegationStatus,
            seasonObjectives: evolved.seasonObjectives,
          }
        : evolved;
    }
    nextClubProfiles = merged;
  }

  // Issue fresh club assignment if employed and fewer than 2 active
  if (nextEmployment.status === "EMPLOYED" && nextEmployment.clubName) {
    const activeCount = nextAssignments.filter((a) => a.status === "ACTIVE").length;
    const clubProf = nextClubProfiles[nextEmployment.clubName];
    if (clubProf && activeCount < 2 && (crossedMonth || activeCount === 0)) {
      const freshAsg = generateClubAssignment(clubProf, nextDate, nextAssignments);
      nextAssignments = [freshAsg, ...nextAssignments];
      nextInbox.unshift({
        id: uid("msg"),
        date: nextDate,
        fromName: clubProf.sportingDirector,
        fromRole: "Sporting Director",
        clubName: clubProf.clubName,
        category: "ASSIGNMENT",
        subject: `New Assignment: ${freshAsg.title}`,
        body: `Target: ${freshAsg.targetPosition} (${freshAsg.desiredProfile}), max age ${freshAsg.maxAge}, budget up to €${freshAsg.budgetMax}M. Deadline: ${formatScoutDate(freshAsg.deadlineDate)}.`,
        read: false,
        actioned: false,
        assignmentId: freshAsg.id,
      });
    }

    // Gradual board consequences: formal warning & travel budget check BEFORE any dismissal
    if (
      nextEmployment.boardTrust < 38 &&
      (nextEmployment.boardWarningCount ?? 0) === 0
    ) {
      nextEmployment = {
        ...nextEmployment,
        boardWarningCount: 1,
      };
      nextProfile = {
        ...nextProfile,
        travelBudget: Math.max(600, Math.round(nextProfile.travelBudget * 0.75)),
      };
      nextInbox.unshift({
        id: uid("msg"),
        date: nextDate,
        fromName: clubProf?.presidentOrOwner || "Board of Directors",
        fromRole: "Club Executive",
        clubName: nextEmployment.clubName,
        category: "MEETING",
        subject: `Formal Board Warning — ${nextEmployment.clubName}`,
        body: `Leadership has placed your scouting performance under formal review after recent setbacks (Board Trust ${nextEmployment.boardTrust}%). Travel budget has been trimmed temporarily; deliver strong Stage 3+ recommendations or request a Boardroom Review to restore confidence.`,
        read: false,
        actioned: false,
      });
    } else if (
      nextEmployment.boardTrust <= 20 &&
      ((nextEmployment.boardWarningCount ?? 0) >= 1 || nextEmployment.failedDeadlinesAtClub >= 3)
    ) {
      const firedClub = nextEmployment.clubName;
      nextInbox.unshift({
        id: uid("msg"),
        date: nextDate,
        fromName: clubProf?.presidentOrOwner || "Board of Directors",
        fromRole: "Club Executive",
        clubName: firedClub,
        category: "DISMISSAL",
        subject: `Contract Terminated by ${firedClub}`,
        body: `Following the formal warning and continued recruitment shortfalls, ${firedClub} has relieved you of your scouting duties. You return to independent status to rebuild.`,
        read: false,
        actioned: true,
      });
      nextEmployment = {
        status: "FREELANCE",
        clubName: null,
        league: null,
        clubTier: 5,
        roleTitle: nextProfile.rank,
        monthlySalary: 0,
        contractEndDate: null,
        joinedDate: null,
        boardTrust: 50,
        managerTrust: 50,
        assignmentsCompletedAtClub: 0,
        failedDeadlinesAtClub: 0,
        boardWarningCount: 0,
      };
      nextDepartment = { ...nextDepartment, unlocked: false };
    }
  }

  // 4B. Rival Scouts & Independent Club Competition (weekly scouting escalation on prospects)
  if (days >= 4 || nextDate.day % 7 === 0) {
    const rivalTick = simulateRivalScoutActivity(
      nextPlayers,
      nextClubProfiles,
      nextKnowledge,
      nextDate,
      nextEmployment.clubName,
    );
    nextPlayers = rivalTick.nextPlayers;
    for (const alert of rivalTick.rivalAlerts.slice(0, 2)) {
      if (nextKnowledge[alert.playerId]) {
        ensureKnowledge()[alert.playerId] = {
          ...nextKnowledge[alert.playerId],
          watchTimeline: [
            {
              id: uid("wt"),
              date: nextDate,
              category: "TRANSFER" as const,
              headline: `${alert.rivalClub} ${alert.intensity === "PREPARING_BID" ? "Preparing Bid" : "Scouting Live"}`,
              detail: `Rival scouts from ${alert.rivalClub} were spotted monitoring ${alert.playerName}. Move fast if you want to recommend him first.`,
            },
            ...nextKnowledge[alert.playerId].watchTimeline,
          ].slice(0, 20),
        };
      }
      nextInbox.unshift({
        id: uid("msg"),
        date: nextDate,
        fromName: "Market Intelligence Wire",
        fromRole: "Rival Scouting Alert",
        clubName: alert.rivalClub,
        category: "PLAYER_ALERT",
        subject: `Rival Scout Alert: ${alert.rivalClub} Tracking ${alert.playerName}`,
        body: `Reports confirm ${alert.rivalClub} is actively ${alert.intensity === "PREPARING_BID" ? "preparing a formal bid for" : "live-scouting"} ${alert.playerName}.`,
        read: false,
        actioned: false,
        playerId: alert.playerId,
      });
    }
  }

  // 5. Proactive Inbound Club Job Offers / Headhunting
  nextJobOffers = nextJobOffers.map((o) =>
    o.status === "PENDING" && compareDates(o.expiresDate, nextDate) < 0 ? { ...o, status: "EXPIRED" } : o,
  );
  const pendingOffers = nextJobOffers.filter((o) => o.status === "PENDING").length;
  if (crossedMonth && pendingOffers < 2 && seededUnit("offer_" + nextDate.year + "_" + nextDate.month) < 0.62) {
    const eligibleClubs = Object.values(nextClubProfiles).filter(
      (c) =>
        c.clubName !== nextEmployment.clubName &&
        Math.abs(c.reputation - (nextProfile.reputation + 16)) <= 16 &&
        c.squadCount >= 6,
    );
    if (eligibleClubs.length > 0) {
      const chosen = eligibleClubs[hashSeed("pick_" + nextDate.year + "_" + nextDate.month) % eligibleClubs.length];
      const offeredRole = determineOfferRoleForScout(nextProfile.rank, chosen.tier, nextProfile.reputation);
      const rMeta = SCOUT_RANK_META[offeredRole];
      const tMult = chosen.tier === 1 ? 1.35 : chosen.tier === 2 ? 1.05 : 0.82;
      const offer: JobOfferPayload = {
        id: uid("job"),
        clubName: chosen.clubName,
        league: chosen.league,
        clubTier: chosen.tier,
        offeredRole,
        monthlySalary: Math.round(rMeta.baseSalary * tMult),
        contractYears: 3,
        travelBudget: Math.round(rMeta.travelAllowance * tMult),
        departmentBudget: rMeta.unlocksDepartment ? (chosen.tier === 1 ? 38000 : 22000) : undefined,
        requiresInterview: chosen.tier <= 2,
        expiresDate: addDays(nextDate, 24),
        status: "PENDING",
        pitch: `${chosen.sportingDirector} at ${chosen.clubName} (${chosen.league}) has been tracking your scouting dossiers and wants to discuss the ${rMeta.label} position.`,
      };
      nextJobOffers.unshift(offer);
      nextInbox.unshift({
        id: uid("msg"),
        date: nextDate,
        fromName: chosen.sportingDirector,
        fromRole: "Sporting Director",
        clubName: chosen.clubName,
        category: offer.requiresInterview ? "INTERVIEW" : "JOB_OFFER",
        subject: `${offer.requiresInterview ? "Approach & Interview" : "Contract Offer"}: ${chosen.clubName} (${rMeta.shortLabel})`,
        body: offer.pitch,
        read: false,
        actioned: false,
        jobOffer: offer,
      });
    }
  }

  // 6. Refresh Fixtures when upcoming pool runs low
  const remainingFutureFixtures = save.fixtures.filter(
    (f) => !f.completed && compareDates(f.date, nextDate) >= 0,
  );
  const completedFixtures = save.fixtures.filter((f) => f.completed).slice(-25);
  let nextFixtures = [...completedFixtures, ...remainingFutureFixtures];
  if (remainingFutureFixtures.length < 14) {
    const fixtureSchedule =
      latestSharedWorld && !crossedSeason
        ? sharedSnapshotToLeagueSchedule(latestSharedWorld)
        : nextWorldSchedule;
    const generated = generateUpcomingFixtures(
      nextDate,
      nextClubProfiles,
      nextPlayers,
      nextProfile.preferredRegions,
      nextProfile.reputation,
      fixtureSchedule,
    );
    nextFixtures = [...completedFixtures, ...remainingFutureFixtures, ...generated];
  }

  const unfinishedAssignments = nextAssignments.filter(
    (a) => a.status !== "COMPLETED" && a.status !== "FAILED",
  );
  const finishedAssignments = nextAssignments
    .filter((a) => a.status === "COMPLETED" || a.status === "FAILED")
    .slice(0, 30);
  nextAssignments = [...unfinishedAssignments, ...finishedAssignments];

  let updatedSave: ScoutCareerSave = {
    ...save,
    updatedAt: Date.now(),
    currentDate: nextDate,
    seasonLabel: getSeasonLabel(nextDate),
    windowPhase: nextPhase,
    profile: nextProfile,
    employment: nextEmployment,
    players: nextPlayers,
    clubProfiles: nextClubProfiles,
    leagueStandings: nextStandings,
    worldSchedule: nextWorldSchedule,
    worldEvolutionLog: nextEvolutionLog,
    recentWorldTransfers: nextRecentTransfers,
    knowledge: nextKnowledge,
    fixtures: nextFixtures,
    assignments: nextAssignments,
    inbox: nextInbox.slice(0, 60),
    jobOffers: nextJobOffers.slice(0, 20),
    department: nextDepartment,
    stats: {
      ...nextStats,
      playersDiscovered: Object.keys(nextKnowledge).length,
    },
  };

  // 7. Transfer Window Execution (when entering or mid-way through Summer/January open window)
  if (
    (nextPhase === "SUMMER_OPEN" || nextPhase === "JANUARY_OPEN") &&
    (prevPhase !== nextPhase || crossedMonth || days >= 14)
  ) {
    updatedSave = executeTransferWindowCycle(updatedSave);
  }

  // 8. Post-window outcome audits
  updatedSave = runPostWindowOutcomeReviews(updatedSave);

  // 8B. Periodic Interactive Boardroom Review (~every 75 days when employed)
  if (
    updatedSave.employment.status === "EMPLOYED" &&
    updatedSave.employment.clubName &&
    !updatedSave.pendingBoardReview
  ) {
    const lastRev = updatedSave.employment.lastBoardReviewDate || updatedSave.employment.joinedDate;
    if (lastRev && daysBetween(lastRev, updatedSave.currentDate) >= 75) {
      const review = buildBoardReviewSession(
        updatedSave,
        "Scheduled Quarterly Boardroom Performance Review",
      );
      if (review) {
        const clubProf = updatedSave.clubProfiles[updatedSave.employment.clubName];
        updatedSave = {
          ...updatedSave,
          pendingBoardReview: review,
          inbox: [
            {
              id: uid("msg"),
              date: updatedSave.currentDate,
              fromName: clubProf?.presidentOrOwner || clubProf?.sportingDirector || "Club Board",
              fromRole: "Boardroom Summons",
              clubName: updatedSave.employment.clubName,
              category: "MEETING" as const,
              subject: `Boardroom Review Ready — ${updatedSave.employment.clubName} (${review.grade})`,
              body: `${review.boardSummary} Visit the Recruitment & Boardroom Desk to present a discovery, defend your dossiers, expand regions, or request budget.`,
              read: false,
              actioned: false,
            },
            ...updatedSave.inbox,
          ].slice(0, 60),
        };
      }
    }
  }

  // 9. Career rank progression check (notifications only — never auto-promotes on XP)
  updatedSave = evaluateCareerProgression(updatedSave);

  // 10. Phase 4 Living World, Awards & Endgame tick
  const prevDaysCount = save.stats.daysAdvanced || 0;
  updatedSave = tickScoutPhase4LivingWorldAndEndgame(updatedSave, prevDaysCount).updatedSave;

  if (save.playerPoolMode !== "GENERATED_WORLD" && !options?.deferWorldSync) {
    updatedSave = syncScoutSaveFromSharedWorld(updatedSave).save;
  }

  return updatedSave;
}

export function requestBoardroomReview(save: ScoutCareerSave): ScoutCareerSave {
  if (save.employment.status !== "EMPLOYED" || !save.employment.clubName) return save;
  if (save.pendingBoardReview) return save;
  const review = buildBoardReviewSession(save, "Scout-Requested Boardroom Meeting");
  if (!review) return save;
  return {
    ...save,
    updatedAt: Date.now(),
    pendingBoardReview: review,
  };
}

// ============================================================================
// INITIALIZE NEW SCOUT CAREER SAVE
// ============================================================================

export function getSelectableStartingClubs(
  experience: ScoutStartingExperience,
  background?: ScoutBackground,
  preferredRegion?: ScoutRegionFocus,
): ClubRecruitmentProfile[] {
  const maxTier = background
    ? SCOUT_BACKGROUND_PRESETS[background].maxStartingClubTier
    : EXPERIENCE_PRESETS[experience].maxStartingClubTier;
  if (!cachedClubPreviewProfiles) {
    const previewPlayers = buildScoutWorldPlayers(2026, "REAL_WORLD_PLUS_REGENS", "club_catalog_preview");
    cachedClubPreviewProfiles = computeClubRecruitmentProfiles(previewPlayers);
  }
  return Object.values(cachedClubPreviewProfiles)
    .filter((c) => c.tier >= maxTier && c.squadCount >= 4)
    .sort((a, b) => {
      if (preferredRegion) {
        const aIn = a.region === preferredRegion ? 0 : 1;
        const bIn = b.region === preferredRegion ? 0 : 1;
        if (aIn !== bIn) return aIn - bIn;
      }
      return b.reputation - a.reputation;
    })
    .slice(0, 80);
}

export function getSelectableCountriesByRegion(): Record<ScoutRegionFocus, string[]> {
  if (!cachedClubPreviewProfiles) {
    const previewPlayers = buildScoutWorldPlayers(2026, "REAL_WORLD_PLUS_REGENS", "club_catalog_preview");
    cachedClubPreviewProfiles = computeClubRecruitmentProfiles(previewPlayers);
  }
  const sets: Record<ScoutRegionFocus, Set<string>> = {
    EUROPE: new Set(),
    SOUTH_AMERICA: new Set(),
    EASTERN_EUROPE: new Set(),
    NORTH_AMERICA: new Set(),
    AFRICA: new Set(),
    ASIA: new Set(),
  };
  Object.values(cachedClubPreviewProfiles).forEach((c) => {
    if (c.country && sets[c.region]) {
      sets[c.region].add(c.country);
    }
  });
  return {
    EUROPE: Array.from(sets.EUROPE).sort(),
    SOUTH_AMERICA: Array.from(sets.SOUTH_AMERICA).sort(),
    EASTERN_EUROPE: Array.from(sets.EASTERN_EUROPE).sort(),
    NORTH_AMERICA: Array.from(sets.NORTH_AMERICA).sort(),
    AFRICA: Array.from(sets.AFRICA).sort(),
    ASIA: Array.from(sets.ASIA).sort(),
  };
}

export function generateFreelanceCommission(
  clubProfiles: Record<string, ClubRecruitmentProfile>,
  currentDate: ScoutDate,
  preferredRegions: ScoutRegionFocus[],
  reputation: number,
): RecruitmentAssignment | null {
  const candidates = Object.values(clubProfiles)
    .filter(
      (c) =>
        preferredRegions.includes(c.region) &&
        c.tier >= (reputation >= 45 ? 2 : 3) &&
        c.squadCount >= 4,
    )
    .sort((a, b) => hashSeed(a.clubName + currentDate.month + currentDate.year) - hashSeed(b.clubName + currentDate.month + currentDate.year));

  const clientClub = candidates[0] || Object.values(clubProfiles).find((c) => c.tier >= 3);
  if (!clientClub) return null;

  const need = clientClub.priorityNeeds[0];
  const targetPosition = need?.position || "CM";
  const maxAge = need?.maxAge ? Math.min(25, need.maxAge) : 23;
  const budgetMax = Math.max(2, Math.min(18, Math.round((need?.maxFee || clientClub.transferBudget * 0.45) || 6)));
  const reward = clamp(Math.round(850 + (5 - clientClub.tier) * 260 + reputation * 10), 850, 2600);

  return {
    id: uid("comm"),
    clubName: clientClub.clubName,
    issuedBy: clientClub.headOfRecruitment || clientClub.sportingDirector,
    title: `Freelance Commission: ${targetPosition} for ${clientClub.clubName}`,
    targetPosition,
    desiredProfile: need?.roleProfile || `Affordable ${targetPosition} ready for ${clientClub.league}`,
    minAge: 17,
    maxAge,
    budgetMax,
    preferredRegions: [clientClub.region],
    preferredCompetitions: [clientClub.league, "Lower Divisions & Youth Showcases"],
    keyTraits: ["Strong Match Output", "Affordable Wage Structure"],
    tacticalPreference: clientClub.tacticalPhilosophy,
    priority: "HIGH",
    assignedDate: currentDate,
    deadlineDate: addDays(currentDate, 35),
    status: "ACTIVE",
    isFreelanceCommission: true,
    commissionReward: reward,
    recommendations: [],
  };
}

export function createInitialScoutCareer(config: ScoutSetupConfig): ScoutCareerSave {
  const startDate: ScoutDate = { year: config.startYear || 2026, month: 9, day: 1 };
  const background: ScoutBackground | undefined = config.background;
  const bgPreset = background ? SCOUT_BACKGROUND_PRESETS[background] : undefined;
  const expKey: ScoutStartingExperience = bgPreset
    ? bgPreset.mappedExperience
    : config.startingExperience || "BEGINNER";
  const expPreset = EXPERIENCE_PRESETS[expKey] || EXPERIENCE_PRESETS.BEGINNER;

  // Connect directly to Football Legacy's Phase 5 Canonical Shared World Database (or isolated generated world)
  const playerPoolMode = config.playerPoolMode || "REAL_WORLD_PLUS_REGENS";
  const worldSeed = `${config.scoutName}_${Date.now()}_${Math.floor(Math.random() * 100000)}`;
  let players: Record<string, ScoutWorldPlayer>;
  let clubProfiles: Record<string, ClubRecruitmentProfile>;
  let worldSchedule: LeagueSeasonSchedule;
  let leagueStandings: Record<string, LeagueTableEntry[]>;
  let sharedUniverseId: string | undefined;

  if (playerPoolMode !== "GENERATED_WORLD") {
    sharedUniverseId = DEFAULT_SHARED_UNIVERSE_ID;
    getOrInitSharedWorld(startDate.year, sharedUniverseId);
    const adv = advanceSharedWorld(sharedUniverseId, startDate, { sourceMode: "SCOUT" });
    players = {};
    for (const p of Object.values(adv.world.playersById)) {
      if (!p.isRetired) {
        players[p.id] = canonicalPlayerToScoutWorldPlayer(p);
      }
    }
    clubProfiles = {};
    for (const c of Object.values(adv.world.clubsById)) {
      if (c.name !== "Free Agent") {
        clubProfiles[c.name] = canonicalClubToRecruitmentProfile(c);
      }
    }
    worldSchedule = sharedSnapshotToLeagueSchedule(adv.world);
    leagueStandings = worldSchedule.standings;
  } else {
    const rawPlayers = buildScoutWorldPlayers(startDate.year, playerPoolMode, worldSeed);
    const rawClubProfiles = computeClubRecruitmentProfiles(rawPlayers);
    const openingSchedule = hydrateOrBuildScoutWorldSchedule(rawClubProfiles, startDate);
    const openingSim = simulateScoutScheduleUpToDate(
      rawPlayers,
      rawClubProfiles,
      openingSchedule,
      startDate,
    );
    players = openingSim.nextPlayers;
    clubProfiles = openingSim.nextClubProfiles;
    worldSchedule = openingSim.nextSchedule;
    leagueStandings = openingSim.nextStandings;
  }

  const preferredRegions: ScoutRegionFocus[] =
    config.preferredRegions.length > 0 ? config.preferredRegions : ["EUROPE"];
  const specializations: ScoutSpecialization[] =
    config.specializations.length > 0 ? config.specializations : ["GENERAL_SCOUTING"];

  // Normalize Starting Situation and strictly enforce Background eligibility
  const rawSituation = config.employmentMode;
  let normalizedSituation: "INDEPENDENT" | "UNEMPLOYED" | "CLUB_POSITION" =
    rawSituation === "CLUB_POSITION" || rawSituation === "CLUB_CONTRACT"
      ? "CLUB_POSITION"
      : rawSituation === "UNEMPLOYED"
        ? "UNEMPLOYED"
        : "INDEPENDENT";

  if (bgPreset && !bgPreset.eligibleSituations.includes(normalizedSituation)) {
    normalizedSituation = "INDEPENDENT";
  }

  const baseRank = bgPreset ? bgPreset.startingRank : expPreset.startingRank;
  const baseRep = bgPreset ? bgPreset.reputation : expPreset.reputation;
  const baseAcc = bgPreset ? bgPreset.accuracy : expPreset.accuracy;
  const baseRepQual = bgPreset ? bgPreset.reportQuality : expPreset.reportQuality;
  const baseNet = bgPreset ? bgPreset.networkStrength : expPreset.networkStrength;
  const baseFunds =
    normalizedSituation === "UNEMPLOYED"
      ? Math.max(1800, Math.round((bgPreset ? bgPreset.personalFunds : expPreset.personalFunds) * 0.55))
      : bgPreset
        ? bgPreset.personalFunds
        : expPreset.personalFunds;
  const baseTravel =
    normalizedSituation === "UNEMPLOYED"
      ? Math.max(700, Math.round((bgPreset ? bgPreset.travelBudget : expPreset.travelBudget) * 0.6))
      : bgPreset
        ? bgPreset.travelBudget
        : expPreset.travelBudget;
  const initialKnownCount = bgPreset ? bgPreset.initialKnownCount : expPreset.initialKnownCount;
  const maxStartingClubTier = bgPreset ? bgPreset.maxStartingClubTier : expPreset.maxStartingClubTier;

  const defaultAge =
    config.age && Number.isFinite(config.age)
      ? clamp(Math.round(config.age), 21, 68)
      : bgPreset
        ? bgPreset.defaultAge
        : expKey === "BEGINNER"
          ? 25
          : expKey === "JUNIOR"
            ? 29
            : expKey === "EXPERIENCED"
              ? 35
              : expKey === "SENIOR"
                ? 41
                : 46;

  const profile: ScoutProfile = {
    name: config.scoutName.trim() || "Alex Mercer",
    nationality: config.nationality || "England",
    age: defaultAge,
    biography: config.biography?.trim() || bgPreset?.defaultBio || "Professional football scout focused on live match observation and talent identification.",
    avatarConfig: config.avatarConfig,
    background: background || "BEGINNER",
    startingSituation: normalizedSituation,
    initialCountryFocus: config.initialCountryFocus || undefined,
    startingExperience: expKey,
    rank: baseRank,
    preferredRegions,
    specializations,
    scoutAttributes: buildInitialScoutAttributes(expKey, specializations, background),
    reputation: baseRep,
    accuracyScore: baseAcc,
    reportQualityScore: baseRepQual,
    networkStrength: baseNet,
    clubSatisfaction: 72,
    careerXp: SCOUT_RANK_META[baseRank].minXp,
    personalFunds: baseFunds,
    travelBudget: baseTravel,
    seasonsCompleted: 0,
    hasAnalyticsSubscription: background === "FOOTBALL_ANALYST",
  };

  // Starting employment (strictly respects background eligibility)
  let startingClub: ClubRecruitmentProfile | null = null;
  if (normalizedSituation === "CLUB_POSITION") {
    if (config.startingClubName && clubProfiles[config.startingClubName]) {
      const chosen = clubProfiles[config.startingClubName];
      if (chosen.tier >= maxStartingClubTier) {
        startingClub = chosen;
      }
    }
    if (!startingClub) {
      const targetMaxRep =
        expKey === "CHIEF_SCOUT"
          ? 78
          : expKey === "SENIOR"
            ? 84
            : 100;
      const basePool = Object.values(clubProfiles).filter(
        (c) =>
          c.tier >= maxStartingClubTier &&
          preferredRegions.includes(c.region) &&
          (!config.initialCountryFocus || c.country === config.initialCountryFocus) &&
          c.squadCount >= 4,
      );
      const realisticPool = basePool.filter((c) => c.reputation <= targetMaxRep);
      const matching = (realisticPool.length > 0 ? realisticPool : basePool).sort(
        (a, b) => b.reputation - a.reputation,
      );
      startingClub =
        matching[0] ||
        Object.values(clubProfiles).find((c) => c.tier >= maxStartingClubTier && c.reputation <= targetMaxRep && preferredRegions.includes(c.region)) ||
        Object.values(clubProfiles).find((c) => c.tier >= maxStartingClubTier && preferredRegions.includes(c.region)) ||
        Object.values(clubProfiles).find((c) => c.tier >= maxStartingClubTier) ||
        null;
    }
  }

  const effectiveRole: ScoutCareerRank =
    startingClub && profile.rank === "AMATEUR_INDEPENDENT" ? "JUNIOR_SCOUT" : profile.rank;
  if (startingClub && profile.rank === "AMATEUR_INDEPENDENT") {
    profile.rank = "JUNIOR_SCOUT";
  }

  const rankMeta = SCOUT_RANK_META[effectiveRole];
  const territoryLabel = config.initialCountryFocus
    ? `${config.initialCountryFocus} (${REGION_META[preferredRegions[0]].short})`
    : REGION_META[preferredRegions[0]].label;

  const employment: ScoutEmployment = startingClub
    ? {
        status: "EMPLOYED",
        clubName: startingClub.clubName,
        league: startingClub.league,
        clubTier: startingClub.tier,
        roleTitle: effectiveRole,
        monthlySalary: Math.max(2600, Math.round(rankMeta.baseSalary * (startingClub.tier <= 2 ? 1.1 : 0.92))),
        contractEndDate: { ...startDate, year: startDate.year + 2 },
        joinedDate: startDate,
        boardTrust: 74,
        managerTrust: 72,
        assignmentsCompletedAtClub: 0,
        failedDeadlinesAtClub: 0,
        supervisorName: startingClub.headOfRecruitment || startingClub.sportingDirector,
        supervisorRole: effectiveRole === "JUNIOR_SCOUT" ? "Head of Recruitment" : "Sporting Director",
        assignedTerritory: territoryLabel,
        clubExpectations: [
          `Cover live matches across ${territoryLabel} including lower divisions and youth fixtures`,
          `Submit verified dossiers matching ${startingClub.clubName}'s ${startingClub.formation} recruitment brief`,
          `Respect the club's €${startingClub.transferBudget}M budget and squad wage ceilings`,
        ],
      }
    : {
        status: normalizedSituation === "UNEMPLOYED" ? "UNEMPLOYED" : "FREELANCE",
        clubName: null,
        league: null,
        clubTier: 5,
        roleTitle: effectiveRole,
        monthlySalary: 0,
        contractEndDate: null,
        joinedDate: null,
        boardTrust: 50,
        managerTrust: 50,
        assignmentsCompletedAtClub: 0,
        failedDeadlinesAtClub: 0,
        supervisorName: null,
        supervisorRole: null,
        assignedTerritory: territoryLabel,
        clubExpectations: [],
      };

  // Seed initial scouting portfolio ONLY if background has prior scouting history (Beginner starts with 0 dossiers!)
  const knowledge: Record<string, ScoutPlayerKnowledge> = {};
  const maxInitialOvr =
    expKey === "BEGINNER"
      ? 69
      : expKey === "JUNIOR"
        ? 73
        : expKey === "EXPERIENCED"
          ? 77
          : 82;

  if (initialKnownCount > 0) {
    const regionPlayers = Object.values(players)
      .filter((p) => preferredRegions.includes(p.region) && p.trueOvr <= maxInitialOvr)
      .sort((a, b) => {
        const aYoung = a.age <= 22 ? 0 : 1;
        const bYoung = b.age <= 22 ? 0 : 1;
        if (aYoung !== bYoung) return aYoung - bYoung;
        return hashSeed(a.id + config.scoutName) - hashSeed(b.id + config.scoutName);
      });

    const seedPool = regionPlayers.length >= initialKnownCount ? regionPlayers : Object.values(players);
    for (let i = 0; i < Math.min(initialKnownCount, seedPool.length); i++) {
      const p = seedPool[i];
      const obsCount = i < 3 && background !== "FORMER_FOOTBALLER" ? 2 : 1;
      const { knowledge: k } = computePlayerKnowledge(
        p,
        undefined,
        profile,
        startDate,
        "COMPETITION_SCOUTING",
        obsCount,
        profile.name,
        SCOUT_RANK_META[profile.rank].shortLabel,
      );
      if (i < 3) {
        k.watched = true;
        k.monitoringStatus = "WATCHLIST";
      }
      knowledge[p.id] = k;
    }
  }

  // Build professional contacts scaled realistically to background networkStrength
  const contacts: ScoutContact[] = [];
  const maxContacts =
    background === "BEGINNER"
      ? 3
      : background === "FOOTBALL_ANALYST"
        ? 5
        : background === "FORMER_FOOTBALLER" || background === "JUNIOR_SCOUT"
          ? 10
          : 16;

  const clubList = Object.values(clubProfiles)
    .filter((c) => preferredRegions.includes(c.region) || c.tier <= 2)
    .sort((a, b) => {
      if (startingClub && a.clubName === startingClub.clubName) return -1;
      if (startingClub && b.clubName === startingClub.clubName) return 1;
      if (background === "BEGINNER") return a.reputation - b.reputation;
      return b.reputation - a.reputation;
    })
    .slice(0, maxContacts);

  clubList.forEach((c, idx) => {
    const isOwn = startingClub?.clubName === c.clubName;
    const baseRel = isOwn
      ? 74
      : clamp(Math.round(baseNet * 0.72 + (seededUnit(c.clubName + "_rel") * 22 - 10)), 18, 84);

    contacts.push({
      id: `cnt_sd_${hashSeed(c.clubName).toString(36)}`,
      name: c.sportingDirector,
      role: idx % 5 === 4 ? "CHIEF_SCOUT" : idx % 5 === 3 ? "RECRUITMENT_ANALYST" : "SPORTING_DIRECTOR",
      clubName: c.clubName,
      league: c.league,
      region: c.region,
      relationship: baseRel,
      trust: clamp(baseRel - 4, 14, 90),
      lastContactDate: startDate,
      specialty: c.tacticalPhilosophy,
      openToRecommendations: baseRel >= 40 || isOwn,
    });
  });

  // Add one local peer scout contact in the scout's primary region
  contacts.push({
    id: "cnt_peer_1",
    name: "Henrik Lindholm",
    role: "PEER_SCOUT",
    clubName: "Independent Network",
    league: `${REGION_META[preferredRegions[0]].short} Regional Circuit`,
    region: preferredRegions[0] || "EUROPE",
    relationship: background === "BEGINNER" ? 44 : 62,
    trust: background === "BEGINNER" ? 42 : 60,
    lastContactDate: startDate,
    specialty: "Lower-Division & U21 Showcases",
    openToRecommendations: true,
  });

  // Initial fixtures pulled directly from the real Tier 1–6 round-robin worldSchedule + cups & youth showcases
  const fixtures = generateUpcomingFixtures(
    startDate,
    clubProfiles,
    players,
    preferredRegions,
    profile.reputation,
    worldSchedule,
  );

  // Initial assignments, commissions & job openings matching the chosen starting situation
  const assignments: RecruitmentAssignment[] = [];
  const inbox: ScoutInboxMessage[] = [];
  const jobOffers: JobOfferPayload[] = [];

  if (startingClub) {
    const firstAsg = generateClubAssignment(startingClub, startDate, []);
    assignments.push(firstAsg);
    inbox.push({
      id: uid("msg"),
      date: startDate,
      fromName: employment.supervisorName || startingClub.sportingDirector,
      fromRole: employment.supervisorRole || "Head of Recruitment",
      clubName: startingClub.clubName,
      category: "ASSIGNMENT",
      subject: `Welcome to ${startingClub.clubName} — Territory & First Brief`,
      body: `Welcome aboard as ${SCOUT_RANK_META[profile.rank].label}. You will report to ${employment.supervisorName} covering ${territoryLabel}. First brief: identify a ${firstAsg.targetPosition} (${firstAsg.desiredProfile}, max age ${firstAsg.maxAge}, budget €${firstAsg.budgetMax}M) before ${formatScoutDate(firstAsg.deadlineDate)}.`,
      read: false,
      actioned: false,
      assignmentId: firstAsg.id,
    });
  } else {
    // Independent or Unemployed start: provide a realistic paid Freelance Commission for Day-1 playable income
    const starterCommission = generateFreelanceCommission(
      clubProfiles,
      startDate,
      preferredRegions,
      profile.reputation,
    );
    if (starterCommission) {
      assignments.push(starterCommission);
      inbox.push({
        id: uid("msg"),
        date: startDate,
        fromName: starterCommission.issuedBy,
        fromRole: "Client Recruitment Desk",
        clubName: starterCommission.clubName,
        category: "ASSIGNMENT",
        subject: `Freelance Commission (€${(starterCommission.commissionReward || 1100).toLocaleString()}): ${starterCommission.clubName}`,
        body: `${starterCommission.clubName} (${starterCommission.preferredCompetitions[0]}) is offering a €${(starterCommission.commissionReward || 1100).toLocaleString()} independent scouting fee for a vetted ${starterCommission.targetPosition} report (${starterCommission.desiredProfile}). Attend live matches, author your report, and submit your recommendation.`,
        read: false,
        actioned: false,
        assignmentId: starterCommission.id,
      });
    }

    // Unemployed starts actively receive 2 realistic entry-level openings/assessments; Experienced/Junior Independent gets 1 interview
    const offerCount = normalizedSituation === "UNEMPLOYED" ? 2 : background === "BEGINNER" ? 0 : 1;
    if (offerCount > 0) {
      const starterClubs = Object.values(clubProfiles)
        .filter((c) => c.tier >= maxStartingClubTier && preferredRegions.includes(c.region) && c.squadCount >= 4)
        .sort((a, b) => Math.abs(a.reputation - (baseRep + 32)) - Math.abs(b.reputation - (baseRep + 32)))
        .slice(0, offerCount);

      starterClubs.forEach((prospectClub) => {
        const offerRole = determineOfferRoleForScout(profile.rank, prospectClub.tier, profile.reputation);
        const oMeta = SCOUT_RANK_META[offerRole];
        const offer: JobOfferPayload = {
          id: uid("job"),
          clubName: prospectClub.clubName,
          league: prospectClub.league,
          clubTier: prospectClub.tier,
          offeredRole: offerRole,
          monthlySalary: Math.max(2400, Math.round(oMeta.baseSalary * 0.85)),
          contractYears: 2,
          travelBudget: Math.max(2200, oMeta.travelAllowance),
          requiresInterview: true,
          expiresDate: addDays(startDate, 28),
          status: "PENDING",
          pitch: `${prospectClub.clubName} (${prospectClub.league}) is recruiting a ${oMeta.label} for ${territoryLabel} and invited you to a recruitment assessment interview.`,
        };
        jobOffers.push(offer);
        inbox.push({
          id: uid("msg"),
          date: startDate,
          fromName: prospectClub.sportingDirector,
          fromRole: "Sporting Director",
          clubName: prospectClub.clubName,
          category: "INTERVIEW",
          subject: `Club Scouting Assessment: ${prospectClub.clubName}`,
          body: offer.pitch,
          read: false,
          actioned: false,
          jobOffer: offer,
        });
      });
    }

    inbox.push({
      id: uid("msg"),
      date: startDate,
      fromName: "Football Legacy Scouting Registry",
      fromRole: "Day 1 Briefing",
      category: "REFERRAL",
      subject:
        normalizedSituation === "UNEMPLOYED"
          ? "Job Search Active — Build Your Case Through Live Reports"
          : "Day 1: Build Your Independent Scouting Portfolio",
      body:
        normalizedSituation === "UNEMPLOYED"
          ? `You enter the ${getSeasonLabel(startDate)} season actively seeking a club role with limited personal funds (€${profile.personalFunds.toLocaleString()}). Attend live fixtures, file manual scouting reports, complete trial assessments, and apply to clubs.`
          : `You begin the ${getSeasonLabel(startDate)} season as an Independent Scout covering ${territoryLabel}. Browse upcoming fixtures, attend a live match, create your first manual scouting report, and add promising players to your watchlist.`,
      read: false,
      actioned: true,
    });
  }

  // Department setup strictly locked until Senior Leadership rank (Head of Recruitment / Chief Scout / Director of Scouting) while employed
  const allHireable = buildHireableStaffPool();
  const deptUnlocked = Boolean(startingClub && SCOUT_RANK_META[profile.rank].unlocksDepartment);
  const department = {
    unlocked: deptUnlocked,
    monthlyBudget: deptUnlocked ? (startingClub!.tier === 1 ? 36000 : 22000) : 0,
    staffScouts: deptUnlocked ? allHireable.slice(0, 2) : [],
    hireableCandidates: deptUnlocked ? allHireable.slice(2) : allHireable,
    pendingStaffReports: [],
  };

  // Key calendar milestones for the season
  const calendarEvents: ScoutCalendarEvent[] = [
    {
      id: uid("cal"),
      date: { year: startDate.year, month: 11, day: 15 },
      type: "RECRUITMENT_MEETING",
      title: "Pre-January Recruitment Strategy Summit",
      detail: "Finalize winter transfer window priorities and tier-1 shortlists.",
    },
    {
      id: uid("cal"),
      date: { year: startDate.year + 1, month: 1, day: 1 },
      type: "TRANSFER_WINDOW_OPEN",
      title: "January Transfer Window Opens",
      detail: "Clubs execute bids on shortlisted targets and evaluate winter recommendations.",
    },
    {
      id: uid("cal"),
      date: { year: startDate.year + 1, month: 1, day: 31 },
      type: "TRANSFER_WINDOW_CLOSE",
      title: "January Transfer Window Deadline",
      detail: "Final winter deals conclude across European and global leagues.",
    },
    {
      id: uid("cal"),
      date: { year: startDate.year + 1, month: 7, day: 1 },
      type: "TRANSFER_WINDOW_OPEN",
      title: "Summer Transfer Window Opens",
      detail: "Major squad overhauls, expiring contract arrivals, and post-season recruitment.",
    },
  ];

  return {
    id: uid("scout_save"),
    createdAt: Date.now(),
    updatedAt: Date.now(),
    seasonLabel: getSeasonLabel(startDate),
    currentDate: startDate,
    careerStartDate: startDate,
    onboardingDismissed: false,
    windowPhase: getTransferWindowPhase(startDate),
    playerPoolMode,
    sharedUniverseId,
    profile,
    employment,
    employmentHistory: startingClub
      ? [
          {
            clubName: startingClub.clubName,
            league: startingClub.league,
            role: employment.roleTitle,
            startDate,
            endDate: null,
            outcome: "ACTIVE",
            notableDiscoveries: 0,
          },
        ]
      : [],
    players,
    clubProfiles,
    leagueStandings,
    worldSchedule,
    worldEvolutionLog: [],
    knowledge,
    watchlistGroups: [...DEFAULT_WATCHLIST_GROUPS],
    fixtures,
    assignments,
    shortlist: [],
    transferOutcomes: [],
    recruitmentMeetings: [],
    contacts,
    inbox,
    jobOffers,
    department,
    calendarEvents,
    targetClubName: config.employmentMode === "UNEMPLOYED" && config.startingClubName ? config.startingClubName : null,
    targetClubOrigin: config.employmentMode === "UNEMPLOYED" && config.startingClubName ? (config.targetClubOrigin || "VACANCY") : null,
    daysEmployedAtCurrentClub: 0,
    firstMonthMilestonesTriggered: [],
    stats: {
      matchesAttended: 0,
      playersDiscovered: Object.keys(knowledge).length,
      reportsAuthored: Object.keys(knowledge).length,
      manualReportsAuthored: 0,
      daysAdvanced: 0,
      wonderkidsFound: Object.keys(knowledge).filter(
        (id) => players[id].age <= 21 && players[id].truePotential >= 84,
      ).length,
      assignmentsCompleted: 0,
      assignmentsFailed: 0,
      recommendationsSubmitted: 0,
      recommendationsShortlisted: 0,
      recommendedSigningsCompleted: 0,
      successfulSignings: 0,
      missedSignings: 0,
      accurateAssessments: 0,
      totalAuditedAssessments: 0,
      reputationHistory: [
        {
          dateLabel: formatScoutMonthYear(startDate),
          reputation: profile.reputation,
          accuracy: profile.accuracyScore,
          discoveries: Object.keys(knowledge).length,
        },
      ],
      milestones: [
        {
          date: startDate,
          title: startingClub
            ? `Appointed at ${startingClub.clubName}`
            : normalizedSituation === "UNEMPLOYED"
              ? "Entered Scouting Job Market"
              : "Launched Independent Scouting Career",
          detail: `Began career as ${SCOUT_RANK_META[profile.rank].label} (${bgPreset ? bgPreset.label : expPreset.label} background · ${territoryLabel}).`,
        },
      ],
    },
  };
}

// ============================================================================
// SMART TIME PROGRESSION, WATCHLIST GROUPS & PERSONAL SCOUTING PROJECTS
// ============================================================================

export function advanceScoutTimeSmart(
  save: ScoutCareerSave,
  targetDays: number,
  stopOnDecision: boolean = true,
): {
  updatedSave: ScoutCareerSave;
  daysAdvanced: number;
  pausedReason: string | null;
  pauseTargetSection?: "INBOX" | "ASSIGNMENTS" | "RECRUITMENT" | "MATCHES" | "WATCHLIST";
} {
  const safeDays = Math.max(1, Math.min(180, Math.round(targetDays)));
  const universeId = save.sharedUniverseId || DEFAULT_SHARED_UNIVERSE_ID;
  let current = save;
  let daysAdvanced = 0;

  const flushAndReturn = (result: {
    updatedSave: ScoutCareerSave;
    daysAdvanced: number;
    pausedReason: string | null;
    pauseTargetSection?: "INBOX" | "ASSIGNMENTS" | "RECRUITMENT" | "MATCHES" | "WATCHLIST";
  }) => {
    if (result.updatedSave.playerPoolMode !== "GENERATED_WORLD") {
      result.updatedSave = syncScoutSaveFromSharedWorld(result.updatedSave).save;
    }
    flushSharedWorld(universeId);
    return result;
  };

  for (let d = 0; d < safeDays; d++) {
    const prevInboxIds = new Set(current.inbox.map((m) => m.id));
    const prevWindow = current.windowPhase;
    const prevSeasonLabel = current.seasonLabel;
    const hadPendingBoardReview = Boolean(current.pendingBoardReview);
    const trackWatchedGoals = stopOnDecision && safeDays <= 30 && d < safeDays - 1;
    let prevWatchedGoals: Map<string, number> | null = null;
    if (trackWatchedGoals) {
      prevWatchedGoals = new Map<string, number>();
      for (const [pid, k] of Object.entries(current.knowledge)) {
        if (k.watched && current.players[pid]) {
          prevWatchedGoals.set(pid, current.players[pid].seasonGoals || 0);
        }
      }
    }

    current = advanceScoutTime(current, 1, { deferPersist: true, deferWorldSync: true });
    daysAdvanced += 1;

    if (!stopOnDecision || d === safeDays - 1) continue;

    // 1. Check for critical new inbox correspondence (job offers, interviews, promotions, dismissals, transfer outcomes)
    const urgentMsg = current.inbox.find(
      (m) =>
        !prevInboxIds.has(m.id) &&
        (m.category === "JOB_OFFER" ||
          m.category === "INTERVIEW" ||
          m.category === "PROMOTION" ||
          m.category === "DISMISSAL" ||
          m.category === "TRANSFER_RESULT"),
    );
    if (urgentMsg) {
      return flushAndReturn({
        updatedSave: current,
        daysAdvanced,
        pausedReason: `Paused on ${formatScoutDate(current.currentDate)}: ${urgentMsg.subject}`,
        pauseTargetSection: "INBOX",
      });
    }

    // 1B. Pause on annual season rollover so academy intakes & standings resets are clearly surfaced
    if (prevSeasonLabel !== current.seasonLabel) {
      return flushAndReturn({
        updatedSave: current,
        daysAdvanced,
        pausedReason: `Paused on ${formatScoutDate(current.currentDate)}: ${current.seasonLabel} season rollover — youth intakes and budgets updated.`,
        pauseTargetSection: "INBOX",
      });
    }

    // 2. Check if a transfer window just opened
    if (
      prevWindow !== current.windowPhase &&
      (current.windowPhase === "JANUARY_OPEN" || current.windowPhase === "SUMMER_OPEN")
    ) {
      return flushAndReturn({
        updatedSave: current,
        daysAdvanced,
        pausedReason: `Paused on ${formatScoutDate(current.currentDate)}: ${getWindowPhaseLabel(current.windowPhase)} has opened.`,
        pauseTargetSection: "RECRUITMENT",
      });
    }

    // 2B. Check if a quarterly Boardroom Review just became pending
    if (current.pendingBoardReview && !hadPendingBoardReview) {
      return flushAndReturn({
        updatedSave: current,
        daysAdvanced,
        pausedReason: `Paused on ${formatScoutDate(current.currentDate)}: Boardroom Review convened at ${current.pendingBoardReview.clubName}.`,
        pauseTargetSection: "RECRUITMENT",
      });
    }

    // 3. Check if an active assignment deadline is tomorrow or today (and not yet satisfied)
    const imminentAssignment = current.assignments.find(
      (a) =>
        a.status === "ACTIVE" &&
        a.recommendations.length === 0 &&
        compareDates(a.deadlineDate, current.currentDate) >= 0 &&
        compareDates(a.deadlineDate, current.currentDate) <= 1,
    );
    if (imminentAssignment) {
      return flushAndReturn({
        updatedSave: current,
        daysAdvanced,
        pausedReason: `Paused on ${formatScoutDate(current.currentDate)}: Assignment deadline approaching (${imminentAssignment.title}).`,
        pauseTargetSection: "ASSIGNMENTS",
      });
    }

    // 4. Watched player multi-goal standout performance alert (only during short/medium skips <= 30d)
    if (prevWatchedGoals) {
      for (const [pid, prevG] of prevWatchedGoals.entries()) {
        const pl = current.players[pid];
        if (pl && (pl.seasonGoals || 0) - prevG >= 2) {
          return flushAndReturn({
            updatedSave: current,
            daysAdvanced,
            pausedReason: `Paused on ${formatScoutDate(current.currentDate)}: Watched target ${pl.name} (${pl.club}) hit a brace (${(pl.seasonGoals || 0) - prevG} goals) today.`,
            pauseTargetSection: "WATCHLIST",
          });
        }
      }
    }
  }

  return flushAndReturn({
    updatedSave: current,
    daysAdvanced,
    pausedReason: null,
  });
}

export function updateWatchlistSettings(
  save: ScoutCareerSave,
  playerId: string,
  updates: {
    watchPriority?: "HIGH" | "MEDIUM" | "LOW";
    watchGroup?: string;
    nextFollowUpDate?: ScoutDate | null;
    watched?: boolean;
  },
): ScoutCareerSave {
  const existing = save.knowledge[playerId];
  if (!existing) return save;
  return {
    ...save,
    updatedAt: Date.now(),
    knowledge: {
      ...save.knowledge,
      [playerId]: {
        ...existing,
        ...updates,
      },
    },
  };
}

export function addCustomWatchlistGroup(save: ScoutCareerSave, groupName: string): ScoutCareerSave {
  const clean = groupName.trim().slice(0, 32);
  if (!clean) return save;
  const current = save.watchlistGroups?.length ? save.watchlistGroups : [...DEFAULT_WATCHLIST_GROUPS];
  if (current.some((g) => g.toLowerCase() === clean.toLowerCase())) return save;
  return {
    ...save,
    updatedAt: Date.now(),
    watchlistGroups: [...current, clean],
  };
}

export function createPersonalScoutingProject(
  save: ScoutCareerSave,
  params: {
    title: string;
    targetPosition: string;
    maxAge: number;
    budgetMax: number;
    preferredRegion: ScoutRegionFocus;
    durationDays: number;
    tacticalPreference?: string;
  },
): ScoutCareerSave {
  const deadlineDate = addDays(save.currentDate, Math.max(14, Math.min(90, params.durationDays || 28)));
  const project: RecruitmentAssignment = {
    id: uid("proj"),
    clubName: save.employment.clubName ? `Personal Project (${save.employment.clubName})` : "Personal Scouting Project",
    issuedBy: save.profile.name,
    title: params.title.trim() || `${params.targetPosition} Market Discovery`,
    targetPosition: params.targetPosition,
    desiredProfile: `${params.targetPosition} under ${params.maxAge}y · max €${params.budgetMax}M`,
    minAge: 16,
    maxAge: clamp(params.maxAge, 17, 36),
    budgetMax: Math.max(1, params.budgetMax),
    preferredRegions: [params.preferredRegion],
    preferredCompetitions: ["All Leagues"],
    keyTraits: ["High Performance Output", "Strong Resale Value"],
    tacticalPreference: params.tacticalPreference?.trim() || "Independent talent identification",
    priority: "HIGH",
    assignedDate: save.currentDate,
    deadlineDate,
    status: "ACTIVE",
    isPersonalProject: true,
    recommendations: [],
  };

  return {
    ...save,
    updatedAt: Date.now(),
    assignments: [project, ...save.assignments],
    calendarEvents: [
      ...save.calendarEvents,
      {
        id: uid("cal_proj"),
        date: deadlineDate,
        type: "ASSIGNMENT_DEADLINE",
        title: `Project Target: ${project.title}`,
        detail: `${project.targetPosition} · Max ${project.maxAge}y · €${project.budgetMax}M`,
      },
    ],
  };
}

// ============================================================================
// MANUAL SCOUTING REPORT AUTHORING, MONITORING PIPELINE & INDEPENDENT TOOLS
// ============================================================================

export function createManualScoutReport(
  save: ScoutCareerSave,
  params: {
    playerId: string;
    recommendation: ScoutObservationReport["recommendation"];
    suggestedRole: string;
    summary: string;
    tacticalNotes: string;
    strengthsObserved: string[];
    weaknessesObserved: string[];
    monitoringStatus?: PlayerMonitoringStatus;
  },
): ScoutCareerSave {
  const player = save.players[params.playerId];
  if (!player) return save;

  // Ensure a base dossier exists without altering hidden true player attributes
  let baseKnowledge = save.knowledge[params.playerId];
  if (!baseKnowledge) {
    const computed = computePlayerKnowledge(
      player,
      undefined,
      save.profile,
      save.currentDate,
      "MATCH_ATTENDANCE",
      1,
      save.profile.name,
      SCOUT_RANK_META[save.profile.rank].shortLabel,
    );
    baseKnowledge = computed.knowledge;
  }

  const manualReport: ScoutObservationReport = {
    id: uid("mrep"),
    date: save.currentDate,
    authorName: save.profile.name,
    authorRole: SCOUT_RANK_META[save.profile.rank].shortLabel,
    source: (baseKnowledge.observedMatchCount ?? 0) > 0 ? "MATCH_ATTENDANCE" : "DATABASE_RESEARCH",
    matchContext: player.recentMatchLog?.[0]
      ? `${player.club} ${player.recentMatchLog[0].opponent} (${player.recentMatchLog[0].competition})`
      : `${player.club} (${player.league})`,
    matchRating: player.recentMatchLog?.[0]?.rating,
    stageAtReport: baseKnowledge.knowledgeStage,
    confidenceAtReport: baseKnowledge.confidence,
    estOvrRange: { min: baseKnowledge.estOvrMin, max: baseKnowledge.estOvrMax },
    estPotRange: { min: baseKnowledge.estPotMin, max: baseKnowledge.estPotMax },
    summary:
      params.summary.trim() ||
      `Manual scouting evaluation of ${player.name} (${player.position}, ${player.age}y) at ${player.club}.`,
    tacticalNotes:
      params.tacticalNotes.trim() ||
      `Projected role suitability: ${params.suggestedRole || player.playingStyle}.`,
    strengthsObserved:
      params.strengthsObserved.length > 0 ? params.strengthsObserved : baseKnowledge.strengths.slice(0, 3),
    weaknessesObserved:
      params.weaknessesObserved.length > 0 ? params.weaknessesObserved : baseKnowledge.weaknesses.slice(0, 2),
    recommendation: params.recommendation,
    subjectiveNote: `Manual Verdict: ${params.recommendation.replace(/_/g, " ")} · Role: ${params.suggestedRole || player.playingStyle}`,
    isManualReport: true,
    suggestedRole: params.suggestedRole || player.playingStyle,
  };

  const nextStatus: PlayerMonitoringStatus =
    params.monitoringStatus ||
    baseKnowledge.monitoringStatus ||
    (params.recommendation === "PASS" ? "REJECTED" : "WATCHLIST");

  const nextKnowledge: ScoutPlayerKnowledge = {
    ...baseKnowledge,
    recommendationVerdict: params.recommendation,
    monitoringStatus: nextStatus,
    watched: nextStatus !== "NONE" && nextStatus !== "REJECTED",
    personalNotes: params.summary.trim()
      ? `[${formatScoutDate(save.currentDate)} Report] ${params.summary.trim()}${baseKnowledge.personalNotes ? `\n${baseKnowledge.personalNotes}` : ""}`
      : baseKnowledge.personalNotes,
    reports: [manualReport, ...baseKnowledge.reports].slice(0, 24),
    watchTimeline: [
      {
        id: uid("wt"),
        date: save.currentDate,
        category: "REPORT" as const,
        headline: `Manual Scouting Report Filed (${params.recommendation.replace(/_/g, " ")})`,
        detail: `${params.suggestedRole || player.position} · ${manualReport.summary.slice(0, 110)}`,
      },
      ...baseKnowledge.watchTimeline,
    ].slice(0, 30),
  };

  const isFirstManual = (save.stats.manualReportsAuthored || 0) === 0;
  let updated: ScoutCareerSave = {
    ...save,
    updatedAt: Date.now(),
    knowledge: {
      ...save.knowledge,
      [params.playerId]: nextKnowledge,
    },
    profile: {
      ...save.profile,
      careerXp: save.profile.careerXp + (isFirstManual ? 25 : 14),
      reportQualityScore: clamp(save.profile.reportQualityScore + 1, 35, 99),
      reputation: clamp(save.profile.reputation + (isFirstManual ? 1 : 0), 1, 100),
    },
    stats: {
      ...save.stats,
      playersDiscovered: Object.keys({ ...save.knowledge, [params.playerId]: nextKnowledge }).length,
      reportsAuthored: save.stats.reportsAuthored + 1,
      manualReportsAuthored: (save.stats.manualReportsAuthored || 0) + 1,
    },
  };

  updated = evaluateCareerProgression(updated);
  return updated;
}

export function setPlayerMonitoringStatus(
  save: ScoutCareerSave,
  playerId: string,
  status: PlayerMonitoringStatus,
): ScoutCareerSave {
  let existing = save.knowledge[playerId];
  const player = save.players[playerId];
  if (!player) return save;

  if (!existing) {
    const computed = computePlayerKnowledge(
      player,
      undefined,
      save.profile,
      save.currentDate,
      "DATABASE_RESEARCH",
      1,
      save.profile.name,
      SCOUT_RANK_META[save.profile.rank].shortLabel,
    );
    existing = computed.knowledge;
  }

  const nextWatched = status !== "NONE" && status !== "REJECTED";
  return {
    ...save,
    updatedAt: Date.now(),
    knowledge: {
      ...save.knowledge,
      [playerId]: {
        ...existing,
        monitoringStatus: status,
        watched: nextWatched,
        watchTimeline: [
          {
            id: uid("wt"),
            date: save.currentDate,
            category: "REPORT" as const,
            headline: `Pipeline Updated → ${status === "NONE" ? "Unassigned" : status}`,
            detail: `${player.name} moved to ${status === "NONE" ? "untracked" : status.toLowerCase()} monitoring stage.`,
          },
          ...existing.watchTimeline,
        ].slice(0, 30),
      },
    },
  };
}

export function toggleAnalyticsSubscription(save: ScoutCareerSave): ScoutCareerSave {
  const nextActive = !save.profile.hasAnalyticsSubscription;
  if (nextActive && save.profile.personalFunds < 350) return save;
  return {
    ...save,
    updatedAt: Date.now(),
    profile: {
      ...save.profile,
      hasAnalyticsSubscription: nextActive,
      personalFunds: nextActive ? save.profile.personalFunds - 350 : save.profile.personalFunds,
      reportQualityScore: clamp(save.profile.reportQualityScore + (nextActive ? 2 : 0), 35, 99),
    },
  };
}

export function dismissScoutOnboarding(save: ScoutCareerSave, dismissed: boolean): ScoutCareerSave {
  return {
    ...save,
    updatedAt: Date.now(),
    onboardingDismissed: dismissed,
  };
}
