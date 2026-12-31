import { Club } from "../types";
import { CLUBS } from "../data/db";
import {
  getHistoricalLeagueSpec,
  getHistoricalClubDisplayName,
  isClubActiveInYear,
  getCareerDivisionOverride,
  getHistoricalLeagueRosterNames,
  findHistoricalClubOrigin,
} from "./historicalCompetitions";

// Master League Mapping database for teams worldwide (Calibrated to Real-World 2025/26 Divisions)
export const GLOBAL_LEAGUE_MAP: Record<
  string,
  { league: string; country: string; tier: number; reputation: number }
> = {
  // La Liga & Spain
  "real madrid": { league: "La Liga", country: "Spain", tier: 1, reputation: 99 },
  "real madrid cf": { league: "La Liga", country: "Spain", tier: 1, reputation: 99 },
  "barcelona": { league: "La Liga", country: "Spain", tier: 1, reputation: 98 },
  "fc barcelona": { league: "La Liga", country: "Spain", tier: 1, reputation: 98 },
  "atletico madrid": { league: "La Liga", country: "Spain", tier: 1, reputation: 92 },
  "atlético madrid": { league: "La Liga", country: "Spain", tier: 1, reputation: 92 },
  "athletic bilbao": { league: "La Liga", country: "Spain", tier: 2, reputation: 85 },
  "athletic club": { league: "La Liga", country: "Spain", tier: 2, reputation: 85 },
  "real sociedad": { league: "La Liga", country: "Spain", tier: 2, reputation: 84 },
  "real betis": { league: "La Liga", country: "Spain", tier: 2, reputation: 83 },
  "villarreal": { league: "La Liga", country: "Spain", tier: 2, reputation: 85 },
  "sevilla": { league: "La Liga", country: "Spain", tier: 2, reputation: 84 },
  "valencia": { league: "La Liga", country: "Spain", tier: 2, reputation: 82 },
  "girona": { league: "La Liga", country: "Spain", tier: 2, reputation: 82 },
  "osasuna": { league: "La Liga", country: "Spain", tier: 3, reputation: 80 },
  "celta vigo": { league: "La Liga", country: "Spain", tier: 3, reputation: 80 },
  "rayo vallecano": { league: "La Liga", country: "Spain", tier: 3, reputation: 79 },
  "getafe": { league: "La Liga", country: "Spain", tier: 3, reputation: 78 },
  "mallorca": { league: "La Liga", country: "Spain", tier: 3, reputation: 80 },
  "alavés": { league: "La Liga", country: "Spain", tier: 3, reputation: 78 },
  "alaves": { league: "La Liga", country: "Spain", tier: 3, reputation: 78 },
  "las palmas": { league: "Segunda División", country: "Spain", tier: 3, reputation: 76 },
  "leganés": { league: "Segunda División", country: "Spain", tier: 3, reputation: 75 },
  "leganes": { league: "Segunda División", country: "Spain", tier: 3, reputation: 75 },
  "espanyol": { league: "La Liga", country: "Spain", tier: 3, reputation: 79 },
  "valladolid": { league: "Segunda División", country: "Spain", tier: 3, reputation: 75 },
  "real valladolid": { league: "Segunda División", country: "Spain", tier: 3, reputation: 75 },
  "deportivo la coruña": { league: "Segunda División", country: "Spain", tier: 3, reputation: 77 },
  "cádiz": { league: "Segunda División", country: "Spain", tier: 3, reputation: 75 },
  "cadiz": { league: "Segunda División", country: "Spain", tier: 3, reputation: 75 },
  "málaga": { league: "Segunda División", country: "Spain", tier: 3, reputation: 76 },
  "malaga": { league: "Segunda División", country: "Spain", tier: 3, reputation: 76 },
  "málaga cf": { league: "Segunda División", country: "Spain", tier: 3, reputation: 76 },
  "zaragoza": { league: "Segunda División", country: "Spain", tier: 3, reputation: 76 },
  "real zaragoza": { league: "Segunda División", country: "Spain", tier: 3, reputation: 76 },
  "sporting gijón": { league: "Segunda División", country: "Spain", tier: 3, reputation: 76 },
  "real oviedo": { league: "La Liga", country: "Spain", tier: 3, reputation: 78 },
  "elche": { league: "La Liga", country: "Spain", tier: 3, reputation: 78 },
  "eibar": { league: "Segunda División", country: "Spain", tier: 3, reputation: 75 },
  "levante": { league: "La Liga", country: "Spain", tier: 3, reputation: 79 },
  "racing santander": { league: "Segunda División", country: "Spain", tier: 3, reputation: 77 },

  // Premier League & England
  "manchester city": { league: "Premier League", country: "England", tier: 1, reputation: 97 },
  "man city": { league: "Premier League", country: "England", tier: 1, reputation: 97 },
  "liverpool": { league: "Premier League", country: "England", tier: 1, reputation: 96 },
  "arsenal": { league: "Premier League", country: "England", tier: 1, reputation: 95 },
  "manchester united": { league: "Premier League", country: "England", tier: 1, reputation: 91 },
  "man united": { league: "Premier League", country: "England", tier: 1, reputation: 91 },
  "man utd": { league: "Premier League", country: "England", tier: 1, reputation: 91 },
  "chelsea": { league: "Premier League", country: "England", tier: 1, reputation: 92 },
  "tottenham": { league: "Premier League", country: "England", tier: 2, reputation: 88 },
  "tottenham hotspur": { league: "Premier League", country: "England", tier: 2, reputation: 88 },
  "spurs": { league: "Premier League", country: "England", tier: 2, reputation: 88 },
  "newcastle": { league: "Premier League", country: "England", tier: 2, reputation: 87 },
  "newcastle united": { league: "Premier League", country: "England", tier: 2, reputation: 87 },
  "aston villa": { league: "Premier League", country: "England", tier: 2, reputation: 87 },
  "west ham": { league: "Premier League", country: "England", tier: 2, reputation: 82 },
  "west ham united": { league: "Premier League", country: "England", tier: 2, reputation: 82 },
  "brighton": { league: "Premier League", country: "England", tier: 2, reputation: 84 },
  "bournemouth": { league: "Premier League", country: "England", tier: 3, reputation: 81 },
  "crystal palace": { league: "Premier League", country: "England", tier: 3, reputation: 81 },
  "wolves": { league: "Premier League", country: "England", tier: 3, reputation: 80 },
  "wolverhampton": { league: "Premier League", country: "England", tier: 3, reputation: 80 },
  "wolverhampton wanderers": { league: "Premier League", country: "England", tier: 3, reputation: 80 },
  "fulham": { league: "Premier League", country: "England", tier: 3, reputation: 81 },
  "everton": { league: "Premier League", country: "England", tier: 3, reputation: 80 },
  "brentford": { league: "Premier League", country: "England", tier: 3, reputation: 81 },
  "nottingham forest": { league: "Premier League", country: "England", tier: 2, reputation: 83 },
  "leicester city": { league: "Championship", country: "England", tier: 3, reputation: 79 },
  "leicester": { league: "Championship", country: "England", tier: 3, reputation: 79 },
  "ipswich town": { league: "Championship", country: "England", tier: 3, reputation: 78 },
  "southampton": { league: "Championship", country: "England", tier: 3, reputation: 78 },
  "leeds united": { league: "Premier League", country: "England", tier: 3, reputation: 81 },
  "leeds": { league: "Premier League", country: "England", tier: 3, reputation: 81 },
  "burnley": { league: "Premier League", country: "England", tier: 3, reputation: 79 },
  "sheffield united": { league: "Championship", country: "England", tier: 3, reputation: 78 },
  "sunderland": { league: "Premier League", country: "England", tier: 3, reputation: 79 },
  "norwich city": { league: "Championship", country: "England", tier: 3, reputation: 76 },
  "watford": { league: "Championship", country: "England", tier: 3, reputation: 76 },
  "west brom": { league: "Championship", country: "England", tier: 3, reputation: 76 },
  "middlesbrough": { league: "Championship", country: "England", tier: 3, reputation: 77 },
  "coventry city": { league: "Championship", country: "England", tier: 3, reputation: 77 },
  "hull city": { league: "Championship", country: "England", tier: 3, reputation: 76 },
  "blackburn": { league: "Championship", country: "England", tier: 3, reputation: 75 },
  "blackburn rovers": { league: "Championship", country: "England", tier: 3, reputation: 75 },
  "stoke city": { league: "Championship", country: "England", tier: 3, reputation: 75 },
  "birmingham city": { league: "Championship", country: "England", tier: 3, reputation: 76 },
  "wrexham": { league: "Championship", country: "England", tier: 3, reputation: 76 },
  "wrexham afc": { league: "Championship", country: "England", tier: 3, reputation: 76 },

  // Bundesliga & Germany
  "bayern munich": { league: "Bundesliga", country: "Germany", tier: 1, reputation: 97 },
  "bayern": { league: "Bundesliga", country: "Germany", tier: 1, reputation: 97 },
  "fc bayern": { league: "Bundesliga", country: "Germany", tier: 1, reputation: 97 },
  "bayer leverkusen": { league: "Bundesliga", country: "Germany", tier: 1, reputation: 91 },
  "leverkusen": { league: "Bundesliga", country: "Germany", tier: 1, reputation: 91 },
  "borussia dortmund": { league: "Bundesliga", country: "Germany", tier: 1, reputation: 91 },
  "dortmund": { league: "Bundesliga", country: "Germany", tier: 1, reputation: 91 },
  "bvb": { league: "Bundesliga", country: "Germany", tier: 1, reputation: 91 },
  "rb leipzig": { league: "Bundesliga", country: "Germany", tier: 2, reputation: 86 },
  "leipzig": { league: "Bundesliga", country: "Germany", tier: 2, reputation: 86 },
  "eintracht frankfurt": { league: "Bundesliga", country: "Germany", tier: 2, reputation: 85 },
  "frankfurt": { league: "Bundesliga", country: "Germany", tier: 2, reputation: 85 },
  "vfb stuttgart": { league: "Bundesliga", country: "Germany", tier: 2, reputation: 85 },
  "stuttgart": { league: "Bundesliga", country: "Germany", tier: 2, reputation: 85 },
  "sc freiburg": { league: "Bundesliga", country: "Germany", tier: 2, reputation: 82 },
  "freiburg": { league: "Bundesliga", country: "Germany", tier: 2, reputation: 82 },
  "tsg hoffenheim": { league: "Bundesliga", country: "Germany", tier: 3, reputation: 80 },
  "hoffenheim": { league: "Bundesliga", country: "Germany", tier: 3, reputation: 80 },
  "werder bremen": { league: "Bundesliga", country: "Germany", tier: 3, reputation: 81 },
  "bremen": { league: "Bundesliga", country: "Germany", tier: 3, reputation: 81 },
  "wolfsburg": { league: "Bundesliga", country: "Germany", tier: 2, reputation: 82 },
  "vfl wolfsburg": { league: "Bundesliga", country: "Germany", tier: 2, reputation: 82 },
  "augsburg": { league: "Bundesliga", country: "Germany", tier: 3, reputation: 79 },
  "fc augsburg": { league: "Bundesliga", country: "Germany", tier: 3, reputation: 79 },
  "mainz 05": { league: "Bundesliga", country: "Germany", tier: 3, reputation: 80 },
  "mainz": { league: "Bundesliga", country: "Germany", tier: 3, reputation: 80 },
  "borussia mönchengladbach": { league: "Bundesliga", country: "Germany", tier: 3, reputation: 81 },
  "borussia monchengladbach": { league: "Bundesliga", country: "Germany", tier: 3, reputation: 81 },
  "gladbach": { league: "Bundesliga", country: "Germany", tier: 3, reputation: 81 },
  "union berlin": { league: "Bundesliga", country: "Germany", tier: 3, reputation: 79 },
  "vfl bochum": { league: "2. Bundesliga", country: "Germany", tier: 3, reputation: 76 },
  "bochum": { league: "2. Bundesliga", country: "Germany", tier: 3, reputation: 76 },
  "st. pauli": { league: "Bundesliga", country: "Germany", tier: 3, reputation: 78 },
  "st pauli": { league: "Bundesliga", country: "Germany", tier: 3, reputation: 78 },
  "fc st. pauli": { league: "Bundesliga", country: "Germany", tier: 3, reputation: 78 },
  "fc st pauli": { league: "Bundesliga", country: "Germany", tier: 3, reputation: 78 },
  "holstein kiel": { league: "2. Bundesliga", country: "Germany", tier: 3, reputation: 75 },
  "heidenheim": { league: "Bundesliga", country: "Germany", tier: 3, reputation: 78 },
  "1. fc heidenheim": { league: "Bundesliga", country: "Germany", tier: 3, reputation: 78 },
  "schalke 04": { league: "2. Bundesliga", country: "Germany", tier: 3, reputation: 77 },
  "schalke": { league: "2. Bundesliga", country: "Germany", tier: 3, reputation: 77 },
  "sv elversberg": { league: "2. Bundesliga", country: "Germany", tier: 3, reputation: 75 },
  "elversberg": { league: "2. Bundesliga", country: "Germany", tier: 3, reputation: 75 },
  "sc paderborn": { league: "2. Bundesliga", country: "Germany", tier: 3, reputation: 75 },
  "paderborn": { league: "2. Bundesliga", country: "Germany", tier: 3, reputation: 75 },
  "hamburg": { league: "Bundesliga", country: "Germany", tier: 3, reputation: 80 },
  "hamburger sv": { league: "Bundesliga", country: "Germany", tier: 3, reputation: 80 },
  "hsv": { league: "Bundesliga", country: "Germany", tier: 3, reputation: 80 },
  "hertha bsc": { league: "2. Bundesliga", country: "Germany", tier: 3, reputation: 77 },
  "hertha berlin": { league: "2. Bundesliga", country: "Germany", tier: 3, reputation: 77 },
  "1. fc köln": { league: "Bundesliga", country: "Germany", tier: 3, reputation: 80 },
  "fc koln": { league: "Bundesliga", country: "Germany", tier: 3, reputation: 80 },
  "cologne": { league: "Bundesliga", country: "Germany", tier: 3, reputation: 80 },
  "fortuna düsseldorf": { league: "2. Bundesliga", country: "Germany", tier: 3, reputation: 76 },
  "kaiserslautern": { league: "2. Bundesliga", country: "Germany", tier: 3, reputation: 76 },
  "nuremberg": { league: "2. Bundesliga", country: "Germany", tier: 3, reputation: 75 },

  // Serie A & Italy
  "inter milan": { league: "Serie A", country: "Italy", tier: 1, reputation: 95 },
  "inter": { league: "Serie A", country: "Italy", tier: 1, reputation: 95 },
  "internazionale": { league: "Serie A", country: "Italy", tier: 1, reputation: 95 },
  "ac milan": { league: "Serie A", country: "Italy", tier: 1, reputation: 92 },
  "milan": { league: "Serie A", country: "Italy", tier: 1, reputation: 92 },
  "juventus": { league: "Serie A", country: "Italy", tier: 1, reputation: 93 },
  "juve": { league: "Serie A", country: "Italy", tier: 1, reputation: 93 },
  "napoli": { league: "Serie A", country: "Italy", tier: 1, reputation: 91 },
  "atalanta": { league: "Serie A", country: "Italy", tier: 2, reputation: 87 },
  "as roma": { league: "Serie A", country: "Italy", tier: 2, reputation: 86 },
  "roma": { league: "Serie A", country: "Italy", tier: 2, reputation: 86 },
  "lazio": { league: "Serie A", country: "Italy", tier: 2, reputation: 85 },
  "fiorentina": { league: "Serie A", country: "Italy", tier: 2, reputation: 84 },
  "bologna": { league: "Serie A", country: "Italy", tier: 2, reputation: 83 },
  "torino": { league: "Serie A", country: "Italy", tier: 3, reputation: 80 },
  "genoa": { league: "Serie A", country: "Italy", tier: 3, reputation: 79 },
  "monza": { league: "Serie B", country: "Italy", tier: 3, reputation: 76 },
  "verona": { league: "Serie A", country: "Italy", tier: 3, reputation: 78 },
  "hellas verona": { league: "Serie A", country: "Italy", tier: 3, reputation: 78 },
  "lecce": { league: "Serie A", country: "Italy", tier: 3, reputation: 77 },
  "udinese": { league: "Serie A", country: "Italy", tier: 3, reputation: 80 },
  "cagliari": { league: "Serie A", country: "Italy", tier: 3, reputation: 78 },
  "empoli": { league: "Serie B", country: "Italy", tier: 3, reputation: 76 },
  "parma": { league: "Serie A", country: "Italy", tier: 3, reputation: 79 },
  "como": { league: "Serie A", country: "Italy", tier: 3, reputation: 80 },
  "como 1907": { league: "Serie A", country: "Italy", tier: 3, reputation: 80 },
  "sassuolo": { league: "Serie A", country: "Italy", tier: 3, reputation: 79 },
  "pisa": { league: "Serie A", country: "Italy", tier: 3, reputation: 77 },
  "cremonese": { league: "Serie A", country: "Italy", tier: 3, reputation: 77 },
  "venezia": { league: "Serie B", country: "Italy", tier: 3, reputation: 76 },
  "frosinone": { league: "Serie B", country: "Italy", tier: 3, reputation: 75 },
  "sampdoria": { league: "Serie B", country: "Italy", tier: 3, reputation: 76 },
  "salernitana": { league: "Serie C", country: "Italy", tier: 4, reputation: 71 },
  "palermo": { league: "Serie B", country: "Italy", tier: 3, reputation: 76 },

  // Ligue 1 & France
  "psg": { league: "Ligue 1", country: "France", tier: 1, reputation: 96 },
  "paris saint-germain": { league: "Ligue 1", country: "France", tier: 1, reputation: 96 },
  "paris saint germain": { league: "Ligue 1", country: "France", tier: 1, reputation: 96 },
  "monaco": { league: "Ligue 1", country: "France", tier: 2, reputation: 87 },
  "as monaco": { league: "Ligue 1", country: "France", tier: 2, reputation: 87 },
  "marseille": { league: "Ligue 1", country: "France", tier: 2, reputation: 86 },
  "olympique marseille": { league: "Ligue 1", country: "France", tier: 2, reputation: 86 },
  "om": { league: "Ligue 1", country: "France", tier: 2, reputation: 86 },
  "lyon": { league: "Ligue 1", country: "France", tier: 2, reputation: 86 },
  "olympique lyonnais": { league: "Ligue 1", country: "France", tier: 2, reputation: 86 },
  "lille": { league: "Ligue 1", country: "France", tier: 2, reputation: 85 },
  "losc lille": { league: "Ligue 1", country: "France", tier: 2, reputation: 85 },
  "nice": { league: "Ligue 1", country: "France", tier: 2, reputation: 83 },
  "ogc nice": { league: "Ligue 1", country: "France", tier: 2, reputation: 83 },
  "lens": { league: "Ligue 1", country: "France", tier: 2, reputation: 83 },
  "rc lens": { league: "Ligue 1", country: "France", tier: 2, reputation: 83 },
  "brest": { league: "Ligue 1", country: "France", tier: 3, reputation: 80 },
  "stade brestois": { league: "Ligue 1", country: "France", tier: 3, reputation: 80 },
  "rennes": { league: "Ligue 1", country: "France", tier: 2, reputation: 83 },
  "stade rennais": { league: "Ligue 1", country: "France", tier: 2, reputation: 83 },
  "reims": { league: "Ligue 2", country: "France", tier: 3, reputation: 77 },
  "toulouse": { league: "Ligue 1", country: "France", tier: 3, reputation: 79 },
  "montpellier": { league: "Ligue 2", country: "France", tier: 3, reputation: 76 },
  "strasbourg": { league: "Ligue 1", country: "France", tier: 3, reputation: 80 },
  "nantes": { league: "Ligue 1", country: "France", tier: 3, reputation: 79 },
  "le havre": { league: "Ligue 1", country: "France", tier: 3, reputation: 76 },
  "auxerre": { league: "Ligue 1", country: "France", tier: 3, reputation: 78 },
  "angers": { league: "Ligue 1", country: "France", tier: 3, reputation: 76 },
  "lorient": { league: "Ligue 1", country: "France", tier: 3, reputation: 78 },
  "paris fc": { league: "Ligue 1", country: "France", tier: 3, reputation: 78 },
  "metz": { league: "Ligue 1", country: "France", tier: 3, reputation: 77 },
  "troyes": { league: "Ligue 2", country: "France", tier: 3, reputation: 75 },
  "le mans": { league: "Ligue 2", country: "France", tier: 3, reputation: 74 },
  "saint-étienne": { league: "Ligue 2", country: "France", tier: 3, reputation: 77 },
  "saint etienne": { league: "Ligue 2", country: "France", tier: 3, reputation: 77 },
  "bordeaux": { league: "Championnat National", country: "France", tier: 4, reputation: 72 },

  // Eredivisie (Netherlands)
  "ajax": { league: "Eredivisie", country: "Netherlands", tier: 2, reputation: 87 },
  "afc ajax": { league: "Eredivisie", country: "Netherlands", tier: 2, reputation: 87 },
  "psv": { league: "Eredivisie", country: "Netherlands", tier: 2, reputation: 86 },
  "psv eindhoven": { league: "Eredivisie", country: "Netherlands", tier: 2, reputation: 86 },
  "feyenoord": { league: "Eredivisie", country: "Netherlands", tier: 2, reputation: 85 },
  "az alkmaar": { league: "Eredivisie", country: "Netherlands", tier: 3, reputation: 81 },
  "az": { league: "Eredivisie", country: "Netherlands", tier: 3, reputation: 81 },
  "fc twente": { league: "Eredivisie", country: "Netherlands", tier: 3, reputation: 80 },
  "fc utrecht": { league: "Eredivisie", country: "Netherlands", tier: 3, reputation: 79 },
  "heerenveen": { league: "Eredivisie", country: "Netherlands", tier: 3, reputation: 77 },
  "sparta rotterdam": { league: "Eredivisie", country: "Netherlands", tier: 3, reputation: 76 },
  "nec nijmegen": { league: "Eredivisie", country: "Netherlands", tier: 3, reputation: 76 },
  "fc groningen": { league: "Eredivisie", country: "Netherlands", tier: 3, reputation: 77 },

  // Primeira Liga (Portugal)
  "benfica": { league: "Primeira Liga", country: "Portugal", tier: 2, reputation: 88 },
  "sl benfica": { league: "Primeira Liga", country: "Portugal", tier: 2, reputation: 88 },
  "porto": { league: "Primeira Liga", country: "Portugal", tier: 2, reputation: 87 },
  "fc porto": { league: "Primeira Liga", country: "Portugal", tier: 2, reputation: 87 },
  "sporting cp": { league: "Primeira Liga", country: "Portugal", tier: 2, reputation: 87 },
  "sporting lisbon": { league: "Primeira Liga", country: "Portugal", tier: 2, reputation: 87 },
  "sporting": { league: "Primeira Liga", country: "Portugal", tier: 2, reputation: 87 },
  "braga": { league: "Primeira Liga", country: "Portugal", tier: 2, reputation: 82 },
  "sc braga": { league: "Primeira Liga", country: "Portugal", tier: 2, reputation: 82 },
  "vitória de guimarães": { league: "Primeira Liga", country: "Portugal", tier: 3, reputation: 78 },
  "boavista": { league: "Primeira Liga", country: "Portugal", tier: 3, reputation: 77 },

  // Scottish Premiership
  "celtic": { league: "Scottish Premiership", country: "Scotland", tier: 2, reputation: 84 },
  "rangers": { league: "Scottish Premiership", country: "Scotland", tier: 2, reputation: 83 },
  "aberdeen": { league: "Scottish Premiership", country: "Scotland", tier: 3, reputation: 76 },
  "hearts": { league: "Scottish Premiership", country: "Scotland", tier: 3, reputation: 75 },
  "hibernian": { league: "Scottish Premiership", country: "Scotland", tier: 3, reputation: 74 },

  // Primera División (Argentina)
  "boca juniors": { league: "Primera División", country: "Argentina", tier: 2, reputation: 86 },
  "boca": { league: "Primera División", country: "Argentina", tier: 2, reputation: 86 },
  "river plate": { league: "Primera División", country: "Argentina", tier: 2, reputation: 86 },
  "river": { league: "Primera División", country: "Argentina", tier: 2, reputation: 86 },
  "racing club": { league: "Primera División", country: "Argentina", tier: 3, reputation: 80 },
  "independiente": { league: "Primera División", country: "Argentina", tier: 3, reputation: 81 },
  "san lorenzo": { league: "Primera División", country: "Argentina", tier: 3, reputation: 79 },
  "vélez sarsfield": { league: "Primera División", country: "Argentina", tier: 3, reputation: 78 },
  "estudiantes": { league: "Primera División", country: "Argentina", tier: 3, reputation: 78 },
  "rosario central": { league: "Primera División", country: "Argentina", tier: 3, reputation: 77 },
  "newell's old boys": { league: "Primera División", country: "Argentina", tier: 3, reputation: 77 },

  // Brasileirão (Brazil)
  "flamengo": { league: "Brasileirão", country: "Brazil", tier: 2, reputation: 87 },
  "palmeiras": { league: "Brasileirão", country: "Brazil", tier: 2, reputation: 87 },
  "santos": { league: "Brasileirão", country: "Brazil", tier: 2, reputation: 84 },
  "são paulo": { league: "Brasileirão", country: "Brazil", tier: 2, reputation: 85 },
  "sao paulo": { league: "Brasileirão", country: "Brazil", tier: 2, reputation: 85 },
  "corinthians": { league: "Brasileirão", country: "Brazil", tier: 2, reputation: 84 },
  "fluminense": { league: "Brasileirão", country: "Brazil", tier: 2, reputation: 84 },
  "botafogo": { league: "Brasileirão", country: "Brazil", tier: 2, reputation: 84 },
  "grêmio": { league: "Brasileirão", country: "Brazil", tier: 2, reputation: 83 },
  "gremio": { league: "Brasileirão", country: "Brazil", tier: 2, reputation: 83 },
  "internacional": { league: "Brasileirão", country: "Brazil", tier: 2, reputation: 83 },
  "atlético mineiro": { league: "Brasileirão", country: "Brazil", tier: 2, reputation: 84 },
  "atletico mineiro": { league: "Brasileirão", country: "Brazil", tier: 2, reputation: 84 },
  "cruzeiro": { league: "Brasileirão", country: "Brazil", tier: 3, reputation: 82 },
  "vasco da gama": { league: "Brasileirão", country: "Brazil", tier: 3, reputation: 80 },
  "bahia": { league: "Brasileirão", country: "Brazil", tier: 3, reputation: 79 },
  "fortaleza": { league: "Brasileirão", country: "Brazil", tier: 3, reputation: 79 },

  // MLS (USA)
  "inter miami": { league: "MLS", country: "USA", tier: 3, reputation: 84 },
  "lafc": { league: "MLS", country: "USA", tier: 3, reputation: 80 },
  "la galaxy": { league: "MLS", country: "USA", tier: 3, reputation: 80 },
  "columbus crew": { league: "MLS", country: "USA", tier: 3, reputation: 78 },
  "fc cincinnati": { league: "MLS", country: "USA", tier: 3, reputation: 77 },
  "seattle sounders": { league: "MLS", country: "USA", tier: 3, reputation: 78 },
  "atlanta united": { league: "MLS", country: "USA", tier: 3, reputation: 78 },
  "nycfc": { league: "MLS", country: "USA", tier: 3, reputation: 77 },

  // Saudi Pro League (Saudi Arabia)
  "al hilal": { league: "Saudi Pro League", country: "Saudi Arabia", tier: 2, reputation: 86 },
  "al-hilal": { league: "Saudi Pro League", country: "Saudi Arabia", tier: 2, reputation: 86 },
  "al nassr": { league: "Saudi Pro League", country: "Saudi Arabia", tier: 2, reputation: 85 },
  "al-nassr": { league: "Saudi Pro League", country: "Saudi Arabia", tier: 2, reputation: 85 },
  "al ittihad": { league: "Saudi Pro League", country: "Saudi Arabia", tier: 2, reputation: 84 },
  "al-ittihad": { league: "Saudi Pro League", country: "Saudi Arabia", tier: 2, reputation: 84 },
  "al ahli": { league: "Saudi Pro League", country: "Saudi Arabia", tier: 2, reputation: 84 },
  "al-ahli": { league: "Saudi Pro League", country: "Saudi Arabia", tier: 2, reputation: 84 },
  "al ettifaq": { league: "Saudi Pro League", country: "Saudi Arabia", tier: 3, reputation: 79 },
  "al shabab": { league: "Saudi Pro League", country: "Saudi Arabia", tier: 3, reputation: 79 },

  // Süper Lig (Turkey)
  "galatasaray": { league: "Süper Lig", country: "Turkey", tier: 2, reputation: 84 },
  "fenerbahçe": { league: "Süper Lig", country: "Turkey", tier: 2, reputation: 84 },
  "fenerbahce": { league: "Süper Lig", country: "Turkey", tier: 2, reputation: 84 },
  "beşiktaş": { league: "Süper Lig", country: "Turkey", tier: 2, reputation: 82 },
  "besiktas": { league: "Süper Lig", country: "Turkey", tier: 2, reputation: 82 },
  "trabzonspor": { league: "Süper Lig", country: "Turkey", tier: 3, reputation: 80 },
  "başakşehir": { league: "Süper Lig", country: "Turkey", tier: 3, reputation: 78 },
  "istanbul başakşehir": { league: "Süper Lig", country: "Turkey", tier: 3, reputation: 78 },
  "basaksehir": { league: "Süper Lig", country: "Turkey", tier: 3, reputation: 78 },
  "antalyaspor": { league: "Süper Lig", country: "Turkey", tier: 3, reputation: 77 },
  "adana demirspor": { league: "Süper Lig", country: "Turkey", tier: 3, reputation: 76 },

  // Chinese Super League (China - 2012-2020 Boom Era)
  "guangzhou fc": { league: "Chinese Super League", country: "China", tier: 3, reputation: 80 },
  "guangzhou evergrande": { league: "Chinese Super League", country: "China", tier: 3, reputation: 80 },
  "shanghai port": { league: "Chinese Super League", country: "China", tier: 3, reputation: 79 },
  "shanghai sipg": { league: "Chinese Super League", country: "China", tier: 3, reputation: 79 },
  "beijing guoan": { league: "Chinese Super League", country: "China", tier: 3, reputation: 78 },
  "shandong taishan": { league: "Chinese Super League", country: "China", tier: 3, reputation: 78 },
  "shandong luneng": { league: "Chinese Super League", country: "China", tier: 3, reputation: 78 },
  "jiangsu suning": { league: "Chinese Super League", country: "China", tier: 3, reputation: 78 },

  // Qatar Stars League & Gulf
  "al sadd": { league: "Qatar Stars League", country: "Qatar", tier: 3, reputation: 79 },
  "al-sadd": { league: "Qatar Stars League", country: "Qatar", tier: 3, reputation: 79 },
  "al duhail": { league: "Qatar Stars League", country: "Qatar", tier: 3, reputation: 78 },
  "al-duhail": { league: "Qatar Stars League", country: "Qatar", tier: 3, reputation: 78 },
  "al rayyan": { league: "Qatar Stars League", country: "Qatar", tier: 3, reputation: 77 },
  "al-rayyan": { league: "Qatar Stars League", country: "Qatar", tier: 3, reputation: 77 },
  "al gharafa": { league: "Qatar Stars League", country: "Qatar", tier: 3, reputation: 76 },
  "al ain": { league: "UAE Pro League", country: "UAE", tier: 3, reputation: 78 },
  "al-ain": { league: "UAE Pro League", country: "UAE", tier: 3, reputation: 78 },

  // Historical NASL (North American Soccer League 1970s-1980s)
  "new york cosmos": { league: "NASL", country: "USA", tier: 2, reputation: 85 },
  "ny cosmos": { league: "NASL", country: "USA", tier: 2, reputation: 85 },
  "los angeles aztecs": { league: "NASL", country: "USA", tier: 3, reputation: 80 },
  "la aztecs": { league: "NASL", country: "USA", tier: 3, reputation: 80 },
  "fort lauderdale strikers": { league: "NASL", country: "USA", tier: 3, reputation: 79 },
  "tampa bay rowdies": { league: "NASL", country: "USA", tier: 3, reputation: 78 },

  // J-League (Japan 1990s Boom & Modern)
  "kashima antlers": { league: "J-League", country: "Japan", tier: 3, reputation: 79 },
  "nagoya grampus": { league: "J-League", country: "Japan", tier: 3, reputation: 78 },
  "jubilo iwata": { league: "J-League", country: "Japan", tier: 3, reputation: 78 },
  "gamba osaka": { league: "J-League", country: "Japan", tier: 3, reputation: 77 },

  // Other Rest of Europe / Global
  "club brugge": { league: "Belgian Pro League", country: "Belgium", tier: 3, reputation: 80 },
  "anderlecht": { league: "Belgian Pro League", country: "Belgium", tier: 3, reputation: 79 },
  "olympiacos": { league: "Greek Super League", country: "Greece", tier: 3, reputation: 79 },
  "panathinaikos": { league: "Greek Super League", country: "Greece", tier: 3, reputation: 78 },
  "shakhtar donetsk": { league: "Ukrainian Premier League", country: "Ukraine", tier: 2, reputation: 82 },
  "dynamo kyiv": { league: "Ukrainian Premier League", country: "Ukraine", tier: 3, reputation: 80 },
  "red star belgrade": { league: "Serbian SuperLiga", country: "Serbia", tier: 3, reputation: 78 },
  "dinamo zagreb": { league: "Croatian HNL", country: "Croatia", tier: 3, reputation: 79 },
  "sparta prague": { league: "Czech First League", country: "Czechia", tier: 3, reputation: 78 },
  "slavia prague": { league: "Czech First League", country: "Czechia", tier: 3, reputation: 78 },
  "fc copenhagen": { league: "Danish Superliga", country: "Denmark", tier: 3, reputation: 78 },
  "salzburg": { league: "Austrian Bundesliga", country: "Austria", tier: 2, reputation: 82 },
  "rb salzburg": { league: "Austrian Bundesliga", country: "Austria", tier: 2, reputation: 82 },
  "young boys": { league: "Swiss Super League", country: "Switzerland", tier: 3, reputation: 78 },
  "basel": { league: "Swiss Super League", country: "Switzerland", tier: 3, reputation: 78 },
  "club américa": { league: "Liga MX", country: "Mexico", tier: 3, reputation: 80 },
  "club america": { league: "Liga MX", country: "Mexico", tier: 3, reputation: 80 },
  "chivas": { league: "Liga MX", country: "Mexico", tier: 3, reputation: 79 },
  "monterrey": { league: "Liga MX", country: "Mexico", tier: 3, reputation: 79 },
  "tigres": { league: "Liga MX", country: "Mexico", tier: 3, reputation: 79 },
  "urawa red diamonds": { league: "J-League", country: "Japan", tier: 3, reputation: 77 },
  "vissel kobe": { league: "J-League", country: "Japan", tier: 3, reputation: 77 },
  "yokohama f. marinos": { league: "J-League", country: "Japan", tier: 3, reputation: 76 },
  "ulsan hd": { league: "K-League", country: "South Korea", tier: 3, reputation: 77 },
  "jeonbuk hyundai": { league: "K-League", country: "South Korea", tier: 3, reputation: 77 },
  "al ahly": { league: "Egyptian Premier League", country: "Egypt", tier: 2, reputation: 82 },
  "zamalek": { league: "Egyptian Premier League", country: "Egypt", tier: 3, reputation: 79 },
  "wydad casablanca": { league: "Moroccan Botola", country: "Morocco", tier: 3, reputation: 78 },
  "mamelodi sundowns": { league: "South African PSL", country: "South Africa", tier: 3, reputation: 78 },
};

