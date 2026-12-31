/**
 * ScoutPhase4Engine.ts
 *
 * Phase 4 systems for Scout Career:
 * - Expanded 10-rank progression (Amateur Independent -> Sporting Director) with non-automatic,
 *   board/vacancy/performance-gated promotions
 * - Chief Scout network management (scout reliability, strengths/weaknesses, regional familiarity
 *   accuracy effects, budget allocation across travel/analytics/youth)
 * - Head of Recruitment club recruitment philosophy & shortlist priority governance with Board pushback
 * - Director of Recruitment / Sporting Director strategic plans (bounded authority, never unchecked)
 * - Strict traceable recommendation-to-outcome ledger (Recommended -> Shortlisted -> Signed -> Proven Success)
 * - Living world events (managerial changes, financial squeezes, rival signings), simulated industry awards,
 *   and playable endgame challenges published to SharedWorldBridge
 */

import { makeUniqueId } from "../utils/uniqueId";
import {
  ClubRecruitmentStrategyConfig,
  DepartmentScout,
  LongTermStrategicPlan,
  ScoutCareerRank,
  ScoutCareerSave,
  ScoutDate,
  ScoutIndustryAward,
  ScoutRegionFocus,
  ShortlistEntry,
  TraceableScoutOutcome,
} from "../types/scoutCareer";
import {
  appendCharacterMemory,
  evaluatePersonalityPersuasion,
} from "./IndustryCharactersEngine";
import { publishSharedWorldEvent } from "./SharedWorldBridge";

function hashStr(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function clamp(n: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, n));
}

