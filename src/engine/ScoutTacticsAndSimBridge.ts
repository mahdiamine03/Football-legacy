import type { CustomPlayer } from "../types";
import { CLUBS } from "../data/db";
import { inferPlayerLeagueTier } from "../data/global2026Database";
import {
  evolveWorldLeaguesForSeason,
  getBalancedWorldClubsForYear,
  getCareerDivisionOverride,
  getHistoricalLeagueSpec,
} from "../utils/historicalCompetitions";
import { canClubPromote } from "../utils/clubUtils";
import { getEraAdjustedClub } from "./SimulationEngine";
import { calculateEraCalibratedMarketValue } from "../utils/ovrSystem";
import {
  simulateSingleMatch,
  type SingleMatchResult,
  type TacticalContext,
} from "./LayeredMatchSimulation";
import { derivePlayerCharacteristics } from "./ScoutWorldGenerator";
import {
  buildNextSeasonScheduleWithPromotionRelegation,
  buildSeasonLeagueSchedule,
  canonicalizeScheduleLeague,
  commitAttendedResultToSchedule,
  simulateScheduledMatchdaysUpToDate,
  type LeagueSeasonSchedule,
} from "./LeagueScheduleEngine";
import type {
  ClubRecruitmentNeed,
  ClubRecruitmentProfile,
  ClubSeasonObjectives,
  ClubTacticalBlueprint,
  ClubTacticalRoleDemand,
  LeagueTableEntry,
  PlayerRecentMatch,
  ScoutDate,
  ScoutFixture,
  ScoutPlayerKnowledge,
  ScoutWorldPlayer,
  TruePlayerAttributes,
  WorldEvolutionRecord,
} from "../types/scoutCareer";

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

const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function formatShortDate(d: ScoutDate): string {
  return `${MONTH_SHORT[clamp(d.month - 1, 0, 11)]} ${d.day}`;
}

// ============================================================================
// LAYERED MATCH SIMULATION ADAPTER (SHARED ENGINE BRIDGE)
// ============================================================================

export function inferManagerStyleKey(
  tacticalPhilosophy: string,
  formation: string,
): ClubTacticalBlueprint["managerStyleKey"] {
  const txt = `${tacticalPhilosophy} ${formation}`.toLowerCase();
  if (txt.includes("possess") || txt.includes("positional") || txt.includes("control")) return "possession";
  if (txt.includes("press") || txt.includes("gegen") || txt.includes("high-intensity")) return "pressing";
  if (txt.includes("counter") || txt.includes("vertical") || txt.includes("transition")) return "counter_attack";
  if (txt.includes("wing") || txt.includes("cross") || txt.includes("3-5-2") || txt.includes("3-4-3")) return "crossing";
  if (txt.includes("compact") || txt.includes("defens") || txt.includes("low block")) return "defensive";
  if (txt.includes("attack") || txt.includes("fluid")) return "attacking";
  return "pragmatic";
}

export function toLayeredCustomPlayer(wp: ScoutWorldPlayer): CustomPlayer {
  const a = wp.trueAttributes;
  return {
    id: wp.id,
    name: wp.name,
    nationality: wp.nationality,
    position: wp.position,
    archetype: wp.playingStyle,
    ovr: wp.trueOvr,
    currentAbility: wp.trueOvr,
    potential: wp.truePotential,
    age: wp.age,
    traits: wp.characteristics || [],
    attributes: {
      finishing: a.finishing,
      shotPower: clamp(Math.round((a.finishing + a.strength) / 2), 40, 99),
      longShots: clamp(Math.round((a.finishing + a.passing) / 2), 40, 99),
      volleys: clamp(a.finishing - 2, 40, 99),
      penalties: clamp(Math.round((a.finishing + a.composure) / 2), 40, 99),
      heading: a.aerial,
      passing: a.passing,
      longPassing: clamp(Math.round((a.passing + a.vision) / 2), 40, 99),
      vision: a.vision,
      crossing: a.crossing,
      curve: clamp(Math.round((a.crossing + a.passing) / 2), 40, 99),
      freeKicks: clamp(Math.round((a.passing + a.finishing) / 2) - 4, 35, 95),
      dribbling: a.dribbling,
      ballControl: a.firstTouch,
      pace: a.pace,
      acceleration: a.acceleration,
      agility: a.agility,
      balance: clamp(Math.round((a.agility + a.strength) / 2), 40, 99),
      stamina: a.stamina,
      strength: a.strength,
      jumping: a.aerial,
      longevity: 75,
      positioning: a.positioning,
      reactions: clamp(Math.round((a.decisionMaking + a.agility) / 2), 45, 99),
      composure: a.composure,
      aggression: clamp(Math.round((a.tackling + a.workRate) / 2), 40, 99),
      leadership: a.leadership,
      clutchFactor: wp.hiddenBigMatch ?? 68,
      consistency: wp.hiddenConsistency ?? 68,
      bigMatchPerformance: wp.hiddenBigMatch ?? 68,
      defensiveAwareness: clamp(Math.round((a.tackling + a.positioning) / 2), 35, 99),
      tackling: a.tackling,
      slidingTackle: clamp(a.tackling - 2, 35, 99),
      interceptions: clamp(Math.round((a.tackling + a.positioning + a.decisionMaking) / 3), 35, 99),
      injuryRisk: clamp(100 - (wp.hiddenInjuryProneness ?? 35), 20, 95),
      saves: wp.position === "GK" ? clamp(Math.round((a.positioning + a.agility + a.composure) / 3), 50, 96) : 30,
    },
  } as unknown as CustomPlayer;
}

export function buildLayeredTacticalContext(
  club: ClubRecruitmentProfile | undefined,
  leagueName: string,
  year: number,
  competitionTier = 2,
): TacticalContext {
  const tier = club?.tier ?? 3;
  const rep = club?.reputation ?? 70;
  const avgOvr = club?.squadAvgOvr ?? clamp(rep - 4, 60, 86);
  const managerStyle =
    club?.tacticalBlueprint?.managerStyleKey ||
    inferManagerStyleKey(club?.tacticalPhilosophy || "", club?.formation || "4-3-3");

  return {
    managerStyle,
    teamTier: tier,
    teamReputation: rep,
    teamAverageOvr: avgOvr,
    leagueAverageOvr: clamp(avgOvr - (tier === 1 ? 3 : 0), 62, 82),
    competitionTier,
    competitionName: leagueName,
    leagueName,
    currentYear: year,
    teammatePlaymaking: clamp(avgOvr + (managerStyle === "possession" ? 4 : 0), 55, 94),
    teammateFinishing: clamp(avgOvr + (managerStyle === "attacking" ? 4 : 0), 55, 94),
    teammateDefending: clamp(avgOvr + (managerStyle === "defensive" ? 5 : 0), 55, 94),
  };
}

export function runLayeredPlayerMatch(
  wp: ScoutWorldPlayer,
  club: ClubRecruitmentProfile | undefined,
  opponentClub: ClubRecruitmentProfile | undefined,
  leagueName: string,
  year: number,
  isHome: boolean,
  isBigMatch: boolean,
): SingleMatchResult {
  const customPlayer = toLayeredCustomPlayer(wp);
  const tactics = buildLayeredTacticalContext(club, leagueName, year, club?.tier ?? 2);
  const oppRep = opponentClub?.reputation ?? 72;
  const opponentDifficulty = clamp(Math.round((oppRep - 45) * 1.6), 25, 96);
  const confidence = clamp(Math.round(((wp.form ?? wp.avgMatchRating) - 5.5) * 28), 35, 92);

  return simulateSingleMatch(customPlayer, tactics, {
    opponentDifficulty,
    fatigue: 15,
    confidence,
    isHome,
    isBigMatch,
  });
}

// ============================================================================
// CLUB TACTICAL BLUEPRINTS & POSITIONAL PLAYER PROFILE REQUIREMENTS
// ============================================================================

