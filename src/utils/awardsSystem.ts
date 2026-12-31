import { getTopRivalsForYear } from "../engine/SimulationEngine";
import { PuskasGoalDetails } from "../types";

export interface AwardCandidate {
  name: string;
  isPlayer: boolean;
  nation?: string;
  club?: string;
  trophies?: string[];
  position: string;
  age: number;
  currentAbility: number;
  ratingValue: number; // For calculations
  goals: number;
  assists: number;
  cleanSheets: number;
  matches: number;
  minutesPerGoal: number;
  averageRating: number;
  consistency: number;
  injuryRisk: number;
  clutchFactor: number;
  bigMatchPerformance: number;
  reputation: number;
  wonLeague: boolean;
  wonUcl: boolean;
  wonWc: boolean;
  clubLeague: string;
  clubTier: number;
  clTOTS: boolean;
  leagueTOTS: boolean;
  // Position specific stats
  tackles: number;
  interceptions: number;
  chancesCreated: number;
  keyPasses: number;
  creativityRating: number;
  savePercentage: number;
  // International & League-specific breakdown
  nationalGoals?: number;
  nationalAssists?: number;
  nationalMatches?: number;
  leagueGoals?: number;
}

// Map historical, modern, and future world stars to authentic positions & roles
export function getRivalRoleAndPos(name: string): {
  position: string;
  role: "scorer" | "hybrid" | "playmaker" | "defender" | "fullback" | "cb_defender" | "gk";
} {
  const norm = (name || "").toLowerCase();

  // Goalkeepers
  if (
    norm.includes("yashin") ||
    norm.includes("buffon") ||
    norm.includes("casillas") ||
    norm.includes("neuer") ||
    norm.includes("schmeichel") ||
    norm.includes("kahn") ||
    norm.includes("zoff") ||
    norm.includes("banks") ||
    norm.includes("courtois") ||
    norm.includes("alisson") ||
    norm.includes("oblak") ||
    norm.includes("ter stegen") ||
    norm.includes("donnarumma") ||
    norm.includes("maignan") ||
    norm.includes("diogo costa") ||
    norm.includes("restes") ||
    norm.includes("verbruggen") ||
    norm.includes("chevalier") ||
    norm.includes("mamardashvili") ||
    norm.includes("trubin") ||
    norm.includes("van der sar") ||
    norm.includes("cech") ||
    norm.includes("čech")
  ) {
    return { position: "GK", role: "gk" };
  }

  // Full-backs & Wing-backs
  if (
    norm.includes("lahm") ||
    norm.includes("alves") ||
    norm.includes("carlos") ||
    norm.includes("cafu") ||
    norm.includes("alexander-arnold") ||
    norm.includes("marcelo") ||
    norm.includes("ashley cole") ||
    norm.includes("zambrotta") ||
    norm.includes("lilian thuram") ||
    norm.includes("walker") ||
    norm.includes("carvajal") ||
    norm.includes("robertson") ||
    norm.includes("davies") ||
    norm.includes("hakimi") ||
    norm.includes("dumfries") ||
    norm.includes("theo hernandez") ||
    norm.includes("zanetti") ||
    norm.includes("facchetti") ||
    norm.includes("balde") ||
    norm.includes("frimpong") ||
    norm.includes("grimaldo") ||
    norm.includes("dimarco") ||
    norm.includes("nuno mendes") ||
    norm.includes("rico lewis") ||
    norm.includes("gusto") ||
    norm.includes("valentin barco")
  ) {
    return { position: norm.includes("carlos") || norm.includes("marcelo") || norm.includes("balde") || norm.includes("davies") || norm.includes("grimaldo") || norm.includes("dimarco") || norm.includes("mendes") ? "LB" : "RB", role: "fullback" };
  }

  // Centre-backs
  if (
    norm.includes("maldini") ||
    norm.includes("baresi") ||
    norm.includes("nesta") ||
    norm.includes("cannavaro") ||
    norm.includes("beckenbauer") ||
    norm.includes("puyol") ||
    norm.includes("ramos") ||
    norm.includes("terry") ||
    norm.includes("ferdinand") ||
    norm.includes("vidic") ||
    norm.includes("vidić") ||
    norm.includes("van dijk") ||
    norm.includes("koeman") ||
    norm.includes("sammer") ||
    norm.includes("desailly") ||
    norm.includes("chiellini") ||
    norm.includes("bonucci") ||
    norm.includes("ruben dias") ||
    norm.includes("rúben dias") ||
    norm.includes("rudiger") ||
    norm.includes("rüdiger") ||
    norm.includes("saliba") ||
    norm.includes("bastoni") ||
    norm.includes("marquinhos") ||
    norm.includes("stam") ||
    norm.includes("godin") ||
    norm.includes("lucio") ||
    norm.includes("cubarsi") ||
    norm.includes("cubarsí") ||
    norm.includes("gvardiol") ||
    norm.includes("leny yoro") ||
    norm.includes("huijsen") ||
    norm.includes("scalvini") ||
    norm.includes("araújo") ||
    norm.includes("araujo") ||
    norm.includes("konate") ||
    norm.includes("konaté") ||
    norm.includes("gabrielsen") ||
    norm.includes("vanderlei")
  ) {
    return { position: "CB", role: "cb_defender" };
  }

  // Defensive Midfielders / Anchors
  if (
    norm.includes("rodri") ||
    norm.includes("busquets") ||
    norm.includes("makelele") ||
    norm.includes("makélélé") ||
    norm.includes("casemiro") ||
    norm.includes("kanté") ||
    norm.includes("kante") ||
    norm.includes("declan rice") ||
    norm.includes("tchouam") ||
    norm.includes("camavinga") ||
    norm.includes("caicedo") ||
    norm.includes("zubimendi") ||
    norm.includes("joao neves") ||
    norm.includes("joão neves") ||
    norm.includes("pavlovic") ||
    norm.includes("pavlović") ||
    norm.includes("wharton") ||
    norm.includes("rijkaard") ||
    norm.includes("roy keane") ||
    norm.includes("vieira")
  ) {
    return { position: "CDM", role: "defender" };
  }

  // Attacking & Central Midfield Playmakers
  if (
    norm.includes("modri") ||
    norm.includes("modric") ||
    norm.includes("zidane") ||
    norm.includes("iniesta") ||
    norm.includes("xavi") ||
    norm.includes("pirlo") ||
    norm.includes("scholes") ||
    norm.includes("gerrard") ||
    norm.includes("lampard") ||
    norm.includes("kroos") ||
    norm.includes("bruyne") ||
    norm.includes("platini") ||
    norm.includes("falcao") ||
    norm.includes("matthäus") ||
    norm.includes("matthaus") ||
    norm.includes("özil") ||
    norm.includes("ozil") ||
    norm.includes("sneijder") ||
    norm.includes("bellingham") ||
    norm.includes("wirtz") ||
    norm.includes("musiala") ||
    norm.includes("pedri") ||
    norm.includes("gavi") ||
    norm.includes("ødegaard") ||
    norm.includes("odegaard") ||
    norm.includes("palmer") ||
    norm.includes("valverde") ||
    norm.includes("vitinha") ||
    norm.includes("zaire-emery") ||
    norm.includes("zaïre-emery") ||
    norm.includes("barella") ||
    norm.includes("mac allister") ||
    norm.includes("arda güler") ||
    norm.includes("arda guler") ||
    norm.includes("xavi simons") ||
    norm.includes("mastantuono") ||
    norm.includes("echeverri") ||
    norm.includes("nyoni") ||
    norm.includes("mora") ||
    norm.includes("nwaneri") ||
    norm.includes("mainoo") ||
    norm.includes("nedved") ||
    norm.includes("nedvěd") ||
    norm.includes("rivera") ||
    norm.includes("zico") ||
    norm.includes("socrates") ||
    norm.includes("sócrates") ||
    norm.includes("laudrup") ||
    norm.includes("deco") ||
    norm.includes("riquelme") ||
    norm.includes("weber") ||
    norm.includes("moretti") ||
    norm.includes("miramontes")
  ) {
    const isCam =
      norm.includes("zidane") ||
      norm.includes("platini") ||
      norm.includes("wirtz") ||
      norm.includes("musiala") ||
      norm.includes("bellingham") ||
      norm.includes("palmer") ||
      norm.includes("odegaard") ||
      norm.includes("ødegaard") ||
      norm.includes("ozil") ||
      norm.includes("özil") ||
      norm.includes("sneijder") ||
      norm.includes("zico") ||
      norm.includes("guler") ||
      norm.includes("güler") ||
      norm.includes("simons") ||
      norm.includes("mastantuono") ||
      norm.includes("mora") ||
      norm.includes("nwaneri") ||
      norm.includes("riquelme") ||
      norm.includes("weber");
    return { position: isCam ? "CAM" : "CM", role: "playmaker" };
  }

  // Pure Centre-Forwards / Strikers
  if (
    norm.includes("haaland") ||
    norm.includes("lewandowski") ||
    norm.includes("ronaldo naz") ||
    norm.includes("müller") ||
    norm.includes("muller") ||
    norm.includes("van basten") ||
    norm.includes("shevchenko") ||
    norm.includes("luis suarez") ||
    norm.includes("luis suárez") ||
    norm.includes("ibrahim") ||
    norm.includes("benzema") ||
    norm.includes("eto'o") ||
    norm.includes("henry") ||
    norm.includes("batistuta") ||
    norm.includes("romario") ||
    norm.includes("romário") ||
    norm.includes("pele") ||
    norm.includes("pelé") ||
    norm.includes("eusebio") ||
    norm.includes("eusébio") ||
    norm.includes("di stefano") ||
    norm.includes("di stéfano") ||
    norm.includes("puskas") ||
    norm.includes("puskás") ||
    norm.includes("lineker") ||
    norm.includes("klose") ||
    norm.includes("kane") ||
    norm.includes("mbappe") ||
    norm.includes("mbappé") ||
    norm.includes("endrick") ||
    norm.includes("gyokeres") ||
    norm.includes("gyökeres") ||
    norm.includes("isak") ||
    norm.includes("lautaro") ||
    norm.includes("julian alvarez") ||
    norm.includes("julián álvarez") ||
    norm.includes("osimhen") ||
    norm.includes("sesko") ||
    norm.includes("šeško") ||
    norm.includes("samu") ||
    norm.includes("camarda") ||
    norm.includes("vlahovic") ||
    norm.includes("vlahović") ||
    norm.includes("rooney") ||
    norm.includes("aguero") ||
    norm.includes("agüero") ||
    norm.includes("drogba") ||
    norm.includes("weah") ||
    norm.includes("papin") ||
    norm.includes("rossi") ||
    norm.includes("rummenigge") ||
    norm.includes("keegan") ||
    norm.includes("dalglish") ||
    norm.includes("denis law") ||
    norm.includes("mateo silva") ||
    norm.includes("kovac") ||
    norm.includes("brandt")
  ) {
    return { position: "ST", role: "scorer" };
  }

  // Wingers / Wide Forwards / Hybrids
  if (
    norm.includes("messi") ||
    norm.includes("cristiano ronaldo") ||
    norm.includes("neymar") ||
    norm.includes("maradona") ||
    norm.includes("cruyff") ||
    norm.includes("ronaldinho") ||
    norm.includes("kaka") ||
    norm.includes("kaká") ||
    norm.includes("hazard") ||
    norm.includes("bale") ||
    norm.includes("salah") ||
    norm.includes("rivaldo") ||
    norm.includes("figo") ||
    norm.includes("best") ||
    norm.includes("charlton") ||
    norm.includes("garrincha") ||
    norm.includes("baggio") ||
    norm.includes("ribery") ||
    norm.includes("ribéry") ||
    norm.includes("robben") ||
    norm.includes("vinicius") ||
    norm.includes("vinícius") ||
    norm.includes("yamal") ||
    norm.includes("saka") ||
    norm.includes("raphinha") ||
    norm.includes("dembele") ||
    norm.includes("dembélé") ||
    norm.includes("kvaratskhelia") ||
    norm.includes("barcola") ||
    norm.includes("doue") ||
    norm.includes("doué") ||
    norm.includes("olise") ||
    norm.includes("rodrygo") ||
    norm.includes("estevao") ||
    norm.includes("estevão") ||
    norm.includes("quenda") ||
    norm.includes("yildiz") ||
    norm.includes("yıldız") ||
    norm.includes("nico williams") ||
    norm.includes("savinho") ||
    norm.includes("foden") ||
    norm.includes("gullit") ||
    norm.includes("stoichkov")
  ) {
    const isLeftWing =
      norm.includes("vinicius") ||
      norm.includes("vinícius") ||
      norm.includes("neymar") ||
      norm.includes("ronaldinho") ||
      norm.includes("hazard") ||
      norm.includes("ribery") ||
      norm.includes("ribéry") ||
      norm.includes("kvaratskhelia") ||
      norm.includes("barcola") ||
      norm.includes("nico williams") ||
      norm.includes("raphinha");
    return { position: isLeftWing ? "LW" : "RW", role: "hybrid" };
  }

  return { position: "ST", role: "scorer" };
}

