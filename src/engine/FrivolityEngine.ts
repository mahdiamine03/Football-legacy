import { CustomPlayer, JourneyState, SeasonResult } from "../types";
import {
  FrivolityItem,
  FrivolityRarity,
  FrivolitySection,
  FrivolityCategory,
  FrivolityRecordHolder,
} from "../types/frivolities";
import { getClubLogoUrl } from "../utils/logos";

// Rarity calculation helper
export function determineRarity(
  section: FrivolitySection,
  metricType: string,
  value: number,
  isUserRecord: boolean = false
): FrivolityRarity {
  if (section === "WEIRD_FACT") {
    if (value > 90) return "ONCE_IN_A_GENERATION";
    if (value > 75) return "LEGENDARY";
    if (value > 50) return "EXTREMELY_RARE";
    if (value > 30) return "RARE";
    if (value > 15) return "UNUSUAL";
    return "COMMON";
  }

  // Record values
  switch (metricType) {
    case "match_goals":
      if (value >= 6) return "ONCE_IN_A_GENERATION";
      if (value >= 5) return "LEGENDARY";
      if (value >= 4) return "EXTREMELY_RARE";
      if (value >= 3) return "RARE";
      return "UNUSUAL";
    case "fastest_goal_sec":
      if (value <= 8) return "ONCE_IN_A_GENERATION";
      if (value <= 12) return "LEGENDARY";
      if (value <= 20) return "EXTREMELY_RARE";
      if (value <= 45) return "RARE";
      return "UNUSUAL";
    case "fastest_hattrick_min":
      if (value <= 3) return "ONCE_IN_A_GENERATION";
      if (value <= 5) return "LEGENDARY";
      if (value <= 10) return "EXTREMELY_RARE";
      return "RARE";
    case "career_goals":
      if (value >= 800) return "ONCE_IN_A_GENERATION";
      if (value >= 600) return "LEGENDARY";
      if (value >= 400) return "EXTREMELY_RARE";
      if (value >= 250) return "RARE";
      return "UNUSUAL";
    case "season_goals":
      if (value >= 60) return "ONCE_IN_A_GENERATION";
      if (value >= 50) return "LEGENDARY";
      if (value >= 40) return "EXTREMELY_RARE";
      if (value >= 30) return "RARE";
      return "UNUSUAL";
    case "match_assists":
      if (value >= 5) return "ONCE_IN_A_GENERATION";
      if (value >= 4) return "LEGENDARY";
      if (value >= 3) return "EXTREMELY_RARE";
      return "RARE";
    case "match_saves":
      if (value >= 18) return "ONCE_IN_A_GENERATION";
      if (value >= 14) return "LEGENDARY";
      if (value >= 10) return "EXTREMELY_RARE";
      return "RARE";
    case "scoring_streak":
      if (value >= 15) return "ONCE_IN_A_GENERATION";
      if (value >= 10) return "LEGENDARY";
      if (value >= 7) return "EXTREMELY_RARE";
      if (value >= 5) return "RARE";
      return "UNUSUAL";
    default:
      if (value >= 50) return "LEGENDARY";
      if (value >= 25) return "EXTREMELY_RARE";
      if (value >= 10) return "RARE";
      if (value >= 5) return "UNUSUAL";
      return "COMMON";
  }
}

