import {
  CustomPlayer,
  SeasonResult,
  Club,
  Manager,
  HistoricalPlayerSeason,
  PlayerAttributes,
} from "../types";
import { CLUBS } from "../data/db";
import { formatTransferFee } from "../utils/contractFormatter";
import { getGameStorage } from "../utils/storage";
import { resolveClubInfo, assignShirtNumber, getCupNameForLeague, getLeagueTier, getPromotedLeague, getRelegatedLeague, getLeagueProfile, isReserveOrBTeam, getReserveParentClubName, canClubPromote } from "../utils/clubUtils";
import {
  getLeagueCupNameForLeague,
  getSuperCupNameForLeague,
  getContinentalTrophySpecForLeague,
  canonicalizeClubName,
} from "./SeasonStageEngine";
import { calculateSofascoreSeasonRating } from "../utils/sofascoreRating";
import {
  isClubActiveInYear,
  getHistoricalClubDisplayName,
  getInternationalTournamentsForYear,
  getBalancedWorldClubsForYear,
  getCareerOverridesVersion,
  getCareerClubMomentum,
  getCareerClubRecord,
  getCareerDivisionOverride,
  getHistoricalLeagueSpec,
  evolveWorldLeaguesForSeason,
} from "../utils/historicalCompetitions";
import { RAW_PLAYERS } from "../data/players";
import { REAL_LIFE_WIKIPEDIA_DB } from "../data/realLifeWikipediaDatabase";
import {
  getScenarioPlayerSignature,
  getScenarioTeammateSynergy,
} from "../data/scenarioPlayerProfiles";
import { getHistoricalAwardsForYear } from "../data/awardsHistory";
import { generateStory } from "./StoryGenerator";
import { simulateSeasonLayered, TacticalContext } from "./LayeredMatchSimulation";
import { applyIdentityAttributes, getIdentityMatchModifiers } from "../data/identities";
import { calculateGoatScore } from "../utils/goatScore";
import {
  evaluateAndProgressRecords,
  evaluateTeamOfTheSeason,
} from "../data/recordsBook";
import {
  getPotentialValue,
  getPotentialTier,
  calculateOvr,
  calculateDynamicPotentialProgress,
  getLeagueAndClubStandard,
  getHistoricalClubEraProfile,
  applySeasonAttributeProgression,
  selectRealisticTransferClub,
  pickRealisticStartingClub,
  calculateEraCalibratedMarketValue,
  calculateEraTransferFee,
  normalizePeakConfig,
  getPeakCurvePresetMeta,
} from "../utils/ovrSystem";
import {
  calculateLifestyleEffects,
} from "../utils/lifestyleEngine";
import {
  AwardCandidate,
  evaluateBallonDor,
  evaluateFifaTheBest,
  evaluateGoldenBoy,
  evaluateKopaTrophy,
  evaluateUefaBestPlayer,
  evaluateIffhsPlaymaker,
  evaluateIffhsBestGoalscorer,
  evaluateGerdMullerTrophy,
  evaluateContinentalPlayerOfYear,
  evaluatePuskasAward,
  evaluateLeaguePlayerOfSeason,
  checkTeamOfTheSeasonPass,
  evaluateGoldenBoot,
  generateCalibratedGoldenBootCandidates,
  evaluateEuropeanGoldenShoe,
  evaluatePlaymakerAward,
  evaluateGoalkeeperAwards,
  evaluateDefenderAwards,
  evaluateWorldCupGoldenBall,
  evaluateWorldCupGoldenBoot,
} from "../utils/awardsSystem";
import { PuskasGoalDetails } from "../types";

export const getRandomInt = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min + 1)) + min;
export const sample = <T>(arr: T[]) => arr[getRandomInt(0, arr.length - 1)];

export function getNationConfederation(nation: string): "UEFA" | "CONMEBOL" | "CAF" | "AFC" | "CONCACAF" {
  const southAmerica = ["Brazil", "Argentina", "Uruguay", "Colombia", "Chile", "Peru", "Ecuador", "Paraguay", "Bolivia", "Venezuela"];
  const africa = ["Senegal", "Egypt", "Nigeria", "Morocco", "Ivory Coast", "Côte d'Ivoire", "Algeria", "Cameroon", "Ghana", "Mali", "South Africa", "Liberia", "Togo", "Gabon", "Zambia", "Tunisia", "DR Congo", "Guinea", "Burkina Faso", "Angola"];
  const concacaf = ["USA", "United States", "Mexico", "Canada", "Costa Rica", "Jamaica", "Panama", "Honduras", "El Salvador"];
  const asia = ["Japan", "South Korea", "Korea Republic", "Iran", "Saudi Arabia", "Australia", "Qatar", "UAE", "Iraq", "Uzbekistan", "China", "India", "New Zealand"];
  if (southAmerica.includes(nation)) return "CONMEBOL";
  if (africa.includes(nation)) return "CAF";
  if (concacaf.includes(nation)) return "CONCACAF";
  if (asia.includes(nation)) return "AFC";
  return "UEFA";
}

export const simulateInternationalSeason = (currentAbility: number, year: number, playerNation: string, pos: string, attributes?: any) => {
  let matches = 0;
  let goals = 0;
  let assists = 0;
  const posUpper = (pos || "ST").toUpperCase();

  // Determine if player is good enough to be called up for their national team
  const topPowerhouses = ["Brazil", "France", "Argentina", "England", "Spain", "Germany", "Portugal", "Italy", "Netherlands"];
  const isPowerhouse = topPowerhouses.includes(playerNation);
  const minCallupOvr = isPowerhouse ? 74 : 65;

  if (currentAbility >= minCallupOvr) {
    const confed = getNationConfederation(playerNation);
    const activeTournaments = getInternationalTournamentsForYear(year).filter(
      (t) =>
        t.confederation === "FIFA" ||
        t.confederation === confed ||
        (t.confederation === "INTERCONTINENTAL" && (confed === "UEFA" || confed === "CONMEBOL"))
    );

    // Base international matches (qualifiers, friendlies, nations league group)
    // Calibrated so non-tournament years average 4-7 national games, and tournament years reach 8-13 total
    const baseMin = year < 1975 ? 2 : 3;
    const baseMax = year < 1970 ? 4 : year < 1995 ? 6 : 7;
    matches = getRandomInt(baseMin, baseMax);

    // Add authentic era-calibrated tournament matches if a tournament is active for this confederation in this year
    for (const tourney of activeTournaments) {
      if (tourney.shortName === "Finalissima") {
        if (Math.random() < 0.25) matches += 1;
      } else if (tourney.shortName === "UNL" || tourney.shortName === "Nations League") {
        matches += getRandomInt(1, 2);
      } else {
        // Group stage (3 games) + knockout run (1-4 games depending on nation strength & run depth)
        const deepRunRoll = Math.random() + (isPowerhouse ? 0.22 : 0) + (currentAbility >= 86 ? 0.12 : 0);
        const minTourneyGames = 3;
        const maxTourneyGames = deepRunRoll > 0.85 ? tourney.maxMatches : Math.max(4, tourney.maxMatches - 2);
        matches += getRandomInt(minTourneyGames, maxTourneyGames);
      }
    }

    // Calculate goals and assists based on position and OVR (covering all position codes)
    let gpm = 0;
    let apm = 0;

    if (["ST", "CF", "STRIKER"].includes(posUpper)) {
      gpm = Math.max(0.08, (currentAbility - 65) * 0.018 + 0.16);
      apm = Math.max(0.04, (currentAbility - 65) * 0.008 + 0.06);
    } else if (["LW", "RW", "WING"].includes(posUpper)) {
      gpm = Math.max(0.06, (currentAbility - 65) * 0.014 + 0.11);
      apm = Math.max(0.06, (currentAbility - 65) * 0.012 + 0.09);
    } else if (["CAM", "AM"].includes(posUpper)) {
      gpm = Math.max(0.05, (currentAbility - 65) * 0.010 + 0.07);
      apm = Math.max(0.08, (currentAbility - 65) * 0.015 + 0.12);
    } else if (["CM", "LM", "RM"].includes(posUpper)) {
      gpm = Math.max(0.03, (currentAbility - 65) * 0.006 + 0.04);
      apm = Math.max(0.05, (currentAbility - 65) * 0.011 + 0.08);
    } else if (["CDM", "DM", "LB", "RB", "LWB", "RWB", "FB"].includes(posUpper)) {
      gpm = Math.max(0.01, (currentAbility - 65) * 0.003 + 0.01);
      apm = Math.max(0.02, (currentAbility - 65) * 0.006 + 0.03);
    } else if (posUpper === "CB") {
      gpm = Math.max(0.01, (currentAbility - 65) * 0.0025 + 0.01);
      apm = Math.max(0.01, (currentAbility - 65) * 0.002 + 0.01);
    }

    if (attributes) {
      const paceAvg = ((attributes.pace || 70) + (attributes.acceleration || 70)) / 2;
      const vision = attributes.vision || 70;
      const passing = attributes.passing || 70;
      const finishing = attributes.finishing || 70;
      const positioning = attributes.positioning || 70;

      if (paceAvg >= 78 && vision >= 75 && passing >= 75) {
        apm *= 1.25;
      } else if (paceAvg >= 72 && vision >= 72) {
        apm *= 1.12;
      }

      if (paceAvg >= 78 && finishing >= 76 && positioning >= 75 && !["CAM", "AM", "CM"].includes(posUpper)) {
        gpm *= 1.22;
      } else if (finishing >= 80 && positioning >= 78) {
        gpm *= 1.12;
      }
    }

    if (currentAbility >= 88) {
      gpm *= 1.15;
      apm *= 1.15;
    }

    // Natural tournament/qualifier streak variance + player quality stability
    const stabilityBoost = currentAbility >= 88 ? 0.12 : currentAbility >= 80 ? 0.05 : 0;
    const intFormG = Math.max(0.55, 0.65 + stabilityBoost + Math.random() * 0.72);
    const intFormA = Math.max(0.55, 0.65 + stabilityBoost + Math.random() * 0.72);
    const expectedG = matches * gpm * intFormG;
    const expectedA = matches * apm * intFormA;

    goals = Math.floor(expectedG) + (Math.random() < (expectedG - Math.floor(expectedG)) ? 1 : 0);
    assists = Math.floor(expectedA) + (Math.random() < (expectedA - Math.floor(expectedA)) ? 1 : 0);

    // Logical realism bounds relative to appearances
    const maxGoalsPerGame = ["ST", "CF", "STRIKER"].includes(posUpper) ? 1.8 : ["LW", "RW", "CAM", "AM"].includes(posUpper) ? 1.2 : 0.75;
    goals = Math.max(0, Math.min(Math.ceil(matches * maxGoalsPerGame), goals));
    assists = Math.max(0, Math.min(Math.ceil(matches * 1.15), assists));

    if (posUpper === "GK") {
      goals = 0;
      assists = matches >= 4 && Math.random() < 0.06 ? 1 : 0;
    }
  }

  return { matches, goals, assists };
};

export const getEraAdjustedClub = (club: Club, year: number): Club => {
  const canonName = canonicalizeClubName(club.name || "");
  const resolved = resolveClubInfo(canonName, CLUBS, year, club);
  let tier = resolved.tier ?? club.tier;
  let rep = resolved.reputation ?? club.reputation;
  const resolvedLeague = resolved.league || club.league;
  const resolvedCountry = resolved.country || club.country;

  // Apply year-by-year historical club era profile (1950–2035)
  const eraProfile = getHistoricalClubEraProfile(canonName, year, tier, rep);
  tier = eraProfile.tier as any;
  rep = eraProfile.reputation;

  if (canonName === "Manchester United") {
    if (year >= 1993 && year <= 2013) { tier = 1; rep = 94; }
    else if (year >= 1965 && year <= 1969) { tier = 1; rep = 93; }
    else if (year >= 1973 && year <= 1989) { tier = 2; rep = 83; }
    else if (year >= 2014) { tier = 2; rep = 85; }
  } else if (canonName === "Manchester City") {
    if (year >= 1968 && year <= 1977) { tier = 2; rep = 85; }
    else if (year < 2008) { tier = 3; rep = 75; }
    else if (year >= 2008 && year < 2012) { tier = 2; rep = 84; }
    else if (year >= 2012) { tier = 1; rep = 95; }
  } else if (canonName === "Chelsea") {
    if (year < 1996) { tier = 3; rep = 76; }
    else if (year < 2003) { tier = 2; rep = 83; }
    else if (year >= 2004 && year <= 2021) { tier = 1; rep = 93; }
    else if (year > 2021) { tier = 2; rep = 85; }
  } else if (canonName === "Arsenal") {
    if (year >= 1998 && year <= 2006) { tier = 1; rep = 94; }
    else if (year > 2006 && year <= 2022) { tier = 2; rep = 84; }
    else if (year > 2022) { tier = 1; rep = 92; }
  } else if (canonName === "Liverpool") {
    if (year >= 1975 && year <= 1990) { tier = 1; rep = 96; }
    else if (year > 1990 && year <= 2017) { tier = 2; rep = 85; }
    else if (year > 2017) { tier = 1; rep = 94; }
  } else if (canonName === "Tottenham") {
    if (year >= 1960 && year <= 1964) { tier = 1; rep = 91; }
    else if (year >= 2015 && year <= 2019) { tier = 1; rep = 90; }
    else if (year < 2005) { tier = 3; rep = 79; }
    else { tier = 2; rep = 84; }
  } else if (canonName === "Aston Villa") {
    if (year >= 1980 && year <= 1983) { tier = 1; rep = 90; }
  } else if (canonName === "Nottingham Forest") {
    if (year >= 1978 && year <= 1981) { tier = 1; rep = 92; }
  } else if (canonName === "Newcastle") {
    if (year >= 1995 && year <= 1997) { tier = 2; rep = 86; }
    else if (year >= 2023) { tier = 2; rep = 85; }
    else if (year > 2000 && year < 2022) { tier = 3; rep = 77; }
  } else if (canonName === "Leeds United") {
    if (year >= 1969 && year <= 1975) { tier = 1; rep = 90; }
    else if (year >= 1999 && year <= 2002) { tier = 2; rep = 87; }
    else if (year >= 2004 && year <= 2020) { tier = 4; rep = 70; }
  } else if (canonName === "Real Madrid") {
    tier = 1; rep = 95;
    if (year >= 2014 && year <= 2018) { rep = 98; }
    else if (year >= 1955 && year <= 1960) { rep = 98; }
    else if (year >= 2005 && year <= 2010) { rep = 91; }
  } else if (canonName === "Barcelona") {
    if (year >= 2008 && year <= 2015) { tier = 1; rep = 98; }
    else if (year >= 2000 && year <= 2004) { tier = 1; rep = 88; }
    else if (year >= 2021 && year <= 2023) { tier = 2; rep = 86; }
    else { tier = 1; rep = 93; }
  } else if (canonName === "Atlético Madrid") {
    if (year >= 2013 && year <= 2021) { tier = 1; rep = 92; }
    else if (year >= 2000 && year <= 2002) { tier = 4; rep = 72; }
    else if (year >= 2022) { tier = 1; rep = 89; }
    else { tier = 2; rep = 84; }
  } else if (canonName === "Valencia") {
    if (year >= 1999 && year <= 2004) { tier = 1; rep = 92; }
    else if (year >= 2018) { tier = 3; rep = 77; }
  } else if (canonName === "Deportivo La Coruña") {
    if (year >= 1993 && year <= 2004) { tier = 1; rep = 91; }
    else if (year > 2010) { tier = 4; rep = 70; }
  } else if (canonName === "AC Milan" || canonName === "Inter Milan") {
    if (year >= 1988 && year <= 2011) { tier = 1; rep = Math.max(rep, 94); }
    else if (year > 2011 && year < 2020) { tier = 2; rep = Math.min(rep, 85); }
  } else if (canonName === "Juventus") {
    if (year >= 2006 && year <= 2007) { tier = 4; rep = 75; }
    else if (year > 2007 && year <= 2011) { tier = 2; rep = 85; }
    else if (year >= 2021) { tier = 2; rep = 87; }
    else { tier = 1; rep = Math.max(rep, 93); }
  } else if (canonName === "Napoli") {
    if (year >= 1985 && year <= 1991) { tier = 1; rep = 93; }
    else if (year > 2000 && year < 2010) { tier = 3; rep = 75; }
    else if (year >= 2022) { tier = 1; rep = 91; }
  } else if (canonName === "AS Roma" || canonName === "Lazio") {
    if (year >= 1998 && year <= 2002) { tier = 1; rep = 90; }
  } else if (canonName === "Parma") {
    if (year >= 1993 && year <= 2001) { tier = 1; rep = 91; }
    else if (year >= 2015) { tier = 4; rep = 70; }
  } else if (canonName === "Sampdoria") {
    if (year >= 1989 && year <= 1992) { tier = 1; rep = 90; }
  } else if (canonName === "PSG") {
    if (year < 1974) { tier = 3; rep = 72; }
    else if (year >= 1993 && year <= 1997) { tier = 1; rep = 90; }
    else if (year >= 2013) { tier = 1; rep = 94; }
    else { tier = 2; rep = 81; }
  } else if (canonName === "Lyon") {
    if (year >= 2002 && year <= 2008) { tier = 1; rep = 91; }
  } else if (canonName === "Marseille") {
    if (year >= 1989 && year <= 1993) { tier = 1; rep = 93; }
  } else if (canonName === "Monaco") {
    if (year >= 2003 && year <= 2004) { tier = 1; rep = 89; }
    else if (year === 2017) { tier = 1; rep = 90; }
    else if (year >= 2011 && year <= 2013) { tier = 3; rep = 75; }
  } else if (canonName === "Bordeaux") {
    if (year >= 1984 && year <= 1987) { tier = 1; rep = 89; }
    else if (year >= 2008 && year <= 2010) { tier = 2; rep = 85; }
    else if (year >= 2022) { tier = 4; rep = 68; }
  } else if (canonName === "Saint-Étienne") {
    if (year >= 1974 && year <= 1981) { tier = 1; rep = 90; }
  } else if (canonName === "Bayern Munich") {
    if (year < 1966) { tier = 2; rep = 81; }
    else {
      tier = 1; rep = 95;
      if (year >= 2013 && year <= 2020) rep = 97;
      else if (year >= 1973 && year <= 1976) rep = 96;
    }
  } else if (canonName === "Borussia Dortmund") {
    if (year >= 1995 && year <= 1997) { tier = 1; rep = 93; }
    else if (year >= 2011 && year <= 2014) { tier = 1; rep = 92; }
    else if (year >= 1972 && year <= 1988) { tier = 3; rep = 77; }
    else if (year > 2000 && year < 2010) { tier = 2; rep = 80; }
    else { tier = 1; rep = 89; }
  } else if (canonName === "Bayer Leverkusen") {
    if (year >= 2000 && year <= 2002) { tier = 1; rep = 90; }
    else if (year >= 2023) { tier = 1; rep = 91; }
    else if (year < 1985) { tier = 3; rep = 74; }
  } else if (canonName === "Hamburger SV") {
    if (year >= 1979 && year <= 1983) { tier = 1; rep = 93; }
    else if (year >= 2018 && year < 2025) { tier = 4; rep = 72; }
    else if (year >= 2025) { tier = 3; rep = 76; }
  } else if (canonName === "Borussia Mönchengladbach") {
    if (year >= 1970 && year <= 1979) { tier = 1; rep = 92; }
  } else if (canonName === "Ajax") {
    if (year >= 1970 && year <= 1973) { tier = 1; rep = 96; }
    else if (year >= 1994 && year <= 1996) { tier = 1; rep = 94; }
    else if (year >= 2018 && year <= 2019) { tier = 1; rep = 90; }
    else { tier = 2; rep = 84; }
  } else if (canonName === "PSV") {
    if (year >= 1987 && year <= 1989) { tier = 1; rep = 90; }
    else if (year >= 2004 && year <= 2006) { tier = 1; rep = 89; }
  } else if (canonName === "Feyenoord") {
    if (year === 1970) { tier = 1; rep = 92; }
    else if (year === 2002) { tier = 2; rep = 86; }
  } else if (canonName === "Benfica") {
    if (year >= 1960 && year <= 1968) { tier = 1; rep = 95; }
    else if (year >= 1988 && year <= 1990) { tier = 1; rep = 90; }
  } else if (canonName === "Porto") {
    if (year === 1987 || (year >= 2003 && year <= 2004)) { tier = 1; rep = 92; }
  } else if (canonName === "Santos") {
    if (year >= 1960 && year <= 1968) { tier = 1; rep = 96; }
    else if (year >= 2024 && year <= 2024) { tier = 3; rep = 77; }
  } else if (canonName === "Flamengo") {
    if (year >= 1980 && year <= 1983) { tier = 1; rep = 93; }
    else if (year >= 2019) { tier = 2; rep = 87; }
  } else if (canonName === "São Paulo") {
    if (year >= 1991 && year <= 1993) { tier = 1; rep = 93; }
    else if (year >= 2005 && year <= 2008) { tier = 1; rep = 90; }
  } else if (canonName === "Boca Juniors") {
    if (year >= 2000 && year <= 2007) { tier = 1; rep = 92; }
  } else if (canonName === "River Plate") {
    if (year >= 1996 && year <= 1998) { tier = 1; rep = 90; }
    else if (year >= 2015 && year <= 2019) { tier = 1; rep = 91; }
  } else if (canonName === "Independiente") {
    if (year >= 1972 && year <= 1975) { tier = 1; rep = 93; }
  } else if (canonName === "Peñarol" || canonName === "Nacional") {
    if (year >= 1960 && year <= 1988) { tier = 2; rep = 88; }
  } else if (canonName === "Celtic") {
    if (year === 1967) { tier = 1; rep = 92; }
  } else if (canonName === "Rangers") {
    if (year === 1992 || year === 1993) { tier = 2; rep = 86; }
    else if (year >= 2012 && year <= 2016) { tier = 4; rep = 70; }
  } else if (canonName === "Steaua București") {
    if (year >= 1986 && year <= 1989) { tier = 1; rep = 90; }
  } else if (canonName === "Red Star Belgrade") {
    if (year === 1991) { tier = 1; rep = 91; }
  } else if (canonName === "Dynamo Kyiv") {
    if (year >= 1975 && year <= 1986) { tier = 1; rep = 90; }
    else if (year >= 1997 && year <= 1999) { tier = 1; rep = 89; }
  } else if (canonName === "Everton") {
    if (year >= 1984 && year <= 1987) { tier = 1; rep = 92; }
    else if (year >= 1962 && year <= 1970) { tier = 1; rep = 89; }
    else if (year >= 2021) { tier = 3; rep = 75; }
  } else if (canonName === "Wolverhampton Wanderers" || canonName === "Wolves") {
    if (year >= 1953 && year <= 1960) { tier = 1; rep = 92; }
    else if (year >= 2018 && year <= 2022) { tier = 2; rep = 81; }
  } else if (canonName === "Leicester City") {
    if (year >= 2015 && year <= 2021) { tier = 2; rep = 85; }
  } else if (canonName === "Atalanta") {
    if (year >= 2019) { tier = 1; rep = 89; }
    else if (year < 2016) { tier = 3; rep = 74; }
  } else if (canonName === "Fiorentina") {
    if (year >= 1955 && year <= 1969) { tier = 1; rep = 89; }
    else if (year >= 1995 && year <= 2001) { tier = 2; rep = 86; }
  } else if (canonName === "Torino") {
    if (year >= 1975 && year <= 1978) { tier = 1; rep = 89; }
  } else if (canonName === "Real Sociedad") {
    if (year >= 1980 && year <= 1983) { tier = 1; rep = 89; }
    else if (year >= 2020) { tier = 2; rep = 84; }
  } else if (canonName === "Athletic Club") {
    if (year >= 1982 && year <= 1985) { tier = 1; rep = 89; }
    else if (year >= 1955 && year <= 1958) { tier = 1; rep = 88; }
    else if (year >= 2023) { tier = 2; rep = 84; }
  } else if (canonName === "Sevilla") {
    if (year >= 2005 && year <= 2021) { tier = 2; rep = 87; }
    else if (year >= 2023) { tier = 3; rep = 78; }
  } else if (canonName === "Villarreal") {
    if (year >= 2005 && year <= 2022) { tier = 2; rep = 85; }
  } else if (canonName === "Werder Bremen") {
    if (year >= 1987 && year <= 1995) { tier = 1; rep = 89; }
    else if (year >= 2003 && year <= 2009) { tier = 1; rep = 88; }
  } else if (canonName === "Schalke 04") {
    if (year >= 2001 && year <= 2018) { tier = 2; rep = 85; }
    else if (year >= 2021) { tier = 4; rep = 70; }
  } else if (canonName === "VfB Stuttgart") {
    if (year >= 1984 && year <= 1992) { tier = 1; rep = 88; }
    else if (year === 2007 || year >= 2023) { tier = 2; rep = 84; }
  } else if (canonName === "Stade de Reims") {
    if (year >= 1953 && year <= 1962) { tier = 1; rep = 93; }
  } else if (canonName === "Sporting CP") {
    if (year >= 2020) { tier = 1; rep = 88; }
    else if (year >= 1950 && year <= 1955) { tier = 1; rep = 89; }
  } else if (canonName === "Palmeiras") {
    if (year >= 1960 && year <= 1974) { tier = 1; rep = 91; }
    else if (year >= 2018) { tier = 1; rep = 90; }
  } else if (canonName === "Botafogo") {
    if (year >= 1961 && year <= 1968) { tier = 1; rep = 91; }
    else if (year >= 2023) { tier = 2; rep = 86; }
  } else if (canonName === "Al-Hilal") {
    if (year >= 2019) { tier = 2; rep = 86; }
  }

  // Smooth Continuous Multi-Decade Club Evolution Engine (2025+ & Long Career Continuity)
  if (year >= 2025) {
    const yearsAhead = year - 2025;
    let nameHash = 0;
    for (let i = 0; i < canonName.length; i++) {
      nameHash = (nameHash * 31 + canonName.charCodeAt(i)) % 997;
    }
    // Dual-frequency smooth wave (no abrupt 4-year block jumps)
    const slowPhase = (nameHash * 0.13) + yearsAhead * 0.24;
    const fastPhase = (nameHash * 0.37) + yearsAhead * 0.58;
    const wave = Math.sin(slowPhase) * 0.72 + Math.cos(fastPhase) * 0.28;

    const sleepingGiants = new Set([
      "AC Milan", "Inter Milan", "Juventus", "Napoli", "AS Roma", "Atalanta", "Aston Villa",
      "Newcastle", "Chelsea", "Manchester United", "Tottenham", "Borussia Dortmund",
      "Bayer Leverkusen", "RB Leipzig", "Atlético Madrid", "Valencia", "Athletic Club",
      "Real Sociedad", "Sevilla", "Villarreal", "Ajax", "PSV", "Feyenoord", "Benfica", "Porto",
      "Sporting CP", "Marseille", "Lyon", "Monaco", "Lille", "Galatasaray", "Fenerbahçe",
      "Flamengo", "Palmeiras", "Boca Juniors", "River Plate", "Al-Hilal", "Inter Miami", "LAFC",
    ]);

    if (sleepingGiants.has(canonName)) {
      const repDelta = Math.round(wave * 5.5);
      rep = Math.max(76, Math.min(96, rep + repDelta));
      if (wave > 0.45 && rep >= 88) {
        tier = 1;
      } else if (wave < -0.55 && tier <= 2 && rep <= 82) {
        tier = Math.min(3, tier + 1) as any;
      }
    } else if (tier === 1) {
      // Even elite super-clubs experience natural rebuild cycles (~-4 to +2)
      const eliteDelta = Math.round(wave * 2.8 - 0.6);
      rep = Math.max(87, Math.min(98, rep + eliteDelta));
    } else if (tier === 2) {
      const midDelta = Math.round(wave * 4.2);
      rep = Math.max(75, Math.min(91, rep + midDelta));
      if (rep >= 88) tier = 1;
    } else if (tier === 3 && wave > 0.58) {
      tier = 2;
      rep = Math.min(85, rep + Math.round((wave - 0.3) * 8));
    }
  }

  // Apply dynamic Career Mode promotion/relegation momentum, career title records & league tier ceiling
  const careerOverride = getCareerDivisionOverride(canonName);
  const effectiveLeague = careerOverride?.league || resolvedLeague;
  const momentum = getCareerClubMomentum(canonName);
  const careerRec = getCareerClubRecord(canonName);
  if (momentum !== 0) {
    rep = Math.max(58, Math.min(98, rep + momentum));
  }
  if (careerRec && careerRec.titles >= 2) {
    rep = Math.min(98, rep + Math.min(3, Math.floor(careerRec.titles / 2)));
  }

  const leagueSpec = getHistoricalLeagueSpec(effectiveLeague, year);
  const leagueDivTier = leagueSpec.tier;
  if (leagueDivTier >= 2) {
    // Keep lower-division clubs realistically scaled to their pyramid level
    if (leagueDivTier === 2) rep = Math.min(81, rep);
    else if (leagueDivTier === 3) rep = Math.min(75, rep);
    else rep = Math.min(70, rep);
    if (tier < leagueDivTier) tier = Math.min(4, leagueDivTier) as any;
  } else if (careerOverride && careerOverride.league === effectiveLeague) {
    // Preserve actual promoted/relegated club reputation instead of jumping minnows to elite 87+ rep
    const overrideRep =
      typeof careerOverride.reputation === "number" ? careerOverride.reputation : rep;
    rep = Math.max(66, Math.min(96, overrideRep));
    tier = (rep >= 86 ? 1 : rep >= 78 ? 2 : rep >= 70 ? 3 : 4) as any;
  }

  // Stature-aware clamping (keep Tier-1 / Tier-2 / Tier-3 / Tier-4 strictly coherent;
  // do not inflate newly-promoted low-rep clubs to 87+ elite superclub reputation)
  const isPromotedLowRep =
    Boolean(careerOverride && careerOverride.league === effectiveLeague) && rep < 84;
  if (!isPromotedLowRep) {
    if (tier === 1) rep = Math.max(87, Math.min(98, rep));
    else if (tier === 2) rep = Math.max(79, Math.min(89, rep));
    else if (tier === 3) rep = Math.max(70, Math.min(82, rep));
    else rep = Math.max(58, Math.min(73, rep));
  } else {
    rep = Math.max(66, Math.min(83, rep));
  }

  // Historically accurate league naming for pre-modern eras (e.g., First Division before 1992)
  let displayLeague = effectiveLeague;
  const effLow = (effectiveLeague || "").toLowerCase();
  if (effLow === "premier league" && year < 1992) {
    displayLeague = "First Division";
  } else if (effLow === "championship" && year < 1992) {
    displayLeague = "Second Division";
  } else if (effLow === "championship" && year < 2004) {
    displayLeague = "First Division";
  } else if (effLow === "league one" && year < 1992) {
    displayLeague = "Third Division";
  } else if (effLow === "league one" && year < 2004) {
    displayLeague = "Second Division";
  } else if (effLow === "league two" && year < 1992) {
    displayLeague = "Fourth Division";
  } else if (effLow === "league two" && year < 2004) {
    displayLeague = "Third Division";
  } else if (effLow === "ligue 1" && year < 2002) {
    displayLeague = "Division 1";
  } else if (effLow === "ligue 2" && year < 2002) {
    displayLeague = "Division 2";
  } else if (effLow === "primeira liga" && year < 1999) {
    displayLeague = "Primeira Divisão";
  }

  return { ...club, name: canonName || club.name, league: displayLeague, country: resolvedCountry, tier, reputation: rep };
};

