/**
 * AgentPhase3Engine.ts
 *
 * Deep Phase 3 simulation systems for Agent Career:
 * - Competing agencies & rival individual agents (real DB clubs/players, zero duplicates)
 * - Strictly cause-driven 7-metric Client Loyalty & Retention
 * - 10-Stage Major Transfer lifecycle with destination evaluation & competing offers
 * - 9-Factor Dynamic Reputation Breakdown & 10 Gameplay-Earned Agency Milestones
 * - Post-Day-30 ongoing contextual events & realistic setback recovery path
 */

import { makeUniqueId } from "../utils/uniqueId";
import {
  AgencyMilestoneItem,
  AgencyMilestoneKey,
  AgencyStage,
  AgentCareerSave,
  AgentClient,
  AgentClientObligation,
  AgentPendingDecision,
  AgentRecoveryPlan,
  ClientExpectationFocus,
  CompetingAgencyProfile,
  CompetingTransferOffer,
  DestinationEvaluation,
  MajorTransferStage,
  ReputationFactorBreakdown,
  RivalIndividualAgent,
  RivalMarketThreat,
  TwoStageTransferDeal,
} from "../types/agentCareer";
import { CharacterMemoryEntry, IndustryPersonality } from "../types/industryCharacters";
import { CLUBS } from "../data/db";
import { SEPTEMBER_2026_ROSTER } from "../data/september2026Roster";
import {
  ALL_INDUSTRY_PERSONALITIES,
  appendCharacterMemory,
  evaluatePersonalityPersuasion,
  INDUSTRY_PERSONALITIES,
} from "./IndustryCharactersEngine";
import {
  hydrateAgentPhase4State,
  tickAgentStaffDelegation,
  tickCompetingAgenciesAndAwards,
} from "./AgentPhase4Engine";

