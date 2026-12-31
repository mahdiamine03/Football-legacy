/**
 * AgentReworkEngine.ts
 *
 * Deep football-agency simulation layer extending AgentCareerEngine.
 * Implements:
 * - New-agency creation for all 5 experience tiers (Beginner -> Elite)
 * - Realistic starting financial breakdown & strict revenue-from-deals ledger
 * - 5 Agency Growth Stages with progressive tab/feature unlocking
 * - 7-part First Day Business Launch briefing & live objectives
 * - Multi-source real-database player discovery across all leagues & lower divisions
 * - 10-step Client Acquisition Meeting & Pitch negotiation with realistic rejections
 * - Two-Stage Transfer & Contract Negotiation (Club-to-Club + Player Personal Terms)
 * - Club Client Proposal Requests & Agency Department / Staff management
 */

import { makeUniqueId } from "../utils/uniqueId";
import {
  AgencyBranding,
  AgencyBusinessStrategy,
  AgencyDepartmentKey,
  AgencyStage,
  AgencyStaffMember,
  AgentCareerHistoryEntry,
  AgentCareerSave,
  AgentClient,
  AgentClientObligation,
  AgentExperienceLevel,
  AgentFirstDayObjective,
  AgentFirstDayState,
  AgentMonthlyEvaluation,
  AgentNegotiationAbilities,
  AgentPendingDecision,
  AgentProfileState,
  AgentStartingFinanceBreakdown,
  AgentWorldSettings,
  ClientAcquisitionMeeting,
  ClubClientProposalRequest,
  DiscoverableMarketPlayer,
  DiscoverySourceTag,
  TwoStageDealType,
  TwoStageTransferDeal,
} from "../types/agentCareer";
import { Club, PlayerAttributes } from "../types";
import { CLUBS } from "../data/db";
import { SEPTEMBER_2026_ROSTER, inferPlayerLeagueTier, inferPlayerRegion } from "../data/september2026Roster";
import {
  generateAgentStartingWorld,
  createRepresentationAgreement,
  advanceAgentTime,
  advanceToNextAgentEvent,
  computeSharedMonthlyAgencyExpenses,
} from "./AgentCareerEngine";
import { publishSharedWorldEvent } from "./SharedWorldBridge";
import {
  DEFAULT_SHARED_UNIVERSE_ID,
  executeSharedTransfer,
  getOrInitSharedWorld,
  syncAgentSaveFromSharedWorld,
  syncSharedRepresentation,
} from "./SharedWorldStore";
import {
  canonicalPlayerToDiscoverableMarket,
  normalizeCanonicalNameKey,
  queryCanonicalPlayers,
} from "./GlobalDatabaseEngine";
import { appendCharacterMemory } from "./IndustryCharactersEngine";
import {
  enrichDealWithMajorStages,
  evaluateAgencyMilestones,
  evaluateReputationNineFactors,
  hydrateAgentPhase3State,
  tickAgentPhase3Ecosystem,
} from "./AgentPhase3Engine";
import {
  evaluateAgentStageProgress,
  evaluateEliteAcquisitionExpectations,
  getRegionPenetrationForPlayer,
  hydrateAgentPhase4State,
} from "./AgentPhase4Engine";

// ============================================================================
// 1. AGENCY STAGES & PROGRESSION GATES
// ============================================================================

export interface AgencyStageMeta {
  id: AgencyStage;
  order: number;
  label: string;
  shortLabel: string;
  description: string;
  minReputation: number;
  minClients: number;
  minCompletedDeals: number;
  maxStaff: number;
  maxClientsSoftCap: number;
  eliteAccessLabel: string;
  unlockedTabs: string[];
}

export const AGENCY_STAGE_META: Record<AgencyStage, AgencyStageMeta> = {
  STARTUP_AGENCY: {
    id: "STARTUP_AGENCY",
    order: 1,
    label: "Startup Agency",
    shortLabel: "Startup",
    description:
      "Newly registered agency operating from a modest desk. Focus on signing your first clients and proving reliability.",
    minReputation: 0,
    minClients: 0,
    minCompletedDeals: 0,
    maxStaff: 1,
    maxClientsSoftCap: 4,
    eliteAccessLabel: "Lower-division, youth & unrepresented players",
    unlockedTabs: [
      "OVERVIEW",
      "AGENCY",
      "MARKET",
      "CLIENTS",
      "TRANSFERS",
      "CONTRACTS",
      "CLUBS",
      "FINANCES",
      "INBOX",
      "CALENDAR",
      "PROGRESSION",
    ],
  },
  SMALL_AGENCY: {
    id: "SMALL_AGENCY",
    order: 2,
    label: "Emerging Agency",
    shortLabel: "Emerging",
    description:
      "Growing boutique representation firm with an active client roster and first completed deals.",
    minReputation: 22,
    minClients: 2,
    minCompletedDeals: 1,
    maxStaff: 3,
    maxClientsSoftCap: 8,
    eliteAccessLabel: "Second-tier starters, promising youth & domestic fringe pros",
    unlockedTabs: [
      "OVERVIEW",
      "AGENCY",
      "MARKET",
      "CLIENTS",
      "TRANSFERS",
      "CONTRACTS",
      "CLUBS",
      "EMPLOYEES",
      "FINANCES",
      "INBOX",
      "CALENDAR",
      "PROGRESSION",
    ],
  },
  ESTABLISHED_DOMESTIC: {
    id: "ESTABLISHED_DOMESTIC",
    order: 3,
    label: "Established Domestic Agency",
    shortLabel: "Domestic",
    description:
      "Recognized national agency with dedicated staff, trusted sporting director relationships, and top-flight clients.",
    minReputation: 45,
    minClients: 4,
    minCompletedDeals: 3,
    maxStaff: 6,
    maxClientsSoftCap: 14,
    eliteAccessLabel: "Top-division regulars & domestic internationals",
    unlockedTabs: [
      "OVERVIEW",
      "AGENCY",
      "MARKET",
      "CLIENTS",
      "TRANSFERS",
      "CONTRACTS",
      "CLUBS",
      "EMPLOYEES",
      "FINANCES",
      "INBOX",
      "CALENDAR",
      "PROGRESSION",
    ],
  },
  RECOGNIZED_INTERNATIONAL: {
    id: "RECOGNIZED_INTERNATIONAL",
    order: 4,
    label: "Recognized International Agency",
    shortLabel: "International",
    description:
      "Cross-border representation house operating across major European and global markets with specialized departments.",
    minReputation: 66,
    minClients: 6,
    minCompletedDeals: 7,
    maxStaff: 10,
    maxClientsSoftCap: 22,
    eliteAccessLabel: "Continental stars, UCL starters & national team regulars",
    unlockedTabs: [
      "OVERVIEW",
      "AGENCY",
      "MARKET",
      "CLIENTS",
      "TRANSFERS",
      "CONTRACTS",
      "CLUBS",
      "EMPLOYEES",
      "FINANCES",
      "INBOX",
      "CALENDAR",
      "PROGRESSION",
    ],
  },
  MAJOR_INTERNATIONAL: {
    id: "MAJOR_INTERNATIONAL",
    order: 5,
    label: "Major International Agency",
    shortLabel: "Major Intl",
    description:
      "High-tier international firm with regional hubs, specialist departments, and direct boardroom access.",
    minReputation: 82,
    minClients: 8,
    minCompletedDeals: 12,
    maxStaff: 16,
    maxClientsSoftCap: 32,
    eliteAccessLabel: "International stars & top-five league starters",
    unlockedTabs: [
      "OVERVIEW",
      "AGENCY",
      "MARKET",
      "CLIENTS",
      "TRANSFERS",
      "CONTRACTS",
      "CLUBS",
      "EMPLOYEES",
      "FINANCES",
      "INBOX",
      "CALENDAR",
      "PROGRESSION",
    ],
  },
  ELITE_GLOBAL: {
    id: "ELITE_GLOBAL",
    order: 6,
    label: "Elite Global Agency",
    shortLabel: "Elite Global",
    description:
      "Pinnacle global representation empire commanding world-class superstars, multi-continent hubs, and record transfers.",
    minReputation: 90,
    minClients: 10,
    minCompletedDeals: 18,
    maxStaff: 24,
    maxClientsSoftCap: 45,
    eliteAccessLabel: "Global superstars & Ballon d'Or contenders",
    unlockedTabs: [
      "OVERVIEW",
      "AGENCY",
      "MARKET",
      "CLIENTS",
      "TRANSFERS",
      "CONTRACTS",
      "CLUBS",
      "EMPLOYEES",
      "FINANCES",
      "INBOX",
      "CALENDAR",
      "PROGRESSION",
    ],
  },
};

export const AGENCY_STAGE_ORDER: AgencyStage[] = [
  "STARTUP_AGENCY",
  "SMALL_AGENCY",
  "ESTABLISHED_DOMESTIC",
  "RECOGNIZED_INTERNATIONAL",
  "MAJOR_INTERNATIONAL",
  "ELITE_GLOBAL",
];

export const AGENCY_BUSINESS_STRATEGIES: Record<
  AgencyBusinessStrategy,
  {
    label: string;
    shortDesc: string;
    financialNote: string;
    marketingMultiplier: number;
    officeMultiplier: number;
    discoveryBonus: DiscoverySourceTag[];
  }
> = {
  LOCAL_TALENT_PIPELINE: {
    label: "Local & Youth Pipeline",
    shortDesc:
      "Sign overlooked lower-division & U21 talents early and grow their careers step by step.",
    financialNote: "Low overhead, steady long-term appreciation.",
    marketingMultiplier: 0.85,
    officeMultiplier: 0.9,
    discoveryBonus: ["LOWER_LEAGUE", "YOUTH_TEAM", "RESERVE_B_TEAM"],
  },
  BARGAIN_OPPORTUNISTS: {
    label: "Expiring Contracts & Free Market",
    shortDesc:
      "Target unrepresented pros and expiring deals to generate fast early commissions.",
    financialNote: "Lean costs with strong early cash-flow potential.",
    marketingMultiplier: 0.95,
    officeMultiplier: 0.9,
    discoveryBonus: ["EXPIRING_CONTRACT", "UNREPRESENTED", "TRANSFER_SEEKING"],
  },
  RELATIONSHIP_BOUTIQUE: {
    label: "High-Touch Boutique",
    shortDesc:
      "Small roster, deep loyalty, and strong club relationships that attract referrals.",
    financialNote: "Balanced overhead; higher client retention and referral rate.",
    marketingMultiplier: 1.0,
    officeMultiplier: 1.0,
    discoveryBonus: ["CLIENT_REFERRAL", "CONTACT_RECOMMENDATION", "UNHAPPY_AT_CLUB"],
  },
  HIGH_VOLUME_BROKERAGE: {
    label: "Active Transfer Brokerage",
    shortDesc:
      "High market visibility across multiple divisions with active club pitching.",
    financialNote: "Higher networking & travel spend in exchange for more deal flow.",
    marketingMultiplier: 1.35,
    officeMultiplier: 1.1,
    discoveryBonus: ["TRANSFER_SEEKING", "LIMITED_MINUTES", "CONTACT_RECOMMENDATION"],
  },
  PREMIUM_REPRESENTATION: {
    label: "Premium Brand Positioning",
    shortDesc:
      "Invest in professional presentation and legal backing to win ambitious clients faster.",
    financialNote: "Higher monthly office & branding costs; stronger pitch credibility.",
    marketingMultiplier: 1.45,
    officeMultiplier: 1.3,
    discoveryBonus: ["UNHAPPY_AT_CLUB", "EXPIRING_CONTRACT", "CONTACT_RECOMMENDATION"],
  },
};

export interface NewAgencyExperienceSpec {
  id: AgentExperienceLevel;
  label: string;
  subtitle: string;
  initialCapital: number;
  emergencyReserve: number;
  registrationFee: number;
  monthlyOffice: number;
  monthlyOperating: number;
  monthlyMarketing: number;
  startingReputation: number;
  networkContactsCount: number;
  abilityBudget: number;
  baseAbilityFloor: number;
  startingClubAccess: string;
  realisticTargetsSummary: string;
}

export const NEW_AGENCY_EXPERIENCE_SPECS: Record<AgentExperienceLevel, NewAgencyExperienceSpec> = {
  BEGINNER: {
    id: "BEGINNER",
    label: "Beginner",
    subtitle: "Newly licensed agent opening a first desk with tight finances and zero clients.",
    initialCapital: 18500,
    emergencyReserve: 5000,
    registrationFee: 1800,
    monthlyOffice: 950,
    monthlyOperating: 650,
    monthlyMarketing: 450,
    startingReputation: 8,
    networkContactsCount: 2,
    abilityBudget: 210,
    baseAbilityFloor: 28,
    startingClubAccess: "Regional, semi-pro & lower-division clubs",
    realisticTargetsSummary: "Unrepresented lower-league players, youth prospects, reserve players",
  },
  JUNIOR_AGENT: {
    id: "JUNIOR_AGENT",
    label: "Junior",
    subtitle: "Modest savings and a handful of lower-league contacts after assisting at a local firm.",
    initialCapital: 42000,
    emergencyReserve: 10000,
    registrationFee: 2400,
    monthlyOffice: 1600,
    monthlyOperating: 950,
    monthlyMarketing: 850,
    startingReputation: 18,
    networkContactsCount: 4,
    abilityBudget: 255,
    baseAbilityFloor: 36,
    startingClubAccess: "Lower divisions, regional leagues & second-tier academies",
    realisticTargetsSummary: "Lower-division regulars, U21 prospects, expiring domestic contracts",
  },
  EXPERIENCED_AGENT: {
    id: "EXPERIENCED_AGENT",
    label: "Experienced",
    subtitle: "Proven dealmaker launching an independent agency with real industry contacts.",
    initialCapital: 95000,
    emergencyReserve: 22000,
    registrationFee: 3500,
    monthlyOffice: 3100,
    monthlyOperating: 1650,
    monthlyMarketing: 1600,
    startingReputation: 34,
    networkContactsCount: 7,
    abilityBudget: 305,
    baseAbilityFloor: 46,
    startingClubAccess: "Second-tier clubs & mid-to-lower top-division sporting directors",
    realisticTargetsSummary: "Established second-tier starters, frustrated top-flight rotation players",
  },
  ESTABLISHED_AGENT: {
    id: "ESTABLISHED_AGENT",
    label: "Senior",
    subtitle: "Respected veteran leaving a major firm to build a new agency from scratch.",
    initialCapital: 190000,
    emergencyReserve: 45000,
    registrationFee: 5000,
    monthlyOffice: 5200,
    monthlyOperating: 2600,
    monthlyMarketing: 2800,
    startingReputation: 50,
    networkContactsCount: 10,
    abilityBudget: 355,
    baseAbilityFloor: 56,
    startingClubAccess: "Top-division sporting directors & cross-border recruitment desks",
    realisticTargetsSummary: "Established first-team players & ambitious international prospects",
  },
  ELITE_AGENT: {
    id: "ELITE_AGENT",
    label: "Elite",
    subtitle:
      "Renowned negotiator launching a new independent boutique — credible doors open, but the client roster starts from scratch.",
    initialCapital: 340000,
    emergencyReserve: 80000,
    registrationFee: 7500,
    monthlyOffice: 8400,
    monthlyOperating: 4100,
    monthlyMarketing: 4600,
    startingReputation: 64,
    networkContactsCount: 14,
    abilityBudget: 400,
    baseAbilityFloor: 64,
    startingClubAccess:
      "Influential top-flight clubs & international markets (agency standing still built from day one)",
    realisticTargetsSummary:
      "Credible path to established top-flight pros; world superstars still require agency growth & track record",
  },
};

export function computeAgentStartingFinances(
  experienceLevel: AgentExperienceLevel,
  strategy: AgencyBusinessStrategy,
  financialRealism: "STRICT" | "NORMAL" | "RELAXED" = "NORMAL",
): AgentStartingFinanceBreakdown {
  const spec = NEW_AGENCY_EXPERIENCE_SPECS[experienceLevel] || NEW_AGENCY_EXPERIENCE_SPECS.BEGINNER;
  const strat = AGENCY_BUSINESS_STRATEGIES[strategy] || AGENCY_BUSINESS_STRATEGIES.LOCAL_TALENT_PIPELINE;
  const realismMult = financialRealism === "STRICT" ? 0.8 : financialRealism === "RELAXED" ? 1.3 : 1.0;

  return {
    initialCapital: Math.round(spec.initialCapital * realismMult),
    monthlyOfficeExpenses: Math.round(spec.monthlyOffice * strat.officeMultiplier),
    monthlyOperatingCosts: Math.round(spec.monthlyOperating),
    registrationFeePaid: spec.registrationFee,
    monthlyMarketingCosts: Math.round(spec.monthlyMarketing * strat.marketingMultiplier),
    monthlyEmployeeSalaries: 0,
    emergencyReserve: Math.round(spec.emergencyReserve * realismMult),
  };
}

export function computeAgencyStage(save: AgentCareerSave): AgencyStage {
  return evaluateAgentStageProgress(save).computedStage;
}

export function getNextAgencyStage(current: AgencyStage): AgencyStageMeta | null {
  const idx = AGENCY_STAGE_ORDER.indexOf(current);
  if (idx < 0 || idx >= AGENCY_STAGE_ORDER.length - 1) return null;
  return AGENCY_STAGE_META[AGENCY_STAGE_ORDER[idx + 1]];
}

// ============================================================================
// 2. NEW AGENCY CREATION FACTORY (ALWAYS STARTS AS A NEW AGENCY!)
// ============================================================================