export function buildClubTacticalBlueprint(
  formation: string,
  tacticalPhilosophy: string,
  tier: number,
  recruitmentPhilosophy: ClubRecruitmentProfile["recruitmentPhilosophy"],
  priorityNeeds: ClubRecruitmentNeed[],
): ClubTacticalBlueprint {
  const styleKey = inferManagerStyleKey(tacticalPhilosophy, formation);

  const styleMap: Record<
    ClubTacticalBlueprint["managerStyleKey"],
    {
      buildUpStyle: string;
      pressingIntensity: string;
      defensiveLine: string;
      widthProfile: string;
      transitionStyle: string;
    }
  > = {
    possession: {
      buildUpStyle: "Short Patient Build-Up (3+2 Rest Defence)",
      pressingIntensity: "High Counter-Press (6-Second Rule)",
      defensiveLine: "High Aggressive Line",
      widthProfile: "Touchline Wingers & Inverted Full-Backs",
      transitionStyle: "Controlled Positional Progression",
    },
    pressing: {
      buildUpStyle: "Direct Vertical Combinations into Half-Spaces",
      pressingIntensity: "Relentless Trigger-Based High Press",
      defensiveLine: "High Compact Offside Trap",
      widthProfile: "Narrow Front Three + Overlapping Full-Backs",
      transitionStyle: "Instant Vertical Counter-Pressing",
    },
    counter_attack: {
      buildUpStyle: "Mid-Block Bait & Rapid Vertical Release",
      pressingIntensity: "Selective Mid-Block Traps",
      defensiveLine: "Compact Mid-Low Line",
      widthProfile: "Explosive Wide Channels on Transition",
      transitionStyle: "High-Speed Direct Counter-Attack",
    },
    crossing: {
      buildUpStyle: "Wing-Back Overloads & Early Switches",
      pressingIntensity: "Structured Mid-High Press",
      defensiveLine: "Balanced Mid Line",
      widthProfile: "Maximum Touchline Width & Box Arrivals",
      transitionStyle: "Early Wide Delivery to Back-Post Runners",
    },
    attacking: {
      buildUpStyle: "Fluid Rotations & Central Overloads",
      pressingIntensity: "Proactive Front-Foot Press",
      defensiveLine: "High Line",
      widthProfile: "Dynamic Interchangeable Front Four",
      transitionStyle: "Fast One-Touch Vertical Combinations",
    },
    defensive: {
      buildUpStyle: "Secure Low-Risk Progression & Set-Pieces",
      pressingIntensity: "Disciplined Compact Low-Mid Block",
      defensiveLine: "Deep Protected Box",
      widthProfile: "Compact Narrow Shell",
      transitionStyle: "Targeted Direct Balls to Hold-Up Forward",
    },
    pragmatic: {
      buildUpStyle: "Adaptive Hybrid Build-Up",
      pressingIntensity: "Opponent-Specific Pressing Triggers",
      defensiveLine: "Balanced Adjustable Line",
      widthProfile: "Asymmetric Width & Balanced Full-Backs",
      transitionStyle: "Measured Vertical Transitions",
    },
  };

  const baseMin = tier === 1 ? 76 : tier === 2 ? 71 : tier === 3 ? 66 : 62;
  const roleTemplates: Record<string, () => ClubTacticalRoleDemand> = {
    GK: () => ({
      position: "GK",
      roleTitle: styleKey === "possession" ? "Sweeper-Keeper Distributor" : "Commanding Shot-Stopper",
      requiredTraits:
        styleKey === "possession"
          ? ["Sweeper-Keeper Distribution", "Composed Under Pressure"]
          : ["Commanding Box Shot-Stopper", "Vocal Organizer & Leader"],
      minAttributes:
        styleKey === "possession"
          ? [
              { key: "passing", label: "Passing", min: baseMin - 4 },
              { key: "composure", label: "Composure", min: baseMin },
              { key: "positioning", label: "Positioning", min: baseMin },
            ]
          : [
              { key: "positioning", label: "Positioning", min: baseMin + 1 },
              { key: "agility", label: "Agility", min: baseMin },
              { key: "aerial", label: "Aerial", min: baseMin - 2 },
            ],
      targetMetrics: "35%+ Clean Sheets · 72%+ Save Rate · ≥ 6.9 Avg Rating",
    }),
    CB: () => ({
      position: "CB",
      roleTitle: styleKey === "possession" ? "Ball-Playing High-Line CB" : "Front-Foot Stopper CB",
      requiredTraits:
        styleKey === "possession"
          ? ["Line-Breaking Vertical Passer", "Front-Foot Recovery Defender"]
          : ["Front-Foot Recovery Defender", "Back-Post Aerial Threat"],
      minAttributes:
        styleKey === "possession"
          ? [
              { key: "passing", label: "Passing", min: baseMin - 2 },
              { key: "pace", label: "Recovery Pace", min: baseMin - 3 },
              { key: "tackling", label: "Tackling", min: baseMin + 1 },
            ]
          : [
              { key: "tackling", label: "Tackling", min: baseMin + 2 },
              { key: "aerial", label: "Aerial", min: baseMin + 1 },
              { key: "strength", label: "Strength", min: baseMin },
            ],
      targetMetrics: "3.2+ Tkl+Int/90 · 65%+ Duels Won · 84%+ Pass Acc",
    }),
    LB: () => ({
      position: "LB",
      roleTitle: styleKey === "possession" ? "Inverted Progression Full-Back" : "Overlapping Wing-Back",
      requiredTraits:
        styleKey === "possession"
          ? ["Press-Resistant Receiver", "Relentless Counter-Presser"]
          : ["Early Whipped Crosser", "Explosive 1v1 Ball Carrier"],
      minAttributes: [
        { key: "stamina", label: "Stamina", min: baseMin + 1 },
        { key: "pace", label: "Pace", min: baseMin },
        { key: styleKey === "possession" ? "passing" : "crossing", label: styleKey === "possession" ? "Passing" : "Crossing", min: baseMin - 1 },
      ],
      targetMetrics: "1.4+ KP/90 · 2.5+ Tkl+Int/90 · High Stamina",
    }),
    RB: () => ({
      position: "RB",
      roleTitle: styleKey === "possession" ? "Inverted Build-Up Full-Back" : "Two-Way Overlapping RB",
      requiredTraits:
        styleKey === "possession"
          ? ["Press-Resistant Receiver", "Front-Foot Recovery Defender"]
          : ["Early Whipped Crosser", "Relentless Counter-Presser"],
      minAttributes: [
        { key: "stamina", label: "Stamina", min: baseMin + 1 },
        { key: "pace", label: "Pace", min: baseMin },
        { key: "tackling", label: "Tackling", min: baseMin - 2 },
      ],
      targetMetrics: "1.3+ KP/90 · 2.6+ Tkl+Int/90 · ≥ 7.0 Form",
    }),
    CDM: () => ({
      position: "CDM",
      roleTitle: styleKey === "possession" ? "Single-Pivot Regista" : "Ball-Winning Destroyer #6",
      requiredTraits:
        styleKey === "possession"
          ? ["Press-Resistant Receiver", "Line-Breaking Vertical Passer"]
          : ["Front-Foot Recovery Defender", "Relentless Counter-Presser"],
      minAttributes: [
        { key: "positioning", label: "Positioning", min: baseMin + 1 },
        { key: "passing", label: "Passing", min: baseMin },
        { key: "tackling", label: "Tackling", min: baseMin },
      ],
      targetMetrics: "4.0+ Tkl+Int/90 · 86%+ Pass Acc · Composed Under Press",
    }),
    CM: () => ({
      position: "CM",
      roleTitle: styleKey === "pressing" ? "Counter-Pressing Box-to-Box #8" : "Tempo-Controlling Mezzala",
      requiredTraits: ["Line-Breaking Vertical Passer", "Relentless Counter-Presser"],
      minAttributes: [
        { key: "passing", label: "Passing", min: baseMin + 1 },
        { key: "stamina", label: "Stamina", min: baseMin },
        { key: "vision", label: "Vision", min: baseMin - 1 },
      ],
      targetMetrics: "1.6+ KP/90 · 84%+ Pass Acc · 2.4+ Tkl+Int/90",
    }),
    CAM: () => ({
      position: "CAM",
      roleTitle: "Half-Space Playmaker #10",
      requiredTraits: ["Line-Breaking Vertical Passer", "Press-Resistant Receiver"],
      minAttributes: [
        { key: "vision", label: "Vision", min: baseMin + 2 },
        { key: "dribbling", label: "Dribbling", min: baseMin },
        { key: "firstTouch", label: "First Touch", min: baseMin },
      ],
      targetMetrics: "2.3+ KP/90 · 0.45+ G+A/90 · 0.25+ xA/90",
    }),
    LW: () => ({
      position: "LW",
      roleTitle: styleKey === "counter_attack" ? "Direct Transition Winger" : "Inverted Inside Forward",
      requiredTraits: ["Explosive 1v1 Ball Carrier", "Channel Runner Behind High Lines"],
      minAttributes: [
        { key: "pace", label: "Pace", min: baseMin + 2 },
        { key: "dribbling", label: "Dribbling", min: baseMin + 1 },
        { key: "finishing", label: "Finishing", min: baseMin - 2 },
      ],
      targetMetrics: "0.50+ G+A/90 · 2.5+ Dribbles/90 · 0.30+ xG/90",
    }),
    RW: () => ({
      position: "RW",
      roleTitle: styleKey === "crossing" ? "Touchline Creator Winger" : "Cut-Inside Inverted RW",
      requiredTraits: ["Explosive 1v1 Ball Carrier", "Early Whipped Crosser"],
      minAttributes: [
        { key: "pace", label: "Pace", min: baseMin + 1 },
        { key: "dribbling", label: "Dribbling", min: baseMin + 1 },
        { key: styleKey === "crossing" ? "crossing" : "finishing", label: styleKey === "crossing" ? "Crossing" : "Finishing", min: baseMin - 1 },
      ],
      targetMetrics: "0.48+ G+A/90 · 2.2+ Dribbles/90 · 1.8+ KP/90",
    }),
    ST: () => ({
      position: "ST",
      roleTitle:
        styleKey === "pressing"
          ? "Pressing Channel Striker"
          : styleKey === "crossing"
            ? "Aerial Target Poacher"
            : "Complete Modern #9",
      requiredTraits:
        styleKey === "crossing"
          ? ["Clinical Box Finisher", "Back-Post Aerial Threat"]
          : ["Clinical Box Finisher", "Channel Runner Behind High Lines"],
      minAttributes: [
        { key: "finishing", label: "Finishing", min: baseMin + 2 },
        { key: "positioning", label: "Positioning", min: baseMin + 1 },
        { key: styleKey === "crossing" ? "aerial" : "pace", label: styleKey === "crossing" ? "Aerial" : "Pace", min: baseMin - 1 },
      ],
      targetMetrics: "0.52+ G/90 · 0.45+ xG/90 · Clinical Finishing",
    }),
  };

  // Focus role demands on priority needs + core spine
  const targetPositions = Array.from(
    new Set([
      ...priorityNeeds.map((n) => n.position),
      "ST",
      "CM",
      "CB",
      "CDM",
    ]),
  ).slice(0, 5);

  const keyRoleDemands = targetPositions.map((pos) => (roleTemplates[pos] || roleTemplates.CM)());

  // Enrich priorityNeeds in-place with tactical trait & metric requirements
  for (const need of priorityNeeds) {
    const demand = (roleTemplates[need.position] || roleTemplates.CM)();
    need.requiredCharacteristics = demand.requiredTraits;
    need.targetMetricBenchmark =
      recruitmentPhilosophy === "YOUTH_DEVELOPMENT"
        ? `U${need.maxAge} Upside · ${demand.targetMetrics}`
        : demand.targetMetrics;
  }

  return {
    formation,
    managerStyleKey: styleKey,
    ...styleMap[styleKey],
    keyRoleDemands,
  };
}

// ============================================================================
// PERFORMANCE-FIRST SCOUTING & CLUB TACTICAL FIT EVALUATOR
// ============================================================================

export function evaluatePerformanceScoutGrade(
  player: ScoutWorldPlayer,
): NonNullable<ScoutPlayerKnowledge["performanceScoutGrade"]> {
  if (player.seasonApps < 3) return "RAW_UNPROVEN";
  const form = player.form ?? player.avgMatchRating;
  const per90Factor = Math.max(1, (player.seasonMinutes || player.seasonApps * 75) / 90);
  const gaPer90 = (player.seasonGoals + player.seasonAssists) / per90Factor;
  const defPer90 = ((player.seasonTackles || 0) + (player.seasonInterceptions || 0)) / per90Factor;
  const kpPer90 = (player.seasonKeyPasses || 0) / per90Factor;

  const isAttacker = ["ST", "CF", "LW", "RW", "CAM"].includes(player.position);
  const isDefender = ["CB", "LB", "RB", "CDM"].includes(player.position);

  if (
    form >= 7.55 ||
    (isAttacker && gaPer90 >= 0.72 && form >= 7.15) ||
    (isDefender && defPer90 >= 4.2 && form >= 7.2) ||
    (player.position === "GK" && (player.seasonCleanSheets || 0) / player.seasonApps >= 0.45 && form >= 7.2)
  ) {
    return "ELITE_IMPACT";
  }
  if (
    form >= 7.1 ||
    (isAttacker && gaPer90 >= 0.45) ||
    (kpPer90 >= 1.9 && form >= 6.9) ||
    (isDefender && defPer90 >= 3.0 && form >= 6.85)
  ) {
    return "STRONG_OUTPUT";
  }
  if (form >= 6.65) return "SOLID_CONTRIBUTOR";
  return "INCONSISTENT";
}

export interface TacticalFitEvaluation {
  overallScore: number; // 0..100
  verdict: "IDEAL_FIT" | "STRONG_FIT" | "WORKABLE_FIT" | "POOR_FIT";
  matchedRoleTitle: string;
  checks: Array<{ label: string; status: "PASS" | "WARN" | "FAIL"; detail: string }>;
}