function hashStr(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

const COMPETING_AGENCY_TEMPLATES: Array<{
  id: string;
  name: string;
  hqCity: string;
  hqCountry: string;
  regions: string[];
  tier: AgencyStage;
  reputation: number;
  financialStrengthM: number;
  employees: number;
  specialisations: string[];
  history: string[];
}> = [
  {
    id: "ag_stellar_global",
    name: "Apex Global Representation",
    hqCity: "London",
    hqCountry: "England",
    regions: ["Europe", "South America"],
    tier: "MAJOR_INTERNATIONAL",
    reputation: 91,
    financialStrengthM: 48,
    employees: 34,
    specialisations: ["Premier League Transfers", "Elite Image Rights", "Mega-Deal Structuring"],
    history: [
      "Brokered multiple €60M+ cross-border Premier League & La Liga transfers",
      "Maintains permanent legal & commercial desks in London and Madrid",
    ],
  },
  {
    id: "ag_mediterraneo",
    name: "Mediterraneo Talent Group",
    hqCity: "Milan",
    hqCountry: "Italy",
    regions: ["Europe", "South America"],
    tier: "RECOGNIZED_INTERNATIONAL",
    reputation: 79,
    financialStrengthM: 22,
    employees: 18,
    specialisations: ["Serie A & La Liga Pathways", "South American Imports", "Contract Renewals"],
    history: [
      "Built strong bridge between Buenos Aires/São Paulo academies and Serie A",
      "High renewal retention among starting internationals",
    ],
  },
  {
    id: "ag_rhein_athletic",
    name: "Rhein Sports Management",
    hqCity: "Munich",
    hqCountry: "Germany",
    regions: ["Europe"],
    tier: "ESTABLISHED_DOMESTIC",
    reputation: 68,
    financialStrengthM: 11.5,
    employees: 11,
    specialisations: ["Bundesliga Pathways", "Tactical Placement", "U21 Development"],
    history: [
      "Known for disciplined wage progression and Bundesliga loan pipelines",
      "Strong sporting director ties across Germany, Austria, and Switzerland",
    ],
  },
  {
    id: "ag_atlantique_pro",
    name: "Atlantique Pro Players",
    hqCity: "Paris",
    hqCountry: "France",
    regions: ["Europe", "Africa"],
    tier: "RECOGNIZED_INTERNATIONAL",
    reputation: 74,
    financialStrengthM: 16.5,
    employees: 15,
    specialisations: ["Ligue 1 Emerging Stars", "West African Scouting", "Development Loans"],
    history: [
      "Dominant presence in French & Belgian top-flight youth pipelines",
      "Converted multiple Ligue 2 signings into top-five league starters",
    ],
  },
  {
    id: "ag_iberica_nexus",
    name: "Ibérica Football Partners",
    hqCity: "Lisbon",
    hqCountry: "Portugal",
    regions: ["Europe", "South America"],
    tier: "ESTABLISHED_DOMESTIC",
    reputation: 62,
    financialStrengthM: 7.4,
    employees: 8,
    specialisations: ["Liga Portugal Bridge", "Release Clause Strategy", "Brazilian Market"],
    history: [
      "Specializes in transitioning young South American prospects into European football",
    ],
  },
  {
    id: "ag_northern_bridge",
    name: "Northern Bridge Sports",
    hqCity: "Manchester",
    hqCountry: "England",
    regions: ["Europe"],
    tier: "SMALL_AGENCY",
    reputation: 38,
    financialStrengthM: 1.9,
    employees: 4,
    specialisations: ["EFL Lower Divisions", "Free Agent Placements", "Loan Minutes"],
    history: [
      "Agile boutique agency competing hard on lower commission fees for emerging pros",
    ],
  },
  {
    id: "ag_meridian_grassroots",
    name: "Meridian Grassroots Desk",
    hqCity: "Rotterdam",
    hqCountry: "Netherlands",
    regions: ["Europe"],
    tier: "STARTUP_AGENCY",
    reputation: 24,
    financialStrengthM: 0.7,
    employees: 2,
    specialisations: ["Eredivisie Youth", "Expiring Domestic Deals", "Hands-On Mentorship"],
    history: [
      "Newly expanded scouting-led representation firm chasing U21 academy graduates",
    ],
  },
];

const RIVAL_AGENT_SEEDS: Array<{
  id: string;
  name: string;
  agencyId: string;
  nationality: string;
  personality: IndustryPersonality;
  speciality: string;
  aggression: number;
  discount: number;
}> = [
  {
    id: "ra_vanderveld",
    name: "Henrik van der Veld",
    agencyId: "ag_stellar_global",
    nationality: "Netherlands",
    personality: "REPUTATION_CONSCIOUS",
    speciality: "High-stakes top-flight moves & image rights",
    aggression: 76,
    discount: 5,
  },
  {
    id: "ra_rossi",
    name: "Lorenzo Conti",
    agencyId: "ag_mediterraneo",
    nationality: "Italy",
    personality: "DIFFICULT_TO_NEGOTIATE",
    speciality: "Serie A director leverage & release clause structures",
    aggression: 72,
    discount: 6,
  },
  {
    id: "ra_weber",
    name: "Lukas Weber",
    agencyId: "ag_rhein_athletic",
    nationality: "Germany",
    personality: "DATA_DRIVEN",
    speciality: "Bundesliga analytics & tactical club matching",
    aggression: 58,
    discount: 6,
  },
  {
    id: "ra_diallo",
    name: "Moussa Diallo",
    agencyId: "ag_atlantique_pro",
    nationality: "France",
    personality: "AMBITIOUS",
    speciality: "Rapid upward transfers for U23 breakouts",
    aggression: 81,
    discount: 5,
  },
  {
    id: "ra_sousa",
    name: "Tiago Sousa",
    agencyId: "ag_iberica_nexus",
    nationality: "Portugal",
    personality: "RELATIONSHIP_ORIENTED",
    speciality: "Cross-border selling club relationships",
    aggression: 63,
    discount: 7,
  },
  {
    id: "ra_donnelly",
    name: "Callum Donnelly",
    agencyId: "ag_northern_bridge",
    nationality: "Scotland",
    personality: "FINANCIALLY_CAUTIOUS",
    speciality: "Undercutting commission fees in lower divisions",
    aggression: 69,
    discount: 4,
  },
  {
    id: "ra_janssen",
    name: "Bram Janssen",
    agencyId: "ag_meridian_grassroots",
    nationality: "Netherlands",
    personality: "YOUTH_FOCUSED",
    speciality: "Academy retention & domestic loan pathways",
    aggression: 52,
    discount: 5,
  },
  {
    id: "ra_morales",
    name: "Elena Morales",
    agencyId: "ag_mediterraneo",
    nationality: "Spain",
    personality: "LOYAL",
    speciality: "Long-term contract renewals & career stability",
    aggression: 46,
    discount: 7,
  },
];

export function buildCompetingAgenciesAndAgents(save: AgentCareerSave): {
  competingAgencies: CompetingAgencyProfile[];
  rivalIndividualAgents: RivalIndividualAgent[];
} {
  const userClientNames = new Set(
    (save.clients || []).map((c) => c.name.trim().toLowerCase()),
  );
  const roster = SEPTEMBER_2026_ROSTER.filter((p) => !userClientNames.has(p.name.trim().toLowerCase()));
  const topPool = [...roster].sort((a, b) => b.ovr - a.ovr);

  const competingAgencies: CompetingAgencyProfile[] = COMPETING_AGENCY_TEMPLATES.map((tpl, idx) => {
    const minOvr =
      tpl.tier === "MAJOR_INTERNATIONAL"
        ? 81
        : tpl.tier === "RECOGNIZED_INTERNATIONAL"
          ? 76
          : tpl.tier === "ESTABLISHED_DOMESTIC"
            ? 70
            : tpl.tier === "SMALL_AGENCY"
              ? 62
              : 54;
    const maxOvr =
      tpl.tier === "MAJOR_INTERNATIONAL"
        ? 99
        : tpl.tier === "RECOGNIZED_INTERNATIONAL"
          ? 85
          : tpl.tier === "ESTABLISHED_DOMESTIC"
            ? 79
            : tpl.tier === "SMALL_AGENCY"
              ? 73
              : 67;

    const matchingRoster = topPool.filter((p) => p.ovr >= minOvr && p.ovr <= maxOvr);
    const assignedRoster: typeof topPool = [];
    for (let i = 0; i < matchingRoster.length && assignedRoster.length < (tpl.employees > 12 ? 9 : 6); i++) {
      if ((i + idx) % COMPETING_AGENCY_TEMPLATES.length === idx || assignedRoster.length < 4) {
        assignedRoster.push(matchingRoster[(i * 7 + idx * 3) % matchingRoster.length]);
      }
    }
    const dedupIds = Array.from(new Set(assignedRoster.map((p) => p.name)));
    const assignedPlayers = dedupIds
      .map((pname) => matchingRoster.find((p) => p.name === pname))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));

    const avgOvr =
      assignedPlayers.length > 0
        ? Math.round(assignedPlayers.reduce((s, p) => s + p.ovr, 0) / assignedPlayers.length)
        : minOvr + 3;
    const totalVal = Number(
      assignedPlayers.reduce((s, p) => s + (p.marketValue || 2), 0).toFixed(1),
    );

    const matchingClubs = CLUBS.filter((c) => {
      if (tpl.tier === "MAJOR_INTERNATIONAL") return (c.tier || 2) === 1 && (c.reputation || 70) >= 82;
      if (tpl.tier === "RECOGNIZED_INTERNATIONAL") return (c.tier || 2) === 1;
      if (tpl.tier === "ESTABLISHED_DOMESTIC") return (c.tier || 2) <= 2;
      return (c.tier || 2) >= 2;
    });
    const clubRelationships = [0, 1, 2].map((ci) => {
      const club = matchingClubs[(idx * 5 + ci * 11) % Math.max(1, matchingClubs.length)] || CLUBS[0];
      return {
        clubName: club.name,
        strength: Math.min(95, 52 + Math.round(tpl.reputation * 0.42) - ci * 6),
      };
    });

    return {
      id: tpl.id,
      name: tpl.name,
      hqCity: tpl.hqCity,
      hqCountry: tpl.hqCountry,
      operatingRegions: tpl.regions,
      tier: tpl.tier,
      reputation: tpl.reputation,
      financialStrengthM: tpl.financialStrengthM,
      clientCount: assignedPlayers.length + Math.round(tpl.employees * 0.8),
      avgClientOvr: avgOvr,
      totalClientValueM: Math.max(2.5, totalVal),
      employeeCount: tpl.employees,
      specialisations: tpl.specialisations,
      clubRelationships,
      negotiationInfluence: Math.min(96, Math.round(tpl.reputation * 0.9 + tpl.employees * 0.4)),
      businessHistory: tpl.history,
      notableClientIds: dedupIds,
    };
  });

  const dateStr = save.dateString || "1 September 2026";
  const rivalIndividualAgents: RivalIndividualAgent[] = RIVAL_AGENT_SEEDS.map((seed, idx) => {
    const agency = competingAgencies.find((a) => a.id === seed.agencyId) || competingAgencies[0];
    const pursuits = (save.scoutedProspects || [])
      .filter((p) => (p.actualOvr || p.estimatedOvr) >= (agency.reputation >= 70 ? 70 : 58))
      .slice(idx % 3, (idx % 3) + 2)
      .map((p) => p.id);

    return {
      id: seed.id,
      name: seed.name,
      agencyId: agency.id,
      agencyName: agency.name,
      nationality: seed.nationality,
      personality: seed.personality,
      reputation: Math.min(96, Math.max(22, agency.reputation - 3 + (idx % 5))),
      speciality: seed.speciality,
      preferredRegions: agency.operatingRegions,
      aggression: seed.aggression,
      commissionDiscountPct: seed.discount,
      clubConnections: agency.clubRelationships.map((cr) => cr.clubName),
      relationshipWithUser: 50,
      memoryLog: [
        {
          id: `mem_init_${seed.id}`,
          date: dateStr,
          summary: `Active competitor from ${agency.name} specializing in ${seed.speciality}.`,
          sentiment: "NEUTRAL",
          category: "OPPORTUNITY",
        },
      ],
      activePursuitPlayerIds: pursuits,
    };
  });

  return { competingAgencies, rivalIndividualAgents };
}

// ============================================================================
// CAUSE-DRIVEN CLIENT LOYALTY & RETENTION
// ============================================================================

export function inferClientExpectationFocus(client: AgentClient): ClientExpectationFocus {
  if (client.happiness <= 48 || client.emotionalState === "Frustrated" || client.transferListed) {
    return "CLUB_EXIT";
  }
  if (client.age <= 22 && (client.contract.squadRole === "Prospect" || client.contract.squadRole === "Rotation")) {
    return "REGULAR_MINUTES";
  }
  if (client.age >= 30) {
    return "CAREER_STABILITY";
  }
  if ((client.ovr >= 76 && (client.club.tier || 2) >= 2) || (client.personalityTraits?.ambition || 65) >= 78) {
    return "BIGGER_CLUB";
  }
  return "LUCRATIVE_CONTRACT";
}

