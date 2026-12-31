import type {
  ScoutDate,
  ScoutRegionFocus,
  ScoutWorldPlayer,
  ClubRecruitmentProfile,
  ClubSeasonObjectives,
  LeagueTableEntry,
  MatchLineupPlayer,
  MatchScoutEvent,
} from "./scoutCareer";

// ============================================================================
// PHASE 5 — CANONICAL GLOBAL FOOTBALL DATABASE & SHARED WORLD TYPES
// ============================================================================

export type DataVerificationStatus = "VERIFIED_REAL" | "ESTIMATED" | "SIMULATED";

export interface DataProvenance {
  source: string;
  lastVerifiedDate: string;
  completenessPct: number;
  verificationStatus: DataVerificationStatus;
  notes?: string;
}

export type WorldGenderScope = "MEN" | "WOMEN";

export type CanonicalRepresentationStatus =
  | "UNREPRESENTED"
  | "SMALL_AGENCY"
  | "EXPIRING_AGENCY"
  | "MAJOR_AGENCY"
  | "PLAYER_AGENCY";

export type CompetitionFormatType =
  | "DOUBLE_ROUND_ROBIN"
  | "SPLIT_PLAYOFF"
  | "CONFERENCE_PLAYOFF"
  | "OPENING_CLOSING"
  | "LEAGUE_PHASE";

export interface PlayerDevelopmentSnapshot {
  seasonYear: number;
  seasonLabel: string;
  clubId: string;
  clubName: string;
  league: string;
  age: number;
  ovr: number;
  marketValueM: number;
  apps: number;
  goals: number;
  assists: number;
  avgRating: number;
  verificationStatus: DataVerificationStatus;
}

export interface CanonicalTransferRecord {
  id: string;
  seasonYear: number;
  date: ScoutDate;
  dateLabel: string;
  playerId: string;
  playerName: string;
  position: string;
  age: number;
  gender: WorldGenderScope;
  fromClubId: string;
  fromClubName: string;
  toClubId: string;
  toClubName: string;
  toLeague: string;
  feeM: number;
  weeklyWageK: number;
  contractYears: number;
  dealType: "PERMANENT" | "FREE" | "LOAN" | "LOAN_TO_BUY" | "RENEWAL";
  reason: string;
  initiatedBy: "WORLD_SIM" | "AGENT_CAREER" | "SCOUT_CAREER";
  verificationStatus: DataVerificationStatus;
}

export interface CanonicalPlayer {
  id: string;
  dedupeKey: string;
  name: string;
  birthYear: number;
  age: number;
  nationality: string;
  position: string;
  secondaryPositions: string[];
  gender: WorldGenderScope;

  // Club & competition link (always synced)
  clubId: string;
  clubName: string;
  leagueId: string;
  league: string;
  country: string;
  region: ScoutRegionFocus;
  divisionLevel: number;
  isFreeAgent: boolean;
  previousClubs: string[];

  // Football attributes & profile
  ovr: number;
  potential: number;
  attributes: ScoutWorldPlayer["trueAttributes"];
  playingStyle: string;
  personality: ScoutWorldPlayer["personality"];
  characteristics: string[];
  height: number;
  preferredFoot: "Right" | "Left" | "Both";
  recentHonors?: string;

  // Contract & market state
  marketValueM: number;
  weeklyWageK: number;
  contractYearsLeft: number;
  contractExpiresYear: number;
  transferStatus: ScoutWorldPlayer["transferStatus"];
  morale: number;
  unhappyReason?: string;

  // Shared representation status (powers Agent + Scout visibility accurately)
  representationStatus: CanonicalRepresentationStatus;
  currentAgencyName?: string;
  agencyContractYearsLeft?: number;

  // Availability & injury
  injuryStatus: ScoutWorldPlayer["injuryStatus"];
  injuryHistory: ScoutWorldPlayer["injuryHistory"];

  // Career & current season statistics
  careerAppearances: number;
  careerGoals: number;
  careerAssists: number;
  seasonApps: number;
  seasonGoals: number;
  seasonAssists: number;
  seasonCleanSheets: number;
  seasonMinutes: number;
  seasonXG: number;
  seasonXA: number;
  seasonShots: number;
  seasonKeyPasses: number;
  seasonTackles: number;
  seasonInterceptions: number;
  seasonDribbles: number;
  seasonPassAccuracy: number;
  seasonDuelsWonPct: number;
  avgMatchRating: number;
  form: number;
  recentMatchLog: ScoutWorldPlayer["recentMatchLog"];

