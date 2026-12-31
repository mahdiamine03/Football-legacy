import { VerifiedCompetition, VerifiedNationalTeam } from "./types";

export const VERIFIED_COMPETITIONS: VerifiedCompetition[] = [
  {
    name: "UEFA Champions League",
    tier: "continental_club",
    category: "ucl",
    mostTitlesClubOrNation: "Real Madrid",
    mostTitlesCount: 15,
    allTimeTopScorer: "Cristiano Ronaldo",
    allTimeTopScorerGoals: 140,
    reigningOrIconicWinners: [
      { year: 2025, winner: "PSG", runnerUp: "Inter Milan" },
      { year: 2024, winner: "Real Madrid", runnerUp: "Borussia Dortmund" },
      { year: 2023, winner: "Manchester City", runnerUp: "Inter Milan" },
      { year: 2022, winner: "Real Madrid", runnerUp: "Liverpool" },
      { year: 2021, winner: "Chelsea", runnerUp: "Manchester City" },
      { year: 2020, winner: "Bayern Munich", runnerUp: "PSG" },
      { year: 2019, winner: "Liverpool", runnerUp: "Tottenham Hotspur" },
      { year: 2018, winner: "Real Madrid", runnerUp: "Liverpool" },
      { year: 2017, winner: "Real Madrid", runnerUp: "Juventus" },
      { year: 2016, winner: "Real Madrid", runnerUp: "Atlético Madrid" },
      { year: 2015, winner: "Barcelona", runnerUp: "Juventus" }
    ],
    foundedYear: 1955,
    description: "The pinnacle of European club football, originally known as the European Champion Clubs' Cup."
  },
  {
    name: "FIFA World Cup",
    tier: "international",
    category: "world_cup",
    mostTitlesClubOrNation: "Brazil",
    mostTitlesCount: 5,
    allTimeTopScorer: "Miroslav Klose",
    allTimeTopScorerGoals: 16,
    reigningOrIconicWinners: [
      { year: 2022, winner: "Argentina", runnerUp: "France" },
      { year: 2018, winner: "France", runnerUp: "Croatia" },
      { year: 2014, winner: "Germany", runnerUp: "Argentina" },
      { year: 2010, winner: "Spain", runnerUp: "Netherlands" },
      { year: 2006, winner: "Italy", runnerUp: "France" },
      { year: 2002, winner: "Brazil", runnerUp: "Germany" },
      { year: 1998, winner: "France", runnerUp: "Brazil" },
      { year: 1994, winner: "Brazil", runnerUp: "Italy" },
      { year: 1990, winner: "West Germany", runnerUp: "Argentina" },
      { year: 1986, winner: "Argentina", runnerUp: "West Germany" }
    ],
    foundedYear: 1930,
    description: "The quadrennial world championship for men's national association football teams."
  },
  {
    name: "UEFA European Championship (Euros)",
    tier: "international",
    category: "eras",
    mostTitlesClubOrNation: "Spain",
    mostTitlesCount: 4, // 1964, 2008, 2012, 2024
    allTimeTopScorer: "Cristiano Ronaldo",
    allTimeTopScorerGoals: 14,
    reigningOrIconicWinners: [
      { year: 2024, winner: "Spain", runnerUp: "England" },
      { year: 2020, winner: "Italy", runnerUp: "England" },
      { year: 2016, winner: "Portugal", runnerUp: "France" },
      { year: 2012, winner: "Spain", runnerUp: "Italy" },
      { year: 2008, winner: "Spain", runnerUp: "Germany" },
      { year: 2004, winner: "Greece", runnerUp: "Portugal" },
      { year: 2000, winner: "France", runnerUp: "Italy" },
      { year: 1996, winner: "Germany", runnerUp: "Czech Republic" },
      { year: 1992, winner: "Denmark", runnerUp: "Germany" },
      { year: 1988, winner: "Netherlands", runnerUp: "Soviet Union" }
    ],
    foundedYear: 1960,
    description: "The primary continental tournament for European men's national teams."
  },
  {
    name: "Copa América",
    tier: "international",
    category: "eras",
    mostTitlesClubOrNation: "Argentina",
    mostTitlesCount: 16, // 16 titles, ahead of Uruguay's 15
    allTimeTopScorer: "Norberto Méndez & Zizinho",
    allTimeTopScorerGoals: 17,
    reigningOrIconicWinners: [
      { year: 2024, winner: "Argentina", runnerUp: "Colombia" },
      { year: 2021, winner: "Argentina", runnerUp: "Brazil" },
      { year: 2019, winner: "Brazil", runnerUp: "Peru" },
      { year: 2016, winner: "Chile", runnerUp: "Argentina" },
      { year: 2015, winner: "Chile", runnerUp: "Argentina" },
      { year: 2011, winner: "Uruguay", runnerUp: "Paraguay" },
      { year: 2007, winner: "Brazil", runnerUp: "Argentina" }
    ],
    foundedYear: 1916,
    description: "The oldest continuously running continental football competition in the world."
  },
  {
    name: "Premier League",
    tier: "domestic_league",
    category: "clubs",
    mostTitlesClubOrNation: "Manchester United",
    mostTitlesCount: 13, // 20 English top flight titles overall
    allTimeTopScorer: "Alan Shearer",
    allTimeTopScorerGoals: 260,
    reigningOrIconicWinners: [
      { year: 2025, winner: "Liverpool", runnerUp: "Arsenal" },
      { year: 2024, winner: "Manchester City", runnerUp: "Arsenal" },
      { year: 2023, winner: "Manchester City", runnerUp: "Arsenal" },
      { year: 2022, winner: "Manchester City", runnerUp: "Liverpool" },
      { year: 2021, winner: "Manchester City", runnerUp: "Manchester United" },
      { year: 2020, winner: "Liverpool", runnerUp: "Manchester City" },
      { year: 2019, winner: "Manchester City", runnerUp: "Liverpool" },
      { year: 2018, winner: "Manchester City (100 pts)", runnerUp: "Manchester United" },
      { year: 2016, winner: "Leicester City (5000-1)", runnerUp: "Arsenal" },
      { year: 2004, winner: "Arsenal (Invincibles)", runnerUp: "Chelsea" }
    ],
    foundedYear: 1992,
    description: "The top flight of the English football league system, founded in 1992."
  },
  {
    name: "La Liga",
    tier: "domestic_league",
    category: "clubs",
    mostTitlesClubOrNation: "Real Madrid",
    mostTitlesCount: 36,
    allTimeTopScorer: "Lionel Messi",
    allTimeTopScorerGoals: 474,
    reigningOrIconicWinners: [
      { year: 2025, winner: "Barcelona", runnerUp: "Real Madrid" },
      { year: 2024, winner: "Real Madrid", runnerUp: "Barcelona" },
      { year: 2023, winner: "Barcelona", runnerUp: "Real Madrid" },
      { year: 2022, winner: "Real Madrid", runnerUp: "Barcelona" },
      { year: 2021, winner: "Atlético Madrid", runnerUp: "Real Madrid" },
      { year: 2020, winner: "Real Madrid", runnerUp: "Barcelona" },
      { year: 2019, winner: "Barcelona", runnerUp: "Atlético Madrid" },
      { year: 2018, winner: "Barcelona", runnerUp: "Atlético Madrid" },
      { year: 2014, winner: "Atlético Madrid", runnerUp: "Barcelona" }
    ],
    foundedYear: 1929,
    description: "The top men's professional association football division in Spain."
  },
  {
    name: "Serie A",
    tier: "domestic_league",
    category: "clubs",
    mostTitlesClubOrNation: "Juventus",
    mostTitlesCount: 36,
    allTimeTopScorer: "Silvio Piola",
    allTimeTopScorerGoals: 274,
    reigningOrIconicWinners: [
      { year: 2025, winner: "Napoli", runnerUp: "Inter Milan" },
      { year: 2024, winner: "Inter Milan", runnerUp: "AC Milan" },
      { year: 2023, winner: "Napoli", runnerUp: "Lazio" },
      { year: 2022, winner: "AC Milan", runnerUp: "Inter Milan" },
      { year: 2021, winner: "Inter Milan", runnerUp: "AC Milan" },
      { year: 2020, winner: "Juventus (9 in a row)", runnerUp: "Inter Milan" }
    ],
    foundedYear: 1898,
    description: "The premier club championship in Italy, awarding the coveted Scudetto."
  },
  {
    name: "Bundesliga",
    tier: "domestic_league",
    category: "clubs",
    mostTitlesClubOrNation: "Bayern Munich",
    mostTitlesCount: 34,
    allTimeTopScorer: "Gerd Müller",
    allTimeTopScorerGoals: 365,
    reigningOrIconicWinners: [
      { year: 2025, winner: "Bayern Munich", runnerUp: "Bayer Leverkusen" },
      { year: 2024, winner: "Bayer Leverkusen (Invincible)", runnerUp: "VfB Stuttgart" },
      { year: 2023, winner: "Bayern Munich", runnerUp: "Borussia Dortmund" },
      { year: 2022, winner: "Bayern Munich", runnerUp: "Borussia Dortmund" },
      { year: 2012, winner: "Borussia Dortmund", runnerUp: "Bayern Munich" }
    ],
    foundedYear: 1963,
    description: "Germany's top football league, renowned for 50+1 fan ownership and electrifying atmospheres."
  }
];