export function computeClientLoyaltyAndRetention(
  client: AgentClient,
  currentDay: number,
  obligations: AgentClientObligation[],
): AgentClient {
  const focus = inferClientExpectationFocus(client);
  const lastContact = client.lastContactDay ?? 0;
  const daysSinceContact = Math.max(0, currentDay - lastContact);
  const clientObs = obligations.filter((o) => o.clientId === client.id);
  const overdueCount = clientObs.filter((o) => o.status === "OVERDUE").length;
  const fulfilledCount = clientObs.filter((o) => o.status === "FULFILLED").length;

  const expectedFairWageK = Math.max(
    2,
    Math.round(Math.pow(Math.max(1, client.ovr - 54), 1.65) * 0.45),
  );
  const actualWageK = client.contract?.wage || client.salary || 3;
  const wageGapRatio = actualWageK / expectedFairWageK;

  const commQuality = Math.max(
    18,
    Math.min(
      98,
      Math.round(86 - Math.max(0, daysSinceContact - 10) * 1.45 + fulfilledCount * 4 - overdueCount * 10),
    ),
  );

  const financialExpectScore = Math.max(
    20,
    Math.min(98, Math.round(wageGapRatio >= 1.1 ? 82 : wageGapRatio >= 0.85 ? 64 : 40)),
  );

  const careerAmbitionScore = Math.max(
    25,
    Math.min(99, Math.round(client.personalityTraits?.ambition || (client.ovr >= 75 ? 78 : 62))),
  );

  const roleMismatchPenalty =
    focus === "REGULAR_MINUTES" && client.contract?.squadRole === "Prospect" ? 12 : 0;
  const clubMismatchPenalty =
    focus === "BIGGER_CLUB" && (client.club?.tier || 2) >= 2 && client.ovr >= 74 ? 10 : 0;
  const overduePenalty = overdueCount * 13;
  const neglectPenalty = daysSinceContact > 24 ? Math.min(20, Math.round((daysSinceContact - 24) * 0.8)) : 0;

  const baseTrust = client.trustWithAgent ?? 66;
  const satisfactionScore = Math.max(
    15,
    Math.min(
      98,
      Math.round(
        (client.happiness ?? 70) * 0.45 +
          commQuality * 0.25 +
          financialExpectScore * 0.2 +
          fulfilledCount * 5 -
          roleMismatchPenalty -
          clubMismatchPenalty -
          overduePenalty,
      ),
    ),
  );

  const professionalConfidence = Math.max(
    18,
    Math.min(98, Math.round(baseTrust * 0.55 + commQuality * 0.25 + fulfilledCount * 6 - overduePenalty * 0.7)),
  );

  const loyaltyScore = Math.max(
    12,
    Math.min(
      98,
      Math.round(
        baseTrust * 0.42 +
          satisfactionScore * 0.34 +
          commQuality * 0.24 -
          neglectPenalty * 0.8 -
          overduePenalty * 0.7,
      ),
    ),
  );

  const drivers: string[] = [];
  if (daysSinceContact > 20) {
    drivers.push(`No direct agency check-in for ${daysSinceContact} days (communication cooled)`);
  } else {
    drivers.push(`Consistent communication (${commQuality}/100)`);
  }
  if (overdueCount > 0) {
    drivers.push(`${overdueCount} overdue promise/obligation harming confidence`);
  } else if (fulfilledCount > 0) {
    drivers.push(`${fulfilledCount} fulfilled career promise(s) boosting trust`);
  }
  if (focus === "REGULAR_MINUTES") {
    drivers.push(`Young talent priority: seeks regular starting minutes`);
  } else if (focus === "BIGGER_CLUB") {
    drivers.push(`Ambition driver: outgrowing current club tier (${client.ovr} OVR)`);
  } else if (focus === "CLUB_EXIT") {
    drivers.push(`Unhappy at ${client.club.name}: expecting an exit pathway`);
  } else if (focus === "CAREER_STABILITY") {
    drivers.push(`Veteran priority: multi-year stability and fair role`);
  } else {
    drivers.push(
      wageGapRatio < 0.85
        ? `Underpaid relative to ${client.ovr} OVR peers (€${actualWageK}k vs ~€${expectedFairWageK}k/wk)`
        : `Wage terms aligned with market level (€${actualWageK}k/wk)`,
    );
  }

  return {
    ...client,
    loyaltyScore,
    satisfactionScore,
    professionalConfidence,
    careerAmbitionScore,
    financialExpectationScore: financialExpectScore,
    communicationQuality: commQuality,
    lastContactDay: lastContact,
    clientExpectationFocus: focus,
    loyaltyDrivers: drivers,
    relationshipStatus:
      loyaltyScore >= 80
        ? "Loyal"
        : loyaltyScore >= 58
          ? "Content"
          : loyaltyScore >= 38
            ? "Questioning"
            : "Dissatisfied",
  };
}

export function checkInWithClient(
  save: AgentCareerSave,
  clientId: string,
  focus: "MINUTES_PLAN" | "CONTRACT_STRATEGY" | "CLUB_PATHWAY" | "PERSONAL_CHECKIN",
): { updatedSave: AgentCareerSave; message: string } {
  const clients = [...(save.clients || [])];
  const idx = clients.findIndex((c) => c.id === clientId);
  if (idx < 0) return { updatedSave: save, message: "Client not found." };

  const currentDay = save.daysAdvanced || 0;
  const dateStr = save.dateString || `${save.currentDay || 1} Sep ${save.currentYear}`;
  const c = clients[idx];
  const expectedFocus = c.clientExpectationFocus || inferClientExpectationFocus(c);

  const bonusMatch =
    (focus === "MINUTES_PLAN" && expectedFocus === "REGULAR_MINUTES") ||
    (focus === "CONTRACT_STRATEGY" && (expectedFocus === "LUCRATIVE_CONTRACT" || expectedFocus === "CAREER_STABILITY")) ||
    (focus === "CLUB_PATHWAY" && (expectedFocus === "BIGGER_CLUB" || expectedFocus === "CLUB_EXIT"));

  const trustGain = bonusMatch ? 6 : 3;
  const nextTrust = Math.min(100, (c.trustWithAgent || 65) + trustGain);
  const nextHappy = Math.min(100, (c.happiness || 68) + (bonusMatch ? 6 : 3));

  const topicLabel =
    focus === "MINUTES_PLAN"
      ? "playing-time & loan/starter pathway"
      : focus === "CONTRACT_STRATEGY"
        ? "salary & contract structure expectations"
        : focus === "CLUB_PATHWAY"
          ? "target clubs & upcoming transfer window"
          : "personal career check-in";

  const memNote = bonusMatch
    ? `Agent proactively addressed top priority (${topicLabel}). Confidence visibly strengthened.`
    : `Completed ${topicLabel} check-in with representation team.`;

  const updatedClient = computeClientLoyaltyAndRetention(
    {
      ...c,
      trustWithAgent: nextTrust,
      happiness: nextHappy,
      lastContactDay: currentDay,
      clientMemoryLog: appendCharacterMemory(c.clientMemoryLog, {
        date: dateStr,
        summary: memNote,
        sentiment: "POSITIVE",
        category: "CLIENT_CARE",
        impactScore: trustGain,
      }),
    },
    currentDay,
    save.clientObligations || [],
  );

  clients[idx] = updatedClient;
  const nextSave: AgentCareerSave = {
    ...save,
    clients,
  };
  nextSave.reputationBreakdown = evaluateReputationNineFactors(nextSave);
  return {
    updatedSave: nextSave,
    message: `Checked in with ${c.name} on ${topicLabel} (+${trustGain} Trust, Loyalty ${updatedClient.loyaltyScore}/100).`,
  };
}

