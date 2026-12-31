import { Club } from "../types";
import { canonicalizeClubName, WorldRegion, getRegionForLeague } from "../engine/SeasonStageEngine";
import { canClubPromote, isReserveOrBTeam, isYouthLeagueName } from "./clubUtils";

export interface HistoricalLeagueSpec {
  canonicalName: string;
  eraDisplayName: string;
  country: string;
  foundedYear: number;
  dissolvedYear?: number;
  teamCount: number;
  matchesPerSeason: number;
  pointsPerWin: number;
  uclSpots: number;
  relegationSpots: number;
  tier: number;
  formatSummary: string;
}

export interface ContinentalFormatSpec {
  id: string;
  tier: "PRIMARY" | "SECONDARY" | "TERTIARY" | "CUP_WINNERS" | "GLOBAL";
  name: string;
  shortName: string;
  region: WorldRegion | "GLOBAL";
  foundedYear: number;
  abolishedYear?: number;
  teamsCount: number;
  formatCode: "EUROPEAN_CUP_KO" | "UCL_EARLY_GROUPS" | "UCL_DUAL_GROUPS" | "GROUPS_32" | "SWISS_36" | "TWO_LEG_KO" | "SINGLE_FINAL" | "CWC_7" | "CWC_32";
  formatDescription: string;
  maxMatches: number;
  typicalStarterApps: [number, number];
}

export interface InternationalTournamentSpec {
  id: string;
  name: string;
  shortName: string;
  confederation: "FIFA" | "UEFA" | "CONMEBOL" | "CAF" | "AFC" | "CONCACAF" | "INTERCONTINENTAL";
  year: number;
  teamsCount: number;
  formatDescription: string;
  stages: string[];
  maxMatches: number;
  isMajor: boolean;
}

/**
 * Authentic founding years for modern expansion clubs that had no top-flight predecessor
 * before their founding year. Clubs formed by mergers of older historic clubs (e.g. FC Twente
 * from SC Enschede, FC Utrecht from DOS Utrecht, AZ Alkmaar from Alkmaar '54, FC Copenhagen
 * from KB Copenhagen) remain active in earlier eras under their predecessor display names.
 */
export const CLUB_FOUNDING_YEARS: Record<string, number> = {
  // France
  "psg": 1970,
  "paris saint-germain": 1970,
  "paris fc": 1969,

  // Germany
  "rb leipzig": 2009,
  "fc ingolstadt 04": 2004,

  // England
  "milton keynes dons": 2004,
  "mk dons": 2004,
  "afc wimbledon": 2002,
  "stevenage": 1976,
  "dagenham & redbridge": 1992,
  "solihull moors": 2007,
  "fleetwood town": 1997,
  "salford city": 1940,

  // Spain
  "ud ibiza": 2015,
  "ibiza": 2015,
  "unionistas de salamanca": 2013,
  "marbella": 1997,
  "fc andorra": 1942,

  // Netherlands
  "almere city": 2001,

  // Brazil
  "cuiabá": 2001,
  "brasiliense": 2000,
  "chapecoense": 1973,
  "são caetano": 1989,
  "paraná clube": 1989,

  // USA & Canada (MLS & NASL)
  "new york cosmos": 1966,
  "los angeles aztecs": 1966,
  "tampa bay rowdies": 1966,
  "la galaxy": 1990,
  "columbus crew": 1990,
  "new york red bulls": 1990,
  "colorado rapids": 1990,
  "real salt lake": 2004,
  "houston dynamo": 2005,
  "toronto fc": 2005,
  "philadelphia union": 2008,
  "orlando city": 2010,
  "minnesota united": 2010,
  "nycfc": 2013,
  "lafc": 2014,
  "atlanta united": 2014,
  "fc cincinnati": 2015,
  "nashville sc": 2016,
  "inter miami": 2018,
  "austin fc": 2018,
  "charlotte fc": 2019,
  "st. louis city": 2019,
  "st. louis city sc": 2019,
  "san diego fc": 2023,

  // Saudi Arabia
  "al hilal": 1957,
  "al-hilal": 1957,
  "al nassr": 1955,
  "al-nassr": 1955,
  "al taawoun": 1956,
  "al-taawoun": 1956,
  "al fateh": 1958,
  "al-fateh": 1958,
  "damac": 1972,
  "al qadsiah": 1967,
  "al-qadsiah": 1967,
  "al okhdood": 1976,
  "al-okhdood": 1976,
  "al kholood": 1970,
  "al-kholood": 1970,
  "al orobah": 1975,
  "al-orobah": 1975,
  "neom sc": 1965,

  // Turkey
  "trabzonspor": 1967,
  "antalyaspor": 1966,
  "sivasspor": 1967,
  "samsunspor": 1965,
  "kayserispor": 1966,
  "hatayspor": 1967,
  "gaziantep": 1988,
  "başakşehir": 1990,
  "istanbul başakşehir": 1990,

  // China
  "shanghai port": 2005,
};

const NASL_CLUB_NAMES = new Set([
  "new york cosmos",
  "ny cosmos",
  "los angeles aztecs",
  "la aztecs",
  "fort lauderdale strikers",
  "tampa bay rowdies",
  "washington diplomats",
  "seattle sounders nasl",
  "chicago sting",
  "minnesota kicks",
  "vancouver whitecaps nasl",
  "tulsa roughnecks",
  "san jose earthquakes nasl",
  "toronto blizzard",
  "dallas tornado",
  "san diego sockers",
  "montreal manic",
  "atlanta chiefs",
  "san diego toros",
  "kansas city spurs",
  "baltimore bays",
  "st. louis stars",
  "oakland clippers",
  "chicago mustangs",
  "toronto metros-croatia",
  "minnesota strikers",
  "golden bay earthquakes",
]);

/**
 * Returns the founding year of a club (defaults to 1900 for classic 19th/early-20th century clubs).
 */
export function getClubFoundedYear(clubName: string): number {
  if (!clubName) return 1900;
  const clean = clubName.trim().toLowerCase();
  if (CLUB_FOUNDING_YEARS[clean] !== undefined) return CLUB_FOUNDING_YEARS[clean];
  const canon = canonicalizeClubName(clubName).toLowerCase();
  if (CLUB_FOUNDING_YEARS[canon] !== undefined) return CLUB_FOUNDING_YEARS[canon];
  return 1900;
}

/**
 * Checks whether a club existed and was active in the given simulation year.
 */
export function isClubActiveInYear(clubName: string, year: number, leagueName?: string): boolean {
  const founded = getClubFoundedYear(clubName);
  if (year < founded) return false;

  const clean = (clubName || "").trim().toLowerCase();
  if (NASL_CLUB_NAMES.has(clean)) {
    if (clean === "new york cosmos" || clean === "ny cosmos") {
      return (year >= 1966 && year <= 1989) || (year >= 2013 && year <= 2020);
    }
    return year >= 1966 && year <= 1989;
  }

  // MLS active from 1990s charter era onwards
  if (leagueName && leagueName.toLowerCase() === "mls" && year < 1990) {
    return false;
  }
  // NASL active 1966-1989
  if (leagueName && leagueName.toLowerCase() === "nasl" && (year < 1966 || year > 1989)) {
    return false;
  }

  return true;
}

/**
 * Returns the era-authentic display name of a club for a specific year,
 * including historic predecessor club names before mergers or rebrands.
 */
export function getHistoricalClubDisplayName(clubName: string, year: number): string {
  if (!clubName) return "Unknown FC";
  const canon = canonicalizeClubName(clubName);
  const lower = canon.toLowerCase();

  // Romania / Austria / Brazil / Turkey / Spain
  if (lower === "steaua bucurești" || lower === "fcsb") {
    return year >= 2017 ? "FCSB" : "Steaua București";
  }
  if (lower === "rb salzburg" || lower === "salzburg") {
    return year < 2005 ? "SV Austria Salzburg" : "Red Bull Salzburg";
  }
  if (lower === "red bull bragantino") {
    return year < 2020 ? "CA Bragantino" : "Red Bull Bragantino";
  }
  if (lower === "istanbul başakşehir" || lower === "başakşehir") {
    return year < 2014 ? "İstanbul BB" : "İstanbul Başakşehir";
  }
  if (lower === "málaga" && year < 1992) {
    return "CD Málaga";
  }
  if (lower === "almería" && year < 1989) {
    return "AD Almería";
  }
  if (lower === "getafe" && year < 1983) {
    return "Club Getafe Deportivo";
  }

  // Netherlands historic merger clubs
  if (lower === "fc twente" && year < 1965) return "SC Enschede";
  if (lower === "fc utrecht" && year < 1970) return "DOS Utrecht";
  if (lower === "az alkmaar" && year < 1967) return "Alkmaar '54";
  if (lower === "fortuna sittard" && year < 1968) return "Fortuna '54";
  if (lower === "fc groningen" && year < 1971) return "GVAV Groningen";
  if (lower === "roda jc" && year < 1962) return "Rapid JC";
  if (lower === "sc cambuur" && year < 1964) return "VV Leeuwarden";

  // Denmark
  if (lower === "fc copenhagen" && year < 1992) return "KB Copenhagen";

  // Germany
  if (lower === "union berlin" && year < 1966) return "SC Union Oberschöneweide";

  // North America (MLS & NASL)
  if (lower === "new york red bulls") {
    return year < 2006 ? "NY/NJ MetroStars" : "New York Red Bulls";
  }
  if (lower === "sporting kansas city") {
    return year < 2000 ? "Kansas City Wiz" : year < 2011 ? "Kansas City Wizards" : "Sporting Kansas City";
  }
  if (lower === "fc dallas") {
    return year < 2005 ? "Dallas Burn" : "FC Dallas";
  }
  if (lower === "san jose earthquakes" && year >= 1996 && year <= 1999) {
    return "San Jose Clash";
  }
  if (lower === "cf montréal") {
    return year < 2021 ? "Montreal Impact" : "CF Montréal";
  }
  if (lower === "seattle sounders nasl") return "Seattle Sounders";
  if (lower === "vancouver whitecaps nasl") return "Vancouver Whitecaps";
  if (lower === "san jose earthquakes nasl") return year >= 1983 ? "Golden Bay Earthquakes" : "San Jose Earthquakes";
  if (lower === "fort lauderdale strikers" && year < 1977) return "Miami Toros";

  // Asia & Middle East
  if (lower === "al duhail" || lower === "al-duhail") {
    return year < 2009 ? "Al-Shorta Doha" : year < 2017 ? "Lekhwiya SC" : "Al-Duhail";
  }
  if (lower === "al gharafa" || lower === "al-gharafa") {
    return year < 2004 ? "Al-Ittihad Doha" : "Al-Gharafa";
  }
  if (lower === "shanghai port") {
    return year < 2021 ? "Shanghai SIPG" : "Shanghai Port";
  }
  if (lower === "guangzhou fc") {
    return year >= 2010 && year <= 2020 ? "Guangzhou Evergrande" : "Guangzhou FC";
  }
  if (lower === "shandong taishan") {
    return year >= 1998 && year <= 2020 ? "Shandong Luneng" : "Shandong Taishan";
  }
  if (lower === "yokohama f. marinos" && year < 1992) {
    return "Nissan Motors FC";
  }
  if (lower === "urawa red diamonds" && year < 1992) {
    return "Mitsubishi Motors FC";
  }
  if (lower === "sanfrecce hiroshima" && year < 1992) {
    return "Toyo Industries SC";
  }

  return canon;
}

/**
 * Returns the era-authentic specification for all 61 domestic leagues in a given year (1950–today).
 */
