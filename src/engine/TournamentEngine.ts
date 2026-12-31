import { getInternationalTournamentsForYear } from "../utils/historicalCompetitions";

export interface TournamentTeam {
  name: string;
  ovr: number;
  played?: number;
  won?: number;
  drawn?: number;
  lost?: number;
  points: number;
  gd: number;
  gf: number;
  ga: number;
  isPlayerTeam: boolean;
}

export interface MatchResult {
  home: TournamentTeam;
  away: TournamentTeam;
  homeScore: number;
  awayScore: number;
  homePens?: number;
  awayPens?: number;
  playerGoals: number;
  playerAssists: number;
  playerRating: number;
  isKnockout?: boolean;
}

export type TacticStyle = "BALANCED" | "ATTACKING" | "HIGH_PRESS" | "COUNTER" | "LOW_BLOCK";

export interface PlayerMatchContext {
  form?: number;
  stamina?: number;
  clutch?: number;
  tactic?: TacticStyle;
  attributes?: Record<string, number>;
}

export interface TournamentLogEntry {
  stage: string;
  matchday?: number;
  homeName: string;
  awayName: string;
  score: string;
  pens?: string;
  playerGoals: number;
  playerAssists: number;
  rating: number;
  tactic: TacticStyle;
  summary: string;
  isWin: boolean;
  isDraw: boolean;
}

export interface TournamentState {
  type:
    | "World Cup"
    | "Copa América"
    | "South American Championship"
    | "European Championship"
    | "African Cup of Nations"
    | "AFC Asian Cup"
    | "CONCACAF Gold Cup"
    | "CONCACAF Championship"
    | "Continental Cup";
  year: number;
  groups: Record<string, TournamentTeam[]>;
  knockoutBrackets: Record<string, MatchResult[]>; // 'R32', 'R16', 'QF', 'SF', 'F'
  currentStage: "QUALIFIERS" | "GROUP" | "R32" | "R16" | "QF" | "SF" | "F" | "FINISHED";
  groupMatchesPlayed: number;
  playerNation: string;
  isPlayerEliminated: boolean;
  playerStats: {
    goals: number;
    assists: number;
    matches: number;
    ratings: number[];
    cleanSheets?: number;
  };
  winner?: string;
  runnerUp?: string;
  goldenBootWinner?: { name: string; nation: string; goals: number };
  bestPlayer?: { name: string; nation: string; avgRating: number };
  // Optional staged play & qualification fields (backwards-compatible with legacy saves)
  qualifierName?: string;
  qualifierGroup?: TournamentTeam[];
  qualifierMatchesPlayed?: number;
  qualifierTotalMatchdays?: number;
  qualifierTargetSpots?: number;
  qualifierFixtures?: MatchResult[];
  isPlayoffPending?: boolean;
  playoffOpponent?: TournamentTeam;
  playoffMatch?: MatchResult;
  didQualify?: boolean;
  groupFixtures?: Record<string, MatchResult[]>;
  selectedTactic?: TacticStyle;
  matchLog?: TournamentLogEntry[];
  playerGroupName?: string;
}

export const TACTIC_MODIFIERS: Record<
  TacticStyle,
  { label: string; shortDesc: string; attBonus: number; defBonus: number; counterBonus: number; pressVariance: number }
> = {
  BALANCED: {
    label: "Balanced",
    shortDesc: "Steady shape · reliable in both boxes",
    attBonus: 0,
    defBonus: 0,
    counterBonus: 0,
    pressVariance: 0,
  },
  ATTACKING: {
    label: "Attacking",
    shortDesc: "+0.35 xG · leaves space behind",
    attBonus: 0.35,
    defBonus: -0.26,
    counterBonus: 0,
    pressVariance: 0.14,
  },
  HIGH_PRESS: {
    label: "High Press",
    shortDesc: "+0.28 xG & turnovers · higher tempo",
    attBonus: 0.28,
    defBonus: -0.14,
    counterBonus: 0,
    pressVariance: 0.22,
  },
  COUNTER: {
    label: "Counter",
    shortDesc: "Strong vs higher-rated opponents",
    attBonus: -0.06,
    defBonus: 0.22,
    counterBonus: 0.32,
    pressVariance: 0.08,
  },
  LOW_BLOCK: {
    label: "Low Block",
    shortDesc: "+0.38 defense · fewer chances created",
    attBonus: -0.34,
    defBonus: 0.38,
    counterBonus: 0.08,
    pressVariance: -0.18,
  },
};

export const NATIONS: Record<string, { ovr: number; continent: string }> = {
  // SA (CONMEBOL - all 10)
  "Argentina": { ovr: 89, continent: "SA" },
  "Brazil": { ovr: 86, continent: "SA" },
  "Uruguay": { ovr: 83, continent: "SA" },
  "Colombia": { ovr: 82, continent: "SA" },
  "Ecuador": { ovr: 78, continent: "SA" },
  "Chile": { ovr: 77, continent: "SA" },
  "Paraguay": { ovr: 76, continent: "SA" },
  "Peru": { ovr: 75, continent: "SA" },
  "Venezuela": { ovr: 75, continent: "SA" },
  "Bolivia": { ovr: 71, continent: "SA" },

  // EU (UEFA - 36 nations)
  "Spain": { ovr: 88, continent: "EU" },
  "France": { ovr: 88, continent: "EU" },
  "England": { ovr: 87, continent: "EU" },
  "Portugal": { ovr: 86, continent: "EU" },
  "Germany": { ovr: 85, continent: "EU" },
  "Italy": { ovr: 84, continent: "EU" },
  "Netherlands": { ovr: 84, continent: "EU" },
  "Belgium": { ovr: 82, continent: "EU" },
  "Croatia": { ovr: 81, continent: "EU" },
  "Switzerland": { ovr: 80, continent: "EU" },
  "Denmark": { ovr: 80, continent: "EU" },
  "Austria": { ovr: 79, continent: "EU" },
  "Turkey": { ovr: 79, continent: "EU" },
  "Serbia": { ovr: 78, continent: "EU" },
  "Norway": { ovr: 78, continent: "EU" },
  "Ukraine": { ovr: 78, continent: "EU" },
  "Poland": { ovr: 77, continent: "EU" },
  "Sweden": { ovr: 77, continent: "EU" },
  "Hungary": { ovr: 76, continent: "EU" },
  "Czechia": { ovr: 76, continent: "EU" },
  "Czech Republic": { ovr: 76, continent: "EU" },
  "Scotland": { ovr: 76, continent: "EU" },
  "Wales": { ovr: 76, continent: "EU" },
  "Greece": { ovr: 76, continent: "EU" },
  "Romania": { ovr: 75, continent: "EU" },
  "Slovakia": { ovr: 75, continent: "EU" },
  "Slovenia": { ovr: 75, continent: "EU" },
  "Ireland": { ovr: 74, continent: "EU" },
  "Georgia": { ovr: 74, continent: "EU" },
  "Albania": { ovr: 73, continent: "EU" },
  "Finland": { ovr: 73, continent: "EU" },
  "Bosnia and Herzegovina": { ovr: 73, continent: "EU" },
  "Iceland": { ovr: 72, continent: "EU" },
  "Kosovo": { ovr: 72, continent: "EU" },
  "Montenegro": { ovr: 72, continent: "EU" },
  "North Macedonia": { ovr: 72, continent: "EU" },
  "Northern Ireland": { ovr: 72, continent: "EU" },
  "Bulgaria": { ovr: 71, continent: "EU" },
  "Israel": { ovr: 72, continent: "EU" },
  "Kazakhstan": { ovr: 69, continent: "EU" },
  "Armenia": { ovr: 69, continent: "EU" },
  "Azerbaijan": { ovr: 68, continent: "EU" },
  "Luxembourg": { ovr: 69, continent: "EU" },
  "Belarus": { ovr: 69, continent: "EU" },
  "Cyprus": { ovr: 68, continent: "EU" },
  "Estonia": { ovr: 67, continent: "EU" },
  "Latvia": { ovr: 66, continent: "EU" },
  "Lithuania": { ovr: 66, continent: "EU" },
  "Moldova": { ovr: 66, continent: "EU" },
  "Faroe Islands": { ovr: 66, continent: "EU" },
  "Malta": { ovr: 62, continent: "EU" },
  "Andorra": { ovr: 59, continent: "EU" },
  "Gibraltar": { ovr: 57, continent: "EU" },
  "Liechtenstein": { ovr: 57, continent: "EU" },
  "San Marino": { ovr: 54, continent: "EU" },

  // AF (CAF - 32 nations so 24-team AFCON is strictly 100% African)
  "Morocco": { ovr: 82, continent: "AF" },
  "Senegal": { ovr: 81, continent: "AF" },
  "Nigeria": { ovr: 79, continent: "AF" },
  "Ivory Coast": { ovr: 79, continent: "AF" },
  "Egypt": { ovr: 78, continent: "AF" },
  "Algeria": { ovr: 78, continent: "AF" },
  "Cameroon": { ovr: 77, continent: "AF" },
  "Ghana": { ovr: 76, continent: "AF" },
  "Mali": { ovr: 76, continent: "AF" },
  "Tunisia": { ovr: 76, continent: "AF" },
  "South Africa": { ovr: 75, continent: "AF" },
  "DR Congo": { ovr: 75, continent: "AF" },
  "Burkina Faso": { ovr: 74, continent: "AF" },
  "Guinea": { ovr: 74, continent: "AF" },
  "Angola": { ovr: 73, continent: "AF" },
  "Cape Verde": { ovr: 73, continent: "AF" },
  "Zambia": { ovr: 72, continent: "AF" },
  "Gabon": { ovr: 72, continent: "AF" },
  "Equatorial Guinea": { ovr: 72, continent: "AF" },
  "Gambia": { ovr: 71, continent: "AF" },
  "Mauritania": { ovr: 70, continent: "AF" },
  "Mozambique": { ovr: 70, continent: "AF" },
  "Namibia": { ovr: 70, continent: "AF" },
  "Tanzania": { ovr: 69, continent: "AF" },
  "Guinea-Bissau": { ovr: 69, continent: "AF" },
  "Uganda": { ovr: 69, continent: "AF" },
  "Benin": { ovr: 69, continent: "AF" },
  "Togo": { ovr: 69, continent: "AF" },
  "Kenya": { ovr: 68, continent: "AF" },
  "Zimbabwe": { ovr: 68, continent: "AF" },
  "Sudan": { ovr: 68, continent: "AF" },
  "Libya": { ovr: 68, continent: "AF" },

  // NA (CONCACAF - 18 nations so 16-team Gold Cup is strictly CONCACAF)
  "USA": { ovr: 79, continent: "NA" },
  "Mexico": { ovr: 79, continent: "NA" },
  "Canada": { ovr: 78, continent: "NA" },
  "Panama": { ovr: 75, continent: "NA" },
  "Costa Rica": { ovr: 74, continent: "NA" },
  "Jamaica": { ovr: 74, continent: "NA" },
  "Honduras": { ovr: 72, continent: "NA" },
  "El Salvador": { ovr: 70, continent: "NA" },
  "Guatemala": { ovr: 70, continent: "NA" },
  "Haiti": { ovr: 70, continent: "NA" },
  "Trinidad and Tobago": { ovr: 69, continent: "NA" },
  "Curaçao": { ovr: 69, continent: "NA" },
  "Suriname": { ovr: 69, continent: "NA" },
  "Nicaragua": { ovr: 67, continent: "NA" },
  "Cuba": { ovr: 67, continent: "NA" },
  "Dominican Republic": { ovr: 67, continent: "NA" },
  "Martinique": { ovr: 67, continent: "NA" },
  "Guadeloupe": { ovr: 67, continent: "NA" },

  // AS (AFC - 26 nations so 24-team Asian Cup is strictly AFC)
  "Japan": { ovr: 81, continent: "AS" },
  "South Korea": { ovr: 79, continent: "AS" },
  "Iran": { ovr: 78, continent: "AS" },
  "Australia": { ovr: 77, continent: "AS" },
  "Saudi Arabia": { ovr: 75, continent: "AS" },
  "Qatar": { ovr: 75, continent: "AS" },
  "Uzbekistan": { ovr: 75, continent: "AS" },
  "Iraq": { ovr: 74, continent: "AS" },
  "UAE": { ovr: 73, continent: "AS" },
  "Jordan": { ovr: 73, continent: "AS" },
  "Oman": { ovr: 71, continent: "AS" },
  "Bahrain": { ovr: 71, continent: "AS" },
  "China": { ovr: 71, continent: "AS" },
  "Syria": { ovr: 70, continent: "AS" },
  "Thailand": { ovr: 70, continent: "AS" },
  "Indonesia": { ovr: 70, continent: "AS" },
  "Vietnam": { ovr: 69, continent: "AS" },
  "Palestine": { ovr: 69, continent: "AS" },
  "Tajikistan": { ovr: 69, continent: "AS" },
  "Kyrgyzstan": { ovr: 68, continent: "AS" },
  "Lebanon": { ovr: 68, continent: "AS" },
  "North Korea": { ovr: 68, continent: "AS" },
  "Malaysia": { ovr: 67, continent: "AS" },
  "India": { ovr: 67, continent: "AS" },
  "Kuwait": { ovr: 67, continent: "AS" },
  "Hong Kong": { ovr: 66, continent: "AS" },

  // OF (OFC)
  "New Zealand": { ovr: 73, continent: "OF" },
  "Fiji": { ovr: 64, continent: "OF" },
  "Tahiti": { ovr: 64, continent: "OF" },
  "Papua New Guinea": { ovr: 63, continent: "OF" },
};