export function createReworkedNewAgencyCareer(
  startYear: number,
  agentProfile: Partial<AgentProfileState>,
  branding: AgencyBranding,
  negotiationAbilities: AgentNegotiationAbilities,
  worldOptions?: Partial<AgentWorldSettings>,
): AgentCareerSave {
  const exp: AgentExperienceLevel = agentProfile.experienceLevel || "BEGINNER";
  const spec = NEW_AGENCY_EXPERIENCE_SPECS[exp] || NEW_AGENCY_EXPERIENCE_SPECS.BEGINNER;
  const finances = computeAgentStartingFinances(
    exp,
    branding.businessStrategy,
    worldOptions?.financialRealism || "NORMAL",
  );

  // Build underlying world via existing engine (reuses LeagueScheduleEngine, clubs, prospects, rivals)
  const base = generateAgentStartingWorld(
    startYear,
    {
      ...agentProfile,
      experienceLevel: exp,
      startingSituation: "AGENCY_FOUNDER",
      agencyUnlocked: true,
      reputation: spec.startingReputation,
      funds: Math.max(4000, finances.initialCapital - finances.registrationFeePaid),
      monthlyPersonalExpenses:
        finances.monthlyOfficeExpenses +
        finances.monthlyOperatingCosts +
        finances.monthlyMarketingCosts,
    },
    worldOptions,
  );

  const startDateLabel = base.dateString || (startYear === 2026 ? "1 September 2026" : `1 July ${startYear}`);
  const netCapital = Math.max(4000, finances.initialCapital - finances.registrationFeePaid);

  // Enforce Part A core identity: EVERY new career (including Elite) starts a NEW agency from scratch (0 clients, 0 staff, 0 scouts, no open branch offices)
  const cleanAgencySave: AgentCareerSave = {
    ...base,
    clients: [],
    staff: [],
    scouts: [],
    regionalOffices: (base.regionalOffices || []).map((off) => ({ ...off, isOpen: false })),
    agent: {
      ...base.agent,
      agencyName: agentProfile.agencyName?.trim() || `${agentProfile.name || "Founder"} Sports Agency`,
      agencyUnlocked: true,
      agencyTier: "LOCAL",
      reputation: spec.startingReputation,
      reputationStars: spec.startingReputation >= 60 ? 3 : spec.startingReputation >= 30 ? 2 : 1,
      funds: netCapital,
      monthlyPersonalExpenses:
        finances.monthlyOfficeExpenses +
        finances.monthlyOperatingCosts +
        finances.monthlyMarketingCosts,
      employerAgency: null,
      mediaTitle: `${spec.label} Agency Founder`,
      identityTitle: `${(AGENCY_BUSINESS_STRATEGIES[branding.businessStrategy] || AGENCY_BUSINESS_STRATEGIES.LOCAL_TALENT_PIPELINE).label} · ${branding.headquartersCity}`,
      careerStats: {
        ...base.agent.careerStats,
        totalCommissionsEarned: 0,
        totalTransferValueNegotiated: 0,
        totalWagesNegotiated: 0,
        playersDiscovered: 0,
        transfersCompleted: 0,
        biggestDeal: null,
      },
    },
    agencyBranding: branding,
    agencyStage: "STARTUP_AGENCY",
    negotiationAbilities,
    startingFinanceBreakdown: finances,
    activeAcquisitionMeetings: [],
    twoStageDeals: [],
    unlockedDepartments: [],
    firstDayGuideDismissed: false,
    prospectWatchlistIds: [],
    approachStats: { total: 0, accepted: 0, countered: 0, rejected: 0, ignored: 0 },
    clientObligations: [],
    pendingAgentDecisions: [],
    monthlyEvaluations: [],
    pendingMonthlyEvaluationId: null,
    firstMonthObjectiveDeadlineDay: 30,
    careerHistoryLog: [
      {
        id: makeUniqueId("ahist_init"),
        date: startDateLabel,
        category: "AGENCY_FOUNDED",
        title: `Founded ${agentProfile.agencyName?.trim() || "New Agency"}`,
        detail: `Opened headquarters in ${branding.headquartersCity}, ${branding.headquartersCountry} (${spec.label} tier · €${netCapital.toLocaleString()} starting capital · 0 clients).`,
        amountEur: netCapital,
      },
    ],
    financialLedger: [
      {
        id: makeUniqueId("led_init_cap"),
        date: startDateLabel,
        category: "AGENCY_SETUP",
        label: `Founding agency capital (${spec.label} tier) + €${finances.emergencyReserve.toLocaleString()} reserve`,
        amount: finances.initialCapital,
      },
      {
        id: `led_init_reg_${Date.now() + 1}`,
        date: startDateLabel,
        category: "AGENCY_SETUP",
        label: `Football Association & FIFA agent registration fee (${branding.headquartersCountry})`,
        amount: -finances.registrationFeePaid,
      },
    ],
    inbox: [
      {
        id: makeUniqueId("inbox_agency_launch"),
        date: startDateLabel,
        sender: "FIFA Football Agent Registry",
        senderRole: "Regulatory & Licensing Desk",
        subject: `${agentProfile.agencyName?.trim() || "New Agency"} Officially Registered`,
        body: `Welcome, ${agentProfile.name || "Agent"}. Your new representation firm (${agentProfile.agencyName?.trim() || "New Agency"}) is now active in ${branding.headquartersCity}, ${branding.headquartersCountry}.\n\nStarting Capital (after registration): €${netCapital.toLocaleString()} (plus €${finances.emergencyReserve.toLocaleString()} emergency reserve)\nMonthly Fixed Costs: €${(finances.monthlyOfficeExpenses + finances.monthlyOperatingCosts + finances.monthlyMarketingCosts).toLocaleString()}/month\n\nYour client roster begins empty. Open the Player Market to research unrepresented players, lower-division talent, and expiring contracts — then arrange meetings to sign your founding clients.`,
        type: "NEWS",
        isRead: false,
      },
    ],
  };

  const hydrated = hydrateAgentReworkState(cleanAgencySave);
  publishSharedWorldEvent({
    dateLabel: startDateLabel,
    sourceMode: "AGENT",
    type: "AGENCY_MILESTONE",
    headline: `New football agency ${hydrated.agent.agencyName} opens in ${branding.headquartersCity}`,
    detail: `Led by ${hydrated.agent.name} (${spec.label}), focusing on ${(AGENCY_BUSINESS_STRATEGIES[branding.businessStrategy] || AGENCY_BUSINESS_STRATEGIES.LOCAL_TALENT_PIPELINE).label}.`,
  });
  return hydrated;
}

// ============================================================================
// 3. FIRST DAY BRIEFING & HYDRATION
// ============================================================================

function deterministicHash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function buildAgentFirstDayState(save: AgentCareerSave): AgentFirstDayState {
  const exp = save.agent.experienceLevel || "BEGINNER";
  const spec = NEW_AGENCY_EXPERIENCE_SPECS[exp] || NEW_AGENCY_EXPERIENCE_SPECS.BEGINNER;
  const branding = save.agencyBranding;
  const hq = branding ? `${branding.headquartersCity}, ${branding.headquartersCountry}` : save.agent.nationality;
  const market = buildDiscoverablePlayerMarket(save, { onlyRealisticForAgency: true }).slice(0, 6);

  const activeClientCount = (save.clients || []).filter((c) => c.status === "ACTIVE").length;
  const dealsDone = save.agent.careerStats?.transfersCompleted || 0;
  const isSeniorOrElite = exp === "ESTABLISHED_AGENT" || exp === "ELITE_AGENT";
  const isExperienced = exp === "EXPERIENCED_AGENT";
  const clientTarget = isSeniorOrElite ? 2 : 1;
  const monthlyBurn = computeAccurateMonthlyAgencyExpenses(save);
  const daysElapsed = save.daysAdvanced || 0;
  const daysRemaining = Math.max(0, 30 - daysElapsed);

  const objectives: AgentFirstDayObjective[] = [
    {
      id: "obj_first_client",
      title:
        clientTarget === 1
          ? "Sign your first professional client within the next 30 days"
          : `Sign your first ${clientTarget} founding clients within the next 30 days`,
      description:
        clientTarget === 1
          ? `Browse real database footballers in Player Market, shortlist realistic lower-league or unrepresented targets, arrange meetings, and close your first representation contract (${daysRemaining}d remaining).`
          : `Leverage your ${spec.label} profile to sign ${clientTarget} credible founding clients and establish roster momentum (${daysRemaining}d remaining).`,
      completed: activeClientCount >= clientTarget,
      rewardText: "+2–3 Agency Reputation & unlocks active transfer pitching",
    },
    {
      id: "obj_first_contact",
      title: isExperienced || isSeniorOrElite
        ? "Open Recruitment Dialogue with Club Sporting Directors"
        : "Shortlist Prospects & Establish First Club Contact",
      description:
        "Inspect realistic market players, build your Prospect Watchlist, and respond to a Club Client Request so sporting directors recognize your agency.",
      completed:
        (save.clubProposalRequests || []).some((r) => r.status !== "OPEN") ||
        (save.prospectWatchlistIds || []).length >= 2 ||
        Object.keys(save.agent.clubRelationships || {}).length >= 3,
      rewardText: "Builds club trust and unlocks tailored recruitment briefs",
    },
    {
      id: "obj_first_deal",
      title: "Generate Your First Agency Commission",
      description: `Close a renewal, loan, free transfer, or permanent transfer to offset €${monthlyBurn.toLocaleString()}/month operating expenses and protect cash runway.`,
      completed: dealsDone >= 1 || (save.twoStageDeals || []).some((d) => d.phase === "COMPLETED"),
      rewardText: "Earns real brokerage commission & advances toward Small Agency",
    },
  ];

  return {
    dismissed: Boolean(save.firstDayGuideDismissed),
    agencyIntro: `${save.agent.agencyName} has officially opened its doors in ${hq}. Starting as a newly registered ${AGENCY_STAGE_META[computeAgencyStage(save)].label} with €${save.agent.funds.toLocaleString()} working capital and €${monthlyBurn.toLocaleString()}/mo operating expenses, every client and commission must be earned from day one.`,
    marketOverview: `With ${spec.label}-level credentials (${save.agent.reputation} REP), your realistic opening footprint covers ${spec.startingClubAccess.toLowerCase()}. Focus on ${spec.realisticTargetsSummary.toLowerCase()} while managing monthly overhead.`,
    objectives,
    featuredProspectIds: market.map((p) => p.id),
  };
}

export function hydrateAgentReworkState(save: AgentCareerSave): AgentCareerSave {
  const next = { ...save };
  const exp: AgentExperienceLevel = next.agent.experienceLevel || "BEGINNER";
  const spec = NEW_AGENCY_EXPERIENCE_SPECS[exp] || NEW_AGENCY_EXPERIENCE_SPECS.BEGINNER;

  if (!next.agencyBranding) {
    next.agencyBranding = {
      emblemShape: "SHIELD",
      emblemIcon: "CROWN",
      primaryColor: "#1d4ed8",
      accentColor: "#f59e0b",
      headquartersCountry: next.agent.nationality || "England",
      headquartersCity:
        next.agent.nationality === "Spain"
          ? "Madrid"
          : next.agent.nationality === "France"
            ? "Paris"
            : next.agent.nationality === "Germany"
              ? "Munich"
              : next.agent.nationality === "Italy"
                ? "Milan"
                : "London",
      businessStrategy: "LOCAL_TALENT_PIPELINE",
    };
  }

  if (!next.negotiationAbilities) {
    const floor = spec.baseAbilityFloor;
    next.negotiationAbilities = {
      persuasion: Math.min(92, floor + 12),
      contractLaw: Math.min(92, floor + 10),
      talentEye: Math.min(92, floor + 14),
      networkReach: Math.min(92, floor + 8),
      marketSavvy: Math.min(92, floor + 11),
    };
  }

  if (!next.startingFinanceBreakdown) {
    next.startingFinanceBreakdown = computeAgentStartingFinances(
      exp,
      next.agencyBranding.businessStrategy,
      next.worldSettings?.financialRealism || "NORMAL",
    );
  }

  next.agencyStage = computeAgencyStage(next);

  if (!next.activeAcquisitionMeetings) {
    next.activeAcquisitionMeetings = [];
  }
  if (!next.twoStageDeals) {
    next.twoStageDeals = [];
  }
  if (!next.unlockedDepartments) {
    next.unlockedDepartments = [];
  }
  if (!next.clubProposalRequests || next.clubProposalRequests.length === 0) {
    next.clubProposalRequests = generateClubClientRequests(next);
  }
  if (!next.prospectWatchlistIds) next.prospectWatchlistIds = [];
  if (!next.approachStats) {
    next.approachStats = { total: 0, accepted: 0, countered: 0, rejected: 0, ignored: 0 };
  }
  if (!next.clientObligations) next.clientObligations = [];
  if (!next.pendingAgentDecisions) next.pendingAgentDecisions = [];
  if (!next.monthlyEvaluations) next.monthlyEvaluations = [];
  if (next.pendingMonthlyEvaluationId === undefined) next.pendingMonthlyEvaluationId = null;
  if (!next.careerHistoryLog) {
    next.careerHistoryLog = [
      {
        id: makeUniqueId("ahist_hyd"),
        date: next.dateString || `1 September ${next.currentYear || 2026}`,
        category: "AGENCY_FOUNDED",
        title: `Established ${next.agent.agencyName}`,
        detail: `Operating from ${next.agencyBranding.headquartersCity}, ${next.agencyBranding.headquartersCountry}.`,
        amountEur: next.agent.funds,
      },
    ];
  }
  if (!next.firstMonthObjectiveDeadlineDay) next.firstMonthObjectiveDeadlineDay = 30;

  const builtFirstDay = buildAgentFirstDayState(next);
  next.firstDayState = {
    ...builtFirstDay,
    dismissed: Boolean(next.firstDayState?.dismissed ?? next.firstDayGuideDismissed),
  };

  return hydrateAgentPhase4State(hydrateAgentPhase3State(next));
}

// ============================================================================
// 4. REAL DATABASE MULTI-SOURCE PLAYER DISCOVERY
// ============================================================================

const RIVAL_AGENCY_NAMES = [
  "Stellar Horizon Sports",
  "Vanguard Football Group",
  "Continental Eleven",
  "Meridian Representation",
  "Apex Global Management",
  "Solis Player Advisory",
  "Northern Star Football",
  "Iberia Talent House",
];

let cachedClubLookup: Map<string, { league: string; tier: number; country: string; prestige: number }> | null = null;

function getClubLookup() {
  if (cachedClubLookup) return cachedClubLookup;
  const map = new Map<string, { league: string; tier: number; country: string; prestige: number }>();
  for (const c of CLUBS) {
    map.set(c.name.toLowerCase(), {
      league: c.league || "Domestic League",
      tier: c.tier || 2,
      country: c.country || "International",
      prestige: c.reputation || 65,
    });
  }
  cachedClubLookup = map;
  return map;
}

export interface MarketFilterOptions {
  search?: string;
  position?: string;
  region?: string;
  gender?: "ALL" | "MEN" | "WOMEN";
  source?: DiscoverySourceTag | "ALL";
  representation?: "ALL" | DiscoverableMarketPlayer["representationStatus"];
  division?: "ALL" | "1" | "2" | "3+";
  maxAge?: number;
  onlyFreeAgents?: boolean;
  onlyExpiringContracts?: boolean;
  onlyUnrepresented?: boolean;
  onlyRealisticForAgency?: boolean;
  limit?: number;
}

