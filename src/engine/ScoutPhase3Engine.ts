/**
 * ScoutPhase3Engine.ts
 *
 * Deep Phase 3 simulation systems for Scout Career:
 * - Club-size-scaled Recruitment Department (Chairman, SD, GM, Director/Head of Recruitment, Chief/1st-Team/Regional/Youth Scouts, Manager, Assistant Manager)
 * - Scheduled Interactive Recruitment Meetings with 8 actions & multi-stakeholder disagreements
 * - 9-Axis Deep Tactical Recruitment Intelligence
 * - Senior Scouting Network Management (Targeted Staff Reports, Colleague Comparisons, Coverage Audit)
 * - Decision-Time Fairness Audit (separating submission-time evidence quality from outcome luck)
 * - Post-Day-30 recurring meetings, earned career opportunities, and warning/dismissal recovery arcs
 */

import { makeUniqueId } from "../utils/uniqueId";
import {
  ClubRecruitmentProfile,
  ClubStaffPersona,
  ColleagueComparisonEntry,
  DecisionTimeFairnessAudit,
  FormalScoutRecommendation,
  JobOfferPayload,
  MeetingActionType,
  RecruitmentDisagreement,
  RequestedStaffReport,
  ScheduledRecruitmentMeeting,
  ScoutCareerRank,
  ScoutCareerSave,
  ScoutDate,
  ScoutPlayerKnowledge,
  ScoutRegionFocus,
  ScoutWorldPlayer,
  TacticalCompatibilityMatrix,
} from "../types/scoutCareer";
import { IndustryPersonality } from "../types/industryCharacters";
import {
  appendCharacterMemory,
  evaluatePersonalityPersuasion,
  INDUSTRY_PERSONALITIES,
  mapLegacyClubPersonality,
} from "./IndustryCharactersEngine";
import { evaluatePlayerTacticalFitForClub } from "./ScoutTacticsAndSimBridge";

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function fmtDate(d: ScoutDate): string {
  return `${d.day} ${MONTHS[clamp(d.month - 1, 0, 11)]} ${d.year}`;
}

const FIRST_NAMES = [
  "Martin", "Claire", "Andrea", "Thomas", "Carlos", "David", "Henrik", "Elena",
  "Patrick", "Marco", "Sophie", "Mateo", "Lucas", "Nadia", "Oliver", "Rami",
];
const LAST_NAMES = [
  "Keller", "Bianchi", "Hughes", "Vidal", "Lindholm", "Novak", "Moretti", "Alvarez",
  "Dubois", "Silva", "Bauer", "Costa", "Jensen", "Vermeer", "Okafor", "Reyes",
];

function mkStaffName(clubName: string, offset: number): string {
  const h = hashStr(`${clubName}_${offset}`);
  return `${FIRST_NAMES[h % FIRST_NAMES.length]} ${LAST_NAMES[(h + offset * 5) % LAST_NAMES.length]}`;
}

// ============================================================================
// 1. CLUB-SIZE-SCALED RECRUITMENT DEPARTMENT
// ============================================================================