// Prevent duplicate nation entries for Czechia / Czech Republic during draws
const NATION_ALIASES: Record<string, string> = {
  "czech republic": "Czechia",
  "united states": "USA",
  "korea republic": "South Korea",
  "côte d'ivoire": "Ivory Coast",
  "cote d'ivoire": "Ivory Coast",
  "republic of ireland": "Ireland",
  "bosnia": "Bosnia and Herzegovina",
  "russia": "Russia",
};

const AF_NATIONS = [
  "Morocco", "Senegal", "Nigeria", "Ivory Coast", "Egypt", "Algeria", "Cameroon", "Ghana",
  "Mali", "Tunisia", "South Africa", "DR Congo", "Burkina Faso", "Guinea", "Angola",
  "Cape Verde", "Zambia", "Gabon", "Equatorial Guinea", "Gambia", "Mauritania", "Mozambique",
  "Namibia", "Tanzania", "Guinea-Bissau", "Uganda", "Benin", "Togo", "Kenya", "Zimbabwe",
  "Sudan", "Libya", "Congo", "Madagascar", "Niger", "Rwanda", "Malawi", "Sierra Leone"
];
const SA_NATIONS = ["Argentina", "Brazil", "Uruguay", "Colombia", "Ecuador", "Chile", "Paraguay", "Peru", "Venezuela", "Bolivia"];
const AS_NATIONS = [
  "Japan", "South Korea", "Iran", "Australia", "Saudi Arabia", "Qatar", "Uzbekistan", "Iraq",
  "UAE", "Jordan", "Oman", "Bahrain", "China", "Syria", "Thailand", "Indonesia", "Vietnam",
  "Palestine", "Tajikistan", "Kyrgyzstan", "Lebanon", "North Korea", "Malaysia", "India", "Kuwait", "Hong Kong"
];
const NA_NATIONS = [
  "USA", "Mexico", "Canada", "Panama", "Costa Rica", "Jamaica", "Honduras", "El Salvador",
  "Guatemala", "Haiti", "Trinidad and Tobago", "Curaçao", "Suriname", "Nicaragua", "Cuba",
  "Dominican Republic", "Martinique", "Guadeloupe"
];

function canonicalNationKey(nation?: string): string {
  const clean = (nation || "").trim();
  const low = clean.toLowerCase();
  if (NATION_ALIASES[low]) return NATION_ALIASES[low];
  return clean;
}

export function getContinent(nation: string) {
  const canon = canonicalNationKey(nation);
  if (NATIONS[canon]) return NATIONS[canon].continent;
  if (NATIONS[nation]) return NATIONS[nation].continent;
  if (AF_NATIONS.includes(canon) || AF_NATIONS.includes(nation)) return "AF";
  if (SA_NATIONS.includes(canon) || SA_NATIONS.includes(nation)) return "SA";
  if (AS_NATIONS.includes(canon) || AS_NATIONS.includes(nation)) return "AS";
  if (NA_NATIONS.includes(canon) || NA_NATIONS.includes(nation)) return "NA";
  return "EU";
}

export function getNationOvrForEra(nation: string, year: number, playerOvr: number = 75, playerNation: string = ""): number {
  const canon = canonicalNationKey(nation);
  const base = NATIONS[canon]?.ovr || NATIONS[nation]?.ovr || 72;
  let eraModifier = 0;

  if (year < 1990) {
    if (["Brazil", "Germany", "Argentina", "Italy"].includes(canon)) eraModifier = 4;
    else if (["Netherlands", "Uruguay", "Poland", "England"].includes(canon)) eraModifier = 2;
    else if (["Spain", "Portugal", "Croatia", "France"].includes(canon)) eraModifier = -2;
  } else if (year < 2006) {
    if (["Brazil", "France", "Argentina", "Italy"].includes(canon)) eraModifier = 4;
    else if (["Germany", "Netherlands", "Nigeria", "Croatia", "Denmark"].includes(canon)) eraModifier = 2;
    else if (["Spain"].includes(canon)) eraModifier = -1;
  } else if (year < 2018) {
    if (["Spain", "Germany", "Argentina", "Brazil"].includes(canon)) eraModifier = 5;
    else if (["Netherlands", "Italy", "Portugal", "Uruguay", "Chile", "Belgium"].includes(canon)) eraModifier = 3;
    else if (["France"].includes(canon)) eraModifier = 2;
  } else {
    if (["Argentina", "France", "England", "Spain"].includes(canon)) eraModifier = 5;
    else if (["Portugal", "Brazil", "Croatia", "Netherlands", "Morocco"].includes(canon)) eraModifier = 3;
    else if (["Italy", "Germany", "Belgium", "Japan", "USA"].includes(canon)) eraModifier = 1;
  }

  let finalOvr = base + eraModifier;

  if (canon === canonicalNationKey(playerNation)) {
    const ovrDelta = playerOvr - finalOvr;
    // Both superstars and under-developed starters affect their national team's true strength
    const weightedImpact = ovrDelta > 0 ? Math.min(6, ovrDelta * 0.28) : Math.max(-3, ovrDelta * 0.14);
    finalOvr = Math.round(finalOvr + weightedImpact);
  }

  return Math.min(95, Math.max(62, finalOvr));
}

export function isTournamentYear(year: number, playerNation: string): boolean {
  const isWorldCup = year >= 1950 && year % 4 === 2;
  if (isWorldCup) return true;

  const cont = getContinent(playerNation);
  if (cont === "EU") {
    // UEFA European Championship began in 1960 (Euro 2020 was held in 2021)
    if (year < 1960 || year === 2020) return false;
    if (year === 2021) return true;
    return year % 4 === 0;
  }
  if (cont === "SA") {
    // Copa América / South American Championship historical years (1950-2024)
    const copaYears = [
      1953, 1955, 1956, 1957, 1959, 1963, 1967, 1975, 1979, 1983,
      1987, 1989, 1991, 1993, 1995, 1997, 1999, 2001, 2004, 2007,
      2011, 2015, 2016, 2019, 2021, 2024
    ];
    if (year <= 2024) return copaYears.includes(year);
    return year % 4 === 0;
  }
  if (cont === "AF") {
    if (year < 1957) return false;
    const earlyAfcon = [1957, 1959, 1962, 1963, 1965, 1968];
    if (year <= 1968) return earlyAfcon.includes(year);
    if (year <= 2012) return year % 2 === 0;
    return year % 2 !== 0; // Odd years 2013 onwards (AFCON 2025/2027/2029)
  }
  if (cont === "NA") {
    if (year < 1963) return false;
    const earlyConcacaf = [1963, 1965, 1967, 1969, 1971, 1973, 1977, 1981, 1985, 1989];
    if (year <= 1989) return earlyConcacaf.includes(year);
    return year % 2 !== 0 || year === 1996 || year === 1998 || year === 2000 || year === 2002;
  }
  if (cont === "AS") {
    if (year < 1956) return false;
    if (year <= 2004) return year % 4 === 0;
    return year % 4 === 3;
  }
  return year >= 1960 && year % 4 === 0;
}