// ============================================================================
// 9-FACTOR DYNAMIC REPUTATION & 10 GAMEPLAY-EARNED MILESTONES
// ============================================================================

export function evaluateReputationNineFactors(save: AgentCareerSave): ReputationFactorBreakdown {
  const activeClients = (save.clients || []).filter((c) => c.status === "ACTIVE");
  const deals = save.agent?.careerStats?.transfersCompleted || 0;
  const histDeals = save.historicalTransfers || [];
  const staff = save.staff || [];
  const offices = (save.regionalOffices || []).filter((o) => o.isOpen);
  const clubRels = Object.values(save.agent?.clubRelationships || {});

  const avgOvr =
    activeClients.length > 0
      ? activeClients.reduce((s, c) => s + (c.ovr || 65), 0) / activeClients.length
      : 55;
  const clientQuality = Math.max(
    10,
    Math.min(98, Math.round((avgOvr - 48) * 2.1 + Math.min(18, activeClients.length * 3))),
  );

  const successfulNegotiations = Math.max(
    12,
    Math.min(99, Math.round(20 + deals * 6.5 + (save.approachStats?.accepted || 0) * 3)),
  );

  const clientSatisfaction =
    activeClients.length > 0
      ? Math.round(
          activeClients.reduce(
            (s, c) => s + (c.loyaltyScore ?? c.satisfactionScore ?? c.happiness ?? 65),
            0,
          ) / activeClients.length,
        )
      : 50;

  const overdueObs = (save.clientObligations || []).filter((o) => o.status === "OVERDUE").length;
  const fulfilledObs = (save.clientObligations || []).filter((o) => o.status === "FULFILLED").length;
  const ethics = save.agent?.ethics?.ethicsRating ?? 78;
  const professionalReliability = Math.max(
    15,
    Math.min(98, Math.round(ethics * 0.72 + 18 + fulfilledObs * 4 - overdueObs * 8)),
  );

  const funds = save.agent?.funds || 0;
  const financialStability = Math.max(
    12,
    Math.min(
      98,
      Math.round(funds >= 500000 ? 92 : funds >= 150000 ? 76 : funds >= 45000 ? 60 : funds >= 12000 ? 44 : 24),
    ),
  );

  const uniqueRegions = new Set(
    activeClients.map((c) => c.club?.country || c.nationality || "Domestic"),
  ).size;
  const internationalReach = Math.max(
    12,
    Math.min(
      98,
      Math.round(
        16 +
          uniqueRegions * 10 +
          offices.length * 14 +
          ((save.unlockedDepartments || []).includes("INTERNATIONAL_DESK") ? 18 : 0),
      ),
    ),
  );

  const clubRelationships =
    clubRels.length > 0
      ? Math.max(20, Math.min(96, Math.round(clubRels.reduce((s, v) => s + v, 0) / clubRels.length)))
      : 42;

  const avgStaffExp =
    staff.length > 0 ? staff.reduce((s, st) => s + (st.experience || 60), 0) / staff.length : 45;
  const employeePerformance =
    staff.length > 0 ? Math.max(25, Math.min(96, Math.round(avgStaffExp * 0.8 + staff.length * 4))) : 35;

  const highValueTransfers = histDeals.filter((d: any) => (d.fee || 0) >= 8).length;
  const transferHistory = Math.max(
    10,
    Math.min(99, Math.round(14 + histDeals.length * 6 + highValueTransfers * 8)),
  );

  const weighted = Math.round(
    clientQuality * 0.16 +
      successfulNegotiations * 0.14 +
      clientSatisfaction * 0.12 +
      professionalReliability * 0.12 +
      financialStability * 0.09 +
      internationalReach * 0.1 +
      clubRelationships * 0.1 +
      employeePerformance * 0.07 +
      transferHistory * 0.1,
  );

  const overall = Math.max(8, Math.min(99, weighted));
  const marketAccessSummary =
    overall >= 82
      ? "Global Tier: Elite clubs and world-class stars take direct meetings."
      : overall >= 64
        ? "International Tier: Top-division directors & cross-border talents engage actively."
        : overall >= 44
          ? "Domestic Established: Top-flight rotation players and second-tier starters respond."
          : overall >= 26
            ? "Emerging Boutique: Unrepresented pros, U21s, and lower-league talents accessible."
            : "Startup Credibility: Focus on unrepresented local talent & first completed deals.";

  return {
    clientQuality,
    successfulNegotiations,
    clientSatisfaction,
    professionalReliability,
    financialStability,
    internationalReach,
    clubRelationships,
    employeePerformance,
    transferHistory,
    overall,
    marketAccessSummary,
  };
}

const MILESTONE_SPECS: Array<{
  key: AgencyMilestoneKey;
  title: string;
  description: string;
  check: (s: AgentCareerSave) => { hit: boolean; detail?: string };
}> = [
  {
    key: "FIRST_CLIENT",
    title: "First Client Signed",
    description: "Sign your agency's inaugural player representation mandate.",
    check: (s) => {
      const c = (s.clients || [])[0];
      return { hit: Boolean(c), detail: c ? `Signed ${c.name} (${c.club.name})` : undefined };
    },
  },
  {
    key: "FIRST_PRO_CONTRACT",
    title: "First Professional Contract Negotiated",
    description: "Conclude a formal player contract or renewal agreement.",
    check: (s) => {
      const d = (s.twoStageDeals || []).find((x) => x.phase === "COMPLETED");
      const h = (s.historicalTransfers || [])[0] as any;
      return {
        hit: Boolean(d || h || (s.agent?.careerStats?.transfersCompleted || 0) >= 1),
        detail: d ? `${d.clientName} at ${d.toClubName}` : h ? `${h.playerName} contract finalized` : undefined,
      };
    },
  },
  {
    key: "FIRST_TRANSFER",
    title: "First Successful Transfer",
    description: "Complete a club-to-club permanent, loan, or free transfer for a client.",
    check: (s) => {
      const d = (s.twoStageDeals || []).find(
        (x) => x.phase === "COMPLETED" && x.dealType !== "CONTRACT_RENEWAL",
      );
      const h = (s.historicalTransfers || []).find((x: any) => x.type !== "Renewal") as any;
      return {
        hit: Boolean(d || h),
        detail: d ? `${d.clientName}: ${d.fromClubName} → ${d.toClubName}` : h ? `${h.playerName} → ${h.toClub}` : undefined,
      };
    },
  },
  {
    key: "FIRST_INTERNATIONAL_CLIENT",
    title: "First International Client",
    description: "Represent a player based outside your agency's headquarters country.",
    check: (s) => {
      const hqCountry = (s.agencyBranding?.headquartersCountry || s.agent?.nationality || "").toLowerCase();
      const intl = (s.clients || []).find(
        (c) =>
          (c.club?.country || "").toLowerCase() !== hqCountry ||
          c.nationality.toLowerCase() !== hqCountry,
      );
      return {
        hit: Boolean(intl),
        detail: intl ? `${intl.name} (${intl.nationality} · ${intl.club.name})` : undefined,
      };
    },
  },
  {
    key: "FIRST_HIGH_VALUE_TRANSFER",
    title: "First High-Value Transfer",
    description: "Broker a transfer fee of €10M or higher.",
    check: (s) => {
      const d = (s.twoStageDeals || []).find(
        (x) => x.phase === "COMPLETED" && x.clubTerms.transferFeeM >= 10,
      );
      const h = (s.historicalTransfers || []).find((x: any) => (x.fee || 0) >= 10) as any;
      return {
        hit: Boolean(d || h),
        detail: d
          ? `${d.clientName} → ${d.toClubName} (€${d.clubTerms.transferFeeM.toFixed(1)}M)`
          : h
            ? `${h.playerName} (€${h.fee}M)`
            : undefined,
      };
    },
  },
  {
    key: "FIRST_EMPLOYEE",
    title: "First Employee Hired",
    description: "Bring your first full-time staff member or scout into the agency.",
    check: (s) => {
      const st = (s.staff || [])[0];
      const sc = (s.scouts || [])[0];
      return {
        hit: Boolean(st || sc),
        detail: st ? `Hired ${st.name} (${st.role})` : sc ? `Hired ${sc.name} (Scout)` : undefined,
      };
    },
  },
  {
    key: "FIRST_REGIONAL_OFFICE",
    title: "First Regional Office",
    description: "Open a regional office to expand scouting & club reach.",
    check: (s) => {
      const off = (s.regionalOffices || []).find((o) => o.isOpen);
      return { hit: Boolean(off), detail: off ? `Opened ${off.region} hub` : undefined };
    },
  },
  {
    key: "FIRST_INTERNATIONALLY_RECOGNIZED_CLIENT",
    title: "First Internationally Recognized Client",
    description: "Represent an established international-calibre starter (78+ OVR).",
    check: (s) => {
      const star = (s.clients || []).find((c) => c.ovr >= 78);
      return { hit: Boolean(star), detail: star ? `${star.name} (${star.ovr} OVR)` : undefined };
    },
  },
  {
    key: "FIRST_ELITE_PLAYER",
    title: "First Elite Player Signed",
    description: "Sign a world-class elite footballer (84+ OVR) to the agency.",
    check: (s) => {
      const elite = (s.clients || []).find((c) => c.ovr >= 84);
      return { hit: Boolean(elite), detail: elite ? `${elite.name} (${elite.ovr} OVR)` : undefined };
    },
  },
  {
    key: "MAJOR_INTERNATIONAL_RECOGNITION",
    title: "Major International Agency Recognition",
    description: "Reach Major International Agency status through sustained deals, stars, and global reach.",
    check: (s) => ({
      hit: s.agencyStage === "MAJOR_INTERNATIONAL" || (s.reputationBreakdown?.overall || 0) >= 84,
      detail: `${s.agent?.agencyName || "Agency"} recognized at global tier`,
    }),
  },
];