function fmtDate(d: ScoutDate): string {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${d.day} ${months[Math.max(0, Math.min(11, d.month - 1))]} ${d.year}`;
}

export const PHASE4_SCOUT_RANK_ORDER: ScoutCareerRank[] = [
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

export function normalizeScoutRank(rank: ScoutCareerRank): ScoutCareerRank {
  if (rank === "LEAD_SCOUT") return "REGIONAL_CHIEF_SCOUT";
  if (rank === "DIRECTOR_OF_SCOUTING") return "DIRECTOR_OF_RECRUITMENT";
  return rank;
}

export function getScoutRankIndex(rank: ScoutCareerRank): number {
  return PHASE4_SCOUT_RANK_ORDER.indexOf(normalizeScoutRank(rank));
}

export function getNextScoutRank(rank: ScoutCareerRank): ScoutCareerRank | undefined {
  const idx = getScoutRankIndex(rank);
  if (idx < 0 || idx >= PHASE4_SCOUT_RANK_ORDER.length - 1) return undefined;
  return PHASE4_SCOUT_RANK_ORDER[idx + 1];
}

// ============================================================================
// 1. NON-AUTOMATIC, CLUB-GATED PROMOTION LOGIC
// ============================================================================

export function isScoutPromotionEligibleAtClub(
  save: ScoutCareerSave,
  targetRank: ScoutCareerRank,
): { eligible: boolean; reason: string; reqSummary: string } {
  const normTarget = normalizeScoutRank(targetRank);
  const club = save.employment.clubName ? save.clubProfiles[save.employment.clubName] : undefined;
  const div = club?.divisionLevel ?? save.employment.clubTier ?? 4;
  const clubRep = club?.reputation ?? 50;
  const trust = save.employment.boardTrust ?? 50;
  const mgrTrust = save.employment.managerTrust ?? 50;
  const acc = save.profile.accuracyScore ?? 50;
  const rep = save.profile.reputation ?? 10;
  const asgDone = save.employment.assignmentsCompletedAtClub ?? 0;
  const recsDone = (save.formalRecommendations || []).filter(
    (r) => !club || r.targetClubName === club.clubName,
  ).length;
  const signings = save.stats.recommendedSigningsCompleted ?? 0;

  if (save.employment.status !== "EMPLOYED" || !club) {
    return {
      eligible: false,
      reason: "Internal club promotions require active club employment; secure a higher-tier role via job offers.",
      reqSummary: "Employed at club + formal board review",
    };
  }

  // Club tier capacity ceilings (e.g. lower-division club cannot have a full Premier-scale Sporting Director unless big enough)
  if ((normTarget === "SPORTING_DIRECTOR" || normTarget === "DIRECTOR_OF_RECRUITMENT") && (div > 2 || clubRep < 70)) {
    return {
      eligible: false,
      reason: `${club.clubName} (Div ${div}) does not carry a ${normTarget.replace(/_/g, " ").toLowerCase()} vacancy. Earn a move to a larger Division 1–2 club.`,
      reqSummary: "Division 1–2 club (Rep 70+) vacancy",
    };
  }
  if ((normTarget === "HEAD_OF_RECRUITMENT" || normTarget === "CHIEF_SCOUT") && (div > 3 || clubRep < 54)) {
    return {
      eligible: false,
      reason: `${club.clubName} operates with a lean scouting unit without an expanded department seat.`,
      reqSummary: "Division 1–3 club structure",
    };
  }

  const rules: Record<
    ScoutCareerRank,
    { minRep: number; minAcc: number; minTrust: number; minAsg: number; minRecs: number; minSignings: number }
  > = {
    AMATEUR_INDEPENDENT: { minRep: 0, minAcc: 0, minTrust: 0, minAsg: 0, minRecs: 0, minSignings: 0 },
    JUNIOR_SCOUT: { minRep: 18, minAcc: 48, minTrust: 55, minAsg: 0, minRecs: 0, minSignings: 0 },
    REGIONAL_SCOUT: { minRep: 32, minAcc: 56, minTrust: 64, minAsg: 1, minRecs: 1, minSignings: 0 },
    FIRST_TEAM_SCOUT: { minRep: 44, minAcc: 60, minTrust: 68, minAsg: 2, minRecs: 2, minSignings: 0 },
    SENIOR_SCOUT: { minRep: 56, minAcc: 65, minTrust: 72, minAsg: 3, minRecs: 3, minSignings: 0 },
    REGIONAL_CHIEF_SCOUT: { minRep: 66, minAcc: 69, minTrust: 74, minAsg: 3, minRecs: 4, minSignings: 1 },
    LEAD_SCOUT: { minRep: 66, minAcc: 69, minTrust: 74, minAsg: 3, minRecs: 4, minSignings: 1 },
    CHIEF_SCOUT: { minRep: 74, minAcc: 72, minTrust: 76, minAsg: 4, minRecs: 5, minSignings: 1 },
    HEAD_OF_RECRUITMENT: { minRep: 81, minAcc: 75, minTrust: 78, minAsg: 4, minRecs: 6, minSignings: 2 },
    DIRECTOR_OF_RECRUITMENT: { minRep: 87, minAcc: 78, minTrust: 80, minAsg: 5, minRecs: 7, minSignings: 2 },
    DIRECTOR_OF_SCOUTING: { minRep: 87, minAcc: 78, minTrust: 80, minAsg: 5, minRecs: 7, minSignings: 2 },
    SPORTING_DIRECTOR: { minRep: 92, minAcc: 80, minTrust: 84, minAsg: 6, minRecs: 8, minSignings: 3 },
  };

  const req = rules[normTarget];
  const blockers: string[] = [];
  if (rep < req.minRep) blockers.push(`Reputation ${rep}/${req.minRep}`);
  if (acc < req.minAcc) blockers.push(`Accuracy ${acc}%/${req.minAcc}%`);
  if (trust < req.minTrust || mgrTrust < Math.max(55, req.minTrust - 8)) {
    blockers.push(`Board/Manager Trust ${trust}/${req.minTrust}`);
  }
  if (asgDone < req.minAsg) blockers.push(`Club Briefs ${asgDone}/${req.minAsg}`);
  if (recsDone < req.minRecs) blockers.push(`Formal Dossiers ${recsDone}/${req.minRecs}`);
  if (signings < req.minSignings) blockers.push(`Completed Signings ${signings}/${req.minSignings}`);

  const reqSummary = `REP ${req.minRep}+ · ACC ${req.minAcc}% · Trust ${req.minTrust}+ · ${req.minAsg} briefs`;
  if (blockers.length > 0) {
    return {
      eligible: false,
      reason: `Promotion to ${normTarget.replace(/_/g, " ")} blocked: ${blockers.join(", ")}.`,
      reqSummary,
    };
  }

  return {
    eligible: true,
    reason: `Meets club hierarchy, board trust (${trust}/100), and verified scouting accuracy (${acc}%).`,
    reqSummary,
  };
}

export function evaluateClubInternalPromotion(
  save: ScoutCareerSave,
  reviewAvgScore: number,
): { eligible: boolean; nextRank?: ScoutCareerRank; reason: string } {
  const nextRank = getNextScoutRank(save.profile.rank);
  if (!nextRank) {
    return { eligible: false, reason: "Already at Sporting Director apex." };
  }
  if (reviewAvgScore < 80) {
    return {
      eligible: false,
      reason: `Review score ${reviewAvgScore}/100 below the 80+ executive promotion threshold.`,
    };
  }
  const gate = isScoutPromotionEligibleAtClub(save, nextRank);
  return {
    eligible: gate.eligible,
    nextRank: gate.eligible ? nextRank : undefined,
    reason: gate.reason,
  };
}

// ============================================================================
// 2. CHIEF SCOUT DEPARTMENT HYDRATION, REGIONAL FAMILIARITY & BUDGET ALLOCATION
// ============================================================================

const ALL_REGIONS: ScoutRegionFocus[] = [
  "EUROPE",
  "SOUTH_AMERICA",
  "EASTERN_EUROPE",
  "NORTH_AMERICA",
  "AFRICA",
  "ASIA",
];

const ADJACENT_REGION: Record<ScoutRegionFocus, ScoutRegionFocus[]> = {
  EUROPE: ["EASTERN_EUROPE", "SOUTH_AMERICA"],
  EASTERN_EUROPE: ["EUROPE", "ASIA"],
  SOUTH_AMERICA: ["NORTH_AMERICA", "EUROPE"],
  NORTH_AMERICA: ["SOUTH_AMERICA", "EUROPE"],
  AFRICA: ["EUROPE", "SOUTH_AMERICA"],
  ASIA: ["EASTERN_EUROPE", "EUROPE"],
};

export function hydrateDepartmentScoutPhase4(scout: DepartmentScout): DepartmentScout {
  if (
    scout.reliability !== undefined &&
    scout.strengths &&
    scout.weaknesses &&
    scout.regionalFamiliarity
  ) {
    return scout;
  }

  const h = hashStr(scout.id + scout.name);
  const homeReg = scout.regionSpecialty || scout.assignedRegion || "EUROPE";
  const fam: Partial<Record<ScoutRegionFocus, number>> = {};
  for (const reg of ALL_REGIONS) {
    if (reg === homeReg) {
      fam[reg] = 84 + (h % 13);
    } else if (ADJACENT_REGION[homeReg]?.includes(reg)) {
      fam[reg] = 56 + ((h * 3) % 16);
    } else {
      fam[reg] = 28 + ((h * 7) % 22);
    }
  }

  const strengths: string[] = [];
  const weaknesses: string[] = [];
  if (scout.judgingPotential >= 75) strengths.push("High-upside U21 projection");
  if (scout.judgingAbility >= 75) strengths.push("Sharp first-team readiness grading");
  if (scout.tacticalKnowledge >= 74) strengths.push("Strong system-role mapping");
  if (strengths.length === 0) strengths.push(`Established contacts in ${homeReg.replace(/_/g, " ")}`);

  if (scout.adaptability < 65) weaknesses.push("Struggles outside native scouting markets");
  if (scout.tacticalKnowledge < 65) weaknesses.push("Limited nuanced tactical system profiling");
  if (scout.judgingPotential < 68) weaknesses.push("Conservative on raw academy prospects");
  if (weaknesses.length === 0) weaknesses.push("Higher salary expectation in senior mandates");

  const reliability = scout.reliability ?? clamp(Math.round((scout.accuracyRating + scout.adaptability) / 2), 45, 95);

  return {
    ...scout,
    regionSpecialty: homeReg,
    reliability,
    strengths,
    weaknesses,
    regionalFamiliarity: fam,
    currentTaskNote:
      scout.currentTaskNote ||
      `Covering ${scout.assignedRegion.replace(/_/g, " ")} (${scout.assignedPriority.replace(/_/g, " ").toLowerCase()})`,
  };
}

export function computeScoutReportReliability(
  rawScout: DepartmentScout,
  targetRegion: ScoutRegionFocus,
  budgetAllocation?: { travelPct: number; analyticsPct: number; youthPct: number },
): {
  effectiveAccuracy: number;
  regionalFamiliarity: number;
  ovrNoiseSpread: number;
  unfamiliarWarning: boolean;
  note: string;
} {
  const scout = hydrateDepartmentScoutPhase4(rawScout);
  const fam = scout.regionalFamiliarity?.[targetRegion] ?? (scout.regionSpecialty === targetRegion ? 86 : 42);
  const rel = scout.reliability ?? scout.accuracyRating;
  const analyticsBonus = budgetAllocation ? Math.round((budgetAllocation.analyticsPct - 25) * 0.12) : 0;
  const travelMitigation = budgetAllocation && fam < 60 ? Math.round((budgetAllocation.travelPct - 35) * 0.15) : 0;

  const mismatchPenalty = fam < 52 ? Math.round((55 - fam) * 0.65) : 0;
  const effectiveAccuracy = clamp(
    Math.round(scout.accuracyRating * 0.6 + rel * 0.4 - mismatchPenalty + analyticsBonus + travelMitigation),
    35,
    97,
  );
  const ovrNoiseSpread = fam < 52 ? 5 : fam < 70 ? 3 : 2;
  const unfamiliarWarning = fam < 55;

  const note = unfamiliarWarning
    ? `Low ${targetRegion.replace(/_/g, " ")} familiarity (${fam}%) widens evaluation spread (±${ovrNoiseSpread} OVR).`
    : `Strong ${targetRegion.replace(/_/g, " ")} familiarity (${fam}%) · Reliability ${rel}%.`;

  return {
    effectiveAccuracy,
    regionalFamiliarity: fam,
    ovrNoiseSpread,
    unfamiliarWarning,
    note,
  };
}

export function allocateScoutingDepartmentBudget(
  save: ScoutCareerSave,
  allocation: { travelPct: number; analyticsPct: number; youthPct: number },
): { updatedSave: ScoutCareerSave; success: boolean; message: string } {
  if (!save.department.unlocked) {
    return {
      updatedSave: save,
      success: false,
      message: "Unlock Chief Scout or higher leadership role before configuring department budget splits.",
    };
  }
  const rawT = allocation.travelPct;
  const rawA = allocation.analyticsPct;
  const rawY = allocation.youthPct;
  if (
    !Number.isFinite(rawT) ||
    !Number.isFinite(rawA) ||
    !Number.isFinite(rawY)
  ) {
    return {
      updatedSave: save,
      success: false,
      message: "Budget percentages must be valid finite numbers.",
    };
  }
  if (rawT < 0 || rawA < 0 || rawY < 0) {
    return {
      updatedSave: save,
      success: false,
      message: "Budget percentages cannot be negative.",
    };
  }
  if (rawT > 100 || rawA > 100 || rawY > 100) {
    return {
      updatedSave: save,
      success: false,
      message: "Each budget percentage must be between 0% and 100%.",
    };
  }
  const rawSum = rawT + rawA + rawY;
  if (rawSum <= 0) {
    return {
      updatedSave: save,
      success: false,
      message: "Budget percentages must total more than 0%.",
    };
  }
  const normT = Math.round((rawT / rawSum) * 100);
  const normA = Math.round((rawA / rawSum) * 100);
  const normY = 100 - normT - normA;
  if (normT < 0 || normA < 0 || normY < 0) {
    return {
      updatedSave: save,
      success: false,
      message: "Budget split could not be normalized to non-negative percentages.",
    };
  }

  const nextSave: ScoutCareerSave = {
    ...save,
    updatedAt: Date.now(),
    department: {
      ...save.department,
      budgetAllocation: {
        travelPct: normT,
        analyticsPct: normA,
        youthPct: normY,
      },
    },
  };

  return {
    updatedSave: nextSave,
    success: true,
    message: `Updated department budget split: ${normT}% Field Travel · ${normA}% Data/Video · ${normY}% Youth Discovery.`,
  };
}

export function assignDepartmentScoutPhase4(
  save: ScoutCareerSave,
  scoutId: string,
  region: ScoutRegionFocus,
  priority: DepartmentScout["assignedPriority"],
): { updatedSave: ScoutCareerSave; message: string; warning?: string } {
  const target = save.department.staffScouts.find((s) => s.id === scoutId);
  if (!target) return { updatedSave: save, message: "Staff scout not found." };

  const hydrated = hydrateDepartmentScoutPhase4(target);
  const check = computeScoutReportReliability(hydrated, region, save.department.budgetAllocation);

  const nextStaff = save.department.staffScouts.map((s) =>
    s.id === scoutId
      ? {
          ...hydrateDepartmentScoutPhase4(s),
          assignedRegion: region,
          assignedPriority: priority,
          currentTaskNote: `Assigned to ${region.replace(/_/g, " ")} (${priority.replace(/_/g, " ")}) — ${check.regionalFamiliarity}% familiarity`,
        }
      : s,
  );

  return {
    updatedSave: {
      ...save,
      updatedAt: Date.now(),
      department: {
        ...save.department,
        staffScouts: nextStaff,
      },
    },
    message: `Assigned ${target.name} to ${region.replace(/_/g, " ")} (${priority.replace(/_/g, " ")}).`,
    warning: check.unfamiliarWarning ? check.note : undefined,
  };
}

// ============================================================================
// 3. HEAD OF RECRUITMENT STRATEGY & SHORTLIST GOVERNANCE
// ============================================================================

export function hasRecruitmentStrategyAuthority(rank: ScoutCareerRank): boolean {
  return (
    rank === "HEAD_OF_RECRUITMENT" ||
    rank === "DIRECTOR_OF_RECRUITMENT" ||
    rank === "DIRECTOR_OF_SCOUTING" ||
    rank === "SPORTING_DIRECTOR"
  );
}

export function hasDirectorPlanAuthority(rank: ScoutCareerRank): boolean {
  return (
    rank === "DIRECTOR_OF_RECRUITMENT" ||
    rank === "DIRECTOR_OF_SCOUTING" ||
    rank === "SPORTING_DIRECTOR"
  );
}

export function setClubRecruitmentStrategy(
  save: ScoutCareerSave,
  input: {
    mode: ClubRecruitmentStrategyConfig["mode"];
    maxTargetAge: number;
    maxTransferFeeM: number;
    youthQuotaPct: number;
    priorityPositions: string[];
    targetRegions: ScoutRegionFocus[];
  },
): { updatedSave: ScoutCareerSave; approved: boolean; message: string } {
  if (save.employment.status !== "EMPLOYED" || !save.employment.clubName) {
    return { updatedSave: save, approved: false, message: "Must be employed by a club to set recruitment strategy." };
  }
  if (!hasRecruitmentStrategyAuthority(save.profile.rank)) {
    return {
      updatedSave: save,
      approved: false,
      message: "Defining club-wide recruitment philosophy requires Head of Recruitment or higher.",
    };
  }

  const club = save.clubProfiles[save.employment.clubName];
  if (!club) return { updatedSave: save, approved: false, message: "Employer club profile not found." };

  const budget = Math.max(1, club.transferBudget || 10);
  const feeOverreach = input.maxTransferFeeM > budget * 1.15;
  const winNowOnShoestring = input.mode === "WIN_NOW_PRIME" && budget < 12;
  const veteranHeavyAtYouthClub =
    club.recruitmentPhilosophy === "YOUTH_DEVELOPMENT" && input.maxTargetAge > 28 && input.youthQuotaPct < 25;

  const chairman = (save.clubStaffPersonas || []).find((s) => s.role === "CHAIRMAN" || s.role === "SPORTING_DIRECTOR");
  const persuasion = evaluatePersonalityPersuasion({
    personality: chairman?.industryPersonality || "RELATIONSHIP_ORIENTED",
    relationship: chairman?.relationship ?? 60,
    trust: save.employment.boardTrust,
    evidenceStrength: clamp(save.profile.accuracyScore ?? 65, 30, 95),
    financialDiscipline: feeOverreach ? 28 : 82,
    tacticalAlignment: 74,
    youthOrientation: input.youthQuotaPct,
    userReputation: save.profile.reputation,
  });

  let approvedByBoard = !feeOverreach && !winNowOnShoestring;
  if (veteranHeavyAtYouthClub && !persuasion.accepted) {
    approvedByBoard = false;
  }

  const pushbackReasons: string[] = [];
  if (feeOverreach) {
    pushbackReasons.push(`Proposed €${input.maxTransferFeeM}M target ceiling exceeds ${club.clubName}'s €${budget}M budget.`);
  }
  if (winNowOnShoestring) {
    pushbackReasons.push("Board rejected Win-Now marquee mandate given limited division cashflow; switch to Youth Resale or Free & Loans.");
  }
  if (veteranHeavyAtYouthClub && !approvedByBoard) {
    pushbackReasons.push("Leadership pushed back against raising max age above 28 without keeping a 25%+ U23 quota.");
  }

  const boardPushbackNote =
    pushbackReasons.length > 0
      ? pushbackReasons.join(" ")
      : `Board & Manager endorsed ${input.mode.replace(/_/g, " ").toLowerCase()} mandate (${input.youthQuotaPct}% youth quota, ≤€${Math.min(input.maxTransferFeeM, budget)}M ceiling).`;

  const config: ClubRecruitmentStrategyConfig = {
    clubName: club.clubName,
    mode: approvedByBoard ? input.mode : save.recruitmentStrategy?.mode || "BALANCED_VALUE",
    maxTargetAge: clamp(input.maxTargetAge, 20, 34),
    maxTransferFeeM: approvedByBoard ? input.maxTransferFeeM : Math.min(input.maxTransferFeeM, budget),
    youthQuotaPct: clamp(input.youthQuotaPct, 0, 100),
    priorityPositions: input.priorityPositions.length > 0 ? input.priorityPositions : club.weakPositions.slice(0, 3),
    targetRegions: input.targetRegions.length > 0 ? input.targetRegions : [club.region],
    approvedByBoard,
    boardPushbackNote,
    lastUpdatedDate: save.currentDate,
  };

  const nextTrust = clamp(save.employment.boardTrust + (approvedByBoard ? 2 : -3), 0, 100);
  const nextClubs = {
    ...save.clubProfiles,
    [club.clubName]: {
      ...club,
      recruitmentPhilosophy: approvedByBoard
        ? input.mode === "YOUTH_RESALE"
          ? "YOUTH_DEVELOPMENT"
          : input.mode === "WIN_NOW_PRIME"
            ? "GALACTICO_WIN_NOW"
            : input.mode === "FREE_AND_LOANS"
              ? "DATA_VALUE_HUNTER"
              : "BALANCED_COMPETITOR"
        : club.recruitmentPhilosophy,
    },
  };

  return {
    updatedSave: {
      ...save,
      updatedAt: Date.now(),
      recruitmentStrategy: config,
      clubProfiles: nextClubs,
      employment: {
        ...save.employment,
        boardTrust: nextTrust,
      },
      careerHistoryLog: [
        {
          id: makeUniqueId("shist_strat"),
          date: save.currentDate,
          category: "STAFF_MEETING" as const,
          title: approvedByBoard
            ? `Adopted ${input.mode.replace(/_/g, " ")} Recruitment Policy`
            : `Board Rejected Strategy Proposal at ${club.clubName}`,
          detail: boardPushbackNote,
          clubName: club.clubName,
        },
        ...(save.careerHistoryLog || []),
      ].slice(0, 140),
    },
    approved: approvedByBoard,
    message: boardPushbackNote,
  };
}

