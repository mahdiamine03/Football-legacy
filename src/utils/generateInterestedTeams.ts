import { CLUBS } from "../data/db";
import { getEraAdjustedClubs } from "../engine/SimulationEngine";
import { JourneyState, CustomPlayer, Club } from "../types";
import { resolveClubInfo } from "./clubUtils";
import { getGameStorage } from "./storage";
import {
  calculateRealisticBenchmarkWage,
  isClubOfferRealistic,
  isEraSunsetDestination,
} from "./transferEconomics";
import { getRivalryInfo, getHomecomingInfo, RivalryInfo, HomecomingInfo } from "../data/clubRivalries";

export interface InterestedTeamData {
  club: Club;
  interestLevel: number;
  estimatedWage: number;
  expectedRole: string;
  rivalryDetails?: RivalryInfo | null;
  homecomingDetails?: HomecomingInfo | null;
  motiveBadge?: string;
  motiveDescription?: string;
}

/**
 * Checks whether the player is in the 6-month transfer and negotiation lockout
 * after signing a new contract or transferring to a club.
 */
export function isContractLockoutActive(state: JourneyState): boolean {
  if (!state) return false;
  if (state.contractLockoutMonthsRemaining !== undefined && state.contractLockoutMonthsRemaining > 0) {
    return true;
  }
  if (state.signedContractPeriod) {
    const isSameYear = state.signedContractPeriod.year === state.year;
    const isSameHalf = Boolean(state.signedContractPeriod.isMidSeason) === Boolean(state.isMidSeason);
    return isSameYear && isSameHalf;
  }
  return false;
}