  // Development, transfers & national team
  developmentHistory: PlayerDevelopmentSnapshot[];
  transferHistory: CanonicalTransferRecord[];
  nationalTeam: {
    nation: string;
    caps: number;
    goals: number;
    youthCaps: number;
    callUpStatus: "REGULAR_STARTER" | "SQUAD_ROTATION" | "PROSPECT_POOL" | "YOUTH_NT" | "NONE";
  };

  // Hidden / simulation stability attributes
  hiddenConsistency: number;
  hiddenBigMatch: number;
  hiddenInjuryProneness: number;
  isGenerated: boolean;
  intakeYear?: number;
  isRetired?: boolean;
  provenance: DataProvenance;
}

export interface ClubSeasonHistoryRecord {
  seasonYear: number;
  seasonLabel: string;
  league: string;
  divisionLevel: number;
  position: number;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  points: number;
  outcome: "CHAMPIONS" | "PROMOTED" | "RELEGATED" | "CONTINENTAL" | "MID_TABLE" | "SURVIVED";
  verificationStatus: DataVerificationStatus;
}

export interface CanonicalClub {
  id: string;
  dedupeKey: string;
  name: string;
  shortName: string;
  country: string;
  leagueId: string;
  league: string;
  region: ScoutRegionFocus;
  divisionLevel: number;
  gender: WorldGenderScope;
  reputation: number;

  // Leadership & tactics
  managerName: string;
  sportingDirector: string;
  headOfRecruitment: string;
  formation: ClubRecruitmentProfile["formation"];
  tacticalIdentity: ClubRecruitmentProfile["tacticalPhilosophy"];
  pressingIntensity: "High" | "Medium" | "Low";
  buildUpPreference: "Short Passing" | "Direct Vertical" | "Wing Overload" | "Balanced";

  // Finances & recruitment model
  transferBudgetM: number;
  wageBudgetK: number;
  wageBillK: number;
  financialHealth: "WEALTHY" | "STABLE" | "TIGHT" | "STRUGGLING";
  recruitmentPhilosophy: ClubRecruitmentProfile["recruitmentPhilosophy"];
  ambitionLevel: number;
  youthAcademyRating: number;
  boardPressure: ClubSeasonObjectives["boardPressure"];
  seasonObjectives: string;

  // Live roster & needs
  squadPlayerIds: string[];
  weakPositions: string[];
  priorityNeeds: ClubRecruitmentProfile["priorityNeeds"];
  expiringContractsCount: number;
  injuredStartersCount: number;
  avgSquadAge: number;
  avgSquadOvr: number;

  // History
  historicalSeasons: ClubSeasonHistoryRecord[];
  provenance: DataProvenance;
}

export interface CompetitionHistoricalChampion {
  seasonYear: number;
  champion: string;
  runnerUp?: string;
  verificationStatus: DataVerificationStatus;
}

export interface CanonicalCompetition {
  id: string;
  name: string;
  country: string;
  region: ScoutRegionFocus;
  divisionLevel: number;
  gender: WorldGenderScope;
  format: CompetitionFormatType;
  calendarYearSeason: boolean;
  promotionSpots: number;
  playoffSpots: number;
  relegationSpots: number;
  continentalSpots: number;
  isYouth: boolean;
  isOfficialSchedule: boolean;
  clubIds: string[];
  historicalChampions: CompetitionHistoricalChampion[];
  provenance: DataProvenance;
}

export interface CanonicalFixture {
  id: string;
  competitionId: string;
  league: string;
  country: string;
  region: ScoutRegionFocus;
  divisionLevel: number;
  gender: WorldGenderScope;
  seasonYear: number;
  matchday: number;
  date: ScoutDate;
  isOfficialSchedule: boolean;
  homeClubId: string;
  awayClubId: string;
  homeClub: string;
  awayClub: string;
  homeStrength: number;
  awayStrength: number;
  played: boolean;
  attended: boolean;
  homeGoals?: number;
  awayGoals?: number;
  homeXG?: number;
  awayXG?: number;
  homePossession?: number;
  awayPossession?: number;
  homeShots?: number;
  awayShots?: number;
  homeShotsOnTarget?: number;
  awayShotsOnTarget?: number;
  homeLineup?: MatchLineupPlayer[];
  awayLineup?: MatchLineupPlayer[];
  events?: MatchScoutEvent[];
  manOfTheMatchName?: string;
  tacticalObservations?: string[];
  simulationEngine?: "UNIFIED_MATCH_ENGINE" | "POISSON_FAST_SIM";
  provenance: DataProvenance;
}

