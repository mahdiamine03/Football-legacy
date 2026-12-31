import { GOAT_RANKINGS } from "./rankings";
import { CustomPlayer, CareerStats, SeasonResult } from "../types";

export type CareerObjectiveCategory =
  | "all"
  | "team"
  | "individual"
  | "longevity"
  | "defensive";

export type CareerObjectiveDifficulty = "Standard" | "Challenging" | "Mythic";

export type CareerObjectiveIconKey =
  | "globe"
  | "trophy"
  | "crown"
  | "star"
  | "shield"
  | "target"
  | "award"
  | "clock"
  | "flame"
  | "compass";

export interface CareerObjectiveDef {
  id: string;
  label: string;
  shortLabel: string;
  category: Exclude<CareerObjectiveCategory, "all">;
  difficulty: CareerObjectiveDifficulty;
  targetLabel: string;
  description: string;
  iconKey: CareerObjectiveIconKey;
  recommendedPositions?: string[];
  selectableInSetup: boolean;
}

export const CAREER_OBJECTIVE_CATEGORIES: {
  id: CareerObjectiveCategory;
  label: string;
}[] = [
  { id: "all", label: "All Dreams" },
  { id: "team", label: "Silverware" },
  { id: "individual", label: "Individual" },
  { id: "defensive", label: "Defensive & GK" },
  { id: "longevity", label: "Longevity" },
];

