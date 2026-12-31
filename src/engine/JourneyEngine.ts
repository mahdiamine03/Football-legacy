import { formatSalaryMonthly } from "../utils/contractFormatter";
import { getCurrency } from "../utils/currency";
import { getGameStorage } from "../utils/storage";
import {
  CustomPlayer,
  SeasonResult,
  Club,
  JourneyState,
  CareerProjections,
  SocialPost,
  SignatureMatch,
  ClubStint,
} from "../types";
import { CLUBS } from "../data/db";
import {
  resolveClubInfo,
  assignShirtNumber,
  getPromotedLeague,
  getRelegatedLeague,
  getLeagueTier,
  isTopDivisionLeague,
  isReserveOrBTeam,
  getReserveParentClubName,
  canClubPromote,
  getLeagueProfile,
  getCupNameForLeague,
  isYouthLeagueName,
  getCountryForLeague,
} from "../utils/clubUtils";
import {
  resetCareerDivisionOverrides,
  getHistoricalLeagueSpec,
  evolveWorldLeaguesForSeason,
  getCareerDivisionOverride,
  setCareerDivisionOverride,
  exportCareerDivisionOverrides,
  getLastEvolvedWorldYear,
  recordCareerPromotionsAndRelegations,
} from "../utils/historicalCompetitions";
import { getContinentalTrophySpecForLeague, getLeagueCupNameForLeague, getSuperCupNameForLeague, canonicalizeClubName } from "./SeasonStageEngine";
import { generateInterestedTeams } from "../utils/generateInterestedTeams";
import { getIdentityMatchModifiers } from "../data/identities";
import { generateStory } from "./StoryGenerator";
import { simulateSeasonLayered, TacticalContext } from "./LayeredMatchSimulation";
import { checkAndGenerateCards } from "./CardGenerator";
import { checkAndGenerateMagazines } from "./MagazineGenerator";
import { updateSocialProfile } from "../utils/socialHistoryGenerator";
import { formatSalaryYearly, formatSalaryWeekly, formatTransferFee } from "../utils/contractFormatter";
import {
  getRandomInt,
  sample,
  diminishingScale,
  MANAGERS,
  getTopRivalsForYear,
  getEraAdjustedClubs,
  getEraAdjustedClub,
  simulateInternationalSeason,
} from "./SimulationEngine";
import {
  evaluateAndProgressRecords,
  evaluateTeamOfTheSeason,
  initializeRecordsBook,
} from "../data/recordsBook";
import { enrichSeasonResult } from "../utils/seasonEnricher";
import { getNationalFA } from "../utils/logos";
import {
  calculateOvr,
  getPotentialValue,
  getPotentialTier,
  calculateDynamicPotentialProgress,
  getLeagueAndClubStandard,
  pickRealisticStartingClub,
  applySeasonAttributeProgression,
  calculateEraCalibratedMarketValue,
  normalizePeakConfig,
  getPeakCurvePresetMeta,
} from "../utils/ovrSystem";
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

import {
  calculateLifestyleEffects,
  calculateFinancialLedger,
  calculateFamilyEnvironmentScore,
  generateChildDevelopment,
} from "../utils/lifestyleEngine";

import { rollFormCycle } from "../utils/formEngine";
import { rollRealInjury, generateMedicalInboxReport } from "../utils/injuryEngine";
import { checkPlaystyleEvolution } from "../utils/playstyleEngine";

export function getPositionKeyAttributes(pos: string): (keyof CustomPlayer['attributes'])[] {
  const p = (pos || "").toUpperCase();
  if (p === "GK") return ["gkDiving", "gkHandling", "gkKicking", "gkPositioning", "gkReflexes", "reactions"];
  if (["CB", "RB", "LB", "LWB", "RWB"].includes(p)) return ["tackling", "defensiveAwareness", "interceptions", "strength", "heading", "pace", "stamina"];
  if (["CDM", "CM", "CAM"].includes(p)) return ["passing", "vision", "ballControl", "dribbling", "composure", "stamina", "interceptions"];
  if (["LW", "RW", "LM", "RM"].includes(p)) return ["pace", "acceleration", "dribbling", "crossing", "agility", "finishing", "stamina"];
  return ["finishing", "positioning", "composure", "heading", "dribbling", "pace", "stamina"];
}

export const generateCareerPredictions = (
  player: CustomPlayer,
  startOvr: number,
): CareerProjections => {
  const potVal = getPotentialValue(player);

  // Predict peak OVR
  const expectedPeakOVR = potVal;

  // Expected goals
  const pos = (player.position || "ST").toUpperCase();
  let baseGoalsPerSeason = 5;
  if (["ST", "CF", "STRIKER", "LS", "RS"].includes(pos)) {
    baseGoalsPerSeason = 32;
  } else if (["LW", "RW", "LF", "RF"].includes(pos)) {
    baseGoalsPerSeason = 25;
  } else if (["CAM", "AM"].includes(pos)) {
    baseGoalsPerSeason = 16;
  } else if (["CM", "RM", "LM"].includes(pos)) {
    baseGoalsPerSeason = 9;
  } else if (["CDM", "DM"].includes(pos)) {
    baseGoalsPerSeason = 4;
  }

  // Standard 16-year career projection
  const careerYears = 16;
  const potentialFactor = Math.max(0.7, potVal / 85);
  // Give a big boost if potential is legendary
  const legendaryBoost = potVal >= 90 ? 1 + (potVal - 89) * 0.22 : 1;
  const expectedGoals = Math.round(
    baseGoalsPerSeason * careerYears * potentialFactor * legendaryBoost,
  );

  // Expected trophies
  let expectedTrophies = 5;
  if (potVal >= 96) expectedTrophies = 32;
  else if (potVal >= 93) expectedTrophies = 24;
  else if (potVal >= 88) expectedTrophies = 14;
  else if (potVal >= 83) expectedTrophies = 8;

  // Expected Ballon d'Ors
  let expectedBallonDors = 0;
  if (
    ["ST", "CF", "STRIKER", "LW", "RW", "CAM"].includes(pos) &&
    potVal >= 92
  ) {
    expectedBallonDors = Math.max(1, Math.round((potVal - 89) * 1.5));
  } else if (potVal >= 89) {
    expectedBallonDors = 1;
  }

  // Expected Legacy Ranking
  let expectedLegacyRanking = 200;
  if (potVal >= 96) expectedLegacyRanking = 2;
  else if (potVal >= 93) expectedLegacyRanking = 5;
  else if (potVal >= 89) expectedLegacyRanking = 25;
  else if (potVal >= 85) expectedLegacyRanking = 65;
  else if (potVal >= 80) expectedLegacyRanking = 120;

  return {
    expectedBallonDors,
    expectedGoals,
    expectedTrophies,
    expectedLegacyRanking,
    expectedPeakOVR,
    initialBallonDors: expectedBallonDors,
    initialGoals: expectedGoals,
    initialTrophies: expectedTrophies,
    initialLegacyRanking: expectedLegacyRanking,
    initialPeakOVR: expectedPeakOVR,
  };
};

export interface SocialFeedContextOptions {
  clubTier?: number;
  league?: string;
  clubReputation?: number;
  ovr?: number;
  fans?: number;
  reputation?: number;
  stage?: "debut" | "transfer" | "loan" | "extension" | "midseason";
  fromClubName?: string;
  transferFee?: number;
  weeklyWage?: number;
  shirtNumber?: number | string;
  mediaQuote?: string;
  isRivalMove?: boolean;
  isHomecoming?: boolean;
  contractYears?: number;
}

const resolveClubMeta = (clubOrName: string | Club, fallbackYear: number) => {
  if (typeof clubOrName !== "string" && clubOrName !== null && typeof clubOrName === "object") {
    return {
      name: String(clubOrName.name || "FC"),
      tier: clubOrName.tier || getLeagueTier(clubOrName.league || "") || 3,
      league: clubOrName.league || "Domestic League",
      reputation: clubOrName.reputation || 65,
    };
  }
  const rawName = typeof clubOrName === "string" ? clubOrName : "FC";
  const found = resolveClubInfo(rawName, CLUBS, fallbackYear);
  return {
    name: String(found?.name || rawName || "FC"),
    tier: found?.tier || getLeagueTier(found?.league || "") || 3,
    league: found?.league || "Domestic League",
    reputation: found?.reputation || 65,
  };
};

const scaleEngagement = (
  baseLikes: number,
  clubTier: number,
  ovr: number,
  fans: number,
  year: number,
) => {
  const tierMult =
    clubTier === 1 ? 1.0 : clubTier === 2 ? 0.34 : clubTier === 3 ? 0.11 : 0.045;
  const levelMult =
    ovr >= 90 ? 2.4 : ovr >= 84 ? 1.45 : ovr >= 76 ? 0.9 : ovr >= 68 ? 0.45 : 0.22;
  const fanFloor = Math.max(45, Math.round(fans * 0.035));
  const eraMult = year < 2005 ? 0.25 : year < 2014 ? 0.55 : 1.0;
  const likes = Math.max(
    fanFloor,
    Math.round(baseLikes * tierMult * levelMult * eraMult),
  );
  const reposts = Math.max(6, Math.round(likes * (0.09 + (clubTier === 1 ? 0.05 : 0.02))));
  return { likes, reposts };
};

export const initSocialFeed = (
  player: CustomPlayer,
  year: number,
  clubOrName: string | Club,
  opts: SocialFeedContextOptions = {},
): SocialPost[] => {
  const clubMeta = resolveClubMeta(clubOrName, year);
  const clubName = clubMeta.name;
  const clubTier = opts.clubTier ?? clubMeta.tier;
  const league = opts.league ?? clubMeta.league;
  const ovr =
    opts.ovr ??
    player.ovr ??
    calculateOvr(player.attributes, player.position || "ST");
  const potVal = getPotentialValue(player);
  const fans = opts.fans ?? (clubTier === 1 ? 90000 : clubTier === 2 ? 32000 : 10000);
  const isModernMedia = year >= 2008;
  const isTopFlightStarOrWonderkid =
    clubTier === 1 && (ovr >= 75 || potVal >= 86 || (opts.reputation ?? 0) >= 50);

  const scoutComment =
    potVal >= 90 && clubTier <= 2
      ? "Rare technical ceiling for his age—top scouts already expect him to break into the senior rotation quickly."
      : ovr >= 72
        ? "Polished fundamentals and physical readiness. Should push for first-team minutes right away."
        : "Composed young prospect with plenty of room to grow—regular senior football in this division will sharpen his game.";

  const cleanClubHandle = `${clubName.replace(/[^a-zA-Z0-9]/g, "") || "Club"}FanVoice`;
  const firstEngage = scaleEngagement(isTopFlightStarOrWonderkid ? 68000 : 18500, clubTier, ovr, fans, year);
  const fanEngage = scaleEngagement(9500, clubTier, ovr, fans, year);

  let leadSender = "Fabrizio Romano";
  let leadHandle = "FabrizioRomano";
  let leadColor = "bg-slate-900";
  let leadContent = "";

  if (!isModernMedia) {
    leadSender = clubTier <= 2 ? "World Soccer Wire" : "Regional Football Gazette";
    leadHandle = clubTier <= 2 ? "WorldSoccerWire" : "RegionalGazette";
    leadColor = "bg-stone-800";
    leadContent = `${clubName} confirm the registration of ${player.position} ${player.name} ahead of the ${year} ${league} season. Club observers highlight his strong pre-season trial displays.`;
  } else if (isTopFlightStarOrWonderkid) {
    leadSender = "Fabrizio Romano";
    leadHandle = "FabrizioRomano";
    leadColor = "bg-slate-900";
    leadContent = `🚨 HERE WE GO! ${clubName} have completed the signing of ${player.name} (${player.position}) on a ${opts.contractYears || 3}-year deal. ${clubTier === 1 ? `Rated inside the ${league} club's long-term first-team plans.` : "Seen as an exciting building block for the project."} 🤝 #Transfers`;
  } else if (clubTier <= 2) {
    leadSender = "Transfer Market Wire";
    leadHandle = "TransferWireLive";
    leadColor = "bg-indigo-900";
    leadContent = `DONE DEAL: ${clubName} secure ${player.position} ${player.name} ahead of the ${year} ${league} campaign. The ${player.age || player.startAge || 18}-year-old impressed during final evaluations and links up with the senior group immediately. ✍️`;
  } else {
    leadSender = `${league} Digest`;
    leadHandle = "LowerLeagueWatch";
    leadColor = "bg-emerald-900";
    leadContent = `OFFICIAL: ${clubName} have signed ${player.position} ${player.name} from trials ahead of the ${year} ${league} season. Valuable senior squad depth for a demanding campaign ahead. 👏`;
  }

  return [
    {
      id: "init_fabrizio",
      sender: leadSender,
      username: leadHandle,
      avatarColor: leadColor,
      verified: clubTier <= 2,
      content: leadContent,
      likes: firstEngage.likes,
      reposts: firstEngage.reposts,
      type: "breaking",
      year,
      comments: [
        {
          id: "c1",
          username: "TerraceTactics",
          avatarColor: "bg-indigo-600",
          text:
            clubTier <= 2
              ? `Smart piece of business by ${clubName}—gives the manager another fresh option.`
              : `Always good to see hungry academy/trial lads earn a proper ${league} shot.`,
          likes: Math.max(12, Math.round(firstEngage.likes * 0.012)),
          verified: false,
        },
        {
          id: "c2",
          username: "ScoutLedger",
          avatarColor: "bg-rose-600",
          text: scoutComment,
          likes: Math.max(8, Math.round(firstEngage.likes * 0.006)),
          verified: clubTier <= 2,
        },
      ],
    },
    {
      id: "init_club_fans",
      sender: `${clubName} Fan Voice`,
      username: cleanClubHandle,
      avatarColor: "bg-indigo-600",
      verified: false,
      content:
        clubTier <= 2
          ? `Welcome to ${clubName}, ${player.name}! Work hard for the badge and earn your place in the ${league} matchday squad. 👏`
          : `Welcome to ${clubName}, ${player.name}! Give everything on the pitch for the shirt and the home terraces will be right behind you.`,
      likes: fanEngage.likes,
      reposts: fanEngage.reposts,
      type: "celebration",
      year,
      comments: [
        {
          id: "c3",
          username: "CurvaSupporter",
          avatarColor: "bg-emerald-600",
          text: "Fresh energy in the dressing room—looking forward to seeing him in pre-season!",
          likes: Math.max(5, Math.round(fanEngage.likes * 0.02)),
          verified: false,
        },
      ],
    },
  ];
};

export const buildTransferSocialPosts = (
  player: CustomPlayer,
  year: number,
  targetClub: Club | string,
  opts: SocialFeedContextOptions = {},
): SocialPost[] => {
  const clubMeta = resolveClubMeta(targetClub, year);
  const clubName = clubMeta.name;
  const clubTier = opts.clubTier ?? clubMeta.tier;
  const league = opts.league ?? clubMeta.league;
  const ovr =
    opts.ovr ??
    player.ovr ??
    calculateOvr(player.attributes, player.position || "ST");
  const fans = opts.fans ?? 60000;
  const isModern = year >= 2008;
  const fee = opts.transferFee || 0;
  const cleanClubHandle = `${clubName.replace(/[^a-zA-Z0-9]/g, "") || "Club"}Official`;
  const cur = getCurrency();

  const isExtension = opts.stage === "extension";
  const isLoan = opts.stage === "loan";
  const isHeadlineTransfer =
    !isExtension && (clubTier === 1 || ovr >= 80 || fee >= 20 || opts.isRivalMove || opts.isHomecoming);

  const engage = scaleEngagement(
    isHeadlineTransfer ? 96000 : isExtension ? 42000 : 24000,
    clubTier,
    ovr,
    fans,
    year,
  );
  const fanEngage = scaleEngagement(28000, clubTier, ovr, fans, year);
  const stamp = `${year}_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

  if (isExtension) {
    return [
      {
        id: `ext_${stamp}`,
        sender: `${clubName} Club Desk`,
        username: cleanClubHandle,
        avatarColor: "bg-emerald-700",
        verified: clubTier <= 2,
        content: `✍️ SIGNED & SEALED: ${player.name} (${player.position}) commits his future to ${clubName} with a ${opts.contractYears || 3}-year contract extension in the ${league}. Focused on pushing the squad forward!`,
        likes: engage.likes,
        reposts: engage.reposts,
        type: "breaking",
        year,
        comments: [
          {
            id: `c_ext_${stamp}`,
            username: `${clubName.replace(/[^a-zA-Z0-9]/g, "").slice(0, 12)}Supporter`,
            avatarColor: "bg-indigo-600",
            text: "Best news of the window. Locking down key squad pillars matters!",
            likes: Math.max(10, Math.round(engage.likes * 0.025)),
            verified: false,
          },
        ],
      },
    ];
  }

  let headlineText = "";
  if (opts.isRivalMove && opts.fromClubName) {
    headlineText = `🚨 SHOCK MOVE: ${player.name} crosses the divide from ${opts.fromClubName} to rivals ${clubName}${fee > 0 ? ` in a ${cur}${fee}M switch` : ""}! Huge talking point across the ${league}.`;
  } else if (opts.isHomecoming) {
    headlineText = `👑 HOMECOMING CONFIRMED: ${player.name} returns to ${clubName}${opts.shirtNumber ? ` wearing #${opts.shirtNumber}` : ""}${fee > 0 ? ` (${cur}${fee}M)` : ""}! Emotional scenes as he steps back into familiar colors.`;
  } else if (isLoan) {
    headlineText = `📋 LOAN COMPLETED: ${clubName} bring in ${player.name} (${player.position})${opts.fromClubName ? ` from ${opts.fromClubName}` : ""} for the ${year} ${league} campaign to sharpen first-team minutes.`;
  } else if (isHeadlineTransfer && isModern) {
    headlineText = `🚨 HERE WE GO! ${clubName} unveil ${player.name} (${player.position})${opts.fromClubName && opts.fromClubName !== clubName ? ` from ${opts.fromClubName}` : ""}${fee > 0 ? ` in a ${cur}${fee}M deal` : " on a free transfer"}${opts.shirtNumber ? ` — taking shirt #${opts.shirtNumber}` : ""}! #Transfers`;
  } else {
    headlineText = `OFFICIAL: ${clubName} complete the arrival of ${player.position} ${player.name}${opts.fromClubName && opts.fromClubName !== clubName ? ` from ${opts.fromClubName}` : ""}${fee > 0 ? ` for ${cur}${fee}M` : ""} ahead of ${league} duty.`;
  }

  const posts: SocialPost[] = [
    {
      id: `tr_${stamp}`,
      sender: isModern && isHeadlineTransfer ? "Fabrizio Romano" : clubTier <= 2 ? "Sky Sports Transfers" : `${league} Transfer Wire`,
      username: isModern && isHeadlineTransfer ? "FabrizioRomano" : clubTier <= 2 ? "SkyTransfers" : "LeagueWire",
      avatarColor: isHeadlineTransfer ? "bg-slate-900" : "bg-sky-800",
      verified: clubTier <= 2,
      content: headlineText,
      likes: engage.likes,
      reposts: engage.reposts,
      type: "breaking",
      year,
      comments: [
        {
          id: `c_tr1_${stamp}`,
          username: "TransferAnalyst",
          avatarColor: "bg-amber-600",
          text:
            fee >= 40
              ? `Big investment by ${clubName}, and at OVR ${ovr >= 82 ? "prime elite" : "strong senior"} level he strengthens them immediately.`
              : `Smart squad fit for ${clubName}'s ${league} push.`,
          likes: Math.max(12, Math.round(engage.likes * 0.015)),
          verified: clubTier <= 2,
        },
      ],
    },
  ];

  if (opts.mediaQuote || clubTier <= 3) {
    posts.push({
      id: `unveil_${stamp}`,
      sender: `${clubName} Fan Voice`,
      username: `${clubName.replace(/[^a-zA-Z0-9]/g, "") || "Club"}FanVoice`,
      avatarColor: "bg-indigo-700",
      verified: false,
      content: opts.mediaQuote
        ? `${player.name} at his ${clubName} unveiling: ${opts.mediaQuote}`
        : `Welcome to ${clubName}, ${player.name}! Can't wait to see you in action at home.`,
      likes: fanEngage.likes,
      reposts: fanEngage.reposts,
      type: "celebration",
      year,
      comments: [
        {
          id: `c_tr2_${stamp}`,
          username: "HomeEndUltra",
          avatarColor: "bg-emerald-600",
          text: opts.shirtNumber ? `#${opts.shirtNumber} shirt looks class on him!` : "Back the new signing from minute one!",
          likes: Math.max(8, Math.round(fanEngage.likes * 0.02)),
          verified: false,
        },
      ],
    });
  }

  return posts;
};

export const initJourneyState = (player: CustomPlayer): JourneyState => {
  resetCareerDivisionOverrides();
  const draftYears = Object.values(player.draftHistory || {})
    .filter(Boolean)
    .map((h) => h!.year);
  const avgDraftYear =
    draftYears.length > 0
      ? Math.floor(draftYears.reduce((a, b) => a + b, 0) / draftYears.length)
      : 2005;
  const startYear =
    player.startYear !== undefined
      ? player.startYear
      : avgDraftYear - Math.floor(15 / 2); // default roughly

  const eraClubs = getEraAdjustedClubs(startYear);
  
  let allowedTiers = [2, 3, 4];
  let startingRep = 30;
  let startingFans = 55000;
  let startingMorale = 80;

  if (player.origin) {
    switch (player.origin) {
      case "Elite Youth Academy":
        allowedTiers = [1, 2];
        startingRep = 50;
        startingFans = 250000;
        startingMorale = 70; // Higher expectations, more pressure
        break;
      case "Local Academy":
        allowedTiers = [3, 4];
        startingRep = 30;
        startingFans = 20000;
        break;
      case "Street Football":
        allowedTiers = [4, 5];
        startingRep = 15;
        startingFans = 5000;
        startingMorale = 95; // Grateful for the chance
        break;
      case "Semi-Pro Club":
        allowedTiers = [4];
        startingRep = 35;
        startingFans = 30000;
        break;
      case "University Football":
      case "School Football":
        allowedTiers = [4, 5];
        startingRep = 20;
        startingFans = 8000;
        break;
    }
  }

  const startClubs = eraClubs.filter((c) => allowedTiers.includes(c.tier));
  const club = player.startClub
    ? resolveClubInfo(player.startClub, CLUBS, startYear) ||
      eraClubs[0] ||
      CLUBS[0]
    : pickRealisticStartingClub(player.nation, startYear, allowedTiers, eraClubs) ||
      sample(startClubs) ||
      sample(eraClubs.filter((c) => c.tier === 4)) ||
      eraClubs[0] ||
      CLUBS[0];

  const startOvr =
    player.ovr || calculateOvr(player.attributes, player.position || "ST");
  const potVal = getPotentialValue(player);
  const potTier = player.potentialTier || getPotentialTier(potVal);

  if (!player.hiddenAttributes) {
    player.hiddenAttributes = {
      leadership: 65,
      clutchFactor: 70,
      consistency: 70,
      bigMatchPerformance: 70,
      longevity: 60,
      injuryRisk: 35,
      dynamicPotential: potVal,
    };
  } else {
    player.hiddenAttributes.dynamicPotential = player.hiddenAttributes.dynamicPotential || potVal;
    if (player.hiddenAttributes.longevity === undefined) {
      player.hiddenAttributes.longevity = 60;
    }
  }

  let currentShirtNumber = assignShirtNumber({
    position: player.position,
    age: player.startAge || 18,
    preferredNumber: player.preferredNumber ? Number(player.preferredNumber) : (player.shirtNumber ? Number(player.shirtNumber) : undefined),
    ovr: startOvr,
    isTransfer: false,
  });

  const initialPredictions = generateCareerPredictions(player, startOvr);
  const startSocialFeed = initSocialFeed(player, startYear, club, {
    clubTier: club.tier,
    league: club.league,
    clubReputation: club.reputation,
    ovr: startOvr,
    fans: startingFans,
    reputation: startingRep,
    stage: "debut",
  });

  const initialSavings = club.tier === 1 ? 25000 : club.tier === 2 ? 12000 : 5000;
  const initialWeeklyWage = club.tier === 1 
    ? (startOvr >= 75 ? 20 : 3) 
    : club.tier === 2 
    ? (startOvr >= 75 ? 12 : 2) 
    : (startOvr >= 70 ? 5 : 1);

  const initialState: JourneyState = {
    age: player.startAge || getRandomInt(17, 19),
    year: startYear,
    club,
    manager: sample(MANAGERS) || MANAGERS[0],
    ovr: startOvr,
    potentialTier: potTier,
    dynamicPotential: player.hiddenAttributes.dynamicPotential,
    reputation: startingRep,
    morale: startingMorale,
    fitness: 100,
    managerRel: 50,
    fansRel: 50,
    teammatesRel: 50,
    money: initialSavings,
    currentWage: initialWeeklyWage,
    contractYearsLeft: getRandomInt(2, 5),
    fans: startingFans,
    predictions: initialPredictions,
    socialFeed: startSocialFeed,
    careerSeasons: [],
    isRetired: false,
    shirtNumber: currentShirtNumber,
    historyEvents: [`Signed first professional contract with ${club.name}.`],
    usedScenarios: [],
    recordsBook: initializeRecordsBook(),
    recordsHistory: [],
    aura: 10,
    agentLevel: 1,
    agentTrust: 50,
    interestedClubs: [],
    cards: [],
    magazines: [],
  };

  initialState.interestedClubs = generateInterestedTeams(initialState, player);
  initialState.divisionOverrides = exportCareerDivisionOverrides();
  initialState.evolvedWorldYear = getLastEvolvedWorldYear();

  return initialState;
};

export const finalizeSeasonDivisionAndWorldEvolution = (
  playedLeague: string,
  nextClub: Club | undefined,
  season: SeasonResult,
  leagueTable?: { name: string; rank: number; status?: string }[],
): {
  divisionOverrides: Record<string, { league: string; tier: number; reputation?: number }>;
  evolvedWorldYear: number;
} => {
  const year = season.year;
  const playedClubName = (season.club || "").split(" & ")[0].split(" / ")[0].trim();
  const playedSpec = getHistoricalLeagueSpec(playedLeague || "Premier League", year);
  const eraClubs = getEraAdjustedClubs(year);

  if (leagueTable && leagueTable.length > 0) {
    const promotedTo = getPromotedLeague(playedSpec.canonicalName);
    const relegatedTo = getRelegatedLeague(playedSpec.canonicalName);
    recordCareerPromotionsAndRelegations(
      playedSpec.canonicalName,
      promotedTo,
      relegatedTo,
      leagueTable,
      eraClubs,
      year,
    );
  }

  if (
    nextClub &&
    playedClubName &&
    canonicalizeClubName(nextClub.name).toLowerCase() === canonicalizeClubName(playedClubName).toLowerCase()
  ) {
    const nextSpec = getHistoricalLeagueSpec(nextClub.league, year);
    if (nextSpec.canonicalName !== playedSpec.canonicalName) {
      setCareerDivisionOverride(nextClub.name, {
        league: nextSpec.canonicalName,
        tier: nextClub.tier,
        reputation: nextClub.reputation,
      });
    }
  }

  evolveWorldLeaguesForSeason(year, eraClubs, playedSpec.canonicalName);
  return {
    divisionOverrides: exportCareerDivisionOverrides(),
    evolvedWorldYear: getLastEvolvedWorldYear(),
  };
};

export const getPositionModifiers = (pos: string) => {
  const p = (pos || "").toUpperCase();
  if (p === "GK") {
    return {
      goalsMult: 0.0005,
      assistsMult: 0.02,
      cleanSheetsChance: 0.38,
      tacklesMult: 0.05,
      dribblesMult: 0.05,
    };
  }
  if (p === "CB") {
    return {
      goalsMult: 0.05,
      assistsMult: 0.08,
      cleanSheetsChance: 0.3,
      tacklesMult: 1.6,
      dribblesMult: 0.1,
    };
  }
  if (p === "LB" || p === "RB" || p === "LWB" || p === "RWB") {
    return {
      goalsMult: 0.07,
      assistsMult: 0.32,
      cleanSheetsChance: 0.24,
      tacklesMult: 1.3,
      dribblesMult: 1.2,
    };
  }
  if (p === "CDM" || p === "DM") {
    return {
      goalsMult: 0.12,
      assistsMult: 0.25,
      cleanSheetsChance: 0.22,
      tacklesMult: 1.5,
      dribblesMult: 0.7,
    };
  }
  if (p === "CM") {
    return {
      goalsMult: 0.25,
      assistsMult: 0.45,
      cleanSheetsChance: 0.14,
      tacklesMult: 1.0,
      dribblesMult: 1.0,
    };
  }
  if (p === "LM" || p === "RM") {
    return {
      goalsMult: 0.35,
      assistsMult: 0.50,
      cleanSheetsChance: 0.08,
      tacklesMult: 0.6,
      dribblesMult: 1.8,
    };
  }
  if (p === "CAM" || p === "AM") {
    return {
      goalsMult: 0.45,
      assistsMult: 0.65,
      cleanSheetsChance: 0.04,
      tacklesMult: 0.4,
      dribblesMult: 1.6,
    };
  }
  if (p === "LW" || p === "RW" || p === "WING") {
    return {
      goalsMult: 0.60,
      assistsMult: 0.55,
      cleanSheetsChance: 0.02,
      tacklesMult: 0.3,
      dribblesMult: 2.2,
    };
  }
  if (p === "ST" || p === "CF" || p === "STRIKER") {
    return {
      goalsMult: 1.45,
      assistsMult: 0.45,
      cleanSheetsChance: 0.01,
      tacklesMult: 0.15,
      dribblesMult: 1.2,
    };
  }
  return {
    goalsMult: 1.0,
    assistsMult: 1.0,
    cleanSheetsChance: 0.05,
    tacklesMult: 1.0,
    dribblesMult: 1.0,
  };
};

