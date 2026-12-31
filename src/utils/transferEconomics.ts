import { Club, JourneyState } from "../types";
import { calculateEraTransferFee, getHistoricalEraFeeFactor } from "./ovrSystem";

/**
 * Calculates historical era multipliers for transfer fees and weekly wages.
 * Accurately models football economic history from 1950 to 2026+.
 */
export function getEraEconomicFactors(year: number = 2024): { feeMod: number; wageMod: number } {
  const feeMod = getHistoricalEraFeeFactor(year);
  if (year >= 2024) return { feeMod, wageMod: 1.0 };
  if (year >= 2018) return { feeMod, wageMod: 0.90 };
  if (year >= 2012) return { feeMod, wageMod: 0.65 };
  if (year >= 2005) return { feeMod, wageMod: 0.38 };
  if (year >= 1998) return { feeMod, wageMod: 0.20 };
  if (year >= 1990) return { feeMod, wageMod: 0.075 };
  if (year >= 1980) return { feeMod, wageMod: 0.022 };
  if (year >= 1970) return { feeMod, wageMod: 0.007 };
  if (year >= 1960) return { feeMod, wageMod: 0.003 };
  return { feeMod, wageMod: 0.0015 };
}

/**
 * Determines whether a club is an authentic era-appropriate sunset/veteran destination.
 */
export function isEraSunsetDestination(
  club: Club,
  year: number,
  age: number,
  playerOvr: number
): boolean {
  // Prime stars stay in Europe; veteran sunset moves happen strictly at age 34+
  if (age < 34) return false;

  const l = (club.league || "").toLowerCase();
  const name = (club.name || "").toLowerCase();

  if (l.includes("saudi first") || l.includes("usl")) return false;

  // Modern Saudi Boom (2023+) - Only top Saudi Pro League clubs for age 34+ veterans
  if (year >= 2023 && (l.includes("saudi pro") || name.includes("al-hilal") || name.includes("al-nassr") || name.includes("al-ittihad") || name.includes("al-ahli")) && playerOvr >= 78) {
    return true;
  }

  // Turkish Süper Lig (Galatasaray, Fenerbahçe, Beşiktaş - classic European veteran haven)
  if ((name.includes("galatasaray") || name.includes("fenerbah") || name.includes("besiktas") || name.includes("beşiktaş")) && playerOvr >= 75 && playerOvr <= 86) {
    return true;
  }

  // Major League Soccer (MLS 2007+ Beckham rule & modern DP era - Marquee franchises)
  if (year >= 2007 && (l === "mls" || l.includes("major league soccer")) && (name.includes("miami") || name.includes("galaxy") || name.includes("lafc") || name.includes("new york") || name.includes("seattle") || name.includes("atlanta") || name.includes("toronto")) && playerOvr >= 75 && playerOvr <= 87) {
    return true;
  }

  // Chinese Super League Boom (2012 - 2019)
  if (year >= 2012 && year <= 2019 && (l.includes("chinese") || name.includes("guangzhou") || name.includes("shanghai") || name.includes("beijing")) && playerOvr >= 76) {
    return true;
  }

  // Qatar Stars League & Gulf (2002+ Batistuta / Xavi era)
  if (year >= 2002 && (l.includes("qatar") || name.includes("al sadd") || name.includes("al duhail")) && playerOvr >= 75 && playerOvr <= 86) {
    return true;
  }

  // Japanese J.League Pioneers (1992 - 2005 Zico / Lineker / Laudrup / Iniesta era)
  if (((year >= 1992 && year <= 2005) || (year >= 2018 && name.includes("kobe"))) && (l.includes("j-league") || l.includes("j1") || name.includes("kashima") || name.includes("nagoya") || name.includes("kobe")) && playerOvr >= 75 && playerOvr <= 85) {
    return true;
  }

  // North American Soccer League (NASL 1974 - 1984 Pelé / Beckenbauer / Cruyff / Best era)
  if (year >= 1974 && year <= 1984 && (l.includes("nasl") || name.includes("cosmos") || name.includes("aztecs") || name.includes("strikers")) && playerOvr >= 76) {
    return true;
  }

  // South American Homecomings - for aged 34+ icons returning to giant clubs
  if (age >= 34 && (name.includes("flamengo") || name.includes("palmeiras") || name.includes("boca") || name.includes("river plate") || name.includes("são paulo") || name.includes("corinthians")) && playerOvr >= 74 && playerOvr <= 84) {
    return true;
  }

  return false;
}