export const CAREER_OBJECTIVES: CareerObjectiveDef[] = [
  {
    id: "Win World Cup",
    label: "Win the World Cup",
    shortLabel: "World Cup",
    category: "team",
    difficulty: "Challenging",
    targetLabel: "1× FIFA World Cup",
    description:
      "Lead your nation through football's grandest tournament and lift the World Cup trophy.",
    iconKey: "globe",
    recommendedPositions: ["ST", "CF", "LW", "RW", "CAM", "CM", "CDM", "CB", "GK"],
    selectableInSetup: true,
  },
  {
    id: "Win 5 UCLs",
    label: "Win 5 Champions Leagues",
    shortLabel: "5× UCL",
    category: "team",
    difficulty: "Mythic",
    targetLabel: "5× Top Continental Titles",
    description:
      "Dominate top continental nights across an era by winning five premier club championships.",
    iconKey: "trophy",
    selectableInSetup: true,
  },
  {
    id: "Treble Winner",
    label: "Win the Continental Treble",
    shortLabel: "Treble",
    category: "team",
    difficulty: "Challenging",
    targetLabel: "League + Cup + UCL in 1 season",
    description:
      "Sweep your domestic league, primary domestic cup, and top continental crown in the same campaign.",
    iconKey: "award",
    selectableInSetup: true,
  },
  {
    id: "Sextuple",
    label: "Achieve the Sextuple",
    shortLabel: "Sextuple",
    category: "team",
    difficulty: "Mythic",
    targetLabel: "6+ Trophies in 1 season",
    description:
      "Capture every trophy on offer across a single historic campaign (six or more honours).",
    iconKey: "trophy",
    selectableInSetup: true,
  },
  {
    id: "Invincibles",
    label: "Invincibles Season",
    shortLabel: "Invincibles",
    category: "team",
    difficulty: "Challenging",
    targetLabel: "Unbeaten League Title",
    description:
      "Finish first in your division with an iconic unbeaten Invincibles league campaign.",
    iconKey: "shield",
    recommendedPositions: ["CB", "LB", "RB", "CDM", "CM", "GK"],
    selectableInSetup: true,
  },
  {
    id: "International Icon",
    label: "World & Continental Double",
    shortLabel: "Int'l Double",
    category: "team",
    difficulty: "Mythic",
    targetLabel: "World Cup + Continental Cup",
    description:
      "Conquer both your confederation championship and the FIFA World Cup on the international stage.",
    iconKey: "globe",
    selectableInSetup: true,
  },
  {
    id: "Trophy Collector",
    label: "Trophy Collector",
    shortLabel: "20+ Trophies",
    category: "team",
    difficulty: "Standard",
    targetLabel: "20+ Career Trophies",
    description:
      "Build an overflowing cabinet by accumulating at least twenty major career honours.",
    iconKey: "trophy",
    selectableInSetup: true,
  },
  {
    id: "Undisputed GOAT",
    label: "Become the Undisputed GOAT",
    shortLabel: "Rank #1 GOAT",
    category: "individual",
    difficulty: "Mythic",
    targetLabel: "GOAT Score >= 14,500 (Rank #1)",
    description:
      "Surpass every legend in history to sit alone at the summit of the all-time GOAT rankings.",
    iconKey: "crown",
    selectableInSetup: true,
  },
  {
    id: "5 Ballon d'Ors",
    label: "Ballon d'Or Dynasty",
    shortLabel: "5× Ballon d'Or",
    category: "individual",
    difficulty: "Mythic",
    targetLabel: "5× Ballon d'Or Awards",
    description:
      "Establish an unmistakable golden era by claiming football's highest individual prize five times.",
    iconKey: "star",
    recommendedPositions: ["ST", "CF", "LW", "RW", "CAM"],
    selectableInSetup: true,
  },
  {
    id: "Score 1000 Goals",
    label: "Score 1,000 Career Goals",
    shortLabel: "1,000 Goals",
    category: "individual",
    difficulty: "Mythic",
    targetLabel: "1,000 Official Goals",
    description:
      "Shatter football's ultimate scoring barrier with one thousand senior goals across club and country.",
    iconKey: "target",
    recommendedPositions: ["ST", "CF", "LW", "RW"],
    selectableInSetup: true,
  },
  {
    id: "Most Assists",
    label: "All-Time Assist King",
    shortLabel: "300+ Assists",
    category: "individual",
    difficulty: "Challenging",
    targetLabel: "300+ Career Assists",
    description:
      "Redefine creative mastery by delivering three hundred or more official assists over your career.",
    iconKey: "star",
    recommendedPositions: ["CAM", "CM", "LW", "RW", "LM", "RM"],
    selectableInSetup: true,
  },
  {
    id: "Golden Boot Collector",
    label: "Golden Boot Collector",
    shortLabel: "4× Top Scorer",
    category: "individual",
    difficulty: "Challenging",
    targetLabel: "4× Golden Boot / Shoe Awards",
    description:
      "Prove ruthless seasonal consistency by capturing four league or European top-scorer crowns.",
    iconKey: "flame",
    recommendedPositions: ["ST", "CF", "LW", "RW"],
    selectableInSetup: true,
  },
  {
    id: "Clean Sheet Titan",
    label: "Clean Sheet Titan",
    shortLabel: "200 Clean Sheets",
    category: "defensive",
    difficulty: "Challenging",
    targetLabel: "200+ Career Clean Sheets",
    description:
      "Anchor backlines with iron discipline by keeping two hundred official clean sheets.",
    iconKey: "shield",
    recommendedPositions: ["GK", "CB", "LB", "RB", "LWB", "RWB", "CDM"],
    selectableInSetup: true,
  },
  {
    id: "One-Club Legend",
    label: "One-Club Legend",
    shortLabel: "10+ Yrs, 1 Club",
    category: "longevity",
    difficulty: "Challenging",
    targetLabel: "10+ Seasons at 1 Club Only",
    description:
      "Stay fiercely loyal from start to finish, completing at least ten senior seasons without ever transferring.",
    iconKey: "shield",
    recommendedPositions: ["CB", "CM", "CDM", "GK", "LB", "RB"],
    selectableInSetup: true,
  },
  {
    id: "Most Caps Record",
    label: "Iron Man 800 Appearances",
    shortLabel: "800+ Matches",
    category: "longevity",
    difficulty: "Challenging",
    targetLabel: "800+ Official Matches",
    description:
      "Outlast generations through durability and selection consistency across 800+ senior matches.",
    iconKey: "clock",
    recommendedPositions: ["GK", "CB", "CM", "CDM", "LB", "RB"],
    selectableInSetup: true,
  },
  {
    id: "Retire at 40",
    label: "Play Until Age 40",
    shortLabel: "Reach Age 40",
    category: "longevity",
    difficulty: "Standard",
    targetLabel: "Play a season at Age 40+",
    description:
      "Defy father time with elite conditioning and professionalism to compete at age forty or beyond.",
    iconKey: "clock",
    recommendedPositions: ["GK", "CB", "CDM", "CM"],
    selectableInSetup: true,
  },
  {
    id: "Rewrite History",
    label: "Rewrite Football History",
    shortLabel: "Rewrite History",
    category: "individual",
    difficulty: "Challenging",
    targetLabel: "Outperform Baseline GOAT Score",
    description:
      "Alter a legend's timeline and surpass their historical legacy benchmark.",
    iconKey: "compass",
    selectableInSetup: false,
  },
];

