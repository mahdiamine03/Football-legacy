import type { September2026PlayerEntry } from "./september2026Roster";

type CompactPlayerTuple = [
  name: string,
  nationality: string,
  birthYear: number,
  position: string,
  club: string,
  league: string,
  ovr: number,
  potential: number,
  marketValue: number, // €M
  weeklyWage: number, // €k/wk
  preferredFoot: "Left" | "Right" | "Both",
  playingStyle: string,
  personality: September2026PlayerEntry["personality"],
  recentHonors: string,
  height?: number,
  contractYearsLeft?: number
];

function expandTuple(t: CompactPlayerTuple): September2026PlayerEntry {
  const [
    name,
    nationality,
    birthYear,
    position,
    club,
    league,
    ovr,
    potential,
    marketValue,
    weeklyWage,
    preferredFoot,
    playingStyle,
    personality,
    recentHonors,
    height,
    contractYearsLeft,
  ] = t;
  const ageSep2026 = Math.max(16, Math.min(42, 2026 - birthYear));
  return {
    name,
    nationality,
    birthYear,
    ageSep2026,
    position,
    club,
    league,
    ovr,
    potential: Math.max(ovr, potential),
    marketValue,
    weeklyWage,
    contractYearsLeft: contractYearsLeft ?? (ageSep2026 <= 21 ? 4 : ageSep2026 <= 28 ? 3 : 2),
    height: height ?? (position === "GK" ? 191 : position === "CB" ? 188 : position === "ST" ? 183 : 178),
    preferredFoot,
    playingStyle,
    personality,
    recentHonors,
  };
}

export type PlayerContinentRegion =
  | "EUROPE"
  | "SOUTH_AMERICA"
  | "AFRICA"
  | "ASIA"
  | "NORTH_AMERICA"
  | "EASTERN_EUROPE";

export type PlayerLeagueTierCategory = "TOP_5" | "TIER_2" | "LOWER_DIV" | "ACADEMY";

const TOP_5_LEAGUES = new Set([
  "premier league",
  "la liga",
  "serie a",
  "bundesliga",
  "ligue 1",
]);

const LOWER_DIV_KEYWORDS = [
  "championship",
  "league one",
  "serie b",
  "segunda",
  "2. bundesliga",
  "ligue 2",
  "u18",
  "u19",
  "youth",
  "academy",
  "primavera",
  "castilla",
  "atlètic",
  "barça",
  "reserve",
  "b team",
  "ii",
];

export function inferPlayerLeagueTier(league: string, club?: string, age?: number): PlayerLeagueTierCategory {
  const l = (league || "").toLowerCase();
  const c = (club || "").toLowerCase();
  if (
    l.includes("academy") ||
    l.includes("youth") ||
    l.includes("u18") ||
    l.includes("u19") ||
    c.includes("u18") ||
    c.includes("u19") ||
    c.includes("academy") ||
    ((age ?? 22) <= 17 && !TOP_5_LEAGUES.has(l))
  ) {
    return "ACADEMY";
  }
  if (LOWER_DIV_KEYWORDS.some((kw) => l.includes(kw))) {
    return "LOWER_DIV";
  }
  if (TOP_5_LEAGUES.has(l)) {
    return "TOP_5";
  }
  return "TIER_2";
}

const SOUTH_AMERICA_NATIONS = new Set([
  "brazil", "argentina", "uruguay", "colombia", "ecuador", "chile", "paraguay", "peru", "venezuela", "bolivia",
]);
const AFRICA_NATIONS = new Set([
  "senegal", "morocco", "ivory coast", "nigeria", "ghana", "cameroon", "egypt", "algeria", "mali", "burkina faso",
  "tunisia", "south africa", "guinea", "dr congo", "gambia", "angola", "togo", "benin", "zambia", "kenya",
]);
const ASIA_NATIONS = new Set([
  "japan", "south korea", "australia", "iran", "saudi arabia", "uzbekistan", "qatar", "iraq", "jordan", "china",
  "new zealand", "indonesia", "thailand", "uae", "syria", "oman",
]);
const NORTH_AMERICA_NATIONS = new Set([
  "usa", "united states", "mexico", "canada", "jamaica", "costa rica", "panama", "honduras", "haiti", "trinidad",
]);
const EASTERN_EUROPE_NATIONS = new Set([
  "croatia", "serbia", "ukraine", "poland", "czech republic", "czechia", "slovakia", "slovenia", "romania",
  "hungary", "bulgaria", "georgia", "greece", "turkey", "bosnia", "montenegro", "albania", "north macedonia",
  "russia", "armenia", "lithuania", "finland",
]);

export function inferPlayerRegion(nationality: string): PlayerContinentRegion {
  const n = (nationality || "").trim().toLowerCase();
  if (SOUTH_AMERICA_NATIONS.has(n)) return "SOUTH_AMERICA";
  if (AFRICA_NATIONS.has(n)) return "AFRICA";
  if (ASIA_NATIONS.has(n)) return "ASIA";
  if (NORTH_AMERICA_NATIONS.has(n)) return "NORTH_AMERICA";
  if (EASTERN_EUROPE_NATIONS.has(n)) return "EASTERN_EUROPE";
  return "EUROPE";
}