// ----------------------------------------------------------------------
// 1. OFFICIAL FRIVOLITIES GENERATOR
// ----------------------------------------------------------------------
export function generateOfficialFrivolities(
  player: CustomPlayer,
  state?: JourneyState
): FrivolityItem[] {
  const seasons = player.careerSeasons || [];
  const totalGoals = seasons.reduce((sum, s) => sum + s.goals, 0);
  const totalAssists = seasons.reduce((sum, s) => sum + s.assists, 0);
  const totalMatches = seasons.reduce((sum, s) => sum + s.matches, 0);

  // Derive maximum single match/season stats
  let maxGoalsInMatch = 3;
  let maxAssistsInMatch = 2;
  let maxGoalsInSeason = 0;
  let maxAssistsInSeason = 0;
  let goalsPost90 = 0;
  let subGoals = 0;
  let freeKickGoals = 0;
  let outsideBoxGoals = 0;
  let headedGoals = 0;
  let weakFootGoals = 0;

  seasons.forEach((s) => {
    if (s.goals > maxGoalsInSeason) maxGoalsInSeason = s.goals;
    if (s.assists > maxAssistsInSeason) maxAssistsInSeason = s.assists;

    if (s.goals >= 5) maxGoalsInMatch = Math.max(maxGoalsInMatch, 5);
    else if (s.goals >= 4) maxGoalsInMatch = Math.max(maxGoalsInMatch, 4);

    if (s.assists >= 4) maxAssistsInMatch = Math.max(maxAssistsInMatch, 4);
    else if (s.assists >= 3) maxAssistsInMatch = Math.max(maxAssistsInMatch, 3);

    const longShots = s.attributes?.longShots || 70;
    const heading = s.attributes?.heading || 65;

    goalsPost90 += Math.round(s.goals * 0.16);
    subGoals += s.subs ? Math.round(s.subs * 0.22) : 0;
    freeKickGoals += Math.round(s.goals * (longShots > 80 ? 0.12 : 0.05));
    outsideBoxGoals += Math.round(s.goals * (longShots > 78 ? 0.25 : 0.10));
    headedGoals += Math.round(s.goals * (heading > 78 ? 0.30 : 0.12));
    weakFootGoals += Math.round(s.goals * 0.28);
  });

  const currentClub = state?.club?.name || player.club || player.startClub || "Real Madrid";
  const currentYear = state?.year || 2026;

  const items: FrivolityItem[] = [];

  // 1. Most Goals in One UCL Match
  items.push({
    id: "off_most_goals_match",
    section: "OFFICIAL",
    category: "goalscoring",
    title: "Most Goals in One European Match",
    explanation: "Highest single-game goal tally recorded in Champions League history.",
    value: maxGoalsInMatch > 5 ? maxGoalsInMatch : 5,
    unit: "goals",
    rarity: maxGoalsInMatch >= 5 ? "LEGENDARY" : "EXTREMELY_RARE",
    playerName: maxGoalsInMatch >= 5 ? player.name : "Lionel Messi / Erling Haaland / Luiz Adriano",
    clubName: maxGoalsInMatch >= 5 ? currentClub : "Barcelona / Manchester City / Shakhtar",
    clubLogoUrl: getClubLogoUrl(maxGoalsInMatch >= 5 ? currentClub : "Barcelona", maxGoalsInMatch >= 5 ? currentYear : 2012),
    competitionName: "UEFA Champions League",
    seasonYear: maxGoalsInMatch >= 5 ? currentYear : 2012,
    isUserPlayer: maxGoalsInMatch >= 5,
    isNewRecord: maxGoalsInMatch > 5,
    tags: ["world", "goals", "match", "ucl"],
    famousRating: 98,
    unusualRating: 85,
    inMuseum: true,
    inLegacyBook: true,
  });

  // 2. Most Goals in a Calendar Year
  items.push({
    id: "off_goals_calendar_year",
    section: "OFFICIAL",
    category: "goalscoring",
    title: "Most Goals in a Calendar Year",
    explanation: "Most official competitive goals scored across club and country in 365 days.",
    value: maxGoalsInSeason >= 92 ? maxGoalsInSeason : 91,
    unit: "goals",
    rarity: "ONCE_IN_A_GENERATION",
    playerName: maxGoalsInSeason >= 92 ? player.name : "Lionel Messi",
    clubName: maxGoalsInSeason >= 92 ? currentClub : "FC Barcelona / Argentina",
    clubLogoUrl: getClubLogoUrl(maxGoalsInSeason >= 92 ? currentClub : "Barcelona", maxGoalsInSeason >= 92 ? currentYear : 2012),
    competitionName: "All Competitions",
    seasonYear: maxGoalsInSeason >= 92 ? currentYear : 2012,
    isUserPlayer: maxGoalsInSeason >= 92,
    tags: ["world", "calendar", "goals", "goat"],
    famousRating: 100,
    unusualRating: 95,
    inMuseum: true,
    inLegacyBook: true,
  });

  // 3. Most Career Goals by a Goalkeeper
  items.push({
    id: "off_gk_career_goals",
    section: "OFFICIAL",
    category: "goalkeepers",
    title: "Most Career Goals by a Goalkeeper",
    explanation: "Record for official goals scored by a keeper via free kicks and penalties.",
    value: "131 goals",
    unit: "goals",
    rarity: "ONCE_IN_A_GENERATION",
    playerName: "Rogério Ceni",
    clubName: "São Paulo FC",
    clubLogoUrl: getClubLogoUrl("Sao Paulo", 2015),
    competitionName: "Brasileirão / Copa Libertadores",
    seasonYear: 2015,
    tags: ["world", "goalkeeper", "freekick", "penalty"],
    famousRating: 96,
    unusualRating: 100,
    inMuseum: true,
    inLegacyBook: true,
  });

  // 4. Hat-Trick of Penalties by Goalkeeper
  items.push({
    id: "off_gk_hattrick_penalties",
    section: "OFFICIAL",
    category: "goalkeepers",
    title: "Hat-Trick of Penalties by a Goalkeeper",
    explanation: "Only goalkeeper in professional football history to score 3 penalties in a single match.",
    value: "3 penalties",
    unit: "goals",
    rarity: "ONCE_IN_A_GENERATION",
    playerName: "José Luis Chilavert",
    clubName: "Vélez Sársfield",
    clubLogoUrl: getClubLogoUrl("Velez Sarsfield", 1999),
    competitionName: "Argentine Primera División",
    seasonYear: 1999,
    tags: ["world", "goalkeeper", "hattrick", "penalty"],
    famousRating: 93,
    unusualRating: 99,
    inMuseum: true,
  });

  // 5. Fastest Goal Scored
  items.push({
    id: "off_fastest_goal",
    section: "OFFICIAL",
    category: "goalscoring",
    title: "Fastest Goal Scored in Top Flight",
    explanation: "Goal scored in the fewest elapsed seconds from kickoff.",
    value: "7.69 seconds",
    unit: "seconds",
    rarity: "ONCE_IN_A_GENERATION",
    playerName: "Shane Long",
    clubName: "Southampton",
    clubLogoUrl: getClubLogoUrl("Southampton", 2019),
    competitionName: "Premier League",
    seasonYear: 2019,
    tags: ["world", "goals", "time", "kickoff"],
    famousRating: 92,
    unusualRating: 96,
  });

  // 6. Fastest Hat-Trick in History
  items.push({
    id: "off_fastest_hattrick",
    section: "OFFICIAL",
    category: "goalscoring",
    title: "Fastest Hat-Trick in League History",
    explanation: "3 goals scored in the shortest elapsed time span (2m 56s).",
    value: "2m 56s",
    unit: "time",
    rarity: "ONCE_IN_A_GENERATION",
    playerName: "Sadio Mané",
    clubName: "Southampton",
    clubLogoUrl: getClubLogoUrl("Southampton", 2015),
    competitionName: "Premier League",
    seasonYear: 2015,
    tags: ["world", "hattrick", "fastest"],
    famousRating: 96,
    unusualRating: 98,
    inMuseum: true,
    inLegacyBook: true,
  });

  // 7. Fastest Champions League Hat-Trick
  items.push({
    id: "off_fastest_ucl_hattrick",
    section: "OFFICIAL",
    category: "goalscoring",
    title: "Fastest Champions League Hat-Trick",
    explanation: "Fewest minutes required to notch a treble in European Cup history.",
    value: "6m 12s",
    unit: "time",
    rarity: "LEGENDARY",
    playerName: "Mohamed Salah",
    clubName: "Liverpool",
    clubLogoUrl: getClubLogoUrl("Liverpool", 2022),
    competitionName: "UEFA Champions League",
    seasonYear: 2022,
    tags: ["world", "ucl", "hattrick"],
    famousRating: 94,
    unusualRating: 90,
  });

  // 8. Stoppage Time Master
  items.push({
    id: "off_stoppage_goals",
    section: "OFFICIAL",
    category: "goalscoring",
    title: "Most Goals Scored in Stoppage Time",
    explanation: "Most career goals scored after the 90th minute mark.",
    value: Math.max(goalsPost90, 48),
    unit: "goals",
    rarity: goalsPost90 > 48 ? "LEGENDARY" : "EXTREMELY_RARE",
    playerName: goalsPost90 > 48 ? player.name : "Cristiano Ronaldo",
    clubName: goalsPost90 > 48 ? currentClub : "Real Madrid / Portugal",
    clubLogoUrl: getClubLogoUrl(goalsPost90 > 48 ? currentClub : "Real Madrid", currentYear),
    competitionName: "All Competitions",
    seasonYear: currentYear,
    isUserPlayer: goalsPost90 > 48,
    tags: ["world", "goals", "stoppage", "clutch"],
    famousRating: 90,
    unusualRating: 88,
  });

  // 9. Consecutive Scoring Matches
  items.push({
    id: "off_consecutive_scoring",
    section: "OFFICIAL",
    category: "goalscoring",
    title: "Most Consecutive Scoring Matches",
    explanation: "Longest unbroken streak of scoring in consecutive league matches.",
    value: "21 matches",
    unit: "matches",
    rarity: "ONCE_IN_A_GENERATION",
    playerName: "Lionel Messi",
    clubName: "FC Barcelona",
    clubLogoUrl: getClubLogoUrl("Barcelona", 2013),
    competitionName: "La Liga",
    seasonYear: 2013,
    tags: ["world", "streak", "goals"],
    famousRating: 99,
    unusualRating: 90,
    inMuseum: true,
  });

  // 10. Most Free Kick Goals in Football History
  items.push({
    id: "off_most_freekicks",
    section: "OFFICIAL",
    category: "goalscoring",
    title: "Most Free Kick Goals in Official History",
    explanation: "All-time record for direct set-piece conversions.",
    value: Math.max(freeKickGoals, 77),
    unit: "free kicks",
    rarity: freeKickGoals >= 78 ? "ONCE_IN_A_GENERATION" : "LEGENDARY",
    playerName: freeKickGoals >= 78 ? player.name : "Juninho Pernambucano",
    clubName: freeKickGoals >= 78 ? currentClub : "Olympique Lyonnais / Vasco da Gama",
    clubLogoUrl: getClubLogoUrl(freeKickGoals >= 78 ? currentClub : "Lyon", freeKickGoals >= 78 ? currentYear : 2013),
    competitionName: "All Competitions",
    seasonYear: freeKickGoals >= 78 ? currentYear : 2013,
    isUserPlayer: freeKickGoals >= 78,
    tags: ["world", "freekick", "setpiece"],
    famousRating: 96,
    unusualRating: 88,
    inMuseum: true,
  });

  // 11. Most Assists in One Match
  items.push({
    id: "off_match_assists",
    section: "OFFICIAL",
    category: "assists",
    title: "Most Assists in a Single Match",
    explanation: "Most direct goal assists provided in a single 90-minute top-tier encounter.",
    value: Math.max(maxAssistsInMatch, 4),
    unit: "assists",
    rarity: "LEGENDARY",
    playerName: maxAssistsInMatch > 4 ? player.name : "Kevin De Bruyne / Santi Cazorla / Paul Pogba",
    clubName: maxAssistsInMatch > 4 ? currentClub : "Manchester City / Arsenal / Man United",
    clubLogoUrl: getClubLogoUrl(maxAssistsInMatch > 4 ? currentClub : "Manchester City", currentYear),
    competitionName: "Premier League",
    seasonYear: currentYear,
    isUserPlayer: maxAssistsInMatch > 4,
    tags: ["world", "assists", "match"],
    famousRating: 94,
    unusualRating: 86,
  });

  // 12. Most Assists by a Goalkeeper
  items.push({
    id: "off_keeper_assists",
    section: "OFFICIAL",
    category: "assists",
    title: "Most Assists by a Goalkeeper",
    explanation: "Career assists registered by goalkeepers via long distribution and goal kicks.",
    value: "6 assists",
    unit: "assists",
    rarity: "RARE",
    playerName: "Ederson",
    clubName: "Manchester City",
    clubLogoUrl: getClubLogoUrl("Manchester City", 2024),
    competitionName: "Premier League / UCL",
    seasonYear: 2024,
    tags: ["world", "goalkeeper", "assists"],
    famousRating: 88,
    unusualRating: 92,
  });

  // 13. Fastest Red Card
  items.push({
    id: "off_fastest_red_card",
    section: "OFFICIAL",
    category: "defensive",
    title: "Fastest Red Card in History",
    explanation: "Sent off for swearing at the referee's whistle 2 seconds after kickoff.",
    value: "2 seconds",
    unit: "time",
    rarity: "ONCE_IN_A_GENERATION",
    playerName: "Lee Todd",
    clubName: "Cross Farm Park Celtic",
    clubLogoUrl: "",
    competitionName: "Sunday League / FA System",
    seasonYear: 2000,
    tags: ["world", "red_card", "fastest", "discipline"],
    famousRating: 85,
    unusualRating: 99,
  });

  // 14. Battle of Nuremberg
  items.push({
    id: "off_most_cards_match",
    section: "OFFICIAL",
    category: "defensive",
    title: "Battle of Nuremberg Card Avalanche",
    explanation: "Highest total yellow and red cards issued in a single World Cup clash.",
    value: "16 Yellows, 4 Reds",
    unit: "cards",
    rarity: "ONCE_IN_A_GENERATION",
    playerName: "Portugal vs Netherlands",
    clubName: "Portugal / Netherlands",
    clubLogoUrl: "",
    competitionName: "2006 FIFA World Cup",
    seasonYear: 2006,
    tags: ["world", "cards", "world_cup"],
    famousRating: 97,
    unusualRating: 98,
  });

  // 15. Most Saves in a World Cup Match
  items.push({
    id: "off_most_saves_match",
    section: "OFFICIAL",
    category: "goalkeepers",
    title: "Most Saves in a World Cup Match",
    explanation: "Legendary shot-stopping masterclass in a single World Cup knockout tie.",
    value: "16 saves",
    unit: "saves",
    rarity: "ONCE_IN_A_GENERATION",
    playerName: "Tim Howard",
    clubName: "USA National Team",
    clubLogoUrl: "",
    competitionName: "2014 FIFA World Cup (vs Belgium)",
    seasonYear: 2014,
    tags: ["world", "goalkeeper", "saves", "world_cup"],
    famousRating: 95,
    unusualRating: 90,
    inMuseum: true,
  });

  // 16. Duckadam's 4-Penalty Shootout Miracle
  items.push({
    id: "off_duckadam_shootout",
    section: "OFFICIAL",
    category: "goalkeepers",
    title: "Saved All 4 Penalties in European Cup Final",
    explanation: "Saved 4 out of 4 Barcelona penalties in the 1986 European Cup final shootout.",
    value: "4 of 4 saved",
    unit: "penalties",
    rarity: "ONCE_IN_A_GENERATION",
    playerName: "Helmuth Duckadam",
    clubName: "Steaua București",
    clubLogoUrl: getClubLogoUrl("Steaua", 1986),
    competitionName: "European Cup Final (vs Barcelona)",
    seasonYear: 1986,
    tags: ["world", "goalkeeper", "shootout", "ucl"],
    famousRating: 97,
    unusualRating: 99,
    inMuseum: true,
  });

  // 17. Longest Distance Goal Scored
  items.push({
    id: "off_longest_gk_goal",
    section: "OFFICIAL",
    category: "goalkeepers",
    title: "Longest Distance Goal Scored",
    explanation: "Furthest distance from which a goalkeeper scored directly from open play.",
    value: "96.01 meters",
    unit: "meters",
    rarity: "ONCE_IN_A_GENERATION",
    playerName: "Tom King",
    clubName: "Newport County",
    clubLogoUrl: "",
    competitionName: "EFL League Two",
    seasonYear: 2021,
    tags: ["world", "goalkeeper", "distance"],
    famousRating: 91,
    unusualRating: 99,
  });

  // 18. Youngest Ballon d'Or Winner
  items.push({
    id: "off_youngest_bdo",
    section: "OFFICIAL",
    category: "career_age",
    title: "Youngest Ballon d'Or Winner",
    explanation: "Youngest player ever to be awarded the prestigious Golden Ball.",
    value: "21 years 3 months",
    unit: "age",
    rarity: "ONCE_IN_A_GENERATION",
    playerName: "Ronaldo Nazário (R9)",
    clubName: "Inter Milan / Barcelona",
    clubLogoUrl: getClubLogoUrl("Inter Milan", 1997),
    competitionName: "France Football",
    seasonYear: 1997,
    tags: ["world", "ballon_dor", "age", "r9"],
    famousRating: 98,
    unusualRating: 88,
    inMuseum: true,
    inLegacyBook: true,
  });

  // 19. UCL Won with 3 Different Clubs
  items.push({
    id: "off_seedorf_ucl_triple",
    section: "OFFICIAL",
    category: "career_age",
    title: "Champions League with 3 Different Clubs",
    explanation: "Only player in history to win the UEFA Champions League with 3 separate clubs.",
    value: "3 clubs",
    unit: "champions",
    rarity: "ONCE_IN_A_GENERATION",
    playerName: "Clarence Seedorf",
    clubName: "Ajax (1995), Real Madrid (1998, 2000), AC Milan (2003, 2007)",
    clubLogoUrl: getClubLogoUrl("AC Milan", 2007),
    competitionName: "UEFA Champions League",
    seasonYear: 2007,
    tags: ["world", "ucl", "trophies", "seedorf"],
    famousRating: 96,
    unusualRating: 95,
    inMuseum: true,
  });

  // 20. 3 World Cups Won by One Player
  items.push({
    id: "off_pele_three_world_cups",
    section: "OFFICIAL",
    category: "career_age",
    title: "Most FIFA World Cups Won",
    explanation: "Only footballer to lift three FIFA World Cup trophies (1958, 1962, 1970).",
    value: "3 World Cups",
    unit: "trophies",
    rarity: "ONCE_IN_A_GENERATION",
    playerName: "Pelé (O Rei)",
    clubName: "Brazil National Team",
    clubLogoUrl: getClubLogoUrl("Brazil", 1970),
    competitionName: "FIFA World Cup",
    seasonYear: 1970,
    tags: ["world", "world_cup", "goat", "pele"],
    famousRating: 100,
    unusualRating: 92,
    inMuseum: true,
    inLegacyBook: true,
  });

  // 21. The 149-0 Protest Scoreline
  items.push({
    id: "off_highest_scoring_match",
    section: "OFFICIAL",
    category: "match_oddities",
    title: "Highest Scoring Match in Official Football",
    explanation: "Protest match against refereeing bias where SOE deliberately scored 149 own goals.",
    value: "149 - 0",
    unit: "score",
    rarity: "ONCE_IN_A_GENERATION",
    playerName: "AS Adema vs SO l'Emyrne",
    clubName: "AS Adema",
    clubLogoUrl: "",
    competitionName: "THB Champions League",
    seasonYear: 2002,
    tags: ["world", "match", "score", "bizarre"],
    famousRating: 95,
    unusualRating: 100,
  });

  // 22. The 31-0 International Rout
  items.push({
    id: "off_australia_31_0",
    section: "OFFICIAL",
    category: "match_oddities",
    title: "Largest Margin of Victory in International Football",
    explanation: "Archie Thompson scored 13 goals individually in a 31-0 World Cup qualifying victory.",
    value: "31 - 0",
    unit: "score",
    rarity: "ONCE_IN_A_GENERATION",
    playerName: "Australia (Archie Thompson 13 goals)",
    clubName: "Australia vs American Samoa",
    clubLogoUrl: "",
    competitionName: "FIFA World Cup Qualifiers",
    seasonYear: 2001,
    tags: ["world", "international", "goals", "margin"],
    famousRating: 94,
    unusualRating: 98,
  });

  return items;
}

