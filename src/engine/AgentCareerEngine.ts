import { makeUniqueId } from "../utils/uniqueId";
import {
  AgencyTier,
  AgentCalendarEvent,
  AgentCareerSave,
  AgentClient,
  AgentClubProfile,
  AgentDilemma,
  AgentDilemmaOption,
  AgentInboxItem,
  AgentMatchFixture,
  AgentProfileState,
  AgentScout,
  AgentSeasonReviewData,
  WorldBallonDorPodiumEntry,
  ClientDevelopmentPlan,
  ClientEndorsement,
  RivalAgentState,
  ScoutedProspect,
  ScoutFocus,
  ScoutRegion,
  ScoutType,
  ScoutingRegionProfile,
  RarityTier,
  PlayerBackgroundStory,
  ScoutingHistoryLogItem,
  ActiveNegotiationState,
  PlayerPersonalityTraits,
  AgentTrustStage,
  PlayerCareerGoalItem,
  FreeAgentClientRecord,
  HistoricalTransferLogRecord,
  TransferOfferItem,
  TransferRumorItem,
  ClientTimelineEvent,
  AgentImpactTracking,
  AgencyReputationBreakdown,
  AgencySpecializationType,
  AgencyStaffMember,
  RegionalOffice,
  AgencyFinancialStatement,
  AgentNetworkContact,
  PoachingAlert,
  AgencyAchievement,
  AgencyAllTimeRecord,
  FormerClientRecord,
  AgencySuccessionPlan,
  WonderkidAcademyHub,
  RawWonderkidTalent,
  JournalistPressContact,
  MediaLeakEvent,
  TransferDominoChain,
  MultiClubSwapDeal,
  ClientEmotionalCrisis,
  ClientEmotionalCrisisOption,
  AgentStartingScenario,
  AgentWorldSettings,
  AgentExperienceLevel,
  AgentStartingSituation,
  AgentPrimarySpecialization,
  RepresentationAgreement,
  PendingRepresentationApproach,
  EmployerAgencyContract,
  AgentEthicsProfile,
  StaffDelegationTask,
  AgentFinancialLedgerEntry,
} from "../types/agentCareer";
import {
  generateClubOffersForClients,
  generateTransferRumors,
  calculateDynamicMarketValue,
} from "./TransferMarketEngine";
import {
  Club,
  CustomPlayer,
  PlayerAttributes,
  RealInjuryRecord,
  SeasonResult,
  ContractDetails,
  CompetitionStatDetail,
  AttributeName,
} from "../types";
import { CLUBS } from "../data/db";
import { GLOBAL_CLUB_PROFILES_DATABASE } from "../data/globalClubContacts";
import {
  RAW_PLAYERS,
  PlayerArchetype,
  baseAtts,
  getFullAttributes,
  getSeasonalOvrForYear,
  getCalibratedPlayerPotential,
} from "../data/players";
import {
  getEraAdjustedClubs,
  getEraAdjustedClub,
  getNationConfederation,
  MANAGERS,
  getRandomInt,
  sample,
  getTopRivalsForYear,
} from "./SimulationEngine";
import { calculateOvr, getPotentialValue, calculateDynamicPotentialProgress, syncAttributesToTargetOvr } from "../utils/ovrSystem";
import { generateBaseAttributes } from "../utils/attributeGenerator";
import { simulateSeasonLayered, simulateSingleMatch, TacticalContext } from "./LayeredMatchSimulation";
import {
  agentClientToUnifiedMember,
  buildSyntheticSquadLineup,
  simulateUnifiedTacticalMatch,
  type UnifiedMatchSimulationOutput,
} from "./UnifiedMatchEngine";
import {
  advanceSharedWorld,
  DEFAULT_SHARED_UNIVERSE_ID,
  getOrCommitAuthoritativeFixture,
  getOrInitSharedWorld,
  sharedSnapshotToLeagueSchedule,
  syncAgentSaveFromSharedWorld,
  syncSharedRepresentation,
} from "./SharedWorldStore";
import {
  resolveClubInfo,
  getCountryForLeague,
  getLeagueProfile,
  getLeagueTier,
  isReserveOrBTeam,
  isYouthLeagueName,
} from "../utils/clubUtils";
import { computeUnifiedMarketValueM } from "./WorldEvolutionEngine";
import {
  buildNextSeasonScheduleWithPromotionRelegation,
  buildSeasonLeagueSchedule,
  canonicalizeScheduleLeague,
  commitAttendedResultToSchedule,
  getDivisionSpec,
  getNextClubScheduledFixture,
  getUpcomingScheduledFixtures,
  simulateScheduledMatchdaysUpToDate,
  type LeagueSeasonSchedule,
} from "./LeagueScheduleEngine";
import {
  canonicalizeClubName,
  isTopDivisionLeague,
  getCupNameForLeague,
  getLeagueCupNameForLeague,
  getSuperCupNameForLeague,
  getContinentalTrophySpecForLeague,
  generateDomesticCup,
  generateUCLSeason,
  getRegionForLeague,
} from "./SeasonStageEngine";
import {
  getHistoricalLeagueSpec,
  getInternationalTournamentsForYear,
  evolveWorldLeaguesForSeason,
} from "../utils/historicalCompetitions";
import {
  AwardCandidate,
  evaluateBallonDor,
  evaluateGlobalBallonDor,
  getRivalClubName,
  generateRivalCandidate,
  evaluateFifaTheBest,
  evaluateGoldenBoy,
  evaluateLeaguePlayerOfSeason,
  evaluateGoldenBoot,
  evaluateEuropeanGoldenShoe,
  checkTeamOfTheSeasonPass,
  evaluatePlaymakerAward,
  evaluateGoalkeeperAwards,
  evaluateDefenderAwards,
} from "../utils/awardsSystem";
import { evaluateAndProgressRecords, initializeRecordsBook } from "../data/recordsBook";
import { checkPlaystyleEvolution } from "../utils/playstyleEngine";
import { rollRealInjury } from "../utils/injuryEngine";
import {
  SEPTEMBER_2026_ROSTER,
  getSeptember2026Entry,
  getSeptember2026FreeAgents,
  inferPlayerRegion,
  inferPlayerLeagueTier,
} from "../data/september2026Roster";

let _agentUidSeq = 0;
function nextAgentUid(prefix: string): string {
  _agentUidSeq += 1;
  return `${prefix}_${Date.now().toString(36)}_${_agentUidSeq.toString(36)}`;
}

// AUTHENTIC NON-CLONING FIRST & LAST NAMES FOR PROCEDURAL NEWGENS ACROSS NATIONS
const FIRST_NAMES_BY_NATION: Record<string, string[]> = {
  England: ["Callum", "Harrison", "Toby", "Finley", "Reuben", "Isaac", "Owen", "Charlie", "Alfie", "Ethan", "Sam", "Jacob", "Ben", "Kieran", "Luke"],
  France: ["Bastien", "Clément", "Nolan", "Baptiste", "Théo", "Romain", "Corentin", "Julien", "Valentin", "Adrien", "Quentin", "Léo", "Axel", "Yanis"],
  Spain: ["Adrián", "Javier", "Hugo", "Sergio", "Álvaro", "Diego", "Rubén", "Iván", "Óscar", "Marcos", "Unai", "Gonzalo", "Raúl", "Aitor"],
  Germany: ["Niklas", "Tim", "Tobias", "Jannik", "Moritz", "Lukas", "Fabian", "Philipp", "Hannes", "Robin", "Lennart", "Simon", "Bastian"],
  Brazil: ["Cauã", "Henrique", "Murilo", "Gustavo", "Danilo", "Luan", "Pedro", "Rafael", "Thiago", "Leonardo", "Guilherme", "Yago", "Ruan", "Erick"],
  Argentina: ["Tomás", "Bautista", "Ignacio", "Agustín", "Luciano", "Ramiro", "Mateo", "Ezequiel", "Santiago", "Gonzalo", "Joaquín", "Lisandro"],
  Portugal: ["Duarte", "Afonso", "Tomás", "Simão", "Guilherme", "Martim", "Henrique", "Miguel", "Vasco", "Lourenço", "Filipe", "André"],
  Italy: ["Edoardo", "Tommaso", "Filippo", "Simone", "Gabriele", "Pietro", "Leonardo", "Emanuele", "Marco", "Luca", "Samuele", "Cristian"],
  Netherlands: ["Sem", "Daan", "Bram", "Luuk", "Thijs", "Stijn", "Jesse", "Milan", "Ruben", "Joris", "Wouter", "Niels"],
  Nigeria: ["Chukwudi", "Ibrahim", "Emmanuel", "Oluwaseun", "Tunde", "Kelechi", "Uche", "Sadiq", "Babatunde", "Chinedu", "Daniel", "Femi"],
  Japan: ["Haruto", "Ren", "Yuto", "Sota", "Kaito", "Riku", "Taiki", "Shun", "Kenta", "Yuki", "Sora", "Hayato"],
  USA: ["Caleb", "Landon", "Cole", "Mason", "Owen", "Wyatt", "Nolan", "Gavin", "Miles", "Aidan", "Chase", "Tanner"],
  Norway: ["Håkon", "Sindre", "Henrik", "Kasper", "Marius", "Eirik", "Tobias", "Jonas", "Mikkel", "Vetle"],
};

const LAST_NAMES_BY_NATION: Record<string, string[]> = {
  England: ["Whitaker", "Chambers", "Bennett", "Fletcher", "Thornton", "Hawkins", "Barker", "Pritchard", "Holloway", "Lowe", "Dawson", "Marsh", "Hargreaves", "Nolan"],
  France: ["Delacroix", "Chevalier", "Laurent", "Mercier", "Marchand", "Lefèvre", "Gauthier", "Perrin", "Rousseau", "Morel", "Fournier", "Girard", "Dupont"],
  Spain: ["Navarro", "Serrano", "Molina", "Castillo", "Ortega", "Delgado", "Morales", "Cabrera", "Vargas", "Herrera", "Mendoza", "Cano", "Ibarra"],
  Germany: ["Bauer", "Richter", "Hoffmann", "Schäfer", "Krüger", "Vogel", "Hartmann", "Lange", "Krause", "Werner", "Keller", "Berger", "Seidel"],
  Brazil: ["Almeida", "Ferreira", "Carvalho", "Teixeira", "Mendes", "Cardoso", "Barbosa", "Nogueira", "Batista", "Correia", "Monteiro", "Farias"],
  Argentina: ["Benítez", "Domínguez", "Herrera", "Giménez", "Peralta", "Sosa", "Quiroga", "Ledesma", "Vega", "Bustos", "Mansilla", "Ceballos"],
  Portugal: ["Ferreira", "Pereira", "Rodrigues", "Martins", "Carvalho", "Teixeira", "Mendes", "Nogueira", "Azevedo", "Coelho", "Pinheiro", "Antunes"],
  Italy: ["Conti", "Moretti", "Barbieri", "Fontana", "Santoro", "Mariani", "Rinaldi", "Lombardi", "Ferraro", "De Luca", "Galli", "Marchetti"],
  Netherlands: ["de Vries", "Bakker", "Visser", "Meijer", "Bos", "Mulder", "Brouwer", "van Dijk", "Hendriks", "Kramer", "Vermeer", "Smit"],
  Nigeria: ["Okafor", "Adeyemi", "Adebayo", "Nwosu", "Eze", "Balogun", "Olawale", "Bello", "Okonkwo", "Akinola", "Musa", "Danladi"],
  Japan: ["Sato", "Takahashi", "Watanabe", "Nakamura", "Kobayashi", "Kato", "Yoshida", "Yamamoto", "Sasaki", "Shimizu", "Mori", "Fujita"],
  USA: ["Reynolds", "Cooper", "Sullivan", "Bennett", "Parker", "Brooks", "Harrison", "Foster", "Hayes", "Keller", "Walsh", "Bauer"],
  Norway: ["Solberg", "Nygård", "Halvorsen", "Bakke", "Lunde", "Knutsen", "Hagen", "Dahl", "Strøm", "Vik", "Eide", "Moen"],
};

export const RIVAL_AGENTS_SEED: RivalAgentState[] = [
  {
    id: "gestifute_mendes",
    name: "Jorge Mendes",
    agencyName: "Gestifute International",
    avatarIcon: "💼",
    reputationStars: 5,
    clientCount: 42,
    totalClientValue: 950, // M€
    specialization: "Super-Club Mega Transfers & Salary Extraction",
    aggression: 8,
    relationshipWithUser: "Competitive",
    notableClients: ["Lamine Yamal", "Vitinha", "João Neves", "Ruben Dias", "Bernardo Silva"],
  },
  {
    id: "stellar_group",
    name: "Jonathan Barnett",
    agencyName: "CAA Stellar Sports",
    avatarIcon: "🌟",
    reputationStars: 5,
    clientCount: 55,
    totalClientValue: 880,
    specialization: "Premier League Giants & Wonderkid Development",
    aggression: 6,
    relationshipWithUser: "Neutral",
    notableClients: ["Eduardo Camavinga", "Cole Palmer", "Kobbie Mainoo", "Omar Marmoush"],
  },
  {
    id: "one_srl_pimenta",
    name: "Rafaela Pimenta",
    agencyName: "The One Agency",
    avatarIcon: "🔥",
    reputationStars: 5,
    clientCount: 38,
    totalClientValue: 920,
    specialization: "Release Clauses, Freedom of Movement & World Records",
    aggression: 7,
    relationshipWithUser: "Competitive",
    notableClients: ["Erling Haaland", "Matthijs de Ligt", "Xavi Simons", "Gianluigi Donnarumma"],
  },
  {
    id: "zahavi_agency",
    name: "Pini Zahavi",
    agencyName: "Gol International",
    avatarIcon: "👑",
    reputationStars: 4,
    clientCount: 24,
    totalClientValue: 540,
    specialization: "Blockbuster European Transfers & Champions League Power",
    aggression: 8,
    relationshipWithUser: "Neutral",
    notableClients: ["Robert Lewandowski", "Christopher Nkunku", "Jonathan Tah"],
  },
  {
    id: "epic_sports",
    name: "Ali Barat",
    agencyName: "Epic Sports Global",
    avatarIcon: "⚡",
    reputationStars: 4,
    clientCount: 30,
    totalClientValue: 460,
    specialization: "Emerging Talents & Dynamic Midfield Prodigies",
    aggression: 5,
    relationshipWithUser: "Friendly",
    notableClients: ["Moisés Caicedo", "Nicolas Jackson", "Dean Huijsen"],
  },
];

export const INITIAL_SCOUT_CANDIDATES: AgentScout[] = [
  {
    id: "scout_youth_domestic",
    name: "Marcus Vance",
    nationality: "England",
    type: "Youth Scout",
    region: "EUROPE",
    specialty: "YOUTH_WONDERKIDS",
    experience: 7,
    accuracy: 8,
    network: 7,
    regionalKnowledge: 8,
    positionKnowledge: 7,
    talentEvaluation: 9,
    annualSalary: 45,
  },
  {
    id: "scout_south_america",
    name: "Diego Valenzuela",
    nationality: "Argentina",
    type: "Local Scout",
    region: "SOUTH_AMERICA",
    specialty: "YOUTH_WONDERKIDS",
    experience: 8,
    accuracy: 9,
    network: 9,
    regionalKnowledge: 10,
    positionKnowledge: 8,
    talentEvaluation: 8,
    annualSalary: 65,
  },
  {
    id: "scout_europe_expiring",
    name: "Jean-Pierre Laurent",
    nationality: "France",
    type: "Former Player Scout",
    region: "EUROPE",
    specialty: "EXPIRING_CONTRACTS",
    experience: 8,
    accuracy: 8,
    network: 8,
    regionalKnowledge: 9,
    positionKnowledge: 9,
    talentEvaluation: 9,
    annualSalary: 60,
  },
  {
    id: "scout_africa_gems",
    name: "Amadou Diallo",
    nationality: "Nigeria",
    type: "Network Scout",
    region: "AFRICA",
    specialty: "UNDERVALUED_GEMS",
    experience: 7,
    accuracy: 8,
    network: 10,
    regionalKnowledge: 9,
    positionKnowledge: 7,
    talentEvaluation: 8,
    annualSalary: 40,
  },
  {
    id: "scout_data_analyst",
    name: "Lucas Lindqvist",
    nationality: "Netherlands",
    type: "Data Scout",
    region: "EUROPE",
    specialty: "DATA_ANALYTICS",
    experience: 9,
    accuracy: 9,
    network: 6,
    regionalKnowledge: 7,
    positionKnowledge: 8,
    talentEvaluation: 9,
    annualSalary: 75,
  },
  {
    id: "scout_asia_youth",
    name: "Kenji Sato",
    nationality: "Japan",
    type: "Youth Scout",
    region: "ASIA",
    specialty: "YOUTH_WONDERKIDS",
    experience: 7,
    accuracy: 8,
    network: 8,
    regionalKnowledge: 9,
    positionKnowledge: 7,
    talentEvaluation: 8,
    annualSalary: 42,
  },
  {
    id: "scout_north_america",
    name: "Caleb Miller",
    nationality: "USA",
    type: "Local Scout",
    region: "NORTH_AMERICA",
    specialty: "AMATEUR_GEMS",
    experience: 6,
    accuracy: 7,
    network: 7,
    regionalKnowledge: 8,
    positionKnowledge: 6,
    talentEvaluation: 7,
    annualSalary: 35,
  },
];

// Helper to generate a realistic contract
export function generateRealisticContract(
  ovr: number,
  age: number,
  tier: number,
  agentCommissionCut = 10
): ContractDetails {
  // Weekly wage in thousands €
  let baseWage = 5;
  if (ovr >= 90) baseWage = getRandomInt(250, 450);
  else if (ovr >= 86) baseWage = getRandomInt(140, 240);
  else if (ovr >= 82) baseWage = getRandomInt(60, 130);
  else if (ovr >= 78) baseWage = getRandomInt(30, 65);
  else if (ovr >= 74) baseWage = getRandomInt(15, 32);
  else if (ovr >= 70) baseWage = getRandomInt(8, 18);
  else baseWage = getRandomInt(2, 8);

  // Adjust for club tier
  if (tier === 1) baseWage = Math.round(baseWage * 1.3);
  else if (tier === 3) baseWage = Math.round(baseWage * 0.7);
  else if (tier === 4) baseWage = Math.round(baseWage * 0.4);

  const yearsLeft = getRandomInt(1, 4);
  const totalYears = Math.max(yearsLeft, getRandomInt(3, 5));

  let role: ContractDetails["squadRole"] = "Rotation";
  if (ovr >= 84) role = "Crucial Starter";
  else if (ovr >= 79) role = "Key Player";
  else if (age <= 21 && ovr < 75) role = "Prospect";

  const releaseClause =
    Math.random() > 0.4
      ? Math.round(calculateMarketValue(ovr, age) * (1.3 + Math.random() * 0.8))
      : null;

  return {
    wage: Math.max(1, baseWage),
    yearsLeft,
    totalYears,
    squadRole: role,
    signingBonus: Math.round(baseWage * 4),
    appearanceBonus: Math.round(baseWage * 0.1),
    goalBonus: Math.round(baseWage * 0.15),
    assistBonus: Math.round(baseWage * 0.1),
    cleanSheetBonus: Math.round(baseWage * 0.12),
    trophyBonus: Math.round(baseWage * 10),
    uclBonus: Math.round(baseWage * 5),
    ballonDorBonus: ovr >= 82 ? Math.round(baseWage * 20) : undefined,
    releaseClause,
    agentCommissionPercent: agentCommissionCut,
    loyaltyBonus: Math.round(baseWage * 6),
  };
}

export const SHARED_DEPARTMENT_MONTHLY_UPKEEP: Record<string, number> = {
  PLAYER_REPRESENTATION: 1600,
  TALENT_SCOUTING: 2100,
  CONTRACT_NEGOTIATIONS: 2600,
  CONTRACT_LEGAL: 2800,
  FINANCE_ADMIN: 2200,
  COMMERCIAL_MEDIA: 3800,
  INTERNATIONAL_DESK: 6500,
  PERFORMANCE_ANALYTICS: 4600,
};

/**
 * Single shared monthly agency expense calculator used by both the UI dashboard
 * (AgentReworkEngine.computeAccurateMonthlyAgencyExpenses) and the simulation loop
 * (AgentCareerEngine.advanceAgentTime).
 */
export function computeSharedMonthlyAgencyExpenses(save: AgentCareerSave): number {
  let total = 0;
  if (save.startingFinanceBreakdown) {
    const fb = save.startingFinanceBreakdown;
    total +=
      (fb.monthlyOfficeExpenses || 0) +
      (fb.monthlyOperatingCosts || 0) +
      (fb.monthlyMarketingCosts || 0);
    (save.unlockedDepartments || []).forEach((dk) => {
      total += SHARED_DEPARTMENT_MONTHLY_UPKEEP[dk] ?? 2000;
    });
  } else if (save.agent?.agencyUnlocked === false) {
    total += save.agent.monthlyPersonalExpenses || 1200;
  } else {
    const upgradesObj = save.agent?.departmentUpgrades || save.agent?.upgrades || ({} as any);
    const totalDeptLevels =
      (upgradesObj.office || 1) +
      (upgradesObj.scouting || 1) +
      (upgradesObj.legal || 1) +
      (upgradesObj.marketing || 1) +
      (upgradesObj.analytics || 1);
    total += Math.max(9000, totalDeptLevels * 1800);
  }
  (save.staff || []).forEach((s) => {
    total += s.monthlySalary || 0;
  });
  (save.scouts || []).forEach((sc) => {
    total += Math.round(((sc.annualSalary || 0) * 1000) / 12);
  });
  (save.regionalOffices || []).forEach((off) => {
    if (off.isOpen) {
      total += off.monthlyCost || off.monthlyLeaseCost || 0;
      if (off.localRepAssigned) total += off.localRepMonthlySalary || 3200;
    }
  });
  return Math.max(0, Math.round(total));
}

export function calculateMarketValue(
  ovr: number,
  age: number,
  options?: {
    potential?: number;
    position?: string;
    divisionLevel?: number;
    contractYearsLeft?: number;
    gender?: "MEN" | "WOMEN";
  },
): number {
  return computeUnifiedMarketValueM({
    ovr,
    age,
    potential: options?.potential,
    position: options?.position,
    divisionLevel: options?.divisionLevel ?? 1,
    contractYearsLeft: options?.contractYearsLeft,
    gender: options?.gender,
  });
}

// Generate realistic procedural player
export function generateProceduralPlayer(
  year: number,
  options?: {
    forcedPosition?: string;
    forcedNation?: string;
    forcedAge?: number;
    forcedPotential?: number;
    isWonderkid?: boolean;
  }
): {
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
  attributes: PlayerAttributes;
  ovr: number;
  potential: number;
  peakAge: number;
  retireAge: number;
  personality: AgentClient["personality"];
  playingStyle: string;
  careerGoals: string[];
} {
  const nations = [
    "England", "France", "Spain", "Germany", "Brazil", "Argentina",
    "Portugal", "Italy", "Netherlands", "Nigeria", "Japan", "USA", "Norway"
  ];
  const nation = options?.forcedNation || sample(nations);
  const firstNames = FIRST_NAMES_BY_NATION[nation] || FIRST_NAMES_BY_NATION["England"];
  const lastNames = LAST_NAMES_BY_NATION[nation] || LAST_NAMES_BY_NATION["England"];
  const name = `${sample(firstNames)} ${sample(lastNames)}`;

  const positions = ["ST", "CF", "LW", "RW", "CAM", "CM", "CDM", "CB", "LB", "RB", "GK"];
  const pos = options?.forcedPosition || sample(positions);

  let age = options?.forcedAge || getRandomInt(16, 23);
  const birthYear = year - age;

  // Balanced bell-curve potential distribution (prevents 90+ generational saturation)
  let potential = options?.forcedPotential;
  if (!potential) {
    if (options?.isWonderkid) {
      const wRoll = Math.random();
      if (wRoll < 0.14) potential = getRandomInt(90, 94); // True Generational Wonderkid
      else if (wRoll < 0.55) potential = getRandomInt(86, 89); // Elite Prospect
      else potential = getRandomInt(83, 85); // High-Ceiling Academy Gem
    } else {
      const roll = Math.random();
      if (roll < 0.015) potential = getRandomInt(90, 93); // 1.5% Generational
      else if (roll < 0.09) potential = getRandomInt(85, 89); // 7.5% Elite
      else if (roll < 0.40) potential = getRandomInt(78, 84); // 31% Top-Flight Starter
      else potential = getRandomInt(68, 77); // 60% Squad / Lower-Tier Pro
    }
  }

  // Current OVR realistically scaled by age vs potential
  let targetOvr = 60;
  if (age <= 17) targetOvr = Math.min(potential - 14, getRandomInt(57, 67));
  else if (age <= 19) targetOvr = Math.min(potential - 9, getRandomInt(63, 73));
  else if (age <= 21) targetOvr = Math.min(potential - 4, getRandomInt(68, 77));
  else targetOvr = Math.min(potential, getRandomInt(71, Math.min(potential, 82)));

  if (options?.isWonderkid && age <= 18) {
    targetOvr = Math.max(targetOvr, Math.min(potential - 11, getRandomInt(69, 76)));
  }
  targetOvr = Math.max(54, Math.min(potential, targetOvr));

  const rawAtts = generateBaseAttributes(pos, "Balanced");
  const scaledAtts: any = { ...rawAtts };
  const tempPlayer = { attributes: scaledAtts, position: pos };
  const ovr = syncAttributesToTargetOvr(tempPlayer, targetOvr, 99);

  const eraClubs = getEraAdjustedClubs(year);
  let targetTier = 3;
  if (ovr >= 82) targetTier = 1;
  else if (ovr >= 75) targetTier = 2;
  else if (ovr >= 68) targetTier = 3;
  else targetTier = 4;

  const candidateClubs = eraClubs.filter((c) => (c.tier || 1) === targetTier);
  const club = candidateClubs.length > 0 ? sample(candidateClubs) : eraClubs[0];

  const personalities: AgentClient["personality"][] = [
    "Professional", "Ambitious", "Leader", "Maverick", "Loyalist", "Showboat", "Temperamental", "Enigma"
  ];
  const personality = sample(personalities);

  const playingStyles = [
    "Deadly Poacher", "Speed Dribbler", "Maestro Playmaker", "Tireless Box-to-Box",
    "Ball-Playing Defender", "Sweeper Keeper", "Acrobatic Finisher", "Relentless Presser"
  ];

  const goalsPool = [
    "Win the UEFA Champions League",
    "Win the Ballon d'Or",
    "Become club captain and legend",
    "Secure a high-paying superstar contract",
    "Represent national team at the World Cup",
    "Win the Golden Boot",
  ];
  const primaryGoal = sample(goalsPool);
  const secondaryGoal = sample(goalsPool.filter((g) => g !== primaryGoal));

  return {
    id: nextAgentUid("client"),
    name,
    nationality: nation,
    birthYear,
    age,
    height: getRandomInt(172, 193),
    weight: getRandomInt(67, 86),
    position: pos,
    preferredFoot: Math.random() > 0.3 ? "Right" : Math.random() > 0.15 ? "Left" : "Both",
    club,
    attributes: scaledAtts as PlayerAttributes,
    ovr,
    potential,
    peakAge: getRandomInt(26, 29),
    retireAge: pos === "GK" ? getRandomInt(37, 41) : getRandomInt(34, 38),
    personality,
    playingStyle: sample(playingStyles),
    careerGoals: [primaryGoal, secondaryGoal],
  };
}

export interface LicenseTierSpec {
  tier: AgencyTier;
  name: string;
  rank: number;
  minRep: number;
  minFunds: number;
  minDeals: number;
  minClientOvr: number;
  requiresMajorTrophy: boolean;
  maxClients: number;
  commissionCap: number;
  annualRenewalFee: number;
  boardroomAccess: string;
  nextTier: AgencyTier | null;
}

export const LICENSE_TIER_SPECS: Record<AgencyTier, LicenseTierSpec> = {
  LOCAL: {
    tier: "LOCAL",
    name: "Local Boutique License",
    rank: 1,
    minRep: 0,
    minFunds: 0,
    minDeals: 0,
    minClientOvr: 0,
    requiresMajorTrophy: false,
    maxClients: 5,
    commissionCap: 6,
    annualRenewalFee: 8000,
    boardroomAccess: "Lower Divisions, Free Agents & Unrepresented U18 Gems",
    nextTier: "NATIONAL",
  },
  NATIONAL: {
    tier: "NATIONAL",
    name: "National FA License",
    rank: 2,
    minRep: 38,
    minFunds: 350000,
    minDeals: 3,
    minClientOvr: 70,
    requiresMajorTrophy: false,
    maxClients: 10,
    commissionCap: 8,
    annualRenewalFee: 28000,
    boardroomAccess: "Tier-2 European Leagues & Mid-Table Top Flights",
    nextTier: "CONTINENTAL",
  },
  CONTINENTAL: {
    tier: "CONTINENTAL",
    name: "UEFA Continental License",
    rank: 3,
    minRep: 64,
    minFunds: 1800000,
    minDeals: 10,
    minClientOvr: 78,
    requiresMajorTrophy: false,
    maxClients: 18,
    commissionCap: 10,
    annualRenewalFee: 95000,
    boardroomAccess: "Top-5 Starters, UEL/UCL Clubs & Contested Wonderkids",
    nextTier: "GLOBAL_ELITE",
  },
  GLOBAL_ELITE: {
    tier: "GLOBAL_ELITE",
    name: "FIFA Global Super Agency License",
    rank: 4,
    minRep: 86,
    minFunds: 6500000,
    minDeals: 22,
    minClientOvr: 86,
    requiresMajorTrophy: true,
    maxClients: 999,
    commissionCap: 12,
    annualRenewalFee: 240000,
    boardroomAccess: "Global Super-Clubs, Galácticos & Generational Prodigies",
    nextTier: null,
  },
};

export function checkNextLicenseEligibility(
  agent: AgentProfileState,
  clients: AgentClient[] = []
): {
  nextSpec: LicenseTierSpec | null;
  eligible: boolean;
  checks: {
    repMet: boolean;
    fundsMet: boolean;
    dealsMet: boolean;
    clientOvrMet: boolean;
    trophyMet: boolean;
  };
  currentDeals: number;
  highestClientOvr: number;
  trophiesWon: number;
} {
  const currentSpec = LICENSE_TIER_SPECS[agent.agencyTier] || LICENSE_TIER_SPECS.LOCAL;
  const nextSpec = currentSpec.nextTier ? LICENSE_TIER_SPECS[currentSpec.nextTier] : null;
  const currentDeals = agent.careerStats?.transfersCompleted || 0;
  const highestClientOvr = clients.reduce((mx, c) => Math.max(mx, c.ovr || 0), 0);
  const trophiesWon = agent.careerStats?.totalTrophiesWon || 0;

  if (!nextSpec) {
    return {
      nextSpec: null,
      eligible: false,
      checks: { repMet: true, fundsMet: true, dealsMet: true, clientOvrMet: true, trophyMet: true },
      currentDeals,
      highestClientOvr,
      trophiesWon,
    };
  }

  const repMet = (agent.reputation || 0) >= nextSpec.minRep;
  const fundsMet = (agent.funds || 0) >= nextSpec.minFunds;
  const dealsMet = currentDeals >= nextSpec.minDeals;
  const clientOvrMet = nextSpec.minClientOvr <= 0 || highestClientOvr >= nextSpec.minClientOvr;
  const trophyMet = !nextSpec.requiresMajorTrophy || trophiesWon >= 1 || highestClientOvr >= 88;

  return {
    nextSpec,
    eligible: repMet && fundsMet && dealsMet && clientOvrMet && trophyMet,
    checks: { repMet, fundsMet, dealsMet, clientOvrMet, trophyMet },
    currentDeals,
    highestClientOvr,
    trophiesWon,
  };
}

export function getRequiredTier(
  ovr: number,
  marketValue: number,
  isWonderkid = false,
  potential = 75
): { requiredTier: AgencyTier; minRep: number; label: string } {
  if (ovr >= 85 || marketValue >= 52 || (isWonderkid && potential >= 92 && ovr >= 78)) {
    return { requiredTier: "GLOBAL_ELITE", minRep: 82, label: "FIFA Global Super Agency (Tier 1)" };
  }
  if (ovr >= 78 || marketValue >= 20 || (isWonderkid && potential >= 89)) {
    return { requiredTier: "CONTINENTAL", minRep: 60, label: "UEFA Continental License (Tier 2)" };
  }
  if (ovr >= 72 || marketValue >= 7.5 || (isWonderkid && potential >= 86)) {
    return { requiredTier: "NATIONAL", minRep: 35, label: "National FA License (Tier 3)" };
  }
  return { requiredTier: "LOCAL", minRep: 8, label: "Local Boutique Agency (Tier 4)" };
}

export const AGENCY_TIER_RANK: Record<string, number> = {
  LOCAL: 1,
  NATIONAL: 2,
  CONTINENTAL: 3,
  GLOBAL_ELITE: 4,
};

const HIDDEN_DEV_ARCHETYPES: Array<"STEADY" | "LATE_BLOOMER" | "EARLY_PEAKER" | "INJURY_PRONE" | "VOLATILE_HYPE"> = [
  "STEADY",
  "STEADY",
  "STEADY",
  "LATE_BLOOMER",
  "EARLY_PEAKER",
  "INJURY_PRONE",
  "VOLATILE_HYPE",
];

const ENTOURAGE_PROFILES = [
  "Grounded Family Circle (Patient & Development-Focused)",
  "Demanding Father-Advisor (Expects High Signing Fee)",
  "Ambitious Commercial Entourage (Brand & Big-Club Driven)",
  "Loyal Hometown Mentors (Values Personal Trust & Mentorship)",
  "Volatile Media Circle (High Drama & Poaching Risk)",
  "Quiet Academic Support (Balanced Career Planner)",
];

function deterministicHash(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function rollHiddenProspectProfile(name: string, age: number, potential: number): {
  hiddenDevArchetype: "STEADY" | "LATE_BLOOMER" | "EARLY_PEAKER" | "INJURY_PRONE" | "VOLATILE_HYPE";
  hiddenBustRisk: "LOW" | "MODERATE" | "HIGH" | "VOLATILE";
  entourageProfile: string;
  scoutErrorOffset: number;
} {
  const h = deterministicHash(`${name}_${age}_${potential}`);
  const archetype =
    age <= 21
      ? HIDDEN_DEV_ARCHETYPES[h % HIDDEN_DEV_ARCHETYPES.length]
      : h % 5 === 0
        ? "INJURY_PRONE"
        : "STEADY";
  const hiddenBustRisk: "LOW" | "MODERATE" | "HIGH" | "VOLATILE" =
    archetype === "VOLATILE_HYPE"
      ? "VOLATILE"
      : archetype === "EARLY_PEAKER" || archetype === "INJURY_PRONE"
        ? "HIGH"
        : potential >= 87 && age <= 19
          ? "MODERATE"
          : "LOW";
  const entourageProfile = ENTOURAGE_PROFILES[(h >> 3) % ENTOURAGE_PROFILES.length];
  // Error offset (-4 to +5) so weak initial scouting can over-hype a bust or under-rate a sleeper
  const scoutErrorOffset = ((h >> 6) % 10) - 4;
  return { hiddenDevArchetype: archetype, hiddenBustRisk, entourageProfile, scoutErrorOffset };
}

export function getScoutingUpgradeCostAndDays(
  targetLevel: 2 | 3,
  marketValueMillions: number,
  leagueTier: "TOP_5" | "TIER_2" | "LOWER_DIV" | "ACADEMY" = "TIER_2"
): { cost: number; days: number } {
  const tierMult =
    leagueTier === "TOP_5" ? 1.55 : leagueTier === "TIER_2" ? 1.1 : leagueTier === "ACADEMY" ? 0.9 : 0.75;
  const baseCost = targetLevel === 2 ? 7500 : 18500;
  const valueAdd = Math.min(28000, Math.round(marketValueMillions * (targetLevel === 2 ? 280 : 620)));
  const cost = Math.round((baseCost + valueAdd) * tierMult / 500) * 500;
  const days = targetLevel === 2 ? 7 : 12;
  return { cost: Math.max(4500, Math.min(55000, cost)), days };
}

export function computeFoggedEstimate(
  actualOvr: number,
  actualPotential: number,
  reportLevel: 1 | 2 | 3,
  scoutAccuracy: number,
  errorOffset = 0
): {
  estimatedOvr: number;
  estimatedPotentialMin: number;
  estimatedPotentialMax: number;
  scoutConfidence: number;
} {
  const accFactor = Math.max(0.5, Math.min(1.2, (12 - Math.max(1, Math.min(10, scoutAccuracy))) / 6));
  if (reportLevel === 1) {
    const ovrNoise = Math.round(errorOffset * 0.65 * accFactor);
    const estOvr = Math.max(50, Math.min(96, actualOvr + ovrNoise));
    const potCenter = Math.max(estOvr + 2, Math.min(96, actualPotential + Math.round(errorOffset * accFactor)));
    const halfSpread = Math.round(7 + 3 * accFactor);
    return {
      estimatedOvr: estOvr,
      estimatedPotentialMin: Math.max(estOvr, potCenter - halfSpread),
      estimatedPotentialMax: Math.min(99, potCenter + halfSpread),
      scoutConfidence: Math.max(28, Math.min(54, Math.round(32 + scoutAccuracy * 2))),
    };
  }
  if (reportLevel === 2) {
    const ovrNoise = Math.round(errorOffset * 0.25 * accFactor);
    const estOvr = Math.max(50, Math.min(98, actualOvr + ovrNoise));
    const potCenter = Math.max(estOvr, Math.min(98, actualPotential + Math.round(errorOffset * 0.4 * accFactor)));
    const halfSpread = Math.max(3, Math.round(3.5 + 1.5 * accFactor));
    return {
      estimatedOvr: estOvr,
      estimatedPotentialMin: Math.max(estOvr, potCenter - halfSpread),
      estimatedPotentialMax: Math.min(99, potCenter + halfSpread),
      scoutConfidence: Math.max(64, Math.min(82, Math.round(62 + scoutAccuracy * 2))),
    };
  }
  return {
    estimatedOvr: actualOvr,
    estimatedPotentialMin: Math.max(actualOvr, actualPotential - 1),
    estimatedPotentialMax: Math.min(99, actualPotential + 1),
    scoutConfidence: Math.max(91, Math.min(99, 89 + scoutAccuracy)),
  };
}

// Transform RAW_PLAYERS + September 2026 Verified Roster into era-accurate players with Deep Fog-of-War
export function getEraRealPlayers(year: number): {
  realClients: AgentClient[];
  scoutPool: ScoutedProspect[];
} {
  const isSep2026Era = year === 2026;
  const eraClubs = getEraAdjustedClubs(year);
  const seenNames = new Set<string>();
  const allConverted: ScoutedProspect[] = [];

  // 1. In September 2026 Modern Era, prioritize verified September 2026 real-world stars & wonderkids first
  if (isSep2026Era) {
    SEPTEMBER_2026_ROSTER.forEach((entry) => {
      const key = entry.name.toLowerCase();
      seenNames.add(key);
      (entry.aliases || []).forEach((a) => seenNames.add(a.toLowerCase()));

      const matchedTemplate = RAW_PLAYERS.find(
        (p) =>
          p.name.toLowerCase() === key ||
          (entry.aliases || []).some((a) => a.toLowerCase() === p.name.toLowerCase()),
      );

      const baseRawAtts = matchedTemplate
        ? getFullAttributes(matchedTemplate)
        : generateBaseAttributes(entry.position, "Balanced");
      const scaledAtts: any = { ...baseRawAtts };
      const tempPlayer = { attributes: scaledAtts, position: entry.position };
      const realOvr = syncAttributesToTargetOvr(tempPlayer, entry.ovr, 99);

      const entryNorm = entry.club.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
      const matchedClub =
        eraClubs.find((c) => {
          const cn = c.name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
          return cn === entryNorm || cn.includes(entryNorm) || entryNorm.includes(cn);
        }) ||
        resolveClubInfo(entry.club, CLUBS, year, {
          league: canonicalizeScheduleLeague(entry.league),
          country: getCountryForLeague(entry.league),
          tier: getLeagueTier(entry.league),
        });

      const baseContract = generateRealisticContract(realOvr, entry.ageSep2026, matchedClub.tier || 1, 8);
      const contract: ContractDetails = {
        ...baseContract,
        wage: entry.weeklyWage,
        yearsLeft: entry.contractYearsLeft,
        totalYears: Math.max(entry.contractYearsLeft, 4),
      };
      const isWonderkid = entry.ageSep2026 <= 21 && entry.potential >= 85;
      const { requiredTier, minRep } = getRequiredTier(realOvr, entry.marketValue, isWonderkid, entry.potential);
      const regionKey = inferPlayerRegion(entry.nationality);
      const leagueTier = inferPlayerLeagueTier(entry.league, entry.club, entry.ageSep2026);
      const hiddenProfile = rollHiddenProspectProfile(entry.name, entry.ageSep2026, entry.potential);

      // Deep fog-of-war: only globally televised 88+ OVR superstars start at Stage 2; everyone else starts at Stage 1!
      const initialReportLevel: 1 | 2 = realOvr >= 88 ? 2 : 1;
      const fogged = computeFoggedEstimate(
        realOvr,
        entry.potential,
        initialReportLevel,
        initialReportLevel === 2 ? 7 : 5,
        hiddenProfile.scoutErrorOffset
      );

      const h = deterministicHash(entry.name);
      const rivalObj = RIVAL_AGENTS_SEED[h % RIVAL_AGENTS_SEED.length];
      const hasRivalPursuit = isWonderkid && entry.potential >= 87 && h % 3 !== 0;

      allConverted.push({
        id: `scout_sep26_${entry.name.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`,
        name: entry.name,
        nationality: entry.nationality,
        birthYear: entry.birthYear,
        age: entry.ageSep2026,
        height: entry.height,
        weight: 76,
        position: entry.position,
        preferredFoot: entry.preferredFoot,
        club: matchedClub,
        contract,
        salary: entry.weeklyWage,
        marketValue: entry.marketValue,
        attributes: scaledAtts,
        actualOvr: realOvr,
        actualPotential: entry.potential,
        rarityTier:
          entry.potential >= 90
            ? "Generational"
            : entry.potential >= 85
              ? "Elite"
              : entry.potential >= 78
                ? "High Level"
                : "Professional",
        estimatedOvr: fogged.estimatedOvr,
        estimatedPotentialMin: fogged.estimatedPotentialMin,
        estimatedPotentialMax: fogged.estimatedPotentialMax,
        reportLevel: initialReportLevel,
        scoutConfidence: fogged.scoutConfidence,
        personality: entry.personality,
        playingStyle: entry.playingStyle,
        backgroundStory: {
          ...PLAYER_BACKGROUND_STORIES[h % PLAYER_BACKGROUND_STORIES.length],
          description: entry.recentHonors,
        },
        currentAgentName:
          realOvr >= 83
            ? sample(["Jorge Mendes", "Rafaela Pimenta", "Jonathan Barnett", "Pini Zahavi"])
            : leagueTier === "LOWER_DIV" || leagueTier === "ACADEMY"
              ? h % 4 === 0
                ? "Independent Local Agent"
                : null
              : h % 3 !== 0
                ? "Independent Agent"
                : null,
        rivalAgentInterested: hasRivalPursuit ? rivalObj.agencyName : null,
        rivalBidPressure: hasRivalPursuit
          ? {
              rivalAgentName: rivalObj.name,
              rivalAgencyName: rivalObj.agencyName,
              offerStrength: 66 + (h % 24),
              daysLeft: 14 + (h % 28),
            }
          : null,
        scoutedBy: leagueTier === "ACADEMY" ? "Youth Watchlist (Initial)" : "Global Market Wire (Initial)",
        discoveredDate: "September 2026",
        isWonderkid,
        isRealPlayer: true,
        willingnessToSign: leagueTier === "LOWER_DIV" || leagueTier === "ACADEMY" ? getRandomInt(48, 76) : getRandomInt(24, 62),
        requiredTier,
        minimumReputation: minRep,
        regionKey,
        leagueTier,
        riskLevel:
          hiddenProfile.hiddenBustRisk === "VOLATILE" || hiddenProfile.hiddenBustRisk === "HIGH"
            ? "HIGH"
            : hiddenProfile.hiddenBustRisk === "MODERATE"
              ? "MEDIUM"
              : "LOW",
        hiddenBustRisk: hiddenProfile.hiddenBustRisk,
        hiddenDevArchetype: hiddenProfile.hiddenDevArchetype,
        entourageProfile: hiddenProfile.entourageProfile,
        scoutErrorOffset: hiddenProfile.scoutErrorOffset,
        scoutingPending: null,
        careerProjection:
          entry.potential >= 90
            ? "Potential Ballon d'Or & Champions League headliner"
            : entry.potential >= 85
              ? "Top-5 European League starter & international regular"
              : "Reliable top-flight / Tier-2 squad asset",
      });
    });
  }

  // 2. Append remaining eligible real players from RAW_PLAYERS (deduped against Sep 2026 overlay)
  const eligibleTemplates = RAW_PLAYERS.filter((p) => {
    const pKey = p.name.toLowerCase();
    if (seenNames.has(pKey)) return false;
    const birthYear = p.birthYear || (p.peakYear ? p.peakYear - 27 : 1990);
    const age = year - birthYear;
    return age >= 16 && age <= 37;
  });

  eligibleTemplates.forEach((template) => {
    const pKey = template.name.toLowerCase();
    if (seenNames.has(pKey)) return;
    seenNames.add(pKey);

    const sepOverlay = isSep2026Era ? getSeptember2026Entry(template.name) : undefined;
    const birthYear =
      sepOverlay?.birthYear ||
      template.birthYear ||
      (template.peakYear ? template.peakYear - 27 : 1990);
    const age = sepOverlay ? sepOverlay.ageSep2026 : year - birthYear;

    const fullPeakAtts = getFullAttributes(template);
    const peakOvr = calculateOvr(fullPeakAtts, template.type || "ST");

    const targetOvr = sepOverlay
      ? sepOverlay.ovr
      : getSeasonalOvrForYear(
          template,
          year,
          peakOvr,
          fullPeakAtts.longevity || 65,
        );
    const ageDelta = targetOvr - peakOvr;

    const scaledAtts: any = { ...fullPeakAtts };
    for (const k in scaledAtts) {
      if (k === "longevity" || k === "injuryRisk") continue;
      if (typeof scaledAtts[k] === "number") {
        scaledAtts[k] = Math.min(99, Math.max(35, Math.round(scaledAtts[k] + ageDelta)));
      }
    }
    const tempPlayer = { attributes: scaledAtts, position: template.type || "ST" };
    const realOvr = syncAttributesToTargetOvr(tempPlayer, targetOvr, 99);
    const truePotential = sepOverlay
      ? sepOverlay.potential
      : getCalibratedPlayerPotential(template, age, realOvr);

    const clubName = sepOverlay ? sepOverlay.club : template.club;
    const clubNorm = clubName.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    const fallbackLg = sepOverlay?.league;
    const matchedClub =
      eraClubs.find((c) => c.name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase() === clubNorm) ||
      resolveClubInfo(
        clubName,
        CLUBS,
        year,
        fallbackLg
          ? {
              league: canonicalizeScheduleLeague(fallbackLg),
              country: getCountryForLeague(fallbackLg),
              tier: getLeagueTier(fallbackLg),
            }
          : undefined,
      );

    const contract = generateRealisticContract(realOvr, age, matchedClub.tier || 1, 8);
    const marketValue = calculateMarketValue(realOvr, age, {
      potential: truePotential,
      position: template.type || "ST",
      divisionLevel: matchedClub.tier || 1,
    });
    const isWonderkid = age <= 21 && truePotential >= 85;
    const { requiredTier, minRep } = getRequiredTier(realOvr, marketValue, isWonderkid, truePotential);
    const regionKey = inferPlayerRegion(template.nation);
    const leagueTier = inferPlayerLeagueTier(matchedClub.league || "", matchedClub.name, age);
    const hiddenProfile = rollHiddenProspectProfile(template.name, age, truePotential);
    const initialReportLevel: 1 | 2 = realOvr >= 88 ? 2 : 1;
    const fogged = computeFoggedEstimate(
      realOvr,
      truePotential,
      initialReportLevel,
      initialReportLevel === 2 ? 7 : 5,
      hiddenProfile.scoutErrorOffset
    );

    allConverted.push({
      id: `scout_real_${template.name.toLowerCase().replace(/\s+/g, "_")}_${year}`,
      name: template.name,
      nationality: template.nation,
      birthYear,
      age,
      height: template.height || 182,
      weight: 75,
      position: template.type || "ST",
      preferredFoot: (template.preferredFoot as any) || "Right",
      club: matchedClub,
      contract,
      salary: contract.wage,
      marketValue,
      attributes: scaledAtts,
      actualOvr: realOvr,
      actualPotential: truePotential,
      rarityTier: truePotential >= 90 ? "Generational" : truePotential >= 85 ? "Elite" : truePotential >= 78 ? "High Level" : "Professional",
      estimatedOvr: fogged.estimatedOvr,
      estimatedPotentialMin: fogged.estimatedPotentialMin,
      estimatedPotentialMax: fogged.estimatedPotentialMax,
      reportLevel: initialReportLevel,
      scoutConfidence: fogged.scoutConfidence,
      personality: (template.type === "GK" ? "Leader" : sample(["Professional", "Ambitious", "Leader", "Loyalist"])) as any,
      playingStyle: sepOverlay?.playingStyle || "Complete Pro Prospect",
      backgroundStory: PLAYER_BACKGROUND_STORIES[0],
      currentAgentName: realOvr >= 83 ? sample(["Jorge Mendes", "Rafaela Pimenta", "Jonathan Barnett", "Pini Zahavi"]) : (Math.random() > 0.42 ? "Independent Agent" : null),
      scoutedBy: isSep2026Era ? "Global Market Wire (Initial)" : "Global Pro Database",
      discoveredDate: isSep2026Era ? "September 2026" : `${year} Pre-Season`,
      isWonderkid,
      isRealPlayer: true,
      willingnessToSign: getRandomInt(30, 68),
      requiredTier,
      minimumReputation: minRep,
      regionKey,
      leagueTier,
      riskLevel:
        hiddenProfile.hiddenBustRisk === "VOLATILE" || hiddenProfile.hiddenBustRisk === "HIGH"
          ? "HIGH"
          : hiddenProfile.hiddenBustRisk === "MODERATE"
            ? "MEDIUM"
            : "LOW",
      hiddenBustRisk: hiddenProfile.hiddenBustRisk,
      hiddenDevArchetype: hiddenProfile.hiddenDevArchetype,
      entourageProfile: hiddenProfile.entourageProfile,
      scoutErrorOffset: hiddenProfile.scoutErrorOffset,
      scoutingPending: null,
      careerProjection:
        truePotential >= 90
          ? "Potential Ballon d'Or contender"
          : truePotential >= 85
            ? "Champions League regular"
            : "Established division starter",
    });
  });

  return {
    realClients: [],
    scoutPool: allConverted,
  };
}

export const DEFAULT_AGENT_WORLD_SETTINGS: AgentWorldSettings = {
  worldSize: "STANDARD",
  playerGeneration: "REAL_AND_GEN",
  transferActivity: "REALISTIC",
  careerRealism: "REALISTIC",
  legendFrequency: "NORMAL",
  injuryFrequency: "REALISTIC",
  financialRealism: "NORMAL",
  startingScenario: "BALANCED_LOCAL",
};

const DIRECTOR_FIRST_NAMES = [
  "Marco", "Andrea", "Luis", "Thomas", "David", "Julien", "Carlos", "Stefan",
  "Matteo", "Paulo", "Henrik", "Sergio", "Martin", "Diego", "Olivier", "Mikel",
  "Koji", "Ahmed", "Rafael", "Piotr", "Niels", "Bruno", "Gareth", "Sébastien",
];
const DIRECTOR_LAST_NAMES = [
  "Moretti", "Vidal", "Richter", "Bianchi", "Mercier", "Almeida", "Keller", "Navarro",
  "Lindholm", "Silva", "Conti", "Dupont", "Vargas", "van Dijk", "Sato", "Mansour",
  "Kowalski", "Mendes", "Hughes", "Bauer", "Fernández", "Gomes", "Costa", "Rossi",
];
const STADIUM_SUFFIXES = ["Arena", "Park", "Stadium", "Ground", "Estádio", "Stadion"];

function mapRegionToClubProfileRegion(region: ReturnType<typeof getRegionForLeague>): "EUROPE" | "SOUTH_AMERICA" | "REST_OF_WORLD" {
  if (region === "SOUTH_AMERICA") return "SOUTH_AMERICA";
  if (region === "EUROPE") return "EUROPE";
  return "REST_OF_WORLD";
}

function buildClubProfileFromEraClub(club: Club, startYear: number): AgentClubProfile {
  const canonName = canonicalizeClubName(club.name);
  const hash = deterministicHash(`${canonName}_${club.league}`);
  const tier = Math.max(1, Math.min(4, getLeagueTier(club.league) || club.tier || 2));
  const rep = Math.max(52, Math.min(98, club.reputation || (tier === 1 ? 78 : tier === 2 ? 70 : 62)));
  const country = club.country || getCountryForLeague(club.league) || "International";
  const region = mapRegionToClubProfileRegion(getRegionForLeague(club.league));

  const eraInflation = startYear >= 2020 ? 1.0 : startYear >= 2010 ? 0.65 : startYear >= 2000 ? 0.42 : 0.25;
  const rawBudget =
    rep >= 90 ? 140 :
    rep >= 85 ? 80 :
    rep >= 80 ? 45 :
    rep >= 75 ? 24 :
    rep >= 70 ? 12 :
    rep >= 65 ? 6 : 2.5;
  const transferBudget = Number(Math.max(0.8, rawBudget * eraInflation * (0.85 + (hash % 30) / 100)).toFixed(1));
  const wageBudget = Math.max(25, Math.round(transferBudget * 14));

  const directorStyles: Array<"Data-Driven" | "Galactico Dealmaker" | "Youth Architect" | "Hard Bargainer" | "Relationship Builder"> = [
    "Data-Driven",
    "Galactico Dealmaker",
    "Youth Architect",
    "Hard Bargainer",
    "Relationship Builder",
  ];
  const dirFirst = DIRECTOR_FIRST_NAMES[hash % DIRECTOR_FIRST_NAMES.length];
  const dirLast = DIRECTOR_LAST_NAMES[(hash >> 4) % DIRECTOR_LAST_NAMES.length];
  const acadFirst = DIRECTOR_FIRST_NAMES[(hash + 5) % DIRECTOR_FIRST_NAMES.length];
  const acadLast = DIRECTOR_LAST_NAMES[((hash >> 4) + 7) % DIRECTOR_LAST_NAMES.length];
  const directorStyle =
    rep >= 89 ? "Galactico Dealmaker" :
    tier >= 2 && (hash % 2 === 0) ? "Youth Architect" :
    directorStyles[(hash >> 8) % directorStyles.length];

  const allNeeds = ["ST", "CB", "CM", "LW", "RW", "CDM", "GK", "LB", "RB", "CAM"];
  const squadNeeds = [
    allNeeds[hash % allNeeds.length],
    allNeeds[(hash + 3) % allNeeds.length],
    allNeeds[(hash + 7) % allNeeds.length],
  ];

  const academyRating = Math.max(58, Math.min(94, Math.round(rep - 2 + ((hash % 15) - 6))));
  const loanOpenness = Math.max(40, Math.min(96, tier >= 2 ? 78 + (hash % 17) : 52 + (hash % 35)));
  const slug = canonName.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");

  const financialSituation: AgentClubProfile["financialSituation"] =
    transferBudget >= 60 ? "Wealthy" : transferBudget >= 15 ? "Balanced" : "Financial Restraint";
  const specialties = [
    "Technical Midfielders",
    "High-Pressing Wingers",
    "Ball-Playing Defenders",
    "Clinical Strikers",
    "Versatile Academy Graduates",
  ];
  const preferredProfile =
    directorStyle === "Galactico Dealmaker"
      ? "Proven Elite Match-Winners"
      : directorStyle === "Youth Architect"
      ? "High-Upside Under-22 Prospects"
      : "Hungry First-Team Contributors";
  const tacticalNeed = `Reinforcing ${squadNeeds[0]} & ${squadNeeds[1]} depth`;

  return {
    id: `club_era_${slug}`,
    clubName: canonName,
    league: club.league,
    country,
    region,
    stadium: `${canonName} ${STADIUM_SUFFIXES[hash % STADIUM_SUFFIXES.length]}`,
    tier,
    reputation: rep,
    relationship: 5,
    interestInAgency: Math.max(25, Math.min(75, 40 + (tier * 6) + (hash % 15))),
    dealsWithAgency: 0,
    totalSpentWithAgency: 0,
    preferredProfile,
    financialSituation,
    transferBudget,
    wageBudget,
    squadNeeds,
    tacticalNeed,
    leagueObjectives:
      tier === 1 && rep >= 85
        ? "Title & Continental Push"
        : tier === 1
        ? "Top-Half Stability"
        : "Promotion Push",
    youthPathwayActive: false,
    sportingDirector: {
      name: `${dirFirst} ${dirLast}`,
      style: directorStyle,
      patience: Math.max(40, Math.min(90, 55 + (hash % 30))),
    },
    academy: {
      name: `${canonName} Academy`,
      directorName: `${acadFirst} ${acadLast}`,
      rating: academyRating,
      specialty: specialties[hash % specialties.length],
      loanOpenness,
      notableGraduates: [],
      pathwayFee: Math.max(45000, Math.round(academyRating * 1400)),
    },
  };
}

// Initialize authentic global clubs by merging curated flagship profiles with real era-adjusted clubs
export function generateInitialClubProfiles(
  startYear: number = 2026,
  worldSize: AgentWorldSettings["worldSize"] = "STANDARD"
): AgentClubProfile[] {
  const byCanonKey = new Map<string, AgentClubProfile>();
  const usedIds = new Set<string>();

  // 1. Seed curated flagship profiles (updated with era-adjusted reputation/league if active in that era)
  const eraClubs = getEraAdjustedClubs(startYear).filter((c) => !isReserveOrBTeam(c.name));
  const eraByCanon = new Map<string, Club>();
  for (const ec of eraClubs) {
    const key = canonicalizeClubName(ec.name).toLowerCase();
    if (!eraByCanon.has(key)) eraByCanon.set(key, ec);
  }

  for (const club of GLOBAL_CLUB_PROFILES_DATABASE) {
    const canonName = canonicalizeClubName(club.clubName);
    const key = canonName.toLowerCase();
    const matchedEra = eraByCanon.get(key);
    const cloned: AgentClubProfile = {
      ...club,
      clubName: canonName,
      league: matchedEra?.league || club.league,
      reputation: matchedEra?.reputation || club.reputation,
      tier: (Math.max(1, Math.min(4, getLeagueTier(matchedEra?.league || club.league) || club.tier || 1)) as 1 | 2 | 3 | 4),
      squadNeeds: [...club.squadNeeds],
      sportingDirector: club.sportingDirector ? { ...club.sportingDirector } : undefined,
      academy: club.academy
        ? {
            ...club.academy,
            notableGraduates: [...club.academy.notableGraduates],
          }
        : undefined,
    };
    byCanonKey.set(key, cloned);
    usedIds.add(cloned.id);
  }

  // 2. Merge real global clubs from the era database so lower-division, European, South American, Asian, African & MLS clubs are real
  const targetCap = worldSize === "SMALL" ? 72 : worldSize === "FULL" ? 420 : 185;
  const sortedEraClubs = [...eraClubs].sort((a, b) => (b.reputation || 65) - (a.reputation || 65));

  for (const ec of sortedEraClubs) {
    if (byCanonKey.size >= targetCap) break;
    const canonName = canonicalizeClubName(ec.name);
    const key = canonName.toLowerCase();
    if (byCanonKey.has(key)) continue;

    const generated = buildClubProfileFromEraClub(ec, startYear);
    if (usedIds.has(generated.id)) {
      generated.id = `${generated.id}_${byCanonKey.size}`;
    }
    usedIds.add(generated.id);
    byCanonKey.set(key, generated);
  }

  return Array.from(byCanonKey.values());
}

// Safely upgrade older saves to include real era-adjusted global clubs + academy/director metadata while preserving relationship history
export function hydrateClubProfiles(
  existing?: AgentClubProfile[],
  year: number = 2026,
  worldSize: AgentWorldSettings["worldSize"] = "STANDARD"
): AgentClubProfile[] {
  const baseCatalog = generateInitialClubProfiles(year, worldSize);
  if (!existing || existing.length === 0) {
    return baseCatalog;
  }

  const byKey = new Map<string, AgentClubProfile>();
  existing.forEach((c) => {
    if (c.id === "club_free_agents") return;
    const key = canonicalizeClubName(c.clubName).toLowerCase();
    if (!byKey.has(key)) byKey.set(key, c);
  });

  const usedIds = new Set<string>();
  const merged: AgentClubProfile[] = baseCatalog.map((baseClub) => {
    const key = canonicalizeClubName(baseClub.clubName).toLowerCase();
    const saved = byKey.get(key);
    if (!saved) {
      usedIds.add(baseClub.id);
      return baseClub;
    }
    byKey.delete(key);
    const safeId = usedIds.has(saved.id) ? baseClub.id : saved.id;
    usedIds.add(safeId);
    return {
      ...baseClub,
      ...saved,
      id: safeId,
      clubName: baseClub.clubName,
      country: saved.country || baseClub.country,
      region: saved.region || baseClub.region,
      stadium: saved.stadium || baseClub.stadium,
      sportingDirector: saved.sportingDirector || baseClub.sportingDirector,
      academy: saved.academy || baseClub.academy,
      youthPathwayActive: saved.youthPathwayActive ?? false,
    };
  });

  // Preserve any custom/extra clubs already in save without duplicate keys
  byKey.forEach((extra) => {
    const safeId = usedIds.has(extra.id) ? `${extra.id}_ext_${usedIds.size}` : extra.id;
    usedIds.add(safeId);
    merged.push({ ...extra, id: safeId });
  });
  return merged;
}

// Evaluate a structured youth developmental loan proposal to a club
export function evaluateYouthLoanProposal(
  client: AgentClient,
  club: AgentClubProfile,
  agent: AgentProfileState
): {
  accepted: boolean;
  probability: number;
  squadRole: "First-Team Regular" | "Rotation" | "Impact Sub";
  wageCoveragePercent: number;
  devBoost: number;
  reason: string;
} {
  const sameClub = client.club.name.trim().toLowerCase() === club.clubName.trim().toLowerCase();
  if (sameClub) {
    return {
      accepted: false,
      probability: 0,
      squadRole: "Rotation",
      wageCoveragePercent: 0,
      devBoost: 0,
      reason: `${client.name} already plays for ${club.clubName}. Choose a different destination club for a developmental loan.`,
    };
  }

  const academyOpenness = club.academy?.loanOpenness ?? 75;
  const needsPosition = club.squadNeeds.includes(client.position);
  const ovrGap = client.ovr - (club.reputation - 15);
  const pathwayBonus = club.youthPathwayActive ? 18 : 0;
  const relBonus = Math.round((club.relationship || 0) * 0.22);
  const repBonus = Math.round((agent.reputation || 15) * 0.12);
  const youthBonus = client.age <= 21 ? 10 : client.age <= 23 ? 4 : -12;

  let prob = 36 + Math.round((academyOpenness - 70) * 0.65) + pathwayBonus + relBonus + repBonus + youthBonus;
  if (needsPosition) prob += 14;
  if (ovrGap >= -6 && ovrGap <= 10) prob += 10;
  else if (ovrGap < -14) prob -= 26;
  else if (ovrGap > 14) prob -= 12;

  const probability = Math.max(8, Math.min(95, prob));
  const roll = Math.random() * 100;
  const accepted = roll <= probability;

  const squadRole: "First-Team Regular" | "Rotation" | "Impact Sub" =
    client.ovr >= club.reputation - 12 || needsPosition
      ? "First-Team Regular"
      : client.ovr >= club.reputation - 18
      ? "Rotation"
      : "Impact Sub";

  const wageCoveragePercent = club.tier === 1 ? 85 : club.tier === 2 ? 70 : 55;
  const devBoost = club.academy && club.academy.rating >= 90 ? 3 : 2;

  const directorName = club.sportingDirector?.name || "the Sporting Director";
  const reason = accepted
    ? `${directorName} approved a 1-season developmental loan at ${club.clubName} (${squadRole}, ${wageCoveragePercent}% wages covered, January recall protection included).`
    : ovrGap < -14
    ? `${directorName} felt ${client.name} (${client.ovr} OVR) needs more seasoning before breaking into ${club.clubName}'s ${club.league} matchday squad.`
    : `${directorName} passed on the loan pitch for now — improving club relationship or activating an Academy Pathway Agreement will boost approval odds.`;

  return {
    accepted,
    probability,
    squadRole,
    wageCoveragePercent,
    devBoost,
    reason,
  };
}

// Generate an exclusive academy prospect lead when signing an Academy Pathway Agreement
export function generateAcademyPathwayProspect(
  club: AgentClubProfile,
  currentYear: number
): ScoutedProspect {
  const positions = club.squadNeeds.length > 0 ? club.squadNeeds : ["CM", "RW", "CB", "ST"];
  const pos = positions[Math.floor(Math.random() * positions.length)];
  const age = 16 + Math.floor(Math.random() * 3); // 16-18
  const basePot = Math.min(93, Math.max(79, (club.academy?.rating ?? 85) - 6 + Math.floor(Math.random() * 8)));
  const actualOvr = Math.min(72, Math.max(58, Math.round(basePot - 20 + Math.random() * 5)));
  const firstNamesByRegion: Record<string, string[]> = {
    SOUTH_AMERICA: ["Cauã", "Mateo", "Thiago", "Enzo", "Breno", "Santino", "Lucas", "Vitor"],
    EUROPE: ["Léo", "Hugo", "Noah", "Matteo", "Kian", "Tomás", "Elias", "Iker", "Jude", "Bram"],
    REST_OF_WORLD: ["Sami", "Kenji", "Liam", "Tarik", "Diego"],
  };
  const lastNamesByRegion: Record<string, string[]> = {
    SOUTH_AMERICA: ["Oliveira", "Fernández", "Gomes", "Ribeiro", "Peralta", "Mendes", "Sosa", "Costa"],
    EUROPE: ["Moreau", "Vermeer", "Navarro", "Bauer", "Conti", "Almeida", "Sánchez", "Keller", "Ward"],
    REST_OF_WORLD: ["Tanaka", "Mensah", "Diallo", "Silva", "Benali"],
  };
  const regionKey = club.region || "EUROPE";
  const fList = firstNamesByRegion[regionKey] || firstNamesByRegion.EUROPE;
  const lList = lastNamesByRegion[regionKey] || lastNamesByRegion.EUROPE;
  const name = `${fList[Math.floor(Math.random() * fList.length)]} ${lList[Math.floor(Math.random() * lList.length)]}`;

  const wageK = Math.max(2, Math.round(1.5 + (actualOvr - 58) * 0.25));
  const marketVal = Number((1.2 + (actualOvr - 58) * 0.25).toFixed(1));
  const academyName = club.academy?.name || `${club.clubName} Academy`;

  return {
    id: nextAgentUid(`pathway_prospect_${club.id}`),
    name,
    nationality: club.country || "Spain",
    birthYear: currentYear - age,
    age,
    height: pos === "GK" ? 189 : pos === "CB" ? 185 : 178,
    weight: pos === "GK" ? 81 : pos === "CB" ? 78 : 71,
    position: pos,
    preferredFoot: Math.random() < 0.25 ? "Left" : "Right",
    club: {
      id: club.id,
      name: club.clubName,
      league: club.league,
      country: club.country,
      reputation: club.reputation,
      tier: club.tier,
      stadiumName: club.stadium,
    },
    contract: {
      wage: wageK,
      yearsLeft: 3,
      totalYears: 3,
      squadRole: "Prospect",
      signingBonus: 15,
      loyaltyBonus: 10,
      goalBonus: 2,
      assistBonus: 1,
      cleanSheetBonus: 1,
      trophyBonus: 10,
      releaseClause: Number((marketVal * 4).toFixed(1)),
    },
    salary: wageK,
    marketValue: marketVal,
    attributes: generateBaseAttributes(pos, "Balanced") as PlayerAttributes,
    actualOvr,
    actualPotential: basePot,
    rarityTier: basePot >= 90 ? "Generational" : basePot >= 85 ? "Elite" : "High Level",
    estimatedOvr: actualOvr,
    estimatedPotentialMin: Math.max(actualOvr + 6, basePot - 3),
    estimatedPotentialMax: Math.min(96, basePot + 3),
    reportLevel: 2,
    scoutConfidence: 88,
    personality: "Ambitious",
    playingStyle: club.academy?.specialty || "Technical Academy Graduate",
    backgroundStory: {
      title: `${academyName} Referral`,
      description: `Flagged directly through your Academy Pathway Agreement with ${academyName}. Specialty: ${club.academy?.specialty || "Technical composure"}.`,
      traitBonus: `Academy Pedigree (${club.academy?.notableGraduates?.[0] || "Elite Graduate"} lineage)`,
    },
    currentAgentName: null,
    rivalAgentInterested: null,
    scoutedBy: `${club.academy?.directorName || "Academy Director"} (${academyName})`,
    discoveredDate: `${currentYear}`,
    isWonderkid: basePot >= 85,
    willingnessToSign: 78,
    requiredTier: basePot >= 90 ? "NATIONAL" : "LOCAL",
    minimumReputation: basePot >= 90 ? 28 : 10,
    scoutStatus: "RECOMMENDED",
    regionKey: club.region === "SOUTH_AMERICA" ? "SOUTH_AMERICA" : "EUROPE",
    leagueTier: "ACADEMY",
  };
}

// Initialize starting calendar events
export function generateInitialCalendarEvents(clients: AgentClient[], startYear: number): AgentCalendarEvent[] {
  const events: AgentCalendarEvent[] = [
    {
      id: "evt_transfer_window_open",
      date: `1 July ${startYear}`,
      day: 1,
      month: 7,
      year: startYear,
      title: "Summer Transfer Window Opens",
      type: "TRANSFER_WINDOW",
      description: "European Summer Transfer Window is officially open! Clubs are actively recruiting and open to player pitches.",
      importance: "CRITICAL",
    },
    {
      id: "evt_preseason_friendlies",
      date: `15 July ${startYear}`,
      day: 15,
      month: 7,
      year: startYear,
      title: "Pre-Season Match Fixtures Begin",
      type: "MATCH",
      description: "Clubs begin pre-season tours and friendlies. Ideal opportunity to attend matches and scout client fitness.",
      importance: "HIGH",
    },
    {
      id: "evt_deadline_day",
      date: `31 August ${startYear}`,
      day: 31,
      month: 8,
      year: startYear,
      title: "Summer Transfer Deadline Day",
      type: "TRANSFER_WINDOW",
      description: "Final 24 hours of the summer window. Panic buys, high leverage negotiations, and emergency moves.",
      importance: "CRITICAL",
    },
    {
      id: "evt_winter_window",
      date: `1 January ${startYear + 1}`,
      day: 1,
      month: 1,
      year: startYear + 1,
      title: "Winter Transfer Window Opens",
      type: "TRANSFER_WINDOW",
      description: "Mid-season window opens. Clubs in relegation danger or pushing for trophies seek immediate reinforcements.",
      importance: "HIGH",
    },
  ];

  // Add contract expiration warnings for clients
  clients.forEach((c) => {
    if (c.contract.yearsLeft <= 1) {
      events.push({
        id: `evt_contract_${c.id}`,
        date: `30 June ${startYear + 1}`,
        day: 30,
        month: 6,
        year: startYear + 1,
        title: `${c.name} Contract Expiration`,
        type: "CONTRACT_EXPIRY",
        description: `${c.name}'s current contract with ${c.club.name} expires at the end of the season. Initiate renewal or pre-contract talks!`,
        importance: "HIGH",
        clientId: c.id,
      });
    }
  });

  return events;
}

const AGENT_MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

// Build an authentic TacticalContext matching Journey & Sandbox calibration
export function buildClientTacticalContext(
  client: AgentClient,
  currentYear: number,
  clubProfiles: AgentClubProfile[] = [],
  options?: {
    competitionName?: string;
    competitionTier?: number;
    opponentStrength?: number;
  }
): { context: TacticalContext; managerName: string } {
  const eraClubs = getEraAdjustedClubs(currentYear);
  const canonClubName = canonicalizeClubName(client.club?.name || "");
  const matchedEraClub =
    eraClubs.find((c) => canonicalizeClubName(c.name).toLowerCase() === canonClubName.toLowerCase()) ||
    getEraAdjustedClub(client.club, currentYear);
  const matchedProfile = clubProfiles.find(
    (p) => canonicalizeClubName(p.clubName).toLowerCase() === canonClubName.toLowerCase()
  );

  const leagueName = matchedEraClub?.league || client.club?.league || "Premier League";
  const teamTier = Math.max(1, Math.min(4, getLeagueTier(leagueName) || matchedProfile?.tier || client.club?.tier || 2));
  const teamReputation = matchedEraClub?.reputation || matchedProfile?.reputation || client.club?.reputation || 74;
  const leagueProfile = getLeagueProfile(leagueName, currentYear, teamTier, teamReputation);

  const mgrPool = MANAGERS;
  const mgrHash = deterministicHash(`${canonClubName}_${currentYear}`);
  const pickedManager = mgrPool[mgrHash % mgrPool.length];
  const managerStyle = (pickedManager?.style || "balanced").toLowerCase();
  const managerName = pickedManager?.name || "Head Coach";

  const teamAverageOvr = Math.min(
    90,
    Math.max(58, Math.round(52 + teamReputation * 0.37 + (4 - Math.min(4, teamTier)) * 1.8))
  );
  const leagueAverageOvr = options?.opponentStrength
    ? Math.round(Math.max(56, Math.min(89, 50 + options.opponentStrength * 0.39)))
    : Math.round(leagueProfile.avgOvr);

  const context: TacticalContext = {
    managerStyle,
    teamTier,
    teamReputation,
    teamAverageOvr,
    leagueAverageOvr,
    competitionTier: options?.competitionTier ?? teamTier,
    competitionName: options?.competitionName || leagueName,
    leagueName,
    currentYear,
    teammatePlaymaking: Math.min(92, Math.max(58, teamAverageOvr + (managerStyle.includes("poss") ? 4 : 0))),
    teammateFinishing: Math.min(92, Math.max(58, teamAverageOvr + (managerStyle.includes("attack") ? 3 : 0))),
    teammateDefending: Math.min(92, Math.max(58, teamAverageOvr + (managerStyle.includes("def") || managerStyle.includes("prag") ? 4 : 0))),
  };

  return { context, managerName };
}

function getDaysInCalendarMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

function isCalendarYearSeasonLeague(leagueName: string): boolean {
  const l = (leagueName || "").toLowerCase();
  return (
    l.includes("brasileirão") ||
    l.includes("série b") ||
    l.includes("mls") ||
    l.includes("usl") ||
    l.includes("j-league") ||
    l.includes("k-league") ||
    l.includes("chinese super") ||
    l.includes("allsvenskan") ||
    l.includes("eliteserien")
  );
}

/**
 * Snaps a candidate date to an authentic football matchday slot:
 * - Domestic leagues -> Saturday (6) or Sunday (0)
 * - Domestic cups & Continental competitions -> Tuesday (2), Wednesday (3), or Thursday (4)
 */
function snapToAuthenticMatchday(
  year: number,
  month: number,
  targetDay: number,
  slotType: "WEEKEND" | "MIDWEEK",
  minDay: number = 1
): { year: number; month: number; day: number } {
  const maxD = getDaysInCalendarMonth(year, month);
  const clampedStart = Math.max(minDay, Math.min(maxD, targetDay));
  const preferredDays = slotType === "WEEKEND" ? [6, 0] : [2, 3, 4];

  // Search forward up to 6 days first, then backward
  for (let delta = 0; delta <= 6; delta++) {
    const candidate = clampedStart + delta;
    if (candidate <= maxD) {
      const dow = new Date(year, month - 1, candidate).getDay();
      if (preferredDays.includes(dow)) return { year, month, day: candidate };
    }
  }
  for (let delta = 1; delta <= 6; delta++) {
    const candidate = clampedStart - delta;
    if (candidate >= minDay) {
      const dow = new Date(year, month - 1, candidate).getDay();
      if (preferredDays.includes(dow)) return { year, month, day: candidate };
    }
  }
  return { year, month, day: clampedStart };
}

function getQualifiedContinentalClubFixture(
  clientClub: Club,
  year: number,
  month: number,
  allEraClubs: Club[]
): { competition: string; opponent: Club } | null {
  if (!isTopDivisionLeague(clientClub.league)) return null;
  const rep = clientClub.reputation || 70;
  if (rep < 80) return null;

  const region = getRegionForLeague(clientClub.league);
  // Respect authentic continental competition calendars (Europe: Sep–May; South America/Asia/Africa: Feb–Nov)
  if (region === "EUROPE" && (month === 6 || month === 7 || month === 8)) return null;
  if (region === "SOUTH_AMERICA" && (month === 1 || month === 12)) return null;

  const spec = getContinentalTrophySpecForLeague(clientClub.league, year);
  let compName = "";
  if (rep >= 85 && spec.topStarted) {
    compName = spec.topName;
  } else if (rep >= 80 && spec.secondaryStarted) {
    compName = spec.secondaryName;
  } else if (rep >= 78 && region === "EUROPE" && year >= 2021) {
    compName = "UEFA Conference League";
  } else if (spec.topStarted && rep >= 83) {
    compName = spec.topName;
  } else {
    return null;
  }

  const clientCanon = canonicalizeClubName(clientClub.name).toLowerCase();
  const clientCountry = getCountryForLeague(clientClub.league);
  const candidates = allEraClubs.filter((c) => {
    if (isReserveOrBTeam(c.name)) return false;
    if (canonicalizeClubName(c.name).toLowerCase() === clientCanon) return false;
    if (!isTopDivisionLeague(c.league)) return false;
    if (getRegionForLeague(c.league) !== region) return false;
    if (getCountryForLeague(c.league) === clientCountry) return false;
    return (c.reputation || 70) >= (rep >= 85 ? 81 : 76);
  });

  if (candidates.length === 0) return null;
  const opp = candidates[deterministicHash(`${clientCanon}_${year}_${month}_${compName}`) % candidates.length];
  return { competition: compName, opponent: opp };
}

export function hydrateOrBuildAgentWorldSchedule(
  currentYear: number,
  currentMonth: number,
  currentDay: number,
  existingSchedule?: LeagueSeasonSchedule
): LeagueSeasonSchedule {
  const seasonYear = currentMonth >= 7 ? currentYear : currentYear - 1;
  if (
    existingSchedule &&
    existingSchedule.seasonYear === seasonYear &&
    Object.keys(existingSchedule.fixturesByLeague || {}).length >= 60
  ) {
    return existingSchedule;
  }
  const built = buildSeasonLeagueSchedule(seasonYear);
  const { schedule } = simulateScheduledMatchdaysUpToDate(built, {
    year: currentYear,
    month: currentMonth,
    day: currentDay,
  });
  return schedule;
}

// Realistic era-matched fixtures using real round-robin schedules, real clubs, lower divisions (Tier 1-6), domestic cups, and qualified continental ties
export function generateInitialMatches(
  clients: AgentClient[],
  startYear: number,
  clubProfiles?: AgentClubProfile[],
  startMonth?: number,
  minDayInBaseMonth: number = 1,
  worldSchedule?: LeagueSeasonSchedule
): AgentMatchFixture[] {
  const catalog = clubProfiles && clubProfiles.length > 0 ? clubProfiles : generateInitialClubProfiles(startYear);
  const allEraClubs = getEraAdjustedClubs(startYear).filter((c) => !isReserveOrBTeam(c.name));
  const catalogByCanon = new Map<string, AgentClubProfile>();
  catalog.forEach((p) => {
    catalogByCanon.set(canonicalizeClubName(p.clubName).toLowerCase(), p);
  });

  const baseMonth = startMonth ?? (startYear === 2026 ? 9 : 8);
  const matches: AgentMatchFixture[] = [];
  const usedScheduleIds = new Set<string>();

  clients.filter((c) => c.status === "ACTIVE").slice(0, 8).forEach((c, idx) => {
    const eraClientClub =
      allEraClubs.find((ec) => canonicalizeClubName(ec.name).toLowerCase() === canonicalizeClubName(c.club?.name || "").toLowerCase()) ||
      getEraAdjustedClub(c.club, startYear);
    const clientClubName = canonicalizeClubName(eraClientClub?.name || c.club?.name || "Club");
    const clientLeagueRaw = eraClientClub?.league || c.club?.league || "Premier League";
    const leagueSpec = getHistoricalLeagueSpec(clientLeagueRaw, startYear);
    const officialLeagueName = leagueSpec?.eraDisplayName || clientLeagueRaw;
    const clientProfile = catalogByCanon.get(clientClubName.toLowerCase());
    const clientStrength = eraClientClub?.reputation || clientProfile?.reputation || c.club?.reputation || Math.max(62, Math.min(86, c.ovr));
    const clientCountry = getCountryForLeague(clientLeagueRaw);

    const isCalendarSeason = isCalendarYearSeasonLeague(clientLeagueRaw);
    const isOffSeasonMonth = isCalendarSeason ? baseMonth === 12 || baseMonth === 1 : baseMonth === 6 || baseMonth === 7;
    const isCupWindowMonth = !isOffSeasonMonth && (isCalendarSeason ? baseMonth >= 3 && baseMonth <= 10 : baseMonth >= 9 || baseMonth <= 5);

    // Real clubs in the exact same league (including division seed fallback so no club ever matches cross-country!)
    const canonClientLeague = canonicalizeScheduleLeague(clientLeagueRaw);
    const sameLeagueClubs = allEraClubs.filter(
      (ec) =>
        canonicalizeScheduleLeague(ec.league).toLowerCase() === canonClientLeague.toLowerCase() &&
        canonicalizeClubName(ec.name).toLowerCase() !== clientClubName.toLowerCase()
    );
    if (sameLeagueClubs.length === 0) {
      const divSpec = getDivisionSpec(canonClientLeague);
      if (divSpec) {
        divSpec.clubs.forEach((dc, dcIdx) => {
          if (dc.name.toLowerCase() !== clientClubName.toLowerCase()) {
            sameLeagueClubs.push({
              id: `div_${canonClientLeague}_${dcIdx}`,
              name: dc.name,
              league: canonClientLeague,
              country: divSpec.country,
              tier: divSpec.divisionLevel,
              reputation: dc.rep,
            });
          }
        });
      }
    }
    // Real clubs in the exact same country (across ALL senior pyramid tiers for authentic domestic cup draws)
    const sameCountryClubs = allEraClubs.filter(
      (ec) =>
        getCountryForLeague(ec.league) === clientCountry &&
        canonicalizeClubName(ec.name).toLowerCase() !== clientClubName.toLowerCase()
    );

    // Strictly qualified continental fixture only during in-season continental windows
    const qualifiedCont =
      !isOffSeasonMonth && idx % 5 === 4
        ? getQualifiedContinentalClubFixture(eraClientClub, startYear, baseMonth, allEraClubs)
        : null;
    const superCupName = getSuperCupNameForLeague(clientLeagueRaw, startYear);
    const leagueCupName = getLeagueCupNameForLeague(clientLeagueRaw, startYear);
    const isSuperCupSlot = !isOffSeasonMonth && Boolean(superCupName) && (baseMonth === 8 || baseMonth === 1 || baseMonth === 2) && clientStrength >= 78 && idx % 6 === 5;
    const isCupSlot = isCupWindowMonth && idx % 5 === 3 && sameCountryClubs.length > 0;

    // Prefer exact real round-robin scheduled fixture whenever club is in the global pyramid and not assigned a cup/continental showcase tie
    const scheduledMatch =
      !isOffSeasonMonth && !qualifiedCont && !isSuperCupSlot && !isCupSlot && worldSchedule
        ? getNextClubScheduledFixture(worldSchedule, clientClubName, {
            year: startYear,
            month: baseMonth,
            day: minDayInBaseMonth,
          })
        : null;

    if (scheduledMatch && !usedScheduleIds.has(scheduledMatch.id)) {
      usedScheduleIds.add(scheduledMatch.id);
      const isClientHome =
        scheduledMatch.homeClub.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase() ===
        clientClubName.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
      const oppStrength = isClientHome ? scheduledMatch.awayStrength : scheduledMatch.homeStrength;
      const homeProfile = catalogByCanon.get(scheduledMatch.homeClub.toLowerCase());
      const schedSpec = getHistoricalLeagueSpec(scheduledMatch.league, scheduledMatch.date.year);
      const importance: "CRITICAL" | "HIGH" | "NORMAL" =
        c.contract.yearsLeft <= 1 || oppStrength >= 85
          ? "CRITICAL"
          : oppStrength >= 78 || scheduledMatch.matchday >= 30
          ? "HIGH"
          : "NORMAL";
      matches.push({
        id: `match_sched_${c.id}_${scheduledMatch.id}`,
        date: `${scheduledMatch.date.day} ${AGENT_MONTH_NAMES[scheduledMatch.date.month - 1]} ${scheduledMatch.date.year}`,
        day: scheduledMatch.date.day,
        month: scheduledMatch.date.month,
        year: scheduledMatch.date.year,
        homeClubName: scheduledMatch.homeClub,
        awayClubName: scheduledMatch.awayClub,
        venue: homeProfile?.stadium || `${scheduledMatch.homeClub} Stadium`,
        homeStrength: scheduledMatch.homeStrength,
        awayStrength: scheduledMatch.awayStrength,
        isClientHome,
        competition: schedSpec?.eraDisplayName || scheduledMatch.league,
        matchday: scheduledMatch.matchday,
        divisionLevel: scheduledMatch.divisionLevel,
        scheduleFixtureId: scheduledMatch.id,
        featuredClientId: c.id,
        featuredClientName: c.name,
        featuredClientPosition: c.position,
        importance,
        attended: false,
      });
      return;
    }

    // Spread fixtures naturally across the current & next month
    const rawOffset = (minDayInBaseMonth > 1 ? minDayInBaseMonth + 2 : 3) + idx * 4;
    let month = baseMonth;
    let year = startYear;
    let targetDay = rawOffset;
    while (targetDay > getDaysInCalendarMonth(year, month)) {
      targetDay -= getDaysInCalendarMonth(year, month);
      month += 1;
      if (month > 12) {
        month = 1;
        year += 1;
      }
    }

    let oppName = "";
    let oppStrength = clientStrength;
    let oppStadium = "";
    let competition = officialLeagueName;
    let slotType: "WEEKEND" | "MIDWEEK" = "WEEKEND";

    if (isOffSeasonMonth) {
      const friendlyPool = allEraClubs.filter(
        (ec) =>
          canonicalizeClubName(ec.name).toLowerCase() !== clientClubName.toLowerCase() &&
          Math.abs((ec.reputation || 72) - clientStrength) <= 9
      );
      const picked = friendlyPool[deterministicHash(`${clientClubName}_pre_${year}_${idx}`) % Math.max(1, friendlyPool.length)] || allEraClubs[0];
      const oppCanon = canonicalizeClubName(picked.name);
      const oppProfile = catalogByCanon.get(oppCanon.toLowerCase());
      oppName = oppCanon;
      oppStrength = picked.reputation || oppProfile?.reputation || 72;
      oppStadium = oppProfile?.stadium || `${oppCanon} Stadium`;
      competition = "Pre-Season Friendly";
      slotType = "WEEKEND";
    } else if (qualifiedCont) {
      const oppCanon = canonicalizeClubName(qualifiedCont.opponent.name);
      const oppProfile = catalogByCanon.get(oppCanon.toLowerCase());
      oppName = oppCanon;
      oppStrength = qualifiedCont.opponent.reputation || oppProfile?.reputation || 82;
      oppStadium = oppProfile?.stadium || `${oppCanon} Stadium`;
      competition = qualifiedCont.competition;
      slotType = "MIDWEEK";
    } else if (isSuperCupSlot && superCupName && sameCountryClubs.length > 0) {
      const topPeers = sameCountryClubs.filter((ec) => isTopDivisionLeague(ec.league)).sort((a, b) => (b.reputation || 70) - (a.reputation || 70));
      const picked = topPeers[0] || sameCountryClubs[0];
      const oppCanon = canonicalizeClubName(picked.name);
      const oppProfile = catalogByCanon.get(oppCanon.toLowerCase());
      oppName = oppCanon;
      oppStrength = picked.reputation || oppProfile?.reputation || 78;
      oppStadium = oppProfile?.stadium || `${oppCanon} Stadium`;
      competition = superCupName;
      slotType = "WEEKEND";
    } else if (isCupSlot && sameCountryClubs.length > 0) {
      const useLeagueCup = Boolean(leagueCupName) && (idx + month) % 2 === 1;
      const cupName = useLeagueCup && leagueCupName ? leagueCupName : getCupNameForLeague(clientLeagueRaw, year);
      const picked = sameCountryClubs[deterministicHash(`${clientClubName}_cup_${year}_${month}_${idx}`) % sameCountryClubs.length];
      const oppCanon = canonicalizeClubName(picked.name);
      const oppProfile = catalogByCanon.get(oppCanon.toLowerCase());
      oppName = oppCanon;
      oppStrength = picked.reputation || oppProfile?.reputation || 72;
      oppStadium = oppProfile?.stadium || `${oppCanon} Stadium`;
      competition = cupName;
      slotType = "MIDWEEK";
    } else if (sameLeagueClubs.length > 0) {
      const picked = sameLeagueClubs[deterministicHash(`${clientClubName}_lg_${year}_${month}_${idx}`) % sameLeagueClubs.length];
      const oppCanon = canonicalizeClubName(picked.name);
      const oppProfile = catalogByCanon.get(oppCanon.toLowerCase());
      oppName = oppCanon;
      oppStrength = picked.reputation || oppProfile?.reputation || 74;
      oppStadium = oppProfile?.stadium || `${oppCanon} Stadium`;
      competition = officialLeagueName;
      slotType = "WEEKEND";
    } else if (sameCountryClubs.length > 0) {
      const picked = sameCountryClubs[deterministicHash(`${clientClubName}_nat_${year}_${month}_${idx}`) % sameCountryClubs.length];
      const oppCanon = canonicalizeClubName(picked.name);
      const oppProfile = catalogByCanon.get(oppCanon.toLowerCase());
      oppName = oppCanon;
      oppStrength = picked.reputation || oppProfile?.reputation || 72;
      oppStadium = oppProfile?.stadium || `${oppCanon} Stadium`;
      competition = getCupNameForLeague(clientLeagueRaw, year);
      slotType = "MIDWEEK";
    } else {
      const tierPeers = allEraClubs.filter(
        (ec) =>
          canonicalizeClubName(ec.name).toLowerCase() !== clientClubName.toLowerCase() &&
          Math.abs((ec.reputation || 72) - clientStrength) <= 8
      );
      const picked = tierPeers[(idx + startYear) % Math.max(1, tierPeers.length)] || allEraClubs[0];
      const oppCanon = canonicalizeClubName(picked.name);
      const oppProfile = catalogByCanon.get(oppCanon.toLowerCase());
      oppName = oppCanon;
      oppStrength = picked.reputation || oppProfile?.reputation || 74;
      oppStadium = oppProfile?.stadium || `${oppCanon} Stadium`;
      competition = "Club Friendly";
      slotType = "WEEKEND";
    }

    const snapped = snapToAuthenticMatchday(
      year,
      month,
      targetDay,
      slotType,
      month === baseMonth && year === startYear ? minDayInBaseMonth : 1
    );

    const isClientHome = (idx + year + month) % 2 === 0;
    const homeClubName = isClientHome ? clientClubName : oppName;
    const awayClubName = isClientHome ? oppName : clientClubName;
    const venue = isClientHome ? clientProfile?.stadium || `${clientClubName} Stadium` : oppStadium;
    const cupNameRef = getCupNameForLeague(clientLeagueRaw, snapped.year);
    const lCupRef = getLeagueCupNameForLeague(clientLeagueRaw, snapped.year);
    const sCupRef = getSuperCupNameForLeague(clientLeagueRaw, snapped.year);
    const isContinentalComp =
      competition !== officialLeagueName &&
      competition !== cupNameRef &&
      competition !== lCupRef &&
      competition !== sCupRef &&
      competition !== "Pre-Season Friendly" &&
      competition !== "Club Friendly";
    const importance: "CRITICAL" | "HIGH" | "NORMAL" =
      competition === "Pre-Season Friendly"
        ? "NORMAL"
        : c.contract.yearsLeft <= 1 || oppStrength >= 86 || isContinentalComp
        ? "CRITICAL"
        : oppStrength >= 80 || competition === cupNameRef
        ? "HIGH"
        : "NORMAL";

    matches.push({
      id: `match_init_${c.id}_${snapped.year}_${snapped.month}_${snapped.day}_${idx}`,
      date: `${snapped.day} ${AGENT_MONTH_NAMES[snapped.month - 1]} ${snapped.year}`,
      day: snapped.day,
      month: snapped.month,
      year: snapped.year,
      homeClubName,
      awayClubName,
      venue,
      homeStrength: isClientHome ? clientStrength : oppStrength,
      awayStrength: isClientHome ? oppStrength : clientStrength,
      isClientHome,
      competition,
      divisionLevel: getLeagueTier(clientLeagueRaw),
      featuredClientId: c.id,
      featuredClientName: c.name,
      featuredClientPosition: c.position,
      importance,
      attended: false,
    });
  });

  // Add real scheduled lower-division & regional scouting matches (Tier 3-6) so agents—especially beginners with 0 clients—always have authentic grassroots fixtures to attend
  if (worldSchedule) {
    const fromDate = { year: startYear, month: baseMonth, day: minDayInBaseMonth };
    const lowerDivisionTargets = [3, 4, 5, 6];
    const desiredExtra = clients.length === 0 ? 4 : 2;
    let addedLower = 0;

    for (const tierLevel of lowerDivisionTargets) {
      if (addedLower >= desiredExtra) break;
      const tierFixtures = getUpcomingScheduledFixtures(worldSchedule, fromDate, 24, {
        divisionLevel: tierLevel,
        maxCount: 8,
      }).filter((f) => !usedScheduleIds.has(f.id));
      if (tierFixtures.length === 0) continue;
      const picked =
        tierFixtures[deterministicHash(`agent_lower_${startYear}_${baseMonth}_${tierLevel}`) % tierFixtures.length];
      usedScheduleIds.add(picked.id);
      const hProfile = catalogByCanon.get(picked.homeClub.toLowerCase());
      matches.push({
        id: `match_lower_${picked.id}`,
        date: `${picked.date.day} ${AGENT_MONTH_NAMES[picked.date.month - 1]} ${picked.date.year}`,
        day: picked.date.day,
        month: picked.date.month,
        year: picked.date.year,
        homeClubName: picked.homeClub,
        awayClubName: picked.awayClub,
        venue: hProfile?.stadium || `${picked.homeClub} Ground`,
        homeStrength: picked.homeStrength,
        awayStrength: picked.awayStrength,
        competition: picked.league,
        matchday: picked.matchday,
        divisionLevel: picked.divisionLevel,
        scheduleFixtureId: picked.id,
        importance: "NORMAL",
        attended: false,
      });
      addedLower += 1;
    }

    // Add 1 real scheduled top-flight marquee clash from the live schedule
    const marqueePool = getUpcomingScheduledFixtures(worldSchedule, fromDate, 21, {
      divisionLevel: 1,
      maxCount: 30,
    }).filter((f) => !usedScheduleIds.has(f.id) && f.homeStrength >= 80 && f.awayStrength >= 78);

    if (marqueePool.length > 0) {
      const marquee = marqueePool.sort(
        (a, b) => b.homeStrength + b.awayStrength - (a.homeStrength + a.awayStrength)
      )[0];
      usedScheduleIds.add(marquee.id);
      const hProfile = catalogByCanon.get(marquee.homeClub.toLowerCase());
      const marqueeSpec = getHistoricalLeagueSpec(marquee.league, marquee.date.year);
      matches.push({
        id: `match_marquee_${marquee.id}`,
        date: `${marquee.date.day} ${AGENT_MONTH_NAMES[marquee.date.month - 1]} ${marquee.date.year}`,
        day: marquee.date.day,
        month: marquee.date.month,
        year: marquee.date.year,
        homeClubName: marquee.homeClub,
        awayClubName: marquee.awayClub,
        venue: hProfile?.stadium || `${marquee.homeClub} Stadium`,
        homeStrength: marquee.homeStrength,
        awayStrength: marquee.awayStrength,
        competition: marqueeSpec?.eraDisplayName || marquee.league,
        matchday: marquee.matchday,
        divisionLevel: 1,
        scheduleFixtureId: marquee.id,
        importance: "HIGH",
        attended: false,
      });
    }
  }

  return matches.sort((a, b) => {
    if (a.year !== b.year) return a.year - b.year;
    if (a.month !== b.month) return a.month - b.month;
    return a.day - b.day;
  });
}

// Keep the match calendar stocked with authentic upcoming fixtures as the season progresses
export function replenishUpcomingMatches(
  existingMatches: AgentMatchFixture[],
  clients: AgentClient[],
  currentYear: number,
  currentMonth: number,
  currentDay: number,
  clubProfiles: AgentClubProfile[] = [],
  worldSchedule?: LeagueSeasonSchedule
): AgentMatchFixture[] {
  const unattendedUpcoming = existingMatches.filter((m) => !m.attended && !m.matchResult);
  if (unattendedUpcoming.length >= 4) return existingMatches;

  const daysInCurr = getDaysInCalendarMonth(currentYear, currentMonth);
  const advanceToNextMonth = currentDay >= daysInCurr - 7;
  const nextMonth = advanceToNextMonth ? (currentMonth === 12 ? 1 : currentMonth + 1) : currentMonth;
  const nextYear = advanceToNextMonth && currentMonth === 12 ? currentYear + 1 : currentYear;
  const minDay = advanceToNextMonth ? 1 : Math.min(daysInCurr, currentDay + 1);

  const freshBatch = generateInitialMatches(
    clients,
    nextYear,
    clubProfiles,
    nextMonth,
    minDay,
    worldSchedule
  ).map((m, idx) => ({
    ...m,
    id: m.scheduleFixtureId ? `match_sched_${m.featuredClientId || "scout"}_${m.scheduleFixtureId}` : nextAgentUid(`match_sched_${idx}`),
  }));

  const existingSignatures = new Set(
    existingMatches.map(
      (m) =>
        m.scheduleFixtureId ||
        `${m.featuredClientId || "marquee"}_${m.homeClubName}_${m.awayClubName}_${m.month}_${m.year}`
    )
  );
  const toAdd = freshBatch.filter(
    (m) =>
      !existingSignatures.has(
        m.scheduleFixtureId ||
          `${m.featuredClientId || "marquee"}_${m.homeClubName}_${m.awayClubName}_${m.month}_${m.year}`
      )
  );
  return [...existingMatches.slice(-24), ...toAdd].sort((a, b) => {
    if (a.year !== b.year) return a.year - b.year;
    if (a.month !== b.month) return a.month - b.month;
    return a.day - b.day;
  });
}

// Full 22-player + bench minute-by-minute UnifiedMatchEngine simulator for Agent Career Mode
export function simulateRealisticMatch(
  fixture: AgentMatchFixture,
  client?: AgentClient | null,
  clubProfiles: AgentClubProfile[] = [],
  vipModifiers?: {
    pepTalkBoost?: boolean;
    directorLobbied?: boolean;
    scoutsBriefed?: boolean;
  },
  forcedScore?: { home: number; away: number },
  additionalClients: AgentClient[] = [],
): {
  homeScore: number;
  awayScore: number;
  homeXG: number;
  awayXG: number;
  clientRating: number;
  clientGoals: number;
  clientAssists: number;
  clientKeyStatLabel: string;
  clientKeyStatValue: number;
  cleanSheet: boolean;
  shots: number;
  shotsOnTarget: number;
  passAccuracy: number;
  keyPasses: number;
  dribbles: number;
  tackles: number;
  interceptions: number;
  saves: number;
  clientXG: number;
  clientXA: number;
  managerStyle: string;
  trustDelta: number;
  repDelta: number;
  clubRelationshipDelta: number;
  scoutInterestTriggered: boolean;
  summaryText: string;
  execMeetingOutcome?: string;
  homeFormation: string;
  awayFormation: string;
  homePossession: number;
  awayPossession: number;
  homeShots: number;
  awayShots: number;
  homeShotsOnTarget: number;
  awayShotsOnTarget: number;
  homePassAccuracy: number;
  awayPassAccuracy: number;
  homeTackles: number;
  awayTackles: number;
  manOfTheMatchName: string;
  unifiedSim: UnifiedMatchSimulationOutput;
} {
  const homeClub = clubProfiles.find(
    (c) => canonicalizeClubName(c.clubName).toLowerCase() === canonicalizeClubName(fixture.homeClubName).toLowerCase()
  );
  const awayClub = clubProfiles.find(
    (c) => canonicalizeClubName(c.clubName).toLowerCase() === canonicalizeClubName(fixture.awayClubName).toLowerCase()
  );

  const homeStr = fixture.homeStrength ?? homeClub?.reputation ?? 77;
  const awayStr = fixture.awayStrength ?? awayClub?.reputation ?? 76;

  const isClientHome =
    fixture.isClientHome !== undefined
      ? fixture.isClientHome
      : client
      ? canonicalizeClubName(fixture.homeClubName).toLowerCase() === canonicalizeClubName(client.club.name).toLowerCase()
      : true;
  const oppStr = isClientHome ? awayStr : homeStr;

  const pos = (client?.position || fixture.featuredClientPosition || "CM").toUpperCase();
  const isGK = pos === "GK";
  const isDef = ["CB", "LB", "RB", "LWB", "RWB", "CDM"].includes(pos);
  const isMid = ["CM", "CAM", "LM", "RM"].includes(pos);

  let managerStyle = "pragmatic";
  if (client) {
    const { context } = buildClientTacticalContext(client, fixture.year || 2026, clubProfiles, {
      competitionName: fixture.competition,
      competitionTier: fixture.importance === "CRITICAL" ? 1 : client.club?.tier || 2,
      opponentStrength: oppStr,
    });
    managerStyle = context.managerStyle || "pragmatic";
  }

  const formationsPool = ["4-3-3", "4-2-3-1", "3-5-2", "4-4-2"];
  const pickFormation = (name: string) => {
    let h = 0;
    for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
    return formationsPool[h % formationsPool.length];
  };
  const homeFormation = pickFormation(fixture.homeClubName);
  const awayFormation = pickFormation(fixture.awayClubName);

  const homeStyle = isClientHome
    ? managerStyle
    : awayStr - homeStr > 10
      ? "possession"
      : homeStr < awayStr - 8
        ? "counter_attack"
        : "pragmatic";
  const awayStyle = !isClientHome
    ? managerStyle
    : homeStr - awayStr > 10
      ? "defensive"
      : awayStr > homeStr + 6
        ? "attacking"
        : "counter_attack";

  const homeInjected = [];
  const awayInjected = [];
  const allMatchClients = [
    ...(client ? [client] : []),
    ...additionalClients.filter((c) => c.id !== client?.id),
  ];
  for (const mc of allMatchClients) {
    const mcClubLower = canonicalizeClubName(mc.club?.name || "").toLowerCase();
    const isMcHome =
      mc.id === client?.id
        ? isClientHome
        : mcClubLower === canonicalizeClubName(fixture.homeClubName).toLowerCase();
    const isMcAway =
      mc.id === client?.id
        ? !isClientHome
        : mcClubLower === canonicalizeClubName(fixture.awayClubName).toLowerCase();
    if (isMcHome) homeInjected.push(agentClientToUnifiedMember(mc));
    else if (isMcAway) awayInjected.push(agentClientToUnifiedMember(mc));
  }

  const homeSquad = buildSyntheticSquadLineup(
    fixture.homeClubName,
    homeStr,
    homeFormation,
    `${fixture.id}_H`,
    homeInjected,
  );
  const awaySquad = buildSyntheticSquadLineup(
    fixture.awayClubName,
    awayStr,
    awayFormation,
    `${fixture.id}_A`,
    awayInjected,
  );

  const playerBoosts: Record<string, number> = {};
  if (client && vipModifiers?.pepTalkBoost) {
    playerBoosts[client.id] = 0.35;
  }

  const sim = simulateUnifiedTacticalMatch({
    seedKey: fixture.scheduleFixtureId || fixture.id,
    homeClubName: fixture.homeClubName,
    awayClubName: fixture.awayClubName,
    competitionName: fixture.competition,
    homeFormation,
    awayFormation,
    homeStyle,
    awayStyle,
    homeStrength: homeStr,
    awayStrength: awayStr,
    homeStarters: homeSquad.starters,
    awayStarters: awaySquad.starters,
    homeBench: homeSquad.bench,
    awayBench: awaySquad.bench,
    isKnockoutCup: /cup|pokal|copa|coupe|coppa|beker|taça|kupası|kup/i.test(fixture.competition || ""),
    isBigMatch: fixture.importance === "CRITICAL" || fixture.importance === "HIGH",
    focusPlayerIds: client ? [client.id] : [],
    playerRatingBoosts: playerBoosts,
    forcedScore,
  });

  const homeScore = sim.homeGoals;
  const awayScore = sim.awayGoals;
  const homeXG = sim.homeXG;
  const awayXG = sim.awayXG;

  const clientLineupPool = isClientHome ? sim.homeLineup : sim.awayLineup;
  const clientEntry = client
    ? clientLineupPool.find((lp) => lp.playerId === client.id) || clientLineupPool[0]
    : undefined;

  const clientTeamGoals = isClientHome ? homeScore : awayScore;
  const clientTeamConceded = isClientHome ? awayScore : homeScore;
  const cleanSheet = clientTeamConceded === 0;

  const clientGoals = clientEntry?.goals ?? 0;
  const clientAssists = clientEntry?.assists ?? 0;
  const shots = clientEntry?.shots ?? 0;
  const shotsOnTarget = clientEntry?.shotsOnTarget ?? 0;
  const passAccuracy = clientEntry?.passAccuracy ?? (isClientHome ? sim.homePassAccuracy : sim.awayPassAccuracy);
  const keyPasses = clientEntry?.keyPasses ?? 0;
  const dribbles = clientEntry?.dribbles ?? 0;
  const tackles = clientEntry?.tacklesWon ?? clientEntry?.tackles ?? 0;
  const interceptions = clientEntry?.interceptions ?? 0;
  const saves = clientEntry?.saves ?? 0;
  const clientXG = Number((clientEntry?.xg ?? 0).toFixed(2));
  const clientXA = Number((clientEntry?.xa ?? 0).toFixed(2));

  let clientKeyStatLabel = "Key Passes";
  let clientKeyStatValue = keyPasses;
  if (isGK) {
    clientKeyStatLabel = "Saves";
    clientKeyStatValue = saves;
  } else if (isDef) {
    clientKeyStatLabel = "Tackles & Int.";
    clientKeyStatValue = tackles + interceptions;
  } else if (isMid) {
    clientKeyStatLabel = "Key Passes";
    clientKeyStatValue = keyPasses;
  } else {
    clientKeyStatLabel = "Shots on Target";
    clientKeyStatValue = Math.max(clientGoals, shotsOnTarget);
  }

  const clientRating = Number(
    Math.max(4.6, Math.min(9.9, clientEntry?.rating ?? 6.8)).toFixed(1)
  );

  // Trust, reputation, and VIP Box impact math
  let trustDelta = fixture.importance === "CRITICAL" ? 6 : fixture.importance === "HIGH" ? 5 : 4;
  if (clientRating >= 7.8) trustDelta += 3;
  else if (clientRating >= 7.0) trustDelta += 1;
  else if (clientRating < 6.0) trustDelta -= 1;
  if (vipModifiers?.pepTalkBoost) trustDelta += 2;

  let repDelta = clientRating >= 8.0 ? 2 : fixture.importance === "CRITICAL" ? 1 : 0;
  let clubRelationshipDelta = 1;
  let scoutInterestTriggered = false;
  const execNotes: string[] = [];

  if (vipModifiers?.directorLobbied) {
    if (clientRating >= 6.8) {
      const gain = clientRating >= 7.8 ? 6 : 4;
      clubRelationshipDelta += gain;
      execNotes.push(`Director's Box lobbying landed well (+${gain} club relationship).`);
    } else {
      clubRelationshipDelta -= 2;
      execNotes.push(`Sporting Director was cool to your pitch after a muted ${clientRating} display (-2 club relationship).`);
    }
  }

  if (vipModifiers?.scoutsBriefed) {
    if (clientRating >= 7.2) {
      scoutInterestTriggered = true;
      repDelta += 1;
      execNotes.push(`Visiting scouts filed glowing notes on ${client?.name || "your client"} (market interest sparked).`);
    } else {
      execNotes.push(`Visiting scouts noted potential but want to watch another fixture before bidding.`);
    }
  }

  if (vipModifiers?.pepTalkBoost) {
    execNotes.push(`Halftime touchline check-in steadied ${client?.name || "your client"}'s composure.`);
  }

  const statSummary = isGK
    ? `${saves} saves, ${passAccuracy}% pass${cleanSheet ? ", Clean Sheet" : ""}`
    : isDef
    ? `${tackles + interceptions} tackles/int., ${passAccuracy}% pass${cleanSheet ? ", Clean Sheet" : ""}${clientGoals > 0 ? `, ${clientGoals}G` : ""}${clientAssists > 0 ? `, ${clientAssists}A` : ""}`
    : `${clientGoals}G, ${clientAssists}A, ${keyPasses} KP, ${passAccuracy}% pass (xG ${clientXG})`;

  const summaryText = `${fixture.homeClubName} ${homeScore}–${awayScore} ${fixture.awayClubName} (xG ${homeXG}–${awayXG}). ${
    client?.name || fixture.featuredClientName || "Featured talent"
  } (${pos}): ${clientRating}/10 (${statSummary}).`;

  const motmPlayer = [...sim.homeLineup, ...sim.awayLineup].find((p) => p.playerId === sim.manOfTheMatchId);

  return {
    homeScore,
    awayScore,
    homeXG,
    awayXG,
    clientRating,
    clientGoals,
    clientAssists,
    clientKeyStatLabel,
    clientKeyStatValue,
    cleanSheet,
    shots,
    shotsOnTarget,
    passAccuracy,
    keyPasses,
    dribbles,
    tackles,
    interceptions,
    saves,
    clientXG,
    clientXA,
    managerStyle,
    trustDelta,
    repDelta,
    clubRelationshipDelta,
    scoutInterestTriggered,
    summaryText,
    execMeetingOutcome: execNotes.length > 0 ? execNotes.join(" ") : undefined,
    homeFormation: sim.homeFormation,
    awayFormation: sim.awayFormation,
    homePossession: sim.homePossession,
    awayPossession: sim.awayPossession,
    homeShots: sim.homeShots,
    awayShots: sim.awayShots,
    homeShotsOnTarget: sim.homeShotsOnTarget,
    awayShotsOnTarget: sim.awayShotsOnTarget,
    homePassAccuracy: sim.homePassAccuracy,
    awayPassAccuracy: sim.awayPassAccuracy,
    homeTackles: sim.homeTackles,
    awayTackles: sim.awayTackles,
    manOfTheMatchName: motmPlayer?.name || "",
    unifiedSim: sim,
  };
}

// Initialize the starting Agent World with genuinely varied Opening Mandates & World Rules
export function generateAgentStartingWorld(
  startYear: number,
  agentProfile: Partial<AgentProfileState>,
  worldOptions?: Partial<AgentWorldSettings>
): AgentCareerSave {
  const rawSettings: AgentWorldSettings = {
    ...DEFAULT_AGENT_WORLD_SETTINGS,
    ...(worldOptions || {}),
  };

  // Resolve SURPRISE scenario into one of the four distinct opening mandates for genuine replay variety
  const resolvedScenario: Exclude<AgentStartingScenario, "SURPRISE"> =
    rawSettings.startingScenario === "SURPRISE"
      ? sample(["BALANCED_LOCAL", "YOUTH_INCUBATOR", "BARGAIN_HUNTERS", "VETERAN_FIXERS"] as const)
      : rawSettings.startingScenario;

  const worldSettings: AgentWorldSettings = {
    ...rawSettings,
    startingScenario: resolvedScenario,
  };

  const scenarioLabels: Record<Exclude<AgentStartingScenario, "SURPRISE">, { title: string; fundBonus: number; repBonus: number; brief: string }> = {
    BALANCED_LOCAL: {
      title: "Grassroots Local Agency",
      fundBonus: 0,
      repBonus: 0,
      brief: "A balanced opening book combining an academy teenager, a step-up attacker, a trusted veteran, and a raw project.",
    },
    YOUTH_INCUBATOR: {
      title: "Youth Academy Incubator",
      fundBonus: -20000,
      repBonus: 1,
      brief: "Four high-ceiling teenagers hungry for pro contracts, developmental loans, and breakthrough first-team minutes.",
    },
    BARGAIN_HUNTERS: {
      title: "Expiring-Contract Deal Hunters",
      fundBonus: 35000,
      repBonus: 2,
      brief: "Four undervalued pros entering their final contract year — prime candidates for Bosman flips and quick transfer commissions.",
    },
    VETERAN_FIXERS: {
      title: "Veteran & Prime Fixers",
      fundBonus: 55000,
      repBonus: 3,
      brief: "Battle-tested senior pros commanding immediate wages and lucrative renewal/final-move fees from day one.",
    },
  };

  const financeMult =
    worldSettings.financialRealism === "STRICT" ? 0.8 : worldSettings.financialRealism === "RELAXED" ? 1.45 : 1.0;

  const experienceLevel: AgentExperienceLevel =
    agentProfile?.experienceLevel || "BEGINNER";
  const startingSituation: AgentStartingSituation =
    agentProfile?.startingSituation || "INDEPENDENT_AGENT";
  const primarySpecialization: AgentPrimarySpecialization =
    agentProfile?.primarySpecialization || "YOUNG_PROSPECTS";

  const expPreset = AGENT_EXPERIENCE_PRESETS[experienceLevel] || AGENT_EXPERIENCE_PRESETS.BEGINNER;
  const sitPreset = AGENT_STARTING_SITUATIONS[startingSituation] || AGENT_STARTING_SITUATIONS.INDEPENDENT_AGENT;
  const specPreset = AGENT_PRIMARY_SPECIALIZATIONS[primarySpecialization] || AGENT_PRIMARY_SPECIALIZATIONS.YOUNG_PROSPECTS;

  const defaultCareerStats = {
    totalCommissionsEarned:
      experienceLevel === "ELITE_AGENT" ? 1850000 : experienceLevel === "ESTABLISHED_AGENT" ? 640000 : experienceLevel === "EXPERIENCED_AGENT" ? 180000 : 0,
    totalTransferValueNegotiated:
      experienceLevel === "ELITE_AGENT" ? 142 : experienceLevel === "ESTABLISHED_AGENT" ? 46 : experienceLevel === "EXPERIENCED_AGENT" ? 12 : 0,
    totalWagesNegotiated:
      experienceLevel === "ELITE_AGENT" ? 18.4 : experienceLevel === "ESTABLISHED_AGENT" ? 6.2 : experienceLevel === "EXPERIENCED_AGENT" ? 1.8 : 0,
    totalTrophiesWon: experienceLevel === "ELITE_AGENT" ? 9 : experienceLevel === "ESTABLISHED_AGENT" ? 3 : 0,
    ballonDorsWon: 0,
    goldenBoysWon: experienceLevel === "ELITE_AGENT" ? 1 : 0,
    playersDiscovered: experienceLevel === "ELITE_AGENT" ? 28 : experienceLevel === "ESTABLISHED_AGENT" ? 14 : experienceLevel === "EXPERIENCED_AGENT" ? 6 : 0,
    transfersCompleted: experienceLevel === "ELITE_AGENT" ? 34 : experienceLevel === "ESTABLISHED_AGENT" ? 14 : experienceLevel === "EXPERIENCED_AGENT" ? 5 : 0,
    biggestDeal: null,
  };

  const scenarioMeta = scenarioLabels[resolvedScenario];
  const hasExplicitCreation = Boolean(agentProfile?.experienceLevel || agentProfile?.startingSituation);
  const rawStartingFunds = hasExplicitCreation
    ? expPreset.startingFunds + sitPreset.fundsAdjustment
    : (agentProfile?.funds ?? 180000) + scenarioMeta.fundBonus;
  const baseFunds = Math.max(8000, Math.round(rawStartingFunds * financeMult));

  const computedReputation = hasExplicitCreation
    ? Math.max(4, Math.min(95, expPreset.startingReputation + sitPreset.reputationAdjustment))
    : Math.min(99, (agentProfile?.reputation ?? 16) + scenarioMeta.repBonus);

  const agencyUnlocked = hasExplicitCreation ? sitPreset.agencyUnlocked : true;
  const computedTier: AgencyTier =
    startingSituation === "AGENCY_DIRECTOR"
      ? experienceLevel === "ELITE_AGENT"
        ? "CONTINENTAL"
        : "NATIONAL"
      : startingSituation === "ESTABLISHED_AGENT" && experienceLevel === "ELITE_AGENT"
      ? "NATIONAL"
      : "LOCAL";

  const employerAgency: EmployerAgencyContract | null =
    startingSituation === "SMALL_AGENCY_EMPLOYEE"
      ? {
          agencyName: "Meridian Football Representation",
          directorName: "Henrik Lindholm",
          directorTitle: "Managing Director",
          colleagues: [
            { name: "Claire Beaumont", role: "Contract Specialist" },
            { name: "Tommaso Conti", role: "Recruitment Specialist" },
            { name: "David Okafor", role: "Licensed Agent" },
          ],
          monthlySalary: experienceLevel === "JUNIOR_AGENT" ? 3600 : experienceLevel === "EXPERIENCED_AGENT" ? 5200 : 2800,
          commissionSharePercent: experienceLevel === "EXPERIENCED_AGENT" ? 30 : 22,
          assignedClientIds: [],
          directorMandate:
            "Manage your assigned lower-division roster, protect their playing time, and bring at least one unrepresented signing into the agency book.",
          performanceTarget: "Complete 1 contract extension or transfer & sign 1 new prospect this season.",
          joinedDate: startYear === 2026 ? "1 September 2026" : `1 July ${startYear}`,
          status: "EMPLOYED",
        }
      : null;

  const displayAgencyName =
    startingSituation === "INDEPENDENT_AGENT"
      ? `${agentProfile?.name || "Independent"} Representation`
      : startingSituation === "SMALL_AGENCY_EMPLOYEE"
      ? employerAgency?.agencyName || "Meridian Football Representation"
      : agentProfile?.agencyName || `${agentProfile?.name || "Apex"} Sports Management`;

  const initialEthics: AgentEthicsProfile = {
    ethicsRating: 82,
    confidentialityScore: 85,
    transparencyScore: 80,
    conflictOfInterestWarnings: 0,
    unethicalIncidents: [],
    standingLabel: "Professional",
  };

  const normalizedAgent: AgentProfileState = {
    ...agentProfile,
    id: agentProfile?.id || `agent_${Date.now()}`,
    name: agentProfile?.name || "Apex Sports Agent",
    nationality: agentProfile?.nationality || "English",
    age: agentProfile?.age || 32,
    dateOfBirth: agentProfile?.dateOfBirth || `${startYear - (agentProfile?.age || 32)}-04-14`,
    gender: agentProfile?.gender || "Male",
    languages: agentProfile?.languages?.length ? agentProfile.languages : ["English"],
    preferredMarkets: agentProfile?.preferredMarkets?.length ? agentProfile.preferredMarkets : ["Western Europe"],
    preferredPlayerSpecialities: agentProfile?.preferredPlayerSpecialities?.length
      ? agentProfile.preferredPlayerSpecialities
      : [specPreset.label],
    experienceLevel,
    startingSituation,
    primarySpecialization,
    agencyTagline: agentProfile?.agencyTagline || specPreset.tagline,
    agencyUnlocked,
    agencyEstablishedDate: agencyUnlocked ? (startYear === 2026 ? "1 September 2026" : `1 July ${startYear}`) : undefined,
    employerAgency,
    ethics: initialEthics,
    monthlyPersonalExpenses: startingSituation === "INDEPENDENT_AGENT" ? Math.round(1200 * financeMult) : 0,
    background: agentProfile?.background || "UNKNOWN",
    reputation: computedReputation,
    reputationStars: computedReputation >= 78 ? 4 : computedReputation >= 55 ? 3 : computedReputation >= 30 ? 2 : 1,
    personality: agentProfile?.personality || "Pragmatic",
    negotiationStyle: agentProfile?.negotiationStyle || "Balanced",
    networkLevel: expPreset.networkLevel,
    agencyName: displayAgencyName,
    foundedYear: agentProfile?.foundedYear || startYear,
    agencyTier:
      hasExplicitCreation
        ? computedTier
        : agentProfile?.agencyTier && ["LOCAL", "NATIONAL", "CONTINENTAL", "GLOBAL_ELITE"].includes(agentProfile.agencyTier)
        ? agentProfile.agencyTier
        : "LOCAL",
    clubRelationships: agentProfile?.clubRelationships || {},
    mediaTitle:
      startingSituation === "INDEPENDENT_AGENT"
        ? "Independent Licensed Agent"
        : startingSituation === "SMALL_AGENCY_EMPLOYEE"
        ? "Associate Football Agent"
        : startingSituation === "AGENCY_DIRECTOR"
        ? "Managing Agency Director"
        : startingSituation === "ESTABLISHED_AGENT"
        ? "Established Intermediary"
        : "Boutique Agency Founder",
    identityTitle: hasExplicitCreation ? `${sitPreset.label} • ${specPreset.label}` : scenarioMeta.title,
    upgrades: {
      office: startingSituation === "AGENCY_DIRECTOR" ? 2 : 1,
      scouting: primarySpecialization === "YOUNG_PROSPECTS" || startingSituation === "AGENCY_DIRECTOR" ? 2 : 1,
      legal: startingSituation === "AGENCY_DIRECTOR" || experienceLevel === "ELITE_AGENT" ? 2 : 1,
      marketing: startingSituation === "AGENCY_DIRECTOR" ? 2 : 1,
      analytics: 1,
      recruitment: startingSituation === "AGENCY_DIRECTOR" ? 2 : 1,
      ...(agentProfile?.upgrades || {}),
    },
    funds: baseFunds,
    careerStats: {
      ...defaultCareerStats,
      ...(agentProfile?.careerStats || {}),
    },
  };
  if (!["LOCAL", "NATIONAL", "CONTINENTAL", "GLOBAL_ELITE"].includes(normalizedAgent.agencyTier as string)) {
    normalizedAgent.agencyTier = "LOCAL";
  }
  normalizedAgent.licenseTier = normalizedAgent.agencyTier;
  normalizedAgent.tier = normalizedAgent.agencyTier;

  const startDateLabel = startYear === 2026 ? "1 September 2026" : `1 July ${startYear}`;
  const startMonth = startYear === 2026 ? 9 : 7;

  // Real era players pool (omitted only if user explicitly chose FULLY_GENERATED)
  const { scoutPool: rawRealPool } =
    worldSettings.playerGeneration === "FULLY_GENERATED"
      ? { scoutPool: [] as ScoutedProspect[] }
      : getEraRealPlayers(startYear);

  // Respect worldSize & legendFrequency for the real scout pool
  const realPoolCap = worldSettings.worldSize === "SMALL" ? 140 : worldSettings.worldSize === "FULL" ? 500 : 280;
  const scoutPool = rawRealPool.slice(0, realPoolCap);

  // Build varied starting roster blueprints based on the chosen Opening Agency Mandate
  type StarterBlueprint = {
    ageRange: [number, number];
    ovrRange: [number, number];
    potRange: [number, number];
    yearsLeft: number;
    role: ContractDetails["squadRole"];
    story: string;
    problem: string;
    goal: string;
    devPlan: ClientDevelopmentPlan;
    commission: number;
    form: AgentClient["form"];
    archetype: AgentClient["hiddenDevArchetype"];
  };

  const scenarioBlueprints: Record<Exclude<AgentStartingScenario, "SURPRISE">, StarterBlueprint[]> = {
    BALANCED_LOCAL: [
      {
        ageRange: [17, 18], ovrRange: [60, 64], potRange: [79, 85], yearsLeft: 1, role: "Prospect",
        story: "Academy Prospect — Needs 1st Pro Contract",
        problem: "Club delaying professional terms; player fears being released.",
        goal: "Negotiate a multi-year pro deal or secure a loan pathway.",
        devPlan: "FIRST_TEAM_PRIORITY", commission: 7, form: "good", archetype: "STEADY",
      },
      {
        ageRange: [20, 23], ovrRange: [65, 70], potRange: [75, 82], yearsLeft: 2, role: "Key Player",
        story: "Ambitious Lower-Tier Standout — Ready for Step-Up",
        problem: "Outgrowing current division and testing your dealmaking credibility.",
        goal: "Deliver a move to a higher-tier club before the window shuts.",
        devPlan: "BALANCED", commission: 6, form: "hot", archetype: "LATE_BLOOMER",
      },
      {
        ageRange: [30, 34], ovrRange: [68, 73], potRange: [69, 74], yearsLeft: 1, role: "Rotation",
        story: "Experienced Senior Pro — Seeking Final Contract",
        problem: "Club reluctant to hand a multi-year renewal to an experienced pro.",
        goal: "Lock in a guaranteed 2-year extension or lucrative free-agent switch.",
        devPlan: "LONGEVITY", commission: 6, form: "neutral", archetype: "STEADY",
      },
      {
        ageRange: [18, 20], ovrRange: [61, 66], potRange: [82, 88], yearsLeft: 2, role: "Prospect",
        story: "Unpolished Diamond — High Growth Ceiling",
        problem: "Lacks senior tactical polish and needs consistent minutes.",
        goal: "Earn regular appearances to unlock market value surge.",
        devPlan: "TECHNICAL", commission: 9, form: "good", archetype: "STEADY",
      },
    ],
    YOUTH_INCUBATOR: [
      {
        ageRange: [16, 17], ovrRange: [59, 63], potRange: [83, 89], yearsLeft: 1, role: "Prospect",
        story: "U18 Jewel — Top Academies Circling",
        problem: "Scholarship expires soon and rival agents are calling his family.",
        goal: "Sign a pro contract with a clear pathway to senior minutes.",
        devPlan: "FIRST_TEAM_PRIORITY", commission: 8, form: "hot", archetype: "STEADY",
      },
      {
        ageRange: [17, 19], ovrRange: [61, 65], potRange: [81, 87], yearsLeft: 2, role: "Prospect",
        story: "Loan-Ready Teenager — Needs Weekly Senior Football",
        problem: "Stuck in the reserves despite strong youth cup displays.",
        goal: "Arrange a developmental loan to a club offering regular starts.",
        devPlan: "PHYSICAL", commission: 8, form: "good", archetype: "LATE_BLOOMER",
      },
      {
        ageRange: [18, 20], ovrRange: [63, 67], potRange: [80, 86], yearsLeft: 2, role: "Rotation",
        story: "Breakthrough Fringe Starter — Rising Market Value",
        problem: "Still on youth wages while starting senior fixtures.",
        goal: "Renegotiate wages to reflect first-team contribution.",
        devPlan: "BALANCED", commission: 7, form: "good", archetype: "STEADY",
      },
      {
        ageRange: [17, 18], ovrRange: [58, 62], potRange: [84, 90], yearsLeft: 1, role: "Prospect",
        story: "Raw Grassroots Wildcard — Boom-or-Bust Ceiling",
        problem: "Scout hype is building fast, creating pressure and volatility.",
        goal: "Protect his focus and choose the right stepping-stone club.",
        devPlan: "BALANCED", commission: 10, form: "neutral", archetype: "VOLATILE_HYPE",
      },
    ],
    BARGAIN_HUNTERS: [
      {
        ageRange: [22, 25], ovrRange: [68, 72], potRange: [75, 81], yearsLeft: 1, role: "Key Player",
        story: "Expiring Starter — Prime Bosman Opportunity",
        problem: "Entering final 12 months with club stalling on improved terms.",
        goal: "Force a summer transfer fee or leverage a big free-agent package.",
        devPlan: "BALANCED", commission: 8, form: "hot", archetype: "LATE_BLOOMER",
      },
      {
        ageRange: [24, 27], ovrRange: [69, 73], potRange: [73, 78], yearsLeft: 1, role: "Key Player",
        story: "Underpaid Specialist — Active Market Interest",
        problem: "Release clause sits well below real market valuation.",
        goal: "Trigger competitive bidding from higher-tier clubs.",
        devPlan: "BALANCED", commission: 7, form: "good", archetype: "STEADY",
      },
      {
        ageRange: [20, 22], ovrRange: [65, 69], potRange: [78, 84], yearsLeft: 1, role: "Rotation",
        story: "Fringe Talent Seeking Rescue Move",
        problem: "Frozen out after a managerial change; contract winding down.",
        goal: "Secure an immediate transfer where he starts every weekend.",
        devPlan: "FIRST_TEAM_PRIORITY", commission: 8, form: "neutral", archetype: "STEADY",
      },
      {
        ageRange: [26, 29], ovrRange: [70, 74], potRange: [72, 75], yearsLeft: 1, role: "Key Player",
        story: "Peak-Age Contract Rebel — Immediate Commission Target",
        problem: "Wants his peak career payday this window.",
        goal: "Close a high-wage transfer or lucrative extension now.",
        devPlan: "LONGEVITY", commission: 7, form: "good", archetype: "STEADY",
      },
    ],
    VETERAN_FIXERS: [
      {
        ageRange: [28, 31], ovrRange: [71, 75], potRange: [72, 76], yearsLeft: 1, role: "Key Player",
        story: "Club Leader — Peak-Wage Renewal Talk",
        problem: "Board wants a pay cut despite consistent dressing-room leadership.",
        goal: "Secure a strong final peak deal or move abroad.",
        devPlan: "LONGEVITY", commission: 7, form: "good", archetype: "STEADY",
      },
      {
        ageRange: [30, 33], ovrRange: [70, 74], potRange: [70, 74], yearsLeft: 1, role: "Rotation",
        story: "Cup-Hardened Veteran — Final Big Payday",
        problem: "Wants guaranteed years and bonuses before retirement.",
        goal: "Negotiate a 2-year contract with performance incentives.",
        devPlan: "LONGEVITY", commission: 6, form: "neutral", archetype: "STEADY",
      },
      {
        ageRange: [25, 28], ovrRange: [70, 74], potRange: [74, 78], yearsLeft: 2, role: "Key Player",
        story: "Established Prime Pro — Ready for Top-Flight Push",
        problem: "Reliable weekly performer looking to break into a bigger league.",
        goal: "Pitch him to mid-table top-division sporting directors.",
        devPlan: "BALANCED", commission: 7, form: "hot", archetype: "STEADY",
      },
      {
        ageRange: [20, 22], ovrRange: [64, 68], potRange: [79, 84], yearsLeft: 2, role: "Prospect",
        story: "Mentored Youngster — Future Agency Flagship",
        problem: "Learning from your senior clients while chasing a regular XI spot.",
        goal: "Develop steadily into your next headline transfer.",
        devPlan: "FIRST_TEAM_PRIORITY", commission: 8, form: "good", archetype: "STEADY",
      },
    ],
  };

  // Determine realistic starting client count & OVR ceiling based on Experience Level & Starting Situation
  const targetClientCount = !hasExplicitCreation
    ? 4
    : startingSituation === "INDEPENDENT_AGENT"
    ? experienceLevel === "BEGINNER"
      ? 0
      : experienceLevel === "JUNIOR_AGENT"
      ? 1
      : experienceLevel === "EXPERIENCED_AGENT"
      ? 2
      : 3
    : startingSituation === "SMALL_AGENCY_EMPLOYEE"
    ? 2
    : startingSituation === "AGENCY_FOUNDER"
    ? experienceLevel === "JUNIOR_AGENT"
      ? 0
      : experienceLevel === "EXPERIENCED_AGENT"
      ? 1
      : 2
    : startingSituation === "ESTABLISHED_AGENT"
    ? experienceLevel === "ELITE_AGENT"
      ? 4
      : 3
    : // AGENCY_DIRECTOR
    experienceLevel === "ELITE_AGENT"
    ? 5
    : 4;

  const maxStarterOvr = !hasExplicitCreation
    ? 76
    : experienceLevel === "BEGINNER"
    ? 67
    : experienceLevel === "JUNIOR_AGENT"
    ? 72
    : experienceLevel === "EXPERIENCED_AGENT"
    ? 78
    : experienceLevel === "ESTABLISHED_AGENT"
    ? 83
    : 88;
  const minStarterOvr = !hasExplicitCreation
    ? 56
    : experienceLevel === "ELITE_AGENT"
    ? 75
    : experienceLevel === "ESTABLISHED_AGENT"
    ? 70
    : experienceLevel === "EXPERIENCED_AGENT"
    ? 64
    : 56;

  const specPositionsMap: Partial<Record<AgentPrimarySpecialization, string[]>> = {
    GOALKEEPERS: ["GK"],
    DEFENDERS: ["CB", "LB", "RB", "LWB", "RWB"],
    MIDFIELDERS: ["CDM", "CM", "CAM", "LM", "RM"],
    ATTACKERS: ["ST", "CF", "LW", "RW"],
  };
  const preferredSpecPositions = specPositionsMap[primarySpecialization];

  const baseBlueprints = scenarioBlueprints[resolvedScenario];
  const blueprints: StarterBlueprint[] = Array.from({ length: targetClientCount }, (_, idx) => {
    const template = baseBlueprints[idx % baseBlueprints.length];
    const tunedOvrMin = Math.max(minStarterOvr, Math.min(maxStarterOvr - 4, template.ovrRange[0] + (experienceLevel === "ELITE_AGENT" ? 12 : experienceLevel === "ESTABLISHED_AGENT" ? 7 : experienceLevel === "EXPERIENCED_AGENT" ? 3 : 0)));
    const tunedOvrMax = Math.min(maxStarterOvr, tunedOvrMin + 5);
    return {
      ...template,
      ovrRange: [tunedOvrMin, tunedOvrMax],
      ageRange:
        primarySpecialization === "YOUNG_PROSPECTS"
          ? [17, 21]
          : template.ageRange,
      story:
        startingSituation === "SMALL_AGENCY_EMPLOYEE"
          ? `Assigned Agency Client — ${template.story}`
          : template.story,
    };
  });
  const positionPools = [
    ["LW", "RW", "ST", "CAM"],
    ["ST", "CF", "LW", "CM"],
    ["CB", "CDM", "RB", "LB", "GK"],
    ["CM", "CAM", "CDM", "RW", "LB"],
  ];

  // Collect accessible real players from the era pool when REAL_ONLY or REAL_AND_GEN is active
  const usedRealIds = new Set<string>();
  const pickAccessibleRealStarter = (bp: StarterBlueprint, allowedPositions: string[]): ScoutedProspect | null => {
    if (worldSettings.playerGeneration === "FULLY_GENERATED" || scoutPool.length === 0) return null;
    const candidates = scoutPool.filter(
      (p) =>
        !usedRealIds.has(p.id) &&
        p.actualOvr <= maxStarterOvr &&
        p.actualOvr >= Math.max(54, bp.ovrRange[0] - 5) &&
        p.age >= Math.max(16, bp.ageRange[0] - 2) &&
        p.age <= bp.ageRange[1] + 5
    );
    const posTargets = preferredSpecPositions || allowedPositions;
    const posMatches = candidates.filter((p) => posTargets.includes(p.position));
    const pool = posMatches.length > 0 ? posMatches : candidates.length > 0 ? candidates : scoutPool.filter((p) => !usedRealIds.has(p.id) && p.actualOvr <= maxStarterOvr);
    if (pool.length === 0) return null;
    const picked = pool[getRandomInt(0, Math.min(pool.length - 1, 24))];
    usedRealIds.add(picked.id);
    return picked;
  };

  const startingClients: AgentClient[] = blueprints.map((bp, idx) => {
    const allowedPositions = preferredSpecPositions || positionPools[idx % positionPools.length];
    const shouldTryReal =
      worldSettings.playerGeneration !== "FULLY_GENERATED";
    const realSeed = shouldTryReal ? pickAccessibleRealStarter(bp, allowedPositions) : null;

    if (realSeed) {
      const yearsLeft = bp.yearsLeft;
      const wage = Number(Math.max(0.5, (realSeed.contract?.wage || realSeed.salary || 1.2) * financeMult).toFixed(2));
      const mVal = Number(
        Math.max(
          0.1,
          calculateMarketValue(realSeed.actualOvr, realSeed.age, {
            potential: realSeed.actualPotential,
            position: realSeed.position,
            divisionLevel: realSeed.club?.tier || 1,
          })
        ).toFixed(2)
      );
      return {
        id: nextAgentUid(`client_real_${idx}`),
        name: realSeed.name,
        nationality: realSeed.nationality,
        birthYear: realSeed.birthYear,
        age: realSeed.age,
        height: realSeed.height,
        weight: realSeed.weight,
        position: realSeed.position,
        preferredFoot: realSeed.preferredFoot,
        club: realSeed.club,
        attributes: realSeed.attributes,
        ovr: realSeed.actualOvr,
        potential: realSeed.actualPotential,
        peakAge: Math.max(26, Math.min(31, realSeed.age + 4)),
        retireAge: getRandomInt(35, 38),
        personality: realSeed.personality,
        playingStyle: realSeed.playingStyle,
        careerGoals: [],
        contract: {
          ...realSeed.contract,
          wage,
          endYear: startYear + yearsLeft,
          yearsLeft,
          totalYears: Math.max(yearsLeft, realSeed.contract?.totalYears || yearsLeft + 1),
          squadRole: bp.role,
        },
        salary: wage,
        marketValue: mVal,
        trustWithAgent: getRandomInt(48, 60),
        trustStage: "Developing Trust",
        emotionalState: bp.yearsLeft <= 1 ? "Career Concerned" : "Cautious",
        personalityTraits: generatePlayerPersonalityTraits(realSeed.personality, realSeed.position, realSeed.age),
        happiness: getRandomInt(60, 76),
        relationshipStatus: "Content",
        promises: [],
        careerGoalsList: generateCareerGoalsForPlayer({
          age: realSeed.age,
          ovr: realSeed.actualOvr,
          position: realSeed.position,
          club: realSeed.club,
        }),
        trustHistory: [
          {
            id: nextAgentUid(`th_${idx}`),
            date: startDateLabel,
            change: +4,
            reason: `Signed representation mandate (${scenarioMeta.title})`,
            newTrust: 52,
          },
        ],
        loyaltyStory: [
          {
            year: startYear,
            age: realSeed.age,
            title: "Representation Signed",
            storyText: `Joined ${normalizedAgent.agencyName} under your ${scenarioMeta.title.toLowerCase()} launch book.`,
          },
        ],
        relationshipDurationYears: 1,
        form: bp.form,
        seasons: [],
        transferHistory: [],
        injuryHistory: [],
        trophyCabinet: [],
        awardsWon: [],
        endorsements: [],
        developmentPlan: bp.devPlan,
        isRealPlayer: true,
        discoveredYear: startYear,
        signedWithAgentYear: startYear,
        agentCommissionCut: bp.commission,
        status: "ACTIVE",
        lastSeasonGrowthDelta: 0,
        growthHistory: [],
        hiddenDevArchetype: bp.archetype,
        hiddenBustRisk: bp.archetype === "VOLATILE_HYPE" ? "HIGH" : "LOW",
        entourageProfile: "Grounded Family Circle (Values Honest Career Planning)",
        clientStory: bp.story,
        currentProblem: bp.problem,
        currentGoal: bp.goal,
        careerRisks: ["Contract Expiry Risk", "Squad Competition"],
        careerOpportunities: ["First-Team Breakthrough", "Higher-Division Interest"],
        recentPerformances: [
          {
            date: `18 June ${startYear}`,
            match: `${realSeed.club.league} Fixture`,
            rating: Number((6.9 + Math.random() * 1.1).toFixed(1)),
            goals: ["ST", "CF", "LW", "RW"].includes(realSeed.position) ? 1 : 0,
            assists: ["CM", "CAM", "LW", "RW"].includes(realSeed.position) ? 1 : 0,
          },
        ],
      };
    }

    // Procedural varied starter (unique positions, ages, OVR, clubs, and nations every run)
    const forcedAge = getRandomInt(bp.ageRange[0], bp.ageRange[1]);
    const forcedPosition = sample(allowedPositions);
    const forcedPotential = getRandomInt(bp.potRange[0], bp.potRange[1]);
    const proc = generateProceduralPlayer(startYear, {
      forcedAge,
      forcedPosition,
      forcedPotential,
    }) as any;
    const targetOvr = Math.min(forcedPotential, getRandomInt(bp.ovrRange[0], bp.ovrRange[1]));
    proc.ovr = targetOvr;
    proc.attributes = syncAttributesToTargetOvr(proc.attributes, proc.position, targetOvr);

    const wage = Number(
      Math.max(0.4, (targetOvr >= 70 ? 2.8 : targetOvr >= 65 ? 1.3 : 0.55) * financeMult * (0.85 + Math.random() * 0.35)).toFixed(2)
    );
    const mVal = Number(
      Math.max(
        0.1,
        calculateMarketValue(targetOvr, forcedAge, {
          potential: forcedPotential,
          position: forcedPosition,
          divisionLevel: proc.club?.tier || 2,
        })
      ).toFixed(2)
    );
    const trust = getRandomInt(46, 58);

    return {
      ...proc,
      contract: {
        wage,
        endYear: startYear + bp.yearsLeft,
        releaseClause: bp.yearsLeft === 1 ? Number((mVal * 1.35).toFixed(1)) : Number((mVal * 1.75).toFixed(1)),
        yearsLeft: bp.yearsLeft,
        totalYears: bp.yearsLeft + 1,
        squadRole: bp.role,
        signingBonus: Math.round(wage * 12),
        goalBonus: 0.5,
        assistBonus: 0.5,
        cleanSheetBonus: 0.3,
        trophyBonus: 8,
        loyaltyBonus: 4,
      },
      salary: wage,
      marketValue: mVal,
      trustWithAgent: trust,
      trustStage: trust >= 54 ? "Developing Trust" : "Cautious",
      emotionalState: bp.yearsLeft <= 1 ? "Career Concerned" : "Cautious",
      personalityTraits: generatePlayerPersonalityTraits(proc.personality, proc.position, forcedAge),
      happiness: getRandomInt(60, 78),
      relationshipStatus: "Content",
      promises: [],
      careerGoalsList: generateCareerGoalsForPlayer({
        age: forcedAge,
        ovr: targetOvr,
        position: proc.position,
        club: proc.club,
      }),
      trustHistory: [
        {
          id: nextAgentUid(`th_${idx}`),
          date: startDateLabel,
          change: +4,
          reason: `Signed initial representation agreement (${scenarioMeta.title})`,
          newTrust: trust,
        },
      ],
      loyaltyStory: [
        {
          year: startYear,
          age: forcedAge,
          title: "Representation Signed",
          storyText: `Joined ${normalizedAgent.agencyName} at ${proc.club.name} looking for clear career direction.`,
        },
      ],
      relationshipDurationYears: forcedAge >= 30 ? 3 : 1,
      form: bp.form,
      seasons: [],
      transferHistory: [],
      injuryHistory: [],
      trophyCabinet: [],
      awardsWon: [],
      endorsements: [],
      developmentPlan: bp.devPlan,
      isRealPlayer: false,
      discoveredYear: startYear,
      signedWithAgentYear: startYear,
      agentCommissionCut: bp.commission,
      status: "ACTIVE",
      lastSeasonGrowthDelta: 0,
      growthHistory: [],
      hiddenDevArchetype: bp.archetype,
      hiddenBustRisk: bp.archetype === "VOLATILE_HYPE" ? "HIGH" : "MODERATE",
      entourageProfile: "Grounded Family Circle (Patient & Development-Focused)",
      clientStory: bp.story,
      currentProblem: bp.problem,
      currentGoal: bp.goal,
      careerRisks: ["Contract Expiry Risk", "Squad Competition"],
      careerOpportunities: ["First-Team Breakthrough", "Transfer Step-Up"],
      recentPerformances: [
        {
          date: `20 June ${startYear}`,
          match: `${proc.club.league} Matchday`,
          rating: Number((6.9 + Math.random() * 1.1).toFixed(1)),
          goals: ["ST", "CF", "LW", "RW"].includes(proc.position) ? 1 : 0,
          assists: ["CM", "CAM", "LW", "RW"].includes(proc.position) ? 1 : 0,
        },
      ],
    };
  }).map((c) => ({
    ...c,
    databasePlayerId: c.databasePlayerId || c.id,
    assignedByEmployer: startingSituation === "SMALL_AGENCY_EMPLOYEE",
    representationAgreement: createRepresentationAgreement({
      playerId: c.id,
      databasePlayerId: c.databasePlayerId || c.id,
      playerName: c.name,
      agencyName: normalizedAgent.agencyName,
      signedDate: startDateLabel,
      signedYear: startYear,
      durationYears: 2,
      exclusive: true,
      commissionPercent: c.agentCommissionCut || 7,
      servicesOffered: ["Contract Negotiation", "Transfer Representation", "Career Advisory"],
    }),
  }));

  if (normalizedAgent.employerAgency) {
    normalizedAgent.employerAgency = {
      ...normalizedAgent.employerAgency,
      assignedClientIds: startingClients.map((c) => c.id),
    };
  }

  // Remove any real players that were promoted onto the starting client roster from the unrepresented scout pool
  const filteredRealScoutPool = scoutPool.filter((p) => !usedRealIds.has(p.id));

  // Generate procedural scouted prospects according to playerGeneration, worldSize, and legendFrequency
  const proceduralScoutPool: ScoutedProspect[] = [];
  const procCount =
    worldSettings.playerGeneration === "REAL_ONLY"
      ? 0
      : worldSettings.playerGeneration === "FULLY_GENERATED"
      ? (worldSettings.worldSize === "SMALL" ? 75 : worldSettings.worldSize === "FULL" ? 210 : 130)
      : (worldSettings.worldSize === "SMALL" ? 24 : worldSettings.worldSize === "FULL" ? 60 : 38);
  const wkidRatio = worldSettings.legendFrequency === "RARE" ? 0.04 : worldSettings.legendFrequency === "HIGH" ? 0.16 : 0.08;
  const wkidCutoff = Math.max(1, Math.round(procCount * wkidRatio));

  for (let i = 0; i < procCount; i++) {
    const isWkid = i < wkidCutoff;
    const p = generateProceduralPlayer(startYear, {
      forcedAge: getRandomInt(16, 24),
      isWonderkid: isWkid,
    });
    const c = generateRealisticContract(p.ovr, p.age, p.club.tier || 3, 8);
    const confidence = getRandomInt(65, 95);
    const potentialMargin = Math.round((100 - confidence) / 10);
    const mValue = Number(
      calculateMarketValue(p.ovr, p.age, {
        potential: p.potential,
        position: p.position,
        divisionLevel: p.club?.tier || 3,
      }).toFixed(2)
    );
    const { requiredTier, minRep } = getRequiredTier(p.ovr, mValue);

    proceduralScoutPool.push({
      id: `scout_proc_${p.id}`,
      name: p.name,
      nationality: p.nationality,
      birthYear: p.birthYear,
      age: p.age,
      height: p.height,
      weight: p.weight,
      position: p.position,
      preferredFoot: p.preferredFoot,
      club: p.club,
      contract: c,
      salary: c.wage,
      marketValue: mValue,
      attributes: p.attributes,
      actualOvr: p.ovr,
      actualPotential: p.potential,
      rarityTier: p.potential >= 90 ? "Generational" : p.potential >= 84 ? "Elite" : p.potential >= 76 ? "High Level" : "Professional",
      estimatedOvr: p.ovr,
      estimatedPotentialMin: Math.max(p.ovr, p.potential - potentialMargin),
      estimatedPotentialMax: Math.min(99, p.potential + potentialMargin),
      reportLevel: 2,
      scoutConfidence: confidence,
      personality: p.personality,
      playingStyle: p.playingStyle,
      backgroundStory: PLAYER_BACKGROUND_STORIES[i % PLAYER_BACKGROUND_STORIES.length],
      currentAgentName: Math.random() > 0.65 ? sample(RIVAL_AGENTS_SEED).name : null,
      scoutedBy: "Youth Scouts",
      discoveredDate: startDateLabel,
      isWonderkid: isWkid,
      isRealPlayer: false,
      willingnessToSign: getRandomInt(50, 85),
      requiredTier,
      minimumReputation: minRep,
      scoutStatus: "RECOMMENDED",
      careerProjection: p.potential >= 85 ? "Potential World Class Starter" : "Solid Top Flight Regular",
      riskLevel: p.age <= 18 ? "MEDIUM" : "LOW",
    });
  }

  const client1 = startingClients[0];
  const client2 = startingClients[1];

  const initialInbox: AgentInboxItem[] = [
    {
      id: makeUniqueId("inbox_welcome"),
      date: startDateLabel,
      sender:
        startingSituation === "SMALL_AGENCY_EMPLOYEE"
          ? normalizedAgent.employerAgency?.directorName || "Agency Director"
          : "FIFA Agent Licensing Commission",
      senderRole:
        startingSituation === "SMALL_AGENCY_EMPLOYEE"
          ? `Managing Director • ${normalizedAgent.agencyName}`
          : "Governing Body",
      subject:
        startingSituation === "SMALL_AGENCY_EMPLOYEE"
          ? `Welcome to ${normalizedAgent.agencyName} — Day 1 Briefing`
          : startingSituation === "INDEPENDENT_AGENT" && startingClients.length === 0
          ? `Licence Active — Your Independent Practice Begins (${normalizedAgent.name})`
          : `Agency Licence Granted — ${normalizedAgent.agencyName}`,
      body:
        startingSituation === "INDEPENDENT_AGENT" && startingClients.length === 0
          ? `Welcome ${normalizedAgent.name}. Your FIFA Agent Licence is officially active as of ${startDateLabel}.\n\nYou start independently with €${normalizedAgent.funds.toLocaleString()} in personal capital, monthly operating costs of €${(normalizedAgent.monthlyPersonalExpenses || 1200).toLocaleString()}, and zero signed clients.\n\nDay 1 Priorities:\n• Open the Player Market tab to search real lower-league, expiring, or unrepresented footballers.\n• Pitch a realistic Representation Agreement (fair commission, clear duration & services).\n• Advance the calendar (+1 Day / Next Event) to receive player responses and sign your first client.\n• Build reputation and capital to eventually establish your own football agency.`
          : startingSituation === "SMALL_AGENCY_EMPLOYEE"
          ? `Welcome aboard ${normalizedAgent.name}.\n\nI'm ${normalizedAgent.employerAgency?.directorName}, Managing Director at ${normalizedAgent.agencyName}. Your salary is €${(normalizedAgent.employerAgency?.monthlySalary || 3200).toLocaleString()}/month plus a ${normalizedAgent.employerAgency?.commissionSharePercent || 22}% commission share on deals you close.\n\nYour Mandate: ${normalizedAgent.employerAgency?.directorMandate}\nTarget: ${normalizedAgent.employerAgency?.performanceTarget}\n\nAssigned Clients:\n${startingClients
              .map((c) => `• ${c.name} (${c.position}, ${c.age}y, ${c.ovr} OVR — ${c.club.name})`)
              .join("\n")}`
          : `Congratulations ${normalizedAgent.name}. Your ${sitPreset.label} practice (${normalizedAgent.agencyName}) is active for ${startYear}/${String(startYear + 1).slice(-2)} focusing on ${specPreset.label}.\n\n${
              startingClients.length > 0
                ? `Opening Client Book:\n${startingClients
                    .map((c) => `• ${c.name} (${c.position}, ${c.age}y, ${c.ovr} OVR — ${c.club.name}) — ${c.clientStory}`)
                    .join("\n")}`
                : "Your client roster is currently open. Use Player Market to identify and sign your founding clients."
            }`,
      type: "NEWS",
      isRead: false,
    },
    ...(client1
      ? [
          {
            id: `inbox_client_1_${Date.now() + 1}`,
            date: startDateLabel,
            sender: client1.name,
            senderRole: `Client (${client1.position}, ${client1.club.name})`,
            subject: `Next steps at ${client1.club.name}`,
            body: `Hi ${normalizedAgent.name}! Thanks for backing me. ${client1.currentProblem} My priority is simple: ${client1.currentGoal}`,
            type: "DILEMMA" as const,
            isRead: false,
          },
        ]
      : []),
    ...(client2
      ? [
          {
            id: `inbox_client_2_${Date.now() + 2}`,
            date: startDateLabel,
            sender: client2.name,
            senderRole: `Client (${client2.position}, ${client2.club.name})`,
            subject: `Ready for movement in this window`,
            body: `Boss, ${client2.currentProblem} Let's get active on the market — ${client2.currentGoal}`,
            type: "DILEMMA" as const,
            isRead: false,
          },
        ]
      : []),
    {
      id: `inbox_scout_init_${Date.now() + 3}`,
      date: startDateLabel,
      sender: "Player Market Database",
      senderRole: "Global Registry",
      subject: `Player Market Live: ${filteredRealScoutPool.length + proceduralScoutPool.length} Players Tracked`,
      body: `The Player Market contains ${filteredRealScoutPool.length} real Football Legacy professionals across top and lower divisions plus ${proceduralScoutPool.length} emerging talents. Filter by contract status (unrepresented, expiring, free agents) to target realistic representation signings.`,
      type: "SCOUT_REPORT",
      isRead: false,
    },
  ];

  const initialDilemmas = startingClients.length > 0 ? generateDilemmasForClients(startingClients, startYear) : [];
  const clubProfiles = generateInitialClubProfiles(startYear, worldSettings.worldSize);
  const calendarEvents = generateInitialCalendarEvents(startingClients, startYear);
  const worldSchedule = hydrateOrBuildAgentWorldSchedule(startYear, startMonth, 1);
  const upcomingMatches = generateInitialMatches(startingClients, startYear, clubProfiles, startMonth, 1, worldSchedule);
  const baseOffers = startingClients.length > 0 ? generateClubOffersForClients(startingClients, clubProfiles, startYear) : [];
  const transferOffers =
    worldSettings.transferActivity === "LOW"
      ? baseOffers.slice(0, Math.max(1, Math.ceil(baseOffers.length * 0.6)))
      : baseOffers;
  const transferRumors = startingClients.length > 0 ? generateTransferRumors(startingClients, clubProfiles, startYear) : [];

  const freeAgents: FreeAgentClientRecord[] =
    startYear === 2026 && worldSettings.playerGeneration !== "FULLY_GENERATED"
      ? getSeptember2026FreeAgents()
      : [0, 1, 2, 3].map((idx) => {
          const fp = generateProceduralPlayer(startYear, { forcedAge: getRandomInt(22, 32) });
          return {
            id: `fa_init_${startYear}_${idx}`,
            playerName: fp.name,
            age: fp.age,
            position: fp.position,
            ovr: fp.ovr,
            potential: fp.potential,
            daysWithoutClub: getRandomInt(12, 65),
            fitnessLevel: getRandomInt(78, 92),
            demandedWage: Math.max(5, Math.round(fp.ovr * 0.4 * financeMult)),
            lastClub: fp.club.name,
            trialOffersCount: getRandomInt(1, 3),
            marketReputation: fp.ovr,
          };
        });

  const initialNews = startYear === 2026
    ? [
        `SEPTEMBER 2026 KICKOFF: 2026/27 CAMPAIGN BEGINS ACROSS TOP & LOWER DIVISIONS!`,
        `${normalizedAgent.name} enters the market as ${sitPreset.label} (${specPreset.label}).`,
        `${clubProfiles.length} active world clubs finalize squads ahead of the January 2027 window.`,
      ]
    : [
        `SUMMER TRANSFER WINDOW OPEN FOR THE ${startYear}/${String(startYear + 1).slice(-2)} SEASON!`,
        `${normalizedAgent.name} enters the market as ${sitPreset.label} (${specPreset.label}).`,
        `${clubProfiles.length} active era clubs loaded across domestic leagues and continental competitions.`,
      ];

  const initialStaffCandidates = generateInitialStaffCandidates(startYear);
  const startingStaffCount = !hasExplicitCreation
    ? 2
    : startingSituation === "AGENCY_DIRECTOR"
    ? 4
    : startingSituation === "ESTABLISHED_AGENT"
    ? 2
    : startingSituation === "AGENCY_FOUNDER"
    ? experienceLevel === "ESTABLISHED_AGENT" || experienceLevel === "ELITE_AGENT"
      ? 1
      : 0
    : 0;
  const startingStaff: AgencyStaffMember[] = initialStaffCandidates.slice(0, startingStaffCount).map((st, idx) => ({
    ...st,
    delegatedTask: idx === 0 ? "FIND_CLIENTS" : idx === 1 ? "MONITOR_TRANSFERS" : "IDLE",
  }));
  const startingStaffIds = new Set(startingStaff.map((s) => s.id));
  const remainingStaffCandidates = initialStaffCandidates.filter((s) => !startingStaffIds.has(s.id));

  const regionalOffices = generateInitialRegionalOffices(startYear).map((off, idx) => ({
    ...off,
    isOpen: agencyUnlocked ? idx === 0 || (startingSituation === "AGENCY_DIRECTOR" && idx === 1) : false,
  }));
  const allContacts = generateInitialNetworkContacts();
  const networkContacts = allContacts.slice(0, Math.min(allContacts.length, Math.max(2, expPreset.startingContacts)));
  const achievements = generateInitialAgencyAchievements();
  const agencyRecords = generateInitialAgencyRecords();
  const initialFinancials = calculateAgencyFinancials(normalizedAgent, startingClients, startingStaff, regionalOffices);
  const repBreakdown = calculateReputationBreakdown(normalizedAgent, startingClients);
  const specList = calculateEmergentSpecializations(startingClients, normalizedAgent.careerStats, regionalOffices);

  const wonderkidAcademies = generateInitialWonderkidAcademies();
  const rawWonderkids = generateRawWonderkids(startYear, wonderkidAcademies);
  const pressContacts = generateInitialPressContacts();
  const transferDominoes = startingClients.length > 0 ? generateTransferDominoes(startingClients, clubProfiles, startYear) : [];
  const swapDeals = startingClients.length > 0 ? generateMultiClubSwapDeals(startingClients, clubProfiles, startYear) : [];
  const clientCrises = startingClients.length > 0 ? generateClientCrises(startingClients, startYear) : [];

  const enrichedAgent: AgentProfileState = {
    ...normalizedAgent,
    reputationBreakdown: repBreakdown,
    specializations: specList.map((s) => s.type),
    activeStaffCount: startingStaff.length,
    activeOfficesCount: regionalOffices.filter((o) => o.isOpen).length,
    agencyValuation: agencyUnlocked ? initialFinancials.agencyValuation : 0,
    totalFormerClientsCount: 0,
  };

  const startingScouts = agencyUnlocked ? [INITIAL_SCOUT_CANDIDATES[0]] : [];
  const initialLedger: AgentFinancialLedgerEntry[] = [
    {
      id: makeUniqueId("ledger_init"),
      date: startDateLabel,
      category: "AGENCY_SETUP",
      label: agencyUnlocked
        ? `Opening Agency Capital (${normalizedAgent.agencyName})`
        : `Opening Personal Capital (${sitPreset.label})`,
      amount: normalizedAgent.funds,
    },
  ];

  return {
    id: makeUniqueId("agent_save"),
    slotName: `${normalizedAgent.name} - ${normalizedAgent.agencyName}`,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    startYear,
    currentYear: startYear,
    currentDay: 1,
    currentMonth: startMonth,
    dateString: startDateLabel,
    actionPoints: 3,
    maxActionPoints: 3,
    transferWindowPhase: startYear === 2026 ? "DEADLINE_DAY" : "OPENING",
    transferWindowDaysRemaining: startYear === 2026 ? 1 : 61,
    worldSettings,
    inboxMessages: [
      {
        id: makeUniqueId("msg_welcome"),
        date: startDateLabel,
        sender:
          startingSituation === "SMALL_AGENCY_EMPLOYEE"
            ? normalizedAgent.employerAgency?.directorName || "Agency Director"
            : "FIFA Licensing Board",
        category: "OTHER",
        subject:
          startingSituation === "SMALL_AGENCY_EMPLOYEE"
            ? `Onboarding Brief — ${normalizedAgent.agencyName}`
            : `Licence Active — ${sitPreset.label}`,
        body: initialInbox[0].body,
        priority: "IMPORTANT",
        isRead: false,
      },
    ],
    activeNegotiations: [],
    worldTransferFeed: [],
    agent: enrichedAgent,
    clients: startingClients,
    scouts: startingScouts,
    scoutedProspects: [...filteredRealScoutPool, ...proceduralScoutPool],
    wonderkidAcademies,
    rawWonderkids,
    pressContacts,
    mediaLeaks: [],
    transferDominoes,
    swapDeals,
    clientCrises,
    rivalAgents: RIVAL_AGENTS_SEED,
    inbox: initialInbox,
    pendingDilemmas: initialDilemmas,
    clubProfiles,
    calendarEvents,
    upcomingMatches,
    worldSchedule,
    leagueStandings: worldSchedule.standings,
    sharedUniverseId: DEFAULT_SHARED_UNIVERSE_ID,
    transferOffers,
    transferRumors,
    freeAgents,
    transferWindowStatus: "OPEN_SUMMER",
    deadlineDayHoursRemaining: 12,
    historicalTransfers: [],
    newsTicker: initialNews,
    staff: startingStaff,
    staffCandidates: remainingStaffCandidates,
    regionalOffices,
    formerClients: [],
    networkContacts,
    poachingAlerts: [],
    achievements,
    agencyRecords,
    financials: initialFinancials,
    successionPlan: null,
    pendingApproaches: [],
    financialLedger: initialLedger,
    firstDayGuideDismissed: false,
    daysAdvanced: 0,
    agencyHistory: [
      {
        year: startYear,
        funds: normalizedAgent.funds,
        commissionsEarned: 0,
        clientsCount: startingClients.length,
        totalWagesNegotiated: 0,
        transferSpendNegotiated: 0,
        trophiesWon: 0,
        ballonDorsWon: 0,
        notableEvents: [`Started as ${sitPreset.label} (${normalizedAgent.agencyName}) with ${startingClients.length} client${startingClients.length === 1 ? "" : "s"}.`],
      },
    ],
    activeNegotiation: null,
    seasonReviewData: null,
    isGameOver: false,
  };
}

// Generate contextual career dilemmas for represented clients
export function generateDilemmasForClients(
  clients: AgentClient[],
  year: number
): AgentDilemma[] {
  const dilemmas: AgentDilemma[] = [];

  clients.forEach((client) => {
    // 1. Contract Expiry dilemma
    if (client.contract.yearsLeft <= 1) {
      dilemmas.push({
        id: `dilemma_contract_${client.id}_${year}`,
        clientId: client.id,
        clientName: client.name,
        clientPosition: client.position,
        clientClub: client.club.name,
        category: "CONTRACT",
        title: `${client.name}'s Contract Expiry Looming`,
        prompt: `Boss, my contract with ${client.club.name} expires in 12 months. Should we push for a lucrative long-term extension with a release clause, run down my deal for a massive free-transfer sign-on fee, or demand a transfer this summer?`,
        contextNarrative: `${client.name} has entered the final year of his deal. The board is nervous about losing him for free.`,
        year,
        options: [
          {
            label: "Open Aggressive Renewal Talks",
            description: "Demand a 40% wage increase, low release clause, and starter guarantees.",
            trustImpact: 10,
            happinessImpact: 10,
            outcomeText: `You initiated firm renewal talks with ${client.club.name}. The board recognized his importance and offered improved terms.`,
          },
          {
            label: "Run Down Contract (Bosman Move)",
            description: "Refuse to renew. Leave on a free next summer to secure a world-record signing bonus.",
            trustImpact: 5,
            happinessImpact: -5,
            clubRelationImpact: -25,
            outcomeText: `You advised ${client.name} to hold out. Fans and the board are frustrated, but top clubs are preparing massive signing-bonus packages.`,
          },
          {
            label: "Demand Immediate Summer Transfer",
            description: "Request an immediate move while your market value is peak.",
            trustImpact: 0,
            happinessImpact: 5,
            transferTriggered: true,
            outcomeText: `You formally informed the sporting director that ${client.name} wants a new challenge. Transfer inquiries are flooding in.`,
          },
        ],
      });
    }

    // 2. Training Focus / Position dilemma
    if (client.age <= 22 && Math.random() > 0.4) {
      dilemmas.push({
        id: `dilemma_training_${client.id}_${year}`,
        clientId: client.id,
        clientName: client.name,
        clientPosition: client.position,
        clientClub: client.club.name,
        category: "TRAINING",
        title: `Development Crossroads for ${client.name}`,
        prompt: `The coaching staff wants to specialize my regimen. Should I focus purely on physical explosive power, sharpen my technical and tactical vision, or prioritize first-team match sharpness?`,
        contextNarrative: `At age ${client.age}, early developmental decisions will define his long-term athletic ceiling.`,
        year,
        options: [
          {
            label: "Explosive Physical Regimen",
            description: "+3 Pace, +2 Strength, but slightly higher fatigue.",
            trustImpact: 8,
            happinessImpact: 5,
            attributeImpact: { pace: 3, acceleration: 2, strength: 2 },
            outcomeText: `${client.name} gained noticeable speed and physical power in pre-season tests.`,
          },
          {
            label: "Technical Mastery & Vision",
            description: "+3 Passing, +2 Dribbling, +2 Composure.",
            trustImpact: 12,
            happinessImpact: 8,
            attributeImpact: { passing: 3, dribbling: 2, composure: 2, vision: 2 },
            outcomeText: `${client.name} elevated his ball mastery and playmaking intelligence.`,
          },
          {
            label: "First-Team Adaptability",
            description: "+1 OVR across all departments and improved tactical discipline.",
            trustImpact: 10,
            happinessImpact: 10,
            attributeImpact: { positioning: 3, reactions: 2 },
            outcomeText: `${client.name} cemented his role in the manager's tactical system.`,
          },
        ],
      });
    }

    
    // 4. Transfer / Loan Opportunities (NEW)
    if (client.age <= 21 && client.ovr < 75 && Math.random() > 0.4 && client.club.reputation >= 70) {
      dilemmas.push({
        id: `dilemma_loan_${client.id}_${year}`,
        clientId: client.id,
        clientName: client.name,
        clientPosition: client.position,
        clientClub: client.club.name,
        category: "TRANSFER",
        title: `Loan Opportunity for ${client.name}`,
        prompt: `Boss, I'm not getting enough minutes at ${client.club.name}. A mid-table club in a lower division wants me on loan. Should I accept for guaranteed playing time, fight for my spot here, or demand a permanent transfer?`,
        contextNarrative: `Youngster ${client.name} is struggling for game time. Loans can accelerate growth but risk injury or poor form.`,
        year,
        options: [
          {
            label: "Accept Loan for Development",
            description: "Guaranteed minutes. High chance of rapid OVR growth (+3 to +5 OVR).",
            trustImpact: 15,
            happinessImpact: 10,
            attributeImpact: { overall: 4, pace: 2, passing: 2, stamina: 3 },
            outcomeText: `${client.name} had a stellar loan spell, gaining valuable first-team experience and returning a much better player.`,
          },
          {
            label: "Stay and Fight for Minutes",
            description: "Stay at parent club. Mentality improves, but growth might be slower.",
            trustImpact: -5,
            happinessImpact: -10,
            attributeImpact: { composure: 4, reactions: 3, overall: 1 },
            outcomeText: `${client.name} stayed. He didn't play much, but his tactical discipline and mental resilience improved.`,
          },
          {
            label: "Demand Permanent Transfer",
            description: "Force a move away. Market value might drop, but secures a fresh start.",
            trustImpact: 5,
            happinessImpact: 15,
            transferTriggered: true,
            marketValueImpactPercent: -15,
            outcomeText: `${client.name} pushed for a transfer. It strained relations with ${client.club.name}, but he is ready for a new chapter.`,
          },
        ],
      });
    }

    if (client.ovr >= 82 && client.club.reputation < 85 && Math.random() > 0.5) {
      dilemmas.push({
        id: `dilemma_big_move_${client.id}_${year}`,
        clientId: client.id,
        clientName: client.name,
        clientPosition: client.position,
        clientClub: client.club.name,
        category: "TRANSFER",
        title: `Elite Club Interest in ${client.name}`,
        prompt: `An absolute European giant is preparing a massive bid for me, but ${client.club.name} doesn't want to sell. How do we play this?`,
        contextNarrative: `${client.name} has outgrown his current club. Elite teams are circling.`,
        year,
        options: [
          {
            label: "Force the Move (Hand in Request)",
            description: "Guarantee the transfer. Earns huge agency commission but burns bridges with the club.",
            trustImpact: 10,
            happinessImpact: 20,
            transferTriggered: true,
            agentFeeEarned: 250,
            clubRelationImpact: -50,
            outcomeText: `You ruthlessly forced the transfer through. You pocketed a massive commission, but ${client.club.name} will never do business with you again.`,
          },
          {
            label: "Negotiate Respectfully",
            description: "Try to agree a fee amicably. 50/50 chance of transfer, preserves reputation.",
            trustImpact: 15,
            happinessImpact: 5,
            agentFeeEarned: 120,
            clubRelationImpact: 10,
            outcomeText: `You brokered a gentleman's agreement. The transfer was smooth, and your professional reputation skyrocketed.`,
          },
          {
            label: "Reject Interest & Sign New Mega-Deal Here",
            description: "Use the interest as leverage for a massive wage bump at the current club.",
            trustImpact: 20,
            happinessImpact: 15,
            clubRelationImpact: 20,
            attributeImpact: { overall: 1 },
            outcomeText: `You used the elite interest to extort a historic contract from ${client.club.name}. ${client.name} is now their highest earner.`,
          },
        ],
      });
    }

    
    // 5. Media Crisis (NEW)
    if (client.ovr >= 78 && ["Maverick", "Temperamental", "Showboat"].includes(client.personality) && Math.random() > 0.6) {
      dilemmas.push({
        id: `dilemma_media_${client.id}_${year}`,
        clientId: client.id,
        clientName: client.name,
        clientPosition: client.position,
        clientClub: client.club.name,
        category: "MEDIA",
        title: `Public Fallout for ${client.name}`,
        prompt: `Boss, my quotes from the recent interview were taken out of context. The manager is furious and the fans are turning on me. Do we apologize, double down, or stay silent and let it blow over?`,
        contextNarrative: `${client.name} has sparked a massive media controversy that is threatening his position at ${client.club.name}.`,
        year,
        options: [
          {
            label: "Issue a Public Apology",
            description: "Appease the club. Regains club trust, but player feels unsupported.",
            trustImpact: -15,
            happinessImpact: -10,
            clubRelationImpact: 20,
            outcomeText: `You forced ${client.name} to apologize. The club was satisfied, but your client felt you didn't back him up.`,
          },
          {
            label: "Double Down (Attack the Club/Manager)",
            description: "Support your client aggressively. Burns club bridges but maximizes player loyalty.",
            trustImpact: 25,
            happinessImpact: 15,
            clubRelationImpact: -40,
            outcomeText: `You launched a PR war against the manager. ${client.name} loves your loyalty, but he might never play for ${client.club.name} again.`,
          },
          {
            label: "Stay Silent (No Comment)",
            description: "Let the storm pass. Unpredictable impact on market value and form.",
            trustImpact: 0,
            happinessImpact: -5,
            marketValueImpactPercent: -10,
            outcomeText: `You issued a "no comment". The media dragged the story out, causing a temporary dip in ${client.name}'s form and market value.`,
          },
        ],
      });
    }

    // 6. Veteran Crossroads (NEW)
    if (client.age >= 34 && client.contract.yearsLeft <= 1 && Math.random() > 0.3) {
      dilemmas.push({
        id: `dilemma_veteran_${client.id}_${year}`,
        clientId: client.id,
        clientName: client.name,
        clientPosition: client.position,
        clientClub: client.club.name,
        category: "PERSONAL",
        title: `Veteran Crossroads for ${client.name}`,
        prompt: `I can feel my legs slowing down. Should I accept a bench role at a top club, chase a massive payday overseas, or hang up the boots while I'm still respected?`,
        contextNarrative: `At ${client.age}, ${client.name} is approaching the twilight of his career and needs guidance on his final chapter.`,
        year,
        options: [
          {
            label: "Accept Reduced Role (Stay in Europe)",
            description: "Sign a 1-year extension as a rotation player. Lower wages, high prestige.",
            trustImpact: 10,
            happinessImpact: 15,
            outcomeText: `${client.name} accepted a mentorship role. He remains a respected figure in the dressing room.`,
          },
          {
            label: "Chase the Money (Overseas Transfer)",
            description: "Move to a lucrative overseas league for a final massive payday.",
            trustImpact: 15,
            happinessImpact: 10,
            transferTriggered: true,
            agentFeeEarned: 150,
            outcomeText: `You secured a multi-million euro overseas contract. It's a massive financial victory for both of you.`,
          },
          {
            label: "Retire with Grace",
            description: "Retire at the end of the season as a legend.",
            trustImpact: 20,
            happinessImpact: 20,
            outcomeText: `${client.name} announced his retirement. The football world celebrated his fantastic career.`,
          },
        ],
      });
    }
    
    // 7. Major Injury Crisis (NEW)
    if (client.ovr > 70 && Math.random() > 0.85) {
      dilemmas.push({
        id: `dilemma_injury_${client.id}_${year}`,
        clientId: client.id,
        clientName: client.name,
        clientPosition: client.position,
        clientClub: client.club.name,
        category: "PERSONAL",
        title: `Major Injury Crisis: ${client.name}`,
        prompt: `I've torn my ACL. The club wants me to rush back for the cup final, but my personal physio says I need 9 months of rest or I risk permanent damage. What should I do?`,
        contextNarrative: `A devastating injury has jeopardized ${client.name}'s season and potentially his career trajectory.`,
        year,
        options: [
          {
            label: "Rush Back for the Club (High Risk)",
            description: "Please the club. Huge club relationship boost, but permanent OVR loss.",
            trustImpact: -10,
            happinessImpact: 5,
            clubRelationImpact: 30,
            attributeImpact: { overall: -3, pace: -5, stamina: -4 },
            outcomeText: `He rushed back and helped the team, but clearly lost a yard of pace permanently.`,
          },
          {
            label: "Prioritize Long-Term Health (Rest)",
            description: "Ignore club pressure. Protects long-term OVR, but damages club relationship.",
            trustImpact: 20,
            happinessImpact: -10,
            clubRelationImpact: -20,
            attributeImpact: { overall: -1 },
            outcomeText: `You protected his career. The club was furious, but he returned fully healed for the next season.`,
          },
        ],
      });
    }

    // 3. Mega-Sponsor / Brand Endorsement dilemma
    if (client.ovr >= 80 && client.endorsements.length === 0 && Math.random() > 0.5) {
      dilemmas.push({
        id: `dilemma_brand_${client.id}_${year}`,
        clientId: client.id,
        clientName: client.name,
        clientPosition: client.position,
        clientClub: client.club.name,
        category: "PERSONAL",
        title: `Global Boot Deal Bidding War for ${client.name}`,
        prompt: `Nike and Adidas have submitted competing exclusive 4-year endorsement offers for ${client.name}. Which strategy should we execute?`,
        contextNarrative: `With rising global stardom, commercial brands want ${client.name} as a flagship athlete.`,
        year,
        options: [
          {
            label: "Sign Exclusive Mega Deal with Nike",
            description: "€1.2M/yr boot deal with billboard campaigns and 15% agency cut.",
            agentFeeEarned: 180, // in thousands
            trustImpact: 15,
            happinessImpact: 15,
            outcomeText: `You finalized a marquee €1.2M/yr Nike sponsorship. ${client.name} is delighted and your agency received a handsome commission.`,
          },
          {
            label: "Sign Performance-Escalating Adidas Contract",
            description: "€850k/yr base + €500k bonus for Champions League / Golden Boot achievements.",
            agentFeeEarned: 130,
            trustImpact: 12,
            happinessImpact: 12,
            outcomeText: `You secured an incentive-heavy Adidas deal, maximizing long-term upside.`,
          },
          {
            label: "Retain 100% Image Rights & Wait for Next Season",
            description: "Bet on further on-pitch breakout to demand €2.5M+ next summer.",
            trustImpact: -5,
            happinessImpact: 0,
            outcomeText: `You paused brand talks. High risk, but could yield historic commercial numbers next year.`,
          },
        ],
      });
    }
  });

  return dilemmas;
}

// Bridge helper to convert AgentClient to CustomPlayer for shared simulation engine
export function bridgeClientToCustomPlayer(client: AgentClient, currentYear: number): CustomPlayer {
  const seasons = client.seasons || [];
  const totGoals = seasons.reduce((acc, s) => acc + (s.goals || 0), 0);
  const totAssists = seasons.reduce((acc, s) => acc + (s.assists || 0), 0);
  const totApps = seasons.reduce((acc, s) => acc + (s.matches || s.appearances || 0), 0);
  const totCleanSheets = seasons.reduce((acc, s) => acc + (s.cleanSheets || 0), 0);
  const totTrophies = client.trophyCabinet?.length || 0;
  const totAwards = client.awardsWon?.length || 0;

  return {
    name: client.name,
    nation: client.nationality,
    position: client.position,
    age: client.age,
    ovr: client.ovr,
    club: client.club?.name || "Free Agent",
    attributes: client.attributes as Record<AttributeName, number>,
    hiddenAttributes: {
      leadership: client.ovr >= 85 ? 85 : 70,
      consistency: 78,
      composure: client.attributes?.composure || 75,
      injuryRisk: 25,
      bigMatchPerformance: client.ovr >= 82 ? 82 : 72,
      clutchFactor: 75,
      professionalism: 80,
      adaptability: 75,
      controversyRisk: client.personality === "Maverick" ? 60 : 20,
    },
    careerSeasons: seasons,
    careerStats: {
      appearances: totApps,
      goals: totGoals,
      assists: totAssists,
      cleanSheets: totCleanSheets,
      averageRating: seasons.length > 0
        ? Number((seasons.reduce((acc, s) => acc + (s.averageRating || 7.0), 0) / seasons.length).toFixed(2))
        : 7.0,
      trophies: totTrophies,
      individualAwards: totAwards,
      hatTricks: Math.floor(totGoals / 15),
      motmCount: Math.floor(totApps / 4),
    },
    recordsBook: client.recordsBook || initializeRecordsBook(),
    recordsBroken: client.recordsBroken || [],
    goatScore: client.goatScore || (totGoals * 3 + totAssists * 2 + totTrophies * 50 + totAwards * 100 + client.ovr * 10),
    archetype: client.archetype || client.playingStyle || "Balanced Player",
    draftHistory: {} as any,
    chemistryBonuses: [],
    chemistryScore: 0,
  } as unknown as CustomPlayer;
}

export function evalArchetypeEvolution(
  client: AgentClient,
  newAge: number,
  atts: PlayerAttributes
): { newArchetype: string; evolved: boolean; reason: string } {
  const currentArch = client.archetype || client.playingStyle || "Balanced Prospect";
  let targetArch = currentArch;
  let reason = "";

  const pos = (client.position || "ST").toUpperCase();
  if (["ST", "CF", "LS", "RS"].includes(pos)) {
    if (newAge <= 23 && atts.pace >= 80) {
      targetArch = "Explosive Speed Striker";
      reason = "Explosive burst pace and youthful sharpness";
    } else if (newAge >= 24 && newAge <= 31 && atts.finishing >= 80 && atts.passing >= 70) {
      targetArch = "Complete Forward";
      reason = "Maturation into a versatile, all-round attacking focal point";
    } else if (newAge >= 32) {
      targetArch = atts.heading >= 75 ? "Target Man Specialist" : "Clinical Box Poacher";
      reason = "Transition into an experienced penalty-box predator";
    }
  } else if (["LW", "RW", "LM", "RM"].includes(pos)) {
    if (newAge <= 24 && atts.pace >= 84) {
      targetArch = "Explosive Wing Wizard";
      reason = "Raw acceleration and high-velocity 1v1 dribbling";
    } else if (newAge >= 25 && newAge <= 31 && atts.finishing >= 76) {
      targetArch = "Inside Forward";
      reason = "Cutting inside to score and threat from half-spaces";
    } else if (newAge >= 32 || (atts.passing >= 80 && atts.vision >= 80)) {
      targetArch = "Creative Wide Playmaker";
      reason = "Using elite vision and passing range to orchestrate attacks";
    }
  } else if (["CAM", "CM", "CDM"].includes(pos)) {
    if (newAge <= 24 && atts.pace >= 76 && atts.stamina >= 80) {
      targetArch = "Box-to-Box Engine";
      reason = "Relentless stamina covering end-to-end pitch territory";
    } else if (atts.passing >= 82 && atts.vision >= 82) {
      targetArch = "Master Orchestrator";
      reason = "World-class playmaking vision and tempo control";
    } else if (newAge >= 32) {
      targetArch = "Deep-Lying Maestro";
      reason = "Reading play from deep midfield with veteran intelligence";
    }
  } else if (["CB", "RB", "LB", "LWB", "RWB"].includes(pos)) {
    if (newAge <= 25 && atts.pace >= 80) {
      targetArch = "Athletic Modern Defender";
      reason = "Dynamic recovery pace and high defensive mobility";
    } else if (newAge >= 30) {
      targetArch = "Tactical Command Leader";
      reason = "Mastering defensive awareness and leadership under pressure";
    }
  }

  const evolved = targetArch !== currentArch;
  return { newArchetype: targetArch, evolved, reason };
}

export function updateAgentImpactAndTimeline(
  client: AgentClient,
  currentYear: number,
  seasonResult: SeasonResult,
  wonTrophies: string[],
  wonAwards: string[]
): { impact: AgentImpactTracking; timeline: ClientTimelineEvent[] } {
  const currentTimeline: ClientTimelineEvent[] = client.timelineEvents ? [...client.timelineEvents] : [];
  
  if (currentTimeline.length === 0) {
    currentTimeline.push({
      id: `timeline_signed_${client.id}`,
      year: client.signedWithAgentYear || (currentYear - 1),
      age: Math.max(16, client.age - (currentYear - (client.signedWithAgentYear || (currentYear - 1)))),
      title: "Signed Representation Contract",
      description: `Signed exclusive agency representation agreement. Selected development plan: ${client.developmentPlan || "BALANCED"}.`,
      category: "AGENT_SIGNED",
      club: client.club.name,
      icon: "✍️",
    });
  }

  currentTimeline.push({
    id: `timeline_season_${client.id}_${currentYear}`,
    year: currentYear,
    age: client.age,
    title: `${currentYear}/${String(currentYear + 1).slice(-2)} Season Completed`,
    description: `${client.club.name}: ${seasonResult.matches} Apps, ${seasonResult.goals} Goals, ${seasonResult.assists} Assists, Avg Rating ${seasonResult.averageRating}.`,
    category: "DEBUT",
    club: client.club.name,
    icon: "⚽",
  });

  wonTrophies.forEach((t) => {
    currentTimeline.push({
      id: `timeline_trophy_${client.id}_${currentYear}_${t.replace(/\s+/g, "_")}`,
      year: currentYear,
      age: client.age,
      title: `Silverware Champion: ${t}`,
      description: `Lifted ${t} with ${client.club.name}.`,
      category: "TROPHY",
      club: client.club.name,
      icon: "🏆",
    });
  });

  wonAwards.forEach((a) => {
    currentTimeline.push({
      id: `timeline_award_${client.id}_${currentYear}_${a.replace(/\s+/g, "_")}`,
      year: currentYear,
      age: client.age,
      title: `Individual Honor: ${a}`,
      description: `Crowned ${a} following a world-class season.`,
      category: "AWARD",
      club: client.club.name,
      icon: "🥇",
    });
  });

  const seasonsUnderAgent = Array.isArray(client.seasons) ? [...client.seasons, seasonResult] : [seasonResult];
  const appsUnderAgent = seasonsUnderAgent.reduce((a, s) => a + (s.matches || s.appearances || 0), 0);
  const goalsUnderAgent = seasonsUnderAgent.reduce((a, s) => a + (s.goals || 0), 0);
  const assistsUnderAgent = seasonsUnderAgent.reduce((a, s) => a + (s.assists || 0), 0);
  const trophiesUnderAgent = (client.trophyCabinet || []).length + wonTrophies.length;
  const awardsUnderAgent = (client.awardsWon || []).length + wonAwards.length;
  const totalFees = (client.transferHistory || []).reduce((a, t) => a + (t.fee || 0), 0);

  const initialWage = (client.agentImpact?.beforeAgent?.startWage) || client.salary || 10;
  const wageGrowthPercent = initialWage > 0 ? Math.round(((client.salary - initialWage) / initialWage) * 100) : 0;

  const impact: AgentImpactTracking = {
    beforeAgent: client.agentImpact?.beforeAgent || {
      appearances: 0,
      goals: 0,
      assists: 0,
      trophies: 0,
      awards: 0,
      startWage: client.salary,
      startMarketVal: client.marketValue,
      summary: `Academy prospect prior to signing representation in ${client.signedWithAgentYear || currentYear}.`,
    },
    duringAgent: {
      appearances: appsUnderAgent,
      goals: goalsUnderAgent,
      assists: assistsUnderAgent,
      trophies: trophiesUnderAgent,
      awards: awardsUnderAgent,
      totalTransfersFee: totalFees,
      wageGrowthPercent,
      majorDecisionsHandled: seasonsUnderAgent.length * 2,
      agentCommissionEarned: Math.round(client.salary * 52 * 1000 * ((client.agentCommissionCut || 10) / 100)),
    },
    keyMilestones: client.agentImpact?.keyMilestones || [],
  };

  return { impact, timeline: currentTimeline };
}

export function getAgentPlayerComparisons(
  client: AgentClient,
  allClients: AgentClient[],
  filter?: { position?: string; era?: string; minOvr?: number }
): {
  peer: AgentClient;
  similarityScore: number;
  metricComparison: { label: string; clientVal: number | string; peerVal: number | string }[];
}[] {
  const peers = allClients.filter(
    (c) => c.id !== client.id && (!filter?.position || c.position === filter.position)
  );

  return peers
    .map((peer) => {
      let score = 100 - Math.abs(client.ovr - peer.ovr) * 5 - Math.abs(client.age - peer.age) * 3;
      if (client.position === peer.position) score += 15;
      
      const totGoalsClient = (client.seasons || []).reduce((a, s) => a + (s.goals || 0), 0);
      const totGoalsPeer = (peer.seasons || []).reduce((a, s) => a + (s.goals || 0), 0);

      return {
        peer,
        similarityScore: Math.min(99, Math.max(40, Math.round(score))),
        metricComparison: [
          { label: "OVR Rating", clientVal: client.ovr, peerVal: peer.ovr },
          { label: "Potential", clientVal: client.potential, peerVal: peer.potential },
          { label: "Career Goals", clientVal: totGoalsClient, peerVal: totGoalsPeer },
          { label: "Trophies Won", clientVal: client.trophyCabinet?.length || 0, peerVal: peer.trophyCabinet?.length || 0 },
          { label: "Market Value", clientVal: `€${client.marketValue}M`, peerVal: `€${peer.marketValue}M` },
        ],
      };
    })
    .sort((a, b) => b.similarityScore - a.similarityScore)
    .slice(0, 5);
}

export function createAwardCandidateFromClient(client: AgentClient, seasonRes: SeasonResult): AwardCandidate {
  const matches = Math.max(1, seasonRes.matches || 1);
  const goals = seasonRes.goals || 0;
  const minutesPerGoal = goals > 0 ? (matches * 90) / goals : 9999;
  const wonUcl = seasonRes.trophies?.includes("UEFA Champions League") || false;
  const wonLeague = seasonRes.trophies?.some((t) => t.includes("Champions") || t.includes("League")) || false;

  return {
    name: client.name,
    isPlayer: true,
    position: client.position,
    age: client.age,
    currentAbility: client.ovr,
    ratingValue: client.ovr,
    goals,
    assists: seasonRes.assists || 0,
    cleanSheets: seasonRes.cleanSheets || 0,
    matches,
    minutesPerGoal,
    averageRating: seasonRes.averageRating || 7.2,
    consistency: 80,
    injuryRisk: 20,
    clutchFactor: 78,
    bigMatchPerformance: 80,
    reputation: client.club?.reputation || 80,
    wonLeague,
    wonUcl,
    wonWc: false,
    clubLeague: client.club?.league || "Premier League",
    clubTier: client.club?.tier || 1,
    clTOTS: wonUcl,
    leagueTOTS: wonLeague,
    tackles: seasonRes.tackles || 0,
    interceptions: seasonRes.interceptions || 0,
    chancesCreated: seasonRes.keyPasses ? seasonRes.keyPasses * 2 : 15,
    keyPasses: seasonRes.keyPasses || 0,
    creativityRating: client.attributes?.passing || 75,
    savePercentage: seasonRes.savePercentage || 75,
  };
}

// Simulates a full season for all clients and updates the entire agency world using shared simulation engine
export async function advanceAgentSeason(
  state: AgentCareerSave
): Promise<{
  updatedState: AgentCareerSave;
  reviewData: AgentSeasonReviewData;
}> {
  const currentYear = state.currentYear;
  const nextYear = currentYear + 1;
  const retirementMessages: AgentInboxItem[] = [];

  let totalEarningsThisSeason = 0;
  let totalGoals = 0;
  let totalAssists = 0;
  let totalCleanSheets = 0;
  const trophiesWonByClients: { trophy: string; clientName: string; club: string }[] = [];
  const awardsWonByClients: { award: string; clientName: string }[] = [];
  const notableTransfers: { playerName: string; from: string; to: string; fee: number }[] = [];

  let topPerformer: AgentSeasonReviewData["topPerformingClient"] = {
    name: "None",
    ovr: 0,
    gPlusA: 0,
    avgRating: 0,
    club: "None",
  };
  let bestGPlusA = -1;

  let biggestBreakthrough: AgentSeasonReviewData["biggestBreakthrough"] = null;
  let maxGrowth = 0;

  // Track award candidates for global awards evaluation
  const clientAwardCandidates: { client: AgentClient; seasonRes: SeasonResult; playerObj: CustomPlayer }[] = [];

  // 1. SIMULATE SEASON FOR EACH CLIENT USING SHARED LAYERED ENGINE + REAL COMPETITIONS & BRACKETS
  const activeEraClubs = getEraAdjustedClubs(currentYear).filter((c) => !isReserveOrBTeam(c.name));
  const worldSettings = state.worldSettings || DEFAULT_AGENT_WORLD_SETTINGS;
  const internationalSchedule = getInternationalTournamentsForYear(currentYear);

  const updatedClients: AgentClient[] = state.clients.map((client) => {
    if (client.status !== "ACTIVE") return client;

    const oldOvr = client.ovr;
    const clientAge = client.age;

    const eraClub =
      activeEraClubs.find((c) => canonicalizeClubName(c.name).toLowerCase() === canonicalizeClubName(client.club.name).toLowerCase()) ||
      getEraAdjustedClub(client.club, currentYear);
    const leagueRaw = eraClub.league || client.club.league || "Premier League";
    const leagueSpec = getHistoricalLeagueSpec(leagueRaw, currentYear);
    const officialLeagueName = leagueSpec?.eraDisplayName || leagueRaw;
    const leagueTotalMatches = leagueSpec?.matchesPerSeason || 38;
    const leagueTeamsCount = leagueSpec?.teamCount || 20;

    // Authentic Tactical Context (Journey & Sandbox parity)
    const { context: tacticalContext, managerName } = buildClientTacticalContext(
      client,
      currentYear,
      state.clubProfiles || [],
      { competitionName: officialLeagueName }
    );

    const clientPlayerObj = bridgeClientToCustomPlayer(client, currentYear);

    // A. Domestic League simulation (calibrated to actual historical league match count)
    const roleMatchBonus =
      client.contract.squadRole === "Key Player" ? 6 : client.contract.squadRole === "Rotation" ? 1 : -5;
    const leagueMatchCount = Math.min(
      leagueTotalMatches,
      Math.max(12, Math.round(leagueTotalMatches * 0.58 + (client.ovr - 65) * 0.45 + roleMatchBonus))
    );
    const leagueOutput = simulateSeasonLayered(clientPlayerObj, tacticalContext, leagueMatchCount, 6);

    // Authentic league table position against real same-division clubs
    const divisionPeers = activeEraClubs.filter((c) => c.league.toLowerCase() === leagueRaw.toLowerCase());
    const effectiveTeams = Math.max(leagueTeamsCount, divisionPeers.length || leagueTeamsCount);
    const clientTeamScore =
      (eraClub.reputation || 72) +
      (leagueOutput.rating - 6.8) * 5.2 +
      (leagueOutput.goals * 0.16 + leagueOutput.assists * 0.12) +
      (Math.random() - 0.5) * 9.5;
    const betterClubsCount = divisionPeers.filter((peer) => {
      if (canonicalizeClubName(peer.name).toLowerCase() === canonicalizeClubName(eraClub.name).toLowerCase()) return false;
      const peerScore = (peer.reputation || 72) + (Math.random() - 0.5) * 9.5;
      return peerScore > clientTeamScore;
    }).length;
    const leagueFinish = Math.max(1, Math.min(effectiveTeams, betterClubsCount + 1));
    const wonLeague = leagueFinish === 1;

    // B. Real Domestic Cup bracket (FA Cup, Copa del Rey, DFB-Pokal, Coppa Italia, etc.)
    const cupName = getCupNameForLeague(leagueRaw, currentYear);
    const cupWinProb = Math.max(0.02, Math.min(0.28, ((eraClub.reputation || 70) - 68) / 110 + (leagueOutput.rating >= 7.4 ? 0.06 : 0)));
    const wonCupRoll = Math.random() < cupWinProb;
    const domesticCupState = generateDomesticCup(eraClub, leagueRaw, currentYear, wonCupRoll);
    const wonDomesticCup =
      Boolean(domesticCupState.winner) &&
      canonicalizeClubName(domesticCupState.winner || "").toLowerCase() === canonicalizeClubName(eraClub.name).toLowerCase();
    const cupStageLabel = domesticCupState.playerReachedStage || (wonDomesticCup ? "Winner" : "Quarter-Finals");
    const cupMatchCount =
      wonDomesticCup || cupStageLabel.includes("Final")
        ? getRandomInt(5, 6)
        : cupStageLabel.includes("Semi")
        ? getRandomInt(4, 5)
        : cupStageLabel.includes("Quarter")
        ? getRandomInt(3, 4)
        : getRandomInt(1, 3);
    const cupOutput = simulateSeasonLayered(
      clientPlayerObj,
      { ...tacticalContext, competitionName: cupName, competitionTier: Math.max(1, tacticalContext.teamTier) },
      cupMatchCount,
      6
    );

    // C. Strictly Qualified Continental Competition (UCL / UEL / UECL / Libertadores / AFC / CAF / CONCACAF)
    const isTopDiv = isTopDivisionLeague(leagueRaw);
    const contSpec = getContinentalTrophySpecForLeague(leagueRaw, currentYear);
    const qualifiedForContinental =
      isTopDiv &&
      (contSpec.topStarted || contSpec.secondaryStarted) &&
      (leagueFinish <= 6 || (eraClub.reputation || 70) >= 82 || wonDomesticCup);

    let uclState: ReturnType<typeof generateUCLSeason> | null = null;
    let contOutput: ReturnType<typeof simulateSeasonLayered> | null = null;
    let wonContinentalTrophy = false;

    if (qualifiedForContinental) {
      const contWinProb = Math.max(0.02, Math.min(0.24, ((eraClub.reputation || 78) - 77) / 85 + (leagueOutput.rating >= 7.5 ? 0.05 : 0)));
      const contWinRoll = Math.random() < contWinProb;
      uclState = generateUCLSeason(
        eraClub,
        currentYear,
        contWinRoll,
        leagueFinish,
        leagueOutput.goals + leagueOutput.assists,
        wonDomesticCup
      );
      if (uclState.isPlayerInUcl) {
        wonContinentalTrophy =
          Boolean(uclState.winner) &&
          canonicalizeClubName(uclState.winner || "").toLowerCase() === canonicalizeClubName(eraClub.name).toLowerCase();
        const contStage = uclState.playerReachedStage || "League Phase";
        const contMatches =
          wonContinentalTrophy || contStage.includes("Final")
            ? getRandomInt(12, 15)
            : contStage.includes("Semi")
            ? getRandomInt(10, 12)
            : contStage.includes("Quarter")
            ? getRandomInt(8, 10)
            : getRandomInt(6, 8);
        contOutput = simulateSeasonLayered(
          clientPlayerObj,
          { ...tacticalContext, competitionName: uclState.name, competitionTier: 1 },
          contMatches,
          6
        );
      }
    }

    // D. Real Scheduled International Tournament matching the client's confederation
    const playerConfed = getNationConfederation(client.nationality);
    const matchingTournament = internationalSchedule.find(
      (t) => t.confederation === "FIFA" || t.confederation === playerConfed
    );
    const natMatchCount =
      matchingTournament && client.ovr >= 75
        ? Math.min(matchingTournament.maxMatches, getRandomInt(3, matchingTournament.maxMatches))
        : 0;
    const natOutput =
      natMatchCount > 0 && matchingTournament
        ? simulateSeasonLayered(
            clientPlayerObj,
            { ...tacticalContext, competitionName: matchingTournament.name, competitionTier: 1 },
            natMatchCount,
            6
          )
        : null;

    // Build CompetitionStatDetail Breakdown with real competition names & authentic stages
    const ordinalFinish = (n: number) => {
      const s = ["th", "st", "nd", "rd"];
      const v = n % 100;
      return `${n}${s[(v - 20) % 10] || s[v] || s[0]}`;
    };

    const compBreakdown: CompetitionStatDetail[] = [
      {
        id: `comp_league_${currentYear}`,
        name: officialLeagueName,
        shortName: "League",
        type: "league",
        matches: leagueOutput.matches,
        starts: Math.round(leagueOutput.matches * 0.9),
        subs: leagueOutput.matches - Math.round(leagueOutput.matches * 0.9),
        goals: leagueOutput.goals,
        assists: leagueOutput.assists,
        averageRating: leagueOutput.rating,
        cleanSheets: leagueOutput.cleanSheet ? 1 : 0,
        yellowCards: getRandomInt(1, 4),
        redCards: Math.random() > 0.95 ? 1 : 0,
        xG: leagueOutput.xG,
        xA: leagueOutput.xA,
        shots: Math.round(leagueOutput.goals * 3.2),
        keyPasses: leagueOutput.keyPasses || 0,
        dribbles: leagueOutput.dribbles || 0,
        tackles: leagueOutput.tackles || 0,
        stageReached: wonLeague ? "Champions (1st)" : `${ordinalFinish(leagueFinish)} Place`,
      },
      {
        id: `comp_cup_${currentYear}`,
        name: cupName,
        shortName: "Cup",
        type: "cup",
        matches: cupOutput.matches,
        starts: Math.round(cupOutput.matches * 0.85),
        subs: cupOutput.matches - Math.round(cupOutput.matches * 0.85),
        goals: cupOutput.goals,
        assists: cupOutput.assists,
        averageRating: cupOutput.rating,
        cleanSheets: cupOutput.cleanSheet ? 1 : 0,
        yellowCards: getRandomInt(0, 2),
        redCards: 0,
        xG: cupOutput.xG,
        xA: cupOutput.xA,
        shots: Math.round(cupOutput.goals * 3.0),
        keyPasses: cupOutput.keyPasses || 0,
        dribbles: cupOutput.dribbles || 0,
        tackles: cupOutput.tackles || 0,
        stageReached: wonDomesticCup ? "Winner" : cupStageLabel,
      },
    ];

    if (contOutput && uclState && uclState.isPlayerInUcl) {
      compBreakdown.push({
        id: `comp_cont_${currentYear}`,
        name: uclState.name,
        shortName: uclState.shortName,
        type: "continental",
        matches: contOutput.matches,
        starts: Math.round(contOutput.matches * 0.9),
        subs: contOutput.matches - Math.round(contOutput.matches * 0.9),
        goals: contOutput.goals,
        assists: contOutput.assists,
        averageRating: contOutput.rating,
        cleanSheets: contOutput.cleanSheet ? 1 : 0,
        yellowCards: getRandomInt(1, 3),
        redCards: 0,
        xG: contOutput.xG,
        xA: contOutput.xA,
        shots: Math.round(contOutput.goals * 3.5),
        keyPasses: contOutput.keyPasses || 0,
        dribbles: contOutput.dribbles || 0,
        tackles: contOutput.tackles || 0,
        stageReached: wonContinentalTrophy ? "Winner" : (uclState.playerReachedStage || "Knockout Stage"),
      });
    }

    if (natOutput && matchingTournament) {
      compBreakdown.push({
        id: `comp_nat_${currentYear}`,
        name: matchingTournament.name,
        shortName: matchingTournament.shortName,
        type: "national",
        matches: natOutput.matches,
        starts: natOutput.matches,
        subs: 0,
        goals: natOutput.goals,
        assists: natOutput.assists,
        averageRating: natOutput.rating,
        cleanSheets: natOutput.cleanSheet ? 1 : 0,
        yellowCards: getRandomInt(0, 2),
        redCards: 0,
        xG: natOutput.xG,
        xA: natOutput.xA,
        shots: Math.round(natOutput.goals * 3.0),
        keyPasses: natOutput.keyPasses || 0,
        dribbles: natOutput.dribbles || 0,
        tackles: natOutput.tackles || 0,
        stageReached: natOutput.matches >= matchingTournament.maxMatches ? "Final" : "Knockout Stage",
      });
    }

    // Combine seasonal total stats across all real competitions played
    const combinedMatches = leagueOutput.matches + cupOutput.matches + (contOutput?.matches || 0) + (natOutput?.matches || 0);
    const combinedGoals = leagueOutput.goals + cupOutput.goals + (contOutput?.goals || 0) + (natOutput?.goals || 0);
    const combinedAssists = leagueOutput.assists + cupOutput.assists + (contOutput?.assists || 0) + (natOutput?.assists || 0);
    const combinedCleanSheets = (leagueOutput.cleanSheet ? 1 : 0) + (cupOutput?.cleanSheet ? 1 : 0) + (contOutput?.cleanSheet ? 1 : 0) + (natOutput?.cleanSheet ? 1 : 0);
    const weightedAvgRating = Number(
      (
        (leagueOutput.rating * leagueOutput.matches +
          cupOutput.rating * cupOutput.matches +
          (contOutput ? contOutput.rating * contOutput.matches : 0) +
          (natOutput ? natOutput.rating * natOutput.matches : 0)) /
        Math.max(1, combinedMatches)
      ).toFixed(2)
    );

    // Authentic Silverware strictly derived from real league finish, domestic cup winner & qualified continental winner
    const wonTrophies: string[] = [];
    if (wonLeague) wonTrophies.push(officialLeagueName);
    if (wonDomesticCup) wonTrophies.push(cupName);
    if (wonContinentalTrophy && uclState) wonTrophies.push(uclState.name);

    // International Tournament Call-Up & Trophy Bonus Evaluation
    if (natOutput && matchingTournament && natOutput.matches > 0) {
      const tournamentName = matchingTournament.name;
      const callupCommission = Math.round(15000 + client.ovr * 350);
      totalEarningsThisSeason += callupCommission;

      const wonIntTrophy =
        natOutput.matches >= matchingTournament.maxMatches &&
        (client.ovr >= 82 ? Math.random() < 0.35 : Math.random() < 0.16);
      if (wonIntTrophy) {
        wonTrophies.push(tournamentName);
        const trophyAgencyBonus = Math.round(55000 + client.marketValue * 800);
        totalEarningsThisSeason += trophyAgencyBonus;
        retirementMessages.push({
          id: `int_trophy_${client.id}_${currentYear}`,
          date: `July ${currentYear}`,
          sender: `${client.nationality} Football Federation`,
          senderRole: "National Team Directorate",
          subject: `International Glory: ${client.name} Wins ${tournamentName}!`,
          body: `${client.name} starred for ${client.nationality} (${natOutput.matches} apps, ${natOutput.goals}G, ${natOutput.assists}A) to lift the ${tournamentName}! Agency international bonus credited: €${((callupCommission + trophyAgencyBonus) / 1000).toFixed(0)}k.`,
          type: "AWARD",
          isRead: false,
        });
      } else if (natOutput.goals + natOutput.assists >= 3 || natOutput.rating >= 7.35) {
        retirementMessages.push({
          id: `int_callup_${client.id}_${currentYear}`,
          date: `July ${currentYear}`,
          sender: `${client.nationality} National Team`,
          senderRole: "International Call-Up Report",
          subject: `Tournament Standout: ${client.name} at ${tournamentName}`,
          body: `${client.name} represented ${client.nationality} at ${tournamentName} (${natOutput.matches} matches, ${natOutput.goals}G, ${natOutput.assists}A, ${natOutput.rating} avg rating). International appearance commission credited: €${(callupCommission / 1000).toFixed(0)}k.`,
          type: "NEWS",
          isRead: false,
        });
      }
    }

    wonTrophies.forEach((t) => {
      trophiesWonByClients.push({ trophy: t, clientName: client.name, club: eraClub.name });
    });

    // Honor worldSettings.injuryFrequency via shared injuryEngine
    const injurySkip =
      worldSettings.injuryFrequency === "LOW" ? Math.random() < 0.55 : false;
    const rawInjury = injurySkip ? null : rollRealInjury(clientPlayerObj, { fitness: worldSettings.injuryFrequency === "HIGH" ? 72 : 90, currentYear } as any);
    const realInjuryObj = rawInjury;
    const updatedInjuryHistory = realInjuryObj ? [...(client.injuryHistory || []), realInjuryObj] : (client.injuryHistory || []);

    const seasonResult: SeasonResult = {
      year: currentYear,
      age: clientAge,
      club: eraClub.name,
      league: officialLeagueName,
      leagueFinish,
      matches: combinedMatches,
      appearances: combinedMatches,
      starts: Math.round(combinedMatches * 0.9),
      goals: combinedGoals,
      assists: combinedAssists,
      cleanSheets: combinedCleanSheets,
      averageRating: weightedAvgRating,
      xG: Number((leagueOutput.xG + cupOutput.xG + (contOutput?.xG || 0) + (natOutput?.xG || 0)).toFixed(1)),
      xA: Number((leagueOutput.xA + cupOutput.xA + (contOutput?.xA || 0) + (natOutput?.xA || 0)).toFixed(1)),
      trophies: wonTrophies,
      individualAwards: [],
      ovr: client.ovr,
      dribbles: leagueOutput.dribbles || 0,
      passAccuracy: leagueOutput.passAccuracy || 82,
      keyPasses: leagueOutput.keyPasses || 0,
      tackles: leagueOutput.tackles || 0,
      interceptions: leagueOutput.interceptions || 0,
      competitionBreakdown: compBreakdown,
      injuriesOccurred: realInjuryObj ? [realInjuryObj] : [],
      events: [],
      manager: managerName,
      story: [],
    };

    clientAwardCandidates.push({
      client,
      seasonRes: seasonResult,
      playerObj: clientPlayerObj,
    });

    totalGoals += combinedGoals;
    totalAssists += combinedAssists;
    totalCleanSheets += combinedCleanSheets;

    const gPlusA = combinedGoals + combinedAssists;
    if (gPlusA > bestGPlusA) {
      bestGPlusA = gPlusA;
      topPerformer = {
        name: client.name,
        ovr: client.ovr,
        gPlusA,
        avgRating: weightedAvgRating,
        club: client.club.name,
      };
    }

    // 2. AGING, ATTRIBUTE PROGRESSION & REALISTIC DYNAMIC POTENTIAL
    const newAge = clientAge + 1;
    const newAttributes = { ...client.attributes };
    const devPlan = client.developmentPlan || "BALANCED";

    // Dynamic Potential progress from shared ovrSystem
    const potProgressObj = calculateDynamicPotentialProgress(clientPlayerObj, {
      averageRating: weightedAvgRating,
      matches: combinedMatches,
      goals: combinedGoals,
      assists: combinedAssists,
      age: clientAge,
    });
    let potProgress = potProgressObj.delta;

    // --- REALISTIC FOOTBALL DEVELOPMENT TRAJECTORY ENGINE ---
    // In real life, young prospects do NOT automatically grow or fulfill potential.
    // Factors: Performance (Rating/Output), Playing Time, Personality/Discipline, Injury History, and Unfulfilled Prospect Variance.

    let growthDelta = 0;
    let trajectoryNote = "";

    // A. PERFORMANCE FACTOR
    let perfModifier = 0;
    if (weightedAvgRating >= 7.6) perfModifier = +2;
    else if (weightedAvgRating >= 7.1) perfModifier = +1;
    else if (weightedAvgRating >= 6.6) perfModifier = 0;
    else perfModifier = -1; // Slumping form

    // B. PLAYING TIME & DEVELOPMENT LOAN FACTOR (Bounded realistic impact — no instant +2 exploit)
    const hasActiveLoan = Boolean((client as any).onDevelopmentLoan);
    let playingTimeModifier = 0;
    if (hasActiveLoan) {
      playingTimeModifier = weightedAvgRating >= 7.0 ? +1 : 0;
      if (weightedAvgRating >= 7.4 && Math.random() < 0.35) potProgress += 1;
    } else if (combinedMatches >= 32) playingTimeModifier = +1;
    else if (combinedMatches >= 20) playingTimeModifier = 0;
    else if (combinedMatches >= 12) playingTimeModifier = -1;
    else playingTimeModifier = -2; // Benchwarmer / Benched youth

    // C. PERSONALITY, DISCIPLINE & VETERAN MENTORSHIP FACTOR
    const hasMentor = Boolean((client as any).mentorName);
    let disciplineModifier = 0;
    const profLevel = client.personalityTraits?.professionalism ?? 65;
    if (hasMentor) {
      disciplineModifier = Math.random() < 0.55 ? +1 : 0;
    } else if (profLevel >= 80 || client.personality === "Professional" || client.personality === "Leader") {
      disciplineModifier = Math.random() < 0.55 ? +1 : 0;
    } else if (profLevel < 52 || client.personality === "Temperamental" || client.personality === "Maverick" || client.personality === "Showboat") {
      if (Math.random() < 0.42) disciplineModifier = -1; // Off-field distraction or unfocused training
    }

    // D. INJURY PENALTY (Extra severe for hidden INJURY_PRONE archetype)
    let injuryModifier = 0;
    const devArchetype = client.hiddenDevArchetype || "STEADY";
    const missedInjuryDays = (realInjuryObj?.daysOut || 0) + (client.injuryHistory || []).reduce((sum, inj) => sum + (inj.seasonYear === currentYear ? inj.daysOut : 0), 0);
    if (missedInjuryDays > 55 || (devArchetype === "INJURY_PRONE" && missedInjuryDays > 25)) {
      injuryModifier = -2;
      potProgress -= getRandomInt(2, 4); // Severe injury permanently dents ceiling
    } else if (missedInjuryDays > 28) {
      injuryModifier = -1;
      if (devArchetype === "INJURY_PRONE") potProgress -= 1;
    }

    // Calculate updated potential ceiling
    let newPotential = Math.min(99, Math.max(client.ovr, client.potential + potProgress));

    // E. GENUINE BUSTS, EARLY PLATEAUS & LATE BLOOMERS (AUTHENTIC FOOTBALL VARIANCE)
    let isEarlyPlateau = false;
    let isGenuineBust = false;
    if (newAge <= 23 && client.potential > client.ovr + 3) {
      const isLowMinutesOrRating = combinedMatches < 18 || weightedAvgRating < 6.8;
      let plateauChance = isLowMinutesOrRating ? 0.58 : 0.22;
      if (devArchetype === "EARLY_PEAKER") plateauChance += 0.28;
      if (devArchetype === "VOLATILE_HYPE") plateauChance += 0.34;
      if (devArchetype === "INJURY_PRONE" && missedInjuryDays > 20) plateauChance += 0.25;

      if (Math.random() < Math.min(0.85, plateauChance)) {
        isEarlyPlateau = true;
        const isSevereBustRoll =
          (devArchetype === "VOLATILE_HYPE" || devArchetype === "EARLY_PEAKER") && Math.random() < 0.45;
        const potDrop = isSevereBustRoll ? getRandomInt(6, 11) : getRandomInt(2, 5);
        if (isSevereBustRoll) isGenuineBust = true;
        newPotential = Math.max(client.ovr, newPotential - potDrop);
      }
    } else if (devArchetype === "LATE_BLOOMER" && newAge >= 22 && newAge <= 25 && weightedAvgRating >= 7.25 && Math.random() < 0.35) {
      // Late bloomer ceiling bump
      newPotential = Math.min(91, newPotential + getRandomInt(2, 4));
    }

    // DETERMINING SLOWER, REALISTIC AGE-CURVE GROWTH DELTA & NARRATIVE
    if (newAge <= 21) {
      // YOUTH DEVELOPMENT PHASE (Ages 16-21): Average +1/+2, +3 rare breakthrough, real risk of 0/-1 busts
      const potGap = Math.max(0, newPotential - client.ovr);

      if (isGenuineBust) {
        growthDelta = -1;
        trajectoryNote = "Unfulfilled Hype Bust — Failed to Adapt to Senior Level";
      } else if (isEarlyPlateau) {
        growthDelta = weightedAvgRating < 6.6 || combinedMatches < 12 ? -1 : 0;
        trajectoryNote = combinedMatches < 12
          ? "Benched & Stagnated — Lost Crucial Development Year"
          : "Early Career Plateau — Potential Ceiling Revised Downward";
      } else if (potGap <= 0) {
        growthDelta = perfModifier >= 2 ? 1 : 0;
        trajectoryNote = "Met Development Ceiling";
      } else {
        const baseRoll = Math.random() < 0.62 ? 1 : 0;
        const rawDelta = baseRoll + perfModifier + playingTimeModifier + disciplineModifier + injuryModifier;
        // Realistic hardcore cap: +3 requires elite breakout campaign (30+ games, >=7.55 rating, 0 injury penalty)
        const maxAnnualCap = combinedMatches >= 30 && weightedAvgRating >= 7.55 && injuryModifier === 0 ? 3 : 2;
        growthDelta = Math.max(-2, Math.min(maxAnnualCap, Math.min(potGap, rawDelta)));

        if (growthDelta >= 3) {
          trajectoryNote = "Rare Wonderkid Breakthrough Season";
        } else if (growthDelta === 2) {
          trajectoryNote = "Strong Youth Progression";
        } else if (growthDelta === 1) {
          trajectoryNote = "Steady Gradual Improvement";
        } else if (growthDelta === 0) {
          trajectoryNote = "Stagnant Campaign — Needs Minutes or Step-Up";
        } else {
          trajectoryNote = "Youth Slump & Confidence Dip";
        }
      }
    } else if (newAge <= 25) {
      // MATURATION PHASE (Ages 22-25)
      const potGap = Math.max(0, newPotential - client.ovr);
      if (potGap <= 0) {
        growthDelta = perfModifier >= 2 ? 1 : perfModifier < 0 ? -1 : 0;
        trajectoryNote = "Peak Potential Maintained";
      } else {
        const baseRoll = devArchetype === "LATE_BLOOMER" ? 1 : Math.random() < 0.45 ? 1 : 0;
        const netDelta = baseRoll + perfModifier + playingTimeModifier + disciplineModifier + injuryModifier;
        growthDelta = Math.max(-2, Math.min(2, Math.min(potGap, netDelta)));

        if (growthDelta >= 2) trajectoryNote = devArchetype === "LATE_BLOOMER" ? "Late Bloomer Surge" : "Prime Skill Maturation";
        else if (growthDelta === 1) trajectoryNote = "Steady Professional Progress";
        else if (growthDelta === 0) trajectoryNote = "Performance Plateau";
        else trajectoryNote = "Maturation Setback";
      }
    } else if (newAge <= 29) {
      // PRIME PEAK (Ages 26-29) — Dynamic seasonal form waves (+1 peak surge or -1 form dip)
      const potGap = Math.max(0, newPotential - client.ovr);
      let netDelta = (perfModifier >= 1 ? 1 : perfModifier < 0 ? -1 : (Math.random() < 0.5 ? 1 : -1)) + injuryModifier;
      if (netDelta === 0) {
        netDelta = weightedAvgRating >= 7.25 && potGap > 0 ? 1 : -1;
      }
      growthDelta = Math.max(-2, Math.min(potGap > 0 ? 2 : 1, netDelta));

      if (growthDelta > 0) trajectoryNote = "Peak Prime Form Surge";
      else if (growthDelta === 0) trajectoryNote = "Established Peak Prime";
      else trajectoryNote = "Seasonal Form Dip";
    } else if (newAge <= 33) {
      // GRADUAL VETERAN REGRESSION (Ages 30-33)
      const baseRoll = -getRandomInt(1, 2);
      const longevityBonus = devPlan === "LONGEVITY" ? 1 : 0;
      growthDelta = Math.min(0, baseRoll + longevityBonus + injuryModifier);
      trajectoryNote = "Natural Veteran Physical Decline";
    } else {
      // LATE CAREER DECLINE (Ages 34+)
      const baseRoll = -getRandomInt(2, 4);
      growthDelta = Math.min(-1, baseRoll + injuryModifier);
      trajectoryNote = "Late Career Age Regression";
    }

    // Apply specific attribute modifications based on plan & age
    for (const k in newAttributes) {
      if (typeof (newAttributes as any)[k] === "number") {
        let attrDelta = growthDelta;

        // Plan focus boosts
        if (devPlan === "PHYSICAL" && (k === "pace" || k === "stamina" || k === "strength" || k === "acceleration")) {
          attrDelta += 2;
        } else if (devPlan === "TECHNICAL" && (k === "passing" || k === "dribbling" || k === "vision" || k === "technique" || k === "freeKick")) {
          attrDelta += 2;
        } else if (devPlan === "TACTICAL" && (k === "positioning" || k === "composure" || k === "interceptions" || k === "tackles")) {
          attrDelta += 2;
        } else if (devPlan === "LONGEVITY" && newAge >= 30 && (k === "pace" || k === "stamina")) {
          attrDelta += 1; // Cushions physical loss
        }

        // Natural age curve adjustments
        if (newAge >= 31 && (k === "pace" || k === "acceleration" || k === "agility" || k === "stamina")) {
          attrDelta -= (newAge >= 34 ? 3 : 2); // Physical speed declines faster with age
        }
        if (newAge >= 28 && (k === "composure" || k === "vision" || k === "leadership" || k === "positioning")) {
          attrDelta += 1; // Tactical wisdom grows with age
        }

        (newAttributes as any)[k] = Math.min(99, Math.max(35, (newAttributes as any)[k] + attrDelta));
      }
    }

    const newOvr = calculateOvr(newAttributes, client.position);
    const ovrGain = newOvr - oldOvr;
    if (ovrGain > maxGrowth) {
      maxGrowth = ovrGain;
      biggestBreakthrough = {
        name: client.name,
        ovrGrowth: ovrGain,
        newOvr,
        club: client.club.name,
      };
    }

    // Check Natural Archetype Evolution
    const archEval = evalArchetypeEvolution(client, newAge, newAttributes);
    const newArchetype = archEval.newArchetype;
    const archetypeEvolutions = client.archetypeEvolution ? [...client.archetypeEvolution] : [];
    if (archEval.evolved) {
      archetypeEvolutions.push({
        year: currentYear,
        oldArchetype: client.archetype || client.playingStyle || "Balanced Prospect",
        newArchetype,
        reason: archEval.reason,
      });
    }

    const safeClientSeasons = Array.isArray(client.seasons) ? client.seasons : [];
    const seasonsWithCurrent = [...safeClientSeasons, seasonResult];

    // Evaluate Records Book progress using shared recordsBook engine
    const updatedClientPlayer = {
      ...clientPlayerObj,
      ovr: newOvr,
      age: newAge,
      recordsBook: client.recordsBook || initializeRecordsBook(),
      recordsBroken: client.recordsBroken || [],
      careerSeasons: seasonsWithCurrent,
    };
    const recordsProgress = evaluateAndProgressRecords(
      updatedClientPlayer,
      seasonsWithCurrent,
      currentYear,
      client.club.name
    );

    // Retirement checks & Post-Retirement Path Assignment
    const isRetiring = newAge >= (client.retireAge || 36) || (newAge >= 35 && newOvr < 67);
    let postRetirementPath = client.postRetirement;

    if (isRetiring) {
      const totalCareerMatches = safeClientSeasons.reduce((acc, s) => acc + (s.matches || s.appearances || 0), 0) + seasonResult.matches;
      const totalCareerGoals = safeClientSeasons.reduce((acc, s) => acc + (s.goals || 0), 0) + seasonResult.goals;
      const totalTrophies = (client.trophyCabinet || []).length + wonTrophies.length;
      
      const pathNames = [
        `First-Team Manager at ${client.club.name}`,
        "Global Sporting Director",
        "Lead TV Football Pundit",
        "Head of Youth Development",
        "Club Ambassador",
      ];
      const chosenPath = pathNames[getRandomInt(0, pathNames.length - 1)];

      postRetirementPath = {
        pathName: chosenPath,
        narrativeText: `Transitioned into ${chosenPath} following a glorious ${totalCareerMatches}-match career.`,
        badgeStyle: "bg-amber-500/20 text-amber-300 border-amber-500/30",
        legacyRank: Math.round(clientPlayerObj.goatScore / 100),
      };

      retirementMessages.push({
        id: `inbox_retire_${client.id}_${nextYear}`,
        date: `June ${nextYear}`,
        sender: client.name,
        senderRole: "Client (Retiring)",
        subject: `Career Retrospective: Thank you for everything, boss!`,
        body: `After a memorable journey, I have decided to hang up my boots at age ${newAge}. We've achieved so much together:\n\n• ${totalCareerMatches} Career Appearances\n• ${totalCareerGoals} Career Goals\n• ${totalTrophies} Major Trophies\n• Post-Career Path: ${chosenPath}\n\nThank you for managing my career, negotiating my contracts, and standing by me through every high and low!`,
        type: "NEWS",
        isRead: false,
      });
    }

    // PROMISE TRACKING
    if (client.promises && Array.isArray(client.promises)) {
      client.promises.forEach(promise => {
        if (promise.status === "PENDING") {
          let kept = false;
          let broken = false;
          
          if (promise.type === "FIRST_TEAM" && seasonResult.starts >= 20) kept = true;
          if (promise.type === "NEW_CONTRACT" && client.contract?.yearsLeft >= 4) kept = true;
          
          if (currentYear >= promise.targetYear && !kept) {
            broken = true;
          }

          if (kept) {
            promise.status = "KEPT";
            client.trustWithAgent = Math.min(100, (client.trustWithAgent || 50) + 15);
            client.happiness = Math.min(100, (client.happiness || 50) + 15);
          } else if (broken) {
            promise.status = "BROKEN";
            client.trustWithAgent = Math.max(0, (client.trustWithAgent || 50) - 30);
            client.happiness = Math.max(0, (client.happiness || 50) - 20);
            retirementMessages.push({
              id: `promise_broken_${client.id}_${nextYear}`,
              date: `June ${nextYear}`,
              sender: client.name,
              senderRole: "Client",
              subject: `Broken Promise`,
              body: `You promised me something, but you failed to deliver. My trust in this agency has dropped significantly.`,
              type: "NEWS",
              isRead: false,
            });
          }
        }
      });
    }

    // CONTRACT & COMMISSION CALCULATION (WITH EXPIRY CONTINUITY)
    let updatedClub = client.club;
    let newSalary = client.salary || 10;
    let newContract: ContractDetails = {
      ...client.contract,
      yearsLeft: Math.max(0, (client.contract?.yearsLeft || 1) - 1),
    };
    const updatedTransferHistory = [...(client.transferHistory || [])];

    // If contract reached 0 years left and player is not retiring, handle automatic extension or Bosman free transfer
    if (newContract.yearsLeft <= 0 && !isRetiring) {
      const eraClubs = getEraAdjustedClubs(nextYear);
      const staysAtClub = (client.happiness || 60) >= 58 && (client.trustWithAgent || 60) >= 48 && Math.random() > 0.35;
      if (staysAtClub) {
        const autoContract = generateRealisticContract(newOvr, newAge, updatedClub.tier || 2);
        newSalary = Math.max(newSalary, autoContract.wage);
        newContract = {
          ...autoContract,
          wage: newSalary,
          yearsLeft: newAge >= 32 ? 1 : 3,
          totalYears: newAge >= 32 ? 1 : 3,
        };
        const renewalBonusFee = Math.round(newSalary * 1000 * 2 * ((client.agentCommissionCut || 10) / 100));
        totalEarningsThisSeason += renewalBonusFee;
        retirementMessages.push({
          id: `auto_renew_${client.id}_${nextYear}`,
          date: `1 July ${nextYear}`,
          sender: updatedClub.name,
          senderRole: "Sporting Director",
          subject: `Contract Extension Finalized: ${client.name}`,
          body: `${client.name}'s expiring contract at ${updatedClub.name} was automatically extended for ${newContract.yearsLeft} season(s) at €${newSalary}k/wk. Agency renewal fee credited: €${(renewalBonusFee / 1000).toFixed(0)}k.`,
          type: "TRANSFER_OFFER",
          isRead: false,
        });
      } else {
        const targetTier = newOvr >= 82 ? 1 : newOvr >= 74 ? 2 : 3;
        const fromRegion = getRegionForLeague(updatedClub.league || "");
        const fromRep = Math.max(updatedClub.reputation || 68, newOvr - 4);
        const minAcceptRep = newOvr >= 88 ? 84 : newOvr >= 84 ? 79 : newOvr >= 80 ? 74 : Math.max(58, fromRep - 12);
        const maxAcceptRep = newOvr >= 86 ? 98 : Math.min(96, Math.max(fromRep + 10, newOvr + 10));
        const estimatedWageK = Math.max(1, generateRealisticContract(newOvr, newAge, targetTier).wage);

        const basePool = eraClubs.filter((c) => {
          if (!c || !c.name || c.name === updatedClub.name) return false;
          if (isReserveOrBTeam(c.name) || isYouthLeagueName(c.league || "")) return false;
          const cTier = c.tier || getLeagueTier(c.league || "") || 2;
          const cRep = c.reputation || 68;
          if (newOvr >= 82 && cTier > 1) return false;
          if (Math.abs(cTier - targetTier) > 1) return false;
          if (cRep < minAcceptRep || cRep > maxAcceptRep) return false;
          const rawWageBudget = Number((c as any).wageBudget || 0);
          if (rawWageBudget > 0) {
            const wageBudgetK = rawWageBudget > 5000 ? rawWageBudget / 1000 : rawWageBudget;
            if (wageBudgetK < estimatedWageK * 0.85) return false;
          }
          return true;
        });

        // Prefer matching region/continent so European wonderkids & stars stay in realistic European leagues
        const sameRegionPool = basePool.filter(
          (c) => getRegionForLeague(c.league || "") === fromRegion
        );
        const candidateClubs =
          sameRegionPool.length > 0
            ? sameRegionPool
            : basePool.filter((c) => {
                if (fromRegion === "EUROPE" && newOvr >= 76) return getRegionForLeague(c.league || "") === "EUROPE";
                return true;
              });
        const finalPool =
          candidateClubs.length > 0
            ? candidateClubs
            : basePool.length > 0
              ? basePool
              : eraClubs.filter(
                  (c) =>
                    c.name !== updatedClub.name &&
                    !isReserveOrBTeam(c.name) &&
                    !isYouthLeagueName(c.league || "") &&
                    (c.tier || 2) <= Math.max(1, targetTier)
                );
        const bosmanClub = finalPool.length > 0 ? sample(finalPool) : updatedClub;
        const bosmanContract = generateRealisticContract(newOvr, newAge, bosmanClub.tier || 2);
        newSalary = bosmanContract.wage;
        newContract = {
          ...bosmanContract,
          yearsLeft: newAge >= 32 ? 2 : 3,
          totalYears: newAge >= 32 ? 2 : 3,
        };
        const signOnCommission = Math.round((bosmanContract.signingBonus || 25) * 1000 * ((client.agentCommissionCut || 10) / 100));
        totalEarningsThisSeason += signOnCommission;
        updatedTransferHistory.push({
          year: nextYear,
          fromClub: updatedClub.name,
          toClub: bosmanClub.name,
          fee: 0,
          wage: newSalary,
        });
        notableTransfers.push({
          playerName: client.name,
          from: updatedClub.name,
          to: bosmanClub.name,
          fee: 0,
        });
        retirementMessages.push({
          id: `bosman_${client.id}_${nextYear}`,
          date: `1 July ${nextYear}`,
          sender: bosmanClub.name,
          senderRole: "Transfer Operations",
          subject: `Bosman Free Transfer: ${client.name} Joins ${bosmanClub.name}`,
          body: `Following the expiration of his contract at ${updatedClub.name}, ${client.name} has signed a ${newContract.yearsLeft}-year deal with ${bosmanClub.name} on €${newSalary}k/wk! Sign-on agency commission: €${(signOnCommission / 1000).toFixed(0)}k.`,
          type: "TRANSFER_OFFER",
          isRead: false,
        });
        updatedClub = bosmanClub;
      }
    }

    const annualClientWage = (newSalary || 10) * 52 * 1000;
    const agencyWageCut = annualClientWage * ((client.agentCommissionCut || 10) / 100);
    totalEarningsThisSeason += agencyWageCut;

    let totalEndorsementEarnings = 0;
    const progressedEndorsements = (client.endorsements || [])
      .map((end) => {
        const cut = ((end.annualValue || 0) * 1000) * ((end.agencyCutPercent || 15) / 100);
        totalEndorsementEarnings += cut;
        return {
          ...end,
          yearsLeft: (end.yearsLeft || 1) - 1,
        };
      })
      .filter((end) => end.yearsLeft > 0);
    totalEarningsThisSeason += totalEndorsementEarnings;

    // Trust calculation
    let trustDelta = 0;
    if (wonTrophies.length > 0) trustDelta += 8;
    if (combinedMatches >= 30) trustDelta += 5;
    else if (combinedMatches < 15) trustDelta -= 6;
    if ((client.contract?.yearsLeft || 1) <= 1 && updatedClub.name !== client.club.name) trustDelta += 4;

    const newTrust = Math.min(100, Math.max(15, (client.trustWithAgent || 50) + trustDelta));
    let relationshipStatus: AgentClient["relationshipStatus"] = "Content";
    if (newTrust >= 85) relationshipStatus = "Loyal";
    else if (newTrust <= 30) relationshipStatus = "Dissatisfied";
    else if (newTrust <= 45) relationshipStatus = "Questioning";

    const newMarketVal = calculateMarketValue(newOvr, newAge, {
      potential: client.potential,
      position: client.position,
      divisionLevel: updatedClub.tier || 1,
      contractYearsLeft: newContract.yearsLeft,
    });

    const growthSummary = ovrGain > 0
      ? `+${ovrGain} OVR (${trajectoryNote || "Skill Maturation"})`
      : ovrGain < 0
      ? `${ovrGain} OVR (${trajectoryNote || "Form Dip / Age Regression"})`
      : `0 OVR (${trajectoryNote || "Performance Stagnation"})`;

    // Update Agent Impact Tracking & Timeline
    const { impact: agentImpact, timeline: timelineEvents } = updateAgentImpactAndTimeline(
      client,
      currentYear,
      seasonResult,
      wonTrophies,
      seasonResult.individualAwards
    );

    return {
      ...client,
      age: newAge,
      club: updatedClub,
      salary: newSalary,
      attributes: newAttributes,
      ovr: newOvr,
      potential: newPotential,
      marketValue: newMarketVal,
      contract: newContract,
      endorsements: progressedEndorsements,
      transferHistory: updatedTransferHistory.slice(-20),
      trustWithAgent: newTrust,
      relationshipStatus,
      archetype: newArchetype,
      archetypeEvolution: archetypeEvolutions,
      lastSeasonGrowthDelta: ovrGain,
      growthHistory: [
        ...(client.growthHistory || []).slice(-20),
        { year: currentYear, ovrDelta: ovrGain, summary: growthSummary },
      ],
      seasons: seasonsWithCurrent.slice(-25),
      injuryHistory: updatedInjuryHistory.slice(-15),
      trophyCabinet: [
        ...(client.trophyCabinet || []),
        ...wonTrophies.map((t) => ({ trophy: t, year: currentYear, club: client.club.name })),
      ],
      awardsWon: [
        ...(client.awardsWon || []),
      ],
      status: isRetiring ? "RETIRED" : client.status,
      postRetirement: postRetirementPath,
      recordsBook: recordsProgress.updatedBook,
      recordsBroken: recordsProgress.newBrokenEvents.map((e) => e.recordName),
      goatScore: clientPlayerObj.goatScore,
      agentImpact,
      timelineEvents: timelineEvents.slice(-30),
    };
  });

  // Evolve global multi-tier promotions & relegations across all world pyramids for the completed season
  evolveWorldLeaguesForSeason(currentYear, activeEraClubs);

  // 1.5 RUN GLOBAL AWARDS SYSTEM EVALUATION ACROSS ALL CLIENTS & WORLD SUPERSTARS
  const clientCandidatesMap = new Map<string, { client: AgentClient; seasonRes: SeasonResult; cand: AwardCandidate }>();
  const allBallonDorCandidates: AwardCandidate[] = [];

  clientAwardCandidates.forEach(({ client, seasonRes }) => {
    if (client.status !== "ACTIVE") return;
    const cand = createAwardCandidateFromClient(client, seasonRes);
    clientCandidatesMap.set(client.name, { client, seasonRes, cand });
    // Any active client with good rating, goals, or reputation is eligible for Ballon d'Or consideration
    if (client.ovr >= 78 || (seasonRes.goals || 0) >= 14 || (seasonRes.averageRating || 0) >= 7.2) {
      allBallonDorCandidates.push(cand);
    }
  });

  // Add World Superstars & Rivals for currentYear to create authentic global competition
  const worldRivals = getTopRivalsForYear(currentYear, "", 14);
  worldRivals.forEach((rival) => {
    if (clientCandidatesMap.has(rival.name)) return;
    let ratingOffset = 0;
    if (["Lionel Messi", "Cristiano Ronaldo", "Pelé", "Diego Maradona"].includes(rival.name)) {
      ratingOffset = 3;
    }
    const rivalCand = generateRivalCandidate(rival.name, rival.rating + ratingOffset, currentYear);
    allBallonDorCandidates.push(rivalCand);
  });

  if (allBallonDorCandidates.length === 0) {
    allBallonDorCandidates.push(
      generateRivalCandidate("Kylian Mbappé", 92, currentYear),
      generateRivalCandidate("Erling Haaland", 91, currentYear),
      generateRivalCandidate("Vinícius Jr.", 90, currentYear)
    );
  }

  // 1. BALLON D'OR EVALUATION (Formula: 35% Individual Output, 25% UCL, 15% Domestic League, 10% International, 10% Consistency, 5% Reputation)
  const bDorResult = evaluateGlobalBallonDor(allBallonDorCandidates, currentYear);
  const bDorWinnerCand = bDorResult.winner;
  const isWinnerClient = clientCandidatesMap.has(bDorWinnerCand.name);
  const winnerClientObj = isWinnerClient ? clientCandidatesMap.get(bDorWinnerCand.name) : null;

  const bDorWinnerPodium: WorldBallonDorPodiumEntry = {
    rank: 1,
    name: bDorWinnerCand.name,
    club: winnerClientObj ? winnerClientObj.client.club.name : getRivalClubName(bDorWinnerCand.name, bDorWinnerCand.clubLeague),
    points: bDorResult.standings[0]?.points || 885,
    isClient: isWinnerClient,
    goals: bDorWinnerCand.goals || 0,
    assists: bDorWinnerCand.assists || 0,
    trophies: [
      ...(bDorWinnerCand.wonUcl ? ["UEFA Champions League"] : []),
      ...(bDorWinnerCand.wonLeague ? [`${bDorWinnerCand.clubLeague} Title`] : []),
      ...(bDorWinnerCand.wonWc ? ["FIFA World Cup"] : []),
    ],
    ovr: bDorWinnerCand.currentAbility || bDorWinnerCand.ratingValue || 88,
    position: bDorWinnerCand.position || "FW",
  };

  const bDorTop5: WorldBallonDorPodiumEntry[] = bDorResult.standings.slice(0, 5).map((st, idx) => {
    const isCl = clientCandidatesMap.has(st.candidate.name);
    const clObj = isCl ? clientCandidatesMap.get(st.candidate.name) : null;
    return {
      rank: idx + 1,
      name: st.candidate.name,
      club: clObj ? clObj.client.club.name : getRivalClubName(st.candidate.name, st.candidate.clubLeague),
      points: st.points,
      isClient: isCl,
      goals: st.candidate.goals || 0,
      assists: st.candidate.assists || 0,
      trophies: [
        ...(st.candidate.wonUcl ? ["UEFA Champions League"] : []),
        ...(st.candidate.wonLeague ? [`${st.candidate.clubLeague} Title`] : []),
        ...(st.candidate.wonWc ? ["FIFA World Cup"] : []),
      ],
      ovr: st.candidate.currentAbility || st.candidate.ratingValue || 88,
      position: st.candidate.position || "FW",
    };
  });

  if (isWinnerClient && winnerClientObj) {
    winnerClientObj.seasonRes.individualAwards.push("Ballon d'Or");
    winnerClientObj.client.awardsWon.push({ award: "Ballon d'Or", year: currentYear });
    awardsWonByClients.push({ award: "Ballon d'Or", clientName: winnerClientObj.client.name });
  }

  // Check if any client is in Top 3/Top 5 podium
  bDorTop5.forEach((entry) => {
    if (entry.isClient && entry.rank > 1) {
      const clientObj = clientCandidatesMap.get(entry.name);
      if (clientObj) {
        clientObj.seasonRes.individualAwards.push(`Ballon d'Or Podium (${entry.rank}${entry.rank === 2 ? 'nd' : entry.rank === 3 ? 'rd' : 'th'} Place)`);
      }
    }
  });

  // 2. GOLDEN BOY EVALUATION (U21 World Wonderkid of the Year)
  const u21Clients = Array.from(clientCandidatesMap.values()).filter(
    (c) => (c.client.age || 20) <= 21 && (c.client.ovr || 70) >= 74
  );
  const u21Candidates: AwardCandidate[] = u21Clients.map((c) => c.cand);
  const youngRivals = [
    { name: "Lamine Yamal", rating: 86, pot: 95 },
    { name: "Arda Güler", rating: 81, pot: 90 },
    { name: "Endrick", rating: 80, pot: 91 },
    { name: "Warren Zaïre-Emery", rating: 82, pot: 90 },
    { name: "Kobbie Mainoo", rating: 81, pot: 89 },
    { name: "Pau Cubarsí", rating: 81, pot: 90 },
    { name: "Estêvão", rating: 79, pot: 92 },
  ];
  youngRivals.forEach((yr) => {
    if (!clientCandidatesMap.has(yr.name)) {
      u21Candidates.push(generateRivalCandidate(yr.name, yr.rating, currentYear));
    }
  });

  let goldenBoyWinner: { name: string; club: string; isClient: boolean; ovr: number; age: number } = {
    name: "Lamine Yamal",
    club: "FC Barcelona",
    isClient: false,
    ovr: 86,
    age: 18,
  };

  if (u21Candidates.length > 0) {
    const gBoyEval = evaluateGoldenBoy(u21Candidates[0], currentYear, 91);
    const gBoyWinnerCand = gBoyEval.winner;
    const isGbClient = clientCandidatesMap.has(gBoyWinnerCand.name);
    const gbClientObj = isGbClient ? clientCandidatesMap.get(gBoyWinnerCand.name) : null;
    goldenBoyWinner = {
      name: gBoyWinnerCand.name,
      club: gbClientObj ? gbClientObj.client.club.name : getRivalClubName(gBoyWinnerCand.name, gBoyWinnerCand.clubLeague),
      isClient: isGbClient,
      ovr: gBoyWinnerCand.currentAbility || 83,
      age: gBoyWinnerCand.age || 19,
    };
    if (isGbClient && gbClientObj) {
      gbClientObj.seasonRes.individualAwards.push("Golden Boy");
      gbClientObj.client.awardsWon.push({ award: "Golden Boy", year: currentYear });
      awardsWonByClients.push({ award: "Golden Boy", clientName: gbClientObj.client.name });
    }
  }

  // 3. EUROPEAN GOLDEN SHOE EVALUATION (Top Domestic League Goalscorer)
  const goldenShoePool: { name: string; goals: number; league: string; isClient: boolean; club: string }[] = [];
  Array.from(clientCandidatesMap.values()).forEach(({ client, seasonRes }) => {
    if ((seasonRes.goals || 0) > 0) {
      goldenShoePool.push({
        name: client.name,
        goals: seasonRes.goals || 0,
        league: client.club?.league || "Premier League",
        isClient: true,
        club: client.club?.name || "Client Club",
      });
    }
  });
  goldenShoePool.push(
    { name: "Erling Haaland", goals: getRandomInt(29, 38), league: "Premier League", isClient: false, club: "Manchester City" },
    { name: "Kylian Mbappé", goals: getRandomInt(28, 36), league: "La Liga", isClient: false, club: "Real Madrid" },
    { name: "Harry Kane", goals: getRandomInt(26, 35), league: "Bundesliga", isClient: false, club: "Bayern Munich" },
    { name: "Robert Lewandowski", goals: getRandomInt(23, 31), league: "La Liga", isClient: false, club: "FC Barcelona" }
  );

  goldenShoePool.sort((a, b) => b.goals - a.goals);
  let europeanGoldenShoeWinner: { name: string; club: string; isClient: boolean; goals: number; league: string } = {
    name: goldenShoePool[0].name,
    club: goldenShoePool[0].club,
    isClient: goldenShoePool[0].isClient,
    goals: goldenShoePool[0].goals,
    league: goldenShoePool[0].league,
  };
  if (goldenShoePool[0].isClient) {
    const shoeClient = clientCandidatesMap.get(goldenShoePool[0].name);
    if (shoeClient) {
      shoeClient.seasonRes.individualAwards.push("European Golden Shoe");
      shoeClient.client.awardsWon.push({ award: "European Golden Shoe", year: currentYear });
      awardsWonByClients.push({ award: "European Golden Shoe", clientName: shoeClient.client.name });
    }
  }

  // 4. RICHER ANNUAL PROCEDURAL YOUTH INTAKE (24 FRESH GLOBAL U16-U20 PROSPECTS WITH DEEP FOG-OF-WAR)
  const newProspects: ScoutedProspect[] = [];
  const intakeRegions: Array<"EUROPE" | "SOUTH_AMERICA" | "AFRICA" | "ASIA" | "NORTH_AMERICA" | "EASTERN_EUROPE"> = [
    "EUROPE", "SOUTH_AMERICA", "AFRICA", "ASIA", "NORTH_AMERICA", "EASTERN_EUROPE",
  ];
  for (let i = 0; i < 24; i++) {
    const isWkid = i < 6;
    const isHiddenLowerGem = i >= 6 && i < 16;
    const forcedAge = isWkid ? getRandomInt(15, 18) : isHiddenLowerGem ? getRandomInt(16, 20) : getRandomInt(18, 22);
    const p = generateProceduralPlayer(nextYear, {
      forcedAge,
      isWonderkid: isWkid,
    });
    const c = generateRealisticContract(p.ovr, p.age, isHiddenLowerGem ? 3 : p.club.tier || 3, 8);
    const mVal = calculateMarketValue(p.ovr, p.age);
    const { requiredTier, minRep } = getRequiredTier(p.ovr, mVal, isWkid || p.potential >= 85, p.potential);
    const hiddenProfile = rollHiddenProspectProfile(p.name, p.age, p.potential);
    const fogged = computeFoggedEstimate(p.ovr, p.potential, 1, 5, hiddenProfile.scoutErrorOffset);
    const regionKey = inferPlayerRegion(p.nationality) || intakeRegions[i % intakeRegions.length];
    const rivalObj = RIVAL_AGENTS_SEED[(nextYear + i) % RIVAL_AGENTS_SEED.length];

    newProspects.push({
      id: `scout_intake_${p.id}_${nextYear}_${i}`,
      name: p.name,
      nationality: p.nationality,
      birthYear: p.birthYear,
      age: p.age,
      height: p.height,
      weight: p.weight,
      position: p.position,
      preferredFoot: p.preferredFoot,
      club: p.club,
      contract: c,
      salary: c.wage,
      marketValue: mVal,
      attributes: p.attributes,
      actualOvr: p.ovr,
      actualPotential: p.potential,
      rarityTier: p.potential >= 90 ? "Generational" : p.potential >= 84 ? "Elite" : p.potential >= 76 ? "High Level" : "Professional",
      estimatedOvr: fogged.estimatedOvr,
      estimatedPotentialMin: fogged.estimatedPotentialMin,
      estimatedPotentialMax: fogged.estimatedPotentialMax,
      reportLevel: 1,
      scoutConfidence: fogged.scoutConfidence,
      personality: p.personality,
      playingStyle: p.playingStyle,
      backgroundStory: PLAYER_BACKGROUND_STORIES[i % PLAYER_BACKGROUND_STORIES.length],
      currentAgentName: isWkid && Math.random() > 0.65 ? rivalObj.name : Math.random() > 0.72 ? "Independent Local Agent" : null,
      rivalAgentInterested: isWkid ? rivalObj.agencyName : null,
      rivalBidPressure: isWkid
        ? {
            rivalAgentName: rivalObj.name,
            rivalAgencyName: rivalObj.agencyName,
            offerStrength: getRandomInt(68, 88),
            daysLeft: getRandomInt(10, 26),
          }
        : null,
      scoutedBy: `${nextYear} Global Youth Intake (Initial)`,
      discoveredDate: `${nextYear} Intake`,
      isWonderkid: isWkid || (p.age <= 20 && p.potential >= 85),
      isRealPlayer: false,
      willingnessToSign: getRandomInt(38, 76),
      requiredTier,
      minimumReputation: minRep,
      regionKey,
      leagueTier: isHiddenLowerGem ? "LOWER_DIV" : p.age <= 17 ? "ACADEMY" : "TIER_2",
      riskLevel:
        hiddenProfile.hiddenBustRisk === "VOLATILE" || hiddenProfile.hiddenBustRisk === "HIGH"
          ? "HIGH"
          : hiddenProfile.hiddenBustRisk === "MODERATE"
            ? "MEDIUM"
            : "LOW",
      hiddenBustRisk: hiddenProfile.hiddenBustRisk,
      hiddenDevArchetype: hiddenProfile.hiddenDevArchetype,
      entourageProfile: hiddenProfile.entourageProfile,
      scoutErrorOffset: hiddenProfile.scoutErrorOffset,
      scoutingPending: null,
      careerProjection:
        p.potential >= 90
          ? "Potential generational superstar if developed carefully"
          : p.potential >= 84
            ? "High-ceiling European league prospect"
            : "Solid lower-tier gem with resale upside",
    });
  }

  // 4.5 REACTIVE RIVAL AGENCY AI & TARGETED POACHING
  const updatedRivals = state.rivalAgents.map(rival => {
    const aggressionFactor = Math.max(1, rival.aggression || 5) / 10;
    const marketSurge = Math.random() < 0.45 + aggressionFactor * 0.25 ? 1 : -1;
    const clientDelta = marketSurge * getRandomInt(0, 2);
    const valueDelta = Math.round(marketSurge * rival.reputationStars * getRandomInt(4, 14));
    return {
      ...rival,
      clientCount: Math.max(4, rival.clientCount + clientDelta),
      totalClientValue: Math.max(25, rival.totalClientValue + valueDelta),
    };
  });

  updatedClients.forEach((client) => {
    // Only poach after sustained low trust & low happiness (<42) so player gets fair warning via Poaching Alerts
    if (client.status === "ACTIVE" && client.happiness < 42 && client.trustWithAgent < 42 && Math.random() > 0.45) {
      const poacher =
        updatedRivals.find((r) => r.reputationStars >= 4) || updatedRivals[0];
      client.status = "POACHED";
      retirementMessages.push({
        id: `poached_${client.id}_${nextYear}`,
        date: `June ${nextYear}`,
        sender: "Media Outlets",
        senderRole: "News",
        subject: `${client.name} Drops Your Agency for ${poacher.agencyName}!`,
        body: `${client.name} has terminated representation citing unmet career promises and low trust (${client.trustWithAgent}%). Rival super-agent ${poacher.name} (${poacher.agencyName}) swooped in with a guaranteed top-flight pitch.`,
        type: "POACH_ALERT",
        isRead: false,
      });
      poacher.clientCount += 1;
      poacher.totalClientValue += client.marketValue;
    }
  });

  // 5. UPDATE AGENCY REPUTATION (HARDCORE SLOW-BURN), ANNUAL LICENSE RENEWAL & RECONCILED FINANCES
  const preAnnualFinancials = calculateAgencyFinancials(
    state.agent,
    updatedClients,
    state.staff || [],
    state.regionalOffices || [],
    state.wonderkidAcademies || []
  );
  const scoutSalariesTotal = state.scouts.reduce((acc, s) => acc + s.annualSalary * 1000, 0);
  const currentLicenseSpec = LICENSE_TIER_SPECS[state.agent.agencyTier] || LICENSE_TIER_SPECS.LOCAL;
  const annualFifaRenewalFee = currentLicenseSpec.annualRenewalFee;
  const reconciledAnnualOperatingCosts =
    preAnnualFinancials.monthlyExpenses.total * 12 + scoutSalariesTotal + annualFifaRenewalFee;
  // Client endorsement cuts are already accumulated into totalEarningsThisSeason per client above —
  // only add consultation fees here to avoid double-counting endorsement revenue!
  const consultationBonus = preAnnualFinancials.monthlyIncome.consultationFees * 12;
  const grossAnnualRevenue = totalEarningsThisSeason + consultationBonus;
  const netProfit = Math.round(grossAnnualRevenue - reconciledAnnualOperatingCosts);
  const newFunds = Math.round(state.agent.funds + netProfit);
  const isInsolvent = newFunds < -100000;
  const overdraftAlertActive = newFunds < 0;

  if (overdraftAlertActive) {
    retirementMessages.push({
      id: makeUniqueId("inbox_overdraft"),
      date: `1 July ${nextYear}`,
      sender: "Agency Bank & Compliance",
      senderRole: "Risk Advisory",
      subject: isInsolvent
        ? `INSOLVENCY WARNING: Agency Overdraft Reached €${Math.abs(newFunds).toLocaleString()}`
        : `Overdraft Alert: Negative Cash Balance (€${newFunds.toLocaleString()})`,
      body: isInsolvent
        ? `Your agency operating deficit pushed funds to -€${Math.abs(newFunds).toLocaleString()}. Cut staff/office overhead or close player transfers immediately to avoid license suspension.`
        : `Operating expenses exceeded revenue this season, leaving your agency balance at -€${Math.abs(newFunds).toLocaleString()}. Trim expenses or generate deal commissions to return to positive cashflow.`,
      type: "NEWS",
      isRead: false,
    });
  }

  // Rebalanced slow-burn reputation progression (avoid passive 16→100 climb from starting clients alone)
  const rawRepGain =
    (trophiesWonByClients.length * 1.5) +
    (awardsWonByClients.length * 3) +
    (totalEarningsThisSeason > 2500000 ? 3 : totalEarningsThisSeason > 900000 ? 2 : totalEarningsThisSeason > 250000 ? 1 : 0) +
    (biggestBreakthrough && biggestBreakthrough.ovrGrowth >= 3 ? 1 : 0) +
    (netProfit < 0 ? -1 : 0);
  const repDamping = state.agent.reputation >= 75 ? 0.38 : state.agent.reputation >= 50 ? 0.55 : 0.85;
  const reputationGain = rawRepGain <= 0 ? 0 : Math.min(6, Math.round(rawRepGain * repDamping));
  const newRep = Math.min(100, Math.max(5, state.agent.reputation + reputationGain));
  const newStars = Math.min(5, Math.max(1, Math.ceil(newRep / 20)));

  // Preserve current license tier (player must earn milestones & pass FIFA Licensing Board exam — no silent tier skipping!)
  const agencyTier = state.agent.agencyTier;

  // Dynamic Identity check
  let identityTitle = state.agent.identityTitle;
  const avgTrust = updatedClients.length ? updatedClients.reduce((acc, c) => acc + c.trustWithAgent, 0) / updatedClients.length : 50;
  const currentCareerStats = {
    totalCommissionsEarned: 0,
    totalTransferValueNegotiated: 0,
    totalWagesNegotiated: 0,
    totalTrophiesWon: 0,
    ballonDorsWon: 0,
    goldenBoysWon: 0,
    playersDiscovered: 0,
    transfersCompleted: 0,
    biggestDeal: null,
    ...(state.agent?.careerStats || {}),
  };
  
  if (awardsWonByClients.some((a) => a.award === "Ballon d'Or")) {
    identityTitle = "The Kingmaker Super-Agent";
  } else if (currentCareerStats.totalCommissionsEarned >= 50000 && avgTrust < 60) {
    identityTitle = "The Shark";
  } else if (currentCareerStats.playersDiscovered >= 6 && avgTrust >= 80) {
    identityTitle = "The Career Builder";
  } else if (trophiesWonByClients.length >= 5) {
    identityTitle = "The Trophy Architect";
  } else if (currentCareerStats.totalTransferValueNegotiated >= 100) {
    identityTitle = "The Master Negotiator";
  } else if (avgTrust >= 85) {
    identityTitle = "The Diplomat";
  }

  // Progress Staff Members
  const progressedStaff: AgencyStaffMember[] = (state.staff || []).map((s) => ({
    ...s,
    experience: Math.min(99, s.experience + getRandomInt(1, 3)),
    contractYearsLeft: Math.max(0, (s.contractYearsLeft || 3) - 1),
    morale: Math.min(100, Math.max(20, s.morale + (netProfit > 0 ? 5 : -5))),
  }));

  // Track Former Clients (retired or departed)
  const newlyFormerClients: FormerClientRecord[] = [];
  updatedClients.forEach((c) => {
    if (c.status === "RETIRED" || c.status === "POACHED") {
      const totMatches = (c.seasons || []).reduce((acc, s) => acc + (s.matches || s.appearances || 0), 0);
      const totGoals = (c.seasons || []).reduce((acc, s) => acc + (s.goals || 0), 0);
      const totTrophies = c.trophyCabinet?.length || 0;
      const totEarnings = (c.agentImpact?.duringAgent?.agentCommissionEarned || 0);

      newlyFormerClients.push({
        id: `former_${c.id}`,
        clientId: c.id,
        name: c.name,
        nationality: c.nationality,
        position: c.position,
        yearsWithAgency: Math.max(1, (c.age || 20) - (c.signedWithAgentYear ? (c.signedWithAgentYear - (c.age - c.relationshipDurationYears || 18)) : 18)),
        peakOvr: c.ovr,
        careerGoals: totGoals,
        careerAppearances: totMatches,
        trophiesWon: totTrophies,
        departureReason: c.status === "RETIRED" ? "RETIRED" : "POACHED_BY_RIVAL",
        departureYear: nextYear,
        totalCommissionsGenerated: totEarnings,
        currentOccupation: c.postRetirement?.pathName || (c.status === "RETIRED" ? "Retired Footballer" : "Active with Rival Agency"),
        relationshipWithAgent: c.status === "RETIRED" ? "LEGENDARY" : "ACRIMONIOUS",
        notableStory: c.status === "RETIRED"
          ? `Retired as a club icon with ${totTrophies} trophies and €${(totEarnings / 1000).toFixed(0)}k generated.`
          : `Left agency following contract dispute and signed with rival agency.`,
      });
    }
  });

  const allFormerClients: FormerClientRecord[] = [
    ...(state.formerClients || []),
    ...newlyFormerClients,
  ];

  // Calculate updated multi-dimensional reputation
  const tempStats = {
    ...currentCareerStats,
    totalCommissionsEarned: currentCareerStats.totalCommissionsEarned + Math.round(totalEarningsThisSeason / 1000),
    totalTrophiesWon: currentCareerStats.totalTrophiesWon + trophiesWonByClients.length,
    ballonDorsWon: currentCareerStats.ballonDorsWon + awardsWonByClients.filter((a) => a.award === "Ballon d'Or").length,
    goldenBoysWon: currentCareerStats.goldenBoysWon + awardsWonByClients.filter((a) => a.award === "Golden Boy").length,
  };

  const repBreakdown = calculateReputationBreakdown({ ...state.agent, careerStats: tempStats, reputation: newRep }, updatedClients, state.agencyHistory);
  const specList = calculateEmergentSpecializations(updatedClients, tempStats, state.regionalOffices || []);
  const financials = calculateAgencyFinancials({ ...state.agent, funds: newFunds, reputation: newRep }, updatedClients, progressedStaff, state.regionalOffices || []);

  // Check poaching alerts
  const poachingAlerts = checkAndGeneratePoachingAlerts(updatedClients, updatedRivals, progressedStaff, nextYear);

  // Evaluate All-Time Records
  const updatedRecords: AgencyAllTimeRecord[] = (state.agencyRecords || generateInitialAgencyRecords()).map((r) => {
    let newVal = r.value;
    let newHolder = r.holderName;
    let newYear = r.yearAchieved;

    if (r.id === "rec_highest_ovr") {
      const topOvrClient = [...updatedClients].sort((a, b) => b.ovr - a.ovr)[0];
      if (topOvrClient && topOvrClient.ovr > Number(r.value || 0)) {
        newVal = topOvrClient.ovr;
        newHolder = topOvrClient.name;
        newYear = nextYear;
      }
    }
    if (r.id === "rec_most_goals") {
      updatedClients.forEach((c) => {
        const goals = (c.seasons || []).reduce((acc, s) => acc + (s.goals || 0), 0);
        if (goals > Number(newVal || 0)) {
          newVal = goals;
          newHolder = c.name;
          newYear = nextYear;
        }
      });
    }
    if (r.id === "rec_most_trophies") {
      updatedClients.forEach((c) => {
        const tr = c.trophyCabinet?.length || 0;
        if (tr > Number(newVal || 0)) {
          newVal = tr;
          newHolder = c.name;
          newYear = nextYear;
        }
      });
    }
    return { ...r, value: newVal, holderName: newHolder, yearAchieved: newYear };
  });

  // Evaluate Achievements
  const updatedAchievements: AgencyAchievement[] = (state.achievements || generateInitialAgencyAchievements()).map((a) => {
    let unlocked = a.isUnlocked;
    let progress = a.progress;
    let unYear = a.unlockedYear;

    if (a.id === "ach_million_euro") {
      progress = tempStats.totalCommissionsEarned;
      if (progress >= a.target && !unlocked) {
        unlocked = true;
        unYear = nextYear;
      }
    }
    if (a.id === "ach_champions_league" && trophiesWonByClients.some((t) => t.trophy.includes("Champions League"))) {
      unlocked = true;
      unYear = nextYear;
      progress = 1;
    }
    if (a.id === "ach_ballon_dor" && tempStats.ballonDorsWon > 0) {
      unlocked = true;
      unYear = nextYear;
      progress = 1;
    }
    if (a.id === "ach_global_expansion") {
      const openOffices = (state.regionalOffices || []).filter((o) => o.isOpen).length;
      progress = openOffices;
      if (openOffices >= a.target) {
        unlocked = true;
        unYear = nextYear;
      }
    }
    return { ...a, isUnlocked: unlocked, progress, unlockedYear: unYear };
  });

  // Calculate global agency ranking based on valuation vs rival agencies
  const allAgencies = [
    { name: state.agent.agencyName, value: financials.agencyValuation },
    ...updatedRivals.map((r) => ({ name: r.agencyName, value: r.totalClientValue })),
  ].sort((a, b) => b.value - a.value);
  const globalRanking = allAgencies.findIndex((a) => a.name === state.agent.agencyName) + 1;

  const updatedAgentState: AgentProfileState = {
    ...state.agent,
    reputation: newRep,
    reputationStars: newStars,
    reputationBreakdown: repBreakdown,
    specializations: specList.map((s) => s.type),
    agencyTier,
    licenseTier: agencyTier,
    tier: agencyTier,
    isInsolvent,
    overdraftAlertActive,
    identityTitle,
    funds: newFunds,
    activeStaffCount: progressedStaff.length,
    activeOfficesCount: (state.regionalOffices || []).filter((o) => o.isOpen).length,
    agencyValuation: financials.agencyValuation,
    totalFormerClientsCount: allFormerClients.length,
    globalRanking,
    careerStats: tempStats,
  };

  const newDilemmas = generateDilemmasForClients(updatedClients, nextYear);
  const signedClientNames = new Set(updatedClients.map((c) => c.name.toLowerCase()));
  const newRawWonderkids = generateRawWonderkids(nextYear, state.wonderkidAcademies || []).filter(
    (w) => !signedClientNames.has(w.name.toLowerCase())
  );
  const newTransferDominoes = generateTransferDominoes(updatedClients, state.clubProfiles || [], nextYear);
  const newSwapDeals = generateMultiClubSwapDeals(updatedClients, state.clubProfiles || [], nextYear);
  const newClientCrises = generateClientCrises(updatedClients, nextYear);

  // Age and progress existing scoutedProspects so the scouting pool stays dynamic over 10-30+ seasons
  const agedExistingProspects: ScoutedProspect[] = (state.scoutedProspects || [])
    .filter((p) => !signedClientNames.has(p.name.toLowerCase()))
    .map((p) => {
      const nextAge = (p.age || 18) + 1;
      const pot = p.actualPotential || p.estimatedPotentialMax || 80;
      const curOvr = p.actualOvr || p.estimatedOvr || 65;
      let ovrDelta = 0;
      const isLateBloomer = nextAge >= 23 && nextAge <= 26 && Math.random() < 0.08;
      const isProspectPlateau = nextAge <= 22 && curOvr < pot - 4 && Math.random() < 0.16;
      if (isProspectPlateau) {
        ovrDelta = 0;
      } else if (nextAge <= 22 && curOvr < pot) {
        ovrDelta = getRandomInt(1, Math.min(3, pot - curOvr));
      } else if (nextAge <= 26 && (curOvr < pot || isLateBloomer)) {
        ovrDelta = isLateBloomer ? 2 : getRandomInt(0, Math.min(2, pot - curOvr));
      } else if (nextAge <= 29) {
        ovrDelta = curOvr < pot ? (Math.random() < 0.55 ? 1 : 0) : (Math.random() < 0.25 ? -1 : 0);
      } else {
        ovrDelta = -getRandomInt(1, nextAge >= 33 ? 2 : 1);
      }
      // Strictly respect potential ceiling (preventing un-represented prospects from inflating to 95 OVR)
      const effectiveCeiling = isLateBloomer ? Math.min(92, pot + 2) : pot;
      const nextOvr = Math.max(55, Math.min(effectiveCeiling, curOvr + ovrDelta));
      const nextAtts: any = { ...(p.attributes || {}) };
      for (const k of Object.keys(nextAtts)) {
        if (k === "longevity" || k === "injuryRisk") continue;
        if (typeof nextAtts[k] === "number") {
          nextAtts[k] = Math.min(99, Math.max(35, nextAtts[k] + ovrDelta));
        }
      }
      const nextVal = calculateMarketValue(nextOvr, nextAge);
      const nextYearsLeft =
        (p.contract?.yearsLeft || 2) - 1 <= 0 ? 3 : (p.contract?.yearsLeft || 2) - 1;
      return {
        ...p,
        age: nextAge,
        attributes: nextAtts,
        actualOvr: nextOvr,
        estimatedOvr: nextOvr,
        marketValue: nextVal,
        isWonderkid: pot >= 86 && nextAge <= 21,
        contract: p.contract
          ? { ...p.contract, yearsLeft: nextYearsLeft }
          : generateRealisticContract(nextOvr, nextAge, p.club?.tier || 2),
      };
    })
    .filter((p) => p.age <= 37);

  // Prune retired clients in `clients` array if over 25 retired legends (they are already preserved in `formerClients`)
  const activeUpdatedClients = updatedClients.filter((c) => c.status === "ACTIVE");
  const retiredUpdatedClients = updatedClients
    .filter((c) => c.status !== "ACTIVE")
    .sort((a, b) => (b.ovr || 0) - (a.ovr || 0))
    .slice(0, 25);
  const prunedClients = [...activeUpdatedClients, ...retiredUpdatedClients];

  // Regenerate new season Calendar, Matches, Transfer Offers, Rumors & Free Agents
  const refreshedClubs = hydrateClubProfiles(
    state.clubProfiles,
    nextYear,
    state.worldSettings?.worldSize || "STANDARD"
  );
  const refreshedCalendar = generateInitialCalendarEvents(activeUpdatedClients, nextYear);
  const { schedule: nextSeasonSchedule, movements: promoRelMovements } =
    buildNextSeasonScheduleWithPromotionRelegation(state.worldSchedule, nextYear);

  // Sync client club leagues & tiers if their club was promoted or relegated
  if (promoRelMovements.length > 0) {
    const moveByClub = new Map(promoRelMovements.map((m) => [m.clubName.toLowerCase(), m]));
    for (let ci = 0; ci < prunedClients.length; ci++) {
      const c = prunedClients[ci];
      const move = moveByClub.get((c.club?.name || "").toLowerCase());
      if (move && c.club) {
        const newDivMeta = nextSeasonSchedule.divisionMeta[move.toLeague];
        prunedClients[ci] = {
          ...c,
          club: {
            ...c.club,
            league: move.toLeague,
            tier: newDivMeta?.divisionLevel ?? c.club.tier,
          },
          happiness: Math.max(25, Math.min(100, (c.happiness ?? 70) + (move.direction === "PROMOTED" ? 10 : -12))),
        };
      }
    }
  }

  const refreshedMatches = generateInitialMatches(
    prunedClients.filter((c) => c.status === "ACTIVE"),
    nextYear,
    refreshedClubs,
    8,
    1,
    nextSeasonSchedule,
  );
  const refreshedOffers = generateClubOffersForClients(
    prunedClients.filter((c) => c.status === "ACTIVE"),
    refreshedClubs,
    nextYear,
  );
  const refreshedRumors = generateTransferRumors(
    prunedClients.filter((c) => c.status === "ACTIVE"),
    refreshedClubs,
    nextYear,
  );
  const refreshedFreeAgents: FreeAgentClientRecord[] = [0, 1, 2].map((idx) => {
    const fp = generateProceduralPlayer(nextYear, { forcedAge: getRandomInt(22, 30) });
    return {
      id: `fa_${nextYear}_${idx}`,
      playerName: fp.name,
      age: fp.age,
      position: fp.position,
      ovr: fp.ovr,
      potential: fp.potential,
      daysWithoutClub: getRandomInt(15, 60),
      fitnessLevel: getRandomInt(78, 92),
      demandedWage: Math.max(8, Math.round(fp.ovr * 0.45)),
      lastClub: fp.club.name,
      trialOffersCount: getRandomInt(1, 3),
      marketReputation: fp.ovr,
    };
  });

  const promoHighlights = promoRelMovements
    .filter((m) => m.direction === "PROMOTED")
    .slice(0, 6)
    .map((m) => `${m.clubName} (→ ${m.toLeague})`);
  const relHighlights = promoRelMovements
    .filter((m) => m.direction === "RELEGATED")
    .slice(0, 6)
    .map((m) => `${m.clubName} (→ ${m.toLeague})`);

  const promoCount = promoRelMovements.filter((m) => m.direction === "PROMOTED").length;
  const relCount = promoRelMovements.filter((m) => m.direction === "RELEGATED").length;

  const newInboxItems: AgentInboxItem[] = [
    ...retirementMessages,
    ...(promoRelMovements.length > 0
      ? [
          {
            id: makeUniqueId("inbox_pyramid_moves"),
            date: `1 July ${nextYear}`,
            sender: "Global Competitions Desk",
            senderRole: "Pyramid Roundup",
            subject: `Official Promotion & Relegation Movements (${nextYear}/${String(nextYear + 1).slice(-2)})`,
            body: `Across global leagues, ${promoCount} clubs earned promotion while ${relCount} dropped a division.\n\nNotable Promotions: ${promoHighlights.join(", ") || "None"}.\nNotable Relegations: ${relHighlights.join(", ") || "None"}.\n\nRelegated clubs often trigger release clauses or cut wage bills—ideal opportunities for proactive transfers.`,
            type: "NEWS" as const,
            isRead: false,
          },
        ]
      : []),
    {
      id: makeUniqueId("inbox_season_review"),
      date: `1 July ${nextYear}`,
      sender: "Financial Director",
      senderRole: "Agency Operations",
      subject: `Annual Financial & Performance Statement (${currentYear}/${String(nextYear).slice(-2)})`,
      body: `Annual Agency Earnings: €${(totalEarningsThisSeason / 1000000).toFixed(2)}M. Net balance after staff salaries & office leases: €${(newFunds / 1000000).toFixed(2)}M.\n\nAgency Valuation: €${financials.agencyValuation}M (Global Ranking #${globalRanking}). Your clients contributed a combined ${totalGoals} goals, ${totalAssists} assists, and won ${trophiesWonByClients.length} major silverware.`,
      type: "NEWS",
      isRead: false,
    },
  ];

  const reviewData: AgentSeasonReviewData = {
    year: currentYear,
    agencyEarnings: Math.round(totalEarningsThisSeason),
    totalClientGoals: totalGoals,
    totalClientAssists: totalAssists,
    totalClientCleanSheets: totalCleanSheets,
    trophiesWonByClients,
    awardsWonByClients,
    topPerformingClient: topPerformer,
    biggestBreakthrough,
    notableTransfers,
    clientMoraleSummary: {
      loyal: activeUpdatedClients.filter((c) => c.relationshipStatus === "Loyal" || c.relationshipStatus === "Lifelong").length,
      content: activeUpdatedClients.filter((c) => c.relationshipStatus === "Content").length,
      unhappy: activeUpdatedClients.filter((c) => c.relationshipStatus === "Dissatisfied" || c.relationshipStatus === "Questioning").length,
    },
    newWonderkidsDiscovered: newProspects.filter((p) => p.isWonderkid).length,
    ballonDorWinner: bDorWinnerPodium,
    ballonDorTop5: bDorTop5,
    goldenBoyWinner,
    europeanGoldenShoeWinner,
  };

  const updatedSave: AgentCareerSave = {
    ...state,
    currentYear: nextYear,
    currentMonth: 7,
    currentDay: 1,
    dateString: `1 July ${nextYear}`,
    actionPoints: state.maxActionPoints || 3,
    transferWindowPhase: "OPENING",
    transferWindowDaysRemaining: 61,
    transferWindowStatus: "OPEN_SUMMER",
    deadlineDayHoursRemaining: 12,
    updatedAt: Date.now(),
    agent: updatedAgentState,
    clients: prunedClients,
    staff: progressedStaff,
    regionalOffices: state.regionalOffices || generateInitialRegionalOffices(nextYear),
    formerClients: allFormerClients.slice(0, 80),
    poachingAlerts,
    achievements: updatedAchievements,
    agencyRecords: updatedRecords,
    financials,
    scoutedProspects: [...newProspects, ...agedExistingProspects].slice(0, 850),
    clubProfiles: refreshedClubs,
    calendarEvents: refreshedCalendar,
    upcomingMatches: refreshedMatches,
    worldSchedule: nextSeasonSchedule,
    leagueStandings: nextSeasonSchedule.standings,
    transferOffers: refreshedOffers,
    transferRumors: refreshedRumors,
    freeAgents: refreshedFreeAgents,
    inbox: [...newInboxItems, ...(state.inbox || []).slice(0, 45)],
    inboxMessages: (state.inboxMessages || []).slice(0, 45),
    historicalTransfers: (state.historicalTransfers || []).slice(0, 80),
    worldTransferFeed: (state.worldTransferFeed || []).slice(0, 50),
    mediaLeaks: (state.mediaLeaks || []).slice(0, 25),
    rivalAgents: updatedRivals,
    pendingDilemmas: newDilemmas,
    rawWonderkids: newRawWonderkids,
    transferDominoes: newTransferDominoes,
    swapDeals: newSwapDeals,
    clientCrises: newClientCrises,
    agencyHistory: [
      ...state.agencyHistory.slice(-50),
      {
        year: currentYear,
        funds: newFunds,
        commissionsEarned: Math.round(totalEarningsThisSeason),
        clientsCount: activeUpdatedClients.length,
        totalWagesNegotiated: activeUpdatedClients.reduce((acc, c) => acc + c.salary * 52, 0),
        transferSpendNegotiated: 0,
        trophiesWon: trophiesWonByClients.length,
        ballonDorsWon: awardsWonByClients.filter((a) => a.award === "Ballon d'Or").length,
        notableEvents: [
          `Season concluded with €${(totalEarningsThisSeason / 1000000).toFixed(2)}M in agency revenues (Net Funds: €${(newFunds / 1000000).toFixed(2)}M).`,
          ...(currentCareerStats.totalCommissionsEarned < 1000 && (tempStats.totalCommissionsEarned) >= 1000 ? ["ACHIEVEMENT: First Million Euro Deal!"] : []),
          ...(currentCareerStats.ballonDorsWon === 0 && awardsWonByClients.some(a => a.award === "Ballon d'Or") ? ["ACHIEVEMENT: First Ballon d'Or Client!"] : []),
          ...(currentCareerStats.totalTrophiesWon === 0 && trophiesWonByClients.length > 0 ? ["ACHIEVEMENT: First Major Trophy won by a client!"] : []),
          ...(trophiesWonByClients.some(t => t.trophy.includes("Champions League")) && !state.agencyHistory.some(h => h.notableEvents.some(e => e.includes("First Champions League"))) ? ["ACHIEVEMENT: First Champions League Winner!"] : []),
          ...trophiesWonByClients.map((t) => `${t.clientName} won the ${t.trophy} with ${t.club}.`),
          ...awardsWonByClients.map((a) => `${a.clientName} won the prestigious ${a.award}!`),
        ],
      },
    ],
    seasonReviewData: reviewData,
  };

  return {
    updatedState: updatedSave,
    reviewData,
  };
}

export interface PitchRepresentationResult {
  success: boolean;
  canCounter?: boolean;
  counterDemands?: {
    maxCommission: number;
    requiredPromise?: string;
    signingIncentiveNeeded?: number;
    reason: string;
  };
  trust: number;
  playerResponse: string;
  rejectionReason?: string;
  newClient?: AgentClient;
}

// Representation Pitching Logic with Agency Tier Verification & Deep Negotiation Dynamics
export function pitchPlayerRepresentation(
  prospect: ScoutedProspect,
  agent: AgentProfileState,
  pitchType: "SPORTING" | "FINANCIAL" | "BRAND" | "MENTORSHIP",
  commissionPercent: number,
  promise: string,
  signingIncentive: number = 0,
  currentYear: number = 2026
): PitchRepresentationResult {
  const reqTier = prospect.requiredTier || "LOCAL";
  const agentTierRank = AGENCY_TIER_RANK[agent.agencyTier] || 1;
  const reqTierRank = AGENCY_TIER_RANK[reqTier] || 1;
  const minRepReq = prospect.minimumReputation || 10;

  // 1. HARD LICENSE TIER & REPUTATION GATE
  if (agentTierRank < reqTierRank) {
    const tierNames: Record<string, string> = {
      LOCAL: "Local Boutique License",
      NATIONAL: "National FA License",
      CONTINENTAL: "UEFA Continental License",
      GLOBAL_ELITE: "FIFA Global Super Agency License",
    };
    return {
      success: false,
      canCounter: false,
      trust: 0,
      rejectionReason: "AGENCY_TIER_INSUFFICIENT",
      playerResponse: `"My sporting profile and valuation (€${prospect.marketValue}M) require an agency holding at least a ${tierNames[reqTier]} (min. ${minRepReq} Reputation). Your agency holds a ${tierNames[agent.agencyTier]}. Earn your accreditation and track record first."`,
    };
  }

  if ((agent.reputation || 0) < Math.max(0, minRepReq - 8)) {
    return {
      success: false,
      canCounter: false,
      trust: 0,
      rejectionReason: "REPUTATION_TOO_LOW",
      playerResponse: `"Your agency's industry reputation (${agent.reputation}/100) isn't established enough yet for a move of my caliber (expecting ~${minRepReq}+ Rep). Come back once you've closed bigger deals."`,
    };
  }

  const tierSpec = LICENSE_TIER_SPECS[agent.agencyTier] || LICENSE_TIER_SPECS.LOCAL;
  if (commissionPercent > tierSpec.commissionCap) {
    return {
      success: false,
      canCounter: false,
      trust: 0,
      rejectionReason: "COMMISSION_CAP_EXCEEDED",
      playerResponse: `"FIFA regulations cap your ${tierSpec.name} at ${tierSpec.commissionCap}% commission. Requesting ${commissionPercent}% violates FFAR limits."`,
    };
  }

  let score = 34; // Harder hardcore baseline

  // Base willingness to sign
  const baseWillingness = prospect.willingnessToSign || (prospect.currentAgentName ? 34 : 58);
  score += (baseWillingness - 50) * 0.42;

  // Agent reputation vs prospect minimum demand
  const repDiff = (agent.reputation || 15) - minRepReq;
  score += Math.max(-18, Math.min(22, repDiff * 0.55));

  // Deep Fog-of-War scouting preparation bonus/penalty: pitching blind (Stage 1) hurts credibility!
  if (prospect.reportLevel === 3) score += 10;
  else if (prospect.reportLevel === 2) score += 3;
  else score -= 11;

  // Commission effect (strict modern market standards)
  if (commissionPercent > 10) {
    score -= (commissionPercent - 10) * 8;
  } else if (commissionPercent <= 6) {
    score += (7 - commissionPercent) * 5;
  } else if (commissionPercent <= 8) {
    score += 3;
  }

  // Signing Incentive / Family Support
  if (signingIncentive > 0) {
    const benchmark = Math.max(15000, prospect.marketValue * 16000);
    const bonusBonus = Math.min(20, (signingIncentive / benchmark) * 18);
    score += bonusBonus;
  }

  // Agency upgrades boost
  if (agent.upgrades) {
    score += (agent.upgrades.recruitment || 1) * 2.2;
    if (pitchType === "BRAND") score += (agent.upgrades.marketing || 1) * 2.5;
    if (pitchType === "FINANCIAL") score += (agent.upgrades.legal || 1) * 2.5;
    if (pitchType === "SPORTING") score += (agent.upgrades.analytics || 1) * 2.5;
  }

  // Background perks
  const bg = String(agent.background || "");
  if (bg === "FORMER_PLAYER" || bg === "EX_PLAYER") score += 7;
  if (bg === "SCOUT" && prospect.isWonderkid) score += 10;
  if (bg === "LAWYER_BUSINESS" && pitchType === "FINANCIAL") score += 9;
  if (bg === "FINANCIER") score -= 6; // Players skeptical of pure financiers early

  // Personality fit & mismatch penalties
  const personality = prospect.personality || "Balanced";
  if (personality === "Ambitious") {
    if (pitchType === "SPORTING" || pitchType === "BRAND") score += 11;
    else if (pitchType === "MENTORSHIP") score -= 8;
  } else if (personality === "Professional") {
    if (pitchType === "SPORTING" || pitchType === "MENTORSHIP") score += 12;
    else if (pitchType === "BRAND") score -= 6;
  } else if (personality === "Loyalist") {
    if (pitchType === "MENTORSHIP" || pitchType === "SPORTING") score += 13;
    else if (pitchType === "FINANCIAL") score -= 11;
  } else if (personality === "Money-Motivated" || personality === "Showboat") {
    if (pitchType === "FINANCIAL" || pitchType === "BRAND") score += 14;
    else if (pitchType === "MENTORSHIP") score -= 10;
  }

  // Entourage friction if demanding family wasn't offered upfront incentive
  if (prospect.entourageProfile?.includes("Demanding Father") && signingIncentive < 20000) {
    score -= 10;
  }

  // Promise resonance
  if (promise && promise.length > 5) {
    score += 5;
  }

  // Rival agent resistance & active rival bidding pressure
  if (prospect.currentAgentName) {
    score -= 26;
  }
  if (prospect.rivalBidPressure) {
    const rivalDrag = Math.round((prospect.rivalBidPressure.offerStrength - 55) * 0.45);
    score -= Math.max(8, rivalDrag);
  }

  // Final evaluation (tougher thresholds!)
  const isDirectSuccess = score >= 68;
  const isCloseCounter = score >= 50 && score < 68;

  if (isDirectSuccess) {
    // Slower earned trust: new clients begin cautious/proving (40–56 Trust) instead of 70–95!
    const initialTrust = Math.min(58, Math.max(38, Math.round(36 + (score - 55) * 0.65)));
    const newClient: AgentClient = {
      id: nextAgentUid(`client_${prospect.id}`),
      name: prospect.name,
      nationality: prospect.nationality,
      birthYear: prospect.birthYear || (currentYear - prospect.age),
      age: prospect.age,
      height: prospect.height || 182,
      weight: prospect.weight || 76,
      position: prospect.position,
      preferredFoot: prospect.preferredFoot || "Right",
      club: prospect.club,
      contract: prospect.contract || {
        wage: prospect.salary || 15,
        yearsLeft: 3,
        totalYears: 3,
        releaseClause: Math.round(prospect.marketValue * 2.2),
        squadRole: "Crucial Starter",
        signingBonus: 10,
        goalBonus: 2,
        assistBonus: 1,
        cleanSheetBonus: 1,
        trophyBonus: 10,
        loyaltyBonus: 5,
      },
      salary: prospect.salary || 15,
      marketValue: prospect.marketValue,
      attributes: prospect.attributes,
      ovr: prospect.actualOvr || prospect.estimatedOvr,
      potential: prospect.actualPotential || prospect.estimatedPotentialMax,
      peakAge: 27,
      retireAge: prospect.position === "GK" ? 38 : 36,
      personality: prospect.personality as any,
      playingStyle: prospect.playingStyle,
      careerGoals: [
        "Win Major Silverware",
        pitchType === "FINANCIAL" ? "Maximize Weekly Wages & Signing Bonuses" : "Reach Champions League Football"
      ],
      trustWithAgent: initialTrust,
      trustStage: getTrustStage(initialTrust),
      emotionalState: "Focused",
      personalityTraits: generatePlayerPersonalityTraits(prospect.personality, prospect.position, prospect.age),
      happiness: 66,
      relationshipStatus: "Content",
      promises: promise ? [
        {
          id: nextAgentUid("prom"),
          type: promise.toUpperCase().replace(/\s+/g, "_").slice(0, 24),
          targetYear: currentYear + 2,
          status: "PENDING",
        }
      ] : [],
      form: "good",
      seasons: [],
      transferHistory: [],
      injuryHistory: [],
      trophyCabinet: [],
      awardsWon: [],
      endorsements: [],
      developmentPlan: "BALANCED",
      isRealPlayer: prospect.isRealPlayer || false,
      discoveredYear: currentYear,
      signedWithAgentYear: currentYear,
      agentCommissionCut: Math.min(commissionPercent, tierSpec.commissionCap),
      status: "ACTIVE",
      lastSeasonGrowthDelta: 0,
      growthHistory: [],
      hiddenDevArchetype: prospect.hiddenDevArchetype || "STEADY",
      hiddenBustRisk: prospect.hiddenBustRisk || "MODERATE",
      entourageProfile: prospect.entourageProfile,
      clientStory: `Signed via ${pitchType.toLowerCase()} pitch (${commissionPercent}% commission). Relationship is still in the proving stage.`,
      currentGoal: `Establish key role at ${prospect.club.name} and prove your agency can deliver real career progress.`,
    };

    return {
      success: true,
      canCounter: false,
      trust: newClient.trustWithAgent,
      playerResponse: `"Your pitch convinced me to give your agency a chance—especially the concrete roadmap you laid out. My circle will watch closely over the next two windows to see if you deliver on your word."`,
      newClient,
    };
  } else if (isCloseCounter) {
    const desiredCommission = Math.max(4, Math.min(commissionPercent - 2, tierSpec.commissionCap - 1, 7));
    const rivalNote = prospect.rivalBidPressure
      ? `${prospect.rivalBidPressure.rivalAgencyName} is actively pushing an aggressive rival package.`
      : "";
    const counterReason = commissionPercent > 8
      ? `A ${commissionPercent}% agency cut is too steep when established rivals are offering lower cuts. ${rivalNote}`
      : `My family needs a stronger upfront commitment and clear playing-time guarantee. ${rivalNote}`;

    return {
      success: false,
      canCounter: true,
      trust: 0,
      rejectionReason: "COUNTER_OFFER_REQUIRED",
      counterDemands: {
        maxCommission: desiredCommission,
        requiredPromise: "Guarantee first-team pathway and structured career progression within 2 seasons",
        signingIncentiveNeeded: Math.max(18000, Math.round(prospect.marketValue * 7500)),
        reason: counterReason.trim(),
      },
      playerResponse: `"We're not convinced yet. ${counterReason.trim()} Cap commission at ${desiredCommission}% and back your words with a real commitment if you want us to sign."`,
    };
  } else {
    const blindNote = prospect.reportLevel === 1
      ? " It also felt like you barely knew my game or family situation."
      : "";
    return {
      success: false,
      canCounter: false,
      trust: 0,
      rejectionReason: "OUTRIGHT_REJECTION",
      playerResponse: `"Thank you for meeting, but your proposal fell well short of rival offers on the table.${blindNote} I will not be signing with your agency right now."`,
    };
  }
}

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

// Advance simulation time by days, weeks, or months
export function advanceAgentTime(
  state: AgentCareerSave,
  daysToAdvance: number,
  options?: { deferPersist?: boolean; deferWorldSync?: boolean },
): {
  updatedState: AgentCareerSave;
  notifications: string[];
} {
  let day = state.currentDay || 1;
  let month = state.currentMonth || 7;
  let year = state.currentYear;
  let funds = state.agent.funds;
  const notifications: string[] = [];
  let monthsPassed = 0;

  for (let i = 0; i < daysToAdvance; i++) {
    day++;
    const isLeapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
    const maxDays = month === 2 && isLeapYear ? 29 : DAYS_IN_MONTH[month - 1];
    if (day > maxDays) {
      day = 1;
      month++;
      monthsPassed++;
      if (month > 12) {
        month = 1;
        year++;
      }
    }
  }

  const dateString = `${day} ${MONTH_NAMES[month - 1]} ${year}`;

  let updatedFinancialLedger = [...(state.financialLedger || [])];

  // Monthly financials processing (supports Independent, Small Agency Employee, and Agency Owner/Director)
  if (monthsPassed > 0) {
    const isEmployed =
      state.agent.employerAgency && state.agent.employerAgency.status === "EMPLOYED";
    const isAgencyActive = state.agent.agencyUnlocked !== false;
    let monthlyIncome = 0;
    let monthlyExpenses = 0;

    if (isEmployed && state.agent.employerAgency) {
      const salary = state.agent.employerAgency.monthlySalary || 3200;
      monthlyIncome += salary;
      const shareRatio = (state.agent.employerAgency.commissionSharePercent || 22) / 100;
      state.clients.forEach((c) => {
        if (c.status === "ACTIVE") {
          const weeklyComm = c.salary * 1000 * ((c.agentCommissionCut || 7) / 100) * shareRatio;
          monthlyIncome += Math.round(weeklyComm * 4.33);
        }
      });
      monthlyExpenses += 450; // Personal travel/licensing
      updatedFinancialLedger.unshift({
        id: nextAgentUid("ledger_sal"),
        date: dateString,
        category: "SALARY",
        label: `Monthly Salary & Split (${state.agent.employerAgency.agencyName})`,
        amount: monthlyIncome * monthsPassed,
      });
    } else if (!isAgencyActive) {
      // Independent Agent: retains full client commissions and pays personal business expenses only
      state.clients.forEach((c) => {
        if (c.status === "ACTIVE") {
          const weeklyComm = c.salary * 1000 * ((c.agentCommissionCut || 7) / 100);
          monthlyIncome += Math.round(weeklyComm * 4.33);
          c.endorsements?.forEach((e) => {
            monthlyIncome += Math.round(((e.annualValue * 1000) / 12) * (e.agencyCutPercent / 100));
          });
        }
      });
      monthlyExpenses += state.agent.monthlyPersonalExpenses || 1200;
      if (monthlyIncome > 0) {
        updatedFinancialLedger.unshift({
          id: nextAgentUid("ledger_comm"),
          date: dateString,
          category: "WAGE_COMMISSION",
          label: `Client Representation Commissions (${MONTH_NAMES[month - 1]})`,
          amount: monthlyIncome * monthsPassed,
        });
      }
      updatedFinancialLedger.unshift({
        id: nextAgentUid("ledger_exp"),
        date: dateString,
        category: "OPERATING_EXPENSE",
        label: `Independent Agent Operating & Travel Costs`,
        amount: -(monthlyExpenses * monthsPassed),
      });
    } else {
      // Agency Founder / Established Agent / Agency Director
      state.clients.forEach((c) => {
        if (c.status === "ACTIVE") {
          const weeklyComm = c.salary * 1000 * ((c.agentCommissionCut || 10) / 100);
          monthlyIncome += Math.round(weeklyComm * 4.33);
          c.endorsements?.forEach((e) => {
            monthlyIncome += Math.round(((e.annualValue * 1000) / 12) * (e.agencyCutPercent / 100));
          });
        }
      });

      monthlyExpenses = computeSharedMonthlyAgencyExpenses(state);

      if (monthlyIncome > 0) {
        updatedFinancialLedger.unshift({
          id: nextAgentUid("ledger_rev"),
          date: dateString,
          category: "WAGE_COMMISSION",
          label: `Monthly Agency Client Commissions (${MONTH_NAMES[month - 1]})`,
          amount: monthlyIncome * monthsPassed,
        });
      }
      if (monthlyExpenses > 0) {
        updatedFinancialLedger.unshift({
          id: nextAgentUid("ledger_pay"),
          date: dateString,
          category: "STAFF_PAYROLL",
          label: `Monthly Staff, Office & Operations Overhead`,
          amount: -(monthlyExpenses * monthsPassed),
        });
      }
    }

    const totalIncome = monthlyIncome * monthsPassed;
    const totalExpenses = monthlyExpenses * monthsPassed;
    const netCashflow = totalIncome - totalExpenses;
    funds = Math.round(funds + netCashflow);
    updatedFinancialLedger = updatedFinancialLedger.slice(0, 60);

    notifications.push(
      `Monthly Statement (${MONTH_NAMES[month - 1]} ${year}): Income €${totalIncome.toLocaleString()} | Expenses €${totalExpenses.toLocaleString()} | Net ${netCashflow >= 0 ? "+" : ""}€${netCashflow.toLocaleString()}`
    );
    if (funds < -100000) {
      notifications.push(
        `INSOLVENCY WARNING: Agency balance dropped to -€${Math.abs(funds).toLocaleString()}. Cut expenses or finalize deals immediately to avoid license sanctions.`
      );
    } else if (funds < 0) {
      notifications.push(
        `Overdraft Alert: Agency cash balance is negative (-€${Math.abs(funds).toLocaleString()}).`
      );
    }
  }

  // Advance Shared Canonical World & double round-robin schedules cleanly up to the new calendar date
  const universeId = state.sharedUniverseId || DEFAULT_SHARED_UNIVERSE_ID;
  const clientLeagues = new Set((state.clients || []).map((c) => c.club?.league).filter(Boolean));
  const sharedAdvance = advanceSharedWorld(
    universeId,
    { year, month, day },
    {
      priorityLeagues: clientLeagues,
      focusPlayerIds: (state.clients || []).map((c) => c.databasePlayerId || c.id).filter(Boolean),
      sourceMode: "AGENT",
      deferPersist: options?.deferPersist,
    },
  );
  const hasExistingSchedule = Boolean(
    state.worldSchedule && Object.keys(state.worldSchedule.fixturesByLeague || {}).length > 0,
  );
  let nextWorldSchedule: LeagueSeasonSchedule;
  if (options?.deferWorldSync && hasExistingSchedule && !sharedAdvance.seasonDigest && state.worldSchedule) {
    nextWorldSchedule = state.worldSchedule;
  } else {
    const canonicalSchedule = sharedSnapshotToLeagueSchedule(sharedAdvance.world);
    if (Object.keys(canonicalSchedule.fixturesByLeague).length > 0) {
      nextWorldSchedule = canonicalSchedule;
    } else {
      const baseSchedule = hydrateOrBuildAgentWorldSchedule(year, month, day, state.worldSchedule);
      nextWorldSchedule = simulateScheduledMatchdaysUpToDate(baseSchedule, { year, month, day }).schedule;
    }
  }

  // Build quick lookup of simulated schedule results by fixture ID so client matches & league tables stay 100% synced
  const scheduledResultById = new Map<string, { homeGoals: number; awayGoals: number; homeXG?: number; awayXG?: number }>();
  for (const list of Object.values(nextWorldSchedule.fixturesByLeague)) {
    for (const sf of list) {
      if (sf.played && typeof sf.homeGoals === "number" && typeof sf.awayGoals === "number") {
        scheduledResultById.set(sf.id, {
          homeGoals: sf.homeGoals,
          awayGoals: sf.awayGoals,
          homeXG: sf.homeXG,
          awayXG: sf.awayXG,
        });
      }
    }
  }

  // Simulate realistic layered automated match results for unattended matches up to the new date
  const simulatedMatches = (state.upcomingMatches || []).map((m) => {
    if (
      !m.attended &&
      !m.matchResult &&
      (m.year < year || (m.year === year && m.month < month) || (m.year === year && m.month === month && m.day <= day))
    ) {
      const featuredClient = (state.clients || []).find((c) => c.id === m.featuredClientId);
      const authFix = getOrCommitAuthoritativeFixture(
        universeId,
        {
          fixtureId: m.scheduleFixtureId,
          league: m.competition,
          homeClub: m.homeClubName,
          awayClub: m.awayClubName,
          date: { year: m.year, month: m.month, day: m.day },
        },
        { deferPersist: options?.deferPersist },
      );
      const schedRes = authFix && typeof authFix.homeGoals === "number" && typeof authFix.awayGoals === "number"
        ? { homeGoals: authFix.homeGoals, awayGoals: authFix.awayGoals, homeXG: authFix.homeXG, awayXG: authFix.awayXG }
        : m.scheduleFixtureId
          ? scheduledResultById.get(m.scheduleFixtureId)
          : undefined;
      const sim = simulateRealisticMatch(
        m,
        featuredClient,
        state.clubProfiles || [],
        undefined,
        schedRes ? { home: schedRes.homeGoals, away: schedRes.awayGoals } : undefined,
        state.clients || [],
      );
      const homeScore = schedRes ? schedRes.homeGoals : sim.homeScore;
      const awayScore = schedRes ? schedRes.awayGoals : sim.awayScore;
      const homeXG = schedRes?.homeXG ?? sim.homeXG;
      const awayXG = schedRes?.awayXG ?? sim.awayXG;

      if (!schedRes && m.scheduleFixtureId) {
        nextWorldSchedule = commitAttendedResultToSchedule(
          nextWorldSchedule,
          m.competition,
          m.homeClubName,
          m.awayClubName,
          homeScore,
          awayScore,
          homeXG,
          awayXG,
          m.scheduleFixtureId
        );
      }

      return {
        ...m,
        matchResult: {
          homeScore,
          awayScore,
          homeXG,
          awayXG,
          clientRating: sim.clientRating,
          clientGoals: sim.clientGoals,
          clientAssists: sim.clientAssists,
          clientKeyStatLabel: sim.clientKeyStatLabel,
          clientKeyStatValue: sim.clientKeyStatValue,
          cleanSheet: sim.cleanSheet,
          shots: sim.shots,
          shotsOnTarget: sim.shotsOnTarget,
          passAccuracy: sim.passAccuracy,
          keyPasses: sim.keyPasses,
          dribbles: sim.dribbles,
          tackles: sim.tackles,
          interceptions: sim.interceptions,
          saves: sim.saves,
          clientXG: sim.clientXG,
          clientXA: sim.clientXA,
          managerStyle: sim.managerStyle,
          homeFormation: sim.homeFormation,
          awayFormation: sim.awayFormation,
          homePossession: sim.homePossession,
          awayPossession: sim.awayPossession,
          homeShots: sim.homeShots,
          awayShots: sim.awayShots,
          homeShotsOnTarget: sim.homeShotsOnTarget,
          awayShotsOnTarget: sim.awayShotsOnTarget,
          homePassAccuracy: sim.homePassAccuracy,
          awayPassAccuracy: sim.awayPassAccuracy,
          homeTackles: sim.homeTackles,
          awayTackles: sim.awayTackles,
          manOfTheMatchName: sim.manOfTheMatchName,
          summaryText: sim.summaryText,
        },
      };
    }
    return m;
  });

  // Automatically replenish authentic upcoming fixtures as the season calendar moves forward
  const updatedMatches = replenishUpcomingMatches(
    simulatedMatches,
    state.clients || [],
    year,
    month,
    day,
    state.clubProfiles || [],
    nextWorldSchedule
  );

  // Transfer Window Logic
  let windowPhase: any = "PRE_WINDOW";
  let windowDaysRemaining = 0;
  
  if (month === 7 || month === 8) {
    // Summer window
    const totalDaysInSummer = 31 + 31; // July + August
    const daysPassedInSummer = (month === 7 ? day : 31 + day);
    windowDaysRemaining = totalDaysInSummer - daysPassedInSummer;

    if (month === 7 && day < 15) windowPhase = "OPENING";
    else if ((month === 7 && day >= 15) || (month === 8 && day < 24)) windowPhase = "MID_WINDOW";
    else if (month === 8 && day >= 24 && day < 31) windowPhase = "DEADLINE_WEEK";
    else if (month === 8 && day === 31) windowPhase = "DEADLINE_DAY";
  } else if (month === 1) {
    // Winter window
    windowDaysRemaining = 31 - day;
    if (day < 10) windowPhase = "OPENING";
    else if (day >= 10 && day < 25) windowPhase = "MID_WINDOW";
    else if (day >= 25 && day < 31) windowPhase = "DEADLINE_WEEK";
    else if (day === 31) windowPhase = "DEADLINE_DAY";
  } else if ((month === 9 && day < 7) || (month === 2 && day < 7)) {
    windowPhase = "POST_WINDOW";
  } else {
    windowPhase = "PRE_WINDOW";
  }

  // Generate Inbox Messages for Window Transitions
  let inboxMessages = [...(state.inboxMessages || [])];
  
  if (state.transferWindowPhase !== windowPhase) {
    if (windowPhase === "OPENING") {
      inboxMessages.unshift({
        id: `msg_window_open_${year}_${month}`,
        date: dateString,
        sender: "FIFA Transfer Office",
        category: "TRANSFER",
        subject: "Transfer Window is Now OPEN",
        body: "The transfer window has officially opened. Clubs can now register new players and finalize agreements. We expect a busy period ahead.",
        priority: "IMPORTANT",
        isRead: false,
      });
      notifications.push("The Transfer Window has opened!");
    } else if (windowPhase === "DEADLINE_WEEK") {
      inboxMessages.unshift({
        id: `msg_window_dlweek_${year}_${month}`,
        date: dateString,
        sender: "Sky Sports Transfer Wire",
        category: "TRANSFER",
        subject: "Deadline Week Approaching",
        body: "We are entering the final week of the transfer window. Panic buys, last-minute negotiations, and collapsed deals are expected as clubs scramble to finish their business.",
        priority: "IMPORTANT",
        isRead: false,
      });
      notifications.push("Deadline week has begun.");
    } else if (windowPhase === "DEADLINE_DAY") {
      inboxMessages.unshift({
        id: `msg_window_dlday_${year}_${month}`,
        date: dateString,
        sender: "Agency Assistants",
        category: "TRANSFER",
        subject: "DEADLINE DAY HAS ARRIVED",
        body: "It's deadline day. Keep your phone on. We have 24 hours to finalize any remaining deals before the window slams shut.",
        priority: "URGENT",
        isRead: false,
      });
      notifications.push("DEADLINE DAY is here!");
    } else if (windowPhase === "POST_WINDOW") {
      inboxMessages.unshift({
        id: `msg_window_closed_${year}_${month}`,
        date: dateString,
        sender: "FIFA Transfer Office",
        category: "TRANSFER",
        subject: "Transfer Window CLOSED",
        body: "The transfer window is now officially closed. No further permanent transfers can be registered until the next window opens. Free agents may still be signed.",
        priority: "NORMAL",
        isRead: false,
      });
    }
  }

  // Sync TransferWindowStatus alongside TransferWindowPhase
  let windowStatus: AgentCareerSave["transferWindowStatus"] = "CLOSED";
  if (windowPhase === "DEADLINE_DAY") {
    windowStatus = "DEADLINE_DAY";
  } else if (month === 7 || month === 8) {
    windowStatus = "OPEN_SUMMER";
  } else if (month === 1) {
    windowStatus = "OPEN_WINTER";
  } else {
    windowStatus = "CLOSED";
  }

  // Progress active scout mission assignments as days advance and deliver reports on completion
  let updatedProspects = [...(state.scoutedProspects || [])];
  let updatedScoutingHistory = [...(state.scoutingHistory || [])];
  const recruitUpgrade = state.agent.departmentUpgrades?.recruitment || state.agent.upgrades?.recruitment || 1;
  const existingProspectNames = new Set(updatedProspects.map((p) => p.name.toLowerCase()));

  const updatedScouts = (state.scouts || []).map((sc) => {
    if (!sc.currentAssignment) return sc;
    const rem = Math.max(0, (sc.currentAssignment.daysRemaining || 0) - daysToAdvance);
    const dur = Math.max(1, sc.currentAssignment.durationDays || 14);
    if (rem === 0) {
      const assignment = sc.currentAssignment;
      const numDiscoveries = Math.min(3, 1 + (sc.experience >= 7 ? 1 : 0) + (recruitUpgrade >= 3 ? 1 : 0));
      const newlyFound: ScoutedProspect[] = [];
      for (let i = 0; i < numDiscoveries; i++) {
        const prospect = generateRealisticProspect(
          sc,
          assignment.region || sc.region,
          assignment.focus || "YOUTH_WONDERKIDS",
          assignment.targetPosition || "ANY",
          assignment.targetAgeMin || 15,
          assignment.targetAgeMax || 20,
          year
        );
        if (!existingProspectNames.has(prospect.name.toLowerCase())) {
          existingProspectNames.add(prospect.name.toLowerCase());
          newlyFound.push(prospect);
        }
      }

      if (newlyFound.length > 0) {
        updatedProspects = [...newlyFound, ...updatedProspects].slice(0, 850);
        const topFind = newlyFound.reduce((best, p) => (p.actualPotential > best.actualPotential ? p : best), newlyFound[0]);
        newlyFound.forEach((p, idx) => {
          updatedScoutingHistory.unshift({
            id: nextAgentUid(`hist_mission_${idx}_${sc.id}`),
            playerName: p.name,
            discoveredYear: year,
            discoveredAge: p.age,
            region: assignment.region || sc.region,
            scoutedRating: `${p.estimatedPotentialMin}-${p.estimatedPotentialMax} Potential (Stage ${p.reportLevel})`,
            actualPeakOvr: p.actualPotential,
            outcome: p.rarityTier === "Generational" ? "GENERATIONAL_SUCCESS" : p.rarityTier === "Elite" ? "ELITE_SIGNING" : "MODEST_PROFIT",
            agentDecision: `Discovered by ${sc.name} on ${String(assignment.region || sc.region).replace("_", " ")} assignment (${p.position}, Stage ${p.reportLevel} fog-of-war).`,
          });
        });
        updatedScoutingHistory = updatedScoutingHistory.slice(0, 60);

        inboxMessages.unshift({
          id: nextAgentUid(`msg_scout_done_${sc.id}`),
          date: dateString,
          sender: sc.name,
          category: "SCOUTING",
          subject: `Scouting Report Complete: ${newlyFound.length} Prospect${newlyFound.length > 1 ? "s" : ""} Found`,
          body: `${sc.name} has returned from ${String(assignment.region || sc.region).replace("_", " ")} with ${newlyFound.length} fresh Stage-1 dossier${newlyFound.length > 1 ? "s" : ""}. Highlight: ${topFind.name} (${topFind.position}, age ${topFind.age}, Initial Est. ${topFind.estimatedPotentialMin}-${topFind.estimatedPotentialMax}). Commission Stage 2/3 scouting before pitching to uncover true bust risk & entourage demands.`,
          priority: topFind.isWonderkid ? "IMPORTANT" : "NORMAL",
          isRead: false,
        });
        notifications.push(
          `Scout ${sc.name} completed assignment and filed ${newlyFound.length} new prospect dossier${newlyFound.length > 1 ? "s" : ""} (Highlight: ${topFind.name}).`
        );
      }

      return { ...sc, currentAssignment: undefined };
    }
    return {
      ...sc,
      currentAssignment: {
        ...sc.currentAssignment,
        daysRemaining: rem,
        progress: Math.min(99, Math.round(((dur - rem) / dur) * 100)),
      },
    };
  });

  // Progress paid multi-stage fog-of-war dossiers & rival super-agent countdowns on Scouted Prospects
  const bestScoutAccuracy = Math.max(
    5,
    ...(state.scouts || []).map((s) => s.accuracy || 6)
  );
  updatedProspects = updatedProspects.map((p) => {
    let nextP = { ...p };

    // A. Complete pending Stage 2 / Stage 3 scouting reports
    if (nextP.scoutingPending) {
      const remDays = nextP.scoutingPending.daysRemaining - daysToAdvance;
      if (remDays <= 0) {
        const targetLvl = nextP.scoutingPending.targetLevel;
        const fogged = computeFoggedEstimate(
          nextP.actualOvr,
          nextP.actualPotential,
          targetLvl,
          bestScoutAccuracy,
          nextP.scoutErrorOffset || 0
        );
        nextP = {
          ...nextP,
          reportLevel: targetLvl,
          estimatedOvr: fogged.estimatedOvr,
          estimatedPotentialMin: fogged.estimatedPotentialMin,
          estimatedPotentialMax: fogged.estimatedPotentialMax,
          scoutConfidence: fogged.scoutConfidence,
          scoutingPending: null,
        };
        inboxMessages.unshift({
          id: nextAgentUid(`msg_dossier_${nextP.id}`),
          date: dateString,
          sender: nextP.scoutingPending?.scoutName || "Scouting Desk",
          category: "SCOUTING",
          subject: `Stage ${targetLvl} Dossier Ready: ${nextP.name}`,
          body: `Multi-stage report completed for ${nextP.name} (${nextP.club?.name}). Updated rating: ~${fogged.estimatedOvr} OVR, Potential ${fogged.estimatedPotentialMin}-${fogged.estimatedPotentialMax} (${fogged.scoutConfidence}% confidence).${targetLvl === 3 ? ` True Bust Risk: ${nextP.hiddenBustRisk || "MODERATE"} • Entourage: ${nextP.entourageProfile || "Standard"}.` : ""}`,
          priority: targetLvl === 3 ? "IMPORTANT" : "NORMAL",
          isRead: false,
        });
        notifications.push(`Stage ${targetLvl} dossier unlocked for ${nextP.name}.`);
      } else {
        nextP = {
          ...nextP,
          scoutingPending: { ...nextP.scoutingPending, daysRemaining: remDays },
        };
      }
    }

    // B. Tick rival bidding countdowns on hot prospects
    if (nextP.rivalBidPressure && nextP.scoutStatus !== "SIGNED" && !nextP.currentAgentName) {
      const rem = nextP.rivalBidPressure.daysLeft - daysToAdvance;
      if (rem <= 0) {
        const rivalName = nextP.rivalBidPressure.rivalAgentName;
        const rivalAgency = nextP.rivalBidPressure.rivalAgencyName;
        nextP = {
          ...nextP,
          currentAgentName: rivalName,
          rivalBidPressure: null,
          willingnessToSign: Math.max(15, (nextP.willingnessToSign || 50) - 22),
        };
        if (nextP.isWonderkid) {
          updatedScoutingHistory.unshift({
            id: nextAgentUid(`hist_rival_p_${nextP.id}`),
            playerName: nextP.name,
            discoveredYear: year,
            discoveredAge: nextP.age,
            region: (nextP.regionKey === "EASTERN_EUROPE" ? "EUROPE" : nextP.regionKey || "EUROPE") as ScoutRegion,
            scoutedRating: `${nextP.estimatedPotentialMin}-${nextP.estimatedPotentialMax} Potential`,
            actualPeakOvr: nextP.actualPotential,
            outcome: "LOST_TO_RIVAL",
            agentDecision: `Hijacked by ${rivalName} (${rivalAgency}) while agency delayed signing.`,
          });
        }
      } else {
        nextP = {
          ...nextP,
          rivalBidPressure: { ...nextP.rivalBidPressure, daysLeft: rem },
        };
      }
    }

    return nextP;
  });

  // Progress pending scouting AND active rival super-agent bidding wars on Raw Academy Wonderkids!
  const updatedRawWonderkids = (state.rawWonderkids || []).map((wk) => {
    let nextWk = { ...wk };

    // A. Complete pending Stage 2/3 academy dossier
    if (nextWk.scoutingPending) {
      const remDays = nextWk.scoutingPending.daysRemaining - daysToAdvance;
      if (remDays <= 0) {
        const targetLvl = nextWk.scoutingPending.targetLevel;
        const truePot = nextWk.actualPotential || Math.round((nextWk.potentialMin + nextWk.potentialMax) / 2);
        const fogged = computeFoggedEstimate(nextWk.ovr, truePot, targetLvl, bestScoutAccuracy, 0);
        nextWk = {
          ...nextWk,
          reportLevel: targetLvl,
          potentialMin: fogged.estimatedPotentialMin,
          potentialMax: fogged.estimatedPotentialMax,
          scoutConfidence: fogged.scoutConfidence,
          scoutAccuracy: Math.min(98, fogged.scoutConfidence + 2),
          scoutingPending: null,
        };
        inboxMessages.unshift({
          id: nextAgentUid(`msg_wk_dossier_${nextWk.id}`),
          date: dateString,
          sender: "Academy Scouting Desk",
          category: "SCOUTING",
          subject: `Wonderkid Stage ${targetLvl} Report: ${nextWk.name}`,
          body: `Deep report filed on 16yo ${nextWk.name} (${nextWk.academyOrigin}). Potential narrowed to ${fogged.estimatedPotentialMin}-${fogged.estimatedPotentialMax} (${fogged.scoutConfidence}% confidence).${targetLvl === 3 ? ` Bust Risk: ${nextWk.hiddenBustRisk || "MODERATE"} • Entourage: ${nextWk.entourageProfile || "Family-Led"}.` : ""}`,
          priority: "IMPORTANT",
          isRead: false,
        });
        notifications.push(`Wonderkid Stage ${targetLvl} report completed for ${nextWk.name}.`);
      } else {
        nextWk = {
          ...nextWk,
          scoutingPending: { ...nextWk.scoutingPending, daysRemaining: remDays },
        };
      }
    }

    // B. Tick rival agents chasing this unrepresented wonderkid — rivals actually hijack them if timer hits 0!
    if (
      nextWk.unrepresented &&
      nextWk.representationPitchStatus !== "SIGNED" &&
      nextWk.representationPitchStatus !== "LOST_TO_RIVAL" &&
      nextWk.rivalAgentsChasing &&
      nextWk.rivalAgentsChasing.length > 0
    ) {
      let hijackedBy: { agentName: string; agencyName: string } | null = null;
      const tickedRivals = nextWk.rivalAgentsChasing.map((r) => {
        const newDays = r.daysLeft - daysToAdvance;
        if (newDays <= 0 && !hijackedBy) {
          hijackedBy = { agentName: r.agentName, agencyName: r.agencyName };
        }
        return { ...r, daysLeft: Math.max(0, newDays) };
      });

      if (hijackedBy) {
        const winner = hijackedBy as { agentName: string; agencyName: string };
        nextWk = {
          ...nextWk,
          unrepresented: false,
          representationPitchStatus: "LOST_TO_RIVAL",
          rivalAgentsChasing: tickedRivals,
        };
        updatedScoutingHistory.unshift({
          id: nextAgentUid(`hist_wk_lost_${nextWk.id}`),
          playerName: nextWk.name,
          discoveredYear: year,
          discoveredAge: nextWk.age,
          region: (nextWk.regionKey === "EASTERN_EUROPE" || nextWk.regionKey === "ASIA_NORTH_AMERICA" ? "EUROPE" : nextWk.regionKey) as ScoutRegion,
          scoutedRating: `${nextWk.potentialMin}-${nextWk.potentialMax} Potential`,
          actualPeakOvr: nextWk.actualPotential || nextWk.potentialMax,
          outcome: "LOST_TO_RIVAL",
          agentDecision: `Rival super-agent ${winner.agentName} (${winner.agencyName}) closed a deal with ${nextWk.name}'s family before you acted.`,
        });
        inboxMessages.unshift({
          id: nextAgentUid(`msg_wk_hijack_${nextWk.id}`),
          date: dateString,
          sender: "Global Agent Wire",
          category: "SCOUTING",
          subject: `Wonderkid Hijacked: ${nextWk.name} Signs with ${winner.agencyName}`,
          body: `${winner.agentName} (${winner.agencyName}) outmaneuvered the market and locked down ${nextWk.age}-year-old prodigy ${nextWk.name} (${nextWk.academyOrigin}). He is now off the unrepresented board.`,
          priority: "URGENT",
          isRead: false,
        });
        notifications.push(`${winner.agencyName} signed academy wonderkid ${nextWk.name} off the board!`);
      } else {
        nextWk = { ...nextWk, rivalAgentsChasing: tickedRivals };
      }
    }

    return nextWk;
  });

  // Process Pending Representation Approaches (2-5 day player deliberation cycle)
  let updatedClients = [...(state.clients || [])];
  let updatedRep = state.agent.reputation;
  let updatedPendingApproaches: PendingRepresentationApproach[] = [];
  let updatedTransferRumors = [...(state.transferRumors || [])];
  let updatedClubRels = { ...(state.agent.clubRelationships || {}) };

  (state.pendingApproaches || []).forEach((approach) => {
    if (approach.status !== "PENDING") {
      updatedPendingApproaches.push(approach);
      return;
    }
    const rem = approach.daysRemaining - daysToAdvance;
    if (rem > 0) {
      updatedPendingApproaches.push({ ...approach, daysRemaining: rem });
      return;
    }

    const prospect = updatedProspects.find((p) => p.id === approach.prospectId);
    const alreadySigned = updatedClients.some(
      (c) =>
        c.status === "ACTIVE" &&
        (c.databasePlayerId === approach.prospectId ||
          c.name.trim().toLowerCase() === approach.playerName.trim().toLowerCase())
    );

    if (!prospect || alreadySigned) {
      updatedPendingApproaches.push({
        ...approach,
        daysRemaining: 0,
        status: "REJECTED",
        decisionNotes: "Player is no longer available for a new representation mandate.",
      });
      return;
    }

    const roll = Math.random() * 100;
    if (roll <= approach.acceptanceProbability) {
      const agreement = createRepresentationAgreement({
        playerId: `client_${prospect.id}`,
        databasePlayerId: prospect.id,
        playerName: prospect.name,
        agencyName: state.agent.agencyName,
        signedDate: dateString,
        signedYear: year,
        durationYears: approach.proposedDurationYears,
        exclusive: approach.proposedExclusive,
        commissionPercent: approach.proposedCommissionPercent,
        servicesOffered: approach.proposedServices,
        terminationCondition: approach.terminationCondition,
      });

      const newClient = buildClientFromProspectWithAgreement(
        prospect,
        agreement,
        state.agent.agencyName,
        dateString,
        year,
        approach.promise
      );
      updatedClients = deduplicateClients([...updatedClients, newClient]);
      funds = Math.max(0, funds - (approach.signingBonus || 0));
      if (approach.signingBonus > 0) {
        updatedFinancialLedger.unshift({
          id: nextAgentUid("ledger_sign"),
          date: dateString,
          category: "SIGNING_BONUS",
          label: `Representation Signing Incentive — ${prospect.name}`,
          amount: -approach.signingBonus,
        });
      }
      updatedRep = Math.min(99, updatedRep + (prospect.actualOvr >= 76 ? 3 : 2));
      updatedProspects = updatedProspects.filter((p) => p.id !== prospect.id);
      updatedPendingApproaches.push({
        ...approach,
        daysRemaining: 0,
        status: "ACCEPTED",
        decisionNotes: `${prospect.name} accepted your ${approach.proposedDurationYears}-year representation agreement (${approach.proposedCommissionPercent}% commission).`,
      });
      inboxMessages.unshift({
        id: nextAgentUid(`msg_rep_acc_${prospect.id}`),
        date: dateString,
        sender: prospect.name,
        category: "CLIENT",
        subject: `Representation Signed: ${prospect.name} Joins Your Book`,
        body: `Hi ${state.agent.name},\n\nAfter discussing your proposal with my family, I'm ready to sign your ${approach.proposedDurationYears}-year ${approach.proposedExclusive ? "exclusive" : "non-exclusive"} representation agreement at ${approach.proposedCommissionPercent}% commission.\n\nServices agreed: ${approach.proposedServices.join(", ")}. Let's get to work on my next contract and career step.`,
        priority: "IMPORTANT",
        isRead: false,
      });
      notifications.push(`Signed new client ${prospect.name} (${prospect.position}, ${prospect.actualOvr} OVR)!`);
    } else if (roll <= Math.min(94, approach.acceptanceProbability + 26)) {
      const counterComm = Math.max(4, approach.proposedCommissionPercent - 2);
      const counterDur = Math.max(1, Math.min(2, approach.proposedDurationYears));
      const counterBonus = Math.max(approach.signingBonus + 3000, Math.round(prospect.marketValue * 2500));
      updatedPendingApproaches.push({
        ...approach,
        daysRemaining: 0,
        status: "COUNTER_OFFER",
        decisionNotes: `${prospect.name} is open to signing but requested revised terms.`,
        counterTerms: {
          commissionPercent: counterComm,
          durationYears: counterDur,
          signingBonus: counterBonus,
          note: `Cap commission at ${counterComm}%, keep initial term at ${counterDur} year${counterDur > 1 ? "s" : ""}, and provide €${counterBonus.toLocaleString()} career/relocation support.`,
        },
      });
      inboxMessages.unshift({
        id: nextAgentUid(`msg_rep_cnt_${prospect.id}`),
        date: dateString,
        sender: prospect.name,
        category: "CLIENT",
        subject: `Counter-Proposal on Representation: ${prospect.name}`,
        body: `Hi ${state.agent.name},\n\nI like your pitch, but before signing I need a ${counterComm}% commission cap, a ${counterDur}-year initial term, and €${counterBonus.toLocaleString()} upfront support. Review the counter-offer in Player Market → Pending Approaches.`,
        priority: "IMPORTANT",
        isRead: false,
      });
      notifications.push(`${prospect.name} sent counter-terms on your representation proposal.`);
    } else {
      updatedPendingApproaches.push({
        ...approach,
        daysRemaining: 0,
        status: "REJECTED",
        decisionNotes: `${prospect.name} declined your representation pitch for now.`,
      });
      inboxMessages.unshift({
        id: nextAgentUid(`msg_rep_rej_${prospect.id}`),
        date: dateString,
        sender: prospect.name,
        category: "CLIENT",
        subject: `Representation Declined: ${prospect.name}`,
        body: `Thanks for reaching out, ${state.agent.name}. At this stage of my career I'm looking for either a stronger market track record or more competitive representation terms.`,
        priority: "NORMAL",
        isRead: false,
      });
      notifications.push(`${prospect.name} declined your representation proposal.`);
    }
  });
  updatedPendingApproaches = updatedPendingApproaches.slice(0, 25);

  // Process Staff Delegated Tasks during time progression
  const prevDaysAdvanced = state.daysAdvanced || 0;
  const nextDaysAdvanced = prevDaysAdvanced + daysToAdvance;
  const crossedDelegationTick = Math.floor(nextDaysAdvanced / 7) > Math.floor(prevDaysAdvanced / 7);
  const updatedStaff = (state.staff || []).map((st) => {
    if (!crossedDelegationTick || !st.delegatedTask || st.delegatedTask === "IDLE") return st;
    if (st.delegatedTask === "MANAGE_CLIENT") {
      const target = updatedClients.find((c) => c.id === st.delegatedClientId) || updatedClients[0];
      if (target) {
        updatedClients = updatedClients.map((c) =>
          c.id === target.id
            ? {
                ...c,
                trustWithAgent: Math.min(100, c.trustWithAgent + 3),
                happiness: Math.min(100, c.happiness + 4),
              }
            : c
        );
        return {
          ...st,
          lastTaskSummary: `Checked in with ${target.name} (+3 Trust, +4 Happiness)`,
          achievementsCount: (st.achievementsCount || 0) + 1,
        };
      }
    } else if (st.delegatedTask === "FIND_CLIENTS") {
      const unrep = updatedProspects.find((p) => !p.currentAgentName && p.reportLevel === 1);
      if (unrep) {
        updatedProspects = updatedProspects.map((p) =>
          p.id === unrep.id
            ? { ...p, reportLevel: 2, scoutConfidence: Math.min(92, (p.scoutConfidence || 68) + 14), willingnessToSign: Math.min(95, (p.willingnessToSign || 60) + 8) }
            : p
        );
        notifications.push(`${st.name} (${st.role}) vetted unrepresented target ${unrep.name} (${unrep.club?.name}).`);
        return {
          ...st,
          lastTaskSummary: `Vetted ${unrep.name} (${unrep.position}, ${unrep.club?.name}) — +8% signing warmth`,
          achievementsCount: (st.achievementsCount || 0) + 1,
        };
      }
    } else if (st.delegatedTask === "MONITOR_TRANSFERS") {
      const client = updatedClients[0];
      const club = (state.clubProfiles || [])[getRandomInt(0, Math.max(0, (state.clubProfiles || []).length - 1))];
      if (client && club && club.clubName !== client.club.name) {
        updatedTransferRumors.unshift({
          id: nextAgentUid("rumor_staff"),
          playerName: client.name,
          fromClub: client.club.name,
          toClub: club.clubName,
          rumorStage: "Club Interest",
          estimatedFee: Number((client.marketValue * 1.1).toFixed(1)),
          mediaSource: `${st.name} (${st.role}) Intel`,
          reliability: "Continental Insider",
          urgency: "Medium",
        });
        updatedTransferRumors = updatedTransferRumors.slice(0, 30);
        return {
          ...st,
          lastTaskSummary: `Spotted ${club.clubName} interest in ${client.name}`,
          achievementsCount: (st.achievementsCount || 0) + 1,
        };
      }
    } else if (st.delegatedTask === "HANDLE_RENEWALS") {
      const expiring = updatedClients.find((c) => (c.contract?.yearsLeft ?? 2) <= 1);
      if (expiring) {
        updatedClients = updatedClients.map((c) =>
          c.id === expiring.id ? { ...c, trustWithAgent: Math.min(100, c.trustWithAgent + 2) } : c
        );
        return {
          ...st,
          lastTaskSummary: `Prepared renewal dossier for ${expiring.name} (${expiring.club.name})`,
        };
      }
    } else if (st.delegatedTask === "CONTACT_CLUBS") {
      const club = (state.clubProfiles || [])[getRandomInt(0, Math.max(0, (state.clubProfiles || []).length - 1))];
      if (club) {
        updatedClubRels[club.clubName] = Math.min(100, (updatedClubRels[club.clubName] || 15) + 4);
        return {
          ...st,
          lastTaskSummary: `Warm outreach to ${club.clubName} Sporting Director (+4 Relation)`,
          achievementsCount: (st.achievementsCount || 0) + 1,
        };
      }
    }
    return st;
  });

  // Occasional organic incoming client inquiry from an unrepresented lower/mid-tier real player
  if (crossedDelegationTick && Math.random() < (updatedClients.length === 0 ? 0.45 : 0.2)) {
    const maxOvr = Math.min(82, 64 + Math.round(updatedRep * 0.25));
    const candidate = updatedProspects.find(
      (p) => !p.currentAgentName && p.actualOvr <= maxOvr && !updatedPendingApproaches.some((a) => a.prospectId === p.id)
    );
    if (candidate) {
      updatedProspects = updatedProspects.map((p) =>
        p.id === candidate.id ? { ...p, willingnessToSign: Math.min(96, (p.willingnessToSign || 60) + 18) } : p
      );
      inboxMessages.unshift({
        id: nextAgentUid(`msg_in inquiry_${candidate.id}`),
        date: dateString,
        sender: candidate.name,
        category: "CLIENT",
        subject: `Representation Inquiry from ${candidate.name} (${candidate.club?.name})`,
        body: `Hello ${state.agent.name},\n\nI'm currently unrepresented at ${candidate.club?.name} (${candidate.position}, age ${candidate.age}) and looking for an agent who will actually prioritize my minutes and next contract. Find me in Player Market if you'd like to discuss terms.`,
        priority: "IMPORTANT",
        isRead: false,
      });
      notifications.push(`Incoming inquiry: ${candidate.name} (${candidate.club?.name}) wants to talk representation.`);
    }
  }

  // Tick down day-based cooldowns
  const tickCooldowns = (map?: Record<string, number>): Record<string, number> => {
    if (!map) return {};
    const next: Record<string, number> = {};
    for (const [k, v] of Object.entries(map)) {
      const remaining = v - daysToAdvance;
      if (remaining > 0) next[k] = remaining;
    }
    return next;
  };

  const updatedState: AgentCareerSave = {
    ...state,
    currentDay: day,
    currentMonth: month,
    currentYear: year,
    dateString,
    daysAdvanced: nextDaysAdvanced,
    actionPoints: state.maxActionPoints || 3,
    maxActionPoints: state.maxActionPoints || 3,
    transferWindowPhase: windowPhase,
    transferWindowStatus: windowStatus,
    transferWindowDaysRemaining: windowDaysRemaining,
    deadlineDayHoursRemaining:
      windowStatus === "DEADLINE_DAY"
        ? (state.transferWindowStatus === "DEADLINE_DAY" ? state.deadlineDayHoursRemaining ?? 12 : 12)
        : state.deadlineDayHoursRemaining ?? 12,
    inboxMessages: inboxMessages.slice(0, 80),
    clients: updatedClients,
    staff: updatedStaff,
    scouts: updatedScouts,
    scoutedProspects: updatedProspects,
    rawWonderkids: updatedRawWonderkids,
    scoutingHistory: updatedScoutingHistory.slice(0, 60),
    pendingApproaches: updatedPendingApproaches,
    transferRumors: updatedTransferRumors,
    financialLedger: updatedFinancialLedger.slice(0, 60),
    clubMeetingCooldowns: tickCooldowns(state.clubMeetingCooldowns),
    rejectedSponsorCooldowns: tickCooldowns(state.rejectedSponsorCooldowns),
    poachCooldowns: tickCooldowns(state.poachCooldowns),
    agent: {
      ...state.agent,
      funds,
      reputation: updatedRep,
      licenseTier: state.agent.agencyTier,
      tier: state.agent.agencyTier,
      isInsolvent: funds < -100000,
      overdraftAlertActive: funds < 0,
      clubRelationships: updatedClubRels,
    },
    upcomingMatches: updatedMatches,
    worldSchedule: nextWorldSchedule,
    leagueStandings: nextWorldSchedule.standings,
    sharedUniverseId: universeId,
  };

  void getOrInitSharedWorld;
  void syncSharedRepresentation;

  return {
    updatedState: options?.deferWorldSync
      ? updatedState
      : syncAgentSaveFromSharedWorld(updatedState, { deferPersist: options?.deferPersist }),
    notifications,
  };
}

export function generatePlayerPersonalityTraits(
  personality: string,
  position: string,
  age: number
): PlayerPersonalityTraits {
  let ambition = 65;
  let loyalty = 60;
  let moneyMotivation = 55;
  let patience = 60;
  let riskTaking = 50;
  let professionalism = 70;
  let ego = 50;
  let familyImportance = 65;
  let pressureHandling = 65;
  let mediaPersonality: PlayerPersonalityTraits["mediaPersonality"] = "Professional";

  if (personality === "Ambitious") {
    ambition = 90;
    loyalty = 35;
    moneyMotivation = 75;
    patience = 35;
    riskTaking = 75;
    ego = 70;
    mediaPersonality = "Outspoken";
  } else if (personality === "Loyalist") {
    loyalty = 92;
    ambition = 55;
    familyImportance = 85;
    patience = 85;
    riskTaking = 25;
    mediaPersonality = "Quiet";
  } else if (personality === "Showboat" || personality === "Maverick") {
    ego = 88;
    moneyMotivation = 85;
    riskTaking = 85;
    professionalism = 50;
    patience = 40;
    mediaPersonality = "Charismatic";
  } else if (personality === "Leader") {
    professionalism = 92;
    pressureHandling = 88;
    loyalty = 78;
    ambition = 75;
    patience = 70;
    mediaPersonality = "Professional";
  } else if (personality === "Temperamental") {
    patience = 25;
    pressureHandling = 45;
    ego = 75;
    riskTaking = 80;
    mediaPersonality = "Controversial";
  }

  // Age adjustments
  if (age < 20) {
    patience += 10;
    riskTaking += 10;
  } else if (age > 30) {
    patience += 15;
    familyImportance += 15;
    professionalism += 10;
  }

  return {
    ambition: Math.min(100, Math.max(10, ambition)),
    loyalty: Math.min(100, Math.max(10, loyalty)),
    moneyMotivation: Math.min(100, Math.max(10, moneyMotivation)),
    patience: Math.min(100, Math.max(10, patience)),
    riskTaking: Math.min(100, Math.max(10, riskTaking)),
    professionalism: Math.min(100, Math.max(10, professionalism)),
    ego: Math.min(100, Math.max(10, ego)),
    familyImportance: Math.min(100, Math.max(10, familyImportance)),
    pressureHandling: Math.min(100, Math.max(10, pressureHandling)),
    mediaPersonality,
  };
}

export function getTrustStage(trust: number): AgentTrustStage {
  if (trust >= 81) return "Career Architect";
  if (trust >= 61) return "Close Partner";
  if (trust >= 41) return "Trusted Advisor";
  if (trust >= 21) return "Developing Trust";
  return "New Relationship";
}

export function generateCareerGoalsForPlayer(client: Partial<AgentClient>): PlayerCareerGoalItem[] {
  const age = client.age || 20;
  const ovr = client.ovr || 70;
  const clubName = client.club?.name || "Current Club";

  const goals: PlayerCareerGoalItem[] = [];

  if (age <= 21) {
    goals.push({ id: "g1", text: "Establish as regular first-team starter", category: "SHORT_TERM", status: "IN_PROGRESS" });
    goals.push({ id: "g2", text: "Earn debut call-up for National Team", category: "LONG_TERM", status: "IN_PROGRESS" });
    goals.push({ id: "g3", text: "Play in European Champions League football", category: "LEGACY", status: "IN_PROGRESS" });
  } else if (age >= 30) {
    goals.push({ id: "g4", text: "Secure long-term financial stability for family", category: "SHORT_TERM", status: "IN_PROGRESS" });
    goals.push({ id: "g5", text: "Win major trophy before retirement", category: "LONG_TERM", status: "IN_PROGRESS" });
    goals.push({ id: "g6", text: "Finish career as an iconic club legend", category: "LEGACY", status: "IN_PROGRESS" });
  } else if (ovr >= 84) {
    goals.push({ id: "g7", text: "Win league title & domestic cup", category: "SHORT_TERM", status: "IN_PROGRESS" });
    goals.push({ id: "g8", text: "Compete for World Player of the Year / Ballon d'Or", category: "LONG_TERM", status: "IN_PROGRESS" });
    goals.push({ id: "g9", text: "Cement legacy as a generation-defining superstar", category: "LEGACY", status: "IN_PROGRESS" });
  } else {
    goals.push({ id: "g10", text: `Help ${clubName} push for European spots`, category: "SHORT_TERM", status: "IN_PROGRESS" });
    goals.push({ id: "g11", text: "Secure high-earning contract extension", category: "LONG_TERM", status: "IN_PROGRESS" });
    goals.push({ id: "g12", text: "Reach 300 senior professional appearances", category: "LEGACY", status: "IN_PROGRESS" });
  }

  return goals;
}

export function evaluateTransferImpact(
  client: AgentClient,
  targetClub: Partial<Club> & { reputation?: number; tier?: number; league?: string },
  proposedWage: number,
  proposedRole: string
) {
  const currentWage = client.salary || 1;
  const currentRep = client.club.reputation || 60;
  const targetRep = targetClub.reputation || 70;

  const wageGainPercent = Math.round(((proposedWage - currentWage) / Math.max(1, currentWage)) * 100);
  const repDelta = targetRep - currentRep;

  const pros: string[] = [];
  const cons: string[] = [];

  if (wageGainPercent > 20) {
    pros.push(`Major salary increase (+${wageGainPercent}% base weekly pay)`);
  } else if (wageGainPercent < 0) {
    cons.push(`Wage reduction of ${Math.abs(wageGainPercent)}%`);
  }

  if (repDelta >= 15) {
    pros.push(`Step up to a higher stature European club (${targetClub.name || "Target Club"})`);
  } else if (repDelta <= -10) {
    cons.push(`Move to lower reputation tier club`);
  }

  if (proposedRole === "Crucial Starter" || proposedRole === "Key Player") {
    pros.push(`Guaranteed prominent starting role`);
  } else {
    cons.push(`Risk of rotation or bench role behind existing squad depth`);
  }

  const traits = client.personalityTraits || generatePlayerPersonalityTraits(client.personality, client.position, client.age);

  let recommendationScore = 50 + (wageGainPercent * 0.25) + (repDelta * 1.2);
  if (traits.moneyMotivation > 70) recommendationScore += 15;
  if (traits.ambition > 70 && repDelta > 0) recommendationScore += 20;
  if (traits.loyalty > 75) recommendationScore -= 20;

  const shortTermGain = wageGainPercent >= 15 ? `+€${proposedWage - currentWage}k/wk Salary & Bonus Uplift` : "Contract Renewal Security";
  const longTermRisk = proposedRole === "Rotation" ? "Reduced First-Team Minutes & Development Stall" : "Pressure in High-Expectation Environment";

  return {
    shortTermGain,
    longTermRisk,
    recommendationPercent: Math.min(98, Math.max(15, Math.round(recommendationScore))),
    pros,
    cons,
    familyImpact: traits.familyImportance > 70 ? "Relocation required for player & family" : "Minimal lifestyle disruption",
    tacticalFit: `Compatible with squad tactics`,
  };
}

export const SCOUTING_REGIONS_CONFIG: ScoutingRegionProfile[] = [
  {
    region: "EUROPE",
    name: "Europe",
    footballCulture: "Elite tactical academies, high-intensity pressing & modern positional play.",
    talentProductionRate: "High",
    averageProfiles: "Tactically mature, versatile, high work-rate & technically refined.",
    competitionLevel: "World Class",
    scoutingDifficulty: "Moderate",
    icon: "🇪🇺",
  },
  {
    region: "SOUTH_AMERICA",
    name: "South America",
    footballCulture: "Street football flair, explosive 1v1 dribblers & passionate competitive edge.",
    talentProductionRate: "Very High",
    averageProfiles: "Dynamic wingers, creative playmakers, aggressive ball-winners.",
    competitionLevel: "Elite",
    scoutingDifficulty: "Hard",
    icon: "🌎",
  },
  {
    region: "NORTH_AMERICA",
    name: "North America",
    footballCulture: "Rapidly expanding MLS setups, collegiate athletic dominance & raw athletic pace.",
    talentProductionRate: "Medium",
    averageProfiles: "High stamina, physical pace, athletic box-to-box profiles.",
    competitionLevel: "Developing",
    scoutingDifficulty: "Easy",
    icon: "🗽",
  },
  {
    region: "AFRICA",
    name: "Africa",
    footballCulture: "Raw physical power, electrifying speed, street agility & relentless stamina.",
    talentProductionRate: "High",
    averageProfiles: "Pacy wide forwards, dominant box-to-box midfielders, acrobatic defenders.",
    competitionLevel: "Physical & Competitive",
    scoutingDifficulty: "Hard",
    icon: "🌍",
  },
  {
    region: "ASIA",
    name: "Asia",
    footballCulture: "Tactical discipline, high team chemistry, rapid footwork & endurance.",
    talentProductionRate: "Medium",
    averageProfiles: "Agile, hard-working, disciplined team players with clean technique.",
    competitionLevel: "Disciplined",
    scoutingDifficulty: "Moderate",
    icon: "🌏",
  },
  {
    region: "OCEANIA",
    name: "Oceania",
    footballCulture: "Physicality, aerial strength, emerging youth setups & late bloomers.",
    talentProductionRate: "Rare",
    averageProfiles: "Physical strikers, tall defenders, aerial dominant players.",
    competitionLevel: "Emerging",
    scoutingDifficulty: "Challenging",
    icon: "🌊",
  },
];

export const SCOUT_TYPE_DESCRIPTIONS: Record<ScoutType, { focus: string; strength: string; weakness: string }> = {
  "Local Scout": {
    focus: "Youth academies, lower divisions, small regional clubs.",
    strength: "Finding hidden unrepresented gems in grassroots leagues.",
    weakness: "Limited global perspective and high-tier market network.",
  },
  "Youth Scout": {
    focus: "Teenagers aged 14–18, academy competitions, youth international tournaments.",
    strength: "Identifying raw wonderkids, early developers & future elite ceilings.",
    weakness: "Higher rate of false positives on early physical bloomers.",
  },
  "Data Scout": {
    focus: "Advanced statistics, xG/xA output, growth velocity & biometric metrics.",
    strength: "Uncovering statistically undervalued gems & contract expirations.",
    weakness: "Struggles to evaluate mental fortitude & dressing room personality.",
  },
  "Former Player Scout": {
    focus: "First-hand technique assessment, tactical intelligence & match composure.",
    strength: "Elite accuracy on technique quality, mental profile & potential ceiling.",
    weakness: "Demands higher annual salary & prefers established regions.",
  },
  "Network Scout": {
    focus: "Relationships with sporting directors, academy heads & family agents.",
    strength: "Discovers talents before rival agencies & gets early access to meetings.",
    weakness: "Relies heavily on network hearsay rather than deep technical video analysis.",
  },
};

export const PLAYER_BACKGROUND_STORIES: PlayerBackgroundStory[] = [
  {
    title: "Raised in a Football Family",
    description: "Father was a former professional top-flight defender. Mentored from age 4 with exceptional tactical maturity.",
    traitBonus: "High Professionalism & Composure",
  },
  {
    title: "Late Bloomer",
    description: "Undersized as a teenager, went through a massive physical growth spurt at age 17 while refining technical control.",
    traitBonus: "Explosive Physical Growth & Patience",
  },
  {
    title: "Former Futsal Champion",
    description: "Refined elite close-control dribbling and split-second decisions in urban futsal leagues before grass pitch transition.",
    traitBonus: "Exceptional Close Control & Agility",
  },
  {
    title: "Moved Countries as a Child",
    description: "Relocated internationally at a young age, adapting quickly to new languages and cultures with strong resilience.",
    traitBonus: "High Mental Fortitude & Adaptability",
  },
  {
    title: "Discovered in Grassroots Football",
    description: "Scouted playing in Sunday league football after being missed by formal scouts. Highly hungry to succeed.",
    traitBonus: "Unmatched Work Ethic & Hunger",
  },
  {
    title: "Rejected by Top Academy",
    description: "Cut by an elite academy at age 14, using rejection as fuel to dominate lower divisions and prove doubters wrong.",
    traitBonus: "Relentless Ambition & Grit",
  },
];

export function generateRealisticProspect(
  scout: AgentScout,
  targetRegion: ScoutRegion,
  targetFocus: ScoutFocus,
  targetPos = "ANY",
  ageMin = 15,
  ageMax = 19,
  currentYear = 2026
): ScoutedProspect {
  const age = getRandomInt(ageMin, ageMax);
  const birthYear = currentYear - age;
  const positions = ["ST", "CAM", "RW", "LW", "CM", "CDM", "CB", "LB", "RB", "GK"];
  const pos = targetPos !== "ANY" ? targetPos : sample(positions);

  // Authentic rarity curve: 74% Professional, 19% High Level, 6% Elite, 1% Generational
  const rand = Math.random();
  let rarityTier: RarityTier = "Professional";
  let actualPotential = getRandomInt(66, 76);
  let actualOvr = getRandomInt(54, 64);

  if (rand < 0.012) {
    rarityTier = "Generational";
    actualPotential = getRandomInt(90, 95);
    actualOvr = getRandomInt(64, 71);
  } else if (rand < 0.075) {
    rarityTier = "Elite";
    actualPotential = getRandomInt(84, 89);
    actualOvr = getRandomInt(60, 68);
  } else if (rand < 0.27) {
    rarityTier = "High Level";
    actualPotential = getRandomInt(77, 83);
    actualOvr = getRandomInt(57, 66);
  }

  const natByRegion: Record<ScoutRegion, string[]> = {
    EUROPE: ["England", "France", "Spain", "Germany", "Italy", "Portugal", "Netherlands", "Norway"],
    SOUTH_AMERICA: ["Brazil", "Argentina", "Colombia", "Uruguay", "Ecuador"],
    NORTH_AMERICA: ["USA", "Mexico", "Canada"],
    AFRICA: ["Nigeria", "Senegal", "Morocco", "Ivory Coast", "Ghana", "Cameroon"],
    ASIA: ["Japan", "South Korea", "Australia", "Uzbekistan"],
    OCEANIA: ["Australia", "New Zealand"],
  };
  const chosenNat = sample(natByRegion[targetRegion] || natByRegion.EUROPE);
  const firstPool = FIRST_NAMES_BY_NATION[chosenNat] || FIRST_NAMES_BY_NATION.England;
  const lastPool = LAST_NAMES_BY_NATION[chosenNat] || LAST_NAMES_BY_NATION.England;
  const name = `${sample(firstPool)} ${sample(lastPool)}`;

  const hiddenProfile = rollHiddenProspectProfile(name, age, actualPotential);
  const scoutAcc = scout.accuracy || 6;
  const initialLevel: 1 | 2 = scoutAcc >= 9 ? 2 : 1;
  const fogged = computeFoggedEstimate(actualOvr, actualPotential, initialLevel, scoutAcc, hiddenProfile.scoutErrorOffset);

  const eraClubs = getEraAdjustedClubs(currentYear);
  const lowerClubs = eraClubs.filter((c) => (c.tier || 2) >= 2);
  const randomClub = sample(lowerClubs.length > 0 ? lowerClubs : eraClubs);
  const contract = generateRealisticContract(actualOvr, age, randomClub.tier || 3);
  const mktValue = calculateMarketValue(actualOvr, age);
  const isWonderkid = actualPotential >= 85 && age <= 20;
  const { requiredTier, minRep } = getRequiredTier(actualOvr, mktValue, isWonderkid, actualPotential);

  const bgStory = sample(PLAYER_BACKGROUND_STORIES);
  const rivalObj = sample(RIVAL_AGENTS_SEED);
  const hasRivalPursuit = isWonderkid && Math.random() < 0.65;

  return {
    id: nextAgentUid("prospect"),
    name,
    nationality: chosenNat,
    birthYear,
    age,
    height: getRandomInt(172, 193),
    weight: getRandomInt(66, 84),
    position: pos,
    preferredFoot: sample(["Right", "Right", "Left", "Both"]),
    club: randomClub,
    contract,
    salary: contract.wage,
    marketValue: mktValue,
    attributes: generateBaseAttributes(pos, "Balanced") as PlayerAttributes,
    actualOvr,
    actualPotential,
    rarityTier,
    estimatedOvr: fogged.estimatedOvr,
    estimatedPotentialMin: fogged.estimatedPotentialMin,
    estimatedPotentialMax: fogged.estimatedPotentialMax,
    reportLevel: initialLevel,
    scoutConfidence: fogged.scoutConfidence,
    personality: sample(["Ambitious", "Professional", "Leader", "Loyalist", "Maverick", "Showboat"]),
    playingStyle: pos === "ST" ? "Clinical Finisher" : pos === "CAM" ? "Creative Playmaker" : "Dynamic Ball-Winner",
    backgroundStory: bgStory,
    currentAgentName: !isWonderkid && Math.random() > 0.7 ? "Independent Local Agent" : null,
    rivalAgentInterested: hasRivalPursuit ? rivalObj.agencyName : null,
    rivalBidPressure: hasRivalPursuit
      ? {
          rivalAgentName: rivalObj.name,
          rivalAgencyName: rivalObj.agencyName,
          offerStrength: getRandomInt(66, 88),
          daysLeft: getRandomInt(8, 22),
        }
      : null,
    scoutedBy: scout.name,
    discoveredDate: `${currentYear} Scouting Mission`,
    isWonderkid,
    willingnessToSign: getRandomInt(38, 78),
    requiredTier,
    minimumReputation: minRep,
    regionKey: inferPlayerRegion(chosenNat),
    leagueTier: age <= 17 ? "ACADEMY" : "LOWER_DIV",
    scoutStatus: "RECOMMENDED",
    careerProjection: actualPotential >= 90 ? "Potential generational star (requires careful nurturing)" : actualPotential >= 85 ? "Champions League regular ceiling" : "Solid professional squad player",
    riskLevel: hiddenProfile.hiddenBustRisk === "VOLATILE" || hiddenProfile.hiddenBustRisk === "HIGH" ? "HIGH" : hiddenProfile.hiddenBustRisk === "MODERATE" ? "MEDIUM" : "LOW",
    hiddenBustRisk: hiddenProfile.hiddenBustRisk,
    hiddenDevArchetype: hiddenProfile.hiddenDevArchetype,
    entourageProfile: hiddenProfile.entourageProfile,
    scoutErrorOffset: hiddenProfile.scoutErrorOffset,
    scoutingPending: null,
    strengths: [bgStory.traitBonus || "High Upside", "Technical Base", "Athletic Motor"],
    weaknesses: ["Senior Physicality", "Consistency Under Pressure"],
  };
}

export function calculateAgentScoutingTitle(wonderkidsDiscovered: number, legendsFound: number): string {
  if (legendsFound >= 3 || wonderkidsDiscovered >= 15) return "The Greatest Scout in Football History";
  if (legendsFound >= 1 || wonderkidsDiscovered >= 10) return "The Agent Who Found Legends";
  if (wonderkidsDiscovered >= 5) return "The Talent Whisperer";
  if (wonderkidsDiscovered >= 2) return "The Wonderkid Hunter";
  return "The Talent Scout";
}

// ==========================================
// COMPLETE AGENCY MANAGEMENT & REPUTATION ENGINE
// ==========================================

export function generateInitialStaffCandidates(year: number): AgencyStaffMember[] {
  return [
    {
      id: "staff_agent_1",
      name: "Valeria Rossi",
      role: "Licensed Agent",
      nationality: "Italy",
      age: 38,
      experience: 80,
      specialization: "Client Representation & Club Placement",
      monthlySalary: 6800,
      contractYearsLeft: 2,
      reputation: 78,
      accuracy: 85,
      personality: "Aggressive",
      morale: 90,
      hiredYear: year,
      delegatedTask: "IDLE",
      blundersCount: 0,
      achievementsCount: 4,
    },
    {
      id: "staff_recruit_1",
      name: "Marcus Lindner",
      role: "Recruitment Specialist",
      nationality: "Germany",
      age: 44,
      experience: 78,
      specialization: "Unrepresented Talent & Youth Signings",
      monthlySalary: 5600,
      contractYearsLeft: 3,
      reputation: 75,
      accuracy: 88,
      personality: "Meticulous",
      morale: 86,
      assignedRegion: "EUROPE",
      hiredYear: year,
      delegatedTask: "IDLE",
      blundersCount: 0,
      achievementsCount: 2,
    },
    {
      id: "staff_law_1",
      name: "Jean-Paul Sartre-Blanc",
      role: "Lawyer",
      nationality: "France",
      age: 51,
      experience: 85,
      specialization: "FIFA Regulatory Compliance & Image Rights",
      monthlySalary: 7200,
      contractYearsLeft: 4,
      reputation: 84,
      accuracy: 92,
      personality: "Meticulous",
      morale: 88,
      hiredYear: year,
      delegatedTask: "IDLE",
      blundersCount: 0,
      achievementsCount: 5,
    },
    {
      id: "staff_contract_1",
      name: "Sofia Alvarez",
      role: "Contract Specialist",
      nationality: "Spain",
      age: 34,
      experience: 74,
      specialization: "Release Clauses, Bonuses & Renewals",
      monthlySalary: 5200,
      contractYearsLeft: 2,
      reputation: 74,
      accuracy: 86,
      personality: "Loyal",
      morale: 92,
      hiredYear: year,
      delegatedTask: "IDLE",
      blundersCount: 0,
      achievementsCount: 3,
    },
    {
      id: "staff_fin_1",
      name: "Helena Weber",
      role: "Financial Manager",
      nationality: "Switzerland",
      age: 46,
      experience: 88,
      specialization: "Commission Structuring, Tax & Cashflow Control",
      monthlySalary: 6000,
      contractYearsLeft: 4,
      reputation: 82,
      accuracy: 96,
      personality: "Meticulous",
      morale: 90,
      hiredYear: year,
      delegatedTask: "IDLE",
      blundersCount: 0,
      achievementsCount: 3,
    },
    {
      id: "staff_admin_1",
      name: "Hannah Lindqvist",
      role: "Administrative Staff",
      nationality: "Sweden",
      age: 31,
      experience: 68,
      specialization: "Client Logistics, Relocation & Scheduling",
      monthlySalary: 3200,
      contractYearsLeft: 3,
      reputation: 68,
      accuracy: 89,
      personality: "Loyal",
      morale: 92,
      hiredYear: year,
      delegatedTask: "IDLE",
      blundersCount: 0,
      achievementsCount: 1,
    },
    {
      id: "staff_scout_1",
      name: "Mateo Carvalhal",
      role: "Scout",
      nationality: "Brazil",
      age: 49,
      experience: 84,
      specialization: "Lower-Division & International Talent Discovery",
      monthlySalary: 4900,
      contractYearsLeft: 3,
      reputation: 80,
      accuracy: 88,
      personality: "Ambitious",
      morale: 85,
      assignedRegion: "SOUTH_AMERICA",
      hiredYear: year,
      delegatedTask: "IDLE",
      blundersCount: 0,
      achievementsCount: 6,
    },
    {
      id: "staff_pr_1",
      name: "Dominic Thorne",
      role: "PR Specialist",
      nationality: "England",
      age: 39,
      experience: 74,
      specialization: "Crisis Communications & Brand Endorsements",
      monthlySalary: 5500,
      contractYearsLeft: 3,
      reputation: 76,
      accuracy: 78,
      personality: "Maverick",
      morale: 80,
      hiredYear: year,
      delegatedTask: "IDLE",
      blundersCount: 0,
      achievementsCount: 2,
    },
  ];
}

export function generateInitialRegionalOffices(startYear: number): RegionalOffice[] {
  return [
    {
      id: "office_eu",
      region: "EUROPE",
      cityName: "London / Madrid",
      tier: 1,
      establishedYear: startYear,
      monthlyLeaseCost: 8000,
      staffCount: 2,
      localReputation: 40,
      scoutingDiscoveryBonus: 10,
      clubRelationshipBonus: 10,
      specialLocalPerk: "Direct pipeline to European elite leagues & UEFA competitions.",
      isOpen: true,
    },
    {
      id: "office_sa",
      region: "SOUTH_AMERICA",
      cityName: "São Paulo / Buenos Aires",
      tier: 0,
      establishedYear: startYear,
      monthlyLeaseCost: 4500,
      staffCount: 0,
      localReputation: 15,
      scoutingDiscoveryBonus: 25,
      clubRelationshipBonus: 20,
      specialLocalPerk: "Early access to Brazilian and Argentine wonderkids with release clauses.",
      isOpen: false,
    },
    {
      id: "office_af",
      region: "AFRICA",
      cityName: "Lagos / Dakar",
      tier: 0,
      establishedYear: startYear,
      monthlyLeaseCost: 3000,
      staffCount: 0,
      localReputation: 10,
      scoutingDiscoveryBonus: 35,
      clubRelationshipBonus: 15,
      specialLocalPerk: "Direct partnership with top West African football academies.",
      isOpen: false,
    },
    {
      id: "office_na",
      region: "NORTH_AMERICA",
      cityName: "New York / Los Angeles",
      tier: 0,
      establishedYear: startYear,
      monthlyLeaseCost: 6000,
      staffCount: 0,
      localReputation: 15,
      scoutingDiscoveryBonus: 15,
      clubRelationshipBonus: 25,
      specialLocalPerk: "Lucrative MLS commercial sponsorships and college athlete pathways.",
      isOpen: false,
    },
    {
      id: "office_as",
      region: "ASIA",
      cityName: "Tokyo / Seoul",
      tier: 0,
      establishedYear: startYear,
      monthlyLeaseCost: 5500,
      staffCount: 0,
      localReputation: 15,
      scoutingDiscoveryBonus: 20,
      clubRelationshipBonus: 20,
      specialLocalPerk: "Strong marketing deals and high discipline technical prospects.",
      isOpen: false,
    },
    {
      id: "office_me",
      region: "MIDDLE_EAST",
      cityName: "Dubai / Riyadh",
      tier: 0,
      establishedYear: startYear,
      monthlyLeaseCost: 7500,
      staffCount: 0,
      localReputation: 20,
      scoutingDiscoveryBonus: 10,
      clubRelationshipBonus: 35,
      specialLocalPerk: "High-paying transfer destinations and lucrative tax-free veteran contracts.",
      isOpen: false,
    },
    {
      id: "office_oc",
      region: "OCEANIA",
      cityName: "Sydney / Auckland",
      tier: 0,
      establishedYear: startYear,
      monthlyLeaseCost: 3500,
      staffCount: 0,
      localReputation: 10,
      scoutingDiscoveryBonus: 20,
      clubRelationshipBonus: 15,
      specialLocalPerk: "Physical talent scouting and A-League breakout prospects.",
      isOpen: false,
    },
  ];
}

export function generateInitialAgencyAchievements(): AgencyAchievement[] {
  return [
    {
      id: "ach_first_pro",
      name: "First Step into the Arena",
      description: "Sign your first professional player representation contract.",
      category: "OPERATIONS",
      tier: "BRONZE",
      isUnlocked: true,
      unlockedYear: 2026,
      iconName: "FileCheck",
      progress: 1,
      target: 1,
      rewardText: "+5 Overall Reputation",
    },
    {
      id: "ach_first_transfer",
      name: "The Dealmaker",
      description: "Successfully negotiate a paid transfer deal between two clubs.",
      category: "TRANSFERS",
      tier: "BRONZE",
      isUnlocked: false,
      iconName: "ArrowRightLeft",
      progress: 0,
      target: 1,
      rewardText: "+8 Negotiation Reputation",
    },
    {
      id: "ach_million_euro",
      name: "Seven Figures",
      description: "Surpass €1,000,000 in total cumulative agency commissions.",
      category: "COMMERCIAL",
      tier: "SILVER",
      isUnlocked: false,
      iconName: "Coins",
      progress: 0,
      target: 1000,
      rewardText: "+10 Commercial Reputation",
    },
    {
      id: "ach_wonderkid_breakout",
      name: "Diamond in the Rough",
      description: "Discover and guide a wonderkid to 85+ OVR.",
      category: "DEVELOPMENT",
      tier: "SILVER",
      isUnlocked: false,
      iconName: "Sparkles",
      progress: 0,
      target: 1,
      rewardText: "+15 Player Development Reputation",
    },
    {
      id: "ach_champions_league",
      name: "European Royalty",
      description: "Represent a player who lifts the UEFA Champions League trophy.",
      category: "TROPHIES",
      tier: "GOLD",
      isUnlocked: false,
      iconName: "Trophy",
      progress: 0,
      target: 1,
      rewardText: "+15 Elite Player Reputation",
    },
    {
      id: "ach_ballon_dor",
      name: "The Kingmaker",
      description: "Guide a client to winning the Ballon d'Or.",
      category: "TROPHIES",
      tier: "PLATINUM",
      isUnlocked: false,
      iconName: "Crown",
      progress: 0,
      target: 1,
      rewardText: "+25 Global Super-Agent Reputation",
    },
    {
      id: "ach_global_expansion",
      name: "Global Empire",
      description: "Operate at least 3 regional offices across different continents.",
      category: "OPERATIONS",
      tier: "GOLD",
      isUnlocked: false,
      iconName: "Globe2",
      progress: 1,
      target: 3,
      rewardText: "+20 International Reputation",
    },
    {
      id: "ach_100m_deal",
      name: "Galactico Blockbuster",
      description: "Negotiate a single transfer deal worth €100,000,000 or more.",
      category: "TRANSFERS",
      tier: "PLATINUM",
      isUnlocked: false,
      iconName: "TrendingUp",
      progress: 0,
      target: 100,
      rewardText: "+25 Elite Reputation",
    },
    {
      id: "ach_decade_loyalty",
      name: "Lifelong Brotherhood",
      description: "Maintain a client relationship for 10 consecutive seasons.",
      category: "LOYALTY",
      tier: "GOLD",
      isUnlocked: false,
      iconName: "ShieldCheck",
      progress: 1,
      target: 10,
      rewardText: "+15 Loyalty Aura to all clients",
    },
    {
      id: "ach_world_rank_1",
      name: "Apex Predator",
      description: "Reach Global Ranking #1 among all football agencies worldwide.",
      category: "OPERATIONS",
      tier: "PLATINUM",
      isUnlocked: false,
      iconName: "Medal",
      progress: 0,
      target: 1,
      rewardText: "Unlocks Global Super-Agent Legacy Title",
    },
  ];
}

export function generateInitialAgencyRecords(): AgencyAllTimeRecord[] {
  return [
    {
      id: "rec_most_expensive_transfer",
      recordTitle: "Record Transfer Fee Negotiated",
      value: 0,
      unit: "€M",
      holderName: "None",
      yearAchieved: 2026,
      category: "TRANSFERS",
      contextDetails: "Initial baseline for agency record book.",
    },
    {
      id: "rec_highest_wage",
      recordTitle: "Highest Weekly Wage Negotiated",
      value: 4.5,
      unit: "k/week",
      holderName: "Client Roster",
      yearAchieved: 2026,
      category: "TRANSFERS",
      contextDetails: "Standard contract peak wage.",
    },
    {
      id: "rec_highest_commission",
      recordTitle: "Largest Single Deal Commission",
      value: 0,
      unit: "€k",
      holderName: "None",
      yearAchieved: 2026,
      category: "COMMERCIAL",
      contextDetails: "To be established through high-value transfers.",
    },
    {
      id: "rec_most_goals",
      recordTitle: "Most Client Career Goals",
      value: 0,
      unit: "Goals",
      holderName: "None",
      yearAchieved: 2026,
      category: "PLAYERS",
      contextDetails: "Tracked across all active and former clients.",
    },
    {
      id: "rec_most_trophies",
      recordTitle: "Most Silverware Won by a Client",
      value: 0,
      unit: "Trophies",
      holderName: "None",
      yearAchieved: 2026,
      category: "PLAYERS",
      contextDetails: "Total domestic and continental titles.",
    },
    {
      id: "rec_longest_client",
      recordTitle: "Longest Client Representation",
      value: 8,
      unit: "Years",
      holderName: "Veteran Client",
      yearAchieved: 2026,
      category: "LOYALTY",
      contextDetails: "Consecutive years under agency management.",
    },
    {
      id: "rec_highest_ovr",
      recordTitle: "Highest OVR Rating Developed",
      value: 71,
      unit: "OVR",
      holderName: "Active Roster",
      yearAchieved: 2026,
      category: "PLAYERS",
      contextDetails: "Peak rating reached while with agency.",
    },
  ];
}

export function generateInitialNetworkContacts(): AgentNetworkContact[] {
  return [
    {
      id: "net_1",
      name: "Jose Angel Sanchez",
      role: "CLUB_DIRECTOR",
      organization: "Real Madrid",
      relationshipScore: 45,
      tier: "TIER_1_ELITE",
      influence: 95,
      knownPreferences: "High technical standard, quick deal execution, galactico aura.",
      favorsOwed: 0,
      dealsCompletedTogether: 0,
      lastInteractionDate: "Pre-Season",
    },
    {
      id: "net_2",
      name: "Sebastian Kehl",
      role: "CLUB_DIRECTOR",
      organization: "Borussia Dortmund",
      relationshipScore: 60,
      tier: "TIER_2_CONTINENTAL",
      influence: 85,
      knownPreferences: "Young high-ceiling wonderkids with resale profit margins.",
      favorsOwed: 1,
      dealsCompletedTogether: 0,
      lastInteractionDate: "Pre-Season",
    },
    {
      id: "net_3",
      name: "Txiki Begiristain",
      role: "CLUB_DIRECTOR",
      organization: "Manchester City",
      relationshipScore: 40,
      tier: "TIER_1_ELITE",
      influence: 94,
      knownPreferences: "Tactically intelligent midfield orchestrators and dynamic fullbacks.",
      favorsOwed: 0,
      dealsCompletedTogether: 0,
      lastInteractionDate: "Pre-Season",
    },
    {
      id: "net_4",
      name: "Fabrizio Romano",
      role: "JOURNALIST",
      organization: "Sky Sports & Transfer Media",
      relationshipScore: 70,
      tier: "TIER_1_ELITE",
      influence: 92,
      knownPreferences: "Exclusive transfer leaks, timely breaking news, accurate quotes.",
      favorsOwed: 0,
      dealsCompletedTogether: 0,
      lastInteractionDate: "July 2026",
    },
    {
      id: "net_5",
      name: "Marco Silva",
      role: "MANAGER",
      organization: "Fulham / Premier League",
      relationshipScore: 50,
      tier: "TIER_3_NATIONAL",
      influence: 75,
      knownPreferences: "Direct attacking wingers and aggressive pressing midfielders.",
      favorsOwed: 0,
      dealsCompletedTogether: 0,
      lastInteractionDate: "July 2026",
    },
    {
      id: "net_6",
      name: "Klaus Fischer",
      role: "COMMERCIAL_EXECUTIVE",
      organization: "Adidas Global Football",
      relationshipScore: 55,
      tier: "TIER_2_CONTINENTAL",
      influence: 88,
      knownPreferences: "Charismatic goalscorers and marketable national team starters.",
      favorsOwed: 0,
      dealsCompletedTogether: 0,
      lastInteractionDate: "June 2026",
    },
  ];
}

// Calculate the multi-dimensional reputation breakdown
export function calculateReputationBreakdown(
  agent: AgentProfileState,
  clients: AgentClient[],
  history: AgentCareerSave["agencyHistory"] = []
): AgencyReputationBreakdown {
  const activeClients = (clients || []).filter((c) => c.status === "ACTIVE");
  const stats = {
    totalCommissionsEarned: 0,
    totalTransferValueNegotiated: 0,
    totalWagesNegotiated: 0,
    totalTrophiesWon: 0,
    ballonDorsWon: 0,
    goldenBoysWon: 0,
    playersDiscovered: 0,
    transfersCompleted: 0,
    biggestDeal: null,
    ...(agent?.careerStats || {}),
  };

  // 1. Negotiation Reputation (wages, contract terms, release clauses, high transfer deals)
  const totalWages = activeClients.reduce((acc, c) => acc + (c.salary || 0), 0);
  let negotiationScore = Math.min(99, Math.max(15, Math.round(
    25 + (stats.totalTransferValueNegotiated * 0.4) + (stats.totalCommissionsEarned * 0.05) + (totalWages * 0.5)
  )));

  // 2. Player Development Reputation (OVR growth, breakthrough players, trust)
  const avgGrowth = activeClients.length > 0
    ? activeClients.reduce((acc, c) => acc + (c.lastSeasonGrowthDelta || 0), 0) / activeClients.length
    : 0;
  const wonderkidsCount = activeClients.filter((c) => (c.potential || 0) >= 85 && (c.age || 20) <= 22).length;
  let devScore = Math.min(99, Math.max(15, Math.round(
    30 + (stats.playersDiscovered * 4) + (avgGrowth * 8) + (wonderkidsCount * 5)
  )));

  // 3. Youth Scouting Reputation (discovering high potential gems early)
  let scoutScore = Math.min(99, Math.max(15, Math.round(
    35 + (stats.playersDiscovered * 6) + (stats.goldenBoysWon * 15)
  )));

  // 4. Elite Player Reputation (managing 85+ OVR superstars, Ballon d'Or winners, UCL players)
  const eliteCount = activeClients.filter((c) => (c.ovr || 0) >= 84).length;
  let eliteScore = Math.min(99, Math.max(10, Math.round(
    15 + (eliteCount * 12) + (stats.ballonDorsWon * 25) + (stats.totalTrophiesWon * 3)
  )));

  // 5. Club Relationship Reputation (trust from club sporting directors)
  let clubScore = Math.min(99, Math.max(15, Math.round(
    30 + (stats.totalTransferValueNegotiated * 0.25) + (stats.totalTrophiesWon * 2)
  )));

  // 6. Commercial Reputation (endorsements, boot deals, PR and image rights)
  const totalEndorsements = activeClients.reduce((acc, c) => acc + (c.endorsements?.length || 0), 0);
  let commercialScore = Math.min(99, Math.max(15, Math.round(
    20 + (totalEndorsements * 8) + (stats.totalCommissionsEarned * 0.08)
  )));

  // 7. International Reputation (cross-border transfers, multiple offices, foreign clients)
  const nationsCount = new Set(activeClients.map((c) => c.nationality)).size;
  let intScore = Math.min(99, Math.max(15, Math.round(
    25 + (nationsCount * 6) + (stats.totalTransferValueNegotiated * 0.2)
  )));

  // Overall is the weighted balance of all categories
  const overall = Math.min(99, Math.max(10, Math.round(
    (negotiationScore * 0.18) +
    (devScore * 0.18) +
    (scoutScore * 0.14) +
    (eliteScore * 0.16) +
    (clubScore * 0.12) +
    (commercialScore * 0.10) +
    (intScore * 0.12)
  )));

  return {
    overall,
    negotiation: negotiationScore,
    playerDevelopment: devScore,
    youthScouting: scoutScore,
    elitePlayers: eliteScore,
    clubRelationships: clubScore,
    commercial: commercialScore,
    international: intScore,
  };
}

// Calculate emergent specializations based on player decisions and client portfolio
export function calculateEmergentSpecializations(
  clients: AgentClient[],
  stats: AgentProfileState["careerStats"],
  offices: RegionalOffice[] = []
): {
  type: AgencySpecializationType;
  name: string;
  description: string;
  iconName: string;
  isUnlocked: boolean;
  score: number;
  bonusEffect: string;
}[] {
  const safeStats = {
    totalCommissionsEarned: 0,
    totalTransferValueNegotiated: 0,
    totalWagesNegotiated: 0,
    totalTrophiesWon: 0,
    ballonDorsWon: 0,
    goldenBoysWon: 0,
    playersDiscovered: 0,
    transfersCompleted: 0,
    biggestDeal: null,
    ...(stats || {}),
  };
  const activeClients = (clients || []).filter((c) => c.status === "ACTIVE");
  const wonderkids = activeClients.filter((c) => (c.potential || 0) >= 85 && (c.age || 20) <= 21).length;
  const superstars = activeClients.filter((c) => (c.ovr || 0) >= 85).length;
  const veterans = activeClients.filter((c) => (c.age || 20) >= 32).length;
  const freeAgents = activeClients.filter((c) => (c.contract?.wage || 0) === 0 || c.contract?.yearsLeft === 0).length;
  const lowerLeague = activeClients.filter((c) => (c.club?.tier || 1) >= 3).length;
  const southAm = activeClients.filter((c) => ["Brazil", "Argentina", "Uruguay", "Colombia", "Chile"].includes(c.nationality)).length;
  const african = activeClients.filter((c) => ["Nigeria", "Senegal", "Ghana", "Ivory Coast", "Cameroon", "Morocco", "Egypt"].includes(c.nationality)).length;
  const keepers = activeClients.filter((c) => c.position === "GK").length;
  const defenders = activeClients.filter((c) => ["CB", "LB", "RB", "LWB", "RWB"].includes(c.position)).length;
  const attackers = activeClients.filter((c) => ["ST", "CF", "LW", "RW", "CAM"].includes(c.position)).length;
  const totalEndorsements = activeClients.reduce((acc, c) => acc + (c.endorsements?.length || 0), 0);

  const list: {
    type: AgencySpecializationType;
    name: string;
    description: string;
    iconName: string;
    isUnlocked: boolean;
    score: number;
    bonusEffect: string;
  }[] = [
    {
      type: "WONDERKID_FACTORY",
      name: "Wonderkid Factory",
      description: "Famous across world football for discovering teenage prodigies and nurturing explosive growth ceilings.",
      iconName: "Sparkles",
      score: Math.min(100, wonderkids * 25 + safeStats.playersDiscovered * 10),
      isUnlocked: wonderkids >= 2 || safeStats.playersDiscovered >= 4,
      bonusEffect: "+20% youth scouting accuracy & +1 extra OVR growth boost per season for teenage clients.",
    },
    {
      type: "SUPERSTAR_BROKERS",
      name: "Superstar Brokers",
      description: "Premier agency for world-class elite athletes, record transfers, and Ballon d'Or contenders.",
      iconName: "Crown",
      score: Math.min(100, superstars * 35 + safeStats.ballonDorsWon * 40 + safeStats.totalTransferValueNegotiated * 0.3),
      isUnlocked: superstars >= 1 || safeStats.ballonDorsWon >= 1 || safeStats.totalTransferValueNegotiated >= 100,
      bonusEffect: "+25% negotiating leverage with Tier-1 clubs and access to VIP boardroom contacts.",
    },
    {
      type: "VETERAN_REVITALIZERS",
      name: "Veteran Career Architects",
      description: "Masters of securing lucrative twilight contracts, graceful transitions, and high overseas paydays.",
      iconName: "ShieldCheck",
      score: Math.min(100, veterans * 35),
      isUnlocked: veterans >= 2,
      bonusEffect: "Cushions physical decline by 50% for 30+ year old clients and unlocks overseas luxury moves.",
    },
    {
      type: "SOUTH_AMERICAN_PIPELINE",
      name: "South American Pipeline",
      description: "Unrivaled grassroots pipeline connecting Brazilian and Argentine gems directly to European powerhouses.",
      iconName: "Globe",
      score: Math.min(100, southAm * 30 + (offices.find(o => o.region === "SOUTH_AMERICA" && o.isOpen)?.tier || 0) * 35),
      isUnlocked: southAm >= 2 || (offices.find(o => o.region === "SOUTH_AMERICA" && o.isOpen)?.tier || 0) >= 1,
      bonusEffect: "+30% discovery chance of Generational South American wonderkids.",
    },
    {
      type: "AFRICAN_PIPELINE",
      name: "West African Pipeline",
      description: "Direct ties with premier West African football academies and high-athleticism prospects.",
      iconName: "Zap",
      score: Math.min(100, african * 30 + (offices.find(o => o.region === "AFRICA" && o.isOpen)?.tier || 0) * 35),
      isUnlocked: african >= 2 || (offices.find(o => o.region === "AFRICA" && o.isOpen)?.tier || 0) >= 1,
      bonusEffect: "+35% grassroots talent intake discovery and higher raw physical attributes.",
    },
    {
      type: "COMMERCIAL_TITANS",
      name: "Commercial Brand Titans",
      description: "Specialized in lucrative brand boot deals, billboard campaigns, and high off-pitch revenue.",
      iconName: "Coins",
      score: Math.min(100, totalEndorsements * 25 + stats.totalCommissionsEarned * 0.1),
      isUnlocked: totalEndorsements >= 2 || stats.totalCommissionsEarned >= 5000,
      bonusEffect: "+30% annual endorsement values and +5% higher commercial agency commission cuts.",
    },
    {
      type: "LOWER_LEAGUE_GRINDERS",
      name: "Lower League Kingmakers",
      description: "Masters of taking hungry lower division talents and navigating step-up promotion transfers.",
      iconName: "TrendingUp",
      score: Math.min(100, lowerLeague * 30),
      isUnlocked: lowerLeague >= 2,
      bonusEffect: "+25% willing move rate from Tier-2 and Tier-3 clubs seeking hungry talent.",
    },
    {
      type: "ATTACKING_PRODIGIES",
      name: "Attacking Maestro Guild",
      description: "Famous for representing clinical goalscorers, explosive wingers, and creative playmakers.",
      iconName: "Flame",
      score: Math.min(100, attackers * 25),
      isUnlocked: attackers >= 3,
      bonusEffect: "+10% client goal output simulation and higher Golden Boot contention.",
    },
  ];

  return list;
}

// Calculate Client Capacity with full breakdown and complexity load
export function calculateClientCapacity(
  agent: AgentProfileState,
  staff: AgencyStaffMember[] = [],
  offices: RegionalOffice[] = []
): {
  maxCapacity: number;
  currentLoad: number;
  availableCapacity: number;
  isAtCapacity: boolean;
  breakdown: {
    baseCapacity: number;
    staffBonus: number;
    officeBonus: number;
    upgradesBonus: number;
  };
} {
  const rep = agent.reputation || 20;
  const baseCapacity = 4 + Math.floor(rep / 12);

  // Staff contribution: Player care reps (+3 each), Negotiators (+2), Regional directors (+2), PR (+1)
  let staffBonus = 0;
  staff.forEach((s) => {
    if (s.role === "PLAYER_CARE_REP") staffBonus += 3;
    else if (s.role === "LEAD_NEGOTIATOR") staffBonus += 2;
    else if (s.role === "REGIONAL_DIRECTOR") staffBonus += 2;
    else if (s.role === "PR_SPECIALIST") staffBonus += 1;
    else staffBonus += 0.5;
  });
  staffBonus = Math.floor(staffBonus);

  // Regional offices bonus (+3 per tier)
  let officeBonus = 0;
  offices.forEach((o) => {
    if (o.isOpen) officeBonus += o.tier * 2;
  });

  // Upgrades bonus (recruitment upgrade adds +2 per level)
  const upgradesBonus = ((agent.upgrades?.recruitment || 1) - 1) * 2;

  const maxCapacity = baseCapacity + staffBonus + officeBonus + upgradesBonus;

  // Complexity Load: Superstars (85+ OVR) take 1.5, regular pros take 1.0, youth takes 0.75
  // (We'll calculate currentLoad from active clients in calling component)
  return {
    maxCapacity,
    currentLoad: 0,
    availableCapacity: maxCapacity,
    isAtCapacity: false,
    breakdown: {
      baseCapacity,
      staffBonus,
      officeBonus,
      upgradesBonus,
    },
  };
}

// Calculate recurring monthly expenses and financial statements (Tighter hardcore cashflow realism)
export function calculateAgencyFinancials(
  agent: AgentProfileState,
  clients: AgentClient[],
  staff: AgencyStaffMember[] = [],
  offices: RegionalOffice[] = [],
  academies: WonderkidAcademyHub[] = []
): AgencyFinancialStatement {
  const activeClients = clients.filter((c) => c.status === "ACTIVE");
  const tierSpec = LICENSE_TIER_SPECS[agent.agencyTier] || LICENSE_TIER_SPECS.LOCAL;

  // Monthly Income:
  // 1. Client Wage Commissions (strictly capped by agency FIFA license tier)
  let monthlyWageCommissions = 0;
  activeClients.forEach((c) => {
    const annualWage = (c.salary || 0) * 52 * 1000;
    const effectiveCut = Math.min(c.agentCommissionCut || 6, tierSpec.commissionCap);
    const cut = annualWage * (effectiveCut / 100);
    monthlyWageCommissions += cut / 12;
  });

  // 2. Commercial / Endorsement Cuts
  let monthlyCommercialCuts = 0;
  activeClients.forEach((c) => {
    (c.endorsements || []).forEach((end) => {
      const cut = (end.annualValue * 1000) * (end.agencyCutPercent / 100);
      monthlyCommercialCuts += cut / 12;
    });
  });

  const totalMonthlyRevenue = Math.round(monthlyWageCommissions + monthlyCommercialCuts);

  // Realistic operating scale — no artificial starter subsidy!
  const tierScale =
    agent.agencyTier === "GLOBAL_ELITE"
      ? 2.2
      : agent.agencyTier === "CONTINENTAL"
        ? 1.55
        : agent.agencyTier === "NATIONAL"
          ? 1.1
          : 0.78;

  // Monthly Expenses:
  const staffSalaries = Math.round(
    staff.reduce((acc, s) => acc + (s.monthlySalary || 0), 0)
  );
  const officeLeases = offices.reduce((acc, o) => acc + (o.isOpen ? (o.monthlyLeaseCost || 0) : 0), 0);
  const academyMaintenance = academies.reduce((acc, a) => acc + (a.unlocked ? (a.monthlyMaintenance || 0) : 0), 0);

  const scoutingOps = Math.round((1600 + (staff.filter(s => s.role === "CHIEF_SCOUT").length * 1000)) * tierScale) + academyMaintenance;
  const legalRetainers = Math.round((1400 + (staff.filter(s => s.role === "LEGAL_COUNSEL").length * 900)) * tierScale);
  const travelHospitality = Math.round((950 + (activeClients.length * 260)) * tierScale);
  const marketingPR = Math.round((800 + (staff.filter(s => s.role === "PR_SPECIALIST").length * 700)) * tierScale);
  const playerCare = Math.round((650 + (staff.filter(s => s.role === "PLAYER_CARE_REP").length * 500)) * tierScale);

  const totalMonthlyExpenses = Math.round(
    staffSalaries + officeLeases + scoutingOps + legalRetainers + travelHospitality + marketingPR + playerCare
  );

  // Minimal consulting revenue only once reputation is established
  const consultationFees = Math.round(Math.max(0, (agent.reputation || 10) - 10) * 28);
  const netMonthlyProfit = totalMonthlyRevenue + consultationFees - totalMonthlyExpenses;

  // Agency Valuation (€M)
  const squadMktVal = activeClients.reduce((acc, c) => acc + (c.marketValue || 0), 0);
  const annualRevMillions = (totalMonthlyRevenue * 12) / 1000000;
  const fundsMillions = agent.funds / 1000000;
  const rep = agent.reputation || 15;

  const agencyValuationMillions = Number((
    (squadMktVal * 0.14) +
    (annualRevMillions * 3.2) +
    (rep * 0.08) +
    fundsMillions
  ).toFixed(2));

  return {
    monthlyIncome: {
      wageCommissions: Math.round(monthlyWageCommissions),
      endorsementCuts: Math.round(monthlyCommercialCuts),
      transferCommissions: 0,
      consultationFees,
      total: totalMonthlyRevenue + consultationFees,
    },
    monthlyExpenses: {
      staffSalaries,
      officeLeases,
      travelAndHospitality: travelHospitality,
      scoutingOperations: scoutingOps,
      legalRetainers,
      marketingAndPR: marketingPR,
      playerCareServices: playerCare,
      total: totalMonthlyExpenses,
    },
    netMonthlyProfit,
    agencyValuation: agencyValuationMillions,
    currentCashBalance: agent.funds,
  };
}

// Check and generate dynamic poaching alerts with warning signs
export function checkAndGeneratePoachingAlerts(
  clients: AgentClient[],
  rivals: RivalAgentState[] = [],
  staff: AgencyStaffMember[] = [],
  year: number
): PoachingAlert[] {
  const alerts: PoachingAlert[] = [];
  const hasPlayerCare = staff.some((s) => s.role === "PLAYER_CARE_REP");

  clients.forEach((c) => {
    if (c.status !== "ACTIVE") return;

    // Poaching risk factors:
    // Low happiness (<55), low trust (<50), contract expiring (<1 yr), superstar player with low agent tier
    const isUnhappy = (c.happiness || 70) < 55;
    const isLowTrust = (c.trustWithAgent || 70) < 50;
    const isExpiring = (c.contract?.yearsLeft || 2) <= 1;
    const isElite = (c.ovr || 70) >= 80;

    if ((isUnhappy || isLowTrust || (isExpiring && isElite)) && Math.random() > 0.4) {
      const rival = sample(rivals) || { name: "Jonathan Barnett", agencyName: "CAA Stellar", reputationStars: 5 };
      const severity = (c.trustWithAgent < 35 || c.happiness < 40) ? "CRITICAL" : "HIGH";

      let warningSign = "Player expressed subtle doubts about the agency's negotiation leverage.";
      if (isUnhappy) warningSign = `${c.name} feels his career ambition has outpaced current agency representation.`;
      if (isExpiring) warningSign = `${rival.name} is offering a €500k sign-on bonus if ${c.name} switches representation before contract expiry!`;

      alerts.push({
        id: nextAgentUid(`poach_${c.id}_${year}`),
        clientId: c.id,
        clientName: c.name,
        clientOvr: c.ovr,
        clientClub: c.club?.name || "Club",
        rivalAgentName: rival.name,
        rivalAgencyName: rival.agencyName,
        severity: hasPlayerCare ? "MEDIUM" : severity,
        warningSign: hasPlayerCare ? `[Care Rep Mitigated] ${warningSign}` : warningSign,
        timeRemainingWeeks: hasPlayerCare ? 8 : 4,
        availableActions: [
          {
            id: "act_care_summit",
            label: "Dispatch Player-Care Rep for 1-on-1 Summit",
            cost: 2000,
            trustImpact: +18,
            happinessImpact: +15,
            description: "Resolve personal and family concerns, restore relationship trust immediately.",
          },
          {
            id: "act_wage_bump",
            label: "Fast-Track Immediate Contract Renewal",
            cost: 5000,
            trustImpact: +25,
            happinessImpact: +20,
            description: "Initiate emergency contract extension with current club with an improved wage.",
          },
          {
            id: "act_loyalty_gift",
            label: "Offer Commercial Loyalty Bonus",
            cost: 15000,
            trustImpact: +15,
            happinessImpact: +10,
            description: "Provide personal financial endorsement bonus from agency funds.",
          },
        ],
      });
    }
  });

  return alerts;
}

// ==========================================
// 1. WONDERKID SCOUTING ACADEMY ENGINE
// ==========================================

export function generateInitialWonderkidAcademies(): WonderkidAcademyHub[] {
  return [
    {
      id: "acad_eu_west",
      regionKey: "EUROPE",
      name: "Clairefontaine & De Toekomst Network",
      country: "France / Netherlands",
      tier: 1,
      level: 1,
      upgradeCost: 65000,
      facilities: ["Parisian Banlieue Scouting Post", "Dutch Youth Watchlist"],
      scoutReach: 62,
      wonderkidsDiscovered: 3,
      rivalAgentPresence: "DOMINANT",
      specializedArchetypes: ["Total Football Prodigy", "Press-Resistant Midfielder", "Modern Complete Forward"],
      unlocked: true,
      monthlyMaintenance: 2400,
      perkDescription: "High tactical readiness; fiercely contested by Europe's top super-agencies.",
    },
    {
      id: "acad_eu_iberia",
      regionKey: "EUROPE",
      name: "Iberian Youth Hotbed",
      country: "Spain / Portugal",
      tier: 1,
      level: 1,
      upgradeCost: 58000,
      facilities: ["Lisbon Alcochete Watchpost", "Segunda B / Youth Scout Desk"],
      scoutReach: 60,
      wonderkidsDiscovered: 2,
      rivalAgentPresence: "AGGRESSIVE",
      specializedArchetypes: ["Tiki-Taka Prodigy", "Inverted Flank Magician", "Ball-Playing Defender"],
      unlocked: true,
      monthlyMaintenance: 2100,
      perkDescription: "High resale liquidity and technical floor; Gestifute monitors every breakout teen.",
    },
    {
      id: "acad_sa_brazil",
      regionKey: "SOUTH_AMERICA",
      name: "Santos & São Paulo Grassroots Network",
      country: "Brazil",
      tier: 1,
      level: 1,
      upgradeCost: 75000,
      facilities: ["Favela Street Scouts", "São Paulo Copinha Watchers"],
      scoutReach: 58,
      wonderkidsDiscovered: 4,
      rivalAgentPresence: "AGGRESSIVE",
      specializedArchetypes: ["Favela Dribbler", "Samba Magician", "Explosive Winger"],
      unlocked: false,
      monthlyMaintenance: 2200,
      perkDescription: "+30% chance to unearth 5-star flair prodigies; high signing bonus & relocation demands.",
    },
    {
      id: "acad_sa_argentina",
      regionKey: "SOUTH_AMERICA",
      name: "Rio de la Plata & Andean Academy Hub",
      country: "Argentina / Ecuador / Colombia",
      tier: 1,
      level: 1,
      upgradeCost: 62000,
      facilities: ["Buenos Aires Semillero Post", "Quito IDV Talent Link"],
      scoutReach: 55,
      wonderkidsDiscovered: 3,
      rivalAgentPresence: "MODERATE",
      specializedArchetypes: ["Enganche Playmaker", "Tenacious Box-to-Box", "Clinical Poacher"],
      unlocked: false,
      monthlyMaintenance: 1800,
      perkDescription: "High-composure playmakers and gritty midfielders with strong European resale upside.",
    },
    {
      id: "acad_afr_west",
      regionKey: "AFRICA",
      name: "West African Talent Pipeline",
      country: "Senegal / Ivory Coast / Nigeria / Ghana",
      tier: 1,
      level: 1,
      upgradeCost: 48000,
      facilities: ["Dakar Generation Scouts", "Abidjan & Accra Grassroots Link"],
      scoutReach: 56,
      wonderkidsDiscovered: 3,
      rivalAgentPresence: "MODERATE",
      specializedArchetypes: ["African Speed Merchant", "Physical Powerhouse Anchor", "Direct Flank Sprinter"],
      unlocked: false,
      monthlyMaintenance: 1500,
      perkDescription: "Explosive, physically gifted 16-year-olds with lower upfront fees before Europe notices.",
    },
    {
      id: "acad_afr_north",
      regionKey: "AFRICA",
      name: "North African Technical Academy",
      country: "Morocco / Egypt / Algeria",
      tier: 1,
      level: 1,
      upgradeCost: 45000,
      facilities: ["Casablanca Academy Base", "Cairo Nile Youth Unit"],
      scoutReach: 52,
      wonderkidsDiscovered: 2,
      rivalAgentPresence: "LOW",
      specializedArchetypes: ["Technical Flank Wizard", "Deep-Lying Dictator", "Agile Sweeper"],
      unlocked: false,
      monthlyMaintenance: 1400,
      perkDescription: "Under-scouted technical dribblers and creators with low rival agency interference.",
    },
    {
      id: "acad_asia_east",
      regionKey: "ASIA",
      name: "East Asia Technical Pipeline",
      country: "Japan / South Korea / Uzbekistan",
      tier: 1,
      level: 1,
      upgradeCost: 52000,
      facilities: ["Tokyo J-Youth Analytics Post", "Seoul K-League Academy Desk"],
      scoutReach: 54,
      wonderkidsDiscovered: 2,
      rivalAgentPresence: "LOW",
      specializedArchetypes: ["High-Workrate Pressing Engine", "Technical Pocket Creator", "Two-Footed Winger"],
      unlocked: false,
      monthlyMaintenance: 1600,
      perkDescription: "Ultra-professional, low-bust-risk prospects with high discipline and immediate European adaptability.",
    },
    {
      id: "acad_na_mls",
      regionKey: "NORTH_AMERICA",
      name: "North & Central America Pro Pathway",
      country: "USA / Mexico / Canada",
      tier: 1,
      level: 1,
      upgradeCost: 55000,
      facilities: ["MLS Next Pro Scout Bureau", "Liga MX Fuerzas Básicas Link"],
      scoutReach: 54,
      wonderkidsDiscovered: 2,
      rivalAgentPresence: "MODERATE",
      specializedArchetypes: ["Athletic Box-to-Box", "Explosive Wingback", "Fearless Street #10"],
      unlocked: false,
      monthlyMaintenance: 1700,
      perkDescription: "High commercial endorsement upside paired with rising MLS/Liga MX teenage talent.",
    },
    {
      id: "acad_ee_balkans",
      regionKey: "EASTERN_EUROPE",
      name: "Balkans & Eastern Europe Talent Foundry",
      country: "Croatia / Serbia / Ukraine / Poland",
      tier: 1,
      level: 1,
      upgradeCost: 48000,
      facilities: ["Zagreb & Belgrade Youth Watch", "Kyiv & Warsaw Scout Desk"],
      scoutReach: 58,
      wonderkidsDiscovered: 3,
      rivalAgentPresence: "MODERATE",
      specializedArchetypes: ["Balkan Metronome #10", "Aerial Towering CB", "Clinical Target #9"],
      unlocked: false,
      monthlyMaintenance: 1500,
      perkDescription: "Elite technical fundamentals and mental steel at affordable early-career valuations.",
    },
    {
      id: "acad_eu_nordics",
      regionKey: "EUROPE",
      name: "Nordics & Benelux Development Lab",
      country: "Norway / Denmark / Sweden / Belgium",
      tier: 1,
      level: 1,
      upgradeCost: 50000,
      facilities: ["Scandinavian Data Scout Hub", "Belgian Youth Integration Desk"],
      scoutReach: 56,
      wonderkidsDiscovered: 2,
      rivalAgentPresence: "MODERATE",
      specializedArchetypes: ["Two-Footed Pressing CM", "Athletic Channel Striker", "Ball-Playing Stopper"],
      unlocked: false,
      monthlyMaintenance: 1600,
      perkDescription: "Rapid first-team exposure at age 16–17 with clean low-drama family entourages.",
    },
  ];
}

function buildRawWonderkidEntry(params: {
  id: string;
  name: string;
  age: number;
  nationality: string;
  position: string;
  academyOrigin: string;
  regionKey: RawWonderkidTalent["regionKey"];
  ovr: number;
  actualPotential: number;
  rawPlaystyle: string;
  backgroundStory: string;
  signingBonus: number;
  schoolingArrangement: boolean;
  familyRelocation: boolean;
  rivals: RawWonderkidTalent["rivalAgentsChasing"];
  riskFactors: string[];
  discoveredDate: string;
  estimatedValue: number;
  marketInterestCount: number;
}): RawWonderkidTalent {
  const hidden = rollHiddenProspectProfile(params.name, params.age, params.actualPotential);
  // Deep Fog-of-War on raw wonderkids: wide initial Stage-1 range so players must scout before overpaying!
  const fogged = computeFoggedEstimate(params.ovr, params.actualPotential, 1, 5, hidden.scoutErrorOffset);
  const { requiredTier, minRep } = getRequiredTier(params.ovr, params.estimatedValue, true, params.actualPotential);
  return {
    id: params.id,
    name: params.name,
    age: params.age,
    nationality: params.nationality,
    position: params.position,
    academyOrigin: params.academyOrigin,
    regionKey: params.regionKey,
    ovr: params.ovr,
    actualPotential: params.actualPotential,
    potentialMin: fogged.estimatedPotentialMin,
    potentialMax: fogged.estimatedPotentialMax,
    reportLevel: 1,
    rarityTier:
      params.actualPotential >= 90
        ? "Generational"
        : params.actualPotential >= 85
          ? "Elite"
          : params.actualPotential >= 79
            ? "High Level"
            : "Professional",
    rawPlaystyle: params.rawPlaystyle,
    backgroundStory: params.backgroundStory,
    scoutAccuracy: fogged.scoutConfidence,
    scoutConfidence: fogged.scoutConfidence,
    unrepresented: true,
    requiredTier,
    minimumReputation: minRep,
    hiddenBustRisk: hidden.hiddenBustRisk,
    hiddenDevArchetype: hidden.hiddenDevArchetype,
    entourageProfile: hidden.entourageProfile,
    scoutingPending: null,
    rivalAgentsChasing: params.rivals,
    familyDemands: {
      signingBonus: params.signingBonus,
      schoolingArrangement: params.schoolingArrangement,
      familyRelocation: params.familyRelocation,
    },
    representationPitchStatus: "UNCONTACTED",
    riskFactors: params.riskFactors,
    discoveredDate: params.discoveredDate,
    estimatedValue: params.estimatedValue,
    marketInterestCount: params.marketInterestCount,
  };
}

export function generateRawWonderkids(
  year: number,
  academies: WonderkidAcademyHub[]
): RawWonderkidTalent[] {
  if (year === 2026) {
    // 24 Global Unrepresented U15-U17 Academy Talents across ALL 6 regions
    // Deliberate mix: affordable Local-tier sleepers (POT 79-85), National-tier risers (POT 86-88), and contested Continental/Global prodigies (POT 89-95)
    return [
      // --- EUROPE (Western, Iberian, Nordics) ---
      buildRawWonderkidEntry({
        id: `wk_raw_eu1_${year}`, name: "Aurélien Lefèvre", age: 16, nationality: "France", position: "CM",
        academyOrigin: "INF Clairefontaine / Rennes U17", regionKey: "EUROPE", ovr: 67, actualPotential: 92,
        rawPlaystyle: "Modern Box-to-Box Engine",
        backgroundStory: "Touted as the complete French midfield dynamo. Flawless ball retention under heavy press.",
        signingBonus: 75000, schoolingArrangement: true, familyRelocation: false,
        rivals: [
          { agentName: "Jonathan Barnett", agencyName: "CAA Stellar", offerStrength: 86, daysLeft: 12 },
          { agentName: "Jorge Mendes", agencyName: "Gestifute Global", offerStrength: 89, daysLeft: 9 },
        ],
        riskFactors: ["Rival Bidding War", "High Family Expectations"], discoveredDate: "3 Sep 2026", estimatedValue: 6.2, marketInterestCount: 8,
      }),
      buildRawWonderkidEntry({
        id: `wk_raw_eu2_${year}`, name: "Tiago Cerqueira", age: 16, nationality: "Portugal", position: "RW",
        academyOrigin: "Sporting CP Academia Alcochete", regionKey: "EUROPE", ovr: 65, actualPotential: 89,
        rawPlaystyle: "Inverted Flank Wizard",
        backgroundStory: "Electrifying left-footed winger in the storied Alcochete lineage with razor-sharp 1v1 feints.",
        signingBonus: 55000, schoolingArrangement: true, familyRelocation: false,
        rivals: [{ agentName: "Jorge Mendes", agencyName: "Gestifute Global", offerStrength: 84, daysLeft: 14 }],
        riskFactors: ["Over-Dribbling", "Gestifute Home Turf"], discoveredDate: "4 Sep 2026", estimatedValue: 4.5, marketInterestCount: 5,
      }),
      buildRawWonderkidEntry({
        id: `wk_raw_eu3_${year}`, name: "Callum Pritchard", age: 16, nationality: "England", position: "CM",
        academyOrigin: "Crewe Alexandra / EFL Youth", regionKey: "EUROPE", ovr: 61, actualPotential: 83,
        rawPlaystyle: "Relentless Pressing Midfielder",
        backgroundStory: "Unrepresented EFL academy captain quietly dominating U18 fixtures with tireless passing range.",
        signingBonus: 12000, schoolingArrangement: true, familyRelocation: false,
        rivals: [],
        riskFactors: ["Lower-Division Step-Up"], discoveredDate: "5 Sep 2026", estimatedValue: 1.4, marketInterestCount: 2,
      }),
      buildRawWonderkidEntry({
        id: `wk_raw_eu4_${year}`, name: "Bram Vermeulen", age: 16, nationality: "Netherlands", position: "CB",
        academyOrigin: "AZ Alkmaar Youth Lab", regionKey: "EUROPE", ovr: 63, actualPotential: 86,
        rawPlaystyle: "Ball-Playing Sweeper CB",
        backgroundStory: "Two-footed Dutch center-back breaking lines from deep with calm composure.",
        signingBonus: 26000, schoolingArrangement: true, familyRelocation: false,
        rivals: [{ agentName: "Rafaela Pimenta", agencyName: "One Sports Global", offerStrength: 74, daysLeft: 18 }],
        riskFactors: ["Aerial Strength"], discoveredDate: "6 Sep 2026", estimatedValue: 2.6, marketInterestCount: 3,
      }),
      buildRawWonderkidEntry({
        id: `wk_raw_eu5_${year}`, name: "Unai Gorostiza", age: 16, nationality: "Spain", position: "LB",
        academyOrigin: "Real Sociedad Zubieta", regionKey: "EUROPE", ovr: 62, actualPotential: 84,
        rawPlaystyle: "Technical Overlapping Fullback",
        backgroundStory: "Disciplined Basque left-back with laser-accurate early crosses and high professionalism.",
        signingBonus: 16000, schoolingArrangement: true, familyRelocation: false,
        rivals: [],
        riskFactors: ["Pace Ceiling"], discoveredDate: "7 Sep 2026", estimatedValue: 1.8, marketInterestCount: 2,
      }),
      buildRawWonderkidEntry({
        id: `wk_raw_eu6_${year}`, name: "Kasper Lindholm", age: 16, nationality: "Denmark", position: "ST",
        academyOrigin: "FC Nordsjælland Youth", regionKey: "EUROPE", ovr: 63, actualPotential: 85,
        rawPlaystyle: "Pressing Channel Finisher",
        backgroundStory: "Tall Scandinavian striker already training with first-team squad in Superliga preseason.",
        signingBonus: 18000, schoolingArrangement: true, familyRelocation: false,
        rivals: [{ agentName: "Volker Struth", agencyName: "Sports360", offerStrength: 71, daysLeft: 21 }],
        riskFactors: ["Physical Adaptation"], discoveredDate: "8 Sep 2026", estimatedValue: 2.1, marketInterestCount: 3,
      }),

      // --- SOUTH AMERICA ---
      buildRawWonderkidEntry({
        id: `wk_raw_sa1_${year}`, name: "Kauã 'Nenê' Silva", age: 16, nationality: "Brazil", position: "LW",
        academyOrigin: "Santos Meninos da Vila", regionKey: "SOUTH_AMERICA", ovr: 66, actualPotential: 93,
        rawPlaystyle: "Favela Dribbler",
        backgroundStory: "Spotted in beachfront futsal leagues of São Vicente. Impossible hip agility and viral Copinha reels.",
        signingBonus: 85000, schoolingArrangement: true, familyRelocation: true,
        rivals: [
          { agentName: "Jorge Mendes", agencyName: "Gestifute Global", offerStrength: 88, daysLeft: 10 },
          { agentName: "Pini Zahavi", agencyName: "Gol International", offerStrength: 82, daysLeft: 14 },
        ],
        riskFactors: ["Homesickness Risk", "Volatile Hype Pressure"], discoveredDate: "2 Sep 2026", estimatedValue: 5.4, marketInterestCount: 7,
      }),
      buildRawWonderkidEntry({
        id: `wk_raw_sa2_${year}`, name: "Mateo Benítez", age: 16, nationality: "Argentina", position: "CAM",
        academyOrigin: "Argentinos Juniors El Semillero", regionKey: "SOUTH_AMERICA", ovr: 65, actualPotential: 90,
        rawPlaystyle: "Classic Enganche Playmaker",
        backgroundStory: "Low center of gravity and lethal vision for split-second through balls in Buenos Aires youth derbies.",
        signingBonus: 60000, schoolingArrangement: true, familyRelocation: false,
        rivals: [{ agentName: "Pini Zahavi", agencyName: "Gol International", offerStrength: 81, daysLeft: 13 }],
        riskFactors: ["Physical Duels", "Demanding Entourage"], discoveredDate: "5 Sep 2026", estimatedValue: 4.1, marketInterestCount: 5,
      }),
      buildRawWonderkidEntry({
        id: `wk_raw_sa3_${year}`, name: "Jhonatan Caicedo-Mina", age: 16, nationality: "Ecuador", position: "CDM",
        academyOrigin: "Independiente del Valle U17", regionKey: "SOUTH_AMERICA", ovr: 62, actualPotential: 87,
        rawPlaystyle: "Tireless Ball-Winning Anchor",
        backgroundStory: "Latest jewel off the renowned Sangolquí conveyor belt; covers every blade of grass at altitude.",
        signingBonus: 24000, schoolingArrangement: true, familyRelocation: true,
        rivals: [{ agentName: "Ali Barat", agencyName: "Epic Sports", offerStrength: 76, daysLeft: 19 }],
        riskFactors: ["European Work Permit"], discoveredDate: "6 Sep 2026", estimatedValue: 2.8, marketInterestCount: 4,
      }),
      buildRawWonderkidEntry({
        id: `wk_raw_sa4_${year}`, name: "Enzo Arancibia", age: 16, nationality: "Uruguay", position: "CB",
        academyOrigin: "Defensor Sporting Youth", regionKey: "SOUTH_AMERICA", ovr: 60, actualPotential: 83,
        rawPlaystyle: "Garra Charrúa Stopper",
        backgroundStory: "Fearless Montevidean defender organizing backlines twice his age with old-school grit.",
        signingBonus: 11000, schoolingArrangement: false, familyRelocation: false,
        rivals: [],
        riskFactors: ["Card Discipline"], discoveredDate: "9 Sep 2026", estimatedValue: 1.3, marketInterestCount: 2,
      }),
      buildRawWonderkidEntry({
        id: `wk_raw_sa5_${year}`, name: "Braulio Mendoza", age: 16, nationality: "Colombia", position: "RW",
        academyOrigin: "Envigado Cantera de Héroes", regionKey: "SOUTH_AMERICA", ovr: 61, actualPotential: 85,
        rawPlaystyle: "Explosive Counter Winger",
        backgroundStory: "Raw speedster from the academy that produced James Rodríguez and Jhon Durán.",
        signingBonus: 15000, schoolingArrangement: true, familyRelocation: false,
        rivals: [],
        riskFactors: ["Decision Making"], discoveredDate: "10 Sep 2026", estimatedValue: 1.7, marketInterestCount: 3,
      }),

      // --- AFRICA ---
      buildRawWonderkidEntry({
        id: `wk_raw_af1_${year}`, name: "Mamadou Diarra", age: 16, nationality: "Senegal", position: "ST",
        academyOrigin: "Generation Foot Dakar", regionKey: "AFRICA", ovr: 65, actualPotential: 91,
        rawPlaystyle: "African Speed Merchant",
        backgroundStory: "Clocked 10.7s in 100m at age 15. Devastating acceleration with ice-cold breakaway finishing.",
        signingBonus: 65000, schoolingArrangement: true, familyRelocation: true,
        rivals: [
          { agentName: "Ali Barat", agencyName: "Epic Sports", offerStrength: 82, daysLeft: 11 },
          { agentName: "Rafaela Pimenta", agencyName: "One Sports Global", offerStrength: 85, daysLeft: 8 },
        ],
        riskFactors: ["Tactical Adaptation", "Work Permit Timeline"], discoveredDate: "4 Sep 2026", estimatedValue: 4.6, marketInterestCount: 6,
      }),
      buildRawWonderkidEntry({
        id: `wk_raw_af2_${year}`, name: "Yassine Mansouri", age: 16, nationality: "Morocco", position: "RW",
        academyOrigin: "Mohammed VI Football Academy", regionKey: "AFRICA", ovr: 63, actualPotential: 87,
        rawPlaystyle: "Technical Flank Wizard",
        backgroundStory: "Master of tight-space dribbling and curled far-post finishes at the North African U17 finals.",
        signingBonus: 28000, schoolingArrangement: false, familyRelocation: false,
        rivals: [{ agentName: "Kia Joorabchian", agencyName: "Sports Invest", offerStrength: 74, daysLeft: 16 }],
        riskFactors: ["Endurance Stamina"], discoveredDate: "7 Sep 2026", estimatedValue: 2.9, marketInterestCount: 4,
      }),
      buildRawWonderkidEntry({
        id: `wk_raw_af3_${year}`, name: "Chinedu Okafor", age: 16, nationality: "Nigeria", position: "ST",
        academyOrigin: "Beyond Limits Academy Lagos", regionKey: "AFRICA", ovr: 61, actualPotential: 85,
        rawPlaystyle: "Explosive Aerial Striker",
        backgroundStory: "Viareggio Cup standout with terrifying leap and relentless channel runs.",
        signingBonus: 14000, schoolingArrangement: true, familyRelocation: true,
        rivals: [],
        riskFactors: ["First-Touch Consistency"], discoveredDate: "8 Sep 2026", estimatedValue: 1.6, marketInterestCount: 2,
      }),
      buildRawWonderkidEntry({
        id: `wk_raw_af4_${year}`, name: "Kwame Mensah-Bonsu", age: 16, nationality: "Ghana", position: "CM",
        academyOrigin: "Right to Dream Accra", regionKey: "AFRICA", ovr: 60, actualPotential: 84,
        rawPlaystyle: "Press-Proof Box-to-Box",
        backgroundStory: "Composed academic athlete schooled in possession football with natural leadership.",
        signingBonus: 12000, schoolingArrangement: true, familyRelocation: false,
        rivals: [],
        riskFactors: ["Physical Frame"], discoveredDate: "10 Sep 2026", estimatedValue: 1.4, marketInterestCount: 2,
      }),

      // --- ASIA ---
      buildRawWonderkidEntry({
        id: `wk_raw_as1_${year}`, name: "Haruto Fujimoto", age: 16, nationality: "Japan", position: "CAM",
        academyOrigin: "FC Tokyo U18 Musashino", regionKey: "ASIA", ovr: 63, actualPotential: 88,
        rawPlaystyle: "Velvet-Touch Pocket Creator",
        backgroundStory: "Two-footed J-Youth playmaker already logging senior cup minutes with razor tactical IQ.",
        signingBonus: 32000, schoolingArrangement: true, familyRelocation: false,
        rivals: [{ agentName: "Volker Struth", agencyName: "Sports360", offerStrength: 75, daysLeft: 17 }],
        riskFactors: ["Physical Duels"], discoveredDate: "5 Sep 2026", estimatedValue: 3.1, marketInterestCount: 4,
      }),
      buildRawWonderkidEntry({
        id: `wk_raw_as2_${year}`, name: "Min-Jun Seo", age: 16, nationality: "South Korea", position: "LW",
        academyOrigin: "Suwon Samsung Bluewings U18", regionKey: "ASIA", ovr: 61, actualPotential: 85,
        rawPlaystyle: "Two-Footed Vertical Winger",
        backgroundStory: "Relentless work-rate winger modeling his game on Son Heung-min's diagonal bursts.",
        signingBonus: 16000, schoolingArrangement: true, familyRelocation: false,
        rivals: [],
        riskFactors: ["Language Adaptation"], discoveredDate: "7 Sep 2026", estimatedValue: 1.9, marketInterestCount: 3,
      }),
      buildRawWonderkidEntry({
        id: `wk_raw_as3_${year}`, name: "Sardorbek Karimov", age: 16, nationality: "Uzbekistan", position: "CB",
        academyOrigin: "Bunyodkor Tashkent Youth", regionKey: "ASIA", ovr: 60, actualPotential: 84,
        rawPlaystyle: "Blistering Recovery Stopper",
        backgroundStory: "Following Khusanov's blueprint: fearless Central Asian defender with elite recovery speed.",
        signingBonus: 11000, schoolingArrangement: false, familyRelocation: false,
        rivals: [],
        riskFactors: ["Ball Progression"], discoveredDate: "9 Sep 2026", estimatedValue: 1.2, marketInterestCount: 2,
      }),

      // --- NORTH AMERICA ---
      buildRawWonderkidEntry({
        id: `wk_raw_na1_${year}`, name: "Mateo Ramírez-Cruz", age: 16, nationality: "Mexico", position: "CAM",
        academyOrigin: "CF Pachuca Tuzos Academy", regionKey: "NORTH_AMERICA", ovr: 63, actualPotential: 88,
        rawPlaystyle: "Fearless Street #10",
        backgroundStory: "Pachuca's latest teenage gem weaving through senior defenders in Liga MX youth playoffs.",
        signingBonus: 34000, schoolingArrangement: true, familyRelocation: false,
        rivals: [{ agentName: "Jonathan Barnett", agencyName: "CAA Stellar", offerStrength: 77, daysLeft: 16 }],
        riskFactors: ["High Domestic Transfer Clause"], discoveredDate: "5 Sep 2026", estimatedValue: 3.2, marketInterestCount: 4,
      }),
      buildRawWonderkidEntry({
        id: `wk_raw_na2_${year}`, name: "Caleb Thornton", age: 16, nationality: "USA", position: "RB",
        academyOrigin: "Philadelphia Union Academy", regionKey: "NORTH_AMERICA", ovr: 61, actualPotential: 84,
        rawPlaystyle: "Athletic Overlapping Wingback",
        backgroundStory: "Relentless MLS Next Pro fullback drawing early German Bundesliga trial invites.",
        signingBonus: 15000, schoolingArrangement: true, familyRelocation: false,
        rivals: [],
        riskFactors: ["Defensive Positioning"], discoveredDate: "8 Sep 2026", estimatedValue: 1.7, marketInterestCount: 3,
      }),
      buildRawWonderkidEntry({
        id: `wk_raw_na3_${year}`, name: "Liam Deschamps", age: 16, nationality: "Canada", position: "ST",
        academyOrigin: "CF Montréal Academy", regionKey: "NORTH_AMERICA", ovr: 60, actualPotential: 83,
        rawPlaystyle: "Explosive Counter Striker",
        backgroundStory: "Lightning-quick bilingual forward thriving in youth international tournaments.",
        signingBonus: 12000, schoolingArrangement: true, familyRelocation: false,
        rivals: [],
        riskFactors: ["Hold-Up Play"], discoveredDate: "10 Sep 2026", estimatedValue: 1.3, marketInterestCount: 2,
      }),

      // --- EASTERN EUROPE / BALKANS ---
      buildRawWonderkidEntry({
        id: `wk_raw_ee1_${year}`, name: "Luka Kovačević", age: 16, nationality: "Croatia", position: "CM",
        academyOrigin: "Dinamo Zagreb Hitrec-Kacian", regionKey: "EASTERN_EUROPE", ovr: 65, actualPotential: 90,
        rawPlaystyle: "Balkan Metronome #8",
        backgroundStory: "Outside-of-the-boot passing prodigy from Zagreb's legendary academy pipeline.",
        signingBonus: 52000, schoolingArrangement: true, familyRelocation: false,
        rivals: [{ agentName: "Pini Zahavi", agencyName: "Gol International", offerStrength: 80, daysLeft: 13 }],
        riskFactors: ["Physicality", "Rival Super-Agent Pursuit"], discoveredDate: "4 Sep 2026", estimatedValue: 4.0, marketInterestCount: 5,
      }),
      buildRawWonderkidEntry({
        id: `wk_raw_ee2_${year}`, name: "Stefan Milenković", age: 16, nationality: "Serbia", position: "ST",
        academyOrigin: "FK Partizan Teleoptik", regionKey: "EASTERN_EUROPE", ovr: 62, actualPotential: 86,
        rawPlaystyle: "Clinical Towering #9",
        backgroundStory: "1.90m left-footed striker dominating Belgrade U19 football with venomous strike power.",
        signingBonus: 22000, schoolingArrangement: true, familyRelocation: false,
        rivals: [{ agentName: "Volker Struth", agencyName: "Sports360", offerStrength: 72, daysLeft: 20 }],
        riskFactors: ["Temperament"], discoveredDate: "6 Sep 2026", estimatedValue: 2.3, marketInterestCount: 3,
      }),
      buildRawWonderkidEntry({
        id: `wk_raw_ee3_${year}`, name: "Taras Kovalenko", age: 16, nationality: "Ukraine", position: "LW",
        academyOrigin: "Shakhtar Donetsk Academy", regionKey: "EASTERN_EUROPE", ovr: 61, actualPotential: 85,
        rawPlaystyle: "Blistering Direct Winger",
        backgroundStory: "Electric pace and fearless 1v1 ball-carrying in the UEFA Youth League.",
        signingBonus: 17000, schoolingArrangement: true, familyRelocation: true,
        rivals: [],
        riskFactors: ["Relocation Complexity"], discoveredDate: "9 Sep 2026", estimatedValue: 1.9, marketInterestCount: 3,
      }),
    ];
  }

  // Multi-season procedural annual academy intakes (14 fresh raw wonderkids per year across all 6 global regions!)
  const proceduralWonderkids: RawWonderkidTalent[] = [];
  const activeAcademies = academies && academies.length > 0 ? academies : generateInitialWonderkidAcademies();
  const regionPool: Array<{
    nat: string;
    regionKey: RawWonderkidTalent["regionKey"];
    academy: string;
    styles: string[];
  }> = [
    { nat: "Brazil", regionKey: "SOUTH_AMERICA", academy: "Santos Meninos da Vila", styles: ["Favela Dribbler", "Samba Inverted Winger"] },
    { nat: "Argentina", regionKey: "SOUTH_AMERICA", academy: "River Plate El Semillero", styles: ["Enganche Playmaker", "Clinical Number 9"] },
    { nat: "Ecuador", regionKey: "SOUTH_AMERICA", academy: "Independiente del Valle U17", styles: ["Athletic Ball-Winning Anchor", "Explosive Mezzala"] },
    { nat: "Senegal", regionKey: "AFRICA", academy: "Generation Foot Dakar", styles: ["African Speed Merchant", "Box-to-Box Powerhouse"] },
    { nat: "Morocco", regionKey: "AFRICA", academy: "Mohammed VI Football Academy", styles: ["Technical Flank Wizard", "Deep-Lying Maestro"] },
    { nat: "Nigeria", regionKey: "AFRICA", academy: "Beyond Limits Academy Lagos", styles: ["Explosive Aerial Striker", "Direct Flank Sprinter"] },
    { nat: "France", regionKey: "EUROPE", academy: "INF Clairefontaine", styles: ["Modern Box-to-Box Engine", "Explosive Inside Forward"] },
    { nat: "Portugal", regionKey: "EUROPE", academy: "Sporting CP Academia Alcochete", styles: ["Inverted Flank Wizard", "Ball-Playing Defender"] },
    { nat: "Spain", regionKey: "EUROPE", academy: "La Masia Youth", styles: ["Tiki-Taka Prodigy", "Press-Resistant Midfielder"] },
    { nat: "England", regionKey: "EUROPE", academy: "Hale End / EFL Youth", styles: ["Inverted Creative Playmaker", "Box-to-Box Terrier"] },
    { nat: "Japan", regionKey: "ASIA", academy: "FC Tokyo U18 Musashino", styles: ["Velvet-Touch Pocket Creator", "High-Workrate Engine"] },
    { nat: "South Korea", regionKey: "ASIA", academy: "Suwon Bluewings U18", styles: ["Two-Footed Vertical Winger", "Pressing Forward"] },
    { nat: "Mexico", regionKey: "NORTH_AMERICA", academy: "CF Pachuca Tuzos Academy", styles: ["Fearless Street #10", "Dynamic Wingback"] },
    { nat: "USA", regionKey: "NORTH_AMERICA", academy: "Philadelphia Union Academy", styles: ["Athletic Box-to-Box", "Explosive Channel #9"] },
    { nat: "Croatia", regionKey: "EASTERN_EUROPE", academy: "Dinamo Zagreb Hitrec-Kacian", styles: ["Balkan Metronome #8", "Aerial Towering CB"] },
    { nat: "Serbia", regionKey: "EASTERN_EUROPE", academy: "FK Partizan Teleoptik", styles: ["Clinical Towering #9", "Creative Balkan #10"] },
  ];

  for (let i = 0; i < 14; i++) {
    const reg = regionPool[(year * 3 + i) % regionPool.length];
    const matchingAcademy = activeAcademies.find((a) => a.regionKey === reg.regionKey);
    const acadLevel = matchingAcademy?.unlocked ? matchingAcademy.level || 1 : 1;
    // Realistic tier distribution: 2 generational (90-94), 4 elite (86-89), 8 affordable gems (80-85)
    const actualPot =
      i < 2
        ? Math.min(95, getRandomInt(90, 93) + Math.floor(acadLevel / 3))
        : i < 6
          ? getRandomInt(86, 89)
          : getRandomInt(80, 85);
    const ovr = i < 2 ? getRandomInt(64, 68) : i < 6 ? getRandomInt(61, 65) : getRandomInt(58, 63);
    const p = generateProceduralPlayer(year, { forcedAge: getRandomInt(15, 17), forcedPotential: actualPot });
    const rivalObj = RIVAL_AGENTS_SEED[(year + i) % RIVAL_AGENTS_SEED.length];
    const hasRivals = actualPot >= 86;

    proceduralWonderkids.push(
      buildRawWonderkidEntry({
        id: `wk_raw_${i + 1}_${year}`,
        name: p.name,
        age: p.age,
        nationality: reg.nat,
        position: p.position,
        academyOrigin: matchingAcademy?.name || reg.academy,
        regionKey: reg.regionKey,
        ovr,
        actualPotential: actualPot,
        rawPlaystyle: reg.styles[i % reg.styles.length],
        backgroundStory: `Standout ${year} youth intake prospect from ${matchingAcademy?.name || reg.academy}. Initial Stage-1 sighting only—commission deeper scouting to verify ceiling and bust risk.`,
        signingBonus: actualPot >= 90 ? getRandomInt(55000, 85000) : actualPot >= 86 ? getRandomInt(24000, 45000) : getRandomInt(10000, 20000),
        schoolingArrangement: true,
        familyRelocation: actualPot >= 88 && i % 2 === 0,
        rivals: hasRivals
          ? [
              {
                agentName: rivalObj.name,
                agencyName: rivalObj.agencyName,
                offerStrength: actualPot >= 90 ? getRandomInt(80, 90) : getRandomInt(68, 79),
                daysLeft: getRandomInt(9, 20),
              },
            ]
          : [],
        riskFactors: actualPot >= 88 ? ["Rival Bidding War", "Hype Volatility"] : ["Senior Adaptation", "Youth Consistency"],
        discoveredDate: `${2 + i} July ${year}`,
        estimatedValue: Number((1.2 + Math.max(0, actualPot - 78) * 0.34).toFixed(1)),
        marketInterestCount: actualPot >= 90 ? getRandomInt(5, 8) : actualPot >= 86 ? getRandomInt(3, 5) : getRandomInt(1, 3),
      })
    );
  }
  return proceduralWonderkids;
}

// ==========================================
// 2. PRESS CONTACTS, MEDIA LEAKS & DOMINOES
// ==========================================

export function generateInitialPressContacts(): JournalistPressContact[] {
  return [
    {
      id: "press_fabrizio",
      name: "Fabrizio Rossi",
      outlet: "Global Transfer Wire ('Here We Go' Brand)",
      tier: 1,
      tierLabel: "Tier 1 Verified",
      reliability: 98,
      leakCost: 15000,
      relationship: 85,
      favoredLeagues: ["Premier League", "Serie A", "La Liga"],
      specialty: "Bidding Wars",
      description: "The most trusted transfer journalist on earth. A leak through Rossi commands 100M+ views and immediately incites bidding wars among super-clubs.",
    },
    {
      id: "press_david",
      name: "David Holborn",
      outlet: "The Athletic Elite Bureau",
      tier: 1,
      tierLabel: "Tier 1 Verified",
      reliability: 95,
      leakCost: 12000,
      relationship: 80,
      favoredLeagues: ["Premier League", "Bundesliga"],
      specialty: "Board Pressure",
      description: "Direct access to executive boardrooms. Specializes in tactical leaks that force stubborn club boards to capitulate or lower release prices.",
    },
    {
      id: "press_gianluca",
      name: "Gianluca Conti",
      outlet: "Sky Sport Continental Desk",
      tier: 2,
      tierLabel: "Continental Insider",
      reliability: 88,
      leakCost: 8000,
      relationship: 75,
      favoredLeagues: ["Serie A", "Ligue 1", "La Liga"],
      specialty: "Price Deflation",
      description: "Masters the art of leaking alternative suitors to deflate selling club price tags and speed up stalled talks.",
    },
    {
      id: "press_sami",
      name: "Sami Al-Mansoor",
      outlet: "Middle East & Gulf Sports Network",
      tier: 2,
      tierLabel: "Continental Insider",
      reliability: 85,
      leakCost: 10000,
      relationship: 70,
      favoredLeagues: ["Saudi Pro League", "Premier League", "Ligue 1"],
      specialty: "Bidding Wars",
      description: "Connected to sovereign wealth transfer committees. Can trigger enormous wage packages and lucrative commission incentives.",
    },
    {
      id: "press_viral",
      name: "Marco 'El Chiringuito' Delvecchio",
      outlet: "Late Night Viral Football & Social Outlets",
      tier: 3,
      tierLabel: "Viral Media Outlets",
      reliability: 72,
      leakCost: 4000,
      relationship: 65,
      favoredLeagues: ["La Liga", "Serie A"],
      specialty: "Global Buzz",
      description: "Sensationalist media leak machine. Sparks massive fan hysteria and social media trends that rattle club directors.",
    },
  ];
}

export function generateTransferDominoes(
  clients: AgentClient[],
  clubs: AgentClubProfile[],
  year: number
): TransferDominoChain[] {
  const topClient = clients.find((c) => c.ovr >= 75) || clients[0];
  const clientName = topClient ? topClient.name : "Your Star Client";
  const clientClub = topClient?.club?.name || "Current Club";

  return [
    {
      id: `domino_chain_1_${year}`,
      title: "The European Super-Striker Domino Reaction",
      catalystTransfer: {
        playerName: "Erling Haaland",
        fromClub: "Manchester City",
        toClub: "Real Madrid",
        fee: 175,
      },
      dominoStages: [
        {
          stage: 1,
          club: "Manchester City",
          roleNeeded: "Elite Center Forward / Attacking Spearhead",
          budgetAvailable: 160,
          recommendedClient: clientName,
          status: "TRIGGERED",
          opportunityDescription: "Man City suddenly holds €175M in cash and must sign a marquee goalscorer before the window shuts.",
        },
        {
          stage: 2,
          club: clientClub,
          roleNeeded: "Replacement Star / Young Prodigy",
          budgetAvailable: 70,
          status: "PENDING",
          opportunityDescription: `If ${clientName} departs to Man City, ${clientClub} will immediately promote or purchase your agency's wonderkid.`,
        },
        {
          stage: 3,
          club: "Borussia Dortmund",
          roleNeeded: "Development Winger / Playmaker",
          budgetAvailable: 45,
          status: "PENDING",
          opportunityDescription: "Creates a ripple effect across European second-tier giants looking for replacement attacking firepower.",
        },
      ],
      potentialAgencyCommission: 8500,
      active: true,
    },
    {
      id: `domino_chain_2_${year}`,
      title: "The Premier League Midfield Overhaul Domino",
      catalystTransfer: {
        playerName: "Jude Bellingham",
        fromClub: "Real Madrid",
        toClub: "Paris Saint-Germain",
        fee: 140,
      },
      dominoStages: [
        {
          stage: 1,
          club: "Real Madrid",
          roleNeeded: "Press-Resistant Midfield Maestro",
          budgetAvailable: 130,
          recommendedClient: clientName,
          status: "TRIGGERED",
          opportunityDescription: "Real Madrid is scouring Europe for an authoritative midfield controller.",
        },
        {
          stage: 2,
          club: "Arsenal",
          roleNeeded: "Box-to-Box Midfielder",
          budgetAvailable: 65,
          status: "PENDING",
          opportunityDescription: "Arsenal moves aggressively to intercept rival targets, creating bidding leverage.",
        },
      ],
      potentialAgencyCommission: 6800,
      active: true,
    },
  ];
}

export function generateMultiClubSwapDeals(
  clients: AgentClient[],
  clubs: AgentClubProfile[],
  year: number
): MultiClubSwapDeal[] {
  const topClient = clients.find((c) => c.marketValue >= 5) || clients[0];
  if (!topClient) return [];

  return [
    {
      id: `swap_deal_1_${year}`,
      title: "Blockbuster Player-Plus-Cash Exchange",
      primaryClub: topClient.club?.name || "Current Club",
      secondaryClub: "Atlético Madrid",
      offeredClientId: topClient.id,
      offeredClientName: topClient.name,
      incomingPlayerName: "Rodrigo Riquelme + €28M Cash",
      cashAdjustment: 28,
      dealStatus: "PROPOSED",
      narrative: `Atlético Madrid has proposed sending versatile attacker Rodrigo Riquelme plus €28,000,000 cash to ${topClient.club?.name} in exchange for ${topClient.name}.`,
      agentCommission: Math.round(topClient.marketValue * 120),
    },
    {
      id: `swap_deal_2_${year}`,
      title: "Direct Strategic Triangular Swap",
      primaryClub: topClient.club?.name || "Current Club",
      secondaryClub: "AC Milan",
      offeredClientId: topClient.id,
      offeredClientName: topClient.name,
      incomingPlayerName: "Tommaso Pobega + €18M Cash",
      cashAdjustment: 18,
      dealStatus: "PROPOSED",
      narrative: `AC Milan is seeking to reinforce their squad with ${topClient.name} in a swap deal including Italian international Pobega and €18M capital injection.`,
      agentCommission: Math.round(topClient.marketValue * 95),
    },
  ];
}

// ==========================================
// 3. CLIENT EMOTIONAL CRISES & MANAGEMENT
// ==========================================

export function generateClientCrises(
  clients: AgentClient[],
  year: number
): ClientEmotionalCrisis[] {
  const crises: ClientEmotionalCrisis[] = [];

  clients.forEach((c) => {
    // Generate distinct emotional crises based on personality and status
    if (c.trustWithAgent < 70 || c.happiness < 65 || c.age >= 21) {
      if (c.happiness < 60) {
        crises.push({
          id: `crisis_bench_${c.id}_${year}`,
          clientId: c.id,
          clientName: c.name,
          type: "BENCHING_PROTEST",
          title: "Manager Friction & Benching Outrage",
          description: `${c.name} has been dropped from the starting XI for three consecutive fixtures. The manager claims it's tactical, but the player feels humiliated.`,
          severity: "HIGH",
          rootCause: "Lack of first-team starts and tactical friction with head coach.",
          moraleDrop: 25,
          trustThreat: 20,
          poachingRisk: 40,
          daysUnresolved: 4,
          options: [
            {
              id: "opt_confront_manager",
              label: "Host Emergency Confrontation with Manager & Sporting Director",
              description: "Demand clear tactical explanation and immediate return to starting rotation under threat of transfer request.",
              actionType: "BOARD_CONFRONTATION",
              cost: 1500,
              trustImpact: +20,
              happinessImpact: +18,
              clubRelationImpact: -15,
              outcomeNarrative: "You marched into the manager's office. He acknowledged your client's importance and pledged a start this weekend.",
            },
            {
              id: "opt_counsel_patience",
              label: "1-on-1 Psychological Counseling & Tactical Patience",
              description: "Counsel player to channel frustration into intensive training performances and show elite professionalism.",
              actionType: "PSYCHOLOGY",
              cost: 500,
              trustImpact: +12,
              happinessImpact: +10,
              clubRelationImpact: +10,
              outcomeNarrative: "Your counseling calmed the client's temper. He put in extra training sessions and regained the coach's trust.",
            },
            {
              id: "opt_leak_dissatisfaction",
              label: "Leak Discontent to Press to Force Immediate Loan/Transfer",
              description: "Brief media contacts that player is being mismanaged and top European clubs are circling.",
              actionType: "MEDIA_SPIN",
              cost: 3000,
              trustImpact: +25,
              happinessImpact: +15,
              clubRelationImpact: -30,
              outcomeNarrative: "The headline broke on sports dailies. The club was pressured into opening transfer inquiries immediately.",
            },
          ],
          resolved: false,
        });
      }

      if (c.salary < 5 && c.marketValue >= 3) {
        crises.push({
          id: `crisis_wage_${c.id}_${year}`,
          clientId: c.id,
          clientName: c.name,
          type: "CONTRACT_DISPUTE",
          title: "Wage Stagnation & Locker Room Parity Grievance",
          description: `${c.name} discovered that newly signed backup players earn nearly triple his weekly wage (€${c.salary}k/wk vs €15k/wk).`,
          severity: "MODERATE",
          rootCause: "Underpaid relative to squad teammates and surging market value.",
          moraleDrop: 20,
          trustThreat: 25,
          poachingRisk: 35,
          daysUnresolved: 6,
          options: [
            {
              id: "opt_demand_parity",
              label: "Issue Formal 48-Hour Wage Parity Ultimatum",
              description: "Refuse commercial duties until club offers a 150% wage increase matching squad leaders.",
              actionType: "WAGE_DEMAND",
              cost: 2000,
              trustImpact: +22,
              happinessImpact: +20,
              clubRelationImpact: -10,
              outcomeNarrative: "The board was caught off-guard and agreed to schedule urgent extension talks with a doubled salary.",
            },
            {
              id: "opt_agency_stipend",
              label: "Provide Agency Advance & Brand Endorsement Deal",
              description: "Bridge the financial gap with an agency loyalty bonus and secure new commercial boot sponsorship.",
              actionType: "PSYCHOLOGY",
              cost: 10000,
              trustImpact: +30,
              happinessImpact: +25,
              clubRelationImpact: +5,
              outcomeNarrative: "Your generous personal backing proved your agency's unmatched loyalty. Client's morale skyrocketed.",
            },
          ],
          resolved: false,
        });
      }
    }
  });

  // Ensure at least 1-2 rich baseline crises exist
  if (crises.length === 0 && clients.length > 0) {
    const c = clients[0];
    crises.push({
      id: `crisis_burnout_${c.id}_${year}`,
      clientId: c.id,
      clientName: c.name,
      type: "BURNOUT",
      title: "Fixture Congestion & Physical/Mental Exhaustion",
      description: `${c.name} is experiencing severe fatigue and post-tournament mental burnout after starting 14 matches in 6 weeks.`,
      severity: "MODERATE",
      rootCause: "Overuse in competitive calendar, muscular tightness, and psychological fatigue.",
      moraleDrop: 18,
      trustThreat: 15,
      poachingRisk: 20,
      daysUnresolved: 2,
      options: [
        {
          id: "opt_negotiate_rest",
          label: "Negotiate Mandatory 10-Day Rest & Recovery Leave",
          description: "Meet with club medical staff to design custom load-management protocol and recovery retreat.",
          actionType: "REST_LEAVE",
          cost: 2500,
          trustImpact: +25,
          happinessImpact: +28,
          clubRelationImpact: +5,
          outcomeNarrative: "The medical staff agreed. Client returned from his recovery retreat rejuvenated with peak match fitness.",
        },
        {
          id: "opt_mindset_coach",
          label: "Deploy Agency Sports Psychologist & Elite Nutritionist",
          description: "Provide private 24/7 mental wellness and recovery support without alerting club hierarchy.",
          actionType: "PSYCHOLOGY",
          cost: 4000,
          trustImpact: +20,
          happinessImpact: +20,
          clubRelationImpact: 0,
          outcomeNarrative: "The private wellness regimen restored client focus and eliminated muscular fatigue symptoms.",
        },
      ],
      resolved: false,
    });

    crises.push({
      id: `crisis_scandal_${c.id}_${year}`,
      clientId: c.id,
      clientName: c.name,
      type: "PRIVATE_LIFE_SCANDAL",
      title: "Late Night Paparazzi Incident & Media Backlash",
      description: `Tabloid newspapers published photos of ${c.name} at a nightclub 48 hours before a key fixture. Fans and club directors are demanding disciplinary action.`,
      severity: "HIGH",
      rootCause: "Late night social media exposure and tabloid media spin.",
      moraleDrop: 22,
      trustThreat: 18,
      poachingRisk: 25,
      daysUnresolved: 1,
      options: [
        {
          id: "opt_pr_shield",
          label: "Execute Full PR Shield & Apology Campaign",
          description: "Release coordinated statement emphasizing private family dinner and donate €5,000 to club foundation.",
          actionType: "MEDIA_SPIN",
          cost: 5000,
          trustImpact: +28,
          happinessImpact: +22,
          clubRelationImpact: +15,
          outcomeNarrative: "Your swift media management completely neutralised the tabloid storm and earned praise from the club chairman.",
        },
        {
          id: "opt_entourage_cut",
          label: "Restructure Entourage & Restrict Unvetted Associates",
          description: "Establish strict agency bodyguard and protocol guidelines around player's private engagements.",
          actionType: "ENTOURAGE_CLEANUP",
          cost: 3000,
          trustImpact: +15,
          happinessImpact: +12,
          clubRelationImpact: +10,
          outcomeNarrative: "The entourage restructuring eliminated toxic distractions and stabilized the player's personal life.",
        },
      ],
      resolved: false,
    });
  }

  return crises;
}

// Action executor for Media Leak
export function executeMediaLeak(
  saveState: AgentCareerSave,
  leak: MediaLeakEvent
): AgentCareerSave {
  const currentFunds = saveState.agent.funds;
  const journalist = saveState.pressContacts?.find((p) => p.name === leak.journalistName);
  const cost = journalist?.leakCost || 10000;

  if (currentFunds < cost) {
    throw new Error("Insufficient agency funds to execute media leak.");
  }

  const updatedFunds = currentFunds - cost;
  const updatedLeaks = [leak, ...(saveState.mediaLeaks || [])];

  const leakedClient = saveState.clients.find((c) => c.id === leak.clientId);

  // Update target client's market value / buzz
  const updatedClients = saveState.clients.map((c) => {
    if (c.id === leak.clientId) {
      const inflation = 1 + (leak.feeInflationPercent / 100);
      return {
        ...c,
        marketValue: Math.round(c.marketValue * inflation * 10) / 10,
        happiness: Math.min(100, c.happiness + 8),
        trustWithAgent: Math.min(100, c.trustWithAgent + 10),
      };
    }
    return c;
  });

  // Generate an actionable transfer offer if leak is a bidding war or rumor
  const updatedOffers = [...(saveState.transferOffers || [])];
  if (
    leakedClient &&
    (leak.type === "ENGINEER_BIDDING_WAR" || leak.type === "LEAK_RUMOR") &&
    leak.targetClubName
  ) {
    const inflation = 1 + leak.feeInflationPercent / 100;
    const inflatedFeeM = Math.max(1.5, Math.round(leakedClient.marketValue * inflation * 10) / 10);
    const feeEuros = Math.round(inflatedFeeM * 1000000);
    const proposedWage = Math.max(5, Math.round(leakedClient.salary * 1.35));
    const matchedProfile = (saveState.clubProfiles || []).find(
      (cp) => cp.clubName.toLowerCase() === leak.targetClubName!.toLowerCase()
    );

    const newOffer: TransferOfferItem = {
      id: nextAgentUid("offer_leak"),
      clientId: leakedClient.id,
      clientName: leakedClient.name,
      fromClub: leakedClient.club.name,
      toClub: {
        id: matchedProfile?.id || `club_${leak.targetClubName.toLowerCase().replace(/\s+/g, "_")}`,
        name: leak.targetClubName,
        league: matchedProfile?.league || "European Elite League",
        tier: matchedProfile?.tier || 1,
        reputation: matchedProfile?.reputation || 88,
      },
      transferFee: feeEuros,
      proposedWage,
      signingBonus: Math.round(proposedWage * 4 * 1000),
      squadRole: leakedClient.ovr >= 82 ? "Crucial Starter" : "Key Player",
      contractYears: 4,
      releaseClause: Math.round(feeEuros * 1.8),
      isLoan: false,
      offerExpiresDays: 14,
      careerImpact: {
        moneyRating: 92,
        developmentRating: 86,
        playingTimeRating: 82,
        championsLeague: true,
        growthVelocityMultiplier: 1.25,
        riskLevel: "Low",
        shortTermFinancials: `€${proposedWage}k/wk wage package`,
        longTermDevelopment: "Elite European competition pathway",
        verdictText: `Formal bid triggered after ${leak.journalistName}'s global exclusive linked ${leakedClient.name} with ${leak.targetClubName}.`,
      },
    };
    updatedOffers.unshift(newOffer);
  }

  const updatedNews = [
    `🚨 MEDIA EXCLUSIVE: ${leak.headline}`,
    ...(saveState.newsTicker || []),
  ];

  return {
    ...saveState,
    agent: {
      ...saveState.agent,
      funds: updatedFunds,
    },
    clients: updatedClients,
    transferOffers: updatedOffers,
    mediaLeaks: updatedLeaks,
    newsTicker: updatedNews,
  };
}

// Action executor for Client Crisis resolution
export function resolveClientCrisis(
  saveState: AgentCareerSave,
  crisisId: string,
  optionId: string
): AgentCareerSave {
  const crisis = saveState.clientCrises?.find((c) => c.id === crisisId && !c.resolved);
  if (!crisis) return saveState;

  const option = crisis.options.find((o) => o.id === optionId);
  if (!option) return saveState;

  // Normalize cost: engine stores crisis costs in Euros (e.g. 2500, 5000); handle legacy thousands cleanly
  const costInEuros = option.cost > 0 && option.cost < 500 ? option.cost * 1000 : option.cost;

  if (saveState.agent.funds < costInEuros) {
    throw new Error(`Insufficient agency funds (€${costInEuros.toLocaleString()} required).`);
  }

  const updatedFunds = saveState.agent.funds - costInEuros;
  const affectedClient = saveState.clients.find((c) => c.id === crisis.clientId);

  const updatedClients = saveState.clients.map((c) => {
    if (c.id === crisis.clientId) {
      return {
        ...c,
        trustWithAgent: Math.min(100, Math.max(0, c.trustWithAgent + option.trustImpact)),
        happiness: Math.min(100, Math.max(0, c.happiness + option.happinessImpact)),
        emotionalState: option.happinessImpact > 15 ? ("Happy" as const) : ("Satisfied" as const),
      };
    }
    return c;
  });

  // Apply club relationship delta if client's club exists in clubProfiles
  const updatedClubs =
    affectedClient && option.clubRelationImpact
      ? (saveState.clubProfiles || []).map((club) =>
          club.clubName.toLowerCase() === affectedClient.club.name.toLowerCase()
            ? {
                ...club,
                relationship: Math.min(100, Math.max(0, club.relationship + option.clubRelationImpact)),
              }
            : club
        )
      : saveState.clubProfiles;

  const updatedCrises = (saveState.clientCrises || []).map((c) => {
    if (c.id === crisisId) {
      return {
        ...c,
        resolved: true,
        resolvedDate: saveState.dateString || "Today",
        resolutionStory: option.outcomeNarrative,
      };
    }
    return c;
  });

  const updatedInbox = [
    {
      id: nextAgentUid("msg_crisis_res"),
      date: saveState.dateString || "Today",
      sender: `${crisis.clientName} (Client Counseling)`,
      category: "CLIENT" as const,
      subject: `Crisis Resolved: ${crisis.title}`,
      body: `Boss,\n\n${option.outcomeNarrative}\n\nMy trust in you and the agency is stronger than ever. Thank you for protecting my career.`,
      priority: "NORMAL" as const,
      isRead: false,
      relatedClientId: crisis.clientId,
    },
    ...(saveState.inboxMessages || []),
  ];

  return {
    ...saveState,
    agent: {
      ...saveState.agent,
      funds: updatedFunds,
    },
    clients: updatedClients,
    clubProfiles: updatedClubs,
    clientCrises: updatedCrises,
    inboxMessages: updatedInbox,
  };
}

// Action executor for Wonderkid Academy Upgrades
export function upgradeWonderkidAcademy(
  saveState: AgentCareerSave,
  academyId: string
): AgentCareerSave {
  const academy = saveState.wonderkidAcademies?.find((a) => a.id === academyId);
  if (!academy) return saveState;

  if (saveState.agent.funds < academy.upgradeCost) {
    throw new Error("Insufficient agency funds to upgrade Academy.");
  }

  const updatedFunds = saveState.agent.funds - academy.upgradeCost;

  // Generate a new 16-year-old wonderkid discovered through the upgraded academy network
  const nationByRegion: Record<string, string[]> = {
    SOUTH_AMERICA: ["Brazil", "Argentina"],
    AFRICA: ["Nigeria", "France"],
    EUROPE: ["France", "Spain", "Portugal", "Germany", "England"],
  };
  const nations = nationByRegion[academy.regionKey] || ["Brazil", "Spain", "France"];
  const chosenNation = sample(nations);
  const proc = generateProceduralPlayer(saveState.currentYear, {
    forcedAge: 16,
    forcedNation: chosenNation,
    forcedPotential: getRandomInt(88, 95),
    isWonderkid: true,
  });

  const newWonderkid: RawWonderkidTalent = {
    id: nextAgentUid("wk_acad"),
    name: proc.name,
    age: 16,
    nationality: proc.nationality,
    regionKey: academy.regionKey,
    academyOrigin: academy.name,
    position: proc.position,
    ovr: Math.max(66, Math.min(75, proc.ovr)),
    potentialMin: Math.max(85, proc.potential - 4),
    potentialMax: Math.min(97, proc.potential + 1),
    rarityTier: proc.potential >= 91 ? "Generational" : "Elite",
    rawPlaystyle: sample([
      "Favela Street Dribbler",
      "Explosive Box-to-Box",
      "Generational Playmaker",
      "Acrobatic Goal Machine",
      "Ball-Playing Defensive Prodigy",
    ]),
    scoutAccuracy: Math.min(98, 75 + academy.level * 5),
    scoutConfidence: Math.min(98, 75 + academy.level * 5),
    estimatedValue: Number((Math.max(1.8, (proc.ovr - 60) * 0.45)).toFixed(1)),
    discoveredDate: saveState.dateString || `${saveState.currentYear} Season`,
    marketInterestCount: getRandomInt(2, 5),
    unrepresented: true,
    rivalAgentsChasing: [
      {
        agentName: sample(["Jorge Mendes", "Rafaela Pimenta", "Jonathan Barnett"]),
        agencyName: sample(["Gestifute International", "The One Agency", "CAA Stellar Sports"]),
        offerStrength: getRandomInt(75, 92),
        daysLeft: getRandomInt(9, 18),
      },
    ],
    familyDemands: {
      signingBonus: getRandomInt(15000, 35000),
      schoolingArrangement: true,
      familyRelocation: Math.random() > 0.4,
    },
    backgroundStory: `Uncovered directly by our newly expanded ${academy.name} scouting network in ${academy.country}. Scouts report breathtaking technical ceiling and elite mentality.`,
    riskFactors: ["Raw Physical Frame", "High Media Hype"],
    representationPitchStatus: "UNCONTACTED",
  };

  const updatedAcademies = saveState.wonderkidAcademies?.map((a) => {
    if (a.id === academyId) {
      const nextLevel = a.level + 1;
      const nextTier = nextLevel >= 3 ? Math.min(4, a.tier + 1) : a.tier;
      return {
        ...a,
        level: nextLevel,
        tier: nextTier,
        unlocked: true,
        scoutReach: Math.min(100, a.scoutReach + 15),
        wonderkidsDiscovered: (a.wonderkidsDiscovered || 0) + 1,
        upgradeCost: Math.round(a.upgradeCost * 1.5),
        facilities: [...a.facilities, `Level ${nextLevel} Elite Youth Biometric Testing Lab`],
      };
    }
    return a;
  });

  return {
    ...saveState,
    agent: {
      ...saveState.agent,
      funds: updatedFunds,
    },
    wonderkidAcademies: updatedAcademies,
    rawWonderkids: [newWonderkid, ...(saveState.rawWonderkids || [])],
    inbox: [
      {
        id: nextAgentUid("inbox_acad_wk"),
        date: saveState.dateString || `${saveState.currentDay} July ${saveState.currentYear}`,
        sender: academy.name,
        senderRole: "Youth Academy Director",
        subject: `🌟 New 16yo Prodigy Uncovered: ${newWonderkid.name}!`,
        body: `Our upgraded facilities at ${academy.name} immediately paid dividends! Youth scouts have identified 16-year-old ${newWonderkid.position} ${newWonderkid.name} (${newWonderkid.potentialMin}-${newWonderkid.potentialMax} POT). Approach his family before rival super-agents swoop in!`,
        type: "SCOUT_REPORT",
        isRead: false,
      },
      ...(saveState.inbox || []),
    ],
  };
}

// Deduplicate Agent Client array safely by normalized player name and ID
export function deduplicateClients(clients: AgentClient[]): AgentClient[] {
  if (!clients || !Array.isArray(clients)) return [];
  const seenNames = new Set<string>();
  const seenIds = new Set<string>();
  const result: AgentClient[] = [];

  for (const client of clients) {
    if (!client || !client.name) continue;
    const norm = client.name.trim().toLowerCase();
    const id = client.id || norm;

    if (!seenNames.has(norm) && !seenIds.has(id)) {
      seenNames.add(norm);
      seenIds.add(id);
      result.push(client);
    }
  }

  return result;
}

export interface PitchWonderkidResult {
  saveState: AgentCareerSave;
  success: boolean;
  narrative: string;
  canCounter?: boolean;
  counterDemands?: {
    signingBonusNeeded: number;
    maxCommission: number;
    schoolingNeeded: boolean;
    reason: string;
  };
}

// Action executor for Pitching Raw 16-Year-Old Wonderkid (License-gated & Rival-Contested)
export function pitchRawWonderkid(
  saveState: AgentCareerSave,
  wonderkidId: string,
  pitchPackage: {
    signingBonus: number;
    promiseText: string;
    commissionCut: number;
    schoolingSupport: boolean;
  }
): PitchWonderkidResult {
  const wk = saveState.rawWonderkids?.find((w) => w.id === wonderkidId);
  if (!wk) {
    return { saveState, success: false, narrative: "Wonderkid prospect not found." };
  }

  if (wk.representationPitchStatus === "LOST_TO_RIVAL") {
    return {
      saveState,
      success: false,
      narrative: `${wk.name} has already signed with a rival super-agency and is off the market.`,
    };
  }

  // Prevent duplicate signings: Check if already represented or in clients
  const isAlreadySigned =
    wk.representationPitchStatus === "SIGNED" ||
    saveState.clients.some(
      (c) =>
        c.name.trim().toLowerCase() === wk.name.trim().toLowerCase() ||
        c.id.includes(wk.id) ||
        (c as any).wonderkidId === wk.id
    );

  if (isAlreadySigned) {
    return {
      saveState: {
        ...saveState,
        clients: deduplicateClients(saveState.clients),
        rawWonderkids: (saveState.rawWonderkids || []).map((w) =>
          w.id === wonderkidId
            ? { ...w, unrepresented: false, representationPitchStatus: "SIGNED" as const }
            : w
        ),
      },
      success: true,
      narrative: `${wk.name} is already represented by your agency! Check your Clients Roster.`,
    };
  }

  // Enforce license tier gate on contested Elite/Generational academy prodigies
  const reqTier = wk.requiredTier || "LOCAL";
  const agentTierRank = AGENCY_TIER_RANK[saveState.agent.agencyTier] || 1;
  const reqTierRank = AGENCY_TIER_RANK[reqTier] || 1;
  const tierSpec = LICENSE_TIER_SPECS[saveState.agent.agencyTier] || LICENSE_TIER_SPECS.LOCAL;

  if (agentTierRank < reqTierRank) {
    const reqSpec = LICENSE_TIER_SPECS[reqTier];
    return {
      saveState,
      success: false,
      narrative: `ACCESS DENIED: ${wk.name}'s family is fielding offers from major international agencies and requires at least a ${reqSpec.name} (${reqSpec.minRep}+ Rep). Build your reputation with lower-tier hidden gems and upgrade your FIFA license first!`,
    };
  }

  if (pitchPackage.commissionCut > tierSpec.commissionCap) {
    return {
      saveState,
      success: false,
      narrative: `FFAR VIOLATION: Your ${tierSpec.name} caps agent commission at ${tierSpec.commissionCap}%. Lower your proposed cut to ${tierSpec.commissionCap}% or below.`,
    };
  }

  if (saveState.agent.funds < pitchPackage.signingBonus) {
    throw new Error("Insufficient funds to pay requested signing bonus.");
  }

  // Evaluate against family demands, reputation, deep scouting prep, and strongest active rival super-agent!
  const strongestRival = (wk.rivalAgentsChasing || []).reduce(
    (best, r) => (r.offerStrength > best ? r.offerStrength : best),
    0
  );
  const demandBonus = Math.max(10000, wk.familyDemands.signingBonus || 25000);
  const bonusScore = Math.min(45, (pitchPackage.signingBonus / demandBonus) * 36);
  const repScore = ((saveState.agent.reputation || 15) / 100) * 32;
  const schoolingBonus =
    wk.familyDemands.schoolingArrangement
      ? pitchPackage.schoolingSupport ? 10 : -14
      : pitchPackage.schoolingSupport ? 5 : 0;
  const commissionEffect = (8 - pitchPackage.commissionCut) * 3.5;
  const reportPrepBonus = (wk.reportLevel || 1) === 3 ? 9 : (wk.reportLevel || 1) === 2 ? 3 : -8;
  const rivalDrag = strongestRival > 0 ? Math.max(10, Math.round((strongestRival - 52) * 0.58)) : 0;

  const totalScore = bonusScore + repScore + schoolingBonus + commissionEffect + reportPrepBonus - rivalDrag;
  const isSuccess = totalScore >= 64;
  const isCloseCounter = totalScore >= 46 && totalScore < 64;

  let narrative = "";
  let updatedFunds = saveState.agent.funds;
  let updatedRaw = saveState.rawWonderkids || [];
  let updatedClients = deduplicateClients([...saveState.clients]);

  if (isSuccess) {
    updatedFunds -= pitchPackage.signingBonus;
    narrative = `SIGNED! ${wk.name} and his family accepted your proposal${strongestRival > 0 ? " ahead of rival super-agencies" : ""}! Remember: his trust starts cautious — deliver real minutes and a smart career pathway to keep him loyal.`;

    const truePot = wk.actualPotential || Math.round((wk.potentialMin + wk.potentialMax) / 2);
    const initialTrust = Math.min(58, Math.max(40, Math.round(38 + (totalScore - 55) * 0.6)));

    // Convert raw wonderkid to full AgentClient with authentic hidden development archetype
    const newClient: AgentClient = {
      id: nextAgentUid(`client_wk_${wk.id}`),
      name: wk.name,
      age: wk.age,
      birthYear: saveState.currentYear - wk.age,
      height: 180,
      weight: 74,
      preferredFoot: "Right",
      nationality: wk.nationality,
      position: wk.position,
      ovr: wk.ovr,
      potential: truePot,
      peakAge: 27,
      retireAge: 35,
      personality: "Ambitious",
      playingStyle: wk.rawPlaystyle || "Balanced",
      careerGoals: [],
      agentPromisesList: [],
      activeConflict: null,
      attributes: generateBaseAttributes(wk.position, "Balanced") as PlayerAttributes,
      club: {
        id: `club_acad_${wk.id}`,
        name: wk.academyOrigin,
        league:
          wk.regionKey === "SOUTH_AMERICA"
            ? "South American Youth Division"
            : wk.regionKey === "ASIA"
              ? "Asian Youth League"
              : wk.regionKey === "NORTH_AMERICA"
                ? "North American Youth Pathway"
                : "Youth Academy League",
        country: wk.nationality,
        reputation: 64,
        tier: 4,
      },
      salary: 0.6,
      marketValue: wk.estimatedValue,
      contract: {
        wage: 0.6,
        yearsLeft: 3,
        totalYears: 3,
        releaseClause: Math.round(wk.estimatedValue * 3),
        squadRole: "Prospect",
        signingBonus: 8,
        goalBonus: 0.5,
        assistBonus: 0.5,
        cleanSheetBonus: 0.5,
        trophyBonus: 4,
        loyaltyBonus: 4,
      },
      trustWithAgent: initialTrust,
      trustStage: getTrustStage(initialTrust),
      emotionalState: "Focused",
      personalityTraits: generatePlayerPersonalityTraits("Ambitious", wk.position, wk.age),
      happiness: 70,
      relationshipStatus: "Content",
      promises: [
        {
          id: nextAgentUid("prom_wk"),
          type: "WONDERKID_DEVELOPMENT",
          targetYear: saveState.currentYear + 2,
          status: "PENDING",
        },
      ],
      careerGoalsList: generateCareerGoalsForPlayer({ age: wk.age, ovr: wk.ovr, position: wk.position, club: { name: wk.academyOrigin } as any }),
      trustHistory: [
        { id: nextAgentUid("th"), date: saveState.dateString || "Today", change: +6, reason: "Signed initial youth representation deal", newTrust: initialTrust },
      ],
      loyaltyStory: [
        { year: saveState.currentYear, age: wk.age, title: "Wonderkid Signed", storyText: `Signed from ${wk.academyOrigin} under ${pitchPackage.promiseText}` },
      ],
      relationshipDurationYears: 1,
      form: "good",
      seasons: [],
      transferHistory: [],
      injuryHistory: [],
      trophyCabinet: [],
      awardsWon: [],
      endorsements: [],
      developmentPlan: "FIRST_TEAM_PRIORITY",
      isRealPlayer: false,
      discoveredYear: saveState.currentYear,
      signedWithAgentYear: saveState.currentYear,
      agentCommissionCut: Math.min(pitchPackage.commissionCut, tierSpec.commissionCap),
      status: "ACTIVE",
      lastSeasonGrowthDelta: 0,
      growthHistory: [],
      hiddenDevArchetype: wk.hiddenDevArchetype || "STEADY",
      hiddenBustRisk: wk.hiddenBustRisk || "MODERATE",
      entourageProfile: wk.entourageProfile,
      clientStory: `${wk.age}-year-old Academy Talent (${wk.rawPlaystyle}) — Still unproven at senior level.`,
      currentProblem: "Needs structured first-team transition without burning out or stalling.",
      currentGoal: "Earn senior squad breakthrough and justify academy hype.",
      careerRisks: wk.riskFactors,
      careerOpportunities: ["Senior Team Debut", "Youth International Call-Up"],
      recentPerformances: [
        { date: saveState.dateString || "Recent", match: "Youth Showcase", rating: 7.8, goals: 1, assists: 1 },
      ],
    };

    if (!updatedClients.some((c) => c.name.trim().toLowerCase() === wk.name.trim().toLowerCase())) {
      updatedClients.push(newClient);
    }
    updatedClients = deduplicateClients(updatedClients);

    updatedRaw = updatedRaw.map((w) =>
      w.id === wonderkidId ? { ...w, unrepresented: false, representationPitchStatus: "SIGNED" as const } : w
    );
  } else if (isCloseCounter) {
    const requiredBonus = Math.max(
      pitchPackage.signingBonus + 12000,
      Math.round(demandBonus * 1.25)
    );
    const maxComm = Math.max(4, Math.min(pitchPackage.commissionCut - 1, tierSpec.commissionCap, 6));
    const counterDemands = {
      signingBonusNeeded: requiredBonus,
      maxCommission: maxComm,
      schoolingNeeded: true,
      reason: `${wk.name}'s family is weighing rival bids and demands a €${requiredBonus.toLocaleString()} relocation/signing guarantee, private schooling support, and a ${maxComm}% commission cap before signing.`,
    };
    narrative = `FAMILY COUNTER-OFFER: ${counterDemands.reason}`;
    return {
      saveState,
      success: false,
      canCounter: true,
      counterDemands,
      narrative,
    };
  } else {
    const rivalWinner = (wk.rivalAgentsChasing || [])[0];
    narrative = rivalWinner
      ? `HIJACKED BY RIVAL! ${wk.name}'s family chose ${rivalWinner.agentName} (${rivalWinner.agencyName}) over your proposal. Build more agency reputation or complete Stage 3 scouting before entering bidding wars.`
      : `PITCH REJECTED! ${wk.name}'s family felt your agency's financial commitment and development plan weren't strong enough.`;
    updatedRaw = updatedRaw.map((w) =>
      w.id === wonderkidId ? { ...w, unrepresented: false, representationPitchStatus: "LOST_TO_RIVAL" as const } : w
    );
  }

  const updatedState: AgentCareerSave = {
    ...saveState,
    agent: {
      ...saveState.agent,
      funds: updatedFunds,
    },
    clients: deduplicateClients(updatedClients),
    rawWonderkids: updatedRaw,
  };

  return { saveState: updatedState, success: isSuccess, narrative };
}

// =========================================================================
// AGENT CAREER CREATION PRESETS, REPRESENTATION AGREEMENTS, DELEGATION,
// PLAYER EVALUATION GATE & AGENCY ESTABLISHMENT
// =========================================================================

export const AGENT_LANGUAGES = [
  "English",
  "Spanish",
  "French",
  "Portuguese",
  "German",
  "Italian",
  "Dutch",
  "Arabic",
  "Turkish",
  "Japanese",
];

export const AGENT_MARKETS = [
  "Western Europe",
  "United Kingdom & Ireland",
  "Iberia (Spain & Portugal)",
  "Italy & Mediterranean",
  "Germany & Central Europe",
  "South America",
  "West & North Africa",
  "Scandinavia & Eastern Europe",
  "North America & MLS",
  "Asia & Middle East",
];

export const REPRESENTATION_SERVICES = [
  "Contract Negotiation",
  "Transfer Representation",
  "Legal & Regulatory Review",
  "Commercial & Endorsements",
  "Career & Playing-Time Advisory",
  "Relocation & Family Support",
];

export const AGENT_EXPERIENCE_PRESETS: Record<
  AgentExperienceLevel,
  {
    label: string;
    subtitle: string;
    startingReputation: number;
    startingFunds: number;
    networkLevel: number;
    startingContacts: number;
    maxClubTierAccess: string;
    bullets: string[];
  }
> = {
  BEGINNER: {
    label: "Beginner",
    subtitle: "Newly licensed intermediary starting from scratch",
    startingReputation: 8,
    startingFunds: 18000,
    networkLevel: 1,
    startingContacts: 2,
    maxClubTierAccess: "Lower divisions & youth academies",
    bullets: [
      "No existing clients on Day 1",
      "Small personal starting capital (€18,000)",
      "Very limited club contacts — credibility must be earned",
    ],
  },
  JUNIOR_AGENT: {
    label: "Junior Agent",
    subtitle: "Previous football experience & grassroots contacts",
    startingReputation: 18,
    startingFunds: 42000,
    networkLevel: 2,
    startingContacts: 4,
    maxClubTierAccess: "Lower-tier & second-division clubs",
    bullets: [
      "Small contact network across regional clubs",
      "Better access to lower-league and academy players",
      "Eligible for Independent, Agency Employee, or Founder start",
    ],
  },
  EXPERIENCED_AGENT: {
    label: "Experienced Agent",
    subtitle: "Proven dealmaker across competitive markets",
    startingReputation: 34,
    startingFunds: 110000,
    networkLevel: 4,
    startingContacts: 6,
    maxClubTierAccess: "Top-flight mid-table & second-tier clubs",
    bullets: [
      "Established sporting director relationships",
      "Starts with 1–2 existing clients (depending on situation)",
      "Access to domestic & cross-border transfers",
    ],
  },
  ESTABLISHED_AGENT: {
    label: "Established Agent",
    subtitle: "Recognised industry reputation & active client book",
    startingReputation: 54,
    startingFunds: 280000,
    networkLevel: 6,
    startingContacts: 8,
    maxClubTierAccess: "European & top-division clubs",
    bullets: [
      "Existing multi-player client portfolio",
      "Strong negotiating credibility with club boards",
      "Unlocks Established Agent & Agency Director starts",
    ],
  },
  ELITE_AGENT: {
    label: "Elite Agent",
    subtitle: "Major international power broker",
    startingReputation: 74,
    startingFunds: 650000,
    networkLevel: 8,
    startingContacts: 10,
    maxClubTierAccess: "Continental contenders & global elite clubs",
    bullets: [
      "Extensive director & international club network",
      "High-profile client portfolio & major transfer access",
      "Significant capital to scale staff and regional hubs",
    ],
  },
};

export const AGENT_STARTING_SITUATIONS: Record<
  AgentStartingSituation,
  {
    label: string;
    subtitle: string;
    eligibleExperienceLevels: AgentExperienceLevel[];
    agencyUnlocked: boolean;
    fundsAdjustment: number;
    reputationAdjustment: number;
    summary: string;
    dayOneResponsibilities: string[];
  }
> = {
  INDEPENDENT_AGENT: {
    label: "Independent Agent",
    subtitle: "Operate solo, cover personal expenses, build from zero",
    eligibleExperienceLevels: ["BEGINNER", "JUNIOR_AGENT", "EXPERIENCED_AGENT", "ESTABLISHED_AGENT"],
    agencyUnlocked: false,
    fundsAdjustment: 0,
    reputationAdjustment: 0,
    summary: "Find and sign clients yourself, cover monthly personal costs, and establish your own agency once you earn reputation and capital.",
    dayOneResponsibilities: [
      "Scout the Player Market for unrepresented or expiring lower-tier players",
      "Negotiate your first Representation Agreement",
      "Cover €1,200/month personal operating costs until commissions flow",
    ],
  },
  SMALL_AGENCY_EMPLOYEE: {
    label: "Small Agency Employee",
    subtitle: "Work under a Managing Director with salary & assigned clients",
    eligibleExperienceLevels: ["BEGINNER", "JUNIOR_AGENT", "EXPERIENCED_AGENT"],
    agencyUnlocked: false,
    fundsAdjustment: -4000,
    reputationAdjustment: 4,
    summary: "Join Meridian Football Representation on a monthly salary plus commission share, manage 2 assigned clients, and resign to launch your own agency when ready.",
    dayOneResponsibilities: [
      "Manage 2 clients assigned by Managing Director Henrik Lindholm",
      "Deliver contract extensions or step-up moves to earn commission share",
      "Sign 1 new unrepresented player to meet your seasonal target",
    ],
  },
  AGENCY_FOUNDER: {
    label: "Agency Founder",
    subtitle: "Launch your own boutique agency brand from Day 1",
    eligibleExperienceLevels: ["JUNIOR_AGENT", "EXPERIENCED_AGENT", "ESTABLISHED_AGENT", "ELITE_AGENT"],
    agencyUnlocked: true,
    fundsAdjustment: 35000,
    reputationAdjustment: 2,
    summary: "Establish your own custom-named football agency immediately, recruit clients personally, and hire specialist employees as revenue grows.",
    dayOneResponsibilities: [
      "Define your founding client book via Player Market outreach",
      "Balance agency overhead while hiring your first key specialist",
      "Build club relationships to lift your agency tier",
    ],
  },
  ESTABLISHED_AGENT: {
    label: "Established Agent",
    subtitle: "Step into an active portfolio with live contract & transfer situations",
    eligibleExperienceLevels: ["ESTABLISHED_AGENT", "ELITE_AGENT"],
    agencyUnlocked: true,
    fundsAdjustment: 60000,
    reputationAdjustment: 4,
    summary: "Operate with a seasoned portfolio of 3–4 real footballers facing immediate renewal decisions, club interest, and transfer window opportunities.",
    dayOneResponsibilities: [
      "Review immediate transfer offers and expiring client contracts",
      "Protect existing clients from rival agency poaching",
      "Leverage club board relationships for step-up moves",
    ],
  },
  AGENCY_DIRECTOR: {
    label: "Agency Director",
    subtitle: "Lead a staffed football agency with multi-client operations",
    eligibleExperienceLevels: ["ESTABLISHED_AGENT", "ELITE_AGENT"],
    agencyUnlocked: true,
    fundsAdjustment: 180000,
    reputationAdjustment: 6,
    summary: "Direct a multi-employee agency with existing specialists, 4–5 clients, regional operations, and revenue growth expectations.",
    dayOneResponsibilities: [
      "Delegate scouting, renewals, and club outreach across your staff",
      "Oversee active transfer & contract negotiations across your book",
      "Expand regional offices and climb the global agency rankings",
    ],
  },
};

export const AGENT_PRIMARY_SPECIALIZATIONS: Record<
  AgentPrimarySpecialization,
  { label: string; description: string; tagline: string }
> = {
  YOUNG_PROSPECTS: {
    label: "Young Prospects",
    description: "Academy breakthroughs, U21 pathways, and developmental loans.",
    tagline: "Building tomorrow's headlines today.",
  },
  LOWER_LEAGUE: {
    label: "Lower-League Players",
    description: "Undervalued lower-division professionals climbing the pyramid.",
    tagline: "Turning overlooked talent into top-flight regulars.",
  },
  DOMESTIC_TRANSFERS: {
    label: "Domestic Transfers",
    description: "Deep national league contacts and seamless intra-league deals.",
    tagline: "Trusted inside every domestic boardroom.",
  },
  INTERNATIONAL_TRANSFERS: {
    label: "International Transfers",
    description: "Cross-border moves, relocation logistics, and global club pipelines.",
    tagline: "Connecting talent across borders and leagues.",
  },
  ELITE_PLAYERS: {
    label: "Elite Players",
    description: "High-stakes contracts, release clauses, and image-rights packages.",
    tagline: "Precision representation at the highest level.",
  },
  GOALKEEPERS: {
    label: "Goalkeepers",
    description: "Specialist #1 pathway planning and goalkeeper market niches.",
    tagline: "Dedicated representation for the specialist position.",
  },
  DEFENDERS: {
    label: "Defenders",
    description: "Centre-backs and full-backs prized by structured tactical sides.",
    tagline: "Defensive reliability negotiated to perfection.",
  },
  MIDFIELDERS: {
    label: "Midfielders",
    description: "Playmakers, box-to-box engines, and tactical midfield anchors.",
    tagline: "Controlling the engine room of world football.",
  },
  ATTACKERS: {
    label: "Attackers",
    description: "Strikers and wingers driving marquee transfer fees and bonuses.",
    tagline: "Maximising value for football's match-winners.",
  },
};

export function createRepresentationAgreement(params: {
  playerId: string;
  databasePlayerId?: string;
  playerName: string;
  agencyName: string;
  signedDate: string;
  signedYear: number;
  durationYears: number;
  exclusive: boolean;
  commissionPercent: number;
  servicesOffered: string[];
  terminationCondition?: string;
}): RepresentationAgreement {
  const expiryYear = params.signedYear + Math.max(1, params.durationYears);
  return {
    id: nextAgentUid(`rep_${params.playerId}`),
    playerId: params.playerId,
    databasePlayerId: params.databasePlayerId || params.playerId,
    playerName: params.playerName,
    agencyName: params.agencyName,
    signedDate: params.signedDate,
    signedYear: params.signedYear,
    durationYears: Math.max(1, params.durationYears),
    expiryYear,
    renewalDate: `1 July ${expiryYear}`,
    exclusive: params.exclusive,
    commissionPercent: params.commissionPercent,
    servicesOffered:
      params.servicesOffered.length > 0
        ? params.servicesOffered
        : ["Contract Negotiation", "Transfer Representation", "Career Advisory"],
    responsibilities: [
      "Represent player in contract and transfer negotiations",
      "Present all genuine club offers transparently",
      "Protect playing-time and sporting pathway priorities",
    ],
    terminationCondition:
      params.terminationCondition || "30-day mutual notice or breach of fiduciary duty",
    status: params.durationYears <= 1 ? "EXPIRING_SOON" : "ACTIVE",
  };
}

function buildClientFromProspectWithAgreement(
  prospect: ScoutedProspect,
  agreement: RepresentationAgreement,
  agencyName: string,
  dateString: string,
  currentYear: number,
  promise: string
): AgentClient {
  const initialTrust = 54;
  return {
    id: `client_${prospect.id}`,
    databasePlayerId: prospect.id,
    name: prospect.name,
    nationality: prospect.nationality,
    birthYear: prospect.birthYear,
    age: prospect.age,
    height: prospect.height,
    weight: prospect.weight,
    position: prospect.position,
    preferredFoot: prospect.preferredFoot,
    club: prospect.club,
    contract: prospect.contract,
    salary: prospect.salary,
    marketValue: prospect.marketValue,
    attributes: prospect.attributes,
    ovr: prospect.actualOvr,
    potential: prospect.actualPotential,
    peakAge: Math.max(26, Math.min(31, prospect.age + 4)),
    retireAge: 36,
    personality: (["Professional", "Showboat", "Temperamental", "Maverick", "Leader", "Ambitious", "Loyalist", "Enigma"].includes(prospect.personality)
      ? prospect.personality
      : "Professional") as AgentClient["personality"],
    personalityTraits: generatePlayerPersonalityTraits(prospect.personality, prospect.position, prospect.age),
    emotionalState: "Motivated",
    trustStage: "Developing Trust",
    playingStyle: prospect.playingStyle,
    careerGoals: [promise || "Secure regular first-team football and improved contract terms"],
    careerGoalsList: generateCareerGoalsForPlayer({
      age: prospect.age,
      ovr: prospect.actualOvr,
      position: prospect.position,
      club: prospect.club,
    }),
    trustWithAgent: initialTrust,
    trustHistory: [
      {
        id: nextAgentUid("th_sign"),
        date: dateString,
        change: +6,
        reason: `Signed ${agreement.durationYears}-year ${agreement.exclusive ? "exclusive" : "non-exclusive"} representation agreement (${agreement.commissionPercent}% commission)`,
        newTrust: initialTrust,
      },
    ],
    happiness: 72,
    relationshipStatus: "Content",
    promises: promise
      ? [{ id: nextAgentUid("prom"), type: promise, targetYear: currentYear + 1, status: "PENDING" }]
      : [],
    loyaltyStory: [
      {
        year: currentYear,
        age: prospect.age,
        title: "Representation Agreement Signed",
        storyText: `Signed a ${agreement.durationYears}-year representation mandate with ${agencyName}.`,
      },
    ],
    relationshipDurationYears: 1,
    form: "good",
    seasons: [],
    transferHistory: [],
    injuryHistory: [],
    trophyCabinet: [],
    awardsWon: [],
    endorsements: [],
    developmentPlan: "BALANCED",
    isRealPlayer: prospect.isRealPlayer,
    discoveredYear: currentYear,
    signedWithAgentYear: currentYear,
    agentCommissionCut: agreement.commissionPercent,
    status: "ACTIVE",
    lastSeasonGrowthDelta: 0,
    growthHistory: [],
    hiddenDevArchetype: prospect.hiddenDevArchetype || "STEADY",
    hiddenBustRisk: prospect.hiddenBustRisk || "MODERATE",
    entourageProfile: prospect.entourageProfile,
    representationAgreement: agreement,
    clientStory: `Signed ${agreement.durationYears}y representation agreement (${agreement.commissionPercent}% commission).`,
    currentProblem:
      (prospect.contract?.yearsLeft ?? 2) <= 1
        ? `Entering final contract year at ${prospect.club.name} — needs renewal or step-up transfer.`
        : `Looking to convert strong performances at ${prospect.club.name} into better wages or a step up.`,
    currentGoal: promise || `Deliver meaningful career progression from ${prospect.club.name}.`,
  };
}

export function submitRepresentationApproach(
  state: AgentCareerSave,
  prospect: ScoutedProspect,
  terms: {
    durationYears: number;
    exclusive: boolean;
    commissionPercent: number;
    servicesOffered: string[];
    terminationCondition: string;
    promise: string;
    signingBonus: number;
  }
): {
  updatedState: AgentCareerSave;
  outcome: "PENDING" | "ACCEPTED" | "REJECTED" | "BLOCKED";
  message: string;
  factors: string[];
} {
  // Prevent conflicting exclusive representation or duplicate active client
  const duplicateClient = state.clients.find(
    (c) =>
      c.status === "ACTIVE" &&
      (c.databasePlayerId === prospect.id ||
        c.name.trim().toLowerCase() === prospect.name.trim().toLowerCase())
  );
  if (duplicateClient) {
    return {
      updatedState: state,
      outcome: "BLOCKED",
      message: `${prospect.name} is already represented under an active agreement in your client book.`,
      factors: ["Conflicting active representation agreement"],
    };
  }

  const existingPending = (state.pendingApproaches || []).find(
    (a) => a.prospectId === prospect.id && a.status === "PENDING"
  );
  if (existingPending) {
    return {
      updatedState: state,
      outcome: "BLOCKED",
      message: `${prospect.name} is already reviewing your representation proposal (${existingPending.daysRemaining}d remaining).`,
      factors: ["Proposal already awaiting player response"],
    };
  }

  if (terms.signingBonus > state.agent.funds) {
    return {
      updatedState: state,
      outcome: "BLOCKED",
      message: `Insufficient funds for €${terms.signingBonus.toLocaleString()} signing incentive (Available: €${state.agent.funds.toLocaleString()}).`,
      factors: ["Insufficient personal/agency funds"],
    };
  }

  // Evaluate realistic player decision factors
  const factors: string[] = [];
  let score = 46;
  const rep = state.agent.reputation || 10;
  const ovr = prospect.actualOvr || 65;

  // 1. Existing agent check
  if (prospect.currentAgentName) {
    score -= 24;
    factors.push(`Already represented by ${prospect.currentAgentName} (-24)`);
  } else {
    score += 18;
    factors.push("Currently unrepresented (+18)");
  }

  // 2. Reputation vs Player Stature
  const requiredRep = ovr >= 84 ? 68 : ovr >= 78 ? 46 : ovr >= 72 ? 26 : ovr >= 66 ? 12 : 4;
  const repDelta = rep - requiredRep;
  if (repDelta >= 10) {
    score += 16;
    factors.push(`Strong agent reputation for ${ovr} OVR tier (+16)`);
  } else if (repDelta >= 0) {
    score += 7;
    factors.push(`Credible reputation for ${ovr} OVR tier (+7)`);
  } else if (repDelta >= -12) {
    score -= 10;
    factors.push(`Reputation slightly below player's stature (-10)`);
  } else {
    score -= 34;
    factors.push(`Player stature (${ovr} OVR) far exceeds current reputation (-34)`);
  }

  // 3. Contract / club situation
  if ((prospect.contract?.yearsLeft ?? 2) <= 1) {
    score += 12;
    factors.push("Contract expiring soon — motivated to hire representation (+12)");
  }

  // 4. Commission fairness
  if (terms.commissionPercent <= 6) {
    score += 12;
    factors.push(`Player-friendly ${terms.commissionPercent}% commission (+12)`);
  } else if (terms.commissionPercent <= 8) {
    score += 4;
    factors.push(`Market-standard ${terms.commissionPercent}% commission (+4)`);
  } else if (terms.commissionPercent >= 10) {
    score -= 14;
    factors.push(`High ${terms.commissionPercent}% commission fee (-14)`);
  }

  // 5. Duration & Exclusivity
  if (terms.durationYears <= 2) {
    score += 6;
    factors.push("Flexible 1–2 year mandate (+6)");
  } else if (terms.durationYears >= 4) {
    score -= 8;
    factors.push("Long 4-year lock-in creates hesitation (-8)");
  }
  if (!terms.exclusive) {
    score += 5;
    factors.push("Non-exclusive flexibility (+5)");
  }

  // 6. Services offered & signing bonus
  if (terms.servicesOffered.length >= 4) {
    score += 7;
    factors.push(`Comprehensive ${terms.servicesOffered.length}-service package (+7)`);
  }
  if (terms.signingBonus >= 5000) {
    const bonusLift = Math.min(14, Math.round(terms.signingBonus / 3000) * 3);
    score += bonusLift;
    factors.push(`Signing support €${terms.signingBonus.toLocaleString()} (+${bonusLift})`);
  }

  // 7. Specialisation alignment
  const spec = state.agent.primarySpecialization;
  if (
    (spec === "YOUNG_PROSPECTS" && prospect.age <= 21) ||
    (spec === "LOWER_LEAGUE" && (prospect.club?.tier || 2) >= 2) ||
    (spec === "GOALKEEPERS" && prospect.position === "GK") ||
    (spec === "DEFENDERS" && ["CB", "LB", "RB", "LWB", "RWB"].includes(prospect.position)) ||
    (spec === "MIDFIELDERS" && ["CDM", "CM", "CAM", "LM", "RM"].includes(prospect.position)) ||
    (spec === "ATTACKERS" && ["ST", "CF", "LW", "RW"].includes(prospect.position))
  ) {
    score += 8;
    factors.push("Matches your professional specialisation (+8)");
  }

  const probability = Math.max(6, Math.min(95, Math.round(score)));
  const dateString = state.dateString || `1 September ${state.currentYear}`;

  // Hard rejection when stature gap is unrealistic (prevents beginners signing superstars)
  if (repDelta < -22) {
    return {
      updatedState: state,
      outcome: "REJECTED",
      message: `${prospect.name}'s camp declined a meeting: "We appreciate your ambition, but at this stage of ${prospect.name}'s career we require an agent with established top-tier track record (Rep ${requiredRep}+)."`,
      factors,
    };
  }

  // Realistic 2-5 day deliberation queued into pendingApproaches
  const deliberationDays = getRandomInt(2, 5);
  const newApproach: PendingRepresentationApproach = {
    id: nextAgentUid(`app_${prospect.id}`),
    prospectId: prospect.id,
    playerName: prospect.name,
    playerAge: prospect.age,
    playerPosition: prospect.position,
    playerClub: prospect.club?.name || "Free Agent",
    playerOvr: prospect.actualOvr,
    playerMarketValue: prospect.marketValue,
    submittedDate: dateString,
    daysRemaining: deliberationDays,
    proposedDurationYears: terms.durationYears,
    proposedExclusive: terms.exclusive,
    proposedCommissionPercent: terms.commissionPercent,
    proposedServices: terms.servicesOffered,
    terminationCondition: terms.terminationCondition,
    promise: terms.promise,
    signingBonus: terms.signingBonus,
    acceptanceProbability: probability,
    status: "PENDING",
  };

  const updatedState: AgentCareerSave = {
    ...state,
    pendingApproaches: [newApproach, ...(state.pendingApproaches || [])].slice(0, 25),
    inboxMessages: [
      {
        id: nextAgentUid("msg_pitch_sent"),
        date: dateString,
        sender: "Representation Desk",
        category: "CLIENT",
        subject: `Representation Proposal Sent to ${prospect.name}`,
        body: `Your ${terms.durationYears}-year ${terms.exclusive ? "exclusive" : "non-exclusive"} proposal (${terms.commissionPercent}% commission) has been delivered to ${prospect.name}. Expect a decision in ${deliberationDays} days — advance the calendar to receive their response.`,
        priority: "NORMAL",
        isRead: true,
      },
      ...(state.inboxMessages || []),
    ],
  };

  return {
    updatedState,
    outcome: "PENDING",
    message: `Representation proposal sent to ${prospect.name} (${probability}% estimated fit). They will respond in ${deliberationDays} days — advance the calendar or click Next Event.`,
    factors,
  };
}

export function respondToCounterApproach(
  state: AgentCareerSave,
  approachId: string,
  accept: boolean
): { updatedState: AgentCareerSave; message: string } {
  const approach = (state.pendingApproaches || []).find((a) => a.id === approachId);
  if (!approach || approach.status !== "COUNTER_OFFER" || !approach.counterTerms) {
    return { updatedState: state, message: "Counter-offer is no longer active." };
  }

  if (!accept) {
    return {
      updatedState: {
        ...state,
        pendingApproaches: (state.pendingApproaches || []).map((a) =>
          a.id === approachId
            ? { ...a, status: "REJECTED", decisionNotes: "You withdrew from counter-offer terms." }
            : a
        ),
      },
      message: `Withdrew representation offer to ${approach.playerName}.`,
    };
  }

  const bonus = approach.counterTerms.signingBonus || 0;
  if (bonus > state.agent.funds) {
    return {
      updatedState: state,
      message: `Insufficient funds (€${bonus.toLocaleString()} required, €${state.agent.funds.toLocaleString()} available).`,
    };
  }

  const prospect = (state.scoutedProspects || []).find((p) => p.id === approach.prospectId);
  if (!prospect) {
    return { updatedState: state, message: `${approach.playerName} is no longer available.` };
  }

  const dateString = state.dateString || `1 September ${state.currentYear}`;
  const agreement = createRepresentationAgreement({
    playerId: `client_${prospect.id}`,
    databasePlayerId: prospect.id,
    playerName: prospect.name,
    agencyName: state.agent.agencyName,
    signedDate: dateString,
    signedYear: state.currentYear,
    durationYears: approach.counterTerms.durationYears,
    exclusive: approach.proposedExclusive,
    commissionPercent: approach.counterTerms.commissionPercent,
    servicesOffered: approach.proposedServices,
    terminationCondition: approach.terminationCondition,
  });

  const newClient = buildClientFromProspectWithAgreement(
    prospect,
    agreement,
    state.agent.agencyName,
    dateString,
    state.currentYear,
    approach.promise
  );

  const updatedLedger: AgentFinancialLedgerEntry[] =
    bonus > 0
      ? [
          {
            id: nextAgentUid("ledger_cnt_sign"),
            date: dateString,
            category: "SIGNING_BONUS",
            label: `Counter-Offer Signing Support — ${prospect.name}`,
            amount: -bonus,
          },
          ...(state.financialLedger || []),
        ]
      : state.financialLedger || [];

  return {
    updatedState: {
      ...state,
      clients: deduplicateClients([...state.clients, newClient]),
      scoutedProspects: (state.scoutedProspects || []).filter((p) => p.id !== prospect.id),
      pendingApproaches: (state.pendingApproaches || []).map((a) =>
        a.id === approachId
          ? {
              ...a,
              status: "ACCEPTED",
              proposedCommissionPercent: agreement.commissionPercent,
              proposedDurationYears: agreement.durationYears,
              decisionNotes: `Accepted counter-terms and signed ${prospect.name}.`,
            }
          : a
      ),
      financialLedger: updatedLedger.slice(0, 60),
      agent: {
        ...state.agent,
        funds: Math.max(0, state.agent.funds - bonus),
        reputation: Math.min(99, state.agent.reputation + 2),
      },
    },
    message: `Signed ${prospect.name} on revised terms (${agreement.commissionPercent}% commission, ${agreement.durationYears}y)!`,
  };
}

export function renewClientRepresentationAgreement(
  state: AgentCareerSave,
  clientId: string,
  durationYears: number,
  commissionPercent: number,
  exclusive: boolean,
  servicesOffered: string[]
): { updatedState: AgentCareerSave; success: boolean; message: string } {
  const client = state.clients.find((c) => c.id === clientId);
  if (!client) return { updatedState: state, success: false, message: "Client not found." };

  const acceptThreshold = 35 + (commissionPercent - 7) * 8 + (durationYears - 2) * 5;
  if (client.trustWithAgent < acceptThreshold) {
    return {
      updatedState: state,
      success: false,
      message: `${client.name} wants higher trust (${Math.round(acceptThreshold)}+) or lower commission (${Math.max(4, commissionPercent - 1)}%) before extending representation.`,
    };
  }

  const dateString = state.dateString || `1 September ${state.currentYear}`;
  const renewed = createRepresentationAgreement({
    playerId: client.id,
    databasePlayerId: client.databasePlayerId || client.id,
    playerName: client.name,
    agencyName: state.agent.agencyName,
    signedDate: dateString,
    signedYear: state.currentYear,
    durationYears,
    exclusive,
    commissionPercent,
    servicesOffered,
  });

  return {
    updatedState: {
      ...state,
      clients: state.clients.map((c) =>
        c.id === clientId
          ? {
              ...c,
              agentCommissionCut: commissionPercent,
              representationAgreement: renewed,
              trustWithAgent: Math.min(100, c.trustWithAgent + 4),
              trustHistory: [
                {
                  id: nextAgentUid("th_renew"),
                  date: dateString,
                  change: +4,
                  reason: `Renewed ${durationYears}-year representation agreement (${commissionPercent}%)`,
                  newTrust: Math.min(100, c.trustWithAgent + 4),
                },
                ...(c.trustHistory || []),
              ],
            }
          : c
      ),
    },
    success: true,
    message: `Renewed ${client.name}'s representation mandate until ${renewed.expiryYear} (${commissionPercent}% commission).`,
  };
}

export function terminateClientRepresentationAgreement(
  state: AgentCareerSave,
  clientId: string,
  reason: string
): { updatedState: AgentCareerSave; message: string } {
  const client = state.clients.find((c) => c.id === clientId);
  if (!client) return { updatedState: state, message: "Client not found." };

  const formerRecord: FormerClientRecord = {
    id: nextAgentUid(`former_${client.id}`),
    clientId: client.id,
    name: client.name,
    nationality: client.nationality,
    position: client.position,
    yearsWithAgency: Math.max(1, state.currentYear - (client.signedWithAgentYear || state.currentYear)),
    peakOvr: client.ovr,
    departureReason: "RELEASED",
    departureYear: state.currentYear,
    totalCommissionsGenerated: client.agentImpact?.duringAgent?.agentCommissionEarned || 0,
    relationshipWithAgent: "Mutual Termination",
    notableStory: reason || "Representation agreement terminated mutually.",
  };

  return {
    updatedState: {
      ...state,
      clients: state.clients.filter((c) => c.id !== clientId),
      formerClients: [formerRecord, ...(state.formerClients || [])],
      agent: {
        ...state.agent,
        totalFormerClientsCount: (state.agent.totalFormerClientsCount || 0) + 1,
      },
    },
    message: `Terminated representation agreement with ${client.name}.`,
  };
}

export function establishOwnAgency(
  state: AgentCareerSave,
  agencyName: string,
  tagline: string
): { updatedState: AgentCareerSave; success: boolean; message: string } {
  const trimmedName = agencyName.trim();
  if (!trimmedName) {
    return { updatedState: state, success: false, message: "Enter a valid name for your new agency." };
  }

  const setupFee = 20000;
  const activeClients = state.clients.filter((c) => c.status === "ACTIVE").length;
  const hasCredibility = state.agent.reputation >= 12 || activeClients >= 1;

  if (!hasCredibility) {
    return {
      updatedState: state,
      success: false,
      message: "Sign at least 1 client or reach 12+ Reputation before registering an independent football agency.",
    };
  }
  if (state.agent.funds < setupFee) {
    return {
      updatedState: state,
      success: false,
      message: `Agency incorporation requires €${setupFee.toLocaleString()} capital (Current funds: €${state.agent.funds.toLocaleString()}).`,
    };
  }

  const dateString = state.dateString || `1 September ${state.currentYear}`;
  const wasEmployed = state.agent.employerAgency && state.agent.employerAgency.status === "EMPLOYED";

  // If resigning from an employer agency, employer-assigned clients stay with the employer unless trust >= 65
  const retainedClients = wasEmployed
    ? state.clients.filter((c) => !c.assignedByEmployer || c.trustWithAgent >= 65)
    : state.clients;

  const updatedClients = retainedClients.map((c) => ({
    ...c,
    assignedByEmployer: false,
    representationAgreement: c.representationAgreement
      ? { ...c.representationAgreement, agencyName: trimmedName }
      : createRepresentationAgreement({
          playerId: c.id,
          databasePlayerId: c.databasePlayerId || c.id,
          playerName: c.name,
          agencyName: trimmedName,
          signedDate: dateString,
          signedYear: state.currentYear,
          durationYears: 2,
          exclusive: true,
          commissionPercent: c.agentCommissionCut || 7,
          servicesOffered: ["Contract Negotiation", "Transfer Representation", "Career Advisory"],
        }),
  }));

  const updatedOffices = (state.regionalOffices || []).map((o, idx) =>
    idx === 0 ? { ...o, isOpen: true } : o
  );

  const updatedState: AgentCareerSave = {
    ...state,
    clients: updatedClients,
    regionalOffices: updatedOffices,
    financialLedger: [
      {
        id: nextAgentUid("ledger_agency_found"),
        date: dateString,
        category: "AGENCY_SETUP" as const,
        label: `Agency Incorporation & Licensing (${trimmedName})`,
        amount: -setupFee,
      },
      ...(state.financialLedger || []),
    ].slice(0, 60),
    inboxMessages: [
      {
        id: nextAgentUid("msg_agency_founded"),
        date: dateString,
        sender: "FIFA Agency Registry",
        category: "OTHER",
        subject: `Agency Registered: ${trimmedName}`,
        body: `Congratulations ${state.agent.name}! ${trimmedName} is now officially registered as a licensed football agency. You can now hire specialist employees, delegate tasks, and open regional offices from the Agency & Employees tabs.`,
        priority: "IMPORTANT",
        isRead: false,
      },
      ...(state.inboxMessages || []),
    ],
    agent: {
      ...state.agent,
      agencyName: trimmedName,
      agencyTagline: tagline.trim() || "Independent Football Representation",
      agencyUnlocked: true,
      agencyEstablishedDate: dateString,
      startingSituation: "AGENCY_FOUNDER",
      mediaTitle: "Founder & Managing Agent",
      funds: state.agent.funds - setupFee,
      reputation: Math.min(99, state.agent.reputation + 5),
      monthlyPersonalExpenses: 0,
      employerAgency: state.agent.employerAgency
        ? { ...state.agent.employerAgency, status: "RESIGNED" }
        : null,
    },
  };

  return {
    updatedState,
    success: true,
    message: `${trimmedName} is officially established! Agency HQ and Employees hiring & delegation are now unlocked.`,
  };
}

export function assignStaffDelegation(
  state: AgentCareerSave,
  staffId: string,
  task: StaffDelegationTask,
  clientId?: string
): { updatedState: AgentCareerSave; message: string } {
  const member = (state.staff || []).find((s) => s.id === staffId);
  if (!member) return { updatedState: state, message: "Employee not found." };

  const targetClient = clientId ? state.clients.find((c) => c.id === clientId) : undefined;
  const taskLabels: Record<StaffDelegationTask, string> = {
    IDLE: "Standby",
    MANAGE_CLIENT: targetClient ? `Managing ${targetClient.name}` : "Client Care & Check-Ins",
    FIND_CLIENTS: "Identifying Unrepresented Clients",
    MONITOR_TRANSFERS: "Monitoring Transfer Opportunities",
    HANDLE_RENEWALS: "Preparing Contract Renewals",
    CONTACT_CLUBS: "Club Sporting Director Outreach",
  };

  return {
    updatedState: {
      ...state,
      staff: (state.staff || []).map((s) =>
        s.id === staffId
          ? {
              ...s,
              delegatedTask: task,
              delegatedClientId: task === "MANAGE_CLIENT" ? clientId || state.clients[0]?.id : undefined,
              delegatedNotes: taskLabels[task],
            }
          : s
      ),
    },
    message: `Assigned ${member.name} (${member.role}) to: ${taskLabels[task]}.`,
  };
}

export function evaluatePlayerOfferDecision(params: {
  client: AgentClient;
  targetClubName: string;
  targetClubTier: number; // 1 = elite/top-flight, 2 = 2nd tier, 3 = lower tier
  targetClubReputation: number; // 1-100
  targetLeague: string;
  offeredWage: number; // €k/wk
  offeredYears: number;
  squadRole: ContractDetails["squadRole"];
  releaseClause: number; // €M
  signingBonus: number; // €k
  isLoan?: boolean;
}): {
  accepted: boolean;
  score: number;
  verdict: "ENTHUSIASTIC" | "ACCEPTED" | "HESITANT_REJECT" | "REJECTED";
  factors: { label: string; impact: number; positive: boolean }[];
  playerQuote: string;
} {
  const { client, targetClubName, targetClubTier, targetClubReputation, targetLeague, offeredWage, offeredYears, squadRole, signingBonus, isLoan } = params;
  const traits = client.personalityTraits || {
    ambition: 68,
    loyalty: 55,
    moneyMotivation: 58,
    patience: 55,
    riskTaking: 55,
    professionalism: 72,
    ego: 52,
    familyImportance: 50,
    pressureHandling: 65,
    mediaPersonality: "Professional",
  };

  const factors: { label: string; impact: number; positive: boolean }[] = [];
  let score = 50;

  // 1. Salary comparison
  const currentWage = Math.max(0.5, client.salary || 1);
  const wageRatio = offeredWage / currentWage;
  const moneyWeight = 0.75 + (traits.moneyMotivation / 100) * 0.65;
  if (wageRatio >= 1.45) {
    const pts = Math.round(18 * moneyWeight);
    score += pts;
    factors.push({ label: `Strong salary rise (€${offeredWage}k/wk vs €${currentWage}k/wk)`, impact: pts, positive: true });
  } else if (wageRatio >= 1.1) {
    const pts = Math.round(9 * moneyWeight);
    score += pts;
    factors.push({ label: `Improved salary package (€${offeredWage}k/wk)`, impact: pts, positive: true });
  } else if (wageRatio < 0.88 && !isLoan) {
    const pts = -Math.round(16 * moneyWeight);
    score += pts;
    factors.push({ label: `Wage cut below current earnings`, impact: pts, positive: false });
  }

  // 2. Playing Time / Squad Role (Critical independent check!)
  const roleScores: Record<string, number> = {
    "Key Player": 18,
    "Important": 12,
    "First Team": 10,
    "Rotation": -4,
    "Impact Sub": -14,
    "Prospect": client.age <= 20 ? 4 : -22,
    "Surplus": -32,
  };
  const rolePts = roleScores[squadRole] ?? 0;
  if (rolePts !== 0) {
    score += rolePts;
    factors.push({
      label:
        rolePts > 0
          ? `Promised ${squadRole} playing-time status`
          : `${squadRole} role threatens regular first-team minutes`,
      impact: rolePts,
      positive: rolePts > 0,
    });
  }

  // 3. Club Reputation & League Quality vs Career Ambition
  const currentTier = client.club?.tier || 2;
  const ambitionWeight = 0.7 + (traits.ambition / 100) * 0.7;
  if (targetClubTier < currentTier || targetClubReputation >= 80) {
    const pts = Math.round(14 * ambitionWeight);
    score += pts;
    factors.push({ label: `Sporting step up to ${targetClubName} (${targetLeague})`, impact: pts, positive: true });
  } else if (targetClubTier > currentTier && !isLoan && client.age < 31) {
    const pts = -Math.round(18 * ambitionWeight);
    score += pts;
    factors.push({ label: `Drop in division/league quality clashes with ambition`, impact: pts, positive: false });
  }

  // 4. Contract Security (Duration & Signing Fee)
  if (client.age >= 30 && offeredYears >= 2) {
    score += 10;
    factors.push({ label: `${offeredYears}-year contract security at age ${client.age}`, impact: 10, positive: true });
  } else if (client.age <= 22 && offeredYears >= 5 && targetClubTier > 1) {
    score -= 9;
    factors.push({ label: "5-year lock-in at lower-tier club limits upward mobility", impact: -9, positive: false });
  }
  if (signingBonus >= currentWage * 10) {
    score += 6;
    factors.push({ label: `Attractive €${signingBonus}k signing bonus`, impact: 6, positive: true });
  }

  // 5. Agent Trust Influence
  if (client.trustWithAgent >= 72) {
    score += 7;
    factors.push({ label: "High trust in your career advice", impact: 7, positive: true });
  } else if (client.trustWithAgent < 40) {
    score -= 10;
    factors.push({ label: "Low trust makes player skeptical of this move", impact: -10, positive: false });
  }

  const finalScore = Math.max(0, Math.min(100, Math.round(score)));
  const accepted = finalScore >= 55;
  const verdict =
    finalScore >= 76
      ? "ENTHUSIASTIC"
      : finalScore >= 55
      ? "ACCEPTED"
      : finalScore >= 42
      ? "HESITANT_REJECT"
      : "REJECTED";

  let playerQuote = "";
  if (verdict === "ENTHUSIASTIC") {
    playerQuote = `"This ticks every box — ${squadRole} football at ${targetClubName} and a great contract. Let's sign."`;
  } else if (verdict === "ACCEPTED") {
    playerQuote = `"I trust your judgment on ${targetClubName}. The terms and role make sense for my career right now."`;
  } else if (rolePts <= -14) {
    playerQuote = `"The money is tempting, but I'm not sitting on the bench as a ${squadRole} at ${targetClubName}. Get me proper minutes or we walk."`;
  } else {
    playerQuote = `"${targetClubName} doesn't match my career ambitions or valuation right now. I'm turning this down."`;
  }

  return { accepted, score: finalScore, verdict, factors, playerQuote };
}

export function recordAgentEthicsEvent(
  state: AgentCareerSave,
  delta: number,
  summary: string,
  dimension: "CONFIDENTIALITY" | "TRANSPARENCY" | "CONFLICT" = "TRANSPARENCY"
): AgentCareerSave {
  const prev: AgentEthicsProfile = state.agent.ethics || {
    ethicsRating: 82,
    confidentialityScore: 85,
    transparencyScore: 80,
    conflictOfInterestWarnings: 0,
    unethicalIncidents: [],
    standingLabel: "Professional",
  };
  const nextRating = Math.max(0, Math.min(100, prev.ethicsRating + delta));
  const standingLabel: AgentEthicsProfile["standingLabel"] =
    nextRating >= 88
      ? "Exemplary"
      : nextRating >= 72
      ? "Professional"
      : nextRating >= 52
      ? "Pragmatic"
      : nextRating >= 32
      ? "Questionable"
      : "Under Investigation";

  const repPenalty = delta < 0 ? Math.max(1, Math.round(Math.abs(delta) * 0.35)) : 0;

  return {
    ...state,
    agent: {
      ...state.agent,
      reputation: Math.max(1, state.agent.reputation - repPenalty),
      ethics: {
        ethicsRating: nextRating,
        confidentialityScore:
          dimension === "CONFIDENTIALITY"
            ? Math.max(0, Math.min(100, prev.confidentialityScore + delta))
            : prev.confidentialityScore,
        transparencyScore:
          dimension === "TRANSPARENCY"
            ? Math.max(0, Math.min(100, prev.transparencyScore + delta))
            : prev.transparencyScore,
        conflictOfInterestWarnings:
          dimension === "CONFLICT" && delta < 0
            ? prev.conflictOfInterestWarnings + 1
            : prev.conflictOfInterestWarnings,
        unethicalIncidents:
          delta < 0
            ? [
                {
                  date: state.dateString || `${state.currentYear}`,
                  summary,
                  repPenalty,
                },
                ...prev.unethicalIncidents,
              ].slice(0, 20)
            : prev.unethicalIncidents,
        standingLabel,
      },
    },
  };
}

export function advanceToNextAgentEvent(
  state: AgentCareerSave,
  maxDays = 14,
  options?: { deferPersist?: boolean; deferWorldSync?: boolean },
): {
  updatedState: AgentCareerSave;
  notifications: string[];
  daysSkipped: number;
  stopReason: string;
  targetTab?: "INBOX" | "CLIENTS" | "TRANSFERS" | "SCOUTING" | "MATCHES" | "DASHBOARD";
} {
  let curr = state;
  const allNotifications: string[] = [];
  let daysSkipped = 0;
  let stopReason = `Advanced ${maxDays} days with no urgent interruptions.`;
  let targetTab: "INBOX" | "CLIENTS" | "TRANSFERS" | "SCOUTING" | "MATCHES" | "DASHBOARD" | undefined;

  for (let i = 0; i < maxDays; i++) {
    const prevPendingCount = (curr.pendingApproaches || []).filter((a) => a.status === "PENDING").length;
    const prevUnreadCount = (curr.inboxMessages || []).filter((m) => !m.isRead).length;
    const prevOfferCount = (curr.transferOffers || []).length;
    const prevDilemmaCount = (curr.pendingDilemmas || []).length;
    const prevCrisisCount = (curr.clientCrises || []).filter((c) => !c.resolved).length;
    const prevPoachCount = (curr.poachingAlerts || []).filter((p) => !p.resolved).length;
    const prevWindowPhase = curr.transferWindowPhase;

    const { updatedState, notifications } = advanceAgentTime(curr, 1, {
      deferPersist: true,
      deferWorldSync: true,
    });
    curr = updatedState;
    daysSkipped++;
    allNotifications.push(...notifications);

    const newPendingCount = (curr.pendingApproaches || []).filter((a) => a.status === "PENDING").length;
    const newUnreadCount = (curr.inboxMessages || []).filter((m) => !m.isRead).length;
    const newOfferCount = (curr.transferOffers || []).length;
    const newDilemmaCount = (curr.pendingDilemmas || []).length;
    const newCrisisCount = (curr.clientCrises || []).filter((c) => !c.resolved).length;
    const newPoachCount = (curr.poachingAlerts || []).filter((p) => !p.resolved).length;
    const matchToday = (curr.upcomingMatches || []).some(
      (m) => !m.attended && !m.matchResult && m.year === curr.currentYear && m.month === curr.currentMonth && m.day === curr.currentDay
    );

    if (newPoachCount > prevPoachCount) {
      stopReason = "Urgent: A rival agency is attempting to poach one of your clients.";
      targetTab = "CLIENTS";
      break;
    }
    if (newCrisisCount > prevCrisisCount || newDilemmaCount > prevDilemmaCount) {
      stopReason = "Client situation requires your immediate counsel.";
      targetTab = "CLIENTS";
      break;
    }
    if (newOfferCount > prevOfferCount) {
      stopReason = "New formal club transfer offer received on the desk.";
      targetTab = "TRANSFERS";
      break;
    }
    if (newPendingCount < prevPendingCount) {
      stopReason = "Prospect responded to your representation proposal.";
      targetTab = "SCOUTING";
      break;
    }
    if (curr.transferWindowPhase !== prevWindowPhase) {
      stopReason = `Transfer Window phase updated (${String(curr.transferWindowPhase).replace(/_/g, " ")}).`;
      targetTab = "TRANSFERS";
      break;
    }
    if (newUnreadCount > prevUnreadCount) {
      stopReason = "New priority correspondence arrived in your Inbox.";
      targetTab = "INBOX";
      break;
    }
    if (matchToday) {
      stopReason = "Client matchday reached — attend live from the VIP box or simulate.";
      targetTab = "MATCHES";
      break;
    }
  }

  if (!options?.deferWorldSync) {
    curr = syncAgentSaveFromSharedWorld(curr, { deferPersist: options?.deferPersist });
  }

  return { updatedState: curr, notifications: allNotifications, daysSkipped, stopReason, targetTab };
}

export function dismissAgentFirstDayGuide(state: AgentCareerSave, dismissed = true): AgentCareerSave {
  return {
    ...state,
    firstDayGuideDismissed: dismissed,
  };
}