const NATION_STAR_PLAYERS: Record<string, { forward: string[]; captain: string[] }> = {
  England: { forward: ["Harry Kane", "Bukayo Saka", "Cole Palmer"], captain: ["Declan Rice", "Jude Bellingham", "John Stones"] },
  France: { forward: ["Kylian Mbappé", "Ousmane Dembélé", "Marcus Thuram"], captain: ["Aurélien Tchouaméni", "William Saliba", "Antoine Griezmann"] },
  Spain: { forward: ["Lamine Yamal", "Nico Williams", "Álvaro Morata"], captain: ["Rodri", "Pedri", "Dani Carvajal"] },
  Germany: { forward: ["Jamal Musiala", "Florian Wirtz", "Kai Havertz"], captain: ["Joshua Kimmich", "Antonio Rüdiger", "Ilkay Gündogan"] },
  Portugal: { forward: ["Rafael Leão", "Cristiano Ronaldo", "Diogo Jota"], captain: ["Bruno Fernandes", "Bernardo Silva", "Rúben Dias"] },
  Italy: { forward: ["Mateo Retegui", "Federico Chiesa", "Moise Kean"], captain: ["Nicolò Barella", "Alessandro Bastoni", "Gianluigi Donnarumma"] },
  Netherlands: { forward: ["Cody Gakpo", "Memphis Depay", "Xavi Simons"], captain: ["Virgil van Dijk", "Frenkie de Jong", "Tijjani Reijnders"] },
  Belgium: { forward: ["Romelu Lukaku", "Jérémy Doku", "Loïs Openda"], captain: ["Kevin De Bruyne", "Amadou Onana", "Youri Tielemans"] },
  Croatia: { forward: ["Andrej Kramarić", "Ante Budimir", "Igor Matanović"], captain: ["Luka Modrić", "Joško Gvardiol", "Mateo Kovačić"] },
  Argentina: { forward: ["Lautaro Martínez", "Julián Álvarez", "Lionel Messi"], captain: ["Alexis Mac Allister", "Enzo Fernández", "Cristian Romero"] },
  Brazil: { forward: ["Vinícius Júnior", "Raphinha", "Rodrygo"], captain: ["Bruno Guimarães", "Marquinhos", "Gabriel Magalhães"] },
  Uruguay: { forward: ["Darwin Núñez", "Facundo Pellistri", "Maximiliano Araújo"], captain: ["Federico Valverde", "Ronald Araújo", "José María Giménez"] },
  Colombia: { forward: ["Luis Díaz", "Jhon Durán", "Rafael Santos Borré"], captain: ["James Rodríguez", "Richard Ríos", "Davinson Sánchez"] },
  Morocco: { forward: ["Youssef En-Nesyri", "Brahim Díaz", "Abde Ezzalzouli"], captain: ["Achraf Hakimi", "Sofyan Amrabat", "Nayef Aguerd"] },
  Senegal: { forward: ["Nicolas Jackson", "Ismaïla Sarr", "Sadio Mané"], captain: ["Kalidou Koulibaly", "Pape Matar Sarr", "Idrissa Gueye"] },
  Nigeria: { forward: ["Victor Osimhen", "Ademola Lookman", "Victor Boniface"], captain: ["Wilfred Ndidi", "William Troost-Ekong", "Alex Iwobi"] },
  "Ivory Coast": { forward: ["Simon Adingra", "Sébastien Haller", "Karim Konaté"], captain: ["Franck Kessié", "Ousmane Diomande", "Seko Fofana"] },
  Egypt: { forward: ["Mohamed Salah", "Omar Marmoush", "Mostafa Mohamed"], captain: ["Mohamed Elneny", "Trezeguet", "Mohamed Abdelmonem"] },
  Algeria: { forward: ["Amine Gouiri", "Mohamed Amoura", "Riyad Mahrez"], captain: ["Ismaël Bennacer", "Ramy Bensebaini", "Houssem Aouar"] },
  Cameroon: { forward: ["Bryan Mbeumo", "Vincent Aboubakar", "Christian Bassogog"], captain: ["Carlos Baleba", "André-Frank Zambo Anguissa", "André Onana"] },
  Ghana: { forward: ["Mohammed Kudus", "Antoine Semenyo", "Iñaki Williams"], captain: ["Thomas Partey", "Jordan Ayew", "Mohammed Salisu"] },
  Mali: { forward: ["El Bilal Touré", "Dorgeles Nene", "Lassine Sinayoko"], captain: ["Yves Bissouma", "Amadou Haidara", "Mohamed Camara"] },
  Tunisia: { forward: ["Elias Achouri", "Youssef Msakni", "Seifeddine Jaziri"], captain: ["Ellyes Skhiri", "Hannibal Mejbri", "Montassar Talbi"] },
  "South Africa": { forward: ["Percy Tau", "Lyle Foster", "Iqraam Rayners"], captain: ["Ronwen Williams", "Teboho Mokoena", "Themba Zwane"] },
  Japan: { forward: ["Takefusa Kubo", "Kaoru Mitoma", "Ayase Ueda"], captain: ["Wataru Endo", "Takehiro Tomiyasu", "Ritsu Doan"] },
  "South Korea": { forward: ["Son Heung-min", "Lee Kang-in", "Hwang Hee-chan"], captain: ["Kim Min-jae", "Hwang In-beom", "Lee Jae-sung"] },
  Iran: { forward: ["Mehdi Taremi", "Sardar Azmoun", "Mohammad Mohebi"], captain: ["Alireza Jahanbakhsh", "Saeid Ezatolahi", "Hossein Kanaani"] },
  Australia: { forward: ["Nestory Irankunda", "Kusini Yengi", "Craig Goodwin"], captain: ["Jackson Irvine", "Harry Souttar", "Mathew Ryan"] },
  "Saudi Arabia": { forward: ["Salem Al-Dawsari", "Firas Al-Buraikan", "Saleh Al-Shehri"], captain: ["Saud Abdulhamid", "Mohamed Kanno", "Hassan Al-Tambakti"] },
  USA: { forward: ["Christian Pulisic", "Folarin Balogun", "Ricardo Pepi"], captain: ["Tyler Adams", "Weston McKennie", "Antonee Robinson"] },
  Mexico: { forward: ["Santiago Giménez", "Raúl Jiménez", "Hirving Lozano"], captain: ["Edson Álvarez", "César Montes", "Orbelín Pineda"] },
  Canada: { forward: ["Jonathan David", "Cyle Larin", "Tajon Buchanan"], captain: ["Alphonso Davies", "Stephen Eustáquio", "Alistair Johnston"] },
};

const REGION_FALLBACK_SURNAMES: Record<string, string[]> = {
  AF: ["Diallo", "Traoré", "Coulibaly", "Ndiaye", "Mensah", "Bamba", "Kone", "Diouf", "Toure", "Kamara"],
  EU: ["Novák", "Kovačić", "Sorensen", "Keller", "Moretti", "Silva", "Larsson", "Jansen"],
  SA: ["Gómez", "Rodríguez", "Martínez", "Silva", "Ferreira", "Vargas", "Sosa", "Mendoza"],
  AS: ["Takahashi", "Al-Harbi", "Kim", "Rahimi", "Mansour", "Tanaka", "Al-Mansoor"],
  NA: ["Hernández", "Morales", "Baptiste", "Campbell", "Reynolds", "Castillo"],
  OF: ["Wood", "Reid", "Boxall", "Barbarouses"],
};

const REGION_FALLBACK_FIRSTNAMES: Record<string, string[]> = {
  AF: ["Moussa", "Ibrahima", "Youssef", "Kofi", "Amadou", "Karim", "Sadio", "Cheikh"],
  EU: ["Luka", "Marco", "Lucas", "Mateo", "Niklas", "Jonas", "Hugo", "Tomáš"],
  SA: ["Mateo", "Lucas", "Thiago", "Santiago", "Enzo", "Gabriel", "Nicolás"],
  AS: ["Haruto", "Min-jun", "Ali", "Omar", "Reza", "Sora", "Faisal"],
  NA: ["Diego", "Caleb", "Luis", "Jonathan", "Carlos", "Devon"],
  OF: ["Chris", "Callum", "Ryan", "Sarpreet"],
};

function pickAuthenticTournamentAwardName(nation: string, role: "forward" | "captain", seedOffset: number = 0): string {
  const canon = canonicalNationKey(nation);
  const entry = NATION_STAR_PLAYERS[canon];
  if (entry) {
    const list = entry[role];
    return list[Math.abs(seedOffset) % list.length];
  }
  const cont = getContinent(canon);
  const firsts = REGION_FALLBACK_FIRSTNAMES[cont] || REGION_FALLBACK_FIRSTNAMES.EU;
  const lasts = REGION_FALLBACK_SURNAMES[cont] || REGION_FALLBACK_SURNAMES.EU;
  const f = firsts[Math.abs(canon.length * 7 + seedOffset) % firsts.length];
  const l = lasts[Math.abs((canon.charCodeAt(0) || 65) + seedOffset * 3) % lasts.length];
  return `${f} ${l}`;
}

function getQualifierCompetitionName(year: number, cont: string, isWorldCup: boolean): string {
  if (isWorldCup) {
    if (cont === "EU") return `UEFA ${year} World Cup Qualifiers`;
    if (cont === "SA") return `CONMEBOL ${year} World Cup Qualifiers`;
    if (cont === "AF") return `CAF ${year} World Cup Qualifiers`;
    if (cont === "AS") return `AFC ${year} World Cup Qualifiers`;
    if (cont === "NA") return `CONCACAF ${year} World Cup Qualifiers`;
    return `OFC ${year} World Cup Qualifiers`;
  }
  if (cont === "EU") return `UEFA Euro ${year} Qualifiers`;
  if (cont === "SA") return `${year < 1975 ? "South American Championship" : "Copa América"} ${year} Qualification Group`;
  if (cont === "AF") return `AFCON ${year} Qualifiers`;
  if (cont === "AS") return `AFC Asian Cup ${year} Qualifiers`;
  if (cont === "NA") return `CONCACAF ${year} Qualifiers`;
  return `Continental Cup ${year} Qualifiers`;
}

