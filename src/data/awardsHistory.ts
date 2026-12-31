export interface HistoricalAwardEntry {
  year: number;
  ballonDor: {
    winner: string;
    club: string;
    nation: string;
    runnerUp: string;
    thirdPlace: string;
  };
  goldenShoe?: {
    winner: string;
    club: string;
    goals: number;
  };
  fifaBest?: {
    winner: string;
    club: string;
  };
  ballonDorWinner?: string;
  ballonDorWinnerClub?: string;
  ballonDorRunnerUp?: string;
  ballonDorThird?: string;
  goldenShoeWinner?: string;
  goldenShoeClub?: string;
  goldenShoeGoals?: number;
  fifaBestWinner?: string;
  fifaBestClub?: string;
}

export const HISTORICAL_AWARDS_BY_YEAR: Record<number, HistoricalAwardEntry> = {
  1956: {
    year: 1956,
    ballonDor: {
      winner: "Stanley Matthews",
      club: "Blackpool",
      nation: "England",
      runnerUp: "Alfredo Di Stéfano",
      thirdPlace: "Raymond Kopa",
    },
  },
  1957: {
    year: 1957,
    ballonDor: {
      winner: "Alfredo Di Stéfano",
      club: "Real Madrid",
      nation: "Spain",
      runnerUp: "Billy Wright",
      thirdPlace: "Duncan Edwards",
    },
  },
  1958: {
    year: 1958,
    ballonDor: {
      winner: "Raymond Kopa",
      club: "Real Madrid",
      nation: "France",
      runnerUp: "Helmut Rahn",
      thirdPlace: "Just Fontaine",
    },
  },
  1959: {
    year: 1959,
    ballonDor: {
      winner: "Alfredo Di Stéfano",
      club: "Real Madrid",
      nation: "Spain",
      runnerUp: "Raymond Kopa",
      thirdPlace: "John Charles",
    },
  },
  1960: {
    year: 1960,
    ballonDor: {
      winner: "Luis Suárez Miramontes",
      club: "Barcelona",
      nation: "Spain",
      runnerUp: "Ferenc Puskás",
      thirdPlace: "Uwe Seeler",
    },
  },
  1961: {
    year: 1961,
    ballonDor: {
      winner: "Omar Sívori",
      club: "Juventus",
      nation: "Italy",
      runnerUp: "Luis Suárez Miramontes",
      thirdPlace: "Johnny Haynes",
    },
  },
  1962: {
    year: 1962,
    ballonDor: {
      winner: "Josef Masopust",
      club: "Dukla Prague",
      nation: "Czech Republic",
      runnerUp: "Eusébio",
      thirdPlace: "Karl-Heinz Schnellinger",
    },
  },
  1963: {
    year: 1963,
    ballonDor: {
      winner: "Lev Yashin",
      club: "Dynamo Moscow",
      nation: "Russia",
      runnerUp: "Gianni Rivera",
      thirdPlace: "Jimmy Greaves",
    },
  },
  1964: {
    year: 1964,
    ballonDor: {
      winner: "Denis Law",
      club: "Manchester United",
      nation: "Scotland",
      runnerUp: "Luis Suárez Miramontes",
      thirdPlace: "Amancio Amaro",
    },
  },
  1965: {
    year: 1965,
    ballonDor: {
      winner: "Eusébio",
      club: "Benfica",
      nation: "Portugal",
      runnerUp: "Giacinto Facchetti",
      thirdPlace: "Luis Suárez Miramontes",
    },
  },
  1966: {
    year: 1966,
    ballonDor: {
      winner: "Bobby Charlton",
      club: "Manchester United",
      nation: "England",
      runnerUp: "Eusébio",
      thirdPlace: "Franz Beckenbauer",
    },
  },
  1967: {
    year: 1967,
    ballonDor: {
      winner: "Flórián Albert",
      club: "Ferencváros",
      nation: "Hungary",
      runnerUp: "Bobby Charlton",
      thirdPlace: "Jimmy Johnstone",
    },
  },
  1968: {
    year: 1968,
    ballonDor: {
      winner: "George Best",
      club: "Manchester United",
      nation: "Northern Ireland",
      runnerUp: "Bobby Charlton",
      thirdPlace: "Dragan Džajić",
    },
    goldenShoe: { winner: "Eusébio", club: "Benfica", goals: 42 },
  },
  1969: {
    year: 1969,
    ballonDor: {
      winner: "Gianni Rivera",
      club: "AC Milan",
      nation: "Italy",
      runnerUp: "Gigi Riva",
      thirdPlace: "Gerd Müller",
    },
    goldenShoe: { winner: "Petar Zhekov", club: "CSKA Sofia", goals: 36 },
  },
  1970: {
    year: 1970,
    ballonDor: {
      winner: "Gerd Müller",
      club: "Bayern Munich",
      nation: "Germany",
      runnerUp: "Bobby Moore",
      thirdPlace: "Gigi Riva",
    },
    goldenShoe: { winner: "Gerd Müller", club: "Bayern Munich", goals: 38 },
  },
  1971: {
    year: 1971,
    ballonDor: {
      winner: "Johan Cruyff",
      club: "Ajax",
      nation: "Netherlands",
      runnerUp: "Sandro Mazzola",
      thirdPlace: "George Best",
    },
    goldenShoe: { winner: "Josip Skoblar", club: "Marseille", goals: 44 },
  },
  1972: {
    year: 1972,
    ballonDor: {
      winner: "Franz Beckenbauer",
      club: "Bayern Munich",
      nation: "Germany",
      runnerUp: "Gerd Müller",
      thirdPlace: "Günter Netzer",
    },
    goldenShoe: { winner: "Gerd Müller", club: "Bayern Munich", goals: 40 },
  },
  1973: {
    year: 1973,
    ballonDor: {
      winner: "Johan Cruyff",
      club: "Barcelona",
      nation: "Netherlands",
      runnerUp: "Dino Zoff",
      thirdPlace: "Gerd Müller",
    },
    goldenShoe: { winner: "Eusébio", club: "Benfica", goals: 40 },
  },
  1974: {
    year: 1974,
    ballonDor: {
      winner: "Johan Cruyff",
      club: "Barcelona",
      nation: "Netherlands",
      runnerUp: "Franz Beckenbauer",
      thirdPlace: "Kazimierz Deyna",
    },
    goldenShoe: { winner: "Héctor Yazalde", club: "Sporting CP", goals: 46 },
  },
  1975: {
    year: 1975,
    ballonDor: {
      winner: "Oleg Blokhin",
      club: "Dynamo Kyiv",
      nation: "Ukraine",
      runnerUp: "Franz Beckenbauer",
      thirdPlace: "Johan Cruyff",
    },
    goldenShoe: { winner: "Dudu Georgescu", club: "Dinamo București", goals: 33 },
  },
  1976: {
    year: 1976,
    ballonDor: {
      winner: "Franz Beckenbauer",
      club: "Bayern Munich",
      nation: "Germany",
      runnerUp: "Rob Rensenbrink",
      thirdPlace: "Ivo Viktor",
    },
    goldenShoe: { winner: "Sotiris Kaiafas", club: "Omonia", goals: 39 },
  },
  1977: {
    year: 1977,
    ballonDor: {
      winner: "Allan Simonsen",
      club: "Borussia Mönchengladbach",
      nation: "Denmark",
      runnerUp: "Kevin Keegan",
      thirdPlace: "Michel Platini",
    },
    goldenShoe: { winner: "Dudu Georgescu", club: "Dinamo București", goals: 47 },
  },
  1978: {
    year: 1978,
    ballonDor: {
      winner: "Kevin Keegan",
      club: "Hamburger SV",
      nation: "England",
      runnerUp: "Hans Krankl",
      thirdPlace: "Rob Rensenbrink",
    },
    goldenShoe: { winner: "Hans Krankl", club: "Rapid Wien", goals: 41 },
  },
  1979: {
    year: 1979,
    ballonDor: {
      winner: "Kevin Keegan",
      club: "Hamburger SV",
      nation: "England",
      runnerUp: "Karl-Heinz Rummenigge",
      thirdPlace: "Ruud Krol",
    },
    goldenShoe: { winner: "Kees Kist", club: "AZ Alkmaar", goals: 34 },
  },
  1980: {
    year: 1980,
    ballonDor: {
      winner: "Karl-Heinz Rummenigge",
      club: "Bayern Munich",
      nation: "Germany",
      runnerUp: "Bernd Schuster",
      thirdPlace: "Michel Platini",
    },
    goldenShoe: { winner: "Erwin Vandenbergh", club: "Lierse", goals: 39 },
  },
  1981: {
    year: 1981,
    ballonDor: {
      winner: "Karl-Heinz Rummenigge",
      club: "Bayern Munich",
      nation: "Germany",
      runnerUp: "Paul Breitner",
      thirdPlace: "Bernd Schuster",
    },
    goldenShoe: { winner: "Georgi Slavkov", club: "Botev Plovdiv", goals: 31 },
  },
  1982: {
    year: 1982,
    ballonDor: {
      winner: "Paolo Rossi",
      club: "Juventus",
      nation: "Italy",
      runnerUp: "Alain Giresse",
      thirdPlace: "Zbigniew Boniek",
    },
    goldenShoe: { winner: "Wim Kieft", club: "Ajax", goals: 32 },
  },
  1983: {
    year: 1983,
    ballonDor: {
      winner: "Michel Platini",
      club: "Juventus",
      nation: "France",
      runnerUp: "Kenny Dalglish",
      thirdPlace: "Allan Simonsen",
    },
    goldenShoe: { winner: "Fernando Gomes", club: "Porto", goals: 36 },
  },
  1984: {
    year: 1984,
    ballonDor: {
      winner: "Michel Platini",
      club: "Juventus",
      nation: "France",
      runnerUp: "Jean Tigana",
      thirdPlace: "Preben Elkjær",
    },
    goldenShoe: { winner: "Ian Rush", club: "Liverpool", goals: 32 },
  },
  1985: {
    year: 1985,
    ballonDor: {
      winner: "Michel Platini",
      club: "Juventus",
      nation: "France",
      runnerUp: "Preben Elkjær",
      thirdPlace: "Bernd Schuster",
    },
    goldenShoe: { winner: "Fernando Gomes", club: "Porto", goals: 39 },
  },
  1986: {
    year: 1986,
    ballonDor: {
      winner: "Igor Belanov",
      club: "Dynamo Kyiv",
      nation: "Ukraine",
      runnerUp: "Gary Lineker",
      thirdPlace: "Emilio Butragueño",
    },
    goldenShoe: { winner: "Marco van Basten", club: "Ajax", goals: 37 },
  },
  1987: {
    year: 1987,
    ballonDor: {
      winner: "Ruud Gullit",
      club: "AC Milan",
      nation: "Netherlands",
      runnerUp: "Paulo Futre",
      thirdPlace: "Emilio Butragueño",
    },
    goldenShoe: { winner: "Toni Polster", club: "Austria Wien", goals: 39 },
  },
  1988: {
    year: 1988,
    ballonDor: {
      winner: "Marco van Basten",
      club: "AC Milan",
      nation: "Netherlands",
      runnerUp: "Ruud Gullit",
      thirdPlace: "Frank Rijkaard",
    },
    goldenShoe: { winner: "Tanju Çolak", club: "Galatasaray", goals: 39 },
  },
  1989: {
    year: 1989,
    ballonDor: {
      winner: "Marco van Basten",
      club: "AC Milan",
      nation: "Netherlands",
      runnerUp: "Franco Baresi",
      thirdPlace: "Frank Rijkaard",
    },
    goldenShoe: { winner: "Dorin Mateuț", club: "Dinamo București", goals: 43 },
  },
  1990: {
    year: 1990,
    ballonDor: {
      winner: "Lothar Matthäus",
      club: "Inter Milan",
      nation: "Germany",
      runnerUp: "Salvatore Schillaci",
      thirdPlace: "Andreas Brehme",
    },
    goldenShoe: { winner: "Hugo Sánchez", club: "Real Madrid", goals: 38 },
  },
  1991: {
    year: 1991,
    ballonDor: {
      winner: "Jean-Pierre Papin",
      club: "Marseille",
      nation: "France",
      runnerUp: "Dejan Savićević",
      thirdPlace: "Darko Pančev",
    },
    goldenShoe: { winner: "Darko Pančev", club: "Red Star Belgrade", goals: 34 },
    fifaBest: { winner: "Lothar Matthäus", club: "Inter Milan" },
  },
  1992: {
    year: 1992,
    ballonDor: {
      winner: "Marco van Basten",
      club: "AC Milan",
      nation: "Netherlands",
      runnerUp: "Hristo Stoichkov",
      thirdPlace: "Dennis Bergkamp",
    },
    goldenShoe: { winner: "Ally McCoist", club: "Rangers", goals: 34 },
    fifaBest: { winner: "Marco van Basten", club: "AC Milan" },
  },
  1993: {
    year: 1993,
    ballonDor: {
      winner: "Roberto Baggio",
      club: "Juventus",
      nation: "Italy",
      runnerUp: "Dennis Bergkamp",
      thirdPlace: "Eric Cantona",
    },
    goldenShoe: { winner: "Ally McCoist", club: "Rangers", goals: 34 },
    fifaBest: { winner: "Roberto Baggio", club: "Juventus" },
  },
  1994: {
    year: 1994,
    ballonDor: {
      winner: "Hristo Stoichkov",
      club: "Barcelona",
      nation: "Bulgaria",
      runnerUp: "Roberto Baggio",
      thirdPlace: "Paolo Maldini",
    },
    goldenShoe: { winner: "David Taylor", club: "Porthmadog", goals: 43 },
    fifaBest: { winner: "Romário", club: "Barcelona" },
  },
  1995: {
    year: 1995,
    ballonDor: {
      winner: "George Weah",
      club: "AC Milan",
      nation: "Liberia",
      runnerUp: "Jürgen Klinsmann",
      thirdPlace: "Jari Litmanen",
    },
    goldenShoe: { winner: "Arsen Avetisyan", club: "Homenetmen", goals: 39 },
    fifaBest: { winner: "George Weah", club: "AC Milan" },
  },
  1996: {
    year: 1996,
    ballonDor: {
      winner: "Matthias Sammer",
      club: "Borussia Dortmund",
      nation: "Germany",
      runnerUp: "Ronaldo Nazário",
      thirdPlace: "Alan Shearer",
    },
    goldenShoe: { winner: "Zviad Endeladze", club: "Margveti", goals: 40 },
    fifaBest: { winner: "Ronaldo Nazário", club: "Barcelona" },
  },
  1997: {
    year: 1997,
    ballonDor: {
      winner: "Ronaldo Nazário",
      club: "Inter Milan",
      nation: "Brazil",
      runnerUp: "Predrag Mijatović",
      thirdPlace: "Zinedine Zidane",
    },
    goldenShoe: { winner: "Ronaldo Nazário", club: "Barcelona", goals: 34 },
    fifaBest: { winner: "Ronaldo Nazário", club: "Inter Milan" },
  },
  1998: {
    year: 1998,
    ballonDor: {
      winner: "Zinedine Zidane",
      club: "Juventus",
      nation: "France",
      runnerUp: "Davor Šuker",
      thirdPlace: "Ronaldo Nazário",
    },
    goldenShoe: { winner: "Nikos Machlas", club: "Vitesse", goals: 34 },
    fifaBest: { winner: "Zinedine Zidane", club: "Juventus" },
  },
  1999: {
    year: 1999,
    ballonDor: {
      winner: "Rivaldo",
      club: "Barcelona",
      nation: "Brazil",
      runnerUp: "David Beckham",
      thirdPlace: "Andriy Shevchenko",
    },
    goldenShoe: { winner: "Mário Jardel", club: "Porto", goals: 36 },
    fifaBest: { winner: "Rivaldo", club: "Barcelona" },
  },
  2000: {
    year: 2000,
    ballonDor: {
      winner: "Luís Figo",
      club: "Real Madrid",
      nation: "Portugal",
      runnerUp: "Zinedine Zidane",
      thirdPlace: "Andriy Shevchenko",
    },
    goldenShoe: { winner: "Kevin Phillips", club: "Sunderland", goals: 30 },
    fifaBest: { winner: "Zinedine Zidane", club: "Real Madrid" },
  },
  2001: {
    year: 2001,
    ballonDor: {
      winner: "Michael Owen",
      club: "Liverpool",
      nation: "England",
      runnerUp: "Raúl",
      thirdPlace: "Oliver Kahn",
    },
    goldenShoe: { winner: "Henrik Larsson", club: "Celtic", goals: 35 },
    fifaBest: { winner: "Luís Figo", club: "Real Madrid" },
  },
  2002: {
    year: 2002,
    ballonDor: {
      winner: "Ronaldo Nazário",
      club: "Real Madrid",
      nation: "Brazil",
      runnerUp: "Roberto Carlos",
      thirdPlace: "Oliver Kahn",
    },
    goldenShoe: { winner: "Mário Jardel", club: "Sporting CP", goals: 42 },
    fifaBest: { winner: "Ronaldo Nazário", club: "Real Madrid" },
  },
  2003: {
    year: 2003,
    ballonDor: {
      winner: "Pavel Nedvěd",
      club: "Juventus",
      nation: "Czech Republic",
      runnerUp: "Thierry Henry",
      thirdPlace: "Paolo Maldini",
    },
    goldenShoe: { winner: "Roy Makaay", club: "Deportivo La Coruña", goals: 29 },
    fifaBest: { winner: "Zinedine Zidane", club: "Real Madrid" },
  },
  2004: {
    year: 2004,
    ballonDor: {
      winner: "Andriy Shevchenko",
      club: "AC Milan",
      nation: "Ukraine",
      runnerUp: "Deco",
      thirdPlace: "Ronaldinho",
    },
    goldenShoe: { winner: "Thierry Henry", club: "Arsenal", goals: 30 },
    fifaBest: { winner: "Ronaldinho", club: "Barcelona" },
  },
  2005: {
    year: 2005,
    ballonDor: {
      winner: "Ronaldinho",
      club: "Barcelona",
      nation: "Brazil",
      runnerUp: "Frank Lampard",
      thirdPlace: "Steven Gerrard",
    },
    goldenShoe: { winner: "Thierry Henry", club: "Arsenal", goals: 25 },
    fifaBest: { winner: "Ronaldinho", club: "Barcelona" },
  },
  2006: {
    year: 2006,
    ballonDor: {
      winner: "Fabio Cannavaro",
      club: "Real Madrid",
      nation: "Italy",
      runnerUp: "Gianluigi Buffon",
      thirdPlace: "Thierry Henry",
    },
    goldenShoe: { winner: "Luca Toni", club: "Fiorentina", goals: 31 },
    fifaBest: { winner: "Fabio Cannavaro", club: "Real Madrid" },
  },
  2007: {
    year: 2007,
    ballonDor: {
      winner: "Kaká",
      club: "AC Milan",
      nation: "Brazil",
      runnerUp: "Cristiano Ronaldo",
      thirdPlace: "Lionel Messi",
    },
    goldenShoe: { winner: "Francesco Totti", club: "AS Roma", goals: 26 },
    fifaBest: { winner: "Kaká", club: "AC Milan" },
  },
  2008: {
    year: 2008,
    ballonDor: {
      winner: "Cristiano Ronaldo",
      club: "Manchester United",
      nation: "Portugal",
      runnerUp: "Lionel Messi",
      thirdPlace: "Fernando Torres",
    },
    goldenShoe: { winner: "Cristiano Ronaldo", club: "Manchester United", goals: 31 },
    fifaBest: { winner: "Cristiano Ronaldo", club: "Manchester United" },
  },
  2009: {
    year: 2009,
    ballonDor: {
      winner: "Lionel Messi",
      club: "Barcelona",
      nation: "Argentina",
      runnerUp: "Cristiano Ronaldo",
      thirdPlace: "Xavi",
    },
    goldenShoe: { winner: "Diego Forlán", club: "Atlético Madrid", goals: 32 },
    fifaBest: { winner: "Lionel Messi", club: "Barcelona" },
  },
  2010: {
    year: 2010,
    ballonDor: {
      winner: "Lionel Messi",
      club: "Barcelona",
      nation: "Argentina",
      runnerUp: "Andrés Iniesta",
      thirdPlace: "Xavi",
    },
    goldenShoe: { winner: "Lionel Messi", club: "Barcelona", goals: 34 },
    fifaBest: { winner: "Lionel Messi", club: "Barcelona" },
  },
  2011: {
    year: 2011,
    ballonDor: {
      winner: "Lionel Messi",
      club: "Barcelona",
      nation: "Argentina",
      runnerUp: "Cristiano Ronaldo",
      thirdPlace: "Xavi",
    },
    goldenShoe: { winner: "Cristiano Ronaldo", club: "Real Madrid", goals: 40 },
    fifaBest: { winner: "Lionel Messi", club: "Barcelona" },
  },
  2012: {
    year: 2012,
    ballonDor: {
      winner: "Lionel Messi",
      club: "Barcelona",
      nation: "Argentina",
      runnerUp: "Cristiano Ronaldo",
      thirdPlace: "Andrés Iniesta",
    },
    goldenShoe: { winner: "Lionel Messi", club: "Barcelona", goals: 50 },
    fifaBest: { winner: "Lionel Messi", club: "Barcelona" },
  },
  2013: {
    year: 2013,
    ballonDor: {
      winner: "Cristiano Ronaldo",
      club: "Real Madrid",
      nation: "Portugal",
      runnerUp: "Lionel Messi",
      thirdPlace: "Franck Ribéry",
    },
    goldenShoe: { winner: "Lionel Messi", club: "Barcelona", goals: 46 },
    fifaBest: { winner: "Cristiano Ronaldo", club: "Real Madrid" },
  },
  2014: {
    year: 2014,
    ballonDor: {
      winner: "Cristiano Ronaldo",
      club: "Real Madrid",
      nation: "Portugal",
      runnerUp: "Lionel Messi",
      thirdPlace: "Manuel Neuer",
    },
    goldenShoe: { winner: "Cristiano Ronaldo", club: "Real Madrid", goals: 31 },
    fifaBest: { winner: "Cristiano Ronaldo", club: "Real Madrid" },
  },
  2015: {
    year: 2015,
    ballonDor: {
      winner: "Lionel Messi",
      club: "Barcelona",
      nation: "Argentina",
      runnerUp: "Cristiano Ronaldo",
      thirdPlace: "Neymar",
    },
    goldenShoe: { winner: "Cristiano Ronaldo", club: "Real Madrid", goals: 48 },
    fifaBest: { winner: "Lionel Messi", club: "Barcelona" },
  },
  2016: {
    year: 2016,
    ballonDor: {
      winner: "Cristiano Ronaldo",
      club: "Real Madrid",
      nation: "Portugal",
      runnerUp: "Lionel Messi",
      thirdPlace: "Antoine Griezmann",
    },
    goldenShoe: { winner: "Luis Suárez", club: "Barcelona", goals: 40 },
    fifaBest: { winner: "Cristiano Ronaldo", club: "Real Madrid" },
  },
  2017: {
    year: 2017,
    ballonDor: {
      winner: "Cristiano Ronaldo",
      club: "Real Madrid",
      nation: "Portugal",
      runnerUp: "Lionel Messi",
      thirdPlace: "Neymar",
    },
    goldenShoe: { winner: "Lionel Messi", club: "Barcelona", goals: 37 },
    fifaBest: { winner: "Cristiano Ronaldo", club: "Real Madrid" },
  },
  2018: {
    year: 2018,
    ballonDor: {
      winner: "Luka Modrić",
      club: "Real Madrid",
      nation: "Croatia",
      runnerUp: "Cristiano Ronaldo",
      thirdPlace: "Antoine Griezmann",
    },
    goldenShoe: { winner: "Lionel Messi", club: "Barcelona", goals: 34 },
    fifaBest: { winner: "Luka Modrić", club: "Real Madrid" },
  },
  2019: {
    year: 2019,
    ballonDor: {
      winner: "Lionel Messi",
      club: "Barcelona",
      nation: "Argentina",
      runnerUp: "Virgil van Dijk",
      thirdPlace: "Cristiano Ronaldo",
    },
    goldenShoe: { winner: "Lionel Messi", club: "Barcelona", goals: 36 },
    fifaBest: { winner: "Lionel Messi", club: "Barcelona" },
  },
  2020: {
    year: 2020,
    ballonDor: {
      winner: "Robert Lewandowski",
      club: "Bayern Munich",
      nation: "Poland",
      runnerUp: "Kevin De Bruyne",
      thirdPlace: "Sadio Mané",
    },
    goldenShoe: { winner: "Ciro Immobile", club: "Lazio", goals: 36 },
    fifaBest: { winner: "Robert Lewandowski", club: "Bayern Munich" },
  },
  2021: {
    year: 2021,
    ballonDor: {
      winner: "Lionel Messi",
      club: "PSG",
      nation: "Argentina",
      runnerUp: "Robert Lewandowski",
      thirdPlace: "Jorginho",
    },
    goldenShoe: { winner: "Robert Lewandowski", club: "Bayern Munich", goals: 41 },
    fifaBest: { winner: "Robert Lewandowski", club: "Bayern Munich" },
  },
  2022: {
    year: 2022,
    ballonDor: {
      winner: "Karim Benzema",
      club: "Real Madrid",
      nation: "France",
      runnerUp: "Sadio Mané",
      thirdPlace: "Kevin De Bruyne",
    },
    goldenShoe: { winner: "Robert Lewandowski", club: "Bayern Munich", goals: 35 },
    fifaBest: { winner: "Lionel Messi", club: "PSG" },
  },
  2023: {
    year: 2023,
    ballonDor: {
      winner: "Lionel Messi",
      club: "Inter Miami",
      nation: "Argentina",
      runnerUp: "Erling Haaland",
      thirdPlace: "Kylian Mbappé",
    },
    goldenShoe: { winner: "Erling Haaland", club: "Manchester City", goals: 36 },
    fifaBest: { winner: "Lionel Messi", club: "Inter Miami" },
  },
  2024: {
    year: 2024,
    ballonDor: {
      winner: "Rodri",
      club: "Manchester City",
      nation: "Spain",
      runnerUp: "Vinícius Júnior",
      thirdPlace: "Jude Bellingham",
    },
    goldenShoe: { winner: "Harry Kane", club: "Bayern Munich", goals: 36 },
    fifaBest: { winner: "Vinícius Júnior", club: "Real Madrid" },
  },
  2025: {
    year: 2025,
    ballonDor: {
      winner: "Ousmane Dembélé",
      club: "PSG",
      nation: "France",
      runnerUp: "Lamine Yamal",
      thirdPlace: "Vitinha",
    },
    goldenShoe: { winner: "Kylian Mbappé", club: "Real Madrid", goals: 31 },
    fifaBest: { winner: "Ousmane Dembélé", club: "PSG" },
  },
  2026: {
    year: 2026,
    ballonDor: {
      winner: "Harry Kane",
      club: "Bayern Munich",
      nation: "England",
      runnerUp: "Kylian Mbappé",
      thirdPlace: "Lamine Yamal",
    },
    goldenShoe: { winner: "Harry Kane", club: "Bayern Munich", goals: 36 },
    fifaBest: { winner: "Harry Kane", club: "Bayern Munich" },
  },
};

