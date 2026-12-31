import type {
  CanonicalClub,
  CanonicalPlayer,
  CanonicalTransferRecord,
  SharedWorldSnapshot,
  WorldEvolutionDigest,
  WorldJobVacancyRecord,
} from "../types/globalDatabase";
import type { ScoutDate, ScoutWorldPlayer } from "../types/scoutCareer";
import {
  hashCanonicalSeed,
  makeCanonicalPlayerId,
  normalizeCanonicalNameKey,
  recomputeAllClubProfilesFromSquads,
  recomputeWorldCoverageStats,
} from "./GlobalDatabaseEngine";
import { rolloverWorldCompetitionsSeason } from "./GlobalCompetitionEngine";
import { buildAttributesForPlayer, derivePlayerCharacteristics } from "./ScoutWorldGenerator";

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function seededUnit(seed: string): number {
  return (hashCanonicalSeed(seed) % 100000) / 100000;
}

function approxDaysBetween(a: ScoutDate, b: ScoutDate): number {
  const ta = Date.UTC(a.year, a.month - 1, a.day);
  const tb = Date.UTC(b.year, b.month - 1, b.day);
  return Math.max(0, Math.round((tb - ta) / 86400000));
}

function formatDateLabel(d: ScoutDate): string {
  return `${d.year}-${String(d.month).padStart(2, "0")}-${String(d.day).padStart(2, "0")}`;
}

export function isTransferWindowOpenForDate(d: ScoutDate): boolean {
  // Summer window (Jul 1 – Aug 31) and Winter window (Jan 1 – Feb 2)
  return d.month === 7 || d.month === 8 || d.month === 1 || (d.month === 2 && d.day <= 3);
}

function lerpKnots(x: number, knots: ReadonlyArray<readonly [number, number]>): number {
  if (x <= knots[0][0]) return knots[0][1];
  const last = knots[knots.length - 1];
  if (x >= last[0]) return last[1];
  for (let i = 0; i < knots.length - 1; i++) {
    const [x0, y0] = knots[i];
    const [x1, y1] = knots[i + 1];
    if (x >= x0 && x <= x1) {
      const t = (x - x0) / (x1 - x0);
      return y0 + t * (y1 - y0);
    }
  }
  return last[1];
}

// Smooth log-space anchors (€M at peak age, Tier 1, 3y contract) — strictly increasing, zero steps/cliffs
const OVR_VALUE_LOG_KNOTS: ReadonlyArray<readonly [number, number]> = [
  [45, Math.log(0.10)],
  [52, Math.log(0.22)],
  [60, Math.log(0.65)],
  [66, Math.log(1.65)],
  [70, Math.log(3.30)],
  [74, Math.log(6.80)],
  [78, Math.log(14.5)],
  [82, Math.log(29.0)],
  [86, Math.log(54.0)],
  [90, Math.log(95.0)],
  [94, Math.log(148.0)],
  [98, Math.log(205.0)],
];

// Smooth age curve — gradual decline from 28→36 (only ~11% dip 31→32, zero 40% cliff)
const AGE_VALUE_KNOTS: ReadonlyArray<readonly [number, number]> = [
  [15, 1.24],
  [18, 1.32],
  [20, 1.30],
  [22, 1.24],
  [24, 1.15],
  [26, 1.07],
  [28, 1.00],
  [30, 0.87],
  [31, 0.78],
  [32, 0.69],
  [33, 0.59],
  [34, 0.49],
  [36, 0.31],
  [39, 0.14],
];

export interface UnifiedMarketValueParams {
  ovr: number;
  age: number;
  potential?: number;
  position?: string;
  divisionLevel?: number;
  contractYearsLeft?: number;
  goalsLastSeason?: number;
  assistsLastSeason?: number;
  injuryCount?: number;
  gender?: "MEN" | "WOMEN";
}

/**
 * Single smooth, continuous market-value curve (in €M) shared across
 * AgentCareerEngine, TransferMarketEngine, and WorldEvolutionEngine.
 * Guarantees monotonic OVR growth at every age and smooth aging with no cliff at 32.
 */