// Simulate just a single season based on JourneyState
import { initTournament, isTournamentYear, simulateFullTournament, NATIONS } from "./TournamentEngine";

export const simulateJourneySingleSeason = (
  player: CustomPlayer,
  state: JourneyState,
  isHalfSeason?: 'first' | 'second' | 'none',
  skipTournamentSimulation?: boolean,
  options?: { deferWorldEvolution?: boolean },
): { season: SeasonResult; newState: JourneyState } => {
  const currentYear = isHalfSeason === 'second' ? state.year : state.year + 1;
  const age = isHalfSeason === 'second' ? state.age : state.age + 1;

  const durationRatio = isHalfSeason === 'none' || !isHalfSeason ? 1.0 : 0.5;

  const weight = player.weight || 75;
  const bodyShape = player.bodyShape || "Average";
  const personality = player.personality || "Professional";

  const isHardMode = getGameStorage().getItem("hard_mode") === "true";
  const eraClubs = getEraAdjustedClubs(currentYear);
  
  // Apply future transfer if date is reached
  let currentClub = state.club;
  let currentManager = state.manager;
  let currentWage = state.currentWage;
  let managerRel = state.managerRel;
  let fansRel = state.fansRel;
  let teammatesRel = state.teammatesRel;
  let contractYearsLeft = state.contractYearsLeft || 0;
  let handledTransfer = false;
  
  if (state.futureTransfer) {
     if (state.futureTransfer.seasonYear <= currentYear) {
        currentClub = state.futureTransfer.club;
        currentManager = state.futureTransfer.manager;
        currentWage = state.futureTransfer.wage;
        managerRel = state.futureTransfer.managerRel;
        fansRel = state.futureTransfer.fansRel;
        teammatesRel = state.futureTransfer.teammatesRel;
        if (state.futureTransfer.contractLength) {
           contractYearsLeft = state.futureTransfer.contractLength;
        } else {
           contractYearsLeft = state.futureTransfer.isLoan ? 1 : getRandomInt(2, 5);
        }
        handledTransfer = true;
     }
  }

  let activeSponsor = state.activeSponsor;

  // Reduce contract years if it's the end of a season
  if (isHalfSeason !== 'first') {
      contractYearsLeft = Math.max(0, contractYearsLeft - 1);
      if (activeSponsor && activeSponsor.yearsLeft > 0) {
        const remainingSponsorYears = activeSponsor.yearsLeft - 1;
        if (remainingSponsorYears <= 0) {
          activeSponsor = undefined;
        } else {
          activeSponsor = { ...activeSponsor, yearsLeft: remainingSponsorYears };
        }
      }
  }

  const safeCurrentClub = currentClub || eraClubs[0] || CLUBS[0];
  const resolvedBaseClub =
    resolveClubInfo(safeCurrentClub?.name || "", eraClubs, currentYear) || safeCurrentClub;
  let updatedClub = getEraAdjustedClub(resolvedBaseClub, currentYear) || resolvedBaseClub;

  // Preserve active career club division when staying at the same club so promoted/relegated clubs never revert
  if (!handledTransfer && safeCurrentClub?.league && updatedClub?.league) {
    const safeSpec = getHistoricalLeagueSpec(safeCurrentClub.league, currentYear);
    const resolvedSpec = getHistoricalLeagueSpec(updatedClub.league, currentYear);
    const safeCountry = safeCurrentClub.country || getCountryForLeague(safeSpec.canonicalName);
    const resolvedCountry = updatedClub.country || getCountryForLeague(resolvedSpec.canonicalName);
    if (safeSpec.canonicalName !== resolvedSpec.canonicalName && safeCountry === resolvedCountry) {
      updatedClub = {
        ...updatedClub,
        league: safeSpec.canonicalName,
        country: safeCountry,
        tier: safeCurrentClub.tier ?? updatedClub.tier,
        reputation: safeCurrentClub.reputation ?? updatedClub.reputation,
      };
      if ((state.careerSeasons?.length || 0) > 0 && !getCareerDivisionOverride(updatedClub.name)) {
        setCareerDivisionOverride(updatedClub.name, {
          league: safeSpec.canonicalName,
          tier: updatedClub.tier,
          reputation: updatedClub.reputation,
        });
      }
    }
  }
  const playedClub = { ...updatedClub };

  const newState: JourneyState = { 
    ...state, 
    year: currentYear, 
    age, 
    club: updatedClub, 
    manager: currentManager,
    currentWage,
    contractYearsLeft,
    activeSponsor,
    managerRel,
    fansRel,
    teammatesRel,
    careerSeasons: [...(state.careerSeasons || [])] 
  };
  
  if (handledTransfer) {
     delete newState.futureTransfer;
     newState.parentClub = state.futureTransfer.isLoan ? state.club : undefined;
  }

  // Calculate raw potential / overall ability from attributes
  const atts = player.attributes;

  let bodyShapeStrengthBonus = 0;
  let bodyShapeAgilityBonus = 0;
  if (bodyShape === "Stocky") {
    bodyShapeStrengthBonus = 5;
    bodyShapeAgilityBonus = -5;
  } else if (bodyShape === "Lean") {
    bodyShapeStrengthBonus = -5;
    bodyShapeAgilityBonus = 5;
  }

  const effectiveAgility = Math.min(
    99,
    Math.max(1, atts.agility + bodyShapeAgilityBonus),
  );
  const effectiveStrength = Math.min(
    99,
    Math.max(1, atts.strength + bodyShapeStrengthBonus),
  );
  const attackScore = diminishingScale(
    (atts.finishing * 1.5 +
      atts.positioning * 1.2 +
      atts.longShots * 0.8 +
      atts.heading * 0.8) /
      4.3,
  );
  const createScore = diminishingScale(
    (atts.passing * 1.2 + atts.vision * 1.3 + atts.crossing * 0.8) / 3.3,
  );
  const dribbleScore = diminishingScale(
    (atts.dribbling * 1.3 + atts.ballControl * 1.2 + effectiveAgility * 1.0) /
      3.5,
  );
  const physicalScore = diminishingScale(
    (atts.pace * 1.1 +
      atts.acceleration * 1.1 +
      atts.stamina * 1.0 +
      effectiveStrength * 0.8) /
      4.0,
  );
  const defendScore = diminishingScale(
    (atts.defensiveAwareness * 1.5 + atts.tackling * 1.5) / 3.0,
  );

  const gkScore = diminishingScale(
    ((atts.gkReflexes || 10) * 1.5 +
      (atts.gkDiving || 10) * 1.5 +
      (atts.gkPositioning || 10) * 1.2 +
      (atts.gkHandling || 10) * 1.0) /
      5.2,
  );

  const statsArrForVar = [
    attackScore,
    createScore,
    dribbleScore,
    physicalScore,
    defendScore,
  ];
  const pos = (player.position || "ST").toUpperCase();
  const isGK = pos === "GK";
  const isDef = ["CB", "LB", "RB", "LWB", "RWB", "FB"].includes(pos);
  const isMid = ["CM", "CDM", "CAM", "RM", "LM"].includes(pos);

  let baseOverall;
  let balancePenalty = 1.0;

  const chemistryImpact = Math.min(
    18,
    player.chemistryScore ? player.chemistryScore / 15 : 0,
  );

  if (isGK) {
    baseOverall =
      (gkScore * 2.8 +
        physicalScore * 0.4 +
        createScore * 0.6 +
        defendScore * 0.2) /
        4.0 +
      chemistryImpact;
  } else if (isDef || player.archetype === "Defensive Anchor") {
    const statsArr = [defendScore, createScore, dribbleScore, physicalScore];
    const avgStat = statsArr.reduce((a, b) => a + b) / 4;
    const variance =
      statsArr.reduce((a, b) => a + Math.pow(b - avgStat, 2), 0) / 4;
    balancePenalty =
      (variance > 250 ? 0.9 : 1.0) *
      (player.selectedGuide === "Position Fit & Balance" ? 1.15 : 1.0);
    baseOverall =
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
    baseOverall =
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
    baseOverall =
      ((attackScore * 1.5 +
        createScore * 0.5 +
        dribbleScore * 1.0 +
        physicalScore * 1.0) /
        4 +
        chemistryImpact) *
      balancePenalty;
  }

  // Anchor baseOverall to true multi-role positional OVR for consistent cross-engine calibration
  const truePositionalOvr = calculateOvr(player.attributes, player.position || "ST");
  baseOverall = (truePositionalOvr * 0.72 + baseOverall * 0.28) + (chemistryImpact * 0.35);

  let ageModifier = 1.0;

  const investments = state.investments || [];
  let hasPhysio = investments.includes("physio");
  if (player.lifestyle?.enabled && player.lifestyle.staff?.includes("Physiotherapist")) hasPhysio = true;
  let hasNutritionist = investments.includes("nutritionist");
  if (player.lifestyle?.enabled && player.lifestyle.staff?.includes("Nutritionist")) hasNutritionist = true;
  const hasHyperbaric = investments.includes("hyperbaric");
  const hasJet = investments.includes("private_jet");
  let hasPr = investments.includes("pr_agency");
  if (player.lifestyle?.enabled && player.lifestyle.staff?.includes("PR Manager")) hasPr = true;
  let hasSocialManager = investments.includes("social_manager");
  if (player.lifestyle?.enabled && player.lifestyle.staff?.includes("Social Media Manager")) hasSocialManager = true;
  const hasFound = investments.includes("foundation");
  const hasChildhoodClub = investments.includes("childhood_club");
  const hasEsports = investments.includes("esports");
  const hasFashion = investments.includes("fashion_label");
  const hasWinery = investments.includes("winery");
  const hasRealEstate = investments.includes("real_estate");

  // Calculate calibrated League Strength & Club Starting XI expected OVR standard
  const leagueStd = getLeagueAndClubStandard(state.club, currentYear);
  const expectedAbility = leagueStd.clubExpectedOvr;
  const leagueStrengthOvr = leagueStd.leagueStrength;

  // Era Multipliers
  let eraGoalsMult = 1.0;
  let eraMatchesMult = 1.0;
  let eraInjuryMult = 0;
  if (isHardMode) eraInjuryMult += 15;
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
  if (hasPhysio) eraInjuryMult -= 15;
  if (hasNutritionist) eraInjuryMult -= 8;
  if (hasHyperbaric) eraInjuryMult -= 12;
  if (hasJet) eraInjuryMult -= 5;

  const isCB = ["CB"].includes(pos);
  const isPlaymaker = ["CAM", "CM", "CDM", "AM", "DM"].includes(pos);
  const longevityScore = player.hiddenAttributes?.longevity ?? 58;
  const consistencyScore = player.hiddenAttributes?.consistency ?? 60;

  let peakStart = 23 + (longevityScore >= 85 ? 1 : 0);
  // Standard pros (longevity 50-72) peak until ~28-29; only 85+ ironman legends hold peak past 30
  let peakEnd = 28 + (longevityScore >= 85 ? (longevityScore - 85) / 4.5 + 1.8 : (longevityScore - 58) / 22);
  if (isGK) {
    peakStart = 24;
    peakEnd = 32 + (longevityScore - 50) / 15;
  } else if (isCB || isPlaymaker) {
    peakEnd += 0.8;
  }

  const customPeakCfg = player.peakConfig ? normalizePeakConfig(player.peakConfig) : null;
  const customPeakMeta = customPeakCfg ? getPeakCurvePresetMeta(customPeakCfg.curvePreset) : null;
  if (customPeakCfg) {
    peakStart = customPeakCfg.peakStartAge;
    peakEnd = customPeakCfg.peakEndAge;
  }

  // Do not double-penalize young players' already-low positional OVR: their attributes already reflect their current age OVR
  if (age < peakStart) ageModifier = 0.98 + (age - 16) * 0.004;
  else if (age >= peakStart && age <= Math.floor(peakEnd)) ageModifier = 1.02;
  else {
    const yearsPastPeak = age - Math.floor(peakEnd);
    const longevityDampener = longevityScore / 100;
    const consistencyDampener = consistencyScore / 100;

    // Realistic Late-Career Dynamics:
    // "Vintage / Fine Wine Season" strictly reserved for true ironman legends (longevity >= 85)
    const isVintageEligible = longevityScore >= 85 && consistencyScore >= 78;
    const vintageChance = isVintageEligible ? Math.min(0.24, 0.04 + consistencyDampener * 0.10 + longevityDampener * 0.08) : 0;
    const isVintageSeason = Math.random() < vintageChance;

    if (isVintageSeason && age <= 36) {
      const masteryBonus = Math.min(0.03, consistencyDampener * 0.02);
      ageModifier = 1.0 + masteryBonus - (yearsPastPeak * 0.015);
    } else {
      const positionResilience = isGK ? 0.52 : (isCB || isPlaymaker) ? 0.82 : 1.08;
      const mitigation = longevityScore >= 92 ? 0.55 : (longevityScore >= 85 ? 0.68 : (longevityScore >= 72 ? 0.92 : (longevityScore >= 55 ? 1.18 : 1.45)));
      const consistencyProtection = Math.max(0.72, 1.22 - consistencyDampener * 0.40);
      const presetDeclineScale = customPeakMeta ? customPeakMeta.declineSpeed : 1.0;

      const linearDecline = yearsPastPeak * 0.028 * positionResilience * mitigation * consistencyProtection * presetDeclineScale;
      const quadraticDecline = Math.pow(Math.max(0, yearsPastPeak - 1), 1.35) * 0.010 * positionResilience * mitigation * presetDeclineScale;
      ageModifier = Math.max(0.55, 1.0 - (linearDecline + quadraticDecline));
    }

    const minFloor = longevityScore >= 90 || customPeakCfg?.curvePreset === "longevity_goat" ? (isGK ? 0.82 : 0.74) : (longevityScore >= 80 ? 0.66 : 0.52);
    if (ageModifier < minFloor) {
      ageModifier = minFloor;
    }
  }

  // A very low chance that a player fails to reach their potential
  if (age <= 21 && !state.potentialFailureChecked) {
    if (Math.random() < 0.02) { // 2% chance they flop
      newState.potentialPenalty = getRandomInt(6, 12);
    }
    newState.potentialFailureChecked = true;
  }

  if (newState.potentialPenalty) {
    ageModifier *= (1 - newState.potentialPenalty / 150);
  }

  // Morale, Consistency, Fitness, Manager Trust & Decision Boost factor
  const consistencyBonus = player.hiddenAttributes.consistency / 100;
  const moraleFactor = (state.morale / 100) * 0.14 + 0.93; // 93% to 107%
  const fitnessFactor =
    state.fitness < 40 ? 0.82 : state.fitness < 60 ? 0.93 : 1.0;
  
  const managerTrustFormMult = state.managerRel >= 80 ? 1.05 : state.managerRel >= 60 ? 1.01 : state.managerRel >= 40 ? 0.96 : 0.86;
  const devBoostFormMult = state.developmentBoost || 1.0;

  // Real-time Lifestyle & Off-Pitch Effects integration
  const lsEffects = player.lifestyle?.enabled
    ? calculateLifestyleEffects(player, player.lifestyle)
    : null;
  const lsPerfMod = lsEffects ? lsEffects.performanceModifier : 1.0;

  let formFactor =
    (0.88 + Math.random() * 0.24) *
    (0.90 + consistencyBonus * 0.20) *
    moraleFactor *
    fitnessFactor *
    managerTrustFormMult *
    Math.sqrt(devBoostFormMult) *
    lsPerfMod;

  if (isHardMode) formFactor *= 0.93;

  if (player.traits && player.traits.includes("Leadership")) {
    formFactor += 0.03;
  }

  // Anchor currentAbility tightly to true positional OVR + seasonal form variance
  const dynamicOverall = Math.max(40, truePositionalOvr - (state.injuryPenalty || 0));
  const currentAbility = Math.min(99, Math.max(42, Math.round(dynamicOverall * ageModifier + (formFactor - 1.0) * 10)));

  // Authentic Competition Match Calendar (League + Domestic Cup + Continental)
  const leagueProfile = getLeagueProfile(
    state.club.league || "Domestic League",
    currentYear,
    state.club.tier,
    state.club.reputation
  );
  const baseLeagueMatches = leagueProfile.baseMatches; // 34, 38, 42, or 46

  // Domestic Cup & Continental matches calibrated so a typical healthy starter plays 42–50 total matches
  // (36–43 club + 5–7 national), reaching 54–60+ only in deep continental + summer tournament seasons.
  const isBTeamClub = isReserveOrBTeam(state.club.name);
  const isDeepCupRun = !isBTeamClub && Math.random() < 0.22;
  const cupGames = isBTeamClub
    ? 0
    : leagueStd.divisionLevel === 1 && (state.club.reputation || 75) >= 84
      ? isDeepCupRun
        ? getRandomInt(5, 7)
        : getRandomInt(2, 4)
      : leagueStd.divisionLevel === 1
        ? getRandomInt(2, 4)
        : getRandomInt(1, 3);

  // Continental matches (UCL / UEL / UECL / Libertadores): 6 to 15 ONLY for top-flight non-reserve clubs that qualify
  let continentalGames = 0;
  if (leagueStd.divisionLevel === 1 && !isBTeamClub && currentYear >= 1955) {
    const clubRep = state.club.reputation || 75;
    if (clubRep >= 88 || state.club.tier === 1) {
      continentalGames = isDeepCupRun ? getRandomInt(10, 15) : getRandomInt(6, 9);
    } else if (clubRep >= 80) {
      continentalGames = isDeepCupRun ? getRandomInt(8, 12) : getRandomInt(6, 8);
    } else if (clubRep >= 76 && Math.random() < 0.40) {
      continentalGames = getRandomInt(4, 8);
    }
  }

  const theoreticalMaxClubMatches =
    baseLeagueMatches + Math.round((cupGames + continentalGames) * Math.min(1.02, eraMatchesMult));

  let staminaAvailabilityFactor = Math.min(0.97, Math.max(0.84, 0.85 + ((atts.stamina || 68) - 60) * 0.003));
  if (hasJet) staminaAvailabilityFactor += 0.01;
  if (hasPhysio) staminaAvailabilityFactor += 0.01;
  if (hasHyperbaric) staminaAvailabilityFactor += 0.01;
  if (hasNutritionist) staminaAvailabilityFactor += 0.01;
  staminaAvailabilityFactor = Math.min(0.98, staminaAvailabilityFactor);

  // Evaluate squad status relative to Club Expected OVR & Dynamic Potential
  const dynamicPot = player.hiddenAttributes?.dynamicPotential ?? getPotentialValue(player);
  const potAdvantage = age <= 22 ? Math.max(0, (dynamicPot - truePositionalOvr) * 0.40) : 0;
  const ovrDeficit = Math.max(-12, expectedAbility - truePositionalOvr - potAdvantage);

  let events: string[] = [];
  let playingTimeStatus = "Key Player";
  let roleMatchShare = 0.85;

  if (ovrDeficit > 18) {
    roleMatchShare = 0.12 + Math.random() * 0.08;
    playingTimeStatus = "Youth / Academy Call-Up";
    events.push(`⚠️ Out of Depth at ${state.club.name}: OVR (${truePositionalOvr}) is well below squad average (${expectedAbility}). Limited to cup & reserve appearances.`);
    if (Math.random() < 0.85) {
      events.push(`📋 Manager Advice: ${state.club.name} coaching staff strongly recommends a Loan move for regular first-team football.`);
    }
  } else if (ovrDeficit > 12) {
    roleMatchShare = 0.28 + Math.random() * 0.12;
    playingTimeStatus = "Deep Reserves / Out of Depth";
    events.push(`⚠️ Squad Depth at ${state.club.name}: OVR (${truePositionalOvr}) is below starting XI standard (${expectedAbility}).`);
  } else if (ovrDeficit > 7) {
    roleMatchShare = 0.50 + Math.random() * 0.14;
    playingTimeStatus = "Fringe Player / Rotational Sub";
    if (dynamicPot >= 82) {
      events.push(`⚡ Progressive Integration at ${state.club.name}: Manager recognized your high Dynamic Potential (${Math.round(dynamicPot)} POT) and granted regular rotation minutes.`);
    } else {
      events.push(`📋 Rotational Sub at ${state.club.name}: Competing for minutes in cup ties and league rotation.`);
    }
  } else if (ovrDeficit > 3) {
    roleMatchShare = 0.70 + Math.random() * 0.10;
    playingTimeStatus = "Squad Rotation";
    if (dynamicPot >= 82) {
      events.push(`📋 Priority Prospect: Coaching staff actively developing your Dynamic Potential (${Math.round(dynamicPot)} POT) with regular starting opportunities.`);
    } else {
      events.push(`📋 Squad Rotation: Regular tactical starter and impact sub at ${state.club.name}.`);
    }
  } else if (ovrDeficit > -3) {
    roleMatchShare = 0.81 + Math.random() * 0.07;
    playingTimeStatus = "First Team Regular";
  } else {
    roleMatchShare = 0.86 + Math.random() * 0.07;
    playingTimeStatus = "Undisputed Star Player";
  }

  let matchesPlayable = theoreticalMaxClubMatches * roleMatchShare * staminaAvailabilityFactor;

  if (age <= 18 && ovrDeficit > 4) {
    matchesPlayable *= 0.88;
  }

  if (age >= 33) {
    const isGK = pos === "GK";
    const longevityBuffer = Math.max(0, (player.hiddenAttributes.longevity - 70) / 100);
    const ageRotation =
      age >= 40
        ? (isGK ? 0.55 : 0.36) + longevityBuffer * 0.08
        : age >= 38
          ? (isGK ? 0.68 : 0.48) + longevityBuffer * 0.10
          : age >= 36
            ? (isGK ? 0.80 : 0.64) + longevityBuffer * 0.12
            : (isGK ? 0.92 : 0.84) + longevityBuffer * 0.08;
    matchesPlayable *= Math.min(1.0, ageRotation);
  }

  // Impact of Manager Trust (managerRel) and Fitness/Stamina on playing time & matches
  if (state.managerRel < 30) {
    matchesPlayable *= 0.55;
    events.push(`⚠️ Sidelined by Manager: Low Manager Trust (${state.managerRel}%) restricted your starting minutes.`);
  } else if (state.managerRel < 48) {
    matchesPlayable *= 0.84;
    events.push(`📋 Rotation Duty: Manager Trust (${state.managerRel}%) limited your starting lineup appearances.`);
  } else if (state.managerRel >= 82) {
    matchesPlayable *= 1.04;
  }

  // Lifestyle match availability impact
  if (lsEffects) {
    if (lsEffects.matchAvailabilityMult < 1.0) {
      matchesPlayable *= lsEffects.matchAvailabilityMult;
      if (lsEffects.matchAvailabilityMult <= 0.90) {
        events.push(`⚠️ Off-Pitch Fatigue: Unprofessional lifestyle habits cost you first-team match appearances.`);
      }
    }
    if (lsEffects.warnings.length > 0 && Math.random() < 0.6) {
      events.push(`📰 Media Spotlight: ${lsEffects.warnings[0]}`);
    }
  }

  if (state.fitness < 42 || (atts.stamina || 65) < 48) {
    matchesPlayable *= 0.86;
    events.push(`🔋 Physical Exhaustion: Low Stamina/Fitness required rest periods.`);
  }

  // Strictly cap club matches at the actual competition calendar (baseLeagueMatches + cupGames + continentalGames, max 56-58 for UCL finalists)
  const hardClubCalendarMax = Math.min(58, theoreticalMaxClubMatches);
  if (matchesPlayable > hardClubCalendarMax) matchesPlayable = hardClubCalendarMax;

  if (age >= 36) {
    const gkBonus = pos === "GK" ? 7 : 0;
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
  let daysInjured = 0;
  let seasonRealInjury: any = null;
  const injuriesThisSeason: any[] = [];

  // Real Anatomical Injury Roll
  seasonRealInjury = rollRealInjury(player, state, lsEffects || {}, eraInjuryMult);

  if (seasonRealInjury) {
    daysInjured = seasonRealInjury.daysOut;
    matchesPlayable = Math.max(6, matchesPlayable - seasonRealInjury.matchesMissed);
    injuriesThisSeason.push(seasonRealInjury);
    
    // Add to player injury history
    player.injuryHistory = [...(player.injuryHistory || []), seasonRealInjury];
    newState.activeInjury = seasonRealInjury;

    if (seasonRealInjury.severity === "catastrophic") {
      const penalty = getRandomInt(1, 2);
      newState.injuryPenalty = Math.min(4, (newState.injuryPenalty || 0) + penalty);
      events.push(`🏥 CATASTROPHIC INJURY: ${seasonRealInjury.name} (${daysInjured} Days Out, Missed ${seasonRealInjury.matchesMissed} matches, Physical Impact -${penalty} OVR)`);
      newState.fitness = Math.max(25, state.fitness - 45);
    } else if (seasonRealInjury.severity === "severe" || seasonRealInjury.severity === "major") {
      const penalty = 1;
      newState.injuryPenalty = Math.min(3, (newState.injuryPenalty || 0) + penalty);
      events.push(`🏥 MAJOR INJURY: ${seasonRealInjury.name} (${daysInjured} Days Out, Missed ${seasonRealInjury.matchesMissed} matches)`);
      newState.fitness = Math.max(45, state.fitness - 30);
    } else {
      events.push(`🩹 INJURY: ${seasonRealInjury.name} (${daysInjured} Days Out, Missed ${seasonRealInjury.matchesMissed} matches)`);
      newState.fitness = Math.max(65, state.fitness - 15);
    }
  } else {
    newState.activeInjury = null;
    // Recovery depends on drafted Stamina
    const staminaRecovery = 25 + Math.floor(atts.stamina * 0.35); // Generous passive recovery boost
    newState.fitness = Math.min(
      100,
      Math.max(85, state.fitness + staminaRecovery),
    ); // Ensure standard seasons restore fitness nicely to at least 85
    if (hasPhysio) {
      newState.fitness = Math.min(100, newState.fitness + 10);
    }
    if (hasNutritionist) {
      newState.fitness = Math.min(100, newState.fitness + 8);
    }
    if (hasHyperbaric) {
      newState.fitness = Math.min(100, newState.fitness + 8);
    }
    // Realistic post-injury athletic recovery across full healthy seasons
    if ((newState.injuryPenalty || 0) > 0 && age <= 34) {
      const recoveryChance =
        hasPhysio || hasHyperbaric ? 0.9 : hasNutritionist ? 0.72 : 0.55;
      if (Math.random() < recoveryChance) {
        newState.injuryPenalty = Math.max(0, (newState.injuryPenalty || 0) - 1);
        events.push(
          `💪 FULL RECOVERY: Completed an injury-free campaign and regained sharpness after past physical setbacks.`
        );
      }
    }
  }


  // --- Relationships Impact ---
  // Manager
  if (state.managerRel < 30) {
    matchesPlayable *= 0.4; // Heavily benched
    events.push("Fell out with Manager, placed on bench");
    if (Math.random() < 0.25) events.push("Transfer listed due to poor manager relationship");
  } else if (state.managerRel > 85) {
    matchesPlayable = Math.max(matchesPlayable, Math.min(38, matchesPlayable * 1.2)); // Guaranteed starter
    if (Math.random() < 0.15) events.push("Given the Captain's armband by the Manager");
  }

  // Fans

  if (state.fansRel > 85) {
    formFactor += 0.15; // Better form
    events.push("Adored by fans, hailed as a Legend at home games");
  } else if (state.fansRel < 30) {
    formFactor -= 0.15; // Booed
    newState.morale = Math.max(0, newState.morale - 10);
    events.push("Booed by home fans, morale dropping");
  }

  // Teammates
  let chemistryBonus = 1.0;
  if (state.teammatesRel > 85) {
    chemistryBonus += 0.2; // Better chemistry, more passes
    events.push("Great dressing room atmosphere, teammates looking for you");
  } else if (state.teammatesRel < 30) {
    chemistryBonus -= 0.2; // Isolated
    events.push("Isolated in the dressing room, fewer passes received");
  }


  matchesPlayable *= durationRatio;
  matchesPlayable = Math.max(0, Math.floor(matchesPlayable));


  let mgrGoalsMod = chemistryBonus;
  let mgrAstsMod = chemistryBonus;


  // Traits Effects
  if (player.traits) {
    if (player.traits.includes("Finesse Shot")) mgrGoalsMod *= 1.15;
    if (player.traits.includes("Power Header")) mgrGoalsMod *= 1.15;
    if (player.traits.includes("Playmaker")) mgrAstsMod *= 1.25;
    if (player.traits.includes("Speedster")) { mgrGoalsMod *= 1.10; mgrAstsMod *= 1.10; }
    if (player.traits.includes("Injury Prone")) matchesPlayable *= 0.85;
    if (player.traits.includes("Technical Dribbler")) { mgrGoalsMod *= 1.10; mgrAstsMod *= 1.15; }
    if (player.traits.includes("Dives Into Tackles")) matchesPlayable *= 0.95; // More likely to get suspended or minor knocks
    if (player.traits.includes("Leadership")) { mgrGoalsMod *= 1.05; mgrAstsMod *= 1.05; }
  }

  if (state.manager.style === "playmaking") mgrAstsMod *= 1.22;
  if (state.manager.style === "attacking") {
    mgrGoalsMod *= 1.18;
    mgrAstsMod *= 1.12;
  }
  if (
    state.manager.style === "pragmatic" ||
    state.manager.style === "defensive"
  ) {
    mgrGoalsMod *= 0.82;
  }
  mgrGoalsMod = Math.max(0.68, Math.min(1.48, mgrGoalsMod));
  mgrAstsMod = Math.max(0.68, Math.min(1.52, mgrAstsMod));

  const posMod = getPositionModifiers(player.position || "");
  let posGoalsMult = posMod.goalsMult;
  let posAssistsMult = posMod.assistsMult;

  const posUpper = (player.position || "").toUpperCase();
  const isWingerPos = ["LW", "RW", "WING", "LM", "RM"].includes(posUpper);

  if (isWingerPos) {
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
      posGoalsMult = 0.85 + (finishingVal - 75) * 0.012;
      posAssistsMult = 0.22 + (playmakingVal - 70) * 0.005;
    } else if (isPlaymakingArch || playmakingVal >= finishingVal + 5) {
      posGoalsMult = 0.40 + (finishingVal - 70) * 0.006;
      posAssistsMult = 0.42 + (playmakingVal - 70) * 0.006;
    } else {
      const yearSeed = (finishingVal + playmakingVal + (newState.age || 20)) % 3;
      if (yearSeed === 0) {
        posGoalsMult = 0.82 + (finishingVal - 75) * 0.01;
        posAssistsMult = 0.28 + (playmakingVal - 75) * 0.005;
      } else if (yearSeed === 1) {
        posGoalsMult = 0.50 + (finishingVal - 75) * 0.008;
        posAssistsMult = 0.38 + (playmakingVal - 75) * 0.006;
      } else {
        posGoalsMult = 0.72 + (finishingVal - 75) * 0.008;
        posAssistsMult = 0.32 + (playmakingVal - 75) * 0.005;
      }
    }
  }

  if (
    player.position === "ST" ||
    player.position === "CF" ||
    player.position === "STRIKER"
  ) {
    const archLower = (player.archetype || "").toLowerCase();
    const isTargetOrLinkup =
      archLower.includes("target") ||
      archLower.includes("complete") ||
      archLower.includes("false 9") ||
      archLower.includes("deep") ||
      archLower.includes("playmaker") ||
      archLower.includes("superstar");

    const isPoacher =
      archLower.includes("poacher") ||
      archLower.includes("fox in the box") ||
      archLower.includes("sniper");

    const finishingVal = atts.finishing || 70;
    posGoalsMult = 1.35 + Math.max(0, finishingVal - 70) * 0.012;

    const passVision = ((atts.passing || 60) + (atts.vision || 60)) / 2;
    if (isTargetOrLinkup) {
      posAssistsMult = 0.24 + Math.max(0, passVision - 70) * 0.0045;
    } else if (isPoacher) {
      posAssistsMult = 0.13 + Math.max(0, passVision - 65) * 0.0025;
    } else {
      posAssistsMult = 0.17 + Math.max(0, passVision - 70) * 0.0032;
    }
  }

  const isMidfielderPos = ["CM", "CDM", "DM", "CAM", "AM", "LM", "RM"].includes(
    player.position || "",
  );
  const isFullbackPos = ["LB", "RB", "LWB", "RWB", "FB"].includes(
    player.position || "",
  );

  // Midfielder with high Finishing boosts goals output
  if (isMidfielderPos && atts.finishing > 75) {
    posGoalsMult *= 1.0 + (atts.finishing - 75) * 0.055;
  }

  // Fullback with high Passing/Crossing boosts assists output realistically
  if (isFullbackPos) {
    const crossPassFactor = ((atts.passing || 60) + (atts.crossing || 60)) / 2;
    if (crossPassFactor >= 78 || (atts.crossing || 60) >= 78) {
      posAssistsMult *= 0.48 + (crossPassFactor - 78) * 0.008; // Up to ~0.60 for elite crossers
    } else {
      posAssistsMult *= 0.32; // Base realistic fullbacks assist multiplier
    }
  }

  // Realism: A dominant player relative to League Strength & Club XI standard scores heavily; a sub-par player in an elite league struggles.
  const blendedBenchmarkOvr = expectedAbility * 0.55 + leagueStrengthOvr * 0.45;
  const abilityAdvantage = Math.max(
    -0.85,
    Math.min(0.80, (currentAbility - blendedBenchmarkOvr) / 18),
  );
  // Squad quality scaling based on division pyramid & club stature
  let squadQualityMod = 1.0;
  if (leagueStd.divisionLevel === 2) squadQualityMod = 0.92;
  else if (leagueStd.divisionLevel === 3) squadQualityMod = 0.84;
  else if (leagueStd.divisionLevel >= 4) squadQualityMod = 0.76;

  // Tier modifiers (matches both getPotentialTier() strings and legacy strings)
  let tierPerfBoost = 1.0;
  const potTierStr = player.potentialTier || getPotentialTier(getPotentialValue(player));
  if (potTierStr === "GOAT Potential" || potTierStr === "GOAT") tierPerfBoost = 1.18;
  else if (potTierStr === "Generational Potential" || potTierStr === "Legendary") tierPerfBoost = 1.12;
  else if (potTierStr === "Elite Potential" || potTierStr === "World Class") tierPerfBoost = 1.06;
  else if (potTierStr === "High Potential" || potTierStr === "Elite") tierPerfBoost = 1.01;
  else if (potTierStr === "Solid Potential" || potTierStr === "Pro") tierPerfBoost = 0.94;
  else if (potTierStr === "Low Potential" || potTierStr === "Amateur") tierPerfBoost = 0.85;
  else tierPerfBoost = 1.0;

  // Body Shape modifiers for goals/assists
  let bodyShapeGoalsBoost = 1.0;
  let bodyShapeAssistsBoost = 1.0;
  if (bodyShape === "Stocky") {
     bodyShapeGoalsBoost = 1.05; // Better holding off defenders
     bodyShapeAssistsBoost = 0.95;
  } else if (bodyShape === "Lean") {
     bodyShapeGoalsBoost = 0.95;
     bodyShapeAssistsBoost = 1.05; // Better agility for passing
  }

  // Personality modifiers
  let personalityPerfBoost = 1.0;
  if (personality === "Professional") {
    personalityPerfBoost = 1.05; // Reliable
  } else if (personality === "Maverick") {
    personalityPerfBoost = 0.95 + Math.random() * 0.2; // High variance (0.95 to 1.15)
  } else if (personality === "Ambitious") {
    personalityPerfBoost = 1.1; // Selfish but effective
  } else if (personality === "Leader") {
    squadQualityMod *= 1.15; // Elevates team
  } else if (personality === "Loyalist") {
    personalityPerfBoost = 1.02; // Very stable, slight boost
  } else if (personality === "Showboat") {
    personalityPerfBoost = state.morale > 75 ? 1.15 : 0.9; // Needs confidence
  } else if (personality === "Temperamental") {
    personalityPerfBoost = 0.85 + Math.random() * 0.35; // Wild variance (0.85 to 1.20)
  } else if (personality === "Enigma") {
    personalityPerfBoost = Math.random() > 0.85 ? 1.3 : 0.95; // Rarely incredible
  }

  const performanceBoost = (1.0 + abilityAdvantage) * personalityPerfBoost * tierPerfBoost;

  // Team dependency: even the best players struggle if the team is completely outclassed (e.g., low rep teams in tier 1)
  const teamQualityMod = Math.max(
    0.7,
    Math.min(1.15, state.club.reputation / 85),
  );

  // Calculate base goals/assists per match incorporating positional realism, relative ability and squad quality
  let goalsPerMatchBase =
    Math.pow(attackScore / 100, 2.2) *
    ageModifier *
    balancePenalty *
    eraGoalsMult *
    mgrGoalsMod *
    posGoalsMult *
    squadQualityMod *
    teamQualityMod *
    performanceBoost *
    bodyShapeGoalsBoost *
    0.50;
  let assistsPerMatchBase =
    Math.pow(createScore / 100, 1.55) *
    ageModifier *
    balancePenalty *
    mgrAstsMod *
    posAssistsMult *
    squadQualityMod *
    teamQualityMod *
    performanceBoost *
    bodyShapeAssistsBoost *
    0.40;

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
  const createTarget = 44;
  if (atts.passing < createTarget) {
    assistsLowAttrMult *= Math.pow(atts.passing / createTarget, 1.35);
  }
  if (atts.vision < createTarget) {
    assistsLowAttrMult *= Math.pow(atts.vision / createTarget, 1.20);
  }
  assistsPerMatchBase *= assistsLowAttrMult;

  // Realism: Baseline assist floor so forwards/wingers/midfielders register realistic assist tallies
  const pUpperCheck = (pos || "ST").toUpperCase();
  const baselineAssistFloor = pUpperCheck === "CB" ? 0.025 : (["LB", "RB", "LWB", "RWB", "CDM", "DM"].includes(pUpperCheck) ? 0.08 : 0.12);
  if (assistsPerMatchBase < baselineAssistFloor && pUpperCheck !== "GK") {
    assistsPerMatchBase = baselineAssistFloor + assistsPerMatchBase * 0.35;
  }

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

  // Elite Playmaker bonus for passing and vision (assists output strongly reflects outstanding stats)
  const playmakerFactor = (atts.passing + atts.vision) / 2;
  if (playmakerFactor > 82) {
    const pmBonus = 1.0 + (playmakerFactor - 82) * 0.005;
    assistsPerMatchBase *= pmBonus;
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
  goalsPerMatchBase *= ratingPerformanceModifier;
  assistsPerMatchBase *= ratingPerformanceModifier;

  // Refine style per Archetype
  const matchMods = getIdentityMatchModifiers(player.archetype || "");
  goalsPerMatchBase *= matchMods.goalMult;
  assistsPerMatchBase *= matchMods.assistMult;

  const isLegendaryFinisher = (atts.finishing || 50) >= 95 || (currentAbility >= 92 && atts.finishing >= 88);
  
  // Calibrated elite scaling (prevents unrealistic 1.9x multiplier stacking)
  let legendaryBoost = 1.0;
  if (currentAbility >= 90) legendaryBoost *= 1.07;
  if (currentAbility >= 93) legendaryBoost *= 1.06;
  if (currentAbility >= 95) legendaryBoost *= 1.06;

  if (atts.finishing >= 90) goalsPerMatchBase *= 1.06;
  if (atts.finishing >= 95) goalsPerMatchBase *= 1.05;

  if (playmakerFactor >= 90) assistsPerMatchBase *= 1.04;
  if (playmakerFactor >= 95) assistsPerMatchBase *= 1.04;

  goalsPerMatchBase *= legendaryBoost;
  assistsPerMatchBase *= Math.min(1.06, legendaryBoost);

  const pUpper = (pos || "ST").toUpperCase();
  let maxGPM = 0.65;
  let maxAPM = 0.30;
  if (["ST", "CF", "STRIKER"].includes(pUpper)) {
    maxGPM = currentAbility >= 95 ? 1.45 : (currentAbility >= 90 || isLegendaryFinisher ? 1.25 : 0.92);
    maxAPM = currentAbility >= 95 ? 0.24 : (currentAbility >= 90 ? 0.19 : 0.15);
  } else if (["LW", "RW", "WING"].includes(pUpper)) {
    const isGoalscoringWinger = (atts.finishing || 50) >= 82;
    maxGPM = currentAbility >= 95 ? 1.15 : (currentAbility >= 90 || isGoalscoringWinger ? 0.90 : 0.50);
    maxAPM = currentAbility >= 95 ? 0.44 : ((atts.vision || 50) >= 90 ? 0.38 : 0.28);
  } else if (["CAM", "AM"].includes(pUpper)) {
    maxGPM = currentAbility >= 90 ? 0.65 : 0.45;
    maxAPM = currentAbility >= 95 ? 0.48 : ((atts.vision || 50) >= 90 ? 0.42 : 0.32);
  } else if (["LM", "RM", "CM"].includes(pUpper)) {
    maxGPM = 0.30;
    maxAPM = 0.28;
  } else if (["CDM", "DM"].includes(pUpper)) {
    maxGPM = 0.15;
    maxAPM = 0.18;
  } else if (["LB", "RB", "LWB", "RWB"].includes(pUpper)) {
    maxGPM = 0.08;
    maxAPM = 0.24;
  } else if (pUpper === "CB") {
    maxGPM = 0.05;
    maxAPM = 0.06;
  }

  const isGoatEligible =
    currentAbility >= 92 ||
    (isLegendaryFinisher && currentAbility >= 90);

  const isPrimeAge = (newState.age || 25) >= 22 && (newState.age || 25) <= 31;

  // Truly rare generational "God-Mode" season (~0.35% per prime year for 92+ OVR, ~0.7% for 95+)
  const godModeChance = currentAbility >= 95 ? 0.007 : 0.0035;
  const isGodModeSeason = isGoatEligible && isPrimeAge && Math.random() < godModeChance;

  if (isGodModeSeason) {
    maxGPM = Math.max(maxGPM, 1.15); // Rare iconic > 1.0 GPM ceiling
  }

  if (goalsPerMatchBase > maxGPM)
    goalsPerMatchBase = maxGPM + (goalsPerMatchBase - maxGPM) * 0.10;
  if (assistsPerMatchBase > maxAPM)
    assistsPerMatchBase = maxAPM + (assistsPerMatchBase - maxAPM) * 0.10;

  // Weak-foot shooting & finishing bonus
  const playerWeakFoot = player.weakFoot || 3;
  let weakFootBonus = 1.0;
  if (playerWeakFoot >= 5) {
    weakFootBonus = 1.08; // 5-Star Ambidextrous Mastery
  } else if (playerWeakFoot === 4) {
    weakFootBonus = 1.04;
  } else if (playerWeakFoot <= 2) {
    weakFootBonus = 0.94;
  }
  goalsPerMatchBase *= weakFootBonus;

  // Form Cycle Roll (Hot / Cold streak) - Realistic & Rare without altering base stats
  let seasonForm = 1.0;
  const seasonFormStreak = rollFormCycle(player, state, !!seasonRealInjury);
  let formRatingModifier = 1.0;

  if (seasonFormStreak) {
    formRatingModifier = seasonFormStreak.ratingModifier;
    seasonForm *= seasonFormStreak.conversionModifier;
    events.push(`${seasonFormStreak.badge} ${seasonFormStreak.name}: ${seasonFormStreak.description}`);
    newState.activeFormStreak = seasonFormStreak;
  } else {
    newState.activeFormStreak = null;
  }

  // Consistency-aware season form roll (eliminates wild 20 -> 60 -> 25 goal swings)
  const playerConsistency = player.hiddenAttributes.consistency || 75;
  const consistencyFactor = Math.min(1.0, Math.max(0.4, playerConsistency / 100));

  let seasonFormRoll = 1.0;
  const formRoll = Math.random();
  if (isGodModeSeason) {
    seasonFormRoll = 1.20 + Math.random() * 0.10;
    events.push(`🌟 LEGENDARY SEASON: Delivered a once-in-a-generation historic campaign!`);
  } else if (formRoll < (0.09 * (1.2 - consistencyFactor))) {
    // Inconsistent / poor form roll (rare for high consistency players)
    seasonFormRoll = 0.78 + Math.random() * 0.11;
    if (atts.composure && atts.composure < 70) seasonFormRoll -= 0.04;
    events.push(`Endured a difficult campaign struggling for consistent form.`);
  } else if (formRoll > (0.955 - (consistencyFactor * 0.03))) {
    // Purple patch (genuinely special, realistic ceiling)
    seasonFormRoll = 1.08 + Math.random() * 0.07;
    events.push(`Enjoyed a standout 'purple patch' of clinical form.`);
  } else {
    // Steady, reliable, balanced performance anchored to stats
    seasonFormRoll = 0.94 + Math.random() * 0.12;
  }
  seasonForm *= seasonFormRoll;

  const teamTier = leagueStd.divisionLevel;
  const teamReputation = state.club.reputation || 75;
  // Single source of truth for Team XI Average (matches sidebar, season intro, transfer market, and live standings)
  const teamAverageOvr = leagueStd.clubExpectedOvr;
  const leagueAverageOvr = leagueStd.leagueStrength;
  const mgrStyleLower = String(state.manager.style || "balanced").toLowerCase();

  const tactics: TacticalContext = {
    managerStyle: state.manager.style || "balanced",
    teamTier,
    teamReputation,
    teamAverageOvr,
    leagueAverageOvr,
    competitionTier: teamTier,
    competitionName: state.club.league || "Domestic League",
    leagueName: state.club.league || "Domestic League",
    currentYear,
    teammatePlaymaking: Math.min(92, Math.max(54, teamAverageOvr + (mgrStyleLower.includes("possession") ? 3 : 0))),
    teammateFinishing: Math.min(92, Math.max(54, teamAverageOvr + (mgrStyleLower.includes("attack") ? 3 : 0))),
    teammateDefending: Math.min(92, Math.max(54, teamAverageOvr + (mgrStyleLower.includes("defens") || mgrStyleLower.includes("pragmat") ? 4 : 0))),
  };

  const wholeMatchesPlayable = Math.floor(matchesPlayable);
  const layeredSeasonRes = wholeMatchesPlayable > 0
    ? simulateSeasonLayered(
        player,
        tactics,
        wholeMatchesPlayable,
        6,
      )
    : { goals: 0, assists: 0, matches: 0, averageRating: 6.0 };

  // Add organic tactical, form, and teammate conversion variance per season so stats differ naturally year-to-year
  const goalVariance = (0.82 + Math.random() * 0.34) * (0.90 + leagueProfile.goalMultiplier * 0.10);
  const assistVariance = (0.80 + Math.random() * 0.38) * (0.90 + leagueProfile.assistMultiplier * 0.10);

  const penSkill = atts.penalties || 60;
  const isStarterRole = playingTimeStatus.includes("Star") || playingTimeStatus.includes("Key") || playingTimeStatus.includes("Regular");
  const isAttackerPos = ["ST", "CF", "STRIKER", "LW", "RW", "WING", "CAM", "AM"].includes(pos);
  const isPenaltyTaker = wholeMatchesPlayable > 0 && isStarterRole && (
    (isAttackerPos && (penSkill >= 82 || (penSkill >= 76 && currentAbility >= teamAverageOvr + 3 && Math.random() < 0.25))) ||
    (["CM", "LM", "RM"].includes(pos) && penSkill >= 85 && Math.random() < 0.32) ||
    (["CB", "LB", "RB", "LWB", "RWB", "CDM", "DM"].includes(pos) && penSkill >= 89 && Math.random() < 0.20)
  );
  const matchScale = wholeMatchesPlayable > 0 ? Math.min(1.1, Math.max(0.15, wholeMatchesPlayable / 38)) : 0;
  const penaltyTakerBonus = isPenaltyTaker ? Math.round((Math.floor(Math.random() * 4) + (teamAverageOvr >= 80 ? 1 : 0)) * matchScale) : 0;

  let goals = wholeMatchesPlayable > 0 ? Math.max(0, Math.round(layeredSeasonRes.goals * seasonForm * goalVariance) + penaltyTakerBonus) : 0;
  let assists = wholeMatchesPlayable > 0 ? Math.max(0, Math.round(layeredSeasonRes.assists * seasonForm * assistVariance)) : 0;

  // Header bonus applied BEFORE soft caps so tall strikers can't bypass realistic season ceilings
  if ((pos === "CB" || pos === "ST" || pos === "CF") && ((player.height || 180) >= 188) && atts.heading > 75 && wholeMatchesPlayable > 15) {
    goals += Math.min(3, Math.round((atts.heading - 73) * 0.1));
  }

  if (isGodModeSeason && wholeMatchesPlayable > 0) {
    goals = Math.max(goals, Math.round(wholeMatchesPlayable * (0.86 + Math.random() * 0.22)));
  }

  // Enforce realistic positional goal scaling with smooth curves and seasonal jitter (never flat walls)
  const playerPos = (player.position || "ST").toUpperCase();
  const jArchUpper = (player.archetype || "").toUpperCase();
  const isWingerTypePos = ["LW", "RW", "LM", "RM", "WING"].includes(playerPos);
  const isAttackingMidPos = ["CAM", "AM"].includes(playerPos);
  const isCentralMidPos = ["CM", "DM", "CDM"].includes(playerPos);
  const isDefenderOrGkPos = ["CB", "LB", "RB", "LWB", "RWB", "FB", "GK"].includes(playerPos);
  const seasonGoalJitter = getRandomInt(-2, 3);

  if (isWingerTypePos) {
    const isEliteGoalWinger = ((atts.finishing || 60) >= 84 && (atts.positioning || 60) >= 84) || currentAbility >= 90;
    const wingerSoftCap = (isGodModeSeason ? 34 : isEliteGoalWinger ? 23 : 17) + seasonGoalJitter;
    if (goals > wingerSoftCap) {
      goals = wingerSoftCap + Math.round(Math.pow(goals - wingerSoftCap, 0.70) * 0.45);
    }
  } else if (isAttackingMidPos) {
    const isShadowStrikerCAM =
      jArchUpper.includes("SHADOW") ||
      jArchUpper.includes("SECOND STRIKER") ||
      ((atts.finishing || 60) >= 84 && (atts.positioning || 60) >= 84);
    const camSoftCap = Math.max(
      7,
      (isShadowStrikerCAM ? (currentAbility >= 90 ? 18 : 14) : (currentAbility >= 90 ? 14 : 10)) + seasonGoalJitter
    );
    if (goals > camSoftCap) {
      goals = camSoftCap + Math.round(Math.pow(goals - camSoftCap, 0.68) * 0.44);
    }
  } else if (isCentralMidPos) {
    const isGoalscoringCM = (atts.finishing || 60) >= 78 || (atts.longShots || 60) >= 80;
    const cmSoftCap = Math.max(4, (isGoalscoringCM ? (currentAbility >= 88 ? 12 : 9) : 6) + Math.floor(seasonGoalJitter * 0.6));
    if (goals > cmSoftCap) {
      goals = cmSoftCap + Math.round(Math.pow(goals - cmSoftCap, 0.66) * 0.42);
    }
  } else if (isDefenderOrGkPos) {
    if (playerPos === "GK") goals = 0;
    else if (goals > 6) goals = 2 + getRandomInt(0, 4);
  }

  // Smooth progressive taper for striker peak totals (standard elite seasons land around 21-29 league goals; rare legendary peaks can break 35-42+)
  if (["ST", "CF", "STRIKER"].includes(playerPos)) {
    const stSoftThreshold = isGodModeSeason
      ? 38 + seasonGoalJitter
      : (currentAbility >= 94 ? 30 : currentAbility >= 90 ? 26 : currentAbility >= 85 ? 22 : 17) + seasonGoalJitter;
    if (goals > stSoftThreshold) {
      goals = stSoftThreshold + Math.round(Math.pow(goals - stSoftThreshold, 0.68) * 0.42);
    }
  }

  const jIsPlaymakerArch =
    jArchUpper.includes("PLAYMAKER") ||
    jArchUpper.includes("MAESTRO") ||
    jArchUpper.includes("CREATOR") ||
    jArchUpper.includes("NUMBER 10") ||
    jArchUpper.includes("NO. 10") ||
    jArchUpper.includes("ARCHITECT") ||
    jArchUpper.includes("VISION");

  const isPoacherArch =
    jArchUpper.includes("POACHER") ||
    jArchUpper.includes("FINISHER") ||
    jArchUpper.includes("FOX IN THE BOX") ||
    jArchUpper.includes("GOAL MACHINE");

  const visionVal = atts.vision || 60;
  const passingVal = atts.passing || 60;
  const isEliteCreator = (visionVal >= 85 && passingVal >= 82) || (jIsPlaymakerArch && visionVal >= 82) || createScore >= 82;
  const isGodPlaymaker = visionVal >= 90 && (passingVal >= 85 || jIsPlaymakerArch || createScore >= 85);
  const isAlienPlaymaker = visionVal >= 94 && (passingVal >= 90 || createScore >= 88);

  const assistSeasonJitter = getRandomInt(-3, 4);
  let softAssistCap =
    (isAlienPlaymaker ? 19 : isGodPlaymaker ? 16 : isEliteCreator ? 13 : visionVal >= 80 ? 10 : 7) + assistSeasonJitter;

  if (["CAM", "AM"].includes(playerPos)) {
    softAssistCap += 3;
  } else if (["ST", "CF"].includes(playerPos)) {
    const isFalse9St =
      jArchUpper.includes("FALSE 9") ||
      jArchUpper.includes("PLAYMAKER") ||
      jArchUpper.includes("DEEP") ||
      (visionVal >= 88 && passingVal >= 84);
    const isRarePlaymakingOutlier =
      (isFalse9St || visionVal >= 86) && Math.random() < (visionVal >= 92 ? 0.08 : 0.05);

    if (isPoacherArch) {
      softAssistCap = getRandomInt(3, 6);
    } else if (isRarePlaymakingOutlier) {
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

  if (assists > softAssistCap) {
    const excessStMult = ["ST", "CF"].includes(playerPos) ? 0.35 : 0.52;
    assists = softAssistCap + Math.round(Math.pow(assists - softAssistCap, 0.68) * excessStMult);
  }

  let trophies: string[] = [];
  let wonLeague = false;
  let wonUcl = false;
  let wonWc = false;
  let leagueFinish = 5;
  let invinciblesCandidate = false;

  const clutchBonus = player.hiddenAttributes.clutchFactor / 1000;
  const leadershipBonus = player.hiddenAttributes.leadership / 1000;
  const bigMatchBonus = player.hiddenAttributes.bigMatchPerformance / 500;
  let managerTrophyBonus =
    state.manager.style === "mentality" || state.manager.style === "pragmatic"
      ? 0.06
      : 0;
  let managerUclBonus =
    state.manager.style === "clutch" || state.manager.style === "man_management"
      ? 0.1
      : 0;

  const activeClub = playedClub;
  const activeClubCanon = canonicalizeClubName(activeClub.name || "");
  const clubRep = activeClub.reputation || 75;
  const histLeagueSpec = getHistoricalLeagueSpec(activeClub.league, currentYear);
  const tier = histLeagueSpec.tier || getLeagueTier(activeClub.league);
  const isYouthLeague = isYouthLeagueName(activeClub.league);
  const isTopFlight = !isYouthLeague && tier === 1;
  const isReserveClub = isReserveOrBTeam(activeClubCanon);

  const prevSeasons = player.careerSeasons || [];
  let consecutiveClubTitles = 0;
  for (let idx = prevSeasons.length - 1; idx >= 0; idx--) {
    const ps = prevSeasons[idx];
    if (
      canonicalizeClubName(ps.club || "") === activeClubCanon &&
      (ps.trophies || []).some((t) => t.includes("Title"))
    ) {
      consecutiveClubTitles++;
    } else {
      break;
    }
  }

  const leagueRivalsRaw = eraClubs
    .filter(
      (c) =>
        isYouthLeagueName(c.league) === isYouthLeague &&
        getHistoricalLeagueSpec(c.league, currentYear).canonicalName === histLeagueSpec.canonicalName &&
        canonicalizeClubName(c.name).toLowerCase() !== activeClubCanon.toLowerCase() &&
        (!isTopFlight || !isReserveOrBTeam(c.name))
    )
    .sort((a, b) => (b.reputation || 75) - (a.reputation || 75));
  const targetTeamCount = histLeagueSpec.teamCount || 20;
  const leagueRivals = leagueRivalsRaw.slice(0, Math.max(5, targetTeamCount - 1));
  while (leagueRivals.length < Math.max(5, targetTeamCount - 1)) {
    const idx = leagueRivals.length + 1;
    leagueRivals.push({
      id: `rival_fill_${idx}`,
      name: `League Rival ${idx}`,
      league: activeClub.league,
      reputation: isTopFlight ? 74 : tier === 2 ? 68 : 63,
      tier: Math.min(4, tier + 1) as any,
    });
  }

  const expectedStarterOvr = teamAverageOvr;
  const availabilityFactor =
    isHalfSeason === "first"
      ? matchesPlayable >= 13 ? 1.0 : matchesPlayable >= 7 ? 0.64 : 0.24
      : matchesPlayable >= 26 ? 1.0 : matchesPlayable >= 14 ? 0.70 : 0.26;

  // Position-weighted production impact so superstars genuinely elevate their clubs (and passengers/poor form drag them down)
  const expectedContribPerGame =
    ["ST", "CF", "STRIKER"].includes(playerPos) ? 0.50
    : ["LW", "RW", "CAM", "AM"].includes(playerPos) ? 0.38
    : ["CM", "LM", "RM"].includes(playerPos) ? 0.22
    : 0.08;
  const actualContribPerGame = matchesPlayable > 0 ? (goals + assists) / matchesPlayable : expectedContribPerGame;
  const productionSwing =
    ["GK", "CB", "LB", "RB", "LWB", "RWB"].includes(playerPos)
      ? ((currentAbility - expectedStarterOvr) * 0.20 + (formFactor - 1.0) * 6.0)
      : ((actualContribPerGame - expectedContribPerGame) * 4.6);

  const playerCarryImpact = Math.max(
    -5.8,
    Math.min(
      8.0,
      ((currentAbility - expectedStarterOvr) * 0.28 + (formFactor - 1.0) * 6.8 + productionSwing * 0.62) *
        availabilityFactor
    )
  );
  const managerAndMentalityImpact = Math.min(
    2.1,
    managerTrophyBonus * 11 + (bigMatchBonus + leadershipBonus + clutchBonus) * 4.2
  );
  const defenseFatiguePenalty = Math.min(4.8, consecutiveClubTitles * 1.75);
  const playerClubSeasonScore =
    clubRep +
    playerCarryImpact +
    managerAndMentalityImpact -
    defenseFatiguePenalty +
    (Math.random() - 0.5) * 9.2 +
    (Math.random() - 0.5) * 4.8;

  let clubsAhead = 0;
  for (const rival of leagueRivals) {
    const rivalBaseRep = rival.reputation || (isTopFlight ? 75 : 68);
    const rivalPeakSurge =
      rivalBaseRep >= 85 && Math.random() < 0.24
        ? 1.5 + Math.random() * 2.8
        : rivalBaseRep >= 78 && Math.random() < 0.12
          ? 1.2 + Math.random() * 2.2
          : 0;
    const rivalSeasonScore =
      rivalBaseRep +
      rivalPeakSurge +
      (Math.random() - 0.5) * 9.2 +
      (Math.random() - 0.5) * 4.8;
    if (rivalSeasonScore > playerClubSeasonScore) {
      clubsAhead++;
    }
  }

  const simulatedFinish = Math.max(1, Math.min(targetTeamCount, clubsAhead + 1));

  if (isHalfSeason === "first") {
    leagueFinish = simulatedFinish;
  } else {
    const prevHalfEntry =
      isHalfSeason === "second" && state.careerSeasons && state.careerSeasons.length > 0
        ? state.careerSeasons[state.careerSeasons.length - 1]
        : null;
    if (
      prevHalfEntry &&
      prevHalfEntry.year === currentYear &&
      typeof prevHalfEntry.leagueFinish === "number" &&
      canonicalizeClubName(prevHalfEntry.club || "").toLowerCase() === activeClubCanon.toLowerCase()
    ) {
      const halfRank = Math.max(1, Math.min(targetTeamCount, prevHalfEntry.leagueFinish));
      const maxSwing = Math.max(4, Math.round(targetTeamCount * 0.25));
      const formNudge = (1.0 - formFactor) * 4.5 - playerCarryImpact * 0.5;
      const blended = Math.round(halfRank * 0.45 + simulatedFinish * 0.55 + formNudge * 0.35);
      leagueFinish = Math.max(
        1,
        Math.min(
          targetTeamCount,
          Math.max(halfRank - maxSwing, Math.min(halfRank + maxSwing, blended))
        )
      );
    } else {
      leagueFinish = simulatedFinish;
    }

    if (leagueFinish === 1) {
      trophies.push(activeClub.league + " Title");
      wonLeague = true;
      if (
        isTopFlight &&
        !isYouthLeague &&
        !isReserveClub &&
        playerClubSeasonScore >= clubRep + 1.8 &&
        Math.random() < (clubRep >= 90 ? 0.08 : 0.04)
      ) {
        invinciblesCandidate = true;
      }
    }

    // Continental competitions (strict qualification from actual prior-season results or Season-1 league standing rank)
    const contSpec = getContinentalTrophySpecForLeague(activeClub.league, currentYear);
    const prevClubSeason =
      prevSeasons.length > 0 && canonicalizeClubName(prevSeasons[prevSeasons.length - 1].club || "") === activeClubCanon
        ? prevSeasons[prevSeasons.length - 1]
        : null;
    const prevFinish = prevClubSeason?.leagueFinish;
    const prevWonTopCont = (prevClubSeason?.trophies || []).some(
      (t) =>
        /champions league|european cup|european champion clubs|libertadores|concacaf champions|afc champions|asian club|african cup|caf champions/i.test(
          t
        ) && !/two/i.test(t)
    );
    const prevWonSecCont = (prevClubSeason?.trophies || []).some((t) =>
      /europa league|uefa cup|fairs cup|cup winners|sudamericana|afc cup|champions league two|caf cup|caf confederation/i.test(
        t
      )
    );
    const prevDomesticCupName = getCupNameForLeague(activeClub.league, currentYear - 1).toLowerCase();
    const prevWonDomCup = (prevClubSeason?.trophies || []).some((t) => {
      const tl = t.toLowerCase();
      if (tl === prevDomesticCupName) return true;
      return (
        /cup|copa|pokal|coupe|taça|beker/i.test(t) &&
        !/super|world|intercontinental|champions|europa|conference|libertadores|sudamericana|league cup|carabao|carling|milk|littlewoods|rumbelows|coca-cola|worthington|capital one|coupe de la ligue|ligapokal|copa de la liga|taça da liga|shield|trophée|campeón|campeones/i.test(
          t
        )
      );
    });

    const uclQualSpots = !isTopFlight
      ? 0
      : Math.max(1, histLeagueSpec.uclSpots ?? (currentYear < 1997 ? 1 : currentYear < 1999 ? 3 : 4));
    const uelQualCutoff = uclQualSpots + Math.max(1, Math.min(2, uclQualSpots));
    const ueclQualCutoff = uelQualCutoff + 1;

    let contQualTier: "TOP" | "SECONDARY" | "TERTIARY" | "NONE" = "NONE";
    if (isTopFlight && !isYouthLeague && !isReserveClub) {
      if (prevClubSeason) {
        if (prevWonTopCont || (prevWonSecCont && currentYear >= 2015) || (prevFinish && prevFinish <= uclQualSpots)) {
          contQualTier = "TOP";
        } else if ((prevFinish && prevFinish <= uelQualCutoff) || prevWonDomCup) {
          contQualTier = "SECONDARY";
        } else if (prevFinish && prevFinish <= ueclQualCutoff && contSpec.tertiaryStarted) {
          contQualTier = "TERTIARY";
        }
      } else {
        // Season 1 fallback: rank player's club within its own domestic top-flight hierarchy
        const higherRepRivals = leagueRivals.filter((r) => (r.reputation || 75) > clubRep).length;
        const estimatedStartRank = higherRepRivals + 1;
        if (estimatedStartRank <= uclQualSpots || clubRep >= 86) contQualTier = "TOP";
        else if (estimatedStartRank <= uelQualCutoff || clubRep >= 80) contQualTier = "SECONDARY";
        else if (estimatedStartRank <= ueclQualCutoff && contSpec.tertiaryStarted) contQualTier = "TERTIARY";
      }
    }

    const carryTrophyBoost = Math.max(-0.035, Math.min(0.055, playerCarryImpact * 0.0075));

    if (contSpec.topStarted && contSpec.topName && contQualTier === "TOP") {
      let uclChance = clubRep >= 94 ? 0.12 : clubRep >= 90 ? 0.085 : clubRep >= 86 ? 0.045 : 0.018;
      if (matchesPlayable >= 22 && currentAbility >= 93) uclChance += 0.035;
      else if (matchesPlayable >= 22 && currentAbility >= 89) uclChance += 0.02;
      if (formFactor >= 1.09) uclChance += 0.015;
      uclChance += carryTrophyBoost + clutchBonus * 0.10 + bigMatchBonus * 0.06 + managerUclBonus * 0.16;
      if (prevWonTopCont) uclChance *= 0.72; // Defending UCL is historically rare
      uclChance = Math.max(0.012, Math.min(0.24, uclChance));

      if (Math.random() < uclChance) {
        trophies.push(contSpec.topName);
        wonUcl = true;
      }
    } else if (contSpec.secondaryStarted && contSpec.secondaryName && contQualTier === "SECONDARY" && !wonLeague) {
      let uelChance = clubRep >= 86 ? 0.095 : clubRep >= 81 ? 0.065 : 0.035;
      if (matchesPlayable >= 22 && currentAbility >= 86) uelChance += 0.02;
      uelChance += carryTrophyBoost * 0.8 + clutchBonus * 0.09 + managerUclBonus * 0.12;
      if (Math.random() < Math.max(0.01, Math.min(0.18, uelChance))) {
        trophies.push(contSpec.secondaryName);
      }
    } else if (contSpec.tertiaryStarted && contSpec.tertiaryName && contQualTier === "TERTIARY" && !wonLeague) {
      const ueclChance = Math.max(0.015, Math.min(0.16, (clubRep >= 80 ? 0.085 : 0.05) + carryTrophyBoost * 0.7 + clutchBonus * 0.08));
      if (Math.random() < ueclChance) {
        trophies.push(contSpec.tertiaryName);
      }
    }

    // Domestic Cup chance & authentic era cup name (all senior tiers, excluding youth/reserve teams)
    const domesticCupName = getCupNameForLeague(activeClub.league, currentYear);
    let wonDomesticCup = false;
    if (!isYouthLeague && !isReserveClub) {
      let cupChance = 0.006;
      if (isTopFlight) {
        cupChance = clubRep >= 92 ? 0.115 : clubRep >= 86 ? 0.08 : clubRep >= 80 ? 0.045 : 0.022;
        if (currentAbility >= 90 && matchesPlayable >= 22) cupChance += 0.018;
        cupChance = Math.max(0.008, Math.min(0.20, cupChance + carryTrophyBoost * 0.65 + clutchBonus * 0.06 + managerTrophyBonus * 0.16));
      } else if (tier === 2) {
        cupChance = Math.max(0.006, Math.min(0.04, 0.018 + carryTrophyBoost * 0.25 + clutchBonus * 0.04));
      } else if (tier === 3) {
        cupChance = Math.min(0.015, 0.008 + clutchBonus * 0.02);
      }

      if (Math.random() < cupChance) {
        trophies.push(domesticCupName);
        wonDomesticCup = true;
      }

      // Cup Winners' Cup (UEFA 1960-99, CAF 1975-03, AFC 1990-02, CONCACAF 1991-98) for domestic cup holders not winning top continental trophy
      if (
        prevWonDomCup &&
        contSpec.cupWinnersStarted &&
        contSpec.cupWinnersName &&
        contQualTier !== "TOP" &&
        !wonUcl &&
        isTopFlight &&
        Math.random() < 0.09 + clutchBonus * 0.05
      ) {
        if (!trophies.includes(contSpec.cupWinnersName)) {
          trophies.push(contSpec.cupWinnersName);
        }
      }

      // Secondary League Cup (Carabao Cup / EFL Cup, Scottish League Cup, Taça da Liga, J.League Cup, Coupe de la Ligue, etc.)
      const leagueCupName = getLeagueCupNameForLeague(activeClub.league, currentYear);
      const isLeagueCupEligible =
        Boolean(leagueCupName) &&
        (tier === 1 || (tier <= 4 && /england|united kingdom/i.test(histLeagueSpec.country || "")) || tier === 2);
      if (isLeagueCupEligible && leagueCupName && matchesPlayable >= 8) {
        const lCupChance =
          tier === 1
            ? Math.min(0.15, (clubRep >= 90 ? 0.105 : clubRep >= 84 ? 0.075 : 0.035) + clutchBonus * 0.05 + managerTrophyBonus * 0.08)
            : tier === 2
            ? 0.018
            : 0.005;
        if (Math.random() < lCupChance && !trophies.includes(leagueCupName)) {
          trophies.push(leagueCupName);
        }
      }

      // Domestic Super Cup (Community Shield, Supercopa de España, Supercoppa Italiana, DFL-Supercup, Trophée des Champions, etc.)
      const domesticSuperCupName = getSuperCupNameForLeague(activeClub.league, currentYear);
      const fourTeamSuperCupEligible =
        Boolean(prevFinish && prevFinish <= 2) &&
        ((/supercopa de españa/i.test(domesticSuperCupName || "") && currentYear >= 2020) ||
          (/supercoppa italiana/i.test(domesticSuperCupName || "") && currentYear >= 2023) ||
          (/saudi super cup/i.test(domesticSuperCupName || "") && currentYear >= 2022) ||
          (/egyptian super cup/i.test(domesticSuperCupName || "") && currentYear >= 2023));
      const qualifiedForDomesticSuperCup =
        isTopFlight &&
        Boolean(domesticSuperCupName) &&
        (wonLeague || wonDomesticCup || prevWonDomCup || Boolean(prevClubSeason?.trophies?.some((t) => /title/i.test(t))) || fourTeamSuperCupEligible);

      if (domesticSuperCupName && qualifiedForDomesticSuperCup) {
        const superProb = wonLeague && wonDomesticCup ? 0.64 : 0.45 + clutchBonus * 0.10 + bigMatchBonus * 0.05;
        if (Math.random() < superProb && !trophies.includes(domesticSuperCupName)) {
          trophies.push(domesticSuperCupName);
        }
      }

      // Continental Super Cup & Intercontinental Cup / FIFA Club World Cup
      if (wonUcl && contSpec.superCupStarted && contSpec.superCupName) {
        if (Math.random() < 0.68 && !trophies.includes(contSpec.superCupName)) {
          trophies.push(contSpec.superCupName);
        }
      } else if (
        contSpec.secondaryStarted &&
        contSpec.secondaryName &&
        trophies.includes(contSpec.secondaryName) &&
        contSpec.superCupStarted &&
        contSpec.superCupName
      ) {
        if (Math.random() < 0.34 && !trophies.includes(contSpec.superCupName)) {
          trophies.push(contSpec.superCupName);
        }
      }

      if (wonUcl && currentYear >= 1960 && Math.random() < 0.72) {
        const globalClubCupName =
          currentYear === 2000 || currentYear >= 2005
            ? "FIFA Club World Cup"
            : "Intercontinental Cup";
        if (!trophies.includes(globalClubCupName)) {
          trophies.push(globalClubCupName);
        }
      }
    }

    // Evolve rival world leagues & pyramids across the globe each completed season
    if (!options?.deferWorldEvolution) {
      evolveWorldLeaguesForSeason(currentYear, eraClubs, histLeagueSpec.canonicalName);
    }
  }

  let activeTournament = undefined;
  let fallbackSimulatedTournament = undefined;
  if (isHalfSeason !== "first" && isTournamentYear(currentYear, player.nation)) {
    const nationOvr = NATIONS[player.nation]?.ovr || 70;
    const isDeserving = currentAbility >= (nationOvr - 12) || (goals + assists >= 8 && matchesPlayable > 10) || currentAbility >= 70;

    if (isDeserving) {
      activeTournament = initTournament(currentYear, player.nation, currentAbility, {
        includeQualifiers: true,
        playerForm: formFactor,
        playerClutch: player.hiddenAttributes?.clutchFactor || 50,
      });
      if (activeTournament) {
        const playerSimContext = {
          form: formFactor,
          clutch: player.hiddenAttributes?.clutchFactor || 50,
          attributes: player.attributes,
        };
        if (skipTournamentSimulation) {
          newState.activeTournament = activeTournament;
          fallbackSimulatedTournament = simulateFullTournament(
            JSON.parse(JSON.stringify(activeTournament)),
            currentAbility,
            player.position || "ST",
            player.name || "You",
            playerSimContext
          );
        } else {
          activeTournament = simulateFullTournament(
            activeTournament,
            currentAbility,
            player.position || "ST",
            player.name || "You",
            playerSimContext
          );
          if (activeTournament.winner === player.nation) {
            trophies.push(activeTournament.type);
            if (activeTournament.type === "World Cup") wonWc = true;
          } else if (activeTournament.didQualify === false) {
            events.push(`${player.nation} narrowly failed to qualify for the ${activeTournament.year} ${activeTournament.type}.`);
          }
          newState.activeTournament = activeTournament;
        }
      } else {
        newState.activeTournament = undefined;
      }
    } else {
      events.push(`Omitted from the ${player.nation} squad for the summer tournament due to inconsistent performances.`);
      newState.activeTournament = undefined;
    }
  } else {
    newState.activeTournament = undefined;
  }


  const isMidfielder = ["CM", "CAM", "RM", "LM", "AM", "CDM", "DM"].includes(
    player.position || "",
  );
  const isDefenderOrGK = ["GK", "CB", "LB", "RB", "LWB", "RWB"].includes(
    player.position || "",
  );
  const isWingerOrST = ["ST", "CF", "STRIKER", "RW", "LW"].includes(
    player.position || "",
  );

  // Calculate clean sheets realistically
  let cleanSheets = 0;
  const gkAbility = (atts.gkReflexes + atts.gkHandling + atts.gkPositioning + atts.gkDiving) / 4 || currentAbility;
  const heightVal = player.height || 180;

  if (
    ["GK", "CB", "LB", "RB", "LWB", "RWB", "CDM", "DM"].includes(
      player.position || "",
    )
  ) {
    let eraCsFactor = 1.0;
    if (currentYear < 1980) eraCsFactor = 1.12;
    else if (currentYear >= 2010) eraCsFactor = 0.90;

    const heightDefBonus = (heightVal >= 188) ? 0.03 : 0;
    let baseCsFactor =
      (0.16 +
        (defendScore / 100) * 0.22 +
        ((100 - state.club.tier * 12) / 100) * 0.14 +
        heightDefBonus) *
      eraCsFactor;

    if (player.position === "GK") {
      baseCsFactor =
        (0.20 +
          (gkAbility / 100) * 0.26 +
          ((100 - state.club.tier * 12) / 100) * 0.12 +
          (heightVal >= 190 ? 0.04 : 0)) *
        eraCsFactor;
    }

    // Apply dynamic positioning/defending low attribute penalties to clean sheets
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
      if (atts.gkPositioning < 65)
        gkLowCsMult *= Math.pow(atts.gkPositioning / 65, 3.0);
      if (atts.gkReflexes < 65)
        gkLowCsMult *= Math.pow(atts.gkReflexes / 65, 2.0);
      baseCsFactor *= gkLowCsMult;
    }

    cleanSheets = Math.floor(matchesPlayable * baseCsFactor * formFactor);
  } else if (isMidfielder) {
    let baseCsFactor = 0.08 + ((100 - state.club.tier * 12) / 100) * 0.08;
    cleanSheets = Math.floor(matchesPlayable * baseCsFactor * formFactor);
  }

  // Apply ratings penalty to clean sheets for low rated GKs, defenders, midfielders, and DMs
  if (currentAbility < 78) {
    cleanSheets = Math.floor(cleanSheets * Math.pow(currentAbility / 78, 2.5));
  }
  // Enforce logical invariant: clean sheets can never exceed appearances or be negative
  cleanSheets = Math.max(0, Math.min(Math.floor(matchesPlayable), cleanSheets));

  // Apply realistic header bonus already folded before soft caps; nothing added post-cap

  // Fullback assist boost (Only for truly elite crossers/passers)
  if (["LB", "RB", "LWB", "RWB"].includes(pos) && matchesPlayable > 15) {
    const fullbackCrossQuality = ((atts.crossing || 60) * 0.6 + (atts.passing || 60) * 0.4);
    if (fullbackCrossQuality >= 86 && currentAbility >= 85) {
      const fbAssists = Math.min(3, Math.round((fullbackCrossQuality - 85) * 0.08 + Math.random() * 0.8));
      assists = Math.min(13, assists + fbAssists);
    }
  }

  // 1. Calculate averageRating calibrated to realistic Sofascore/WhoScored season averages
  const baseRating = 6.22;
  const abilityFactor = ((currentAbility - 65) / 100) * 1.15;
  const goalFactor = matchesPlayable > 0 ? (goals / matchesPlayable) * 0.72 : 0;
  const assistFactor =
    matchesPlayable > 0 ? (assists / matchesPlayable) * 0.55 : 0;
  const teamSuccessFactor = (wonLeague ? 0.06 : 0) + (wonUcl ? 0.08 : 0);
  const ratingVariance = Math.random() * 0.16 - 0.08;

  let averageRating =
    baseRating +
    abilityFactor +
    goalFactor +
    assistFactor +
    teamSuccessFactor +
    ratingVariance;

  if (isDefenderOrGK) {
    averageRating +=
      0.18 +
      (currentAbility / 100) * 0.12 +
      (cleanSheets / (matchesPlayable || 1)) * 0.35;
  }

  if (
    player.archetype === "Playmaker" ||
    player.archetype === "Defensive Maestro" ||
    player.archetype === "Engine"
  ) {
    averageRating += 0.06;
  }

  const matchModsForRating = getIdentityMatchModifiers(player.archetype || "");
  averageRating += matchModsForRating.ratingBonus * 0.6;

  if (isHardMode) averageRating -= 0.28;

  if (currentAbility >= 95) {
    if (averageRating > 8.25) averageRating = 8.25 + (averageRating - 8.25) * 0.15;
    if (averageRating > 8.65) averageRating = 8.65;
  } else if (currentAbility >= 90) {
    if (averageRating > 8.05) averageRating = 8.05 + (averageRating - 8.05) * 0.15;
    if (averageRating > 8.35) averageRating = 8.35;
  } else {
    if (averageRating > 7.80) averageRating = 7.80 + (averageRating - 7.80) * 0.15;
    if (averageRating > 8.05) averageRating = 8.05;
  }
  if (averageRating < 6.0) averageRating = 6.0;

  if (currentAbility < 72) {
    const ratingDeficit = (72 - currentAbility) * 0.03;
    averageRating = Math.max(5.75, averageRating - ratingDeficit);
  }

  // Realism: Rating adjustment for playing out of depth or dominating lower levels
  if (ovrDeficit > 5) {
    // Playing above skill level at a top club produces lower match ratings against top competition
    const difficultyPenalty = Math.min(1.0, (ovrDeficit - 5) * 0.04);
    averageRating = Math.max(5.4, averageRating - difficultyPenalty);
  } else if (ovrDeficit < -8) {
    // Dominating lower tier / smaller clubs produces standout match ratings
    const dominanceBonus = Math.min(0.45, (-8 - ovrDeficit) * 0.025);
    averageRating = Math.min(8.35, averageRating + dominanceBonus);
  }

  if (invinciblesCandidate && averageRating >= 7.55) {
    trophies.push("Invincibles");
    events.push("Invincibles Season: Completed the entire league campaign undefeated!");
  }

  // Calculate defensive estimations realistic per match
  const tacklesPerMatch = ((atts.tackling ?? 60) / 100) * 2.8 + ((atts.aggression ?? 60) / 100) * 0.8 + (["CB", "LB", "RB", "CDM"].includes(pos) ? 0.6 : 0.2);
  const interceptsPerMatch = ((atts.defensiveAwareness ?? 60) / 100) * 2.4 + ((atts.interceptions ?? 60) / 100) * 0.8;

  const estimatedTackles = Math.round(matchesPlayable * tacklesPerMatch * formFactor);
  const estimatedInterceptions = Math.round(matchesPlayable * interceptsPerMatch * formFactor);

  const chancesPerMatch = ((atts.vision ?? 60) / 100) * 2.2 + ((atts.passing ?? (atts as Record<string, number | undefined>).shortPassing ?? 65) / 100) * 1.0 + (["CAM", "AM", "CM"].includes(pos) ? 0.6 : player.archetype === "Playmaker" ? 0.8 : 0.2);
  const chancesCreated = Math.round(matchesPlayable * chancesPerMatch * formFactor);
  const keyPasses = Math.round(chancesCreated * 0.80);
  const creativityRating = Math.round((createScore / 100) * 100);

  // GK save percentage
  const heightGkBonus = (heightVal >= 190) ? 2.5 : (heightVal < 183 ? -2.0 : 0);
  let baseSavePct = 70 + (gkAbility - 75) * 0.48 + (formFactor - 1) * 12 + heightGkBonus + (Math.random() * 6 - 3);
  if (currentAbility < 70) baseSavePct *= Math.pow(currentAbility / 70, 1.5);
  const savePercentage =
    player.position === "GK"
      ? Math.min(92, Math.max(55, Math.round(baseSavePct)))
      : 0;

  // If it's the second half season, we should evaluate awards using COMBINED stats
  let evalGoals = goals;
  let evalAssists = assists;
  let evalMatches = Math.floor(matchesPlayable);
  let evalCleanSheets = cleanSheets;
  let evalAvgRating = averageRating;

  if (isHalfSeason === 'second' && newState.careerSeasons.length > 0) {
    const firstHalf = newState.careerSeasons[newState.careerSeasons.length - 1];
    evalGoals += firstHalf.goals;
    evalAssists += firstHalf.assists;
    evalMatches += firstHalf.matches;
    evalCleanSheets += firstHalf.cleanSheets;
    evalAvgRating = Number(((firstHalf.averageRating * firstHalf.matches + averageRating * matchesPlayable) / Math.max(1, firstHalf.matches + matchesPlayable)).toFixed(2));
  }

  // Compute international stats at full season end before constructing playerCandidate so World Cup & Continental stats feed into Ballon d'Or!
  const intStats =
    isHalfSeason === "first"
      ? { matches: 0, goals: 0, assists: 0 }
      : simulateInternationalSeason(
          currentAbility,
          currentYear,
          player.nation,
          player.position || "CM",
          player.attributes,
        );
  if (isHalfSeason !== "first" && activeTournament && !skipTournamentSimulation) {
    intStats.matches += activeTournament.playerStats.matches;
    intStats.goals += activeTournament.playerStats.goals;
    intStats.assists += activeTournament.playerStats.assists;
    if (activeTournament.winner === player.nation) {
      wonWc = true;
    }
  }

  const evalLeagueMatches = Math.min(
    leagueProfile.baseMatches,
    Math.max(1, Math.round(evalMatches * 0.80))
  );
  const evalLeagueGoals = Math.min(
    evalGoals,
    Math.max(0, Math.round(evalGoals * Math.min(0.86, (evalLeagueMatches / Math.max(1, evalMatches)) * 1.07)))
  );

  // Construct Player Candidate
  const playerCandidate: AwardCandidate = {
    name: player.name,
    isPlayer: true,
    nation: player.nation,
    club: state.club.name,
    trophies: [...trophies],
    position: player.position || "ST",
    age,
    currentAbility,
    ratingValue: currentAbility,
    goals: evalGoals,
    assists: evalAssists,
    cleanSheets: evalCleanSheets,
    matches: evalMatches,
    minutesPerGoal: evalGoals > 0 ? (evalMatches * 90) / evalGoals : 9999,
    averageRating: evalAvgRating,
    consistency: player.hiddenAttributes?.consistency ?? 75,
    injuryRisk: player.hiddenAttributes?.injuryRisk ?? 30,
    clutchFactor: player.hiddenAttributes?.clutchFactor ?? 75,
    bigMatchPerformance: player.hiddenAttributes?.bigMatchPerformance ?? 75,
    reputation: state.reputation ?? 50,
    wonLeague,
    wonUcl,
    wonWc,
    clubLeague: state.club.league,
    clubTier: state.club.tier,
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
    leagueGoals: evalLeagueGoals,
  };

  let individualAwards: string[] = [];
  let ballonDorRanking: {
    name: string;
    points: number;
    club?: string;
    league?: string;
    position?: string;
    goals?: number;
    assists?: number;
    cleanSheets?: number;
    keyPasses?: number;
    saves?: number;
    savePercentage?: number;
    tackles?: number;
    interceptions?: number;
    matches?: number;
    averageRating?: number;
    trophies?: string[];
    isPlayer?: boolean;
  }[] = [];

  const isAttackingPos = ["ST", "CF", "SS", "LW", "RW", "CAM", "AM", "LM", "RM", "CM"].includes(pos);
  let domesticGoldenBootWinner = "";

  // Individual awards are ONLY evaluated at full season end, not during mid-season (January)
  if (isHalfSeason !== 'first') {
    // 1. Golden Boot Evaluator (Domestic League Top Scorer - calibrated by league length, scoring profile, & era)
    if (isAttackingPos && evalLeagueGoals >= 15) {
      const topRivals = getTopRivalsForYear(currentYear, player.name, 5);
      const prevGbs = (state.careerSeasons || []).filter((s) => (s.individualAwards || []).some((a) => a.includes("Golden Boot"))).length;

      const gbCandidates = generateCalibratedGoldenBootCandidates({
        playerName: player.name,
        playerGoals: evalLeagueGoals,
        playerMatches: evalLeagueMatches,
        playerAvgRating: evalAvgRating,
        leagueName: state.club?.league,
        year: currentYear,
        baseLeagueMatches: leagueProfile.baseMatches,
        prevGoldenBoots: prevGbs,
        rivals: topRivals,
      });
      const gbRes = evaluateGoldenBoot(gbCandidates);
      domesticGoldenBootWinner = gbRes.winner.name;
      const wonDomesticGoldenBoot = gbRes.winner.name === player.name;
      if (wonDomesticGoldenBoot) {
        individualAwards.push(`${state.club.league} Golden Boot`);
      }

      // 1B. European Golden Shoe Evaluator (Inaugurated 1968 - official UEFA 2.0x / 1.5x / 1.0x league weights)
      if (currentYear >= 1968 && wonDomesticGoldenBoot && evalLeagueGoals >= 18) {
        const egRes = evaluateEuropeanGoldenShoe(
          {
            name: player.name,
            goals: evalLeagueGoals,
            leagueName: state.club?.league || "Premier League",
            matches: evalLeagueMatches,
          },
          currentYear
        );
        if (egRes.winner.name === player.name) {
          individualAwards.push("European Golden Shoe");
        }
      }
    }

  // 2. Ballon d'Or (Inaugurated 1956; enforces 1956-1994 Euro-only, 1995-2006 Europe-based, 2007+ Global)
  let wonBdo = false;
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
    const hasPriorGoldenBoy = Boolean(
      state.wonGoldenBoy ||
        state.careerSeasons?.some((s) =>
          s.individualAwards?.includes("Golden Boy"),
        ),
    );
    if (currentYear >= 2003 && !hasPriorGoldenBoy) {
      const { winner: gbStar } = evaluateGoldenBoy(
        playerCandidate,
        currentYear,
        potVal,
        hasPriorGoldenBoy,
      );
      if (gbStar.name === player.name) {
        individualAwards.push("Golden Boy");
        newState.wonGoldenBoy = true;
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
    if (state.club.league === "Premier League")
      individualAwards.push("Premier League Player of the Season");
    else if (state.club.league === "La Liga")
      individualAwards.push("La Liga Player of the Season");
    else if (state.club.league === "Serie A")
      individualAwards.push("Serie A MVP");
    else if (state.club.league === "Bundesliga")
      individualAwards.push("Bundesliga Player of the Season");
    else if (state.club.league === "Ligue 1")
      individualAwards.push("Ligue 1 Player of the Season");
    else individualAwards.push(state.club.league + " Player of the Season");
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
    individualAwards.push(`${state.club.league} Team of the Season`);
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
    state.club.tier === 1 &&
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
  if (
    averageRating > 7.55 &&
    currentAbility > 82 &&
    matchesPlayable >= 25 &&
    state.club.tier <= 2
  ) {
    const isTopLeague = [
      "Premier League",
      "La Liga",
      "Serie A",
      "Bundesliga",
      "Ligue 1",
      "Primeira Liga",
    ].includes(state.club.league);
    if (isTopLeague || wonWc || wonBdo || currentAbility > 90) {
      if (Math.random() < 0.5 + (wonBdo ? 0.5 : 0)) {
        individualAwards.push("World XI");
      }
    }
  }

  // 6B. Realistic FIFA Puskás Award (2009+, Attribute & Trait Weighted with Wonder-Goal Dossier)
  const puskasEval = evaluatePuskasAward(
    playerCandidate,
    currentYear,
    atts as any,
    player.traits,
  );
  if (puskasEval.won && puskasEval.goalDetails) {
    individualAwards.push("Puskas Award");
    (playerCandidate as any)._puskasGoalDetails = puskasEval.goalDetails;
    events.push(
      `🚀 PUSKÁS AWARD GOAL OF THE YEAR: Won the FIFA Puskás Award for a ${puskasEval.goalDetails.technique} (${puskasEval.goalDetails.distance}) vs ${puskasEval.goalDetails.opponent} in the ${puskasEval.goalDetails.minute}th minute!`,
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

  // 9. Playmaker Awards (Domestic Playmaker + IFFHS World's Best Playmaker 2006+)
  const isPureStrikerPos = ["ST", "CF"].includes(player.position || "");
  const minPlaymakerAssists = isPureStrikerPos ? 15 : 10;
  if (
    (isMidfielder ||
      ["CAM", "LW", "RW", "LM", "RM", "CF", "ST"].includes(
        player.position || "",
      )) &&
    evalAssists >= minPlaymakerAssists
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
    (evalAssists + (intStats.assists || 0)) >= minIffhsPlaymakerAssists &&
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
  if (currentYear >= 1991 && (evalGoals + (intStats.goals || 0)) >= 32 * eraGoalsMult) {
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
    const wcAssists = Math.max(
      0,
      intStats.assists || Math.floor(assists * 0.12 + Math.random() * 2),
    );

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
        { name: "Rival Star C", goals: 6, assists: 1, minutes: 630 },
      ];
      const wcBootRes = evaluateWorldCupGoldenBoot(wcBootCandidates);
      if (wcBootRes.winner.name === player.name) {
        individualAwards.push("World Cup Golden Boot");
      }
    }
  }
}

  const synergyScore =
    50 +
    (state.manager.style === "playmaking" && assists > 10 ? +25 : 0) +
    (state.manager.style === "attacking" && attackScore > 85 ? +25 : 0) +
    ((state.manager.style === "pragmatic" ||
      state.manager.style === "defensive") &&
    player.archetype === "Flair"
      ? -35
      : 0);

  const bdoRank =
    ballonDorRanking.length > 0
      ? ballonDorRanking.findIndex((r) => r.name === player.name) + 1
      : 0;

  const story = generateStory({
    isDebut: state.careerSeasons.length === 0,
    transferred: false,
    club: state.club.name,
    manager: state.manager.name,
    managerChanged: false,
    nation: player.nation,
    wonUcl,
    wonWc,
    wonLeague,
    individualAwards,
    bdoRank,
    clutchBonus,
    leadershipBonus,
    injury: events.includes("Major Injury (-Matches)"),
    goals,
    assists,
    averageRating,
    age,
    managerSynergyScore: Math.min(100, Math.max(0, synergyScore)),
  });

  // Calculate detailed performance indicators based on core skills

  let dribblesPerMatch = (dribbleScore / 100) * posMod.dribblesMult * 1.6;
  dribblesPerMatch *= ageModifier > 1 ? 1 : Math.max(0.4, ageModifier);
  dribblesPerMatch *= formFactor;

  if (player.traits && player.traits.includes("Technical Dribbler")) {
    dribblesPerMatch *= 1.25;
  }


  // Penalty if dribbling or ball control is extremely low
  let dribblesLowAttrMult = 1.0;
  if ((atts.dribbling || 70) < 65) {
    dribblesLowAttrMult *= Math.pow((atts.dribbling || 70) / 65, 3.0);
  }
  if ((atts.ballControl || 70) < 65) {
    dribblesLowAttrMult *= Math.pow((atts.ballControl || 70) / 65, 2.0);
  }
  dribblesPerMatch *= dribblesLowAttrMult;

  // Apply rating penalty to dribbles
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

  const passingAttr = atts.passing ?? (atts as Record<string, number | undefined>).shortPassing ?? 65;
  const visionAttr = atts.vision ?? 60;
  const tacklingAttr = atts.tackling ?? 60;
  const defAwareAttr = atts.defensiveAwareness ?? 60;

  // Adjust passing floor dynamically for extremely bad passers
  if (passingAttr < 55) {
    minPassAcc = Math.max(30, 55 - (55 - passingAttr) * 0.7);
  }

  const passingQuality =
    passingAttr * 0.7 + (atts.ballControl || passingAttr) * 0.3;
  const visionRiskFactor = Math.max(0, (visionAttr - 50) * 0.04);

  let passAcc = basePassAcc + (passingQuality / 100) * 15 - visionRiskFactor;

  // Slate a form-based skew
  passAcc += (formFactor - 1.0) * 4.0;

  const passNoise = Math.random() * 2.5 - 1.25;
  passAcc = Math.min(maxPassAcc, Math.max(minPassAcc, passAcc + passNoise));

  let keyPassesPerMatch = (createScore / 100) * posMod.assistsMult * 1.1;
  keyPassesPerMatch *= formFactor;

  // Low create attributes penalty on key passes
  let keyPassesLowAttrMult = 1.0;
  if (passingAttr < 65) {
    keyPassesLowAttrMult *= Math.pow(passingAttr / 65, 2.5);
  }
  if (visionAttr < 65) {
    keyPassesLowAttrMult *= Math.pow(visionAttr / 65, 2.0);
  }
  keyPassesPerMatch *= keyPassesLowAttrMult;

  // Apply rating penalty to key passes
  if (currentAbility < 78) {
    keyPassesPerMatch *= Math.min(1.0, Math.pow(currentAbility / 78, 2.2));
  }

  let tacklesPerMatchRate = (defendScore / 100) * posMod.tacklesMult * 2.2;
  tacklesPerMatchRate *= formFactor;

  let interceptionsPerMatchRate = (defendScore / 100) * posMod.tacklesMult * 1.9;
  interceptionsPerMatchRate *= formFactor;

  // Low defensive attributes penalty on tackling/intercepting
  let defendLowAttrMult = 1.0;
  if (tacklingAttr < 65) {
    defendLowAttrMult *= Math.pow(tacklingAttr / 65, 3.0);
  }
  if (defAwareAttr < 65) {
    defendLowAttrMult *= Math.pow(defAwareAttr / 65, 2.5);
  }
  tacklesPerMatchRate *= defendLowAttrMult;
  interceptionsPerMatchRate *= defendLowAttrMult;

  // Apply rating penalty to tackles and interceptions
  if (currentAbility < 78) {
    const defFactor = Math.min(1.0, Math.pow(currentAbility / 78, 2.0));
    tacklesPerMatchRate *= defFactor;
    interceptionsPerMatchRate *= defFactor;
  }

  let savesPerMatch = 0;
  if (player.position === "GK") {
    const gkAttr = ((atts.gkDiving || atts.reactions) + (atts.gkReflexes || atts.reactions) + (atts.gkPositioning || atts.positioning) + (atts.gkHandling || atts.ballControl)) / 4;
    savesPerMatch = (gkAttr / 100) * 4.2;
    savesPerMatch *= formFactor;
    if (gkAttr < 65) {
      savesPerMatch *= Math.pow(gkAttr / 65, 3.0);
    }
    if (currentAbility < 78) {
      savesPerMatch *= Math.min(1.0, Math.pow(currentAbility / 78, 2.0));
    }
  }

  // Sofascore-style Rating Recalculation
  averageRating = 6.6;
  const goalsPerMatch = matchesPlayable > 0 ? goals / matchesPlayable : 0;
  const assistsPerMatch = matchesPlayable > 0 ? assists / matchesPlayable : 0;
  const cleanSheetsPerMatch =
    matchesPlayable > 0 ? cleanSheets / matchesPlayable : 0;

  const ratingPos = player.position || "";

  if (["ST", "CF", "RW", "LW", "AM", "CAM"].includes(ratingPos)) {
    averageRating += goalsPerMatch * 1.1; // Reduced from 1.5
    averageRating += assistsPerMatch * 0.5; // Reduced from 0.7
    averageRating += dribblesPerMatch * 0.1;
    averageRating += keyPassesPerMatch * 0.1;
    averageRating += tacklesPerMatch * 0.05; // Added defensive contribution
    averageRating += goalsPerMatch * 1.5 * 0.08; // Approx shots on target
    averageRating -= goalsPerMatch * 0.8 * 0.2; // Approx big chances missed
    averageRating -= 0.12; // Lost possession avg
  } else if (["CM", "CDM", "DM", "RM", "LM"].includes(ratingPos)) {
    averageRating += goalsPerMatch * 1.2;
    averageRating += assistsPerMatch * 0.8;
    averageRating += keyPassesPerMatch * 0.15;
    averageRating += tacklesPerMatchRate * 0.15;
    averageRating += interceptionsPerMatchRate * 0.15;
    averageRating += keyPassesPerMatch * 1.5 * 0.05; // Approx progressive passes
    averageRating += tacklesPerMatchRate * 0.5 * 0.05; // Approx ball recoveries
    averageRating -= 0.1; // Lost possession avg
  } else if (["CB", "LB", "RB", "LWB", "RWB"].includes(ratingPos)) {
    averageRating += goalsPerMatch * 0.4;
    averageRating += assistsPerMatch * 0.3;
    averageRating += tacklesPerMatchRate * 0.2;
    averageRating += interceptionsPerMatchRate * 0.2;
    averageRating += tacklesPerMatchRate * 1.2 * 0.1; // Approx clearances
    averageRating += cleanSheetsPerMatch * 0.5;
    averageRating -= 0.05; // Errors
  } else if (["GK"].includes(ratingPos)) {
    averageRating += cleanSheetsPerMatch * 0.8;
    averageRating += savesPerMatch * 0.15;
    averageRating -= 0.05; // Mistakes
  } else {
    averageRating += goalsPerMatch * 0.5;
    averageRating += assistsPerMatch * 0.3;
    averageRating += keyPassesPerMatch * 0.05;
    averageRating += tacklesPerMatch * 0.05;
  }

  // Universal penalties approximated per match
  averageRating -= 0.02; // Yellow card frequency
  averageRating -= 0.01; // Red card frequency

  // Apply Form Streak Rating Modifier (+15% for Hot Streak, -10% for Cold Slump)
  averageRating *= formRatingModifier;

  // Additional match variance
  averageRating += Math.random() * 0.1 - 0.05;
  if (isHardMode) averageRating -= 0.35;

  // Hard caps for realism (aligned with Opta / Sofascore match rating standards)
  if (currentAbility >= 95) {
    if (averageRating > 8.8) averageRating = 8.8 + (averageRating - 8.8) * 0.15;
    if (averageRating > 9.2) averageRating = 9.2;
  } else if (currentAbility >= 90) {
    if (averageRating > 8.6) averageRating = 8.6 + (averageRating - 8.6) * 0.15;
    if (averageRating > 8.85) averageRating = 8.85;
  } else {
    if (averageRating > 8.35) averageRating = 8.35 + (averageRating - 8.35) * 0.15;
    if (averageRating > 8.55) averageRating = 8.55;
  }
  if (!Number.isFinite(averageRating) || averageRating < 6.1) averageRating = 6.1;

  const generateSignatureMatch = (): SignatureMatch | undefined => {
    // Only generate signature matches for truly great seasons or very rarely
    const isSpecialSeason =
      averageRating > 8.5 || goals > 30 || assists > 20 || trophies.length > 1;
    if (!isSpecialSeason && Math.random() > 0.15) {
      return undefined;
    }

    const competitions = [
      state.club.league,
      "Domestic Cup",
      "European Cup",
      "Derby",
    ];
    if (trophies.includes("World Cup")) competitions.push("World Cup Final");
    if (trophies.includes("Champions League")) competitions.push("UCL Final");

    const competition = sample(competitions);
    const isHome = Math.random() > 0.5;
    const opponents = [
      "Rival FC",
      "Elite United",
      "Royal Madrid",
      "FC Bayern",
      "City FC",
    ];
    const opponent = sample(opponents);

    const playerScored =
      goals > 0 && Math.random() > 0.3
        ? Math.min(Math.floor(Math.random() * 4) + 1, goals) // can score up to 4
        : 0;
    const playerAssist =
      assists > 0 && Math.random() > 0.5
        ? Math.min(Math.floor(Math.random() * 3) + 1, assists)
        : 0;

    const minTeamScore = playerScored + playerAssist;
    const teamScore = Math.max(minTeamScore, Math.floor(Math.random() * 4) + 1);
    const oppScore = Math.floor(Math.random() * 3);

    const homeScore = isHome ? teamScore : oppScore;
    const awayScore = isHome ? oppScore : teamScore;

    let rawMatchRating = averageRating + 0.5 + Math.random() * 1.5;
    if (playerScored >= 3 || playerScored + playerAssist >= 4) {
      rawMatchRating += 1.0;
    }
    const matchRating = Math.min(10.0, Math.round(rawMatchRating * 10) / 10);

    let significance = "A crucial match where you dominated the field.";
    if (playerScored >= 3)
      significance = "An unforgettable hat-trick that stunned the opposition.";
    else if (competition?.includes("Final"))
      significance = "A legacy-defining performance on the biggest stage.";
    else if (playerScored > 0 && teamScore === oppScore + 1)
      significance = "A clutch winning goal in the dying minutes.";
    else if (matchRating >= 9.5)
      significance = "An absolute masterclass in footballing perfection.";

    const performanceInfo = [];
    if (playerScored > 0) performanceInfo.push(`${playerScored} Goals`);
    if (playerAssist > 0) performanceInfo.push(`${playerAssist} Assists`);
    if (playerScored === 0 && playerAssist === 0)
      performanceInfo.push("Defensive Masterclass");

    const minutesPlayed =
      matchRating > 5.0 ? 90 : Math.floor(Math.random() * 45) + 45;
    const passes = Math.floor(Math.random() * 40) + 15;
    const passAccuracy = Math.floor(Math.random() * 20) + 75;
    const shots = playerScored + Math.floor(Math.random() * 4);
    const tackles = Math.floor(Math.random() * 5);

    return {
      competition: competition || "League Match",
      opponent: opponent || "Rival",
      isHome,
      homeScore,
      awayScore,
      performance: performanceInfo.join(", ") || "Key Contributor",
      rating: parseFloat(matchRating.toFixed(2)),
      significance,
      goals: playerScored,
      assists: playerAssist,
      minutesPlayed,
      passes,
      passAccuracy,
      shots,
      tackles,
    };
  };

  const sigMatch = generateSignatureMatch();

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

  if (activeTournament && !skipTournamentSimulation) {
     if (activeTournament.winner === player.nation) {
        if (!trophies.includes(activeTournament.type)) {
          trophies.push(activeTournament.type);
        }
        player.hiddenAttributes.clutchFactor = Math.min(100, player.hiddenAttributes.clutchFactor + 15);
        newState.reputation = Math.min(100, newState.reputation + 30);
     } else if (!activeTournament.isPlayerEliminated && activeTournament.currentStage === "FINISHED") {
        player.hiddenAttributes.clutchFactor = Math.min(100, player.hiddenAttributes.clutchFactor + 5);
        newState.reputation = Math.min(100, newState.reputation + 10);
     }
     
     if (activeTournament.playerStats.goals > 3 || (activeTournament.playerStats.ratings.reduce((a,b)=>a+b,0)/Math.max(1, activeTournament.playerStats.matches)) > 7.5) {
        player.hiddenAttributes.clutchFactor = Math.min(100, player.hiddenAttributes.clutchFactor + 10);
     }
     newState.reputation = Math.min(100, newState.reputation + (activeTournament.playerStats.matches * 3));
  }


  // ====================================================================
  // DYNAMIC PLAYER DEVELOPMENT ENGINE
  // Driven by Manager Trust (managerRel), Stamina/Fitness, Morale, Decisions
  // ====================================================================
  const managerDevMult = state.managerRel >= 85 ? 1.40 : state.managerRel >= 70 ? 1.20 : state.managerRel >= 50 ? 1.0 : state.managerRel >= 35 ? 0.70 : 0.40;
  const staminaVal = atts.stamina || 65;
  const staminaDevMult = (staminaVal / 100) * 0.5 + (state.fitness / 100) * 0.5; // 0.3 to 1.0
  const moraleDevMult = (state.morale / 100) * 0.6 + (state.teammatesRel / 100) * 0.4;
  const decisionDevMult = state.developmentBoost || 1.0;
  
  // Performance factors & Lifestyle influence
  const performanceMult = averageRating >= 8.5 ? 1.5 : averageRating >= 7.8 ? 1.3 : averageRating >= 7.2 ? 1.1 : averageRating >= 6.5 ? 0.9 : 0.6;
  const matchExperienceMult = (matchesPlayable / 40); // the more they play, the better they develop

  const currentDynPot = player.hiddenAttributes?.dynamicPotential ?? getPotentialValue(player);
  const dynPotMult = currentDynPot >= 94 ? 1.50 : currentDynPot >= 88 ? 1.25 : currentDynPot >= 82 ? 1.10 : 1.0;
  
  const lsDevMult = lsEffects ? (1.0 + (lsEffects.trainingGrowthBoost || 0) * 1.5) : 1.0;
  const combinedDevFactor = managerDevMult * (0.5 + staminaDevMult * 0.5) * (0.6 + moraleDevMult * 0.4) * decisionDevMult * dynPotMult * performanceMult * matchExperienceMult * lsDevMult;
  
  const initialOvr = state.ovr || player.ovr || calculateOvr(player.attributes, player.position || "ST");
  let devMilestoneText = "";
  let updatedOvr = initialOvr;
  let ovrChangeCalculated = 0;

  if (isHalfSeason !== "first") {
    // Compute Dynamic Potential Evolution first so breakout upgrades raise the ceiling immediately for this season's progression
    const potProgress = calculateDynamicPotentialProgress(player, {
      averageRating,
      matches: Math.floor(matchesPlayable),
      goals,
      assists,
      age,
      wonAwards: individualAwards,
      leagueStrength: leagueStrengthOvr,
      divisionLevel: leagueStd.divisionLevel,
    });

    player.hiddenAttributes.dynamicPotential = potProgress.newDynamicPotential;
    player.potentialTier = potProgress.newTier;
    newState.potentialTier = potProgress.newTier;
    newState.dynamicPotential = potProgress.newDynamicPotential;

    if (potProgress.tierChanged && potProgress.delta > 0) {
      events.push(`🌟 Dynamic Potential Upgrade: Global scouts & club media now evaluate your ceiling as ${potProgress.newTier} (${potProgress.newDynamicPotential} POT)!`);
    } else if (potProgress.delta >= 2) {
      events.push(`⚡ Dynamic Potential Surged (+${potProgress.delta} -> ${potProgress.newDynamicPotential} POT): Stellar performances elevated your development priority!`);
    }

    // Apply synchronized OVR and 35-attribute progression toward Dynamic Potential ceiling
    const progRes = applySeasonAttributeProgression(player, {
      age,
      matchesPlayable: Math.floor(matchesPlayable),
      averageRating,
      combinedDevFactor,
      injuryPenalty: state.injuryPenalty || 0,
      hasEvolvedPlaystyle: state.hasEvolvedPlaystyle,
    });

    updatedOvr = progRes.updatedOvr;
    ovrChangeCalculated = progRes.ovrChange;
    devMilestoneText = progRes.milestoneText;

    // Reset scenario development boost to 1.0 for the next season
    newState.developmentBoost = 1.0;
    newState.ovr = updatedOvr;
    player.ovr = updatedOvr;
    if (devMilestoneText) {
      events.push(devMilestoneText);
    }
  } else {
    updatedOvr = calculateOvr(player.attributes, player.position || "ST");
    ovrChangeCalculated = 0;
    newState.ovr = updatedOvr;
    player.ovr = updatedOvr;
  }
  
  const startsRatio =
    playingTimeStatus.includes("Star") || playingTimeStatus.includes("Key")
      ? 0.92
      : playingTimeStatus.includes("Regular")
      ? 0.78
      : playingTimeStatus.includes("Rotation")
      ? 0.45
      : playingTimeStatus.includes("Fringe")
      ? 0.22
      : 0.10; // Deep Reserves / Out of Depth

  const starts = Math.min(Math.floor(matchesPlayable), Math.round(Math.floor(matchesPlayable) * startsRatio));
  const subs = Math.max(0, Math.floor(matchesPlayable) - starts);
  const minutesPlayed = starts * 90 + subs * getRandomInt(20, 30);

  // Position-calibrated realistic shot metrics
  let shotsPerMatch = 0.5;
  if (["ST", "CF", "STRIKER"].includes(pos)) {
    shotsPerMatch = 3.2 + ((atts.finishing || 60) + (atts.shotPower || 60) - 120) * 0.025;
  } else if (["LW", "RW", "WING"].includes(pos)) {
    shotsPerMatch = 2.4 + ((atts.finishing || 60) + (atts.longShots || 60) - 120) * 0.02;
  } else if (["CAM", "AM"].includes(pos)) {
    shotsPerMatch = 1.9 + ((atts.longShots || 60) + (atts.finishing || 60) - 120) * 0.018;
  } else if (["LM", "RM", "CM"].includes(pos)) {
    shotsPerMatch = 1.2 + ((atts.longShots || 60) - 60) * 0.015;
  } else if (["CDM", "DM"].includes(pos)) {
    shotsPerMatch = 0.7 + ((atts.longShots || 60) - 60) * 0.01;
  } else if (["LB", "RB", "LWB", "RWB"].includes(pos)) {
    shotsPerMatch = 0.6 + ((atts.crossing || 60) - 60) * 0.008;
  } else if (pos === "CB") {
    shotsPerMatch = 0.4 + ((atts.heading || 60) - 60) * 0.008;
  } else if (pos === "GK") {
    shotsPerMatch = 0;
  }

  const totalCalculatedShots = pos === "GK" ? 0 : Math.max(goals, Math.round(matchesPlayable * shotsPerMatch + goals * 0.6));
  const shotAccuracyRate = pos === "GK" ? 0 : Math.min(0.72, Math.max(0.32, (((atts.finishing || 60) * 0.6 + (atts.composure || 60) * 0.4) / 100) * 0.58));
  const totalCalculatedShotsOnTarget = pos === "GK" ? 0 : Math.max(goals, Math.min(totalCalculatedShots, Math.round(totalCalculatedShots * shotAccuracyRate)));

  const totalCalculatedKeyPasses = Math.round(matchesPlayable * keyPassesPerMatch);
  
  let totalCalculatedXG = 0;
  let totalCalculatedXA = 0;

  if (pos !== "GK") {
    const finishingValue = atts.finishing || 65;
    let conversionRatio = 1.0 + (finishingValue - 75) * 0.012;
    conversionRatio += (Math.random() * 0.1 - 0.05);
    conversionRatio = Math.max(0.65, Math.min(1.40, conversionRatio));
    
    if (goals > 0) {
      totalCalculatedXG = goals / conversionRatio;
    } else {
      totalCalculatedXG = totalCalculatedShots * 0.08;
    }
    
    const passVisValue = ((atts.passing || 60) + (atts.vision || 60)) / 2;
    let assistConversionRatio = 1.0 + (passVisValue - 75) * 0.01;
    assistConversionRatio += (Math.random() * 0.1 - 0.05);
    assistConversionRatio = Math.max(0.70, Math.min(1.30, assistConversionRatio));
    
    if (assists > 0) {
       totalCalculatedXA = assists / assistConversionRatio;
    } else {
       totalCalculatedXA = totalCalculatedKeyPasses * 0.10;
    }
    
    totalCalculatedXG = Number(Math.max(0.0, totalCalculatedXG).toFixed(1));
    totalCalculatedXA = Number(Math.max(0.0, totalCalculatedXA).toFixed(1));
  }

  const totalYellowCards = Math.round(matchesPlayable * (["CB", "CDM", "LB", "RB"].includes(pos) ? (0.09 + (atts.aggression || 50) * 0.0018) : (0.03 + (atts.aggression || 50) * 0.0008)));
  const totalRedCards = Math.random() < (["CB", "CDM"].includes(pos) ? (0.04 + (atts.aggression || 50) * 0.001) : 0.015) ? 1 : 0;

  // Check Playstyle Trait Evolution (developing new traits or age-related fading)
  let developedTraitsThisSeason: string[] = [];
  let fadedTraitsThisSeason: string[] = [];
  if (isHalfSeason !== "first") {
    const playstyleEvolution = checkPlaystyleEvolution(player, newState);
    player.traits = playstyleEvolution.updatedTraits;
    developedTraitsThisSeason = playstyleEvolution.developedTraits;
    fadedTraitsThisSeason = playstyleEvolution.fadedTraits;
    if (playstyleEvolution.notes.length > 0) {
      events.push(...playstyleEvolution.notes);
    }
  }

  let seasonResult: SeasonResult = {
    position: pos,
    archetype: player.archetype || "",
    year: currentYear,
    age,
    club: playedClub.name,
    league: playedClub.league,
    ovr: updatedOvr,
    potential: player.hiddenAttributes?.dynamicPotential ?? getPotentialValue(player),
    ovrChange: ovrChangeCalculated,
    devMilestone: devMilestoneText,
    attributes: { ...player.attributes },
    matches: Math.floor(matchesPlayable) + (intStats.matches || 0),
    starts: starts + (intStats.matches || 0),
    subs,
    minutesPlayed: minutesPlayed + (intStats.matches || 0) * 85,
    squadRole: playingTimeStatus,
    goals: goals + (intStats.goals || 0),
    assists: assists + (intStats.assists || 0),
    shots: totalCalculatedShots,
    shotsOnTarget: totalCalculatedShotsOnTarget,
    xG: totalCalculatedXG,
    xA: totalCalculatedXA,
    yellowCards: totalYellowCards,
    redCards: totalRedCards,
    motms,
    nationalMatches: intStats.matches,
    nationalGoals: intStats.goals,
    nationalAssists: intStats.assists,
    daysInjured,
    averageRating: parseFloat(averageRating.toFixed(2)),
    dribbles: Math.round(matchesPlayable * dribblesPerMatch * (0.92 + Math.random() * 0.16)),
    completedDribbles: Math.round(
      matchesPlayable *
        dribblesPerMatch *
        Math.min(
          0.86,
          Math.max(
            0.36,
            (((atts.dribbling || 70) * 0.45 + (atts.ballControl || 70) * 0.30 + (atts.agility || 70) * 0.25) / 100) * 0.74 +
              (Math.random() * 0.08 - 0.04),
          ),
        ),
    ),
    passAccuracy: Math.round(passAcc),
    passes: (() => {
      const basePosPass = ["CM", "CDM", "DM"].includes(pos)
        ? 44
        : ["CAM", "AM"].includes(pos)
        ? 38
        : ["CB"].includes(pos)
        ? 42
        : ["LB", "RB", "LWB", "RWB"].includes(pos)
        ? 36
        : ["ST", "CF"].includes(pos)
        ? 18
        : ["GK"].includes(pos)
        ? 22
        : 29;
      const attrPassBonus = ((atts.passing || 65) - 60) * 0.42 + ((atts.vision || 60) - 60) * 0.22 + ((atts.composure || 65) - 60) * 0.14;
      const tacBonus = state.manager.style === "playmaking" ? 1.14 : state.manager.style === "defensive" ? 0.88 : 1.0;
      const passesPerMatch = Math.max(10, (basePosPass + attrPassBonus) * tacBonus * (0.91 + Math.random() * 0.18));
      return Math.round(matchesPlayable * passesPerMatch);
    })(),
    completedPasses: (() => {
      const basePosPass = ["CM", "CDM", "DM"].includes(pos)
        ? 44
        : ["CAM", "AM"].includes(pos)
        ? 38
        : ["CB"].includes(pos)
        ? 42
        : ["LB", "RB", "LWB", "RWB"].includes(pos)
        ? 36
        : ["ST", "CF"].includes(pos)
        ? 18
        : ["GK"].includes(pos)
        ? 22
        : 29;
      const attrPassBonus = ((atts.passing || 65) - 60) * 0.42 + ((atts.vision || 60) - 60) * 0.22 + ((atts.composure || 65) - 60) * 0.14;
      const tacBonus = state.manager.style === "playmaking" ? 1.14 : state.manager.style === "defensive" ? 0.88 : 1.0;
      const passesPerMatch = Math.max(10, (basePosPass + attrPassBonus) * tacBonus * (0.93 + Math.random() * 0.14));
      return Math.round(matchesPlayable * passesPerMatch * (passAcc / 100));
    })(),
    keyPasses: totalCalculatedKeyPasses,
    bigChancesCreated: Math.round(
      totalCalculatedKeyPasses *
        Math.min(0.55, Math.max(0.16, ((atts.vision || 65) * 0.55 + (atts.passing || 65) * 0.25 + (atts.curve || 60) * 0.20) / 245 + (Math.random() * 0.08 - 0.04))),
    ),
    bigChancesScored: Math.round(
      goals *
        Math.min(0.84, Math.max(0.42, ((atts.finishing || 65) * 0.55 + (atts.composure || 65) * 0.45) / 130 + (Math.random() * 0.10 - 0.05))),
    ),
    tackles: Math.round(matchesPlayable * tacklesPerMatchRate * (0.92 + Math.random() * 0.16)),
    tacklesWon: Math.round(
      matchesPlayable *
        tacklesPerMatchRate *
        Math.min(
          0.88,
          Math.max(
            0.46,
            (((atts.tackling || 60) * 0.55 + (atts.defensiveAwareness || 60) * 0.25 + (atts.slidingTackle || 55) * 0.20) / 100) * 0.86 +
              (Math.random() * 0.08 - 0.04),
          ),
        ),
    ),
    interceptions: Math.round(matchesPlayable * interceptionsPerMatchRate * (0.91 + Math.random() * 0.18)),
    clearances: Math.round(
      matchesPlayable *
        (["CB", "LB", "RB", "LWB", "RWB", "CDM"].includes(pos)
          ? ((atts.heading || 60) * 0.038 + (atts.defensiveAwareness || 60) * 0.034 + (atts.jumping || 60) * 0.018) * (0.88 + Math.random() * 0.24)
          : (0.25 + ((atts.heading || 50) / 100) * 0.45) * (0.85 + Math.random() * 0.3)),
    ),
    recoveries: Math.round(
      matchesPlayable *
        (["CDM", "CM", "CB", "LB", "RB"].includes(pos)
          ? ((atts.stamina || 60) * 0.065 + (atts.interceptions || 60) * 0.075 + (atts.aggression || 65) * 0.03) * (0.9 + Math.random() * 0.2)
          : ((atts.stamina || 60) * 0.035 + (atts.aggression || 65) * 0.02) * (0.88 + Math.random() * 0.24)),
    ),
    duels: (() => {
      const baseDuels = ["ST", "CF", "CB", "CDM", "CM", "LW", "RW"].includes(pos) ? 8.5 : 5.2;
      const duelEngagement = ((atts.aggression || 60) * 0.045 + (atts.stamina || 65) * 0.035 + (atts.strength || 65) * 0.025) * (0.9 + Math.random() * 0.2);
      return Math.round(matchesPlayable * (baseDuels + duelEngagement));
    })(),
    duelsWon: (() => {
      const baseDuels = ["ST", "CF", "CB", "CDM", "CM", "LW", "RW"].includes(pos) ? 8.5 : 5.2;
      const duelEngagement = ((atts.aggression || 60) * 0.045 + (atts.stamina || 65) * 0.035 + (atts.strength || 65) * 0.025);
      const totalDuels = matchesPlayable * (baseDuels + duelEngagement);
      const winRate = Math.min(0.76, Math.max(0.34, (((atts.strength || 60) * 0.35 + (atts.balance || 60) * 0.20 + (atts.dribbling || 60) * 0.22 + (atts.tackling || 60) * 0.23) / 100) * 0.72 + (Math.random() * 0.08 - 0.04)));
      return Math.round(totalDuels * winRate);
    })(),
    crosses: Math.round(matchesPlayable * (["RW", "LW", "RM", "LM", "RB", "LB", "RWB", "LWB"].includes(pos) ? ((atts.crossing || 60) * 0.06 + 1.0) * (0.88 + Math.random() * 0.24) : (0.4 + ((atts.crossing || 50) / 100) * 0.6))),
    completedCrosses: Math.round(matchesPlayable * (["RW", "LW", "RM", "LM", "RB", "LB", "RWB", "LWB"].includes(pos) ? ((atts.crossing || 60) * 0.06 + 1.0) : (0.4 + ((atts.crossing || 50) / 100) * 0.6)) * Math.min(0.46, Math.max(0.14, ((atts.crossing || 60) * 0.65 + (atts.curve || 60) * 0.35) / 235 + (Math.random() * 0.06 - 0.03)))),
    goalsConceded: ["CB", "LB", "RB", "LWB", "RWB", "CDM", "GK"].includes(pos) ? Math.max(0, Math.round(matchesPlayable * 1.15 - cleanSheets * 0.95)) : undefined,
    fouls: Math.round(matchesPlayable * ((atts.aggression || 50) / 100) * (1.45 - ((atts.defensiveAwareness || 55) / 100) * 0.45) * (0.88 + Math.random() * 0.24)),
    shotConversionPercent: goals > 0 ? Math.min(42, Math.max(8, Math.round((goals / Math.max(1, totalCalculatedShots)) * 100))) : 0,
    savePercentage: player.position === "GK" ? savePercentage : undefined,
    saves: player.position === "GK" ? Math.round(matchesPlayable * savesPerMatch * (0.92 + Math.random() * 0.16)) : undefined,
    cleanSheets,
    trophies,
    individualAwards,
    puskasGoalDetails: (playerCandidate as any)._puskasGoalDetails,
    events,
    activeFormStreak: seasonFormStreak || undefined,
    injuriesOccurred: injuriesThisSeason,
    traitsDeveloped: developedTraitsThisSeason,
    traitsFaded: fadedTraitsThisSeason,
    manager: state.manager.name,
    story,
    ballonDorRanking,
    leagueFinish,
    shirtNumber: state.shirtNumber,
    isTransfer: state.pendingTransfer?.isTransfer,
    transferInfo: state.pendingTransfer?.transferInfo,
    internationalTournament: activeTournament
      ? (activeTournament.currentStage === "FINISHED" ? activeTournament : (fallbackSimulatedTournament || simulateFullTournament(activeTournament, currentAbility)))
      : undefined,
    signatureMatch: sigMatch,
  };

  newState.pendingTransfer = undefined;
  if (newState.pendingNegotiation) {
    delete newState.pendingNegotiation;
  }

  // 6 months of active football have elapsed in this simulation half
  if (newState.contractLockoutMonthsRemaining) {
    newState.contractLockoutMonthsRemaining = Math.max(0, newState.contractLockoutMonthsRemaining - 6);
  }
  delete newState.signedContractPeriod;

  if (isHalfSeason !== 'first') {
     newState.hasSignedThisSeason = false;
  }

  if (isHalfSeason === 'second' && newState.careerSeasons.length > 0) {
     const lastIdx = newState.careerSeasons.length - 1;
     const lastSeason = newState.careerSeasons[lastIdx];
     if (lastSeason && lastSeason.year === currentYear) {
        const firstHalf = newState.careerSeasons.pop()!;
        const isTransferMidSeason = firstHalf.club !== seasonResult.club;

        const stint1: ClubStint = {
           club: firstHalf.club,
           league: firstHalf.league || resolveClubInfo(firstHalf.club).league || "Premier League",
           period: "first_half",
           matches: firstHalf.matches,
           starts: firstHalf.starts ?? firstHalf.matches,
           subs: firstHalf.subs ?? 0,
           minutesPlayed: firstHalf.minutesPlayed ?? ((firstHalf.starts ?? firstHalf.matches) * 90 + (firstHalf.subs ?? 0) * 25),
           goals: firstHalf.goals,
           assists: firstHalf.assists,
           averageRating: firstHalf.averageRating,
           leagueFinish: firstHalf.leagueFinish,
           cleanSheets: firstHalf.cleanSheets,
           yellowCards: firstHalf.yellowCards,
           redCards: firstHalf.redCards,
           xG: firstHalf.xG,
           xA: firstHalf.xA,
           shots: firstHalf.shots,
           shotsOnTarget: firstHalf.shotsOnTarget,
           keyPasses: firstHalf.keyPasses,
           passes: firstHalf.passes,
           completedPasses: firstHalf.completedPasses,
           dribbles: firstHalf.dribbles,
           completedDribbles: firstHalf.completedDribbles,
           tackles: firstHalf.tackles,
           tacklesWon: firstHalf.tacklesWon,
           interceptions: firstHalf.interceptions,
           clearances: firstHalf.clearances,
           recoveries: firstHalf.recoveries,
           motms: firstHalf.motms,
           trophies: firstHalf.trophies || [],
        };

        const stint2: ClubStint = {
           club: seasonResult.club,
           league: seasonResult.league || playedClub.league || resolveClubInfo(seasonResult.club).league || "Premier League",
           period: "second_half",
           matches: Math.floor(matchesPlayable),
           starts,
           subs,
           minutesPlayed,
           goals,
           assists,
           averageRating: seasonResult.averageRating,
           leagueFinish: seasonResult.leagueFinish,
           cleanSheets: seasonResult.cleanSheets,
           yellowCards: seasonResult.yellowCards,
           redCards: seasonResult.redCards,
           xG: seasonResult.xG,
           xA: seasonResult.xA,
           shots: seasonResult.shots,
           shotsOnTarget: seasonResult.shotsOnTarget,
           keyPasses: seasonResult.keyPasses,
           passes: seasonResult.passes,
           completedPasses: seasonResult.completedPasses,
           dribbles: seasonResult.dribbles,
           completedDribbles: seasonResult.completedDribbles,
           tackles: seasonResult.tackles,
           tacklesWon: seasonResult.tacklesWon,
           interceptions: seasonResult.interceptions,
           clearances: seasonResult.clearances,
           recoveries: seasonResult.recoveries,
           motms: seasonResult.motms,
           trophies: seasonResult.trophies || [],
        };

        const combinedStints: ClubStint[] = isTransferMidSeason ? [stint1, stint2] : (firstHalf.stints || [stint1, stint2]);

        seasonResult = {
           ...seasonResult,
           club: isTransferMidSeason ? `${firstHalf.club} & ${seasonResult.club}` : seasonResult.club,
           stints: combinedStints,
           matches: firstHalf.matches + seasonResult.matches,
           starts: (firstHalf.starts ?? firstHalf.matches) + (seasonResult.starts ?? seasonResult.matches),
           subs: (firstHalf.subs ?? 0) + (seasonResult.subs ?? 0),
           minutesPlayed: (firstHalf.minutesPlayed || 0) + (seasonResult.minutesPlayed || 0),
           goals: firstHalf.goals + seasonResult.goals,
           assists: firstHalf.assists + seasonResult.assists,
           shots: (firstHalf.shots || 0) + (seasonResult.shots || 0),
           shotsOnTarget: (firstHalf.shotsOnTarget || 0) + (seasonResult.shotsOnTarget || 0),
           xG: Number(((firstHalf.xG || 0) + (seasonResult.xG || 0)).toFixed(1)),
           xA: Number(((firstHalf.xA || 0) + (seasonResult.xA || 0)).toFixed(1)),
           averageRating: Number(((firstHalf.averageRating * Math.max(1, firstHalf.matches) + seasonResult.averageRating * Math.max(1, seasonResult.matches)) / Math.max(1, firstHalf.matches + seasonResult.matches)).toFixed(2)),
           dribbles: firstHalf.dribbles + seasonResult.dribbles,
           completedDribbles: (firstHalf.completedDribbles || 0) + (seasonResult.completedDribbles || 0),
           passAccuracy: Math.round(((firstHalf.passAccuracy || 80) + (seasonResult.passAccuracy || 80)) / 2),
           passes: (firstHalf.passes || 0) + (seasonResult.passes || 0),
           completedPasses: (firstHalf.completedPasses || 0) + (seasonResult.completedPasses || 0),
           keyPasses: firstHalf.keyPasses + seasonResult.keyPasses,
           bigChancesCreated: (firstHalf.bigChancesCreated || 0) + (seasonResult.bigChancesCreated || 0),
           bigChancesScored: (firstHalf.bigChancesScored || 0) + (seasonResult.bigChancesScored || 0),
           tackles: firstHalf.tackles + seasonResult.tackles,
           tacklesWon: (firstHalf.tacklesWon || 0) + (seasonResult.tacklesWon || 0),
           interceptions: firstHalf.interceptions + seasonResult.interceptions,
           clearances: (firstHalf.clearances || 0) + (seasonResult.clearances || 0),
           recoveries: (firstHalf.recoveries || 0) + (seasonResult.recoveries || 0),
           duels: (firstHalf.duels || 0) + (seasonResult.duels || 0),
           duelsWon: (firstHalf.duelsWon || 0) + (seasonResult.duelsWon || 0),
           crosses: (firstHalf.crosses || 0) + (seasonResult.crosses || 0),
           completedCrosses: (firstHalf.completedCrosses || 0) + (seasonResult.completedCrosses || 0),
           goalsConceded: (firstHalf.goalsConceded || 0) + (seasonResult.goalsConceded || 0),
           fouls: (firstHalf.fouls || 0) + (seasonResult.fouls || 0),
           saves: (firstHalf.saves || 0) + (seasonResult.saves || 0),
           cleanSheets: firstHalf.cleanSheets + seasonResult.cleanSheets,
           motms: (firstHalf.motms || 0) + (seasonResult.motms || 0),
           nationalMatches: (firstHalf.nationalMatches || 0) + (seasonResult.nationalMatches || 0),
           nationalGoals: (firstHalf.nationalGoals || 0) + (seasonResult.nationalGoals || 0),
           nationalAssists: (firstHalf.nationalAssists || 0) + (seasonResult.nationalAssists || 0),
           daysInjured: (firstHalf.daysInjured || 0) + (seasonResult.daysInjured || 0),
           yellowCards: (firstHalf.yellowCards || 0) + (seasonResult.yellowCards || 0),
           redCards: (firstHalf.redCards || 0) + (seasonResult.redCards || 0),
           trophies: [...(firstHalf.trophies || []), ...(seasonResult.trophies || [])].filter((v, i, a) => a.indexOf(v) === i),
           individualAwards: [...(firstHalf.individualAwards || []), ...(seasonResult.individualAwards || [])].filter((v, i, a) => a.indexOf(v) === i),
           injuriesOccurred: [...(firstHalf.injuriesOccurred || []), ...(seasonResult.injuriesOccurred || [])].filter((v, i, a) => a.indexOf(v) === i),
           traitsDeveloped: [...(firstHalf.traitsDeveloped || []), ...(seasonResult.traitsDeveloped || [])].filter((v, i, a) => a.indexOf(v) === i),
           traitsFaded: [...(firstHalf.traitsFaded || []), ...(seasonResult.traitsFaded || [])].filter((v, i, a) => a.indexOf(v) === i),
           puskasGoalDetails: seasonResult.puskasGoalDetails || firstHalf.puskasGoalDetails,
           events: [...(firstHalf.events || []), ...(seasonResult.events || [])],
           story: [...(firstHalf.story || []), ...(seasonResult.story || [])],
           ovrChange: (firstHalf.ovrChange || 0) + (seasonResult.ovrChange || 0)
        };

        goals = seasonResult.goals;
        assists = seasonResult.assists;
        averageRating = seasonResult.averageRating;
        cleanSheets = seasonResult.cleanSheets;
        motms = seasonResult.motms || 0;
        trophies = seasonResult.trophies;
        individualAwards = seasonResult.individualAwards;
        events = seasonResult.events;
     }
  }

  // Calculate Aura changes
  let auraGain = 0;
  if (averageRating > 7.7) auraGain += 8;
  else if (averageRating > 7.4) auraGain += 4;
  else if (averageRating > 7.0) auraGain += 1;
  else if (averageRating < 6.5) auraGain -= 2;

  if (goals >= 30) auraGain += 5;
  if (goals >= 50) auraGain += 10;
  if (assists >= 20) auraGain += 3;
  if (cleanSheets >= 20) auraGain += 4;

  if (trophies.includes("Champions League")) auraGain += 6;
  if (trophies.includes("World Cup")) auraGain += 15;
  if (individualAwards.includes("Ballon d'Or")) auraGain += 10;

  newState.aura = Math.min(100, Math.max(0, (newState.aura || 0) + auraGain));

  // --- New Journey Features Generation ---
  let storyTitle = "The Journey Continues";
  let storyText = "A solid season of development and finding rhythm on the pitch.";
  
  if (individualAwards.includes("Ballon d'Or")) {
    storyTitle = "The Golden Season";
    storyText = `Crowning achievement. ${player.name} dominated the footballing world, securing the Ballon d'Or after a spectacular campaign.`;
  } else if (trophies.includes("Champions League")) {
    storyTitle = "Kings of Europe";
    storyText = `European glory achieved. A monumental season defining the legacy of ${player.name} at the highest continental level.`;
  } else if (trophies.includes("World Cup")) {
    storyTitle = "World Champion";
    storyText = `The ultimate dream realized. Lifting the World Cup etched his name in footballing immortality forever.`;
  } else if (goals > 40) {
    storyTitle = "Unstoppable Force";
    storyText = `A ruthless display of attacking prowess, shattering defensive lines week in and week out.`;
  } else if (averageRating < 6.5 && age > 21) {
    storyTitle = "The Struggle";
    storyText = `A challenging period marked by inconsistency and tactical hurdles. The critics are watching closely.`;
  } else if (state.year === player.startYear) {
    storyTitle = "The Breakthrough";
    storyText = `The first major steps onto the grand stage. Setting the foundation for a promising career.`;
  } else if (seasonResult.isTransfer) {
    storyTitle = "New Beginnings";
    storyText = `A major transfer shake-up. Adapting to new surroundings, a new manager, and heavy expectations.`;
  } else if (age > 33) {
    storyTitle = "The Last Dance";
    storyText = `Veteran presence. Proving that class is permanent as the twilight of his career approaches.`;
  }

  let grade = "C";
  if (averageRating >= 8.0) grade = "A+";
  else if (averageRating >= 7.6) grade = "A";
  else if (averageRating >= 7.2) grade = "B";
  else if (averageRating >= 6.8) grade = "C";
  else if (averageRating >= 6.3) grade = "D";
  else grade = "F";

  const bestOpponents = ["Real Madrid", "Barcelona", "Bayern Munich", "Manchester City", "Arsenal", "PSG"];
  const randomRival = bestOpponents[Math.floor(Math.random() * bestOpponents.length)];

  seasonResult.seasonStory = { title: storyTitle, storyline: storyText };
  seasonResult.seasonReview = {
    grade,
    bestMatch: sigMatch ? `${sigMatch.opponent} (${sigMatch.homeScore}-${sigMatch.awayScore})` : "Local Derby",
    bestGoal: seasonResult.puskasGoalDetails
      ? `${seasonResult.puskasGoalDetails.technique} (${seasonResult.puskasGoalDetails.distance}) vs ${seasonResult.puskasGoalDetails.opponent} (${seasonResult.puskasGoalDetails.minute}') — FIFA Puskás Winner`
      : goals > 0
        ? "Long-range screamer in crunch time"
        : "N/A",
    biggestAchievement: trophies.length > 0 ? trophies[0] : (individualAwards.length > 0 ? individualAwards[0] : "Maintained Starting Spot"),
    biggestDisappointment: trophies.length === 0 ? "Trophyless Campaign" : "Early Cup Exit",
    breakthroughPlayer: "Academy Prospect",
    biggestRival: randomRival,
    signatureMoment: sigMatch ? `Star performance vs ${sigMatch.opponent}` : "N/A",
    careerProgress: averageRating > 7.2 ? "Rapid Ascension" : (averageRating > 6.8 ? "Steady" : "Stalling"),
    legacyGain: `+${auraGain} Aura`
  };
  const eraRivalNames = getTopRivalsForYear(currentYear, player.name, 4).map((r) => r.name);
  const resolvedGoldenBootWinner =
    individualAwards.some((a) => a.includes("Golden Boot") && !a.includes("World Cup"))
      ? player.name
      : domesticGoldenBootWinner || eraRivalNames[0] || "League Top Scorer";
  const eraKeeperFallback =
    currentYear < 1975 ? "Lev Yashin" :
    currentYear < 1990 ? "Dino Zoff" :
    currentYear < 2005 ? "Peter Schmeichel" :
    currentYear < 2018 ? "Manuel Neuer" : "Gianluigi Donnarumma";

  seasonResult.seasonAwards = {
    leagueAwards: individualAwards,
    tots: [player.name, ...eraRivalNames.slice(0, 4)],
    ballonDorRankings: ballonDorRanking || [],
    goldenBoot: resolvedGoldenBootWinner,
    goldenGlove: individualAwards.includes("Golden Glove") || individualAwards.includes("Yashin Trophy") ? player.name : eraKeeperFallback,
    youngPlayerAwards: age <= 23 && averageRating >= 7.0 ? ["Best Young Player"] : []
  };
  seasonResult.seasonDocumentary = `Inside ${currentYear}: ${storyTitle}`;
  seasonResult.seasonMemories = events.slice(0, 3);
  seasonResult.seasonReputation = averageRating > 7.5 ? "World Class" : "Established Pro";
  seasonResult.seasonMood = averageRating > 7.2 ? "Ecstatic" : "Determined";
  const calibratedSeasonMarketVal = calculateEraCalibratedMarketValue({
    ovr: Math.round(updatedOvr),
    age,
    year: currentYear,
    position: pos,
    potential: player.hiddenAttributes?.dynamicPotential ?? getPotentialValue(player),
    contractYears: Math.max(1, newState.contractYearsLeft || 2),
    clubTier: playedClub.tier || 1,
    leagueName: playedClub.league || "La Liga",
    formFactor,
    recentGoals: seasonResult.goals,
    recentAssists: seasonResult.assists,
    wonBallonDor: individualAwards.includes("Ballon d'Or"),
  });
  seasonResult.marketValue = Math.max(0.05, calibratedSeasonMarketVal);

  seasonResult.seasonPredictions = {
    expectedFinish: "Top 4 Contender",
    expectedGoals: Math.floor(goals * 1.1) || 15,
    ballonDorChances: averageRating >= 7.6 ? "High" : "Low",
    trophyChances: "Strong",
    expectedOvrGrowth: age < 28 ? 2 : (age > 32 ? -2 : 0),
    predictedMarketValue: getCurrency() + calibratedSeasonMarketVal + "M",
    fanExpectations: "Demand Glory"
  };

  // Single Authoritative Promotion, Relegation, and B-Team Senior Squad Promotion Logic for the Player's Club
  if (isHalfSeason !== 'first' && newState.club && newState.club.league) {
    const preMoveClub = { ...newState.club };
    const currentLeagueName = preMoveClub.league;
    const isYouthDiv = isYouthLeagueName(currentLeagueName);
    let didPromoteOrRelegate = false;

    if (!isYouthDiv) {
      const histSpec = getHistoricalLeagueSpec(currentLeagueName, currentYear);
      const currentDivTier = histSpec.tier || getLeagueTier(currentLeagueName);
      const targetTeamCount = histSpec.teamCount || getLeagueProfile(currentLeagueName, currentYear).teamCount;
      const relSpots = histSpec.relegationSpots ?? 3;
      const promoSpots =
        currentDivTier >= 2
          ? Math.max(2, Math.min(4, histSpec.relegationSpots || 3))
          : 0;

      if (currentDivTier >= 2 && (wonLeague || leagueFinish <= promoSpots)) {
        // Promotion check for lower divisions
        const promo = getPromotedLeague(currentLeagueName);
        if (promo && canClubPromote(preMoveClub.name, promo.tier, promo.league)) {
          const oldLeague = preMoveClub.league;
          newState.club = {
            ...preMoveClub,
            league: promo.league,
            tier: Math.min(6, Math.max(1, promo.tier)) as any,
            reputation: Math.min(86, (preMoveClub.reputation || 70) + 3),
          };
          didPromoteOrRelegate = true;
          const promoMsg = `🎉 PROMOTION ACHIEVED! ${newState.club.name} finished #${leagueFinish} in ${oldLeague} and earned promotion to ${promo.league}!`;
          events.push(promoMsg);
          if (leagueFinish === 1) {
            if (!trophies.includes(`${oldLeague} Title`) && !trophies.includes(`${oldLeague} Champions`)) {
              trophies.push(`${oldLeague} Champions`);
            }
          } else {
            if (!trophies.includes(`${oldLeague} Promotion`)) {
              trophies.push(`${oldLeague} Promotion`);
            }
          }
          newState.morale = Math.min(100, (newState.morale || 70) + 15);
          newState.reputation = Math.min(100, (newState.reputation || 70) + 8);
          newState.fansRel = Math.min(100, (newState.fansRel || 70) + 15);

          seasonResult.seasonStory = {
            title: leagueFinish === 1 ? `${oldLeague} Champions!` : "Promotion Triumph!",
            storyline: `${newState.club.name} finished #${leagueFinish} in ${oldLeague} and earned promotion to ${promo.league}!`,
          };
          seasonResult.seasonDocumentary = `Inside ${currentYear}: ${oldLeague} Promotion Glory with ${newState.club.name}`;
        } else if (promo && isReserveOrBTeam(preMoveClub.name)) {
          events.push(`ℹ️ REGULATION: ${preMoveClub.name} finished #${leagueFinish} in ${currentLeagueName}, but reserve/B teams are ineligible for promotion to ${promo.league}.`);
        }
      } else if (relSpots > 0 && leagueFinish > targetTeamCount - relSpots) {
        // Relegation check across any division with a lower tier
        const releg = getRelegatedLeague(currentLeagueName);
        if (releg) {
          const oldLeague = preMoveClub.league;
          newState.club = {
            ...preMoveClub,
            league: releg.league,
            tier: Math.min(7, Math.max(2, releg.tier)) as any,
            reputation: Math.max(58, (preMoveClub.reputation || 75) - 3),
          };
          didPromoteOrRelegate = true;
          const relegMsg = `⚠️ RELEGATION HEARTBREAK: ${newState.club.name} finished #${leagueFinish} in ${oldLeague} and dropped to ${releg.league}.`;
          events.push(relegMsg);
          newState.morale = Math.max(20, (newState.morale || 70) - 20);
          newState.fansRel = Math.max(20, (newState.fansRel || 70) - 15);

          seasonResult.seasonStory = {
            title: "Relegation Heartbreak",
            storyline: `${newState.club.name} finished #${leagueFinish} in ${oldLeague} and was relegated to ${releg.league}.`,
          };
          seasonResult.seasonDocumentary = `Inside ${currentYear}: Relegation Struggles with ${newState.club.name}`;
        }
      }
    }

    if (didPromoteOrRelegate && !options?.deferWorldEvolution) {
      const movedSpec = getHistoricalLeagueSpec(newState.club.league, currentYear);
      setCareerDivisionOverride(newState.club.name, {
        league: movedSpec.canonicalName,
        tier: newState.club.tier,
        reputation: newState.club.reputation,
      });
    }

    // Automatic Senior First-Team Promotion for high-OVR players at Reserve / B-Teams (e.g. Barça Atlètic -> Barcelona)
    if (isReserveOrBTeam(newState.club.name) && (updatedOvr >= 75 || (newState.age >= 20 && updatedOvr >= 72))) {
      const parentClubName = getReserveParentClubName(newState.club.name);
      if (parentClubName) {
        const bTeamName = newState.club.name;
        const resolvedSenior = resolveClubInfo(parentClubName, CLUBS, currentYear);
        newState.club = resolvedSenior;
        newState.contractYearsLeft = Math.max(3, newState.contractYearsLeft || 3);
        events.push(
          `🌟 FIRST-TEAM PROMOTION: Promoted from ${bTeamName} to the ${resolvedSenior.name} senior squad (${resolvedSenior.league}) after reaching ${updatedOvr} OVR!`
        );
      }
    }

    // Sync post-promotion/relegation trophies and events into seasonResult (seasonResult.league stays playedClub.league)
    seasonResult.trophies = Array.from(new Set(trophies));
    seasonResult.events = events;
    seasonResult.seasonMemories = events.slice(0, 3);
    if (seasonResult.seasonReview) {
      seasonResult.seasonReview.biggestAchievement =
        trophies.length > 0
          ? trophies[0]
          : individualAwards.length > 0
          ? individualAwards[0]
          : "Maintained Starting Spot";
    }
  }

  // Adjust morale/reputation based on performance
  if (averageRating > 7.4) {
    newState.morale = Math.min(100, newState.morale + 12);
    newState.reputation = Math.min(100, newState.reputation + 6);
    newState.fansRel = Math.min(100, newState.fansRel + 12);
  } else if (averageRating >= 7.0 && averageRating <= 7.4) {
    newState.morale = Math.min(100, newState.morale + 5);
    newState.reputation = Math.min(100, newState.reputation + 2);
  } else if (averageRating < 6.5 && matchesPlayable > 15) {
    newState.morale = Math.max(0, newState.morale - 8);
    newState.reputation = Math.max(0, newState.reputation - 3);
    newState.fansRel = Math.max(0, newState.fansRel - 6);
  } else if (averageRating <= 5.9 && matchesPlayable > 10) {
    newState.morale = Math.max(0, newState.morale - 15);
    newState.reputation = Math.max(0, newState.reputation - 7);
    newState.fansRel = Math.max(0, newState.fansRel - 15);
  }

  // Apply match fatigue and summer off-season recovery so player starts next season at realistic pre-season fitness
  let fatigueMultiplier = 0.65 - atts.stamina / 350;
  if (player.archetype === "Engine" || player.archetype === "Speed Demon") {
    fatigueMultiplier -= 0.12;
  }
  const matchFatigue = Math.floor(
    matchesPlayable * Math.max(0.22, fatigueMultiplier),
  );
  const postMatchFitness = Math.max(15, newState.fitness - matchFatigue);
  const offSeasonRecovery = isHalfSeason === "first" ? 12 : 42 + Math.floor((atts.stamina || 68) * 0.22);
  newState.fitness = Math.min(100, Math.max(isHalfSeason === "first" ? 55 : 82, postMatchFitness + offSeasonRecovery));

  // Apply investment bonuses
  if (hasPr) {
    newState.reputation = Math.min(100, newState.reputation + 8);
    newState.fansRel = Math.min(100, newState.fansRel + 6);
  }
  if (hasSocialManager) {
    newState.fansRel = Math.min(100, newState.fansRel + 10);
    newState.reputation = Math.min(100, newState.reputation + 3);
  }

  // Personality stat drifts
  if (personality === "Loyalist") {
    newState.managerRel = Math.min(100, newState.managerRel + 3);
    newState.teammatesRel = Math.min(100, newState.teammatesRel + 3);
  } else if (personality === "Showboat") {
    newState.fansRel = Math.min(100, newState.fansRel + 5);
    newState.managerRel = Math.max(0, newState.managerRel - 2);
  } else if (personality === "Temperamental") {
    const isAngry = Math.random() < 0.3;
    newState.managerRel = isAngry ? Math.max(0, newState.managerRel - 10) : Math.min(100, newState.managerRel + 5);
    newState.teammatesRel = isAngry ? Math.max(0, newState.teammatesRel - 5) : Math.min(100, newState.teammatesRel + 5);
  } else if (personality === "Ambitious") {
    newState.teammatesRel = Math.max(0, newState.teammatesRel - 2); // Slightly selfish
  } else if (personality === "Professional") {
    newState.managerRel = Math.min(100, newState.managerRel + 4);
  } else if (personality === "Leader") {
    newState.teammatesRel = Math.min(100, newState.teammatesRel + 6);
    newState.managerRel = Math.min(100, newState.managerRel + 4);
  }

  if (hasChildhoodClub) {
    newState.fansRel = Math.min(100, newState.fansRel + 15);
    newState.reputation = Math.min(100, newState.reputation + 10);
    newState.morale = Math.min(100, newState.morale + 10);
    newState.aura = Math.min(100, (newState.aura || 0) + 2);
  }
  if (hasFound) {
    newState.fansRel = Math.min(100, newState.fansRel + 15);
    newState.morale = Math.min(100, newState.morale + 8);
    newState.aura = Math.min(100, (newState.aura || 0) + 3);
  }
  if (hasEsports) {
    newState.morale = Math.min(100, newState.morale + 4);
  }
  if (hasFashion) {
    newState.reputation = Math.min(100, newState.reputation + 6);
    newState.aura = Math.min(100, (newState.aura || 0) + 1);
  }
  if (hasWinery) {
    newState.morale = Math.min(100, newState.morale + 5);
  }

  // --- COMPREHENSIVE INCOME & SPENDING STREAMS ---
  // Performance & Development Multipliers
  let perfFactor = 1.0;
  if (averageRating >= 8.0) perfFactor = 1.35;
  else if (averageRating >= 7.4) perfFactor = 1.15;
  else if (averageRating >= 6.8) perfFactor = 0.95;
  else if (averageRating >= 6.2) perfFactor = 0.70;
  else perfFactor = 0.45; // Poor performance/benched severely docks appearance bonuses

  const ovrGrowth = currentAbility - (state.ovr || 60);
  let devFactor = 1.0;
  if (ovrGrowth >= 3) devFactor = 1.25;
  else if (ovrGrowth >= 1) devFactor = 1.10;
  else if (ovrGrowth === 0) devFactor = 0.90;
  else devFactor = 0.75; // Stagnant or regressing development docks bonuses

  // 1. Calculate Gross Salary based on actual negotiated contract details (scaled by durationRatio for half-seasons)
  let rawWeeklyWage = state.contractDetails?.wage || state.currentWage || 3; // in thousands (${getCurrency()}/wk)
  if (rawWeeklyWage > 2000) {
    // Sanitize legacy bug where wage was stored in raw euros instead of thousands
    rawWeeklyWage = Math.round(rawWeeklyWage / 1000);
  }
  const weeklyWage = rawWeeklyWage * 1000; // in /wk
  newState.currentWage = rawWeeklyWage;

  const baseSalary = Math.round(weeklyWage * 52 * durationRatio); // Actual contract earnings for this period
  const grossSalary = Math.round(baseSalary * Math.min(1.15, Math.max(0.6, (perfFactor + devFactor) / 2)));

  // 2. Calculate sponsorship strictly based on ACTIVE sponsor contract, or modest baseline (yearsLeft already updated at top of function on full season end)
  let grossSponsorship = 0;
  if (state.activeSponsor && state.activeSponsor.yearsLeft > 0) {
    grossSponsorship = Math.round(state.activeSponsor.annualPayout * durationRatio);
  } else {
    // Modest organic baseline sponsorship based on reputation & fans if no primary sponsor signed
    const repBonus = Math.max(0, (newState.reputation || 50) - 50) * 200;
    const fanBonus = Math.min(25000, Math.floor((newState.fans || 10000) * 0.02));
    grossSponsorship = Math.round((5000 + repBonus + fanBonus) * durationRatio);
  }

  // 3. Passive income from assets & Contractual Performance Bonuses
  let contractBonuses = 0;
  if (state.contractDetails) {
    const cd = state.contractDetails;
    const gBonus = (cd.goalBonus || 0) * goals * 1000;
    const aBonus = (cd.assistBonus || 0) * assists * 1000;
    const csBonus = (cd.cleanSheetBonus || 0) * cleanSheets * 1000;
    const tBonus = isHalfSeason !== "first" ? (cd.trophyBonus || 0) * trophies.length * 1000 : 0;
    contractBonuses = gBonus + aBonus + csBonus + tBonus;

    newState.contractDetails = {
      ...cd,
      yearsLeft: newState.contractYearsLeft ?? Math.max(0, (cd.yearsLeft || state.contractYearsLeft || 1) - (isHalfSeason !== "first" ? 1 : 0)),
    };
  }

  // Handle Loan Return to Parent Club at season end when loan spell concludes
  if (isHalfSeason !== "first" && newState.parentClub && (newState.contractYearsLeft || 0) <= 0) {
    const loanClubName = newState.club.name;
    const parentClubResolved = resolveClubInfo(newState.parentClub.name, CLUBS, currentYear);
    newState.club = parentClubResolved;
    newState.parentClub = undefined;
    newState.contractYearsLeft = 2;
    if (newState.contractDetails) {
      newState.contractDetails = {
        ...newState.contractDetails,
        yearsLeft: 2,
      };
    }
    events.push(
      `🔄 LOAN SPELL CONCLUDED: Completed your season-long loan at ${loanClubName} and returned to parent club ${parentClubResolved.name}.`
    );
  }

  const passiveEsports = hasEsports ? 150000 : 0;
  const passiveFashion = hasFashion ? 350000 : 0;
  const passiveWinery = hasWinery ? 200000 : 0;
  const passiveRealEstate = hasRealEstate ? 600000 : 0;
  const totalPassiveIncome = Math.round(
    (passiveEsports + passiveFashion + passiveWinery + passiveRealEstate) * durationRatio
  );

  const totalGrossIncome = grossSalary + contractBonuses + grossSponsorship + totalPassiveIncome;

  // 4. Spending & Deductions (Taxes, Agent Fees, Living Expenses & Maintenance)
  const taxAndAgent = Math.round(totalGrossIncome * 0.35); // 35% tax and agent commissions
  const baseLifestyleExpenses =
    Math.max(newState.reputation, newState.ovr || 50) > 90
      ? 200000
      : Math.max(newState.reputation, newState.ovr || 50) > 75
        ? 75000
        : 20000;
  const lifestyleExpenses = Math.round(baseLifestyleExpenses * durationRatio);

  let baseAssetMaintenance = 0;
  if (hasJet) baseAssetMaintenance += 150000;
  if (hasChildhoodClub) baseAssetMaintenance += 400000;
  if (hasRealEstate) baseAssetMaintenance += 80000;
  const assetMaintenance = Math.round(baseAssetMaintenance * durationRatio);

  const totalExpenses = taxAndAgent + lifestyleExpenses + assetMaintenance;
  const netSavings = totalGrossIncome - totalExpenses;

  const priorMoney =
    typeof state.money === "number" && Number.isFinite(state.money) ? state.money : 10000;
  const safeNetSavings = Number.isFinite(netSavings) ? netSavings : 0;
  newState.money = Math.max(0, priorMoney + safeNetSavings);

  // Dynamic Follower / Fan Growth Engine
  let baseFanGrowth = Math.floor(
    Math.max(newState.reputation || 30, newState.ovr || 50) * 1500 + (newState.aura || 0) * 5000,
  );
  if (averageRating > 8.0) baseFanGrowth *= 3.5;
  else if (averageRating > 7.4) baseFanGrowth *= 1.8;

  if (trophies.includes("Champions League")) baseFanGrowth += 500000;
  if (trophies.includes("World Cup")) baseFanGrowth += 1500000;
  if (individualAwards.includes("Ballon d'Or")) baseFanGrowth += 2000000;
  if (individualAwards.includes("Puskas Award")) baseFanGrowth += 300000;
  if (hasSocialManager) baseFanGrowth = Math.floor(baseFanGrowth * 1.5);

  newState.fans = Math.max(0, (newState.fans || 55000) + baseFanGrowth);

  if (player.lifestyle?.enabled) {
    const lsEffects = calculateLifestyleEffects(player, player.lifestyle);
    
    // Apply recovery bonus to fitness
    if (lsEffects.fatigueRecoveryBonus > 0) {
      newState.fitness = Math.min(100, newState.fitness + Math.round(lsEffects.fatigueRecoveryBonus * 100));
    }
    // Apply morale bonus
    if (lsEffects.moraleBonus > 0) {
      newState.morale = Math.min(100, newState.morale + lsEffects.moraleBonus);
    }
    // Apply aura bonus
    if (lsEffects.auraBonus > 0) {
      newState.aura = Math.min(100, (newState.aura || 0) + Math.round(lsEffects.auraBonus / 2));
    }

    // Family environment score calculation
    const famScore = calculateFamilyEnvironmentScore(player, player.lifestyle);
    player.lifestyle.familyEnvironmentScore = famScore;

    // Handle children growth & development
    if (player.lifestyle.children && player.lifestyle.children.length > 0) {
      player.lifestyle.children = player.lifestyle.children.map((child) =>
        generateChildDevelopment(child, player, famScore, newState.year)
      );
    }

    // Update lifestyle money and calculate detailed financial ledger
    player.lifestyle.money = newState.money;
    const ledger = calculateFinancialLedger(player, newState);
    player.lifestyle.financialLedger = ledger;

    // Append to Net Worth History
    if (!player.lifestyle.netWorthHistory) player.lifestyle.netWorthHistory = [];
    player.lifestyle.netWorthHistory.push({
      age: newState.age,
      year: newState.year,
      netWorth: ledger.netWorth,
      liquidCash: newState.money,
      totalAssets: ledger.savings + (ledger.netWorth - ledger.savings),
      totalDebt: player.lifestyle.debt || 0,
    });

    // Random Lifestyle event
    if (Math.random() < 0.25) {
      player.lifestyle.timeline.push({
        year: newState.year,
        type: "lifestyle",
        title: "Commercial Appearance & Endorsement Dividend",
        description: `Earned an appearance dividend of ${getCurrency()}${(ledger.income.sponsorships / 12).toFixed(0)} from personal branding.`,
      });
    }
  }

  const finLedger = player.lifestyle?.financialLedger;
  events.push(
    `📊 FINANCIAL & LIFESTYLE SUMMARY (Season ${newState.year}): ` +
    `Monthly Net Cashflow: +${formatSalaryMonthly((finLedger?.disposableIncome || netSavings / 12) / 1000)} | ` +
    `Gross Annual Income: ${getCurrency()}${((finLedger?.income.salary || grossSalary) / 1000000).toFixed(2)}M | ` +
    `Total Expenses & Taxes: -${getCurrency()}${((finLedger?.expenses.taxes || taxAndAgent) / 1000000).toFixed(2)}M | ` +
    `Calculated Net Worth: ${getCurrency()}${((finLedger?.netWorth || newState.money) / 1000000).toFixed(2)}M`
  );

  let retirementChance = 0;
  // Calculate dynamic expected retirement age based on the 4 longevity tiers (88+ Ironman, 76-87 Resilient, 55-75 Standard, <55 Early)
  const longevityVal = player.hiddenAttributes.longevity || 65;
  const baseTargetRetireAge =
    longevityVal >= 88
      ? 41.5
      : longevityVal >= 76
        ? 38.8
        : longevityVal >= 55 || updatedOvr >= 80
          ? 36.2
          : 34.2;
  const injuryContrib = (50 - player.hiddenAttributes.injuryRisk) * 0.08;
  const isUltraLongevity = longevityVal >= 88;
  const maxAllowedRetirementAge = player.position === "GK" ? 44 : (isUltraLongevity ? 43 : longevityVal >= 76 ? 40 : 38);
  const expectedRetirementAge = Math.max(
    34,
    Math.min(maxAllowedRetirementAge, Math.round(baseTargetRetireAge + injuryContrib)),
  );

  // Never evaluate retirement during mid-season (January) when matchesPlayable is only a half-season!
  if (isHalfSeason !== "first" && newState.age >= 31) {
    const sufferedSevereInjury = events.some(
      (e) =>
        e.includes("Catastrophic Injury") ||
        e.includes("Major Injury") ||
        e.includes("Permanent Physical Drop"),
    );

    // Prime & Healthy Protection: Never retire before age 34 if OVR >= 80 and not suffering severe/chronic injury
    const isHealthyPrimeStar =
      newState.age < 34 &&
      updatedOvr >= 80 &&
      (newState.injuryPenalty || 0) < 6 &&
      !sufferedSevereInjury;

    if (!isHealthyPrimeStar) {
      const ageDiff = newState.age - expectedRetirementAge;
      let baseChance = 0;
      if (ageDiff >= 0) {
        baseChance = 0.25 + ageDiff * 0.15;
      } else if (ageDiff >= -2) {
        baseChance = 0.02 + (2 + ageDiff) * 0.04;
      }

      // Add cumulative physical penalty weight - more permanent injuries make the body fail sooner
      const injuryAccumulationFactor = (newState.injuryPenalty || 0) * 0.04;

      // High active injury risk adds frustration
      const activeFrustrationFactor =
        player.hiddenAttributes.injuryRisk >= 70
          ? (player.hiddenAttributes.injuryRisk - 70) * 0.005
          : 0;

      // Severe/Catastrophic injury in the late career triggers a retirement boost
      let severeInjuryRetirementBoost = 0;
      if (sufferedSevereInjury && newState.age >= 32) {
        severeInjuryRetirementBoost =
          0.2 +
          player.hiddenAttributes.injuryRisk / 250 -
          player.hiddenAttributes.longevity / 450;
      }

      // Frustration from lack of playtime or benching in twilight years (only at age >= 33 and low OVR)
      let lowPlaytimeFactor = 0;
      const fullSeasonMatches = seasonResult.matches || matchesPlayable;
      if (fullSeasonMatches < 15 && newState.age >= 33 && updatedOvr < 80) {
        lowPlaytimeFactor =
          (15 - fullSeasonMatches) *
          0.02 *
          (1.5 - player.hiddenAttributes.longevity / 100);
      }

      // If the player just had a strong or legendary season, they are far less likely to retire
      let legendarySeasonFactor = 0;
      if (
        individualAwards.includes("Ballon d'Or") ||
        seasonResult.goals > 30 ||
        averageRating >= 7.8 ||
        updatedOvr >= 86
      ) {
        legendarySeasonFactor = -0.55; // Heavy reduction
      } else if (seasonResult.goals > 15 || averageRating >= 7.2 || updatedOvr >= 82 || (trophies.length > 0 && fullSeasonMatches >= 25)) {
        legendarySeasonFactor = -0.35; // Moderate reduction
      } else if (fullSeasonMatches >= 25 && averageRating >= 6.8) {
        legendarySeasonFactor = -0.20; // Still a solid starter
      }

      // If age < 35 and they are a regular starter, heavily penalize retirement
      if (newState.age < 35 && fullSeasonMatches >= 20) {
        legendarySeasonFactor -= 0.35;
      }

      retirementChance =
        baseChance +
        injuryAccumulationFactor +
        activeFrustrationFactor +
        severeInjuryRetirementBoost +
        lowPlaytimeFactor +
        legendarySeasonFactor;

      // Impose strict bounds & realistic absolute limits aligned with longevity tiers
      const isIronmanLongevity = (player.hiddenAttributes.longevity || 65) >= 76;
      if (player.position === "GK") {
        if (newState.age >= 42) retirementChance = Math.max(retirementChance, 0.45);
        if (newState.age >= 44) retirementChance = 1.0;
      } else {
        if (newState.age >= 38 && !isIronmanLongevity) retirementChance = Math.max(retirementChance, 0.55);
        if (newState.age >= 40 && isIronmanLongevity && !isUltraLongevity) retirementChance = Math.max(retirementChance, 0.65);
        if (newState.age >= 41 && !isUltraLongevity) retirementChance = 1.0;
        if (newState.age >= 43) retirementChance = 1.0;
      }

      if (retirementChance >= 1.0) {
        retirementChance = 1.0;
      } else {
        retirementChance = Math.min(0.98, Math.max(0, retirementChance));
      }
    }
  }

  if (retirementChance > 0 && Math.random() < retirementChance) {
    newState.isRetired = true;

    // Inject rich, dynamic narrative reasons into season events for excellent feedback
    const sufferedSevereInjury = events.some(
      (e) =>
        e.includes("Catastrophic Injury") ||
        e.includes("Major Injury") ||
        e.includes("Permanent Physical Drop"),
    );
    if (sufferedSevereInjury && newState.age >= 31) {
      events.push(
        `Forced Retirement: Battered by repeated physical breakages and a high susceptibility to trauma, ${player.name} decides to retire from professional football rather than endure another grueling physical rehabilitation cycle.`,
      );
    } else if ((newState.injuryPenalty || 0) >= 6) {
      events.push(
        `Medical Retirement: With a body failing under the weight of career-long physical wear and chronic injury penalties, ${player.name} makes the emotional decision to hang up their boots.`,
      );
    } else if ((seasonResult.matches || matchesPlayable) < 15 && newState.age >= 33) {
      events.push(
        `Frustration Retirement: Unable to lock down consistent starting matches in the twilight of their career, ${player.name} announces their departure from the pitch at age ${newState.age}.`,
      );
    } else if (newState.age >= expectedRetirementAge) {
      events.push(
        `Twilight Graduation: At ${newState.age} years of age, having stretched the biological boundaries of durability, ${player.name} gracefully announces their retirement from professional football as a timeless veteran.`,
      );
    } else {
      events.push(
        `Retirement: ${player.name} decides that the time is right to conclude their professional career, announcing their official retirement.`,
      );
    }
  }

  newState.careerSeasons = [...newState.careerSeasons, seasonResult];

  // Generate collectible cards
  const newCards = checkAndGenerateCards(player, newState, seasonResult);
  newState.cards = [...(newState.cards || []), ...newCards];

  // Generate magazines
  const newMagazines = checkAndGenerateMagazines(
    player,
    newState,
    seasonResult,
  );
  newState.magazines = [...(newState.magazines || []), ...newMagazines];

  if (newState.isRetired) {
    const topClubs = new Set(newState.careerSeasons.map((s) => s.club));
    const totalMatches = newState.careerSeasons.reduce(
      (sum, s) => sum + s.matches,
      0,
    );
    const totalGoals = newState.careerSeasons.reduce(
      (sum, s) => sum + s.goals,
      0,
    );
    const totalAssists = newState.careerSeasons.reduce(
      (sum, s) => sum + s.assists,
      0,
    );
    const totalTrophies = newState.careerSeasons.reduce(
      (sum, s) => sum + s.trophies.length,
      0,
    );
    const ballondors = newState.careerSeasons.reduce(
      (sum, s) => sum + (s.individualAwards.includes("Ballon d'Or") ? 1 : 0),
      0,
    );
    const ucls = newState.careerSeasons.reduce(
      (sum, s) => sum + (s.trophies.includes("Champions League") ? 1 : 0),
      0,
    );
    const worldCups = newState.careerSeasons.reduce(
      (sum, s) => sum + (s.trophies.includes("World Cup") ? 1 : 0),
      0,
    );
    const auraLevel = newState.aura || 0;

    let title = "A Career to Remember";
    if (
      ballondors >= 5 ||
      worldCups >= 2 ||
      totalGoals >= 800 ||
      auraLevel >= 90
    )
      title = "The Undisputed Football God";
    else if (ballondors >= 2 || totalGoals >= 600 || ucls >= 4)
      title = "A Defining Legend of a Generation";
    else if (totalGoals >= 400 || auraLevel >= 70) title = "A World-Class Icon";
    else if (totalGoals >= 150) title = "A Respected Professional";

    const paragraphs = [];

    let p1 = `When ${player.name} called time on their career at age ${newState.age}, the footballing world paused to reflect. Across ${totalMatches} appearances, yielding ${totalGoals} goals and ${totalAssists} assists, they carved a path of statistical brilliance. `;
    if (topClubs.size === 1) {
      p1 += `More than just the numbers, it was their absolute unwavering loyalty to one club that modern fans will never forget. A true one-club immortal. `;
    } else if (topClubs.size > 5) {
      p1 += `A true journeyman who proved their class in multiple cultures and systems across the continent. `;
    }
    paragraphs.push(p1);

    let p2 = `Silverware was a constant theme of their journey, lifting ${totalTrophies} major trophies. `;
    if (worldCups > 0)
      p2 += `Securing international glory with ${worldCups} World Cup triumph(s) cemented their place as a national hero. `;
    if (ucls > 0)
      p2 += `They conquered Europe's elite ${ucls} times in the Champions League. `;
    if (ballondors > 0)
      p2 += `Their individual dominance was recognized with ${ballondors} Ballon d'Or(s). `;
    else if (auraLevel >= 70 && ballondors === 0)
      p2 += `Despite not winning a Ballon d'Or, their magnificent Aura (${auraLevel}/100) commanded global respect and adoration far beyond mere golden balls. `;
    paragraphs.push(p2);

    let p3 = `Beyond the data, ${player.name} will be remembered for their distinctive presence. `;
    if (auraLevel >= 85)
      p3 += `They possessed a terrifying combination of flair, leadership, and raw star power that intimidated opponents before they even stepped onto the grass. `;
    else if (auraLevel >= 60)
      p3 += `A true professional who lead by example and was widely respected by teammates and rivals alike. `;
    else
      p3 += `They quietly went about their business, preferring to let their feet do the talking on the pitch. `;

    if ((newState.injuryPenalty || 0) >= 4) {
      p3 += `One is left to wonder 'what if?', as severe injuries undoubtedly robbed them of even greater heights. Yet, their resilience to fight back continuously was heroic in itself. `;
    }
    paragraphs.push(p3);

    let goatDebate =
      "Widely regarded as an excellent servant to the game, but sits a tier below the absolute immortals.";
    if (
      ballondors >= 4 ||
      (worldCups >= 1 && ucls >= 3 && totalGoals > 500) ||
      auraLevel >= 90
    ) {
      goatDebate = `The sports historians and pundits frequently place ${player.name} firmly inside the 'Greatest of All Time' debates alongside Messi and Pelé. Their unique blend of longevity, devastating peak performances, and an unparalleled Aura have redefined greatness for a new generation.`;
    } else if (
      ballondors >= 1 ||
      totalGoals > 400 ||
      ucls >= 2 ||
      auraLevel >= 75
    ) {
      goatDebate = `While not universally crowned the absolute GOAT, they are comfortably seated at the very highest table of legends. You cannot tell the story of this era of football without dedicating a massive chapter to them.`;
    }

    newState.careerCommentary = { title, paragraphs, goatDebate };
  }

  // ==========================================
  // DYNAMIC FOLLOWERS & SOCIAL MEDIA ECONOMY
  // ==========================================
  const currentFans = state.fans || 55000;
  const ratingFactor = Math.max(0.4, (seasonResult.averageRating - 5.8) * 1.8);
  let fansGainedList = Math.round(48000 * ratingFactor);

  if (seasonResult.goals > 0) fansGainedList += seasonResult.goals * 9000;
  if (seasonResult.assists > 0) fansGainedList += seasonResult.assists * 4500;
  if (seasonResult.cleanSheets > 0)
    fansGainedList += seasonResult.cleanSheets * 3500;

  let trophyMultiplierFactor = 1.0;
  if (seasonResult.trophies.includes("Champions League"))
    trophyMultiplierFactor += 0.85;
  if (seasonResult.trophies.includes("World Cup"))
    trophyMultiplierFactor += 1.6;
  if (seasonResult.trophies.some((t) => t.includes("Title")))
    trophyMultiplierFactor += 0.45;

  let awardMultiplierFactor = 1.0;
  if (seasonResult.individualAwards.includes("Ballon d'Or"))
    awardMultiplierFactor += 2.2;
  if (
    seasonResult.individualAwards.some(
      (a) => a.includes("Golden Boot") || a.includes("European Golden Shoe"),
    )
  )
    awardMultiplierFactor += 0.65;
  if (
    seasonResult.individualAwards.some((a) =>
      a.toLowerCase().includes("player of the season"),
    )
  )
    awardMultiplierFactor += 0.5;

  let archMultiplierFactor = 1.0;
  if (
    player.archetype === "Flamboyant Winger" ||
    player.archetype === "Showman" ||
    player.archetype?.toLowerCase().includes("winger")
  ) {
    archMultiplierFactor = 1.38;
  } else if (
    player.archetype === "Poacher" ||
    player.archetype?.toLowerCase().includes("striker")
  ) {
    archMultiplierFactor = 1.18;
  } else if (
    player.archetype === "Defensive Anchor" ||
    player.archetype?.toLowerCase().includes("gk")
  ) {
    archMultiplierFactor = 0.88;
  }

  const clubRepFactorValue = Math.max(0.65, (newState.club.reputation || 65) / 70);
  const totalGainedFollowers = Math.round(
    fansGainedList *
      trophyMultiplierFactor *
      awardMultiplierFactor *
      archMultiplierFactor *
      clubRepFactorValue,
  );

  // Save updated fans
  newState.fans = currentFans + (Number.isFinite(totalGainedFollowers) ? totalGainedFollowers : 0);

  // Contract duration milestone alerts (already decremented once above at season completion, preserving futureTransfer lengths)
  if (isHalfSeason !== 'first') {
    const remainingYears = Math.max(0, newState.contractYearsLeft ?? 0);
    newState.contractYearsLeft = remainingYears;

    if (remainingYears === 2) {
      events.push(`📑 Contract Milestone: 2 Years Remaining at ${newState.club.name}. Club executives are preparing preliminary extension talks.`);
    } else if (remainingYears === 1) {
      events.push(`⚠️ Contract Warning: Final 12 Months at ${newState.club.name}! Extension required to avoid entering the Bosman free transfer window.`);
    } else if (remainingYears === 0) {
      events.push(`⚡ Bosman Rule / Free Agency Active: Contract has officially expired! Full autonomy to sign lucrative pre-contracts or free agent offers.`);
    }
  }

  // ==========================================
  // DYNAMIC CAREER PREDICTIONS & MILESTONE ENGINE
  // ==========================================
  const baselineGoals = player.preCareerBaseline?.totalGoals || 0;
  const baselineAssists = player.preCareerBaseline?.totalAssists || 0;
  const baselineMatches = player.preCareerBaseline?.totalMatches || 0;
  const baselineTrophies =
    (player.preCareerBaseline?.leagueTitles || 0) +
    (player.preCareerBaseline?.championsLeagues || 0) +
    (player.preCareerBaseline?.worldCups || 0) +
    (player.preCareerBaseline?.continentalCups || 0);
  const baselineBdos = player.preCareerBaseline?.ballonDors || 0;

  const totalCareerGoals =
    baselineGoals +
    newState.careerSeasons.reduce((sum, s) => sum + s.goals, 0);
  const totalCareerAssists =
    baselineAssists +
    newState.careerSeasons.reduce((sum, s) => sum + s.assists, 0);
  const totalCareerMatches =
    baselineMatches +
    newState.careerSeasons.reduce((sum, s) => sum + s.matches, 0);
  const totalCareerTrophies =
    baselineTrophies +
    newState.careerSeasons.reduce((sum, s) => sum + s.trophies.length, 0);
  const totalCareerBallonDors =
    baselineBdos +
    newState.careerSeasons.reduce(
      (sum, s) => sum + (s.individualAwards.includes("Ballon d'Or") ? 1 : 0),
      0,
    );

  // Career Milestone Narratives (crossed this season)
  if (isHalfSeason !== "first") {
    const prevGoals = totalCareerGoals - goals;
    const prevAssists = totalCareerAssists - assists;
    const prevMatches = totalCareerMatches - seasonResult.matches;

    for (const gMilestone of [100, 200, 300, 500, 750, 1000]) {
      if (prevGoals < gMilestone && totalCareerGoals >= gMilestone) {
        const headline = `🎯 CAREER LANDMARK: ${player.name} Surpasses ${gMilestone} Official Senior Goals!`;
        events.push(headline);
        newState.inbox = [
          ...(newState.inbox || []),
          {
            id: `milestone_goals_${gMilestone}_${currentYear}`,
            date: `May ${currentYear + 1}`,
            sender: `${newState.club.name} Press Office`,
            subject: `${gMilestone} Career Goals — Historic Tribute`,
            content: `Supporters and football historians worldwide are celebrating after you crossed the ${gMilestone}-goal barrier during the ${currentYear}/${currentYear + 1} campaign (${totalCareerGoals} career goals).`,
            read: false,
            type: "award",
            priority: "high",
            actions: [
              { id: `act_praise_g_${gMilestone}`, label: "Thank the Supporters", actionType: "accept_praise" },
              { id: `act_bonus_g_${gMilestone}`, label: "Claim Milestone Bonus (€25k)", actionType: "claim_bonus" },
            ],
          },
        ];
      }
    }

    for (const aMilestone of [100, 200, 300]) {
      if (prevAssists < aMilestone && totalCareerAssists >= aMilestone) {
        events.push(`🎨 PLAYMAKING MILESTONE: ${player.name} Reaches ${aMilestone} Career Assists (${totalCareerAssists} total)!`);
      }
    }

    for (const mMilestone of [250, 500, 750]) {
      if (prevMatches < mMilestone && totalCareerMatches >= mMilestone) {
        events.push(`🏟️ IRONMAN MILESTONE: ${player.name} Celebrates ${mMilestone}+ Senior Appearances!`);
      }
    }
  }

  const compSeasonsNum = newState.careerSeasons.length;
  const standardRemainingYears = Math.max(1, 15 - compSeasonsNum);
  const avgGoalsPerCompletedSeason =
    compSeasonsNum > 0 ? totalCareerGoals / compSeasonsNum : 0;

  const initialPeakOvrValue =
    state.predictions?.initialPeakOVR ?? getPotentialValue(player);
  const currentExpectedPeakOvr = Math.max(
    newState.ovr || 55,
    state.predictions?.expectedPeakOVR || initialPeakOvrValue,
  );

  // Future goal pace adjustment
  const startingSeasonGoalExpectation = state.predictions?.initialGoals
    ? state.predictions.initialGoals / 15
    : 12;
  const weightTrendGoals =
    avgGoalsPerCompletedSeason > 0
      ? avgGoalsPerCompletedSeason * 0.45 + startingSeasonGoalExpectation * 0.55
      : startingSeasonGoalExpectation;
  const adjustedExpectedGoalsCount = Math.round(
    totalCareerGoals + weightTrendGoals * standardRemainingYears,
  );

  // Future trophies expectation adjustment
  const avgTrophiesPace =
    compSeasonsNum > 0 ? totalCareerTrophies / compSeasonsNum : 0.3;
  const adjustedExpectedTrophiesCount = Math.round(
    totalCareerTrophies +
      Math.max(avgTrophiesPace, 0.45) * standardRemainingYears,
  );

  // Ballon d'Or expect updates
  const origExpectBdos = state.predictions?.initialBallonDors || 0;
  const remainingExpectedBdosAdjusted = Math.max(
    0,
    origExpectBdos - totalCareerBallonDors,
  );
  const playerOvrLevelFactor =
    (newState.ovr || 70) >= 90
      ? 1.05
      : (newState.ovr || 70) >= 84
        ? 0.35
        : 0.05;
  const adjustedExpectedBallonDorsCount =
    totalCareerBallonDors +
    Math.round(remainingExpectedBdosAdjusted * playerOvrLevelFactor);

  // Dynamic Legacy Ranking expect adjustments
  let adjustedExpectRankingValue =
    state.predictions?.expectedLegacyRanking ?? 220;
  if (totalCareerBallonDors > 0) {
    adjustedExpectRankingValue = Math.min(adjustedExpectRankingValue, 12);
  }
  if (newState.ovr && newState.ovr >= 92) {
    adjustedExpectRankingValue = Math.min(adjustedExpectRankingValue, 8);
  }
  if (totalCareerGoals > 320) {
    adjustedExpectRankingValue = Math.min(adjustedExpectRankingValue, 20);
  } else if (totalCareerGoals > 150) {
    adjustedExpectRankingValue = Math.min(adjustedExpectRankingValue, 90);
  }

  newState.predictions = {
    expectedBallonDors: adjustedExpectedBallonDorsCount,
    expectedGoals: adjustedExpectedGoalsCount,
    expectedTrophies: adjustedExpectedTrophiesCount,
    expectedLegacyRanking: adjustedExpectRankingValue,
    expectedPeakOVR: currentExpectedPeakOvr,
    initialBallonDors: state.predictions?.initialBallonDors ?? origExpectBdos,
    initialGoals: state.predictions?.initialGoals ?? 200,
    initialTrophies: state.predictions?.initialTrophies ?? 5,
    initialLegacyRanking: state.predictions?.initialLegacyRanking ?? 200,
    initialPeakOVR: initialPeakOvrValue,
  };

  // ==========================================
  // GENERATING SEASON SOCIAL CHATTER FEED
  // ==========================================
  const newSeasonSocialPosts = generateSeasonSocialFeed(
    player,
    seasonResult,
    newState,
  );
  newState.socialFeed = [
    ...newSeasonSocialPosts,
    ...(state.socialFeed || []),
  ].slice(0, 30); // Store up to 30 posts to save memory

  // Evaluate and progress records lived during player's career
  const { updatedBook, newBrokenEvents } = evaluateAndProgressRecords(
    { ...player, recordsBook: state.recordsBook, goatScore: player.goatScore },
    newState.careerSeasons,
    newState.year,
    newState.club.name,
  );

  newState.recordsBook = updatedBook;
  newState.recordsHistory = [
    ...(state.recordsHistory || []),
    ...newBrokenEvents,
  ];

  // Create notifications or events for broken records
  newBrokenEvents.forEach((evt) => {
    events.push(
      `🏆 RECORD SHATTERED: Broke the all-time record for '${evt.recordName}' with ${evt.newValue}! (Previous holder: ${evt.previousHolder} with ${evt.previousValue})`,
    );
  });

  enrichSeasonResult(player, newState, seasonResult);

  // --- INBOX MESSAGE GENERATOR ---
  const generateId = () => Math.random().toString(36).substr(2, 9);
  
  const generateInboxMessages = () => {
    const messages = [];
    const dateStr = isHalfSeason === "first" ? `January ${currentYear}` : `June ${currentYear}`;
    
    // Construct rich stage stats breakdown
    const totalM = Math.max(1, seasonResult.matches);
    const leagueM = Math.max(1, Math.round(totalM * 0.68));
    const cupM = Math.max(0, Math.round(totalM * 0.16));
    const euroM = Math.max(0, totalM - leagueM - cupM);

    const leagueG = Math.round(seasonResult.goals * 0.70);
    const cupG = Math.round(seasonResult.goals * 0.18);
    const euroG = Math.max(0, seasonResult.goals - leagueG - cupG);

    const leagueA = Math.round(seasonResult.assists * 0.72);
    const cupA = Math.round(seasonResult.assists * 0.16);
    const euroA = Math.max(0, seasonResult.assists - leagueA - cupA);

    const stageStats: import("../types").StageStat[] = [
      {
        stageName: `${playedClub.league || "Domestic League"} Stage`,
        matches: leagueM,
        goals: leagueG,
        assists: leagueA,
        avgRating: seasonResult.averageRating,
        cleanSheets: Math.round((seasonResult.cleanSheets || 0) * 0.7),
        highlight: seasonResult.leagueFinish ? `Finished #${seasonResult.leagueFinish} in league standings` : `Core starting XI performer`
      },
      {
        stageName: `Domestic Cup Stage`,
        matches: cupM,
        goals: cupG,
        assists: cupA,
        avgRating: Math.min(9.9, +(seasonResult.averageRating + (cupG > 2 ? 0.25 : 0)).toFixed(2)),
        cleanSheets: Math.round((seasonResult.cleanSheets || 0) * 0.18),
        highlight: cupG > 0 ? `Key goalscorer in knockout rounds` : `Solid tactical presence in cup ties`
      }
    ];

    if (euroM > 0) {
      stageStats.push({
        stageName: `Continental / Champions Cup Stage`,
        matches: euroM,
        goals: euroG,
        assists: euroA,
        avgRating: Math.min(9.9, +(seasonResult.averageRating + (euroG > 1 ? 0.3 : -0.1)).toFixed(2)),
        cleanSheets: Math.round((seasonResult.cleanSheets || 0) * 0.12),
        highlight: `Continental lights pressure & high-octane fixtures`
      });
    }

    const extraCupTrophies = (seasonResult.trophies || []).filter((tr) =>
      /super cup|supercopa|supercoppa|supertaça|shield|trophée|challenge des champions|cruyff|cruijff|superpuchar|campeón|recopa|campeones|mtn 8|club world|intercontinental|carabao|efl cup|league cup|coupe de la ligue|taça da liga|ekstraklasa cup/i.test(tr)
    );
    for (const tr of extraCupTrophies) {
      const isOneOff = /super|shield|trophée|cruyff|cruijff|recopa|campeones|campeón|supertaça|mtn 8|intercontinental/i.test(tr);
      stageStats.push({
        stageName: tr,
        matches: isOneOff ? 1 : 4,
        goals: seasonResult.goals >= 12 ? 1 : 0,
        assists: seasonResult.assists >= 6 ? 1 : 0,
        avgRating: Math.min(9.9, +(seasonResult.averageRating + 0.25).toFixed(2)),
        highlight: `🏆 Champions! Lifted the ${tr}`
      });
    }

    if (activeTournament) {
      stageStats.push({
        stageName: `${player.nation} International Duty`,
        matches: activeTournament.playerStats.matches,
        goals: activeTournament.playerStats.goals,
        assists: activeTournament.playerStats.assists,
        avgRating: Math.min(9.9, +(seasonResult.averageRating + 0.1).toFixed(2)),
        highlight: activeTournament.winner === player.nation ? "🏆 CHAMPIONS!" : `Represented ${player.nation} in ${activeTournament.type}`
      });
    }

    const keyMetrics: import("../types").KeyMetric[] = [
      { label: "Overall Rating", value: seasonResult.averageRating, badge: seasonResult.averageRating >= 7.5 ? "EXCELLENT" : "SOLID" },
      { label: "Goal Contributions", value: seasonResult.goals + seasonResult.assists, badge: `${seasonResult.goals}G / ${seasonResult.assists}A` },
      { label: "Pass Accuracy", value: `${seasonResult.passAccuracy || 84}%`, badge: "PRECISION" },
      { label: "Manager Trust", value: `${Math.min(99, Math.max(50, Math.round(seasonResult.averageRating * 11.8)))}%`, badge: "HIGH" },
      { label: "Market Value", value: `${getCurrency()}${seasonResult.marketValue || 12}M`, badge: "VALUATION" }
    ];

    // Season stats review (end of season / mid season)
    if (isHalfSeason === "second") {
       messages.push({
         id: generateId(),
         date: dateStr,
         sender: `${playedClub.name} Analytics Dept.`,
         subject: `📊 End of Season Stage & Stats Review (${currentYear})`,
         content: `Season ${currentYear} has officially drawn to a close. Below is the full breakdown of your performance across all competition stages and key statistical metrics.\n\nManager's Final Assessment: ${seasonResult.seasonReview?.grade || 'A'}\nBiggest Highlight: ${seasonResult.seasonReview?.biggestAchievement || 'Strong campaign across all competitions'}\n\nReview the stage stats card attached below for detailed match-by-match breakdowns.`,
         read: false,
         type: 'stats',
         priority: 'high',
         stageStats,
         keyMetrics,
         actions: [
           { id: 'ack_stats', label: 'Acknowledge Season Report', actionType: 'reply' },
           { id: 'claim_bonus', label: 'Claim Performance Bonus', actionType: 'claim_bonus' }
         ]
       });
    } else {
       messages.push({
         id: generateId(),
         date: dateStr,
         sender: `${playedClub.name} Analytics Dept.`,
         subject: `📊 Mid-Season Stage & Stats Report (${currentYear})`,
         content: `We have reached the mid-way point of the ${currentYear} season. Your performances across the league and cup stages have been documented below.\n\nKeep up the high intensity during the second half of the campaign!`,
         read: false,
         type: 'stats',
         priority: 'normal',
         stageStats,
         keyMetrics,
         actions: [
           { id: 'ack_mid', label: 'Acknowledge Mid-Season Review', actionType: 'reply' }
         ]
       });
    }

    // Tactical Analysis Message from Head Coach
    messages.push({
      id: generateId(),
      date: dateStr,
      sender: `Coach ${newState.manager?.name || "Manager"} (${playedClub.name})`,
      subject: `⚽ Tactical Feedback & Development Notes`,
      content: `Dear ${player.name},\n\nI wanted to personally reach out regarding your tactical execution. You've completed ${seasonResult.keyPasses || Math.round(seasonResult.matches * 1.5)} key passes and made ${seasonResult.tackles || Math.round(seasonResult.matches * 1.2)} tackles this period.\n\nOur tactical setup relies heavily on your decision-making under pressure. Your passing accuracy stands at ${seasonResult.passAccuracy || 84}%.\n\nKeep pushing in training. The starting spot is yours to command.`,
      read: false,
      type: 'tactics',
      keyMetrics: [
        { label: "Key Passes", value: seasonResult.keyPasses || Math.round(seasonResult.matches * 1.5) },
        { label: "Tackles Won", value: seasonResult.tackles || Math.round(seasonResult.matches * 1.2) },
        { label: "MOTM Awards", value: seasonResult.motms || Math.round(seasonResult.goals / 3) }
      ],
      actions: [
        { id: 'thank_coach', label: 'Thank Coach & Accept Notes', actionType: 'reply' }
      ]
    });

    // Fan Association Letter
    if (seasonResult.goals > 3 || seasonResult.assists > 3) {
      messages.push({
        id: generateId(),
        date: dateStr,
        sender: `${state.club.name} Official Supporters Club`,
        subject: `❤️ Fan Mail: Shirt Sales & Player of the Month Praise`,
        content: `To ${player.name},\n\nOn behalf of the official supporters club, we want to thank you for your commitment on the pitch! Your shirt is currently the #1 top seller in the stadium store.\n\nThe fans chant your name in the 80th minute every matchday. Never stop fighting for the crest!`,
        read: false,
        type: 'fan_mail',
        priority: 'normal',
        actions: [
          { id: 'reply_fans', label: 'Send Thanks to Supporters', actionType: 'accept_praise' }
        ]
      });
    }

    // Transfers
    if (state.pendingTransfer && state.pendingTransfer.isTransfer) {
       const formattedFee = formatTransferFee(state.pendingTransfer.transferInfo?.fee, "Free Transfer");
       const feeSentence = (state.pendingTransfer.transferInfo?.fee || 0) > 0
         ? `for a fee of ${formattedFee}`
         : `on a ${formattedFee.toLowerCase()}`;
       messages.push({
         id: generateId(),
         date: dateStr,
         sender: `${newState.club.name} Board`,
         subject: `Transfer & Contract Confirmation: ${newState.club.name}`,
         content: `Your transfer to ${newState.club.name} has been processed ${feeSentence}. Your new salary is ${formatSalaryYearly(state.pendingTransfer.transferInfo?.wage || 0)}.\n\nWelcome to your new home! All contract terms have been verified by the board.`,
         read: false,
         type: 'transfer',
         priority: 'urgent',
         keyMetrics: [
           { label: "Transfer Fee", value: formattedFee },
           { label: "Salary", value: `${formatSalaryYearly(state.pendingTransfer.transferInfo?.wage || 0)}` },
           { label: "Squad Role", value: state.squadRole || "Key Starter" }
         ],
         actions: [
           { id: 'ack_transfer', label: 'Accept & Sign Contract', actionType: 'reply' }
         ]
       });
    }

    // Injuries
    if (daysInjured > 14) {
       messages.push({
         id: generateId(),
         date: dateStr,
         sender: `${state.club.name} Medical Team`,
         subject: `🏥 Medical Update: Extended Rehabilitation Protocol`,
         content: `You have missed ${daysInjured} days due to injury in this half of the season. Please focus on your recovery plan to avoid chronic issues.\n\nOur physio team has prepared an individualized rehab regime for you.`,
         read: false,
         type: 'injury',
         priority: 'high',
         keyMetrics: [
           { label: "Days Injured", value: daysInjured, badge: "REHAB" },
           { label: "Recovery Status", value: "85%", badge: "PROGRESSING" }
         ]
       });
    }

    // National Team Call / Tournament
    if (activeTournament) {
       const faName = getNationalFA(player.nation);
       const isConcluded = activeTournament.currentStage === "FINISHED";
       
       let txt = `OFFICIAL SQUAD SELECTION NOTICE\n\nDear ${player.name},\n\nWe are delighted to confirm your inclusion in the ${player.nation} senior squad for the ${activeTournament.type} (${currentYear}).\n\nYour stellar performances, work ethic, and leadership at club level have earned you a place in the squad.\n\n`;

       if (isConcluded) {
         txt += `--- TOURNAMENT RECAP ---\nResult for ${player.nation}: `;
         if (activeTournament.winner === player.nation) txt += `CHAMPIONS OF THE ${activeTournament.type.toUpperCase()}! 🏆`;
         else if (!activeTournament.isPlayerEliminated && activeTournament.currentStage === "FINISHED") txt += `Runners-Up (Finalists)`;
         else txt += `Eliminated in ${activeTournament.currentStage}`;

         txt += `\n\nYour Tournament Statistics:\n• Matches Played: ${activeTournament.playerStats.matches}\n• Goals Scored: ${activeTournament.playerStats.goals}\n• Assists: ${activeTournament.playerStats.assists}`;
       } else {
         txt += `Report to the national team training camp immediately. Wear the shirt with pride and lead ${player.nation} to glory on the international stage!\n\nBest regards,\nHead Coach & Selection Panel\n${faName}`;
       }
       
       messages.push({
         id: generateId(),
         date: dateStr,
         sender: faName,
         subject: `🌍 OFFICIAL CALL-UP: ${player.nation} Squad for ${activeTournament.type} ${currentYear}`,
         content: txt,
         read: false,
         type: 'national',
         priority: 'urgent',
         actions: [
           { id: 'accept_callup', label: 'Confirm National Call-up', actionType: 'reply' }
         ]
       });
    }

    // Awards
    if (individualAwards.length > 0) {
       messages.push({
         id: generateId(),
         date: dateStr,
         sender: 'Global Football Association',
         subject: '🏆 Official Accolade: Individual Award Notice!',
         content: `You have been awarded the following individual accolades for your extraordinary season:\n\n${individualAwards.join('\n')}`,
         read: false,
         type: 'award',
         priority: 'urgent',
         actions: [
           { id: 'accept_award', label: 'Accept Accolades & Trophies', actionType: 'accept_praise' }
         ]
       });
     }

    return messages;
  };

  const newMessages = generateInboxMessages();

  newState.inbox = [...(state.inbox || []), ...newMessages];
  newState.divisionOverrides = exportCareerDivisionOverrides();
  newState.evolvedWorldYear = getLastEvolvedWorldYear();
  return { season: seasonResult, newState };
};

// =========================================================
// HELPER FOR RICH SOCIAL MEDIA FEED COMMUNICATIONS
// =========================================================
export const generateSeasonSocialFeed = (
  player: CustomPlayer,
  season: SeasonResult,
  newState: JourneyState,
): SocialPost[] => {
  const posts: SocialPost[] = [];
  const year = season.year;
  const name = player.name;
  const club = season.club || newState.club?.name || "FC";
  const leagueName = season.league || newState.club?.league || "the league";
  const clubTier = leagueName ? getLeagueTier(leagueName) : (newState.club?.tier || 2);
  const ovr = newState.ovr || player.ovr || 72;
  const age = newState.age || season.age || 22;
  const fans = newState.fans || 50000;
  const pos = (player.position || "ST").toUpperCase();
  const isGK = pos === "GK";
  const isDefender = ["CB", "LB", "RB", "LWB", "RWB", "CDM", "DM"].includes(pos);
  const isMidfielder = ["CM", "CAM", "LM", "RM"].includes(pos);
  const isMidSeason = Boolean(newState.isMidSeason);
  const isYouthStage = age <= 21;
  const isVeteranStage = age >= 32;
  const isModern = year >= 2008;

  const ratingText = season.averageRating.toFixed(2);
  const goalsVal = season.goals;
  const assistsVal = season.assists;
  const cleanSheetsVal = season.cleanSheets || 0;
  const isOutstanding = season.averageRating >= 7.6;
  const isSolid = season.averageRating >= 6.95 && season.averageRating < 7.6;

  const statLine = isGK
    ? `${season.matches} appearances and ${cleanSheetsVal} clean sheets`
    : isDefender
      ? `${season.matches} appearances, ${cleanSheetsVal} clean sheets, and ${goalsVal + assistsVal} goal involvements`
      : `${season.matches} appearances, ${goalsVal} goals, and ${assistsVal} assists`;

  const stagePhrase = isMidSeason ? "through the first half of the season" : `across the ${leagueName} campaign`;

  // 1. Core Summary News Post scaled to Tier, Player Level, Stage & Position
  let summaryContent = "";
  if (isOutstanding) {
    if (clubTier === 1 && ovr >= 82) {
      summaryContent = `🚨 STANDOUT ${isMidSeason ? "MID-SEASON" : "CAMPAIGN"}: ${name} set ${leagueName} alight for ${club} — ${statLine} at a ${ratingText} average rating! ${isYouthStage ? "A breakout star on the big stage." : isVeteranStage ? "Leading by example at the highest level." : "Peak-level consistency."}`;
    } else {
      summaryContent = `⭐ ${isMidSeason ? "WINTER CHECKPOINT" : "SEASON REVIEW"}: ${name} was ${club}'s brightest spark ${stagePhrase}, posting ${statLine} (${ratingText} avg rating). ${clubTier >= 3 ? "Higher-division scouts are taking notes." : "Top-tier consistency."}`;
    }
  } else if (isSolid) {
    summaryContent = `${isMidSeason ? "Mid-season" : "Season"} summary for ${name} at ${club}: ${statLine} with a ${ratingText} average rating ${stagePhrase}. ${isYouthStage ? "Valuable senior minutes banked." : "Reliable shift in the squad."}`;
  } else {
    summaryContent = `A demanding spell for ${name} at ${club}, averaging ${ratingText} across ${season.matches} outings ${stagePhrase}. Focus turns to sharper form in the ${isMidSeason ? "second half" : "next campaign"}.`;
  }

  const summaryEngage = scaleEngagement(
    isOutstanding ? 52000 : isSolid ? 14000 : 8500,
    clubTier,
    ovr,
    fans,
    year,
  );

  posts.push({
    id: `season_${year}_${isMidSeason ? "mid" : "full"}_summary`,
    sender: isModern ? (clubTier <= 2 ? "Squawka Live" : `${leagueName} Analytics`) : "Matchday Chronicle",
    username: isModern ? (clubTier <= 2 ? "Squawka" : "LeagueAnalytics") : "MatchdayChronicle",
    avatarColor: clubTier === 1 ? "bg-red-600" : "bg-slate-800",
    verified: clubTier <= 2,
    content: summaryContent,
    likes: summaryEngage.likes,
    reposts: summaryEngage.reposts,
    type: "breaking",
    year,
    comments: [
      {
        id: `com_1_${year}_${isMidSeason ? "m" : "f"}`,
        username: "TacticalNotebook",
        avatarColor: "bg-emerald-600",
        text: isOutstanding
          ? isGK
            ? "Shot-stopping and box command kept them in games week after week."
            : isDefender
              ? "Composed in duels and sharp reading danger early."
              : "Movement between the lines and end product stood out every match."
          : "Solid base to build from—tightening consistency over long stretches is key.",
        likes: Math.max(8, Math.round(summaryEngage.likes * 0.014)),
        verified: false,
      },
      {
        id: `com_2_${year}_${isMidSeason ? "m" : "f"}`,
        username: "TouchlineBrief",
        avatarColor: "bg-zinc-700",
        text: isYouthStage
          ? `Still only ${age}, and logging real senior minutes at ${club} is huge for his curve.`
          : isVeteranStage
            ? "Experience shows in how he manages tempo during tight fixtures."
            : "Step-by-step growth across a long calendar.",
        likes: Math.max(5, Math.round(summaryEngage.likes * 0.008)),
        verified: clubTier <= 2,
      },
    ],
  });

  // 2. Specific Trophies Post
  if (season.trophies.length > 0) {
    const trophyTitles = season.trophies.join(", ");
    const hasMajorCup = season.trophies.some((t) =>
      /champions league|world cup|premier league|la liga|serie a|bundesliga|ligue 1|euro|copa/i.test(t),
    );
    const trophyEngage = scaleEngagement(hasMajorCup ? 135000 : 28000, clubTier, ovr, fans, year);

    posts.push({
      id: `season_${year}_trophy`,
      sender: clubTier <= 2 && isModern ? "433 Media" : `${club} Supporters Trust`,
      username: clubTier <= 2 && isModern ? "433" : `${club.replace(/[^a-zA-Z0-9]/g, "")}Fans`,
      avatarColor: "bg-slate-950 border border-slate-800",
      verified: clubTier <= 2,
      content: `SILVERWARE SECURED! 🏆 ${name} and ${club} celebrate lifting the ${trophyTitles} after a memorable ${year} campaign for the supporters!`,
      likes: trophyEngage.likes,
      reposts: trophyEngage.reposts,
      type: "celebration",
      year,
      comments: [
        {
          id: `com_t1_${year}`,
          username: "MatchdayPulse",
          avatarColor: "bg-sky-600",
          text: "Clutch run down the final stretch—scenes in the away end!",
          likes: Math.max(12, Math.round(trophyEngage.likes * 0.018)),
          verified: false,
        },
        {
          id: `com_t2_${year}`,
          username: "RivalWatch",
          avatarColor: "bg-neutral-600",
          text: "Earned it this year—now the target is on their backs next season.",
          likes: Math.max(6, Math.round(trophyEngage.likes * 0.007)),
          verified: false,
        },
      ],
    });
  }

  // 3. Specific Individual Awards Post
  if (season.individualAwards.length > 0) {
    const awardList = season.individualAwards.join(", ");
    const isBdo = season.individualAwards.includes("Ballon d'Or");
    const awardEngage = scaleEngagement(isBdo ? 260000 : 52000, clubTier, ovr, fans, year);

    posts.push({
      id: `season_${year}_awards`,
      sender: isBdo ? "France Football News" : `${leagueName} Awards Desk`,
      username: isBdo ? "ballondor" : "LeagueAwards",
      avatarColor: "bg-yellow-800",
      verified: isBdo || clubTier <= 2,
      content: isBdo
        ? `GOLDEN CROWN! 👑 ${name} wins the ${year} Ballon d'Or! A landmark night cementing his place at the summit of world football.`
        : `HONORS LIST! 🏅 ${name} takes home ${awardList} — fitting recognition after an impressive run with ${club}.`,
      likes: awardEngage.likes,
      reposts: awardEngage.reposts,
      type: "award",
      year,
      comments: [
        {
          id: `com_a1_${year}`,
          username: "FootballIsArt",
          avatarColor: "bg-blue-600",
          text: isBdo ? "An all-time peak campaign. Unarguable winner." : "Well deserved recognition across the full year.",
          likes: Math.max(14, Math.round(awardEngage.likes * 0.02)),
          verified: true,
        },
      ],
    });
  }

  // 4. Interactive Fan Poll tailored to Player Stage, Tier & Position
  let queryPoll = `Where does ${name} stand in ${leagueName} right now?`;
  let pollOptionsArray = [
    "Key difference-maker",
    "Growing into the role",
    "Underrated contributor",
    "Needs a bigger jump",
  ];
  let votesPreset = [46, 26, 20, 8];

  if (season.averageRating >= 7.85 && (clubTier === 1 || ovr >= 84)) {
    queryPoll = isGK
      ? `Is ${name} currently the best goalkeeper in ${leagueName}?`
      : `Is ${name} performing at world-class level right now?`;
    pollOptionsArray = [
      "Clear #1 in form",
      "Top 3 easily",
      "Strong contender",
      "Need to see it in UCL knockouts",
    ];
    votesPreset = [58, 25, 12, 5];
  } else if (isYouthStage) {
    queryPoll = `What is the best next step for ${age}-year-old ${name} at ${club}?`;
    pollOptionsArray = [
      "Keep building at current club",
      "Push for a regular starting spot",
      "Loan move for 90-min weeks",
      "Step up to a higher division",
    ];
    votesPreset = [44, 34, 13, 9];
  } else if (season.averageRating < 6.85) {
    queryPoll = `What held ${name} back most ${isMidSeason ? "in the first half" : "this season"}?`;
    pollOptionsArray = [
      "Tactical fit in system",
      "Match sharpness & fitness",
      "Confidence dip",
      "Needs a fresh club environment",
    ];
    votesPreset = [36, 38, 16, 10];
  }

  const pollEngage = scaleEngagement(14000, clubTier, ovr, fans, year);
  const pollScale = Math.max(4, Math.round(pollEngage.likes / 320));

  posts.push({
    id: `season_${year}_${isMidSeason ? "mid" : "full"}_poll`,
    sender: clubTier <= 2 ? "Futbol Pollster" : `${leagueName} Fan Vote`,
    username: clubTier <= 2 ? "FanVoxPolls" : "LeagueFanVote",
    avatarColor: "bg-indigo-900",
    verified: false,
    content: `📊 FAN POLL: ${queryPoll}`,
    likes: pollEngage.likes,
    reposts: pollEngage.reposts,
    type: "poll",
    year,
    poll: {
      question: queryPoll,
      options: pollOptionsArray,
      votes: votesPreset.map((v) => Math.max(10, v * pollScale + Math.floor(Math.random() * 18))),
    },
    comments: [],
  });

  // 5. Position & Performance-accurate Reaction / Banter Post
  let memeMessage = `${name} putting in a tireless shift for ${club} ${isMidSeason ? "heading into winter" : "all season long"}. ⚽`;
  if (isGK && cleanSheetsVal >= 15) {
    memeMessage = `Strikers checking the ${club} team sheet and seeing ${name} in goal with ${cleanSheetsVal} clean sheets: "Guess we're aiming for the woodwork today." 🧤🔒`;
  } else if (!isGK && !isDefender && goalsVal >= 28) {
    memeMessage = `Opposing defenders seeing ${name} named in the ${club} starting XI after ${goalsVal} goals: "Might double-mark him from the tunnel." 💀⚽`;
  } else if (isDefender && season.averageRating >= 7.5) {
    memeMessage = `${name} sweeping up every long ball into ${club}'s box like he owns the penalty area. Brick wall. 🧱`;
  } else if (season.averageRating < 6.7) {
    memeMessage = `Supporters scanning the heat map trying to track ${name} during away fixtures ${isMidSeason ? "this autumn" : "this year"}: 🔎🧐`;
  } else if (season.trophies.includes("Champions League")) {
    memeMessage = `Everyone: "It's too tough for ${club} to conquer Europe!"\n${name}: "Hold my medal." 🏆🍾`;
  } else if (isMidfielder && assistsVal >= 12) {
    memeMessage = `${name} threading ${assistsVal} assists for ${club} like he plays with an aerial camera view. 🎯`;
  }

  const memeEngage = scaleEngagement(36000, clubTier, ovr, fans, year);

  posts.push({
    id: `season_${year}_${isMidSeason ? "mid" : "full"}_meme`,
    sender: clubTier <= 2 ? "Terrace Banter FC" : "Matchday Terraces",
    username: clubTier <= 2 ? "TerraceBanterFC" : "MatchdayTerraces",
    avatarColor: "bg-amber-600",
    verified: clubTier <= 2,
    content: memeMessage,
    likes: memeEngage.likes,
    reposts: memeEngage.reposts,
    type: "meme",
    year,
    comments: [
      {
        id: `com_m1_${year}_${isMidSeason ? "m" : "f"}`,
        username: "SundayLeagueHero",
        avatarColor: "bg-green-700",
        text: "Too accurate 😂",
        likes: Math.max(8, Math.round(memeEngage.likes * 0.02)),
        verified: false,
      },
    ],
  });

  return posts;
};
