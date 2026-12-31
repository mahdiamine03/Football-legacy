import { VerifiedManager } from "./types";

export const VERIFIED_MANAGERS: VerifiedManager[] = [
  {
    name: "Sir Alex Ferguson",
    nationality: "Scotland",
    birthYear: 1941,
    clubsManaged: ["East Stirlingshire", "St Mirren", "Aberdeen", "Scotland", "Manchester United"],
    championsLeagues: 2,
    leagueTitles: 16, // 13 Premier League, 3 Scottish Premier Division
    domesticCups: 14,
    tacticalStyle: "High-tempo 4-4-2 with flying wingers, late-game psychological dominance ('Fergie Time')",
    famousEra: "1990s",
    famousAchievement: "Led Manchester United to the 1999 Treble and won 38 total trophies at Old Trafford.",
    iconicQuote: "Football, bloody hell."
  },
  {
    name: "Pep Guardiola",
    nationality: "Spain",
    birthYear: 1971,
    clubsManaged: ["Barcelona B", "Barcelona", "Bayern Munich", "Manchester City"],
    championsLeagues: 3, // 2009, 2011 with Barca, 2023 with Man City
    leagueTitles: 12, // 3 La Liga, 3 Bundesliga, 6 Premier League
    domesticCups: 10,
    tacticalStyle: "Juego de Posición, inverted fullbacks, high pressing, positional dominance",
    famousEra: "2010s",
    famousAchievement: "First manager in history to win two European Trebles (Barcelona 2008/09 and Man City 2022/23).",
    iconicQuote: "I will not change. We play with the ball."
  },
  {
    name: "Carlo Ancelotti",
    nationality: "Italy",
    birthYear: 1959,
    clubsManaged: ["Reggiana", "Parma", "Juventus", "AC Milan", "Chelsea", "PSG", "Real Madrid", "Bayern Munich", "Napoli", "Everton"],
    championsLeagues: 5, // 2003, 2007 (Milan), 2014, 2022, 2024 (Real Madrid)
    leagueTitles: 5, // Only manager to win all top-5 European leagues (Serie A, Premier League, Ligue 1, Bundesliga, La Liga)
    domesticCups: 8,
    tacticalStyle: "Adaptive man-management, flexible 4-3-2-1 'Christmas Tree' / diamond midfield, player empowerment",
    famousEra: "2000s",
    famousAchievement: "Record 5 UEFA Champions League titles as a manager and the only manager to conquer all top 5 European domestic leagues.",
    iconicQuote: "The coach must adapt to the characteristics of the players."
  },
  {
    name: "José Mourinho",
    nationality: "Portugal",
    birthYear: 1963,
    clubsManaged: ["Benfica", "União de Leiria", "Porto", "Chelsea", "Inter Milan", "Real Madrid", "Manchester United", "Tottenham Hotspur", "Roma", "Fenerbahçe"],
    championsLeagues: 2, // 2004 (Porto), 2010 (Inter Milan)
    leagueTitles: 8, // 2 Primeira Liga, 3 Premier League, 2 Serie A, 1 La Liga
    domesticCups: 13,
    tacticalStyle: "Compact low block, devastating transitional counter-attacks, tactical periodization",
    famousEra: "2000s",
    famousAchievement: "Won the 2004 Champions League with Porto and the historic 2010 Italian Treble with Inter Milan.",
    iconicQuote: "Please do not call me arrogant, but I am European champion and I think I'm a special one."
  },
  {
    name: "Jürgen Klopp",
    nationality: "Germany",
    birthYear: 1967,
    clubsManaged: ["Mainz 05", "Borussia Dortmund", "Liverpool"],
    championsLeagues: 1, // 2019 (Liverpool)
    leagueTitles: 3, // 2 Bundesliga, 1 Premier League
    domesticCups: 5,
    tacticalStyle: "Gegenpressing (counter-pressing), heavy-metal high-intensity football, dynamic front three",
    famousEra: "2010s",
    famousAchievement: "Broke Liverpool's 30-year English league title drought in 2020 with 99 points and won the 2019 Champions League.",
    iconicQuote: "No playmaker in the world can be as good as a good counter-pressing situation."
  },
  {
    name: "Zinedine Zidane",
    nationality: "France",
    birthYear: 1972,
    clubsManaged: ["Real Madrid Castilla", "Real Madrid"],
    championsLeagues: 3, // 2016, 2017, 2018
    leagueTitles: 2, // 2017, 2020
    domesticCups: 4,
    tacticalStyle: "Pragmatic balance, big-match mental composure, wide crossing overload, midfield equilibrium",
    famousEra: "2010s",
    famousAchievement: "Only manager in modern football history to win 3 consecutive UEFA Champions League titles (2016, 2017, 2018).",
    iconicQuote: "When you manage Real Madrid, every match is a final."
  },
  {
    name: "Johan Cruyff",
    nationality: "Netherlands",
    birthYear: 1947,
    clubsManaged: ["Ajax", "Barcelona", "Catalonia"],
    championsLeagues: 1, // 1992 (Barcelona Dream Team)
    leagueTitles: 4, // 4 consecutive La Liga titles (1991–1994)
    domesticCups: 5,
    tacticalStyle: "Total Football 3-4-3 diamond, fluid positional interchange, high-line pressing, foundational La Masia DNA",
    famousEra: "1990s",
    famousAchievement: "Architected Barcelona's 'Dream Team', winning their first European Cup in 1992 and establishing modern football philosophy.",
    iconicQuote: "Playing football is very simple, but playing simple football is the hardest thing there is."
  },
  {
    name: "Arrigo Sacchi",
    nationality: "Italy",
    birthYear: 1946,
    clubsManaged: ["Rimini", "Parma", "AC Milan", "Italy", "Atlético Madrid"],
    championsLeagues: 2, // 1989, 1990 (AC Milan)
    leagueTitles: 1, // 1988 Serie A
    domesticCups: 3,
    tacticalStyle: "Zonal marking, aggressive 4-4-2 offside trap, compact 25-meter block without a traditional libero",
    famousEra: "1980s",
    famousAchievement: "Created the greatest club side of modern history at AC Milan with the Dutch trio (Gullit, van Basten, Rijkaard) and Baresi/Maldini backline.",
    iconicQuote: "I never realized that in order to become a jockey you have to have been a horse first."
  },
  {
    name: "Rinus Michels",
    nationality: "Netherlands",
    birthYear: 1928,
    clubsManaged: ["Ajax", "Barcelona", "Netherlands", "Los Angeles Aztecs", "Köln", "Bayer Leverkusen"],
    championsLeagues: 1, // 1971 (Ajax)
    leagueTitles: 5,
    domesticCups: 4,
    tacticalStyle: "Total Football (Totaalvoetbal), universal player adaptability, spatial control",
    famousEra: "1980s",
    famousAchievement: "Named FIFA Coach of the Century in 1999; won Euro 1988 with the Netherlands and invented Total Football at Ajax.",
    iconicQuote: "Top football is something like war."
  },
  {
    name: "Marcello Lippi",
    nationality: "Italy",
    birthYear: 1948,
    clubsManaged: ["Napoli", "Juventus", "Inter Milan", "Italy", "Guangzhou Evergrande", "China"],
    championsLeagues: 1, // 1996 (Juventus)
    leagueTitles: 8, // 5 Serie A, 3 Chinese Super League
    domesticCups: 4,
    tacticalStyle: "Tactical chameleons, intense defensive solidity with rapid counter-thrusts (Del Piero, Zidane, Vialli)",
    famousEra: "1990s",
    famousAchievement: "Coached Italy to win the 2006 FIFA World Cup in Germany and reached 4 Champions League finals with Juventus.",
    iconicQuote: "A group of champions doesn't make a champion team. It's the team spirit that wins."
  },
  {
    name: "Vicente del Bosque",
    nationality: "Spain",
    birthYear: 1950,
    clubsManaged: ["Real Madrid Castilla", "Real Madrid", "Beşiktaş", "Spain"],
    championsLeagues: 2, // 2000, 2002 (Real Madrid)
    leagueTitles: 2, // 2001, 2003 (La Liga)
    domesticCups: 3,
    tacticalStyle: "Calm diplomacy, double-pivot midfield balance, tiki-taka evolution with a False 9 or target forward",
    famousEra: "2010s",
    famousAchievement: "Only manager to win the UEFA Champions League (2000, 2002), FIFA World Cup (2010), and UEFA European Championship (2012).",
    iconicQuote: "Leadership is not about shouting; it's about being respected for who you are."
  },
  {
    name: "Brian Clough",
    nationality: "England",
    birthYear: 1935,
    clubsManaged: ["Hartlepools United", "Derby County", "Brighton & Hove Albion", "Leeds United", "Nottingham Forest"],
    championsLeagues: 2, // 1979, 1980 (Nottingham Forest back-to-back European Cups)
    leagueTitles: 2, // 1972 (Derby), 1978 (Nottingham Forest)
    domesticCups: 4,
    tacticalStyle: "Pragmatic pass-and-move football, supreme man-management, wing play via John Robertson",
    famousEra: "1980s",
    famousAchievement: "Took provincial Nottingham Forest from Second Division to winning back-to-back European Cups in 1979 and 1980.",
    iconicQuote: "I wouldn't say I was the best manager in the business. But I was in the top one."
  },
  {
    name: "Arsène Wenger",
    nationality: "France",
    birthYear: 1949,
    clubsManaged: ["Nancy", "Monaco", "Nagoya Grampus Eight", "Arsenal"],
    championsLeagues: 0, // Finalist 2006
    leagueTitles: 4, // 1 Ligue 1, 3 Premier League
    domesticCups: 8, // Record 7 FA Cups
    tacticalStyle: "High-speed fluent passing, dietary/athletic revolution, 4-4-2 transitional beauty",
    famousEra: "2000s",
    famousAchievement: "Managed Arsenal's 'Invincibles' to complete the entire 2003/04 Premier League season undefeated (26 wins, 12 draws).",
    iconicQuote: "If you do not believe you can do it then you have no chance at all."
  },
  {
    name: "Diego Simeone",
    nationality: "Argentina",
    birthYear: 1970,
    clubsManaged: ["Racing Club", "Estudiantes", "River Plate", "San Lorenzo", "Catania", "Atlético Madrid"],
    championsLeagues: 0, // Finalist 2014, 2016
    leagueTitles: 4, // 2 Primera División Argentina, 2 La Liga (2014, 2021)
    domesticCups: 4, // 2 Europa Leagues, 1 Copa del Rey, 2 UEFA Super Cups
    tacticalStyle: "'Cholismo' — fierce 4-4-2 defensive compactness, warrior ethos, set-piece precision",
    famousEra: "2010s",
    famousAchievement: "Broke the Barcelona-Real Madrid duopoly to win La Liga twice (2014, 2021) and reached 2 Champions League finals.",
    iconicQuote: "Effort is non-negotiable."
  },
  {
    name: "Ottmar Hitzfeld",
    nationality: "Germany",
    birthYear: 1949,
    clubsManaged: ["Aarau", "Grasshopper", "Borussia Dortmund", "Bayern Munich", "Switzerland"],
    championsLeagues: 2, // 1997 (Dortmund), 2001 (Bayern Munich)
    leagueTitles: 7, // 2 with Dortmund, 5 with Bayern
    domesticCups: 6,
    tacticalStyle: "Disciplined tactical structure, psychological resilience, swift vertical wing attacks",
    famousEra: "1990s",
    famousAchievement: "One of only six managers to win the European Cup/Champions League with two different clubs.",
    iconicQuote: "The coach must maintain inner calmness so the players feel confidence."
  },
  {
    name: "Bob Paisley",
    nationality: "England",
    birthYear: 1919,
    clubsManaged: ["Liverpool"],
    championsLeagues: 3, // 1977, 1978, 1981 European Cups
    leagueTitles: 6, // First Division
    domesticCups: 6,
    tacticalStyle: "Simple, collective pass-and-move football; ruthless ruthlessness and squad regeneration",
    famousEra: "1980s",
    famousAchievement: "Won 3 European Cups and 6 First Division titles in just 9 seasons as Liverpool manager.",
    iconicQuote: "This club has been my life; I'd go out and sweep the street and be proud to do it for Liverpool."
  },
  {
    name: "Sir Matt Busby",
    nationality: "Scotland",
    birthYear: 1909,
    clubsManaged: ["Manchester United", "Great Britain Olympic", "Scotland"],
    championsLeagues: 1, // 1968 European Cup
    leagueTitles: 5,
    domesticCups: 2,
    tacticalStyle: "Youth empowerment ('Busby Babes'), expansive attacking football, inspirational leadership",
    famousEra: "all",
    famousAchievement: "Rebuilt Manchester United after the 1958 Munich air disaster to win England's first European Cup in 1968.",
    iconicQuote: "If they're good enough, they're old enough."
  },
  {
    name: "Ernst Happel",
    nationality: "Austria",
    birthYear: 1925,
    clubsManaged: ["ADO Den Haag", "Feyenoord", "Sevilla", "Club Brugge", "Standard Liège", "Hamburger SV", "Swarovski Tirol", "Netherlands", "Austria"],
    championsLeagues: 2, // 1970 (Feyenoord), 1983 (Hamburger SV)
    leagueTitles: 6,
    domesticCups: 5,
    tacticalStyle: "Aggressive pressing, offside trap, stoic psychological presence",
    famousEra: "1980s",
    famousAchievement: "First manager in history to win the European Cup with two different clubs (Feyenoord 1970 and Hamburg 1983).",
    iconicQuote: "No words, just actions."
  },
  {
    name: "Giovanni Trapattoni",
    nationality: "Italy",
    birthYear: 1939,
    clubsManaged: ["AC Milan", "Juventus", "Inter Milan", "Bayern Munich", "Cagliari", "Fiorentina", "Italy", "Benfica", "Stuttgart", "Red Bull Salzburg", "Republic of Ireland"],
    championsLeagues: 1, // 1985 (Juventus)
    leagueTitles: 10, // 7 Serie A, 1 Bundesliga, 1 Primeira Liga, 1 Austrian Bundesliga
    domesticCups: 7,
    tacticalStyle: "'Gioco all'Italiana' — tactical zone mixed with man-to-man marking and lightning wing play",
    famousEra: "1980s",
    famousAchievement: "Only manager to win all three major UEFA club competitions (European Cup, UEFA Cup 3 times, European Cup Winners' Cup).",
    iconicQuote: "Ich habe fertig!"
  },
  {
    name: "Louis van Gaal",
    nationality: "Netherlands",
    birthYear: 1951,
    clubsManaged: ["Ajax", "Barcelona", "AZ Alkmaar", "Bayern Munich", "Manchester United", "Netherlands"],
    championsLeagues: 1, // 1995 (Ajax youth golden generation)
    leagueTitles: 7, // 3 Eredivisie, 2 La Liga, 1 Bundesliga, 1 Eredivisie (AZ)
    domesticCups: 4,
    tacticalStyle: "Strict positional discipline, triangular combinations, nurturing teenage academy talent",
    famousEra: "1990s",
    famousAchievement: "Led an undefeated Ajax side with an average age under 23 to win the 1995 UEFA Champions League.",
    iconicQuote: "I am not the one who should adapt to the players; the players must adapt to my philosophy."
  },
  {
    name: "Fabio Capello",
    nationality: "Italy",
    birthYear: 1946,
    clubsManaged: ["AC Milan", "Real Madrid", "Roma", "Juventus", "England", "Russia", "Jiangsu Suning"],
    championsLeagues: 1, // 1994 (AC Milan 4-0 Barcelona)
    leagueTitles: 7, // 4 Serie A with Milan, 1 with Roma, 2 La Liga with Real Madrid
    domesticCups: 4,
    tacticalStyle: "Unyielding tactical rigor, unbreakable defensive organisation, mental steel",
    famousEra: "1990s",
    famousAchievement: "Guided AC Milan to a 58-game unbeaten Serie A streak and crushed Cruyff's Barcelona 4-0 in the 1994 Champions League final.",
    iconicQuote: "Victory is the only thing that counts in football."
  },
  {
    name: "Jupp Heynckes",
    nationality: "Germany",
    birthYear: 1945,
    clubsManaged: ["Borussia Mönchengladbach", "Bayern Munich", "Athletic Bilbao", "Eintracht Frankfurt", "Tenerife", "Real Madrid", "Benfica", "Schalke 04", "Bayer Leverkusen"],
    championsLeagues: 2, // 1998 (Real Madrid), 2013 (Bayern Munich Treble)
    leagueTitles: 4, // 4 Bundesliga with Bayern
    domesticCups: 3,
    tacticalStyle: "High-octane collective cohesion, seamless wing transitions, absolute squad harmony",
    famousEra: "2010s",
    famousAchievement: "Won the historic 2012/13 Treble with Bayern Munich with a record-breaking 91 Bundesliga points.",
    iconicQuote: "We played football of the highest order all season."
  },
  {
    name: "Otto Rehhagel",
    nationality: "Germany",
    birthYear: 1938,
    clubsManaged: ["Kickers Offenbach", "Borussia Dortmund", "Arminia Bielefeld", "Fortuna Düsseldorf", "Werder Bremen", "Bayern Munich", "1. FC Kaiserslautern", "Greece", "Hertha BSC"],
    championsLeagues: 0,
    leagueTitles: 3, // 2 with Werder Bremen, 1 with promoted Kaiserslautern
    domesticCups: 4,
    tacticalStyle: "'Kontrollierte Offensive' (Controlled Offense), traditional sweeper defensive discipline, set-piece aerial supremacy",
    famousEra: "2000s",
    famousAchievement: "Engineered the greatest underdog shock in international tournament history, winning UEFA Euro 2004 with Greece at 100-1 odds.",
    iconicQuote: "There are no young or old players, only good or bad players."
  },
  {
    name: "Helenio Herrera",
    nationality: "Argentina",
    birthYear: 1910,
    clubsManaged: ["Atlético Madrid", "Málaga", "Deportivo", "Sevilla", "Belenenses", "Barcelona", "Inter Milan", "Roma", "Italy", "Spain"],
    championsLeagues: 2, // 1964, 1965 (Grande Inter back-to-back European Cups)
    leagueTitles: 7, // 4 La Liga (2 Atletico, 2 Barca), 3 Serie A with Inter
    domesticCups: 3,
    tacticalStyle: "Master of Catenaccio, ferocious counter-attacks with attacking fullbacks (Facchetti), psychological warfare",
    famousEra: "all",
    famousAchievement: "Created 'La Grande Inter' of the 1960s, winning back-to-back European Cups in 1964 and 1965 and two Intercontinental Cups.",
    iconicQuote: "He who doesn't give everything gives nothing."
  }
];
