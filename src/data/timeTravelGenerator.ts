import { PlayerAttributes } from "../types";
import {
  RAW_PLAYERS,
  getFullAttributes,
  getCalibratedPlayerPotential,
  baseAtts,
} from "./players";
import { CLUBS } from "./db";
import { calculateOvr, getHistoricalClubEraProfile } from "../utils/ovrSystem";
import {
  getRealLifeStatsForPlayer,
  RealLifePlayerStats,
} from "./realLifeWikipediaDatabase";
import {
  getHistoricalLeagueSpec,
  getHistoricalClubDisplayName,
  getCareerDivisionOverride,
} from "../utils/historicalCompetitions";
import {
  EXTRA_VERIFIED_PRE_SCENARIO_SNAPSHOTS,
  estimateAccuratePreCareerSnapshot,
} from "./scenarioBaselineSnapshots";

export type TimeTravelTheme =
  | "transfer"
  | "injury"
  | "rivalry"
  | "international"
  | "redemption"
  | "manager"
  | "golden-era"
  | "cross-era";

export interface ScenarioPreCareerSnapshot {
  matches: number;
  goals: number;
  assists: number;
  leagueTitles: number;
  championsLeagues: number;
  worldCups: number;
  continentalCups?: number;
  ballonDors: number;
  goldenBoots?: number;
  europeanGoldenShoes?: number;
  note?: string;
}

export type TimeMachineOvrMode = "scenario" | "age-curved" | "prime" | "custom";
export type TimeMachinePhysicalProfile =
  | "authentic"
  | "injury-immune"
  | "ironman"
  | "peak-form";
export type TimeMachinePreCareerMode =
  | "verified"
  | "fresh-slate"
  | "full-career";
export type TimeMachineLoyaltyMode = "normal" | "loyal" | "nomad";
export type TimeMachineRoleEvolution =
  | "default"
  | "keep-role"
  | "winger-to-st"
  | "winger-to-cam"
  | "st-to-false9";
export type TimeMachineScoringFocus =
  | "default"
  | "balanced"
  | "focal-scorer"
  | "historic-peak";

export interface TimeTravelScenario {
  id: string;
  title: string;
  description: string;
  player: string;
  startYear: number;
  startAge: number;
  startClub: string;
  targetLeague?: string;
  boosts?: Partial<PlayerAttributes>;
  hiddenBoosts?: {
    injuryRisk?: number;
    longevity?: number;
    clutchFactor?: number;
    bigMatchPerformance?: number;
    consistency?: number;
  };
  realism: number; // 0-100
  likelihood: string;
  theme?: TimeTravelTheme;
  eraTag?: "1950s-70s" | "1980s-90s" | "2000s" | "2010s" | "2020s" | "Cross-Era";
  eraContext?: string;
  realHistory?: string;
  divergencePoint?: string;
  forcePrimeOvr?: boolean;
  ovrMode?: TimeMachineOvrMode;
  scenarioStartOvr?: number;
  scenarioPeakPot?: number;
  scenarioModifierLabel?: string;
  physicalProfile?: TimeMachinePhysicalProfile;
  preCareerMode?: TimeMachinePreCareerMode;
  loyaltyMode?: TimeMachineLoyaltyMode;
  roleEvolution?: TimeMachineRoleEvolution;
  evolutionAge?: number;
  targetEvolutionPosition?: string;
  scoringFocus?: TimeMachineScoringFocus;
  preCareerSnapshot?: ScenarioPreCareerSnapshot;
  legacyGoals?: string[];
  consequences?: string[];
}

export interface ScenarioPreCareerStats {
  totalMatches: number;
  totalGoals: number;
  totalAssists: number;
  leagueTitles: number;
  championsLeagues: number;
  worldCups: number;
  continentalCups: number;
  ballonDors: number;
  goldenBoots: number;
  europeanGoldenShoes: number;
  careerNote: string;
}

export interface ScenarioPlayerProfile {
  playerName: string;
  position: string;
  nationality: string;
  birthYear: number;
  startAge: number;
  startOvr: number;
  peakPot: number;
  baseTemplateOvr: number;
  scenarioOvrDelta: number;
  scenarioPotDelta: number;
  scenarioModifierLabel: string;
  isPrimeMode: boolean;
  physicalProfile: TimeMachinePhysicalProfile;
  preCareerMode: TimeMachinePreCareerMode;
  loyaltyMode: TimeMachineLoyaltyMode;
  roleEvolution: TimeMachineRoleEvolution;
  evolutionAge: number;
  targetEvolutionPosition: string;
  scoringFocus: TimeMachineScoringFocus;
  evolutionLabel: string;
  clubEraPower: number;
  clubEraLabel: string;
  startingAttributes: PlayerAttributes;
  primeAttributes: PlayerAttributes;
  resolvedHiddenBoosts: {
    injuryRisk: number;
    longevity: number;
    clutchFactor: number;
    bigMatchPerformance: number;
    consistency: number;
  };
  preCareerStats: ScenarioPreCareerStats;
  realCareerTotals: RealLifePlayerStats;
  eraLeagueName: string;
  eraClubName: string;
  eraTeamCount: number;
  eraMatchesPerSeason: number;
  eraPointsPerWin: number;
  eraSubstitutes: string;
  realHistory: string;
  divergencePoint: string;
}

export function getEraTacticalContext(year: number, theme?: string, league?: string): string {
  if (theme === "cross-era") {
    return year < 1995
      ? `Temporal Paradox (${year} ${league || "Era"}): Modern sports-science conditioning collides with vintage physicality, heavy pitches, and two-point league eras.`
      : `Temporal Paradox (${year} ${league || "Modern Era"}): Vintage street-football genius enhanced by modern sports science, high defensive lines, and pristine hybrid pitches.`;
  }
  if (year < 1970) {
    return `${year} Golden Era (${league || "Classic Football"}): 2-3-5 / WM & 4-2-4 tactical revolution, heavy leather ball, zero cards, and two points per win.`;
  }
  if (year < 1980) {
    return `${year} Total Football Era (${league || "1970s Football"}): Fluid positional interchanges, sweeper-libero systems, and two points per win.`;
  }
  if (year < 1993) {
    return `${year} Pre-Backpass Era (${league || "1980s/90s Football"}): Brutal man-marking, classic No. 10 playmakers, strict foreign-player quotas, and intense tactical defenses.`;
  }
  if (year < 2005) {
    return `${year} Early Champions League & Galactico Era (${league || "Top Flight"}): Three points per win, post-Bosman super-squads, and strike partnerships.`;
  }
  if (year < 2016) {
    return `${year} Tiki-Taka & Counter-Pressing Era (${league || "Modern Football"}): Inverted wingers, false nines, and continental super-club dominance.`;
  }
  return `${year} High-Press & Analytics Era (${league || "Contemporary Football"}): VAR, five-substitute tactical battles, ultra-high defensive lines, and elite sports science.`;
}

export function enrichTimeTravelScenario(
  scenario: TimeTravelScenario,
): Required<
  Pick<
    TimeTravelScenario,
    | "eraTag"
    | "eraContext"
    | "realHistory"
    | "divergencePoint"
    | "legacyGoals"
    | "consequences"
  >
> &
  TimeTravelScenario {
  const yr = scenario.startYear;
  const eraTag: NonNullable<TimeTravelScenario["eraTag"]> =
    scenario.eraTag ||
    (scenario.theme === "cross-era"
      ? "Cross-Era"
      : yr < 1980
        ? "1950s-70s"
        : yr < 2000
          ? "1980s-90s"
          : yr < 2010
            ? "2000s"
            : yr < 2020
              ? "2010s"
              : "2020s");

  const eraContext =
    scenario.eraContext ||
    getEraTacticalContext(scenario.startYear, scenario.theme, scenario.targetLeague);

  const realStats = getRealLifeStatsForPlayer(scenario.player);
  const realClubsList =
    realStats.realClubs && realStats.realClubs.length > 0
      ? realStats.realClubs.join(" → ")
      : "their original career clubs";

  const realHistory =
    scenario.realHistory ||
    (scenario.theme === "cross-era"
      ? `In real history, ${scenario.player} starred across ${realClubsList}, recording ${realStats.goals} goals in ${realStats.appearances} matches in their native era.`
      : scenario.theme === "injury"
        ? `In real history, recurring injuries around ${scenario.startYear} disrupted ${scenario.player}'s peak years, limiting their full physical ceiling across ${realClubsList}.`
        : `In real history (${scenario.startYear}), ${scenario.player} followed a career path across ${realClubsList}, finishing with ${realStats.goals} goals, ${realStats.leagueTitles} league titles, and ${realStats.ballonDors} Ballon d'Ors.`);

  const divergencePoint =
    scenario.divergencePoint ||
    scenario.description ||
    `In ${scenario.startYear}, ${scenario.player} (age ${scenario.startAge}) diverges onto an alternate path with ${scenario.startClub} in ${scenario.targetLeague || "top-flight football"}.`;

  const legacyGoals =
    scenario.legacyGoals && scenario.legacyGoals.length > 0
      ? scenario.legacyGoals
      : [
          `Win at least 2 major league or continental titles with ${scenario.startClub}`,
          `Surpass ${scenario.player}'s real-world career trophy & Ballon d'Or haul`,
          `Maintain an average match rating above 7.60 across the alternate timeline`,
        ];

  const consequences =
    scenario.consequences && scenario.consequences.length > 0
      ? scenario.consequences
      : [
          `${scenario.startClub} reshapes its tactical identity around ${scenario.player} starting in ${scenario.startYear}.`,
          `Rival clubs in ${scenario.targetLeague || "Europe"} are forced into an arms race in the transfer market.`,
          `The Ballon d'Or hierarchy of the ${Math.floor(scenario.startYear / 10) * 10}s is permanently rewritten.`,
          `National team tournament seedings and World Cup knockout brackets shift across the decade.`,
        ];

  return {
    ...scenario,
    eraTag,
    eraContext,
    realHistory,
    divergencePoint,
    legacyGoals,
    consequences,
  };
}

// ============================================================================
// VERIFIED PRE-SCENARIO CAREER BASELINES (Strictly up to startYear - 1)
// ============================================================================
const VERIFIED_PRE_SCENARIO_SNAPSHOTS: Record<string, ScenarioPreCareerSnapshot> = {
  "di-stefano-barcelona-1953": {
    matches: 292,
    goals: 218,
    assists: 78,
    leagueTitles: 5, // 2 River Plate, 3 Millonarios
    championsLeagues: 0,
    worldCups: 0,
    continentalCups: 1, // 1947 Copa América
    ballonDors: 0,
    goldenBoots: 3,
    note: "River Plate & Millonarios Bogotá (1945–1953)",
  },
  "pele-real-madrid-1959": {
    matches: 114,
    goals: 121,
    assists: 44,
    leagueTitles: 1, // 1958 Paulista
    championsLeagues: 0,
    worldCups: 1, // 1958 World Cup
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 2,
    note: "Santos & 1958 Brazil World Cup Winner (1956–1958)",
  },
  "garrincha-inter-milan-1962": {
    matches: 325,
    goals: 124,
    assists: 138,
    leagueTitles: 2, // 1957, 1961 Botafogo
    championsLeagues: 0,
    worldCups: 2, // 1958, 1962 World Cups
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 1, // 1962 World Cup Golden Boot
    note: "Botafogo & 2x FIFA World Cup Champion (1953–1962)",
  },
  "eusebio-man-utd-1966": {
    matches: 198,
    goals: 204,
    assists: 62,
    leagueTitles: 4, // 1961, 1963, 1964, 1965 Benfica
    championsLeagues: 1, // 1962 European Cup
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 1, // 1965 Ballon d'Or
    goldenBoots: 3, // Including 1966 WC Golden Boot
    note: "Benfica, 1962 European Cup & 1965 Ballon d'Or (1960–1966)",
  },
  "george-best-disciplined-1968": {
    matches: 218,
    goals: 92,
    assists: 64,
    leagueTitles: 2, // 1965, 1967 First Division
    championsLeagues: 1, // 1968 European Cup
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 1, // 1968 Ballon d'Or
    goldenBoots: 1,
    note: "Manchester United, 1968 European Cup & Ballon d'Or (1963–1968)",
  },
  "cruyff-stays-ajax-1973": {
    matches: 318,
    goals: 235,
    assists: 142,
    leagueTitles: 6, // 6 Eredivisie titles with Ajax
    championsLeagues: 3, // 1971, 1972, 1973 European Cups
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 1, // 1971 Ballon d'Or (won 2nd in Dec 1973)
    goldenBoots: 2,
    note: "Ajax 3x Consecutive European Cup Winner (1964–1973)",
  },
  "beckenbauer-real-madrid-1974": {
    matches: 412,
    goals: 54,
    assists: 68,
    leagueTitles: 4, // 1969, 1972, 1973, 1974 Bundesliga
    championsLeagues: 1, // 1974 European Cup
    worldCups: 1, // 1974 World Cup
    continentalCups: 1, // Euro 1972
    ballonDors: 1, // 1972 Ballon d'Or
    goldenBoots: 0,
    note: "Bayern Munich, Euro '72 & 1974 World Cup Captain (1964–1974)",
  },
  "maradona-sheffield-utd-1978": {
    matches: 72,
    goals: 36,
    assists: 24,
    leagueTitles: 0,
    championsLeagues: 0,
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 1, // 1978 Metropolitano top scorer
    note: "Argentinos Juniors Breakout Prodigy (1976–1978)",
  },
  "zico-ac-milan-1983": {
    matches: 515,
    goals: 378,
    assists: 185,
    leagueTitles: 3, // 1980, 1982, 1983 Brasileirão
    championsLeagues: 1, // 1981 Copa Libertadores
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 4,
    note: "Flamengo 1981 Libertadores & Intercontinental Champion (1971–1983)",
  },
  "maradona-juventus-1984": {
    matches: 302,
    goals: 196,
    assists: 108,
    leagueTitles: 1, // 1981 Boca Juniors Metropolitano
    championsLeagues: 0,
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 5,
    note: "Argentinos Juniors, Boca Juniors & Barcelona (1976–1984)",
  },
  "baggio-stays-fiorentina-1990": {
    matches: 158,
    goals: 68,
    assists: 38,
    leagueTitles: 0,
    championsLeagues: 0,
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 0,
    note: "Vicenza & Fiorentina UEFA Cup Finalist (1982–1990)",
  },
  "gazza-injury-free-1991": {
    matches: 219,
    goals: 54,
    assists: 58,
    leagueTitles: 0,
    championsLeagues: 0,
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 0,
    note: "Newcastle United, Tottenham & Italia '90 Semifinalist (1985–1991)",
  },
  "van-basten-unbroken-1992": {
    matches: 365,
    goals: 274,
    assists: 78,
    leagueTitles: 5, // 3 Ajax, 2 AC Milan (1988, 1992)
    championsLeagues: 2, // 1989, 1990 European Cups
    worldCups: 0,
    continentalCups: 1, // Euro 1988
    ballonDors: 2, // 1988, 1989 (won 3rd at end of 1992)
    goldenBoots: 6,
    europeanGoldenShoes: 1,
    note: "Ajax, AC Milan & Euro '88 Champion (1981–1992)",
  },
  "cantona-stays-leeds-1992": {
    matches: 245,
    goals: 79,
    assists: 48,
    leagueTitles: 2, // 1991 Marseille, 1992 Leeds United First Division
    championsLeagues: 0,
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 0,
    note: "Auxerre, Marseille & 1992 Leeds First Division Champion (1983–1992)",
  },
  "shearer-man-utd-1996": {
    matches: 334,
    goals: 178,
    assists: 46,
    leagueTitles: 1, // 1994–95 Blackburn Rovers Premier League
    championsLeagues: 0,
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 3, // 1995, 1996 PL Golden Boots + Euro 96 Golden Boot
    note: "Southampton, 1995 Blackburn Champion & Euro '96 Golden Boot (1988–1996)",
  },
  "r9-stays-barcelona-1997": {
    matches: 184,
    goals: 162,
    assists: 42,
    leagueTitles: 0,
    championsLeagues: 0,
    worldCups: 1, // 1994 World Cup squad winner
    continentalCups: 1, // 1997 Copa América
    ballonDors: 0, // Won first Ballon d'Or in Dec 1997
    goldenBoots: 2, // Eredivisie & Pichichi
    europeanGoldenShoes: 1, // 1996–97 Golden Shoe (47 goals in 49 games)
    note: "Cruzeiro, PSV & Barcelona 47-Goal Season (1993–1997)",
  },
  "del-piero-uninjured-1998": {
    matches: 228,
    goals: 98,
    assists: 56,
    leagueTitles: 3, // 1995, 1997, 1998 Serie A
    championsLeagues: 1, // 1996 Champions League
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 1, // 1997–98 UCL Top Scorer (10 goals)
    note: "Juventus 3x Scudetto & 1996 Champions League Winner (1991–1998)",
  },
  "r9-healthy": {
    matches: 256,
    goals: 214,
    assists: 56,
    leagueTitles: 0,
    championsLeagues: 0, // Won 1998 UEFA Cup with Inter
    worldCups: 1, // 1994 World Cup
    continentalCups: 2, // 1997, 1999 Copa América
    ballonDors: 1, // 1997 Ballon d'Or
    goldenBoots: 2,
    europeanGoldenShoes: 1,
    note: "1997 Ballon d'Or Winner & Inter Milan UEFA Cup Champion (1993–1999)",
  },
  "batistuta-man-utd-1999": {
    matches: 412,
    goals: 258,
    assists: 52,
    leagueTitles: 1, // River Plate 1990
    championsLeagues: 0,
    worldCups: 0,
    continentalCups: 2, // 1991, 1993 Copa América
    ballonDors: 0,
    goldenBoots: 3, // 1995 Serie A Capocannoniere + 2 Copa América Golden Boots
    note: "Fiorentina All-Time Top Scorer & 2x Copa América Winner (1988–1999)",
  },
  "zlatan-arsenal": {
    matches: 47,
    goals: 18,
    assists: 7,
    leagueTitles: 0,
    championsLeagues: 0,
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 0,
    note: "Malmö FF Breakout Striker (1999–2000)",
  },
  "lampard-west-ham-stay": {
    matches: 187,
    goals: 39,
    assists: 28,
    leagueTitles: 0,
    championsLeagues: 0,
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 0,
    note: "West Ham United Academy Graduate & First-Team Regular (1995–2001)",
  },
  "owen-injury-free-2001": {
    matches: 216,
    goals: 118,
    assists: 34,
    leagueTitles: 0, // Won 2001 Cup Treble (FA Cup, League Cup, UEFA Cup)
    championsLeagues: 0,
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 1, // 2001 Ballon d'Or
    goldenBoots: 2, // 1998, 1999 PL Golden Boots
    note: "Liverpool 2001 Cup Treble & 2001 Ballon d'Or Winner (1996–2001)",
  },
  "cr7-arsenal": {
    matches: 31,
    goals: 5,
    assists: 6,
    leagueTitles: 0,
    championsLeagues: 0,
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 0,
    note: "Sporting CP First-Team Teenage Sensation (2002–2003)",
  },
  "ronaldinho-man-utd-2003": {
    matches: 238,
    goals: 104,
    assists: 72,
    leagueTitles: 0,
    championsLeagues: 0,
    worldCups: 1, // 2002 World Cup
    continentalCups: 1, // 1999 Copa América
    ballonDors: 0,
    goldenBoots: 1,
    note: "Grêmio, PSG & 2002 Brazil World Cup Winner (1998–2003)",
  },
  "messi-real-madrid": {
    matches: 0,
    goals: 0,
    assists: 0,
    leagueTitles: 0,
    championsLeagues: 0,
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 0,
    note: "Youth Academy Prodigy Making Senior Debut (2004)",
  },
  "totti-real-madrid-2004": {
    matches: 368,
    goals: 128,
    assists: 94,
    leagueTitles: 1, // 2000–01 Serie A Scudetto
    championsLeagues: 0,
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 0,
    note: "AS Roma Captain & 2001 Serie A Scudetto Winner (1993–2004)",
  },
  "gerrard-chelsea": {
    matches: 312,
    goals: 54,
    assists: 62,
    leagueTitles: 0,
    championsLeagues: 1, // 2005 Champions League (Istanbul)
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 0,
    note: "Liverpool Captain & 2005 Istanbul Champions League Winner (1998–2005)",
  },
  "adriano-emperor-unbroken-2005": {
    matches: 196,
    goals: 108,
    assists: 28,
    leagueTitles: 0,
    championsLeagues: 0,
    worldCups: 0,
    continentalCups: 1, // 2004 Copa América + 2005 Confederations Cup
    ballonDors: 0,
    goldenBoots: 2, // 2004 Copa América & 2005 Confederations Cup Golden Boots
    note: "Parma, Inter Milan & 2004 Copa América Golden Boot (2000–2005)",
  },
  "ronaldinho-focused": {
    matches: 392,
    goals: 184,
    assists: 132,
    leagueTitles: 2, // 2005, 2006 La Liga
    championsLeagues: 1, // 2006 Champions League
    worldCups: 1, // 2002 World Cup
    continentalCups: 1, // 1999 Copa América
    ballonDors: 1, // 2005 Ballon d'Or
    goldenBoots: 1,
    note: "Barcelona 2005 Ballon d'Or & 2006 Champions League Winner (1998–2006)",
  },
  "zidane-unretires": {
    matches: 794,
    goals: 156,
    assists: 188,
    leagueTitles: 3, // 2 Serie A, 1 La Liga
    championsLeagues: 1, // 2002 Champions League
    worldCups: 1, // 1998 World Cup
    continentalCups: 1, // Euro 2000
    ballonDors: 1, // 1998 Ballon d'Or
    goldenBoots: 0,
    note: "1998 World Cup, Euro 2000, 2002 UCL & 2006 WC Golden Ball (1989–2006)",
  },
  "henry-barcelona-2006": {
    matches: 548,
    goals: 288,
    assists: 136,
    leagueTitles: 3, // 1 Monaco, 2 Arsenal (including 2004 Invincibles)
    championsLeagues: 0,
    worldCups: 1, // 1998 World Cup
    continentalCups: 1, // Euro 2000
    ballonDors: 0,
    goldenBoots: 4, // 2002, 2004, 2005, 2006 PL Golden Boots
    europeanGoldenShoes: 2, // 2004, 2005 Golden Shoes
    note: "Arsenal All-Time Top Scorer, Invincible & 4x PL Golden Boot (1994–2006)",
  },
  "riquelme-conquers-europe-2006": {
    matches: 365,
    goals: 96,
    assists: 138,
    leagueTitles: 3, // Boca Juniors Apertura/Clausura
    championsLeagues: 3, // 2000, 2001 Copa Libertadores
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 0,
    note: "Boca Juniors Libertadores Legend & Villarreal UCL Semifinalist (1996–2006)",
  },
  "rooney-longevity": {
    matches: 284,
    goals: 112,
    assists: 62,
    leagueTitles: 2, // 2007, 2008 Premier League
    championsLeagues: 1, // 2008 Champions League
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 0,
    note: "Everton & Manchester United 2008 UCL & PL Double Winner (2002–2008)",
  },
  "kaka-healthy": {
    matches: 412,
    goals: 148,
    assists: 116,
    leagueTitles: 1, // 2004 Serie A
    championsLeagues: 1, // 2007 Champions League
    worldCups: 1, // 2002 World Cup
    continentalCups: 0,
    ballonDors: 1, // 2007 Ballon d'Or
    goldenBoots: 1, // 2006–07 UCL Top Scorer (10 goals)
    note: "AC Milan 2007 Ballon d'Or & Champions League Winner (2001–2009)",
  },
  "robben-stays-real-madrid-2009": {
    matches: 298,
    goals: 78,
    assists: 84,
    leagueTitles: 4, // 1 PSV, 2 Chelsea, 1 Real Madrid (2008)
    championsLeagues: 0,
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 0,
    note: "PSV, Chelsea 2x PL Champion & Real Madrid La Liga Winner (2000–2009)",
  },
  "lewandowski-blackburn": {
    matches: 142,
    goals: 79,
    assists: 28,
    leagueTitles: 1, // 2009–10 Ekstraklasa with Lech Poznań
    championsLeagues: 0,
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 1, // 2009–10 Ekstraklasa Golden Boot
    note: "Lech Poznań Ekstraklasa Champion & Top Scorer (2006–2010)",
  },
  "torres-healthy-liverpool-2010": {
    matches: 432,
    goals: 194,
    assists: 48,
    leagueTitles: 0,
    championsLeagues: 0,
    worldCups: 1, // 2010 World Cup
    continentalCups: 1, // Euro 2008 (scored Final winner)
    ballonDors: 0,
    goldenBoots: 0,
    note: "Atlético Madrid, Liverpool 81 Goals & Spain World/Euro Champion (2001–2010)",
  },
  "aguero-real-madrid": {
    matches: 312,
    goals: 138,
    assists: 56,
    leagueTitles: 0, // Won 2010 Europa League & UEFA Super Cup with Atlético
    championsLeagues: 0,
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 0,
    note: "Independiente & Atlético Madrid 101-Goal Superstar (2003–2011)",
  },
  "pato-fitness": {
    matches: 158,
    goals: 69,
    assists: 24,
    leagueTitles: 1, // 2010–11 Serie A Scudetto with AC Milan
    championsLeagues: 0,
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 0,
    note: "Internacional FIFA Club WC Winner, 2009 Golden Boy & 2011 Milan Scudetto (2006–2011)",
  },
  "bale-man-utd": {
    matches: 268,
    goals: 65,
    assists: 68,
    leagueTitles: 0,
    championsLeagues: 0,
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 0,
    note: "Tottenham Hotspur 2x PFA Player of the Year (2006–2013)",
  },
  "suarez-arsenal": {
    matches: 392,
    goals: 238,
    assists: 118,
    leagueTitles: 2, // Nacional 2006, Ajax 2011
    championsLeagues: 0,
    worldCups: 0,
    continentalCups: 1, // 2011 Copa América Player of the Tournament
    ballonDors: 0,
    goldenBoots: 1, // 2009–10 Eredivisie Golden Boot (35 goals)
    note: "Ajax Captain, 2011 Copa América Winner & Liverpool Talisman (2005–2013)",
  },
  "neymar-real-madrid-2013": {
    matches: 258,
    goals: 156,
    assists: 94,
    leagueTitles: 3, // 3 Campeonato Paulista with Santos
    championsLeagues: 1, // 2011 Copa Libertadores
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 2,
    note: "Santos 2011 Copa Libertadores Winner & Puskás Award Winner (2009–2013)",
  },
  "de-bruyne-chelsea-stay": {
    matches: 152,
    goals: 28,
    assists: 48,
    leagueTitles: 1, // 2010–11 Belgian Pro League with Genk
    championsLeagues: 0,
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 0,
    note: "Genk Belgian Champion & Werder Bremen Bundesliga Standout (2008–2013)",
  },
  "salah-chelsea-stay": {
    matches: 142,
    goals: 36,
    assists: 29,
    leagueTitles: 2, // 2013, 2014 Swiss Super League with FC Basel
    championsLeagues: 0,
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 0,
    note: "FC Basel 2x Swiss Champion & Swiss Super League Player of the Year (2010–2014)",
  },
  "reus-healthy": {
    matches: 245,
    goals: 98,
    assists: 68,
    leagueTitles: 0,
    championsLeagues: 0,
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 0,
    note: "2012 German Footballer of the Year & 2013 UCL Finalist (2008–2014)",
  },
  "pogba-juve-stay": {
    matches: 218,
    goals: 38,
    assists: 46,
    leagueTitles: 4, // 2013, 2014, 2015, 2016 Serie A with Juventus
    championsLeagues: 0,
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 0,
    note: "2013 Golden Boy & 4x Consecutive Serie A Champion at Juventus (2011–2016)",
  },
  "neymar-stays-barca": {
    matches: 468,
    goals: 283,
    assists: 174,
    leagueTitles: 2, // 2015, 2016 La Liga
    championsLeagues: 2, // 2011 Libertadores, 2015 UEFA Champions League
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 3, // Including 2015 UCL Top Scorer
    note: "Barcelona 2015 Treble Winner & 105 Goals in 186 Blaugrana Matches (2009–2017)",
  },
  "mbappe-real-2017": {
    matches: 60,
    goals: 27,
    assists: 16,
    leagueTitles: 1, // 2016–17 Ligue 1 with AS Monaco
    championsLeagues: 0,
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 0,
    note: "AS Monaco 2017 Ligue 1 Champion & Golden Boy Winner (2015–2017)",
  },
  "hazard-real-madrid-early": {
    matches: 562,
    goals: 162,
    assists: 148,
    leagueTitles: 3, // 2011 Lille Ligue 1, 2015 & 2017 Chelsea Premier League
    championsLeagues: 0,
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 0,
    note: "Lille Champion, 2x Premier League Winner & 2018 World Cup Silver Ball (2007–2018)",
  },
  "cr7-stays-real-madrid-2018": {
    matches: 915,
    goals: 658,
    assists: 208,
    leagueTitles: 5, // 3 PL, 2 La Liga
    championsLeagues: 5, // 2008, 2014, 2016, 2017, 2018
    worldCups: 0,
    continentalCups: 1, // Euro 2016
    ballonDors: 5, // 2008, 2013, 2014, 2016, 2017
    goldenBoots: 4,
    europeanGoldenShoes: 4,
    note: "5x Ballon d'Or, 5x UCL Winner & 450 Goals in 438 Real Madrid Games (2002–2018)",
  },
  "hazard-stays-chelsea-2019": {
    matches: 620,
    goals: 185,
    assists: 168,
    leagueTitles: 3, // 1 Ligue 1, 2 Premier League
    championsLeagues: 0, // 2x Europa League (2013, 2019)
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 0,
    note: "Chelsea 110 Goals, 2x PL Champion & 2019 Europa League Final Hero (2007–2019)",
  },
  "messi-man-city": {
    matches: 868,
    goals: 704,
    assists: 298,
    leagueTitles: 10, // 10 La Liga titles at Barcelona
    championsLeagues: 4, // 2006, 2009, 2011, 2015
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 6, // 2009, 2010, 2011, 2012, 2015, 2019
    goldenBoots: 7,
    europeanGoldenShoes: 6,
    note: "6x Ballon d'Or, 4x UCL & 10x La Liga Champion at Barcelona (2004–2020)",
  },
  "haaland-man-utd": {
    matches: 98,
    goals: 61,
    assists: 15,
    leagueTitles: 1, // Austrian Bundesliga
    championsLeagues: 0,
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 0,
    note: "Molde & RB Salzburg UCL Breakout Prodigy — 28 Goals in 22 Games (2016–2019)",
  },
  "kane-man-city": {
    matches: 412,
    goals: 248,
    assists: 58,
    leagueTitles: 0,
    championsLeagues: 0,
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 4, // 2016, 2017, 2021 PL Golden Boots + 2018 World Cup Golden Boot
    note: "3x Premier League Golden Boot & 2018 World Cup Golden Boot Winner (2011–2021)",
  },
  "mbappe-liverpool-2022": {
    matches: 332,
    goals: 228,
    assists: 112,
    leagueTitles: 5, // 1 Monaco, 4 PSG (2018, 2019, 2020, 2022)
    championsLeagues: 0,
    worldCups: 1, // 2018 World Cup
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 4, // 4 consecutive Ligue 1 Golden Boots
    note: "2018 World Cup Winner & 4x Ligue 1 Golden Boot at PSG (2015–2022)",
  },
  "bellingham-liverpool": {
    matches: 176,
    goals: 28,
    assists: 28,
    leagueTitles: 0, // 2021 DFB-Pokal with Dortmund
    championsLeagues: 0,
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 0,
    note: "2022–23 Bundesliga Player of the Season at Borussia Dortmund (2019–2023)",
  },
  "kvaratskhelia-osimhen-stay-napoli-2024": {
    matches: 212,
    goals: 54,
    assists: 48,
    leagueTitles: 1, // 2022–23 Serie A Scudetto
    championsLeagues: 0,
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 0,
    note: "2022–23 Serie A MVP & Historic Napoli Scudetto Winner (2018–2024)",
  },
  "baggio-inter-milan-1995": {
    matches: 358,
    goals: 183,
    assists: 92,
    leagueTitles: 1, // 1994–95 Serie A with Juventus
    championsLeagues: 0, // 1993 UEFA Cup Winner
    worldCups: 0, // 1994 World Cup Silver Ball & Finalist
    continentalCups: 0,
    ballonDors: 1, // 1993 Ballon d'Or
    goldenBoots: 0,
    note: "1993 Ballon d'Or Winner, 1993 UEFA Cup & 1995 Juventus Scudetto (1982–1995)",
  },
  "zidane-blackburn-1995": {
    matches: 214,
    goals: 34,
    assists: 48,
    leagueTitles: 0,
    championsLeagues: 0,
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 0,
    note: "Cannes & Bordeaux Ligue 1 Young Player of the Year (1989–1995)",
  },
  "buffon-barcelona-2001": {
    matches: 220,
    goals: 0,
    assists: 0,
    leagueTitles: 0, // 1999 Coppa Italia, 1999 UEFA Cup
    championsLeagues: 0,
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 0,
    note: "Parma 1999 UEFA Cup & Coppa Italia Winner, Serie A Goalkeeper of the Year (1995–2001)",
  },
  "rooney-real-madrid-2004": {
    matches: 77,
    goals: 17,
    assists: 12,
    leagueTitles: 0,
    championsLeagues: 0,
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 0,
    note: "Everton Prodigy & Euro 2004 Team of the Tournament (2002–2004)",
  },
  "buffon-man-city-2007": {
    matches: 446,
    goals: 0,
    assists: 0,
    leagueTitles: 2, // 2002, 2003 Serie A with Juventus
    championsLeagues: 0,
    worldCups: 1, // 2006 FIFA World Cup Winner & Yashin Award
    continentalCups: 0,
    ballonDors: 0, // 2006 Ballon d'Or Runner-Up
    goldenBoots: 0,
    note: "2006 World Cup Winner, 2006 Ballon d'Or Runner-Up & 2x Serie A Champion (1995–2006)",
  },
  "zlatan-stays-inter-2009": {
    matches: 392,
    goals: 178,
    assists: 74,
    leagueTitles: 5, // 2 Ajax, 3 Inter Milan (2007, 2008, 2009)
    championsLeagues: 0,
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 1, // 2008–09 Serie A Capocannoniere (25 goals)
    note: "3x Consecutive Inter Milan Scudetto Winner & 2009 Capocannoniere (1999–2009)",
  },
  "benzema-man-utd-2009": {
    matches: 148,
    goals: 66,
    assists: 27,
    leagueTitles: 4, // 2005, 2006, 2007, 2008 Ligue 1 with Lyon
    championsLeagues: 0,
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 1, // 2007–08 Ligue 1 Top Scorer & Player of the Year
    note: "4x Ligue 1 Champion & 2008 Ligue 1 Player of the Year at Lyon (2004–2009)",
  },
  "balotelli-disciplined-2010": {
    matches: 86,
    goals: 28,
    assists: 15,
    leagueTitles: 3, // 2008, 2009, 2010 Serie A with Inter Milan
    championsLeagues: 1, // 2009–10 UEFA Champions League Treble
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 0,
    note: "2010 Golden Boy & Inter Milan 2010 Champions League Treble Winner (2007–2010)",
  },
  "modric-chelsea-2011": {
    matches: 312,
    goals: 54,
    assists: 64,
    leagueTitles: 3, // 2006, 2007, 2008 Prva HNL with Dinamo Zagreb
    championsLeagues: 0,
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 0,
    note: "3x Croatian Champion & Tottenham Hotspur Player of the Year (2003–2011)",
  },
  "hazard-man-utd-2012": {
    matches: 194,
    goals: 50,
    assists: 53,
    leagueTitles: 1, // 2010–11 Ligue 1 with Lille
    championsLeagues: 0,
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 0,
    note: "Lille 2011 Ligue 1 & Coupe de France Double Winner, 2x Ligue 1 MVP (2007–2012)",
  },
  "lewandowski-real-madrid-2014": {
    matches: 329,
    goals: 182,
    assists: 62,
    leagueTitles: 3, // 1 Lech Poznań, 2 Borussia Dortmund (2011, 2012)
    championsLeagues: 0, // 2013 UCL Finalist (10 goals)
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 2, // 2010 Ekstraklasa, 2014 Bundesliga Torjägerkanone
    note: "2x Bundesliga Champion at Dortmund & 2014 Bundesliga Top Scorer (2006–2014)",
  },
  "kante-arsenal-2016": {
    matches: 158,
    goals: 9,
    assists: 14,
    leagueTitles: 1, // 2015–16 Premier League with Leicester City
    championsLeagues: 0,
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 0,
    note: "2015–16 Leicester City Premier League Champion & Team of the Year (2012–2016)",
  },
  "dembele-injury-free-2017": {
    matches: 78,
    goals: 22,
    assists: 26,
    leagueTitles: 0, // 2016–17 DFB-Pokal Winner with Dortmund
    championsLeagues: 0,
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 0,
    note: "Rennes & Borussia Dortmund 2017 DFB-Pokal Winner — 21 Assists in 16/17 (2015–2017)",
  },
  "rodri-bayern-2019": {
    matches: 172,
    goals: 7,
    assists: 11,
    leagueTitles: 0, // 2018 UEFA Super Cup with Atlético Madrid
    championsLeagues: 0,
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 0,
    note: "Villarreal & Atlético Madrid UEFA Super Cup Winner (2015–2019)",
  },
  "suarez-stays-barca-2020": {
    matches: 675,
    goals: 436,
    assists: 232,
    leagueTitles: 6, // 1 Nacional, 1 Ajax, 4 Barcelona La Liga
    championsLeagues: 1, // 2015 UEFA Champions League
    worldCups: 0,
    continentalCups: 1, // 2011 Copa América
    ballonDors: 0,
    goldenBoots: 3, // Eredivisie, Premier League, La Liga Pichichi
    europeanGoldenShoes: 2, // 2014, 2016 European Golden Shoes
    note: "198 Goals for Barcelona (3rd All-Time), 4x La Liga & 2015 UCL Winner (2005–2020)",
  },
  "cr7-man-city-2021": {
    matches: 1072,
    goals: 783,
    assists: 228,
    leagueTitles: 7, // 3 PL, 2 La Liga, 2 Serie A
    championsLeagues: 5, // 2008, 2014, 2016, 2017, 2018
    worldCups: 0,
    continentalCups: 1, // Euro 2016
    ballonDors: 5,
    goldenBoots: 5, // Including 2020–21 Serie A Capocannoniere (29 goals)
    europeanGoldenShoes: 4,
    note: "5x Ballon d'Or, 5x UCL & 101 Goals in 134 Games at Juventus (2002–2021)",
  },
  "haaland-real-madrid-2022": {
    matches: 187,
    goals: 147,
    assists: 38,
    leagueTitles: 2, // Austrian Bundesliga
    championsLeagues: 0, // 2021 DFB-Pokal Winner
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 1, // 2020–21 UCL Top Scorer (10 goals)
    note: "86 Goals in 89 Games for Borussia Dortmund & 2021 UCL Top Scorer (2016–2022)",
  },
  "messi-barcelona-return-2023": {
    matches: 1028,
    goals: 807,
    assists: 357,
    leagueTitles: 12, // 10 La Liga, 2 Ligue 1
    championsLeagues: 4,
    worldCups: 1, // 2022 FIFA World Cup Winner
    continentalCups: 1, // 2021 Copa América
    ballonDors: 7, // Won 8th in Oct 2023
    goldenBoots: 8,
    europeanGoldenShoes: 6,
    note: "2022 FIFA World Cup Champion, 7x Ballon d'Or & 12x League Champion (2004–2023)",
  },
  "kane-man-utd-2023": {
    matches: 512,
    goals: 318,
    assists: 76,
    leagueTitles: 0,
    championsLeagues: 0,
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 4, // 3x PL Golden Boot, 2018 WC Golden Boot
    note: "Tottenham & England All-Time Top Scorer — 213 Premier League Goals (2011–2023)",
  },
  "eusebio-inter-milan-1966": {
    matches: 198,
    goals: 204,
    assists: 62,
    leagueTitles: 4,
    championsLeagues: 1,
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 1,
    goldenBoots: 3,
    note: "Benfica 1962 European Cup & 1965 Ballon d'Or Winner (1960–1966)",
  },
  "maldini-real-madrid-2002": {
    matches: 642,
    goals: 29,
    assists: 34,
    leagueTitles: 6, // 1988, 1992, 1993, 1994, 1996, 1999 Serie A
    championsLeagues: 3, // 1989, 1990, 1994 European Cups / UCL
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 0,
    note: "AC Milan Captain, 6x Serie A & 3x European Cup Winner (1985–2002)",
  },
  "lampard-barcelona-2005": {
    matches: 398,
    goals: 98,
    assists: 74,
    leagueTitles: 1, // 2004–05 Premier League (record 95 pts)
    championsLeagues: 0,
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0, // 2005 Ballon d'Or Silver Ball
    goldenBoots: 0,
    note: "2005 Premier League Champion, FWA Player of the Year & Ballon d'Or Runner-Up (1995–2005)",
  },
  "de-bruyne-bayern-2015": {
    matches: 225,
    goals: 48,
    assists: 85,
    leagueTitles: 1, // Genk 2011
    championsLeagues: 0, // 2015 DFB-Pokal & DFL-Supercup over Bayern
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 0,
    note: "2014–15 German Footballer of the Year at Wolfsburg — 21 Bundesliga Assists (2008–2015)",
  },
  "whatif-r9-injury-free-1999": {
    matches: 256,
    goals: 214,
    assists: 56,
    leagueTitles: 0,
    championsLeagues: 0, // 1998 UEFA Cup Winner with Inter Milan
    worldCups: 1, // 1994 FIFA World Cup Winner
    continentalCups: 2, // 1997, 1999 Copa América Winner
    ballonDors: 1, // 1997 Ballon d'Or
    goldenBoots: 2,
    europeanGoldenShoes: 1, // 1996–97 European Golden Shoe
    note: "1997 Ballon d'Or, 1997 European Golden Shoe & 2x Copa América Winner (1993–1999)",
  },
  "whatif-ronaldinho-discipline-2007": {
    matches: 442,
    goals: 208,
    assists: 146,
    leagueTitles: 2, // 2005, 2006 La Liga with Barcelona
    championsLeagues: 1, // 2006 UEFA Champions League
    worldCups: 1, // 2002 FIFA World Cup
    continentalCups: 1, // 1999 Copa América
    ballonDors: 1, // 2005 Ballon d'Or
    goldenBoots: 1,
    note: "2005 Ballon d'Or, 2006 UCL Winner & 2x FIFA World Player of the Year (1998–2007)",
  },
  "whatif-neymar-stays-barca-2017": {
    matches: 468,
    goals: 283,
    assists: 174,
    leagueTitles: 2, // 2015, 2016 La Liga
    championsLeagues: 2, // 2011 Copa Libertadores, 2015 UEFA Champions League
    worldCups: 0,
    continentalCups: 0, // 2013 Confederations Cup & 2016 Olympic Gold
    ballonDors: 0,
    goldenBoots: 3, // Including 2014–15 UCL Top Scorer (10 goals)
    note: "2015 Barcelona Treble Winner & 105 Goals in 186 Blaugrana Matches (2009–2017)",
  },
  "whatif-hazard-injury-free-2019": {
    matches: 620,
    goals: 185,
    assists: 168,
    leagueTitles: 3, // 2011 Lille Ligue 1, 2015 & 2017 Chelsea Premier League
    championsLeagues: 0, // 2x UEFA Europa League Winner (2013, 2019)
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 0,
    note: "2x Premier League Champion, 2015 PFA Player of the Year & 2019 Europa League Hero (2007–2019)",
  },
  "redemption-buffon-ucl-2015": {
    matches: 876,
    goals: 0,
    assists: 0,
    leagueTitles: 5, // 2002, 2003, 2012, 2013, 2014 Serie A with Juventus
    championsLeagues: 0,
    worldCups: 1, // 2006 FIFA World Cup Winner
    continentalCups: 0,
    ballonDors: 0, // 2006 Ballon d'Or Silver Ball
    goldenBoots: 0,
    note: "2006 FIFA World Cup Champion, 5x Serie A Winner & 9x Serie A GK of the Year (1995–2014)",
  },
  "redemption-kane-spurs-2019": {
    matches: 292,
    goals: 176,
    assists: 32,
    leagueTitles: 0,
    championsLeagues: 0,
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 3, // 2015–16, 2016–17 PL Golden Boots + 2018 World Cup Golden Boot
    note: "2x Consecutive Premier League Golden Boot & 2018 World Cup Golden Boot Winner (2011–2018)",
  },
  "redemption-gerrard-anfield-2014": {
    matches: 718,
    goals: 176,
    assists: 145,
    leagueTitles: 0,
    championsLeagues: 1, // 2005 UEFA Champions League (Miracle of Istanbul)
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0, // 2005 Ballon d'Or Bronze Ball
    goldenBoots: 0,
    note: "Liverpool Captain, 2005 Istanbul UCL Hero, 2x FA Cup & 2001 UEFA Cup Winner (1998–2013)",
  },
  "redemption-totti-roma-dynasty-2001": {
    matches: 262,
    goals: 75,
    assists: 58,
    leagueTitles: 1, // 2000–01 Serie A Scudetto with AS Roma
    championsLeagues: 0,
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 0,
    goldenBoots: 0,
    note: "AS Roma Captain, 2000–01 Serie A Scudetto Champion & 2x Serie A Footballer of the Year (1993–2001)",
  },
  "cr7-st-evolution-2008": {
    matches: 280,
    goals: 118,
    assists: 62,
    leagueTitles: 2, // 2007, 2008 Premier League
    championsLeagues: 1, // 2008 Champions League
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 1, // 2008 Ballon d'Or
    goldenBoots: 1, // 2007–08 PL Golden Boot (31 goals)
    europeanGoldenShoes: 1, // 2007–08 European Golden Shoe (42 goals)
    note: "2008 Ballon d'Or, UCL Winner & 42-Goal Manchester United Season (2002–2008)",
  },
  "messi-false9-73-goals-2011": {
    matches: 302,
    goals: 204,
    assists: 88,
    leagueTitles: 5, // 2005, 2006, 2009, 2010, 2011 La Liga
    championsLeagues: 3, // 2006, 2009, 2011 UCL
    worldCups: 0,
    continentalCups: 0,
    ballonDors: 3, // 2009, 2010, 2011 Ballon d'Or
    goldenBoots: 2,
    europeanGoldenShoes: 1,
    note: "3x Ballon d'Or & 3x UEFA Champions League Winner at Age 24 (2004–2011)",
  },
};

