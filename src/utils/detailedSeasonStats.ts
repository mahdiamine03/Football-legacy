import { SeasonResult, CompetitionStatDetail, Club, ClubStint } from "../types";
import { generateFullSeasonStageData, SeasonStageData } from "../engine/SeasonStageEngine";
import { getEraAdjustedClubs } from "../engine/SimulationEngine";
import { getCountryForLeague, GLOBAL_LEAGUE_MAP } from "./clubUtils";
import { getHistoricalLeagueSpec } from "./historicalCompetitions";

export interface DetailedStintData {
  stint: ClubStint;
  clubObj: Club;
  stageData: SeasonStageData;
  competitionBreakdown: CompetitionStatDetail[];
}

export interface DetailedSeasonData {
  stageData: SeasonStageData;
  competitionBreakdown: CompetitionStatDetail[];
  stints?: DetailedStintData[];
}

function resolveClubObject(clubName: string, leagueName?: string, year?: number, baseClub?: Club | null): Club {
  let cleanName = (clubName || "").trim();
  if (cleanName.includes(" & ")) cleanName = cleanName.split(" & ")[0].trim();
  if (cleanName.includes(" / ")) cleanName = cleanName.split(" / ")[0].trim();
  if (!cleanName) cleanName = "Real Madrid";

  const eraClubs = getEraAdjustedClubs(year || 2024);
  const clubLower = cleanName.toLowerCase();
  const matchedClub = eraClubs.find(
    (c) => c?.name && String(c.name).toLowerCase() === clubLower
  ) as Club | undefined;

  if (matchedClub) {
    // Preserve authentic club league unless leagueName is in the same country
    const authenticLeague = matchedClub.league;
    const countryAuthentic = getCountryForLeague(authenticLeague);
    const countryRequested = leagueName ? getCountryForLeague(leagueName) : null;
    const finalLeague = (leagueName && countryRequested === countryAuthentic) ? leagueName : authenticLeague;

    return {
      ...matchedClub,
      league: finalLeague,
      country: matchedClub.country || countryAuthentic,
    };
  }

  if (baseClub && baseClub.name && baseClub.name.toLowerCase() === clubLower) {
    const authenticLeague = baseClub.league;
    const countryAuthentic = getCountryForLeague(authenticLeague);
    const countryRequested = leagueName ? getCountryForLeague(leagueName) : null;
    const finalLeague = (leagueName && countryRequested === countryAuthentic) ? leagueName : authenticLeague;

    return {
      ...baseClub,
      name: cleanName,
      league: finalLeague,
      country: baseClub.country || countryAuthentic,
    };
  }

  const cleanKey = cleanName.toLowerCase();
  const globalEntry = GLOBAL_LEAGUE_MAP[cleanKey] || GLOBAL_LEAGUE_MAP[cleanKey.replace(/^(fc|cf|afc)\s+|\s+(fc|cf|afc)$/g, "")];
  const resolvedLeague = leagueName || globalEntry?.league || "Premier League";
  const resolvedCountry = globalEntry?.country || getCountryForLeague(resolvedLeague);
  return {
    id: cleanName.toLowerCase().replace(/\s+/g, "_"),
    name: cleanName,
    league: resolvedLeague,
    country: resolvedCountry,
    tier: globalEntry?.tier || 1,
    reputation: globalEntry?.reputation || 82,
    ovr: 82,
    prestige: 80,
    logoUrl: "",
    primaryColor: "#3b82f6",
    secondaryColor: "#ffffff",
  } as Club;
}