export function generateInterestedTeams(state: JourneyState, player: CustomPlayer): InterestedTeamData[] {
  // If the player recently signed a contract with a team, suitors and negotiations are removed for 6 months
  if (isContractLockoutActive(state)) {
    return [];
  }
  // One-Club Man / locked career players do not entertain external club bids
  if (player?.lockClub || player?.stayAtStartingClub) {
    return [];
  }

  // Determine appropriate tier for the player based on reputation, overall, and dynamic potential
  const playerAge = state.age ?? player?.age ?? 18;
  const ovr = state.ovr || 75;
  const rep = state.reputation || 50;
  const dynPot = player.hiddenAttributes?.dynamicPotential || (state.dynamicPotential || 75);
  const currentYear = state.year || 2024;
  const isHardMode = getGameStorage().getItem("hard_mode") === "true";

  // Check if player currently suffers from or recently suffered a severe/catastrophic injury collapse
  const recentSevereHistory = (player?.injuryHistory || []).some(
    (inj) =>
      (inj.severity === "severe" || inj.severity === "catastrophic") &&
      currentYear - (inj.seasonYear || currentYear) <= 2
  );
  const activeSevereInjury =
    state.activeInjury?.severity === "severe" ||
    state.activeInjury?.severity === "catastrophic";
  const isSeverelyInjured = Boolean(activeSevereInjury || recentSevereHistory);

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

  // Dynamic Potential Scout Effect: Top clubs scout high potential young stars early
  if (playerAge <= 21 && dynPot >= 88) {
    if (targetTier > 2) targetTier = 2;
    if (dynPot >= 92 && targetTier > 1) targetTier = 1;
  }

  const currentClubId = state.club?.id;
  const currentClubName = (state.club?.name || "").toLowerCase().trim();
  const currentClubTier = state.club?.tier;
  const previousCareerClubNames = new Set(
    (state.careerSeasons || []).map((s) => (s.club || "").toLowerCase().trim()).filter(Boolean)
  );
  const playerNationLower = (player?.nation || "").toLowerCase().trim();
  const isAfricanPlayer = ["egypt", "morocco", "tunisia", "algeria", "senegal", "nigeria", "ghana", "ivory coast", "cameroon", "mali", "south africa"].includes(playerNationLower);
  const isNorthAmericanPlayer = ["usa", "united states", "canada", "mexico"].includes(playerNationLower);
  const isMiddleEasternOrAsianPlayer = ["saudi arabia", "qatar", "uae", "iran", "japan", "south korea", "australia"].includes(playerNationLower);

  const getRegion = (leagueName: string): "EUROPE" | "NON_EUROPE" => {
    const l = (leagueName || "").toLowerCase();
    if (
      l.includes("saudi") ||
      l.includes("mls") ||
      l.includes("major league soccer") ||
      l.includes("usl") ||
      l.includes("nasl") ||
      l.includes("liga mx") ||
      l.includes("j-league") ||
      l.includes("j1") ||
      l.includes("k-league") ||
      l.includes("qatar") ||
      l.includes("uae") ||
      l.includes("persian gulf") ||
      l.includes("iran") ||
      l.includes("indian") ||
      l.includes("chinese") ||
      l.includes("brasileir") ||
      l.includes("primera divisi") ||
      l.includes("argentin") ||
      l.includes("série b") ||
      l.includes("egypt") ||
      l.includes("morocc") ||
      l.includes("botola") ||
      l.includes("tunis") ||
      l.includes("south african")
    ) {
      return "NON_EUROPE";
    }
    return "EUROPE";
  };

  const currentRegion = getRegion(state.club?.league || "");
  const playedInEuropePreviously =
    currentRegion === "EUROPE" ||
    (state.careerSeasons || []).some((s) => getRegion(s.league || "") === "EUROPE");
  const isPostEuropeVeteran =
    playerAge >= 30 && currentRegion === "NON_EUROPE" && playedInEuropePreviously;

  const rejectedSet = new Set(
    (state.rejectedOffers || []).map((name) => name.toLowerCase().trim()),
  );
  const eraClubs = getEraAdjustedClubs(currentYear);
  const validClubs = eraClubs.filter((c) => {
    if (currentClubId && c.id === currentClubId) return false;
    if (currentClubName && c.name.toLowerCase().trim() === currentClubName) return false;
    if (rejectedSet.has(c.name.toLowerCase().trim())) return false;

    const l = (c.league || "").toLowerCase();
    // Block Egyptian, Moroccan, Tunisian, USL, Saudi First Div, Persian Gulf clubs for non-domestic players
    if (
      (l.includes("egypt") || l.includes("morocc") || l.includes("botola") || l.includes("tunis") || l.includes("south african")) &&
      !isAfricanPlayer
    ) {
      return false;
    }
    if ((l.includes("usl") && !isNorthAmericanPlayer) || (l.includes("saudi first") && !isMiddleEasternOrAsianPlayer)) {
      return false;
    }
    if ((l.includes("persian gulf") || l.includes("iran") || l.includes("indian") || l.includes("uae")) && !isMiddleEasternOrAsianPlayer) {
      return false;
    }

    const candidateRegion = getRegion(c.league || "");
    // Veterans who moved to Asia/Americas after Europe never return to Europe
    if (isPostEuropeVeteran && candidateRegion === "EUROPE") return false;
    // Prime European players and stars under 34 stay in Europe
    if (
      playedInEuropePreviously &&
      (playerAge < 34 || ovr >= 82) &&
      candidateRegion === "NON_EUROPE"
    ) {
      return false;
    }

    // Prime Tier 2 drop protection: players under 32 cannot drop to Tier 2+ / lower tiers unless severely injured
    if (playerAge < 32 && !isSeverelyInjured) {
      if (currentClubTier === 1 && ovr >= 83 && c.tier >= 2) return false;
      if (ovr >= 85 && c.tier >= 2) return false;
    }

    // Check realistic financial and reputation fit
    if (!isClubOfferRealistic(c, ovr, playerAge, rep, dynPot, currentYear, isSeverelyInjured)) {
      return false;
    }

    const isSunset = isEraSunsetDestination(c, currentYear, playerAge, ovr);
    if (isSunset && playerAge >= 34) {
      return true;
    }

    // Only clubs in appropriate tiers (-1 to +1 of target tier)
    if (c.tier < targetTier - 1 || c.tier > targetTier + 1) return false;

    // High tier clubs occasionally buy young talents (wonderkids) or take a gamble
    if (c.tier === 1 && ovr < 78) {
      const isTopTalent = playerAge <= 21 && dynPot >= 85;
      const isPunt = playerAge <= 23 && ovr >= 74 && Math.random() < 0.18;
      if (!isTopTalent && !isPunt && rep < 82) return false;
    }

    return true;
  });

  // Separate fresh clubs (never played for before) from former clubs
  const freshClubs = validClubs.filter((c) => !previousCareerClubNames.has(c.name.toLowerCase().trim()));
  const poolToShuffle = freshClubs.length >= 3 ? freshClubs : validClubs;

  // Stratify across diverse European leagues (Spain, England, Italy, Germany, France, Portugal, Netherlands)
  const coreEuroKeywords = [
    "la liga",
    "premier league",
    "serie a",
    "bundesliga",
    "ligue 1",
    "primeira liga",
    "eredivisie",
  ];
  const shuffled = [...poolToShuffle].sort((a, b) => {
    const aCore = coreEuroKeywords.some((k) => (a.league || "").toLowerCase().includes(k)) ? 1 : 0;
    const bCore = coreEuroKeywords.some((k) => (b.league || "").toLowerCase().includes(k)) ? 1 : 0;
    if (aCore !== bCore && Math.random() < 0.75) return bCore - aCore;
    return 0.5 - Math.random();
  });

  // Separate candidates with special story arcs
  const rivals = shuffled.filter((c) => {
    const riv = getRivalryInfo(state.club?.name || "", c.name);
    return riv && riv.isRival;
  });

  const formerClubs = validClubs.filter((c) => {
    const hc = getHomecomingInfo(c.name, state);
    return hc && hc.isFormerClub;
  });

  // Prioritize a diverse mix across DIFFERENT leagues
  const prioritizedList: Club[] = [];
  const usedLeagues = new Set<string>();

  if (rivals.length > 0 && Math.random() < 0.35) {
    prioritizedList.push(rivals[0]);
    usedLeagues.add(rivals[0].league);
  }
  if (playerAge >= 32 && formerClubs.length > 0 && Math.random() < 0.25) {
    if (!prioritizedList.find((c) => c.id === formerClubs[0].id)) {
      prioritizedList.push(formerClubs[0]);
      usedLeagues.add(formerClubs[0].league);
    }
  }

  // First pass: pick clubs from distinct leagues so offers span Spain, England, Italy, Germany, France, Portugal, Netherlands
  for (const c of shuffled) {
    if (prioritizedList.length >= 4) break;
    if (!prioritizedList.find((p) => p.id === c.id) && !usedLeagues.has(c.league)) {
      prioritizedList.push(c);
      usedLeagues.add(c.league);
    }
  }

  // Second pass if needed to fill up to 4 clubs
  for (const c of shuffled) {
    if (prioritizedList.length >= 4) break;
    if (!prioritizedList.find((p) => p.id === c.id)) {
      prioritizedList.push(c);
    }
  }

  const selectedClubs = prioritizedList.slice(0, 3 + Math.floor(Math.random() * 2)); // 3 to 4 diverse clubs

  return selectedClubs.map(club => {
    const rivalryDetails = getRivalryInfo(state.club?.name || "", club.name);
    const homecomingDetails = getHomecomingInfo(club.name, state);
    const isSunset = isEraSunsetDestination(club, currentYear, playerAge, ovr);

    let baseInterest = 35;
    if (isHardMode) baseInterest -= 10;

    if (isSunset) {
      baseInterest = 70 + Math.random() * 25; // Sunset destinations desperately want famous veterans
    } else if (homecomingDetails && homecomingDetails.isFormerClub) {
      baseInterest = 65 + Math.random() * 25; // Former club loves bringing player back
    } else if (rivalryDetails && rivalryDetails.isRival) {
      baseInterest = 55 + Math.random() * 30; // Bitter rival wants audacious coup
    } else if (club.tier === targetTier) {
      baseInterest = 45 + Math.random() * 20;
    } else if (club.tier > targetTier) {
      baseInterest = 60 + Math.random() * 25; // Smaller club loves you
    } else if (club.tier < targetTier) {
      baseInterest = 20 + Math.random() * 25; // Bigger club needs convincing
    }

    if (dynPot >= 88) baseInterest += 15;
    else if (dynPot >= 82) baseInterest += 8;

    // Boost interest if player is having a great season
    const lastSeasonRating = state.careerSeasons && state.careerSeasons.length > 0 
      ? state.careerSeasons[state.careerSeasons.length - 1].averageRating 
      : undefined;
    if (lastSeasonRating && lastSeasonRating > 7.5) baseInterest += 12;
    else if (lastSeasonRating && lastSeasonRating < 6.5) baseInterest -= 15;
    
    const interestLevel = Math.min(100, Math.floor(baseInterest));

    // Estimated wage calculated realistically with era scaling and tier limits
    const wageResult = calculateRealisticBenchmarkWage(club.tier, ovr, club.league, currentYear, isHardMode);
    let estimatedWage = wageResult.eraWage;
    if (rivalryDetails?.isRival) {
      estimatedWage = Math.round(estimatedWage * 1.15);
    }

    // Expected Role
    let expectedRole = "Squad Player";
    if (isSunset) expectedRole = "Marquee Icon";
    else if (ovr > 88 && club.tier === 1) expectedRole = "Star Player";
    else if (ovr >= 85 && club.tier <= 2) expectedRole = "Important Player";
    else if (ovr > 80 && club.tier <= 3) expectedRole = "First Team Regular";
    else if (club.tier > targetTier) expectedRole = "Star Player";
    else if (club.tier === targetTier) expectedRole = "First Team Regular";
    else expectedRole = "Rotation / Prospect";

    let motiveBadge = "General Interest";
    let motiveDescription = "Scouting team tracking your overall progress.";

    const leagueLower = (club.league || "").toLowerCase();
    const nameLower = (club.name || "").toLowerCase();
    const isSaudi = leagueLower.includes("saudi") || nameLower.includes("al-hilal") || nameLower.includes("al-nassr") || nameLower.includes("al-ittihad") || nameLower.includes("al-ahli") || nameLower.includes("al-shabab") || nameLower.includes("al-ettifaq");
    const isSouthAmerica = leagueLower.includes("brasil") || leagueLower.includes("argentine") || leagueLower.includes("primera división") || leagueLower.includes("copa libertadores") || nameLower.includes("flamengo") || nameLower.includes("palmeiras") || nameLower.includes("river plate") || nameLower.includes("boca");
    const isMlsOrNorthAmerica = leagueLower.includes("mls") || leagueLower.includes("major league soccer") || leagueLower.includes("liga mx") || nameLower.includes("inter miami") || nameLower.includes("la galaxy");
    const isAsiaOther = (leagueLower.includes("j1") || leagueLower.includes("k-league") || leagueLower.includes("japan") || leagueLower.includes("korea")) && !isSaudi;

    if (rivalryDetails && rivalryDetails.isRival) {
      motiveBadge = `🔥 ${rivalryDetails.derbyName.toUpperCase()} ARCH-RIVAL`;
      motiveDescription = `Audacious raid: ${club.name} wants to snatch you directly from their rivals to destabilize ${state.club?.name}.`;
    } else if (homecomingDetails && homecomingDetails.isFormerClub) {
      motiveBadge = `🔄 ROMANTIC HOMECOMING`;
      motiveDescription = `Fond memories: Board & fans at ${club.name} are pushing for a high-profile reunion with their former star.`;
    } else if (isSunset) {
      if (isSaudi) {
        motiveBadge = `🇸🇦 ARABIAN MARQUEE ICON`;
        motiveDescription = `Enormous financial incentives, marquee star status, and global ambassador prestige awaiting your signature.`;
      } else if (isMlsOrNorthAmerica) {
        motiveBadge = `🌟 MLS DESIGNATED PLAYER`;
        motiveDescription = `Franchise cornerstone: Marquee Designated Player status, US market commercial deals, and immediate leadership.`;
      } else {
        motiveBadge = `🌟 MARQUEE ICON`;
        motiveDescription = `Vast financial incentives and global ambassador status awaiting your signature.`;
      }
    } else if (isSaudi) {
      if (club.tier <= 2) {
        motiveBadge = `🇸🇦 SAUDI TITLE & AFC HOPEFUL`;
        motiveDescription = `Marquee ambition: ${club.name} are assembling a powerhouse to conquer the Saudi Pro League and AFC Champions League.`;
      } else {
        motiveBadge = `🇸🇦 PRO LEAGUE EXPANSION`;
        motiveDescription = `Ambitious project: Looking to bring established talent to accelerate their competitive rise in the Kingdom.`;
      }
    } else if (isSouthAmerica) {
      if (club.tier <= 2) {
        motiveBadge = `👑 COPA LIBERTADORES CONTENDER`;
        motiveDescription = `Continental glory: Assembling a formidable squad to conquer South America and lift the Copa Libertadores.`;
      } else {
        const isBr = leagueLower.includes("brasil");
        motiveBadge = isBr ? `🇧🇷 BRASILEIRÃO TITLE FIGHT` : `🇦🇷 PRIMERA TITLE HUNT`;
        motiveDescription = `Domestic heavyweight: Looking for a key attacking catalyst for an intense league title charge.`;
      }
    } else if (isMlsOrNorthAmerica) {
      motiveBadge = `🌟 MLS FRANCHISE LEADER`;
      motiveDescription = `Playoff ambition: Looking for a centerpiece talent to lead their MLS Cup and CONCACAF Champions Cup campaigns.`;
    } else if (isAsiaOther) {
      motiveBadge = `🏆 AFC CHAMPIONS LEAGUE HOPEFUL`;
      motiveDescription = `Continental ambition: Seeking high-caliber talent to compete for Asian continental silverware.`;
    } else {
      // European & Standard League tiers
      if (club.tier === 1) {
        motiveBadge = `🏆 TITLE ASPIRANT`;
        motiveDescription = `Elite step up: ${club.name} are competing for domestic league and UEFA Champions League glory.`;
      } else if (club.tier === 2) {
        motiveBadge = `🌍 EUROPEAN CHALLENGER`;
        motiveDescription = `Upward trajectory: Building a squad capable of regular European Champions League & Europa League football.`;
      } else if (club.tier === 3) {
        motiveBadge = `🏗️ REBUILDING PROJECT`;
        motiveDescription = `Core foundation: They view you as a centerpiece for their long-term project.`;
      } else if (club.tier === 4) {
        motiveBadge = `📈 PROMOTION HOPEFUL`;
        motiveDescription = `Key asset: Looking for talent to help them climb up the league pyramid.`;
      } else {
        motiveBadge = `⚓ SURVIVAL BATTLE`;
        motiveDescription = `Relegation fight: Need reliable players to secure their division status.`;
      }

      if (club.tier > (state.club?.tier || 3) && expectedRole === "Star Player") {
        motiveBadge = `⭐ GUARANTEED STAR`;
        motiveDescription = `Talisman project: Willing to hand you total tactical freedom and the #10 jersey to step down a tier.`;
      } else if (club.tier < (state.club?.tier || 3) && expectedRole.includes("Rotation")) {
        motiveBadge = `🔄 SQUAD DEPTH`;
        motiveDescription = `Big club rotation: Offering a step up in prestige, but you will need to fight for minutes.`;
      }
    }

    const resolvedClub = resolveClubInfo(club.name, CLUBS, currentYear);
    return {
      club: resolvedClub,
      interestLevel,
      estimatedWage,
      expectedRole,
      rivalryDetails,
      homecomingDetails,
      motiveBadge,
      motiveDescription,
    };
  });
}

