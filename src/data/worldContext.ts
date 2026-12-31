import { Club, CustomPlayer, JourneyState, Manager } from "../types";
import { CLUBS } from "./db";
import { MANAGERS, getEraAdjustedClubs } from "../engine/SimulationEngine";
import { RAW_PLAYERS } from "./players";
import { formatSalaryYearly } from "../utils/contractFormatter";
import { getGameStorage } from "../utils/storage";
import {
  calculateRealisticBenchmarkWage,
  isClubOfferRealistic,
  isEraSunsetDestination,
  getEraEconomicFactors,
} from "../utils/transferEconomics";
import { calculateEraTransferFee } from "../utils/ovrSystem";
import { getRivalryInfo, getHomecomingInfo, RivalryInfo, HomecomingInfo } from "./clubRivalries";

export const getRandomInt = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min + 1)) + min;
export const sample = <T>(arr: T[]) => arr[getRandomInt(0, arr.length - 1)];

const CLUB_SITUATIONS = [
  "They are undergoing a massive rebuild project.",
  "They have a golden generation of academy graduates coming through.",
  "They are desperate to replace their retiring club legend.",
  "They have unlimited funds after a massive takeover.",
  "They are aiming to finally break their Champions League curse.",
  "They are struggling with a toxic dressing room culture.",
  "They want you to be the centerpiece of a newly assembled super-team.",
  "They are a sleeping giant looking to return to their former glory.",
  "They have heavily invested in data analytics and identified you as their missing piece.",
  "They want you to mentor their promising young squad.",
  "They just won the league and want to build a dynasty.",
  "They narrowly avoided relegation and need a savior.",
  "They are restricted by financial fair play and need immediate cheap impact.",
  "They are shifting their entire club philosophy and need a pioneer.",
  "They want you to help them finally overthrow their bitter rivals.",
  "The owners are demanding a brand-oriented tactical philosophy focusing on high-octane offensive thrill.",
  "The club is recovering after a chaotic season that saw them drop from the Champions League spots.",
  "They are trying to assemble a high-intensity squad specifically structured to break the historic dominance of their league rivals.",
  "They are heavily backed by a new sovereign wealth fund and have astronomical budgets to acquire world-class talent.",
  "They are transitioning from older superstars to a hunger-based model of elite young players who press relentlessly.",
  "The club is mired in heavy board-room politics, and the sporting director is searching for a figurehead signing to save his job.",
  "They have a world-famous stadium renovation underway, and are building a glitzy new era on and off the pitch.",
  "An ultra-defensive legendary manager has taken over, and they want you to be the lone lethal spearhead on counter-attacks.",
  "They are suffering from extreme financial distress and need local/foreign stars to sign on highly incentivized, bonus-heavy structures.",
  "They just appointed an elite tactical master from the Pep/Klopp school who demands absolute spatial and structural positional intelligence.",
  "They are a historically safe mid-table side whose passionate fanbase is sick of mediocrity and crying out for legendary ambition.",
  "They are a classic historic brand whose tactical identity revolves around pure wing play and whipped crosses.",
];

const MANAGER_SITUATIONS = [
  "is known for aggressively rotating the squad.",
  "demands high pressing and relentless stamina.",
  "gives complete creative freedom to star players.",
  "has a reputation for being tactically rigid and demanding.",
  "has a history of falling out with star players.",
  "excels at taking highly talented players to the next level.",
  "is specifically shifting the tactical setup to accommodate a player like you.",
  "is under massive pressure from the board to deliver instant results.",
  "is a former club legend returning to restore the old ways.",
  "is an innovative young tactician with radical new ideas.",
  "plays a heavily defensive, counter-attacking system.",
  "focuses purely on man-management rather than tactics.",
  "is obsessed with micro-managing every single detail of your sleep, conditioning, and diet.",
  "believes in intense double-session training blocks that stretch physical stamina to its absolute limits.",
  "is a charismatic arm-around-the-shoulder man-manager who shields his players from all hostile media pressure.",
  "is a strict disciplinarian who does not hesitate to exile high-wage superstars to the reserves for minor lateness.",
  "demands defensive absolute masterclass tracking back from forward positions, regardless of goals scored.",
  "is a pragmatist who adjusts his tactics entirely for every opponent, prioritizing clean sheets over expansive styles.",
  "is known to lose his temper in the dressing room, occasionally hurling water bottles or tactical boards during half-time.",
  "gives players high autonomy to express their natural flair, trusting individual direct skill inside the box.",
  "coaches with a highly mathematical approach, prioritizing high-probability xG positions over low-percentage long shots.",
  "is a father figure who builds an incredibly warm, tight-knit family atmosphere throughout the squad.",
];