export function buildDiscoverablePlayerMarket(
  save: AgentCareerSave,
  filter?: MarketFilterOptions,
): DiscoverableMarketPlayer[] {
  const clubLookup = getClubLookup();
  const signedNames = new Set((save.clients || []).map((c) => c.name.trim().toLowerCase()));
  const agentRep = save.agent.reputation || 10;
  const stage = save.agencyStage || computeAgencyStage(save);
  const stageOrder = AGENCY_STAGE_META[stage].order;
  const activeClients = (save.clients || []).filter((c) => c.status === "ACTIVE");
  const contacts = save.networkContacts || [];

  const pool: DiscoverableMarketPlayer[] = [];
  const seenNames = new Set<string>();

  // 0) Canonical Global Football Database (Shared World single source across Men/Women, Lower Divs, Free Agents, Youth)
  const sharedWorld = getOrInitSharedWorld(
    save.currentYear || 2026,
    save.sharedUniverseId || DEFAULT_SHARED_UNIVERSE_ID,
  );
  const canonCandidates = queryCanonicalPlayers(sharedWorld, {
    search: filter?.search,
    gender: filter?.gender || "ALL",
    position: filter?.position && filter.position !== "ALL" ? filter.position : undefined,
    freeAgentsOnly: filter?.onlyFreeAgents,
    contractExpiringOnly: filter?.onlyExpiringContracts,
    unrepresentedOnly:
      filter?.onlyUnrepresented || filter?.representation === "UNREPRESENTED",
    maxAge: filter?.maxAge,
    limit: 15000,
  });
  for (const cp of canonCandidates) {
    const key = cp.name.trim().toLowerCase();
    if (signedNames.has(key) || seenNames.has(key)) continue;
    seenNames.add(key);
    const adapted = canonicalPlayerToDiscoverableMarket(cp, activeClients);
    if (contacts.length > 0 && cp.id.charCodeAt(cp.id.length - 1) % 13 === 0) {
      adapted.discoverySources = Array.from(new Set([...adapted.discoverySources, "CONTACT_RECOMMENDATION"]));
    }
    pool.push(adapted);
  }

  // 1) Existing scoutedProspects
  for (const p of save.scoutedProspects || []) {
    const key = p.name.trim().toLowerCase();
    if (signedNames.has(key) || seenNames.has(key)) continue;
    seenNames.add(key);

    const clubName = p.club?.name || "Regional FC";
    const h = deterministicHash(p.name + clubName);
    const clubMeta = clubLookup.get(clubName.toLowerCase());
    const league = clubMeta?.league || p.club?.league || "Regional League";
    const divisionLevel = clubMeta?.tier ?? p.club?.tier ?? (p.actualOvr <= 66 ? 3 : p.actualOvr <= 73 ? 2 : 1);
    const contractYearsLeft = p.contract?.yearsLeft ?? ((h % 3) + 1);
    const isUnrep = !p.currentAgentName && (p.actualOvr <= 72 ? h % 10 < 7 : h % 10 < 4);
    const repStatus: DiscoverableMarketPlayer["representationStatus"] = isUnrep
      ? "UNREPRESENTED"
      : p.actualOvr >= 80
        ? "MAJOR_AGENCY"
        : h % 3 === 0
          ? "EXPIRING_AGENCY"
          : "SMALL_AGENCY";

    const sources: DiscoverySourceTag[] = [];
    if (divisionLevel >= 2) sources.push("LOWER_LEAGUE");
    if (p.age <= 20) sources.push("YOUTH_TEAM");
    if (p.age <= 22 && divisionLevel >= 2) sources.push("RESERVE_B_TEAM");
    if (contractYearsLeft <= 1) sources.push("EXPIRING_CONTRACT");
    if (repStatus === "UNREPRESENTED") sources.push("UNREPRESENTED");
    if (h % 5 === 0) sources.push("UNHAPPY_AT_CLUB");
    if (h % 6 === 1) sources.push("TRANSFER_SEEKING");
    if (h % 4 === 2) sources.push("LIMITED_MINUTES");
    if (contacts.length > 0 && h % 9 === 0) sources.push("CONTACT_RECOMMENDATION");
    if (activeClients.length > 0 && h % 11 === 0) sources.push("CLIENT_REFERRAL");

    const clubSituation: DiscoverableMarketPlayer["clubSituation"] =
      sources.includes("TRANSFER_SEEKING")
        ? "TRANSFER_LISTED"
        : sources.includes("UNHAPPY_AT_CLUB") || sources.includes("LIMITED_MINUTES")
          ? "BENCHED_FRUSTRATED"
          : p.age <= 20
            ? "YOUTH_BREAKTHROUGH"
            : h % 2 === 0
              ? "KEY_STARTER"
              : "ROTATION";

    const maxComfortableOvr = 66 + stageOrder * 5 + Math.floor(agentRep * 0.16);
    const interestSummary =
      p.actualOvr > maxComfortableOvr + 4
        ? "Unlikely to switch to a smaller agency right now"
        : repStatus === "UNREPRESENTED"
          ? "Unrepresented — open to listening to agency pitches"
          : repStatus === "EXPIRING_AGENCY"
            ? "Current agency contract expiring — open to meetings"
            : sources.includes("UNHAPPY_AT_CLUB")
              ? "Frustrated with club situation — looking for proactive agent"
              : "Requires a tailored pitch and competitive commission";

    const potVal = p.actualPotential || p.estimatedPotentialMax || p.actualOvr + 6;
    pool.push({
      id: p.id,
      name: p.name,
      age: p.age,
      nationality: p.nationality,
      position: p.position,
      clubName,
      league,
      divisionLevel,
      region: inferPlayerRegion(league),
      ovr: p.actualOvr,
      pot: potVal,
      marketValueM: Math.max(0.15, Number((p.marketValue || 0.8).toFixed(2))),
      weeklyWageK: Math.max(0.8, Math.round(p.salary || (p.actualOvr - 54) * (p.actualOvr >= 76 ? 2.2 : 0.7))),
      contractYearsLeft,
      representationStatus: repStatus,
      currentAgencyName:
        repStatus === "UNREPRESENTED" ? undefined : p.currentAgentName || RIVAL_AGENCY_NAMES[h % RIVAL_AGENCY_NAMES.length],
      clubSituation,
      discoverySources: sources.length > 0 ? sources : ["LOWER_LEAGUE"],
      recommendedBy: sources.includes("CLIENT_REFERRAL")
        ? activeClients[h % activeClients.length]?.name
        : sources.includes("CONTACT_RECOMMENDATION")
          ? contacts[h % contacts.length]?.name
          : undefined,
      ambitionLevel: Math.min(98, Math.max(35, potVal - 5 + (h % 14))),
      loyaltyToCurrentAgent: repStatus === "UNREPRESENTED" ? 0 : repStatus === "EXPIRING_AGENCY" ? 28 : 55 + (h % 35),
      realisticInterestSummary: interestSummary,
    });
  }

  // 2) Broad real players from SEPTEMBER_2026_ROSTER across all divisions & lower leagues
  const currentYear = save.currentYear || 2026;
  const maxDbScan = 650;
  let scanned = 0;
  for (let i = 0; i < SEPTEMBER_2026_ROSTER.length && scanned < maxDbScan; i++) {
    const raw = SEPTEMBER_2026_ROSTER[i];
    const key = raw.name.trim().toLowerCase();
    if (signedNames.has(key) || seenNames.has(key)) continue;
    seenNames.add(key);
    scanned++;

    const h = deterministicHash(raw.name + raw.club);
    const clubMeta = clubLookup.get(raw.club.toLowerCase());
    const age = Math.max(16, Math.min(39, raw.ageSep2026 + (currentYear - 2026)));
    const league = raw.league || clubMeta?.league || "Domestic Division";
    const tierCat = inferPlayerLeagueTier(league, raw.club, age);
    const divisionLevel =
      clubMeta?.tier ??
      (tierCat === "LOWER_DIV" ? 3 : tierCat === "TIER_2" ? 2 : tierCat === "ACADEMY" ? 4 : 1);
    const contractYearsLeft = Math.max(0, raw.contractYearsLeft ?? ((h % 4) + 1));

    const isUnrep = raw.ovr <= 68 ? h % 10 < 7 : raw.ovr <= 74 ? h % 10 < 4 : raw.ovr <= 79 ? h % 10 < 2 : false;
    const repStatus: DiscoverableMarketPlayer["representationStatus"] = isUnrep
      ? "UNREPRESENTED"
      : raw.ovr >= 81
        ? "MAJOR_AGENCY"
        : h % 3 === 0
          ? "EXPIRING_AGENCY"
          : "SMALL_AGENCY";

    const sources: DiscoverySourceTag[] = [];
    if (divisionLevel >= 2) sources.push("LOWER_LEAGUE");
    if (age <= 20) sources.push("YOUTH_TEAM");
    if (age <= 22 && divisionLevel >= 2) sources.push("RESERVE_B_TEAM");
    if (contractYearsLeft <= 1) sources.push("EXPIRING_CONTRACT");
    if (repStatus === "UNREPRESENTED") sources.push("UNREPRESENTED");
    if (h % 7 === 0) sources.push("UNHAPPY_AT_CLUB");
    if (h % 8 === 1) sources.push("TRANSFER_SEEKING");
    if (h % 6 === 2) sources.push("LIMITED_MINUTES");
    if (contacts.length > 0 && h % 13 === 0) sources.push("CONTACT_RECOMMENDATION");
    if (activeClients.length > 0 && h % 17 === 0) sources.push("CLIENT_REFERRAL");

    const clubSituation: DiscoverableMarketPlayer["clubSituation"] =
      sources.includes("TRANSFER_SEEKING")
        ? "TRANSFER_LISTED"
        : sources.includes("UNHAPPY_AT_CLUB") || sources.includes("LIMITED_MINUTES")
          ? "BENCHED_FRUSTRATED"
          : age <= 20
            ? "YOUTH_BREAKTHROUGH"
            : h % 2 === 0
              ? "KEY_STARTER"
              : "ROTATION";

    const estVal = raw.marketValue > 0
      ? raw.marketValue
      : raw.ovr >= 85
        ? 55 + (raw.ovr - 85) * 14
        : raw.ovr >= 78
          ? 14 + (raw.ovr - 78) * 5.5
          : raw.ovr >= 70
            ? 2.2 + (raw.ovr - 70) * 1.4
            : Math.max(0.15, 0.25 + (raw.ovr - 58) * 0.16);

    const maxComfortableOvr = 66 + stageOrder * 5 + Math.floor(agentRep * 0.16);
    const interestSummary =
      raw.ovr > maxComfortableOvr + 4
        ? `Requires higher agency standing (${raw.ovr >= 83 ? "Recognized/Major International" : "Established Domestic"})`
        : repStatus === "UNREPRESENTED"
          ? "Unrepresented — receptive to a credible agency pitch"
          : repStatus === "EXPIRING_AGENCY"
            ? "Representation mandate expiring soon — open to meetings"
            : sources.includes("UNHAPPY_AT_CLUB")
              ? "Seeking better career guidance & transfer movement"
              : "Currently represented — must beat rival agency terms";

    pool.push({
      id: `dbp_${raw.name.toLowerCase().replace(/[^a-z0-9]/g, "_")}_${h % 9999}`,
      name: raw.name,
      age,
      nationality: raw.nationality,
      position: raw.position,
      clubName: raw.club,
      league,
      divisionLevel,
      region: inferPlayerRegion(league),
      ovr: raw.ovr,
      pot: raw.potential,
      marketValueM: Number(estVal.toFixed(2)),
      weeklyWageK: Math.max(0.7, raw.weeklyWage || Math.round(estVal * 1.9 + (raw.ovr >= 76 ? 12 : 1.5))),
      contractYearsLeft,
      representationStatus: repStatus,
      currentAgencyName: repStatus === "UNREPRESENTED" ? undefined : RIVAL_AGENCY_NAMES[h % RIVAL_AGENCY_NAMES.length],
      clubSituation,
      discoverySources: sources.length > 0 ? sources : ["LOWER_LEAGUE"],
      recommendedBy: sources.includes("CLIENT_REFERRAL")
        ? activeClients[h % activeClients.length]?.name
        : sources.includes("CONTACT_RECOMMENDATION")
          ? contacts[h % contacts.length]?.name
          : undefined,
      ambitionLevel: Math.min(98, Math.max(38, raw.potential - 4 + (h % 12))),
      loyaltyToCurrentAgent: repStatus === "UNREPRESENTED" ? 0 : repStatus === "EXPIRING_AGENCY" ? 25 : 58 + (h % 34),
      realisticInterestSummary: interestSummary,
    });
  }

  const q = (filter?.search || "").trim().toLowerCase();
  const maxComfortableOvr = 64 + stageOrder * 4 + Math.floor(agentRep * 0.16);
  const maxComfortablePot = 74 + stageOrder * 4 + Math.floor(agentRep * 0.14);

  const results = pool.filter((p) => {
    if (filter?.position && filter.position !== "ALL" && p.position !== filter.position) return false;
    if (filter?.region && filter.region !== "ALL" && p.region !== filter.region) return false;
    if (filter?.source && filter.source !== "ALL" && !p.discoverySources.includes(filter.source)) return false;
    if (filter?.representation && filter.representation !== "ALL" && p.representationStatus !== filter.representation) return false;
    if (filter?.division && filter.division !== "ALL") {
      if (filter.division === "3+" && p.divisionLevel < 3) return false;
      if (filter.division === "1" && p.divisionLevel !== 1) return false;
      if (filter.division === "2" && p.divisionLevel !== 2) return false;
    }
    if (filter?.maxAge && p.age > filter.maxAge) return false;
    if (filter?.onlyFreeAgents && p.clubName !== "Free Agent") return false;
    if (filter?.onlyExpiringContracts && (p.clubName === "Free Agent" || p.contractYearsLeft > 1)) return false;
    const regionReach = getRegionPenetrationForPlayer(save, p.region);
    if (filter?.onlyRealisticForAgency) {
      if (p.ovr > maxComfortableOvr + 2 || p.pot > maxComfortablePot + 3) return false;
      if (regionReach < 28 && p.ovr >= 74 && !p.recommendedBy) return false;
    }
    if (q) {
      const hit =
        p.name.toLowerCase().includes(q) ||
        p.clubName.toLowerCase().includes(q) ||
        p.league.toLowerCase().includes(q) ||
        p.nationality.toLowerCase().includes(q) ||
        p.position.toLowerCase().includes(q);
      if (!hit) return false;
    }
    return true;
  });

  results.sort((a, b) => {
    const aUnrep = a.representationStatus === "UNREPRESENTED" ? 2 : a.representationStatus === "EXPIRING_AGENCY" ? 1 : 0;
    const bUnrep = b.representationStatus === "UNREPRESENTED" ? 2 : b.representationStatus === "EXPIRING_AGENCY" ? 1 : 0;
    const aFit = a.ovr <= maxComfortableOvr + 2 && a.pot <= maxComfortablePot + 3 ? 1 : 0;
    const bFit = b.ovr <= maxComfortableOvr + 2 && b.pot <= maxComfortablePot + 3 ? 1 : 0;
    if (bFit !== aFit) return bFit - aFit;
    if (bUnrep !== aUnrep) return bUnrep - aUnrep;
    return b.pot - a.pot;
  });

  return results.slice(0, filter?.limit ?? 120);
}

// ============================================================================
// 5. 10-STEP CLIENT ACQUISITION MEETING ENGINE
// ============================================================================

export function startClientAcquisitionMeeting(
  save: AgentCareerSave,
  player: DiscoverableMarketPlayer,
): { updatedSave: AgentCareerSave; meeting: ClientAcquisitionMeeting } {
  const ambitions: string[] = [];
  if (player.age <= 21) ambitions.push("Break into regular senior football and protect long-term development");
  if (player.clubSituation === "BENCHED_FRUSTRATED" || player.clubSituation === "TRANSFER_LISTED") {
    ambitions.push("Secure an immediate move where weekly starting minutes are guaranteed");
  }
  if (player.contractYearsLeft <= 1) ambitions.push("Maximize leverage ahead of contract expiration");
  if (player.divisionLevel >= 2 && player.pot >= player.ovr + 6) {
    ambitions.push("Step up to a higher division within the next two windows");
  }
  if (ambitions.length === 0) {
    ambitions.push("Build steady career progression and negotiate stronger contract terms");
  }

  const requirements: string[] = [
    player.ovr >= 78
      ? "Expects proven top-division club network and legal contract protection"
      : "Wants hands-on personal attention and proactive club outreach",
    player.ovr >= 74
      ? "Commission must stay competitive (≤ 7–8%)"
      : "Fair commission structure (6–9%) with transparent communication",
    player.contractYearsLeft <= 1
      ? "Needs immediate renewal or transfer market planning"
      : "Expects regular check-ins and honest playing-time advocacy",
  ];

  const competingAgencies: string[] = [];
  if (player.currentAgencyName) competingAgencies.push(player.currentAgencyName);
  if (player.pot >= 78) {
    const rival = RIVAL_AGENCY_NAMES[(deterministicHash(player.name) + 3) % RIVAL_AGENCY_NAMES.length];
    if (!competingAgencies.includes(rival)) competingAgencies.push(rival);
  }

  const meeting: ClientAcquisitionMeeting = {
    id: `acq_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    player,
    startedDate: save.dateString || `${save.currentDay || 1} September ${save.currentYear}`,
    stage: "PROFILE_STUDY",
    playerAmbitions: ambitions,
    playerRequirements: requirements,
    proposedCommission: player.ovr >= 78 ? 6 : 8,
    proposedYears: 2,
    proposedExclusive: true,
    proposedServices: ["Contract Negotiation", "Transfer Representation"],
    signingIncentive: 0,
    competingAgencies,
    notesLog: [
      `Opened dossier on ${player.name} (${player.position}, ${player.age}y, ${player.clubName}).`,
      `Representation status: ${player.representationStatus.replace(/_/g, " ")}${player.currentAgencyName ? ` (${player.currentAgencyName})` : ""}.`,
    ],
  };

  const existing = (save.activeAcquisitionMeetings || []).filter((m) => m.player.id !== player.id);
  const updatedSave: AgentCareerSave = {
    ...save,
    activeAcquisitionMeetings: [meeting, ...existing],
  };

  return { updatedSave, meeting };
}

export function advanceClientAcquisitionStep(
  save: AgentCareerSave,
  meetingId: string,
  action: {
    type: "CONTACT" | "ARRANGE_MEETING" | "DISCUSS_AMBITIONS" | "PITCH_AGENCY";
    pitchAngle?: ClientAcquisitionMeeting["pitchAngle"];
  },
): { updatedSave: AgentCareerSave; meeting: ClientAcquisitionMeeting | null; message: string } {
  const meetings = [...(save.activeAcquisitionMeetings || [])];
  const idx = meetings.findIndex((m) => m.id === meetingId);
  if (idx < 0) return { updatedSave: save, meeting: null, message: "Acquisition session not found." };

  const m = { ...meetings[idx], notesLog: [...meetings[idx].notesLog] };
  const stage = save.agencyStage || computeAgencyStage(save);
  const stageOrder = AGENCY_STAGE_META[stage].order;
  const rep = save.agent.reputation || 10;
  const networkReach = save.negotiationAbilities?.networkReach ?? 45;

  if (action.type === "CONTACT") {
    const eliteGap = m.player.ovr - (66 + stageOrder * 5 + Math.floor(rep * 0.16));
    const baseStats = save.approachStats || { total: 0, accepted: 0, countered: 0, rejected: 0, ignored: 0 };
    if (eliteGap >= 10 && m.player.representationStatus === "MAJOR_AGENCY") {
      m.stage = "REJECTED";
      m.outcomeMessage = `${m.player.name}'s camp politely declined an introductory meeting. ${m.player.currentAgencyName || "Their current agency"} holds an exclusive top-tier mandate, and your agency needs greater international standing first.`;
      m.notesLog.push("Outreach declined: Player requires an Established/International agency track record.");
      meetings[idx] = m;
      return {
        updatedSave: {
          ...save,
          activeAcquisitionMeetings: meetings,
          approachStats: { ...baseStats, total: baseStats.total + 1, rejected: baseStats.rejected + 1 },
        },
        meeting: m,
        message: m.outcomeMessage,
      };
    }
    // Realistic ignored outreach when cold-contacting high-loyalty represented players well above agency level
    const ignoreHash = deterministicHash(`${m.player.id}_${save.id}_ignore`) % 100;
    const isColdRepresented =
      !m.player.recommendedBy &&
      (m.player.representationStatus === "MAJOR_AGENCY" || m.player.representationStatus === "SMALL_AGENCY") &&
      m.player.loyaltyToCurrentAgent >= 78 &&
      eliteGap >= 5;
    if (isColdRepresented && ignoreHash < 55) {
      m.stage = "IGNORED";
      m.outcomeMessage = `No response from ${m.player.name}'s camp. They remain settled with ${m.player.currentAgencyName || "their current agent"} and ignored a cold approach from a ${AGENCY_STAGE_META[stage].label}.`;
      m.notesLog.push("Outreach ignored: Player is loyal to current agency; focus on unrepresented, expiring, or lower-tier targets first.");
      meetings[idx] = m;
      return {
        updatedSave: {
          ...save,
          activeAcquisitionMeetings: meetings,
          approachStats: { ...baseStats, total: baseStats.total + 1, ignored: baseStats.ignored + 1 },
        },
        meeting: m,
        message: m.outcomeMessage,
      };
    }
    m.stage = "CONTACT_SENT";
    m.notesLog.push(
      m.player.recommendedBy
        ? `Contacted ${m.player.name} via warm introduction from ${m.player.recommendedBy}.`
        : `Sent formal representation introduction to ${m.player.name}'s camp.`,
    );
  } else if (action.type === "ARRANGE_MEETING") {
    m.stage = "MEETING_ARRANGED";
    m.notesLog.push(`Meeting arranged near ${m.player.clubName} training ground (Network reach ${networkReach}).`);
  } else if (action.type === "DISCUSS_AMBITIONS") {
    m.stage = "AMBITIONS_DISCUSSED";
    m.notesLog.push(`Discussed career priorities: ${m.playerAmbitions[0]}`);
  } else if (action.type === "PITCH_AGENCY") {
    m.pitchAngle = action.pitchAngle || "CAREER_PATHWAY";
    m.stage = "AGENCY_PITCHED";
    const pitchLabel =
      m.pitchAngle === "CAREER_PATHWAY"
        ? "Structured Career Pathway & Playing Time"
        : m.pitchAngle === "FINANCIAL_MAXIMIZATION"
          ? "Contract Value & Wage Optimization"
          : m.pitchAngle === "TRANSFER_PIPELINE"
            ? "Proactive Club Transfer Pipeline"
            : "High-Touch Boutique Personal Support";
    m.notesLog.push(`Presented ${save.agent.agencyName} with focus on: ${pitchLabel}.`);
  }

  meetings[idx] = m;
  return {
    updatedSave: { ...save, activeAcquisitionMeetings: meetings },
    meeting: m,
    message: m.notesLog[m.notesLog.length - 1],
  };
}