export interface WorldEvolutionDigest {
  seasonYear: number;
  seasonLabel: string;
  champions: Array<{ league: string; club: string; verificationStatus: DataVerificationStatus }>;
  promotions: Array<{ clubName: string; fromLeague: string; toLeague: string }>;
  relegations: Array<{ clubName: string; fromLeague: string; toLeague: string }>;
  continentalQualifiers: Array<{ competition: string; league: string; clubName: string }>;
  retirementsCount: number;
  youthIntakeCount: number;
  transfersCount: number;
  avgFeeM: number;
  avgWageK: number;
}

export interface WorldRivalAgencyRecord {
  id: string;
  name: string;
  region: ScoutRegionFocus;
  reputation: number;
  clientCount: number;
  tierFocus: "ELITE" | "INTERNATIONAL" | "DOMESTIC" | "GRASSROOTS";
}

export interface WorldJobVacancyRecord {
  id: string;
  clubId: string;
  clubName: string;
  league: string;
  divisionLevel: number;
  roleTitle: "TALENT_SCOUT" | "SENIOR_SCOUT" | "CHIEF_SCOUT" | "HEAD_OF_RECRUITMENT";
  reason: string;
  openedDate: ScoutDate;
}

export interface WorldDatabaseCoverageStats {
  totalPlayers: number;
  verifiedRealPlayers: number;
  estimatedPlayers: number;
  simulatedPlayers: number;
  womenPlayers: number;
  menPlayers: number;
  freeAgentsCount: number;
  expiringContractsCount: number;
  unrepresentedCount: number;
  totalClubs: number;
  verifiedRealClubs: number;
  totalCompetitions: number;
  womenCompetitions: number;
  youthCompetitions: number;
  countriesCount: number;
  totalFixtures: number;
  playedFixtures: number;
}

export interface SharedWorldSnapshot {
  version: 2;
  universeId: string;
  createdAt: number;
  updatedAt: number;
  seasonYear: number;
  seasonLabel: string;
  currentDate: ScoutDate;

  // Canonical single-source entity maps
  playersById: Record<string, CanonicalPlayer>;
  clubsById: Record<string, CanonicalClub>;
  competitionsById: Record<string, CanonicalCompetition>;
  fixturesById: Record<string, CanonicalFixture>;

  // Indexed competition schedule & standings
  fixtureIdsByLeague: Record<string, string[]>;
  standingsByLeague: Record<string, LeagueTableEntry[]>;

  // Ledgers & industry dynamics
  transferLedger: CanonicalTransferRecord[];
  seasonEvolutionLog: WorldEvolutionDigest[];
  rivalAgencies: WorldRivalAgencyRecord[];
  jobVacancies: WorldJobVacancyRecord[];

  // Fast normalized lookup maps (rebuilt on load if omitted during persistence)
  playerIdByDedupeKey?: Record<string, string>;
  clubIdByNameKey?: Record<string, string>;
  stats: WorldDatabaseCoverageStats;
}

export interface CanonicalPlayerQuery {
  search?: string;
  position?: string;
  gender?: WorldGenderScope | "ALL";
  country?: string;
  region?: ScoutRegionFocus | "ALL";
  league?: string;
  divisionLevel?: number | "ALL";
  minAge?: number;
  maxAge?: number;
  minOvr?: number;
  maxOvr?: number;
  minPotential?: number;
  maxMarketValueM?: number;
  contractExpiringOnly?: boolean;
  freeAgentsOnly?: boolean;
  unrepresentedOnly?: boolean;
  unhappyOrTransferSeekingOnly?: boolean;
  verificationStatus?: DataVerificationStatus | "ALL";
  sortBy?: "OVR" | "POTENTIAL" | "VALUE" | "AGE" | "CONTRACT" | "FORM";
  limit?: number;
  offset?: number;
}

export interface CanonicalClubQuery {
  search?: string;
  country?: string;
  region?: ScoutRegionFocus | "ALL";
  divisionLevel?: number | "ALL";
  gender?: WorldGenderScope | "ALL";
  weakPosition?: string;
  minBudgetM?: number;
  limit?: number;
}