const OBJECTIVE_ALIASES: Record<string, string> = {
  "Become Undisputed GOAT": "Undisputed GOAT",
  "Become the GOAT": "Undisputed GOAT",
  "Must Score Trophies": "Trophy Collector",
};

export function resolveObjectiveId(raw?: string): string {
  if (!raw) return "Win World Cup";
  const trimmed = raw.trim();
  return OBJECTIVE_ALIASES[trimmed] || trimmed;
}

export function getObjectiveDef(raw?: string): CareerObjectiveDef {
  const id = resolveObjectiveId(raw);
  const found = CAREER_OBJECTIVES.find((o) => o.id === id);
  if (found) return found;
  return {
    id,
    label: id,
    shortLabel: id,
    category: "team",
    difficulty: "Challenging",
    targetLabel: id,
    description: `Complete the "${id}" career milestone before retiring.`,
    iconKey: "trophy",
    selectableInSetup: false,
  };
}

export function isPositionRecommendedForObjective(
  def: CareerObjectiveDef,
  position?: string,
): boolean {
  if (!position || !def.recommendedPositions || def.recommendedPositions.length === 0) {
    return false;
  }
  return def.recommendedPositions.includes(position.toUpperCase());
}

export function getSetupObjectives(
  category: CareerObjectiveCategory = "all",
): CareerObjectiveDef[] {
  return CAREER_OBJECTIVES.filter(
    (o) => o.selectableInSetup && (category === "all" || o.category === category),
  );
}

// --- Shared Trophy & Season Matchers ---

const TOP_CONTINENTAL_RE =
  /champions league|european cup|european champion clubs|libertadores|concacaf champions|afc champions|asian club|african cup|caf champions/i;

export function isTopContinentalTrophy(trophy: string): boolean {
  return TOP_CONTINENTAL_RE.test(trophy) && !/two|super/i.test(trophy);
}

export function isLeagueTitleTrophy(trophy: string): boolean {
  return (
    /title|scudetto/i.test(trophy) ||
    (/premier league|la liga|serie a|bundesliga|ligue 1|eredivisie|primeira liga/i.test(
      trophy,
    ) &&
      !/cup|copa|super|shield|trophée/i.test(trophy))
  );
}

export function isDomesticCupTrophy(trophy: string): boolean {
  return (
    /cup|copa|pokal|coupe|taça|beker|coppa|kypello/i.test(trophy) &&
    !/super|world|intercontinental|champions|europa|conference|libertadores|sudamericana|league cup|carabao|carling|milk|littlewoods|rumbelows|coca-cola|worthington|capital one|coupe de la ligue|ligapokal|copa de la liga|taça da liga|shield|trophée|campeón|campeones|asian cup|africa cup|african cup|gold cup|copa am|nations/i.test(
      trophy,
    )
  );
}

export function isWorldCupTrophy(trophy: string): boolean {
  return /world cup/i.test(trophy) && !/club world cup/i.test(trophy);
}

export function isContinentalIntTrophy(trophy: string): boolean {
  return /uefa euro|euro 19|euro 20|european championship|copa am|afcon|africa cup|asian cup|gold cup|nations league/i.test(
    trophy,
  );
}

export function seasonIsTreble(season: SeasonResult): boolean {
  const tr = season.trophies || [];
  const hasLeague = tr.some(isLeagueTitleTrophy);
  const hasTopCont = tr.some(isTopContinentalTrophy);
  const hasDomCup = tr.some(isDomesticCupTrophy);
  return hasLeague && hasTopCont && hasDomCup;
}