// Map famous historical, modern, and future rivals to authentic clubs & leagues for any year (1950–2055+)
export function getRivalClubAndLeague(
  playerName: string,
  year: number = 2026,
  fallbackLeague?: string,
): { club: string; league: string } {
  const norm = (playerName || "").toLowerCase();

  // --- 1950s–1970s LEGENDS ---
  if (norm.includes("di stéfano") || norm.includes("di stefano") || norm.includes("puskás") || norm.includes("puskas") || norm.includes("kopa") || norm.includes("gento")) {
    return { club: "Real Madrid", league: "La Liga" };
  }
  if (norm.includes("pelé") || norm.includes("pele")) {
    return year >= 1975 ? { club: "New York Cosmos", league: "MLS" } : { club: "Santos", league: "Brasileirão" };
  }
  if (norm.includes("garrincha")) return { club: "Botafogo", league: "Brasileirão" };
  if (norm.includes("eusébio") || norm.includes("eusebio")) return { club: "Benfica", league: "Primeira Liga" };
  if (norm.includes("yashin")) return { club: "Dynamo Moscow", league: "European Elite" };
  if (norm.includes("charlton") || norm.includes("george best") || norm.includes("denis law")) {
    return { club: "Manchester United", league: "Premier League" };
  }
  if (norm.includes("rivera")) return { club: "AC Milan", league: "Serie A" };
  if (norm.includes("facchetti") || norm.includes("mazzola")) return { club: "Inter Milan", league: "Serie A" };
  if (norm.includes("cruyff")) {
    return year <= 1973 ? { club: "Ajax", league: "Eredivisie" } : { club: "Barcelona", league: "La Liga" };
  }
  if (norm.includes("beckenbauer") || norm.includes("gerd müller") || norm.includes("gerd muller") || norm.includes("rummenigge")) {
    return { club: "Bayern Munich", league: "Bundesliga" };
  }
  if (norm.includes("keegan")) {
    return year <= 1977 ? { club: "Liverpool", league: "Premier League" } : { club: "Hamburger SV", league: "Bundesliga" };
  }
  if (norm.includes("dalglish") || norm.includes("ian rush")) return { club: "Liverpool", league: "Premier League" };
  if (norm.includes("zico")) return year >= 1983 && year <= 1985 ? { club: "Udinese", league: "Serie A" } : { club: "Flamengo", league: "Brasileirão" };

  // --- 1980s–1990s LEGENDS ---
  if (norm.includes("platini") || norm.includes("paolo rossi") || norm.includes("del piero") || norm.includes("nedvěd") || norm.includes("nedved") || norm.includes("buffon")) {
    return { club: "Juventus", league: "Serie A" };
  }
  if (norm.includes("maradona")) {
    if (year <= 1981) return { club: "Boca Juniors", league: "Primera División" };
    if (year <= 1984) return { club: "Barcelona", league: "La Liga" };
    return { club: "Napoli", league: "Serie A" };
  }
  if (
    norm.includes("van basten") ||
    norm.includes("gullit") ||
    norm.includes("rijkaard") ||
    norm.includes("baresi") ||
    norm.includes("maldini") ||
    norm.includes("shevchenko") ||
    norm.includes("weah") ||
    norm.includes("nesta")
  ) {
    return { club: "AC Milan", league: "Serie A" };
  }
  if (norm.includes("matthäus") || norm.includes("matthaus")) {
    return year >= 1988 && year <= 1992 ? { club: "Inter Milan", league: "Serie A" } : { club: "Bayern Munich", league: "Bundesliga" };
  }
  if (norm.includes("baggio")) {
    if (year <= 1990) return { club: "Fiorentina", league: "Serie A" };
    if (year <= 1995) return { club: "Juventus", league: "Serie A" };
    if (year <= 1997) return { club: "AC Milan", league: "Serie A" };
    return { club: "Inter Milan", league: "Serie A" };
  }
  if (norm.includes("stoichkov") || norm.includes("romário") || norm.includes("romario") || norm.includes("rivaldo")) {
    return { club: "Barcelona", league: "La Liga" };
  }
  if (norm.includes("sammer")) return { club: "Borussia Dortmund", league: "Bundesliga" };
  if (norm.includes("papin")) return { club: "Marseille", league: "Ligue 1" };

  // --- LATE 1990s–2000s LEGENDS ---
  if (norm.includes("ronaldo naz")) {
    if (year <= 1995) return { club: "PSV", league: "Eredivisie" };
    if (year === 1996 || year === 1997) return { club: "Barcelona", league: "La Liga" };
    if (year <= 2001) return { club: "Inter Milan", league: "Serie A" };
    return { club: "Real Madrid", league: "La Liga" };
  }
  if (norm.includes("zidane")) {
    return year <= 2000 ? { club: "Juventus", league: "Serie A" } : { club: "Real Madrid", league: "La Liga" };
  }
  if (norm.includes("figo")) {
    return year <= 1999 ? { club: "Barcelona", league: "La Liga" } : { club: "Real Madrid", league: "La Liga" };
  }
  if (norm.includes("ronaldinho")) {
    if (year <= 2002) return { club: "PSG", league: "Ligue 1" };
    if (year <= 2008) return { club: "Barcelona", league: "La Liga" };
    return { club: "AC Milan", league: "Serie A" };
  }
  if (norm.includes("kaká") || norm.includes("kaka")) {
    return year >= 2009 && year <= 2013 ? { club: "Real Madrid", league: "La Liga" } : { club: "AC Milan", league: "Serie A" };
  }
  if (norm.includes("henry")) {
    return year >= 2007 && year <= 2010 ? { club: "Barcelona", league: "La Liga" } : { club: "Arsenal", league: "Premier League" };
  }
  if (norm.includes("cannavaro")) {
    return year >= 2006 && year <= 2009 ? { club: "Real Madrid", league: "La Liga" } : { club: "Juventus", league: "Serie A" };
  }
  if (norm.includes("lampard") || norm.includes("drogba") || norm.includes("john terry") || norm.includes("kanté") || norm.includes("kante")) {
    return { club: "Chelsea", league: "Premier League" };
  }
  if (norm.includes("gerrard") || norm.includes("michael owen")) {
    return { club: "Liverpool", league: "Premier League" };
  }
  if (norm.includes("rooney") || norm.includes("scholes") || norm.includes("ferdinand")) {
    return { club: "Manchester United", league: "Premier League" };
  }

  // --- 2008–2023 ERA ---
  if (norm.includes("messi")) {
    if (year <= 2020) return { club: "Barcelona", league: "La Liga" };
    if (year <= 2022) return { club: "PSG", league: "Ligue 1" };
    return { club: "Inter Miami", league: "MLS" };
  }
  if (norm.includes("cristiano ronaldo")) {
    if (year <= 2008) return { club: "Manchester United", league: "Premier League" };
    if (year <= 2017) return { club: "Real Madrid", league: "La Liga" };
    if (year <= 2020) return { club: "Juventus", league: "Serie A" };
    if (year <= 2022) return { club: "Manchester United", league: "Premier League" };
    return { club: "Al-Nassr", league: "Saudi Pro League" };
  }
  if (norm.includes("xavi") && !norm.includes("simons")) return { club: "Barcelona", league: "La Liga" };
  if (norm.includes("iniesta") || norm.includes("busquets") || norm.includes("puyol")) {
    return { club: "Barcelona", league: "La Liga" };
  }
  if (norm.includes("modri") || norm.includes("benzema") || norm.includes("kroos") || norm.includes("sergio ramos") || norm.includes("bale") || norm.includes("marcelo") || norm.includes("casillas")) {
    return { club: "Real Madrid", league: "La Liga" };
  }
  if (norm.includes("lewandowski")) {
    if (year <= 2013) return { club: "Borussia Dortmund", league: "Bundesliga" };
    if (year <= 2021) return { club: "Bayern Munich", league: "Bundesliga" };
    return { club: "Barcelona", league: "La Liga" };
  }
  if (norm.includes("neymar")) {
    if (year <= 2012) return { club: "Santos", league: "Brasileirão" };
    if (year <= 2016) return { club: "Barcelona", league: "La Liga" };
    return { club: "PSG", league: "Ligue 1" };
  }
  if (norm.includes("luis suárez") || norm.includes("luis suarez")) {
    if (year <= 1973) return year <= 1960 ? { club: "Barcelona", league: "La Liga" } : { club: "Inter Milan", league: "Serie A" };
    if (year <= 2013) return { club: "Liverpool", league: "Premier League" };
    if (year <= 2019) return { club: "Barcelona", league: "La Liga" };
    return { club: "Atlético Madrid", league: "La Liga" };
  }
  if (norm.includes("neuer") || norm.includes("thomas müller") || norm.includes("thomas muller") || norm.includes("robben") || norm.includes("ribéry") || norm.includes("ribery") || norm.includes("lahm")) {
    return { club: "Bayern Munich", league: "Bundesliga" };
  }
  if (norm.includes("de bruyne") || norm.includes("agüero") || norm.includes("aguero")) {
    return { club: "Manchester City", league: "Premier League" };
  }
  if (norm.includes("salah") || norm.includes("van dijk") || norm.includes("alisson") || norm.includes("mac allister") || norm.includes("szoboszlai") || norm.includes("gravenberch") || norm.includes("konaté") || norm.includes("konate")) {
    return { club: "Liverpool", league: "Premier League" };
  }
  if (norm.includes("hazard")) {
    return year <= 2018 ? { club: "Chelsea", league: "Premier League" } : { club: "Real Madrid", league: "La Liga" };
  }

  // --- 2024–2038+ MODERN & NEXT-GEN STARS ---
  if (
    norm.includes("mbapp") ||
    norm.includes("vinicius") ||
    norm.includes("vinícius") ||
    norm.includes("bellingham") ||
    norm.includes("rodrygo") ||
    norm.includes("valverde") ||
    norm.includes("courtois") ||
    norm.includes("camavinga") ||
    norm.includes("tchouam") ||
    norm.includes("alexander-arnold") ||
    norm.includes("huijsen") ||
    norm.includes("endrick") ||
    norm.includes("güler") ||
    norm.includes("guler") ||
    norm.includes("mastantuono")
  ) {
    if (norm.includes("mbapp") && year <= 2023) return { club: "PSG", league: "Ligue 1" };
    if (norm.includes("bellingham") && year <= 2022) return { club: "Borussia Dortmund", league: "Bundesliga" };
    if (norm.includes("rodrygo") && year >= 2029) return { club: "Manchester City", league: "Premier League" };
    if (norm.includes("endrick") && year >= 2032) return { club: "Barcelona", league: "La Liga" };
    return { club: "Real Madrid", league: "La Liga" };
  }
  if (
    norm.includes("haaland") ||
    norm.includes("foden") ||
    norm.includes("rodri") ||
    norm.includes("dias") ||
    norm.includes("ederson") ||
    norm.includes("gvardiol") ||
    norm.includes("bernardo") ||
    norm.includes("marmoush") ||
    norm.includes("savinho") ||
    norm.includes("echeverri") ||
    norm.includes("rico lewis")
  ) {
    if (norm.includes("haaland") && year <= 2021) return { club: "Borussia Dortmund", league: "Bundesliga" };
    if (norm.includes("haaland") && year >= 2031) return { club: "Real Madrid", league: "La Liga" };
    return { club: "Manchester City", league: "Premier League" };
  }
  if (
    norm.includes("yamal") ||
    norm.includes("pedri") ||
    norm.includes("gavi") ||
    norm.includes("raphinha") ||
    norm.includes("de jong") ||
    norm.includes("cubarsí") ||
    norm.includes("cubarsi") ||
    norm.includes("ter stegen") ||
    norm.includes("balde") ||
    norm.includes("olmo") ||
    norm.includes("bernal")
  ) {
    return { club: "Barcelona", league: "La Liga" };
  }
  if (
    norm.includes("kane") ||
    norm.includes("musiala") ||
    norm.includes("kimmich") ||
    norm.includes("davies") ||
    norm.includes("olise") ||
    norm.includes("upamecano") ||
    norm.includes("pavlovic") ||
    norm.includes("pavlović")
  ) {
    if (norm.includes("kane") && year <= 2022) return { club: "Tottenham", league: "Premier League" };
    return { club: "Bayern Munich", league: "Bundesliga" };
  }
  if (norm.includes("wirtz")) {
    if (year <= 2025) return { club: "Bayer Leverkusen", league: "Bundesliga" };
    return year >= 2031 ? { club: "Bayern Munich", league: "Bundesliga" } : { club: "Liverpool", league: "Premier League" };
  }
  if (
    norm.includes("saka") ||
    norm.includes("ødegaard") ||
    norm.includes("odegaard") ||
    norm.includes("saliba") ||
    norm.includes("rice") ||
    norm.includes("havertz") ||
    norm.includes("raya") ||
    norm.includes("gabriel") ||
    norm.includes("martinelli") ||
    norm.includes("gyökeres") ||
    norm.includes("gyokeres") ||
    norm.includes("zubimendi") ||
    norm.includes("nwaneri")
  ) {
    return { club: "Arsenal", league: "Premier League" };
  }
  if (
    norm.includes("dembele") ||
    norm.includes("dembélé") ||
    norm.includes("barcola") ||
    norm.includes("hakimi") ||
    norm.includes("vitinha") ||
    norm.includes("zaïre-emery") ||
    norm.includes("zaire-emery") ||
    norm.includes("donnarumma") ||
    norm.includes("kvaratskhelia") ||
    norm.includes("doué") ||
    norm.includes("doue") ||
    norm.includes("joão neves") ||
    norm.includes("joao neves") ||
    norm.includes("nuno mendes")
  ) {
    return { club: "PSG", league: "Ligue 1" };
  }
  if (
    norm.includes("lautaro") ||
    norm.includes("thuram") ||
    norm.includes("barella") ||
    norm.includes("calhanoglu") ||
    norm.includes("çalhanoğlu") ||
    norm.includes("bastoni") ||
    norm.includes("dimarco") ||
    norm.includes("sommer")
  ) {
    return { club: "Inter Milan", league: "Serie A" };
  }
  if (norm.includes("griezmann") || norm.includes("alvarez") || norm.includes("álvarez") || norm.includes("oblak") || norm.includes("de paul")) {
    return { club: "Atlético Madrid", league: "La Liga" };
  }
  if (norm.includes("palmer") || norm.includes("caicedo") || norm.includes("enzo fern") || norm.includes("estevão") || norm.includes("estevao") || norm.includes("gusto") || norm.includes("paez") || norm.includes("páez")) {
    return { club: "Chelsea", league: "Premier League" };
  }
  if (norm.includes("bruno") || norm.includes("garnacho") || norm.includes("mainoo") || norm.includes("hojlund") || norm.includes("højlund") || norm.includes("yoro")) {
    return { club: "Manchester United", league: "Premier League" };
  }
  if (norm.includes("vlahovic") || norm.includes("vlahović") || norm.includes("koopmeiners") || norm.includes("bremer") || norm.includes("yildiz") || norm.includes("yıldız")) {
    return { club: "Juventus", league: "Serie A" };
  }
  if (norm.includes("leao") || norm.includes("leão") || norm.includes("pulisic") || norm.includes("theo hernandez") || norm.includes("maignan") || norm.includes("camarda")) {
    return { club: "AC Milan", league: "Serie A" };
  }
  if (norm.includes("isak") || norm.includes("guimaraes") || norm.includes("guimarães") || norm.includes("tonali")) {
    return year >= 2028 && norm.includes("isak") ? { club: "Arsenal", league: "Premier League" } : { club: "Newcastle United", league: "Premier League" };
  }
  if (norm.includes("xavi simons") || norm.includes("sesko") || norm.includes("šeško")) {
    return year >= 2028 ? { club: "Bayern Munich", league: "Bundesliga" } : { club: "RB Leipzig", league: "Bundesliga" };
  }

  // Deterministic club assignment for any Future World Star or unmapped contender based on name hash + era
  const ELITE_CLUB_ROSTER: { club: string; league: string }[] = [
    { club: "Real Madrid", league: "La Liga" },
    { club: "Barcelona", league: "La Liga" },
    { club: "Manchester City", league: "Premier League" },
    { club: "Bayern Munich", league: "Bundesliga" },
    { club: "Liverpool", league: "Premier League" },
    { club: "Arsenal", league: "Premier League" },
    { club: "PSG", league: "Ligue 1" },
    { club: "Inter Milan", league: "Serie A" },
    { club: "AC Milan", league: "Serie A" },
    { club: "Juventus", league: "Serie A" },
    { club: "Chelsea", league: "Premier League" },
    { club: "Atlético Madrid", league: "La Liga" },
    { club: "Manchester United", league: "Premier League" },
    { club: "Borussia Dortmund", league: "Bundesliga" },
  ];

  let hash = 0;
  for (let i = 0; i < norm.length; i++) {
    hash = (hash * 31 + norm.charCodeAt(i)) % 997;
  }
  // Allow occasional prime transfer shift every 6 years for future regens
  const transferEpoch = year >= 2032 ? Math.floor((year - 2026) / 6) : 0;
  const pick = ELITE_CLUB_ROSTER[(hash + transferEpoch * 3) % ELITE_CLUB_ROSTER.length];
  if (fallbackLeague) {
    const inLeague = ELITE_CLUB_ROSTER.filter((c) => c.league === fallbackLeague);
    if (inLeague.length > 0) {
      return inLeague[(hash + transferEpoch) % inLeague.length];
    }
  }
  return pick;
}

export function getRivalClubName(playerName: string, league?: string, year: number = 2026): string {
  return getRivalClubAndLeague(playerName, year, league).club;
}