export function buildScaledClubDepartmentStaff(club: ClubRecruitmentProfile): ClubStaffPersona[] {
  const div = club.divisionLevel ?? club.tier ?? 2;
  const infra = club.recruitmentInfrastructure || (div === 1 ? "ELITE_GLOBAL" : div === 2 ? "NATIONAL" : "REGIONAL");
  const isMajor = div === 1 && (club.reputation >= 78 || infra === "ELITE_GLOBAL" || infra === "CONTINENTAL");
  const h = hashStr(club.clubName);

  const pickPersonality = (roleOffset: number, fallback: IndustryPersonality): IndustryPersonality => {
    const pool: IndustryPersonality[] = [
      "AMBITIOUS",
      "CONSERVATIVE",
      "FINANCIALLY_CAUTIOUS",
      "YOUTH_FOCUSED",
      "RESULTS_ORIENTED",
      "LOYAL",
      "DIFFICULT_TO_NEGOTIATE",
      "RELATIONSHIP_ORIENTED",
      "DATA_DRIVEN",
      "REPUTATION_CONSCIOUS",
    ];
    return (h + roleOffset) % 3 === 0 ? fallback : pool[(h + roleOffset * 3) % pool.length];
  };

  const chairmanPers: IndustryPersonality =
    club.transferBudget < 8 ? "FINANCIALLY_CAUTIOUS" : club.reputation >= 82 ? "REPUTATION_CONSCIOUS" : "AMBITIOUS";
  const chairman: ClubStaffPersona = {
    id: `staff_chair_${club.clubName}`,
    name: club.presidentOrOwner || mkStaffName(club.clubName, 1),
    role: "CHAIRMAN",
    roleLabel: div >= 3 ? "Club Chairman" : "Chairman & Ownership Lead",
    clubName: club.clubName,
    personality: chairmanPers,
    industryPersonality: chairmanPers,
    recruitmentPhilosophy:
      club.transferBudget < 10
        ? "Strict financial sustainability — free transfers, loans, and high-upside U23 resale profiles."
        : "Protect club balance sheet and brand standing while backing top-half league ambitions.",
    priorityFocus: "Financial discipline, resale value & wage structure protection",
    preferences: ["U24 resale value", "Strict wage cap", "Low downside risk"],
    experience: 74 + (h % 18),
    authority: 95,
    trust: 62,
    relationship: 60,
    opinionOfScout: "Observing whether your dossiers balance ambition with financial reality.",
    memoryLog: [],
  };

  const mgrPers: IndustryPersonality =
    club.tacticalBlueprint?.managerStyleKey === "pressing" || club.tacticalBlueprint?.managerStyleKey === "attacking"
      ? "RESULTS_ORIENTED"
      : pickPersonality(2, "RESULTS_ORIENTED");
  const manager: ClubStaffPersona = {
    id: `staff_mgr_${club.clubName}`,
    name: club.managerName || mkStaffName(club.clubName, 2),
    role: "MANAGER",
    roleLabel: "First-Team Manager",
    clubName: club.clubName,
    personality: mgrPers,
    industryPersonality: mgrPers,
    recruitmentPhilosophy: `Every signing must execute ${club.formation} tactical demands and raise matchday reliability immediately.`,
    priorityFocus: `Immediate tactical fit in ${club.formation} & first-team readiness`,
    preferences: [`${club.formation} role discipline`, "Match tempo readiness", "Mental resilience"],
    experience: 68 + (h % 20),
    authority: div >= 3 ? 88 : 82,
    trust: 64,
    relationship: 62,
    opinionOfScout: "Wants clear evidence of how targets handle pressing and transition demands.",
    memoryLog: [],
  };

  // Small / lower-tier clubs: Lean department (Chairman + Manager + 1 Scout for Div 3)
  if (div >= 4) {
    return [chairman, manager];
  }
  if (div === 3) {
    const loneScoutPers = pickPersonality(3, "LOYAL");
    const localScout: ClubStaffPersona = {
      id: `staff_reg_${club.clubName}`,
      name: mkStaffName(club.clubName, 3),
      role: "REGIONAL_SCOUT",
      roleLabel: "Regional & Lower-League Scout",
      clubName: club.clubName,
      personality: loneScoutPers,
      industryPersonality: loneScoutPers,
      recruitmentPhilosophy: "Uncover hungry lower-division and free-agent contributors before bigger rivals notice.",
      priorityFocus: "Domestic hidden gems, expiring contracts & work-rate bargains",
      preferences: ["Free / low-fee bargains", "Local match attendance"],
      experience: 58 + (h % 16),
      authority: 45,
      trust: 66,
      relationship: 68,
      opinionOfScout: "Collaborative colleague covering domestic fixtures alongside you.",
      memoryLog: [],
    };
    return [chairman, manager, localScout];
  }

  const sdPers: IndustryPersonality =
    club.recruitmentPhilosophy === "YOUTH_DEVELOPMENT"
      ? "YOUTH_FOCUSED"
      : club.recruitmentPhilosophy === "DATA_VALUE_HUNTER"
        ? "DATA_DRIVEN"
        : pickPersonality(4, "DATA_DRIVEN");
  const sportingDirector: ClubStaffPersona = {
    id: `staff_sd_${club.clubName}`,
    name: club.sportingDirector || mkStaffName(club.clubName, 4),
    role: "SPORTING_DIRECTOR",
    roleLabel: "Sporting Director",
    clubName: club.clubName,
    personality: sdPers,
    industryPersonality: sdPers,
    recruitmentPhilosophy:
      "Bridge manager's matchday requests with board sustainability using multi-stage verified evidence.",
    priorityFocus: "Squad succession, contract timing & structured shortlists",
    preferences: ["Multi-match verification", "Balanced age curve", "Smart fee negotiation"],
    experience: 72 + (h % 20),
    authority: 88,
    trust: 68,
    relationship: 66,
    opinionOfScout: "Direct executive lead expecting disciplined reporting and honest risk flags.",
    memoryLog: [],
  };

  const chiefPers: IndustryPersonality = pickPersonality(5, "CONSERVATIVE");
  const chiefScout: ClubStaffPersona = {
    id: `staff_cs_${club.clubName}`,
    name: mkStaffName(club.clubName, 5),
    role: "CHIEF_SCOUT",
    roleLabel: "Chief Scout",
    clubName: club.clubName,
    personality: chiefPers,
    industryPersonality: chiefPers,
    recruitmentPhilosophy: "Live stadium scrutiny of body language, concentration, and off-ball habits comes first.",
    priorityFocus: "Live match validation, temperament checks & consistency",
    preferences: ["Live match observations", "Character & temperament"],
    experience: 74 + (h % 18),
    authority: 72,
    trust: 66,
    relationship: 66,
    opinionOfScout: "Respects scouts who attend matches in person rather than leaning only on video.",
    memoryLog: [],
  };

  if (div === 2 && !isMajor) {
    const regionalScout: ClubStaffPersona = {
      id: `staff_reg_${club.clubName}`,
      name: mkStaffName(club.clubName, 6),
      role: "REGIONAL_SCOUT",
      roleLabel: "Regional Scout",
      clubName: club.clubName,
      personality: "RELATIONSHIP_ORIENTED",
      industryPersonality: "RELATIONSHIP_ORIENTED",
      recruitmentPhilosophy: "Track domestic & neighboring second-tier markets for undervalued starters.",
      priorityFocus: "Neighboring leagues & loan/expiring contract targets",
      preferences: ["Cross-border value", "Immediate squad depth"],
      experience: 62 + (h % 15),
      authority: 50,
      trust: 66,
      relationship: 67,
      opinionOfScout: "Shares regional shortlists and compares match ratings with you.",
      memoryLog: [],
    };
    return [sportingDirector, manager, chiefScout, chairman, regionalScout];
  }

  // Tier 1 / Major clubs: comprehensive recruitment department
  const gm: ClubStaffPersona = {
    id: `staff_gm_${club.clubName}`,
    name: club.generalManager || mkStaffName(club.clubName, 7),
    role: "GENERAL_MANAGER",
    roleLabel: "General Manager",
    clubName: club.clubName,
    personality: "DIFFICULT_TO_NEGOTIATE",
    industryPersonality: "DIFFICULT_TO_NEGOTIATE",
    recruitmentPhilosophy: "Protect commercial leverage, contract length discipline, and agent fee limits.",
    priorityFocus: "Contract feasibility, agent terms & squad wage parity",
    preferences: ["Clean contract clauses", "Agent fee caps"],
    experience: 76 + (h % 16),
    authority: 84,
    trust: 60,
    relationship: 59,
    opinionOfScout: "Tough negotiator who scrutinizes wage estimates and contract leverage.",
    memoryLog: [],
  };

  const dirRec: ClubStaffPersona = {
    id: `staff_dr_${club.clubName}`,
    name: mkStaffName(club.clubName, 8),
    role: "DIRECTOR_OF_RECRUITMENT",
    roleLabel: "Director of Recruitment",
    clubName: club.clubName,
    personality: "DATA_DRIVEN",
    industryPersonality: "DATA_DRIVEN",
    recruitmentPhilosophy: "Integrate analytical data modeling with positional role profiling across Europe and South America.",
    priorityFocus: "Statistical role fit, age-value curves & shortlist ranking",
    preferences: ["Data benchmarks", "Tactical versatility"],
    experience: 75 + (h % 17),
    authority: 80,
    trust: 68,
    relationship: 67,
    opinionOfScout: "Values structured tactical rationales backed by match data.",
    memoryLog: [],
  };

  const headRec: ClubStaffPersona = {
    id: `staff_hor_${club.clubName}`,
    name: club.headOfRecruitment || mkStaffName(club.clubName, 9),
    role: "HEAD_OF_RECRUITMENT",
    roleLabel: "Head of Recruitment",
    clubName: club.clubName,
    personality: pickPersonality(9, "DATA_DRIVEN"),
    industryPersonality: pickPersonality(9, "DATA_DRIVEN"),
    recruitmentPhilosophy: "Coordinate live, regional, and youth scouts into disciplined 3-option shortlists per position.",
    priorityFocus: "Dossier completeness, risk verification & assignment turnaround",
    preferences: ["Stage 3+ dossiers", "Balanced pros & risks"],
    experience: 74 + (h % 18),
    authority: 78,
    trust: 70,
    relationship: 68,
    opinionOfScout: "Sets your briefs and reviews formal dossiers before board escalation.",
    memoryLog: [],
  };

  const asstMgr: ClubStaffPersona = {
    id: `staff_am_${club.clubName}`,
    name: mkStaffName(club.clubName, 10),
    role: "ASSISTANT_MANAGER",
    roleLabel: "Assistant Manager",
    clubName: club.clubName,
    personality: "LOYAL",
    industryPersonality: "LOYAL",
    recruitmentPhilosophy: "Focus on training-ground adaptability, tactical coaching response, and dressing-room chemistry.",
    priorityFocus: "Dressing-room fit, positional rotation & tactical intelligence",
    preferences: ["Coachability", "High work-rate"],
    experience: 67 + (h % 16),
    authority: 64,
    trust: 66,
    relationship: 68,
    opinionOfScout: "Often voices dressing-room balance concerns during recruitment meetings.",
    memoryLog: [],
  };

  const firstTeamScout: ClubStaffPersona = {
    id: `staff_fts_${club.clubName}`,
    name: mkStaffName(club.clubName, 11),
    role: "FIRST_TEAM_SCOUT",
    roleLabel: "First-Team Scout",
    clubName: club.clubName,
    personality: "RESULTS_ORIENTED",
    industryPersonality: "RESULTS_ORIENTED",
    recruitmentPhilosophy: "Monitor top-flight competitors for ready-to-start tactical upgrades.",
    priorityFocus: "Immediate first-team readiness & rival club tracking",
    preferences: ["Top-flight experience", "Immediate output"],
    experience: 66 + (h % 16),
    authority: 55,
    trust: 67,
    relationship: 67,
    opinionOfScout: "Tracks competing senior targets across domestic rivals.",
    memoryLog: [],
  };

  const youthScout: ClubStaffPersona = {
    id: `staff_ys_${club.clubName}`,
    name: mkStaffName(club.clubName, 12),
    role: "YOUTH_SCOUT",
    roleLabel: "Youth & Emerging Talent Scout",
    clubName: club.clubName,
    personality: "YOUTH_FOCUSED",
    industryPersonality: "YOUTH_FOCUSED",
    recruitmentPhilosophy: "Advocates U21 ceiling, academy pathways, and pre-breakout signings.",
    priorityFocus: "U21 wonderkids & academy-to-first-team transitions",
    preferences: ["U21 ceiling", "Technical upside"],
    experience: 63 + (h % 16),
    authority: 52,
    trust: 68,
    relationship: 69,
    opinionOfScout: "Always pushes U21 upside when senior targets feel overpriced.",
    memoryLog: [],
  };

  const regionalScout: ClubStaffPersona = {
    id: `staff_reg_${club.clubName}`,
    name: mkStaffName(club.clubName, 13),
    role: "REGIONAL_SCOUT",
    roleLabel: "International Regional Scout",
    clubName: club.clubName,
    personality: "RELATIONSHIP_ORIENTED",
    industryPersonality: "RELATIONSHIP_ORIENTED",
    recruitmentPhilosophy: "Cover emerging foreign leagues where market pricing lags behind player ability.",
    priorityFocus: "Cross-border markets & undervalued international leagues",
    preferences: ["Emerging leagues", "Adaptability"],
    experience: 65 + (h % 16),
    authority: 54,
    trust: 66,
    relationship: 66,
    opinionOfScout: "Covers overseas assignments and feeds regional comparisons.",
    memoryLog: [],
  };

  return isMajor
    ? [
        sportingDirector,
        directorOfRecruitment(dirRec),
        headRec,
        manager,
        asstMgr,
        chiefScout,
        chairman,
        gm,
        firstTeamScout,
        regionalScout,
        youthScout,
      ]
    : [sportingDirector, headRec, manager, chiefScout, chairman, firstTeamScout, youthScout];
}