function getRoundRobinMatchdayPairs(teamCount: number, matchdayIndex: number): [number, number][] {
  // Deterministic Berger-table style pairing for 4-team (3 MDs) or 5-team (5 MDs) or 3-team (3 MDs) groups
  if (teamCount === 4) {
    const schedule: [number, number][][] = [
      [[0, 1], [2, 3]],
      [[0, 2], [1, 3]],
      [[0, 3], [1, 2]],
    ];
    return schedule[matchdayIndex % schedule.length];
  }
  if (teamCount === 5) {
    const schedule: [number, number][][] = [
      [[0, 1], [2, 3]], // team 4 bye
      [[0, 2], [1, 4]], // team 3 bye
      [[0, 3], [2, 4]], // team 1 bye
      [[0, 4], [1, 3]], // team 2 bye
      [[1, 2], [3, 4]], // team 0 bye
    ];
    return schedule[matchdayIndex % schedule.length];
  }
  if (teamCount === 3) {
    const schedule: [number, number][][] = [
      [[0, 1]],
      [[1, 2]],
      [[0, 2]],
    ];
    return schedule[matchdayIndex % schedule.length];
  }
  return [[0, 1]];
}

function sortStandingsRows(teams: TournamentTeam[]): void {
  teams.sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.gd !== a.gd) return b.gd - a.gd;
    if (b.gf !== a.gf) return b.gf - a.gf;
    return (b.won ?? 0) - (a.won ?? 0);
  });
}

function applyResultToTable(home: TournamentTeam, away: TournamentTeam, res: MatchResult): void {
  home.played = (home.played ?? 0) + 1;
  away.played = (away.played ?? 0) + 1;
  home.gf += res.homeScore;
  home.ga += res.awayScore;
  home.gd = home.gf - home.ga;
  away.gf += res.awayScore;
  away.ga += res.homeScore;
  away.gd = away.gf - away.ga;

  if (res.homeScore > res.awayScore) {
    home.won = (home.won ?? 0) + 1;
    away.lost = (away.lost ?? 0) + 1;
    home.points = (home.won ?? 0) * 3 + (home.drawn ?? 0);
    away.points = (away.won ?? 0) * 3 + (away.drawn ?? 0);
  } else if (res.awayScore > res.homeScore) {
    away.won = (away.won ?? 0) + 1;
    home.lost = (home.lost ?? 0) + 1;
    home.points = (home.won ?? 0) * 3 + (home.drawn ?? 0);
    away.points = (away.won ?? 0) * 3 + (away.drawn ?? 0);
  } else {
    home.drawn = (home.drawn ?? 0) + 1;
    away.drawn = (away.drawn ?? 0) + 1;
    home.points = (home.won ?? 0) * 3 + (home.drawn ?? 0);
    away.points = (away.won ?? 0) * 3 + (away.drawn ?? 0);
  }
}

export function initTournament(
  year: number,
  playerNation: string,
  playerOvr: number,
  options?: { includeQualifiers?: boolean; playerForm?: number; playerClutch?: number }
): TournamentState | null {
  const canonicalPlayerNation = canonicalNationKey(playerNation);
  const effectiveNation = NATIONS[playerNation] ? playerNation : canonicalPlayerNation;
  if (!NATIONS[effectiveNation]) {
    NATIONS[effectiveNation] = { ovr: 74, continent: getContinent(effectiveNation) };
  }

  if (!isTournamentYear(year, effectiveNation)) return null;

  const isWorldCup = year >= 1950 && year % 4 === 2;

  let numTeams = isWorldCup
    ? (year <= 1978 ? 16 : year <= 1994 ? 24 : year <= 2022 ? 32 : 48)
    : 16;
  let tournamentType = "World Cup";

  const cont = getContinent(effectiveNation);
  if (!isWorldCup) {
    if (cont === "SA") {
      tournamentType = year < 1975 ? "South American Championship" : "Copa América";
      numTeams = year >= 2016 ? 16 : 12;
    } else if (cont === "EU") {
      tournamentType = "European Championship";
      numTeams = year >= 2016 ? 24 : 16;
    } else if (cont === "AF") {
      tournamentType = "African Cup of Nations";
      numTeams = year >= 2019 ? 24 : 16;
    } else if (cont === "AS") {
      tournamentType = "AFC Asian Cup";
      numTeams = year >= 2019 ? 24 : 16;
    } else if (cont === "NA") {
      tournamentType = year < 1991 ? "CONCACAF Championship" : "CONCACAF Gold Cup";
      numTeams = 16;
    } else {
      tournamentType = "Continental Cup";
      numTeams = 16;
    }
  }

  // Deduplicate alias pairs like Czechia vs Czech Republic
  const rawKeys = Object.keys(NATIONS).filter((k) => {
    const canon = canonicalNationKey(k);
    if (k !== canon && NATIONS[canon]) return false;
    return true;
  });

  let eligibleNations = rawKeys;
  const isContinental = !isWorldCup;
  if (isContinental) {
    eligibleNations = eligibleNations.filter((n) => {
      if (n === effectiveNation) return true;
      return NATIONS[n].continent === cont;
    });
  }

  const selected = [effectiveNation];
  eligibleNations = eligibleNations.filter((n) => canonicalNationKey(n) !== canonicalNationKey(effectiveNation));

  // Sort eligible by era-adjusted OVR with slight random fluctuation
  eligibleNations.sort((a, b) => {
    const ovrA = getNationOvrForEra(a, year, playerOvr, effectiveNation) + Math.random() * 4;
    const ovrB = getNationOvrForEra(b, year, playerOvr, effectiveNation) + Math.random() * 4;
    return ovrB - ovrA;
  });

  while (selected.length < numTeams && eligibleNations.length > 0) {
    selected.push(eligibleNations.shift()!);
  }

  // Strictly enforce confederation boundaries
  if (selected.length < numTeams && isContinental) {
    if (cont === "SA") {
      const invitedGuests = rawKeys
        .filter((n) => !selected.includes(n) && (NATIONS[n].continent === "NA" || (numTeams >= 16 && NATIONS[n].continent === "AS")))
        .sort((a, b) => {
          const aIsNA = NATIONS[a].continent === "NA" ? 1 : 0;
          const bIsNA = NATIONS[b].continent === "NA" ? 1 : 0;
          if (aIsNA !== bIsNA) return bIsNA - aIsNA;
          return (NATIONS[b].ovr + Math.random() * 3) - (NATIONS[a].ovr + Math.random() * 3);
        });
      while (selected.length < numTeams && invitedGuests.length > 0) {
        selected.push(invitedGuests.shift()!);
      }
    } else if (cont === "AF") {
      const extraAf = AF_NATIONS.filter((n) => !selected.includes(n));
      while (selected.length < numTeams && extraAf.length > 0) selected.push(extraAf.shift()!);
    } else if (cont === "AS") {
      const extraAs = AS_NATIONS.filter((n) => !selected.includes(n));
      while (selected.length < numTeams && extraAs.length > 0) selected.push(extraAs.shift()!);
    } else if (cont === "NA") {
      const extraNa = NA_NATIONS.filter((n) => !selected.includes(n));
      while (selected.length < numTeams && extraNa.length > 0) selected.push(extraNa.shift()!);
    }
  }

  let fillerIdx = 1;
  while (selected.length < numTeams) {
    selected.push(`${cont} Qualifier ${fillerIdx++}`);
  }

  const teamOvrMap: Record<string, number> = {};
  for (const n of selected) {
    teamOvrMap[n] = getNationOvrForEra(n, year, playerOvr, effectiveNation);
  }

  selected.sort((a, b) => teamOvrMap[b] - teamOvrMap[a]);

  const numGroups = Math.max(2, Math.floor(numTeams / 4));
  const pot1 = selected.slice(0, numGroups);
  const pot2 = selected.slice(numGroups, numGroups * 2);
  const pot3 = selected.slice(numGroups * 2, numGroups * 3);
  const pot4 = selected.slice(numGroups * 3, numTeams);

  const shuffle = <T>(arr: T[]): T[] => [...arr].sort(() => Math.random() - 0.5);
  const pot1Shuffled = shuffle(pot1);
  const pot2Shuffled = shuffle(pot2);
  const pot3Shuffled = shuffle(pot3);
  const pot4Shuffled = shuffle(pot4);

  const groups: Record<string, TournamentTeam[]> = {};
  const groupFixtures: Record<string, MatchResult[]> = {};
  const groupNames = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L"].slice(0, numGroups);
  let playerGroupName = "A";

  for (let g = 0; g < numGroups; g++) {
    const gName = groupNames[g];
    const groupTeamsNames = [
      pot1Shuffled[g],
      pot2Shuffled[g],
      pot3Shuffled[g],
      pot4Shuffled[g],
    ].filter(Boolean);

    groups[gName] = groupTeamsNames.map((nationName) => {
      const isPlayer = canonicalNationKey(nationName) === canonicalNationKey(effectiveNation);
      if (isPlayer) playerGroupName = gName;
      return {
        name: nationName,
        ovr: teamOvrMap[nationName] || 74,
        played: 0,
        won: 0,
        drawn: 0,
        lost: 0,
        points: 0,
        gd: 0,
        gf: 0,
        ga: 0,
        isPlayerTeam: isPlayer,
      };
    });
    groupFixtures[gName] = [];
  }

  // Build authentic same-confederation Qualification Group when enabled
  const includeQualifiers = Boolean(options?.includeQualifiers);
  let qualifierGroup: TournamentTeam[] | undefined;
  let qualifierName: string | undefined;
  let qualifierTargetSpots: number | undefined;
  let qualifierTotalMatchdays: number | undefined;
  let playoffOpponent: TournamentTeam | undefined;

  if (includeQualifiers) {
    const confedPool = rawKeys
      .filter((n) => {
        if (canonicalNationKey(n) === canonicalNationKey(effectiveNation)) return false;
        return NATIONS[n].continent === cont;
      })
      .sort((a, b) => getNationOvrForEra(b, year, playerOvr, effectiveNation) - getNationOvrForEra(a, year, playerOvr, effectiveNation));

    // Add extra regional nations if confederation pool is tiny (e.g., OFC)
    if (confedPool.length < 4) {
      const fallbackPool =
        cont === "AF" ? AF_NATIONS : cont === "AS" ? AS_NATIONS : cont === "NA" ? NA_NATIONS : rawKeys;
      for (const extra of fallbackPool) {
        if (extra !== effectiveNation && !confedPool.includes(extra)) confedPool.push(extra);
        if (confedPool.length >= 6) break;
      }
    }

    const playerNationOvr = getNationOvrForEra(effectiveNation, year, playerOvr, effectiveNation);
    const ranked = confedPool.filter((n) => n !== effectiveNation);
    // Pick 1 close/strong rival, 1 mid-tier rival, 1 underdog rival for a realistic competitive group (and 1 extra for CONMEBOL)
    const strongerOrPeer = ranked.filter((n) => Math.abs(getNationOvrForEra(n, year, playerOvr, effectiveNation) - playerNationOvr) <= 7);
    const weaker = ranked.filter((n) => getNationOvrForEra(n, year, playerOvr, effectiveNation) < playerNationOvr - 4);
    const pickRandom = (arr: string[], used: Set<string>) => {
      const avail = arr.filter((n) => !used.has(n));
      if (avail.length === 0) return null;
      return avail[Math.floor(Math.random() * avail.length)];
    };

    const usedQual = new Set<string>([effectiveNation]);
    const qualRivals: string[] = [];
    const desiredRivals = 3; // 4-team qualification group (3 decisive matchdays, top 2 qualify, 3rd play-off)
    const r1 = pickRandom(strongerOrPeer, usedQual) || pickRandom(ranked, usedQual);
    if (r1) { qualRivals.push(r1); usedQual.add(r1); }
    const r2 = pickRandom(ranked, usedQual);
    if (r2) { qualRivals.push(r2); usedQual.add(r2); }
    const r3 = pickRandom(weaker, usedQual) || pickRandom(ranked, usedQual);
    if (r3) { qualRivals.push(r3); usedQual.add(r3); }
    while (qualRivals.length < desiredRivals) {
      const extra = pickRandom(ranked, usedQual);
      if (!extra) break;
      qualRivals.push(extra);
      usedQual.add(extra);
    }

    const qualNames = [effectiveNation, ...qualRivals].sort(
      (a, b) => getNationOvrForEra(b, year, playerOvr, effectiveNation) - getNationOvrForEra(a, year, playerOvr, effectiveNation)
    );

    qualifierGroup = qualNames.map((n) => ({
      name: n,
      ovr: getNationOvrForEra(n, year, playerOvr, effectiveNation),
      played: 0,
      won: 0,
      drawn: 0,
      lost: 0,
      points: 0,
      gd: 0,
      gf: 0,
      ga: 0,
      isPlayerTeam: canonicalNationKey(n) === canonicalNationKey(effectiveNation),
    }));

    const poName = pickRandom(ranked, usedQual) || ranked[0] || "International Rival";
    playoffOpponent = {
      name: poName,
      ovr: getNationOvrForEra(poName, year, playerOvr, effectiveNation),
      played: 0,
      won: 0,
      drawn: 0,
      lost: 0,
      points: 0,
      gd: 0,
      gf: 0,
      ga: 0,
      isPlayerTeam: false,
    };

    qualifierName = getQualifierCompetitionName(year, cont, isWorldCup);
    qualifierTargetSpots = 2; // Top 2 auto-qualify, 3rd enters decisive play-off
    qualifierTotalMatchdays = 3;
  }

  return {
    type: tournamentType as any,
    year,
    groups,
    groupFixtures,
    knockoutBrackets: {},
    currentStage: includeQualifiers ? "QUALIFIERS" : "GROUP",
    groupMatchesPlayed: 0,
    playerNation: effectiveNation,
    playerGroupName,
    isPlayerEliminated: false,
    playerStats: {
      goals: 0,
      assists: 0,
      matches: 0,
      ratings: [],
      cleanSheets: 0,
    },
    qualifierName,
    qualifierGroup,
    qualifierMatchesPlayed: 0,
    qualifierTotalMatchdays,
    qualifierTargetSpots,
    qualifierFixtures: [],
    isPlayoffPending: false,
    playoffOpponent,
    didQualify: includeQualifiers ? undefined : true,
    selectedTactic: "BALANCED",
    matchLog: [],
  };
}