const formatHistoricalLeagueName = (league: string, year: number): string => {
  const effLow = (league || "").toLowerCase();
  if (effLow === "premier league" && year < 1992) return "First Division";
  if (effLow === "championship" && year < 1992) return "Second Division";
  if (effLow === "championship" && year < 2004) return "First Division";
  if (effLow === "league one" && year < 1992) return "Third Division";
  if (effLow === "league one" && year < 2004) return "Second Division";
  if (effLow === "league two" && year < 1992) return "Fourth Division";
  if (effLow === "league two" && year < 2004) return "Third Division";
  if (effLow === "ligue 1" && year < 2002) return "Division 1";
  if (effLow === "ligue 2" && year < 2002) return "Division 2";
  if (effLow === "primeira liga" && year < 1999) return "Primeira Divisão";
  return league;
};

let _cachedEraClubsYear: number | null = null;
let _cachedEraClubsVersion: number = -1;
let _cachedEraClubsList: Club[] | null = null;

export const getEraAdjustedClubs = (year: number): Club[] => {
  const currentVersion = getCareerOverridesVersion();
  if (
    _cachedEraClubsList &&
    _cachedEraClubsYear === year &&
    _cachedEraClubsVersion === currentVersion
  ) {
    return _cachedEraClubsList;
  }
  const list = getBalancedWorldClubsForYear(year, CLUBS, getEraAdjustedClub).map((c) => {
    const eraLeague = formatHistoricalLeagueName(c.league, year);
    return eraLeague === c.league ? c : { ...c, league: eraLeague };
  });
  _cachedEraClubsYear = year;
  _cachedEraClubsVersion = currentVersion;
  _cachedEraClubsList = list;
  return list;
};

export const getTopRivalsForYear = (
  currentYear: number,
  excludeName: string = "",
  count: number = 4,
): { name: string; rating: number }[] => {
  const seenNames = new Set<string>();
  const activePlayers = RAW_PLAYERS.map((p) => {
    const birthYear = p.birthYear || p.peakYear - 26;
    const age = currentYear - birthYear;

    if (age < 18 || age > 39) return null;

    let ageModifier = 1.0;
    if (age < 21) ageModifier = 0.8 + (age - 18) * 0.05;
    else if (age < 26) ageModifier = 0.9 + (age - 21) * 0.02;
    else if (age <= 29) ageModifier = 1.0;
    else if (age <= 32) ageModifier = 1.0 - (age - 29) * 0.02;
    else if (age <= 36) ageModifier = 0.94 - (age - 32) * 0.05;
    else ageModifier = 0.74 - (age - 36) * 0.08;

    if (
      [
        "Cristiano Ronaldo",
        "Lionel Messi",
        "Luka Modrić",
        "Luka Modric",
        "Zlatan Ibrahimović",
      ].includes(p.name)
    ) {
      if (age > 30) ageModifier += 0.05;
    }

    let basePeak = 88;
    if (p.overrides) {
      const o = p.overrides as any;
      let overScore = 0;
      if (o.finishing) overScore += parseInt(o.finishing) / 100;
      if (o.dribbling) overScore += parseInt(o.dribbling) / 100;
      if (o.passing) overScore += parseInt(o.passing) / 100;
      basePeak = Math.min(94, basePeak + overScore);
    }

    if (
      [
        "Lionel Messi",
        "Cristiano Ronaldo",
        "Pelé",
        "Pele",
        "Diego Maradona",
      ].includes(p.name)
    )
      basePeak = 98;
    else if (
      [
        "Zinedine Zidane",
        "Zidane",
        "Ronaldo Nazário",
        "Ronaldo Nazario",
        "Johan Cruyff",
        "Michel Platini",
        "Marco van Basten",
        "Eusébio",
        "Eusebio",
        "Alfredo Di Stéfano",
        "Franz Beckenbauer",
        "Gerd Müller",
        "Gerd Muller",
        "Andrés Iniesta",
      ].includes(p.name)
    )
      basePeak = 96;
    else if (
      [
        "Neymar",
        "Ronaldinho",
        "Erling Haaland",
        "Kylian Mbappé",
        "Kylian Mbappe",
        "Thierry Henry",
        "Kaká",
        "Kaka",
        "Luka Modrić",
        "Luka Modric",
        "Karim Benzema",
        "Luis Suárez",
        "Luis Suarez",
        "Robert Lewandowski",
        "Bobby Charlton",
        "George Best",
        "Zico",
        "Garrincha",
        "Luís Figo",
        "Figo",
        "Rivaldo",
        "Romário",
        "Wayne Rooney",
        "Xavi",
        "Paolo Maldini",
        "Franco Baresi",
        "Gianluigi Buffon",
        "Manuel Neuer",
        "Iker Casillas",
        "Roberto Baggio",
        "Ruud Gullit",
        "Kevin De Bruyne",
        "Mohamed Salah",
        "Gareth Bale",
        "Lamine Yamal",
        "Vinícius Júnior",
        "Jude Bellingham",
        "Rodri",
        "Florian Wirtz",
        "Harry Kane",
        "Cole Palmer",
        "Jamal Musiala",
        "Bukayo Saka",
        "Ousmane Dembélé",
      ].includes(p.name)
    )
      basePeak = 95;

    const form = Math.random() * 0.1 - 0.05;
    const dynamicOverall = basePeak * (ageModifier + form);

    return { name: p.name, rating: dynamicOverall };
  }).filter((p) => {
    if (p === null) return false;
    const cleanName = p.name.trim().toLowerCase();
    const cleanExclude = excludeName.trim().toLowerCase();
    if (cleanName === cleanExclude) return false;
    if (seenNames.has(cleanName)) return false;
    seenNames.add(cleanName);
    return true;
  }) as { name: string; rating: number }[];

  activePlayers.sort((a, b) => b.rating - a.rating);

  // Guarantee historical dominance & exact 1956–2026 Ballon d'Or / Golden Shoe / FIFA Best winners
  const histAward = getHistoricalAwardsForYear(currentYear);
  if (histAward) {
    const ensureRivalBoost = (targetName: string | undefined, bonus: number, fallbackRating: number) => {
      if (!targetName) return;
      const cleanTarget = targetName.trim().toLowerCase();
      if (cleanTarget === excludeName.trim().toLowerCase()) return;
      const existing = activePlayers.find((p) => p.name.trim().toLowerCase() === cleanTarget);
      if (existing) {
        existing.rating = Math.max(existing.rating + bonus, fallbackRating);
      } else {
        activePlayers.push({ name: targetName, rating: fallbackRating });
      }
    };
    ensureRivalBoost(histAward.ballonDorWinner, 7.5, 96.5);
    ensureRivalBoost(histAward.ballonDorRunnerUp, 5.0, 94.0);
    ensureRivalBoost(histAward.ballonDorThird, 3.5, 92.5);
    ensureRivalBoost(histAward.fifaBestWinner, 4.5, 94.5);
    ensureRivalBoost(histAward.goldenShoeWinner, 4.0, 93.5);
  }

  if (currentYear >= 2008 && currentYear <= 2019) {
    const messi = activePlayers.find(p => p.name === "Lionel Messi");
    const ronaldo = activePlayers.find(p => p.name === "Cristiano Ronaldo");
    if (messi) messi.rating += 5;
    if (ronaldo) ronaldo.rating += 5;
  } else if (currentYear >= 2020 && currentYear <= 2028) {
    const haaland = activePlayers.find(p => p.name.includes("Haaland"));
    const mbappe = activePlayers.find(p => p.name.includes("Mbapp"));
    const vinicius = activePlayers.find(p => p.name.includes("Vin"));
    const bellingham = activePlayers.find(p => p.name.includes("Bellingham"));
    const yamal = activePlayers.find(p => p.name.includes("Yamal"));
    const wirtz = activePlayers.find(p => p.name.includes("Wirtz"));
    const rodri = activePlayers.find(p => p.name === "Rodri");
    if (haaland) haaland.rating += 4;
    if (mbappe) mbappe.rating += 4;
    if (vinicius) vinicius.rating += 3.5;
    if (bellingham) bellingham.rating += 3.5;
    if (yamal && currentYear >= 2024) yamal.rating += 4;
    if (wirtz && currentYear >= 2024) wirtz.rating += 3;
    if (rodri && currentYear >= 2023) rodri.rating += 3;
  } else if (currentYear >= 1996 && currentYear <= 2006) {
    const r9 = activePlayers.find(p => p.name === "Ronaldo Nazário" || p.name === "Ronaldo Nazario");
    const zidane = activePlayers.find(p => p.name.includes("Zidane"));
    const figo = activePlayers.find(p => p.name === "Luís Figo" || p.name === "Figo");
    const henry = activePlayers.find(p => p.name.includes("Henry"));
    if (r9) r9.rating += 4;
    if (zidane) zidane.rating += 4;
    if (figo) figo.rating += 3;
    if (henry) henry.rating += 3;
  }

  // Deterministic Next-Gen & Future World Stars Cohort (born 2008–2034) so 2028–2055+ seasons have persistent, realistic world-class contenders across all positions
  const FUTURE_WORLD_STARS: { name: string; birthYear: number; basePeak: number }[] = [
    { name: "Estevão Willian", birthYear: 2007, basePeak: 95 },
    { name: "Pau Cubarsí", birthYear: 2007, basePeak: 94 },
    { name: "Geovany Quenda", birthYear: 2007, basePeak: 93 },
    { name: "Franco Mastantuono", birthYear: 2007, basePeak: 94 },
    { name: "Rodrigo Mora", birthYear: 2007, basePeak: 93 },
    { name: "Ethan Nwaneri", birthYear: 2007, basePeak: 93 },
    { name: "Francesco Camarda", birthYear: 2008, basePeak: 95 },
    { name: "Trey Nyoni", birthYear: 2007, basePeak: 91 },
    { name: "Mateo Silva", birthYear: 2010, basePeak: 96 },
    { name: "Enzo Riquelme", birthYear: 2011, basePeak: 95 },
    { name: "Lukas Weber", birthYear: 2012, basePeak: 95 },
    { name: "Lorenzo Moretti", birthYear: 2013, basePeak: 94 },
    { name: "Kylian Moreau", birthYear: 2014, basePeak: 96 },
    { name: "Thiago Santos", birthYear: 2015, basePeak: 95 },
    { name: "Julian Brandt Jr.", birthYear: 2016, basePeak: 94 },
    { name: "Alejandro Torres", birthYear: 2017, basePeak: 96 },
    { name: "Luka Kovač", birthYear: 2018, basePeak: 94 },
    { name: "Gabriel Vanderlei", birthYear: 2019, basePeak: 93 },
    { name: "Rafael Riquelme", birthYear: 2020, basePeak: 96 },
    { name: "Marco Moretti", birthYear: 2021, basePeak: 95 },
    { name: "Hugo Chevalier", birthYear: 2022, basePeak: 93 },
    { name: "Davi Silva", birthYear: 2023, basePeak: 96 },
    { name: "Leon Weber", birthYear: 2024, basePeak: 95 },
    { name: "Matteo Rossi", birthYear: 2025, basePeak: 94 },
    { name: "Santiago Alvarez", birthYear: 2026, basePeak: 96 },
    { name: "Noah van Dijk", birthYear: 2027, basePeak: 94 },
    { name: "Lucas Hernandez Jr.", birthYear: 2028, basePeak: 93 },
    { name: "Gael Mbappé", birthYear: 2029, basePeak: 97 },
    { name: "Leo Messi Jr.", birthYear: 2030, basePeak: 96 },
    { name: "Tomás Silva", birthYear: 2032, basePeak: 95 },
  ];

  for (const fp of FUTURE_WORLD_STARS) {
    const age = currentYear - fp.birthYear;
    if (age < 18 || age > 37) continue;
    const cleanName = fp.name.trim().toLowerCase();
    if (cleanName === excludeName.trim().toLowerCase()) continue;
    if (seenNames.has(cleanName)) continue;

    let ageMod = 1.0;
    if (age < 21) ageMod = 0.84 + (age - 18) * 0.045;
    else if (age < 25) ageMod = 0.94 + (age - 21) * 0.015;
    else if (age <= 29) ageMod = 1.0;
    else if (age <= 32) ageMod = 1.0 - (age - 29) * 0.022;
    else ageMod = 0.93 - (age - 32) * 0.05;

    const yearWave = Math.sin(currentYear * 1.3 + fp.birthYear * 0.7) * 0.03;
    const dynRating = fp.basePeak * (ageMod + yearWave);
    activePlayers.push({ name: fp.name, rating: dynRating });
    seenNames.add(cleanName);
  }

  activePlayers.sort((a, b) => b.rating - a.rating);

  const topPool = activePlayers.slice(0, count + 6);
  topPool.sort(
    (a, b) => b.rating + Math.random() * 8 - (a.rating + Math.random() * 8),
  );

  const names: { name: string; rating: number }[] = [];
  const chosenNamesSet = new Set<string>();

  for (const p of topPool) {
    if (names.length >= count) break;
    const clean = p.name.trim();
    if (!chosenNamesSet.has(clean.toLowerCase())) {
      names.push({ name: clean, rating: p.rating });
      chosenNamesSet.add(clean.toLowerCase());
    }
  }

  const REGEN_FIRST_NAMES = [
    "Luka", "Marcus", "Julian", "Enzo", "Lamine", "Nico", "Gavi", "Lucas",
    "Gabriel", "Thiago", "Virgil", "Frenkie", "Oliver", "Alex", "Danny", "Thomas",
    "George", "James", "Kylian", "Antonin", "Karim", "Florian", "Jamal", "Kai",
    "Arthur", "Mateo", "Robert", "Toni", "Sergio", "David", "Andres", "Iker",
    "Angel", "Lautaro", "Alexis", "Rodrigo", "Bastian", "Joshua", "Gianluca", "Nicolò"
  ];

  const REGEN_LAST_NAMES = [
    "Silva", "Santos", "Martinez", "Alvarez", "Fernandez", "Ramos", "Torres", "Hernandez",
    "Gomez", "Davis", "Walker", "Stones", "Palmer", "Mainoo", "Cole", "Foden",
    "Bellingham", "Mbappe", "Zidane", "Benzema", "Griezmann", "Saliba", "Wirtz", "Havertz",
    "Neuer", "Muller", "Kroos", "Lahm", "Barella", "Chiesa", "Buffon", "Pirlo",
    "de Jong", "van Dijk", "Ake", "Simons", "Gakpo", "Modric", "Gvardiol", "Kovacic"
  ];

  let regenIndex = 1;
  let tries = 0;
  while (names.length < count) {
    let regenName = "";
    if (tries < 200) {
      const fn = REGEN_FIRST_NAMES[(currentYear * 7 + tries * 13) % REGEN_FIRST_NAMES.length];
      const ln = REGEN_LAST_NAMES[(currentYear * 11 + tries * 17) % REGEN_LAST_NAMES.length];
      regenName = `${fn} ${ln}`;
    } else {
      regenName = `Regen Star ${regenIndex++}`;
    }
    tries++;
    if (!chosenNamesSet.has(regenName.toLowerCase())) {
      names.push({ name: regenName, rating: 88 + ((currentYear + tries) % 7) });
      chosenNamesSet.add(regenName.toLowerCase());
    }
  }
  return names;
};

// Logarithmic diminishing returns helper:
export const diminishingScale = (val: number): number => {
  if (isNaN(val)) return 50;
  if (val <= 85) return val;
  return 85 + Math.pow(val - 85, 0.82);
};

export const MANAGERS: Manager[] = [
  { name: "Pep Guardiola", style: "playmaking", weight: 1.2 },
  { name: "José Mourinho", style: "pragmatic", weight: 1.1 },
  { name: "Carlo Ancelotti", style: "man_management", weight: 1.1 },
  { name: "Jürgen Klopp", style: "pressing", weight: 1.2 },
  { name: "Sir Alex Ferguson", style: "mentality", weight: 1.3 },
  { name: "Arsène Wenger", style: "attacking", weight: 1.2 },
  { name: "Zinedine Zidane", style: "clutch", weight: 1.1 },
  { name: "Diego Simeone", style: "defensive", weight: 1.3 },
  { name: "Antonio Conte", style: "pragmatic", weight: 1.2 },
  { name: "Massimiliano Allegri", style: "defensive", weight: 1.1 },
  { name: "Thomas Tuchel", style: "pressing", weight: 1.1 },
  { name: "Johan Cruyff", style: "playmaking", weight: 1.3 },
  { name: "Rinus Michels", style: "attacking", weight: 1.3 },
  { name: "Louis van Gaal", style: "possession", weight: 1.1 },
  { name: "Marcelo Bielsa", style: "pressing", weight: 1.0 },
  { name: "Vicente del Bosque", style: "man_management", weight: 1.2 },
  { name: "Fabio Capello", style: "pragmatic", weight: 1.1 },
  { name: "Arrigo Sacchi", style: "pressing", weight: 1.3 },
  { name: "Helenio Herrera", style: "defensive", weight: 1.2 },
  { name: "Giovanni Trapattoni", style: "defensive", weight: 1.2 },
  { name: "Ottmar Hitzfeld", style: "mentality", weight: 1.1 },
  { name: "Jupp Heynckes", style: "attacking", weight: 1.2 },
  { name: "Brian Clough", style: "mentality", weight: 1.2 },
  { name: "Guus Hiddink", style: "man_management", weight: 1.1 },
  { name: "Bora Milutinovic", style: "pragmatic", weight: 1.0 },
  { name: "Luiz Felipe Scolari", style: "mentality", weight: 1.1 },
  { name: "Mario Zagallo", style: "playmaking", weight: 1.2 },
  { name: "Didier Deschamps", style: "pragmatic", weight: 1.2 },
  { name: "Roberto Mancini", style: "man_management", weight: 1.1 },
  { name: "Unai Emery", style: "cup_specialist", weight: 1.1 },
  { name: "Rafael Benítez", style: "defensive", weight: 1.1 },
  { name: "Claudio Ranieri", style: "defensive", weight: 1.0 },
  { name: "Manuel Pellegrini", style: "attacking", weight: 1.1 },
  { name: "Mauricio Pochettino", style: "pressing", weight: 1.1 },
];

