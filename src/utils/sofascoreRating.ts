export interface SofascoreSubRatings {
  attacking: number; // 3.0 - 10.0
  creativity: number; // 3.0 - 10.0
  passing: number; // 3.0 - 10.0
  defending: number; // 3.0 - 10.0
  discipline: number; // 3.0 - 10.0
}

export interface SofascoreSeasonEvaluation {
  averageRating: number;
  highestMatchRating: number;
  perfectTenMatches: number;
  ninePlusMatches: number;
  eightPlusMatches: number;
  motms: number;
  subRatings: SofascoreSubRatings;
}

export interface SofascoreBadgeStyle {
  bgSolid: string;
  bgSoft: string;
  textSolid: string;
  textColor: string;
  borderColor: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
  glowClass?: string;
  label: string;
  hex: string;
  tierLabel: string;
  isPerfectTen: boolean;
}

/**
 * Returns official Sofascore color tokens and tier label for any match or season rating (3.0 - 10.0).
 * - 9.00 - 10.0: Sofascore Purple/Indigo (with Gold Star accent at 10.0)
 * - 8.00 - 8.99: Sofascore Blue/Cyan
 * - 7.00 - 7.99: Sofascore Green/Emerald
 * - 6.50 - 6.99: Sofascore Orange/Amber (6.50 is the starting match baseline)
 * - < 6.50: Sofascore Red/Rose
 */
export function getSofascoreBadgeStyle(rating: number): SofascoreBadgeStyle {
  const r = Number.isFinite(rating) ? rating : 6.5;
  if (r >= 9.95) {
    return {
      bgSolid: "bg-[#4f46e5] text-white border-[#fbbf24]",
      bgSoft: "bg-indigo-500/20 text-indigo-500 border-amber-400/60",
      textSolid: "text-white",
      textColor: "text-indigo-500",
      borderColor: "border-amber-400/70",
      bgClass: "bg-[#4f46e5]",
      textClass: "text-white",
      borderClass: "border-[#fbbf24]",
      glowClass: "ring-1 ring-amber-400/60 shadow-sm",
      label: "Perfect 10",
      hex: "#4f46e5",
      tierLabel: "Perfect 10",
      isPerfectTen: true,
    };
  }
  if (r >= 9.0) {
    return {
      bgSolid: "bg-[#5851d8] text-white border-[#7c76eb]",
      bgSoft: "bg-indigo-500/15 text-indigo-500 border-indigo-500/35",
      textSolid: "text-white",
      textColor: "text-indigo-500",
      borderColor: "border-indigo-500/40",
      bgClass: "bg-[#5851d8]",
      textClass: "text-white",
      borderClass: "border-[#7c76eb]",
      glowClass: "shadow-sm",
      label: "Masterclass",
      hex: "#5851d8",
      tierLabel: "Masterclass",
      isPerfectTen: false,
    };
  }
  if (r >= 8.0) {
    return {
      bgSolid: "bg-[#0080ff] text-white border-[#389bff]",
      bgSoft: "bg-sky-500/15 text-sky-500 border-sky-500/35",
      textSolid: "text-white",
      textColor: "text-sky-500",
      borderColor: "border-sky-500/40",
      bgClass: "bg-[#0080ff]",
      textClass: "text-white",
      borderClass: "border-[#389bff]",
      label: "World Class",
      hex: "#0080ff",
      tierLabel: "World Class",
      isPerfectTen: false,
    };
  }
  if (r >= 7.0) {
    return {
      bgSolid: "bg-[#16a34a] text-white border-[#22c55e]",
      bgSoft: "bg-emerald-500/15 text-emerald-600 border-emerald-500/35",
      textSolid: "text-white",
      textColor: "text-emerald-600",
      borderColor: "border-emerald-500/40",
      bgClass: "bg-[#16a34a]",
      textClass: "text-white",
      borderClass: "border-[#22c55e]",
      label: "Good",
      hex: "#16a34a",
      tierLabel: "Good",
      isPerfectTen: false,
    };
  }
  if (r >= 6.5) {
    return {
      bgSolid: "bg-[#d97706] text-white border-[#f59e0b]",
      bgSoft: "bg-amber-500/15 text-amber-600 border-amber-500/35",
      textSolid: "text-white",
      textColor: "text-amber-600",
      borderColor: "border-amber-500/40",
      bgClass: "bg-[#d97706]",
      textClass: "text-white",
      borderClass: "border-[#f59e0b]",
      label: "Average",
      hex: "#d97706",
      tierLabel: "Average",
      isPerfectTen: false,
    };
  }
  return {
    bgSolid: "bg-[#dc2626] text-white border-[#ef4444]",
    bgSoft: "bg-rose-500/15 text-rose-600 border-rose-500/35",
    textSolid: "text-white",
    textColor: "text-rose-600",
    borderColor: "border-rose-500/40",
    bgClass: "bg-[#dc2626]",
    textClass: "text-white",
    borderClass: "border-[#ef4444]",
    label: "Poor",
    hex: "#dc2626",
    tierLabel: "Poor",
    isPerfectTen: false,
  };
}