/**
 * Realistic baseline weekly wage benchmark (in thousands €/wk before era multiplier)
 * accurately categorized by club tier, league, and player OVR.
 */
export function calculateRealisticBenchmarkWage(
  clubTier: number,
  playerOvr: number,
  leagueName: string = "",
  year: number = 2024,
  isHardMode: boolean = false
): { baseModernWage: number; eraWage: number; maxTierCap: number } {
  const { wageMod } = getEraEconomicFactors(year);
  const l = (leagueName || "").toLowerCase();

  // Special Marquee Leagues in the modern era
  // Saudi Pro League Top Clubs (PIF Big 4)
  if ((l.includes("saudi") || leagueName === "Saudi Pro League") && playerOvr >= 78 && year >= 2022) {
    let saudiModernWage = 650;
    if (playerOvr >= 90) saudiModernWage = 3000;
    else if (playerOvr >= 87) saudiModernWage = 2000;
    else if (playerOvr >= 84) saudiModernWage = 1300;
    else if (playerOvr >= 80) saudiModernWage = 750;
    
    const finalWage = Math.max(120, Math.floor(saudiModernWage * (isHardMode ? 0.8 : 1.0)));
    return {
      baseModernWage: saudiModernWage,
      eraWage: finalWage,
      maxTierCap: 4000,
    };
  }

  // Chinese Super League Boom Era (2012-2020)
  if (l.includes("chinese") && year >= 2012 && year <= 2020 && playerOvr >= 78) {
    let cslWage = 400;
    if (playerOvr >= 88) cslWage = 1100;
    else if (playerOvr >= 84) cslWage = 750;
    else if (playerOvr >= 80) cslWage = 500;

    const finalWage = Math.max(80, Math.floor(cslWage * wageMod * (isHardMode ? 0.8 : 1.0)));
    return {
      baseModernWage: cslWage,
      eraWage: finalWage,
      maxTierCap: 1400,
    };
  }

  // Turkish Süper Lig (Galatasaray, Fenerbahçe, Beşiktaş)
  if (l.includes("süper lig") || l.includes("super lig") || l.includes("turkey")) {
    let turkWage = 50;
    if (playerOvr >= 86) turkWage = 120;
    else if (playerOvr >= 82) turkWage = 85;
    else if (playerOvr >= 78) turkWage = 55;
    else if (playerOvr >= 74) turkWage = 30;

    const finalWage = Math.max(12, Math.floor(turkWage * wageMod * (isHardMode ? 0.8 : 1.0)));
    return {
      baseModernWage: turkWage,
      eraWage: finalWage,
      maxTierCap: 150,
    };
  }

  // South American Leagues (Brasileirão, Argentine Primera, etc.)
  // Real-world wage context: Top stars make €15k-€30k/wk max; mid/lower clubs pay €5k-€15k/wk.
  if (l.includes("brasileir") || l.includes("primera divisi") || l.includes("argentine") || l.includes("série b") || l.includes("copa de la liga")) {
    let saWage = 10;
    let saCap = 30;
    if (clubTier <= 2) {
      // Top South American Giants (Flamengo, Palmeiras, Boca Juniors, River Plate)
      saCap = 35;
      if (playerOvr >= 80) saWage = 28;
      else if (playerOvr >= 76) saWage = 18;
      else if (playerOvr >= 72) saWage = 12;
      else saWage = 6;
    } else {
      // Mid-table and lower South American clubs (Bahia, Fortaleza, Cruzeiro, Vasco, etc.)
      saCap = 18;
      if (playerOvr >= 76) saWage = 15;
      else if (playerOvr >= 72) saWage = 9;
      else if (playerOvr >= 68) saWage = 5;
      else saWage = 2.5;
    }

    const finalWage = Math.max(2, Math.floor(Math.min(saWage, saCap) * wageMod * (isHardMode ? 0.8 : 1.0)));
    return {
      baseModernWage: saWage,
      eraWage: finalWage,
      maxTierCap: Math.max(3, Math.round(saCap * wageMod)),
    };
  }

  // MLS (Designated Player tier vs standard tier)
  if (leagueName === "MLS" && year >= 2007) {
    let mlsModernWage = 30;
    let mlsCap = 250;
    if (playerOvr >= 86) mlsModernWage = 220;
    else if (playerOvr >= 82) mlsModernWage = 130;
    else if (playerOvr >= 78) mlsModernWage = 60;
    else if (playerOvr >= 74) mlsModernWage = 25;
    else mlsModernWage = 10;
    
    const finalWage = Math.max(8, Math.floor(mlsModernWage * wageMod * (isHardMode ? 0.8 : 1.0)));
    return {
      baseModernWage: mlsModernWage,
      eraWage: finalWage,
      maxTierCap: Math.max(10, Math.round(mlsCap * wageMod)),
    };
  }

  // Qatar Stars League & UAE
  if ((l.includes("qatar") || l.includes("uae")) && playerOvr >= 78 && year >= 2002) {
    let qatarWage = 280;
    if (playerOvr >= 88) qatarWage = 800;
    else if (playerOvr >= 84) qatarWage = 500;
    const finalWage = Math.max(50, Math.floor(qatarWage * wageMod * (isHardMode ? 0.8 : 1.0)));
    return {
      baseModernWage: qatarWage,
      eraWage: finalWage,
      maxTierCap: 1000,
    };
  }

  // NASL Golden Era (1974-1984)
  if (l.includes("nasl") && year >= 1974 && year <= 1984 && playerOvr >= 78) {
    let naslModernEq = 250;
    if (playerOvr >= 88) naslModernEq = 600;
    const finalWage = Math.max(20, Math.floor(naslModernEq * wageMod * (isHardMode ? 0.8 : 1.0)));
    return {
      baseModernWage: naslModernEq,
      eraWage: finalWage,
      maxTierCap: 800,
    };
  }

  // 1990s J.League Boom
  if (l.includes("j-league") && year >= 1992 && year <= 2002 && playerOvr >= 78) {
    let jleagueModernEq = 180;
    if (playerOvr >= 86) jleagueModernEq = 400;
    const finalWage = Math.max(15, Math.floor(jleagueModernEq * wageMod * (isHardMode ? 0.8 : 1.0)));
    return {
      baseModernWage: jleagueModernEq,
      eraWage: finalWage,
      maxTierCap: 500,
    };
  }

  let baseModernWage = 10;
  let maxModernCap = 25;

  switch (clubTier) {
    case 1: // Tier 1: Global Elites (Real Madrid, Man City, PSG, Bayern, Barcelona, Liverpool, Arsenal, Juventus, Inter, Chelsea)
      maxModernCap = 650;
      if (playerOvr >= 92) {
        baseModernWage = 480 + (playerOvr - 92) * 45; // 480k - 650k/wk for generational legends
      } else if (playerOvr >= 89) {
        baseModernWage = 340 + (playerOvr - 89) * 40; // 340k - 460k/wk for world class
      } else if (playerOvr >= 85) {
        baseModernWage = 190 + (playerOvr - 85) * 30; // 190k - 280k/wk for crucial starters
      } else if (playerOvr >= 80) {
        baseModernWage = 95 + (playerOvr - 80) * 16;  // 95k - 159k/wk for first-team regulars
      } else if (playerOvr >= 75) {
        baseModernWage = 45 + (playerOvr - 75) * 8;   // 45k - 77k/wk for squad rotation
      } else {
        baseModernWage = 15 + Math.max(0, playerOvr - 65) * 2.5; // 15k - 30k/wk for youth prospects
      }
      break;

    case 2: // Tier 2: European Contenders / Upper Tier (Leverkusen, Dortmund, Tottenham, Villa, Roma, Napoli, Benfica, Sporting, etc.)
      maxModernCap = 175;
      if (playerOvr >= 88) {
        baseModernWage = 145 + (playerOvr - 88) * 10; // 145k - 175k/wk (hard cap for Tier 2)
      } else if (playerOvr >= 85) {
        baseModernWage = 95 + (playerOvr - 85) * 14;  // 95k - 137k/wk
      } else if (playerOvr >= 80) {
        baseModernWage = 50 + (playerOvr - 80) * 8;   // 50k - 82k/wk
      } else if (playerOvr >= 75) {
        baseModernWage = 24 + (playerOvr - 75) * 4.5; // 24k - 42k/wk
      } else {
        baseModernWage = 8 + Math.max(0, playerOvr - 65) * 1.5; // 8k - 15.5k/wk
      }
      break;

    case 3: // Tier 3: Mid-table top flight in Europe (Everton, Genoa, Rayo Vallecano, Augsburg, etc.)
      maxModernCap = 60;
      if (playerOvr >= 80) {
        baseModernWage = 40 + Math.min(18, (playerOvr - 80) * 4); // 40k - 58k max
      } else if (playerOvr >= 75) {
        baseModernWage = 20 + (playerOvr - 75) * 3.5; // 20k - 34k/wk
      } else if (playerOvr >= 70) {
        baseModernWage = 9 + (playerOvr - 70) * 2;   // 9k - 17k/wk
      } else {
        baseModernWage = 3 + Math.max(0, playerOvr - 60) * 0.6; // 3k - 8.4k/wk
      }
      break;

    case 4: // Tier 4: Lower top flight / Second tier (Championship, Segunda, Serie B, 2. Bundesliga, etc.)
      maxModernCap = 20;
      if (playerOvr >= 75) {
        baseModernWage = 12 + Math.min(7, (playerOvr - 75) * 1.4); // 12k - 19k max
      } else if (playerOvr >= 68) {
        baseModernWage = 4.5 + (playerOvr - 68) * 1.0; // 4.5k - 10.5k/wk
      } else {
        baseModernWage = 1.2 + Math.max(0, playerOvr - 55) * 0.22; // 1.2k - 3.8k/wk
      }
      break;

    case 5: // Tier 5: Lower leagues (League Two, National League, Serie C, 3. Liga, etc.)
    default:
      maxModernCap = 7;
      if (playerOvr >= 70) {
        baseModernWage = 3.5 + Math.min(3.0, (playerOvr - 70) * 0.7); // 3.5k - 6.5k max
      } else if (playerOvr >= 62) {
        baseModernWage = 1.6 + (playerOvr - 62) * 0.25; // 1.6k - 3.4k/wk
      } else {
        baseModernWage = 0.6 + Math.max(0, playerOvr - 50) * 0.08; // 0.6k - 1.5k/wk
      }
      break;
  }

  // Apply hard mode modifier
  if (isHardMode) {
    baseModernWage = Math.floor(baseModernWage * 0.8);
  }

  // Apply era economic scaling
  const cappedModernWage = Math.min(baseModernWage, maxModernCap);
  const eraWage = Math.max(1, Math.round(cappedModernWage * wageMod));
  const eraMaxCap = Math.max(2, Math.round(maxModernCap * wageMod));

  return {
    baseModernWage,
    eraWage,
    maxTierCap: eraMaxCap,
  };
}