export function computeUnifiedMarketValueM(params: UnifiedMarketValueParams): number {
  const {
    ovr,
    age,
    potential = ovr,
    position,
    divisionLevel = 1,
    contractYearsLeft,
    goalsLastSeason = 0,
    assistsLastSeason = 0,
    injuryCount = 0,
    gender = "MEN",
  } = params;

  const safeOvr = clamp(Number.isFinite(ovr) ? ovr : 65, 40, 99);
  const safeAge = clamp(Number.isFinite(age) ? age : 25, 15, 45);
  const safePot = Math.max(safeOvr, clamp(Number.isFinite(potential) ? potential : safeOvr, 40, 99));

  // Continuous base valuation from log-space interpolation
  const baseM = Math.exp(lerpKnots(safeOvr, OVR_VALUE_LOG_KNOTS));

  // Smooth potential multiplier: never subtracts enough on OVR gain to cause a value drop
  // (at age 20, gaining +3 OVR raises baseM by ~45-60% while reducing potGap factor by only ~6-9%)
  const potGap = Math.max(0, safePot - safeOvr);
  const youthWindow = clamp((27 - safeAge) / 9, 0, 1); // 1.0 at <=18, smoothly 0.0 at >=27
  const potMult = 1.0 + Math.min(0.85, potGap * 0.032 * youthWindow);

  // Smooth age curve
  const ageMult = lerpKnots(safeAge, AGE_VALUE_KNOTS);

  // Mild division prestige scaling
  const tierFactor =
    divisionLevel <= 1 ? 1.0 : divisionLevel === 2 ? 0.72 : divisionLevel === 3 ? 0.48 : 0.30;

  // Mild position scarcity adjustment
  const posUpper = (position || "").toUpperCase();
  const posMult =
    posUpper === "ST" || posUpper === "CF" || posUpper === "LW" || posUpper === "RW" || posUpper === "CAM"
      ? 1.12
      : posUpper === "CB" || posUpper === "CDM"
        ? 1.04
        : posUpper === "GK"
          ? 0.88
          : 1.0;

  // Smooth contract-length adjustment (only when caller provides contractYearsLeft)
  let contractMult = 1.0;
  if (typeof contractYearsLeft === "number" && Number.isFinite(contractYearsLeft)) {
    contractMult = lerpKnots(clamp(contractYearsLeft, 0.5, 5), [
      [0.5, 0.58],
      [1, 0.68],
      [2, 0.88],
      [3, 1.0],
      [4, 1.08],
      [5, 1.12],
    ]);
  }

  // Modest recent output and injury adjustments
  const perfBonus = Math.min(0.28, goalsLastSeason * 0.015 + assistsLastSeason * 0.012);
  const injuryPenalty = injuryCount > 2 ? Math.max(0.78, 1 - (injuryCount - 2) * 0.06) : 1.0;

  let raw = baseM * potMult * ageMult * tierFactor * posMult * contractMult * (1 + perfBonus) * injuryPenalty;
  if (gender === "WOMEN") {
    raw *= 0.08;
  }

  const maxVal = gender === "WOMEN" ? 2.5 : 220;
  const minVal = gender === "WOMEN" ? 0.03 : 0.08;
  return Number(clamp(raw, minVal, maxVal).toFixed(2));
}

export function calculateStabilizedMarketValueM(
  ovr: number,
  age: number,
  potential: number,
  divisionLevel: number,
  gender: "MEN" | "WOMEN",
): number {
  return computeUnifiedMarketValueM({
    ovr,
    age,
    potential,
    divisionLevel,
    gender,
  });
}

export function calculateStabilizedWeeklyWageK(
  ovr: number,
  divisionLevel: number,
  gender: "MEN" | "WOMEN",
): number {
  const tierScale =
    divisionLevel === 1 ? 1.0 : divisionLevel === 2 ? 0.46 : divisionLevel === 3 ? 0.22 : 0.1;
  let wage =
    ovr >= 86
      ? 145 + (ovr - 86) * 32
      : ovr >= 79
        ? 45 + (ovr - 79) * 14
        : ovr >= 70
          ? 8 + (ovr - 70) * 4
          : 1 + Math.max(0, ovr - 55) * 0.45;
  wage *= tierScale;
  if (gender === "WOMEN") wage *= 0.12;
  return Math.max(1, Math.round(clamp(wage, 1, gender === "WOMEN" ? 45 : 420)));
}

function getOrFindClub(
  world: SharedWorldSnapshot,
  clubNameOrId: string,
  gender: "MEN" | "WOMEN",
): CanonicalClub | undefined {
  if (world.clubsById[clubNameOrId]) return world.clubsById[clubNameOrId];
  const norm = normalizeCanonicalNameKey(clubNameOrId);
  const direct = Object.values(world.clubsById).find(
    (c) => c.gender === gender && normalizeCanonicalNameKey(c.name) === norm,
  );
  if (direct) return direct;
  return Object.values(world.clubsById).find((c) => normalizeCanonicalNameKey(c.name) === norm);
}

/**
 * Atomic single-source transfer execution shared across World Sim, Agent Career, and Scout Career.
 */