function directorOfRecruitment(p: ClubStaffPersona): ClubStaffPersona {
  return p;
}

// ============================================================================
// 2. 9-AXIS DEEP TACTICAL COMPATIBILITY MATRIX
// ============================================================================

export function evaluateDeepTacticalCompatibility(
  player: ScoutWorldPlayer,
  knowledge: ScoutPlayerKnowledge | undefined,
  club: ClubRecruitmentProfile,
): TacticalCompatibilityMatrix {
  const baseFit = evaluatePlayerTacticalFitForClub(player, knowledge, club);
  const bp = club.tacticalBlueprint;
  const attr = player.trueAttributes;

  const pressingFit = clamp(
    Math.round(
      bp?.managerStyleKey === "pressing" || bp?.managerStyleKey === "possession"
        ? attr.workRate * 0.45 + attr.stamina * 0.35 + attr.acceleration * 0.2
        : attr.positioning * 0.5 + attr.workRate * 0.5,
    ),
    35,
    98,
  );

  const defensiveLineFit = clamp(
    Math.round(
      bp?.defensiveLine?.toLowerCase().includes("high")
        ? attr.pace * 0.4 + attr.positioning * 0.35 + attr.decisionMaking * 0.25
        : attr.positioning * 0.5 + attr.strength * 0.25 + attr.aerial * 0.25,
    ),
    35,
    98,
  );

  const buildUpTransitionFit = clamp(
    Math.round(
      bp?.managerStyleKey === "counter_attack"
        ? attr.pace * 0.35 + attr.decisionMaking * 0.35 + attr.passing * 0.3
        : attr.firstTouch * 0.35 + attr.passing * 0.35 + attr.composure * 0.3,
    ),
    38,
    98,
  );

  const posNeedHit =
    club.weakPositions.includes(player.position) ||
    club.priorityNeeds.some((n) => n.position === player.position);
  const squadDepthNeed = posNeedHit ? 88 : 54;

  const baseScore = baseFit.overallScore ?? 62;
  const passChecks = (baseFit.checks || []).filter((c) => c.status === "PASS").map((c) => c.detail);
  const warnFailChecks = (baseFit.checks || []).filter((c) => c.status !== "PASS").map((c) => c.detail);

  const managerPreferenceFit = clamp(
    Math.round(
      baseScore * 0.65 +
        (player.age >= 23 && player.age <= 28 ? 14 : player.age <= 21 ? 8 : 6) +
        ((player.avgMatchRating || 6.8) - 6.4) * 18,
    ),
    36,
    98,
  );

  const attributesAndFormFit = clamp(
    Math.round(
      ((player.avgMatchRating || 6.8) - 5.2) * 28 +
        (player.seasonGoals + player.seasonAssists) * 1.6 +
        30,
    ),
    40,
    98,
  );

  const formationFit = clamp(Math.round(baseScore * 0.6 + (posNeedHit ? 32 : 18)), 35, 98);
  const playingStyleFit = clamp(
    Math.round(baseScore * 0.5 + (pressingFit + buildUpTransitionFit) * 0.25),
    35,
    98,
  );
  const roleDemandFit = clamp(Math.round((formationFit + playingStyleFit + buildUpTransitionFit) / 3), 38, 98);

  const overallScore = clamp(
    Math.round(
      formationFit * 0.14 +
        playingStyleFit * 0.13 +
        pressingFit * 0.11 +
        defensiveLineFit * 0.1 +
        buildUpTransitionFit * 0.12 +
        roleDemandFit * 0.11 +
        squadDepthNeed * 0.1 +
        managerPreferenceFit * 0.1 +
        attributesAndFormFit * 0.09,
    ),
    30,
    99,
  );

  const strengthsNarrative: string[] = [...passChecks];
  if (pressingFit >= 76) strengthsNarrative.push(`Strong pressing endurance (${pressingFit}/100) for ${bp?.pressingIntensity || "team shape"}.`);
  if (buildUpTransitionFit >= 76) strengthsNarrative.push(`Composure & ball progression (${buildUpTransitionFit}/100) matches build-up blueprint.`);
  if (posNeedHit) strengthsNarrative.push(`Directly fills an identified ${player.position} squad gap.`);

  const concernsNarrative: string[] = [...warnFailChecks];
  if (defensiveLineFit < 62) concernsNarrative.push(`Recovery speed/positioning (${defensiveLineFit}/100) raises risk in ${bp?.defensiveLine || "defensive line"}.`);
  if (squadDepthNeed < 60) concernsNarrative.push(`${player.position} is not currently flagged as a critical squad shortage.`);

  return {
    overallScore,
    formationFit,
    playingStyleFit,
    pressingFit,
    defensiveLineFit,
    buildUpTransitionFit,
    roleDemandFit,
    squadDepthNeed,
    managerPreferenceFit,
    attributesAndFormFit,
    recommendedRoleTitle: baseFit.matchedRoleTitle || `${player.position} Role`,
    strengthsNarrative: strengthsNarrative.slice(0, 4),
    concernsNarrative: concernsNarrative.slice(0, 3),
    verdictSummary:
      overallScore >= 80
        ? `High-confidence ${club.formation} fit (${overallScore}/100) tailored for ${club.clubName}'s ${bp?.transitionStyle || "system"}.`
        : overallScore >= 64
          ? `Workable tactical fit (${overallScore}/100) with minor system trade-offs to manage.`
          : `Tactical friction (${overallScore}/100) — style/role demands clash with ${club.clubName}'s setup.`,
  };
}