export function manageShortlistPriority(
  save: ScoutCareerSave,
  playerId: string,
  priority: ShortlistEntry["priority"],
  status?: ShortlistEntry["status"],
): { updatedSave: ScoutCareerSave; message: string } {
  const exists = save.shortlist.some((s) => s.playerId === playerId);
  if (!exists) return { updatedSave: save, message: "Target is not on club shortlist." };
  const player = save.players[playerId];
  return {
    updatedSave: {
      ...save,
      updatedAt: Date.now(),
      shortlist: save.shortlist.map((s) =>
        s.playerId === playerId ? { ...s, priority, status: status || s.status } : s,
      ),
    },
    message: `Updated ${player?.name || "target"} shortlist priority to ${priority.replace(/_/g, " ")}.`,
  };
}

// ============================================================================
// 4. DIRECTOR / SPORTING DIRECTOR STRATEGIC PLANS & MEDIATION (FINITE AUTHORITY)
// ============================================================================

export function submitDirectorStrategicPlan(
  save: ScoutCareerSave,
  input: {
    title: string;
    targetLeagueFinish: string;
    academyIntegrationPct: number;
    netSpendCapM: number;
    requestedDeptBudgetEur: number;
    recommendedStaffCapacity: number;
  },
): { updatedSave: ScoutCareerSave; plan: LongTermStrategicPlan | null; message: string } {
  if (save.employment.status !== "EMPLOYED" || !save.employment.clubName) {
    return { updatedSave: save, plan: null, message: "Strategic planning requires an active club appointment." };
  }
  if (!hasDirectorPlanAuthority(save.profile.rank)) {
    return {
      updatedSave: save,
      plan: null,
      message: "Multi-window Board Strategic Plans unlock at Director of Recruitment or Sporting Director.",
    };
  }

  const club = save.clubProfiles[save.employment.clubName];
  if (!club) return { updatedSave: save, plan: null, message: "Club profile missing." };

  const currentBudget = Math.max(8000, save.department.monthlyBudget || 18000);
  const transferCeiling = Math.max(2, club.transferBudget || 10);
  const trust = save.employment.boardTrust ?? 65;

  const overSpend = input.netSpendCapM > transferCeiling * 1.35;
  const overDept = input.requestedDeptBudgetEur > currentBudget * 2.1;
  const moderateStretch = input.requestedDeptBudgetEur > currentBudget * 1.45 || input.netSpendCapM > transferCeiling;

  let boardApprovalStatus: LongTermStrategicPlan["boardApprovalStatus"] = "APPROVED";
  let boardCondition = "";
  let grantedBudget = input.requestedDeptBudgetEur;

  if (trust < 55 || (overSpend && overDept)) {
    boardApprovalStatus = "REJECTED";
    boardCondition = `Chairman vetoed proposal: financial cap (€${input.netSpendCapM}M) and scouting ask (€${input.requestedDeptBudgetEur.toLocaleString()}/mo) outpace club sustainability & Board Trust (${trust}/100).`;
    grantedBudget = currentBudget;
  } else if (overSpend || overDept || moderateStretch) {
    boardApprovalStatus = "CONDITIONAL";
    grantedBudget = Math.min(input.requestedDeptBudgetEur, Math.round(currentBudget * 1.35));
    boardCondition = `Board approved conditionally with Manager & Finance alignment: scouting budget capped at €${grantedBudget.toLocaleString()}/mo and net spend trimmed toward €${transferCeiling}M.`;
  } else {
    boardApprovalStatus = "APPROVED";
    boardCondition = `Full Board ratification: ${club.clubName} backed your multi-window plan and expanded monthly scouting operations to €${grantedBudget.toLocaleString()}/mo.`;
  }

  const plan: LongTermStrategicPlan = {
    id: makeUniqueId("plan"),
    createdDate: save.currentDate,
    clubName: club.clubName,
    title: input.title.trim() || `${save.seasonLabel} Multi-Window Recruitment Blueprint`,
    targetLeagueFinish: input.targetLeagueFinish || "Top-half consolidation & European push",
    academyIntegrationPct: clamp(input.academyIntegrationPct, 5, 75),
    netSpendCapM: input.netSpendCapM,
    requestedDeptBudgetEur: input.requestedDeptBudgetEur,
    recommendedStaffCapacity: clamp(input.recommendedStaffCapacity, 2, 12),
    boardApprovalStatus,
    boardCondition,
  };

  const nextSave: ScoutCareerSave = {
    ...save,
    updatedAt: Date.now(),
    strategicPlans: [plan, ...(save.strategicPlans || [])].slice(0, 15),
    department: {
      ...save.department,
      monthlyBudget: boardApprovalStatus !== "REJECTED" ? Math.max(currentBudget, grantedBudget) : currentBudget,
    },
    employment: {
      ...save.employment,
      boardTrust: clamp(
        save.employment.boardTrust + (boardApprovalStatus === "APPROVED" ? 4 : boardApprovalStatus === "CONDITIONAL" ? 1 : -3),
        0,
        100,
      ),
    },
    careerHistoryLog: [
      {
        id: makeUniqueId("shist_plan"),
        date: save.currentDate,
        category: "STAFF_MEETING" as const,
        title: `Strategic Plan (${boardApprovalStatus}): ${plan.title}`,
        detail: boardCondition,
        clubName: club.clubName,
      },
      ...(save.careerHistoryLog || []),
    ].slice(0, 140),
  };

  return { updatedSave: nextSave, plan, message: boardCondition };
}