export function evaluateAgencyMilestones(save: AgentCareerSave): AgencyMilestoneItem[] {
  const existingMap = new Map((save.agencyMilestones || []).map((m) => [m.key, m]));
  const dateStr = save.dateString || `${save.currentDay || 1} Sep ${save.currentYear}`;

  return MILESTONE_SPECS.map((spec) => {
    const prev = existingMap.get(spec.key);
    if (prev?.unlocked) return prev;
    const res = spec.check(save);
    return {
      key: spec.key,
      title: spec.title,
      description: spec.description,
      unlocked: res.hit,
      unlockedDate: res.hit ? dateStr : undefined,
      unlockedDetail: res.hit ? res.detail : undefined,
    };
  });
}

// ============================================================================
// 10-STAGE MAJOR TRANSFER PIPELINE
// ============================================================================

export function buildMajorTransferDestinations(
  save: AgentCareerSave,
  client: AgentClient,
): DestinationEvaluation[] {
  const clientOvr = client.ovr || 68;
  const candidateClubs = CLUBS.filter(
    (c) =>
      c.name.toLowerCase() !== client.club.name.toLowerCase() &&
      Math.abs((c.tier || 2) - (client.club.tier || 2)) <= 1,
  );

  const scored = candidateClubs.map((club) => {
    const clubDiv = club.tier || 2;
    const clubRep = club.reputation || 66;
    const levelOvr = clubDiv === 1 ? 76 : clubDiv === 2 ? 68 : 61;
    const fitDiff = clientOvr - levelOvr;
    const rel = (save.agent?.clubRelationships || {})[club.name] || 50;
    const fitScore = Math.max(
      30,
      Math.min(96, Math.round(70 + fitDiff * 2.5 + (rel - 50) * 0.25 - (client.age >= 32 ? 8 : 0))),
    );
    const estBudgetM = clubRep >= 86 ? 90 : clubRep >= 78 ? 34 : clubRep >= 70 ? 12 : clubRep >= 62 ? 4 : 1.1;
    const playingTimeOutlook: DestinationEvaluation["playingTimeOutlook"] =
      fitDiff >= 3 ? "STARTER" : fitDiff >= -3 ? "ROTATION" : "COMPETITIVE";

    return {
      clubName: club.name,
      league: club.league || "Domestic League",
      divisionLevel: clubDiv,
      fitScore,
      playingTimeOutlook,
      budgetM: Number(Math.max(0.5, estBudgetM).toFixed(1)),
      clubNeedSummary:
        fitDiff >= 2
          ? `Seeking immediate ${client.position} upgrade; strong pathway to regular XI.`
          : `Monitoring ${client.position} depth options within €${estBudgetM}M bracket.`,
      directorInterest: Math.max(25, Math.min(95, Math.round(fitScore * 0.9 + (rel - 50) * 0.3))),
      status: "EVALUATED" as const,
    };
  });

  return scored.sort((a, b) => b.fitScore - a.fitScore).slice(0, 5);
}

export function enrichDealWithMajorStages(
  save: AgentCareerSave,
  deal: TwoStageTransferDeal,
): TwoStageTransferDeal {
  if (deal.majorStage && deal.destinationCandidates && deal.destinationCandidates.length > 0) {
    return deal;
  }
  const client = (save.clients || []).find((c) => c.id === deal.clientId);
  const destinations = client ? buildMajorTransferDestinations(save, client) : [];
  const seededDest: DestinationEvaluation = {
    clubName: deal.toClubName,
    league: deal.toClubLeague,
    divisionLevel: deal.toClubDivision,
    fitScore: Math.max(45, deal.clubTerms.clubInterestLevel),
    playingTimeOutlook: deal.playerTerms.squadRolePromise === "Key Player" ? "STARTER" : "ROTATION",
    budgetM: deal.toClubBudgetM,
    clubNeedSummary: deal.clubTerms.clubNeedAssessment,
    directorInterest: deal.clubTerms.clubInterestLevel,
    status: "SELECTED",
  };
  const mergedDests = [
    seededDest,
    ...destinations.filter((d) => d.clubName.toLowerCase() !== deal.toClubName.toLowerCase()),
  ].slice(0, 5);

  const competingOffers: CompetingTransferOffer[] = mergedDests.slice(0, 2).map((d, idx) => ({
    id: `coffer_${deal.id}_${idx}`,
    clubName: d.clubName,
    league: d.league,
    feeM: Number(Math.max(0, deal.clubTerms.transferFeeM * (idx === 0 ? 1 : 0.94)).toFixed(2)),
    weeklyWageK: Math.max(1, deal.playerTerms.weeklyWageK + (idx === 0 ? 0 : -1)),
    contractYears: deal.playerTerms.contractYears,
    squadRole:
      d.playingTimeOutlook === "STARTER" ? "First-Team Starter" : "Rotation",
    projectScore: d.fitScore,
    status: "SUBMITTED",
  }));

  const majorStage: MajorTransferStage =
    deal.phase === "COMPLETED"
      ? "COMPLETED"
      : deal.phase === "COLLAPSED"
        ? "COLLAPSED"
        : deal.phase === "PLAYER_CONTRACT"
          ? "AGENT_NEGOTIATION"
          : "CLUB_TO_CLUB";

  return {
    ...deal,
    majorStage,
    playerInterestNote: client
      ? `${client.name} (${client.ovr} OVR) expressed interest in evaluating ${deal.dealType === "CONTRACT_RENEWAL" ? "a new renewal structure" : `a transfer to ${deal.toClubName}`}.`
      : `Evaluating move to ${deal.toClubName}.`,
    destinationCandidates: mergedDests,
    competingOffers,
    counterOfferHistory: deal.counterOfferHistory || [],
  };
}