export interface HistoricalDivisionSpan {
  start: number;
  end: number;
  league: string;
  tier?: number;
  reputation?: number;
}

/**
 * Year-by-year historical division overrides (1950–2035) for clubs whose division
 * changed across decades or between 2023/24 (2024), 2024/25 (2025), and 2025/26 (2026+).
 */
export const CLUB_SEASON_DIVISION_HISTORY: Record<string, HistoricalDivisionSpan[]> = {
  // England
  "west ham": [
    { start: 1950, end: 1958, league: "Championship", tier: 3, reputation: 76 },
    { start: 1959, end: 2011, league: "Premier League", tier: 3, reputation: 81 },
    { start: 2012, end: 2012, league: "Championship", tier: 3, reputation: 78 },
    { start: 2013, end: 2026, league: "Premier League", tier: 2, reputation: 82 },
    { start: 2027, end: 2035, league: "Championship", tier: 3, reputation: 78 },
  ],
  "west ham united": [
    { start: 1950, end: 1958, league: "Championship", tier: 3, reputation: 76 },
    { start: 1959, end: 2011, league: "Premier League", tier: 3, reputation: 81 },
    { start: 2012, end: 2012, league: "Championship", tier: 3, reputation: 78 },
    { start: 2013, end: 2026, league: "Premier League", tier: 2, reputation: 82 },
    { start: 2027, end: 2035, league: "Championship", tier: 3, reputation: 78 },
  ],
  "burnley": [
    { start: 1950, end: 1976, league: "Premier League", tier: 2, reputation: 82 },
    { start: 1977, end: 2009, league: "Championship", tier: 4, reputation: 74 },
    { start: 2010, end: 2022, league: "Premier League", tier: 3, reputation: 79 },
    { start: 2023, end: 2023, league: "Championship", tier: 3, reputation: 77 },
    { start: 2024, end: 2024, league: "Premier League", tier: 3, reputation: 78 },
    { start: 2025, end: 2025, league: "Championship", tier: 3, reputation: 77 },
    { start: 2026, end: 2026, league: "Premier League", tier: 3, reputation: 79 },
    { start: 2027, end: 2035, league: "Championship", tier: 3, reputation: 77 },
  ],
  "wolverhampton wanderers": [
    { start: 1950, end: 1965, league: "Premier League", tier: 1, reputation: 88 },
    { start: 1966, end: 1984, league: "Premier League", tier: 2, reputation: 82 },
    { start: 1985, end: 2009, league: "Championship", tier: 3, reputation: 76 },
    { start: 2010, end: 2012, league: "Premier League", tier: 3, reputation: 78 },
    { start: 2013, end: 2018, league: "Championship", tier: 3, reputation: 76 },
    { start: 2019, end: 2026, league: "Premier League", tier: 3, reputation: 80 },
    { start: 2027, end: 2035, league: "Championship", tier: 3, reputation: 77 },
  ],
  "wolverhampton": [
    { start: 2019, end: 2026, league: "Premier League", tier: 3, reputation: 80 },
    { start: 2027, end: 2035, league: "Championship", tier: 3, reputation: 77 },
  ],
  "wolves": [
    { start: 2019, end: 2026, league: "Premier League", tier: 3, reputation: 80 },
    { start: 2027, end: 2035, league: "Championship", tier: 3, reputation: 77 },
  ],
  "coventry city": [
    { start: 1968, end: 2001, league: "Premier League", tier: 3, reputation: 79 },
    { start: 2002, end: 2012, league: "Championship", tier: 4, reputation: 74 },
    { start: 2013, end: 2020, league: "League One", tier: 4, reputation: 68 },
    { start: 2021, end: 2026, league: "Championship", tier: 3, reputation: 77 },
    { start: 2027, end: 2035, league: "Premier League", tier: 3, reputation: 79 },
  ],
  "ipswich town": [
    { start: 1962, end: 1986, league: "Premier League", tier: 2, reputation: 85 },
    { start: 1993, end: 1995, league: "Premier League", tier: 3, reputation: 78 },
    { start: 2001, end: 2002, league: "Premier League", tier: 3, reputation: 79 },
    { start: 2003, end: 2019, league: "Championship", tier: 4, reputation: 74 },
    { start: 2020, end: 2023, league: "League One", tier: 4, reputation: 69 },
    { start: 2024, end: 2024, league: "Championship", tier: 3, reputation: 76 },
    { start: 2025, end: 2025, league: "Premier League", tier: 3, reputation: 78 },
    { start: 2026, end: 2026, league: "Championship", tier: 3, reputation: 78 },
    { start: 2027, end: 2035, league: "Premier League", tier: 3, reputation: 79 },
  ],
  "hull city": [
    { start: 2009, end: 2010, league: "Premier League", tier: 3, reputation: 77 },
    { start: 2014, end: 2017, league: "Premier League", tier: 3, reputation: 77 },
    { start: 2018, end: 2026, league: "Championship", tier: 3, reputation: 76 },
    { start: 2027, end: 2035, league: "Premier League", tier: 3, reputation: 78 },
  ],
  "leeds united": [
    { start: 1965, end: 1982, league: "Premier League", tier: 1, reputation: 90 },
    { start: 1990, end: 2004, league: "Premier League", tier: 2, reputation: 86 },
    { start: 2005, end: 2007, league: "Championship", tier: 3, reputation: 76 },
    { start: 2008, end: 2010, league: "League One", tier: 4, reputation: 71 },
    { start: 2011, end: 2020, league: "Championship", tier: 3, reputation: 77 },
    { start: 2021, end: 2023, league: "Premier League", tier: 3, reputation: 80 },
    { start: 2024, end: 2025, league: "Championship", tier: 3, reputation: 79 },
    { start: 2026, end: 2035, league: "Premier League", tier: 3, reputation: 81 },
  ],
  "sunderland": [
    { start: 1950, end: 1958, league: "Premier League", tier: 2, reputation: 82 },
    { start: 2000, end: 2017, league: "Premier League", tier: 3, reputation: 79 },
    { start: 2018, end: 2018, league: "Championship", tier: 4, reputation: 74 },
    { start: 2019, end: 2022, league: "League One", tier: 4, reputation: 70 },
    { start: 2023, end: 2025, league: "Championship", tier: 3, reputation: 77 },
    { start: 2026, end: 2035, league: "Premier League", tier: 3, reputation: 79 },
  ],
  "leicester city": [
    { start: 1995, end: 2002, league: "Premier League", tier: 3, reputation: 79 },
    { start: 2004, end: 2014, league: "Championship", tier: 3, reputation: 76 },
    { start: 2015, end: 2023, league: "Premier League", tier: 2, reputation: 85 },
    { start: 2024, end: 2024, league: "Championship", tier: 3, reputation: 79 },
    { start: 2025, end: 2025, league: "Premier League", tier: 3, reputation: 80 },
    { start: 2026, end: 2035, league: "Championship", tier: 3, reputation: 79 },
  ],
  "southampton": [
    { start: 1979, end: 2005, league: "Premier League", tier: 3, reputation: 80 },
    { start: 2006, end: 2012, league: "Championship", tier: 3, reputation: 76 },
    { start: 2013, end: 2023, league: "Premier League", tier: 3, reputation: 81 },
    { start: 2024, end: 2024, league: "Championship", tier: 3, reputation: 78 },
    { start: 2025, end: 2025, league: "Premier League", tier: 3, reputation: 79 },
    { start: 2026, end: 2035, league: "Championship", tier: 3, reputation: 78 },
  ],
  "nottingham forest": [
    { start: 1978, end: 1993, league: "Premier League", tier: 1, reputation: 90 },
    { start: 2000, end: 2022, league: "Championship", tier: 3, reputation: 76 },
    { start: 2023, end: 2035, league: "Premier League", tier: 2, reputation: 83 },
  ],
  "manchester city": [
    { start: 1997, end: 1998, league: "Championship", tier: 3, reputation: 76 },
    { start: 1999, end: 1999, league: "League One", tier: 4, reputation: 72 },
    { start: 2000, end: 2000, league: "Championship", tier: 3, reputation: 77 },
    { start: 2002, end: 2002, league: "Championship", tier: 3, reputation: 78 },
  ],

  // Spain
  "girona": [
    { start: 1950, end: 2017, league: "Segunda División", tier: 4, reputation: 72 },
    { start: 2018, end: 2019, league: "La Liga", tier: 3, reputation: 78 },
    { start: 2020, end: 2022, league: "Segunda División", tier: 4, reputation: 75 },
    { start: 2023, end: 2026, league: "La Liga", tier: 2, reputation: 82 },
    { start: 2027, end: 2035, league: "Segunda División", tier: 3, reputation: 78 },
  ],
  "mallorca": [
    { start: 1998, end: 2013, league: "La Liga", tier: 2, reputation: 82 },
    { start: 2014, end: 2021, league: "Segunda División", tier: 3, reputation: 75 },
    { start: 2022, end: 2026, league: "La Liga", tier: 3, reputation: 80 },
    { start: 2027, end: 2035, league: "Segunda División", tier: 3, reputation: 77 },
  ],
  "real oviedo": [
    { start: 1989, end: 2001, league: "La Liga", tier: 3, reputation: 79 },
    { start: 2002, end: 2025, league: "Segunda División", tier: 4, reputation: 74 },
    { start: 2026, end: 2026, league: "La Liga", tier: 3, reputation: 78 },
    { start: 2027, end: 2035, league: "Segunda División", tier: 3, reputation: 76 },
  ],
  "deportivo la coruña": [
    { start: 1992, end: 2011, league: "La Liga", tier: 1, reputation: 90 },
    { start: 2012, end: 2018, league: "La Liga", tier: 3, reputation: 79 },
    { start: 2019, end: 2020, league: "Segunda División", tier: 4, reputation: 74 },
    { start: 2021, end: 2024, league: "Primera Federación", tier: 4, reputation: 70 },
    { start: 2025, end: 2026, league: "Segunda División", tier: 3, reputation: 77 },
    { start: 2027, end: 2035, league: "La Liga", tier: 3, reputation: 79 },
  ],
  "málaga": [
    { start: 2000, end: 2018, league: "La Liga", tier: 2, reputation: 83 },
    { start: 2019, end: 2023, league: "Segunda División", tier: 4, reputation: 74 },
    { start: 2024, end: 2024, league: "Primera Federación", tier: 4, reputation: 70 },
    { start: 2025, end: 2026, league: "Segunda División", tier: 3, reputation: 76 },
    { start: 2027, end: 2035, league: "La Liga", tier: 3, reputation: 78 },
  ],
  "malaga": [
    { start: 2000, end: 2018, league: "La Liga", tier: 2, reputation: 83 },
    { start: 2019, end: 2023, league: "Segunda División", tier: 4, reputation: 74 },
    { start: 2024, end: 2024, league: "Primera Federación", tier: 4, reputation: 70 },
    { start: 2025, end: 2026, league: "Segunda División", tier: 3, reputation: 76 },
    { start: 2027, end: 2035, league: "La Liga", tier: 3, reputation: 78 },
  ],
  "málaga cf": [
    { start: 2000, end: 2018, league: "La Liga", tier: 2, reputation: 83 },
    { start: 2019, end: 2023, league: "Segunda División", tier: 4, reputation: 74 },
    { start: 2024, end: 2024, league: "Primera Federación", tier: 4, reputation: 70 },
    { start: 2025, end: 2026, league: "Segunda División", tier: 3, reputation: 76 },
    { start: 2027, end: 2035, league: "La Liga", tier: 3, reputation: 78 },
  ],
  "racing santander": [
    { start: 1994, end: 2012, league: "La Liga", tier: 3, reputation: 79 },
    { start: 2013, end: 2026, league: "Segunda División", tier: 3, reputation: 77 },
    { start: 2027, end: 2035, league: "La Liga", tier: 3, reputation: 78 },
  ],
  "levante": [
    { start: 2018, end: 2022, league: "La Liga", tier: 3, reputation: 78 },
    { start: 2023, end: 2025, league: "Segunda División", tier: 3, reputation: 76 },
    { start: 2026, end: 2035, league: "La Liga", tier: 3, reputation: 79 },
  ],
  "elche": [
    { start: 2021, end: 2023, league: "La Liga", tier: 3, reputation: 77 },
    { start: 2024, end: 2025, league: "Segunda División", tier: 3, reputation: 75 },
    { start: 2026, end: 2035, league: "La Liga", tier: 3, reputation: 78 },
  ],
  "atlético madrid": [
    { start: 2001, end: 2002, league: "Segunda División", tier: 3, reputation: 78 },
  ],

  // Italy
  "juventus": [
    { start: 2006, end: 2007, league: "Serie B", tier: 3, reputation: 82 },
  ],
  "parma": [
    { start: 1991, end: 2015, league: "Serie A", tier: 1, reputation: 88 },
    { start: 2016, end: 2018, league: "Serie C", tier: 4, reputation: 70 },
    { start: 2019, end: 2021, league: "Serie A", tier: 3, reputation: 78 },
    { start: 2022, end: 2024, league: "Serie B", tier: 3, reputation: 75 },
    { start: 2025, end: 2035, league: "Serie A", tier: 3, reputation: 79 },
  ],
  "como 1907": [
    { start: 1950, end: 2024, league: "Serie B", tier: 4, reputation: 72 },
    { start: 2025, end: 2035, league: "Serie A", tier: 3, reputation: 80 },
  ],
  "como": [
    { start: 1950, end: 2024, league: "Serie B", tier: 4, reputation: 72 },
    { start: 2025, end: 2035, league: "Serie A", tier: 3, reputation: 80 },
  ],
  "venezia": [
    { start: 1950, end: 2021, league: "Serie B", tier: 4, reputation: 73 },
    { start: 2022, end: 2022, league: "Serie A", tier: 3, reputation: 76 },
    { start: 2023, end: 2024, league: "Serie B", tier: 4, reputation: 74 },
    { start: 2025, end: 2025, league: "Serie A", tier: 3, reputation: 77 },
    { start: 2026, end: 2026, league: "Serie B", tier: 3, reputation: 76 },
    { start: 2027, end: 2035, league: "Serie A", tier: 3, reputation: 78 },
  ],
  "frosinone": [
    { start: 1950, end: 2023, league: "Serie B", tier: 4, reputation: 73 },
    { start: 2024, end: 2024, league: "Serie A", tier: 3, reputation: 76 },
    { start: 2025, end: 2026, league: "Serie B", tier: 3, reputation: 75 },
    { start: 2027, end: 2035, league: "Serie A", tier: 3, reputation: 77 },
  ],
  "monza": [
    { start: 1950, end: 2022, league: "Serie B", tier: 4, reputation: 72 },
    { start: 2023, end: 2025, league: "Serie A", tier: 3, reputation: 78 },
    { start: 2026, end: 2026, league: "Serie B", tier: 3, reputation: 76 },
    { start: 2027, end: 2035, league: "Serie A", tier: 3, reputation: 78 },
  ],
  "hellas verona": [
    { start: 1984, end: 1986, league: "Serie A", tier: 1, reputation: 88 },
    { start: 2020, end: 2026, league: "Serie A", tier: 3, reputation: 78 },
    { start: 2027, end: 2035, league: "Serie B", tier: 3, reputation: 76 },
  ],
  "verona": [
    { start: 1984, end: 1986, league: "Serie A", tier: 1, reputation: 88 },
    { start: 2020, end: 2026, league: "Serie A", tier: 3, reputation: 78 },
    { start: 2027, end: 2035, league: "Serie B", tier: 3, reputation: 76 },
  ],
  "cremonese": [
    { start: 1950, end: 2025, league: "Serie B", tier: 4, reputation: 74 },
    { start: 2026, end: 2026, league: "Serie A", tier: 3, reputation: 77 },
    { start: 2027, end: 2035, league: "Serie B", tier: 3, reputation: 75 },
  ],
  "pisa": [
    { start: 1950, end: 2025, league: "Serie B", tier: 4, reputation: 74 },
    { start: 2026, end: 2026, league: "Serie A", tier: 3, reputation: 77 },
    { start: 2027, end: 2035, league: "Serie B", tier: 3, reputation: 75 },
  ],
  "sassuolo": [
    { start: 2014, end: 2024, league: "Serie A", tier: 3, reputation: 79 },
    { start: 2025, end: 2025, league: "Serie B", tier: 3, reputation: 76 },
    { start: 2026, end: 2035, league: "Serie A", tier: 3, reputation: 79 },
  ],

  // Germany
  "schalke 04": [
    { start: 1950, end: 2021, league: "Bundesliga", tier: 2, reputation: 85 },
    { start: 2022, end: 2022, league: "2. Bundesliga", tier: 3, reputation: 77 },
    { start: 2023, end: 2023, league: "Bundesliga", tier: 3, reputation: 79 },
    { start: 2024, end: 2026, league: "2. Bundesliga", tier: 3, reputation: 77 },
    { start: 2027, end: 2035, league: "Bundesliga", tier: 3, reputation: 79 },
  ],
  "schalke": [
    { start: 1950, end: 2021, league: "Bundesliga", tier: 2, reputation: 85 },
    { start: 2022, end: 2022, league: "2. Bundesliga", tier: 3, reputation: 77 },
    { start: 2023, end: 2023, league: "Bundesliga", tier: 3, reputation: 79 },
    { start: 2024, end: 2026, league: "2. Bundesliga", tier: 3, reputation: 77 },
    { start: 2027, end: 2035, league: "Bundesliga", tier: 3, reputation: 79 },
  ],
  "hamburger sv": [
    { start: 1950, end: 2018, league: "Bundesliga", tier: 2, reputation: 85 },
    { start: 2019, end: 2025, league: "2. Bundesliga", tier: 3, reputation: 76 },
    { start: 2026, end: 2035, league: "Bundesliga", tier: 3, reputation: 80 },
  ],
  "1. fc köln": [
    { start: 1950, end: 2024, league: "Bundesliga", tier: 3, reputation: 80 },
    { start: 2025, end: 2025, league: "2. Bundesliga", tier: 3, reputation: 77 },
    { start: 2026, end: 2035, league: "Bundesliga", tier: 3, reputation: 80 },
  ],
  "wolfsburg": [
    { start: 1998, end: 2026, league: "Bundesliga", tier: 2, reputation: 82 },
    { start: 2027, end: 2035, league: "2. Bundesliga", tier: 3, reputation: 78 },
  ],
  "vfl wolfsburg": [
    { start: 1998, end: 2026, league: "Bundesliga", tier: 2, reputation: 82 },
    { start: 2027, end: 2035, league: "2. Bundesliga", tier: 3, reputation: 78 },
  ],
  "fc st. pauli": [
    { start: 1950, end: 2024, league: "2. Bundesliga", tier: 4, reputation: 74 },
    { start: 2025, end: 2026, league: "Bundesliga", tier: 3, reputation: 78 },
    { start: 2027, end: 2035, league: "2. Bundesliga", tier: 3, reputation: 76 },
  ],
  "st. pauli": [
    { start: 1950, end: 2024, league: "2. Bundesliga", tier: 4, reputation: 74 },
    { start: 2025, end: 2026, league: "Bundesliga", tier: 3, reputation: 78 },
    { start: 2027, end: 2035, league: "2. Bundesliga", tier: 3, reputation: 76 },
  ],
  "st pauli": [
    { start: 1950, end: 2024, league: "2. Bundesliga", tier: 4, reputation: 74 },
    { start: 2025, end: 2026, league: "Bundesliga", tier: 3, reputation: 78 },
    { start: 2027, end: 2035, league: "2. Bundesliga", tier: 3, reputation: 76 },
  ],
  "1. fc heidenheim": [
    { start: 1950, end: 2023, league: "2. Bundesliga", tier: 4, reputation: 73 },
    { start: 2024, end: 2026, league: "Bundesliga", tier: 3, reputation: 78 },
    { start: 2027, end: 2035, league: "2. Bundesliga", tier: 3, reputation: 76 },
  ],
  "heidenheim": [
    { start: 1950, end: 2023, league: "2. Bundesliga", tier: 4, reputation: 73 },
    { start: 2024, end: 2026, league: "Bundesliga", tier: 3, reputation: 78 },
    { start: 2027, end: 2035, league: "2. Bundesliga", tier: 3, reputation: 76 },
  ],
  "sv elversberg": [
    { start: 1950, end: 2023, league: "3. Liga", tier: 5, reputation: 65 },
    { start: 2024, end: 2026, league: "2. Bundesliga", tier: 3, reputation: 75 },
    { start: 2027, end: 2035, league: "Bundesliga", tier: 3, reputation: 78 },
  ],
  "elversberg": [
    { start: 1950, end: 2023, league: "3. Liga", tier: 5, reputation: 65 },
    { start: 2024, end: 2026, league: "2. Bundesliga", tier: 3, reputation: 75 },
    { start: 2027, end: 2035, league: "Bundesliga", tier: 3, reputation: 78 },
  ],
  "sc paderborn": [
    { start: 1950, end: 2026, league: "2. Bundesliga", tier: 3, reputation: 75 },
    { start: 2027, end: 2035, league: "Bundesliga", tier: 3, reputation: 78 },
  ],
  "paderborn": [
    { start: 1950, end: 2026, league: "2. Bundesliga", tier: 3, reputation: 75 },
    { start: 2027, end: 2035, league: "Bundesliga", tier: 3, reputation: 78 },
  ],
  "rb leipzig": [
    { start: 2009, end: 2014, league: "3. Liga", tier: 4, reputation: 68 },
    { start: 2015, end: 2016, league: "2. Bundesliga", tier: 3, reputation: 76 },
    { start: 2017, end: 2035, league: "Bundesliga", tier: 2, reputation: 86 },
  ],

  // France
  "nantes": [
    { start: 1964, end: 2007, league: "Ligue 1", tier: 2, reputation: 84 },
    { start: 2008, end: 2013, league: "Ligue 2", tier: 3, reputation: 75 },
    { start: 2014, end: 2026, league: "Ligue 1", tier: 3, reputation: 79 },
    { start: 2027, end: 2035, league: "Ligue 2", tier: 3, reputation: 76 },
  ],
  "metz": [
    { start: 1950, end: 2023, league: "Ligue 2", tier: 3, reputation: 75 },
    { start: 2024, end: 2024, league: "Ligue 1", tier: 3, reputation: 77 },
    { start: 2025, end: 2025, league: "Ligue 2", tier: 3, reputation: 75 },
    { start: 2026, end: 2026, league: "Ligue 1", tier: 3, reputation: 77 },
    { start: 2027, end: 2035, league: "Ligue 2", tier: 3, reputation: 75 },
  ],
  "troyes": [
    { start: 1950, end: 2026, league: "Ligue 2", tier: 3, reputation: 75 },
    { start: 2027, end: 2035, league: "Ligue 1", tier: 3, reputation: 77 },
  ],
  "le mans": [
    { start: 2004, end: 2010, league: "Ligue 1", tier: 3, reputation: 78 },
    { start: 2011, end: 2026, league: "Ligue 2", tier: 3, reputation: 74 },
    { start: 2027, end: 2035, league: "Ligue 1", tier: 3, reputation: 77 },
  ],
  "lorient": [
    { start: 2021, end: 2024, league: "Ligue 1", tier: 3, reputation: 78 },
    { start: 2025, end: 2025, league: "Ligue 2", tier: 3, reputation: 75 },
    { start: 2026, end: 2035, league: "Ligue 1", tier: 3, reputation: 78 },
  ],
  "paris fc": [
    { start: 1969, end: 2025, league: "Ligue 2", tier: 3, reputation: 74 },
    { start: 2026, end: 2035, league: "Ligue 1", tier: 3, reputation: 78 },
  ],
  "bordeaux": [
    { start: 1950, end: 2022, league: "Ligue 1", tier: 2, reputation: 85 },
    { start: 2023, end: 2024, league: "Ligue 2", tier: 3, reputation: 76 },
    { start: 2025, end: 2035, league: "Championnat National", tier: 4, reputation: 72 },
  ],
  "saint-étienne": [
    { start: 1950, end: 2022, league: "Ligue 1", tier: 2, reputation: 84 },
    { start: 2023, end: 2024, league: "Ligue 2", tier: 3, reputation: 76 },
    { start: 2025, end: 2025, league: "Ligue 1", tier: 3, reputation: 78 },
    { start: 2026, end: 2035, league: "Ligue 2", tier: 3, reputation: 77 },
  ],
  "monaco": [
    { start: 2012, end: 2013, league: "Ligue 2", tier: 3, reputation: 76 },
  ],
  "rangers": [
    { start: 2013, end: 2016, league: "Scottish Championship", tier: 4, reputation: 72 },
  ],
};

