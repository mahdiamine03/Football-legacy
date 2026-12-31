// ============================================================================
// UNIFIED GLOBAL FOOTBALL PYRAMID, ROUND-ROBIN SCHEDULE & STANDINGS ENGINE
// Shared by Scout Career Mode & Agent Career Mode
// Includes authentic Tier 1 through Tier 6 (National League, Regional, Semi-Pro)
// ============================================================================

import { CLUBS } from "../data/db";
import { GLOBAL_2026_EXTENDED_ROSTER } from "../data/global2026Database";
import { GLOBAL_2026_MEGA_EXPANSION } from "../data/global2026MegaExpansion";
import { WOMEN_TOP_COMPETITIONS } from "../data/womenAndEmerging2026Roster";
import {
  canClubPromote,
  getCountryForLeague,
  getLeagueTier,
  isYouthLeagueName,
} from "../utils/clubUtils";
import type { CompetitionFormatType, WorldGenderScope } from "../types/globalDatabase";
import type { LeagueTableEntry, ScoutDate, ScoutRegionFocus } from "../types/scoutCareer";

export interface PyramidClubSeed {
  clubName: string;
  league: string;
  country: string;
  region: ScoutRegionFocus;
  divisionLevel: number; // 1 = Top Flight .. 7 = Step 3 Non-League, 8 = Youth/Academy
  reputation: number; // 36..96
  gender?: WorldGenderScope;
}

export interface PyramidDivisionSpec {
  league: string;
  country: string;
  region: ScoutRegionFocus;
  divisionLevel: number; // 1..8
  calendarYearSeason: boolean; // true for Brazil, Argentina, Scandinavia, MLS, J-League
  promotionSpots: number;
  playoffSpots: number;
  relegationSpots: number;
  continentalSpots: number;
  isYouth?: boolean;
  gender?: WorldGenderScope;
  format?: CompetitionFormatType;
  clubs: Array<{ name: string; rep: number }>;
}

const SCHEDULE_LEAGUE_ALIASES: Record<string, string> = {
  "efl league one": "League One",
  "la liga 2": "Segunda División",
  "segunda division": "Segunda División",
  "liga portugal": "Primeira Liga",
  "turkish süper lig": "Süper Lig",
  "turkish super lig": "Süper Lig",
  "super lig": "Süper Lig",
  "tff first league": "TFF 1. Lig",
  "superliga": "Danish Superliga",
  "hnl": "Croatian HNL",
  "ekstraklasa": "Polish Ekstraklasa",
  "liga profesional": "Argentine Primera División",
  "argentine primera": "Argentine Primera División",
  "primera división": "Argentine Primera División",
  "primera division": "Argentine Primera División",
  "eliteserien": "Norwegian Eliteserien",
  "super league greece": "Greek Super League",
  "j-league": "J1 League",
  "k-league": "K League 1",
  "psl": "South African PSL",
  "moroccan botola": "Botola Pro",
  "senegal premier": "Senegal Ligue 1",
  "liga 3": "Liga 3 Portugal",
  "serie c": "Serie C",
};

export function canonicalizeScheduleLeague(leagueName: string): string {
  const raw = (leagueName || "").trim();
  if (!raw) return "Premier League";
  const mapped = SCHEDULE_LEAGUE_ALIASES[raw.toLowerCase()];
  return mapped || raw;
}