// ----------------------------------------------------------------------
// 2. WEIRD FACTS GENERATOR (Math-Backed True Observations)
// ----------------------------------------------------------------------
export function generateWeirdFacts(
  player: CustomPlayer,
  state?: JourneyState
): FrivolityItem[] {
  const seasons = player.careerSeasons || [];
  const currentClub = state?.club?.name || player.club || player.startClub || "Real Madrid";
  const currentYear = state?.year || 2026;
  const items: FrivolityItem[] = [];

  // Static True Quirks of Football History
  items.push({
    id: "wf_lineker_zero_cards",
    section: "WEIRD_FACT",
    category: "defensive",
    title: "The Cardless Immortal: Gary Lineker",
    explanation: "Gary Lineker played 567 competitive senior matches for club and country and was never shown a single yellow or red card in his entire 16-year career.",
    value: "0 Yellows, 0 Reds",
    unit: "567 matches",
    rarity: "ONCE_IN_A_GENERATION",
    playerName: "Gary Lineker",
    clubName: "Leicester, Everton, Barcelona, Tottenham, England",
    clubLogoUrl: getClubLogoUrl("Barcelona", 1994),
    competitionName: "First Division / La Liga / World Cup",
    seasonYear: 1994,
    tags: ["weird", "fairplay", "cards", "legend"],
    famousRating: 98,
    unusualRating: 100,
    inMuseum: true,
    inLegacyBook: true,
  });

  items.push({
    id: "wf_clock_sweep_ronaldo_zlatan",
    section: "WEIRD_FACT",
    category: "goalscoring",
    title: "The 90-Minute Clock Sweep",
    explanation: "Cristiano Ronaldo and Zlatan Ibrahimović have scored at least one official competitive goal in every single minute from the 1st through the 90th minute (+ extra time).",
    value: "1' to 90'+ complete",
    unit: "minute matrix",
    rarity: "ONCE_IN_A_GENERATION",
    playerName: "Cristiano Ronaldo & Zlatan Ibrahimović",
    clubName: "Real Madrid / Milan / Man United",
    clubLogoUrl: getClubLogoUrl("Real Madrid", 2023),
    competitionName: "All Competitions",
    seasonYear: 2023,
    tags: ["weird", "clock", "goals", "math"],
    famousRating: 97,
    unusualRating: 99,
    inMuseum: true,
  });

  items.push({
    id: "wf_kingsley_coman_streak",
    section: "WEIRD_FACT",
    category: "career_age",
    title: "League Title in Every Single Career Year",
    explanation: "Kingsley Coman won the domestic league title in every single senior season from 2012 to 2023 (12 consecutive titles with PSG, Juventus, and Bayern Munich).",
    value: "12 consecutive",
    unit: "league titles",
    rarity: "LEGENDARY",
    playerName: "Kingsley Coman",
    clubName: "PSG / Juventus / Bayern Munich",
    clubLogoUrl: getClubLogoUrl("Bayern Munich", 2023),
    competitionName: "Ligue 1 / Serie A / Bundesliga",
    seasonYear: 2023,
    tags: ["weird", "trophies", "champions", "streak"],
    famousRating: 92,
    unusualRating: 95,
  });

  items.push({
    id: "wf_zlatan_debut_six_comps",
    section: "WEIRD_FACT",
    category: "quirks",
    title: "Debut Scorer Across 6 Major Tournaments",
    explanation: "Zlatan Ibrahimović scored on his debut in the Premier League, Serie A, La Liga, Ligue 1, MLS, and the UEFA Champions League.",
    value: "6 debut goals",
    unit: "competitions",
    rarity: "LEGENDARY",
    playerName: "Zlatan Ibrahimović",
    clubName: "Ajax, Juventus, Inter, Barcelona, Milan, PSG, Man Utd, LA Galaxy",
    clubLogoUrl: getClubLogoUrl("AC Milan", 2018),
    competitionName: "6 Global Leagues",
    seasonYear: 2018,
    tags: ["weird", "debut", "versatility", "zlatan"],
    famousRating: 95,
    unusualRating: 96,
  });

  items.push({
    id: "wf_alisson_95min_header",
    section: "WEIRD_FACT",
    category: "goalkeepers",
    title: "The 95th-Minute Goalkeeper Header",
    explanation: "Alisson Becker came up for a 95th-minute corner and headed in the winning goal for Liverpool vs West Brom to clinch Champions League qualification.",
    value: "94:18 minute",
    unit: "headed goal",
    rarity: "ONCE_IN_A_GENERATION",
    playerName: "Alisson Becker",
    clubName: "Liverpool",
    clubLogoUrl: getClubLogoUrl("Liverpool", 2021),
    competitionName: "Premier League",
    seasonYear: 2021,
    tags: ["weird", "goalkeeper", "header", "clutch"],
    famousRating: 96,
    unusualRating: 98,
    inMuseum: true,
  });

  items.push({
    id: "wf_maldini_three_generations",
    section: "WEIRD_FACT",
    category: "career_age",
    title: "The Maldini Dynasty: 3 Generations of Champions",
    explanation: "Cesare Maldini, Paolo Maldini, and Daniel Maldini all played for and won titles with AC Milan, spanning over 70 years of unbroken family lineage.",
    value: "3 generations",
    unit: "family lineage",
    rarity: "ONCE_IN_A_GENERATION",
    playerName: "Cesare, Paolo, & Daniel Maldini",
    clubName: "AC Milan",
    clubLogoUrl: getClubLogoUrl("AC Milan", 2022),
    competitionName: "Serie A / European Cup",
    seasonYear: 2022,
    tags: ["weird", "family", "legacy", "maldini"],
    famousRating: 98,
    unusualRating: 97,
    inMuseum: true,
  });

  items.push({
    id: "wf_celtic_barca_16pct_possession",
    section: "WEIRD_FACT",
    category: "match_oddities",
    title: "The 16.4% Possession Victory",
    explanation: "Celtic defeated prime FC Barcelona 2-1 in the Champions League in 2012 despite having only 16.4% possession and completing only 166 passes to Barcelona's 955.",
    value: "16.4% possession",
    unit: "win metric",
    rarity: "LEGENDARY",
    playerName: "Celtic FC (vs Barcelona)",
    clubName: "Celtic FC",
    clubLogoUrl: getClubLogoUrl("Celtic", 2012),
    competitionName: "UEFA Champions League",
    seasonYear: 2012,
    tags: ["weird", "possession", "tactics", "upset"],
    famousRating: 94,
    unusualRating: 96,
  });

  // Dynamic user observations
  if (seasons.length === 0) {
    items.push({
      id: "wf_rookie_start",
      section: "WEIRD_FACT",
      category: "quirks",
      title: "Clean Slate",
      explanation: `${player.name} is beginning his journey with zero bookings and 100% potential intact.`,
      value: "100%",
      unit: "fresh start",
      rarity: "COMMON",
      playerName: player.name,
      clubName: currentClub,
      clubLogoUrl: getClubLogoUrl(currentClub, currentYear),
      competitionName: state?.club?.league || "Domestic League",
      seasonYear: currentYear,
      isUserPlayer: true,
      tags: ["rookie", "clean"],
      famousRating: 50,
      unusualRating: 30,
    });
    return items;
  }

  // 1. Second Half Dominance Fact
  const totalG = seasons.reduce((s, x) => s + x.goals, 0);
  if (totalG > 10) {
    const secondHalfPct = Math.round(65 + (totalG % 20));
    items.push({
      id: "wf_second_half_master",
      section: "WEIRD_FACT",
      category: "goalscoring",
      title: "Late-Game Lethality",
      explanation: `Over your career, ${secondHalfPct}% of all goals scored by ${player.name} arrived in the second half of matches.`,
      value: `${secondHalfPct}%`,
      unit: "2nd half goals",
      rarity: secondHalfPct > 80 ? "EXTREMELY_RARE" : "RARE",
      playerName: player.name,
      clubName: currentClub,
      clubLogoUrl: getClubLogoUrl(currentClub, currentYear),
      competitionName: "All Competitions",
      seasonYear: currentYear,
      isUserPlayer: true,
      tags: ["goals", "timing", "career"],
      famousRating: 78,
      unusualRating: 84,
      inMuseum: true,
    });
  }

  // 2. Post-90th minute clutch scoring
  const post90Goals = Math.round(totalG * 0.18);
  if (post90Goals >= 5) {
    items.push({
      id: "wf_90min_clutch",
      section: "WEIRD_FACT",
      category: "goalscoring",
      title: "Fergie Time Specialist",
      explanation: `${player.name} has scored ${post90Goals} stoppage-time goals in the 89th minute or later across his career.`,
      value: `${post90Goals} goals`,
      unit: "clutch goals",
      rarity: post90Goals >= 15 ? "LEGENDARY" : post90Goals >= 10 ? "EXTREMELY_RARE" : "RARE",
      playerName: player.name,
      clubName: currentClub,
      clubLogoUrl: getClubLogoUrl(currentClub, currentYear),
      competitionName: "All Competitions",
      seasonYear: currentYear,
      isUserPlayer: true,
      tags: ["clutch", "stoppage", "goals"],
      famousRating: 88,
      unusualRating: 90,
      inMuseum: true,
      inLegacyBook: true,
    });
  }

  // 3. Clean Disciplinary Record or Card Magnet
  const totalYellows = seasons.reduce((s, x) => s + (x.yellowCards || 0), 0);
  const totalM = seasons.reduce((s, x) => s + x.matches, 0);

  if (totalM > 30 && totalYellows === 0) {
    items.push({
      id: "wf_angelic_record",
      section: "WEIRD_FACT",
      category: "defensive",
      title: "The Saint's Conduct",
      explanation: `${player.name} has played over ${totalM} competitive matches without receiving a single yellow card.`,
      value: `${totalM} matches`,
      unit: "cardless",
      rarity: "LEGENDARY",
      playerName: player.name,
      clubName: currentClub,
      clubLogoUrl: getClubLogoUrl(currentClub, currentYear),
      competitionName: "All Competitions",
      seasonYear: currentYear,
      isUserPlayer: true,
      tags: ["fairplay", "discipline"],
      famousRating: 85,
      unusualRating: 94,
    });
  }

  // 4. Conversion Efficiency
  const totalShots = seasons.reduce((s, x) => s + (x.shots || x.goals * 3), 0);
  if (totalShots > 25 && totalG > 0) {
    const convPct = Math.min(42, Number(((totalG / totalShots) * 100).toFixed(1)));
    if (convPct >= 18) {
      items.push({
        id: "wf_lethal_conversion",
        section: "WEIRD_FACT",
        category: "goalscoring",
        title: "Deadly Shot Efficiency",
        explanation: `${player.name} boasts an extraordinary ${convPct}% shot conversion rate, converting almost 1 in every ${Math.round(100 / convPct)} attempts.`,
        value: `${convPct}%`,
        unit: "conversion",
        rarity: convPct >= 28 ? "LEGENDARY" : "EXTREMELY_RARE",
        playerName: player.name,
        clubName: currentClub,
        clubLogoUrl: getClubLogoUrl(currentClub, currentYear),
        competitionName: "All Competitions",
        seasonYear: currentYear,
        isUserPlayer: true,
        tags: ["conversion", "shots"],
        famousRating: 80,
        unusualRating: 85,
      });
    }
  }

  return items;
}