export function simulateMatch(
  home: TournamentTeam,
  away: TournamentTeam,
  isKnockout: boolean,
  playerNation: string,
  playerOvr: number,
  playerPosition: string = "ST",
  context?: PlayerMatchContext
): MatchResult {
  const tacticKey: TacticStyle = context?.tactic || "BALANCED";
  const tacticMod = TACTIC_MODIFIERS[tacticKey] || TACTIC_MODIFIERS.BALANCED;
  const form = context?.form ?? 1.0;
  const stamina = context?.stamina ?? 92;
  const clutch = context?.clutch ?? 55;
  const atts = context?.attributes;
  const pos = (playerPosition || "ST").toUpperCase();

  const playerIsHome = Boolean(home.isPlayerTeam || home.name === playerNation);
  const playerIsAway = Boolean(away.isPlayerTeam || away.name === playerNation);
  const playerTeam = playerIsHome ? home : playerIsAway ? away : null;
  const oppTeam = playerIsHome ? away : playerIsAway ? home : null;

  const baseDiff = home.ovr - away.ovr;
  const upsetFactor = (Math.random() - Math.random()) * (1.28 + (playerTeam ? tacticMod.pressVariance * 0.45 : 0));

  let homeExpected = 1.24 + baseDiff * 0.056 + upsetFactor;
  let awayExpected = 1.12 - baseDiff * 0.056 - upsetFactor;

  // Apply direct player attribute, form, stamina, clutch & tactical impact to team xG & defensive solidity!
  if (playerTeam && oppTeam) {
    const isUnderdog = oppTeam.ovr > playerTeam.ovr + 2;
    const staminaFactor = stamina < 65 ? -0.18 : stamina < 80 ? -0.06 : 0.04;
    const formSwing = (form - 1.0) * 1.15;
    const clutchSwing = isKnockout ? ((clutch - 55) / 45) * 0.28 : ((clutch - 55) / 100) * 0.08;
    const ovrEdge = ((playerOvr - playerTeam.ovr) * 0.022);

    // Position-specific attribute contribution to attacking or defensive output
    let attAttrBonus = 0;
    let defAttrBonus = 0;
    if (atts) {
      if (["ST", "CF", "STRIKER", "LW", "RW"].includes(pos)) {
        const atk = ((atts.finishing || playerOvr) + (atts.positioning || playerOvr) + (atts.dribbling || playerOvr)) / 3;
        attAttrBonus = Math.max(-0.18, Math.min(0.30, (atk - 74) * 0.011));
      } else if (["CAM", "AM", "CM", "LM", "RM"].includes(pos)) {
        const cre = ((atts.vision || playerOvr) + (atts.passing || playerOvr) + (atts.dribbling || playerOvr)) / 3;
        attAttrBonus = Math.max(-0.15, Math.min(0.26, (cre - 74) * 0.010));
        defAttrBonus = Math.max(-0.08, Math.min(0.16, ((atts.tackling || 65) - 70) * 0.006));
      } else if (pos === "GK") {
        const gk = ((atts.gkReflexes || playerOvr) + (atts.gkPositioning || playerOvr) + (atts.gkHandling || playerOvr)) / 3;
        defAttrBonus = Math.max(-0.25, Math.min(0.48, (gk - 74) * 0.018));
      } else {
        const def = ((atts.tackling || playerOvr) + (atts.defensiveAwareness || playerOvr) + (atts.interceptions || playerOvr)) / 3;
        defAttrBonus = Math.max(-0.20, Math.min(0.40, (def - 74) * 0.015));
      }
    } else {
      if (["ST", "CF", "STRIKER", "LW", "RW", "CAM", "AM"].includes(pos)) {
        attAttrBonus = Math.max(-0.14, Math.min(0.26, (playerOvr - 75) * 0.011));
      } else {
        defAttrBonus = Math.max(-0.16, Math.min(0.36, (playerOvr - 75) * 0.016));
      }
    }

    const totalAttImpact =
      tacticMod.attBonus +
      (isUnderdog ? tacticMod.counterBonus : 0) +
      attAttrBonus +
      ovrEdge * 0.6 +
      formSwing * 0.45 +
      clutchSwing +
      staminaFactor;
    const totalDefImpact =
      tacticMod.defBonus +
      defAttrBonus +
      ovrEdge * 0.4 +
      formSwing * 0.25 +
      clutchSwing * 0.6 +
      staminaFactor * 0.5;

    if (playerIsHome) {
      homeExpected += totalAttImpact;
      awayExpected -= totalDefImpact;
    } else {
      awayExpected += totalAttImpact;
      homeExpected -= totalDefImpact;
    }
  }

  // Clamp and convert expected goals using slight stochastic rounding so 1.4xG yields realistic 1-2 goals
  const sampleGoals = (lambda: number): number => {
    const safe = Math.max(0.08, Math.min(5.2, lambda));
    // Knuth-style compact Poisson sampling for authentic football scorelines
    const L = Math.exp(-safe);
    let k = 0;
    let p = 1;
    do {
      k++;
      p *= Math.random();
    } while (p > L && k < 8);
    return Math.min(7, k - 1);
  };

  const homeScore = sampleGoals(homeExpected);
  const awayScore = sampleGoals(awayExpected);

  let homePens;
  let awayPens;

  if (isKnockout && homeScore === awayScore) {
    const clutchEdge = playerTeam ? ((clutch - 55) / 100) * 0.16 : 0;
    const homeClutch = playerIsHome ? clutchEdge : playerIsAway ? -clutchEdge : 0;
    const homePenaltyWinProb = 0.50 + Math.max(-0.22, Math.min(0.24, baseDiff * 0.022 + homeClutch));
    const homeWinsPens = Math.random() < homePenaltyWinProb;
    if (homeWinsPens) {
      homePens = Math.floor(Math.random() * 3) + 4;
      awayPens = homePens - (Math.random() < 0.35 ? 2 : 1);
    } else {
      awayPens = Math.floor(Math.random() * 3) + 4;
      homePens = awayPens - (Math.random() < 0.35 ? 2 : 1);
    }
    if (homePens === awayPens) homePens++;
  }

  let playerGoals = 0;
  let playerAssists = 0;
  let playerRating = 6.0;

  const playerScore = playerTeam === home ? homeScore : awayScore;
  const oppScore = playerTeam === home ? awayScore : homeScore;

  if (playerTeam) {
    const formMult = Math.max(0.78, Math.min(1.22, form));
    const ovrFactor = Math.max(0.72, Math.min(1.28, 0.82 + (playerOvr - 75) * 0.018)) * formMult;

    let goalProb = 0.28;
    let assistProb = 0.20;
    if (pos === "GK") {
      goalProb = 0.0;
      assistProb = 0.02;
    } else if (["CB", "LB", "RB", "LWB", "RWB"].includes(pos)) {
      goalProb = 0.05;
      assistProb = ["LB", "RB", "LWB", "RWB"].includes(pos) ? 0.15 : 0.05;
    } else if (["CDM", "DM"].includes(pos)) {
      goalProb = 0.08;
      assistProb = 0.15;
    } else if (["CM"].includes(pos)) {
      goalProb = 0.13;
      assistProb = 0.22;
    } else if (["CAM", "AM", "LM", "RM"].includes(pos)) {
      goalProb = 0.18;
      assistProb = 0.28;
    } else if (["LW", "RW"].includes(pos)) {
      goalProb = 0.23;
      assistProb = 0.24;
    }

    goalProb = Math.min(0.48, goalProb * ovrFactor);
    assistProb = Math.min(0.46, assistProb * ovrFactor);

    // Every scored team goal can only credit the player with at most 1 goal OR 1 assist (never impossible totals)
    if (playerScore > 0) {
      for (let i = 0; i < playerScore; i++) {
        const r = Math.random();
        if (r < goalProb) playerGoals++;
        else if (r < goalProb + assistProb) playerAssists++;
      }
    }

    const wonMatch =
      playerScore > oppScore ||
      (isKnockout &&
        playerScore === oppScore &&
        ((playerTeam === home && (homePens || 0) > (awayPens || 0)) ||
          (playerTeam === away && (awayPens || 0) > (homePens || 0))));
    const drewMatch = !isKnockout && playerScore === oppScore;
    const cleanSheetBonus =
      oppScore === 0 && (pos === "GK" || ["CB", "LB", "RB", "LWB", "RWB", "CDM", "DM"].includes(pos))
        ? pos === "GK"
          ? 1.15
          : 0.78
        : 0;
    const concededPenalty = pos === "GK" ? Math.min(1.6, oppScore * 0.34) : 0;
    const knockoutClutchBonus = isKnockout && wonMatch ? ((clutch - 50) / 100) * 0.35 : 0;

    playerRating =
      6.15 +
      (playerOvr - 76) * 0.036 +
      (form - 1.0) * 1.1 +
      playerGoals * 0.85 +
      playerAssists * 0.48 +
      cleanSheetBonus -
      concededPenalty +
      knockoutClutchBonus +
      (wonMatch ? 0.52 : drewMatch ? 0.1 : -0.45) +
      (Math.random() * 0.50 - 0.15);
    playerRating = Math.min(9.9, Math.max(4.6, playerRating));
  }

  return {
    home,
    away,
    homeScore,
    awayScore,
    homePens,
    awayPens,
    playerGoals,
    playerAssists,
    playerRating: parseFloat(playerRating.toFixed(1)),
    isKnockout,
  };
}