export function applyHistoricalClubDivision(club: Club, year?: number): Club {
  if (!year) return club;
  const displayName = getHistoricalClubDisplayName(club.name, year);

  // 1. Check active career promotion/relegation overrides first
  const careerOverride = getCareerDivisionOverride(club.name);
  if (careerOverride) {
    return {
      ...club,
      name: displayName,
      league: careerOverride.league,
      country: club.country || getCountryForLeague(careerOverride.league),
      tier: careerOverride.tier ?? club.tier,
      reputation: careerOverride.reputation ?? club.reputation,
    };
  }

  // 2. Check explicit historical division span overrides
  const key = (club.name || "").trim().toLowerCase();
  const spans = CLUB_SEASON_DIVISION_HISTORY[key];
  if (spans) {
    const match = spans.find((s) => year >= s.start && year <= s.end);
    if (match) {
      return {
        ...club,
        name: displayName,
        league: match.league,
        country: club.country || getCountryForLeague(match.league),
        tier: match.tier ?? club.tier,
        reputation: match.reputation ?? club.reputation,
      };
    }
  }

  // 3. Check if a lower-division club was in its country's historical top flight in this year
  const country = club.country || getCountryForLeague(club.league);
  const topFlightByCountry: Record<string, string> = {
    England: "Premier League",
    Spain: "La Liga",
    Italy: "Serie A",
    Germany: "Bundesliga",
    France: "Ligue 1",
    Portugal: "Primeira Liga",
    Netherlands: "Eredivisie",
    Scotland: "Scottish Premiership",
    Turkey: "Süper Lig",
    Belgium: "Belgian Pro League",
    Argentina: "Primera División",
    Brazil: "Brasileirão",
    USA: year <= 1984 ? "NASL" : "MLS",
    "Saudi Arabia": "Saudi Pro League",
  };
  const countryTopFlight = topFlightByCountry[country];
  if (countryTopFlight && club.league !== countryTopFlight) {
    const topRoster = getHistoricalLeagueRosterNames(countryTopFlight, year);
    if (topRoster.some((r) => r.toLowerCase() === key)) {
      return {
        ...club,
        name: displayName,
        league: countryTopFlight,
        country,
        tier: Math.min(club.tier || 3, 3) as any,
        reputation: Math.max(club.reputation || 76, 77),
      };
    }
  }

  return {
    ...club,
    name: displayName,
  };
}