// Simulate detailed seasonal stats for a rival candidate based on rating, position, role & era
export function generateRivalCandidate(
  name: string,
  rating: number,
  currentYear: number,
  excludeGoals: number = 0,
  overrideRole?: "scorer" | "hybrid" | "playmaker" | "defender" | "fullback" | "cb_defender" | "gk"
): AwardCandidate {
  let { position, role } = getRivalRoleAndPos(name);
  if (overrideRole) {
    role = overrideRole;
    if (overrideRole === "gk") position = "GK";
    else if (overrideRole === "fullback") position = "RB";
    else if ((overrideRole === "cb_defender" || overrideRole === "defender") && !["CB", "LB", "RB", "LWB", "RWB", "CDM"].includes(position)) position = "CB";
  }

  const currentAbility = Math.min(99, Math.max(76, Math.round(rating)));
  const consistency = Math.min(99, Math.round(74 + (currentAbility - 75) * 0.6 + Math.random() * 10));
  const injuryRisk = Math.round(12 + Math.random() * 28);
  const clutchFactor = Math.min(99, Math.round(68 + (currentAbility - 75) * 0.7 + Math.random() * 16));
  const bigMatchPerformance = Math.min(99, Math.round(68 + (currentAbility - 75) * 0.7 + Math.random() * 16));
  const reputation = Math.min(99, Math.round(currentAbility + Math.random() * 4));

  const resolvedClubInfo = getRivalClubAndLeague(name, currentYear);
  const club = resolvedClubInfo.club;
  const clubLeague = resolvedClubInfo.league;
  const isTop5League = ["La Liga", "Premier League", "Serie A", "Bundesliga", "Ligue 1"].includes(clubLeague);
  const clubTier = isTop5League ? 1 : 2;

  //Initial trophy flags (coordinated later in evaluateBallonDor across the full field)
  const wonLeague = Math.random() < (clubTier === 1 ? 0.36 : 0.25);
  const wonUcl = isTop5League && Math.random() < 0.18;
  const wonWc = currentYear % 4 === 2 ? Math.random() < 0.12 : false;

  // All-competitions match count for elite starters (League + Cup + UCL)
  const matches = Math.round(42 + Math.random() * 11);

  // Era scoring modifier (1970s-1990s slightly tighter defensive eras vs 1950s/2010s+)
  const eraGoalsMod =
    currentYear < 1966
      ? 1.12
      : currentYear < 1995
        ? 0.90
        : currentYear >= 2010 && currentYear <= 2020
          ? 1.06
          : 1.0;

  let goals = 0;
  let assists = 0;
  let cleanSheets = 0;
  let averageRating = 7.18 + (currentAbility - 80) * 0.038 + (Math.random() * 0.18 - 0.09);

  let tackles = 0;
  let interceptions = 0;
  let chancesCreated = 0;
  let keyPasses = 0;
  let creativityRating = 0;
  let savePercentage = 0;

  if (role === "scorer") {
    const isRareHistoricYear = Math.random() < 0.018 && currentAbility >= 92;
    const baseGoals = isRareHistoricYear
      ? 40 + Math.random() * 9
      : 19 + Math.max(0, currentAbility - 82) * 1.10 + (Math.random() * 7 - 3.0);
    goals = Math.max(14, Math.round(baseGoals * eraGoalsMod));
    if (excludeGoals > 0 && goals === excludeGoals) goals += 1;
    assists = Math.max(3, Math.round(4 + Math.max(0, currentAbility - 84) * 0.45 + Math.random() * 6));
    chancesCreated = Math.round(matches * (0.9 + Math.max(0, currentAbility - 80) * 0.03));
    keyPasses = Math.round(chancesCreated * 0.72);
    averageRating = 7.22 + (currentAbility - 82) * 0.032 + (goals / matches) * 0.38 + (assists / matches) * 0.20 + (Math.random() * 0.14 - 0.07);
  } else if (role === "hybrid") {
    const isMessiRonaldoPrime =
      (name.includes("Messi") || name.includes("Cristiano Ronaldo")) &&
      currentYear >= 2008 &&
      currentYear <= 2019;
    const baseGoals = isMessiRonaldoPrime
      ? 33 + Math.random() * 14
      : 15 + Math.max(0, currentAbility - 82) * 0.90 + (Math.random() * 7 - 3);
    goals = Math.max(12, Math.round(baseGoals * eraGoalsMod));
    assists = Math.max(7, Math.round(9 + Math.max(0, currentAbility - 82) * 0.65 + (Math.random() * 7 - 2)));
    chancesCreated = Math.round(matches * (1.7 + Math.max(0, currentAbility - 78) * 0.05));
    keyPasses = Math.round(chancesCreated * 0.78);
    creativityRating = Math.min(99, Math.round(74 + (currentAbility - 75) * 0.8 + Math.random() * 8));
    averageRating = 7.28 + (currentAbility - 82) * 0.034 + ((goals + assists * 0.85) / matches) * 0.36 + (Math.random() * 0.14 - 0.07);
  } else if (role === "playmaker") {
    const isScoringCam = position === "CAM";
    goals = Math.max(4, Math.round((isScoringCam ? 9 : 5) + Math.max(0, currentAbility - 83) * (isScoringCam ? 0.62 : 0.35) + (Math.random() * 6 - 2)));
    assists = Math.max(8, Math.round(11 + Math.max(0, currentAbility - 82) * 0.75 + (Math.random() * 7 - 2)));
    chancesCreated = Math.round(matches * (2.3 + Math.max(0, currentAbility - 78) * 0.07));
    keyPasses = Math.round(chancesCreated * 0.82);
    tackles = Math.round(matches * (position === "CM" ? 1.8 : 1.1));
    interceptions = Math.round(matches * (position === "CM" ? 1.3 : 0.8));
    creativityRating = Math.min(99, Math.round(78 + (currentAbility - 75) * 0.75 + Math.random() * 8));
    averageRating = 7.34 + (currentAbility - 82) * 0.038 + (assists / matches) * 0.42 + (goals / matches) * 0.25 + (Math.random() * 0.14 - 0.07);
  } else if (role === "defender" && position === "CDM") {
    // Rodri / Busquets / Matthäus / Rijkaard / Makelele CDM archetype
    goals = Math.max(2, Math.round(3 + Math.max(0, currentAbility - 84) * 0.4 + Math.random() * 4));
    assists = Math.max(4, Math.round(5 + Math.max(0, currentAbility - 84) * 0.45 + Math.random() * 5));
    cleanSheets = Math.round(matches * 0.40 + (currentAbility - 80) * 0.22 + Math.random() * 3);
    tackles = Math.round(matches * (2.6 + (currentAbility - 78) * 0.045));
    interceptions = Math.round(matches * (2.1 + (currentAbility - 78) * 0.04));
    chancesCreated = Math.round(matches * 1.25);
    keyPasses = Math.round(chancesCreated * 0.78);
    creativityRating = Math.round(72 + (currentAbility - 75) * 0.55);
    averageRating = 7.38 + (currentAbility - 82) * 0.042 + (cleanSheets / Math.max(1, matches)) * 0.35 + (Math.random() * 0.14 - 0.07);
  } else if (role === "fullback") {
    goals = Math.max(1, Math.round(2 + Math.random() * 5));
    assists = Math.max(6, Math.round(7 + Math.max(0, currentAbility - 82) * 0.52 + Math.random() * 5));
    cleanSheets = Math.round(matches * 0.38 + (currentAbility - 78) * 0.20 + Math.random() * 3);
    tackles = Math.round(matches * (2.4 + (currentAbility - 75) * 0.04));
    interceptions = Math.round(matches * (1.8 + (currentAbility - 75) * 0.04));
    chancesCreated = Math.round(matches * (1.4 + (currentAbility - 75) * 0.04));
    keyPasses = Math.round(chancesCreated * 0.78);
    creativityRating = Math.round(72 + (currentAbility - 70) * 0.5);
    averageRating = 7.32 + (currentAbility - 80) * 0.038 + (assists / 22) * 0.28 + (cleanSheets / Math.max(1, matches)) * 0.28 + (Math.random() * 0.14 - 0.07);
  } else if (role === "cb_defender" || role === "defender") {
    goals = Math.max(1, Math.round(1 + Math.random() * 4));
    assists = Math.round(Math.random() * 3);
    cleanSheets = Math.round(matches * 0.44 + (currentAbility - 78) * 0.24 + Math.random() * 3);
    tackles = Math.round(matches * (2.7 + (currentAbility - 75) * 0.05));
    interceptions = Math.round(matches * (2.3 + (currentAbility - 75) * 0.045));
    chancesCreated = Math.round(matches * 0.35);
    keyPasses = Math.round(chancesCreated * 0.55);
    creativityRating = Math.round(52 + (currentAbility - 70) * 0.4);
    averageRating = 7.36 + (currentAbility - 80) * 0.042 + (cleanSheets / Math.max(1, matches)) * 0.45 + (Math.random() * 0.14 - 0.07);
  } else if (role === "gk") {
    goals = 0;
    assists = Math.random() < 0.2 ? 1 : 0;
    cleanSheets = Math.round(matches * 0.42 + (currentAbility - 78) * 0.24 + (Math.random() * 4 - 2));
    savePercentage = Math.min(91, Math.max(68, Math.round(74 + (currentAbility - 75) * 0.52 + (Math.random() * 6 - 3))));
    averageRating = 7.12 + (currentAbility - 78) * 0.035 + (cleanSheets / Math.max(1, matches)) * 0.65 + (Math.random() * 0.14 - 0.07);
  }

  averageRating = Number(Math.min(8.65, Math.max(6.4, averageRating)).toFixed(2));
  const minutesPerGoal = goals > 0 ? (matches * 90) / goals : 9999;

  const trophies: string[] = [];
  if (wonUcl) trophies.push(currentYear < 1992 ? "European Cup" : "Champions League");
  if (wonLeague) trophies.push(`${clubLeague} Title`);
  if (wonWc) trophies.push("World Cup");

  const isTournamentYear = currentYear % 2 === 0;
  const nationalMatches = isTournamentYear ? Math.round(9 + Math.random() * 5) : Math.round(5 + Math.random() * 4);
  const nationalGoals =
    role === "scorer" || role === "hybrid"
      ? Math.max(0, Math.round((goals / Math.max(1, matches)) * nationalMatches * (wonWc ? 1.25 : 0.9)))
      : role === "playmaker"
        ? Math.max(0, Math.round(nationalMatches * (wonWc ? 0.35 : 0.2)))
        : Math.max(0, Math.round(nationalMatches * 0.08));
  const nationalAssists =
    role === "playmaker" || role === "hybrid" || role === "fullback"
      ? Math.max(0, Math.round((assists / Math.max(1, matches)) * nationalMatches * (wonWc ? 1.25 : 0.95)))
      : Math.max(0, Math.round(nationalMatches * 0.15));
  const leagueGoals = Math.round(goals * 0.72);

  return {
    name,
    isPlayer: false,
    club,
    trophies,
    position,
    age: Math.round(20 + Math.random() * 12),
    currentAbility,
    ratingValue: rating,
    goals,
    assists,
    cleanSheets,
    matches,
    minutesPerGoal,
    averageRating,
    consistency,
    injuryRisk,
    clutchFactor,
    bigMatchPerformance,
    reputation,
    wonLeague,
    wonUcl,
    wonWc,
    clubLeague,
    clubTier,
    clTOTS: wonUcl || (clubTier === 1 && averageRating >= 7.55),
    leagueTOTS: wonLeague || averageRating >= 7.45,
    tackles,
    interceptions,
    chancesCreated,
    keyPasses,
    creativityRating,
    savePercentage,
    nationalGoals,
    nationalAssists,
    nationalMatches,
    leagueGoals,
  };
}

/**
 * Calculates raw weighted voting points for a Ballon d'Or candidate.
 */
export function calculateBallonDorCandidatePoints(c: AwardCandidate, year: number): number {
  let individualPoints = 0;
  const pos = (c.position || "ST").toUpperCase();
  const isCb = pos === "CB";
  const isFb = ["LB", "RB", "LWB", "RWB"].includes(pos);
  const isGk = pos === "GK";
  const isCdm = ["CDM", "DM"].includes(pos);
  const isMid = ["CM", "CAM", "RM", "LM", "AM"].includes(pos);
  const isWinger = ["LW", "RW"].includes(pos);

  // Position-Specific Individual Excellence (Balanced 0–50 scale across all 7 archetypes)
  if (isCb) {
    const matchRatingScore = Math.max(0, (c.averageRating - 6.42) / 1.02) * 19.5;
    const csRatio = c.cleanSheets / Math.max(1, c.matches);
    const cleanSheetScore = csRatio * 15.5 + Math.min(9.5, c.cleanSheets * 0.48);
    const defPerMatch = ((c.tackles || 0) + (c.interceptions || 0)) / Math.max(1, c.matches);
    const defActivityScore = Math.min(7.5, defPerMatch * 1.45);
    const cbGoalBonus = Math.min(8.5, c.goals * 2.2 + c.assists * 1.2);

    individualPoints = matchRatingScore + cleanSheetScore + defActivityScore + cbGoalBonus;

    if ((c.wonUcl || c.wonWc || c.wonLeague) && c.cleanSheets >= 15) {
      individualPoints += 6.5;
    }
  } else if (isFb) {
    const matchRatingScore = Math.max(0, (c.averageRating - 6.45) / 1.04) * 18.5;
    const fbAssists = c.assists || 0;
    const fbGoals = c.goals || 0;
    const fbKeyPasses = c.keyPasses || fbAssists * 2.5;
    const attackingOutput = Math.min(19, fbAssists * 1.6 + fbGoals * 2.1 + fbKeyPasses * 0.08);

    const csRatio = c.cleanSheets / Math.max(1, c.matches);
    const cleanSheetScore = csRatio * 11.5 + Math.min(6.5, c.cleanSheets * 0.36);
    const defPerMatch = ((c.tackles || 0) + (c.interceptions || 0)) / Math.max(1, c.matches);
    const defActivityScore = Math.min(6, defPerMatch * 1.15);

    individualPoints = matchRatingScore + attackingOutput + cleanSheetScore + defActivityScore;

    if (fbAssists >= 7 && c.cleanSheets >= 12) {
      individualPoints += 5.0;
    }
  } else if (isGk) {
    const matchRatingScore = Math.max(0, (c.averageRating - 6.42) / 0.92) * 19.5;
    const csRatio = c.cleanSheets / Math.max(1, c.matches);
    const cleanSheetScore = csRatio * 18.5 + Math.min(11.5, c.cleanSheets * 0.54);
    const savePctScore = Math.max(0, ((c.savePercentage || 75) - 64) / 23) * 11.0;
    individualPoints = matchRatingScore + cleanSheetScore + savePctScore;
    if ((c.wonUcl || c.wonWc) && c.cleanSheets >= 17) {
      individualPoints += 6.5;
    }
  } else if (isCdm) {
    // Defensive Midfielder / Metronome Anchor (Rodri / Busquets / Matthäus / Rijkaard archetype)
    const matchRatingScore = Math.max(0, (c.averageRating - 6.48) / 1.04) * 20.0;
    const defPerMatch = ((c.tackles || 0) + (c.interceptions || 0)) / Math.max(1, c.matches);
    const defAnchorBonus = Math.min(11.5, defPerMatch * 2.1);
    const csRatio = c.cleanSheets / Math.max(1, c.matches);
    const csContribution = csRatio * 8.5;
    const outputScore = Math.min(
      15,
      ((c.goals * 1.45 + c.assists * 1.65 + (c.keyPasses || 0) * 0.12 + (c.chancesCreated || 0) * 0.09) / 18) * 14,
    );
    individualPoints = matchRatingScore + defAnchorBonus + csContribution + outputScore;
    if ((c.wonUcl || c.wonWc || c.wonLeague) && c.averageRating >= 7.28) {
      individualPoints += 6.0;
    }
  } else if (isMid) {
    // Central & Attacking Midfield Playmakers (Modrić / Zidane / De Bruyne / Bellingham / Iniesta)
    const matchRatingScore = Math.max(0, (c.averageRating - 6.55) / 1.12) * 19.5;
    const workrateBonus = Math.min(5.5, (((c.tackles || 0) + (c.interceptions || 0)) / Math.max(1, c.matches)) * 1.2);
    const outputScore =
      ((c.goals * 1.18 + c.assists * 1.55 + (c.keyPasses || 0) * 0.11 + (c.chancesCreated || 0) * 0.08) / 21) * 19;
    individualPoints = matchRatingScore + outputScore + workrateBonus;
    if ((c.wonUcl || c.wonWc) && c.averageRating >= 7.32) {
      individualPoints += 5.5;
    }
  } else if (isWinger) {
    // Wingers & Wide Forwards (LW / RW)
    const matchRatingScore = Math.max(0, (c.averageRating - 6.68) / 1.28) * 15.5;
    const wideOutput =
      ((c.goals * 0.95 + c.assists * 1.05 + (c.keyPasses || 0) * 0.06 + (c.chancesCreated || 0) * 0.05) / 33) * 24.5;
    individualPoints = matchRatingScore + wideOutput;
  } else {
    // Strikers & Centre-Forwards (ST / CF) - calibrated so 28-36 all-comp goals is elite without needing 50+
    const matchRatingScore = Math.max(0, (c.averageRating - 6.72) / 1.32) * 14.5;
    const scOutput = ((c.goals * 1.0 + c.assists * 0.68) / 34) * 25.0;
    individualPoints = matchRatingScore + scOutput;
  }

  // League strength multiplier (1950s-1970s South American / Portuguese / Soviet giants like Santos, Benfica, Dynamo Moscow are not penalized in their historical eras)
  const isTopLeague =
    ["Premier League", "La Liga", "Serie A", "Bundesliga", "Ligue 1"].includes(c.clubLeague) ||
    (year < 1995 && ["Brasileirão", "Primeira Liga", "Eredivisie", "Primera División", "European Elite"].includes(c.clubLeague));
  let tierMultiplier = c.clubTier === 1 || isTopLeague ? 1.0 : c.clubTier === 2 ? 0.55 : 0.2;
  if (!isTopLeague && year >= 1995) {
    tierMultiplier *= 0.65;
  }

  individualPoints = Math.min(56, Math.max(0, individualPoints * tierMultiplier));

  // Continental Club Performance (Champions League / Copa Libertadores)
  let uclPoints = 0;
  if (c.wonUcl) {
    uclPoints = 24;
  } else if (c.clTOTS) {
    uclPoints = 14;
  } else if (c.clubTier === 1 && c.averageRating > 7.45) {
    uclPoints = 7;
  } else if (c.clubTier === 2 && c.averageRating > 7.75) {
    uclPoints = 3;
  }

  // Domestic League Performance
  let leaguePoints = 0;
  if (c.wonLeague) leaguePoints += 8;
  const ratingThreshold = isCb || isFb || isCdm ? 6.42 : isGk ? 6.45 : isMid ? 6.60 : 6.72;
  const ratingDivisor = isCb || isFb || isCdm ? 0.92 : isGk ? 0.95 : isMid ? 1.15 : 1.32;
  const leagueRating = Math.max(0, (c.averageRating - ratingThreshold) / ratingDivisor) * 7;
  leaguePoints = Math.min(15, (leaguePoints + leagueRating) * tierMultiplier);

  // International Competitions (World Cup & Continental Cups) - Heavily rewards elite tournament campaigns!
  let intPoints = 0;
  const natGoals = c.nationalGoals ?? 0;
  const natAssists = c.nationalAssists ?? 0;
  const natGA = natGoals + natAssists;
  const isDefensiveOrMidHero = (isCb || isFb || isGk || isCdm || isMid) && (c.averageRating >= 7.35 || c.bigMatchPerformance >= 84);

  if (year % 4 === 2) {
    // FIFA World Cup Year
    const eliteWcOutputBonus = Math.min(
      11,
      natGoals * 1.45 + natAssists * 1.15 + (isDefensiveOrMidHero ? 5.5 : 0) + (c.bigMatchPerformance >= 85 ? 2.5 : 0),
    );
    if (c.wonWc) {
      // Winning the World Cup + playing at an elite level is a historic Ballon d'Or trump card (16 to 27 pts)
      intPoints = 16 + eliteWcOutputBonus;
    } else if (natGA >= 5 || (isDefensiveOrMidHero && c.clutchFactor >= 84)) {
      // World Cup Golden Ball / Silver Ball finalist carry (e.g. Modrić 2018, Mbappé 2022)
      intPoints = 9 + Math.min(7, eliteWcOutputBonus * 0.7);
    } else {
      intPoints = (c.clutchFactor > 82 ? 5 : 2.5) + Math.min(4, eliteWcOutputBonus * 0.4);
    }
  } else if (year % 4 === 0) {
    // Continental Cup Year (Euro / Copa América / AFCON / Asian Cup)
    const eliteContBonus = Math.min(
      7,
      natGoals * 1.1 + natAssists * 0.95 + (isDefensiveOrMidHero ? 4.0 : 0) + (c.bigMatchPerformance >= 85 ? 1.5 : 0),
    );
    if (c.wonWc) {
      intPoints = 11.5 + eliteContBonus;
    } else {
      intPoints = (c.wonLeague || c.clutchFactor > 80 ? 4.5 : 2.0) + Math.min(3.5, eliteContBonus * 0.5);
    }
  } else {
    // Non-tournament year international qualifiers / Nations League
    intPoints = Math.min(5, natGoals * 0.55 + natAssists * 0.45);
  }

  // Consistency & Availability
  const availability = Math.min(1.0, c.matches / 38);
  const consistencyFactor = c.consistency / 100;
  const intBonus = c.injuryRisk < 25 ? 2.0 : 0;
  const conPoints = Math.min(10, availability * 5 + consistencyFactor * 4 + intBonus);

  // Reputation & Historical Impact
  const repValue = Math.max(0, (c.reputation - 60) / 40) * 5;
  const pastWinnerAura = c.reputation > 90 ? 1 : 0;
  const reputationPoints = Math.min(5, repValue + pastWinnerAura);

  let totalWeightScore =
    individualPoints +
    uclPoints +
    leaguePoints +
    intPoints +
    conPoints +
    reputationPoints;

  const candidateOvr = c.ratingValue || c.currentAbility || 80;
  if (candidateOvr >= 96) {
    totalWeightScore += 5.0;
  } else if (candidateOvr >= 93) {
    totalWeightScore += 2.8;
  } else if (candidateOvr >= 90) {
    totalWeightScore += 1.4;
  }

  const eliteThreshold = isCb || isFb || isCdm ? 7.08 : isGk ? 6.98 : isMid ? 7.12 : 7.26;
  const goodThreshold = isCb || isFb || isCdm ? 6.65 : isGk ? 6.60 : isMid ? 6.82 : 7.05;

  if (c.matches < 20) {
    totalWeightScore *= 0.15;
  } else if (c.averageRating < goodThreshold) {
    totalWeightScore *= 0.25;
  } else if (c.averageRating < eliteThreshold) {
    totalWeightScore *= 0.68;
  } else if (c.matches < 30) {
    totalWeightScore *= 0.78;
  }

  return Math.round(totalWeightScore * 10 * (0.98 + Math.random() * 0.04));
}