function buildClientAttributes(ovr: number, pos: string): PlayerAttributes {
  const c = (v: number) => Math.max(30, Math.min(99, Math.round(v)));
  const isAtk = ["ST", "CF", "LW", "RW"].includes(pos);
  const isMid = ["CM", "CAM", "CDM", "LM", "RM"].includes(pos);
  const isDef = ["CB", "LB", "RB", "LWB", "RWB"].includes(pos);
  const isGk = pos === "GK";
  return {
    leadership: c(ovr - 4),
    clutchFactor: c(ovr - 2),
    consistency: c(ovr),
    bigMatchPerformance: c(ovr - 2),
    bigMatches: c(ovr - 2),
    longevity: 72,
    injuryRisk: 28,
    finishing: c(ovr + (isAtk ? 5 : isDef || isGk ? -22 : -4)),
    longShots: c(ovr + (isAtk || isMid ? 2 : -14)),
    volleys: c(ovr + (isAtk ? 3 : -15)),
    shotPower: c(ovr + (isAtk ? 4 : -6)),
    passing: c(ovr + (isMid ? 5 : -2)),
    longPassing: c(ovr + (isMid ? 4 : -5)),
    curve: c(ovr - 3),
    vision: c(ovr + (isMid ? 5 : -3)),
    crossing: c(ovr + (pos === "LW" || pos === "RW" || pos === "LB" || pos === "RB" ? 5 : -6)),
    freeKicks: c(ovr - 6),
    dribbling: c(ovr + (isAtk || pos === "CAM" ? 4 : -6)),
    ballControl: c(ovr + (isAtk || isMid ? 3 : -4)),
    agility: c(ovr + (isAtk ? 3 : -2)),
    balance: c(ovr),
    reactions: c(ovr + 1),
    composure: c(ovr),
    pace: c(ovr + (isAtk ? 4 : -2)),
    acceleration: c(ovr + (isAtk ? 4 : -2)),
    strength: c(ovr + (pos === "CB" || pos === "ST" ? 5 : -2)),
    stamina: c(ovr + 2),
    jumping: c(ovr + (pos === "CB" || pos === "ST" || isGk ? 4 : -4)),
    aggression: c(ovr + (isDef ? 5 : -3)),
    heading: c(ovr + (pos === "CB" || pos === "ST" ? 5 : -8)),
    positioning: c(ovr + (isAtk ? 4 : -5)),
    penalties: c(ovr - 4),
    defensiveAwareness: c(ovr + (isDef ? 6 : -20)),
    tackling: c(ovr + (isDef ? 6 : -20)),
    slidingTackle: c(ovr + (isDef ? 4 : -22)),
    interceptions: c(ovr + (isDef || pos === "CDM" ? 5 : -18)),
    ...(isGk
      ? {
          gkDiving: c(ovr + 2),
          gkHandling: c(ovr + 1),
          gkKicking: c(ovr - 2),
          gkPositioning: c(ovr + 2),
          gkReflexes: c(ovr + 3),
        }
      : {}),
  };
}

function buildNewClientFromMarketPlayer(
  save: AgentCareerSave,
  player: DiscoverableMarketPlayer,
  commissionPercent: number,
  years: number,
  exclusive: boolean,
  services: string[],
): AgentClient {
  const currentYear = save.currentYear || 2026;
  const signedDate = save.dateString || `${save.currentDay || 1} September ${currentYear}`;
  const clubData = CLUBS.find((c) => c.name.toLowerCase() === player.clubName.toLowerCase());
  const clubObj: Club = clubData || {
    id: `club_${player.clubName.toLowerCase().replace(/[^a-z0-9]/g, "_")}`,
    name: player.clubName,
    country: player.region || "International",
    league: player.league,
    reputation: Math.max(30, Math.min(95, player.ovr)),
    tier: Math.min(4, Math.max(1, player.divisionLevel)),
  };

  const clientId = `client_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const h = deterministicHash(player.name);

  return {
    id: clientId,
    databasePlayerId: player.id,
    name: player.name,
    nationality: player.nationality,
    birthYear: currentYear - player.age,
    age: player.age,
    height: 174 + (h % 18),
    weight: 68 + (h % 16),
    position: player.position,
    preferredFoot: h % 4 === 0 ? "Left" : "Right",
    club: clubObj,
    contract: {
      wage: Math.max(1, Math.round(player.weeklyWageK)),
      yearsLeft: Math.max(1, player.contractYearsLeft),
      totalYears: Math.max(2, player.contractYearsLeft + 1),
      releaseClause: player.marketValueM >= 5 ? Math.round(player.marketValueM * 2.2) : null,
      signingBonus: 0,
      goalBonus: 0,
      assistBonus: 0,
      cleanSheetBonus: 0,
      trophyBonus: 0,
      loyaltyBonus: 0,
      squadRole:
        player.clubSituation === "KEY_STARTER"
          ? "Key Player"
          : player.clubSituation === "YOUTH_BREAKTHROUGH"
            ? "Prospect"
            : "Rotation",
    },
    salary: Math.max(1, Math.round(player.weeklyWageK)),
    marketValue: player.marketValueM,
    attributes: buildClientAttributes(player.ovr, player.position),
    ovr: player.ovr,
    potential: player.pot,
    peakAge: player.position === "GK" ? 31 : 27,
    retireAge: player.position === "GK" ? 38 : 35,
    personality: player.ambitionLevel >= 76 ? "Ambitious" : "Professional",
    personalityTraits: {
      ambition: player.ambitionLevel,
      loyalty: 62,
      moneyMotivation: 45 + (h % 40),
      patience: 55 + (h % 30),
      riskTaking: 50 + (h % 30),
      professionalism: 66 + (h % 24),
      ego: 40 + (h % 35),
      familyImportance: 60,
      pressureHandling: 62,
      mediaPersonality: "Professional",
    },
    emotionalState: player.clubSituation === "BENCHED_FRUSTRATED" ? "Frustrated" : "Satisfied",
    trustStage: "New Relationship",
    playingStyle: `${player.position} Specialist`,
    careerGoals: [
      player.clubSituation === "BENCHED_FRUSTRATED"
        ? "Secure a move for regular first-team minutes"
        : player.contractYearsLeft <= 1
          ? "Negotiate a strong new contract before expiration"
          : "Climb to a higher competitive division",
    ],
    trustWithAgent: 68,
    trustHistory: [
      {
        id: makeUniqueId("th"),
        date: signedDate,
        change: +8,
        reason: `Signed ${years}-year representation agreement with ${save.agent.agencyName}`,
        newTrust: 68,
      },
    ],
    happiness: player.clubSituation === "BENCHED_FRUSTRATED" ? 44 : 72,
    relationshipStatus: "Content",
    promises: [],
    loyaltyStory: [
      {
        year: currentYear,
        age: player.age,
        title: "Signed Representation",
        storyText: `Chose ${save.agent.agencyName} to guide career decisions from ${player.clubName}.`,
      },
    ],
    relationshipDurationYears: 0,
    form: "neutral",
    seasons: [],
    transferHistory: [],
    injuryHistory: [],
    trophyCabinet: [],
    awardsWon: [],
    endorsements: [],
    developmentPlan: player.age <= 21 ? "FIRST_TEAM_PRIORITY" : "BALANCED",
    isRealPlayer: true,
    discoveredYear: currentYear,
    signedWithAgentYear: currentYear,
    agentCommissionCut: commissionPercent,
    status: "ACTIVE",
    representationAgreement: createRepresentationAgreement({
      playerId: clientId,
      databasePlayerId: player.id,
      playerName: player.name,
      agencyName: save.agent.agencyName,
      signedDate,
      signedYear: currentYear,
      durationYears: years,
      exclusive,
      commissionPercent,
      servicesOffered: services,
    }),
    clientStory: `${player.clubSituation.replace(/_/g, " ")} at ${player.clubName}`,
    currentProblem:
      player.clubSituation === "BENCHED_FRUSTRATED"
        ? "Struggling for regular first-team starts and seeking better pathway."
        : player.contractYearsLeft <= 1
          ? "Contract entering final 12 months — renewal or transfer leverage window."
          : "Looking to establish consistent form and climb the pyramid.",
    currentGoal:
      player.clubSituation === "BENCHED_FRUSTRATED"
        ? "Find a club offering weekly starts"
        : "Negotiate a step-up move or improved terms",
    lastContactDay: save.daysAdvanced || 0,
  };
}

export function submitClientAcquisitionTerms(
  save: AgentCareerSave,
  meetingId: string,
  terms: {
    commissionPercent: number;
    durationYears: number;
    exclusive: boolean;
    services: string[];
    signingIncentive: number;
  },
): { updatedSave: AgentCareerSave; meeting: ClientAcquisitionMeeting | null; accepted: boolean; message: string } {
  const meetings = [...(save.activeAcquisitionMeetings || [])];
  const idx = meetings.findIndex((m) => m.id === meetingId);
  if (idx < 0) return { updatedSave: save, meeting: null, accepted: false, message: "Meeting not found." };

  if (terms.signingIncentive > save.agent.funds) {
    return {
      updatedSave: save,
      meeting: meetings[idx],
      accepted: false,
      message: `Insufficient agency capital (€${save.agent.funds.toLocaleString()} available).`,
    };
  }

  const m = {
    ...meetings[idx],
    proposedCommission: terms.commissionPercent,
    proposedYears: terms.durationYears,
    proposedExclusive: terms.exclusive,
    proposedServices: terms.services,
    signingIncentive: terms.signingIncentive,
    notesLog: [...meetings[idx].notesLog],
  };

  const stage = save.agencyStage || computeAgencyStage(save);
  const stageOrder = AGENCY_STAGE_META[stage].order;
  const rep = save.agent.reputation || 10;
  const persuasion = save.negotiationAbilities?.persuasion ?? 45;
  const contractLaw = save.negotiationAbilities?.contractLaw ?? 45;
  const factors: { label: string; impact: number; detail: string }[] = [];

  const expectedStage = m.player.ovr >= 84 ? 4 : m.player.ovr >= 78 ? 3 : m.player.ovr >= 71 ? 2 : 1;
  const stageDelta = (stageOrder - expectedStage) * 15;
  factors.push({
    label: "Agency Size & Stage",
    impact: stageDelta,
    detail: `${AGENCY_STAGE_META[stage].label} vs ${m.player.ovr} OVR player expectations`,
  });

  const repDelta = Math.round((rep - Math.max(10, (m.player.ovr - 55) * 2.2)) * 0.45);
  factors.push({
    label: "Agent Reputation",
    impact: repDelta,
    detail: `Your ${rep} REP evaluated against player profile`,
  });

  const negDelta = Math.round(((persuasion + contractLaw) / 2 - 48) * 0.3);
  factors.push({
    label: "Negotiation Presentation",
    impact: negDelta,
    detail: `Persuasion (${persuasion}) & Contract Law (${contractLaw})`,
  });

  const repStatusImpact =
    m.player.representationStatus === "UNREPRESENTED"
      ? 22
      : m.player.representationStatus === "EXPIRING_AGENCY"
        ? 10
        : m.player.representationStatus === "SMALL_AGENCY"
          ? -10
          : -28;
  factors.push({
    label: "Current Representation",
    impact: repStatusImpact,
    detail:
      m.player.representationStatus === "UNREPRESENTED"
        ? "Player has no active agent"
        : `Competing with ${m.player.currentAgencyName || "current representation"}`,
  });

  const fairCommission = m.player.ovr >= 80 ? 5 : m.player.ovr >= 73 ? 7 : 9;
  const commImpact = (fairCommission - terms.commissionPercent) * 5;
  factors.push({
    label: "Proposed Commission",
    impact: commImpact,
    detail: `${terms.commissionPercent}% requested (market norm ~${fairCommission}%)`,
  });

  let pitchImpact = 4;
  if (
    (m.pitchAngle === "TRANSFER_PIPELINE" &&
      (m.player.clubSituation === "BENCHED_FRUSTRATED" || m.player.clubSituation === "TRANSFER_LISTED")) ||
    (m.pitchAngle === "CAREER_PATHWAY" && m.player.age <= 22) ||
    (m.pitchAngle === "FINANCIAL_MAXIMIZATION" && m.player.contractYearsLeft <= 1) ||
    (m.pitchAngle === "PERSONAL_ATTENTION" && m.player.divisionLevel >= 2)
  ) {
    pitchImpact = 12;
  }
  factors.push({
    label: "Pitch & Ambition Alignment",
    impact: pitchImpact,
    detail: pitchImpact >= 10 ? "Pitch directly addressed player's top priority" : "General agency presentation",
  });

  const servicesImpact = Math.min(10, terms.services.length * 2) + (terms.exclusive ? -3 : 5);
  factors.push({
    label: "Contract Package & Services",
    impact: servicesImpact,
    detail: `${terms.services.length} services · ${terms.exclusive ? "Exclusive" : "Non-exclusive"} (${terms.durationYears}y)`,
  });

  if (m.player.recommendedBy) {
    factors.push({
      label: "Warm Referral",
      impact: 10,
      detail: `Recommended via ${m.player.recommendedBy}`,
    });
  }

  if (terms.signingIncentive > 0) {
    const incBoost = Math.min(14, Math.round(terms.signingIncentive / Math.max(1500, m.player.marketValueM * 4000)));
    factors.push({
      label: "Signing Support Package",
      impact: incBoost,
      detail: `€${terms.signingIncentive.toLocaleString()} relocation/onboarding support`,
    });
  }

  const totalScore = 50 + factors.reduce((sum, f) => sum + f.impact, 0);
  m.decisionScore = Math.max(0, Math.min(100, totalScore));
  m.decisionFactors = factors;

  const eliteCheck = evaluateEliteAcquisitionExpectations(save, m.player);
  const commissionTooHighForStar =
    eliteCheck.tierLabel === "WORLD_CLASS" && terms.commissionPercent > eliteCheck.maxAcceptableCommissionPct + 1;
  const blockedByEliteWall =
    !eliteCheck.allowed ||
    commissionTooHighForStar ||
    (m.player.ovr >= 80 && stageOrder < 3) ||
    (m.player.ovr >= 84 && stageOrder < 4);

  if (!blockedByEliteWall && m.decisionScore >= 62) {
    m.stage = "ACCEPTED";
    m.outcomeMessage = `${m.player.name} accepted your representation terms (${terms.commissionPercent}% commission, ${terms.durationYears}y)! Welcome to ${save.agent.agencyName}.`;
    m.notesLog.push("AGREEMENT SIGNED: Player added to agency portfolio.");

    const newClient = buildNewClientFromMarketPlayer(
      save,
      m.player,
      terms.commissionPercent,
      terms.durationYears,
      terms.exclusive,
      terms.services,
    );

    const updatedClients = [...(save.clients || []), newClient];
    const updatedFunds = Math.max(0, save.agent.funds - terms.signingIncentive);
    const updatedLedger = [
      ...(save.financialLedger || []),
      ...(terms.signingIncentive > 0
        ? [
            {
              id: makeUniqueId("led_acq"),
              date: save.dateString || `${save.currentDay || 1} Sep ${save.currentYear}`,
              category: "SIGNING_BONUS" as const,
              label: `Client onboarding support for ${m.player.name}`,
              amount: -terms.signingIncentive,
            },
          ]
        : []),
    ];

    meetings[idx] = m;
    const baseStats = save.approachStats || { total: 0, accepted: 0, countered: 0, rejected: 0, ignored: 0 };
    const signedDate = save.dateString || `${save.currentDay || 1} Sep ${save.currentYear}`;
    const initialObligation = createInitialClientObligation(newClient, m.player, signedDate);
    const tailoredRequest = generateTailoredClubRequestForClient(save, newClient);
    const nextRequests = tailoredRequest
      ? [tailoredRequest, ...(save.clubProposalRequests || []).filter((r) => r.id !== tailoredRequest.id)].slice(0, 8)
      : save.clubProposalRequests || [];

    const nextSave: AgentCareerSave = {
      ...save,
      clients: updatedClients,
      clubProposalRequests: nextRequests,
      clientObligations: [initialObligation, ...(save.clientObligations || [])],
      approachStats: {
        ...baseStats,
        total: baseStats.total + 1,
        accepted: baseStats.accepted + 1,
      },
      agent: {
        ...save.agent,
        funds: updatedFunds,
        reputation: Math.min(99, save.agent.reputation + (m.player.ovr >= 76 ? 3 : 2)),
        careerStats: {
          ...save.agent.careerStats,
          playersDiscovered: (save.agent.careerStats?.playersDiscovered || 0) + 1,
        },
      },
      financialLedger: updatedLedger,
      activeAcquisitionMeetings: meetings,
      inboxMessages: [
        {
          id: makeUniqueId("msg_signed"),
          date: signedDate,
          sender: newClient.name,
          category: "CLIENT" as const,
          subject: `Representation Signed: ${newClient.name} (${newClient.club.name})`,
          body: `I'm officially on board with ${save.agent.agencyName} (${terms.commissionPercent}% commission, ${terms.durationYears}y).\n\nImmediate priority: ${initialObligation.description}${tailoredRequest ? `\n\nMarket note: ${tailoredRequest.clubName} (${tailoredRequest.league}) has already circulated a brief for a ${tailoredRequest.positionNeeded}.` : ""}`,
          priority: "IMPORTANT" as const,
          isRead: false,
        },
        ...(save.inboxMessages || []),
      ],
    };
    nextSave.agencyStage = computeAgencyStage(nextSave);
    nextSave.firstDayState = buildAgentFirstDayState(nextSave);
    const withHistory = recordAgentCareerHistory(nextSave, {
      category: "CLIENT_SIGNED",
      title: `Signed ${newClient.name} (${newClient.position}, ${newClient.ovr} OVR)`,
      detail: `Agreed ${terms.durationYears}-year ${terms.exclusive ? "exclusive" : "non-exclusive"} mandate at ${terms.commissionPercent}% commission from ${newClient.club.name}.`,
      amountEur: terms.signingIncentive > 0 ? -terms.signingIncentive : undefined,
    });

    const repSynced =
      syncSharedRepresentation(
        save.sharedUniverseId || DEFAULT_SHARED_UNIVERSE_ID,
        m.player.id,
        "PLAYER_AGENCY",
        save.agent.agencyName,
        terms.durationYears,
      ) ||
      syncSharedRepresentation(
        save.sharedUniverseId || DEFAULT_SHARED_UNIVERSE_ID,
        m.player.name,
        "PLAYER_AGENCY",
        save.agent.agencyName,
        terms.durationYears,
      );
    void repSynced;

    return { updatedSave: withHistory, meeting: m, accepted: true, message: m.outcomeMessage };
  }

  if (!blockedByEliteWall && m.decisionScore >= 46 && !m.counterOffer) {
    const desiredComm = Math.max(4, terms.commissionPercent - 2);
    const desiredYears = Math.max(1, Math.min(2, terms.durationYears));
    const desiredInc = Math.min(
      Math.round(save.agent.funds * 0.25),
      Math.max(1500, Math.round(m.player.marketValueM * 2500)),
    );
    m.stage = "COUNTERED";
    m.counterOffer = {
      commission: desiredComm,
      years: desiredYears,
      signingIncentive: desiredInc,
      note: `${m.player.name} likes your vision, but wants a lower commission (${desiredComm}%), a ${desiredYears}-year mandate, and €${desiredInc.toLocaleString()} in transition support before committing.`,
    };
    m.outcomeMessage = m.counterOffer.note;
    m.notesLog.push(
      `COUNTEROFFER RECEIVED: ${desiredComm}% commission, ${desiredYears}y, €${desiredInc.toLocaleString()} support.`,
    );
    meetings[idx] = m;
    const baseStats = save.approachStats || { total: 0, accepted: 0, countered: 0, rejected: 0, ignored: 0 };
    return {
      updatedSave: {
        ...save,
        activeAcquisitionMeetings: meetings,
        approachStats: { ...baseStats, total: baseStats.total + 1, countered: baseStats.countered + 1 },
      },
      meeting: m,
      accepted: false,
      message: m.outcomeMessage,
    };
  }

  m.stage = "REJECTED";
  m.outcomeMessage = blockedByEliteWall
    ? `${m.player.name} declined. World-class players expect an Established or International agency with proven major transfer credentials.`
    : `${m.player.name} declined your proposal. Key barriers: ${
        factors
          .filter((f) => f.impact < 0)
          .sort((a, b) => a.impact - b.impact)
          .slice(0, 2)
          .map((f) => f.label)
          .join(" and ") || "competing representation"
      }.`;
  m.notesLog.push(`DECLINED: ${m.outcomeMessage}`);
  meetings[idx] = m;
  const baseStats = save.approachStats || { total: 0, accepted: 0, countered: 0, rejected: 0, ignored: 0 };
  const withRejectHistory = recordAgentCareerHistory(
    {
      ...save,
      activeAcquisitionMeetings: meetings,
      approachStats: { ...baseStats, total: baseStats.total + 1, rejected: baseStats.rejected + 1 },
    },
    {
      category: "NEGOTIATION",
      title: `Representation Pitch Declined: ${m.player.name}`,
      detail: m.outcomeMessage,
    },
  );

  return {
    updatedSave: withRejectHistory,
    meeting: m,
    accepted: false,
    message: m.outcomeMessage,
  };
}