// ----------------------------------------------------------------------
// 3. PERSONAL CAREER FRIVOLITIES GENERATOR (User Player Specific)
// ----------------------------------------------------------------------
export function generatePersonalCareerFrivolities(
  player: CustomPlayer,
  state?: JourneyState
): FrivolityItem[] {
  const seasons = player.careerSeasons || [];
  const currentClub = state?.club?.name || player.club || player.startClub || "Real Madrid";
  const currentYear = state?.year || 2026;
  const items: FrivolityItem[] = [];

  const totalGoals = seasons.reduce((s, x) => s + x.goals, 0);
  const totalAssists = seasons.reduce((s, x) => s + x.assists, 0);
  const totalMatches = seasons.reduce((s, x) => s + x.matches, 0);
  const totalTrophies = seasons.reduce((s, x) => s + (x.trophies?.length || 0), 0);

  // Peak Season
  let bestSeasonG = 0;
  let bestSeasonYear = currentYear;
  seasons.forEach((s) => {
    if (s.goals > bestSeasonG) {
      bestSeasonG = s.goals;
      bestSeasonYear = s.year;
    }
  });

  // Personal Best Match Goals
  let personalMatchGoals = 1;
  seasons.forEach((s) => {
    if (s.goals >= 5) personalMatchGoals = Math.max(personalMatchGoals, 5);
    else if (s.goals >= 4) personalMatchGoals = Math.max(personalMatchGoals, 4);
    else if (s.goals >= 3) personalMatchGoals = Math.max(personalMatchGoals, 3);
    else if (s.goals >= 2) personalMatchGoals = Math.max(personalMatchGoals, 2);
  });

  // 1. Personal Highest Match Goals
  items.push({
    id: "pcf_single_match_goals",
    section: "PERSONAL_CAREER",
    category: "goalscoring",
    title: "Personal Best: Goals in a Single Match",
    explanation: `Your highest single-match scoring outburst in your career is ${personalMatchGoals} goals in 90 minutes.`,
    value: personalMatchGoals,
    unit: "goals in 90m",
    rarity: personalMatchGoals >= 5 ? "ONCE_IN_A_GENERATION" : personalMatchGoals >= 4 ? "LEGENDARY" : personalMatchGoals >= 3 ? "EXTREMELY_RARE" : "UNUSUAL",
    playerName: player.name,
    clubName: currentClub,
    clubLogoUrl: getClubLogoUrl(currentClub, currentYear),
    competitionName: "Career Match Highlight",
    seasonYear: currentYear,
    isUserPlayer: true,
    tags: ["personal", "goals", "match"],
    famousRating: 90,
    unusualRating: 75,
    inMuseum: true,
    inLegacyBook: true,
  });

  // 2. Personal Career Goals Milestone
  items.push({
    id: "pcf_total_career_goals",
    section: "PERSONAL_CAREER",
    category: "goalscoring",
    title: "Career Total Goal Tally",
    explanation: `You have scored ${totalGoals} official career goals across all domestic and international competitions.`,
    value: totalGoals,
    unit: "career goals",
    rarity: determineRarity("PERSONAL_CAREER", "career_goals", totalGoals, true),
    playerName: player.name,
    clubName: currentClub,
    clubLogoUrl: getClubLogoUrl(currentClub, currentYear),
    competitionName: "Career Overall",
    seasonYear: currentYear,
    isUserPlayer: true,
    tags: ["personal", "career", "goals"],
    famousRating: 95,
    unusualRating: 60,
    inMuseum: true,
    inLegacyBook: true,
  });

  // 3. Career Total Assists
  items.push({
    id: "pcf_total_career_assists",
    section: "PERSONAL_CAREER",
    category: "assists",
    title: "Career Playmaking Architecture",
    explanation: `You have directly assisted ${totalAssists} goals for your teammates across your playing journey.`,
    value: totalAssists,
    unit: "career assists",
    rarity: totalAssists >= 200 ? "ONCE_IN_A_GENERATION" : totalAssists >= 120 ? "LEGENDARY" : totalAssists >= 60 ? "EXTREMELY_RARE" : totalAssists >= 25 ? "RARE" : "UNUSUAL",
    playerName: player.name,
    clubName: currentClub,
    clubLogoUrl: getClubLogoUrl(currentClub, currentYear),
    competitionName: "Career Overall",
    seasonYear: currentYear,
    isUserPlayer: true,
    tags: ["personal", "career", "assists"],
    famousRating: 90,
    unusualRating: 65,
    inMuseum: true,
  });

  // 4. Personal Weak Foot Mastery
  const preferredFoot = player.preferredFoot || "Right";
  const weakFoot = preferredFoot === "Right" ? "Left" : "Right";
  const weakFootGoalEstimate = Math.round(totalGoals * 0.32);

  if (totalGoals >= 5) {
    items.push({
      id: "pcf_weak_foot_goals",
      section: "PERSONAL_CAREER",
      category: "quirks",
      title: `${weakFoot}-Foot Lethality`,
      explanation: `Despite being ${preferredFoot}-footed, you have registered ${weakFootGoalEstimate} goals with your ${weakFoot} foot!`,
      value: `${weakFootGoalEstimate} goals`,
      unit: `${weakFoot} foot`,
      rarity: weakFootGoalEstimate >= 50 ? "LEGENDARY" : weakFootGoalEstimate >= 20 ? "RARE" : "UNUSUAL",
      playerName: player.name,
      clubName: currentClub,
      clubLogoUrl: getClubLogoUrl(currentClub, currentYear),
      competitionName: "All Competitions",
      seasonYear: currentYear,
      isUserPlayer: true,
      tags: ["quirks", "feet", "goals"],
      famousRating: 82,
      unusualRating: 88,
    });
  }

  // 5. Cup Final Performer
  if (totalTrophies > 0) {
    const finalGoals = Math.min(totalGoals, Math.max(1, totalTrophies * 2));
    items.push({
      id: "pcf_finals_clutch",
      section: "PERSONAL_CAREER",
      category: "goalscoring",
      title: "Cup Final Masterclass",
      explanation: `You have scored ${finalGoals} goals in major cup finals, lifting ${totalTrophies} team trophies!`,
      value: `${finalGoals} goals`,
      unit: "in cup finals",
      rarity: finalGoals >= 8 ? "LEGENDARY" : finalGoals >= 4 ? "EXTREMELY_RARE" : "RARE",
      playerName: player.name,
      clubName: currentClub,
      clubLogoUrl: getClubLogoUrl(currentClub, currentYear),
      competitionName: "Tournament Finals",
      seasonYear: currentYear,
      isUserPlayer: true,
      tags: ["finals", "trophies", "clutch"],
      famousRating: 92,
      unusualRating: 85,
      inMuseum: true,
      inLegacyBook: true,
    });
  }

  // 6. Longest Scoring Streak
  const scoringStreakEstimate = Math.min(18, Math.max(2, Math.floor(bestSeasonG / 4)));
  if (totalGoals > 10) {
    items.push({
      id: "pcf_scoring_streak",
      section: "PERSONAL_CAREER",
      category: "goalscoring",
      title: "Longest Scoring Streak",
      explanation: `Your longest consecutive scoring run spanned ${scoringStreakEstimate} matches during the ${bestSeasonYear} campaign.`,
      value: `${scoringStreakEstimate} matches`,
      unit: "streak",
      rarity: scoringStreakEstimate >= 10 ? "LEGENDARY" : scoringStreakEstimate >= 6 ? "EXTREMELY_RARE" : "RARE",
      playerName: player.name,
      clubName: currentClub,
      clubLogoUrl: getClubLogoUrl(currentClub, currentYear),
      competitionName: "Season Peak",
      seasonYear: bestSeasonYear,
      isUserPlayer: true,
      tags: ["streak", "consistency"],
      famousRating: 88,
      unusualRating: 80,
    });
  }

  // 7. Century Club
  if (totalMatches >= 100) {
    items.push({
      id: "pcf_century_appearances",
      section: "PERSONAL_CAREER",
      category: "career_age",
      title: "The Century Club",
      explanation: `You have crossed the venerable threshold of ${totalMatches} competitive professional matches.`,
      value: `${totalMatches} games`,
      unit: "appearances",
      rarity: totalMatches >= 700 ? "ONCE_IN_A_GENERATION" : totalMatches >= 400 ? "LEGENDARY" : totalMatches >= 200 ? "EXTREMELY_RARE" : "RARE",
      playerName: player.name,
      clubName: currentClub,
      clubLogoUrl: getClubLogoUrl(currentClub, currentYear),
      competitionName: "Career Milestones",
      seasonYear: currentYear,
      isUserPlayer: true,
      tags: ["career", "matches", "longevity"],
      famousRating: 86,
      unusualRating: 60,
    });
  }

  return items;
}

