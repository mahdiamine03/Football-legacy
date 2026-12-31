import { CLUBS } from "../data/db";
import { calculateStartingXiOvr, getLeagueAndClubStandard } from "../utils/ovrSystem";
import { GLOBAL_2026_EXTENDED_ROSTER } from "../data/global2026Database";
import {
  EXPANDED_SEP_2026_FREE_AGENTS,
  GLOBAL_2026_MEGA_EXPANSION,
} from "../data/global2026MegaExpansion";
import { GLOBAL_CLUB_PROFILES_DATABASE } from "../data/globalClubContacts";
import { getFullAttributes, getSeasonalOvrForYear, RAW_PLAYERS } from "../data/players";
import { REAL_LIFE_WIKIPEDIA_DB } from "../data/realLifeWikipediaDatabase";
import {
  getSeptember2026FreeAgents,
  SEPTEMBER_2026_ROSTER,
  type September2026PlayerEntry,
} from "../data/september2026Roster";
import {
  WOMEN_AND_EMERGING_2026_ROSTER,
  WOMEN_TOP_COMPETITIONS,
} from "../data/womenAndEmerging2026Roster";
import type {
  AgentClient,
  DiscoverableMarketPlayer,
  FreeAgentClientRecord,
} from "../types/agentCareer";
import type {
  CanonicalClub,
  CanonicalClubQuery,
  CanonicalCompetition,
  CanonicalPlayer,
  CanonicalPlayerQuery,
  CanonicalRepresentationStatus,
  CompetitionFormatType,
  DataProvenance,
  SharedWorldSnapshot,
  WorldDatabaseCoverageStats,
  WorldGenderScope,
  WorldRivalAgencyRecord,
} from "../types/globalDatabase";
import type {
  ClubRecruitmentProfile,
  ScoutDate,
  ScoutRegionFocus,
  ScoutWorldPlayer,
  TruePlayerAttributes,
} from "../types/scoutCareer";
import { getCountryForLeague, getLeagueTier, isYouthLeagueName } from "../utils/clubUtils";
import { calculateOvr } from "../utils/ovrSystem";
import {
  canonicalizeScheduleLeague,
  REAL_WORLD_PYRAMID_DIVISIONS,
} from "./LeagueScheduleEngine";
import {
  buildAttributesForPlayer,
  deriveDiscoveryArchetype,
  derivePlayerCharacteristics,
  inferDivisionLevel,
  isReserveOrBClub,
} from "./ScoutWorldGenerator";

// ============================================================================
// DETERMINISTIC NORMALIZATION & HASH HELPERS
// ============================================================================

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function hashCanonicalSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0);
}