function normalizeClubMatchKey(name: string): string {
  return (name || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function inferScheduleRegion(country: string, league: string): ScoutRegionFocus {
  const s = `${country} ${league}`.toLowerCase();
  if (/brazil|argentina|colombia|chile|uruguay|ecuador|bolivia|peru|paraguay|venezuela|brasileir|série/.test(s)) {
    return "SOUTH_AMERICA";
  }
  if (/usa|united states|mexico|canada|mls|usl|liga mx|nasl/.test(s)) {
    return "NORTH_AMERICA";
  }
  if (/japan|korea|saudi|qatar|iran|china|chinese|australia|uae|j1|j-league|k league|k-league|a-league/.test(s)) {
    return "ASIA";
  }
  if (/morocco|egypt|south africa|tunisia|algeria|senegal|ivory coast|dr congo|congo|nigeria|ghana|botola|psl/.test(s)) {
    return "AFRICA";
  }
  if (/turkey|süper lig|tff|poland|ekstraklasa|croatia|hnl|czech|serbia|ukraine|russia|romania|greece/.test(s)) {
    return "EASTERN_EUROPE";
  }
  return "EUROPE";
}

export interface ScheduledMatchFixture {
  id: string;
  league: string;
  country: string;
  region: ScoutRegionFocus;
  divisionLevel: number;
  gender?: WorldGenderScope;
  isOfficialSchedule?: boolean;
  matchday: number;
  date: ScoutDate;
  homeClub: string;
  awayClub: string;
  homeStrength: number;
  awayStrength: number;
  played: boolean;
  attended?: boolean;
  homeGoals?: number;
  awayGoals?: number;
  homeXG?: number;
  awayXG?: number;
}

export interface LeagueSeasonSchedule {
  seasonYear: number; // e.g., 2026 for 2026/27 (or 2026 calendar season)
  seasonLabel: string;
  fixturesByLeague: Record<string, ScheduledMatchFixture[]>;
  standings: Record<string, LeagueTableEntry[]>;
  divisionMeta: Record<
    string,
    {
      country: string;
      region: ScoutRegionFocus;
      divisionLevel: number;
      gender?: WorldGenderScope;
      format?: CompetitionFormatType;
      isOfficialSchedule?: boolean;
      calendarYearSeason: boolean;
      promotionSpots: number;
      playoffSpots: number;
      relegationSpots: number;
      continentalSpots: number;
      totalMatchdays: number;
    }
  >;
  lastSimulatedDate: ScoutDate;
}

// ============================================================================
// AUTHENTIC REAL-WORLD PYRAMID DIVISIONS (TIER 1 THROUGH TIER 6 / SEMI-PRO)
// ============================================================================

export const REAL_WORLD_PYRAMID_DIVISIONS: PyramidDivisionSpec[] = [
  // ==================== ENGLAND (TIERS 1–6) ====================
  {
    league: "Premier League",
    country: "England",
    region: "EUROPE",
    divisionLevel: 1,
    calendarYearSeason: false,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 3,
    continentalSpots: 6,
    clubs: [
      { name: "Manchester City", rep: 94 },
      { name: "Arsenal", rep: 91 },
      { name: "Liverpool", rep: 92 },
      { name: "Chelsea", rep: 87 },
      { name: "Manchester United", rep: 86 },
      { name: "Tottenham Hotspur", rep: 84 },
      { name: "Newcastle United", rep: 83 },
      { name: "Aston Villa", rep: 83 },
      { name: "Brighton & Hove Albion", rep: 80 },
      { name: "West Ham United", rep: 79 },
      { name: "Nottingham Forest", rep: 79 },
      { name: "Fulham", rep: 78 },
      { name: "Bournemouth", rep: 78 },
      { name: "Brentford", rep: 77 },
      { name: "Crystal Palace", rep: 77 },
      { name: "Everton", rep: 76 },
      { name: "Wolverhampton Wanderers", rep: 76 },
      { name: "Leicester City", rep: 75 },
      { name: "Ipswich Town", rep: 73 },
      { name: "Southampton", rep: 73 },
    ],
  },
  {
    league: "Championship",
    country: "England",
    region: "EUROPE",
    divisionLevel: 2,
    calendarYearSeason: false,
    promotionSpots: 2,
    playoffSpots: 4,
    relegationSpots: 3,
    continentalSpots: 0,
    clubs: [
      { name: "Leeds United", rep: 74 },
      { name: "Burnley", rep: 73 },
      { name: "Sheffield United", rep: 73 },
      { name: "Sunderland", rep: 72 },
      { name: "Middlesbrough", rep: 71 },
      { name: "Norwich City", rep: 71 },
      { name: "West Bromwich Albion", rep: 71 },
      { name: "Coventry City", rep: 70 },
      { name: "Watford", rep: 70 },
      { name: "Luton Town", rep: 70 },
      { name: "Bristol City", rep: 69 },
      { name: "Blackburn Rovers", rep: 69 },
      { name: "Millwall", rep: 68 },
      { name: "Stoke City", rep: 68 },
      { name: "Swansea City", rep: 68 },
      { name: "Hull City", rep: 68 },
      { name: "Preston North End", rep: 67 },
      { name: "Queens Park Rangers", rep: 67 },
      { name: "Cardiff City", rep: 67 },
      { name: "Sheffield Wednesday", rep: 67 },
    ],
  },
  {
    league: "League One",
    country: "England",
    region: "EUROPE",
    divisionLevel: 3,
    calendarYearSeason: false,
    promotionSpots: 2,
    playoffSpots: 4,
    relegationSpots: 4,
    continentalSpots: 0,
    clubs: [
      { name: "Birmingham City", rep: 66 },
      { name: "Wrexham", rep: 64 },
      { name: "Huddersfield Town", rep: 64 },
      { name: "Bolton Wanderers", rep: 63 },
      { name: "Charlton Athletic", rep: 63 },
      { name: "Reading", rep: 62 },
      { name: "Stockport County", rep: 62 },
      { name: "Wycombe Wanderers", rep: 62 },
      { name: "Barnsley", rep: 61 },
      { name: "Peterborough United", rep: 61 },
      { name: "Blackpool", rep: 61 },
      { name: "Wigan Athletic", rep: 61 },
      { name: "Rotherham United", rep: 61 },
      { name: "Lincoln City", rep: 60 },
      { name: "Leyton Orient", rep: 60 },
      { name: "Plymouth Argyle", rep: 61 },
      { name: "Exeter City", rep: 59 },
      { name: "Bristol Rovers", rep: 59 },
      { name: "Northampton Town", rep: 58 },
      { name: "Shrewsbury Town", rep: 58 },
    ],
  },
  {
    league: "League Two",
    country: "England",
    region: "EUROPE",
    divisionLevel: 4,
    calendarYearSeason: false,
    promotionSpots: 3,
    playoffSpots: 4,
    relegationSpots: 2,
    continentalSpots: 0,
    clubs: [
      { name: "Bradford City", rep: 58 },
      { name: "Notts County", rep: 57 },
      { name: "Port Vale", rep: 57 },
      { name: "Doncaster Rovers", rep: 57 },
      { name: "MK Dons", rep: 57 },
      { name: "Walsall", rep: 56 },
      { name: "AFC Wimbledon", rep: 56 },
      { name: "Chesterfield", rep: 56 },
      { name: "Crewe Alexandra", rep: 55 },
      { name: "Gillingham", rep: 55 },
      { name: "Salford City", rep: 55 },
      { name: "Grimsby Town", rep: 55 },
      { name: "Colchester United", rep: 54 },
      { name: "Swindon Town", rep: 54 },
      { name: "Carlisle United", rep: 54 },
      { name: "Tranmere Rovers", rep: 54 },
      { name: "Bromley", rep: 53 },
      { name: "Barrow", rep: 53 },
      { name: "Newport County", rep: 53 },
      { name: "Accrington Stanley", rep: 52 },
    ],
  },
  {
    league: "National League",
    country: "England",
    region: "EUROPE",
    divisionLevel: 5,
    calendarYearSeason: false,
    promotionSpots: 1,
    playoffSpots: 6,
    relegationSpots: 4,
    continentalSpots: 0,
    clubs: [
      { name: "Barnet", rep: 52 },
      { name: "York City", rep: 52 },
      { name: "Forest Green Rovers", rep: 52 },
      { name: "Oldham Athletic", rep: 51 },
      { name: "Rochdale", rep: 51 },
      { name: "Southend United", rep: 51 },
      { name: "Gateshead", rep: 50 },
      { name: "FC Halifax Town", rep: 50 },
      { name: "Hartlepool United", rep: 50 },
      { name: "Sutton United", rep: 50 },
      { name: "Yeovil Town", rep: 49 },
      { name: "Solihull Moors", rep: 49 },
      { name: "Altrincham", rep: 49 },
      { name: "Eastleigh", rep: 49 },
      { name: "Dagenham & Redbridge", rep: 48 },
      { name: "Aldershot Town", rep: 48 },
      { name: "Woking", rep: 48 },
      { name: "Maidenhead United", rep: 47 },
      { name: "Tamworth", rep: 47 },
      { name: "Boston United", rep: 46 },
    ],
  },
  {
    league: "National League North/South",
    country: "England",
    region: "EUROPE",
    divisionLevel: 6,
    calendarYearSeason: false,
    promotionSpots: 2,
    playoffSpots: 4,
    relegationSpots: 4,
    continentalSpots: 0,
    clubs: [
      { name: "Scunthorpe United", rep: 47 },
      { name: "Kidderminster Harriers", rep: 46 },
      { name: "Torquay United", rep: 46 },
      { name: "Boreham Wood", rep: 46 },
      { name: "Chester FC", rep: 45 },
      { name: "Dorking Wanderers", rep: 45 },
      { name: "Maidstone United", rep: 45 },
      { name: "Worthing FC", rep: 45 },
      { name: "Brackley Town", rep: 44 },
      { name: "Chorley FC", rep: 44 },
      { name: "Darlington FC", rep: 44 },
      { name: "Hereford FC", rep: 44 },
      { name: "Truro City", rep: 43 },
      { name: "Bath City", rep: 43 },
      { name: "Curzon Ashton", rep: 43 },
      { name: "Eastbourne Borough", rep: 42 },
    ],
  },

  // ==================== SPAIN (TIERS 1–4) ====================
  {
    league: "La Liga",
    country: "Spain",
    region: "EUROPE",
    divisionLevel: 1,
    calendarYearSeason: false,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 3,
    continentalSpots: 6,
    clubs: [
      { name: "Real Madrid", rep: 95 },
      { name: "Barcelona", rep: 92 },
      { name: "Atlético Madrid", rep: 88 },
      { name: "Athletic Bilbao", rep: 82 },
      { name: "Villarreal", rep: 82 },
      { name: "Real Sociedad", rep: 81 },
      { name: "Real Betis", rep: 80 },
      { name: "Girona", rep: 79 },
      { name: "Sevilla", rep: 79 },
      { name: "Valencia", rep: 78 },
      { name: "Celta Vigo", rep: 77 },
      { name: "Osasuna", rep: 77 },
      { name: "Mallorca", rep: 76 },
      { name: "Rayo Vallecano", rep: 76 },
      { name: "Getafe", rep: 75 },
      { name: "Espanyol", rep: 74 },
      { name: "Alavés", rep: 74 },
      { name: "Las Palmas", rep: 74 },
      { name: "Leganés", rep: 73 },
      { name: "Real Valladolid", rep: 72 },
    ],
  },
  {
    league: "Segunda División",
    country: "Spain",
    region: "EUROPE",
    divisionLevel: 2,
    calendarYearSeason: false,
    promotionSpots: 2,
    playoffSpots: 4,
    relegationSpots: 4,
    continentalSpots: 0,
    clubs: [
      { name: "UD Almería", rep: 72 },
      { name: "Granada CF", rep: 71 },
      { name: "Cádiz CF", rep: 71 },
      { name: "Elche CF", rep: 70 },
      { name: "Levante UD", rep: 70 },
      { name: "Racing Santander", rep: 70 },
      { name: "Real Oviedo", rep: 69 },
      { name: "Sporting Gijón", rep: 69 },
      { name: "Real Zaragoza", rep: 69 },
      { name: "SD Eibar", rep: 68 },
      { name: "Deportivo La Coruña", rep: 68 },
      { name: "Málaga CF", rep: 67 },
      { name: "CD Tenerife", rep: 67 },
      { name: "SD Huesca", rep: 67 },
      { name: "Burgos CF", rep: 66 },
      { name: "CD Mirandés", rep: 66 },
      { name: "Albacete", rep: 66 },
      { name: "CD Castellón", rep: 65 },
      { name: "Córdoba CF", rep: 65 },
      { name: "Racing Ferrol", rep: 64 },
    ],
  },
  {
    league: "Primera Federación",
    country: "Spain",
    region: "EUROPE",
    divisionLevel: 3,
    calendarYearSeason: false,
    promotionSpots: 2,
    playoffSpots: 4,
    relegationSpots: 4,
    continentalSpots: 0,
    clubs: [
      { name: "Real Madrid Castilla", rep: 63 },
      { name: "Barcelona Atlètic", rep: 63 },
      { name: "Real Murcia", rep: 61 },
      { name: "Gimnàstic de Tarragona", rep: 61 },
      { name: "Cultural Leonesa", rep: 60 },
      { name: "SD Ponferradina", rep: 60 },
      { name: "UD Ibiza", rep: 60 },
      { name: "Hércules CF", rep: 60 },
      { name: "AD Alcorcón", rep: 59 },
      { name: "Recreativo de Huelva", rep: 59 },
      { name: "AD Ceuta", rep: 59 },
      { name: "CD Lugo", rep: 58 },
      { name: "CF Fuenlabrada", rep: 58 },
      { name: "SD Amorebieta", rep: 58 },
      { name: "Antequera CF", rep: 57 },
      { name: "AD Mérida", rep: 57 },
      { name: "Celta Fortuna", rep: 58 },
      { name: "Athletic Bilbao B", rep: 58 },
    ],
  },
  {
    league: "Segunda Federación",
    country: "Spain",
    region: "EUROPE",
    divisionLevel: 4,
    calendarYearSeason: false,
    promotionSpots: 2,
    playoffSpots: 4,
    relegationSpots: 4,
    continentalSpots: 0,
    clubs: [
      { name: "CD Numancia", rep: 55 },
      { name: "Pontevedra CF", rep: 55 },
      { name: "CE Sabadell", rep: 55 },
      { name: "UE Sant Andreu", rep: 54 },
      { name: "CE Europa", rep: 54 },
      { name: "UD Logroñés", rep: 54 },
      { name: "UCAM Murcia", rep: 53 },
      { name: "Lleida Esportiu", rep: 53 },
      { name: "SD Compostela", rep: 53 },
      { name: "Real Avilés", rep: 52 },
      { name: "Xerez CD", rep: 52 },
      { name: "Salamanca UDS", rep: 52 },
      { name: "Orihuela CF", rep: 51 },
      { name: "Águilas FC", rep: 51 },
      { name: "Badalona Futur", rep: 51 },
      { name: "Arenas de Getxo", rep: 50 },
    ],
  },

  // ==================== GERMANY (TIERS 1–4) ====================
  {
    league: "Bundesliga",
    country: "Germany",
    region: "EUROPE",
    divisionLevel: 1,
    calendarYearSeason: false,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 3,
    continentalSpots: 6,
    clubs: [
      { name: "Bayern Munich", rep: 93 },
      { name: "Bayer Leverkusen", rep: 89 },
      { name: "Borussia Dortmund", rep: 87 },
      { name: "RB Leipzig", rep: 85 },
      { name: "VfB Stuttgart", rep: 83 },
      { name: "Eintracht Frankfurt", rep: 82 },
      { name: "SC Freiburg", rep: 79 },
      { name: "VfL Wolfsburg", rep: 78 },
      { name: "Borussia Mönchengladbach", rep: 78 },
      { name: "Werder Bremen", rep: 77 },
      { name: "Mainz 05", rep: 77 },
      { name: "TSG Hoffenheim", rep: 76 },
      { name: "Union Berlin", rep: 76 },
      { name: "FC Augsburg", rep: 75 },
      { name: "1. FC Heidenheim", rep: 74 },
      { name: "FC St. Pauli", rep: 73 },
      { name: "VfL Bochum", rep: 72 },
      { name: "Holstein Kiel", rep: 71 },
    ],
  },
  {
    league: "2. Bundesliga",
    country: "Germany",
    region: "EUROPE",
    divisionLevel: 2,
    calendarYearSeason: false,
    promotionSpots: 2,
    playoffSpots: 1,
    relegationSpots: 3,
    continentalSpots: 0,
    clubs: [
      { name: "Hamburger SV", rep: 74 },
      { name: "1. FC Köln", rep: 74 },
      { name: "Hertha BSC", rep: 72 },
      { name: "Schalke 04", rep: 72 },
      { name: "Fortuna Düsseldorf", rep: 71 },
      { name: "Hannover 96", rep: 70 },
      { name: "SC Paderborn", rep: 69 },
      { name: "Karlsruher SC", rep: 69 },
      { name: "1. FC Kaiserslautern", rep: 69 },
      { name: "1. FC Nürnberg", rep: 68 },
      { name: "1. FC Magdeburg", rep: 68 },
      { name: "SV Darmstadt 98", rep: 68 },
      { name: "Greuther Fürth", rep: 67 },
      { name: "SV Elversberg", rep: 67 },
      { name: "Eintracht Braunschweig", rep: 65 },
      { name: "Preußen Münster", rep: 64 },
      { name: "SSV Ulm 1846", rep: 64 },
      { name: "Jahn Regensburg", rep: 63 },
    ],
  },
  {
    league: "3. Liga",
    country: "Germany",
    region: "EUROPE",
    divisionLevel: 3,
    calendarYearSeason: false,
    promotionSpots: 2,
    playoffSpots: 1,
    relegationSpots: 4,
    continentalSpots: 0,
    clubs: [
      { name: "Dynamo Dresden", rep: 63 },
      { name: "Arminia Bielefeld", rep: 62 },
      { name: "Hansa Rostock", rep: 62 },
      { name: "1860 Munich", rep: 61 },
      { name: "1. FC Saarbrücken", rep: 61 },
      { name: "Energie Cottbus", rep: 60 },
      { name: "VfL Osnabrück", rep: 60 },
      { name: "SV Wehen Wiesbaden", rep: 60 },
      { name: "FC Ingolstadt 04", rep: 60 },
      { name: "Rot-Weiss Essen", rep: 59 },
      { name: "SV Sandhausen", rep: 59 },
      { name: "Erzgebirge Aue", rep: 59 },
      { name: "Waldhof Mannheim", rep: 58 },
      { name: "Alemannia Aachen", rep: 58 },
      { name: "Viktoria Köln", rep: 58 },
      { name: "SpVgg Unterhaching", rep: 57 },
      { name: "Borussia Dortmund II", rep: 59 },
      { name: "VfB Stuttgart II", rep: 58 },
    ],
  },
  {
    league: "Regionalliga",
    country: "Germany",
    region: "EUROPE",
    divisionLevel: 4,
    calendarYearSeason: false,
    promotionSpots: 2,
    playoffSpots: 2,
    relegationSpots: 4,
    continentalSpots: 0,
    clubs: [
      { name: "MSV Duisburg", rep: 56 },
      { name: "Stuttgarter Kickers", rep: 55 },
      { name: "Kickers Offenbach", rep: 55 },
      { name: "Carl Zeiss Jena", rep: 54 },
      { name: "Lokomotive Leipzig", rep: 54 },
      { name: "Hallescher FC", rep: 54 },
      { name: "Chemnitzer FC", rep: 53 },
      { name: "SV Meppen", rep: 53 },
      { name: "VfB Lübeck", rep: 53 },
      { name: "FSV Zwickau", rep: 52 },
      { name: "Würzburger Kickers", rep: 52 },
      { name: "Rot-Weiß Oberhausen", rep: 52 },
      { name: "Fortuna Köln", rep: 52 },
      { name: "SpVgg Bayreuth", rep: 51 },
      { name: "Wuppertaler SV", rep: 51 },
      { name: "KSV Hessen Kassel", rep: 50 },
    ],
  },

  // ==================== ITALY (TIERS 1–4) ====================
  {
    league: "Serie A",
    country: "Italy",
    region: "EUROPE",
    divisionLevel: 1,
    calendarYearSeason: false,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 3,
    continentalSpots: 6,
    clubs: [
      { name: "Inter Milan", rep: 91 },
      { name: "AC Milan", rep: 87 },
      { name: "Juventus", rep: 87 },
      { name: "Napoli", rep: 86 },
      { name: "Atalanta", rep: 85 },
      { name: "AS Roma", rep: 83 },
      { name: "Lazio", rep: 82 },
      { name: "Fiorentina", rep: 81 },
      { name: "Bologna", rep: 80 },
      { name: "Torino", rep: 77 },
      { name: "Udinese", rep: 76 },
      { name: "Genoa", rep: 75 },
      { name: "Como 1907", rep: 75 },
      { name: "Parma", rep: 74 },
      { name: "Cagliari", rep: 74 },
      { name: "Empoli", rep: 74 },
      { name: "Hellas Verona", rep: 74 },
      { name: "Lecce", rep: 73 },
      { name: "Monza", rep: 73 },
      { name: "Venezia", rep: 72 },
    ],
  },
  {
    league: "Serie B",
    country: "Italy",
    region: "EUROPE",
    divisionLevel: 2,
    calendarYearSeason: false,
    promotionSpots: 2,
    playoffSpots: 6,
    relegationSpots: 4,
    continentalSpots: 0,
    clubs: [
      { name: "Sassuolo", rep: 73 },
      { name: "Palermo", rep: 70 },
      { name: "Sampdoria", rep: 70 },
      { name: "Cremonese", rep: 70 },
      { name: "Pisa SC", rep: 69 },
      { name: "Spezia", rep: 69 },
      { name: "Salernitana", rep: 69 },
      { name: "Frosinone", rep: 68 },
      { name: "Bari", rep: 68 },
      { name: "Brescia", rep: 67 },
      { name: "Modena", rep: 67 },
      { name: "Catanzaro", rep: 67 },
      { name: "Cesena", rep: 66 },
      { name: "Reggiana", rep: 66 },
      { name: "Juve Stabia", rep: 65 },
      { name: "Südtirol", rep: 65 },
      { name: "Mantova", rep: 65 },
      { name: "Cittadella", rep: 64 },
      { name: "Cosenza", rep: 64 },
      { name: "Carrarese", rep: 63 },
    ],
  },
  {
    league: "Serie C",
    country: "Italy",
    region: "EUROPE",
    divisionLevel: 3,
    calendarYearSeason: false,
    promotionSpots: 2,
    playoffSpots: 4,
    relegationSpots: 4,
    continentalSpots: 0,
    clubs: [
      { name: "Catania", rep: 62 },
      { name: "Padova", rep: 62 },
      { name: "LR Vicenza", rep: 62 },
      { name: "Benevento", rep: 61 },
      { name: "US Avellino", rep: 61 },
      { name: "Pescara", rep: 61 },
      { name: "Ternana", rep: 61 },
      { name: "Ascoli", rep: 60 },
      { name: "Perugia", rep: 60 },
      { name: "SPAL", rep: 59 },
      { name: "Triestina", rep: 59 },
      { name: "Virtus Entella", rep: 59 },
      { name: "Foggia", rep: 58 },
      { name: "Crotone", rep: 58 },
      { name: "Rimini", rep: 58 },
      { name: "Torres", rep: 57 },
      { name: "Juventus Next Gen", rep: 60 },
      { name: "Milan Futuro", rep: 59 },
    ],
  },
  {
    league: "Serie D",
    country: "Italy",
    region: "EUROPE",
    divisionLevel: 4,
    calendarYearSeason: false,
    promotionSpots: 2,
    playoffSpots: 4,
    relegationSpots: 4,
    continentalSpots: 0,
    clubs: [
      { name: "Reggina 1914", rep: 55 },
      { name: "US Livorno", rep: 55 },
      { name: "Ravenna FC", rep: 54 },
      { name: "Sambenedettese", rep: 54 },
      { name: "Piacenza", rep: 54 },
      { name: "Siena FC", rep: 53 },
      { name: "Siracusa", rep: 53 },
      { name: "L'Aquila 1927", rep: 52 },
      { name: "Grosseto", rep: 52 },
      { name: "Fidelis Andria", rep: 52 },
      { name: "Chieti FC", rep: 51 },
      { name: "Pistoiese", rep: 51 },
      { name: "AC Prato", rep: 51 },
      { name: "Città di Varese", rep: 51 },
      { name: "Treviso FBC", rep: 51 },
      { name: "Scafatese", rep: 50 },
    ],
  },

  // ==================== FRANCE (TIERS 1–4) ====================
  {
    league: "Ligue 1",
    country: "France",
    region: "EUROPE",
    divisionLevel: 1,
    calendarYearSeason: false,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 3,
    continentalSpots: 6,
    clubs: [
      { name: "Paris Saint-Germain", rep: 93 },
      { name: "AS Monaco", rep: 84 },
      { name: "Olympique de Marseille", rep: 83 },
      { name: "Lille OSC", rep: 82 },
      { name: "Olympique Lyonnais", rep: 82 },
      { name: "OGC Nice", rep: 80 },
      { name: "RC Lens", rep: 79 },
      { name: "Stade Rennais", rep: 79 },
      { name: "Stade Brestois", rep: 78 },
      { name: "RC Strasbourg", rep: 77 },
      { name: "Toulouse FC", rep: 76 },
      { name: "Stade de Reims", rep: 76 },
      { name: "FC Nantes", rep: 75 },
      { name: "AJ Auxerre", rep: 74 },
      { name: "Saint-Étienne", rep: 74 },
      { name: "Montpellier HSC", rep: 73 },
      { name: "Angers SCO", rep: 72 },
      { name: "Le Havre AC", rep: 72 },
    ],
  },
  {
    league: "Ligue 2",
    country: "France",
    region: "EUROPE",
    divisionLevel: 2,
    calendarYearSeason: false,
    promotionSpots: 2,
    playoffSpots: 3,
    relegationSpots: 3,
    continentalSpots: 0,
    clubs: [
      { name: "FC Lorient", rep: 71 },
      { name: "FC Metz", rep: 71 },
      { name: "Paris FC", rep: 70 },
      { name: "Clermont Foot", rep: 68 },
      { name: "SM Caen", rep: 67 },
      { name: "EA Guingamp", rep: 67 },
      { name: "SC Bastia", rep: 66 },
      { name: "ESTAC Troyes", rep: 66 },
      { name: "Amiens SC", rep: 66 },
      { name: "Grenoble Foot 38", rep: 65 },
      { name: "Stade Lavallois", rep: 65 },
      { name: "AC Ajaccio", rep: 65 },
      { name: "Rodez AF", rep: 65 },
      { name: "Pau FC", rep: 64 },
      { name: "USL Dunkerque", rep: 64 },
      { name: "FC Annecy", rep: 64 },
      { name: "Red Star FC", rep: 63 },
      { name: "FC Martigues", rep: 62 },
    ],
  },
  {
    league: "Championnat National",
    country: "France",
    region: "EUROPE",
    divisionLevel: 3,
    calendarYearSeason: false,
    promotionSpots: 2,
    playoffSpots: 1,
    relegationSpots: 4,
    continentalSpots: 0,
    clubs: [
      { name: "FC Sochaux", rep: 62 },
      { name: "AS Nancy", rep: 61 },
      { name: "Dijon FCO", rep: 61 },
      { name: "Valenciennes FC", rep: 61 },
      { name: "Le Mans FC", rep: 60 },
      { name: "US Orléans", rep: 59 },
      { name: "US Concarneau", rep: 59 },
      { name: "Quevilly-Rouen", rep: 59 },
      { name: "Nîmes Olympique", rep: 58 },
      { name: "LB Châteauroux", rep: 58 },
      { name: "FC Versailles", rep: 58 },
      { name: "US Boulogne", rep: 57 },
      { name: "FC Rouen", rep: 57 },
      { name: "Bourg-en-Bresse", rep: 56 },
      { name: "FC Villefranche", rep: 56 },
      { name: "Paris 13 Atletico", rep: 55 },
      { name: "Aubagne FC", rep: 55 },
      { name: "FC Fleury 91", rep: 55 },
    ],
  },
  {
    league: "National 2",
    country: "France",
    region: "EUROPE",
    divisionLevel: 4,
    calendarYearSeason: false,
    promotionSpots: 2,
    playoffSpots: 0,
    relegationSpots: 4,
    continentalSpots: 0,
    clubs: [
      { name: "Girondins de Bordeaux", rep: 57 },
      { name: "AS Cannes", rep: 54 },
      { name: "Sporting Club Toulon", rep: 53 },
      { name: "US Créteil-Lusitanos", rep: 53 },
      { name: "US Saint-Malo", rep: 52 },
      { name: "US Avranches", rep: 52 },
      { name: "CS Sedan Ardennes", rep: 52 },
      { name: "Hyères FC", rep: 51 },
      { name: "SAS Épinal", rep: 51 },
      { name: "AS Beauvais", rep: 51 },
      { name: "FC Chambly", rep: 51 },
      { name: "Angoulême Charente", rep: 50 },
      { name: "Istres FC", rep: 50 },
      { name: "Fréjus Saint-Raphaël", rep: 50 },
      { name: "Blois Football 41", rep: 49 },
      { name: "RC Pays de Grasse", rep: 49 },
    ],
  },

  // ==================== PORTUGAL (TIERS 1–3) ====================
  {
    league: "Primeira Liga",
    country: "Portugal",
    region: "EUROPE",
    divisionLevel: 1,
    calendarYearSeason: false,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 3,
    continentalSpots: 4,
    clubs: [
      { name: "Sporting CP", rep: 85 },
      { name: "Benfica", rep: 85 },
      { name: "FC Porto", rep: 84 },
      { name: "SC Braga", rep: 79 },
      { name: "Vitória de Guimarães", rep: 76 },
      { name: "Famalicão", rep: 73 },
      { name: "Moreirense", rep: 72 },
      { name: "Santa Clara", rep: 72 },
      { name: "Casa Pia", rep: 71 },
      { name: "Rio Ave", rep: 71 },
      { name: "Gil Vicente", rep: 71 },
      { name: "Estoril Praia", rep: 71 },
      { name: "Boavista", rep: 70 },
      { name: "Arouca", rep: 70 },
      { name: "Estrela da Amadora", rep: 69 },
      { name: "Farense", rep: 69 },
    ],
  },
  {
    league: "Liga Portugal 2",
    country: "Portugal",
    region: "EUROPE",
    divisionLevel: 2,
    calendarYearSeason: false,
    promotionSpots: 2,
    playoffSpots: 1,
    relegationSpots: 3,
    continentalSpots: 0,
    clubs: [
      { name: "CD Tondela", rep: 66 },
      { name: "Marítimo", rep: 66 },
      { name: "FC Vizela", rep: 65 },
      { name: "GD Chaves", rep: 65 },
      { name: "Portimonense", rep: 65 },
      { name: "Paços de Ferreira", rep: 65 },
      { name: "Benfica B", rep: 64 },
      { name: "Porto B", rep: 63 },
      { name: "Académico de Viseu", rep: 63 },
      { name: "União de Leiria", rep: 63 },
      { name: "Penafiel", rep: 62 },
      { name: "Torreense", rep: 62 },
      { name: "Leixões", rep: 62 },
      { name: "CD Mafra", rep: 61 },
      { name: "Feirense", rep: 61 },
      { name: "Alverca", rep: 61 },
    ],
  },
  {
    league: "Liga 3 Portugal",
    country: "Portugal",
    region: "EUROPE",
    divisionLevel: 3,
    calendarYearSeason: false,
    promotionSpots: 2,
    playoffSpots: 2,
    relegationSpots: 4,
    continentalSpots: 0,
    clubs: [
      { name: "Académica de Coimbra", rep: 59 },
      { name: "Belenenses", rep: 59 },
      { name: "Varzim SC", rep: 58 },
      { name: "Sporting CP B", rep: 58 },
      { name: "Braga B", rep: 58 },
      { name: "Vitória de Setúbal", rep: 57 },
      { name: "CD Trofense", rep: 57 },
      { name: "Atlético CP", rep: 56 },
      { name: "Lusitânia Lourosa", rep: 56 },
      { name: "Sporting da Covilhã", rep: 56 },
      { name: "AD Fafe", rep: 55 },
      { name: "Amarante FC", rep: 55 },
      { name: "AD Sanjoanense", rep: 54 },
      { name: "Caldas SC", rep: 54 },
    ],
  },

  // ==================== NETHERLANDS (TIERS 1–3) ====================
  {
    league: "Eredivisie",
    country: "Netherlands",
    region: "EUROPE",
    divisionLevel: 1,
    calendarYearSeason: false,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 3,
    continentalSpots: 5,
    clubs: [
      { name: "PSV Eindhoven", rep: 84 },
      { name: "Ajax", rep: 83 },
      { name: "Feyenoord", rep: 82 },
      { name: "AZ Alkmaar", rep: 79 },
      { name: "FC Twente", rep: 78 },
      { name: "FC Utrecht", rep: 76 },
      { name: "NEC Nijmegen", rep: 73 },
      { name: "Go Ahead Eagles", rep: 73 },
      { name: "SC Heerenveen", rep: 72 },
      { name: "Sparta Rotterdam", rep: 72 },
      { name: "FC Groningen", rep: 71 },
      { name: "Fortuna Sittard", rep: 70 },
      { name: "PEC Zwolle", rep: 70 },
      { name: "Heracles Almelo", rep: 70 },
      { name: "NAC Breda", rep: 69 },
      { name: "Willem II", rep: 69 },
      { name: "RKC Waalwijk", rep: 68 },
      { name: "Almere City", rep: 68 },
    ],
  },
  {
    league: "Eerste Divisie",
    country: "Netherlands",
    region: "EUROPE",
    divisionLevel: 2,
    calendarYearSeason: false,
    promotionSpots: 2,
    playoffSpots: 6,
    relegationSpots: 0,
    continentalSpots: 0,
    clubs: [
      { name: "FC Volendam", rep: 66 },
      { name: "Excelsior Rotterdam", rep: 66 },
      { name: "ADO Den Haag", rep: 66 },
      { name: "De Graafschap", rep: 65 },
      { name: "SC Cambuur", rep: 65 },
      { name: "Vitesse", rep: 65 },
      { name: "Roda JC", rep: 64 },
      { name: "FC Emmen", rep: 64 },
      { name: "FC Dordrecht", rep: 63 },
      { name: "Jong Ajax", rep: 64 },
      { name: "Jong PSV", rep: 63 },
      { name: "Jong AZ", rep: 62 },
      { name: "VVV-Venlo", rep: 62 },
      { name: "Helmond Sport", rep: 61 },
      { name: "MVV Maastricht", rep: 61 },
      { name: "FC Eindhoven", rep: 61 },
    ],
  },
  {
    league: "Tweede Divisie",
    country: "Netherlands",
    region: "EUROPE",
    divisionLevel: 3,
    calendarYearSeason: false,
    promotionSpots: 1,
    playoffSpots: 0,
    relegationSpots: 2,
    continentalSpots: 0,
    clubs: [
      { name: "Quick Boys", rep: 56 },
      { name: "VV Katwijk", rep: 56 },
      { name: "SV Spakenburg", rep: 56 },
      { name: "AFC Amsterdam", rep: 55 },
      { name: "HHC Hardenberg", rep: 55 },
      { name: "Rijnsburgse Boys", rep: 54 },
      { name: "De Treffers", rep: 54 },
      { name: "Koninklijke HFC", rep: 54 },
      { name: "IJsselmeervogels", rep: 53 },
      { name: "Kozakken Boys", rep: 53 },
      { name: "GVVV Veenendaal", rep: 53 },
      { name: "Jong Sparta", rep: 54 },
      { name: "SVV Scheveningen", rep: 52 },
      { name: "BVV Barendrecht", rep: 52 },
    ],
  },

  // ==================== SCOTLAND (TIERS 1–3) ====================
  {
    league: "Scottish Premiership",
    country: "Scotland",
    region: "EUROPE",
    divisionLevel: 1,
    calendarYearSeason: false,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 2,
    continentalSpots: 4,
    clubs: [
      { name: "Celtic", rep: 81 },
      { name: "Rangers", rep: 79 },
      { name: "Aberdeen", rep: 73 },
      { name: "Hearts", rep: 73 },
      { name: "Hibernian", rep: 71 },
      { name: "Dundee United", rep: 69 },
      { name: "Motherwell", rep: 68 },
      { name: "Kilmarnock", rep: 68 },
      { name: "St Mirren", rep: 68 },
      { name: "Dundee FC", rep: 67 },
      { name: "Ross County", rep: 66 },
      { name: "St Johnstone", rep: 66 },
    ],
  },
  {
    league: "Scottish Championship",
    country: "Scotland",
    region: "EUROPE",
    divisionLevel: 2,
    calendarYearSeason: false,
    promotionSpots: 1,
    playoffSpots: 3,
    relegationSpots: 2,
    continentalSpots: 0,
    clubs: [
      { name: "Livingston", rep: 64 },
      { name: "Falkirk", rep: 63 },
      { name: "Partick Thistle", rep: 63 },
      { name: "Ayr United", rep: 62 },
      { name: "Raith Rovers", rep: 62 },
      { name: "Dunfermline Athletic", rep: 61 },
      { name: "Queen's Park", rep: 61 },
      { name: "Greenock Morton", rep: 60 },
      { name: "Airdrieonians", rep: 59 },
      { name: "Hamilton Academical", rep: 59 },
    ],
  },
  {
    league: "Scottish League One",
    country: "Scotland",
    region: "EUROPE",
    divisionLevel: 3,
    calendarYearSeason: false,
    promotionSpots: 1,
    playoffSpots: 3,
    relegationSpots: 2,
    continentalSpots: 0,
    clubs: [
      { name: "Inverness CT", rep: 57 },
      { name: "Arbroath", rep: 56 },
      { name: "Alloa Athletic", rep: 55 },
      { name: "Cove Rangers", rep: 55 },
      { name: "Queen of the South", rep: 55 },
      { name: "Montrose", rep: 54 },
      { name: "Kelty Hearts", rep: 54 },
      { name: "Stenhousemuir", rep: 53 },
      { name: "Dumbarton", rep: 52 },
      { name: "Annan Athletic", rep: 52 },
    ],
  },

  // ==================== BRAZIL (TIERS 1–3, CALENDAR SEASON) ====================
  {
    league: "Brasileirão",
    country: "Brazil",
    region: "SOUTH_AMERICA",
    divisionLevel: 1,
    calendarYearSeason: true,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 4,
    continentalSpots: 6,
    clubs: [
      { name: "Flamengo", rep: 83 },
      { name: "Palmeiras", rep: 83 },
      { name: "Botafogo", rep: 81 },
      { name: "Atlético Mineiro", rep: 80 },
      { name: "São Paulo", rep: 79 },
      { name: "Internacional", rep: 79 },
      { name: "Corinthians", rep: 78 },
      { name: "Fluminense", rep: 78 },
      { name: "Grêmio", rep: 78 },
      { name: "Cruzeiro", rep: 78 },
      { name: "Fortaleza", rep: 77 },
      { name: "Bahia", rep: 77 },
      { name: "Santos FC", rep: 76 },
      { name: "Vasco da Gama", rep: 75 },
      { name: "Athletico Paranaense", rep: 75 },
      { name: "Red Bull Bragantino", rep: 74 },
      { name: "Vitória", rep: 72 },
      { name: "Juventude", rep: 71 },
    ],
  },
  {
    league: "Série B",
    country: "Brazil",
    region: "SOUTH_AMERICA",
    divisionLevel: 2,
    calendarYearSeason: true,
    promotionSpots: 4,
    playoffSpots: 0,
    relegationSpots: 4,
    continentalSpots: 0,
    clubs: [
      { name: "Coritiba", rep: 69 },
      { name: "Goiás", rep: 68 },
      { name: "América Mineiro", rep: 68 },
      { name: "Ceará", rep: 68 },
      { name: "Sport Recife", rep: 68 },
      { name: "Criciúma", rep: 67 },
      { name: "Atlético Goianiense", rep: 67 },
      { name: "Cuiabá", rep: 67 },
      { name: "Avaí", rep: 66 },
      { name: "Vila Nova", rep: 66 },
      { name: "Novorizontino", rep: 66 },
      { name: "Chapecoense", rep: 65 },
      { name: "CRB", rep: 65 },
      { name: "Operário Ferroviário", rep: 64 },
      { name: "Paysandu", rep: 64 },
      { name: "Amazonas FC", rep: 63 },
    ],
  },
  {
    league: "Série C",
    country: "Brazil",
    region: "SOUTH_AMERICA",
    divisionLevel: 3,
    calendarYearSeason: true,
    promotionSpots: 4,
    playoffSpots: 0,
    relegationSpots: 4,
    continentalSpots: 0,
    clubs: [
      { name: "Náutico", rep: 61 },
      { name: "Clube do Remo", rep: 61 },
      { name: "Figueirense", rep: 60 },
      { name: "Londrina", rep: 60 },
      { name: "Ponte Preta", rep: 61 },
      { name: "Guarani FC", rep: 60 },
      { name: "ABC FC", rep: 59 },
      { name: "CSA", rep: 59 },
      { name: "Botafogo-PB", rep: 59 },
      { name: "São Bernardo", rep: 59 },
      { name: "Confiança", rep: 58 },
      { name: "Tombense", rep: 58 },
      { name: "Ypiranga-RS", rep: 57 },
      { name: "SER Caxias", rep: 57 },
    ],
  },

  // ==================== ARGENTINA (TIERS 1–3, CALENDAR SEASON) ====================
  {
    league: "Argentine Primera División",
    country: "Argentina",
    region: "SOUTH_AMERICA",
    divisionLevel: 1,
    calendarYearSeason: true,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 2,
    continentalSpots: 6,
    clubs: [
      { name: "River Plate", rep: 82 },
      { name: "Boca Juniors", rep: 81 },
      { name: "Racing Club", rep: 79 },
      { name: "Vélez Sarsfield", rep: 78 },
      { name: "Estudiantes", rep: 77 },
      { name: "Talleres", rep: 77 },
      { name: "Independiente", rep: 76 },
      { name: "San Lorenzo", rep: 75 },
      { name: "Huracán", rep: 75 },
      { name: "Lanús", rep: 75 },
      { name: "Rosario Central", rep: 75 },
      { name: "Argentinos Juniors", rep: 74 },
      { name: "Defensa y Justicia", rep: 74 },
      { name: "Newell's Old Boys", rep: 73 },
      { name: "Godoy Cruz", rep: 73 },
      { name: "Belgrano", rep: 72 },
    ],
  },
  {
    league: "Primera Nacional",
    country: "Argentina",
    region: "SOUTH_AMERICA",
    divisionLevel: 2,
    calendarYearSeason: true,
    promotionSpots: 2,
    playoffSpots: 6,
    relegationSpots: 2,
    continentalSpots: 0,
    clubs: [
      { name: "San Martín de Tucumán", rep: 67 },
      { name: "Colón de Santa Fe", rep: 67 },
      { name: "Quilmes", rep: 66 },
      { name: "Ferro Carril Oeste", rep: 66 },
      { name: "Gimnasia de Mendoza", rep: 65 },
      { name: "Chacarita Juniors", rep: 65 },
      { name: "Atlanta", rep: 64 },
      { name: "Nueva Chicago", rep: 64 },
      { name: "Temperley", rep: 64 },
      { name: "Patronato", rep: 64 },
      { name: "All Boys", rep: 63 },
      { name: "Deportivo Morón", rep: 63 },
      { name: "Arsenal de Sarandí", rep: 63 },
      { name: "Almirante Brown", rep: 62 },
    ],
  },
  {
    league: "Primera B Metropolitana",
    country: "Argentina",
    region: "SOUTH_AMERICA",
    divisionLevel: 3,
    calendarYearSeason: true,
    promotionSpots: 2,
    playoffSpots: 4,
    relegationSpots: 2,
    continentalSpots: 0,
    clubs: [
      { name: "Los Andes", rep: 58 },
      { name: "Colegiales", rep: 58 },
      { name: "Argentino de Quilmes", rep: 57 },
      { name: "Deportivo Armenio", rep: 57 },
      { name: "Comunicaciones", rep: 56 },
      { name: "Excursionistas", rep: 56 },
      { name: "Flandria", rep: 56 },
      { name: "Dock Sud", rep: 55 },
      { name: "Acassuso", rep: 55 },
      { name: "Villa San Carlos", rep: 54 },
      { name: "Sacachispas", rep: 54 },
      { name: "UAI Urquiza", rep: 54 },
    ],
  },

  // ==================== ENGLAND TIER 7 (STEP 3 NON-LEAGUE) ====================
  {
    league: "Northern / Southern / Isthmian Premier",
    country: "England",
    region: "EUROPE",
    divisionLevel: 7,
    calendarYearSeason: false,
    promotionSpots: 2,
    playoffSpots: 4,
    relegationSpots: 3,
    continentalSpots: 0,
    clubs: [
      { name: "Macclesfield", rep: 49 },
      { name: "Dulwich Hamlet", rep: 48 },
      { name: "AFC Telford United", rep: 48 },
      { name: "Billericay Town", rep: 48 },
      { name: "Worksop Town", rep: 47 },
      { name: "Ilkeston Town", rep: 47 },
      { name: "Stourbridge", rep: 47 },
      { name: "Kettering Town", rep: 47 },
      { name: "Chatham Town", rep: 46 },
      { name: "Lewes", rep: 46 },
      { name: "Folkestone Invicta", rep: 46 },
      { name: "Merthyr Town", rep: 46 },
      { name: "Gloucester City", rep: 46 },
      { name: "Banbury United", rep: 45 },
      { name: "Hashtag United", rep: 45 },
      { name: "Hendon", rep: 45 },
    ],
  },

  // ==================== SPAIN TIER 5 ====================
  {
    league: "Tercera Federación",
    country: "Spain",
    region: "EUROPE",
    divisionLevel: 5,
    calendarYearSeason: false,
    promotionSpots: 2,
    playoffSpots: 4,
    relegationSpots: 3,
    continentalSpots: 0,
    clubs: [
      { name: "Real Oviedo Vetusta", rep: 54 },
      { name: "CD Toledo", rep: 54 },
      { name: "CE L'Hospitalet", rep: 53 },
      { name: "CD Badajoz", rep: 53 },
      { name: "SD Beasain", rep: 52 },
      { name: "Racing Rioja", rep: 52 },
      { name: "CD Mensajero", rep: 52 },
      { name: "CP Villarrobledo", rep: 51 },
      { name: "UD San Pedro", rep: 51 },
      { name: "Atlético Mancha Real", rep: 51 },
      { name: "CD Cayón", rep: 50 },
      { name: "CF Peralada", rep: 50 },
    ],
  },

  // ==================== GERMANY TIER 5 ====================
  {
    league: "Oberliga",
    country: "Germany",
    region: "EUROPE",
    divisionLevel: 5,
    calendarYearSeason: false,
    promotionSpots: 2,
    playoffSpots: 2,
    relegationSpots: 3,
    continentalSpots: 0,
    clubs: [
      { name: "Altona 93", rep: 53 },
      { name: "Tennis Borussia Berlin", rep: 53 },
      { name: "TuS Koblenz", rep: 53 },
      { name: "VfR Mannheim", rep: 52 },
      { name: "Sonnenhof Großaspach", rep: 53 },
      { name: "SSV Reutlingen", rep: 52 },
      { name: "BFC Preussen", rep: 51 },
      { name: "Eintracht Rheine", rep: 51 },
      { name: "Westfalia Rhynern", rep: 51 },
      { name: "VfB Hilden", rep: 50 },
      { name: "1. FC Kleve", rep: 50 },
      { name: "SV Atlas Delmenhorst", rep: 50 },
    ],
  },

  // ==================== ITALY TIER 5 ====================
  {
    league: "Eccellenza",
    country: "Italy",
    region: "EUROPE",
    divisionLevel: 5,
    calendarYearSeason: false,
    promotionSpots: 2,
    playoffSpots: 4,
    relegationSpots: 3,
    continentalSpots: 0,
    clubs: [
      { name: "Pavia 1911", rep: 52 },
      { name: "Barletta 1922", rep: 53 },
      { name: "Savoia 1908", rep: 52 },
      { name: "Viareggio Calcio", rep: 52 },
      { name: "Maceratese", rep: 51 },
      { name: "Alessandria Calcio", rep: 52 },
      { name: "Casale FBC", rep: 51 },
      { name: "Seregno Calcio", rep: 51 },
      { name: "Montevarchi", rep: 51 },
      { name: "Viterbese", rep: 50 },
      { name: "Vastese", rep: 50 },
      { name: "Bisceglie", rep: 50 },
    ],
  },

  // ==================== FRANCE TIER 5 ====================
  {
    league: "National 3",
    country: "France",
    region: "EUROPE",
    divisionLevel: 5,
    calendarYearSeason: false,
    promotionSpots: 2,
    playoffSpots: 2,
    relegationSpots: 3,
    continentalSpots: 0,
    clubs: [
      { name: "Racing Club de France", rep: 54 },
      { name: "CS Sedan Ardennes", rep: 53 },
      { name: "FC Mulhouse", rep: 52 },
      { name: "Tours FC", rep: 52 },
      { name: "SO Romorantin", rep: 52 },
      { name: "Stade Poitevin", rep: 51 },
      { name: "US Colomiers", rep: 51 },
      { name: "Jura Sud Foot", rep: 51 },
      { name: "AS Saint-Priest", rep: 51 },
      { name: "FC Gueugnon", rep: 50 },
      { name: "Évian Thonon", rep: 50 },
      { name: "US Roye-Noyon", rep: 49 },
    ],
  },

  // ==================== SCOTLAND TIER 4 ====================
  {
    league: "Scottish League Two",
    country: "Scotland",
    region: "EUROPE",
    divisionLevel: 4,
    calendarYearSeason: false,
    promotionSpots: 1,
    playoffSpots: 3,
    relegationSpots: 1,
    continentalSpots: 0,
    clubs: [
      { name: "Peterhead", rep: 54 },
      { name: "East Fife", rep: 54 },
      { name: "Clyde", rep: 53 },
      { name: "Edinburgh City", rep: 53 },
      { name: "Elgin City", rep: 52 },
      { name: "Forfar Athletic", rep: 52 },
      { name: "The Spartans", rep: 52 },
      { name: "Stirling Albion", rep: 52 },
      { name: "Stranraer", rep: 51 },
      { name: "Bonnyrigg Rose", rep: 51 },
    ],
  },

  // ==================== BRAZIL TIER 4 ====================
  {
    league: "Série D",
    country: "Brazil",
    region: "SOUTH_AMERICA",
    divisionLevel: 4,
    calendarYearSeason: true,
    promotionSpots: 4,
    playoffSpots: 0,
    relegationSpots: 0,
    continentalSpots: 0,
    clubs: [
      { name: "Santa Cruz", rep: 58 },
      { name: "Portuguesa-SP", rep: 58 },
      { name: "América-RN", rep: 57 },
      { name: "Joinville", rep: 57 },
      { name: "Brasil de Pelotas", rep: 56 },
      { name: "Paraná Clube", rep: 56 },
      { name: "Treze", rep: 55 },
      { name: "Inter de Limeira", rep: 56 },
      { name: "Santo André", rep: 55 },
      { name: "ASA de Arapiraca", rep: 55 },
      { name: "Moto Club", rep: 54 },
      { name: "Rio Branco-ES", rep: 54 },
    ],
  },

  // ==================== BELGIUM (TIERS 1–3) ====================
  {
    league: "Belgian Pro League",
    country: "Belgium",
    region: "EUROPE",
    divisionLevel: 1,
    calendarYearSeason: false,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 2,
    continentalSpots: 5,
    clubs: [
      { name: "Club Brugge", rep: 79 },
      { name: "Union Saint-Gilloise", rep: 77 },
      { name: "Anderlecht", rep: 77 },
      { name: "KRC Genk", rep: 76 },
      { name: "Royal Antwerp", rep: 76 },
      { name: "KAA Gent", rep: 75 },
      { name: "Cercle Brugge", rep: 73 },
      { name: "Standard Liège", rep: 72 },
      { name: "KV Mechelen", rep: 71 },
      { name: "Charleroi", rep: 71 },
      { name: "Sint-Truiden", rep: 70 },
      { name: "OH Leuven", rep: 70 },
      { name: "Westerlo", rep: 70 },
      { name: "KV Kortrijk", rep: 68 },
      { name: "Dender", rep: 67 },
      { name: "Beerschot", rep: 67 },
    ],
  },
  {
    league: "Challenger Pro League",
    country: "Belgium",
    region: "EUROPE",
    divisionLevel: 2,
    calendarYearSeason: false,
    promotionSpots: 2,
    playoffSpots: 4,
    relegationSpots: 2,
    continentalSpots: 0,
    clubs: [
      { name: "Zulte Waregem", rep: 66 },
      { name: "RWDM", rep: 66 },
      { name: "Lommel SK", rep: 65 },
      { name: "KMSK Deinze", rep: 64 },
      { name: "Beveren", rep: 64 },
      { name: "KAS Eupen", rep: 64 },
      { name: "Patro Eisden", rep: 63 },
      { name: "RFC Liège", rep: 63 },
      { name: "Lierse Kempenzonen", rep: 62 },
      { name: "Club NXT", rep: 62 },
      { name: "Jong Genk", rep: 61 },
      { name: "RSCA Futures", rep: 61 },
      { name: "Lokeren-Temse", rep: 61 },
      { name: "RAAL La Louvière", rep: 61 },
    ],
  },
  {
    league: "Belgian First National",
    country: "Belgium",
    region: "EUROPE",
    divisionLevel: 3,
    calendarYearSeason: false,
    promotionSpots: 2,
    playoffSpots: 2,
    relegationSpots: 3,
    continentalSpots: 0,
    clubs: [
      { name: "Knokke FC", rep: 57 },
      { name: "Olympic Charleroi", rep: 57 },
      { name: "Royal Excelsior Virton", rep: 57 },
      { name: "KVV Thes Sport", rep: 56 },
      { name: "KFC Dessel Sport", rep: 56 },
      { name: "KSK Heist", rep: 55 },
      { name: "KVK Tienen", rep: 55 },
      { name: "RAEC Mons", rep: 56 },
      { name: "RFC Tournai", rep: 55 },
      { name: "Tubize-Braine", rep: 55 },
      { name: "Hoogstraten VV", rep: 54 },
      { name: "Jong AA Gent", rep: 55 },
    ],
  },

  // ==================== TURKEY (TIERS 1–3) ====================
  {
    league: "Süper Lig",
    country: "Turkey",
    region: "EASTERN_EUROPE",
    divisionLevel: 1,
    calendarYearSeason: false,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 3,
    continentalSpots: 5,
    clubs: [
      { name: "Galatasaray", rep: 82 },
      { name: "Fenerbahçe", rep: 81 },
      { name: "Beşiktaş", rep: 78 },
      { name: "Trabzonspor", rep: 76 },
      { name: "İstanbul Başakşehir", rep: 74 },
      { name: "Samsunspor", rep: 72 },
      { name: "Göztepe", rep: 72 },
      { name: "Eyüpspor", rep: 71 },
      { name: "Kasımpaşa", rep: 71 },
      { name: "Antalyaspor", rep: 71 },
      { name: "Alanyaspor", rep: 70 },
      { name: "Konyaspor", rep: 70 },
      { name: "Sivasspor", rep: 70 },
      { name: "Çaykur Rizespor", rep: 70 },
      { name: "Gaziantep FK", rep: 69 },
      { name: "Kayserispor", rep: 69 },
    ],
  },
  {
    league: "TFF 1. Lig",
    country: "Turkey",
    region: "EASTERN_EUROPE",
    divisionLevel: 2,
    calendarYearSeason: false,
    promotionSpots: 2,
    playoffSpots: 4,
    relegationSpots: 3,
    continentalSpots: 0,
    clubs: [
      { name: "Kocaelispor", rep: 67 },
      { name: "Fatih Karagümrük", rep: 67 },
      { name: "Ankaragücü", rep: 67 },
      { name: "Gençlerbirliği", rep: 66 },
      { name: "Erzurumspor FK", rep: 65 },
      { name: "Sakaryaspor", rep: 65 },
      { name: "İstanbulspor", rep: 65 },
      { name: "Bandırmaspor", rep: 64 },
      { name: "Boluspor", rep: 64 },
      { name: "Ümraniyespor", rep: 64 },
      { name: "Manisa FK", rep: 63 },
      { name: "Pendikspor", rep: 64 },
      { name: "Çorum FK", rep: 63 },
      { name: "Amed SK", rep: 63 },
    ],
  },
  {
    league: "TFF 2. Lig",
    country: "Turkey",
    region: "EASTERN_EUROPE",
    divisionLevel: 3,
    calendarYearSeason: false,
    promotionSpots: 2,
    playoffSpots: 4,
    relegationSpots: 3,
    continentalSpots: 0,
    clubs: [
      { name: "Bursaspor", rep: 62 },
      { name: "Altay", rep: 60 },
      { name: "Vanspor FK", rep: 59 },
      { name: "Elazığspor", rep: 59 },
      { name: "Sarıyer", rep: 59 },
      { name: "Kastamonuspor", rep: 58 },
      { name: "1461 Trabzon", rep: 58 },
      { name: "Bucaspor 1928", rep: 58 },
      { name: "Batman Petrolspor", rep: 58 },
      { name: "Menemen FK", rep: 57 },
      { name: "Altınordu", rep: 59 },
      { name: "Giresunspor", rep: 57 },
    ],
  },

  // ==================== USA (TIERS 1–3, CALENDAR SEASON) ====================
  {
    league: "MLS",
    country: "USA",
    region: "NORTH_AMERICA",
    divisionLevel: 1,
    calendarYearSeason: true,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 0,
    continentalSpots: 5,
    clubs: [
      { name: "Inter Miami", rep: 78 },
      { name: "LAFC", rep: 77 },
      { name: "Columbus Crew", rep: 76 },
      { name: "LA Galaxy", rep: 76 },
      { name: "FC Cincinnati", rep: 75 },
      { name: "Seattle Sounders", rep: 75 },
      { name: "New York Red Bulls", rep: 74 },
      { name: "Philadelphia Union", rep: 74 },
      { name: "Atlanta United", rep: 74 },
      { name: "New York City FC", rep: 73 },
      { name: "Orlando City", rep: 73 },
      { name: "Portland Timbers", rep: 73 },
      { name: "Minnesota United", rep: 72 },
      { name: "FC Dallas", rep: 72 },
      { name: "Sporting Kansas City", rep: 71 },
      { name: "Houston Dynamo", rep: 72 },
    ],
  },
  {
    league: "USL Championship",
    country: "USA",
    region: "NORTH_AMERICA",
    divisionLevel: 2,
    calendarYearSeason: true,
    promotionSpots: 0,
    playoffSpots: 8,
    relegationSpots: 0,
    continentalSpots: 0,
    clubs: [
      { name: "Louisville City FC", rep: 65 },
      { name: "Sacramento Republic", rep: 64 },
      { name: "Tampa Bay Rowdies", rep: 64 },
      { name: "Phoenix Rising", rep: 64 },
      { name: "Charleston Battery", rep: 63 },
      { name: "Colorado Springs Switchbacks", rep: 63 },
      { name: "New Mexico United", rep: 63 },
      { name: "San Antonio FC", rep: 63 },
      { name: "Pittsburgh Riverhounds", rep: 62 },
      { name: "Indy Eleven", rep: 62 },
      { name: "Detroit City FC", rep: 62 },
      { name: "Oakland Roots", rep: 61 },
      { name: "Orange County SC", rep: 61 },
      { name: "Birmingham Legion", rep: 61 },
    ],
  },
  {
    league: "USL League One",
    country: "USA",
    region: "NORTH_AMERICA",
    divisionLevel: 3,
    calendarYearSeason: true,
    promotionSpots: 0,
    playoffSpots: 6,
    relegationSpots: 0,
    continentalSpots: 0,
    clubs: [
      { name: "Union Omaha", rep: 57 },
      { name: "Forward Madison", rep: 56 },
      { name: "Greenville Triumph", rep: 56 },
      { name: "Richmond Kickers", rep: 56 },
      { name: "Chattanooga Red Wolves", rep: 55 },
      { name: "South Georgia Tormenta", rep: 55 },
      { name: "Charlotte Independence", rep: 55 },
      { name: "Northern Colorado Hailstorm", rep: 55 },
      { name: "One Knoxville SC", rep: 54 },
      { name: "Spokane Velocity", rep: 54 },
      { name: "Lexington SC", rep: 54 },
      { name: "Central Valley Fuego", rep: 53 },
    ],
  },

  // ==================== MEXICO (TIERS 1–2) ====================
  {
    league: "Liga MX",
    country: "Mexico",
    region: "NORTH_AMERICA",
    divisionLevel: 1,
    calendarYearSeason: false,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 2,
    continentalSpots: 4,
    clubs: [
      { name: "Club América", rep: 79 },
      { name: "Monterrey", rep: 78 },
      { name: "Tigres UANL", rep: 78 },
      { name: "Cruz Azul", rep: 77 },
      { name: "Toluca", rep: 76 },
      { name: "Chivas Guadalajara", rep: 76 },
      { name: "Pachuca", rep: 75 },
      { name: "Pumas UNAM", rep: 74 },
      { name: "Club León", rep: 74 },
      { name: "Santos Laguna", rep: 72 },
      { name: "Atlas", rep: 72 },
      { name: "Tijuana", rep: 72 },
      { name: "Necaxa", rep: 71 },
      { name: "Atlético San Luis", rep: 71 },
      { name: "Puebla", rep: 70 },
      { name: "Querétaro", rep: 69 },
    ],
  },
  {
    league: "Liga de Expansión MX",
    country: "Mexico",
    region: "NORTH_AMERICA",
    divisionLevel: 2,
    calendarYearSeason: false,
    promotionSpots: 2,
    playoffSpots: 4,
    relegationSpots: 0,
    continentalSpots: 0,
    clubs: [
      { name: "Atlante", rep: 66 },
      { name: "Leones Negros", rep: 65 },
      { name: "Celaya", rep: 65 },
      { name: "Atlético Morelia", rep: 65 },
      { name: "Tapatío", rep: 64 },
      { name: "Venados FC", rep: 63 },
      { name: "Mineros de Zacatecas", rep: 63 },
      { name: "Cancún FC", rep: 63 },
      { name: "Dorados de Sinaloa", rep: 62 },
      { name: "Correcaminos UAT", rep: 62 },
      { name: "Tampico Madero", rep: 62 },
      { name: "Alebrijes de Oaxaca", rep: 61 },
    ],
  },

  // ==================== JAPAN (TIERS 1–3, CALENDAR SEASON) ====================
  {
    league: "J1 League",
    country: "Japan",
    region: "ASIA",
    divisionLevel: 1,
    calendarYearSeason: true,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 3,
    continentalSpots: 4,
    clubs: [
      { name: "Vissel Kobe", rep: 76 },
      { name: "Sanfrecce Hiroshima", rep: 75 },
      { name: "Yokohama F. Marinos", rep: 75 },
      { name: "Kawasaki Frontale", rep: 75 },
      { name: "Urawa Red Diamonds", rep: 74 },
      { name: "Kashima Antlers", rep: 74 },
      { name: "Gamba Osaka", rep: 73 },
      { name: "Cerezo Osaka", rep: 73 },
      { name: "FC Tokyo", rep: 73 },
      { name: "Nagoya Grampus", rep: 72 },
      { name: "Machida Zelvia", rep: 72 },
      { name: "Tokyo Verdy", rep: 71 },
      { name: "Avispa Fukuoka", rep: 71 },
      { name: "Kashiwa Reysol", rep: 71 },
      { name: "Shonan Bellmare", rep: 70 },
      { name: "Albirex Niigata", rep: 70 },
    ],
  },
  {
    league: "J2 League",
    country: "Japan",
    region: "ASIA",
    divisionLevel: 2,
    calendarYearSeason: true,
    promotionSpots: 2,
    playoffSpots: 4,
    relegationSpots: 3,
    continentalSpots: 0,
    clubs: [
      { name: "Shimizu S-Pulse", rep: 69 },
      { name: "Yokohama FC", rep: 68 },
      { name: "V-Varen Nagasaki", rep: 67 },
      { name: "Vegalta Sendai", rep: 67 },
      { name: "Montedio Yamagata", rep: 66 },
      { name: "JEF United Chiba", rep: 66 },
      { name: "Fagiano Okayama", rep: 66 },
      { name: "Ventforet Kofu", rep: 65 },
      { name: "Tokushima Vortis", rep: 65 },
      { name: "Oita Trinita", rep: 65 },
      { name: "Mito HollyHock", rep: 64 },
      { name: "Roasso Kumamoto", rep: 64 },
      { name: "Blaublitz Akita", rep: 63 },
      { name: "Fujieda MYFC", rep: 63 },
    ],
  },
  {
    league: "J3 League",
    country: "Japan",
    region: "ASIA",
    divisionLevel: 3,
    calendarYearSeason: true,
    promotionSpots: 2,
    playoffSpots: 4,
    relegationSpots: 2,
    continentalSpots: 0,
    clubs: [
      { name: "Omiya Ardija", rep: 63 },
      { name: "FC Imabari", rep: 61 },
      { name: "Kataller Toyama", rep: 60 },
      { name: "Matsumoto Yamaga", rep: 61 },
      { name: "FC Gifu", rep: 60 },
      { name: "Fukushima United", rep: 59 },
      { name: "Giravanz Kitakyushu", rep: 59 },
      { name: "FC Osaka", rep: 59 },
      { name: "SC Sagamihara", rep: 58 },
      { name: "Gainare Tottori", rep: 58 },
      { name: "Zweigen Kanazawa", rep: 59 },
      { name: "AC Nagano Parceiro", rep: 58 },
    ],
  },

  // ==================== DENMARK (TIERS 1–2) ====================
  {
    league: "Danish Superliga",
    country: "Denmark",
    region: "EUROPE",
    divisionLevel: 1,
    calendarYearSeason: false,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 2,
    continentalSpots: 4,
    clubs: [
      { name: "FC Copenhagen", rep: 78 },
      { name: "FC Midtjylland", rep: 76 },
      { name: "Brøndby IF", rep: 75 },
      { name: "FC Nordsjælland", rep: 74 },
      { name: "AGF Aarhus", rep: 72 },
      { name: "Silkeborg IF", rep: 71 },
      { name: "Randers FC", rep: 70 },
      { name: "Viborg FF", rep: 70 },
      { name: "AaB Aalborg", rep: 69 },
      { name: "Lyngby BK", rep: 68 },
      { name: "Vejle BK", rep: 68 },
      { name: "Sønderjyske", rep: 67 },
    ],
  },
  {
    league: "Danish 1st Division",
    country: "Denmark",
    region: "EUROPE",
    divisionLevel: 2,
    calendarYearSeason: false,
    promotionSpots: 2,
    playoffSpots: 0,
    relegationSpots: 2,
    continentalSpots: 0,
    clubs: [
      { name: "OB Odense", rep: 68 },
      { name: "AC Horsens", rep: 65 },
      { name: "Esbjerg fB", rep: 65 },
      { name: "FC Fredericia", rep: 64 },
      { name: "Kolding IF", rep: 63 },
      { name: "Hvidovre IF", rep: 64 },
      { name: "Hobro IK", rep: 62 },
      { name: "Hillerød Fodbold", rep: 62 },
      { name: "HB Køge", rep: 61 },
      { name: "B.93 Copenhagen", rep: 61 },
      { name: "Vendsyssel FF", rep: 61 },
      { name: "FC Roskilde", rep: 60 },
    ],
  },

  // ==================== POLAND (TIERS 1–2) ====================
  {
    league: "Polish Ekstraklasa",
    country: "Poland",
    region: "EASTERN_EUROPE",
    divisionLevel: 1,
    calendarYearSeason: false,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 3,
    continentalSpots: 4,
    clubs: [
      { name: "Legia Warsaw", rep: 75 },
      { name: "Lech Poznań", rep: 75 },
      { name: "Raków Częstochowa", rep: 74 },
      { name: "Jagiellonia Białystok", rep: 74 },
      { name: "Pogoń Szczecin", rep: 73 },
      { name: "Śląsk Wrocław", rep: 72 },
      { name: "Cracovia", rep: 71 },
      { name: "Górnik Zabrze", rep: 71 },
      { name: "Piast Gliwice", rep: 70 },
      { name: "Widzew Łódź", rep: 70 },
      { name: "Zagłębie Lubin", rep: 70 },
      { name: "Motor Lublin", rep: 69 },
      { name: "Korona Kielce", rep: 68 },
      { name: "Lechia Gdańsk", rep: 69 },
    ],
  },
  {
    league: "Polish I Liga",
    country: "Poland",
    region: "EASTERN_EUROPE",
    divisionLevel: 2,
    calendarYearSeason: false,
    promotionSpots: 2,
    playoffSpots: 4,
    relegationSpots: 3,
    continentalSpots: 0,
    clubs: [
      { name: "Wisła Kraków", rep: 68 },
      { name: "Arka Gdynia", rep: 66 },
      { name: "Bruk-Bet Termalica", rep: 66 },
      { name: "Ruch Chorzów", rep: 66 },
      { name: "Miedź Legnica", rep: 65 },
      { name: "ŁKS Łódź", rep: 65 },
      { name: "Wisła Płock", rep: 65 },
      { name: "GKS Tychy", rep: 64 },
      { name: "Polonia Warsaw", rep: 64 },
      { name: "Stal Rzeszów", rep: 63 },
      { name: "Górnik Łęczna", rep: 63 },
      { name: "Warta Poznań", rep: 63 },
    ],
  },

  // ==================== CROATIA (TIERS 1–2) ====================
  {
    league: "Croatian HNL",
    country: "Croatia",
    region: "EASTERN_EUROPE",
    divisionLevel: 1,
    calendarYearSeason: false,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 1,
    continentalSpots: 4,
    clubs: [
      { name: "Dinamo Zagreb", rep: 78 },
      { name: "Hajduk Split", rep: 75 },
      { name: "HNK Rijeka", rep: 74 },
      { name: "NK Osijek", rep: 72 },
      { name: "NK Lokomotiva", rep: 70 },
      { name: "NK Varaždin", rep: 69 },
      { name: "Istra 1961", rep: 69 },
      { name: "Slaven Belupo", rep: 68 },
      { name: "HNK Gorica", rep: 68 },
      { name: "HNK Šibenik", rep: 67 },
    ],
  },
  {
    league: "Croatian Prva NL",
    country: "Croatia",
    region: "EASTERN_EUROPE",
    divisionLevel: 2,
    calendarYearSeason: false,
    promotionSpots: 1,
    playoffSpots: 0,
    relegationSpots: 2,
    continentalSpots: 0,
    clubs: [
      { name: "Vukovar 1991", rep: 63 },
      { name: "Opatija", rep: 62 },
      { name: "NK Rudeš", rep: 63 },
      { name: "Cibalia Vinkovci", rep: 62 },
      { name: "BSK Bijelo Brdo", rep: 61 },
      { name: "NK Jarun", rep: 61 },
      { name: "NK Dugopolje", rep: 60 },
      { name: "Sesvete", rep: 60 },
      { name: "Croatia Zmijavci", rep: 59 },
      { name: "Orijent Rijeka", rep: 60 },
    ],
  },

  // ==================== MOROCCO (TIERS 1–2) ====================
  {
    league: "Botola Pro",
    country: "Morocco",
    region: "AFRICA",
    divisionLevel: 1,
    calendarYearSeason: false,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 2,
    continentalSpots: 4,
    clubs: [
      { name: "Wydad Casablanca", rep: 75 },
      { name: "Raja Casablanca", rep: 75 },
      { name: "AS FAR Rabat", rep: 74 },
      { name: "RS Berkane", rep: 74 },
      { name: "FUS Rabat", rep: 71 },
      { name: "MAS Fès", rep: 70 },
      { name: "Olympic Safi", rep: 69 },
      { name: "Hassania Agadir", rep: 69 },
      { name: "Ittihad Tanger", rep: 69 },
      { name: "Moghreb Tétouan", rep: 68 },
      { name: "Union Touarga", rep: 68 },
      { name: "Difaâ El Jadida", rep: 68 },
      { name: "COD Meknès", rep: 67 },
      { name: "Chabab Mohammédia", rep: 67 },
    ],
  },
  {
    league: "Botola 2",
    country: "Morocco",
    region: "AFRICA",
    divisionLevel: 2,
    calendarYearSeason: false,
    promotionSpots: 2,
    playoffSpots: 2,
    relegationSpots: 2,
    continentalSpots: 0,
    clubs: [
      { name: "Kawkab Marrakech", rep: 64 },
      { name: "Olympique Khouribga", rep: 64 },
      { name: "Mouloudia Oujda", rep: 63 },
      { name: "Kénitra AC", rep: 63 },
      { name: "Youssoufia Berrechid", rep: 62 },
      { name: "Racing Casablanca", rep: 62 },
      { name: "Stade Marocain", rep: 62 },
      { name: "Raja Beni Mellal", rep: 61 },
      { name: "Widad Fès", rep: 61 },
      { name: "Olympique Dcheira", rep: 61 },
      { name: "Chabab Atlas Khénifra", rep: 60 },
      { name: "USM Oujda", rep: 60 },
    ],
  },

  // ==================== EGYPT (TIERS 1–2) ====================
  {
    league: "Egyptian Premier League",
    country: "Egypt",
    region: "AFRICA",
    divisionLevel: 1,
    calendarYearSeason: false,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 3,
    continentalSpots: 4,
    clubs: [
      { name: "Al Ahly", rep: 78 },
      { name: "Pyramids FC", rep: 76 },
      { name: "Zamalek", rep: 75 },
      { name: "Al Masry", rep: 72 },
      { name: "Modern Sport FC", rep: 71 },
      { name: "Ceramica Cleopatra", rep: 71 },
      { name: "Smouha", rep: 70 },
      { name: "ENPPI", rep: 70 },
      { name: "Al Ittihad Alexandria", rep: 70 },
      { name: "ZED FC", rep: 70 },
      { name: "Ismaily", rep: 69 },
      { name: "National Bank of Egypt", rep: 69 },
      { name: "El Gouna", rep: 68 },
      { name: "Pharco FC", rep: 68 },
    ],
  },
  {
    league: "Egyptian Second Division A",
    country: "Egypt",
    region: "AFRICA",
    divisionLevel: 2,
    calendarYearSeason: false,
    promotionSpots: 3,
    playoffSpots: 0,
    relegationSpots: 3,
    continentalSpots: 0,
    clubs: [
      { name: "Wadi Degla", rep: 65 },
      { name: "Al Mokawloon", rep: 65 },
      { name: "Baladiyat El Mahalla", rep: 64 },
      { name: "El Dakhleya", rep: 63 },
      { name: "Tersana", rep: 63 },
      { name: "Suez SC", rep: 62 },
      { name: "Aswan SC", rep: 62 },
      { name: "El Qanah", rep: 62 },
      { name: "Abou Qir Semad", rep: 61 },
      { name: "La Viena FC", rep: 61 },
      { name: "Proxy SC", rep: 61 },
      { name: "Tanta SC", rep: 60 },
    ],
  },

  // ==================== ADDITIONAL EUROPEAN TOP FLIGHTS ====================
  {
    league: "Austrian Bundesliga",
    country: "Austria",
    region: "EUROPE",
    divisionLevel: 1,
    calendarYearSeason: false,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 1,
    continentalSpots: 4,
    clubs: [
      { name: "Red Bull Salzburg", rep: 78 },
      { name: "Sturm Graz", rep: 77 },
      { name: "Rapid Wien", rep: 74 },
      { name: "LASK", rep: 73 },
      { name: "Austria Wien", rep: 73 },
      { name: "Wolfsberger AC", rep: 71 },
      { name: "TSV Hartberg", rep: 69 },
      { name: "Blau-Weiß Linz", rep: 68 },
      { name: "Austria Klagenfurt", rep: 68 },
      { name: "SCR Altach", rep: 67 },
      { name: "WSG Tirol", rep: 67 },
      { name: "Grazer AK", rep: 67 },
    ],
  },
  {
    league: "Swiss Super League",
    country: "Switzerland",
    region: "EUROPE",
    divisionLevel: 1,
    calendarYearSeason: false,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 1,
    continentalSpots: 4,
    clubs: [
      { name: "Young Boys", rep: 76 },
      { name: "Basel", rep: 75 },
      { name: "Lugano", rep: 74 },
      { name: "Servette", rep: 73 },
      { name: "FC Zürich", rep: 73 },
      { name: "St. Gallen", rep: 72 },
      { name: "Luzern", rep: 71 },
      { name: "Lausanne-Sport", rep: 70 },
      { name: "Sion", rep: 69 },
      { name: "Winterthur", rep: 68 },
      { name: "Grasshopper Zürich", rep: 68 },
      { name: "Yverdon-Sport", rep: 67 },
    ],
  },
  {
    league: "Greek Super League",
    country: "Greece",
    region: "EASTERN_EUROPE",
    divisionLevel: 1,
    calendarYearSeason: false,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 2,
    continentalSpots: 4,
    clubs: [
      { name: "Olympiacos", rep: 79 },
      { name: "PAOK", rep: 77 },
      { name: "AEK Athens", rep: 77 },
      { name: "Panathinaikos", rep: 76 },
      { name: "Aris Thessaloniki", rep: 72 },
      { name: "Asteras Tripolis", rep: 69 },
      { name: "OFI Crete", rep: 69 },
      { name: "Atromitos", rep: 68 },
      { name: "Panetolikos", rep: 67 },
      { name: "Volos", rep: 67 },
      { name: "Lamia", rep: 66 },
      { name: "Panserraikos", rep: 66 },
      { name: "Levadiakos", rep: 65 },
      { name: "Kallithea", rep: 65 },
    ],
  },
  {
    league: "Czech First League",
    country: "Czech Republic",
    region: "EASTERN_EUROPE",
    divisionLevel: 1,
    calendarYearSeason: false,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 2,
    continentalSpots: 4,
    clubs: [
      { name: "Slavia Prague", rep: 78 },
      { name: "Sparta Prague", rep: 78 },
      { name: "Viktoria Plzeň", rep: 76 },
      { name: "Baník Ostrava", rep: 72 },
      { name: "Sigma Olomouc", rep: 70 },
      { name: "Mladá Boleslav", rep: 70 },
      { name: "Slovan Liberec", rep: 69 },
      { name: "Hradec Králové", rep: 68 },
      { name: "Slovácko", rep: 68 },
      { name: "Bohemians 1905", rep: 68 },
      { name: "Jablonec", rep: 68 },
      { name: "Teplice", rep: 67 },
    ],
  },
  {
    league: "Serbian SuperLiga",
    country: "Serbia",
    region: "EASTERN_EUROPE",
    divisionLevel: 1,
    calendarYearSeason: false,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 2,
    continentalSpots: 4,
    clubs: [
      { name: "Red Star Belgrade", rep: 77 },
      { name: "Partizan Belgrade", rep: 74 },
      { name: "TSC Bačka Topola", rep: 71 },
      { name: "Vojvodina", rep: 70 },
      { name: "Čukarički", rep: 69 },
      { name: "Radnički 1923", rep: 68 },
      { name: "Mladost Lučani", rep: 67 },
      { name: "Novi Pazar", rep: 67 },
      { name: "OFK Beograd", rep: 67 },
      { name: "Spartak Subotica", rep: 66 },
      { name: "IMT", rep: 65 },
      { name: "Napredak Kruševac", rep: 65 },
    ],
  },
  {
    league: "Ukrainian Premier League",
    country: "Ukraine",
    region: "EASTERN_EUROPE",
    divisionLevel: 1,
    calendarYearSeason: false,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 2,
    continentalSpots: 4,
    clubs: [
      { name: "Shakhtar Donetsk", rep: 78 },
      { name: "Dynamo Kyiv", rep: 77 },
      { name: "Oleksandriya", rep: 72 },
      { name: "Kryvbas Kryvyi Rih", rep: 71 },
      { name: "Polissya Zhytomyr", rep: 71 },
      { name: "Rukh Lviv", rep: 70 },
      { name: "Karpaty Lviv", rep: 69 },
      { name: "Zorya Luhansk", rep: 69 },
      { name: "LNZ Cherkasy", rep: 68 },
      { name: "Vorskla Poltava", rep: 68 },
      { name: "Kolos Kovalivka", rep: 67 },
      { name: "Veres Rivne", rep: 66 },
    ],
  },
  {
    league: "Russian Premier League",
    country: "Russia",
    region: "EASTERN_EUROPE",
    divisionLevel: 1,
    calendarYearSeason: false,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 2,
    continentalSpots: 0,
    clubs: [
      { name: "Zenit Saint Petersburg", rep: 80 },
      { name: "Krasnodar", rep: 77 },
      { name: "Spartak Moscow", rep: 77 },
      { name: "Dynamo Moscow", rep: 76 },
      { name: "CSKA Moscow", rep: 76 },
      { name: "Lokomotiv Moscow", rep: 75 },
      { name: "Rostov", rep: 72 },
      { name: "Rubin Kazan", rep: 71 },
      { name: "Krylia Sovetov", rep: 70 },
      { name: "Akhmat Grozny", rep: 69 },
      { name: "Khimki", rep: 68 },
      { name: "Akron Tolyatti", rep: 68 },
    ],
  },
  {
    league: "Romanian Liga I",
    country: "Romania",
    region: "EASTERN_EUROPE",
    divisionLevel: 1,
    calendarYearSeason: false,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 2,
    continentalSpots: 4,
    clubs: [
      { name: "FCSB", rep: 74 },
      { name: "CFR Cluj", rep: 73 },
      { name: "Universitatea Craiova", rep: 72 },
      { name: "Rapid București", rep: 71 },
      { name: "Dinamo București", rep: 70 },
      { name: "Universitatea Cluj", rep: 70 },
      { name: "Farul Constanța", rep: 69 },
      { name: "Sepsi OSK", rep: 69 },
      { name: "Petrolul Ploiești", rep: 68 },
      { name: "Oțelul Galați", rep: 68 },
      { name: "Hermannstadt", rep: 67 },
      { name: "UTA Arad", rep: 67 },
    ],
  },
  {
    league: "Swedish Allsvenskan",
    country: "Sweden",
    region: "EUROPE",
    divisionLevel: 1,
    calendarYearSeason: true,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 2,
    continentalSpots: 4,
    clubs: [
      { name: "Malmö FF", rep: 76 },
      { name: "Hammarby IF", rep: 72 },
      { name: "AIK", rep: 72 },
      { name: "Djurgårdens IF", rep: 73 },
      { name: "IF Elfsborg", rep: 72 },
      { name: "BK Häcken", rep: 71 },
      { name: "IFK Göteborg", rep: 70 },
      { name: "Mjällby AIF", rep: 69 },
      { name: "GAIS", rep: 69 },
      { name: "IK Sirius", rep: 68 },
      { name: "IFK Norrköping", rep: 68 },
      { name: "BP Stockholm", rep: 67 },
    ],
  },
  {
    league: "Norwegian Eliteserien",
    country: "Norway",
    region: "EUROPE",
    divisionLevel: 1,
    calendarYearSeason: true,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 2,
    continentalSpots: 4,
    clubs: [
      { name: "FK Bodø/Glimt", rep: 77 },
      { name: "SK Brann", rep: 73 },
      { name: "Viking FK", rep: 72 },
      { name: "Molde FK", rep: 73 },
      { name: "Rosenborg BK", rep: 72 },
      { name: "Fredrikstad FK", rep: 70 },
      { name: "Strømsgodset", rep: 69 },
      { name: "KFUM Oslo", rep: 68 },
      { name: "Sarpsborg 08", rep: 68 },
      { name: "Tromsø IL", rep: 68 },
      { name: "Lillestrøm SK", rep: 68 },
      { name: "Kristiansund BK", rep: 67 },
    ],
  },

  // ==================== SOUTH AMERICA EXTRA TOP FLIGHTS ====================
  {
    league: "Categoría Primera A",
    country: "Colombia",
    region: "SOUTH_AMERICA",
    divisionLevel: 1,
    calendarYearSeason: true,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 2,
    continentalSpots: 6,
    clubs: [
      { name: "Atlético Nacional", rep: 75 },
      { name: "Millonarios", rep: 74 },
      { name: "América de Cali", rep: 73 },
      { name: "Junior FC", rep: 73 },
      { name: "Independiente Santa Fe", rep: 72 },
      { name: "Independiente Medellín", rep: 72 },
      { name: "Deportes Tolima", rep: 71 },
      { name: "Once Caldas", rep: 70 },
      { name: "Deportivo Cali", rep: 69 },
      { name: "Atlético Bucaramanga", rep: 70 },
      { name: "Deportivo Pereira", rep: 69 },
      { name: "La Equidad", rep: 68 },
    ],
  },
  {
    league: "Chilean Primera",
    country: "Chile",
    region: "SOUTH_AMERICA",
    divisionLevel: 1,
    calendarYearSeason: true,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 2,
    continentalSpots: 6,
    clubs: [
      { name: "Colo-Colo", rep: 75 },
      { name: "Universidad de Chile", rep: 74 },
      { name: "Universidad Católica", rep: 73 },
      { name: "Palestino", rep: 70 },
      { name: "Coquimbo Unido", rep: 70 },
      { name: "Everton de Viña del Mar", rep: 69 },
      { name: "Unión Española", rep: 69 },
      { name: "Deportes Iquique", rep: 69 },
      { name: "Audax Italiano", rep: 68 },
      { name: "Huachipato", rep: 68 },
      { name: "Ñublense", rep: 68 },
      { name: "O'Higgins", rep: 67 },
    ],
  },
  {
    league: "Uruguayan Primera",
    country: "Uruguay",
    region: "SOUTH_AMERICA",
    divisionLevel: 1,
    calendarYearSeason: true,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 2,
    continentalSpots: 6,
    clubs: [
      { name: "Peñarol", rep: 75 },
      { name: "Nacional", rep: 75 },
      { name: "Defensor Sporting", rep: 71 },
      { name: "Liverpool Montevideo", rep: 70 },
      { name: "Danubio", rep: 69 },
      { name: "Boston River", rep: 69 },
      { name: "Montevideo Wanderers", rep: 68 },
      { name: "Racing Montevideo", rep: 68 },
      { name: "Cerro Largo", rep: 67 },
      { name: "River Plate Montevideo", rep: 67 },
      { name: "Progreso", rep: 66 },
      { name: "Fénix", rep: 66 },
    ],
  },
  {
    league: "Ecuadorian Serie A",
    country: "Ecuador",
    region: "SOUTH_AMERICA",
    divisionLevel: 1,
    calendarYearSeason: true,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 2,
    continentalSpots: 6,
    clubs: [
      { name: "Independiente del Valle", rep: 76 },
      { name: "LDU Quito", rep: 74 },
      { name: "Barcelona SC", rep: 73 },
      { name: "Emelec", rep: 71 },
      { name: "Universidad Católica Ecuador", rep: 70 },
      { name: "Aucas", rep: 69 },
      { name: "El Nacional", rep: 69 },
      { name: "Macará", rep: 67 },
      { name: "Mushuc Runa", rep: 67 },
      { name: "Orense", rep: 67 },
      { name: "Delfín", rep: 66 },
      { name: "Deportivo Cuenca", rep: 66 },
    ],
  },
  {
    league: "Bolivian Primera",
    country: "Bolivia",
    region: "SOUTH_AMERICA",
    divisionLevel: 1,
    calendarYearSeason: true,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 2,
    continentalSpots: 4,
    clubs: [
      { name: "Bolívar", rep: 73 },
      { name: "The Strongest", rep: 72 },
      { name: "Always Ready", rep: 71 },
      { name: "Blooming", rep: 68 },
      { name: "Oriente Petrolero", rep: 68 },
      { name: "Jorge Wilstermann", rep: 67 },
      { name: "Aurora", rep: 67 },
      { name: "Nacional Potosí", rep: 66 },
      { name: "San Antonio Bulo Bulo", rep: 66 },
      { name: "Universitario de Vinto", rep: 65 },
    ],
  },

  // ==================== ASIA & OCEANIA ====================
  {
    league: "Saudi Pro League",
    country: "Saudi Arabia",
    region: "ASIA",
    divisionLevel: 1,
    calendarYearSeason: false,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 3,
    continentalSpots: 4,
    clubs: [
      { name: "Al-Hilal", rep: 82 },
      { name: "Al-Nassr", rep: 81 },
      { name: "Al-Ittihad", rep: 80 },
      { name: "Al-Ahli", rep: 79 },
      { name: "Al-Qadsiah", rep: 76 },
      { name: "Al-Shabab", rep: 75 },
      { name: "Al-Ettifaq", rep: 74 },
      { name: "Al-Taawoun", rep: 73 },
      { name: "Al-Fateh", rep: 72 },
      { name: "Damac", rep: 71 },
      { name: "Al-Fayha", rep: 71 },
      { name: "Al-Riyadh", rep: 70 },
      { name: "Al-Khaleej", rep: 70 },
      { name: "Al-Okhdood", rep: 69 },
      { name: "NEOM SC", rep: 74 },
      { name: "Al-Kholood", rep: 69 },
    ],
  },
  {
    league: "Saudi First Division League",
    country: "Saudi Arabia",
    region: "ASIA",
    divisionLevel: 2,
    calendarYearSeason: false,
    promotionSpots: 3,
    playoffSpots: 0,
    relegationSpots: 3,
    continentalSpots: 0,
    clubs: [
      { name: "Al-Raed", rep: 68 },
      { name: "Al-Wehda", rep: 68 },
      { name: "Al-Orobah", rep: 67 },
      { name: "Abha", rep: 67 },
      { name: "Al-Tai", rep: 66 },
      { name: "Al-Adalah", rep: 66 },
      { name: "Al-Faisaly", rep: 66 },
      { name: "Al-Hazem", rep: 66 },
      { name: "Al-Arabi SC", rep: 65 },
      { name: "Al-Jabalain", rep: 65 },
      { name: "Al-Bukiryah", rep: 64 },
      { name: "Al-Najma", rep: 64 },
    ],
  },
  {
    league: "K League 1",
    country: "South Korea",
    region: "ASIA",
    divisionLevel: 1,
    calendarYearSeason: true,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 2,
    continentalSpots: 4,
    clubs: [
      { name: "Ulsan HD", rep: 76 },
      { name: "Jeonbuk Hyundai Motors", rep: 75 },
      { name: "FC Seoul", rep: 74 },
      { name: "Pohang Steelers", rep: 74 },
      { name: "Gangwon FC", rep: 73 },
      { name: "Gimcheon Sangmu", rep: 72 },
      { name: "Suwon FC", rep: 71 },
      { name: "Daejeon Hana Citizen", rep: 71 },
      { name: "Jeju United", rep: 70 },
      { name: "Gwangju FC", rep: 71 },
      { name: "Daegu FC", rep: 70 },
      { name: "FC Anyang", rep: 69 },
    ],
  },
  {
    league: "Qatar Stars League",
    country: "Qatar",
    region: "ASIA",
    divisionLevel: 1,
    calendarYearSeason: false,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 2,
    continentalSpots: 4,
    clubs: [
      { name: "Al Sadd", rep: 76 },
      { name: "Al Duhail", rep: 75 },
      { name: "Al Rayyan", rep: 74 },
      { name: "Al Gharafa", rep: 73 },
      { name: "Al Arabi", rep: 71 },
      { name: "Al Wakrah", rep: 71 },
      { name: "Qatar SC", rep: 69 },
      { name: "Al Ahli Doha", rep: 69 },
      { name: "Umm Salal", rep: 68 },
      { name: "Al Shamal", rep: 68 },
      { name: "Al Khor", rep: 67 },
      { name: "Al Shahaniya", rep: 67 },
    ],
  },
  {
    league: "Persian Gulf Pro League",
    country: "Iran",
    region: "ASIA",
    divisionLevel: 1,
    calendarYearSeason: false,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 2,
    continentalSpots: 4,
    clubs: [
      { name: "Persepolis", rep: 75 },
      { name: "Esteghlal", rep: 74 },
      { name: "Sepahan", rep: 74 },
      { name: "Tractor SC", rep: 73 },
      { name: "Foolad", rep: 70 },
      { name: "Gol Gohar", rep: 70 },
      { name: "Aluminium Arak", rep: 68 },
      { name: "Zob Ahan", rep: 68 },
      { name: "Malavan", rep: 68 },
      { name: "Mes Rafsanjan", rep: 67 },
      { name: "Nassaji Mazandaran", rep: 66 },
      { name: "Shams Azar", rep: 66 },
    ],
  },
  {
    league: "Chinese Super League",
    country: "China",
    region: "ASIA",
    divisionLevel: 1,
    calendarYearSeason: true,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 2,
    continentalSpots: 4,
    clubs: [
      { name: "Shanghai Port", rep: 74 },
      { name: "Shanghai Shenhua", rep: 74 },
      { name: "Chengdu Rongcheng", rep: 72 },
      { name: "Beijing Guoan", rep: 72 },
      { name: "Shandong Taishan", rep: 72 },
      { name: "Tianjin Jinmen Tiger", rep: 70 },
      { name: "Zhejiang FC", rep: 70 },
      { name: "Henan FC", rep: 69 },
      { name: "Changchun Yatai", rep: 68 },
      { name: "Wuhan Three Towns", rep: 69 },
      { name: "Qingdao West Coast", rep: 68 },
      { name: "Shenzhen Peng City", rep: 67 },
    ],
  },
  {
    league: "A-League",
    country: "Australia",
    region: "ASIA",
    divisionLevel: 1,
    calendarYearSeason: false,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 0,
    continentalSpots: 3,
    clubs: [
      { name: "Auckland FC", rep: 71 },
      { name: "Melbourne City", rep: 71 },
      { name: "Sydney FC", rep: 71 },
      { name: "Melbourne Victory", rep: 70 },
      { name: "Central Coast Mariners", rep: 70 },
      { name: "Adelaide United", rep: 70 },
      { name: "Western Sydney Wanderers", rep: 69 },
      { name: "Macarthur FC", rep: 69 },
      { name: "Wellington Phoenix", rep: 69 },
      { name: "Brisbane Roar", rep: 68 },
      { name: "Newcastle Jets", rep: 67 },
      { name: "Perth Glory", rep: 67 },
    ],
  },

  // ==================== ADDITIONAL AFRICA LEAGUES ====================
  {
    league: "South African PSL",
    country: "South Africa",
    region: "AFRICA",
    divisionLevel: 1,
    calendarYearSeason: false,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 2,
    continentalSpots: 4,
    clubs: [
      { name: "Mamelodi Sundowns", rep: 76 },
      { name: "Orlando Pirates", rep: 74 },
      { name: "Kaizer Chiefs", rep: 72 },
      { name: "Stellenbosch FC", rep: 71 },
      { name: "Sekhukhune United", rep: 69 },
      { name: "Cape Town City", rep: 69 },
      { name: "TS Galaxy", rep: 68 },
      { name: "SuperSport United", rep: 69 },
      { name: "AmaZulu", rep: 68 },
      { name: "Polokwane City", rep: 67 },
      { name: "Golden Arrows", rep: 67 },
      { name: "Chippa United", rep: 66 },
    ],
  },
  {
    league: "Tunisian Ligue 1",
    country: "Tunisia",
    region: "AFRICA",
    divisionLevel: 1,
    calendarYearSeason: false,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 2,
    continentalSpots: 4,
    clubs: [
      { name: "Espérance de Tunis", rep: 74 },
      { name: "Club Africain", rep: 71 },
      { name: "Étoile du Sahel", rep: 71 },
      { name: "Union Monastirienne", rep: 70 },
      { name: "CS Sfaxien", rep: 70 },
      { name: "Stade Tunisien", rep: 69 },
      { name: "CA Bizertin", rep: 68 },
      { name: "US Ben Guerdane", rep: 67 },
      { name: "Olympique Béja", rep: 67 },
      { name: "ES Métlaoui", rep: 66 },
      { name: "AS Soliman", rep: 65 },
      { name: "AS Gabès", rep: 65 },
    ],
  },
  {
    league: "Algerian Ligue 1",
    country: "Algeria",
    region: "AFRICA",
    divisionLevel: 1,
    calendarYearSeason: false,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 2,
    continentalSpots: 4,
    clubs: [
      { name: "MC Alger", rep: 73 },
      { name: "CR Belouizdad", rep: 73 },
      { name: "USM Alger", rep: 72 },
      { name: "JS Kabylie", rep: 71 },
      { name: "CS Constantine", rep: 71 },
      { name: "ES Sétif", rep: 70 },
      { name: "Paradou AC", rep: 69 },
      { name: "MC Oran", rep: 68 },
      { name: "JS Saoura", rep: 68 },
      { name: "ASO Chlef", rep: 67 },
      { name: "USM Khenchela", rep: 67 },
      { name: "NC Magra", rep: 66 },
    ],
  },
  {
    league: "DR Congo Ligue 1",
    country: "DR Congo",
    region: "AFRICA",
    divisionLevel: 1,
    calendarYearSeason: false,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 2,
    continentalSpots: 4,
    clubs: [
      { name: "TP Mazembe", rep: 74 },
      { name: "AS Vita Club", rep: 71 },
      { name: "FC Saint-Éloi Lupopo", rep: 70 },
      { name: "AS Maniema Union", rep: 69 },
      { name: "DC Motema Pembe", rep: 68 },
      { name: "CS Don Bosco", rep: 67 },
      { name: "Les Aigles du Congo", rep: 67 },
      { name: "Blessing FC", rep: 66 },
      { name: "SM Sanga Balende", rep: 66 },
      { name: "Lubumbashi Sport", rep: 65 },
    ],
  },
  {
    league: "Senegal Ligue 1",
    country: "Senegal",
    region: "AFRICA",
    divisionLevel: 1,
    calendarYearSeason: false,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 2,
    continentalSpots: 3,
    clubs: [
      { name: "Generation Foot", rep: 69 },
      { name: "Teungueth FC", rep: 68 },
      { name: "ASC Jaraaf", rep: 68 },
      { name: "Casa Sports", rep: 67 },
      { name: "Guédiawaye FC", rep: 66 },
      { name: "US Gorée", rep: 66 },
      { name: "AS Pikine", rep: 66 },
      { name: "Dakar Sacré-Cœur", rep: 65 },
      { name: "Linguère", rep: 65 },
      { name: "Sonacos", rep: 64 },
    ],
  },
  {
    league: "Ivory Coast Ligue 1",
    country: "Ivory Coast",
    region: "AFRICA",
    divisionLevel: 1,
    calendarYearSeason: false,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 2,
    continentalSpots: 3,
    clubs: [
      { name: "ASEC Mimosas", rep: 72 },
      { name: "Stade d'Abidjan", rep: 69 },
      { name: "FC San Pedro", rep: 68 },
      { name: "Racing Club Abidjan", rep: 67 },
      { name: "AFAD Djékanou", rep: 67 },
      { name: "SOA", rep: 66 },
      { name: "Stella Club Adjamé", rep: 66 },
      { name: "Bouaké FC", rep: 65 },
      { name: "ASI d'Abengourou", rep: 65 },
      { name: "Lys Sassandra", rep: 64 },
    ],
  },

  // ==================== YOUTH & ACADEMY DIVISIONS (ISOLATED FROM SENIOR PYRAMIDS) ====================
  {
    league: "Premier League 2",
    country: "England",
    region: "EUROPE",
    divisionLevel: 8,
    calendarYearSeason: false,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 0,
    continentalSpots: 0,
    isYouth: true,
    clubs: [
      { name: "Liverpool U21", rep: 65 },
      { name: "Manchester United U21", rep: 65 },
      { name: "Manchester City U21", rep: 66 },
      { name: "Chelsea U21", rep: 65 },
      { name: "Arsenal U21", rep: 65 },
      { name: "Tottenham U21", rep: 64 },
      { name: "Southampton U21", rep: 63 },
      { name: "Brighton U21", rep: 63 },
      { name: "West Ham U21", rep: 63 },
      { name: "Aston Villa U21", rep: 62 },
    ],
  },
  {
    league: "U18 Premier League",
    country: "England",
    region: "EUROPE",
    divisionLevel: 8,
    calendarYearSeason: false,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 0,
    continentalSpots: 0,
    isYouth: true,
    clubs: [
      { name: "Liverpool U18", rep: 61 },
      { name: "Manchester United U18", rep: 62 },
      { name: "Manchester City U18", rep: 62 },
      { name: "Chelsea U18", rep: 61 },
      { name: "Tottenham U18", rep: 60 },
      { name: "Arsenal U18", rep: 61 },
      { name: "Aston Villa U18", rep: 59 },
      { name: "Everton U18", rep: 59 },
      { name: "West Ham U18", rep: 59 },
      { name: "Brighton U18", rep: 59 },
    ],
  },
  {
    league: "U19 Bundesliga",
    country: "Germany",
    region: "EUROPE",
    divisionLevel: 8,
    calendarYearSeason: false,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 0,
    continentalSpots: 0,
    isYouth: true,
    clubs: [
      { name: "Bayern Munich U19", rep: 63 },
      { name: "Bayer Leverkusen U19", rep: 62 },
      { name: "Borussia Dortmund U19", rep: 63 },
      { name: "RB Leipzig U19", rep: 61 },
      { name: "Schalke 04 U19", rep: 61 },
      { name: "VfB Stuttgart U19", rep: 61 },
      { name: "Eintracht Frankfurt U19", rep: 60 },
      { name: "SC Freiburg U19", rep: 60 },
      { name: "1. FC Köln U19", rep: 60 },
      { name: "Borussia Mönchengladbach U19", rep: 60 },
    ],
  },
  {
    league: "Primavera",
    country: "Italy",
    region: "EUROPE",
    divisionLevel: 8,
    calendarYearSeason: false,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 0,
    continentalSpots: 0,
    isYouth: true,
    clubs: [
      { name: "AS Roma U19", rep: 63 },
      { name: "Napoli U19", rep: 61 },
      { name: "Inter Milan U19", rep: 63 },
      { name: "AC Milan U19", rep: 63 },
      { name: "Juventus U19", rep: 63 },
      { name: "Atalanta U19", rep: 62 },
      { name: "Fiorentina U19", rep: 61 },
      { name: "Lazio U19", rep: 61 },
      { name: "Bologna U19", rep: 60 },
      { name: "Torino U19", rep: 60 },
    ],
  },
  {
    league: "Brasileirão U20",
    country: "Brazil",
    region: "SOUTH_AMERICA",
    divisionLevel: 8,
    calendarYearSeason: true,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 0,
    continentalSpots: 0,
    isYouth: true,
    clubs: [
      { name: "Palmeiras U20", rep: 64 },
      { name: "Bahia U20", rep: 61 },
      { name: "Flamengo U20", rep: 64 },
      { name: "São Paulo U20", rep: 63 },
      { name: "Corinthians U20", rep: 63 },
      { name: "Santos U20", rep: 62 },
      { name: "Grêmio U20", rep: 62 },
      { name: "Internacional U20", rep: 61 },
      { name: "Fluminense U20", rep: 62 },
      { name: "Cruzeiro U20", rep: 61 },
    ],
  },
  {
    league: "Youth League",
    country: "Europe",
    region: "EUROPE",
    divisionLevel: 8,
    calendarYearSeason: false,
    promotionSpots: 0,
    playoffSpots: 0,
    relegationSpots: 0,
    continentalSpots: 0,
    isYouth: true,
    clubs: [
      { name: "Barcelona U19", rep: 66 },
      { name: "Real Madrid U19", rep: 66 },
      { name: "Sporting CP U19", rep: 64 },
      { name: "Benfica U19", rep: 65 },
      { name: "Lyon U19", rep: 63 },
      { name: "Ajax U18", rep: 64 },
      { name: "PSV U18", rep: 63 },
      { name: "PAOK U19", rep: 61 },
      { name: "PSG U19", rep: 64 },
      { name: "FC Porto U19", rep: 64 },
      { name: "Atlético Madrid U19", rep: 63 },
      { name: "Feyenoord U18", rep: 62 },
    ],
  },
  ...WOMEN_TOP_COMPETITIONS.map(
    (w): PyramidDivisionSpec => ({
      league: w.league,
      country: w.country,
      region: w.region,
      divisionLevel: w.divisionLevel,
      calendarYearSeason: w.calendarYearSeason,
      promotionSpots: w.promotionSpots,
      playoffSpots: 0,
      relegationSpots: w.relegationSpots,
      continentalSpots: w.continentalSpots,
      isYouth: false,
      gender: "WOMEN",
      format: w.league === "NWSL" ? "CONFERENCE_PLAYOFF" : "DOUBLE_ROUND_ROBIN",
      clubs: w.clubs,
    }),
  ),
];

// Build fast lookup of all supplemental pyramid clubs for world generators
export function getAllPyramidClubSeeds(): PyramidClubSeed[] {
  const out: PyramidClubSeed[] = [];
  const seen = new Set<string>();
  for (const div of REAL_WORLD_PYRAMID_DIVISIONS) {
    const gender: WorldGenderScope = div.gender || "MEN";
    for (const c of div.clubs) {
      const key = `${normalizeClubMatchKey(c.name)}_${gender}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({
        clubName: c.name,
        league: div.league,
        country: div.country,
        region: div.region,
        divisionLevel: div.divisionLevel,
        reputation: c.rep,
        gender,
      });
    }
  }
  return out;
}

export function getDivisionSpec(leagueName: string): PyramidDivisionSpec | undefined {
  const canonical = canonicalizeScheduleLeague(leagueName).toLowerCase();
  const rawLow = (leagueName || "").toLowerCase();
  return REAL_WORLD_PYRAMID_DIVISIONS.find(
    (d) => d.league.toLowerCase() === canonical || d.league.toLowerCase() === rawLow,
  );
}

// ============================================================================
// DETERMINISTIC HELPERS & CALENDAR ARITHMETIC
// ============================================================================

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0);
}

function seededUnit(seed: string): number {
  return (hashSeed(seed) % 100000) / 100000;
}

const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export function daysInCalendarMonth(year: number, month: number): number {
  if (month === 2 && ((year % 4 === 0 && year % 100 !== 0) || year % 400 === 0)) {
    return 29;
  }
  return DAYS_IN_MONTH[clamp(month - 1, 0, 11)];
}

export function compareScoutDates(a: ScoutDate, b: ScoutDate): number {
  if (a.year !== b.year) return a.year - b.year;
  if (a.month !== b.month) return a.month - b.month;
  return a.day - b.day;
}

export function addCalendarDays(d: ScoutDate, days: number): ScoutDate {
  let y = d.year;
  let m = d.month;
  let day = d.day + days;
  while (day > daysInCalendarMonth(y, m)) {
    day -= daysInCalendarMonth(y, m);
    m += 1;
    if (m > 12) {
      m = 1;
      y += 1;
    }
  }
  while (day < 1) {
    m -= 1;
    if (m < 1) {
      m = 12;
      y -= 1;
    }
    day += daysInCalendarMonth(y, m);
  }
  return { year: y, month: m, day };
}

function snapToWeekend(d: ScoutDate, preferSunday = false): ScoutDate {
  const dow = new Date(Date.UTC(d.year, d.month - 1, d.day)).getUTCDay(); // 0=Sun..6=Sat
  const targetDow = preferSunday ? 0 : 6;
  const diff = (targetDow - dow + 7) % 7;
  // Snap forward up to 3 days or back up to 3 days for tight weekend alignment
  const signedDiff = diff > 3 ? diff - 7 : diff;
  return addCalendarDays(d, signedDiff);
}

// ============================================================================
// BERGER TABLE DOUBLE ROUND-ROBIN SCHEDULE GENERATOR
// Every club plays every other club in its division TWICE (Home & Away),
// zero double-booked clubs on any matchday, authentic weekend dates!
// ============================================================================

function generateDoubleRoundRobinPairs(
  clubNames: string[],
  seasonSeed: string,
): Array<Array<{ home: string; away: string }>> {
  const teams = [...clubNames].sort(
    (a, b) => hashSeed(`${seasonSeed}_${a}`) - hashSeed(`${seasonSeed}_${b}`),
  );
  const BYE = "__BYE__";
  if (teams.length % 2 === 1) {
    teams.push(BYE);
  }

  const n = teams.length;
  const half = n / 2;
  const firstHalfRounds: Array<Array<{ home: string; away: string }>> = [];
  const rotating = teams.slice(1);

  for (let round = 0; round < n - 1; round++) {
    const line = [teams[0], ...rotating];
    const matches: Array<{ home: string; away: string }> = [];

    for (let i = 0; i < half; i++) {
      const t1 = line[i];
      const t2 = line[n - 1 - i];
      if (t1 === BYE || t2 === BYE) continue;
      // Berger home/away alternation
      const flip = (round + i) % 2 === 1;
      matches.push(flip ? { home: t2, away: t1 } : { home: t1, away: t2 });
    }

    firstHalfRounds.push(matches);
    // Rotate clockwise
    const last = rotating.pop()!;
    rotating.unshift(last);
  }

  // Second half of season: exact reverse fixtures
  const secondHalfRounds = firstHalfRounds.map((round) =>
    round.map((m) => ({ home: m.away, away: m.home })),
  );

  return [...firstHalfRounds, ...secondHalfRounds];
}

export function sortLeagueStandings(entries: LeagueTableEntry[]): LeagueTableEntry[] {
  return [...entries].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    const gdA = a.goalsFor - a.goalsAgainst;
    const gdB = b.goalsFor - b.goalsAgainst;
    if (gdB !== gdA) return gdB - gdA;
    if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor;
    return a.clubName.localeCompare(b.clubName);
  });
}

function getRoundDate(
  seasonYear: number,
  matchdayIdx: number, // 0-based
  totalMatchdays: number,
  calendarYearSeason: boolean,
  divisionLevel: number,
  leagueHash: number,
): ScoutDate {
  // European Aug–May season: Aug 15 -> May 22 (~280 days)
  // Calendar-year season (Brazil/Argentina): Mar 1 -> Nov 30 (~274 days)
  const startDate: ScoutDate = calendarYearSeason
    ? { year: seasonYear, month: 3, day: 1 }
    : { year: seasonYear, month: 8, day: divisionLevel >= 3 ? 9 : 15 };

  const seasonSpanDays = calendarYearSeason ? 270 : 276;
  const spacing = totalMatchdays > 1 ? seasonSpanDays / (totalMatchdays - 1) : 7;
  const rawOffset = Math.round(matchdayIdx * spacing);
  const rawDate = addCalendarDays(startDate, rawOffset);

  // Midweek rounds occur occasionally when league has > 34 matchdays (e.g. 38-matchday leagues)
  const isMidweekRound =
    totalMatchdays >= 36 && (matchdayIdx === 14 || matchdayIdx === 20 || matchdayIdx === 28);
  if (isMidweekRound) {
    return rawDate;
  }

  const preferSunday = (matchdayIdx + leagueHash) % 3 === 0;
  return snapToWeekend(rawDate, preferSunday);
}

/**
 * Generates a complete authentic double round-robin season schedule + clean standings
 * across ALL divisions (Tier 1 through Tier 6) plus any additional leagues present in customClubMap.
 */
export function buildSeasonLeagueSchedule(
  seasonYear: number,
  customClubsByLeague?: Record<
    string,
    Array<{ clubName: string; reputation: number; country?: string; region?: ScoutRegionFocus; divisionLevel?: number }>
  >,
  initialSimulateUpToDate?: ScoutDate,
  clubOverridesByLeague?: Record<string, Array<{ name: string; rep: number }>>,
): LeagueSeasonSchedule {
  const fixturesByLeague: Record<string, ScheduledMatchFixture[]> = {};
  const standings: Record<string, LeagueTableEntry[]> = {};
  const divisionMeta: LeagueSeasonSchedule["divisionMeta"] = {};

  // Normalize customClubsByLeague keys so DB aliases merge into canonical divisions
  const normalizedCustomByLeague = new Map<
    string,
    Array<{ clubName: string; reputation: number; country?: string; region?: ScoutRegionFocus; divisionLevel?: number }>
  >();
  if (customClubsByLeague) {
    for (const [lg, clubs] of Object.entries(customClubsByLeague)) {
      const canonLg = canonicalizeScheduleLeague(lg);
      const arr = normalizedCustomByLeague.get(canonLg) || [];
      for (const c of clubs) {
        const ck = normalizeClubMatchKey(c.clubName);
        if (!arr.some((x) => normalizeClubMatchKey(x.clubName) === ck)) {
          arr.push(c);
        }
      }
      normalizedCustomByLeague.set(canonLg, arr);
    }
  }

  // Also collect clubs from CLUBS + 2026 global rosters so NO active world league or player club is ever orphaned
  const dbClubsByCanonLeague = new Map<
    string,
    Array<{ clubName: string; reputation: number; country: string; region: ScoutRegionFocus; divisionLevel: number }>
  >();
  const addDiscoveredClub = (
    rawLeague: string,
    clubName: string,
    reputation: number,
    country?: string,
    tier?: number,
  ) => {
    if (!rawLeague || !clubName) return;
    const canonLg = canonicalizeScheduleLeague(rawLeague);
    const resolvedCountry = country || getCountryForLeague(canonLg) || "International";
    const resolvedTier = isYouthLeagueName(canonLg) ? 8 : tier || getLeagueTier(canonLg) || 1;
    const arr = dbClubsByCanonLeague.get(canonLg) || [];
    const ck = normalizeClubMatchKey(clubName);
    if (!arr.some((x) => normalizeClubMatchKey(x.clubName) === ck)) {
      arr.push({
        clubName,
        reputation,
        country: resolvedCountry,
        region: inferScheduleRegion(resolvedCountry, canonLg),
        divisionLevel: resolvedTier,
      });
    }
    dbClubsByCanonLeague.set(canonLg, arr);
  };

  for (const c of CLUBS) {
    addDiscoveredClub(c.league, c.name, c.reputation || 70, c.country, c.tier);
  }
  for (const p of GLOBAL_2026_EXTENDED_ROSTER) {
    addDiscoveredClub(p.league, p.club, Math.max(58, Math.min(88, p.ovr + 4)));
  }
  for (const p of GLOBAL_2026_MEGA_EXPANSION) {
    addDiscoveredClub(p.league, p.club, Math.max(58, Math.min(88, p.ovr + 4)));
  }

  // 1. Build every division from REAL_WORLD_PYRAMID_DIVISIONS (merging any extra custom/DB clubs or promotion/relegation overrides)
  const handledLeagues = new Set<string>();

  for (const div of REAL_WORLD_PYRAMID_DIVISIONS) {
    handledLeagues.add(div.league.toLowerCase());
    const strengthMap = new Map<string, number>();
    const clubList: string[] = [];

    const sourceClubs = clubOverridesByLeague?.[div.league] || div.clubs;
    for (const c of sourceClubs) {
      const ck = normalizeClubMatchKey(c.name);
      if (!strengthMap.has(ck)) {
        strengthMap.set(ck, c.rep);
        clubList.push(c.name);
      }
    }

    // Merge any matching clubs from customClubsByLeague & DB rosters (skip when explicit promotion/relegation overrides are provided)
    if (!clubOverridesByLeague?.[div.league]) {
      const customList = normalizedCustomByLeague.get(div.league) || [];
      for (const cc of customList) {
        if (clubList.length >= 20) break;
        const ck = normalizeClubMatchKey(cc.clubName);
        if (!strengthMap.has(ck)) {
          strengthMap.set(ck, cc.reputation);
          clubList.push(cc.clubName);
        }
      }
      const dbList = dbClubsByCanonLeague.get(div.league) || [];
      for (const dc of dbList) {
        if (clubList.length >= 20) break;
        const ck = normalizeClubMatchKey(dc.clubName);
        if (!strengthMap.has(ck)) {
          strengthMap.set(ck, dc.reputation);
          clubList.push(dc.clubName);
        }
      }
    }

    const rounds = generateDoubleRoundRobinPairs(clubList, `${div.league}_${seasonYear}`);
    const leagueHash = hashSeed(div.league) % 7;
    const fixtures: ScheduledMatchFixture[] = [];

    rounds.forEach((roundMatches, rIdx) => {
      const mdDate = getRoundDate(
        seasonYear,
        rIdx,
        rounds.length,
        div.calendarYearSeason,
        div.divisionLevel,
        leagueHash,
      );

      roundMatches.forEach((pair, mIdx) => {
        // Stagger 1–2 fixtures to Sunday for realism
        const matchDate =
          !div.calendarYearSeason && mIdx % 4 === 0 && rIdx % 2 === 0
            ? snapToWeekend(mdDate, true)
            : mdDate;
        const hStr = strengthMap.get(normalizeClubMatchKey(pair.home)) ?? 65;
        const aStr = strengthMap.get(normalizeClubMatchKey(pair.away)) ?? 65;
        fixtures.push({
          id: `sched_${seasonYear}_${hashSeed(div.league).toString(36)}_md${rIdx + 1}_${mIdx}`,
          league: div.league,
          country: div.country,
          region: div.region,
          divisionLevel: div.divisionLevel,
          gender: div.gender || "MEN",
          isOfficialSchedule: false,
          matchday: rIdx + 1,
          date: matchDate,
          homeClub: pair.home,
          awayClub: pair.away,
          homeStrength: hStr,
          awayStrength: aStr,
          played: false,
        });
      });
    });

    fixturesByLeague[div.league] = fixtures;
    standings[div.league] = sortLeagueStandings(
      clubList.map((clubName) => ({
        clubName,
        league: div.league,
        played: 0,
        won: 0,
        drawn: 0,
        lost: 0,
        goalsFor: 0,
        goalsAgainst: 0,
        points: 0,
        form: [],
      })),
    );
    divisionMeta[div.league] = {
      country: div.country,
      region: div.region,
      divisionLevel: div.divisionLevel,
      gender: div.gender || "MEN",
      format: div.format || "DOUBLE_ROUND_ROBIN",
      isOfficialSchedule: false,
      calendarYearSeason: div.calendarYearSeason,
      promotionSpots: div.promotionSpots,
      playoffSpots: div.playoffSpots,
      relegationSpots: div.relegationSpots,
      continentalSpots: div.continentalSpots,
      totalMatchdays: rounds.length,
    };
  }

  // 2. Auto-discover ALL remaining multi-club leagues across customClubsByLeague & DB (e.g. NASL or any custom division)
  const extraLeagueMap = new Map<
    string,
    Array<{ clubName: string; reputation: number; country: string; region: ScoutRegionFocus; divisionLevel: number }>
  >();

  for (const [lg, clubs] of normalizedCustomByLeague.entries()) {
    if (handledLeagues.has(lg.toLowerCase())) continue;
    extraLeagueMap.set(
      lg,
      clubs.map((c) => {
        const country = c.country || getCountryForLeague(lg) || "International";
        const divLvl = isYouthLeagueName(lg) ? 8 : c.divisionLevel || getLeagueTier(lg) || 1;
        return {
          clubName: c.clubName,
          reputation: c.reputation,
          country,
          region: c.region || inferScheduleRegion(country, lg),
          divisionLevel: divLvl,
        };
      }),
    );
  }

  for (const [lg, clubs] of dbClubsByCanonLeague.entries()) {
    if (handledLeagues.has(lg.toLowerCase())) continue;
    const existing = extraLeagueMap.get(lg) || [];
    for (const dc of clubs) {
      const ck = normalizeClubMatchKey(dc.clubName);
      if (!existing.some((x) => normalizeClubMatchKey(x.clubName) === ck)) {
        existing.push(dc);
      }
    }
    extraLeagueMap.set(lg, existing);
  }

  for (const [lg, rawClubs] of extraLeagueMap.entries()) {
    const clubs = [...rawClubs];
    if (clubs.length < 2) continue;
    const isYouth = isYouthLeagueName(lg);
    const isCal = /mls|brasileir|série|argentin|primera nac|j1|j-league|k league|k-league|swedish|norwegian|allsvenskan|eliteserien|colombia|chile|uruguay|ecuador|bolivia|chinese|nasl/i.test(
      lg,
    );
    const clubNames = clubs.slice(0, 20).map((c) => c.clubName);
    const strMap = new Map(clubs.map((c) => [normalizeClubMatchKey(c.clubName), c.reputation]));
    const rounds = generateDoubleRoundRobinPairs(clubNames, `${lg}_${seasonYear}`);
    const lgHash = hashSeed(lg) % 7;
    const fixtures: ScheduledMatchFixture[] = [];

    rounds.forEach((roundMatches, rIdx) => {
      const mdDate = getRoundDate(seasonYear, rIdx, rounds.length, isCal, clubs[0].divisionLevel, lgHash);
      roundMatches.forEach((pair, mIdx) => {
        fixtures.push({
          id: `sched_${seasonYear}_${hashSeed(lg).toString(36)}_md${rIdx + 1}_${mIdx}`,
          league: lg,
          country: clubs[0].country,
          region: clubs[0].region,
          divisionLevel: clubs[0].divisionLevel,
          matchday: rIdx + 1,
          date: mdDate,
          homeClub: pair.home,
          awayClub: pair.away,
          homeStrength: strMap.get(normalizeClubMatchKey(pair.home)) ?? 68,
          awayStrength: strMap.get(normalizeClubMatchKey(pair.away)) ?? 68,
          played: false,
        });
      });
    });

    fixturesByLeague[lg] = fixtures;
    standings[lg] = sortLeagueStandings(
      clubNames.map((clubName) => ({
        clubName,
        league: lg,
        played: 0,
        won: 0,
        drawn: 0,
        lost: 0,
        goalsFor: 0,
        goalsAgainst: 0,
        points: 0,
        form: [],
      })),
    );
    divisionMeta[lg] = {
      country: clubs[0].country,
      region: clubs[0].region,
      divisionLevel: clubs[0].divisionLevel,
      calendarYearSeason: isCal,
      promotionSpots: isYouth ? 0 : clubs[0].divisionLevel > 1 ? 2 : 0,
      playoffSpots: isYouth ? 0 : clubs[0].divisionLevel > 1 ? 2 : 0,
      relegationSpots: isYouth ? 0 : Math.min(3, Math.floor(clubNames.length / 4)),
      continentalSpots: isYouth ? 0 : clubs[0].divisionLevel === 1 ? Math.min(4, Math.floor(clubNames.length / 3)) : 0,
      totalMatchdays: rounds.length,
    };
  }

  let schedule: LeagueSeasonSchedule = {
    seasonYear,
    seasonLabel: `${seasonYear}/${String((seasonYear + 1) % 100).padStart(2, "0")}`,
    fixturesByLeague,
    standings,
    divisionMeta,
    lastSimulatedDate: { year: seasonYear, month: 7, day: 1 },
  };

  if (initialSimulateUpToDate) {
    schedule = simulateScheduledMatchdaysUpToDate(schedule, initialSimulateUpToDate).schedule;
  }

  return schedule;
}

// ============================================================================
// REALISTIC POISSON / EXPECTED-GOALS MATCHDAY SIMULATOR
// ============================================================================

function poissonGoals(expected: number, seed: string): number {
  const u = seededUnit(seed);
  const e = Math.exp(-expected);
  let p = e;
  let cum = p;
  for (let g = 0; g <= 6; g++) {
    if (u < cum) return g;
    p = (p * expected) / (g + 1);
    cum += p;
  }
  return 6;
}

function applyResultToTable(
  table: LeagueTableEntry[],
  homeClub: string,
  awayClub: string,
  homeGoals: number,
  awayGoals: number,
): LeagueTableEntry[] {
  const hRes: "W" | "D" | "L" = homeGoals > awayGoals ? "W" : homeGoals === awayGoals ? "D" : "L";
  const aRes: "W" | "D" | "L" = awayGoals > homeGoals ? "W" : homeGoals === awayGoals ? "D" : "L";

  return sortLeagueStandings(
    table.map((row) => {
      if (row.clubName === homeClub) {
        return {
          ...row,
          played: row.played + 1,
          won: row.won + (hRes === "W" ? 1 : 0),
          drawn: row.drawn + (hRes === "D" ? 1 : 0),
          lost: row.lost + (hRes === "L" ? 1 : 0),
          goalsFor: row.goalsFor + homeGoals,
          goalsAgainst: row.goalsAgainst + awayGoals,
          points: row.points + (hRes === "W" ? 3 : hRes === "D" ? 1 : 0),
          form: [hRes, ...row.form].slice(0, 5),
        };
      }
      if (row.clubName === awayClub) {
        return {
          ...row,
          played: row.played + 1,
          won: row.won + (aRes === "W" ? 1 : 0),
          drawn: row.drawn + (aRes === "D" ? 1 : 0),
          lost: row.lost + (aRes === "L" ? 1 : 0),
          goalsFor: row.goalsFor + awayGoals,
          goalsAgainst: row.goalsAgainst + homeGoals,
          points: row.points + (aRes === "W" ? 3 : aRes === "D" ? 1 : 0),
          form: [aRes, ...row.form].slice(0, 5),
        };
      }
      return row;
    }),
  );
}

/**
 * Simulates every unplayed scheduled league fixture across ALL divisions (Tier 1–6)
 * whose calendar date is <= targetDate, updating exact scores & live standings.
 */
export function simulateScheduledMatchdaysUpToDate(
  schedule: LeagueSeasonSchedule,
  targetDate: ScoutDate,
): {
  schedule: LeagueSeasonSchedule;
  newlySimulatedFixtures: ScheduledMatchFixture[];
} {
  const nextFixturesByLeague: Record<string, ScheduledMatchFixture[]> = {};
  const nextStandings: Record<string, LeagueTableEntry[]> = {};
  const newlySimulatedFixtures: ScheduledMatchFixture[] = [];

  for (const [league, fixtures] of Object.entries(schedule.fixturesByLeague)) {
    let anyDue = false;
    for (let i = 0; i < fixtures.length; i++) {
      const f = fixtures[i];
      if (!f.played && compareScoutDates(f.date, targetDate) <= 0) {
        anyDue = true;
        break;
      }
    }

    if (!anyDue) {
      nextFixturesByLeague[league] = fixtures;
      nextStandings[league] = schedule.standings[league] || [];
      continue;
    }

    const table = (schedule.standings[league] || []).map((e) => ({ ...e, form: [...e.form] }));
    const rowByClub = new Map<string, LeagueTableEntry>();
    const formBoostMap = new Map<string, number>();
    for (const row of table) {
      rowByClub.set(row.clubName, row);
      const formPts = row.form.reduce((s, r) => s + (r === "W" ? 1 : r === "L" ? -1 : 0), 0);
      formBoostMap.set(row.clubName, formPts * 0.45);
    }

    const updatedFixtures = fixtures.map((f) => {
      if (f.played) return f;
      if (compareScoutDates(f.date, targetDate) > 0) return f;

      const hForm = formBoostMap.get(f.homeClub) || 0;
      const aForm = formBoostMap.get(f.awayClub) || 0;
      const hEffective = f.homeStrength + 2.6 + hForm; // authentic home edge
      const aEffective = f.awayStrength + aForm;
      const delta = hEffective - aEffective;

      // Slightly tighter/grittier lower divisions, higher variance
      const divVariance = f.divisionLevel >= 4 ? 0.14 : 0.08;
      const hNoise = (seededUnit(`${f.id}_hn`) - 0.5) * divVariance * 2;
      const aNoise = (seededUnit(`${f.id}_an`) - 0.5) * divVariance * 2;

      const homeXG = Number(clamp(1.36 + delta * 0.048 + hNoise, 0.28, 3.35).toFixed(2));
      const awayXG = Number(clamp(1.08 - delta * 0.044 + aNoise, 0.22, 2.95).toFixed(2));

      const homeGoals = poissonGoals(homeXG, `${f.id}_hg`);
      const awayGoals = poissonGoals(awayXG, `${f.id}_ag`);

      const hRes: "W" | "D" | "L" = homeGoals > awayGoals ? "W" : homeGoals === awayGoals ? "D" : "L";
      const aRes: "W" | "D" | "L" = awayGoals > homeGoals ? "W" : homeGoals === awayGoals ? "D" : "L";

      const hRow = rowByClub.get(f.homeClub);
      if (hRow) {
        hRow.played += 1;
        if (hRes === "W") {
          hRow.won += 1;
          hRow.points += 3;
        } else if (hRes === "D") {
          hRow.drawn += 1;
          hRow.points += 1;
        } else {
          hRow.lost += 1;
        }
        hRow.goalsFor += homeGoals;
        hRow.goalsAgainst += awayGoals;
        hRow.form = [hRes, ...hRow.form].slice(0, 5);
      }

      const aRow = rowByClub.get(f.awayClub);
      if (aRow) {
        aRow.played += 1;
        if (aRes === "W") {
          aRow.won += 1;
          aRow.points += 3;
        } else if (aRes === "D") {
          aRow.drawn += 1;
          aRow.points += 1;
        } else {
          aRow.lost += 1;
        }
        aRow.goalsFor += awayGoals;
        aRow.goalsAgainst += homeGoals;
        aRow.form = [aRes, ...aRow.form].slice(0, 5);
      }

      const completed: ScheduledMatchFixture = {
        ...f,
        played: true,
        homeGoals,
        awayGoals,
        homeXG,
        awayXG,
      };
      newlySimulatedFixtures.push(completed);
      return completed;
    });

    nextFixturesByLeague[league] = updatedFixtures;
    nextStandings[league] = sortLeagueStandings(table);
  }

  return {
    schedule: {
      ...schedule,
      fixturesByLeague: nextFixturesByLeague,
      standings: nextStandings,
      lastSimulatedDate: targetDate,
    },
    newlySimulatedFixtures,
  };
}

/**
 * Commits an attended/live-played match result directly into the real schedule & standings
 * so there is ZERO double-counting when time later advances past that matchday.
 */
export function commitAttendedResultToSchedule(
  schedule: LeagueSeasonSchedule | undefined,
  leagueName: string,
  homeClub: string,
  awayClub: string,
  homeGoals: number,
  awayGoals: number,
  homeXG?: number,
  awayXG?: number,
  scheduleFixtureId?: string,
): LeagueSeasonSchedule | undefined {
  if (!schedule) return schedule;

  const canonLeague = canonicalizeScheduleLeague(leagueName).toLowerCase();
  const rawLeagueLow = (leagueName || "").toLowerCase();
  const hNorm = normalizeClubMatchKey(homeClub);
  const aNorm = normalizeClubMatchKey(awayClub);

  // Locate matching league key (canonical or exact)
  const leagueKey =
    Object.keys(schedule.fixturesByLeague).find((k) => k.toLowerCase() === canonLeague) ||
    Object.keys(schedule.fixturesByLeague).find((k) => k.toLowerCase() === rawLeagueLow) ||
    Object.keys(schedule.fixturesByLeague).find((k) =>
      schedule.fixturesByLeague[k].some(
        (f) =>
          (scheduleFixtureId && f.id === scheduleFixtureId) ||
          (!f.played &&
            normalizeClubMatchKey(f.homeClub) === hNorm &&
            normalizeClubMatchKey(f.awayClub) === aNorm),
      ),
    );

  if (!leagueKey) return schedule;
  const fixtures = schedule.fixturesByLeague[leagueKey];
  const idx = fixtures.findIndex(
    (f) =>
      (scheduleFixtureId && f.id === scheduleFixtureId) ||
      (!f.played &&
        normalizeClubMatchKey(f.homeClub) === hNorm &&
        normalizeClubMatchKey(f.awayClub) === aNorm),
  );
  if (idx < 0 || fixtures[idx].played) return schedule;

  const target = fixtures[idx];
  const nextFixtures = [...fixtures];
  nextFixtures[idx] = {
    ...target,
    played: true,
    attended: true,
    homeGoals,
    awayGoals,
    homeXG: homeXG ?? Number((Math.max(0.4, homeGoals * 0.88 + 0.25)).toFixed(2)),
    awayXG: awayXG ?? Number((Math.max(0.3, awayGoals * 0.88 + 0.2)).toFixed(2)),
  };

  const nextTable = applyResultToTable(
    schedule.standings[leagueKey] || [],
    target.homeClub,
    target.awayClub,
    homeGoals,
    awayGoals,
  );

  return {
    ...schedule,
    fixturesByLeague: {
      ...schedule.fixturesByLeague,
      [leagueKey]: nextFixtures,
    },
    standings: {
      ...schedule.standings,
      [leagueKey]: nextTable,
    },
  };
}

/**
 * Queries upcoming unplayed fixtures from the real schedule within [fromDate, fromDate + windowDays].
 */
export function getUpcomingScheduledFixtures(
  schedule: LeagueSeasonSchedule,
  fromDate: ScoutDate,
  windowDays = 21,
  options?: {
    league?: string;
    clubName?: string;
    divisionLevel?: number;
    maxCount?: number;
  },
): ScheduledMatchFixture[] {
  const endDate = addCalendarDays(fromDate, windowDays);
  const out: ScheduledMatchFixture[] = [];
  const targetLeagueLow = options?.league ? canonicalizeScheduleLeague(options.league).toLowerCase() : null;
  const cnNorm = options?.clubName ? normalizeClubMatchKey(options.clubName) : null;

  for (const [lg, list] of Object.entries(schedule.fixturesByLeague)) {
    if (targetLeagueLow && lg.toLowerCase() !== targetLeagueLow && lg.toLowerCase() !== options!.league!.toLowerCase()) {
      continue;
    }
    for (const f of list) {
      if (f.played) continue;
      if (options?.divisionLevel && f.divisionLevel !== options.divisionLevel) continue;
      if (cnNorm) {
        if (normalizeClubMatchKey(f.homeClub) !== cnNorm && normalizeClubMatchKey(f.awayClub) !== cnNorm) continue;
      }
      if (compareScoutDates(f.date, fromDate) >= 0 && compareScoutDates(f.date, endDate) <= 0) {
        out.push(f);
      }
    }
  }

  out.sort((a, b) => compareScoutDates(a.date, b.date) || a.divisionLevel - b.divisionLevel);
  return options?.maxCount ? out.slice(0, options.maxCount) : out;
}

/**
 * Returns the next unplayed scheduled fixture for a specific club (across the whole season).
 */
export function getNextClubScheduledFixture(
  schedule: LeagueSeasonSchedule,
  clubName: string,
  fromDate: ScoutDate,
): ScheduledMatchFixture | null {
  const cn = normalizeClubMatchKey(clubName);
  let best: ScheduledMatchFixture | null = null;
  for (const list of Object.values(schedule.fixturesByLeague)) {
    for (const f of list) {
      if (f.played) continue;
      if (normalizeClubMatchKey(f.homeClub) !== cn && normalizeClubMatchKey(f.awayClub) !== cn) continue;
      if (compareScoutDates(f.date, fromDate) < 0) continue;
      if (!best || compareScoutDates(f.date, best.date) < 0) {
        best = f;
      }
    }
  }
  return best;
}

export interface PyramidPromotionRelegationMove {
  clubName: string;
  country: string;
  fromLeague: string;
  toLeague: string;
  direction: "PROMOTED" | "RELEGATED";
}

/**
 * Rolls a completed (or near-completed) LeagueSeasonSchedule forward to `nextSeasonYear`,
 * applying authentic promotion & relegation swaps between adjacent divisions in the same country.
 */
export function buildNextSeasonScheduleWithPromotionRelegation(
  prevSchedule: LeagueSeasonSchedule | undefined,
  nextSeasonYear: number,
  customClubsByLeague?: Record<
    string,
    Array<{ clubName: string; reputation: number; country?: string; region?: ScoutRegionFocus; divisionLevel?: number }>
  >,
  initialSimulateUpToDate?: ScoutDate,
): {
  schedule: LeagueSeasonSchedule;
  movements: PyramidPromotionRelegationMove[];
} {
  if (!prevSchedule) {
    return {
      schedule: buildSeasonLeagueSchedule(nextSeasonYear, customClubsByLeague, initialSimulateUpToDate),
      movements: [],
    };
  }

  // Build baseline club strength lookup from previous fixtures & static specs
  const clubRepMap = new Map<string, number>();
  for (const div of REAL_WORLD_PYRAMID_DIVISIONS) {
    for (const c of div.clubs) {
      clubRepMap.set(c.name.toLowerCase(), c.rep);
    }
  }
  for (const fixtures of Object.values(prevSchedule.fixturesByLeague)) {
    for (const f of fixtures) {
      if (!clubRepMap.has(f.homeClub.toLowerCase())) clubRepMap.set(f.homeClub.toLowerCase(), f.homeStrength);
      if (!clubRepMap.has(f.awayClub.toLowerCase())) clubRepMap.set(f.awayClub.toLowerCase(), f.awayStrength);
    }
  }

  // Group senior pyramid divisions by country + gender so Men's & Women's pyramids stay 100% isolated
  const byCountryAndGender = new Map<string, PyramidDivisionSpec[]>();
  for (const div of REAL_WORLD_PYRAMID_DIVISIONS) {
    if (div.isYouth || div.divisionLevel >= 8 || isYouthLeagueName(div.league)) continue;
    const genderKey = div.gender || "MEN";
    const key = `${div.country}__${genderKey}`;
    const arr = byCountryAndGender.get(key) || [];
    arr.push(div);
    byCountryAndGender.set(key, arr);
  }

  const clubOverridesByLeague: Record<string, Array<{ name: string; rep: number }>> = {};
  const movements: PyramidPromotionRelegationMove[] = [];

  for (const [countryGenderKey, countryDivs] of byCountryAndGender.entries()) {
    const country = countryGenderKey.split("__")[0];
    const sortedDivs = [...countryDivs].sort((a, b) => a.divisionLevel - b.divisionLevel);

    // Seed each division with its current table clubs (falling back to static spec)
    const divClubs = new Map<string, Array<{ name: string; rep: number }>>();
    for (const div of sortedDivs) {
      const table = prevSchedule.standings[div.league];
      if (table && table.length >= 6) {
        divClubs.set(
          div.league,
          table.map((row) => ({
            name: row.clubName,
            rep: clubRepMap.get(row.clubName.toLowerCase()) ?? Math.max(45, 76 - div.divisionLevel * 5),
          })),
        );
      } else {
        divClubs.set(
          div.league,
          div.clubs.map((c) => ({ ...c })),
        );
      }
    }

    // Apply swaps between each adjacent pair (upper = tier L, lower = tier L+1)
    for (let i = 0; i < sortedDivs.length - 1; i++) {
      const upper = sortedDivs[i];
      const lower = sortedDivs[i + 1];
      if (lower.divisionLevel !== upper.divisionLevel + 1) continue;

      const upperTable = prevSchedule.standings[upper.league] || [];
      const lowerTable = prevSchedule.standings[lower.league] || [];
      // Only execute real movement if the season actually saw matches played
      const upperPlayed = upperTable.some((r) => r.played >= 8);
      const lowerPlayed = lowerTable.some((r) => r.played >= 8);
      if (!upperPlayed || !lowerPlayed) continue;

      const swapCount = Math.min(
        upper.relegationSpots,
        lower.promotionSpots + (lower.playoffSpots > 0 ? 1 : 0),
        Math.floor(upperTable.length / 4),
        Math.floor(lowerTable.length / 4),
      );
      if (swapCount <= 0) continue;

      const relegatedRows = upperTable.slice(-swapCount);
      const autoPromoCount = Math.min(swapCount, lower.promotionSpots);
      const eligibleLower = lowerTable.filter((r) =>
        canClubPromote(r.clubName, upper.divisionLevel, upper.league),
      );
      const promotedRows = eligibleLower.slice(0, autoPromoCount);

      if (promotedRows.length < swapCount && lower.playoffSpots > 0) {
        const playoffPool = eligibleLower.slice(autoPromoCount, autoPromoCount + lower.playoffSpots);
        if (playoffPool.length > 0) {
          const winnerIdx = hashSeed(`playoff_${lower.league}_${nextSeasonYear}`) % playoffPool.length;
          promotedRows.push(playoffPool[winnerIdx]);
        }
      }

      const finalSwap = Math.min(relegatedRows.length, promotedRows.length);
      if (finalSwap <= 0) continue;

      const relNames = new Set(relegatedRows.slice(0, finalSwap).map((r) => r.clubName.toLowerCase()));
      const proNames = new Set(promotedRows.slice(0, finalSwap).map((r) => r.clubName.toLowerCase()));

      const upperList = (divClubs.get(upper.league) || []).filter((c) => !relNames.has(c.name.toLowerCase()));
      const lowerList = (divClubs.get(lower.league) || []).filter((c) => !proNames.has(c.name.toLowerCase()));

      for (let s = 0; s < finalSwap; s++) {
        const upClub = promotedRows[s].clubName;
        const downClub = relegatedRows[s].clubName;
        const upRep = clamp((clubRepMap.get(upClub.toLowerCase()) ?? 62) + 2, 46, 92);
        const downRep = clamp((clubRepMap.get(downClub.toLowerCase()) ?? 64) - 2, 44, 90);

        upperList.push({ name: upClub, rep: upRep });
        lowerList.push({ name: downClub, rep: downRep });

        movements.push({
          clubName: upClub,
          country,
          fromLeague: lower.league,
          toLeague: upper.league,
          direction: "PROMOTED",
        });
        movements.push({
          clubName: downClub,
          country,
          fromLeague: upper.league,
          toLeague: lower.league,
          direction: "RELEGATED",
        });
      }

      divClubs.set(upper.league, upperList);
      divClubs.set(lower.league, lowerList);
    }

    for (const [leagueName, clubs] of divClubs.entries()) {
      clubOverridesByLeague[leagueName] = clubs;
    }
  }

  const schedule = buildSeasonLeagueSchedule(
    nextSeasonYear,
    customClubsByLeague,
    initialSimulateUpToDate,
    clubOverridesByLeague,
  );

  return { schedule, movements };
}

export function getDivisionTierLabel(level: number): string {
  switch (level) {
    case 1:
      return "Tier 1 · Top Flight";
    case 2:
      return "Tier 2 · Second Div";
    case 3:
      return "Tier 3 · Third Div";
    case 4:
      return "Tier 4 · Fourth Div";
    case 5:
      return "Tier 5 · National";
    case 6:
      return "Tier 6 · Regional Semi-Pro";
    case 7:
      return "Tier 7 · Step 3 Non-League";
    default:
      return `Tier ${level}`;
  }
}

export function getSortedDivisionList(schedule: LeagueSeasonSchedule): Array<{
  league: string;
  country: string;
  divisionLevel: number;
  region: ScoutRegionFocus;
  clubCount: number;
}> {
  return Object.entries(schedule.divisionMeta)
    .map(([league, meta]) => ({
      league,
      country: meta.country,
      divisionLevel: meta.divisionLevel,
      region: meta.region,
      clubCount: (schedule.standings[league] || []).length,
    }))
    .sort((a, b) => {
      if (a.country !== b.country) {
        const order = [
          "England",
          "Spain",
          "Germany",
          "Italy",
          "France",
          "Portugal",
          "Netherlands",
          "Belgium",
          "Scotland",
          "Turkey",
          "Denmark",
          "Poland",
          "Croatia",
          "Brazil",
          "Argentina",
          "USA",
          "Mexico",
          "Japan",
          "Morocco",
          "Egypt",
        ];
        const ia = order.indexOf(a.country);
        const ib = order.indexOf(b.country);
        if (ia >= 0 && ib >= 0) return ia - ib;
        if (ia >= 0) return -1;
        if (ib >= 0) return 1;
        return a.country.localeCompare(b.country);
      }
      return a.divisionLevel - b.divisionLevel;
    });
}