export function resolveClubInfo(
  clubName: string,
  baseClubs: Club[] = [],
  year?: number,
  fallbackClub?: Partial<Club>
): Club {
  if (!clubName) {
    return {
      id: "unknown",
      name: "Unknown FC",
      league: fallbackClub?.league || "Premier League",
      country: fallbackClub?.country || getCountryForLeague(fallbackClub?.league || "Premier League"),
      tier: fallbackClub?.tier ?? 3,
      reputation: fallbackClub?.reputation ?? 75,
    };
  }

  const clean = clubName.trim();
  const lower = clean.toLowerCase();
  const stripAccents = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  const norm = stripAccents(clean);

  // 1. Direct match in provided baseClubs (exact or accent-insensitive)
  if (baseClubs && baseClubs.length > 0) {
    const found =
      baseClubs.find((c) => c?.name && c.name.toLowerCase() === lower) ||
      baseClubs.find((c) => c?.name && stripAccents(c.name) === norm);
    if (found) {
      return applyHistoricalClubDivision(
        {
          ...found,
          country: found.country || getCountryForLeague(found.league),
        },
        year
      );
    }
  }

  // 2. Direct match in global master CLUBS database (exact or accent-insensitive)
  const masterClub =
    CLUBS.find((c) => c?.name && c.name.toLowerCase() === lower) ||
    CLUBS.find((c) => c?.name && stripAccents(c.name) === norm);
  if (masterClub) {
    return applyHistoricalClubDivision(
      {
        ...masterClub,
        country: masterClub.country || getCountryForLeague(masterClub.league),
      },
      year
    );
  }

  // 3. Match in global lookup map
  const mapped = GLOBAL_LEAGUE_MAP[lower] || GLOBAL_LEAGUE_MAP[norm];
  if (mapped) {
    return applyHistoricalClubDivision(
      {
        id: `club_${lower.replace(/[^a-z0-9]/g, "_")}`,
        name: clean,
        league: mapped.league,
        country: mapped.country,
        tier: mapped.tier,
        reputation: mapped.reputation,
      },
      year
    );
  }

  // 3.5. Match in Historical Reserve & Era League Pools (prevents clubs like East Fife, RC Paris, Clyde, etc. from defaulting to England/Premier League!)
  const historicalOrigin = findHistoricalClubOrigin(clean);
  if (historicalOrigin) {
    return applyHistoricalClubDivision(
      {
        id: `club_${lower.replace(/[^a-z0-9]/g, "_")}`,
        name: historicalOrigin.name,
        league: historicalOrigin.league,
        country: historicalOrigin.country,
        tier: historicalOrigin.tier,
        reputation: historicalOrigin.reputation,
      },
      year
    );
  }

  // 4. Safe exact/prefix match in master CLUBS database (only with significant length)
  if (norm.length >= 5) {
    const masterPartial = CLUBS.find((c) => {
      if (!c?.name) return false;
      const cNorm = stripAccents(c.name);
      return (
        (cNorm.length >= 5 && (cNorm.startsWith(norm) || norm.startsWith(cNorm))) ||
        cNorm === norm
      );
    });
    if (masterPartial) {
      return applyHistoricalClubDivision(
        {
          ...masterPartial,
          country: masterPartial.country || getCountryForLeague(masterPartial.league),
        },
        year
      );
    }
  }

  // 4.5. If caller already passed valid club league/country metadata for a custom/generated club, preserve it instead of overwriting with England/Premier League!
  if (fallbackClub?.league) {
    const preservedCountry = fallbackClub.country || getCountryForLeague(fallbackClub.league);
    return applyHistoricalClubDivision(
      {
        id: fallbackClub.id || `club_${lower.replace(/[^a-z0-9]/g, "_")}`,
        name: clean,
        league: fallbackClub.league,
        country: preservedCountry,
        tier: fallbackClub.tier ?? 3,
        reputation: fallbackClub.reputation ?? 72,
      },
      year
    );
  }

  // 5. Keyword heuristic matching for generic/unlisted club names
  let league = "Premier League";
  let country = "England";
  let tier = 2;
  let rep = 75;

  if (
    lower.includes("real madrid") ||
    lower.includes("barcelona") ||
    lower.includes("atletico") ||
    lower.includes("atlético") ||
    lower.includes("deportivo") ||
    lower.includes("rayo") ||
    lower.includes("valencia") ||
    lower.includes("betis") ||
    lower.includes("sevilla") ||
    lower.includes("espanyol") ||
    lower.includes("bilbao") ||
    lower.includes("sociedad") ||
    lower.includes("girona") ||
    lower.includes("villarreal") ||
    lower.includes("mallorca") ||
    lower.includes("osasuna") ||
    lower.includes("celta") ||
    lower.includes("getafe")
  ) {
    league = "La Liga";
    country = "Spain";
    tier = 2;
    rep = 84;
  } else if (
    lower.includes("bayern") ||
    lower.includes("dortmund") ||
    lower.includes("leverkusen") ||
    lower.includes("leipzig") ||
    lower.includes("stuttgart") ||
    lower.includes("frankfurt") ||
    lower.includes("freiburg") ||
    lower.includes("hoffenheim") ||
    lower.includes("bremen") ||
    lower.includes("wolfsburg") ||
    lower.includes("gladbach") ||
    lower.includes("schalke") ||
    lower.includes("mainz") ||
    lower.includes("augsburg") ||
    lower.includes("hamburg") ||
    lower.includes("st. pauli") ||
    lower.includes("st pauli") ||
    lower.includes("köln") ||
    lower.includes("koln") ||
    lower.includes("heidenheim") ||
    lower.includes("bochum")
  ) {
    league = "Bundesliga";
    country = "Germany";
    tier = 2;
    rep = 84;
  } else if (
    lower.includes("inter") ||
    lower.includes("milan") ||
    lower.includes("juve") ||
    lower.includes("juventus") ||
    lower.includes("roma") ||
    lower.includes("lazio") ||
    lower.includes("napoli") ||
    lower.includes("atalanta") ||
    lower.includes("fiorentina") ||
    lower.includes("bologna") ||
    lower.includes("torino") ||
    lower.includes("parma") ||
    lower.includes("genoa") ||
    lower.includes("como") ||
    lower.includes("udinese") ||
    lower.includes("calcio")
  ) {
    league = "Serie A";
    country = "Italy";
    tier = 2;
    rep = 84;
  } else if (
    lower.includes("psg") ||
    lower.includes("paris") ||
    lower.includes("marseille") ||
    lower.includes("lyon") ||
    lower.includes("monaco") ||
    lower.includes("lille") ||
    lower.includes("nice") ||
    lower.includes("lens") ||
    lower.includes("rennes") ||
    lower.includes("brest") ||
    lower.includes("toulouse") ||
    lower.includes("montpellier") ||
    lower.includes("nantes") ||
    lower.includes("strasbourg")
  ) {
    league = "Ligue 1";
    country = "France";
    tier = 2;
    rep = 83;
  } else if (
    lower.includes("ajax") ||
    lower.includes("psv") ||
    lower.includes("feyenoord") ||
    lower.includes("alkmaar") ||
    lower.includes("twente") ||
    lower.includes("utrecht")
  ) {
    league = "Eredivisie";
    country = "Netherlands";
    tier = 2;
    rep = 83;
  } else if (
    lower.includes("benfica") ||
    lower.includes("porto") ||
    lower.includes("sporting") ||
    (lower.includes("braga") && !lower.includes("bragantino"))
  ) {
    league = "Primeira Liga";
    country = "Portugal";
    tier = 2;
    rep = 84;
  } else if (
    lower.includes("celtic") ||
    lower.includes("rangers") ||
    lower.includes("aberdeen") ||
    lower.includes("hearts") ||
    lower.includes("hibernian")
  ) {
    league = "Scottish Premiership";
    country = "Scotland";
    tier = 2;
    rep = 80;
  } else if (
    lower.includes("boca") ||
    lower.includes("river plate") ||
    lower === "racing club" ||
    lower.includes("racing club de avellaneda") ||
    lower.includes("independiente") ||
    lower.includes("san lorenzo")
  ) {
    league = "Primera División";
    country = "Argentina";
    tier = 2;
    rep = 83;
  } else if (
    lower.includes("flamengo") ||
    lower.includes("palmeiras") ||
    lower.includes("santos") ||
    lower.includes("são paulo") ||
    lower.includes("sao paulo") ||
    lower.includes("corinthians") ||
    lower.includes("fluminense") ||
    lower.includes("botafogo") ||
    lower.includes("grêmio") ||
    lower.includes("gremio") ||
    lower.includes("cruzeiro")
  ) {
    league = "Brasileirão";
    country = "Brazil";
    tier = 2;
    rep = 84;
  } else if (
    lower.includes("al hilal") ||
    lower.includes("al nassr") ||
    lower.includes("al ittihad") ||
    lower.includes("al ahli")
  ) {
    league = "Saudi Pro League";
    country = "Saudi Arabia";
    tier = 2;
    rep = 83;
  } else if (
    lower.includes("galatasaray") ||
    lower.includes("fenerbahce") ||
    lower.includes("fenerbahçe") ||
    lower.includes("besiktas") ||
    lower.includes("beşiktaş") ||
    lower.includes("trabzonspor")
  ) {
    league = "Süper Lig";
    country = "Turkey";
    tier = 2;
    rep = 82;
  } else if (
    lower.includes("miami") ||
    lower.includes("galaxy") ||
    lower.includes("lafc") ||
    lower.includes("sounders") ||
    lower.includes("timbers") ||
    lower.includes("red bulls")
  ) {
    league = "MLS";
    country = "USA";
    tier = 3;
    rep = 79;
  }

  return {
    id: `club_${lower.replace(/[^a-z0-9]/g, "_")}`,
    name: clean,
    league,
    country,
    tier,
    reputation: rep,
  };
}