// ============================================================================
// 3. SCHEDULED RECRUITMENT MEETINGS & EXECUTIVE DISAGREEMENTS
// ============================================================================

export function generateScheduledRecruitmentMeeting(
  save: ScoutCareerSave,
  triggerReason: string,
): ScheduledRecruitmentMeeting | null {
  if (save.employment.status !== "EMPLOYED" || !save.employment.clubName) return null;
  const clubName = save.employment.clubName;
  const club = save.clubProfiles[clubName];
  if (!club) return null;

  const staff = save.clubStaffPersonas || [];
  const clubSquad = Object.values(save.players).filter((p) => p.club === clubName);
  const expiringPlayers = clubSquad.filter((p) => p.contractYearsLeft <= 1);
  const recs = (save.formalRecommendations || []).filter((r) => r.targetClubName === clubName);

  const squadGapContext: string[] = [];
  if (club.weakPositions.length > 0) {
    squadGapContext.push(`Priority weak spots: ${club.weakPositions.slice(0, 3).join(", ")} in ${club.formation}.`);
  }
  if (expiringPlayers.length > 0) {
    squadGapContext.push(`${expiringPlayers.length} senior contract(s) expiring within 12 months.`);
  }
  squadGapContext.push(
    `Budget guardrails: €${club.transferBudget}M transfer · €${club.wageBudget}k/wk wages (${club.recruitmentPhilosophy.replace(/_/g, " ").toLowerCase()}).`,
  );

  const attendees = staff.slice(0, 5).map((st) => ({
    staffId: st.id,
    name: st.name,
    roleLabel: st.roleLabel,
    personality: mapLegacyClubPersonality(st.industryPersonality || st.personality, st.role, club.divisionLevel),
    authority: st.authority ?? 70,
  }));

  const mgr = staff.find((s) => s.role === "MANAGER") || staff[0];
  const chair = staff.find((s) => s.role === "CHAIRMAN") || staff[staff.length - 1];
  const youthOrDir =
    staff.find((s) => s.role === "YOUTH_SCOUT" || s.role === "SPORTING_DIRECTOR" || s.role === "DIRECTOR_OF_RECRUITMENT") ||
    staff[0];
  const chief = staff.find((s) => s.role === "CHIEF_SCOUT" || s.role === "HEAD_OF_RECRUITMENT") || staff[0];

  const primaryRec = recs[0];
  const focusPlayerIds = Array.from(
    new Set([
      ...recs.slice(0, 3).map((r) => r.playerId),
      ...save.shortlist.slice(0, 2).map((s) => s.playerId),
    ]),
  ).slice(0, 4);

  const disagreements: RecruitmentDisagreement[] = [];
  if (mgr && chair && mgr.id !== chair.id) {
    disagreements.push({
      id: makeUniqueId("dis_1"),
      topic: primaryRec && primaryRec.playerAge >= 26 ? "WIN_NOW_VS_RESALE" : "YOUTH_VS_EXPERIENCE",
      title: primaryRec
        ? `Strategic Split Over ${primaryRec.playerName}`
        : `Window Direction: Immediate Starters vs U23 Resale Value`,
      sideAStaffName: mgr.name,
      sideARole: mgr.roleLabel,
      sideAPosition: primaryRec
        ? `Wants proven first-team readiness from ${primaryRec.playerName} to deliver points immediately.`
        : `Pushes for ready-made 24–28y starters who strengthen the Matchday XI right away.`,
      sideBStaffName: chair.name,
      sideBRole: chair.roleLabel,
      sideBPosition: primaryRec
        ? `Questions outlay unless fee and wage ceiling leave strong long-term resale protection.`
        : `Insists transfer funds prioritize U23 assets with clear resale upside and capped wages.`,
      relatedPlayerId: primaryRec?.playerId,
      relatedPlayerName: primaryRec?.playerName,
      resolved: false,
    });
  }

  if (youthOrDir && chief && youthOrDir.id !== chief.id) {
    disagreements.push({
      id: `dis_2_${Date.now() + 1}`,
      topic: "TACTICAL_PROFILE_CLASH",
      title: `Scouting Standard: Live Temperament vs Data Fit`,
      sideAStaffName: youthOrDir.name,
      sideARole: youthOrDir.roleLabel,
      sideAPosition: `Advocates high-upside analytical targets and emerging regional markets.`,
      sideBStaffName: chief.name,
      sideBRole: chief.roleLabel,
      sideBPosition: `Demands multiple live away-match observations before recommending any shortlist entry.`,
      resolved: false,
    });
  }

  return {
    id: `smeet_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    date: save.currentDate,
    clubName,
    triggerReason,
    agendaTitle: `${clubName} Recruitment Committee (${save.windowPhase.replace(/_/g, " ")})`,
    squadGapContext,
    attendees,
    focusPlayerIds,
    disagreements,
    actionsTaken: [],
    status: "SCHEDULED",
  };
}

export function resolveScheduledMeetingAction(
  save: ScoutCareerSave,
  meetingId: string,
  action: MeetingActionType,
  payload?: { playerId?: string; region?: ScoutRegionFocus; note?: string; disagreementId?: string },
): { updatedSave: ScoutCareerSave; message: string } {
  const meetings = [...(save.scheduledMeetings || [])];
  const mIdx = meetings.findIndex((m) => m.id === meetingId);
  if (mIdx < 0) return { updatedSave: save, message: "Recruitment meeting not found." };

  const meeting = {
    ...meetings[mIdx],
    disagreements: [...meetings[mIdx].disagreements],
    actionsTaken: [...meetings[mIdx].actionsTaken],
  };

  let nextSave = { ...save };
  const club = save.clubProfiles[meeting.clubName];
  const player = payload?.playerId ? save.players[payload.playerId] : undefined;
  const knowledge = player ? save.knowledge[player.id] : undefined;
  const staffList = [...(save.clubStaffPersonas || [])];
  const avgTrust =
    staffList.length > 0 ? Math.round(staffList.reduce((s, st) => s + st.trust, 0) / staffList.length) : 64;
  const avgRel =
    staffList.length > 0 ? Math.round(staffList.reduce((s, st) => s + st.relationship, 0) / staffList.length) : 64;

  const matrix = player && club ? evaluateDeepTacticalCompatibility(player, knowledge, club) : null;
  const evidenceStrength = knowledge ? clamp(knowledge.knowledgeStage * 22 + 12, 30, 96) : 62;
  const affordabilityScore =
    player && club
      ? player.marketValue <= club.transferBudget * 0.65
        ? 85
        : player.marketValue <= club.transferBudget
          ? 64
          : 34
      : 68;

  const leadStaff = staffList[0];
  const leadPers = mapLegacyClubPersonality(
    leadStaff?.industryPersonality || leadStaff?.personality,
    leadStaff?.role,
    club?.divisionLevel,
  );
  const evalRes = evaluatePersonalityPersuasion({
    personality: leadPers,
    relationship: avgRel,
    trust: avgTrust,
    authority: leadStaff?.authority,
    evidenceStrength,
    financialDiscipline: affordabilityScore,
    tacticalAlignment: matrix?.overallScore ?? 70,
    youthOrientation: player ? (player.age <= 22 ? 85 : player.age <= 26 ? 62 : 35) : 65,
    userReputation: save.profile.reputation,
  });

  let summary = "";
  let trustDelta = evalRes.accepted ? 3 : -1;

  if (action === "PRESENT_PLAYER" && player) {
    summary = evalRes.accepted
      ? `Presented ${player.name} (${matrix?.overallScore ?? 72}% tactical fit). Committee voted to advance dossier to Active Shortlist.`
      : `Presented ${player.name}, but panel requested deeper verification (${evalRes.toneResponse}).`;
    if (evalRes.accepted && !nextSave.shortlist.some((s) => s.playerId === player.id)) {
      nextSave.shortlist = [
        {
          playerId: player.id,
          addedDate: save.currentDate,
          targetRole: matrix?.recommendedRoleTitle || `${player.position} Upgrade`,
          priority: "TIER_1_TARGET",
          estimatedFee: player.marketValue,
          clubInterestLevel: evalRes.score,
          status: "SHORTLISTED",
          note: payload?.note || `Approved at recruitment committee (${evalRes.score}% support).`,
        },
        ...nextSave.shortlist,
      ];
    }
  } else if (action === "EXPLAIN_TACTICAL_SUITABILITY") {
    const scoreText = matrix ? `${matrix.overallScore}/100 tactical matrix (pressing ${matrix.pressingFit}, build-up ${matrix.buildUpTransitionFit})` : "system fit criteria";
    summary = `Walked Manager through ${scoreText}. ${evalRes.accepted ? "Tactical case resolved squad-fit doubts." : "Manager still expects matchday verification."}`;
    trustDelta = evalRes.accepted ? 4 : 1;
  } else if (action === "DISCUSS_FINANCIAL_VALUE") {
    summary =
      affordabilityScore >= 65
        ? `Demonstrated budget discipline & resale protection (${player ? `€${player.marketValue}M` : "within cap"}). Chairman & GM endorsed valuation.`
        : `Flagged valuation stretch against €${club?.transferBudget ?? 10}M budget — panel urged negotiating instalments or alternatives.`;
    trustDelta = affordabilityScore >= 65 ? 4 : 2;
  } else if (action === "DEFEND_ASSESSMENT") {
    summary = evalRes.accepted
      ? `Stood behind dossier evidence (${evidenceStrength}/100). Disagreement resolved in favor of scouting data.`
      : `Committee acknowledged conviction but held firm until live match confidence rises.`;
    trustDelta = evalRes.accepted ? 4 : -2;
  } else if (action === "RECOMMEND_ALTERNATIVE") {
    summary = `Proposed lower-cost alternative to bridge Chairman's financial caution and Manager's tactical brief (+3 Trust).`;
    trustDelta = 3;
  } else if (action === "RAISE_CONCERNS") {
    summary = `Raised honest risk warning (${payload?.note || "attitude/injury/valuation caution"}). Panel thanked you for protecting club resources (+4 Trust).`;
    trustDelta = 4;
  } else if (action === "REQUEST_FURTHER_SCOUTING") {
    summary = `Commissioned additional live & regional staff checks before committing shortlist slot (+2 Trust).`;
    trustDelta = 2;
  } else if (action === "PROPOSE_NEW_REGION") {
    const targetRegion = payload?.region || "SOUTH_AMERICA";
    const curRegs = nextSave.department.unlockedRegions || nextSave.profile.preferredRegions;
    if (!curRegs.includes(targetRegion) && avgTrust >= 64) {
      nextSave.department = {
        ...nextSave.department,
        unlockedRegions: [...curRegs, targetRegion],
      };
      summary = `Committee approved scouting clearance in ${targetRegion.replace(/_/g, " ")} (+3 Trust).`;
      trustDelta = 3;
    } else {
      summary = `Proposed ${targetRegion.replace(/_/g, " ")} expansion — leadership deferred pending current window outcomes.`;
      trustDelta = 1;
    }
  }

  // Resolve targeted or first unresolved disagreement when persuasive
  meeting.disagreements = meeting.disagreements.map((d, idx) => {
    const matchTarget = payload?.disagreementId ? d.id === payload.disagreementId : idx === 0;
    if (!d.resolved && matchTarget && (evalRes.accepted || action === "RECOMMEND_ALTERNATIVE" || action === "RAISE_CONCERNS")) {
      return {
        ...d,
        resolved: true,
        favoredSide: action === "DISCUSS_FINANCIAL_VALUE" ? "B" : action === "EXPLAIN_TACTICAL_SUITABILITY" ? "A" : "COMPROMISE",
        resolutionSummary: summary,
      };
    }
    return d;
  });

  meeting.actionsTaken.push({
    action,
    playerName: player?.name,
    region: payload?.region,
    summary,
    persuasionScore: evalRes.score,
  });

  const allResolved = meeting.disagreements.every((d) => d.resolved);
  meeting.status = allResolved || meeting.actionsTaken.length >= 2 ? "COMPLETED" : "IN_PROGRESS";
  meeting.outcomeSummary = summary;
  meetings[mIdx] = meeting;

  const dateStr = fmtDate(save.currentDate);
  nextSave.clubStaffPersonas = staffList.map((st) => ({
    ...st,
    trust: clamp(st.trust + trustDelta, 0, 100),
    relationship: clamp(st.relationship + (trustDelta > 0 ? 2 : 0), 0, 100),
    memoryLog: appendCharacterMemory(st.memoryLog, {
      date: dateStr,
      summary: `Meeting (${action.replace(/_/g, " ")}): ${summary}`,
      sentiment: trustDelta > 0 ? "POSITIVE" : trustDelta < 0 ? "NEGATIVE" : "NEUTRAL",
      category: "MEETING",
      impactScore: trustDelta,
    }),
  }));

  nextSave.scheduledMeetings = meetings;
  nextSave.employment = {
    ...nextSave.employment,
    boardTrust: clamp(nextSave.employment.boardTrust + trustDelta, 0, 100),
    managerTrust: clamp(nextSave.employment.managerTrust + trustDelta, 0, 100),
  };

  return { updatedSave: nextSave, message: summary };
}

// ============================================================================
// 4. SENIOR SCOUTING NETWORK: TARGETED REPORTS & COLLEAGUE COMPARISONS
// ============================================================================

export function requestTargetedStaffReport(
  save: ScoutCareerSave,
  staffScoutId: string,
  target: { type: "PLAYER"; playerId: string } | { type: "REGION"; region: ScoutRegionFocus },
): { updatedSave: ScoutCareerSave; report: RequestedStaffReport | null; message: string } {
  const staffScout = (save.department.staffScouts || []).find((s) => s.id === staffScoutId);
  if (!staffScout) return { updatedSave: save, report: null, message: "Staff scout not found." };

  const allPlayers = Object.values(save.players);
  let targetPlayer: ScoutWorldPlayer | undefined;
  if (target.type === "PLAYER") {
    targetPlayer = save.players[target.playerId];
  } else {
    targetPlayer = allPlayers.find((p) => p.region === target.region && p.age <= 24) || allPlayers[0];
  }
  if (!targetPlayer) return { updatedSave: save, report: null, message: "No matching target available." };

  const errMargin = Math.max(2, Math.round((100 - staffScout.accuracyRating) / 6));
  const estOvrMin = Math.max(40, targetPlayer.trueOvr - errMargin);
  const estOvrMax = Math.min(99, targetPlayer.trueOvr + errMargin);
  const estPotMin = Math.max(estOvrMin, targetPlayer.truePotential - errMargin - 2);
  const estPotMax = Math.min(99, targetPlayer.truePotential + errMargin);

  const userKnowledge = save.knowledge[targetPlayer.id];
  const userVerdict = userKnowledge?.recommendationVerdict || "NOT_YET_EVALUATED";
  const staffVerdict =
    targetPlayer.trueOvr >= 74 || targetPlayer.truePotential >= 82
      ? "PRIORITY_SHORTLIST"
      : targetPlayer.trueOvr >= 67
        ? "MONITOR_CLOSELY"
        : "DEPTH_OPTION";

  const report: RequestedStaffReport = {
    id: `srep_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
    requestedDate: save.currentDate,
    completedDate: save.currentDate,
    staffScoutId: staffScout.id,
    staffScoutName: staffScout.name,
    targetType: target.type,
    targetLabel: target.type === "PLAYER" ? targetPlayer.name : `${target.region.replace(/_/g, " ")} Scan`,
    playerId: targetPlayer.id,
    region: target.type === "REGION" ? target.region : targetPlayer.region,
    estimatedOvrRange: `${estOvrMin}–${estOvrMax}`,
    estimatedPotRange: `${estPotMin}–${estPotMax}`,
    staffVerdict,
    keyFindings: [
      `${targetPlayer.name} (${targetPlayer.position}, ${targetPlayer.age}y, ${targetPlayer.club}) clocked ${targetPlayer.avgMatchRating.toFixed(1)} avg rating.`,
      `Playing style: ${targetPlayer.playingStyle} · Valuation ~€${targetPlayer.marketValue}M (${targetPlayer.contractYearsLeft}y left).`,
      `Staff confidence: ${staffScout.accuracyRating}% (${staffScout.specialization.replace(/_/g, " ").toLowerCase()} lens).`,
    ],
    confidence: staffScout.accuracyRating,
    comparedToUserNote:
      userKnowledge
        ? userVerdict === staffVerdict
          ? `Aligned with your report verdict (${userVerdict.replace(/_/g, " ")}).`
          : `Diverges from your verdict (${userVerdict.replace(/_/g, " ")} vs staff ${staffVerdict.replace(/_/g, " ")}).`
        : "You have not personally filed a dossier on this player yet.",
  };

  const nextComparisons = [...(save.colleagueComparisons || [])];
  if (userKnowledge && userVerdict !== staffVerdict) {
    nextComparisons.unshift({
      id: makeUniqueId("cmp"),
      date: save.currentDate,
      colleagueName: staffScout.name,
      colleagueRole: staffScout.specialization.replace(/_/g, " "),
      playerId: targetPlayer.id,
      playerName: targetPlayer.name,
      colleaguePosition: targetPlayer.position,
      colleagueVerdict: staffVerdict.replace(/_/g, " "),
      userVerdict: userVerdict.replace(/_/g, " "),
      divergenceNote: `${staffScout.name} rated ${targetPlayer.name} ${estOvrMin}–${estOvrMax} OVR vs your ${userKnowledge.estOvrMin}–${userKnowledge.estOvrMax} OVR assessment.`,
      resolvedWinner: "PENDING",
    });
  }

  const updatedStaff = save.department.staffScouts.map((s) =>
    s.id === staffScout.id ? { ...s, reportsSubmitted: s.reportsSubmitted + 1 } : s,
  );

  return {
    updatedSave: {
      ...save,
      department: { ...save.department, staffScouts: updatedStaff },
      requestedStaffReports: [report, ...(save.requestedStaffReports || [])].slice(0, 20),
      colleagueComparisons: nextComparisons.slice(0, 15),
    },
    report,
    message: `${staffScout.name} filed targeted report on ${targetPlayer.name} (${estOvrMin}–${estOvrMax} OVR).`,
  };
}