export function getHistoricalLeagueSpec(leagueName: string, year: number): HistoricalLeagueSpec {
  const l = (leagueName || "Premier League").trim().toLowerCase();

  // =========================================================================
  // 0. YOUTH & ACADEMY DIVISIONS (Never senior top-flight!)
  // =========================================================================
  if (isYouthLeagueName(l)) {
    const country =
      l.includes("brasileir") ? "Brazil" :
      l.includes("primavera") ? "Italy" :
      l.includes("bundesliga") ? "Germany" :
      "England";
    return {
      canonicalName: leagueName || "Youth League",
      eraDisplayName: leagueName || "Youth League",
      country,
      foundedYear: 1990,
      teamCount: 16,
      matchesPerSeason: 30,
      pointsPerWin: 3,
      uclSpots: 0,
      relegationSpots: 0,
      tier: 5,
      formatSummary: "16 academy sides · 30 matches · Youth Development Division",
    };
  }

  // =========================================================================
  // 1. ENGLAND PYRAMID (Tiers 1–7)
  // =========================================================================
  if (
    (l.includes("premier league") || l === "first division" || l === "football league first division") &&
    !l.includes("scottish") &&
    !l.includes("russian") &&
    !l.includes("ukrainian") &&
    !l.includes("egyptian") &&
    !l.includes("canadian") &&
    !l.includes("senegal")
  ) {
    const isPrePrem = year < 1992;
    const is22TeamPrem = year >= 1992 && year <= 1995;
    const teamCount = year === 1991 ? 20 : year === 1992 ? 22 : isPrePrem ? 22 : is22TeamPrem ? 22 : 20;
    const matchesPerSeason = (teamCount - 1) * 2;
    return {
      canonicalName: "Premier League",
      eraDisplayName: isPrePrem
        ? "Football League First Division"
        : year < 2007
        ? "FA Premier League"
        : "Premier League",
      country: "England",
      foundedYear: 1888,
      teamCount,
      matchesPerSeason,
      pointsPerWin: year >= 1981 ? 3 : 2,
      uclSpots: year < 1997 ? 1 : year < 2002 ? 3 : 4,
      relegationSpots: 3,
      tier: 1,
      formatSummary: `${teamCount} clubs · ${matchesPerSeason} matches · ${year >= 1981 ? "3 pts/win" : "2 pts/win"}`,
    };
  }

  if ((l.includes("championship") || l === "football league second division") && !l.includes("scottish") && !l.includes("usl")) {
    const teamCount = year < 1988 ? 22 : 24;
    const matchesPerSeason = (teamCount - 1) * 2;
    return {
      canonicalName: "Championship",
      eraDisplayName:
        year < 1992
          ? "Football League Second Division"
          : year < 2004
          ? "Football League First Division"
          : "EFL Championship",
      country: "England",
      foundedYear: 1892,
      teamCount,
      matchesPerSeason,
      pointsPerWin: year >= 1981 ? 3 : 2,
      uclSpots: 0,
      relegationSpots: 3,
      tier: 2,
      formatSummary: `${teamCount} clubs · ${matchesPerSeason} matches · Top 2 + Play-offs promote`,
    };
  }

  if ((l.includes("league one") || l === "football league third division") && !l.includes("scottish") && !l.includes("usl")) {
    return {
      canonicalName: "League One",
      eraDisplayName:
        year < 1992
          ? "Football League Third Division"
          : year < 2004
          ? "Football League Second Division"
          : "EFL League One",
      country: "England",
      foundedYear: 1920,
      teamCount: 24,
      matchesPerSeason: 46,
      pointsPerWin: year >= 1981 ? 3 : 2,
      uclSpots: 0,
      relegationSpots: 4,
      tier: 3,
      formatSummary: "24 clubs · 46 matches · 3 promoted",
    };
  }

  if ((l.includes("league two") || l === "football league fourth division") && !l.includes("scottish")) {
    return {
      canonicalName: "League Two",
      eraDisplayName:
        year < 1992
          ? "Football League Fourth Division"
          : year < 2004
          ? "Football League Third Division"
          : "EFL League Two",
      country: "England",
      foundedYear: 1958,
      teamCount: 24,
      matchesPerSeason: 46,
      pointsPerWin: year >= 1981 ? 3 : 2,
      uclSpots: 0,
      relegationSpots: 2,
      tier: 4,
      formatSummary: "24 clubs · 46 matches · 4 promoted",
    };
  }

  if (
    l.includes("national league north") ||
    l.includes("national league south") ||
    l.includes("conference north") ||
    l.includes("conference south")
  ) {
    return {
      canonicalName: "National League North/South",
      eraDisplayName:
        year < 1979
          ? "Regional Non-League Premier"
          : year < 2004
          ? "Northern / Southern / Isthmian Premier"
          : year < 2015
          ? "Conference North / South"
          : "National League North / South",
      country: "England",
      foundedYear: 2004,
      teamCount: 24,
      matchesPerSeason: 46,
      pointsPerWin: year >= 1981 ? 3 : 2,
      uclSpots: 0,
      relegationSpots: 4,
      tier: 6,
      formatSummary: "24 clubs · 46 matches · Champions + Play-off promote to Tier 5",
    };
  }

  if (
    (l.includes("national league") || l.includes("football conference") || l.includes("alliance premier")) &&
    !l.includes("championnat")
  ) {
    const teamCount = year < 2003 ? 22 : 24;
    const matchesPerSeason = (teamCount - 1) * 2;
    return {
      canonicalName: "National League",
      eraDisplayName: year < 1986 ? "Alliance Premier League" : year < 2015 ? "Football Conference" : "National League",
      country: "England",
      foundedYear: 1979,
      teamCount,
      matchesPerSeason,
      pointsPerWin: year >= 1981 ? 3 : 2,
      uclSpots: 0,
      relegationSpots: 4,
      tier: 5,
      formatSummary: `${teamCount} clubs · ${matchesPerSeason} matches · 2 promoted to EFL League Two`,
    };
  }

  // =========================================================================
  // 2. SPAIN PYRAMID (Tiers 1–5) — Check lower tiers BEFORE La Liga!
  // =========================================================================
  if (l.includes("tercera federación") || l.includes("tercera federacion") || l.includes("tercera rfef")) {
    return {
      canonicalName: "Tercera Federación",
      eraDisplayName: year < 2021 ? "Tercera División" : "Tercera Federación",
      country: "Spain",
      foundedYear: 1929,
      teamCount: 18,
      matchesPerSeason: 34,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: 0,
      relegationSpots: 3,
      tier: 5,
      formatSummary: "18 clubs · 34 matches · Group Winners + Play-offs promote to Segunda Federación",
    };
  }

  if (l.includes("segunda federación") || l.includes("segunda federacion") || l.includes("segunda rfef") || l.includes("tercera división") || l.includes("tercera division")) {
    return {
      canonicalName: "Segunda Federación",
      eraDisplayName:
        year < 1977
          ? "Regional Preferente"
          : year < 2021
          ? "Tercera División"
          : "Segunda Federación",
      country: "Spain",
      foundedYear: 1977,
      teamCount: 18,
      matchesPerSeason: 34,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: 0,
      relegationSpots: 5,
      tier: 4,
      formatSummary: "18 clubs · 34 matches · Champions + Play-offs promote to Tier 3",
    };
  }

  if (l.includes("primera federación") || l.includes("primera federacion") || l.includes("primera rfef") || l.includes("segunda b") || l.includes("segunda división b")) {
    return {
      canonicalName: "Primera Federación",
      eraDisplayName: year < 1977 ? "Tercera División" : year < 2021 ? "Segunda División B" : "Primera Federación",
      country: "Spain",
      foundedYear: 1977,
      teamCount: 20,
      matchesPerSeason: 38,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: 0,
      relegationSpots: 4,
      tier: 3,
      formatSummary: "20 clubs · 38 matches · Promoted to Segunda División",
    };
  }

  if (
    l.includes("la liga 2") ||
    l.includes("laliga 2") ||
    (l.includes("segunda") && !l.includes("rfef") && !l.includes("federación") && !l.includes("federacion") && !l.includes("portugal") && !l.includes("divisão"))
  ) {
    const teamCount = year < 1998 ? 20 : 22;
    const matchesPerSeason = (teamCount - 1) * 2;
    return {
      canonicalName: "Segunda División",
      eraDisplayName: year < 2008 ? "Segunda División" : year < 2016 ? "Liga Adelante" : year < 2023 ? "LaLiga SmartBank" : "LaLiga Hypermotion (Segunda División)",
      country: "Spain",
      foundedYear: 1929,
      teamCount,
      matchesPerSeason,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: 0,
      relegationSpots: 4,
      tier: 2,
      formatSummary: `${teamCount} clubs · ${matchesPerSeason} matches · 3 promoted to La Liga`,
    };
  }

  if (l.includes("la liga")) {
    let teamCount = 20;
    if (year <= 1971) teamCount = 16;
    else if (year <= 1987) teamCount = 18;
    else if (year === 1996 || year === 1997) teamCount = 22;
    else teamCount = 20;
    const matchesPerSeason = (teamCount - 1) * 2;
    return {
      canonicalName: "La Liga",
      eraDisplayName: year < 1990 ? "Primera División (La Liga)" : "La Liga",
      country: "Spain",
      foundedYear: 1929,
      teamCount,
      matchesPerSeason,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: year < 1997 ? 1 : year < 2000 ? 2 : 4,
      relegationSpots: 3,
      tier: 1,
      formatSummary: `${teamCount} clubs · ${matchesPerSeason} matches · ${year >= 1995 ? "3 pts/win" : "2 pts/win"}`,
    };
  }

  // =========================================================================
  // 3. ITALY PYRAMID (Tiers 1–5)
  // =========================================================================
  if (l.includes("eccellenza")) {
    return {
      canonicalName: "Eccellenza",
      eraDisplayName: year < 1991 ? "Promozione" : "Eccellenza",
      country: "Italy",
      foundedYear: 1991,
      teamCount: 16,
      matchesPerSeason: 30,
      pointsPerWin: year >= 1994 ? 3 : 2,
      uclSpots: 0,
      relegationSpots: 3,
      tier: 5,
      formatSummary: "16 clubs · 30 matches · Regional winners promote to Serie D",
    };
  }

  if (l.includes("serie a") && !l.includes("brasil") && !l.includes("brazil") && !l.includes("ecuador")) {
    let teamCount = 20;
    if (year <= 1952) teamCount = 20;
    else if (year <= 1967) teamCount = 18;
    else if (year <= 1988) teamCount = 16;
    else if (year <= 2004) teamCount = 18;
    else teamCount = 20;
    const matchesPerSeason = (teamCount - 1) * 2;
    return {
      canonicalName: "Serie A",
      eraDisplayName: "Serie A",
      country: "Italy",
      foundedYear: 1929,
      teamCount,
      matchesPerSeason,
      pointsPerWin: year >= 1994 ? 3 : 2,
      uclSpots: year < 1997 ? 1 : year < 2000 ? 2 : 4,
      relegationSpots: 3,
      tier: 1,
      formatSummary: `${teamCount} clubs · ${matchesPerSeason} matches · ${year >= 1994 ? "3 pts/win" : "2 pts/win"}`,
    };
  }

  if (l.includes("serie b") && !l.includes("série") && !l.includes("brasil") && !l.includes("brazil")) {
    return {
      canonicalName: "Serie B",
      eraDisplayName: "Serie B",
      country: "Italy",
      foundedYear: 1929,
      teamCount: 20,
      matchesPerSeason: 38,
      pointsPerWin: year >= 1994 ? 3 : 2,
      uclSpots: 0,
      relegationSpots: 4,
      tier: 2,
      formatSummary: "20 clubs · 38 matches · 3 promoted to Serie A",
    };
  }

  if ((l.includes("serie c") || l.includes("lega pro")) && !l.includes("série") && !l.includes("brasil")) {
    return {
      canonicalName: "Serie C",
      eraDisplayName: year >= 2008 && year <= 2017 ? "Lega Pro" : "Serie C",
      country: "Italy",
      foundedYear: 1935,
      teamCount: 20,
      matchesPerSeason: 38,
      pointsPerWin: year >= 1994 ? 3 : 2,
      uclSpots: 0,
      relegationSpots: 3,
      tier: 3,
      formatSummary: "20 clubs · 38 matches · Promoted to Serie B",
    };
  }

  if ((l.includes("serie d") || l.includes("iv serie") || l.includes("interregionale")) && !l.includes("série") && !l.includes("brasil")) {
    return {
      canonicalName: "Serie D",
      eraDisplayName:
        year < 1959
          ? "IV Serie"
          : year < 1981
          ? "Serie D"
          : year < 1992
          ? "Campionato Interregionale"
          : year < 1999
          ? "Campionato Nazionale Dilettanti (CND)"
          : "Serie D",
      country: "Italy",
      foundedYear: 1948,
      teamCount: 18,
      matchesPerSeason: 34,
      pointsPerWin: year >= 1994 ? 3 : 2,
      uclSpots: 0,
      relegationSpots: 4,
      tier: 4,
      formatSummary: "18 clubs · 34 matches · Champions promote to Serie C",
    };
  }

  // =========================================================================
  // 4. GERMANY PYRAMID (Tiers 1–5) + AUSTRIA
  // =========================================================================
  if (l.includes("austrian bundesliga") || l.includes("austria") || l.includes("staatsliga")) {
    const teamCount = year >= 1993 && year <= 2018 ? 10 : 12;
    return {
      canonicalName: "Austrian Bundesliga",
      eraDisplayName: year < 1974 ? "Österreichische Staatsliga" : "Austrian Bundesliga",
      country: "Austria",
      foundedYear: 1974,
      teamCount,
      matchesPerSeason: teamCount === 10 ? 36 : 32,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: 2,
      relegationSpots: 1,
      tier: 1,
      formatSummary: `${teamCount} clubs · ${teamCount === 10 ? 36 : 32} matches`,
    };
  }

  if (l.includes("2. bundesliga")) {
    return {
      canonicalName: "2. Bundesliga",
      eraDisplayName: year < 1974 ? "Regionalliga (2nd Tier)" : "2. Bundesliga",
      country: "Germany",
      foundedYear: 1974,
      teamCount: 18,
      matchesPerSeason: 34,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: 0,
      relegationSpots: 3,
      tier: 2,
      formatSummary: "18 clubs · 34 matches · Top 2 + Play-off promote",
    };
  }

  if (l.includes("3. liga")) {
    return {
      canonicalName: "3. Liga",
      eraDisplayName: year < 1994 ? "Oberliga (3rd Tier)" : year < 2008 ? "Regionalliga (3rd Tier)" : "3. Liga",
      country: "Germany",
      foundedYear: 2008,
      teamCount: 20,
      matchesPerSeason: 38,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: 0,
      relegationSpots: 4,
      tier: 3,
      formatSummary: "20 clubs · 38 matches · Top 2 + Play-off promote to 2. Bundesliga",
    };
  }

  if (l.includes("regionalliga") && !l.includes("2nd tier") && !l.includes("3rd tier")) {
    return {
      canonicalName: "Regionalliga",
      eraDisplayName:
        year < 1974
          ? "Amateurliga"
          : year < 1994
          ? "Verbandsliga"
          : year < 2008
          ? "Oberliga (4th Tier)"
          : "Regionalliga",
      country: "Germany",
      foundedYear: 1994,
      teamCount: 18,
      matchesPerSeason: 34,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: 0,
      relegationSpots: 3,
      tier: 4,
      formatSummary: "18 clubs · 34 matches · Regional Champions promote to 3. Liga",
    };
  }

  if (l === "oberliga" && year >= 1963) {
    return {
      canonicalName: "Oberliga",
      eraDisplayName: year < 1978 ? "Verbandsliga / Oberliga" : "Oberliga",
      country: "Germany",
      foundedYear: 1978,
      teamCount: 16,
      matchesPerSeason: 30,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: 0,
      relegationSpots: 3,
      tier: 5,
      formatSummary: "16 clubs · 30 matches · Regional winners promote to Regionalliga",
    };
  }

  if (l.includes("bundesliga") || l.includes("oberliga")) {
    let teamCount = 18;
    if (year <= 1965) teamCount = 16;
    else if (year === 1992) teamCount = 20;
    else teamCount = 18;
    const matchesPerSeason = (teamCount - 1) * 2;
    return {
      canonicalName: "Bundesliga",
      eraDisplayName: year < 1963 ? "Oberliga (German Championship)" : "Bundesliga",
      country: "Germany",
      foundedYear: 1963,
      teamCount,
      matchesPerSeason,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: year < 1997 ? 1 : year < 2012 ? 3 : 4,
      relegationSpots: 3,
      tier: 1,
      formatSummary: `${teamCount} clubs · ${matchesPerSeason} matches · ${year >= 1995 ? "3 pts/win" : "2 pts/win"}`,
    };
  }

  // =========================================================================
  // 5. FRANCE PYRAMID (Tiers 1–5) + AFRICAN LIGUE 1 LEAGUES
  // =========================================================================
  if (l.includes("senegal")) {
    return {
      canonicalName: "Senegal Ligue 1",
      eraDisplayName: "Ligue 1 (Sénégal)",
      country: "Senegal",
      foundedYear: 1960,
      teamCount: 16,
      matchesPerSeason: 30,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: 2,
      relegationSpots: 2,
      tier: 1,
      formatSummary: "16 clubs · 30 matches · CAF Champions League Qualification",
    };
  }

  if (l.includes("ivory") || l.includes("ivoire")) {
    return {
      canonicalName: "Ivory Coast Ligue 1",
      eraDisplayName: "Ligue 1 (Côte d'Ivoire)",
      country: "Ivory Coast",
      foundedYear: 1960,
      teamCount: 16,
      matchesPerSeason: 30,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: 2,
      relegationSpots: 2,
      tier: 1,
      formatSummary: "16 clubs · 30 matches · CAF Champions League Qualification",
    };
  }

  if (l.includes("tunisian ligue 1") || l.includes("tunisia")) {
    return {
      canonicalName: "Tunisian Ligue 1",
      eraDisplayName: "Tunisian Ligue Professionnelle 1",
      country: "Tunisia",
      foundedYear: 1956,
      teamCount: 16,
      matchesPerSeason: 30,
      pointsPerWin: year >= 1994 ? 3 : 2,
      uclSpots: 2,
      relegationSpots: 2,
      tier: 1,
      formatSummary: "16 clubs · 30 matches · CAF Champions League Qualification",
    };
  }

  if (l.includes("algerian ligue 1") || l.includes("algeria")) {
    return {
      canonicalName: "Algerian Ligue 1",
      eraDisplayName: "Algerian Ligue Professionnelle 1",
      country: "Algeria",
      foundedYear: 1962,
      teamCount: 16,
      matchesPerSeason: 30,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: 2,
      relegationSpots: 2,
      tier: 1,
      formatSummary: "16 clubs · 30 matches · CAF Champions League Qualification",
    };
  }

  if (l.includes("dr congo ligue 1") || l.includes("congo") || l.includes("linafoot")) {
    return {
      canonicalName: "DR Congo Ligue 1",
      eraDisplayName: "Linafoot Ligue 1 (DR Congo)",
      country: "DR Congo",
      foundedYear: 1958,
      teamCount: 12,
      matchesPerSeason: 22,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: 2,
      relegationSpots: 2,
      tier: 1,
      formatSummary: "12 clubs · 22 matches · CAF Champions League Qualification",
    };
  }

  if (l.includes("ligue 1") || l === "division 1") {
    const is18Teams = (year >= 1998 && year <= 2002) || year >= 2024;
    const teamCount = is18Teams ? 18 : 20;
    const matchesPerSeason = (teamCount - 1) * 2;
    return {
      canonicalName: "Ligue 1",
      eraDisplayName: year < 2002 ? "Division 1" : "Ligue 1",
      country: "France",
      foundedYear: 1932,
      teamCount,
      matchesPerSeason,
      pointsPerWin: year >= 1994 ? 3 : 2,
      uclSpots: year < 1997 ? 1 : year < 2024 ? 3 : 4,
      relegationSpots: 3,
      tier: 1,
      formatSummary: `${teamCount} clubs · ${matchesPerSeason} matches · ${year >= 1994 ? "3 pts/win" : "2 pts/win"}`,
    };
  }

  if (l.includes("ligue 2") || l === "division 2") {
    const teamCount = year >= 2024 ? 18 : 20;
    const matchesPerSeason = (teamCount - 1) * 2;
    return {
      canonicalName: "Ligue 2",
      eraDisplayName: year < 2002 ? "Division 2" : "Ligue 2",
      country: "France",
      foundedYear: 1933,
      teamCount,
      matchesPerSeason,
      pointsPerWin: year >= 1994 ? 3 : 2,
      uclSpots: 0,
      relegationSpots: 3,
      tier: 2,
      formatSummary: `${teamCount} clubs · ${matchesPerSeason} matches · Top 2 + Play-off promote`,
    };
  }

  if (l.includes("national 3") || l === "cfa 2") {
    return {
      canonicalName: "National 3",
      eraDisplayName: year < 2017 ? "CFA 2" : "National 3",
      country: "France",
      foundedYear: 1993,
      teamCount: 14,
      matchesPerSeason: 26,
      pointsPerWin: year >= 1994 ? 3 : 2,
      uclSpots: 0,
      relegationSpots: 3,
      tier: 5,
      formatSummary: "14 clubs · 26 matches · Group winners promote to National 2",
    };
  }

  if (l.includes("national 2") || l === "cfa" || l === "division 4") {
    return {
      canonicalName: "National 2",
      eraDisplayName:
        year < 1978
          ? "Division d'Honneur"
          : year < 1993
          ? "Division 4"
          : year < 1997
          ? "National 2"
          : year < 2017
          ? "CFA (Championnat de France Amateur)"
          : "National 2",
      country: "France",
      foundedYear: 1978,
      teamCount: 16,
      matchesPerSeason: 30,
      pointsPerWin: year >= 1994 ? 3 : 2,
      uclSpots: 0,
      relegationSpots: 3,
      tier: 4,
      formatSummary: "16 clubs · 30 matches · Group winners promote to National",
    };
  }

  if (l.includes("championnat national") || l === "division 3") {
    return {
      canonicalName: "Championnat National",
      eraDisplayName: year < 1993 ? "Division 3" : "Championnat National",
      country: "France",
      foundedYear: 1993,
      teamCount: 18,
      matchesPerSeason: 34,
      pointsPerWin: year >= 1994 ? 3 : 2,
      uclSpots: 0,
      relegationSpots: 4,
      tier: 3,
      formatSummary: "18 clubs · 34 matches · Top 2 + Play-off promote to Ligue 2",
    };
  }

  // =========================================================================
  // 6. NETHERLANDS (Eredivisie, Eerste Divisie, Tweede Divisie)
  // =========================================================================
  if (l.includes("eredivisie") || l.includes("landskampioenschap")) {
    return {
      canonicalName: "Eredivisie",
      eraDisplayName: year < 1956 ? "Nederlands Landskampioenschap" : "Eredivisie",
      country: "Netherlands",
      foundedYear: 1956,
      teamCount: 18,
      matchesPerSeason: 34,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: year < 1997 ? 1 : 2,
      relegationSpots: 2,
      tier: 1,
      formatSummary: `18 clubs · 34 matches · ${year >= 1995 ? "3 pts/win" : "2 pts/win"}`,
    };
  }

  if (l.includes("eerste divisie")) {
    return {
      canonicalName: "Eerste Divisie",
      eraDisplayName: year < 2018 ? "Eerste Divisie" : "Keuken Kampioen Divisie (Eerste Divisie)",
      country: "Netherlands",
      foundedYear: 1956,
      teamCount: 20,
      matchesPerSeason: 38,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: 0,
      relegationSpots: 2,
      tier: 2,
      formatSummary: "20 clubs · 38 matches · Top 2 + Play-offs promote to Eredivisie",
    };
  }

  if (l.includes("tweede divisie") || l.includes("topklasse") || l.includes("hoofdklasse")) {
    return {
      canonicalName: "Tweede Divisie",
      eraDisplayName:
        year < 1971
          ? "Tweede Divisie"
          : year < 2010
          ? "Hoofdklasse"
          : year < 2016
          ? "Topklasse"
          : "Tweede Divisie",
      country: "Netherlands",
      foundedYear: 1956,
      teamCount: 18,
      matchesPerSeason: 34,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: 0,
      relegationSpots: 2,
      tier: 3,
      formatSummary: "18 clubs · 34 matches · Top Dutch semi-pro division",
    };
  }

  // =========================================================================
  // 7. PORTUGAL (Primeira Liga, Liga Portugal 2, Liga 3 Portugal)
  // =========================================================================
  if (l.includes("liga 3") || l.includes("campeonato de portugal") || l.includes("terceira divisão")) {
    return {
      canonicalName: "Liga 3 Portugal",
      eraDisplayName:
        year < 1990
          ? "Terceira Divisão"
          : year < 2013
          ? "Segunda Divisão B"
          : year < 2021
          ? "Campeonato de Portugal"
          : "Liga 3",
      country: "Portugal",
      foundedYear: 2021,
      teamCount: 16,
      matchesPerSeason: 30,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: 0,
      relegationSpots: 3,
      tier: 3,
      formatSummary: "16 clubs · 30 matches · Top 2 promote to Liga Portugal 2",
    };
  }

  if (l.includes("liga portugal 2") || l.includes("segunda liga") || l.includes("portugal 2") || l === "segunda divisão") {
    return {
      canonicalName: "Liga Portugal 2",
      eraDisplayName: year < 1990 ? "Segunda Divisão" : year < 2020 ? "Segunda Liga" : "Liga Portugal 2",
      country: "Portugal",
      foundedYear: 1990,
      teamCount: 18,
      matchesPerSeason: 34,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: 0,
      relegationSpots: 2,
      tier: 2,
      formatSummary: "18 clubs · 34 matches · Top 2 + Play-off promote to Primeira Liga",
    };
  }

  if (l.includes("primeira liga") || l.includes("liga portugal") || l.includes("primeira divisão")) {
    const teamCount = year < 1971 ? 14 : year < 1987 ? 16 : year >= 2007 && year <= 2014 ? 16 : 18;
    const matchesPerSeason = (teamCount - 1) * 2;
    return {
      canonicalName: "Primeira Liga",
      eraDisplayName: year < 1999 ? "Primeira Divisão" : "Primeira Liga",
      country: "Portugal",
      foundedYear: 1934,
      teamCount,
      matchesPerSeason,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: year < 1997 ? 1 : 2,
      relegationSpots: 2,
      tier: 1,
      formatSummary: `${teamCount} clubs · ${matchesPerSeason} matches · ${year >= 1995 ? "3 pts/win" : "2 pts/win"}`,
    };
  }

  // =========================================================================
  // 8. TURKEY (Süper Lig, TFF First League, TFF 2. Lig)
  // =========================================================================
  if (l.includes("tff 2. lig") || l.includes("2. lig")) {
    return {
      canonicalName: "TFF 2. Lig",
      eraDisplayName: year < 2001 ? "Türkiye 3. Futbol Ligi" : "TFF 2. Lig",
      country: "Turkey",
      foundedYear: 1967,
      teamCount: 18,
      matchesPerSeason: 34,
      pointsPerWin: year >= 1987 ? 3 : 2,
      uclSpots: 0,
      relegationSpots: 3,
      tier: 3,
      formatSummary: "18 clubs · 34 matches · Champions + Play-off promote to TFF 1. Lig",
    };
  }

  if (l.includes("tff first") || l.includes("1. lig") || l.includes("2. futbol ligi")) {
    return {
      canonicalName: "TFF First League",
      eraDisplayName: year < 2001 ? "Türkiye 2. Futbol Ligi" : "TFF First League",
      country: "Turkey",
      foundedYear: 1963,
      teamCount: 20,
      matchesPerSeason: 38,
      pointsPerWin: year >= 1987 ? 3 : 2,
      uclSpots: 0,
      relegationSpots: 4,
      tier: 2,
      formatSummary: "20 clubs · 38 matches · Top 2 + Play-off promote to Süper Lig",
    };
  }

  if (l.includes("süper lig") || l.includes("super lig") || l.includes("turk") || l.includes("türkiye 1")) {
    const teamCount = year < 1988 ? 16 : 18;
    const matchesPerSeason = (teamCount - 1) * 2;
    return {
      canonicalName: "Süper Lig",
      eraDisplayName: year < 2001 ? "Türkiye 1. Futbol Ligi" : "Süper Lig",
      country: "Turkey",
      foundedYear: 1959,
      teamCount,
      matchesPerSeason,
      pointsPerWin: year >= 1987 ? 3 : 2,
      uclSpots: 2,
      relegationSpots: 3,
      tier: 1,
      formatSummary: `${teamCount} clubs · ${matchesPerSeason} matches · UEFA Qualification`,
    };
  }

  // =========================================================================
  // 9. SCOTLAND (Scottish Premiership & Lower Divisions)
  // =========================================================================
  if (l.includes("scottish league two") || l.includes("scottish third division")) {
    return {
      canonicalName: "Scottish League Two",
      eraDisplayName: year < 2013 ? "Scottish Third Division" : "Scottish League Two",
      country: "Scotland",
      foundedYear: 1994,
      teamCount: 10,
      matchesPerSeason: 36,
      pointsPerWin: 3,
      uclSpots: 0,
      relegationSpots: 1,
      tier: 4,
      formatSummary: "10 clubs · 36 matches · Champions + Play-off promote",
    };
  }

  if (l.includes("scottish league one") || l.includes("scottish second division") || l.includes("scottish division c")) {
    return {
      canonicalName: "Scottish League One",
      eraDisplayName: year < 1975 ? "Scottish Division C" : year < 2013 ? "Scottish Second Division" : "Scottish League One",
      country: "Scotland",
      foundedYear: 1975,
      teamCount: 10,
      matchesPerSeason: 36,
      pointsPerWin: year >= 1994 ? 3 : 2,
      uclSpots: 0,
      relegationSpots: 2,
      tier: 3,
      formatSummary: "10 clubs · 36 matches · Champions + Play-off promote",
    };
  }

  if (l.includes("scottish championship") || l.includes("scottish first division") || l.includes("scottish division two")) {
    return {
      canonicalName: "Scottish Championship",
      eraDisplayName: year < 1975 ? "Scottish Division Two" : year < 2013 ? "Scottish First Division" : "Scottish Championship",
      country: "Scotland",
      foundedYear: 1893,
      teamCount: 10,
      matchesPerSeason: 36,
      pointsPerWin: year >= 1994 ? 3 : 2,
      uclSpots: 0,
      relegationSpots: 2,
      tier: 2,
      formatSummary: "10 clubs · 36 matches · Champions + Play-off promote",
    };
  }

  if (l.includes("scottish")) {
    const teamCount = year < 1975 ? 18 : year < 2000 ? 10 : 12;
    return {
      canonicalName: "Scottish Premiership",
      eraDisplayName:
        year < 1975
          ? "Scottish Division One"
          : year < 1998
          ? "Scottish Premier Division"
          : year < 2013
          ? "Scottish Premier League (SPL)"
          : "Scottish Premiership",
      country: "Scotland",
      foundedYear: 1890,
      teamCount,
      matchesPerSeason: year < 1975 ? 34 : year < 2000 ? 36 : 38,
      pointsPerWin: year >= 1994 ? 3 : 2,
      uclSpots: 2,
      relegationSpots: 2,
      tier: 1,
      formatSummary: `${teamCount} clubs · ${year < 1975 ? 34 : year < 2000 ? 36 : 38} matches`,
    };
  }

  // =========================================================================
  // 10. BELGIUM, POLAND, ROMANIA & OTHER EUROPEAN LEAGUES
  // =========================================================================
  if (l.includes("belgian first national")) {
    return {
      canonicalName: "Belgian First National",
      eraDisplayName: year < 2016 ? "Belgian Third Division" : "Belgian National Division 1",
      country: "Belgium",
      foundedYear: 1926,
      teamCount: 16,
      matchesPerSeason: 30,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: 0,
      relegationSpots: 3,
      tier: 3,
      formatSummary: "16 clubs · 30 matches · Promoted to Challenger Pro League",
    };
  }

  if (l.includes("challenger pro") || l.includes("belgian second division") || l === "first division b") {
    return {
      canonicalName: "Challenger Pro League",
      eraDisplayName: year < 2016 ? "Belgian Second Division" : year < 2022 ? "First Division B" : "Challenger Pro League",
      country: "Belgium",
      foundedYear: 1909,
      teamCount: 16,
      matchesPerSeason: 30,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: 0,
      relegationSpots: 2,
      tier: 2,
      formatSummary: "16 clubs · 30 matches · Promoted to Belgian Pro League",
    };
  }

  if (l.includes("belgian")) {
    return {
      canonicalName: "Belgian Pro League",
      eraDisplayName: year < 2008 ? "Belgian First Division" : "Belgian Pro League",
      country: "Belgium",
      foundedYear: 1895,
      teamCount: 16,
      matchesPerSeason: 30,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: 2,
      relegationSpots: 2,
      tier: 1,
      formatSummary: "16 clubs · 30 regular matches + Championship Play-offs",
    };
  }

  if (l.includes("polish i liga")) {
    return {
      canonicalName: "Polish I Liga",
      eraDisplayName: year < 2008 ? "II Liga" : "I Liga",
      country: "Poland",
      foundedYear: 1949,
      teamCount: 18,
      matchesPerSeason: 34,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: 0,
      relegationSpots: 3,
      tier: 2,
      formatSummary: "18 clubs · 34 matches · Top 2 + Play-off promote to Ekstraklasa",
    };
  }

  if (l.includes("ekstraklasa") || l.includes("polish")) {
    return {
      canonicalName: "Ekstraklasa",
      eraDisplayName: year < 2008 ? "I Liga" : "Ekstraklasa",
      country: "Poland",
      foundedYear: 1927,
      teamCount: 18,
      matchesPerSeason: 34,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: 2,
      relegationSpots: 3,
      tier: 1,
      formatSummary: "18 clubs · 34 matches · UEFA Qualification",
    };
  }

  if (l.includes("roman") || l.includes("liga i")) {
    return {
      canonicalName: "Romanian Liga I",
      eraDisplayName: year < 2006 ? "Divizia A" : "SuperLiga României",
      country: "Romania",
      foundedYear: 1909,
      teamCount: 16,
      matchesPerSeason: 30,
      pointsPerWin: year >= 1994 ? 3 : 2,
      uclSpots: 2,
      relegationSpots: 2,
      tier: 1,
      formatSummary: "16 clubs · 30 matches · UEFA Qualification",
    };
  }

  if (l.includes("ukrainian") || (l.includes("soviet") && l.includes("ukraine"))) {
    return {
      canonicalName: "Ukrainian Premier League",
      eraDisplayName: year < 1992 ? "Soviet Top League (Ukraine)" : "Ukrainian Premier League",
      country: "Ukraine",
      foundedYear: 1991,
      teamCount: 16,
      matchesPerSeason: 30,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: 2,
      relegationSpots: 2,
      tier: 1,
      formatSummary: "16 clubs · 30 matches · UEFA Qualification",
    };
  }

  if (l.includes("russian") || l.includes("soviet top")) {
    return {
      canonicalName: "Russian Premier League",
      eraDisplayName: year < 1992 ? "Soviet Top League" : "Russian Premier League",
      country: "Russia",
      foundedYear: 1936,
      teamCount: 16,
      matchesPerSeason: 30,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: 2,
      relegationSpots: 2,
      tier: 1,
      formatSummary: "16 clubs · 30 matches",
    };
  }

  if (l.includes("swiss") || l.includes("nationalliga")) {
    return {
      canonicalName: "Swiss Super League",
      eraDisplayName: year < 2003 ? "Nationalliga A" : "Swiss Super League",
      country: "Switzerland",
      foundedYear: 1897,
      teamCount: 12,
      matchesPerSeason: 38,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: 2,
      relegationSpots: 1,
      tier: 1,
      formatSummary: "12 clubs · 38 matches · UEFA Qualification",
    };
  }

  if (l.includes("greek") || l.includes("greece") || l.includes("alpha ethniki")) {
    return {
      canonicalName: "Greek Super League",
      eraDisplayName: year < 2006 ? "Alpha Ethniki" : "Greek Super League",
      country: "Greece",
      foundedYear: 1959,
      teamCount: 14,
      matchesPerSeason: 36,
      pointsPerWin: year >= 1992 ? 3 : 2,
      uclSpots: 2,
      relegationSpots: 2,
      tier: 1,
      formatSummary: "14 clubs · 26 regular + 10 Play-off matches",
    };
  }

  if (l.includes("prva nl")) {
    return {
      canonicalName: "Croatian Prva NL",
      eraDisplayName: year < 2022 ? "Druga HNL" : "Prva NL",
      country: "Croatia",
      foundedYear: 1992,
      teamCount: 12,
      matchesPerSeason: 33,
      pointsPerWin: year >= 1994 ? 3 : 2,
      uclSpots: 0,
      relegationSpots: 2,
      tier: 2,
      formatSummary: "12 clubs · 33 matches · Champion promotes to Croatian HNL",
    };
  }

  if (l.includes("croatian") || l.includes("hnl") || l.includes("yugoslav")) {
    return {
      canonicalName: "Croatian HNL",
      eraDisplayName: year < 1992 ? "Yugoslav First League" : "Croatian HNL",
      country: "Croatia",
      foundedYear: 1992,
      teamCount: 10,
      matchesPerSeason: 36,
      pointsPerWin: year >= 1994 ? 3 : 2,
      uclSpots: 1,
      relegationSpots: 1,
      tier: 1,
      formatSummary: "10 clubs · 36 matches (Quadruple Round-Robin)",
    };
  }

  if (l.includes("czech") || l.includes("czechoslovak")) {
    return {
      canonicalName: "Czech First League",
      eraDisplayName: year < 1993 ? "Czechoslovak First League" : "Czech First League",
      country: "Czechia",
      foundedYear: 1925,
      teamCount: 16,
      matchesPerSeason: 35,
      pointsPerWin: year >= 1994 ? 3 : 2,
      uclSpots: 2,
      relegationSpots: 2,
      tier: 1,
      formatSummary: "16 clubs · 30 regular + 5 Championship Group matches",
    };
  }

  // Check Serbian SuperLiga BEFORE generic "superliga" (Danish Superliga)!
  if (l.includes("serbian") || l.includes("serbia")) {
    return {
      canonicalName: "Serbian SuperLiga",
      eraDisplayName: year < 2006 ? "First League of Serbia and Montenegro" : "Serbian SuperLiga",
      country: "Serbia",
      foundedYear: 1992,
      teamCount: 16,
      matchesPerSeason: 37,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: 2,
      relegationSpots: 2,
      tier: 1,
      formatSummary: "16 clubs · 30 regular + 7 Championship Group matches",
    };
  }

  if (l.includes("danish 1st")) {
    return {
      canonicalName: "Danish 1st Division",
      eraDisplayName: "Danish 1st Division",
      country: "Denmark",
      foundedYear: 1991,
      teamCount: 12,
      matchesPerSeason: 32,
      pointsPerWin: 3,
      uclSpots: 0,
      relegationSpots: 2,
      tier: 2,
      formatSummary: "12 clubs · 32 matches · Top 2 promote to Danish Superliga",
    };
  }

  if (l.includes("danish") || l.includes("superliga")) {
    return {
      canonicalName: "Danish Superliga",
      eraDisplayName: year < 1991 ? "Danish 1st Division" : "Danish Superliga",
      country: "Denmark",
      foundedYear: 1991,
      teamCount: 12,
      matchesPerSeason: 32,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: 2,
      relegationSpots: 2,
      tier: 1,
      formatSummary: "12 clubs · 32 matches",
    };
  }

  if (l.includes("swedish") || l.includes("allsvenskan")) {
    return {
      canonicalName: "Swedish Allsvenskan",
      eraDisplayName: "Allsvenskan",
      country: "Sweden",
      foundedYear: 1924,
      teamCount: 16,
      matchesPerSeason: 30,
      pointsPerWin: year >= 1990 ? 3 : 2,
      uclSpots: 1,
      relegationSpots: 2,
      tier: 1,
      formatSummary: "16 clubs · 30 matches",
    };
  }

  if (l.includes("norwegian") || l.includes("eliteserien") || l.includes("tippeligaen") || l === "1. divisjon") {
    return {
      canonicalName: "Norwegian Eliteserien",
      eraDisplayName: year < 1990 ? "1. divisjon" : year < 2017 ? "Tippeligaen" : "Eliteserien",
      country: "Norway",
      foundedYear: 1937,
      teamCount: 16,
      matchesPerSeason: 30,
      pointsPerWin: year >= 1988 ? 3 : 2,
      uclSpots: 2,
      relegationSpots: 2,
      tier: 1,
      formatSummary: "16 clubs · 30 matches",
    };
  }

  // =========================================================================
  // 11. SOUTH AMERICA (Brazil, Argentina, Uruguay, Chile, Colombia, Ecuador, Bolivia, Peru, Paraguay)
  // =========================================================================
  if (l.includes("série d") || (l.includes("brasil") && l.includes("serie d"))) {
    return {
      canonicalName: "Série D",
      eraDisplayName: "Campeonato Brasileiro Série D",
      country: "Brazil",
      foundedYear: 2009,
      teamCount: 16,
      matchesPerSeason: 30,
      pointsPerWin: 3,
      uclSpots: 0,
      relegationSpots: 0,
      tier: 4,
      formatSummary: "16 clubs · 30 matches · Semi-Finalists promote to Série C",
    };
  }

  if (l.includes("série c") || l.includes("taça de bronze") || (l.includes("brasil") && l.includes("serie c"))) {
    return {
      canonicalName: "Série C",
      eraDisplayName:
        year < 1981
          ? "Campeonatos Estaduais"
          : year < 1988
          ? "Taça de Bronze"
          : "Campeonato Brasileiro Série C",
      country: "Brazil",
      foundedYear: 1981,
      teamCount: 20,
      matchesPerSeason: 38,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: 0,
      relegationSpots: 4,
      tier: 3,
      formatSummary: "20 clubs · 38 matches · Top 4 promote to Série B",
    };
  }

  if (l.includes("série b") || (l.includes("brasil") && l.includes("serie b"))) {
    return {
      canonicalName: "Série B",
      eraDisplayName: year < 1971 ? "Torneio de Acesso Estadual" : "Campeonato Brasileiro Série B",
      country: "Brazil",
      foundedYear: 1971,
      teamCount: 20,
      matchesPerSeason: 38,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: 0,
      relegationSpots: 4,
      tier: 2,
      formatSummary: "20 clubs · 38 matches · Top 4 promote to Brasileirão Série A",
    };
  }

  if (l.includes("brasileirão") || l.includes("brazil") || l.includes("taça brasil") || l.includes("roberto gomes pedrosa")) {
    const teamCount = 20;
    const matchesPerSeason = year < 1971 ? 28 : year < 2003 ? 30 : 38;
    return {
      canonicalName: "Brasileirão",
      eraDisplayName:
        year < 1959
          ? "Torneio Rio-São Paulo & Estaduais"
          : year < 1967
          ? "Taça Brasil"
          : year < 1971
          ? "Torneio Roberto Gomes Pedrosa"
          : year < 2003
          ? "Campeonato Brasileiro Série A"
          : "Brasileirão Série A",
      country: "Brazil",
      foundedYear: 1959,
      teamCount,
      matchesPerSeason,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: 4,
      relegationSpots: 4,
      tier: 1,
      formatSummary: `${teamCount} clubs · ${matchesPerSeason} matches · ${year < 2003 ? "Group + Championship Finals" : "Double Round-Robin"}`,
    };
  }

  if (l.includes("primera b metropolitana") || l === "primera c") {
    return {
      canonicalName: "Primera B Metropolitana",
      eraDisplayName: year < 1986 ? "Primera C" : "Primera B Metropolitana",
      country: "Argentina",
      foundedYear: 1986,
      teamCount: 18,
      matchesPerSeason: 34,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: 0,
      relegationSpots: 2,
      tier: 3,
      formatSummary: "18 clubs · 34 matches · Top 2 promote to Primera Nacional",
    };
  }

  if (l.includes("primera nacional") || l.includes("nacional b") || l === "primera b") {
    return {
      canonicalName: "Primera Nacional",
      eraDisplayName: year < 1986 ? "Primera B" : year < 2019 ? "Primera B Nacional" : "Primera Nacional",
      country: "Argentina",
      foundedYear: 1986,
      teamCount: 18,
      matchesPerSeason: 34,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: 0,
      relegationSpots: 2,
      tier: 2,
      formatSummary: "18 clubs · 34 matches · Top 2 promote to Primera División",
    };
  }

  if (l.includes("colomb") || l.includes("categor")) {
    return {
      canonicalName: "Categoría Primera A",
      eraDisplayName: "Categoría Primera A (Liga BetPlay)",
      country: "Colombia",
      foundedYear: 1948,
      teamCount: 20,
      matchesPerSeason: 38,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: 4,
      relegationSpots: 2,
      tier: 1,
      formatSummary: "20 clubs · 38 matches · Copa Libertadores Qualification",
    };
  }

  if (l.includes("ecuador")) {
    return {
      canonicalName: "Ecuadorian Serie A",
      eraDisplayName: "LigaPro Serie A (Ecuador)",
      country: "Ecuador",
      foundedYear: 1957,
      teamCount: 16,
      matchesPerSeason: 30,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: 2,
      relegationSpots: 2,
      tier: 1,
      formatSummary: "16 clubs · 30 matches · Copa Libertadores Qualification",
    };
  }

  if (l.includes("boliv")) {
    return {
      canonicalName: "Bolivian Primera",
      eraDisplayName: "División Profesional (Bolivia)",
      country: "Bolivia",
      foundedYear: 1950,
      teamCount: 16,
      matchesPerSeason: 30,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: 2,
      relegationSpots: 2,
      tier: 1,
      formatSummary: "16 clubs · 30 matches · Copa Libertadores Qualification",
    };
  }

  if (l.includes("peruvian") || l.includes("peru")) {
    return {
      canonicalName: "Peruvian Primera",
      eraDisplayName: "Liga 1 (Perú)",
      country: "Peru",
      foundedYear: 1912,
      teamCount: 18,
      matchesPerSeason: 34,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: 2,
      relegationSpots: 3,
      tier: 1,
      formatSummary: "18 clubs · 34 matches · Copa Libertadores Qualification",
    };
  }

  if (l.includes("paraguay")) {
    return {
      canonicalName: "Paraguayan Primera",
      eraDisplayName: "División de Honor (Paraguay)",
      country: "Paraguay",
      foundedYear: 1906,
      teamCount: 12,
      matchesPerSeason: 44,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: 2,
      relegationSpots: 2,
      tier: 1,
      formatSummary: "12 clubs · 44 matches (Apertura & Clausura)",
    };
  }

  if (l.includes("uruguayan") || l.includes("uruguay")) {
    return {
      canonicalName: "Uruguayan Primera",
      eraDisplayName: "Campeonato Uruguayo Primera División",
      country: "Uruguay",
      foundedYear: 1900,
      teamCount: 16,
      matchesPerSeason: 37,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: 2,
      relegationSpots: 3,
      tier: 1,
      formatSummary: "16 clubs · 37 matches (Apertura + Intermedio + Clausura)",
    };
  }

  if (l.includes("chilean") || l.includes("chile")) {
    return {
      canonicalName: "Chilean Primera",
      eraDisplayName: "Primera División de Chile",
      country: "Chile",
      foundedYear: 1933,
      teamCount: 16,
      matchesPerSeason: 30,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: 2,
      relegationSpots: 2,
      tier: 1,
      formatSummary: "16 clubs · 30 matches · Copa Libertadores Qualification",
    };
  }

  if (
    (l.includes("primera división") ||
      l.includes("primera division") ||
      l.includes("liga profesional") ||
      l.includes("argentin") ||
      l.includes("metropolitano") ||
      l.includes("apertura & clausura")) &&
    !l.includes("chile") &&
    !l.includes("uruguay") &&
    !l.includes("colomb") &&
    !l.includes("categor") &&
    !l.includes("boliv") &&
    !l.includes("peru") &&
    !l.includes("paraguay")
  ) {
    const teamCount = year >= 2015 ? 30 : year >= 1967 && year <= 1985 ? 18 : 20;
    const matchesPerSeason = year >= 2015 ? 34 : 38;
    return {
      canonicalName: "Primera División",
      eraDisplayName:
        year >= 1967 && year <= 1985
          ? "Torneo Metropolitano & Nacional"
          : year >= 1990 && year <= 2014
          ? "Torneo Apertura & Clausura"
          : "Liga Profesional (Primera División)",
      country: "Argentina",
      foundedYear: 1891,
      teamCount,
      matchesPerSeason,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: 4,
      relegationSpots: 2,
      tier: 1,
      formatSummary: `${teamCount} clubs · ${matchesPerSeason} matches · Copa Libertadores Qualification`,
    };
  }

  // =========================================================================
  // 12. NORTH AMERICA (MLS, NASL, USL Championship, USL League One, Liga MX, Expansión MX)
  // =========================================================================
  if (l.includes("nasl")) {
    return {
      canonicalName: "NASL",
      eraDisplayName: "North American Soccer League (NASL)",
      country: "USA",
      foundedYear: 1968,
      dissolvedYear: 1984,
      teamCount: 16,
      matchesPerSeason: 30,
      pointsPerWin: 3,
      uclSpots: 2,
      relegationSpots: 0,
      tier: 1,
      formatSummary: "16 franchises · 30 matches + Soccer Bowl Playoffs (1968–1984)",
    };
  }

  if (l.includes("usl league one")) {
    return {
      canonicalName: "USL League One",
      eraDisplayName: "USL League One",
      country: "USA",
      foundedYear: 2019,
      teamCount: 14,
      matchesPerSeason: 26,
      pointsPerWin: 3,
      uclSpots: 0,
      relegationSpots: 0,
      tier: 3,
      formatSummary: "14 clubs · 26 regular season matches + Playoffs",
    };
  }

  if (l.includes("usl")) {
    return {
      canonicalName: "USL Championship",
      eraDisplayName: year < 1995 ? "APSL / USISL" : year < 2011 ? "USL First Division" : "USL Championship",
      country: "USA",
      foundedYear: 2011,
      teamCount: 24,
      matchesPerSeason: 34,
      pointsPerWin: 3,
      uclSpots: 0,
      relegationSpots: 0,
      tier: 2,
      formatSummary: "24 clubs · 34 regular season matches + USL Cup Playoffs",
    };
  }

  if (l.includes("mls")) {
    const teamCount =
      year < 2005
        ? 10
        : year < 2007
        ? 12
        : year < 2009
        ? 14
        : year < 2011
        ? 16
        : year === 2011
        ? 18
        : year < 2017
        ? 20
        : year < 2020
        ? 24
        : year < 2023
        ? 28
        : year < 2025
        ? 29
        : 30;
    return {
      canonicalName: "MLS",
      eraDisplayName: "Major League Soccer (MLS)",
      country: "USA",
      foundedYear: 1996,
      teamCount,
      matchesPerSeason: year < 2011 ? 30 : 34,
      pointsPerWin: 3,
      uclSpots: 4,
      relegationSpots: 0,
      tier: 1,
      formatSummary: `${teamCount} clubs · ${year < 2011 ? 30 : 34} regular season matches + MLS Cup Playoffs`,
    };
  }

  if (l.includes("expansión mx") || l.includes("expansion mx")) {
    return {
      canonicalName: "Liga de Expansión MX",
      eraDisplayName: year < 2020 ? "Ascenso MX" : "Liga de Expansión MX",
      country: "Mexico",
      foundedYear: 1994,
      teamCount: 16,
      matchesPerSeason: 30,
      pointsPerWin: 3,
      uclSpots: 0,
      relegationSpots: 0,
      tier: 2,
      formatSummary: "16 clubs · 30 matches (Apertura + Clausura + Liguilla)",
    };
  }

  if (l.includes("liga mx") || l.includes("mexico")) {
    return {
      canonicalName: "Liga MX",
      eraDisplayName: year < 2012 ? "Primera División de México" : "Liga MX",
      country: "Mexico",
      foundedYear: 1943,
      teamCount: 18,
      matchesPerSeason: 34,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: 4,
      relegationSpots: 0,
      tier: 1,
      formatSummary: "18 clubs · 34 matches (Apertura + Clausura + Liguilla)",
    };
  }

  // =========================================================================
  // 13. ASIA, MIDDLE EAST & OCEANIA
  // =========================================================================
  if (l.includes("saudi first")) {
    const teamCount = year < 2008 ? 14 : year < 2018 ? 16 : 18;
    const matchesPerSeason = (teamCount - 1) * 2;
    return {
      canonicalName: "Saudi First Division League",
      eraDisplayName: year < 2022 ? "Saudi First Division" : "Saudi First Division League (Yelo League)",
      country: "Saudi Arabia",
      foundedYear: 1976,
      teamCount,
      matchesPerSeason,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: 0,
      relegationSpots: 3,
      tier: 2,
      formatSummary: `${teamCount} clubs · ${matchesPerSeason} matches · Top 3 promote to Saudi Pro League`,
    };
  }

  if (l.includes("saudi")) {
    const teamCount = year < 2008 ? 12 : year < 2018 ? 14 : year < 2023 ? 16 : 18;
    const matchesPerSeason = (teamCount - 1) * 2;
    return {
      canonicalName: "Saudi Pro League",
      eraDisplayName: year < 2008 ? "Saudi Premier League" : "Saudi Pro League",
      country: "Saudi Arabia",
      foundedYear: 1976,
      teamCount,
      matchesPerSeason,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: 3,
      relegationSpots: 3,
      tier: 1,
      formatSummary: `${teamCount} clubs · ${matchesPerSeason} matches · AFC Champions League Qualification`,
    };
  }

  if (l.includes("uae")) {
    return {
      canonicalName: "UAE Pro League",
      eraDisplayName: "UAE Pro League (ADNOC Pro League)",
      country: "UAE",
      foundedYear: 1973,
      teamCount: 14,
      matchesPerSeason: 26,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: 2,
      relegationSpots: 2,
      tier: 1,
      formatSummary: "14 clubs · 26 matches · AFC Champions League Qualification",
    };
  }

  if (l.includes("qatar") || l === "q-league") {
    return {
      canonicalName: "Qatar Stars League",
      eraDisplayName: year < 2009 ? "Q-League" : "Qatar Stars League",
      country: "Qatar",
      foundedYear: 1963,
      teamCount: 12,
      matchesPerSeason: 22,
      pointsPerWin: year >= 1994 ? 3 : 2,
      uclSpots: 2,
      relegationSpots: 1,
      tier: 1,
      formatSummary: "12 clubs · 22 matches · AFC Champions League Qualification",
    };
  }

  if (l.includes("j3")) {
    return {
      canonicalName: "J3 League",
      eraDisplayName: "J3 League",
      country: "Japan",
      foundedYear: 2014,
      teamCount: 20,
      matchesPerSeason: 38,
      pointsPerWin: 3,
      uclSpots: 0,
      relegationSpots: 2,
      tier: 3,
      formatSummary: "20 clubs · 38 matches · Top 2 + Play-off promote to J2 League",
    };
  }

  if (l.includes("j2")) {
    return {
      canonicalName: "J2 League",
      eraDisplayName: "J2 League",
      country: "Japan",
      foundedYear: 1999,
      teamCount: 20,
      matchesPerSeason: 38,
      pointsPerWin: 3,
      uclSpots: 0,
      relegationSpots: 3,
      tier: 2,
      formatSummary: "20 clubs · 38 matches · Top 2 + Play-off promote to J1 League",
    };
  }

  if (l.includes("j-league") || l.includes("j1") || l.includes("japan") || l.includes("jsl")) {
    const teamCount = year >= 2024 ? 20 : 18;
    const matchesPerSeason = (teamCount - 1) * 2;
    return {
      canonicalName: "J-League",
      eraDisplayName: year < 1993 ? "Japan Soccer League (JSL)" : "J1 League",
      country: "Japan",
      foundedYear: 1965,
      teamCount,
      matchesPerSeason,
      pointsPerWin: 3,
      uclSpots: 3,
      relegationSpots: 3,
      tier: 1,
      formatSummary: `${teamCount} clubs · ${matchesPerSeason} matches · AFC Champions League Qualification`,
    };
  }

  if (l.includes("k-league") || l.includes("k league") || l.includes("korea")) {
    return {
      canonicalName: "K-League",
      eraDisplayName: year < 2013 ? "K League" : "K League 1",
      country: "South Korea",
      foundedYear: 1983,
      teamCount: 12,
      matchesPerSeason: 38,
      pointsPerWin: 3,
      uclSpots: 3,
      relegationSpots: 2,
      tier: 1,
      formatSummary: "12 clubs · 38 matches (33 regular + 5 Final A/B)",
    };
  }

  if (l.includes("chinese") || l.includes("csl") || l.includes("china") || l.includes("jia-a")) {
    return {
      canonicalName: "Chinese Super League",
      eraDisplayName: year < 1994 ? "Chinese National League" : year < 2004 ? "Chinese Jia-A League" : "Chinese Super League",
      country: "China",
      foundedYear: 1994,
      teamCount: 16,
      matchesPerSeason: 30,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: 2,
      relegationSpots: 2,
      tier: 1,
      formatSummary: "16 clubs · 30 matches · AFC Champions League Qualification",
    };
  }

  if (l.includes("persian gulf") || l.includes("iran") || l.includes("azadegan") || l.includes("takht jamshid")) {
    return {
      canonicalName: "Persian Gulf Pro League",
      eraDisplayName: year < 2001 ? "Azadegan League / Takht Jamshid Cup" : "Persian Gulf Pro League",
      country: "Iran",
      foundedYear: 1970,
      teamCount: 16,
      matchesPerSeason: 30,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: 2,
      relegationSpots: 2,
      tier: 1,
      formatSummary: "16 clubs · 30 matches · AFC Champions League Qualification",
    };
  }

  if (l.includes("a-league") || l.includes("australia")) {
    return {
      canonicalName: "A-League",
      eraDisplayName: year < 2005 ? "National Soccer League (NSL)" : "A-League Men",
      country: "Australia",
      foundedYear: 1977,
      teamCount: 13,
      matchesPerSeason: 26,
      pointsPerWin: 3,
      uclSpots: 2,
      relegationSpots: 0,
      tier: 1,
      formatSummary: "13 clubs · 26 regular matches + Finals Series",
    };
  }

  // =========================================================================
  // 14. AFRICA (Egypt, Morocco, South Africa)
  // =========================================================================
  if (l.includes("egyptian second")) {
    return {
      canonicalName: "Egyptian Second Division A",
      eraDisplayName: "Egyptian Second Division A",
      country: "Egypt",
      foundedYear: 1977,
      teamCount: 20,
      matchesPerSeason: 38,
      pointsPerWin: 3,
      uclSpots: 0,
      relegationSpots: 4,
      tier: 2,
      formatSummary: "20 clubs · 38 matches · Top 3 promote to Egyptian Premier League",
    };
  }

  if (l.includes("egyptian") || l.includes("egypt")) {
    return {
      canonicalName: "Egyptian Premier League",
      eraDisplayName: "Egyptian Premier League",
      country: "Egypt",
      foundedYear: 1948,
      teamCount: 18,
      matchesPerSeason: 34,
      pointsPerWin: year >= 1994 ? 3 : 2,
      uclSpots: 2,
      relegationSpots: 3,
      tier: 1,
      formatSummary: "18 clubs · 34 matches · CAF Champions League Qualification",
    };
  }

  if (l.includes("botola 2")) {
    return {
      canonicalName: "Botola 2",
      eraDisplayName: "Botola Pro 2",
      country: "Morocco",
      foundedYear: 1956,
      teamCount: 16,
      matchesPerSeason: 30,
      pointsPerWin: 3,
      uclSpots: 0,
      relegationSpots: 2,
      tier: 2,
      formatSummary: "16 clubs · 30 matches · Top 2 promote to Botola Pro",
    };
  }

  if (l.includes("moroccan") || l.includes("botola") || l.includes("morocco")) {
    return {
      canonicalName: "Moroccan Botola",
      eraDisplayName: "Botola Pro Inwi",
      country: "Morocco",
      foundedYear: 1956,
      teamCount: 16,
      matchesPerSeason: 30,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: 2,
      relegationSpots: 2,
      tier: 1,
      formatSummary: "16 clubs · 30 matches · CAF Champions League Qualification",
    };
  }

  if (l.includes("south african") || l.includes("psl")) {
    return {
      canonicalName: "South African PSL",
      eraDisplayName: year < 1996 ? "National Soccer League (NSL)" : "South African Premier Division (PSL)",
      country: "South Africa",
      foundedYear: 1971,
      teamCount: 16,
      matchesPerSeason: 30,
      pointsPerWin: year >= 1995 ? 3 : 2,
      uclSpots: 2,
      relegationSpots: 2,
      tier: 1,
      formatSummary: "16 clubs · 30 matches · CAF Champions League Qualification",
    };
  }

  return {
    canonicalName: leagueName || "Premier League",
    eraDisplayName: leagueName || "Premier League",
    country: "England",
    foundedYear: 1900,
    teamCount: 18,
    matchesPerSeason: 34,
    pointsPerWin: year >= 1995 ? 3 : 2,
    uclSpots: 2,
    relegationSpots: 3,
    tier: 1,
    formatSummary: "18 clubs · 34 matches",
  };
}