const MEDIA_RESPONSES = [
  "The media is calling this the transfer of the decade.",
  "Pundits are skeptical about whether you'll fit their system.",
  "Fans are already ordering your shirt in record numbers.",
  "Rival fans are furious, calling you a mercenary.",
  "Local journalists are warning about the immense pressure at the club.",
  "Tactical analysts are praising the move as a masterstroke.",
  "Former players are criticizing the club's transfer policy.",
  "The press believes you are being signed purely as a commercial move.",
  "Leaked reports suggest teammates are already worried your arrival will overshadow established senior figures.",
  "Reputable sources claim the wage package has completely broken the club's salary structure, causing boardroom friction.",
  "Social media is flooded with debates comparing your projected contribution to ancestral legends of the club.",
  "Tabloids are digging up old interviews trying to manufacture instant controversy between you and key squad leaders.",
];

export interface ContextualOffer {
  club: Club;
  manager: Manager;
  wageBonus: number;
  fee: number;
  description: string;
  situationContext: string;
  managerContext: string;
  squadContext: string;
  mediaContext: string;
  expectedRole?: string;
  isLoan?: boolean;
  offerType?: "rival_bid" | "homecoming" | "dream_club" | "champions_push" | "rebuild_project" | "sunset_marquee" | "standard";
  rivalryDetails?: RivalryInfo | null;
  homecomingDetails?: HomecomingInfo | null;
  boardStance?: string;
  fanBacklashRisk?: number;
}