export function acceptAcquisitionCounterOffer(
  save: AgentCareerSave,
  meetingId: string,
): { updatedSave: AgentCareerSave; accepted: boolean; message: string } {
  const meetings = [...(save.activeAcquisitionMeetings || [])];
  const idx = meetings.findIndex((m) => m.id === meetingId);
  if (idx < 0 || !meetings[idx].counterOffer) {
    return { updatedSave: save, accepted: false, message: "No counteroffer to accept." };
  }
  const m = { ...meetings[idx], notesLog: [...meetings[idx].notesLog] };
  const co = m.counterOffer!;
  if (co.signingIncentive > save.agent.funds) {
    return { updatedSave: save, accepted: false, message: "Insufficient agency funds for counteroffer support package." };
  }

  const newClient = buildNewClientFromMarketPlayer(
    save,
    m.player,
    co.commission,
    co.years,
    m.proposedExclusive,
    m.proposedServices,
  );
  const updatedFunds = Math.max(0, save.agent.funds - co.signingIncentive);
  m.stage = "ACCEPTED";
  m.proposedCommission = co.commission;
  m.proposedYears = co.years;
  m.signingIncentive = co.signingIncentive;
  m.outcomeMessage = `Accepted counteroffer! ${m.player.name} signed a ${co.years}-year mandate at ${co.commission}% commission.`;
  m.notesLog.push("COUNTEROFFER ACCEPTED: Client added to portfolio.");
  meetings[idx] = m;

  const signedDate = save.dateString || `${save.currentDay || 1} Sep ${save.currentYear}`;
  const baseStats = save.approachStats || { total: 0, accepted: 0, countered: 0, rejected: 0, ignored: 0 };
  const initialObligation = createInitialClientObligation(newClient, m.player, signedDate);
  const tailoredRequest = generateTailoredClubRequestForClient(save, newClient);
  const nextRequests = tailoredRequest
    ? [tailoredRequest, ...(save.clubProposalRequests || []).filter((r) => r.id !== tailoredRequest.id)].slice(0, 8)
    : save.clubProposalRequests || [];

  const updatedSave: AgentCareerSave = {
    ...save,
    clients: [...(save.clients || []), newClient],
    clubProposalRequests: nextRequests,
    clientObligations: [initialObligation, ...(save.clientObligations || [])],
    approachStats: { ...baseStats, accepted: baseStats.accepted + 1 },
    agent: {
      ...save.agent,
      funds: updatedFunds,
      reputation: Math.min(99, save.agent.reputation + 2),
      careerStats: {
        ...save.agent.careerStats,
        playersDiscovered: (save.agent.careerStats?.playersDiscovered || 0) + 1,
      },
    },
    financialLedger: [
      ...(save.financialLedger || []),
      ...(co.signingIncentive > 0
        ? [
            {
              id: makeUniqueId("led_acqc"),
              date: signedDate,
              category: "SIGNING_BONUS" as const,
              label: `Counteroffer transition support for ${m.player.name}`,
              amount: -co.signingIncentive,
            },
          ]
        : []),
    ],
    activeAcquisitionMeetings: meetings,
    inboxMessages: [
      {
        id: makeUniqueId("msg_signed_co"),
        date: signedDate,
        sender: newClient.name,
        category: "CLIENT" as const,
        subject: `Counteroffer Accepted: ${newClient.name} Signs`,
        body: `Agreed on the revised ${co.commission}% / ${co.years}y mandate. First priority: ${initialObligation.description}`,
        priority: "IMPORTANT" as const,
        isRead: false,
      },
      ...(save.inboxMessages || []),
    ],
  };
  updatedSave.agencyStage = computeAgencyStage(updatedSave);
  updatedSave.firstDayState = buildAgentFirstDayState(updatedSave);
  const withHistory = recordAgentCareerHistory(updatedSave, {
    category: "CLIENT_SIGNED",
    title: `Signed ${newClient.name} (Counteroffer Agreed)`,
    detail: `Agreed ${co.years}-year mandate at ${co.commission}% commission from ${newClient.club.name}.`,
    amountEur: co.signingIncentive > 0 ? -co.signingIncentive : undefined,
  });

  const repSynced =
    syncSharedRepresentation(
      save.sharedUniverseId || DEFAULT_SHARED_UNIVERSE_ID,
      m.player.id,
      "PLAYER_AGENCY",
      save.agent.agencyName,
      co.years,
    ) ||
    syncSharedRepresentation(
      save.sharedUniverseId || DEFAULT_SHARED_UNIVERSE_ID,
      m.player.name,
      "PLAYER_AGENCY",
      save.agent.agencyName,
      co.years,
    );
  void repSynced;

  return { updatedSave: withHistory, accepted: true, message: m.outcomeMessage };
}

// ============================================================================
// 6. TWO-STAGE TRANSFER & CONTRACT NEGOTIATION ENGINE
// ============================================================================

export function initiateTwoStageTransfer(
  save: AgentCareerSave,
  clientId: string,
  targetClubName: string,
  dealType: TwoStageDealType,
): { updatedSave: AgentCareerSave; deal: TwoStageTransferDeal | null; message: string } {
  const client = (save.clients || []).find((c) => c.id === clientId);
  if (!client) return { updatedSave: save, deal: null, message: "Client not found." };

  const sharedWorld = getOrInitSharedWorld(
    save.currentYear || 2026,
    save.sharedUniverseId || DEFAULT_SHARED_UNIVERSE_ID,
  );
  const canonClub = Object.values(sharedWorld.clubsById).find(
    (c) => normalizeCanonicalNameKey(c.name) === normalizeCanonicalNameKey(targetClubName),
  );
  const targetClub = CLUBS.find((c) => c.name.toLowerCase() === targetClubName.toLowerCase());
  const isRenewal = dealType === "CONTRACT_RENEWAL" || targetClubName.toLowerCase() === client.club.name.toLowerCase();
  const effectiveDealType: TwoStageDealType = isRenewal ? "CONTRACT_RENEWAL" : dealType;
  const resolvedClubName = isRenewal ? client.club.name : canonClub?.name || targetClub?.name || targetClubName;
  const toClubDivision = isRenewal ? client.club.tier || 2 : canonClub?.divisionLevel || targetClub?.tier || 2;
  const toClubLeague = isRenewal ? client.club.league || "Domestic League" : canonClub?.league || targetClub?.league || "Domestic League";
  const targetRep = canonClub?.reputation || targetClub?.reputation || 65;
  const estClubBudget = targetRep >= 86 ? 95 : targetRep >= 78 ? 38 : targetRep >= 70 ? 14 : targetRep >= 62 ? 4.5 : 1.2;
  const toClubBudgetM = canonClub
    ? Math.max(0.25, Number(canonClub.transferBudgetM.toFixed(2)))
    : Math.max(0.5, Number(Math.max(estClubBudget, client.marketValue * 1.4).toFixed(1)));
  const currentWageK = Math.max(1, Math.round(client.contract.wage || client.salary || 4));
  const clubWageCeilingK = canonClub
    ? Math.max(2, Math.round(Math.max(currentWageK + 1, canonClub.wageBudgetK * 0.28)))
    : Math.max(
        currentWageK + 2,
        Math.round(
          (toClubDivision === 1 ? 1.55 : toClubDivision === 2 ? 1.25 : 1.1) * currentWageK +
            targetRep * 0.2,
        ),
      );

  const clubLevelOvr = toClubDivision === 1 ? 76 : toClubDivision === 2 ? 68 : 61;
  const ovrGap = client.ovr - clubLevelOvr;
  const clubInterest = Math.max(25, Math.min(96, 68 + ovrGap * 3 - (client.age >= 32 ? 10 : 0)));
  const needText =
    ovrGap >= 3
      ? `${resolvedClubName} views ${client.name} as an immediate starter upgrade at ${client.position}.`
      : ovrGap >= -3
        ? `${resolvedClubName} sees strong squad value and tactical compatibility at ${client.position}.`
        : `${resolvedClubName} is cautious — considers ${client.name} a depth/development option unless financial terms are favorable.`;

  const baseFeeM =
    effectiveDealType === "FREE_TRANSFER" || effectiveDealType === "CONTRACT_RENEWAL" || effectiveDealType === "LOAN"
      ? 0
      : Number(Math.max(0.25, client.marketValue * (client.contract.yearsLeft <= 1 ? 0.72 : 1.08)).toFixed(2));
  const baseLoanFeeM =
    effectiveDealType === "LOAN" || effectiveDealType === "LOAN_TO_BUY"
      ? Number(Math.max(0.1, client.marketValue * 0.12).toFixed(2))
      : 0;
  const baseBuyOptM =
    effectiveDealType === "LOAN_TO_BUY"
      ? Number(Math.max(0.5, client.marketValue * 1.15).toFixed(2))
      : 0;

  const skipsClubStage = effectiveDealType === "CONTRACT_RENEWAL" || effectiveDealType === "FREE_TRANSFER";

  const rivalClub = CLUBS.find(
    (c) =>
      c.name !== resolvedClubName &&
      c.name !== client.club.name &&
      Math.abs((c.tier || 2) - toClubDivision) <= 1,
  )?.name;

  const deal: TwoStageTransferDeal = {
    id: `deal2_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    dealType: effectiveDealType,
    phase: skipsClubStage ? "PLAYER_CONTRACT" : "CLUB_TO_CLUB",
    startedDate: save.dateString || `${save.currentDay || 1} September ${save.currentYear}`,
    clientId: client.id,
    clientName: client.name,
    clientPosition: client.position,
    clientAge: client.age,
    clientOvr: client.ovr,
    fromClubName: client.club.name,
    toClubName: resolvedClubName,
    toClubLeague,
    toClubDivision,
    toClubBudgetM,
    competingClubName: clubInterest >= 72 ? rivalClub : undefined,
    deadlineDays: 10,
    round: 1,
    maxRounds: 5,
    clubTerms: {
      transferFeeM: baseFeeM,
      loanFeeM: baseLoanFeeM,
      buyOptionM: baseBuyOptM,
      wageContributionPct: effectiveDealType === "LOAN" || effectiveDealType === "LOAN_TO_BUY" ? 70 : 100,
      sellOnClausePct: effectiveDealType === "PERMANENT" ? 10 : 0,
      performanceAddOnsM: effectiveDealType === "PERMANENT" ? Number((baseFeeM * 0.12).toFixed(2)) : 0,
      clubPatience: 80,
      clubInterestLevel: clubInterest,
      clubNeedAssessment: needText,
      agreed: skipsClubStage,
    },
    playerTerms: {
      weeklyWageK: Math.max(currentWageK + 1, Math.round(currentWageK * 1.18)),
      contractYears: effectiveDealType === "LOAN" ? 1 : client.age >= 31 ? 2 : 4,
      signingBonusK: Math.round(currentWageK * 6),
      goalAppearanceBonusK: Math.max(1, Math.round(currentWageK * 0.12)),
      releaseClauseM: Number(Math.max(1, client.marketValue * 2.1).toFixed(1)),
      squadRolePromise: ovrGap >= 2 ? "Key Player" : ovrGap >= -2 ? "First-Team Starter" : "Rotation",
      agentCommissionPct: client.agentCommissionCut || client.representationAgreement?.commissionPercent || 7,
      agentFeeAmount: 0,
      playerSatisfaction: 68,
      clubWageCeilingK,
      agreed: false,
    },
    history: [
      {
        round: 1,
        phase: skipsClubStage ? "PLAYER_CONTRACT" : "CLUB_TO_CLUB",
        actor: "AGENT",
        summary: skipsClubStage
          ? `Opened ${effectiveDealType === "CONTRACT_RENEWAL" ? "contract renewal" : "free-transfer personal terms"} talks with ${resolvedClubName} for ${client.name}.`
          : `Initiated Stage 1 club-to-club ${effectiveDealType.replace(/_/g, " ").toLowerCase()} talks between ${client.club.name} and ${resolvedClubName}.`,
      },
    ],
  };

  const enrichedDeal = enrichDealWithMajorStages(save, deal);

  const updatedSave: AgentCareerSave = {
    ...save,
    twoStageDeals: [enrichedDeal, ...(save.twoStageDeals || [])],
  };

  return { updatedSave, deal: enrichedDeal, message: enrichedDeal.history[0].summary };
}

export function negotiateClubToClubRound(
  save: AgentCareerSave,
  dealId: string,
  proposal: {
    transferFeeM: number;
    loanFeeM: number;
    buyOptionM: number;
    wageContributionPct: number;
    sellOnClausePct: number;
    performanceAddOnsM: number;
  },
): { updatedSave: AgentCareerSave; deal: TwoStageTransferDeal | null; message: string } {
  const deals = [...(save.twoStageDeals || [])];
  const idx = deals.findIndex((d) => d.id === dealId);
  if (idx < 0) return { updatedSave: save, deal: null, message: "Deal not found." };

  const deal = JSON.parse(JSON.stringify(deals[idx])) as TwoStageTransferDeal;
  if (deal.phase !== "CLUB_TO_CLUB") {
    return { updatedSave: save, deal, message: "Club-to-club stage is already concluded." };
  }

  const persuasion = save.negotiationAbilities?.persuasion ?? 50;
  const marketSavvy = save.negotiationAbilities?.marketSavvy ?? 50;
  const agentBonus = ((persuasion + marketSavvy) / 2 - 50) * 0.004;

  const client = (save.clients || []).find((c) => c.id === deal.clientId);
  const fairValue = Math.max(0.25, (client?.marketValue ?? 2) * (client && client.contract.yearsLeft <= 1 ? 0.72 : 1.0));
  const sellingFloor = Number((fairValue * (0.88 - agentBonus)).toFixed(2));
  const buyingCeiling = Number(Math.min(deal.toClubBudgetM * 0.92, fairValue * (1.28 + agentBonus)).toFixed(2));

  deal.clubTerms.transferFeeM = proposal.transferFeeM;
  deal.clubTerms.loanFeeM = proposal.loanFeeM;
  deal.clubTerms.buyOptionM = proposal.buyOptionM;
  deal.clubTerms.wageContributionPct = proposal.wageContributionPct;
  deal.clubTerms.sellOnClausePct = proposal.sellOnClausePct;
  deal.clubTerms.performanceAddOnsM = proposal.performanceAddOnsM;

  let agreed = false;
  let feedback = "";

  if (deal.dealType === "PERMANENT") {
    const effectiveSellerValue =
      proposal.transferFeeM + proposal.performanceAddOnsM * 0.65 + (proposal.sellOnClausePct / 100) * fairValue * 0.45;
    if (effectiveSellerValue >= sellingFloor && proposal.transferFeeM <= buyingCeiling) {
      agreed = true;
      feedback = `Clubs agreed on €${proposal.transferFeeM.toFixed(2)}M (+€${proposal.performanceAddOnsM.toFixed(2)}M add-ons, ${proposal.sellOnClausePct}% sell-on). Advancing to Stage 2: Player Personal Contract!`;
    } else if (proposal.transferFeeM > buyingCeiling) {
      deal.clubTerms.clubPatience = Math.max(0, deal.clubTerms.clubPatience - 24);
      const counter = Number(Math.max(0.2, buyingCeiling * 0.94).toFixed(2));
      deal.clubTerms.clubCounterFeeM = counter;
      feedback = `${deal.toClubName} balked at €${proposal.transferFeeM.toFixed(2)}M (above their €${buyingCeiling.toFixed(2)}M ceiling). They counter at €${counter.toFixed(2)}M.`;
    } else {
      deal.clubTerms.clubPatience = Math.max(0, deal.clubTerms.clubPatience - 18);
      const counter = Number(Math.min(buyingCeiling, sellingFloor * 1.04).toFixed(2));
      deal.clubTerms.clubCounterFeeM = counter;
      feedback = `${deal.fromClubName} rejected €${proposal.transferFeeM.toFixed(2)}M as below valuation. They demand ~€${counter.toFixed(2)}M or stronger add-ons/sell-on clause.`;
    }
  } else {
    const okWage = proposal.wageContributionPct >= 60;
    const okBuyOpt =
      deal.dealType === "LOAN" || (proposal.buyOptionM >= fairValue * 0.85 && proposal.buyOptionM <= buyingCeiling * 1.3);
    if (okWage && okBuyOpt && proposal.loanFeeM <= deal.toClubBudgetM * 0.5) {
      agreed = true;
      feedback = `Loan structure approved (${proposal.wageContributionPct}% wage split${deal.dealType === "LOAN_TO_BUY" ? `, €${proposal.buyOptionM.toFixed(2)}M buy option` : ""}). Proceeding to Stage 2: Personal Terms.`;
    } else {
      deal.clubTerms.clubPatience = Math.max(0, deal.clubTerms.clubPatience - 22);
      feedback = !okWage
        ? `${deal.fromClubName} insists the loaning club cover at least 60% of wages.`
        : `Buy-option valuation (€${proposal.buyOptionM.toFixed(2)}M) does not align with ${deal.fromClubName}'s valuation (~€${fairValue.toFixed(2)}M).`;
    }
  }

  deal.history.push({
    round: deal.round,
    phase: "CLUB_TO_CLUB",
    actor: agreed ? "BUYING_CLUB" : "SELLING_CLUB",
    summary: feedback,
  });

  if (agreed) {
    deal.clubTerms.agreed = true;
    deal.phase = "PLAYER_CONTRACT";
    deal.majorStage = "CONTRACT_PROPOSALS";
    deal.round = 1;
  } else {
    deal.majorStage = "CLUB_TO_CLUB";
    if (deal.clubTerms.clubCounterFeeM !== undefined) {
      deal.counterOfferHistory = [
        ...(deal.counterOfferHistory || []),
        `Round ${deal.round}: Countered at €${deal.clubTerms.clubCounterFeeM.toFixed(2)}M (${deal.toClubName} / ${deal.fromClubName})`,
      ];
    }
    deal.round += 1;
    if (deal.clubTerms.clubPatience <= 0 || deal.round > deal.maxRounds) {
      deal.phase = "COLLAPSED";
      deal.majorStage = "COLLAPSED";
      deal.history.push({
        round: deal.round,
        phase: "COLLAPSED",
        actor: "BUYING_CLUB",
        summary: "Negotiations collapsed — clubs failed to bridge the valuation gap before the deadline.",
      });
    }
  }

  deals[idx] = deal;
  const dateStr = save.dateString || `${save.currentDay || 1} Sep ${save.currentYear}`;
  const clubDirectorMemory = { ...(save.clubDirectorMemory || {}) };
  if (agreed || deal.phase === "COLLAPSED") {
    clubDirectorMemory[deal.toClubName] = appendCharacterMemory(clubDirectorMemory[deal.toClubName], {
      date: dateStr,
      summary: agreed
        ? `Agreed club-to-club terms for ${deal.clientName} (€${proposal.transferFeeM.toFixed(2)}M).`
        : `Talks over ${deal.clientName} collapsed at club-to-club stage.`,
      sentiment: agreed ? "POSITIVE" : "NEGATIVE",
      category: "NEGOTIATION",
    });
  }
  return {
    updatedSave: { ...save, twoStageDeals: deals, clubDirectorMemory },
    deal,
    message: feedback,
  };
}