/**
 * Decade & Era Authentic Club Rosters (1950–2026+) for every major league.
 * Ensures that 1950s–1990s tables feature authentic era clubs and 2024–2026 tables reflect real-world divisions.
 */
const HISTORICAL_ERA_LEAGUE_POOLS: Record<string, {
  era1950s: string[];
  era1960s: string[];
  era1970s: string[];
  era1980s: string[];
  era1990s: string[];
  era2000s: string[];
  era2010s: string[];
  season2024: string[];
  season2025: string[];
  season2026: string[];
}> = {
  "Premier League": {
    era1950s: [
      "Wolverhampton Wanderers", "Manchester United", "Arsenal", "Tottenham", "Preston North End",
      "Burnley", "Blackpool", "West Bromwich Albion", "Charlton Athletic", "Bolton Wanderers",
      "Portsmouth", "Sunderland", "Newcastle", "Aston Villa", "Everton",
      "Chelsea", "Manchester City", "Sheffield Wednesday", "Sheffield United", "Huddersfield Town",
      "Leeds United", "Luton Town",
    ],
    era1960s: [
      "Manchester United", "Liverpool", "Tottenham", "Leeds United", "Everton",
      "Burnley", "Ipswich Town", "Wolverhampton Wanderers", "West Ham", "Chelsea",
      "Arsenal", "Manchester City", "Sheffield Wednesday", "Nottingham Forest", "Aston Villa",
      "Blackburn Rovers", "West Bromwich Albion", "Sheffield United", "Sunderland", "Stoke City",
      "Fulham", "Leicester City",
    ],
    era1970s: [
      "Liverpool", "Leeds United", "Derby County", "Nottingham Forest", "Arsenal",
      "Everton", "Manchester City", "Manchester United", "Ipswich Town", "Aston Villa",
      "Queens Park Rangers", "Tottenham", "West Bromwich Albion", "Wolverhampton Wanderers", "Coventry City",
      "West Ham", "Stoke City", "Norwich City", "Middlesbrough", "Newcastle",
      "Southampton", "Leicester City",
    ],
    era1980s: [
      "Liverpool", "Everton", "Arsenal", "Aston Villa", "Manchester United",
      "Tottenham", "Nottingham Forest", "Ipswich Town", "Southampton", "Watford",
      "West Ham", "Sheffield Wednesday", "Luton Town", "Queens Park Rangers", "Norwich City",
      "Coventry City", "Wimbledon", "Newcastle", "Chelsea", "Manchester City",
      "West Bromwich Albion", "Oxford United",
    ],
    era1990s: [
      "Manchester United", "Arsenal", "Blackburn Rovers", "Liverpool", "Leeds United",
      "Chelsea", "Newcastle", "Aston Villa", "Tottenham", "Everton",
      "West Ham", "Sheffield Wednesday", "Wimbledon", "Coventry City", "Southampton",
      "Nottingham Forest", "Middlesbrough", "Leicester City", "Derby County", "Crystal Palace",
      "Norwich City", "Queens Park Rangers",
    ],
    era2000s: [
      "Manchester United", "Arsenal", "Chelsea", "Liverpool", "Newcastle",
      "Leeds United", "Tottenham", "Everton", "Aston Villa", "Blackburn Rovers",
      "Middlesbrough", "Bolton Wanderers", "Manchester City", "West Ham", "Fulham",
      "Portsmouth", "Charlton Athletic", "Southampton", "Sunderland", "Birmingham City",
    ],
    era2010s: [
      "Manchester City", "Manchester United", "Chelsea", "Liverpool", "Tottenham",
      "Arsenal", "Everton", "Leicester City", "West Ham", "Southampton",
      "Stoke City", "Newcastle", "Swansea City", "Crystal Palace", "West Bromwich Albion",
      "Sunderland", "Fulham", "Aston Villa", "Wolverhampton Wanderers", "Bournemouth",
    ],
    season2024: [
      "Manchester City", "Arsenal", "Liverpool", "Aston Villa", "Tottenham",
      "Chelsea", "Newcastle", "Manchester United", "West Ham", "Crystal Palace",
      "Brighton", "Bournemouth", "Fulham", "Wolverhampton Wanderers", "Everton",
      "Brentford", "Nottingham Forest", "Luton Town", "Burnley", "Sheffield United",
    ],
    season2025: [
      "Liverpool", "Arsenal", "Manchester City", "Chelsea", "Newcastle",
      "Aston Villa", "Nottingham Forest", "Brighton", "Bournemouth", "Brentford",
      "Fulham", "Crystal Palace", "Tottenham", "Manchester United", "Everton",
      "West Ham", "Wolverhampton Wanderers", "Leicester City", "Ipswich Town", "Southampton",
    ],
    season2026: [
      "Liverpool", "Arsenal", "Manchester City", "Chelsea", "Newcastle",
      "Aston Villa", "Nottingham Forest", "Brighton", "Bournemouth", "Brentford",
      "Fulham", "Crystal Palace", "Tottenham", "Manchester United", "Everton",
      "West Ham", "Wolverhampton Wanderers", "Leeds United", "Burnley", "Sunderland",
    ],
  },
  "La Liga": {
    era1950s: [
      "Real Madrid", "Barcelona", "Athletic Club", "Atlético Madrid", "Valencia",
      "Sevilla", "Espanyol", "Real Sociedad", "Real Valladolid", "Celta Vigo",
      "Deportivo La Coruña", "Real Zaragoza", "Osasuna", "Las Palmas", "Real Betis",
      "Sporting Gijón",
    ],
    era1960s: [
      "Real Madrid", "Barcelona", "Atlético Madrid", "Real Zaragoza", "Valencia",
      "Athletic Club", "Sevilla", "Real Betis", "Elche", "Espanyol",
      "Córdoba", "Las Palmas", "Real Sociedad", "Mallorca", "Pontevedra",
      "Deportivo La Coruña",
    ],
    era1970s: [
      "Real Madrid", "Barcelona", "Atlético Madrid", "Valencia", "Athletic Club",
      "Real Sociedad", "Sporting Gijón", "Real Betis", "Espanyol", "Las Palmas",
      "Sevilla", "Real Zaragoza", "UD Salamanca", "Hércules", "Celta Vigo",
      "Racing Santander", "Burgos", "Granada",
    ],
    era1980s: [
      "Real Madrid", "Barcelona", "Real Sociedad", "Athletic Club", "Atlético Madrid",
      "Real Zaragoza", "Real Betis", "Sporting Gijón", "Sevilla", "Valencia",
      "Espanyol", "Osasuna", "Real Valladolid", "Cádiz", "Racing Santander",
      "Las Palmas", "Mallorca", "Celta Vigo", "Real Oviedo", "Logroñés",
    ],
    era1990s: [
      "Barcelona", "Real Madrid", "Deportivo La Coruña", "Atlético Madrid", "Valencia",
      "Real Zaragoza", "Athletic Club", "Real Sociedad", "Real Betis", "Celta Vigo",
      "Sevilla", "Espanyol", "Tenerife", "Real Oviedo", "Racing Santander",
      "Real Valladolid", "Sporting Gijón", "Mallorca", "Compostela", "Albacete",
      "Logroñés", "Hércules",
    ],
    era2000s: [
      "Barcelona", "Real Madrid", "Valencia", "Deportivo La Coruña", "Sevilla",
      "Villarreal", "Atlético Madrid", "Athletic Club", "Mallorca", "Espanyol",
      "Celta Vigo", "Real Betis", "Real Sociedad", "Osasuna", "Getafe",
      "Real Zaragoza", "Málaga", "Racing Santander", "Real Valladolid", "Alavés",
    ],
    era2010s: [
      "Barcelona", "Real Madrid", "Atlético Madrid", "Sevilla", "Valencia",
      "Villarreal", "Athletic Club", "Real Sociedad", "Real Betis", "Espanyol",
      "Getafe", "Celta Vigo", "Málaga", "Levante", "Eibar",
      "Rayo Vallecano", "Granada", "Alavés", "Deportivo La Coruña", "Osasuna",
    ],
    season2024: [
      "Real Madrid", "Barcelona", "Girona", "Atlético Madrid", "Athletic Club",
      "Real Sociedad", "Real Betis", "Villarreal", "Valencia", "Alavés",
      "Osasuna", "Getafe", "Celta Vigo", "Sevilla", "Mallorca",
      "Las Palmas", "Rayo Vallecano", "Cádiz", "Almería", "Granada",
    ],
    season2025: [
      "Barcelona", "Real Madrid", "Atlético Madrid", "Athletic Club", "Villarreal",
      "Real Betis", "Real Sociedad", "Girona", "Mallorca", "Celta Vigo",
      "Rayo Vallecano", "Osasuna", "Sevilla", "Getafe", "Valencia",
      "Alavés", "Espanyol", "Leganés", "Las Palmas", "Real Valladolid",
    ],
    season2026: [
      "Barcelona", "Real Madrid", "Atlético Madrid", "Athletic Club", "Villarreal",
      "Real Betis", "Real Sociedad", "Girona", "Mallorca", "Celta Vigo",
      "Rayo Vallecano", "Osasuna", "Sevilla", "Getafe", "Valencia",
      "Alavés", "Espanyol", "Levante", "Elche", "Real Oviedo",
    ],
  },
  "Serie A": {
    era1950s: [
      "Juventus", "AC Milan", "Inter Milan", "Fiorentina", "Bologna",
      "AS Roma", "Lazio", "Napoli", "Torino", "Sampdoria",
      "Udinese", "Genoa", "Atalanta", "Padova", "Palermo",
      "SPAL", "Triestina", "Vicenza", "Novara", "Como 1907",
    ],
    era1960s: [
      "Inter Milan", "AC Milan", "Juventus", "Bologna", "Fiorentina",
      "Cagliari", "AS Roma", "Torino", "Napoli", "Atalanta",
      "Lazio", "Sampdoria", "Vicenza", "SPAL", "Genoa",
      "Mantova", "Catania", "Brescia",
    ],
    era1970s: [
      "Juventus", "Inter Milan", "AC Milan", "Torino", "Lazio",
      "Napoli", "Fiorentina", "AS Roma", "Bologna", "Cagliari",
      "Perugia", "Sampdoria", "Hellas Verona", "Cesena", "Atalanta",
      "Vicenza",
    ],
    era1980s: [
      "Juventus", "Napoli", "AS Roma", "Inter Milan", "AC Milan",
      "Hellas Verona", "Sampdoria", "Fiorentina", "Torino", "Udinese",
      "Avellino", "Ascoli", "Atalanta", "Como 1907", "Pisa",
      "Lecce", "Cremonese", "Empoli",
    ],
    era1990s: [
      "AC Milan", "Juventus", "Inter Milan", "Parma", "Sampdoria",
      "Lazio", "AS Roma", "Fiorentina", "Napoli", "Udinese",
      "Atalanta", "Torino", "Cagliari", "Bologna", "Genoa",
      "Bari", "Vicenza", "Foggia",
    ],
    era2000s: [
      "Inter Milan", "AC Milan", "Juventus", "AS Roma", "Lazio",
      "Fiorentina", "Udinese", "Parma", "Sampdoria", "Palermo",
      "Bologna", "Atalanta", "Chievo", "Cagliari", "Siena",
      "Lecce", "Brescia", "Reggina", "Torino", "Empoli",
    ],
    era2010s: [
      "Juventus", "Napoli", "AS Roma", "AC Milan", "Inter Milan",
      "Lazio", "Atalanta", "Fiorentina", "Torino", "Sampdoria",
      "Udinese", "Genoa", "Sassuolo", "Bologna", "Cagliari",
      "Chievo", "Parma", "Hellas Verona", "Palermo", "Empoli",
    ],
    season2024: [
      "Inter Milan", "AC Milan", "Juventus", "Atalanta", "Bologna",
      "AS Roma", "Lazio", "Fiorentina", "Torino", "Napoli",
      "Genoa", "Monza", "Hellas Verona", "Lecce", "Udinese",
      "Cagliari", "Empoli", "Frosinone", "Sassuolo", "Salernitana",
    ],
    season2025: [
      "Napoli", "Inter Milan", "Atalanta", "Juventus", "AC Milan",
      "Lazio", "Fiorentina", "Bologna", "AS Roma", "Torino",
      "Udinese", "Genoa", "Como 1907", "Hellas Verona", "Parma",
      "Cagliari", "Lecce", "Empoli", "Venezia", "Monza",
    ],
    season2026: [
      "Napoli", "Inter Milan", "Atalanta", "Juventus", "AC Milan",
      "Lazio", "Fiorentina", "Bologna", "AS Roma", "Torino",
      "Udinese", "Genoa", "Como 1907", "Hellas Verona", "Parma",
      "Cagliari", "Lecce", "Sassuolo", "Pisa", "Cremonese",
    ],
  },
  "Bundesliga": {
    era1950s: [
      "1. FC Kaiserslautern", "Schalke 04", "Borussia Dortmund", "1. FC Köln", "Hamburger SV",
      "Eintracht Frankfurt", "Werder Bremen", "VfB Stuttgart", "1. FC Nürnberg", "Hannover 96",
      "Karlsruher SC", "Kickers Offenbach", "Fortuna Düsseldorf", "Preußen Münster", "Eintracht Braunschweig",
      "FC St. Pauli",
    ],
    era1960s: [
      "1. FC Köln", "Werder Bremen", "TSV 1860 Munich", "Eintracht Braunschweig", "1. FC Nürnberg",
      "Bayern Munich", "Borussia Dortmund", "Borussia Mönchengladbach", "Hamburger SV", "Eintracht Frankfurt",
      "VfB Stuttgart", "Schalke 04", "1. FC Kaiserslautern", "MSV Duisburg", "Hannover 96",
      "Karlsruher SC", "Hertha BSC", "Alemannia Aachen",
    ],
    era1970s: [
      "Bayern Munich", "Borussia Mönchengladbach", "Hamburger SV", "1. FC Köln", "Eintracht Frankfurt",
      "Schalke 04", "Hertha BSC", "1. FC Kaiserslautern", "MSV Duisburg", "Fortuna Düsseldorf",
      "Werder Bremen", "VfB Stuttgart", "Eintracht Braunschweig", "VfL Bochum", "Borussia Dortmund",
      "Hannover 96", "Rot-Weiss Essen", "Kickers Offenbach",
    ],
    era1980s: [
      "Bayern Munich", "Hamburger SV", "Werder Bremen", "VfB Stuttgart", "1. FC Köln",
      "Borussia Mönchengladbach", "1. FC Kaiserslautern", "Bayer Leverkusen", "Borussia Dortmund", "Eintracht Frankfurt",
      "Schalke 04", "VfL Bochum", "Fortuna Düsseldorf", "1. FC Nürnberg", "Karlsruher SC",
      "Bayer Uerdingen", "Waldhof Mannheim", "Arminia Bielefeld",
    ],
    era1990s: [
      "Bayern Munich", "Borussia Dortmund", "Werder Bremen", "VfB Stuttgart", "1. FC Kaiserslautern",
      "Bayer Leverkusen", "Eintracht Frankfurt", "Schalke 04", "Karlsruher SC", "Borussia Mönchengladbach",
      "Hamburger SV", "1. FC Köln", "SC Freiburg", "Hansa Rostock", "MSV Duisburg",
      "TSV 1860 Munich", "VfL Bochum", "Dynamo Dresden", "Stuttgarter Kickers", "Wattenscheid 09",
    ],
    era2000s: [
      "Bayern Munich", "Werder Bremen", "Schalke 04", "VfB Stuttgart", "Bayer Leverkusen",
      "Borussia Dortmund", "Hamburger SV", "Hertha BSC", "Wolfsburg", "Hannover 96",
      "Borussia Mönchengladbach", "Eintracht Frankfurt", "VfL Bochum", "1. FC Köln", "1. FC Nürnberg",
      "1. FC Kaiserslautern", "Arminia Bielefeld", "Mainz 05",
    ],
    era2010s: [
      "Bayern Munich", "Borussia Dortmund", "Bayer Leverkusen", "Schalke 04", "Borussia Mönchengladbach",
      "RB Leipzig", "Wolfsburg", "Eintracht Frankfurt", "TSG Hoffenheim", "Mainz 05",
      "Werder Bremen", "FC Augsburg", "SC Freiburg", "Hertha BSC", "VfB Stuttgart",
      "Hamburger SV", "1. FC Köln", "Hannover 96",
    ],
    season2024: [
      "Bayer Leverkusen", "VfB Stuttgart", "Bayern Munich", "RB Leipzig", "Borussia Dortmund",
      "Eintracht Frankfurt", "TSG Hoffenheim", "1. FC Heidenheim", "Werder Bremen", "SC Freiburg",
      "FC Augsburg", "Wolfsburg", "Mainz 05", "Borussia Mönchengladbach", "Union Berlin",
      "VfL Bochum", "1. FC Köln", "Darmstadt 98",
    ],
    season2025: [
      "Bayern Munich", "Bayer Leverkusen", "Eintracht Frankfurt", "RB Leipzig", "Borussia Dortmund",
      "VfB Stuttgart", "SC Freiburg", "Mainz 05", "Werder Bremen", "Borussia Mönchengladbach",
      "Wolfsburg", "FC Augsburg", "Union Berlin", "FC St. Pauli", "TSG Hoffenheim",
      "1. FC Heidenheim", "Holstein Kiel", "VfL Bochum",
    ],
    season2026: [
      "Bayern Munich", "Bayer Leverkusen", "Eintracht Frankfurt", "RB Leipzig", "Borussia Dortmund",
      "VfB Stuttgart", "SC Freiburg", "Mainz 05", "Werder Bremen", "Borussia Mönchengladbach",
      "Wolfsburg", "FC Augsburg", "Union Berlin", "FC St. Pauli", "TSG Hoffenheim",
      "1. FC Heidenheim", "1. FC Köln", "Hamburger SV",
    ],
  },
  "Ligue 1": {
    era1950s: [
      "Reims", "Nice", "Lille", "Bordeaux", "Saint-Étienne",
      "Monaco", "Lens", "Lyon", "Marseille", "Strasbourg",
      "Toulouse", "Sochaux", "Nîmes", "Nancy", "Metz",
      "Rennes", "Le Havre", "Angers", "Valenciennes", "Sedan",
    ],
    era1960s: [
      "Saint-Étienne", "Monaco", "Nantes", "Reims", "Bordeaux",
      "Nice", "Lyon", "Lens", "Marseille", "Rennes",
      "Sochaux", "Sedan", "Strasbourg", "Valenciennes", "Angers",
      "Nîmes", "Metz", "Lille", "Bastia", "Toulouse",
    ],
    era1970s: [
      "Saint-Étienne", "Marseille", "Nantes", "Strasbourg", "Monaco",
      "Nice", "Lyon", "Bastia", "Sochaux", "Reims",
      "PSG", "Bordeaux", "Lens", "Metz", "Nancy",
      "Nîmes", "Lille", "Valenciennes", "Rennes", "Laval", "Angers",
    ],
    era1980s: [
      "Bordeaux", "Monaco", "Marseille", "Nantes", "PSG",
      "Saint-Étienne", "Auxerre", "Toulouse", "Sochaux", "Lens",
      "Lille", "Nice", "Metz", "Laval", "Strasbourg",
      "Nancy", "Brest", "Toulon", "Montpellier", "Caen",
    ],
    era1990s: [
      "Marseille", "Monaco", "PSG", "Nantes", "Auxerre",
      "Lens", "Bordeaux", "Lyon", "Metz", "Montpellier",
      "Strasbourg", "Rennes", "Bastia", "Lille", "Le Havre",
      "Guingamp", "Nice", "Cannes", "Caen", "Sochaux",
    ],
    era2000s: [
      "Lyon", "Monaco", "Marseille", "Bordeaux", "Lille",
      "PSG", "Auxerre", "Rennes", "Lens", "Nantes",
      "Sochaux", "Nice", "Toulouse", "Saint-Étienne", "Nancy",
      "Lorient", "Le Mans", "Strasbourg", "Montpellier", "Metz",
    ],
    era2010s: [
      "PSG", "Monaco", "Lyon", "Marseille", "Lille",
      "Saint-Étienne", "Nice", "Rennes", "Bordeaux", "Montpellier",
      "Nantes", "Toulouse", "Reims", "Guingamp", "Lorient",
      "Strasbourg", "Angers", "Caen", "Bastia", "Metz",
    ],
    season2024: [
      "PSG", "Monaco", "Brest", "Lille", "Nice",
      "Lyon", "Lens", "Marseille", "Reims", "Rennes",
      "Toulouse", "Montpellier", "Strasbourg", "Nantes", "Le Havre",
      "Metz", "Lorient", "Clermont Foot",
    ],
    season2025: [
      "PSG", "Marseille", "Monaco", "Lille", "Nice",
      "Lyon", "Lens", "Brest", "Rennes", "Toulouse",
      "Strasbourg", "Auxerre", "Nantes", "Angers", "Le Havre",
      "Reims", "Saint-Étienne", "Montpellier",
    ],
    season2026: [
      "PSG", "Marseille", "Monaco", "Lille", "Nice",
      "Lyon", "Lens", "Brest", "Rennes", "Toulouse",
      "Strasbourg", "Auxerre", "Nantes", "Angers", "Le Havre",
      "Lorient", "Paris FC", "Metz",
    ],
  },
  "Eredivisie": {
    era1950s: [
      "Ajax", "PSV", "Feyenoord", "Sparta Rotterdam", "Willem II",
      "NAC Breda", "ADO Den Haag", "VVV-Venlo", "MVV Maastricht", "FC Volendam",
      "Excelsior", "Telstar", "FC Eindhoven", "De Graafschap", "NEC Nijmegen",
      "Go Ahead Eagles", "Heracles Almelo", "FC Den Bosch",
    ],
    era1960s: [
      "Ajax", "Feyenoord", "PSV", "Sparta Rotterdam", "ADO Den Haag",
      "FC Twente", "Go Ahead Eagles", "NAC Breda", "MVV Maastricht", "NEC Nijmegen",
      "Telstar", "FC Volendam", "Willem II", "FC Groningen", "FC Utrecht",
      "Fortuna Sittard", "AZ Alkmaar", "Excelsior",
    ],
    era1970s: [
      "Ajax", "Feyenoord", "PSV", "FC Twente", "AZ Alkmaar",
      "Sparta Rotterdam", "Roda JC", "FC Utrecht", "ADO Den Haag", "NAC Breda",
      "NEC Nijmegen", "Go Ahead Eagles", "MVV Maastricht", "Telstar", "Haarlem",
      "VVV-Venlo", "FC Groningen", "Willem II",
    ],
    era1980s: [
      "PSV", "Ajax", "Feyenoord", "AZ Alkmaar", "FC Groningen",
      "FC Twente", "Roda JC", "FC Utrecht", "Sparta Rotterdam", "Haarlem",
      "Fortuna Sittard", "Willem II", "PEC Zwolle", "MVV Maastricht", "FC Den Bosch",
      "VVV-Venlo", "FC Volendam", "RKC Waalwijk",
    ],
    era1990s: [
      "Ajax", "PSV", "Feyenoord", "Vitesse", "Roda JC",
      "FC Twente", "Heerenveen", "Willem II", "FC Utrecht", "NAC Breda",
      "FC Groningen", "Sparta Rotterdam", "Fortuna Sittard", "RKC Waalwijk", "NEC Nijmegen",
      "De Graafschap", "MVV Maastricht", "FC Volendam",
    ],
    era2000s: [
      "PSV", "Ajax", "Feyenoord", "AZ Alkmaar", "FC Twente",
      "Heerenveen", "FC Groningen", "FC Utrecht", "Roda JC", "Vitesse",
      "NAC Breda", "NEC Nijmegen", "Willem II", "RKC Waalwijk", "Heracles Almelo",
      "Sparta Rotterdam", "ADO Den Haag", "De Graafschap",
    ],
    era2010s: [
      "Ajax", "PSV", "Feyenoord", "AZ Alkmaar", "FC Twente",
      "Vitesse", "FC Utrecht", "Heerenveen", "FC Groningen", "Heracles Almelo",
      "PEC Zwolle", "ADO Den Haag", "Willem II", "NEC Nijmegen", "Excelsior",
      "Go Ahead Eagles", "Roda JC", "NAC Breda",
    ],
    season2024: [
      "PSV", "Feyenoord", "FC Twente", "AZ Alkmaar", "Ajax",
      "NEC Nijmegen", "FC Utrecht", "Sparta Rotterdam", "Go Ahead Eagles", "Fortuna Sittard",
      "Heerenveen", "PEC Zwolle", "Almere City", "Heracles Almelo", "RKC Waalwijk",
      "Excelsior", "FC Volendam", "Vitesse",
    ],
    season2025: [
      "PSV", "Ajax", "Feyenoord", "FC Utrecht", "AZ Alkmaar",
      "FC Twente", "Go Ahead Eagles", "NEC Nijmegen", "Heerenveen", "PEC Zwolle",
      "Fortuna Sittard", "Sparta Rotterdam", "FC Groningen", "Heracles Almelo", "NAC Breda",
      "Willem II", "RKC Waalwijk", "Almere City",
    ],
    season2026: [
      "PSV", "Ajax", "Feyenoord", "FC Utrecht", "AZ Alkmaar",
      "FC Twente", "Go Ahead Eagles", "NEC Nijmegen", "Heerenveen", "PEC Zwolle",
      "Fortuna Sittard", "Sparta Rotterdam", "FC Groningen", "Heracles Almelo", "NAC Breda",
      "FC Volendam", "Excelsior", "Telstar",
    ],
  },
  "Primeira Liga": {
    era1950s: [
      "Sporting CP", "Benfica", "Porto", "Belenenses", "Vitória de Guimarães",
      "Sporting de Braga", "Vitória de Setúbal", "Atlético CP", "Académica", "Barreirense",
      "Covilhã", "Boavista", "CUF Barreiro", "Olhanense", "Lusitano Évora", "Torreense",
    ],
    era1960s: [
      "Benfica", "Sporting CP", "Porto", "Vitória de Guimarães", "Vitória de Setúbal",
      "Belenenses", "Académica", "CUF Barreiro", "Leixões", "Sporting de Braga",
      "Varzim", "Lusitano Évora", "Beira-Mar", "Barreirense", "Sanjoanense", "União de Tomar",
    ],
    era1970s: [
      "Benfica", "Porto", "Sporting CP", "Boavista", "Vitória de Setúbal",
      "Vitória de Guimarães", "Belenenses", "Sporting de Braga", "Académica", "CUF Barreiro",
      "Farense", "Estoril Praia", "Beira-Mar", "Varzim", "Portimonense", "Marítimo",
    ],
    era1980s: [
      "Porto", "Benfica", "Sporting CP", "Boavista", "Vitória de Guimarães",
      "Sporting de Braga", "Portimonense", "Belenenses", "Rio Ave", "Salgueiros",
      "Chaves", "Marítimo", "Vitória de Setúbal", "Farense", "Varzim", "Espinho",
      "Académica", "Penafiel",
    ],
    era1990s: [
      "Porto", "Benfica", "Sporting CP", "Boavista", "Vitória de Guimarães",
      "Marítimo", "Sporting de Braga", "Salgueiros", "Belenenses", "Farense",
      "Gil Vicente", "Estrela da Amadora", "União de Leiria", "Chaves", "Vitória de Setúbal",
      "Campomaiorense", "Rio Ave", "Alverca",
    ],
    era2000s: [
      "Porto", "Sporting CP", "Benfica", "Boavista", "Sporting de Braga",
      "Vitória de Guimarães", "Marítimo", "Nacional da Madeira", "União de Leiria", "Belenenses",
      "Paços de Ferreira", "Rio Ave", "Académica", "Gil Vicente", "Vitória de Setúbal",
      "Estrela da Amadora", "Beira-Mar", "Naval",
    ],
    era2010s: [
      "Benfica", "Porto", "Sporting CP", "Sporting de Braga", "Vitória de Guimarães",
      "Rio Ave", "Marítimo", "Paços de Ferreira", "Estoril Praia", "Boavista",
      "Moreirense", "Belenenses", "Vitória de Setúbal", "Gil Vicente", "Tondela",
      "Arouca", "Portimonense", "Chaves",
    ],
    season2024: [
      "Sporting CP", "Benfica", "Porto", "Sporting de Braga", "Vitória de Guimarães",
      "Moreirense", "Arouca", "Famalicão", "Casa Pia", "Farense",
      "Rio Ave", "Gil Vicente", "Estoril Praia", "Estrela da Amadora", "Boavista",
      "Portimonense", "Vizela", "Chaves",
    ],
    season2025: [
      "Sporting CP", "Benfica", "Porto", "Sporting de Braga", "Santa Clara",
      "Vitória de Guimarães", "Famalicão", "Moreirense", "Casa Pia", "Estoril Praia",
      "Rio Ave", "Gil Vicente", "Nacional da Madeira", "Arouca", "Estrela da Amadora",
      "AVS", "Farense", "Boavista",
    ],
    season2026: [
      "Sporting CP", "Benfica", "Porto", "Sporting de Braga", "Santa Clara",
      "Vitória de Guimarães", "Famalicão", "Moreirense", "Casa Pia", "Estoril Praia",
      "Rio Ave", "Gil Vicente", "Nacional da Madeira", "Arouca", "Estrela da Amadora",
      "Tondela", "Alverca", "AVS",
    ],
  },
  "Brasileirão": {
    era1950s: [
      "Santos", "Botafogo", "Palmeiras", "Vasco da Gama", "Corinthians",
      "Fluminense", "Flamengo", "São Paulo", "Grêmio", "Bahia",
      "Cruzeiro", "Atlético Mineiro", "Internacional", "Sport Recife", "Portuguesa",
      "Bangu", "América-RJ", "Guarani", "Náutico", "Fortaleza",
    ],
    era1960s: [
      "Santos", "Palmeiras", "Botafogo", "Cruzeiro", "Corinthians",
      "Fluminense", "Grêmio", "Internacional", "Atlético Mineiro", "São Paulo",
      "Flamengo", "Vasco da Gama", "Bahia", "Náutico", "Fortaleza",
      "Bangu", "Portuguesa", "Coritiba", "Athletico Paranaense", "Vitória",
    ],
    era1970s: [
      "Internacional", "Palmeiras", "Cruzeiro", "São Paulo", "Corinthians",
      "Fluminense", "Vasco da Gama", "Atlético Mineiro", "Santos", "Flamengo",
      "Guarani", "Botafogo", "Grêmio", "Santa Cruz", "Coritiba",
      "Portuguesa", "Operário-MS", "Bahia", "Ponte Preta", "Sport Recife",
    ],
    era1980s: [
      "Flamengo", "Fluminense", "Grêmio", "São Paulo", "Vasco da Gama",
      "Corinthians", "Atlético Mineiro", "Internacional", "Santos", "Bahia",
      "Guarani", "Cruzeiro", "Botafogo", "Palmeiras", "Coritiba",
      "Sport Recife", "Bangu", "Portuguesa", "Ponte Preta", "Goiás",
    ],
    era1990s: [
      "Palmeiras", "Corinthians", "São Paulo", "Vasco da Gama", "Grêmio",
      "Santos", "Cruzeiro", "Botafogo", "Flamengo", "Atlético Mineiro",
      "Fluminense", "Internacional", "Portuguesa", "Vitória", "Red Bull Bragantino",
      "Athletico Paranaense", "Juventude", "Guarani", "Goiás", "Sport Recife",
    ],
    era2000s: [
      "São Paulo", "Santos", "Corinthians", "Cruzeiro", "Internacional",
      "Flamengo", "Grêmio", "Vasco da Gama", "Fluminense", "Palmeiras",
      "Athletico Paranaense", "São Caetano", "Goiás", "Botafogo", "Atlético Mineiro",
      "Coritiba", "Figueirense", "Paraná Clube", "Ponte Preta", "Vitória",
    ],
    era2010s: [
      "Corinthians", "Palmeiras", "Flamengo", "Cruzeiro", "Fluminense",
      "Atlético Mineiro", "Grêmio", "Santos", "São Paulo", "Internacional",
      "Botafogo", "Athletico Paranaense", "Vasco da Gama", "Bahia", "Sport Recife",
      "Chapecoense", "Coritiba", "Goiás", "Vitória", "Ponte Preta",
    ],
    season2024: [
      "Botafogo", "Palmeiras", "Flamengo", "Fortaleza", "Internacional",
      "São Paulo", "Corinthians", "Bahia", "Cruzeiro", "Vasco da Gama",
      "Vitória", "Atlético Mineiro", "Fluminense", "Grêmio", "Juventude",
      "Red Bull Bragantino", "Athletico Paranaense", "Criciúma", "Atlético Goianiense", "Cuiabá",
    ],
    season2025: [
      "Flamengo", "Palmeiras", "Botafogo", "Cruzeiro", "São Paulo",
      "Internacional", "Bahia", "Corinthians", "Fortaleza", "Atlético Mineiro",
      "Vasco da Gama", "Fluminense", "Grêmio", "Santos", "Red Bull Bragantino",
      "Vitória", "Juventude", "Ceará", "Sport Recife", "Mirassol",
    ],
    season2026: [
      "Flamengo", "Palmeiras", "Botafogo", "Cruzeiro", "São Paulo",
      "Internacional", "Bahia", "Corinthians", "Fortaleza", "Atlético Mineiro",
      "Vasco da Gama", "Fluminense", "Grêmio", "Santos", "Red Bull Bragantino",
      "Vitória", "Juventude", "Ceará", "Sport Recife", "Mirassol",
    ],
  },
  "Primera División": {
    era1950s: [
      "River Plate", "Racing Club", "Boca Juniors", "Independiente", "San Lorenzo",
      "Vélez Sarsfield", "Newell's Old Boys", "Estudiantes", "Huracán", "Rosario Central",
      "Lanús", "Ferro Carril Oeste", "Chacarita Juniors", "Banfield", "Gimnasia y Esgrima LP",
      "Platense", "Argentinos Juniors", "Tigre", "Atlanta", "Quilmes",
    ],
    era1960s: [
      "Boca Juniors", "Independiente", "River Plate", "Racing Club", "Estudiantes",
      "San Lorenzo", "Vélez Sarsfield", "Rosario Central", "Huracán", "Chacarita Juniors",
      "Atlanta", "Gimnasia y Esgrima LP", "Banfield", "Argentinos Juniors", "Newell's Old Boys",
      "Lanús", "Ferro Carril Oeste", "Platense", "Colón de Santa Fe", "Quilmes",
    ],
    era1970s: [
      "River Plate", "Independiente", "Boca Juniors", "San Lorenzo", "Rosario Central",
      "Newell's Old Boys", "Huracán", "Estudiantes", "Vélez Sarsfield", "Talleres",
      "Unión de Santa Fe", "Racing Club", "Argentinos Juniors", "Ferro Carril Oeste", "Colón de Santa Fe",
      "Chacarita Juniors", "All Boys", "Gimnasia y Esgrima LP",
    ],
    era1980s: [
      "River Plate", "Independiente", "Ferro Carril Oeste", "Estudiantes", "Newell's Old Boys",
      "Boca Juniors", "Argentinos Juniors", "Rosario Central", "San Lorenzo", "Vélez Sarsfield",
      "Racing Club", "Talleres", "Instituto", "Deportivo Español", "Platense",
      "Unión de Santa Fe", "Huracán", "Gimnasia y Esgrima LP", "Banfield", "Colón de Santa Fe",
    ],
    era1990s: [
      "River Plate", "Vélez Sarsfield", "Boca Juniors", "San Lorenzo", "Independiente",
      "Newell's Old Boys", "Lanús", "Gimnasia y Esgrima LP", "Racing Club", "Rosario Central",
      "Estudiantes", "Huracán", "Platense", "Argentinos Juniors", "Colón de Santa Fe",
      "Ferro Carril Oeste", "Banfield", "Belgrano", "Talleres", "Unión de Santa Fe",
    ],
    era2000s: [
      "Boca Juniors", "River Plate", "Vélez Sarsfield", "San Lorenzo", "Estudiantes",
      "Lanús", "Banfield", "Independiente", "Racing Club", "Newell's Old Boys",
      "Arsenal de Sarandí", "Colón de Santa Fe", "Rosario Central", "Gimnasia y Esgrima LP", "Argentinos Juniors",
      "Godoy Cruz", "Huracán", "Tigre", "Olimpo", "Quilmes",
    ],
    era2010s: [
      "River Plate", "Boca Juniors", "Racing Club", "San Lorenzo", "Vélez Sarsfield",
      "Lanús", "Independiente", "Estudiantes", "Newell's Old Boys", "Defensa y Justicia",
      "Talleres", "Godoy Cruz", "Rosario Central", "Argentinos Juniors", "Huracán",
      "Banfield", "Unión de Santa Fe", "Colón de Santa Fe", "Belgrano", "Gimnasia y Esgrima LP",
      "Atlético Tucumán", "Tigre", "Platense", "Instituto", "Central Córdoba",
      "Aldosivi", "San Martín de San Juan", "Sarmiento", "Arsenal de Sarandí", "Patronato",
    ],
    season2024: [
      "Vélez Sarsfield", "Talleres", "Racing Club", "Huracán", "River Plate",
      "Boca Juniors", "Estudiantes", "Independiente", "Unión de Santa Fe", "Godoy Cruz",
      "Lanús", "Defensa y Justicia", "Platense", "Instituto", "Argentinos Juniors",
      "San Lorenzo", "Rosario Central", "Newell's Old Boys", "Belgrano", "Gimnasia y Esgrima LP",
      "Banfield", "Atlético Tucumán", "Tigre", "Central Córdoba", "Independiente Rivadavia",
      "Aldosivi", "San Martín de San Juan", "Sarmiento", "Barracas Central", "Deportivo Riestra",
    ],
    season2025: [
      "River Plate", "Boca Juniors", "Racing Club", "Vélez Sarsfield", "Estudiantes",
      "Talleres", "Independiente", "Huracán", "San Lorenzo", "Rosario Central",
      "Lanús", "Argentinos Juniors", "Defensa y Justicia", "Godoy Cruz", "Platense",
      "Unión de Santa Fe", "Instituto", "Newell's Old Boys", "Belgrano", "Gimnasia y Esgrima LP",
      "Banfield", "Atlético Tucumán", "Tigre", "Central Córdoba", "Independiente Rivadavia",
      "Aldosivi", "San Martín de San Juan", "Sarmiento", "Barracas Central", "Deportivo Riestra",
    ],
    season2026: [
      "River Plate", "Boca Juniors", "Racing Club", "Vélez Sarsfield", "Estudiantes",
      "Talleres", "Independiente", "Huracán", "San Lorenzo", "Rosario Central",
      "Lanús", "Argentinos Juniors", "Defensa y Justicia", "Godoy Cruz", "Platense",
      "Unión de Santa Fe", "Instituto", "Newell's Old Boys", "Belgrano", "Gimnasia y Esgrima LP",
      "Banfield", "Atlético Tucumán", "Tigre", "Central Córdoba", "Independiente Rivadavia",
      "Aldosivi", "San Martín de San Juan", "Sarmiento", "Barracas Central", "Deportivo Riestra",
    ],
  },
  "Scottish Premiership": {
    era1950s: [
      "Rangers", "Hibernian", "Heart of Midlothian", "Celtic", "Aberdeen",
      "Dundee FC", "Clyde", "Motherwell", "Partick Thistle", "East Fife",
      "St. Mirren", "Kilmarnock", "Falkirk", "Raith Rovers", "Queen of the South",
      "Third Lanark", "Airdrieonians", "Dunfermline Athletic",
    ],
    era1960s: [
      "Celtic", "Rangers", "Kilmarnock", "Dunfermline Athletic", "Heart of Midlothian",
      "Dundee FC", "Dundee United", "Aberdeen", "Hibernian", "St. Johnstone",
      "Motherwell", "St. Mirren", "Partick Thistle", "Falkirk", "Clyde",
      "Greenock Morton", "Airdrieonians", "Raith Rovers",
    ],
    era1970s: [
      "Celtic", "Rangers", "Aberdeen", "Hibernian", "Dundee United",
      "Heart of Midlothian", "Dundee FC", "St. Johnstone", "Motherwell", "Partick Thistle",
      "Ayr United", "Kilmarnock", "St. Mirren", "Greenock Morton", "Dumbarton",
      "Clyde", "Falkirk", "Arbroath",
    ],
    era1980s: [
      "Aberdeen", "Celtic", "Rangers", "Dundee United", "Heart of Midlothian",
      "St. Mirren", "Hibernian", "Dundee FC", "Motherwell", "Kilmarnock",
      "Greenock Morton", "Partick Thistle",
    ],
    era1990s: [
      "Rangers", "Celtic", "Aberdeen", "Heart of Midlothian", "Motherwell",
      "Hibernian", "Dundee United", "St. Johnstone", "Kilmarnock", "Dunfermline Athletic",
      "Dundee FC", "Partick Thistle",
    ],
    era2000s: [
      "Celtic", "Rangers", "Heart of Midlothian", "Aberdeen", "Hibernian",
      "Kilmarnock", "Motherwell", "Dundee United", "Dunfermline Athletic", "Inverness CT",
      "St. Mirren", "Falkirk",
    ],
    era2010s: [
      "Celtic", "Rangers", "Aberdeen", "Motherwell", "Heart of Midlothian",
      "St. Johnstone", "Hibernian", "Kilmarnock", "Dundee United", "Inverness CT",
      "Ross County", "St. Mirren",
    ],
    season2024: [
      "Celtic", "Rangers", "Heart of Midlothian", "Kilmarnock", "St. Mirren",
      "Dundee FC", "Aberdeen", "Hibernian", "Motherwell", "St. Johnstone",
      "Ross County", "Livingston",
    ],
    season2025: [
      "Celtic", "Rangers", "Aberdeen", "Dundee United", "Motherwell",
      "St. Mirren", "Hibernian", "Heart of Midlothian", "Kilmarnock", "Dundee FC",
      "Ross County", "St. Johnstone",
    ],
    season2026: [
      "Celtic", "Rangers", "Aberdeen", "Hibernian", "Dundee United",
      "St. Mirren", "Heart of Midlothian", "Motherwell", "Kilmarnock", "Dundee FC",
      "Ross County", "Falkirk",
    ],
  },
  "Süper Lig": {
    era1950s: [
      "Fenerbahçe", "Galatasaray", "Beşiktaş", "Göztepe", "Altay",
      "Ankaragücü", "Gençlerbirliği", "Vefa", "İstanbulspor", "Kasımpaşa",
      "Karagümrük", "Adana Demirspor", "Beykoz 1908", "İzmirspor", "Feriköy", "Şekerhilal",
    ],
    era1960s: [
      "Fenerbahçe", "Galatasaray", "Beşiktaş", "Göztepe", "Altay",
      "Eskişehirspor", "Bursaspor", "Ankaragücü", "Gençlerbirliği", "İstanbulspor",
      "Mersin İY", "PTT", "Vefa", "İzmirspor", "Feriköy", "Altınordu", "Şekerhilal", "Beykoz 1908",
    ],
    era1970s: [
      "Trabzonspor", "Fenerbahçe", "Galatasaray", "Beşiktaş", "Eskişehirspor",
      "Altay", "Boluspor", "Adanaspor", "Bursaspor", "Göztepe",
      "Ankaragücü", "Orduspor", "Zonguldakspor", "Adana Demirspor", "Giresunspor", "Samsunspor",
    ],
    era1980s: [
      "Trabzonspor", "Galatasaray", "Beşiktaş", "Fenerbahçe", "Samsunspor",
      "Sarıyer", "Malatyaspor", "Ankaragücü", "Altay", "Bursaspor",
      "Kocaelispor", "Gençlerbirliği", "Eskişehirspor", "Boluspor", "Zonguldakspor",
      "Sakaryaspor", "Adana Demirspor", "Rizespor",
    ],
    era1990s: [
      "Galatasaray", "Beşiktaş", "Fenerbahçe", "Trabzonspor", "Bursaspor",
      "Kocaelispor", "Gaziantepspor", "İstanbulspor", "Samsunspor", "Gençlerbirliği",
      "Ankaragücü", "Antalyaspor", "Altay", "Kayserispor", "Vanspor",
      "Çanakkale Dardanelspor", "Adanaspor", "Erzurumspor",
    ],
    era2000s: [
      "Galatasaray", "Fenerbahçe", "Beşiktaş", "Trabzonspor", "Sivasspor",
      "Kayserispor", "Gençlerbirliği", "Gaziantepspor", "Bursaspor", "Ankaragücü",
      "Denizlispor", "Antalyaspor", "Konyaspor", "Rizespor", "Manisaspor",
      "İstanbulspor", "Malatyaspor", "Sakaryaspor",
    ],
    era2010s: [
      "Galatasaray", "Fenerbahçe", "Beşiktaş", "Istanbul Başakşehir", "Trabzonspor",
      "Bursaspor", "Sivasspor", "Konyaspor", "Alanyaspor", "Antalyaspor",
      "Kasımpaşa", "Kayserispor", "Gençlerbirliği", "Gaziantepspor", "Rizespor",
      "Akhisarspor", "Karabükspor", "Eskişehirspor",
    ],
    season2024: [
      "Galatasaray", "Fenerbahçe", "Trabzonspor", "Istanbul Başakşehir", "Kasımpaşa",
      "Beşiktaş", "Sivasspor", "Alanyaspor", "Rizespor", "Antalyaspor",
      "Gaziantep", "Adana Demirspor", "Samsunspor", "Kayserispor", "Hatayspor",
      "Konyaspor", "Ankaragücü", "Karagümrük",
    ],
    season2025: [
      "Galatasaray", "Fenerbahçe", "Samsunspor", "Beşiktaş", "Eyüpspor",
      "Göztepe", "Istanbul Başakşehir", "Trabzonspor", "Gaziantep", "Kasımpaşa",
      "Konyaspor", "Rizespor", "Alanyaspor", "Kayserispor", "Antalyaspor",
      "Sivasspor", "Bodrum FK", "Hatayspor",
    ],
    season2026: [
      "Galatasaray", "Fenerbahçe", "Samsunspor", "Beşiktaş", "Istanbul Başakşehir",
      "Trabzonspor", "Göztepe", "Eyüpspor", "Gaziantep", "Kasımpaşa",
      "Konyaspor", "Rizespor", "Alanyaspor", "Kayserispor", "Antalyaspor",
      "Kocaelispor", "Gençlerbirliği", "Karagümrük",
    ],
  },
  "Saudi Pro League": {
    era1950s: [
      "Al-Ittihad", "Al-Ahli", "Al-Shabab", "Al-Ettifaq", "Al-Wehda",
      "Al-Riyadh", "Al-Fayha", "Al-Raed", "Al-Nahda", "Ohod",
      "Al-Khaleej", "Al-Ansar", "Al-Rawdhah", "Al-Kawkab", "Al-Nassr", "Al-Hilal",
    ],
    era1960s: [
      "Al-Hilal", "Al-Ittihad", "Al-Ahli", "Al-Nassr", "Al-Shabab",
      "Al-Ettifaq", "Al-Wehda", "Al-Riyadh", "Al-Qadsiah", "Al-Nahda",
      "Al-Taawoun", "Al-Raed", "Ohod", "Al-Fayha",
    ],
    era1970s: [
      "Al-Hilal", "Al-Nassr", "Al-Ahli", "Al-Ittihad", "Al-Shabab",
      "Al-Qadsiah", "Al-Ettifaq", "Al-Riyadh", "Al-Wehda", "Ohod",
      "Al-Tai", "Al-Nahda",
    ],
    era1980s: [
      "Al-Hilal", "Al-Ettifaq", "Al-Nassr", "Al-Ahli", "Al-Shabab",
      "Al-Ittihad", "Al-Qadsiah", "Al-Tai", "Al-Wehda", "Al-Riyadh",
      "Al-Nahda", "Ohod",
    ],
    era1990s: [
      "Al-Hilal", "Al-Shabab", "Al-Nassr", "Al-Ittihad", "Al-Riyadh",
      "Al-Ahli", "Al-Ettifaq", "Al-Qadsiah", "Al-Najma", "Al-Tai",
      "Al-Wehda", "Al-Raed",
    ],
    era2000s: [
      "Al-Ittihad", "Al-Hilal", "Al-Shabab", "Al-Ahli", "Al-Nassr",
      "Al-Ettifaq", "Al-Wehda", "Al-Qadsiah", "Al-Hazem", "Al-Tai",
      "Al-Raed", "Najran", "Al-Faisaly", "Al-Fateh",
    ],
    era2010s: [
      "Al-Hilal", "Al-Nassr", "Al-Ahli", "Al-Shabab", "Al-Ittihad",
      "Al-Fateh", "Al-Taawoun", "Al-Faisaly", "Al-Raed", "Al-Ettifaq",
      "Al-Qadsiah", "Al-Wehda", "Al-Fayha", "Al-Batin", "Al-Hazem", "Abha",
    ],
    season2024: [
      "Al-Hilal", "Al-Nassr", "Al-Ahli", "Al-Taawoun", "Al-Ittihad",
      "Al-Ettifaq", "Al-Fateh", "Al-Shabab", "Damac", "Al-Fayha",
      "Al-Khaleej", "Al-Raed", "Al-Riyadh", "Al-Wehda", "Al-Okhdood",
      "Abha", "Al-Tai", "Al-Hazem",
    ],
    season2025: [
      "Al-Ittihad", "Al-Hilal", "Al-Nassr", "Al-Qadsiah", "Al-Ahli",
      "Al-Shabab", "Al-Ettifaq", "Al-Taawoun", "Damac", "Al-Khaleej",
      "Al-Riyadh", "Al-Fateh", "Al-Fayha", "Al-Kholood", "Al-Okhdood",
      "Al-Wehda", "Al-Orobah", "Al-Raed",
    ],
    season2026: [
      "Al-Ittihad", "Al-Hilal", "Al-Nassr", "Al-Qadsiah", "Al-Ahli",
      "Al-Shabab", "Al-Ettifaq", "Al-Taawoun", "Damac", "Al-Khaleej",
      "Al-Riyadh", "Al-Fateh", "Al-Fayha", "Al-Kholood", "Al-Okhdood",
      "NEOM SC", "Al-Najma", "Al-Hazem",
    ],
  },
  "MLS": {
    era1950s: [],
    era1960s: [],
    era1970s: [],
    era1980s: [],
    era1990s: [
      "D.C. United", "LA Galaxy", "Columbus Crew", "Colorado Rapids", "New York Red Bulls",
      "FC Dallas", "Sporting Kansas City", "San Jose Earthquakes", "New England Revolution", "Chicago Fire",
    ],
    era2000s: [
      "LA Galaxy", "Houston Dynamo", "D.C. United", "Columbus Crew", "Chicago Fire",
      "New England Revolution", "Real Salt Lake", "New York Red Bulls", "FC Dallas", "Colorado Rapids",
      "Sporting Kansas City", "San Jose Earthquakes", "Seattle Sounders", "Toronto FC", "CF Montréal", "Philadelphia Union",
    ],
    era2010s: [
      "LA Galaxy", "Seattle Sounders", "Toronto FC", "Atlanta United", "Portland Timbers",
      "Sporting Kansas City", "New York Red Bulls", "NYCFC", "LAFC", "Columbus Crew",
      "Real Salt Lake", "FC Dallas", "Philadelphia Union", "Orlando City", "CF Montréal",
      "Vancouver Whitecaps", "Houston Dynamo", "D.C. United", "Colorado Rapids", "Minnesota United",
      "New England Revolution", "Chicago Fire", "San Jose Earthquakes", "FC Cincinnati", "Nashville SC",
      "Inter Miami", "Austin FC", "Charlotte FC",
    ],
    season2024: [
      "Inter Miami", "Columbus Crew", "LAFC", "LA Galaxy", "FC Cincinnati",
      "Real Salt Lake", "Seattle Sounders", "Houston Dynamo", "Orlando City", "Minnesota United",
      "Charlotte FC", "New York Red Bulls", "NYCFC", "Vancouver Whitecaps", "Portland Timbers",
      "Colorado Rapids", "Austin FC", "FC Dallas", "Atlanta United", "CF Montréal",
      "Philadelphia Union", "St. Louis City SC", "Nashville SC", "New England Revolution", "Toronto FC",
      "Sporting Kansas City", "Chicago Fire", "San Jose Earthquakes", "D.C. United",
    ],
    season2025: [
      "Inter Miami", "LA Galaxy", "LAFC", "Columbus Crew", "FC Cincinnati",
      "Seattle Sounders", "New York Red Bulls", "NYCFC", "Orlando City", "Real Salt Lake",
      "Minnesota United", "Houston Dynamo", "Colorado Rapids", "Charlotte FC", "Vancouver Whitecaps",
      "Portland Timbers", "Atlanta United", "St. Louis City SC", "Austin FC", "San Diego FC",
      "Philadelphia Union", "CF Montréal", "FC Dallas", "Nashville SC", "New England Revolution",
      "Toronto FC", "Sporting Kansas City", "Chicago Fire", "San Jose Earthquakes", "D.C. United",
    ],
    season2026: [
      "Inter Miami", "LA Galaxy", "LAFC", "Columbus Crew", "FC Cincinnati",
      "Seattle Sounders", "New York Red Bulls", "NYCFC", "Orlando City", "Real Salt Lake",
      "Minnesota United", "Houston Dynamo", "Colorado Rapids", "Charlotte FC", "Vancouver Whitecaps",
      "Portland Timbers", "Atlanta United", "St. Louis City SC", "Austin FC", "San Diego FC",
      "Philadelphia Union", "CF Montréal", "FC Dallas", "Nashville SC", "New England Revolution",
      "Toronto FC", "Sporting Kansas City", "Chicago Fire", "San Jose Earthquakes", "D.C. United",
    ],
  },
  "NASL": {
    era1950s: [],
    era1960s: [
      "Atlanta Chiefs", "Dallas Tornado", "New York Cosmos", "Tampa Bay Rowdies",
      "Washington Diplomats", "Seattle Sounders NASL", "Chicago Sting", "Minnesota Kicks",
      "Vancouver Whitecaps NASL", "Tulsa Roughnecks", "San Jose Earthquakes NASL", "Toronto Blizzard",
      "San Diego Sockers", "Montreal Manic", "Fort Lauderdale Strikers", "Los Angeles Aztecs",
    ],
    era1970s: [
      "New York Cosmos", "Tampa Bay Rowdies", "Seattle Sounders NASL", "Los Angeles Aztecs",
      "Fort Lauderdale Strikers", "Vancouver Whitecaps NASL", "Minnesota Kicks", "Dallas Tornado",
      "San Jose Earthquakes NASL", "Chicago Sting", "Toronto Blizzard", "Tulsa Roughnecks",
      "Washington Diplomats", "San Diego Sockers", "Montreal Manic", "Atlanta Chiefs",
    ],
    era1980s: [
      "New York Cosmos", "Chicago Sting", "Vancouver Whitecaps NASL", "San Diego Sockers",
      "Tampa Bay Rowdies", "Fort Lauderdale Strikers", "Seattle Sounders NASL", "Tulsa Roughnecks",
      "Toronto Blizzard", "Minnesota Kicks", "San Jose Earthquakes NASL", "Montreal Manic",
      "Los Angeles Aztecs", "Washington Diplomats", "Dallas Tornado", "Atlanta Chiefs",
    ],
    era1990s: [],
    era2000s: [],
    era2010s: [],
    season2024: [],
    season2025: [],
    season2026: [],
  },
  "Championship": {
    era1950s: [
      "Leicester City", "Nottingham Forest", "Birmingham City", "Blackburn Rovers", "West Ham",
      "Fulham", "Bristol City", "Cardiff City", "Swansea City", "Middlesbrough",
      "Derby County", "Stoke City", "Plymouth Argyle", "Rotherham United", "Barnsley",
      "Lincoln City", "Doncaster Rovers", "Notts County", "Bury", "Hull City", "Leyton Orient", "Grimsby Town",
      "Southampton", "Coventry City",
    ],
    era1960s: [
      "Coventry City", "Crystal Palace", "Middlesbrough", "Derby County", "Southampton",
      "Norwich City", "Huddersfield Town", "Charlton Athletic", "Cardiff City", "Birmingham City",
      "Portsmouth", "Plymouth Argyle", "Preston North End", "Bolton Wanderers", "Millwall",
      "Hull City", "Bristol City", "Carlisle United", "Oxford United", "Rotherham United", "Luton Town", "Bury",
      "Queens Park Rangers", "Blackpool",
    ],
    era1970s: [
      "Sunderland", "Bolton Wanderers", "Brighton", "Crystal Palace", "Fulham",
      "Blackburn Rovers", "Charlton Athletic", "Luton Town", "Bristol City", "Oldham Athletic",
      "Notts County", "Leyton Orient", "Hull City", "Cardiff City", "Sheffield Wednesday",
      "Sheffield United", "Millwall", "Burnley", "Blackpool", "Oxford United", "Portsmouth", "Preston North End",
      "Birmingham City", "Huddersfield Town",
    ],
    era1980s: [
      "Manchester City", "Chelsea", "Leeds United", "Newcastle", "Middlesbrough",
      "Crystal Palace", "Blackburn Rovers", "Derby County", "Portsmouth", "Charlton Athletic",
      "Oldham Athletic", "Millwall", "Hull City", "Stoke City", "Barnsley",
      "Bradford City", "Birmingham City", "Plymouth Argyle", "Bournemouth", "Swindon Town",
      "Ipswich Town", "Sunderland", "Leicester City", "Fulham",
    ],
    era1990s: [
      "Sunderland", "Middlesbrough", "Bolton Wanderers", "Derby County", "Charlton Athletic",
      "Crystal Palace", "Ipswich Town", "Wolverhampton Wanderers", "Barnsley", "Birmingham City",
      "Watford", "Bradford City", "Portsmouth", "West Bromwich Albion", "Huddersfield Town",
      "Tranmere Rovers", "Stoke City", "Port Vale", "Grimsby Town", "Oxford United",
      "Swindon Town", "Reading", "Millwall", "Bristol City",
    ],
    era2000s: [
      "Sunderland", "West Bromwich Albion", "Wolverhampton Wanderers", "Norwich City", "Crystal Palace",
      "Watford", "Sheffield United", "Reading", "Leeds United", "Cardiff City",
      "Preston North End", "Burnley", "Stoke City", "Ipswich Town", "Derby County",
      "Queens Park Rangers", "Hull City", "Coventry City", "Leicester City", "Southampton",
      "Plymouth Argyle", "Bristol City", "Sheffield Wednesday", "Nottingham Forest",
    ],
    era2010s: [
      "Norwich City", "Watford", "Bournemouth", "Burnley", "Middlesbrough",
      "Brighton", "Fulham", "Cardiff City", "Aston Villa", "Leeds United",
      "Derby County", "Sheffield Wednesday", "Nottingham Forest", "Brentford", "Reading",
      "Preston North End", "Bristol City", "Queens Park Rangers", "Birmingham City", "Millwall",
      "Hull City", "Blackburn Rovers", "Wigan Athletic", "Huddersfield Town",
    ],
    season2024: [
      "Leicester City", "Ipswich Town", "Leeds United", "Southampton", "West Bromwich Albion",
      "Norwich City", "Hull City", "Middlesbrough", "Coventry City", "Preston North End",
      "Bristol City", "Cardiff City", "Millwall", "Swansea City", "Watford",
      "Sunderland", "Stoke City", "Queens Park Rangers", "Blackburn Rovers", "Sheffield Wednesday",
      "Plymouth Argyle", "Birmingham City", "Huddersfield Town", "Rotherham United",
    ],
    season2025: [
      "Leeds United", "Burnley", "Sheffield United", "Sunderland", "Coventry City",
      "Bristol City", "Blackburn Rovers", "Millwall", "West Bromwich Albion", "Middlesbrough",
      "Swansea City", "Sheffield Wednesday", "Norwich City", "Watford", "Queens Park Rangers",
      "Portsmouth", "Oxford United", "Stoke City", "Derby County", "Preston North End",
      "Hull City", "Luton Town", "Plymouth Argyle", "Cardiff City",
    ],
    season2026: [
      "Leicester City", "Ipswich Town", "Southampton", "Sheffield United", "Coventry City",
      "Bristol City", "Blackburn Rovers", "Millwall", "West Bromwich Albion", "Middlesbrough",
      "Swansea City", "Sheffield Wednesday", "Norwich City", "Watford", "Queens Park Rangers",
      "Portsmouth", "Oxford United", "Stoke City", "Derby County", "Preston North End",
      "Hull City", "Birmingham City", "Wrexham AFC", "Charlton Athletic",
    ],
  },
};