export function evaluatePlayerTacticalFitForClub(
  player: ScoutWorldPlayer,
  knowledge: ScoutPlayerKnowledge | undefined,
  club: ClubRecruitmentProfile,
): TacticalFitEvaluation {
  const bp = club.tacticalBlueprint;
  const matchingNeed = club.priorityNeeds.find(
    (n) => n.position === player.position || player.secondaryPositions.includes(n.position),
  );
  const roleDemand =
    bp?.keyRoleDemands.find(
      (r) => r.position === player.position || player.secondaryPositions.includes(r.position),
    ) || bp?.keyRoleDemands[0];

  const checks: TacticalFitEvaluation["checks"] = [];
  let score = 56;

  // 1. Positional / Role Need
  if (matchingNeed) {
    score += 14;
    checks.push({
      label: "Squad Need Match",
      status: "PASS",
      detail: `Directly addresses ${club.clubName}'s ${matchingNeed.urgency.toLowerCase()} ${matchingNeed.position} requirement (${matchingNeed.roleProfile}).`,
    });
  } else {
    checks.push({
      label: "Squad Need Match",
      status: "WARN",
      detail: `${player.position} is not currently among ${club.clubName}'s top 4 urgent positions (${club.weakPositions.join(", ")}).`,
    });
  }

  // 2. Age & Recruitment Philosophy Fit
  const targetMaxAge = matchingNeed?.maxAge ?? (club.recruitmentPhilosophy === "YOUTH_DEVELOPMENT" ? 23 : 28);
  if (player.age <= targetMaxAge) {
    score += 10;
    checks.push({
      label: "Age Profile",
      status: "PASS",
      detail: `${player.age}y fits ${club.recruitmentPhilosophy.replace(/_/g, " ").toLowerCase()} ceiling (≤ ${targetMaxAge}y).`,
    });
  } else if (player.age <= targetMaxAge + 2) {
    checks.push({
      label: "Age Profile",
      status: "WARN",
      detail: `${player.age}y is slightly above ideal target age (≤ ${targetMaxAge}y).`,
    });
  } else {
    score -= 12;
    checks.push({
      label: "Age Profile",
      status: "FAIL",
      detail: `${player.age}y exceeds ${club.clubName}'s recruitment age ceiling (≤ ${targetMaxAge}y).`,
    });
  }

  // 3. Budget Fit
  const budgetCap = matchingNeed?.maxFee ?? Math.round(club.transferBudget * 0.55);
  const estVal = knowledge
    ? (knowledge.estMarketValueMin + knowledge.estMarketValueMax) / 2
    : player.marketValue;
  if (estVal <= budgetCap) {
    score += 10;
    checks.push({
      label: "Financial Feasibility",
      status: "PASS",
      detail: `Est. €${estVal.toFixed(1)}M sits cleanly within €${budgetCap}M brief budget.`,
    });
  } else if (estVal <= budgetCap * 1.25) {
    checks.push({
      label: "Financial Feasibility",
      status: "WARN",
      detail: `Est. €${estVal.toFixed(1)}M stretches the €${budgetCap}M allocation.`,
    });
  } else {
    score -= 14;
    checks.push({
      label: "Financial Feasibility",
      status: "FAIL",
      detail: `Est. €${estVal.toFixed(1)}M exceeds €${budgetCap}M budget cap.`,
    });
  }

  // 4. Tactical Characteristics & System Suitability
  const playerTraits = knowledge?.revealedCharacteristics || [];
  const requiredTraits = roleDemand?.requiredTraits || [];
  const traitHits = requiredTraits.filter((rt) =>
    playerTraits.some((pt) => pt.toLowerCase().includes(rt.split(" ")[0].toLowerCase())),
  );

  const styleSuited =
    knowledge?.tacticalSuitability.some((ts) => {
      const low = ts.toLowerCase();
      if (bp?.managerStyleKey === "possession") {
        return low.includes("possess") || low.includes("pass") || low.includes("tempo");
      }
      if (bp?.managerStyleKey === "pressing") {
        return low.includes("press") || low.includes("stamina") || low.includes("engine");
      }
      if (bp?.managerStyleKey === "counter_attack") {
        return low.includes("counter") || low.includes("vertical") || low.includes("transition");
      }
      if (bp?.managerStyleKey === "crossing") {
        return low.includes("cross") || low.includes("wing") || low.includes("width") || low.includes("aerial");
      }
      if (bp?.managerStyleKey === "pragmatic") {
        return low.includes("adapt") || low.includes("balanced") || low.includes("versatile") || low.includes("all-round");
      }
      return low.includes("balanced") || low.includes("adapt");
    }) ?? false;

  if (styleSuited || traitHits.length > 0) {
    score += styleSuited ? 12 : 7;
    checks.push({
      label: `${bp?.formation || club.formation} Tactical Fit`,
      status: "PASS",
      detail: traitHits.length
        ? `Matches ${club.managerName}'s system via ${traitHits.join(" & ")}.`
        : `Playing profile aligns with ${bp?.buildUpStyle || club.tacticalPhilosophy}.`,
    });
  } else if (!knowledge || knowledge.knowledgeStage < 2) {
    checks.push({
      label: `${bp?.formation || club.formation} Tactical Fit`,
      status: "WARN",
      detail: `Need Stage 2+ live scouting to verify fit for ${bp?.pressingIntensity || "club pressing demands"}.`,
    });
  } else {
    score -= 8;
    checks.push({
      label: `${bp?.formation || club.formation} Tactical Fit`,
      status: "FAIL",
      detail: `Current characteristics may clash with ${bp?.buildUpStyle || club.tacticalPhilosophy}.`,
    });
  }

  // 5. Performance Evidence Check
  const perfGrade = evaluatePerformanceScoutGrade(player);
  if (perfGrade === "ELITE_IMPACT" || perfGrade === "STRONG_OUTPUT") {
    score += 8;
    checks.push({
      label: "Match Output Evidence",
      status: "PASS",
      detail: `${player.seasonApps} apps · Form ${(player.form ?? player.avgMatchRating).toFixed(1)} backs up the recruitment case.`,
    });
  } else if (perfGrade === "RAW_UNPROVEN") {
    checks.push({
      label: "Match Output Evidence",
      status: "WARN",
      detail: `Limited sample (${player.seasonApps} apps) — attend live matches before committing major fees.`,
    });
  }

  const finalScore = clamp(Math.round(score), 18, 98);
  const verdict: TacticalFitEvaluation["verdict"] =
    finalScore >= 82
      ? "IDEAL_FIT"
      : finalScore >= 68
        ? "STRONG_FIT"
        : finalScore >= 52
          ? "WORKABLE_FIT"
          : "POOR_FIT";

  return {
    overallScore: finalScore,
    verdict,
    matchedRoleTitle: roleDemand?.roleTitle || `${player.position} Role`,
    checks,
  };
}

// ============================================================================
// REAL LEAGUE STANDINGS, WEEKLY SIMULATION & SEASONAL WORLD EVOLUTION
// ============================================================================

export function sortLeagueTable(entries: LeagueTableEntry[]): LeagueTableEntry[] {
  return [...entries].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    const gdA = a.goalsFor - a.goalsAgainst;
    const gdB = b.goalsFor - b.goalsAgainst;
    if (gdB !== gdA) return gdB - gdA;
    if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor;
    return a.clubName.localeCompare(b.clubName);
  });
}

export function buildInitialLeagueStandings(
  clubProfiles: Record<string, ClubRecruitmentProfile>,
): Record<string, LeagueTableEntry[]> {
  const byLeague: Record<string, LeagueTableEntry[]> = {};
  for (const club of Object.values(clubProfiles)) {
    if (!byLeague[club.league]) byLeague[club.league] = [];
    byLeague[club.league].push({
      clubName: club.clubName,
      league: club.league,
      played: 0,
      won: 0,
      drawn: 0,
      lost: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      points: 0,
      form: [],
    });
  }
  for (const lg of Object.keys(byLeague)) {
    byLeague[lg] = sortLeagueTable(byLeague[lg]);
  }
  return byLeague;
}

export function syncClubObjectivesFromStandings(
  clubProfiles: Record<string, ClubRecruitmentProfile>,
  standings: Record<string, LeagueTableEntry[]>,
): Record<string, ClubRecruitmentProfile> {
  const next: Record<string, ClubRecruitmentProfile> = {};

  // Pre-group and sort clubs by canonical league once (O(C log C)) instead of O(C^2) per club
  const leagueClubsByCanon = new Map<string, ClubRecruitmentProfile[]>();
  const canonByLeague = new Map<string, string>();
  const getCanonLg = (lg: string): string => {
    let c = canonByLeague.get(lg);
    if (c === undefined) {
      c = canonicalizeScheduleLeague(lg);
      canonByLeague.set(lg, c);
    }
    return c;
  };
  for (const club of Object.values(clubProfiles)) {
    const canonLg = getCanonLg(club.league);
    let arr = leagueClubsByCanon.get(canonLg);
    if (!arr) {
      arr = [];
      leagueClubsByCanon.set(canonLg, arr);
    }
    arr.push(club);
  }
  const repRankByClub = new Map<string, number>();
  for (const arr of leagueClubsByCanon.values()) {
    arr.sort((a, b) => b.reputation - a.reputation);
    for (let i = 0; i < arr.length; i++) {
      repRankByClub.set(arr[i].clubName, i + 1);
    }
  }

  const standingLookupByKey = new Map<string, { leagueSize: number; byClub: Map<string, { idx: number; entry: LeagueTableEntry }> }>();
  for (const [lgKey, table] of Object.entries(standings)) {
    const byClub = new Map<string, { idx: number; entry: LeagueTableEntry }>();
    for (let i = 0; i < table.length; i++) {
      byClub.set(table[i].clubName, { idx: i, entry: table[i] });
    }
    standingLookupByKey.set(lgKey, { leagueSize: Math.max(4, table.length), byClub });
  }

  for (const [name, club] of Object.entries(clubProfiles)) {
    const canonLg = getCanonLg(club.league);
    const stInfo = standingLookupByKey.get(canonLg) || standingLookupByKey.get(club.league);
    const hit = stInfo?.byClub.get(name);
    const idx = hit ? hit.idx : -1;
    const entry = hit?.entry;
    const leagueSize = stInfo ? stInfo.leagueSize : 4;
    const currentPos = idx >= 0 ? idx + 1 : Math.ceil(leagueSize / 2);

    const repRank = repRankByClub.get(name) || 1;

    let primaryGoal = "Secure Top-Half Finish";
    let secondaryGoal = "Develop U21 Prospects & Positive Transfer Balance";
    let targetFinishMax = Math.max(2, Math.ceil(leagueSize * 0.5));

    if (repRank === 1 || (club.tier === 1 && repRank <= 2)) {
      primaryGoal = `Win ${club.league} Title`;
      secondaryGoal = "Reach Continental Semi-Finals";
      targetFinishMax = Math.min(2, leagueSize);
    } else if (repRank <= Math.max(2, Math.ceil(leagueSize * 0.3))) {
      primaryGoal = club.tier >= 3 ? "Achieve Automatic Promotion" : "Qualify for Continental Competition";
      secondaryGoal = "Deep Domestic Cup Run";
      targetFinishMax = Math.max(2, Math.ceil(leagueSize * 0.35));
    } else if (repRank >= Math.max(3, Math.floor(leagueSize * 0.78))) {
      primaryGoal = `Avoid Relegation from ${club.league}`;
      secondaryGoal = "Recruit High-Resale Bargains";
      targetFinishMax = Math.max(2, leagueSize - 2);
    }

    const played = entry?.played ?? 0;
    let boardPressure: ClubSeasonObjectives["boardPressure"] = "CALM";
    if (played >= 5) {
      const gap = currentPos - targetFinishMax;
      if (gap >= 4) boardPressure = "CRITICAL";
      else if (gap >= 2) boardPressure = "HIGH_PRESSURE";
      else if (gap >= 1) boardPressure = "EXPECTANT";
    }

    next[name] = {
      ...club,
      seasonObjectives: {
        primaryGoal,
        secondaryGoal,
        targetFinishMax,
        currentLeaguePos: currentPos,
        leagueSize,
        played,
        won: entry?.won ?? 0,
        drawn: entry?.drawn ?? 0,
        lost: entry?.lost ?? 0,
        points: entry?.points ?? 0,
        goalsFor: entry?.goalsFor ?? 0,
        goalsAgainst: entry?.goalsAgainst ?? 0,
        boardPressure,
      },
    };
  }

  return next;
}