/**
 * Historical Ballon d'Or nationality & club eligibility rules:
 * - Pre-1956: Not yet founded (Stanley Matthews won inaugural 1956 edition)
 * - 1956–1994: Only European players at European clubs (including naturalized Europeans like Di Stéfano & Sívori)
 * - 1995–2006: Any player of any nationality playing for a European club (George Weah 1995 reform)
 * - 2007+: Global eligibility (any nationality, any club worldwide)
 */
export function isEuropeanNationality(nation?: string, playerName?: string): boolean {
  const nName = (playerName || "").toLowerCase();
  // Naturalized European historical Ballon d'Or winners (Di Stéfano - Spain, Sívori - Italy)
  if (nName.includes("di stéfano") || nName.includes("di stefano") || nName.includes("sívori") || nName.includes("sivori")) {
    return true;
  }
  // Known non-European legends for rival candidate filtering in 1956–1994
  if (
    nName.includes("pelé") ||
    nName === "pele" ||
    nName.includes("maradona") ||
    nName.includes("garrincha") ||
    nName.includes("zico") ||
    nName.includes("romário") ||
    nName.includes("romario") ||
    nName.includes("socrates") ||
    nName.includes("sócrates") ||
    nName.includes("falcao") ||
    nName.includes("batistuta") ||
    nName.includes("kempes") ||
    nName.includes("passarella")
  ) {
    return false;
  }
  if (!nation) return true;
  const nonEuroNations = new Set([
    "brazil",
    "argentina",
    "uruguay",
    "colombia",
    "chile",
    "paraguay",
    "peru",
    "ecuador",
    "venezuela",
    "bolivia",
    "mexico",
    "usa",
    "united states",
    "canada",
    "costa rica",
    "jamaica",
    "honduras",
    "panama",
    "nigeria",
    "cameroon",
    "senegal",
    "ghana",
    "ivory coast",
    "côte d'ivoire",
    "egypt",
    "morocco",
    "algeria",
    "tunisia",
    "south africa",
    "mali",
    "liberia",
    "guinea",
    "congo",
    "dr congo",
    "zambia",
    "zimbabwe",
    "burkina faso",
    "gabon",
    "japan",
    "south korea",
    "korea republic",
    "iran",
    "saudi arabia",
    "australia",
    "qatar",
    "china",
    "uzbekistan",
    "iraq",
    "uae",
    "new zealand",
  ]);
  return !nonEuroNations.has(nation.trim().toLowerCase());
}

export function isBallonDorEligibleInYear(c: AwardCandidate, year: number): boolean {
  if (year < 1956) return false;
  if (year <= 1994) {
    return isEuropeanClubLeague(c.clubLeague) && isEuropeanNationality(c.nation, c.name);
  }
  if (year <= 2006) {
    return isEuropeanClubLeague(c.clubLeague);
  }
  return true;
}

/**
 * Evaluates the global Ballon d'Or ceremony across all provided world & client candidates.
 */
export function evaluateGlobalBallonDor(
  candidates: AwardCandidate[],
  year: number,
): {
  winner: AwardCandidate;
  standings: { candidate: AwardCandidate; points: number }[];
} {
  const eligiblePool = candidates.filter((c) => isBallonDorEligibleInYear(c, year));
  const activeCandidates = eligiblePool.length > 0 ? eligiblePool : candidates;

  const standings = activeCandidates.map((c) => ({
    candidate: c,
    points: calculateBallonDorCandidatePoints(c, year),
  }));

  standings.sort((a, b) => b.points - a.points);

  return {
    winner: standings[0]?.candidate || activeCandidates[0],
    standings,
  };
}

// 1. BALLON D'OR VOTING (Coordinated Multi-Era Trophies, Clubs & Stats)
export function evaluateBallonDor(
  playerCandidate: AwardCandidate,
  year: number,
): {
  winner: AwardCandidate;
  standings: { candidate: AwardCandidate; points: number }[];
} {
  const rivalsNames = getTopRivalsForYear(year, playerCandidate.name, 7);

  // Ensure playerCandidate has club and trophies populated
  const playerClub = playerCandidate.club || getRivalClubName(playerCandidate.name, playerCandidate.clubLeague, year);
  const playerTrophies: string[] = [...(playerCandidate.trophies || [])];
  if (playerCandidate.wonUcl && !playerTrophies.some((t) => t.includes("Champions") || t.includes("European Cup"))) {
    playerTrophies.push(year < 1992 ? "European Cup" : "Champions League");
  }
  if (playerCandidate.wonLeague && !playerTrophies.some((t) => t.includes("Title") || t.includes("League"))) {
    playerTrophies.push(`${playerCandidate.clubLeague} Title`);
  }
  if (playerCandidate.wonWc && !playerTrophies.some((t) => t.includes("World Cup") || t.includes("Euro") || t.includes("Copa"))) {
    playerTrophies.push(year % 4 === 2 ? "World Cup" : "Continental Trophy");
  }
  playerCandidate.club = playerClub;
  playerCandidate.trophies = playerTrophies;

  const rivalCandidates: AwardCandidate[] = rivalsNames.map((rival) => {
    let ratingOffset = 0;
    if (
      ["Lionel Messi", "Cristiano Ronaldo", "Pelé", "Diego Maradona", "Johan Cruyff", "Ronaldo Nazário"].includes(
        rival.name,
      )
    ) {
      ratingOffset = 2.5;
    }
    return generateRivalCandidate(rival.name, rival.rating + ratingOffset, year, playerCandidate.goals);
  });

  // Coordinate UCL & League winners realistically across the season's candidate pool
  const uclTitleName = year < 1992 ? "European Cup" : "Champions League";
  if (playerCandidate.wonUcl) {
    // Player's club won UCL: teammates share UCL, rivals at other clubs cannot also win UCL that year
    for (const rc of rivalCandidates) {
      if (rc.club === playerClub) {
        rc.wonUcl = true;
        rc.clTOTS = true;
      } else {
        rc.wonUcl = false;
      }
    }
  } else if (rivalCandidates.length > 0) {
    // Pick ONE rival club to be that season's UCL champion (weighted by rating + year seed)
    const uclWinnerIdx = (year * 7 + Math.floor(rivalCandidates[0].ratingValue)) % Math.min(4, rivalCandidates.length);
    const winningUclClub = rivalCandidates[uclWinnerIdx].club;
    for (const rc of rivalCandidates) {
      rc.wonUcl = rc.club === winningUclClub;
      if (rc.wonUcl) rc.clTOTS = true;
    }
  }

  // Coordinate Domestic League winners per league
  const leagueChampions = new Map<string, string>();
  if (playerCandidate.wonLeague && playerCandidate.clubLeague) {
    leagueChampions.set(playerCandidate.clubLeague, playerClub);
  }
  for (const rc of rivalCandidates) {
    const lg = rc.clubLeague || "La Liga";
    if (!leagueChampions.has(lg)) {
      if (lg !== playerCandidate.clubLeague || !playerCandidate.wonLeague) {
        leagueChampions.set(lg, rc.club || "Real Madrid");
      }
    }
    rc.wonLeague = leagueChampions.get(lg) === rc.club;
  }

  // Rebuild rival trophy arrays cleanly after coordination
  for (const rc of rivalCandidates) {
    const tList: string[] = [];
    if (rc.wonUcl) tList.push(uclTitleName);
    if (rc.wonLeague) tList.push(`${rc.clubLeague} Title`);
    if (rc.wonWc) tList.push(year % 4 === 2 ? "World Cup" : "Continental Trophy");
    rc.trophies = tList;
  }

  const candidates: AwardCandidate[] = [playerCandidate, ...rivalCandidates];
  return evaluateGlobalBallonDor(candidates, year);
}

// 2. FIFA THE BEST (Formula: 40% Ind, 20% Team, 15% Int, 15% Cons, 10% Rep)
export function evaluateFifaTheBest(
  playerCandidate: AwardCandidate,
  year: number,
): {
  winner: AwardCandidate;
  standings: { candidate: AwardCandidate; points: number }[];
} {
  const rivalsNames = getTopRivalsForYear(year, playerCandidate.name, 5);
  const candidates: AwardCandidate[] = [
    playerCandidate,
    ...rivalsNames.map((rival) =>
      generateRivalCandidate(rival.name, rival.rating, year),
    ),
  ];

  const standings = candidates.map((c) => {
    // 40% Individual Performance
    const isCb = c.position === "CB";
    const isFb = ["LB", "RB", "LWB", "RWB"].includes(c.position);
    const isGk = c.position === "GK";
    const isMid = ["CM", "CDM", "CAM", "RM", "LM", "AM", "DM"].includes(c.position);

    let individualPoints = 0;
    if (isCb) {
      const matchRatingScale = Math.max(0, (c.averageRating - 6.4) / 1.05) * 24;
      const csRatio = c.cleanSheets / Math.max(1, c.matches);
      const defensivePower = (csRatio * 14) + Math.min(7, c.cleanSheets * 0.35) + Math.min(6, (c.goals * 2.0));
      individualPoints = matchRatingScale + defensivePower;
    } else if (isFb) {
      const matchRatingScale = Math.max(0, (c.averageRating - 6.4) / 1.05) * 22;
      const csRatio = c.cleanSheets / Math.max(1, c.matches);
      const dualThreat = (c.assists * 1.6) + (csRatio * 10) + (c.goals * 1.9);
      individualPoints = matchRatingScale + dualThreat;
    } else if (isGk) {
      const matchRatingScale = Math.max(0, (c.averageRating - 6.45) / 1.0) * 22;
      const csRatio = c.cleanSheets / Math.max(1, c.matches);
      const saveBonus = Math.max(0, ((c.savePercentage || 75) - 65) / 25) * 8;
      individualPoints = matchRatingScale + (csRatio * 18) + saveBonus;
    } else if (isMid) {
      const matchRatingScale = Math.max(0, (c.averageRating - 6.55) / 1.15) * 22;
      const playmakingRatio = Math.min(1.0, (c.goals * 1.1 + c.assists * 1.4 + (c.keyPasses || 0) * 0.08) / 24) * 20;
      const defWork = Math.min(6, (((c.tackles || 0) + (c.interceptions || 0)) / Math.max(1, c.matches)) * 1.2);
      individualPoints = matchRatingScale + playmakingRatio + defWork;
    } else {
      const scoringRatio =
        Math.min(1.0, (c.goals * 1.0 + c.assists * 0.5) / 45) * 20;
      const matchRatingScale = Math.max(0, (c.averageRating - 6.7) / 1.5) * 20;
      individualPoints = scoringRatio + matchRatingScale;
    }
    individualPoints = Math.min(60, Math.max(0, individualPoints));

    // 20% Team Success
    let teamPoints = 0;
    if (c.wonLeague) teamPoints += 8;
    if (c.wonUcl) teamPoints += 12;
    if (!c.wonLeague && !c.wonUcl && c.clubTier === 1) teamPoints += 4;
    teamPoints = Math.min(20, teamPoints);

    // 15% International Performance (Boosted for elite World Cup / Continental performance)
    let intPoints = 0;
    const natGA = (c.nationalGoals ?? 0) + (c.nationalAssists ?? 0);
    if (c.wonWc) {
      intPoints = (year % 4 === 2 ? 16 : 12) + Math.min(6, natGA * 0.85);
    } else if (year % 4 === 2) {
      intPoints = 7 + Math.min(7, natGA * 0.9);
    } else if (year % 4 === 0) {
      intPoints = 5 + Math.min(5, natGA * 0.75);
    } else {
      intPoints = Math.round(c.clutchFactor / 25) + Math.min(3, natGA * 0.4); // Baseline
    }

    // 15% Consistency
    const consistencyPoints = Math.min(
      15,
      (c.consistency / 100) * 10 + Math.min(1.0, c.matches / 35) * 5,
    );

    // 10% Reputation
    const repPoints = Math.min(
      10,
      Math.max(0, ((c.reputation - 50) / 50) * 10),
    );

    // Penalize lower tier leagues for individual awards
    const isTopLeague = ["Premier League", "La Liga", "Serie A", "Bundesliga", "Ligue 1"].includes(c.clubLeague);
    let tierMultiplier = c.clubTier === 1 ? 1.0 : c.clubTier === 2 ? 0.6 : 0.2;
    if (!isTopLeague && c.clubTier > 1) {
      tierMultiplier *= 0.5; // Almost impossible outside Europe's top divisions unless World Cup winner
    }

    let totalScore =
      (individualPoints + teamPoints + consistencyPoints) * tierMultiplier + intPoints + repPoints;

    // Position-calibrated safety check so non-attackers aren't unfairly penalized by raw rating thresholds
    const minGoodRating = (isCb || isFb || isGk) ? 6.95 : isMid ? 7.05 : 7.20;
    const minEliteRating = (isCb || isFb || isGk) ? 7.12 : isMid ? 7.22 : 7.40;
    if (c.averageRating < minGoodRating) {
      totalScore *= 0.3;
    } else if (c.averageRating < minEliteRating) {
      totalScore *= 0.65;
    }

    const finalPoints = Math.round(
      totalScore * 10 * (0.97 + Math.random() * 0.05),
    );

    return { candidate: c, points: finalPoints };
  });

  standings.sort((a, b) => b.points - a.points);
  return { winner: standings[0].candidate, standings };
}

export function isEuropeanClubLeague(leagueName?: string): boolean {
  if (!leagueName) return false;
  const l = leagueName.toLowerCase();
  const nonEuroKeywords = [
    "mls",
    "nasl",
    "saudi",
    "qatar",
    "uae",
    "chinese",
    "j1 league",
    "k league",
    "brasileir",
    "argentin",
    "primera divisi",
    "liga mx",
    "colombia",
    "chile",
    "uruguay",
    "paraguay",
    "peru",
    "ecuador",
    "egypt",
    "morocc",
    "south africa",
    "tunisia",
    "algeria",
    "a-league",
  ];
  if (nonEuroKeywords.some((kw) => l.includes(kw))) return false;
  return true;
}