export function negotiatePlayerContractRound(
  save: AgentCareerSave,
  dealId: string,
  proposal: {
    weeklyWageK: number;
    contractYears: number;
    signingBonusK: number;
    goalAppearanceBonusK: number;
    releaseClauseM: number;
    squadRolePromise: TwoStageTransferDeal["playerTerms"]["squadRolePromise"];
    agentCommissionPct: number;
  },
): { updatedSave: AgentCareerSave; deal: TwoStageTransferDeal | null; completed: boolean; message: string } {
  const deals = [...(save.twoStageDeals || [])];
  const idx = deals.findIndex((d) => d.id === dealId);
  if (idx < 0) return { updatedSave: save, deal: null, completed: false, message: "Deal not found." };

  const deal = JSON.parse(JSON.stringify(deals[idx])) as TwoStageTransferDeal;
  if (deal.phase !== "PLAYER_CONTRACT") {
    return { updatedSave: save, deal, completed: false, message: "Not in Stage 2 (Player Personal Contract)." };
  }

  const clientIndex = (save.clients || []).findIndex((c) => c.id === deal.clientId);
  if (clientIndex < 0) {
    return { updatedSave: save, deal, completed: false, message: "Client no longer in portfolio." };
  }
  const client = save.clients[clientIndex];

  const contractLaw = save.negotiationAbilities?.contractLaw ?? 50;
  const persuasion = save.negotiationAbilities?.persuasion ?? 50;
  const wageLeverage = 1 + ((contractLaw + persuasion) / 2 - 50) * 0.003;

  const effectiveWageCeilingK = Math.round(deal.playerTerms.clubWageCeilingK * wageLeverage);
  const currentWageK = Math.max(1, Math.round(client.contract.wage || client.salary || 3));
  const playerMinWageK = Math.max(1, Math.round(currentWageK * (deal.dealType === "LOAN" ? 0.95 : 1.05)));

  deal.playerTerms = {
    ...deal.playerTerms,
    ...proposal,
  };

  const clubRejectsWage = proposal.weeklyWageK > effectiveWageCeilingK * 1.08;
  const clubRejectsCommission = proposal.agentCommissionPct > 11;
  const roleRank = { "Key Player": 4, "First-Team Starter": 3, Rotation: 2, Prospect: 1 };
  const expectedRoleRank = deal.clientOvr >= 76 ? 3 : 2;
  const playerDissatisfied =
    proposal.weeklyWageK < playerMinWageK ||
    (roleRank[proposal.squadRolePromise] < expectedRoleRank && proposal.weeklyWageK < currentWageK * 1.35);

  if (clubRejectsWage || clubRejectsCommission) {
    deal.clubTerms.clubPatience = Math.max(0, deal.clubTerms.clubPatience - 26);
    const msg = clubRejectsCommission
      ? `${deal.toClubName} refused ${proposal.agentCommissionPct}% agent commission (cap is 10–11%).`
      : `${deal.toClubName} rejected €${proposal.weeklyWageK}k/wk — their wage ceiling is ~€${effectiveWageCeilingK}k/wk.`;
    deal.history.push({ round: deal.round, phase: "PLAYER_CONTRACT", actor: "BUYING_CLUB", summary: msg });
    deal.round += 1;
    if (deal.clubTerms.clubPatience <= 0 || deal.round > deal.maxRounds) {
      deal.phase = "COLLAPSED";
      deal.history.push({
        round: deal.round,
        phase: "COLLAPSED",
        actor: "BUYING_CLUB",
        summary: "Personal terms collapsed after wage structure impasse.",
      });
    }
    deals[idx] = deal;
    return { updatedSave: { ...save, twoStageDeals: deals }, deal, completed: false, message: msg };
  }

  if (playerDissatisfied) {
    deal.playerTerms.playerSatisfaction = Math.max(15, deal.playerTerms.playerSatisfaction - 20);
    const msg = `${client.name} wants at least €${playerMinWageK}k/wk and stronger playing-time assurances (${expectedRoleRank >= 3 ? "First-Team Starter+" : "Rotation+"}).`;
    deal.history.push({ round: deal.round, phase: "PLAYER_CONTRACT", actor: "PLAYER", summary: msg });
    deal.round += 1;
    if (deal.round > deal.maxRounds) {
      deal.phase = "COLLAPSED";
      deal.history.push({
        round: deal.round,
        phase: "COLLAPSED",
        actor: "PLAYER",
        summary: `${client.name} walked away from personal contract talks.`,
      });
    }
    deals[idx] = deal;
    return { updatedSave: { ...save, twoStageDeals: deals }, deal, completed: false, message: msg };
  }

  const totalContractValueEur =
    proposal.weeklyWageK * 1000 * 52 * proposal.contractYears + proposal.signingBonusK * 1000;
  const transferFeeEur = (deal.clubTerms.transferFeeM + deal.clubTerms.loanFeeM) * 1_000_000;
  const rawCommission = Math.round(
    totalContractValueEur * (proposal.agentCommissionPct / 100) * 0.45 +
      transferFeeEur * (proposal.agentCommissionPct / 100) * 0.55,
  );
  const earnedCommission = Math.max(4500, rawCommission);

  deal.playerTerms.agentFeeAmount = earnedCommission;
  deal.playerTerms.agreed = true;
  deal.playerTerms.playerSatisfaction = 90;
  deal.phase = "COMPLETED";
  deal.majorStage = "COMPLETED";
  deal.competingOffers = (deal.competingOffers || []).map((o) =>
    o.clubName.toLowerCase() === deal.toClubName.toLowerCase() ? { ...o, status: "CHOSEN" } : o,
  );
  deal.history.push({
    round: deal.round,
    phase: "COMPLETED",
    actor: "PLAYER",
    summary: `SIGNED! ${client.name} joined ${deal.toClubName} on €${proposal.weeklyWageK}k/wk (${proposal.contractYears}y, ${proposal.squadRolePromise}). Agency earned €${earnedCommission.toLocaleString()} commission.`,
  });
  deals[idx] = deal;

  const targetClubData = CLUBS.find((c) => c.name.toLowerCase() === deal.toClubName.toLowerCase());
  const nextTrust = Math.min(100, client.trustWithAgent + 10);
  const updatedClient: AgentClient = {
    ...client,
    club: (targetClubData || {
      ...client.club,
      name: deal.toClubName,
      league: deal.toClubLeague,
      tier: Math.min(4, Math.max(1, deal.toClubDivision)) as 1 | 2 | 3 | 4,
    }) as Club,
    salary: proposal.weeklyWageK,
    contract: {
      ...client.contract,
      wage: proposal.weeklyWageK,
      yearsLeft: proposal.contractYears,
      releaseClause: proposal.releaseClauseM,
      signingBonus: proposal.signingBonusK,
      goalBonus: proposal.goalAppearanceBonusK,
      squadRole: proposal.squadRolePromise === "First-Team Starter" ? "Rotation" : proposal.squadRolePromise,
    },
    trustWithAgent: nextTrust,
    happiness: Math.min(100, client.happiness + 14),
    emotionalState: "Happy",
    relationshipStatus: nextTrust >= 82 ? "Loyal" : "Content",
    agentCommissionCut: proposal.agentCommissionPct,
    trustHistory: [
      {
        id: makeUniqueId("th_deal"),
        date: save.dateString || `${save.currentDay || 1} Sep ${save.currentYear}`,
        change: +10,
        reason: `Negotiated ${deal.dealType.replace(/_/g, " ").toLowerCase()} with ${deal.toClubName} (€${proposal.weeklyWageK}k/wk)`,
        newTrust: nextTrust,
      },
      ...(client.trustHistory || []),
    ],
  };

  const nextClients = [...save.clients];
  nextClients[clientIndex] = updatedClient;

  const newFunds = save.agent.funds + earnedCommission;
  const repGain = deal.clubTerms.transferFeeM >= 15 ? 6 : deal.clubTerms.transferFeeM >= 3 ? 4 : 3;

  const updatedSave: AgentCareerSave = {
    ...save,
    clients: nextClients,
    twoStageDeals: deals,
    agent: {
      ...save.agent,
      funds: newFunds,
      reputation: Math.min(99, save.agent.reputation + repGain),
      clubRelationships: {
        ...(save.agent.clubRelationships || {}),
        [deal.toClubName]: Math.min(100, ((save.agent.clubRelationships || {})[deal.toClubName] || 55) + 10),
      },
      careerStats: {
        ...save.agent.careerStats,
        totalCommissionsEarned: (save.agent.careerStats?.totalCommissionsEarned || 0) + earnedCommission,
        totalTransferValueNegotiated: Number(
          ((save.agent.careerStats?.totalTransferValueNegotiated || 0) + deal.clubTerms.transferFeeM).toFixed(2),
        ),
        transfersCompleted: (save.agent.careerStats?.transfersCompleted || 0) + 1,
      },
    },
    financialLedger: [
      ...(save.financialLedger || []),
      {
        id: makeUniqueId("led_comm"),
        date: save.dateString || `${save.currentDay || 1} Sep ${save.currentYear}`,
        category: "TRANSFER_COMMISSION" as const,
        label: `${deal.dealType.replace(/_/g, " ")} commission: ${client.name} → ${deal.toClubName}`,
        amount: earnedCommission,
      },
    ],
    historicalTransfers: [
      {
        id: makeUniqueId("ht"),
        season: save.currentYear || 2026,
        date: save.dateString || `${save.currentDay || 1} Sep ${save.currentYear}`,
        playerName: client.name,
        position: client.position,
        fromClub: deal.fromClubName,
        toClub: deal.toClubName,
        fee: deal.clubTerms.transferFeeM,
        wage: proposal.weeklyWageK,
        commission: earnedCommission,
        type:
          deal.dealType === "CONTRACT_RENEWAL"
            ? "Renewal"
            : deal.dealType === "LOAN" || deal.dealType === "LOAN_TO_BUY"
              ? "Loan"
              : deal.dealType === "FREE_TRANSFER"
                ? "Free"
                : "Transfer",
      } as any,
      ...(save.historicalTransfers || []),
    ],
  };

  updatedSave.agencyStage = computeAgencyStage(updatedSave);
  updatedSave.firstDayState = buildAgentFirstDayState(updatedSave);
  updatedSave.reputationBreakdown = evaluateReputationNineFactors(updatedSave);
  updatedSave.agencyMilestones = evaluateAgencyMilestones(updatedSave);
  // Mark any matching client obligation fulfilled
  updatedSave.clientObligations = (updatedSave.clientObligations || []).map((ob) =>
    ob.clientId === client.id && ob.status === "ACTIVE" ? { ...ob, status: "FULFILLED" as const } : ob,
  );

  const withHistory = recordAgentCareerHistory(updatedSave, {
    category: "TRANSFER_COMPLETED",
    title:
      deal.dealType === "CONTRACT_RENEWAL"
        ? `Contract Renewal: ${client.name} at ${deal.toClubName}`
        : `Deal Completed: ${client.name} → ${deal.toClubName}`,
    detail: `€${proposal.weeklyWageK}k/wk (${proposal.contractYears}y, ${proposal.squadRolePromise}) · Commission earned: €${earnedCommission.toLocaleString()}.`,
    amountEur: earnedCommission,
  });

  publishSharedWorldEvent({
    dateLabel: save.dateString || `${save.currentDay || 1} Sep ${save.currentYear}`,
    sourceMode: "AGENT",
    type: "TRANSFER_COMPLETED",
    headline:
      deal.dealType === "CONTRACT_RENEWAL"
        ? `${client.name} signs contract extension at ${deal.toClubName}`
        : `${client.name} completes ${deal.dealType === "LOAN" ? "loan" : "move"} from ${deal.fromClubName} to ${deal.toClubName}`,
    detail:
      deal.clubTerms.transferFeeM > 0
        ? `Agreed fee reported around €${deal.clubTerms.transferFeeM.toFixed(1)}M on a ${proposal.contractYears}-year deal.`
        : `${proposal.contractYears}-year agreement finalized in ${deal.toClubLeague}.`,
    clubName: deal.toClubName,
    fromClubName: deal.fromClubName,
    playerName: client.name,
    position: client.position,
    league: deal.toClubLeague,
    feeMillions: deal.clubTerms.transferFeeM,
  });

  executeSharedTransfer(save.sharedUniverseId || DEFAULT_SHARED_UNIVERSE_ID, {
    playerIdOrName: client.databasePlayerId || client.name,
    toClubIdOrName: deal.toClubName,
    feeM: deal.clubTerms.transferFeeM,
    weeklyWageK: proposal.weeklyWageK,
    contractYears: proposal.contractYears,
    dealType:
      deal.dealType === "CONTRACT_RENEWAL"
        ? "RENEWAL"
        : deal.dealType === "FREE_TRANSFER"
          ? "FREE"
          : deal.dealType === "LOAN"
            ? "LOAN"
            : deal.dealType === "LOAN_TO_BUY"
              ? "LOAN_TO_BUY"
              : "PERMANENT",
    reason: `Represented by ${save.agent.agencyName} (${deal.dealType.replace(/_/g, " ")})`,
    initiatedBy: "AGENT_CAREER",
    date: {
      year: save.currentYear || 2026,
      month: save.currentMonth || 9,
      day: save.currentDay || 1,
    },
  });

  const syncedAfterDeal = syncAgentSaveFromSharedWorld(withHistory);

  return {
    updatedSave: syncedAfterDeal,
    deal,
    completed: true,
    message: deal.history[deal.history.length - 1].summary,
  };
}

// ============================================================================
// 7. CLUB CLIENT PROPOSAL REQUESTS & AGENCY EXPANSION / STAFF MANAGEMENT
// ============================================================================

const POSITIONS_NEED = ["ST", "CB", "CM", "LW", "RB", "GK", "CDM", "CAM"];
const DIRECTOR_SURNAMES = [
  "Moretti",
  "Vandenberg",
  "Keller",
  "Alvarez",
  "Hughes",
  "Bianchi",
  "Novak",
  "Lindholm",
  "Silva",
  "Dubois",
];

export function generateClubClientRequests(save: AgentCareerSave): ClubClientProposalRequest[] {
  const stage = save.agencyStage || computeAgencyStage(save);
  const stageOrder = AGENCY_STAGE_META[stage].order;
  const minTier = stageOrder >= 3 ? 1 : 2;
  const maxTier = stageOrder >= 4 ? 2 : 4;

  const eligibleClubs = CLUBS.filter((c) => {
    const t = c.tier || 2;
    return t >= minTier && t <= maxTier;
  });

  const seedBase = deterministicHash(`${save.id}_${save.currentYear}_${save.currentMonth || 9}`);
  const picks = eligibleClubs.length > 0 ? eligibleClubs : CLUBS;
  const count = Math.min(6, Math.max(4, stageOrder + 2));
  const out: ClubClientProposalRequest[] = [];
  const usedClubs = new Set<string>();

  for (let i = 0; i < count * 3 && out.length < count; i++) {
    const club = picks[(seedBase + i * 19) % picks.length];
    if (usedClubs.has(club.name)) continue;
    usedClubs.add(club.name);

    const pos = POSITIONS_NEED[(seedBase + i * 7) % POSITIONS_NEED.length];
    const div = club.tier || 2;
    const minOvr = div === 1 ? 74 : div === 2 ? 66 : 59;
    const clubRep = club.reputation || 65;
    const estBudgetM = clubRep >= 84 ? 42 : clubRep >= 75 ? 16 : clubRep >= 66 ? 5 : 1.4;
    const maxBudgetM = Number(Math.max(0.4, estBudgetM * 0.45).toFixed(1));
    const maxWageK = Math.max(2, Math.round((club.wage || clubRep * 0.6) * 0.8));
    const dealPref: ClubClientProposalRequest["dealPreference"] =
      div >= 3 ? "FREE_OR_BARGAIN" : i % 3 === 0 ? "LOAN" : "PERMANENT";

    out.push({
      id: `req_${club.name.toLowerCase().replace(/[^a-z0-9]/g, "_")}_${i}`,
      date: save.dateString || `${save.currentDay || 1} Sep ${save.currentYear}`,
      clubName: club.name,
      league: club.league || "Domestic League",
      divisionLevel: div,
      contactName: `${["Marco", "David", "Stefan", "Claire", "Luis", "Thomas"][(seedBase + i) % 6]} ${DIRECTOR_SURNAMES[(seedBase + i * 3) % DIRECTOR_SURNAMES.length]}`,
      contactRole: div === 1 ? "Sporting Director" : "Head of Football",
      positionNeeded: pos,
      preferredAgeMax: dealPref === "LOAN" ? 23 : 29,
      minOvrExpected: minOvr,
      maxBudgetM,
      maxWeeklyWageK: maxWageK,
      dealPreference: dealPref,
      brief: `${club.name} is actively seeking a ${pos} (${minOvr}+ OVR, max €${maxBudgetM}M) via ${dealPref.replace(/_/g, " ").toLowerCase()} deal.`,
      status: "OPEN",
    });
  }

  return out;
}

export function proposeClientToClubRequest(
  save: AgentCareerSave,
  requestId: string,
  clientId: string,
): { updatedSave: AgentCareerSave; launchedDeal: TwoStageTransferDeal | null; message: string } {
  const requests = [...(save.clubProposalRequests || [])];
  const rIdx = requests.findIndex((r) => r.id === requestId);
  const client = (save.clients || []).find((c) => c.id === clientId);
  if (rIdx < 0 || !client) {
    return { updatedSave: save, launchedDeal: null, message: "Request or client not found." };
  }

  const req = { ...requests[rIdx] };
  const exactPos = client.position === req.positionNeeded;
  const ovrClose = client.ovr >= req.minOvrExpected - 3;
  const withinBudget =
    req.dealPreference === "LOAN" || client.marketValue <= req.maxBudgetM * 1.35 || client.contract.yearsLeft <= 1;

  if (exactPos && ovrClose && withinBudget) {
    req.status = "NEGOTIATING";
    req.proposedClientId = client.id;
    req.proposedClientName = client.name;
    req.clubFeedback = `${req.contactName} approved ${client.name}'s profile and opened formal negotiations.`;
    requests[rIdx] = req;

    const dealType: TwoStageDealType =
      req.dealPreference === "LOAN"
        ? "LOAN"
        : client.contract.yearsLeft <= 1 && req.dealPreference === "FREE_OR_BARGAIN"
          ? "FREE_TRANSFER"
          : "PERMANENT";

    const withReqs: AgentCareerSave = {
      ...save,
      clubProposalRequests: requests,
      agent: {
        ...save.agent,
        clubRelationships: {
          ...(save.agent.clubRelationships || {}),
          [req.clubName]: Math.min(100, ((save.agent.clubRelationships || {})[req.clubName] || 50) + 6),
        },
      },
    };
    const initiated = initiateTwoStageTransfer(withReqs, client.id, req.clubName, dealType);
    initiated.updatedSave.firstDayState = buildAgentFirstDayState(initiated.updatedSave);
    return {
      updatedSave: initiated.updatedSave,
      launchedDeal: initiated.deal,
      message: req.clubFeedback,
    };
  }

  req.status = "DECLINED";
  req.proposedClientId = client.id;
  req.proposedClientName = client.name;
  req.clubFeedback = !exactPos
    ? `${req.clubName} specifically requested a ${req.positionNeeded}, not a ${client.position}.`
    : !ovrClose
      ? `${req.contactName} felt ${client.name} (${client.ovr} OVR) does not yet meet their ${req.minOvrExpected}+ OVR benchmark.`
      : `${client.name}'s valuation (€${client.marketValue}M) exceeds ${req.clubName}'s €${req.maxBudgetM}M budget.`;
  requests[rIdx] = req;

  return {
    updatedSave: { ...save, clubProposalRequests: requests },
    launchedDeal: null,
    message: req.clubFeedback,
  };
}