// ============================================================================
// SCENARIO-SPECIFIC STARTING OVR & PEAK POTENTIAL CALIBRATION
// ============================================================================
const SCENARIO_OVR_POT_CALIBRATION: Record<
  string,
  { startOvr: number; peakPot: number; modifierLabel: string }
> = {
  // 1950s–1970s Golden Era
  "di-stefano-barcelona-1953": {
    startOvr: 95,
    peakPot: 97,
    modifierLabel: "Prime Blond Arrow at Camp Nou",
  },
  "pele-real-madrid-1959": {
    startOvr: 91,
    peakPot: 99,
    modifierLabel: "18-Yr-Old World Cup Champion Prodigy",
  },
  "garrincha-inter-milan-1962": {
    startOvr: 94,
    peakPot: 96,
    modifierLabel: "1962 World Cup Golden Ball Peak (+2 Longevity)",
  },
  "eusebio-man-utd-1966": {
    startOvr: 94,
    peakPot: 96,
    modifierLabel: "1965 Ballon d'Or & 1966 WC Golden Boot Peak",
  },
  "eusebio-inter-milan-1966": {
    startOvr: 94,
    peakPot: 96,
    modifierLabel: "Black Panther Serie A Move",
  },
  "george-best-disciplined-1968": {
    startOvr: 93,
    peakPot: 97,
    modifierLabel: "Disciplined Belfast Boy (+3 POT Ceiling)",
  },
  "cruyff-stays-ajax-1973": {
    startOvr: 96,
    peakPot: 98,
    modifierLabel: "3-Peat European Cup Total Football Peak",
  },
  "beckenbauer-real-madrid-1974": {
    startOvr: 96,
    peakPot: 97,
    modifierLabel: "Der Kaiser 1974 World Cup Champion Peak",
  },
  "maradona-sheffield-utd-1978": {
    startOvr: 82,
    peakPot: 98,
    modifierLabel: "17-Yr-Old Argentinos Wonderkid in England",
  },

  // 1980s–1990s Classics
  "zico-ac-milan-1983": {
    startOvr: 93,
    peakPot: 95,
    modifierLabel: "Peak White Pelé Arrives at San Siro",
  },
  "maradona-juventus-1984": {
    startOvr: 93,
    peakPot: 98,
    modifierLabel: "23-Yr-Old El Pibe de Oro Paired with Platini",
  },
  "baggio-stays-fiorentina-1990": {
    startOvr: 90,
    peakPot: 95,
    modifierLabel: "23-Yr-Old Viola Idol (+1 Loyalty POT)",
  },
  "gazza-injury-free-1991": {
    startOvr: 88,
    peakPot: 94,
    modifierLabel: "Uninjured 1991 FA Cup Final (+4 POT Ceiling)",
  },
  "van-basten-unbroken-1992": {
    startOvr: 95,
    peakPot: 98,
    modifierLabel: "Unbroken Ankle 3x Ballon d'Or Winner (+3 POT)",
  },
  "cantona-stays-leeds-1992": {
    startOvr: 88,
    peakPot: 92,
    modifierLabel: "1992 First Division Champion Catalyst",
  },
  "baggio-inter-milan-1995": {
    startOvr: 92,
    peakPot: 94,
    modifierLabel: "Divine Ponytail 1993 Ballon d'Or Form",
  },
  "zidane-blackburn-1995": {
    startOvr: 86,
    peakPot: 96,
    modifierLabel: "23-Yr-Old Bordeaux Playmaker in Ewood Park",
  },
  "shearer-man-utd-1996": {
    startOvr: 92,
    peakPot: 94,
    modifierLabel: "Euro '96 Golden Boot Prime Striker",
  },
  "r9-stays-barcelona-1997": {
    startOvr: 94,
    peakPot: 99,
    modifierLabel: "20-Yr-Old 47-Goal Phenomenon (+2 POT Ceiling)",
  },
  "del-piero-uninjured-1998": {
    startOvr: 91,
    peakPot: 95,
    modifierLabel: "No 1998 Knee Ligament Tear (+3 POT Ceiling)",
  },
  "r9-healthy": {
    startOvr: 96,
    peakPot: 99,
    modifierLabel: "Unbroken Knees O Fenômeno (+2 POT Ceiling)",
  },
  "whatif-r9-injury-free-1999": {
    startOvr: 96,
    peakPot: 99,
    modifierLabel: "Unbroken Knees O Fenômeno (+2 POT Ceiling)",
  },
  "batistuta-man-utd-1999": {
    startOvr: 91,
    peakPot: 92,
    modifierLabel: "30-Yr-Old Batigol Treble Striker",
  },

  // 2000s Galacticos & Icons
  "zlatan-arsenal": {
    startOvr: 80,
    peakPot: 94,
    modifierLabel: "19-Yr-Old Malmö Prodigy Under Wenger (+1 POT)",
  },
  "buffon-barcelona-2001": {
    startOvr: 89,
    peakPot: 96,
    modifierLabel: "23-Yr-Old World-Record GK at Camp Nou",
  },
  "lampard-west-ham-stay": {
    startOvr: 83,
    peakPot: 92,
    modifierLabel: "22-Yr-Old Upton Park Midfield Engine",
  },
  "owen-injury-free-2001": {
    startOvr: 90,
    peakPot: 95,
    modifierLabel: "Healthy Hamstrings 2001 Ballon d'Or Winner (+4 POT)",
  },
  "redemption-totti-roma-dynasty-2001": {
    startOvr: 91,
    peakPot: 95,
    modifierLabel: "25-Yr-Old Scudetto Champion King of Rome (+2 POT)",
  },
  "maldini-real-madrid-2002": {
    startOvr: 92,
    peakPot: 94,
    modifierLabel: "33-Yr-Old Defensive Master at Bernabéu",
  },
  "cr7-arsenal": {
    startOvr: 81,
    peakPot: 98,
    modifierLabel: "18-Yr-Old Sporting Wonderkid Under Wenger",
  },
  "ronaldinho-man-utd-2003": {
    startOvr: 89,
    peakPot: 97,
    modifierLabel: "23-Yr-Old World Cup Winner at Old Trafford",
  },
  "messi-real-madrid": {
    startOvr: 83,
    peakPot: 99,
    modifierLabel: "18-Yr-Old Prodigy Crossing El Clásico",
  },
  "totti-real-madrid-2004": {
    startOvr: 92,
    peakPot: 94,
    modifierLabel: "27-Yr-Old Galáctico No. 10 in Prime",
  },
  "rooney-real-madrid-2004": {
    startOvr: 86,
    peakPot: 95,
    modifierLabel: "18-Yr-Old Euro 2004 Sensation (+2 POT Ceiling)",
  },
  "gerrard-chelsea": {
    startOvr: 90,
    peakPot: 93,
    modifierLabel: "25-Yr-Old Istanbul UCL Winner Under Mourinho",
  },
  "lampard-barcelona-2005": {
    startOvr: 90,
    peakPot: 93,
    modifierLabel: "2005 Ballon d'Or Silver Ball Box-to-Box Peak",
  },
  "adriano-emperor-unbroken-2005": {
    startOvr: 91,
    peakPot: 96,
    modifierLabel: "Unbroken Emperor Full Potential (+5 POT Ceiling)",
  },
  "ronaldinho-focused": {
    startOvr: 96,
    peakPot: 98,
    modifierLabel: "Disciplined 2006 Ballon d'Or King (+2 POT & Longevity)",
  },
  "whatif-ronaldinho-discipline-2007": {
    startOvr: 94,
    peakPot: 98,
    modifierLabel: "Rededicated 27-Yr-Old Gaucho (+2 POT & Longevity)",
  },
  "zidane-unretires": {
    startOvr: 91,
    peakPot: 93,
    modifierLabel: "34-Yr-Old 2006 World Cup Golden Ball Encore",
  },
  "henry-barcelona-2006": {
    startOvr: 94,
    peakPot: 95,
    modifierLabel: "28-Yr-Old Arsenal King in Peak Scoring Form",
  },
  "riquelme-conquers-europe-2006": {
    startOvr: 89,
    peakPot: 93,
    modifierLabel: "Converted 2006 UCL Semifinal Penalty (+3 POT)",
  },
  "buffon-man-city-2007": {
    startOvr: 93,
    peakPot: 95,
    modifierLabel: "29-Yr-Old World Cup Champion GK",
  },
  "rooney-longevity": {
    startOvr: 91,
    peakPot: 95,
    modifierLabel: "24-Yr-Old Ironman Conditioning (+2 POT & Longevity)",
  },
  "kaka-healthy": {
    startOvr: 92,
    peakPot: 95,
    modifierLabel: "Injury-Free 2007 Ballon d'Or Winner at Madrid (+2 POT)",
  },
  "robben-stays-real-madrid-2009": {
    startOvr: 89,
    peakPot: 94,
    modifierLabel: "25-Yr-Old Flying Dutchman Alongside CR7",
  },
  "zlatan-stays-inter-2009": {
    startOvr: 91,
    peakPot: 94,
    modifierLabel: "27-Yr-Old Capocannoniere Under Mourinho",
  },
  "benzema-man-utd-2009": {
    startOvr: 85,
    peakPot: 94,
    modifierLabel: "21-Yr-Old Lyon Prodigy Under Sir Alex",
  },

  // 2010s Modern Era
  "lewandowski-blackburn": {
    startOvr: 81,
    peakPot: 94,
    modifierLabel: "21-Yr-Old Lech Poznań Breakout (No Ash Cloud)",
  },
  "balotelli-disciplined-2010": {
    startOvr: 84,
    peakPot: 94,
    modifierLabel: "Disciplined 2010 Golden Boy Winner (+6 POT Ceiling)",
  },
  "torres-healthy-liverpool-2010": {
    startOvr: 91,
    peakPot: 94,
    modifierLabel: "Uninjured Knee El Niño at Anfield (+3 POT)",
  },
  "aguero-real-madrid": {
    startOvr: 88,
    peakPot: 94,
    modifierLabel: "23-Yr-Old Kun Crossing Madrid Divide",
  },
  "pato-fitness": {
    startOvr: 86,
    peakPot: 94,
    modifierLabel: "Injury-Free Milan Golden Boy (+6 POT Ceiling)",
  },
  "modric-chelsea-2011": {
    startOvr: 87,
    peakPot: 94,
    modifierLabel: "25-Yr-Old Spurs Playmaker Moving to Stamford Bridge",
  },
  "hazard-man-utd-2012": {
    startOvr: 86,
    peakPot: 94,
    modifierLabel: "21-Yr-Old 2x Ligue 1 MVP Joining Ferguson",
  },
  "bale-man-utd": {
    startOvr: 90,
    peakPot: 94,
    modifierLabel: "24-Yr-Old 2x PFA Player of the Year",
  },
  "suarez-arsenal": {
    startOvr: 90,
    peakPot: 95,
    modifierLabel: "26-Yr-Old £40M+£1 Emirates Clauses Triggered",
  },
  "neymar-real-madrid-2013": {
    startOvr: 88,
    peakPot: 96,
    modifierLabel: "21-Yr-Old Santos Prince in White (+2 POT)",
  },
  "de-bruyne-chelsea-stay": {
    startOvr: 82,
    peakPot: 94,
    modifierLabel: "22-Yr-Old Trusted Chelsea Starter (+1 POT)",
  },
  "salah-chelsea-stay": {
    startOvr: 81,
    peakPot: 93,
    modifierLabel: "22-Yr-Old Basel Flier Given Stamford Bridge Role",
  },
  "reus-healthy": {
    startOvr: 89,
    peakPot: 94,
    modifierLabel: "Uninjured 2014 Bundesliga MVP (+3 POT Ceiling)",
  },
  "lewandowski-real-madrid-2014": {
    startOvr: 90,
    peakPot: 95,
    modifierLabel: "25-Yr-Old 4-Goal Dortmund Hero at Bernabéu",
  },
  "redemption-gerrard-anfield-2014": {
    startOvr: 88,
    peakPot: 90,
    modifierLabel: "33-Yr-Old Captain Lifting 2014 Premier League",
  },
  "redemption-buffon-ucl-2015": {
    startOvr: 90,
    peakPot: 92,
    modifierLabel: "37-Yr-Old Juventus Captain 2015 Berlin Glory",
  },
  "de-bruyne-bayern-2015": {
    startOvr: 88,
    peakPot: 94,
    modifierLabel: "24-Yr-Old Bundesliga Player of the Year at Bayern",
  },
  "kante-arsenal-2016": {
    startOvr: 88,
    peakPot: 92,
    modifierLabel: "25-Yr-Old Leicester Miracle Engine Under Wenger",
  },
  "pogba-juve-stay": {
    startOvr: 89,
    peakPot: 94,
    modifierLabel: "23-Yr-Old Juventus #10 Dynasty (+3 POT Ceiling)",
  },
  "neymar-stays-barca": {
    startOvr: 94,
    peakPot: 97,
    modifierLabel: "25-Yr-Old Camp Nou Heir (+3 POT Ceiling)",
  },
  "whatif-neymar-stays-barca-2017": {
    startOvr: 94,
    peakPot: 97,
    modifierLabel: "25-Yr-Old Camp Nou Heir (+3 POT Ceiling)",
  },
  "mbappe-real-2017": {
    startOvr: 85,
    peakPot: 97,
    modifierLabel: "18-Yr-Old Monaco Golden Boy at Real Madrid (+2 POT)",
  },
  "dembele-injury-free-2017": {
    startOvr: 84,
    peakPot: 94,
    modifierLabel: "Uninjured Two-Footed Prodigy (+3 POT Ceiling)",
  },
  "hazard-real-madrid-early": {
    startOvr: 91,
    peakPot: 94,
    modifierLabel: "26-Yr-Old Prime Chelsea Magician in 2017",
  },
  "cr7-stays-real-madrid-2018": {
    startOvr: 94,
    peakPot: 95,
    modifierLabel: "33-Yr-Old 450-Goal Bernabéu Legend",
  },
  "hazard-stays-chelsea-2019": {
    startOvr: 92,
    peakPot: 94,
    modifierLabel: "28-Yr-Old Europa League Final Hero at Chelsea",
  },
  "whatif-hazard-injury-free-2019": {
    startOvr: 92,
    peakPot: 95,
    modifierLabel: "Injury-Free Galáctico #7 (+3 POT Ceiling)",
  },
  "redemption-kane-spurs-2019": {
    startOvr: 91,
    peakPot: 94,
    modifierLabel: "25-Yr-Old Spurs Captain Conquering Europe",
  },
  "rodri-bayern-2019": {
    startOvr: 85,
    peakPot: 94,
    modifierLabel: "23-Yr-Old Atlético Metronome in Munich",
  },

  // 2020s Contemporary Era
  "messi-man-city": {
    startOvr: 94,
    peakPot: 95,
    modifierLabel: "33-Yr-Old 6x Ballon d'Or Reunion with Pep",
  },
  "haaland-man-utd": {
    startOvr: 83,
    peakPot: 96,
    modifierLabel: "19-Yr-Old Salzburg Prodigy Under Solskjær",
  },
  "suarez-stays-barca-2020": {
    startOvr: 89,
    peakPot: 90,
    modifierLabel: "33-Yr-Old El Pistolero Keeping Camp Nou Crown",
  },
  "kane-man-city": {
    startOvr: 91,
    peakPot: 94,
    modifierLabel: "28-Yr-Old Playmaker #9 in Guardiola's Machine",
  },
  "cr7-man-city-2021": {
    startOvr: 91,
    peakPot: 92,
    modifierLabel: "36-Yr-Old Serie A Capocannoniere at Etihad",
  },
  "mbappe-liverpool-2022": {
    startOvr: 92,
    peakPot: 96,
    modifierLabel: "23-Yr-Old World Cup Final Hat-Trick Speedster",
  },
  "haaland-real-madrid-2022": {
    startOvr: 90,
    peakPot: 96,
    modifierLabel: "21-Yr-Old Dortmund Goal Machine at Bernabéu",
  },
  "bellingham-liverpool": {
    startOvr: 87,
    peakPot: 95,
    modifierLabel: "20-Yr-Old Bundesliga MVP Under Klopp",
  },
  "messi-barcelona-return-2023": {
    startOvr: 91,
    peakPot: 92,
    modifierLabel: "36-Yr-Old World Cup Champion Last Dance",
  },
  "kane-man-utd-2023": {
    startOvr: 91,
    peakPot: 93,
    modifierLabel: "30-Yr-Old All-Time Spurs Scorer Chasing Shearer",
  },
  "kvaratskhelia-osimhen-stay-napoli-2024": {
    startOvr: 87,
    peakPot: 93,
    modifierLabel: "23-Yr-Old Scudetto MVP Dynasty (+2 POT)",
  },
  "cr7-st-evolution-2008": {
    startOvr: 94,
    peakPot: 99,
    modifierLabel: "42-Goal Winger Evolving into #9 Poacher (60+ Goal Ceiling)",
  },
  "messi-false9-73-goals-2011": {
    startOvr: 96,
    peakPot: 99,
    modifierLabel: "False 9 Tactical Apex (73-Goal Historic Peak)",
  },
};