export function getHistoricalAwardsForYear(year: number): HistoricalAwardEntry | null {
  const entry = HISTORICAL_AWARDS_BY_YEAR[year];
  if (!entry) return null;
  return {
    ...entry,
    ballonDorWinner: entry.ballonDor.winner,
    ballonDorWinnerClub: entry.ballonDor.club,
    ballonDorRunnerUp: entry.ballonDor.runnerUp,
    ballonDorThird: entry.ballonDor.thirdPlace,
    goldenShoeWinner: entry.goldenShoe?.winner,
    goldenShoeClub: entry.goldenShoe?.club,
    goldenShoeGoals: entry.goldenShoe?.goals,
    fifaBestWinner: entry.fifaBest?.winner,
    fifaBestClub: entry.fifaBest?.club,
  };
}

export function getHistoricalBallonDorCount(playerName: string): number {
  const norm = (playerName || "").trim().toLowerCase();
  if (norm === "luis suárez" || norm === "luis suarez") {
    return 0; // Uruguayan Luis Suárez (1987) vs Spanish Luis Suárez Miramontes (1960)
  }
  let count = 0;
  Object.values(HISTORICAL_AWARDS_BY_YEAR).forEach((entry) => {
    if (entry.year === 2020) return; // 2020 official ceremony cancelled (Lewandowski won FIFA Best)
    if (entry.ballonDor.winner.toLowerCase() === norm) {
      count++;
    }
  });
  return count;
}