export const AGENCY_DEPARTMENTS_CATALOG: Record<
  AgencyDepartmentKey,
  {
    label: string;
    cost: number;
    monthlyUpkeep: number;
    minStage: AgencyStage;
    benefit: string;
  }
> = {
  PLAYER_REPRESENTATION: {
    label: "Player Representation & Care",
    cost: 18000,
    monthlyUpkeep: 1600,
    minStage: "STARTUP_AGENCY",
    benefit: "+5 Persuasion & structured client onboarding/loyalty support",
  },
  TALENT_SCOUTING: {
    label: "Talent Scouting Division",
    cost: 24000,
    monthlyUpkeep: 2100,
    minStage: "SMALL_AGENCY",
    benefit: "+6 Talent Eye & broader lower-league / youth prospect coverage",
  },
  CONTRACT_NEGOTIATIONS: {
    label: "Contract Negotiations Desk",
    cost: 34000,
    monthlyUpkeep: 2600,
    minStage: "SMALL_AGENCY",
    benefit: "+6 Market Savvy & stronger fee/wage extraction benchmarks",
  },
  CONTRACT_LEGAL: {
    label: "Legal & Compliance Counsel",
    cost: 38000,
    monthlyUpkeep: 2800,
    minStage: "ESTABLISHED_DOMESTIC",
    benefit: "+6 Contract Law ability & mandatory backing for world-class stars",
  },
  FINANCE_ADMIN: {
    label: "Finance & Administration",
    cost: 29000,
    monthlyUpkeep: 2200,
    minStage: "ESTABLISHED_DOMESTIC",
    benefit: "Improves agency financial discipline, auditing & cash runway protection",
  },
  COMMERCIAL_MEDIA: {
    label: "Commercial & Media Relations",
    cost: 55000,
    monthlyUpkeep: 3800,
    minStage: "ESTABLISHED_DOMESTIC",
    benefit: "+5 Agency Reputation & improved client commercial satisfaction",
  },
  INTERNATIONAL_DESK: {
    label: "International Expansion Desk",
    cost: 110000,
    monthlyUpkeep: 6500,
    minStage: "RECOGNIZED_INTERNATIONAL",
    benefit: "+8 Network Reach & accelerates cross-border regional office penetration",
  },
  PERFORMANCE_ANALYTICS: {
    label: "Player Analytics & Career Lab",
    cost: 75000,
    monthlyUpkeep: 4600,
    minStage: "RECOGNIZED_INTERNATIONAL",
    benefit: "+6 Market Savvy & improves pitch conversion with elite footballers",
  },
};

export function unlockAgencyDepartment(
  save: AgentCareerSave,
  dept: AgencyDepartmentKey,
): { updatedSave: AgentCareerSave; success: boolean; message: string } {
  const cfg = AGENCY_DEPARTMENTS_CATALOG[dept];
  if (!cfg) {
    return { updatedSave: save, success: false, message: "Unknown department." };
  }
  const currentStage = save.agencyStage || computeAgencyStage(save);
  const currentOrder = AGENCY_STAGE_META[currentStage].order;
  const reqOrder = AGENCY_STAGE_META[cfg.minStage].order;

  if ((save.unlockedDepartments || []).includes(dept)) {
    return { updatedSave: save, success: false, message: `${cfg.label} is already established.` };
  }
  if (currentOrder < reqOrder) {
    return {
      updatedSave: save,
      success: false,
      message: `Requires ${AGENCY_STAGE_META[cfg.minStage].label} stage to open ${cfg.label}.`,
    };
  }
  if (save.agent.funds < cfg.cost) {
    return {
      updatedSave: save,
      success: false,
      message: `Need €${cfg.cost.toLocaleString()} to open ${cfg.label}.`,
    };
  }

  const nextFunds = save.agent.funds - cfg.cost;
  const abilities = {
    ...(save.negotiationAbilities || { persuasion: 45, contractLaw: 45, talentEye: 45, networkReach: 45, marketSavvy: 45 }),
  };
  if (dept === "PLAYER_REPRESENTATION") abilities.persuasion = Math.min(96, abilities.persuasion + 5);
  if (dept === "CONTRACT_LEGAL") abilities.contractLaw = Math.min(96, abilities.contractLaw + 6);
  if (dept === "TALENT_SCOUTING") abilities.talentEye = Math.min(96, abilities.talentEye + 6);
  if (dept === "CONTRACT_NEGOTIATIONS" || dept === "PERFORMANCE_ANALYTICS") {
    abilities.marketSavvy = Math.min(96, abilities.marketSavvy + 6);
  }
  if (dept === "INTERNATIONAL_DESK") abilities.networkReach = Math.min(96, abilities.networkReach + 8);

  const updatedSave: AgentCareerSave = {
    ...save,
    unlockedDepartments: [...(save.unlockedDepartments || []), dept],
    negotiationAbilities: abilities,
    agent: {
      ...save.agent,
      funds: nextFunds,
      reputation: Math.min(99, save.agent.reputation + (dept === "COMMERCIAL_MEDIA" ? 5 : 2)),
    },
    financialLedger: [
      ...(save.financialLedger || []),
      {
        id: makeUniqueId("led_dept"),
        date: save.dateString || `${save.currentDay || 1} Sep ${save.currentYear}`,
        category: "AGENCY_SETUP" as const,
        label: `Established ${cfg.label}`,
        amount: -cfg.cost,
      },
    ],
  };

  return {
    updatedSave,
    success: true,
    message: `Opened ${cfg.label}! ${cfg.benefit}.`,
  };
}

export function manageAgencyStaffAction(
  save: AgentCareerSave,
  staffId: string,
  action: "PROMOTE" | "DISMISS",
): { updatedSave: AgentCareerSave; message: string } {
  const staff = [...(save.staff || [])];
  const idx = staff.findIndex((s) => s.id === staffId);
  if (idx < 0) return { updatedSave: save, message: "Employee not found." };

  const member = staff[idx];
  if (action === "DISMISS") {
    staff.splice(idx, 1);
    return {
      updatedSave: { ...save, staff },
      message: `${member.name} has departed ${save.agent.agencyName}.`,
    };
  }

  const promoted: AgencyStaffMember = {
    ...member,
    experience: Math.min(98, (member.experience || 65) + 6),
    monthlySalary: Math.round((member.monthlySalary || 3000) * 1.22),
    morale: Math.min(100, (member.morale || 75) + 12),
  };
  staff[idx] = promoted;
  return {
    updatedSave: recordAgentCareerHistory({ ...save, staff }, {
      category: "STAFF_HIRED",
      title: `Promoted ${member.name}`,
      detail: `Raised experience to ${promoted.experience} and salary to €${promoted.monthlySalary.toLocaleString()}/mo.`,
    }),
    message: `Promoted ${member.name} (+6 Experience, €${promoted.monthlySalary.toLocaleString()}/mo).`,
  };
}

// ============================================================================
// 8. PHASE 2: ACCURATE OVERHEAD, PROSPECTS, OBLIGATIONS, 30-DAY LOOP & REVIEW
// ============================================================================

export function computeAccurateMonthlyAgencyExpenses(save: AgentCareerSave): number {
  return computeSharedMonthlyAgencyExpenses(save);
}

export function recordAgentCareerHistory(
  save: AgentCareerSave,
  entry: Omit<AgentCareerHistoryEntry, "id" | "date"> & { date?: string },
): AgentCareerSave {
  const date = entry.date || save.dateString || `${save.currentDay || 1} September ${save.currentYear || 2026}`;
  const fullEntry: AgentCareerHistoryEntry = {
    id: `ahist_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    date,
    category: entry.category,
    title: entry.title,
    detail: entry.detail,
    amountEur: entry.amountEur,
  };
  return {
    ...save,
    careerHistoryLog: [fullEntry, ...(save.careerHistoryLog || [])].slice(0, 120),
  };
}

export function toggleProspectWatchlist(
  save: AgentCareerSave,
  playerId: string,
): { updatedSave: AgentCareerSave; added: boolean } {
  const current = save.prospectWatchlistIds || [];
  const exists = current.includes(playerId);
  const nextIds = exists ? current.filter((id) => id !== playerId) : [playerId, ...current].slice(0, 60);
  const nextSave: AgentCareerSave = {
    ...save,
    prospectWatchlistIds: nextIds,
  };
  nextSave.firstDayState = buildAgentFirstDayState(nextSave);
  return { updatedSave: nextSave, added: !exists };
}

function createInitialClientObligation(
  client: AgentClient,
  marketPlayer: DiscoverableMarketPlayer,
  dateLabel: string,
): AgentClientObligation {
  if (marketPlayer.clubSituation === "BENCHED_FRUSTRATED" || marketPlayer.clubSituation === "TRANSFER_LISTED") {
    return {
      id: makeUniqueId(`ob_${client.id}`),
      clientId: client.id,
      clientName: client.name,
      clubName: client.club.name,
      type: marketPlayer.age <= 22 ? "LOAN_MOVE" : "TRANSFER_MOVE",
      title: `Secure first-team minutes for ${client.name}`,
      description: `${client.name} signed expecting proactive club outreach for a ${marketPlayer.age <= 22 ? "loan or permanent" : "transfer"} move where regular starts are realistic.`,
      createdDate: dateLabel,
      dueInDays: 25,
      status: "ACTIVE",
    };
  }
  if (marketPlayer.contractYearsLeft <= 1) {
    return {
      id: makeUniqueId(`ob_${client.id}`),
      clientId: client.id,
      clientName: client.name,
      clubName: client.club.name,
      type: "CONTRACT_RENEWAL",
      title: `Resolve expiring contract for ${client.name}`,
      description: `${client.name} is entering the final 12 months at ${client.club.name}. Negotiate a stronger renewal or sound out free-transfer suitors.`,
      createdDate: dateLabel,
      dueInDays: 24,
      status: "ACTIVE",
    };
  }
  return {
    id: makeUniqueId(`ob_${client.id}`),
    clientId: client.id,
    clientName: client.name,
    clubName: client.club.name,
    type: "PLAYING_TIME",
    title: `Deliver career roadmap for ${client.name}`,
    description: `Monitor ${client.name}'s standing at ${client.club.name} and explore realistic step-up interest from suitable clubs.`,
    createdDate: dateLabel,
    dueInDays: 28,
    status: "ACTIVE",
  };
}

function generateTailoredClubRequestForClient(
  save: AgentCareerSave,
  client: AgentClient,
): ClubClientProposalRequest | null {
  const clientTier = client.club?.tier || 2;
  const targetClubs = CLUBS.filter(
    (c) =>
      c.name.toLowerCase() !== client.club.name.toLowerCase() &&
      Math.abs((c.tier || 2) - clientTier) <= 1,
  );
  if (targetClubs.length === 0) return null;
  const seed = deterministicHash(`${client.id}_${client.name}_${save.currentYear}`);
  const picked = targetClubs[seed % targetClubs.length];
  const div = picked.tier || 2;
  const minOvr = Math.max(55, client.ovr - 2);
  const maxBudgetM = Number(Math.max(0.5, client.marketValue * 1.4 + 0.6).toFixed(1));
  const maxWageK = Math.max(3, Math.round(client.salary * 1.35 + 2));
  const dealPref: ClubClientProposalRequest["dealPreference"] =
    client.age <= 21
      ? "LOAN"
      : client.contract.yearsLeft <= 1
        ? "FREE_OR_BARGAIN"
        : "PERMANENT";
  const director = `${["Marco", "Claire", "Stefan", "David", "Luis", "Hannah"][seed % 6]} ${DIRECTOR_SURNAMES[(seed + 2) % DIRECTOR_SURNAMES.length]}`;

  return {
    id: `req_tailored_${client.id}_${picked.name.toLowerCase().replace(/[^a-z0-9]/g, "_")}`,
    date: save.dateString || `${save.currentDay || 1} September ${save.currentYear}`,
    clubName: picked.name,
    league: picked.league || "Domestic League",
    divisionLevel: div,
    contactName: director,
    contactRole: div === 1 ? "Sporting Director" : "Head of Recruitment",
    positionNeeded: client.position,
    preferredAgeMax: Math.max(24, client.age + 3),
    minOvrExpected: minOvr,
    maxBudgetM,
    maxWeeklyWageK: maxWageK,
    dealPreference: dealPref,
    brief: `${picked.name} (${picked.league}) contacted your desk after seeing you represent ${client.name}. Seeking a ${client.position} (${minOvr}+ OVR, up to €${maxBudgetM}M) via ${dealPref.replace(/_/g, " ").toLowerCase()} deal.`,
    status: "OPEN",
  };
}

export function resolveAgentPendingDecision(
  save: AgentCareerSave,
  decisionId: string,
  optionId: string,
): { updatedSave: AgentCareerSave; message: string } {
  const decisions = [...(save.pendingAgentDecisions || [])];
  const idx = decisions.findIndex((d) => d.id === decisionId);
  if (idx < 0) return { updatedSave: save, message: "Decision no longer active." };

  const dec = { ...decisions[idx] };
  if (dec.resolved) return { updatedSave: save, message: "Already resolved." };

  const opt = dec.options.find((o) => o.id === optionId) || dec.options[0];
  let nextSave: AgentCareerSave = { ...save };
  let resolutionNote = `Chose "${opt.label}".`;

  if (dec.category === "CLIENT_REQUEST" && dec.clientId) {
    const client = (nextSave.clients || []).find((c) => c.id === dec.clientId);
    if (client) {
      const proactive = optionId === "proactive" || optionId === "open_talks";
      nextSave.clients = nextSave.clients.map((c) =>
        c.id === client.id
          ? {
              ...c,
              trustWithAgent: Math.max(10, Math.min(100, c.trustWithAgent + (proactive ? 6 : -3))),
              happiness: Math.max(15, Math.min(100, c.happiness + (proactive ? 7 : -2))),
            }
          : c,
      );
      if (proactive) {
        const req = generateTailoredClubRequestForClient(nextSave, client);
        if (req) {
          nextSave.clubProposalRequests = [
            req,
            ...(nextSave.clubProposalRequests || []).filter((r) => r.id !== req.id),
          ].slice(0, 8);
          resolutionNote = `Backed ${client.name} proactively (+6 Trust) and lined up an opportunity with ${req.clubName}.`;
        } else {
          resolutionNote = `Backed ${client.name}'s request proactively (+6 Trust, +7 Happiness).`;
        }
      } else {
        resolutionNote = `Advised ${client.name} to stay patient and focus on form (-3 Trust, keeps club relations steady).`;
      }
    }
  } else if (dec.category === "CLUB_INQUIRY" && dec.clubName) {
    if (optionId === "engage") {
      nextSave.agent = {
        ...nextSave.agent,
        reputation: Math.min(99, nextSave.agent.reputation + 1),
        clubRelationships: {
          ...(nextSave.agent.clubRelationships || {}),
          [dec.clubName]: Math.min(100, ((nextSave.agent.clubRelationships || {})[dec.clubName] || 50) + 8),
        },
      };
      resolutionNote = `Opened formal channel with ${dec.clubName} (+8 Club Relationship, +1 Reputation). Review their brief in Transfers & Proposals.`;
    } else {
      resolutionNote = `Politely logged ${dec.clubName}'s inquiry for later in the window.`;
    }
  } else if (dec.category === "CONTACT_REFERRAL" && dec.playerId) {
    if (optionId === "watchlist") {
      const res = toggleProspectWatchlist(nextSave, dec.playerId);
      nextSave = res.updatedSave;
      resolutionNote = `Added referred footballer to your Prospect Watchlist in Player Market.`;
    } else {
      resolutionNote = `Thanked your contact and passed on the introduction for now.`;
    }
  } else if (dec.category === "PROSPECT_INQUIRY") {
    if (optionId === "send_dossier") {
      nextSave.agent = {
        ...nextSave.agent,
        reputation: Math.min(99, nextSave.agent.reputation + 1),
      };
      if (dec.playerId && !(nextSave.prospectWatchlistIds || []).includes(dec.playerId)) {
        nextSave.prospectWatchlistIds = [dec.playerId, ...(nextSave.prospectWatchlistIds || [])];
      }
      resolutionNote = `Shared ${nextSave.agent.agencyName}'s credentials and shortlisted the player (+1 Reputation).`;
    } else {
      resolutionNote = `Kept inquiry on file without committing agency resources.`;
    }
  } else if (dec.category === "FINANCIAL_PRESSURE") {
    if (optionId === "trim_spend" && nextSave.startingFinanceBreakdown) {
      const cut = Math.round((nextSave.startingFinanceBreakdown.monthlyMarketingCosts || 450) * 0.25);
      nextSave.startingFinanceBreakdown = {
        ...nextSave.startingFinanceBreakdown,
        monthlyMarketingCosts: Math.max(150, nextSave.startingFinanceBreakdown.monthlyMarketingCosts - cut),
      };
      resolutionNote = `Trimmed monthly marketing overhead by €${cut.toLocaleString()}/month to extend runway.`;
    } else {
      resolutionNote = `Maintained current marketing spend to protect agency visibility.`;
    }
  }

  dec.resolved = true;
  dec.chosenOptionId = opt.id;
  dec.resolutionNote = resolutionNote;
  decisions[idx] = dec;
  nextSave.pendingAgentDecisions = decisions;
  nextSave.firstDayState = buildAgentFirstDayState(nextSave);
  nextSave = recordAgentCareerHistory(nextSave, {
    category: "DECISION",
    title: dec.title,
    detail: resolutionNote,
  });

  return { updatedSave: nextSave, message: resolutionNote };
}