// 3. GOLDEN BOY (Inaugurated 2003 by Tuttosport; Age <= 21; European Club Only; Strict 1-Time Career Win Rule)
export function evaluateGoldenBoy(
  playerCandidate: AwardCandidate,
  year: number,
  playerPotentialLevel: number, // 80-99
  hasAlreadyWonGoldenBoy: boolean = false,
): {
  winner: AwardCandidate;
  standings: { candidate: AwardCandidate; points: number }[];
} {
  // Eligible players pool (historical & modern U-21 stars at European clubs)
  const youngStars =
    year < 2010
      ? [
          { name: "Wayne Rooney", baseRating: 84, pot: 92 },
          { name: "Lionel Messi", baseRating: 86, pot: 99 },
          { name: "Cesc Fàbregas", baseRating: 83, pot: 91 },
          { name: "Sergio Agüero", baseRating: 83, pot: 92 },
          { name: "Alexandre Pato", baseRating: 81, pot: 90 },
          { name: "Mario Balotelli", baseRating: 80, pot: 89 },
        ]
      : year < 2020
        ? [
            { name: "Mario Götze", baseRating: 83, pot: 91 },
            { name: "Isco", baseRating: 82, pot: 90 },
            { name: "Paul Pogba", baseRating: 83, pot: 92 },
            { name: "Raheem Sterling", baseRating: 81, pot: 90 },
            { name: "Kylian Mbappé", baseRating: 86, pot: 95 },
            { name: "Matthijs de Ligt", baseRating: 83, pot: 91 },
            { name: "João Félix", baseRating: 82, pot: 90 },
            { name: "Erling Haaland", baseRating: 85, pot: 94 },
          ]
        : year >= 2025
          ? [
              { name: "Lamine Yamal", baseRating: 87, pot: 96 },
              { name: "Pau Cubarsí", baseRating: 83, pot: 93 },
              { name: "Désiré Doué", baseRating: 82, pot: 92 },
              { name: "Warren Zaïre-Emery", baseRating: 82, pot: 91 },
              { name: "João Neves", baseRating: 83, pot: 91 },
              { name: "Endrick", baseRating: 80, pot: 92 },
              { name: "Estevão Willian", baseRating: 80, pot: 93 },
              { name: "Arda Güler", baseRating: 81, pot: 90 },
              { name: "Kobbie Mainoo", baseRating: 80, pot: 89 },
              { name: "Dean Huijsen", baseRating: 80, pot: 90 },
              { name: "Geovany Quenda", baseRating: 78, pot: 90 },
              { name: "Franco Mastantuono", baseRating: 78, pot: 91 },
            ]
          : [
              { name: "Gavi", baseRating: 81, pot: 90 },
              { name: "Pedri", baseRating: 83, pot: 92 },
              { name: "Jude Bellingham", baseRating: 84, pot: 93 },
              { name: "Jamal Musiala", baseRating: 83, pot: 92 },
              { name: "Eduardo Camavinga", baseRating: 81, pot: 89 },
              { name: "Warren Zaïre-Emery", baseRating: 78, pot: 89 },
              { name: "Lamine Yamal", baseRating: 82, pot: 95 },
              { name: "Florian Wirtz", baseRating: 82, pot: 91 },
              { name: "Alejandro Garnacho", baseRating: 78, pot: 88 },
              { name: "Arda Güler", baseRating: 77, pot: 89 },
              { name: "Endrick", baseRating: 76, pot: 91 },
              { name: "Kobbie Mainoo", baseRating: 77, pot: 88 },
            ];

  const candidates: { c: AwardCandidate; pot: number }[] = [];

  // Add player ONLY if year >= 2003, age <= 21, at a European club, and hasn't already won Golden Boy
  const playerEligible =
    year >= 2003 &&
    playerCandidate.age <= 21 &&
    !hasAlreadyWonGoldenBoy &&
    isEuropeanClubLeague(playerCandidate.clubLeague);

  if (playerEligible) {
    candidates.push({ c: playerCandidate, pot: playerPotentialLevel });
  }

  // Populate young rivals
  youngStars.forEach((star) => {
    if (star.name.toLowerCase() === playerCandidate.name.toLowerCase()) return;
    const age = Math.round(17 + Math.random() * 4);
    const generated = generateRivalCandidate(
      star.name,
      star.baseRating + Math.random() * 4,
      year,
    );
    generated.age = age;
    candidates.push({ c: generated, pot: star.pot });
  });

  const standings = candidates.map(({ c, pot }) => {
    const isDefOrGk = ["GK", "CB", "LB", "RB", "LWB", "RWB"].includes(
      c.position,
    );
    let individualPoints = 0;
    if (isDefOrGk) {
      individualPoints = Math.max(0, (c.averageRating - 6.5) / 1.1) * 40;
    } else {
      const attackerOutput = Math.min(1.0, (c.goals + c.assists) / 20) * 20;
      const matchRatingRatio = Math.max(0, (c.averageRating - 6.6) / 1.4) * 20;
      individualPoints = attackerOutput + matchRatingRatio;
    }
    individualPoints = Math.min(60, Math.max(0, individualPoints));

    const growthGap = Math.max(1, pot - c.currentAbility);
    const growthPoints = Math.min(25, growthGap * 1.5 + pot / 10);
    const playPoints = Math.min(20, (c.matches / 38) * 20);

    let teamPoints = 0;
    if (c.wonLeague) teamPoints += 5;
    if (c.wonUcl) teamPoints += 5;
    if (c.clubTier === 1) teamPoints += 5;
    teamPoints = Math.min(15, teamPoints);

    const totalGBPercentage =
      individualPoints + growthPoints + playPoints + teamPoints;
    const finalPoints = Math.round(
      totalGBPercentage * 10 * (0.95 + Math.random() * 0.1),
    );

    return { candidate: c, points: finalPoints };
  });

  standings.sort((a, b) => b.points - a.points);
  return { winner: standings[0].candidate, standings };
}

// 3B. KOPA TROPHY (Inaugurated 2018 by France Football; Age <= 21; Global U-21 Eligibility including Americas/Asia/Europe)
export function evaluateKopaTrophy(
  playerCandidate: AwardCandidate,
  year: number,
  playerPotentialLevel: number,
): {
  winner: AwardCandidate;
  standings: { candidate: AwardCandidate; points: number }[];
} {
  const globalU21Stars =
    year >= 2025
      ? [
          { name: "Lamine Yamal", baseRating: 87, pot: 96 },
          { name: "Estevão Willian", baseRating: 82, pot: 94 },
          { name: "Pau Cubarsí", baseRating: 83, pot: 93 },
          { name: "Endrick", baseRating: 81, pot: 92 },
          { name: "Warren Zaïre-Emery", baseRating: 82, pot: 91 },
          { name: "João Neves", baseRating: 83, pot: 91 },
          { name: "Arda Güler", baseRating: 81, pot: 91 },
          { name: "Franco Mastantuono", baseRating: 80, pot: 92 },
          { name: "Claudio Echeverri", baseRating: 79, pot: 90 },
          { name: "Kobbie Mainoo", baseRating: 80, pot: 89 },
        ]
      : [
          { name: "Kylian Mbappé", baseRating: 86, pot: 95 },
          { name: "Matthijs de Ligt", baseRating: 83, pot: 91 },
          { name: "Pedri", baseRating: 83, pot: 92 },
          { name: "Gavi", baseRating: 81, pot: 90 },
          { name: "Jude Bellingham", baseRating: 85, pot: 94 },
          { name: "Jamal Musiala", baseRating: 83, pot: 92 },
          { name: "Eduardo Camavinga", baseRating: 81, pot: 90 },
          { name: "Vinícius Júnior", baseRating: 82, pot: 93 },
        ];

  const candidates: { c: AwardCandidate; pot: number }[] = [];
  if (year >= 2018 && playerCandidate.age <= 21) {
    candidates.push({ c: playerCandidate, pot: playerPotentialLevel });
  }

  globalU21Stars.forEach((star) => {
    if (star.name.toLowerCase() === playerCandidate.name.toLowerCase()) return;
    const generated = generateRivalCandidate(
      star.name,
      star.baseRating + Math.random() * 4,
      year,
    );
    generated.age = Math.round(17 + Math.random() * 4);
    candidates.push({ c: generated, pot: star.pot });
  });

  const standings = candidates.map(({ c, pot }) => {
    const isDefOrGk = ["GK", "CB", "LB", "RB", "LWB", "RWB"].includes(
      c.position,
    );
    const natGA = (c.nationalGoals || 0) + (c.nationalAssists || 0);
    let perfPoints = isDefOrGk
      ? Math.max(0, (c.averageRating - 6.45) / 1.05) * 45 +
        Math.min(12, c.cleanSheets * 0.6)
      : Math.min(28, (c.goals + c.assists) * 1.15) +
        Math.max(0, (c.averageRating - 6.55) / 1.25) * 26;

    perfPoints = Math.min(55, Math.max(0, perfPoints));
    const intlPoints =
      (c.wonWc ? 15 : 0) + Math.min(10, natGA * 1.5);
    const teamPoints =
      (c.wonUcl ? 10 : 0) + (c.wonLeague ? 6 : 0) + (c.clubTier === 1 ? 4 : 0);
    const potPoints = Math.min(15, (pot - 75) * 0.65);

    const score =
      (perfPoints + intlPoints + teamPoints + potPoints) *
      (0.96 + Math.random() * 0.08);
    return { candidate: c, points: Math.round(score * 10) };
  });

  standings.sort((a, b) => b.points - a.points);
  return { winner: standings[0].candidate, standings };
}

// 4. LEAGUE PLAYER OF THE SEASON (40% match rating, 25% statistics output, 20% trophies, 15% consistency)
export function evaluateLeaguePlayerOfSeason(
  playerCandidate: AwardCandidate,
  year: number,
): {
  winner: AwardCandidate;
  standings: { candidate: AwardCandidate; points: number }[];
} {
  const rivalsNames = getTopRivalsForYear(year, playerCandidate.name, 4);
  const candidates: AwardCandidate[] = [
    playerCandidate,
    ...rivalsNames.map((rival) => {
      const generated = generateRivalCandidate(
        rival.name,
        rival.rating,
        year,
      );
      generated.clubLeague = playerCandidate.clubLeague; // Must be in the same league!
      return generated;
    }),
  ];

  const standings = candidates.map((c) => {
    // 40% Average Rating
    const artPoints = Math.min(
      40,
      Math.max(0, (c.averageRating - 6.5) / 1.3) * 40,
    );

    // 25% Statistics Output / Position Impact
    let statPoints = 0;
    const isDef = ["GK", "CB", "LB", "RB", "LWB", "RWB"].includes(c.position);
    const isMid = ["CM", "CDM", "CAM", "RM", "LM", "AM", "DM"].includes(
      c.position,
    );

    if (isDef) {
      const tackleIncRatio =
        Math.min(1.0, (c.tackles + c.interceptions) / (c.matches || 1) / 4.0) *
        12;
      const csRatio = Math.min(1.0, c.cleanSheets / 16) * 13;
      statPoints = tackleIncRatio + csRatio;
    } else if (isMid) {
      const gRatio = Math.min(1.0, c.goals / 8) * 10;
      const aRatio = Math.min(1.0, c.assists / 14) * 15;
      statPoints = gRatio + aRatio;
    } else {
      const gRatio = Math.min(1.0, c.goals / 22) * 15;
      const aRatio = Math.min(1.0, c.assists / 10) * 10;
      statPoints = gRatio + aRatio;
    }
    statPoints = Math.min(25, statPoints);

    // 20% Team Success
    let teamPoints = 0;
    if (c.wonLeague) teamPoints = 20;
    else if (c.clubTier === 1) teamPoints = 12;
    else teamPoints = 5;

    // 15% Consistency
    const consPoints = Math.min(
      15,
      (c.consistency / 100) * 10 + Math.min(1.0, c.matches / 32) * 5,
    );

    const totalPlayerOfSeasonScore =
      artPoints + statPoints + teamPoints + consPoints;
    const finalPoints = Math.round(
      totalPlayerOfSeasonScore * 10 * (0.97 + Math.random() * 0.05),
    );

    return { candidate: c, points: finalPoints };
  });

  standings.sort((a, b) => b.points - a.points);
  return { winner: standings[0].candidate, standings };
}

// 5. TEAM OF THE SEASON SELECTION - Strong playing time, elite ratings, zero reputation placeholders
export function checkTeamOfTheSeasonPass(
  matches: number,
  averageRating: number,
  goals: number,
  assists: number,
  cleanSheets: number,
  tackles: number,
  interceptions: number,
  position: string,
  consistency: number,
  wonLeague: boolean,
): boolean {
  // Hard Filter: Players with poor seasons must never be selected simply because of reputation!
  if (matches < 20 || averageRating < 7.15) {
    return false;
  }

  const pos = (position || "ST").toUpperCase();
  const isDefOrGk = ["GK", "CB", "LB", "RB", "LWB", "RWB"].includes(pos);
  const isMid = ["CM", "CDM", "CAM", "RM", "LM", "AM", "DM"].includes(pos);

  let score = averageRating * 10;
  score += consistency / 45;
  if (wonLeague) score += 2;

  if (isDefOrGk) {
    const defensiveOutput =
      cleanSheets * 0.35 + ((tackles + interceptions) / matches) * 3.5;
    return score >= 72.8 && defensiveOutput >= 3.5;
  } else if (isMid) {
    const midOutput = goals + assists;
    return score >= 73.2 && (midOutput >= 6 || averageRating >= 7.25);
  } else {
    const attackOutput = goals * 1.0 + assists * 0.7;
    return score >= 73.5 && (attackOutput >= 11 || goals >= 9);
  }
}

// 6. GOLDEN BOOT (Domestic Top Scorer - purely based on goals with tie breakers & shared boot support)
export function evaluateGoldenBoot(
  players: {
    name: string;
    goals: number;
    matches: number;
    averageRating: number;
  }[],
): { winner: any; standings: any[]; isTiedTopScorer?: boolean } {
  const standings = [...players].sort((a, b) => {
    if (b.goals !== a.goals) {
      return b.goals - a.goals; // 1. Purely based on goals
    }
    if (a.matches !== b.matches) {
      return a.matches - b.matches; // 2. Tie breaker: Fewer Matches
    }

    // Minutes per goal evaluation
    const mpgA = (a.matches * 90) / (a.goals || 1);
    const mpgB = (b.matches * 90) / (b.goals || 1);
    if (mpgA !== mpgB) {
      return mpgA - mpgB; // 3. Tie breaker: Better Minutes per Goal (lower is better)
    }

    return b.averageRating - a.averageRating; // 4. Tie breaker: Average Rating
  });

  const topGoals = standings[0]?.goals ?? 0;
  const isTiedTopScorer =
    standings.length > 1 && standings[1].goals === topGoals && topGoals > 0;

  return {
    winner: standings[0],
    standings,
    isTiedTopScorer,
  };
}

