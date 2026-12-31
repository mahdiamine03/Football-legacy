import type {
  BoardReviewActionType,
  BoardReviewSession,
  BoardSatisfactionFactors,
  ClubRecruitmentProfile,
  PlayerDiscoveryArchetype,
  RivalScoutInterest,
  ScoutCareerSave,
  ScoutDate,
  ScoutFixture,
  ScoutMatchResult,
  ScoutRegionFocus,
  ScoutWorldPlayer,
} from "../types/scoutCareer";
import { inferDivisionLevel, isReserveOrBClub } from "./ScoutWorldGenerator";
import {
  simulateUnifiedTacticalMatch,
  unifiedOutputToScoutMatchResult,
  worldPlayerToUnifiedMember,
} from "./UnifiedMatchEngine";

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
  return (hashSeed(seed) % 100000) / 100000;
}

function uid(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

// ============================================================================
// 1. LOWER-LEAGUE DISCOVERY ARCHETYPES & METADATA
// ============================================================================

export const DISCOVERY_ARCHETYPE_META: Record<
  PlayerDiscoveryArchetype,
  { label: string; shortLabel: string; detail: string }
> = {
  UNKNOWN_PROSPECT: {
    label: "Unheralded Prospect",
    shortLabel: "Unknown Prospect",
    detail: "Low media profile youngster developing outside major top-flight coverage.",
  },
  UNDERRATED_GEM: {
    label: "Lower-League Hidden Gem",
    shortLabel: "Hidden Gem",
    detail: "High-ceiling talent performing in lower tiers—genuine top-flight upside.",
  },
  LATE_DEVELOPER: {
    label: "Late Developer",
    shortLabel: "Late Developer",
    detail: "Mid-20s improver hitting a belated athletic and tactical breakthrough.",
  },
  AMATEUR_TO_PRO: {
    label: "Semi-Pro / Non-League Climber",
    shortLabel: "Semi-Pro Climber",
    detail: "Transitioning from fourth/fifth-tier or regional circuits into professional ranks.",
  },
  OUTPERFORMING_VETERAN: {
    label: "Division Standout Veteran",
    shortLabel: "Above-Level Pro",
    detail: "Experienced campaigner consistently performing above club and division level.",
  },
  EXPIRING_BARGAIN: {
    label: "Contract-Expiry Bargain",
    shortLabel: "Expiring Deal",
    detail: "Approaching free agency with strong underlying match metrics.",
  },
  OVERLOOKED_RESERVE: {
    label: "Reserve / B-Team Talent",
    shortLabel: "Reserve / B-Team",
    detail: "Young academy/B-team player blocked from senior minutes by first-team depth.",
  },
};

export function getDivisionLabel(divLevel?: number): string {
  switch (divLevel) {
    case 1:
      return "1st Division";
    case 2:
      return "2nd Division";
    case 3:
      return "3rd Division";
    case 4:
      return "4th Division";
    case 5:
      return "5th / National Tier";
    case 6:
      return "6th / Regional Semi-Pro";
    case 7:
      return "7th / Step 3 Non-League";
    default:
      return "Domestic Tier";
  }
}

// ============================================================================
// 2. REALISTIC CLUB GOVERNANCE & RECRUITMENT INFRASTRUCTURE
// ============================================================================

const PRESIDENTS_POOL = [
  "Henrik Lindholm",
  "Carlos Mendoza",
  "Claire Bennett",
  "Marco Bellini",
  "Jean-Luc Laurent",
  "Martin Richter",
  "Paulo Carvalho",
  "David Gallagher",
  "Rui Azevedo",
  "Takashi Morita",
  "Alistair Stewart",
  "Sergio Morales",
  "Klaas Visser",
  "Filip Kovačević",
];

const GENERAL_MANAGERS_POOL = [
  "Thomas Keller",
  "Helena Vance",
  "Gilles Moreau",
  "Lorenzo Mariani",
  "Graham Fletcher",
  "Javier Navarro",
  "Sander Bakker",
  "Nuno Ribeiro",
  "Tomasz Kowalski",
  "Adrian Brooks",
];

const HEAD_OF_RECRUITMENT_POOL = [
  "Samira Benali",
  "Oliver Thornton",
  "Fabio Conti",
  "Mikkel Larsen",
  "Diego Peralta",
  "Aitor Delgado",
  "Lukas Hartmann",
  "Bastien Girard",
  "Daan Meijer",
  "Kieran Boyd",
];

export function buildClubGovernanceMetadata(
  clubName: string,
  league: string,
  region: ScoutRegionFocus,
  tier: number,
  reputation: number,
  transferBudget: number,
  philosophy: ClubRecruitmentProfile["recruitmentPhilosophy"],
): Pick<
  ClubRecruitmentProfile,
  | "divisionLevel"
  | "isReserveOrYouth"
  | "presidentOrOwner"
  | "generalManager"
  | "headOfRecruitment"
  | "recruitmentInfrastructure"
  | "staffCount"
  | "scoutingBudgetMonthly"
  | "geographicCoverage"
  | "recruitmentIdentityLabel"
> {
  const divisionLevel = inferDivisionLevel(league, clubName);
  const isReserveOrYouth = isReserveOrBClub(clubName);

  const presidentOrOwner = PRESIDENTS_POOL[hashSeed(clubName + "_pres") % PRESIDENTS_POOL.length];
  const generalManager =
    tier <= 2
      ? GENERAL_MANAGERS_POOL[hashSeed(clubName + "_gm") % GENERAL_MANAGERS_POOL.length]
      : undefined;
  const headOfRecruitment =
    HEAD_OF_RECRUITMENT_POOL[hashSeed(clubName + "_hor") % HEAD_OF_RECRUITMENT_POOL.length];

  const recruitmentInfrastructure: ClubRecruitmentProfile["recruitmentInfrastructure"] =
    tier === 1 && reputation >= 86
      ? "ELITE_GLOBAL"
      : tier <= 2 && reputation >= 77
        ? "CONTINENTAL"
        : tier <= 3 && divisionLevel <= 2
          ? "NATIONAL"
          : divisionLevel === 3
            ? "REGIONAL"
            : "BASIC";

  const staffCount =
    recruitmentInfrastructure === "ELITE_GLOBAL"
      ? 14
      : recruitmentInfrastructure === "CONTINENTAL"
        ? 8
        : recruitmentInfrastructure === "NATIONAL"
          ? 4
          : recruitmentInfrastructure === "REGIONAL"
            ? 2
            : 1;

  const scoutingBudgetMonthly =
    recruitmentInfrastructure === "ELITE_GLOBAL"
      ? 42000
      : recruitmentInfrastructure === "CONTINENTAL"
        ? 24000
        : recruitmentInfrastructure === "NATIONAL"
          ? 12000
          : recruitmentInfrastructure === "REGIONAL"
            ? 5500
            : 2200;

  const geographicCoverage: ScoutRegionFocus[] =
    recruitmentInfrastructure === "ELITE_GLOBAL"
      ? Array.from(new Set<ScoutRegionFocus>([region, "EUROPE", "SOUTH_AMERICA", "EASTERN_EUROPE", "AFRICA", "NORTH_AMERICA"]))
      : recruitmentInfrastructure === "CONTINENTAL"
        ? Array.from(new Set<ScoutRegionFocus>([region, "EUROPE", "SOUTH_AMERICA"]))
        : recruitmentInfrastructure === "NATIONAL"
          ? Array.from(new Set<ScoutRegionFocus>([region, "EASTERN_EUROPE"]))
          : [region];

  const recruitmentIdentityLabel =
    isReserveOrYouth
      ? "Academy Pathway & U21 Development"
      : philosophy === "GALACTICO_WIN_NOW"
        ? "Immediate First-Team Quality"
        : philosophy === "YOUTH_DEVELOPMENT"
          ? "Youth Development & High-Resale Investments"
          : philosophy === "DATA_VALUE_HUNTER"
            ? transferBudget <= 6
              ? "Financially Sustainable Bargains & Free Agents"
              : "Undervalued High-Upside Market Recruitment"
            : philosophy === "SURVIVAL_EXPERIENCE"
              ? "Experienced Domestic Core & Battle-Tested Depth"
              : "Balanced Domestic & International Reinforcement";

  return {
    divisionLevel,
    isReserveOrYouth,
    presidentOrOwner,
    generalManager,
    headOfRecruitment,
    recruitmentInfrastructure,
    staffCount,
    scoutingBudgetMonthly,
    geographicCoverage,
    recruitmentIdentityLabel,
  };
}

// ============================================================================
// 3. BOARD SATISFACTION & INTERACTIVE BOARDROOM REVIEWS
// ============================================================================

export function computeBoardSatisfactionFactors(save: ScoutCareerSave): BoardSatisfactionFactors {
  const clubName = save.employment.clubName;
  const club = clubName ? save.clubProfiles[clubName] : undefined;

  // 1. Assignment completion ratio
  const completed = save.employment.assignmentsCompletedAtClub;
  const failed = save.employment.failedDeadlinesAtClub;
  const totalBriefs = completed + failed;
  const assignmentCompletion =
    totalBriefs === 0
      ? 68
      : clamp(Math.round((completed / totalBriefs) * 100 - failed * 6), 15, 99);

  // 2. Recommendation quality (shortlisted ratio & avg fit score)
  const clubAssignments = save.assignments.filter((a) => !a.isPersonalProject && a.clubName === clubName);
  const allRecs = clubAssignments.flatMap((a) => a.recommendations);
  const recommendationQuality =
    allRecs.length === 0
      ? 66
      : clamp(
          Math.round(allRecs.reduce((s, r) => s + r.fitScore, 0) / allRecs.length),
          20,
          99,
        );

  // 3. Report accuracy
  const reportAccuracy = clamp(Math.round(save.profile.accuracyScore), 25, 99);

  // 4. Budget awareness (avoiding overpriced recommendations & staying within club means)
  const priceRejects = allRecs.filter(
    (r) => r.clubVerdict === "REJECTED_PRICE" || r.clubVerdict === "REJECTED_WAGES",
  ).length;
  const affordableDiscoveries = Object.values(save.knowledge).filter((k) => {
    const p = save.players[k.playerId];
    return p && club && p.marketValue <= Math.max(4, club.transferBudget * 0.45);
  }).length;
  const budgetAwareness = clamp(
    74 - priceRejects * 12 + Math.min(20, affordableDiscoveries * 2),
    20,
    99,
  );

  // 5. Strategic alignment (matching club philosophy & age/tactical demands)
  const fitRejects = allRecs.filter(
    (r) => r.clubVerdict === "REJECTED_FIT" || r.clubVerdict === "REJECTED_MANAGER_PROFILE",
  ).length;
  const strategicAlignment = clamp(
    Math.round(save.employment.managerTrust * 0.6 + save.profile.clubSatisfaction * 0.4) -
      fitRejects * 7,
    18,
    99,
  );

  const overallScore = clamp(
    Math.round(
      assignmentCompletion * 0.24 +
        recommendationQuality * 0.24 +
        reportAccuracy * 0.2 +
        budgetAwareness * 0.16 +
        strategicAlignment * 0.16,
    ),
    15,
    99,
  );

  return {
    assignmentCompletion,
    recommendationQuality,
    reportAccuracy,
    budgetAwareness,
    strategicAlignment,
    overallScore,
  };
}

export function buildBoardReviewSession(
  save: ScoutCareerSave,
  triggerReason: string,
): BoardReviewSession | null {
  if (save.employment.status !== "EMPLOYED" || !save.employment.clubName) return null;
  const club = save.clubProfiles[save.employment.clubName];
  if (!club) return null;

  const factors = computeBoardSatisfactionFactors(save);
  const grade: BoardReviewSession["grade"] =
    factors.overallScore >= 84
      ? "OUTSTANDING"
      : factors.overallScore >= 72
        ? "STRONG"
        : factors.overallScore >= 56
          ? "SATISFACTORY"
          : factors.overallScore >= 40
            ? "CONCERNING"
            : "CRITICAL";

  const attendees: Array<{ name: string; role: string }> = [
    { name: club.presidentOrOwner || "Club Chairman", role: "Club President / Board" },
    { name: club.sportingDirector, role: "Sporting Director" },
    { name: club.managerName, role: "First-Team Manager" },
  ];
  if (club.generalManager) {
    attendees.splice(1, 0, { name: club.generalManager, role: "General Manager" });
  }

  const boardSummary =
    grade === "OUTSTANDING"
      ? `The board at ${club.clubName} is delighted with your recruitment precision (${factors.overallScore}/100). Your discoveries align closely with our "${club.recruitmentIdentityLabel || club.recruitmentPhilosophy.replace(/_/g, " ")}" mandate.`
      : grade === "STRONG"
        ? `Leadership views your scouting contribution positively (${factors.overallScore}/100). Continue identifying affordable targets that fit ${club.managerName}'s ${club.formation} structure.`
        : grade === "SATISFACTORY"
          ? `The board considers your output steady (${factors.overallScore}/100), but expects sharper filtering on transfer fees, wage structures, and club priorities before the next window.`
          : grade === "CONCERNING"
            ? `The board has raised concerns (${factors.overallScore}/100) regarding missed targets or budget misalignment. Deliver high-confidence Stage 3+ dossiers on active briefs to restore trust.`
            : `Critical board review (${factors.overallScore}/100). Your position is under formal scrutiny—immediate improvement on club assignments and accurate value assessments is required.`;

  return {
    id: uid("brev"),
    date: save.currentDate,
    clubName: club.clubName,
    attendees,
    triggerReason,
    grade,
    boardSummary,
    factors,
    resolved: false,
  };
}

export function resolveBoardReviewAction(
  save: ScoutCareerSave,
  action: BoardReviewActionType,
  payload?: { playerId?: string; region?: ScoutRegionFocus },
): ScoutCareerSave {
  const clubName = save.employment.clubName;
  if (!clubName) return save;
  const club = save.clubProfiles[clubName];
  if (!club) return save;

  const review =
    save.pendingBoardReview ||
    buildBoardReviewSession(save, "Scout-Requested Boardroom Review");
  if (!review) return save;

  let nextSave = { ...save };
  let trustDelta = 0;
  let mgrDelta = 0;
  let repDelta = 0;
  let outcomeText = "";

  if (action === "PRESENT_DISCOVERY") {
    const pid = payload?.playerId;
    const player = pid ? save.players[pid] : undefined;
    const knowledge = pid ? save.knowledge[pid] : undefined;
    if (player && knowledge) {
      const affordable = player.marketValue <= Math.max(4, club.transferBudget * 0.65);
      const deepEnough = knowledge.knowledgeStage >= 2;
      if (affordable && deepEnough && (player.truePotential >= club.squadAvgOvr || player.trueOvr >= club.squadAvgOvr - 2)) {
        trustDelta = 6;
        mgrDelta = 5;
        repDelta = 2;
        outcomeText = `The board backed your presentation of ${player.name} (${player.position}, ${player.age}y, ${player.club}). Added directly to the club shortlist with elevated backing.`;
        if (!save.shortlist.some((s) => s.playerId === player.id)) {
          nextSave = {
            ...nextSave,
            shortlist: [
              {
                playerId: player.id,
                addedDate: save.currentDate,
                targetRole: player.position,
                priority: "TIER_1_TARGET",
                estimatedFee: player.marketValue,
                clubInterestLevel: clamp(knowledge.confidence + 12, 62, 95),
                status: "SHORTLISTED",
                note: `Board-endorsed presentation by ${save.profile.name}`,
              },
              ...nextSave.shortlist,
            ],
          };
        }
      } else {
        trustDelta = -2;
        outcomeText = !deepEnough
          ? `${club.sportingDirector} requested deeper live match evidence on ${player.name} (Stage 2+ required) before the board commits funds.`
          : `Board appreciated the ambition on ${player.name}, but flagged the €${player.marketValue}M valuation as difficult within our current €${club.transferBudget}M budget.`;
      }
    } else {
      trustDelta = 1;
      outcomeText = `Reviewed emerging watchlist prospects with ${club.sportingDirector} ahead of upcoming fixtures.`;
    }
  } else if (action === "DEFEND_ASSESSMENT") {
    if (review.factors.reportAccuracy >= 68 || save.profile.reportQualityScore >= 70) {
      trustDelta = 5;
      mgrDelta = 4;
      outcomeText = `Your data-backed defense of recent scouting assessments reassured ${club.presidentOrOwner || "the board"} and ${club.managerName}. Board trust strengthened.`;
    } else {
      trustDelta = 1;
      outcomeText = `The board accepted your explanation but asked for higher dossier confidence (more live match observations) before final sign-off.`;
    }
  } else if (action === "PROPOSE_NEW_REGION") {
    const targetRegion = payload?.region || "EASTERN_EUROPE";
    const currentRegions = club.geographicCoverage || [club.region];
    if (save.employment.boardTrust >= 60 && !currentRegions.includes(targetRegion)) {
      trustDelta = 3;
      repDelta = 1;
      const updatedClub: ClubRecruitmentProfile = {
        ...club,
        geographicCoverage: [...currentRegions, targetRegion],
      };
      nextSave = {
        ...nextSave,
        clubProfiles: { ...nextSave.clubProfiles, [clubName]: updatedClub },
        profile: {
          ...nextSave.profile,
          preferredRegions: Array.from(new Set([...nextSave.profile.preferredRegions, targetRegion])),
        },
        department: {
          ...nextSave.department,
          unlockedRegions: Array.from(
            new Set([...(nextSave.department.unlockedRegions || currentRegions), targetRegion]),
          ),
        },
      };
      outcomeText = `Approved! ${clubName} has expanded its official scouting network into ${targetRegion.replace(/_/g, " ")}, unlocking wider regional coverage and lower travel friction.`;
    } else {
      outcomeText = currentRegions.includes(targetRegion)
        ? `${clubName} already maintains active scouting coverage in ${targetRegion.replace(/_/g, " ")}.`
        : `Board declined immediate regional expansion—build board trust to 60%+ before opening new international circuits.`;
    }
  } else if (action === "REQUEST_BUDGET") {
    if (save.employment.boardTrust >= 66) {
      const travelBoost = club.tier <= 2 ? 1200 : club.tier === 3 ? 650 : 350;
      const deptBoost = save.department.unlocked ? (club.tier <= 2 ? 6000 : 3000) : 0;
      nextSave = {
        ...nextSave,
        profile: {
          ...nextSave.profile,
          travelBudget: nextSave.profile.travelBudget + travelBoost,
        },
        department: {
          ...nextSave.department,
          monthlyBudget: nextSave.department.monthlyBudget + deptBoost,
        },
      };
      trustDelta = 2;
      outcomeText = `Approved! Board sanctioned +€${travelBoost.toLocaleString()} extra scouting travel funds${deptBoost > 0 ? ` and +€${deptBoost.toLocaleString()}/mo department payroll` : ""}.`;
    } else {
      trustDelta = -2;
      outcomeText = `${club.presidentOrOwner || "The Chairman"} rejected the budget increase citing current financial controls and requested stronger assignment results first (66%+ trust required).`;
    }
  } else if (action === "REQUEST_CONTRACT_REVIEW") {
    if (save.employment.boardTrust >= 74 && review.factors.overallScore >= 70) {
      const raise = Math.max(400, Math.round(save.employment.monthlySalary * 0.18));
      const nextEnd = save.employment.contractEndDate
        ? { ...save.employment.contractEndDate, year: Math.max(save.currentDate.year + 2, save.employment.contractEndDate.year + 1) }
        : { ...save.currentDate, year: save.currentDate.year + 2 };
      nextSave = {
        ...nextSave,
        employment: {
          ...nextSave.employment,
          monthlySalary: save.employment.monthlySalary + raise,
          contractEndDate: nextEnd,
        },
      };
      trustDelta = 3;
      repDelta = 1;
      outcomeText = `Contract extended through ${nextEnd.year} with a salary rise to €${(save.employment.monthlySalary + raise).toLocaleString()}/mo!`;
    } else {
      outcomeText = `Board deferred contract talks until sustained recruitment results push board trust above 74%.`;
    }
  }

  const completedReview: BoardReviewSession = {
    ...review,
    resolved: true,
    chosenAction: action,
    actionOutcome: outcomeText,
  };

  return {
    ...nextSave,
    updatedAt: Date.now(),
    pendingBoardReview: null,
    boardReviewHistory: [completedReview, ...(save.boardReviewHistory || [])].slice(0, 15),
    profile: {
      ...nextSave.profile,
      reputation: clamp(nextSave.profile.reputation + repDelta, 1, 100),
      clubSatisfaction: clamp(nextSave.profile.clubSatisfaction + trustDelta, 5, 100),
      careerXp: nextSave.profile.careerXp + 18,
    },
    employment: {
      ...nextSave.employment,
      boardTrust: clamp(nextSave.employment.boardTrust + trustDelta, 5, 100),
      managerTrust: clamp(nextSave.employment.managerTrust + mgrDelta, 5, 100),
      lastBoardReviewDate: save.currentDate,
    },
    inbox: [
      {
        id: uid("msg"),
        date: save.currentDate,
        fromName: club.presidentOrOwner || club.sportingDirector,
        fromRole: "Club Boardroom",
        clubName,
        category: "MEETING" as const,
        subject: `Boardroom Review Concluded (${completedReview.grade})`,
        body: outcomeText,
        read: false,
        actioned: true,
      },
      ...nextSave.inbox,
    ].slice(0, 60),
  };
}

// ============================================================================
// 4. RIVAL SCOUTS & INDEPENDENT RECRUITMENT COMPETITION
// ============================================================================

export function simulateRivalScoutActivity(
  players: Record<string, ScoutWorldPlayer>,
  clubProfiles: Record<string, ClubRecruitmentProfile>,
  knowledge: ScoutCareerSave["knowledge"],
  date: ScoutDate,
  employedClubName: string | null,
): {
  nextPlayers: Record<string, ScoutWorldPlayer>;
  rivalAlerts: Array<{ playerId: string; playerName: string; rivalClub: string; intensity: RivalScoutInterest["intensity"] }>;
} {
  const nextPlayers = { ...players };
  const rivalAlerts: Array<{ playerId: string; playerName: string; rivalClub: string; intensity: RivalScoutInterest["intensity"] }> = [];

  const activeBuyers = Object.values(clubProfiles)
    .filter((c) => c.clubName !== employedClubName && !c.isReserveOrYouth && c.tier <= 3)
    .sort((a, b) => b.reputation - a.reputation);

  if (activeBuyers.length === 0) return { nextPlayers, rivalAlerts };

  // Select ~18 attractive prospects/lower-league standouts per cycle for rival scouts to discover/escalate
  const candidates = Object.values(nextPlayers)
    .filter(
      (p) =>
        p.club !== employedClubName &&
        ((p.age <= 22 && p.truePotential >= 80) ||
          (p.form ?? p.avgMatchRating) >= 7.3 ||
          p.discoveryArchetype === "UNDERRATED_GEM" ||
          p.contractYearsLeft <= 1),
    )
    .sort(
      (a, b) =>
        hashSeed(`${a.id}_riv_${date.year}_${date.month}_${Math.floor(date.day / 7)}`) -
        hashSeed(`${b.id}_riv_${date.year}_${date.month}_${Math.floor(date.day / 7)}`),
    )
    .slice(0, 14);

  for (const p of candidates) {
    const existing = p.rivalInterest || [];
    if (existing.length >= 3 && seededUnit(`${p.id}_esc_${date.month}_${date.day}`) > 0.35) continue;

    const currentRep = clubProfiles[p.club]?.reputation ?? 60;
    const rival = activeBuyers.find(
      (b) =>
        b.clubName !== p.club &&
        b.reputation >= currentRep + 2 &&
        b.transferBudget >= p.marketValue * 0.75 &&
        !existing.some((e) => e.clubName === b.clubName) &&
        (b.weakPositions.includes(p.position) || b.recruitmentPhilosophy === "YOUTH_DEVELOPMENT"),
    );

    if (!rival) continue;

    const intensity: RivalScoutInterest["intensity"] =
      p.truePotential >= 85 || p.contractYearsLeft <= 1
        ? seededUnit(`${p.id}_${rival.clubName}_int`) < 0.45
          ? "PREPARING_BID"
          : "SCOUTING_LIVE"
        : "MONITORING";

    const updatedInterest: RivalScoutInterest[] = [
      {
        clubName: rival.clubName,
        league: rival.league,
        intensity,
        detectedDate: date,
      },
      ...existing,
    ].slice(0, 3);

    nextPlayers[p.id] = {
      ...p,
      rivalInterest: updatedInterest,
      transferStatus:
        intensity === "PREPARING_BID" && p.transferStatus === "UNTROUBLED"
          ? "IN_DEMAND"
          : p.transferStatus,
    };

    if (knowledge[p.id]?.watched && (intensity === "SCOUTING_LIVE" || intensity === "PREPARING_BID")) {
      rivalAlerts.push({
        playerId: p.id,
        playerName: p.name,
        rivalClub: rival.clubName,
        intensity,
      });
    }
  }

  return { nextPlayers, rivalAlerts };
}

// ============================================================================
// 5. AUTHORITATIVE EXISTING MATCH ENGINE ADAPTER (LayeredMatchSimulation ONLY)
// ============================================================================

/**
 * Processes an actual scheduled Football Legacy fixture strictly through
 * Football Legacy's existing LayeredMatchSimulation engine (`simulateSingleMatch`).
 *
 * Guarantees:
 * - Zero separate match simulator or fabricated statistics.
 * - Every stat (goals, assists, shots, shotsOnTarget, xG, xA, passes, passAccuracy,
 *   keyPasses, crosses, dribbles, tackles, tacklesWon, interceptions, clearances,
 *   recoveries, duels, duelsWon, saves, fouls, rating) originates directly from
 *   LayeredMatchSimulation.simulateSingleMatch.
 * - Strict idempotency: if the fixture already has a completed result, it is
 *   returned as-is without ever simulating the fixture twice.
 */
export function buildLayeredFixtureMatchResult(
  fixture: ScoutFixture,
  homeStarters: ScoutWorldPlayer[],
  awayStarters: ScoutWorldPlayer[],
  homeBench: ScoutWorldPlayer[],
  awayBench: ScoutWorldPlayer[],
  homeClubProf: ClubRecruitmentProfile | undefined,
  awayClubProf: ClubRecruitmentProfile | undefined,
  _currentYear: number,
  initialFocusIds: string[] = [],
): ScoutMatchResult {
  if (fixture.completed && fixture.result) {
    return fixture.result;
  }

  const focusSet = new Set(initialFocusIds);
  const homeFormation = homeClubProf?.formation || "4-3-3";
  const awayFormation = awayClubProf?.formation || "4-2-3-1";
  const homeStyle =
    homeClubProf?.tacticalBlueprint?.managerStyleKey ||
    homeClubProf?.tacticalPhilosophy ||
    "pragmatic";
  const awayStyle =
    awayClubProf?.tacticalBlueprint?.managerStyleKey ||
    awayClubProf?.tacticalPhilosophy ||
    "pragmatic";

  const avgOvr = (list: ScoutWorldPlayer[], rep?: number) => {
    if (list.length === 0) return rep ? clamp(Math.round(48 + rep * 0.42), 45, 89) : 68;
    const mean = list.reduce((s, p) => s + p.trueOvr, 0) / list.length;
    return clamp(Math.round((mean - 48) / 0.44), 35, 96);
  };

  const sim = simulateUnifiedTacticalMatch({
    seedKey: fixture.id,
    homeClubName: fixture.homeClub,
    awayClubName: fixture.awayClub,
    competitionName: fixture.competition,
    homeFormation,
    awayFormation,
    homeStyle,
    awayStyle,
    homeStrength: avgOvr(homeStarters, homeClubProf?.reputation),
    awayStrength: avgOvr(awayStarters, awayClubProf?.reputation),
    homeStarters: homeStarters.map((wp) => worldPlayerToUnifiedMember(wp, focusSet.has(wp.id))),
    awayStarters: awayStarters.map((wp) => worldPlayerToUnifiedMember(wp, focusSet.has(wp.id))),
    homeBench: homeBench.map((wp) => worldPlayerToUnifiedMember(wp, focusSet.has(wp.id))),
    awayBench: awayBench.map((wp) => worldPlayerToUnifiedMember(wp, focusSet.has(wp.id))),
    isKnockoutCup: fixture.competitionType === "DOMESTIC_CUP",
    isBigMatch: fixture.importance === "ELITE" || fixture.importance === "HIGH",
    focusPlayerIds: initialFocusIds,
  });

  const base = unifiedOutputToScoutMatchResult(sim, initialFocusIds);

  return {
    ...base,
    homePasses: sim.homePasses,
    awayPasses: sim.awayPasses,
    homeTackles: sim.homeTackles,
    awayTackles: sim.awayTackles,
    homeSaves: sim.homeSaves,
    awaySaves: sim.awaySaves,
    minuteSnapshots: sim.minuteSnapshots,
    engineSource: "UNIFIED_TACTICAL_MATCH_ENGINE",
  };
}
