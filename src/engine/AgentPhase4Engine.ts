/**
 * AgentPhase4Engine.ts
 *
 * Phase 4 systems for Agent Career:
 * - 6-stage holistic agency progression (Startup -> Emerging -> Established Domestic ->
 *   Recognized International -> Major International -> Elite Global)
 * - Elite player representation expectation & credibility gates
 * - Gradual international expansion (regional offices, local reps, progressive penetration)
 * - 7+ specialized departments & staff delegation with reliability/authority consequences
 * - Dynamic rival agency simulation, simulated industry awards, legacy timeline & endgame challenges
 */

import { makeUniqueId } from "../utils/uniqueId";
import {
  AgencyDepartmentKey,
  AgencyIndustryAward,
  AgencyStage,
  AgencyStaffMember,
  AgentCareerSave,
  AgentClient,
  AgentLegacySnapshot,
  AgentPendingDecision,
  CompetingAgencyProfile,
  DiscoverableMarketPlayer,
  RegionalOffice,
  StaffDelegationTask,
} from "../types/agentCareer";
import { IndustryPersonality } from "../types/industryCharacters";
import { SEPTEMBER_2026_ROSTER, inferPlayerRegion } from "../data/september2026Roster";
import { ALL_INDUSTRY_PERSONALITIES, appendCharacterMemory } from "./IndustryCharactersEngine";
import { publishSharedWorldEvent } from "./SharedWorldBridge";