/**
 * Resolves the authentic list of club names for a given league and year (1950–today).
 */
export function getHistoricalLeagueRosterNames(leagueName: string, year: number): string[] {
  const spec = getHistoricalLeagueSpec(leagueName, year);
  const poolGroup = HISTORICAL_ERA_LEAGUE_POOLS[spec.canonicalName];
  if (!poolGroup) return [];

  let rawList: string[];
  if (year < 1960) rawList = poolGroup.era1950s;
  else if (year < 1970) rawList = poolGroup.era1960s;
  else if (year < 1980) rawList = poolGroup.era1970s;
  else if (year < 1990) rawList = poolGroup.era1980s;
  else if (year < 2000) rawList = poolGroup.era1990s;
  else if (year < 2010) rawList = poolGroup.era2000s;
  else if (year <= 2023) rawList = poolGroup.era2010s;
  else if (year === 2024) rawList = poolGroup.season2024;
  else if (year === 2025) rawList = poolGroup.season2025;
  else rawList = poolGroup.season2026;

  return rawList.filter((name) => isClubActiveInYear(name, year, spec.canonicalName));
}

/**
 * Authentic historical reserve clubs per country so that in eras when a country's
 * pyramid had more total clubs than the modern 2026 structure (e.g. 22-club Premier League
 * in 1992–1995, 20-club Ligue 1 + Ligue 2 in 1950–2023, 20-club Bundesliga in 1992,
 * or 18-club Scottish Division One in 1950–1975), every tier is populated with 100% real clubs.
 */