function appendPlayerLogEntry(
  state: TournamentState,
  stageLabel: string,
  res: MatchResult,
  tactic: TacticStyle,
  matchday?: number
): void {
  const isHome = res.home.isPlayerTeam || res.home.name === state.playerNation;
  const pScore = isHome ? res.homeScore : res.awayScore;
  const oScore = isHome ? res.awayScore : res.homeScore;
  const pensWin =
    res.isKnockout &&
    pScore === oScore &&
    ((isHome && (res.homePens || 0) > (res.awayPens || 0)) ||
      (!isHome && (res.awayPens || 0) > (res.homePens || 0)));
  const isWin = pScore > oScore || pensWin;
  const isDraw = !res.isKnockout && pScore === oScore;
  const opp = isHome ? res.away.name : res.home.name;
  const gaText =
    res.playerGoals > 0 && res.playerAssists > 0
      ? `${res.playerGoals}G ${res.playerAssists}A`
      : res.playerGoals > 0
      ? `${res.playerGoals} goal${res.playerGoals > 1 ? "s" : ""}`
      : res.playerAssists > 0
      ? `${res.playerAssists} assist${res.playerAssists > 1 ? "s" : ""}`
      : oScore === 0
      ? "Clean sheet"
      : isWin
      ? "Solid shift"
      : "Tough outing";

  const summary = pensWin
    ? `Beat ${opp} on penalties · ${gaText}`
    : isWin
    ? `Victory over ${opp} · ${gaText}`
    : isDraw
    ? `Draw vs ${opp} · ${gaText}`
    : `Defeat vs ${opp} · ${gaText}`;

  state.matchLog = state.matchLog || [];
  state.matchLog.push({
    stage: stageLabel,
    matchday,
    homeName: res.home.name,
    awayName: res.away.name,
    score: `${res.homeScore}–${res.awayScore}`,
    pens: res.homePens !== undefined && res.awayPens !== undefined ? `${res.homePens}–${res.awayPens} pens` : undefined,
    playerGoals: res.playerGoals,
    playerAssists: res.playerAssists,
    rating: res.playerRating,
    tactic,
    summary,
    isWin,
    isDraw,
  });
}

function recordPlayerMatchStats(state: TournamentState, res: MatchResult): void {
  if (res.home.isPlayerTeam || res.away.isPlayerTeam || res.home.name === state.playerNation || res.away.name === state.playerNation) {
    state.playerStats.goals += res.playerGoals;
    state.playerStats.assists += res.playerAssists;
    state.playerStats.matches += 1;
    state.playerStats.ratings.push(res.playerRating);
    const oppGoals = res.home.isPlayerTeam || res.home.name === state.playerNation ? res.awayScore : res.homeScore;
    if (oppGoals === 0) {
      state.playerStats.cleanSheets = (state.playerStats.cleanSheets || 0) + 1;
    }
  }
}

export function simulateQualifierMatchday(
  state: TournamentState,
  playerOvr: number,
  playerPosition: string = "ST",
  _playerName: string = "You",
  context?: PlayerMatchContext
): TournamentState {
  if (state.currentStage !== "QUALIFIERS" || !state.qualifierGroup || state.isPlayoffPending) {
    return state;
  }
  const newState = JSON.parse(JSON.stringify(state)) as TournamentState;
  const qGroup = newState.qualifierGroup!;
  const mdIdx = newState.qualifierMatchesPlayed || 0;
  const totalMds = newState.qualifierTotalMatchdays || Math.max(1, qGroup.length - 1);
  const tactic: TacticStyle = context?.tactic || newState.selectedTactic || "BALANCED";
  newState.selectedTactic = tactic;
  newState.qualifierFixtures = newState.qualifierFixtures || [];

  const pairs = getRoundRobinMatchdayPairs(qGroup.length, mdIdx);
  for (const [i, j] of pairs) {
    const home = qGroup[i];
    const away = qGroup[j];
    if (!home || !away) continue;
    const res = simulateMatch(home, away, false, newState.playerNation, playerOvr, playerPosition, {
      ...context,
      tactic,
    });
    applyResultToTable(home, away, res);
    newState.qualifierFixtures.push(res);
    if (home.isPlayerTeam || away.isPlayerTeam) {
      recordPlayerMatchStats(newState, res);
      appendPlayerLogEntry(newState, "Qualifiers", res, tactic, mdIdx + 1);
    }
  }

  newState.qualifierMatchesPlayed = mdIdx + 1;

  // Check if all qualifier matchdays are complete
  if ((newState.qualifierMatchesPlayed || 0) >= totalMds) {
    sortStandingsRows(qGroup);
    const targetSpots = newState.qualifierTargetSpots || 2;
    const playerRankIdx = qGroup.findIndex((t) => t.isPlayerTeam || t.name === newState.playerNation);
    const playerRank = playerRankIdx >= 0 ? playerRankIdx + 1 : qGroup.length;

    if (playerRank <= targetSpots) {
      // Auto-qualified for the Finals Group Stage!
      newState.didQualify = true;
      newState.isPlayoffPending = false;
      newState.currentStage = "GROUP";
      newState.groupMatchesPlayed = 0;
    } else if (playerRank === targetSpots + 1 && newState.playoffOpponent) {
      // Dramatic single-match qualification play-off!
      newState.isPlayoffPending = true;
    } else {
      // Failed to qualify for the finals
      newState.didQualify = false;
      newState.isPlayoffPending = false;
      newState.isPlayerEliminated = true;
      newState.currentStage = "FINISHED";
      // Still simulate a believable tournament winner in the background
      newState.winner = Object.values(newState.groups)
        .flat()
        .sort((a, b) => b.ovr - a.ovr)[0]?.name;
    }
  }

  return newState;
}

export function simulateQualifierPlayoff(
  state: TournamentState,
  playerOvr: number,
  playerPosition: string = "ST",
  _playerName: string = "You",
  context?: PlayerMatchContext
): TournamentState {
  if (!state.isPlayoffPending || !state.qualifierGroup || !state.playoffOpponent) return state;
  const newState = JSON.parse(JSON.stringify(state)) as TournamentState;
  const playerTeam = newState.qualifierGroup!.find((t) => t.isPlayerTeam || t.name === newState.playerNation);
  if (!playerTeam) return newState;

  const tactic: TacticStyle = context?.tactic || newState.selectedTactic || "BALANCED";
  newState.selectedTactic = tactic;

  const res = simulateMatch(
    { ...playerTeam },
    { ...newState.playoffOpponent! },
    true,
    newState.playerNation,
    playerOvr,
    playerPosition,
    { ...context, tactic }
  );

  newState.playoffMatch = res;
  newState.isPlayoffPending = false;
  recordPlayerMatchStats(newState, res);
  appendPlayerLogEntry(newState, "Qual. Play-off", res, tactic);

  const playerWon =
    res.homeScore > res.awayScore ||
    (res.homePens !== undefined && res.awayPens !== undefined && res.homePens > res.awayPens);

  if (playerWon) {
    newState.didQualify = true;
    newState.currentStage = "GROUP";
    newState.groupMatchesPlayed = 0;
  } else {
    newState.didQualify = false;
    newState.isPlayerEliminated = true;
    newState.currentStage = "FINISHED";
    newState.winner = Object.values(newState.groups)
      .flat()
      .sort((a, b) => b.ovr - a.ovr)[0]?.name;
  }

  return newState;
}