export function advanceMajorTransferStage(
  save: AgentCareerSave,
  dealId: string,
  action: "EVALUATE_DESTINATIONS" | "CONTACT_CLUBS" | "CONFIRM_CLUB_INTEREST" | "EVALUATE_OFFERS",
  selectedClubName?: string,
): { updatedSave: AgentCareerSave; deal: TwoStageTransferDeal | null; message: string } {
  const deals = [...(save.twoStageDeals || [])];
  const idx = deals.findIndex((d) => d.id === dealId);
  if (idx < 0) return { updatedSave: save, deal: null, message: "Transfer process not found." };

  const deal = enrichDealWithMajorStages(save, deals[idx]);
  const dests = [...(deal.destinationCandidates || [])];

  if (action === "EVALUATE_DESTINATIONS") {
    deal.majorStage = "EVALUATE_DESTINATIONS";
    deal.agentEvaluationNote = `Shortlisted ${dests.length} destination clubs led by ${dests[0]?.clubName || deal.toClubName} (${dests[0]?.fitScore || 75}% fit).`;
    deal.history.push({
      round: deal.round,
      phase: deal.phase,
      actor: "AGENT",
      summary: deal.agentEvaluationNote,
    });
  } else if (action === "CONTACT_CLUBS") {
    deal.majorStage = "CONTACT_CLUBS";
    deal.destinationCandidates = dests.map((d) => ({
      ...d,
      status: d.clubName === (selectedClubName || deal.toClubName) ? "SELECTED" : "CONTACTED",
    }));
    deal.history.push({
      round: deal.round,
      phase: deal.phase,
      actor: "AGENT",
      summary: `Contacted sporting directors at ${dests.slice(0, 3).map((d) => d.clubName).join(", ")} regarding availability.`,
    });
  } else if (action === "CONFIRM_CLUB_INTEREST") {
    deal.majorStage = "CLUB_INTEREST";
    deal.destinationCandidates = dests.map((d) => ({
      ...d,
      status:
        d.directorInterest >= 58
          ? d.clubName === deal.toClubName
            ? "SELECTED"
            : "INTERESTED"
          : "DECLINED",
    }));
    const interested = deal.destinationCandidates.filter(
      (d) => d.status === "INTERESTED" || d.status === "SELECTED",
    );
    deal.history.push({
      round: deal.round,
      phase: deal.phase,
      actor: "BUYING_CLUB",
      summary: `${interested.length} club(s) confirmed formal transfer interest. Ready for club-to-club valuation talks.`,
    });
  } else if (action === "EVALUATE_OFFERS") {
    deal.majorStage = "PLAYER_EVALUATION";
    const client = (save.clients || []).find((c) => c.id === deal.clientId);
    const priority = client?.clientExpectationFocus || "LUCRATIVE_CONTRACT";
    const offers = [...(deal.competingOffers || [])].map((o) => ({
      ...o,
      projectScore: Math.min(
        98,
        o.projectScore +
          (priority === "REGULAR_MINUTES" && o.squadRole !== "Rotation" ? 8 : 0) +
          (priority === "LUCRATIVE_CONTRACT" ? Math.round((o.weeklyWageK - deal.playerTerms.weeklyWageK) * 1.5) : 0),
      ),
    }));
    deal.competingOffers = offers;
    deal.agentEvaluationNote = `${deal.clientName} reviewed ${offers.length} offer package(s) prioritizing ${priority.replace(/_/g, " ").toLowerCase()}.`;
    deal.history.push({
      round: deal.round,
      phase: deal.phase,
      actor: "PLAYER",
      summary: deal.agentEvaluationNote,
    });
  }

  deals[idx] = deal;
  return {
    updatedSave: { ...save, twoStageDeals: deals },
    deal,
    message: deal.history[deal.history.length - 1]?.summary || "Updated transfer stage.",
  };
}

// ============================================================================
// RIVAL MARKET THREATS, POACHING DEFENSE & POST-DAY-30 ONGOING LOOP
// ============================================================================

export function respondToRivalThreat(
  save: AgentCareerSave,
  threatId: string,
  action: "MATCH_TERMS" | "RENEW_BOND" | "PITCH_CLUB_LINK" | "CONCEDE",
): { updatedSave: AgentCareerSave; message: string } {
  const threats = [...(save.rivalMarketThreats || [])];
  const idx = threats.findIndex((t) => t.id === threatId);
  if (idx < 0) return { updatedSave: save, message: "Rival threat not found." };

  const threat = { ...threats[idx] };
  const dateStr = save.dateString || `${save.currentDay || 1} Sep ${save.currentYear}`;
  const rivals = [...(save.rivalIndividualAgents || [])];
  const rIdx = rivals.findIndex((r) => r.id === threat.rivalAgentId);
  const rival = rIdx >= 0 ? rivals[rIdx] : undefined;

  if (action === "CONCEDE") {
    threat.status = "LOST";
    threat.outcomeNote = `Conceded pursuit to ${threat.rivalAgentName} (${threat.rivalAgencyName}).`;
    threats[idx] = threat;
    return {
      updatedSave: { ...save, rivalMarketThreats: threats },
      message: threat.outcomeNote,
    };
  }

  const persuasion = save.negotiationAbilities?.persuasion ?? 50;
  const network = save.negotiationAbilities?.networkReach ?? 50;
  const rep = save.agent?.reputation ?? 20;
  const client = (save.clients || []).find((c) => c.id === threat.playerId || c.databasePlayerId === threat.playerId);
  const clientLoyalty = client?.loyaltyScore ?? client?.trustWithAgent ?? 62;

  let evalScore = 50 + (rep - (rival?.reputation || 50)) * 0.35 + (clientLoyalty - 55) * 0.4;
  if (action === "MATCH_TERMS") evalScore += 14;
  if (action === "RENEW_BOND") evalScore += (persuasion - 45) * 0.35 + 10;
  if (action === "PITCH_CLUB_LINK") evalScore += (network - 45) * 0.4 + 8;

  const success = evalScore >= 54;
  threat.status = success ? "REPELLED" : "LOST";
  threat.outcomeNote = success
    ? `Successfully countered ${threat.rivalAgentName}'s ${threat.commissionOfferedPct}% approach on ${threat.playerName}.`
    : `${threat.rivalAgentName} convinced ${threat.playerName}'s camp with stronger club/commission guarantees.`;
  threats[idx] = threat;

  if (rIdx >= 0 && rival) {
    rivals[rIdx] = {
      ...rival,
      relationshipWithUser: Math.max(
        10,
        Math.min(90, rival.relationshipWithUser + (success ? -6 : 2)),
      ),
      memoryLog: appendCharacterMemory(rival.memoryLog, {
        date: dateStr,
        summary: success
          ? `Blocked by ${save.agent.agencyName} while targeting ${threat.playerName}.`
          : `Outmaneuvered ${save.agent.agencyName} to win influence over ${threat.playerName}.`,
        sentiment: success ? "NEGATIVE" : "POSITIVE",
        category: "NEGOTIATION",
      }),
    };
  }

  let nextClients = [...(save.clients || [])];
  if (client) {
    nextClients = nextClients.map((c) => {
      if (c.id !== client.id) return c;
      if (success) {
        const nextComm =
          action === "MATCH_TERMS" ? Math.max(4, Math.min(c.agentCommissionCut, threat.commissionOfferedPct)) : c.agentCommissionCut;
        return computeClientLoyaltyAndRetention(
          {
            ...c,
            agentCommissionCut: nextComm,
            trustWithAgent: Math.min(100, c.trustWithAgent + 7),
            happiness: Math.min(100, c.happiness + 5),
            lastContactDay: save.daysAdvanced || 0,
            clientMemoryLog: appendCharacterMemory(c.clientMemoryLog, {
              date: dateStr,
              summary: `Agency defended relationship against rival pitch from ${threat.rivalAgencyName}.`,
              sentiment: "POSITIVE",
              category: "CLIENT_CARE",
            }),
          },
          save.daysAdvanced || 0,
          save.clientObligations || [],
        );
      } else {
        return {
          ...c,
          status: "POACHED" as const,
          emotionalState: "Frustrated" as const,
        };
      }
    });
  }

  const nextSave: AgentCareerSave = {
    ...save,
    clients: nextClients,
    rivalMarketThreats: threats,
    rivalIndividualAgents: rivals,
  };
  nextSave.reputationBreakdown = evaluateReputationNineFactors(nextSave);
  nextSave.agencyMilestones = evaluateAgencyMilestones(nextSave);

  return { updatedSave: nextSave, message: threat.outcomeNote };
}