export function auditScoutNetworkCoverage(save: ScoutCareerSave): {
  coveredRegions: ScoutRegionFocus[];
  uncoveredRegions: ScoutRegionFocus[];
  staffEfficiencyAvg: number;
  summary: string;
} {
  const allRegions: ScoutRegionFocus[] = [
    "EUROPE",
    "SOUTH_AMERICA",
    "AFRICA",
    "NORTH_AMERICA",
    "ASIA",
    "EASTERN_EUROPE",
  ];
  const staff = save.department.staffScouts || [];
  const coveredSet = new Set<ScoutRegionFocus>([
    ...save.profile.preferredRegions,
    ...staff.map((s) => s.assignedRegion),
  ]);
  const coveredRegions = allRegions.filter((r) => coveredSet.has(r));
  const uncoveredRegions = allRegions.filter((r) => !coveredSet.has(r));
  const staffEfficiencyAvg =
    staff.length > 0
      ? Math.round(staff.reduce((s, st) => s + st.accuracyRating, 0) / staff.length)
      : save.profile.accuracyScore;

  return {
    coveredRegions,
    uncoveredRegions,
    staffEfficiencyAvg,
    summary:
      staff.length > 0
        ? `${staff.length} active staff scout(s) covering ${coveredRegions.length}/6 global regions (avg staff accuracy ${staffEfficiencyAvg}%).`
        : "Solo coverage active — promote to Chief Scout or Head of Recruitment to manage regional staff scouts.",
  };
}