export const HISTORICAL_RESERVE_CLUBS: Record<string, { name: string; reputation: number; tier: number }[]> = {
  England: [
    { name: "Wimbledon", reputation: 76, tier: 2 },
    { name: "Bury", reputation: 66, tier: 3 },
    { name: "Yeovil Town", reputation: 60, tier: 4 },
    { name: "Scunthorpe United", reputation: 62, tier: 4 },
    { name: "Macclesfield Town", reputation: 59, tier: 5 },
    { name: "Chester City", reputation: 59, tier: 5 },
    { name: "Torquay United", reputation: 60, tier: 5 },
    { name: "Hereford United", reputation: 60, tier: 5 },
    { name: "Kidderminster Harriers", reputation: 58, tier: 5 },
    { name: "Rushden & Diamonds", reputation: 60, tier: 4 },
  ],
  Spain: [
    { name: "CF Extremadura", reputation: 71, tier: 3 },
    { name: "CP Mérida", reputation: 71, tier: 3 },
    { name: "UE Lleida", reputation: 70, tier: 3 },
    { name: "Xerez CD", reputation: 72, tier: 3 },
    { name: "Real Jaén", reputation: 69, tier: 3 },
    { name: "Poli Ejido", reputation: 68, tier: 3 },
    { name: "Sestao River", reputation: 67, tier: 3 },
    { name: "Barakaldo CF", reputation: 67, tier: 3 },
  ],
  Italy: [
    { name: "Messina", reputation: 71, tier: 3 },
    { name: "Livorno", reputation: 73, tier: 3 },
    { name: "Alessandria", reputation: 69, tier: 3 },
    { name: "Pro Vercelli", reputation: 70, tier: 3 },
    { name: "Lucchese", reputation: 68, tier: 3 },
    { name: "Pistoiese", reputation: 68, tier: 3 },
  ],
  Germany: [
    { name: "VfB Leipzig", reputation: 73, tier: 3 },
    { name: "Borussia Neunkirchen", reputation: 71, tier: 3 },
    { name: "Tasmania Berlin", reputation: 68, tier: 3 },
    { name: "Fortuna Köln", reputation: 71, tier: 3 },
    { name: "Rot-Weiß Oberhausen", reputation: 71, tier: 3 },
    { name: "FSV Frankfurt", reputation: 70, tier: 3 },
    { name: "FC Homburg", reputation: 71, tier: 3 },
    { name: "Blau-Weiß 90 Berlin", reputation: 70, tier: 3 },
  ],
  France: [
    { name: "RC Paris", reputation: 77, tier: 2 },
    { name: "Stade Français", reputation: 75, tier: 2 },
    { name: "FC Sète", reputation: 74, tier: 2 },
    { name: "FC Martigues", reputation: 72, tier: 3 },
    { name: "AS Béziers", reputation: 70, tier: 3 },
    { name: "FC Mulhouse", reputation: 71, tier: 3 },
    { name: "Olympique Alès", reputation: 70, tier: 3 },
    { name: "Chamois Niortais", reputation: 71, tier: 3 },
    { name: "LB Châteauroux", reputation: 71, tier: 3 },
    { name: "CS Louhans-Cuiseaux", reputation: 69, tier: 3 },
  ],
  Netherlands: [
    { name: "Haarlem", reputation: 73, tier: 2 },
    { name: "DWS Amsterdam", reputation: 76, tier: 2 },
    { name: "RBC Roosendaal", reputation: 70, tier: 2 },
    { name: "FC Wageningen", reputation: 70, tier: 2 },
    { name: "SVV Schiedam", reputation: 71, tier: 2 },
    { name: "BV Veendam", reputation: 68, tier: 2 },
  ],
  Portugal: [
    { name: "Belenenses", reputation: 78, tier: 2 },
    { name: "Vitória de Setúbal", reputation: 77, tier: 2 },
    { name: "Académica", reputation: 75, tier: 2 },
    { name: "Beira-Mar", reputation: 74, tier: 2 },
    { name: "Varzim", reputation: 73, tier: 2 },
    { name: "Salgueiros", reputation: 74, tier: 2 },
    { name: "União de Leiria", reputation: 74, tier: 2 },
    { name: "Atlético CP", reputation: 72, tier: 2 },
    { name: "CUF Barreiro", reputation: 74, tier: 2 },
    { name: "Barreirense", reputation: 72, tier: 2 },
    { name: "Olhanense", reputation: 72, tier: 2 },
    { name: "Covilhã", reputation: 71, tier: 2 },
    { name: "Espinho", reputation: 71, tier: 2 },
    { name: "Campomaiorense", reputation: 71, tier: 2 },
    { name: "Naval", reputation: 71, tier: 2 },
    { name: "Vizela", reputation: 72, tier: 2 },
    { name: "Lusitano Évora", reputation: 71, tier: 2 },
    { name: "Sanjoanense", reputation: 69, tier: 2 },
    { name: "União de Tomar", reputation: 69, tier: 2 },
  ],
  Turkey: [
    { name: "Altay", reputation: 74, tier: 2 },
    { name: "Eskişehirspor", reputation: 75, tier: 2 },
    { name: "Bursaspor", reputation: 77, tier: 2 },
    { name: "Gaziantepspor", reputation: 75, tier: 2 },
    { name: "Denizlispor", reputation: 73, tier: 2 },
    { name: "Mersin İY", reputation: 72, tier: 2 },
    { name: "Vefa", reputation: 72, tier: 2 },
    { name: "PTT", reputation: 71, tier: 2 },
    { name: "Orduspor", reputation: 72, tier: 2 },
    { name: "Sarıyer", reputation: 72, tier: 2 },
    { name: "Malatyaspor", reputation: 73, tier: 2 },
    { name: "Beykoz 1908", reputation: 71, tier: 2 },
    { name: "İzmirspor", reputation: 71, tier: 2 },
    { name: "Feriköy", reputation: 70, tier: 2 },
    { name: "Şekerhilal", reputation: 70, tier: 2 },
    { name: "Altınordu", reputation: 71, tier: 2 },
    { name: "Zonguldakspor", reputation: 72, tier: 2 },
    { name: "Giresunspor", reputation: 71, tier: 2 },
    { name: "Vanspor", reputation: 70, tier: 2 },
    { name: "Çanakkale Dardanelspor", reputation: 70, tier: 2 },
    { name: "Manisaspor", reputation: 71, tier: 2 },
    { name: "Akhisarspor", reputation: 72, tier: 2 },
    { name: "Karabükspor", reputation: 71, tier: 2 },
  ],
  Scotland: [
    { name: "Clyde", reputation: 71, tier: 2 },
    { name: "East Fife", reputation: 71, tier: 2 },
    { name: "Third Lanark", reputation: 72, tier: 2 },
    { name: "Dumbarton", reputation: 69, tier: 2 },
    { name: "Inverness CT", reputation: 71, tier: 2 },
    { name: "Queen of the South", reputation: 69, tier: 2 },
    { name: "Arbroath", reputation: 68, tier: 2 },
    { name: "Alloa Athletic", reputation: 67, tier: 2 },
    { name: "Cowdenbeath", reputation: 67, tier: 2 },
  ],
  Brazil: [
    { name: "Portuguesa", reputation: 76, tier: 2 },
    { name: "Bangu", reputation: 74, tier: 2 },
    { name: "América-RJ", reputation: 74, tier: 2 },
    { name: "Guarani", reputation: 76, tier: 2 },
    { name: "Santa Cruz", reputation: 74, tier: 2 },
    { name: "Náutico", reputation: 74, tier: 2 },
    { name: "Figueirense", reputation: 74, tier: 2 },
    { name: "Paraná Clube", reputation: 74, tier: 2 },
    { name: "São Caetano", reputation: 76, tier: 2 },
    { name: "Operário-MS", reputation: 71, tier: 2 },
    { name: "Brasiliense", reputation: 70, tier: 2 },
  ],
  Argentina: [
    { name: "Deportivo Español", reputation: 73, tier: 2 },
    { name: "Olimpo", reputation: 72, tier: 2 },
    { name: "Deportivo Mandiyú", reputation: 71, tier: 2 },
    { name: "Los Andes", reputation: 70, tier: 2 },
  ],
  "Saudi Arabia": [
    { name: "Al-Nahda", reputation: 71, tier: 2 },
    { name: "Ohod", reputation: 70, tier: 2 },
    { name: "Najran", reputation: 70, tier: 2 },
    { name: "Al-Ansar", reputation: 69, tier: 2 },
    { name: "Al-Rawdhah", reputation: 68, tier: 2 },
    { name: "Al-Kawkab", reputation: 69, tier: 2 },
    { name: "Al-Shoulla", reputation: 69, tier: 2 },
    { name: "Hajer FC", reputation: 69, tier: 2 },
  ],
  China: [
    { name: "Dalian Shide", reputation: 77, tier: 1 },
    { name: "Liaoning FC", reputation: 76, tier: 1 },
    { name: "Jiangsu Suning", reputation: 76, tier: 1 },
    { name: "Guangzhou City", reputation: 73, tier: 1 },
  ],
};