export function executeAgentRecoveryAction(
  save: AgentCareerSave,
  action: "TAKE_BRIDGE_LOAN" | "CUT_MARKETING" | "QUICK_FEE_HUNT",
): { updatedSave: AgentCareerSave; message: string } {
  const plan = save.agencyRecoveryPlan;
  const dateStr = save.dateString || `${save.currentDay || 1} Sep ${save.currentYear}`;

  if (action === "TAKE_BRIDGE_LOAN") {
    if (!plan || plan.bridgeLoanTaken || !plan.bridgeLoanAvailable) {
      return { updatedSave: save, message: "Bridge credit line is not currently available." };
    }
    const loanAmt = plan.bridgeLoanAmount || 18000;
    const nextSave: AgentCareerSave = {
      ...save,
      agent: {
        ...save.agent,
        funds: save.agent.funds + loanAmt,
      },
      agencyRecoveryPlan: {
        ...plan,
        status: "REBUILDING",
        bridgeLoanTaken: true,
      },
      financialLedger: [
        ...(save.financialLedger || []),
        {
          id: makeUniqueId("led_bridge"),
          date: dateStr,
          category: "AGENCY_SETUP",
          label: "Agency Liquidity Bridge Facility (Working Capital Recovery)",
          amount: loanAmt,
        },
      ],
    };
    return {
      updatedSave: nextSave,
      message: `Secured €${loanAmt.toLocaleString()} working capital bridge to stabilize agency runway.`,
    };
  }

  if (action === "CUT_MARKETING") {
    const fb = save.startingFinanceBreakdown;
    if (!fb) {
      return { updatedSave: save, message: "Operating overhead is already at baseline minimum." };
    }
    const reduced = Math.max(200, Math.round(fb.monthlyMarketingCosts * 0.5));
    const savedMonthly = fb.monthlyMarketingCosts - reduced;
    const nextSave: AgentCareerSave = {
      ...save,
      startingFinanceBreakdown: {
        ...fb,
        monthlyMarketingCosts: reduced,
      },
      agencyRecoveryPlan: plan
        ? { ...plan, status: "REBUILDING" }
        : save.agencyRecoveryPlan,
    };
    return {
      updatedSave: nextSave,
      message: `Trimmed monthly marketing burn by €${savedMonthly.toLocaleString()}/month during restructuring.`,
    };
  }

  // QUICK_FEE_HUNT — surfaces an immediate expiring-contract / free-agent commission brief
  const reqTarget = CLUBS.find((c) => (c.tier || 2) >= 2) || CLUBS[0];
  const nextSave: AgentCareerSave = {
    ...save,
    inboxMessages: [
      {
        id: makeUniqueId("msg_rec_brief"),
        date: dateStr,
        sender: reqTarget.name,
        category: "CLUB",
        subject: `Urgent Low-Cost Mandate: ${reqTarget.name}`,
        body: `${reqTarget.name} needs an affordable squad rotation signing immediately. Closing a free or loan deal offers fast agency cash-flow recovery.`,
        priority: "URGENT",
        isRead: false,
      },
      ...(save.inboxMessages || []),
    ],
  };
  return {
    updatedSave: nextSave,
    message: `Circulated immediate short-term commission leads to stabilize cash flow.`,
  };
}

export function hydrateAgentPhase3State(save: AgentCareerSave): AgentCareerSave {
  const currentDay = save.daysAdvanced || 0;
  let next = { ...save };

  if (!next.competingAgencies || next.competingAgencies.length === 0 || !next.rivalIndividualAgents || next.rivalIndividualAgents.length === 0) {
    const built = buildCompetingAgenciesAndAgents(next);
    next.competingAgencies = built.competingAgencies;
    next.rivalIndividualAgents = built.rivalIndividualAgents;
  }

  next.rivalMarketThreats = next.rivalMarketThreats || [];
  next.triggeredEventKeys = next.triggeredEventKeys || [];
  next.clubDirectorMemory = next.clubDirectorMemory || {};

  next.clients = (next.clients || []).map((c) =>
    computeClientLoyaltyAndRetention(c, currentDay, next.clientObligations || []),
  );
  next.twoStageDeals = (next.twoStageDeals || []).map((d) => enrichDealWithMajorStages(next, d));
  next.reputationBreakdown = evaluateReputationNineFactors(next);
  next.agencyMilestones = evaluateAgencyMilestones(next);

  return hydrateAgentPhase4State(next);
}