// League-and-Era Scoring Calibration Profile for Domestic Golden Boot & European Golden Shoe
export function getLeagueGoldenBootCalibration(
  leagueName?: string,
  year: number = 2024,
  overrideMatches?: number
): {
  defaultMatches: number;
  scoringIndex: number;
  outlierBoost: number;
  avgExpectedWinner: number;
} {
  const l = (leagueName || "Premier League").toLowerCase();

  let defaultMatches = 38;
  let scoringIndex = 1.0;
  let outlierBoost = 0.0;

  // Historical era scoring curve
  const eraCurve =
    year < 1962
      ? 1.08
      : year < 1978
        ? 0.96
        : year < 1992
          ? 0.89
          : year < 2005
            ? 0.94
            : year < 2020
              ? 1.02
              : 1.04;

  if (
    l.includes("bundesliga") &&
    !l.includes("2.") &&
    !l.includes("austrian")
  ) {
    defaultMatches = year < 1966 ? 30 : 34;
    scoringIndex = 1.08 * (year >= 1968 && year <= 1978 ? 1.06 : eraCurve);
    outlierBoost = year >= 1970 && year <= 1974 ? 5 : year >= 2019 ? 4 : 1.5;
  } else if (
    l.includes("eredivisie")
  ) {
    defaultMatches = 34;
    scoringIndex = 1.15 * eraCurve;
    outlierBoost = 2.0;
  } else if (
    l.includes("primeira liga") ||
    l.includes("liga portugal") ||
    l.includes("primeira divisão")
  ) {
    defaultMatches = year < 1987 ? 30 : year < 2014 ? 30 : 34;
    scoringIndex = 1.04 * eraCurve;
    outlierBoost = 1.5;
  } else if (l.includes("serie a") && !l.includes("brasil") && !l.includes("ecuador")) {
    defaultMatches = year < 1967 ? 34 : year < 1988 ? 30 : year < 2004 ? 34 : 38;
    // Serie A famously defensive in 1965-2002 (Capocannoniere often 17-24 goals)
    const serieAEraAdj =
      year <= 1998 ? 0.85 : year <= 2014 ? 0.93 : 1.01;
    scoringIndex = serieAEraAdj;
    outlierBoost = year >= 2015 ? 2.5 : 0;
  } else if (l.includes("la liga") || l.includes("primera división de españa")) {
    defaultMatches = year < 1971 ? 30 : year < 1987 ? 34 : 38;
    const laLigaEraAdj =
      year >= 2009 && year <= 2019
        ? 1.11 // Messi / CR7 / Suarez golden scoring era
        : year < 1970
          ? 1.04
          : 0.96 * eraCurve;
    scoringIndex = laLigaEraAdj;
    outlierBoost = year >= 2009 && year <= 2018 ? 6 : 1.5;
  } else if (
    (l.includes("premier league") || l.includes("first division")) &&
    !l.includes("scottish") &&
    !l.includes("russian") &&
    !l.includes("ukrainian")
  ) {
    defaultMatches = year < 1988 ? 42 : year < 1995 ? 42 : 38;
    scoringIndex = year >= 2021 ? 1.04 : 0.98 * eraCurve;
    outlierBoost = year >= 2017 ? 2.5 : 1.0;
  } else if (l.includes("ligue 1") || (l.includes("division 1") && !l.includes("alger"))) {
    defaultMatches = year < 2023 ? 38 : 34;
    scoringIndex = year >= 2013 ? 1.01 : 0.90 * eraCurve;
    outlierBoost = year >= 2015 ? 2.5 : 0;
  } else if (
    l.includes("championship") ||
    l.includes("league one") ||
    l.includes("league two")
  ) {
    defaultMatches = 46;
    scoringIndex = 0.94 * eraCurve;
  } else if (
    l.includes("2. bundesliga") ||
    l.includes("segunda") ||
    l.includes("serie b") ||
    l.includes("ligue 2")
  ) {
    defaultMatches = l.includes("2. bundesliga") ? 34 : 42;
    scoringIndex = 0.92 * eraCurve;
  } else if (
    l.includes("belgian") ||
    l.includes("turk") ||
    l.includes("süper lig") ||
    l.includes("scottish") ||
    l.includes("austrian") ||
    l.includes("swiss")
  ) {
    defaultMatches = 34;
    scoringIndex = 1.03 * eraCurve;
  } else {
    defaultMatches = 34;
    scoringIndex = 0.96 * eraCurve;
  }

  const effectiveMatches = overrideMatches && overrideMatches >= 24 ? overrideMatches : defaultMatches;
  const matchScale = Math.max(0.75, Math.min(1.18, effectiveMatches / 38));
  const avgExpectedWinner = Math.round(25.5 * matchScale * scoringIndex);

  return {
    defaultMatches: effectiveMatches,
    scoringIndex,
    outlierBoost,
    avgExpectedWinner: Math.max(16, avgExpectedWinner),
  };
}

export function generateCalibratedGoldenBootCandidates(opts: {
  playerName: string;
  playerGoals: number;
  playerMatches: number;
  playerAvgRating: number;
  leagueName?: string;
  year: number;
  baseLeagueMatches?: number;
  prevGoldenBoots?: number;
  rivals: { name: string; rating: number }[];
}): { name: string; goals: number; matches: number; averageRating: number }[] {
  const {
    playerName,
    playerGoals,
    playerMatches,
    playerAvgRating,
    leagueName,
    year,
    baseLeagueMatches,
    prevGoldenBoots = 0,
    rivals,
  } = opts;

  const cal = getLeagueGoldenBootCalibration(leagueName, year, baseLeagueMatches);
  const matchScale = Math.max(0.75, Math.min(1.18, cal.defaultMatches / 38));
  const rivalAdaptation = Math.min(2.2, prevGoldenBoots * 0.45);
  const maxRealisticGoals = Math.max(26, Math.round(cal.defaultMatches * 1.16));

  const rivalCandidates = rivals.slice(0, 5).map((r, idx) => {
    const ratingEdge = Math.max(-2, (r.rating - 85) * 0.55);
    const deterministicWave =
      idx % 2 === 0
        ? Math.sin(year * 1.37 + idx * 2.13 + r.rating * 0.19) * 2.4
        : Math.cos(year * 1.19 + idx * 1.87 + r.rating * 0.23) * 2.1;

    let baseRaw = 24.5;
    const isRareHistoricOutlier =
      idx === 0 &&
      r.rating >= 91 &&
      Math.sin(year * 1.73 + r.rating) > 0.955;

    if (idx === 0) {
      baseRaw =
        (isRareHistoricOutlier ? 33.5 + cal.outlierBoost : 25.0 + cal.outlierBoost * 0.35) +
        ratingEdge +
        deterministicWave +
        rivalAdaptation +
        (Math.random() * 2.2 - 1.1);
    } else if (idx === 1) {
      baseRaw = 23.0 + ratingEdge * 0.85 + deterministicWave * 0.9 + rivalAdaptation * 0.35;
    } else if (idx === 2) {
      baseRaw = 20.8 + ratingEdge * 0.7 + deterministicWave * 0.8;
    } else {
      baseRaw = 18.5 + ratingEdge * 0.55 + deterministicWave * 0.75;
    }

    const scaledGoals = Math.round(baseRaw * matchScale * cal.scoringIndex);
    const minFloor = Math.max(13, Math.round(16 * matchScale));
    const goals = Math.max(minFloor, Math.min(maxRealisticGoals, scaledGoals));
    const matchesPlayed = Math.max(
      18,
      Math.min(cal.defaultMatches, cal.defaultMatches - (idx % 4) - (isRareHistoricOutlier ? 0 : 1))
    );

    return {
      name: r.name,
      goals,
      matches: matchesPlayed,
      averageRating: Number((7.28 + Math.max(0, r.rating - 80) * 0.016).toFixed(2)),
    };
  });

  return [
    {
      name: playerName,
      goals: playerGoals,
      matches: playerMatches,
      averageRating: playerAvgRating,
    },
    ...rivalCandidates,
  ];
}

// 6B. EUROPEAN GOLDEN SHOE (Soulier d'Or - Official UEFA 2.0x / 1.5x / 1.0x League Coefficient Weights)
export function getLeagueGoldenShoeFactor(leagueName?: string): number {
  if (!leagueName) return 1.0;
  const l = leagueName.toLowerCase();

  // Second divisions and lower tiers always carry 1.0x (never 2.0x or 1.5x)
  if (
    l.includes("championship") ||
    l.includes("segunda") ||
    l.includes("la liga 2") ||
    l.includes("serie b") ||
    l.includes("série b") ||
    l.includes("2. bundesliga") ||
    l.includes("ligue 2") ||
    l.includes("league one") ||
    l.includes("league two") ||
    l.includes("eerste divisie") ||
    l.includes("liga portugal 2")
  ) {
    return 1.0;
  }

  // UEFA Top 5 Leagues (Rank 1-5): 2.0x points per goal
  if (
    ((l.includes("premier league") || l.includes("first division")) &&
      !l.includes("scottish") &&
      !l.includes("russian") &&
      !l.includes("ukrainian")) ||
    l.includes("la liga") ||
    l.includes("primera división de españa") ||
    (l.includes("serie a") && !l.includes("brasil") && !l.includes("ecuador")) ||
    ((l.includes("bundesliga") || l.includes("oberliga")) && !l.includes("austrian")) ||
    ((l.includes("ligue 1") || l.includes("division 1")) && !l.includes("alger") && !l.includes("tunis"))
  ) {
    return 2.0;
  }

  // UEFA Ranks 6-21 Leagues: 1.5x points per goal
  if (
    l.includes("eredivisie") ||
    l.includes("portugal") ||
    l.includes("primeira liga") ||
    l.includes("primeira divisão") ||
    l.includes("belgian") ||
    l.includes("jupiler") ||
    l.includes("turk") ||
    l.includes("süper lig") ||
    l.includes("scottish") ||
    l.includes("austrian") ||
    l.includes("swiss") ||
    l.includes("czech") ||
    l.includes("fortuna liga") ||
    l.includes("danish") ||
    l.includes("superliga") ||
    l.includes("greek") ||
    l.includes("norwegian") ||
    l.includes("eliteserien") ||
    l.includes("polish") ||
    l.includes("ekstraklasa") ||
    l.includes("ukrainian") ||
    l.includes("russian premier") ||
    l.includes("croatian") ||
    l.includes("hnl") ||
    l.includes("serbian") ||
    l.includes("allsvenskan") ||
    l.includes("swedish") ||
    l.includes("israeli") ||
    l.includes("cypriot")
  ) {
    return 1.5;
  }

  // Remaining European Leagues (Rank 22+): 1.0x points per goal
  return 1.0;
}

export function evaluateEuropeanGoldenShoe(
  player: { name: string; goals: number; leagueName: string; matches: number },
  year: number
): {
  winner: { name: string; league: string; goals: number; factor: number; points: number };
  standings: { name: string; league: string; goals: number; factor: number; points: number }[];
} {
  const playerFactor = getLeagueGoldenShoeFactor(player.leagueName);
  const playerPoints = player.goals * playerFactor;

  const rawRivals = getTopRivalsForYear(year, player.name, 8);
  // Realistic European-wide distribution spanning Top 5 (2.0x) and Ranks 6-21 (1.5x) + Rank 22+ (1.0x)
  const europeanChallengerLeagues = [
    "Premier League",
    "La Liga",
    "Bundesliga",
    "Serie A",
    "Ligue 1",
    "Eredivisie",
    "Primeira Liga",
    "Belgian Pro League",
  ];

  const rivalCandidates = rawRivals.map((r, i) => {
    const rivalLeague = europeanChallengerLeagues[i % europeanChallengerLeagues.length];
    const factor = getLeagueGoldenShoeFactor(rivalLeague);
    const cal = getLeagueGoldenBootCalibration(rivalLeague, year);
    const matchScale = Math.max(0.75, Math.min(1.12, cal.defaultMatches / 38));

    let baseRaw: number;
    const isRareHistoricGoldenShoe =
      i <= 1 && Math.sin(year * 1.73 + r.rating + i) > 0.96 && r.rating >= 92;

    if (isRareHistoricGoldenShoe) {
      // Very rare Messi / Cristiano / Lewandowski / Haaland 37–44 league goal outlier season
      baseRaw = 36 + cal.outlierBoost * 0.65 + (r.rating - 91) * 0.8 + Math.abs(Math.cos(year * 1.3)) * 3.5;
    } else if (factor === 1.5) {
      // Top scorers in 1.5x leagues (Eredivisie / Primeira Liga / Belgium) often post high goal counts (28–36G = 42–54 pts)
      baseRaw = 27.5 + Math.max(0, r.rating - 83) * 0.55 + Math.sin(year * 1.2 + i * 2.4) * 3.2;
    } else if (i <= 1) {
      // Pace-setting Top 5 striker (27–33 league goals = 54–66 pts)
      baseRaw = 26.5 + Math.max(0, r.rating - 85) * 0.6 + Math.sin(year * 1.1 + i * 2.3) * 2.8;
    } else {
      // Supporting Top 5 Golden Shoe challengers (23–29 league goals)
      baseRaw = 23.0 + Math.max(0, r.rating - 84) * 0.5 + Math.cos(year * 0.9 + i * 1.7) * 2.5;
    }

    const scaledGoals = Math.round(baseRaw * matchScale * cal.scoringIndex);
    const maxCap = Math.min(46, Math.round(cal.defaultMatches * 1.16));
    const goals = Math.max(18, Math.min(maxCap, scaledGoals));
    const points = Number((goals * factor).toFixed(1));
    return {
      name: r.name,
      league: rivalLeague,
      goals,
      factor,
      points,
    };
  });

  const playerEligibleForShoe =
    year >= 1968 && isEuropeanClubLeague(player.leagueName);

  const candidates = [
    ...(playerEligibleForShoe
      ? [
          {
            name: player.name,
            league: player.leagueName || "Domestic League",
            goals: player.goals,
            factor: playerFactor,
            points: Number(playerPoints.toFixed(1)),
          },
        ]
      : []),
    ...rivalCandidates,
  ];

  candidates.sort((a, b) => b.points - a.points || b.goals - a.goals);

  return {
    winner: candidates[0],
    standings: candidates,
  };
}

// 7. PLAYMAKER AWARD - Evaluates Assists, Chances Created, Key Passes, Creativity rating
export function evaluatePlaymakerAward(
  playerCandidate: AwardCandidate,
  year: number,
): {
  winner: AwardCandidate;
  standings: { candidate: AwardCandidate; score: number }[];
} {
  const creativeRivals = getTopRivalsForYear(year, playerCandidate.name, 4);
  const candidates = [
    playerCandidate,
    ...creativeRivals.map((rival) => {
      const generatedRival = generateRivalCandidate(rival.name, rival.rating, year);

      // Make them midfield/hybrid role for high assists
      if (
        !["scorer", "hybrid", "playmaker"].includes(
          getRivalRoleAndPos(rival.name).role,
        )
      ) {
        generatedRival.position = "CAM";
        generatedRival.assists = Math.round(8 + Math.random() * 11);
        generatedRival.chancesCreated = Math.round(
          generatedRival.matches * (2.0 + Math.random() * 1.5),
        );
        generatedRival.keyPasses = Math.round(generatedRival.chancesCreated * 0.8);
        generatedRival.creativityRating = 80 + Math.random() * 18;
      }
      return generatedRival;
    }),
  ];

  const standings = candidates.map((c) => {
    // Evaluates Assists (40%), Chances Created (25%), Key Passes (20%), Creativity Rating (15%)
    const assistScore = Math.min(40, (c.assists / 20) * 40);
    const chancesScore = Math.min(25, (c.chancesCreated / 80) * 25);
    const keyPassScore = Math.min(20, (c.keyPasses / 60) * 20);
    const creativityScore = Math.min(15, (c.creativityRating / 100) * 15);

    const totalCreativeScore =
      assistScore + chancesScore + keyPassScore + creativityScore;
    return {
      candidate: c,
      score: Math.round(totalCreativeScore * 10),
    };
  });

  standings.sort((a, b) => b.score - a.score);
  return { winner: standings[0].candidate, standings };
}

// 8. GOALKEEPER AWARDS - Clean Sheets, Save Percentage, Average Rating, Big Matches
export function evaluateGoalkeeperAwards(
  playerCandidate: AwardCandidate,
  year: number,
): {
  winner: AwardCandidate;
  standings: { candidate: AwardCandidate; score: number }[];
} {
  let eraGks: string[] = [];
  if (year < 1980) {
    eraGks = ["Lev Yashin", "Gordon Banks", "Sepp Maier", "Dino Zoff", "Ray Clemence"];
  } else if (year < 2000) {
    eraGks = ["Peter Schmeichel", "Oliver Kahn", "Michel Preud'homme", "Walter Zenga", "Andoni Zubizarreta"];
  } else if (year < 2012) {
    eraGks = ["Gianluigi Buffon", "Iker Casillas", "Edwin van der Sar", "Petr Cech", "Victor Valdes"];
  } else {
    eraGks = ["Manuel Neuer", "Thibaut Courtois", "Alisson Becker", "Jan Oblak", "Marc-André ter Stegen", "Ederson", "Gianluigi Donnarumma"];
  }

  const candidates: AwardCandidate[] = [];

  // Only include player candidate if their position is actually Goalkeeper (GK)
  if (playerCandidate.position === "GK") {
    candidates.push(playerCandidate);
  }

  eraGks.forEach((name) => {
    if (name.toLowerCase() !== playerCandidate.name.toLowerCase()) {
      const rating = 85 + Math.random() * 8; // 85-93 rating for elite keepers
      const generatedRival = generateRivalCandidate(name, rating, year, 0, "gk");
      candidates.push(generatedRival);
    }
  });

  const standings = candidates.map((c) => {
    if (c.matches < 15) return { candidate: c, score: 0 };
    // 35% Clean Sheets, 30% Save %, 20% averageRating, 15% Big Match performance
    const csRatio = c.matches > 0 ? c.cleanSheets / c.matches : 0;
    const csScore = Math.min(35, (csRatio / 0.52) * 35);
    const saveScore = Math.min(30, ((Math.max(50, c.savePercentage) - 50) / 38) * 30);
    const ratingScore = Math.min(20, ((Math.max(6.0, c.averageRating) - 6.0) / 1.8) * 20);
    const bigMatchScore = Math.min(15, (c.bigMatchPerformance / 100) * 15);

    const totalGkScore = csScore + saveScore + ratingScore + bigMatchScore;
    return {
      candidate: c,
      score: Math.round(totalGkScore * 10),
    };
  });

  standings.sort((a, b) => b.score - a.score);
  return { winner: standings[0].candidate, standings };
}