export function computeScenarioPlayerProfile(
  scenario: TimeTravelScenario,
): ScenarioPlayerProfile {
  const enriched = enrichTimeTravelScenario(scenario);
  const cleanName = enriched.player.trim().toLowerCase();
  const template = RAW_PLAYERS.find(
    (p) => p.name.trim().toLowerCase() === cleanName,
  );

  const position: string = template?.type || "ST";
  const nationality = template?.nation || "International";
  const birthYear =
    template?.birthYear || enriched.startYear - enriched.startAge;

  const basePrimeAtts = (
    template ? getFullAttributes(template) : { ...baseAtts.ST }
  ) as unknown as PlayerAttributes;
  const baseTemplateOvr = calculateOvr(basePrimeAtts, position);

  const primeAttributes: PlayerAttributes = { ...basePrimeAtts };
  if (enriched.boosts) {
    for (const [k, v] of Object.entries(enriched.boosts)) {
      if (typeof v === "number") {
        const key = k as keyof PlayerAttributes;
        primeAttributes[key] = Math.min(
          99,
          Math.max(primeAttributes[key] || 50, v),
        );
      }
    }
  }

  const rawPrimeOvr = calculateOvr(primeAttributes, position);
  const calibratedBasePot = template
    ? getCalibratedPlayerPotential(template, enriched.startAge, baseTemplateOvr)
    : rawPrimeOvr;
  const baselinePot = Math.min(
    99,
    Math.max(baseTemplateOvr, calibratedBasePot, 86),
  );

  const age = enriched.startAge;
  const scenarioCalib = SCENARIO_OVR_POT_CALIBRATION[enriched.id];
  const ovrMode: TimeMachineOvrMode =
    enriched.ovrMode ||
    (enriched.scenarioStartOvr !== undefined &&
    enriched.scenarioPeakPot !== undefined
      ? "custom"
      : enriched.forcePrimeOvr
        ? "prime"
        : "scenario");

  // 1. Resolve Peak Potential (POT) based on scenario story, theme, and custom settings
  let peakPot = Math.min(99, Math.max(rawPrimeOvr, baselinePot));
  let scenarioModifierLabel =
    enriched.scenarioModifierLabel ||
    scenarioCalib?.modifierLabel ||
    "Standard Historical Trajectory";

  if (ovrMode === "custom" && enriched.scenarioPeakPot !== undefined) {
    peakPot = Math.min(99, Math.max(72, Math.round(enriched.scenarioPeakPot)));
    scenarioModifierLabel = `Custom Machine Ceiling (${peakPot} POT)`;
  } else if (scenarioCalib) {
    peakPot = scenarioCalib.peakPot;
  } else {
    // Theme-based potential ceiling adjustments when no explicit scenario entry exists
    if (enriched.theme === "injury") {
      peakPot = Math.min(99, Math.max(peakPot, baselinePot + 3));
      scenarioModifierLabel = "Unbroken Fitness Ceiling (+3 POT)";
    } else if (enriched.theme === "redemption") {
      peakPot = Math.min(99, Math.max(peakPot, baselinePot + 2));
      scenarioModifierLabel = "Full Discipline Ceiling (+2 POT)";
    } else if (enriched.theme === "golden-era" || enriched.theme === "manager") {
      peakPot = Math.min(99, Math.max(peakPot, baselinePot + 1));
      scenarioModifierLabel = "Tactical Dynasty Synergy (+1 POT)";
    } else if (enriched.theme === "cross-era") {
      peakPot = Math.min(99, Math.max(peakPot, baselinePot + 1));
      scenarioModifierLabel = `Temporal Paradox Peak (${enriched.startYear})`;
    } else if (age <= 20) {
      peakPot = Math.min(99, Math.max(peakPot, baselinePot + 1));
      scenarioModifierLabel = `Wonderkid Divergence Runway (Age ${age})`;
    }
  }

  // 2. Resolve Starting OVR based on scenario story, age curve, and mode
  const isPrimeMode = Boolean(
    ovrMode === "prime" ||
      (ovrMode === "scenario" &&
        (enriched.theme === "cross-era" || enriched.forcePrimeOvr)),
  );

  const computeAgeCurvedOvr = (pot: number, playerAge: number): number => {
    if (playerAge <= 16) return Math.max(74, Math.min(83, pot - 14));
    if (playerAge === 17) return Math.max(77, Math.min(85, pot - 12));
    if (playerAge === 18) return Math.max(79, Math.min(88, pot - 10));
    if (playerAge === 19) return Math.max(81, Math.min(90, pot - 8));
    if (playerAge === 20) return Math.max(83, Math.min(92, pot - 6));
    if (playerAge === 21) return Math.max(85, Math.min(94, pot - 4));
    if (playerAge === 22) return Math.max(86, Math.min(95, pot - 3));
    if (playerAge === 23) return Math.max(88, Math.min(96, pot - 2));
    if (playerAge >= 24 && playerAge <= 29) return pot;
    if (playerAge === 30) return Math.max(87, pot - 1);
    if (playerAge === 31 || playerAge === 32) return Math.max(86, pot - 2);
    if (playerAge === 33) return Math.max(85, pot - 3);
    if (playerAge === 34) return Math.max(84, pot - 4);
    return Math.max(82, pot - 5);
  };

  const baselineAgeOvr = computeAgeCurvedOvr(baselinePot, age);
  let targetStartOvr = peakPot;

  if (ovrMode === "custom" && enriched.scenarioStartOvr !== undefined) {
    targetStartOvr = Math.min(
      peakPot,
      Math.max(68, Math.round(enriched.scenarioStartOvr)),
    );
  } else if (isPrimeMode) {
    targetStartOvr = peakPot;
  } else if (ovrMode === "age-curved") {
    targetStartOvr = computeAgeCurvedOvr(peakPot, age);
  } else if (scenarioCalib) {
    targetStartOvr = Math.min(peakPot, scenarioCalib.startOvr);
  } else {
    targetStartOvr = computeAgeCurvedOvr(peakPot, age);
    if (enriched.theme === "injury" || enriched.theme === "redemption") {
      targetStartOvr = Math.min(peakPot, targetStartOvr + 1);
    }
  }

  // Ensure peakPot is never lower than targetStartOvr
  peakPot = Math.max(peakPot, targetStartOvr);

  // 3. Apply Physical Profile & Hidden Attribute Modifiers
  const physicalProfile: TimeMachinePhysicalProfile =
    enriched.physicalProfile ||
    (enriched.theme === "injury"
      ? "injury-immune"
      : enriched.theme === "redemption"
        ? "ironman"
        : "authentic");
  const preCareerMode: TimeMachinePreCareerMode =
    enriched.preCareerMode ||
    (enriched.theme === "cross-era" ? "fresh-slate" : "verified");
  const loyaltyMode: TimeMachineLoyaltyMode = enriched.loyaltyMode || "normal";

  const resolvedHiddenBoosts = {
    injuryRisk:
      enriched.hiddenBoosts?.injuryRisk ??
      (basePrimeAtts.injuryRisk || 38),
    longevity:
      enriched.hiddenBoosts?.longevity ??
      (basePrimeAtts.longevity || 72),
    clutchFactor:
      enriched.hiddenBoosts?.clutchFactor ??
      (basePrimeAtts.clutchFactor || 85),
    bigMatchPerformance:
      enriched.hiddenBoosts?.bigMatchPerformance ??
      (basePrimeAtts.bigMatchPerformance || 85),
    consistency:
      enriched.hiddenBoosts?.consistency ??
      (basePrimeAtts.consistency || 85),
  };

  if (physicalProfile === "injury-immune") {
    resolvedHiddenBoosts.injuryRisk = Math.min(
      resolvedHiddenBoosts.injuryRisk,
      5,
    );
    resolvedHiddenBoosts.longevity = Math.max(
      resolvedHiddenBoosts.longevity,
      90,
    );
    primeAttributes.stamina = Math.max(primeAttributes.stamina || 80, 93);
  } else if (physicalProfile === "ironman") {
    resolvedHiddenBoosts.injuryRisk = Math.min(
      resolvedHiddenBoosts.injuryRisk,
      10,
    );
    resolvedHiddenBoosts.longevity = Math.max(
      resolvedHiddenBoosts.longevity,
      97,
    );
    resolvedHiddenBoosts.consistency = Math.max(
      resolvedHiddenBoosts.consistency,
      94,
    );
    primeAttributes.stamina = Math.max(primeAttributes.stamina || 80, 95);
  } else if (physicalProfile === "peak-form") {
    resolvedHiddenBoosts.injuryRisk = Math.min(
      resolvedHiddenBoosts.injuryRisk,
      8,
    );
    resolvedHiddenBoosts.longevity = Math.max(
      resolvedHiddenBoosts.longevity,
      95,
    );
    resolvedHiddenBoosts.clutchFactor = Math.max(
      resolvedHiddenBoosts.clutchFactor,
      97,
    );
    resolvedHiddenBoosts.bigMatchPerformance = Math.max(
      resolvedHiddenBoosts.bigMatchPerformance,
      97,
    );
    resolvedHiddenBoosts.consistency = Math.max(
      resolvedHiddenBoosts.consistency,
      96,
    );
    primeAttributes.stamina = Math.max(primeAttributes.stamina || 80, 96);
    primeAttributes.composure = Math.max(primeAttributes.composure || 80, 96);
  }

  primeAttributes.injuryRisk = resolvedHiddenBoosts.injuryRisk;
  primeAttributes.longevity = resolvedHiddenBoosts.longevity;
  primeAttributes.clutchFactor = resolvedHiddenBoosts.clutchFactor;
  primeAttributes.bigMatchPerformance =
    resolvedHiddenBoosts.bigMatchPerformance;
  primeAttributes.consistency = resolvedHiddenBoosts.consistency;

  // Scale primeAttributes so calculateOvr matches peakPot
  for (let step = 0; step < 14; step++) {
    const cur = calculateOvr(primeAttributes, position);
    if (cur === peakPot) break;
    const delta = cur < peakPot ? 1 : -1;
    for (const k of Object.keys(primeAttributes) as (keyof PlayerAttributes)[]) {
      if (
        [
          "longevity",
          "injuryRisk",
          "leadership",
          "clutchFactor",
          "consistency",
          "bigMatchPerformance",
        ].includes(String(k))
      ) {
        continue;
      }
      if (
        position !== "GK" &&
        [
          "reflexes",
          "diving",
          "handling",
          "kicking",
          "gkPositioning",
          "gkReflexes",
          "gkDiving",
          "gkHandling",
          "gkKicking",
        ].includes(String(k))
      ) {
        continue;
      }
      primeAttributes[k] = Math.min(
        99,
        Math.max(30, (primeAttributes[k] as number) + delta),
      ) as any;
    }
  }

  const startingAttributes: PlayerAttributes = { ...primeAttributes };
  if (targetStartOvr < peakPot) {
    const gap = peakPot - targetStartOvr;
    const isYoung = age < 24;
    const physicalKeys: (keyof PlayerAttributes)[] = [
      "pace",
      "acceleration",
      "agility",
      "balance",
      "stamina",
    ];
    const mentalTechKeys: (keyof PlayerAttributes)[] = [
      "composure",
      "positioning",
      "vision",
      "passing",
      "longPassing",
      "finishing",
      "shotPower",
      "longShots",
      "volleys",
      "penalties",
      "dribbling",
      "ballControl",
      "crossing",
      "freeKicks",
      "curve",
      "heading",
      "strength",
      "tackling",
      "interceptions",
      "defensiveAwareness",
    ];

    if (isYoung) {
      // Young prodigies already have explosive physicals; technical/mental maturity develops toward peakPot
      for (const k of physicalKeys) {
        startingAttributes[k] = Math.max(
          65,
          primeAttributes[k] - Math.floor(gap * 0.35),
        );
      }
      for (const k of mentalTechKeys) {
        startingAttributes[k] = Math.max(
          50,
          primeAttributes[k] - Math.round(gap * 1.15),
        );
      }
    } else {
      // Veterans retain full technical/mental mastery while physical burst adjusts slightly
      for (const k of physicalKeys) {
        startingAttributes[k] = Math.max(
          68,
          primeAttributes[k] - Math.round(gap * 1.5),
        );
      }
      for (const k of mentalTechKeys) {
        startingAttributes[k] = Math.max(
          55,
          primeAttributes[k] - Math.floor(gap * 0.4),
        );
      }
    }

    // Fine-tune startingAttributes so calculateOvr matches targetStartOvr
    for (let step = 0; step < 14; step++) {
      const cur = calculateOvr(startingAttributes, position);
      if (cur === targetStartOvr) break;
      const delta = cur < targetStartOvr ? 1 : -1;
      for (const k of Object.keys(
        startingAttributes,
      ) as (keyof PlayerAttributes)[]) {
        if (
          [
            "longevity",
            "injuryRisk",
            "leadership",
            "clutchFactor",
            "consistency",
            "bigMatchPerformance",
          ].includes(String(k))
        ) {
          continue;
        }
        if (
          position !== "GK" &&
          [
            "reflexes",
            "diving",
            "handling",
            "kicking",
            "gkPositioning",
            "gkReflexes",
            "gkDiving",
            "gkHandling",
            "gkKicking",
          ].includes(String(k))
        ) {
          continue;
        }
        startingAttributes[k] = Math.min(
          99,
          Math.max(30, (startingAttributes[k] as number) + delta),
        ) as any;
      }
    }
  }

  startingAttributes.injuryRisk = resolvedHiddenBoosts.injuryRisk;
  startingAttributes.longevity = resolvedHiddenBoosts.longevity;
  startingAttributes.clutchFactor = resolvedHiddenBoosts.clutchFactor;
  startingAttributes.bigMatchPerformance =
    resolvedHiddenBoosts.bigMatchPerformance;
  startingAttributes.consistency = resolvedHiddenBoosts.consistency;

  const startOvr = calculateOvr(startingAttributes, position);
  const scenarioOvrDelta = startOvr - baselineAgeOvr;
  const scenarioPotDelta = peakPot - baselinePot;

  const realCareerTotals = getRealLifeStatsForPlayer(
    enriched.player,
    position,
    peakPot,
  );

  // 4. Pre-scenario career baseline based on preCareerMode
  let preCareerStats: ScenarioPreCareerStats;
  const snapshot =
    enriched.preCareerSnapshot ||
    EXTRA_VERIFIED_PRE_SCENARIO_SNAPSHOTS[enriched.id] ||
    VERIFIED_PRE_SCENARIO_SNAPSHOTS[enriched.id];

  if (preCareerMode === "fresh-slate") {
    preCareerStats = {
      totalMatches: 0,
      totalGoals: 0,
      totalAssists: 0,
      leagueTitles: 0,
      championsLeagues: 0,
      worldCups: 0,
      continentalCups: 0,
      ballonDors: 0,
      goldenBoots: 0,
      europeanGoldenShoes: 0,
      careerNote: `Fresh Zero-Stat Slate in ${enriched.startYear}`,
    };
  } else if (preCareerMode === "full-career") {
    preCareerStats = {
      totalMatches: realCareerTotals.appearances,
      totalGoals: realCareerTotals.goals,
      totalAssists: realCareerTotals.assists,
      leagueTitles: realCareerTotals.leagueTitles,
      championsLeagues: realCareerTotals.championsLeagues,
      worldCups: realCareerTotals.worldCups,
      continentalCups: 0,
      ballonDors: realCareerTotals.ballonDors,
      goldenBoots: realCareerTotals.goldenBoots,
      europeanGoldenShoes: realCareerTotals.europeanGoldenShoes,
      careerNote: `Full Real-Life Career Legacy Carried into ${enriched.startYear}`,
    };
  } else if (snapshot) {
    preCareerStats = {
      totalMatches: snapshot.matches,
      totalGoals: snapshot.goals,
      totalAssists: snapshot.assists,
      leagueTitles: snapshot.leagueTitles,
      championsLeagues: snapshot.championsLeagues,
      worldCups: snapshot.worldCups,
      continentalCups: snapshot.continentalCups || 0,
      ballonDors: snapshot.ballonDors,
      goldenBoots: snapshot.goldenBoots || 0,
      europeanGoldenShoes: snapshot.europeanGoldenShoes || 0,
      careerNote:
        snapshot.note ||
        `Verified Career Record Prior to ${enriched.startYear}`,
    };
  } else {
    const estimated = estimateAccuratePreCareerSnapshot({
      playerName: enriched.player,
      startAge: age,
      startYear: enriched.startYear,
      realCareerTotals,
    });
    preCareerStats = {
      totalMatches: estimated.matches,
      totalGoals: estimated.goals,
      totalAssists: estimated.assists,
      leagueTitles: estimated.leagueTitles,
      championsLeagues: estimated.championsLeagues,
      worldCups: estimated.worldCups,
      continentalCups: estimated.continentalCups || 0,
      ballonDors: estimated.ballonDors,
      goldenBoots: estimated.goldenBoots || 0,
      europeanGoldenShoes: estimated.europeanGoldenShoes || 0,
      careerNote:
        estimated.note ||
        `Verified Career Baseline Prior to ${enriched.startYear} (Age ${age})`,
    };
  }

  // 5. Resolve Positional Evolution Arc & Tactical Scoring Role
  const pLower = enriched.player.trim().toLowerCase();
  let resolvedRoleEvolution: TimeMachineRoleEvolution =
    enriched.roleEvolution && enriched.roleEvolution !== "default"
      ? enriched.roleEvolution
      : "keep-role";
  let resolvedEvolutionAge = enriched.evolutionAge || Math.max(age + 2, 26);
  let resolvedTargetPos = enriched.targetEvolutionPosition || position;
  let resolvedScoringFocus: TimeMachineScoringFocus =
    enriched.scoringFocus && enriched.scoringFocus !== "default"
      ? enriched.scoringFocus
      : "balanced";
  let evolutionLabel = `Natural ${position} Role`;

  if (!enriched.roleEvolution || enriched.roleEvolution === "default") {
    if (pLower.includes("cristiano ronaldo") || pLower === "cr7") {
      if (age <= 29) {
        resolvedRoleEvolution = "winger-to-st";
        resolvedEvolutionAge = Math.max(age + 1, Math.min(28, age + 3));
        resolvedTargetPos = "ST";
        evolutionLabel = `LW → ST Complete #9 Poacher (Age ${resolvedEvolutionAge})`;
      } else {
        resolvedRoleEvolution = "winger-to-st";
        resolvedEvolutionAge = age;
        resolvedTargetPos = "ST";
        evolutionLabel = `ST Penalty-Box & UCL Knockout Predator`;
      }
    } else if (pLower.includes("lionel messi") || pLower === "messi") {
      if (age <= 25) {
        resolvedRoleEvolution = "winger-to-cam";
        resolvedEvolutionAge = Math.max(age + 1, 24);
        resolvedTargetPos = "CF";
        evolutionLabel = `RW → False 9 / CAM Total Creator (Age ${resolvedEvolutionAge})`;
      } else {
        resolvedRoleEvolution = "winger-to-cam";
        resolvedEvolutionAge = age;
        resolvedTargetPos = "CAM";
        evolutionLabel = `False 9 / #10 Supreme Playmaker-Scorer`;
      }
    } else if (
      pLower.includes("thierry henry") ||
      pLower.includes("gareth bale") ||
      pLower.includes("kylian mbapp") ||
      pLower.includes("mohamed salah")
    ) {
      resolvedRoleEvolution = "winger-to-st";
      resolvedEvolutionAge = Math.max(age + 1, 24);
      resolvedTargetPos = "ST";
      evolutionLabel = `${position} → ST Inside Forward Evolution (Age ${resolvedEvolutionAge})`;
    } else if (
      pLower.includes("neymar") ||
      pLower.includes("ronaldinho") ||
      pLower.includes("eden hazard") ||
      pLower.includes("marco reus")
    ) {
      resolvedRoleEvolution = "winger-to-cam";
      resolvedEvolutionAge = Math.max(age + 2, 26);
      resolvedTargetPos = "CAM";
      evolutionLabel = `${position} → CAM Central #10 Evolution (Age ${resolvedEvolutionAge})`;
    } else if (
      pLower.includes("wayne rooney") ||
      pLower.includes("harry kane") ||
      pLower.includes("karim benzema") ||
      pLower.includes("roberto baggio") ||
      pLower.includes("francesco totti")
    ) {
      resolvedRoleEvolution = "st-to-false9";
      resolvedEvolutionAge = Math.max(age + 2, 27);
      resolvedTargetPos = "CF";
      evolutionLabel = `${position} → Deep-Lying #9 / Playmaker (Age ${resolvedEvolutionAge})`;
    }
  } else if (resolvedRoleEvolution === "winger-to-st") {
    resolvedTargetPos = "ST";
    evolutionLabel = `${position} → ST Goalscoring #9 (Age ${resolvedEvolutionAge})`;
  } else if (resolvedRoleEvolution === "winger-to-cam") {
    resolvedTargetPos = "CAM";
    evolutionLabel = `${position} → False 9 / CAM #10 (Age ${resolvedEvolutionAge})`;
  } else if (resolvedRoleEvolution === "st-to-false9") {
    resolvedTargetPos = "CF";
    evolutionLabel = `${position} → False 9 / Playmaker (Age ${resolvedEvolutionAge})`;
  }

  if (!enriched.scoringFocus || enriched.scoringFocus === "default") {
    if (
      pLower.includes("lionel messi") ||
      pLower.includes("cristiano ronaldo") ||
      pLower.includes("ronaldo") ||
      pLower.includes("pelé") ||
      pLower.includes("pele") ||
      pLower.includes("gerd müller") ||
      pLower.includes("erling haaland") ||
      pLower.includes("roberto lewandowski") ||
      pLower.includes("robert lewandowski") ||
      pLower.includes("luis suárez") ||
      pLower.includes("luis suarez") ||
      pLower.includes("eusébio") ||
      pLower.includes("ferenc puskás")
    ) {
      resolvedScoringFocus = "historic-peak";
    } else if (
      ["ST", "CF", "LW", "RW"].includes(position) &&
      peakPot >= 93 &&
      (primeAttributes.finishing || 80) >= 92
    ) {
      resolvedScoringFocus = "focal-scorer";
    } else {
      resolvedScoringFocus = "balanced";
    }
  }

  // Apply tactical scoring focus attribute refinements
  if (resolvedScoringFocus === "historic-peak") {
    primeAttributes.finishing = Math.min(99, Math.max(primeAttributes.finishing || 85, 96));
    primeAttributes.positioning = Math.min(99, Math.max(primeAttributes.positioning || 85, 96));
    primeAttributes.composure = Math.min(99, Math.max(primeAttributes.composure || 85, 96));
  } else if (resolvedScoringFocus === "focal-scorer") {
    primeAttributes.finishing = Math.min(99, Math.max(primeAttributes.finishing || 82, 93));
    primeAttributes.positioning = Math.min(99, Math.max(primeAttributes.positioning || 82, 93));
  }

  // Era league and club metadata
  const matchedClub = CLUBS.find(
    (c) =>
      c.name.toLowerCase() === enriched.startClub.toLowerCase() ||
      c.name.toLowerCase().includes(enriched.startClub.toLowerCase()),
  );
  const clubEraProfile = getHistoricalClubEraProfile(
    matchedClub?.name || enriched.startClub,
    enriched.startYear,
    matchedClub?.tier || 1,
    matchedClub?.reputation || 85,
  );
  const divOverride = getCareerDivisionOverride(
    matchedClub?.name || enriched.startClub,
  );
  const resolvedLeague =
    divOverride?.league ||
    enriched.targetLeague ||
    matchedClub?.league ||
    "Premier League";
  const leagueSpec = getHistoricalLeagueSpec(
    resolvedLeague,
    enriched.startYear,
  );
  const eraClubName = getHistoricalClubDisplayName(
    matchedClub?.name || enriched.startClub,
    enriched.startYear,
  );

  return {
    playerName: enriched.player,
    position,
    nationality,
    birthYear,
    startAge: age,
    startOvr,
    peakPot,
    baseTemplateOvr,
    scenarioOvrDelta,
    scenarioPotDelta,
    scenarioModifierLabel,
    isPrimeMode,
    physicalProfile,
    preCareerMode,
    loyaltyMode,
    roleEvolution: resolvedRoleEvolution,
    evolutionAge: resolvedEvolutionAge,
    targetEvolutionPosition: resolvedTargetPos,
    scoringFocus: resolvedScoringFocus,
    evolutionLabel,
    clubEraPower: clubEraProfile.clubPower,
    clubEraLabel: clubEraProfile.eraLabel,
    startingAttributes,
    primeAttributes,
    resolvedHiddenBoosts,
    preCareerStats,
    realCareerTotals,
    eraLeagueName: leagueSpec.eraDisplayName,
    eraClubName,
    eraTeamCount: leagueSpec.teamCount,
    eraMatchesPerSeason: leagueSpec.matchesPerSeason,
    eraPointsPerWin: leagueSpec.pointsPerWin,
    eraSubstitutes: leagueSpec.formatSummary,
    realHistory: enriched.realHistory,
    divergencePoint: enriched.divergencePoint,
  };
}