export function recordAttendedFixtureInStandings(
  standings: Record<string, LeagueTableEntry[]> | undefined,
  fixture: ScoutFixture,
): Record<string, LeagueTableEntry[]> | undefined {
  if (!standings || !fixture.result) return standings;
  if (fixture.competitionType !== "DOMESTIC_LEAGUE" && fixture.competitionType !== "LOWER_DIVISION") {
    return standings;
  }
  const table = standings[fixture.competition];
  if (!table) return standings;

  const hg = fixture.result.homeGoals;
  const ag = fixture.result.awayGoals;
  const nextTable = table.map((e) => {
    if (e.clubName === fixture.homeClub) {
      const res: "W" | "D" | "L" = hg > ag ? "W" : hg === ag ? "D" : "L";
      return {
        ...e,
        played: e.played + 1,
        won: e.won + (res === "W" ? 1 : 0),
        drawn: e.drawn + (res === "D" ? 1 : 0),
        lost: e.lost + (res === "L" ? 1 : 0),
        goalsFor: e.goalsFor + hg,
        goalsAgainst: e.goalsAgainst + ag,
        points: e.points + (res === "W" ? 3 : res === "D" ? 1 : 0),
        form: [res, ...e.form].slice(0, 5),
      };
    }
    if (e.clubName === fixture.awayClub) {
      const res: "W" | "D" | "L" = ag > hg ? "W" : hg === ag ? "D" : "L";
      return {
        ...e,
        played: e.played + 1,
        won: e.won + (res === "W" ? 1 : 0),
        drawn: e.drawn + (res === "D" ? 1 : 0),
        lost: e.lost + (res === "L" ? 1 : 0),
        goalsFor: e.goalsFor + ag,
        goalsAgainst: e.goalsAgainst + hg,
        points: e.points + (res === "W" ? 3 : res === "D" ? 1 : 0),
        form: [res, ...e.form].slice(0, 5),
      };
    }
    return e;
  });

  return {
    ...standings,
    [fixture.competition]: sortLeagueTable(nextTable),
  };
}

/**
 * Simulates real weekly league matchdays across every league using Football Legacy's
 * shared LayeredMatchSimulation engine (`simulateSingleMatch`), updating:
 *  - Real league tables (W/D/L, GF/GA, Pts, Form)
 *  - Real player season telemetry (xG, xA, shots, key passes, tackles, interceptions, dribbles, pass%, rating, form)
 *  - Per-player Recent Match Logs so dossiers show real verifiable performances!
 */
export function simulateWorldLeagueMatchdays(
  players: Record<string, ScoutWorldPlayer>,
  clubProfiles: Record<string, ClubRecruitmentProfile>,
  existingStandings: Record<string, LeagueTableEntry[]> | undefined,
  date: ScoutDate,
  matchdaysToRun: number,
): {
  nextPlayers: Record<string, ScoutWorldPlayer>;
  nextStandings: Record<string, LeagueTableEntry[]>;
  nextClubProfiles: Record<string, ClubRecruitmentProfile>;
} {
  const nextPlayers: Record<string, ScoutWorldPlayer> = { ...players };
  const standings: Record<string, LeagueTableEntry[]> = existingStandings
    ? Object.fromEntries(
        Object.entries(existingStandings).map(([lg, arr]) => [
          lg,
          arr.map((e) => ({ ...e, form: [...e.form] })),
        ]),
      )
    : buildInitialLeagueStandings(clubProfiles);

  // Group players by club for fast matchup simulation
  const playersByClub = new Map<string, ScoutWorldPlayer[]>();
  for (const p of Object.values(nextPlayers)) {
    const arr = playersByClub.get(p.club) || [];
    arr.push(p);
    playersByClub.set(p.club, arr);
  }

  const dateLabel = formatShortDate(date);
  const tickKey = `${date.year}_${date.month}_${date.day}`;

  for (let round = 0; round < matchdaysToRun; round++) {
    for (const [leagueName, table] of Object.entries(standings)) {
      if (table.length < 2) continue;

      // Pair clubs in this league deterministically for this matchday
      const shuffled = [...table].sort(
        (a, b) =>
          hashSeed(`${leagueName}_${tickKey}_${round}_${a.clubName}`) -
          hashSeed(`${leagueName}_${tickKey}_${round}_${b.clubName}`),
      );

      for (let i = 0; i + 1 < shuffled.length; i += 2) {
        const homeEntry = shuffled[i];
        const awayEntry = shuffled[i + 1];
        const homeClub = clubProfiles[homeEntry.clubName];
        const awayClub = clubProfiles[awayEntry.clubName];
        if (!homeClub || !awayClub) continue;

        const homeSquad = (playersByClub.get(homeClub.clubName) || []).filter(
          (p) => !p.injuryStatus.injured,
        );
        const awaySquad = (playersByClub.get(awayClub.clubName) || []).filter(
          (p) => !p.injuryStatus.injured,
        );

        // Compute realistic team score driven by squad strength + home edge + tactical style
        const hStrength = homeClub.squadAvgOvr + 2.2 + (seededUnit(`hs_${tickKey}_${round}_${homeClub.clubName}`) - 0.5) * 9;
        const aStrength = awayClub.squadAvgOvr + (seededUnit(`as_${tickKey}_${round}_${awayClub.clubName}`) - 0.5) * 9;
        const delta = hStrength - aStrength;

        const hExpected = clamp(1.38 + delta * 0.055, 0.35, 3.3);
        const aExpected = clamp(1.12 - delta * 0.05, 0.25, 2.9);

        const poissonLike = (exp: number, seed: string): number => {
          const u = seededUnit(seed);
          if (u < Math.exp(-exp)) return 0;
          if (u < Math.exp(-exp) * (1 + exp)) return 1;
          if (u < Math.exp(-exp) * (1 + exp + (exp * exp) / 2)) return 2;
          if (u < Math.exp(-exp) * (1 + exp + (exp * exp) / 2 + (exp * exp * exp) / 6)) return 3;
          return u > 0.96 ? 5 : 4;
        };

        const homeGoals = poissonLike(hExpected, `hg_${tickKey}_${round}_${homeClub.clubName}`);
        const awayGoals = poissonLike(aExpected, `ag_${tickKey}_${round}_${awayClub.clubName}`);
        const scoreStr = `${homeGoals}-${awayGoals}`;

        // Update league standings entries
        const hRes: "W" | "D" | "L" = homeGoals > awayGoals ? "W" : homeGoals === awayGoals ? "D" : "L";
        const aRes: "W" | "D" | "L" = awayGoals > homeGoals ? "W" : homeGoals === awayGoals ? "D" : "L";

        homeEntry.played += 1;
        homeEntry.won += hRes === "W" ? 1 : 0;
        homeEntry.drawn += hRes === "D" ? 1 : 0;
        homeEntry.lost += hRes === "L" ? 1 : 0;
        homeEntry.goalsFor += homeGoals;
        homeEntry.goalsAgainst += awayGoals;
        homeEntry.points += hRes === "W" ? 3 : hRes === "D" ? 1 : 0;
        homeEntry.form = [hRes, ...homeEntry.form].slice(0, 5);

        awayEntry.played += 1;
        awayEntry.won += aRes === "W" ? 1 : 0;
        awayEntry.drawn += aRes === "D" ? 1 : 0;
        awayEntry.lost += aRes === "L" ? 1 : 0;
        awayEntry.goalsFor += awayGoals;
        awayEntry.goalsAgainst += homeGoals;
        awayEntry.points += aRes === "W" ? 3 : aRes === "D" ? 1 : 0;
        awayEntry.form = [aRes, ...awayEntry.form].slice(0, 5);

        // Run shared LayeredMatchSimulation (`simulateSingleMatch`) for participating players on both squads
        const simulateSide = (
          squad: ScoutWorldPlayer[],
          club: ClubRecruitmentProfile,
          opp: ClubRecruitmentProfile,
          goalsForTeam: number,
          goalsAgainstTeam: number,
          isHome: boolean,
        ) => {
          const isBig = Math.abs(club.reputation - opp.reputation) <= 5 && club.tier <= 2;
          // Pick up to 12 participating players (XI + 1 impact sub)
          const sorted = [...squad].sort((a, b) => b.trueOvr - a.trueOvr).slice(0, 12);
          let remainingGoals = goalsForTeam;
          let remainingAssists = Math.max(0, goalsForTeam - (seededUnit(`ua_${club.clubName}_${tickKey}_${round}`) < 0.25 ? 1 : 0));

          for (let idx = 0; idx < sorted.length; idx++) {
            const p = nextPlayers[sorted[idx].id];
            if (!p) continue;
            const mins = idx < 10 ? 90 : idx === 10 ? 74 : 24;
            const sim = runLayeredPlayerMatch(p, club, opp, leagueName, date.year, isHome, isBig);

            // Reconcile team scoreline with individual player goal/assist attribution
            let g = Math.min(remainingGoals, sim.goals);
            if (g === 0 && remainingGoals > 0 && idx <= 3 && ["ST", "CF", "LW", "RW", "CAM"].includes(p.position)) {
              if (seededUnit(`ga_${p.id}_${tickKey}_${round}`) < 0.48) g = 1;
            }
            remainingGoals = Math.max(0, remainingGoals - g);

            let a = Math.min(remainingAssists, sim.assists);
            if (a === 0 && remainingAssists > 0 && idx <= 6 && p.position !== "GK") {
              if (seededUnit(`aa_${p.id}_${tickKey}_${round}`) < 0.32) a = 1;
            }
            remainingAssists = Math.max(0, remainingAssists - a);

            const cs = goalsAgainstTeam === 0 && ["GK", "CB", "LB", "RB"].includes(p.position) ? 1 : 0;
            const matchRating = Number(
              clamp(
                sim.rating + (g * 0.45) + (a * 0.28) + (goalsForTeam > goalsAgainstTeam ? 0.2 : goalsForTeam < goalsAgainstTeam ? -0.18 : 0),
                5.0,
                9.7,
              ).toFixed(1),
            );

            const nextApps = p.seasonApps + 1;
            const nextAvg = Number(((p.avgMatchRating * p.seasonApps + matchRating) / nextApps).toFixed(2));
            const prevForm = p.form ?? p.avgMatchRating;
            const nextForm = Number(clamp(prevForm * 0.62 + matchRating * 0.38, 4.9, 9.4).toFixed(2));
            const duelPct = sim.duels > 0 ? Math.round((sim.duelsWon / sim.duels) * 100) : 55;
            const prevPassAcc = p.seasonPassAccuracy || sim.passAccuracy;
            const nextPassAcc = Math.round((prevPassAcc * p.seasonApps + sim.passAccuracy) / nextApps);
            const prevDuelPct = p.seasonDuelsWonPct || duelPct;
            const nextDuelPct = Math.round((prevDuelPct * p.seasonApps + duelPct) / nextApps);

            // Organic mid-season breakout growth for hot-form U22s
            let nextOvr = p.trueOvr;
            let nextVal = p.marketValue;
            let isBreakout = p.isBreakoutProspect;
            if (
              p.age <= 22 &&
              nextApps >= 6 &&
              nextForm >= 7.35 &&
              p.trueOvr < p.truePotential &&
              seededUnit(`${p.id}_bo_${tickKey}_${round}`) < 0.14
            ) {
              nextOvr = Math.min(p.truePotential, p.trueOvr + 1);
              nextVal = Number(clamp(p.marketValue * 1.15 + 0.5, 0.3, 185).toFixed(1));
              isBreakout = true;
            }

            const recentEntry: PlayerRecentMatch = {
              dateLabel,
              opponent: `${isHome ? "vs" : "@"} ${opp.clubName}`,
              competition: leagueName,
              score: scoreStr,
              minutes: mins,
              goals: g,
              assists: a,
              xg: Number(sim.xG.toFixed(2)),
              xa: Number(sim.xA.toFixed(2)),
              keyPasses: sim.keyPasses,
              tackles: sim.tacklesWon + sim.interceptions,
              dribbles: sim.completedDribbles,
              saves: sim.saves,
              passAccuracy: Math.round(sim.passAccuracy),
              rating: matchRating,
              scoutedLive: false,
            };

            nextPlayers[p.id] = {
              ...p,
              seasonApps: nextApps,
              seasonMinutes: (p.seasonMinutes || 0) + mins,
              seasonGoals: p.seasonGoals + g,
              seasonAssists: p.seasonAssists + a,
              seasonCleanSheets: (p.seasonCleanSheets || 0) + cs,
              seasonXG: Number(((p.seasonXG || 0) + sim.xG).toFixed(2)),
              seasonXA: Number(((p.seasonXA || 0) + sim.xA).toFixed(2)),
              seasonShots: (p.seasonShots || 0) + sim.shots,
              seasonKeyPasses: (p.seasonKeyPasses || 0) + sim.keyPasses,
              seasonTackles: (p.seasonTackles || 0) + sim.tacklesWon,
              seasonInterceptions: (p.seasonInterceptions || 0) + sim.interceptions,
              seasonDribbles: (p.seasonDribbles || 0) + sim.completedDribbles,
              seasonPassAccuracy: nextPassAcc,
              seasonDuelsWonPct: nextDuelPct,
              avgMatchRating: nextAvg,
              form: nextForm,
              recentMatchLog:
                p.recentMatchLog && p.recentMatchLog.length > 0
                  ? [recentEntry, ...p.recentMatchLog].slice(0, 3)
                  : [],
              trueOvr: nextOvr,
              marketValue: nextVal,
              isBreakoutProspect: isBreakout,
              hasMadeSeniorDebut: true,
            };
          }
        };

        simulateSide(homeSquad, homeClub, awayClub, homeGoals, awayGoals, true);
        simulateSide(awaySquad, awayClub, homeClub, awayGoals, homeGoals, false);
      }

      standings[leagueName] = sortLeagueTable(table);
    }
  }

  const nextClubProfiles = syncClubObjectivesFromStandings(clubProfiles, standings);
  return { nextPlayers, nextStandings: standings, nextClubProfiles };
}