export function mediateRecruitmentDisagreement(
  save: ScoutCareerSave,
  meetingId: string,
  disagreementId: string,
  choice: "A" | "B" | "COMPROMISE",
): { updatedSave: ScoutCareerSave; message: string } {
  const meetings = [...(save.scheduledMeetings || [])];
  const mIdx = meetings.findIndex((m) => m.id === meetingId);
  if (mIdx < 0) return { updatedSave: save, message: "Meeting not found." };

  const mtg = meetings[mIdx];
  const dis = mtg.disagreements.find((d) => d.id === disagreementId);
  if (!dis) return { updatedSave: save, message: "Disagreement not found." };

  const summary =
    choice === "COMPROMISE"
      ? `Brokered balanced compromise between ${dis.sideAStaffName} (${dis.sideARole}) and ${dis.sideBStaffName} (${dis.sideBRole}).`
      : choice === "A"
        ? `Backed ${dis.sideAStaffName}'s stance (${dis.sideARole}) over ${dis.sideBStaffName}.`
        : `Backed ${dis.sideBStaffName}'s stance (${dis.sideBRole}) over ${dis.sideAStaffName}.`;

  meetings[mIdx] = {
    ...mtg,
    disagreements: mtg.disagreements.map((d) =>
      d.id === disagreementId ? { ...d, resolved: true, favoredSide: choice, resolutionSummary: summary } : d,
    ),
  };

  const personas = (save.clubStaffPersonas || []).map((st) => {
    if (st.name === dis.sideAStaffName) {
      const delta = choice === "A" ? 5 : choice === "COMPROMISE" ? 2 : -3;
      return {
        ...st,
        trust: clamp(st.trust + delta, 5, 100),
        relationship: clamp(st.relationship + (delta > 0 ? 3 : -2), 5, 100),
        memoryLog: appendCharacterMemory(st.memoryLog, {
          date: fmtDate(save.currentDate),
          summary,
          sentiment: delta >= 0 ? "POSITIVE" : "NEGATIVE",
          category: "MEETING",
        }),
      };
    }
    if (st.name === dis.sideBStaffName) {
      const delta = choice === "B" ? 5 : choice === "COMPROMISE" ? 2 : -3;
      return {
        ...st,
        trust: clamp(st.trust + delta, 5, 100),
        relationship: clamp(st.relationship + (delta > 0 ? 3 : -2), 5, 100),
        memoryLog: appendCharacterMemory(st.memoryLog, {
          date: fmtDate(save.currentDate),
          summary,
          sentiment: delta >= 0 ? "POSITIVE" : "NEGATIVE",
          category: "MEETING",
        }),
      };
    }
    return st;
  });

  return {
    updatedSave: {
      ...save,
      updatedAt: Date.now(),
      scheduledMeetings: meetings,
      clubStaffPersonas: personas,
      employment: {
        ...save.employment,
        boardTrust: clamp(save.employment.boardTrust + (choice === "COMPROMISE" ? 2 : 1), 0, 100),
      },
    },
    message: summary,
  };
}