export function executeCanonicalTransfer(
  world: SharedWorldSnapshot,
  args: {
    playerIdOrName: string;
    toClubIdOrName: string;
    feeM: number;
    weeklyWageK: number;
    contractYears: number;
    dealType?: CanonicalTransferRecord["dealType"];
    reason: string;
    initiatedBy: CanonicalTransferRecord["initiatedBy"];
    date?: ScoutDate;
  },
): CanonicalTransferRecord | null {
  const player =
    world.playersById[args.playerIdOrName] ||
    Object.values(world.playersById).find(
      (p) =>
        !p.isRetired &&
        normalizeCanonicalNameKey(p.name) === normalizeCanonicalNameKey(args.playerIdOrName),
    );
  if (!player || player.isRetired) return null;

  const toClub = getOrFindClub(world, args.toClubIdOrName, player.gender);
  if (!toClub || toClub.name === "Free Agent") return null;
  if (toClub.gender !== player.gender) return null; // strict gender isolation

  const fromClub = world.clubsById[player.clubId];
  const fromClubName = player.isFreeAgent ? "Free Agent" : player.clubName;
  if (fromClub && fromClub.id === toClub.id && args.dealType !== "RENEWAL") {
    return null;
  }

  const moveDate = args.date || world.currentDate;
  const dateLabel = formatDateLabel(moveDate);
  const feeM = Number(Math.max(0, args.feeM).toFixed(2));
  const weeklyWageK = Math.max(1, Math.round(args.weeklyWageK));
  const contractYears = clamp(Math.round(args.contractYears), 1, 5);
  const dealType: CanonicalTransferRecord["dealType"] =
    args.dealType || (player.isFreeAgent || feeM === 0 ? "FREE" : "PERMANENT");

  // 1) Update club squads & budgets
  if (fromClub && fromClub.id !== toClub.id && fromClub.name !== "Free Agent") {
    fromClub.squadPlayerIds = fromClub.squadPlayerIds.filter((id) => id !== player.id);
    if (feeM > 0) {
      fromClub.transferBudgetM = Number((fromClub.transferBudgetM + feeM * 0.72).toFixed(2));
    }
  }

  if (!toClub.squadPlayerIds.includes(player.id)) {
    toClub.squadPlayerIds.push(player.id);
  }
  if (feeM > 0) {
    toClub.transferBudgetM = Number(Math.max(0.1, toClub.transferBudgetM - feeM).toFixed(2));
  }

  // 2) Update canonical player state
  if (!player.isFreeAgent && fromClubName !== "Free Agent" && fromClubName !== toClub.name) {
    if (!player.previousClubs.includes(fromClubName)) {
      player.previousClubs = [fromClubName, ...player.previousClubs].slice(0, 12);
    }
  }

  player.clubId = toClub.id;
  player.clubName = toClub.name;
  player.leagueId = toClub.leagueId;
  player.league = toClub.league;
  player.country = toClub.country;
  player.region = toClub.region;
  player.divisionLevel = toClub.divisionLevel;
  player.isFreeAgent = false;
  player.weeklyWageK = weeklyWageK;
  player.contractYearsLeft = contractYears;
  player.contractExpiresYear = moveDate.year + contractYears;
  player.transferStatus = "UNTROUBLED";
  player.morale = clamp(player.morale + 10, 58, 95);
  player.unhappyReason = undefined;
  player.marketValueM = calculateStabilizedMarketValueM(
    player.ovr,
    player.age,
    player.potential,
    player.divisionLevel,
    player.gender,
  );

  const record: CanonicalTransferRecord = {
    id: `tr_${world.seasonYear}_${hashCanonicalSeed(`${player.id}_${toClub.id}_${dateLabel}_${world.transferLedger.length}`).toString(36)}`,
    seasonYear: world.seasonYear,
    date: { ...moveDate },
    dateLabel,
    playerId: player.id,
    playerName: player.name,
    position: player.position,
    age: player.age,
    gender: player.gender,
    fromClubId: fromClub?.id || "cc_free_agent",
    fromClubName,
    toClubId: toClub.id,
    toClubName: toClub.name,
    toLeague: toClub.league,
    feeM,
    weeklyWageK,
    contractYears,
    dealType,
    reason: args.reason,
    initiatedBy: args.initiatedBy,
    verificationStatus: "SIMULATED",
  };

  player.transferHistory = [record, ...player.transferHistory].slice(0, 20);
  world.transferLedger = [record, ...world.transferLedger].slice(0, 2500);

  return record;
}

/**
 * Evaluates whether a club can realistically sign a player given needs, tier, finances & morale.
 */
export function evaluateRealisticClubTransferFit(
  club: CanonicalClub,
  player: CanonicalPlayer,
): {
  feasible: boolean;
  fitScore: number;
  estimatedFeeM: number;
  offeredWageK: number;
  reason: string;
} {
  if (club.name === "Free Agent" || club.id === player.clubId) {
    return { feasible: false, fitScore: 0, estimatedFeeM: 0, offeredWageK: 0, reason: "Same club" };
  }
  if (club.gender !== player.gender) {
    return { feasible: false, fitScore: 0, estimatedFeeM: 0, offeredWageK: 0, reason: "Competition gender mismatch" };
  }

  const tierDiff = player.divisionLevel - club.divisionLevel; // positive = stepping UP
  const ovrGap = player.ovr - club.avgSquadOvr;

  // Clubs don't buy vastly below-level players, and elite stars reject weak lower-tier clubs
  if (ovrGap < -8 || ovrGap > 11) {
    return { feasible: false, fitScore: 15, estimatedFeeM: 0, offeredWageK: 0, reason: "Sporting level mismatch" };
  }
  if (tierDiff < -1 && player.ovr >= 78 && !player.isFreeAgent) {
    return { feasible: false, fitScore: 20, estimatedFeeM: 0, offeredWageK: 0, reason: "Player unwilling to drop divisions" };
  }

  const contractMult =
    player.isFreeAgent
      ? 0
      : player.contractYearsLeft <= 1
        ? 0.62
        : player.transferStatus === "AVAILABLE" || player.transferStatus === "IN_DEMAND"
          ? 0.78
          : 1.08;
  const estimatedFeeM = player.isFreeAgent
    ? 0
    : Number((player.marketValueM * contractMult).toFixed(2));

  if (estimatedFeeM > club.transferBudgetM * 1.05) {
    return { feasible: false, fitScore: 22, estimatedFeeM, offeredWageK: 0, reason: "Transfer fee exceeds club budget" };
  }

  const offeredWageK = Math.max(
    player.weeklyWageK,
    calculateStabilizedWeeklyWageK(player.ovr, club.divisionLevel, player.gender),
  );
  if (offeredWageK > club.wageBudgetK * 0.35 && club.wageBudgetK > 20) {
    return { feasible: false, fitScore: 24, estimatedFeeM, offeredWageK, reason: "Wage structure limit" };
  }

  const needsPos =
    club.weakPositions.includes(player.position) ||
    club.priorityNeeds.some((n) => n.position === player.position);

  let score = 50;
  if (needsPos) score += 24;
  if (ovrGap >= -1 && ovrGap <= 6) score += 14;
  if (player.isFreeAgent) score += 12;
  if (player.contractYearsLeft <= 1) score += 9;
  if (player.morale < 60 || player.transferStatus === "AVAILABLE" || player.transferStatus === "IN_DEMAND") score += 10;
  if (club.recruitmentPhilosophy === "YOUTH_DEVELOPMENT" && player.age <= 22) score += 12;
  if (tierDiff >= 1) score += 8;

  return {
    feasible: score >= 62,
    fitScore: clamp(score, 0, 99),
    estimatedFeeM,
    offeredWageK,
    reason: needsPos ? `Addresses ${player.position} recruitment need` : "Squad rotation & value opportunity",
  };
}