/**
 * Calculates realistic transfer market valuations and bid amounts based on OVR, age, potential, club tier, and era.
 */
export function calculateRealisticTransferFee(
  playerOvr: number,
  age: number,
  dynamicPotential: number = 75,
  clubTier: number = 1,
  year: number = 2024,
  isLoan: boolean = false,
  contractYearsLeft: number = 2,
  position: string = "ST",
  leagueName: string = "La Liga"
): number {
  if (isLoan) return 0;

  const { fee } = calculateEraTransferFee({
    ovr: playerOvr,
    age,
    year,
    position,
    potential: dynamicPotential,
    contractYearsRemaining: contractYearsLeft,
    buyingClubTier: clubTier,
    sellingLeagueName: leagueName,
    buyingLeagueName: leagueName,
    isLoan,
    randomize: true,
  });

  return fee;
}

function isSecondDivisionOrLowerLeague(leagueName?: string): boolean {
  const l = (leagueName || "").toLowerCase();
  return (
    l.includes("championship") ||
    l.includes("segunda") ||
    l.includes("la liga 2") ||
    l.includes("serie b") ||
    l.includes("série b") ||
    l.includes("2. bundesliga") ||
    l.includes("ligue 2") ||
    l.includes("eerste divisie") ||
    l.includes("liga portugal 2") ||
    l.includes("league one") ||
    l.includes("league two") ||
    l.includes("3. liga") ||
    l.includes("serie c") ||
    l.includes("serie d") ||
    l.includes("national league") ||
    l.includes("usl") ||
    l.includes("saudi first")
  );
}