// Runtime Career Mode Promotion, Relegation & Club Evolution State
export interface CareerClubRecord {
  titles: number;
  promotions: number;
  relegations: number;
  bestFinish: number;
  seasonsTracked: number;
  lastLeague: string;
}

let careerDivisionOverrides = new Map<string, { league: string; tier: number; reputation?: number }>();
let careerClubReputationMomentum = new Map<string, number>();
let careerClubRecords = new Map<string, CareerClubRecord>();
let careerSwappedKeys = new Set<string>();
let careerOverridesVersion = 0;
let lastEvolvedWorldYear = -1;

export function resetCareerDivisionOverrides(): void {
  careerDivisionOverrides.clear();
  careerClubReputationMomentum.clear();
  careerClubRecords.clear();
  careerSwappedKeys.clear();
  lastEvolvedWorldYear = -1;
  careerOverridesVersion++;
}

export function getCareerDivisionOverride(clubName: string): { league: string; tier: number; reputation?: number } | undefined {
  if (!clubName) return undefined;
  return careerDivisionOverrides.get(canonicalizeClubName(clubName).toLowerCase());
}

export function setCareerDivisionOverride(
  clubName: string,
  override: { league: string; tier: number; reputation?: number }
): void {
  if (!clubName || !override?.league) return;
  const key = canonicalizeClubName(clubName).toLowerCase();
  const prev = careerDivisionOverrides.get(key);
  if (
    prev &&
    prev.league === override.league &&
    prev.tier === override.tier &&
    prev.reputation === override.reputation
  ) {
    return;
  }
  careerDivisionOverrides.set(key, { ...override });
  careerOverridesVersion++;
}

export function exportCareerDivisionOverrides(): Record<string, { league: string; tier: number; reputation?: number }> {
  const out: Record<string, { league: string; tier: number; reputation?: number }> = {};
  for (const [k, v] of careerDivisionOverrides.entries()) {
    out[k] = { ...v };
  }
  return out;
}

export function importCareerDivisionOverrides(
  data?: Record<string, { league: string; tier: number; reputation?: number }> | null,
  evolvedYear?: number
): void {
  careerDivisionOverrides.clear();
  careerSwappedKeys.clear();
  if (data && typeof data === "object") {
    for (const [k, v] of Object.entries(data)) {
      if (k && v && typeof v.league === "string" && v.league.trim()) {
        const canonKey = canonicalizeClubName(k).toLowerCase();
        careerDivisionOverrides.set(canonKey, {
          league: v.league,
          tier: typeof v.tier === "number" ? v.tier : 3,
          ...(typeof v.reputation === "number" ? { reputation: v.reputation } : {}),
        });
      }
    }
  }
  lastEvolvedWorldYear = typeof evolvedYear === "number" ? evolvedYear : -1;
  careerOverridesVersion++;
}

export function getLastEvolvedWorldYear(): number {
  return lastEvolvedWorldYear;
}

export function getCareerClubMomentum(clubName: string): number {
  if (!clubName) return 0;
  return Math.round(careerClubReputationMomentum.get(canonicalizeClubName(clubName).toLowerCase()) || 0);
}

export function getCareerClubRecord(clubName: string): CareerClubRecord | undefined {
  if (!clubName) return undefined;
  return careerClubRecords.get(canonicalizeClubName(clubName).toLowerCase());
}

export function getCareerOverridesVersion(): number {
  return careerOverridesVersion;
}

function updateClubCareerRecord(
  clubName: string,
  leagueName: string,
  rank: number,
  isChampion: boolean,
  isPromoted: boolean,
  isRelegated: boolean
): void {
  const key = canonicalizeClubName(clubName).toLowerCase();
  const prev = careerClubRecords.get(key) || {
    titles: 0,
    promotions: 0,
    relegations: 0,
    bestFinish: 99,
    seasonsTracked: 0,
    lastLeague: leagueName,
  };
  careerClubRecords.set(key, {
    titles: prev.titles + (isChampion ? 1 : 0),
    promotions: prev.promotions + (isPromoted ? 1 : 0),
    relegations: prev.relegations + (isRelegated ? 1 : 0),
    bestFinish: Math.min(prev.bestFinish, rank),
    seasonsTracked: prev.seasonsTracked + 1,
    lastLeague: leagueName,
  });
}

const COUNTRY_DEFAULT_TIER_LEAGUES: Record<string, string[]> = {
  England: ["Premier League", "Championship", "League One", "League Two", "National League", "National League North/South"],
  Spain: ["La Liga", "Segunda División", "Primera Federación", "Segunda Federación", "Tercera Federación"],
  Italy: ["Serie A", "Serie B", "Serie C", "Serie D", "Eccellenza"],
  Germany: ["Bundesliga", "2. Bundesliga", "3. Liga", "Regionalliga", "Oberliga"],
  France: ["Ligue 1", "Ligue 2", "Championnat National", "National 2", "National 3"],
  Netherlands: ["Eredivisie", "Eerste Divisie", "Tweede Divisie"],
  Portugal: ["Primeira Liga", "Liga Portugal 2", "Liga 3 Portugal"],
  Scotland: ["Scottish Premiership", "Scottish Championship", "Scottish League One", "Scottish League Two"],
  Belgium: ["Belgian Pro League", "Challenger Pro League", "Belgian First National"],
  Turkey: ["Süper Lig", "TFF First League", "TFF 2. Lig"],
  Brazil: ["Brasileirão", "Série B", "Série C", "Série D"],
  Argentina: ["Primera División", "Primera Nacional", "Primera B Metropolitana"],
  "Saudi Arabia": ["Saudi Pro League", "Saudi First Division League"],
  USA: ["MLS", "USL Championship", "USL League One"],
  Mexico: ["Liga MX", "Liga de Expansión MX"],
  Japan: ["J-League", "J2 League", "J3 League"],
  "South Korea": ["K-League"],
  China: ["Chinese Super League"],
  Russia: ["Russian Premier League"],
  Ukraine: ["Ukrainian Premier League"],
  Greece: ["Greek Super League"],
  Austria: ["Austrian Bundesliga"],
  Switzerland: ["Swiss Super League"],
  Denmark: ["Danish Superliga", "Danish 1st Division"],
  Sweden: ["Swedish Allsvenskan"],
  Norway: ["Norwegian Eliteserien"],
  Poland: ["Ekstraklasa", "Polish I Liga"],
  Czechia: ["Czech First League"],
  "Czech Republic": ["Czech First League"],
  Croatia: ["Croatian HNL", "Croatian Prva NL"],
  Serbia: ["Serbian SuperLiga"],
  Romania: ["Romanian Liga I"],
  Egypt: ["Egyptian Premier League", "Egyptian Second Division A"],
  Morocco: ["Moroccan Botola", "Botola 2"],
  "South Africa": ["South African PSL"],
  Senegal: ["Senegal Ligue 1"],
  "Ivory Coast": ["Ivory Coast Ligue 1"],
  Algeria: ["Algerian Ligue 1"],
  Tunisia: ["Tunisian Ligue 1"],
  "DR Congo": ["DR Congo Ligue 1"],
  Australia: ["A-League"],
  Iran: ["Persian Gulf Pro League"],
  Qatar: ["Qatar Stars League"],
  UAE: ["UAE Pro League"],
  Uruguay: ["Uruguayan Primera"],
  Chile: ["Chilean Primera"],
  Colombia: ["Categoría Primera A"],
  Ecuador: ["Ecuadorian Serie A"],
  Bolivia: ["Bolivian Primera"],
  Peru: ["Peruvian Primera"],
  Paraguay: ["Paraguayan Primera"],
};

let historicalClubOriginCache: Map<
  string,
  { name: string; country: string; league: string; tier: number; reputation: number }
> | null = null;

function ensureHistoricalClubOriginCache() {
  if (historicalClubOriginCache) return historicalClubOriginCache;
  historicalClubOriginCache = new Map();

  // 1. Seed from HISTORICAL_RESERVE_CLUBS (covers East Fife, Clyde, RC Paris, Belenenses, etc.)
  for (const [country, clubs] of Object.entries(HISTORICAL_RESERVE_CLUBS)) {
    const tierLeagues = COUNTRY_DEFAULT_TIER_LEAGUES[country] || [];
    for (const c of clubs) {
      const canon = canonicalizeClubName(c.name);
      const rawKey = c.name.trim().toLowerCase();
      const canonKey = canon.toLowerCase();
      const tierIdx = Math.max(0, Math.min(tierLeagues.length - 1, (c.tier || 1) - 1));
      const league = tierLeagues[tierIdx] || tierLeagues[0] || `${country} League`;
      const entry = {
        name: canon,
        country,
        league,
        tier: c.tier === 1 ? 3 : Math.min(4, (c.tier || 2) + 1),
        reputation: c.reputation || 68,
      };
      if (!historicalClubOriginCache.has(canonKey)) historicalClubOriginCache.set(canonKey, entry);
      if (!historicalClubOriginCache.has(rawKey)) historicalClubOriginCache.set(rawKey, entry);
    }
  }

  // 2. Seed from HISTORICAL_ERA_LEAGUE_POOLS (covers every era club across every country & tier)
  for (const [leagueKey, pools] of Object.entries(HISTORICAL_ERA_LEAGUE_POOLS)) {
    const spec = getHistoricalLeagueSpec(leagueKey, 2024);
    const allNames = new Set<string>(Object.values(pools).flat());
    for (const name of allNames) {
      const canon = canonicalizeClubName(name);
      const rawKey = name.trim().toLowerCase();
      const canonKey = canon.toLowerCase();
      const entry = {
        name: canon,
        country: spec.country,
        league: spec.canonicalName,
        tier: spec.tier === 1 ? 3 : Math.min(4, spec.tier + 1),
        reputation: spec.tier === 1 ? 74 : spec.tier === 2 ? 68 : 63,
      };
      if (!historicalClubOriginCache.has(canonKey)) historicalClubOriginCache.set(canonKey, entry);
      if (!historicalClubOriginCache.has(rawKey)) historicalClubOriginCache.set(rawKey, entry);
    }
  }

  return historicalClubOriginCache;
}

/**
 * Resolves the authentic country, canonical league, tier, and base reputation
 * for ANY historical, lower-league, or reserve-pool club (e.g. East Fife -> Scotland / Scottish Championship),
 * preventing unlisted clubs from ever defaulting to the English Premier League.
 */
export function findHistoricalClubOrigin(
  clubName: string
): { name: string; country: string; league: string; tier: number; reputation: number } | null {
  if (!clubName) return null;
  const cache = ensureHistoricalClubOriginCache();
  const rawKey = clubName.trim().toLowerCase();
  const canonKey = canonicalizeClubName(clubName).toLowerCase();
  return cache.get(canonKey) || cache.get(rawKey) || null;
}

/**
 * Records promotions and relegations at the end of a season so clubs move dynamically
 * between divisions in subsequent career seasons while preserving exact division sizes
 * and updating organic club reputation momentum & multi-season records.
 */