function buildCompetitionBreakdownForData(
  matches: number,
  goals: number,
  assists: number,
  averageRating: number,
  position: string,
  attributes: Record<string, number> = {},
  clubObj: Club,
  leagueName: string,
  leagueFinish: number = 3,
  stageData: SeasonStageData,
  opts: {
    cleanSheets?: number;
    saves?: number;
    yellowCards?: number;
    redCards?: number;
    shots?: number;
    shotsOnTarget?: number;
    xG?: number;
    xA?: number;
    keyPasses?: number;
    passes?: number;
    completedPasses?: number;
    dribbles?: number;
    completedDribbles?: number;
    tackles?: number;
    tacklesWon?: number;
    interceptions?: number;
    clearances?: number;
    starts?: number;
    subs?: number;
    nationalMatches?: number;
    nationalGoals?: number;
    nationalAssists?: number;
    internationalTournament?: any;
    playerNation?: string;
    year?: number;
    trophies?: string[];
  }
): CompetitionStatDetail[] {
  const totalM = Math.max(1, matches || 0);
  const totalG = goals || 0;
  const totalA = assists || 0;
  const posUpper = (position || "ST").toUpperCase();
  const isGK = posUpper === "GK";
  const isCB = posUpper === "CB";
  const isFB = ["LB", "RB", "LWB", "RWB", "FB"].includes(posUpper);
  const isDM = ["CDM", "DM"].includes(posUpper);
  const isCM = posUpper === "CM";
  const isAM = ["CAM", "AM", "LM", "RM"].includes(posUpper);
  const isWinger = ["LW", "RW", "WING"].includes(posUpper);
  const isStriker = ["ST", "CF", "STRIKER"].includes(posUpper);

  const defaultShotsPerMatch = isGK ? 0 : isCB ? 0.4 : isFB ? 0.6 : isDM ? 0.9 : isCM ? 1.4 : isAM ? 2.2 : isWinger ? 2.8 : 3.4;
  const totalShots = typeof opts.shots === "number" && opts.shots > 0 ? opts.shots : (isGK ? 0 : Math.max(totalG, Math.round(totalM * defaultShotsPerMatch + totalG * 0.7)));

  const defaultOnTargetPct = isGK ? 0 : isStriker ? 0.48 : isWinger ? 0.44 : isAM ? 0.42 : 0.38;
  const totalShotsOnTarget = typeof opts.shotsOnTarget === "number" && opts.shotsOnTarget > 0 ? opts.shotsOnTarget : Math.max(totalG, Math.min(totalShots, Math.round(totalShots * defaultOnTargetPct)));

  const finishingVal = attributes.finishing || 65;
  const passVisVal = ((attributes.passing || 60) + (attributes.vision || 60)) / 2;

  let fallbackXG = 0;
  let fallbackXA = 0;
  if (!isGK) {
    let convRatio = 1.0 + (finishingVal - 75) * 0.012;
    convRatio = Math.max(0.65, Math.min(1.40, convRatio));
    fallbackXG = totalG > 0 ? totalG / convRatio : totalShots * 0.08;

    let aConvRatio = 1.0 + (passVisVal - 75) * 0.01;
    aConvRatio = Math.max(0.70, Math.min(1.30, aConvRatio));
    const fallbackKeyPasses = Math.max(totalA, Math.round(totalM * (isAM ? 2.2 : isWinger ? 1.8 : isCM ? 1.5 : isFB ? 1.1 : isDM ? 0.8 : isStriker ? 0.7 : 0.2) + totalA * 0.6));
    fallbackXA = totalA > 0 ? totalA / aConvRatio : fallbackKeyPasses * 0.10;
  }

  const totalXG = typeof opts.xG === "number" && opts.xG > 0 ? opts.xG : Number(fallbackXG.toFixed(1));
  const totalKeyPasses = typeof opts.keyPasses === "number" && opts.keyPasses > 0 ? opts.keyPasses : (isGK ? 0 : Math.max(totalA, Math.round(totalM * (isAM ? 2.2 : isWinger ? 1.8 : isCM ? 1.5 : isFB ? 1.1 : isDM ? 0.8 : isStriker ? 0.7 : 0.2) + totalA * 0.6)));
  const totalXA = typeof opts.xA === "number" && opts.xA > 0 ? opts.xA : Number(fallbackXA.toFixed(1));

  const defaultBasePassAcc = isCB ? 91 : isDM ? 91 : isCM ? 87 : isFB ? 82 : isAM ? 81 : isWinger ? 78 : isStriker ? 75 : 68;
  const resolvedPassAcc = defaultBasePassAcc;

  const defaultPassesPerMatch = isDM ? 68 : isCM ? 64 : isCB ? 56 : isFB ? 52 : isAM ? 42 : isWinger ? 32 : isStriker ? 22 : 28;
  const totalPasses = typeof opts.passes === "number" && opts.passes > 0 ? opts.passes : Math.round(totalM * defaultPassesPerMatch);
  const totalCompletedPasses = typeof opts.completedPasses === "number" ? opts.completedPasses : Math.round(totalPasses * (resolvedPassAcc / 100));

  const defaultDribblesPerMatch = isWinger ? 5.2 : isAM ? 3.2 : isFB ? 2.2 : isStriker ? 1.8 : isCM ? 1.6 : isDM ? 0.9 : isCB ? 0.4 : 0;
  const totalDribbles = typeof opts.dribbles === "number" && opts.dribbles > 0 ? opts.dribbles : Math.round(totalM * defaultDribblesPerMatch);
  const defaultDribbleSuccessRate = isCB ? 0.78 : isDM ? 0.72 : isCM ? 0.68 : isAM ? 0.64 : isFB ? 0.62 : isWinger ? 0.60 : 0.58;
  const totalCompletedDribbles = typeof opts.completedDribbles === "number" ? opts.completedDribbles : Math.round(totalDribbles * defaultDribbleSuccessRate);

  const defaultTacklesPerMatch = isFB ? 2.8 : isDM ? 3.0 : isCM ? 2.2 : isCB ? 1.8 : isAM ? 1.1 : isWinger ? 0.9 : isStriker ? 0.5 : 0;
  const totalTackles = typeof opts.tackles === "number" && opts.tackles > 0 ? opts.tackles : Math.round(totalM * defaultTacklesPerMatch);
  const totalTacklesWon = typeof opts.tacklesWon === "number" ? opts.tacklesWon : Math.round(totalTackles * (isCB ? 0.80 : isDM ? 0.75 : 0.70));

  const defaultInterceptionsPerMatch = isCB ? 2.4 : isDM ? 2.5 : isFB ? 1.8 : isCM ? 1.4 : isAM ? 0.6 : isWinger ? 0.4 : isStriker ? 0.2 : 0;
  const totalInterceptions = typeof opts.interceptions === "number" ? opts.interceptions : Math.round(totalM * defaultInterceptionsPerMatch);

  const defaultClearancesPerMatch = isCB ? 4.8 : isFB ? 2.2 : isDM ? 1.6 : isCM ? 0.6 : 0.2;
  const totalClearances = typeof opts.clearances === "number" ? opts.clearances : Math.round(totalM * defaultClearancesPerMatch);

  const totalCleanSheets = opts.cleanSheets || 0;
  const totalSaves = opts.saves || 0;

  const natM = opts.nationalMatches || 0;
  const natG = opts.nationalGoals || 0;
  const natA = opts.nationalAssists || 0;

  // season.matches /season.goals / season.assists represent Club totals (national stats are tracked separately in nationalMatches/Goals/Assists)
  const resolvedLeagueLabel = leagueName || clubObj.league || "Premier League";
  const histSpec = getHistoricalLeagueSpec(resolvedLeagueLabel, opts.year || 2024);
  const maxLeagueGames = histSpec.matchesPerSeason || 38;

  const uclState = stageData.ucl;
  const cupState = stageData.domesticCup;

  const clubM = Math.max(1, totalM);
  const clubG = Math.max(0, totalG);
  const clubA = Math.max(0, totalA);

  let uclM = 0;
  if (uclState && uclState.isPlayerInUcl) {
    const stageStr = (uclState.playerReachedStage || "").toLowerCase();
    const maxPossibleUcl = stageStr.includes("champion") || stageStr.includes("winner") || stageStr.includes("final")
      ? 15
      : stageStr.includes("semi")
      ? 14
      : stageStr.includes("quarter")
      ? 12
      : 10;
    uclM = Math.min(maxPossibleUcl, Math.max(2, Math.round(clubM * 0.22)));
  }

  let cupM = 0;
  if (cupState && cupState.isPlayerInCup !== false) {
    const cupStageStr = (cupState.playerReachedStage || "").toLowerCase();
    const maxPossibleCup = cupStageStr.includes("winner") || cupStageStr.includes("final") ? 6 : cupStageStr.includes("semi") ? 5 : 4;
    cupM = Math.min(maxPossibleCup, Math.max(1, Math.round(clubM * 0.10)));
  }

  let leagueM = Math.min(maxLeagueGames, Math.max(1, clubM - uclM - cupM));
  // If clubM had excess games beyond maxLeagueGames, allocate remainder into continental/cup caps
  const remainderM = clubM - (leagueM + cupM + uclM);
  if (remainderM > 0) {
    if (uclState && uclState.isPlayerInUcl && uclM < 15) {
      const addUcl = Math.min(15 - uclM, remainderM);
      uclM += addUcl;
    }
    const stillRem = clubM - (leagueM + cupM + uclM);
    if (stillRem > 0) {
      cupM += stillRem;
    }
  }

  let leagueG = Math.min(clubG, Math.max(0, Math.round(clubG * (leagueM / Math.max(1, clubM)))));
  const nonLeagueG = Math.max(0, clubG - leagueG);
  let uclG = uclM > 0 ? Math.min(nonLeagueG, Math.round(nonLeagueG * (uclM / Math.max(1, uclM + cupM)))) : 0;
  let cupG = cupM > 0 ? Math.max(0, nonLeagueG - uclG) : 0;
  if (uclM === 0 && cupM === 0) {
    leagueG = clubG;
  }

  let leagueA = Math.min(clubA, Math.max(0, Math.round(clubA * (leagueM / Math.max(1, clubM)))));
  const nonLeagueA = Math.max(0, clubA - leagueA);
  let uclA = uclM > 0 ? Math.min(nonLeagueA, Math.round(nonLeagueA * (uclM / Math.max(1, uclM + cupM)))) : 0;
  let cupA = cupM > 0 ? Math.max(0, nonLeagueA - uclA) : 0;
  if (uclM === 0 && cupM === 0) {
    leagueA = clubA;
  }

  const competitionBreakdown: CompetitionStatDetail[] = [];

  const baseRating =
    typeof averageRating === "number" && !isNaN(averageRating) && averageRating > 0
      ? averageRating
      : 7.2;

  const rank = leagueFinish || 1;
  const finishText =
    rank === 1
      ? "1st Place - Champions 🏆"
      : rank <= 4
      ? `#${rank} Finish - UCL Qualification`
      : `#${rank} Finish in League`;

  const totalStarts = opts.starts ?? Math.round(totalM * 0.85);
  const totalSubs = opts.subs ?? Math.max(0, totalM - totalStarts);

  const leagueStarts = Math.round(leagueM * (totalStarts / totalM));
  const leagueSubs = Math.max(0, leagueM - leagueStarts);

  const leagueShots = Math.round(totalShots * (leagueM / totalM));
  const leagueShotsOnTarget = Math.min(leagueShots, Math.max(leagueG, Math.round(totalShotsOnTarget * (leagueM / totalM))));

  competitionBreakdown.push({
    id: "league",
    name: leagueName || clubObj.league || "Premier League",
    shortName: (leagueName || clubObj.league || "League").replace("Spanish ", ""),
    type: "league",
    matches: leagueM,
    starts: leagueStarts,
    subs: leagueSubs,
    goals: leagueG,
    assists: leagueA,
    averageRating: Number(baseRating.toFixed(2)),
    cleanSheets: Math.round(totalCleanSheets * (leagueM / totalM)),
    yellowCards: Math.round((opts.yellowCards || 2) * (leagueM / totalM)),
    redCards: Math.min(opts.redCards || 0, 1),
    xG: Number(((totalXG) * (leagueM / totalM)).toFixed(1)),
    xA: Number(((totalXA) * (leagueM / totalM)).toFixed(1)),
    shots: leagueShots,
    shotsOnTarget: leagueShotsOnTarget,
    keyPasses: Math.round(totalKeyPasses * (leagueM / totalM)),
    passes: Math.round(totalPasses * (leagueM / totalM)),
    completedPasses: Math.round(totalCompletedPasses * (leagueM / totalM)),
    dribbles: Math.round(totalDribbles * (leagueM / totalM)),
    completedDribbles: Math.round(totalCompletedDribbles * (leagueM / totalM)),
    tackles: Math.round(totalTackles * (leagueM / totalM)),
    tacklesWon: Math.round(totalTacklesWon * (leagueM / totalM)),
    interceptions: Math.round(totalInterceptions * (leagueM / totalM)),
    clearances: Math.round(totalClearances * (leagueM / totalM)),
    saves: totalSaves > 0 ? Math.round(totalSaves * (leagueM / totalM)) : undefined,
    stageReached: finishText,
    leagueTable: stageData.leagueTable,
  });

  if (cupM > 0 && cupState) {
    const cupStarts = Math.round(cupM * 0.8);
    const wonCup = cupState.winner === clubObj.name || cupState.currentStage === "WINNER";
    const cupRatingBonus = wonCup ? 0.25 : (cupG > 1 ? 0.15 : 0.05);
    const cupRating = Math.min(9.9, Math.max(5.8, baseRating + cupRatingBonus));
    const cupShots = Math.round(totalShots * (cupM / totalM));
    const cupShotsOnTarget = Math.min(cupShots, Math.max(cupG, Math.round(totalShotsOnTarget * (cupM / totalM))));

    competitionBreakdown.push({
      id: "cup",
      name: cupState.name || "Domestic Cup",
      shortName: cupState.name || "Cup",
      type: "cup",
      matches: cupM,
      starts: cupStarts,
      subs: cupM - cupStarts,
      goals: cupG,
      assists: cupA,
      averageRating: Number(cupRating.toFixed(2)),
      cleanSheets: Math.round(totalCleanSheets * (cupM / totalM)),
      yellowCards: Math.round((opts.yellowCards || 2) * (cupM / totalM)),
      redCards: 0,
      xG: Number(((totalXG) * (cupM / totalM)).toFixed(1)),
      xA: Number(((totalXA) * (cupM / totalM)).toFixed(1)),
      shots: cupShots,
      shotsOnTarget: cupShotsOnTarget,
      keyPasses: Math.round(totalKeyPasses * (cupM / totalM)),
      passes: Math.round(totalPasses * (cupM / totalM)),
      completedPasses: Math.round(totalCompletedPasses * (cupM / totalM)),
      dribbles: Math.round(totalDribbles * (cupM / totalM)),
      completedDribbles: Math.round(totalCompletedDribbles * (cupM / totalM)),
      tackles: Math.round(totalTackles * (cupM / totalM)),
      tacklesWon: Math.round(totalTacklesWon * (cupM / totalM)),
      interceptions: Math.round(totalInterceptions * (cupM / totalM)),
      clearances: Math.round(totalClearances * (cupM / totalM)),
      saves: totalSaves > 0 ? Math.round(totalSaves * (cupM / totalM)) : undefined,
      stageReached:
        cupState.playerReachedStage ||
        (wonCup ? "Winner 🏆" : "Semi-Finals"),
      cupState: cupState,
    });
  }

  if (uclM > 0 && uclState) {
    const uclStarts = Math.round(uclM * 0.9);
    const wonUcl = uclState.winner === clubObj.name || (uclState.currentStage === "FINISHED" && uclState.winner === clubObj.name);
    const uclRatingBonus = wonUcl ? 0.35 : (uclG > 1 ? 0.2 : 0.1);
    const uclRating = Math.min(9.9, Math.max(5.8, baseRating + uclRatingBonus));
    const uclShots = Math.round(totalShots * (uclM / totalM));
    const uclShotsOnTarget = Math.min(uclShots, Math.max(uclG, Math.round(totalShotsOnTarget * (uclM / totalM))));

    competitionBreakdown.push({
      id: "continental",
      name: uclState.name || "UEFA Champions League",
      shortName: uclState.shortName || "UCL",
      type: "continental",
      matches: uclM,
      starts: uclStarts,
      subs: uclM - uclStarts,
      goals: uclG,
      assists: uclA,
      averageRating: Number(uclRating.toFixed(2)),
      cleanSheets: Math.round(totalCleanSheets * (uclM / totalM)),
      yellowCards: Math.round((opts.yellowCards || 2) * (uclM / totalM)),
      redCards: 0,
      xG: Number(((totalXG) * (uclM / totalM)).toFixed(1)),
      xA: Number(((totalXA) * (uclM / totalM)).toFixed(1)),
      shots: uclShots,
      shotsOnTarget: uclShotsOnTarget,
      keyPasses: Math.round(totalKeyPasses * (uclM / totalM)),
      passes: Math.round(totalPasses * (uclM / totalM)),
      completedPasses: Math.round(totalCompletedPasses * (uclM / totalM)),
      dribbles: Math.round(totalDribbles * (uclM / totalM)),
      completedDribbles: Math.round(totalCompletedDribbles * (uclM / totalM)),
      tackles: Math.round(totalTackles * (uclM / totalM)),
      tacklesWon: Math.round(totalTacklesWon * (uclM / totalM)),
      interceptions: Math.round(totalInterceptions * (uclM / totalM)),
      clearances: Math.round(totalClearances * (uclM / totalM)),
      saves: totalSaves > 0 ? Math.round(totalSaves * (uclM / totalM)) : undefined,
      stageReached:
        uclState.playerReachedStage ||
        (wonUcl ? "Champions 🏆" : "Semi-Finals"),
      uclState: uclState,
    });
  }

  // Extra Silverware Cups & Super Cups won this season (League Cup, Domestic Super Cup, Continental Super Cup, FIFA Club World Cup)
  const wonTrophies = (opts.trophies || []).filter(Boolean);
  const seenBonusComp = new Set<string>(
    competitionBreakdown.map((c) => c.name.toLowerCase()),
  );
  for (const tr of wonTrophies) {
    const tLow = tr.toLowerCase();
    if (seenBonusComp.has(tLow)) continue;
    const isExtraCup =
      tLow.includes("super cup") ||
      tLow.includes("supercopa") ||
      tLow.includes("supercoppa") ||
      tLow.includes("supertaça") ||
      tLow.includes("community shield") ||
      tLow.includes("charity shield") ||
      tLow.includes("trophée des champions") ||
      tLow.includes("challenge des champions") ||
      tLow.includes("johan cru") ||
      tLow.includes("superpuchar") ||
      tLow.includes("campeón de campeones") ||
      tLow.includes("recopa") ||
      tLow.includes("campeones cup") ||
      tLow.includes("mtn 8") ||
      tLow.includes("club world cup") ||
      tLow.includes("intercontinental cup") ||
      tLow.includes("carabao") ||
      tLow.includes("efl cup") ||
      tLow.includes("league cup") ||
      tLow.includes("coupe de la ligue") ||
      tLow.includes("taça da liga") ||
      tLow.includes("ekstraklasa cup");
    if (!isExtraCup) continue;
    seenBonusComp.add(tLow);
    const isSuperOrGlobal =
      tLow.includes("super") ||
      tLow.includes("shield") ||
      tLow.includes("trophée") ||
      tLow.includes("cruyff") ||
      tLow.includes("cruijff") ||
      tLow.includes("recopa") ||
      tLow.includes("campeones") ||
      tLow.includes("campeón") ||
      tLow.includes("supertaça") ||
      tLow.includes("mtn 8") ||
      tLow.includes("club world") ||
      tLow.includes("intercontinental");
    const isGlobalOrContSup =
      tLow.includes("club world") ||
      tLow.includes("intercontinental") ||
      tLow.includes("uefa super cup") ||
      tLow.includes("caf super cup") ||
      tLow.includes("asian super cup") ||
      tLow.includes("recopa") ||
      tLow.includes("campeones cup");
    const estApps = tLow.includes("club world")
      ? 4
      : isSuperOrGlobal
        ? 1
        : 4;
    const estGoals = clubG >= 15 ? (estApps >= 3 ? 2 : 1) : 0;
    const estAssists = clubA >= 8 ? 1 : 0;
    competitionBreakdown.push({
      id: `bonus_${tr.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`,
      name: tr,
      shortName: tr,
      type: isGlobalOrContSup ? "continental" : isSuperOrGlobal ? "super_cup" : "cup",
      matches: estApps,
      starts: estApps,
      subs: 0,
      goals: estGoals,
      assists: estAssists,
      averageRating: Number(Math.min(9.9, baseRating + 0.25).toFixed(2)),
      cleanSheets: totalCleanSheets > 0 ? Math.min(estApps, 1) : 0,
      yellowCards: 0,
      redCards: 0,
      xG: Number((estGoals * 0.85).toFixed(1)),
      xA: Number((estAssists * 0.85).toFixed(1)),
      shots: estGoals * 2 + estApps,
      shotsOnTarget: Math.max(estGoals, estApps),
      keyPasses: estAssists + estApps,
      passes: estApps * 38,
      completedPasses: Math.round(estApps * 38 * 0.84),
      dribbles: estApps * 2,
      completedDribbles: estApps,
      tackles: estApps * 2,
      tacklesWon: estApps,
      interceptions: estApps,
      clearances: estApps,
      stageReached: "Champions 🏆",
    });
  }

  if (natM > 0) {
    const tourney = opts.internationalTournament;
    const tourneyName = tourney ? tourney.type : "International Matches";
    const natRatingBonus = (natG > 0 ? 0.15 : 0) + (natA > 0 ? 0.1 : 0);
    const natRating = Math.min(9.9, Math.max(5.8, baseRating + natRatingBonus));
    const natShots = Math.round(natG * 3.2 + natM * 1.2);
    const natShotsOnTarget = Math.min(natShots, Math.max(natG, Math.round(natShots * 0.52)));

    competitionBreakdown.push({
      id: "national",
      name: `${opts.playerNation || "National"} Team (${tourneyName})`,
      shortName: `${opts.playerNation || "National"} NT`,
      type: "national",
      matches: natM,
      starts: natM,
      subs: 0,
      goals: natG,
      assists: natA,
      averageRating: Number(natRating.toFixed(2)),
      cleanSheets: Math.max(0, Math.round(natM * 0.3)),
      yellowCards: 0,
      redCards: 0,
      xG: Number((natG * 0.88 + natM * 0.08).toFixed(1)),
      xA: Number((natA * 0.86 + natM * 0.1).toFixed(1)),
      shots: natShots,
      shotsOnTarget: natShotsOnTarget,
      keyPasses: Math.round(natA * 2 + natM * 1.2),
      passes: Math.round(natM * 36),
      completedPasses: Math.round(natM * 36 * 0.83),
      dribbles: Math.round(natM * 2.2),
      completedDribbles: Math.round(natM * 2.2 * 0.64),
      tackles: Math.round(natM * 1.5),
      tacklesWon: Math.round(natM * 1.5 * 0.72),
      interceptions: Math.round(natM * 1.1),
      clearances: Math.round(natM * 0.8),
      stageReached: tourney ? tourney.currentStage || "Tournament Fixtures" : "International Fixtures",
    });
  }

  return competitionBreakdown;
}