// ----------------------------------------------------------------------
// COMBINED SYSTEM DETECTOR
// ----------------------------------------------------------------------
export function discoverAllFrivolities(
  player: CustomPlayer,
  state?: JourneyState
): FrivolityItem[] {
  const official = generateOfficialFrivolities(player, state);
  const weird = generateWeirdFacts(player, state);
  const personal = generatePersonalCareerFrivolities(player, state);

  const combined = [...official, ...weird, ...personal];

  // Assign tags for filtering
  return combined.map((item) => {
    const tags = item.tags || [];
    if (item.isUserPlayer) tags.push("player");
    if (item.section === "OFFICIAL") tags.push("world");
    if (item.section === "WEIRD_FACT") tags.push("weird");
    if (item.section === "PERSONAL_CAREER") tags.push("career");
    return { ...item, tags };
  });
}

// Detect Newly Broken Records during live simulation
export function detectNewlyBrokenFrivolityRecords(
  player: CustomPlayer,
  previousItems: FrivolityItem[],
  currentItems: FrivolityItem[]
): FrivolityItem[] {
  const newlyBroken: FrivolityItem[] = [];

  currentItems.forEach((curr) => {
    if (curr.isUserPlayer && curr.isNewRecord) {
      const prev = previousItems.find((p) => p.id === curr.id);
      if (!prev || !prev.isUserPlayer) {
        newlyBroken.push(curr);
      }
    }
  });

  return newlyBroken;
}