export function recordCareerPromotionsAndRelegations(
  leagueName: string,
  promotedToLeague: { league: string; tier: number } | null,
  relegatedToLeague: { league: string; tier: number } | null,
  standings: { name: string; rank: number; status?: string }[],
  currentWorldClubs: Club[],
  year: number = 2026
): void {
  if (!standings || standings.length === 0) return;
  const spec = getHistoricalLeagueSpec(leagueName, year);
  const canonicalCurrentLeague = spec.canonicalName;

  const adjustMomentum = (name: string, delta: number) => {
    const key = canonicalizeClubName(name).toLowerCase();
    const current = careerClubReputationMomentum.get(key) || 0;
    // Gentle mean reversion so dynasties & slumps evolve organically rather than staying frozen
    const decayed = current * 0.85;
    const next = Math.max(-8, Math.min(8, decayed + delta));
    careerClubReputationMomentum.set(key, Number(next.toFixed(2)));
  };

  // Reward top finishers & penalize relegated sides in career momentum & records
  standings.forEach((s) => {
    const isChamp = s.status === "CHAMPIONS" || (s.rank === 1 && spec.tier === 1);
    const isProm = s.status === "PROMOTED" || (s.rank === 1 && spec.tier > 1);
    const isRel = s.status === "RELEGATED";
    updateClubCareerRecord(s.name, canonicalCurrentLeague, s.rank, isChamp, isProm, isRel);

    if (isChamp) {
      adjustMomentum(s.name, 2.0);
    } else if (isProm) {
      adjustMomentum(s.name, 2.2);
    } else if (s.status === "UCL") {
      adjustMomentum(s.name, 0.9);
    } else if (s.status === "UEL") {
      adjustMomentum(s.name, 0.35);
    } else if (isRel) {
      adjustMomentum(s.name, -2.2);
    } else if (s.rank > Math.ceil(standings.length * 0.72)) {
      adjustMomentum(s.name, -0.5);
    } else {
      adjustMomentum(s.name, 0);
    }
  });

  const promotedClubs = standings.filter(
    (s) =>
      (s.status === "PROMOTED" || (s.status === "CHAMPIONS" && spec.tier > 1)) &&
      (!promotedToLeague || canClubPromote(s.name, promotedToLeague.tier, promotedToLeague.league))
  );
  const relegatedClubs = standings.filter((s) => s.status === "RELEGATED");

  const alreadyMoved = new Set<string>([
    ...promotedClubs.map((p) => canonicalizeClubName(p.name).toLowerCase()),
    ...relegatedClubs.map((r) => canonicalizeClubName(r.name).toLowerCase()),
  ]);

  if (promotedToLeague && promotedClubs.length > 0) {
    const targetLeague = getHistoricalLeagueSpec(promotedToLeague.league, year).canonicalName;
    const upperClubs = currentWorldClubs
      .filter(
        (c) =>
          getHistoricalLeagueSpec(c.league, year).canonicalName === targetLeague &&
          !alreadyMoved.has(canonicalizeClubName(c.name).toLowerCase())
      )
      .sort((a, b) => (a.reputation || 75) - (b.reputation || 75));

    promotedClubs.forEach((p, idx) => {
      if (!canClubPromote(p.name, promotedToLeague.tier, targetLeague)) return;
      const pKey = canonicalizeClubName(p.name).toLowerCase();
      const swapToken = `${year}|PROMO|${canonicalCurrentLeague}|${pKey}`;
      if (careerSwappedKeys.has(swapToken)) return;
      careerSwappedKeys.add(swapToken);

      const existingOverride = careerDivisionOverrides.get(pKey);
      careerDivisionOverrides.set(pKey, {
        league: targetLeague,
        tier: existingOverride?.tier ?? Math.min(3, promotedToLeague.tier + 1),
        ...(existingOverride?.reputation !== undefined ? { reputation: existingOverride.reputation } : {}),
      });
      const swapCandidate = upperClubs[idx];
      if (swapCandidate) {
        const swapKey = canonicalizeClubName(swapCandidate.name).toLowerCase();
        alreadyMoved.add(swapKey);
        careerDivisionOverrides.set(swapKey, {
          league: canonicalCurrentLeague,
          tier: Math.min(4, spec.tier + 1),
        });
        adjustMomentum(swapCandidate.name, -2.0);
        updateClubCareerRecord(swapCandidate.name, targetLeague, 18, false, false, true);
      }
    });
    careerOverridesVersion++;
  }

  if (relegatedToLeague && relegatedClubs.length > 0) {
    const targetLeague = getHistoricalLeagueSpec(relegatedToLeague.league, year).canonicalName;
    const lowerClubs = currentWorldClubs
      .filter(
        (c) =>
          getHistoricalLeagueSpec(c.league, year).canonicalName === targetLeague &&
          !alreadyMoved.has(canonicalizeClubName(c.name).toLowerCase()) &&
          canClubPromote(c.name, spec.tier, canonicalCurrentLeague)
      )
      .sort((a, b) => (b.reputation || 70) - (a.reputation || 70));

    relegatedClubs.forEach((r, idx) => {
      const rKey = canonicalizeClubName(r.name).toLowerCase();
      const swapToken = `${year}|RELEG|${canonicalCurrentLeague}|${rKey}`;
      if (careerSwappedKeys.has(swapToken)) return;
      careerSwappedKeys.add(swapToken);

      const existingOverride = careerDivisionOverrides.get(rKey);
      careerDivisionOverrides.set(rKey, {
        league: targetLeague,
        tier: existingOverride?.tier ?? Math.min(4, relegatedToLeague.tier + 1),
        ...(existingOverride?.reputation !== undefined ? { reputation: existingOverride.reputation } : {}),
      });
      const swapCandidate = lowerClubs[idx];
      if (swapCandidate) {
        const swapKey = canonicalizeClubName(swapCandidate.name).toLowerCase();
        alreadyMoved.add(swapKey);
        careerDivisionOverrides.set(swapKey, {
          league: canonicalCurrentLeague,
          tier: Math.min(4, spec.tier + 1),
        });
        adjustMomentum(swapCandidate.name, 2.0);
        updateClubCareerRecord(swapCandidate.name, targetLeague, 1, false, true, false);
      }
    });
    careerOverridesVersion++;
  }
}

/**
 * Evolves all major world leagues and lower-league pyramids once per completed season
 * so promotions, relegations, title winners, and club momentum evolve organically
 * across the entire global football pyramid (tiers 1 through 5).
 */