export function formatSofascoreRating(rating: number, decimals: 1 | 2 = 2): string {
  const r = Number.isFinite(rating) ? Math.min(10.0, Math.max(3.0, rating)) : 6.5;
  if (r >= 9.98) return "10.0";
  return r.toFixed(decimals);
}

/**
 * Calculates an authentic Sofascore season rating (6.50 baseline, 3.0–10.0 scale)
 * weighted by per-90 statistical contributions, position, efficiency, and team success,
 * along with sub-ratings, peak match rating, and 10.0 perfect-match counts.
 */
export function calculateSofascoreSeasonRating(params: {
  position: string;
  ovr: number;
  matches: number;
  starts?: number;
  minutesPlayed?: number;
  goals: number;
  assists: number;
  xG?: number;
  xA?: number;
  shots?: number;
  shotsOnTarget?: number;
  keyPassesPerMatch?: number;
  keyPasses?: number;
  bigChancesCreated?: number;
  passes?: number;
  completedPasses?: number;
  dribblesPerMatch?: number;
  dribbles?: number;
  completedDribbles?: number;
  passAccuracy: number;
  tacklesPerMatch?: number;
  tackles?: number;
  tacklesWon?: number;
  interceptionsPerMatch?: number;
  interceptions?: number;
  clearances?: number;
  recoveries?: number;
  duels?: number;
  duelsWon?: number;
  cleanSheets: number;
  savesPerMatch?: number;
  saves?: number;
  savePercentage?: number;
  yellowCards?: number;
  redCards?: number;
  foulsPerMatch?: number;
  fouls?: number;
  motms?: number;
  wonMajorTrophy?: boolean;
  isGodModeSeason?: boolean;
  archetypeRatingBonus?: number;
  archetypeBonus?: number;
}): SofascoreSeasonEvaluation {
  const pos = (params.position || "ST").toUpperCase();
  const matches = Math.max(1, params.matches);
  const nineties = params.minutesPlayed
    ? Math.max(1, params.minutesPlayed / 90)
    : Math.max(1, matches * 0.92);

  const goalsPer90 = params.goals / nineties;
  const assistsPer90 = params.assists / nineties;
  const kpPer90 = params.keyPassesPerMatch ?? (params.keyPasses !== undefined ? params.keyPasses / matches : 1.2);
  const dribPer90 = params.dribblesPerMatch ?? (params.dribbles !== undefined ? params.dribbles / matches : 1.5);
  const tklPer90 = params.tacklesPerMatch ?? (params.tackles !== undefined ? params.tackles / matches : 1.2);
  const intPer90 = params.interceptionsPerMatch ?? (params.interceptions !== undefined ? params.interceptions / matches : 0.9);
  const csRate = Math.min(1, Math.max(0, params.cleanSheets / matches));
  const passAcc = Math.min(98, Math.max(45, params.passAccuracy || 78));
  const savesPer90 = params.savesPerMatch ?? (params.saves !== undefined ? params.saves / matches : 0);
  const savePct = params.savePercentage || 72;

  // xG & xA clinical efficiency delta
  const expectedG = params.xG ?? params.goals * 0.92;
  const expectedA = params.xA ?? params.assists * 0.90;
  const xgOverperfPer90 = (params.goals - expectedG) / nineties;
  const xaOverperfPer90 = (params.assists - expectedA) / nineties;

  // 1. Official Sofascore 6.50 Starting Match Baseline + Technical Floor from OVR
  // In Sofascore, every player starts at 6.50. High-OVR players complete more progressive actions,
  // win a higher share of ground/aerial duels, and retain possession more reliably.
  const baseLine = 6.50;
  const technicalConsistencyLift = Math.max(-0.35, Math.min(0.48, (params.ovr - 72) * 0.021));

  let posImpact = 0;

  if (["ST", "CF", "STRIKER"].includes(pos)) {
    posImpact += goalsPer90 * 1.12;
    posImpact += assistsPer90 * 0.68;
    posImpact += kpPer90 * 0.14;
    posImpact += dribPer90 * 0.12;
    posImpact += Math.max(-0.12, Math.min(0.18, xgOverperfPer90 * 0.35));
    posImpact += (passAcc - 74) * 0.006;
    // Penalty for blanking in many games if low G+A
    if (goalsPer90 + assistsPer90 < 0.32) {
      posImpact -= (0.32 - (goalsPer90 + assistsPer90)) * 0.45;
    }
  } else if (["LW", "RW", "WING"].includes(pos)) {
    posImpact += goalsPer90 * 1.05;
    posImpact += assistsPer90 * 0.78;
    posImpact += kpPer90 * 0.18;
    posImpact += dribPer90 * 0.16;
    posImpact += Math.max(-0.10, Math.min(0.16, (xgOverperfPer90 + xaOverperfPer90) * 0.28));
    posImpact += (passAcc - 76) * 0.006;
    posImpact += tklPer90 * 0.05;
  } else if (["CAM", "AM"].includes(pos)) {
    posImpact += goalsPer90 * 0.98;
    posImpact += assistsPer90 * 0.85;
    posImpact += kpPer90 * 0.22;
    posImpact += dribPer90 * 0.14;
    posImpact += (passAcc - 78) * 0.008;
    posImpact += tklPer90 * 0.06;
  } else if (["CM", "LM", "RM"].includes(pos)) {
    posImpact += goalsPer90 * 0.92;
    posImpact += assistsPer90 * 0.80;
    posImpact += kpPer90 * 0.20;
    posImpact += dribPer90 * 0.12;
    posImpact += tklPer90 * 0.14;
    posImpact += intPer90 * 0.14;
    posImpact += (passAcc - 80) * 0.011;
  } else if (["CDM", "DM"].includes(pos)) {
    posImpact += tklPer90 * 0.20;
    posImpact += intPer90 * 0.22;
    posImpact += (passAcc - 82) * 0.014;
    posImpact += csRate * 0.36;
    posImpact += kpPer90 * 0.14;
    posImpact += goalsPer90 * 0.75;
    posImpact += assistsPer90 * 0.65;
    posImpact += dribPer90 * 0.08;
  } else if (["LB", "RB", "LWB", "RWB", "FB"].includes(pos)) {
    posImpact += tklPer90 * 0.16;
    posImpact += intPer90 * 0.16;
    posImpact += csRate * 0.42;
    posImpact += assistsPer90 * 0.78;
    posImpact += kpPer90 * 0.18;
    posImpact += dribPer90 * 0.11;
    posImpact += goalsPer90 * 0.75;
    posImpact += (passAcc - 78) * 0.009;
  } else if (pos === "CB") {
    posImpact += tklPer90 * 0.19;
    posImpact += intPer90 * 0.22;
    posImpact += csRate * 0.54;
    posImpact += (passAcc - 83) * 0.012;
    posImpact += goalsPer90 * 0.80;
    posImpact += assistsPer90 * 0.55;
  } else if (pos === "GK") {
    posImpact += csRate * 0.62;
    posImpact += savesPer90 * 0.15;
    posImpact += (savePct - 70) * 0.018;
    posImpact += (passAcc - 68) * 0.006;
  } else {
    posImpact += goalsPer90 * 0.85 + assistsPer90 * 0.70 + kpPer90 * 0.15 + tklPer90 * 0.12;
  }

  // Discipline & turnover adjustments
  const yellowRate = (params.yellowCards || 0) / matches;
  const redRate = (params.redCards || 0) / matches;
  const disciplinePenalty = yellowRate * 0.12 + redRate * 0.65;

  const trophyBoost = params.wonMajorTrophy ? 0.06 : 0;
  const archBoost = (params.archetypeRatingBonus ?? params.archetypeBonus ?? 0) * 0.35;

  let rawAvg = baseLine + technicalConsistencyLift + posImpact + trophyBoost + archBoost - disciplinePenalty;

  // Smooth progressive curve above 8.20 (Sofascore season averages above 8.40 are historic Messi/CR7/Rodri/Maradona campaigns)
  if (rawAvg > 8.25) {
    const excess = rawAvg - 8.25;
    const dampFactor = params.isGodModeSeason || params.ovr >= 94 ? 0.48 : params.ovr >= 90 ? 0.36 : 0.24;
    rawAvg = 8.25 + excess * dampFactor;
  }

  const maxAllowedAvg =
    params.isGodModeSeason || params.ovr >= 95
      ? 9.15
      : params.ovr >= 91
        ? 8.82
        : params.ovr >= 86
          ? 8.48
          : params.ovr >= 80
            ? 8.15
            : 7.82;

  const averageRating = Number(Math.min(maxAllowedAvg, Math.max(5.65, rawAvg)).toFixed(2));

  // Sub-ratings (3.0 - 10.0 Sofascore radar scale)
  const clampSub = (v: number) => Number(Math.min(9.9, Math.max(4.5, v)).toFixed(1));
  const attackingSub = clampSub(
    pos === "GK"
      ? 5.0
      : ["CB", "CDM", "DM"].includes(pos)
        ? 6.0 + goalsPer90 * 3.2 + (params.ovr - 72) * 0.04
        : 6.4 + goalsPer90 * 2.4 + xgOverperfPer90 * 0.8 + (params.ovr - 75) * 0.05
  );
  const creativitySub = clampSub(
    pos === "GK"
      ? 5.5 + (passAcc - 65) * 0.05
      : 6.3 + assistsPer90 * 2.6 + kpPer90 * 0.55 + dribPer90 * 0.28 + (params.ovr - 75) * 0.04
  );
  const passingSub = clampSub(6.2 + (passAcc - 72) * 0.11 + kpPer90 * 0.22 + (params.ovr - 75) * 0.03);
  const defendingSub = clampSub(
    pos === "GK"
      ? 6.5 + csRate * 2.2 + savesPer90 * 0.35 + (savePct - 70) * 0.06
      : ["CB", "LB", "RB", "LWB", "RWB", "CDM", "DM"].includes(pos)
        ? 6.5 + tklPer90 * 0.45 + intPer90 * 0.52 + csRate * 1.6 + (params.ovr - 75) * 0.05
        : 5.8 + tklPer90 * 0.55 + intPer90 * 0.55
  );
  const disciplineSub = clampSub(8.4 - yellowRate * 2.8 - redRate * 8.5);

  // Peak Match Rating & 10.0 Perfect Match Counter
  const gaTotal = params.goals + params.assists;
  let perfectTenMatches = 0;
  if (averageRating >= 8.55 || gaTotal >= 45 || params.isGodModeSeason) {
    perfectTenMatches = Math.min(
      Math.max(1, Math.floor(matches * 0.18)),
      Math.max(1, Math.round((averageRating - 8.15) * 6 + (gaTotal >= 40 ? 2 : 0)))
    );
  } else if (averageRating >= 7.85 || gaTotal >= 28 || (pos === "GK" && params.cleanSheets >= 18)) {
    perfectTenMatches = Math.max(0, Math.round((averageRating - 7.70) * 3.2));
  } else if (averageRating >= 7.45 && (params.goals >= 15 || params.assists >= 12 || params.cleanSheets >= 14)) {
    perfectTenMatches = Math.random() < 0.45 ? 1 : 0;
  }

  const ninePlusMatches = Math.min(
    matches,
    perfectTenMatches +
      Math.max(
        0,
        Math.round(
          matches *
            Math.max(
              0,
              (averageRating - 7.15) * 0.22 + (gaTotal / Math.max(10, matches)) * 0.08
            )
        )
      )
  );

  const eightPlusMatches = Math.min(
    matches,
    Math.max(
      ninePlusMatches,
      Math.round(matches * Math.max(0.05, (averageRating - 6.75) * 0.42))
    )
  );

  const highestMatchRating =
    perfectTenMatches > 0
      ? 10.0
      : Number(
          Math.min(
            9.9,
            Math.max(
              averageRating + 0.6,
              averageRating + 1.15 + (gaTotal / Math.max(15, matches)) * 0.35
            )
          ).toFixed(1)
        );

  const motms = Math.min(
    matches,
    Math.max(
      perfectTenMatches,
      Math.round(
        ninePlusMatches * 0.82 +
          Math.max(0, eightPlusMatches - ninePlusMatches) * 0.38
      )
    )
  );

  return {
    averageRating,
    highestMatchRating,
    perfectTenMatches,
    ninePlusMatches,
    eightPlusMatches,
    motms,
    subRatings: {
      attacking: attackingSub,
      creativity: creativitySub,
      passing: passingSub,
      defending: defendingSub,
      discipline: disciplineSub,
    },
  };
}