/**
 * Hydrates or builds a full Tier 1–6 double round-robin LeagueSeasonSchedule
 * compatible with both new careers and pre-existing ScoutCareerSave objects.
 */
export function hydrateOrBuildScoutWorldSchedule(
  clubProfiles: Record<string, ClubRecruitmentProfile>,
  currentDate: ScoutDate,
  existingSchedule?: LeagueSeasonSchedule,
  prevSeasonSchedule?: LeagueSeasonSchedule,
): LeagueSeasonSchedule {
  const expectedSeasonYear = currentDate.month >= 7 ? currentDate.year : currentDate.year - 1;
  if (
    existingSchedule &&
    existingSchedule.seasonYear === expectedSeasonYear &&
    Object.keys(existingSchedule.fixturesByLeague || {}).length >= 60
  ) {
    return existingSchedule;
  }

  const customByLeague: Record<
    string,
    Array<{ clubName: string; reputation: number; country?: string; region?: ScoutWorldPlayer["region"]; divisionLevel?: number }>
  > = {};

  for (const club of Object.values(clubProfiles)) {
    const canonLg = canonicalizeScheduleLeague(club.league);
    if (!customByLeague[canonLg]) customByLeague[canonLg] = [];
    customByLeague[canonLg].push({
      clubName: club.clubName,
      reputation: club.reputation,
      country: club.country,
      region: club.region,
      divisionLevel: club.tier,
    });
  }

  if (prevSeasonSchedule && prevSeasonSchedule.seasonYear < expectedSeasonYear) {
    return buildNextSeasonScheduleWithPromotionRelegation(
      prevSeasonSchedule,
      expectedSeasonYear,
      customByLeague,
      currentDate,
    ).schedule;
  }

  return buildSeasonLeagueSchedule(expectedSeasonYear, customByLeague, currentDate);
}

/**
 * Advances the real round-robin worldSchedule up to `targetDate` across ALL divisions (Tier 1–6),
 * updating exact league standings AND running player match telemetry for clubs that played.
 */
export function simulateScoutScheduleUpToDate(
  players: Record<string, ScoutWorldPlayer>,
  clubProfiles: Record<string, ClubRecruitmentProfile>,
  existingSchedule: LeagueSeasonSchedule | undefined,
  targetDate: ScoutDate,
): {
  nextPlayers: Record<string, ScoutWorldPlayer>;
  nextSchedule: LeagueSeasonSchedule;
  nextStandings: Record<string, LeagueTableEntry[]>;
  nextClubProfiles: Record<string, ClubRecruitmentProfile>;
  simulatedCount: number;
} {
  const baseSchedule = hydrateOrBuildScoutWorldSchedule(clubProfiles, targetDate, existingSchedule);
  const { schedule: nextSchedule, newlySimulatedFixtures } = simulateScheduledMatchdaysUpToDate(
    baseSchedule,
    targetDate,
  );

  if (newlySimulatedFixtures.length === 0) {
    return {
      nextPlayers: players,
      nextSchedule,
      nextStandings: nextSchedule.standings,
      nextClubProfiles: syncClubObjectivesFromStandings(clubProfiles, nextSchedule.standings),
      simulatedCount: 0,
    };
  }

  const nextPlayers: Record<string, ScoutWorldPlayer> = { ...players };
  const playersByClub = new Map<string, ScoutWorldPlayer[]>();
  for (const p of Object.values(nextPlayers)) {
    const arr = playersByClub.get(p.club) || [];
    arr.push(p);
    playersByClub.set(p.club, arr);
  }

  // Update individual player stats for every newly simulated match involving clubs in our player pool
  for (const fix of newlySimulatedFixtures) {
    const homeClub = clubProfiles[fix.homeClub];
    const awayClub = clubProfiles[fix.awayClub];
    const homeGoals = fix.homeGoals ?? 0;
    const awayGoals = fix.awayGoals ?? 0;
    const scoreStr = `${homeGoals}-${awayGoals}`;
    const dateLabel = formatShortDate(fix.date);

    const updateSquad = (
      clubName: string,
      oppName: string,
      clubProf: ClubRecruitmentProfile | undefined,
      oppProf: ClubRecruitmentProfile | undefined,
      gf: number,
      ga: number,
      isHome: boolean,
    ) => {
      const squad = (playersByClub.get(clubName) || []).filter((p) => !p.injuryStatus.injured);
      if (squad.length === 0) return;

      const sorted = [...squad].sort((a, b) => b.trueOvr - a.trueOvr).slice(0, 12);
      let remGoals = gf;
      let remAssists = Math.max(0, gf - (seededUnit(`ua_${fix.id}_${clubName}`) < 0.25 ? 1 : 0));

      for (let idx = 0; idx < sorted.length; idx++) {
        const p = nextPlayers[sorted[idx].id];
        if (!p) continue;
        const mins = idx < 10 ? 90 : idx === 10 ? 74 : 24;
        const sim = runLayeredPlayerMatch(
          p,
          clubProf,
          oppProf,
          fix.league,
          fix.date.year,
          isHome,
          fix.divisionLevel === 1 && Math.abs(fix.homeStrength - fix.awayStrength) <= 5,
        );

        let g = Math.min(remGoals, sim.goals);
        if (g === 0 && remGoals > 0 && idx <= 3 && ["ST", "CF", "LW", "RW", "CAM"].includes(p.position)) {
          if (seededUnit(`ga_${p.id}_${fix.id}`) < 0.48) g = 1;
        }
        remGoals = Math.max(0, remGoals - g);

        let a = Math.min(remAssists, sim.assists);
        if (a === 0 && remAssists > 0 && idx <= 6 && p.position !== "GK") {
          if (seededUnit(`aa_${p.id}_${fix.id}`) < 0.32) a = 1;
        }
        remAssists = Math.max(0, remAssists - a);

        const cs = ga === 0 && ["GK", "CB", "LB", "RB"].includes(p.position) ? 1 : 0;
        const matchRating = Number(
          clamp(
            sim.rating + g * 0.45 + a * 0.28 + (gf > ga ? 0.2 : gf < ga ? -0.18 : 0),
            5.0,
            9.7,
          ).toFixed(1),
        );

        const nextApps = p.seasonApps + 1;
        const nextAvg = Number(((p.avgMatchRating * p.seasonApps + matchRating) / nextApps).toFixed(2));
        const prevForm = p.form ?? p.avgMatchRating;
        const nextForm = Number(clamp(prevForm * 0.62 + matchRating * 0.38, 4.9, 9.4).toFixed(2));
        const duelPct = sim.duels > 0 ? Math.round((sim.duelsWon / sim.duels) * 100) : 55;
        const nextPassAcc = Math.round(((p.seasonPassAccuracy || sim.passAccuracy) * p.seasonApps + sim.passAccuracy) / nextApps);
        const nextDuelPct = Math.round(((p.seasonDuelsWonPct || duelPct) * p.seasonApps + duelPct) / nextApps);

        let nextOvr = p.trueOvr;
        let nextVal = p.marketValue;
        let isBreakout = p.isBreakoutProspect;
        if (
          p.age <= 22 &&
          nextApps >= 6 &&
          nextForm >= 7.35 &&
          p.trueOvr < p.truePotential &&
          seededUnit(`${p.id}_bo_${fix.id}`) < 0.14
        ) {
          nextOvr = Math.min(p.truePotential, p.trueOvr + 1);
          nextVal = Number(clamp(p.marketValue * 1.15 + 0.5, 0.3, 185).toFixed(1));
          isBreakout = true;
        }

        const recentEntry: PlayerRecentMatch = {
          dateLabel,
          opponent: `${isHome ? "vs" : "@"} ${oppName}`,
          competition: `${fix.league} · MD ${fix.matchday}`,
          score: scoreStr,
          minutes: mins,
          goals: g,
          assists: a,
          xg: Number(sim.xG.toFixed(2)),
          xa: Number(sim.xA.toFixed(2)),
          keyPasses: sim.keyPasses,
          tackles: sim.tacklesWon + sim.interceptions,
          dribbles: sim.completedDribbles,
          saves: sim.saves,
          passAccuracy: Math.round(sim.passAccuracy),
          rating: matchRating,
          scoutedLive: false,
        };

        nextPlayers[p.id] = {
          ...p,
          seasonApps: nextApps,
          seasonMinutes: (p.seasonMinutes || 0) + mins,
          seasonGoals: p.seasonGoals + g,
          seasonAssists: p.seasonAssists + a,
          seasonCleanSheets: (p.seasonCleanSheets || 0) + cs,
          seasonXG: Number(((p.seasonXG || 0) + sim.xG).toFixed(2)),
          seasonXA: Number(((p.seasonXA || 0) + sim.xA).toFixed(2)),
          seasonShots: (p.seasonShots || 0) + sim.shots,
          seasonKeyPasses: (p.seasonKeyPasses || 0) + sim.keyPasses,
          seasonTackles: (p.seasonTackles || 0) + sim.tacklesWon,
          seasonInterceptions: (p.seasonInterceptions || 0) + sim.interceptions,
          seasonDribbles: (p.seasonDribbles || 0) + sim.completedDribbles,
          seasonPassAccuracy: nextPassAcc,
          seasonDuelsWonPct: nextDuelPct,
          avgMatchRating: nextAvg,
          form: nextForm,
          recentMatchLog:
            p.recentMatchLog && p.recentMatchLog.length > 0
              ? [recentEntry, ...p.recentMatchLog].slice(0, 3)
              : [],
          trueOvr: nextOvr,
          marketValue: nextVal,
          isBreakoutProspect: isBreakout,
          hasMadeSeniorDebut: true,
        };
      }
    };

    updateSquad(fix.homeClub, fix.awayClub, homeClub, awayClub, homeGoals, awayGoals, true);
    updateSquad(fix.awayClub, fix.homeClub, awayClub, homeClub, awayGoals, homeGoals, false);
  }

  const nextClubProfiles = syncClubObjectivesFromStandings(clubProfiles, nextSchedule.standings);
  return {
    nextPlayers,
    nextSchedule,
    nextStandings: nextSchedule.standings,
    nextClubProfiles,
    simulatedCount: newlySimulatedFixtures.length,
  };
}

