import { CustomPlayer, SeasonResult, FootballRecord, MemorabiliaItem } from "../../types";
import { generatePersonalCareerFrivolities } from "../../engine/FrivolityEngine";

import {
  MuseumWingInfo,
  TrophyExhibit,
  AwardExhibit,
  JerseyExhibit,
  BootExhibit,
  MatchBallExhibit,
  StatueExhibit,
  TimelineEvent,
  TheaterMoment,
  FamilyMemberExhibit,
  PhotoExhibit,
  MuseumAchievement,
  MuseumCustomization,
} from "../../types/museum";
import { REAL_LIFE_WIKIPEDIA_DB, RealLifePlayerStats } from "../../data/realLifeWikipediaDatabase";

export interface CompleteMuseumData {
  wings: MuseumWingInfo[];
  trophies: TrophyExhibit[];
  awards: AwardExhibit[];
  jerseys: JerseyExhibit[];
  boots: BootExhibit[];
  matchBalls: MatchBallExhibit[];
  statues: StatueExhibit[];
  timeline: TimelineEvent[];
  theaterMoments: TheaterMoment[];
  familyMembers: FamilyMemberExhibit[];
  photos: PhotoExhibit[];
  memorabilia: MemorabiliaItem[];
  records: FootballRecord[];
  achievements: MuseumAchievement[];
  customization: MuseumCustomization;
  stats: {
    totalTrophies: number;
    totalAwards: number;
    totalGoals: number;
    totalAssists: number;
    totalMatches: number;
    museumPrestigeScore: number;
    unlockedWingsCount: number;
    visitorsPerDay: number;
  };
}