// ============================================================================
// 5. TRACEABLE RECOMMENDATION-TO-OUTCOME LEDGER (STRICT DISTINCTION)
// ============================================================================

export function computeTraceableScoutLedger(save: ScoutCareerSave): TraceableScoutOutcome[] {
  const recs = save.formalRecommendations || [];
  const shortlistMap = new Map(save.shortlist.map((s) => [s.playerId, s]));
  const outcomesMap = new Map(save.transferOutcomes.map((o) => [o.playerId, o]));

  return recs.map((r) => {
    const sl = shortlistMap.get(r.playerId);
    const outcome = outcomesMap.get(r.playerId);
    const player = save.players[r.playerId];
    const isSigned =
      r.status === "SIGNED" || outcome?.decision === "SIGNED" || sl?.status === "SIGNED";
    const isRejectedOrLost =
      !isSigned &&
      (r.status === "REJECTED" ||
        r.status === "NO_LONGER_AVAILABLE" ||
        sl?.status === "REJECTED" ||
        sl?.status === "LOST_TO_RIVAL");

    const isProvenSuccess = Boolean(
      isSigned &&
        (outcome?.postWindowVerdict === "MASTERSTROKE" ||
          outcome?.postWindowVerdict === "SOLID_SIGNING" ||
          (player &&
            ((outcome?.ovrAtSigning && player.trueOvr >= outcome.ovrAtSigning + 1) ||
              player.avgMatchRating >= 7.0))),
    );

    const isShortlisted =
      !isSigned &&
      !isRejectedOrLost &&
      (r.status === "ADDED_TO_SHORTLIST" ||
        r.status === "APPROVED_FOR_RECRUITMENT" ||
        r.status === "NEGOTIATIONS_STARTED" ||
        Boolean(sl));

    const stageReached: TraceableScoutOutcome["stageReached"] = isProvenSuccess
      ? "PROVEN_SUCCESS"
      : isSigned
        ? "SIGNED"
        : isRejectedOrLost
          ? "REJECTED_OR_LOST"
          : isShortlisted
            ? "SHORTLISTED"
            : "RECOMMENDED";

    const summary =
      stageReached === "PROVEN_SUCCESS"
        ? `Signed${outcome?.feePaid ? ` (€${outcome.feePaid}M)` : ""} and proved immediate first-team/development impact (${player?.trueOvr ?? outcome?.ovrAtSigning ?? "?"} OVR).`
        : stageReached === "SIGNED"
          ? `Signed by ${r.targetClubName}${outcome?.feePaid ? ` for €${outcome.feePaid}M` : ""}. Tracking post-transfer minutes & growth.`
          : stageReached === "SHORTLISTED"
            ? `Active on ${r.targetClubName} recruitment shortlist (${r.status.replace(/_/g, " ").toLowerCase()}).`
            : stageReached === "REJECTED_OR_LOST"
              ? `${r.status === "NO_LONGER_AVAILABLE" || sl?.status === "LOST_TO_RIVAL" ? "Missed / signed elsewhere" : "Turned down by recruitment panel"} (${r.clubResponseType?.replace(/_/g, " ") || "closed"}).`
              : `Submitted dossier awaiting shortlist conversion.`;

    return {
      recommendationId: r.id,
      playerId: r.playerId,
      playerName: r.playerName,
      position: r.playerPosition,
      targetClubName: r.targetClubName,
      verdict: r.verdict,
      stageReached,
      feePaidM: outcome?.feePaid,
      currentOvr: player?.trueOvr,
      avgRatingAfterMove: player?.avgMatchRating,
      summary,
    };
  });
}