function hashStr(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

const LOCAL_REP_FIRST = ["Mateo", "Lucas", "Koji", "Chidi", "Nadia", "Sofia", "Tariq", "Lukas", "Noah", "Giulia"];
const LOCAL_REP_LAST = ["Ribeiro", "Takahashi", "Okafor", "Bauer", "Rossi", "Al-Mansoor", "Henderson", "Silva", "Mendes", "Sato"];

const STAGE_ORDER_MAP: Record<AgencyStage, number> = {
  STARTUP_AGENCY: 1,
  SMALL_AGENCY: 2,
  ESTABLISHED_DOMESTIC: 3,
  RECOGNIZED_INTERNATIONAL: 4,
  MAJOR_INTERNATIONAL: 5,
  ELITE_GLOBAL: 6,
};

const STAGE_LABEL_MAP: Record<AgencyStage, string> = {
  STARTUP_AGENCY: "Startup Agency",
  SMALL_AGENCY: "Emerging Agency",
  ESTABLISHED_DOMESTIC: "Established Domestic Agency",
  RECOGNIZED_INTERNATIONAL: "Recognized International Agency",
  MAJOR_INTERNATIONAL: "Major International Agency",
  ELITE_GLOBAL: "Elite Global Agency",
};

// ============================================================================
// 1. HOLISTIC 6-STAGE AGENCY PROGRESSION AUDIT
// ============================================================================

export interface AgentStageAuditResult {
  computedStage: AgencyStage;
  qualified: boolean;
  score: number;
  blockers: string[];
  strengths: string[];
}

export function evaluateAgentStageProgress(save: AgentCareerSave): AgentStageAuditResult {
  const activeClients = (save.clients || []).filter((c) => c.status === "ACTIVE");
  const clientCount = activeClients.length;
  const rep = save.agent?.reputation || 0;
  const deals = save.agent?.careerStats?.transfersCompleted || 0;
  const funds = save.agent?.funds || 0;
  const staff = save.staff || [];
  const staffCount = staff.length;
  const openOffices = (save.regionalOffices || []).filter((o) => o.isOpen);
  const deptsCount = (save.unlockedDepartments || []).length;

  const avgClientOvr =
    clientCount > 0 ? activeClients.reduce((s, c) => s + (c.ovr || 65), 0) / clientCount : 0;
  const eliteStars = activeClients.filter((c) => c.ovr >= 82).length;
  const avgSatisfaction =
    clientCount > 0
      ? activeClients.reduce((s, c) => s + (c.loyaltyScore ?? c.satisfactionScore ?? c.happiness ?? 65), 0) / clientCount
      : 55;
  const hqCountry = (save.agencyBranding?.headquartersCountry || save.agent?.nationality || "").toLowerCase();
  const intlClients = activeClients.filter((c) => (c.club?.country || "").toLowerCase() !== hqCountry).length;
  const clubRelVals = Object.values(save.agent?.clubRelationships || {});
  const strongClubLinks = clubRelVals.filter((v) => v >= 62).length;
  const avgStaffPerf =
    staffCount > 0 ? staff.reduce((s, st) => s + (st.performanceScore ?? st.experience ?? 60), 0) / staffCount : 45;
  const totalCommissions = save.agent?.careerStats?.totalCommissionsEarned || 0;
  const recoveryBlocked = Boolean(save.agencyRecoveryPlan && save.agencyRecoveryPlan.status === "CASH_CRUNCH");

  const blockers: string[] = [];
  const strengths: string[] = [];

  if (recoveryBlocked) {
    blockers.push("Cash-crunch recovery plan active — restore financial runway first");
  }
  if (clientCount > 0 && avgSatisfaction < 55) {
    blockers.push(`Client satisfaction/loyalty (${Math.round(avgSatisfaction)}%) too low to attract bigger talent`);
  }

  let computedStage: AgencyStage = "STARTUP_AGENCY";

  // Stage 6: Elite Global Agency
  const canEliteGlobal =
    !recoveryBlocked &&
    rep >= 90 &&
    clientCount >= 10 &&
    avgClientOvr >= 78 &&
    eliteStars >= 2 &&
    deals >= 18 &&
    funds >= 220000 &&
    avgSatisfaction >= 64 &&
    openOffices.length >= 2 &&
    intlClients >= 3 &&
    staffCount >= 6 &&
    deptsCount >= 4 &&
    strongClubLinks >= 4;

  // Stage 5: Major International Agency
  const canMajorIntl =
    !recoveryBlocked &&
    rep >= 82 &&
    clientCount >= 8 &&
    avgClientOvr >= 75 &&
    deals >= 12 &&
    funds >= 120000 &&
    avgSatisfaction >= 60 &&
    (openOffices.length >= 1 || intlClients >= 2) &&
    staffCount >= 4 &&
    deptsCount >= 3;

  // Stage 4: Recognized International Agency
  const canRecIntl =
    !recoveryBlocked &&
    rep >= 66 &&
    clientCount >= 6 &&
    deals >= 7 &&
    funds >= 55000 &&
    avgSatisfaction >= 56 &&
    (openOffices.length >= 1 || intlClients >= 1) &&
    staffCount >= 2;

  // Stage 3: Established Domestic Agency
  const canEstablishedDomestic =
    !recoveryBlocked &&
    rep >= 45 &&
    clientCount >= 4 &&
    deals >= 3 &&
    funds >= 20000 &&
    avgSatisfaction >= 52;

  // Stage 2: Emerging Agency (SMALL_AGENCY)
  const canEmerging = rep >= 22 && (clientCount >= 2 || (clientCount >= 1 && deals >= 1));

  if (canEliteGlobal) computedStage = "ELITE_GLOBAL";
  else if (canMajorIntl) computedStage = "MAJOR_INTERNATIONAL";
  else if (canRecIntl) computedStage = "RECOGNIZED_INTERNATIONAL";
  else if (canEstablishedDomestic) computedStage = "ESTABLISHED_DOMESTIC";
  else if (canEmerging) computedStage = "SMALL_AGENCY";
  else computedStage = "STARTUP_AGENCY";

  // Build strengths & next-stage blockers
  if (clientCount >= 3) strengths.push(`${clientCount} active clients (avg ${Math.round(avgClientOvr)} OVR)`);
  if (deals >= 3) strengths.push(`${deals} completed negotiations (€${totalCommissions.toLocaleString()} commissions)`);
  if (openOffices.length >= 1) strengths.push(`${openOffices.length} regional hub(s) operating internationally`);
  if (staffCount >= 2 && avgStaffPerf >= 65) strengths.push(`${staffCount} specialist staff (${Math.round(avgStaffPerf)} avg rating)`);
  if (strongClubLinks >= 3) strengths.push(`${strongClubLinks} strong club sporting-director relationships`);

  // Check blockers toward next step
  const nextOrder = STAGE_ORDER_MAP[computedStage] + 1;
  if (nextOrder === 2) {
    if (rep < 22) blockers.push(`Reach 22+ Agency Reputation (now ${rep})`);
    if (clientCount < 2 && deals < 1) blockers.push("Sign 2 active clients or complete your first deal");
  } else if (nextOrder === 3) {
    if (rep < 45) blockers.push(`Reach 45+ Agency Reputation (now ${rep})`);
    if (clientCount < 4) blockers.push(`Build roster to 4+ active clients (now ${clientCount})`);
    if (deals < 3) blockers.push(`Complete 3+ transfers or renewals (now ${deals})`);
    if (funds < 20000) blockers.push(`Hold €20,000+ cash reserve (now €${funds.toLocaleString()})`);
  } else if (nextOrder === 4) {
    if (rep < 66) blockers.push(`Reach 66+ Agency Reputation (now ${rep})`);
    if (clientCount < 6) blockers.push(`Grow active portfolio to 6+ clients (now ${clientCount})`);
    if (deals < 7) blockers.push(`Complete 7+ deals (now ${deals})`);
    if (openOffices.length < 1 && intlClients < 1) blockers.push("Expand internationally via a regional office or foreign client");
    if (staffCount < 2) blockers.push(`Employ 2+ specialist staff (now ${staffCount})`);
  } else if (nextOrder === 5) {
    if (rep < 82) blockers.push(`Reach 82+ Agency Reputation (now ${rep})`);
    if (clientCount < 8 || avgClientOvr < 75) blockers.push(`8+ clients averaging 75+ OVR (now ${clientCount} @ ${Math.round(avgClientOvr)})`);
    if (deals < 12) blockers.push(`Complete 12+ deals (now ${deals})`);
    if (deptsCount < 3 || staffCount < 4) blockers.push(`Establish 3+ departments & 4+ staff (now ${deptsCount} depts, ${staffCount} staff)`);
  } else if (nextOrder === 6) {
    if (rep < 90) blockers.push(`Reach 90+ Agency Reputation (now ${rep})`);
    if (eliteStars < 2) blockers.push(`Represent 2+ world-class players 82+ OVR (now ${eliteStars})`);
    if (openOffices.length < 2 || intlClients < 3) blockers.push(`2+ open regional offices & 3+ international clients`);
    if (deptsCount < 4 || staffCount < 6) blockers.push(`Establish 4+ departments & 6+ staff for global scale`);
    if (deals < 18) blockers.push(`Complete 18+ major deals (now ${deals})`);
  }

  const score = Math.max(
    5,
    Math.min(
      100,
      Math.round(
        rep * 0.3 +
          Math.min(20, clientCount * 2) +
          Math.min(18, deals * 1.1) +
          Math.min(10, openOffices.length * 4 + intlClients * 2) +
          Math.min(12, staffCount * 1.5 + deptsCount * 1.5) +
          (avgSatisfaction >= 65 ? 10 : 4),
      ),
    ),
  );

  return {
    computedStage,
    qualified: blockers.length === 0 || computedStage === "ELITE_GLOBAL",
    score,
    blockers,
    strengths,
  };
}

// ============================================================================
// 2. ELITE PLAYER REPRESENTATION EXPECTATIONS
// ============================================================================

export interface EliteExpectationCheck {
  tierLabel: "GRASSROOTS" | "ESTABLISHED_PRO" | "CONTINENTAL_STAR" | "WORLD_CLASS";
  allowed: boolean;
  readinessScore: number;
  unmetReasons: string[];
  metStrengths: string[];
  maxAcceptableCommissionPct: number;
}

export function evaluateEliteAcquisitionExpectations(
  save: AgentCareerSave,
  player: DiscoverableMarketPlayer,
): EliteExpectationCheck {
  const stage = save.agencyStage || evaluateAgentStageProgress(save).computedStage;
  const stageOrder = STAGE_ORDER_MAP[stage];
  const rep = save.agent?.reputation || 10;
  const activeClients = (save.clients || []).filter((c) => c.status === "ACTIVE");
  const deals = save.agent?.careerStats?.transfersCompleted || 0;
  const depts = new Set(save.unlockedDepartments || []);
  const negotiationAvg = Math.round(
    ((save.negotiationAbilities?.persuasion ?? 45) +
      (save.negotiationAbilities?.contractLaw ?? 45) +
      (save.negotiationAbilities?.networkReach ?? 45)) /
      3,
  );
  const topClientOvr = activeClients.reduce((mx, c) => Math.max(mx, c.ovr || 0), 0);

  const tierLabel: EliteExpectationCheck["tierLabel"] =
    player.ovr >= 84
      ? "WORLD_CLASS"
      : player.ovr >= 78
        ? "CONTINENTAL_STAR"
        : player.ovr >= 70
          ? "ESTABLISHED_PRO"
          : "GRASSROOTS";

  const unmetReasons: string[] = [];
  const metStrengths: string[] = [];

  if (tierLabel === "WORLD_CLASS") {
    if (stageOrder < 4) {
      unmetReasons.push(`Requires Recognized International+ agency standing (now ${STAGE_LABEL_MAP[stage]})`);
    } else {
      metStrengths.push(`International agency stature (${STAGE_LABEL_MAP[stage]})`);
    }
    if (rep < 72) {
      unmetReasons.push(`Needs 72+ Agency Reputation (now ${rep})`);
    } else {
      metStrengths.push(`Elite market credibility (${rep} REP)`);
    }
    if (deals < 5) {
      unmetReasons.push(`Expects 5+ completed deals track record (now ${deals})`);
    } else {
      metStrengths.push(`Proven transfer track record (${deals} deals)`);
    }
    if (topClientOvr < 76 && !player.recommendedBy) {
      unmetReasons.push("Expects an existing 76+ OVR portfolio flagship or direct warm referral");
    }
    if (!depts.has("CONTRACT_LEGAL") || !(depts.has("COMMERCIAL_MEDIA") || depts.has("INTERNATIONAL_DESK"))) {
      unmetReasons.push("World-class entourage expects Legal Counsel plus Commercial or International Desk");
    } else {
      metStrengths.push("Dedicated Legal & International/Commercial infrastructure");
    }
    if (negotiationAvg < 64) {
      unmetReasons.push(`Requires 64+ average Negotiation/Law/Network skill (now ${negotiationAvg})`);
    }
  } else if (tierLabel === "CONTINENTAL_STAR") {
    if (stageOrder < 3) {
      unmetReasons.push(`Requires Established Domestic+ agency standing (now ${STAGE_LABEL_MAP[stage]})`);
    } else {
      metStrengths.push(`Established standing (${STAGE_LABEL_MAP[stage]})`);
    }
    if (rep < 50) {
      unmetReasons.push(`Needs 50+ Reputation (now ${rep})`);
    } else {
      metStrengths.push(`Strong standing (${rep} REP)`);
    }
    if (deals < 2) {
      unmetReasons.push(`Needs 2+ completed deals (now ${deals})`);
    }
  } else if (tierLabel === "ESTABLISHED_PRO") {
    if (stageOrder < 2 && rep < 26 && !player.recommendedBy && player.representationStatus !== "UNREPRESENTED") {
      unmetReasons.push("Needs Emerging Agency standing or unrepresented status");
    }
  }

  // Regional office / international reach gate for foreign stars
  const hqRegion = inferPlayerRegion(save.agencyBranding?.headquartersCountry || save.agent?.nationality || "Europe");
  const isForeign = player.region && player.region !== hqRegion;
  if (isForeign && tierLabel === "WORLD_CLASS") {
    const matchingOffice = (save.regionalOffices || []).find(
      (o) => o.isOpen && (String(o.region).toUpperCase().includes(player.region.toUpperCase()) || (o.marketPenetrationPct ?? 0) >= 45),
    );
    if (!matchingOffice && !depts.has("INTERNATIONAL_DESK")) {
      unmetReasons.push(`Foreign ${player.region} star expects an open International Desk or regional presence`);
    }
  }

  const maxAcceptableCommissionPct =
    tierLabel === "WORLD_CLASS" ? 5 : tierLabel === "CONTINENTAL_STAR" ? 7 : tierLabel === "ESTABLISHED_PRO" ? 8 : 10;

  const allowed =
    tierLabel === "WORLD_CLASS"
      ? stageOrder >= 4 && unmetReasons.length <= 1
      : tierLabel === "CONTINENTAL_STAR"
        ? stageOrder >= 3 || (stageOrder === 2 && player.representationStatus === "UNREPRESENTED" && unmetReasons.length <= 1)
        : true;

  const readinessScore = Math.max(
    10,
    Math.min(100, 88 - unmetReasons.length * 22 + metStrengths.length * 6),
  );

  return {
    tierLabel,
    allowed,
    readinessScore,
    unmetReasons,
    metStrengths,
    maxAcceptableCommissionPct,
  };
}

// ============================================================================
// 3. INTERNATIONAL EXPANSION & GRADUAL MARKET PENETRATION
// ============================================================================

export function getRegionalOfficeMinStage(office: RegionalOffice): AgencyStage {
  const reg = String(office.region || "").toUpperCase();
  if (reg.includes("EUROPE")) return "SMALL_AGENCY";
  if (reg.includes("SOUTH_AMERICA") || reg.includes("AFRICA")) return "ESTABLISHED_DOMESTIC";
  return "RECOGNIZED_INTERNATIONAL";
}

export function getRegionPenetrationForPlayer(save: AgentCareerSave, playerRegion: string): number {
  const hqRegion = inferPlayerRegion(save.agencyBranding?.headquartersCountry || save.agent?.nationality || "Europe");
  if (!playerRegion || playerRegion === hqRegion) return 100;

  const stage = save.agencyStage || evaluateAgentStageProgress(save).computedStage;
  const stageOrder = STAGE_ORDER_MAP[stage];
  const hasIntlDesk = (save.unlockedDepartments || []).includes("INTERNATIONAL_DESK");
  const openOffices = (save.regionalOffices || []).filter((o) => o.isOpen);

  const matchingOffice = openOffices.find((o) => {
    const r = String(o.region || "").toUpperCase();
    return r === playerRegion.toUpperCase() || r.includes(playerRegion.toUpperCase()) || playerRegion.toUpperCase().includes(r);
  });

  if (matchingOffice) {
    const base = matchingOffice.marketPenetrationPct ?? 24;
    const tierBoost = ((matchingOffice.tier || 1) - 1) * 18;
    const repBoost = matchingOffice.localRepAssigned ? 15 : 0;
    return Math.min(100, base + tierBoost + repBoost + (hasIntlDesk ? 12 : 0));
  }

  return Math.min(60, 12 + stageOrder * 6 + (hasIntlDesk ? 18 : 0));
}

export function openAgencyRegionalOffice(
  save: AgentCareerSave,
  officeId: string,
): { updatedSave: AgentCareerSave; success: boolean; message: string } {
  const offices = [...(save.regionalOffices || [])];
  const idx = offices.findIndex((o) => o.id === officeId);
  if (idx < 0) return { updatedSave: save, success: false, message: "Regional office not found." };

  const office = offices[idx];
  if (office.isOpen) return { updatedSave: save, success: false, message: "Regional office is already open." };

  const currentStage = save.agencyStage || evaluateAgentStageProgress(save).computedStage;
  const minStage = getRegionalOfficeMinStage(office);
  if (STAGE_ORDER_MAP[currentStage] < STAGE_ORDER_MAP[minStage]) {
    return {
      updatedSave: save,
      success: false,
      message: `Opening ${office.city || office.cityName || office.region} requires ${STAGE_LABEL_MAP[minStage]} standing.`,
    };
  }

  const setupCost = office.setupCost ?? Math.max(28000, (office.monthlyLeaseCost || office.monthlyCost || 4000) * 9);
  if (save.agent.funds < setupCost) {
    return {
      updatedSave: save,
      success: false,
      message: `Need €${setupCost.toLocaleString()} setup capital to open ${office.city || office.cityName || office.region}.`,
    };
  }

  const dateStr = save.dateString || `${save.currentDay || 1} Sep ${save.currentYear}`;
  const cityLabel = office.city || office.cityName || String(office.region);

  const opened: RegionalOffice = {
    ...office,
    isOpen: true,
    tier: Math.max(1, office.tier || 1),
    setupCost,
    monthlyLeaseCost: office.monthlyLeaseCost || office.monthlyCost || 4500,
    monthlyCost: office.monthlyCost || office.monthlyLeaseCost || 4500,
    marketPenetrationPct: Math.max(20, office.marketPenetrationPct || 22),
    localRepAssigned: office.localRepAssigned ?? false,
    clubsConnectedCount: Math.max(1, office.clubsConnectedCount || 1),
    establishedYear: save.currentYear || 2026,
  };
  offices[idx] = opened;

  const updated: AgentCareerSave = {
    ...save,
    regionalOffices: offices,
    agent: {
      ...save.agent,
      funds: save.agent.funds - setupCost,
      reputation: Math.min(99, save.agent.reputation + 2),
      activeOfficesCount: offices.filter((o) => o.isOpen).length,
    },
    financialLedger: [
      ...(save.financialLedger || []),
      {
        id: makeUniqueId("led_off"),
        date: dateStr,
        category: "OFFICE_LEASE",
        label: `Opened regional desk in ${cityLabel} (${opened.region})`,
        amount: -setupCost,
      },
    ],
    legacyTimeline: [
      {
        id: makeUniqueId("leg_off"),
        date: dateStr,
        stage: currentStage,
        headline: `International Expansion: ${cityLabel} Desk Opened`,
        detail: `Initial market penetration ${opened.marketPenetrationPct}%. Recruit a local representative to build club links and regional access.`,
        category: "EXPANSION" as const,
      },
      ...(save.legacyTimeline || []),
    ].slice(0, 60),
  };

  publishSharedWorldEvent({
    dateLabel: dateStr,
    sourceMode: "AGENT",
    type: "AGENCY_MILESTONE",
    headline: `${save.agent.agencyName} opens regional desk in ${cityLabel}`,
    detail: `Begins gradual expansion into ${opened.region} (${opened.marketPenetrationPct}% initial market penetration).`,
  });

  return {
    updatedSave: updated,
    success: true,
    message: `Opened ${cityLabel} office (${opened.marketPenetrationPct}% initial penetration). Recruit a local representative to scale reach.`,
  };
}

export function recruitRegionalRepresentative(
  save: AgentCareerSave,
  officeId: string,
): { updatedSave: AgentCareerSave; success: boolean; message: string } {
  const offices = [...(save.regionalOffices || [])];
  const idx = offices.findIndex((o) => o.id === officeId);
  if (idx < 0) return { updatedSave: save, success: false, message: "Regional office not found." };

  const office = offices[idx];
  if (!office.isOpen) return { updatedSave: save, success: false, message: "Open the office before hiring a local representative." };
  if (office.localRepAssigned) return { updatedSave: save, success: false, message: `${office.localRepName} is already operating this office.` };

  const hireFee = 12000;
  const monthlySalary = 3200;
  if (save.agent.funds < hireFee) {
    return { updatedSave: save, success: false, message: `Need €${hireFee.toLocaleString()} onboarding fee for a local representative.` };
  }

  const h = hashStr(`${save.id}_${officeId}`);
  const repName = `${LOCAL_REP_FIRST[h % LOCAL_REP_FIRST.length]} ${LOCAL_REP_LAST[(h * 3) % LOCAL_REP_LAST.length]}`;
  const dateStr = save.dateString || `${save.currentDay || 1} Sep ${save.currentYear}`;

  const nextPen = Math.min(88, (office.marketPenetrationPct ?? 22) + 20);
  offices[idx] = {
    ...office,
    localRepAssigned: true,
    localRepName: repName,
    localRepMonthlySalary: monthlySalary,
    staffCount: (office.staffCount || 0) + 1,
    clubsConnectedCount: (office.clubsConnectedCount || 1) + 3,
    marketPenetrationPct: nextPen,
  };

  const updated: AgentCareerSave = {
    ...save,
    regionalOffices: offices,
    agent: {
      ...save.agent,
      funds: save.agent.funds - hireFee,
      reputation: Math.min(99, save.agent.reputation + 1),
    },
    financialLedger: [
      ...(save.financialLedger || []),
      {
        id: makeUniqueId("led_lrep"),
        date: dateStr,
        category: "STAFF_PAYROLL",
        label: `Local Rep hired (${repName}) for ${office.city || office.cityName || office.region}`,
        amount: -hireFee,
      },
    ],
  };

  return {
    updatedSave: updated,
    success: true,
    message: `Recruited ${repName} as local representative (+20% penetration → ${nextPen}%, +3 regional club connections).`,
  };
}

export function upgradeAgencyRegionalOffice(
  save: AgentCareerSave,
  officeId: string,
): { updatedSave: AgentCareerSave; success: boolean; message: string } {
  const offices = [...(save.regionalOffices || [])];
  const idx = offices.findIndex((o) => o.id === officeId);
  if (idx < 0) return { updatedSave: save, success: false, message: "Regional office not found." };
  const office = offices[idx];
  if (!office.isOpen || (office.tier || 1) >= 3) {
    return { updatedSave: save, success: false, message: "Office must be open and below Tier 3." };
  }

  const currentStage = save.agencyStage || evaluateAgentStageProgress(save).computedStage;
  if ((office.tier || 1) >= 2 && STAGE_ORDER_MAP[currentStage] < 4) {
    return { updatedSave: save, success: false, message: "Tier 3 Continental Hub requires Recognized International standing." };
  }

  const baseSetup = office.setupCost || 40000;
  const upgradeCost = Math.round(baseSetup * 1.35);
  if (save.agent.funds < upgradeCost) {
    return { updatedSave: save, success: false, message: `Need €${upgradeCost.toLocaleString()} to upgrade office.` };
  }

  offices[idx] = {
    ...office,
    tier: (office.tier || 1) + 1,
    scoutingReachBonus: (office.scoutingReachBonus || office.scoutingDiscoveryBonus || 15) + 15,
    clubRelationshipBonus: (office.clubRelationshipBonus || office.clubRelationBonus || 10) + 8,
    marketPenetrationPct: Math.min(100, (office.marketPenetrationPct ?? 35) + 22),
    clubsConnectedCount: (office.clubsConnectedCount || 2) + 3,
    monthlyLeaseCost: Math.round((office.monthlyLeaseCost || office.monthlyCost || 4500) * 1.25),
    monthlyCost: Math.round((office.monthlyCost || office.monthlyLeaseCost || 4500) * 1.25),
  };

  return {
    updatedSave: {
      ...save,
      regionalOffices: offices,
      agent: { ...save.agent, funds: save.agent.funds - upgradeCost },
    },
    success: true,
    message: `Upgraded ${office.city || office.cityName || office.region} to Tier ${offices[idx].tier} (${offices[idx].marketPenetrationPct}% reach).`,
  };
}

export function closeAgencyRegionalOffice(
  save: AgentCareerSave,
  officeId: string,
): { updatedSave: AgentCareerSave; message: string } {
  const offices = (save.regionalOffices || []).map((o) =>
    o.id === officeId ? { ...o, isOpen: false, localRepAssigned: false, marketPenetrationPct: 0 } : o,
  );
  return {
    updatedSave: {
      ...save,
      regionalOffices: offices,
      agent: { ...save.agent, activeOfficesCount: offices.filter((o) => o.isOpen).length },
    },
    message: "Regional branch closed and recurring lease cancelled.",
  };
}

// ============================================================================
// 4. AGENCY DEPARTMENTS, STAFF HYDRATION & DELEGATION CONSEQUENCES
// ============================================================================

function inferStaffDepartment(role: string): AgencyDepartmentKey {
  const r = role.toLowerCase();
  if (r.includes("lawyer") || r.includes("legal") || r.includes("contract")) return "CONTRACT_LEGAL";
  if (r.includes("scout") || r.includes("youth") || r.includes("recruit")) return "TALENT_SCOUTING";
  if (r.includes("negotiator")) return "CONTRACT_NEGOTIATIONS";
  if (r.includes("financial") || r.includes("accountant") || r.includes("admin")) return "FINANCE_ADMIN";
  if (r.includes("regional") || r.includes("director")) return "INTERNATIONAL_DESK";
  if (r.includes("pr") || r.includes("media") || r.includes("commercial")) return "COMMERCIAL_MEDIA";
  if (r.includes("analyst") || r.includes("data")) return "PERFORMANCE_ANALYTICS";
  return "PLAYER_REPRESENTATION";
}

export function hydrateStaffMemberPhase4(member: AgencyStaffMember): AgencyStaffMember {
  if (member.department && member.reliability && member.authorityLimit && member.industryPersonality) {
    return member;
  }
  const h = hashStr(member.id + member.name);
  const exp = member.experience || 65;
  const personality: IndustryPersonality =
    member.industryPersonality || ALL_INDUSTRY_PERSONALITIES[h % ALL_INDUSTRY_PERSONALITIES.length];
  const dept = member.department || inferStaffDepartment(member.role || "Licensed Agent");

  return {
    ...member,
    department: dept,
    authorityLimit:
      member.authorityLimit || (exp >= 82 ? "SENIOR_AUTONOMY" : exp >= 65 ? "STANDARD_DELEGATION" : "ADVISORY_ONLY"),
    reliability: member.reliability ?? Math.max(40, Math.min(96, Math.round(exp * 0.72 + (h % 26)))),
    ambition: member.ambition ?? Math.max(35, Math.min(95, 45 + (h % 48))),
    negotiationSkill:
      member.negotiationSkill ?? Math.max(40, Math.min(96, exp + (dept === "CONTRACT_NEGOTIATIONS" || dept === "PLAYER_REPRESENTATION" ? 8 : -6))),
    scoutingSkill:
      member.scoutingSkill ?? Math.max(40, Math.min(96, exp + (dept === "TALENT_SCOUTING" ? 10 : -8))),
    clientCareSkill:
      member.clientCareSkill ?? Math.max(40, Math.min(96, exp + (dept === "PLAYER_REPRESENTATION" || dept === "COMMERCIAL_MEDIA" ? 8 : -4))),
    industryPersonality: personality,
    performanceScore: member.performanceScore ?? Math.max(48, Math.min(92, Math.round(exp * 0.85 + 10))),
    monthsAtAgency: member.monthsAtAgency ?? 0,
  };
}

export function hydrateAgentPhase4State(save: AgentCareerSave): AgentCareerSave {
  const stageAudit = evaluateAgentStageProgress(save);
  const nextOffices = (save.regionalOffices || []).map((o) => ({
    ...o,
    marketPenetrationPct: o.isOpen ? Math.max(20, o.marketPenetrationPct ?? 24) : o.marketPenetrationPct ?? 0,
    clubsConnectedCount: o.isOpen ? Math.max(1, o.clubsConnectedCount ?? 2) : o.clubsConnectedCount ?? 0,
  }));

  const next: AgentCareerSave = {
    ...save,
    staff: (save.staff || []).map(hydrateStaffMemberPhase4),
    staffCandidates: (save.staffCandidates || []).map(hydrateStaffMemberPhase4),
    regionalOffices: nextOffices,
    stageProgressAudit: {
      qualified: stageAudit.qualified,
      score: stageAudit.score,
      blockers: stageAudit.blockers,
      strengths: stageAudit.strengths,
    },
    industryAwards: save.industryAwards || [],
    legacyTimeline:
      save.legacyTimeline && save.legacyTimeline.length > 0
        ? save.legacyTimeline
        : [
            {
              id: `leg_found_${save.id}`,
              date: save.dateString || `1 September ${save.currentYear || 2026}`,
              stage: stageAudit.computedStage,
              headline: `Founded ${save.agent.agencyName}`,
              detail: `Entered the football representation business from ${save.agencyBranding?.headquartersCity || "HQ"}.`,
              category: "FOUNDING",
            },
          ],
  };
  return next;
}

export function assignAgencyEmployeeRole(
  save: AgentCareerSave,
  staffId: string,
  updates: {
    department?: AgencyDepartmentKey;
    authorityLimit?: AgencyStaffMember["authorityLimit"];
    delegatedTask?: StaffDelegationTask;
    delegatedClientId?: string;
  },
): { updatedSave: AgentCareerSave; message: string } {
  const staff = [...(save.staff || []).map(hydrateStaffMemberPhase4)];
  const idx = staff.findIndex((s) => s.id === staffId);
  if (idx < 0) return { updatedSave: save, message: "Employee not found." };

  const curr = staff[idx];
  const nextMember: AgencyStaffMember = {
    ...curr,
    department: updates.department || curr.department,
    authorityLimit: updates.authorityLimit || curr.authorityLimit,
    delegatedTask: updates.delegatedTask || curr.delegatedTask || "IDLE",
    delegatedClientId:
      updates.delegatedTask === "MANAGE_CLIENT"
        ? updates.delegatedClientId || curr.delegatedClientId || save.clients[0]?.id
        : updates.delegatedClientId ?? curr.delegatedClientId,
  };
  staff[idx] = nextMember;

  return {
    updatedSave: { ...save, staff },
    message: `Updated ${nextMember.name}: ${nextMember.department?.replace(/_/g, " ")} · ${(nextMember.authorityLimit || "STANDARD_DELEGATION").replace(/_/g, " ")}`,
  };
}

export function replaceUnderperformingEmployee(
  save: AgentCareerSave,
  staffId: string,
): { updatedSave: AgentCareerSave; message: string } {
  const member = (save.staff || []).find((s) => s.id === staffId);
  if (!member) return { updatedSave: save, message: "Employee not found." };
  const severance = Math.round((member.monthlySalary || 2000) * 0.5);
  const nextFunds = Math.max(0, save.agent.funds - severance);
  const nextStaff = (save.staff || []).filter((s) => s.id !== staffId);

  return {
    updatedSave: {
      ...save,
      staff: nextStaff,
      agent: { ...save.agent, funds: nextFunds, activeStaffCount: nextStaff.length },
    },
    message: `Released ${member.name} (€${severance.toLocaleString()} severance). Slot open for stronger hire.`,
  };
}

export function tickAgentStaffDelegation(
  save: AgentCareerSave,
  prevDays: number,
): AgentCareerSave {
  const daysNow = save.daysAdvanced || 0;
  const cycleNow = Math.floor(daysNow / 14);
  const cyclePrev = Math.floor(prevDays / 14);
  if (cycleNow <= cyclePrev || (save.staff || []).length === 0) return save;

  const dateStr = save.dateString || `${save.currentDay || 1} Sep ${save.currentYear}`;
  let clients = [...(save.clients || [])];
  let clubRels = { ...(save.agent?.clubRelationships || {}) };
  let inbox = [...(save.inboxMessages || [])];
  const staff = [...(save.staff || []).map(hydrateStaffMemberPhase4)];

  const updatedStaff = staff.map((st, idx) => {
    const task = st.delegatedTask || "IDLE";
    const rel = st.reliability ?? 68;
    const auth = st.authorityLimit || "STANDARD_DELEGATION";
    const riskRoll = hashStr(`${save.id}_${st.id}_${cycleNow}`) % 100;

    // Risky autonomy blunder check: giving Senior Autonomy to low-reliability (<56) employee can backfire
    if (auth === "SENIOR_AUTONOMY" && rel < 56 && riskRoll < 38) {
      if (clients[0]) {
        clients[0] = {
          ...clients[0],
          trustWithAgent: Math.max(15, clients[0].trustWithAgent - 4),
          clientMemoryLog: appendCharacterMemory(clients[0].clientMemoryLog, {
            date: dateStr,
            summary: `Agency associate ${st.name} mishandled communication without director sign-off.`,
            sentiment: "NEGATIVE",
            category: "DISAGREEMENT",
          }),
        };
      }
      inbox = [
        {
          id: `msg_staff_blunder_${st.id}_${cycleNow}`,
          date: dateStr,
          sender: st.name,
          category: "STAFF" as const,
          subject: `Staff Error: ${st.name} Overstepped Senior Authority`,
          body: `${st.name} (Reliability ${rel}) acted independently under Senior Autonomy and caused friction during outreach. Consider lowering authority or replacing them.`,
          priority: "URGENT" as const,
          isRead: false,
        },
        ...inbox,
      ];
      return {
        ...st,
        blundersCount: (st.blundersCount || 0) + 1,
        performanceScore: Math.max(28, (st.performanceScore ?? 65) - 9),
        lastTaskSummary: `Mistake under Senior Autonomy (-4 client trust). Review delegation.`,
      };
    }

    if (task === "MANAGE_CLIENT" && clients.length > 0) {
      const cIdx = Math.max(0, clients.findIndex((c) => c.id === st.delegatedClientId));
      const c = clients[cIdx] || clients[0];
      const trustBoost = auth === "SENIOR_AUTONOMY" ? 4 : 2;
      clients[cIdx] = {
        ...c,
        trustWithAgent: Math.min(100, c.trustWithAgent + trustBoost),
        happiness: Math.min(100, c.happiness + 3),
        lastContactDay: daysNow,
      };
      return {
        ...st,
        achievementsCount: (st.achievementsCount || 0) + 1,
        performanceScore: Math.min(98, (st.performanceScore ?? 68) + 2),
        lastTaskSummary: `Supported ${c.name} (+${trustBoost} trust & satisfaction maintained).`,
      };
    }

    if (task === "CONTACT_CLUBS") {
      const clubKeys = Object.keys(clubRels);
      const targetClub = clubKeys[idx % Math.max(1, clubKeys.length)] || "Brighton";
      clubRels[targetClub] = Math.min(100, (clubRels[targetClub] || 52) + 3);
      return {
        ...st,
        achievementsCount: (st.achievementsCount || 0) + 1,
        performanceScore: Math.min(98, (st.performanceScore ?? 68) + 2),
        lastTaskSummary: `Strengthened Sporting Director channel with ${targetClub} (+3 club link).`,
      };
    }

    return {
      ...st,
      monthsAtAgency: (st.monthsAtAgency || 0) + 0.5,
      lastTaskSummary:
        task === "FIND_CLIENTS"
          ? "Screened lower-division & expiring contracts for realistic prospects."
          : task === "HANDLE_RENEWALS"
            ? "Prepared contract wage benchmarks ahead of upcoming renewal talks."
            : st.lastTaskSummary || "Supporting ongoing agency operations.",
    };
  });

  // Gradual regional market penetration growth from active local representatives
  const nextOffices = (save.regionalOffices || []).map((o) => {
    if (!o.isOpen) return o;
    const growth = o.localRepAssigned ? 6 : 2;
    return {
      ...o,
      marketPenetrationPct: Math.min(100, (o.marketPenetrationPct ?? 22) + growth),
      clubsConnectedCount: o.localRepAssigned
        ? Math.min(20, (o.clubsConnectedCount ?? 2) + (cycleNow % 2 === 0 ? 1 : 0))
        : o.clubsConnectedCount ?? 1,
    };
  });

  return {
    ...save,
    staff: updatedStaff,
    clients,
    regionalOffices: nextOffices,
    inboxMessages: inbox,
    agent: {
      ...save.agent,
      clubRelationships: clubRels,
    },
  };
}

// ============================================================================
// 5. DYNAMIC RIVAL AGENCIES, INDUSTRY AWARDS & PLAYABLE ENDGAME
// ============================================================================

export function tickCompetingAgenciesAndAwards(
  save: AgentCareerSave,
  prevDays: number,
): AgentCareerSave {
  const daysNow = save.daysAdvanced || 0;
  const dateStr = save.dateString || `${save.currentDay || 1} Sep ${save.currentYear}`;
  let agencies = [...(save.competingAgencies || [])];
  let awards = [...(save.industryAwards || [])];
  let legacy = [...(save.legacyTimeline || [])];
  let triggered = new Set(save.triggeredEventKeys || []);
  let inbox = [...(save.inboxMessages || [])];
  let decisions = [...(save.pendingAgentDecisions || [])];

  // Dynamic rival agency moves every 20 days
  const rivalCycle = Math.floor(daysNow / 20);
  const prevCycle = Math.floor(prevDays / 20);
  if (rivalCycle > prevCycle && agencies.length > 0) {
    const agIdx = rivalCycle % agencies.length;
    const targetAg = { ...agencies[agIdx] };
    const h = hashStr(`${save.id}_rival_${rivalCycle}`);
    const unowned = SEPTEMBER_2026_ROSTER.filter(
      (p) => !(save.clients || []).some((c) => c.name.toLowerCase() === p.name.toLowerCase()),
    );
    const picked = unowned[(h * 13) % Math.max(1, unowned.length)];
    const hadCrisis = h % 7 === 0;

    if (hadCrisis) {
      targetAg.reputation = Math.max(18, targetAg.reputation - 2);
      targetAg.financialHealth = "STRAINED";
      targetAg.recentMoveSummary = `Lost senior client after fee dispute; reputation dipped to ${targetAg.reputation}.`;
    } else if (picked) {
      targetAg.reputation = Math.min(97, targetAg.reputation + (h % 3 === 0 ? 1 : 0));
      targetAg.clientCount += 1;
      targetAg.totalClientValueM = Number((targetAg.totalClientValueM + Math.max(1, picked.marketValue || 3)).toFixed(1));
      targetAg.financialHealth = targetAg.financialStrengthM >= 15 ? "STRONG" : "STABLE";
      targetAg.recentMoveSummary = `Signed ${picked.name} (${picked.club}, ${picked.ovr} OVR) & expanded market footprint.`;
      if (picked.ovr >= 79) {
        publishSharedWorldEvent({
          dateLabel: dateStr,
          sourceMode: "AGENT",
          type: "RIVAL_SIGNING",
          headline: `${targetAg.name} signs ${picked.name} (${picked.club})`,
          detail: `Rival representation house added ${picked.ovr} OVR talent from ${picked.league}.`,
          clubName: picked.club,
          playerName: picked.name,
        });
      }
    }
    agencies[agIdx] = targetAg;
  }

  // Annual Industry Awards & Rankings (triggered every 180 days from real simulated metrics)
  const awardCycle = Math.floor(daysNow / 180);
  const prevAwardCycle = Math.floor(prevDays / 180);
  if (awardCycle > prevAwardCycle && daysNow >= 180) {
    const awardKey = `agency_awards_cycle_${awardCycle}`;
    if (!triggered.has(awardKey)) {
      triggered.add(awardKey);
      const userClients = (save.clients || []).filter((c) => c.status === "ACTIVE");
      const userPortfolioM = Number(userClients.reduce((s, c) => s + (c.marketValue || 0), 0).toFixed(1));
      const userDeals = save.agent.careerStats?.transfersCompleted || 0;
      const userRep = save.reputationBreakdown?.overall ?? save.agent.reputation;
      const userIntl = (save.regionalOffices || []).filter((o) => o.isOpen).length;
      const userCare =
        userClients.length > 0
          ? Math.round(userClients.reduce((s, c) => s + (c.loyaltyScore ?? c.happiness ?? 65), 0) / userClients.length)
          : 50;

      const sortedByValue = [
        { name: save.agent.agencyName, val: userPortfolioM, isUser: true },
        ...agencies.map((a) => ({ name: a.name, val: a.totalClientValueM, isUser: false })),
      ].sort((a, b) => b.val - a.val);

      const hqCountry = (save.agencyBranding?.headquartersCountry || "Domestic").toLowerCase();
      const domesticRivals = agencies.filter((a) => a.hqCountry.toLowerCase() === hqCountry);
      const bestDomestic = [
        { name: save.agent.agencyName, score: userRep + userDeals * 2, isUser: true },
        ...domesticRivals.map((a) => ({ name: a.name, score: a.reputation + a.clientCount, isUser: false })),
      ].sort((a, b) => b.score - a.score)[0];

      const bestGlobal = [
        { name: save.agent.agencyName, score: userRep + userIntl * 4 + userDeals, isUser: true },
        ...agencies.map((a) => ({ name: a.name, score: a.reputation + a.operatingRegions.length * 4, isUser: false })),
      ].sort((a, b) => b.score - a.score)[0];

      const newAwards: AgencyIndustryAward[] = [
        {
          id: `awd_val_${awardCycle}`,
          season: save.currentYear || 2026,
          category: "MOST_VALUABLE_PORTFOLIO",
          title: "Highest Portfolio Market Value",
          recipientAgencyName: sortedByValue[0].name,
          isUserAgency: sortedByValue[0].isUser,
          metricSummary: `€${sortedByValue[0].val.toFixed(1)}M represented client portfolio`,
          awardedDate: dateStr,
        },
        {
          id: `awd_dom_${awardCycle}`,
          season: save.currentYear || 2026,
          category: "LEADING_COUNTRY_AGENCY",
          title: `Leading Agency in ${save.agencyBranding?.headquartersCountry || "Domestic Market"}`,
          recipientAgencyName: bestDomestic.name,
          isUserAgency: bestDomestic.isUser,
          metricSummary: `Composite rating ${bestDomestic.score} across deals & reputation`,
          awardedDate: dateStr,
        },
        {
          id: `awd_care_${awardCycle}`,
          season: save.currentYear || 2026,
          category: "CLIENT_CARE_EXCELLENCE",
          title: "Player Retention & Client Care Honour",
          recipientAgencyName: userCare >= 80 && userClients.length >= 3 ? save.agent.agencyName : agencies[1]?.name || save.agent.agencyName,
          isUserAgency: userCare >= 80 && userClients.length >= 3,
          metricSummary: userCare >= 80 && userClients.length >= 3 ? `${userCare}% average client loyalty` : "Benchmark: 80%+ loyalty across 3+ clients",
          awardedDate: dateStr,
        },
        {
          id: `awd_glob_${awardCycle}`,
          season: save.currentYear || 2026,
          category: "LEADING_GLOBAL_AGENCY",
          title: "Global Representation Agency of the Year",
          recipientAgencyName: bestGlobal.name,
          isUserAgency: bestGlobal.isUser,
          metricSummary: `Global Index ${bestGlobal.score}`,
          awardedDate: dateStr,
        },
      ];
      awards = [...newAwards, ...awards].slice(0, 24);
      const userWins = newAwards.filter((a) => a.isUserAgency);
      if (userWins.length > 0) {
        legacy = [
          {
            id: `leg_awd_${awardCycle}`,
            date: dateStr,
            stage: save.agencyStage || "STARTUP_AGENCY",
            headline: `Industry Honours: ${userWins.map((w) => w.title).join(" & ")}`,
            detail: userWins.map((w) => w.metricSummary).join(" · "),
            category: "AWARD" as const,
          },
          ...legacy,
        ].slice(0, 60);
        publishSharedWorldEvent({
          dateLabel: dateStr,
          sourceMode: "AGENT",
          type: "INDUSTRY_AWARD",
          headline: `${save.agent.agencyName} wins ${userWins[0].title}`,
          detail: userWins[0].metricSummary,
        });
      }
    }
  }

  // Stage transition legacy entry & playable Endgame challenges (Stage 5-6)
  const audit = evaluateAgentStageProgress(save);
  const currentStage = save.agencyStage || "STARTUP_AGENCY";
  if (STAGE_ORDER_MAP[audit.computedStage] > STAGE_ORDER_MAP[currentStage]) {
    legacy = [
      {
        id: `leg_stage_${audit.computedStage}_${daysNow}`,
        date: dateStr,
        stage: audit.computedStage,
        headline: `Reached ${STAGE_LABEL_MAP[audit.computedStage]}`,
        detail: audit.strengths.join(" · ") || "Holistic agency stature verified.",
        category: "EXPANSION" as const,
      },
      ...legacy,
    ].slice(0, 60);
    inbox = [
      {
        id: `msg_stage_${audit.computedStage}_${daysNow}`,
        date: dateStr,
        sender: "FIFA Football Agent Registry",
        category: "OTHER" as const,
        subject: `Agency Promoted: ${STAGE_LABEL_MAP[audit.computedStage]}`,
        body: `${save.agent.agencyName} has officially earned ${STAGE_LABEL_MAP[audit.computedStage]} recognition based on portfolio stature, completed deals, finances, and international footprint.`,
        priority: "IMPORTANT" as const,
        isRead: false,
      },
      ...inbox,
    ];
  }

  // Endgame pressure at Major / Elite Global tier
  if (STAGE_ORDER_MAP[audit.computedStage] >= 5) {
    const endgameCycle = Math.floor(daysNow / 28);
    const prevEndgame = Math.floor(prevDays / 28);
    if (endgameCycle > prevEndgame) {
      const endKey = `endgame_agent_${endgameCycle}`;
      if (!triggered.has(endKey)) {
        triggered.add(endKey);
        const topClient = (save.clients || [])
          .filter((c) => c.status === "ACTIVE")
          .sort((a, b) => b.ovr - a.ovr)[0];
        if (topClient) {
          const dec: AgentPendingDecision = {
            id: `dec_${endKey}`,
            date: dateStr,
            category: "CLIENT_REQUEST",
            title: `Elite Endgame Test: Superstar Demands & Rival Syndicate (${topClient.name})`,
            summary: `With ${save.agent.agencyName} operating at ${STAGE_LABEL_MAP[audit.computedStage]}, rival agencies are whispering to ${topClient.name} (${topClient.ovr} OVR) while global media scrutinizes your next contract move.`,
            clientId: topClient.id,
            clubName: topClient.club.name,
            resolved: false,
            options: [
              {
                id: "proactive",
                label: "Deploy Commercial & Legal Taskforce",
                detail: "Present a premier club/commercial roadmap and reinforce elite representation trust.",
                effectTag: "+Trust · Club Brief",
              },
              {
                id: "patient",
                label: "Hold Firm on Fee & Contract Discipline",
                detail: "Protect agency margin and avoid destabilizing current club ties.",
                effectTag: "+Margin · Minor Tension",
              },
            ],
          };
          decisions = [dec, ...decisions];
        }
      }
    }
  }

  return {
    ...save,
    agencyStage: audit.computedStage,
    stageProgressAudit: {
      qualified: audit.qualified,
      score: audit.score,
      blockers: audit.blockers,
      strengths: audit.strengths,
    },
    competingAgencies: agencies,
    industryAwards: awards,
    legacyTimeline: legacy,
    triggeredEventKeys: Array.from(triggered),
    inboxMessages: inbox,
    pendingAgentDecisions: decisions,
  };
}