export const generateContextualOffer = (
  state: JourneyState,
  excludeClubIds: string[] = [],
  playerPosition?: string,
): ContextualOffer => {
  const EUROPEAN_LEAGUES = [
    "Premier League",
    "La Liga",
    "Serie A",
    "Bundesliga",
    "Ligue 1",
    "Eredivisie",
    "Primeira Liga",
    "Süper Lig",
    "Scottish Premier League",
    "Belgian Pro League",
    "Championship",
    "Segunda División",
    "Serie B",
    "2. Bundesliga",
    "Ligue 2",
  ];

  const inEurope = EUROPEAN_LEAGUES.some((el) =>
    (state.club.league || "").toLowerCase().includes(el.toLowerCase())
  );
  const previousCareerClubNames = new Set(
    (state.careerSeasons || []).map((s) => (s.club || "").toLowerCase().trim()).filter(Boolean)
  );
  const rejectedClubNames = new Set(
    (state.rejectedOffers || []).map((name) => name.toLowerCase().trim()).filter(Boolean)
  );
  const eraClubs = getEraAdjustedClubs(state.year);
  const availableClubs = eraClubs.filter(
    (c) =>
      c.id !== state.club.id &&
      !excludeClubIds.includes(c.id) &&
      !rejectedClubNames.has(c.name.toLowerCase().trim()),
  );

  const ovr = state.ovr || 75;
  const rep = state.reputation || 50;
  const dynPot = state.dynamicPotential || 75;
  const isHardMode = getGameStorage().getItem("hard_mode") === "true";
  
  let targetTier = 4;
  if (isHardMode) {
    if (ovr >= 89 || rep >= 92) targetTier = 1;
    else if (ovr >= 83 || rep >= 82) targetTier = 2;
    else if (ovr >= 77 || rep >= 73) targetTier = 3;
    else if (ovr >= 69 || rep >= 62) targetTier = 4;
    else targetTier = 5;
  } else {
    if (ovr >= 87 || rep >= 88) targetTier = 1;
    else if (ovr >= 81 || rep >= 78) targetTier = 2;
    else if (ovr >= 74 || rep >= 68) targetTier = 3;
    else if (ovr >= 67 || rep >= 58) targetTier = 4;
    else targetTier = 5;
  }

  // Adjust for dynamic potential wonderkids
  if (state.age <= 21 && dynPot >= 88) {
    if (targetTier > 2) targetTier = 2;
    if (dynPot >= 92 && targetTier > 1) targetTier = 1;
  }

  // Filter for realistically interested clubs
  const possibleOffers = availableClubs.filter((c) => {
    const l = (c.league || "").toLowerCase();
    // Block Egyptian, Moroccan, Tunisian, USL, Saudi First Div, Persian Gulf offers
    if (
      l.includes("egypt") ||
      l.includes("morocc") ||
      l.includes("botola") ||
      l.includes("tunis") ||
      l.includes("south african") ||
      l.includes("usl") ||
      l.includes("saudi first") ||
      l.includes("persian gulf") ||
      l.includes("iran") ||
      l.includes("indian")
    ) {
      return false;
    }

    // Check realistic financial and reputation fit
    if (!isClubOfferRealistic(c, ovr, state.age, rep, dynPot, state.year)) {
      return false;
    }

    // Era-Authentic Late Career Moves (Saudi, Turkish, MLS, CSL, Qatar, NASL, J.League, Brasileirão) only at age 34+
    if (state.age >= 34 && isEraSunsetDestination(c, state.year, state.age, ovr)) {
      return Math.random() < 0.22;
    }

    // Tier checking
    if (c.tier < targetTier - 1 || c.tier > targetTier + 1) return false;
    
    // High tier clubs occasionally buy young talents (wonderkids) or take a gamble
    if (c.tier === 1 && ovr < 78) {
      const isTopTalent = state.age <= 21 && dynPot >= 85;
      const isPunt = state.age <= 23 && ovr >= 75 && Math.random() < 0.18;
      if (!isTopTalent && !isPunt && rep < 82) return false;
    }
    
    const isTargetEurope = EUROPEAN_LEAGUES.some((el) =>
      (c.league || "").toLowerCase().includes(el.toLowerCase())
    );

    if (inEurope && !isTargetEurope && state.age < 34) {
      return false;
    }

    if (!inEurope && isTargetEurope && c.tier <= 2 && state.age > 27) {
      if (Math.random() > 0.25) return false;
    }

    return true;
  });

  // Prefer clubs the player has NEVER played for before
  const freshPossibleOffers = possibleOffers.filter(
    (c) => !previousCareerClubNames.has(c.name.toLowerCase().trim())
  );
  const activeOfferPool = freshPossibleOffers.length > 0 ? freshPossibleOffers : possibleOffers;

  // Check for specialized story-driven clubs:
  // 1. Rival Club candidates
  const rivalCandidates = activeOfferPool.filter((c) => {
    const riv = getRivalryInfo(state.club.name, c.name);
    return riv && riv.isRival;
  });

  // 2. Former Club / Homecoming candidates (only for veterans age 32+)
  const homecomingCandidates = possibleOffers.filter((c) => {
    const hc = getHomecomingInfo(c.name, state);
    return hc && hc.isFormerClub;
  });

  let selectedClub: Club | null = null;
  let offerType: "rival_bid" | "homecoming" | "dream_club" | "champions_push" | "rebuild_project" | "sunset_marquee" | "standard" = "standard";
  let rivalryDetails: RivalryInfo | null = null;
  let homecomingDetails: HomecomingInfo | null = null;

  // Chance of triggering a Rival or Former club bid if eligible
  const randRoll = Math.random();
  if (rivalCandidates.length > 0 && randRoll < 0.22 && (ovr >= 75 || rep >= 55)) {
    selectedClub = sample(rivalCandidates)!;
    rivalryDetails = getRivalryInfo(state.club.name, selectedClub.name);
    offerType = "rival_bid";
  } else if (state.age >= 32 && homecomingCandidates.length > 0 && randRoll < 0.32) {
    selectedClub = sample(homecomingCandidates)!;
    homecomingDetails = getHomecomingInfo(selectedClub.name, state);
    offerType = "homecoming";
  } else if (activeOfferPool.length > 0) {
    // Stratify by league so offers balance across Spain, England, Italy, Germany, France, Portugal, Netherlands
    const byLeague = new Map<string, Club[]>();
    for (const c of activeOfferPool) {
      const l = c.league || "Europe";
      if (!byLeague.has(l)) byLeague.set(l, []);
      byLeague.get(l)!.push(c);
    }
    const buckets = Array.from(byLeague.values());
    const chosenBucket = sample(buckets)!;
    selectedClub = sample(chosenBucket)!;
  }

  const tierSafeFallback = availableClubs.filter(
    (c) =>
      isClubOfferRealistic(c, ovr, state.age, rep, dynPot, state.year) &&
      Math.abs((c.tier || 3) - targetTier) <= 2,
  );
  const club =
    selectedClub ||
    (activeOfferPool.length > 0
      ? sample(activeOfferPool)!
      : tierSafeFallback.length > 0
        ? sample(tierSafeFallback)!
        : sample(availableClubs.filter((c) => Math.abs((c.tier || 3) - targetTier) <= 2)) ||
          sample(availableClubs)!);
  
  if (!rivalryDetails) {
    rivalryDetails = getRivalryInfo(state.club.name, club.name);
    if (rivalryDetails && rivalryDetails.isRival) {
      offerType = "rival_bid";
    }
  }

  if (!homecomingDetails) {
    homecomingDetails = getHomecomingInfo(club.name, state);
    if (homecomingDetails && homecomingDetails.isFormerClub && offerType !== "rival_bid") {
      offerType = "homecoming";
    }
  }

  // Prefer the club's authentic manager if defined rather than assigning an unrelated elite manager
  const fallbackManager = sample(MANAGERS)!;
  const manager = club.manager?.name
    ? {
        name: club.manager.name,
        style: club.manager.style || fallbackManager.style,
        weight: (club.manager as any).weight || fallbackManager.weight,
      }
    : fallbackManager;

  // Choose if loan deal (only for under 22, low reputation youngsters, and never for direct rival arch bids)
  const isLoan = !rivalryDetails?.isArchRival && ((state.age <= 22 && ovr < 78 && Math.random() < 0.5) || (state.age <= 23 && club.tier > targetTier && Math.random() < 0.35));

  // Calculate realistic wage benchmark based on club tier, player OVR, and historical era
  const wageCalc = calculateRealisticBenchmarkWage(club.tier, ovr, club.league, state.year, isHardMode);
  let wageBonus = wageCalc.eraWage;

  // Calculate realistic transfer fee calibrated to historical era, contract length, and rivalry multiplier
  const contractYearsRemaining =
    typeof state.contractYearsLeft === "number"
      ? state.contractYearsLeft
      : state.contractDetails?.yearsLeft ?? 2;
  const isRivalBid = Boolean(rivalryDetails && rivalryDetails.isRival);
  const feeCalc = calculateEraTransferFee({
    ovr,
    age: state.age,
    year: state.year,
    position: playerPosition || (state as any).position || "ST",
    potential: dynPot,
    contractYearsRemaining,
    buyingClubTier: club.tier,
    sellingLeagueName: state.club.league,
    buyingLeagueName: club.league,
    isLoan,
    rivalryMultiplier: isRivalBid ? (rivalryDetails?.feeMultiplier || 1.35) : 1.0,
    randomize: true,
  });
  const fee = feeCalc.fee;

  if (isRivalBid) {
    wageBonus = Math.round(wageBonus * 1.15); // Rivals offer higher wages to tempt you across the divide
  }

  let situation = sample(CLUB_SITUATIONS)!;
  let boardStance = "The board is open to fair negotiations if the transfer fee matches valuation.";
  let fanBacklashRisk = 5;

  if (rivalryDetails && rivalryDetails.isRival) {
    situation = `🚨 AUDACIOUS DERBY BID: ${club.name} has launched a provocative offer to sign you directly from their hated rivals ${state.club.name}. ${rivalryDetails.narrativeDescription}`;
    boardStance = `⚠️ Reluctant Board: ${state.club.name}'s board refuses to sanction a direct sale to arch-rivals unless you formally force the move or an astronomical release clause is triggered.`;
    fanBacklashRisk = rivalryDetails.isArchRival ? 95 : 75;
  } else if (homecomingDetails && homecomingDetails.isFormerClub) {
    situation = `👑 ROMANTIC HOMECOMING: ${homecomingDetails.narrativeDescription} (${homecomingDetails.seasonsSpent} season${homecomingDetails.seasonsSpent > 1 ? "s" : ""} previously played).`;
    boardStance = `🤝 Amicable Dialogue: ${club.name} maintains a respectful relationship with your camp and hopes for a smooth agreement.`;
    fanBacklashRisk = 0;
  } else if (state.age >= 32 && isEraSunsetDestination(club, state.year, state.age, ovr)) {
    offerType = "sunset_marquee";
    situation = `🌟 MARQUEE ICON OFFER: ${club.name} wants you to be the marquee global ambassador for their league, offering vast commercial incentives.`;
    boardStance = `Honoring Legacy: The board acknowledges your veteran service and will not stand in the way of a lucrative late-career adventure.`;
    fanBacklashRisk = 5;
  } else if (isLoan) {
    situation = "They are seeking an energetic young loanee to plug an immediate Squad depth injury crisis.";
  }

  const managerSit = sample(MANAGER_SITUATIONS)!;

  // Generate dynamic squad situation injecting real players from the target club if available
  const clubPlayers = RAW_PLAYERS.filter((p) => p.club === club.name);
  const randomPlayer1 =
    clubPlayers.length > 0 ? sample(clubPlayers)!.name : "a club legend";
  const randomPlayer2 =
    clubPlayers.length > 1 ? sample(clubPlayers)!.name : "a rising star";

  const SQUAD_SITUATIONS = [
    `You'll be forming a devastating partnership with ${randomPlayer1}.`,
    `You'll be facing intense competition from ${randomPlayer1} for a starting spot.`,
    `You'll be replacing ${randomPlayer1}, who recently departed the club.`,
    `The squad is aging around ${randomPlayer1}, and you're expected to carry the physical load.`,
    `You would be sharing the locker room with big personalities like ${randomPlayer1}.`,
    `They are missing a true leader following the departure of their captain, ${randomPlayer2}.`,
  ];

  if (clubPlayers.length >= 2) {
    SQUAD_SITUATIONS.push(
      `You'll be competing against ${randomPlayer1} and ${randomPlayer2} for one position.`,
    );
  } else {
    SQUAD_SITUATIONS.push(
      `They have a fantastic core of domestic talent but lack international experience.`,
    );
    SQUAD_SITUATIONS.push(
      `The squad is notoriously injury-prone and lacks depth.`,
    );
  }

  const squadSit = sample(SQUAD_SITUATIONS)!;
  let mediaSit = sample(MEDIA_RESPONSES)!;

  if (rivalryDetails && rivalryDetails.isRival) {
    mediaSit = `🔥 SENSATIONAL TABLOID HEADLINES: "${rivalryDetails.derbyName} SHOCKWAVE: ${club.name} tabling mega-bid for ${state.club.name} star!" Pundits predict extreme fan outrage if the deal closes.`;
  } else if (homecomingDetails && homecomingDetails.isFormerClub) {
    mediaSit = `❤️ NOSTALGIC MEDIA BUZZ: "The Return of the Prodigal Son?" Fans at ${club.name} are already chanting for your signature outside the stadium.`;
  }

  // Expected Role
  let expectedRole = "Squad Player";
  if (ovr > 88 && club.tier === 1) expectedRole = "Star Player";
  else if (ovr >= 85 && club.tier <= 2) expectedRole = "Important Player";
  else if (ovr > 80 && club.tier <= 3) expectedRole = "First Team Regular";
  else if (club.tier > targetTier) expectedRole = "Star Player";
  else if (club.tier === targetTier) expectedRole = "First Team Regular";
  else expectedRole = "Rotation / Prospect";

  let descPrefix = `A new ${isLoan ? "LOAN" : "PERMANENT"} bid has been submitted by ${club.name} (${club.league}).`;
  if (rivalryDetails && rivalryDetails.isRival) {
    descPrefix = `⚠️ [${rivalryDetails.derbyName.toUpperCase()} ARCH-RIVAL BID] ${club.name} (${club.league}) has submitted an audacious transfer offer!`;
  } else if (homecomingDetails && homecomingDetails.isFormerClub) {
    descPrefix = `🔄 [EMOTIONAL HOMECOMING] Former club ${club.name} (${club.league}) has officially bid to bring you back!`;
  }

  return {
    club,
    manager,
    wageBonus,
    fee,
    situationContext: situation,
    managerContext: `Manager ${manager.name} ${managerSit}`,
    squadContext: squadSit,
    mediaContext: mediaSit,
    expectedRole,
    description: descPrefix,
    isLoan,
    offerType,
    rivalryDetails,
    homecomingDetails,
    boardStance,
    fanBacklashRisk,
  };
};
