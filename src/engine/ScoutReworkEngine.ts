/**
 * ScoutReworkEngine.ts
 *
 * Deep football-scouting career simulation layer extending ScoutCareerEngine.
 * Implements:
 * - Path A (Unemployed Job Market + Interviews + Term Negotiation + Q&A)
 * - Path B (Full Database Club Browser with 9 filters & Hire/Apply/Locked logic)
 * - Club Onboarding & Scaled Leadership Hierarchy (Small vs Mid vs Major Club)
 * - Data-driven initial scouting assignment from real squad gaps, tactics & budget
 * - 5-tier Formal Recommendations & 9-stage Lifecycle Tracker with honest accuracy auditing
 *   (including rewarding accurate "Do Not Recommend" warnings!)
 * - Contextual Staff Conversations (Manager, Sporting Director, Head of Recruitment, Chairman)
 *   with persistent memory, competing agendas & real mechanical state effects
 * - Structured Performance Reviews across all 8 career ranks
 */

import { makeUniqueId } from "../utils/uniqueId";
import type {
  ClubOnboardingData,
  ClubRecruitmentProfile,
  ClubStaffPersona,
  FormalRecommendationStatus,
  FormalRecommendationVerdict,
  FormalScoutRecommendation,
  JobOfferPayload,
  RecruitmentAssignment,
  ScoutCareerHistoryEntry,
  ScoutCareerRank,
  ScoutCareerSave,
  ScoutDate,
  ScoutPerformanceReview,
  ScoutRegionFocus,
  ScoutStartingExperience,
  ScoutWorldPlayer,
  StaffConversationEntry,
  StaffConversationTopic,
} from "../types/scoutCareer";
import {
  addDays,
  evaluatePlayerTacticalFitForClub,
  formatScoutDate,
  SCOUT_RANK_META,
  SCOUT_RANK_ORDER,
} from "./ScoutCareerEngine";
import { publishSharedWorldEvent } from "./SharedWorldBridge";
import {
  buildScaledClubDepartmentStaff,
  computeDecisionTimeFairnessAudit,
  evaluateDeepTacticalCompatibility,
  hydrateScoutPhase3State,
  runScoutPhase3PostMonthTick,
} from "./ScoutPhase3Engine";
import { appendCharacterMemory } from "./IndustryCharactersEngine";
import {
  evaluateClubInternalPromotion,
  getScoutRankIndex,
  hydrateScoutPhase4State,
} from "./ScoutPhase4Engine";
import {
  DEFAULT_SHARED_UNIVERSE_ID,
  executeSharedTransfer,
  syncScoutSaveFromSharedWorld,
} from "./SharedWorldStore";

