import { SeasonResult } from "../types";

export interface GoatPillarItem {
  id: "trophies" | "awards" | "peak" | "stats" | "longevity";
  label: string;
  shortLabel: string;
  score: number;
  maxBenchmark: number;
  summary: string;
  details: string[];
}

export interface GoatScoreBreakdown {
  totalScore: number;
  positionGroup: "ATTACKER" | "MIDFIELDER" | "DEFENDER" | "GOALKEEPER";
  pillars: {
    trophies: GoatPillarItem;
    awards: GoatPillarItem;
    peak: GoatPillarItem;
    stats: GoatPillarItem;
    longevity: GoatPillarItem;
  };
  pillarList: GoatPillarItem[];
}

export interface GoatStatsInput {
  totalGoals: number;
  totalAssists: number;
  totalMatches: number;
  ballonDors: number;
  ucls: number;
  leagues: number;
  worldCups: number;
  averageRating: number;
  totalSaves?: number;
  goldenBoots?: number;
  europeanGoldenShoes?: number;
  recordsBroken: string[];
}

export const calculateGoatBreakdown = (
  player: {
    position?: string;
    chemistryScore?: number;
    ovr?: number;
    careerSeasons?: SeasonResult[];
  },
  stats: GoatStatsInput,
  seasonsOverride?: SeasonResult[],
): GoatScoreBreakdown => {
  const pos = (player.position || "ST").toUpperCase();
  const isGK = pos === "GK";
  const isDefender = ["CB", "LB", "RB", "LWB", "RWB"].includes(pos);
  const isMidfielder = ["CDM", "CM", "CAM", "LM", "RM"].includes(pos);

  const positionGroup: GoatScoreBreakdown["positionGroup"] = isGK
    ? "GOALKEEPER"
    : isDefender
      ? "DEFENDER"
      : isMidfielder
        ? "MIDFIELDER"
        : "ATTACKER";

  const rawSeasons = seasonsOverride || player.careerSeasons || [];
  const seasons = rawSeasons.filter((s) => s.club !== "Past Career Summary");

  // --- 1. MAJOR TROPHIES PILLAR ---
  const isLowerDivisionTrophy = (t: string): boolean =>
    /\b(ligue 2|2\.\s*bundesliga|3\.\s*liga|serie b|serie c|championship|league one|league two|segunda|primera federaci|eerste divisie|championnat national|second division|third division|fourth division|national league|promotion|youth|u19|u21|u23|reserve|b-team|liga 2|superettan|obos)\b/i.test(
      t,
    );

  const isClubCompetition = (t: string): boolean =>
    /champion clubs|europa|conference|champions league|champions cup|super cup|cup winners|intercontinental|club world|libertadores|sudamericana|copa del rey|fa cup|dfb-pokal|coppa italia|coupe de france|troph[eé]e|community shield/i.test(
      t,
    );

  const isUefaChampionsLeague = (t: string): boolean =>
    !/\b(caf|afc|concacaf|ofc)\b/i.test(t) &&
    /\b(uefa\s+)?champions league\b|european champion clubs'?\s*cup|^european cup$/i.test(
      t.trim(),
    );

  const isOtherContinentalClubTop = (t: string): boolean =>
    /\b(caf|afc|concacaf|ofc)\b.*(champions|cup)|copa libertadores|african cup of champions clubs|asian club championship/i.test(
      t,
    ) && !/\btwo\b/i.test(t);

  const isContinentalInternational = (t: string): boolean => {
    if (isClubCompetition(t)) return false;
    return /\b(uefa\s+euro|euro(\s+\d{4})?|european championship|copa am[eé]rica|south american championship|afcon|africa cup of nations|afc asian cup|asian cup|concacaf gold cup|gold cup|nations league)\b/i.test(
      t,
    );
  };

  const continentalIntCount = seasons.reduce(
    (acc, s) =>
      acc + (s.trophies || []).filter((t) => isContinentalInternational(t)).length,
    0,
  );

  const effectiveUcls =
    seasons.length > 0
      ? seasons.reduce(
          (acc, s) =>
            acc + (s.trophies || []).filter((t) => isUefaChampionsLeague(t)).length,
          0,
        )
      : stats.ucls;

  const otherContinentalClubCount = seasons.reduce(
    (acc, s) =>
      acc + (s.trophies || []).filter((t) => isOtherContinentalClubTop(t)).length,
    0,
  );

  const topFlightLeaguesCount =
    seasons.length > 0
      ? seasons.reduce(
          (acc, s) =>
            acc +
            (s.trophies || []).filter(
              (t) =>
                !isLowerDivisionTrophy(t) &&
                !isClubCompetition(t) &&
                /title|scudetto/i.test(t),
            ).length,
          0,
        )
      : stats.leagues;

  const secondaryClubTrophies = seasons.reduce(
    (acc, s) =>
      acc +
      (s.trophies || []).filter(
        (t) =>
          !/world cup/i.test(t) &&
          !isContinentalInternational(t) &&
          !isUefaChampionsLeague(t) &&
          !isOtherContinentalClubTop(t) &&
          !(
            !isLowerDivisionTrophy(t) &&
            !isClubCompetition(t) &&
            /title|scudetto/i.test(t)
          ),
      ).length,
    0,
  );

  const hasGrandSlam =
    stats.worldCups >= 1 && effectiveUcls >= 1 && topFlightLeaguesCount >= 1;
  const trebleSeasons = seasons.filter((s) => {
    const tr = s.trophies || [];
    const hasUcl = tr.some((t) => isUefaChampionsLeague(t));
    const hasLeague = tr.some(
      (t) =>
        !isLowerDivisionTrophy(t) &&
        !isClubCompetition(t) &&
        /title|scudetto|\b(la liga|premier league|bundesliga|ligue 1|serie a|eredivisie|primeira liga)\b/i.test(
          t,
        ),
    );
    const hasCup = tr.length >= 3;
    return hasUcl && hasLeague && hasCup;
  }).length;

  const rawTrophiesScore =
    stats.worldCups * 950 +
    continentalIntCount * 280 +
    effectiveUcls * 380 +
    otherContinentalClubCount * 140 +
    topFlightLeaguesCount * 90 +
    secondaryClubTrophies * 28 +
    (hasGrandSlam ? 350 : 0) +
    trebleSeasons * 160;

  const trophiesScore = Math.round(rawTrophiesScore);

  const trophyDetails: string[] = [];
  if (stats.worldCups > 0) trophyDetails.push(`${stats.worldCups}× World Cup`);
  if (continentalIntCount > 0)
    trophyDetails.push(`${continentalIntCount}× Continental Int.`);
  if (effectiveUcls > 0) trophyDetails.push(`${effectiveUcls}× Champions League`);
  if (otherContinentalClubCount > 0)
    trophyDetails.push(`${otherContinentalClubCount}× Continental Club Cup`);
  if (topFlightLeaguesCount > 0)
    trophyDetails.push(`${topFlightLeaguesCount}× League Titles`);
  if (hasGrandSlam) trophyDetails.push("Career Grand Slam Bonus");

  // --- 2. INDIVIDUAL AWARDS PILLAR ---
  let majorSecondaryAwards = 0; // UEFA Best, IFFHS Playmaker, Yashin, Gerd Muller, Continental POTY
  let goldenShoeBootAwards =
    (stats.europeanGoldenShoes || 0) + (stats.goldenBoots || 0);
  let youthAndPuskasAwards = 0; // Kopa, Golden Boy, Puskas

  if (seasons.length > 0) {
    let shoesFromSeasons = 0;
    for (const s of seasons) {
      for (const a of s.individualAwards || []) {
        if (/ballon d'or/i.test(a)) continue;
        if (
          /uefa best|playmaker|yashin|gerd m|player of the year|world cup golden ball/i.test(
            a,
          )
        ) {
          majorSecondaryAwards++;
        } else if (/golden shoe|golden boot|top scorer|best goalkeeper/i.test(a)) {
          shoesFromSeasons++;
        } else if (/kopa|golden boy|pusk/i.test(a)) {
          youthAndPuskasAwards++;
        }
      }
    }
    goldenShoeBootAwards = Math.max(goldenShoeBootAwards, shoesFromSeasons);
  }

  // Diminishing returns only after 6 Ballon d'Ors so 8 BDO doesn't break the scale alone
  const effectiveBdoPoints =
    Math.min(6, stats.ballonDors) * 560 +
    Math.max(0, stats.ballonDors - 6) * 380;

  // Position fairness for Defenders & Goalkeepers who historically face Ballon d'Or bias
  const posAwardMult = isGK ? 1.22 : isDefender ? 1.18 : isMidfielder ? 1.06 : 1.0;

  const awardsScore = Math.round(
    (effectiveBdoPoints +
      majorSecondaryAwards * 145 +
      goldenShoeBootAwards * 115 +
      youthAndPuskasAwards * 75) *
      posAwardMult,
  );

  const awardDetails: string[] = [];
  if (stats.ballonDors > 0) awardDetails.push(`${stats.ballonDors}× Ballon d'Or`);
  if (majorSecondaryAwards > 0)
    awardDetails.push(`${majorSecondaryAwards}× Major Best/Playmaker/Yashin`);
  if (goldenShoeBootAwards > 0)
    awardDetails.push(`${goldenShoeBootAwards}× Golden Shoes/Boots`);
  if (youthAndPuskasAwards > 0)
    awardDetails.push(`${youthAndPuskasAwards}× Kopa/Golden Boy/Puskás`);

  // --- 3. PEAK DOMINANCE (3-YEAR PRIME & RATING) PILLAR ---
  const sortedRatings = [...seasons]
    .map((s) => s.averageRating || 7.0)
    .sort((a, b) => b - a);
  const top3Ratings =
    sortedRatings.length >= 3
      ? sortedRatings.slice(0, 3)
      : sortedRatings.length > 0
        ? sortedRatings
        : [Math.min(9.2, (stats.averageRating || 7.2) + 0.35)];
  const prime3YrAvg =
    top3Ratings.reduce((sum, r) => sum + r, 0) / top3Ratings.length;

  const peakOvr = Math.max(
    player.ovr || 82,
    ...seasons.map((s) => s.ovr || 0),
    stats.ballonDors >= 3 ? 95 : stats.ballonDors >= 1 ? 92 : 86,
  );

  const careerRtgPoints = Math.max(0, (stats.averageRating || 7.0) - 6.85) * 620;
  const primeWindowPoints = Math.max(0, prime3YrAvg - 7.25) * 520;
  const peakOvrPoints = Math.max(0, peakOvr - 84) * 65;

  const peakScore = Math.round(
    careerRtgPoints + primeWindowPoints + peakOvrPoints,
  );

  const peakDetails: string[] = [
    `Peak OVR: ${peakOvr}`,
    `3-Yr Prime Rating: ${prime3YrAvg.toFixed(2)}`,
    `Career Avg Rating: ${(stats.averageRating || 7.0).toFixed(2)}`,
  ];

  // --- 4. STATISTICAL OUTPUT (POSITION-BALANCED) PILLAR ---
  const matchesSafe = Math.max(1, stats.totalMatches);
  const gpg = stats.totalGoals / matchesSafe;
  const apg = stats.totalAssists / matchesSafe;

  let rawStatsScore = 0;
  const statDetails: string[] = [];

  if (isGK) {
    const saves = stats.totalSaves || Math.round(stats.totalMatches * 2.9);
    const cleanSheetsEst =
      seasons.reduce((sum, s) => sum + (s.cleanSheets || 0), 0) ||
      Math.round(stats.totalMatches * 0.38);
    rawStatsScore =
      saves * 1.05 +
      cleanSheetsEst * 4.8 +
      stats.totalGoals * 15 +
      stats.totalAssists * 10;
    statDetails.push(
      `${saves.toLocaleString()} Career Saves`,
      `${cleanSheetsEst} Clean Sheets`,
    );
  } else if (isDefender) {
    const totalTackles = seasons.reduce((sum, s) => sum + (s.tackles || 0), 0);
    const totalInterceptions = seasons.reduce(
      (sum, s) => sum + (s.interceptions || 0),
      0,
    );
    const cleanSheetsEst =
      seasons.reduce((sum, s) => sum + (s.cleanSheets || 0), 0) ||
      Math.round(stats.totalMatches * 0.35);
    const defActionsBonus =
      totalTackles + totalInterceptions > 0
        ? (totalTackles + totalInterceptions) * 0.55
        : stats.totalMatches * 1.45;
    rawStatsScore =
      stats.totalGoals * 6.5 +
      stats.totalAssists * 5.0 +
      cleanSheetsEst * 3.2 +
      defActionsBonus;
    statDetails.push(
      `${stats.totalGoals} G / ${stats.totalAssists} A from Defense`,
      `${cleanSheetsEst} Clean Sheets Contributed`,
    );
  } else if (isMidfielder) {
    const isDefensiveMid = pos === "CDM";
    const avgPassAcc =
      seasons.length > 0
        ? seasons.reduce((sum, s) => sum + (s.passAccuracy || 86), 0) /
          seasons.length
        : 87;
    const tempoBonus = Math.max(0, avgPassAcc - 82) * 35;
    rawStatsScore =
      stats.totalGoals * (isDefensiveMid ? 4.2 : 2.5) +
      stats.totalAssists * (isDefensiveMid ? 4.5 : 3.4) +
      tempoBonus +
      (isDefensiveMid ? stats.totalMatches * 1.1 : 0);
    statDetails.push(
      `${stats.totalGoals} Goals • ${stats.totalAssists} Assists`,
      `${avgPassAcc.toFixed(1)}% Career Pass Accuracy`,
    );
  } else {
    // Attacker (ST, CF, LW, RW)
    const efficiencyBonus =
      stats.totalMatches >= 150
        ? Math.max(0, gpg * 0.85 + apg * 0.65 - 0.45) * 520
        : 0;
    rawStatsScore =
      stats.totalGoals * 1.75 +
      stats.totalAssists * 2.1 +
      efficiencyBonus;
    statDetails.push(
      `${stats.totalGoals} Goals (${gpg.toFixed(2)}/gm)`,
      `${stats.totalAssists} Assists (${apg.toFixed(2)}/gm)`,
    );
  }

  const statsScore = Math.round(rawStatsScore);

  // --- 5. LONGEVITY & RECORDS PILLAR ---
  const eliteSeasonsCount =
    seasons.length > 0
      ? seasons.filter((s) => (s.ovr || 0) >= 87 || s.averageRating >= 7.55)
          .length
      : Math.round(stats.totalMatches / 52);

  let milestoneMatchBonus = 0;
  if (stats.totalMatches >= 1000) milestoneMatchBonus = 550;
  else if (stats.totalMatches >= 850) milestoneMatchBonus = 340;
  else if (stats.totalMatches >= 700) milestoneMatchBonus = 180;

  const appearanceMultiplier = isGK || isDefender ? 1.45 : 0.95;
  const recordsPoints = Math.min(6, (stats.recordsBroken || []).length) * 380;
  const chemBonus = player.chemistryScore ? Math.round(player.chemistryScore / 2) : 0;

  const longevityScore = Math.round(
    stats.totalMatches * appearanceMultiplier +
      eliteSeasonsCount * 55 +
      milestoneMatchBonus +
      recordsPoints +
      chemBonus,
  );

  const longevityDetails: string[] = [
    `${stats.totalMatches.toLocaleString()} Official Matches`,
    `${eliteSeasonsCount} Elite Prime Seasons`,
  ];
  if ((stats.recordsBroken || []).length > 0) {
    longevityDetails.push(`${stats.recordsBroken.length}× All-Time Records Broken`);
  }

  const pillars: GoatScoreBreakdown["pillars"] = {
    trophies: {
      id: "trophies",
      label: "Team Silverware & Glory",
      shortLabel: "Trophies",
      score: trophiesScore,
      maxBenchmark: 4200,
      summary: `${stats.worldCups} WC • ${stats.ucls} UCL • ${stats.leagues} Leagues`,
      details: trophyDetails.length > 0 ? trophyDetails : ["No major silverware yet"],
    },
    awards: {
      id: "awards",
      label: "Individual Accolades",
      shortLabel: "Awards",
      score: awardsScore,
      maxBenchmark: 4200,
      summary: `${stats.ballonDors} Ballon d'Ors • ${majorSecondaryAwards + goldenShoeBootAwards} Major Honours`,
      details: awardDetails.length > 0 ? awardDetails : ["No individual trophies yet"],
    },
    peak: {
      id: "peak",
      label: "Peak Dominance (3-Yr Prime)",
      shortLabel: "Peak Prime",
      score: peakScore,
      maxBenchmark: 2600,
      summary: `${peakOvr} Peak OVR • ${prime3YrAvg.toFixed(2)} Prime Rtg`,
      details: peakDetails,
    },
    stats: {
      id: "stats",
      label: `Statistical Output (${positionGroup})`,
      shortLabel: "Stats Output",
      score: statsScore,
      maxBenchmark: 3000,
      summary: isGK
        ? `${stats.totalSaves || 0} Saves`
        : `${stats.totalGoals} G • ${stats.totalAssists} A`,
      details: statDetails,
    },
    longevity: {
      id: "longevity",
      label: "Longevity & All-Time Records",
      shortLabel: "Longevity",
      score: longevityScore,
      maxBenchmark: 3200,
      summary: `${stats.totalMatches} Apps • ${(stats.recordsBroken || []).length} Records`,
      details: longevityDetails,
    },
  };

  const pillarList = [
    pillars.trophies,
    pillars.awards,
    pillars.peak,
    pillars.stats,
    pillars.longevity,
  ];

  const totalScore = Math.max(
    0,
    Math.floor(
      trophiesScore + awardsScore + peakScore + statsScore + longevityScore,
    ),
  );

  return {
    totalScore,
    positionGroup,
    pillars,
    pillarList,
  };
};

export const calculateGoatScore = (
  player: {
    position?: string;
    chemistryScore?: number;
    ovr?: number;
    careerSeasons?: SeasonResult[];
  },
  stats: GoatStatsInput,
  seasonsOverride?: SeasonResult[],
): number => {
  return calculateGoatBreakdown(player, stats, seasonsOverride).totalScore;
};