// ============================================================================
// 1. GLOBAL 2026 WONDERKIDS (AGES 16–21) ACROSS ALL CONTINENTS (115+ PLAYERS)
// ============================================================================
const GLOBAL_2026_WONDERKIDS_TUPLES: CompactPlayerTuple[] = [
  // --- EUROPE WONDERKIDS ---
  ["Ethan Nwaneri", "England", 2007, "CAM", "Arsenal", "Premier League", 80, 91, 48, 65, "Left", "Creative Inverted Playmaker", "Professional", "2025/26 Premier League Champion • Arsenal Academy Gem", 176, 5],
  ["Myles Lewis-Skelly", "England", 2006, "LB", "Arsenal", "Premier League", 79, 89, 40, 55, "Left", "Inverted Fullback Engine", "Leader", "2025/26 Premier League Champion • England Senior Cap", 178, 5],
  ["Max Dowman", "England", 2009, "CAM", "Arsenal", "Premier League", 68, 90, 12, 8, "Left", "Left-Footed Visionary", "Professional", "Youngest UEFA Youth League Scorer • Hale End Prodigy", 175, 4],
  ["Mikey Moore", "England", 2007, "LW", "Tottenham Hotspur", "Premier League", 74, 88, 22, 26, "Right", "Direct Inverted Winger", "Ambitious", "Spurs U21 Breakthrough • England U19 Star", 180, 4],
  ["Chris Rigg", "England", 2007, "CM", "Sunderland", "Championship", 74, 87, 19, 18, "Left", "Box-to-Box Pressing Midfielder", "Leader", "Championship Young Player Finalist • England Youth Captain", 177, 4],
  ["Jobe Bellingham", "England", 2005, "CM", "Borussia Dortmund", "Bundesliga", 79, 88, 38, 62, "Right", "Dynamic Ball-Carrying Midfielder", "Ambitious", "Bundesliga Breakout Starter • Championship Promotion Hero", 191, 5],
  ["Tyler Dibling", "England", 2006, "RW", "Southampton", "Championship", 76, 87, 28, 32, "Left", "Ball-Carrying Flank Dribbler", "Maverick", "Premier League Breakthrough Dribbler • England U21", 178, 4],
  ["Rio Ngumoha", "England", 2008, "LW", "Liverpool", "Premier League", 69, 89, 14, 12, "Right", "Explosive 1v1 Street Winger", "Showboat", "Liverpool First-Team Debutant at 16 • Cobham/Kirkby Gem", 174, 4],
  ["Trey Nyoni", "England", 2007, "CM", "Liverpool", "Premier League", 71, 86, 13, 14, "Right", "Press-Resistant Tempo Setter", "Professional", "Liverpool Youth Cup Standout • England U19", 180, 4],
  ["Chido Obi", "Denmark", 2007, "ST", "Manchester United", "Premier League", 72, 88, 16, 18, "Right", "Towering Penalty-Box Finisher", "Ambitious", "Record U18 Premier League Scorer • Man Utd Breakthrough", 188, 4],
  ["Shea Lacey", "England", 2007, "RW", "Manchester United", "Premier League", 69, 86, 9, 10, "Left", "Tricky Inverted Playmaker", "Showboat", "Carrington Technical Standout • England Youth", 173, 4],
  ["Ayden Heaven", "England", 2006, "CB", "Manchester United", "Premier League", 73, 85, 14, 18, "Left", "Left-Footed Ball-Playing CB", "Professional", "Premier League Defensive Breakthrough", 189, 4],
  ["Josh Acheampong", "England", 2006, "RB", "Chelsea", "Premier League", 74, 86, 18, 22, "Right", "Athletic Overlapping Defender", "Professional", "Cobham Graduate • Conference League Starter", 185, 5],
  ["Tyrique George", "England", 2006, "LW", "Chelsea", "Premier League", 73, 86, 16, 20, "Right", "Direct Two-Footed Winger", "Ambitious", "Chelsea Senior Squad Breakthrough • England U20", 181, 4],
  ["Marc Bernal", "Spain", 2007, "CDM", "Barcelona", "La Liga", 77, 90, 34, 42, "Left", "Busquets-Mold Deep Anchor", "Professional", "La Masia Regista • 2025/26 La Liga Champion", 191, 5],
  ["Marc Casadó", "Spain", 2003, "CDM", "Barcelona", "La Liga", 81, 86, 42, 68, "Right", "Relentless Pressing Pivot", "Leader", "2025/26 La Liga Champion • Spain Senior International", 172, 4],
  ["Héctor Fort", "Spain", 2006, "RB", "Barcelona", "La Liga", 75, 86, 19, 25, "Right", "Versatile Technical Fullback", "Professional", "La Masia Product • Spain U21 Regular", 185, 4],
  ["Toni Fernández", "Spain", 2008, "CF", "Barcelona", "La Liga", 69, 88, 11, 10, "Left", "False 9 Technical Creator", "Ambitious", "Youngest Barça Atlètic Scorer • La Masia Jewel", 176, 4],
  ["Guille Fernández", "Spain", 2008, "CM", "Barcelona", "La Liga", 69, 87, 10, 10, "Right", "Box-to-Box Interior", "Professional", "La Masia Midfield Prodigy • Spain U19", 178, 4],
  ["Joan Martínez", "Spain", 2007, "CB", "Real Madrid", "La Liga", 72, 89, 16, 16, "Right", "Commanding Aerial Ball-Player", "Leader", "Valdebebas Defensive Jewel • Real Madrid Senior Squad", 190, 5],
  ["Jesús Fortea", "Spain", 2007, "RB", "Real Madrid", "La Liga", 71, 86, 12, 14, "Right", "Attacking Wingback", "Ambitious", "Real Madrid Castilla Standout • Spain U19", 178, 4],
  ["Assane Diao", "Senegal", 2005, "RW", "Como", "Serie A", 77, 86, 26, 32, "Right", "Vertical Power Winger", "Ambitious", "Serie A Breakthrough Star • Spain/Senegal Dual Talent", 185, 4],
  ["Jesús Rodríguez", "Spain", 2005, "LW", "Real Betis", "La Liga", 75, 86, 20, 24, "Right", "Electric Touchline Dribbler", "Showboat", "La Liga Breakthrough Winger • Euro U19 Winner", 180, 4],
  ["Samu Aghehowa", "Spain", 2004, "ST", "FC Porto", "Liga Portugal", 82, 90, 58, 72, "Right", "Explosive Target-Man Striker", "Ambitious", "2024 Olympic Gold • Liga Portugal Top Scorer Contender", 193, 5],
  ["Rodrigo Mora", "Portugal", 2007, "CAM", "FC Porto", "Liga Portugal", 78, 91, 42, 34, "Right", "Low-Gravity Creative Magician", "Showboat", "Euro U17 Golden Boot • FC Porto Teen Sensation", 168, 5],
  ["Geovany Quenda", "Portugal", 2007, "RW", "Chelsea", "Premier League", 79, 91, 52, 68, "Left", "Explosive Inverted Wingback/Winger", "Ambitious", "Sporting CP Prodigy • Premier League Big-Money Arrival", 172, 6],
  ["João Neves", "Portugal", 2004, "CM", "Paris Saint-Germain", "Ligue 1", 85, 92, 88, 135, "Right", "Press-Proof Metronome Engine", "Leader", "2025/26 UCL & Ligue 1 Champion • Portugal Key Midfielder", 174, 5],
  ["Gustavo Sá", "Portugal", 2004, "CAM", "Famalicão", "Liga Portugal", 75, 86, 16, 14, "Right", "Tall Playmaking Mezzala", "Professional", "Liga Portugal Young Midfielder of the Year", 188, 4],
  ["Martim Fernandes", "Portugal", 2006, "RB", "FC Porto", "Liga Portugal", 76, 87, 22, 20, "Right", "Relentless Overlapping Fullback", "Professional", "FC Porto Starting RB at 18 • Portugal U21", 181, 5],
  ["Ayyoub Bouaddi", "France", 2007, "CM", "Lille", "Ligue 1", 77, 90, 36, 30, "Right", "Composed Deep-Lying Playmaker", "Professional", "UCL Starter at 17 vs Real Madrid • Ligue 1 Jewel", 186, 4],
  ["Eli Junior Kroupi", "France", 2006, "ST", "AFC Bournemouth", "Premier League", 76, 88, 26, 34, "Right", "Two-Footed Mobile Poacher", "Ambitious", "Ligue 2 Golden Boot • Premier League Arrival", 179, 5],
  ["Désiré Doué", "France", 2005, "LW", "Paris Saint-Germain", "Ligue 1", 84, 92, 82, 115, "Right", "Silky Street-Style Playmaker", "Showboat", "2025/26 UCL Champion • Golden Boy Contender", 181, 5],
  ["Leny Yoro", "France", 2005, "CB", "Manchester United", "Premier League", 81, 91, 64, 115, "Right", "Ice-Cold Recovery Sweeper", "Professional", "Ligue 1 Team of the Season • Premier League Anchor", 190, 5],
  ["Senny Mayulu", "France", 2006, "CM", "Paris Saint-Germain", "Ligue 1", 75, 87, 22, 28, "Both", "Dynamic Ball-Carrying Interior", "Professional", "2025/26 UCL Squad Winner • PSG Academy Graduate", 183, 4],
  ["Ibrahim Mbaye", "France", 2008, "RW", "Paris Saint-Germain", "Ligue 1", 70, 87, 12, 14, "Right", "Blistering Direct Winger", "Ambitious", "Youngest PSG League Starter • Ligue 1 Champion", 175, 4],
  ["Guillaume Restes", "France", 2005, "GK", "Toulouse", "Ligue 1", 79, 88, 28, 30, "Left", "Agile Sweeper-Keeper", "Leader", "2024 Olympic Silver • Ligue 1 First-Choice GK", 188, 4],
  ["Tom Bischof", "Germany", 2005, "CM", "Bayern Munich", "Bundesliga", 78, 88, 34, 58, "Left", "Dead-Ball Left-Footed Controller", "Professional", "Fritz Walter Gold Medal • Bayern Summer Arrival", 176, 5],
  ["Paul Wanner", "Germany", 2005, "CAM", "Bayern Munich", "Bundesliga", 77, 88, 28, 45, "Left", "Floating Creative #10", "Ambitious", "Bundesliga Breakthrough Loanee • Germany Youth Star", 185, 4],
  ["Assan Ouédraogo", "Germany", 2006, "CM", "RB Leipzig", "Bundesliga", 75, 88, 24, 32, "Right", "Powerful Box-to-Box Carrier", "Ambitious", "U17 World Cup Winner • RB Leipzig Project", 191, 5],
  ["Lennart Karl", "Germany", 2008, "RW", "Bayern Munich", "Bundesliga", 68, 88, 10, 10, "Left", "Robben-Mold Inverted Winger", "Ambitious", "Bayern Campus Scoring Phenomenon • Germany U18", 170, 4],
  ["Finn Jeltsch", "Germany", 2006, "CB", "VfB Stuttgart", "Bundesliga", 74, 86, 18, 20, "Right", "Modern Proactive Center-Back", "Professional", "U17 World Cup Champion • Bundesliga Starter", 188, 5],
  ["Can Uzun", "Turkey", 2005, "CAM", "Eintracht Frankfurt", "Bundesliga", 77, 88, 28, 35, "Right", "Clinical Shadow Striker", "Ambitious", "2. Bundesliga Breakout • Turkey Senior International", 186, 5],
  ["Francesco Camarda", "Italy", 2008, "ST", "AC Milan", "Serie A", 71, 90, 18, 16, "Right", "Instinctive Penalty-Box #9", "Ambitious", "Youngest Serie A Debutant • Euro U17 MVP", 184, 5],
  ["Mattia Liberali", "Italy", 2007, "CAM", "AC Milan", "Serie A", 69, 86, 9, 10, "Left", "Nimble Tre-Quartista", "Showboat", "Euro U17 Champion • Milan Futuro Gem", 171, 4],
  ["Pietro Comuzzo", "Italy", 2005, "CB", "Fiorentina", "Serie A", 77, 87, 26, 24, "Right", "Old-School Aggressive Stopper", "Leader", "Italy Senior Call-Up • Serie A Breakthrough Defender", 185, 4],
  ["Giovanni Leoni", "Italy", 2006, "CB", "Parma", "Serie A", 73, 87, 16, 15, "Right", "Towering Calm Center-Back", "Professional", "Serie A Teenage Starting CB • Italy U19", 195, 4],
  ["Niccolò Pisilli", "Italy", 2004, "CM", "AS Roma", "Serie A", 76, 86, 22, 24, "Right", "Late-Arriving Box-to-Box", "Professional", "Italy Senior Cap • Roma Academy Breakthrough", 180, 4],
  ["Jorrel Hato", "Netherlands", 2006, "LB", "Ajax", "Eredivisie", 80, 90, 48, 44, "Left", "Composed Ball-Playing CB/LB", "Leader", "Youngest Ajax Captain • Netherlands Senior Regular", 182, 4],
  ["Givairo Read", "Netherlands", 2006, "RB", "Feyenoord", "Eredivisie", 75, 86, 18, 16, "Right", "Explosive Two-Way Right-Back", "Professional", "UCL Knockout Starter at 18 • Feyenoord Gem", 175, 4],
  ["Kees Smit", "Netherlands", 2006, "CM", "AZ Alkmaar", "Eredivisie", 73, 87, 15, 14, "Right", "Silk-Touch Midfield Controller", "Professional", "UEFA Youth League Winner • Eredivisie Breakthrough", 182, 4],
  ["Jorthy Mokio", "Belgium", 2008, "CDM", "Ajax", "Eredivisie", 71, 88, 14, 12, "Left", "Athletic Ball-Winning Anchor", "Professional", "Belgium Senior Cap at 17 • Ajax Teen Starter", 182, 4],
  ["Julien Duranville", "Belgium", 2006, "RW", "Borussia Dortmund", "Bundesliga", 75, 89, 24, 30, "Right", "Lightning Acceleration Dribbler", "Showboat", "Belgium Senior Cap • High-Ceiling Speedster", 173, 4],
  ["Konstantinos Karetsas", "Greece", 2007, "CAM", "KRC Genk", "Belgian Pro League", 75, 89, 22, 18, "Left", "Left-Footed Playmaking Jewel", "Ambitious", "Youngest Greece International Scorer • Genk Starlet", 171, 4],
  ["Charalampos Kostoulas", "Greece", 2007, "ST", "Olympiacos", "Super League Greece", 74, 87, 18, 16, "Right", "Tenacious Pressing Striker", "Ambitious", "UEFA Youth League Winner • Greek League Breakthrough", 185, 4],
  ["Christos Mouzakitis", "Greece", 2006, "CM", "Olympiacos", "Super League Greece", 74, 86, 16, 14, "Left", "Tempo-Controlling Left-Footed CM", "Professional", "UEFA Youth League Winner • Greece Senior Cap", 178, 4],
  ["Sverre Nypan", "Norway", 2006, "CM", "Rosenborg", "Eliteserien", 74, 88, 19, 14, "Both", "Two-Footed Odegaard-Mold CM", "Professional", "Eliteserien Young Player of the Year • Top-Club Target", 182, 3],
  ["Lucas Bergvall", "Sweden", 2006, "CM", "Tottenham Hotspur", "Premier League", 78, 89, 38, 48, "Right", "Graceful Box-to-Box Maestro", "Professional", "Spurs Player of the Season Contender • Sweden Regular", 187, 5],
  ["Roony Bardghji", "Sweden", 2005, "RW", "FC Copenhagen", "Danish Superliga", 75, 87, 18, 18, "Left", "Curling Inverted Winger", "Ambitious", "UCL Giant-Killer Scorer • Recovery Comeback Talent", 173, 3],
  ["Luka Vušković", "Croatia", 2007, "CB", "Tottenham Hotspur", "Premier League", 76, 89, 28, 34, "Right", "Goal-Scoring Aerial Giant CB", "Leader", "Belgian Pro League Goalscoring CB • Croatia Prodigy", 193, 5],
  ["Petar Sučić", "Croatia", 2003, "CM", "Inter Milan", "Serie A", 79, 87, 32, 52, "Right", "Tireless Tactical Midfielder", "Professional", "2025/26 Serie A Champion • Croatia Midfield Engine", 183, 5],
  ["Andrija Maksimović", "Serbia", 2007, "CAM", "Red Star Belgrade", "Serbian SuperLiga", 73, 87, 16, 14, "Left", "Creative Balkan #10", "Ambitious", "UCL Teenage Starter • Serbia Senior International", 182, 4],
  ["Semih Kılıçsoy", "Turkey", 2005, "ST", "Beşiktaş", "Turkish Süper Lig", 76, 87, 22, 24, "Right", "Stocky Low-Gravity Striker", "Ambitious", "Euro 2024 Squad • Süper Lig Breakout Forward", 178, 4],

  // --- SOUTH AMERICA WONDERKIDS ---
  ["Estêvão Willian", "Brazil", 2007, "RW", "Chelsea", "Premier League", 82, 94, 72, 95, "Left", "Messinho Samba Magician", "Showboat", "Brasileirão Best Player • Brazil Senior Regular", 176, 6],
  ["Endrick", "Brazil", 2006, "ST", "Real Madrid", "La Liga", 81, 92, 68, 110, "Left", "Explosive Compact Power Striker", "Ambitious", "Brazil Senior Scorer • Real Madrid Super-Sub", 173, 5],
  ["Franco Mastantuono", "Argentina", 2007, "CAM", "River Plate", "Argentine Primera", 78, 92, 46, 32, "Left", "Dead-Ball Genius & #10", "Ambitious", "Youngest River Plate Scorer • Global Super-Club Target", 178, 4],
  ["Claudio Echeverri", "Argentina", 2006, "CAM", "Manchester City", "Premier League", 77, 90, 38, 55, "Right", "El Diablito Street Dribbler", "Showboat", "U17 World Cup Hat-Trick Hero • Man City Integration", 171, 5],
  ["Kendry Páez", "Ecuador", 2007, "CAM", "Chelsea", "Premier League", 78, 91, 42, 58, "Left", "Fearless Left-Footed Creator", "Showboat", "Copa América Youngest Scorer • Ecuador Starter", 177, 6],
  ["Vitor Reis", "Brazil", 2006, "CB", "Manchester City", "Premier League", 77, 89, 38, 56, "Right", "Elegant Ball-Playing Center-Back", "Leader", "Palmeiras Captain Material • Premier League Arrival", 186, 5],
  ["Gabriel Carvalho", "Brazil", 2007, "CAM", "Internacional", "Brasileirão", 74, 88, 22, 16, "Right", "Silky Brazilian Mezzala", "Ambitious", "Youngest Internacional Debutant • Brasileirão Gem", 174, 4],
  ["Rayan", "Brazil", 2006, "RW", "Vasco da Gama", "Brasileirão", 74, 87, 19, 15, "Left", "Tall Explosive Left-Footed Forward", "Ambitious", "South American U20 Champion • Vasco Starlet", 185, 4],
  ["Lorran", "Brazil", 2006, "CAM", "Flamengo", "Brasileirão", 73, 87, 18, 16, "Left", "Flamboyant Futsal Dribbler", "Showboat", "Youngest Flamengo Goalscorer • Rio Street Talent", 174, 4],
  ["Pedrinho", "Brazil", 2006, "LW", "Zenit", "Russian Premier League", 75, 86, 20, 24, "Right", "Direct Inverted Winger", "Ambitious", "South American U20 Star • Corinthians Graduate", 174, 4],
  ["Breno Bidon", "Brazil", 2005, "CM", "Corinthians", "Brasileirão", 75, 86, 18, 16, "Left", "Press-Resistant Left-Footed CM", "Professional", "Copinha Golden Ball • Brasileirão Breakthrough", 176, 4],
  ["Gabriel Mec", "Brazil", 2008, "CAM", "Grêmio", "Brasileirão", 68, 89, 12, 8, "Right", "Electric Flair Playmaker", "Showboat", "Grêmio Academy Phenom • European Giants Radar", 173, 4],
  ["Julio Soler", "Argentina", 2005, "LB", "AFC Bournemouth", "Premier League", 75, 86, 20, 28, "Left", "Tenacious Overlapping Wingback", "Professional", "Argentina Olympic Squad • Premier League Move", 175, 5],
  ["Aaron Anselmino", "Argentina", 2005, "CB", "Chelsea", "Premier League", 75, 87, 22, 32, "Right", "Front-Foot Aggressive Defender", "Leader", "Boca Juniors Academy Gem • Chelsea Contract", 186, 5],
  ["Milton Delgado", "Argentina", 2005, "CDM", "Boca Juniors", "Argentine Primera", 73, 86, 14, 12, "Right", "Combative Argentine #5", "Leader", "South American U20 Standout • La Bombonera Favorite", 168, 4],
  ["Ian Subiabre", "Argentina", 2007, "RW", "River Plate", "Argentine Primera", 71, 87, 13, 10, "Left", "Sharp-Cutting Inverted Winger", "Ambitious", "River Plate Youth Jewel • Argentina U20", 172, 4],
  ["Valentín Carboni", "Argentina", 2005, "CAM", "Inter Milan", "Serie A", 77, 88, 28, 38, "Left", "Elegant Tall Playmaker", "Professional", "2024 Copa América Winner • Inter Returnee", 185, 4],
  ["Nico Paz", "Argentina", 2004, "CAM", "Como", "Serie A", 81, 90, 48, 52, "Left", "Tall Visionary Ball-Carrier", "Ambitious", "Serie A Young Player of the Year • Argentina Senior Cap", 186, 4],
  ["Yaser Asprilla", "Colombia", 2003, "RW", "Girona", "La Liga", 77, 87, 26, 32, "Left", "Tricky Creative Winger", "Showboat", "Colombia Senior International • La Liga Breakthrough", 176, 5],
  ["Néiser Villarreal", "Colombia", 2005, "ST", "Millonarios", "Categoría Primera A", 72, 86, 11, 8, "Right", "Lethal Counter-Attacking #9", "Ambitious", "2025 South American U20 Golden Boot", 186, 3],
  ["Luciano Rodríguez", "Uruguay", 2003, "ST", "Bahia", "Brasileirão", 77, 86, 22, 24, "Right", "Dead-Ball Mobile Striker", "Ambitious", "U20 World Cup Final Winner • Uruguay Senior Cap", 179, 4],
  ["Allen Obando", "Ecuador", 2006, "ST", "Inter Miami", "MLS", 70, 85, 9, 10, "Right", "Athletic Target Striker", "Ambitious", "Ecuador Senior Cap at 17 • Barcelona SC Graduate", 190, 4],

  // --- AFRICA WONDERKIDS ---
  ["Carlos Baleba", "Cameroon", 2004, "CDM", "Brighton & Hove Albion", "Premier League", 82, 90, 62, 72, "Left", "Press-Proof Athletic Destroyer", "Professional", "Premier League Midfield Phenom • Cameroon Anchor", 179, 5],
  ["Eliesse Ben Seghir", "Morocco", 2005, "LW", "AS Monaco", "Ligue 1", 79, 89, 42, 46, "Right", "Velvet-Touch Half-Space Creator", "Ambitious", "2024 Olympic Bronze • Morocco Starlet", 178, 4],
  ["Bilal El Khannouss", "Morocco", 2004, "CAM", "Leicester City", "Championship", 78, 87, 30, 42, "Right", "Incisive Through-Ball Architect", "Ambitious", "Belgian Golden Shoe Youth • Morocco Regular", 180, 4],
  ["Chemsdine Talbi", "Morocco", 2005, "RW", "Club Brugge", "Belgian Pro League", 76, 87, 22, 18, "Right", "UCL Giant-Killing Direct Winger", "Ambitious", "UCL Knockout Brace Hero • Club Brugge Breakout", 175, 4],
  ["Amara Diouf", "Senegal", 2008, "LW", "FC Metz", "Ligue 2", 70, 90, 14, 10, "Right", "Generation Foot Phenom", "Ambitious", "U17 AFCON Record Scorer • Youngest Senegal Cap", 175, 4],
  ["Lamine Camara", "Senegal", 2004, "CM", "AS Monaco", "Ligue 1", 79, 88, 34, 42, "Right", "Tireless Box-to-Box Engine", "Leader", "2x CAF Young Player of the Year • Ligue 1 Standout", 173, 5],
  ["Assane Diao-Ndiaye", "Senegal", 2006, "CB", "Generation Foot", "Senegal Ligue 1", 66, 86, 5, 4, "Right", "Athletic Ball-Winning Stopper", "Professional", "Dakar Academy Captain • European Trial Target", 189, 3],
  ["Ousmane Diomande", "Ivory Coast", 2003, "CB", "Sporting CP", "Liga Portugal", 82, 90, 56, 62, "Right", "Dominant Ball-Playing Titan", "Leader", "AFCON Champion • Liga Portugal Title Anchor", 190, 4],
  ["Karim Konaté", "Ivory Coast", 2004, "ST", "RB Salzburg", "Austrian Bundesliga", 77, 87, 24, 26, "Right", "Explosive Channel-Running #9", "Ambitious", "Austrian Bundesliga Golden Boot • AFCON Winner", 178, 4],
  ["Yankuba Minteh", "Gambia", 2004, "RW", "Brighton & Hove Albion", "Premier League", 79, 88, 42, 54, "Left", "Supersonic Pressing Winger", "Ambitious", "Premier League Speed Leader • Gambia Star", 180, 5],
  ["George Ilenikhena", "Nigeria", 2006, "ST", "AS Monaco", "Ligue 1", 76, 88, 28, 34, "Left", "Explosive Teenage Finisher", "Ambitious", "UCL Scorer vs Barcelona at 18 • Ligue 1 Gem", 185, 5],
  ["Abdul Fatawu", "Ghana", 2004, "RW", "Leicester City", "Championship", 77, 86, 26, 35, "Left", "Flair Touchline Creator", "Showboat", "Championship Assist Leader • Ghana Regular", 177, 4],
  ["Ernest Nuamah", "Ghana", 2003, "RW", "Olympique Lyonnais", "Ligue 1", 77, 86, 24, 38, "Left", "Dynamic Inside Forward", "Ambitious", "Danish Superliga POTY • Lyon Attacking Spark", 178, 4],
  ["Ibrahim Maza", "Algeria", 2005, "CAM", "Bayer Leverkusen", "Bundesliga", 76, 87, 24, 34, "Right", "Agile Half-Space Playmaker", "Ambitious", "2. Bundesliga Starlet • Bundesliga Step-Up", 180, 5],
  ["Caleb Yirenkyi", "Ghana", 2006, "CM", "FC Nordsjælland", "Danish Superliga", 70, 85, 9, 8, "Right", "Right to Dream Pressing Engine", "Professional", "Right to Dream Academy Graduate • Denmark Breakout", 178, 4],

  // --- ASIA & OCEANIA WONDERKIDS ---
  ["Abdukodir Khusanov", "Uzbekistan", 2004, "CB", "Manchester City", "Premier League", 80, 89, 48, 72, "Right", "Blistering Recovery Stopper", "Professional", "First Uzbek Premier League Star • Man City Defender", 186, 5],
  ["Yang Min-hyeok", "South Korea", 2006, "RW", "Tottenham Hotspur", "Premier League", 74, 87, 18, 24, "Right", "Two-Footed Vertical Winger", "Professional", "K-League Young Player of the Year • Spurs Prospect", 176, 5],
  ["Bae Jun-ho", "South Korea", 2003, "CAM", "Stoke City", "Championship", 75, 85, 16, 20, "Right", "Silk-Touch Ball Carrier", "Professional", "Stoke Player of the Season • South Korea Regular", 180, 4],
  ["Yoon Do-young", "South Korea", 2006, "RW", "Brighton & Hove Albion", "Premier League", 70, 86, 11, 12, "Left", "Agile Inverted Flank Creator", "Ambitious", "K-League Teenage Prodigy • Brighton Global Recruit", 173, 5],
  ["Kota Takai", "Japan", 2004, "CB", "Kawasaki Frontale", "J1 League", 75, 87, 14, 14, "Right", "Tall Composed Ball-Playing CB", "Leader", "J-League Best Young Player • Japan Senior International", 192, 3],
  ["Rento Takaoka", "Japan", 2007, "ST", "Southampton", "Championship", 69, 86, 9, 10, "Right", "Relentless Pressing Poacher", "Professional", "U17 World Cup Star • European Academy Move", 168, 4],
  ["Keisuke Goto", "Japan", 2005, "ST", "Anderlecht", "Belgian Pro League", 72, 85, 10, 12, "Right", "Tall Mobile Striker", "Professional", "J-League Prodigy • Belgium Breakthrough", 191, 4],
  ["Joel Chima Fujita", "Japan", 2002, "CM", "Sint-Truiden", "Belgian Pro League", 75, 84, 12, 16, "Right", "Captain's Tempo Dictator", "Leader", "2024 Olympic Captain • Japan Senior Cap", 175, 3],
  ["Zion Suzuki", "Japan", 2002, "GK", "Parma", "Serie A", 79, 87, 26, 30, "Right", "Athletic Shot-Stopping Sweeper", "Professional", "Serie A First-Choice GK • Japan #1", 190, 4],
  ["Nestory Irankunda", "Australia", 2006, "RW", "Bayern Munich", "Bundesliga", 73, 88, 16, 22, "Right", "Rocket-Shot Speed Winger", "Maverick", "A-League Sensation • Bayern Development Starlet", 175, 4],
  ["Abbosbek Fayzullaev", "Uzbekistan", 2003, "CAM", "CSKA Moscow", "Russian Premier League", 76, 86, 16, 20, "Right", "Elusive Pocket Playmaker", "Ambitious", "AFC Youth Player of the Year • Uzbekistan Talisman", 170, 3],
  ["Musab Al-Juwayr", "Saudi Arabia", 2003, "CM", "Al-Hilal", "Saudi Pro League", 74, 84, 12, 24, "Right", "Set-Piece Creative Midfielder", "Professional", "Saudi Pro League Young POTY • Saudi Regular", 177, 4],

  // --- NORTH & CENTRAL AMERICA WONDERKIDS ---
  ["Cavan Sullivan", "USA", 2009, "CAM", "Philadelphia Union", "MLS", 67, 90, 11, 8, "Left", "Left-Footed Prodigy Playmaker", "Ambitious", "Youngest MLS Debutant at 14 • Pre-Agreed Man City Pathway", 174, 4],
  ["Diego Luna", "USA", 2003, "CAM", "Real Salt Lake", "MLS", 75, 84, 14, 16, "Right", "Gritty Creative Street #10", "Leader", "MLS Young Player of the Year • USMNT Breakthrough", 173, 4],
  ["Noahkai Banks", "USA", 2006, "CB", "FC Augsburg", "Bundesliga", 71, 86, 12, 14, "Right", "Athletic Front-Foot CB", "Professional", "Bundesliga Teenage Debutant • Dual-Nat Gem", 193, 4],
  ["Cole Campbell", "USA", 2006, "RW", "Borussia Dortmund", "Bundesliga", 72, 86, 13, 16, "Left", "Explosive Direct Winger", "Ambitious", "BVB First-Team Debutant • USMNT Youth Star", 176, 4],
  ["Gilberto Mora", "Mexico", 2008, "CAM", "Club Tijuana", "Liga MX", 70, 88, 12, 10, "Right", "Fearless Liga MX Boy Wonder", "Ambitious", "Youngest Liga MX Goalscorer at 15 • El Tri Prodigy", 170, 4],
  ["Obed Vargas", "Mexico", 2005, "CM", "Seattle Sounders", "MLS", 74, 85, 13, 14, "Right", "Relentless Box-to-Box Engine", "Professional", "MLS 22 Under 22 Leader • Mexico Senior Cap", 175, 3],
  ["Rodrigo Huescas", "Mexico", 2003, "RB", "FC Copenhagen", "Danish Superliga", 75, 85, 14, 16, "Right", "Attacking Wingback", "Ambitious", "European Conference League Starter • El Tri Wingback", 172, 4],
  ["Luc De Fougerolles", "Canada", 2005, "CB", "Fulham", "Premier League", 71, 85, 10, 14, "Right", "Composed Technical Defender", "Professional", "Copa América Squad at 18 • Fulham Academy Star", 180, 4],
];