export function getDetailedSeasonStats(
  season: SeasonResult,
  clubObj?: Club | null,
  playerNation?: string
): DetailedSeasonData {
  if (!season) {
    const fallbackClub = resolveClubObject("Real Madrid", "La Liga", 2025, clubObj);
    const fallbackStage = generateFullSeasonStageData(fallbackClub, 2025, {
      year: 2025,
      age: 20,
      club: "Real Madrid",
      league: "La Liga",
      matches: 0,
      goals: 0,
      assists: 0,
      averageRating: 7.0,
      trophies: [],
      individualAwards: [],
      events: [],
      manager: "Coach",
      story: [],
      dribbles: 0,
      passAccuracy: 80,
      keyPasses: 0,
      tackles: 0,
      interceptions: 0,
      cleanSheets: 0,
    } as SeasonResult, { skipWorldMutation: true });
    return {
      stageData: fallbackStage,
      competitionBreakdown: [],
    };
  }

  // 1. Check if season has multiple stints or transferred mid-season (e.g. "Club1 & Club2")
  let rawStints: ClubStint[] = [];
  if (season.stints && season.stints.length > 0) {
    rawStints = season.stints;
  } else if (season.club && season.club.includes(" & ")) {
    const parts = season.club.split(" & ").map((s) => s.trim());
    const totalM = Math.max(2, season.matches || 0);
    const m1 = Math.round(totalM * 0.48);
    const m2 = totalM - m1;
    const g1 = Math.round((season.goals || 0) * 0.45);
    const g2 = (season.goals || 0) - g1;
    const a1 = Math.round((season.assists || 0) * 0.45);
    const a2 = (season.assists || 0) - a1;

    rawStints = [
      {
        club: parts[0],
        league: season.league || "Premier League",
        period: "first_half",
        matches: m1,
        goals: g1,
        assists: a1,
        averageRating: season.averageRating || 7.2,
        leagueFinish: season.leagueFinish || 6,
        cleanSheets: Math.round((season.cleanSheets || 0) * 0.5),
        yellowCards: Math.round((season.yellowCards || 2) * 0.5),
        redCards: 0,
      },
      {
        club: parts[1],
        league: season.league || "Premier League",
        period: "second_half",
        matches: m2,
        goals: g2,
        assists: a2,
        averageRating: season.averageRating || 7.4,
        leagueFinish: season.leagueFinish || 2,
        cleanSheets: Math.max(0, (season.cleanSheets || 0) - Math.round((season.cleanSheets || 0) * 0.5)),
        yellowCards: Math.max(0, (season.yellowCards || 2) - Math.round((season.yellowCards || 2) * 0.5)),
        redCards: season.redCards || 0,
      },
    ];
  }

  // 2. Build detailed stint entries if multiple stints exist
  let calculatedStints: DetailedStintData[] | undefined = undefined;
  if (rawStints.length > 1) {
    calculatedStints = rawStints.map((stint, idx) => {
      const stintClub = resolveClubObject(stint.club, stint.league, season.year, clubObj);
      const stintSeasonResult: SeasonResult = {
        ...season,
        club: stint.club,
        league: stint.league || stintClub.league,
        leagueFinish: stint.leagueFinish || 3,
        matches: stint.matches,
        goals: stint.goals,
        assists: stint.assists,
        averageRating: stint.averageRating,
        cleanSheets: stint.cleanSheets || 0,
        trophies: stint.trophies || [],
      };

      const stintStageData = stint.stageData && stint.stageData.leagueTable
        ? stint.stageData
        : generateFullSeasonStageData(stintClub, season.year || 2025, stintSeasonResult, {
            skipWorldMutation: true,
            fixedLeagueTable: idx === rawStints.length - 1 ? season.leagueTableSnapshot : undefined,
          });

      const stintBreakdown = buildCompetitionBreakdownForData(
        stint.matches,
        stint.goals,
        stint.assists,
        stint.averageRating,
        season.position || "ST",
        season.attributes || {},
        stintClub,
        stint.league || stintClub.league,
        stint.leagueFinish || 3,
        stintStageData,
        {
          cleanSheets: stint.cleanSheets,
          yellowCards: stint.yellowCards,
          redCards: stint.redCards,
          shots: stint.shots,
          shotsOnTarget: stint.shotsOnTarget,
          xG: stint.xG,
          xA: stint.xA,
          keyPasses: stint.keyPasses,
          passes: stint.passes,
          completedPasses: stint.completedPasses,
          dribbles: stint.dribbles,
          completedDribbles: stint.completedDribbles,
          tackles: stint.tackles,
          tacklesWon: stint.tacklesWon,
          interceptions: stint.interceptions,
          clearances: stint.clearances,
          starts: stint.starts,
          subs: stint.subs,
          year: season.year,
          trophies: stint.trophies,
        }
      );

      return {
        stint,
        clubObj: stintClub,
        stageData: stintStageData,
        competitionBreakdown: stintBreakdown,
      };
    });
  }

  // 3. Resolve the primary club for the overall season
  const primaryClubName = rawStints.length > 0 ? rawStints[rawStints.length - 1].club : season.club;
  const primaryLeagueName = rawStints.length > 0 ? rawStints[rawStints.length - 1].league : season.league;
  const playerClub = resolveClubObject(primaryClubName, primaryLeagueName, season.year, clubObj);

  // 4. Generate or use primary stageData
  let stageData: SeasonStageData;
  if (season.stageData && season.stageData.leagueTable) {
    stageData = season.stageData;
  } else if (calculatedStints && calculatedStints.length > 0) {
    stageData = calculatedStints[calculatedStints.length - 1].stageData;
  } else {
    stageData = generateFullSeasonStageData(
      playerClub,
      season.year || 2025,
      season,
      {
        skipWorldMutation: true,
        fixedLeagueTable: season.leagueTableSnapshot,
      }
    );
  }

  // 5. Generate overall combined competition breakdown
  const competitionBreakdown = buildCompetitionBreakdownForData(
    season.matches || 0,
    season.goals || 0,
    season.assists || 0,
    season.averageRating || 7.2,
    season.position || "ST",
    season.attributes || {},
    playerClub,
    season.league || playerClub.league,
    season.leagueFinish || 3,
    stageData,
    {
      cleanSheets: season.cleanSheets,
      saves: season.saves,
      yellowCards: season.yellowCards,
      redCards: season.redCards,
      shots: season.shots,
      shotsOnTarget: season.shotsOnTarget,
      xG: season.xG,
      xA: season.xA,
      keyPasses: season.keyPasses,
      passes: season.passes,
      completedPasses: season.completedPasses,
      dribbles: season.dribbles,
      completedDribbles: season.completedDribbles,
      tackles: season.tackles,
      tacklesWon: season.tacklesWon,
      interceptions: season.interceptions,
      clearances: season.clearances,
      starts: season.starts,
      subs: season.subs,
      nationalMatches: season.nationalMatches,
      nationalGoals: season.nationalGoals,
      nationalAssists: season.nationalAssists,
      internationalTournament: season.internationalTournament,
      playerNation: playerNation,
      year: season.year,
      trophies: season.trophies,
    }
  );

  return {
    stageData,
    competitionBreakdown,
    stints: calculatedStints,
  };
}