export function assignShirtNumber(params: {
  position?: string;
  age?: number;
  preferredNumber?: number;
  ovr?: number;
  isTransfer?: boolean;
  currentShirtNumber?: number;
  squadRole?: string;
}): number {
  const {
    position = "ST",
    age = 18,
    preferredNumber,
    ovr = 75,
    isTransfer = false,
    currentShirtNumber,
    squadRole,
  } = params;

  // 1. Keep current shirt number unless transferring or explicitly upgrading
  if (currentShirtNumber && !isTransfer && Math.random() < 0.85) {
    return currentShirtNumber;
  }

  // 2. Priority for preferred numbers if star or key player
  if (preferredNumber && preferredNumber > 0 && preferredNumber <= 99) {
    if (ovr >= 82 || squadRole?.includes("Star") || squadRole?.includes("Key")) {
      if (Math.random() < 0.85) return preferredNumber;
    } else {
      if (Math.random() < 0.45) return preferredNumber;
    }
  }

  const pos = (position || "ST").toUpperCase();

  const posPools: Record<
    string,
    { classic: number[]; modern: number[]; youth: number[] }
  > = {
    GK: {
      classic: [1, 13, 22, 25, 31],
      modern: [12, 16, 26, 30, 99],
      youth: [12, 13, 16, 22, 25, 31, 33, 41, 50],
    },
    CB: {
      classic: [2, 3, 4, 5, 6, 12, 13, 14, 15, 21, 23, 24, 26],
      modern: [33, 44, 90, 88, 27, 28, 39],
      youth: [12, 13, 14, 15, 17, 21, 22, 23, 24, 26, 28, 33, 39, 44],
    },
    LB: {
      classic: [3, 12, 17, 20, 22, 24, 26, 28, 29],
      modern: [33, 66, 13, 23, 31, 39, 88],
      youth: [12, 13, 17, 20, 22, 24, 26, 28, 29, 33, 39],
    },
    LWB: {
      classic: [3, 12, 17, 20, 22, 24, 26, 28, 29],
      modern: [33, 66, 13, 23, 31, 39, 88],
      youth: [12, 13, 17, 20, 22, 24, 26, 28, 29, 33, 39],
    },
    RB: {
      classic: [2, 12, 17, 20, 22, 24, 28, 29],
      modern: [66, 2, 23, 27, 30, 32, 88],
      youth: [12, 13, 15, 20, 22, 24, 28, 29, 33, 39],
    },
    RWB: {
      classic: [2, 12, 17, 20, 22, 24, 28, 29],
      modern: [66, 2, 23, 27, 30, 32, 88],
      youth: [12, 13, 15, 20, 22, 24, 28, 29, 33, 39],
    },
    CDM: {
      classic: [4, 5, 6, 8, 14, 16, 21, 23, 24, 28],
      modern: [12, 15, 18, 20, 22, 25, 30, 33, 42, 88],
      youth: [12, 14, 15, 16, 17, 18, 20, 21, 22, 23, 24, 25, 28, 33, 39, 42],
    },
    CM: {
      classic: [6, 8, 10, 14, 16, 18, 20, 21, 22, 23, 24],
      modern: [12, 15, 17, 19, 25, 28, 30, 33, 42, 80, 88],
      youth: [12, 14, 15, 16, 17, 18, 20, 21, 22, 23, 24, 25, 28, 33, 39, 42, 80],
    },
    CAM: {
      classic: [10, 8, 11, 14, 19, 20, 21, 23],
      modern: [7, 12, 15, 16, 17, 18, 22, 25, 30, 33, 42, 80, 88],
      youth: [12, 14, 15, 17, 18, 19, 20, 21, 22, 23, 25, 28, 33, 39, 42, 80, 88],
    },
    LW: {
      classic: [11, 7, 10, 17, 19, 20, 21, 22],
      modern: [12, 14, 15, 18, 23, 25, 26, 27, 29, 30, 33, 77, 88, 99],
      youth: [
        12, 13, 14, 15, 17, 18, 19, 20, 21, 22, 23, 25, 26, 27, 28, 29, 30, 33,
        39, 45, 77, 99,
      ],
    },
    LM: {
      classic: [11, 7, 10, 17, 19, 20, 21, 22],
      modern: [12, 14, 15, 18, 23, 25, 26, 27, 29, 30, 33, 77, 88, 99],
      youth: [
        12, 13, 14, 15, 17, 18, 19, 20, 21, 22, 23, 25, 26, 27, 28, 29, 30, 33,
        39, 45, 77, 99,
      ],
    },
    RW: {
      classic: [7, 11, 10, 17, 19, 20, 21, 22],
      modern: [12, 14, 15, 18, 23, 25, 26, 27, 28, 30, 33, 77, 88, 99],
      youth: [
        12, 13, 14, 15, 17, 18, 19, 20, 21, 22, 23, 25, 26, 27, 28, 29, 30, 33,
        39, 45, 77, 99,
      ],
    },
    RM: {
      classic: [7, 11, 10, 17, 19, 20, 21, 22],
      modern: [12, 14, 15, 18, 23, 25, 26, 27, 28, 30, 33, 77, 88, 99],
      youth: [
        12, 13, 14, 15, 17, 18, 19, 20, 21, 22, 23, 25, 26, 27, 28, 29, 30, 33,
        39, 45, 77, 99,
      ],
    },
    ST: {
      classic: [9, 10, 7, 11, 14, 18, 19, 21, 22, 27],
      modern: [12, 13, 15, 20, 23, 25, 28, 29, 30, 33, 45, 77, 88, 99],
      youth: [
        12, 13, 14, 15, 17, 18, 19, 20, 21, 22, 23, 25, 26, 27, 28, 29, 30, 31,
        32, 33, 39, 45, 77, 88, 99,
      ],
    },
    CF: {
      classic: [9, 10, 7, 11, 14, 18, 19, 21, 22, 27],
      modern: [12, 13, 15, 20, 23, 25, 28, 29, 30, 33, 45, 77, 88, 99],
      youth: [
        12, 13, 14, 15, 17, 18, 19, 20, 21, 22, 23, 25, 26, 27, 28, 29, 30, 31,
        32, 33, 39, 45, 77, 88, 99,
      ],
    },
  };

  const pool = posPools[pos] || posPools["ST"];

  const sample = <T>(arr: T[]): T =>
    arr[Math.floor(Math.random() * arr.length)];

  if (age < 21 && ovr < 82) {
    if (Math.random() < 0.65) {
      return sample(pool.youth);
    }
  }

  if (ovr >= 85 && Math.random() < 0.7) {
    return sample(pool.classic);
  }

  const roll = Math.random();
  if (roll < 0.5) return sample(pool.classic);
  if (roll < 0.8) return sample(pool.modern);
  return sample([
    12, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31,
    32, 33, 34, 35, 39, 41, 42, 45, 47, 50, 55, 70, 77, 80, 88, 90, 99,
  ]);
}

export function isYouthLeagueName(leagueName: string): boolean {
  const l = (leagueName || "").toLowerCase();
  return (
    l.includes("u18") ||
    l.includes("u19") ||
    l.includes("u20") ||
    l.includes("u21") ||
    l.includes("u23") ||
    l.includes("premier league 2") ||
    l.includes("primavera") ||
    l.includes("youth league")
  );
}

export function getCountryForLeague(leagueName: string): string {
  const l = (leagueName || "").toLowerCase();

  // Youth leagues mapped to their real country
  if (l.includes("brasileir") && l.includes("u20")) return "Brazil";
  if (l.includes("primavera")) return "Italy";
  if (l.includes("u19 bundesliga")) return "Germany";
  if (l.includes("premier league 2") || l.includes("u18 premier") || l.includes("youth league")) return "England";

  // Specific country checks first to avoid overlaps with generic keywords ("championship", "national", "primera", "ligue 1", "premier league", "superliga")
  if (l.includes("scottish")) return "Scotland";
  if (l.includes("usl") || l.includes("mls") || l.includes("nasl")) return "USA";
  if (l.includes("austrian")) return "Austria";
  if (l.includes("algerian")) return "Algeria";
  if (l.includes("tunisian")) return "Tunisia";
  if (l.includes("dr congo") || l.includes("linafoot")) return "DR Congo";
  if (l.includes("senegal")) return "Senegal";
  if (l.includes("ivory") || l.includes("ivoire")) return "Ivory Coast";
  if (l.includes("egyptian")) return "Egypt";
  if (l.includes("russian")) return "Russia";
  if (l.includes("ukrainian")) return "Ukraine";
  if (l.includes("belgian") || l.includes("challenger pro")) return "Belgium";
  if (l.includes("serbian") || l.includes("serbia")) return "Serbia";
  if (l.includes("danish") || l.includes("superliga")) return "Denmark";
  if (l.includes("swedish") || l.includes("allsvenskan")) return "Sweden";
  if (l.includes("norwegian") || l.includes("eliteserien")) return "Norway";
  if (l.includes("swiss")) return "Switzerland";
  if (l.includes("polish") || l.includes("ekstraklasa")) return "Poland";
  if (l.includes("roman")) return "Romania";
  if (l.includes("croatian") || l.includes("hnl") || l.includes("prva nl")) return "Croatia";
  if (l.includes("czech")) return "Czechia";
  if (l.includes("greek") || l.includes("greece")) return "Greece";
  if (l.includes("moroccan") || l.includes("botola")) return "Morocco";
  if (l.includes("south african") || l.includes("psl")) return "South Africa";
  if (l.includes("chilean") || l.includes("chile")) return "Chile";
  if (l.includes("uruguayan") || l.includes("uruguay")) return "Uruguay";
  if (l.includes("colombian") || l.includes("colombia") || l.includes("categor")) return "Colombia";
  if (l.includes("peruvian") || l.includes("peru")) return "Peru";
  if (l.includes("bolivian") || l.includes("bolivia")) return "Bolivia";
  if (l.includes("paraguayan") || l.includes("paraguay")) return "Paraguay";
  if (l.includes("ecuador")) return "Ecuador";
  if (l.includes("uae")) return "UAE";

  // Portugal (check liga 3 / segunda liga / portugal before generic Spain segunda)
  if (l.includes("primeira liga") || l.includes("liga portugal") || l.includes("liga 3") || l.includes("portugal")) return "Portugal";

  // Spain (check before generic "primera" so Primera Federación maps to Spain)
  if (
    l.includes("la liga") ||
    l.includes("segunda") ||
    l.includes("rfef") ||
    l.includes("federación") ||
    l.includes("federacion")
  ) {
    return "Spain";
  }

  // France (check Championnat National / National 2 / National 3 before England's National League)
  if (
    l.includes("ligue 1") ||
    l.includes("ligue 2") ||
    l.includes("championnat national") ||
    l.includes("national 2") ||
    l.includes("national 3")
  ) {
    return "France";
  }

  // England (strictly exclude Scottish / USL / Senegal / etc.)
  if (
    !l.includes("scottish") &&
    !l.includes("usl") &&
    !l.includes("senegal") &&
    (l.includes("premier league") ||
      l.includes("championship") ||
      l.includes("league one") ||
      l.includes("league two") ||
      l.includes("national league"))
  ) {
    return "England";
  }

  // Brazil vs Italy
  if (l.includes("brasileirão") || l.includes("brasileirao") || l.includes("série a") || l.includes("série b") || l.includes("série c") || l.includes("série d") || l.includes("brasil") || l.includes("brazil")) {
    return "Brazil";
  }
  if (l.includes("serie a") || l.includes("serie b") || l.includes("serie c") || l.includes("serie d") || l.includes("eccellenza")) {
    return "Italy";
  }

  // Germany
  if (l.includes("bundesliga") || l.includes("3. liga") || l.includes("regionalliga") || l.includes("oberliga")) return "Germany";

  // Netherlands
  if (l.includes("eredivisie") || l.includes("eerste") || l.includes("tweede")) return "Netherlands";

  // Argentina
  if (
    l.includes("primera división") ||
    l.includes("primera division") ||
    l.includes("primera nacional") ||
    l.includes("primera b") ||
    l.includes("liga profesional") ||
    l.includes("primera")
  ) {
    return "Argentina";
  }

  // Saudi Arabia & Turkey
  if (l.includes("saudi pro") || l.includes("saudi first") || l.includes("saudi")) return "Saudi Arabia";
  if (l.includes("süper lig") || l.includes("1. lig") || l.includes("2. lig") || l.includes("tff") || l.includes("turk")) return "Turkey";

  // Asia, North America & Oceania
  if (l.includes("j-league") || l.includes("j1") || l.includes("j2") || l.includes("j3") || l.includes("j league")) return "Japan";
  if (l.includes("k-league") || l.includes("k league") || l.includes("korea")) return "South Korea";
  if (l.includes("liga mx") || l.includes("expansión mx") || l.includes("expansion mx") || l.includes("mexico")) return "Mexico";
  if (l.includes("chinese super") || l.includes("csl") || l.includes("china")) return "China";
  if (l.includes("a-league") || l.includes("australia")) return "Australia";
  if (l.includes("persian gulf") || l.includes("iran")) return "Iran";
  if (l.includes("qatar stars") || l.includes("qatar")) return "Qatar";

  return "England";
}