// ============================================================================
// 2. TOP-5 EUROPEAN LEAGUE STARS & STARTERS (SEPTEMBER 2026) (140+ PLAYERS)
// ============================================================================
const TOP_5_2026_ROSTER_TUPLES: CompactPlayerTuple[] = [
  // --- PREMIER LEAGUE ---
  ["Martin Ødegaard", "Norway", 1998, "CAM", "Arsenal", "Premier League", 89, 90, 105, 250, "Left", "Press-Leading Orchestrator", "Leader", "2025/26 Premier League Winning Captain", 178, 4],
  ["William Saliba", "France", 2001, "CB", "Arsenal", "Premier League", 89, 92, 110, 220, "Right", "Rolls-Royce Sweeper-Stopper", "Professional", "2025/26 Premier League Champion & Best Defender", 192, 4],
  ["Gabriel Magalhães", "Brazil", 1997, "CB", "Arsenal", "Premier League", 87, 87, 78, 175, "Left", "Set-Piece Aerial Titan", "Leader", "2025/26 Premier League Champion", 190, 4],
  ["David Raya", "Spain", 1995, "GK", "Arsenal", "Premier League", 86, 86, 48, 125, "Right", "Cross-Claiming Sweeper-Keeper", "Professional", "2x Premier League Golden Glove • 2025/26 Champion", 183, 4],
  ["Kai Havertz", "Germany", 1999, "ST", "Arsenal", "Premier League", 84, 85, 68, 240, "Left", "Pressing False-9 Target", "Professional", "2025/26 Premier League Champion", 193, 3],
  ["Jurriën Timber", "Netherlands", 2001, "RB", "Arsenal", "Premier League", 84, 87, 62, 145, "Right", "Versatile Technical Fullback", "Professional", "2025/26 Premier League Champion", 179, 4],
  ["Riccardo Calafiori", "Italy", 2002, "LB", "Arsenal", "Premier League", 82, 87, 56, 125, "Left", "Ball-Carrying Hybrid Defender", "Ambitious", "2025/26 Premier League Champion • Italy Starter", 188, 4],
  ["Martín Zubimendi", "Spain", 1999, "CDM", "Arsenal", "Premier League", 86, 87, 74, 170, "Right", "Metronomic Pivot Controller", "Professional", "2026 World Cup Champion • Premier League Title Winner", 181, 5],
  ["Alexis Mac Allister", "Argentina", 1998, "CM", "Liverpool", "Premier League", 87, 88, 86, 185, "Right", "Complete All-Phase Midfielder", "Leader", "World Cup Winner • Liverpool Midfield General", 176, 4],
  ["Ryan Gravenberch", "Netherlands", 2002, "CDM", "Liverpool", "Premier League", 85, 89, 76, 160, "Right", "Gliding Press-Resistant #6", "Professional", "Premier League Midfield Transformation Star", 190, 4],
  ["Dominik Szoboszlai", "Hungary", 2000, "CM", "Liverpool", "Premier League", 84, 87, 72, 145, "Right", "Ball-Striking Engine", "Leader", "Hungary Captain • Liverpool Box-to-Box", 186, 4],
  ["Luis Díaz", "Colombia", 1997, "LW", "Liverpool", "Premier League", 85, 85, 74, 155, "Right", "Relentless Direct Winger", "Ambitious", "Colombia Talisman • Premier League Star", 178, 3],
  ["Cody Gakpo", "Netherlands", 1999, "LW", "Liverpool", "Premier League", 84, 86, 68, 145, "Right", "Tall Inverted Inside Forward", "Professional", "Euro 2024 Golden Boot • Liverpool Key Forward", 193, 4],
  ["Ibrahima Konaté", "France", 1999, "CB", "Liverpool", "Premier League", 85, 87, 66, 155, "Right", "Dominant Physical Center-Back", "Leader", "France Defensive Pillar", 194, 3],
  ["Alisson Becker", "Brazil", 1992, "GK", "Liverpool", "Premier League", 88, 88, 32, 200, "Right", "1v1 Master Goalkeeper", "Leader", "Multiple Golden Glove & UCL Winner", 193, 2],
  ["Milos Kerkez", "Hungary", 2003, "LB", "Liverpool", "Premier League", 81, 87, 48, 95, "Left", "Relentless Overlapping Wingback", "Ambitious", "Premier League Young LB Standout", 180, 5],
  ["Josko Gvardiol", "Croatia", 2002, "LB", "Manchester City", "Premier League", 86, 90, 88, 185, "Left", "Goal-Scoring Hybrid Defender", "Professional", "Croatia Defensive Leader • Man City Key Starter", 185, 4],
  ["Rúben Dias", "Portugal", 1997, "CB", "Manchester City", "Premier League", 88, 88, 78, 210, "Right", "Commanding Defensive General", "Leader", "Treble Winner • Man City Defensive Captain", 187, 3],
  ["Omar Marmoush", "Egypt", 1999, "ST", "Manchester City", "Premier League", 85, 87, 76, 185, "Right", "Explosive Free-Kick Striker", "Ambitious", "Bundesliga & Premier League Scoring Star", 183, 5],
  ["Savinho", "Brazil", 2004, "RW", "Manchester City", "Premier League", 82, 89, 64, 115, "Left", "Electric Touchline Dribbler", "Showboat", "Brazil International • Man City Flank Creator", 176, 5],
  ["Jeremy Doku", "Belgium", 2002, "LW", "Manchester City", "Premier League", 82, 87, 62, 120, "Right", "Chaos 1v1 Dribble Machine", "Showboat", "Premier League Dribble King", 173, 4],
  ["Nico González", "Spain", 2002, "CDM", "Manchester City", "Premier League", 82, 87, 58, 120, "Right", "Physical Pivot Controller", "Professional", "FC Porto & Man City Midfield Enforcer", 188, 5],
  ["Moisés Caicedo", "Ecuador", 2001, "CDM", "Chelsea", "Premier League", 86, 89, 86, 175, "Right", "All-Action Ball-Winning #6", "Leader", "Chelsea Player of the Season • Premier League Tackling Leader", 178, 6],
  ["Enzo Fernández", "Argentina", 2001, "CM", "Chelsea", "Premier League", 84, 87, 74, 185, "Right", "Long-Range Pass Architect", "Leader", "World Cup Young Player • Chelsea Vice-Captain", 178, 6],
  ["Levi Colwill", "England", 2003, "CB", "Chelsea", "Premier League", 82, 88, 58, 115, "Left", "Line-Breaking Left-Footed CB", "Professional", "England Senior CB • Chelsea Defensive Pillar", 187, 5],
  ["Nicolas Jackson", "Senegal", 2001, "ST", "Chelsea", "Premier League", 81, 85, 54, 115, "Right", "Channel-Running Pressing #9", "Ambitious", "Chelsea Lead Striker • Senegal Regular", 187, 6],
  ["Pedro Neto", "Portugal", 2000, "RW", "Chelsea", "Premier League", 82, 85, 54, 130, "Left", "Direct Counter-Attacking Winger", "Ambitious", "Portugal International • Chelsea Wide Threat", 173, 5],
  ["Bruno Fernandes", "Portugal", 1994, "CAM", "Manchester United", "Premier League", 87, 87, 58, 280, "Right", "High-Volume Chance Creator", "Leader", "Man Utd Captain • Premier League Chance Creation Leader", 179, 2],
  ["Kobbie Mainoo", "England", 2005, "CM", "Manchester United", "Premier League", 82, 90, 68, 105, "Right", "Tight-Space Press Evader", "Professional", "Euro 2024 Finalist • Man Utd Midfield Future", 180, 4],
  ["Amad Diallo", "Ivory Coast", 2002, "RW", "Manchester United", "Premier League", 82, 87, 56, 115, "Left", "Clutch Inverted Creator", "Ambitious", "Man Utd Breakthrough Match-Winner", 173, 5],
  ["Alejandro Garnacho", "Argentina", 2004, "LW", "Manchester United", "Premier League", 81, 88, 62, 100, "Right", "Fearless Direct Winger", "Showboat", "Puskás Award Winner • Copa América Champion", 180, 4],
  ["Matthijs de Ligt", "Netherlands", 1999, "CB", "Manchester United", "Premier League", 84, 86, 56, 190, "Right", "Front-Foot Aerial Leader", "Leader", "Golden Boy Winner • Multi-League Champion", 189, 4],
  ["Alexander Isak", "Sweden", 1999, "ST", "Newcastle United", "Premier League", 88, 90, 115, 210, "Right", "Silky Complete Modern #9", "Ambitious", "Premier League Golden Boot Contender • Carabao Cup Winner", 192, 4],
  ["Bruno Guimarães", "Brazil", 1997, "CM", "Newcastle United", "Premier League", 86, 87, 82, 175, "Right", "Combative Playmaking Captain", "Leader", "Newcastle Captain • Brazil Midfield Anchor", 182, 4],
  ["Sandro Tonali", "Italy", 2000, "CM", "Newcastle United", "Premier League", 85, 88, 72, 155, "Right", "Tireless Box-to-Box Regista", "Professional", "Italy Midfield Pillar • Serie A Champion", 181, 4],
  ["Anthony Gordon", "England", 2001, "LW", "Newcastle United", "Premier League", 83, 86, 66, 130, "Right", "Relentless Pressing Winger", "Ambitious", "Euro U21 MVP • England Regular", 183, 5],
  ["Lewis Hall", "England", 2004, "LB", "Newcastle United", "Premier League", 80, 87, 46, 75, "Left", "Playmaking Left-Back", "Professional", "England Senior Cap • Newcastle Breakthrough", 179, 5],
  ["Micky van de Ven", "Netherlands", 2001, "CB", "Tottenham Hotspur", "Premier League", 84, 88, 68, 120, "Left", "Fastest Recovery CB in Europe", "Professional", "Spurs Player of the Season • Netherlands Starter", 193, 4],
  ["Cristian Romero", "Argentina", 1998, "CB", "Tottenham Hotspur", "Premier League", 86, 87, 68, 175, "Right", "Aggressive World Cup Stopper", "Temperamental", "World Cup & 2x Copa América Winner", 185, 3],
  ["Dejan Kulusevski", "Sweden", 2000, "CAM", "Tottenham Hotspur", "Premier League", 84, 86, 65, 135, "Left", "Relentless Ball-Carrying Hybrid", "Professional", "Sweden Star • Premier League Chance Creator", 186, 4],
  ["Morgan Rogers", "England", 2002, "CAM", "Aston Villa", "Premier League", 82, 88, 58, 95, "Right", "Powerful Ball-Carrying #10", "Ambitious", "UCL Breakthrough • England Senior International", 187, 5],
  ["Ollie Watkins", "England", 1995, "ST", "Aston Villa", "Premier League", 84, 84, 52, 145, "Right", "Channel-Stretching Striker", "Professional", "Euro 2024 Semi-Final Hero • Premier League Top Scorer", 180, 3],
  ["Emiliano Martínez", "Argentina", 1992, "GK", "Aston Villa", "Premier League", 87, 87, 30, 165, "Right", "Penalty-Saving Showstopper", "Showboat", "2x Yashin Trophy • World Cup Champion", 195, 3],
  ["Youri Tielemans", "Belgium", 1997, "CM", "Aston Villa", "Premier League", 83, 84, 42, 135, "Right", "Long-Range Tempo Controller", "Professional", "Aston Villa Midfield Maestro", 177, 3],
  ["Eberechi Eze", "England", 1998, "CAM", "Crystal Palace", "Premier League", 83, 85, 58, 115, "Right", "Gliding Street Playmaker", "Showboat", "FA Cup Winner • England International", 178, 3],
  ["Adam Wharton", "England", 2004, "CDM", "Crystal Palace", "Premier League", 81, 89, 54, 72, "Left", "One-Touch Progressive Regista", "Professional", "Euro 2024 Squad • Premier League Passing Phenom", 182, 5],
  ["Marc Guéhi", "England", 2000, "CB", "Crystal Palace", "Premier League", 84, 86, 62, 125, "Right", "Composed Aerial & Ground CB", "Leader", "Euro 2024 Starting CB • England Leader", 182, 2],
  ["Matheus Cunha", "Brazil", 1999, "CF", "Wolverhampton Wanderers", "Premier League", 83, 85, 60, 125, "Right", "Maverick Ball-Carrying Forward", "Maverick", "Premier League Talisman • Brazil International", 183, 4],
  ["Bryan Mbeumo", "Cameroon", 1999, "RW", "Brentford", "Premier League", 83, 85, 58, 105, "Left", "Clinical Inverted Forward", "Professional", "20-Goal Premier League Forward", 171, 3],
  ["Antoine Semenyo", "Ghana", 2000, "RW", "AFC Bournemouth", "Premier League", 81, 85, 48, 82, "Both", "Two-Footed Power Winger", "Ambitious", "Premier League Explosive Wide Threat", 185, 4],
  ["Dean Huijsen", "Spain", 2005, "CB", "Real Madrid", "La Liga", 82, 90, 62, 110, "Both", "Two-Footed Ball-Playing Giant", "Professional", "2026 World Cup Squad • Real Madrid Defensive Jewel", 197, 5],
  ["Murillo", "Brazil", 2002, "CB", "Nottingham Forest", "Premier League", 82, 87, 54, 88, "Left", "Front-Foot Ball-Carrying CB", "Leader", "Premier League Breakthrough Defender • Brazil Call-Up", 184, 4],
  ["Morgan Gibbs-White", "England", 2000, "CAM", "Nottingham Forest", "Premier League", 82, 85, 52, 95, "Right", "Relentless Creative Captain", "Leader", "England Senior Cap • Forest Playmaker", 178, 3],
  ["Kaoru Mitoma", "Japan", 1997, "LW", "Brighton & Hove Albion", "Premier League", 83, 84, 48, 95, "Right", "Academic 1v1 Dribble Master", "Professional", "Japan Star • Premier League Wing Magician", 178, 3],
  ["João Pedro", "Brazil", 2001, "CF", "Brighton & Hove Albion", "Premier League", 82, 86, 54, 92, "Right", "Penalty-Box Link-Up Forward", "Ambitious", "Brazil International • Brighton Attacking Hub", 182, 4],
  ["Liam Delap", "England", 2003, "ST", "Ipswich Town", "Championship", 78, 86, 36, 48, "Right", "Bulldozing Channel Striker", "Ambitious", "Premier League Breakout #9 • England U21", 186, 4],
  ["Jarrad Branthwaite", "England", 2002, "CB", "Everton", "Premier League", 82, 87, 56, 95, "Left", "Towering Two-Footed Stopper", "Professional", "England Senior Cap • Premier League Aerial Wall", 195, 4],
  ["Antonee Robinson", "USA", 1997, "LB", "Fulham", "Premier League", 82, 83, 40, 88, "Left", "Supersonic Overlapping Fullback", "Professional", "Premier League Assist-Leading LB • USMNT Star", 183, 3],

  // --- LA LIGA ---
  ["Federico Valverde", "Uruguay", 1998, "CM", "Real Madrid", "La Liga", 89, 90, 125, 250, "Right", "Supersonic Box-to-Box Engine", "Leader", "2x UCL Winner • Real Madrid Ironman", 182, 4],
  ["Eduardo Camavinga", "France", 2002, "CM", "Real Madrid", "La Liga", 85, 90, 88, 175, "Left", "Press-Breaking Dynamic Pivot", "Professional", "2x UCL Winner • France Core Midfielder", 182, 4],
  ["Aurélien Tchouaméni", "France", 2000, "CDM", "Real Madrid", "La Liga", 85, 88, 82, 185, "Right", "Aerial Screening Enforcer", "Professional", "UCL & La Liga Winner • France Starter", 188, 4],
  ["Rodrygo", "Brazil", 2001, "RW", "Real Madrid", "La Liga", 86, 89, 100, 210, "Right", "Clutch Big-Game Forward", "Professional", "2x UCL Winner • Brazil Talisman", 174, 4],
  ["Arda Güler", "Turkey", 2005, "CAM", "Real Madrid", "La Liga", 83, 91, 68, 115, "Left", "Velvet-Footed Genius Creator", "Ambitious", "Euro 2024 Wonder-Goal • Real Madrid Rising Star", 175, 5],
  ["Raúl Asencio", "Spain", 2003, "CB", "Real Madrid", "La Liga", 80, 86, 40, 75, "Right", "Rapid Front-Foot Stopper", "Leader", "La Fábrica Breakthrough • Spain Senior Call-Up", 184, 5],
  ["Thibaut Courtois", "Belgium", 1992, "GK", "Real Madrid", "La Liga", 89, 89, 28, 250, "Left", "Commanding Shot-Stopping Wall", "Leader", "2x UCL Champion • Yashin Trophy Winner", 200, 2],
  ["Pedri", "Spain", 2002, "CM", "Barcelona", "La Liga", 90, 93, 130, 210, "Right", "Iniesta-Mold Tempo Magician", "Professional", "2026 World Cup & 2025/26 La Liga Champion", 174, 5],
  ["Gavi", "Spain", 2004, "CM", "Barcelona", "La Liga", 85, 91, 88, 150, "Right", "Ferocious Pressing Warrior", "Leader", "Golden Boy • 2025/26 La Liga Champion", 173, 5],
  ["Pau Cubarsí", "Spain", 2007, "CB", "Barcelona", "La Liga", 84, 92, 78, 95, "Right", "Line-Breaking Defensive Prodigy", "Professional", "2026 World Cup & La Liga Champion at 19", 184, 5],
  ["Raphinha", "Brazil", 1996, "LW", "Barcelona", "La Liga", 88, 88, 86, 220, "Left", "Relentless Pressing Match-Winner", "Leader", "2025/26 La Liga Champion • Ballon d'Or Top-5", 176, 3],
  ["Dani Olmo", "Spain", 1998, "CAM", "Barcelona", "La Liga", 86, 87, 68, 175, "Right", "Pocket-Space Technical Assassin", "Professional", "2026 World Cup & Euro 2024 Champion", 179, 4],
  ["Alejandro Balde", "Spain", 2003, "LB", "Barcelona", "La Liga", 83, 88, 62, 115, "Left", "Jet-Heeled Overlapping Fullback", "Ambitious", "2025/26 La Liga Champion", 175, 4],
  ["Jules Koundé", "France", 1998, "RB", "Barcelona", "La Liga", 86, 87, 68, 175, "Right", "Lockdown Inverted Right-Back", "Professional", "2025/26 La Liga Champion • France Starter", 180, 4],
  ["Fermín López", "Spain", 2003, "CAM", "Barcelona", "La Liga", 81, 86, 48, 82, "Right", "Box-Crashing Energetic #10", "Ambitious", "Olympic Gold MVP • 2025/26 La Liga Champion", 174, 5],
  ["Joan García", "Spain", 2001, "GK", "Barcelona", "La Liga", 83, 88, 42, 95, "Right", "Reflex-Master Sweeper Keeper", "Professional", "La Liga Save-Percentage Leader • Olympic Gold", 191, 5],
  ["Julián Álvarez", "Argentina", 2000, "ST", "Atlético Madrid", "La Liga", 87, 90, 96, 200, "Right", "Relentless Pressing Complete #9", "Professional", "World Cup & Treble Winner • Atlético Talisman", 170, 5],
  ["Pablo Barrios", "Spain", 2003, "CM", "Atlético Madrid", "La Liga", 81, 88, 52, 78, "Right", "Dynamic Press-Resistant Interior", "Professional", "Olympic Gold • Atlético Midfield Future", 181, 5],
  ["Giuliano Simeone", "Argentina", 2002, "RW", "Atlético Madrid", "La Liga", 79, 85, 34, 62, "Right", "Relentless Pressing Wing-Runner", "Leader", "Argentina Senior Cap • Atlético Cult Hero", 173, 4],
  ["Álex Baena", "Spain", 2001, "CAM", "Atlético Madrid", "La Liga", 84, 87, 58, 115, "Right", "Set-Piece Assist Machine", "Ambitious", "La Liga Assist King • Euro 2024 Winner", 174, 5],
  ["Nico Williams", "Spain", 2002, "LW", "Athletic Club", "La Liga", 86, 90, 82, 165, "Right", "Two-Footed Electric Touchline Star", "Ambitious", "2026 World Cup & Euro 2024 Champion", 181, 4],
  ["Oihan Sancet", "Spain", 2000, "CAM", "Athletic Club", "La Liga", 83, 86, 54, 95, "Right", "Towering Goalscoring #10", "Loyalist", "Copa del Rey Winner • La Liga Top Midfield Scorer", 188, 5],
  ["Mikel Jauregizar", "Spain", 2003, "CM", "Athletic Club", "La Liga", 78, 85, 28, 38, "Right", "Tenacious Basque Pressing Pivot", "Loyalist", "Athletic Club Breakthrough Starter", 177, 4],
  ["Takefusa Kubo", "Japan", 2001, "RW", "Real Sociedad", "La Liga", 83, 87, 54, 95, "Left", "Low-Gravity Cut-Inside Creator", "Ambitious", "Japan Star • La Liga Dribble Leader", 173, 4],
  ["Johnny Cardoso", "USA", 2001, "CDM", "Real Betis", "La Liga", 80, 85, 34, 58, "Right", "Ball-Winning Aerial Pivot", "Professional", "La Liga Intercept Leader • USMNT Anchor", 186, 4],
  ["Isco", "Spain", 1992, "CAM", "Real Betis", "La Liga", 84, 84, 16, 110, "Right", "Silky Street Maestro", "Leader", "5x UCL Winner • Betis Renaissance Captain", 176, 2],
  ["Cristhian Mosquera", "Spain", 2004, "CB", "Valencia", "La Liga", 80, 87, 40, 52, "Right", "Rapid Recovery Center-Back", "Professional", "Olympic Gold • La Liga Teenage Ironman", 191, 4],
  ["Alberto Moleiro", "Spain", 2003, "CAM", "Villarreal", "La Liga", 79, 86, 32, 48, "Right", "Elusive Canary Islands Creator", "Ambitious", "Spain U21 Talisman • La Liga Technician", 171, 4],

  // --- SERIE A ---
  ["Lautaro Martínez", "Argentina", 1997, "ST", "Inter Milan", "Serie A", 89, 89, 102, 240, "Right", "Clinical Pressing Captain", "Leader", "2025/26 Serie A Champion • Copa América Golden Boot", 174, 4],
  ["Nicolò Barella", "Italy", 1997, "CM", "Inter Milan", "Serie A", 88, 88, 84, 185, "Right", "Relentless Box-to-Box Maestro", "Leader", "2025/26 Serie A Champion • Euro 2020 Winner", 175, 4],
  ["Alessandro Bastoni", "Italy", 1999, "CB", "Inter Milan", "Serie A", 88, 89, 86, 175, "Left", "Playmaking Left Center-Back", "Professional", "2025/26 Serie A Champion • Best Defender in Italy", 190, 4],
  ["Federico Dimarco", "Italy", 1997, "LB", "Inter Milan", "Serie A", 86, 86, 62, 135, "Left", "Whipped-Cross Wingback", "Loyalist", "2025/26 Serie A Champion • Italy Starter", 175, 4],
  ["Marcus Thuram", "France", 1997, "ST", "Inter Milan", "Serie A", 85, 86, 72, 165, "Right", "Powerful Link-Up Forward", "Ambitious", "2025/26 Serie A Champion", 192, 4],
  ["Yann Bisseck", "Germany", 2000, "CB", "Inter Milan", "Serie A", 81, 86, 40, 72, "Right", "Towering Overlapping Center-Back", "Ambitious", "2025/26 Serie A Champion • Germany Senior Cap", 196, 4],
  ["Rafael Leão", "Portugal", 1999, "LW", "AC Milan", "Serie A", 86, 88, 84, 175, "Right", "Explosive Gliding Wide Forward", "Showboat", "Serie A MVP • Portugal Attacking Spark", 188, 3],
  ["Tijjani Reijnders", "Netherlands", 1998, "CM", "Manchester City", "Premier League", 86, 87, 74, 165, "Right", "Gliding Ball-Carrying Mezzala", "Professional", "Serie A Best Midfielder • Netherlands Star", 185, 5],
  ["Christian Pulisic", "USA", 1998, "RW", "AC Milan", "Serie A", 85, 86, 62, 135, "Right", "Clutch Direct Playmaker", "Professional", "Captain America • AC Milan Top Contributor", 178, 3],
  ["Kenan Yıldız", "Turkey", 2005, "LW", "Juventus", "Serie A", 83, 91, 74, 105, "Both", "Juventus #10 Technical Prodigy", "Ambitious", "Juventus Talisman • Turkey Star", 185, 5],
  ["Andrea Cambiaso", "Italy", 2000, "LB", "Juventus", "Serie A", 83, 86, 52, 95, "Both", "Two-Footed Inverted Fullback", "Professional", "Italy Versatile Wingback", 182, 4],
  ["Khéphren Thuram", "France", 2001, "CM", "Juventus", "Serie A", 82, 87, 48, 95, "Right", "Ball-Carrying Midfield Giant", "Professional", "Juventus Midfield Powerhouse", 192, 4],
  ["Gleison Bremer", "Brazil", 1997, "CB", "Juventus", "Serie A", 86, 86, 58, 160, "Right", "Physical Man-Marking Wall", "Leader", "Serie A Best Defender Winner", 188, 4],
  ["Scott McTominay", "Scotland", 1996, "CM", "Napoli", "Serie A", 84, 84, 48, 115, "Right", "Late-Arriving Aerial Midfielder", "Leader", "Serie A MVP Contender • Napoli Cult Hero", 193, 4],
  ["Alessandro Buongiorno", "Italy", 1999, "CB", "Napoli", "Serie A", 84, 86, 52, 95, "Left", "Classic Italian Left Stopper", "Leader", "Italy Starting CB • Napoli Defensive Rock", 194, 4],
  ["Ademola Lookman", "Nigeria", 1997, "LW", "Atalanta", "Serie A", 85, 86, 64, 115, "Right", "Explosive Cut-Inside Finisher", "Ambitious", "African Footballer of the Year • UEL Final Hat-Trick", 174, 3],
  ["Éderson", "Brazil", 1999, "CM", "Atalanta", "Serie A", 84, 86, 58, 95, "Right", "Relentless Pressing Dynamo", "Professional", "UEL Champion • Brazil International", 183, 3],
  ["Mateo Retegui", "Italy", 1999, "ST", "Atalanta", "Serie A", 83, 85, 52, 95, "Right", "Clinical Box-Finisher #9", "Professional", "Serie A Capocannoniere • Italy #9", 186, 4],
  ["Giorgio Scalvini", "Italy", 2003, "CB", "Atalanta", "Serie A", 81, 88, 48, 72, "Right", "Tall Proactive Ball-Player", "Professional", "Golden Boy Italian Winner • Atalanta Jewel", 194, 4],
  ["Santiago Castro", "Argentina", 2004, "ST", "Bologna", "Serie A", 78, 86, 32, 42, "Right", "Tenacious Lautaro-Mold Striker", "Ambitious", "Coppa Italia Winner • Argentina Call-Up", 179, 4],
  ["Moise Kean", "Italy", 2000, "ST", "Fiorentina", "Serie A", 82, 85, 48, 92, "Right", "Explosive Vertical Striker", "Ambitious", "Serie A 20-Goal Renaissance • Italy Recall", 183, 4],
  ["Manu Koné", "France", 2001, "CM", "AS Roma", "Serie A", 82, 86, 46, 88, "Right", "Press-Breaking Ball-Winner", "Professional", "France Senior Starter • Roma Engine", 185, 4],
  ["Mile Svilar", "Serbia", 1999, "GK", "AS Roma", "Serie A", 83, 86, 34, 72, "Right", "Elite Shot-Stopping Sweeper", "Professional", "Serie A Best Goalkeeper Award", 189, 4],

  // --- BUNDESLIGA ---
  ["Jamal Musiala", "Germany", 2003, "CAM", "Bayern Munich", "Bundesliga", 90, 94, 145, 290, "Right", "Bambi Tight-Space Dribbler", "Professional", "2025/26 Bundesliga Champion • Germany #10", 184, 5],
  ["Michael Olise", "France", 2001, "RW", "Bayern Munich", "Bundesliga", 87, 90, 96, 200, "Left", "Silky Set-Piece Right-Winger", "Enigma", "2025/26 Bundesliga Champion & Assist Leader", 184, 5],
  ["Joshua Kimmich", "Germany", 1995, "CDM", "Bayern Munich", "Bundesliga", 88, 88, 52, 280, "Right", "Relentless Playmaking Captain", "Leader", "Germany Captain • 2025/26 Bundesliga Champion", 177, 4],
  ["Alphonso Davies", "Canada", 2000, "LB", "Bayern Munich", "Bundesliga", 85, 87, 64, 210, "Left", "Jet-Powered Recovery Wingback", "Ambitious", "Canada Captain • 2025/26 Bundesliga Champion", 183, 4],
  ["Aleksandar Pavlović", "Germany", 2004, "CDM", "Bayern Munich", "Bundesliga", 82, 89, 58, 95, "Both", "Composed Two-Footed Regista", "Professional", "2025/26 Bundesliga Champion • Germany Midfield Future", 188, 5],
  ["Dayot Upamecano", "France", 1998, "CB", "Bayern Munich", "Bundesliga", 85, 86, 56, 175, "Right", "Front-Foot Physical Sweeper", "Professional", "2025/26 Bundesliga Champion • France Starter", 186, 3],
  ["Florian Wirtz", "Germany", 2003, "CAM", "Liverpool", "Premier League", 90, 94, 148, 260, "Right", "Generational Pocket Maestro", "Professional", "2x Bundesliga Player of the Season • Blockbuster Move", 177, 5],
  ["Jeremie Frimpong", "Netherlands", 2000, "RB", "Liverpool", "Premier League", 85, 87, 64, 160, "Right", "Blistering Attacking Wingback", "Ambitious", "Unbeaten Bundesliga Champion • Premier League Arrival", 172, 5],
  ["Piero Hincapié", "Ecuador", 2002, "CB", "Bayer Leverkusen", "Bundesliga", 83, 87, 54, 95, "Left", "Versatile Aggressive Left CB", "Leader", "Unbeaten Bundesliga Winner • Ecuador Leader", 184, 4],
  ["Edmond Tapsoba", "Burkina Faso", 1999, "CB", "Bayer Leverkusen", "Bundesliga", 83, 85, 48, 95, "Right", "Calm Line-Breaking Center-Back", "Professional", "Bundesliga Champion • African Elite Defender", 194, 4],
  ["Alejandro Grimaldo", "Spain", 1995, "LB", "Bayer Leverkusen", "Bundesliga", 85, 85, 42, 130, "Left", "Free-Kick Wingback Architect", "Professional", "Euro 2024 & Bundesliga Champion", 171, 3],
  ["Benjamin Šeško", "Slovenia", 2003, "ST", "RB Leipzig", "Bundesliga", 84, 90, 78, 125, "Right", "Athletic Rocket-Shot #9", "Ambitious", "Bundesliga Aerial & Pace Striker Phenomenon", 195, 4],
  ["Xavi Simons", "Netherlands", 2003, "CAM", "RB Leipzig", "Bundesliga", 85, 90, 82, 145, "Right", "Electric Creative Pocket Star", "Ambitious", "Netherlands Star • Bundesliga Assist Force", 179, 4],
  ["Castello Lukeba", "France", 2002, "CB", "RB Leipzig", "Bundesliga", 82, 88, 56, 88, "Left", "Agile Left-Footed Stopper", "Professional", "Olympic Silver • Bundesliga Standout CB", 184, 5],
  ["Loïs Openda", "Belgium", 2000, "ST", "RB Leipzig", "Bundesliga", 83, 86, 62, 120, "Right", "Counter-Attacking Speed #9", "Ambitious", "20+ Goal Bundesliga Striker", 177, 4],
  ["Serhou Guirassy", "Guinea", 1996, "ST", "Borussia Dortmund", "Bundesliga", 85, 85, 52, 145, "Right", "Clinical Complete Box Striker", "Professional", "UCL Top Scorer Contender • Dortmund #9", 187, 3],
  ["Nico Schlotterbeck", "Germany", 1999, "CB", "Borussia Dortmund", "Bundesliga", 85, 87, 56, 135, "Left", "Diagonal-Passing Left Stopper", "Leader", "UCL Finalist • Germany Starting CB", 191, 3],
  ["Jamie Gittens", "England", 2004, "LW", "Chelsea", "Premier League", 81, 88, 58, 105, "Right", "Explosive Cut-Inside Winger", "Ambitious", "Bundesliga Breakout Dribbler • Premier League Return", 175, 6],
  ["Karim Adeyemi", "Germany", 2002, "RW", "Borussia Dortmund", "Bundesliga", 81, 85, 46, 105, "Left", "Track-Star Counter Winger", "Maverick", "UCL Finalist • Bundesliga Pace Leader", 180, 3],
  ["Angelo Stiller", "Germany", 2001, "CDM", "VfB Stuttgart", "Bundesliga", 83, 87, 52, 82, "Left", "Kroos-Mold Deep Playmaker", "Professional", "Germany Senior Cap • Bundesliga Passing Leader", 183, 4],
  ["Nick Woltemade", "Germany", 2002, "ST", "VfB Stuttgart", "Bundesliga", 80, 86, 38, 58, "Right", "Two-Metre Technical Dribbler", "Showboat", "DFB-Pokal Hero • Germany Senior Call-Up", 198, 4],
  ["Hugo Ekitike", "France", 2002, "ST", "Eintracht Frankfurt", "Bundesliga", 82, 87, 58, 95, "Right", "Fluid Link-Up Striker", "Ambitious", "Bundesliga Breakthrough #9", 190, 4],
  ["Hugo Larsson", "Sweden", 2004, "CM", "Eintracht Frankfurt", "Bundesliga", 80, 88, 46, 62, "Right", "Composed Box-to-Box Controller", "Professional", "Sweden Regular • Bundesliga Elite Young CM", 187, 5],
  ["Nathaniel Brown", "Germany", 2003, "LB", "Eintracht Frankfurt", "Bundesliga", 78, 85, 28, 38, "Left", "Dynamic Overlapping Wingback", "Professional", "Bundesliga Rookie of the Month • Germany U21", 176, 5],

  // --- LIGUE 1 ---
  ["Vitinha", "Portugal", 2000, "CM", "Paris Saint-Germain", "Ligue 1", 89, 91, 105, 195, "Right", "Master Tempo Orchestrator", "Leader", "2025/26 UCL Champion • Ballon d'Or Top-5", 172, 4],
  ["Achraf Hakimi", "Morocco", 1998, "RB", "Paris Saint-Germain", "Ligue 1", 88, 88, 82, 220, "Right", "Supersonic Two-Way Right-Back", "Leader", "2025/26 UCL Champion • Morocco Captain", 181, 4],
  ["Nuno Mendes", "Portugal", 2002, "LB", "Paris Saint-Germain", "Ligue 1", 86, 90, 78, 165, "Left", "Lockdown Jet Wingback", "Professional", "2025/26 UCL Champion • Best LB in Europe", 180, 5],
  ["Willian Pacho", "Ecuador", 2001, "CB", "Paris Saint-Germain", "Ligue 1", 84, 88, 62, 130, "Left", "Calm Left-Footed Recovery Wall", "Professional", "2025/26 UCL Champion • Ecuador Pillar", 187, 5],
  ["Bradley Barcola", "France", 2002, "LW", "Paris Saint-Germain", "Ligue 1", 85, 90, 82, 155, "Right", "Gliding Direct Wide Forward", "Ambitious", "2025/26 UCL Champion • Ligue 1 Top Scorer", 186, 4],
  ["Khvicha Kvaratskhelia", "Georgia", 2001, "LW", "Paris Saint-Germain", "Ligue 1", 88, 90, 96, 210, "Both", "Kvaradona Two-Footed Magician", "Showboat", "2025/26 UCL Champion • Serie A & Ligue 1 Winner", 183, 5],
  ["Warren Zaïre-Emery", "France", 2006, "CM", "Paris Saint-Germain", "Ligue 1", 84, 91, 76, 135, "Right", "Complete Teenage Midfield Engine", "Leader", "2025/26 UCL Champion • France Regular", 178, 5],
  ["Rayan Cherki", "France", 2003, "CAM", "Manchester City", "Premier League", 83, 89, 58, 125, "Both", "Ambidextrous Street Virtuoso", "Showboat", "Ligue 1 Assist Leader • Premier League Creator", 177, 5],
  ["Maghnes Akliouche", "France", 2002, "RW", "AS Monaco", "Ligue 1", 81, 87, 48, 68, "Left", "Left-Footed Half-Space Playmaker", "Professional", "Olympic Silver • UCL Breakout Star", 183, 4],
  ["Mika Biereth", "Denmark", 2003, "ST", "AS Monaco", "Ligue 1", 80, 86, 38, 56, "Right", "Clinical Hat-Trick Poacher", "Ambitious", "Ligue 1 Sensation • Denmark Senior Cap", 187, 4],
  ["Mason Greenwood", "England", 2001, "RW", "Olympique de Marseille", "Ligue 1", 83, 86, 52, 115, "Both", "Two-Footed Lethal Finisher", "Enigma", "Ligue 1 Golden Boot Contender", 181, 4],
  ["Lucas Chevalier", "France", 2001, "GK", "Lille", "Ligue 1", 83, 88, 42, 62, "Right", "Shot-Stopping Reflex Specialist", "Professional", "Ligue 1 Goalkeeper of the Year • France Squad", 189, 3],
  ["Andrey Santos", "Brazil", 2004, "CM", "Chelsea", "Premier League", 81, 88, 48, 78, "Right", "Goal-Scoring Box-to-Box #8", "Leader", "Ligue 1 Breakthrough Loanee • Brazil International", 180, 5],
  ["Emanuel Emegha", "Netherlands", 2003, "ST", "RC Strasbourg", "Ligue 1", 79, 86, 34, 42, "Right", "Jet-Powered Tall Striker", "Ambitious", "Ligue 1 Breakout Captain • Netherlands U21", 195, 4],
  ["Malick Fofana", "Belgium", 2005, "LW", "Olympique Lyonnais", "Ligue 1", 78, 88, 36, 44, "Right", "Electric Direct Touchline Winger", "Ambitious", "Belgium Senior Cap • UEL Breakthrough Star", 169, 4],
];