export { commitAttendedResultToSchedule };

// ============================================================================
// REAL END-OF-SEASON WORLD EVOLUTION (PROMOTIONS, RELEGATIONS, CHAMPIONS)
// ============================================================================

const PYRAMID_PAIRS: Array<{ top: string; second: string; swaps: number }> = [
  // England Tiers 1–7
  { top: "Premier League", second: "Championship", swaps: 3 },
  { top: "Championship", second: "League One", swaps: 3 },
  { top: "League One", second: "League Two", swaps: 4 },
  { top: "League Two", second: "National League", swaps: 2 },
  { top: "National League", second: "National League North/South", swaps: 4 },
  { top: "National League North/South", second: "Northern / Southern / Isthmian Premier", swaps: 3 },
  // Spain Tiers 1–5
  { top: "La Liga", second: "Segunda División", swaps: 3 },
  { top: "Segunda División", second: "Primera Federación", swaps: 4 },
  { top: "Primera Federación", second: "Segunda Federación", swaps: 4 },
  { top: "Segunda Federación", second: "Tercera Federación", swaps: 4 },
  // Italy Tiers 1–5
  { top: "Serie A", second: "Serie B", swaps: 3 },
  { top: "Serie B", second: "Serie C", swaps: 4 },
  { top: "Serie C", second: "Serie D", swaps: 4 },
  { top: "Serie D", second: "Eccellenza", swaps: 4 },
  // Germany Tiers 1–5
  { top: "Bundesliga", second: "2. Bundesliga", swaps: 2 },
  { top: "2. Bundesliga", second: "3. Liga", swaps: 3 },
  { top: "3. Liga", second: "Regionalliga", swaps: 4 },
  { top: "Regionalliga", second: "Oberliga", swaps: 4 },
  // France Tiers 1–5
  { top: "Ligue 1", second: "Ligue 2", swaps: 2 },
  { top: "Ligue 2", second: "Championnat National", swaps: 3 },
  { top: "Championnat National", second: "National 2", swaps: 4 },
  { top: "National 2", second: "National 3", swaps: 4 },
  // Other European & Global Pyramids (All Connected Tiers)
  { top: "Eredivisie", second: "Eerste Divisie", swaps: 2 },
  { top: "Eerste Divisie", second: "Tweede Divisie", swaps: 1 },
  { top: "Primeira Liga", second: "Liga Portugal 2", swaps: 2 },
  { top: "Liga Portugal 2", second: "Liga 3 Portugal", swaps: 2 },
  { top: "Süper Lig", second: "TFF 1. Lig", swaps: 3 },
  { top: "TFF 1. Lig", second: "TFF 2. Lig", swaps: 3 },
  { top: "Belgian Pro League", second: "Challenger Pro League", swaps: 2 },
  { top: "Challenger Pro League", second: "Belgian First National", swaps: 2 },
  { top: "Scottish Premiership", second: "Scottish Championship", swaps: 1 },
  { top: "Scottish Championship", second: "Scottish League One", swaps: 2 },
  { top: "Scottish League One", second: "Scottish League Two", swaps: 2 },
  { top: "Danish Superliga", second: "Danish 1st Division", swaps: 2 },
  { top: "Polish Ekstraklasa", second: "Polish I Liga", swaps: 3 },
  { top: "Croatian HNL", second: "Croatian Prva NL", swaps: 1 },
  { top: "Brasileirão", second: "Série B", swaps: 4 },
  { top: "Série B", second: "Série C", swaps: 4 },
  { top: "Série C", second: "Série D", swaps: 4 },
  { top: "Argentine Primera División", second: "Primera Nacional", swaps: 2 },
  { top: "Primera Nacional", second: "Primera B Metropolitana", swaps: 2 },
  { top: "Liga MX", second: "Liga de Expansión MX", swaps: 1 },
  { top: "J1 League", second: "J2 League", swaps: 3 },
  { top: "J2 League", second: "J3 League", swaps: 2 },
  { top: "Saudi Pro League", second: "Saudi First Division League", swaps: 3 },
  { top: "Botola Pro", second: "Botola 2", swaps: 2 },
  { top: "Egyptian Premier League", second: "Egyptian Second Division A", swaps: 3 },
];