function hashStr(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

// ============================================================================
// 1. PATH B — FULL DATABASE CLUB BROWSER (ALL LEAGUES & LOWER DIVISIONS)
// ============================================================================

export type ClubAvailabilityState =
  | "DIRECT_HIRE"
  | "APPLY_AND_INTERVIEW"
  | "EXPERIENCE_REQUIRED"
  | "NO_VACANCY";

export interface ClubBrowserEntry {
  club: ClubRecruitmentProfile;
  availability: ClubAvailabilityState;
  offeredPosition: ScoutCareerRank;
  scoutingDeptSize: "MINIMAL" | "MODEST" | "ESTABLISHED" | "EXTENSIVE";
  financialStrength: "TIGHT" | "STABLE" | "STRONG" | "ELITE";
  ambitionLabel: string;
  reasonText: string;
}

export interface ClubBrowserFilters {
  search?: string;
  country?: string;
  league?: string;
  division?: "ALL" | "1" | "2" | "3" | "4+";
  reputationBand?: "ALL" | "LOCAL" | "REGIONAL" | "NATIONAL" | "ELITE";
  financialStrength?: "ALL" | "TIGHT" | "STABLE" | "STRONG" | "ELITE";
  deptSize?: "ALL" | "MINIMAL" | "MODEST" | "ESTABLISHED" | "EXTENSIVE";
  availability?: "ALL" | ClubAvailabilityState;
  position?: "ALL" | ScoutCareerRank;
  ambition?: string;
}

function getExperienceMaxAccess(exp: ScoutStartingExperience, rep: number): {
  minDirectTier: number;
  minApplyTier: number;
  maxDirectRep: number;
  maxApplyRep: number;
  defaultRole: ScoutCareerRank;
} {
  if (exp === "CHIEF_SCOUT" || rep >= 76) {
    return { minDirectTier: 1, minApplyTier: 1, maxDirectRep: 99, maxApplyRep: 99, defaultRole: "CHIEF_SCOUT" };
  }
  if (exp === "SENIOR" || rep >= 58) {
    return { minDirectTier: 1, minApplyTier: 1, maxDirectRep: 84, maxApplyRep: 96, defaultRole: "REGIONAL_SCOUT" };
  }
  if (exp === "EXPERIENCED" || rep >= 38) {
    return { minDirectTier: 2, minApplyTier: 1, maxDirectRep: 75, maxApplyRep: 85, defaultRole: "SENIOR_SCOUT" };
  }
  if (exp === "JUNIOR" || rep >= 20) {
    return { minDirectTier: 2, minApplyTier: 2, maxDirectRep: 67, maxApplyRep: 74, defaultRole: "FIRST_TEAM_SCOUT" };
  }
  return { minDirectTier: 3, minApplyTier: 2, maxDirectRep: 60, maxApplyRep: 68, defaultRole: "JUNIOR_SCOUT" };
}

export function browseDatabaseClubsForScout(
  clubProfiles: Record<string, ClubRecruitmentProfile>,
  filters: ClubBrowserFilters,
  experience: ScoutStartingExperience,
  scoutReputation: number,
): ClubBrowserEntry[] {
  const access = getExperienceMaxAccess(experience, scoutReputation);
  const q = (filters.search || "").trim().toLowerCase();

  const entries: ClubBrowserEntry[] = [];

  for (const club of Object.values(clubProfiles)) {
    const div = club.divisionLevel ?? club.tier ?? 2;
    const h = hashStr(club.clubName + club.league);

    const scoutingDeptSize: ClubBrowserEntry["scoutingDeptSize"] =
      div === 1 && club.reputation >= 80
        ? "EXTENSIVE"
        : div <= 2 && club.reputation >= 68
          ? "ESTABLISHED"
          : div <= 3
            ? "MODEST"
            : "MINIMAL";

    const financialStrength: ClubBrowserEntry["financialStrength"] =
      club.transferBudget >= 55
        ? "ELITE"
        : club.transferBudget >= 15
          ? "STRONG"
          : club.transferBudget >= 3
            ? "STABLE"
            : "TIGHT";

    const ambitionLabel =
      club.reputation >= 84
        ? "Title & Continental Contender"
        : club.reputation >= 72
          ? "European Qualification / Top Half"
          : div === 2
            ? "Promotion Push & Resale Value"
            : "Division Survival & Youth Discovery";

    const offeredPosition: ScoutCareerRank =
      div >= 4
        ? experience === "BEGINNER"
          ? "JUNIOR_SCOUT"
          : "FIRST_TEAM_SCOUT"
        : div === 1 && club.reputation >= 82
          ? scoutReputation >= 92
            ? "SPORTING_DIRECTOR"
            : scoutReputation >= 87
              ? "DIRECTOR_OF_RECRUITMENT"
              : experience === "CHIEF_SCOUT"
                ? "HEAD_OF_RECRUITMENT"
                : experience === "SENIOR"
                  ? "CHIEF_SCOUT"
                  : "SENIOR_SCOUT"
          : access.defaultRole;

    const hasVacancy = h % 10 < 7; // ~70% of clubs have an active or opening recruitment desk role
    let availability: ClubAvailabilityState;
    let reasonText: string;

    if (div < access.minApplyTier || club.reputation > access.maxApplyRep) {
      availability = "EXPERIENCE_REQUIRED";
      reasonText = `Requires higher scouting standing (${club.reputation >= 80 ? "Senior/Elite" : "Experienced"} profile).`;
    } else if (!hasVacancy) {
      availability = "NO_VACANCY";
      reasonText = "Recruitment department currently staffed — check back next window or submit an expression of interest.";
    } else if (div >= access.minDirectTier && club.reputation <= access.maxDirectRep) {
      availability = "DIRECT_HIRE";
      reasonText = `Active ${SCOUT_RANK_META[offeredPosition].shortLabel} vacancy matching your credentials.`;
    } else {
      availability = "APPLY_AND_INTERVIEW";
      reasonText = `Open vacancy — requires formal application & recruitment panel interview.`;
    }

    // Apply all filters
    if (q) {
      const hit =
        club.clubName.toLowerCase().includes(q) ||
        club.league.toLowerCase().includes(q) ||
        club.country.toLowerCase().includes(q);
      if (!hit) continue;
    }
    if (filters.country && filters.country !== "ALL" && club.country !== filters.country) continue;
    if (filters.league && filters.league !== "ALL" && club.league !== filters.league) continue;
    if (filters.division && filters.division !== "ALL") {
      if (filters.division === "4+" && div < 4) continue;
      if (filters.division !== "4+" && String(div) !== filters.division) continue;
    }
    if (filters.reputationBand && filters.reputationBand !== "ALL") {
      if (filters.reputationBand === "LOCAL" && club.reputation >= 55) continue;
      if (filters.reputationBand === "REGIONAL" && (club.reputation < 55 || club.reputation >= 68)) continue;
      if (filters.reputationBand === "NATIONAL" && (club.reputation < 68 || club.reputation >= 80)) continue;
      if (filters.reputationBand === "ELITE" && club.reputation < 80) continue;
    }
    if (filters.financialStrength && filters.financialStrength !== "ALL" && financialStrength !== filters.financialStrength) continue;
    if (filters.deptSize && filters.deptSize !== "ALL" && scoutingDeptSize !== filters.deptSize) continue;
    if (filters.availability && filters.availability !== "ALL" && availability !== filters.availability) continue;
    if (filters.position && filters.position !== "ALL" && offeredPosition !== filters.position) continue;
    if (filters.ambition && filters.ambition !== "ALL" && ambitionLabel !== filters.ambition) continue;

    entries.push({
      club,
      availability,
      offeredPosition,
      scoutingDeptSize,
      financialStrength,
      ambitionLabel,
      reasonText,
    });
  }

  const orderMap: Record<ClubAvailabilityState, number> = {
    DIRECT_HIRE: 0,
    APPLY_AND_INTERVIEW: 1,
    NO_VACANCY: 2,
    EXPERIENCE_REQUIRED: 3,
  };

  entries.sort((a, b) => {
    if (orderMap[a.availability] !== orderMap[b.availability]) {
      return orderMap[a.availability] - orderMap[b.availability];
    }
    return b.club.reputation - a.club.reputation;
  });

  return entries;
}

// ============================================================================
// 2. PATH A — UNEMPLOYED JOB OFFERS, APPLICATIONS, INTERVIEWS & NEGOTIATIONS
// ============================================================================

export function buildDetailedJobOffer(
  club: ClubRecruitmentProfile,
  role: ScoutCareerRank,
  currentDate: ScoutDate,
  requiresInterview: boolean,
): JobOfferPayload {
  const div = club.divisionLevel ?? club.tier ?? 2;
  const rankMeta = SCOUT_RANK_META[role];
  const tierFactor = div === 1 ? 1.25 : div === 2 ? 0.95 : div === 3 ? 0.72 : 0.55;
  const salary = Math.max(1600, Math.round(rankMeta.baseSalary * tierFactor));
  const travel = Math.max(600, Math.round((div === 1 ? 4500 : div === 2 ? 2200 : 1000) * (club.reputation / 70)));

  const reportingHierarchy =
    div >= 3
      ? `Reports directly to Manager (${club.managerName || "First-Team Manager"}) & Chairman`
      : div === 2
        ? `Reports to Sporting Director (${club.sportingDirector}) & Head of Recruitment (${club.headOfRecruitment})`
        : `Reports to Head of Recruitment (${club.headOfRecruitment}), Sporting Director (${club.sportingDirector}) & Board`;

  const scoutingStructure =
    div >= 4
      ? "Lean recruitment desk (Chairman, Manager, 1–2 part-time scouts)"
      : div === 2 || div === 3
        ? "Compact domestic recruitment unit (3–5 regional scouts & analyst)"
        : "Full professional scouting department (Chief Scout, Regional Leads, Data Analysts)";

  const squadSituation =
    club.squadCount < 16
      ? `Thin squad (${club.squadCount} tracked players) needing reliable immediate reinforcements.`
      : `Competitive ${club.formation} squad (${club.squadCount} players) focused on targeted upgrades & resale value.`;

  const financialPosition =
    club.transferBudget >= 40
      ? `Strong transfer backing (€${club.transferBudget}M budget · €${club.wageBudget}k/wk wage room)`
      : club.transferBudget >= 8
        ? `Disciplined domestic budget (€${club.transferBudget}M transfer room · value-focused)`
        : `Strict lower-division budget (€${club.transferBudget}M — free agents, loans & bargains prioritized)`;

  const responsibilities = [
    `Live match observation across ${club.country} and priority regional competitions`,
    `Compile verified dossiers aligned with ${club.clubName}'s ${club.formation} tactical model`,
    `Identify undervalued targets within €${club.transferBudget}M budget and squad wage limits`,
    role === "CHIEF_SCOUT" ||
    role === "HEAD_OF_RECRUITMENT" ||
    role === "DIRECTOR_OF_RECRUITMENT" ||
    role === "DIRECTOR_OF_SCOUTING" ||
    role === "SPORTING_DIRECTOR"
      ? "Lead recruitment department scouts, shape club strategy & advise board transfer decisions"
      : "Present formal recommendations to club leadership prior to each transfer window",
  ];

  const needsList =
    (club.priorityNeeds || []).length > 0
      ? club.priorityNeeds.slice(0, 2).map((n) => `${n.position} (${n.urgency})`).join(", ")
      : (club.weakPositions || []).slice(0, 2).join(", ") || "First-team depth & value targets";

  const experienceRequirement =
    div === 1 && club.reputation >= 80
      ? "Senior / Chief Scout track record with proven high-accuracy dossiers"
      : div <= 2
        ? "Experienced or Junior scout with reliable tactical & value reporting"
        : "Open to Beginner & emerging scouts ready for hands-on lower-league live observation";

  return {
    id: `offer_${club.clubName.toLowerCase().replace(/[^a-z0-9]/g, "_")}_${Date.now()}_${Math.floor(Math.random() * 999)}`,
    clubName: club.clubName,
    league: club.league,
    clubTier: div,
    offeredRole: role,
    monthlySalary: salary,
    contractYears: div >= 3 ? 1 : 2,
    travelBudget: travel,
    departmentBudget: div <= 2 ? Math.round(travel * 3.2) : undefined,
    requiresInterview,
    interviewCompleted: !requiresInterview,
    interviewPassed: !requiresInterview,
    expiresDate: addDays(currentDate, 14),
    status: "PENDING",
    pitch: `${club.clubName} (${club.league}) has an opening for a ${rankMeta.label} to support ${club.formation} squad recruitment.`,
    clubReputation: club.reputation,
    country: club.country,
    divisionLevel: div,
    squadSituation,
    financialPosition,
    scoutingStructure,
    responsibilities,
    reportingHierarchy,
    clubAmbitions:
      club.reputation >= 80
        ? "Compete for domestic honors and continental qualification"
        : div === 2
          ? "Build a sustainable promotion-challenging squad"
          : "Stabilize league standing and uncover high-upside bargains",
    recruitmentExpectations: `Deliver accurate, honest evaluations — including flagging overpriced or unsuitable targets before bids are submitted.`,
    askedQuestions: [],
    inquiryType: "PUBLISHED_VACANCY",
    experienceRequirement,
    recruitmentNeedsSummary: `Priority areas: ${needsList}`,
  };
}

export function generateUnemployedJobMarketOffers(save: ScoutCareerSave): JobOfferPayload[] {
  const existingClubNames = new Set(
    (save.jobOffers || []).filter((o) => o.status === "PENDING").map((o) => o.clubName),
  );
  const browsed = browseDatabaseClubsForScout(
    save.clubProfiles,
    {},
    save.profile.startingExperience,
    save.profile.reputation,
  ).filter((b) => (b.availability === "DIRECT_HIRE" || b.availability === "APPLY_AND_INTERVIEW") && !existingClubNames.has(b.club.clubName));

  // Prioritize preferred regions and realistic club tiers
  const preferred = browsed.filter((b) => save.profile.preferredRegions.includes(b.club.region));
  const source = preferred.length >= 4 ? preferred : browsed;
  const offers: JobOfferPayload[] = [];
  const count = save.profile.startingExperience === "BEGINNER" ? 4 : 5;

  for (let i = 0; i < Math.min(count, source.length); i++) {
    const entry = source[i];
    offers.push(
      buildDetailedJobOffer(
        entry.club,
        entry.offeredPosition,
        save.currentDate,
        entry.availability === "APPLY_AND_INTERVIEW" || i >= 2,
      ),
    );
  }
  return offers;
}

export function applyForScoutVacancy(
  save: ScoutCareerSave,
  clubName: string,
  coverFocus: "LOWER_LEAGUE_VALUE" | "TACTICAL_FIT" | "YOUTH_PIPELINE" | "EXPERIENCED_NETWORK",
): { updatedSave: ScoutCareerSave; acceptedToInterview: boolean; offer?: JobOfferPayload; message: string } {
  const club = save.clubProfiles[clubName];
  if (!club) return { updatedSave: save, acceptedToInterview: false, message: "Club not found in database." };

  const entry = browseDatabaseClubsForScout(
    { [clubName]: club },
    {},
    save.profile.startingExperience,
    save.profile.reputation,
  )[0];

  const applications = [...(save.clubJobApplications || [])];
  if (entry.availability === "EXPERIENCE_REQUIRED") {
    applications.unshift({
      id: makeUniqueId("app"),
      clubName: club.clubName,
      league: club.league,
      divisionLevel: club.divisionLevel ?? club.tier,
      positionApplied: entry.offeredPosition,
      appliedDate: save.currentDate,
      status: "REJECTED",
      inquiryType: "PUBLISHED_VACANCY",
      responseNote: `${club.clubName} declined your application: their ${club.league} recruitment desk requires greater proven experience and scouting accuracy before considering an appointment.`,
    });
    const nextSave = recordScoutCareerHistory(
      { ...save, clubJobApplications: applications },
      {
        category: "APPLICATION_SENT",
        title: `Application Declined: ${club.clubName}`,
        detail: `${club.clubName} (${club.league}) required higher scouting standing for ${SCOUT_RANK_META[entry.offeredPosition].label}.`,
        clubName: club.clubName,
      },
    );
    return {
      updatedSave: nextSave,
      acceptedToInterview: false,
      message: `${club.clubName} declined your application — build more reputation and accuracy first.`,
    };
  }

  // Always run an interview for APPLY_AND_INTERVIEW or Path B target club so hiring is never automatic
  const mustInterview = entry.availability !== "DIRECT_HIRE" || save.targetClubName === club.clubName;
  const offer: JobOfferPayload = {
    ...buildDetailedJobOffer(club, entry.offeredPosition, save.currentDate, mustInterview),
    inquiryType: "PUBLISHED_VACANCY",
  };
  applications.unshift({
    id: makeUniqueId("app"),
    clubName: club.clubName,
    league: club.league,
    divisionLevel: club.divisionLevel ?? club.tier,
    positionApplied: entry.offeredPosition,
    appliedDate: save.currentDate,
    status: offer.requiresInterview ? "INTERVIEW_INVITE" : "OFFER_SENT",
    inquiryType: "PUBLISHED_VACANCY",
    responseNote: offer.requiresInterview
      ? `Invited to formal recruitment interview (pitch focus: ${coverFocus.replace(/_/g, " ")}).`
      : `Formal contract offer sent for ${SCOUT_RANK_META[entry.offeredPosition].label} — review terms before accepting.`,
  });

  const nextOffers = [offer, ...(save.jobOffers || []).filter((o) => o.clubName !== club.clubName)];
  const nextSave = recordScoutCareerHistory(
    {
      ...save,
      jobOffers: nextOffers,
      clubJobApplications: applications,
    },
    {
      category: "APPLICATION_SENT",
      title: `Applied to ${club.clubName} (${SCOUT_RANK_META[entry.offeredPosition].shortLabel})`,
      detail: offer.requiresInterview
        ? `Received recruitment panel interview invitation.`
        : `Received formal contract offer to review and negotiate.`,
      clubName: club.clubName,
    },
  );
  return {
    updatedSave: nextSave,
    acceptedToInterview: true,
    offer,
    message: offer.requiresInterview
      ? `${club.clubName} invited you to an interview! Review the offer & complete the interview.`
      : `${club.clubName} sent a formal ${SCOUT_RANK_META[entry.offeredPosition].label} contract offer!`,
  };
}

export function contactClubSpeculatively(
  save: ScoutCareerSave,
  clubName: string,
  coverFocus: "LOWER_LEAGUE_VALUE" | "TACTICAL_FIT" | "YOUTH_PIPELINE" | "EXPERIENCED_NETWORK",
): { updatedSave: ScoutCareerSave; invited: boolean; offer?: JobOfferPayload; message: string } {
  const club = save.clubProfiles[clubName];
  if (!club) return { updatedSave: save, invited: false, message: "Club not found in database." };

  const entry = browseDatabaseClubsForScout(
    { [clubName]: club },
    {},
    save.profile.startingExperience,
    save.profile.reputation,
  )[0];

  const applications = [...(save.clubJobApplications || [])];
  const div = club.divisionLevel ?? club.tier ?? 2;

  // Evaluate whether club entertains speculative contact despite no advertised vacancy
  const repGap = club.reputation - (save.profile.reputation + (div >= 3 ? 45 : div === 2 ? 32 : 18));
  const focusMatchesClub =
    (coverFocus === "LOWER_LEAGUE_VALUE" && club.transferBudget < 10) ||
    (coverFocus === "YOUTH_PIPELINE" && club.recruitmentPhilosophy === "YOUTH_DEVELOPMENT") ||
    (coverFocus === "TACTICAL_FIT" && save.profile.accuracyScore >= 60) ||
    (coverFocus === "EXPERIENCED_NETWORK" && save.profile.reputation >= 35);

  const canInvite =
    entry.availability !== "EXPERIENCE_REQUIRED" && (repGap <= 12 || focusMatchesClub);

  if (!canInvite) {
    const reason =
      entry.availability === "EXPERIENCE_REQUIRED"
        ? `${club.clubName} replied that their recruitment department only hires scouts with established track records at ${club.league} level.`
        : `${club.clubName} thanked you for reaching out but confirmed they have no active scouting vacancy and are satisfied with their current staff.`;

    applications.unshift({
      id: makeUniqueId("spec"),
      clubName: club.clubName,
      league: club.league,
      divisionLevel: div,
      positionApplied: entry.offeredPosition,
      appliedDate: save.currentDate,
      status: "REJECTED",
      inquiryType: "SPECULATIVE_INQUIRY",
      responseNote: reason,
    });
    const nextSave = recordScoutCareerHistory(
      { ...save, clubJobApplications: applications },
      {
        category: "SPECULATIVE_CONTACT",
        title: `Speculative Inquiry Declined: ${club.clubName}`,
        detail: reason,
        clubName: club.clubName,
      },
    );
    return { updatedSave: nextSave, invited: false, message: reason };
  }

  const offer: JobOfferPayload = {
    ...buildDetailedJobOffer(club, entry.offeredPosition, save.currentDate, true),
    inquiryType: "SPECULATIVE_INQUIRY",
    pitch: `Following your speculative inquiry, ${club.clubName} (${club.league}) agreed to interview you for a potential ${SCOUT_RANK_META[entry.offeredPosition].label} role.`,
  };

  applications.unshift({
    id: makeUniqueId("spec"),
    clubName: club.clubName,
    league: club.league,
    divisionLevel: div,
    positionApplied: entry.offeredPosition,
    appliedDate: save.currentDate,
    status: "INTERVIEW_INVITE",
    inquiryType: "SPECULATIVE_INQUIRY",
    responseNote: `Your speculative approach resonated with ${club.sportingDirector || club.managerName} — invited to an exploratory interview.`,
  });

  const nextOffers = [offer, ...(save.jobOffers || []).filter((o) => o.clubName !== club.clubName)];
  const nextSave = recordScoutCareerHistory(
    {
      ...save,
      jobOffers: nextOffers,
      clubJobApplications: applications,
    },
    {
      category: "SPECULATIVE_CONTACT",
      title: `Exploratory Interview Earned: ${club.clubName}`,
      detail: `Speculative outreach (${coverFocus.replace(/_/g, " ")}) secured an interview invitation despite no public vacancy.`,
      clubName: club.clubName,
    },
  );
  return {
    updatedSave: nextSave,
    invited: true,
    offer,
    message: `${club.clubName} responded positively to your speculative inquiry and invited you to an interview!`,
  };
}

export function askScoutOfferQuestion(
  save: ScoutCareerSave,
  offerId: string,
  topic: "AMBITIONS" | "STRUCTURE" | "BUDGET" | "EXPECTATIONS",
): { updatedSave: ScoutCareerSave; answer: string } {
  const offers = [...(save.jobOffers || [])];
  const idx = offers.findIndex((o) => o.id === offerId);
  if (idx < 0) return { updatedSave: save, answer: "Offer not found." };

  const o = { ...offers[idx], askedQuestions: [...(offers[idx].askedQuestions || [])] };
  const answer =
    topic === "AMBITIONS"
      ? `${o.clubName} Leadership: "${o.clubAmbitions || "Stabilize and grow sustainably"}. ${o.squadSituation || ""}"`
      : topic === "STRUCTURE"
        ? `${o.clubName} Structure: "${o.scoutingStructure}. ${o.reportingHierarchy}."`
        : topic === "BUDGET"
          ? `${o.clubName} Finance Desk: "${o.financialPosition}. Your monthly travel allowance is €${o.travelBudget.toLocaleString()}."`
          : `${o.clubName} Expectations: "${o.recruitmentExpectations}"`;

  if (!o.askedQuestions.includes(topic)) {
    o.askedQuestions.push(topic);
  }
  offers[idx] = o;
  return { updatedSave: { ...save, jobOffers: offers }, answer };
}

export function conductScoutOfferInterview(
  save: ScoutCareerSave,
  offerId: string,
  answers: { methodology: "LIVE_AND_DATA" | "STATS_ONLY" | "HIGHLIGHTS"; riskStance: "HONEST_WARNINGS" | "ALWAYS_POSITIVE"; priority: "CLUB_FIT" | "BIG_NAMES" },
): { updatedSave: ScoutCareerSave; passed: boolean; feedback: string } {
  const offers = [...(save.jobOffers || [])];
  const idx = offers.findIndex((o) => o.id === offerId);
  if (idx < 0) return { updatedSave: save, passed: false, feedback: "Offer not found." };

  let score = 45 + Math.round(save.profile.reputation * 0.35) + Math.round(save.profile.accuracyScore * 0.15);
  if (answers.methodology === "LIVE_AND_DATA") score += 16;
  else if (answers.methodology === "STATS_ONLY") score += 6;
  else score -= 12;

  if (answers.riskStance === "HONEST_WARNINGS") score += 14;
  else score -= 10;

  if (answers.priority === "CLUB_FIT") score += 14;
  else score -= 8;

  const passed = score >= 65;
  const o = {
    ...offers[idx],
    interviewCompleted: true,
    interviewPassed: passed,
    status: passed ? ("PENDING" as const) : ("DECLINED" as const),
  };
  offers[idx] = o;

  const feedback = passed
    ? `Interview Passed (${Math.min(98, score)}/100)! ${o.clubName}'s recruitment panel praised your disciplined scouting methodology and tactical alignment. You may now accept or negotiate terms.`
    : `Interview Unsuccessful (${Math.max(20, score)}/100). ${o.clubName} wanted stronger emphasis on live observation, club tactical fit, and honest risk warnings.`;

  const withHist = recordScoutCareerHistory(
    { ...save, jobOffers: offers },
    {
      category: "INTERVIEW",
      title: `${passed ? "Passed" : "Failed"} Interview at ${o.clubName}`,
      detail: feedback,
      clubName: o.clubName,
    },
  );

  return {
    updatedSave: withHist,
    passed,
    feedback,
  };
}

export function negotiateScoutOfferTerms(
  save: ScoutCareerSave,
  offerId: string,
  desiredSalary: number,
  desiredYears: number,
  desiredTravel: number,
): { updatedSave: ScoutCareerSave; accepted: boolean; message: string } {
  const offers = [...(save.jobOffers || [])];
  const idx = offers.findIndex((o) => o.id === offerId);
  if (idx < 0) return { updatedSave: save, accepted: false, message: "Offer not found." };

  const o = { ...offers[idx] };
  const maxSalary = Math.round(o.monthlySalary * (1.16 + save.profile.reputation * 0.002));
  const maxTravel = Math.round(o.travelBudget * 1.25);

  if (desiredSalary <= maxSalary && desiredTravel <= maxTravel && desiredYears <= 4) {
    o.monthlySalary = desiredSalary;
    o.contractYears = desiredYears;
    o.travelBudget = desiredTravel;
    o.negotiated = true;
    offers[idx] = o;
    return {
      updatedSave: { ...save, jobOffers: offers },
      accepted: true,
      message: `${o.clubName} agreed to your revised terms: €${desiredSalary.toLocaleString()}/mo, ${desiredYears}y contract, €${desiredTravel.toLocaleString()}/mo travel budget.`,
    };
  }

  // Compromise counter
  const compromiseSalary = Math.min(maxSalary, Math.round((o.monthlySalary + desiredSalary) / 2));
  const compromiseTravel = Math.min(maxTravel, Math.round((o.travelBudget + desiredTravel) / 2));
  o.monthlySalary = compromiseSalary;
  o.travelBudget = compromiseTravel;
  o.contractYears = Math.min(3, Math.max(1, desiredYears));
  o.negotiated = true;
  offers[idx] = o;

  return {
    updatedSave: { ...save, jobOffers: offers },
    accepted: false,
    message: `${o.clubName} could not meet full demands but improved their offer to €${compromiseSalary.toLocaleString()}/mo and €${compromiseTravel.toLocaleString()}/mo travel.`,
  };
}

// ============================================================================
// 3. CLUB ONBOARDING, LEADERSHIP HIERARCHY & DATA-DRIVEN INITIAL OBJECTIVE
// ============================================================================

export function buildClubLeadershipStaff(club: ClubRecruitmentProfile): ClubStaffPersona[] {
  return buildScaledClubDepartmentStaff(club);
}

export function buildDataDrivenInitialAssignment(
  save: ScoutCareerSave,
  club: ClubRecruitmentProfile,
): RecruitmentAssignment {
  const clubPlayers = Object.values(save.players).filter((p) => p.club === club.clubName);
  const posCounts: Record<string, { count: number; avgAge: number; expiring: number; bestOvr: number }> = {};
  const corePositions = ["ST", "CB", "CM", "LW", "RB", "LB", "CDM", "GK"];

  for (const pos of corePositions) {
    const group = clubPlayers.filter((p) => p.position === pos);
    posCounts[pos] = {
      count: group.length,
      avgAge: group.length > 0 ? group.reduce((s, p) => s + p.age, 0) / group.length : 30,
      expiring: group.filter((p) => p.contractYearsLeft <= 1).length,
      bestOvr: group.length > 0 ? Math.max(...group.map((p) => p.trueOvr)) : 50,
    };
  }

  // Pick the most pressing genuine squad gap
  const sortedNeeds = corePositions.sort((a, b) => {
    const scoreA =
      (posCounts[a].count === 0 ? 40 : posCounts[a].count === 1 ? 20 : 0) +
      posCounts[a].expiring * 12 +
      (posCounts[a].avgAge >= 29 ? 10 : 0) -
      posCounts[a].bestOvr * 0.25;
    const scoreB =
      (posCounts[b].count === 0 ? 40 : posCounts[b].count === 1 ? 20 : 0) +
      posCounts[b].expiring * 12 +
      (posCounts[b].avgAge >= 29 ? 10 : 0) -
      posCounts[b].bestOvr * 0.25;
    return scoreB - scoreA;
  });

  const targetPos = sortedNeeds[0] || "CM";
  const needInfo = posCounts[targetPos];
  const div = club.divisionLevel ?? club.tier ?? 2;
  const maxFee = Number(Math.max(0.5, Math.min(club.transferBudget * 0.55, div === 1 ? 28 : div === 2 ? 6 : 1.2)).toFixed(1));

  const reason =
    needInfo.count <= 1
      ? `Squad audit revealed thin depth at ${targetPos} (${needInfo.count} senior option in ${club.formation}).`
      : needInfo.expiring > 0
        ? `Key ${targetPos} option is entering final contract year — proactive succession target required.`
        : `Aging ${targetPos} unit (avg ${Math.round(needInfo.avgAge)}y) needs younger legs for ${club.formation}.`;

  const roleLabel =
    targetPos === "ST"
      ? "Pressing Forward / Clinical Finisher"
      : targetPos === "CB"
        ? "Ball-Playing Defender"
        : targetPos === "CM" || targetPos === "CDM"
          ? "Box-to-Box / Tempo Controller"
          : targetPos === "LW" || targetPos === "RW"
            ? "Direct Inverted Winger"
            : targetPos === "LB" || targetPos === "RB"
              ? "Two-Way Overlapping Fullback"
              : targetPos === "GK"
                ? "Sweeper Keeper"
                : `${targetPos} Tactical Fit`;

  const technicalRequirements =
    targetPos === "ST"
      ? ["Finishing composure inside box", "First-touch hold-up link play"]
      : targetPos === "CB"
        ? ["Clean tackling & aerial duels", "Progressive passing out from back"]
        : targetPos === "CM" || targetPos === "CDM"
          ? ["Ball retention under pressure", "Line-breaking vertical passing"]
          : targetPos === "GK"
            ? ["Shot-stopping reflexes", "Calm distribution under press"]
            : ["1v1 ball carrying & crossing", "Clean first touch at speed"];

  const physicalRequirements =
    targetPos === "CB" || targetPos === "ST"
      ? ["Aerial dominance & upper-body strength", "Repeat sprint recovery"]
      : targetPos === "GK"
        ? ["Explosive lateral agility", "Commanding box reach"]
        : ["High aerobic stamina for 90-min pressing", "Acceleration over first 10 yards"];

  const mentalRequirements = [
    `Tactical discipline in ${club.formation}`,
    div >= 3 ? "Resilient mentality & work rate" : "Composure & decision-making under tempo",
  ];

  const contractPreferences =
    club.transferBudget < 3
      ? `Free transfer, loan, or ≤€${maxFee}M fee (≤€${Math.max(4, Math.round(club.wageBudget * 0.14))}k/wk)`
      : `Permanent or loan-to-buy ≤€${maxFee}M · expiring contracts & U25 resale upside preferred`;

  return {
    id: makeUniqueId("asgn_init"),
    clubName: club.clubName,
    issuedBy: div >= 3 ? club.managerName || "First-Team Manager" : club.headOfRecruitment || club.sportingDirector,
    title: `Initial Brief: ${targetPos} for ${club.formation} System`,
    targetPosition: targetPos,
    desiredProfile: `${roleLabel} — ${reason}`,
    minAge: 18,
    maxAge: club.transferBudget < 8 ? 25 : 26,
    budgetMax: maxFee,
    preferredRegions: [club.region],
    preferredCompetitions: [club.league],
    keyTraits: [roleLabel, div <= 2 ? "Ready for higher tempo" : "High upside value"],
    tacticalPreference: `${club.formation} (${club.tacticalBlueprint?.managerStyleKey || club.tacticalPhilosophy})`,
    preferredRole: roleLabel,
    tacticalProfile: `${club.formation} · ${club.tacticalPhilosophy}`,
    technicalRequirements,
    physicalRequirements,
    mentalRequirements,
    contractPreferences,
    priority: "HIGH",
    assignedDate: save.currentDate,
    deadlineDate: addDays(save.currentDate, 30),
    status: "ACTIVE",
    recommendations: [],
  };
}

export function buildClubOnboardingData(
  save: ScoutCareerSave,
  club: ClubRecruitmentProfile,
  initialAssignment?: RecruitmentAssignment,
): ClubOnboardingData {
  const div = club.divisionLevel ?? club.tier ?? 2;
  const clubPlayers = Object.values(save.players).filter((p) => p.club === club.clubName);
  const avgAge =
    clubPlayers.length > 0
      ? (clubPlayers.reduce((s, p) => s + p.age, 0) / clubPlayers.length).toFixed(1)
      : "25.4";
  const expiringCount = clubPlayers.filter((p) => p.contractYearsLeft <= 1).length;

  return {
    completed: false,
    clubName: club.clubName,
    league: club.league,
    divisionLevel: div,
    joinedDate: save.currentDate,
    roleTitle: save.employment.roleTitle,
    welcomeSummary: `Welcome to ${club.clubName}. You have joined the recruitment staff as ${SCOUT_RANK_META[save.employment.roleTitle].label} for the ${save.seasonLabel} campaign in ${club.league}.`,
    ambitionsSummary:
      club.reputation >= 80
        ? `Compete at the top of ${club.league} and strengthen squad depth for continental competition.`
        : div === 2
          ? `Push for promotion while maintaining a sustainable wage structure and player resale model.`
          : `Outperform budget expectations in ${club.league} by spotting undervalued domestic and lower-league talent early.`,
    financialSummary: `Transfer budget: €${club.transferBudget}M · Wage headroom: €${club.wageBudget}k/wk · Your monthly travel allowance: €${save.profile.travelBudget.toLocaleString()}.`,
    squadAnalysisSummary: `Current tracked squad: ${clubPlayers.length} players (avg age ${avgAge}y), with ${expiringCount} expiring contracts requiring succession planning.`,
    tacticalIdentitySummary: `Manager ${club.managerName || "First-Team Coach"} deploys a ${club.formation} shape emphasizing tactical discipline, transition efficiency, and role-specific profiles.`,
    recruitmentPhilosophySummary:
      div >= 3
        ? "Focus heavily on free transfers, expiring contracts, loans, and overlooked lower-division or youth performers."
        : "Combine live match scouting with analytical fit screening. Never recommend players without verifying temperament and affordability.",
    immediateResponsibilities: [
      `Review your first data-driven assignment: ${initialAssignment?.title || "Squad Gap Identification"}`,
      `Attend live matches in Match Center to narrow attribute uncertainty (fog-of-war)`,
      `Submit formal Player Dossier recommendations with honest strengths, risks & financial assessment`,
      `Build working trust with club leadership in Staff & Relationships`,
    ],
    performanceExpectations: [
      "Maintain strong dossier accuracy and realistic valuations",
      "Align recommendations with both Manager's tactical system and Board's financial guardrails",
      "Flag poor-fit or overpriced targets honestly ('Do Not Recommend' protects the club and boosts trust)",
    ],
    initialObjectiveTitle: initialAssignment?.title || `Identify priority ${club.formation} reinforcement`,
    initialAssignmentId: initialAssignment?.id,
  };
}

export function acceptScoutJobOfferAndOnboard(
  save: ScoutCareerSave,
  offerId: string,
): { updatedSave: ScoutCareerSave; success: boolean; message: string } {
  const offer = (save.jobOffers || []).find((o) => o.id === offerId);
  if (!offer) return { updatedSave: save, success: false, message: "Job offer not found." };
  if (offer.requiresInterview && !offer.interviewPassed) {
    return {
      updatedSave: save,
      success: false,
      message: "You must complete and pass the club's interview before accepting this offer.",
    };
  }

  const club = save.clubProfiles[offer.clubName];
  if (!club) return { updatedSave: save, success: false, message: "Club data unavailable." };

  const nextRank =
    getScoutRankIndex(offer.offeredRole) > getScoutRankIndex(save.profile.rank)
      ? offer.offeredRole
      : save.profile.rank;

  const updatedSaveBase: ScoutCareerSave = {
    ...save,
    profile: {
      ...save.profile,
      rank: nextRank,
      travelBudget: offer.travelBudget,
    },
    employment: {
      status: "EMPLOYED",
      clubName: club.clubName,
      league: club.league,
      clubTier: club.divisionLevel ?? club.tier,
      roleTitle: offer.offeredRole,
      monthlySalary: offer.monthlySalary,
      contractEndDate: { ...save.currentDate, year: save.currentDate.year + offer.contractYears },
      joinedDate: save.currentDate,
      boardTrust: 68,
      managerTrust: 68,
      assignmentsCompletedAtClub: 0,
      failedDeadlinesAtClub: 0,
      supervisorName: club.headOfRecruitment || club.sportingDirector,
      supervisorRole: (club.divisionLevel ?? club.tier) >= 3 ? "First-Team Manager" : "Sporting Director",
      assignedTerritory: club.country,
      clubExpectations: offer.responsibilities || [],
    },
    employmentHistory: [
      ...save.employmentHistory.map((e) => (e.outcome === "ACTIVE" ? { ...e, outcome: "RESIGNED" as const, endDate: save.currentDate } : e)),
      {
        clubName: club.clubName,
        league: club.league,
        role: offer.offeredRole,
        startDate: save.currentDate,
        endDate: null,
        outcome: "ACTIVE",
        notableDiscoveries: 0,
      },
    ],
    jobOffers: (save.jobOffers || []).map((o) =>
      o.id === offerId ? { ...o, status: "ACCEPTED" } : o.status === "PENDING" ? { ...o, status: "DECLINED" } : o,
    ),
    department: {
      ...save.department,
      unlocked: SCOUT_RANK_META[offer.offeredRole].unlocksDepartment,
      monthlyBudget: offer.departmentBudget || save.department.monthlyBudget,
    },
  };

  const staffPersonas = buildClubLeadershipStaff(club);
  const initialAssignment = buildDataDrivenInitialAssignment(updatedSaveBase, club);
  const onboarding = buildClubOnboardingData(updatedSaveBase, club, initialAssignment);

  const finalSave: ScoutCareerSave = {
    ...updatedSaveBase,
    daysEmployedAtCurrentClub: 0,
    targetClubName: null,
    targetClubOrigin: null,
    firstMonthMilestonesTriggered: [],
    assignments: [initialAssignment, ...updatedSaveBase.assignments.filter((a) => a.clubName !== club.clubName)],
    clubStaffPersonas: staffPersonas,
    clubOnboarding: { ...onboarding, askedQuestionsLog: [] },
    inbox: [
      {
        id: makeUniqueId("inbox_join"),
        date: save.currentDate,
        fromName: staffPersonas[0]?.name || club.sportingDirector,
        fromRole: staffPersonas[0]?.roleLabel || "Sporting Director",
        clubName: club.clubName,
        category: "MEETING",
        subject: `Welcome to ${club.clubName} — First Day Recruitment Briefing`,
        body: `${onboarding.welcomeSummary}\n\n${onboarding.squadAnalysisSummary}\n\nInitial Assignment Issued: ${initialAssignment.title}`,
        read: false,
        actioned: false,
        assignmentId: initialAssignment.id,
      },
      ...updatedSaveBase.inbox,
    ],
  };

  const withHist = recordScoutCareerHistory(finalSave, {
    category: "CLUB_JOINED",
    title: `Appointed ${SCOUT_RANK_META[offer.offeredRole].label} at ${club.clubName}`,
    detail: `Signed ${offer.contractYears}-year deal (€${offer.monthlySalary.toLocaleString()}/mo · €${offer.travelBudget.toLocaleString()}/mo travel). First assignment: ${initialAssignment.title}.`,
    clubName: club.clubName,
  });

  publishSharedWorldEvent({
    dateLabel: formatScoutDate(save.currentDate),
    sourceMode: "SCOUT",
    type: "SCOUT_APPOINTMENT",
    headline: `${save.profile.name} appointed ${SCOUT_RANK_META[offer.offeredRole].label} at ${club.clubName}`,
    detail: `${club.clubName} (${club.league}) strengthens its recruitment staff ahead of the upcoming window.`,
    clubName: club.clubName,
    league: club.league,
  });

  return {
    updatedSave: withHist,
    success: true,
    message: `Joined ${club.clubName} as ${SCOUT_RANK_META[offer.offeredRole].label}!`,
  };
}

export function hydrateScoutReworkState(save: ScoutCareerSave): ScoutCareerSave {
  const next = { ...save };

  if (!next.formalRecommendations) next.formalRecommendations = [];
  if (!next.staffConversationLog) next.staffConversationLog = [];
  if (!next.performanceReviews) next.performanceReviews = [];
  if (!next.clubJobApplications) next.clubJobApplications = [];
  if (!next.careerHistoryLog) {
    next.careerHistoryLog = [
      {
        id: makeUniqueId("shist_init"),
        date: next.currentDate,
        category: "CAREER_STARTED",
        title: `Launched Scouting Career (${next.profile.startingExperience.replace(/_/g, " ")})`,
        detail: next.targetClubName
          ? `Targeting a scouting appointment at ${next.targetClubName}.`
          : next.employment.status === "EMPLOYED" && next.employment.clubName
            ? `Active scouting role at ${next.employment.clubName}.`
            : "Entered football recruitment job market seeking first club appointment.",
        clubName: next.employment.clubName || next.targetClubName || undefined,
      },
    ];
  }
  if (next.daysEmployedAtCurrentClub === undefined) next.daysEmployedAtCurrentClub = 0;
  if (!next.firstMonthMilestonesTriggered) next.firstMonthMilestonesTriggered = [];

  if (next.employment.status === "EMPLOYED" && next.employment.clubName) {
    const club = next.clubProfiles[next.employment.clubName];
    if (club) {
      if (!next.clubStaffPersonas || next.clubStaffPersonas.length === 0 || next.clubStaffPersonas[0]?.clubName !== club.clubName) {
        next.clubStaffPersonas = buildClubLeadershipStaff(club);
      }
      if (!next.clubOnboarding) {
        const existingAsgn = next.assignments.find((a) => a.clubName === club.clubName && a.status === "ACTIVE");
        const initAsgn = existingAsgn || buildDataDrivenInitialAssignment(next, club);
        if (!existingAsgn) {
          next.assignments = [initAsgn, ...next.assignments];
        }
        next.clubOnboarding = {
          ...buildClubOnboardingData(next, club, initAsgn),
          completed: Boolean(next.onboardingDismissed),
          askedQuestionsLog: [],
        };
      }
    }
  } else {
    // Unemployed or freelance: ensure realistic job offers exist
    if ((next.jobOffers || []).filter((o) => o.status === "PENDING").length === 0) {
      next.jobOffers = [...generateUnemployedJobMarketOffers(next), ...(next.jobOffers || [])];
    }
  }

  return hydrateScoutPhase4State(hydrateScoutPhase3State(next));
}

// ============================================================================
// 4. FORMAL RECOMMENDATIONS & 9-STAGE LIFECYCLE TRACKER
// ============================================================================

export function submitFormalScoutRecommendation(
  save: ScoutCareerSave,
  payload: {
    playerId: string;
    assignmentId?: string;
    verdict: FormalRecommendationVerdict;
    tacticalRationale: string;
    financialRationale: string;
    mainStrengths: string[];
    mainRisks: string[];
    confidenceLevel: number;
    additionalObservationsNeeded: boolean;
  },
): { updatedSave: ScoutCareerSave; recommendation: FormalScoutRecommendation | null; message: string } {
  const player = save.players[payload.playerId];
  if (!player) return { updatedSave: save, recommendation: null, message: "Player not found." };

  const targetClubName = save.employment.clubName || "Prospective Club";
  const club = save.clubProfiles[targetClubName];
  const knowledge = save.knowledge[player.id];
  const assignment = payload.assignmentId ? save.assignments.find((a) => a.id === payload.assignmentId) : undefined;

  const estMin = Number(Math.max(0.1, player.marketValue * 0.85).toFixed(1));
  const estMax = Number(Math.max(0.2, player.marketValue * 1.2).toFixed(1));
  const budget = club?.transferBudget ?? 10;
  const affordabilityLabel: FormalScoutRecommendation["affordabilityLabel"] =
    player.contractYearsLeft <= 1 || estMin <= budget * 0.55
      ? "AFFORDABLE"
      : estMin <= budget
        ? "STRETCH"
        : "OVER_BUDGET";
  const resalePotential: FormalScoutRecommendation["resalePotential"] =
    player.age <= 22 ? "HIGH" : player.age <= 26 ? "MODERATE" : "LOW";

  const deepMatrix = club ? evaluateDeepTacticalCompatibility(player, knowledge, club) : null;
  const fit = club ? evaluatePlayerTacticalFitForClub(player, knowledge, club) : null;
  const fitScore = deepMatrix?.overallScore ?? fit?.overallScore ?? 70;

  const managerOpinion =
    fitScore >= 76
      ? `Manager likes ${player.name}'s tactical profile for ${club?.formation || "our system"}.`
      : fitScore >= 60
        ? `Manager sees usable traits but wants clarity on weekly consistency.`
        : `Manager has tactical reservations about fitting ${player.name} into ${club?.formation || "the XI"}.`;

  const sportingDirectorOpinion =
    affordabilityLabel === "AFFORDABLE"
      ? `Sporting Director considers the €${estMin}M–€${estMax}M valuation realistic.`
      : affordabilityLabel === "STRETCH"
        ? `Sporting Director notes the deal will stretch our transfer budget.`
        : `Sporting Director warns the fee exceeds club financial parameters.`;

  const boardOpinion =
    resalePotential === "HIGH" && affordabilityLabel !== "OVER_BUDGET"
      ? `Board approves the age-and-resale profile (${player.age}y).`
      : affordabilityLabel === "OVER_BUDGET"
        ? `Board reluctant to sanction outlay above €${budget}M budget.`
        : `Board neutral — deferring to recruitment department's verdict.`;

  const rec: FormalScoutRecommendation = {
    id: `frec_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    dateSubmitted: save.currentDate,
    lastUpdated: save.currentDate,
    playerId: player.id,
    playerName: player.name,
    playerClub: player.club,
    playerLeague: player.league,
    playerPosition: player.position,
    playerAge: player.age,
    targetClubName,
    assignmentId: assignment?.id,
    assignmentTitle: assignment?.title,
    verdict: payload.verdict,
    status: "SUBMITTED",
    tacticalRationale:
      (payload.tacticalRationale || "").trim() ||
      `Evaluated ${player.name} (${player.position}, ${player.age}y) for tactical compatibility in ${club?.formation || "club shape"}.`,
    financialRationale:
      (payload.financialRationale || "").trim() ||
      `Estimated €${estMin}M–€${estMax}M (${affordabilityLabel.toLowerCase()}, ${resalePotential.toLowerCase()} resale upside).`,
    estimatedFeeRange: `€${estMin}M – €${estMax}M`,
    affordabilityLabel,
    resalePotential,
    mainStrengths: (payload.mainStrengths || []).length > 0 ? payload.mainStrengths : ["Verified tactical profile"],
    mainRisks: (payload.mainRisks || []).length > 0 ? payload.mainRisks : ["Standard league adaptation risk"],
    confidenceLevel: clamp(payload.confidenceLevel ?? 72, 20, 99),
    additionalObservationsNeeded: Boolean(payload.additionalObservationsNeeded),
    managerOpinion,
    sportingDirectorOpinion,
    boardOpinion,
    tacticalMatrix: deepMatrix || undefined,
    statusHistory: [
      {
        date: save.currentDate,
        status: "SUBMITTED",
        note: `Formal dossier submitted with verdict: ${payload.verdict.replace(/_/g, " ")}.`,
      },
    ],
  };
  rec.decisionTimeAudit = computeDecisionTimeFairnessAudit(rec, player, knowledge, club);

  // Immediate honest audit if scout explicitly warned club off a poor-fit or overpriced player!
  let bonusTrust = 0;
  let bonusRep = 0;
  const expectedDivOvr = club ? (club.tier === 1 ? 73 : club.tier === 2 ? 66 : 60) : 65;
  if (
    (payload.verdict === "DO_NOT_RECOMMEND" || payload.verdict === "NOT_CURRENTLY_SUITABLE") &&
    (affordabilityLabel === "OVER_BUDGET" || fitScore < 62 || player.trueOvr < expectedDivOvr - 2)
  ) {
    rec.accuracyAuditScore = 92;
    rec.accuracyAuditFeedback =
      "Strong judgment! Warning the club away from an unsuitable or overpriced target saved recruitment budget and boosted leadership trust.";
    bonusTrust = 5;
    bonusRep = 2;
  }

  const nextStaff = (save.clubStaffPersonas || []).map((st) =>
    bonusTrust > 0
      ? {
          ...st,
          trust: clamp(st.trust + bonusTrust, 0, 100),
          memoryLog: appendCharacterMemory(st.memoryLog, {
            date: formatScoutDate(save.currentDate),
            summary: `Appreciated honest risk warning on ${player.name}.`,
            sentiment: "POSITIVE",
            category: "SCOUTING",
            impactScore: bonusTrust,
          }),
        }
      : st,
  );

  // Determine realistic initial club response across all 7 Phase 2 outcomes (never auto-transfers!)
  const isStrategyMismatch =
    club?.recruitmentPhilosophy === "YOUTH_DEVELOPMENT" && player.age >= 29 && payload.verdict !== "DO_NOT_RECOMMEND";
  let clubResponseType: FormalScoutRecommendation["clubResponseType"] = "ACCEPTED_SHORTLIST";
  let clubResponseMessage = `${targetClubName} recruitment desk received your report on ${player.name} and queued it for formal shortlist review.`;

  if (payload.verdict === "DO_NOT_RECOMMEND" || payload.verdict === "NOT_CURRENTLY_SUITABLE") {
    clubResponseType = "SPORTING_DIRECTOR_REJECTS";
    clubResponseMessage = `Sporting Director logged your caution verdict (${payload.verdict.replace(/_/g, " ")}) and kept ${player.name} off the active target list.`;
  } else if (affordabilityLabel === "OVER_BUDGET") {
    clubResponseType = "CLUB_CANNOT_AFFORD";
    clubResponseMessage = `Finance desk flagged ${player.name} (${rec.estimatedFeeRange}) as exceeding ${targetClubName}'s €${budget}M budget ceiling.`;
  } else if (isStrategyMismatch) {
    clubResponseType = "STRATEGY_MISMATCH";
    clubResponseMessage = `Board flagged strategy mismatch: ${player.name} (${player.age}y) runs counter to ${targetClubName}'s youth-development recruitment mandate.`;
  } else if (payload.additionalObservationsNeeded || (knowledge?.knowledgeStage ?? 1) < 2) {
    clubResponseType = "MORE_SCOUTING_REQUIRED";
    clubResponseMessage = `Head of Recruitment requested at least one more live observation of ${player.name} to confirm consistency before shortlisting.`;
  } else if (payload.confidenceLevel < 65 || (payload.tacticalRationale || "").trim().length < 15) {
    clubResponseType = "REQUEST_ADDITIONAL_INFO";
    clubResponseMessage = `Recruitment panel asked for additional tactical & contract detail before advancing ${player.name} to shortlist.`;
  } else if (fitScore >= 60 && fitScore < 75) {
    clubResponseType = "MANAGER_WANTS_TO_DISCUSS";
    clubResponseMessage = `Manager ${club?.managerName || "First-Team Coach"} wants to discuss how ${player.name} fits ${club?.formation || "the XI"} before approving shortlist entry.`;
  } else if (fitScore < 60) {
    clubResponseType = "SPORTING_DIRECTOR_REJECTS";
    clubResponseMessage = `Sporting Director felt ${player.name}'s tactical profile (${fitScore}% fit) falls short of the brief — defend your assessment or recommend an alternative.`;
  } else {
    clubResponseType = "ACCEPTED_SHORTLIST";
    clubResponseMessage = `${targetClubName} panel responded positively to ${player.name} (${fitScore}% tactical fit, ${affordabilityLabel.toLowerCase()}) — moving into formal review.`;
  }

  rec.clubResponseType = clubResponseType;
  rec.clubResponseMessage = clubResponseMessage;
  if (clubResponseType === "MORE_SCOUTING_REQUIRED" || clubResponseType === "REQUEST_ADDITIONAL_INFO") {
    rec.status = "FURTHER_SCOUTING_REQUESTED";
    rec.statusHistory.unshift({
      date: save.currentDate,
      status: "FURTHER_SCOUTING_REQUESTED",
      note: clubResponseMessage,
    });
  } else if (clubResponseType === "MANAGER_WANTS_TO_DISCUSS") {
    rec.status = "UNDER_REVIEW";
    rec.statusHistory.unshift({
      date: save.currentDate,
      status: "UNDER_REVIEW",
      note: clubResponseMessage,
    });
  }

  // Also link recommendation into matching RecruitmentAssignment if provided
  const updatedAssignments = save.assignments.map((a) => {
    if (!assignment || a.id !== assignment.id) return a;
    const already = a.recommendations.some((ar) => ar.playerId === player.id);
    if (already) return a;
    const mappedVerdict =
      clubResponseType === "ACCEPTED_SHORTLIST"
        ? ("SHORTLISTED" as const)
        : clubResponseType === "CLUB_CANNOT_AFFORD"
          ? ("REJECTED_PRICE" as const)
          : clubResponseType === "STRATEGY_MISMATCH" || clubResponseType === "SPORTING_DIRECTOR_REJECTS"
            ? ("REJECTED_FIT" as const)
            : ("UNDER_REVIEW" as const);
    return {
      ...a,
      recommendations: [
        ...a.recommendations,
        {
          playerId: player.id,
          playerName: player.name,
          submittedDate: save.currentDate,
          scoutConfidence: rec.confidenceLevel,
          fitScore,
          clubVerdict: mappedVerdict,
          clubFeedback: clubResponseMessage,
          scoutNote: rec.tacticalRationale,
        },
      ],
    };
  });

  const updatedSave: ScoutCareerSave = {
    ...save,
    assignments: updatedAssignments,
    formalRecommendations: [rec, ...(save.formalRecommendations || [])],
    clubStaffPersonas: nextStaff,
    profile: {
      ...save.profile,
      reputation: clamp(save.profile.reputation + bonusRep, 1, 100),
      careerXp: save.profile.careerXp + 18,
    },
    stats: {
      ...save.stats,
      recommendationsSubmitted: save.stats.recommendationsSubmitted + 1,
      reportsAuthored: save.stats.reportsAuthored + 1,
    },
  };

  const withHist = recordScoutCareerHistory(updatedSave, {
    category: "RECOMMENDATION",
    title: `Recommended ${player.name} (${payload.verdict.replace(/_/g, " ")})`,
    detail: clubResponseMessage,
    clubName: targetClubName,
  });

  return {
    updatedSave: withHist,
    recommendation: rec,
    message: rec.accuracyAuditFeedback || clubResponseMessage,
  };
}

export function advanceFormalRecommendationsOnTick(save: ScoutCareerSave): ScoutCareerSave {
  const recs = save.formalRecommendations || [];
  if (recs.length === 0) return save;

  let repDelta = 0;
  let accurateDelta = 0;
  let auditedDelta = 0;
  let signedDelta = 0;

  const updatedRecs = recs.map((r) => {
    if (r.status === "SIGNED" || r.status === "REJECTED" || r.status === "NO_LONGER_AVAILABLE") return r;
    const daysSince = Math.max(
      0,
      (save.currentDate.year - r.lastUpdated.year) * 365 +
        (save.currentDate.month - r.lastUpdated.month) * 30 +
        (save.currentDate.day - r.lastUpdated.day),
    );
    if (daysSince < 3) return r;

    const player: ScoutWorldPlayer | undefined = save.players[r.playerId];
    const club = save.clubProfiles[r.targetClubName];
    const knowledge = save.knowledge[r.playerId];
    const next = { ...r, statusHistory: [...r.statusHistory], lastUpdated: save.currentDate };

    const setStatus = (st: FormalRecommendationStatus, note: string) => {
      next.status = st;
      next.statusHistory.unshift({ date: save.currentDate, status: st, note });
    };

    if (r.status === "SUBMITTED") {
      setStatus("UNDER_REVIEW", `${r.targetClubName} recruitment committee opened formal review.`);
    } else if (r.status === "UNDER_REVIEW") {
      if (r.verdict === "DO_NOT_RECOMMEND" || r.verdict === "NOT_CURRENTLY_SUITABLE") {
        setStatus("REJECTED", "Club accepted your risk warning and closed the file on this target.");
        if (!next.accuracyAuditScore) {
          next.accuracyAuditScore = 84;
          next.accuracyAuditFeedback = "Disciplined caution acknowledged by recruitment staff.";
          accurateDelta++;
          auditedDelta++;
        }
      } else if (r.additionalObservationsNeeded || (knowledge?.knowledgeStage ?? 1) < 2) {
        setStatus(
          "FURTHER_SCOUTING_REQUESTED",
          "Head of Recruitment requested at least one additional live observation before shortlisting.",
        );
      } else if (r.affordabilityLabel === "OVER_BUDGET") {
        setStatus("REJECTED", "Board declined to pursue due to transfer fee exceeding budget parameters.");
        next.accuracyAuditScore = 52;
        next.accuracyAuditFeedback = "Target valuation exceeded club financial capacity.";
        auditedDelta++;
      } else {
        setStatus("APPROVED_FOR_RECRUITMENT", "Recruitment panel approved target for transfer shortlist progression.");
      }
    } else if (r.status === "FURTHER_SCOUTING_REQUESTED") {
      if ((knowledge?.knowledgeStage ?? 1) >= 2) {
        setStatus("APPROVED_FOR_RECRUITMENT", "Updated dossier satisfied panel's request for deeper verification.");
      }
    } else if (r.status === "APPROVED_FOR_RECRUITMENT") {
      setStatus("ADDED_TO_SHORTLIST", `${r.playerName} added to ${r.targetClubName}'s active transfer shortlist.`);
    } else if (r.status === "ADDED_TO_SHORTLIST") {
      if (save.windowPhase === "SUMMER_OPEN" || save.windowPhase === "JANUARY_OPEN" || daysSince >= 10) {
        setStatus("NEGOTIATIONS_STARTED", `${r.targetClubName} initiated transfer negotiations with ${r.playerClub}.`);
      }
    } else if (r.status === "NEGOTIATIONS_STARTED") {
      const h = hashStr(r.id + String(save.currentDate.month));
      const signingProb =
        r.affordabilityLabel === "AFFORDABLE" ? 68 : r.affordabilityLabel === "STRETCH" ? 45 : 20;
      if (h % 100 < signingProb) {
        setStatus("SIGNED", `CONFIRMED: ${r.targetClubName} completed the signing of ${r.playerName}!`);
        signedDelta++;
        const clubAvg = club ? (club.tier === 1 ? 75 : club.tier === 2 ? 68 : 61) : 68;
        const trueGood = (player?.trueOvr ?? 70) >= clubAvg - 2 || (player?.truePotential ?? 75) >= clubAvg + 6;
        next.accuracyAuditScore = trueGood ? 94 : 58;
        next.accuracyAuditFeedback = trueGood
          ? `Outstanding recruitment hit! ${r.playerName} fits ${r.targetClubName}'s competitive standard and budget.`
          : `${r.playerName} signed, though internal analysts flagged slight gap vs projected first-team standard.`;
        auditedDelta++;
        if (trueGood) {
          accurateDelta++;
          repDelta += 4;
        }
        const estFee = Number(Math.max(0.1, player?.marketValue ?? 2).toFixed(1));
        if (save.playerPoolMode !== "GENERATED_WORLD") {
          executeSharedTransfer(save.sharedUniverseId || DEFAULT_SHARED_UNIVERSE_ID, {
            playerIdOrName: r.playerId || r.playerName,
            toClubIdOrName: r.targetClubName,
            feeM: player?.contractYearsLeft === 0 ? 0 : estFee,
            weeklyWageK: player?.weeklyWage || 12,
            contractYears: 4,
            dealType: player?.contractYearsLeft === 0 ? "FREE" : "PERMANENT",
            reason: `Signed following formal scouting evaluation (${r.verdict.replace(/_/g, " ")})`,
            initiatedBy: "SCOUT_CAREER",
            date: save.currentDate,
          });
        }
        publishSharedWorldEvent({
          dateLabel: formatScoutDate(save.currentDate),
          sourceMode: "SCOUT",
          type: "TRANSFER_COMPLETED",
          headline: `${r.targetClubName} signs ${r.playerName} from ${r.playerClub}`,
          detail: `Recruitment move finalized following live scouting evaluation (${r.estimatedFeeRange}).`,
          clubName: r.targetClubName,
          fromClubName: r.playerClub,
          playerName: r.playerName,
          position: r.playerPosition,
          league: club?.league || r.playerLeague,
        });
      } else {
        setStatus("NO_LONGER_AVAILABLE", `Deal stalled — ${r.playerName} renewed or joined a rival club.`);
      }
    }

    return next;
  });

  if (repDelta === 0 && auditedDelta === 0 && signedDelta === 0 && updatedRecs === recs) {
    return save;
  }

  const nextSaveState: ScoutCareerSave = {
    ...save,
    formalRecommendations: updatedRecs,
    profile: {
      ...save.profile,
      reputation: clamp(save.profile.reputation + repDelta, 1, 100),
      accuracyScore:
        auditedDelta > 0
          ? clamp(
              Math.round((save.profile.accuracyScore * 4 + (accurateDelta / auditedDelta) * 100) / 5),
              20,
              99,
            )
          : save.profile.accuracyScore,
    },
    stats: {
      ...save.stats,
      recommendedSigningsCompleted: save.stats.recommendedSigningsCompleted + signedDelta,
      successfulSignings: save.stats.successfulSignings + accurateDelta,
      accurateAssessments: save.stats.accurateAssessments + accurateDelta,
      totalAuditedAssessments: save.stats.totalAuditedAssessments + auditedDelta,
    },
  };

  if (signedDelta > 0 && save.playerPoolMode !== "GENERATED_WORLD") {
    return syncScoutSaveFromSharedWorld(nextSaveState).save;
  }

  return nextSaveState;
}

// ============================================================================
// 5. CONTEXTUAL STAFF CONVERSATIONS (MANAGER, SD, HoR, CHAIRMAN)
// ============================================================================

export interface StaffDialogueOption {
  topic: StaffConversationTopic;
  label: string;
  scoutLine: string;
  description: string;
}

export function getStaffConversationOptions(
  save: ScoutCareerSave,
  staff: ClubStaffPersona,
): StaffDialogueOption[] {
  const latestRec = (save.formalRecommendations || [])[0];
  const base: StaffDialogueOption[] = [
    {
      topic: "DISCUSS_PRIORITIES",
      label: "Discuss Recruitment Priorities",
      scoutLine: `How should we balance immediate ${save.clubProfiles[staff.clubName]?.formation || "first-team"} upgrades against long-term U23 value this window?`,
      description: "Clarify this leader's agenda and build working alignment.",
    },
    {
      topic: "EXPLAIN_PROFILE_NEED",
      label: "Explain Specific Tactical Profile Need",
      scoutLine: "Based on recent matches, we should target a more tactically disciplined profile with strong work rate and off-ball positioning.",
      description: "Share squad observation to strengthen tactical trust.",
    },
    {
      topic: "PERFORMANCE_FEEDBACK",
      label: "Request Performance Feedback",
      scoutLine: "I'd appreciate honest feedback on my dossiers, accuracy, and where I can add more value to the department.",
      description: "Check standing and progress toward promotion or contract renewal.",
    },
  ];

  if (latestRec) {
    base.unshift({
      topic: "PRESENT_RECOMMENDATION",
      label: `Present Recommendation: ${latestRec.playerName}`,
      scoutLine: `I want to walk you through my formal dossier on ${latestRec.playerName} (${latestRec.playerPosition}, ${latestRec.estimatedFeeRange}) and why this verdict protects the club.`,
      description: `Directly advocate for or clarify your ${latestRec.verdict.replace(/_/g, " ")} report.`,
    });
    if (latestRec.status === "UNDER_REVIEW" || latestRec.status === "FURTHER_SCOUTING_REQUESTED") {
      base.push({
        topic: "DEFEND_ASSESSMENT",
        label: `Defend Assessment of ${latestRec.playerName}`,
        scoutLine: `I stand behind my live match notes on ${latestRec.playerName} — the underlying tactical fit justifies moving forward now.`,
        description: "Push a hesitant panel to advance the player to Approved / Shortlist.",
      });
    }
  }

  if (staff.role === "CHAIRMAN" || staff.role === "SPORTING_DIRECTOR" || staff.role === "GENERAL_MANAGER") {
    base.push({
      topic: "REQUEST_BUDGET",
      label: "Request Scouting Travel Budget Increase",
      scoutLine: "Expanding live match coverage in lower and neighboring leagues requires an increase in monthly travel funding.",
      description: "Can increase monthly travel budget if leadership trust is solid (≥68).",
    });
    base.push({
      topic: "CONTRACT_RENEWAL",
      label: "Discuss Contract Renewal & Salary",
      scoutLine: "Given my work for the recruitment department, I'd like to discuss extending my contract and reviewing terms.",
      description: "Negotiate a contract extension and raise when trusted (≥74).",
    });
  }

  if (staff.role === "SPORTING_DIRECTOR" || staff.role === "HEAD_OF_RECRUITMENT" || staff.role === "CHIEF_SCOUT") {
    base.push({
      topic: "REQUEST_NEW_REGION",
      label: "Request Expansion into New Scouting Region",
      scoutLine: "We are missing undervalued gems abroad — I'd like clearance to open scouting coverage in a new region.",
      description: "Unlocks an additional scouting region for your club department.",
    });
    base.push({
      topic: "NEGOTIATE_RESPONSIBILITIES",
      label: "Negotiate Expanded Role & Responsibilities",
      scoutLine: "I'm ready to take greater ownership over transfer shortlisting and lead scouting briefs.",
      description: "Earn trust & accelerate promotion track toward Chief Scout / Head of Recruitment.",
    });
  }

  return base;
}

export function executeStaffConversation(
  save: ScoutCareerSave,
  staffId: string,
  topic: StaffConversationTopic,
  scoutLine: string,
): { updatedSave: ScoutCareerSave; entry: StaffConversationEntry | null; message: string } {
  const staffList = [...(save.clubStaffPersonas || [])];
  const idx = staffList.findIndex((s) => s.id === staffId);
  if (idx < 0) return { updatedSave: save, entry: null, message: "Staff member not found." };

  const staff = { ...staffList[idx], memoryLog: [...staffList[idx].memoryLog] };
  let trustDelta = 0;
  let relDelta = 0;
  let staffReply = "";
  let effectSummary = "";

  let nextSave: ScoutCareerSave = { ...save };
  const latestRec = (save.formalRecommendations || [])[0];

  if (topic === "PRESENT_RECOMMENDATION" && latestRec) {
    const alignsWithChairman = latestRec.affordabilityLabel === "AFFORDABLE" && latestRec.playerAge <= 24;
    const alignsWithManager = latestRec.verdict === "STRONGLY_RECOMMEND" || latestRec.verdict === "RECOMMEND";
    if (staff.role === "CHAIRMAN" && !alignsWithChairman) {
      trustDelta = -2;
      relDelta = 1;
      staffReply = `I hear your case on ${latestRec.playerName}, but as Chairman I have to protect our wage and transfer ceiling. Show me strong resale value or cheaper alternatives too.`;
      effectSummary = "Chairman noted financial caution (-2 Trust, +1 Relationship).";
    } else if (staff.role === "MANAGER" && alignsWithManager) {
      trustDelta = 4;
      relDelta = 4;
      staffReply = `That's the exact detail I need. If ${latestRec.playerName} handles our pressing tempo, I'll back moving them forward in recruitment meetings.`;
      effectSummary = "Manager backed recommendation (+4 Trust, +4 Relationship).";
    } else {
      trustDelta = 3;
      relDelta = 3;
      staffReply = `Clear, structured presentation on ${latestRec.playerName}. I've noted your strengths and risks in the club recruitment file.`;
      effectSummary = "Leadership appreciated thorough dossier (+3 Trust, +3 Relationship).";
    }
  } else if (topic === "DEFEND_ASSESSMENT" && latestRec) {
    if (staff.trust >= 62 || save.profile.accuracyScore >= 68) {
      trustDelta = 3;
      relDelta = 2;
      staffReply = `Your track record carries weight here. I'll push ${latestRec.playerName} straight to Approved for Recruitment so we don't lose ground to rivals.`;
      effectSummary = `${latestRec.playerName} fast-tracked to Approved for Recruitment (+3 Trust).`;
      nextSave.formalRecommendations = (save.formalRecommendations || []).map((r, i) =>
        i === 0
          ? {
              ...r,
              status: "APPROVED_FOR_RECRUITMENT",
              lastUpdated: save.currentDate,
              statusHistory: [
                {
                  date: save.currentDate,
                  status: "APPROVED_FOR_RECRUITMENT",
                  note: `${staff.name} (${staff.roleLabel}) approved progression after your direct defense.`,
                },
                ...r.statusHistory,
              ],
            }
          : r,
      );
    } else {
      trustDelta = -3;
      relDelta = -2;
      staffReply = `I appreciate conviction, but we need deeper live match evidence before bypassing protocol. Re-watch the player and update the dossier.`;
      effectSummary = "Panel held firm — gather stronger match evidence (-3 Trust).";
    }
  } else if (topic === "REQUEST_BUDGET") {
    if (staff.trust >= 66) {
      const bump = Math.max(400, Math.round(save.profile.travelBudget * 0.25));
      nextSave.profile = { ...save.profile, travelBudget: save.profile.travelBudget + bump };
      trustDelta = 1;
      relDelta = 2;
      staffReply = `Your scouting output justifies the investment. We've approved an extra €${bump.toLocaleString()}/month for live travel coverage.`;
      effectSummary = `Monthly travel budget increased by +€${bump.toLocaleString()}!`;
    } else {
      trustDelta = -2;
      relDelta = -1;
      staffReply = `We can't justify increasing scouting travel spend yet. Deliver accurate dossiers within current resources first.`;
      effectSummary = "Budget request deferred — build trust ≥66 first.";
    }
  } else if (topic === "REQUEST_NEW_REGION") {
    const allRegions: ScoutRegionFocus[] = [
      "EUROPE",
      "SOUTH_AMERICA",
      "AFRICA",
      "NORTH_AMERICA",
      "ASIA",
      "EASTERN_EUROPE",
    ];
    const currentRegions = save.department.unlockedRegions || save.profile.preferredRegions;
    const candidate = allRegions.find((r) => !currentRegions.includes(r));
    if (staff.trust >= 64 && candidate) {
      nextSave.department = {
        ...save.department,
        unlockedRegions: [...currentRegions, candidate],
      };
      trustDelta = 2;
      relDelta = 3;
      staffReply = `Approved — we are authorizing ${candidate.replace(/_/g, " ")} coverage for our recruitment pipeline.`;
      effectSummary = `Unlocked new scouting region: ${candidate.replace(/_/g, " ")}!`;
    } else {
      trustDelta = 0;
      relDelta = 1;
      staffReply = candidate
        ? `Let's consolidate our domestic & primary region accuracy before opening ${candidate.replace(/_/g, " ")} operations.`
        : "Our club already holds scouting clearance across all major global regions.";
      effectSummary = candidate ? "Region expansion requires Trust ≥64." : "All regions already unlocked.";
    }
  } else if (topic === "CONTRACT_RENEWAL") {
    if (staff.trust >= 72) {
      const raise = Math.round(save.employment.monthlySalary * 0.15);
      nextSave.employment = {
        ...save.employment,
        monthlySalary: save.employment.monthlySalary + raise,
        contractEndDate: { ...save.currentDate, year: save.currentDate.year + 2 },
      };
      trustDelta = 2;
      relDelta = 4;
      staffReply = `You've earned it. We are extending your deal by 2 years with a €${raise.toLocaleString()}/month salary increase.`;
      effectSummary = `Contract extended 2 years (+€${raise.toLocaleString()}/mo salary)!`;
    } else {
      trustDelta = -1;
      relDelta = 0;
      staffReply = `It's premature for new contract terms right now. Keep delivering high-value reports and we'll revisit at review time.`;
      effectSummary = "Renewal deferred — build leadership trust ≥72.";
    }
  } else if (topic === "NEGOTIATE_RESPONSIBILITIES") {
    trustDelta = 3;
    relDelta = 2;
    nextSave.profile = { ...save.profile, careerXp: save.profile.careerXp + 25 };
    staffReply = `Glad to see initiative. Take the lead on our priority assignment evaluations — strong performance puts you directly in line for promotion.`;
    effectSummary = "Expanded scouting mandate (+3 Trust, +25 Career XP).";
  } else if (topic === "PERFORMANCE_FEEDBACK") {
    trustDelta = 2;
    relDelta = 2;
    staffReply = `Your current accuracy sits at ${save.profile.accuracyScore}% with ${save.stats.matchesAttended} matches attended and ${(save.formalRecommendations || []).length} formal dossiers submitted. ${
      save.profile.accuracyScore >= 72
        ? "Leadership is very pleased — stay disciplined."
        : "Focus on live match verification and honest risk flags."
    }`;
    effectSummary = "Received leadership appraisal (+2 Trust, +2 Relationship).";
  } else {
    // DISCUSS_PRIORITIES or EXPLAIN_PROFILE_NEED
    trustDelta = 3;
    relDelta = 3;
    staffReply =
      staff.role === "CHAIRMAN"
        ? `My priority is clear: sustainable deals under budget with strong U24 resale potential. Keep bringing undervalued finds.`
        : staff.role === "MANAGER"
          ? `I need tactically smart players who can step straight into our ${save.clubProfiles[staff.clubName]?.formation || "XI"} without months of adaptation.`
          : `We balance both — find players who fit the manager's system while respecting the board's financial ceiling.`;
    effectSummary = `Aligned priorities with ${staff.roleLabel} (+3 Trust, +3 Relationship).`;
  }

  staff.trust = clamp(staff.trust + trustDelta, 0, 100);
  staff.relationship = clamp(staff.relationship + relDelta, 0, 100);
  staff.opinionOfScout =
    staff.trust >= 80
      ? "Deeply trusts your scouting eye and judgment."
      : staff.trust >= 65
        ? "Views you as a reliable, credible recruitment professional."
        : staff.trust >= 50
          ? "Cautiously open — looking for stronger evidence in upcoming windows."
          : "Skeptical — needs immediate improvement in dossier accuracy.";
  staff.memoryLog = appendCharacterMemory(staff.memoryLog, {
    date: formatScoutDate(save.currentDate),
    summary: `${topic.replace(/_/g, " ")}: ${effectSummary}`,
    sentiment: trustDelta > 0 ? "POSITIVE" : trustDelta < 0 ? "NEGATIVE" : "NEUTRAL",
    category: "MEETING",
    impactScore: trustDelta,
  });

  staffList[idx] = staff;

  const entry: StaffConversationEntry = {
    id: makeUniqueId("conv"),
    date: save.currentDate,
    staffId: staff.id,
    staffName: staff.name,
    staffRole: staff.roleLabel,
    topic,
    scoutLine,
    staffReply,
    effectSummary,
    trustDelta,
    relationshipDelta: relDelta,
  };

  nextSave = {
    ...nextSave,
    clubStaffPersonas: staffList,
    staffConversationLog: [entry, ...(save.staffConversationLog || []).slice(0, 39)],
    employment: {
      ...nextSave.employment,
      boardTrust:
        staff.role === "CHAIRMAN" || staff.role === "SPORTING_DIRECTOR"
          ? clamp(nextSave.employment.boardTrust + trustDelta, 0, 100)
          : nextSave.employment.boardTrust,
      managerTrust:
        staff.role === "MANAGER"
          ? clamp(nextSave.employment.managerTrust + trustDelta, 0, 100)
          : nextSave.employment.managerTrust,
    },
  };

  return { updatedSave: nextSave, entry, message: effectSummary };
}

// ============================================================================
// 6. STRUCTURED PERFORMANCE REVIEW & 8-RANK PROGRESSION
// ============================================================================

export function runScoutPerformanceReview(
  save: ScoutCareerSave,
): { updatedSave: ScoutCareerSave; review: ScoutPerformanceReview | null; message: string } {
  if (save.employment.status !== "EMPLOYED" || !save.employment.clubName) {
    return { updatedSave: save, review: null, message: "Performance reviews occur while employed by a club." };
  }

  const recs = save.formalRecommendations || [];
  const audited = recs.filter((r) => typeof r.accuracyAuditScore === "number");
  const reportAccuracyScore =
    audited.length > 0
      ? Math.round(audited.reduce((s, r) => s + (r.accuracyAuditScore || 70), 0) / audited.length)
      : save.profile.accuracyScore;
  const tacticalAlignmentScore = clamp(Math.round((save.employment.managerTrust + save.profile.reportQualityScore) / 2), 30, 99);
  const financialJudgmentScore = clamp(Math.round((save.employment.boardTrust + save.profile.accuracyScore) / 2), 30, 99);
  const riskDetectionScore = clamp(
    65 + recs.filter((r) => r.verdict === "DO_NOT_RECOMMEND" || r.mainRisks.length >= 2).length * 7,
    40,
    98,
  );

  const avg = Math.round(
    (reportAccuracyScore + tacticalAlignmentScore + financialJudgmentScore + riskDetectionScore) / 4,
  );
  const overallGrade: ScoutPerformanceReview["overallGrade"] =
    avg >= 88 ? "A+" : avg >= 80 ? "A" : avg >= 73 ? "B+" : avg >= 64 ? "B" : avg >= 52 ? "C" : "D";

  const promoCheck = evaluateClubInternalPromotion(save, avg);
  const nextRank = promoCheck.nextRank;

  let outcome: ScoutPerformanceReview["outcome"] = "CONTINUED";
  let salaryChange = 0;
  let promotedRank: ScoutCareerRank | undefined;
  let summary = "";

  if (avg >= 80 && promoCheck.eligible && nextRank) {
    outcome = "PROMOTION";
    promotedRank = nextRank;
    salaryChange = Math.max(600, Math.round(save.employment.monthlySalary * 0.22));
    summary = `Outstanding scouting review (${overallGrade}). ${save.employment.clubName} promoted you to ${SCOUT_RANK_META[nextRank].label} with a +€${salaryChange.toLocaleString()}/mo raise.`;
  } else if (avg >= 72) {
    outcome = "SALARY_RAISE";
    salaryChange = Math.max(350, Math.round(save.employment.monthlySalary * 0.12));
    summary =
      avg >= 80 && !promoCheck.eligible
        ? `Strong review (${overallGrade}), awarding a +€${salaryChange.toLocaleString()}/mo raise. Note on promotion: ${promoCheck.reason}`
        : `Strong review (${overallGrade}). Leadership awarded a +€${salaryChange.toLocaleString()}/mo raise and expanded trust.`;
  } else if (avg >= 55) {
    outcome = "CONTINUED";
    summary = `Solid review (${overallGrade}). You retain your role with expectations to keep sharpening live match verification.`;
  } else if ((save.employment.boardWarningCount || 0) < 1) {
    outcome = "WARNING";
    summary = `Below-standard review (${overallGrade}). Board issued a formal warning — improve dossier accuracy and budget alignment before the next review.`;
  } else {
    outcome = "DISMISSAL";
    summary = `Critical review (${overallGrade}). ${save.employment.clubName} terminated your contract following repeated missed expectations. You return to the job market.`;
  }

  const review: ScoutPerformanceReview = {
    id: makeUniqueId("rev"),
    date: save.currentDate,
    clubName: save.employment.clubName,
    periodLabel: `${save.seasonLabel} Review (${formatScoutDate(save.currentDate)})`,
    overallGrade,
    reportAccuracyScore,
    tacticalAlignmentScore,
    financialJudgmentScore,
    riskDetectionScore,
    assignmentsCompleted: save.employment.assignmentsCompletedAtClub,
    outcome,
    newRank: promotedRank,
    salaryChange: salaryChange || undefined,
    summary,
  };

  let nextSave: ScoutCareerSave = {
    ...save,
    performanceReviews: [review, ...(save.performanceReviews || [])],
  };

  if (outcome === "PROMOTION" && promotedRank) {
    nextSave.profile = {
      ...save.profile,
      rank: promotedRank,
      reputation: clamp(save.profile.reputation + 5, 1, 100),
    };
    nextSave.employment = {
      ...save.employment,
      roleTitle: promotedRank,
      monthlySalary: save.employment.monthlySalary + salaryChange,
      boardTrust: clamp(save.employment.boardTrust + 8, 0, 100),
    };
    nextSave.department = {
      ...save.department,
      unlocked: save.department.unlocked || SCOUT_RANK_META[promotedRank].unlocksDepartment,
    };
  } else if (outcome === "SALARY_RAISE") {
    nextSave.employment = {
      ...save.employment,
      monthlySalary: save.employment.monthlySalary + salaryChange,
      boardTrust: clamp(save.employment.boardTrust + 5, 0, 100),
    };
    nextSave.profile = { ...save.profile, reputation: clamp(save.profile.reputation + 2, 1, 100) };
  } else if (outcome === "WARNING") {
    nextSave.employment = {
      ...save.employment,
      boardWarningCount: (save.employment.boardWarningCount || 0) + 1,
      boardTrust: clamp(save.employment.boardTrust - 12, 0, 100),
    };
  } else if (outcome === "DISMISSAL") {
    nextSave.employment = {
      status: "UNEMPLOYED",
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
    };
    nextSave.clubStaffPersonas = [];
    nextSave.clubOnboarding = null;
    nextSave.jobOffers = generateUnemployedJobMarketOffers(nextSave);
    nextSave.scoutRecoveryArc = {
      status: "DISMISSED_RECOVERY",
      reason: `Dismissed by ${save.employment.clubName}. Rebuild credibility through freelance dossiers, lower-division offers, and high-accuracy reports.`,
      startedDate: save.currentDate,
      targetAccuracy: Math.max(66, save.profile.accuracyScore + 4),
      targetTrust: 60,
      missionsCompleted: 0,
      requiredMissions: 2,
      guidanceNotes: [
        "Accept a lower-division or freelance scouting brief to restore momentum",
        "Submit Stage 2+ verified match reports to raise your accuracy rating",
      ],
    };
  }

  return { updatedSave: nextSave, review, message: summary };
}

// ============================================================================
// 7. PHASE 2: HISTORY, ONBOARDING Q&A, RECOMMENDATION DEFENSE, 30-DAY REVIEW
// ============================================================================

export function recordScoutCareerHistory(
  save: ScoutCareerSave,
  entry: Omit<ScoutCareerHistoryEntry, "id" | "date"> & { date?: ScoutDate },
): ScoutCareerSave {
  const fullEntry: ScoutCareerHistoryEntry = {
    id: `shist_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    date: entry.date || save.currentDate,
    category: entry.category,
    title: entry.title,
    detail: entry.detail,
    clubName: entry.clubName,
  };
  return {
    ...save,
    careerHistoryLog: [fullEntry, ...(save.careerHistoryLog || [])].slice(0, 140),
  };
}

export function askOnboardingStaffQuestion(
  save: ScoutCareerSave,
  staffId: string,
  topic: "AMBITIONS" | "SQUAD" | "TACTICS" | "BUDGET" | "EXPECTATIONS",
): { updatedSave: ScoutCareerSave; answer: string; trustDelta: number } {
  const onboarding = save.clubOnboarding;
  const staffList = [...(save.clubStaffPersonas || [])];
  const idx = staffList.findIndex((s) => s.id === staffId);
  if (!onboarding || idx < 0) {
    return { updatedSave: save, answer: "Onboarding session unavailable.", trustDelta: 0 };
  }

  const staff = { ...staffList[idx], memoryLog: [...staffList[idx].memoryLog] };
  const club = save.clubProfiles[onboarding.clubName];
  const existingLog = onboarding.askedQuestionsLog || [];
  const dupKey = `${staff.id}_${topic}`;
  const alreadyAsked = existingLog.some((q) => q.id === dupKey);

  const questionMap: Record<typeof topic, string> = {
    AMBITIONS: "What are the club's immediate sporting ambitions for this season?",
    SQUAD: "Which squad positions feel most urgent to reinforce right now?",
    TACTICS: "What tactical traits matter most to fit the manager's system?",
    BUDGET: "How strict are our transfer fee and wage guardrails?",
    EXPECTATIONS: "How will my first 30 days in the recruitment department be judged?",
  };

  let answer = "";
  if (topic === "AMBITIONS") {
    answer =
      staff.role === "CHAIRMAN"
        ? `${onboarding.ambitionsSummary} Every euro we spend must protect the club's long-term health.`
        : staff.role === "MANAGER"
          ? `We need points immediately. ${onboarding.ambitionsSummary} Give me players who improve our starting XI now.`
          : `${onboarding.ambitionsSummary} Balancing short-term competitiveness with smart squad succession is key.`;
  } else if (topic === "SQUAD") {
    answer = `${onboarding.squadAnalysisSummary} Our priority brief focuses on ${onboarding.initialObjectiveTitle}.`;
  } else if (topic === "TACTICS") {
    answer =
      staff.role === "MANAGER"
        ? `In my ${club?.formation || "system"}, off-ball discipline and role intelligence matter more than highlight clips. ${onboarding.tacticalIdentitySummary}`
        : `${onboarding.tacticalIdentitySummary} Make sure your dossiers explicitly evaluate system fit.`;
  } else if (topic === "BUDGET") {
    answer = `${onboarding.financialSummary} ${staff.role === "CHAIRMAN" ? "Do not waste time pitching over-budget stars." : "Flag any overpriced valuations honestly."}`;
  } else {
    answer = `In your first 30 days, we'll review assignment progress, live match accuracy, tactical alignment, and how clearly you communicate risks.`;
  }

  const trustDelta = alreadyAsked ? 0 : 2;
  if (trustDelta > 0) {
    staff.trust = clamp(staff.trust + trustDelta, 0, 100);
    staff.relationship = clamp(staff.relationship + 2, 0, 100);
    staff.memoryLog = appendCharacterMemory(staff.memoryLog, {
      date: formatScoutDate(save.currentDate),
      summary: `Asked sharp Day-1 onboarding question on ${topic.toLowerCase()}.`,
      sentiment: "POSITIVE",
      category: "MEETING",
      impactScore: trustDelta,
    });
    staffList[idx] = staff;
  }

  const nextLog = alreadyAsked
    ? existingLog
    : [
        ...existingLog,
        {
          id: dupKey,
          staffId: staff.id,
          staffName: staff.name,
          staffRole: staff.roleLabel,
          topic,
          question: questionMap[topic],
          answer,
          trustDelta,
        },
      ];

  const updated: ScoutCareerSave = {
    ...save,
    clubStaffPersonas: staffList,
    clubOnboarding: {
      ...onboarding,
      askedQuestionsLog: nextLog,
    },
    employment: {
      ...save.employment,
      managerTrust:
        staff.role === "MANAGER" ? clamp(save.employment.managerTrust + trustDelta, 0, 100) : save.employment.managerTrust,
      boardTrust:
        staff.role === "CHAIRMAN" || staff.role === "SPORTING_DIRECTOR"
          ? clamp(save.employment.boardTrust + trustDelta, 0, 100)
          : save.employment.boardTrust,
    },
  };

  return {
    updatedSave: alreadyAsked
      ? updated
      : recordScoutCareerHistory(updated, {
          category: "STAFF_MEETING",
          title: `Onboarding Meeting: Questioned ${staff.name} (${staff.roleLabel})`,
          detail: `Discussed ${topic.toLowerCase()} (+${trustDelta} Trust).`,
          clubName: onboarding.clubName,
        }),
    answer,
    trustDelta,
  };
}

export function defendScoutRecommendation(
  save: ScoutCareerSave,
  recommendationId: string,
): { updatedSave: ScoutCareerSave; succeeded: boolean; message: string } {
  const recs = [...(save.formalRecommendations || [])];
  const idx = recs.findIndex((r) => r.id === recommendationId);
  if (idx < 0) return { updatedSave: save, succeeded: false, message: "Recommendation not found." };

  const rec = { ...recs[idx], statusHistory: [...recs[idx].statusHistory] };
  if (rec.scoutDefended) {
    return { updatedSave: save, succeeded: false, message: "You have already defended this assessment." };
  }

  const avgTrust =
    (save.clubStaffPersonas || []).length > 0
      ? Math.round(
          (save.clubStaffPersonas || []).reduce((s, st) => s + st.trust, 0) / (save.clubStaffPersonas || []).length,
        )
      : save.employment.boardTrust;

  const canConvince =
    rec.clubResponseType !== "CLUB_CANNOT_AFFORD" &&
    (avgTrust >= 60 || save.profile.accuracyScore >= 65 || rec.confidenceLevel >= 75);

  rec.scoutDefended = true;
  rec.lastUpdated = save.currentDate;

  let trustDelta = 0;
  let msg = "";
  if (canConvince) {
    rec.status = "APPROVED_FOR_RECRUITMENT";
    rec.clubResponseType = "ACCEPTED_SHORTLIST";
    rec.clubResponseMessage = `Panel respected your evidence-backed defense and approved ${rec.playerName} for shortlist progression.`;
    rec.statusHistory.unshift({
      date: save.currentDate,
      status: "APPROVED_FOR_RECRUITMENT",
      note: "Scout successfully defended assessment — moved to Approved for Recruitment.",
    });
    trustDelta = 3;
    msg = `Defense succeeded! ${rec.playerName} advanced to Approved for Recruitment (+3 Leadership Trust).`;
  } else {
    rec.clubResponseMessage =
      rec.clubResponseType === "CLUB_CANNOT_AFFORD"
        ? `Finance desk stood firm — ${rec.playerName} exceeds our budget. Recommend an affordable alternative.`
        : `Leadership remained unconvinced without stronger live evidence — attend another match or recommend an alternative.`;
    rec.statusHistory.unshift({
      date: save.currentDate,
      status: rec.status,
      note: "Scout defended assessment, but panel held firm.",
    });
    trustDelta = -2;
    msg = rec.clubResponseMessage;
  }

  recs[idx] = rec;
  const nextStaff = (save.clubStaffPersonas || []).map((st) => ({
    ...st,
    trust: clamp(st.trust + trustDelta, 0, 100),
    memoryLog: appendCharacterMemory(st.memoryLog, {
      date: formatScoutDate(save.currentDate),
      summary: canConvince
        ? `Convincingly defended scouting report on ${rec.playerName}.`
        : `Pushed back on panel reservations regarding ${rec.playerName}.`,
      sentiment: canConvince ? "POSITIVE" : "NEGATIVE",
      category: "SCOUTING",
      impactScore: trustDelta,
    }),
  }));

  const updated = recordScoutCareerHistory(
    {
      ...save,
      formalRecommendations: recs,
      clubStaffPersonas: nextStaff,
      employment: {
        ...save.employment,
        boardTrust: clamp(save.employment.boardTrust + trustDelta, 0, 100),
        managerTrust: clamp(save.employment.managerTrust + trustDelta, 0, 100),
      },
    },
    {
      category: "RECRUITMENT_OUTCOME",
      title: `Defended Assessment: ${rec.playerName}`,
      detail: msg,
      clubName: rec.targetClubName,
    },
  );

  return { updatedSave: updated, succeeded: canConvince, message: msg };
}

export function provideFurtherRecommendationEvidence(
  save: ScoutCareerSave,
  recommendationId: string,
  extraNote: string,
): { updatedSave: ScoutCareerSave; message: string } {
  const recs = [...(save.formalRecommendations || [])];
  const idx = recs.findIndex((r) => r.id === recommendationId);
  if (idx < 0) return { updatedSave: save, message: "Recommendation not found." };

  const rec = { ...recs[idx], statusHistory: [...recs[idx].statusHistory] };
  const knowledge = save.knowledge[rec.playerId];
  const hasDeeperKnowledge = (knowledge?.knowledgeStage ?? 1) >= 2 || (extraNote || "").trim().length >= 10;

  rec.additionalEvidenceSubmitted = true;
  rec.additionalObservationsNeeded = false;
  rec.confidenceLevel = clamp(rec.confidenceLevel + 10, 40, 96);
  rec.tacticalRationale = `${rec.tacticalRationale} | Follow-up: ${(extraNote || "Confirmed off-ball movement and contract feasibility via follow-up report.").trim()}`;
  rec.lastUpdated = save.currentDate;

  if (hasDeeperKnowledge) {
    rec.status = "APPROVED_FOR_RECRUITMENT";
    rec.clubResponseType = "ACCEPTED_SHORTLIST";
    rec.clubResponseMessage = `Updated dossier & follow-up notes satisfied the recruitment panel — ${rec.playerName} approved for shortlist.`;
    rec.statusHistory.unshift({
      date: save.currentDate,
      status: "APPROVED_FOR_RECRUITMENT",
      note: "Scout provided additional scouting evidence — approved for recruitment.",
    });
  } else {
    rec.status = "UNDER_REVIEW";
    rec.clubResponseMessage = `Additional notes logged; panel continuing review of ${rec.playerName}.`;
    rec.statusHistory.unshift({
      date: save.currentDate,
      status: "UNDER_REVIEW",
      note: "Follow-up scouting notes added to dossier.",
    });
  }

  recs[idx] = rec;
  const updated = recordScoutCareerHistory(
    {
      ...save,
      formalRecommendations: recs,
      profile: {
        ...save.profile,
        reportQualityScore: clamp(save.profile.reportQualityScore + 2, 20, 99),
      },
      employment: {
        ...save.employment,
        boardTrust: clamp(save.employment.boardTrust + 2, 0, 100),
      },
    },
    {
      category: "RECOMMENDATION",
      title: `Submitted Follow-Up Evidence: ${rec.playerName}`,
      detail: rec.clubResponseMessage || "Updated dossier with deeper evidence.",
      clubName: rec.targetClubName,
    },
  );

  return { updatedSave: updated, message: rec.clubResponseMessage || "Updated scouting evidence submitted." };
}

export function runScoutFirstMonthReview(
  save: ScoutCareerSave,
): { updatedSave: ScoutCareerSave; review: ScoutPerformanceReview | null; message: string } {
  if (save.employment.status !== "EMPLOYED" || !save.employment.clubName) {
    return { updatedSave: save, review: null, message: "Performance reviews require active club employment." };
  }

  const clubName = save.employment.clubName;
  const recs = (save.formalRecommendations || []).filter((r) => r.targetClubName === clubName);
  const clubAssignments = save.assignments.filter((a) => a.clubName === clubName);
  const hasAssignmentProgress =
    save.employment.assignmentsCompletedAtClub > 0 ||
    clubAssignments.some((a) => a.recommendations.length > 0 || a.status === "COMPLETED");

  // 8 Phase-2 Evaluation Dimensions
  const assignmentCompletionScore = clamp(
    55 +
      save.employment.assignmentsCompletedAtClub * 22 +
      (hasAssignmentProgress ? 18 : 0) -
      save.employment.failedDeadlinesAtClub * 15,
    30,
    98,
  );
  const reportQualityScore = clamp(
    Math.round(save.profile.reportQualityScore + Math.min(12, recs.length * 4)),
    35,
    98,
  );
  const tacticalAlignmentScore = clamp(
    Math.round(
      (save.employment.managerTrust +
        (recs.some((r) => r.clubResponseType === "ACCEPTED_SHORTLIST") ? 82 : 66)) /
        2,
    ),
    35,
    98,
  );
  const audited = recs.filter((r) => typeof r.accuracyAuditScore === "number");
  const reportAccuracyScore =
    audited.length > 0
      ? Math.round(audited.reduce((s, r) => s + (r.accuracyAuditScore || 70), 0) / audited.length)
      : clamp(save.profile.accuracyScore, 35, 98);
  const managerSatisfactionScore = clamp(save.employment.managerTrust, 30, 99);
  const recruitmentDeptSatisfactionScore = clamp(save.employment.boardTrust, 30, 99);
  const reliabilityScore = clamp(
    62 +
      Math.min(18, save.stats.matchesAttended * 5) +
      Math.min(12, recs.length * 5) -
      save.employment.failedDeadlinesAtClub * 12,
    30,
    98,
  );
  const convCount = (save.staffConversationLog || []).length + (save.clubOnboarding?.askedQuestionsLog?.length || 0);
  const avgRel =
    (save.clubStaffPersonas || []).length > 0
      ? Math.round(
          (save.clubStaffPersonas || []).reduce((s, st) => s + st.relationship, 0) /
            (save.clubStaffPersonas || []).length,
        )
      : 62;
  const relationshipDevelopmentScore = clamp(Math.round(avgRel * 0.75 + Math.min(25, convCount * 6)), 35, 99);

  const avg = Math.round(
    (assignmentCompletionScore +
      reportQualityScore +
      tacticalAlignmentScore +
      reportAccuracyScore +
      managerSatisfactionScore +
      recruitmentDeptSatisfactionScore +
      reliabilityScore +
      relationshipDevelopmentScore) /
      8,
  );

  const overallGrade: ScoutPerformanceReview["overallGrade"] =
    avg >= 86 ? "A+" : avg >= 78 ? "A" : avg >= 72 ? "B+" : avg >= 64 ? "B" : avg >= 54 ? "C" : "D";

  const whatWentWell: string[] = [];
  const needsImprovement: string[] = [];

  if (reportAccuracyScore >= 70) whatWentWell.push(`Reliable player evaluation accuracy (${reportAccuracyScore}/100).`);
  else needsImprovement.push("Tighten accuracy by attending live matches before filing verdicts.");

  if (tacticalAlignmentScore >= 70) whatWentWell.push(`Strong tactical alignment with ${clubName}'s playing system.`);
  else needsImprovement.push("Align target profiles more closely with the manager's tactical setup.");

  if (relationshipDevelopmentScore >= 68) whatWentWell.push("Built constructive working relationships across club leadership.");
  else needsImprovement.push("Engage leadership more regularly in Staff & Relationships meetings.");

  if (recs.length > 0) whatWentWell.push(`Delivered ${recs.length} formal recruitment recommendation${recs.length > 1 ? "s" : ""} during opening month.`);
  else needsImprovement.push("Submit at least one formal dossier linked to your priority assignment.");

  if (whatWentWell.length === 0) whatWentWell.push("Completed initial club onboarding and acclimated to recruitment workflows.");
  if (needsImprovement.length === 0) needsImprovement.push("Maintain live observation volume as the transfer window intensifies.");

  const supervisionImpact: ScoutPerformanceReview["supervisionImpact"] =
    avg >= 74 ? "ADDITIONAL_RESPONSIBILITIES" : avg >= 58 ? "STANDARD_AUTONOMY" : "CLOSER_SUPERVISION";

  const outcome: ScoutPerformanceReview["outcome"] =
    avg >= 78 ? "SALARY_RAISE" : avg >= 58 ? "CONTINUED" : "WARNING";
  const salaryChange =
    outcome === "SALARY_RAISE" ? Math.max(250, Math.round(save.employment.monthlySalary * 0.1)) : 0;

  const summary =
    supervisionImpact === "ADDITIONAL_RESPONSIBILITIES"
      ? `Impressive first 30 days at ${clubName} (Grade ${overallGrade}). Leadership granted additional scouting responsibilities${salaryChange > 0 ? ` and a +€${salaryChange.toLocaleString()}/mo raise` : ""} plus expanded travel backing.`
      : supervisionImpact === "STANDARD_AUTONOMY"
        ? `Steady first month at ${clubName} (Grade ${overallGrade}). You retain standard autonomy with clear notes on where to sharpen reports.`
        : `Challenging opening 30 days at ${clubName} (Grade ${overallGrade}). Recruitment leadership placed your brief under closer supervision — deliver verified reports promptly.`;

  const review: ScoutPerformanceReview = {
    id: makeUniqueId("m1rev"),
    date: save.currentDate,
    clubName,
    periodLabel: `First-Month Review (30 Days at ${clubName})`,
    overallGrade,
    reportAccuracyScore,
    tacticalAlignmentScore,
    financialJudgmentScore: recruitmentDeptSatisfactionScore,
    riskDetectionScore: reportQualityScore,
    assignmentsCompleted: save.employment.assignmentsCompletedAtClub,
    outcome,
    salaryChange: salaryChange || undefined,
    summary,
    assignmentCompletionScore,
    reportQualityScore,
    managerSatisfactionScore,
    recruitmentDeptSatisfactionScore,
    reliabilityScore,
    relationshipDevelopmentScore,
    whatWentWell,
    needsImprovement,
    supervisionImpact,
    acknowledged: false,
  };

  const trustDelta = supervisionImpact === "ADDITIONAL_RESPONSIBILITIES" ? 6 : supervisionImpact === "CLOSER_SUPERVISION" ? -7 : 1;
  const travelBump = supervisionImpact === "ADDITIONAL_RESPONSIBILITIES" ? Math.max(300, Math.round(save.profile.travelBudget * 0.15)) : 0;

  let nextSave: ScoutCareerSave = {
    ...save,
    performanceReviews: [review, ...(save.performanceReviews || [])],
    pendingPerformanceReviewId: review.id,
    profile: {
      ...save.profile,
      reputation: clamp(save.profile.reputation + (supervisionImpact === "ADDITIONAL_RESPONSIBILITIES" ? 3 : 0), 1, 100),
      travelBudget: save.profile.travelBudget + travelBump,
    },
    employment: {
      ...save.employment,
      monthlySalary: save.employment.monthlySalary + salaryChange,
      boardTrust: clamp(save.employment.boardTrust + trustDelta, 0, 100),
      managerTrust: clamp(save.employment.managerTrust + trustDelta, 0, 100),
      boardWarningCount:
        outcome === "WARNING" ? (save.employment.boardWarningCount || 0) + 1 : save.employment.boardWarningCount,
    },
    inbox: [
      {
        id: makeUniqueId("inbox_m1rev"),
        date: save.currentDate,
        fromName: save.clubStaffPersonas?.[0]?.name || save.employment.supervisorName || "Sporting Director",
        fromRole: save.clubStaffPersonas?.[0]?.roleLabel || "Recruitment Leadership",
        clubName,
        category: "MEETING",
        subject: `First-Month Performance Review Complete (Grade ${overallGrade})`,
        body: summary,
        read: false,
        actioned: false,
      },
      ...save.inbox,
    ],
  };

  nextSave = recordScoutCareerHistory(nextSave, {
    category: "PERFORMANCE_REVIEW",
    title: `First-Month Review at ${clubName} — Grade ${overallGrade}`,
    detail: summary,
    clubName,
  });

  return { updatedSave: nextSave, review, message: summary };
}

export function acknowledgeScoutPerformanceReview(
  save: ScoutCareerSave,
  reviewId: string,
): ScoutCareerSave {
  return {
    ...save,
    performanceReviews: (save.performanceReviews || []).map((r) =>
      r.id === reviewId ? { ...r, acknowledged: true } : r,
    ),
    pendingPerformanceReviewId:
      save.pendingPerformanceReviewId === reviewId ? null : save.pendingPerformanceReviewId,
  };
}

export function runScoutFirstMonthTick(
  save: ScoutCareerSave,
  daysAdvancedDelta: number,
): { updatedSave: ScoutCareerSave; pausedForMeeting: boolean; pauseMessage?: string } {
  let next = advanceFormalRecommendationsOnTick(save);
  let pausedForMeeting = false;
  let pauseMessage: string | undefined;

  if (next.employment.status !== "EMPLOYED" || !next.employment.clubName) {
    return { updatedSave: next, pausedForMeeting, pauseMessage };
  }

  const prevDays = next.daysEmployedAtCurrentClub || 0;
  const nowDays = prevDays + Math.max(0, daysAdvancedDelta);
  next = { ...next, daysEmployedAtCurrentClub: nowDays };

  const triggered = new Set(next.firstMonthMilestonesTriggered || []);
  const clubName = next.employment.clubName;
  const staff = next.clubStaffPersonas || [];
  const manager = staff.find((s) => s.role === "MANAGER");
  const director = staff.find((s) => s.role === "SPORTING_DIRECTOR" || s.role === "HEAD_OF_RECRUITMENT") || staff[0];
  const chairman = staff.find((s) => s.role === "CHAIRMAN");
  const activeAssignment = next.assignments.find((a) => a.clubName === clubName && a.status === "ACTIVE");
  const latestRec = (next.formalRecommendations || []).find((r) => r.targetClubName === clubName);

  // Day 7 employed: Manager checks in on tactical brief or recommendation
  if (nowDays >= 7 && !triggered.has("m1_day7_manager")) {
    triggered.add("m1_day7_manager");
    const subj = latestRec
      ? `Manager Meeting: Discussing ${latestRec.playerName} for ${clubName}`
      : `Manager Check-In: Tactical Profile for ${activeAssignment?.targetPosition || "Priority Brief"}`;
    const body = latestRec
      ? `${manager?.name || "The Manager"} wants to discuss your evaluation of ${latestRec.playerName} (${latestRec.playerPosition}) — specifically off-ball discipline and readiness for our starting XI. Visit Staff & Relationships to present or defend your case.`
      : `${manager?.name || "The Manager"} requested a quick tactical alignment check on your ${activeAssignment?.title || "first assignment"}. Visit Staff & Relationships to align priorities and build manager trust.`;
    next = {
      ...next,
      firstMonthMilestonesTriggered: Array.from(triggered),
      inbox: [
        {
          id: makeUniqueId("inbox_m1_d7"),
          date: next.currentDate,
          fromName: manager?.name || "First-Team Manager",
          fromRole: "First-Team Manager",
          clubName,
          category: "MEETING",
          subject: subj,
          body,
          read: false,
          actioned: false,
          assignmentId: activeAssignment?.id,
        },
        ...next.inbox,
      ],
    };
    pausedForMeeting = true;
    pauseMessage = subj;
  }

  // Day 16 employed: Sporting Director / Chairman progress & budget alignment check
  if (nowDays >= 16 && !triggered.has("m1_day16_director")) {
    triggered.add("m1_day16_director");
    const sender = director || chairman;
    const subj = `Recruitment Progress Review: ${activeAssignment?.title || "First-Month Brief"}`;
    const body = `${sender?.name || "Club Leadership"} (${sender?.roleLabel || "Sporting Director"}) checked in on your first-month progress. ${
      (next.formalRecommendations || []).length > 0
        ? `Your dossier pipeline currently tracks ${next.formalRecommendations!.length} formal recommendation(s). Keep refining live evidence and budget awareness.`
        : `No formal recommendation has been submitted yet for ${clubName}. Scout a live fixture or inspect candidates in Player Search to submit your first dossier.`
    }`;
    next = {
      ...next,
      firstMonthMilestonesTriggered: Array.from(triggered),
      inbox: [
        {
          id: makeUniqueId("inbox_m1_d16"),
          date: next.currentDate,
          fromName: sender?.name || "Sporting Director",
          fromRole: sender?.roleLabel || "Sporting Director",
          clubName,
          category: "MEETING",
          subject: subj,
          body,
          read: false,
          actioned: false,
          assignmentId: activeAssignment?.id,
        },
        ...next.inbox,
      ],
    };
    pausedForMeeting = true;
    pauseMessage = subj;
  }

  // Day 30 employed: Automatic 8-Dimension First-Month Performance Review!
  if (nowDays >= 30 && !triggered.has("m1_day30_review")) {
    triggered.add("m1_day30_review");
    next = { ...next, firstMonthMilestonesTriggered: Array.from(triggered) };
    const revRes = runScoutFirstMonthReview(next);
    next = revRes.updatedSave;
    pausedForMeeting = true;
    pauseMessage = `First-Month Performance Review ready at ${clubName}!`;
  }

  const p3 = runScoutPhase3PostMonthTick(next, nowDays, prevDays);
  next = p3.updatedSave;
  if (p3.pausedForMeeting && !pausedForMeeting) {
    pausedForMeeting = true;
    pauseMessage = p3.pauseMessage;
  }

  return { updatedSave: next, pausedForMeeting, pauseMessage };
}