export function isReserveOrBTeam(clubName: string): boolean {
  if (!clubName) return false;
  const n = clubName.trim().toLowerCase();

  // Explicit reserve names & Spanish/Italian/German/Dutch/Portuguese/Belgian terms
  if (
    n.includes("castilla") ||
    n.includes("barça atlètic") ||
    n.includes("barca atletic") ||
    n.includes("barcelona atlètic") ||
    n.includes("barcelona atletic") ||
    n.includes("barcelona b") ||
    n.includes("barça b") ||
    n.includes("barca b") ||
    n.includes("mestalla") ||
    n.includes("celta fortuna") ||
    n.includes("bilbao athletic") ||
    n.includes("next gen") ||
    n.includes("milan futuro") ||
    n.includes("juventus next gen") ||
    n.includes("atalanta u23") ||
    n.includes("inter u23") ||
    n.includes("jong ") ||
    n.startsWith("jong ") ||
    n.includes("club nxt") ||
    n.includes("betis deportivo") ||
    n.includes("sevilla atlético") ||
    n.includes("sevilla atletico") ||
    n.includes("osasuna b") ||
    n.includes("osasuna promesas") ||
    n.includes("villareal b") ||
    n.includes("villarreal b") ||
    n.includes("celta b") ||
    n.includes("real sociedad b") ||
    n.includes("atletico madrid b") ||
    n.includes("atlético madrid b") ||
    n.includes("atlético b") ||
    n.includes("atletico b") ||
    n.includes("espanyol b") ||
    n.includes("mallorca b") ||
    n.includes("alavés b") ||
    n.includes("alaves b") ||
    n.includes("sporting b") ||
    n.includes("sporting cp b") ||
    n.includes("benfica b") ||
    n.includes("porto b") ||
    n.includes("fc porto b") ||
    n.includes("braga b") ||
    n.includes("bayern munich ii") ||
    n.includes("bayern ii") ||
    n.includes("dortmund ii") ||
    n.includes("borussia dortmund ii") ||
    n.includes("stuttgart ii") ||
    n.includes("vfb stuttgart ii") ||
    n.includes("freiburg ii") ||
    n.includes("werder bremen ii") ||
    n.includes("hoffenheim ii") ||
    n.includes("hertha bsc ii")
  ) {
    return true;
  }

  // Regex suffixes: e.g. " B", " II", " U23", " U21", " Reserves", " Team B"
  if (
    /\s+b$/i.test(n) ||
    /\s+ii$/i.test(n) ||
    /\s+u23$/i.test(n) ||
    /\s+u21$/i.test(n) ||
    /\s+u19$/i.test(n) ||
    /\s+reserves$/i.test(n) ||
    /\s+team b$/i.test(n)
  ) {
    return true;
  }

  return false;
}

export function getReserveParentClubName(clubName: string): string | null {
  if (!clubName || !isReserveOrBTeam(clubName)) return null;
  const n = clubName.trim().toLowerCase();

  if (n.includes("barça") || n.includes("barca") || n.includes("barcelona")) return "Barcelona";
  if (n.includes("castilla") || n.includes("real madrid")) return "Real Madrid";
  if (n.includes("atlético") || n.includes("atletico")) return "Atlético Madrid";
  if (n.includes("villarreal") || n.includes("villareal")) return "Villarreal";
  if (n.includes("real sociedad")) return "Real Sociedad";
  if (n.includes("bilbao athletic") || n.includes("athletic")) return "Athletic Club";
  if (n.includes("betis")) return "Real Betis";
  if (n.includes("sevilla")) return "Sevilla";
  if (n.includes("mestalla") || n.includes("valencia")) return "Valencia";
  if (n.includes("celta")) return "Celta Vigo";
  if (n.includes("espanyol")) return "Espanyol";
  if (n.includes("osasuna")) return "Osasuna";
  if (n.includes("mallorca")) return "Mallorca";
  if (n.includes("alavés") || n.includes("alaves")) return "Alavés";
  if (n.includes("bayern")) return "Bayern Munich";
  if (n.includes("dortmund")) return "Borussia Dortmund";
  if (n.includes("stuttgart")) return "VfB Stuttgart";
  if (n.includes("freiburg")) return "SC Freiburg";
  if (n.includes("bremen")) return "Werder Bremen";
  if (n.includes("hoffenheim")) return "TSG Hoffenheim";
  if (n.includes("hertha")) return "Hertha BSC";
  if (n.includes("juventus") || n.includes("next gen")) return "Juventus";
  if (n.includes("milan") || n.includes("futuro")) return "AC Milan";
  if (n.includes("atalanta")) return "Atalanta";
  if (n.includes("inter ")) return "Inter Milan";
  if (n.includes("jong ajax") || n.includes("ajax")) return "Ajax";
  if (n.includes("jong psv") || n.includes("psv")) return "PSV";
  if (n.includes("jong az") || n.includes("az ")) return "AZ Alkmaar";
  if (n.includes("jong fc utrecht") || n.includes("utrecht")) return "FC Utrecht";
  if (n.includes("porto")) return "Porto";
  if (n.includes("benfica")) return "Benfica";
  if (n.includes("sporting")) return "Sporting CP";
  if (n.includes("braga") && !n.includes("bragantino")) return "Sporting de Braga";
  if (n.includes("club nxt") || n.includes("brugge")) return "Club Brugge";

  // Fallback: strip trailing B / II / U23 / U21 / Reserves
  const stripped = clubName
    .replace(/\s+(B|II|U23|U21|U19|Reserves|Team B)$/i, "")
    .replace(/^Jong\s+/i, "")
    .trim();
  return stripped && stripped.toLowerCase() !== n ? stripped : null;
}

export function canClubPromote(clubName: string, targetTier: number, targetLeagueName?: string): boolean {
  if (!clubName) return false;
  if (isReserveOrBTeam(clubName)) {
    // Reserve/B-teams can NEVER promote to Tier 1 (top division) anywhere in the world
    if (targetTier <= 1) {
      return false;
    }
    if (targetLeagueName) {
      const tl = targetLeagueName.toLowerCase();
      if (isTopDivisionLeague(targetLeagueName)) {
        return false;
      }
      // In Germany (2. Bundesliga), Italy (Serie B), and France (Ligue 2), reserve teams are capped at Tier 3
      if (tl.includes("2. bundesliga") || (tl.includes("serie b") && !tl.includes("brasil")) || tl.includes("ligue 2")) {
        return false;
      }
    }
  }
  return true;
}

export function getLeagueTier(leagueName: string): number {
  const l = (leagueName || "").toLowerCase();
  if (isYouthLeagueName(l)) return 5;
  if (l.includes("isthmian") || l.includes("northern / southern") || l.includes("step 3")) return 7;
  if (l.includes("national league north") || l.includes("national league south")) return 6;
  if (l.includes("tercera federación") || l.includes("tercera federacion") || l.includes("tercera rfef")) return 5;
  if (l.includes("eccellenza") || l.includes("national 3") || l === "oberliga") return 5;
  if (l.includes("national league") && !l.includes("championnat") && !l.includes("north") && !l.includes("south")) return 5;
  if (
    l.includes("league two") ||
    l.includes("segunda rfef") ||
    l.includes("segunda federación") ||
    l.includes("segunda federacion") ||
    l.includes("serie d") ||
    l.includes("série d") ||
    l.includes("regionalliga") ||
    l.includes("national 2")
  ) {
    return 4;
  }
  if (
    (l.includes("league one") && !l.includes("usl")) ||
    l.includes("usl league one") ||
    l.includes("3. liga") ||
    l.includes("serie c") ||
    l.includes("série c") ||
    l.includes("primera rfef") ||
    l.includes("primera federación") ||
    l.includes("primera federacion") ||
    l.includes("championnat national") ||
    l.includes("tweede") ||
    l.includes("liga 3") ||
    l.includes("tff 2. lig") ||
    l.includes("belgian first national") ||
    l.includes("primera b metropolitana") ||
    l.includes("j3")
  ) {
    return 3;
  }
  if (
    l.includes("championship") ||
    l.includes("la liga 2") ||
    l.includes("segunda") ||
    l.includes("serie b") ||
    l.includes("série b") ||
    l.includes("2. bundesliga") ||
    l.includes("ligue 2") ||
    l.includes("eerste") ||
    l.includes("liga portugal 2") ||
    l.includes("primera nacional") ||
    l.includes("saudi first") ||
    l.includes("1. lig") ||
    l.includes("tff first") ||
    l.includes("challenger pro") ||
    l.includes("usl") ||
    l.includes("j2") ||
    l.includes("botola 2") ||
    l.includes("egyptian second") ||
    l.includes("expansión mx") ||
    l.includes("expansion mx") ||
    l.includes("polish i liga") ||
    l.includes("danish 1st") ||
    l.includes("prva nl")
  ) {
    return 2;
  }
  return 1;
}

export function isTopDivisionLeague(leagueName: string): boolean {
  return !isYouthLeagueName(leagueName) && getLeagueTier(leagueName) === 1;
}

export function getPromotedLeague(leagueName: string): { league: string; tier: number } | null {
  const l = (leagueName || "").toLowerCase();
  if (isYouthLeagueName(l)) return null;

  // Closed franchise / single-tier pyramids
  if (l.includes("usl") || l.includes("mls") || l.includes("nasl") || l.includes("a-league") || l.includes("liga mx") || l.includes("expansión mx") || l.includes("expansion mx")) {
    return null;
  }

  // Specific country pyramids first (to avoid matching generic "championship", "league one", "league two", or "national")
  if (l.includes("scottish league two")) return { league: "Scottish League One", tier: 3 };
  if (l.includes("scottish league one")) return { league: "Scottish Championship", tier: 2 };
  if (l.includes("scottish championship")) return { league: "Scottish Premiership", tier: 1 };
  if (l.includes("belgian first national")) return { league: "Challenger Pro League", tier: 2 };
  if (l.includes("challenger pro")) return { league: "Belgian Pro League", tier: 1 };
  if (l.includes("tff 2. lig")) return { league: "TFF First League", tier: 2 };
  if (l.includes("tff first") || l.includes("1. lig")) return { league: "Süper Lig", tier: 1 };
  if (l.includes("saudi first")) return { league: "Saudi Pro League", tier: 1 };
  if (l.includes("primera b metropolitana")) return { league: "Primera Nacional", tier: 2 };
  if (l.includes("primera nacional")) return { league: "Primera División", tier: 1 };
  if (l.includes("polish i liga")) return { league: "Ekstraklasa", tier: 1 };
  if (l.includes("danish 1st")) return { league: "Danish Superliga", tier: 1 };
  if (l.includes("prva nl")) return { league: "Croatian HNL", tier: 1 };
  if (l.includes("botola 2")) return { league: "Moroccan Botola", tier: 1 };
  if (l.includes("egyptian second")) return { league: "Egyptian Premier League", tier: 1 };
  if (l.includes("j3")) return { league: "J2 League", tier: 2 };
  if (l.includes("j2")) return { league: "J-League", tier: 1 };

  // England
  if (l.includes("isthmian") || l.includes("northern / southern") || l.includes("step 3")) {
    return { league: "National League North/South", tier: 6 };
  }
  if (l.includes("national league north") || l.includes("national league south")) return { league: "National League", tier: 5 };
  if (l.includes("national league") && !l.includes("championnat")) return { league: "League Two", tier: 4 };
  if (l.includes("league two")) return { league: "League One", tier: 3 };
  if (l.includes("league one")) return { league: "Championship", tier: 2 };
  if (l.includes("championship")) return { league: "Premier League", tier: 1 };

  // Spain
  if (l.includes("tercera federación") || l.includes("tercera federacion") || l.includes("tercera rfef")) {
    return { league: "Segunda Federación", tier: 4 };
  }
  if (l.includes("segunda rfef") || l.includes("segunda federación") || l.includes("segunda federacion")) {
    return { league: "Primera Federación", tier: 3 };
  }
  if (l.includes("primera rfef") || l.includes("primera federación") || l.includes("primera federacion")) {
    return { league: "Segunda División", tier: 2 };
  }
  if (l.includes("la liga 2") || l.includes("segunda")) return { league: "La Liga", tier: 1 };

  // Italy
  if (l.includes("eccellenza")) return { league: "Serie D", tier: 4 };
  if (l.includes("serie d") && !l.includes("brasil") && !l.includes("série")) return { league: "Serie C", tier: 3 };
  if (l.includes("serie c") && !l.includes("brasil") && !l.includes("série")) return { league: "Serie B", tier: 2 };
  if (l.includes("serie b") && !l.includes("série") && !l.includes("brasil")) return { league: "Serie A", tier: 1 };

  // Germany
  if (l === "oberliga") return { league: "Regionalliga", tier: 4 };
  if (l.includes("regionalliga")) return { league: "3. Liga", tier: 3 };
  if (l.includes("3. liga")) return { league: "2. Bundesliga", tier: 2 };
  if (l.includes("2. bundesliga")) return { league: "Bundesliga", tier: 1 };

  // France
  if (l.includes("national 3")) return { league: "National 2", tier: 4 };
  if (l.includes("national 2")) return { league: "Championnat National", tier: 3 };
  if (l.includes("championnat national") || (l.includes("national") && !l.includes("primera nacional") && !l.includes("national league"))) {
    return { league: "Ligue 2", tier: 2 };
  }
  if (l.includes("ligue 2")) return { league: "Ligue 1", tier: 1 };

  // Netherlands
  if (l.includes("tweede")) return { league: "Eerste Divisie", tier: 2 };
  if (l.includes("eerste")) return { league: "Eredivisie", tier: 1 };

  // Portugal
  if (l.includes("liga 3")) return { league: "Liga Portugal 2", tier: 2 };
  if (l.includes("liga portugal 2") || l.includes("portugal 2")) return { league: "Primeira Liga", tier: 1 };

  // Brazil
  if (l.includes("série d") || (l.includes("brasil") && l.includes("serie d"))) return { league: "Série C", tier: 3 };
  if (l.includes("série c") || (l.includes("brasil") && l.includes("serie c"))) return { league: "Série B", tier: 2 };
  if (l.includes("série b") || (l.includes("brasil") && l.includes("serie b"))) {
    return { league: "Brasileirão", tier: 1 };
  }

  return null;
}

export function getRelegatedLeague(leagueName: string): { league: string; tier: number } | null {
  const l = (leagueName || "").toLowerCase();
  if (isYouthLeagueName(l)) return null;

  // Closed franchise / single-tier DB leagues have no relegation
  if (l.includes("mls") || l.includes("nasl") || l.includes("a-league") || l.includes("liga mx") || l.includes("expansión mx") || l.includes("usl")) {
    return null;
  }

  // Specific leagues first
  if (l.includes("scottish premiership")) return { league: "Scottish Championship", tier: 2 };
  if (l.includes("scottish championship")) return { league: "Scottish League One", tier: 3 };
  if (l.includes("scottish league one")) return { league: "Scottish League Two", tier: 4 };
  if (l.includes("belgian pro league")) return { league: "Challenger Pro League", tier: 2 };
  if (l.includes("challenger pro")) return { league: "Belgian First National", tier: 3 };
  if (l.includes("süper lig")) return { league: "TFF First League", tier: 2 };
  if (l.includes("tff first") || l.includes("1. lig")) return { league: "TFF 2. Lig", tier: 3 };
  if (l.includes("saudi pro league")) return { league: "Saudi First Division League", tier: 2 };
  if (l.includes("ekstraklasa")) return { league: "Polish I Liga", tier: 2 };
  if ((l.includes("danish") || l === "superliga") && !l.includes("serbian")) return { league: "Danish 1st Division", tier: 2 };
  if (l.includes("croatian hnl") || l === "hnl") return { league: "Croatian Prva NL", tier: 2 };
  if (l.includes("moroccan") || (l.includes("botola") && !l.includes("botola 2"))) return { league: "Botola 2", tier: 2 };
  if (l.includes("egyptian premier")) return { league: "Egyptian Second Division A", tier: 2 };
  if (l.includes("j-league") || l.includes("j1")) return { league: "J2 League", tier: 2 };
  if (l.includes("j2")) return { league: "J3 League", tier: 3 };

  // England
  if (
    l.includes("premier league") &&
    !l.includes("scottish") &&
    !l.includes("russian") &&
    !l.includes("ukrainian") &&
    !l.includes("egyptian") &&
    !l.includes("canadian") &&
    !l.includes("senegal")
  ) {
    return { league: "Championship", tier: 2 };
  }
  if (l.includes("championship") && !l.includes("scottish") && !l.includes("usl")) {
    return { league: "League One", tier: 3 };
  }
  if (l.includes("league one") && !l.includes("scottish")) return { league: "League Two", tier: 4 };
  if (l.includes("league two") && !l.includes("scottish")) return { league: "National League", tier: 5 };
  if (l.includes("national league north") || l.includes("national league south")) {
    return { league: "Northern / Southern / Isthmian Premier", tier: 7 };
  }
  if (l.includes("national league") && !l.includes("north") && !l.includes("south") && !l.includes("championnat")) {
    return { league: "National League North/South", tier: 6 };
  }

  // Spain
  if (l.includes("la liga 2")) return { league: "Primera Federación", tier: 3 };
  if (l.includes("la liga")) return { league: "Segunda División", tier: 2 };
  if (l.includes("segunda federación") || l.includes("segunda federacion") || l.includes("segunda rfef")) {
    return { league: "Tercera Federación", tier: 5 };
  }
  if (l.includes("segunda")) return { league: "Primera Federación", tier: 3 };
  if (l.includes("primera federación") || l.includes("primera federacion") || l.includes("primera rfef")) {
    return { league: "Segunda Federación", tier: 4 };
  }

  // Brazil & Italy
  if ((l.includes("brasileirão") && !l.includes("série b")) || l.includes("brasileirão série a")) {
    return { league: "Série B", tier: 2 };
  }
  if (l.includes("série b") || (l.includes("brasil") && l.includes("serie b"))) return { league: "Série C", tier: 3 };
  if (l.includes("série c") || (l.includes("brasil") && l.includes("serie c"))) return { league: "Série D", tier: 4 };
  if (l.includes("serie a") && !l.includes("série") && !l.includes("brasil") && !l.includes("ecuador")) {
    return { league: "Serie B", tier: 2 };
  }
  if (l.includes("serie b") && !l.includes("série") && !l.includes("brasil")) {
    return { league: "Serie C", tier: 3 };
  }
  if (l.includes("serie c") && !l.includes("série") && !l.includes("brasil")) {
    return { league: "Serie D", tier: 4 };
  }
  if (l.includes("serie d") && !l.includes("série") && !l.includes("brasil")) {
    return { league: "Eccellenza", tier: 5 };
  }

  // Germany
  if (l.includes("bundesliga") && !l.includes("2.") && !l.includes("austrian")) {
    return { league: "2. Bundesliga", tier: 2 };
  }
  if (l.includes("2. bundesliga")) return { league: "3. Liga", tier: 3 };
  if (l.includes("3. liga")) return { league: "Regionalliga", tier: 4 };
  if (l.includes("regionalliga")) return { league: "Oberliga", tier: 5 };

  // France
  if (
    l.includes("ligue 1") &&
    !l.includes("algerian") &&
    !l.includes("tunisian") &&
    !l.includes("dr congo") &&
    !l.includes("ivory") &&
    !l.includes("senegal")
  ) {
    return { league: "Ligue 2", tier: 2 };
  }
  if (l.includes("ligue 2")) return { league: "Championnat National", tier: 3 };
  if (l.includes("championnat national")) return { league: "National 2", tier: 4 };
  if (l.includes("national 2")) return { league: "National 3", tier: 5 };

  // Netherlands
  if (l.includes("eredivisie")) return { league: "Eerste Divisie", tier: 2 };
  if (l.includes("eerste")) return { league: "Tweede Divisie", tier: 3 };

  // Portugal
  if (l.includes("primeira liga") || l === "liga portugal") return { league: "Liga Portugal 2", tier: 2 };
  if (l.includes("liga portugal 2") || l.includes("portugal 2")) return { league: "Liga 3 Portugal", tier: 3 };

  // Argentina (strictly exclude Chilean, Uruguayan, Colombian, Peruvian, Bolivian, Paraguayan Primera)
  if (
    (l.includes("primera división") || l.includes("liga profesional")) &&
    !l.includes("chile") &&
    !l.includes("uruguay") &&
    !l.includes("colombia") &&
    !l.includes("categor") &&
    !l.includes("peru") &&
    !l.includes("boliv") &&
    !l.includes("paraguay")
  ) {
    return { league: "Primera Nacional", tier: 2 };
  }
  if (l.includes("primera nacional")) return { league: "Primera B Metropolitana", tier: 3 };

  return null;
}