export function evolveWorldLeaguesForSeason(
  year: number,
  currentWorldClubs: Club[],
  excludeLeagueCanonical?: string
): void {
  if (year === lastEvolvedWorldYear || !currentWorldClubs || currentWorldClubs.length === 0) return;
  lastEvolvedWorldYear = year;

  // Group clubs by canonical league
  const clubsByLeague = new Map<string, Club[]>();
  for (const c of currentWorldClubs) {
    if (!c?.league || !c?.name) continue;
    const lg = getHistoricalLeagueSpec(c.league, year).canonicalName;
    const list = clubsByLeague.get(lg) || [];
    list.push(c);
    clubsByLeague.set(lg, list);
  }

  // Deterministic pseudo-random seeded by year + club name for reproducible world evolution
  const worldRoll = (seedStr: string) => {
    let h = 2166136261;
    for (let i = 0; i < seedStr.length; i++) {
      h ^= seedStr.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return ((h >>> 0) % 10000) / 10000;
  };

  // Full multi-tier global football pyramids across all countries & tiers (1–6)
  const pyramidPairs: Array<{ top: string; second: string; swaps: number }> = [
    // England Tiers 1–6
    { top: "Premier League", second: "Championship", swaps: 3 },
    { top: "Championship", second: "League One", swaps: 3 },
    { top: "League One", second: "League Two", swaps: 4 },
    { top: "League Two", second: "National League", swaps: 2 },
    { top: "National League", second: "National League North/South", swaps: 4 },
    // Spain Tiers 1–5
    { top: "La Liga", second: "Segunda División", swaps: 3 },
    { top: "Segunda División", second: "Primera Federación", swaps: 4 },
    { top: "Primera Federación", second: "Segunda Federación", swaps: 4 },
    { top: "Segunda Federación", second: "Tercera Federación", swaps: 4 },
    // Italy Tiers 1–5
    { top: "Serie A", second: "Serie B", swaps: 3 },
    { top: "Serie B", second: "Serie C", swaps: 4 },
    { top: "Serie C", second: "Serie D", swaps: 3 },
    { top: "Serie D", second: "Eccellenza", swaps: 3 },
    // Germany Tiers 1–5
    { top: "Bundesliga", second: "2. Bundesliga", swaps: 2 },
    { top: "2. Bundesliga", second: "3. Liga", swaps: 3 },
    { top: "3. Liga", second: "Regionalliga", swaps: 4 },
    { top: "Regionalliga", second: "Oberliga", swaps: 3 },
    // France Tiers 1–5
    { top: "Ligue 1", second: "Ligue 2", swaps: 2 },
    { top: "Ligue 2", second: "Championnat National", swaps: 3 },
    { top: "Championnat National", second: "National 2", swaps: 3 },
    { top: "National 2", second: "National 3", swaps: 3 },
    // Other European Pyramids
    { top: "Eredivisie", second: "Eerste Divisie", swaps: 2 },
    { top: "Eerste Divisie", second: "Tweede Divisie", swaps: 1 },
    { top: "Primeira Liga", second: "Liga Portugal 2", swaps: 2 },
    { top: "Liga Portugal 2", second: "Liga 3 Portugal", swaps: 2 },
    { top: "Süper Lig", second: "TFF First League", swaps: 3 },
    { top: "TFF First League", second: "TFF 2. Lig", swaps: 3 },
    { top: "Belgian Pro League", second: "Challenger Pro League", swaps: 2 },
    { top: "Challenger Pro League", second: "Belgian First National", swaps: 2 },
    { top: "Scottish Premiership", second: "Scottish Championship", swaps: 1 },
    { top: "Scottish Championship", second: "Scottish League One", swaps: 2 },
    { top: "Scottish League One", second: "Scottish League Two", swaps: 2 },
    { top: "Ekstraklasa", second: "Polish I Liga", swaps: 3 },
    { top: "Danish Superliga", second: "Danish 1st Division", swaps: 2 },
    { top: "Croatian HNL", second: "Croatian Prva NL", swaps: 1 },
    // South America, Asia & Africa Pyramids
    { top: "Brasileirão", second: "Série B", swaps: 4 },
    { top: "Série B", second: "Série C", swaps: 4 },
    { top: "Série C", second: "Série D", swaps: 4 },
    { top: "Primera División", second: "Primera Nacional", swaps: 2 },
    { top: "Primera Nacional", second: "Primera B Metropolitana", swaps: 2 },
    { top: "Saudi Pro League", second: "Saudi First Division League", swaps: 3 },
    { top: "J-League", second: "J2 League", swaps: 3 },
    { top: "J2 League", second: "J3 League", swaps: 3 },
    { top: "Moroccan Botola", second: "Botola 2", swaps: 2 },
    { top: "Egyptian Premier League", second: "Egyptian Second Division A", swaps: 3 },
  ];

  let anyChange = false;
  const movedThisSeason = new Set<string>();

  for (const pair of pyramidPairs) {
    const topSpec = getHistoricalLeagueSpec(pair.top, year);
    const secondSpec = getHistoricalLeagueSpec(pair.second, year);
    if (
      excludeLeagueCanonical &&
      (topSpec.canonicalName === excludeLeagueCanonical || secondSpec.canonicalName === excludeLeagueCanonical)
    ) {
      continue;
    }

    const topClubs = (clubsByLeague.get(topSpec.canonicalName) || []).filter(
      (c) => !movedThisSeason.has(canonicalizeClubName(c.name).toLowerCase())
    );
    const secondClubs = (clubsByLeague.get(secondSpec.canonicalName) || []).filter(
      (c) =>
        !movedThisSeason.has(canonicalizeClubName(c.name).toLowerCase()) &&
        canClubPromote(c.name, topSpec.tier, topSpec.canonicalName)
    );
    if (topClubs.length < 8) continue;

    // Simulate organic season finish order for this upper league
    const rankedTop = [...topClubs]
      .map((c) => {
        const r1 = worldRoll(`${year}_${pair.top}_${c.name}_a`) - 0.5;
        const r2 = worldRoll(`${year}_${pair.top}_${c.name}_b`) - 0.5;
        const score = (c.reputation || 75) + r1 * 10.5 + r2 * 6.5;
        return { club: c, score };
      })
      .sort((a, b) => b.score - a.score);

    // Also rank the lower division organically so promoted clubs reflect a simulated season
    const rankedSecond = [...secondClubs]
      .map((c) => {
        const r1 = worldRoll(`${year}_${pair.second}_${c.name}_a`) - 0.5;
        const r2 = worldRoll(`${year}_${pair.second}_${c.name}_b`) - 0.5;
        const score = (c.reputation || 68) + r1 * 10.5 + r2 * 6.5;
        return { club: c, score };
      })
      .sort((a, b) => b.score - a.score);

    const relCount = Math.min(pair.swaps, rankedSecond.length);
    const uclSpots = topSpec.tier === 1 ? topSpec.uclSpots ?? 4 : 0;

    const standings = rankedTop.map((entry, idx) => {
      const rank = idx + 1;
      let status: string | undefined;
      if (rank === 1) status = topSpec.tier === 1 ? "CHAMPIONS" : undefined;
      else if (uclSpots > 0 && rank <= uclSpots) status = "UCL";
      else if (uclSpots > 0 && rank <= uclSpots + 2) status = "UEL";
      if (relCount > 0 && rank > rankedTop.length - relCount) status = "RELEGATED";
      return { name: entry.club.name, rank, status };
    });

    // Build promotion list from the top finishers of rankedSecond so swaps promote deserving clubs
    const promotedFromSecond = rankedSecond.slice(0, relCount);
    const relegatedFromTop = standings.filter((s) => s.status === "RELEGATED");

    if (relCount > 0) {
      relegatedFromTop.forEach((s) => movedThisSeason.add(canonicalizeClubName(s.name).toLowerCase()));
      promotedFromSecond.forEach((p) => movedThisSeason.add(canonicalizeClubName(p.club.name).toLowerCase()));
    }

    // Apply upper league records & momentum
    recordCareerPromotionsAndRelegations(
      topSpec.canonicalName,
      null,
      null,
      standings.map((s) => ({ ...s, status: s.status === "RELEGATED" ? undefined : s.status })),
      currentWorldClubs,
      year
    );

    // Explicitly apply matching relegation + promotion swaps between rankedTop bottom & rankedSecond top
    if (relCount > 0) {
      relegatedFromTop.forEach((rel, idx) => {
        const prom = promotedFromSecond[idx];
        const relKey = canonicalizeClubName(rel.name).toLowerCase();
        careerDivisionOverrides.set(relKey, {
          league: secondSpec.canonicalName,
          tier: Math.min(5, secondSpec.tier + 1),
        });
        if (prom) {
          const promKey = canonicalizeClubName(prom.club.name).toLowerCase();
          careerDivisionOverrides.set(promKey, {
            league: topSpec.canonicalName,
            tier: Math.min(4, topSpec.tier + 1),
          });
        }
      });
      anyChange = true;
    }
  }

  if (anyChange) {
    careerOverridesVersion++;
  }
}

/**
 * Builds the complete, division-balanced world club database for a given year (1950–2035).
 * Every active league in every country receives its exact era `teamCount` clubs, with
 * promoted/relegated and historical era clubs cascaded cleanly down each country's pyramid.
 */
export function getBalancedWorldClubsForYear(
  year: number,
  baseClubs: Club[],
  adjustClubFn: (club: Club, year: number) => Club
): Club[] {
  // Discover all distinct canonical leagues from baseClubs
  const allLeaguesMap = new Map<string, HistoricalLeagueSpec>();
  for (const c of baseClubs) {
    if (!c?.league) continue;
    const spec = getHistoricalLeagueSpec(c.league, year);
    if (!allLeaguesMap.has(spec.canonicalName)) {
      allLeaguesMap.set(spec.canonicalName, spec);
    }
  }

  // Group leagues by country, sorted by pyramid tier ascending (Tier 1 -> Tier 5)
  const leaguesByCountry = new Map<string, HistoricalLeagueSpec[]>();
  for (const spec of allLeaguesMap.values()) {
    // Filter inactive era leagues (NASL active 1966-1989; MLS active 1990+)
    if (spec.canonicalName === "NASL" && (year < 1966 || year > 1989)) continue;
    if (spec.canonicalName === "MLS" && year < 1990) continue;

    const list = leaguesByCountry.get(spec.country) || [];
    list.push(spec);
    leaguesByCountry.set(spec.country, list);
  }

  for (const list of leaguesByCountry.values()) {
    list.sort((a, b) => a.tier - b.tier);
  }

  const balancedWorldClubs: Club[] = [];

  for (const [country, countryLeagues] of leaguesByCountry.entries()) {
    // Gather all base clubs belonging to this country
    const countryBaseClubs = baseClubs.filter((c) => {
      const cSpec = getHistoricalLeagueSpec(c.league, year);
      return cSpec.country === country;
    });

    // Map by canonical lowercase name for quick lookup
    const clubPoolMap = new Map<string, Club>();
    for (const c of countryBaseClubs) {
      const canon = canonicalizeClubName(c.name);
      if (!isClubActiveInYear(canon, year, c.league)) continue;
      clubPoolMap.set(canon.toLowerCase(), { ...c, name: canon, country });
    }

    // Add country historical reserve clubs if not already in pool
    const reserves = HISTORICAL_RESERVE_CLUBS[country] || [];
    for (const res of reserves) {
      const canon = canonicalizeClubName(res.name);
      const key = canon.toLowerCase();
      if (!clubPoolMap.has(key) && isClubActiveInYear(canon, year)) {
        clubPoolMap.set(key, {
          id: `hist_${country.toLowerCase()}_${key.replace(/[^a-z0-9]/g, "_")}`,
          name: canon,
          league: countryLeagues[Math.min(countryLeagues.length - 1, Math.max(0, res.tier - 1))]?.canonicalName || countryLeagues[0].canonicalName,
          country,
          tier: res.tier === 1 ? 3 : Math.min(4, res.tier + 1),
          reputation: res.reputation,
        });
      }
    }

    // Also ensure all clubs named in HISTORICAL_ERA_LEAGUE_POOLS for this country's leagues exist in clubPoolMap
    // NOTE: Use stature tier (3 for average top-flight clubs, 4 for lower tiers) so smaller clubs aren't inflated to Tier-1 superpower ratings.
    for (const lgSpec of countryLeagues) {
      const rosterNames = getHistoricalLeagueRosterNames(lgSpec.canonicalName, year);
      for (const rName of rosterNames) {
        const canon = canonicalizeClubName(rName);
        const key = canon.toLowerCase();
        if (!clubPoolMap.has(key) && isClubActiveInYear(canon, year, lgSpec.canonicalName)) {
          clubPoolMap.set(key, {
            id: `era_${country.toLowerCase()}_${key.replace(/[^a-z0-9]/g, "_")}`,
            name: canon,
            league: lgSpec.canonicalName,
            country,
            tier: lgSpec.tier === 1 ? 3 : Math.min(4, lgSpec.tier + 1),
            reputation: lgSpec.tier === 1 ? 75 : lgSpec.tier === 2 ? 68 : 63,
          });
        }
      }
    }

    const assignedKeys = new Set<string>();

    for (const lgSpec of countryLeagues) {
      const targetCount = lgSpec.teamCount;
      const leagueAssigned: Club[] = [];
      const isTargetYouth = isYouthLeagueName(lgSpec.canonicalName);

      const tryAssign = (club: Club | undefined) => {
        if (!club || leagueAssigned.length >= targetCount) return;
        const canon = canonicalizeClubName(club.name);
        const key = canon.toLowerCase();
        if (assignedKeys.has(key)) return;
        if (!isClubActiveInYear(canon, year, lgSpec.canonicalName)) return;
        // Never mix senior clubs and youth academy leagues
        if (isTargetYouth !== isYouthLeagueName(club.league)) return;
        // Reserve/B-teams can never be assigned to Tier 1 or restricted divisions
        if (isReserveOrBTeam(canon) && !canClubPromote(canon, lgSpec.tier, lgSpec.canonicalName)) return;
        // Never put NASL-only franchises into MLS/USL or vice versa
        const isNaslClub = NASL_CLUB_NAMES.has(key);
        if (lgSpec.canonicalName === "NASL" && !isNaslClub) return;
        if (lgSpec.canonicalName !== "NASL" && isNaslClub) return;

        assignedKeys.add(key);
        const adjusted = adjustClubFn({ ...club, name: canon, league: lgSpec.canonicalName, country }, year);
        leagueAssigned.push({
          ...adjusted,
          name: getHistoricalClubDisplayName(canon, year),
          league: lgSpec.canonicalName,
          country,
        });
      };

      // 1. Career Mode dynamic promotion/relegation overrides
      for (const [key, club] of clubPoolMap.entries()) {
        if (assignedKeys.has(key)) continue;
        const override = careerDivisionOverrides.get(key);
        if (override && override.league === lgSpec.canonicalName) {
          tryAssign(club);
        }
      }

      // 2. Era-authentic historical roster for this league & year
      const eraRosterNames = getHistoricalLeagueRosterNames(lgSpec.canonicalName, year);
      for (const rName of eraRosterNames) {
        if (leagueAssigned.length >= targetCount) break;
        const key = canonicalizeClubName(rName).toLowerCase();
        const override = careerDivisionOverrides.get(key);
        if (override && override.league !== lgSpec.canonicalName) continue;
        tryAssign(clubPoolMap.get(key));
      }

      // 3. Clubs whose base league in clubPoolMap matches this league (sorted by reputation desc)
      if (leagueAssigned.length < targetCount) {
        const sameLeagueCandidates = Array.from(clubPoolMap.values())
          .filter((c) => {
            const key = canonicalizeClubName(c.name).toLowerCase();
            if (assignedKeys.has(key)) return false;
            const override = careerDivisionOverrides.get(key);
            if (override && override.league !== lgSpec.canonicalName) return false;
            return getHistoricalLeagueSpec(c.league, year).canonicalName === lgSpec.canonicalName;
          })
          .sort((a, b) => (b.reputation || 70) - (a.reputation || 70));

        for (const cand of sameLeagueCandidates) {
          if (leagueAssigned.length >= targetCount) break;
          tryAssign(cand);
        }
      }

      // 4. Cascade unassigned clubs from higher/adjacent tiers in the same country
      if (leagueAssigned.length < targetCount) {
        const cascadeCandidates = Array.from(clubPoolMap.values())
          .filter((c) => !assignedKeys.has(canonicalizeClubName(c.name).toLowerCase()))
          .sort((a, b) => {
            const aSpec = getHistoricalLeagueSpec(a.league, year);
            const bSpec = getHistoricalLeagueSpec(b.league, year);
            const aDist = Math.abs(aSpec.tier - lgSpec.tier);
            const bDist = Math.abs(bSpec.tier - lgSpec.tier);
            if (aDist !== bDist) return aDist - bDist;
            return (b.reputation || 70) - (a.reputation || 70);
          });

        for (const cand of cascadeCandidates) {
          if (leagueAssigned.length >= targetCount) break;
          tryAssign(cand);
        }
      }

      balancedWorldClubs.push(...leagueAssigned);
    }
  }

  return balancedWorldClubs;
}

/**
 * Returns all active Continental & Global Club Competitions for a given year and region.
 */
export function getContinentalCompetitionsForYear(year: number, region: WorldRegion = "EUROPE"): ContinentalFormatSpec[] {
  const list: ContinentalFormatSpec[] = [];

  if (region === "EUROPE") {
    if (year < 1955) {
      list.push({
        id: "latin_mitropa",
        tier: "PRIMARY",
        name: "Latin Cup & Mitropa Cup",
        shortName: "Latin Cup",
        region: "EUROPE",
        foundedYear: 1949,
        abolishedYear: 1957,
        teamsCount: 8,
        formatCode: "TWO_LEG_KO",
        formatDescription: "Regional European Champions Invitational Knockout (Pre-European Cup Era)",
        maxMatches: 4,
        typicalStarterApps: [2, 4],
      });
    } else if (year < 1992) {
      list.push({
        id: "european_cup",
        tier: "PRIMARY",
        name: "European Champion Clubs' Cup",
        shortName: "European Cup",
        region: "EUROPE",
        foundedYear: 1955,
        teamsCount: 32,
        formatCode: "EUROPEAN_CUP_KO",
        formatDescription: "32 National Champions · Pure Two-Legged Knockout (R32, R16, QF, SF) + Single Final",
        maxMatches: 9,
        typicalStarterApps: [4, 9],
      });
    } else if (year < 1999) {
      list.push({
        id: "ucl_early",
        tier: "PRIMARY",
        name: "UEFA Champions League",
        shortName: "UCL",
        region: "EUROPE",
        foundedYear: 1955,
        teamsCount: year < 1994 ? 8 : year < 1997 ? 16 : 24,
        formatCode: "UCL_EARLY_GROUPS",
        formatDescription: `${year < 1994 ? "8" : year < 1997 ? "16" : "24"} Clubs · Group Stage (6 matches) + Knockout Stage & Final`,
        maxMatches: 11,
        typicalStarterApps: [6, 11],
      });
    } else if (year < 2003) {
      list.push({
        id: "ucl_dual_groups",
        tier: "PRIMARY",
        name: "UEFA Champions League",
        shortName: "UCL",
        region: "EUROPE",
        foundedYear: 1955,
        teamsCount: 32,
        formatCode: "UCL_DUAL_GROUPS",
        formatDescription: "32 Clubs · First Group Stage (8x4) + Second Group Stage (4x4) + QF / SF / Final",
        maxMatches: 17,
        typicalStarterApps: [8, 16],
      });
    } else if (year < 2024) {
      list.push({
        id: "ucl_32",
        tier: "PRIMARY",
        name: "UEFA Champions League",
        shortName: "UCL",
        region: "EUROPE",
        foundedYear: 1955,
        teamsCount: 32,
        formatCode: "GROUPS_32",
        formatDescription: "32 Clubs · 8 Groups of 4 (6 matches) + Two-Legged R16, QF, SF & Single Final",
        maxMatches: 13,
        typicalStarterApps: [6, 13],
      });
    } else {
      list.push({
        id: "ucl_swiss",
        tier: "PRIMARY",
        name: "UEFA Champions League",
        shortName: "UCL",
        region: "EUROPE",
        foundedYear: 1955,
        teamsCount: 36,
        formatCode: "SWISS_36",
        formatDescription: "36-Team Swiss League Phase (8 matches) + Knockout Play-offs, R16, QF, SF & Final",
        maxMatches: 17,
        typicalStarterApps: [8, 16],
      });
    }

    // European Cup Winners' Cup (1960–1999)
    if (year >= 1960 && year <= 1999) {
      list.push({
        id: "cwc_europe",
        tier: "CUP_WINNERS",
        name: "European Cup Winners' Cup",
        shortName: "Cup Winners' Cup",
        region: "EUROPE",
        foundedYear: 1960,
        abolishedYear: 1999,
        teamsCount: 32,
        formatCode: "TWO_LEG_KO",
        formatDescription: "32 Domestic Cup Winners · Two-Legged Knockout + Single Neutral Final",
        maxMatches: 9,
        typicalStarterApps: [4, 9],
      });
    }

    // Inter-Cities Fairs Cup (1955–1971) -> UEFA Cup (1971–2009) -> UEFA Europa League (2009+)
    if (year >= 1955) {
      const isFairs = year < 1971;
      const isUefaCup = year >= 1971 && year < 2009;
      const isSwiss = year >= 2024;
      list.push({
        id: "uel",
        tier: "SECONDARY",
        name: isFairs ? "Inter-Cities Fairs Cup" : isUefaCup ? "UEFA Cup" : "UEFA Europa League",
        shortName: isFairs ? "Fairs Cup" : isUefaCup ? "UEFA Cup" : "UEL",
        region: "EUROPE",
        foundedYear: 1955,
        teamsCount: isSwiss ? 36 : year >= 2009 && year < 2021 ? 48 : year >= 2021 ? 32 : 64,
        formatCode: isSwiss ? "SWISS_36" : year >= 2004 ? "GROUPS_32" : "TWO_LEG_KO",
        formatDescription: isSwiss
          ? "36-Team Swiss League Phase (8 matches) + Play-offs, R16, QF, SF & Final"
          : year >= 2009
          ? "Group Stage (6 matches) + Knockout Rounds (R32, R16, QF, SF, Final)"
          : "64-Club Two-Legged Knockout Bracket" + (year < 1998 ? " (Two-Legged Final)" : " (Single Final)"),
        maxMatches: isSwiss ? 17 : year >= 2009 ? 15 : 12,
        typicalStarterApps: [6, 14],
      });
    }

    // UEFA Conference League (2021+)
    if (year >= 2021) {
      const isSwiss = year >= 2024;
      list.push({
        id: "uecl",
        tier: "TERTIARY",
        name: year < 2024 ? "UEFA Europa Conference League" : "UEFA Conference League",
        shortName: "UECL",
        region: "EUROPE",
        foundedYear: 2021,
        teamsCount: isSwiss ? 36 : 32,
        formatCode: isSwiss ? "SWISS_36" : "GROUPS_32",
        formatDescription: isSwiss
          ? "36-Team Swiss League Phase (6 matches) + Play-offs, R16, QF, SF & Final"
          : "32-Team Group Stage (8x4) + Knockout Rounds & Final",
        maxMatches: 15,
        typicalStarterApps: [6, 13],
      });
    }
    // UEFA Super Cup (1973+)
    if (year >= 1973) {
      list.push({
        id: "uefa_super_cup",
        tier: "GLOBAL",
        name: "UEFA Super Cup",
        shortName: "Super Cup",
        region: "EUROPE",
        foundedYear: 1973,
        teamsCount: 2,
        formatCode: "SINGLE_FINAL",
        formatDescription: year < 1998 ? "UCL/European Cup Holder vs Cup Winners' Cup Holder (Two-Legged)" : "Champions League Winner vs Europa League Winner",
        maxMatches: year < 1998 ? 2 : 1,
        typicalStarterApps: [1, 2],
      });
    }
  } else if (region === "SOUTH_AMERICA") {
    if (year >= 1960) {
      list.push({
        id: "libertadores",
        tier: "PRIMARY",
        name: "Copa Libertadores de América",
        shortName: "Libertadores",
        region: "SOUTH_AMERICA",
        foundedYear: 1960,
        teamsCount: year < 1966 ? 10 : year < 2000 ? 21 : 32,
        formatCode: year < 1966 ? "TWO_LEG_KO" : "GROUPS_32",
        formatDescription:
          year < 1966
            ? "South American Champions Knockout"
            : year < 2000
            ? "21 Clubs · Group Stage + Semi-Final Groups / Knockout & Two-Legged Final"
            : "32 Clubs · 8 Groups of 4 + R16, QF, SF & Final",
        maxMatches: year < 2000 ? 12 : 13,
        typicalStarterApps: [6, 13],
      });
    }
    if (year >= 1988) {
      list.push({
        id: "sudamericana",
        tier: "SECONDARY",
        name: year < 1998 ? "Supercopa Libertadores" : year < 2002 ? "Copa Mercosur" : "Copa Sudamericana",
        shortName: year < 1998 ? "Supercopa" : year < 2002 ? "Mercosur" : "Sudamericana",
        region: "SOUTH_AMERICA",
        foundedYear: 1988,
        teamsCount: 32,
        formatCode: "GROUPS_32",
        formatDescription: "Continental Secondary Trophy · Group / Knockout Rounds & Final",
        maxMatches: 13,
        typicalStarterApps: [6, 12],
      });
    }
    if (year >= 1989) {
      list.push({
        id: "recopa_sudamericana",
        tier: "GLOBAL",
        name: "Recopa Sudamericana",
        shortName: "Recopa",
        region: "SOUTH_AMERICA",
        foundedYear: 1989,
        teamsCount: 2,
        formatCode: "SINGLE_FINAL",
        formatDescription: "Copa Libertadores Winner vs Secondary Continental Winner",
        maxMatches: 2,
        typicalStarterApps: [1, 2],
      });
    }
  } else if (region === "NORTH_AMERICA") {
    if (year >= 1962) {
      list.push({
        id: "concacaf_cc",
        tier: "PRIMARY",
        name: year >= 2008 && year <= 2023 ? "CONCACAF Champions League" : "CONCACAF Champions Cup",
        shortName: "CONCACAF",
        region: "NORTH_AMERICA",
        foundedYear: 1962,
        teamsCount: 27,
        formatCode: "TWO_LEG_KO",
        formatDescription: "North & Central American Champions Knockout Bracket",
        maxMatches: 9,
        typicalStarterApps: [4, 9],
      });
    }
    if (year >= 1991 && year <= 1998) {
      list.push({
        id: "concacaf_cwc",
        tier: "CUP_WINNERS",
        name: "CONCACAF Cup Winners' Cup",
        shortName: "CONCACAF CWC",
        region: "NORTH_AMERICA",
        foundedYear: 1991,
        abolishedYear: 1998,
        teamsCount: 8,
        formatCode: "TWO_LEG_KO",
        formatDescription: "North & Central American Domestic Cup Holders Tournament",
        maxMatches: 6,
        typicalStarterApps: [2, 6],
      });
    }
    if (year >= 2019) {
      list.push({
        id: "leagues_cup",
        tier: "SECONDARY",
        name: "Leagues Cup",
        shortName: "Leagues Cup",
        region: "NORTH_AMERICA",
        foundedYear: 2019,
        teamsCount: 47,
        formatCode: "GROUPS_32",
        formatDescription: "MLS vs Liga MX Summer Group Stage & Knockout Cup",
        maxMatches: 7,
        typicalStarterApps: [3, 6],
      });
    }
    if (year >= 2018) {
      list.push({
        id: "campeones_cup",
        tier: "GLOBAL",
        name: "Campeones Cup",
        shortName: "Campeones",
        region: "NORTH_AMERICA",
        foundedYear: 2018,
        teamsCount: 2,
        formatCode: "SINGLE_FINAL",
        formatDescription: "MLS Cup Champion vs Liga MX Campeón de Campeones",
        maxMatches: 1,
        typicalStarterApps: [1, 1],
      });
    }
  } else if (region === "ASIA") {
    if ((year >= 1967 && year <= 1971) || year >= 1985) {
      list.push({
        id: "acl",
        tier: "PRIMARY",
        name: year < 2003 ? "Asian Club Championship" : year >= 2024 ? "AFC Champions League Elite" : "AFC Champions League",
        shortName: year >= 2024 ? "ACL Elite" : "ACL",
        region: "ASIA",
        foundedYear: 1967,
        teamsCount: year >= 2024 ? 24 : 32,
        formatCode: year >= 2024 ? "SWISS_36" : "GROUPS_32",
        formatDescription: year >= 2024 ? "24-Team East/West Swiss League Phase + Knockout Finals" : "Group Stage + East/West Knockout Bracket",
        maxMatches: 13,
        typicalStarterApps: [6, 12],
      });
    }
    if (year >= 1990 && year <= 2002) {
      list.push({
        id: "asian_cwc",
        tier: "CUP_WINNERS",
        name: "Asian Cup Winners' Cup",
        shortName: "Asian CWC",
        region: "ASIA",
        foundedYear: 1990,
        abolishedYear: 2002,
        teamsCount: 16,
        formatCode: "TWO_LEG_KO",
        formatDescription: "Asian Domestic Cup Winners Knockout Tournament",
        maxMatches: 8,
        typicalStarterApps: [4, 8],
      });
    }
    if (year >= 2004) {
      list.push({
        id: "afc_cup",
        tier: "SECONDARY",
        name: year < 2024 ? "AFC Cup" : "AFC Champions League Two",
        shortName: year < 2024 ? "AFC Cup" : "ACL Two",
        region: "ASIA",
        foundedYear: 2004,
        teamsCount: 32,
        formatCode: "GROUPS_32",
        formatDescription: "Secondary Asian Continental Championship · Group Stage & Knockouts",
        maxMatches: 13,
        typicalStarterApps: [6, 12],
      });
    }
    if (year >= 1995 && year <= 2002) {
      list.push({
        id: "asian_super_cup",
        tier: "GLOBAL",
        name: "Asian Super Cup",
        shortName: "Asian SC",
        region: "ASIA",
        foundedYear: 1995,
        abolishedYear: 2002,
        teamsCount: 2,
        formatCode: "SINGLE_FINAL",
        formatDescription: "Asian Club Championship Winner vs Asian Cup Winners' Cup Winner",
        maxMatches: 2,
        typicalStarterApps: [1, 2],
      });
    }
  } else if (region === "AFRICA") {
    if (year >= 1964) {
      list.push({
        id: "caf_cl",
        tier: "PRIMARY",
        name: year < 1997 ? "African Cup of Champions Clubs" : "CAF Champions League",
        shortName: "CAF CL",
        region: "AFRICA",
        foundedYear: 1964,
        teamsCount: 16,
        formatCode: "GROUPS_32",
        formatDescription: "16-Team Group Stage (4x4) + Two-Legged Quarter-Finals, Semi-Finals & Final",
        maxMatches: 12,
        typicalStarterApps: [6, 12],
      });
    }
    if (year >= 1975 && year <= 2003) {
      list.push({
        id: "caf_cwc",
        tier: "CUP_WINNERS",
        name: "African Cup Winners' Cup",
        shortName: "CAF CWC",
        region: "AFRICA",
        foundedYear: 1975,
        abolishedYear: 2003,
        teamsCount: 32,
        formatCode: "TWO_LEG_KO",
        formatDescription: "African Domestic Cup Winners Two-Legged Knockout Tournament",
        maxMatches: 10,
        typicalStarterApps: [4, 10],
      });
    }
    if (year >= 1992) {
      list.push({
        id: "caf_confed",
        tier: "SECONDARY",
        name: year < 2004 ? "CAF Cup" : "CAF Confederation Cup",
        shortName: year < 2004 ? "CAF Cup" : "CAF CC",
        region: "AFRICA",
        foundedYear: 1992,
        teamsCount: 16,
        formatCode: year >= 2004 ? "GROUPS_32" : "TWO_LEG_KO",
        formatDescription: year >= 2004 ? "16-Team Group Stage + Two-Legged Knockouts & Final" : "Two-Legged African Secondary Knockout Cup",
        maxMatches: 12,
        typicalStarterApps: [6, 12],
      });
    }
    if (year >= 1993) {
      list.push({
        id: "caf_super_cup",
        tier: "GLOBAL",
        name: "CAF Super Cup",
        shortName: "CAF SC",
        region: "AFRICA",
        foundedYear: 1993,
        teamsCount: 2,
        formatCode: "SINGLE_FINAL",
        formatDescription: "CAF Champions League Winner vs CAF Confederation / CWC Winner",
        maxMatches: 1,
        typicalStarterApps: [1, 1],
      });
    }
  }

  // Global Club Championship (Intercontinental Cup 1960–2004, Club World Cup 2000 & 2005+)
  if (year >= 1960) {
    if (year <= 2004 && year !== 2000) {
      list.push({
        id: "intercontinental",
        tier: "GLOBAL",
        name: "Intercontinental Cup",
        shortName: "Intercontinental",
        region: "GLOBAL",
        foundedYear: 1960,
        abolishedYear: 2004,
        teamsCount: 2,
        formatCode: "SINGLE_FINAL",
        formatDescription:
          year < 1980
            ? "European Cup Champion vs Copa Libertadores Champion (Two-Legged Tie)"
            : "European Champion vs South American Champion (Single Final in Japan)",
        maxMatches: year < 1980 ? 2 : 1,
        typicalStarterApps: [1, 2],
      });
    } else if (year >= 2025 && (year - 2025) % 4 === 0) {
      list.push({
        id: "fifa_cwc_32",
        tier: "GLOBAL",
        name: "FIFA Club World Cup (32-Team Quadrennial)",
        shortName: "Club World Cup",
        region: "GLOBAL",
        foundedYear: 2000,
        teamsCount: 32,
        formatCode: "CWC_32",
        formatDescription: "32 Global Clubs · 8 Groups of 4 + R16, QF, SF & Final + Annual FIFA Intercontinental Cup",
        maxMatches: 7,
        typicalStarterApps: [3, 7],
      });
    } else {
      list.push({
        id: "fifa_cwc",
        tier: "GLOBAL",
        name: year >= 2024 ? "FIFA Intercontinental Cup" : "FIFA Club World Cup",
        shortName: "Club World Cup",
        region: "GLOBAL",
        foundedYear: 2000,
        teamsCount: 7,
        formatCode: "CWC_7",
        formatDescription: "6 Confederation Champions · Knockout Bracket (Semi-Final + Final for UEFA/CONMEBOL)",
        maxMatches: 2,
        typicalStarterApps: [1, 2],
      });
    }
  }

  return list;
}

// Authentic Historical Years for Copa América (South American Championship pre-1975)
const COPA_AMERICA_YEARS = new Set([
  1953, 1955, 1956, 1957, 1959, 1963, 1967,
  1975, 1979, 1983, 1987, 1989, 1991, 1993, 1995, 1997, 1999,
  2001, 2004, 2007, 2011, 2015, 2016, 2019, 2021, 2024,
]);

export function isCopaAmericaYear(year: number): boolean {
  if (COPA_AMERICA_YEARS.has(year)) return true;
  if (year >= 2028 && (year - 2024) % 4 === 0) return true;
  return false;
}

// Authentic Historical Years for AFCON (1957–today)
const AFCON_HISTORICAL_YEARS = new Set([
  1957, 1959, 1962, 1963, 1965, 1968,
  1970, 1972, 1974, 1976, 1978, 1980, 1982, 1984, 1986, 1988, 1990,
  1992, 1994, 1996, 1998, 2000, 2002, 2004, 2006, 2008, 2010, 2012,
  2013, 2015, 2017, 2019, 2021, 2023, 2025, 2027,
]);

export function isAfconYear(year: number): boolean {
  if (AFCON_HISTORICAL_YEARS.has(year)) return true;
  if (year >= 2027 && year % 2 === 1) return true;
  return false;
}

// Authentic Historical Years for AFC Asian Cup (1956–today)
const ASIAN_CUP_YEARS = new Set([
  1956, 1960, 1964, 1968, 1972, 1976, 1980, 1984, 1988, 1992, 1996,
  2000, 2004, 2007, 2011, 2015, 2019, 2023, 2027,
]);

export function isAsianCupYear(year: number): boolean {
  if (ASIAN_CUP_YEARS.has(year)) return true;
  if (year >= 2027 && (year - 2027) % 4 === 0) return true;
  return false;
}

// Confederations Cup Years (1992–2017)
const CONFED_CUP_YEARS = new Set([1992, 1995, 1997, 1999, 2001, 2003, 2005, 2009, 2013, 2017]);

/**
 * Returns all active International Tournaments scheduled in a given year (1950–today).
 */
export function getInternationalTournamentsForYear(year: number): InternationalTournamentSpec[] {
  const tournaments: InternationalTournamentSpec[] = [];

  // 1. FIFA World Cup (1950, 1954, 1958, ..., 2022, 2026, ...)
  if (year >= 1950 && (year - 1950) % 4 === 0) {
    let teamsCount = 32;
    let formatDescription = "32 Nations · 8 Groups of 4 + R16, QF, SF & Final";
    let stages = ["Group Stage (3 matches)", "Round of 16", "Quarter-Finals", "Semi-Finals", "World Cup Final"];
    let maxMatches = 7;

    if (year === 1950) {
      teamsCount = 16; // 13 participated
      formatDescription = "13/16 Nations · 4 Groups + 4-Team Final Round-Robin Pool (Maracanazo Format)";
      stages = ["First Round Groups (3 matches)", "Final Championship Pool (3 matches)"];
      maxMatches = 6;
    } else if (year <= 1970) {
      teamsCount = 16;
      formatDescription = "16 Nations · 4 Groups of 4 + Quarter-Finals, Semi-Finals & Final";
      stages = ["Group Stage (3 matches)", "Quarter-Finals", "Semi-Finals", "World Cup Final"];
      maxMatches = 6;
    } else if (year === 1974 || year === 1978) {
      teamsCount = 16;
      formatDescription = "16 Nations · First Group Stage (4x4) + Second Group Stage (2x4) + Final";
      stages = ["First Group Stage (3 matches)", "Second Group Stage (3 matches)", "World Cup Final"];
      maxMatches = 7;
    } else if (year === 1982) {
      teamsCount = 24;
      formatDescription = "24 Nations · First Group Stage (6x4) + Second Group Stage (4x3) + Semi-Finals & Final";
      stages = ["First Group Stage (3 matches)", "Second Group Stage (2 matches)", "Semi-Finals", "World Cup Final"];
      maxMatches = 7;
    } else if (year <= 1994) {
      teamsCount = 24;
      formatDescription = "24 Nations · 6 Groups of 4 + Round of 16, QF, SF & Final";
      stages = ["Group Stage (3 matches)", "Round of 16", "Quarter-Finals", "Semi-Finals", "World Cup Final"];
      maxMatches = 7;
    } else if (year >= 2026) {
      teamsCount = 48;
      formatDescription = "48 Nations · 12 Groups of 4 + Round of 32, R16, QF, SF & Final";
      stages = ["Group Stage (3 matches)", "Round of 32", "Round of 16", "Quarter-Finals", "Semi-Finals", "World Cup Final"];
      maxMatches = 8;
    }

    tournaments.push({
      id: `world_cup_${year}`,
      name: "FIFA World Cup",
      shortName: "World Cup",
      confederation: "FIFA",
      year,
      teamsCount,
      formatDescription,
      stages,
      maxMatches,
      isMajor: true,
    });
  }

  // 2. UEFA European Championship (Euro) — 1960, 1964, ..., 2016, 2020 (or 2021), 2024, 2028+
  if (year >= 1960 && (year - 1960) % 4 === 0) {
    let teamsCount = 24;
    let formatDescription = "24 Nations · 6 Groups of 4 + R16, QF, SF & Final";
    let stages = ["Group Stage (3 matches)", "Round of 16", "Quarter-Finals", "Semi-Finals", "Euro Final"];
    let maxMatches = 7;

    if (year <= 1976) {
      teamsCount = 4;
      formatDescription = "4-Team Final Tournament (Two-Legged Quarter-Finals + Semi-Finals & Final)";
      stages = ["Two-Legged Quarter-Final", "Semi-Finals", "European Championship Final"];
      maxMatches = 4;
    } else if (year <= 1992) {
      teamsCount = 8;
      formatDescription = "8 Nations · 2 Groups of 4 + Semi-Finals & Final";
      stages = ["Group Stage (3 matches)", "Semi-Finals", "Euro Final"];
      maxMatches = 5;
    } else if (year <= 2012) {
      teamsCount = 16;
      formatDescription = "16 Nations · 4 Groups of 4 + Quarter-Finals, Semi-Finals & Final";
      stages = ["Group Stage (3 matches)", "Quarter-Finals", "Semi-Finals", "Euro Final"];
      maxMatches = 6;
    }

    tournaments.push({
      id: `euro_${year}`,
      name: year <= 1964 ? "European Nations' Cup (UEFA Euro)" : "UEFA European Championship (Euro)",
      shortName: "UEFA Euro",
      confederation: "UEFA",
      year,
      teamsCount,
      formatDescription,
      stages,
      maxMatches,
      isMajor: true,
    });
  }

  // 3. Copa América (South American Championship pre-1975)
  if (isCopaAmericaYear(year)) {
    const isPre1975 = year < 1975;
    const is16Teams = year === 2016 || year >= 2024;
    const teamsCount = isPre1975 ? 7 : year <= 1991 ? 10 : is16Teams ? 16 : 12;
    tournaments.push({
      id: `copa_america_${year}`,
      name: isPre1975 ? "South American Championship (Copa América)" : year === 2016 ? "Copa América Centenario" : "CONMEBOL Copa América",
      shortName: "Copa América",
      confederation: "CONMEBOL",
      year,
      teamsCount,
      formatDescription: isPre1975
        ? `${teamsCount} Nations · Single Round-Robin Championship League`
        : year <= 1983
        ? "10 Nations · 3 Home-and-Away Groups + Two-Legged SF & Final"
        : is16Teams
        ? "16 Nations (CONMEBOL + CONCACAF) · 4 Groups of 4 + QF, SF & Final"
        : "12 Nations · 3 Groups of 4 + Quarter-Finals, Semi-Finals & Final",
      stages: isPre1975
        ? ["Round-Robin League (6 matches)"]
        : ["Group Stage (3 matches)", "Quarter-Finals", "Semi-Finals", "Copa América Final"],
      maxMatches: 6,
      isMajor: true,
    });
  }

  // 4. Africa Cup of Nations (AFCON)
  if (isAfconYear(year)) {
    const teamsCount = year < 1968 ? 4 : year < 1992 ? 8 : year < 1996 ? 12 : year < 2019 ? 16 : 24;
    tournaments.push({
      id: `afcon_${year}`,
      name: "CAF Africa Cup of Nations (AFCON)",
      shortName: "AFCON",
      confederation: "CAF",
      year,
      teamsCount,
      formatDescription:
        teamsCount === 24
          ? "24 Nations · 6 Groups of 4 + R16, QF, SF & Final"
          : teamsCount === 16
          ? "16 Nations · 4 Groups of 4 + QF, SF & Final"
          : `${teamsCount} Nations · Group Stage + Semi-Finals & Final`,
      stages:
        teamsCount === 24
          ? ["Group Stage", "Round of 16", "Quarter-Finals", "Semi-Finals", "AFCON Final"]
          : ["Group Stage", "Quarter-Finals", "Semi-Finals", "AFCON Final"],
      maxMatches: teamsCount === 24 ? 7 : teamsCount === 16 ? 6 : 5,
      isMajor: true,
    });
  }

  // 5. AFC Asian Cup
  if (isAsianCupYear(year)) {
    const teamsCount = year < 1972 ? 4 : year < 1992 ? 10 : year < 2004 ? 12 : year < 2019 ? 16 : 24;
    tournaments.push({
      id: `asian_cup_${year}`,
      name: "AFC Asian Cup",
      shortName: "Asian Cup",
      confederation: "AFC",
      year,
      teamsCount,
      formatDescription:
        teamsCount === 24
          ? "24 Nations · 6 Groups of 4 + R16, QF, SF & Final"
          : `${teamsCount} Nations · Group Stage + Knockout Finals`,
      stages:
        teamsCount === 24
          ? ["Group Stage", "Round of 16", "Quarter-Finals", "Semi-Finals", "Asian Cup Final"]
          : ["Group Stage", "Quarter-Finals", "Semi-Finals", "Asian Cup Final"],
      maxMatches: teamsCount === 24 ? 7 : 6,
      isMajor: true,
    });
  }

  // 6. CONCACAF Championship / Gold Cup
  if ((year >= 1963 && year <= 1989 && (year - 1963) % 2 === 0) || (year >= 1991 && year % 2 === 1)) {
    const isGoldCup = year >= 1991;
    const teamsCount = !isGoldCup ? 6 : year < 2000 ? 8 : year < 2019 ? 12 : 16;
    tournaments.push({
      id: `gold_cup_${year}`,
      name: isGoldCup ? "CONCACAF Gold Cup" : "CONCACAF Championship",
      shortName: isGoldCup ? "Gold Cup" : "CONCACAF Champ.",
      confederation: "CONCACAF",
      year,
      teamsCount,
      formatDescription: isGoldCup
        ? `${teamsCount} Nations · Group Stage + QF, SF & Final`
        : "6 Nations · Final Round-Robin Championship",
      stages: ["Group Stage", "Quarter-Finals", "Semi-Finals", "Final"],
      maxMatches: 6,
      isMajor: true,
    });
  }

  // 7. FIFA Confederations Cup (1992–2017)
  if (CONFED_CUP_YEARS.has(year)) {
    tournaments.push({
      id: `confed_cup_${year}`,
      name: year <= 1995 ? "King Fahd Cup (FIFA Confederations Cup)" : "FIFA Confederations Cup",
      shortName: "Confederations Cup",
      confederation: "FIFA",
      year,
      teamsCount: 8,
      formatDescription: "8 Champions (6 Confederations + World Cup Holder + Host) · 2 Groups of 4 + SF & Final",
      stages: ["Group Stage (3 matches)", "Semi-Finals", "Confederations Cup Final"],
      maxMatches: 5,
      isMajor: false,
    });
  }

  // 8. UEFA Nations League Finals (Odd years from 2019+)
  if (year >= 2019 && year % 2 === 1) {
    tournaments.push({
      id: `nations_league_${year}`,
      name: "UEFA Nations League",
      shortName: "Nations League",
      confederation: "UEFA",
      year,
      teamsCount: 55,
      formatDescription: "55 UEFA Nations · Leagues A–D Group Phase (6 matches) + Quarter-Finals & Final Four",
      stages: ["League Phase (6 matches)", "Quarter-Finals", "Semi-Finals", "Nations League Final"],
      maxMatches: 8,
      isMajor: false,
    });
  }

  // 9. Finalissima / Artemio Franchi Cup (1985, 1993, 2022, 2026+)
  if (year === 1985 || year === 1993 || (year >= 2022 && (year - 2022) % 4 === 0)) {
    tournaments.push({
      id: `finalissima_${year}`,
      name: year < 2000 ? "Artemio Franchi Cup (Finalissima)" : "CONMEBOL–UEFA Cup of Champions (Finalissima)",
      shortName: "Finalissima",
      confederation: "INTERCONTINENTAL",
      year,
      teamsCount: 2,
      formatDescription: "UEFA Euro Champion vs CONMEBOL Copa América Champion · Single Intercontinental Super Final",
      stages: ["Grand Final"],
      maxMatches: 1,
      isMajor: false,
    });
  }

  return tournaments;
}