export function generateAgentMonthlyEvaluation(save: AgentCareerSave): AgentCareerSave {
  const existingCount = (save.monthlyEvaluations || []).length;
  const monthIndex = existingCount + 1;
  const dateLabel = save.dateString || `${save.currentDay || 1} October ${save.currentYear || 2026}`;
  const activeClients = (save.clients || []).filter((c) => c.status === "ACTIVE");
  const stats = save.approachStats || { total: 0, accepted: 0, countered: 0, rejected: 0, ignored: 0 };
  const monthlyExpenses = computeAccurateMonthlyAgencyExpenses(save);
  const commissionsEarned = save.agent.careerStats?.totalCommissionsEarned || 0;
  const activeNegs =
    (save.twoStageDeals || []).filter((d) => d.phase === "CLUB_TO_CLUB" || d.phase === "PLAYER_CONTRACT").length +
    (save.activeAcquisitionMeetings || []).filter(
      (m) => m.stage !== "ACCEPTED" && m.stage !== "REJECTED" && m.stage !== "IGNORED",
    ).length;
  const avgSatisfaction =
    activeClients.length > 0
      ? Math.round(activeClients.reduce((acc, c) => acc + (c.happiness || 65), 0) / activeClients.length)
      : 0;
  const spec = NEW_AGENCY_EXPERIENCE_SPECS[save.agent.experienceLevel || "BEGINNER"] || NEW_AGENCY_EXPERIENCE_SPECS.BEGINNER;
  const repBefore = spec.startingReputation;
  const repAfter = save.agent.reputation;

  const score =
    (activeClients.length >= 2 ? 40 : activeClients.length === 1 ? 26 : 0) +
    (commissionsEarned > 0 ? 30 : activeNegs > 0 ? 15 : 0) +
    (save.agent.funds >= monthlyExpenses * 3 ? 20 : save.agent.funds >= monthlyExpenses ? 12 : 4) +
    (avgSatisfaction >= 70 ? 10 : activeClients.length > 0 ? 5 : 0);

  const grade: AgentMonthlyEvaluation["grade"] =
    score >= 80 ? "A" : score >= 58 ? "B" : score >= 35 ? "C" : "D";

  const upcomingOpportunities: string[] = [];
  const openReqs = (save.clubProposalRequests || []).filter((r) => r.status === "OPEN");
  if (openReqs.length > 0) {
    upcomingOpportunities.push(
      `${openReqs.length} open club recruitment brief${openReqs.length > 1 ? "s" : ""} (including ${openReqs[0].clubName} seeking a ${openReqs[0].positionNeeded}).`,
    );
  }
  const expiringClient = activeClients.find((c) => (c.contract?.yearsLeft ?? 2) <= 1);
  if (expiringClient) {
    upcomingOpportunities.push(
      `${expiringClient.name}'s expiring contract at ${expiringClient.club.name} creates immediate renewal/transfer leverage.`,
    );
  }
  if ((save.prospectWatchlistIds || []).length > 0) {
    upcomingOpportunities.push(
      `${save.prospectWatchlistIds!.length} shortlisted player${save.prospectWatchlistIds!.length > 1 ? "s" : ""} ready for approach in Player Market.`,
    );
  }
  if (upcomingOpportunities.length === 0) {
    upcomingOpportunities.push(
      "Explore lower-division and unrepresented rosters in Player Market to add fresh commission potential.",
    );
  }

  const nextClientGoal = Math.max(activeClients.length + 1, 2);
  const nextMonthObjectives: AgentFirstDayObjective[] = [
    {
      id: `obj_m${monthIndex + 1}_roster`,
      title: `Grow agency roster to ${nextClientGoal} active clients`,
      description: "Convert shortlisted prospects and maintain client satisfaction above 70%.",
      completed: activeClients.length >= nextClientGoal,
      rewardText: "Strengthens agency stage progression & recurring commission flow",
    },
    {
      id: `obj_m${monthIndex + 1}_deal`,
      title: commissionsEarned > 0 ? "Complete another transfer or renewal deal" : "Close your agency's first commission deal",
      description: `Generate transfer or contract brokerage fees to stay ahead of €${monthlyExpenses.toLocaleString()}/month overhead.`,
      completed: false,
      rewardText: "Builds working capital and club sporting-director trust",
    },
    {
      id: `obj_m${monthIndex + 1}_network`,
      title: "Convert an open club request into formal talks",
      description: "Match a client to an inbound club brief in Transfers & Proposals.",
      completed: false,
      rewardText: "+6 Club Relationship & direct two-stage negotiation",
    },
  ];

  const evalItem: AgentMonthlyEvaluation = {
    id: makeUniqueId(`amev_m${monthIndex}`),
    monthIndex,
    date: dateLabel,
    daysElapsed: save.daysAdvanced || 30,
    clientsSigned: activeClients.length,
    successfulApproaches: stats.accepted,
    failedApproaches: stats.rejected,
    ignoredApproaches: stats.ignored,
    currentBalance: save.agent.funds,
    monthlyExpenses,
    commissionsEarned,
    reputationBefore: repBefore,
    reputationAfter: repAfter,
    activeNegotiationsCount: activeNegs,
    avgClientSatisfaction: avgSatisfaction,
    upcomingOpportunities,
    grade,
    summary:
      activeClients.length === 0
        ? `Month ${monthIndex} closed without a signed client while operating expenses reduced reserves to €${save.agent.funds.toLocaleString()}. Prioritize realistic unrepresented targets immediately.`
        : commissionsEarned > 0
          ? `Strong opening month for ${save.agent.agencyName}: ${activeClients.length} client${activeClients.length > 1 ? "s" : ""} signed and €${commissionsEarned.toLocaleString()} earned in brokerage commissions.`
          : `Solid foundation: ${activeClients.length} client${activeClients.length > 1 ? "s" : ""} signed on the roster. Turning client interest into a completed contract or transfer deal is now the priority.`,
    nextMonthObjectives,
    acknowledged: false,
  };

  const updated: AgentCareerSave = {
    ...save,
    monthlyEvaluations: [evalItem, ...(save.monthlyEvaluations || [])],
    pendingMonthlyEvaluationId: evalItem.id,
    inboxMessages: [
      {
        id: makeUniqueId(`msg_mrev_${monthIndex}`),
        date: dateLabel,
        sender: `${save.agent.agencyName} Finance & Operations`,
        category: "FINANCE" as const,
        subject: `Month ${monthIndex} Agency Progress Review (Grade ${grade})`,
        body: `${evalItem.summary}\n\nBalance: €${evalItem.currentBalance.toLocaleString()} · Monthly Burn: €${monthlyExpenses.toLocaleString()}/mo · Clients: ${activeClients.length} · Reputation: ${repAfter}`,
        priority: "URGENT" as const,
        isRead: false,
      },
      ...(save.inboxMessages || []),
    ],
  };

  return recordAgentCareerHistory(updated, {
    category: "MONTHLY_REVIEW",
    title: `Month ${monthIndex} Agency Progress Review — Grade ${grade}`,
    detail: evalItem.summary,
    amountEur: commissionsEarned > 0 ? commissionsEarned : undefined,
  });
}

export function acknowledgeAgentMonthlyEvaluation(
  save: AgentCareerSave,
  evalId: string,
): AgentCareerSave {
  const evalItem = (save.monthlyEvaluations || []).find((e) => e.id === evalId);
  const updatedEvaluations = (save.monthlyEvaluations || []).map((e) =>
    e.id === evalId ? { ...e, acknowledged: true } : e,
  );
  const nextFirstDay: AgentFirstDayState = {
    ...(save.firstDayState || buildAgentFirstDayState(save)),
    objectives: evalItem?.nextMonthObjectives || save.firstDayState?.objectives || [],
  };
  return {
    ...save,
    monthlyEvaluations: updatedEvaluations,
    pendingMonthlyEvaluationId:
      save.pendingMonthlyEvaluationId === evalId ? null : save.pendingMonthlyEvaluationId,
    firstDayState: nextFirstDay,
  };
}

export function runAgentDailyOperationsTick(
  save: AgentCareerSave,
  prevDaysAdvanced: number,
): { updatedState: AgentCareerSave; notifications: string[]; pausedForDecision: boolean; pauseReason?: string } {
  let next = { ...save };
  const notifications: string[] = [];
  let pausedForDecision = false;
  let pauseReason: string | undefined;

  const daysNow = next.daysAdvanced || 0;
  const dateLabel = next.dateString || `${next.currentDay || 1} September ${next.currentYear || 2026}`;
  const activeClients = (next.clients || []).filter((c) => c.status === "ACTIVE");
  const existingDecisionIds = new Set((next.pendingAgentDecisions || []).map((d) => d.id));

  // 1. Tick active client obligations
  if (next.clientObligations && next.clientObligations.length > 0) {
    const deltaDays = Math.max(1, daysNow - prevDaysAdvanced);
    next.clientObligations = next.clientObligations.map((ob) => {
      if (ob.status !== "ACTIVE") return ob;
      const rem = ob.dueInDays - deltaDays;
      if (rem <= 0) {
        return { ...ob, dueInDays: 0, status: "OVERDUE" as const };
      }
      return { ...ob, dueInDays: rem };
    });
  }

  // 2. Grounded contextual events during the first 30 days
  const crossedDay = (milestoneDay: number) => prevDaysAdvanced < milestoneDay && daysNow >= milestoneDay;

  // Day 5: Network contact introduces a real database player
  if (crossedDay(5) && !existingDecisionIds.has("dec_d5_referral")) {
    const market = buildDiscoverablePlayerMarket(next, { onlyRealisticForAgency: true, limit: 15 });
    const referralPlayer = market.find((p) => p.representationStatus === "UNREPRESENTED") || market[0];
    if (referralPlayer) {
      const contactName = (next.networkContacts || [])[0]?.name || "Regional Scout Contact";
      const dec: AgentPendingDecision = {
        id: "dec_d5_referral",
        date: dateLabel,
        category: "CONTACT_REFERRAL",
        title: `Contact Tip: ${referralPlayer.name} (${referralPlayer.clubName})`,
        summary: `${contactName} called your desk about ${referralPlayer.name} (${referralPlayer.position}, ${referralPlayer.age}y, ${referralPlayer.ovr} OVR) at ${referralPlayer.clubName} (${referralPlayer.league}). He is currently ${referralPlayer.representationStatus.replace(/_/g, " ").toLowerCase()} and open to meeting a hungry agency.`,
        playerId: referralPlayer.id,
        clubName: referralPlayer.clubName,
        resolved: false,
        options: [
          {
            id: "watchlist",
            label: "Add to Prospect Watchlist",
            detail: "Shortlist the player in Player Market so you can inspect and approach them.",
            effectTag: "+Prospect",
          },
          {
            id: "pass",
            label: "Pass for Now",
            detail: "Thank your contact and focus on your current targets.",
            effectTag: "No Cost",
          },
        ],
      };
      next.pendingAgentDecisions = [dec, ...(next.pendingAgentDecisions || [])];
      notifications.push(`Network tip: ${contactName} recommended ${referralPlayer.name} (${referralPlayer.clubName}).`);
      pausedForDecision = true;
      pauseReason = dec.title;
    }
  }

  // Day 11: Either a client request (if client signed) OR a prospect asking about agency reputation
  if (crossedDay(11) && !existingDecisionIds.has("dec_d11_mid")) {
    if (activeClients.length > 0) {
      const client = activeClients[0];
      const dec: AgentPendingDecision = {
        id: "dec_d11_mid",
        date: dateLabel,
        category: "CLIENT_REQUEST",
        title: `${client.name} Requests Career Check-In`,
        summary: `${client.name} (${client.position}, ${client.club.name}) reached out asking whether you are actively sounding out clubs for improved minutes or a stronger contract package.`,
        clientId: client.id,
        clubName: client.club.name,
        resolved: false,
        options: [
          {
            id: "proactive",
            label: "Circulate Profile to Clubs",
            detail: "Proactively pitch him to matching clubs and generate a fresh club brief.",
            effectTag: "+6 Trust · Club Brief",
          },
          {
            id: "patient",
            label: "Advise Patience at Current Club",
            detail: "Ask him to build form at his current club before pushing for a move.",
            effectTag: "-3 Trust · Low Risk",
          },
        ],
      };
      next.pendingAgentDecisions = [dec, ...(next.pendingAgentDecisions || [])];
      notifications.push(`${client.name} asked for an update on their transfer/contract strategy.`);
      pausedForDecision = true;
      pauseReason = dec.title;
    } else {
      const market = buildDiscoverablePlayerMarket(next, { onlyRealisticForAgency: true, limit: 12 });
      const prospect = market[1] || market[0];
      if (prospect) {
        const dec: AgentPendingDecision = {
          id: "dec_d11_mid",
          date: dateLabel,
          category: "PROSPECT_INQUIRY",
          title: `Market Inquiry: ${prospect.name} Asks About Your Agency`,
          summary: `${prospect.name} (${prospect.position}, ${prospect.age}y at ${prospect.clubName}) heard ${next.agent.agencyName} recently opened and asked for your agency credentials before deciding whether to take a meeting.`,
          playerId: prospect.id,
          clubName: prospect.clubName,
          resolved: false,
          options: [
            {
              id: "send_dossier",
              label: "Send Agency Presentation & Shortlist",
              detail: "Share your strategy deck and add him directly to your Prospect Watchlist.",
              effectTag: "+1 Rep · Shortlisted",
            },
            {
              id: "defer",
              label: "Acknowledge & Defer",
              detail: "Keep his details on file without pitching yet.",
              effectTag: "Neutral",
            },
          ],
        };
        next.pendingAgentDecisions = [dec, ...(next.pendingAgentDecisions || [])];
        notifications.push(`${prospect.name} (${prospect.clubName}) inquired about ${next.agent.agencyName}.`);
        pausedForDecision = true;
        pauseReason = dec.title;
      }
    }
  }

  // Day 19: Club inquiry on a client OR operating-budget review
  if (crossedDay(19) && !existingDecisionIds.has("dec_d19_club_or_budget")) {
    if (activeClients.length > 0) {
      const client = activeClients[0];
      const req = generateTailoredClubRequestForClient(next, client);
      if (req) {
        next.clubProposalRequests = [
          req,
          ...(next.clubProposalRequests || []).filter((r) => r.id !== req.id),
        ].slice(0, 8);
        const dec: AgentPendingDecision = {
          id: "dec_d19_club_or_budget",
          date: dateLabel,
          category: "CLUB_INQUIRY",
          title: `Club Inquiry: ${req.clubName} Interested in a ${req.positionNeeded}`,
          summary: `${req.contactName} (${req.contactRole} at ${req.clubName}, ${req.league}) inquired about your representation roster, specifically noting interest in profiles like ${client.name} (budget up to €${req.maxBudgetM}M).`,
          clientId: client.id,
          clubName: req.clubName,
          resolved: false,
          options: [
            {
              id: "engage",
              label: "Open Direct Club Channel",
              detail: "Build relationship with the sporting director and review the brief in Transfers.",
              effectTag: "+8 Club Rel · +1 Rep",
            },
            {
              id: "log",
              label: "Log for Later Window",
              detail: "Keep the inquiry on file without immediate commitment.",
              effectTag: "Neutral",
            },
          ],
        };
        next.pendingAgentDecisions = [dec, ...(next.pendingAgentDecisions || [])];
        notifications.push(`Club inquiry: ${req.clubName} expressed interest in a ${req.positionNeeded}.`);
        pausedForDecision = true;
        pauseReason = dec.title;
      }
    } else {
      const monthlyBurn = computeAccurateMonthlyAgencyExpenses(next);
      const dec: AgentPendingDecision = {
        id: "dec_d19_club_or_budget",
        date: dateLabel,
        category: "FINANCIAL_PRESSURE",
        title: "First-Month Cash Runway Check",
        summary: `With 0 clients signed after 19 days and monthly overhead at €${monthlyBurn.toLocaleString()}/month, your accountant flagged marketing spend for review.`,
        resolved: false,
        options: [
          {
            id: "trim_spend",
            label: "Trim Marketing Costs (-25%)",
            detail: "Reduce monthly marketing spend to stretch your startup runway.",
            effectTag: "Lower Burn",
          },
          {
            id: "hold_spend",
            label: "Maintain Visibility Spend",
            detail: "Keep current budget to sustain agency outreach momentum.",
            effectTag: "Keep Reach",
          },
        ],
      };
      next.pendingAgentDecisions = [dec, ...(next.pendingAgentDecisions || [])];
      notifications.push("Operations alert: Review your first-month agency cash runway.");
      pausedForDecision = true;
      pauseReason = dec.title;
    }
  }

  // 3. Automatic Month-1 (Day 30) Agency Evaluation
  const expectedMonths = Math.floor(daysNow / 30);
  const completedMonths = (next.monthlyEvaluations || []).length;
  if (expectedMonths > completedMonths && daysNow >= 30) {
    next = generateAgentMonthlyEvaluation(next);
    notifications.push(`Month ${expectedMonths} Agency Progress Review is ready for review.`);
    pausedForDecision = true;
    pauseReason = `Month ${expectedMonths} Agency Progress Review ready`;
  }

  next.agencyStage = computeAgencyStage(next);
  next = tickAgentPhase3Ecosystem(next, prevDaysAdvanced);
  next.firstDayState = buildAgentFirstDayState(next);

  return { updatedState: next, notifications, pausedForDecision, pauseReason };
}

export function advanceAgentTimeWithRework(
  save: AgentCareerSave,
  daysToAdvance: number,
): { updatedState: AgentCareerSave; notifications: string[] } {
  const prevDays = save.daysAdvanced || 0;
  const base = advanceAgentTime(save, daysToAdvance, { deferPersist: true, deferWorldSync: true });
  const daily = runAgentDailyOperationsTick(base.updatedState, prevDays);
  const cappedState: AgentCareerSave = {
    ...daily.updatedState,
    inboxMessages: (daily.updatedState.inboxMessages || []).slice(0, 80),
  };
  return {
    updatedState: syncAgentSaveFromSharedWorld(cappedState, { deferPersist: false }),
    notifications: [...base.notifications, ...daily.notifications],
  };
}

export function advanceToNextAgentEventWithRework(
  save: AgentCareerSave,
  maxDays = 14,
): {
  updatedState: AgentCareerSave;
  notifications: string[];
  daysSkipped: number;
  stopReason: string;
  targetTab?: "INBOX" | "CLIENTS" | "TRANSFERS" | "SCOUTING" | "MATCHES" | "DASHBOARD";
} {
  let curr = save;
  const allNotifications: string[] = [];
  let daysSkipped = 0;
  let stopReason = `Advanced ${maxDays} days with no urgent interruptions.`;
  let targetTab: "INBOX" | "CLIENTS" | "TRANSFERS" | "SCOUTING" | "MATCHES" | "DASHBOARD" | undefined;

  for (let i = 0; i < maxDays; i++) {
    const prevDays = curr.daysAdvanced || 0;
    const step = advanceToNextAgentEvent(curr, 1, { deferPersist: true, deferWorldSync: true });
    const daily = runAgentDailyOperationsTick(step.updatedState, prevDays);
    curr = daily.updatedState;
    daysSkipped += step.daysSkipped;
    allNotifications.push(...step.notifications, ...daily.notifications);

    if (daily.pausedForDecision) {
      stopReason = daily.pauseReason || "An agency business decision requires your attention.";
      targetTab = "DASHBOARD";
      break;
    }
    if (step.targetTab) {
      stopReason = step.stopReason;
      targetTab = step.targetTab;
      break;
    }
  }

  curr = syncAgentSaveFromSharedWorld(
    {
      ...curr,
      inboxMessages: (curr.inboxMessages || []).slice(0, 80),
    },
    { deferPersist: false },
  );

  return { updatedState: curr, notifications: allNotifications, daysSkipped, stopReason, targetTab };
}