export function getNationalCupLeagues(leagueName: string): string[] {
  if (isYouthLeagueName(leagueName)) return [leagueName];
  const country = getCountryForLeague(leagueName);
  switch (country) {
    case "England":
      return ["Premier League", "EFL Championship", "Championship", "EFL League One", "League One", "EFL League Two", "League Two", "National League", "National League North/South"];
    case "Spain":
      return ["La Liga", "La Liga 2", "Segunda División", "Segunda", "Primera Federación", "Primera RFEF", "Segunda Federación", "Segunda RFEF"];
    case "Italy":
      return ["Serie A", "Serie B", "Serie C", "Serie D"];
    case "Germany":
      return ["Bundesliga", "2. Bundesliga", "3. Liga", "Regionalliga"];
    case "France":
      return ["Ligue 1", "Ligue 2", "Championnat National", "National", "National 2"];
    case "Netherlands":
      return ["Eredivisie", "Eerste Divisie", "Tweede Divisie"];
    case "Portugal":
      return ["Primeira Liga", "Liga Portugal", "Liga Portugal 2", "Liga 3", "Liga 3 Portugal"];
    case "Brazil":
      return ["Brasileirão", "Série B", "Série C", "Série D"];
    case "Argentina":
      return ["Primera División", "Liga Profesional", "Primera Nacional", "Primera B Metropolitana"];
    case "Saudi Arabia":
      return ["Saudi Pro League", "Saudi First Division League", "Saudi First Division"];
    case "Turkey":
      return ["Süper Lig", "TFF First League", "1. Lig", "TFF 2. Lig"];
    case "Belgium":
      return ["Belgian Pro League", "Challenger Pro League", "Belgian First National"];
    case "Poland":
      return ["Ekstraklasa", "Polish I Liga"];
    case "Denmark":
      return ["Danish Superliga", "Superliga", "Danish 1st Division"];
    case "Croatia":
      return ["Croatian HNL", "HNL", "Croatian Prva NL"];
    case "Japan":
      return ["J-League", "J1 League", "J2 League", "J3 League"];
    case "Morocco":
      return ["Moroccan Botola", "Botola Pro", "Botola 2"];
    case "Egypt":
      return ["Egyptian Premier League", "Egyptian Second Division A"];
    case "Mexico":
      return ["Liga MX", "Liga de Expansión MX"];
    case "USA":
      return ["MLS", "USL Championship", "USL League One"];
    case "Scotland":
      return ["Scottish Premiership", "Scottish Championship", "Scottish League One", "Scottish League Two"];
    default:
      return [leagueName];
  }
}

export function getCupNameForLeague(leagueName: string, year: number = 2024): string {
  const l = (leagueName || "").toLowerCase();

  // Youth cups first
  if (l.includes("primavera")) return "Coppa Italia Primavera";
  if (l.includes("u18 premier")) return "FA Youth Cup";
  if (l.includes("premier league 2")) return "Premier League Cup";
  if (l.includes("u19 bundesliga")) return "DFB-Pokal der Junioren";
  if (l.includes("brasileir") && l.includes("u20")) return "Copa do Brasil Sub-20";
  if (l.includes("youth league")) return "Youth Cup";

  // 1. Africa (checked before generic England/France matches)
  if (l.includes("algerian") || l.includes("algeria")) return "Algerian Cup";
  if (l.includes("tunisian") || l.includes("tunisia")) return "Tunisian Cup";
  if (l.includes("dr congo") || l.includes("linafoot")) return "Coupe du Congo";
  if (l.includes("ivory") || l.includes("ivoire")) return "Coupe Nationale de Côte d'Ivoire";
  if (l.includes("senegal")) return "Senegal FA Cup";
  if (l.includes("nigeria") || l.includes("npfl")) return year >= 2024 ? "President Federation Cup" : "Nigerian FA Cup";
  if (l.includes("ghana")) return "Ghanaian FA Cup";
  if (l.includes("cameroon")) return "Cameroonian Cup";
  if (l.includes("kenya")) return "FKF President's Cup";
  if (l.includes("mali")) return "Malian Cup";
  if (l.includes("south african") || l === "psl" || l.includes("betway premiership") || l.includes("dstv premiership")) {
    if (year >= 2008) return "Nedbank Cup";
    if (year >= 2003) return "ABSA Cup";
    if (year >= 1988) return "Bob Save Super Bowl";
    return "Mainstay Cup";
  }
  if (l.includes("egyptian") || l.includes("egypt")) return "Egypt Cup";
  if (l.includes("moroccan") || l.includes("botola")) return "Moroccan Throne Cup";

  // 2. Asia & Oceania (checked BEFORE generic 'pro league' / 'premier league' / 'first division')
  if (l.includes("saudi")) {
    return year >= 1957 && year <= 1990 ? "King's Cup" : year < 2008 ? "Crown Prince Cup" : "King's Cup";
  }
  if (l.includes("uae") || l.includes("emirates")) return "UAE President's Cup";
  if (l.includes("qatar stars") || l.includes("qatar")) return "Amir of Qatar Cup";
  if (l.includes("persian gulf") || l.includes("iran")) return "Hazfi Cup";
  if (l.includes("iraq")) return "Iraq FA Cup";
  if (l.includes("jordan")) return "Jordan FA Cup";
  if (l.includes("kuwait")) return "Kuwait Emir Cup";
  if (l.includes("bahrain")) return "Bahrain King's Cup";
  if (l.includes("oman")) return "Sultan Qaboos Cup";
  if (l.includes("uzbek")) return "Uzbekistan Cup";
  if (l.includes("j-league") || l.includes("j.league") || l.includes("j1") || l.includes("j2") || l.includes("j3") || l.includes("j league") || l.includes("japan")) return "Emperor's Cup";
  if (l.includes("k-league") || l.includes("k league") || l.includes("korea")) return year >= 2024 ? "Korea Cup" : "Korean FA Cup";
  if (l.includes("chinese super") || l.includes("csl") || l.includes("china") || l.includes("chinese")) return "Chinese FA Cup";
  if (l.includes("thai")) return "Thai FA Cup";
  if (l.includes("malays")) return "Malaysia FA Cup";
  if (l.includes("indones")) return "Piala Indonesia";
  if (l.includes("vietnam")) return "Vietnamese Cup";
  if (l.includes("indian") || l.includes("india") || l.includes("isl") || l.includes("i-league")) {
    return year < 2018 ? "Federation Cup" : "Super Cup";
  }
  if (l.includes("a-league") || l.includes("australia")) return year < 2022 ? "FFA Cup" : "Australia Cup";
  if (l.includes("new zealand")) return "Chatham Cup";

  // 3. South, Central & North America (checked BEFORE Spain/Italy/France so 'Segunda División', 'Serie A', 'Primera Nacional' never collide)
  if (
    l.includes("brasileirão") ||
    l.includes("brasileirao") ||
    l.includes("série a") ||
    l.includes("série b") ||
    l.includes("série c") ||
    l.includes("série d") ||
    l.includes("brazil") ||
    l.includes("brasil") ||
    l.includes("taça brasil")
  ) {
    if (year >= 1989) return "Copa do Brasil";
    if (year <= 1968) return "Taça Brasil";
    return "Torneio dos Campeões";
  }
  if (l.includes("argentin") || l.includes("liga profesional") || l.includes("primera nacional") || l.includes("primera b")) {
    return year < 1953 ? "Copa de Competencia" : "Copa Argentina";
  }
  if (l.includes("ecuador")) return "Copa Ecuador";
  if (l.includes("chile")) return "Copa Chile";
  if (l.includes("uruguay")) return year >= 2022 ? "Copa AUF Uruguay" : "Copa de Honor";
  if (l.includes("peru")) return year >= 2019 ? "Copa Bicentenario" : "Copa Inca";
  if (l.includes("colombia") || l.includes("categor")) return "Copa Colombia";
  if (l.includes("paraguay")) return "Copa Paraguay";
  if (l.includes("boliv")) return "Copa Bolivia";
  if (l.includes("venezuela")) return "Copa Venezuela";
  if (l.includes("costa rica")) return "Torneo de Copa";
  if (l.includes("honduras")) return "Copa Presidente";
  if (l.includes("guatemala")) return "Copa de Guatemala";
  if (l.includes("panama")) return "Copa Panamá";
  if (l.includes("liga mx") || l.includes("expansión mx") || l.includes("expansion mx") || l.includes("mexico") || l.includes("ascenso mx")) {
    return year >= 2012 ? "Copa MX" : "Copa México";
  }
  if (l.includes("canadian")) return "Canadian Championship";
  if (l.includes("mls") || l.includes("usl") || l.includes("nasl")) {
    return year >= 1999 ? "Lamar Hunt U.S. Open Cup" : "U.S. Open Cup";
  }

  // 4. Non-Big-5 European nations (checked BEFORE generic England/Spain/France/Italy)
  if (l.includes("scottish") || l.includes("scotland")) return "Scottish Cup";
  if (l.includes("northern irish") || l.includes("nifl") || l.includes("irish premiership")) return "Irish Cup";
  if (l.includes("league of ireland") || (l.includes("irish") && !l.includes("northern")) || l.includes("ireland") || l.includes("fai")) return "FAI Cup";
  if (l.includes("cymru") || l.includes("welsh") || l.includes("wales")) return "Welsh Cup";
  if (l.includes("belgian") || l.includes("jupiler") || l.includes("challenger pro")) return "Belgian Cup";
  if (
    l.includes("primeira liga") ||
    l.includes("portugal") ||
    l.includes("portuguese") ||
    l.includes("liga portugal") ||
    l.includes("segunda liga") ||
    l.includes("primeira divisão") ||
    l.includes("liga 3") ||
    l.includes("campeonato de portugal")
  ) {
    return year < 1939 ? "Campeonato de Portugal" : "Taça de Portugal";
  }
  if (l.includes("ddr-oberliga") || l.includes("east german")) {
    return year <= 1991 ? "FDGB-Pokal" : "DFB-Pokal";
  }
  if (l.includes("austrian") || l.includes("austria")) return "ÖFB-Cup";
  if (l.includes("russian") || l.includes("russia") || l.includes("soviet")) return year <= 1991 ? "Soviet Cup" : "Russian Cup";
  if (l.includes("ukrainian") || l.includes("ukraine")) return year <= 1991 ? "Soviet Cup" : "Ukrainian Cup";
  if (l.includes("süper lig") || l.includes("super lig") || l.includes("1. lig") || l.includes("2. lig") || l.includes("tff") || l.includes("turk")) return "Türkiye Kupası";
  if (l.includes("danish") || l.includes("denmark") || (l.includes("superliga") && !l.includes("serb") && !l.includes("roman") && !l.includes("argentin") && !l.includes("greek") && !l.includes("turk") && !l.includes("swiss") && !l.includes("slovak"))) {
    return "DBU Pokalen";
  }
  if (l.includes("swedish") || l.includes("sweden") || l.includes("allsvenskan") || l.includes("superettan")) return "Svenska Cupen";
  if (l.includes("norwegian") || l.includes("norway") || l.includes("eliteserien")) return "NM Cupen";
  if (l.includes("finnish") || l.includes("finland") || l.includes("veikkausliiga")) return "Suomen Cup";
  if (l.includes("iceland")) return "Bikarinn";
  if (l.includes("swiss") || l.includes("switzerland")) return "Schweizer Cup";
  if (l.includes("croatian") || l.includes("croatia") || l.includes("hnl") || l.includes("prva nl")) {
    return year <= 1991 ? "Marshal Tito Cup" : "Hrvatski nogometni kup";
  }
  if (l.includes("serbian") || l.includes("serbia") || l.includes("yugoslav")) {
    if (year <= 1991) return "Marshal Tito Cup";
    if (year <= 2002) return "FR Yugoslavia Cup";
    if (year <= 2006) return "Serbia & Montenegro Cup";
    return "Serbian Cup";
  }
  if (l.includes("slovenian") || l.includes("slovenia") || l.includes("prvaliga")) return "Slovenian Cup";
  if (l.includes("slovak")) return year <= 1992 ? "Czechoslovak Cup" : year >= 2011 ? "Slovnaft Cup" : "Slovak Cup";
  if (l.includes("czech")) return year <= 1992 ? "Czechoslovak Cup" : year >= 2015 ? "MOL Cup" : "Czech Cup";
  if (l.includes("hungar") || l.includes("nb i")) return "Magyar Kupa";
  if (l.includes("bulgar") || l.includes("parva liga")) return year < 1981 ? "Soviet Army Cup" : "Bulgarian Cup";
  if (l.includes("greek") || l.includes("greece")) return "Greek Football Cup";
  if (l.includes("polish") || l.includes("poland") || l.includes("ekstraklasa")) return "Puchar Polski";
  if (l.includes("roman") || l.includes("liga i")) return "Cupa României";
  if (l.includes("cypriot") || l.includes("cyprus")) return "Cypriot Cup";
  if (l.includes("israeli") || l.includes("israel")) return "Israel State Cup";
  if (l.includes("georgian") || l.includes("erovnuli")) return "Georgian Cup";
  if (l.includes("bosnia") || l.includes("premijer liga")) return "Bosnia and Herzegovina Cup";
  if (l.includes("azerbaijan")) return "Azerbaijan Cup";
  if (l.includes("kazakh")) return "Kazakhstan Cup";
  if (l.includes("armenia")) return "Armenian Cup";
  if (l.includes("alban")) return "Albanian Cup";
  if (l.includes("macedon")) return "Macedonian Cup";
  if (l.includes("montenegr")) return "Montenegrin Cup";

  // 5. Big 5 European Leagues
  // Germany
  if (l.includes("bundesliga") || l.includes("oberliga") || l.includes("3. liga") || l.includes("regionalliga")) {
    return year <= 1943 ? "Tschammerpokal" : "DFB-Pokal";
  }

  // Italy
  if (l.includes("serie a") || l.includes("serie b") || l.includes("serie c") || l.includes("serie d") || l.includes("eccellenza")) {
    return "Coppa Italia";
  }

  // Spain
  if (
    l.includes("la liga") ||
    l.includes("segunda") ||
    l.includes("tercera") ||
    l.includes("rfef") ||
    l.includes("federación") ||
    l.includes("federacion") ||
    l.includes("spain")
  ) {
    if (year >= 1977) return "Copa del Rey";
    if (year >= 1939) return "Copa del Generalísimo";
    if (year >= 1931) return "Copa de la República";
    return "Copa del Rey";
  }

  // France
  if (l.includes("ligue 1") || l.includes("division 1") || l.includes("ligue 2") || l.includes("division 2") || l.includes("championnat national")) {
    return "Coupe de France";
  }

  // Netherlands
  if (l.includes("eredivisie") || l.includes("eerste") || l.includes("tweede")) {
    return year < 1945 ? "Holdertbeker" : "KNVB Beker";
  }

  // England (strict fallback after all other nations have been matched)
  if (
    l.includes("premier league") ||
    l.includes("first division") ||
    l.includes("championship") ||
    l.includes("second division") ||
    l.includes("league one") ||
    l.includes("third division") ||
    l.includes("league two") ||
    l.includes("fourth division") ||
    l.includes("national league") ||
    l.includes("england")
  ) {
    return "FA Cup";
  }

  // Remaining generic Spanish top-flight fallback (e.g. unlabelled Primera División)
  if (l.includes("primera división") || l.includes("primera division") || l.includes("primera")) {
    return year < 1953 ? "Copa de Competencia" : "Copa Argentina";
  }

  return "Domestic Cup";
}