// ============================================================================
// 6. HYDRATION, LIVING WORLD EVENTS, AWARDS & PLAYABLE ENDGAME CHALLENGES
// ============================================================================

const MANAGER_POOL = [
  "Marco Bellini",
  "Jonas Lindholm",
  "Henrik Vestergaard",
  "Raul Mendoza",
  "Thomas Keller",
  "Sander Bakker",
  "Damien Moreau",
  "Victor Almeida",
];

export function hydrateScoutPhase4State(save: ScoutCareerSave): ScoutCareerSave {
  const hydratedStaff = (save.department?.staffScouts || []).map(hydrateDepartmentScoutPhase4);
  const hydratedCandidates = (save.department?.hireableCandidates || []).map(hydrateDepartmentScoutPhase4);

  return {
    ...save,
    department: {
      ...save.department,
      staffScouts: hydratedStaff,
      hireableCandidates: hydratedCandidates,
      budgetAllocation: save.department?.budgetAllocation || {
        travelPct: 40,
        analyticsPct: 30,
        youthPct: 30,
      },
    },
    strategicPlans: save.strategicPlans || [],
    scoutAwards: save.scoutAwards || [],
    triggeredEventKeys: save.triggeredEventKeys || [],
  };
}

export function tickScoutPhase4LivingWorldAndEndgame(
  rawSave: ScoutCareerSave,
  prevDays: number,
): { updatedSave: ScoutCareerSave; pauseMessage?: string } {
  let save = hydrateScoutPhase4State(rawSave);
  const daysNow = save.stats.daysAdvanced || 0;
  const triggered = new Set(save.triggeredEventKeys || []);
  let inbox = [...save.inbox];
  let clubProfiles = { ...save.clubProfiles };
  let shortlist = [...save.shortlist];
  let awards = [...(save.scoutAwards || [])];
  let history = [...(save.careerHistoryLog || [])];
  let pauseMessage: string | undefined;
  const dateLabel = fmtDate(save.currentDate);

  // 1. Living Football World Cycle every 30 days: managerial changes, club finance shifts, rival shortlist raids
  const worldCycle = Math.floor(daysNow / 30);
  const prevWorldCycle = Math.floor(prevDays / 30);
  if (worldCycle > prevWorldCycle && daysNow >= 30) {
    const worldKey = `scout_world_cycle_${worldCycle}`;
    if (!triggered.has(worldKey)) {
      triggered.add(worldKey);
      const clubList = Object.values(clubProfiles);
      if (clubList.length > 0) {
        const h = hashStr(`${save.id}_${worldCycle}`);
        const pickedClub = clubList[h % clubList.length];
        const newMgr = MANAGER_POOL[h % MANAGER_POOL.length];
        if (pickedClub && pickedClub.managerName !== newMgr) {
          clubProfiles[pickedClub.clubName] = {
            ...pickedClub,
            managerName: newMgr,
            formation: h % 2 === 0 ? "4-2-3-1" : "3-4-2-1",
          };
          publishSharedWorldEvent({
            dateLabel,
            sourceMode: "SCOUT",
            type: "MANAGERIAL_CHANGE",
            headline: `${pickedClub.clubName} appoint ${newMgr} as First-Team Manager`,
            detail: `Tactical shift to ${clubProfiles[pickedClub.clubName].formation} adjusts immediate recruitment priorities in ${pickedClub.league}.`,
            clubName: pickedClub.clubName,
            league: pickedClub.league,
          });
          if (pickedClub.clubName === save.employment.clubName) {
            inbox.unshift({
              id: `msg_mgr_${worldCycle}`,
              date: save.currentDate,
              fromName: pickedClub.sportingDirector,
              fromRole: "Sporting Director",
              clubName: pickedClub.clubName,
              category: "MEETING",
              subject: `Managerial Change at ${pickedClub.clubName}: ${newMgr} Appointed`,
              body: `${newMgr} has taken charge with a ${clubProfiles[pickedClub.clubName].formation} tactical blueprint. Realign shortlist targets and defensive/attacking profiles accordingly.`,
              read: false,
              actioned: false,
            });
            pauseMessage = `Managerial change at ${pickedClub.clubName}: ${newMgr} appointed.`;
          }
        }

        // Club financial shift
        const finClub = clubList[(h * 5) % clubList.length];
        if (finClub) {
          const crisis = h % 3 === 0;
          const nextBudget = crisis
            ? Math.max(1, Number((finClub.transferBudget * 0.72).toFixed(1)))
            : Number((finClub.transferBudget * 1.18 + 2).toFixed(1));
          clubProfiles[finClub.clubName] = {
            ...clubProfiles[finClub.clubName],
            transferBudget: nextBudget,
          };
          if (crisis) {
            publishSharedWorldEvent({
              dateLabel,
              sourceMode: "SCOUT",
              type: "FINANCIAL_CRISIS",
              headline: `${finClub.clubName} tighten transfer budget (€${nextBudget}M)`,
              detail: `Financial fair-play discipline restricts marquee spending in ${finClub.league}.`,
              clubName: finClub.clubName,
              league: finClub.league,
            });
          }
        }

        // Rival club steals an unacted shortlist target
        const vulnerable = shortlist.find((s) => s.status === "SHORTLISTED" && s.clubInterestLevel < 80);
        if (vulnerable) {
          const pl = save.players[vulnerable.playerId];
          const rivalClub = clubList.find((c) => c.clubName !== save.employment.clubName && c.tier <= 2);
          if (pl && rivalClub) {
            shortlist = shortlist.map((s) =>
              s.playerId === vulnerable.playerId ? { ...s, status: "LOST_TO_RIVAL" } : s,
            );
            publishSharedWorldEvent({
              dateLabel,
              sourceMode: "SCOUT",
              type: "RIVAL_SIGNING",
              headline: `${rivalClub.clubName} hijack shortlist target ${pl.name}`,
              detail: `Moved decisively before ${save.employment.clubName || "your club"} opened formal talks.`,
              clubName: rivalClub.clubName,
              playerName: pl.name,
              league: rivalClub.league,
            });
          }
        }
      }
    }
  }

  // 2. Simulated Scout Industry Awards every 180 days (earned strictly from performance)
  const awardCycle = Math.floor(daysNow / 180);
  const prevAwardCycle = Math.floor(prevDays / 180);
  if (awardCycle > prevAwardCycle && daysNow >= 180) {
    const awKey = `scout_award_${awardCycle}`;
    if (!triggered.has(awKey)) {
      triggered.add(awKey);
      const earned: ScoutIndustryAward[] = [];
      if (save.stats.wonderkidsFound >= 3 && save.profile.accuracyScore >= 68) {
        earned.push({
          id: `sawd_wk_${awardCycle}`,
          seasonLabel: save.seasonLabel,
          title: "Continental Youth Talent Spotter Honour",
          category: "TALENT_DISCOVERY",
          detail: `Recognized for ${save.stats.wonderkidsFound} high-upside U21 discoveries at ${save.profile.accuracyScore}% accuracy.`,
          awardedDate: save.currentDate,
        });
      }
      if (save.stats.successfulSignings >= 1 || save.stats.recommendedSigningsCompleted >= 2) {
        earned.push({
          id: `sawd_imp_${awardCycle}`,
          seasonLabel: save.seasonLabel,
          title: "Recruitment Value & Transfer Impact Award",
          category: "TRANSFER_IMPACT",
          detail: `${save.stats.recommendedSigningsCompleted} recommended signings completed with ${save.stats.successfulSignings} proven standout returns.`,
          awardedDate: save.currentDate,
        });
      }
      if (hasDirectorPlanAuthority(save.profile.rank) && save.profile.reputation >= 84) {
        earned.push({
          id: `sawd_dir_${awardCycle}`,
          seasonLabel: save.seasonLabel,
          title: "Executive Recruitment Architecture Honour",
          category: "RECRUITMENT_DIRECTOR",
          detail: `Led club recruitment leadership at ${save.employment.clubName || "top-flight level"} (${save.profile.reputation} REP).`,
          awardedDate: save.currentDate,
        });
      }

      if (earned.length > 0) {
        awards = [...earned, ...awards].slice(0, 20);
        history = [
          {
            id: `shist_awd_${awardCycle}`,
            date: save.currentDate,
            category: "PERFORMANCE_REVIEW" as const,
            title: `Awarded: ${earned[0].title}`,
            detail: earned[0].detail,
            clubName: save.employment.clubName || undefined,
          },
          ...history,
        ].slice(0, 140);
        inbox.unshift({
          id: `msg_awd_${awardCycle}`,
          date: save.currentDate,
          fromName: "European Football Recruitment Guild",
          fromRole: "Industry Honours Panel",
          category: "GENERAL",
          subject: `Industry Award: ${earned[0].title}`,
          body: earned[0].detail,
          read: false,
          actioned: true,
        });
        publishSharedWorldEvent({
          dateLabel,
          sourceMode: "SCOUT",
          type: "INDUSTRY_AWARD",
          headline: `${save.profile.name} wins ${earned[0].title}`,
          detail: earned[0].detail,
          clubName: save.employment.clubName || undefined,
        });
      }
    }
  }

  // 3. Endgame Executive Challenge for Head of Recruitment / Director / Sporting Director
  const normRank = normalizeScoutRank(save.profile.rank);
  if (
    save.employment.status === "EMPLOYED" &&
    save.employment.clubName &&
    (normRank === "HEAD_OF_RECRUITMENT" ||
      normRank === "DIRECTOR_OF_RECRUITMENT" ||
      normRank === "SPORTING_DIRECTOR")
  ) {
    const endCycle = Math.floor(daysNow / 35);
    const prevEndCycle = Math.floor(prevDays / 35);
    if (endCycle > prevEndCycle && daysNow >= 35) {
      const endKey = `scout_endgame_${endCycle}`;
      if (!triggered.has(endKey)) {
        triggered.add(endKey);
        const club = clubProfiles[save.employment.clubName];
        inbox.unshift({
          id: `msg_end_${endCycle}`,
          date: save.currentDate,
          fromName: club?.presidentOrOwner || "Club Board",
          fromRole: "Boardroom Executive Challenge",
          clubName: save.employment.clubName,
          category: "MEETING",
          subject: `Executive Challenge: ${save.employment.clubName} Window Strategy & Budget Balance`,
          body: `${club?.managerName || "The Manager"} is pushing for immediate prime-age signings while Finance insists on protecting €${club?.transferBudget ?? 20}M sustainability. Align your Recruitment Strategy & Strategic Plan in the Recruitment tab.`,
          read: false,
          actioned: false,
        });
        pauseMessage = pauseMessage || `Executive boardroom challenge at ${save.employment.clubName}.`;
      }
    }
  }

  return {
    updatedSave: {
      ...save,
      inbox: inbox.slice(0, 60),
      clubProfiles,
      shortlist,
      scoutAwards: awards,
      careerHistoryLog: history,
      triggeredEventKeys: Array.from(triggered),
    },
    pauseMessage,
  };
}