// ============================================================================
// 3. TIER-2 EUROPEAN & GLOBAL LEAGUE STARS (SEPTEMBER 2026) (75+ PLAYERS)
// ============================================================================
const TIER_2_GLOBAL_2026_TUPLES: CompactPlayerTuple[] = [
  // --- LIGA PORTUGAL & EREDIVISIE ---
  ["Viktor Gyökeres", "Sweden", 1998, "ST", "Arsenal", "Premier League", 87, 88, 92, 210, "Right", "Unstoppable Power-House #9", "Ambitious", "2025/26 Premier League Champion • Europe's Scoring Machine", 189, 5],
  ["Morten Hjulmand", "Denmark", 1999, "CDM", "Sporting CP", "Liga Portugal", 83, 86, 50, 72, "Right", "Commanding Midfield Captain", "Leader", "Sporting CP Captain • Denmark Pillar", 185, 4],
  ["Francisco Trincão", "Portugal", 1999, "RW", "Sporting CP", "Liga Portugal", 82, 84, 40, 68, "Left", "Creative Inverted Winger", "Professional", "Liga Portugal Champion & Top Assister", 184, 3],
  ["Álvaro Carreras", "Spain", 2003, "LB", "Real Madrid", "La Liga", 82, 87, 52, 95, "Left", "Relentless Attacking Fullback", "Ambitious", "Benfica Standout • Real Madrid Arrival", 186, 5],
  ["António Silva", "Portugal", 2003, "CB", "Benfica", "Liga Portugal", 81, 88, 44, 58, "Right", "Composed Front-Foot Stopper", "Leader", "Portugal International • Benfica Academy Jewel", 187, 3],
  ["Tomás Araújo", "Portugal", 2002, "CB", "Benfica", "Liga Portugal", 80, 86, 36, 48, "Right", "Rapid Ball-Playing Center-Back", "Professional", "Portugal Senior Cap • Benfica Defensive Star", 187, 4],
  ["Vangelis Pavlidis", "Greece", 1998, "ST", "Benfica", "Liga Portugal", 81, 82, 34, 65, "Right", "Complete Link-Up Goalscorer", "Professional", "UCL Hat-Trick Hero • Greece #9", 186, 4],
  ["Diogo Costa", "Portugal", 1999, "GK", "FC Porto", "Liga Portugal", 86, 89, 52, 95, "Right", "Penalty-Saving Sweeper-Keeper", "Leader", "Euro 2024 Shootout Record • Portugal #1", 186, 3],
  ["Alan Varela", "Argentina", 2001, "CDM", "FC Porto", "Liga Portugal", 81, 86, 40, 52, "Right", "Tenacious Deep-Lying Anchor", "Leader", "FC Porto Midfield General", 177, 4],
  ["Malik Tillman", "USA", 2002, "CAM", "PSV Eindhoven", "Eredivisie", 82, 87, 42, 62, "Right", "Tall Two-Way Creative #10", "Ambitious", "Eredivisie Champion • USMNT Key Creator", 187, 4],
  ["Johan Bakayoko", "Belgium", 2003, "RW", "PSV Eindhoven", "Eredivisie", 80, 87, 42, 56, "Left", "Cut-Inside Power Winger", "Ambitious", "Eredivisie Champion • Belgium International", 179, 3],
  ["Joey Veerman", "Netherlands", 1998, "CM", "PSV Eindhoven", "Eredivisie", 81, 82, 32, 58, "Right", "Long-Range Pass Architect", "Professional", "Eredivisie Chance Creation Leader", 185, 3],
  ["Quinten Timber", "Netherlands", 2001, "CM", "Feyenoord", "Eredivisie", 81, 85, 38, 52, "Right", "Dynamic Box-to-Box Captain", "Leader", "Feyenoord Captain • Netherlands International", 179, 3],
  ["Igor Paixão", "Brazil", 2000, "LW", "Feyenoord", "Eredivisie", 80, 84, 34, 46, "Right", "Explosive Cut-Inside Winger", "Ambitious", "UCL Knockout Match-Winner • Eredivisie Star", 168, 4],
  ["Kenneth Taylor", "Netherlands", 2002, "CM", "Ajax", "Eredivisie", 79, 84, 28, 42, "Left", "Late-Arriving Interior", "Professional", "Ajax Midfield Engine • Netherlands Cap", 182, 3],
  ["Mika Godts", "Belgium", 2005, "LW", "Ajax", "Eredivisie", 76, 86, 22, 22, "Right", "Flamboyant 1v1 Winger", "Showboat", "Ajax Breakthrough Starter • Belgium U21", 176, 4],
  ["Troy Parrott", "Ireland", 2002, "ST", "AZ Alkmaar", "Eredivisie", 77, 83, 18, 26, "Right", "Mobile Pressing Striker", "Professional", "Eredivisie 20-Goal Breakthrough", 185, 4],
  ["Sem Steijn", "Netherlands", 2001, "CAM", "Feyenoord", "Eredivisie", 80, 84, 28, 42, "Right", "Lethal Shadow Striker", "Professional", "Eredivisie Top Scorer • Feyenoord Signing", 173, 4],

  // --- BELGIUM, SCOTLAND, TURKEY, AUSTRIA, GREECE, CROATIA ---
  ["Ardon Jashari", "Switzerland", 2002, "CDM", "Club Brugge", "Belgian Pro League", 80, 87, 34, 38, "Left", "Press-Resistant Tactical Anchor", "Leader", "Belgian Pro League Player of the Year • UCL Standout", 181, 4],
  ["Joel Ordóñez", "Ecuador", 2004, "CB", "Club Brugge", "Belgian Pro League", 79, 87, 32, 32, "Right", "Dominant Aerial & Recovery CB", "Professional", "UCL Knockout Rock • Ecuador Starter", 188, 4],
  ["Christos Tzolis", "Greece", 2002, "LW", "Club Brugge", "Belgian Pro League", 80, 85, 30, 42, "Right", "Clinical Inverted Forward", "Ambitious", "2. Bundesliga Golden Boot • UCL Threat", 179, 4],
  ["Nicolas Raskin", "Belgium", 2001, "CM", "Rangers", "Scottish Premiership", 77, 83, 18, 32, "Right", "Tenacious Ball-Winning Engine", "Leader", "Belgium Senior Cap • Rangers Midfield Heart", 179, 3],
  ["Arne Engels", "Belgium", 2003, "CM", "Celtic", "Scottish Premiership", 78, 85, 24, 38, "Right", "Set-Piece Box-to-Box #8", "Professional", "Celtic Record Signing • Belgium International", 185, 4],
  ["Daizen Maeda", "Japan", 1997, "LW", "Celtic", "Scottish Premiership", 80, 80, 22, 42, "Right", "Relentless Pressing Machine", "Professional", "Scottish Premiership Player of the Year", 173, 3],
  ["Barış Alper Yılmaz", "Turkey", 2000, "RW", "Galatasaray", "Turkish Süper Lig", 80, 84, 28, 52, "Right", "Explosive Two-Way Power Winger", "Leader", "Süper Lig Champion • Euro 2024 Standout", 186, 4],
  ["Yunus Akgün", "Turkey", 2000, "RW", "Galatasaray", "Turkish Süper Lig", 79, 84, 24, 44, "Left", "Creative Left-Footed Dribbler", "Ambitious", "Süper Lig & UEL Breakout Star", 173, 4],
  ["Yusuf Akçiçek", "Turkey", 2006, "CB", "Fenerbahçe", "Turkish Süper Lig", 74, 86, 16, 18, "Left", "Tall Ball-Playing Left CB", "Professional", "Mourinho-Backed Teenage Starter • Turkey Cap", 193, 4],
  ["Oscar Gloukh", "Israel", 2004, "CAM", "RB Salzburg", "Austrian Bundesliga", 79, 87, 30, 36, "Right", "Compact Creative Playmaker", "Ambitious", "Austrian Bundesliga Assist Leader • UCL Regular", 170, 3],
  ["Martin Baturina", "Croatia", 2003, "CAM", "Dinamo Zagreb", "Croatian HNL", 80, 88, 32, 34, "Right", "Modrić-Heir Playmaker", "Professional", "Croatian League MVP • Croatia Senior Starter", 172, 4],
  ["Georgiy Sudakov", "Ukraine", 2002, "CAM", "Shakhtar Donetsk", "Ukrainian Premier League", 81, 87, 38, 48, "Right", "Progressive Half-Space Creator", "Ambitious", "Ukrainian Footballer of the Year • UCL Regular", 177, 4],

  // --- AMERICAS, ASIA & SAUDI PRO LEAGUE ---
  ["Richard Ríos", "Colombia", 2000, "CM", "Palmeiras", "Brasileirão", 80, 84, 26, 36, "Right", "Futsal-Skill Box-to-Box Engine", "Showboat", "Copa América Best XI • Brasileirão Star", 187, 4],
  ["Luiz Henrique", "Brazil", 2001, "RW", "Zenit", "Russian Premier League", 81, 85, 34, 65, "Left", "Explosive Flair Winger", "Showboat", "Copa Libertadores MVP & Champion • Brazil Cap", 182, 4],
  ["Thiago Almada", "Argentina", 2001, "CAM", "Olympique Lyonnais", "Ligue 1", 81, 86, 36, 62, "Right", "Dead-Ball Playmaking Spark", "Ambitious", "World Cup & Copa Libertadores Winner", 171, 4],
  ["Igor Jesus", "Brazil", 2001, "ST", "Botafogo", "Brasileirão", 79, 84, 24, 34, "Right", "Aerial Pressing Striker", "Professional", "Copa Libertadores Champion • Brazil #9 Cap", 179, 4],
  ["Kevin Zenón", "Argentina", 2001, "LM", "Boca Juniors", "Argentine Primera", 77, 83, 16, 22, "Left", "Whipped-Cross Left Midfielder", "Professional", "Argentina Olympic Squad • Boca Creative Hub", 177, 4],
  ["Cucho Hernández", "Colombia", 1999, "ST", "Real Betis", "La Liga", 80, 82, 26, 58, "Right", "Explosive Complete Striker", "Ambitious", "MLS Cup MVP • La Liga Return Star", 176, 4],
  ["Riqui Puig", "Spain", 1999, "CM", "LA Galaxy", "MLS", 81, 83, 24, 62, "Right", "Tiki-Taka Ball-Carrying #8", "Showboat", "MLS Cup Champion & Best XI", 169, 3],
  ["Santiago Giménez", "Mexico", 2001, "ST", "AC Milan", "Serie A", 82, 86, 48, 95, "Left", "Lethal Penalty-Box Striker", "Professional", "Eredivisie Star • Mexico #9 at AC Milan", 183, 4],
  ["Alistair Johnston", "Canada", 1998, "RB", "Celtic", "Scottish Premiership", 79, 81, 18, 38, "Right", "Ironman Two-Way Right-Back", "Leader", "Copa América Semi-Finalist • Celtic Star", 180, 4],
  ["Jhon Durán", "Colombia", 2003, "ST", "Al-Nassr", "Saudi Pro League", 82, 89, 58, 280, "Left", "Thunderbolt Chaos Striker", "Temperamental", "Premier League Super-Sub • Blockbuster Move", 185, 5],
  ["Marcos Leonardo", "Brazil", 2003, "ST", "Al-Hilal", "Saudi Pro League", 80, 86, 36, 140, "Right", "Clinical Box Poacher", "Ambitious", "Saudi Pro League Top Scorer Contender", 175, 4],
  ["Gabri Veiga", "Spain", 2002, "CM", "FC Porto", "Liga Portugal", 80, 86, 32, 68, "Right", "Goal-Scoring Interior #8", "Ambitious", "European Returnee • Spain U21 Star", 185, 5],
  ["Ayase Ueda", "Japan", 1998, "ST", "Feyenoord", "Eredivisie", 78, 81, 18, 34, "Right", "Aerial Finishing Striker", "Professional", "Japan First-Choice #9 • UCL Scorer", 182, 3],
  ["Reo Hatate", "Japan", 1997, "CM", "Celtic", "Scottish Premiership", 79, 81, 18, 36, "Right", "Progressive Box-to-Box #8", "Professional", "Scottish Treble Winner • Japan Midfielder", 172, 3],
  ["Lee Kang-in", "South Korea", 2001, "CAM", "Paris Saint-Germain", "Ligue 1", 82, 86, 46, 115, "Left", "Velvet-Left-Foot Creator", "Professional", "2025/26 UCL Champion • South Korea Star", 174, 3],
  ["Kim Min-jae", "South Korea", 1996, "CB", "Bayern Munich", "Bundesliga", 84, 85, 48, 185, "Right", "Aggressive Monster Stopper", "Leader", "2025/26 Bundesliga & Serie A Champion", 190, 3],
  ["Hwang In-beom", "South Korea", 1996, "CM", "Feyenoord", "Eredivisie", 80, 81, 20, 42, "Both", "Two-Footed Pressing Orchestrator", "Leader", "Eredivisie Midfield Star • South Korea Core", 177, 3],
  ["Nestor Araujo-Medina", "Mexico", 2004, "CB", "Monterrey", "Liga MX", 74, 83, 10, 14, "Right", "Aggressive Aerial Stopper", "Leader", "Liga MX Breakthrough Defender", 188, 4],
];