// 9. DEFENDER AWARDS - Tackles, Interceptions, Clean sheets, Team Success, Defensive Rating
export function evaluateDefenderAwards(
  playerCandidate: AwardCandidate,
  year: number,
): {
  winner: AwardCandidate;
  standings: { candidate: AwardCandidate; score: number }[];
} {
  const candidates: AwardCandidate[] = [];
  const isRealDefender = ["CB", "LB", "RB", "LWB", "RWB"].includes(playerCandidate.position || "");
  if (isRealDefender) {
    candidates.push(playerCandidate);
  }

  let eraDefenders: string[] = [];
  if (year < 1980) {
    eraDefenders = ["Franz Beckenbauer", "Bobby Moore", "Gaetano Scirea", "Ruud Krol", "Daniel Passarella"];
  } else if (year < 2005) {
    eraDefenders = ["Paolo Maldini", "Franco Baresi", "Alessandro Nesta", "Fabio Cannavaro", "Roberto Carlos", "Lilian Thuram"];
  } else if (year < 2016) {
    eraDefenders = ["Sergio Ramos", "Philipp Lahm", "Carles Puyol", "John Terry", "Rio Ferdinand", "Thiago Silva"];
  } else {
    eraDefenders = ["Virgil van Dijk", "Ruben Dias", "Marquinhos", "Alphonso Davies", "Trent Alexander-Arnold", "Antonio Rüdiger", "Alessandro Bastoni"];
  }

  eraDefenders.forEach((name) => {
    if (name.toLowerCase() !== playerCandidate.name.toLowerCase()) {
      const baseRivalRating = 87 + Math.random() * 7;
      const generatedRival = generateRivalCandidate(name, baseRivalRating, year, 0, "defender");
      candidates.push(generatedRival);
    }
  });

  const standings = candidates.map((c) => {
    // 30% Defensive Rating, 25% Tackles, 20% Interceptions, 15% Clean Sheets, 10% Team Success
    const ratingScore = Math.min(30, Math.max(0, ((c.averageRating - 6.6) / 1.3) * 30));

    // Per match averages
    const tacklesPerMatch = c.tackles / (c.matches || 1);
    const interceptsPerMatch = c.interceptions / (c.matches || 1);

    const tackleScore = Math.min(25, (tacklesPerMatch / 3.6) * 25);
    const interceptScore = Math.min(20, (interceptsPerMatch / 3.0) * 20);
    const csScore = Math.min(15, (c.cleanSheets / 20) * 15);

    let successScore = 0;
    if (c.wonLeague) successScore += 5;
    if (c.wonUcl) successScore += 5;

    const totalDefScore =
      ratingScore + tackleScore + interceptScore + csScore + successScore;
    return {
      candidate: c,
      score: Math.round(totalDefScore * 10),
    };
  });

  standings.sort((a, b) => b.score - a.score);
  return { winner: standings[0] ? standings[0].candidate : playerCandidate, standings };
}

// 10. WORLD CUP GOLDEN BALL (tournamentRating, goals, assists, matchImportance, teamProgress)
export function evaluateWorldCupGoldenBall(
  playerCandidate: AwardCandidate,
  year: number,
): {
  winner: AwardCandidate;
  standings: { candidate: AwardCandidate; score: number }[];
} {
  const rawRivals = getTopRivalsForYear(year, playerCandidate.name, 5);
  const candidates = [
    playerCandidate,
    ...rawRivals.map((rival) => {
      const generatedRival = generateRivalCandidate(rival.name, rival.rating, year);
      // Give them high tournament stats if their team did well
      generatedRival.wonWc = Math.random() < 0.15;
      generatedRival.goals = Math.round(Math.random() * 6);
      generatedRival.assists = Math.round(Math.random() * 4);
      generatedRival.averageRating = 7.2 + Math.random() * 1.3;
      return generatedRival;
    }),
  ];

  const standings = candidates.map((c) => {
    // 35% Tournament Rating, 20% Goals, 15% Assists, 20% Team Progress (wonWc, clutch), 10% Match Importance
    const ratingScore = Math.min(35, ((c.averageRating - 6.5) / 1.7) * 35);
    const goalsScore = Math.min(20, (c.goals / 6) * 20);
    const assistsScore = Math.min(15, (c.assists / 4) * 15);
    const progressScore = c.wonWc ? 20 : c.clutchFactor > 80 ? 12 : 5;
    const importanceScore = Math.min(10, (c.bigMatchPerformance / 100) * 10);

    const totalWcGbScore =
      ratingScore + goalsScore + assistsScore + progressScore + importanceScore;
    return {
      candidate: c,
      score: Math.round(totalWcGbScore * 10),
    };
  });

  standings.sort((a, b) => b.score - a.score);
  return { winner: standings[0].candidate, standings };
}

// 11. WORLD CUP GOLDEN BOOT (goals, and tie breakers: assists, fewer minutes played)
export function evaluateWorldCupGoldenBoot(
  players: { name: string; goals: number; assists: number; minutes: number }[],
): { winner: any; standings: any[] } {
  const standings = [...players].sort((a, b) => {
    if (b.goals !== a.goals) {
      return b.goals - a.goals; // 1. Tournament Goals
    }
    if (b.assists !== a.assists) {
      return b.assists - a.assists; // 2. Tie-breaker: Tournament Assists
    }
    return a.minutes - b.minutes; // 3. Tie-breaker: Fewer Minutes Played
  });

  return {
    winner: standings[0],
    standings,
  };
}

// 11B. UEFA BEST PLAYER IN EUROPE / UEFA CLUB FOOTBALLER OF THE YEAR (1998+)
export function evaluateUefaBestPlayer(
  playerCandidate: AwardCandidate,
  year: number,
): {
  winner: AwardCandidate;
  awardTitle: string;
  standings: { candidate: AwardCandidate; points: number }[];
} {
  const awardTitle =
    year < 2011
      ? "UEFA Club Footballer of the Year"
      : "UEFA Best Player in Europe";

  const rivalsNames = getTopRivalsForYear(year, playerCandidate.name, 5);
  const candidates: AwardCandidate[] = [];

  if (year >= 1998 && isEuropeanClubLeague(playerCandidate.clubLeague)) {
    candidates.push(playerCandidate);
  }

  rivalsNames.forEach((r, idx) => {
    const generated = generateRivalCandidate(r.name, r.rating, year, idx);
    candidates.push(generated);
  });

  const standings = candidates.map((c) => {
    const basePoints = calculateBallonDorCandidatePoints(c, year);
    // Extra emphasis on UEFA Champions League / European club campaigns
    const uclBoost = (c.wonUcl ? 120 : 0) + (c.clTOTS ? 45 : 0);
    return {
      candidate: c,
      points: basePoints + uclBoost,
    };
  });

  standings.sort((a, b) => b.points - a.points);
  return {
    winner: standings[0]?.candidate || playerCandidate,
    awardTitle,
    standings,
  };
}

// 11C. IFFHS WORLD'S BEST PLAYMAKER (Inaugurated 2006)
export function evaluateIffhsPlaymaker(
  playerCandidate: AwardCandidate,
  year: number,
): {
  winner: AwardCandidate;
  standings: { candidate: AwardCandidate; score: number }[];
} {
  let eraPlaymakers: string[] = [];
  if (year < 2014) {
    eraPlaymakers = ["Xavi", "Andrés Iniesta", "Zinedine Zidane", "Andrea Pirlo", "Kaká", "Mesut Özil", "Lionel Messi"];
  } else if (year < 2022) {
    eraPlaymakers = ["Lionel Messi", "Kevin De Bruyne", "Luka Modrić", "Toni Kroos", "Andrés Iniesta", "Bruno Fernandes", "Thomas Müller"];
  } else {
    eraPlaymakers = ["Kevin De Bruyne", "Jude Bellingham", "Florian Wirtz", "Martin Ødegaard", "Bruno Fernandes", "Cole Palmer", "Pedri", "Jamal Musiala"];
  }

  const candidates: AwardCandidate[] = [];
  const totalPlayerAssists = playerCandidate.assists + (playerCandidate.nationalAssists || 0);
  const posUpper = (playerCandidate.position || "").toUpperCase();
  const isPureStriker = ["ST", "CF", "STRIKER"].includes(posUpper);

  // Pure strikers are gated out of IFFHS Playmaker unless they have an extraordinary creative season (18+ assists & 70+ key passes)
  const isEligiblePlaymaker =
    year >= 2006 &&
    posUpper !== "GK" &&
    (isPureStriker
      ? totalPlayerAssists >= 18 &&
        (playerCandidate.keyPasses || 0) >= 70 &&
        (playerCandidate.creativityRating || 0) >= 85
      : totalPlayerAssists >= 12 || (playerCandidate.keyPasses || 0) >= 58);

  if (isEligiblePlaymaker) {
    candidates.push(playerCandidate);
  }

  eraPlaymakers.forEach((name, idx) => {
    if (name.toLowerCase() !== playerCandidate.name.toLowerCase()) {
      const rival = generateRivalCandidate(name, 88 + (idx === 0 ? 4 : Math.random() * 4), year, idx, "playmaker");
      rival.position = "CAM";
      rival.assists = Math.round(15 + Math.random() * 10);
      rival.chancesCreated = Math.round(74 + Math.random() * 42);
      rival.keyPasses = Math.round(rival.chancesCreated * 0.82);
      rival.creativityRating = 88 + Math.random() * 10;
      candidates.push(rival);
    }
  });

  const standings = candidates.map((c) => {
    const cPos = (c.position || "CAM").toUpperCase();
    const isSt = ["ST", "CF", "STRIKER"].includes(cPos);
    const isNaturalMidPlaymaker = ["CAM", "AM", "CM"].includes(cPos);
    const roleWeight = isNaturalMidPlaymaker ? 1.06 : isSt ? 0.80 : 0.98;

    const combinedAssists = c.assists + (c.nationalAssists || 0);
    const assistScore = Math.min(42, (combinedAssists / 22) * 42);
    const chancesScore = Math.min(23, ((c.chancesCreated || 50) / 95) * 23);
    const keyPassScore = Math.min(18, ((c.keyPasses || 40) / 75) * 18);
    const ratingAndTrophyScore =
      Math.min(10, Math.max(0, (c.averageRating - 6.8) * 8)) +
      (c.wonUcl ? 4 : 0) +
      (c.wonWc ? 5 : 0) +
      (c.wonLeague ? 2 : 0);

    return {
      candidate: c,
      score: Math.round(
        (assistScore + chancesScore + keyPassScore + ratingAndTrophyScore) *
          roleWeight *
          10,
      ),
    };
  });

  standings.sort((a, b) => b.score - a.score);
  return {
    winner: standings[0]?.candidate || candidates[0] || ({ name: eraPlaymakers[0] } as AwardCandidate),
    standings,
  };
}

// 11C-2. IFFHS WORLD'S BEST TOP GOAL SCORER (Inaugurated 1991: Highest Total Club + International Goals)
export function evaluateIffhsBestGoalscorer(
  playerCandidate: AwardCandidate,
  year: number,
): {
  winner: { name: string; totalGoals: number; clubGoals: number; nationalGoals: number };
  standings: { name: string; totalGoals: number; clubGoals: number; nationalGoals: number }[];
} {
  const playerClubGoals = playerCandidate.goals || 0;
  const playerNatGoals = playerCandidate.nationalGoals || 0;
  const playerTotalGoals = playerClubGoals + playerNatGoals;

  const rawRivals = getTopRivalsForYear(year, playerCandidate.name, 5);
  const eraGoalsMult = year < 1990 ? 0.88 : year > 2010 ? 1.06 : 0.96;

  const entries: {
    name: string;
    totalGoals: number;
    clubGoals: number;
    nationalGoals: number;
  }[] = [
    {
      name: playerCandidate.name,
      totalGoals: playerTotalGoals,
      clubGoals: playerClubGoals,
      nationalGoals: playerNatGoals,
    },
  ];

  rawRivals.forEach((r, idx) => {
    const isRareOutlier =
      idx === 0 && Math.sin(year * 1.83 + r.rating) > 0.965 && r.rating >= 91;
    const baseClubG = isRareOutlier
      ? 45 + Math.random() * 7
      : idx === 0
        ? 34 + (r.rating - 87) * 0.95 + Math.sin(year * 1.2 + idx) * 3.5
        : 29 + (r.rating - 85) * 0.75 + Math.cos(year * 1.1 + idx) * 3.0;
    const clubG = Math.max(22, Math.round(baseClubG * eraGoalsMult));
    const natG = Math.round(4 + Math.abs(Math.sin(year * 0.8 + idx)) * 6);
    entries.push({
      name: r.name,
      totalGoals: clubG + natG,
      clubGoals: clubG,
      nationalGoals: natG,
    });
  });

  entries.sort(
    (a, b) => b.totalGoals - a.totalGoals || b.nationalGoals - a.nationalGoals,
  );
  return {
    winner: entries[0],
    standings: entries,
  };
}

// 11D. GERD MÜLLER TROPHY (Inaugurated 2021 by France Football: Best Striker - Club + National Goals Combined)
export function evaluateGerdMullerTrophy(
  playerCandidate: AwardCandidate,
  year: number,
): {
  winner: { name: string; totalGoals: number; clubGoals: number; nationalGoals: number };
  standings: { name: string; totalGoals: number; clubGoals: number; nationalGoals: number }[];
} {
  const playerClubGoals = playerCandidate.goals || 0;
  const playerNatGoals = playerCandidate.nationalGoals || 0;
  const playerTotalGoals = playerClubGoals + playerNatGoals;

  const rawRivals = getTopRivalsForYear(year, playerCandidate.name, 5);
  const entries: { name: string; totalGoals: number; clubGoals: number; nationalGoals: number }[] = [];

  if (year >= 2021) {
    entries.push({
      name: playerCandidate.name,
      totalGoals: playerTotalGoals,
      clubGoals: playerClubGoals,
      nationalGoals: playerNatGoals,
    });
  }

  rawRivals.forEach((r, idx) => {
    const isRareOutlier = idx === 0 && Math.sin(year * 1.9 + r.rating) > 0.95;
    const clubG = isRareOutlier
      ? Math.round(48 + Math.random() * 8)
      : idx === 0
        ? Math.round(38 + (r.rating - 88) * 1.1 + Math.sin(year + idx) * 4)
        : Math.round(31 + (r.rating - 86) * 0.9 + Math.cos(year + idx) * 4);
    const natG = Math.round(4 + Math.abs(Math.sin(year * 0.7 + idx)) * 6);
    entries.push({
      name: r.name,
      totalGoals: clubG + natG,
      clubGoals: clubG,
      nationalGoals: natG,
    });
  });

  entries.sort((a, b) => b.totalGoals - a.totalGoals || b.clubGoals - a.clubGoals);
  return {
    winner: entries[0],
    standings: entries,
  };
}

// 11E. CONTINENTAL PLAYER OF THE YEAR (Rey de América, African, Asian, CONCACAF Footballer of the Year)
export function evaluateContinentalPlayerOfYear(
  playerCandidate: AwardCandidate,
  year: number,
  playerNation: string,
): { won: boolean; awardTitle: string } | null {
  const nationLower = (playerNation || "").toLowerCase();
  const leagueLower = (playerCandidate.clubLeague || "").toLowerCase();

  const southAmericanNations = ["brazil", "argentina", "uruguay", "colombia", "chile", "paraguay", "peru", "ecuador", "venezuela", "bolivia"];
  const africanNations = ["senegal", "egypt", "morocco", "nigeria", "cameroon", "ivory coast", "côte d'ivoire", "ghana", "algeria", "mali", "tunisia", "south africa", "guinea"];
  const asianNations = ["japan", "south korea", "korea republic", "iran", "saudi arabia", "australia", "uzbekistan", "qatar", "china", "iraq", "uae"];
  const concacafNations = ["usa", "united states", "mexico", "canada", "costa rica", "jamaica", "panama", "honduras"];

  const isSouthAmericanClub =
    leagueLower.includes("brasileir") ||
    leagueLower.includes("argentin") ||
    leagueLower.includes("primera divisi") ||
    leagueLower.includes("colombia") ||
    leagueLower.includes("chile") ||
    leagueLower.includes("uruguay");

  // 1. South American Footballer of the Year ("Rey de América", 1971+, strictly for players in South American / Liga MX / MLS Americas clubs)
  if (year >= 1971 && isSouthAmericanClub) {
    const score =
      (playerCandidate.averageRating - 6.8) * 35 +
      playerCandidate.goals * 1.1 +
      playerCandidate.assists * 0.9 +
      (playerCandidate.wonUcl ? 25 : 0) +
      (playerCandidate.wonLeague ? 12 : 0);
    if (score >= 46 && playerCandidate.matches >= 20) {
      return { won: true, awardTitle: "South American Footballer of the Year" };
    }
  }

  // 2. African Footballer of the Year (1970+, open to African internationals worldwide)
  if (year >= 1970 && africanNations.some((n) => nationLower.includes(n))) {
    const score =
      (playerCandidate.averageRating - 6.75) * 35 +
      playerCandidate.goals * 1.0 +
      playerCandidate.assists * 0.85 +
      (playerCandidate.wonUcl ? 22 : 0) +
      (playerCandidate.wonWc ? 25 : 0) +
      (playerCandidate.wonLeague ? 12 : 0) +
      (playerCandidate.currentAbility - 78) * 1.4;
    if (score >= 48 && playerCandidate.matches >= 22) {
      return { won: true, awardTitle: "African Footballer of the Year" };
    }
  }

  // 3. Asian Footballer of the Year (1994+, open to AFC internationals)
  if (year >= 1994 && asianNations.some((n) => nationLower.includes(n))) {
    const score =
      (playerCandidate.averageRating - 6.7) * 35 +
      playerCandidate.goals * 1.0 +
      playerCandidate.assists * 0.85 +
      (playerCandidate.wonUcl ? 22 : 0) +
      (playerCandidate.wonWc ? 22 : 0) +
      (playerCandidate.wonLeague ? 12 : 0) +
      (playerCandidate.currentAbility - 75) * 1.5;
    if (score >= 44 && playerCandidate.matches >= 20) {
      return { won: true, awardTitle: "Asian Footballer of the Year" };
    }
  }

  // 4. CONCACAF Player of the Year (2013+, open to CONCACAF internationals)
  if (year >= 2013 && concacafNations.some((n) => nationLower.includes(n))) {
    const score =
      (playerCandidate.averageRating - 6.7) * 35 +
      playerCandidate.goals * 1.0 +
      playerCandidate.assists * 0.85 +
      (playerCandidate.wonUcl ? 22 : 0) +
      (playerCandidate.wonWc ? 22 : 0) +
      (playerCandidate.wonLeague ? 12 : 0) +
      (playerCandidate.currentAbility - 76) * 1.5;
    if (score >= 45 && playerCandidate.matches >= 20) {
      return { won: true, awardTitle: "CONCACAF Player of the Year" };
    }
  }

  return null;
}