// ============================================================================
// 5. DECISION-TIME FAIRNESS AUDIT
// ============================================================================

export function computeDecisionTimeFairnessAudit(
  rec: FormalScoutRecommendation,
  player: ScoutWorldPlayer | undefined,
  knowledgeAtSubmit: ScoutPlayerKnowledge | undefined,
  club: ClubRecruitmentProfile | undefined,
): DecisionTimeFairnessAudit {
  const stage = knowledgeAtSubmit?.knowledgeStage ?? 1;
  const conf = rec.confidenceLevel ?? 65;
  const budget = club?.transferBudget ?? 10;
  const withinBudget = !player || player.marketValue <= budget * 0.85 || player.contractYearsLeft <= 1;

  const processQualityScore = clamp(
    Math.round(
      stage * 16 +
        (conf >= 70 ? 18 : 8) +
        (rec.mainRisks.length >= 1 ? 10 : 0) +
        (rec.tacticalRationale.length >= 25 ? 10 : 4) +
        (withinBudget ? 12 : -8),
    ),
    25,
    98,
  );

  const realizedOutcomeScore =
    rec.accuracyAuditScore ??
    (rec.status === "SIGNED" || rec.status === "APPROVED_FOR_RECRUITMENT"
      ? 86
      : rec.status === "NO_LONGER_AVAILABLE"
        ? 72
        : 60);

  const fairVerdict =
    processQualityScore >= 76 && realizedOutcomeScore < 65
      ? "Sound decision-time process (evidence & affordability were solid despite unpredictable transfer outcome)."
      : processQualityScore < 58
        ? "Thin decision-time evidence — gather Stage 2+ live observations and flag financial risks earlier."
        : "Well-supported recommendation judged fairly against facts available at submission.";

  return {
    submittedStage: stage,
    confidenceAtSubmission: conf,
    visibleStrengthsAtTime: rec.mainStrengths.slice(0, 3),
    visibleRisksAtTime: rec.mainRisks.slice(0, 3),
    affordabilityAtTime: `${rec.estimatedFeeRange} (${rec.affordabilityLabel.toLowerCase()})`,
    processQualityScore,
    realizedOutcomeScore,
    fairVerdict,
  };
}