// ============================================================================
// 4. LOWER-DIVISION HIDDEN GEMS & UNREPRESENTED U18 ACADEMY TEENS (85+ PLAYERS)
// Realistic, affordable Local Boutique & National FA License targets!
// ============================================================================
const LOWER_DIV_AND_ACADEMY_GEMS_TUPLES: CompactPlayerTuple[] = [
  // --- EFL CHAMPIONSHIP & LEAGUE ONE HIDDEN GEMS ---
  ["Tom Fellows", "England", 2003, "RW", "West Bromwich Albion", "Championship", 74, 83, 12, 14, "Right", "Whipped-Cross Traditional Winger", "Professional", "Championship Assist Leader • England U21", 180, 3],
  ["Sydie Peck", "England", 2004, "CM", "Sheffield United", "Championship", 72, 82, 8, 9, "Right", "Combative Box-to-Box Terrier", "Leader", "Championship Teenage Starter", 178, 4],
  ["Ollie Arblaster", "England", 2004, "CM", "Sheffield United", "Championship", 74, 84, 13, 12, "Right", "Composed Teenage Captain", "Leader", "Youngest Blades Captain • England U20", 179, 4],
  ["Mateo Joseph", "Spain", 2003, "ST", "Leeds United", "Championship", 74, 84, 12, 16, "Right", "Pressing Channel Forward", "Ambitious", "Spain U21 Goalscorer • Leeds Prospect", 185, 4],
  ["Hayden Hackney", "England", 2002, "CM", "Middlesbrough", "Championship", 76, 84, 16, 18, "Right", "Progressive Ball-Carrying #8", "Professional", "Championship Midfield Standout • England U21", 178, 3],
  ["Ben Doak", "Scotland", 2005, "RW", "Middlesbrough", "Championship", 75, 86, 18, 20, "Right", "Fearless Direct Pace Winger", "Ambitious", "Scotland Senior Starter • Championship Dribbler", 173, 4],
  ["Romain Esse", "England", 2005, "RW", "Crystal Palace", "Premier League", 73, 84, 14, 18, "Left", "Silky Street-Style Winger", "Showboat", "Millwall Gem • Premier League Step-Up", 178, 5],
  ["Josh Sargent", "USA", 2000, "ST", "Norwich City", "Championship", 77, 81, 18, 28, "Right", "Clinical Pressing Target #9", "Professional", "Championship Golden Boot Contender", 185, 3],
  ["Borja Sainz", "Spain", 2001, "LW", "Norwich City", "Championship", 77, 82, 18, 26, "Right", "Curling Cut-Inside Scorer", "Ambitious", "Championship Top Scorer Contender", 174, 2],
  ["Callum Doyle", "England", 2003, "CB", "Norwich City", "Championship", 74, 83, 11, 14, "Left", "Line-Breaking Left-Footed CB", "Professional", "Man City Academy Graduate • England U21", 185, 3],
  ["Louie Barry", "England", 2003, "LW", "Hull City", "Championship", 72, 82, 8, 11, "Right", "Electric Cut-Inside Finisher", "Ambitious", "League One Top Scorer • Aston Villa Graduate", 174, 3],
  ["Richard Kone", "Ivory Coast", 2003, "ST", "Wycombe Wanderers", "EFL League One", 70, 81, 5.5, 4.5, "Right", "Non-League to Pro Power #9", "Ambitious", "EFL League One Player of the Season", 185, 3],
  ["Ethan Galbraith", "Northern Ireland", 2001, "CM", "Leyton Orient", "EFL League One", 70, 79, 4.2, 4.0, "Right", "Technical Tempo Midfielder", "Professional", "League One Team of the Season", 175, 2],
  ["Thelo Aasgaard", "Norway", 2002, "CAM", "Luton Town", "Championship", 73, 82, 9, 12, "Right", "Tall Goal-Scoring #10", "Ambitious", "Norway Senior Cap • Lower-League Jewel", 188, 4],
  ["Charlie Kelman", "USA", 2001, "ST", "Leyton Orient", "EFL League One", 69, 78, 3.8, 4.2, "Right", "Clinical Box Poacher", "Ambitious", "League One Golden Boot Contender", 178, 2],
  ["Kieran Morgan", "England", 2006, "CM", "Queens Park Rangers", "Championship", 68, 82, 4.5, 4.0, "Right", "Composed Teenage Deep Pivot", "Professional", "Championship Debutant at 18", 181, 4],
  ["Jaden Philogene", "England", 2002, "LW", "Ipswich Town", "Championship", 75, 83, 16, 22, "Right", "Rabona Flair Winger", "Showboat", "Championship Highlight-Reel Star", 181, 4],
  ["Mihailo Ivanović", "Serbia", 2004, "ST", "Millwall", "Championship", 73, 83, 10, 11, "Right", "Physical Aerial Striker", "Ambitious", "Serbia Senior Cap • Championship Breakthrough", 191, 4],

  // --- SERIE B, SEGUNDA, 2. BUNDESLIGA & LIGUE 2 HIDDEN GEMS ---
  ["Francesco Pio Esposito", "Italy", 2005, "ST", "Spezia", "Serie B", 75, 86, 16, 14, "Right", "Classic Italian Target #9", "Leader", "Serie B Top Scorer • Inter Academy Gem", 191, 4],
  ["Nicolò Bertola", "Italy", 2003, "CB", "Spezia", "Serie B", 73, 82, 8.5, 9, "Right", "Ball-Playing Set-Piece CB", "Professional", "Serie B Best Defender • Italy U21", 192, 2],
  ["Cristian Shpendi", "Albania", 2003, "ST", "Cesena", "Serie B", 74, 83, 11, 10, "Right", "Relentless Pressing Striker", "Ambitious", "Serie B Scoring Sensation • Albania Prospect", 181, 4],
  ["Matteo Dagasso", "Italy", 2004, "CM", "Pescara", "Serie B", 69, 81, 4.2, 4.5, "Right", "Energetic Pressing Mezzala", "Professional", "Lower-Division Italian Gem", 179, 3],
  ["Yeremay Hernández", "Spain", 2002, "LW", "Deportivo La Coruña", "Segunda División", 76, 85, 16, 15, "Right", "Electric Street-Style Dribbler", "Showboat", "Segunda División Breakout Star • Spain U21", 174, 4],
  ["David Mella", "Spain", 2005, "RW", "Deportivo La Coruña", "Segunda División", 73, 84, 11, 9, "Left", "Jet-Heeled Left-Footed Winger", "Ambitious", "Euro U19 Champion • Galician Prodigy", 172, 4],
  ["Iker Bravo", "Spain", 2005, "ST", "Udinese", "Serie A", 73, 85, 12, 14, "Right", "Technical Mobile #9", "Ambitious", "Euro U19 MVP & Champion", 184, 4],
  ["Andrés Martín", "Spain", 1999, "RW", "Racing Santander", "Segunda División", 75, 79, 9, 14, "Left", "Complete Wide Playmaker", "Professional", "Segunda División MVP Contender", 176, 3],
  ["Íñigo Vicente", "Spain", 1998, "LW", "Racing Santander", "Segunda División", 75, 78, 8.5, 13, "Right", "Assist-King Inverted Creator", "Professional", "Segunda División Top Assister", 178, 3],
  ["Stefanos Tzimas", "Greece", 2006, "ST", "Brighton & Hove Albion", "Premier League", 76, 87, 24, 28, "Right", "Clinical Teenage Power Striker", "Ambitious", "2. Bundesliga Sensation • Premier League Move", 186, 5],
  ["Caspar Jander", "Germany", 2003, "CM", "1. FC Nürnberg", "2. Bundesliga", 74, 84, 11, 12, "Right", "Press-Resistant Tempo #8", "Professional", "2. Bundesliga Best Midfielder • Germany U21", 179, 4],
  ["Nicolo Tresoldi", "Germany", 2004, "ST", "Hannover 96", "2. Bundesliga", 73, 83, 10, 11, "Right", "Mobile Pressing Forward", "Professional", "Germany U21 Striker • Lower-Tier Gem", 183, 3],
  ["Fisnik Asllani", "Kosovo", 2002, "ST", "SV Elversberg", "2. Bundesliga", 74, 82, 9.5, 11, "Right", "Tall Technical Link-Up #9", "Ambitious", "2. Bundesliga 18-Goal Breakthrough", 191, 3],
  ["Moussa Sylla", "Mali", 1999, "ST", "Schalke 04", "2. Bundesliga", 75, 80, 10, 16, "Right", "Explosive Vertical Finisher", "Ambitious", "2. Bundesliga Top Scorer Contender", 181, 3],
  ["Taylan Bulut", "Germany", 2006, "RB", "Schalke 04", "2. Bundesliga", 71, 84, 8.5, 8, "Right", "Athletic Two-Way Fullback", "Professional", "Knappenschmiede Teenage Starter • Germany U19", 188, 4],
  ["Maxime Lopez", "France", 1997, "CM", "Paris FC", "Ligue 2", 77, 79, 10, 22, "Right", "Pocket-Sized Tempo Metronome", "Professional", "Ligue 2 Promotion Orchestrator", 167, 3],
  ["Ilan Kebbal", "Algeria", 1998, "RW", "Paris FC", "Ligue 2", 75, 79, 8.5, 16, "Left", "Creative Left-Footed Dribbler", "Showboat", "Ligue 2 Playmaker of the Year", 169, 3],
  ["Tidiam Gomis", "France", 2006, "LW", "RB Leipzig", "Bundesliga", 71, 85, 11, 14, "Right", "Explosive Ligue 2 Prodigy", "Ambitious", "Caen Academy Jewel • Bundesliga Arrival", 183, 5],
  ["Gauthier Hein", "France", 1996, "CAM", "FC Metz", "Ligue 2", 75, 77, 7.5, 15, "Left", "Set-Piece Creative #10", "Leader", "Ligue 2 Best Player Winner", 170, 3],
  ["Cheikh Sabaly", "Senegal", 1999, "LW", "FC Metz", "Ligue 2", 74, 79, 7.5, 12, "Right", "Direct Counter-Attacking Winger", "Ambitious", "Ligue 2 Top Scorer Contender • Senegal Cap", 168, 2],
  ["Saim Bouabré", "France", 2006, "CAM", "AS Monaco", "Ligue 1", 70, 85, 9, 10, "Right", "Silky Half-Space Technician", "Ambitious", "Euro U19 Best XI • Monaco Youth", 177, 4],

  // --- UNREPRESENTED U18 ACADEMY TEENS & SLEEPER GEMS WORLDWIDE ---
  ["Kieran Morrison", "Northern Ireland", 2006, "RW", "Liverpool U18", "U18 Premier League", 65, 82, 3.2, 2.5, "Left", "Cut-Inside Left-Footed Winger", "Ambitious", "Kirkby Youth Cup Standout", 175, 3],
  ["Jack Fletcher", "England", 2007, "CM", "Manchester United U18", "U18 Premier League", 67, 84, 5.2, 3.5, "Left", "Elegant Playmaking Interior", "Professional", "Carrington Midfield Jewel • England U19", 180, 3],
  ["Harry Amass", "England", 2007, "LB", "Manchester United U18", "U18 Premier League", 69, 85, 6.8, 5.0, "Left", "Attacking Technical Left-Back", "Professional", "Man Utd Young Player of the Year", 181, 4],
  ["Divine Mukasa", "England", 2007, "CAM", "Manchester City U18", "U18 Premier League", 67, 85, 5.8, 3.5, "Left", "Visionary Creative #10", "Ambitious", "U18 Premier League Assist Record Holder", 178, 3],
  ["Stephen Mfuni", "England", 2008, "CB", "Manchester City U18", "U18 Premier League", 65, 84, 4.2, 2.5, "Left", "Composed Left-Footed CB", "Professional", "CFA Defensive Standout • England U18", 186, 3],
  ["Shumaira Mheuka", "England", 2007, "ST", "Chelsea U18", "U18 Premier League", 68, 86, 6.5, 4.5, "Right", "Complete Modern Teenage #9", "Ambitious", "Cobham Senior Debutant at 17", 184, 4],
  ["Luca Williams-Barnett", "England", 2008, "CAM", "Tottenham U18", "U18 Premier League", 65, 84, 4.0, 2.2, "Right", "High-Output Attacking Midfielder", "Ambitious", "U18 Premier League Scoring Phenomenon", 174, 3],
  ["Quim Junyent", "Spain", 2007, "CM", "Barcelona U19", "Youth League", 67, 85, 5.0, 3.2, "Right", "La Masia Tiki-Taka Interior", "Professional", "UEFA Youth League Winner • Spain U18", 173, 3],
  ["Andrés Cuenca", "Spain", 2007, "CB", "Barcelona U19", "Youth League", 68, 85, 5.5, 3.5, "Left", "Left-Footed Line-Breaking CB", "Professional", "UCL Debutant at 17 • La Masia", 185, 3],
  ["Daniel Yáñez", "Spain", 2007, "RW", "Real Madrid U19", "Youth League", 67, 84, 4.8, 3.2, "Left", "Direct Inverted Winger", "Ambitious", "Real Madrid Senior Debutant at 17", 177, 3],
  ["Paulo Iago", "Spain", 2007, "CAM", "Sporting CP U19", "Youth League", 66, 84, 4.2, 3.0, "Left", "Left-Footed Street Playmaker", "Showboat", "Alcochete Technical Import • Spain Youth", 174, 3],
  ["Geovany Fernandes-Lopes", "Portugal", 2008, "CM", "Benfica U19", "Youth League", 65, 84, 3.8, 2.4, "Right", "Seixal Tempo Dictator", "Professional", "Benfica Campus Midfield Gem", 177, 3],
  ["Eduardo Felicíssimo", "Portugal", 2007, "CDM", "Sporting CP U19", "Youth League", 68, 85, 5.5, 3.5, "Right", "Tactical Screening Pivot", "Leader", "Sporting Senior Debutant at 18", 184, 4],
  ["Enzo Molebe", "France", 2007, "ST", "Lyon U19", "Youth League", 67, 85, 5.0, 3.0, "Right", "Explosive Box Striker", "Ambitious", "Lyon Academy Scoring Star • France U19", 178, 3],
  ["Joane Gadou", "France", 2007, "CB", "RB Salzburg", "Austrian Bundesliga", 71, 86, 10, 10, "Right", "Towering Recovery Center-Back", "Professional", "PSG Academy Export • Austrian Starter at 18", 195, 4],
  ["Ibrahim Konaté-Ballo", "Ivory Coast", 2008, "CDM", "ASEC Mimosas", "Ivory Coast Ligue 1", 63, 84, 2.2, 1.5, "Right", "Physical Ball-Winning Anchor", "Leader", "Abidjan Academy Jewel", 186, 3],
  ["Souleymane Alio", "Burkina Faso", 2006, "ST", "FC Nordsjælland", "Danish Superliga", 67, 83, 4.5, 4.0, "Right", "Explosive Counter Striker", "Ambitious", "U17 AFCON Best Player", 177, 4],
  ["Abdellah Ouazane", "Morocco", 2009, "CAM", "Ajax U18", "Youth League", 64, 87, 4.8, 2.0, "Right", "De Toekomst Creative Prodigy", "Ambitious", "U17 AFCON Player of the Tournament", 174, 3],
  ["Sean Steur", "Netherlands", 2008, "CM", "Ajax U18", "Youth League", 65, 85, 4.2, 2.4, "Right", "Two-Footed Total Football CM", "Professional", "De Toekomst Midfield Standout", 178, 3],
  ["Sami Bouhoudane", "Netherlands", 2008, "ST", "PSV U18", "Youth League", 64, 83, 3.2, 2.0, "Right", "Clinical Box Finisher", "Ambitious", "Dutch Youth Scoring Leader", 183, 3],
  ["Konstantinos Tsolakis", "Greece", 2007, "LB", "PAOK U19", "Youth League", 64, 81, 2.6, 1.8, "Left", "Tenacious Overlapping Fullback", "Professional", "PAOK Academy Graduate", 179, 3],
  ["Kacper Potulski", "Poland", 2007, "CB", "Mainz 05 U19", "Youth League", 65, 82, 3.0, 2.2, "Right", "Commanding Aerial Defender", "Leader", "Poland U19 Captain", 192, 3],
  ["Oskar Pietuszewski", "Poland", 2008, "LW", "Jagiellonia Białystok", "Ekstraklasa", 66, 85, 4.5, 2.5, "Right", "Direct Teenage Winger", "Ambitious", "Ekstraklasa Youngest Breakthrough", 176, 4],
  ["Vasilije Kostov", "Serbia", 2008, "CAM", "Red Star Belgrade U19", "Youth League", 65, 85, 4.0, 2.2, "Right", "Creative Balkan Playmaker", "Ambitious", "UEFA Youth League Panenka Hero", 179, 3],
  ["Bruno Durdov", "Croatia", 2007, "RW", "Hajduk Split", "Croatian HNL", 69, 85, 6.5, 4.0, "Left", "Deadly Left-Footed Long-Shot Winger", "Ambitious", "HNL Teenage Goalscoring Sensation", 179, 4],
  ["Matija Popović", "Serbia", 2006, "CAM", "Napoli U19", "Primavera", 67, 84, 4.8, 4.0, "Right", "Towering Technical #10", "Showboat", "Partizan Prodigy • Serie A Primavera", 193, 4],
  ["Thomas Campaniello", "Italy", 2008, "ST", "Empoli", "Serie B", 65, 83, 3.5, 2.4, "Right", "Clinical Penalty-Box Striker", "Professional", "Serie A Debutant at 16 • Italy U17", 183, 4],
  ["Federico Coletta", "Italy", 2007, "CM", "AS Roma U19", "Primavera", 66, 83, 3.8, 2.6, "Right", "Box-Crashing Mezzala", "Leader", "Euro U17 Champion • Roma Primavera", 179, 3],
  ["Riquelme Fillipi", "Brazil", 2006, "LW", "Palmeiras U20", "Brasileirão U20", 67, 86, 5.5, 3.0, "Right", "Samba Inverted Dribbler", "Showboat", "Palmeiras Academy Jewel • Brazil U17", 175, 4],
  ["Zé Lucas", "Brazil", 2008, "CDM", "Sport Recife", "Brasileirão", 66, 85, 4.8, 2.5, "Right", "Composed Teenage Regista", "Leader", "South American U17 Winning Captain", 181, 4],
  ["Dell", "Brazil", 2008, "ST", "Bahia U20", "Brasileirão U20", 64, 85, 4.0, 2.0, "Right", "Haaland do Sertão Poacher", "Ambitious", "South American U17 Top Scorer", 182, 4],
  ["Álvaro Montoro", "Argentina", 2007, "CAM", "Vélez Sarsfield", "Argentine Primera", 70, 86, 8.0, 5.0, "Right", "Elusive Argentine Enganche", "Ambitious", "Argentine Primera Teenage Breakthrough", 174, 4],
  ["Maher Carrizo", "Argentina", 2006, "RW", "Vélez Sarsfield", "Argentine Primera", 70, 85, 7.5, 4.8, "Left", "Explosive Left-Footed Forward", "Ambitious", "South American U20 Standout", 180, 4],
  ["Santino Andino", "Argentina", 2005, "LW", "Godoy Cruz", "Argentine Primera", 70, 84, 6.8, 4.5, "Right", "Direct Touchline Dribbler", "Ambitious", "Argentina U20 Breakout Winger", 174, 3],
  ["Patricio Pacífico", "Uruguay", 2006, "LB", "Defensor Sporting", "Uruguayan Primera", 66, 82, 3.2, 2.2, "Left", "Tenacious Defensive Wingback", "Leader", "Uruguay U20 Starter", 186, 3],
  ["Justin Lerma", "Ecuador", 2008, "CAM", "Independiente del Valle", "Ecuadorian Serie A", 67, 87, 6.5, 3.5, "Right", "Explosive Box-to-Box Creator", "Ambitious", "Pre-Agreed Borussia Dortmund Wonderkid", 177, 4],
  ["Juan Riquelme Angulo", "Ecuador", 2008, "ST", "Independiente del Valle", "Ecuadorian Serie A", 64, 85, 3.8, 2.0, "Right", "Towering Complete Forward", "Ambitious", "IDV Academy Scoring Machine", 191, 4],
  ["Jordan Barrera", "Colombia", 2006, "CAM", "Junior FC", "Categoría Primera A", 67, 83, 4.0, 2.6, "Right", "Creative Street Playmaker", "Showboat", "South American U20 Standout", 175, 3],
  ["Yael Padilla", "Mexico", 2005, "RW", "Chivas Guadalajara", "Liga MX", 70, 83, 6.5, 6.0, "Right", "Direct Inverted Winger", "Ambitious", "Liga MX Youngest Chivas Debut Scorer", 173, 3],
  ["Heriberto Jurado", "Mexico", 2005, "LW", "Cercle Brugge", "Belgian Pro League", 70, 83, 6.0, 6.5, "Left", "Agile Cut-Inside Creator", "Ambitious", "Liga MX Export to Europe", 174, 4],
  ["Nimfasha Berchimas", "USA", 2008, "LW", "Charlotte FC", "MLS", 65, 85, 4.2, 2.5, "Right", "Explosive Direct Winger", "Ambitious", "U17 World Cup Breakthrough at 15", 175, 4],
  ["Peyton Miller", "USA", 2007, "LB", "New England Revolution", "MLS", 67, 83, 4.5, 3.0, "Left", "Relentless Overlapping Wingback", "Professional", "MLS Teenage Starter", 174, 4],
  ["Ryunosuke Sato", "Japan", 2006, "CAM", "Fagiano Okayama", "J1 League", 68, 84, 4.5, 3.2, "Right", "Silky Technical Playmaker", "Professional", "FC Tokyo Academy Prodigy • Japan U20", 171, 3],
  ["Sota Kitano", "Japan", 2004, "CAM", "Cerezo Osaka", "J1 League", 71, 83, 6.2, 5.5, "Right", "Agile Pressing Creator", "Professional", "J-League Breakout Forward", 172, 3],
  ["Kang Sang-yoon", "South Korea", 2004, "CM", "Jeonbuk Hyundai", "K League 1", 70, 82, 4.8, 4.5, "Right", "Relentless Box-to-Box Midfielder", "Professional", "K-League Young Star • Korea U23", 176, 3],
  ["Thomas Waddingham", "Australia", 2005, "ST", "Portsmouth", "Championship", 69, 81, 4.5, 5.0, "Right", "Clinical Pressing Poacher", "Professional", "A-League Teenage Scorer • EFL Move", 183, 4],
  ["Mamadou Sarr", "France", 2005, "CB", "RC Strasbourg", "Ligue 1", 75, 86, 20, 22, "Right", "Tall Ball-Playing Defender", "Professional", "Chelsea-Linked Ligue 1 Starter", 194, 5],
];

export const GLOBAL_2026_EXTENDED_ROSTER: September2026PlayerEntry[] = [
  ...GLOBAL_2026_WONDERKIDS_TUPLES,
  ...TOP_5_2026_ROSTER_TUPLES,
  ...TIER_2_GLOBAL_2026_TUPLES,
  ...LOWER_DIV_AND_ACADEMY_GEMS_TUPLES,
].map(expandTuple);