export function evolveScoutWorldSeason(
  players: Record<string, ScoutWorldPlayer>,
  clubProfiles: Record<string, ClubRecruitmentProfile>,
  standings: Record<string, LeagueTableEntry[]> | undefined,
  completedSeasonLabel: string,
  newYear: number,
): {
  nextPlayers: Record<string, ScoutWorldPlayer>;
  nextClubProfiles: Record<string, ClubRecruitmentProfile>;
  freshStandings: Record<string, LeagueTableEntry[]>;
  evolutionRecord: WorldEvolutionRecord;
} {
  // Also notify Football Legacy's shared global competition engine with era-adjusted clubs
  const balancedWorld = getBalancedWorldClubsForYear(newYear, CLUBS, getEraAdjustedClub);
  evolveWorldLeaguesForSeason(newYear, balancedWorld.length ? balancedWorld : CLUBS);

  const nextClubProfiles: Record<string, ClubRecruitmentProfile> = {};
  for (const [k, c] of Object.entries(clubProfiles)) {
    nextClubProfiles[k] = { ...c, promotionRelegationStatus: "STABLE" };
  }

  const champions: Array<{ league: string; club: string }> = [];
  const promotions: string[] = [];
  const relegations: string[] = [];

  if (standings) {
    // 1. Crown League Champions & boost their reputation + budget
    for (const [lg, table] of Object.entries(standings)) {
      if (table.length < 3 || table[0].played < 3) continue;
      const champName = table[0].clubName;
      champions.push({ league: lg, club: champName });
      if (nextClubProfiles[champName]) {
        const c = nextClubProfiles[champName];
        nextClubProfiles[champName] = {
          ...c,
          reputation: clamp(c.reputation + 2, 42, 99),
          transferBudget: Math.round(c.transferBudget * 1.12 + 4),
          promotionRelegationStatus: "CHAMPIONS",
        };
      }
    }

    // 2. Execute real Promotions & Relegations across all multi-tier global pyramids (blocking reserve teams & double-moves)
    const movedThisSeason = new Set<string>();
    for (const pair of PYRAMID_PAIRS) {
      const topTable = standings[canonicalizeScheduleLeague(pair.top)] || standings[pair.top];
      const secTable = standings[canonicalizeScheduleLeague(pair.second)] || standings[pair.second];
      if (!topTable || !secTable || topTable.length < 4 || secTable.length < 2) continue;

      const topTierNum = getHistoricalLeagueSpec(pair.top, newYear).tier;
      const eligibleRelegated = topTable
        .filter((e) => !movedThisSeason.has(e.clubName))
        .slice(-pair.swaps);
      const eligiblePromoted = secTable
        .filter((e) => !movedThisSeason.has(e.clubName) && canClubPromote(e.clubName, topTierNum, pair.top))
        .slice(0, pair.swaps);

      const swapCount = Math.min(pair.swaps, Math.floor(topTable.length / 3), eligibleRelegated.length, eligiblePromoted.length);
      if (swapCount <= 0) continue;

      const relegatedClubs = eligibleRelegated.slice(-swapCount).map((e) => e.clubName);
      const promotedClubs = eligiblePromoted.slice(0, swapCount).map((e) => e.clubName);

      for (const clubName of relegatedClubs) {
        const c = nextClubProfiles[clubName];
        if (!c) continue;
        movedThisSeason.add(clubName);
        nextClubProfiles[clubName] = {
          ...c,
          league: pair.second,
          tier: clamp(c.tier + 1, 1, 5),
          reputation: clamp(c.reputation - 4, 42, 98),
          transferBudget: Math.max(3, Math.round(c.transferBudget * 0.65)),
          promotionRelegationStatus: "RELEGATED",
        };
        relegations.push(`${clubName} (${pair.top} → ${pair.second})`);
      }

      for (const clubName of promotedClubs) {
        const c = nextClubProfiles[clubName];
        if (!c) continue;
        movedThisSeason.add(clubName);
        nextClubProfiles[clubName] = {
          ...c,
          league: pair.top,
          tier: clamp(c.tier - 1, 1, 5),
          reputation: clamp(c.reputation + 5, 42, 98),
          transferBudget: Math.round(c.transferBudget * 1.55 + 8),
          promotionRelegationStatus: "PROMOTED",
        };
        promotions.push(`${clubName} (${pair.second} → ${pair.top})`);
      }
    }
  }

  // Sync any global division override from shared Football Legacy engine & update all players' club leagues + calibrated values
  const nextPlayers: Record<string, ScoutWorldPlayer> = {};
  for (const [pid, p] of Object.entries(players)) {
    const clubProf = nextClubProfiles[p.club];
    const override = getCareerDivisionOverride(p.club);
    const updatedLeague = clubProf?.league || override?.league || p.league;
    const updatedTier = clubProf?.tier || override?.tier || 3;

    // Evolve individual attributes cleanly with OVR shift & recompute market value using shared ovrSystem
    const ovrDelta = p.trueOvr - p.lastOvrSnapshot;
    let nextAttrs: TruePlayerAttributes = p.trueAttributes;
    if (ovrDelta !== 0) {
      const bump = (v: number) => clamp(v + ovrDelta, 30, 99);
      nextAttrs = {
        finishing: bump(p.trueAttributes.finishing),
        passing: bump(p.trueAttributes.passing),
        dribbling: bump(p.trueAttributes.dribbling),
        firstTouch: bump(p.trueAttributes.firstTouch),
        tackling: bump(p.trueAttributes.tackling),
        crossing: bump(p.trueAttributes.crossing),
        vision: bump(p.trueAttributes.vision),
        composure: bump(p.trueAttributes.composure),
        positioning: bump(p.trueAttributes.positioning),
        workRate: bump(p.trueAttributes.workRate),
        decisionMaking: bump(p.trueAttributes.decisionMaking),
        leadership: bump(p.trueAttributes.leadership),
        pace: p.age >= 31 ? clamp(p.trueAttributes.pace - 2, 35, 99) : bump(p.trueAttributes.pace),
        acceleration: p.age >= 31 ? clamp(p.trueAttributes.acceleration - 2, 35, 99) : bump(p.trueAttributes.acceleration),
        stamina: p.age >= 32 ? clamp(p.trueAttributes.stamina - 2, 35, 99) : bump(p.trueAttributes.stamina),
        strength: bump(p.trueAttributes.strength),
        agility: p.age >= 32 ? clamp(p.trueAttributes.agility - 1, 35, 99) : bump(p.trueAttributes.agility),
        aerial: bump(p.trueAttributes.aerial),
      };
    }

    const eraVal = calculateEraCalibratedMarketValue({
      ovr: p.trueOvr,
      potential: p.truePotential,
      age: p.age,
      year: newYear,
      clubTier: updatedTier,
      leagueName: updatedLeague,
      position: p.position,
    });
    const contractMult = p.contractYearsLeft <= 1 ? 0.72 : 1;
    const recalibratedValue = Number(
      clamp(eraVal > 0 ? eraVal * contractMult : p.marketValue, 0.2, 195).toFixed(1),
    );

    nextPlayers[pid] = {
      ...p,
      league: updatedLeague,
      leagueTier: inferPlayerLeagueTier(updatedLeague),
      trueAttributes: nextAttrs,
      characteristics: derivePlayerCharacteristics(
        p.position,
        nextAttrs,
        p.playingStyle,
        p.personality,
        p.height,
      ),
      marketValue: recalibratedValue,
      seasonXG: 0,
      seasonXA: 0,
      seasonShots: 0,
      seasonKeyPasses: 0,
      seasonTackles: 0,
      seasonInterceptions: 0,
      seasonDribbles: 0,
      seasonPassAccuracy: 0,
      seasonDuelsWonPct: 0,
      recentMatchLog: [],
    };
  }

  const freshStandings = buildInitialLeagueStandings(nextClubProfiles);
  const syncedProfiles = syncClubObjectivesFromStandings(nextClubProfiles, freshStandings);

  const topChampSummary = champions
    .slice(0, 3)
    .map((c) => `${c.club} (${c.league})`)
    .join(", ");

  const evolutionRecord: WorldEvolutionRecord = {
    season: completedSeasonLabel,
    headline: `${completedSeasonLabel} Season Concluded — ${promotions.length} Promoted, ${relegations.length} Relegated${topChampSummary ? ` · Titles: ${topChampSummary}` : ""}`,
    champions: champions.slice(0, 12),
    promotions,
    relegations,
  };

  return {
    nextPlayers,
    nextClubProfiles: syncedProfiles,
    freshStandings,
    evolutionRecord,
  };
}

// ============================================================================
// REAL POSITIONAL PEER PERCENTILES & PERFORMANCE DIAGNOSTICS (FBREF-STYLE)
// ============================================================================

export interface PlayerPerformancePercentileMetric {
  key: string;
  label: string;
  rawDisplay: string;
  percentile: number; // 1..99
  category: "OUTPUT" | "CREATION" | "DEFENSE" | "RELIABILITY";
}

export interface PlayerPerformanceAnalysis {
  posGroup: "GK" | "DEF" | "MID" | "ATT";
  posGroupLabel: string;
  peerCount: number;
  hasReliableSample: boolean;
  metrics: PlayerPerformancePercentileMetric[];
  diagnostics: string[];
}

function getPosGroup(pos: string): "GK" | "DEF" | "MID" | "ATT" {
  if (pos === "GK") return "GK";
  if (["CB", "LB", "RB"].includes(pos)) return "DEF";
  if (["CDM", "CM", "CAM"].includes(pos)) return "MID";
  return "ATT";
}

function computePercentileRank(val: number, sortedValues: number[]): number {
  if (sortedValues.length <= 1) return 50;
  let below = 0;
  for (let i = 0; i < sortedValues.length; i++) {
    if (sortedValues[i] < val) below += 1;
    else break;
  }
  return clamp(Math.round((below / Math.max(1, sortedValues.length - 1)) * 98) + 1, 1, 99);
}