/**
 * Continuous tick evolution:
 * - Injury recovery & minor realistic new injuries
 * - Unhappiness & transfer availability shifts
 * - Realistic AI transfer window business (needs + budgets)
 * - Managerial / scouting job vacancies
 * - Rival agency portfolio competition
 */
export function evolveCanonicalWorldTick(
  world: SharedWorldSnapshot,
  prevDate: ScoutDate,
  nextDate: ScoutDate,
  options?: { excludePlayerIds?: Set<string>; deferStats?: boolean },
): {
  transfersExecuted: CanonicalTransferRecord[];
  newInjuriesCount: number;
  recoveredCount: number;
  newVacanciesCount: number;
} {
  const days = Math.max(1, approxDaysBetween(prevDate, nextDate));
  const exclude = options?.excludePlayerIds || new Set<string>();
  const transfersExecuted: CanonicalTransferRecord[] = [];
  let newInjuriesCount = 0;
  let recoveredCount = 0;
  let newVacanciesCount = 0;

  const runPlayerMaint = days >= 3 || nextDate.day % 7 === 0 || nextDate.month !== prevDate.month;
  const runWindowTransfers = isTransferWindowOpenForDate(nextDate) && (days >= 3 || nextDate.day % 3 === 0);
  const activePlayers =
    runPlayerMaint || runWindowTransfers
      ? Object.values(world.playersById).filter((p) => !p.isRetired)
      : [];

  // 1) Injuries, recovery, morale & transfer availability updates (weekly cadence during 1-day advances)
  if (runPlayerMaint) {
    const effectiveInjDays = days >= 5 ? days : 7;
    for (const p of activePlayers) {
      if (p.injuryStatus.injured) {
        const weeksDec = Math.max(1, Math.round(effectiveInjDays / 7));
        p.injuryStatus.weeksRemaining = Math.max(0, p.injuryStatus.weeksRemaining - weeksDec);
        if (p.injuryStatus.weeksRemaining === 0) {
          p.injuryStatus.injured = false;
          p.injuryStatus.type = undefined;
          p.morale = clamp(p.morale + 5, 45, 95);
          recoveredCount++;
        }
      } else if (!p.isFreeAgent && !exclude.has(p.id)) {
        const risk = (0.0012 + (p.hiddenInjuryProneness / 100) * 0.0022) * (effectiveInjDays / 7);
        const roll = seededUnit(`inj_${p.id}_${nextDate.year}_${nextDate.month}_${nextDate.day}`);
        if (roll < risk) {
          const weeks = 1 + (hashCanonicalSeed(`injdur_${p.id}_${nextDate.month}_${nextDate.day}`) % 5);
          const sev: "Minor" | "Moderate" = weeks >= 4 ? "Moderate" : "Minor";
          const types = ["Hamstring strain", "Ankle sprain", "Calf tightness", "Groin strain", "Knee knock"];
          const injType = types[hashCanonicalSeed(p.id + nextDate.day) % types.length];
          p.injuryStatus = { injured: true, type: injType, weeksRemaining: weeks };
          p.injuryHistory = [
            { date: { ...nextDate }, type: injType, weeksOut: weeks, severity: sev },
            ...p.injuryHistory,
          ].slice(0, 10);
          newInjuriesCount++;
        }
      }

      // Dynamic contract/ambition unhappiness (especially strong young players in lower divisions or expiring deals)
      if (!p.isFreeAgent && p.seasonApps >= 4 && !exclude.has(p.id)) {
        if (p.divisionLevel >= 3 && p.ovr >= 71 && p.age <= 24 && p.transferStatus === "UNTROUBLED") {
          if (seededUnit(`amb_${p.id}_${nextDate.month}`) < 0.06) {
            p.transferStatus = "AVAILABLE";
            p.morale = clamp(p.morale - 6, 40, 88);
            p.unhappyReason = "Seeking step up to higher competitive tier";
          }
        } else if (p.contractYearsLeft <= 1 && p.morale < 65 && p.transferStatus === "UNTROUBLED") {
          p.transferStatus = "AVAILABLE";
          p.unhappyReason = p.unhappyReason || "Final contract year — open to new project";
        }
      }

      // Agency expiration rollover on un-pinned players
      if (p.representationStatus !== "UNREPRESENTED" && p.representationStatus !== "PLAYER_AGENCY") {
        if ((p.agencyContractYearsLeft || 1) <= 1 && nextDate.month === 6 && prevDate.month !== 6) {
          p.representationStatus = "EXPIRING_AGENCY";
        }
      }
    }
  }

  // 2) AI Transfer Window Simulation (realistic need-based market deals)
  if (runWindowTransfers) {
    const windowDealsCap = days >= 14 ? 14 : days >= 7 ? 7 : 3;
    const clubs = Object.values(world.clubsById).filter(
      (c) => c.name !== "Free Agent" && !c.league.toLowerCase().includes("u19") && !c.league.toLowerCase().includes("u21"),
    );

    const candidatePool = activePlayers.filter(
      (p) =>
        !exclude.has(p.id) &&
        !p.injuryStatus.injured &&
        (p.isFreeAgent ||
          p.contractYearsLeft <= 1 ||
          p.transferStatus === "AVAILABLE" ||
          p.transferStatus === "IN_DEMAND" ||
          p.morale < 62),
    );

    const sampleSeed = `${nextDate.year}_${nextDate.month}_${nextDate.day}`;
    const sortedClubs = [...clubs]
      .filter((c) => c.weakPositions.length > 0 && c.transferBudgetM >= 0.15)
      .sort(
        (a, b) =>
          hashCanonicalSeed(`${sampleSeed}_${a.id}`) - hashCanonicalSeed(`${sampleSeed}_${b.id}`),
      )
      .slice(0, 36);

    for (const club of sortedClubs) {
      if (transfersExecuted.length >= windowDealsCap) break;
      const targetPos = club.weakPositions[0] || "ST";
      const candidates = candidatePool
        .filter(
          (p) =>
            p.gender === club.gender &&
            p.id !== club.id &&
            p.clubId !== club.id &&
            (p.position === targetPos || p.secondaryPositions.includes(targetPos)),
        )
        .slice(0, 24);

      let bestTarget: CanonicalPlayer | null = null;
      let bestFit: ReturnType<typeof evaluateRealisticClubTransferFit> | null = null;

      for (const cand of candidates) {
        const fit = evaluateRealisticClubTransferFit(club, cand);
        if (fit.feasible && (!bestFit || fit.fitScore > bestFit.fitScore)) {
          bestTarget = cand;
          bestFit = fit;
        }
      }

      if (bestTarget && bestFit) {
        const rec = executeCanonicalTransfer(world, {
          playerIdOrName: bestTarget.id,
          toClubIdOrName: club.id,
          feeM: bestFit.estimatedFeeM,
          weeklyWageK: bestFit.offeredWageK,
          contractYears: bestTarget.age >= 31 ? 2 : 4,
          dealType: bestTarget.isFreeAgent || bestFit.estimatedFeeM === 0 ? "FREE" : "PERMANENT",
          reason: bestFit.reason,
          initiatedBy: "WORLD_SIM",
          date: nextDate,
        });
        if (rec) transfersExecuted.push(rec);
      }
    }
  }

  // 3) Monthly managerial stability & scouting job vacancy updates
  if (nextDate.month !== prevDate.month) {
    const clubByNormName = new Map<string, CanonicalClub>();
    for (const c of Object.values(world.clubsById)) {
      clubByNormName.set(normalizeCanonicalNameKey(c.name), c);
    }
    const freshVacancies: WorldJobVacancyRecord[] = [];
    for (const [league, table] of Object.entries(world.standingsByLeague)) {
      if (table.length < 10) continue;
      for (let i = Math.max(1, table.length - 4); i < table.length; i++) {
        const row = table[i];
        if (row.played < 8) continue;
        const club = clubByNormName.get(normalizeCanonicalNameKey(row.clubName));
        if (!club || club.reputation < 62) continue;
        if (seededUnit(`vac_${club.id}_${nextDate.year}_${nextDate.month}`) < 0.25) {
          freshVacancies.push({
            id: `vac_${club.id}_${nextDate.year}_${nextDate.month}`,
            clubId: club.id,
            clubName: club.name,
            league,
            divisionLevel: club.divisionLevel,
            roleTitle:
              club.divisionLevel === 1
                ? "CHIEF_SCOUT"
                : club.divisionLevel === 2
                  ? "SENIOR_SCOUT"
                  : "TALENT_SCOUT",
            reason: `Sitting ${i + 1}th in ${league} — board restructuring recruitment department`,
            openedDate: { ...nextDate },
          });
          newVacanciesCount++;
        }
      }
    }
    if (freshVacancies.length > 0) {
      world.jobVacancies = [...freshVacancies, ...world.jobVacancies].slice(0, 28);
    }

    // Slight rival agency client churn & growth
    world.rivalAgencies = world.rivalAgencies.map((rag) => ({
      ...rag,
      clientCount: clamp(
        rag.clientCount + ((hashCanonicalSeed(`${rag.id}_${nextDate.month}_${nextDate.year}`) % 3) - 1),
        8,
        125,
      ),
    }));
  }

  if (transfersExecuted.length > 0) {
    recomputeAllClubProfilesFromSquads(world.clubsById, world.playersById);
  }
  world.updatedAt = Date.now();
  if (!options?.deferStats) {
    world.stats = recomputeWorldCoverageStats(world);
  }

  return {
    transfersExecuted,
    newInjuriesCount,
    recoveredCount,
    newVacanciesCount,
  };
}