export function seasonIsInvincibles(season: SeasonResult): boolean {
  const hasTrophy = (season.trophies || []).some((t) => /invincibles/i.test(t));
  const hasEvent = (season.events || []).some((e) => /invincibles/i.test(e));
  return hasTrophy || hasEvent;
}

export interface ObjectiveEvalInput {
  careerStats?: Partial<CareerStats>;
  careerSeasons?: SeasonResult[];
  goatScore?: number;
  currentAge?: number;
  currentClubName?: string;
  whatIfBaselineScore?: number;
  isRetired?: boolean;
}

export interface ObjectiveProgressResult {
  def: CareerObjectiveDef;
  completed: boolean;
  failed: boolean;
  progressPercent: number;
  currentValue: number;
  targetValue: number;
  progressText: string;
  statusLabel: string;
}

const GOAT_NUMBER_ONE_SCORE = GOAT_RANKINGS[0]?.score || 14500;

export function evaluateCareerObjective(
  rawObjective: string | undefined,
  input: ObjectiveEvalInput,
): ObjectiveProgressResult {
  const def = getObjectiveDef(rawObjective);
  const seasons = (input.careerSeasons || []).filter(
    (s) => s.club !== "Past Career Summary",
  );
  const stats = input.careerStats || {};

  const totalGoals =
    stats.totalGoals ?? seasons.reduce((sum, s) => sum + (s.goals || 0), 0);
  const totalAssists =
    stats.totalAssists ?? seasons.reduce((sum, s) => sum + (s.assists || 0), 0);
  const totalMatches =
    stats.totalMatches ?? seasons.reduce((sum, s) => sum + (s.matches || 0), 0);
  const totalCleanSheets =
    stats.totalCleanSheets ??
    seasons.reduce((sum, s) => sum + (s.cleanSheets || 0), 0);

  const ballonDors =
    stats.ballonDors ??
    seasons.filter((s) =>
      (s.individualAwards || []).some((a) => /ballon d'or/i.test(a)),
    ).length;

  const uclFromSeasons = seasons.filter((s) =>
    (s.trophies || []).some(isTopContinentalTrophy),
  ).length;
  const ucls = Math.max(stats.championsLeagues || 0, uclFromSeasons);

  const wcFromSeasons = seasons.filter((s) =>
    (s.trophies || []).some(isWorldCupTrophy),
  ).length;
  const worldCups = Math.max(stats.worldCups || 0, wcFromSeasons);

  const contIntFromSeasons = seasons.filter((s) =>
    (s.trophies || []).some(isContinentalIntTrophy),
  ).length;

  const totalTrophiesFromSeasons = seasons.reduce(
    (sum, s) => sum + (s.trophies || []).length,
    0,
  );
  const totalMajorTrophiesFromStats =
    (stats.leagueTitles || 0) +
    (stats.championsLeagues || 0) +
    (stats.worldCups || 0) +
    (stats.continentalCups || 0) +
    (stats.domesticCups || 0) +
    (stats.leagueCups || 0) +
    (stats.domesticSuperCups || 0);
  const totalTrophies = Math.max(
    totalTrophiesFromSeasons,
    totalMajorTrophiesFromStats,
  );

  const goldenBootsFromSeasons = seasons.reduce(
    (sum, s) =>
      sum +
      (s.individualAwards || []).filter((a) =>
        /golden boot|golden shoe|top scorer/i.test(a),
      ).length,
    0,
  );
  const totalGoldenBoots = Math.max(
    (stats.goldenBoots || 0) + (stats.europeanGoldenShoes || 0),
    goldenBootsFromSeasons,
  );

  const maxSeasonAge = Math.max(
    input.currentAge || 0,
    ...seasons.map((s) => s.age || 0),
    0,
  );

  const goatScore = input.goatScore || 0;
  const isRetired = Boolean(input.isRetired);

  let completed = false;
  let failed = false;
  let currentValue = 0;
  let targetValue = 1;
  let progressText = "";

  switch (def.id) {
    case "Win World Cup": {
      currentValue = Math.min(1, worldCups);
      targetValue = 1;
      completed = worldCups >= 1;
      progressText = completed ? "World Cup Won" : "0 / 1 World Cup";
      break;
    }

    case "Win 5 UCLs": {
      currentValue = ucls;
      targetValue = 5;
      completed = ucls >= 5;
      progressText = `${ucls} / 5 Continental Cups`;
      break;
    }

    case "Treble Winner": {
      const trebleDone = seasons.some(seasonIsTreble);
      const bestSeasonPieces = seasons.reduce((best, s) => {
        const tr = s.trophies || [];
        const pieces =
          (tr.some(isLeagueTitleTrophy) ? 1 : 0) +
          (tr.some(isTopContinentalTrophy) ? 1 : 0) +
          (tr.some(isDomesticCupTrophy) ? 1 : 0);
        return Math.max(best, pieces);
      }, 0);
      currentValue = trebleDone ? 3 : bestSeasonPieces;
      targetValue = 3;
      completed = trebleDone;
      progressText = trebleDone
        ? "Treble Achieved"
        : `Best season: ${bestSeasonPieces} / 3 legs`;
      break;
    }

    case "Sextuple": {
      const maxInSeason = seasons.reduce(
        (max, s) => Math.max(max, (s.trophies || []).length),
        0,
      );
      currentValue = maxInSeason;
      targetValue = 6;
      completed = maxInSeason >= 6;
      progressText = completed
        ? `Sextuple (${maxInSeason} trophies)`
        : `Best season: ${maxInSeason} / 6 trophies`;
      break;
    }

    case "Invincibles": {
      const invDone = seasons.some(seasonIsInvincibles);
      const leagueCount = Math.max(
        stats.leagueTitles || 0,
        seasons.filter((s) => (s.trophies || []).some(isLeagueTitleTrophy)).length,
      );
      currentValue = invDone ? 1 : 0;
      targetValue = 1;
      completed = invDone;
      progressText = invDone
        ? "Invincibles Season"
        : `${leagueCount} League Title${leagueCount === 1 ? "" : "s"} · 0 Invincible`;
      break;
    }

    case "International Icon": {
      const hasWc = worldCups >= 1 ? 1 : 0;
      const hasCont = contIntFromSeasons >= 1 ? 1 : 0;
      currentValue = hasWc + hasCont;
      targetValue = 2;
      completed = hasWc === 1 && hasCont === 1;
      progressText = `${hasWc} WC · ${hasCont} Cont. Cup`;
      break;
    }

    case "Trophy Collector": {
      currentValue = totalTrophies;
      targetValue = 20;
      completed = totalTrophies >= 20;
      progressText = `${totalTrophies} / 20 Trophies`;
      break;
    }

    case "Undisputed GOAT": {
      currentValue = goatScore;
      targetValue = GOAT_NUMBER_ONE_SCORE;
      completed = goatScore >= GOAT_NUMBER_ONE_SCORE || ballonDors >= 8;
      progressText = `${goatScore.toLocaleString()} / ${GOAT_NUMBER_ONE_SCORE.toLocaleString()} pts`;
      break;
    }

    case "5 Ballon d'Ors": {
      currentValue = ballonDors;
      targetValue = 5;
      completed = ballonDors >= 5;
      progressText = `${ballonDors} / 5 Ballon d'Ors`;
      break;
    }

    case "Score 1000 Goals": {
      currentValue = totalGoals;
      targetValue = 1000;
      completed = totalGoals >= 1000;
      progressText = `${totalGoals.toLocaleString()} / 1,000 Goals`;
      break;
    }

    case "Most Assists": {
      currentValue = totalAssists;
      targetValue = 300;
      completed = totalAssists >= 300;
      progressText = `${totalAssists.toLocaleString()} / 300 Assists`;
      break;
    }

    case "Golden Boot Collector": {
      currentValue = totalGoldenBoots;
      targetValue = 4;
      completed = totalGoldenBoots >= 4;
      progressText = `${totalGoldenBoots} / 4 Golden Boots`;
      break;
    }

    case "Clean Sheet Titan": {
      currentValue = totalCleanSheets;
      targetValue = 200;
      completed = totalCleanSheets >= 200;
      progressText = `${totalCleanSheets.toLocaleString()} / 200 Clean Sheets`;
      break;
    }

    case "One-Club Legend": {
      const clubsList = seasons
        .map((s) => (s.club || "").trim().toLowerCase())
        .filter(Boolean);
      const uniqueClubs = new Set(clubsList).size;
      const anyTransfer = seasons.some((s) => s.isTransfer);
      const stayedOneClub =
        uniqueClubs <= 1 &&
        !anyTransfer &&
        (!input.currentClubName ||
          clubsList.length === 0 ||
          clubsList.every(
            (c) => c === input.currentClubName!.trim().toLowerCase(),
          ));
      const seasonCount = seasons.length;
      targetValue = 10;
      if (!stayedOneClub) {
        currentValue = 0;
        completed = false;
        failed = true;
        progressText = `Changed clubs (${Math.max(2, uniqueClubs)} clubs)`;
      } else {
        currentValue = seasonCount;
        completed = seasonCount >= 10;
        progressText = `${seasonCount} / 10 Seasons (1 Club)`;
      }
      break;
    }

    case "Most Caps Record": {
      currentValue = totalMatches;
      targetValue = 800;
      completed = totalMatches >= 800;
      progressText = `${totalMatches.toLocaleString()} / 800 Matches`;
      break;
    }

    case "Retire at 40": {
      currentValue = maxSeasonAge;
      targetValue = 40;
      completed = maxSeasonAge >= 40;
      progressText = `Age ${maxSeasonAge || 17} / 40`;
      break;
    }

    case "Rewrite History": {
      const baseline = Math.max(2500, input.whatIfBaselineScore || 5000);
      currentValue = goatScore;
      targetValue = baseline;
      completed = goatScore >= baseline;
      progressText = `${goatScore.toLocaleString()} / ${baseline.toLocaleString()} GOAT pts`;
      break;
    }

    default: {
      currentValue = totalTrophies;
      targetValue = 15;
      completed = totalTrophies >= 15;
      progressText = `${totalTrophies} / 15 Trophies`;
      break;
    }
  }

  if (isRetired && !completed) {
    failed = true;
  }

  const rawPercent =
    targetValue > 0 ? Math.round((currentValue / targetValue) * 100) : 0;
  const progressPercent = completed
    ? 100
    : failed
      ? 0
      : Math.max(0, Math.min(99, rawPercent));

  const statusLabel = completed
    ? "Objective Achieved"
    : failed
      ? "Objective Failed"
      : progressPercent >= 65
        ? "Within Reach"
        : "In Progress";

  return {
    def,
    completed,
    failed,
    progressPercent,
    currentValue,
    targetValue,
    progressText,
    statusLabel,
  };
}

export function evaluateHallOfFameObjective(
  rawObjective: string | undefined,
  hallOfFame: CustomPlayer[] = [],
): ObjectiveProgressResult {
  const def = getObjectiveDef(rawObjective);
  if (!hallOfFame || hallOfFame.length === 0) {
    const emptyEval = evaluateCareerObjective(def.id, {});
    return {
      ...emptyEval,
      statusLabel: "Ready for Debut",
    };
  }

  const evals = hallOfFame.map((p) =>
    evaluateCareerObjective(def.id, {
      careerStats: p.careerStats,
      careerSeasons: p.careerSeasons,
      goatScore: p.goatScore,
      currentAge:
        p.age ||
        (p.careerSeasons && p.careerSeasons.length > 0
          ? p.careerSeasons[p.careerSeasons.length - 1]?.age
          : undefined),
      isRetired: true,
    }),
  );

  // Pick the best career attempt in the Hall of Fame
  const best = evals.reduce((acc, cur) => {
    if (cur.completed && !acc.completed) return cur;
    if (cur.completed === acc.completed) {
      if (cur.currentValue > acc.currentValue) return cur;
    }
    return acc;
  }, evals[0]);

  return {
    ...best,
    statusLabel: best.completed ? "Museum Milestone Secured" : "In Progress",
  };
}