const RAW_TIME_TRAVEL_SCENARIOS: TimeTravelScenario[] = [
  // ============================================================================
  // 1950s - 1970s GOLDEN ERA CLASSICS
  // ============================================================================
  {
    id: "di-stefano-barcelona-1953",
    title: "The Catalan Blond Arrow",
    description:
      "Barcelona wins the contested 1953 FIFA dispute over Alfredo Di Stéfano, pairing him with László Kubala at Camp Nou instead of Real Madrid.",
    realHistory:
      "After a FIFA mediation ordered Barcelona and Real Madrid to share Di Stéfano in 1953, Barça resigned their rights. Di Stéfano joined Real Madrid, winning 5 consecutive European Cups (1956–1960), 8 La Liga titles, and 2 Ballon d'Ors.",
    divergencePoint:
      "Barcelona refuses to relinquish their contract in September 1953, uniting 27-year-old Di Stéfano with László Kubala and Luis Suárez Miramontes at Camp Nou.",
    player: "Alfredo Di Stéfano",
    startYear: 1953,
    startAge: 27,
    startClub: "Barcelona",
    targetLeague: "La Liga",
    boosts: { stamina: 95, vision: 96, finishing: 96 },
    hiddenBoosts: { longevity: 92, clutchFactor: 99, bigMatchPerformance: 99 },
    realism: 85,
    likelihood: "Very High",
    theme: "rivalry",
    legacyGoals: [
      "Win 4+ European Cups with Barcelona in the 1950s",
      "Claim multiple Ballon d'Or trophies in Blaugrana colors",
      "Establish Barcelona as the first 5-time European champion",
    ],
    consequences: [
      "Barcelona—not Real Madrid—dominates the inaugural 1955–1960 European Cups alongside Kubala and Luis Suárez Miramontes.",
      "Santiago Bernabéu pivots Real Madrid toward South American transfers years ahead of schedule.",
      "El Clásico's balance of power tilts decisively toward Catalonia throughout the 1950s and 1960s.",
    ],
  },
  {
    id: "pele-real-madrid-1959",
    title: "The King at the Bernabéu",
    description:
      "Real Madrid president Santiago Bernabéu convinces Santos to sell a 19-year-old Pelé after the 1958 World Cup to play alongside Di Stéfano and Puskás.",
    realHistory:
      "Brazilian President Jânio Quadros declared Pelé an 'official national treasure' to block European transfers. Pelé stayed at Santos until 1974, winning 2 Copa Libertadores and 3 World Cups, but never played in the European Cup.",
    divergencePoint:
      "Before Brazil passes the National Treasure decree in 1959, Santiago Bernabéu closes a world-record transfer bringing 19-year-old World Cup hero Pelé to Real Madrid.",
    player: "Pelé",
    startYear: 1959,
    startAge: 19,
    startClub: "Real Madrid",
    targetLeague: "La Liga",
    boosts: { finishing: 99, dribbling: 98, acceleration: 97, vision: 95 },
    hiddenBoosts: { clutchFactor: 99, bigMatchPerformance: 99, consistency: 96 },
    realism: 65,
    likelihood: "Moderate",
    theme: "golden-era",
    legacyGoals: [
      "Win 5+ European Cups with Real Madrid",
      "Become eligible for and win 5+ European Ballon d'Or awards",
      "Score 500+ goals in European club football",
    ],
    consequences: [
      "A front line of Pelé, Puskás, Di Stéfano, and Gento creates the most unstoppable attack in football history.",
      "Playing in Europe makes Pelé eligible for France Football's Ballon d'Or throughout the 1960s.",
      "Benfica and Inter Milan's 1960s European Cup triumphs face an almost insurmountable Madrid dynasty.",
    ],
  },
  {
    id: "garrincha-inter-milan-1962",
    title: "Little Bird in Serie A",
    description:
      "Fresh off carrying Brazil to the 1962 World Cup title, Garrincha signs for Helenio Herrera's Inter Milan with modern knee rehabilitation.",
    realHistory:
      "After winning the 1962 World Cup Golden Ball & Golden Boot, Garrincha remained at Botafogo while playing through untreated torn knee cartilage, which rapidly diminished his explosiveness by age 31.",
    divergencePoint:
      "In summer 1962, Inter Milan signs 29-year-old Garrincha and provides full knee meniscus rehabilitation before pairing him with Sandro Mazzola and Luis Suárez Miramontes.",
    player: "Garrincha",
    startYear: 1962,
    startAge: 29,
    startClub: "Inter Milan",
    targetLeague: "Serie A",
    boosts: { dribbling: 99, agility: 99, acceleration: 96, crossing: 96 },
    hiddenBoosts: { injuryRisk: 12, longevity: 88, consistency: 90 },
    realism: 50,
    likelihood: "Moderate",
    theme: "golden-era",
    legacyGoals: [
      "Break Catenaccio defenses and win 3+ Serie A Scudetti",
      "Lift back-to-back European Cups with Grande Inter",
      "Maintain peak fitness into his mid-30s",
    ],
    consequences: [
      "Garrincha's unplayable 1v1 dribbling turns Grande Inter into an attacking juggernaut.",
      "Proper medical care preserves his knees, allowing him to star at the 1966 and 1970 World Cups.",
    ],
  },
  {
    id: "eusebio-man-utd-1966",
    title: "The Black Panther of Old Trafford",
    description:
      "After dazzling England with 9 goals at the 1966 World Cup, Eusébio joins Matt Busby's Manchester United alongside Best, Law, and Charlton.",
    realHistory:
      "Portuguese dictator António de Oliveira Salazar blocked Eusébio's move abroad after the 1966 World Cup by declaring him a national treasure. He stayed at Benfica, winning 11 Portuguese titles and 1 European Cup.",
    divergencePoint:
      "Benfica sanctions a blockbuster post-World Cup transfer in August 1966, sending 24-year-old Ballon d'Or winner Eusébio to Old Trafford.",
    player: "Eusébio",
    startYear: 1966,
    startAge: 24,
    startClub: "Manchester United",
    targetLeague: "Premier League",
    boosts: { shotPower: 99, finishing: 97, pace: 96, acceleration: 96 },
    hiddenBoosts: { injuryRisk: 15, clutchFactor: 96 },
    realism: 55,
    likelihood: "Moderate",
    theme: "golden-era",
    legacyGoals: [
      "Win multiple European Cups alongside George Best and Bobby Charlton",
      "Dominate English First Division goalscoring charts",
      "Capture a second Ballon d'Or in Manchester",
    ],
    consequences: [
      "Manchester United's 'Holy Trinity' becomes a quartet, extending Busby's dynasty well into the 1970s.",
      "Benfica's domestic stranglehold in Portugal opens up a decade earlier.",
    ],
  },
  {
    id: "george-best-disciplined-1968",
    title: "The Fifth Beatle Unchained",
    description:
      "Newly crowned 1968 Ballon d'Or winner George Best commits to elite professional fitness and stays at Manchester United through the 1970s.",
    realHistory:
      "After winning the 1968 European Cup and Ballon d'Or at age 22, off-pitch distractions led Best to leave Manchester United at age 27 in 1974, the same year United were relegated.",
    divergencePoint:
      "In 1968, 22-year-old George Best commits to total athletic discipline at Old Trafford, becoming Manchester United's captain for the next decade.",
    player: "George Best",
    startYear: 1968,
    startAge: 22,
    startClub: "Manchester United",
    targetLeague: "Premier League",
    boosts: { dribbling: 99, balance: 98, agility: 98, stamina: 92, finishing: 94 },
    hiddenBoosts: { longevity: 92, consistency: 95, injuryRisk: 12 },
    realism: 45,
    likelihood: "Unlikely",
    theme: "redemption",
    legacyGoals: [
      "Play at Old Trafford past age 34 without early retirement",
      "Win 3+ Ballon d'Or awards across the 1960s and 1970s",
      "Prevent Manchester United's 1974 relegation and win 1970s European Cups",
    ],
    consequences: [
      "Manchester United never suffers relegation in 1974 and goes toe-to-toe with Liverpool, Ajax, and Bayern Munich.",
      "George Best stands alongside Pelé and Cruyff as an undisputed decade-long titan of the 1970s.",
    ],
  },
  {
    id: "cruyff-stays-ajax-1973",
    title: "Eternal Total Football",
    description:
      "Johan Cruyff rejects Barcelona in 1973 after winning three straight European Cups, keeping Ajax's legendary Total Football squad intact.",
    realHistory:
      "After Ajax players voted Piet Keizer team captain over Cruyff in August 1973, Cruyff forced a world-record transfer to Barcelona, ending Ajax's three-peat European Cup dynasty.",
    divergencePoint:
      "Ajax retains 26-year-old Johan Cruyff as undisputed captain in 1973 alongside Johan Neeskens, Ruud Krol, and Johnny Rep.",
    player: "Johan Cruyff",
    startYear: 1973,
    startAge: 26,
    startClub: "Ajax",
    targetLeague: "Eredivisie",
    boosts: { vision: 99, dribbling: 98, passing: 97, acceleration: 96 },
    hiddenBoosts: { clutchFactor: 97, consistency: 96 },
    realism: 75,
    likelihood: "High",
    theme: "golden-era",
    legacyGoals: [
      "Win 5+ European Cups with Ajax in the 1970s",
      "Lead the Netherlands to the 1974 & 1978 World Cup titles",
      "Win 4+ Ballon d'Or awards in Amsterdam",
    ],
    consequences: [
      "Ajax and Bayern Munich wage the greatest continental rivalry of the 1970s.",
      "With Cruyff settled in the Netherlands, he does not skip the 1978 World Cup in Argentina.",
    ],
  },
  {
    id: "beckenbauer-real-madrid-1974",
    title: "Der Kaiser of Madrid",
    description:
      "After lifting the 1974 World Cup and European Cup, Franz Beckenbauer makes a blockbuster move to Real Madrid to command their backline.",
    realHistory:
      "Beckenbauer remained at Bayern Munich until 1977 before joining the New York Cosmos, winning 3 straight European Cups (1974–1976) and 2 Ballon d'Ors in Munich.",
    divergencePoint:
      "In July 1974, 29-year-old Der Kaiser accepts Real Madrid's offer to join Günter Netzer and Paul Breitner at the Santiago Bernabéu.",
    player: "Franz Beckenbauer",
    startYear: 1974,
    startAge: 29,
    startClub: "Real Madrid",
    targetLeague: "La Liga",
    boosts: { defensiveAwareness: 98, passing: 96, vision: 95, composure: 98 },
    hiddenBoosts: { longevity: 94, consistency: 98 },
    realism: 50,
    likelihood: "Moderate",
    theme: "golden-era",
    legacyGoals: [
      "End Real Madrid's European Cup drought in the 1970s",
      "Win a Ballon d'Or as a defender in Spain",
    ],
    consequences: [
      "Beckenbauer brings the German Libero revolution to La Liga.",
      "Real Madrid reclaims European supremacy decades before the 1998 Seventh Cup.",
    ],
  },
  {
    id: "maradona-sheffield-utd-1978",
    title: "The Bramall Lane Miracle",
    description:
      "Sheffield United completes the £200,000 signing of 17-year-old Diego Maradona in 1978 after manager Harry Haslam scouts him in Argentina.",
    realHistory:
      "Sheffield United manager Harry Haslam agreed a £200,000 deal for 17-year-old Maradona in 1978, but the Blades board refused to pay an extra £150,000 commission, signing Alex Sabella instead.",
    divergencePoint:
      "Sheffield United's board approves the full £350,000 outlay in August 1978, bringing 18-year-old Diego Maradona to Bramall Lane.",
    player: "Diego Maradona",
    startYear: 1978,
    startAge: 18,
    startClub: "Sheffield United",
    targetLeague: "Championship",
    boosts: { dribbling: 99, agility: 99, balance: 99, vision: 97 },
    hiddenBoosts: { clutchFactor: 99, injuryRisk: 15, consistency: 92 },
    realism: 80,
    likelihood: "High",
    theme: "transfer",
    legacyGoals: [
      "Promote Sheffield United and win the English First Division title",
      "Conquer the European Cup with an English club in the 1980s",
      "Rewrite Anglo-Argentine football history",
    ],
    consequences: [
      "An 18-year-old Maradona lights up English football, turning Sheffield United into a top-flight sensation.",
      "English defences face the greatest dribbler on earth every Saturday afternoon.",
    ],
  },

  // ============================================================================
  // 1980s - 1990s CLASSICS
  // ============================================================================
  {
    id: "zico-ac-milan-1983",
    title: "The White Pelé at San Siro",
    description:
      "Instead of joining Udinese in 1983, Brazilian maestro Zico signs for AC Milan to spearhead their return to the pinnacle of Serie A.",
    realHistory:
      "Zico shocked Italy by signing for mid-table Udinese in 1983, scoring 19 goals in 24 Serie A games, but lacked the supporting cast to beat Platini's Juventus to the Scudetto.",
    divergencePoint:
      "AC Milan wins the bidding war in summer 1983, pairing 30-year-old Zico with Franco Baresi and young Paolo Maldini at San Siro.",
    player: "Zico",
    startYear: 1983,
    startAge: 30,
    startClub: "AC Milan",
    targetLeague: "Serie A",
    boosts: { freeKicks: 99, vision: 98, passing: 97, finishing: 95 },
    hiddenBoosts: { longevity: 90, injuryRisk: 12, clutchFactor: 95 },
    realism: 75,
    likelihood: "High",
    theme: "golden-era",
    legacyGoals: [
      "Win Serie A and the European Cup with AC Milan",
      "Outduel Platini's Juventus and Maradona's Napoli",
    ],
    consequences: [
      "Zico, Platini, and Maradona battle directly for the Scudetto in mid-1980s Serie A.",
      "AC Milan's golden era begins four years before Arrigo Sacchi's arrival.",
    ],
  },
  {
    id: "maradona-juventus-1984",
    title: "The Old Lady's D10S",
    description:
      "Diego Maradona signs for Juventus instead of Napoli in 1984, forming a surreal playmaking partnership with Michel Platini.",
    realHistory:
      "Maradona left Barcelona for underdog Napoli in 1984, single-handedly delivering Napoli's first two Scudetti (1987, 1990) and the 1989 UEFA Cup.",
    divergencePoint:
      "Gianni Agnelli brings 24-year-old Maradona to Juventus in July 1984 to play alongside reigning Ballon d'Or winner Michel Platini.",
    player: "Diego Maradona",
    startYear: 1984,
    startAge: 24,
    startClub: "Juventus",
    targetLeague: "Serie A",
    boosts: { dribbling: 99, vision: 99, ballControl: 99 },
    hiddenBoosts: { consistency: 92, longevity: 86 },
    realism: 50,
    likelihood: "Moderate",
    theme: "transfer",
    legacyGoals: [
      "Win 4+ Serie A titles and multiple European Cups with Juventus",
      "Win 3+ Ballon d'Or trophies in Turin",
    ],
    consequences: [
      "Maradona and Platini in the same Juventus XI creates an unbeatable Serie A superpower.",
      "Napoli never wins its historic 1987 and 1990 Scudetti.",
    ],
  },
  {
    id: "baggio-stays-fiorentina-1990",
    title: "The Divine Ponytail of Florence",
    description:
      "Fiorentina rejects Juventus's world-record bid in 1990 and builds a Scudetto-contending squad around Roberto Baggio and Gabriel Batistuta.",
    realHistory:
      "Fiorentina sold Baggio to bitter rivals Juventus for a world-record £8m in May 1990, sparking street riots in Florence. Baggio won the 1993 Ballon d'Or at Juve but admitted his heart always belonged to Fiorentina.",
    divergencePoint:
      "The Pontello family rejects Juventus's offer in 1990, keeping 23-year-old Baggio in purple and signing Gabriel Batistuta a year later.",
    player: "Roberto Baggio",
    startYear: 1990,
    startAge: 23,
    startClub: "Fiorentina",
    targetLeague: "Serie A",
    boosts: { dribbling: 97, vision: 97, freeKicks: 96, penalties: 97, finishing: 94 },
    hiddenBoosts: { injuryRisk: 10, clutchFactor: 98, longevity: 90 },
    realism: 65,
    likelihood: "Moderate",
    theme: "rivalry",
    legacyGoals: [
      "Deliver Fiorentina's first Serie A Scudetto since 1969",
      "Conquer Europe alongside Gabriel Batistuta in purple",
      "Bury the 1994 World Cup Final penalty and lift the trophy for Italy",
    ],
    consequences: [
      "No riots erupt in Florence in 1990; instead, Baggio and Batistuta form the deadliest duo of the 1990s.",
      "A healthy Baggio converts in Pasadena in 1994, crowning him an immortal World Cup winner.",
    ],
  },
  {
    id: "gazza-injury-free-1991",
    title: "Gazza's Unbroken Genius",
    description:
      "Paul Gascoigne never tears his cruciate ligament in the 1991 FA Cup Final and completes his blockbuster move to Serie A at 100% explosive power.",
    realHistory:
      "Gascoigne ruptured his right ACL making a reckless challenge in the 1991 FA Cup Final, costing him 16 months of football and robbing him of his explosive burst before he ever debuted for Lazio.",
    divergencePoint:
      "Gascoigne lifts the 1991 FA Cup unscathed and arrives at Lazio in summer 1991 at age 24 in peak physical condition.",
    player: "Paul Gascoigne",
    startYear: 1991,
    startAge: 24,
    startClub: "Lazio",
    targetLeague: "Serie A",
    boosts: { dribbling: 95, vision: 94, passing: 92, stamina: 90, strength: 88 },
    hiddenBoosts: { injuryRisk: 10, longevity: 88, consistency: 90 },
    realism: 60,
    likelihood: "Moderate",
    theme: "injury",
    legacyGoals: [
      "Lead Lazio to the Serie A crown in the early 1990s",
      "Inspire England to Euro 96 glory at Wembley",
    ],
    consequences: [
      "Without the 1991 knee injury, Gascoigne dominates Serie A and wins the Ballon d'Or.",
      "England lifts Euro 96 on home soil with a prime 29-year-old Gazza running the midfield.",
    ],
  },
  {
    id: "van-basten-unbroken-1992",
    title: "The Swan of Utrecht Unbroken",
    description:
      "Three-time Ballon d'Or winner Marco van Basten avoids his career-ending ankle injury at age 28 and leads Fabio Capello's AC Milan through the 1990s.",
    realHistory:
      "Already a 3-time Ballon d'Or winner by age 28, Van Basten underwent ankle surgery in December 1992 after repeated tackles from behind and played his final professional match at just 28 years old in May 1993.",
    divergencePoint:
      "Modern keyhole cartilage treatment in 1992 completely heals 28-year-old Van Basten's ankle, allowing him to play his entire 30s at AC Milan.",
    player: "Marco van Basten",
    startYear: 1992,
    startAge: 28,
    startClub: "AC Milan",
    targetLeague: "Serie A",
    boosts: { finishing: 99, volleys: 99, positioning: 98, heading: 95, composure: 98 },
    hiddenBoosts: { injuryRisk: 5, longevity: 92, consistency: 95 },
    realism: 60,
    likelihood: "Moderate",
    theme: "injury",
    legacyGoals: [
      "Win 5+ career Ballon d'Or awards",
      "Lead AC Milan past Marseille in 1993 and Ajax in 1995",
      "Play past age 35 and score 450+ career goals",
    ],
    consequences: [
      "Van Basten becomes the first player in history to win 5 Ballon d'Or trophies.",
      "AC Milan's 58-match unbeaten run extends into a decade-long European monopoly.",
    ],
  },
  {
    id: "cantona-stays-leeds-1992",
    title: "King Eric of Elland Road",
    description:
      "Howard Wilkinson keeps Eric Cantona at reigning English champions Leeds United in November 1992 instead of selling him to Manchester United for £1.2m.",
    realHistory:
      "When Leeds phoned Manchester United in November 1992 to inquire about Denis Irwin, Alex Ferguson counter-offered £1.2m for Eric Cantona. Cantona won 4 Premier League titles in 5 years at Old Trafford.",
    divergencePoint:
      "Leeds United rejects Ferguson's £1.2m approach in 1992 and hands 26-year-old Cantona the keys to Elland Road.",
    player: "Eric Cantona",
    startYear: 1992,
    startAge: 26,
    startClub: "Leeds United",
    targetLeague: "Premier League",
    boosts: { vision: 94, finishing: 92, ballControl: 95, strength: 92, composure: 94 },
    hiddenBoosts: { clutchFactor: 96, consistency: 92 },
    realism: 75,
    likelihood: "High",
    theme: "rivalry",
    legacyGoals: [
      "Win the inaugural 1992–93 Premier League title with Leeds United",
      "Delay Manchester United's 26-year title wait even further",
    ],
    consequences: [
      "Leeds United transitions into the Premier League's first dominant superpower.",
      "Sir Alex Ferguson is forced to look elsewhere for the catalyst of Manchester United's 1990s dynasty.",
    ],
  },
  {
    id: "baggio-inter-milan-1995",
    title: "Il Divin Codino Joins Moratti's Inter in 1995",
    description:
      "Instead of AC Milan in 1995, Roberto Baggio signs for Massimo Moratti's Inter Milan three years earlier as their undisputed No. 10.",
    realHistory:
      "Baggio joined AC Milan in 1995 where limited minutes under Capello and Sacchi preceded his 1997 resurgence at Bologna and late 1998 move to Inter.",
    divergencePoint:
      "In summer 1995, 28-year-old Roberto Baggio signs directly for Inter Milan to lead their attack in his prime.",
    player: "Roberto Baggio",
    startYear: 1995,
    startAge: 28,
    startClub: "Inter Milan",
    targetLeague: "Serie A",
    boosts: { vision: 98, dribbling: 96, freeKicks: 96, finishing: 93 },
    hiddenBoosts: { injuryRisk: 12, longevity: 92, consistency: 94 },
    realism: 75,
    likelihood: "High",
    theme: "transfer",
    legacyGoals: [
      "Deliver Inter Milan's first Serie A Scudetto since 1989",
      "Win a second Ballon d'Or at San Siro",
    ],
    consequences: [
      "Baggio and Ronaldo Nazário eventually unite at Inter with Baggio already established as team captain.",
    ],
  },
  {
    id: "shearer-man-utd-1996",
    title: "Shearer Chooses Old Trafford",
    description:
      "After Euro 96, Alan Shearer accepts Sir Alex Ferguson's offer and signs for Manchester United instead of Newcastle United.",
    realHistory:
      "Shearer turned down Manchester United in July 1996 to join his boyhood club Newcastle United for a world-record £15m, scoring 206 goals for the Magpies without winning a trophy.",
    divergencePoint:
      "After meeting Sir Alex Ferguson in July 1996, 26-year-old Euro '96 Golden Boot winner Alan Shearer signs for Manchester United.",
    player: "Alan Shearer",
    startYear: 1996,
    startAge: 26,
    startClub: "Manchester United",
    targetLeague: "Premier League",
    boosts: { finishing: 97, shotPower: 96, heading: 95, positioning: 96 },
    hiddenBoosts: { injuryRisk: 12, longevity: 90, consistency: 95 },
    realism: 85,
    likelihood: "Very High",
    theme: "transfer",
    legacyGoals: [
      "Break the all-time Premier League goalscoring record while winning 6+ league titles",
      "Win multiple UEFA Champions Leagues under Sir Alex Ferguson",
    ],
    consequences: [
      "Supplied by Beckham, Giggs, and Scholes, Shearer scores 35+ goals a season at Old Trafford.",
      "Manchester United wins multiple Champions Leagues between 1997 and 2003.",
    ],
  },
  {
    id: "zidane-blackburn-1995",
    title: "Why Do You Want Zidane When We Have Tim Sherwood?",
    description:
      "Blackburn Rovers owner Jack Walker approves Kenny Dalglish's 1995 request to sign 23-year-old Zinedine Zidane from Bordeaux.",
    realHistory:
      "When Blackburn manager Kenny Dalglish asked to sign Zidane and Christophe Dugarry in 1995, owner Jack Walker famously replied: 'Why do you want to sign Zidane when we have Tim Sherwood?' Zidane joined Juventus in 1996 instead.",
    divergencePoint:
      "Jack Walker backs Dalglish in summer 1995, bringing 23-year-old Zinedine Zidane to reigning Premier League champions Blackburn Rovers to feed Alan Shearer.",
    player: "Zinedine Zidane",
    startYear: 1995,
    startAge: 23,
    startClub: "Blackburn Rovers",
    targetLeague: "Premier League",
    boosts: { vision: 98, ballControl: 99, passing: 97, dribbling: 96 },
    hiddenBoosts: { consistency: 95, clutchFactor: 97 },
    realism: 80,
    likelihood: "High",
    theme: "transfer",
    legacyGoals: [
      "Defend Blackburn Rovers' Premier League crown alongside Alan Shearer",
      "Conquer the UEFA Champions League with Blackburn Rovers",
    ],
    consequences: [
      "With Zidane supplying Alan Shearer, Shearer never leaves Ewood Park in 1996.",
      "Blackburn Rovers becomes a genuine 1990s European powerhouse.",
    ],
  },
  {
    id: "r9-stays-barcelona-1997",
    title: "El Fenómeno Never Leaves Camp Nou",
    description:
      "Following his 47-goal 1996–97 season, Barcelona signs Ronaldo Nazário to a lifetime contract and protects his knees from overload.",
    realHistory:
      "After scoring 47 goals in 49 games in his lone Barcelona season (1996–97), contract talks collapsed and Inter Milan triggered his $27m release clause, where he later suffered two devastating patellar tendon ruptures.",
    divergencePoint:
      "President Josep Lluís Núñez honors the agreed 10-year renewal in June 1997, keeping 21-year-old Ronaldo Nazário at Camp Nou alongside Rivaldo and Figo.",
    player: "Ronaldo Nazário",
    startYear: 1997,
    startAge: 21,
    startClub: "Barcelona",
    targetLeague: "La Liga",
    boosts: { pace: 99, acceleration: 99, dribbling: 99, finishing: 98, ballControl: 98 },
    hiddenBoosts: { injuryRisk: 8, longevity: 90, consistency: 95 },
    realism: 80,
    likelihood: "High",
    theme: "transfer",
    legacyGoals: [
      "Win 4+ Ballon d'Or awards at Barcelona",
      "Dominate La Liga and the Champions League alongside Rivaldo and Figo",
    ],
    consequences: [
      "Ronaldo, Rivaldo, and Figo form an all-time Barcelona front three from 1997 into the 2000s.",
      "Avoiding the 1999/2000 knee tendon ruptures allows R9 to shatter every goalscoring record in history.",
    ],
  },
  {
    id: "del-piero-uninjured-1998",
    title: "Pinturicchio Unscathed",
    description:
      "Alessandro Del Piero avoids his devastating November 1998 knee ligament tear at Udinese, preserving his explosive 1997–98 burst of pace.",
    realHistory:
      "In 1997–98, 23-year-old Del Piero scored 32 goals and 10 in the Champions League, but tore his ACL and PCL at Udinese in November 1998, permanently losing a yard of his explosive first step.",
    divergencePoint:
      "Del Piero avoids the November 1998 knee injury at age 24, retaining his electric pre-injury acceleration alongside Zinedine Zidane at Juventus.",
    player: "Alessandro Del Piero",
    startYear: 1998,
    startAge: 24,
    startClub: "Juventus",
    targetLeague: "Serie A",
    boosts: { acceleration: 95, pace: 93, dribbling: 97, finishing: 95, freeKicks: 96 },
    hiddenBoosts: { injuryRisk: 10, longevity: 92, clutchFactor: 95 },
    realism: 55,
    likelihood: "Moderate",
    theme: "injury",
    legacyGoals: [
      "Win the 1999 Champions League and claim the Ballon d'Or",
      "Lead Juventus and Italy as an explosive No. 10 throughout the 2000s",
    ],
    consequences: [
      "Retaining his pre-injury explosiveness alongside Zidane makes Juventus virtually untouchable in Europe.",
    ],
  },
  {
    id: "r9-healthy",
    title: "The Unbroken Phenomenon",
    description:
      "Ronaldo O Fenômeno never suffers his catastrophic knee injuries at Inter Milan in 1999 and continues to terrorize Serie A at full speed.",
    realHistory:
      "Ronaldo ruptured his kneecap tendon in November 1999 and completely ruptured it again on his 6-minute comeback in April 2000, missing nearly three full seasons of his prime.",
    divergencePoint:
      "With modern load management in 1999, 23-year-old Ronaldo's patellar tendons remain 100% healthy, allowing him and Christian Vieri to lead Marcello Lippi's Inter Milan.",
    player: "Ronaldo Nazário",
    startYear: 1999,
    startAge: 23,
    startClub: "Inter Milan",
    targetLeague: "Serie A",
    boosts: { pace: 99, acceleration: 99, dribbling: 99, finishing: 98 },
    hiddenBoosts: { injuryRisk: 5, longevity: 90, consistency: 94 },
    realism: 40,
    likelihood: "Unlikely",
    theme: "injury",
    legacyGoals: [
      "Win the Scudetto and Champions League with Inter Milan paired with Christian Vieri",
      "Win 4+ career Ballon d'Or trophies",
    ],
    consequences: [
      "The Ronaldo–Vieri strike partnership finally plays full seasons together, dominating Serie A.",
      "Inter Milan captures the Scudetto years before the Calciopoli era.",
    ],
  },
  {
    id: "batistuta-man-utd-1999",
    title: "Batigol at the Theatre of Dreams",
    description:
      "Gabriel Batistuta finally leaves Fiorentina in 1999 to spearhead Sir Alex Ferguson's treble-winning Manchester United attack.",
    realHistory:
      "Sir Alex Ferguson repeatedly tried to sign Batistuta in the late 1990s, but Fiorentina's wage and fee demands kept Batigol in Italy, where he joined Roma in 2000 and won one Serie A title.",
    divergencePoint:
      "In summer 1999, Manchester United breaks the British transfer record to sign 30-year-old Gabriel Batistuta from Fiorentina.",
    player: "Gabriel Batistuta",
    startYear: 1999,
    startAge: 30,
    startClub: "Manchester United",
    targetLeague: "Premier League",
    boosts: { shotPower: 99, finishing: 97, heading: 94, freeKicks: 92 },
    hiddenBoosts: { injuryRisk: 15, longevity: 88, clutchFactor: 95 },
    realism: 70,
    likelihood: "High",
    theme: "transfer",
    legacyGoals: [
      "Win the Premier League Golden Boot and the UEFA Champions League at Old Trafford",
      "Score 100+ goals in English football",
    ],
    consequences: [
      "Batistuta finally wins the Champions League trophy that eluded him in Serie A.",
    ],
  },

  // ============================================================================
  // 2000s GALACTICOS, SLIDING DOORS & REDEMPTION
  // ============================================================================
  {
    id: "zlatan-arsenal",
    title: "Zlatan Does Auditions",
    description:
      "A 19-year-old Zlatan Ibrahimović agrees to Arsène Wenger's trial in 2000 and signs for Arsenal alongside Thierry Henry and Dennis Bergkamp.",
    realHistory:
      "Arsène Wenger handed 19-year-old Zlatan an Arsenal No. 9 shirt at Highbury in 2000 but asked him to play a trial match; Zlatan famously replied 'Zlatan doesn't do auditions' and signed for Ajax instead.",
    divergencePoint:
      "Wenger skips the trial and signs 19-year-old Zlatan Ibrahimović directly from Malmö FF in summer 2000.",
    player: "Zlatan Ibrahimović",
    startYear: 2000,
    startAge: 19,
    startClub: "Arsenal",
    targetLeague: "Premier League",
    boosts: { strength: 95, dribbling: 92, finishing: 93, volleys: 96 },
    hiddenBoosts: { longevity: 95, clutchFactor: 94 },
    realism: 60,
    likelihood: "Moderate",
    theme: "transfer",
    legacyGoals: [
      "Win the UEFA Champions League with Arsenal",
      "Form an unbeaten Invincibles strike partnership with Thierry Henry",
    ],
    consequences: [
      "Henry, Bergkamp, Pires, and Ibrahimović give Wenger the physical and technical firepower to conquer the Champions League.",
    ],
  },
  {
    id: "buffon-barcelona-2001",
    title: "Superman at Camp Nou",
    description:
      "In summer 2001, Gianluigi Buffon accepts Barcelona's agreement with Parma instead of joining Juventus, solving Barça's decade-long goalkeeping crisis.",
    realHistory:
      "Buffon's father confirmed Barcelona had a deal in place with Parma in summer 2001, before Juventus paid a world-record €52m to bring him to Turin for 17 seasons.",
    divergencePoint:
      "23-year-old Gianluigi Buffon signs for Barcelona in July 2001, becoming the cornerstone of Camp Nou for two decades.",
    player: "Gianluigi Buffon",
    startYear: 2001,
    startAge: 23,
    startClub: "Barcelona",
    targetLeague: "La Liga",
    boosts: { reflexes: 97, gkPositioning: 98, handling: 96, diving: 95, composure: 96 },
    hiddenBoosts: { longevity: 99, consistency: 98, clutchFactor: 96 },
    realism: 85,
    likelihood: "Very High",
    theme: "transfer",
    legacyGoals: [
      "Win 4+ UEFA Champions League titles that eluded Buffon in real life",
      "Dominate La Liga from the Ronaldinho era through the Messi era",
    ],
    consequences: [
      "Buffon wins multiple Champions League trophies as Barcelona's goalkeeper alongside Puyol, Xavi, Iniesta, and Messi.",
    ],
  },
  {
    id: "lampard-west-ham-stay",
    title: "Hammers Golden Generation",
    description:
      "West Ham United keeps Frank Lampard, Rio Ferdinand, Joe Cole, and Michael Carrick together in 2001 to challenge the Premier League elite.",
    realHistory:
      "After West Ham sacked Harry Redknapp and Frank Lampard Sr. in May 2001, 22-year-old Lampard left for Chelsea for £11m, becoming Chelsea's all-time leading scorer with 211 goals.",
    divergencePoint:
      "West Ham commits to building around its academy golden generation in 2001, naming 23-year-old Frank Lampard club captain.",
    player: "Frank Lampard",
    startYear: 2001,
    startAge: 23,
    startClub: "West Ham",
    targetLeague: "Premier League",
    boosts: { passing: 93, vision: 92, longShots: 96, finishing: 92, stamina: 95 },
    hiddenBoosts: { consistency: 96, longevity: 90 },
    realism: 40,
    likelihood: "Unlikely",
    theme: "transfer",
    legacyGoals: [
      "Deliver West Ham United's first-ever top-flight league title",
      "Score 200+ goals as a box-to-box midfielder in claret and blue",
    ],
    consequences: [
      "West Ham's academy golden generation stays intact and breaks into the Premier League's Big Four.",
    ],
  },
  {
    id: "owen-injury-free-2001",
    title: "The Unbroken Boy Wonder",
    description:
      "After winning the 2001 Ballon d'Or at age 22, Michael Owen never suffers his chronic hamstring tears and stays at Liverpool in his prime.",
    realHistory:
      "After winning the 2001 Cup Treble and Ballon d'Or at 21, recurring hamstring tears and a 2006 ACL rupture robbed Owen of his electric pace after leaving Liverpool in 2004.",
    divergencePoint:
      "Modern sports science prevents Owen's hamstring overloads in December 2001, keeping the 22-year-old Ballon d'Or winner at Anfield at full speed.",
    player: "Michael Owen",
    startYear: 2001,
    startAge: 22,
    startClub: "Liverpool",
    targetLeague: "Premier League",
    boosts: { pace: 98, acceleration: 98, finishing: 96, positioning: 96, composure: 95 },
    hiddenBoosts: { injuryRisk: 5, longevity: 90, clutchFactor: 96 },
    realism: 55,
    likelihood: "Moderate",
    theme: "injury",
    legacyGoals: [
      "Win Liverpool's first Premier League title in the 2000s alongside Steven Gerrard",
      "Win a second Ballon d'Or and break England's all-time scoring record",
    ],
    consequences: [
      "A fully fit Michael Owen and Steven Gerrard power Liverpool to Premier League and Champions League glory under Benítez.",
    ],
  },
  {
    id: "cr7-arsenal",
    title: "Wenger Almost Signed Him",
    description:
      "Cristiano Ronaldo completes his agreed 2003 move from Sporting CP to Arsène Wenger's Arsenal just before the Invincibles season.",
    realHistory:
      "Cristiano Ronaldo visited Arsenal's training ground with his mother in 2003 and was shown an Arsenal shirt by Wenger, before Manchester United swooped in for £12.24m after a pre-season friendly in Lisbon.",
    divergencePoint:
      "Arsenal finalizes the £4m agreement with Sporting CP in July 2003 before the Manchester United friendly takes place.",
    player: "Cristiano Ronaldo",
    startYear: 2003,
    startAge: 18,
    startClub: "Arsenal",
    targetLeague: "Premier League",
    realism: 80,
    likelihood: "High",
    theme: "transfer",
    legacyGoals: [
      "Win multiple Premier League and Champions League titles alongside Thierry Henry",
      "Win the Ballon d'Or at Emirates Stadium",
    ],
    consequences: [
      "Ronaldo and Thierry Henry on the wings turn the 2003–04 Invincibles into a multi-year European dynasty.",
      "Sir Alex Ferguson misses out on his greatest 2000s superstar.",
    ],
  },
  {
    id: "ronaldinho-man-utd-2003",
    title: "Samba at Old Trafford",
    description:
      "Manchester United closes the deal for Ronaldinho from PSG in summer 2003 to replace David Beckham, before Barcelona can hijack the transfer.",
    realHistory:
      "Manchester United were 48 hours from announcing Ronaldinho in July 2003 as David Beckham's replacement, until Sandro Rosell and Joan Laporta convinced him to join Barcelona after Real Madrid signed Beckham.",
    divergencePoint:
      "Peter Kenyon closes the PSG transfer terms on time in July 2003, unveiling 23-year-old Ronaldinho as Manchester United's new No. 7.",
    player: "Ronaldinho",
    startYear: 2003,
    startAge: 23,
    startClub: "Manchester United",
    targetLeague: "Premier League",
    boosts: { dribbling: 99, agility: 98, vision: 97, freeKicks: 95 },
    hiddenBoosts: { consistency: 90, longevity: 85 },
    realism: 88,
    likelihood: "Very High",
    theme: "transfer",
    legacyGoals: [
      "Dazzle the Premier League and win the Ballon d'Or at Old Trafford",
      "Lead Manchester United past Mourinho's Chelsea and Wenger's Invincibles",
    ],
    consequences: [
      "Sir Alex Ferguson's discipline keeps Ronaldinho at his absolute peak for nearly a decade in England.",
      "Barcelona's mid-2000s revival takes a completely different path without O Bruxo.",
    ],
  },
  {
    id: "messi-real-madrid",
    title: "The Ultimate Treachery",
    description:
      "A 17-year-old Lionel Messi signs for Real Madrid in 2004 instead of breaking into Barcelona's first team.",
    realHistory:
      "Messi debuted for Barcelona in October 2004 at age 17, scoring 672 goals in 778 matches and winning 10 La Liga titles, 4 Champions Leagues, and 6 of his 8 Ballon d'Ors in Catalonia.",
    divergencePoint:
      "Florentino Pérez triggers 17-year-old Lionel Messi's youth contract release in summer 2004, bringing the Argentine prodigy to the Santiago Bernabéu.",
    player: "Lionel Messi",
    startYear: 2004,
    startAge: 17,
    startClub: "Real Madrid",
    targetLeague: "La Liga",
    hiddenBoosts: { clutchFactor: 99 },
    realism: 20,
    likelihood: "Impossible",
    theme: "rivalry",
    legacyGoals: [
      "Win 6+ Champions Leagues in white at the Santiago Bernabéu",
      "Rewrite El Clásico history from the Madrid side",
    ],
    consequences: [
      "Messi inherits the Galactico mantle from Zidane and Ronaldo Nazário at the Bernabéu.",
      "Pep Guardiola's 2008 Barcelona faces Messi as its deadliest rival.",
    ],
  },
  {
    id: "totti-real-madrid-2004",
    title: "Il Gladiatore Turns Galactico",
    description:
      "Francesco Totti accepts Florentino Pérez's 2004 Galactico offer and joins Real Madrid alongside Zidane, Ronaldo, Figo, and Beckham.",
    realHistory:
      "Real Madrid offered Totti a blank check and the No. 10 shirt in 2004, which Totti turned down out of lifelong devotion to AS Roma—later calling Real Madrid his only career regret.",
    divergencePoint:
      "In summer 2004, 28-year-old Francesco Totti accepts Florentino Pérez's Galactico proposal and moves to the Santiago Bernabéu.",
    player: "Francesco Totti",
    startYear: 2004,
    startAge: 28,
    startClub: "Real Madrid",
    targetLeague: "La Liga",
    boosts: { vision: 98, passing: 97, longShots: 95, finishing: 93, ballControl: 97 },
    hiddenBoosts: { clutchFactor: 95, consistency: 94 },
    realism: 85,
    likelihood: "Very High",
    theme: "transfer",
    legacyGoals: [
      "Win the Ballon d'Or and UEFA Champions League that Totti later admitted he gave up to stay at Roma",
      "Revive the Galactico era with multiple La Liga crowns",
    ],
    consequences: [
      "Totti wins the Ballon d'Or on the biggest stage in club football.",
      "Real Madrid's mid-2000s trophy drought never happens.",
    ],
  },
  {
    id: "rooney-real-madrid-2004",
    title: "El Niño Malo of the Bernabéu",
    description:
      "After lighting up Euro 2004 at age 18, Wayne Rooney signs for Real Madrid instead of Manchester United.",
    realHistory:
      "After scoring 4 goals at Euro 2004, 18-year-old Rooney joined Manchester United from Everton for £27m, becoming United's all-time top goalscorer with 253 goals.",
    divergencePoint:
      "Real Madrid outbids Manchester United in August 2004 to pair 19-year-old Wayne Rooney with Ronaldo Nazário and Zinedine Zidane.",
    player: "Wayne Rooney",
    startYear: 2004,
    startAge: 19,
    startClub: "Real Madrid",
    targetLeague: "La Liga",
    boosts: { shotPower: 95, finishing: 93, stamina: 95, strength: 92, aggression: 92 },
    hiddenBoosts: { longevity: 92, clutchFactor: 95 },
    realism: 60,
    likelihood: "Moderate",
    theme: "transfer",
    legacyGoals: [
      "Become Ronaldo Nazário's long-term successor at Real Madrid",
      "Win multiple La Liga and Champions League titles in Spain",
    ],
    consequences: [
      "Rooney's relentless work rate balances Real Madrid's Galactico attack.",
    ],
  },
  {
    id: "gerrard-chelsea",
    title: "The Special One's Midfielder",
    description:
      "Fresh off the Miracle of Istanbul in 2005, Steven Gerrard hands in a transfer request and completes his move to José Mourinho's Chelsea.",
    realHistory:
      "On July 5, 2005, Steven Gerrard submitted a formal transfer request to join Mourinho's Chelsea for £32m, before changing his mind overnight to stay at Liverpool, where he never won the Premier League.",
    divergencePoint:
      "Gerrard does not U-turn on July 6, 2005, completing his £32m move to Stamford Bridge to play alongside Frank Lampard and Claude Makélélé.",
    player: "Steven Gerrard",
    startYear: 2005,
    startAge: 25,
    startClub: "Chelsea",
    targetLeague: "Premier League",
    realism: 90,
    likelihood: "Very High",
    theme: "transfer",
    legacyGoals: [
      "Win multiple Premier League titles that eluded him in real life",
      "Dominate Europe alongside Frank Lampard, Claude Makélélé, and Didier Drogba",
    ],
    consequences: [
      "A midfield trio of Makélélé, Lampard, and Gerrard makes Mourinho's Chelsea almost unbeatable.",
      "Gerrard finishes his career with 4+ Premier League medals.",
    ],
  },
  {
    id: "adriano-emperor-unbroken-2005",
    title: "The Emperor Never Falls",
    description:
      "Adriano receives full emotional and physical support at Inter Milan in 2005, fulfilling his terrifying blend of 99 shot power, speed, and strength.",
    realHistory:
      "By 2005, 23-year-old Adriano was the most feared striker in the world for Inter and Brazil, but the sudden passing of his father Almir triggered severe depression that cut short his prime.",
    divergencePoint:
      "With dedicated support and family around him in Milan in 2005, 23-year-old L'Imperatore stays at peak physical and mental focus throughout his 20s and 30s.",
    player: "Adriano",
    startYear: 2005,
    startAge: 23,
    startClub: "Inter Milan",
    targetLeague: "Serie A",
    boosts: { shotPower: 99, strength: 98, pace: 94, acceleration: 93, finishing: 95, dribbling: 92 },
    hiddenBoosts: { longevity: 88, consistency: 94, injuryRisk: 10, clutchFactor: 95 },
    realism: 55,
    likelihood: "Moderate",
    theme: "redemption",
    legacyGoals: [
      "Win the Ballon d'Or and multiple Serie A Golden Boots as L'Imperatore",
      "Lead Brazil to the 2006 and 2010 World Cup titles",
      "Score 350+ career goals for Inter Milan",
    ],
    consequences: [
      "A focused, peak Adriano dominates world football from 2005 to 2014.",
      "Brazil's 2006 'Magic Quartet' of Ronaldo, Ronaldinho, Kaká, and a peak Adriano wins the World Cup in Germany.",
    ],
  },
  {
    id: "ronaldinho-focused",
    title: "The Focused Magician",
    description:
      "Ronaldinho maintains supreme athletic dedication after 2006, co-leading Pep Guardiola's Barcelona alongside a young Lionel Messi.",
    realHistory:
      "After winning the 2005 Ballon d'Or and 2006 Champions League, Ronaldinho's training intensity waned, leading Pep Guardiola to sell him to AC Milan upon taking over Barcelona in 2008.",
    divergencePoint:
      "Following the 2006 Champions League triumph, 26-year-old Ronaldinho redoubles his athletic conditioning, mentoring Lionel Messi at Camp Nou for another decade.",
    player: "Ronaldinho",
    startYear: 2006,
    startAge: 26,
    startClub: "Barcelona",
    targetLeague: "La Liga",
    boosts: { stamina: 92, pace: 94, dribbling: 99, vision: 98 },
    hiddenBoosts: { longevity: 90, consistency: 95, injuryRisk: 12 },
    realism: 30,
    likelihood: "Low",
    theme: "redemption",
    legacyGoals: [
      "Stay at Barcelona under Pep Guardiola and win 3+ Champions Leagues with Messi",
      "Claim 3+ Ballon d'Or trophies",
    ],
    consequences: [
      "Guardiola never sells Ronaldinho in 2008; Prime Ronaldinho and young Messi play together for another six years.",
    ],
  },
  {
    id: "zidane-unretires",
    title: "One Last Dance",
    description:
      "Zinedine Zidane keeps his cool in the 2006 World Cup Final, lifts a second World Cup for France, and plays three more seasons at Real Madrid.",
    realHistory:
      "Zidane announced his retirement before the 2006 World Cup, dominated the tournament to win the Golden Ball at age 34, and retired immediately after his extra-time red card against Italy in Berlin.",
    divergencePoint:
      "Zidane ignores Materazzi's provocation in the 110th minute, scores the winning goal in the 2006 World Cup Final, and cancels his retirement at Real Madrid.",
    player: "Zinedine Zidane",
    startYear: 2006,
    startAge: 34,
    startClub: "Real Madrid",
    targetLeague: "La Liga",
    boosts: { stamina: 86, vision: 98, ballControl: 99, passing: 98 },
    hiddenBoosts: { longevity: 95, consistency: 94 },
    realism: 35,
    likelihood: "Low",
    theme: "redemption",
    legacyGoals: [
      "Win the 2006 Ballon d'Or and back-to-back La Liga titles before retiring at 37",
      "Add another Champions League crown at the Bernabéu",
    ],
    consequences: [
      "Zidane retires with 2 World Cups, 2 Ballon d'Ors, and an extended late-career renaissance.",
    ],
  },
  {
    id: "henry-barcelona-2006",
    title: "King Henry Joins Ronaldinho in 2006",
    description:
      "After the 2006 Champions League Final in Paris, Thierry Henry moves to Barcelona a year earlier while still at his absolute physical peak.",
    realHistory:
      "Henry stayed at Arsenal for one more injury-hit season in 2006–07 to inaugurate the Emirates Stadium before moving to Barcelona in 2007.",
    divergencePoint:
      "Immediately after the May 2006 Champions League Final in Paris, 29-year-old Thierry Henry signs for reigning European champions Barcelona.",
    player: "Thierry Henry",
    startYear: 2006,
    startAge: 29,
    startClub: "Barcelona",
    targetLeague: "La Liga",
    boosts: { pace: 97, acceleration: 97, finishing: 96, dribbling: 95 },
    hiddenBoosts: { longevity: 88, injuryRisk: 12 },
    realism: 85,
    likelihood: "Very High",
    theme: "transfer",
    legacyGoals: [
      "Form the 'Fantastic Four' with Ronaldinho, Eto'o, and Messi in 2006–07",
      "Finally win the Ballon d'Or",
    ],
    consequences: [
      "A 100% fit 2006 Thierry Henry takes La Liga by storm alongside peak Ronaldinho.",
    ],
  },
  {
    id: "riquelme-conquers-europe-2006",
    title: "The Last Classic No. 10",
    description:
      "Juan Román Riquelme buries his 89th-minute penalty against Arsenal in 2006, takes Villarreal to the Champions League title, and joins Manchester United.",
    realHistory:
      "Jens Lehmann saved Riquelme's 89th-minute penalty in the 2006 Champions League semifinal second leg; after a dispute with Manuel Pellegrini, Riquelme returned to Boca Juniors in 2007 despite a formal bid from Sir Alex Ferguson.",
    divergencePoint:
      "Riquelme converts the penalty to send Villarreal to the Paris Final, then accepts Sir Alex Ferguson's summer 2006 bid to orchestrate Manchester United's midfield.",
    player: "Juan Román Riquelme",
    startYear: 2006,
    startAge: 28,
    startClub: "Manchester United",
    targetLeague: "Premier League",
    boosts: { vision: 99, passing: 98, ballControl: 98, freeKicks: 96, composure: 96 },
    hiddenBoosts: { consistency: 92, clutchFactor: 95 },
    realism: 60,
    likelihood: "Moderate",
    theme: "redemption",
    legacyGoals: [
      "Orchestrate Manchester United's attack feeding Rooney and Cristiano Ronaldo",
      "Prove the classic Enganche No. 10 can rule modern European football",
    ],
    consequences: [
      "Sir Alex Ferguson pairs Riquelme's supreme through-balls with the blistering runs of Ronaldo and Rooney.",
    ],
  },
  {
    id: "buffon-man-city-2007",
    title: "Buffon Stays in the Champions League in 2006",
    description:
      "Following the 2006 World Cup triumph and Calciopoli, Gianluigi Buffon joins AC Milan instead of playing in Serie B, uniting with Maldini, Nesta, and Kaká.",
    realHistory:
      "Fresh off winning the 2006 World Cup and Yashin Award, Buffon loyally stayed with Juventus in Serie B while AC Milan won the 2006–07 Champions League with Dida.",
    divergencePoint:
      "In July 2006, 28-year-old World Cup champion Gianluigi Buffon transfers to AC Milan to guard the Rossoneri goal behind Maldini and Nesta.",
    player: "Gianluigi Buffon",
    startYear: 2006,
    startAge: 28,
    startClub: "AC Milan",
    targetLeague: "Serie A",
    boosts: { reflexes: 97, gkPositioning: 98, handling: 97, diving: 96 },
    hiddenBoosts: { longevity: 99, consistency: 98 },
    realism: 65,
    likelihood: "Moderate",
    theme: "transfer",
    legacyGoals: [
      "Win the 2007 UEFA Champions League and multiple European crowns with AC Milan",
      "Win the 2006 Ballon d'Or as a goalkeeper",
    ],
    consequences: [
      "Buffon extends AC Milan's defensive invincibility well into the 2010s.",
    ],
  },
  {
    id: "rooney-longevity",
    title: "Wazza Peak",
    description:
      "Wayne Rooney adopts Cristiano Ronaldo's strict sports-science regime in 2008, preserving his explosive street-football power well into his mid-30s.",
    realHistory:
      "Having played senior Premier League football since age 16, Rooney's explosive physicality began to wane by his late 20s, leading him to leave European football for MLS at age 32.",
    divergencePoint:
      "After winning the 2008 Champions League at age 23, Rooney commits to year-round elite conditioning, remaining at peak speed through his mid-30s.",
    player: "Wayne Rooney",
    startYear: 2008,
    startAge: 23,
    startClub: "Manchester United",
    targetLeague: "Premier League",
    boosts: { pace: 91, stamina: 96, finishing: 94, shotPower: 95 },
    hiddenBoosts: { longevity: 94, injuryRisk: 10, consistency: 95 },
    realism: 40,
    likelihood: "Unlikely",
    theme: "redemption",
    legacyGoals: [
      "Win the Ballon d'Or as Manchester United's undisputed talisman after 2009",
      "Surpass Alan Shearer's 260 Premier League goals",
    ],
    consequences: [
      "Instead of declining at 29, Rooney remains a 92+ OVR world-class superstar through 2018.",
    ],
  },
  {
    id: "kaka-healthy",
    title: "The Undisturbed Prince",
    description:
      "Kaká never suffers his chronic meniscus & pubalgia issues in 2009 and forms an unstoppable duo with Cristiano Ronaldo at Real Madrid.",
    realHistory:
      "After joining Real Madrid for €67m in 2009, Kaká played through a damaged left knee meniscus at the 2010 World Cup, losing the explosive 50-yard stride that won him the 2007 Ballon d'Or.",
    divergencePoint:
      "27-year-old Kaká arrives at Real Madrid in summer 2009 with completely healthy knees, pairing his electric counter-attacking stride with Cristiano Ronaldo.",
    player: "Kaká",
    startYear: 2009,
    startAge: 27,
    startClub: "Real Madrid",
    targetLeague: "La Liga",
    boosts: { acceleration: 97, pace: 96, dribbling: 96, vision: 95, longShots: 94 },
    hiddenBoosts: { injuryRisk: 8, longevity: 88, consistency: 92 },
    realism: 45,
    likelihood: "Moderate",
    theme: "injury",
    legacyGoals: [
      "Break Pep's Barcelona dominance and win La Décima years before 2014",
      "Claim a second Ballon d'Or in Madrid",
    ],
    consequences: [
      "Prime Kaká + Prime Cristiano Ronaldo becomes the fastest counter-attacking duo in football history.",
    ],
  },
  {
    id: "robben-stays-real-madrid-2009",
    title: "The Flying Dutchman Stays in Madrid",
    description:
      "Real Madrid refuses to sell Arjen Robben in summer 2009, deploying Robben on the right wing and Cristiano Ronaldo on the left wing.",
    realHistory:
      "Despite Robben being Real Madrid's best pre-season performer in 2009, Florentino Pérez sold him to Bayern Munich for €25m to balance Galactico spending. Robben immediately led Bayern to 3 Champions League Finals in 4 years.",
    divergencePoint:
      "Manuel Pellegrini convinces Florentino Pérez to keep 25-year-old Arjen Robben in August 2009 alongside Cristiano Ronaldo, Kaká, and Benzema.",
    player: "Arjen Robben",
    startYear: 2009,
    startAge: 25,
    startClub: "Real Madrid",
    targetLeague: "La Liga",
    boosts: { pace: 97, acceleration: 97, dribbling: 96, finishing: 93, curve: 96 },
    hiddenBoosts: { injuryRisk: 12, longevity: 88, clutchFactor: 95 },
    realism: 75,
    likelihood: "High",
    theme: "transfer",
    legacyGoals: [
      "Form the deadliest inverted winger duo in history alongside Cristiano Ronaldo",
      "Win 3+ Champions Leagues with Real Madrid",
    ],
    consequences: [
      "With Robben kept healthy on the right wing and Ronaldo on the left, Real Madrid scores 130+ league goals a season.",
    ],
  },
  {
    id: "zlatan-stays-inter-2009",
    title: "Zlatan Stays for Mourinho's Treble",
    description:
      "Zlatan Ibrahimović rejects Barcelona in summer 2009 to stay with José Mourinho at Inter Milan and spearhead their 2010 Champions League campaign.",
    realHistory:
      "Ibrahimović left Inter for Barcelona in July 2009 in the famous Samuel Eto'o swap deal to win the Champions League—only for Mourinho's Inter to eliminate Barça and win the 2010 Treble without him.",
    divergencePoint:
      "José Mourinho convinces 28-year-old Serie A Capocannoniere Zlatan Ibrahimović to stay at San Siro in summer 2009 alongside Wesley Sneijder.",
    player: "Zlatan Ibrahimović",
    startYear: 2009,
    startAge: 28,
    startClub: "Inter Milan",
    targetLeague: "Serie A",
    boosts: { finishing: 95, shotPower: 97, strength: 96, ballControl: 95, volleys: 97 },
    hiddenBoosts: { clutchFactor: 96, consistency: 95 },
    realism: 80,
    likelihood: "High",
    theme: "manager",
    legacyGoals: [
      "Win the UEFA Champions League trophy that eluded Zlatan throughout his career",
      "Win the 2010 Ballon d'Or at Inter Milan",
    ],
    consequences: [
      "Ibrahimović finally lifts the UEFA Champions League trophy under José Mourinho.",
    ],
  },
  {
    id: "benzema-man-utd-2009",
    title: "Ferguson's Heir to Cristiano",
    description:
      "Sir Alex Ferguson outbids Real Madrid for 21-year-old Lyon prodigy Karim Benzema in summer 2009 to partner Wayne Rooney at Old Trafford.",
    realHistory:
      "Sir Alex Ferguson met Benzema and tried to sign him with the £80m Cristiano Ronaldo fee in July 2009, but Florentino Pérez personally visited Benzema's home in Bron to bring him to Real Madrid.",
    divergencePoint:
      "22-year-old Karim Benzema accepts Sir Alex Ferguson's offer in July 2009 to become Manchester United's new No. 9 alongside Wayne Rooney.",
    player: "Karim Benzema",
    startYear: 2009,
    startAge: 22,
    startClub: "Manchester United",
    targetLeague: "Premier League",
    boosts: { finishing: 94, ballControl: 94, vision: 92, dribbling: 92 },
    hiddenBoosts: { longevity: 96, clutchFactor: 96 },
    realism: 85,
    likelihood: "Very High",
    theme: "transfer",
    legacyGoals: [
      "Lead Manchester United past Barcelona in the 2011 Champions League Final",
      "Win multiple Premier League Golden Boots and a Ballon d'Or in England",
    ],
    consequences: [
      "Rooney and Benzema form a decade-long strike partnership that keeps Manchester United on top after Ferguson's retirement.",
    ],
  },

  // ============================================================================
  // 2010s - 2020s MODERN WHAT-IFS & SLIDING DOORS
  // ============================================================================
  {
    id: "lewandowski-blackburn",
    title: "The Volcano Transfer",
    description:
      "The Icelandic volcano Eyjafjallajökull doesn't erupt in April 2010, and Robert Lewandowski flies to England to sign for Sam Allardyce's Blackburn Rovers.",
    realHistory:
      "Lewandowski had booked a flight to visit Blackburn Rovers and agreed a €4.5m move from Lech Poznań in April 2010, until the Eyjafjallajökull volcanic ash cloud grounded European flights and Borussia Dortmund signed him instead.",
    divergencePoint:
      "Clear skies over Europe in April 2010 allow 22-year-old Robert Lewandowski to land in Manchester and complete his move to Blackburn Rovers.",
    player: "Robert Lewandowski",
    startYear: 2010,
    startAge: 22,
    startClub: "Blackburn Rovers",
    targetLeague: "Premier League",
    realism: 95,
    likelihood: "Almost Guaranteed",
    theme: "transfer",
    legacyGoals: [
      "Fire Blackburn Rovers into European qualification before earning a Premier League super-move",
      "Win 3+ Premier League Golden Boots",
    ],
    consequences: [
      "Lewandowski becomes a Premier League legend instead of a Bundesliga icon.",
      "Jürgen Klopp's Borussia Dortmund must find a different striker in 2010.",
    ],
  },
  {
    id: "balotelli-disciplined-2010",
    title: "Super Mario Unchained",
    description:
      "After winning the 2010 Golden Boy and Champions League Treble, 20-year-old Mario Balotelli channels 100% of his natural talent at Manchester City.",
    realHistory:
      "When receiving the 2010 Golden Boy award at age 20, Balotelli boasted only Messi was better than him, and José Mourinho called his raw physical and technical gift 'unstoppable'—before inconsistency derailed his prime.",
    divergencePoint:
      "At age 20 in 2010, Mario Balotelli commits to elite professional focus under Roberto Mancini at Manchester City.",
    player: "Mario Balotelli",
    startYear: 2010,
    startAge: 20,
    startClub: "Manchester City",
    targetLeague: "Premier League",
    boosts: { shotPower: 96, finishing: 93, strength: 92, penalties: 98, dribbling: 91, pace: 91 },
    hiddenBoosts: { consistency: 94, clutchFactor: 95, longevity: 88 },
    realism: 45,
    likelihood: "Unlikely",
    theme: "redemption",
    legacyGoals: [
      "Win the Premier League Golden Boot and Ballon d'Or at Manchester City",
      "Lead Italy to the Euro 2012 title and 2014 World Cup",
    ],
    consequences: [
      "Balotelli and Agüero form a generational strike partnership for a decade in Manchester.",
    ],
  },
  {
    id: "torres-healthy-liverpool-2010",
    title: "El Niño & El Pistolero at Anfield",
    description:
      "Fernando Torres avoids his 2010 knee cartilage surgery, rejects Chelsea in January 2011, and forms a dream Liverpool strike partnership with Luis Suárez.",
    realHistory:
      "Torres rushed back from April 2010 meniscus surgery to play in the World Cup, tearing his adductor in the Final and losing his explosive first yard just before moving to Chelsea for £50m on the same day Liverpool signed Luis Suárez.",
    divergencePoint:
      " Liverpool signs Luis Suárez in January 2011 TO PLAY WITH a healthy 27-year-old Fernando Torres rather than replace him.",
    player: "Fernando Torres",
    startYear: 2011,
    startAge: 27,
    startClub: "Liverpool",
    targetLeague: "Premier League",
    boosts: { pace: 96, acceleration: 96, finishing: 95, positioning: 94, dribbling: 91 },
    hiddenBoosts: { injuryRisk: 10, longevity: 86, consistency: 92 },
    realism: 75,
    likelihood: "High",
    theme: "injury",
    legacyGoals: [
      "Win the Premier League title with Liverpool alongside Luis Suárez and Steven Gerrard",
      "Score 200+ goals in Liverpool red",
    ],
    consequences: [
      "Liverpool never spends £35m on Andy Carroll; instead, Prime Torres + Prime Suárez terrorizes the Premier League from 2011 to 2015.",
    ],
  },
  {
    id: "aguero-real-madrid",
    title: "Cross-Town Betrayal in Madrid",
    description:
      "Sergio Agüero forces a move directly across the Spanish capital from Atlético Madrid to José Mourinho's Real Madrid in summer 2011.",
    realHistory:
      "Real Madrid wanted to trigger Agüero's €45m clause in May 2011, but Atlético's board refused to break their non-aggression pact with Real and sold him to Manchester City instead.",
    divergencePoint:
      "Florentino Pérez triggers 23-year-old Sergio Agüero's €45m buyout clause in July 2011, bringing Kun Agüero to José Mourinho's Real Madrid.",
    player: "Sergio Agüero",
    startYear: 2011,
    startAge: 23,
    startClub: "Real Madrid",
    targetLeague: "La Liga",
    hiddenBoosts: { injuryRisk: 15 },
    realism: 65,
    likelihood: "Moderate",
    theme: "rivalry",
    legacyGoals: [
      "Win multiple Champions Leagues and La Liga Golden Boots at the Bernabéu",
      "Form a lethal partnership with Cristiano Ronaldo and Mesut Özil",
    ],
    consequences: [
      "Manchester City never experiences the '93:20 AGÜEROOOO!' moment in 2012.",
      "The Madrid Derby becomes the fiercest rivalry on the planet.",
    ],
  },
  {
    id: "pato-fitness",
    title: "The Unstoppable Duck",
    description:
      "Alexandre Pato maintains elite hamstring durability at AC Milan in 2011 and rejects PSG to carry the Rossoneri through the 2010s.",
    realHistory:
      "After scoring 14 goals to help AC Milan win the 2010–11 Scudetto at age 21 and burning Barcelona inside 24 seconds at Camp Nou, 15 consecutive muscular tears between 2011 and 2013 forced Pato back to Brazil at age 23.",
    divergencePoint:
      "MilanLab pinpoints and resolves 22-year-old Pato's biomechanical hamstring imbalance in summer 2011, preserving his 98 acceleration throughout his 20s.",
    player: "Alexandre Pato",
    startYear: 2011,
    startAge: 22,
    startClub: "AC Milan",
    targetLeague: "Serie A",
    boosts: { pace: 97, acceleration: 98, finishing: 93, dribbling: 94 },
    hiddenBoosts: { longevity: 88, injuryRisk: 5, consistency: 90 },
    realism: 35,
    likelihood: "Low",
    theme: "injury",
    legacyGoals: [
      "Prevent AC Milan's 2010s banter era and win 3+ Serie A titles",
      "Fulfill Carlo Ancelotti's prophecy as Ronaldo Nazário's true heir",
    ],
    consequences: [
      "With a healthy 93+ OVR Pato and Ibrahimović, AC Milan blocks Juventus's 9-year Scudetto monopoly.",
    ],
  },
  {
    id: "modric-chelsea-2011",
    title: "Abramovich Wins the Modrić Standoff",
    description:
      "Tottenham Hotspur accepts Chelsea's £40m bid for Luka Modrić in summer 2011 instead of holding out to sell him to Real Madrid a year later.",
    realHistory:
      "Modrić handed in a transfer request in summer 2011 after meeting Roman Abramovich on his yacht, but Daniel Levy refused to sell to a London rival and sold him to Real Madrid for £30m in 2012.",
    divergencePoint:
      "Daniel Levy accepts Chelsea's £40m deadline-day offer in August 2011, sending 26-year-old Luka Modrić to Stamford Bridge.",
    player: "Luka Modrić",
    startYear: 2011,
    startAge: 26,
    startClub: "Chelsea",
    targetLeague: "Premier League",
    boosts: { vision: 97, passing: 97, ballControl: 96, stamina: 93 },
    hiddenBoosts: { longevity: 99, consistency: 97 },
    realism: 85,
    likelihood: "Very High",
    theme: "transfer",
    legacyGoals: [
      "Orchestrate Chelsea's midfield for a decade alongside Lampard and Hazard",
      "Win multiple Champions Leagues and the 2018 Ballon d'Or in Chelsea blue",
    ],
    consequences: [
      "Real Madrid's famous 'KCM' midfield trio never forms without Modrić.",
    ],
  },
  {
    id: "hazard-man-utd-2012",
    title: "Hazard Chooses Ferguson in 2012",
    description:
      "In May 2012, Eden Hazard tweets 'I'm signing for the Premier League champions'—or rather, Sir Alex Ferguson's Manchester United instead of Chelsea.",
    realHistory:
      "Hazard was courted by Manchester United, Manchester City, and Chelsea in summer 2012; Chelsea's dramatic Champions League triumph in Munich convinced him to pick Stamford Bridge.",
    divergencePoint:
      "Sir Alex Ferguson convinces 21-year-old Lille superstar Eden Hazard to join Manchester United alongside Robin van Persie and Wayne Rooney in June 2012.",
    player: "Eden Hazard",
    startYear: 2012,
    startAge: 21,
    startClub: "Manchester United",
    targetLeague: "Premier League",
    boosts: { dribbling: 97, agility: 97, acceleration: 95, balance: 96 },
    hiddenBoosts: { consistency: 93, clutchFactor: 94 },
    realism: 85,
    likelihood: "Very High",
    theme: "transfer",
    legacyGoals: [
      "Carry Manchester United through the post-Ferguson 2010s without a title drought",
      "Win the PFA Player of the Year and Ballon d'Or at Old Trafford",
    ],
    consequences: [
      "With prime Eden Hazard on the left wing, Manchester United remains a perennial Premier League champion after 2013.",
    ],
  },
  {
    id: "bale-man-utd",
    title: "Old Trafford's Welsh Dragon",
    description:
      "Gareth Bale accepts Manchester United's higher £100m bid in summer 2013 instead of Real Madrid, succeeding Sir Alex Ferguson's era.",
    realHistory:
      "Manchester United offered Tottenham more money than Real Madrid's world-record €100m in summer 2013, but Bale's heart was set on Madrid, where he won 5 Champions Leagues.",
    divergencePoint:
      "24-year-old Gareth Bale chooses Manchester United's £100m offer in August 2013 to become the face of Old Trafford.",
    player: "Gareth Bale",
    startYear: 2013,
    startAge: 24,
    startClub: "Manchester United",
    targetLeague: "Premier League",
    hiddenBoosts: { injuryRisk: 15, longevity: 86 },
    realism: 70,
    likelihood: "Moderate",
    theme: "transfer",
    legacyGoals: [
      "Keep Manchester United at the top of the Premier League post-2013",
      "Win the PFA Player of the Year and Ballon d'Or in England",
    ],
    consequences: [
      "Bale and Robin van Persie carry Manchester United to immediate post-Ferguson silverware.",
    ],
  },
  {
    id: "suarez-arsenal",
    title: "40 Million and One Pound",
    description:
      "Liverpool honors Luis Suárez's clause in summer 2013 and sells him to Arsenal, where he pairs with Mesut Özil, Santi Cazorla, and Alexis Sánchez.",
    realHistory:
      "Arsenal bid £40,000,001 in July 2013 believing it triggered Suárez's release clause, but Liverpool owner John W. Henry refused to sell. Suárez scored 31 goals in 33 PL games for Liverpool in 2013–14 before joining Barcelona.",
    divergencePoint:
      "Liverpool accepts Arsenal's £40m+1 bid in August 2013, uniting 26-year-old Luis Suárez with Mesut Özil at the Emirates.",
    player: "Luis Suárez",
    startYear: 2013,
    startAge: 26,
    startClub: "Arsenal",
    targetLeague: "Premier League",
    realism: 85,
    likelihood: "Very High",
    theme: "transfer",
    legacyGoals: [
      "End Arsenal's Premier League title drought in 2013–14 and 2015–16",
      "Win the European Golden Shoe at the Emirates",
    ],
    consequences: [
      "Fed by Mesut Özil and Cazorla, peak 2013–14 Luis Suárez wins Arsène Wenger two more Premier League crowns.",
    ],
  },
  {
    id: "neymar-real-madrid-2013",
    title: "Florentino Wins the Neymar War",
    description:
      "Neymar chooses Real Madrid over Barcelona in summer 2013, uniting with Prime Cristiano Ronaldo at the Santiago Bernabéu.",
    realHistory:
      "Neymar passed a medical with Real Madrid as a youth and Florentino Pérez offered a higher package in 2013, before Neymar chose Barcelona to play with Messi and form the MSN trio.",
    divergencePoint:
      "21-year-old Neymar signs for Real Madrid in June 2013, forming an electric wing duo with Prime Cristiano Ronaldo.",
    player: "Neymar",
    startYear: 2013,
    startAge: 21,
    startClub: "Real Madrid",
    targetLeague: "La Liga",
    boosts: { dribbling: 98, agility: 98, finishing: 93, vision: 94 },
    hiddenBoosts: { injuryRisk: 15, longevity: 88 },
    realism: 80,
    likelihood: "High",
    theme: "rivalry",
    legacyGoals: [
      "Win 4+ Champions Leagues alongside Cristiano Ronaldo and Luka Modrić",
      "Inherit the Bernabéu throne and win multiple Ballon d'Ors after 2018",
    ],
    consequences: [
      "MSN never forms at Barcelona; instead, Real Madrid deploys Neymar, Benzema, and Cristiano Ronaldo.",
    ],
  },
  {
    id: "de-bruyne-chelsea-stay",
    title: "Mourinho Trusts KDB",
    description:
      "José Mourinho makes a 22-year-old Kevin De Bruyne Chelsea's starting No. 10 in 2013 instead of selling him to Wolfsburg.",
    realHistory:
      "After starting Chelsea's 2013–14 opener, De Bruyne was benched by Mourinho and sold to Wolfsburg for £18m in January 2014, before returning to England with Manchester City to win 6 Premier League titles.",
    divergencePoint:
      "Mourinho installs 22-year-old Kevin De Bruyne as Chelsea's undisputed playmaker in August 2013 alongside Eden Hazard.",
    player: "Kevin De Bruyne",
    startYear: 2013,
    startAge: 22,
    startClub: "Chelsea",
    targetLeague: "Premier League",
    realism: 60,
    likelihood: "Moderate",
    theme: "manager",
    legacyGoals: [
      "Build a decade-long Chelsea dynasty alongside Eden Hazard",
      "Break the all-time Premier League assist record in Chelsea blue",
    ],
    consequences: [
      "De Bruyne and Eden Hazard in their primes make Chelsea the dominant force of English football in the 2010s.",
    ],
  },
  {
    id: "salah-chelsea-stay",
    title: "Stamford Bridge's Egyptian King",
    description:
      "Mohamed Salah is given a starting right-wing role at Chelsea in 2014 alongside Eden Hazard and Kevin De Bruyne.",
    realHistory:
      "Chelsea signed 21-year-old Salah from Basel in January 2014 after he scored against them in the UCL, but gave him just 13 Premier League appearances before loaning him to Fiorentina and Roma.",
    divergencePoint:
      "Chelsea backs 22-year-old Mohamed Salah as their starting right winger in 2014 opposite Eden Hazard.",
    player: "Mohamed Salah",
    startYear: 2014,
    startAge: 22,
    startClub: "Chelsea",
    targetLeague: "Premier League",
    realism: 45,
    likelihood: "Unlikely",
    theme: "transfer",
    legacyGoals: [
      "Win multiple Premier League Golden Boots at Stamford Bridge",
      "Capture 2+ Champions Leagues with Chelsea",
    ],
    consequences: [
      "Chelsea never sells Salah and De Bruyne, assembling the greatest attacking trio in Premier League history with Hazard.",
    ],
  },
  {
    id: "reus-healthy",
    title: "Marco Redefined",
    description:
      "Marco Reus avoids the ankle ligament tear right before the 2014 World Cup and stays injury-free throughout his Borussia Dortmund career.",
    realHistory:
      "Reus tore his syndesmosis ligament in Germany's final warm-up match before they won the 2014 World Cup, and missed multiple major tournaments and Bundesliga title run-ins through injury.",
    divergencePoint:
      "25-year-old Marco Reus boards the plane to Brazil 100% healthy in June 2014 and enjoys an injury-free decade as Dortmund's talisman.",
    player: "Marco Reus",
    startYear: 2014,
    startAge: 25,
    startClub: "Borussia Dortmund",
    targetLeague: "Bundesliga",
    boosts: { pace: 93, finishing: 92, vision: 92, dribbling: 93 },
    hiddenBoosts: { injuryRisk: 8, consistency: 94, longevity: 88 },
    realism: 45,
    likelihood: "Unlikely",
    theme: "injury",
    legacyGoals: [
      "Win the 2014 World Cup with Germany and finally lift the Bundesliga Meisterschale with Dortmund",
      "Win the UEFA Champions League in black and yellow",
    ],
    consequences: [
      "Reus stars in Germany's 2014 World Cup triumph and leads Dortmund past Bayern Munich in the Bundesliga title race.",
    ],
  },
  {
    id: "lewandowski-real-madrid-2014",
    title: "Four Goals Earned the White Shirt",
    description:
      "After scoring four goals against Real Madrid in 2013, Robert Lewandowski signs for Real Madrid as a free agent in summer 2014 instead of Bayern Munich.",
    realHistory:
      "Florentino Pérez tried to hijack Lewandowski's pre-contract with Bayern Munich after his 4-goal semifinal demolition of Madrid in 2013, even sending a formal contract offer in December 2013.",
    divergencePoint:
      "In July 2014, 26-year-old free agent Robert Lewandowski signs for Real Madrid instead of Bayern Munich.",
    player: "Robert Lewandowski",
    startYear: 2014,
    startAge: 26,
    startClub: "Real Madrid",
    targetLeague: "La Liga",
    boosts: { finishing: 98, positioning: 98, shotPower: 95, heading: 94 },
    hiddenBoosts: { consistency: 97, longevity: 96 },
    realism: 75,
    likelihood: "High",
    theme: "transfer",
    legacyGoals: [
      "Score 50+ goals a season alongside Cristiano Ronaldo in La Liga",
      "Win 4+ Champions Leagues and the 2020 Ballon d'Or in Madrid",
    ],
    consequences: [
      "Borussia Dortmund's Bundesliga rivals Bayern Munich lose out on 344 goals over the next eight seasons.",
    ],
  },
  {
    id: "kante-arsenal-2016",
    title: "The Missing Piece Wenger Needed",
    description:
      "After winning the 2016 Premier League miracle with Leicester City, N'Golo Kanté joins Arsène Wenger's Arsenal instead of Chelsea.",
    realHistory:
      "Wenger revealed he tried to sign Kanté both from Caen in 2015 and from Leicester in 2016, before Chelsea triggered his £32m clause and immediately won the 2016–17 Premier League and 2021 Champions League.",
    divergencePoint:
      "Arsenal triggers 25-year-old N'Golo Kanté's £32m release clause in July 2016, giving Mesut Özil and Alexis Sánchez the ultimate ball-winning shield.",
    player: "N'Golo Kanté",
    startYear: 2016,
    startAge: 25,
    startClub: "Arsenal",
    targetLeague: "Premier League",
    boosts: { stamina: 99, interceptions: 98, tackling: 96, defensiveAwareness: 96, pace: 89 },
    hiddenBoosts: { consistency: 98, clutchFactor: 95, injuryRisk: 10 },
    realism: 85,
    likelihood: "Very High",
    theme: "transfer",
    legacyGoals: [
      "Deliver Arsène Wenger a final Premier League crown and Arsenal's first Champions League",
      "Win back-to-back Premier League titles with two different clubs",
    ],
    consequences: [
      "Kanté solves Arsenal's defensive midfield vulnerability overnight, transforming Wenger's final years.",
    ],
  },
  {
    id: "pogba-juve-stay",
    title: "Pog-Dynasty in Turin",
    description:
      "Paul Pogba rejects a return to Manchester United in 2016 and remains the centerpiece of Juventus's midfield.",
    realHistory:
      "After 4 straight Serie A titles and a Champions League Final at Juventus, 23-year-old Pogba returned to a turbulent Manchester United for a world-record €105m in August 2016.",
    divergencePoint:
      "23-year-old Paul Pogba stays at Juventus in 2016, wearing the iconic No. 10 shirt alongside Paulo Dybala and Gonzalo Higuaín.",
    player: "Paul Pogba",
    startYear: 2016,
    startAge: 23,
    startClub: "Juventus",
    targetLeague: "Serie A",
    boosts: { passing: 93, longPassing: 95, vision: 93, longShots: 92, dribbling: 92 },
    hiddenBoosts: { consistency: 92, longevity: 88, injuryRisk: 15 },
    realism: 75,
    likelihood: "High",
    theme: "transfer",
    legacyGoals: [
      "Lead Juventus to victory in the 2017 Champions League Final",
      "Win the Ballon d'Or in 2018 after winning the World Cup with France",
    ],
    consequences: [
      "Surrounded by Juventus's tactical structure, Pogba fulfills his generational midfield potential.",
    ],
  },
  {
    id: "neymar-stays-barca",
    title: "MSN Never Breaks",
    description:
      "Neymar rejects PSG's €222m release clause in 2017 and stays at Barcelona to win more Champions Leagues with Messi and Suárez.",
    realHistory:
      "PSG triggered Neymar's €222m buyout clause in August 2017. At PSG, recurring metatarsal fractures limited him to barely 50% of available matches while Barcelona squandered the fee on Coutinho and Dembélé.",
    divergencePoint:
      "Following the 6–1 Remontada in 2017, 25-year-old Neymar signs a new contract at Barcelona to keep the MSN front three intact.",
    player: "Neymar",
    startYear: 2017,
    startAge: 25,
    startClub: "Barcelona",
    targetLeague: "La Liga",
    hiddenBoosts: { longevity: 88, consistency: 92, injuryRisk: 15 },
    realism: 85,
    likelihood: "Very High",
    theme: "transfer",
    legacyGoals: [
      "Win 2+ more Champions Leagues alongside Messi and Suárez",
      "Succeed Messi as Barcelona's captain and Ballon d'Or winner",
    ],
    consequences: [
      "Barcelona never wastes €400m+ on Coutinho, Dembélé, and Griezmann, avoiding their financial crisis.",
      "Neymar avoids the Ligue 1 metatarsal fractures that derailed his prime.",
    ],
  },
  {
    id: "mbappe-real-2017",
    title: "The 2017 Monaco Galactico",
    description:
      "A 19-year-old Kylian Mbappé accepts Real Madrid's €180m bid in summer 2017 directly from AS Monaco instead of joining PSG.",
    realHistory:
      "Monaco accepted Real Madrid's €180m bid for Mbappé in July 2017, but Mbappé chose hometown club PSG for guaranteed starting minutes ahead of the 2018 World Cup, delaying his Madrid move by seven years.",
    divergencePoint:
      "In August 2017, 19-year-old Kylian Mbappé signs directly for Zinedine Zidane's Real Madrid from AS Monaco.",
    player: "Kylian Mbappé",
    startYear: 2017,
    startAge: 19,
    startClub: "Real Madrid",
    targetLeague: "La Liga",
    realism: 85,
    likelihood: "High",
    theme: "transfer",
    legacyGoals: [
      "Win 4+ Champions Leagues at Real Madrid before turning 27",
      "Claim multiple Ballon d'Or trophies in La Liga",
    ],
    consequences: [
      "Mbappé learns directly under Zinedine Zidane and Cristiano Ronaldo in 2017–18 before taking over as Madrid's main man.",
    ],
  },
  {
    id: "dembele-injury-free-2017",
    title: "The Two-Footed Phenomenon Unbroken",
    description:
      "Ousmane Dembélé never ruptures his hamstring in his third Barcelona match in September 2017 and fulfills his ambidextrous 95-potential ceiling at Camp Nou.",
    realHistory:
      "Signed for €105m from Dortmund in August 2017 at age 20, Dembélé ruptured his hamstring tendon on his first La Liga start at Getafe, triggering 14 separate muscle injuries over six seasons.",
    divergencePoint:
      "20-year-old Ousmane Dembélé stays 100% injury-free in 2017–18, supplying Lionel Messi and Luis Suárez with electric two-footed wing play.",
    player: "Ousmane Dembélé",
    startYear: 2017,
    startAge: 20,
    startClub: "Barcelona",
    targetLeague: "La Liga",
    boosts: { pace: 97, acceleration: 97, dribbling: 96, agility: 96, crossing: 92, finishing: 88 },
    hiddenBoosts: { injuryRisk: 8, consistency: 92, longevity: 88 },
    realism: 55,
    likelihood: "Moderate",
    theme: "injury",
    legacyGoals: [
      "Bury the 4th goal vs Liverpool in 2019 and win the UEFA Champions League with Barcelona",
      "Lead La Liga in assists for 5+ seasons",
    ],
    consequences: [
      "A healthy, confident Dembélé makes it 4–0 against Liverpool at Camp Nou in 2019, propelling Barcelona to the Treble.",
    ],
  },
  {
    id: "hazard-real-madrid-early",
    title: "Unbroken Bernabéu No. 7",
    description:
      "Eden Hazard moves to Real Madrid in 2018 right after the World Cup at peak fitness and never suffers the ankle fracture that ruined his Madrid spell.",
    realHistory:
      "Chelsea blocked Hazard's move in 2018 before selling him to Real Madrid in 2019, where a fractured ankle from a Thomas Meunier tackle in November 2019 ended his elite career.",
    divergencePoint:
      "Real Madrid signs 27-year-old Eden Hazard immediately after his dazzling 2018 World Cup to replace Cristiano Ronaldo.",
    player: "Eden Hazard",
    startYear: 2018,
    startAge: 27,
    startClub: "Real Madrid",
    targetLeague: "La Liga",
    boosts: { dribbling: 97, agility: 97, acceleration: 95, balance: 96, finishing: 90 },
    hiddenBoosts: { injuryRisk: 10, longevity: 88, consistency: 92 },
    realism: 80,
    likelihood: "High",
    theme: "injury",
    legacyGoals: [
      "Fill Cristiano Ronaldo's shoes and win 2+ Champions Leagues as Real Madrid's star",
      "Win the Ballon d'Or alongside Karim Benzema",
    ],
    consequences: [
      "Hazard and Benzema form an electric partnership in La Liga from 2018 to 2023.",
    ],
  },
  {
    id: "cr7-stays-real-madrid-2018",
    title: "Nine Seasons Wasn't Enough",
    description:
      "Florentino Pérez grants Cristiano Ronaldo's contract renewal after the 2018 Kiev final, keeping CR7 at Real Madrid instead of selling him to Juventus.",
    realHistory:
      "After winning 3 consecutive Champions Leagues (2016–2018) and scoring 450 goals in 438 games, Ronaldo left Real Madrid for Juventus for €100m in July 2018.",
    divergencePoint:
      "Florentino Pérez matches 33-year-old Cristiano Ronaldo's contract terms after the 2018 Kiev Champions League Final, keeping CR7 in Madrid.",
    player: "Cristiano Ronaldo",
    startYear: 2018,
    startAge: 33,
    startClub: "Real Madrid",
    targetLeague: "La Liga",
    boosts: { finishing: 98, positioning: 99, heading: 98, penalties: 96 },
    hiddenBoosts: { longevity: 98, consistency: 96, clutchFactor: 99 },
    realism: 85,
    likelihood: "Very High",
    theme: "transfer",
    legacyGoals: [
      "Win 6+ Champions Leagues with Real Madrid",
      "Score 600+ goals for Real Madrid and win a 6th Ballon d'Or",
    ],
    consequences: [
      "With Modrić, Kroos, and Benzema still feeding him, Ronaldo wins at least two more Ballon d'Ors in Madrid.",
    ],
  },
  {
    id: "hazard-stays-chelsea-2019",
    title: "King of Stamford Bridge Forever",
    description:
      "After scoring twice in the 2019 Europa League Final, Eden Hazard signs a lifetime contract at Chelsea instead of leaving for Real Madrid.",
    realHistory:
      "Hazard left Chelsea after his 2-goal masterclass in the 2019 Europa League Final in Baku, only for ankle fractures in Madrid to force his retirement at age 32.",
    divergencePoint:
      "28-year-old Eden Hazard rejects Real Madrid after Baku in May 2019, committing the rest of his prime to Chelsea.",
    player: "Eden Hazard",
    startYear: 2019,
    startAge: 28,
    startClub: "Chelsea",
    targetLeague: "Premier League",
    boosts: { dribbling: 96, agility: 96, passing: 91, finishing: 90 },
    hiddenBoosts: { injuryRisk: 12, longevity: 88, consistency: 92 },
    realism: 75,
    likelihood: "High",
    theme: "transfer",
    legacyGoals: [
      "Lead Chelsea to the 2021 Champions League title and another Premier League crown",
      "Become Chelsea's greatest all-time player",
    ],
    consequences: [
      "Without the Thomas Meunier ankle fracture in Madrid, Hazard remains a top-5 player in the world at Chelsea into his 30s.",
    ],
  },
  {
    id: "rodri-bayern-2019",
    title: "Der Dirigent of Munich",
    description:
      "Bayern Munich triggers Rodri's €70m Atlético Madrid release clause in summer 2019 before Manchester City, pairing him with Joshua Kimmich.",
    realHistory:
      "Both Bayern Munich and Manchester City pursued 23-year-old Rodri from Atlético Madrid in summer 2019; Pep Guardiola convinced him to join City, where he won 4 straight PL titles, the 2023 Treble, and the 2024 Ballon d'Or.",
    divergencePoint:
      "Bayern Munich closes the €70m release clause first in June 2019, making 23-year-old Rodri the anchor of the Allianz Arena.",
    player: "Rodri",
    startYear: 2019,
    startAge: 23,
    startClub: "Bayern Munich",
    targetLeague: "Bundesliga",
    boosts: { passing: 96, vision: 94, defensiveAwareness: 95, composure: 97, longShots: 92 },
    hiddenBoosts: { consistency: 99, clutchFactor: 97 },
    realism: 80,
    likelihood: "High",
    theme: "transfer",
    legacyGoals: [
      "Win multiple UEFA Champions Leagues with Bayern Munich",
      "Capture the 2024 Ballon d'Or as Bayern and Spain's midfield general",
    ],
    consequences: [
      "A double pivot of Rodri and Kimmich makes Bayern Munich the most dominant midfield in Europe.",
    ],
  },
  {
    id: "messi-man-city",
    title: "The Pep Reunion in Manchester",
    description:
      "Barcelona accepts Lionel Messi's burofax departure in summer 2020, allowing him to reunite with Pep Guardiola at Manchester City.",
    realHistory:
      "In August 2020, Messi sent a burofax to leave Barcelona and reunite with Pep Guardiola at Manchester City, but president Josep Maria Bartomeu threatened a €700m court battle, forcing Messi to stay one more year before joining PSG.",
    divergencePoint:
      "Barcelona honors 33-year-old Lionel Messi's exit clause in August 2020, allowing him to join Pep Guardiola's Manchester City.",
    player: "Lionel Messi",
    startYear: 2020,
    startAge: 33,
    startClub: "Manchester City",
    targetLeague: "Premier League",
    realism: 90,
    likelihood: "Very High",
    theme: "manager",
    legacyGoals: [
      "Conquer the Premier League and win the Champions League with Pep Guardiola",
      "Prove he can dominate rainy nights in England",
    ],
    consequences: [
      "Messi and Kevin De Bruyne in the same Pep Guardiola system shatter every Premier League attacking record.",
    ],
  },
  {
    id: "haaland-man-utd",
    title: "Ole's Norwegian Prodigy",
    description:
      "Erling Haaland chooses Manchester United in January 2020 to reunite with his former Molde manager Ole Gunnar Solskjær.",
    realHistory:
      "Solskjær flew to Salzburg in December 2019 to finalize a €20m deal for his former Molde striker, but Manchester United refused Mino Raiola's demand for a €75m buyout clause, and Haaland signed for Borussia Dortmund.",
    divergencePoint:
      "Ed Woodward agrees to the contract terms in January 2020, bringing 20-year-old Erling Haaland to Old Trafford.",
    player: "Erling Haaland",
    startYear: 2020,
    startAge: 20,
    startClub: "Manchester United",
    targetLeague: "Premier League",
    realism: 80,
    likelihood: "High",
    theme: "manager",
    legacyGoals: [
      "Restore Manchester United to the Premier League throne",
      "Break the Premier League single-season goal record in red",
    ],
    consequences: [
      "Manchester United secures a generational 40-goal-a-season No. 9 at age 20, preventing Manchester City from signing him in 2022.",
    ],
  },
  {
    id: "suarez-stays-barca-2020",
    title: "El Pistolero Stays Beside Messi",
    description:
      "Barcelona cancels the plan to give Luis Suárez away to Atlético Madrid in 2020, keeping Messi and Suárez together at Camp Nou.",
    realHistory:
      "Ronald Koeman told 33-year-old Suárez in a 60-second phone call in 2020 that he was no longer needed, sending him to Atlético Madrid for free—where Suárez scored 21 goals to win La Liga over Barcelona.",
    divergencePoint:
      "Barcelona retains 33-year-old Luis Suárez in September 2020, keeping him and Lionel Messi together at Camp Nou.",
    player: "Luis Suárez",
    startYear: 2020,
    startAge: 33,
    startClub: "Barcelona",
    targetLeague: "La Liga",
    boosts: { finishing: 94, positioning: 96, volleys: 94, composure: 94 },
    hiddenBoosts: { clutchFactor: 96, consistency: 92 },
    realism: 75,
    likelihood: "High",
    theme: "rivalry",
    legacyGoals: [
      "Win the 2020–21 La Liga title with Barcelona instead of Atlético Madrid",
      "Convince Lionel Messi to stay at Barcelona beyond 2021",
    ],
    consequences: [
      "With Suárez's 21 league goals staying at Camp Nou, Barcelona wins the 2020–21 La Liga crown.",
    ],
  },
  {
    id: "kane-man-city",
    title: "Pep's Complete No. 9 in 2021",
    description:
      "Daniel Levy accepts Manchester City's £125m bid for Harry Kane in summer 2021.",
    realHistory:
      "Pep Guardiola publicly confirmed Manchester City made multiple bids up to £125m for Harry Kane in summer 2021, but Tottenham chairman Daniel Levy refused to negotiate, and City signed Erling Haaland a year later.",
    divergencePoint:
      "Tottenham accepts Manchester City's £125m package in August 2021, making 28-year-old Harry Kane Pep Guardiola's centerpiece No. 9.",
    player: "Harry Kane",
    startYear: 2021,
    startAge: 28,
    startClub: "Manchester City",
    targetLeague: "Premier League",
    realism: 85,
    likelihood: "High",
    theme: "transfer",
    legacyGoals: [
      "Win his first career trophies including a Treble at Manchester City",
      "Shatter Alan Shearer's 260 Premier League goal record",
    ],
    consequences: [
      "Harry Kane wins multiple Premier League titles and breaks Shearer's all-time Premier League scoring record by 2025.",
    ],
  },
  {
    id: "cr7-man-city-2021",
    title: "Cristiano in Sky Blue",
    description:
      "In August 2021, Cristiano Ronaldo completes his advanced negotiations with Pep Guardiola's Manchester City instead of receiving Sir Alex Ferguson's last-minute call.",
    realHistory:
      "In August 2021, Ronaldo agreed personal terms to join Pep Guardiola's reigning champions Manchester City from Juventus, until a phone call from Sir Alex Ferguson steered him back to a struggling Manchester United.",
    divergencePoint:
      "36-year-old Cristiano Ronaldo completes his move to Pep Guardiola's Manchester City in August 2021, supplied by Kevin De Bruyne and Bernardo Silva.",
    player: "Cristiano Ronaldo",
    startYear: 2021,
    startAge: 36,
    startClub: "Manchester City",
    targetLeague: "Premier League",
    boosts: { finishing: 96, positioning: 98, heading: 97, shotPower: 95, penalties: 96 },
    hiddenBoosts: { longevity: 98, clutchFactor: 98 },
    realism: 90,
    likelihood: "Almost Guaranteed",
    theme: "rivalry",
    legacyGoals: [
      "Win the Premier League Golden Boot and 6th UEFA Champions League under Pep Guardiola",
      "Score 40+ goals in a Manchester City system creating 25 chances a match",
    ],
    consequences: [
      "Ronaldo and Pep Guardiola unite in the ultimate tactical plot twist of modern football.",
    ],
  },
  {
    id: "mbappe-liverpool-2022",
    title: "Klopp's Red Lightning",
    description:
      "Kylian Mbappé fulfills his mother's favorite club wish and joins Jürgen Klopp's Liverpool in 2022 alongside Mohamed Salah.",
    realHistory:
      "Mbappé revealed he held talks with Jürgen Klopp and Liverpool—his mother Fayza Lamari's favorite club—before signing his 2022 PSG extension.",
    divergencePoint:
      "In summer 2022, 24-year-old Kylian Mbappé signs for Jürgen Klopp's Liverpool to partner Mohamed Salah at Anfield.",
    player: "Kylian Mbappé",
    startYear: 2022,
    startAge: 24,
    startClub: "Liverpool",
    targetLeague: "Premier League",
    realism: 60,
    likelihood: "Moderate",
    theme: "manager",
    legacyGoals: [
      "Win multiple Premier League and Champions League titles under Jürgen Klopp",
      "Form an unstoppable duo with Mohamed Salah at Anfield",
    ],
    consequences: [
      "Mbappé and Salah in Klopp's heavy-metal counter-attacking system terrorize English and European football.",
    ],
  },
  {
    id: "haaland-real-madrid-2022",
    title: "The Viking of the Bernabéu",
    description:
      "Erling Haaland chooses Real Madrid over Manchester City in summer 2022 to pair with Vinícius Júnior and Luka Modrić.",
    realHistory:
      "Real Madrid and Manchester City went head-to-head for Haaland's €60m Dortmund release clause in 2022; Haaland picked City where his father Alf-Inge played, scoring 52 goals to win the 2023 Treble.",
    divergencePoint:
      "22-year-old Erling Haaland chooses Real Madrid in May 2022, becoming the long-term No. 9 at the Santiago Bernabéu.",
    player: "Erling Haaland",
    startYear: 2022,
    startAge: 22,
    startClub: "Real Madrid",
    targetLeague: "La Liga",
    boosts: { finishing: 97, positioning: 97, pace: 96, strength: 96, shotPower: 96 },
    hiddenBoosts: { consistency: 96, clutchFactor: 96 },
    realism: 85,
    likelihood: "Very High",
    theme: "transfer",
    legacyGoals: [
      "Score 50+ goals a season in La Liga and the Champions League",
      "Win multiple Ballon d'Ors at the Santiago Bernabéu",
    ],
    consequences: [
      "Real Madrid pairs Haaland and Vinícius Jr. in 2022, leaving Manchester City without their Treble-winning striker.",
    ],
  },
  {
    id: "bellingham-liverpool",
    title: "Anfield's Generational Eight",
    description:
      "Jude Bellingham chooses Liverpool over Real Madrid in summer 2023 to wear Steven Gerrard's iconic No. 8 shirt.",
    realHistory:
      "Liverpool spent two years courting Jude Bellingham before withdrawing from the €103m bidding in April 2023, allowing Real Madrid to sign him and win the 2024 Champions League.",
    divergencePoint:
      "FSG sanctions the €103m fee in June 2023, and 20-year-old Jude Bellingham chooses Anfield to lead Jürgen Klopp's midfield rebuild.",
    player: "Jude Bellingham",
    startYear: 2023,
    startAge: 20,
    startClub: "Liverpool",
    targetLeague: "Premier League",
    realism: 75,
    likelihood: "High",
    theme: "transfer",
    legacyGoals: [
      "Lead Liverpool to Premier League and Champions League glory",
      "Win the PFA Player of the Year and Ballon d'Or at Anfield",
    ],
    consequences: [
      "Bellingham, Mac Allister, and Szoboszlai form the most dynamic young midfield in Europe.",
    ],
  },
  {
    id: "messi-barcelona-return-2023",
    title: "The Last Dance at Camp Nou",
    description:
      "La Liga approves Barcelona's financial viability plan on time in June 2023, bringing newly crowned World Cup winner Lionel Messi home to Barcelona.",
    realHistory:
      "After winning the 2022 World Cup, Messi wanted to return to Barcelona in June 2023, but La Liga FFP delays prevented a formal guarantee without selling Barcelona teammates, leading him to join Inter Miami.",
    divergencePoint:
      "Barcelona clears the salary cap space in June 2023, welcoming 36-year-old World Cup champion Lionel Messi back in the No. 10 shirt alongside Lamine Yamal and Pedri.",
    player: "Lionel Messi",
    startYear: 2023,
    startAge: 36,
    startClub: "Barcelona",
    targetLeague: "La Liga",
    boosts: { vision: 99, passing: 98, freeKicks: 97, dribbling: 95, finishing: 94 },
    hiddenBoosts: { clutchFactor: 99, consistency: 96 },
    realism: 85,
    likelihood: "Very High",
    theme: "redemption",
    legacyGoals: [
      "Win one final UEFA Champions League and La Liga crown at Barcelona",
      "Pass the Blaugrana No. 10 torch directly to Lamine Yamal on the pitch",
    ],
    consequences: [
      "Messi receives the proper Camp Nou farewell that was denied to him in 2021.",
    ],
  },
  {
    id: "kane-man-utd-2023",
    title: "England's Captain at Old Trafford",
    description:
      "Manchester United meets Tottenham's £100m valuation in summer 2023, keeping Harry Kane in the Premier League to chase Alan Shearer's record.",
    realHistory:
      "Harry Kane was open to joining Manchester United in summer 2023 to break Alan Shearer's 260-goal Premier League record, before Bayern Munich paid €100m to bring him to the Bundesliga.",
    divergencePoint:
      "30-year-old Harry Kane signs for Manchester United in August 2023 with 213 Premier League goals already to his name.",
    player: "Harry Kane",
    startYear: 2023,
    startAge: 30,
    startClub: "Manchester United",
    targetLeague: "Premier League",
    boosts: { finishing: 97, passing: 93, vision: 92, shotPower: 95, penalties: 97 },
    hiddenBoosts: { consistency: 97, longevity: 94 },
    realism: 80,
    likelihood: "High",
    theme: "transfer",
    legacyGoals: [
      "Shatter Alan Shearer's 260 Premier League goal record within two seasons",
      "Lead Manchester United back to the Premier League title",
    ],
    consequences: [
      "Kane stays in England and becomes the undisputed all-time top scorer in Premier League history.",
    ],
  },
  {
    id: "kvaratskhelia-osimhen-stay-napoli-2024",
    title: "Kings of Mount Vesuvius",
    description:
      "Khvicha Kvaratskhelia commits his prime years to Napoli in 2024 to build a multi-Scudetto dynasty in southern Italy.",
    realHistory:
      "After ending Napoli's 33-year Scudetto wait in 2023, managerial turnover in 2023–24 led Kvaratskhelia to transfer to PSG in January 2025.",
    divergencePoint:
      "23-year-old Khvicha Kvaratskhelia signs a long-term marquee extension under Antonio Conte at Napoli in 2024.",
    player: "Khvicha Kvaratskhelia",
    startYear: 2024,
    startAge: 23,
    startClub: "Napoli",
    targetLeague: "Serie A",
    boosts: { dribbling: 95, agility: 95, vision: 91, finishing: 89 },
    hiddenBoosts: { consistency: 92, clutchFactor: 92 },
    realism: 75,
    likelihood: "High",
    theme: "transfer",
    legacyGoals: [
      "Deliver Napoli's first-ever UEFA Champions League trophy",
      "Match Diego Maradona's two Scudetti in Naples",
    ],
    consequences: [
      "'Kvaradona' cements his status alongside Maradona in Naples folklore.",
    ],
  },

  // ============================================================================
  // CROSS-ERA TIME JUMPS (PARADOX TIMELINES)
  // ============================================================================
  {
    id: "cross-era-messi-1986-napoli",
    title: "2012 Messi in 1986 Serie A",
    description:
      "A 24-year-old Prime Lionel Messi is transported through a temporal rift into 1986 Serie A at Napoli—facing Baresi, Maldini, Platini, and two-footed 1980s tackles.",
    realHistory:
      "In 2012, 24-year-old Lionel Messi scored a world-record 91 goals in a calendar year on modern pitches under 21st-century referee protection.",
    divergencePoint:
      "Prime 2012 Lionel Messi steps out of the Stadio San Paolo tunnel in 1986 Serie A, facing peak Catenaccio, heavy pitches, and two points per win.",
    player: "Lionel Messi",
    startYear: 1986,
    startAge: 24,
    startClub: "Napoli",
    targetLeague: "Serie A",
    forcePrimeOvr: true,
    boosts: { dribbling: 99, finishing: 99, vision: 99, balance: 99, agility: 99 },
    hiddenBoosts: { injuryRisk: 10, clutchFactor: 99, consistency: 99 },
    realism: 15,
    likelihood: "Temporal Paradox",
    theme: "cross-era",
    eraTag: "Cross-Era",
    legacyGoals: [
      "Conquer 1980s Serie A against AC Milan's immortals and Juventus",
      "Win 5+ consecutive Ballon d'Ors in the 1980s and 1990s",
      "Deliver Napoli's first European Cup",
    ],
    consequences: [
      "1980s man-markers have never seen anything like 2012 Messi's low center of gravity and 91-goal-a-year scoring rate.",
      "Sacchi's AC Milan and Trapattoni's Inter are forced to invent entirely new defensive schemes.",
    ],
  },
  {
    id: "cross-era-pele-2024-real-madrid",
    title: "1958 Pelé in Modern Football",
    description:
      "An 18-year-old Pelé is transported from 1958 into 2024 Real Madrid—equipped with modern boots, pristine hybrid grass pitches, VAR protection, and elite sports science.",
    realHistory:
      "Pelé won three World Cups (1958, 1962, 1970) playing with heavy leather balls on uneven pitches without yellow or red card protection until 1970.",
    divergencePoint:
      "Prime Pelé arrives in 2024 La Liga at Real Madrid with modern carbon-plate boots, VAR protection from violent fouls, and modern nutrition.",
    player: "Pelé",
    startYear: 2024,
    startAge: 18,
    startClub: "Real Madrid",
    targetLeague: "La Liga",
    forcePrimeOvr: true,
    boosts: { finishing: 99, dribbling: 98, acceleration: 98, pace: 97, shotPower: 97, vision: 96, heading: 95 },
    hiddenBoosts: { injuryRisk: 8, longevity: 95, clutchFactor: 99, bigMatchPerformance: 99 },
    realism: 10,
    likelihood: "Temporal Paradox",
    theme: "cross-era",
    eraTag: "Cross-Era",
    legacyGoals: [
      "Silence the 'plumber era' debate by winning 5+ modern Champions Leagues and Ballon d'Ors",
      "Score 50+ goals in a single modern European campaign",
    ],
    consequences: [
      "Protected by modern refereeing instead of 1960s hatchet tackles, Pelé's two-footed completeness breaks modern xG models.",
      "Pelé, Vinícius Jr., and Bellingham form the most electric attack of the 21st century.",
    ],
  },
  {
    id: "cross-era-r9-2024-arsenal",
    title: "1997 O Fenômeno vs Modern High Lines",
    description:
      "A 20-year-old 1997 Ronaldo Nazário with uninjured knees arrives in the 2024 Premier League at Arsenal—facing ultra-high defensive lines with 50 yards of space in behind.",
    realHistory:
      "1997 Ronaldo Nazário scored 47 goals against deep, bruising 1990s defenses before knee tendon ruptures robbed football of his uninterrupted prime.",
    divergencePoint:
      "Uninjured 1997 Ronaldo Nazário is unleashed in the 2024 Premier League for Arsenal against high halfway-line defenses.",
    player: "Ronaldo Nazário",
    startYear: 2024,
    startAge: 20,
    startClub: "Arsenal",
    targetLeague: "Premier League",
    forcePrimeOvr: true,
    boosts: { pace: 99, acceleration: 99, dribbling: 99, finishing: 98, ballControl: 99 },
    hiddenBoosts: { injuryRisk: 5, longevity: 92, clutchFactor: 98 },
    realism: 10,
    likelihood: "Temporal Paradox",
    theme: "cross-era",
    eraTag: "Cross-Era",
    legacyGoals: [
      "Destroy modern high defensive lines and score 45+ Premier League goals",
      "Deliver Arsenal's first UEFA Champions League title",
    ],
    consequences: [
      "Modern managers abandon high lines overnight after R9 rounds the goalkeeper 15 times in his debut season.",
    ],
  },
  {
    id: "cross-era-cruyff-2010-barcelona",
    title: "Cruyff Plays for Pep's Barça",
    description:
      "A 25-year-old 1973 Johan Cruyff steps onto the pitch in 2010 for Pep Guardiola's Barcelona—playing alongside Xavi, Iniesta, and Messi in the system he invented.",
    realHistory:
      "Cruyff won 3 Ballon d'Ors in the 1970s and later built Barcelona's Dream Team and La Masia blueprint as manager from 1988 to 1996.",
    divergencePoint:
      "Prime 25-year-old Johan Cruyff is transported from 1973 into 2010 Camp Nou to play on the pitch alongside Messi, Xavi, and Iniesta.",
    player: "Johan Cruyff",
    startYear: 2010,
    startAge: 25,
    startClub: "Barcelona",
    targetLeague: "La Liga",
    forcePrimeOvr: true,
    boosts: { vision: 99, passing: 98, dribbling: 98, positioning: 98, acceleration: 96 },
    hiddenBoosts: { clutchFactor: 98, consistency: 98 },
    realism: 10,
    likelihood: "Temporal Paradox",
    theme: "cross-era",
    eraTag: "Cross-Era",
    legacyGoals: [
      "Win 4 consecutive Champions Leagues alongside Messi, Xavi, and Iniesta",
      "Achieve 75%+ possession and unbeaten La Liga seasons",
    ],
    consequences: [
      "The architect of Barcelona's philosophy plays on the pitch with his greatest disciples.",
    ],
  },
  {
    id: "cross-era-cr7-1992-ac-milan",
    title: "2008 CR7 in 1990s Serie A",
    description:
      "A 23-year-old 2008 Cristiano Ronaldo is sent back to 1992 Serie A with Juventus to challenge AC Milan's Baresi and Maldini during the Seven Sisters golden era.",
    realHistory:
      "Cristiano Ronaldo won 5 Ballon d'Ors and scored 938+ goals in the 21st century, arriving in Serie A only in 2018 at age 33.",
    divergencePoint:
      "Prime 23-year-old 2008 Cristiano Ronaldo arrives in 1992 Serie A at Juventus during the peak of Italian defensive football.",
    player: "Cristiano Ronaldo",
    startYear: 1992,
    startAge: 23,
    startClub: "Juventus",
    targetLeague: "Serie A",
    forcePrimeOvr: true,
    boosts: { pace: 98, acceleration: 97, finishing: 98, heading: 99, shotPower: 98, dribbling: 96 },
    hiddenBoosts: { longevity: 98, injuryRisk: 5, clutchFactor: 99 },
    realism: 15,
    likelihood: "Temporal Paradox",
    theme: "cross-era",
    eraTag: "Cross-Era",
    legacyGoals: [
      "Outscore Van Basten, Baggio, and Batistuta in 1990s Serie A",
      "Win 4+ Ballon d'Ors in the toughest defensive league in history",
    ],
    consequences: [
      "Ronaldo's modern athleticism and aerial hang-time shock 1990s Italian football.",
    ],
  },
  {
    id: "cross-era-maradona-2023-man-city",
    title: "D10S in the Modern Premier League",
    description:
      "A 24-year-old 1985 Diego Maradona arrives in the 2023 Premier League—where defenders can no longer hack him from behind without an immediate red card.",
    realHistory:
      "Maradona was fouled a World Cup-record 53 times in 1986 and suffered a broken ankle in 1983 before tackles from behind were outlawed by FIFA in 1998.",
    divergencePoint:
      "Prime 24-year-old Diego Maradona steps onto pristine 2023 Premier League grass at Manchester City under modern VAR protection.",
    player: "Diego Maradona",
    startYear: 2023,
    startAge: 24,
    startClub: "Manchester City",
    targetLeague: "Premier League",
    forcePrimeOvr: true,
    boosts: { dribbling: 99, vision: 99, ballControl: 99, agility: 99, balance: 99, freeKicks: 98 },
    hiddenBoosts: { injuryRisk: 10, clutchFactor: 99, consistency: 96 },
    realism: 10,
    likelihood: "Temporal Paradox",
    theme: "cross-era",
    eraTag: "Cross-Era",
    legacyGoals: [
      "Win multiple Ballon d'Ors and Champions Leagues in the 2020s",
      "Record 25+ goals and 25+ assists in a single Premier League campaign",
    ],
    consequences: [
      "With modern VAR protecting skilful dribblers from brutal 1980s fouls, Maradona is literally untouchable.",
    ],
  },
  {
    id: "cross-era-haaland-1995-premier-league",
    title: "The Nordic Cyborg in 1995 England",
    description:
      "Erling Haaland is dropped into the 1995 Premier League at Blackburn Rovers alongside Alan Shearer in the era of 4-4-2 and early crosses.",
    realHistory:
      "Haaland broke the modern Premier League single-season scoring record with 36 goals in 35 games in 2022–23 against compact modern defenses.",
    divergencePoint:
      "22-year-old Erling Haaland arrives in the 42-match 1995 Premier League at Blackburn Rovers to partner Alan Shearer in a classic 4-4-2.",
    player: "Erling Haaland",
    startYear: 1995,
    startAge: 22,
    startClub: "Blackburn Rovers",
    targetLeague: "Premier League",
    forcePrimeOvr: true,
    boosts: { finishing: 97, strength: 97, pace: 96, heading: 94, shotPower: 97 },
    hiddenBoosts: { injuryRisk: 12, consistency: 94 },
    realism: 15,
    likelihood: "Temporal Paradox",
    theme: "cross-era",
    eraTag: "Cross-Era",
    legacyGoals: [
      "Form the deadliest 4-4-2 strike partnership in history with Alan Shearer",
      "Turn Blackburn Rovers into a 1990s European dynasty",
    ],
    consequences: [
      "Shearer and Haaland score 75+ league goals between them in a 4-4-2 wing-play system.",
    ],
  },
  {
    id: "cross-era-maldini-2024-ac-milan",
    title: "Prime Maldini Restores Modern Milan",
    description:
      "A 25-year-old 1994 Paolo Maldini steps into 2024 AC Milan to bring the lost art of Italian defending back to the modern Champions League.",
    realHistory:
      "Paolo Maldini won 5 European Cups/Champions Leagues and 7 Serie A titles across 25 seasons (1985–2009) at AC Milan.",
    divergencePoint:
      "Prime 25-year-old 1994 Paolo Maldini arrives at 2024 San Siro to captain modern AC Milan in the Champions League.",
    player: "Paolo Maldini",
    startYear: 2024,
    startAge: 25,
    startClub: "AC Milan",
    targetLeague: "Serie A",
    forcePrimeOvr: true,
    boosts: { defensiveAwareness: 99, tackling: 99, interceptions: 98, positioning: 98, composure: 98, pace: 90 },
    hiddenBoosts: { longevity: 98, consistency: 99, injuryRisk: 5 },
    realism: 15,
    likelihood: "Temporal Paradox",
    theme: "cross-era",
    eraTag: "Cross-Era",
    legacyGoals: [
      "Deliver AC Milan's 8th and 9th UEFA Champions League crowns",
      "Become the first defender since 2006 to win the Ballon d'Or",
    ],
    consequences: [
      "Maldini locks down every modern winger in Europe without ever needing to make a reckless slide tackle.",
    ],
  },
  {
    id: "cross-era-zidane-1970-real-madrid",
    title: "Zizou in the 1970s Total Football Era",
    description:
      "A 26-year-old 1998 Zinedine Zidane is transported to 1974 Real Madrid to go head-to-head with Johan Cruyff's Barcelona and Franz Beckenbauer's Bayern Munich.",
    realHistory:
      "Zidane defined late-1990s and early-2000s midfield elegance, winning the 1998 Ballon d'Or and 2002 Champions League.",
    divergencePoint:
      "Prime 26-year-old Zinedine Zidane steps onto the pitch in 1974 La Liga for Real Madrid to battle Johan Cruyff's Barcelona.",
    player: "Zinedine Zidane",
    startYear: 1974,
    startAge: 26,
    startClub: "Real Madrid",
    targetLeague: "La Liga",
    forcePrimeOvr: true,
    boosts: { ballControl: 99, vision: 99, passing: 98, dribbling: 97, volleys: 96, composure: 98 },
    hiddenBoosts: { clutchFactor: 99, consistency: 96 },
    realism: 10,
    likelihood: "Temporal Paradox",
    theme: "cross-era",
    eraTag: "Cross-Era",
    legacyGoals: [
      "Outduel Johan Cruyff in 1970s El Clásico showdowns",
      "End Real Madrid's 1970s European Cup drought against Bayern Munich and Liverpool",
    ],
    consequences: [
      "Zidane vs. Cruyff becomes the greatest technical rivalry of the 20th century.",
    ],
  },
  {
    id: "cross-era-mbappe-1998-arsenal",
    title: "Prime Mbappé in 1998 Highbury",
    description:
      "A 23-year-old Kylian Mbappé is transported back to 1998 Arsenal to form an all-French supersonic partnership with a young Thierry Henry and Patrick Vieira.",
    realHistory:
      "Mbappé won the 2018 World Cup at age 19 and became PSG's all-time leading scorer in the 2020s.",
    divergencePoint:
      "Prime Kylian Mbappé arrives at Arsène Wenger's 1998 Arsenal at Highbury to challenge Sir Alex Ferguson's treble-era Manchester United.",
    player: "Kylian Mbappé",
    startYear: 1998,
    startAge: 23,
    startClub: "Arsenal",
    targetLeague: "Premier League",
    forcePrimeOvr: true,
    boosts: { pace: 99, acceleration: 99, finishing: 95, dribbling: 96 },
    hiddenBoosts: { clutchFactor: 98, consistency: 95 },
    realism: 10,
    likelihood: "Temporal Paradox",
    theme: "cross-era",
    eraTag: "Cross-Era",
    legacyGoals: [
      "Stop Manchester United's 1999 Treble and win multiple Premier League crowns at Highbury",
      "Win the Ballon d'Or in the late-1990s Premier League",
    ],
    consequences: [
      "Dennis Bergkamp's through-balls to Kylian Mbappé and Nicolas Anelka/Thierry Henry break late-90s offside traps at will.",
    ],
  },
  {
    id: "cross-era-ronaldinho-1982-barcelona",
    title: "O Bruxo & Maradona Together in 1982",
    description:
      "A 25-year-old 2005 Ronaldinho is sent back to 1982 Barcelona to team up with a 22-year-old Diego Maradona at Camp Nou.",
    realHistory:
      "Maradona played for Barcelona from 1982 to 1984, while Ronaldinho transformed Barcelona two decades later from 2003 to 2008.",
    divergencePoint:
      "Prime 2005 Ronaldinho arrives at 1982 Camp Nou to play alongside 22-year-old Diego Maradona in the same starting XI.",
    player: "Ronaldinho",
    startYear: 1982,
    startAge: 25,
    startClub: "Barcelona",
    targetLeague: "La Liga",
    forcePrimeOvr: true,
    boosts: { dribbling: 99, agility: 99, vision: 98, ballControl: 99, freeKicks: 96 },
    hiddenBoosts: { clutchFactor: 98, consistency: 95 },
    realism: 10,
    likelihood: "Temporal Paradox",
    theme: "cross-era",
    eraTag: "Cross-Era",
    legacyGoals: [
      "Deliver Barcelona's first-ever European Cup a decade early alongside Maradona",
      "Win multiple 1980s Ballon d'Ors",
    ],
    consequences: [
      "Ronaldinho and Maradona in the same Barcelona attack produce the most joyful football ever witnessed.",
    ],
  },
  {
    id: "cross-era-van-basten-2023-man-city",
    title: "The Swan of Utrecht in Pep's City",
    description:
      "A 25-year-old injury-free 1989 Marco van Basten steps into 2023 Manchester City, combining technical playmaking with lethal aerial and volley finishing.",
    realHistory:
      "Van Basten won 3 Ballon d'Ors and Euro '88 before ankle injuries forced his retirement at 28.",
    divergencePoint:
      "Prime 25-year-old Marco van Basten arrives in 2023 Manchester City with modern medical protection and Kevin De Bruyne's service.",
    player: "Marco van Basten",
    startYear: 2023,
    startAge: 25,
    startClub: "Manchester City",
    targetLeague: "Premier League",
    forcePrimeOvr: true,
    boosts: { finishing: 99, volleys: 99, positioning: 98, ballControl: 96, heading: 95, composure: 98 },
    hiddenBoosts: { injuryRisk: 5, longevity: 95, clutchFactor: 99 },
    realism: 10,
    likelihood: "Temporal Paradox",
    theme: "cross-era",
    eraTag: "Cross-Era",
    legacyGoals: [
      "Win 4+ Ballon d'Ors in the 2020s",
      "Score 45+ Premier League goals with acrobatic volleys and complete centre-forward play",
    ],
    consequences: [
      "Van Basten's blend of No. 10 link-up play and No. 9 finishing makes him the ultimate Pep Guardiola striker.",
    ],
  },
  {
    id: "eusebio-inter-milan-1966",
    title: "Salazar Never Blocks the Inter Move",
    description:
      "In summer 1966, Inter Milan completes their agreed world-record transfer for Eusébio before Portugal's regime can declare him a national treasure and ban foreign transfers.",
    realHistory:
      "Eusébio had packed his bags to join Helenio Herrera's Inter Milan in 1966, before dictator Salazar intervened and Italy closed its borders to foreign signings after North Korea's World Cup upset.",
    divergencePoint:
      "Inter Milan registers 24-year-old Eusébio's contract in June 1966 prior to the World Cup, pairing the Black Panther with Sandro Mazzola.",
    player: "Eusébio",
    startYear: 1966,
    startAge: 24,
    startClub: "Inter Milan",
    targetLeague: "Serie A",
    boosts: { shotPower: 99, finishing: 97, pace: 96, acceleration: 96 },
    hiddenBoosts: { injuryRisk: 14, clutchFactor: 96 },
    realism: 85,
    likelihood: "Very High",
    theme: "golden-era",
    legacyGoals: [
      "Extend Grande Inter's European Cup dynasty past Celtic in 1967",
      "Win 3+ Serie A Capocannoniere crowns",
    ],
    consequences: [
      "With Eusébio leading the line, Inter Milan defeats Celtic in the 1967 European Cup Final in Lisbon.",
    ],
  },
  {
    id: "maldini-real-madrid-2002",
    title: "Florentino's Ultimate Defensive Galactico",
    description:
      "Paolo Maldini accepts Florentino Pérez's 2002 offer to join Real Madrid, solving the Galacticos' fatal defensive flaw alongside Roberto Carlos.",
    realHistory:
      "Florentino Pérez personally asked Paolo Maldini to join Real Madrid in 2002 after winning the ninth European Cup, creating a 'Zidanes y Pavones' defense that actually had an all-time great center-back.",
    divergencePoint:
      "34-year-old Paolo Maldini joins Real Madrid in summer 2002, playing another seven elite seasons until age 41 at the Bernabéu.",
    player: "Paolo Maldini",
    startYear: 2002,
    startAge: 34,
    startClub: "Real Madrid",
    targetLeague: "La Liga",
    boosts: { defensiveAwareness: 99, tackling: 98, positioning: 99, composure: 99 },
    hiddenBoosts: { longevity: 99, consistency: 98, injuryRisk: 5 },
    realism: 45,
    likelihood: "Unlikely",
    theme: "transfer",
    legacyGoals: [
      "Anchor the Galacticos to 3+ UEFA Champions League titles between 2003 and 2007",
      "Play past age 40 at the Santiago Bernabéu",
    ],
    consequences: [
      "With Maldini organizing the backline, the Galacticos never collapse after Claude Makélélé's departure.",
    ],
  },
  {
    id: "lampard-barcelona-2005",
    title: "Lampard Joins Ronaldinho's Barcelona",
    description:
      "In summer 2005, Ballon d'Or runner-up Frank Lampard accepts Joan Laporta's offer to join Frank Rijkaard's Barcelona alongside Ronaldinho, Deco, and Xavi.",
    realHistory:
      "Barcelona president Joan Laporta publicly pursued Frank Lampard in 2005 (whose wife Elen Rivas was from Barcelona), before Lampard signed a lucrative extension with Mourinho's Chelsea.",
    divergencePoint:
      "27-year-old Frank Lampard moves to Camp Nou in July 2005, adding 20+ midfield goals a season to Ronaldinho's Barcelona.",
    player: "Frank Lampard",
    startYear: 2005,
    startAge: 27,
    startClub: "Barcelona",
    targetLeague: "La Liga",
    boosts: { longShots: 96, finishing: 93, passing: 94, vision: 93, stamina: 96 },
    hiddenBoosts: { consistency: 98, longevity: 94 },
    realism: 65,
    likelihood: "Moderate",
    theme: "transfer",
    legacyGoals: [
      "Win back-to-back Champions Leagues with Barcelona in 2006 and 2007",
      "Score 150+ goals from midfield in La Liga",
    ],
    consequences: [
      "Lampard's late box arrivals fed by Ronaldinho and Messi make Barcelona's midfield unstoppable.",
    ],
  },
  {
    id: "de-bruyne-bayern-2015",
    title: "Guardiola's Munich Maestro",
    description:
      "After breaking the Bundesliga assist record at Wolfsburg in 2015, Kevin De Bruyne signs for Pep Guardiola's Bayern Munich instead of Manchester City.",
    realHistory:
      "De Bruyne's agent confirmed an agreement on personal terms with Bayern Munich in summer 2015, but Bayern hesitated at Wolfsburg's €75m fee, allowing Manchester City to sign him—where Pep joined him a year later.",
    divergencePoint:
      "Bayern Munich pays Wolfsburg's €75m asking price in August 2015, pairing 24-year-old Kevin De Bruyne with Robert Lewandowski and Thomas Müller.",
    player: "Kevin De Bruyne",
    startYear: 2015,
    startAge: 24,
    startClub: "Bayern Munich",
    targetLeague: "Bundesliga",
    boosts: { vision: 98, passing: 98, crossing: 98, longPassing: 97, longShots: 93 },
    hiddenBoosts: { consistency: 96, clutchFactor: 95 },
    realism: 85,
    likelihood: "Very High",
    theme: "manager",
    legacyGoals: [
      "Feed Robert Lewandowski 50+ goals a season at Bayern Munich",
      "Win 3+ UEFA Champions League titles in Munich",
    ],
    consequences: [
      "Pep Guardiola wins the UEFA Champions League at Bayern Munich in 2016 with De Bruyne and Lewandowski.",
    ],
  },
  {
    id: "cross-era-di-stefano-2024-real-madrid",
    title: "The Blond Arrow in the Modern Champions League",
    description:
      "A 27-year-old 1953 Alfredo Di Stéfano—the original box-to-box total footballer—arrives in 2024 Real Madrid to prove his 5-time European Cup mastery in the 21st century.",
    realHistory:
      "Di Stéfano scored in five consecutive European Cup Finals from 1956 to 1960, defending in his own box and finishing in the opponent's penalty area decades before modern pressing.",
    divergencePoint:
      "Prime 27-year-old Alfredo Di Stéfano steps onto the modern Santiago Bernabéu pitch in 2024 as Real Madrid's complete No. 9 / No. 10 hybrid.",
    player: "Alfredo Di Stéfano",
    startYear: 2024,
    startAge: 27,
    startClub: "Real Madrid",
    targetLeague: "La Liga",
    forcePrimeOvr: true,
    boosts: { stamina: 98, vision: 97, finishing: 97, passing: 96, dribbling: 95, positioning: 98 },
    hiddenBoosts: { longevity: 96, clutchFactor: 99, bigMatchPerformance: 99 },
    realism: 10,
    likelihood: "Temporal Paradox",
    theme: "cross-era",
    eraTag: "Cross-Era",
    legacyGoals: [
      "Score in 5+ modern UEFA Champions League Finals",
      "Win multiple modern Ballon d'Ors as the ultimate complete footballer",
    ],
    consequences: [
      "Di Stéfano's 90-minute box-to-box engine and clinical finishing make him a tactical dream in modern high-pressing football.",
    ],
  },
  // --- PACK 1: MODERN ICONS IN PAST ERAS ---
  {
    id: "cross-era-mbappe-1998-serie-a",
    title: "The Parisian Bullet in Golden-Age Serie A",
    description:
      "A prime 24-year-old Kylian Mbappé is dropped into 1998 Serie A—the most unforgiving defensive laboratory in football history—to test his blistering pace against Maldini, Nesta, and Cannavaro.",
    realHistory:
      "Late-1990s Serie A featured the Seven Sisters and the greatest generation of defenders ever assembled, where spaces were suffocated and tackles were ferocious.",
    divergencePoint:
      "Prime Kylian Mbappé signs for AC Milan in summer 1998 to go head-to-head against Ronaldo Nazário's Inter and Zidane's Juventus.",
    player: "Kylian Mbappé",
    startYear: 1998,
    startAge: 23,
    startClub: "AC Milan",
    targetLeague: "Serie A",
    forcePrimeOvr: true,
    boosts: { pace: 99, dribbling: 95, finishing: 95, positioning: 95, agility: 96 },
    hiddenBoosts: { bigMatchPerformance: 97, clutchFactor: 96, consistency: 94 },
    realism: 15,
    likelihood: "Temporal Paradox",
    theme: "cross-era",
    eraTag: "Cross-Era",
    legacyGoals: [
      "Win the Capocannoniere against prime Maldini, Nesta, and Cannavaro",
      "Conquer 3+ Serie A Scudetti and UEFA Champions League titles in the 1990s/2000s",
    ],
    consequences: [
      "Mbappé vs. Ronaldo Nazário in the Derby della Madonnina becomes the most watched club rivalry in football history.",
    ],
  },
  {
    id: "cross-era-haaland-2004-premier-league",
    title: "The Nordic Cyborg in the 2004 Premier League",
    description:
      "Prime Erling Haaland arrives in the physical, end-to-end 2004 Premier League at Manchester United to battle Arsenal's Invincibles and José Mourinho's Chelsea.",
    realHistory:
      "In 2004, Sir Alex Ferguson was rebuilding Manchester United around young talent while Thierry Henry's Arsenal and Mourinho's record-breaking Chelsea defense ruled England.",
    divergencePoint:
      "A 23-year-old Erling Haaland leads Sir Alex Ferguson's frontline at Old Trafford in August 2004.",
    player: "Erling Haaland",
    startYear: 2004,
    startAge: 23,
    startClub: "Manchester United",
    targetLeague: "Premier League",
    forcePrimeOvr: true,
    boosts: { finishing: 98, positioning: 98, strength: 97, shotPower: 97, pace: 95, heading: 94 },
    hiddenBoosts: { consistency: 96, injuryRisk: 18, bigMatchPerformance: 94 },
    realism: 15,
    likelihood: "Temporal Paradox",
    theme: "cross-era",
    eraTag: "Cross-Era",
    legacyGoals: [
      "Outscore Thierry Henry for the Premier League Golden Boot",
      "Shatter Mourinho's 15-goals-conceded Chelsea fortress and win multiple Champions Leagues",
    ],
    consequences: [
      "Haaland's physical dominance and box movement turn 2000s Premier League crosses into an unstoppable goal machine.",
    ],
  },
  {
    id: "cross-era-bellingham-2002-real-madrid",
    title: "Jude Among the Original Galácticos",
    description:
      "A 20-year-old Jude Bellingham time-travels to 2002 Real Madrid to provide the box-to-box steel and late-arriving goals that Florentino Pérez's original Galácticos desperately needed.",
    realHistory:
      "After selling Claude Makélélé in 2003, the original Galácticos (Zidane, Ronaldo, Figo, Beckham) lacked midfield balance and engine, leading to a three-year trophy drought.",
    divergencePoint:
      "Jude Bellingham joins Zinedine Zidane and Ronaldo Nazário at the Santiago Bernabéu in 2002.",
    player: "Jude Bellingham",
    startYear: 2002,
    startAge: 20,
    startClub: "Real Madrid",
    targetLeague: "La Liga",
    forcePrimeOvr: true,
    boosts: { stamina: 96, positioning: 95, vision: 93, tackling: 88, finishing: 91, composure: 96 },
    hiddenBoosts: { clutchFactor: 98, bigMatchPerformance: 97, consistency: 95 },
    realism: 15,
    likelihood: "Temporal Paradox",
    theme: "cross-era",
    eraTag: "Cross-Era",
    legacyGoals: [
      "Turn the 2002–2006 Galácticos into a multi-Champions League dynasty",
      "Win the Ballon d'Or alongside Zidane and Ronaldo",
    ],
    consequences: [
      "With Bellingham's relentless two-way workrate, the original Galácticos never collapse defensively.",
    ],
  },
  {
    id: "cross-era-yamal-2009-barcelona",
    title: "La Masia Prodigy in the 2009 Sextuple Era",
    description:
      "17-year-old Lamine Yamal emerges from La Masia in 2009, joining Pep Guardiola's tiki-taka Barcelona alongside prime Xavi, Iniesta, and a 22-year-old Lionel Messi.",
    realHistory:
      "Guardiola's 2009–2012 Barcelona perfected positional play and won the historic Sextuple, with Messi shifting to False 9.",
    divergencePoint:
      "As Messi moves centrally to False 9 in 2009, 17-year-old Lamine Yamal takes over the right wing at Camp Nou.",
    player: "Lamine Yamal",
    startYear: 2009,
    startAge: 17,
    startClub: "Barcelona",
    targetLeague: "La Liga",
    boosts: { dribbling: 96, vision: 95, agility: 97, flair: 98, crossing: 94, passing: 93 },
    hiddenBoosts: { bigMatchPerformance: 95, consistency: 93, longevity: 92 },
    realism: 15,
    likelihood: "Temporal Paradox",
    theme: "cross-era",
    eraTag: "Cross-Era",
    legacyGoals: [
      "Form the greatest creative wing-and-false-9 duo in history with Lionel Messi",
      "Record 250+ career assists and win 4+ UEFA Champions League titles",
    ],
    consequences: [
      "Opposing defenses face an impossible dilemma: double-team False 9 Messi or leave Lamine Yamal isolated 1v1 on the touchline.",
    ],
  },
  // --- PACK 2: HISTORICAL LEGENDS IN MODERN FOOTBALL ---
  {
    id: "cross-era-pele-2024-modern",
    title: "O Rei Conquers the 21st Century",
    description:
      "A prime 21-year-old Pelé steps onto modern European pitches in 2024 with sports science, pristine turf, and UEFA Champions League nights to silence every modern skeptic.",
    realHistory:
      "Pelé won three FIFA World Cups (1958, 1962, 1970) and scored over 750 official goals while playing with heavy leather balls on muddy pitches against ruthless tackling.",
    divergencePoint:
      "Prime 21-year-old Pelé debuts in Europe in 2024 to compete in the modern UEFA Champions League and World Cup.",
    player: "Pelé",
    startYear: 2024,
    startAge: 21,
    startClub: "Real Madrid",
    targetLeague: "La Liga",
    forcePrimeOvr: true,
    boosts: { finishing: 99, dribbling: 98, athleticism: 98, shotPower: 96, heading: 95, vision: 96 },
    hiddenBoosts: { bigMatchPerformance: 99, clutchFactor: 99, consistency: 98, longevity: 94 },
    realism: 10,
    likelihood: "Temporal Paradox",
    theme: "cross-era",
    eraTag: "Cross-Era",
    legacyGoals: [
      "Win 4+ UEFA Champions League titles and 5+ modern Ballon d'Ors",
      "Lead Brazil to a 6th and 7th FIFA World Cup trophy",
    ],
    consequences: [
      "With modern lightweight boots and two-footed explosive athleticism, Pelé dominates the Champions League from matchday one.",
    ],
  },
  {
    id: "cross-era-maradona-2024-napoli",
    title: "El Pibe de Oro Under Modern VAR Protection",
    description:
      "A prime 25-year-old Diego Maradona arrives at 2024 Napoli—where defenders can no longer hack him down from behind without instant red cards under VAR.",
    realHistory:
      "In the 1980s, Maradona was fouled up to 23 times in a single match before the back-tackle red card rule existed, yet still dragged Napoli to two historic Scudetti and Argentina to the 1986 World Cup.",
    divergencePoint:
      "Prime 1986 Diego Maradona walks out at the Stadio Diego Armando Maradona in 2024 with modern turf and strict referee protection.",
    player: "Diego Maradona",
    startYear: 2024,
    startAge: 25,
    startClub: "Napoli",
    targetLeague: "Serie A",
    forcePrimeOvr: true,
    boosts: { dribbling: 99, ballControl: 99, vision: 99, agility: 99, freeKicks: 98, balance: 99 },
    hiddenBoosts: { bigMatchPerformance: 99, clutchFactor: 99, injuryRisk: 18 },
    realism: 10,
    likelihood: "Temporal Paradox",
    theme: "cross-era",
    eraTag: "Cross-Era",
    legacyGoals: [
      "Deliver Napoli's first-ever UEFA Champions League trophy",
      "Win multiple Ballon d'Ors and a World Cup in the modern era",
    ],
    consequences: [
      "Protected from career-threatening tackles from behind, Maradona's low-center-of-gravity slalom dribbles terrorize modern compact blocks.",
    ],
  },
  {
    id: "cross-era-cruyff-2024-barcelona",
    title: "The Prophet Returns to Modern Barcelona",
    description:
      "A prime 25-year-old Johan Cruyff—the architect of modern Total Football—takes the pitch for 2024 FC Barcelona to master the very positional game he invented.",
    realHistory:
      "Cruyff won three Ballon d'Ors and three consecutive European Cups in the 1970s before inventing modern Barcelona's tactical DNA as manager.",
    divergencePoint:
      "Prime Johan Cruyff dons the #14 shirt for 2024 FC Barcelona as the ultimate free-roaming total footballer.",
    player: "Johan Cruyff",
    startYear: 2024,
    startAge: 25,
    startClub: "Barcelona",
    targetLeague: "La Liga",
    forcePrimeOvr: true,
    boosts: { vision: 99, dribbling: 98, passing: 98, agility: 98, positioning: 98, pace: 95 },
    hiddenBoosts: { consistency: 97, bigMatchPerformance: 98, clutchFactor: 97 },
    realism: 10,
    likelihood: "Temporal Paradox",
    theme: "cross-era",
    eraTag: "Cross-Era",
    legacyGoals: [
      "Win 3+ UEFA Champions League titles as a player at Barcelona",
      "Finally lift the FIFA World Cup with the Netherlands",
    ],
    consequences: [
      "Cruyff orchestrates pressing triggers and positional rotations on the pitch in real time, outthinking every modern tactician.",
    ],
  },
  {
    id: "cross-era-r9-2024-inter",
    title: "O Fenômeno Against Modern High Defensive Lines",
    description:
      "A prime 21-year-old 1997 Ronaldo Nazário—with healthy knees and modern sports medicine—is unleashed against the high defensive lines of 2024 European football.",
    realHistory:
      "At 21, Ronaldo Nazário combined 99 pace, 99 dribbling, and elite strength at Barcelona and Inter Milan before devastating knee injuries altered his career.",
    divergencePoint:
      "A 21-year-old 1997 O Fenômeno leads Inter Milan in 2024 with modern biomechanics and load management.",
    player: "Ronaldo Nazário",
    startYear: 2024,
    startAge: 21,
    startClub: "Inter Milan",
    targetLeague: "Serie A",
    forcePrimeOvr: true,
    boosts: { pace: 99, dribbling: 99, finishing: 98, agility: 98, ballControl: 99, strength: 92 },
    hiddenBoosts: { injuryRisk: 15, bigMatchPerformance: 98, consistency: 96, longevity: 88 },
    realism: 10,
    likelihood: "Temporal Paradox",
    theme: "cross-era",
    eraTag: "Cross-Era",
    legacyGoals: [
      "Win the UEFA Champions League—the one major trophy that eluded R9 in real life",
      "Win 4+ Ballon d'Ors and score 500+ career goals",
    ],
    consequences: [
      "Modern high lines playing at the halfway line are systematically destroyed by 1997 Ronaldo's explosive burst and stepovers.",
    ],
  },
  // --- PACK 3: FAMOUS WHAT-IF TRANSFERS & INJURY-FREE PRIMES ---
  {
    id: "whatif-r9-injury-free-1999",
    title: "Unbroken Fenômeno: Zero Knee Injuries (1999)",
    description:
      "What if Ronaldo Nazário never suffered the catastrophic patellar tendon ruptures in November 1999 and April 2000 at Inter Milan, keeping his explosive 1997–98 athleticism throughout his 20s?",
    realHistory:
      "Two back-to-back ruptured knee tendons sidelined Ronaldo for nearly three years during what should have been his absolute athletic peak (ages 23 to 25).",
    divergencePoint:
      "In November 1999, Inter Milan's medical staff overhauls Ronaldo's conditioning; his knees remain 100% healthy throughout his prime.",
    player: "Ronaldo Nazário",
    startYear: 1999,
    startAge: 23,
    startClub: "Inter Milan",
    targetLeague: "Serie A",
    forcePrimeOvr: true,
    boosts: { pace: 99, dribbling: 99, finishing: 99, agility: 99, stamina: 92, positioning: 97 },
    hiddenBoosts: { injuryRisk: 10, consistency: 97, longevity: 89, bigMatchPerformance: 99 },
    realism: 85,
    likelihood: "High",
    theme: "injury",
    legacyGoals: [
      "Win 5+ Ballon d'Ors and lift the UEFA Champions League with Inter Milan",
      "Surpass 750+ career goals with an uninterrupted 1999–2008 peak",
    ],
    consequences: [
      "An unbroken R9 dominates European football from 1999 to 2008, rewriting the all-time GOAT conversation.",
    ],
  },
  {
    id: "whatif-ronaldinho-discipline-2007",
    title: "Eternal Joga Bonito: Disciplined Ronaldinho (2007)",
    description:
      "After winning the 2005 Ballon d'Or and 2006 Champions League, 27-year-old Ronaldinho dedicates himself to elite physical conditioning in 2007 instead of fading into the Barcelona nightlife.",
    realHistory:
      "By 2007/08, Ronaldinho's fitness declined sharply, leading Pep Guardiola to sell him to AC Milan in 2008 at just 28 years old.",
    divergencePoint:
      "In summer 2007, Ronaldinho commits to an elite athletic regimen, convincing Pep Guardiola in 2008 to build Barcelona around a prime Ronaldinho–Messi–Iniesta–Xavi quartet.",
    player: "Ronaldinho",
    startYear: 2007,
    startAge: 27,
    startClub: "Barcelona",
    targetLeague: "La Liga",
    forcePrimeOvr: true,
    boosts: { dribbling: 99, flair: 99, vision: 98, ballControl: 99, stamina: 92, pace: 93, freeKicks: 95 },
    hiddenBoosts: { consistency: 96, longevity: 92, injuryRisk: 15, bigMatchPerformance: 96 },
    realism: 80,
    likelihood: "High",
    theme: "redemption",
    legacyGoals: [
      "Win 3+ Ballon d'Ors and 4+ UEFA Champions League titles at Barcelona",
      "Lead Brazil to the 2010 and 2014 FIFA World Cup crowns",
    ],
    consequences: [
      "A fully fit Ronaldinho alongside young Messi creates the most entertaining and unstoppable dynasty in football history.",
    ],
  },
  {
    id: "whatif-neymar-stays-barca-2017",
    title: "MSN Forever: Neymar Rejects PSG (2017)",
    description:
      "In August 2017, after the 6-1 La Remontada against PSG, 25-year-old Neymar Jr rejects Paris Saint-Germain's €222M world-record offer to remain at Barcelona with Messi and Suárez.",
    realHistory:
      "Neymar left Barcelona for PSG in 2017 seeking his own Ballon d'Or shadow, only to suffer recurring metatarsal fractures in Ligue 1 while Barcelona wasted ratusan millions replacing him.",
    divergencePoint:
      "Neymar signs a lifelong contract extension at Camp Nou in August 2017, keeping the legendary MSN trio intact.",
    player: "Neymar Jr",
    startYear: 2017,
    startAge: 25,
    startClub: "Barcelona",
    targetLeague: "La Liga",
    forcePrimeOvr: true,
    boosts: { dribbling: 98, flair: 99, vision: 96, finishing: 93, agility: 98, passing: 94 },
    hiddenBoosts: { injuryRisk: 18, consistency: 95, longevity: 88, bigMatchPerformance: 97 },
    realism: 90,
    likelihood: "Very High",
    theme: "golden-era",
    legacyGoals: [
      "Succeed Messi as Barcelona's talisman and win multiple Ballon d'Ors",
      "Win 3+ UEFA Champions League titles at Camp Nou and the 2022 World Cup with Brazil",
    ],
    consequences: [
      "Barcelona never enters financial ruin on failed signings, and a healthy Neymar inherits the Camp Nou throne.",
    ],
  },
  {
    id: "whatif-hazard-injury-free-2019",
    title: "The Galáctico Prince: Injury-Free Eden Hazard (2019)",
    description:
      "In summer 2019, 28-year-old Eden Hazard arrives at Real Madrid in peak Chelsea condition—and never suffers the November 2019 ankle fracture against PSG.",
    realHistory:
      "Hazard left Chelsea after a masterclass 2018/19 season (36 G/A in the PL and Europa League triumph), but an ankle fracture from Thomas Meunier's tackle derailed his entire Real Madrid career.",
    divergencePoint:
      "Eden Hazard reports to Real Madrid preseason in peak athletic shape in July 2019 and stays 100% injury-free in the iconic #7 shirt.",
    player: "Eden Hazard",
    startYear: 2019,
    startAge: 28,
    startClub: "Real Madrid",
    targetLeague: "La Liga",
    forcePrimeOvr: true,
    boosts: { dribbling: 98, agility: 98, balance: 98, ballControl: 97, vision: 94, finishing: 91, stamina: 91 },
    hiddenBoosts: { injuryRisk: 12, consistency: 95, longevity: 88, bigMatchPerformance: 95 },
    realism: 88,
    likelihood: "Very High",
    theme: "injury",
    legacyGoals: [
      "Form a legendary Real Madrid duo with Karim Benzema and win the Ballon d'Or",
      "Lead Real Madrid to multiple Champions League titles as the true heir to the #7 shirt",
    ],
    consequences: [
      "Hazard and Benzema tear apart La Liga and Europe, fulfilling Zinedine Zidane's ultimate tactical vision.",
    ],
  },
  // --- PACK 4: UNFINISHED BUSINESS & CLUB REDEMPTION ARCS ---
  {
    id: "redemption-buffon-ucl-2015",
    title: "Superman's Missing Crown: Buffon's UCL Quest (2015)",
    description:
      "Gianluigi Buffon—winner of the 2006 World Cup and 10 Serie A titles—enters the 2014/15 season at Juventus determined to finally lift the one trophy missing from his legendary cabinet: the UEFA Champions League.",
    realHistory:
      "Buffon lost three UEFA Champions League Finals (2003 vs. Milan on penalties, 2015 vs. Barcelona, and 2017 vs. Real Madrid), retiring as the greatest goalkeeper never to win the European Cup.",
    divergencePoint:
      "At age 36 in 2014/15, an ageless Gianluigi Buffon commands Juventus' BBC defense into a golden European era.",
    player: "Gianluigi Buffon",
    startYear: 2015,
    startAge: 36,
    startClub: "Juventus",
    targetLeague: "Serie A",
    forcePrimeOvr: true,
    boosts: { reflexes: 96, positioning: 99, handling: 96, composure: 98, leadership: 99 },
    hiddenBoosts: { longevity: 99, bigMatchPerformance: 99, clutchFactor: 98, consistency: 98 },
    realism: 92,
    likelihood: "Very High",
    theme: "redemption",
    legacyGoals: [
      "Finally lift the UEFA Champions League trophy with Juventus",
      "Win the Ballon d'Or / Yashin Trophy and surpass 1,000 career appearances",
    ],
    consequences: [
      "Buffon produces a legendary Berlin & Cardiff final masterclass, completing football's ultimate goalkeeper resume.",
    ],
  },
  {
    id: "redemption-kane-spurs-2019",
    title: "White Hart Lane Immortality: Kane's 2019 UCL Final",
    description:
      "In 2018/19, a 25-year-old fully fit Harry Kane leads Mauricio Pochettino's Tottenham Hotspur into the 2019 UEFA Champions League Final in Madrid to break Spurs' trophy curse.",
    realHistory:
      "Kane rushed back from an ankle ligament injury for the 2019 UCL Final in Madrid as Spurs lost 2-0 to Liverpool, eventually forcing Kane to leave for Bayern Munich in 2023 in search of silverware.",
    divergencePoint:
      "Harry Kane stays 100% healthy in spring 2019, firing Tottenham Hotspur to the Champions League crown and backing Pochettino's rebuild.",
    player: "Harry Kane",
    startYear: 2019,
    startAge: 25,
    startClub: "Tottenham Hotspur",
    targetLeague: "Premier League",
    forcePrimeOvr: true,
    boosts: { finishing: 97, passing: 95, longPassing: 95, positioning: 97, shotPower: 95, vision: 94 },
    hiddenBoosts: { bigMatchPerformance: 96, clutchFactor: 96, consistency: 97, injuryRisk: 15 },
    realism: 90,
    likelihood: "Very High",
    theme: "redemption",
    legacyGoals: [
      "Win the UEFA Champions League and Premier League title at Tottenham Hotspur",
      "Shatter Alan Shearer's 260 Premier League goal record in a Spurs shirt",
    ],
    consequences: [
      "European glory in 2019 transforms Tottenham Hotspur into a perennial Premier League and European superpower.",
    ],
  },
  {
    id: "redemption-gerrard-anfield-2014",
    title: "Never Walk Alone: Gerrard's 2014 Premier League Crown",
    description:
      "A 33-year-old Steven Gerrard—operating as Brendan Rodgers' deep-lying playmaker alongside Luis Suárez and Daniel Sturridge—leads Liverpool into the decisive April 2014 run-in at Anfield.",
    realHistory:
      "Three wins away from Liverpool's first league title in 24 years, Gerrard's heartbreaking slip against Chelsea cost Liverpool the 2013/14 Premier League crown.",
    divergencePoint:
      "Steven Gerrard controls the tempo against Chelsea in April 2014, lifting the Premier League trophy at Anfield and launching a late-career renaissance.",
    player: "Steven Gerrard",
    startYear: 2014,
    startAge: 33,
    startClub: "Liverpool",
    targetLeague: "Premier League",
    forcePrimeOvr: true,
    boosts: { longPassing: 97, shotPower: 96, longShots: 96, leadership: 99, stamina: 93, penalties: 96 },
    hiddenBoosts: { longevity: 95, bigMatchPerformance: 99, clutchFactor: 99, consistency: 96 },
    realism: 95,
    likelihood: "Very High",
    theme: "redemption",
    legacyGoals: [
      "Win the elusive Premier League title with boyhood club Liverpool",
      "Remain at Anfield into the Jürgen Klopp era to add a second Champions League medal",
    ],
    consequences: [
      "Crowned Premier League champion in 2014, Luis Suárez stays at Anfield and Gerrard bridges the gap into the Klopp dynasty.",
    ],
  },
  {
    id: "redemption-totti-roma-dynasty-2001",
    title: "The Eighth King of Rome: Totti's European Empire (2001)",
    description:
      "Fresh off delivering AS Roma's historic 2001 Scudetto at age 24, Francesco Totti rejects Florentino Pérez's Real Madrid offers to turn Roma into a Serie A and Champions League powerhouse.",
    realHistory:
      "Totti stayed loyal to Roma for 25 seasons and scored 307 club goals, but financial constraints left Roma with nine Serie A runner-up finishes after their 2001 title.",
    divergencePoint:
      "After the 2001 Scudetto, Roma backs Fabio Capello and prime 24-year-old Francesco Totti to conquer Serie A and the UEFA Champions League.",
    player: "Francesco Totti",
    startYear: 2001,
    startAge: 24,
    startClub: "AS Roma",
    targetLeague: "Serie A",
    forcePrimeOvr: true,
    boosts: { vision: 98, passing: 97, finishing: 95, ballControl: 98, shotPower: 94, flair: 97 },
    hiddenBoosts: { longevity: 98, consistency: 96, bigMatchPerformance: 96, clutchFactor: 96 },
    realism: 90,
    likelihood: "Very High",
    theme: "golden-era",
    legacyGoals: [
      "Win 3+ Serie A Scudetti and the UEFA Champions League as a one-club AS Roma legend",
      "Win the Ballon d'Or in the Giallorossi shirt and score 400+ career goals",
    ],
    consequences: [
      "Totti proves a one-club romantic can win the Ballon d'Or and Champions League without ever leaving his hometown.",
    ],
  },
  {
    id: "cr7-st-evolution-2008",
    title: "The Ultimate #9 Evolution: Cristiano's Striker Metamorphosis (2008)",
    description:
      "Fresh off his 42-goal 2007/08 Ballon d'Or season at Manchester United, 23-year-old Cristiano Ronaldo accelerates his tactical transformation from touchline winger (LW) into an unstoppable central striker (ST) and Champions League knockout predator.",
    realHistory:
      "Ronaldo gradually transitioned from a dribbling winger into a penalty-box poacher in his late 20s at Real Madrid, scoring 450 goals in 438 matches and winning 5 Champions Leagues.",
    divergencePoint:
      "Starting in 2008, Ronaldo's tactical evolution from LW to ST is fast-tracked at age 25, combining his electric 2008 athleticism with his 2014–2018 aerial and clinical finishing mastery.",
    player: "Cristiano Ronaldo",
    startYear: 2008,
    startAge: 23,
    startClub: "Manchester United",
    targetLeague: "Premier League",
    roleEvolution: "winger-to-st",
    evolutionAge: 25,
    targetEvolutionPosition: "ST",
    scoringFocus: "historic-peak",
    boosts: {
      finishing: 99,
      positioning: 99,
      shotPower: 98,
      heading: 98,
      pace: 97,
      dribbling: 95,
      penalties: 97,
      composure: 98,
    },
    hiddenBoosts: {
      bigMatchPerformance: 99,
      clutchFactor: 99,
      consistency: 98,
      longevity: 98,
      injuryRisk: 8,
    },
    realism: 95,
    likelihood: "Very High",
    theme: "golden-era",
    legacyGoals: [
      "Complete the LW-to-ST striker evolution and record a historic 60+ goal season",
      "Surpass 900+ career goals and win 6+ Ballon d'Ors & 5+ UEFA Champions Leagues",
    ],
    consequences: [
      "Evolving into a central #9 in his physical prime turns Cristiano Ronaldo into the most prolific goalscoring machine in football history.",
    ],
  },
  {
    id: "messi-false9-73-goals-2011",
    title: "The 73-Goal False 9: Messi's Unstoppable Scoring Apex (2011)",
    description:
      "At age 24 in 2011, Lionel Messi enters his legendary False 9 tactical prime at Pep Guardiola's Barcelona—combining 99 dribbling and playmaking vision with a historic 60–73+ goal season ceiling.",
    realHistory:
      "In 2011/12, Messi shattered Gerd Müller's all-time European record with 73 goals in 60 club matches (and 91 goals in the 2012 calendar year), before Barcelona's coaching changes and defensive decline interrupted Guardiola's dynasty.",
    divergencePoint:
      "Pep Guardiola remains at Camp Nou beyond 2012 with Messi permanently unlocked as the central False 9 / CAM focal scorer at the peak of Barcelona's 99-power dynasty.",
    player: "Lionel Messi",
    startYear: 2011,
    startAge: 24,
    startClub: "Barcelona",
    targetLeague: "La Liga",
    forcePrimeOvr: true,
    roleEvolution: "winger-to-cam",
    evolutionAge: 24,
    targetEvolutionPosition: "CF",
    scoringFocus: "historic-peak",
    boosts: {
      finishing: 99,
      dribbling: 99,
      ballControl: 99,
      vision: 99,
      passing: 98,
      agility: 99,
      balance: 99,
      composure: 99,
      freeKicks: 97,
    },
    hiddenBoosts: {
      consistency: 99,
      bigMatchPerformance: 99,
      clutchFactor: 99,
      longevity: 97,
      injuryRisk: 8,
    },
    realism: 96,
    likelihood: "Very High",
    theme: "golden-era",
    legacyGoals: [
      "Reach a historic 60–73+ goal season as Barcelona's False 9 focal point",
      "Win 8+ Ballon d'Ors, 5+ Champions Leagues, and lead Argentina to World Cup glory",
    ],
    consequences: [
      "Operating as an unchecked False 9 in Barcelona's dynasty era, Messi rewrites every single-season and all-time scoring and assist record in football.",
    ],
  },
];

export const TIME_TRAVEL_SCENARIOS: TimeTravelScenario[] =
  RAW_TIME_TRAVEL_SCENARIOS.map((s) => enrichTimeTravelScenario(s));