/**
 * Full end-of-season evolution:
 * - Archives PlayerDevelopmentSnapshot into developmentHistory
 * - Ages players, progresses/declines OVR & attributes realistically
 * - Processes contract expirations -> renewals or Bosman free agency
 * - Processes veteran retirements & academy youth intakes
 * - Executes anti-inflation economic calibration
 * - Rolls competitions forward (promotions/relegations/champions/continental spots)
 */
export function evolveCanonicalWorldEndOfSeason(
  world: SharedWorldSnapshot,
  nextSeasonYear: number,
  options?: { excludeRetirementIds?: Set<string> },
): WorldEvolutionDigest {
  const completedYear = world.seasonYear;
  const completedLabel = world.seasonLabel;
  const excludeRetire = options?.excludeRetirementIds || new Set<string>();
  let retirementsCount = 0;
  let youthIntakeCount = 0;

  // Prune previously retired non-agency players to prevent unbounded world snapshot growth over multi-season sims
  for (const [pid, existing] of Object.entries(world.playersById)) {
    if (existing.isRetired && existing.representationStatus !== "PLAYER_AGENCY") {
      delete world.playersById[pid];
      if (world.playerIdByDedupeKey && existing.dedupeKey) {
        delete world.playerIdByDedupeKey[existing.dedupeKey];
      }
    }
  }

  const activePlayers = Object.values(world.playersById).filter((p) => !p.isRetired);

  for (const p of activePlayers) {
    // 1) Archive completed season snapshot before resetting season counters
    p.developmentHistory = [
      {
        seasonYear: completedYear,
        seasonLabel: completedLabel,
        clubId: p.clubId,
        clubName: p.isFreeAgent ? "Free Agent" : p.clubName,
        league: p.league,
        age: p.age,
        ovr: p.ovr,
        marketValueM: p.marketValueM,
        apps: p.seasonApps,
        goals: p.seasonGoals,
        assists: p.seasonAssists,
        avgRating: p.avgMatchRating,
        verificationStatus: "SIMULATED" as const,
      },
      ...p.developmentHistory,
    ].slice(0, 18);

    // 2) Age + development / decline curve
    p.age += 1;
    const perfFactor = p.seasonApps >= 15 && p.avgMatchRating >= 7.0 ? 1 : 0;

    if (p.age <= 21 && p.ovr < p.potential) {
      const gap = p.potential - p.ovr;
      const growth = clamp(
        1 + (gap >= 10 ? 1 : 0) + (p.seasonApps >= 12 ? 1 : 0) + perfFactor,
        1,
        Math.min(4, gap),
      );
      p.ovr = clamp(p.ovr + growth, 45, 95);
      p.attributes.composure = clamp(p.attributes.composure + growth, 35, 97);
      p.attributes.decisionMaking = clamp(p.attributes.decisionMaking + growth, 35, 97);
      p.attributes.passing = clamp(p.attributes.passing + Math.max(1, growth - 1), 35, 97);
      p.attributes.finishing = clamp(p.attributes.finishing + (["ST", "LW", "RW", "CAM"].includes(p.position) ? growth : 0), 25, 97);
    } else if (p.age <= 26 && p.ovr < p.potential) {
      const gap = p.potential - p.ovr;
      const growth = p.seasonApps >= 10 ? Math.min(2, gap) : Math.min(1, gap);
      p.ovr = clamp(p.ovr + growth, 45, 95);
    } else if (p.age >= 31) {
      const decline = p.age >= 35 ? 2 : seededUnit(`dec_${p.id}_${nextSeasonYear}`) < 0.65 ? 1 : 0;
      p.ovr = clamp(p.ovr - decline, 44, 92);
      p.attributes.pace = clamp(p.attributes.pace - decline * 2, 32, 95);
      p.attributes.acceleration = clamp(p.attributes.acceleration - decline * 2, 32, 95);
      p.attributes.stamina = clamp(p.attributes.stamina - decline, 35, 95);
    }

    // 3) National team progression
    if (!p.isRetired && p.ovr >= 78 && seededUnit(`nt_${p.id}_${nextSeasonYear}`) < 0.72) {
      const newCaps = 3 + (hashCanonicalSeed(`ntc_${p.id}_${nextSeasonYear}`) % 7);
      p.nationalTeam.caps += newCaps;
      if (["ST", "LW", "RW", "CAM"].includes(p.position)) {
        p.nationalTeam.goals += hashCanonicalSeed(`ntg_${p.id}_${nextSeasonYear}`) % 4;
      }
      p.nationalTeam.callUpStatus = p.ovr >= 82 ? "REGULAR_STARTER" : "SQUAD_ROTATION";
    }

    // 4) Veteran retirement check
    const retireProb =
      p.age >= 40 ? 0.85 : p.age >= 37 ? 0.55 : p.age >= 35 ? 0.28 : 0;
    if (
      retireProb > 0 &&
      !excludeRetire.has(p.id) &&
      seededUnit(`ret_${p.id}_${nextSeasonYear}`) < retireProb
    ) {
      p.isRetired = true;
      const club = world.clubsById[p.clubId];
      if (club) {
        club.squadPlayerIds = club.squadPlayerIds.filter((id) => id !== p.id);
      }
      retirementsCount++;
      continue;
    }

    // 5) Contract expiration & renewals vs Bosman free agency
    if (!p.isFreeAgent) {
      p.contractYearsLeft = Math.max(0, p.contractYearsLeft - 1);
      if (p.contractYearsLeft === 0) {
        const club = world.clubsById[p.clubId];
        const wantsStay =
          p.morale >= 64 &&
          club &&
          p.ovr >= club.avgSquadOvr - 4 &&
          p.age <= 33 &&
          seededUnit(`ren_${p.id}_${nextSeasonYear}`) < 0.62;

        if (wantsStay && club) {
          const extYears = p.age >= 30 ? 2 : 3;
          p.contractYearsLeft = extYears;
          p.contractExpiresYear = nextSeasonYear + extYears;
          p.weeklyWageK = calculateStabilizedWeeklyWageK(p.ovr, club.divisionLevel, p.gender);
        } else {
          if (club && !p.previousClubs.includes(club.name)) {
            p.previousClubs = [club.name, ...p.previousClubs].slice(0, 12);
          }
          if (club) {
            club.squadPlayerIds = club.squadPlayerIds.filter((id) => id !== p.id);
          }
          p.isFreeAgent = true;
          p.clubId = "cc_free_agent";
          p.clubName = "Free Agent";
          p.transferStatus = "AVAILABLE";
          p.weeklyWageK = calculateStabilizedWeeklyWageK(p.ovr, p.divisionLevel, p.gender);
        }
      }
    }

    if (p.agencyContractYearsLeft && p.agencyContractYearsLeft > 0) {
      p.agencyContractYearsLeft -= 1;
      if (p.agencyContractYearsLeft === 0 && p.representationStatus !== "PLAYER_AGENCY") {
        p.representationStatus = "UNREPRESENTED";
        p.currentAgencyName = undefined;
      }
    }

    // 6) Anti-inflation market value & wage calibration + reset season counters
    p.marketValueM = calculateStabilizedMarketValueM(
      p.ovr,
      p.age,
      p.potential,
      p.divisionLevel,
      p.gender,
    );
    if (!p.isFreeAgent) {
      p.weeklyWageK = Math.round(
        p.weeklyWageK * 0.55 +
          calculateStabilizedWeeklyWageK(p.ovr, p.divisionLevel, p.gender) * 0.45,
      );
    }

    p.seasonApps = 0;
    p.seasonGoals = 0;
    p.seasonAssists = 0;
    p.seasonCleanSheets = 0;
    p.seasonMinutes = 0;
    p.seasonXG = 0;
    p.seasonXA = 0;
    p.seasonShots = 0;
    p.seasonKeyPasses = 0;
    p.seasonTackles = 0;
    p.seasonInterceptions = 0;
    p.seasonDribbles = 0;
    p.recentMatchLog = [];
    p.form = 6.7;
  }

  // 7) Academy Youth Intake across clubs needing young blood (tagged SIMULATED)
  const positions = ["GK", "CB", "LB", "RB", "CDM", "CM", "CAM", "LW", "RW", "ST"];
  const allClubs = Object.values(world.clubsById).filter((c) => c.name !== "Free Agent");

  for (const club of allClubs) {
    const activeSquadCount = club.squadPlayerIds.filter(
      (id) => world.playersById[id] && !world.playersById[id].isRetired,
    ).length;

    const shouldSpawn =
      activeSquadCount < 14 ||
      seededUnit(`intake_${club.id}_${nextSeasonYear}`) < (club.youthAcademyRating >= 75 ? 0.42 : 0.2);

    if (!shouldSpawn) continue;

    const spawnCount = activeSquadCount < 12 ? 2 : 1;
    for (let s = 0; s < spawnCount; s++) {
      const seed = `${club.id}_${nextSeasonYear}_yi_${s}`;
      const pos = club.weakPositions[s] || positions[hashCanonicalSeed(seed) % positions.length];
      const age = 16 + (hashCanonicalSeed(`${seed}_a`) % 2);
      const birthYear = nextSeasonYear - age;
      const baseOvr = clamp(Math.round(48 + (club.reputation - 50) * 0.25 + (hashCanonicalSeed(`${seed}_o`) % 7)), 48, 68);
      const pot = clamp(
        baseOvr + 12 + Math.round((club.youthAcademyRating - 60) * 0.25) + (hashCanonicalSeed(`${seed}_p`) % 10),
        64,
        92,
      );
      const nameFirstMen = ["Lucas", "Noah", "Hugo", "Mateo", "Callum", "Ethan", "Youssef", "Kenji", "Tiago", "Luka"];
      const nameFirstWomen = ["Clara", "Emma", "Inés", "Hannah", "Sofia", "Maya", "Lina", "Chloé", "Freya", "Yuna"];
      const nameLast = ["Silva", "Carter", "Moreau", "Keller", "Reyes", "Novak", "Diallo", "Tanaka", "Costa", "Jensen"];
      const fPool = club.gender === "WOMEN" ? nameFirstWomen : nameFirstMen;
      const name = `${fPool[hashCanonicalSeed(`${seed}_fn`) % fPool.length]} ${nameLast[hashCanonicalSeed(`${seed}_ln`) % nameLast.length]} (${nextSeasonYear % 100})`;
      const id = makeCanonicalPlayerId(name, birthYear, club.gender);
      const dedupeKey = `${normalizeCanonicalNameKey(name)}_${birthYear}_${club.gender}`;

      if (world.playersById[id]) continue;

      const youthHeight = club.gender === "WOMEN" ? 169 : 178;
      const style = pos === "GK" ? "Sweeper Keeper" : pos === "ST" ? "Poacher" : "Box-to-Box";
      const attrs = buildAttributesForPlayer(baseOvr, pos, style, age, youthHeight, "Ambitious", seed);
      const valM = calculateStabilizedMarketValueM(baseOvr, age, pot, club.divisionLevel, club.gender);
      const wageK = calculateStabilizedWeeklyWageK(baseOvr, club.divisionLevel, club.gender);

      const youthPlayer: CanonicalPlayer = {
        id,
        dedupeKey,
        name,
        birthYear,
        age,
        nationality: club.country === "International" ? "England" : club.country,
        position: pos,
        secondaryPositions: [],
        gender: club.gender,
        clubId: club.id,
        clubName: club.name,
        leagueId: club.leagueId,
        league: club.league,
        country: club.country,
        region: club.region,
        divisionLevel: club.divisionLevel,
        isFreeAgent: false,
        previousClubs: [],
        ovr: baseOvr,
        potential: pot,
        attributes: attrs,
        playingStyle: style,
        personality: "Ambitious",
        characteristics: derivePlayerCharacteristics(pos, attrs, style, "Ambitious", youthHeight),
        height: youthHeight,
        preferredFoot: hashCanonicalSeed(seed) % 4 === 0 ? "Left" : "Right",
        marketValueM: valM,
        weeklyWageK: wageK,
        contractYearsLeft: 3,
        contractExpiresYear: nextSeasonYear + 3,
        transferStatus: "UNTROUBLED",
        morale: 78,
        representationStatus: "UNREPRESENTED",
        injuryStatus: { injured: false, weeksRemaining: 0 },
        injuryHistory: [],
        careerAppearances: 0,
        careerGoals: 0,
        careerAssists: 0,
        seasonApps: 0,
        seasonGoals: 0,
        seasonAssists: 0,
        seasonCleanSheets: 0,
        seasonMinutes: 0,
        seasonXG: 0,
        seasonXA: 0,
        seasonShots: 0,
        seasonKeyPasses: 0,
        seasonTackles: 0,
        seasonInterceptions: 0,
        seasonDribbles: 0,
        seasonPassAccuracy: 74,
        seasonDuelsWonPct: 50,
        avgMatchRating: 6.6,
        form: 6.6,
        recentMatchLog: [],
        developmentHistory: [],
        transferHistory: [],
        nationalTeam: {
          nation: club.country === "International" ? "England" : club.country,
          caps: 0,
          goals: 0,
          youthCaps: pot >= 82 ? 2 : 0,
          callUpStatus: pot >= 82 ? "YOUTH_NT" : "NONE",
        },
        hiddenConsistency: 54 + (hashCanonicalSeed(`${seed}_c`) % 30),
        hiddenBigMatch: 54 + (hashCanonicalSeed(`${seed}_bm`) % 32),
        hiddenInjuryProneness: 16 + (hashCanonicalSeed(`${seed}_ip`) % 34),
        isGenerated: true,
        intakeYear: nextSeasonYear,
        provenance: {
          source: `Generated Youth Intake ${nextSeasonYear}`,
          lastVerifiedDate: `${nextSeasonYear}-07-01`,
          completenessPct: 100,
          verificationStatus: "SIMULATED",
          notes: "Simulated academy intake prospect generated during world evolution.",
        },
      };

      world.playersById[id] = youthPlayer;
      if (world.playerIdByDedupeKey) world.playerIdByDedupeKey[dedupeKey] = id;
      club.squadPlayerIds.push(id);
      youthIntakeCount++;
    }

    // 8) Anti-inflation budget anchor on every club so finances stay realistic over 5-10+ seasons
    const baseBudget =
      club.divisionLevel === 1
        ? club.reputation >= 84
          ? 72
          : club.reputation >= 74
            ? 32
            : 14
        : club.divisionLevel === 2
          ? 5.5
          : club.divisionLevel === 3
            ? 1.8
            : 0.45;
    const adjustedBudget = club.gender === "WOMEN" ? baseBudget * 0.08 : baseBudget;
    club.transferBudgetM = Number(
      clamp(club.transferBudgetM * 0.45 + adjustedBudget * 0.55, 0.08, club.gender === "WOMEN" ? 4.5 : 185).toFixed(2),
    );
  }

  // Recompute squad averages & recruitment needs
  recomputeAllClubProfilesFromSquads(world.clubsById, world.playersById);

  // Roll competitions, champions, promotions/relegations & schedule next season
  const digest = rolloverWorldCompetitionsSeason(world, nextSeasonYear, {
    retirementsCount,
    youthIntakeCount,
    transfersCount: world.transferLedger.filter((t) => t.seasonYear === completedYear).length,
  });

  world.currentDate = { year: nextSeasonYear, month: 7, day: 1 };
  world.updatedAt = Date.now();
  world.stats = recomputeWorldCoverageStats(world);

  return digest;
}