function advanceGroupsToKnockouts(newState: TournamentState): void {
  const groupNames = Object.keys(newState.groups);
  const numGroups = groupNames.length;
  const qualified: { home: TournamentTeam; away: TournamentTeam }[] = [];

  for (const g of groupNames) {
    sortStandingsRows(newState.groups[g]);
  }

  if (numGroups === 12) {
    newState.currentStage = "R32";
    const thirdPlaced = groupNames
      .map((g) => newState.groups[g][2])
      .filter(Boolean)
      .sort((a, b) => (b.points !== a.points ? b.points - a.points : b.gd !== a.gd ? b.gd - a.gd : b.gf - a.gf))
      .slice(0, 8);
    const winnersAndRunners = groupNames.flatMap((g) => [newState.groups[g][0], newState.groups[g][1]]).filter(Boolean);
    const pool = [...winnersAndRunners, ...thirdPlaced];
    for (let i = 0; i < 16 && i * 2 + 1 < pool.length; i++) {
      qualified.push({ home: pool[i], away: pool[pool.length - 1 - i] });
    }
  } else if (numGroups === 6) {
    newState.currentStage = "R16";
    const thirdPlaced = groupNames
      .map((g) => ({ group: g, team: newState.groups[g][2] }))
      .filter((entry) => !!entry.team)
      .sort((a, b) => {
        if (b.team.points !== a.team.points) return b.team.points - a.team.points;
        if (b.team.gd !== a.team.gd) return b.team.gd - a.team.gd;
        return b.team.gf - a.team.gf;
      })
      .slice(0, 4)
      .map((entry) => entry.team);

    const gA = newState.groups[groupNames[0]];
    const gB = newState.groups[groupNames[1]];
    const gC = newState.groups[groupNames[2]];
    const gD = newState.groups[groupNames[3]];
    const gE = newState.groups[groupNames[4]];
    const gF = newState.groups[groupNames[5]];

    qualified.push(
      { home: gA[0], away: thirdPlaced[0] },
      { home: gB[1], away: gC[1] },
      { home: gB[0], away: thirdPlaced[1] },
      { home: gA[1], away: gD[1] },
      { home: gC[0], away: thirdPlaced[2] },
      { home: gE[1], away: gF[1] },
      { home: gD[0], away: thirdPlaced[3] },
      { home: gE[0], away: gF[0] }
    );
  } else if (numGroups === 3) {
    newState.currentStage = "QF";
    const thirdPlaced = groupNames
      .map((g) => newState.groups[g][2])
      .filter(Boolean)
      .sort((a, b) => (b.points !== a.points ? b.points - a.points : b.gd !== a.gd ? b.gd - a.gd : b.gf - a.gf))
      .slice(0, 2);
    const [gA, gB, gC] = groupNames.map((g) => newState.groups[g]);
    qualified.push(
      { home: gA[0], away: thirdPlaced[0] },
      { home: gB[1], away: gC[1] },
      { home: gB[0], away: gC[0] },
      { home: gA[1], away: thirdPlaced[1] }
    );
  } else {
    newState.currentStage = numGroups >= 8 ? "R16" : "QF";
    for (let i = 0; i + 1 < groupNames.length; i += 2) {
      const g1 = groupNames[i];
      const g2 = groupNames[i + 1];
      qualified.push({ home: newState.groups[g1][0], away: newState.groups[g2][1] });
      qualified.push({ home: newState.groups[g2][0], away: newState.groups[g1][1] });
    }
  }

  const playerAdvanced = qualified.some((q) => q.home.isPlayerTeam || q.away.isPlayerTeam);
  newState.isPlayerEliminated = !playerAdvanced;

  newState.knockoutBrackets[newState.currentStage] = qualified.map((q) => ({
    home: q.home,
    away: q.away,
    homeScore: 0,
    awayScore: 0,
    playerGoals: 0,
    playerAssists: 0,
    playerRating: 0,
  }));
}

export function simulateGroupMatchday(
  state: TournamentState,
  playerOvr: number,
  playerPosition: string = "ST",
  _playerName: string = "You",
  context?: PlayerMatchContext
): TournamentState {
  if (state.currentStage !== "GROUP") return state;
  const newState = JSON.parse(JSON.stringify(state)) as TournamentState;
  newState.playerStats.cleanSheets = newState.playerStats.cleanSheets || 0;
  newState.groupFixtures = newState.groupFixtures || {};
  const tactic: TacticStyle = context?.tactic || newState.selectedTactic || "BALANCED";
  newState.selectedTactic = tactic;

  const mdIdx = newState.groupMatchesPlayed || 0;
  let maxMds = 3;

  for (const groupName in newState.groups) {
    const teams = newState.groups[groupName];
    maxMds = Math.max(1, teams.length - 1);
    if (mdIdx >= maxMds) continue;

    // Ensure group team order stays tied to initial draw indices for round-robin pairings before final sort
    const pairs = getRoundRobinMatchdayPairs(teams.length, mdIdx);
    newState.groupFixtures[groupName] = newState.groupFixtures[groupName] || [];

    for (const [i, j] of pairs) {
      const home = teams[i];
      const away = teams[j];
      if (!home || !away) continue;
      const res = simulateMatch(home, away, false, newState.playerNation, playerOvr, playerPosition, {
        ...context,
        tactic,
      });
      applyResultToTable(home, away, res);
      newState.groupFixtures[groupName].push(res);

      if (home.isPlayerTeam || away.isPlayerTeam) {
        recordPlayerMatchStats(newState, res);
        appendPlayerLogEntry(newState, `Group ${groupName}`, res, tactic, mdIdx + 1);
      }
    }
  }

  newState.groupMatchesPlayed = mdIdx + 1;

  if (newState.groupMatchesPlayed >= maxMds) {
    advanceGroupsToKnockouts(newState);
  }

  return newState;
}

export function simulateGroupStage(
  state: TournamentState,
  playerOvr: number,
  playerPosition: string = "ST",
  playerName: string = "You",
  context?: PlayerMatchContext
): TournamentState {
  let curr = JSON.parse(JSON.stringify(state)) as TournamentState;
  let safety = 0;
  while (curr.currentStage === "GROUP" && safety < 10) {
    curr = simulateGroupMatchday(curr, playerOvr, playerPosition, playerName, context);
    safety++;
  }
  return curr;
}

export function simulateKnockoutRound(
  state: TournamentState,
  playerOvr: number,
  playerPosition: string = "ST",
  playerName: string = "You",
  context?: PlayerMatchContext
): TournamentState {
  const newState = JSON.parse(JSON.stringify(state)) as TournamentState;
  const stageBefore = newState.currentStage;
  const currentMatches = newState.knockoutBrackets[stageBefore] || [];
  const nextRoundMatches: MatchResult[] = [];
  const tactic: TacticStyle = context?.tactic || newState.selectedTactic || "BALANCED";
  newState.selectedTactic = tactic;

  const stageLabel =
    stageBefore === "R32"
      ? "Round of 32"
      : stageBefore === "R16"
      ? "Round of 16"
      : stageBefore === "QF"
      ? "Quarter-Final"
      : stageBefore === "SF"
      ? "Semi-Final"
      : "Final";

  const recordMatch = (res: MatchResult) => {
    if (res.home.isPlayerTeam || res.away.isPlayerTeam) {
      recordPlayerMatchStats(newState, res);
      appendPlayerLogEntry(newState, stageLabel, res, tactic);
    }
  };

  if (currentMatches.length <= 1) {
    const m1 = currentMatches[0];
    if (m1) {
      const res1 = simulateMatch(m1.home, m1.away, true, newState.playerNation, playerOvr, playerPosition, {
        ...context,
        tactic,
      });
      currentMatches[0] = res1;
      recordMatch(res1);
      const homeWon =
        res1.homeScore > res1.awayScore ||
        (res1.homePens !== undefined && res1.awayPens !== undefined && res1.homePens > res1.awayPens);
      const winner = homeWon ? res1.home : res1.away;
      const runnerUp = homeWon ? res1.away : res1.home;
      newState.winner = winner.name;
      newState.runnerUp = runnerUp.name;
    }
    newState.currentStage = "FINISHED";

    const avgPlayerRating =
      newState.playerStats.ratings.length > 0
        ? newState.playerStats.ratings.reduce((a, b) => a + b, 0) / newState.playerStats.ratings.length
        : 6.5;
    const champNation = newState.winner || newState.playerNation;
    const finalistNation = Math.random() < 0.72 ? champNation : (newState.runnerUp || champNation);
    const rivalTopGoals = Math.max(4, Math.floor(4 + Math.random() * 3));

    if (newState.playerStats.goals >= rivalTopGoals) {
      newState.goldenBootWinner = {
        name: playerName,
        nation: newState.playerNation,
        goals: newState.playerStats.goals,
      };
    } else {
      newState.goldenBootWinner = {
        name: pickAuthenticTournamentAwardName(finalistNation, "forward", newState.year),
        nation: finalistNation,
        goals: rivalTopGoals,
      };
    }

    const playerWonOrFinalist =
      newState.winner === newState.playerNation || newState.runnerUp === newState.playerNation;
    if (playerWonOrFinalist && avgPlayerRating >= 7.3) {
      newState.bestPlayer = {
        name: playerName,
        nation: newState.playerNation,
        avgRating: parseFloat(avgPlayerRating.toFixed(2)),
      };
    } else {
      newState.bestPlayer = {
        name: pickAuthenticTournamentAwardName(champNation, "captain", newState.year + 1),
        nation: champNation,
        avgRating: parseFloat((7.65 + Math.random() * 0.65).toFixed(2)),
      };
    }
  } else {
    for (let i = 0; i + 1 < currentMatches.length; i += 2) {
      const m1 = currentMatches[i];
      const m2 = currentMatches[i + 1];

      const res1 = simulateMatch(m1.home, m1.away, true, newState.playerNation, playerOvr, playerPosition, {
        ...context,
        tactic,
      });
      const res2 = simulateMatch(m2.home, m2.away, true, newState.playerNation, playerOvr, playerPosition, {
        ...context,
        tactic,
      });

      currentMatches[i] = res1;
      currentMatches[i + 1] = res2;

      recordMatch(res1);
      recordMatch(res2);

      const winner1 =
        res1.homeScore > res1.awayScore ||
        (res1.homePens !== undefined && res1.awayPens !== undefined && res1.homePens > res1.awayPens)
          ? res1.home
          : res1.away;
      const winner2 =
        res2.homeScore > res2.awayScore ||
        (res2.homePens !== undefined && res2.awayPens !== undefined && res2.homePens > res2.awayPens)
          ? res2.home
          : res2.away;

      nextRoundMatches.push({
        home: winner1,
        away: winner2,
        homeScore: 0,
        awayScore: 0,
        playerGoals: 0,
        playerAssists: 0,
        playerRating: 0,
      });
    }

    if (newState.currentStage === "R32") newState.currentStage = "R16";
    else if (newState.currentStage === "R16") newState.currentStage = "QF";
    else if (newState.currentStage === "QF") newState.currentStage = "SF";
    else if (newState.currentStage === "SF") newState.currentStage = "F";

    newState.knockoutBrackets[newState.currentStage] = nextRoundMatches;
  }

  if (!newState.isPlayerEliminated) {
    let playerStillIn = false;
    if (newState.currentStage !== "FINISHED") {
      for (const m of newState.knockoutBrackets[newState.currentStage] || []) {
        if (m.home.isPlayerTeam || m.away.isPlayerTeam) playerStillIn = true;
      }
    } else {
      if (newState.winner === newState.playerNation) playerStillIn = true;
    }
    newState.isPlayerEliminated = !playerStillIn;
  }

  return newState;
}