export function computePlayerPerformancePercentiles(
  player: ScoutWorldPlayer,
  allPlayers: Record<string, ScoutWorldPlayer>,
): PlayerPerformanceAnalysis {
  const posGroup = getPosGroup(player.position);
  const posGroupLabel =
    posGroup === "GK"
      ? "Goalkeepers"
      : posGroup === "DEF"
        ? "Defenders"
        : posGroup === "MID"
          ? "Midfielders"
          : "Forwards & Wingers";

  const activePeers = Object.values(allPlayers).filter(
    (p) => getPosGroup(p.position) === posGroup && p.seasonApps >= 2,
  );
  const peers =
    activePeers.length >= 12
      ? activePeers
      : Object.values(allPlayers).filter((p) => getPosGroup(p.position) === posGroup);

  const per90 = (p: ScoutWorldPlayer) => {
    const mins = Math.max(90, p.seasonMinutes ?? p.seasonApps * 78);
    return p.seasonApps > 0 ? 90 / mins : 0;
  };

  const f = per90(player);
  const playerForm = player.seasonApps > 0 ? (player.form ?? player.avgMatchRating) : player.avgMatchRating;
  const ga90 = (player.seasonGoals + player.seasonAssists) * f;
  const xg90 = (player.seasonXG ?? 0) * f;
  const xa90 = (player.seasonXA ?? 0) * f;
  const kp90 = (player.seasonKeyPasses ?? 0) * f;
  const drb90 = (player.seasonDribbles ?? 0) * f;
  const def90 = ((player.seasonTackles ?? 0) + (player.seasonInterceptions ?? 0)) * f;
  const passAcc = player.seasonPassAccuracy || 76;
  const duelsPct = player.seasonDuelsWonPct || 52;
  const csRate = player.seasonApps > 0 ? ((player.seasonCleanSheets ?? 0) / player.seasonApps) * 100 : 0;

  const sortArr = (fn: (p: ScoutWorldPlayer) => number) => peers.map(fn).sort((a, b) => a - b);

  const metrics: PlayerPerformancePercentileMetric[] = [];
  if (posGroup === "GK") {
    metrics.push(
      {
        key: "form",
        label: "Match Rating / Form",
        rawDisplay: player.seasonApps > 0 ? playerForm.toFixed(2) : "—",
        percentile: computePercentileRank(playerForm, sortArr((p) => p.form ?? p.avgMatchRating)),
        category: "RELIABILITY",
      },
      {
        key: "cs",
        label: "Clean Sheet Rate",
        rawDisplay: player.seasonApps > 0 ? `${Math.round(csRate)}%` : "—",
        percentile: computePercentileRank(
          csRate,
          sortArr((p) => (p.seasonApps > 0 ? ((p.seasonCleanSheets ?? 0) / p.seasonApps) * 100 : 0)),
        ),
        category: "DEFENSE",
      },
      {
        key: "pass",
        label: "Distribution Pass %",
        rawDisplay: player.seasonApps > 0 ? `${passAcc}%` : "—",
        percentile: computePercentileRank(passAcc, sortArr((p) => p.seasonPassAccuracy || 76)),
        category: "CREATION",
      },
      {
        key: "duels",
        label: "Aerial & Box Claim %",
        rawDisplay: player.seasonApps > 0 ? `${duelsPct}%` : "—",
        percentile: computePercentileRank(duelsPct, sortArr((p) => p.seasonDuelsWonPct || 52)),
        category: "DEFENSE",
      },
    );
  } else if (posGroup === "DEF") {
    metrics.push(
      {
        key: "form",
        label: "Match Rating / Form",
        rawDisplay: player.seasonApps > 0 ? playerForm.toFixed(2) : "—",
        percentile: computePercentileRank(playerForm, sortArr((p) => p.form ?? p.avgMatchRating)),
        category: "RELIABILITY",
      },
      {
        key: "def",
        label: "Tackles + Int / 90",
        rawDisplay: player.seasonApps > 0 ? def90.toFixed(2) : "—",
        percentile: computePercentileRank(
          def90,
          sortArr((p) => ((p.seasonTackles ?? 0) + (p.seasonInterceptions ?? 0)) * per90(p)),
        ),
        category: "DEFENSE",
      },
      {
        key: "duels",
        label: "Defensive Duels Won %",
        rawDisplay: player.seasonApps > 0 ? `${duelsPct}%` : "—",
        percentile: computePercentileRank(duelsPct, sortArr((p) => p.seasonDuelsWonPct || 52)),
        category: "DEFENSE",
      },
      {
        key: "pass",
        label: "Build-Up Pass %",
        rawDisplay: player.seasonApps > 0 ? `${passAcc}%` : "—",
        percentile: computePercentileRank(passAcc, sortArr((p) => p.seasonPassAccuracy || 76)),
        category: "CREATION",
      },
      {
        key: "kp",
        label: "Progressive / Key Passes / 90",
        rawDisplay: player.seasonApps > 0 ? kp90.toFixed(2) : "—",
        percentile: computePercentileRank(kp90, sortArr((p) => (p.seasonKeyPasses ?? 0) * per90(p))),
        category: "CREATION",
      },
      {
        key: "cs",
        label: "Clean Sheet Rate",
        rawDisplay: player.seasonApps > 0 ? `${Math.round(csRate)}%` : "—",
        percentile: computePercentileRank(
          csRate,
          sortArr((p) => (p.seasonApps > 0 ? ((p.seasonCleanSheets ?? 0) / p.seasonApps) * 100 : 0)),
        ),
        category: "OUTPUT",
      },
    );
  } else if (posGroup === "MID") {
    metrics.push(
      {
        key: "form",
        label: "Match Rating / Form",
        rawDisplay: player.seasonApps > 0 ? playerForm.toFixed(2) : "—",
        percentile: computePercentileRank(playerForm, sortArr((p) => p.form ?? p.avgMatchRating)),
        category: "RELIABILITY",
      },
      {
        key: "kp",
        label: "Key Passes / 90",
        rawDisplay: player.seasonApps > 0 ? kp90.toFixed(2) : "—",
        percentile: computePercentileRank(kp90, sortArr((p) => (p.seasonKeyPasses ?? 0) * per90(p))),
        category: "CREATION",
      },
      {
        key: "pass",
        label: "Pass Accuracy %",
        rawDisplay: player.seasonApps > 0 ? `${passAcc}%` : "—",
        percentile: computePercentileRank(passAcc, sortArr((p) => p.seasonPassAccuracy || 76)),
        category: "RELIABILITY",
      },
      {
        key: "def",
        label: "Tackles + Int / 90",
        rawDisplay: player.seasonApps > 0 ? def90.toFixed(2) : "—",
        percentile: computePercentileRank(
          def90,
          sortArr((p) => ((p.seasonTackles ?? 0) + (p.seasonInterceptions ?? 0)) * per90(p)),
        ),
        category: "DEFENSE",
      },
      {
        key: "drb",
        label: "Ball Carries & Dribbles / 90",
        rawDisplay: player.seasonApps > 0 ? drb90.toFixed(2) : "—",
        percentile: computePercentileRank(drb90, sortArr((p) => (p.seasonDribbles ?? 0) * per90(p))),
        category: "CREATION",
      },
      {
        key: "ga",
        label: "Goals + Assists / 90",
        rawDisplay: player.seasonApps > 0 ? ga90.toFixed(2) : "—",
        percentile: computePercentileRank(
          ga90,
          sortArr((p) => (p.seasonGoals + p.seasonAssists) * per90(p)),
        ),
        category: "OUTPUT",
      },
    );
  } else {
    metrics.push(
      {
        key: "form",
        label: "Match Rating / Form",
        rawDisplay: player.seasonApps > 0 ? playerForm.toFixed(2) : "—",
        percentile: computePercentileRank(playerForm, sortArr((p) => p.form ?? p.avgMatchRating)),
        category: "RELIABILITY",
      },
      {
        key: "ga",
        label: "Goals + Assists / 90",
        rawDisplay: player.seasonApps > 0 ? ga90.toFixed(2) : "—",
        percentile: computePercentileRank(
          ga90,
          sortArr((p) => (p.seasonGoals + p.seasonAssists) * per90(p)),
        ),
        category: "OUTPUT",
      },
      {
        key: "xg",
        label: "Expected Goals (xG) / 90",
        rawDisplay: player.seasonApps > 0 ? xg90.toFixed(2) : "—",
        percentile: computePercentileRank(xg90, sortArr((p) => (p.seasonXG ?? 0) * per90(p))),
        category: "OUTPUT",
      },
      {
        key: "xa",
        label: "Expected Assists (xA) / 90",
        rawDisplay: player.seasonApps > 0 ? xa90.toFixed(2) : "—",
        percentile: computePercentileRank(xa90, sortArr((p) => (p.seasonXA ?? 0) * per90(p))),
        category: "CREATION",
      },
      {
        key: "kp",
        label: "Key Passes / 90",
        rawDisplay: player.seasonApps > 0 ? kp90.toFixed(2) : "—",
        percentile: computePercentileRank(kp90, sortArr((p) => (p.seasonKeyPasses ?? 0) * per90(p))),
        category: "CREATION",
      },
      {
        key: "drb",
        label: "1v1 Dribbles / 90",
        rawDisplay: player.seasonApps > 0 ? drb90.toFixed(2) : "—",
        percentile: computePercentileRank(drb90, sortArr((p) => (p.seasonDribbles ?? 0) * per90(p))),
        category: "CREATION",
      },
    );
  }

  // Generate authentic scouting performance diagnostics grounded in actual numbers
  const diagnostics: string[] = [];
  const hasReliableSample = player.seasonApps >= 4;
  if (!hasReliableSample) {
    diagnostics.push(
      player.seasonApps === 0
        ? "Pre-season / zero senior minutes logged so far — attend a live fixture to establish match baseline."
        : `Small sample (${player.seasonApps} apps) — verify early output via live attendance before projecting ceiling.`,
    );
  } else {
    const xgDiff = player.seasonGoals - (player.seasonXG ?? 0);
    if (posGroup === "ATT" && xgDiff >= 1.2) {
      diagnostics.push(
        `Clinical finishing surge: outperforming expected goals by +${xgDiff.toFixed(1)} (${player.seasonGoals}G from ${(player.seasonXG ?? 0).toFixed(1)} xG).`,
      );
    } else if (posGroup === "ATT" && xgDiff <= -1.2) {
      diagnostics.push(
        `Underlying threat outpaces goals (${(player.seasonXG ?? 0).toFixed(1)} xG vs ${player.seasonGoals}G) — potential buy-low regression candidate.`,
      );
    }
    const topMetric = [...metrics].sort((a, b) => b.percentile - a.percentile)[0];
    if (topMetric && topMetric.percentile >= 82) {
      diagnostics.push(
        `Standout benchmark: ranks in the ${topMetric.percentile}th percentile among ${posGroupLabel.toLowerCase()} for ${topMetric.label} (${topMetric.rawDisplay}).`,
      );
    }
    if (player.age <= 21 && playerForm >= 7.15) {
      diagnostics.push(
        `High-output U21 breakout profile (${playerForm.toFixed(2)} rolling form across ${player.seasonApps} matches) — priority live watch recommended.`,
      );
    }
  }

  return {
    posGroup,
    posGroupLabel,
    peerCount: peers.length,
    hasReliableSample,
    metrics,
    diagnostics,
  };
}

// ============================================================================
// DYNAMIC MID-SEASON MANAGER & TACTICAL SYSTEM SHIFTS
// ============================================================================

const REPLACEMENT_MANAGERS: Array<{
  name: string;
  formation: string;
  philosophy: string;
}> = [
  { name: "Marco Pellegrini", formation: "4-3-3", philosophy: "High-intensity gegenpressing and vertical transitions" },
  { name: "Henrik Lindqvist", formation: "3-4-2-1", philosophy: "Structured possession build-up with aggressive wing-backs" },
  { name: "Diego Santoro", formation: "4-2-3-1", philosophy: "Balanced double-pivot control with fluid half-space attacking" },
  { name: "Nuno Figueiredo", formation: "3-5-2", philosophy: "Compact defensive organization and rapid wide crossing transitions" },
  { name: "Sebastien Moreau", formation: "4-4-2", philosophy: "Pragmatic mid-block counter-attacking with dual strikers" },
  { name: "Tomasz Kowalski", formation: "4-3-3", philosophy: "Positional play dominance and high defensive line pressing" },
  { name: "Kieran Gallagher", formation: "4-2-3-1", philosophy: "Direct vertical transitions and relentless counter-pressing" },
];

export function evaluateDynamicManagerChanges(
  clubProfiles: Record<string, ClubRecruitmentProfile>,
  date: ScoutDate,
): {
  nextClubProfiles: Record<string, ClubRecruitmentProfile>;
  headlines: Array<{ clubName: string; subject: string; body: string }>;
} {
  const nextClubProfiles: Record<string, ClubRecruitmentProfile> = { ...clubProfiles };
  const headlines: Array<{ clubName: string; subject: string; body: string }> = [];

  for (const [clubName, club] of Object.entries(clubProfiles)) {
    const obj = club.seasonObjectives;
    if (!obj || obj.played < 10 || obj.boardPressure !== "CRITICAL") continue;
    // Controlled realistic frequency: ~1-2 sackings per month across the world
    if (seededUnit(`mgr_sack_${clubName}_${date.year}_${date.month}_${Math.floor(date.day / 7)}`) > 0.12) {
      continue;
    }

    const pick =
      REPLACEMENT_MANAGERS[
        hashSeed(`new_mgr_${clubName}_${date.year}_${date.month}`) % REPLACEMENT_MANAGERS.length
      ];
    if (pick.name === club.managerName) continue;

    const oldManager = club.managerName;
    const oldFormation = club.formation;
    const nextBlueprint = buildClubTacticalBlueprint(
      pick.formation,
      pick.philosophy,
      club.tier,
      club.recruitmentPhilosophy,
      club.priorityNeeds,
    );

    nextClubProfiles[clubName] = {
      ...club,
      managerName: pick.name,
      formation: pick.formation,
      tacticalPhilosophy: pick.philosophy,
      tacticalBlueprint: nextBlueprint,
      seasonObjectives: {
        ...obj,
        boardPressure: "EXPECTANT",
      },
    };

    headlines.push({
      clubName,
      subject: `Managerial & Tactical Shift: ${clubName} Appoint ${pick.name}`,
      body: `Sitting #${obj.currentLeaguePos} in ${club.league} (Target: ${obj.primaryGoal}), ${clubName} parted ways with ${oldManager} (${oldFormation}) and hired ${pick.name}. The club is transitioning to a ${pick.formation} system (${pick.philosophy}), updating their player profile demands.`,
    });

    if (headlines.length >= 2) break;
  }

  return { nextClubProfiles, headlines };
}