// Helper to get real historical trophies and awards for legends/real players
function getRealLegendExhibits(player: CustomPlayer): {
  trophies: TrophyExhibit[];
  awards: AwardExhibit[];
} | null {
  const pName = player.name.trim();
  const lowerName = pName.toLowerCase();
  const realWikiData: RealLifePlayerStats | undefined =
    REAL_LIFE_WIKIPEDIA_DB[pName] ||
    Object.values(REAL_LIFE_WIKIPEDIA_DB).find(
      (p) => p.playerName.toLowerCase() === lowerName || lowerName.includes(p.playerName.toLowerCase())
    );

  // Lionel Messi
  if (lowerName.includes("messi")) {
    const trophies: TrophyExhibit[] = [
      {
        id: "trophy-wc",
        title: "FIFA World Cup",
        competition: "FIFA World Cup",
        key: "wc",
        year: 2022,
        season: "2022/2023",
        club: "Argentina",
        count: 1,
        rarity: "Mythic",
        matchDetails: { opponent: "France", score: "3-3 (4-2 pens)", playerRating: 9.8, stadium: "Lusail Stadium", goalsScored: 2 },
        pos3D: { x: 0, y: 0, z: 0 },
      },
      {
        id: "trophy-ucl",
        title: "UEFA Champions League",
        competition: "UEFA Champions League",
        key: "ucl",
        year: 2015,
        season: "2014/2015",
        club: "FC Barcelona",
        count: 4,
        rarity: "Legendary",
        matchDetails: { opponent: "Juventus", score: "3-1", playerRating: 9.1, stadium: "Olympiastadion Berlin", goalsScored: 1, assistsGiven: 1 },
        pos3D: { x: 0, y: 0, z: 0 },
      },
      {
        id: "trophy-laliga",
        title: "La Liga Title",
        competition: "La Liga Santander",
        key: "la_liga",
        year: 2019,
        season: "2018/2019",
        club: "FC Barcelona",
        count: 10,
        rarity: "Legendary",
        matchDetails: { opponent: "Levante", score: "1-0", playerRating: 9.2, stadium: "Camp Nou", goalsScored: 1 },
        pos3D: { x: 0, y: 0, z: 0 },
      },
      {
        id: "trophy-copa-america",
        title: "Copa América",
        competition: "CONMEBOL Copa América",
        key: "copa_america",
        year: 2024,
        season: "2023/2024",
        club: "Argentina",
        count: 2,
        rarity: "Legendary",
        matchDetails: { opponent: "Brazil / Colombia", score: "1-0", playerRating: 9.0, stadium: "Hard Rock Stadium", goalsScored: 1 },
        pos3D: { x: 0, y: 0, z: 0 },
      },
      {
        id: "trophy-copa-rey",
        title: "Copa del Rey",
        competition: "Copa del Rey",
        key: "domestic_cup",
        year: 2021,
        season: "2020/2021",
        club: "FC Barcelona",
        count: 7,
        rarity: "Rare",
        matchDetails: { opponent: "Athletic Bilbao", score: "4-0", playerRating: 9.6, stadium: "Estadio La Cartuja", goalsScored: 2 },
        pos3D: { x: 0, y: 0, z: 0 },
      },
      {
        id: "trophy-ligue1",
        title: "Ligue 1 Title",
        competition: "Ligue 1 Uber Eats",
        key: "domestic_league",
        year: 2023,
        season: "2022/2023",
        club: "Paris Saint-Germain",
        count: 2,
        rarity: "Epic",
        matchDetails: { opponent: "Strasbourg", score: "1-1", playerRating: 8.5, stadium: "Parc des Princes", goalsScored: 1 },
        pos3D: { x: 0, y: 0, z: 0 },
      },
      {
        id: "trophy-cwc",
        title: "FIFA Club World Cup",
        competition: "FIFA Club World Cup",
        key: "cwc",
        year: 2015,
        season: "2015/2016",
        club: "FC Barcelona",
        count: 3,
        rarity: "Epic",
        matchDetails: { opponent: "River Plate", score: "3-0", playerRating: 9.0, stadium: "International Stadium Yokohama", goalsScored: 1 },
        pos3D: { x: 0, y: 0, z: 0 },
      },
      {
        id: "trophy-leagues-cup",
        title: "Leagues Cup",
        competition: "CONCACAF Leagues Cup",
        key: "domestic_cup",
        year: 2023,
        season: "2023",
        club: "Inter Miami",
        count: 1,
        rarity: "Rare",
        matchDetails: { opponent: "Nashville SC", score: "1-1 (10-9 pens)", playerRating: 9.5, stadium: "Geodis Park", goalsScored: 1 },
        pos3D: { x: 0, y: 0, z: 0 },
      },
    ];

    const awards: AwardExhibit[] = [
      {
        id: "award-bdor",
        title: "8x Ballon d'Or Victories (World Record)",
        awardName: "Ballon d'Or",
        category: "Individual World Player of the Year",
        key: "bdor",
        winningSeason: "2009, 2010, 2011, 2012, 2015, 2019, 2021, 2023",
        year: 2023,
        reason: "Unprecedented record of 8 Ballon d'Or trophies across three different decades.",
        rarity: "Mythic",
        seasonStats: { goals: 73, assists: 29, matches: 60, avgRating: 9.12 },
        pos3D: { x: 0, y: 0, z: 0 },
      },
      {
        id: "award-gshoe",
        title: "6x European Golden Shoe",
        awardName: "European Golden Shoe",
        category: "Continental Top Goalscorer",
        key: "golden_boot",
        winningSeason: "2010, 2012, 2013, 2017, 2018, 2019",
        year: 2019,
        reason: "Highest league goalscorer in Europe 6 times, including a 50-goal La Liga season.",
        rarity: "Legendary",
        seasonStats: { goals: 50, assists: 16, matches: 37, avgRating: 8.88 },
        pos3D: { x: 0, y: 0, z: 0 },
      },
      {
        id: "award-fifa-best",
        title: "3x The Best FIFA Men's Player",
        awardName: "FIFA The Best",
        category: "Global MVP Distinction",
        key: "fifa_best",
        winningSeason: "2019, 2022, 2023",
        year: 2023,
        reason: "Voted world's top footballer by captains, managers, and journalists worldwide.",
        rarity: "Legendary",
        seasonStats: { goals: 42, assists: 18, matches: 48, avgRating: 8.7 },
        pos3D: { x: 0, y: 0, z: 0 },
      },
      {
        id: "award-wc-golden-ball",
        title: "2x FIFA World Cup Golden Ball",
        awardName: "World Cup Golden Ball",
        category: "World Cup Player of the Tournament",
        key: "wc_golden_ball",
        winningSeason: "2014 & 2022 World Cups",
        year: 2022,
        reason: "Only player in football history to win two World Cup Golden Balls (2014 & 2022).",
        rarity: "Mythic",
        seasonStats: { goals: 7, assists: 3, matches: 7, avgRating: 9.1 },
        pos3D: { x: 0, y: 0, z: 0 },
      },
    ];

    return { trophies, awards };
  }

  // Cristiano Ronaldo
  if (lowerName.includes("ronaldo") && !lowerName.includes("nazário") && !lowerName.includes("nazario")) {
    const trophies: TrophyExhibit[] = [
      {
        id: "trophy-ucl",
        title: "UEFA Champions League",
        competition: "UEFA Champions League",
        key: "ucl",
        year: 2018,
        season: "2017/2018",
        club: "Real Madrid",
        count: 5,
        rarity: "Legendary",
        matchDetails: { opponent: "Liverpool", score: "3-1", playerRating: 9.0, stadium: "NSC Olympiyskiy", goalsScored: 1 },
        pos3D: { x: 0, y: 0, z: 0 },
      },
      {
        id: "trophy-euro",
        title: "UEFA European Championship",
        competition: "UEFA Euro",
        key: "euro",
        year: 2016,
        season: "2015/2016",
        club: "Portugal",
        count: 1,
        rarity: "Mythic",
        matchDetails: { opponent: "France", score: "1-0 AET", playerRating: 9.1, stadium: "Stade de France", goalsScored: 0 },
        pos3D: { x: 0, y: 0, z: 0 },
      },
      {
        id: "trophy-pl",
        title: "Premier League Title",
        competition: "Premier League",
        key: "premier_league",
        year: 2009,
        season: "2008/2009",
        club: "Manchester United",
        count: 3,
        rarity: "Legendary",
        matchDetails: { opponent: "Arsenal", score: "0-0", playerRating: 8.7, stadium: "Old Trafford", goalsScored: 0 },
        pos3D: { x: 0, y: 0, z: 0 },
      },
      {
        id: "trophy-laliga",
        title: "La Liga Title",
        competition: "La Liga Santander",
        key: "la_liga",
        year: 2017,
        season: "2016/2017",
        club: "Real Madrid",
        count: 2,
        rarity: "Legendary",
        matchDetails: { opponent: "Málaga", score: "2-0", playerRating: 9.2, stadium: "La Rosaleda", goalsScored: 1 },
        pos3D: { x: 0, y: 0, z: 0 },
      },
      {
        id: "trophy-seriea",
        title: "Serie A Title",
        competition: "Serie A TIM",
        key: "domestic_league",
        year: 2020,
        season: "2019/2020",
        club: "Juventus",
        count: 2,
        rarity: "Epic",
        matchDetails: { opponent: "Sampdoria", score: "2-0", playerRating: 8.8, stadium: "Allianz Stadium", goalsScored: 1 },
        pos3D: { x: 0, y: 0, z: 0 },
      },
      {
        id: "trophy-nations-league",
        title: "UEFA Nations League",
        competition: "UEFA Nations League",
        key: "euro",
        year: 2019,
        season: "2018/2019",
        club: "Portugal",
        count: 1,
        rarity: "Epic",
        matchDetails: { opponent: "Netherlands", score: "1-0", playerRating: 8.7, stadium: "Estádio do Dragão", goalsScored: 0 },
        pos3D: { x: 0, y: 0, z: 0 },
      },
    ];

    const awards: AwardExhibit[] = [
      {
        id: "award-bdor",
        title: "5x Ballon d'Or Victories",
        awardName: "Ballon d'Or",
        category: "Individual World Player of the Year",
        key: "bdor",
        winningSeason: "2008, 2013, 2014, 2016, 2017",
        year: 2017,
        reason: "Five-time Ballon d'Or winner and all-time leading goalscorer in UEFA Champions League history.",
        rarity: "Mythic",
        seasonStats: { goals: 61, assists: 22, matches: 54, avgRating: 9.05 },
        pos3D: { x: 0, y: 0, z: 0 },
      },
      {
        id: "award-gshoe",
        title: "4x European Golden Shoe",
        awardName: "European Golden Shoe",
        category: "Continental Top Goalscorer",
        key: "golden_boot",
        winningSeason: "2008, 2011, 2014, 2015",
        year: 2015,
        reason: "Four European Golden Shoes across Premier League and La Liga.",
        rarity: "Legendary",
        seasonStats: { goals: 48, assists: 16, matches: 35, avgRating: 8.9 },
        pos3D: { x: 0, y: 0, z: 0 },
      },
      {
        id: "award-fifa-best",
        title: "2x The Best FIFA Men's Player",
        awardName: "FIFA The Best",
        category: "Global MVP Distinction",
        key: "fifa_best",
        winningSeason: "2016 & 2017",
        year: 2017,
        reason: "Back-to-back FIFA The Best awards capping Real Madrid's European dominance.",
        rarity: "Legendary",
        seasonStats: { goals: 51, assists: 15, matches: 48, avgRating: 8.8 },
        pos3D: { x: 0, y: 0, z: 0 },
      },
    ];

    return { trophies, awards };
  }

  // Pelé
  if (lowerName.includes("pelé") || lowerName.includes("pele")) {
    const trophies: TrophyExhibit[] = [
      {
        id: "trophy-wc",
        title: "FIFA World Cup (3x Champion)",
        competition: "FIFA World Cup",
        key: "wc",
        year: 1970,
        season: "1970",
        club: "Brazil",
        count: 3,
        rarity: "Mythic",
        matchDetails: { opponent: "Italy", score: "4-1", playerRating: 9.9, stadium: "Estadio Azteca", goalsScored: 1 },
        pos3D: { x: 0, y: 0, z: 0 },
      },
      {
        id: "trophy-copa-libertadores",
        title: "Copa Libertadores",
        competition: "CONMEBOL Copa Libertadores",
        key: "ucl",
        year: 1963,
        season: "1963",
        club: "Santos FC",
        count: 2,
        rarity: "Legendary",
        matchDetails: { opponent: "Boca Juniors", score: "2-1", playerRating: 9.5, stadium: "La Bombonera", goalsScored: 1 },
        pos3D: { x: 0, y: 0, z: 0 },
      },
      {
        id: "trophy-brasileiro",
        title: "Brazilian Serie A Title",
        competition: "Taça Brasil / Roberto Gomes Pedrosa",
        key: "domestic_league",
        year: 1968,
        season: "1968",
        club: "Santos FC",
        count: 6,
        rarity: "Legendary",
        matchDetails: { opponent: "Botafogo", score: "3-0", playerRating: 9.2, stadium: "Vila Belmiro", goalsScored: 2 },
        pos3D: { x: 0, y: 0, z: 0 },
      },
    ];

    const awards: AwardExhibit[] = [
      {
        id: "award-century",
        title: "FIFA Player of the Century",
        awardName: "Player of the Century",
        category: "Lifetime Global Honor",
        key: "bdor",
        winningSeason: "Career Achievement",
        year: 2000,
        reason: "Officially designated as the Greatest Footballer of the 20th Century by FIFA.",
        rarity: "Mythic",
        seasonStats: { goals: 1281, assists: 350, matches: 1363, avgRating: 9.5 },
        pos3D: { x: 0, y: 0, z: 0 },
      },
      {
        id: "award-wc-golden-ball",
        title: "1970 World Cup Golden Ball",
        awardName: "World Cup Golden Ball",
        category: "World Cup Best Player",
        key: "wc_golden_ball",
        winningSeason: "1970 World Cup",
        year: 1970,
        reason: "Architect of the greatest World Cup campaign in football history with Brazil.",
        rarity: "Mythic",
        seasonStats: { goals: 4, assists: 6, matches: 6, avgRating: 9.8 },
        pos3D: { x: 0, y: 0, z: 0 },
      },
    ];

    return { trophies, awards };
  }

  // Diego Maradona
  if (lowerName.includes("maradona")) {
    const trophies: TrophyExhibit[] = [
      {
        id: "trophy-wc",
        title: "FIFA World Cup",
        competition: "FIFA World Cup",
        key: "wc",
        year: 1986,
        season: "1986",
        club: "Argentina",
        count: 1,
        rarity: "Mythic",
        matchDetails: { opponent: "West Germany", score: "3-2", playerRating: 9.9, stadium: "Estadio Azteca", goalsScored: 0, assistsGiven: 1 },
        pos3D: { x: 0, y: 0, z: 0 },
      },
      {
        id: "trophy-seriea",
        title: "Serie A Title",
        competition: "Serie A TIM",
        key: "domestic_league",
        year: 1990,
        season: "1989/1990",
        club: "Napoli",
        count: 2,
        rarity: "Legendary",
        matchDetails: { opponent: "Lazio", score: "1-0", playerRating: 9.4, stadium: "Stadio San Paolo", goalsScored: 0 },
        pos3D: { x: 0, y: 0, z: 0 },
      },
      {
        id: "trophy-uefa-cup",
        title: "UEFA Cup",
        competition: "UEFA Europa League / Cup",
        key: "ucl",
        year: 1989,
        season: "1988/1989",
        club: "Napoli",
        count: 1,
        rarity: "Legendary",
        matchDetails: { opponent: "VfB Stuttgart", score: "5-4 agg", playerRating: 9.2, stadium: "Neckarstadion", goalsScored: 1 },
        pos3D: { x: 0, y: 0, z: 0 },
      },
    ];

    const awards: AwardExhibit[] = [
      {
        id: "award-wc-golden-ball",
        title: "1986 World Cup Golden Ball",
        awardName: "World Cup Golden Ball",
        category: "World Cup Best Player",
        key: "wc_golden_ball",
        winningSeason: "1986 World Cup",
        year: 1986,
        reason: "Scored the Goal of the Century and Hand of God in an unforgettable World Cup run.",
        rarity: "Mythic",
        seasonStats: { goals: 5, assists: 5, matches: 7, avgRating: 9.7 },
        pos3D: { x: 0, y: 0, z: 0 },
      },
    ];

    return { trophies, awards };
  }

  // Generic match in REAL_LIFE_WIKIPEDIA_DB
  if (realWikiData) {
    const trophies: TrophyExhibit[] = [];
    const awards: AwardExhibit[] = [];

    if (realWikiData.worldCups > 0) {
      trophies.push({
        id: "trophy-wc",
        title: "FIFA World Cup",
        competition: "FIFA World Cup",
        key: "wc",
        year: 2018,
        season: "World Champion Season",
        club: player.nation || "National Team",
        count: realWikiData.worldCups,
        rarity: "Mythic",
        matchDetails: { opponent: "World Finalist", score: "2-1", playerRating: 9.2, stadium: "World Cup Arena", goalsScored: 1 },
        pos3D: { x: 0, y: 0, z: 0 },
      });
    }

    if (realWikiData.championsLeagues > 0) {
      trophies.push({
        id: "trophy-ucl",
        title: "UEFA Champions League",
        competition: "UEFA Champions League",
        key: "ucl",
        year: 2020,
        season: "European Victory",
        club: realWikiData.realClubs[0] || "Top Club",
        count: realWikiData.championsLeagues,
        rarity: "Legendary",
        matchDetails: { opponent: "European Giant", score: "2-0", playerRating: 8.9, stadium: "European Stadium", goalsScored: 1 },
        pos3D: { x: 0, y: 0, z: 0 },
      });
    }

    if (realWikiData.leagueTitles > 0) {
      trophies.push({
        id: "trophy-league",
        title: "Domestic League Championship",
        competition: "First Division League",
        key: "domestic_league",
        year: 2022,
        season: "Title Campaign",
        club: realWikiData.realClubs[0] || "Primary Club",
        count: realWikiData.leagueTitles,
        rarity: "Legendary",
        matchDetails: { opponent: "League Rival", score: "3-1", playerRating: 8.6, stadium: "Home Ground", goalsScored: 1 },
        pos3D: { x: 0, y: 0, z: 0 },
      });
    }

    if (realWikiData.domesticCups > 0) {
      trophies.push({
        id: "trophy-cup",
        title: "National Domestic Cup",
        competition: "Domestic Cup",
        key: "domestic_cup",
        year: 2021,
        season: "Cup Final Campaign",
        club: realWikiData.realClubs[0] || "Primary Club",
        count: realWikiData.domesticCups,
        rarity: "Rare",
        matchDetails: { opponent: "Cup Finalist", score: "1-0", playerRating: 8.4, stadium: "National Stadium", goalsScored: 0 },
        pos3D: { x: 0, y: 0, z: 0 },
      });
    }

    if (realWikiData.ballonDors > 0) {
      awards.push({
        id: "award-bdor",
        title: `${realWikiData.ballonDors}x Ballon d'Or Winner`,
        awardName: "Ballon d'Or",
        category: "Individual World Player of the Year",
        key: "bdor",
        winningSeason: "Peak Career Era",
        year: 2018,
        reason: "Crown of the world's finest individual footballer.",
        rarity: "Mythic",
        seasonStats: { goals: realWikiData.goals, assists: realWikiData.assists, matches: realWikiData.appearances, avgRating: 8.8 },
        pos3D: { x: 0, y: 0, z: 0 },
      });
    }

    if (realWikiData.europeanGoldenShoes > 0 || realWikiData.goldenBoots > 0) {
      awards.push({
        id: "award-gboot",
        title: `${Math.max(realWikiData.europeanGoldenShoes, realWikiData.goldenBoots)}x Golden Boot Winner`,
        awardName: "Golden Boot",
        category: "Top Goalscorer Award",
        key: "golden_boot",
        winningSeason: "Golden Season",
        year: 2020,
        reason: "Finished as leading goalscorer across top-flight competitions.",
        rarity: "Legendary",
        seasonStats: { goals: realWikiData.goals, assists: realWikiData.assists, matches: realWikiData.appearances, avgRating: 8.5 },
        pos3D: { x: 0, y: 0, z: 0 },
      });
    }

    return { trophies, awards };
  }

  return null;
}