export const VERIFIED_NATIONAL_TEAMS: VerifiedNationalTeam[] = [
  {
    name: "Brazil",
    confederation: "CONMEBOL",
    worldCupTitles: 5,
    worldCupYears: [1958, 1962, 1970, 1994, 2002],
    continentalTitles: 9, // Copa América
    allTimeTopScorer: "Neymar Jr",
    allTimeTopScorerGoals: 79, // Overtook Pelé's official 77
    mostCapsPlayer: "Cafu",
    mostCapsCount: 142,
    iconicTournamentMoment: "Pelé, Tostão, Jairzinho and Carlos Alberto orchestrating the 1970 4-1 final masterpiece against Italy."
  },
  {
    name: "Germany",
    confederation: "UEFA",
    worldCupTitles: 4,
    worldCupYears: [1954, 1974, 1990, 2014],
    continentalTitles: 3, // Euro 1972, 1980, 1996
    allTimeTopScorer: "Miroslav Klose",
    allTimeTopScorerGoals: 71,
    mostCapsPlayer: "Lothar Matthäus",
    mostCapsCount: 150,
    iconicTournamentMoment: "The 7-1 semi-final destruction of host Brazil at the 2014 World Cup in Belo Horizonte."
  },
  {
    name: "Italy",
    confederation: "UEFA",
    worldCupTitles: 4,
    worldCupYears: [1934, 1938, 1982, 2006],
    continentalTitles: 2, // Euro 1968, 2020
    allTimeTopScorer: "Luigi Riva",
    allTimeTopScorerGoals: 35,
    mostCapsPlayer: "Gianluigi Buffon",
    mostCapsCount: 176,
    iconicTournamentMoment: "Fabio Grosso curling in the 119th-minute winner against Germany in Dortmund at World Cup 2006."
  },
  {
    name: "Argentina",
    confederation: "CONMEBOL",
    worldCupTitles: 3,
    worldCupYears: [1978, 1986, 2022],
    continentalTitles: 16, // Record Copa América
    allTimeTopScorer: "Lionel Messi",
    allTimeTopScorerGoals: 112,
    mostCapsPlayer: "Lionel Messi",
    mostCapsCount: 191,
    iconicTournamentMoment: "Lionel Messi lifting the World Cup in Qatar 2022 after defeating France in a 3-3 (4-2 pen) epic."
  },
  {
    name: "France",
    confederation: "UEFA",
    worldCupTitles: 2,
    worldCupYears: [1998, 2018],
    continentalTitles: 2, // Euro 1984, 2000
    allTimeTopScorer: "Olivier Giroud",
    allTimeTopScorerGoals: 57,
    mostCapsPlayer: "Hugo Lloris",
    mostCapsCount: 145,
    iconicTournamentMoment: "Zinedine Zidane heading two first-half corner goals in the 1998 Final against Brazil."
  },
  {
    name: "Spain",
    confederation: "UEFA",
    worldCupTitles: 1,
    worldCupYears: [2010],
    continentalTitles: 4, // Euro 1964, 2008, 2012, 2024
    allTimeTopScorer: "David Villa",
    allTimeTopScorerGoals: 59,
    mostCapsPlayer: "Sergio Ramos",
    mostCapsCount: 180,
    iconicTournamentMoment: "Andrés Iniesta firing home in the 116th minute of the 2010 World Cup Final against the Netherlands."
  },
  {
    name: "England",
    confederation: "UEFA",
    worldCupTitles: 1,
    worldCupYears: [1966],
    continentalTitles: 0,
    allTimeTopScorer: "Harry Kane",
    allTimeTopScorerGoals: 69,
    mostCapsPlayer: "Peter Shilton",
    mostCapsCount: 125,
    iconicTournamentMoment: "Geoff Hurst's hat-trick in the 1966 World Cup Final at Wembley in a 4-2 win over West Germany."
  },
  {
    name: "Netherlands",
    confederation: "UEFA",
    worldCupTitles: 0, // 3-time runners-up (1974, 1978, 2010)
    worldCupYears: [],
    continentalTitles: 1, // Euro 1988
    allTimeTopScorer: "Robin van Persie",
    allTimeTopScorerGoals: 50,
    mostCapsPlayer: "Wesley Sneijder",
    mostCapsCount: 134,
    iconicTournamentMoment: "Marco van Basten's impossible dipping volley from an impossible angle in the Euro 1988 final."
  },
  {
    name: "Portugal",
    confederation: "UEFA",
    worldCupTitles: 0,
    worldCupYears: [],
    continentalTitles: 1, // Euro 2016
    allTimeTopScorer: "Cristiano Ronaldo",
    allTimeTopScorerGoals: 135,
    mostCapsPlayer: "Cristiano Ronaldo",
    mostCapsCount: 217,
    iconicTournamentMoment: "Éder's extra-time long-range missile to shock France in Paris and claim Euro 2016."
  },
  {
    name: "Uruguay",
    confederation: "CONMEBOL",
    worldCupTitles: 2,
    worldCupYears: [1930, 1950],
    continentalTitles: 15,
    allTimeTopScorer: "Luis Suárez",
    allTimeTopScorerGoals: 69,
    mostCapsPlayer: "Diego Godín",
    mostCapsCount: 161,
    iconicTournamentMoment: "Alcides Ghiggia silencing 200,000 fans at the Maracanã in 1950 to clinch the World Cup 2-1 against Brazil."
  }
];