// ============================================================================
// 6. HYDRATION & POST-DAY-30 ONGOING LOOP + RECOVERY ARC
// ============================================================================

export function hydrateScoutPhase3State(save: ScoutCareerSave): ScoutCareerSave {
  const next = { ...save };
  next.scheduledMeetings = next.scheduledMeetings || [];
  next.requestedStaffReports = next.requestedStaffReports || [];
  next.colleagueComparisons = next.colleagueComparisons || [];
  next.triggeredEventKeys = next.triggeredEventKeys || [];

  if (next.employment.status === "EMPLOYED" && next.employment.clubName) {
    const club = next.clubProfiles[next.employment.clubName];
    if (club && (!next.clubStaffPersonas || next.clubStaffPersonas.some((p) => p.authority === undefined))) {
      const rebuilt = buildScaledClubDepartmentStaff(club);
      const oldMap = new Map((next.clubStaffPersonas || []).map((o) => [o.role, o]));
      next.clubStaffPersonas = rebuilt.map((st) => {
        const old = oldMap.get(st.role);
        return old
          ? {
              ...st,
              trust: old.trust,
              relationship: old.relationship,
              opinionOfScout: old.opinionOfScout,
              memoryLog: old.memoryLog,
            }
          : st;
      });
    }
  }

  next.formalRecommendations = (next.formalRecommendations || []).map((r) => {
    if (r.decisionTimeAudit && r.tacticalMatrix) return r;
    const pl = next.players[r.playerId];
    const kl = next.knowledge[r.playerId];
    const cl = next.clubProfiles[r.targetClubName];
    return {
      ...r,
      decisionTimeAudit: r.decisionTimeAudit || computeDecisionTimeFairnessAudit(r, pl, kl, cl),
      tacticalMatrix: r.tacticalMatrix || (pl && cl ? evaluateDeepTacticalCompatibility(pl, kl, cl) : undefined),
    };
  });

  return next;
}