export interface LeagueProfile {
  name: string;
  baseMatches: number;
  teamCount: number;
  avgOvr: number;
  goalMultiplier: number;
  assistMultiplier: number;
  cleanSheetMultiplier: number;
  paceEmphasis: number;
  technicalEmphasis: number;
  physicalEmphasis: number;
  tacticalDiscipline: number;
  foulIntensity: number;
  uefaCoefficient: number;
  tier: number;
}

export function getLeagueProfile(
  leagueName: string,
  year: number = 2024,
  clubTier: number = 2,
  clubReputation: number = 78
): LeagueProfile {
  const l = (leagueName || "Premier League").toLowerCase();
  const histSpec = getHistoricalLeagueSpec(leagueName || "Premier League", year);

  // Era modifier for historical OVR compression & tactical openness
  const eraGoalShift = year < 1970 ? 1.14 : year < 1985 ? 1.02 : year < 1995 ? 0.94 : 1.0;

  if (
    (l.includes("premier league") || l.includes("first division")) &&
    !isYouthLeagueName(l) &&
    !l.includes("scottish") &&
    !l.includes("russian") &&
    !l.includes("ukrainian") &&
    !l.includes("egyptian") &&
    !l.includes("canadian") &&
    !l.includes("senegal")
  ) {
    return {
      name: histSpec.canonicalName,
      baseMatches: histSpec.matchesPerSeason,
      teamCount: histSpec.teamCount,
      avgOvr: 81.5,
      goalMultiplier: 1.03 * eraGoalShift,
      assistMultiplier: 1.03 * eraGoalShift,
      cleanSheetMultiplier: 0.96,
      paceEmphasis: 1.10,
      technicalEmphasis: 1.04,
      physicalEmphasis: 1.08,
      tacticalDiscipline: 1.04,
      foulIntensity: 0.96,
      uefaCoefficient: 2.0,
      tier: 1,
    };
  }

  if ((l.includes("la liga") && !l.includes("la liga 2")) || l.includes("primera división de españa")) {
    return {
      name: "La Liga",
      baseMatches: histSpec.matchesPerSeason,
      teamCount: histSpec.teamCount,
      avgOvr: 79.8,
      goalMultiplier: 0.99 * eraGoalShift,
      assistMultiplier: 1.02 * eraGoalShift,
      cleanSheetMultiplier: 1.05,
      paceEmphasis: 1.00,
      technicalEmphasis: 1.12,
      physicalEmphasis: 0.96,
      tacticalDiscipline: 1.08,
      foulIntensity: 1.04,
      uefaCoefficient: 2.0,
      tier: 1,
    };
  }

  if (l.includes("serie a") && !l.includes("brasil") && !l.includes("brazil") && !l.includes("ecuador")) {
    const goldenEra90s = year >= 1988 && year <= 2006;
    return {
      name: "Serie A",
      baseMatches: histSpec.matchesPerSeason,
      teamCount: histSpec.teamCount,
      avgOvr: goldenEra90s ? 82.0 : 79.2,
      goalMultiplier: (goldenEra90s ? 0.91 : 0.96) * eraGoalShift,
      assistMultiplier: (goldenEra90s ? 0.92 : 0.97) * eraGoalShift,
      cleanSheetMultiplier: goldenEra90s ? 1.18 : 1.10,
      paceEmphasis: 0.97,
      technicalEmphasis: 1.06,
      physicalEmphasis: 1.04,
      tacticalDiscipline: 1.15,
      foulIntensity: 1.05,
      uefaCoefficient: 2.0,
      tier: 1,
    };
  }

  if ((l.includes("bundesliga") || (l.includes("oberliga") && year < 1963)) && !isYouthLeagueName(l) && !l.includes("2.") && !l.includes("austrian")) {
    return {
      name: "Bundesliga",
      baseMatches: histSpec.matchesPerSeason,
      teamCount: histSpec.teamCount,
      avgOvr: 78.5,
      goalMultiplier: 1.10 * eraGoalShift,
      assistMultiplier: 1.09 * eraGoalShift,
      cleanSheetMultiplier: 0.88,
      paceEmphasis: 1.10,
      technicalEmphasis: 1.03,
      physicalEmphasis: 1.05,
      tacticalDiscipline: 0.98,
      foulIntensity: 0.95,
      uefaCoefficient: 2.0,
      tier: 1,
    };
  }

  if ((l.includes("ligue 1") || l.includes("division 1")) && !l.includes("algerian") && !l.includes("tunisian") && !l.includes("dr congo") && !l.includes("ivory") && !l.includes("senegal")) {
    return {
      name: "Ligue 1",
      baseMatches: histSpec.matchesPerSeason,
      teamCount: histSpec.teamCount,
      avgOvr: 76.8,
      goalMultiplier: 1.00 * eraGoalShift,
      assistMultiplier: 1.00 * eraGoalShift,
      cleanSheetMultiplier: 1.02,
      paceEmphasis: 1.10,
      technicalEmphasis: 1.02,
      physicalEmphasis: 1.10,
      tacticalDiscipline: 1.00,
      foulIntensity: 1.03,
      uefaCoefficient: 2.0,
      tier: 1,
    };
  }

  if (l.includes("eredivisie")) {
    return {
      name: "Eredivisie",
      baseMatches: histSpec.matchesPerSeason,
      teamCount: histSpec.teamCount,
      avgOvr: 74.0,
      goalMultiplier: 1.13 * eraGoalShift,
      assistMultiplier: 1.12 * eraGoalShift,
      cleanSheetMultiplier: 0.86,
      paceEmphasis: 1.05,
      technicalEmphasis: 1.10,
      physicalEmphasis: 0.94,
      tacticalDiscipline: 0.92,
      foulIntensity: 0.90,
      uefaCoefficient: 1.5,
      tier: 2,
    };
  }

  if ((l.includes("primeira liga") || l === "liga portugal" || l.includes("primeira divisão")) && !l.includes("portugal 2") && !l.includes("liga 3")) {
    return {
      name: "Primeira Liga",
      baseMatches: histSpec.matchesPerSeason,
      teamCount: histSpec.teamCount,
      avgOvr: 74.8,
      goalMultiplier: 1.02 * eraGoalShift,
      assistMultiplier: 1.03 * eraGoalShift,
      cleanSheetMultiplier: 1.03,
      paceEmphasis: 1.04,
      technicalEmphasis: 1.08,
      physicalEmphasis: 1.00,
      tacticalDiscipline: 1.05,
      foulIntensity: 1.06,
      uefaCoefficient: 1.5,
      tier: 2,
    };
  }

  if ((l.includes("championship") || l.includes("second division")) && !l.includes("scottish") && !l.includes("usl")) {
    return {
      name: "Championship",
      baseMatches: histSpec.matchesPerSeason,
      teamCount: histSpec.teamCount,
      avgOvr: 73.2,
      goalMultiplier: 0.98 * eraGoalShift,
      assistMultiplier: 0.97 * eraGoalShift,
      cleanSheetMultiplier: 0.97,
      paceEmphasis: 1.06,
      technicalEmphasis: 0.95,
      physicalEmphasis: 1.14,
      tacticalDiscipline: 0.98,
      foulIntensity: 1.10,
      uefaCoefficient: 1.5,
      tier: 2,
    };
  }

  if (l.includes("league one") || l.includes("third division")) {
    return {
      name: "League One",
      baseMatches: histSpec.matchesPerSeason,
      teamCount: histSpec.teamCount,
      avgOvr: 67.5,
      goalMultiplier: 0.99 * eraGoalShift,
      assistMultiplier: 0.97 * eraGoalShift,
      cleanSheetMultiplier: 0.94,
      paceEmphasis: 1.04,
      technicalEmphasis: 0.90,
      physicalEmphasis: 1.16,
      tacticalDiscipline: 0.92,
      foulIntensity: 1.12,
      uefaCoefficient: 1.0,
      tier: 3,
    };
  }

  if (l.includes("league two") || l.includes("fourth division")) {
    return {
      name: "League Two",
      baseMatches: histSpec.matchesPerSeason,
      teamCount: histSpec.teamCount,
      avgOvr: 62.5,
      goalMultiplier: 1.00 * eraGoalShift,
      assistMultiplier: 0.96 * eraGoalShift,
      cleanSheetMultiplier: 0.92,
      paceEmphasis: 1.02,
      technicalEmphasis: 0.86,
      physicalEmphasis: 1.18,
      tacticalDiscipline: 0.88,
      foulIntensity: 1.14,
      uefaCoefficient: 1.0,
      tier: 4,
    };
  }

  if (l.includes("la liga 2") || (l.includes("segunda") && !l.includes("rfef") && !l.includes("federación") && !l.includes("federacion"))) {
    return {
      name: "Segunda División",
      baseMatches: histSpec.matchesPerSeason,
      teamCount: histSpec.teamCount,
      avgOvr: 72.0,
      goalMultiplier: 0.92 * eraGoalShift,
      assistMultiplier: 0.93 * eraGoalShift,
      cleanSheetMultiplier: 1.08,
      paceEmphasis: 0.98,
      technicalEmphasis: 1.04,
      physicalEmphasis: 1.00,
      tacticalDiscipline: 1.06,
      foulIntensity: 1.08,
      uefaCoefficient: 1.5,
      tier: 2,
    };
  }

  if (l.includes("serie b") || l.includes("série b")) {
    return {
      name: l.includes("série b") ? "Série B" : "Serie B",
      baseMatches: histSpec.matchesPerSeason,
      teamCount: histSpec.teamCount,
      avgOvr: 71.5,
      goalMultiplier: 0.94 * eraGoalShift,
      assistMultiplier: 0.94 * eraGoalShift,
      cleanSheetMultiplier: 1.06,
      paceEmphasis: 0.98,
      technicalEmphasis: 1.00,
      physicalEmphasis: 1.04,
      tacticalDiscipline: 1.08,
      foulIntensity: 1.08,
      uefaCoefficient: 1.2,
      tier: 2,
    };
  }

  if (l.includes("2. bundesliga")) {
    return {
      name: "2. Bundesliga",
      baseMatches: histSpec.matchesPerSeason,
      teamCount: histSpec.teamCount,
      avgOvr: 72.0,
      goalMultiplier: 1.07 * eraGoalShift,
      assistMultiplier: 1.06 * eraGoalShift,
      cleanSheetMultiplier: 0.91,
      paceEmphasis: 1.05,
      technicalEmphasis: 0.98,
      physicalEmphasis: 1.06,
      tacticalDiscipline: 0.96,
      foulIntensity: 1.02,
      uefaCoefficient: 1.5,
      tier: 2,
    };
  }

  if ((l.includes("brasileirão") || l.includes("brazil") || l.includes("campeonato brasileiro") || l.includes("taça brasil")) && !isYouthLeagueName(l)) {
    return {
      name: "Brasileirão",
      baseMatches: histSpec.matchesPerSeason,
      teamCount: histSpec.teamCount,
      avgOvr: year < 1995 ? 77.5 : 74.8,
      goalMultiplier: 0.98 * eraGoalShift,
      assistMultiplier: 1.00 * eraGoalShift,
      cleanSheetMultiplier: 1.02,
      paceEmphasis: 1.04,
      technicalEmphasis: 1.12,
      physicalEmphasis: 1.02,
      tacticalDiscipline: 0.98,
      foulIntensity: 1.08,
      uefaCoefficient: 1.5,
      tier: 2,
    };
  }

  if ((l.includes("primera división") || l.includes("argentina")) && !l.includes("chile") && !l.includes("uruguay") && !l.includes("boliv") && !l.includes("categor")) {
    return {
      name: "Primera División",
      baseMatches: histSpec.matchesPerSeason,
      teamCount: histSpec.teamCount,
      avgOvr: year < 1995 ? 77.0 : 73.8,
      goalMultiplier: 0.91 * eraGoalShift,
      assistMultiplier: 0.92 * eraGoalShift,
      cleanSheetMultiplier: 1.10,
      paceEmphasis: 1.02,
      technicalEmphasis: 1.06,
      physicalEmphasis: 1.10,
      tacticalDiscipline: 1.04,
      foulIntensity: 1.16,
      uefaCoefficient: 1.5,
      tier: 2,
    };
  }

  if (l.includes("süper lig") || l.includes("super lig") || l.includes("turk")) {
    return {
      name: "Süper Lig",
      baseMatches: histSpec.matchesPerSeason,
      teamCount: histSpec.teamCount,
      avgOvr: 73.5,
      goalMultiplier: 1.05 * eraGoalShift,
      assistMultiplier: 1.04 * eraGoalShift,
      cleanSheetMultiplier: 0.94,
      paceEmphasis: 1.02,
      technicalEmphasis: 1.04,
      physicalEmphasis: 1.05,
      tacticalDiscipline: 0.96,
      foulIntensity: 1.08,
      uefaCoefficient: 1.5,
      tier: 2,
    };
  }

  if (l.includes("saudi")) {
    return {
      name: histSpec.canonicalName,
      baseMatches: histSpec.matchesPerSeason,
      teamCount: histSpec.teamCount,
      avgOvr: year >= 2023 ? 73.2 : 69.5,
      goalMultiplier: 1.08 * eraGoalShift,
      assistMultiplier: 1.06 * eraGoalShift,
      cleanSheetMultiplier: 0.92,
      paceEmphasis: 1.03,
      technicalEmphasis: 1.04,
      physicalEmphasis: 0.96,
      tacticalDiscipline: 0.92,
      foulIntensity: 0.98,
      uefaCoefficient: 1.5,
      tier: histSpec.tier || 2,
    };
  }

  if (l.includes("mls") || l.includes("nasl")) {
    return {
      name: l.includes("nasl") ? "NASL" : "MLS",
      baseMatches: histSpec.matchesPerSeason,
      teamCount: histSpec.teamCount,
      avgOvr: 71.5,
      goalMultiplier: 1.09 * eraGoalShift,
      assistMultiplier: 1.08 * eraGoalShift,
      cleanSheetMultiplier: 0.89,
      paceEmphasis: 1.06,
      technicalEmphasis: 0.98,
      physicalEmphasis: 1.04,
      tacticalDiscipline: 0.90,
      foulIntensity: 0.96,
      uefaCoefficient: 1.5,
      tier: 2,
    };
  }

  if (l.includes("scottish")) {
    return {
      name: histSpec.canonicalName,
      baseMatches: histSpec.matchesPerSeason,
      teamCount: histSpec.teamCount,
      avgOvr: 71.8,
      goalMultiplier: 1.04 * eraGoalShift,
      assistMultiplier: 1.02 * eraGoalShift,
      cleanSheetMultiplier: 0.98,
      paceEmphasis: 1.04,
      technicalEmphasis: 0.95,
      physicalEmphasis: 1.12,
      tacticalDiscipline: 0.98,
      foulIntensity: 1.10,
      uefaCoefficient: 1.5,
      tier: histSpec.tier || 2,
    };
  }

  if (l.includes("belgian")) {
    return {
      name: histSpec.canonicalName,
      baseMatches: histSpec.matchesPerSeason,
      teamCount: histSpec.teamCount,
      avgOvr: 73.2,
      goalMultiplier: 1.05 * eraGoalShift,
      assistMultiplier: 1.04 * eraGoalShift,
      cleanSheetMultiplier: 0.95,
      paceEmphasis: 1.06,
      technicalEmphasis: 1.03,
      physicalEmphasis: 1.05,
      tacticalDiscipline: 1.00,
      foulIntensity: 1.02,
      uefaCoefficient: 1.5,
      tier: histSpec.tier || 2,
    };
  }

  if (l.includes("liga mx") || l.includes("mexico")) {
    return {
      name: "Liga MX",
      baseMatches: histSpec.matchesPerSeason,
      teamCount: histSpec.teamCount,
      avgOvr: 72.8,
      goalMultiplier: 1.04 * eraGoalShift,
      assistMultiplier: 1.03 * eraGoalShift,
      cleanSheetMultiplier: 0.95,
      paceEmphasis: 1.04,
      technicalEmphasis: 1.05,
      physicalEmphasis: 1.00,
      tacticalDiscipline: 0.98,
      foulIntensity: 1.05,
      uefaCoefficient: 1.5,
      tier: 2,
    };
  }

  // Fallback for all other leagues based on tier and reputation
  const fallbackOvr = Math.min(82, Math.max(64, 52 + (5 - Math.min(4, clubTier)) * 6.5 + clubReputation * 0.1));
  return {
    name: histSpec.canonicalName || leagueName || "Domestic League",
    baseMatches: histSpec.matchesPerSeason,
    teamCount: histSpec.teamCount,
    avgOvr: fallbackOvr,
    goalMultiplier: 1.0 * eraGoalShift,
    assistMultiplier: 1.0 * eraGoalShift,
    cleanSheetMultiplier: 1.0,
    paceEmphasis: 1.0,
    technicalEmphasis: 1.0,
    physicalEmphasis: 1.0,
    tacticalDiscipline: 1.0,
    foulIntensity: 1.0,
    uefaCoefficient: clubTier <= 1 ? 2.0 : clubTier === 2 ? 1.5 : 1.0,
    tier: clubTier || 3,
  };
}