export const simulateCareer = (inputPlayer: CustomPlayer): CustomPlayer => {
  const player = JSON.parse(JSON.stringify(inputPlayer)) as CustomPlayer;

  // Apply Selected Play Guide / Philosophy effects to Player context
  if (player.selectedGuide === "Diminishing Returns") {
    Object.keys(player.attributes).forEach((k) => {
      const key = k as keyof typeof player.attributes;
      if (player.attributes[key] < 70) {
        player.attributes[key] = 70;
      }
    });
    player.hiddenAttributes.consistency = Math.max(
      90,
      player.hiddenAttributes.consistency,
    );
  } else if (player.selectedGuide === "Chemistry & Synergies") {
    player.chemistryScore = Math.min(100, (player.chemistryScore || 0) + 40);
  } else if (player.selectedGuide === "Hidden Traits") {
    player.hiddenAttributes.leadership = Math.max(
      95,
      player.hiddenAttributes.leadership,
    );
    player.hiddenAttributes.longevity = Math.max(
      95,
      player.hiddenAttributes.longevity,
    );
    player.hiddenAttributes.clutchFactor = Math.max(
      95,
      player.hiddenAttributes.clutchFactor,
    );
    player.hiddenAttributes.bigMatchPerformance = Math.max(
      95,
      player.hiddenAttributes.bigMatchPerformance,
    );
    player.hiddenAttributes.consistency = Math.max(
      95,
      player.hiddenAttributes.consistency,
    );
    player.hiddenAttributes.injuryRisk = Math.min(
      15,
      player.hiddenAttributes.injuryRisk,
    );
  } else if (player.selectedGuide === "Position Fit & Balance") {
    Object.keys(player.attributes).forEach((k) => {
      const key = k as keyof typeof player.attributes;
      if (player.attributes[key] < 70) {
        player.attributes[key] = Math.min(99, player.attributes[key] + 12);
      }
    });
  } else if (player.selectedGuide === "Era Bonuses") {
    player.hiddenAttributes.longevity = Math.max(
      95,
      player.hiddenAttributes.longevity,
    );
  } else if (player.selectedGuide === "Dynamic Career Engine") {
    if (player.attributes) {
      player.attributes.finishing = Math.min(
        99,
        (player.attributes.finishing || 70) + 12,
      );
      player.attributes.vision = Math.min(
        99,
        (player.attributes.vision || 70) + 12,
      );
      player.attributes.passing = Math.min(
        99,
        (player.attributes.passing || 70) + 12,
      );
    }
  }

  // Longevity from hidden traits (0-100) calibrated into 4 realistic tiers:
  // ~10% Early Burnout (<55), ~68% Standard Pro (55-77), ~18% Resilient Veteran (78-89 -> 37-39), ~4% Generational Ironman (90+ -> 39-41)
  const longevityVal = player.hiddenAttributes.longevity || 65;
  const initialPotVal = getPotentialValue(player);
  const initialOvrVal = player.ovr || calculateOvr(player.attributes, player.position || "ST");

  let expectedRetirementAge = 35;
  if (longevityVal >= 90) {
    // Generational Ironman (~3-4% of players: Ronaldo, Modrić, Buffon, Maldini tier)
    expectedRetirementAge = getRandomInt(39, 41);
  } else if (longevityVal >= 78) {
    // Resilient Veteran (~16-18% of players: Lewandowski, Benzema, Kroos, Thiago Silva tier)
    expectedRetirementAge = getRandomInt(37, 39);
  } else if (longevityVal >= 55 || initialOvrVal >= 80 || initialPotVal >= 84) {
    // Standard Professional & High-Potential Stars (never retire at 31-33 without medical reason)
    expectedRetirementAge = getRandomInt(35, 37);
  } else {
    // Lower-OVR / High-Injury-Risk Early Retirement (still minimum 33-35 unless catastrophic injury)
    expectedRetirementAge = getRandomInt(33, 35);
  }

  if (player.selectedGuide === "Era Bonuses") {
    expectedRetirementAge += 1;
    if (!player.chemistryBonuses.includes("Football Evolution")) {
      player.chemistryBonuses.push("Football Evolution");
    }
  }

  if (player.position === "GK") expectedRetirementAge += getRandomInt(1, 2);
  else if (player.position === "CB") expectedRetirementAge += getRandomInt(0, 1);

  // ABSOLUTE REALISTIC HARD CAPS
  if (player.position === "GK") {
    expectedRetirementAge = Math.min(42, expectedRetirementAge);
  } else {
    const maxOutfieldAge = longevityVal >= 90 ? 41 : longevityVal >= 78 ? 39 : 37;
    expectedRetirementAge = Math.min(maxOutfieldAge, expectedRetirementAge);
  }

  let age = player.startAge || getRandomInt(17, 19);
  let careerLength = Math.min(24, Math.max(4, expectedRetirementAge - age));

  // 1. Calculate the base Era from drafted players (defaults to 2005 if missing)
  const draftYears = Object.values(player.draftHistory)
    .filter(Boolean)
    .map((h) => h!.year);
  const avgDraftYear =
    draftYears.length > 0
      ? Math.floor(draftYears.reduce((a, b) => a + b, 0) / draftYears.length)
      : 2005;

  // Starting year of career
  let currentYear =
    player.startYear !== undefined
      ? player.startYear
      : avgDraftYear - Math.floor(careerLength / 2); // Center their peak around the average drafted year

  const eraStartClubs = getEraAdjustedClubs(currentYear).filter(
    (c) => c.tier >= 2 && c.tier <= 4,
  );
  let currentClub = player.startClub
    ? resolveClubInfo(player.startClub, CLUBS, currentYear)
    : pickRealisticStartingClub(player.nation, currentYear, [2, 3, 4], eraStartClubs) || sample(eraStartClubs);

  let currentManager = sample(MANAGERS);

  const seasons: SeasonResult[] = [];

  // Shirt Number initialization using realistic position-aware assignShirtNumber
  let currentShirtNumber = assignShirtNumber({
    position: player.position,
    age: player.startAge || 18,
    preferredNumber: player.preferredNumber ? Number(player.preferredNumber) : (player.shirtNumber ? Number(player.shirtNumber) : undefined),
    ovr: Math.round(player.ovr || 75),
    isTransfer: false,
  });
  let favoriteNum = currentShirtNumber;

  // Apply Archetype Base Stat modifiers explicitly chosen by setup
  applyIdentityAttributes(player);

  // --- INTEGRATION: DRAFTED ABILITIES & DNA CRITICAL INFUSIONS ---
  // Assemble the player's DNA breakdown map
  const dnaMap: Record<string, number> = {};
  if (player.name) {
    dnaMap[player.name] = 100; // Time Traveler / Real Players simulate with their own legend boosts
  }
  
  if (player.dna && player.dna.length > 0) {
    player.dna.forEach((d) => {
      dnaMap[d.name] = (dnaMap[d.name] || 0) + d.percentage;
    });
  } else {
    const draftedSeasonsList = Object.values(player.draftHistory || {}).filter(
      Boolean,
    ) as HistoricalPlayerSeason[];
    const totalPicks = draftedSeasonsList.length;
    if (totalPicks > 0) {
      draftedSeasonsList.forEach((s) => {
        dnaMap[s.name] = (dnaMap[s.name] || 0) + (1 / totalPicks) * 100;
      });
    }
  }

  const draftedSeasonsList = Object.values(player.draftHistory || {}).filter(
    Boolean,
  ) as HistoricalPlayerSeason[];
  const legendaryPicksCount = draftedSeasonsList.filter(
    (s) => s.rarity === "Legendary",
  ).length;
  const epicPicksCount = draftedSeasonsList.filter(
    (s) => s.rarity === "Epic",
  ).length;
  const rarePicksCount = draftedSeasonsList.filter(
    (s) => s.rarity === "Rare",
  ).length;
  const cultHeroNames = [
    "Michu",
    "Adel Taarabt",
    "Hatem Ben Arfa",
    "Papiss Cissé",
    "Grafite",
    "Jay-Jay Okocha",
    "Ricardo Quaresma",
    "Asamoah Gyan",
  ];
  const cultHeroPicksCount = draftedSeasonsList.filter((s) =>
    cultHeroNames.includes(s.name),
  ).length;

  // Let's reset chemistryBonuses to hold our dynamic active draft synergy labels
  player.chemistryBonuses = [];

  // Chemistry scoring linkages
  if (player.chemistryScore && player.chemistryScore >= 92) {
    player.chemistryBonuses.push("Perfect Tactical Link");
  } else if (player.chemistryScore && player.chemistryScore >= 75) {
    player.chemistryBonuses.push("High Chemistry Synergy");
  }

  // 1. GALÁCTICO STANDARD (>= 4 Legendary draft picks)
  const hasGalacticoStandard = legendaryPicksCount >= 4;
  if (hasGalacticoStandard) {
    player.chemistryBonuses.push("Galáctico Standard");
    player.hiddenAttributes.leadership = Math.min(
      99,
      player.hiddenAttributes.leadership + 12,
    );
    player.hiddenAttributes.bigMatchPerformance = Math.min(
      99,
      player.hiddenAttributes.bigMatchPerformance + 10,
    );
    player.hiddenAttributes.consistency = Math.min(
      99,
      player.hiddenAttributes.consistency + 5,
    );
  }

  // 2. CULT HERO PHENOMENON (>= 3 Cult Hero picks)
  const hasCultHeroPhenomenon = cultHeroPicksCount >= 3;
  if (hasCultHeroPhenomenon) {
    player.chemistryBonuses.push("Cult Hero Phenomenon");
    // Volatile but explosive peaks
    player.hiddenAttributes.consistency = Math.max(
      35,
      player.hiddenAttributes.consistency - 18,
    );
    player.hiddenAttributes.clutchFactor = Math.min(
      99,
      player.hiddenAttributes.clutchFactor + 12,
    );
  }

  // 3. SPATIAL MAESTRO (>= 3 elite playmakers drafted + strict 88+ passing & vision mastery)
  const playmakerNames = [
    "Zinedine Zidane",
    "Andrés Iniesta",
    "Andrea Pirlo",
    "Xavi",
    "Luka Modrić",
    "Ronaldinho",
    "Diego Maradona",
    "Johan Cruyff",
    "Kevin De Bruyne",
    "Paul Scholes",
  ];
  const playmakerPicks = draftedSeasonsList.filter((s) =>
    playmakerNames.includes(s.name),
  ).length;
  const hasSpatialMaestro =
    playmakerPicks >= 3 &&
    (player.attributes.passing || 70) >= 88 &&
    (player.attributes.vision || 70) >= 88;
  if (hasSpatialMaestro) {
    player.chemistryBonuses.push("Spatial Maestro");
    player.attributes.passing = Math.min(99, player.attributes.passing + 4);
    player.attributes.vision = Math.min(99, player.attributes.vision + 4);
    player.attributes.ballControl = Math.min(
      99,
      player.attributes.ballControl + 3,
    );
  }

  // 4. WALL OF STEEL (>= 3 legendary defenders drafted + strict 88+ defensive mastery)
  const defenderNames = [
    "Paolo Maldini",
    "Alessandro Nesta",
    "Carles Puyol",
    "Sergio Ramos",
    "Virgil van Dijk",
    "John Terry",
    "Nemanja Vidić",
    "Franco Baresi",
    "Franz Beckenbauer",
    "Fabio Cannavaro",
  ];
  const defenderPicks = draftedSeasonsList.filter((s) =>
    defenderNames.includes(s.name),
  ).length;
  const hasWallOfSteel =
    defenderPicks >= 3 &&
    (player.attributes.defensiveAwareness || 70) >= 88 &&
    (player.attributes.tackling || 70) >= 88;
  if (hasWallOfSteel) {
    player.chemistryBonuses.push("Wall of Steel");
    player.attributes.defensiveAwareness = Math.min(
      99,
      player.attributes.defensiveAwareness + 5,
    );
    player.attributes.tackling = Math.min(99, player.attributes.tackling + 5);
    player.attributes.strength = Math.min(99, player.attributes.strength + 3);
  }

  // 5. PHYSICAL TITAN (Strict 91+ Pace, 89+ Strength & 86+ Stamina mastery; does not grant free ironman longevity)
  const hasPhysicalTitan =
    (player.attributes.pace || 70) >= 91 &&
    (player.attributes.strength || 70) >= 89 &&
    (player.attributes.stamina || 70) >= 86;
  if (hasPhysicalTitan) {
    player.chemistryBonuses.push("Physical Titan");
    player.hiddenAttributes.injuryRisk = Math.max(
      12,
      player.hiddenAttributes.injuryRisk - 10,
    );
    if (player.hiddenAttributes.longevity >= 85) {
      player.hiddenAttributes.longevity = Math.min(
        98,
        player.hiddenAttributes.longevity + 2,
      );
    }
  }

  // 6. IRONMAN VETERAN (Reserved strictly for 85+ longevity + 86+ stamina)
  if (
    player.hiddenAttributes.longevity >= 85 &&
    (player.attributes.stamina || 70) >= 86 &&
    !player.chemistryBonuses.includes("Ironman Veteran")
  ) {
    player.chemistryBonuses.push("Ironman Veteran");
  }

  // Append Legend DNA tags if any legendary player has >= 10% DNA
  Object.keys(dnaMap).forEach((legendName) => {
    if (dnaMap[legendName] >= 10) {
      player.chemistryBonuses.push(`${legendName} DNA`);
    }
  });

  // Calculate raw potential / overall ability from attributes (recalculated dynamically each season inside loop)
  const atts = player.attributes;
  let attackScore = diminishingScale(
    (atts.finishing * 1.5 +
      atts.positioning * 1.2 +
      atts.longShots * 0.8 +
      atts.heading * 0.8) /
      4.3,
  );
  let createScore = diminishingScale(
    (atts.passing * 1.2 + atts.vision * 1.3 + atts.crossing * 0.8) / 3.3,
  );
  let dribbleScore = diminishingScale(
    (atts.dribbling * 1.3 + atts.ballControl * 1.2 + atts.agility * 1.0) / 3.5,
  );
  let physicalScore = diminishingScale(
    (atts.pace * 1.1 +
      atts.acceleration * 1.1 +
      atts.stamina * 1.0 +
      atts.strength * 0.8) /
      4.0,
  );
  let defendScore = diminishingScale(
    (atts.defensiveAwareness * 1.5 + atts.tackling * 1.5) / 3.0,
  );


  let gkScore = diminishingScale(
    ((atts.gkDiving || atts.reactions) * 1.5 + 
     (atts.gkReflexes || atts.reactions) * 1.5 + 
     (atts.gkPositioning || atts.positioning) * 1.0 + 
     (atts.gkHandling || atts.ballControl) * 1.0) / 5.0,
  );

  // Position Balance check

  const chemistryImpact = Math.min(
    18,
    player.chemistryScore ? player.chemistryScore / 15 : 0,
  );
  let pos = (player.position || "ST").toUpperCase();
  const isDef = ["CB", "LB", "RB", "LWB", "RWB", "GK", "FB"].includes(pos);
  const isMid = ["CM", "CDM", "CAM", "RM", "LM"].includes(pos);

  let dynamicOverall;
  let balancePenalty = 1.0;


  if (pos === "GK") {
    dynamicOverall = gkScore;
  } else if (isDef || player.archetype === "Defensive Anchor") {

    const statsArr = [defendScore, createScore, dribbleScore, physicalScore];
    const avgStat = statsArr.reduce((a, b) => a + b) / 4;
    const variance =
      statsArr.reduce((a, b) => a + Math.pow(b - avgStat, 2), 0) / 4;
    balancePenalty =
      (variance > 250 ? 0.9 : 1.0) *
      (player.selectedGuide === "Position Fit & Balance" ? 1.15 : 1.0);
    dynamicOverall =
      ((defendScore * 1.5 +
        createScore * 0.5 +
        dribbleScore * 0.5 +
        physicalScore * 1.5) /
        4 +
        chemistryImpact) *
      balancePenalty;
  } else if (
    isMid ||
    player.archetype === "Engine" ||
    player.archetype === "Playmaker"
  ) {
    const statsArr = [
      attackScore,
      createScore,
      dribbleScore,
      physicalScore,
      defendScore,
    ];
    const avgStat = statsArr.reduce((a, b) => a + b) / 5;
    const variance =
      statsArr.reduce((a, b) => a + Math.pow(b - avgStat, 2), 0) / 5;
    balancePenalty =
      (variance > 250 ? 0.9 : 1.0) *
      (player.selectedGuide === "Position Fit & Balance" ? 1.15 : 1.0);
    dynamicOverall =
      ((attackScore * 0.5 +
        createScore * 1.5 +
        dribbleScore * 1.0 +
        physicalScore * 1.0 +
        defendScore * 0.5) /
        4.5 +
        chemistryImpact) *
      balancePenalty;
  } else {
    const statsArr = [attackScore, createScore, dribbleScore, physicalScore];
    const avgStat = statsArr.reduce((a, b) => a + b) / 4;
    const variance =
      statsArr.reduce((a, b) => a + Math.pow(b - avgStat, 2), 0) / 4;
    balancePenalty =
      (variance > 250 ? 0.9 : 1.0) *
      (player.selectedGuide === "Position Fit & Balance" ? 1.15 : 1.0);
    dynamicOverall =
      ((attackScore * 1.5 +
        createScore * 0.5 +
        dribbleScore * 1.0 +
        physicalScore * 1.0) /
        4 +
        chemistryImpact) *
      balancePenalty;
  }

  dynamicOverall = calculateOvr(player.attributes, player.position || "ST");

  // Initialize totals with any past stats pre-seeded on the player (e.g. Time Traveler mode)
  let totalMatches = player.careerStats?.totalMatches || 0;
  let nationalMatches = player.careerStats?.nationalMatches || 0;
  let nationalGoals = player.careerStats?.nationalGoals || 0;
  let nationalAssists = player.careerStats?.nationalAssists || 0;
  let totalGoals = player.careerStats?.totalGoals || 0;
  let totalAssists = player.careerStats?.totalAssists || 0;
  let ballonDors = player.careerStats?.ballonDors || 0;
  let goldenBoots = player.careerStats?.goldenBoots || 0;
  let europeanGoldenShoes = player.careerStats?.europeanGoldenShoes || 0;
  let ucls = player.careerStats?.championsLeagues || 0;
  let leagues = player.careerStats?.leagueTitles || 0;
  let worldCups = player.careerStats?.worldCups || 0;
  let continentalCups = player.careerStats?.continentalCups || 0;

  if (player.careerStats && player.careerStats.totalMatches > 0) {
    const preTrophies: string[] = [
      ...Array(ucls).fill("UEFA Champions League"),
      ...Array(leagues).fill("League Title"),
      ...Array(worldCups).fill("World Cup"),
      ...Array(continentalCups).fill("Continental Cup"),
    ];
    const preAwards: string[] = [
      ...Array(ballonDors).fill("Ballon d'Or"),
      ...Array(europeanGoldenShoes).fill("European Golden Shoe"),
      ...Array(goldenBoots).fill("Golden Boot"),
    ];
    seasons.push({
      year: (player.startYear || currentYear) - 1,
      age: age,
      club: "Past Career Summary",
      league: "Various",
      ovr: Math.round(dynamicOverall),
      matches: player.careerStats.totalMatches,
      goals: player.careerStats.totalGoals,
      assists: player.careerStats.totalAssists,
      averageRating: player.careerStats.averageRating || 7.3,
      dribbles: 0,
      passAccuracy: 85,
      keyPasses: 0,
      tackles: 0,
      interceptions: 0,
      cleanSheets: 0,
      trophies: preTrophies,
      individualAwards: preAwards,
      events: [
        `Arrived with ${player.careerStats.totalGoals} career goals and ${player.careerStats.totalMatches} appearances. The next chapter begins now.`,
      ],
      story: [
        `Arrived with ${player.careerStats.totalGoals} career goals and ${player.careerStats.totalMatches} appearances. The next chapter begins now.`,
      ],
      manager: "Historical Record",
      motms: 0,
    });
  }

  let wonGoldenBoyOverall = false;
  let wonKopaOverall = false;
  let formMomentum = 1.0;

  // Transfer, Contract & Loan Career Tracking
  const initialScenarioClubName = currentClub.name;
  const isScenarioCareer = Boolean(
    player.isTimeTravelCareer ||
      player.whatIfTitle ||
      player.objective === "Rewrite History" ||
      player.chemistryBonuses?.includes("Time Traveler") ||
      player.chemistryBonuses?.includes("What If...")
  );
  const scenarioSig = isScenarioCareer
    ? getScenarioPlayerSignature(player.name)
    : null;
  let hasEvolvedRole = false;
  let parentClubForLoan: any | null = null;
  let seasonsOnLoan = 0;
  let seasonsAtCurrentClub = 0;
  let contractYearsRemaining = age <= 20 ? 3 : 4;
  let seasonsWithoutMajorTrophy = 0;
  let careerTransfersCount = 0;
  let seasonsSinceSevereInjury = 99;
  let hadSevereInjuryDrop = false;
  const previousClubsHistory: string[] = [currentClub.name];

  for (let i = 1; i <= careerLength; i++) {
    age++;
    currentYear++;
    let ageModifier = 1.0;
    let roleEvolutionEventText = "";
    let roleChangedFromPos = player.position || "ST";
    let didRoleEvolveThisSeason = false;

    // Mid-Career Positional & Tactical Evolution (e.g., Cristiano LW -> ST Poacher, Messi RW -> False 9 / CAM)
    if (
      !hasEvolvedRole &&
      player.roleEvolution &&
      player.roleEvolution !== "default" &&
      player.roleEvolution !== "keep-role" &&
      age >= (player.evolutionAge || 26)
    ) {
      hasEvolvedRole = true;
      roleChangedFromPos = player.position || "LW";
      if (player.roleEvolution === "winger-to-st") {
        const nextPos = player.targetEvolutionPosition || "ST";
        didRoleEvolveThisSeason = player.position !== nextPos;
        player.position = nextPos as any;
        atts.finishing = Math.min(99, (atts.finishing || 85) + 3);
        atts.positioning = Math.min(99, (atts.positioning || 85) + 3);
        atts.heading = Math.min(99, (atts.heading || 80) + 3);
        atts.shotPower = Math.min(99, (atts.shotPower || 85) + 2);
        atts.composure = Math.min(99, (atts.composure || 85) + 2);
        player.archetype = "Poacher";
        roleEvolutionEventText = `🔄 TACTICAL EVOLUTION (${roleChangedFromPos} → ${nextPos}): Transitioned from a wide winger into a lethal central #9 striker and penalty-box poacher!`;
      } else if (player.roleEvolution === "winger-to-cam") {
        const nextPos = player.targetEvolutionPosition || "CF";
        didRoleEvolveThisSeason = player.position !== nextPos;
        player.position = nextPos as any;
        atts.vision = Math.min(99, (atts.vision || 85) + 3);
        atts.passing = Math.min(99, (atts.passing || 85) + 3);
        atts.finishing = Math.min(99, (atts.finishing || 85) + 2);
        atts.composure = Math.min(99, (atts.composure || 85) + 2);
        player.archetype = "Playmaker";
        roleEvolutionEventText = `🔄 TACTICAL EVOLUTION (${roleChangedFromPos} → ${nextPos}): Moved centrally into a False 9 / #10 supreme playmaker-scorer role!`;
      } else if (player.roleEvolution === "st-to-false9") {
        const nextPos = player.targetEvolutionPosition || "CF";
        didRoleEvolveThisSeason = player.position !== nextPos;
        player.position = nextPos as any;
        atts.vision = Math.min(99, (atts.vision || 82) + 4);
        atts.passing = Math.min(99, (atts.passing || 82) + 3);
        atts.longPassing = Math.min(99, (atts.longPassing || 80) + 3);
        atts.composure = Math.min(99, (atts.composure || 85) + 2);
        player.archetype = "Playmaker";
        roleEvolutionEventText = `🔄 TACTICAL EVOLUTION (${roleChangedFromPos} → ${nextPos}): Evolved into a deep-lying False 9 / central creator!`;
      }
      pos = (player.position || "ST").toUpperCase();
    }

    // Era Multipliers (1970s = tough defense, fewer games; 2010s = high scoring; 1990s = aggressive)
    let eraGoalsMult = 1.0;
    let eraMatchesMult = 1.0;
    let eraInjuryMult = 0;
    if (currentYear < 1980) {
      eraGoalsMult = 0.8;
      eraMatchesMult = 0.85;
      eraInjuryMult = 10;
    } else if (currentYear >= 1980 && currentYear < 2000) {
      eraGoalsMult = 0.9;
      eraInjuryMult = 15;
    } else if (currentYear >= 2010) {
      eraGoalsMult = 1.15;
      eraMatchesMult = 1.1;
    }

    // Recalculate live positional OVR and sub-scores from current player attributes each season
    pos = (player.position || "ST").toUpperCase();
    dynamicOverall = calculateOvr(player.attributes, player.position || "ST");
    attackScore = diminishingScale(
      (atts.finishing * 1.5 +
        atts.positioning * 1.2 +
        atts.longShots * 0.8 +
        atts.heading * 0.8) /
        4.3,
    );
    createScore = diminishingScale(
      (atts.passing * 1.2 + atts.vision * 1.3 + atts.crossing * 0.8) / 3.3,
    );
    dribbleScore = diminishingScale(
      (atts.dribbling * 1.3 + atts.ballControl * 1.2 + atts.agility * 1.0) / 3.5,
    );
    physicalScore = diminishingScale(
      (atts.pace * 1.1 +
        atts.acceleration * 1.1 +
        atts.stamina * 1.0 +
        atts.strength * 0.8) /
        4.0,
    );
    defendScore = diminishingScale(
      (atts.defensiveAwareness * 1.5 + atts.tackling * 1.5) / 3.0,
    );
    gkScore = diminishingScale(
      ((atts.gkDiving || atts.reactions) * 1.5 +
        (atts.gkReflexes || atts.reactions) * 1.5 +
        (atts.gkPositioning || atts.positioning) * 1.0 +
        (atts.gkHandling || atts.ballControl) * 1.0) /
        5.0,
    );

    // Impacted by longevity, position, and consistency
    const isGK = player.position === "GK";
    const isCB = player.position === "CB";
    const isPlaymaker = ["CAM", "CM", "CDM", "AM", "DM"].includes(player.position || "");
    const isPaceDependent = ["LW", "RW", "WING", "ST", "CF", "LB", "RB", "LWB", "RWB", "FB"].includes(player.position || "ST");
    const longevityScore = player.hiddenAttributes.longevity || 58;
    const consistencyScore = player.hiddenAttributes.consistency || 62;

    // Position-specific peak boundaries: standard pros (longevity 55-74) hold their peak until 30-31; resilient/ironman pros into 32-35
    let peakStart = 23 + (longevityScore >= 85 ? 1 : 0);
    let peakEnd =
      longevityScore >= 88
        ? 33.5 + (longevityScore - 88) / 6
        : longevityScore >= 76
          ? 31.8 + (longevityScore - 76) / 8
          : longevityScore >= 55
            ? 30.2 + (longevityScore - 55) / 16
            : 28.5 + (longevityScore - 35) / 15;
    if (isGK) {
      peakStart = 24;
      peakEnd = Math.max(peakEnd + 2.0, 33 + (longevityScore - 55) / 12);
    } else if (isCB || isPlaymaker) {
      peakEnd += 0.8;
    } else if (isPaceDependent && longevityScore < 65) {
      peakEnd -= 0.3;
    }

    if (scenarioSig) {
      peakStart = scenarioSig.peakStart;
      if ((player.hiddenAttributes.injuryRisk || 30) < 65) {
        peakEnd = Math.max(peakEnd, scenarioSig.peakEnd);
      }
    }

    const customPeakCfg = player.peakConfig ? normalizePeakConfig(player.peakConfig) : null;
    const customPeakMeta = customPeakCfg ? getPeakCurvePresetMeta(customPeakCfg.curvePreset) : null;
    if (customPeakCfg) {
      peakStart = customPeakCfg.peakStartAge;
      peakEnd = customPeakCfg.peakEndAge;
    }

    // Do not double-penalize young players: dynamicOverall already reflects youth attributes
    if (age <= Math.floor(peakEnd)) {
      ageModifier = 1.0 + (age >= peakStart && (longevityScore >= 85 || Boolean(customPeakCfg)) ? 0.02 : 0);
    } else {
      const yearsPastPeak = age - Math.floor(peakEnd);
      const longevityDampener = longevityScore / 100;
      const consistencyDampener = consistencyScore / 100;

      // Resilient veterans and ironmen can trigger Fine Wine seasons
      const isVintageEligible = longevityScore >= 76 && consistencyScore >= 74;
      const vintageChance = isVintageEligible ? Math.min(0.28, 0.06 + consistencyDampener * 0.09 + longevityDampener * 0.09) : 0;
      const isVintageSeason = Math.random() < vintageChance;

      if (isVintageSeason && age <= 36) {
        ageModifier = 0.99 - yearsPastPeak * 0.012;
      } else {
        const positionResilience = isGK ? 0.50 : (isCB || isPlaymaker) ? 0.80 : isPaceDependent ? 1.08 : 0.95;
        const mitigation =
          longevityScore >= 88 ? 0.44 :
          longevityScore >= 76 ? 0.62 :
          longevityScore >= 55 ? 0.85 : 1.18;
        const consistencyProtection = Math.max(0.74, 1.15 - consistencyDampener * 0.35);
        const presetDeclineScale = customPeakMeta ? customPeakMeta.declineSpeed : 1.0;

        // Gradual post-peak decline after peakEnd without sudden cliff drops
        const accel = yearsPastPeak > 3 ? 1 + (yearsPastPeak - 3) * 0.12 : 1.0;
        const baseDecline = yearsPastPeak * 0.026 * accel * positionResilience * mitigation * consistencyProtection * presetDeclineScale;
        ageModifier = Math.max(0.55, 1.0 - baseDecline);
      }

      const minFloor =
        longevityScore >= 88 || customPeakCfg?.curvePreset === "longevity_goat"
          ? isGK
            ? 0.78
            : 0.68
          : longevityScore >= 76
            ? 0.62
            : 0.52;
      if (ageModifier < minFloor) {
        ageModifier = minFloor;
      }
    }

    // Older players get rotated progressively more in their mid/late 30s and 40s
    let ageMatchesPenalty = 1.0;
    const matchPenaltyStartAge = customPeakCfg
      ? Math.max(32, customPeakCfg.peakEndAge + 2)
      : (longevityScore >= 88 ? 34 : longevityScore >= 76 ? 33 : 32);
    if (age >= matchPenaltyStartAge && player.position !== "GK") {
      const isUltraLongevity = longevityScore >= 88;
      const isIronman = longevityScore >= 76;
      const longevityMitigation = isUltraLongevity
        ? 0.045
        : isIronman
          ? 0.055
          : longevityScore >= 55
            ? 0.068
            : 0.085;

      ageMatchesPenalty = Math.max(
        age >= 40 ? 0.42 : age >= 38 ? 0.54 : isUltraLongevity ? 0.65 : isIronman ? 0.58 : 0.48,
        1.0 - (age - (matchPenaltyStartAge - 1)) * longevityMitigation,
      );
    } else if (age >= 36 && player.position === "GK") {
      ageMatchesPenalty = Math.max(0.65, 1.0 - (age - 35) * 0.05);
    }

    // RPG-STYLE SECRET CAREER ADAPTATIONS IN VELOCITY
    let secretBoost = 0; // Flat ability addition

    if (player.secretCareerType === "genius") {
      if (age > 26 && Math.random() < 0.25) {
        ageModifier *= 0.94;
      }
    } else if (player.secretCareerType === "bloomer") {
      if (age >= 24 && age <= 29) {
        secretBoost += 3;
      }
    } else if (player.secretCareerType === "immortal") {
      if (age >= peakEnd && age <= 36) {
        ageModifier = Math.max(0.84, ageModifier);
        ageMatchesPenalty = Math.max(0.76, ageMatchesPenalty);
      } else if (age >= 37) {
        ageModifier = Math.max(0.72, ageModifier);
        ageMatchesPenalty = Math.max(age >= 40 ? 0.48 : 0.62, ageMatchesPenalty);
      }
    } else if (player.secretCareerType === "survivor") {
      if (age > 25 && age <= 31) {
        secretBoost += 3;
      }
    } else if (player.secretCareerType === "flop") {
      if (age >= 21) {
        ageModifier *= 0.82;
        secretBoost -= 6;
      } else {
        secretBoost -= 2;
      }
    } else if (player.secretCareerType === "injury_prone") {
      if (age > 26) {
        ageModifier *= 0.92;
      }
    }

    // Modify by consistency and big match
    const consistencyBonus = player.hiddenAttributes.consistency / 100;
    let formFactor =
      (0.86 + Math.random() * 0.28) * (0.88 + consistencyBonus * 0.24);

    // Season Quality roll (Rare OUTLIER seasons - only up to age 34)
    const seasonLuckRoll = Math.random();
    if (seasonLuckRoll > 0.99 && age <= 32) {
      formFactor *= 1.20;
    } else if (seasonLuckRoll > 0.95 && age <= 33) {
      formFactor *= 1.12;
    } else if (seasonLuckRoll > 0.85 && age <= 35) {
      formFactor *= 1.06;
    }

    // Separate True Seasonal OVR (bounded by actual attributes and post-peak ageModifier) from form-driven match output
    const postPeakOvrPenalty =
      age > Math.floor(peakEnd)
        ? Math.round((1.0 - Math.min(1.0, ageModifier)) * 18)
        : 0;
    const seasonTrueOvr = Math.min(
      99,
      Math.max(
        48,
        Math.round(dynamicOverall - postPeakOvrPenalty + secretBoost * 0.5),
      ),
    );
    const currentAbility = Math.min(
      99,
      Math.max(48, seasonTrueOvr + (formFactor - 1.0) * 6),
    );

    // Club Transfer & Manager Changes
    let transferred = false;
    let transferInfo:
      | {
          fee: number;
          wage: number;
          marketValue?: number;
          transferType?: "permanent" | "loan" | "loan_return" | "free";
          feeContext?: string;
          reason?: string;
          fromClub?: string;
          contractLength?: number;
        }
      | undefined = undefined;
    let managerChanged = false;
    let activeTransferReason = "";
    let activeTransferType: "permanent" | "loan" | "loan_return" | "free" = "permanent";
    let signedContractLen = 4;
    const previousClubName = currentClub.name;

    // Update era adjusted current club even if no transfer occurs
    const activeClubs = getEraAdjustedClubs(currentYear);
    currentClub =
      activeClubs.find((c) => c.name === currentClub.name) || currentClub;

    const globalLoyaltyPolicy =
      getGameStorage().getItem("career_loyalty_mode") || "flexible";

    const isLoyalToClub =
      globalLoyaltyPolicy === "one_club_man" ||
      player.secretCareerType === "loyal" ||
      player.careerType === "one_club" ||
      player.stayAtStartingClub ||
      player.lockClub ||
      player.transferFrequency === "none" ||
      player.noAutoTransfer;

    const isJourneymanPolicy =
      !isLoyalToClub &&
      (globalLoyaltyPolicy === "journeyman" || player.secretCareerType === "mercenary");

    // Base chance of manager sack
    const baseSackChance = 0.15;

    const preTransferContractYears = contractYearsRemaining;
    const wasAtReserveBTeam = isReserveOrBTeam(currentClub.name);
    const previousClubLeague = currentClub.league || "La Liga";

    // Realistic stepping-stone, loan, contract-cycle, trophy-drought, journeyman, B-team promotion, and one-club career path logic
    if ((!isLoyalToClub || wasAtReserveBTeam) && i > 1) {
      const careerArc = isLoyalToClub
        ? "one_club"
        : isJourneymanPolicy
          ? "journeyman"
          : player.secretCareerType === "bloomer"
            ? "late_bloomer"
            : "stepping_stone";

      const transferEval = selectRealisticTransferClub(currentClub, activeClubs, {
        playerOvr: seasonTrueOvr,
        dynamicPot: getPotentialValue(player),
        age,
        year: currentYear,
        playerNation: player.nation,
        careerArc,
        parentClub: parentClubForLoan,
        seasonsOnLoan,
        seasonsAtClub: seasonsAtCurrentClub,
        contractYearsRemaining,
        seasonsWithoutMajorTrophy,
        careerTransfersCount,
        previousClubs: previousClubsHistory,
        isScenarioStartClub:
          isScenarioCareer &&
          currentClub.name === initialScenarioClubName &&
          careerTransfersCount === 0 &&
          !wasAtReserveBTeam,
        wonMajorTrophyLastSeason: seasonsWithoutMajorTrophy === 0 && seasons.length > 0,
        isTimeTravelCareer: isScenarioCareer,
        isSeverelyInjured: seasonsSinceSevereInjury <= 2 || (hadSevereInjuryDrop && seasonTrueOvr < 80),
      });

      if (transferEval.transferred && transferEval.nextClub && transferEval.nextClub.name !== currentClub.name) {
        if (transferEval.isLoanMove) {
          parentClubForLoan = currentClub;
          seasonsOnLoan = 1;
          activeTransferType = "loan";
        } else if (transferEval.isLoanReturn) {
          parentClubForLoan = null;
          seasonsOnLoan = 0;
          activeTransferType = "loan_return";
        } else {
          parentClubForLoan = null;
          seasonsOnLoan = 0;
          careerTransfersCount++;
          activeTransferType = transferEval.isFreeTransfer ? "free" : "permanent";
        }

        currentClub = transferEval.nextClub;
        transferred = true;
        activeTransferReason = transferEval.reason || "";
        signedContractLen = transferEval.contractLength || (age >= 32 ? 2 : 4);
        seasonsAtCurrentClub = 0;
        contractYearsRemaining = signedContractLen;
        seasonsWithoutMajorTrophy = 0;
        if (!previousClubsHistory.includes(currentClub.name)) {
          previousClubsHistory.push(currentClub.name);
        }
      } else {
        if (parentClubForLoan) {
          seasonsOnLoan++;
        }
        // Proactive club renewal: clubs protect valuable prime players at 1 year left instead of letting them drift into free expiry
        if (contractYearsRemaining <= 0) {
          contractYearsRemaining = age >= 33 ? 1 : age >= 30 ? 2 : 4;
        } else if (
          contractYearsRemaining === 1 &&
          !parentClubForLoan &&
          age <= 31 &&
          seasonTrueOvr >= 74 &&
          Math.random() < 0.72
        ) {
          contractYearsRemaining = age <= 24 ? 5 : age <= 28 ? 4 : 3;
        }
      }
    }

    // OVERRIDE FOR LOYAL LEGEND (Allows B-team promotion to parent senior club, then locks loyalty to the senior club!)
    if (isLoyalToClub && transferred && i > 1) {
      const parentOfPrev = getReserveParentClubName(previousClubName);
      const isBTeamPromotionToSenior =
        wasAtReserveBTeam &&
        parentOfPrev &&
        currentClub.name.toLowerCase() === parentOfPrev.toLowerCase();

      if (!isBTeamPromotionToSenior) {
        transferred = false;
        const loyalAnchorClubName =
          seasons.find((s) => !isReserveOrBTeam(s.club) && s.club !== "Past Career Summary")?.club ||
          (parentOfPrev ? parentOfPrev : seasons[0]?.club);
        currentClub = loyalAnchorClubName
          ? activeClubs.find((c) => c.name === loyalAnchorClubName) || currentClub
          : currentClub;
      }
    }

    if (transferred) {
      currentClub = resolveClubInfo(currentClub.name, CLUBS, currentYear);
      currentManager = sample(MANAGERS); // New club, new manager
      managerChanged = true;

      currentShirtNumber = assignShirtNumber({
        position: player.position,
        age,
        preferredNumber: player.preferredNumber ? Number(player.preferredNumber) : (player.shirtNumber ? Number(player.shirtNumber) : undefined),
        ovr: Math.round(currentAbility),
        isTransfer: true,
      });

      const lastSeason =
        seasons.length > 0 ? seasons[seasons.length - 1] : null;
      const recentGoals = lastSeason?.goals || 0;
      const recentAssists = lastSeason?.assists || 0;
      const wonBdoRecently = Boolean(
        lastSeason?.individualAwards?.includes("Ballon d'Or") || ballonDors > 0
      );

      const isYouthBTeamPromotion =
        wasAtReserveBTeam &&
        (activeTransferReason.toLowerCase().includes("promotion") ||
          activeTransferReason.toLowerCase().includes("graduated"));

      // Unified Era-Calibrated Transfer Valuation & Pre/Post-Bosman Fee Calculation
      const feeResult = calculateEraTransferFee({
        ovr: Math.round(currentAbility),
        age,
        year: currentYear,
        position: player.position || "ST",
        potential: getPotentialValue(player),
        contractYearsRemaining: preTransferContractYears,
        buyingClubTier: currentClub.tier || 1,
        sellingLeagueName: previousClubLeague,
        buyingLeagueName: currentClub.league || "La Liga",
        formFactor: lastSeason ? Math.max(0.85, Math.min(1.2, (lastSeason.averageRating || 7.1) / 7.15)) : 1.0,
        recentGoals,
        recentAssists,
        wonBallonDor: wonBdoRecently,
        isLoan: activeTransferType === "loan",
        isLoanReturn: activeTransferType === "loan_return",
        isYouthPromotion: isYouthBTeamPromotion,
        explicitFreeTransfer: activeTransferType === "free",
        randomize: true,
      });

      const estimatedMoveMarketValue = feeResult.marketValue;
      const fee = feeResult.fee;
      activeTransferType = feeResult.transferType;
      const activeFeeContext = feeResult.feeContext;

      let eraWageMultiplier = 1.0;
      if (currentYear < 1960) eraWageMultiplier = 0.008;
      else if (currentYear < 1970) eraWageMultiplier = 0.015;
      else if (currentYear < 1980) eraWageMultiplier = 0.035;
      else if (currentYear < 1990) eraWageMultiplier = 0.08;
      else if (currentYear <= 1996) eraWageMultiplier = 0.18;
      else if (currentYear <= 2000) eraWageMultiplier = 0.35;
      else if (currentYear <= 2008) eraWageMultiplier = 0.55;
      else if (currentYear <= 2016) eraWageMultiplier = 0.85;
      else if (currentYear <= 2022) eraWageMultiplier = 1.25;
      else eraWageMultiplier = 1.45;

      const performanceFactor =
        1.0 +
        (recentGoals > 25 ? 0.16 : 0) +
        (recentAssists > 14 ? 0.10 : 0) +
        (wonBdoRecently ? 0.22 : 0);

      const abilityOver60 = Math.max(1, currentAbility - 60);
      const wageBase = Math.pow(abilityOver60, 1.85) * 0.42;
      const destLeagueLower = (currentClub.league || "").toLowerCase();
      let destinationWageBoost = 1.0;
      if (currentYear >= 2023 && destLeagueLower.includes("saudi")) {
        destinationWageBoost = currentAbility >= 84 ? 2.35 : 1.85;
      } else if (
        currentYear >= 2007 &&
        (destLeagueLower === "mls" || destLeagueLower.includes("major league soccer")) &&
        currentAbility >= 78
      ) {
        destinationWageBoost = 1.45;
      } else if (
        currentYear >= 1968 &&
        currentYear <= 1984 &&
        destLeagueLower.includes("nasl") &&
        currentAbility >= 78
      ) {
        destinationWageBoost = 1.5;
      }

      let wage = Math.round(
        wageBase *
          eraWageMultiplier *
          performanceFactor *
          destinationWageBoost *
          (0.88 + Math.random() * 0.24)
      );
      const minEraWage = currentYear < 1975 ? 1 : currentYear < 1995 ? 3 : 5;
      if (wage < minEraWage) wage = minEraWage;
      if (wage > 1800) wage = 1400 + Math.floor(Math.random() * 350);

      transferInfo = {
        fee: fee > 0 ? fee : 0,
        wage,
        marketValue: estimatedMoveMarketValue,
        transferType: activeTransferType,
        feeContext: activeFeeContext,
        reason: activeTransferReason || undefined,
        fromClub: previousClubName,
        contractLength: signedContractLen,
      };
    } else if (Math.random() < baseSackChance) {
      currentManager = sample(MANAGERS);
      managerChanged = true;
    }

    // Non-transfer shirt inheritance
    let inheritedShirt = false;
    if (
      !transferred &&
      currentShirtNumber !== favoriteNum &&
      currentAbility > 84 &&
      Math.random() < 0.25
    ) {
      currentShirtNumber = favoriteNum;
      inheritedShirt = true;
    }

    let positionChanged = didRoleEvolveThisSeason;
    let oldPosition = didRoleEvolveThisSeason ? roleChangedFromPos : player.position;

    const simLeagueStd = getLeagueAndClubStandard(currentClub, currentYear);
    const expectedAbility = simLeagueStd.clubExpectedOvr;

    let squadStatusMult = 1.0;
    const abilityDiff = currentAbility - expectedAbility;
    let currentRole = "Key Starter";

    if (abilityDiff < -5) {
      currentRole = "Out of Depth / Reserves";
      squadStatusMult = 0.35 + Math.random() * 0.20; // deep reserve
    } else if (abilityDiff < -2) {
      currentRole = "Bench / Fringe";
      squadStatusMult = 0.65 + Math.random() * 0.20; // squad rotation
    } else if (abilityDiff < 3) {
      currentRole = "First Team Regular";
      squadStatusMult = 0.90 + Math.random() * 0.08; // regular starter
    } else {
      currentRole = "Crucial Star";
      squadStatusMult = 0.96 + Math.random() * 0.04; // undroppable star
    }

    // Youth players get rotated more if out of depth, but wonderkid starters play full seasons
    if (age <= 19) {
      if (currentAbility < expectedAbility - 4) {
        squadStatusMult *= Math.min(1.0, 0.70 + (age - 16) * 0.10);
      } else {
        squadStatusMult *= (age === 17 ? 0.88 : age === 18 ? 0.94 : 0.98);
      }
    }

    // Note: Veteran match availability is already handled via ageMatchesPenalty above (no double penalty on squadStatusMult)
    squadStatusMult = Math.max(0.1, Math.min(1.0, squadStatusMult));

    const leagueProfile = getLeagueProfile(
      currentClub.league || "Premier League",
      currentYear,
      currentClub.tier || 2,
      currentClub.reputation || 78
    );
    const baseLeagueMatches = leagueProfile.baseMatches;

    // Authentic Era-Calibrated Domestic Cup + Continental club fixture calendar
    // Calibrated so a typical healthy starter plays 42–50 total matches (36–43 club + 5–7 national),
    // and only reaches 54–60+ in deep continental semifinal/final + international tournament seasons.
    const clubDivTier = getLeagueTier(currentClub.league);
    const isBTeamCurrent = isReserveOrBTeam(currentClub.name);
    const maxContinentalForEra =
      currentYear < 1955 || clubDivTier > 1 || isBTeamCurrent
        ? 0
        : currentYear <= 1991
          ? 9
          : currentYear <= 1998
            ? 11
            : currentYear <= 2002
              ? 15
              : currentYear <= 2023
                ? 13
                : 15;

    let domesticCupMax = 2;
    let continentalMax = 0;
    const isDeepCupRunSeason = Math.random() < 0.22;
    if (isBTeamCurrent) {
      // Reserve / B-teams do not play in the senior domestic cup or continental competitions
      domesticCupMax = 0;
      continentalMax = 0;
    } else if (currentClub.tier === 1 && clubDivTier === 1) {
      domesticCupMax = isDeepCupRunSeason ? getRandomInt(5, 7) : getRandomInt(2, 4);
      continentalMax =
        maxContinentalForEra > 0
          ? isDeepCupRunSeason
            ? getRandomInt(Math.min(10, maxContinentalForEra), maxContinentalForEra)
            : getRandomInt(Math.min(6, maxContinentalForEra), Math.min(9, maxContinentalForEra))
          : 0;
    } else if (currentClub.tier === 2 && clubDivTier === 1) {
      domesticCupMax = isDeepCupRunSeason ? getRandomInt(4, 6) : getRandomInt(2, 4);
      continentalMax =
        maxContinentalForEra > 0 && Math.random() < 0.65
          ? getRandomInt(Math.min(6, maxContinentalForEra), Math.min(10, maxContinentalForEra))
          : 0;
    } else if (currentClub.tier === 3 && clubDivTier === 1) {
      domesticCupMax = getRandomInt(1, 3);
      continentalMax = maxContinentalForEra > 0 && Math.random() < 0.22 ? getRandomInt(4, Math.min(8, maxContinentalForEra)) : 0;
    } else {
      domesticCupMax = getRandomInt(1, 3);
      continentalMax = 0;
    }

    const cupGames = Math.round((domesticCupMax + continentalMax) * Math.min(1.02, eraMatchesMult));
    const hardClubCalendarMax = Math.min(55, baseLeagueMatches + cupGames);
    const totalPotentialMatches = hardClubCalendarMax;

    const matchFitnessMod = player.hiddenAttributes.consistency / 100;

    // Lifestyle effects integration
    const lsEffects = player.lifestyle?.enabled
      ? calculateLifestyleEffects(player, player.lifestyle)
      : null;
    const lsMatchAvailMult = lsEffects ? lsEffects.matchAvailabilityMult : 1.0;

    let matchesPlayable =
      totalPotentialMatches *
      squadStatusMult *
      (0.88 + matchFitnessMod * 0.07) *
      ageMatchesPenalty *
      lsMatchAvailMult;

    // Organic rotation, minor knocks, and cup rest variance (typical starter plays 84–94% of club fixtures)
    matchesPlayable *= 0.85 + Math.random() * 0.09;

    if (matchesPlayable > hardClubCalendarMax) matchesPlayable = hardClubCalendarMax;

    // Strict veteran match cap (prevents 38-40+ year olds from playing 40+ matches on 60-game calendars)
    if (age >= 36) {
      const gkBonus = player.position === "GK" ? 7 : 0;
      const longevityBonus = player.hiddenAttributes.longevity >= 90 ? 2 : player.hiddenAttributes.longevity >= 80 ? 1 : 0;
      const maxVeteranClubMatches =
        age === 36
          ? 36 + gkBonus + longevityBonus
          : age === 37
            ? 32 + gkBonus + longevityBonus
            : age === 38
              ? 28 + gkBonus + longevityBonus
              : age === 39
                ? 24 + gkBonus + longevityBonus
                : Math.max(12, 20 - (age - 40) * 3) + gkBonus;
      if (matchesPlayable > maxVeteranClubMatches) {
        matchesPlayable = maxVeteranClubMatches - Math.random() * 3;
      }
    }

    let events: string[] = [];
    if (roleEvolutionEventText) {
      events.push(roleEvolutionEventText);
    }

    if (transferred && activeTransferReason) {
      if (activeTransferType === "loan") {
        events.push(`📋 Loan Move: ${activeTransferReason}`);
      } else if (activeTransferType === "loan_return") {
        events.push(`↩️ Loan Return: ${activeTransferReason}`);
      } else if (activeTransferType === "free") {
        events.push(`✍️ Free Transfer: ${activeTransferReason}`);
      } else {
        events.push(
          `✈️ Transfer (${formatTransferFee(transferInfo?.fee || 0)}): ${activeTransferReason}`
        );
      }
    }

    if (lsEffects) {
      if (lsEffects.warnings && lsEffects.warnings.length > 0 && Math.random() < 0.65) {
        events.push(`⚠️ Off-Pitch Impact: ${lsEffects.warnings[0]}`);
      }
      if (lsEffects.burnoutRisk) {
        events.push(`🚨 Burnout Crisis: Intense nightlife & low health investment degraded match stamina and recovery.`);
      }
    }

    // Inject RPG cinematic narrative markers
    if (player.secretCareerType === "genius" && age === 25) {
      events.push(
        "Disrupted by intense media pressure & high-profile lifestyle controversies.",
      );
    }
    if (player.secretCareerType === "bloomer" && age === 26) {
      events.push(
        "Unbelievable physical explosion. Developed late tactical & mechanical dominance.",
      );
    }
    if (player.secretCareerType === "survivor" && age === 26) {
      events.push(
        "Heroic, grueling return after overcoming serious physical setbacks.",
      );
    }

    // Injury Risk vs Matches Played (Balanced for realism + Lifestyle health impact)
    const injuryRoll = Math.random() * 100;
    const lsInjuryShift = lsEffects
      ? (lsEffects.injuryRiskIncrease || 0) * 100 - (lsEffects.injuryRiskReduction || 0) * 60
      : 0;
    const injuryThreshold =
      player.hiddenAttributes.injuryRisk * 0.18 +
      eraInjuryMult * 0.3 +
      (age > 32 ? (age - 32) * 0.8 : 0) +
      lsInjuryShift;

    let daysInjured = 0;
    let forceCatastrophicInjury =
      player.secretCareerType === "survivor" && age === 25;

    if (forceCatastrophicInjury) {
      matchesPlayable = getRandomInt(8, 16);
      daysInjured = getRandomInt(200, 280);
      events.push(
        `Catastrophic Cruciate Rupture & Surgery (-${daysInjured} Days)`,
      );
    } else if (injuryRoll < injuryThreshold * 0.05) {
      matchesPlayable *= 0.35 + Math.random() * 0.25;
      daysInjured = getRandomInt(120, 200);
      events.push(`Season Ending Injury (-${daysInjured} Days)`);
    } else if (injuryRoll < injuryThreshold * 0.20) {
      matchesPlayable *= 0.6 + Math.random() * 0.25;
      daysInjured = getRandomInt(60, 120);
      events.push(`Major Injury (-${daysInjured} Days)`);
    } else if (injuryRoll < injuryThreshold * 0.50) {
      matchesPlayable *= 0.78 + Math.random() * 0.15;
      daysInjured = getRandomInt(25, 60);
      events.push(`Significant Muscle Tear (-${daysInjured} Days)`);
    } else if (injuryRoll < injuryThreshold) {
      matchesPlayable *= 0.90 + Math.random() * 0.08;
      daysInjured = getRandomInt(10, 25);
      events.push(`Niggling Injuries (-${daysInjured} Days)`);
    }

    matchesPlayable = Math.floor(Math.max(0, Math.min(matchesPlayable, 75)));
    if (forceCatastrophicInjury || daysInjured >= 120) {
      seasonsSinceSevereInjury = 0;
      hadSevereInjuryDrop = true;
    } else {
      seasonsSinceSevereInjury++;
    }

    // Team environment matters - Prime Haaland scores less at Everton than City
    let squadQualityMod = 1.0;
    if (currentClub.tier === 2)
      squadQualityMod = 0.90; // 10% less teammate service
    else if (currentClub.tier === 3) squadQualityMod = 0.80;
    else if (currentClub.tier === 4) squadQualityMod = 0.70;

    // Manager impacts on production
    let mgrGoalsMod = 1.0;
    let mgrAstsMod = 1.0;
    if (currentManager.style === "playmaking") mgrAstsMod = 1.2;
    if (currentManager.style === "attacking") {
      mgrGoalsMod = 1.15;
      mgrAstsMod = 1.1;
    }
    if (
      currentManager.style === "pragmatic" ||
      currentManager.style === "defensive"
    )
      mgrGoalsMod = 0.85;

    const isHardMode =
      getGameStorage().getItem("hard_mode") === "true";
    const hardModeMod = isHardMode ? 0.88 : 1.0;

    const abilityAdvantage = Math.max(
      -0.5,
      Math.min(0.75, (currentAbility - expectedAbility) / 22),
    );
    const lsPerfMod = lsEffects ? lsEffects.performanceModifier : 1.0;
    const performanceBoost = (1.0 + abilityAdvantage) * lsPerfMod * hardModeMod;

    const teamQualityMod2 = Math.max(
      0.7,
      Math.min(1.15, currentClub.reputation / 85),
    );

    // Production based on archetype and stats
    // We scale down the multiplier to ensure realistic output
    let goalsPerMatchBase =
      Math.pow(attackScore / 100, 2.2) *
      ageModifier *
      balancePenalty *
      eraGoalsMult *
      mgrGoalsMod *
      squadQualityMod *
      teamQualityMod2 *
      performanceBoost *
      0.50;
    let assistsPerMatchBase =
      Math.pow(createScore / 100, 2.0) *
      ageModifier *
      balancePenalty *
      mgrAstsMod *
      squadQualityMod *
      teamQualityMod2 *
      performanceBoost *
      0.30;

    // Apply steep non-linear penalties if key attributes are extremely low
    let goalsLowAttrMult = 1.0;
    const attackTarget = 65;
    if (atts.finishing < attackTarget) {
      goalsLowAttrMult *= Math.pow(atts.finishing / attackTarget, 3.5);
    }
    if (atts.positioning < attackTarget) {
      goalsLowAttrMult *= Math.pow(atts.positioning / attackTarget, 2.5);
    }
    goalsPerMatchBase *= goalsLowAttrMult;

    let assistsLowAttrMult = 1.0;
    const createTarget = 65;
    const isStrikerPos = ["ST", "CF"].includes(pos);
    if (atts.passing < createTarget) {
      assistsLowAttrMult *= Math.pow(atts.passing / createTarget, isStrikerPos ? 1.4 : 3.5);
    }
    if (atts.vision < createTarget) {
      assistsLowAttrMult *= Math.pow(atts.vision / createTarget, isStrikerPos ? 1.2 : 2.5);
    }
    if (isStrikerPos) {
      assistsLowAttrMult = Math.max(0.65, assistsLowAttrMult);
    }
    assistsPerMatchBase *= assistsLowAttrMult;

    // Pace factor: fast players (pace & acceleration) create more chances & score more (especially ST, CF, LW, RW, WING, LM, RM)
    const playerPace = (atts.pace + atts.acceleration) / 2;
    const attackPositions = ["ST", "CF", "LW", "RW", "WING", "LM", "RM"];
    if (attackPositions.includes(pos)) {
      if (playerPace > 80) {
        const paceBonus = 1.0 + (playerPace - 80) * 0.012;
        goalsPerMatchBase *= paceBonus;
        assistsPerMatchBase *= paceBonus;
      } else if (playerPace < 65) {
        const pacePenalty = 1.0 - (65 - playerPace) * 0.015;
        goalsPerMatchBase *= Math.max(0.65, pacePenalty);
      }
      
      // Synergistic bonus for Finishing + Pace + IQ
      const attackingIQ = (atts.positioning + (atts.composure || 70)) / 2;
      if (atts.finishing >= 85) {
        if (playerPace > 85 && attackingIQ > 85) {
          // Speed + IQ + Finishing = Elite scoring
          goalsPerMatchBase *= 1.15;
        } else if (playerPace < 70) {
          // Slow striker with finishing needs elite IQ to score consistently
          if (attackingIQ < 80) goalsPerMatchBase *= 0.85;
        }
      }
    }

    // Elite Playmaker bonus for vision & passing (applies to attacking positions: CAM, Winger, CM, False 9)
    const visionVal = atts.vision || 60;
    const isAttackingRole = ["CAM", "AM", "CM", "LM", "RM", "LW", "RW", "WING", "ST", "CF"].includes(pos);
    if (isAttackingRole) {
      if (visionVal >= 90) {
        const pmBonus = 1.08 + (visionVal - 90) * 0.01;
        assistsPerMatchBase *= pmBonus;
      } else if (visionVal >= 85) {
        assistsPerMatchBase *= 1.05;
      } else if (createScore >= 78) {
        assistsPerMatchBase *= 1.02;
      }
    }

    // Apply dynamic overall rating/ability penalty: if rating is low, player outputs less stats
    let ratingPerformanceModifier = 1.0;
    const ratingThreshold = 78;
    if (currentAbility < ratingThreshold) {
      ratingPerformanceModifier = Math.min(
        1.0,
        Math.pow(currentAbility / ratingThreshold, 2.5),
      );
    }
    
    // Legendary season boost for very high OVR players and attributes
    let legendaryBoost = 1.0;
    if (currentAbility >= 90) legendaryBoost *= 1.15;
    if (currentAbility >= 93) legendaryBoost *= 1.12;
    if (currentAbility >= 95) legendaryBoost *= 1.12;
    
    if (atts.finishing >= 90) goalsPerMatchBase *= 1.15;
    if (atts.finishing >= 95) goalsPerMatchBase *= 1.15;
    
    const playmakerFactor = (atts.passing + atts.vision) / 2;
    if (playmakerFactor >= 90) assistsPerMatchBase *= 1.06;
    if (playmakerFactor >= 95) assistsPerMatchBase *= 1.06;

    goalsPerMatchBase *= ratingPerformanceModifier * legendaryBoost;
    assistsPerMatchBase *= ratingPerformanceModifier * Math.min(1.10, legendaryBoost);

    // Apply strict positional multipliers so defenders don't get 200 goals
    if (player.position) {
      const isMidfielder = ["CM", "CDM", "CAM", "LM", "RM"].includes(player.position);
      const isFullback = ["LB", "RB", "LWB", "RWB", "FB"].includes(player.position);

      let goalsMult = 1.0;
      let assistsMult = 1.0;

      if (["CB"].includes(player.position)) {
        goalsMult = 0.04; // Center backs rarely score
        const isBallPlaying = (atts.passing || 50) >= 75 || (atts.vision || 50) >= 70 || (player.archetype || "").toLowerCase().includes("ball-playing");
        assistsMult = isBallPlaying ? 0.03 : 0.01; // Ball-playing CBs can get 1-3 assists via long diagonals & set pieces
      } else if (isFullback) {
        goalsMult = 0.07;
        const crossPassFactor = ((atts.passing || 50) + (atts.crossing || 50) + (atts.vision || 50)) / 3;
        if (crossPassFactor >= 80 || (atts.crossing || 50) >= 78) {
          // Elite attacking fullbacks (e.g. Trent Alexander-Arnold, Robertson, Hakimi, Dani Alves, Trippier)
          assistsMult = 0.18 + (crossPassFactor - 78) * 0.004; // 4-8 assists/season
        } else {
          assistsMult = 0.08; // Base realistic assist multiplier for fullbacks (1-3 assists/season)
        }
      } else if (["CDM"].includes(player.position)) {
        goalsMult = 0.12;
        const arch = (player.archetype || "").toLowerCase();
        const isDeepPlaymaker = arch.includes("deep") || arch.includes("regista") || arch.includes("playmaker") || arch.includes("architect") || ((atts.passing || 50) >= 80 && (atts.vision || 50) >= 80);
        if (isDeepPlaymaker) {
          assistsMult = 0.14 + ((atts.passing || 50) - 78) * 0.004; // 3-6 assists for deep orchestrators (Pirlo, Rodri, Kroos, Busquets)
        } else {
          assistsMult = 0.06; // Standard CDM (1-3 assists)
        }
        if (atts.finishing > 75) {
          goalsMult *= (1.0 + (atts.finishing - 75) * 0.04);
        }
      } else if (["CM"].includes(player.position)) {
        goalsMult = 0.22;
        const isCreatorCM = (atts.vision || 50) >= 80 || (atts.passing || 50) >= 80 || (player.archetype || "").toLowerCase().includes("playmaker");
        if (isCreatorCM) {
          assistsMult = 0.18 + ((atts.vision || 50) - 80) * 0.004; // 4-8 assists
        } else {
          assistsMult = 0.10; // Standard CM (2-4 assists)
        }
        if (atts.finishing > 75) {
          const arch = (player.archetype || "").toLowerCase();
          const isBoxToBox = arch.includes("box-to-box") || arch.includes("engine") || arch.includes("dynamo");
          const boost = isBoxToBox ? 0.06 : 0.04;
          goalsMult *= (1.0 + (atts.finishing - 75) * boost);
        }
      } else if (["CAM", "AM"].includes(player.position)) {
        goalsMult = 0.42;
        const visionVal = atts.vision || 50;
        if (visionVal >= 88) {
          assistsMult = 0.30 + (visionVal - 88) * 0.005; // 8-14 assists (De Bruyne, Özil, Müller)
        } else if (visionVal >= 80) {
          assistsMult = 0.22 + (visionVal - 80) * 0.004;
        } else {
          assistsMult = 0.16;
        }
        if (atts.finishing > 75) {
          const arch = (player.archetype || "").toLowerCase();
          const isShadowStriker = arch.includes("shadow striker") || arch.includes("second striker") || arch.includes("goalscoring");
          const boost = isShadowStriker ? 0.07 : 0.05;
          goalsMult *= (1.0 + (atts.finishing - 75) * boost);
        }
      } else if (["LM", "RM"].includes(player.position)) {
        const finishingVal = atts.finishing || 50;
        const playmakingVal = ((atts.passing || 50) + (atts.crossing || 50) + (atts.vision || 50)) / 3;
        if (finishingVal > playmakingVal + 5) {
          goalsMult = 0.52 + (finishingVal - 75) * 0.008;
          assistsMult = 0.16 + (playmakingVal - 75) * 0.003;
        } else {
          goalsMult = 0.35 + (finishingVal - 75) * 0.006;
          assistsMult = 0.25 + (playmakingVal - 75) * 0.004;
        }
      } else if (["LW", "RW", "WING"].includes(player.position)) {
        const finishingVal = atts.finishing || 50;
        const playmakingVal = ((atts.passing || 50) + (atts.vision || 50) + (atts.crossing || 50)) / 3;
        const arch = (player.archetype || "").toLowerCase();

        const isGoalscoringArch =
          arch.includes("inside forward") ||
          arch.includes("sniper") ||
          arch.includes("finisher") ||
          arch.includes("inverted") ||
          arch.includes("goalscoring") ||
          arch.includes("dynamo") ||
          arch.includes("raumdauter");

        const isPlaymakingArch =
          arch.includes("playmaker") ||
          arch.includes("crosser") ||
          arch.includes("architect") ||
          arch.includes("engine") ||
          arch.includes("classic");

        if (isGoalscoringArch || finishingVal >= playmakingVal + 4 || finishingVal >= 83) {
          // Goalscoring Winger / Inside Forward (e.g. Salah, CR7 LW, Robben, Mane, Son, Vinicius)
          goalsMult = 0.85 + (finishingVal - 75) * 0.012;
          assistsMult = 0.18 + (playmakingVal - 70) * 0.004;
        } else if (isPlaymakingArch || playmakingVal >= finishingVal + 5) {
          // Playmaking Winger (e.g. Beckham, Di Maria, Giggs, Figo)
          goalsMult = 0.40 + (finishingVal - 70) * 0.006;
          assistsMult = 0.32 + (playmakingVal - 70) * 0.006;
        } else {
          // Universal / Balanced Winger (e.g. Messi, Neymar, Hazard, Saka)
          goalsMult = 0.78 + (finishingVal - 75) * 0.01;
          assistsMult = 0.28 + (playmakingVal - 75) * 0.005;
        }
      } else if (player.position === "GK") {
        goalsMult = 0;
        const isSweeperKeeper = (atts.passing || 50) >= 78 && (atts.vision || 50) >= 68;
        assistsMult = isSweeperKeeper ? 0.01 : 0; // Sweeper keepers get occasional 1 assist
      } else {
        // Strikers / CFs (realistic 4-10 assists/season baseline; higher only for elite False 9 / Playmaking forwards)
        const finishingVal = atts.finishing || 70;
        goalsMult = 1.35 + Math.max(0, finishingVal - 70) * 0.012;
        const archUpper = (player.archetype || "").toUpperCase();
        const isPoacher = archUpper.includes("POACHER") || archUpper.includes("FOX IN THE BOX") || archUpper.includes("FINISHER") || archUpper.includes("SNIPER");
        const isFalse9OrCreator = archUpper.includes("FALSE 9") || archUpper.includes("DEEP") || archUpper.includes("PLAYMAKER") || ((atts.vision || 50) >= 88 && (atts.passing || 50) >= 84);
        const isLinkupStriker = archUpper.includes("COMPLETE") || archUpper.includes("TARGET MAN") || (atts.vision || 50) >= 80;

        const passVision = ((atts.passing || 60) + (atts.vision || 60)) / 2;
        if (isPoacher) {
          assistsMult = 0.13 + Math.max(0, passVision - 65) * 0.0025;
        } else if (isFalse9OrCreator) {
          assistsMult = 0.24 + Math.max(0, passVision - 75) * 0.0045;
        } else if (isLinkupStriker) {
          assistsMult = 0.19 + Math.max(0, passVision - 70) * 0.0035;
        } else {
          assistsMult = 0.16 + Math.max(0, passVision - 70) * 0.0030;
        }
      }

      goalsPerMatchBase *= goalsMult;
      assistsPerMatchBase *= assistsMult;
    }

    // Guide specific multipliers
    if (player.selectedGuide === "Chemistry & Synergies") {
      goalsPerMatchBase *= 1.05;
      assistsPerMatchBase *= 1.05;
    } else if (player.selectedGuide === "Dynamic Career Engine") {
      goalsPerMatchBase *= 1.05;
      assistsPerMatchBase *= 1.05;
    } else if (player.selectedGuide === "Draft Rarity") {
      goalsPerMatchBase *= 1.04;
      assistsPerMatchBase *= 1.04;
    } else if (player.selectedGuide === "Era Bonuses") {
      goalsPerMatchBase *= 1.05;
      assistsPerMatchBase *= 1.05;
    }

    const matchMods = getIdentityMatchModifiers(player.archetype || "");
    goalsPerMatchBase *= matchMods.goalMult;
    assistsPerMatchBase *= matchMods.assistMult;
    let ratingBonusFromArchetype = matchMods.ratingBonus;

    if (player.position === "GK") {
      goalsPerMatchBase = 0;
      assistsPerMatchBase = 0;
    }

    const isLegendaryFinisher = (player.attributes.finishing || 50) >= 95 || (dynamicOverall >= 92 && (player.attributes.finishing || 50) >= 88);
  
  if (dynamicOverall >= 90) {
     goalsPerMatchBase *= 1.06;
     assistsPerMatchBase *= 1.06;
  }
  if (dynamicOverall >= 93) {
     goalsPerMatchBase *= 1.05;
     assistsPerMatchBase *= 1.05;
  }
    
    // Force realism limits - VERY rare to average > 1.0 GPM over a full season
    let maxGPM = isLegendaryFinisher ? 1.15 : 0.95;
    if (goalsPerMatchBase > maxGPM)
      goalsPerMatchBase = maxGPM + (goalsPerMatchBase - maxGPM) * 0.05;
    const visionAttr = atts.vision || 60;
    const maxApmThreshold = visionAttr >= 95 ? 0.40 : visionAttr >= 90 ? 0.32 : 0.24;
    if (assistsPerMatchBase > maxApmThreshold) {
      assistsPerMatchBase = maxApmThreshold + (assistsPerMatchBase - maxApmThreshold) * 0.08;
    }

    // --- INTEGRATION: DRAFTED ABILITIES & DNA YEARLY STAT MULTIPLIERS ---
    if (hasSpatialMaestro) {
      assistsPerMatchBase *= 1.08;
    }
    if (hasPhysicalTitan) {
      if (daysInjured > 0) {
        daysInjured = Math.floor(daysInjured * 0.6);
      }
    }

    // Legend Specific DNA boosts
    if (dnaMap["Lionel Messi"] >= 10) {
      goalsPerMatchBase *= 1.15;
      assistsPerMatchBase *= 1.10;
    }
    if (dnaMap["Cristiano Ronaldo"] >= 10) {
      goalsPerMatchBase *= 1.2;
      if (daysInjured > 0) daysInjured = Math.floor(daysInjured * 0.7);
    }
    if (dnaMap["Pelé"] >= 10) {
      goalsPerMatchBase *= 1.15;
    }
    if (dnaMap["Diego Maradona"] >= 10) {
      assistsPerMatchBase *= 1.10;
    }
    if (dnaMap["Zinedine Zidane"] >= 10) {
      assistsPerMatchBase *= 1.10;
    }
    if (dnaMap["Thierry Henry"] >= 10) {
      goalsPerMatchBase *= 1.15;
    }

    if (scenarioSig) {
      goalsPerMatchBase *= scenarioSig.scoringBias;
      assistsPerMatchBase *= scenarioSig.assistBias;
    }

    // Blend stats with real reality ratios exactly based on the real player
    const realDbStats =
      REAL_LIFE_WIKIPEDIA_DB[player.name] ||
      (scenarioSig ? REAL_LIFE_WIKIPEDIA_DB[scenarioSig.canonicalName] : undefined);
    const realApps = realDbStats?.appearances || player.realStats?.appearances || 0;
    const realGoals = realDbStats?.goals || player.realStats?.goals || 0;
    const realAssists = realDbStats?.assists || player.realStats?.assists || 0;

    if (realApps > 0) {
      const histGpm = realGoals / realApps;
      // We blend 35% towards their historical GPM
      if (histGpm > 0) {
         goalsPerMatchBase = (goalsPerMatchBase * 0.65) + (histGpm * 0.35);
      }
      
      if (realAssists > 0) {
        const histApm = realAssists / realApps;
        // Blend 40% towards their historical assists per match
        assistsPerMatchBase = (assistsPerMatchBase * 0.6) + (histApm * 0.4);
      }
    }

    // Position-specific realistic final caps (per match)
    const posUpper = (player.position || "ST").toUpperCase();
    let finalMaxGpm = 0.65;
    let finalMaxApm = 0.22;

    const archUpper = (player.archetype || "").toUpperCase();
    const isPoacherArch = archUpper.includes("POACHER") || archUpper.includes("FINISHER") || archUpper.includes("FOX IN THE BOX");
    const isPlaymakerArch = archUpper.includes("PLAYMAKER") || archUpper.includes("MAESTRO") || archUpper.includes("CREATOR") || archUpper.includes("NUMBER 10") || archUpper.includes("ARCHITECT");

    const hasVision90Plus = (atts.vision || 60) >= 90;

    const isFocalScorerRole =
      player.scoringFocus === "focal-scorer" || player.scoringFocus === "historic-peak";
    const isHistoricPeakRole = player.scoringFocus === "historic-peak";

    if (["ST", "CF", "STRIKER"].includes(posUpper)) {
      if (dynamicOverall >= 94 || (isHistoricPeakRole && dynamicOverall >= 92)) {
        finalMaxGpm = 1.32;
      } else if (dynamicOverall >= 90 || isFocalScorerRole) {
        finalMaxGpm = 1.16;
      } else if (dynamicOverall >= 85 || isLegendaryFinisher) {
        finalMaxGpm = 0.98;
      } else {
        finalMaxGpm = 0.82;
      }
      finalMaxApm = isPoacherArch
        ? 0.18
        : (hasVision90Plus || createScore >= 90)
        ? 0.34
        : (isPlaymakerArch || createScore >= 82)
        ? 0.26
        : 0.18;
    } else if (["LW", "RW", "WING"].includes(posUpper)) {
      const isGoalscoringWinger = (atts.finishing || 50) >= 82 || isFocalScorerRole;
      finalMaxGpm = isGoalscoringWinger
        ? (dynamicOverall >= 93 && (atts.finishing || 50) >= 92) || isHistoricPeakRole
          ? 1.14
          : isLegendaryFinisher || isFocalScorerRole
            ? 0.95
            : 0.72
        : 0.50;
      finalMaxApm = (hasVision90Plus || createScore >= 90) ? 0.42 : isPlaymakerArch ? 0.34 : isGoalscoringWinger ? 0.22 : 0.26;
    } else if (["CAM", "AM"].includes(posUpper)) {
      const finishAttr = atts.finishing || 50;
      finalMaxGpm =
        isHistoricPeakRole || (dynamicOverall >= 93 && finishAttr >= 93)
          ? 1.10
          : isLegendaryFinisher || isFocalScorerRole
            ? 0.82
            : finishAttr >= 90
              ? 0.65
              : finishAttr >= 85
                ? 0.52
                : 0.45;
      finalMaxApm = (hasVision90Plus || createScore >= 90) ? 0.46 : isPlaymakerArch || createScore >= 85 ? 0.36 : 0.25;
    } else if (["LM", "RM", "CM"].includes(posUpper)) {
      const finishAttr = atts.finishing || 50;
      finalMaxGpm = isLegendaryFinisher ? 0.55 : (finishAttr >= 90 ? 0.45 : (finishAttr >= 85 ? 0.38 : 0.28));
      finalMaxApm = (hasVision90Plus || createScore >= 90) ? 0.32 : isPlaymakerArch || createScore >= 85 ? 0.26 : 0.18;
    } else if (["CDM", "DM"].includes(posUpper)) {
      finalMaxGpm = 0.15;
      finalMaxApm = isPlaymakerArch ? 0.18 : 0.10;
    } else if (["LB", "RB", "LWB", "RWB", "FB"].includes(posUpper)) {
      finalMaxGpm = 0.08;
      finalMaxApm = (atts.crossing || 60) >= 82 ? 0.22 : 0.12;
    } else if (posUpper === "CB") {
      finalMaxGpm = 0.05;
      finalMaxApm = 0.05;
    }

    const isGoatEligible =
      dynamicOverall >= 93 ||
      (isLegendaryFinisher && dynamicOverall >= 91) ||
      isHistoricPeakRole ||
      dnaMap["Lionel Messi"] >= 10 ||
      dnaMap["Cristiano Ronaldo"] >= 10 ||
      dnaMap["Pelé"] >= 10;

    const isPrimeAge = (age || 25) >= 21 && (age || 25) <= 32;

    // Ultra-rare ~2.5% to 4% chance for 93+ OVR & 94+ Finishing prime goalscorers to unleash a historic 60–73+ goal season
    const isSixtyPlusEligible =
      isPrimeAge &&
      ["ST", "CF", "STRIKER", "LW", "RW", "WING", "CAM", "AM"].includes(posUpper) &&
      ((dynamicOverall >= 93 && (atts.finishing || 60) >= 94) ||
        (isHistoricPeakRole && dynamicOverall >= 91 && (atts.finishing || 60) >= 92));
    const sixtyPlusChance = isHistoricPeakRole ? 0.038 : 0.026;
    const isSixtyPlusGoalOutlierSeason =
      isSixtyPlusEligible && Math.random() < sixtyPlusChance;

    // Rare ~3.5% chance for generational 92+ OVR superstars in prime age to trigger a 50–58 goal God-Mode campaign
    const isGodModeSeason =
      isSixtyPlusGoalOutlierSeason ||
      (isGoatEligible &&
        isPrimeAge &&
        (atts.finishing || 60) >= 90 &&
        Math.random() < (isFocalScorerRole ? 0.045 : 0.022));

    if (isSixtyPlusGoalOutlierSeason) {
      finalMaxGpm = 1.38;
    } else if (isGodModeSeason) {
      finalMaxGpm = 1.18;
    }

    if (goalsPerMatchBase > finalMaxGpm)
      goalsPerMatchBase = finalMaxGpm + (goalsPerMatchBase - finalMaxGpm) * 0.12;
    if (assistsPerMatchBase > finalMaxApm)
      assistsPerMatchBase = finalMaxApm + (assistsPerMatchBase - finalMaxApm) * 0.12;

    // Persistent Injury consequence (applied after current season stats calculated, so takes effect moving forward)
    if (daysInjured >= 120 && !forceCatastrophicInjury) {
      const professionalismFactor = player.hiddenAttributes.professionalism
        ? player.hiddenAttributes.professionalism / 100
        : 0.8;
      const penalty = (1.2 - professionalismFactor) * getRandomInt(1, 2); // Mild drop in overall
      dynamicOverall = Math.max(30, dynamicOverall - penalty);
      player.hiddenAttributes.injuryRisk = Math.min(
        75,
        player.hiddenAttributes.injuryRisk + getRandomInt(1, 3),
      );
      events.push(
        `Suffered persistent loss of physical edge following severe injury. Extensive rehabilitation required. (Base Ability slightly reduced)`,
      );
    } else if (daysInjured >= 60 && !forceCatastrophicInjury) {
      player.hiddenAttributes.injuryRisk = Math.min(
        70,
        player.hiddenAttributes.injuryRisk + getRandomInt(1, 2),
      );
      events.push(
        `Struggled through rehabilitation after moderate injury.`,
      );
    } else if (daysInjured === 0 && player.hiddenAttributes.injuryRisk > 20) {
      // Recovery and physical conditioning during injury-free seasons
      player.hiddenAttributes.injuryRisk = Math.max(15, player.hiddenAttributes.injuryRisk - 2);
    }

    // Form variance: controlled organic variance without unrealistic 55+ goal spikes
    let seasonForm = 1.0;
    const formRoll = Math.random();
    const momentumRoll = formRoll * 0.6 + formMomentum * 0.4;

    const isSignaturePrimeWindow = Boolean(
      scenarioSig &&
        age >= scenarioSig.peakStart &&
        age <= Math.floor(peakEnd) &&
        daysInjured < 75,
    );

    if (isGodModeSeason) {
      seasonForm = 1.18 + Math.random() * 0.12;
      events.push(`🌟 HISTORIC SEASON: Delivered an iconic generational campaign at an extraordinary goalscoring rate!`);
      formMomentum = 1.0;
    } else if (isSignaturePrimeWindow && scenarioSig) {
      const primeFloor = scenarioSig.primeConsistencyFloor;
      if (momentumRoll > 0.80 && formMomentum > 0.45) {
        seasonForm = 1.06 + Math.random() * 0.09;
        if (player.hiddenAttributes.consistency > 85) seasonForm += 0.03;
        events.push(`Enjoyed a spectacular 'purple patch' of unstoppable form.`);
        formMomentum = Math.min(1.0, formMomentum + 0.18);
      } else {
        seasonForm = Math.max(primeFloor, 0.94 + Math.random() * 0.14);
        formMomentum = Math.max(0.45, formMomentum);
      }
    } else if (momentumRoll < 0.2 && formMomentum < 1.0) {
      seasonForm = 0.78 + Math.random() * 0.12;
      if (player.attributes.composure && player.attributes.composure < 70) seasonForm -= 0.06;
      events.push(`Endured a difficult campaign struggling for consistent form.`);
      formMomentum = Math.max(0.0, formMomentum - 0.2);
    } else if (momentumRoll < 0.1) {
      seasonForm = 0.75 + Math.random() * 0.12;
      if (player.attributes.composure && player.attributes.composure < 70) seasonForm -= 0.06;
      events.push(`Endured a difficult campaign struggling for consistent form.`);
      formMomentum = 0.2;
    } else if (momentumRoll > 0.85 && formMomentum > 0.5) {
      seasonForm = 1.06 + Math.random() * 0.09; // 1.06 to 1.15
      if (player.hiddenAttributes.consistency > 85) seasonForm += 0.03;
      events.push(`Enjoyed a spectacular 'purple patch' of unstoppable form.`);
      formMomentum = Math.min(1.0, formMomentum + 0.2);
    } else {
      seasonForm = 0.93 + Math.random() * 0.14; // 0.93 to 1.07
      formMomentum = formMomentum > 0.5 ? formMomentum - 0.1 : formMomentum < 0.5 ? formMomentum + 0.1 : 0.5;
    }

    // Team Power & Teammate Synergy Profile (aligned with year-by-year club dynasty eras)
    const clubEraProfile = getHistoricalClubEraProfile(
      currentClub.name,
      currentYear,
      currentClub.tier,
      currentClub.reputation
    );

    // Execute Layered Match Simulation Engine with LeagueProfile + Club Era Synergy calibration
    const simClubTier = currentClub?.tier || 1;
    const simClubRep = currentClub?.reputation || 80;
    const simTeamAvgOvr = Math.min(92, Math.max(55, Math.round(52 + (simClubRep * 0.38) + (5 - Math.min(4, simClubTier)) * 2)));
    const simLeagueAvgOvr = Math.round(leagueProfile.avgOvr);
    const scenarioSynergy = getScenarioTeammateSynergy(
      currentClub.name,
      currentYear,
      player.name,
      clubEraProfile.clubPower,
      simClubTier,
      simClubRep
    );

    const tactics: TacticalContext = {
      managerStyle: currentManager?.style || "balanced",
      teamTier: simClubTier,
      teamReputation: simClubRep,
      teamAverageOvr: simTeamAvgOvr,
      leagueAverageOvr: simLeagueAvgOvr,
      competitionTier: simClubTier,
      competitionName: currentClub?.league || "Domestic League",
      leagueName: currentClub?.league || "Premier League",
      currentYear,
      teammatePlaymaking: isScenarioCareer
        ? scenarioSynergy.teammatePlaymaking
        : Math.min(99, simClubRep + (simClubTier === 1 ? 8 : 0)),
      teammateFinishing: isScenarioCareer
        ? scenarioSynergy.teammateFinishing
        : Math.min(99, simClubRep + (simClubTier === 1 ? 8 : 0)),
      teammateDefending: isScenarioCareer
        ? scenarioSynergy.teammateDefending
        : Math.min(99, simClubRep + (simClubTier === 1 ? 8 : 0)),
      goalShareMult: isScenarioCareer ? scenarioSynergy.goalShareMult : 1.0,
      assistSynergyMult: isScenarioCareer ? scenarioSynergy.assistSynergyMult : 1.0,
    };

    const playerForLayeredSim: CustomPlayer = isScenarioCareer
      ? ({
          ...player,
          ovr: seasonTrueOvr,
          currentAbility: Math.round(currentAbility),
        } as any)
      : player;

    const layeredSeasonRes = simulateSeasonLayered(
      playerForLayeredSim,
      tactics,
      Math.max(1, Math.floor(matchesPlayable)),
      6,
    );

    // Organic Season-to-Season Tactical & Teammate Conversion Variance
    const teammateFinishingLuck = 0.84 + Math.random() * 0.32; // 0.84 to 1.16
    const tacticalRoleVariance = 0.90 + Math.random() * 0.20; // 0.90 to 1.10
    const seasonAssistVariance = teammateFinishingLuck * tacticalRoleVariance;

    const goalVariance = 0.85 + Math.random() * 0.28; // 0.85 to 1.13

    // Realistic position- & attribute-gated penalty duty calculation
    const posCheck = (player.position || "ST").toUpperCase();
    const isAttackingPenaltyRole = ["ST", "CF", "LW", "RW", "WING", "CAM", "AM"].includes(posCheck);
    const isMidPenaltyRole = ["CM", "LM", "RM"].includes(posCheck);
    const penAttr = atts.penalties || 65;
    const isKeySquadRole = currentRole === "Crucial Star" || currentRole === "First Team Regular";
    const matchScale = Math.min(1.15, Math.max(0.15, matchesPlayable / 38));

    let penaltyTakerBonus = 0;
    if (posCheck !== "GK") {
      if (isAttackingPenaltyRole && isKeySquadRole && (penAttr >= 82 || (penAttr >= 76 && currentAbility >= 86 && Math.random() < 0.30))) {
        penaltyTakerBonus = Math.round((Math.floor(Math.random() * 4) + 1) * matchScale);
      } else if (isAttackingPenaltyRole && penAttr >= 75 && Math.random() < 0.22) {
        penaltyTakerBonus = Math.round((Math.floor(Math.random() * 3) + 1) * matchScale);
      } else if (isMidPenaltyRole && penAttr >= 82 && isKeySquadRole && Math.random() < 0.30) {
        penaltyTakerBonus = Math.round((Math.floor(Math.random() * 3) + 1) * matchScale);
      } else if (!isAttackingPenaltyRole && !isMidPenaltyRole && penAttr >= 86 && isKeySquadRole && Math.random() < 0.25) {
        penaltyTakerBonus = Math.round((Math.floor(Math.random() * 2) + 1) * matchScale);
      }
    }

    let goals = Math.max(0, Math.round(layeredSeasonRes.goals * seasonForm * goalVariance) + penaltyTakerBonus);
    let assists = Math.max(0, Math.round(layeredSeasonRes.assists * seasonForm * seasonAssistVariance));

    if (isSixtyPlusGoalOutlierSeason && matchesPlayable >= 42 && daysInjured < 35 && currentClub.tier === 1) {
      const maxOutlierCeiling =
        dynamicOverall >= 96 && (atts.finishing || 60) >= 97 && matchesPlayable >= 50 ? 73 : 66;
      goals = getRandomInt(60, maxOutlierCeiling);
      events.push(
        `🔥 HISTORIC 60+ GOAL APEX: Shattered single-season scoring barriers with an astonishing ${goals} club goals—joining the immortal pantheon of 2011/12 Messi (73) & 1972/73 Gerd Müller (67)!`
      );
    } else if (isGodModeSeason && matchesPlayable >= 38) {
      goals = Math.max(goals, Math.round(matchesPlayable * (0.94 + Math.random() * 0.18)));
    }

    // Enforce realistic positional goal scaling with smooth organic curves (never flat hard caps)
    const playerPos = (pos || "ST").toUpperCase();
    const isWingerPos = ["LW", "RW", "LM", "RM", "WING"].includes(playerPos);
    const isAttackingMidPos = ["CAM", "AM"].includes(playerPos);
    const isCentralMidPos = ["CM", "DM", "CDM"].includes(playerPos);
    const isDefenderOrGkPos = ["CB", "LB", "RB", "LWB", "RWB", "FB", "GK"].includes(playerPos);
    const seasonThresholdJitter = getRandomInt(-2, 3);
    const isGenerationalGoalscorer =
      (currentAbility >= 93 && (atts.finishing || 60) >= 93) ||
      (isHistoricPeakRole && currentAbility >= 91 && (atts.finishing || 60) >= 91);

    const scenarioMatchFactor = Math.min(1.18, Math.max(0.55, matchesPlayable / 42));
    const scenarioAgeFactor = age <= Math.floor(peakEnd) ? 1.0 : Math.max(0.56, ageModifier);

    if (!isSixtyPlusGoalOutlierSeason) {
      if (isWingerPos) {
        const isEliteGoalWinger = ((atts.finishing || 60) >= 84 && (atts.positioning || 60) >= 84) || currentAbility >= 90 || isFocalScorerRole;
        let wingerSoftCap =
          (isGodModeSeason
            ? 46
            : isGenerationalGoalscorer
              ? 38
              : isEliteGoalWinger
                ? 26
                : 17) + seasonThresholdJitter;
        if (scenarioSig?.goalSoftCapOverride) {
          wingerSoftCap = Math.max(
            wingerSoftCap,
            Math.round(scenarioSig.goalSoftCapOverride * scenarioMatchFactor * scenarioAgeFactor) + seasonThresholdJitter,
          );
        }
        if (goals > wingerSoftCap) {
          goals = wingerSoftCap + Math.round(Math.pow(goals - wingerSoftCap, 0.75) * 0.55);
        }
      } else if (isAttackingMidPos) {
        const isShadowStrikerCAM =
          archUpper.includes("SHADOW") ||
          archUpper.includes("SECOND STRIKER") ||
          isFocalScorerRole ||
          ((atts.finishing || 60) >= 84 && (atts.positioning || 60) >= 84);
        let camSoftCap = Math.max(
          8,
          (isGodModeSeason && isGenerationalGoalscorer
            ? 44
            : isGenerationalGoalscorer
              ? 34
              : isShadowStrikerCAM
                ? currentAbility >= 90
                  ? 22
                  : 15
                : currentAbility >= 90
                  ? 15
                  : 10) + seasonThresholdJitter
        );
        if (scenarioSig?.goalSoftCapOverride) {
          camSoftCap = Math.max(
            camSoftCap,
            Math.round(scenarioSig.goalSoftCapOverride * scenarioMatchFactor * scenarioAgeFactor) + seasonThresholdJitter,
          );
        }
        if (goals > camSoftCap) {
          goals = camSoftCap + Math.round(Math.pow(goals - camSoftCap, 0.72) * 0.50);
        }
      } else if (isCentralMidPos) {
        const isGoalscoringCM = (atts.finishing || 60) >= 78 || (atts.longShots || 60) >= 80;
        const cmSoftCap = Math.max(5, (isGoalscoringCM ? (currentAbility >= 88 ? 12 : 9) : 6) + Math.floor(seasonThresholdJitter * 0.6));
        if (goals > cmSoftCap) {
          goals = cmSoftCap + Math.round(Math.pow(goals - cmSoftCap, 0.66) * 0.42);
        }
      } else if (isDefenderOrGkPos) {
        if (playerPos === "GK") goals = 0;
        else if (goals > 6) goals = 2 + getRandomInt(0, 4);
      }

      // Smooth progressive taper for striker/forward peak totals
      if (["ST", "CF", "STRIKER"].includes(playerPos)) {
        let stSoftThreshold = isGodModeSeason
          ? 50 + seasonThresholdJitter
          : (isGenerationalGoalscorer
              ? 42
              : currentAbility >= 94
                ? 36
                : currentAbility >= 90
                  ? 30
                  : currentAbility >= 85
                    ? 24
                    : 19) + seasonThresholdJitter;
        if (scenarioSig?.goalSoftCapOverride) {
          stSoftThreshold = Math.max(
            stSoftThreshold,
            Math.round(scenarioSig.goalSoftCapOverride * scenarioMatchFactor * scenarioAgeFactor) + seasonThresholdJitter,
          );
        }
        if (goals > stSoftThreshold) {
          goals = stSoftThreshold + Math.round(Math.pow(goals - stSoftThreshold, 0.76) * 0.55);
        }
      }
    }

    // Dynamic assist soft taper with seasonal variance so playmakers never repeat identical assist totals
    const visionVal2 = atts.vision || 60;
    const isEliteCreator = (visionVal2 >= 85 && (atts.passing || 60) >= 82) || (isPlaymakerArch && visionVal2 >= 82) || createScore >= 82;
    const isGodPlaymaker = visionVal2 >= 90 && ((atts.passing || 60) >= 84 || isPlaymakerArch || createScore >= 84);
    const isAlienPlaymaker = visionVal2 >= 94 && ((atts.passing || 60) >= 90 || createScore >= 88);

    const assistJitter = getRandomInt(-3, 4);
    let softAssistCap =
      (isAlienPlaymaker ? 19 : isGodPlaymaker ? 16 : isEliteCreator ? 13 : visionVal2 >= 80 ? 10 : 7) + assistJitter;

    if (["CAM", "AM"].includes(playerPos)) {
      softAssistCap += 3;
    } else if (["ST", "CF"].includes(playerPos)) {
      const archUpperSt = (player.archetype || "").toUpperCase();
      const isFalse9St =
        archUpperSt.includes("FALSE 9") ||
        archUpperSt.includes("PLAYMAKER") ||
        archUpperSt.includes("DEEP") ||
        (visionVal2 >= 88 && (atts.passing || 60) >= 84);
      const isRarePlaymakingOutlier =
        (isFalse9St || visionVal2 >= 86) && Math.random() < (visionVal2 >= 92 ? 0.08 : 0.05);

      if (isPoacherArch) {
        softAssistCap = getRandomInt(3, 6);
      } else if (isRarePlaymakingOutlier) {
        // Rare outlier season (Suárez 15/16, Benzema, Kane 20/21, Henry 02/03)
        softAssistCap = getRandomInt(14, 19);
      } else if (isFalse9St) {
        softAssistCap = getRandomInt(7, 11);
      } else {
        softAssistCap = getRandomInt(4, 9);
      }
    } else if (playerPos === "GK") {
      softAssistCap = 1;
    } else if (playerPos === "CB") {
      softAssistCap = 3;
    }

    if (matchesPlayable >= 46 && !["ST", "CF", "GK", "CB"].includes(playerPos)) {
      softAssistCap += Math.round((matchesPlayable - 40) * 0.14);
    }

    if (scenarioSig?.assistSoftCapOverride && !["GK", "CB"].includes(playerPos)) {
      const sigAssistTarget =
        Math.round(scenarioSig.assistSoftCapOverride * scenarioMatchFactor * scenarioAgeFactor * (scenarioSynergy.assistSynergyMult >= 1.15 ? 1.06 : 1.0)) +
        getRandomInt(-2, 3);
      softAssistCap = Math.max(softAssistCap, sigAssistTarget);
    }

    const hasScenarioAssistOverride = Boolean(scenarioSig?.assistSoftCapOverride && scenarioSig.assistSoftCapOverride >= 13);
    if (assists > softAssistCap) {
      const excessStMult = ["ST", "CF"].includes(playerPos) && !hasScenarioAssistOverride ? 0.35 : 0.54;
      assists = softAssistCap + Math.round(Math.pow(assists - softAssistCap, 0.68) * excessStMult);
    }

    // Trophies - Calculate dynamic team strengths
    const trophies: string[] = [];
    let wonLeague = false;
    let wonUcl = false;
    let wonWc = false;

    const clutchBonus = player.hiddenAttributes.clutchFactor / 1000;
    const leadershipBonus = player.hiddenAttributes.leadership / 1000;
    const bigMatchBonus = player.hiddenAttributes.bigMatchPerformance / 500;
    let managerTrophyBonus =
      currentManager.style === "mentality" ||
      currentManager.style === "pragmatic"
        ? 0.05
        : 0;
    let managerUclBonus =
      currentManager.style === "clutch" ||
      currentManager.style === "man_management"
        ? 0.08
        : 0;

    let teamPower = 0;
    if (isScenarioCareer) {
      // Year-by-year authentic historical club strength in Time Traveler
      teamPower = clubEraProfile.clubPower * 0.96 + (Math.random() * 3.5 - 1.5);
    } else if (currentClub.tier === 1) {
      teamPower = 90 + Math.random() * 4; // Top teams
    } else if (currentClub.tier === 2) {
      teamPower = 84 + Math.random() * 4;
    } else if (currentClub.tier === 3) {
      teamPower = 77 + Math.random() * 4;
    } else {
      teamPower = 70 + Math.random() * 4;
    }

    // Dynasty System: In Time Traveler, tied to real-world historical dynasty eras; otherwise 16% random surge
    const isClubDynastySeason = isScenarioCareer
      ? clubEraProfile.isDynastyPeak
      : currentClub.tier === 1 && Math.random() < 0.16;
    if (isClubDynastySeason) teamPower += 2.2;

    // Player impact on team power
    const playerImpact =
      matchesPlayable >= 18 ? (currentAbility - 80) * 0.18 : 0;
    teamPower += playerImpact * balancePenalty;

    // --- INTEGRATION: DRAFT CHEMISTRY & DNA TEAM SUCCESS OVERRIDES ---
    if (player.chemistryScore && player.chemistryScore >= 92) {
      teamPower += 2.4;
    } else if (player.chemistryScore && player.chemistryScore >= 75) {
      teamPower += 1.4;
    }
    if (hasGalacticoStandard) {
      teamPower += 1.2;
    }
    if (dnaMap["Pelé"] >= 10) {
      teamPower += 1.0; // Pelé's presence inspires teammates
    }

    // Domestic League — Competitive Rivals + Player & Team Dominance Model
    // In top leagues, 2 to 4 elite clubs compete fiercely every year.
    // Base odds for a Tier 1 club are ~25-38%, rising to 45-62% ONLY when both the team and player genuinely dominate.
    const isUltraCompetitiveLeague = [
      "Premier League",
      "La Liga",
      "Serie A",
      "Brasileirão",
    ].includes(currentClub.league);

    let consecutiveClubLeagues = 0;
    for (let sIdx = seasons.length - 1; sIdx >= 0; sIdx--) {
      const prevS = seasons[sIdx];
      if (prevS.club === "Past Career Summary") break;
      if (
        prevS.club === currentClub.name &&
        prevS.trophies.some((t) => t.includes("Title") && !t.includes("Second"))
      ) {
        consecutiveClubLeagues++;
      } else {
        break;
      }
    }

    const currentDivisionLevel = getLeagueTier(currentClub.league);
    const isCurrentReserveBTeam = isReserveOrBTeam(currentClub.name);

    let leagueWinProbability = 0;
    if (currentDivisionLevel > 1) {
      // Lower division title probability (Championship, Segunda, 2. Bundesliga, etc.)
      const expectedDivOvr = currentDivisionLevel === 2 ? 73 : 67;
      const ovrEdge = Math.max(-8, Math.min(9, currentAbility - expectedDivOvr));
      leagueWinProbability = Math.max(0.03, Math.min(0.26, 0.085 + ovrEdge * 0.014));
    } else if (currentClub.tier === 1 && !isCurrentReserveBTeam) {
      // Base Tier 1 title odds: realistic parity (~16% in ultra-competitive leagues, ~22% in shallower leagues)
      const repEdge = Math.max(-0.06, Math.min(0.06, ((currentClub.reputation || 90) - 91) * 0.012));
      leagueWinProbability = (isUltraCompetitiveLeague ? 0.165 : 0.225) + repEdge;
      if (isScenarioCareer) {
        leagueWinProbability += clubEraProfile.leagueDynastyBonus * 0.40;
      }

      const isPlayerHealthyStarter = matchesPlayable >= 24;
      const isPlayerDominant =
        isPlayerHealthyStarter &&
        ((currentAbility >= 92 && formFactor >= 1.06) ||
          (currentAbility >= 89 && formFactor >= 1.14));
      const isPlayerStrong =
        isPlayerHealthyStarter && currentAbility >= 87 && formFactor >= 0.99;

      if (isPlayerDominant) {
        leagueWinProbability += 0.075;
      } else if (isPlayerStrong) {
        leagueWinProbability += 0.035;
      } else if (matchesPlayable < 18 || currentAbility < 82) {
        leagueWinProbability -= 0.065;
      }

      if (isClubDynastySeason) {
        leagueWinProbability += 0.025;
      }

      leagueWinProbability +=
        leadershipBonus * 0.055 +
        managerTrophyBonus * 0.18 +
        (player.chemistryScore && player.chemistryScore >= 90 ? 0.02 : 0);

      // Authentic title defense difficulty (-9% per consecutive title + career parity)
      const rivalryFatigue =
        consecutiveClubLeagues * 0.09 + Math.min(0.09, leagues * 0.012);
      leagueWinProbability = Math.max(
        0.04,
        Math.min(0.36, leagueWinProbability - rivalryFatigue),
      );
    } else if (currentClub.tier === 2 && !isCurrentReserveBTeam) {
      // Tier 2 clubs are challengers (~2.5-4.5% base), rising to ~12% on a generational carry campaign
      leagueWinProbability = isUltraCompetitiveLeague ? 0.025 : 0.045;
      if (isScenarioCareer && clubEraProfile.leagueDynastyBonus > 0) {
        leagueWinProbability += clubEraProfile.leagueDynastyBonus * 0.35;
      }
      if (
        matchesPlayable >= 28 &&
        currentAbility >= 91 &&
        formFactor >= 1.09
      ) {
        leagueWinProbability += 0.065;
      } else if (
        matchesPlayable >= 25 &&
        currentAbility >= 86 &&
        formFactor >= 1.03
      ) {
        leagueWinProbability += 0.025;
      }
      leagueWinProbability = Math.min(0.14, leagueWinProbability);
    } else if (!isCurrentReserveBTeam) {
      // Lower top-flight clubs (Leicester/Girona Cinderella run ~0.5% -> ~2.0%)
      leagueWinProbability = currentAbility >= 89 && matchesPlayable >= 28 ? 0.02 : 0.004;
    }

    if (Math.random() < leagueWinProbability) {
      trophies.push(currentClub.league + " Title");
      if (currentDivisionLevel === 1) {
        leagues++;
        wonLeague = true;
      } else {
        const promoSpec = getPromotedLeague(currentClub.league);
        if (promoSpec) {
          if (canClubPromote(currentClub.name, promoSpec.tier, promoSpec.league)) {
            events.push(`🏆 Won the ${currentClub.league} title and earned promotion to ${promoSpec.league}!`);
            currentClub = { ...currentClub, league: promoSpec.league, tier: Math.min(currentClub.tier, promoSpec.tier + 1) };
          } else {
            events.push(
              `Finished 1st in ${currentClub.league}, but ${currentClub.name} is ineligible for promotion to ${promoSpec.league} under reserve/B-team regulations.`
            );
          }
        }
      }
    }

    // Compute realistic league table finish calibrated to club stature & teamPower
    const leagueTeamCount = getLeagueProfile(currentClub.league, currentYear).teamCount;
    let seasonLeagueFinish = 1;
    if (!wonLeague) {
      if (currentClub.tier === 1 && !isCurrentReserveBTeam) {
        if (teamPower >= 91) {
          seasonLeagueFinish = Math.random() < 0.72 ? getRandomInt(2, 3) : getRandomInt(4, 5);
        } else if (teamPower >= 87) {
          seasonLeagueFinish = Math.random() < 0.65 ? getRandomInt(2, 5) : getRandomInt(6, 7);
        } else {
          seasonLeagueFinish = getRandomInt(3, Math.min(leagueTeamCount - 3, 9));
        }
      } else if (currentClub.tier === 2 && !isCurrentReserveBTeam) {
        seasonLeagueFinish = teamPower >= 84 ? getRandomInt(3, 8) : getRandomInt(5, 13);
      } else {
        const carryBoost = currentAbility >= 85 && matchesPlayable >= 24 ? 3 : 0;
        const rawFin = getRandomInt(6, leagueTeamCount - 1) - carryBoost;
        seasonLeagueFinish = Math.max(2, Math.min(leagueTeamCount, rawFin));
      }
    }

    // Continental Club Competitions (Confederation & Era-Accurate: UEFA, CONMEBOL, AFC, CONCACAF, CAF)
    // STRICT 1-CUP QUALIFICATION RULE:
    // A club can only enter ONE continental competition per season based on prior season's finish and club stature.
    // UCL super-giants (e.g. Real Madrid, Barcelona, Bayern Munich, Man City, PSG, Liverpool, Inter) never play in the Conference League.
    const uclThreshold = isScenarioCareer && clubEraProfile.isDynastyPeak ? 96.5 : 99;
    const uclLuck = Math.random() * 10 - 5;
    const isCr7UclSpecialist =
      dnaMap["Cristiano Ronaldo"] >= 10 ||
      (player.name || "").toLowerCase().includes("cristiano ronaldo");
    const uclKnockoutForm =
      clutchBonus * 10 +
      bigMatchBonus * 8 +
      managerUclBonus * 15 +
      (isCr7UclSpecialist ? 2.2 : 0);
    const uclPastWinnerPenalty = ucls > 0 ? Math.min(3.0, ucls * 0.6) : 0;

    const contSpec = getContinentalTrophySpecForLeague(
      currentClub.league,
      currentYear
    );
    const topContinentalStarted = contSpec.topStarted && currentDivisionLevel === 1 && !isCurrentReserveBTeam;
    const topContinentalTrophyName = contSpec.topName;
    const secondaryContinentalTrophyName = contSpec.secondaryName;

    const clubNameLower = (currentClub.name || "").toLowerCase();
    const isPerennialUclGiant =
      !clubEraProfile.isPreTakeoverOrRebuild &&
      ((currentClub.reputation || 0) >= 89 ||
        teamPower >= 88 ||
        /real madrid|barcelona|bayern|manchester city|man city|paris saint-germain|\bpsg\b|liverpool|inter milan|\binter\b|arsenal|juventus|ac milan|atlético madrid|atletico madrid|borussia dortmund|chelsea|manchester united|man united|ajax|benfica|porto|boca juniors|river plate|flamengo|palmeiras/.test(
          clubNameLower
        ));

    const prevClubSeason =
      seasons.length > 0 && seasons[seasons.length - 1].club === currentClub.name
        ? seasons[seasons.length - 1]
        : null;
    const uclQualSpots = currentYear < 1992 ? 2 : currentYear < 1999 ? 3 : 4;

    let qualifiedContinentalTier: "TOP" | "SECONDARY" | "TERTIARY" | "NONE" = "NONE";
    if (currentDivisionLevel === 1 && !isCurrentReserveBTeam) {
      if (isPerennialUclGiant) {
        // Perennial UCL giants compete in the Champions League / European Cup
        qualifiedContinentalTier = "TOP";
      } else if (prevClubSeason) {
        const prevFin =
          prevClubSeason.leagueFinish ||
          (prevClubSeason.trophies?.some((t) => t.includes("Title")) ? 1 : currentClub.tier === 1 ? 3 : 6);
        const prevWonCont = prevClubSeason.trophies?.some((t) =>
          /champions league|european cup|libertadores|europa league|uefa cup/i.test(t)
        );
        const prevWonCup = prevClubSeason.trophies?.some(
          (t) => /cup|copa|pokal|coupe|taça/i.test(t) && !/super|world|champions|europa|conference/i.test(t)
        );
        if (prevWonCont || prevFin <= uclQualSpots) {
          qualifiedContinentalTier = "TOP";
        } else if (prevFin <= 6 || prevWonCup) {
          qualifiedContinentalTier = "SECONDARY";
        } else if (prevFin === 7 && currentClub.tier >= 2 && !wonLeague) {
          qualifiedContinentalTier = "TERTIARY";
        }
      } else {
        // First season at club: infer continental qualification from club tier & reputation
        if (currentClub.tier === 1 && (teamPower >= 84 || (currentClub.reputation || 0) >= 84)) {
          qualifiedContinentalTier = "TOP";
        } else if (currentClub.tier <= 2 && teamPower >= 79 && !wonLeague) {
          qualifiedContinentalTier = "SECONDARY";
        } else if (currentClub.tier >= 2 && teamPower >= 74 && !wonLeague) {
          qualifiedContinentalTier = "TERTIARY";
        }
      }
    }

    if (
      topContinentalStarted &&
      qualifiedContinentalTier === "TOP" &&
      teamPower >= 84 &&
      teamPower + uclLuck + uclKnockoutForm - uclPastWinnerPenalty >=
        uclThreshold
    ) {
      let uclWinChance = 0.13;
      if (dnaMap["Lionel Messi"] >= 10 || dnaMap["Cristiano Ronaldo"] >= 10) {
        uclWinChance = 0.18;
      }
      if (isScenarioCareer) {
        uclWinChance = Math.max(0.04, Math.min(0.28, uclWinChance + clubEraProfile.uclDynastyBonus * 0.50));
      }
      if (daysInjured < 100 && Math.random() < uclWinChance) {
        trophies.push(topContinentalTrophyName);
        ucls++;
        wonUcl = true;
      }
    } else if (
      contSpec.secondaryStarted &&
      secondaryContinentalTrophyName &&
      qualifiedContinentalTier === "SECONDARY" &&
      !isPerennialUclGiant &&
      !wonLeague &&
      currentDivisionLevel === 1 &&
      !isCurrentReserveBTeam &&
      currentClub.tier <= 2 &&
      Math.random() < 0.075 + leadershipBonus * 0.18
    ) {
      trophies.push(secondaryContinentalTrophyName);
    }

    // International Tournaments (Authentic Historical Years & Formats 1950-Today)
    const playerConfed = getNationConfederation(player.nation);
    const activeIntTournaments = getInternationalTournamentsForYear(currentYear);
    const hasWorldCupThisYear = activeIntTournaments.some((t) => t.shortName === "World Cup");
    const activeContinentalTourney = activeIntTournaments.find(
      (t) => t.confederation === playerConfed && t.shortName !== "Nations League"
    );

    if (hasWorldCupThisYear) {
      const isTopNation = [
        "Brazil",
        "Argentina",
        "France",
        "Germany",
        "Spain",
        "Italy",
        "England",
        "Portugal",
      ].includes(player.nation);
      const isMidNation = [
        "Uruguay",
        "Colombia",
        "Netherlands",
        "Belgium",
        "Croatia",
        "Denmark",
        "Switzerland",
        "Mexico",
        "Senegal",
        "Hungary",
        "Sweden",
        "Czech Republic",
        "Czechia",
      ].includes(player.nation);

      let baseNatPwr = 48;
      if (isTopNation) baseNatPwr = 88;
      else if (isMidNation) baseNatPwr = 78;

      const goldenGenerationLuck =
        Math.random() < 0.05 ? Math.random() * 10 : 0;
      const nationPower = baseNatPwr + Math.random() * 7 + goldenGenerationLuck;

      const alreadyWonWcPenalty = worldCups > 0 ? 12 + worldCups * 8 : 0;

      const wcLuck = Math.random() * 12 - 4;
      const wcForm = clutchBonus * 10 + bigMatchBonus * 10;
      const wcPlayerImpact =
        currentAbility > 85 ? (currentAbility - 85) * 0.5 : 0;

      const wcThreshold = 100 + alreadyWonWcPenalty;
      if (
        nationPower >= 75 &&
        nationPower + wcLuck + wcForm + wcPlayerImpact >= wcThreshold
      ) {
        if (daysInjured < 90 && matchesPlayable > 10) {
          let wcWinChance = isTopNation ? 0.35 : isMidNation ? 0.2 : 0.001;
          if (dnaMap["Pelé"] >= 10) {
            wcWinChance = Math.min(0.85, wcWinChance * 2.5);
          }
          if (Math.random() < wcWinChance / (worldCups + 1)) {
            trophies.push("World Cup");
            wonWc = true;
            worldCups++;
          }
        }
      }
    }

    if (activeContinentalTourney) {
      const isTopNation = [
        "Brazil",
        "Argentina",
        "France",
        "Germany",
        "Spain",
        "Italy",
        "England",
        "Portugal",
        "Uruguay",
        "Colombia",
        "Japan",
      ].includes(player.nation);
      const isMidNation = [
        "Netherlands",
        "Belgium",
        "Croatia",
        "Denmark",
        "Switzerland",
        "Mexico",
        "Senegal",
        "USA",
        "Nigeria",
        "Morocco",
        "Chile",
        "Peru",
        "Egypt",
        "Cameroon",
        "Ivory Coast",
        "South Korea",
      ].includes(player.nation);

      let baseNatPwr = 68;
      if (isTopNation) baseNatPwr = 86;
      else if (isMidNation) baseNatPwr = 77;

      const goldenGenerationLuck = Math.random() < 0.05 ? Math.random() * 6 : 0;
      const nationPower = baseNatPwr + Math.random() * 8 + goldenGenerationLuck;

      const calcContinental =
        nationPower +
        (Math.random() * 8 - 2) +
        clutchBonus * 10 +
        (currentAbility > 85 ? currentAbility - 85 : 0) * 0.4;
      const pastContinentalPenalty =
        continentalCups > 0 ? continentalCups * 4 : 0;
      if (
        calcContinental - pastContinentalPenalty > 92 &&
        daysInjured < 90 &&
        matchesPlayable > 10
      ) {
        let continentalName = "Euros";
        if (playerConfed === "CONMEBOL") continentalName = "Copa América";
        else if (playerConfed === "CAF") continentalName = "AFCON";
        else if (playerConfed === "CONCACAF") continentalName = "Gold Cup";
        else if (playerConfed === "AFC") continentalName = "Asian Cup";

        const contWinChance = isTopNation ? 0.45 : isMidNation ? 0.3 : 0.02;
        if (Math.random() < contWinChance) {
          trophies.push(continentalName);
          continentalCups++;
        }
      }
    }

    // UEFA Nations League (2019+) & Confederations Cup (1992-2017) & Finalissima
    if (
      playerConfed === "UEFA" &&
      activeIntTournaments.some((t) => t.shortName === "UNL") &&
      currentAbility >= 84 &&
      Math.random() < 0.08
    ) {
      trophies.push("UEFA Nations League");
    }
    if (
      activeIntTournaments.some((t) => t.shortName === "Confed Cup") &&
      (worldCups > 0 || continentalCups > 0) &&
      Math.random() < 0.18
    ) {
      trophies.push("FIFA Confederations Cup");
    }

    // Add era-accurate domestic cups, league cups, and domestic super cups based on league & year
    const tier = getLeagueTier(currentClub.league);
    let baseCupChance = 0.025;
    if (tier === 1)
      baseCupChance = 0.085 + (teamPower >= 90 ? 0.08 : teamPower >= 84 ? 0.03 : 0);
    else if (tier === 2)
      baseCupChance = 0.018 + (teamPower >= 86 ? 0.012 : 0);
    else
      baseCupChance = 0.004;

    const cupForm = clutchBonus * 0.04 + bigMatchBonus * 0.04;
    const domesticCupName = getCupNameForLeague(currentClub.league, currentYear);
    let wonDomesticCup = false;

    if (Math.random() < baseCupChance + cupForm + managerTrophyBonus * 0.04) {
      trophies.push(domesticCupName);
      wonDomesticCup = true;
      // Cup Winners' Cup (UEFA 1960-99, CAF 1975-03, AFC 1990-02, CONCACAF 1991-98) for domestic cup holders not winning top continental trophy
      if (
        contSpec.cupWinnersStarted &&
        contSpec.cupWinnersName &&
        !wonUcl &&
        teamPower >= 83 &&
        Math.random() < 0.12
      ) {
        trophies.push(contSpec.cupWinnersName);
      }
    }

    // Secondary Domestic League Cup (e.g. Milk Cup / Coca-Cola Cup / Carling Cup / Carabao Cup, Coupe de la Ligue, Taça da Liga, J.League Cup, Copa de la Liga)
    const leagueCupName = getLeagueCupNameForLeague(currentClub.league, currentYear);
    if (
      leagueCupName &&
      daysInjured < 110 &&
      Math.random() < (tier === 1 ? 0.10 + (teamPower >= 89 ? 0.08 : 0) : 0.02) + cupForm * 0.6
    ) {
      if (!trophies.includes(leagueCupName)) {
        trophies.push(leagueCupName);
      }
    }

    // Domestic Super Cup (e.g. FA Charity Shield / Community Shield, Supercopa de España, Supercoppa Italiana, DFL-Supercup, Trophée des Champions, Supercopa do Brasil, Saudi Super Cup)
    const domesticSuperCupName = getSuperCupNameForLeague(currentClub.league, currentYear);
    const prevSeasonAtSameClub =
      seasons.length > 0 && seasons[seasons.length - 1].club === currentClub.name
        ? seasons[seasons.length - 1]
        : null;
    const qualifiedForDomesticSuperCup =
      wonLeague ||
      wonDomesticCup ||
      Boolean(
        prevSeasonAtSameClub &&
          prevSeasonAtSameClub.trophies?.some(
            (t) =>
              t.includes("Title") ||
              t === domesticCupName
          )
      );
    if (
      domesticSuperCupName &&
      qualifiedForDomesticSuperCup &&
      daysInjured < 100 &&
      Math.random() < 0.48 + clutchBonus * 0.1
    ) {
      if (!trophies.includes(domesticSuperCupName)) {
        trophies.push(domesticSuperCupName);
      }
    }

    // Intercontinental Cup (1960-2004) / FIFA Club World Cup (2000, 2005+) and Continental Super Cup (UEFA Super Cup / Recopa Sudamericana / CAF Super Cup / Campeones Cup)
    if (wonUcl && currentYear >= 1960 && Math.random() < 0.78) {
      const globalClubCupName =
        currentYear === 2000 || currentYear >= 2005
          ? "FIFA Club World Cup"
          : "Intercontinental Cup";
      trophies.push(globalClubCupName);
      if (contSpec.superCupStarted && contSpec.superCupName && Math.random() < 0.68) {
        trophies.push(contSpec.superCupName);
      }
    } else if (
      contSpec.superCupStarted &&
      contSpec.superCupName &&
      secondaryContinentalTrophyName &&
      trophies.includes(secondaryContinentalTrophyName) &&
      Math.random() < 0.35
    ) {
      trophies.push(contSpec.superCupName);
    }

    // Tertiary Continental Competition (e.g. UEFA Conference League 2021+, Supercopa Libertadores 1988-1997, Copa Mercosur 1998-2001)
    // Strictly restricted to clubs that qualified for the tertiary tier (mid-table / Tier 2-3 clubs), never UCL giants or current league champions
    if (
      contSpec.tertiaryStarted &&
      contSpec.tertiaryName &&
      qualifiedContinentalTier === "TERTIARY" &&
      !isPerennialUclGiant &&
      !wonLeague &&
      !wonUcl &&
      currentClub.tier >= 2 &&
      currentClub.tier <= 3 &&
      (currentClub.reputation || 78) <= 84 &&
      teamPower <= 84 &&
      (!secondaryContinentalTrophyName || !trophies.includes(secondaryContinentalTrophyName)) &&
      Math.random() < 0.08
    ) {
      trophies.push(contSpec.tertiaryName);
      seasonLeagueFinish = Math.max(5, seasonLeagueFinish);
    }

    // Provide defensive bonuses to impact stats and ratings
    let defenderBonus = 0;
    if (
      player.position &&
      ["CB", "LB", "RB", "LWB", "RWB", "CDM"].includes(player.position)
    ) {
      defenderBonus = (currentAbility / 100) * 1.2;
      if (hasWallOfSteel) defenderBonus += 0.25;
    } else if (player.position === "GK") {
      defenderBonus = (currentAbility / 100) * 1.5;
      if (hasWallOfSteel) defenderBonus += 0.35;
    }

    let cleanSheets = 0;
    if (
      ["GK", "CB", "LB", "RB", "LWB", "RWB", "CDM", "DM"].includes(
        player.position || "",
      )
    ) {
      let eraCsFactor = 1.0;
      if (currentYear < 1980)
        eraCsFactor = 1.15; // defensive eras have more clean sheets
      else if (currentYear >= 2010) eraCsFactor = 0.88; // modern high-scoring eras have fewer clean sheets

      let baseCsFactor =
        (0.15 +
          (defendScore / 100) * 0.2 +
          ((100 - currentClub.tier * 15) / 100) * 0.15) *
        eraCsFactor;
      if (hasWallOfSteel) {
        baseCsFactor *= 1.25;
      }
      if (
        dnaMap["Paolo Maldini"] >= 10 ||
        dnaMap["Lev Yashin"] >= 10 ||
        dnaMap["Gianluigi Buffon"] >= 10
      ) {
        baseCsFactor *= 1.3;
      }

      // Apply dynamic positioning/defending low attribute penalties to clean sheets in fast simulation
      if (
        ["CB", "LB", "RB", "LWB", "RWB", "CDM", "DM"].includes(
          player.position || "",
        )
      ) {
        let defenseLowCsMult = 1.0;
        if (atts.tackling < 65)
          defenseLowCsMult *= Math.pow(atts.tackling / 65, 2.5);
        if (atts.defensiveAwareness < 65)
          defenseLowCsMult *= Math.pow(atts.defensiveAwareness / 65, 2.5);
        baseCsFactor *= defenseLowCsMult;
      } else if (player.position === "GK") {
        let gkLowCsMult = 1.0;
        if (atts.positioning < 65)
          gkLowCsMult *= Math.pow(atts.positioning / 65, 3.0);
        if (atts.defensiveAwareness < 65)
          gkLowCsMult *= Math.pow(atts.defensiveAwareness / 65, 2.0);
        baseCsFactor *= gkLowCsMult;
      }

      cleanSheets = Math.floor(matchesPlayable * baseCsFactor * formFactor);
    }

    // Apply ratings penalty to clean sheets for low rated GKs, defenders, midfielders, and DMs in fast simulation
    if (currentAbility < 78) {
      cleanSheets = Math.floor(
        cleanSheets * Math.pow(currentAbility / 78, 2.5),
      );
    }

    // Dribbling scales non-linearly to make elite dribblers realistic
    let dribblePower = Math.pow(Math.max(1, dribbleScore) / 80, 2.5);
    let dribblesPerMatch = 0.2 + dribblePower * 1.5;
    if (["RW", "LW", "RM", "LM"].includes(player.position || ""))
      dribblesPerMatch *= 2.0;
    else if (["AM", "CAM", "CF"].includes(player.position || ""))
      dribblesPerMatch *= 1.6;
    else if (["ST"].includes(player.position || "")) 
      dribblesPerMatch *= 0.8;
    else if (["CM", "CDM", "DM"].includes(player.position || ""))
      dribblesPerMatch *= 0.6;
    else if (["LB", "RB", "LWB", "RWB"].includes(player.position || ""))
      dribblesPerMatch *= 0.7;
    else if (["CB", "GK"].includes(player.position || ""))
      dribblesPerMatch *= 0.05;
    dribblesPerMatch *= ageModifier > 1 ? 1 : Math.max(0.4, ageModifier);
    dribblesPerMatch *= formFactor;

    // Penalty if dribbling or ball control is extremely low in fast simulate
    let dribblesLowAttrMult = 1.0;
    if ((atts.dribbling || 70) < 65) {
      dribblesLowAttrMult *= Math.pow((atts.dribbling || 70) / 65, 3.0);
    }
    if ((atts.ballControl || 70) < 65) {
      dribblesLowAttrMult *= Math.pow((atts.ballControl || 70) / 65, 2.0);
    }
    dribblesPerMatch *= dribblesLowAttrMult;

    // Apply rating penalty to dribbling in fast simulation
    if (currentAbility < 78) {
      dribblesPerMatch *= Math.min(1.0, Math.pow(currentAbility / 78, 2.5));
    }

    let basePassAcc = 75;
    let maxPassAcc = 94;
    let minPassAcc = 55;

    if (["CB"].includes(player.position || "")) {
      basePassAcc = 84;
      maxPassAcc = 96;
    } else if (["CDM", "DM"].includes(player.position || "")) {
      basePassAcc = 82;
      maxPassAcc = 95;
    } else if (["CM"].includes(player.position || "")) {
      basePassAcc = 80;
      maxPassAcc = 93;
    } else if (["LB", "RB", "LWB", "RWB"].includes(player.position || "")) {
      basePassAcc = 76;
      maxPassAcc = 89;
    } else if (["AM", "CAM"].includes(player.position || "")) {
      basePassAcc = 73;
      maxPassAcc = 87;
    } else if (["RW", "LW", "RM", "LM"].includes(player.position || "")) {
      basePassAcc = 71;
      maxPassAcc = 86;
    } else if (["ST", "CF"].includes(player.position || "")) {
      basePassAcc = 67;
      maxPassAcc = 82;
    } else if (["GK"].includes(player.position || "")) {
      basePassAcc = 63;
      maxPassAcc = 85;
    }

    // Adjust passing floor dynamically for extremely bad passers in fast simulate
    if (atts.passing < 55) {
      minPassAcc = Math.max(30, 55 - (55 - atts.passing) * 0.7);
    }

    const passingQuality =
      atts.passing * 0.7 + (atts.ballControl || atts.passing) * 0.3;
    const visionRiskFactor = Math.max(0, (atts.vision - 50) * 0.04);

    let passAcc = basePassAcc + (passingQuality / 100) * 15 - visionRiskFactor;

    // Slight variance based on the formFactor (representing hot/cold streaks)
    passAcc += (formFactor - 1.0) * 4.0;

    const passNoise = Math.random() * 2.5 - 1.25;
    passAcc = Math.min(maxPassAcc, Math.max(minPassAcc, passAcc + passNoise));

    let keyPassesPerMatch = (createScore / 100) * 1.2;
    if (["AM", "CAM", "RW", "LW"].includes(player.position || ""))
      keyPassesPerMatch *= 1.8;
    else if (["CM", "RM", "LM"].includes(player.position || ""))
      keyPassesPerMatch *= 1.4;
    keyPassesPerMatch *= formFactor;

    // Low create attributes penalty on key passes in fast simulate
    let keyPassesLowAttrMult = 1.0;
    if (atts.passing < 65) {
      keyPassesLowAttrMult *= Math.pow(atts.passing / 65, 2.5);
    }
    if (atts.vision < 65) {
      keyPassesLowAttrMult *= Math.pow(atts.vision / 65, 2.0);
    }
    keyPassesPerMatch *= keyPassesLowAttrMult;

    // Apply rating penalty to key passes in fast simulation
    if (currentAbility < 78) {
      keyPassesPerMatch *= Math.min(1.0, Math.pow(currentAbility / 78, 2.2));
    }

    // Defending stats scale non-linearly for realism
    let defendPower = Math.pow(Math.max(1, defendScore) / 80, 1.8);
    let tacklesPerMatch = 0.2 + defendPower * 1.6;
    if (["CDM", "DM"].includes(player.position || ""))
      tacklesPerMatch *= 1.8;
    else if (["CM"].includes(player.position || ""))
      tacklesPerMatch *= 1.5;
    else if (["LB", "RB", "LWB", "RWB"].includes(player.position || ""))
      tacklesPerMatch *= 1.6;
    else if (["CB"].includes(player.position || ""))
      tacklesPerMatch *= 1.4; // CBs tackle slightly less than fullbacks
    else if (["ST", "CF", "RW", "LW"].includes(player.position || ""))
      tacklesPerMatch *= 0.6; // Attackers tackle less
    tacklesPerMatch *= formFactor;

    let interceptionsPerMatch = 0.2 + defendPower * 1.4;
    if (["CB", "CDM", "DM"].includes(player.position || ""))
      interceptionsPerMatch *= 1.6;
    else if (["CM", "LB", "RB", "LWB", "RWB"].includes(player.position || ""))
      interceptionsPerMatch *= 1.3;
    else if (["ST", "CF", "RW", "LW"].includes(player.position || ""))
      interceptionsPerMatch *= 0.4;
    interceptionsPerMatch *= formFactor;

    // Low defensive attributes penalty on tackling/intercepting in fast simulate
    let defendLowAttrMult = 1.0;
    if (atts.tackling < 65) {
      defendLowAttrMult *= Math.pow(atts.tackling / 65, 3.0);
    }
    if (atts.defensiveAwareness < 65) {
      defendLowAttrMult *= Math.pow(atts.defensiveAwareness / 65, 2.5);
    }
    tacklesPerMatch *= defendLowAttrMult;
    interceptionsPerMatch *= defendLowAttrMult;

    // Apply rating penalty to tackles and interceptions in fast simulation
    if (currentAbility < 78) {
      const defFactor = Math.min(1.0, Math.pow(currentAbility / 78, 2.0));
      tacklesPerMatch *= defFactor;
      interceptionsPerMatch *= defFactor;
    }


    let savesPerMatch = 0;
    if (player.position === "GK") {
      savesPerMatch = (gkScore / 100) * 4.2;
      savesPerMatch *= formFactor;
      if (gkScore < 65) {
        savesPerMatch *= Math.pow(gkScore / 65, 3.0);
      }
      if (currentAbility < 78) {
        savesPerMatch *= Math.min(1.0, Math.pow(currentAbility / 78, 2.0));
      }
    }

    // Authentic Sofascore 6.50 Baseline Season Rating Calculation
    const prelimSofascore = calculateSofascoreSeasonRating({
      position: player.position || "ST",
      ovr: Math.round(currentAbility),
      matches: Math.max(1, Math.floor(matchesPlayable)),
      goals,
      assists,
      cleanSheets,
      saves: Math.round(matchesPlayable * savesPerMatch),
      savePercentage: player.position === "GK" ? 76 : undefined,
      keyPasses: Math.round(matchesPlayable * keyPassesPerMatch),
      dribbles: Math.round(matchesPlayable * dribblesPerMatch),
      completedDribbles: Math.round(matchesPlayable * dribblesPerMatch * 0.62),
      passAccuracy: Math.round(passAcc),
      tackles: Math.round(matchesPlayable * tacklesPerMatch),
      tacklesWon: Math.round(matchesPlayable * tacklesPerMatch * 0.72),
      interceptions: Math.round(matchesPlayable * interceptionsPerMatch),
      clearances: Math.round(matchesPlayable * (["CB"].includes(player.position || "") ? 4.2 : 1.2)),
      wonMajorTrophy: wonLeague || wonUcl || wonWc,
      isGodModeSeason,
      archetypeBonus: ratingBonusFromArchetype,
    });
    let averageRating = prelimSofascore.averageRating;

    const isMidfielder = ["CM", "CAM", "RM", "LM", "AM", "CDM", "DM"].includes(
      player.position || "",
    );
    const isDefenderOrGK = ["GK", "CB", "LB", "RB", "LWB", "RWB"].includes(
      player.position || "",
    );
    const isWingerOrST = ["ST", "CF", "STRIKER", "RW", "LW"].includes(
      player.position || "",
    );

    const estimatedTackles = Math.round(matchesPlayable * tacklesPerMatch * formFactor);
    const estimatedInterceptions = Math.round(matchesPlayable * interceptionsPerMatch * formFactor);

    const topRivals = getTopRivalsForYear(currentYear, player.name, 4);

    const chancesPerMatch = (atts.vision / 100) * 2.2 + (atts.passing / 100) * 1.0 + (["CAM", "AM", "CM"].includes(player.position || "") ? 0.6 : player.archetype === "Playmaker" ? 0.8 : 0.2);
    const chancesCreated = Math.round(matchesPlayable * chancesPerMatch * formFactor);
    const keyPasses = Math.round(chancesCreated * 0.80);
    const creativityRating = Math.round(
      70 + (currentAbility - 70) * 0.6 + Math.random() * 10,
    );

    const heightVal = player.height || 180;
    const heightGkBonus = (heightVal >= 190) ? 2.5 : (heightVal < 183 ? -2.0 : 0);
    const gkAbility = (atts.gkReflexes + atts.gkHandling + atts.gkPositioning + atts.gkDiving) / 4 || currentAbility;
    let baseSavePct = 70 + (gkAbility - 75) * 0.48 + (formFactor - 1) * 12 + heightGkBonus + (Math.random() * 6 - 3);
    if (currentAbility < 70) baseSavePct *= Math.pow(currentAbility / 70, 1.5);

    const savePercentage =
      player.position === "GK"
        ? Math.min(92, Math.max(55, Math.round(baseSavePct)))
        : 0;

    // Simulate international season before award evaluations so World Cup & Continental stats directly impact Ballon d'Or!
    const intStats = simulateInternationalSeason(
      Math.round(currentAbility),
      currentYear,
      player.nation,
      player.position || "CM",
      player.attributes,
    );
    const wonMajorIntTrophy =
      wonWc ||
      trophies.some((t) =>
        ["Euros", "Copa América", "AFCON", "Gold Cup", "Asian Cup"].includes(t)
      );
    if (wonMajorIntTrophy && intStats.matches < 9) {
      intStats.matches = getRandomInt(9, 13);
      if (["ST", "CF", "LW", "RW", "CAM", "AM"].includes(player.position || "ST")) {
        intStats.goals = Math.max(intStats.goals, getRandomInt(4, 8));
        intStats.assists = Math.max(intStats.assists, getRandomInt(2, 5));
      } else if (["CM", "CDM", "LM", "RM"].includes(player.position || "CM")) {
        intStats.goals = Math.max(intStats.goals, getRandomInt(1, 4));
        intStats.assists = Math.max(intStats.assists, getRandomInt(3, 6));
      }
    }

    const leagueMatchesPlayed = Math.min(
      baseLeagueMatches,
      Math.max(1, Math.round(Math.floor(matchesPlayable) * Math.min(0.84, (baseLeagueMatches / Math.max(1, totalPotentialMatches)) * 1.05)))
    );
    const leagueGoalsScored = Math.min(
      goals,
      Math.max(0, Math.round(goals * Math.min(0.86, (leagueMatchesPlayed / Math.max(1, Math.floor(matchesPlayable))) * 1.07)))
    );

    const playerCandidate: AwardCandidate = {
      name: player.name,
      isPlayer: true,
      nation: player.nation,
      club: currentClub.name,
      trophies: [...trophies],
      position: player.position || "ST",
      age,
      currentAbility,
      ratingValue: currentAbility,
      goals,
      assists,
      cleanSheets,
      matches: Math.floor(matchesPlayable),
      minutesPerGoal: goals > 0 ? (matchesPlayable * 90) / goals : 9999,
      averageRating,
      consistency: player.hiddenAttributes?.consistency ?? 75,
      injuryRisk: player.hiddenAttributes?.injuryRisk ?? 30,
      clutchFactor: player.hiddenAttributes?.clutchFactor ?? 75,
      bigMatchPerformance: player.hiddenAttributes?.bigMatchPerformance ?? 75,
      reputation: currentAbility,
      wonLeague,
      wonUcl,
      wonWc: wonMajorIntTrophy,
      clubLeague: currentClub.league,
      clubTier: currentClub.tier,
      clTOTS: false,
      leagueTOTS: false,
      tackles: estimatedTackles,
      interceptions: estimatedInterceptions,
      chancesCreated,
      keyPasses,
      creativityRating,
      savePercentage,
      nationalGoals: intStats.goals,
      nationalAssists: intStats.assists,
      nationalMatches: intStats.matches,
      leagueGoals: leagueGoalsScored,
    };

    const individualAwards: string[] = [];

    const isAttackingPos = ["ST", "CF", "LW", "RW", "CAM", "AM", "LM", "RM"].includes(pos);

    // 1. Golden Boot (Domestic League Top Scorer - calibrated by league length, scoring profile, & era)
    if (isAttackingPos && leagueGoalsScored >= 15) {
      const topRivals = getTopRivalsForYear(currentYear, player.name, 5);
      const prevGbs = (seasons || []).filter((s) => s.individualAwards.includes("Golden Boot")).length;

      const gbCandidates = generateCalibratedGoldenBootCandidates({
        playerName: player.name,
        playerGoals: leagueGoalsScored,
        playerMatches: leagueMatchesPlayed,
        playerAvgRating: averageRating,
        leagueName: currentClub.league,
        year: currentYear,
        baseLeagueMatches,
        prevGoldenBoots: prevGbs,
        rivals: topRivals,
      });
      const gbRes = evaluateGoldenBoot(gbCandidates);
      if (gbRes.winner.name === player.name) {
        individualAwards.push("Golden Boot");
      }
    }

    // 1B. European Golden Shoe (Inaugurated 1968 by L'Équipe / ESM - official UEFA 2.0x / 1.5x / 1.0x league weights)
    if (
      currentYear >= 1968 &&
      isAttackingPos &&
      individualAwards.includes("Golden Boot") &&
      leagueGoalsScored >= 18
    ) {
      const egRes = evaluateEuropeanGoldenShoe(
        {
          name: player.name,
          goals: leagueGoalsScored,
          leagueName: currentClub.league || "Premier League",
          matches: leagueMatchesPlayed,
        },
        currentYear
      );
      if (egRes.winner.name === player.name) {
        individualAwards.push("European Golden Shoe");
      }
    }

    // 2. Ballon d'Or (Inaugurated 1956 by France Football; enforces 1956-1994 Euro-only, 1995-2006 Europe-based, 2007+ Global)
    let wonBdo = false;
    let ballonDorRanking: any[] = [];
    if (currentYear >= 1956) {
      const { winner: bdoWinner, standings: bdoStandings } = evaluateBallonDor(
        playerCandidate,
        currentYear,
      );
      wonBdo = bdoWinner.name === player.name;
      if (wonBdo) {
        individualAwards.push("Ballon d'Or");
      }

      ballonDorRanking = bdoStandings.map((s) => ({
        name: s.candidate.name,
        points: s.points,
        club: s.candidate.club,
        league: s.candidate.clubLeague,
        position: s.candidate.position,
        goals: s.candidate.goals,
        assists: s.candidate.assists,
        cleanSheets: s.candidate.cleanSheets,
        keyPasses: s.candidate.keyPasses,
        saves: s.candidate.position === "GK" ? Math.round((s.candidate.matches || 40) * 3.2) : undefined,
        savePercentage: s.candidate.savePercentage,
        tackles: s.candidate.tackles,
        interceptions: s.candidate.interceptions,
        matches: s.candidate.matches,
        averageRating: Number((s.candidate.averageRating || 7.2).toFixed(2)),
        trophies: s.candidate.trophies || [],
        isPlayer: s.candidate.isPlayer,
      }));
    }

    // 3. FIFA World Player of the Year (1991–2015) / FIFA The Best (2016+)
    if (currentYear >= 1991) {
      const { winner: bestWinner } = evaluateFifaTheBest(
        playerCandidate,
        currentYear,
      );
      if (bestWinner.name === player.name) {
        individualAwards.push(
          currentYear < 2016 ? "FIFA World Player of the Year" : "FIFA The Best"
        );
      }
    }

    // 3B. UEFA Best Player in Europe / UEFA Club Footballer of the Year (1998+)
    if (currentYear >= 1998) {
      const { winner: uefaWinner, awardTitle: uefaTitle } = evaluateUefaBestPlayer(
        playerCandidate,
        currentYear,
      );
      if (uefaWinner.name === player.name) {
        individualAwards.push(uefaTitle);
      }
    }

    // 4. Golden Boy (2003+, European Club U-21, Strict 1-Time Career Win Rule) & Kopa Trophy (2018+, Global U-21)
    if (age <= 21) {
      const potVal = getPotentialValue(player);
      if (currentYear >= 2003 && !wonGoldenBoyOverall) {
        const { winner: gbStar } = evaluateGoldenBoy(
          playerCandidate,
          currentYear,
          potVal,
          wonGoldenBoyOverall,
        );
        if (gbStar.name === player.name) {
          individualAwards.push("Golden Boy");
          wonGoldenBoyOverall = true;
        }
      }
      if (currentYear >= 2018) {
        const { winner: kopaStar } = evaluateKopaTrophy(
          playerCandidate,
          currentYear,
          potVal,
        );
        if (kopaStar.name === player.name) {
          individualAwards.push("Kopa Trophy");
          wonKopaOverall = true;
        }
      }
    }

    // 4B. Gerd Müller Trophy (2021+, Highest Total Club + National Goals)
    if (currentYear >= 2021 && (goals + (intStats.goals || 0)) >= 32) {
      const { winner: mullerWinner } = evaluateGerdMullerTrophy(
        playerCandidate,
        currentYear,
      );
      if (mullerWinner.name === player.name) {
        individualAwards.push("Gerd Müller Trophy");
      }
    }

    // 4C. Continental Player of the Year (South American, African, Asian, CONCACAF)
    const continentalRes = evaluateContinentalPlayerOfYear(
      playerCandidate,
      currentYear,
      player.nation || "",
    );
    if (continentalRes?.won) {
      individualAwards.push(continentalRes.awardTitle);
    }

    // 5. League Player of the Season
    const { winner: potsWinner } = evaluateLeaguePlayerOfSeason(
      playerCandidate,
      currentYear,
    );
    if (potsWinner.name === player.name) {
      if (currentClub.league === "Premier League")
        individualAwards.push("Premier League Player of the Season");
      else if (currentClub.league === "La Liga")
        individualAwards.push("La Liga Player of the Season");
      else if (currentClub.league === "Serie A")
        individualAwards.push("Serie A MVP");
      else if (currentClub.league === "Bundesliga")
        individualAwards.push("Bundesliga Player of the Season");
      else if (currentClub.league === "Ligue 1")
        individualAwards.push("Ligue 1 Player of the Season");
      else individualAwards.push(currentClub.league + " Player of the Season");
    }

    // 6. Team of the Season (TOTS)
    const passesTOTS = checkTeamOfTheSeasonPass(
      Math.floor(matchesPlayable),
      averageRating,
      goals,
      assists,
      cleanSheets,
      estimatedTackles,
      estimatedInterceptions,
      player.position || "ST",
      player.hiddenAttributes?.consistency ?? 75,
      wonLeague,
    );
    if (passesTOTS) {
      individualAwards.push("Team of the Season");
      playerCandidate.leagueTOTS = true;
    }

    // UCL TOTS
    if (wonUcl && averageRating >= 7.35 && matchesPlayable >= 25) {
      individualAwards.push(
        currentYear < 1992
          ? "European Cup Team of the Season"
          : "UCL Team of the Season",
      );
      playerCandidate.clTOTS = true;
    } else if (
      currentClub.tier === 1 &&
      averageRating >= 7.55 &&
      matchesPlayable >= 25 &&
      Math.random() < 0.4
    ) {
      individualAwards.push(
        currentYear < 1992
          ? "European Cup Team of the Season"
          : "UCL Team of the Season",
      );
      playerCandidate.clTOTS = true;
    }

    // World XI
    if (averageRating > 7.55 && currentAbility > 82 && matchesPlayable >= 25 && currentClub.tier <= 2) {
      const isTopLeague = [
        "Premier League", "First Division", "Football League First Division",
        "La Liga", "Serie A", "Bundesliga",
        "Ligue 1", "Division 1",
        "Primeira Liga", "Primeira Divisão",
      ].includes(currentClub.league);
      if (isTopLeague || wonWc || wonBdo || currentAbility > 90) {
        if (Math.random() < 0.5 + (wonBdo ? 0.5 : 0)) {
          individualAwards.push("World XI");
        }
      }
    }

    // 6B. Realistic FIFA Puskás Award (2009+, Attribute & Trait Weighted with Wonder-Goal Dossier)
    let puskasGoalDetails: PuskasGoalDetails | undefined = undefined;
    const puskasEval = evaluatePuskasAward(
      playerCandidate,
      currentYear,
      atts as any,
      player.traits,
    );
    if (puskasEval.won && puskasEval.goalDetails) {
      individualAwards.push("Puskas Award");
      puskasGoalDetails = puskasEval.goalDetails;
      events.push(
        `🚀 PUSKÁS AWARD GOAL OF THE YEAR: Won the FIFA Puskás Award for a ${puskasGoalDetails.technique} (${puskasGoalDetails.distance}) vs ${puskasGoalDetails.opponent} in the ${puskasGoalDetails.minute}th minute!`,
      );
    }

    // 7. Goalkeeper Awards (Golden Glove & Yashin Trophy 2019+)
    if (player.position === "GK") {
      const { winner: yashinWinner } = evaluateGoalkeeperAwards(
        playerCandidate,
        currentYear,
      );
      if (yashinWinner.name === player.name) {
        individualAwards.push("Golden Glove");
        if (currentYear >= 2019 && (cleanSheets >= 16 || wonUcl || wonWc || averageRating >= 7.25)) {
          individualAwards.push("Yashin Trophy");
        }
      } else if (cleanSheets >= 15 && averageRating >= 7.15) {
        individualAwards.push("Golden Glove");
      }
    }

    // 8. Defender Awards
    if (
      ["CB", "LB", "RB", "LWB", "RWB"].includes(player.position || "") &&
      averageRating >= 7.2
    ) {
      const { winner: cbWinner } = evaluateDefenderAwards(
        playerCandidate,
        currentYear,
      );
      if (cbWinner.name === player.name) {
        individualAwards.push("Defender of the Season");
      }
    }

    // 9. Playmaker Awards (Domestic Playmaker of the Year + IFFHS World's Best Playmaker 2006+)
    const isPureStrikerPos = ["ST", "CF"].includes(player.position || "");
    const minPlaymakerAssists = isPureStrikerPos ? 15 : 10;
    if (
      (isMidfielder ||
        ["CAM", "LW", "RW", "LM", "RM", "CF", "ST"].includes(
          player.position || "",
        )) &&
      assists >= minPlaymakerAssists
    ) {
      const { winner: playmakerWinner } = evaluatePlaymakerAward(
        playerCandidate,
        currentYear,
      );
      if (playmakerWinner.name === player.name) {
        individualAwards.push("Playmaker of the Year");
      }
    }
    const minIffhsPlaymakerAssists = isPureStrikerPos ? 18 : 12;
    if (
      currentYear >= 2006 &&
      (assists + (intStats.assists || 0)) >= minIffhsPlaymakerAssists &&
      (!isPureStrikerPos || ((atts.vision || 60) >= 86 && keyPasses >= 65))
    ) {
      const { winner: iffhsWinner } = evaluateIffhsPlaymaker(
        playerCandidate,
        currentYear,
      );
      if (iffhsWinner.name === player.name) {
        individualAwards.push("IFFHS World's Best Playmaker");
      }
    }

    // 9B. IFFHS World's Best Top Goal Scorer (1991+, Highest Total Club + National Goals)
    if (currentYear >= 1991 && (goals + (intStats.goals || 0)) >= 32 * eraGoalsMult) {
      const { winner: iffhsGoalWinner } = evaluateIffhsBestGoalscorer(
        playerCandidate,
        currentYear,
      );
      if (iffhsGoalWinner.name === player.name) {
        individualAwards.push("IFFHS World's Best Top Goal Scorer");
      }
    }

    // 10. World Cup Awards
    if (wonWc && currentYear % 4 === 2) {
      const { winner: wcBallWinner } = evaluateWorldCupGoldenBall(
        playerCandidate,
        currentYear,
      );
      if (wcBallWinner.name === player.name) {
        individualAwards.push("World Cup Golden Ball");
      }
      
      const wcGoals = Math.max(0, intStats.goals || Math.floor(goals * 0.12 + Math.random() * 3));
      const wcAssists = Math.max(0, intStats.assists || Math.floor(assists * 0.12 + Math.random() * 2));
      
      if (wcGoals >= 3) {
        const wcBootCandidates = [
          {
            name: player.name,
            goals: wcGoals,
            assists: wcAssists,
            minutes: 600,
          },
          { name: "Rival Star A", goals: 5, assists: 2, minutes: 540 },
          { name: "Rival Star B", goals: 4, assists: 3, minutes: 510 },
          { name: "Rival Star C", goals: 6, assists: 1, minutes: 630 }
        ];
        const wcBootRes = evaluateWorldCupGoldenBoot(wcBootCandidates);
        if (wcBootRes.winner.name === player.name) {
          individualAwards.push("World Cup Golden Boot");
        }
      }
    }

    let motms = 0;
    if (matchesPlayable > 5) {
      let motmChance = 0;
      if (averageRating > 6.8) {
         motmChance = ((averageRating - 6.8) / 3.2) * 0.95;
      }
      motms = Math.floor(
        matchesPlayable *
          Math.max(0, motmChance * (1 + (Math.random() * 0.2 - 0.1))),
      );
    }

    // World XI award
    if (
      averageRating > 7.7 &&
      currentAbility > 84 &&
      currentClub.tier <= 2 &&
      matchesPlayable >= 35
    ) {
      const isTopLeague = ["Premier League", "La Liga", "Serie A", "Bundesliga", "Ligue 1", "Primeira Liga"].includes(currentClub.league);
      if (isTopLeague || wonWc || wonBdo || currentAbility > 90) {
        if (Math.random() < 0.7 + (wonBdo ? 0.3 : 0)) {
          if (!individualAwards.includes("World XI")) {
            individualAwards.push("World XI");
          }
        }
      }
    }

    // Generate narrative story
    const synergyScore =
      50 +
      (currentManager.style === "playmaking" && assists > 10 ? +30 : 0) +
      (currentManager.style === "attacking" && attackScore > 85 ? +30 : 0) +
      ((currentManager.style === "pragmatic" ||
        currentManager.style === "defensive") &&
      player.archetype === "Flair"
        ? -40
        : 0);

    const hasMajorInjury = events.includes("Major Injury (-Matches)");

    // Invincible Season logic
    if (
      wonLeague &&
      Math.random() <
        (currentClub.reputation / 2000) * (squadQualityMod * 0.5) &&
      averageRating > 7.5 &&
      events.includes("Team won League")
    ) {
      events.push("Invincibles");
      trophies.push("Invincibles");
    }

    let bdoRank = -1;
    if (wonBdo) bdoRank = 1;
    else if (ballonDorRanking.length > 0) {
      const idx = ballonDorRanking.findIndex((r) => r.name === player.name);
      if (idx !== -1) bdoRank = idx + 1;
    }

    const story = generateStory({
      isDebut: i === 1 || transferred,
      transferred,
      club: currentClub.name,
      manager: currentManager.name,
      managerChanged,
      positionChangedTo: positionChanged ? player.position : undefined,
      nation: player.nation,
      wonUcl,
      wonWc,
      wonLeague,
      individualAwards,
      bdoRank,
      clutchBonus,
      leadershipBonus,
      injury: hasMajorInjury,
      goals,
      assists,
      averageRating,
      age,
      managerSynergyScore: Math.min(100, Math.max(0, synergyScore)),
      shirtNumber: currentShirtNumber,
      inheritedShirt,
    });

    

    if (player.objective === "Rewrite History") {
      const theme = player.whatIfTheme || "transfer";
      if (Math.random() > 0.6) {
        let ALTERS = [];
        if (theme === "rivalry") {
          ALTERS = [
            `Your dominance shattered ${topRivals[0] || "a rival player"} confidence, leading to their early decline`,
            `A fierce Clásico-style rivalry developed between you and ${topRivals[1] || "another young star"}`,
            `${currentClub.name}'s hated rivals went bankrupt frantically trying to match your squad's power`,
            `Jose Mourinho took charge of a direct rival specifically to stop you, leading to bloodbath derbies`,
          ];
        } else if (theme === "injury") {
          ALTERS = [
            `Without your historical injuries, the entire medical department was overhauled league-wide`,
            `Another top star (${topRivals[0] || "your rival"}) suffered the catastrophic injury that was meant for you`,
            `Your unbroken peak sparked a golden era of footballing quality not seen in the original timeline`,
            `The "What Could Have Been" documentary was cancelled because you fulfilled every single ounce of your potential`,
          ];
        } else if (theme === "transfer" || theme === "manager") {
          ALTERS = [
            `Your move caused Real Madrid to panic-buy ${topRivals[1] || "a rival star"} instead, altering La Liga completely`,
            `${currentClub.name} missed out on another major signing because of your wages, changing their trajectory`,
            `A butterfly effect caused Guardiola to leave his club earlier than expected because of your team`,
            `A massive domino effect in the transfer market led to ${topRivals[2] || "a young phenom"} joining Bayern Munich early`,
            `Your transfer completely broke the financial market years before Neymar to PSG`,
          ];
        } else {
          ALTERS = [
            `${topRivals[0] || "A rival player"} suffered a major drop in form due to global butterfly effects`,
            `${["Argentina", "Brazil", "France", "Germany", "Spain"][Math.floor(Math.random() * 5)]} won the World Cup following tactical shifts inspired by your success`,
            `Your immense influence completely re-aligned the European power structure`,
            `Because you were so dominant, an opposing manager was sacked after a humiliating defeat to you`,
          ];
        }
        events.push(sample(ALTERS));
      }
    }

    // --- INTEGRATION: CUSTOM DRAFT-ABILITY STORY INFUSIONS ---
    if (Math.random() < 0.45) {
      // 45% chance of draft inheritance story line
      const draftStories: string[] = [];

      if (hasGalacticoStandard && Math.random() < 0.5) {
        draftStories.push(
          `Off the pitch, your aura as a drafted "Galáctico" commands immense commercial respect, with global brands labeling you the marquee face of the new era.`,
        );
      }
      if (hasCultHeroPhenomenon && Math.random() < 0.5) {
        draftStories.push(
          `The loyal supporters have made you an absolute cult icon. In the stands, fans are wearing custom headbands singing matching chants honoring your mercurial flair.`,
        );
      }
      if (hasSpatialMaestro && Math.random() < 0.5) {
        draftStories.push(
          `Tacticians of the sport are praising your Spatial Maestro traits, claiming you see passing angles 3 seconds before other players on the field.`,
        );
      }
      if (
        hasWallOfSteel &&
        Math.random() < 0.5 &&
        ["CB", "LB", "RB", "CDM"].includes(player.position || "")
      ) {
        draftStories.push(
          `Strikers in the league are reporting growing dread when squaring up against your "Wall of Steel" positioning, describing it as trying to dribble through solid concrete.`,
        );
      }
      if (hasPhysicalTitan && Math.random() < 0.5) {
        draftStories.push(
          `Your physical endurance is keeping you in flawless athletic condition, shielding your legs from the heavy fatigue playing down your rivals.`,
        );
      }

      // DNA stories
      if (
        dnaMap["Lionel Messi"] >= 10 &&
        Math.random() < 0.5 &&
        !["GK", "CB"].includes(player.position || "")
      ) {
        draftStories.push(
          `Flashes of your Lionel Messi DNA are on display; with a low center of gravity, you slalom past three defenders in the box, finishing with absolute surgical ease.`,
        );
      }
      if (
        dnaMap["Cristiano Ronaldo"] >= 10 &&
        Math.random() < 0.5 &&
        !["GK", "CB"].includes(player.position || "")
      ) {
        draftStories.push(
          `Emulating prime Cristiano Ronaldo, you execute a towering header climbing 2.5 meters high, completely freezing the goalkeeper to find the far corner.`,
        );
      }
      if (dnaMap["Pelé"] >= 10 && Math.random() < 0.5) {
        draftStories.push(
          `Commentators trace your world-conquering dominance back to your Pelé classic DNA, marveling at how you make international match winning look like clean playground football.`,
        );
      }
      if (
        dnaMap["Diego Maradona"] >= 10 &&
        Math.random() < 0.5 &&
        !["GK", "CB"].includes(player.position || "")
      ) {
        draftStories.push(
          `A moment of pure Maradona genius! You catch the opposition on the break, tearing through midfield on a breathtaking 50-yard solo run before slipping it under the keeper.`,
        );
      }
      if (
        dnaMap["Ronaldinho"] >= 10 &&
        Math.random() < 0.5 &&
        !["GK", "CB"].includes(player.position || "")
      ) {
        draftStories.push(
          `Joga Bonito is alive! Channeling Ronaldinho, you pull off a mesmerizing elastico followed by a blind no-look pass that sets the entire stadium into immediate euphoria.`,
        );
      }
      if (
        dnaMap["Zinedine Zidane"] >= 10 &&
        Math.random() < 0.5 &&
        !["GK", "CB"].includes(player.position || "")
      ) {
        draftStories.push(
          `With the elegant French touch of Zinedine Zidane, you execute a majestic mid-air volley that crashes straight into the upper postage stamp.`,
        );
      }
      if (
        dnaMap["Thierry Henry"] >= 10 &&
        Math.random() < 0.5 &&
        !["GK", "CB"].includes(player.position || "")
      ) {
        draftStories.push(
          `Invoking Thierry Henry, you open your body on the left side of the box and score a trademark inside-of-the-foot curled driver past the keeper's fingertips.`,
        );
      }
      if (
        dnaMap["Sergio Ramos"] >= 10 &&
        Math.random() < 0.5 &&
        ["CB", "LB", "RB"].includes(player.position || "")
      ) {
        draftStories.push(
          `Emulating Sergio Ramos' dramatic clutch gene, you rise above the rest in the dying seconds of a vital rivalry match to head home the game-winner.`,
        );
      }
      if (
        dnaMap["Paolo Maldini"] >= 10 &&
        Math.random() < 0.5 &&
        ["CB", "LB", "RB", "CDM"].includes(player.position || "")
      ) {
        draftStories.push(
          `Defending like a young Paolo Maldini, you make a sliding challenge of such immaculate cleanliness that even the rival manager nods in silent appreciation.`,
        );
      }

      if (draftStories.length > 0) {
        story.push(sample(draftStories));
      }
    }

    // Disciplinary & Valuation
    const yellowCards = Math.floor(
      matchesPlayable *
        (0.05 +
          (100 - (player.hiddenAttributes.professionalism || 80)) / 200 +
          Math.random() * 0.15),
    );
    const redCards = Math.floor(
      matchesPlayable * (0.002 + Math.random() * 0.008),
    );

    // Unified Era-Calibrated Season Market Value (1950–2026+)
    const marketValue = calculateEraCalibratedMarketValue({
      ovr: Math.round(currentAbility),
      age,
      year: currentYear,
      position: player.position || "ST",
      potential: getPotentialValue(player),
      contractYears: Math.max(1, contractYearsRemaining),
      clubTier: currentClub.tier || 1,
      leagueName: currentClub.league || "La Liga",
      formFactor,
      recentGoals: goals + (intStats.goals || 0),
      recentAssists: assists + (intStats.assists || 0),
      wonBallonDor: wonBdo,
    });


    // DYNAMIC ATTRIBUTE PROGRESSION, GUARANTEED POTENTIAL TARGETING & REALISTIC 30+ DECLINE
    const dynProg = calculateDynamicPotentialProgress(player, {
      averageRating,
      matches: Math.floor(matchesPlayable || 25),
      goals,
      assists,
      age,
      wonAwards: individualAwards,
      leagueStrength: simLeagueStd.leagueStrength,
      divisionLevel: simLeagueStd.divisionLevel,
    });
    player.potentialTier = dynProg.newTier;
    if (player.hiddenAttributes) {
      player.hiddenAttributes.dynamicPotential = dynProg.newDynamicPotential;
    }

    const progRes = applySeasonAttributeProgression(player, {
      age,
      matchesPlayable: Math.floor(matchesPlayable || 25),
      averageRating,
      combinedDevFactor: 1.0,
      injuryPenalty: daysInjured >= 90 ? 1 : 0,
    });

    const clonedAttributes: Record<string, number> = {};
    for (const key in player.attributes) {
      clonedAttributes[key] = Math.round((player.attributes as any)[key]);
    }
    
    // Build true global rankings including the player
    const allTop = getTopRivalsForYear(currentYear, "", 9);
    allTop.push({ name: player.name, rating: Math.round(progRes.updatedOvr) });
    allTop.sort((a, b) => b.rating - a.rating);
    const globalRankings = allTop.slice(0, 10);


    if (matchesPlayable > 0) {
      const startsRatio =
        squadStatusMult >= 0.88 ? 0.90 : squadStatusMult >= 0.70 ? 0.75 : squadStatusMult >= 0.45 ? 0.50 : 0.25;
      const starts = Math.min(Math.floor(matchesPlayable), Math.round(Math.floor(matchesPlayable) * startsRatio));
      const subs = Math.max(0, Math.floor(matchesPlayable) - starts);
      const minutesPlayed = starts * 90 + subs * getRandomInt(18, 32);

      // --- Attribute-Driven Dynamic Match Stats Calculation (No Flat Clones) ---
      const shotTendency = ((atts.shotPower || 65) * 0.35 + (atts.longShots || 65) * 0.30 + (atts.positioning || 65) * 0.35) / 75;
      let positionShotsMultiplier = 0.45;
      if (["ST", "CF"].includes(player.position || "")) positionShotsMultiplier = 2.9 * shotTendency;
      else if (["LW", "RW", "WING"].includes(player.position || "")) positionShotsMultiplier = 2.3 * shotTendency;
      else if (["CAM", "AM"].includes(player.position || "")) positionShotsMultiplier = 1.9 * shotTendency;
      else if (["CM", "LM", "RM"].includes(player.position || "")) positionShotsMultiplier = 1.25 * shotTendency;
      else if (["CDM", "DM"].includes(player.position || "")) positionShotsMultiplier = 0.75 * shotTendency;
      else if (["LB", "RB", "LWB", "RWB", "FB"].includes(player.position || "")) positionShotsMultiplier = 0.55 * shotTendency;
      else if (["CB"].includes(player.position || "")) positionShotsMultiplier = 0.42 * (((atts.heading || 70) + (atts.jumping || 70)) / 150);

      let totalShots = 0;
      let shotsOnTarget = 0;
      let xG = 0;
      let xA = 0;
      const totalKeyPasses = Math.max(assists, Math.round(matchesPlayable * keyPassesPerMatch * (0.85 + Math.random() * 0.30)));

      if (player.position !== "GK") {
        const shotNoise = 0.88 + Math.random() * 0.24;
        totalShots = Math.max(goals, Math.round(matchesPlayable * positionShotsMultiplier * shotNoise + goals * 0.45));
        const composureAccuracy = ((atts.finishing || 65) * 0.6 + (atts.composure || 65) * 0.25 + (atts.curve || 60) * 0.15) / 100;
        const sotRate = Math.min(0.68, Math.max(0.26, 0.22 + composureAccuracy * 0.42 + (Math.random() * 0.08 - 0.04)));
        shotsOnTarget = Math.min(totalShots, Math.max(goals, Math.round(totalShots * sotRate)));

        const finishingValue = (atts.finishing || 65) * 0.7 + (atts.composure || 65) * 0.3;
        let conversionRatio = 1.0 + (finishingValue - 74) * 0.013 + (Math.random() * 0.14 - 0.07);
        conversionRatio = Math.max(0.62, Math.min(1.42, conversionRatio));

        if (goals > 0) {
          xG = goals / conversionRatio;
        } else {
          xG = totalShots * (0.06 + Math.random() * 0.04);
        }

        const passVisValue = ((atts.passing || 65) * 0.45 + (atts.vision || 65) * 0.40 + (atts.crossing || 60) * 0.15);
        let assistConversionRatio = 1.0 + (passVisValue - 74) * 0.011 + (Math.random() * 0.14 - 0.07);
        assistConversionRatio = Math.max(0.68, Math.min(1.35, assistConversionRatio));

        if (assists > 0) {
          xA = assists / assistConversionRatio;
        } else {
          xA = totalKeyPasses * (0.07 + Math.random() * 0.04);
        }

        xG = Number(xG.toFixed(1));
        xA = Number(xA.toFixed(1));
      }

      const dribbleSkillRatio = ((atts.dribbling || 65) * 0.45 + (atts.agility || 65) * 0.30 + (atts.balance || 65) * 0.25) / 100;
      const totalDribbles = Math.round(matchesPlayable * dribblesPerMatch * (0.86 + Math.random() * 0.28));
      const dribbleSuccessRate = Math.min(0.78, Math.max(0.38, 0.36 + dribbleSkillRatio * 0.38 + (Math.random() * 0.08 - 0.04)));
      const completedDribbles = Math.round(totalDribbles * dribbleSuccessRate);

      // Passes per match driven by player's passing, longPassing, vision, and manager style
      const involvementScore = ((atts.passing || 65) * 0.45 + (atts.longPassing || 60) * 0.30 + (atts.vision || 65) * 0.25) / 78;
      const mgrPassMod = currentManager.style === "possession" || currentManager.style === "playmaking" ? 1.18 : currentManager.style === "defensive" ? 0.86 : 1.0;
      const basePosPasses = ["CDM", "DM", "CM"].includes(player.position || "")
        ? 54
        : ["CB", "LB", "RB", "LWB", "RWB"].includes(player.position || "")
          ? 46
          : ["CAM", "AM"].includes(player.position || "")
            ? 38
            : ["LW", "RW", "WING", "LM", "RM"].includes(player.position || "")
              ? 31
              : player.position === "GK"
                ? 24
                : 22;
      const passesPerMatchDynamic = basePosPasses * involvementScore * mgrPassMod * (0.90 + Math.random() * 0.20);
      const totalPasses = Math.round(matchesPlayable * passesPerMatchDynamic);
      const completedPasses = Math.round(totalPasses * (passAcc / 100));

      const tackleSkillRatio = ((atts.tackling || 50) * 0.50 + (atts.slidingTackle || 45) * 0.25 + (atts.aggression || 55) * 0.25) / 100;
      const totalTackles = Math.round(matchesPlayable * tacklesPerMatch * (0.86 + Math.random() * 0.28));
      const tackleSuccessRate = Math.min(0.86, Math.max(0.48, 0.45 + tackleSkillRatio * 0.38 + (Math.random() * 0.08 - 0.04)));
      const tacklesWon = Math.round(totalTackles * tackleSuccessRate);

      const totalInterceptions = Math.round(matchesPlayable * interceptionsPerMatch * (0.86 + Math.random() * 0.28));
      const aerialClearanceFactor = ((atts.heading || 60) * 0.4 + (atts.jumping || 60) * 0.3 + (atts.defensiveAwareness || 50) * 0.3) / 75;
      const baseClearanceRate = ["CB"].includes(player.position || "")
        ? 4.4
        : ["LB", "RB", "LWB", "RWB"].includes(player.position || "")
          ? 2.1
          : ["CDM", "DM"].includes(player.position || "")
            ? 1.5
            : 0.35;
      const totalClearances = Math.round(matchesPlayable * baseClearanceRate * aerialClearanceFactor * (0.85 + Math.random() * 0.30));
      const totalSaves = Math.round(matchesPlayable * savesPerMatch * (0.90 + Math.random() * 0.20));

      nationalMatches += intStats.matches;
      nationalGoals += intStats.goals;
      nationalAssists += intStats.assists;

      const finalSofascore = calculateSofascoreSeasonRating({
        position: player.position || "ST",
        ovr: Math.round(progRes.updatedOvr),
        matches: Math.floor(matchesPlayable),
        minutesPlayed,
        goals,
        assists,
        xG,
        xA,
        shots: totalShots,
        shotsOnTarget,
        keyPasses: totalKeyPasses,
        dribbles: totalDribbles,
        completedDribbles,
        passes: totalPasses,
        completedPasses,
        passAccuracy: Math.round(passAcc),
        tackles: totalTackles,
        tacklesWon,
        interceptions: totalInterceptions,
        clearances: totalClearances,
        cleanSheets,
        saves: totalSaves,
        savePercentage,
        yellowCards,
        redCards,
        wonMajorTrophy: wonLeague || wonUcl || wonWc || wonBdo,
        isGodModeSeason,
        archetypeBonus: ratingBonusFromArchetype,
      });
      averageRating = finalSofascore.averageRating;
      motms = Math.max(motms, finalSofascore.motms);

      const combinedSeasonMatches = Math.floor(matchesPlayable) + (intStats.matches || 0);
      const combinedSeasonGoals = goals + (intStats.goals || 0);
      const combinedSeasonAssists = assists + (intStats.assists || 0);
      const combinedStarts = starts + (intStats.matches || 0);
      const combinedMinutes = minutesPlayed + (intStats.matches || 0) * 85;

      if (i === careerLength) {
        const hasRetirementMsg = events.some((e) => e.toLowerCase().includes("retir"));
        if (!hasRetirementMsg) {
          if (daysInjured >= 120 || player.hiddenAttributes.injuryRisk >= 70) {
            events.push(
              `Announced retirement from professional football at age ${age} due to recurring physical toll and injuries.`
            );
          } else if (age >= 38) {
            events.push(
              `Hung up the boots at age ${age} after an extraordinary ironman career spanning ${seasons.length + 1} seasons.`
            );
          } else {
            events.push(
              `Officially announced retirement from professional football at age ${age} at the conclusion of the ${currentYear} season with ${currentClub.name}.`
            );
          }
        }
      }

      seasons.push({
        attributes: clonedAttributes,
        globalRankings,
        year: currentYear,
        age,
        club: currentClub.name,
        league: currentClub.league,
        shirtNumber: currentShirtNumber,
        ovr: progRes.updatedOvr,
        potential: dynProg.newDynamicPotential,
        ovrChange: progRes.ovrChange,
        devMilestone: progRes.milestoneText,
        position: player.position || "ST",
        archetype: player.archetype || "",
        matches: combinedSeasonMatches,
        starts: combinedStarts,
        subs,
        minutesPlayed: combinedMinutes,
        squadRole: currentRole,
        goals: combinedSeasonGoals,
        assists: combinedSeasonAssists,
        averageRating: finalSofascore.averageRating,
        highestMatchRating: finalSofascore.highestMatchRating,
        perfectTenMatches: finalSofascore.perfectTenMatches,
        ninePlusMatches: finalSofascore.ninePlusMatches,
        eightPlusMatches: finalSofascore.eightPlusMatches,
        sofascoreSubRatings: finalSofascore.subRatings,
        nationalMatches: intStats.matches,
        nationalGoals: intStats.goals,
        nationalAssists: intStats.assists,
        
        // Advanced realistic stats
        shots: totalShots,
        shotsOnTarget,
        xG,
        xA,
        
        dribbles: totalDribbles,
        completedDribbles,
        passes: totalPasses,
        completedPasses,
        passAccuracy: Math.round(passAcc),
        keyPasses: totalKeyPasses,
        tackles: totalTackles,
        tacklesWon,
        interceptions: totalInterceptions,
        clearances: totalClearances,

        cleanSheets,
        saves: totalSaves,
        motms,

        daysInjured,
        yellowCards,
        redCards,
        marketValue: Math.max(0.05, marketValue),
        trophies,
        individualAwards,
        puskasGoalDetails,
        events,
        manager: currentManager.name,
        story,
        isTransfer: transferred,
        transferInfo,
        ballonDorRanking,
        leagueFinish: seasonLeagueFinish,
      });
      totalMatches += combinedSeasonMatches;
      totalGoals += combinedSeasonGoals;
      totalAssists += combinedSeasonAssists;

      seasonsAtCurrentClub++;
      contractYearsRemaining = Math.max(0, contractYearsRemaining - 1);
      const wonMajorClubTrophy =
        wonLeague || wonUcl || trophies.includes("Copa Libertadores");
      if (wonMajorClubTrophy) {
        seasonsWithoutMajorTrophy = 0;
      } else {
        seasonsWithoutMajorTrophy++;
      }

      // Evolve world clubs & leagues at the end of every simulated season
      evolveWorldLeaguesForSeason(currentYear, getEraAdjustedClubs(currentYear));
    }
  }

  // --- REALISM / BENCHMARK ADJUSTMENT ---
  // Compare to historical benchmarks for their position and era. Scale if fundamentally unrealistic.
  const isDefender =
    player.position &&
    ["CB", "LB", "RB", "LWB", "RWB"].includes(player.position);
  const isMidfielder =
    player.position && ["CDM", "CM", "RM", "LM"].includes(player.position);
  const isAttackingMid =
    player.position && ["CAM", "AM"].includes(player.position);
  const isWinger = player.position && ["LW", "RW"].includes(player.position);
  const isStriker = player.position && ["ST", "CF"].includes(player.position);
  const isGK = player.position === "GK";

  // Benchmark limits (per 100 games)
  let maxGoalsPer100 = 75; // Default max
  let maxAssistsPer100 = 40;

  const isGoatTier =
    (player.ovr && player.ovr >= 93) ||
    dnaMap["Lionel Messi"] >= 10 ||
    dnaMap["Cristiano Ronaldo"] >= 10 ||
    dnaMap["Pelé"] >= 10;

  if (isGK) {
    maxGoalsPer100 = 0.5;
    maxAssistsPer100 = 0.5;
  } else if (isDefender) {
    maxGoalsPer100 = 10; // Hierro/Koeman tier
    maxAssistsPer100 = 18; // Trent/Robertson tier
    if (player.position === "CB") maxAssistsPer100 = 5;
  } else if (isMidfielder) {
    maxGoalsPer100 = 22; // Lampard/Gerrard tier
    maxAssistsPer100 = 30; // Xavi/Iniesta/Fabregas
  } else if (isAttackingMid) {
    maxGoalsPer100 = 36;
    maxAssistsPer100 = 42;
  } else if (isWinger) {
    maxGoalsPer100 = isGoatTier ? 58 : 48; // Realistic wingers (Salah, Neymar, Robben) peak ~20-22 goals/season
    maxAssistsPer100 = isGoatTier ? 42 : 36;
  } else if (isStriker) {
    maxGoalsPer100 = isGoatTier ? 85 : 72; // Elite strikers peak ~28-33 goals/season
    maxAssistsPer100 = 20;
  }

  const actualGoalsPer100 =
    totalMatches > 0 ? (totalGoals / totalMatches) * 100 : 0;
  const actualAssistsPer100 =
    totalMatches > 0 ? (totalAssists / totalMatches) * 100 : 0;

  // High chemistry score allows slightly pushing limits (1.0 to 1.3 multiplier)
  const goatAllowance = player.chemistryScore
    ? Math.max(1.0, player.chemistryScore / 200)
    : 1.0;

  let goalScale = 1.0;
  let assistScale = 1.0;

  if (actualGoalsPer100 > maxGoalsPer100 * goatAllowance) {
    goalScale = (maxGoalsPer100 * goatAllowance) / actualGoalsPer100;
  }
  if (actualAssistsPer100 > maxAssistsPer100 * goatAllowance) {
    assistScale = (maxAssistsPer100 * goatAllowance) / actualAssistsPer100;
  }

  // Apply scales to history
  if (goalScale < 1.0 || assistScale < 1.0) {
    totalGoals = player.careerStats?.totalGoals || 0;
    totalAssists = player.careerStats?.totalAssists || 0;
    totalMatches = player.careerStats?.totalMatches || 0;
    for (let s of seasons) {
      if (s.club === "Past Career Summary") continue;

      s.goals = Math.floor(s.goals * goalScale);
      s.assists = Math.floor(s.assists * assistScale);
      const ratingReduction = (1 - goalScale) * 0.25 + (1 - assistScale) * 0.15;
      s.averageRating = parseFloat(
        Math.max(5.5, s.averageRating - ratingReduction).toFixed(2),
      );

      // Preserve individual awards won in standard simulator even if stats are capped

      totalGoals += s.goals;
      totalAssists += s.assists;
      totalMatches += s.matches;
    }
  }

  // Recalculate totals universally covering simulated logic
  ballonDors =
    (player.careerStats?.ballonDors || 0) +
    seasons.filter((s) => s.individualAwards.includes("Ballon d'Or")).length;
  goldenBoots =
    (player.careerStats?.goldenBoots || 0) +
    seasons.filter((s) => s.individualAwards.includes("Golden Boot")).length;
  europeanGoldenShoes =
    (player.careerStats?.europeanGoldenShoes || 0) +
    seasons.filter((s) => s.individualAwards.includes("European Golden Shoe"))
      .length;

  const validSeasons = seasons.filter((s) => s.matches > 0);
  const simRating =
    validSeasons.length > 0
      ? parseFloat(
          (
            validSeasons.reduce((sum, s) => sum + s.averageRating, 0) /
            validSeasons.length
          ).toFixed(2),
        )
      : 0;

  // Blend with past stats if we have them
  const actualSimSeasons = seasons.filter(
    (s) => s.club !== "Past Career Summary",
  );
  const pastMatches = player.careerStats?.totalMatches || 0;
  const simMatches = actualSimSeasons.reduce((sum, s) => sum + s.matches, 0);
  const pastRating = player.careerStats?.averageRating || 7.0;

  let averageRating = simRating;
  if (pastMatches > 0 && pastMatches + simMatches > 0) {
    averageRating = parseFloat(
      (
        (pastRating * pastMatches + simRating * simMatches) /
        (pastMatches + simMatches)
      ).toFixed(2),
    );
  }

  // Update player.attributes at the end of fast-simulation to reflect their entire career, performance peak, and decay (abilities reflect stats)
  const finalAttrs = { ...player.attributes };
  const peakGoals =
    actualSimSeasons.length > 0
      ? Math.max(...actualSimSeasons.map((s) => s.goals))
      : 0;
  const peakAssists =
    actualSimSeasons.length > 0
      ? Math.max(...actualSimSeasons.map((s) => s.assists))
      : 0;

  // Growth based on performance peaks
  if (["ST", "CF", "LW", "RW"].includes(player.position || "")) {
    if (peakGoals > 35) {
      finalAttrs.finishing = Math.min(
        99,
        Math.max(finalAttrs.finishing, 94 + Math.round((peakGoals - 35) * 0.2)),
      );
      finalAttrs.positioning = Math.min(
        99,
        Math.max(
          finalAttrs.positioning,
          93 + Math.round((peakGoals - 35) * 0.2),
        ),
      );
    } else if (peakGoals > 20) {
      finalAttrs.finishing = Math.min(
        99,
        Math.max(finalAttrs.finishing, 84 + Math.round((peakGoals - 20) * 0.5)),
      );
      finalAttrs.positioning = Math.min(
        99,
        Math.max(
          finalAttrs.positioning,
          83 + Math.round((peakGoals - 20) * 0.5),
        ),
      );
    }
  }

  if (["CAM", "CM", "LW", "RW", "LM", "RM"].includes(player.position || "")) {
    if (peakAssists > 15) {
      finalAttrs.passing = Math.min(
        99,
        Math.max(finalAttrs.passing, 92 + Math.round((peakAssists - 15) * 0.4)),
      );
      finalAttrs.vision = Math.min(
        99,
        Math.max(finalAttrs.vision, 93 + Math.round((peakAssists - 15) * 0.4)),
      );
    } else if (peakAssists > 10) {
      finalAttrs.passing = Math.min(
        99,
        Math.max(finalAttrs.passing, 83 + Math.round((peakAssists - 10) * 1.0)),
      );
      finalAttrs.vision = Math.min(
        99,
        Math.max(finalAttrs.vision, 82 + Math.round((peakAssists - 10) * 1.0)),
      );
    }
  }

  if (
    ["CB", "LB", "RB", "LWB", "RWB", "CDM", "DM"].includes(
      player.position || "",
    )
  ) {
    const peakTackles =
      seasons.length > 0 ? Math.max(...seasons.map((s) => s.tackles || 0)) : 0;
    const totalCleanSheets = seasons.reduce(
      (acc, s) => acc + (s.cleanSheets || 0),
      0,
    );
    if (peakTackles > 80 || totalCleanSheets > 100) {
      finalAttrs.tackling = Math.min(99, Math.max(finalAttrs.tackling, 92));
      finalAttrs.defensiveAwareness = Math.min(
        99,
        Math.max(finalAttrs.defensiveAwareness, 91),
      );
    } else if (peakTackles > 45 || totalCleanSheets > 50) {
      finalAttrs.tackling = Math.min(99, Math.max(finalAttrs.tackling, 82));
      finalAttrs.defensiveAwareness = Math.min(
        99,
        Math.max(finalAttrs.defensiveAwareness, 81),
      );
    }
  }

  // Late career decay & tactical evolution (age > 30)
  if (age > 30) {
    const yearsPastPeak = age - 30;
    const longevityScore = player.hiddenAttributes?.longevity ?? 75;
    const isGK = player.position === "GK";
    const isCB = player.position === "CB";
    const isPlaymaker = ["CAM", "CM", "CDM", "AM", "DM"].includes(player.position || "");

    // Position-resilience & longevity mitigation factors
    const decayFactor = longevityScore >= 90 ? 0.97 : longevityScore >= 80 ? 0.95 : 0.92;
    const posResilience = isGK ? 0.3 : (isCB || isPlaymaker) ? 0.6 : 1.0;
    const effectiveDecay = 1.0 - (1.0 - decayFactor) * posResilience;

    // Physical decay (Pace, Acceleration, Agility, Stamina)
    const oldPace = finalAttrs.pace || 70;
    finalAttrs.pace = Math.max(35, Math.round(oldPace * Math.pow(effectiveDecay, 0.9)));
    finalAttrs.acceleration = Math.max(35, Math.round((finalAttrs.acceleration || 70) * Math.pow(effectiveDecay, 0.9)));
    finalAttrs.stamina = Math.max(45, Math.round((finalAttrs.stamina || 70) * Math.pow(0.97, yearsPastPeak * posResilience)));
    finalAttrs.agility = Math.max(40, Math.round((finalAttrs.agility || 70) * Math.pow(effectiveDecay, 0.8)));

    // Physical strength holds remarkably well into late 30s
    if (yearsPastPeak > 5 && !isGK) {
      finalAttrs.strength = Math.max(50, Math.round((finalAttrs.strength || 70) * 0.98));
    }

    // Tactical Adaptation System ("Second Wind"):
    // As pace drops, veteran intelligence converts physical loss into mental & tactical mastery!
    const paceLoss = oldPace - finalAttrs.pace;
    if (paceLoss > 0) {
      const mentalGain = Math.min(3, Math.ceil(paceLoss * 0.4));
      finalAttrs.composure = Math.min(99, (finalAttrs.composure || 70) + mentalGain);
      finalAttrs.vision = Math.min(99, (finalAttrs.vision || 70) + Math.floor(mentalGain * 0.7));
      finalAttrs.positioning = Math.min(99, (finalAttrs.positioning || 70) + Math.floor(mentalGain * 0.8));
      if (isCB || isPlaymaker) {
        finalAttrs.defensiveAwareness = Math.min(99, (finalAttrs.defensiveAwareness || 70) + Math.floor(mentalGain * 0.7));
      }
    }

    // Technical skills stay elite for veterans, only decaying slightly past age 36
    if (age >= 37) {
      finalAttrs.finishing = Math.max(55, Math.round((finalAttrs.finishing || 70) * 0.97));
      finalAttrs.passing = Math.max(65, Math.round((finalAttrs.passing || 70) * 0.98));
    }
  }

  // Records Check
  const lastSeason = seasons[seasons.length - 1];
  const finalYear = lastSeason ? lastSeason.year : 2026;
  const finalClub = lastSeason
    ? lastSeason.club
    : player.startClub || "Retired";

  const { updatedBook, newBrokenEvents } = evaluateAndProgressRecords(
    player,
    seasons,
    finalYear,
    finalClub,
  );

  const recordsBroken = (updatedBook || [])
    .filter((r) => r.brokenByPlayer)
    .map((r) => r.name);


  const totalSaves = seasons.reduce((sum, s) => sum + (s.saves || 0), 0) + (player.careerStats?.totalSaves || 0);

  const goatScore = calculateGoatScore(
    player,
    {
      totalGoals,
      totalAssists,
      totalMatches,
      totalSaves,
      ballonDors,
      goldenBoots,
      europeanGoldenShoes,
      ucls,
      leagues,
      worldCups,
      averageRating,
      recordsBroken,
    },
    seasons,
  );

  return {
    ...player,
    attributes: finalAttrs,
    careerStats: {
      totalMatches,
      totalGoals,
      totalAssists,
      nationalMatches,
      nationalGoals,
      nationalAssists,
      averageRating,
      ballonDors,
      goldenBoots,
      europeanGoldenShoes,
      legendarySeasons:
        actualSimSeasons.filter(
          (s) =>
            s.averageRating >= 9.6 ||
            s.goals >= 60 ||
            s.individualAwards.includes("Ballon d'Or"),
        ).length + (player.careerStats?.legendarySeasons || 0),
      championsLeagues: ucls,
      leagueTitles: leagues,
      worldCups,
      continentalCups,
      highestSeasonRating: seasons.length > 0 ? Math.max(...seasons.map(s => s.averageRating)) : 0,
      totalMotms: seasons.reduce((sum, s) => sum + (s.motms || 0), 0) + (player.careerStats?.totalMotms || 0),
      totalPerfectTens: seasons.reduce((sum, s) => sum + (s.perfectTenMatches || 0), 0) + (player.careerStats?.totalPerfectTens || 0),
      highestMatchRating:
        seasons.length > 0
          ? Math.max(
              ...seasons.map(
                (s) =>
                  s.highestMatchRating ||
                  Number(Math.min(10.0, s.averageRating + 1.25).toFixed(2))
              )
            )
          : 7.5,
      highestConsecutive8: Math.max(0, Math.round(Math.pow(Math.max(0, averageRating - 7.0), 1.5) * 15)),

      highestConsecutive7: Math.max(0, Math.round(Math.pow(Math.max(0, averageRating - 6.4), 1.6) * 18)),
      totalSaves: seasons.reduce((sum, s) => sum + (s.saves || 0), 0) + (player.careerStats?.totalSaves || 0),
      recordsBroken,
    },

    careerSeasons: seasons,
    goatScore: Math.round(
      (goatScore > 0 ? goatScore : 0) +
        (player.selectedGuide === "Multiple GOAT Paths" ? 150 : 0),
    ),
    recordsBroken,
    recordsBook: updatedBook,
    recordsHistory: newBrokenEvents,
  };
};