// 11F. REALISTIC FIFA PUSKÁS AWARD ENGINE (Inaugurated 2009; Attribute & Trait Weighted with Wonder-Goal Dossier)
export function evaluatePuskasAward(
  playerCandidate: AwardCandidate,
  year: number,
  attributes?: Record<string, number>,
  traits?: string[],
): {
  won: boolean;
  goalDetails?: PuskasGoalDetails;
} {
  // Puskás Award was established on 20 October 2009
  if (year < 2009) {
    return { won: false };
  }

  const totalSeasonGoals =
    (playerCandidate.goals || 0) + (playerCandidate.nationalGoals || 0);
  if (playerCandidate.position === "GK" || totalSeasonGoals < 2) {
    return { won: false };
  }

  const longShots = attributes?.longShots ?? 70;
  const dribbling = attributes?.dribbling ?? 72;
  const agility = attributes?.agility ?? 72;
  const finishing = attributes?.finishing ?? 72;
  const curve = attributes?.curve ?? 68;
  const ballControl = attributes?.ballControl ?? 72;

  const traitList = (traits || []).map((t) => t.toLowerCase());
  const hasAcrobatic = traitList.some(
    (t) => t.includes("acrobatic") || t.includes("flair") || t.includes("bicycle"),
  );
  const hasLongShotTrait = traitList.some(
    (t) => t.includes("long shot") || t.includes("distance") || t.includes("power"),
  );
  const hasSoloDribbleTrait = traitList.some(
    (t) => t.includes("dribbler") || t.includes("technical") || t.includes("trickster"),
  );

  // Calculate base wonder-goal probability (realistic ~1.2% for average scorers, up to ~5.5% for elite flair/long-shot/acrobatic masters)
  const techniqueComposite =
    longShots * 0.28 +
    dribbling * 0.24 +
    agility * 0.20 +
    ballControl * 0.14 +
    finishing * 0.08 +
    curve * 0.06;

  let puskasChance = 0.008;
  if (techniqueComposite >= 88) puskasChance = 0.036;
  else if (techniqueComposite >= 82) puskasChance = 0.024;
  else if (techniqueComposite >= 76) puskasChance = 0.014;

  // Goal volume multiplier (more goals = more lottery tickets for a once-in-a-lifetime strike)
  const volumeMult = Math.min(1.55, 0.65 + totalSeasonGoals / 32);
  puskasChance *= volumeMult;

  if (hasAcrobatic) puskasChance += 0.009;
  if (hasLongShotTrait) puskasChance += 0.007;
  if (hasSoloDribbleTrait) puskasChance += 0.006;

  if (Math.random() >= puskasChance) {
    return { won: false };
  }

  // Select authentic wonder-goal archetype based on the player's strongest attributes
  const seed =
    Math.abs(
      playerCandidate.name.split("").reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 0) +
        year * 97 +
        totalSeasonGoals * 13,
    ) % 10000;

  const opponentsByLeague: Record<string, string[]> = {
    "Premier League": ["Arsenal", "Liverpool", "Manchester City", "Chelsea", "Manchester United", "Tottenham", "Newcastle United"],
    "La Liga": ["Real Madrid", "FC Barcelona", "Atlético Madrid", "Athletic Club", "Sevilla", "Real Sociedad", "Valencia"],
    "Serie A": ["Inter Milan", "AC Milan", "Juventus", "Napoli", "AS Roma", "Lazio", "Atalanta"],
    "Bundesliga": ["Bayern Munich", "Borussia Dortmund", "Bayer Leverkusen", "RB Leipzig", "VfB Stuttgart", "Eintracht Frankfurt"],
    "Ligue 1": ["Paris Saint-Germain", "Marseille", "AS Monaco", "Lyon", "Lille", "RC Lens"],
  };

  const defaultOpponents = ["Real Madrid", "Bayern Munich", "AC Milan", "Liverpool", "Benfica", "Ajax", "Porto"];
  const leaguePool =
    opponentsByLeague[playerCandidate.clubLeague] || defaultOpponents;
  const filteredOpponents = leaguePool.filter(
    (o) => o.toLowerCase() !== (playerCandidate.club || "").toLowerCase(),
  );
  const opponent =
    filteredOpponents[seed % Math.max(1, filteredOpponents.length)] || "Rival FC";

  const minute = 12 + (seed % 77);
  const competition =
    seed % 4 === 0 && isEuropeanClubLeague(playerCandidate.clubLeague)
      ? "UEFA Champions League"
      : playerCandidate.clubLeague || "Domestic League";

  interface GoalTemplate {
    technique: string;
    distance: string;
    description: string;
  }

  const templates: GoalTemplate[] = [];

  if (agility >= 80 || hasAcrobatic) {
    templates.push(
      {
        technique: "Overhead Bicycle Kick",
        distance: "16 yards",
        description: `Suspended 2.3 meters in mid-air with his back to goal, ${playerCandidate.name} connected with a thunderous overhead bicycle kick against ${opponent} in the ${minute}th minute that rocketed into the top corner off the underside of the crossbar.`,
      },
      {
        technique: "Acrobatic Scorpion Kick",
        distance: "14 yards",
        description: `Improvising at full stretch behind his standing leg, ${playerCandidate.name} produced an audacious back-heeled scorpion volley over the stranded ${opponent} goalkeeper in the ${minute}th minute.`,
      },
    );
  }

  if (longShots >= 80 || hasLongShotTrait) {
    templates.push(
      {
        technique: "38-Yard Knuckleball Screamer",
        distance: "38 yards",
        description: `Unleashed an unstoppable 38-yard swerving knuckleball against ${opponent} in the ${minute}th minute that dipped violently into the upper ninety at over 118 km/h.`,
      },
      {
        technique: "First-Time Touchline Volley",
        distance: "32 yards",
        description: `Without letting the diagonal clearance touch the turf, ${playerCandidate.name} struck a devastating first-time 32-yard angled volley from near the touchline past ${opponent} in the ${minute}th minute.`,
      },
    );
  }

  if (dribbling >= 82 || hasSoloDribbleTrait) {
    templates.push(
      {
        technique: "65-Yard Solo Slalom Run",
        distance: "11 yards (after 65-yard run)",
        description: `Picking up possession inside his own half against ${opponent} (${minute}'), ${playerCandidate.name} slalomed past five defenders with dizzying close control before dinking a delicate panenka finish over the rushing keeper.`,
      },
    );
  }

  // Fallback universal world-class Puskás strike
  templates.push({
    technique: "Outside-of-the-Boot Trivela Volley",
    distance: "27 yards",
    description: `Meeting a bouncing clearance 27 yards out against ${opponent} (${minute}'), ${playerCandidate.name} carved a outrageous outside-of-the-boot trivela volley that curled around the wall and nestled into the top corner.`,
  });

  const chosen = templates[seed % templates.length];

  return {
    won: true,
    goalDetails: {
      technique: chosen.technique,
      distance: chosen.distance,
      opponent,
      competition,
      minute,
      description: chosen.description,
    },
  };
}

// 12. LEGACY AWARDS WRAPPER (evaluate career-based achievements and historical benchmarks)
export function getLegacyAwardSummary(player: any): string[] {
  const legacyAwards: string[] = [];
  const seasons = (player.careerSeasons || []).filter(
    (s: any) => s.club !== "Past Career Summary"
  );
  if (seasons.length === 0) return [];

  const bdorCount = seasons.filter((s: any) =>
    s.individualAwards?.includes("Ballon d'Or"),
  ).length;
  const bestCount = seasons.filter((s: any) =>
    s.individualAwards?.includes("FIFA The Best"),
  ).length;
  const ucls = seasons.filter((s: any) =>
    s.trophies?.includes("Champions League"),
  ).length;
  const worldCups = seasons.filter((s: any) =>
    s.trophies?.includes("World Cup"),
  ).length;
  const leagues = seasons.filter((s: any) => {
    return (s.trophies || []).some(
      (t: string) =>
        t.toLowerCase().includes("title") ||
        t.toLowerCase().includes("championship"),
    );
  }).length;

  const totalGoals = seasons.reduce(
    (sum: number, s: any) => sum + (s.goals || 0),
    0,
  );
  const totalAssists = seasons.reduce(
    (sum: number, s: any) => sum + (s.assists || 0),
    0,
  );

  // Longevity Evaluations
  if (seasons.length >= 18) legacyAwards.push("Ironman Longevity Badge");
  else if (seasons.length >= 15)
    legacyAwards.push("Unyielding Professional Honor");

  // Peak Season Evaluator (e.g., getting average ratings over 7.9 or multiple awards in one season)
  const hadLegendPeak = seasons.some(
    (s: any) =>
      s.averageRating >= 8.1 ||
      (s.goals >= 45 && s.individualAwards?.includes("Ballon d'Or")),
  );
  if (hadLegendPeak) legacyAwards.push("Legendary Peak Accolade");

  // Trophies benchmarks
  if (worldCups >= 1) legacyAwards.push("World Champion Laurel");
  if (ucls >= 5) legacyAwards.push("Champions League Royalty");
  else if (ucls >= 3) legacyAwards.push("European Legend Cert");
  if (leagues >= 7) legacyAwards.push("Domestic Serial Winner");

  // Stats Benchmarks
  if (totalGoals >= 700) legacyAwards.push("700+ Goals Immortal Club");
  else if (totalGoals >= 500) legacyAwards.push("500+ Goals Elite Scorer");

  if (totalAssists >= 250) legacyAwards.push("All-Time Master Playmaker");

  // Awards Count Benchmarks
  if (bdorCount >= 5) legacyAwards.push("Ballon d'Or Royalty");
  else if (bdorCount >= 3) legacyAwards.push("Golden Sphere Collector");
  else if (bdorCount >= 1) legacyAwards.push("Ballon d'Or Laureate");

  if (bestCount >= 3) legacyAwards.push("FIFA's Supreme Favorite");

  return legacyAwards;
}

export interface LineupPlayer {
  name: string;
  position: string;
  rating: number;
  club: string;
}

export function generateTOTSLineup(
  playerName: string,
  playerPosition: string,
  playerClub: string,
  playerOvr: number,
  isPlayerSelected: boolean,
  leagueName: string,
  isWorld: boolean,
): LineupPlayer[] {
  const WORLD_XI_POOL: Record<string, string[]> = {
    GK: ["Thibaut Courtois", "Alisson Becker", "Ederson", "Manuel Neuer", "Emi Martínez"],
    LB: ["Alphonso Davies", "Theo Hernández", "Andy Robertson", "João Cancelo", "Nuno Mendes"],
    CB1: ["Virgil van Dijk", "William Saliba", "John Stones", "Antonio Rüdiger"],
    CB2: ["Rúben Dias", "David Alaba", "Marquinhos", "Ronald Araújo"],
    RB: ["Achraf Hakimi", "Kyle Walker", "Trent Alexander-Arnold", "Dani Carvajal"],
    CM: ["Kevin De Bruyne", "Luka Modrić", "Federico Valverde", "Nicolò Barella", "Bernardo Silva"],
    CDM: ["Rodri", "Declan Rice", "Aurélien Tchouaméni", "Joshua Kimmich"],
    CAM: ["Jude Bellingham", "Martin Ødegaard", "Bruno Fernandes", "Jamal Musiala", "Florian Wirtz"],
    LW: ["Vinícius Júnior", "Kylian Mbappé", "Rafael Leão", "Marcus Rashford"],
    ST: ["Erling Haaland", "Harry Kane", "Robert Lewandowski", "Lautaro Martínez"],
    RW: ["Mohamed Salah", "Bukayo Saka", "Lionel Messi", "Lamine Yamal", "Rodrygo"]
  };

  const positions = ["GK", "LB", "CB1", "CB2", "RB", "CM", "CDM", "CAM", "LW", "ST", "RW"];
  const result: LineupPlayer[] = [];

  const getRivalClub = (posName: string, isW: boolean) => {
    if (isW) {
      return ["Real Madrid", "Manchester City", "FC Bayern", "PSG", "FC Barcelona", "Arsenal", "Inter Milan", "Liverpool"][Math.floor(Math.random() * 8)];
    }
    // League specific
    if (leagueName === "Premier League") {
      return ["Manchester City", "Arsenal", "Liverpool", "Manchester United", "Newcastle", "Tottenham", "Chelsea", "Aston Villa"][Math.floor(Math.random() * 8)];
    } else if (leagueName === "La Liga") {
      return ["Real Madrid", "FC Barcelona", "Atlético Madrid", "Real Sociedad", "Real Betis", "Girona"][Math.floor(Math.random() * 6)];
    } else if (leagueName === "Serie A") {
      return ["Inter Milan", "AC Milan", "Juventus", "Napoli", "Roma", "Lazio", "Atalanta"][Math.floor(Math.random() * 7)];
    } else if (leagueName === "Bundesliga") {
      return ["FC Bayern", "Bayer Leverkusen", "Borussia Dortmund", "RB Leipzig", "VfB Stuttgart"][Math.floor(Math.random() * 5)];
    } else if (leagueName === "Ligue 1") {
      return ["PSG", "Marseille", "Monaco", "Lille", "Lens", "Lyon", "Nice"][Math.floor(Math.random() * 7)];
    }
    return ["Al Hilal", "Al Nassr", "Al Duhail", "LA Galaxy", "Inter Miami", "Flamengo", "Boca Juniors"][Math.floor(Math.random() * 7)];
  };

  // Check where standard player position fits
  const playerPosUpper = (playerPosition || "ST").toUpperCase();
  let playerMappedPosition = "";
  if (["GK"].includes(playerPosUpper)) playerMappedPosition = "GK";
  else if (["LB", "LWB"].includes(playerPosUpper)) playerMappedPosition = "LB";
  else if (["RB", "RWB"].includes(playerPosUpper)) playerMappedPosition = "RB";
  else if (["CB"].includes(playerPosUpper)) playerMappedPosition = Math.random() < 0.5 ? "CB1" : "CB2";
  else if (["CDM", "DM"].includes(playerPosUpper)) playerMappedPosition = "CDM";
  else if (["CAM", "AM"].includes(playerPosUpper)) playerMappedPosition = "CAM";
  else if (["CM", "LM", "RM"].includes(playerPosUpper)) playerMappedPosition = "CM";
  else if (["LW", "LM"].includes(playerPosUpper)) playerMappedPosition = "LW";
  else if (["RW", "RM"].includes(playerPosUpper)) playerMappedPosition = "RW";
  else playerMappedPosition = "ST"; // Default striker

  for (const posKey of positions) {
    const isThisPlayerSlot = isPlayerSelected && posKey === playerMappedPosition;
    const finalPosLabel = posKey === "CB1" || posKey === "CB2" ? "CB" : posKey;

    if (isThisPlayerSlot) {
      result.push({
        name: playerName,
        position: finalPosLabel,
        rating: playerOvr,
        club: playerClub,
      });
    } else {
      const candidates = WORLD_XI_POOL[posKey] || ["Unknown Superstar"];
      const rName = candidates[Math.floor(Math.random() * candidates.length)];
      result.push({
        name: rName,
        position: finalPosLabel,
        rating: isWorld ? Math.floor(88 + Math.random() * 7) : Math.floor(84 + Math.random() * 7),
        club: getRivalClub(posKey, isWorld)
      });
    }
  }

  return result;
}