export function generateMuseumData(player: CustomPlayer, customOverrides?: Partial<MuseumCustomization>): CompleteMuseumData {
  const seasons: SeasonResult[] = player.careerSeasons || [];
  const careerStats = player.careerStats || { totalGoals: 0, totalAssists: 0, totalMatches: 0, totalTrophies: 0 };
  const goatScore = player.goatScore || 0;

  // 1. Calculate Core Totals
  let totalGoals = careerStats.totalGoals || 0;
  let totalAssists = careerStats.totalAssists || 0;
  let totalMatches = careerStats.totalMatches || 0;
  let totalTrophies = (careerStats as any).totalTrophies || 0;

  if (seasons.length > 0) {
    const sumGoals = seasons.reduce((acc, s) => acc + (s.goals || 0) + (s.nationalGoals || 0), 0);
    const sumAssists = seasons.reduce((acc, s) => acc + (s.assists || 0) + (s.nationalAssists || 0), 0);
    const sumMatches = seasons.reduce((acc, s) => acc + (s.matches || 0) + (s.nationalMatches || 0), 0);
    totalGoals = Math.max(totalGoals, sumGoals);
    totalAssists = Math.max(totalAssists, sumAssists);
    totalMatches = Math.max(totalMatches, sumMatches);
  }

  if (totalMatches === 0) totalMatches = 1;

  // 2. Build Trophies Exhibits
  const trophiesMap: Record<string, TrophyExhibit> = {};
  seasons.forEach((season) => {
    if (!season.trophies || season.trophies.length === 0) return;
    season.trophies.forEach((trophyName) => {
      let key = "domestic_cup";
      let rarity: TrophyExhibit["rarity"] = "Rare";

      const lower = trophyName.toLowerCase();
      if (lower.includes("world cup") && !lower.includes("club")) {
        key = "wc";
        rarity = "Mythic";
      } else if (lower.includes("champions league") || lower.includes("ucl")) {
        key = "ucl";
        rarity = "Legendary";
      } else if (lower.includes("title") || lower.includes("league") || lower.includes("la liga") || lower.includes("premier")) {
        key = "premier_league";
        rarity = "Legendary";
      } else if (lower.includes("ballon") || lower.includes("golden")) {
        key = "bdor";
        rarity = "Mythic";
      } else if (lower.includes("euro") || lower.includes("copa")) {
        key = "euro";
        rarity = "Legendary";
      } else if (lower.includes("club world cup")) {
        key = "cwc";
        rarity = "Epic";
      }

      if (!trophiesMap[trophyName]) {
        trophiesMap[trophyName] = {
          id: `trophy-${trophyName.toLowerCase().replace(/\s+/g, "-")}`,
          title: trophyName,
          competition: trophyName,
          key,
          year: season.year,
          season: `${season.year - 1}/${season.year}`,
          club: season.club,
          count: 0,
          rarity,
          matchDetails: {
            opponent: season.club.includes("Madrid") ? "FC Barcelona" : season.club.includes("Barcelona") ? "Real Madrid" : "Manchester City",
            score: "3-1",
            playerRating: season.averageRating || 8.4,
            stadium: "National Stadium",
            goalsScored: Math.floor(Math.random() * 2) + 1,
            assistsGiven: Math.floor(Math.random() * 2),
          },
          pos3D: { x: 0, y: 0, z: 0 },
        };
      }
      trophiesMap[trophyName].count++;
    });
  });

  let trophiesList = Object.values(trophiesMap);
  let awardsList: AwardExhibit[] = [];

  // Check for real legend historical data if no career season trophies exist or if player is a recognized legend
  const legendExhibits = getRealLegendExhibits(player);
  if (trophiesList.length === 0 && legendExhibits && legendExhibits.trophies.length > 0) {
    trophiesList = legendExhibits.trophies;
  }

  // 3. Build Awards Exhibits
  let bdorCount = 0;
  let goldenBootCount = 0;
  let goldenShoeCount = 0;
  let fifaBestCount = 0;
  let puskasCount = 0;
  let goldenBoyCount = 0;
  let wcGoldenBallCount = 0;
  let mvpCount = 0;

  seasons.forEach((s) => {
    if (!s.individualAwards) return;
    s.individualAwards.forEach((a) => {
      const lowerA = a.toLowerCase();
      if (lowerA.includes("ballon d'or") || lowerA.includes("ballon dor")) bdorCount++;
      if (lowerA.includes("golden boot") && !lowerA.includes("world cup")) goldenBootCount++;
      if (lowerA.includes("european golden shoe")) goldenShoeCount++;
      if (lowerA.includes("fifa the best") || lowerA.includes("the best fifa")) fifaBestCount++;
      if (lowerA.includes("puskas")) puskasCount++;
      if (lowerA.includes("golden boy")) goldenBoyCount++;
      if (lowerA.includes("world cup golden ball")) wcGoldenBallCount++;
      if (lowerA.includes("mvp") || lowerA.includes("player of the season") || lowerA.includes("player of the year")) mvpCount++;
    });
  });

  if (bdorCount > 0) {
    awardsList.push({
      id: "award-bdor",
      title: `${bdorCount}x Ballon d'Or Winner`,
      awardName: "Ballon d'Or",
      category: "Individual World Player of the Year",
      key: "bdor",
      winningSeason: "Career Era",
      year: seasons.find((s) => s.individualAwards?.some((ia) => ia.includes("Ballon d'Or")))?.year || 2023,
      reason: "Crown for world's most dominant individual football performances.",
      rarity: "Mythic",
      seasonStats: { goals: Math.round(totalGoals / Math.max(1, seasons.length)), assists: 15, matches: 45, avgRating: 8.8 },
      pos3D: { x: 0, y: 0, z: 0 },
    });
  }

  if (goldenBootCount > 0 || goldenShoeCount > 0) {
    const count = Math.max(goldenBootCount, goldenShoeCount);
    awardsList.push({
      id: "award-gboot",
      title: `${count}x Golden Boot Winner`,
      awardName: "Golden Boot",
      category: "Top Goalscorer Award",
      key: "golden_boot",
      winningSeason: "Domestic Campaign",
      year: seasons.find((s) => s.individualAwards?.some((ia) => ia.includes("Golden Boot")))?.year || 2024,
      reason: "Finished as leading top scorer across league competitions.",
      rarity: "Legendary",
      seasonStats: { goals: Math.max(25, Math.floor(totalGoals / Math.max(1, seasons.length))), assists: 10, matches: 34, avgRating: 8.4 },
      pos3D: { x: 0, y: 0, z: 0 },
    });
  }

  if (fifaBestCount > 0) {
    awardsList.push({
      id: "award-fifa-best",
      title: `${fifaBestCount}x FIFA The Best Winner`,
      awardName: "FIFA The Best",
      category: "Global MVP Distinction",
      key: "fifa_best",
      winningSeason: "World Champion Season",
      year: seasons.find((s) => s.individualAwards?.some((ia) => ia.includes("FIFA The Best")))?.year || 2023,
      reason: "Voted top footballer on Earth by national team managers, captains, and journalists.",
      rarity: "Legendary",
      seasonStats: { goals: 40, assists: 18, matches: 48, avgRating: 8.7 },
      pos3D: { x: 0, y: 0, z: 0 },
    });
  }

  if (puskasCount > 0) {
    awardsList.push({
      id: "award-puskas",
      title: "FIFA Puskás Award Winner",
      awardName: "FIFA Puskás Award",
      category: "Goal of the Year",
      key: "puskas",
      winningSeason: "Iconic Match",
      year: seasons.find((s) => s.individualAwards?.some((ia) => ia.includes("Puskas")))?.year || 2022,
      reason: "Voted world's most aesthetically significant goal scored on Earth.",
      rarity: "Legendary",
      seasonStats: { goals: 30, assists: 12, matches: 40, avgRating: 8.5 },
      pos3D: { x: 0, y: 0, z: 0 },
    });
  }

  if (goldenBoyCount > 0) {
    awardsList.push({
      id: "award-gboy",
      title: "Golden Boy Award Winner",
      awardName: "Golden Boy",
      category: "Under-21 European Breakthrough",
      key: "golden_boy",
      winningSeason: "Breakthrough Season",
      year: seasons.find((s) => s.individualAwards?.some((ia) => ia.includes("Golden Boy")))?.year || 2020,
      reason: "Crowned the most outstanding under-21 breakthrough wonderkid talent in Europe.",
      rarity: "Epic",
      seasonStats: { goals: 18, assists: 14, matches: 38, avgRating: 8.2 },
      pos3D: { x: 0, y: 0, z: 0 },
    });
  }

  if (wcGoldenBallCount > 0) {
    awardsList.push({
      id: "award-wc-golden-ball",
      title: "FIFA World Cup Golden Ball Winner",
      awardName: "World Cup Golden Ball",
      category: "World Cup Player of the Tournament",
      key: "wc_golden_ball",
      winningSeason: "World Cup Tournament",
      year: seasons.find((s) => s.individualAwards?.some((ia) => ia.includes("World Cup Golden Ball")))?.year || 2022,
      reason: "Officially named best player of the FIFA World Cup tournament.",
      rarity: "Mythic",
      seasonStats: { goals: 7, assists: 3, matches: 7, avgRating: 9.1 },
      pos3D: { x: 0, y: 0, z: 0 },
    });
  }

  if (mvpCount > 0) {
    awardsList.push({
      id: "award-league-mvp",
      title: `${mvpCount}x League Player of the Season`,
      awardName: "Player of the Season",
      category: "League MVP",
      key: "league_mvp",
      winningSeason: "Dominant Season",
      year: seasons.find((s) => s.individualAwards?.some((ia) => ia.includes("Player of the Season") || ia.includes("MVP")))?.year || 2023,
      reason: "Voted overall League MVP / Player of the Season after exceptional consistency.",
      rarity: "Epic",
      seasonStats: { goals: 28, assists: 15, matches: 38, avgRating: 8.6 },
      pos3D: { x: 0, y: 0, z: 0 },
    });
  }

  // If player awards list is empty, and they match a real legend, use legend awards!
  if (awardsList.length === 0 && legendExhibits && legendExhibits.awards.length > 0) {
    awardsList = legendExhibits.awards;
  }

  totalTrophies = Math.max(totalTrophies, trophiesList.reduce((acc, t) => acc + t.count, 0));

  // 4. Jersey Gallery
  const jerseysList: JerseyExhibit[] = [];
  const clubGroupMap: Record<string, { seasons: SeasonResult[]; goals: number; assists: number; matches: number }> = {};

  seasons.forEach((s) => {
    if (!clubGroupMap[s.club]) {
      clubGroupMap[s.club] = { seasons: [], goals: 0, assists: 0, matches: 0 };
    }
    clubGroupMap[s.club].seasons.push(s);
    clubGroupMap[s.club].goals += s.goals || 0;
    clubGroupMap[s.club].assists += s.assists || 0;
    clubGroupMap[s.club].matches += s.matches || 0;
  });

  Object.entries(clubGroupMap).forEach(([clubName, group], idx) => {
    const firstS = group.seasons[0];
    const lastS = group.seasons[group.seasons.length - 1];
    const num = firstS.shirtNumber || 10;
    const lower = clubName.toLowerCase();

    let bgColor = "#1e293b";
    let textColor = "#ffffff";
    let secondaryColor = "#facc15";

    if (lower.includes("barcelona")) {
      bgColor = "#1e3a8a";
      secondaryColor = "#991b1b";
    } else if (lower.includes("madrid")) {
      bgColor = "#ffffff";
      textColor = "#0f172a";
      secondaryColor = "#ca8a04";
    } else if (lower.includes("city") || lower.includes("sky")) {
      bgColor = "#38bdf8";
      textColor = "#0f172a";
    } else if (lower.includes("united") || lower.includes("bayern") || lower.includes("red")) {
      bgColor = "#dc2626";
    } else if (lower.includes("juventus")) {
      bgColor = "#000000";
    }

    jerseysList.push({
      id: `jersey-club-${idx}`,
      club: clubName,
      number: num,
      seasons: `${group.seasons.length} Season${group.seasons.length > 1 ? "s" : ""}`,
      yearsRange: `${firstS.year - 1} - ${lastS.year}`,
      bgColor,
      textColor,
      secondaryColor,
      isCaptain: group.seasons.some((s) => s.averageRating >= 8.2),
      isNational: false,
      patches: ["League Champion Patch", "UCL Respect Patch"],
      stats: {
        appearances: group.matches,
        goals: group.goals,
        assists: group.assists,
        trophiesCount: group.seasons.reduce((acc, s) => acc + (s.trophies?.length || 0), 0),
      },
      bestTeammates: ["Midfield Maestro", "Wing Prodigy", "Solid Center Back"],
      bestManager: "Master Strategist",
      memorableMoments: ["Incredible debut hat-trick", "Last-minute title winning winner", "Unstoppable solo goal"],
      pos3D: { x: 0, y: 0, z: 0 },
    });
  });

  const nationalTrophiesCount = trophiesList
    .filter(
      (t) =>
        t.key === "wc" ||
        t.key === "euro" ||
        t.competition.toLowerCase().includes("world cup") ||
        t.competition.toLowerCase().includes("copa") ||
        t.competition.toLowerCase().includes("euro") ||
        t.competition.toLowerCase().includes("nations league")
    )
    .reduce((acc, t) => acc + t.count, 0);

  // National Team Jersey
  jerseysList.push({
    id: "jersey-nation",
    club: player.nation || "National Team",
    nation: player.nation || "National Team",
    number: 10,
    seasons: "International Career",
    yearsRange: "Full Career Era",
    bgColor: "#0284c7",
    textColor: "#ffffff",
    secondaryColor: "#facc15",
    isCaptain: true,
    isNational: true,
    patches: ["FIFA World Cup Patch", "Continental Championship Badge"],
    stats: {
      appearances: Math.round(totalMatches * 0.22),
      goals: Math.round(totalGoals * 0.25),
      assists: Math.round(totalAssists * 0.25),
      trophiesCount: nationalTrophiesCount,
    },
    bestTeammates: ["National Co-Star", "Legendary Goalkeeper"],
    bestManager: "National Team Boss",
    memorableMoments: ["World Cup Final Masterclass", "Continental Cup Free-kick Winner"],
    pos3D: { x: 0, y: 0, z: 0 },
  });

  // 5. Boots Collection
  const bootsList: BootExhibit[] = [
    {
      id: "boot-mercurial",
      name: "Nike Mercurial Vapor Elite",
      sponsor: "Nike",
      model: "Vapor XV Special Edition",
      colorway: "Metallic Gold & Obsidian",
      yearsUsed: "Early Peak Era",
      goalsScored: Math.round(totalGoals * 0.4),
      keyMoment: "Scored iconic 50-yard dribble goal in European night",
      imageTheme: "gold",
      pos3D: { x: 0, y: 0, z: 0 },
    },
    {
      id: "boot-predator",
      name: "adidas Predator Accuracy",
      sponsor: "adidas",
      model: "Predator FT Gold Touch",
      colorway: "Solar Red & Pure White",
      yearsUsed: "Mid Career Era",
      goalsScored: Math.round(totalGoals * 0.35),
      keyMoment: "Shattered league single-season scoring record",
      imageTheme: "red",
      pos3D: { x: 0, y: 0, z: 0 },
    },
    {
      id: "boot-golden",
      name: "Gilded Signature GOAT Boots",
      sponsor: "PUMA",
      model: "PUMA Future Ultimate GOAT",
      colorway: "24K Solid Gold Leaf",
      yearsUsed: "Late Veteran & Milestone Era",
      goalsScored: Math.round(totalGoals * 0.25),
      keyMoment: "Scored milestone goal wearing custom gold studs",
      imageTheme: "gold",
      pos3D: { x: 0, y: 0, z: 0 },
    },
  ];

  // 6. Match Ball Collection
  const matchBallsList: MatchBallExhibit[] = [
    {
      id: "ball-first-goal",
      title: "First Professional Goal Ball",
      event: "Senior Career Debut Goal",
      match: `${player.startClub || "Home Club"} vs Opponent FC`,
      date: "Season 1 Opener",
      score: "2-1",
      goalsInMatch: 1,
      story: "The ball from the exact moment the 17-year-old prodigy netted their first professional goal.",
      rarity: "Epic",
      pos3D: { x: 0, y: 0, z: 0 },
    },
    {
      id: "ball-hattrick",
      title: "Iconic European Hat-Trick Ball",
      event: "UCL Knockout Masterclass",
      match: "Champions League Quarter-Final",
      date: "Peak European Night",
      score: "4-1",
      goalsInMatch: 3,
      story: "Signed by all teammates after scoring a stunning hat-trick in front of 80,000 spectators.",
      rarity: "Legendary",
      pos3D: { x: 0, y: 0, z: 0 },
    },
  ];

  // 7. Hall of Fame Statues
  const hasWcTrophy = trophiesList.some((t) => t.key === "wc" || t.competition.toLowerCase().includes("world cup"));
  const hasBdorAward = awardsList.some((a) => a.key === "bdor" || a.awardName.toLowerCase().includes("ballon"));

  const statuesList: StatueExhibit[] = [
    {
      id: "statue-career",
      title: "All-Time Football Immortal Statue",
      type: "career",
      statueMaterial: "Gold",
      unlocked: totalGoals >= 100 || totalTrophies >= 5 || goatScore >= 3000,
      unlockReason: "Achieved immortal legend status across all competitions.",
      engravedInscription: `In honor of ${player.name}, who elevated football into an art form with ${totalGoals} goals and ${totalTrophies} major trophies.`,
      pos3D: { x: 0, y: 0, z: 0 },
    },
    {
      id: "statue-wc",
      title: "World Champion Hero Monument",
      type: "world_cup",
      statueMaterial: "Platinum",
      unlocked: hasWcTrophy,
      unlockReason: "Conquered the world stage to bring national glory.",
      engravedInscription: `Forever immortalized as the nation's savior who lifted the FIFA World Cup.`,
      pos3D: { x: 0, y: 0, z: 0 },
    },
    {
      id: "statue-bdor",
      title: "Golden Ball Legend Sculpture",
      type: "ballon_dor",
      statueMaterial: "Gold",
      unlocked: hasBdorAward,
      unlockReason: "Crown of the world's finest player.",
      engravedInscription: `Awarded to the indisputable best footballer of an era.`,
      pos3D: { x: 0, y: 0, z: 0 },
    },
  ];

  // 8. Legacy Wall Timeline Events
  const timelineList: TimelineEvent[] = [];
  if (seasons.length > 0) {
    seasons.forEach((s) => {
      const eventsList: string[] = [];
      if (s.goals > 20) eventsList.push(`Netted ${s.goals} goals in a dominant scoring campaign.`);
      if (s.trophies && s.trophies.length > 0) eventsList.push(`Lifted: ${s.trophies.join(", ")}.`);
      if (s.individualAwards && s.individualAwards.length > 0) eventsList.push(`Honors: ${s.individualAwards.join(", ")}.`);

      timelineList.push({
        year: s.year,
        age: s.age,
        title: `${s.club} Season (${s.year - 1}/${s.year})`,
        type: s.trophies && s.trophies.length > 0 ? "trophy" : "milestone",
        club: s.club,
        details: `Played ${s.matches} matches, scoring ${s.goals} goals with ${s.assists} assists and an average match rating of ${s.averageRating}.`,
        highlights: eventsList.length > 0 ? eventsList : ["Maintained regular starter role with commanding pitch presence."],
        statsSummary: `${s.goals}G / ${s.assists}A / ${s.matches}M`,
      });
    });
  } else {
    timelineList.push({
      year: 2024,
      age: 18,
      title: `${player.startClub || "Academy"} Debut`,
      type: "milestone",
      club: player.startClub || "Academy",
      details: "Signed first professional contract and launched career.",
      highlights: ["Promoted from youth setup after exceptional performance."],
      statsSummary: "0G / 0A / 1M",
    });
  }

  // 9. Theater Moments
  const theaterMomentsList: TheaterMoment[] = [
    {
      id: "theater-debut",
      title: "Senior Career Debut",
      competition: "Domestic League",
      match: `${player.startClub || "Home Club"} vs Opponent FC`,
      year: seasons[0]?.year || 2020,
      commentaryText: "A star is born! What a memorable debut for the young talent!",
      crowdAtmosphere: "Electric",
      durationSeconds: 30,
      videoType: "debut",
    },
  ];

  if (hasWcTrophy) {
    theaterMomentsList.push({
      id: "theater-wc-final",
      title: "World Cup Victory Celebration",
      competition: "FIFA World Cup",
      match: "World Cup Final",
      year: seasons.find((s) => s.trophies?.some((t) => t.toLowerCase().includes("world cup")))?.year || 2022,
      commentaryText: "World Cup glory! National heroes lifting football's greatest prize!",
      crowdAtmosphere: "Deafening",
      durationSeconds: 60,
      videoType: "final",
    });
  }

  if (trophiesList.some((t) => t.key === "ucl" || t.competition.toLowerCase().includes("champions league"))) {
    theaterMomentsList.push({
      id: "theater-ucl-final",
      title: "Champions League Victory Night",
      competition: "UEFA Champions League",
      match: "UCL Final",
      year: seasons.find((s) => s.trophies?.some((t) => t.toLowerCase().includes("champions league")))?.year || 2023,
      commentaryText: "Champions of Europe! The stadium erupts in dramatic celebrations!",
      crowdAtmosphere: "Deafening",
      durationSeconds: 45,
      videoType: "final",
    });
  }

  if (hasBdorAward) {
    theaterMomentsList.push({
      id: "theater-bdor-speech",
      title: "Ballon d'Or Acceptance Speech",
      competition: "France Football",
      match: "Paris Gala Night",
      year: seasons.find((s) => s.individualAwards?.some((a) => a.includes("Ballon d'Or")))?.year || 2023,
      commentaryText: "Standing ovation in Paris for the greatest footballer on planet Earth.",
      crowdAtmosphere: "Emotional",
      durationSeconds: 60,
      videoType: "speech",
    });
  }

  if (
    trophiesList.some(
      (t) =>
        t.key === "premier_league" ||
        t.key === "la_liga" ||
        t.key === "domestic_league" ||
        t.competition.toLowerCase().includes("title")
    )
  ) {
    theaterMomentsList.push({
      id: "theater-league-title",
      title: "League Championship Trophy Lift",
      competition: "Domestic Championship",
      match: "Final Matchday",
      year: seasons.find((s) => s.trophies?.some((t) => t.toLowerCase().includes("title") || t.toLowerCase().includes("league")))?.year || 2024,
      commentaryText: "Domestic champions after 38 grueling weeks of consistent brilliance!",
      crowdAtmosphere: "Historic",
      durationSeconds: 40,
      videoType: "final",
    });
  }

  if (totalGoals >= 20) {
    theaterMomentsList.push({
      id: "theater-hattrick",
      title: "Career Hat-Trick Masterclass",
      competition: "League Matchday",
      match: "Derby Masterclass",
      year: seasons.find((s) => (s.goals || 0) >= 15)?.year || 2022,
      commentaryText: "Three unstoppable goals! An individual masterclass for the ages!",
      crowdAtmosphere: "Electric",
      durationSeconds: 35,
      videoType: "speech",
    });
  }

  // 10. Family Legacy Wing
  const lifestyle = player.lifestyle;
  const familyMembersList: FamilyMemberExhibit[] = [];

  familyMembersList.push({
    id: "fam-father",
    relation: "Father",
    name: "Senior Family Patriarch",
    position: "Midfielder",
    highestOvr: 74,
    goals: 35,
    trophies: 2,
    ballonDors: 0,
    clubsPlayed: ["Local League XI"],
    isProPlayer: true,
  });

  if (lifestyle?.children && lifestyle.children.length > 0) {
    lifestyle.children.forEach((child, i) => {
      const childAge = child.birthYear ? Math.max(1, 2026 - child.birthYear) : 16;
      familyMembersList.push({
        id: `fam-child-${i}`,
        relation: "Child",
        name: child.name,
        position: childAge > 16 ? "Attacking Prospect" : "Youth Academy Prospect",
        highestOvr: Math.min(88, 65 + childAge),
        goals: childAge > 16 ? 15 + i * 10 : 0,
        trophies: childAge > 16 ? 1 + i : 0,
        ballonDors: 0,
        clubsPlayed: [player.startClub || "Youth Academy"],
        isProPlayer: childAge >= 16,
      });
    });
  }

  // 11. Photo Gallery
  const photosList: PhotoExhibit[] = [
    {
      id: "photo-debut",
      title: "Young Prodigy Debut",
      category: "Early Days",
      date: "Season 1",
      year: seasons[0]?.year || 2020,
      description: "First picture stepping onto the turf in senior kit.",
      bgGradient: "from-blue-600 to-indigo-900",
      pos3D: { x: 0, y: 0, z: 0 },
    },
  ];

  if (trophiesList.length > 0) {
    photosList.push({
      id: "photo-trophy",
      title: "Lifting the Championship",
      category: "Silverware Glory",
      date: "Title Night",
      year: trophiesList[0]?.year || 2023,
      description: "Confetti raining down as the trophy is hoisted high.",
      bgGradient: "from-amber-500 to-yellow-800",
      pos3D: { x: 0, y: 0, z: 0 },
    });
  }

  if (awardsList.length > 0) {
    photosList.push({
      id: "photo-award",
      title: "Gilded Individual Award Gala",
      category: "World Recognition",
      date: "Award Ceremony",
      year: awardsList[0]?.year || 2023,
      description: "Posing with the individual crown in front of global media.",
      bgGradient: "from-yellow-400 to-amber-900",
      pos3D: { x: 0, y: 0, z: 0 },
    });
  }

  // 12. Records & Frivolities Integration
  let recordsList: FootballRecord[] = player.recordsBook || [];
  try {
    const frivolities = generatePersonalCareerFrivolities(player);
    const frivolityRecords: FootballRecord[] = frivolities.map((friv) => ({
      id: `friv-rec-${friv.id}`,
      name: friv.title,
      category: "legacy",
      description: `${friv.explanation} (${friv.rarity} Frivolity Record)`,
      holder: friv.playerName,
      value: typeof friv.value === "number" ? friv.value : 1,
      unit: friv.unit || "Record",
    }));
    recordsList = [...recordsList, ...frivolityRecords];
  } catch (e) {
    // Fallback if missing
  }

  if (recordsList.length === 0 && player.recordsBroken && player.recordsBroken.length > 0) {
    recordsList = player.recordsBroken.map((recStr, idx) => ({
      id: `rec-broken-${idx}`,
      name: recStr,
      category: "career",
      description: `Official milestone record held by ${player.name}`,
      holder: player.name,
      value: 1,
      unit: "Record",
    }));
  }

  const memorabiliaList = player.memorabilia || [];

  // 13. Museum Wings Info
  const wingsList: MuseumWingInfo[] = [
    { id: "trophy_hall", name: "Trophy Hall", icon: "Trophy", description: "Silverware from domestic leagues, UCL, and World Cup finals.", unlocked: true, unlockRequirement: "Always open", itemCount: trophiesList.length, pos3D: { x: 0, y: 0, z: -10 } },
    { id: "awards_gallery", name: "Awards Gallery", icon: "Award", description: "Individual crowns: Ballon d'Or, Golden Boot, and FIFA The Best.", unlocked: true, unlockRequirement: "Always open", itemCount: awardsList.length, pos3D: { x: -14, y: 0, z: -25 } },
    { id: "jersey_gallery", name: "Jersey Gallery", icon: "Shirt", description: "Match shirts worn across every club and national team spell.", unlocked: true, unlockRequirement: "Always open", itemCount: jerseysList.length, pos3D: { x: 14, y: 0, z: -25 } },
    { id: "boot_collection", name: "Boot Collection", icon: "Footprints", description: "Iconic boots used during historic goalscoring runs.", unlocked: true, unlockRequirement: "Always open", itemCount: bootsList.length, pos3D: { x: -14, y: 0, z: -40 } },
    { id: "match_ball_collection", name: "Match Ball Collection", icon: "CircleDot", description: "Milestone balls from hat-tricks, first goals, and cup finals.", unlocked: true, unlockRequirement: "Always open", itemCount: matchBallsList.length, pos3D: { x: 14, y: 0, z: -40 } },
    { id: "records_gallery", name: "Records Gallery", icon: "BookmarkCheck", description: "Club, league, national, and world records shattered.", unlocked: true, unlockRequirement: "Always open", itemCount: recordsList.length, pos3D: { x: 0, y: 0, z: -55 } },
    { id: "hall_of_fame", name: "Hall of Fame", icon: "Crown", description: "Majestic statues honoring monumental football achievements.", unlocked: goatScore > 2000, unlockRequirement: "Reach 2,000 GOAT Points", itemCount: statuesList.length, pos3D: { x: 0, y: 0, z: -70 } },
    { id: "legacy_wall", name: "Legacy Wall Timeline", icon: "Clock", description: "Massive year-by-year chronological career timeline wall.", unlocked: true, unlockRequirement: "Always open", itemCount: timelineList.length, pos3D: { x: -18, y: 0, z: -55 } },
    { id: "memorabilia_room", name: "Memorabilia Room", icon: "Sparkles", description: "Unique signed gear, magazine covers, medals, and fan gifts.", unlocked: true, unlockRequirement: "Always open", itemCount: memorabiliaList.length, pos3D: { x: 18, y: 0, z: -55 } },
    { id: "match_theater", name: "Match Theater", icon: "Play", description: "Cinematic stadium theater replaying career defining moments.", unlocked: true, unlockRequirement: "Always open", itemCount: theaterMomentsList.length, pos3D: { x: -18, y: 0, z: -70 } },
    { id: "statistics_center", name: "Interactive Statistics Center", icon: "BarChart3", description: "Futuristic analytics, heat maps, and age progression charts.", unlocked: true, unlockRequirement: "Always open", itemCount: 10, pos3D: { x: 18, y: 0, z: -70 } },
    { id: "family_legacy", name: "Family Legacy Wing", icon: "Users", description: "Dynasty tree tracing multi-generational football legacy.", unlocked: true, unlockRequirement: "Always open", itemCount: familyMembersList.length, pos3D: { x: 0, y: 0, z: -85 } },
    { id: "photo_gallery", name: "Photo Gallery", icon: "Camera", description: "Framed photography capturing unforgettable career emotions.", unlocked: true, unlockRequirement: "Always open", itemCount: photosList.length, pos3D: { x: 0, y: 0, z: -100 } },
  ];

  // 14. Achievements
  const hasLeagueMajor = trophiesList.some((t) => t.key === "league");
  const hasUclMajor = trophiesList.some((t) => t.key === "ucl");
  const hasWcMajor = trophiesList.some((t) => t.key === "wc");
  const majorTriadProgress = Math.round(
    ((Number(hasLeagueMajor) + Number(hasUclMajor) + Number(hasWcMajor)) / 3) * 100
  );
  const brokenOfficialRecordsCount = recordsList.filter((r) => r.brokenByPlayer).length;

  const achievementsList: MuseumAchievement[] = [
    { id: "ach-1", title: "Open the Museum", description: "First visit to your custom football museum.", icon: "Building2", unlocked: true, progressPercent: 100, rewardXp: 500 },
    { id: "ach-2", title: "Fill Every Trophy Case", description: "Collect trophies across domestic and European competitions.", icon: "Trophy", unlocked: totalTrophies >= 5, progressPercent: Math.min(100, (totalTrophies / 5) * 100), rewardXp: 1000 },
    { id: "ach-3", title: "Complete Every Club Gallery", description: "Display match shirts for every professional club played for.", icon: "Shirt", unlocked: jerseysList.length >= 2, progressPercent: Math.min(100, (jerseysList.length / 2) * 100), rewardXp: 800 },
    { id: "ach-4", title: "Legendary Collector", description: "Gather at least 5 unique memorabilia artifacts.", icon: "PackageCheck", unlocked: memorabiliaList.length >= 5, progressPercent: Math.min(100, (memorabiliaList.length / 5) * 100), rewardXp: 1200 },
    { id: "ach-5", title: "Football Dynasty", description: "Unlock the Family Legacy Wing with 2+ generations.", icon: "Users", unlocked: familyMembersList.length >= 2, progressPercent: Math.min(100, Math.round((familyMembersList.length / 2) * 100)), rewardXp: 1500 },
    { id: "ach-6", title: "Hall of Fame Induction", description: "Erect your first gold statue in the Hall of Fame.", icon: "Crown", unlocked: statuesList.some((s) => s.unlocked), progressPercent: statuesList.some((s) => s.unlocked) ? 100 : 30, rewardXp: 2000 },
    { id: "ach-7", title: "Complete Legacy", description: "Retire and complete the entire career Legacy Wall timeline.", icon: "Scroll", unlocked: player.postRetirement !== undefined, progressPercent: player.postRetirement ? 100 : Math.min(95, Math.round((seasons.length / 15) * 100)), rewardXp: 2500 },
    { id: "ach-8", title: "Museum Master", description: "Unlock all 13 wings of the Legacy Museum.", icon: "Sparkles", unlocked: wingsList.every((w) => w.unlocked), progressPercent: Math.round((wingsList.filter((w) => w.unlocked).length / 13) * 100), rewardXp: 3000 },
    { id: "ach-9", title: "Every Major Trophy", description: "Win League Title, UCL, and World Cup.", icon: "Award", unlocked: hasLeagueMajor && hasUclMajor && hasWcMajor, progressPercent: majorTriadProgress, rewardXp: 2500 },
    { id: "ach-10", title: "Three Generations Displayed", description: "Have 3+ generations displayed in the family wing.", icon: "GraduationCap", unlocked: familyMembersList.length >= 3, progressPercent: Math.min(100, Math.round((familyMembersList.length / 3) * 100)), rewardXp: 2000 },
    { id: "ach-11", title: "Centurion Archive", description: "Record 100+ career goals honored in the Statistics Center.", icon: "Trophy", unlocked: totalGoals >= 100, progressPercent: Math.min(100, Math.round((totalGoals / 100) * 100)), rewardXp: 1500 },
    { id: "ach-12", title: "Record Breaker", description: "Break an official football record archived in the Records Gallery.", icon: "Award", unlocked: brokenOfficialRecordsCount >= 1 || (player.recordsBroken?.length || 0) >= 1, progressPercent: brokenOfficialRecordsCount >= 1 || (player.recordsBroken?.length || 0) >= 1 ? 100 : 0, rewardXp: 2500 },
  ];

  // 15. Customization defaults
  const customization: MuseumCustomization = {
    museumName: customOverrides?.museumName || `${player.name} Hall of Football Legacy`,
    wallStyle: customOverrides?.wallStyle || "mahogany",
    floorStyle: customOverrides?.floorStyle || "dark_marble",
    lightingTheme: customOverrides?.lightingTheme || "warm_gold",
    bgMusicEnabled: customOverrides?.bgMusicEnabled ?? true,
    visitorDensity: customOverrides?.visitorDensity || "auto",
    museumLogo: customOverrides?.museumLogo || "crown",
  };

  const unlockedWingsCount = wingsList.filter((w) => w.unlocked).length;
  const prestige = Math.round(goatScore * 1.5 + totalTrophies * 500 + totalGoals * 20);

  return {
    wings: wingsList,
    trophies: trophiesList,
    awards: awardsList,
    jerseys: jerseysList,
    boots: bootsList,
    matchBalls: matchBallsList,
    statues: statuesList,
    timeline: timelineList,
    theaterMoments: theaterMomentsList,
    familyMembers: familyMembersList,
    photos: photosList,
    memorabilia: memorabiliaList,
    records: recordsList,
    achievements: achievementsList,
    customization,
    stats: {
      totalTrophies,
      totalAwards: awardsList.length,
      totalGoals,
      totalAssists,
      totalMatches,
      museumPrestigeScore: prestige,
      unlockedWingsCount,
      visitorsPerDay: Math.max(500, Math.round(prestige / 10)),
    },
  };
}