export function normalizeCanonicalNameKey(raw: string): string {
  return (raw || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function makeCanonicalPlayerId(name: string, birthYear: number, gender: WorldGenderScope): string {
  const slug = normalizeCanonicalNameKey(name).replace(/\s+/g, "_").slice(0, 26);
  const h = hashCanonicalSeed(`${normalizeCanonicalNameKey(name)}_${birthYear}_${gender}`).toString(36);
  return `cp_${slug}_${birthYear}_${h}`;
}

export function makeCanonicalClubId(clubName: string, gender: WorldGenderScope): string {
  const norm = normalizeCanonicalNameKey(clubName);
  const slug = norm.replace(/\s+/g, "_").slice(0, 26);
  const h = hashCanonicalSeed(`${norm}_${gender}`).toString(36);
  return `cc_${slug}_${h}`;
}

export function makeCanonicalCompetitionId(leagueName: string, gender: WorldGenderScope): string {
  const norm = normalizeCanonicalNameKey(canonicalizeScheduleLeague(leagueName));
  return `comp_${norm.replace(/\s+/g, "_")}_${gender.toLowerCase()}`;
}

function inferGenderFromLeagueOrClub(league: string, club: string): WorldGenderScope {
  const s = `${league} ${club}`.toLowerCase();
  if (
    /\bbarclays wsl\b|\bliga f\b|\bpremi[eè]re ligue\b|\bfrauen-bundesliga\b|\bnwsl\b|\bwomen(?:'s)?\b|\bladies\b|\bfemen[ií]\b|\bfemenin[oa]s?\b|\bfemenil\b|\bfeminina\b|\bf[eé]minines?\b|\bf[eé]minin\b|\bfrauen\b|\blionesses\b|\bfemminile\b|\bdames\b|\bkvinnor\b|\bkwinnen\b|\barkema\b/i.test(
      s,
    )
  ) {
    return "WOMEN";
  }
  return "MEN";
}

// Canonical club-name aliasing to eliminate duplicates across pyramid, db.ts, and rosters
const CANONICAL_CLUB_ALIASES: Record<string, string> = {
  // Ligue 1 / Ligue 2
  psg: "Paris Saint-Germain",
  "paris sg": "Paris Saint-Germain",
  lyon: "Olympique Lyonnais",
  "ol lyon": "Olympique Lyonnais",
  marseille: "Olympique de Marseille",
  om: "Olympique de Marseille",
  lille: "Lille OSC",
  "losc lille": "Lille OSC",
  losc: "Lille OSC",
  monaco: "AS Monaco",
  nice: "OGC Nice",
  lens: "RC Lens",
  rennes: "Stade Rennais",
  "stade rennais fc": "Stade Rennais",
  brest: "Stade Brestois",
  "stade brestois 29": "Stade Brestois",
  toulouse: "Toulouse FC",
  strasbourg: "RC Strasbourg",
  "rc strasbourg alsace": "RC Strasbourg",
  nantes: "FC Nantes",
  "le havre": "Le Havre AC",
  auxerre: "AJ Auxerre",
  angers: "Angers SCO",
  montpellier: "Montpellier HSC",
  reims: "Stade de Reims",
  "st etienne": "Saint-Étienne",
  "as saint etienne": "Saint-Étienne",
  // Premier League / Championship
  tottenham: "Tottenham Hotspur",
  spurs: "Tottenham Hotspur",
  newcastle: "Newcastle United",
  "west ham": "West Ham United",
  brighton: "Brighton & Hove Albion",
  bournemouth: "AFC Bournemouth",
  wolves: "Wolverhampton Wanderers",
  leicester: "Leicester City",
  "man united": "Manchester United",
  "man utd": "Manchester United",
  "man city": "Manchester City",
  "nottm forest": "Nottingham Forest",
  // La Liga / Segunda / Primera Federación
  barcelona: "FC Barcelona",
  "barca": "FC Barcelona",
  "barcelona atletic": "FC Barcelona Atlètic",
  "fc barcelona b": "FC Barcelona Atlètic",
  "athletic bilbao": "Athletic Club",
  "atletico": "Atlético Madrid",
  "atleti": "Atlético Madrid",
  "almeria": "UD Almería",
  "ud almeria": "UD Almería",
  "celta": "Celta Vigo",
  "rc celta": "Celta Vigo",
  "deportivo": "Deportivo La Coruña",
  // Serie A / B
  como: "Como 1907",
  inter: "Inter Milan",
  roma: "AS Roma",
  verona: "Hellas Verona",
  // Bundesliga / 2. Bundesliga / 3. Liga
  wolfsburg: "VfL Wolfsburg",
  "darmstadt 98": "SV Darmstadt 98",
  "ssv ulm": "SSV Ulm 1846",
  "bayern": "Bayern Munich",
  "fc bayern": "Bayern Munich",
  "fc bayern munich": "Bayern Munich",
  "dortmund": "Borussia Dortmund",
  "bvb": "Borussia Dortmund",
  "leverkusen": "Bayer Leverkusen",
  "gladbach": "Borussia Mönchengladbach",
  "m gladbach": "Borussia Mönchengladbach",
  // Other European & Global top leagues
  porto: "FC Porto",
  "sporting de braga": "SC Braga",
  "braga": "SC Braga",
  psv: "PSV Eindhoven",
  heerenveen: "SC Heerenveen",
  "heart of midlothian": "Hearts",
  "sporting charleroi": "Charleroi",
  kortrijk: "KV Kortrijk",
  gaziantep: "Gaziantep FK",
  "rb salzburg": "Red Bull Salzburg",
  zenit: "Zenit Saint Petersburg",
  "akron togliatti": "Akron Tolyatti",
  rosenborg: "Rosenborg BK",
  "jeonbuk hyundai": "Jeonbuk Hyundai Motors",
  "jeju sk": "Jeju United",
  nycfc: "New York City FC",
  "fc famalicao": "Famalicão",
  lugo: "CD Lugo",
  ponferradina: "SD Ponferradina",
  hercules: "Hércules CF",
  "gimnastic tarragona": "Gimnàstic de Tarragona",
  "recreativo huelva": "Recreativo de Huelva",
  "deportivo la coruna": "Deportivo La Coruña",
};

function resolveCanonicalClubName(rawName: string, gender: WorldGenderScope): string {
  const clean = (rawName || "").trim();
  if (!clean) return clean;
  if (gender === "WOMEN") return clean;
  const norm = normalizeCanonicalNameKey(clean);
  return CANONICAL_CLUB_ALIASES[norm] || clean;
}

// Players retired or no longer active by the 2026/27 season (excluded from RAW_PLAYERS ingestion)
const RETIRED_BY_2026_KEYS = new Set<string>([
  "sergio aguero",
  "eden hazard",
  "toni kroos",
  "gareth bale",
  "wes morgan",
  "marcelo",
  "yaya toure",
  "david silva",
  "ivan rakitic",
  "raphael varane",
  "leonardo bonucci",
  "jerome boateng",
  "gonzalo higuain",
  "mesut ozil",
  "fernandinho",
  "marek hamsik",
  "filipe luis",
  "alexandre pato",
  "jordi alba",
  "sergio busquets",
  "juan mata",
  "andres iniesta",
  "zlatan ibrahimovic",
  "gianluigi buffon",
  "giorgio chiellini",
  "gerard pique",
  "cesc fabregas",
  "pepe",
  "nani",
  "samir handanovic",
  "carlos tevez",
  "franck ribery",
  "arjen robben",
  "joe hart",
  "thiago alcantara",
  "matuidi",
  "blaise matuidi",
  "kolo toure",
  "didier drogba",
  "samuel etoo",
  "diego costa",
  "radamel falcao",
  "jesus navas",
  "mats hummels",
  "thomas muller",
  "dries mertens",
  "jamie vardy",
  "joel matip",
  "simon kjaer",
  "olivier giroud",
]);

function computeClubFinances(
  rep: number,
  divisionLevel: number,
  gender: WorldGenderScope,
): {
  transferBudgetM: number;
  wageBudgetK: number;
  financialHealth: CanonicalClub["financialHealth"];
} {
  if (gender === "WOMEN") {
    const transferBudgetM = Number(clamp((rep - 60) * 0.08 + 0.35, 0.15, 3.2).toFixed(2));
    const wageBudgetK = Math.max(4, Math.round(transferBudgetM * 3.2 + (rep - 40) * 1.1));
    const financialHealth: CanonicalClub["financialHealth"] =
      rep >= 85 ? "WEALTHY" : rep >= 72 ? "STABLE" : "TIGHT";
    return { transferBudgetM, wageBudgetK, financialHealth };
  }

  let transferBudgetM: number;
  if (divisionLevel >= 4) {
    transferBudgetM = Math.max(0.3, Math.round(0.4 + Math.max(0, rep - 45) * 0.08));
  } else if (divisionLevel === 3) {
    transferBudgetM = Math.max(0.5, Math.round(1.5 + Math.max(0, rep - 55) * 0.25));
  } else if (divisionLevel === 2) {
    transferBudgetM = Math.max(0.8, Math.round(Math.pow(1.068, Math.max(0, rep - 52)) * 1.8));
  } else {
    // Top-flight men's clubs: ensure high-reputation clubs (rep >= 85) have realistic >= €20M budgets
    const base = Math.pow(1.08, Math.max(0, rep - 52)) * 1.9;
    const eliteBonus = rep >= 90 ? (rep - 89) * 14 : rep >= 85 ? (rep - 84) * 2 : 0;
    transferBudgetM = Math.max(1.0, Math.round(base + eliteBonus));
  }
  const wageBudgetK = Math.max(6, Math.round(transferBudgetM * 3.2 + Math.max(0, rep - 40) * 1.4));
  const financialHealth: CanonicalClub["financialHealth"] =
    rep >= 85 ? "WEALTHY" : rep >= 72 ? "STABLE" : divisionLevel >= 3 ? "TIGHT" : "STABLE";
  return { transferBudgetM, wageBudgetK, financialHealth };
}

function sanitizeAttributes(
  built: TruePlayerAttributes,
  overrides?: Partial<TruePlayerAttributes>,
): TruePlayerAttributes {
  const out: Record<string, number> = {};
  for (const key of Object.keys(built) as (keyof TruePlayerAttributes)[]) {
    const ov = overrides?.[key];
    const baseVal = built[key];
    const chosen = typeof ov === "number" && Number.isFinite(ov) ? ov : typeof baseVal === "number" && Number.isFinite(baseVal) ? baseVal : 55;
    out[key] = clamp(Math.round(chosen), 1, 99);
  }
  return out as unknown as TruePlayerAttributes;
}

function inferRegionFromCountryAndLeague(country: string, league: string): ScoutRegionFocus {
  const s = `${country} ${league}`.toLowerCase();
  if (
    /brazil|argentina|colombia|chile|uruguay|ecuador|bolivia|peru|paraguay|venezuela|brasileir|série/i.test(
      s,
    )
  ) {
    return "SOUTH_AMERICA";
  }
  if (/usa|united states|mexico|canada|mls|usl|liga mx|nwsl|nasl|jamaica|haiti/i.test(s)) {
    return "NORTH_AMERICA";
  }
  if (
    /japan|korea|saudi|qatar|iran|china|chinese|australia|uae|j1|j2|j3|k league|a-league/i.test(
      s,
    )
  ) {
    return "ASIA";
  }
  if (
    /morocco|egypt|south africa|tunisia|algeria|senegal|ivory coast|dr congo|congo|nigeria|ghana|cameroon|zambia|malawi|botola|psl/i.test(
      s,
    )
  ) {
    return "AFRICA";
  }
  if (
    /turkey|süper lig|tff|poland|ekstraklasa|croatia|hnl|czech|serbia|ukraine|russia|romania|greece/i.test(
      s,
    )
  ) {
    return "EASTERN_EUROPE";
  }
  return "EUROPE";
}

function inferCompetitionFormat(league: string, country: string): CompetitionFormatType {
  const l = league.toLowerCase();
  if (/mls|nwsl/.test(l)) return "CONFERENCE_PLAYOFF";
  if (/scottish premiership|belgian pro|danish superliga|austrian bundesliga|championship|league one|league two|serie b|segunda divisi|2\. bundesliga|ligue 2|ligue 1/.test(l)) {
    return "SPLIT_PLAYOFF";
  }
  if (/liga mx|argentine/.test(l)) return "OPENING_CLOSING";
  if (/champions league|youth league/.test(l)) return "LEAGUE_PHASE";
  if (country === "Australia") return "SPLIT_PLAYOFF";
  return "DOUBLE_ROUND_ROBIN";
}

const RIVAL_AGENCIES_SEED: WorldRivalAgencyRecord[] = [
  { id: "rag_gestifute", name: "Gestifute International", region: "EUROPE", reputation: 94, clientCount: 68, tierFocus: "ELITE" },
  { id: "rag_caa_base", name: "CAA Base Sports", region: "EUROPE", reputation: 92, clientCount: 84, tierFocus: "ELITE" },
  { id: "rag_wasserman", name: "Wasserman Football", region: "NORTH_AMERICA", reputation: 91, clientCount: 95, tierFocus: "ELITE" },
  { id: "rag_rogon", name: "ROGON Sports Management", region: "EUROPE", reputation: 86, clientCount: 54, tierFocus: "INTERNATIONAL" },
  { id: "rag_lian", name: "Lian Sports Group", region: "EASTERN_EUROPE", reputation: 82, clientCount: 42, tierFocus: "INTERNATIONAL" },
  { id: "rag_bertolucci", name: "Bertolucci Sports", region: "SOUTH_AMERICA", reputation: 85, clientCount: 46, tierFocus: "INTERNATIONAL" },
  { id: "rag_tackle", name: "Northern Reach Representation", region: "EUROPE", reputation: 62, clientCount: 19, tierFocus: "DOMESTIC" },
  { id: "rag_pacific", name: "Pacific Horizon Football", region: "ASIA", reputation: 67, clientCount: 24, tierFocus: "DOMESTIC" },
  { id: "rag_atlas", name: "Atlas Grassroots Advisory", region: "AFRICA", reputation: 59, clientCount: 17, tierFocus: "GRASSROOTS" },
];

export const FIRST_NAMES_BY_REGION: Record<ScoutRegionFocus, string[]> = {
  EUROPE: [
    "Lucas", "Mateo", "Liam", "Noah", "Hugo", "Callum", "Oliver", "Marc", "Daniel", "Theo", "Julian", "Ruben",
    "Lukas", "Henrik", "Sébastien", "Bastien", "Matteo", "Enrico", "Pau", "Gorka", "Kieran", "Finn", "Mads", "Sander",
    "Rui", "Tiago", "Diogo", "Niels", "Arthur", "Benoît", "Clément", "Damien", "Elias", "Felix", "Gabriel", "Hector",
    "Iker", "Jonas", "Kevin", "Leon", "Maxime", "Nathan", "Oscar", "Patrick", "Quentin", "Romain", "Stefan", "Thomas",
    "Ugo", "Victor", "Willem", "Xavi", "Yannick", "Florian", "Simon", "Adrian", "Ben", "Casper", "Dennis", "Emil",
    "Fabian", "Georg", "Tobias", "Jules", "Lorenzo", "Andrea", "Samuele", "Daniele", "Paolo", "Gonçalo", "Afonso", "Tom",
  ],
  SOUTH_AMERICA: [
    "Gabriel", "Matheus", "Thiago", "Enzo", "Valentín", "Felipe", "Joaquín", "Nicolás", "Rafael", "Cauã",
    "Bautista", "Tomás", "Rodrigo", "Bruno", "Leandro", "Ignacio", "Franco", "Damián", "Agustín", "Luciano",
    "Vinícius", "Gustavo", "Marcelo", "Facundo", "André", "Caio", "Danilo", "Eduardo", "Fábio", "Guilherme",
    "Henrique", "João", "Kaio", "Lucas", "Murilo", "Otávio", "Pedro", "Renan", "Samuel", "Vitor",
    "Alonso", "Benjamín", "Cristián", "Esteban", "Gonzalo", "Hernán", "Javier", "Lautaro", "Matías", "Ramiro",
  ],
  EASTERN_EUROPE: [
    "Luka", "Filip", "Nikola", "Matej", "Jan", "Kacper", "Ivan", "Marko", "Jakub", "Petar",
    "Dawid", "Michał", "Tomasz", "Milan", "Stefan", "Nemanja", "Andrej", "Patrik", "Artem", "Denys",
    "Bogdan", "Viktor", "Oskar", "Martin", "Adam", "Bartosz", "Dario", "Eryk", "Goran", "Hrvoje",
    "Igor", "Josip", "Karol", "Lukasz", "Marek", "Nino", "Ondřej", "Piotr", "Radek", "Szymon",
    "Tibor", "Uroš", "Vladan", "Yaroslav", "Zoran", "Aleksandar", "Dominik", "László", "Miloš", "Róbert",
  ],
  NORTH_AMERICA: [
    "Tyler", "Brandon", "Diego", "Caleb", "Mason", "Sebastián", "Aiden", "Gavin", "Luis", "Carter",
    "Jordan", "Ethan", "Nolan", "Logan", "Owen", "Connor", "Dylan", "Carlos", "Emilio", "Julian",
    "Cameron", "Tristan", "Devon", "Cole", "Austin", "Blake", "Chase", "Derek", "Eli", "Grant",
    "Hunter", "Isaac", "Jackson", "Kyle", "Landon", "Miles", "Nate", "Parker", "Quinn", "Riley",
    "Sam", "Trevor", "Wyatt", "Xavier", "Zach", "Alejandro", "Andrés", "Erick", "Fernando", "Jorge",
  ],
  AFRICA: [
    "Moussa", "Ibrahim", "Youssef", "Amadou", "Koffi", "Cheikh", "Ismaila", "Tariq", "Chidi", "Boubacar",
    "Bakary", "Oumar", "Lamine", "Idrissa", "Samuel", "Kwame", "Tunde", "Kelechi", "Mehdi", "Karim",
    "Sofiane", "Amine", "Salif", "Pape", "Abdou", "Bamba", "Djibril", "Elhadji", "Fousseyni", "Gaston",
    "Hamza", "Issa", "Jibril", "Kouassi", "Mamadou", "Nabil", "Ousmane", "Rachid", "Samba", "Thierno",
    "Umar", "Walid", "Yassine", "Zakaria", "Ayoub", "Bilal", "Femi", "Gideon", "Kofi", "Tosin",
  ],
  ASIA: [
    "Haruto", "Min-jun", "Ren", "Daiki", "Seung-ho", "Khalid", "Salem", "Yuto", "Riku", "Taisei",
    "Kaito", "Sota", "Jae-sung", "Hyeon-woo", "Faisal", "Omar", "Ali", "Nasser", "Kazuki", "Shota",
    "Daisuke", "Jin-woo", "Yuki", "Tarek", "Akira", "Bo", "Chen", "Fahad", "Genki", "Hao",
    "Ibrahim", "Jun", "Kenji", "Lei", "Majed", "Naoki", "Rami", "Ryo", "Satoshi", "Takumi",
    "Wataru", "Wei", "Yassir", "Zaid", "Dong-hyuk", "Sung-min", "Jae-ho", "Hamad", "Bader", "Saud",
  ],
};

export const WOMEN_FIRST_NAMES: string[] = [
  "Emma", "Clara", "Sofia", "Maya", "Elena", "Hannah", "Inés", "Camille", "Lina", "Nora", "Freya", "Lucía",
  "Amina", "Yuna", "Olivia", "Leonie", "Paula", "Mina", "Sara", "Chloé", "Amélie", "Giulia", "Klara", "Tessa",
  "Nadia", "Zoe", "Berta", "Maren", "Sanne", "Eva", "Alice", "Beatriz", "Carla", "Diana", "Elisa", "Fiona",
  "Grace", "Helena", "Irene", "Julia", "Kate", "Laura", "Marta", "Noemi", "Olga", "Petra", "Rachel", "Silvia",
  "Teresa", "Valeria", "Wanda", "Yara", "Aitana", "Bruna", "Celia", "Daphne", "Erika", "Federica", "Gemma", "Hana",
  "Isabella", "Jade", "Katia", "Lea", "Mireia", "Nuria", "Ona", "Patri", "Rosa", "Sonia",
];

export const LAST_NAMES_BY_REGION: Record<ScoutRegionFocus, string[]> = {
  EUROPE: [
    "Silva", "Carter", "Morales", "Keller", "Bennett", "Costa", "Schmidt", "Taylor", "Moreau", "Rossi", "Jensen", "Hughes",
    "Bauer", "Fischer", "Weber", "Richter", "Dubois", "Laurent", "Lefèvre", "Mercier", "Romano", "Conti", "Esposito", "Ricci",
    "Ruiz", "Navarro", "Serrano", "Ferreira", "Wagner", "Becker", "Hoffmann", "Schäfer", "Klein", "Wolf", "Schröder", "Neumann",
    "Bernard", "Petit", "Robert", "Richard", "Durand", "Leroy", "Roux", "Vincent", "Fournier", "Girard", "Bonnet", "Dupont",
    "Gallo", "Ferrari", "Russo", "Bianchi", "Lombardi", "Barbieri", "Moretti", "Greco", "García", "Fernández", "López", "Martínez",
    "Sánchez", "Pérez", "Gómez", "Díaz", "Wright", "Thompson", "Walker", "Hall", "Clarke", "Evans", "Edwards", "Collins",
  ],
  SOUTH_AMERICA: [
    "Oliveira", "Pereyra", "Ferreira", "Fernández", "Almeida", "Gómez", "Cardozo", "Rojas", "Mendes", "Sosa",
    "Acosta", "Cabrera", "Benítez", "Domínguez", "Barbosa", "Teixeira", "Araújo", "Medina", "Vega", "Paredes",
    "Castro", "Ortiz", "Herrera", "Salazar", "Ribeiro", "Carvalho", "Souza", "Lima", "Gomes", "Martins",
    "Rocha", "Cavalcanti", "Dias", "Nunes", "Moreira", "Correia", "Ramírez", "Vargas", "Molina", "Aguilar",
    "Suárez", "Delgado", "Ríos", "Flores", "Giménez", "Peña", "Campos", "Arias", "Escobar", "Montes",
  ],
  EASTERN_EUROPE: [
    "Kovacic", "Novak", "Kowalski", "Petrovic", "Horvat", "Dvorak", "Ilic", "Zieliński", "Stojanovic", "Babic",
    "Nowak", "Wójcik", "Kamiński", "Lewandowski", "Jovanovic", "Markovic", "Popovic", "Kralj", "Vesely", "Svoboda",
    "Kovalenko", "Melnyk", "Shevchuk", "Bielik", "Wiśniewski", "Dąbrowski", "Kozłowski", "Mazur", "Krawczyk", "Piotrowski",
    "Kučera", "Procházka", "Němec", "Pokorný", "Nikolić", "Đorđević", "Stanković", "Matić", "Knežević", "Božić",
    "Tóth", "Nagy", "Varga", "Szabó", "Popescu", "Ionescu", "Georgiev", "Dimitrov", "Bondarenko", "Tkachenko",
  ],
  NORTH_AMERICA: [
    "Reynolds", "Vargas", "Brooks", "Castillo", "Sullivan", "Chávez", "Ramírez", "Hayes", "Gutiérrez", "Foster",
    "Parker", "Bennett", "Collins", "Stewart", "Mendoza", "Flores", "Cruz", "Rivera", "Morgan", "Reed",
    "Price", "Howard", "Ward", "Torres", "Adams", "Baker", "Barnes", "Bell", "Butler", "Campbell",
    "Cooper", "Cox", "Gray", "Green", "Griffin", "Harris", "Henderson", "Hill", "Hughes", "Kelly",
    "King", "Long", "Mitchell", "Morris", "Murphy", "Nelson", "Perry", "Powell", "Rogers", "Ross",
  ],
  AFRICA: [
    "Diallo", "Traoré", "Konaté", "Okafor", "Benali", "Mensah", "Ndiaye", "Coulibaly", "Ouattara", "Kouyaté",
    "Camara", "Touré", "Cissé", "Sarr", "Diouf", "Bamba", "Fofana", "Bello", "Eze", "Chukwu",
    "Amrani", "Ziani", "Bouchra", "Keita", "Sylla", "Cissoko", "Barry", "Gueye", "Seck", "Fall",
    "Kone", "Doucouré", "Sangaré", "Sanogo", "Diarra", "Kamara", "Mendy", "Gomis", "Nana", "Osei",
    "Balogun", "Nwosu", "Boateng", "Appiah", "Owusu", "Asante", "Toure", "Belkacem", "Brahimi", "Bensebaini",
  ],
  ASIA: [
    "Tanaka", "Kim", "Sato", "Park", "Watanabe", "Al-Mansoor", "Takahashi", "Choi", "Kobayashi", "Nakamura",
    "Yamamoto", "Ito", "Suzuki", "Yoshida", "Jung", "Kang", "Cho", "Al-Harbi", "Al-Qahtani", "Al-Dosari",
    "Hasegawa", "Saito", "Shimizu", "Kwon", "Matsumoto", "Inoue", "Kimura", "Hayashi", "Sasaki", "Yamazaki",
    "Mori", "Abe", "Ikeda", "Hashimoto", "Yamada", "Ishikawa", "Maeda", "Fujita", "Okada", "Goto",
    "Al-Shehri", "Al-Ghamdi", "Al-Otaibi", "Al-Zahrani", "Al-Shammari", "Lee", "Yoon", "Han", "Shin", "Lim",
  ],
};

const FORMATIONS: ClubRecruitmentProfile["formation"][] = [
  "4-3-3",
  "4-2-3-1",
  "3-5-2",
  "4-4-2",
  "3-4-3",
  "4-1-4-1",
  "5-3-2",
];

const TACTICAL_STYLES: string[] = [
  "High-Press Vertical",
  "Possession Control",
  "Compact Counter-Attack",
  "Wing Overload",
  "Balanced Pragmatic",
];

function inferSecondaryPositions(pos: string): string[] {
  switch (pos) {
    case "ST":
      return ["CF", "LW"];
    case "LW":
      return ["RW", "LM"];
    case "RW":
      return ["LW", "RM"];
    case "CAM":
      return ["CM", "LW"];
    case "CM":
      return ["CDM", "CAM"];
    case "CDM":
      return ["CM", "CB"];
    case "LB":
      return ["LWB", "CB"];
    case "RB":
      return ["RWB", "CB"];
    case "CB":
      return ["CDM"];
    default:
      return [];
  }
}

function deriveRepresentation(
  ovr: number,
  age: number,
  divisionLevel: number,
  seedKey: string,
): { status: CanonicalRepresentationStatus; agencyName?: string; yearsLeft: number } {
  const h = hashCanonicalSeed(seedKey);
  const roll = h % 100;
  const unrepChance =
    divisionLevel >= 4
      ? 72
      : divisionLevel === 3
        ? 58
        : age <= 18
          ? 64
          : ovr <= 70
            ? 52
            : ovr <= 76
              ? 34
              : 14;
  if (roll < unrepChance) {
    return { status: "UNREPRESENTED", yearsLeft: 0 };
  }
  const expChance = ovr >= 80 ? 18 : 28;
  const agency = RIVAL_AGENCIES_SEED[h % RIVAL_AGENCIES_SEED.length].name;
  if (roll < unrepChance + expChance) {
    return { status: "EXPIRING_AGENCY", agencyName: agency, yearsLeft: 1 };
  }
  if (ovr >= 80) {
    const elite = RIVAL_AGENCIES_SEED.filter((r) => r.tierFocus === "ELITE" || r.tierFocus === "INTERNATIONAL");
    return {
      status: "MAJOR_AGENCY",
      agencyName: elite[h % elite.length].name,
      yearsLeft: 2 + (h % 2),
    };
  }
  return { status: "SMALL_AGENCY", agencyName: agency, yearsLeft: 2 };
}

function buildGeneratedFillerPlayer(
  club: CanonicalClub,
  position: string,
  role: "STARTER" | "ROTATION" | "ACADEMY",
  seasonYear: number,
  usedKeys: Set<string>,
  slotIndex: number,
  existingPlayersMap?: Record<string, CanonicalPlayer>,
  nameCursors?: Map<string, number>,
): CanonicalPlayer {
  const seed = `${club.name}_${position}_${slotIndex}_${seasonYear}`;
  const h = hashCanonicalSeed(seed);
  const firstPool = club.gender === "WOMEN" ? WOMEN_FIRST_NAMES : FIRST_NAMES_BY_REGION[club.region] || FIRST_NAMES_BY_REGION.EUROPE;
  const lastPool = LAST_NAMES_BY_REGION[club.region] || LAST_NAMES_BY_REGION.EUROPE;
  const middleInitials = "ABCDEFGHJKLMNPRSTV";

  // Realistic OVR caps for generated squad fillers so mid-table clubs never spawn 85–87 OVR clones
  const maxStarterOvr =
    club.divisionLevel >= 8 ? 64 : club.divisionLevel >= 3 ? 68 : club.divisionLevel === 2 ? 74 : 79;
  const maxRotOvr =
    club.divisionLevel >= 8 ? 61 : club.divisionLevel >= 3 ? 65 : club.divisionLevel === 2 ? 71 : 75;
  const maxAcadOvr =
    club.divisionLevel >= 8 ? 58 : club.divisionLevel >= 3 ? 62 : club.divisionLevel === 2 ? 67 : 70;
  const baseTargetOvr = clamp(Math.round(46 + club.reputation * 0.34), 46, maxStarterOvr - 1);
  const ovr =
    role === "STARTER"
      ? clamp(baseTargetOvr + ((h % 5) - 2), 46, maxStarterOvr)
      : role === "ROTATION"
        ? clamp(baseTargetOvr - 4 + (h % 4), 45, maxRotOvr)
        : clamp(baseTargetOvr - 9 + (h % 5), 44, maxAcadOvr);
  const age =
    role === "ACADEMY"
      ? 16 + (h % 4)
      : role === "ROTATION"
        ? 20 + (h % 10)
        : 21 + (h % 11);
  const birthYear = seasonYear - age;
  const potential =
    role === "ACADEMY"
      ? clamp(ovr + 8 + (h % 10), ovr + 3, Math.min(82, maxStarterOvr + 4))
      : clamp(ovr + (age <= 23 ? 4 + (h % 5) : 1), ovr, Math.min(82, maxStarterOvr + 3));

  const fnLen = firstPool.length;
  const lnLen = lastPool.length;
  const plainCount = fnLen * lnLen;
  const midLen = middleInitials.length;
  const midCount = plainCount * midLen;
  const cursorKey = `${club.region}_${club.gender}`;
  let cursor = nameCursors ? nameCursors.get(cursorKey) ?? 0 : h % plainCount;
  // Choose a step coprime to plainCount (use +1 or small prime that guarantees visiting every slot once)
  const offset = hashCanonicalSeed(cursorKey) % plainCount;
  let name = `${firstPool[h % fnLen]} ${lastPool[(h >> 5) % lnLen]}`;
  let id = makeCanonicalPlayerId(name, birthYear, club.gender);
  let foundUnique = false;

  for (let step = 0; step < 5000; step++) {
    const attempt = cursor + step;
    if (attempt < plainCount) {
      // Prime stride 173 is coprime to all region pool sizes (72, 70, 50), giving a fast O(1) bijection with varied first & last names
      const idx = (attempt * 173 + offset) % plainCount;
      const fn = firstPool[idx % fnLen];
      const ln1 = lastPool[Math.floor(idx / fnLen) % lnLen];
      name = `${fn} ${ln1}`;
    } else if (attempt < plainCount + midCount) {
      const sub = attempt - plainCount;
      const idx = (sub + offset) % midCount;
      const fn = firstPool[idx % fnLen];
      const mid = middleInitials[Math.floor(idx / fnLen) % midLen];
      const ln1 = lastPool[Math.floor(idx / (fnLen * midLen)) % lnLen];
      name = `${fn} ${mid}. ${ln1}`;
    } else {
      const sub = attempt - plainCount - midCount;
      const fn = firstPool[(sub + offset) % fnLen];
      const ln1 = lastPool[(Math.floor(sub / fnLen) + offset) % lnLen];
      const ln2 = lastPool[(Math.floor(sub / plainCount) + 1 + offset) % lnLen];
      name = ln1 === ln2 ? `${fn} ${middleInitials[sub % midLen]}. ${ln1}` : `${fn} ${ln1}-${ln2}`;
    }
    const k = `${normalizeCanonicalNameKey(name)}_${club.gender}`;
    if (!usedKeys.has(k)) {
      id = makeCanonicalPlayerId(name, birthYear, club.gender);
      if (!existingPlayersMap || !existingPlayersMap[id]) {
        usedKeys.add(k);
        if (nameCursors) nameCursors.set(cursorKey, attempt + 1);
        foundUnique = true;
        break;
      }
    }
  }
  if (!foundUnique) {
    let suffix = 2;
    while (true) {
      const candidate = `${firstPool[h % fnLen]} ${lastPool[(h >> 5) % lnLen]} ${suffix}`;
      const k = `${normalizeCanonicalNameKey(candidate)}_${club.gender}`;
      if (!usedKeys.has(k)) {
        id = makeCanonicalPlayerId(candidate, birthYear, club.gender);
        name = candidate;
        usedKeys.add(k);
        break;
      }
      suffix++;
    }
  }
  const personalityPool: ScoutWorldPlayer["personality"][] = [
    "Professional",
    "Ambitious",
    "Leader",
    "Maverick",
    "Loyalist",
    "Showboat",
  ];
  const personality = personalityPool[h % personalityPool.length];
  const playingStyle =
    position === "GK"
      ? "Commanding Area Keeper"
      : position === "CB"
        ? "Front-Foot Stopper"
        : position === "ST"
          ? "Mobile Channel Striker"
          : "Two-Way Tactical Operator";
  const attrs = buildAttributesForPlayer(ovr, position, playingStyle, age, 178 + (h % 12), personality, id);
  const rawValM =
    club.gender === "WOMEN"
      ? Number(clamp(0.05 + (ovr - 62) * 0.025, 0.04, 0.95).toFixed(2))
      : Number(
          clamp(
            ovr >= 78 ? 8 + (ovr - 78) * 3.8 : ovr >= 68 ? 1.1 + (ovr - 68) * 0.65 : 0.12 + (ovr - 48) * 0.05,
            0.08,
            45,
          ).toFixed(2),
        );
  const wageK =
    club.gender === "WOMEN"
      ? Number(clamp(0.6 + (ovr - 62) * 0.28, 0.5, 10).toFixed(1))
      : Math.max(1, Math.round(rawValM * 1.45 + (club.divisionLevel === 1 ? 6 : 1.5)));
  const contractYearsLeft = 1 + (h % 4);
  const repInfo = deriveRepresentation(ovr, age, club.divisionLevel, id);

  return {
    id,
    dedupeKey: `${normalizeCanonicalNameKey(name)}_${birthYear}_${club.gender}`,
    name,
    birthYear,
    age,
    nationality: club.country,
    position,
    secondaryPositions: inferSecondaryPositions(position),
    gender: club.gender,
    clubId: club.id,
    clubName: club.name,
    leagueId: club.leagueId,
    league: club.league,
    country: club.country,
    region: club.region,
    divisionLevel: club.divisionLevel,
    isFreeAgent: false,
    previousClubs: [],
    ovr,
    potential,
    attributes: attrs,
    playingStyle,
    personality,
    characteristics: derivePlayerCharacteristics(position, attrs, playingStyle, personality, 179),
    height: club.gender === "WOMEN" ? 166 + (h % 14) : 175 + (h % 18),
    preferredFoot: h % 5 === 0 ? "Left" : "Right",
    marketValueM: rawValM,
    weeklyWageK: wageK,
    contractYearsLeft,
    contractExpiresYear: seasonYear + contractYearsLeft,
    transferStatus: contractYearsLeft <= 1 ? "EXPIRING" : role === "ACADEMY" ? "LOAN_LISTED" : "UNTROUBLED",
    morale: 68 + (h % 18),
    representationStatus: repInfo.status,
    currentAgencyName: repInfo.agencyName,
    agencyContractYearsLeft: repInfo.yearsLeft,
    injuryStatus: { injured: false, weeksRemaining: 0 },
    injuryHistory: [],
    careerAppearances: Math.max(0, (age - 18) * 22 + (h % 15)),
    careerGoals: position === "ST" ? Math.max(0, (age - 18) * 7) : Math.max(0, (age - 18) * 2),
    careerAssists: Math.max(0, (age - 18) * 3),
    seasonApps: 0,
    seasonGoals: 0,
    seasonAssists: 0,
    seasonCleanSheets: 0,
    seasonMinutes: 0,
    seasonXG: 0,
    seasonXA: 0,
    seasonShots: 0,
    seasonKeyPasses: 0,
    seasonTackles: 0,
    seasonInterceptions: 0,
    seasonDribbles: 0,
    seasonPassAccuracy: 0,
    seasonDuelsWonPct: 0,
    avgMatchRating: Number(clamp(6.45 + (ovr - 65) * 0.028, 6.0, 7.6).toFixed(2)),
    form: Number(clamp(6.45 + (ovr - 65) * 0.028, 6.0, 7.6).toFixed(2)),
    recentMatchLog: [],
    developmentHistory: [],
    transferHistory: [],
    nationalTeam: {
      nation: club.country,
      caps: ovr >= 77 ? 2 + (h % 14) : 0,
      goals: 0,
      youthCaps: age <= 21 && potential >= 79 ? 4 + (h % 8) : 0,
      callUpStatus: ovr >= 78 ? "SQUAD_ROTATION" : age <= 20 && potential >= 78 ? "YOUTH_NT" : "NONE",
    },
    hiddenConsistency: 50 + (h % 38),
    hiddenBigMatch: 48 + (h % 40),
    hiddenInjuryProneness: 18 + (h % 46),
    isGenerated: true,
    intakeYear: role === "ACADEMY" ? seasonYear : undefined,
    provenance: {
      source: "World Squad Completion Engine",
      lastVerifiedDate: `${seasonYear}-09-01`,
      completenessPct: 72,
      verificationStatus: "SIMULATED",
      notes: "Generated squad depth player to ensure complete matchday & competition rosters.",
    },
  };
}

// ============================================================================
// BUILD CANONICAL GLOBAL DATABASE SNAPSHOT (UNIFIED SINGLE SOURCE OF TRUTH)
// ============================================================================

export function buildCanonicalGlobalDatabase(
  seasonYear = 2026,
  options?: {
    universeId?: string;
    startDate?: ScoutDate;
    includeSquadCompletion?: boolean;
  },
): SharedWorldSnapshot {
  const startDate: ScoutDate = options?.startDate || { year: seasonYear, month: 9, day: 1 };
  const universeId = options?.universeId || "global_shared_v1";
  const includeSquadCompletion = options?.includeSquadCompletion ?? true;

  const clubsById: Record<string, CanonicalClub> = {};
  const clubIdByNameKey: Record<string, string> = {};
  const competitionsById: Record<string, CanonicalCompetition> = {};
  const playersById: Record<string, CanonicalPlayer> = {};
  const playerIdByDedupeKey: Record<string, string> = {};
  const playerByNameLoose = new Map<string, string>();

  const globalClubMetaMap = new Map(
    GLOBAL_CLUB_PROFILES_DATABASE.map((c) => [normalizeCanonicalNameKey(c.clubName), c]),
  );

  const registerClub = (args: {
    name: string;
    league: string;
    country?: string;
    region?: ScoutRegionFocus;
    divisionLevel?: number;
    reputation?: number;
    gender?: WorldGenderScope;
    provenance: DataProvenance;
    allowLeagueMove?: boolean;
    ignoreExplicitDivisionLevel?: boolean;
  }): CanonicalClub => {
    const rawName = (args.name || "").trim();
    const gender = args.gender || inferGenderFromLeagueOrClub(args.league, rawName);
    const cleanName = resolveCanonicalClubName(rawName, gender);
    const nameKey = `${normalizeCanonicalNameKey(cleanName)}_${gender}`;
    const canonLeague = canonicalizeScheduleLeague(args.league || "Domestic Division");
    const targetCompId = makeCanonicalCompetitionId(canonLeague, gender);

    const existingId = clubIdByNameKey[nameKey];
    if (existingId && clubsById[existingId]) {
      const cur = clubsById[existingId];
      let financesDirty = false;
      if (args.reputation && args.reputation > cur.reputation) {
        cur.reputation = clamp(args.reputation, 40, 96);
        financesDirty = true;
      }
      if (args.allowLeagueMove && targetCompId !== cur.leagueId && canonLeague !== "Domestic Division") {
        // Ensure target competition exists
        if (!competitionsById[targetCompId]) {
          const targetCountry = args.country || getCountryForLeague(canonLeague) || cur.country;
          const targetRegion = args.region || inferRegionFromCountryAndLeague(targetCountry, canonLeague);
          const targetDiv = isYouthLeagueName(canonLeague)
            ? 8
            : inferDivisionLevel(canonLeague, cleanName) || getLeagueTier(canonLeague) || cur.divisionLevel;
          competitionsById[targetCompId] = {
            id: targetCompId,
            name: canonLeague,
            country: targetCountry,
            region: targetRegion,
            divisionLevel: targetDiv,
            gender,
            format: inferCompetitionFormat(canonLeague, targetCountry),
            calendarYearSeason:
              /mls|nwsl|brasileir|série|argentin|j1|j2|j3|k league|chinese|eliteserien|allsvenskan/i.test(
                canonLeague,
              ),
            promotionSpots: targetDiv > 1 && targetDiv < 8 ? 2 : 0,
            playoffSpots: targetDiv > 1 && targetDiv < 8 ? 2 : 0,
            relegationSpots: targetDiv < 8 ? 3 : 0,
            continentalSpots: targetDiv === 1 ? 4 : 0,
            isYouth: targetDiv >= 8 || isYouthLeagueName(canonLeague),
            isOfficialSchedule: false,
            clubIds: [],
            historicalChampions: [],
            provenance: args.provenance,
          };
        }
        const oldComp = competitionsById[cur.leagueId];
        if (oldComp) {
          oldComp.clubIds = oldComp.clubIds.filter((cid) => cid !== cur.id);
        }
        const newComp = competitionsById[targetCompId];
        if (!newComp.clubIds.includes(cur.id)) {
          newComp.clubIds.push(cur.id);
        }
        cur.leagueId = targetCompId;
        cur.league = newComp.name;
        cur.divisionLevel = newComp.divisionLevel;
        financesDirty = true;
      }
      if (financesDirty) {
        const fin = computeClubFinances(cur.reputation, cur.divisionLevel, cur.gender);
        cur.transferBudgetM = fin.transferBudgetM;
        cur.wageBudgetK = fin.wageBudgetK;
        cur.wageBillK = Math.round(fin.wageBudgetK * 0.72);
        cur.financialHealth = fin.financialHealth;
        cur.ambitionLevel = clamp(cur.reputation + (cur.divisionLevel === 1 ? 6 : 2), 40, 98);
      }
      if (cur.provenance.verificationStatus !== "VERIFIED_REAL" && args.provenance.verificationStatus === "VERIFIED_REAL") {
        cur.provenance = args.provenance;
      }
      return cur;
    }

    const country = args.country || getCountryForLeague(canonLeague) || "International";
    const region = args.region || inferRegionFromCountryAndLeague(country, canonLeague);
    const existingComp = competitionsById[targetCompId];
    const divisionLevel = isYouthLeagueName(canonLeague)
      ? 8
      : existingComp
        ? existingComp.divisionLevel
        : args.ignoreExplicitDivisionLevel
          ? inferDivisionLevel(canonLeague, cleanName) || getLeagueTier(canonLeague) || 1
          : args.divisionLevel || inferDivisionLevel(canonLeague, cleanName) || getLeagueTier(canonLeague) || 1;
    const rep = clamp(args.reputation ?? Math.max(52, 82 - divisionLevel * 7), 40, 96);
    const id = makeCanonicalClubId(cleanName, gender);
    const gMeta = globalClubMetaMap.get(normalizeCanonicalNameKey(cleanName));
    const h = hashCanonicalSeed(id);

    const { transferBudgetM, wageBudgetK, financialHealth } = computeClubFinances(rep, divisionLevel, gender);

    const managerFirst = FIRST_NAMES_BY_REGION[region]?.[h % 10] || "Marco";
    const managerLast = LAST_NAMES_BY_REGION[region]?.[(h >> 4) % 10] || "Rossi";

    const club: CanonicalClub = {
      id,
      dedupeKey: nameKey,
      name: cleanName,
      shortName: cleanName.slice(0, 14),
      country,
      leagueId: targetCompId,
      league: canonLeague,
      region,
      divisionLevel,
      gender,
      reputation: rep,
      managerName: `${managerFirst} ${managerLast}`,
      sportingDirector:
        (typeof gMeta?.sportingDirector === "string"
          ? gMeta.sportingDirector
          : gMeta?.sportingDirector?.name) ||
        `${FIRST_NAMES_BY_REGION[region]?.[(h + 2) % 10] || "David"} ${LAST_NAMES_BY_REGION[region]?.[(h + 3) % 10] || "Keller"}`,
      headOfRecruitment: `${FIRST_NAMES_BY_REGION[region]?.[(h + 4) % 10] || "Tomas"} ${LAST_NAMES_BY_REGION[region]?.[(h + 5) % 10] || "Weber"}`,
      formation: FORMATIONS[h % FORMATIONS.length],
      tacticalIdentity: TACTICAL_STYLES[(h >> 3) % TACTICAL_STYLES.length],
      pressingIntensity: divisionLevel <= 2 && h % 3 === 0 ? "High" : h % 2 === 0 ? "Medium" : "Low",
      buildUpPreference: rep >= 78 ? "Short Passing" : h % 2 === 0 ? "Direct Vertical" : "Balanced",
      transferBudgetM,
      wageBudgetK,
      wageBillK: Math.round(wageBudgetK * 0.72),
      financialHealth,
      recruitmentPhilosophy: gMeta
        ? rep >= 85
          ? "GALACTICO_WIN_NOW"
          : "YOUTH_DEVELOPMENT"
        : divisionLevel >= 3
          ? "DATA_VALUE_HUNTER"
          : rep >= 83
            ? "GALACTICO_WIN_NOW"
            : "YOUTH_DEVELOPMENT",
      ambitionLevel: clamp(rep + (divisionLevel === 1 ? 6 : 2), 40, 98),
      youthAcademyRating: gMeta?.academy?.rating ?? clamp(rep - 4 + (h % 10), 42, 95),
      boardPressure: "CALM",
      seasonObjectives:
        gMeta?.leagueObjectives ||
        (divisionLevel === 1 && rep >= 84
          ? `Title Contention & Continental Qualification`
          : divisionLevel > 1 && rep >= 68
            ? `Promotion Playoff Push (${canonLeague})`
            : `Consolidate ${canonLeague} Status`),
      squadPlayerIds: [],
      weakPositions: [],
      priorityNeeds: [],
      expiringContractsCount: 0,
      injuredStartersCount: 0,
      avgSquadAge: 24.5,
      avgSquadOvr: getLeagueAndClubStandard(
        { name: cleanName, league: canonLeague, tier: divisionLevel, reputation: rep },
        2026
      ).clubExpectedOvr,
      historicalSeasons: [],
      provenance: args.provenance,
    };

    clubsById[id] = club;
    clubIdByNameKey[nameKey] = id;

    // Ensure competition record exists
    const compId = club.leagueId;
    if (!competitionsById[compId]) {
      competitionsById[compId] = {
        id: compId,
        name: canonLeague,
        country,
        region,
        divisionLevel,
        gender,
        format: inferCompetitionFormat(canonLeague, country),
        calendarYearSeason:
          /mls|nwsl|brasileir|série|argentin|j1|j2|j3|k league|chinese|eliteserien|allsvenskan/i.test(
            canonLeague,
          ),
        promotionSpots: divisionLevel > 1 && divisionLevel < 8 ? 2 : 0,
        playoffSpots: divisionLevel > 1 && divisionLevel < 8 ? 2 : 0,
        relegationSpots: divisionLevel < 8 ? 3 : 0,
        continentalSpots: divisionLevel === 1 ? 4 : 0,
        isYouth: divisionLevel >= 8 || isYouthLeagueName(canonLeague),
        isOfficialSchedule: false,
        clubIds: [],
        historicalChampions: [],
        provenance: {
          source: "World Pyramid Registry",
          lastVerifiedDate: `${seasonYear}-09-01`,
          completenessPct: 85,
          verificationStatus: "VERIFIED_REAL",
          notes: "Season fixture dates are deterministically generated, not official real-world kickoff calendars.",
        },
      };
    }
    if (!competitionsById[compId].clubIds.includes(id)) {
      competitionsById[compId].clubIds.push(id);
    }

    return club;
  };

  // 1) Register all pyramid divisions (respecting each division's own gender scope!)
  for (const div of REAL_WORLD_PYRAMID_DIVISIONS) {
    const gender: WorldGenderScope = div.gender || "MEN";
    if (gender === "WOMEN") continue; // Registered cleanly in step 2 with women's provenance
    const compId = makeCanonicalCompetitionId(div.league, gender);
    competitionsById[compId] = {
      id: compId,
      name: div.league,
      country: div.country,
      region: div.region,
      divisionLevel: div.divisionLevel,
      gender,
      format: inferCompetitionFormat(div.league, div.country),
      calendarYearSeason: div.calendarYearSeason,
      promotionSpots: div.promotionSpots,
      playoffSpots: div.playoffSpots,
      relegationSpots: div.relegationSpots,
      continentalSpots: div.continentalSpots,
      isYouth: Boolean(div.isYouth || div.divisionLevel >= 8),
      isOfficialSchedule: false,
      clubIds: [],
      historicalChampions: [],
      provenance: {
        source: "LeagueScheduleEngine Pyramid Registry",
        lastVerifiedDate: `${seasonYear}-09-01`,
        completenessPct: 90,
        verificationStatus: "VERIFIED_REAL",
        notes: "Real clubs & pyramid structure; generated round-robin fixture calendar.",
      },
    };
    for (const c of div.clubs) {
      registerClub({
        name: c.name,
        league: div.league,
        country: div.country,
        region: div.region,
        divisionLevel: div.divisionLevel,
        reputation: c.rep,
        gender,
        provenance: {
          source: "LeagueScheduleEngine Pyramid Registry",
          lastVerifiedDate: `${seasonYear}-09-01`,
          completenessPct: 90,
          verificationStatus: "VERIFIED_REAL",
        },
      });
    }
  }

  // 2) Register Women's Top Competitions & Clubs (Strictly isolated WOMEN gender scope)
  for (const wDiv of WOMEN_TOP_COMPETITIONS) {
    const compId = makeCanonicalCompetitionId(wDiv.league, "WOMEN");
    competitionsById[compId] = {
      id: compId,
      name: wDiv.league,
      country: wDiv.country,
      region: wDiv.region,
      divisionLevel: wDiv.divisionLevel,
      gender: "WOMEN",
      format: inferCompetitionFormat(wDiv.league, wDiv.country),
      calendarYearSeason: wDiv.calendarYearSeason,
      promotionSpots: wDiv.promotionSpots,
      playoffSpots: 0,
      relegationSpots: wDiv.relegationSpots,
      continentalSpots: wDiv.continentalSpots,
      isYouth: false,
      isOfficialSchedule: false,
      clubIds: [],
      historicalChampions: [],
      provenance: {
        source: "Women's Football Top Competitions Registry",
        lastVerifiedDate: `${seasonYear}-09-01`,
        completenessPct: 88,
        verificationStatus: "VERIFIED_REAL",
        notes: "Verified top-tier women's leagues; generated seasonal fixture schedule.",
      },
    };
    for (const wc of wDiv.clubs) {
      registerClub({
        name: wc.name,
        league: wDiv.league,
        country: wDiv.country,
        region: wDiv.region,
        divisionLevel: wDiv.divisionLevel,
        reputation: wc.rep,
        gender: "WOMEN",
        provenance: {
          source: "Women's Football Top Competitions Registry",
          lastVerifiedDate: `${seasonYear}-09-01`,
          completenessPct: 88,
          verificationStatus: "VERIFIED_REAL",
        },
      });
    }
  }

  // 3) Register all clubs from canonical CLUBS DB (authoritative 2025/26 promotion/relegation)
  for (const c of CLUBS) {
    registerClub({
      name: c.name,
      league: c.league,
      country: c.country,
      reputation: c.reputation,
      gender: inferGenderFromLeagueOrClub(c.league, c.name),
      allowLeagueMove: true,
      ignoreExplicitDivisionLevel: true,
      provenance: {
        source: "Core Football Legacy Club DB (db.ts)",
        lastVerifiedDate: `${seasonYear}-09-01`,
        completenessPct: 92,
        verificationStatus: "VERIFIED_REAL",
      },
    });
  }

  // Ensure Emerging UAE Pro League has a full minimum roster of real clubs alongside Al Ain
  const uaeSeedClubs = [
    { name: "Al Ain", rep: 76 },
    { name: "Shabab Al Ahli", rep: 75 },
    { name: "Al Wasl", rep: 74 },
    { name: "Sharjah FC", rep: 73 },
    { name: "Al Wahda", rep: 72 },
    { name: "Al Jazira", rep: 72 },
    { name: "Al Nasr Dubai", rep: 70 },
    { name: "Baniyas", rep: 68 },
  ];
  for (const u of uaeSeedClubs) {
    registerClub({
      name: u.name,
      league: "UAE Pro League",
      country: "United Arab Emirates",
      region: "ASIA",
      divisionLevel: 1,
      reputation: u.rep,
      gender: "MEN",
      provenance: {
        source: "Emerging Global Markets Registry",
        lastVerifiedDate: `${seasonYear}-09-01`,
        completenessPct: 86,
        verificationStatus: "VERIFIED_REAL",
      },
    });
  }

  // Ensure a canonical Free Agents virtual pool exists per gender for clean indexing
  const freeAgentClubMen = registerClub({
    name: "Free Agent",
    league: "Free Agency Pool",
    country: "International",
    region: "EUROPE",
    divisionLevel: 1,
    reputation: 50,
    gender: "MEN",
    provenance: {
      source: "Global Free Agency Registry",
      lastVerifiedDate: `${seasonYear}-09-01`,
      completenessPct: 100,
      verificationStatus: "VERIFIED_REAL",
    },
  });

  // 4) Ingest & deduplicate ALL real player datasets cleanly
  const usedPlayerDedupeKeys = new Set<string>();

  const registerRealPlayer = (args: {
    name: string;
    nationality: string;
    birthYear: number;
    position: string;
    club: string;
    league: string;
    country?: string;
    region?: ScoutRegionFocus;
    divisionLevel?: number;
    gender?: WorldGenderScope;
    ovr: number;
    potential: number;
    marketValueM: number;
    weeklyWageK: number;
    contractYearsLeft: number;
    height?: number;
    preferredFoot?: "Right" | "Left" | "Both";
    playingStyle?: string;
    personality?: ScoutWorldPlayer["personality"];
    recentHonors?: string;
    attributes?: Partial<ScoutWorldPlayer["trueAttributes"]>;
    nationalTeamCaps?: number;
    nationalTeamGoals?: number;
    isFreeAgent?: boolean;
    provenance: DataProvenance;
  }) => {
    const cleanName = (args.name || "").trim();
    if (!cleanName) return;
    const gender: WorldGenderScope = args.gender || inferGenderFromLeagueOrClub(args.league, args.club);
    const normName = normalizeCanonicalNameKey(cleanName);
    const dedupeKey = `${normName}_${args.birthYear}_${gender}`;
    const looseKey = `${normName}_${gender}`;

    // Skip duplicate if exact player already ingested (upgrade provenance/Wikipedia stats if needed)
    const existingId = playerIdByDedupeKey[dedupeKey] || playerByNameLoose.get(looseKey);
    if (existingId && playersById[existingId]) {
      const existing = playersById[existingId];
      if (
        existing.provenance.verificationStatus !== "VERIFIED_REAL" &&
        args.provenance.verificationStatus === "VERIFIED_REAL"
      ) {
        existing.provenance = args.provenance;
      }
      if (args.recentHonors && !existing.recentHonors) {
        existing.recentHonors = args.recentHonors;
      }
      return;
    }

    const isFree =
      Boolean(args.isFreeAgent) ||
      /free agent|unattached|without club/i.test(args.club || "");
    const age = clamp(seasonYear - args.birthYear, 15, 45);
    const club = isFree
      ? freeAgentClubMen
      : registerClub({
          name: args.club || "Regional FC",
          league: args.league || "Domestic Division",
          country: args.country || getCountryForLeague(args.league || "") || args.nationality,
          region: args.region,
          divisionLevel: args.divisionLevel,
          reputation: clamp(args.ovr + 4, 48, 95),
          gender,
          allowLeagueMove: false,
          ignoreExplicitDivisionLevel: true,
          provenance: args.provenance,
        });

    const id = makeCanonicalPlayerId(cleanName, args.birthYear, gender);
    const h = hashCanonicalSeed(id);
    const wiki = REAL_LIFE_WIKIPEDIA_DB[cleanName];
    const playingStyle = args.playingStyle || "Complete Tactical Operator";
    const personality = args.personality || "Professional";
    const builtAttrs = buildAttributesForPlayer(
      args.ovr,
      args.position,
      playingStyle,
      age,
      args.height || 181,
      personality,
      id,
    );
    const mergedAttrs: TruePlayerAttributes = sanitizeAttributes(builtAttrs, args.attributes);

    const repInfo = deriveRepresentation(args.ovr, age, club.divisionLevel, id);
    const contractYears = isFree ? 0 : Math.max(0, args.contractYearsLeft);
    const u1 = (h % 1000) / 1000;
    const transferStatus: ScoutWorldPlayer["transferStatus"] = isFree
      ? "AVAILABLE"
      : contractYears <= 1
        ? "EXPIRING"
        : args.potential - args.ovr >= 8 && age <= 21
          ? "IN_DEMAND"
          : u1 < 0.14
            ? "AVAILABLE"
            : age <= 20 && club.divisionLevel === 1 && args.ovr < 74
              ? "LOAN_LISTED"
              : "UNTROUBLED";

    const unhappy = transferStatus === "AVAILABLE" && h % 3 === 0;
    const baseRating = Number(clamp(6.55 + (args.ovr - 68) * 0.032, 6.0, 8.1).toFixed(2));
    const careerApps = wiki?.appearances ?? Math.max(8, (age - 17) * 26 + (h % 20));
    const careerGoals = wiki?.goals ?? (args.position === "ST" ? Math.round(careerApps * 0.35) : Math.round(careerApps * 0.08));
    const careerAssists = wiki?.assists ?? Math.round(careerApps * 0.12);

    const player: CanonicalPlayer = {
      id,
      dedupeKey,
      name: cleanName,
      birthYear: args.birthYear,
      age,
      nationality: args.nationality,
      position: args.position,
      secondaryPositions: inferSecondaryPositions(args.position),
      gender,
      clubId: club.id,
      clubName: club.name,
      leagueId: club.leagueId,
      league: club.league,
      country: club.country,
      region: club.region,
      divisionLevel: club.divisionLevel,
      isFreeAgent: isFree,
      previousClubs: wiki?.realClubs ? wiki.realClubs.filter((rc) => normalizeCanonicalNameKey(rc) !== normalizeCanonicalNameKey(club.name)) : [],
      ovr: clamp(args.ovr, 45, 96),
      potential: clamp(Math.max(args.ovr, args.potential), 48, 97),
      attributes: mergedAttrs,
      playingStyle,
      personality,
      characteristics: derivePlayerCharacteristics(args.position, mergedAttrs, playingStyle, personality, args.height || 181),
      height: args.height || (gender === "WOMEN" ? 169 : 181),
      preferredFoot: args.preferredFoot || "Right",
      recentHonors: args.recentHonors,
      marketValueM: Number(Math.max(0.05, args.marketValueM).toFixed(2)),
      weeklyWageK: Number(Math.max(0.5, args.weeklyWageK).toFixed(1)),
      contractYearsLeft: contractYears,
      contractExpiresYear: seasonYear + contractYears,
      transferStatus,
      morale: unhappy ? 48 : 74 + (h % 18),
      unhappyReason: unhappy ? "Seeking regular first-team starts or a competitive step-up" : undefined,
      representationStatus: repInfo.status,
      currentAgencyName: repInfo.agencyName,
      agencyContractYearsLeft: repInfo.yearsLeft,
      injuryStatus: { injured: false, weeksRemaining: 0 },
      injuryHistory: [],
      careerAppearances: careerApps,
      careerGoals,
      careerAssists,
      seasonApps: 0,
      seasonGoals: 0,
      seasonAssists: 0,
      seasonCleanSheets: 0,
      seasonMinutes: 0,
      seasonXG: 0,
      seasonXA: 0,
      seasonShots: 0,
      seasonKeyPasses: 0,
      seasonTackles: 0,
      seasonInterceptions: 0,
      seasonDribbles: 0,
      seasonPassAccuracy: 0,
      seasonDuelsWonPct: 0,
      avgMatchRating: baseRating,
      form: baseRating,
      recentMatchLog: [],
      developmentHistory: [],
      transferHistory: [],
      nationalTeam: {
        nation: args.nationality,
        caps: args.nationalTeamCaps ?? (args.ovr >= 80 ? 8 + (h % 35) : args.ovr >= 74 ? h % 12 : 0),
        goals: args.nationalTeamGoals ?? (args.ovr >= 80 && ["ST", "LW", "RW", "CAM"].includes(args.position) ? 2 + (h % 14) : 0),
        youthCaps: age <= 22 && args.potential >= 80 ? 4 + (h % 10) : 0,
        callUpStatus:
          args.ovr >= 82
            ? "REGULAR_STARTER"
            : args.ovr >= 76
              ? "SQUAD_ROTATION"
              : age <= 21 && args.potential >= 81
                ? "YOUTH_NT"
                : "NONE",
      },
      hiddenConsistency: 54 + (h % 38),
      hiddenBigMatch: 52 + (h % 40),
      hiddenInjuryProneness: 18 + (h % 46),
      isGenerated: false,
      provenance: wiki
        ? {
            ...args.provenance,
            source: `${args.provenance.source} + REAL_LIFE_WIKIPEDIA_DB`,
            completenessPct: 98,
          }
        : args.provenance,
    };

    playersById[id] = player;
    playerIdByDedupeKey[dedupeKey] = id;
    playerByNameLoose.set(looseKey, id);
    usedPlayerDedupeKeys.add(`${normName}_${gender}`);
    if (!club.squadPlayerIds.includes(id)) {
      club.squadPlayerIds.push(id);
    }
  };

  const ingestSept2026Entry = (e: September2026PlayerEntry, sourceName: string, isFreeAgent = false) => {
    registerRealPlayer({
      name: e.name,
      nationality: e.nationality,
      birthYear: e.birthYear,
      position: e.position,
      club: isFreeAgent ? "Free Agent" : e.club,
      league: e.league || "Domestic Division",
      gender: "MEN",
      ovr: e.ovr,
      potential: e.potential,
      marketValueM: e.marketValue || 0.8,
      weeklyWageK: e.weeklyWage || 4,
      contractYearsLeft: isFreeAgent ? 0 : e.contractYearsLeft,
      height: e.height,
      preferredFoot: e.preferredFoot,
      playingStyle: e.playingStyle,
      personality: e.personality,
      recentHonors: e.recentHonors,
      isFreeAgent,
      provenance: {
        source: sourceName,
        lastVerifiedDate: "2026-09-01",
        completenessPct: 90,
        verificationStatus: "VERIFIED_REAL",
      },
    });
  };

  const ingestFreeAgentRecord = (fa: FreeAgentClientRecord, sourceName: string) => {
    registerRealPlayer({
      name: fa.playerName,
      nationality: "International",
      birthYear: 2026 - fa.age,
      position: fa.position,
      club: "Free Agent",
      league: "Free Agents",
      country: "International",
      region: "EUROPE",
      divisionLevel: 2,
      gender: "MEN",
      ovr: fa.ovr,
      potential: fa.potential,
      marketValueM: Number(Math.max(0.1, (fa.ovr - 58) * 0.4).toFixed(2)),
      weeklyWageK: Math.max(1, Math.round((fa.demandedWage || 8000) / 1000)),
      contractYearsLeft: 0,
      isFreeAgent: true,
      provenance: {
        source: sourceName,
        lastVerifiedDate: "2026-09-01",
        completenessPct: 84,
        verificationStatus: "VERIFIED_REAL",
      },
    });
  };

  // Ingest Sep 2026 datasets in priority order
  SEPTEMBER_2026_ROSTER.forEach((e) => ingestSept2026Entry(e, "SEPTEMBER_2026_ROSTER"));
  GLOBAL_2026_EXTENDED_ROSTER.forEach((e) => ingestSept2026Entry(e, "GLOBAL_2026_EXTENDED_ROSTER"));
  GLOBAL_2026_MEGA_EXPANSION.forEach((e) => ingestSept2026Entry(e, "GLOBAL_2026_MEGA_EXPANSION"));
  getSeptember2026FreeAgents().forEach((e) => ingestFreeAgentRecord(e, "SEP_2026_FREE_AGENTS"));
  EXPANDED_SEP_2026_FREE_AGENTS.forEach((e) => ingestFreeAgentRecord(e, "EXPANDED_SEP_2026_FREE_AGENTS"));

  // Ingest Women's & Emerging Global Verified Roster
  WOMEN_AND_EMERGING_2026_ROSTER.forEach((w) => {
    registerRealPlayer({
      name: w.name,
      nationality: w.nationality,
      birthYear: w.birthYear,
      position: w.position,
      club: w.club,
      league: w.league,
      country: w.country,
      region: w.region,
      divisionLevel: w.divisionLevel,
      gender: w.gender,
      ovr: w.ovr,
      potential: w.potential,
      marketValueM: w.marketValueM,
      weeklyWageK: w.weeklyWageK,
      contractYearsLeft: w.contractYearsLeft,
      height: w.height,
      preferredFoot: w.preferredFoot,
      playingStyle: w.playingStyle,
      personality: w.personality,
      recentHonors: w.recentHonors,
      nationalTeamCaps: w.nationalTeamCaps,
      nationalTeamGoals: w.nationalTeamGoals,
      provenance: {
        source: w.source,
        lastVerifiedDate: "2026-09-01",
        completenessPct: 92,
        verificationStatus: w.verificationStatus,
      },
    });
  });

  // Ingest active modern players from RAW_PLAYERS (skip retired/historical legends so 2026 rosters reflect active footballers)
  for (const rp of RAW_PLAYERS) {
    const birthYear = rp.birthYear || (rp.peakYear ? rp.peakYear - 26 : 1998);
    if (birthYear < 1984 || (rp.peakYear && rp.peakYear < 2016 && birthYear < 1988)) continue;
    if (RETIRED_BY_2026_KEYS.has(normalizeCanonicalNameKey(rp.name))) continue;
    const fullAttrs = getFullAttributes(rp);
    const peakOvr = calculateOvr(fullAttrs, rp.type);
    const ovr = clamp(getSeasonalOvrForYear(rp, seasonYear, peakOvr, fullAttrs.longevity || 65), 54, 94);
    const age = clamp(seasonYear - birthYear, 16, 42);
    const potential = clamp(Math.max(ovr, age <= 23 ? peakOvr + 2 : ovr), 56, 95);
    const estValM = Number(
      clamp(
        ovr >= 85 ? 48 + (ovr - 85) * 14 : ovr >= 76 ? 9 + (ovr - 76) * 4.5 : 1.2 + (ovr - 64) * 0.65,
        0.3,
        155,
      ).toFixed(2),
    );
    const rpClubAlias = resolveCanonicalClubName(rp.club || "", "MEN");
    const clubMeta = CLUBS.find(
      (c) =>
        normalizeCanonicalNameKey(resolveCanonicalClubName(c.name, "MEN")) ===
        normalizeCanonicalNameKey(rpClubAlias),
    );

    registerRealPlayer({
      name: rp.name,
      nationality: rp.nation || "International",
      birthYear,
      position: rp.type || "CM",
      club: rpClubAlias || "Free Agent",
      league: clubMeta?.league || "Domestic Division",
      country: clubMeta?.country,
      gender: "MEN",
      ovr,
      potential,
      marketValueM: estValM,
      weeklyWageK: Math.max(2, Math.round(estValM * 1.8 + 4)),
      contractYearsLeft: 1 + (hashCanonicalSeed(rp.name) % 4),
      height: rp.height || 181,
      preferredFoot: (rp.preferredFoot as "Right" | "Left" | "Both") || "Right",
      attributes: {
        finishing: fullAttrs.finishing,
        passing: fullAttrs.passing,
        dribbling: fullAttrs.dribbling,
        firstTouch: fullAttrs.ballControl,
        tackling: fullAttrs.tackling,
        crossing: fullAttrs.crossing,
        vision: fullAttrs.vision,
        composure: fullAttrs.composure,
        positioning: fullAttrs.positioning,
        workRate: fullAttrs.stamina,
        decisionMaking: fullAttrs.composure,
        leadership: fullAttrs.leadership,
        pace: fullAttrs.pace,
        acceleration: fullAttrs.acceleration,
        stamina: fullAttrs.stamina,
        strength: fullAttrs.strength,
        agility: fullAttrs.agility,
        aerial: fullAttrs.heading,
      },
      provenance: {
        source: "RAW_PLAYERS Active Registry",
        lastVerifiedDate: "2026-09-01",
        completenessPct: 86,
        verificationStatus: "VERIFIED_REAL",
      },
    });
  }

  // 5) Complete club squads cleanly: every non-Free-Agent club must field >= 11 players, >= 1 GK, and >= 1 attacker
  const corePositions = ["GK", "CB", "CB", "LB", "RB", "CDM", "CM", "CM", "CAM", "LW", "RW", "ST", "GK", "CB", "ST"];
  const attackerPositions = new Set(["ST", "CF", "LW", "RW"]);
  const nameCursors = new Map<string, number>();
  if (includeSquadCompletion) {
    for (const club of Object.values(clubsById)) {
      if (club.name === "Free Agent") continue;
      const targetMin = 11;
      const existingPositions = new Set(
        club.squadPlayerIds.map((pid) => playersById[pid]?.position).filter(Boolean),
      );
      let slotIdx = 0;

      // Always guarantee at least 1 GK even if club already has >= 11 outfield players
      if (!existingPositions.has("GK")) {
        const gk = buildGeneratedFillerPlayer(
          club,
          "GK",
          club.divisionLevel >= 8 ? "ACADEMY" : "STARTER",
          seasonYear,
          usedPlayerDedupeKeys,
          slotIdx++,
          playersById,
          nameCursors,
        );
        playersById[gk.id] = gk;
        playerIdByDedupeKey[gk.dedupeKey] = gk.id;
        club.squadPlayerIds.push(gk.id);
        existingPositions.add("GK");
      }

      // Always guarantee at least 1 attacker even if club already has >= 11 players
      const hasAttacker = club.squadPlayerIds.some((pid) => attackerPositions.has(playersById[pid]?.position || ""));
      if (!hasAttacker) {
        const st = buildGeneratedFillerPlayer(
          club,
          "ST",
          club.divisionLevel >= 8 ? "ACADEMY" : "STARTER",
          seasonYear,
          usedPlayerDedupeKeys,
          slotIdx++,
          playersById,
          nameCursors,
        );
        playersById[st.id] = st;
        playerIdByDedupeKey[st.dedupeKey] = st.id;
        club.squadPlayerIds.push(st.id);
        existingPositions.add("ST");
      }

      // Fill remaining slots up to at least 11 players, prioritizing uncovered core positions
      for (const pos of corePositions) {
        if (club.squadPlayerIds.length >= targetMin) break;
        if (existingPositions.has(pos)) {
          slotIdx++;
          continue;
        }
        const role: "STARTER" | "ROTATION" | "ACADEMY" =
          club.divisionLevel >= 8 || slotIdx >= 12 ? "ACADEMY" : slotIdx < 9 ? "STARTER" : "ROTATION";
        const p = buildGeneratedFillerPlayer(
          club,
          pos,
          role,
          seasonYear,
          usedPlayerDedupeKeys,
          slotIdx,
          playersById,
          nameCursors,
        );
        playersById[p.id] = p;
        playerIdByDedupeKey[p.dedupeKey] = p.id;
        club.squadPlayerIds.push(p.id);
        existingPositions.add(pos);
        slotIdx++;
      }

      // If still under 11 after one pass over unique positions, fill with balanced rotation depth
      while (club.squadPlayerIds.length < targetMin) {
        const pos = corePositions[slotIdx % corePositions.length];
        const role: "STARTER" | "ROTATION" | "ACADEMY" =
          club.divisionLevel >= 8 ? "ACADEMY" : "ROTATION";
        const p = buildGeneratedFillerPlayer(
          club,
          pos,
          role,
          seasonYear,
          usedPlayerDedupeKeys,
          slotIdx,
          playersById,
          nameCursors,
        );
        playersById[p.id] = p;
        playerIdByDedupeKey[p.dedupeKey] = p.id;
        club.squadPlayerIds.push(p.id);
        slotIdx++;
      }
    }

    // Seed additional simulated unattached free agents across lower/mid tiers so both careers have an active free agent pool
    const freePositions = ["GK", "CB", "LB", "RB", "CDM", "CM", "CAM", "LW", "RW", "ST"];
    for (let i = 0; i < 24; i++) {
      const pos = freePositions[i % freePositions.length];
      const p = buildGeneratedFillerPlayer(
        freeAgentClubMen,
        pos,
        i % 3 === 0 ? "ROTATION" : "STARTER",
        seasonYear,
        usedPlayerDedupeKeys,
        500 + i,
        playersById,
        nameCursors,
      );
      p.isFreeAgent = true;
      p.clubId = freeAgentClubMen.id;
      p.clubName = "Free Agent";
      p.league = "Free Agents";
      p.contractYearsLeft = 0;
      p.contractExpiresYear = seasonYear;
      p.transferStatus = "AVAILABLE";
      p.representationStatus = "UNREPRESENTED";
      p.currentAgencyName = undefined;
      p.provenance = {
        source: "Simulated Unattached Player Pool",
        lastVerifiedDate: `${seasonYear}-09-01`,
        completenessPct: 72,
        verificationStatus: "SIMULATED",
        notes: "Generated free agent to populate lower and mid-tier unattached market depth.",
      };
      playersById[p.id] = p;
      playerIdByDedupeKey[p.dedupeKey] = p.id;
    }
  }

  // Recompute initial club needs & averages from real canonical rosters
  recomputeAllClubProfilesFromSquads(clubsById, playersById);

  const snapshot: SharedWorldSnapshot = {
    version: 2,
    universeId,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    seasonYear,
    seasonLabel: `${seasonYear}/${String((seasonYear + 1) % 100).padStart(2, "0")}`,
    currentDate: startDate,
    playersById,
    clubsById,
    competitionsById,
    fixturesById: {},
    fixtureIdsByLeague: {},
    standingsByLeague: {},
    transferLedger: [],
    seasonEvolutionLog: [],
    rivalAgencies: RIVAL_AGENCIES_SEED.map((r) => ({ ...r })),
    jobVacancies: [],
    playerIdByDedupeKey,
    clubIdByNameKey,
    stats: {
      totalPlayers: 0,
      verifiedRealPlayers: 0,
      estimatedPlayers: 0,
      simulatedPlayers: 0,
      womenPlayers: 0,
      menPlayers: 0,
      freeAgentsCount: 0,
      expiringContractsCount: 0,
      unrepresentedCount: 0,
      totalClubs: 0,
      verifiedRealClubs: 0,
      totalCompetitions: 0,
      womenCompetitions: 0,
      youthCompetitions: 0,
      countriesCount: 0,
      totalFixtures: 0,
      playedFixtures: 0,
    },
  };

  snapshot.stats = recomputeWorldCoverageStats(snapshot);
  return snapshot;
}

export function recomputeAllClubProfilesFromSquads(
  clubsById: Record<string, CanonicalClub>,
  playersById: Record<string, CanonicalPlayer>,
): void {
  const coreSlots = ["GK", "CB", "LB", "RB", "CDM", "CM", "CAM", "LW", "RW", "ST"];
  for (const club of Object.values(clubsById)) {
    if (club.name === "Free Agent") continue;
    const squad = club.squadPlayerIds
      .map((pid) => playersById[pid])
      .filter((p): p is CanonicalPlayer => Boolean(p && !p.isRetired));

    if (squad.length === 0) continue;

    const avgAge = Number((squad.reduce((s, p) => s + p.age, 0) / squad.length).toFixed(1));
    const avgOvr = calculateStartingXiOvr(squad);
    const expiringCount = squad.filter((p) => p.contractYearsLeft <= 1).length;
    const injuredCount = squad.filter((p) => p.injuryStatus.injured).length;
    const wageBillK = Math.round(squad.reduce((s, p) => s + p.weeklyWageK, 0));

    const weakPositions: string[] = [];
    const priorityNeeds: ClubRecruitmentProfile["priorityNeeds"] = [];

    for (const pos of coreSlots) {
      const candidates = squad.filter((p) => p.position === pos).sort((a, b) => b.ovr - a.ovr);
      const best = candidates[0];
      const depthCount = candidates.length;
      if (!best || best.ovr < avgOvr - 3 || best.age >= 32 || best.contractYearsLeft <= 1 || depthCount === 0) {
        weakPositions.push(pos);
        if (priorityNeeds.length < 3) {
          priorityNeeds.push({
            id: `need_${club.id}_${pos}`,
            position: pos,
            urgency: !best || best.ovr < avgOvr - 4 ? "CRITICAL" : "HIGH",
            maxAge: club.recruitmentPhilosophy === "YOUTH_DEVELOPMENT" ? 23 : 28,
            maxFee: Number(Math.max(0.2, club.transferBudgetM * 0.6).toFixed(1)),
            minOvrTarget: clamp(avgOvr - 4, 52, 86),
            roleProfile: `${pos} First-Team Upgrade`,
            reason: `Squad quality or contract depth requires reinforcement at ${pos}.`,
          });
        }
      }
    }

    if (weakPositions.length === 0) {
      weakPositions.push("ST", "CB");
    }

    club.avgSquadAge = avgAge;
    club.avgSquadOvr = avgOvr;
    club.expiringContractsCount = expiringCount;
    club.injuredStartersCount = injuredCount;
    club.wageBillK = wageBillK;
    club.weakPositions = weakPositions.slice(0, 4);
    club.priorityNeeds =
      priorityNeeds.length > 0
        ? priorityNeeds
        : [
            {
              id: `need_${club.id}_depth`,
              position: weakPositions[0] || "ST",
              urgency: "MEDIUM",
              maxAge: 26,
              maxFee: Number(Math.max(0.2, club.transferBudgetM * 0.5).toFixed(1)),
              minOvrTarget: clamp(avgOvr - 3, 52, 85),
              roleProfile: "Squad Depth Addition",
              reason: "Maintain competitive rotation across core positions.",
            },
          ];
  }
}

export function recomputeWorldCoverageStats(snapshot: SharedWorldSnapshot): WorldDatabaseCoverageStats {
  let totalPlayers = 0;
  let verifiedRealPlayers = 0;
  let estimatedPlayers = 0;
  let simulatedPlayers = 0;
  let womenPlayers = 0;
  let menPlayers = 0;
  let freeAgentsCount = 0;
  let expiringContractsCount = 0;
  let unrepresentedCount = 0;

  for (const p of Object.values(snapshot.playersById)) {
    if (p.isRetired) continue;
    totalPlayers++;
    const vs = p.provenance.verificationStatus;
    if (vs === "VERIFIED_REAL") verifiedRealPlayers++;
    else if (vs === "ESTIMATED") estimatedPlayers++;
    else if (vs === "SIMULATED") simulatedPlayers++;
    if (p.gender === "WOMEN") womenPlayers++;
    else menPlayers++;
    if (p.isFreeAgent) freeAgentsCount++;
    else if (p.contractYearsLeft <= 1) expiringContractsCount++;
    if (p.representationStatus === "UNREPRESENTED") unrepresentedCount++;
  }

  let totalClubs = 0;
  let verifiedRealClubs = 0;
  for (const c of Object.values(snapshot.clubsById)) {
    if (c.name === "Free Agent") continue;
    totalClubs++;
    if (c.provenance.verificationStatus === "VERIFIED_REAL") verifiedRealClubs++;
  }

  let totalCompetitions = 0;
  let womenCompetitions = 0;
  let youthCompetitions = 0;
  const countries = new Set<string>();
  for (const c of Object.values(snapshot.competitionsById)) {
    totalCompetitions++;
    if (c.gender === "WOMEN") womenCompetitions++;
    if (c.isYouth) youthCompetitions++;
    if (c.country && c.country !== "International" && c.country !== "Europe") countries.add(c.country);
  }

  let totalFixtures = 0;
  let playedFixtures = 0;
  for (const f of Object.values(snapshot.fixturesById)) {
    totalFixtures++;
    if (f.played) playedFixtures++;
  }

  return {
    totalPlayers,
    verifiedRealPlayers,
    estimatedPlayers,
    simulatedPlayers,
    womenPlayers,
    menPlayers,
    freeAgentsCount,
    expiringContractsCount,
    unrepresentedCount,
    totalClubs,
    verifiedRealClubs,
    totalCompetitions,
    womenCompetitions,
    youthCompetitions,
    countriesCount: countries.size,
    totalFixtures,
    playedFixtures,
  };
}

// ============================================================================
// FAST INDEXED QUERIES
// ============================================================================

export function queryCanonicalPlayers(
  snapshot: SharedWorldSnapshot,
  query: CanonicalPlayerQuery = {},
): CanonicalPlayer[] {
  const q = normalizeCanonicalNameKey(query.search || "");
  let list = Object.values(snapshot.playersById).filter((p) => !p.isRetired);

  if (query.gender && query.gender !== "ALL") list = list.filter((p) => p.gender === query.gender);
  if (query.position && query.position !== "ALL") {
    const pos = query.position.toUpperCase();
    list = list.filter((p) => p.position === pos || p.secondaryPositions.includes(pos));
  }
  if (query.country && query.country !== "ALL") {
    const cLow = query.country.toLowerCase();
    list = list.filter((p) => p.nationality.toLowerCase() === cLow || p.country.toLowerCase() === cLow);
  }
  if (query.region && query.region !== "ALL") list = list.filter((p) => p.region === query.region);
  if (query.league && query.league !== "ALL") {
    const canonLg = canonicalizeScheduleLeague(query.league).toLowerCase();
    list = list.filter(
      (p) => p.league.toLowerCase() === canonLg || p.league.toLowerCase() === query.league!.toLowerCase(),
    );
  }
  if (query.divisionLevel && query.divisionLevel !== "ALL") {
    list = list.filter((p) => p.divisionLevel === query.divisionLevel);
  }
  if (query.minAge !== undefined) list = list.filter((p) => p.age >= query.minAge!);
  if (query.maxAge !== undefined) list = list.filter((p) => p.age <= query.maxAge!);
  if (query.minOvr !== undefined) list = list.filter((p) => p.ovr >= query.minOvr!);
  if (query.maxOvr !== undefined) list = list.filter((p) => p.ovr <= query.maxOvr!);
  if (query.minPotential !== undefined) list = list.filter((p) => p.potential >= query.minPotential!);
  if (query.maxMarketValueM !== undefined) list = list.filter((p) => p.marketValueM <= query.maxMarketValueM!);
  if (query.contractExpiringOnly) list = list.filter((p) => !p.isFreeAgent && p.contractYearsLeft <= 1);
  if (query.freeAgentsOnly) list = list.filter((p) => p.isFreeAgent);
  if (query.unrepresentedOnly) list = list.filter((p) => p.representationStatus === "UNREPRESENTED");
  if (query.unhappyOrTransferSeekingOnly) {
    list = list.filter(
      (p) =>
        p.morale < 60 ||
        p.transferStatus === "AVAILABLE" ||
        p.transferStatus === "IN_DEMAND" ||
        p.transferStatus === "EXPIRING" ||
        Boolean(p.unhappyReason),
    );
  }
  if (query.verificationStatus && query.verificationStatus !== "ALL") {
    list = list.filter((p) => p.provenance.verificationStatus === query.verificationStatus);
  }

  if (q) {
    list = list.filter(
      (p) =>
        normalizeCanonicalNameKey(p.name).includes(q) ||
        normalizeCanonicalNameKey(p.clubName).includes(q) ||
        normalizeCanonicalNameKey(p.league).includes(q) ||
        normalizeCanonicalNameKey(p.nationality).includes(q),
    );
  }

  const sortBy = query.sortBy || "OVR";
  list.sort((a, b) => {
    if (sortBy === "POTENTIAL") return b.potential - a.potential || b.ovr - a.ovr;
    if (sortBy === "VALUE") return b.marketValueM - a.marketValueM;
    if (sortBy === "AGE") return a.age - b.age || b.potential - a.potential;
    if (sortBy === "CONTRACT") return a.contractYearsLeft - b.contractYearsLeft || b.ovr - a.ovr;
    if (sortBy === "FORM") return b.form - a.form || b.ovr - a.ovr;
    return b.ovr - a.ovr || b.potential - a.potential;
  });

  const offset = query.offset || 0;
  const limit = query.limit ?? 150;
  return list.slice(offset, offset + limit);
}

export function queryCanonicalClubs(
  snapshot: SharedWorldSnapshot,
  query: CanonicalClubQuery = {},
): CanonicalClub[] {
  const q = normalizeCanonicalNameKey(query.search || "");
  let list = Object.values(snapshot.clubsById).filter((c) => c.name !== "Free Agent");

  if (query.gender && query.gender !== "ALL") list = list.filter((c) => c.gender === query.gender);
  if (query.country && query.country !== "ALL") {
    list = list.filter((c) => c.country.toLowerCase() === query.country!.toLowerCase());
  }
  if (query.region && query.region !== "ALL") list = list.filter((c) => c.region === query.region);
  if (query.divisionLevel && query.divisionLevel !== "ALL") {
    list = list.filter((c) => c.divisionLevel === query.divisionLevel);
  }
  if (query.weakPosition) {
    list = list.filter(
      (c) =>
        c.weakPositions.includes(query.weakPosition!) ||
        c.priorityNeeds.some((n) => n.position === query.weakPosition),
    );
  }
  if (query.minBudgetM !== undefined) {
    list = list.filter((c) => c.transferBudgetM >= query.minBudgetM!);
  }
  if (q) {
    list = list.filter(
      (c) =>
        normalizeCanonicalNameKey(c.name).includes(q) ||
        normalizeCanonicalNameKey(c.league).includes(q) ||
        normalizeCanonicalNameKey(c.country).includes(q),
    );
  }

  list.sort((a, b) => b.reputation - a.reputation || a.divisionLevel - b.divisionLevel);
  return list.slice(0, query.limit ?? 120);
}

export function getCanonicalClubSquad(
  snapshot: SharedWorldSnapshot,
  clubNameOrId: string,
): CanonicalPlayer[] {
  const direct = snapshot.clubsById[clubNameOrId];
  const club =
    direct ||
    Object.values(snapshot.clubsById).find(
      (c) => normalizeCanonicalNameKey(c.name) === normalizeCanonicalNameKey(clubNameOrId),
    );
  if (!club) return [];
  return club.squadPlayerIds
    .map((id) => snapshot.playersById[id])
    .filter((p): p is CanonicalPlayer => Boolean(p && !p.isRetired))
    .sort((a, b) => b.ovr - a.ovr);
}

export function findCanonicalPlayerByName(
  snapshot: SharedWorldSnapshot,
  name: string,
  gender?: WorldGenderScope,
): CanonicalPlayer | undefined {
  const norm = normalizeCanonicalNameKey(name);
  return Object.values(snapshot.playersById).find(
    (p) =>
      !p.isRetired &&
      normalizeCanonicalNameKey(p.name) === norm &&
      (!gender || p.gender === gender),
  );
}

// ============================================================================
// PROJECTION ADAPTERS TO SCOUT & AGENT CAREER MODELS (SINGLE CANONICAL SOURCE)
// ============================================================================

export function canonicalPlayerToScoutWorldPlayer(p: CanonicalPlayer): ScoutWorldPlayer {
  return {
    id: p.id,
    name: p.name,
    nationality: p.nationality,
    birthYear: p.birthYear,
    age: p.age,
    position: p.position,
    secondaryPositions: p.secondaryPositions,
    club: p.clubName,
    league: p.league,
    region: p.region,
    leagueTier:
      p.divisionLevel >= 8
        ? "ACADEMY"
        : p.divisionLevel >= 3
          ? "LOWER_DIV"
          : p.divisionLevel === 2
            ? "TIER_2"
            : "TOP_5",
    height: p.height,
    preferredFoot: p.preferredFoot,
    playingStyle: p.playingStyle,
    personality: p.personality,
    recentHonors: p.recentHonors,
    trueOvr: p.ovr,
    truePotential: p.potential,
    trueAttributes: { ...p.attributes },
    marketValue: p.marketValueM,
    weeklyWage: p.weeklyWageK,
    contractYearsLeft: p.contractYearsLeft,
    transferStatus: p.transferStatus,
    injuryStatus: { ...p.injuryStatus },
    injuryHistory: [...p.injuryHistory],
    seasonApps: p.seasonApps,
    seasonGoals: p.seasonGoals,
    seasonAssists: p.seasonAssists,
    seasonCleanSheets: p.seasonCleanSheets,
    seasonMinutes: p.seasonMinutes,
    seasonXG: p.seasonXG,
    seasonXA: p.seasonXA,
    seasonShots: p.seasonShots,
    seasonKeyPasses: p.seasonKeyPasses,
    seasonTackles: p.seasonTackles,
    seasonInterceptions: p.seasonInterceptions,
    seasonDribbles: p.seasonDribbles,
    seasonPassAccuracy: p.seasonPassAccuracy,
    seasonDuelsWonPct: p.seasonDuelsWonPct,
    avgMatchRating: p.avgMatchRating,
    form: p.form,
    recentMatchLog: p.recentMatchLog.slice(0, 3),
    characteristics: [...p.characteristics],
    lastOvrSnapshot: p.ovr,
    lastValueSnapshot: p.marketValueM,
    previousClubs: [...p.previousClubs],
    hasMadeSeniorDebut: p.age >= 19 || p.ovr >= 68,
    isBreakoutProspect: p.age <= 21 && p.potential >= 84 && p.ovr <= 79,
    isGenerated: p.isGenerated,
    intakeYear: p.intakeYear,
    hiddenConsistency: p.hiddenConsistency,
    hiddenBigMatch: p.hiddenBigMatch,
    hiddenInjuryProneness: p.hiddenInjuryProneness,
    divisionLevel: p.divisionLevel,
    discoveryArchetype: deriveDiscoveryArchetype(
      p.age,
      p.ovr,
      p.potential,
      p.divisionLevel,
      p.contractYearsLeft,
      p.clubName,
      p.league,
    ),
    rivalInterest: [],
  };
}

export function canonicalClubToRecruitmentProfile(c: CanonicalClub): ClubRecruitmentProfile {
  return {
    clubName: c.name,
    league: c.league,
    region: c.region,
    tier: clamp(c.divisionLevel, 1, 5),
    divisionLevel: c.divisionLevel,
    country: c.country,
    reputation: c.reputation,
    transferBudget: Math.round(c.transferBudgetM),
    wageBudget: Math.round(c.wageBudgetK),
    sportingDirector: c.sportingDirector,
    managerName: c.managerName,
    headOfRecruitment: c.headOfRecruitment,
    formation: c.formation,
    tacticalPhilosophy: c.tacticalIdentity,
    recruitmentPhilosophy: c.recruitmentPhilosophy,
    clubAmbition: c.seasonObjectives,
    squadCount: c.squadPlayerIds.length,
    squadAvgOvr: c.avgSquadOvr,
    squadAvgAge: c.avgSquadAge,
    expiringContractsCount: c.expiringContractsCount,
    weakPositions: [...c.weakPositions],
    priorityNeeds: [...c.priorityNeeds],
    seasonObjectives: {
      primaryGoal: c.seasonObjectives,
      secondaryGoal: "Maintain competitive squad balance",
      targetFinishMax: c.divisionLevel === 1 && c.reputation >= 84 ? 4 : 10,
      currentLeaguePos: 10,
      leagueSize: 20,
      played: 0,
      won: 0,
      drawn: 0,
      lost: 0,
      points: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      boardPressure: c.boardPressure,
    },
  };
}

export function canonicalPlayerToDiscoverableMarket(
  p: CanonicalPlayer,
  agencyClients: AgentClient[] = [],
): DiscoverableMarketPlayer {
  const sources: DiscoverableMarketPlayer["discoverySources"] = [];
  if (p.divisionLevel >= 2) sources.push("LOWER_LEAGUE");
  if (p.age <= 20) sources.push("YOUTH_TEAM");
  if (isReserveOrBClub(p.clubName)) sources.push("RESERVE_B_TEAM");
  if (p.contractYearsLeft <= 1) sources.push("EXPIRING_CONTRACT");
  if (p.representationStatus === "UNREPRESENTED") sources.push("UNREPRESENTED");
  if (p.morale < 60 || p.unhappyReason) sources.push("UNHAPPY_AT_CLUB");
  if (p.transferStatus === "AVAILABLE" || p.transferStatus === "IN_DEMAND") {
    sources.push("TRANSFER_SEEKING");
  }
  if (sources.length === 0) sources.push("LOWER_LEAGUE");

  const repStatus: DiscoverableMarketPlayer["representationStatus"] =
    p.representationStatus === "PLAYER_AGENCY"
      ? "SMALL_AGENCY"
      : p.representationStatus;

  const clubSituation: DiscoverableMarketPlayer["clubSituation"] =
    p.isFreeAgent
      ? "TRANSFER_LISTED"
      : p.morale < 60
        ? "BENCHED_FRUSTRATED"
        : p.age <= 20
          ? "YOUTH_BREAKTHROUGH"
          : p.ovr >= 75
            ? "KEY_STARTER"
            : "ROTATION";

  const activeReferral = agencyClients.length > 0 && hashCanonicalSeed(p.id) % 19 === 0
    ? agencyClients[hashCanonicalSeed(p.id) % agencyClients.length]?.name
    : undefined;

  return {
    id: p.id,
    name: p.name,
    age: p.age,
    nationality: p.nationality,
    position: p.position,
    clubName: p.isFreeAgent ? "Free Agent" : p.clubName,
    league: p.league,
    divisionLevel: p.divisionLevel,
    region: p.region,
    ovr: p.ovr,
    pot: p.potential,
    marketValueM: p.marketValueM,
    weeklyWageK: p.weeklyWageK,
    contractYearsLeft: p.contractYearsLeft,
    representationStatus: repStatus,
    currentAgencyName: p.currentAgencyName,
    clubSituation,
    discoverySources: sources,
    recommendedBy: activeReferral,
    ambitionLevel: clamp(p.potential - 4, 40, 96),
    loyaltyToCurrentAgent:
      p.representationStatus === "UNREPRESENTED"
        ? 0
        : p.representationStatus === "EXPIRING_AGENCY"
          ? 24
          : 64,
    realisticInterestSummary: p.isFreeAgent
      ? "Free agent — available immediately on Bosman terms"
      : p.representationStatus === "UNREPRESENTED"
        ? "Unrepresented — receptive to direct representation offer"
        : p.representationStatus === "EXPIRING_AGENCY"
          ? "Agency contract expiring — open to agency talks"
          : p.unhappyReason || "Currently represented — requires a strong pitch",
  };
}