export function simulateFullTournament(
  state: TournamentState,
  playerOvr: number,
  playerPosition: string = "ST",
  playerName: string = "You",
  context?: PlayerMatchContext
): TournamentState {
  let curr = JSON.parse(JSON.stringify(state)) as TournamentState;
  let guard = 0;
  while (curr.currentStage === "QUALIFIERS" && guard < 10) {
    if (curr.isPlayoffPending) {
      curr = simulateQualifierPlayoff(curr, playerOvr, playerPosition, playerName, context);
    } else {
      curr = simulateQualifierMatchday(curr, playerOvr, playerPosition, playerName, context);
    }
    guard++;
  }
  if (curr.currentStage === "GROUP") {
    curr = simulateGroupStage(curr, playerOvr, playerPosition, playerName, context);
  }
  guard = 0;
  while (curr.currentStage !== "FINISHED" && guard < 10) {
    curr = simulateKnockoutRound(curr, playerOvr, playerPosition, playerName, context);
    guard++;
  }
  return curr;
}

export interface InternationalScheduleBreak {
  window: string;
  competition: string;
  matches: number;
  opponents: string[];
  note?: string;
  isMajorTournament?: boolean;
}

export interface InternationalSeasonCalendar {
  nation: string;
  confederation: "UEFA" | "CONMEBOL" | "CAF" | "AFC" | "CONCACAF" | "OFC";
  cycleTitle: string;
  cycleSubtitle: string;
  hasMajorTournament: boolean;
  isMajorTournamentYear: boolean;
  majorTournamentName: string | null;
  callUpStatus: "Key Starter" | "Squad Regular" | "Fringe Call-Up" | "Awaiting Senior Call-Up";
  nationOvr: number;
  breaks: InternationalScheduleBreak[];
  expectedCaps: number;
}

export function getInternationalSeasonCalendar(
  year: number,
  playerNation: string,
  playerOvr: number = 75
): InternationalSeasonCalendar {
  const canon = canonicalNationKey(playerNation || "England");
  const cont = getContinent(canon);
  const confedMap: Record<string, InternationalSeasonCalendar["confederation"]> = {
    EU: "UEFA",
    SA: "CONMEBOL",
    AF: "CAF",
    AS: "AFC",
    NA: "CONCACAF",
    OF: "OFC",
  };
  const confederation = confedMap[cont] || "UEFA";
  const nationOvr = getNationOvrForEra(canon, year, playerOvr, canon);
  const topPowerhouses = ["Brazil", "France", "Argentina", "England", "Spain", "Germany", "Portugal", "Italy", "Netherlands"];
  const minCallupOvr = topPowerhouses.includes(canon) ? 74 : 65;

  const callUpStatus: InternationalSeasonCalendar["callUpStatus"] =
    playerOvr >= Math.min(86, nationOvr - 1)
      ? "Key Starter"
      : playerOvr >= minCallupOvr + 3
      ? "Squad Regular"
      : playerOvr >= minCallupOvr
      ? "Fringe Call-Up"
      : "Awaiting Senior Call-Up";

  const activeTournaments = getInternationalTournamentsForYear(year).filter(
    (t) =>
      t.confederation === "FIFA" ||
      t.confederation === confederation ||
      (t.confederation === "INTERCONTINENTAL" && (confederation === "UEFA" || confederation === "CONMEBOL"))
  );

  const majorTourney = activeTournaments.find((t) => t.isMajor) || null;
  const hasMajorTournament = isTournamentYear(year, canon);
  const resolvedMajorName =
    majorTourney?.name ||
    (hasMajorTournament
      ? year >= 1950 && year % 4 === 2
        ? "FIFA World Cup"
        : cont === "EU"
        ? "UEFA European Championship"
        : cont === "SA"
        ? "Copa América"
        : cont === "AF"
        ? "Africa Cup of Nations"
        : cont === "AS"
        ? "AFC Asian Cup"
        : cont === "NA"
        ? "CONCACAF Gold Cup"
        : "Continental Championship"
      : null);

  // Pick realistic regional opponents deterministically by nation & year
  const rawKeys = Object.keys(NATIONS).filter((k) => {
    const ck = canonicalNationKey(k);
    return k === ck && ck !== canon;
  });
  const sameConfed = rawKeys.filter((n) => getContinent(n) === cont);
  const interConfed = rawKeys.filter((n) => getContinent(n) !== cont);
  const pickOpp = (pool: string[], offset: number) => {
    if (pool.length === 0) return "International XI";
    const idx = Math.abs(year * 17 + canon.length * 7 + offset * 5) % pool.length;
    return pool[idx];
  };

  const isWorldCupCycleQual = (year + 1) % 4 === 2 || (year + 2) % 4 === 2;
  const qualifierName =
    confederation === "UEFA"
      ? year >= 2018 && year % 2 === 0
        ? "UEFA Nations League (Group Phase)"
        : isWorldCupCycleQual
        ? "UEFA World Cup Qualifiers"
        : "UEFA Euro Qualifiers"
      : confederation === "CONMEBOL"
      ? "CONMEBOL World Cup Qualifiers"
      : confederation === "CAF"
      ? isWorldCupCycleQual
        ? "CAF World Cup Qualifiers"
        : "AFCON Qualifiers"
      : confederation === "AFC"
      ? isWorldCupCycleQual
        ? "AFC World Cup Qualifiers"
        : "AFC Asian Cup Qualifiers"
      : confederation === "CONCACAF"
      ? year >= 2019
        ? "CONCACAF Nations League"
        : "CONCACAF Qualifiers"
      : "OFC Qualifiers & Friendlies";

  const breaks: InternationalScheduleBreak[] = [];

  if (year < 1975) {
    breaks.push(
      {
        window: "Autumn",
        competition: qualifierName,
        matches: 2,
        opponents: [pickOpp(sameConfed, 1), pickOpp(sameConfed, 2)],
        note: `${confederation} qualification double-header.`,
      },
      {
        window: "Spring",
        competition: "International Friendlies",
        matches: 2,
        opponents: [pickOpp(interConfed, 3), pickOpp(sameConfed, 4)],
        note: "Test fixtures ahead of the summer calendar.",
      }
    );
  } else {
    breaks.push(
      {
        window: "September Break",
        competition: qualifierName,
        matches: 2,
        opponents: [pickOpp(sameConfed, 1), pickOpp(sameConfed, 2)],
        note: "Opening autumn FIFA international double-header.",
      },
      {
        window: "October–November Break",
        competition: qualifierName,
        matches: 2,
        opponents: [pickOpp(sameConfed, 3), pickOpp(sameConfed, 4)],
        note: "Decisive group qualification fixtures.",
      },
      {
        window: "March Break",
        competition:
          confederation === "UEFA" && year >= 2019 && year % 2 === 1
            ? "Nations League Knockouts / Play-offs"
            : isWorldCupCycleQual
            ? `${confederation} Qualifiers`
            : "FIFA International Friendlies",
        matches: 2,
        opponents: [pickOpp(sameConfed, 5), pickOpp(interConfed, 6)],
        note: "Spring squad camp and tactical rehearsal.",
      }
    );
  }

  // Winter AFCON / Asian Cup check (modern AFCON & Asian Cup often run Jan–Feb)
  if (hasMajorTournament && resolvedMajorName) {
    const isWinterTourney =
      (cont === "AF" && year >= 2019 && year !== 2019) ||
      (cont === "AS" && year >= 2023) ||
      (year === 2022);
    const windowLabel = isWinterTourney
      ? year === 2022
        ? "Nov–Dec Tournament"
        : "Jan–Feb Tournament"
      : "June–July Major Finals";
    breaks.push({
      window: windowLabel,
      competition: resolvedMajorName,
      matches: majorTourney?.maxMatches ? Math.min(7, Math.max(3, majorTourney.maxMatches - 1)) : 5,
      opponents:
        year % 4 === 2
          ? [pickOpp(interConfed, 7), pickOpp(sameConfed, 8), pickOpp(interConfed, 9)]
          : [pickOpp(sameConfed, 7), pickOpp(sameConfed, 8), pickOpp(interConfed, 9)],
      note: "Major championship tournament finals.",
      isMajorTournament: true,
    });
  } else {
    const juneTourney = activeTournaments.find((t) => !t.isMajor);
    breaks.push({
      window: "June Window",
      competition: juneTourney ? juneTourney.name : "Summer Qualifiers & Friendlies",
      matches: juneTourney ? Math.min(3, juneTourney.maxMatches) : 2,
      opponents: [pickOpp(sameConfed, 10), pickOpp(interConfed, 11)],
      note: juneTourney ? "Summer international finals fixture window." : "End-of-season international fixtures.",
    });
  }

  const expectedCaps =
    callUpStatus === "Awaiting Senior Call-Up"
      ? 0
      : breaks.reduce((sum, b) => sum + b.matches, 0);

  return {
    nation: canon,
    confederation,
    cycleTitle: hasMajorTournament && resolvedMajorName
      ? `${resolvedMajorName} Year`
      : `${confederation} International Cycle`,
    cycleSubtitle: hasMajorTournament && resolvedMajorName
      ? `${canon} compete in the ${resolvedMajorName} alongside FIFA international break fixtures.`
      : `Non-tournament year featuring ${qualifierName} and FIFA international friendlies.`,
    hasMajorTournament,
    isMajorTournamentYear: hasMajorTournament,
    majorTournamentName: resolvedMajorName,
    callUpStatus,
    nationOvr,
    breaks,
    expectedCaps,
  };
}