export function tickAgentPhase3Ecosystem(
  save: AgentCareerSave,
  prevDays: number,
): AgentCareerSave {
  const daysNow = save.daysAdvanced || 0;
  const dateStr = save.dateString || `${save.currentDay || 1} Sep ${save.currentYear}`;
  let next = hydrateAgentPhase3State(save);
  const triggered = new Set(next.triggeredEventKeys || []);

  // 1. Rival market threats on vulnerable clients or scouted targets (every ~12 days, deduped)
  const threatWindow = Math.floor(daysNow / 12);
  const prevThreatWindow = Math.floor(prevDays / 12);
  if (threatWindow > prevThreatWindow && daysNow >= 8) {
    const threatKey = `rival_threat_w_${threatWindow}`;
    if (!triggered.has(threatKey)) {
      triggered.add(threatKey);
      const rivals = next.rivalIndividualAgents || [];
      const activeRival = rivals[threatWindow % Math.max(1, rivals.length)];
      const vulnerableClient = (next.clients || []).find(
        (c) => c.status === "ACTIVE" && ((c.loyaltyScore ?? 70) < 62 || (daysNow - (c.lastContactDay ?? 0)) >= 18),
      );
      const targetProspect = (next.scoutedProspects || []).find(
        (p) => p.scoutStatus !== "SIGNED" && p.scoutStatus !== "REJECTED",
      );

      if (activeRival && vulnerableClient) {
        const threat: RivalMarketThreat = {
          id: `threat_${threatWindow}_${vulnerableClient.id}`,
          type: "CLIENT_POACHING_APPROACH",
          rivalAgentId: activeRival.id,
          rivalAgentName: activeRival.name,
          rivalAgencyName: activeRival.agencyName,
          playerId: vulnerableClient.id,
          playerName: vulnerableClient.name,
          clubName: vulnerableClient.club.name,
          threatLevel: (vulnerableClient.loyaltyScore ?? 60) < 46 ? "CRITICAL" : "HIGH",
          rivalOfferSummary: `${activeRival.name} (${activeRival.agencyName}) offered ${vulnerableClient.name} a ${activeRival.commissionDiscountPct}% cut-price mandate and promised direct talks with ${activeRival.clubConnections[0] || "higher-tier clubs"}.`,
          commissionOfferedPct: activeRival.commissionDiscountPct,
          createdDay: daysNow,
          expiresDay: daysNow + 10,
          status: "ACTIVE",
        };
        next.rivalMarketThreats = [threat, ...(next.rivalMarketThreats || [])].slice(0, 12);
        next.inboxMessages = [
          {
            id: `msg_threat_${threatWindow}`,
            date: dateStr,
            sender: `${vulnerableClient.name}'s Camp`,
            category: "CLIENT" as const,
            subject: `Rival Agency Approach: ${activeRival.agencyName} pursuing ${vulnerableClient.name}`,
            body: threat.rivalOfferSummary,
            priority: "URGENT" as const,
            isRead: false,
            relatedClientId: vulnerableClient.id,
          },
          ...(next.inboxMessages || []),
        ].slice(0, 80);
      } else if (activeRival && targetProspect) {
        const threat: RivalMarketThreat = {
          id: `threat_pros_${threatWindow}_${targetProspect.id}`,
          type: "COMPETING_PROSPECT_PITCH",
          rivalAgentId: activeRival.id,
          rivalAgentName: activeRival.name,
          rivalAgencyName: activeRival.agencyName,
          playerId: targetProspect.id,
          playerName: targetProspect.name,
          clubName: targetProspect.club?.name || "Current Club",
          threatLevel: "MODERATE",
          rivalOfferSummary: `${activeRival.name} opened talks with scouted prospect ${targetProspect.name} at ${activeRival.commissionDiscountPct}% commission.`,
          commissionOfferedPct: activeRival.commissionDiscountPct,
          createdDay: daysNow,
          expiresDay: daysNow + 9,
          status: "ACTIVE",
        };
        next.rivalMarketThreats = [threat, ...(next.rivalMarketThreats || [])].slice(0, 12);
      }
    }
  }

  // 2. Post-Day-30 Ongoing Contextual Decisions (every 15 days after Day 30, deduped)
  if (daysNow > 30) {
    const postCycle = Math.floor(daysNow / 15);
    const prevCycle = Math.floor(prevDays / 15);
    if (postCycle > prevCycle) {
      const evKey = `post30_agent_ev_${postCycle}`;
      if (!triggered.has(evKey)) {
        triggered.add(evKey);
        const firstClient = (next.clients || []).find((c) => c.status === "ACTIVE");
        const newDecision: AgentPendingDecision = firstClient
          ? {
              id: `dec_post30_${postCycle}`,
              date: dateStr,
              category: postCycle % 2 === 0 ? "CLUB_INQUIRY" : "CLIENT_REQUEST",
              title:
                postCycle % 2 === 0
                  ? `Transfer Sounding: Interest Around ${firstClient.name}`
                  : `${firstClient.name} Seeks Clarity on Next Window`,
              summary:
                postCycle % 2 === 0
                  ? `A sporting director contacted your desk regarding ${firstClient.name}'s contract length (${firstClient.contract.yearsLeft}y left) and realistic valuation.`
                  : `${firstClient.name} wants your strategic advice before the next window: push for an immediate wage bump or prepare a move.`,
              clientId: firstClient.id,
              clubName: firstClient.club.name,
              resolved: false,
              options: [
                {
                  id: "push_terms",
                  label: "Open proactive contract / market talks",
                  detail: "Invest agency time to strengthen terms and client confidence (+Trust).",
                  effectTag: "+Trust +Club Activity",
                },
                {
                  id: "hold_steady",
                  label: "Advise patience & protect current starting place",
                  detail: "Maintains club director harmony and steady form.",
                  effectTag: "+Club Relations",
                },
              ],
            }
          : {
              id: `dec_post30_market_${postCycle}`,
              date: dateStr,
              category: "CONTACT_REFERRAL",
              title: `Industry Lead: Unrepresented Talent Seeking Guidance`,
              summary:
                "A lower-division scouting contact passed on names of two unrepresented players whose contracts expire this season.",
              resolved: false,
              options: [
                {
                  id: "follow_lead",
                  label: "Follow up on referral immediately",
                  detail: "Improves agency visibility (+2 Reputation) and primes market outreach.",
                  effectTag: "+2 Reputation",
                },
                {
                  id: "focus_cash",
                  label: "Conserve travel budget this fortnight",
                  detail: "Preserves liquid agency capital.",
                  effectTag: "+Cash Discipline",
                },
              ],
            };
        const combinedDecisions = [newDecision, ...(next.pendingAgentDecisions || [])];
        const unresolvedDecisions = combinedDecisions.filter((d) => !d.resolved);
        const resolvedDecisions = combinedDecisions.filter((d) => d.resolved).slice(0, 20);
        next.pendingAgentDecisions = [...unresolvedDecisions, ...resolvedDecisions];
      }
    }
  }

  // 3. Setback & Realistic Recovery Path (cash crunch or low reputation)
  const monthlyBurn =
    (next.startingFinanceBreakdown?.monthlyOfficeExpenses || 1200) +
    (next.startingFinanceBreakdown?.monthlyOperatingCosts || 800) +
    (next.startingFinanceBreakdown?.monthlyMarketingCosts || 600);
  if (next.agent.funds < Math.max(4000, monthlyBurn * 1.2) || next.agent.reputation < 12) {
    if (!next.agencyRecoveryPlan || next.agencyRecoveryPlan.status === "RECOVERED") {
      next.agencyRecoveryPlan = {
        status: next.agent.funds < Math.max(4000, monthlyBurn) ? "CASH_CRUNCH" : "WARNING",
        reason:
          next.agent.funds < Math.max(4000, monthlyBurn)
            ? `Liquid capital (€${next.agent.funds.toLocaleString()}) covers barely one month of overhead.`
            : "Agency reputation has dipped; rebuild credibility through clean client communication and completed deals.",
        startedDay: daysNow,
        targetCapital: Math.round(monthlyBurn * 3),
        targetReputation: Math.max(22, next.agent.reputation + 8),
        bridgeLoanAvailable: true,
        bridgeLoanTaken: false,
        bridgeLoanAmount: 18000,
        actionsSuggested: [
          "Activate working-capital bridge loan if runway is critical",
          "Trim discretionary marketing overhead temporarily",
          "Close an expiring-contract or loan commission to restore positive cash flow",
        ],
      };
    }
  } else if (
    next.agencyRecoveryPlan &&
    next.agencyRecoveryPlan.status !== "RECOVERED" &&
    next.agent.funds >= next.agencyRecoveryPlan.targetCapital &&
    next.agent.reputation >= next.agencyRecoveryPlan.targetReputation
  ) {
    next.agencyRecoveryPlan = {
      ...next.agencyRecoveryPlan,
      status: "RECOVERED",
    };
  }

  // 4. Refresh 9-factor reputation & 10 milestones
  next.triggeredEventKeys = Array.from(triggered);
  next.reputationBreakdown = evaluateReputationNineFactors(next);
  next.agent = {
    ...next.agent,
    reputation: Math.max(next.agent.reputation, Math.round(next.reputationBreakdown.overall * 0.5 + next.agent.reputation * 0.5)),
  };
  next.agencyMilestones = evaluateAgencyMilestones(next);
  next = tickAgentStaffDelegation(next, prevDays);
  next = tickCompetingAgenciesAndAwards(next, prevDays);

  return next;
}