export function runScoutPhase3PostMonthTick(
  save: ScoutCareerSave,
  nowDays: number,
  prevDays: number,
): { updatedSave: ScoutCareerSave; pausedForMeeting: boolean; pauseMessage?: string } {
  let next = hydrateScoutPhase3State(save);
  const triggered = new Set(next.triggeredEventKeys || []);
  let pausedForMeeting = false;
  let pauseMessage: string | undefined;

  if (next.employment.status !== "EMPLOYED" || !next.employment.clubName) {
    return { updatedSave: next, pausedForMeeting, pauseMessage };
  }

  const clubName = next.employment.clubName;
  const club = next.clubProfiles[clubName];

  // 1. Recurring Scheduled Recruitment Meeting every ~21 days
  const meetCycle = Math.floor(nowDays / 21);
  const prevMeetCycle = Math.floor(prevDays / 21);
  if (meetCycle > prevMeetCycle && nowDays >= 14) {
    const meetKey = `smeet_cycle_${clubName}_${meetCycle}`;
    if (!triggered.has(meetKey)) {
      triggered.add(meetKey);
      const meet = generateScheduledRecruitmentMeeting(
        next,
        meetCycle === 1
          ? "Pre-window squad gap & shortlist alignment"
          : "Monthly recruitment committee & executive review",
      );
      if (meet) {
        next.scheduledMeetings = [meet, ...(next.scheduledMeetings || [])].slice(0, 12);
        next.inbox = [
          {
            id: makeUniqueId(`inbox_smeet_${meetCycle}`),
            date: next.currentDate,
            fromName: meet.attendees[0]?.name || "Sporting Director",
            fromRole: meet.attendees[0]?.roleLabel || "Recruitment Lead",
            clubName,
            category: "MEETING",
            subject: `Recruitment Committee Convened: ${meet.agendaTitle}`,
            body: `Leadership scheduled a formal recruitment meeting covering ${meet.squadGapContext[0] || "upcoming priorities"} (${meet.disagreements.length} internal disagreement(s) require your input in Recruitment Hub).`,
            read: false,
            actioned: false,
          },
          ...next.inbox,
        ];
        pausedForMeeting = true;
        pauseMessage = `Recruitment Meeting scheduled at ${clubName}`;
      }
    }
  }

  // 2. Colleague comparison insight after Day 20 (deduped)
  if (nowDays >= 20 && !triggered.has(`colleague_cmp_${clubName}`)) {
    triggered.add(`colleague_cmp_${clubName}`);
    const colleague = (next.clubStaffPersonas || []).find(
      (s) => s.role === "CHIEF_SCOUT" || s.role === "REGIONAL_SCOUT" || s.role === "YOUTH_SCOUT",
    );
    const rec = (next.formalRecommendations || [])[0];
    if (colleague && rec) {
      const cmp: ColleagueComparisonEntry = {
        id: makeUniqueId("cmp_init"),
        date: next.currentDate,
        colleagueName: colleague.name,
        colleagueRole: colleague.roleLabel,
        playerId: rec.playerId,
        playerName: rec.playerName,
        colleaguePosition: rec.playerPosition,
        colleagueVerdict: rec.verdict === "STRONGLY_RECOMMEND" ? "MONITOR FURTHER" : "PRIORITY SHORTLIST",
        userVerdict: rec.verdict.replace(/_/g, " "),
        divergenceNote: `${colleague.name} submitted a secondary view on ${rec.playerName} focusing on ${colleague.priorityFocus.toLowerCase()}.`,
        resolvedWinner: "PENDING",
      };
      next.colleagueComparisons = [cmp, ...(next.colleagueComparisons || [])].slice(0, 15);
    }
  }

  // 3. Earned Bigger-Club Vacancy Offer after Day 45 when reputation & accuracy are strong
  if (nowDays >= 45 && next.profile.reputation >= 66 && next.profile.accuracyScore >= 68) {
    const oppKey = `earned_opp_${Math.floor(nowDays / 45)}`;
    if (!triggered.has(oppKey)) {
      triggered.add(oppKey);
      const currentDiv = club?.divisionLevel ?? club?.tier ?? 3;
      const stepUpClub = Object.values(next.clubProfiles).find(
        (c) => c.clubName !== clubName && (c.divisionLevel ?? c.tier) <= Math.max(1, currentDiv - 1),
      );
      if (stepUpClub) {
        const offeredRole: ScoutCareerRank =
          next.profile.reputation >= 92 && stepUpClub.tier === 1
            ? "SPORTING_DIRECTOR"
            : next.profile.reputation >= 86 && stepUpClub.tier <= 2
              ? "DIRECTOR_OF_RECRUITMENT"
              : next.profile.reputation >= 80
                ? "HEAD_OF_RECRUITMENT"
                : "CHIEF_SCOUT";
        const offer: JobOfferPayload = {
          id: makeUniqueId("offer_earned"),
          clubName: stepUpClub.clubName,
          league: stepUpClub.league,
          clubTier: stepUpClub.tier,
          offeredRole,
          monthlySalary: Math.round(Math.max(4500, next.employment.monthlySalary * 1.45)),
          contractYears: 3,
          travelBudget: Math.round(next.profile.travelBudget * 1.6),
          departmentBudget: stepUpClub.tier === 1 ? 65000 : 28000,
          requiresInterview: false,
          interviewPassed: true,
          expiresDate: { ...next.currentDate, day: Math.min(28, next.currentDate.day + 10) },
          status: "PENDING",
          pitch: `Following your high-accuracy dossiers (${next.profile.accuracyScore}%) at ${clubName}, ${stepUpClub.clubName} approached you directly for a senior ${offeredRole.replace(/_/g, " ").toLowerCase()} appointment.`,
        };
        next.jobOffers = [offer, ...(next.jobOffers || [])];
        next.inbox = [
          {
            id: makeUniqueId("inbox_opp"),
            date: next.currentDate,
            fromName: stepUpClub.sportingDirector,
            fromRole: "Sporting Director",
            clubName: stepUpClub.clubName,
            category: "JOB_OFFER",
            subject: `Earned Career Approach: ${stepUpClub.clubName} (${offeredRole.replace(/_/g, " ")})`,
            body: offer.pitch,
            read: false,
            actioned: false,
            jobOffer: offer,
          },
          ...next.inbox,
        ];
      }
    }
  }

  // 4. Realistic Setback / Recovery Arc tracking (warnings -> closer supervision -> recovery path)
  if ((next.employment.boardWarningCount || 0) >= 1 || next.employment.boardTrust < 46) {
    if (!next.scoutRecoveryArc || next.scoutRecoveryArc.status === "RECOVERED") {
      next.scoutRecoveryArc = {
        status: (next.employment.boardWarningCount || 0) >= 1 ? "PROBATION" : "CLOSER_SUPERVISION",
        reason: `Leadership trust (${next.employment.boardTrust}/100) requires verified live dossiers and budget-disciplined recommendations.`,
        startedDate: next.currentDate,
        targetAccuracy: Math.max(66, next.profile.accuracyScore + 4),
        targetTrust: 62,
        missionsCompleted: 0,
        requiredMissions: 2,
        guidanceNotes: [
          "Attend live matches before filing formal dossiers (reach Stage 2+ knowledge)",
          "Flag overpriced or tactical-mismatch targets honestly ('Do Not Recommend')",
          "Participate constructively in scheduled Recruitment Meetings",
        ],
      };
    }
  } else if (
    next.scoutRecoveryArc &&
    next.scoutRecoveryArc.status !== "RECOVERED" &&
    next.employment.boardTrust >= next.scoutRecoveryArc.targetTrust &&
    next.profile.accuracyScore >= next.scoutRecoveryArc.targetAccuracy
  ) {
    next.scoutRecoveryArc = {
      ...next.scoutRecoveryArc,
      status: "RECOVERED",
    };
  }

  next.triggeredEventKeys = Array.from(triggered);
  return { updatedSave: next, pausedForMeeting, pauseMessage };
}