/**
 * Checks whether a club should realistically be interested in a player.
 * Prevents small clubs from making unrealistic offers for elite players,
 * and ensures elite clubs actively bid for world-class talent.
 */
export function isClubOfferRealistic(
  club: Club,
  playerOvr: number,
  playerAge: number,
  reputation: number,
  dynPot: number,
  year: number = 2024,
  isSeverelyInjured: boolean = false
): boolean {
  const isSunsetMove = isEraSunsetDestination(club, year, playerAge, playerOvr);
  const l = (club.league || "").toLowerCase();
  const name = (club.name || "").toLowerCase();

  // Strictly block Egyptian, Moroccan, Tunisian, USL, Saudi First Division, and Persian Gulf offers unless player OVR <= 66
  if (
    l.includes("egypt") ||
    l.includes("morocc") ||
    l.includes("botola") ||
    l.includes("tunis") ||
    l.includes("algeri") ||
    l.includes("south african") ||
    l.includes("usl") ||
    l.includes("saudi first") ||
    l.includes("persian gulf") ||
    l.includes("iran") ||
    l.includes("indian")
  ) {
    return playerOvr <= 66;
  }

  // If this is an era-appropriate sunset/veteran destination (age 34+), allow signings
  if (isSunsetMove) {
    if (club.tier === 5 && playerOvr > 74) return false;
    if (club.tier === 4 && playerOvr > 78) return false;
    if (club.tier === 3 && playerOvr > 82) return false;
    return true;
  }

  // Asian & North American Leagues strict realism:
  // Players under 34 stay in Europe / top leagues
  const isAsianOrNorthAmerican =
    l.includes("saudi") ||
    l.includes("mls") ||
    l.includes("major league soccer") ||
    l.includes("nasl") ||
    l.includes("liga mx") ||
    l.includes("j-league") ||
    l.includes("j1") ||
    l.includes("k-league") ||
    l.includes("qatar") ||
    l.includes("uae") ||
    l.includes("chinese");
  if (isAsianOrNorthAmerican) {
    if (playerAge < 34) return false;
  }

  // South American Leagues strict realism
  if (isSouthSouthAmerican(club)) {
    const isTopSAClub = name.includes("flamengo") || name.includes("palmeiras") || name.includes("boca") || name.includes("river plate") || name.includes("são paulo") || name.includes("corinthians") || name.includes("santos");
    if (isTopSAClub) {
      if (playerAge < 31 && playerOvr >= 75) return false; // Prime players 75+ OVR move to/stay in Europe
      if (playerAge < 34 && playerOvr >= 82) return false; // Elite 82+ OVR stars under 34 stay in Europe
      if (playerAge >= 34 && playerOvr > 85) return false;
    } else {
      if (playerOvr > 74) return false; // Bahia, Fortaleza, Cuiaba, etc. cannot sign players over 74
    }
  }

  // Prime-Age Tier 2 & Second-Division Protection (age < 32 blocked unless severely injured)
  if (playerAge < 32 && !isSeverelyInjured) {
    if (isSecondDivisionOrLowerLeague(club.league) && playerOvr >= 73) {
      return false;
    }
    if (playerOvr >= 79 && club.tier >= 3) {
      return false;
    }
    if (playerOvr >= 84 && club.tier >= 2) {
      return false;
    }
  }

  // Tighten overall caps per tier for standard European/domestic leagues
  if (club.tier === 5 && playerOvr > 68) return false;
  if (club.tier === 4 && playerOvr > 74) return false;
  if (club.tier === 3 && playerOvr > 79) return false;
  if (club.tier === 2 && playerOvr > 85 && playerAge < 32) return false;

  // Prime World Class Superstars (OVR >= 86, age <= 31): ONLY Tier 1 Global Giants can sign them
  if (playerOvr >= 86 && playerAge <= 31 && club.tier > 1) {
    return false;
  }

  // Calculate estimated base value (uncapped fee) to check if the club can realistically afford it
  let baseValue = 1.0;
  if (playerOvr >= 92) baseValue = 130 + (playerOvr - 92) * 25;
  else if (playerOvr >= 88) baseValue = 85 + (playerOvr - 88) * 11;
  else if (playerOvr >= 84) baseValue = 48 + (playerOvr - 84) * 8;
  else if (playerOvr >= 80) baseValue = 22 + (playerOvr - 80) * 5;
  else if (playerOvr >= 75) baseValue = 9 + (playerOvr - 75) * 2.4;
  else if (playerOvr >= 70) baseValue = 3 + (playerOvr - 70) * 1.1;
  else baseValue = 0.5 + Math.max(0, playerOvr - 60) * 0.25;

  let ageFactor = 1.0;
  if (playerAge <= 19) ageFactor = 1.9;
  else if (playerAge <= 21) ageFactor = 1.6;
  else if (playerAge <= 24) ageFactor = 1.35;
  else if (playerAge <= 27) ageFactor = 1.1;
  else if (playerAge <= 29) ageFactor = 0.95;
  else if (playerAge <= 31) ageFactor = 0.7;
  else if (playerAge <= 33) ageFactor = 0.38;
  else if (playerAge <= 35) ageFactor = 0.15;
  else ageFactor = 0.05;

  let potFactor = 1.0;
  if (playerAge <= 23 && dynPot > playerOvr) {
    potFactor = 1.0 + Math.min(0.7, (dynPot - playerOvr) * 0.05);
  }

  const { feeMod } = getEraEconomicFactors(year);
  const uncappedFee = baseValue * ageFactor * potFactor * feeMod;

  const tierMaxFeeModern: Record<number, number> = {
    1: 250,
    2: 65,
    3: 25,
    4: 6,
    5: 1.2,
  };

  const maxAffordableFee = (tierMaxFeeModern[club.tier] || 250) * feeMod;

  // If the player's true market value is significantly higher than the club's absolute max budget, they won't bid
  if (club.tier > 1 && uncappedFee > maxAffordableFee * 1.1 && playerAge < 33) {
    return false;
  }

  // Tier 1 clubs only pursue top talents, wonderkids, or high-potential gambles
  if (club.tier === 1 && playerOvr < 78) {
    const isWonderkid = playerAge <= 21 && dynPot >= 86;
    const isYoungPunt = playerAge <= 23 && playerOvr >= 75 && dynPot >= 82;
    const isReputationStar = reputation >= 82;
    if (!isWonderkid && !isYoungPunt && !isReputationStar) return false;
  }

  return true;
}

function isSouthSouthAmerican(club: Club): boolean {
  const l = (club.league || "").toLowerCase();
  return l.includes("brasileir") || l.includes("primera divisi") || l.includes("argentine") || l.includes("série b");
}
