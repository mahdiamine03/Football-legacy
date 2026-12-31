export interface SeasonStint {
  club: string;
  start: number;
  end: number;
}

export interface VerifiedHistory {
  birthYear: number;
  stints: SeasonStint[];
}

export const VERIFIED_HISTORIES: Record<string, VerifiedHistory> = {
  "Lionel Messi": {
    birthYear: 1987,
    stints: [
      {
        club: "Barcelona",
        start: 2004,
        end: 2021,
      },
      {
        club: "PSG",
        start: 2021,
        end: 2023,
      },
      {
        club: "Inter Miami",
        start: 2023,
        end: 2027,
      },
    ],
  },
  "Cristiano Ronaldo": {
    birthYear: 1985,
    stints: [
      {
        club: "Sporting CP",
        start: 2002,
        end: 2003,
      },
      {
        club: "Manchester United",
        start: 2003,
        end: 2009,
      },
      {
        club: "Real Madrid",
        start: 2009,
        end: 2018,
      },
      {
        club: "Juventus",
        start: 2018,
        end: 2021,
      },
      {
        club: "Manchester United",
        start: 2021,
        end: 2022,
      },
      {
        club: "Al-Nassr",
        start: 2023,
        end: 2027,
      },
    ],
  },
  Pelé: {
    birthYear: 1940,
    stints: [
      {
        club: "Santos",
        start: 1956,
        end: 1974,
      },
      {
        club: "New York Cosmos",
        start: 1975,
        end: 1977,
      },
    ],
  },
  "Diego Maradona": {
    birthYear: 1960,
    stints: [
      {
        club: "Boca Juniors",
        start: 1981,
        end: 1982,
      },
      {
        club: "Barcelona",
        start: 1982,
        end: 1984,
      },
      {
        club: "Napoli",
        start: 1984,
        end: 1991,
      },
      {
        club: "Sevilla",
        start: 1992,
        end: 1993,
      },
      {
        club: "Boca Juniors",
        start: 1995,
        end: 1997,
      },
    ],
  },
  "Johan Cruyff": {
    birthYear: 1947,
    stints: [
      {
        club: "Ajax",
        start: 1964,
        end: 1973,
      },
      {
        club: "Barcelona",
        start: 1973,
        end: 1978,
      },
      {
        club: "Ajax",
        start: 1981,
        end: 1983,
      },
      {
        club: "Feyenoord",
        start: 1983,
        end: 1984,
      },
    ],
  },
  Michu: {
    birthYear: 1986,
    stints: [
      {
        club: "Rayo Vallecano",
        start: 2011,
        end: 2012,
      },
      {
        club: "Swansea City",
        start: 2012,
        end: 2015,
      },
      {
        club: "Napoli",
        start: 2014,
        end: 2015,
      },
    ],
  },
  "Adel Taarabt": {
    birthYear: 1989,
    stints: [
      {
        club: "Tottenham",
        start: 2007,
        end: 2009,
      },
      {
        club: "Queens Park Rangers",
        start: 2009,
        end: 2015,
      },
      {
        club: "AC Milan",
        start: 2014,
        end: 2014,
      },
      {
        club: "Benfica",
        start: 2015,
        end: 2022,
      },
    ],
  },
  "Hatem Ben Arfa": {
    birthYear: 1987,
    stints: [
      {
        club: "Lyon",
        start: 2004,
        end: 2008,
      },
      {
        club: "Marseille",
        start: 2008,
        end: 2011,
      },
      {
        club: "Newcastle",
        start: 2010,
        end: 2015,
      },
      {
        club: "Nice",
        start: 2015,
        end: 2016,
      },
      {
        club: "PSG",
        start: 2016,
        end: 2018,
      },
    ],
  },
  "Papiss Cissé": {
    birthYear: 1985,
    stints: [
      {
        club: "Newcastle",
        start: 2012,
        end: 2016,
      },
    ],
  },
  "Roque Santa Cruz": {
    birthYear: 1981,
    stints: [
      {
        club: "Bayern Munich",
        start: 1999,
        end: 2007,
      },
      {
        club: "Blackburn Rovers",
        start: 2007,
        end: 2009,
      },
      {
        club: "Manchester City",
        start: 2009,
        end: 2013,
      },
      {
        club: "Málaga",
        start: 2012,
        end: 2014,
      },
    ],
  },
  Grafite: {
    birthYear: 1979,
    stints: [
      {
        club: "São Paulo",
        start: 2004,
        end: 2005,
      },
      {
        club: "Wolfsburg",
        start: 2007,
        end: 2011,
      },
    ],
  },
  "Jay-Jay Okocha": {
    birthYear: 1973,
    stints: [
      {
        club: "Fenerbahçe",
        start: 1996,
        end: 1998,
      },
      {
        club: "PSG",
        start: 1998,
        end: 2002,
      },
      {
        club: "Bolton Wanderers",
        start: 2002,
        end: 2006,
      },
    ],
  },
  "Asamoah Gyan": {
    birthYear: 1985,
    stints: [
      {
        club: "Udinese",
        start: 2003,
        end: 2008,
      },
      {
        club: "Sunderland",
        start: 2010,
        end: 2012,
      },
    ],
  },
  "Ricardo Quaresma": {
    birthYear: 1983,
    stints: [
      {
        club: "Sporting CP",
        start: 2001,
        end: 2003,
      },
      {
        club: "Barcelona",
        start: 2003,
        end: 2004,
      },
      {
        club: "Porto",
        start: 2004,
        end: 2008,
      },
      {
        club: "Inter Milan",
        start: 2008,
        end: 2010,
      },
      {
        club: "Chelsea",
        start: 2009,
        end: 2009,
      },
      {
        club: "Beşiktaş",
        start: 2010,
        end: 2012,
      },
      {
        club: "Porto",
        start: 2014,
        end: 2015,
      },
      {
        club: "Beşiktaş",
        start: 2015,
        end: 2019,
      },
    ],
  },
  "Paolo Maldini": {
    birthYear: 1968,
    stints: [
      {
        club: "AC Milan",
        start: 1984,
        end: 2009,
      },
    ],
  },
  "Franz Beckenbauer": {
    birthYear: 1945,
    stints: [
      {
        club: "Bayern Munich",
        start: 1964,
        end: 1977,
      },
      {
        club: "New York Cosmos",
        start: 1977,
        end: 1980,
      },
      {
        club: "Hamburger SV",
        start: 1980,
        end: 1982,
      },
      {
        club: "New York Cosmos",
        start: 1983,
        end: 1983,
      },
    ],
  },
  "Franco Baresi": {
    birthYear: 1960,
    stints: [
      {
        club: "AC Milan",
        start: 1977,
        end: 1997,
      },
    ],
  },
  "John Terry": {
    birthYear: 1980,
    stints: [
      {
        club: "Chelsea",
        start: 1998,
        end: 2017,
      },
      {
        club: "Aston Villa",
        start: 2017,
        end: 2018,
      },
    ],
  },
  "Rio Ferdinand": {
    birthYear: 1978,
    stints: [
      {
        club: "West Ham",
        start: 1995,
        end: 2000,
      },
      {
        club: "Manchester United",
        start: 2002,
        end: 2014,
      },
    ],
  },
  "Nemanja Vidić": {
    birthYear: 1981,
    stints: [
      {
        club: "Manchester United",
        start: 2006,
        end: 2014,
      },
      {
        club: "Inter Milan",
        start: 2014,
        end: 2016,
      },
    ],
  },
  "Fabio Cannavaro": {
    birthYear: 1973,
    stints: [
      {
        club: "Napoli",
        start: 1992,
        end: 1995,
      },
      {
        club: "Juventus",
        start: 2004,
        end: 2006,
      },
      {
        club: "Real Madrid",
        start: 2006,
        end: 2009,
      },
      {
        club: "Juventus",
        start: 2009,
        end: 2010,
      },
    ],
  },
  "Alessandro Nesta": {
    birthYear: 1976,
    stints: [
      {
        club: "Lazio",
        start: 1993,
        end: 2002,
      },
      {
        club: "AC Milan",
        start: 2002,
        end: 2012,
      },
    ],
  },
  "Carles Puyol": {
    birthYear: 1978,
    stints: [
      {
        club: "Barcelona",
        start: 1999,
        end: 2014,
      },
    ],
  },
  "Sergio Ramos": {
    birthYear: 1986,
    stints: [
      {
        club: "Sevilla",
        start: 2003,
        end: 2005,
      },
      {
        club: "Real Madrid",
        start: 2005,
        end: 2021,
      },
      {
        club: "PSG",
        start: 2021,
        end: 2023,
      },
      {
        club: "Sevilla",
        start: 2023,
        end: 2024,
      },
      {
        club: "Monterrey",
        start: 2025,
        end: 2027,
      },
    ],
  },
  "Virgil van Dijk": {
    birthYear: 1991,
    stints: [
      {
        club: "Celtic",
        start: 2013,
        end: 2015,
      },
      {
        club: "Southampton",
        start: 2015,
        end: 2017,
      },
      {
        club: "Liverpool",
        start: 2018,
        end: 2027,
      },
    ],
  },
  "Lev Yashin": {
    birthYear: 1929,
    stints: [
      {
        club: "Dynamo Moscow",
        start: 1950,
        end: 1970,
      },
    ],
  },
  "Gianluigi Buffon": {
    birthYear: 1978,
    stints: [
      {
        club: "Juventus",
        start: 2001,
        end: 2018,
      },
      {
        club: "PSG",
        start: 2018,
        end: 2019,
      },
      {
        club: "Juventus",
        start: 2019,
        end: 2021,
      },
    ],
  },
  "Iker Casillas": {
    birthYear: 1981,
    stints: [
      {
        club: "Real Madrid",
        start: 1999,
        end: 2015,
      },
      {
        club: "Porto",
        start: 2015,
        end: 2020,
      },
    ],
  },
  "Manuel Neuer": {
    birthYear: 1986,
    stints: [
      {
        club: "Schalke 04",
        start: 2006,
        end: 2011,
      },
      {
        club: "Bayern Munich",
        start: 2011,
        end: 2027,
      },
    ],
  },
  "Peter Schmeichel": {
    birthYear: 1963,
    stints: [
      {
        club: "Manchester United",
        start: 1991,
        end: 1999,
      },
      {
        club: "Sporting CP",
        start: 1999,
        end: 2001,
      },
      {
        club: "Aston Villa",
        start: 2001,
        end: 2002,
      },
      {
        club: "Manchester City",
        start: 2002,
        end: 2003,
      },
    ],
  },
  "Petr Čech": {
    birthYear: 1982,
    stints: [
      {
        club: "Chelsea",
        start: 2004,
        end: 2015,
      },
      {
        club: "Arsenal",
        start: 2015,
        end: 2019,
      },
    ],
  },
  "Oliver Kahn": {
    birthYear: 1969,
    stints: [
      {
        club: "Bayern Munich",
        start: 1994,
        end: 2008,
      },
    ],
  },
  "Roberto Carlos": {
    birthYear: 1973,
    stints: [
      {
        club: "Palmeiras",
        start: 1993,
        end: 1995,
      },
      {
        club: "Inter Milan",
        start: 1995,
        end: 1996,
      },
      {
        club: "Real Madrid",
        start: 1996,
        end: 2007,
      },
      {
        club: "Fenerbahçe",
        start: 2007,
        end: 2009,
      },
    ],
  },
  Cafu: {
    birthYear: 1970,
    stints: [
      {
        club: "São Paulo",
        start: 1989,
        end: 1994,
      },
      {
        club: "Palmeiras",
        start: 1995,
        end: 1997,
      },
      {
        club: "AS Roma",
        start: 1997,
        end: 2003,
      },
      {
        club: "AC Milan",
        start: 2003,
        end: 2008,
      },
    ],
  },
  "Javier Zanetti": {
    birthYear: 1973,
    stints: [
      {
        club: "Inter Milan",
        start: 1995,
        end: 2014,
      },
    ],
  },
  "Philipp Lahm": {
    birthYear: 1983,
    stints: [
      {
        club: "Bayern Munich",
        start: 2001,
        end: 2017,
      },
    ],
  },
  "Dani Alves": {
    birthYear: 1983,
    stints: [
      {
        club: "Sevilla",
        start: 2002,
        end: 2008,
      },
      {
        club: "Barcelona",
        start: 2008,
        end: 2016,
      },
      {
        club: "Juventus",
        start: 2016,
        end: 2017,
      },
      {
        club: "PSG",
        start: 2017,
        end: 2019,
      },
      {
        club: "São Paulo",
        start: 2019,
        end: 2021,
      },
      {
        club: "Barcelona",
        start: 2021,
        end: 2022,
      },
    ],
  },
  Marcelo: {
    birthYear: 1988,
    stints: [
      {
        club: "Fluminense",
        start: 2005,
        end: 2006,
      },
      {
        club: "Real Madrid",
        start: 2007,
        end: 2022,
      },
      {
        club: "Fluminense",
        start: 2023,
        end: 2024,
      },
    ],
  },
  "Ashley Cole": {
    birthYear: 1980,
    stints: [
      {
        club: "Arsenal",
        start: 1999,
        end: 2006,
      },
      {
        club: "Chelsea",
        start: 2006,
        end: 2014,
      },
      {
        club: "AS Roma",
        start: 2014,
        end: 2016,
      },
      {
        club: "LA Galaxy",
        start: 2016,
        end: 2018,
      },
    ],
  },
  "Zinedine Zidane": {
    birthYear: 1972,
    stints: [
      {
        club: "Bordeaux",
        start: 1992,
        end: 1996,
      },
      {
        club: "Juventus",
        start: 1996,
        end: 2001,
      },
      {
        club: "Real Madrid",
        start: 2001,
        end: 2006,
      },
    ],
  },
  "Andrés Iniesta": {
    birthYear: 1984,
    stints: [
      {
        club: "Barcelona",
        start: 2002,
        end: 2018,
      },
    ],
  },
  Xavi: {
    birthYear: 1980,
    stints: [
      {
        club: "Barcelona",
        start: 1998,
        end: 2015,
      },
    ],
  },
  "Andrea Pirlo": {
    birthYear: 1979,
    stints: [
      {
        club: "Inter Milan",
        start: 1998,
        end: 2001,
      },
      {
        club: "AC Milan",
        start: 2001,
        end: 2011,
      },
      {
        club: "Juventus",
        start: 2011,
        end: 2015,
      },
      {
        club: "NYCFC",
        start: 2015,
        end: 2017,
      },
    ],
  },
  "Paul Scholes": {
    birthYear: 1974,
    stints: [
      {
        club: "Manchester United",
        start: 1993,
        end: 2013,
      },
    ],
  },
  "Steven Gerrard": {
    birthYear: 1980,
    stints: [
      {
        club: "Liverpool",
        start: 1998,
        end: 2015,
      },
      {
        club: "LA Galaxy",
        start: 2015,
        end: 2016,
      },
    ],
  },
  "Frank Lampard": {
    birthYear: 1978,
    stints: [
      {
        club: "West Ham",
        start: 1995,
        end: 2001,
      },
      {
        club: "Chelsea",
        start: 2001,
        end: 2014,
      },
      {
        club: "Manchester City",
        start: 2014,
        end: 2015,
      },
      {
        club: "NYCFC",
        start: 2015,
        end: 2016,
      },
    ],
  },
  "Clarence Seedorf": {
    birthYear: 1976,
    stints: [
      {
        club: "Ajax",
        start: 1992,
        end: 1995,
      },
      {
        club: "Real Madrid",
        start: 1996,
        end: 1999,
      },
      {
        club: "Inter Milan",
        start: 1999,
        end: 2002,
      },
      {
        club: "AC Milan",
        start: 2002,
        end: 2012,
      },
      {
        club: "Botafogo",
        start: 2012,
        end: 2014,
      },
    ],
  },
  "Juan Román Riquelme": {
    birthYear: 1978,
    stints: [
      {
        club: "Boca Juniors",
        start: 1996,
        end: 2002,
      },
      {
        club: "Barcelona",
        start: 2002,
        end: 2003,
      },
      {
        club: "Villarreal",
        start: 2003,
        end: 2007,
      },
      {
        club: "Boca Juniors",
        start: 2007,
        end: 2014,
      },
    ],
  },
  Guti: {
    birthYear: 1976,
    stints: [
      {
        club: "Real Madrid",
        start: 1995,
        end: 2010,
      },
      {
        club: "Beşiktaş",
        start: 2010,
        end: 2011,
      },
    ],
  },
  "Rui Costa": {
    birthYear: 1972,
    stints: [
      {
        club: "Benfica",
        start: 1990,
        end: 1994,
      },
      {
        club: "Fiorentina",
        start: 1994,
        end: 2001,
      },
      {
        club: "AC Milan",
        start: 2001,
        end: 2006,
      },
      {
        club: "Benfica",
        start: 2006,
        end: 2008,
      },
    ],
  },
  "N'Golo Kanté": {
    birthYear: 1991,
    stints: [
      {
        club: "Leicester City",
        start: 2015,
        end: 2016,
      },
      {
        club: "Chelsea",
        start: 2016,
        end: 2023,
      },
      {
        club: "Al-Ittihad",
        start: 2023,
        end: 2027,
      },
    ],
  },
  "Claude Makélélé": {
    birthYear: 1973,
    stints: [
      {
        club: "Marseille",
        start: 1997,
        end: 1998,
      },
      {
        club: "Real Madrid",
        start: 2000,
        end: 2003,
      },
      {
        club: "Chelsea",
        start: 2003,
        end: 2008,
      },
      {
        club: "PSG",
        start: 2008,
        end: 2011,
      },
    ],
  },
  "Edgar Davids": {
    birthYear: 1973,
    stints: [
      {
        club: "Ajax",
        start: 1991,
        end: 1996,
      },
      {
        club: "Juventus",
        start: 1997,
        end: 2004,
      },
      {
        club: "Barcelona",
        start: 2004,
        end: 2004,
      },
      {
        club: "Inter Milan",
        start: 2004,
        end: 2005,
      },
      {
        club: "Tottenham",
        start: 2005,
        end: 2007,
      },
      {
        club: "Ajax",
        start: 2007,
        end: 2008,
      },
    ],
  },
  "Ronaldo Nazário": {
    birthYear: 1976,
    stints: [
      {
        club: "PSV",
        start: 1994,
        end: 1996,
      },
      {
        club: "Barcelona",
        start: 1996,
        end: 1997,
      },
      {
        club: "Inter Milan",
        start: 1997,
        end: 2002,
      },
      {
        club: "Real Madrid",
        start: 2002,
        end: 2007,
      },
      {
        club: "AC Milan",
        start: 2007,
        end: 2008,
      },
      {
        club: "Corinthians",
        start: 2009,
        end: 2011,
      },
    ],
  },
  "Thierry Henry": {
    birthYear: 1977,
    stints: [
      {
        club: "Monaco",
        start: 1994,
        end: 1999,
      },
      {
        club: "Arsenal",
        start: 1999,
        end: 2007,
      },
      {
        club: "Barcelona",
        start: 2007,
        end: 2010,
      },
      {
        club: "New York Red Bulls",
        start: 2010,
        end: 2014,
      },
      {
        club: "Arsenal",
        start: 2012,
        end: 2012,
      },
    ],
  },
  "Marco van Basten": {
    birthYear: 1964,
    stints: [
      {
        club: "Ajax",
        start: 1981,
        end: 1987,
      },
      {
        club: "AC Milan",
        start: 1987,
        end: 1995,
      },
    ],
  },
  "Gerd Müller": {
    birthYear: 1945,
    stints: [
      {
        club: "Bayern Munich",
        start: 1964,
        end: 1979,
      },
    ],
  },
  "Gabriel Batistuta": {
    birthYear: 1969,
    stints: [
      {
        club: "Boca Juniors",
        start: 1990,
        end: 1991,
      },
      {
        club: "Fiorentina",
        start: 1991,
        end: 2000,
      },
      {
        club: "AS Roma",
        start: 2000,
        end: 2003,
      },
      {
        club: "Inter Milan",
        start: 2003,
        end: 2003,
      },
    ],
  },
  "Alan Shearer": {
    birthYear: 1970,
    stints: [
      {
        club: "Southampton",
        start: 1988,
        end: 1992,
      },
      {
        club: "Blackburn Rovers",
        start: 1992,
        end: 1996,
      },
      {
        club: "Newcastle",
        start: 1996,
        end: 2006,
      },
    ],
  },
  "Wayne Rooney": {
    birthYear: 1985,
    stints: [
      {
        club: "Everton",
        start: 2002,
        end: 2004,
      },
      {
        club: "Manchester United",
        start: 2004,
        end: 2017,
      },
      {
        club: "Everton",
        start: 2017,
        end: 2018,
      },
    ],
  },
  "Didier Drogba": {
    birthYear: 1978,
    stints: [
      {
        club: "Marseille",
        start: 2003,
        end: 2004,
      },
      {
        club: "Chelsea",
        start: 2004,
        end: 2012,
      },
      {
        club: "Galatasaray",
        start: 2013,
        end: 2014,
      },
      {
        club: "Chelsea",
        start: 2014,
        end: 2015,
      },
    ],
  },
  "Samuel Eto'o": {
    birthYear: 1981,
    stints: [
      {
        club: "Real Madrid",
        start: 1997,
        end: 2000,
      },
      {
        club: "Barcelona",
        start: 2004,
        end: 2009,
      },
      {
        club: "Inter Milan",
        start: 2009,
        end: 2011,
      },
      {
        club: "Chelsea",
        start: 2013,
        end: 2014,
      },
      {
        club: "Everton",
        start: 2014,
        end: 2015,
      },
    ],
  },
  "Luis Suárez": {
    birthYear: 1987,
    stints: [
      {
        club: "Ajax",
        start: 2007,
        end: 2011,
      },
      {
        club: "Liverpool",
        start: 2011,
        end: 2014,
      },
      {
        club: "Barcelona",
        start: 2014,
        end: 2020,
      },
      {
        club: "Atlético Madrid",
        start: 2020,
        end: 2022,
      },
      {
        club: "Grêmio",
        start: 2023,
        end: 2023,
      },
      {
        club: "Inter Miami",
        start: 2024,
        end: 2027,
      },
    ],
  },
  "Robert Lewandowski": {
    birthYear: 1988,
    stints: [
      {
        club: "Borussia Dortmund",
        start: 2010,
        end: 2014,
      },
      {
        club: "Bayern Munich",
        start: 2014,
        end: 2022,
      },
      {
        club: "Barcelona",
        start: 2022,
        end: 2027,
      },
    ],
  },
  "Karim Benzema": {
    birthYear: 1987,
    stints: [
      {
        club: "Lyon",
        start: 2004,
        end: 2009,
      },
      {
        club: "Real Madrid",
        start: 2009,
        end: 2023,
      },
      {
        club: "Al-Ittihad",
        start: 2023,
        end: 2027,
      },
    ],
  },
  "Sergio Agüero": {
    birthYear: 1988,
    stints: [
      {
        club: "Atlético Madrid",
        start: 2006,
        end: 2011,
      },
      {
        club: "Manchester City",
        start: 2011,
        end: 2021,
      },
      {
        club: "Barcelona",
        start: 2021,
        end: 2021,
      },
    ],
  },
  "Fernando Torres": {
    birthYear: 1984,
    stints: [
      {
        club: "Atlético Madrid",
        start: 2001,
        end: 2007,
      },
      {
        club: "Liverpool",
        start: 2007,
        end: 2011,
      },
      {
        club: "Chelsea",
        start: 2011,
        end: 2015,
      },
      {
        club: "Atlético Madrid",
        start: 2015,
        end: 2018,
      },
    ],
  },
  "David Villa": {
    birthYear: 1981,
    stints: [
      {
        club: "Valencia",
        start: 2005,
        end: 2010,
      },
      {
        club: "Barcelona",
        start: 2010,
        end: 2013,
      },
      {
        club: "Atlético Madrid",
        start: 2013,
        end: 2014,
      },
      {
        club: "NYCFC",
        start: 2014,
        end: 2018,
      },
    ],
  },
  "Kylian Mbappé": {
    birthYear: 1998,
    stints: [
      {
        club: "Monaco",
        start: 2015,
        end: 2017,
      },
      {
        club: "PSG",
        start: 2017,
        end: 2024,
      },
      {
        club: "Real Madrid",
        start: 2024,
        end: 2027,
      },
    ],
  },
  "Erling Haaland": {
    birthYear: 2000,
    stints: [
      {
        club: "Red Bull Salzburg",
        start: 2019,
        end: 2020,
      },
      {
        club: "Borussia Dortmund",
        start: 2020,
        end: 2022,
      },
      {
        club: "Manchester City",
        start: 2022,
        end: 2027,
      },
    ],
  },
  Neymar: {
    birthYear: 1992,
    stints: [
      {
        club: "Santos",
        start: 2009,
        end: 2013,
      },
      {
        club: "Barcelona",
        start: 2013,
        end: 2017,
      },
      {
        club: "PSG",
        start: 2017,
        end: 2023,
      },
      {
        club: "Al-Hilal",
        start: 2023,
        end: 2025,
      },
      {
        club: "Santos",
        start: 2025,
        end: 2027,
      },
    ],
  },
  "Mohamed Salah": {
    birthYear: 1992,
    stints: [
      {
        club: "Chelsea",
        start: 2014,
        end: 2016,
      },
      {
        club: "AS Roma",
        start: 2015,
        end: 2017,
      },
      {
        club: "Liverpool",
        start: 2017,
        end: 2027,
      },
    ],
  },
  "Kevin De Bruyne": {
    birthYear: 1991,
    stints: [
      {
        club: "Chelsea",
        start: 2012,
        end: 2014,
      },
      {
        club: "Wolfsburg",
        start: 2014,
        end: 2015,
      },
      {
        club: "Manchester City",
        start: 2015,
        end: 2025,
      },
      {
        club: "Napoli",
        start: 2025,
        end: 2027,
      },
    ],
  },
  "Eden Hazard": {
    birthYear: 1991,
    stints: [
      {
        club: "Lille",
        start: 2007,
        end: 2012,
      },
      {
        club: "Chelsea",
        start: 2012,
        end: 2019,
      },
      {
        club: "Real Madrid",
        start: 2019,
        end: 2023,
      },
    ],
  },
  "Sadio Mané": {
    birthYear: 1992,
    stints: [
      {
        club: "Southampton",
        start: 2014,
        end: 2016,
      },
      {
        club: "Liverpool",
        start: 2016,
        end: 2022,
      },
      {
        club: "Bayern Munich",
        start: 2022,
        end: 2023,
      },
      {
        club: "Al-Nassr",
        start: 2023,
        end: 2027,
      },
    ],
  },
  "Luka Modrić": {
    birthYear: 1985,
    stints: [
      {
        club: "Tottenham",
        start: 2008,
        end: 2012,
      },
      {
        club: "Real Madrid",
        start: 2012,
        end: 2025,
      },
      {
        club: "AC Milan",
        start: 2025,
        end: 2027,
      },
    ],
  },
  "Toni Kroos": {
    birthYear: 1990,
    stints: [
      {
        club: "Bayern Munich",
        start: 2007,
        end: 2014,
      },
      {
        club: "Real Madrid",
        start: 2014,
        end: 2024,
      },
    ],
  },
  "Gareth Bale": {
    birthYear: 1989,
    stints: [
      {
        club: "Southampton",
        start: 2006,
        end: 2007,
      },
      {
        club: "Tottenham",
        start: 2007,
        end: 2013,
      },
      {
        club: "Real Madrid",
        start: 2013,
        end: 2022,
      },
      {
        club: "Tottenham",
        start: 2020,
        end: 2021,
      },
    ],
  },
  "Gheorghe Hagi": {
    birthYear: 1965,
    stints: [
      {
        club: "Real Madrid",
        start: 1990,
        end: 1992,
      },
      {
        club: "Barcelona",
        start: 1994,
        end: 1996,
      },
      {
        club: "Galatasaray",
        start: 1996,
        end: 2001,
      },
    ],
  },
  "Michael Laudrup": {
    birthYear: 1964,
    stints: [
      {
        club: "Juventus",
        start: 1985,
        end: 1989,
      },
      {
        club: "Barcelona",
        start: 1989,
        end: 1994,
      },
      {
        club: "Real Madrid",
        start: 1994,
        end: 1996,
      },
      {
        club: "Ajax",
        start: 1997,
        end: 1998,
      },
    ],
  },
  "Hristo Stoichkov": {
    birthYear: 1966,
    stints: [
      {
        club: "Barcelona",
        start: 1990,
        end: 1995,
      },
      {
        club: "Barcelona",
        start: 1996,
        end: 1998,
      },
    ],
  },
  Romário: {
    birthYear: 1966,
    stints: [
      {
        club: "PSV",
        start: 1988,
        end: 1993,
      },
      {
        club: "Barcelona",
        start: 1993,
        end: 1995,
      },
      {
        club: "Flamengo",
        start: 1995,
        end: 1999,
      },
    ],
  },
  "George Weah": {
    birthYear: 1966,
    stints: [
      {
        club: "Monaco",
        start: 1988,
        end: 1992,
      },
      {
        club: "PSG",
        start: 1992,
        end: 1995,
      },
      {
        club: "AC Milan",
        start: 1995,
        end: 2000,
      },
      {
        club: "Marseille",
        start: 2000,
        end: 2001,
      },
    ],
  },
  "Enzo Francescoli": {
    birthYear: 1961,
    stints: [
      {
        club: "River Plate",
        start: 1983,
        end: 1986,
      },
      {
        club: "Marseille",
        start: 1989,
        end: 1990,
      },
      {
        club: "River Plate",
        start: 1994,
        end: 1997,
      },
    ],
  },
  "Carlos Valderrama": {
    birthYear: 1961,
    stints: [
      {
        club: "Montpellier",
        start: 1988,
        end: 1991,
      },
      {
        club: "Tampa Bay Mutiny",
        start: 1996,
        end: 2001,
      },
    ],
  },
  "Mágico González": {
    birthYear: 1958,
    stints: [
      {
        club: "Cádiz",
        start: 1982,
        end: 1984,
      },
      {
        club: "Cádiz",
        start: 1986,
        end: 1991,
      },
    ],
  },
  "Matt Le Tissier": {
    birthYear: 1968,
    stints: [
      {
        club: "Southampton",
        start: 1986,
        end: 2002,
      },
    ],
  },
  "Dimitar Berbatov": {
    birthYear: 1981,
    stints: [
      {
        club: "Bayer Leverkusen",
        start: 2001,
        end: 2006,
      },
      {
        club: "Tottenham",
        start: 2006,
        end: 2008,
      },
      {
        club: "Manchester United",
        start: 2008,
        end: 2012,
      },
      {
        club: "Monaco",
        start: 2014,
        end: 2015,
      },
    ],
  },
  "Franck Ribéry": {
    birthYear: 1983,
    stints: [
      {
        club: "Marseille",
        start: 2005,
        end: 2007,
      },
      {
        club: "Bayern Munich",
        start: 2007,
        end: 2019,
      },
      {
        club: "Fiorentina",
        start: 2019,
        end: 2021,
      },
    ],
  },
  "Arjen Robben": {
    birthYear: 1984,
    stints: [
      {
        club: "PSV",
        start: 2002,
        end: 2004,
      },
      {
        club: "Chelsea",
        start: 2004,
        end: 2007,
      },
      {
        club: "Real Madrid",
        start: 2007,
        end: 2009,
      },
      {
        club: "Bayern Munich",
        start: 2009,
        end: 2019,
      },
    ],
  },
  "Dennis Bergkamp": {
    birthYear: 1969,
    stints: [
      {
        club: "Ajax",
        start: 1986,
        end: 1993,
      },
      {
        club: "Inter Milan",
        start: 1993,
        end: 1995,
      },
      {
        club: "Arsenal",
        start: 1995,
        end: 2006,
      },
    ],
  },
  "Francesco Totti": {
    birthYear: 1976,
    stints: [
      {
        club: "AS Roma",
        start: 1993,
        end: 2017,
      },
    ],
  },
  "Alessandro Del Piero": {
    birthYear: 1974,
    stints: [
      {
        club: "Juventus",
        start: 1993,
        end: 2012,
      },
    ],
  },
  "Riyad Mahrez": {
    birthYear: 1991,
    stints: [
      {
        club: "Leicester City",
        start: 2014,
        end: 2018,
      },
      {
        club: "Manchester City",
        start: 2018,
        end: 2023,
      },
      {
        club: "Al-Ahli",
        start: 2023,
        end: 2027,
      },
    ],
  },
  "Jamie Vardy": {
    birthYear: 1987,
    stints: [
      {
        club: "Leicester City",
        start: 2012,
        end: 2025,
      },
    ],
  },
  "Wes Morgan": {
    birthYear: 1984,
    stints: [
      {
        club: "Leicester City",
        start: 2012,
        end: 2021,
      },
    ],
  },
  "Dirk Kuyt": {
    birthYear: 1980,
    stints: [
      {
        club: "Feyenoord",
        start: 2003,
        end: 2006,
      },
      {
        club: "Liverpool",
        start: 2006,
        end: 2012,
      },
      {
        club: "Fenerbahçe",
        start: 2012,
        end: 2015,
      },
      {
        club: "Feyenoord",
        start: 2015,
        end: 2017,
      },
    ],
  },
  "Park Ji-sung": {
    birthYear: 1981,
    stints: [
      {
        club: "PSV",
        start: 2003,
        end: 2005,
      },
      {
        club: "Manchester United",
        start: 2005,
        end: 2012,
      },
      {
        club: "Queens Park Rangers",
        start: 2012,
        end: 2014,
      },
      {
        club: "PSV",
        start: 2013,
        end: 2014,
      },
    ],
  },
  Rivaldo: {
    birthYear: 1972,
    stints: [
      {
        club: "Palmeiras",
        start: 1994,
        end: 1996,
      },
      {
        club: "Barcelona",
        start: 1997,
        end: 2002,
      },
      {
        club: "AC Milan",
        start: 2002,
        end: 2004,
      },
    ],
  },
  Ronaldinho: {
    birthYear: 1980,
    stints: [
      {
        club: "Grêmio",
        start: 1998,
        end: 2001,
      },
      {
        club: "PSG",
        start: 2001,
        end: 2003,
      },
      {
        club: "Barcelona",
        start: 2003,
        end: 2008,
      },
      {
        club: "AC Milan",
        start: 2008,
        end: 2011,
      },
      {
        club: "Flamengo",
        start: 2011,
        end: 2012,
      },
    ],
  },
  Kaka: {
    birthYear: 1982,
    stints: [
      {
        club: "São Paulo",
        start: 2001,
        end: 2003,
      },
      {
        club: "AC Milan",
        start: 2003,
        end: 2009,
      },
      {
        club: "Real Madrid",
        start: 2009,
        end: 2013,
      },
      {
        club: "AC Milan",
        start: 2013,
        end: 2014,
      },
    ],
  },
  "Luis Figo": {
    birthYear: 1972,
    stints: [
      {
        club: "Sporting CP",
        start: 1989,
        end: 1995,
      },
      {
        club: "Barcelona",
        start: 1995,
        end: 2000,
      },
      {
        club: "Real Madrid",
        start: 2000,
        end: 2005,
      },
      {
        club: "Inter Milan",
        start: 2005,
        end: 2009,
      },
    ],
  },
  "Lothar Matthäus": {
    birthYear: 1961,
    stints: [
      {
        club: "Bayern Munich",
        start: 1984,
        end: 1988,
      },
      {
        club: "Inter Milan",
        start: 1988,
        end: 1992,
      },
      {
        club: "Bayern Munich",
        start: 1992,
        end: 2000,
      },
    ],
  },
  Garrincha: {
    birthYear: 1933,
    stints: [
      {
        club: "Botafogo",
        start: 1953,
        end: 1965,
      },
    ],
  },
  "Zlatan Ibrahimović": {
    birthYear: 1981,
    stints: [
      {
        club: "Ajax",
        start: 2001,
        end: 2004,
      },
      {
        club: "Juventus",
        start: 2004,
        end: 2006,
      },
      {
        club: "Inter Milan",
        start: 2006,
        end: 2009,
      },
      {
        club: "Barcelona",
        start: 2009,
        end: 2011,
      },
      {
        club: "AC Milan",
        start: 2010,
        end: 2012,
      },
      {
        club: "PSG",
        start: 2012,
        end: 2016,
      },
      {
        club: "Manchester United",
        start: 2016,
        end: 2018,
      },
      {
        club: "LA Galaxy",
        start: 2018,
        end: 2019,
      },
      {
        club: "AC Milan",
        start: 2020,
        end: 2023,
      },
    ],
  },
  "Marco Reus": {
    birthYear: 1989,
    stints: [
      {
        club: "Borussia Dortmund",
        start: 2012,
        end: 2024,
      },
      {
        club: "LA Galaxy",
        start: 2024,
        end: 2027,
      },
    ],
  },
  "Paul Pogba": {
    birthYear: 1993,
    stints: [
      {
        club: "Juventus",
        start: 2012,
        end: 2016,
      },
      {
        club: "Manchester United",
        start: 2016,
        end: 2022,
      },
      {
        club: "Juventus",
        start: 2022,
        end: 2024,
      },
      {
        club: "Monaco",
        start: 2025,
        end: 2027,
      },
    ],
  },
  "Pavel Nedvěd": {
    birthYear: 1972,
    stints: [
      {
        club: "Lazio",
        start: 1996,
        end: 2001,
      },
      {
        club: "Juventus",
        start: 2001,
        end: 2009,
      },
    ],
  },
  "Bastian Schweinsteiger": {
    birthYear: 1984,
    stints: [
      {
        club: "Bayern Munich",
        start: 2002,
        end: 2015,
      },
      {
        club: "Manchester United",
        start: 2015,
        end: 2017,
      },
    ],
  },
  "Frank Rijkaard": {
    birthYear: 1962,
    stints: [
      {
        club: "Ajax",
        start: 1980,
        end: 1987,
      },
      {
        club: "AC Milan",
        start: 1988,
        end: 1993,
      },
      {
        club: "Ajax",
        start: 1993,
        end: 1995,
      },
    ],
  },
  "Ruud Gullit": {
    birthYear: 1962,
    stints: [
      {
        club: "Feyenoord",
        start: 1982,
        end: 1985,
      },
      {
        club: "PSV",
        start: 1985,
        end: 1987,
      },
      {
        club: "AC Milan",
        start: 1987,
        end: 1993,
      },
      {
        club: "Chelsea",
        start: 1995,
        end: 1998,
      },
    ],
  },
  "Xabi Alonso": {
    birthYear: 1981,
    stints: [
      {
        club: "Real Sociedad",
        start: 1999,
        end: 2004,
      },
      {
        club: "Liverpool",
        start: 2004,
        end: 2009,
      },
      {
        club: "Real Madrid",
        start: 2009,
        end: 2014,
      },
      {
        club: "Bayern Munich",
        start: 2014,
        end: 2017,
      },
    ],
  },
  "Sergio Busquets": {
    birthYear: 1988,
    stints: [
      {
        club: "Barcelona",
        start: 2008,
        end: 2023,
      },
      {
        club: "Inter Miami",
        start: 2023,
        end: 2027,
      },
    ],
  },
  "Robert Pires": {
    birthYear: 1973,
    stints: [
      {
        club: "Marseille",
        start: 1998,
        end: 2000,
      },
      {
        club: "Arsenal",
        start: 2000,
        end: 2006,
      },
      {
        club: "Villarreal",
        start: 2006,
        end: 2010,
      },
    ],
  },
  "Patrick Vieira": {
    birthYear: 1976,
    stints: [
      {
        club: "Arsenal",
        start: 1996,
        end: 2005,
      },
      {
        club: "Juventus",
        start: 2005,
        end: 2006,
      },
      {
        club: "Inter Milan",
        start: 2006,
        end: 2010,
      },
      {
        club: "Manchester City",
        start: 2010,
        end: 2011,
      },
    ],
  },
  "Carlos Tevez": {
    birthYear: 1984,
    stints: [
      {
        club: "Boca Juniors",
        start: 2001,
        end: 2004,
      },
      {
        club: "Corinthians",
        start: 2005,
        end: 2006,
      },
      {
        club: "Manchester United",
        start: 2007,
        end: 2009,
      },
      {
        club: "Manchester City",
        start: 2009,
        end: 2013,
      },
      {
        club: "Juventus",
        start: 2013,
        end: 2015,
      },
      {
        club: "Boca Juniors",
        start: 2015,
        end: 2016,
      },
      {
        club: "Boca Juniors",
        start: 2018,
        end: 2021,
      },
    ],
  },
  "Juan Sebastián Verón": {
    birthYear: 1975,
    stints: [
      {
        club: "Boca Juniors",
        start: 1996,
        end: 1996,
      },
      {
        club: "Lazio",
        start: 1999,
        end: 2001,
      },
      {
        club: "Manchester United",
        start: 2001,
        end: 2003,
      },
      {
        club: "Inter Milan",
        start: 2004,
        end: 2006,
      },
    ],
  },
  "Paul Gascoigne": {
    birthYear: 1967,
    stints: [
      {
        club: "Newcastle",
        start: 1985,
        end: 1988,
      },
      {
        club: "Tottenham",
        start: 1988,
        end: 1992,
      },
      {
        club: "Lazio",
        start: 1992,
        end: 1995,
      },
      {
        club: "Rangers",
        start: 1995,
        end: 1998,
      },
    ],
  },
  "Roy Keane": {
    birthYear: 1971,
    stints: [
      {
        club: "Manchester United",
        start: 1993,
        end: 2005,
      },
      {
        club: "Celtic",
        start: 2005,
        end: 2006,
      },
    ],
  },
  "David Beckham": {
    birthYear: 1975,
    stints: [
      {
        club: "Manchester United",
        start: 1992,
        end: 2003,
      },
      {
        club: "Real Madrid",
        start: 2003,
        end: 2007,
      },
      {
        club: "LA Galaxy",
        start: 2007,
        end: 2012,
      },
      {
        club: "PSG",
        start: 2013,
        end: 2013,
      },
    ],
  },
  "Ryan Giggs": {
    birthYear: 1973,
    stints: [
      {
        club: "Manchester United",
        start: 1990,
        end: 2014,
      },
    ],
  },
  Raúl: {
    birthYear: 1977,
    stints: [
      {
        club: "Real Madrid",
        start: 1994,
        end: 2010,
      },
      {
        club: "Schalke 04",
        start: 2010,
        end: 2012,
      },
      {
        club: "Al Sadd",
        start: 2012,
        end: 2014,
      },
    ],
  },
  "Davor Šuker": {
    birthYear: 1968,
    stints: [
      {
        club: "Sevilla",
        start: 1991,
        end: 1996,
      },
      {
        club: "Real Madrid",
        start: 1996,
        end: 1999,
      },
      {
        club: "Arsenal",
        start: 1999,
        end: 2000,
      },
    ],
  },
  "Andriy Shevchenko": {
    birthYear: 1976,
    stints: [
      {
        club: "AC Milan",
        start: 1999,
        end: 2006,
      },
      {
        club: "Chelsea",
        start: 2006,
        end: 2009,
      },
    ],
  },
  "Filippo Inzaghi": {
    birthYear: 1973,
    stints: [
      {
        club: "Parma",
        start: 1995,
        end: 1996,
      },
      {
        club: "Juventus",
        start: 1997,
        end: 2001,
      },
      {
        club: "AC Milan",
        start: 2001,
        end: 2012,
      },
    ],
  },
  "Diego Forlán": {
    birthYear: 1979,
    stints: [
      {
        club: "Manchester United",
        start: 2002,
        end: 2004,
      },
      {
        club: "Villarreal",
        start: 2004,
        end: 2007,
      },
      {
        club: "Atlético Madrid",
        start: 2007,
        end: 2011,
      },
      {
        club: "Inter Milan",
        start: 2011,
        end: 2012,
      },
    ],
  },
  "Michael Ballack": {
    birthYear: 1976,
    stints: [
      {
        club: "Bayer Leverkusen",
        start: 1999,
        end: 2002,
      },
      {
        club: "Bayern Munich",
        start: 2002,
        end: 2006,
      },
      {
        club: "Chelsea",
        start: 2006,
        end: 2010,
      },
      {
        club: "Bayer Leverkusen",
        start: 2010,
        end: 2012,
      },
    ],
  },
  "Yaya Touré": {
    birthYear: 1983,
    stints: [
      {
        club: "Monaco",
        start: 2006,
        end: 2007,
      },
      {
        club: "Barcelona",
        start: 2007,
        end: 2010,
      },
      {
        club: "Manchester City",
        start: 2010,
        end: 2018,
      },
    ],
  },
  "Vincent Kompany": {
    birthYear: 1986,
    stints: [
      {
        club: "Manchester City",
        start: 2008,
        end: 2019,
      },
    ],
  },
  "David Silva": {
    birthYear: 1986,
    stints: [
      {
        club: "Valencia",
        start: 2004,
        end: 2010,
      },
      {
        club: "Manchester City",
        start: 2010,
        end: 2020,
      },
      {
        club: "Real Sociedad",
        start: 2020,
        end: 2023,
      },
    ],
  },
  "Son Heung-min": {
    birthYear: 1992,
    stints: [
      {
        club: "Hamburger SV",
        start: 2010,
        end: 2013,
      },
      {
        club: "Bayer Leverkusen",
        start: 2013,
        end: 2015,
      },
      {
        club: "Tottenham",
        start: 2015,
        end: 2027,
      },
    ],
  },
  "Harry Kane": {
    birthYear: 1993,
    stints: [
      {
        club: "Tottenham",
        start: 2009,
        end: 2023,
      },
      {
        club: "Bayern Munich",
        start: 2023,
        end: 2027,
      },
    ],
  },
  "Jude Bellingham": {
    birthYear: 2003,
    stints: [
      {
        club: "Borussia Dortmund",
        start: 2020,
        end: 2023,
      },
      {
        club: "Real Madrid",
        start: 2023,
        end: 2027,
      },
    ],
  },
  "Vinícius Júnior": {
    birthYear: 2000,
    stints: [
      {
        club: "Real Madrid",
        start: 2018,
        end: 2027,
      },
    ],
  },
  "Lamine Yamal": {
    birthYear: 2007,
    stints: [
      { club: "Barcelona", start: 2023, end: 2027 },
    ],
  },
  "Trent Alexander-Arnold": {
    birthYear: 1998,
    stints: [
      { club: "Liverpool", start: 2016, end: 2025 },
      { club: "Real Madrid", start: 2025, end: 2027 },
    ],
  },
  "Florian Wirtz": {
    birthYear: 2003,
    stints: [
      { club: "Bayer Leverkusen", start: 2020, end: 2025 },
      { club: "Liverpool", start: 2025, end: 2027 },
    ],
  },
  "Khvicha Kvaratskhelia": {
    birthYear: 2001,
    stints: [
      { club: "Napoli", start: 2022, end: 2024 },
      { club: "PSG", start: 2025, end: 2027 },
    ],
  },
  "Ángel Di María": {
    birthYear: 1988,
    stints: [
      {
        club: "Benfica",
        start: 2007,
        end: 2010,
      },
      {
        club: "Real Madrid",
        start: 2010,
        end: 2014,
      },
      {
        club: "Manchester United",
        start: 2014,
        end: 2015,
      },
      {
        club: "PSG",
        start: 2015,
        end: 2022,
      },
      {
        club: "Juventus",
        start: 2022,
        end: 2023,
      },
      {
        club: "Benfica",
        start: 2023,
        end: 2025,
      },
      {
        club: "Rosario Central",
        start: 2025,
        end: 2027,
      },
    ],
  },
  "Thomas Müller": {
    birthYear: 1989,
    stints: [
      {
        club: "Bayern Munich",
        start: 2008,
        end: 2025,
      },
      {
        club: "Vancouver Whitecaps",
        start: 2025,
        end: 2027,
      },
    ],
  },
  "Antoine Griezmann": {
    birthYear: 1991,
    stints: [
      {
        club: "Real Sociedad",
        start: 2009,
        end: 2014,
      },
      {
        club: "Atlético Madrid",
        start: 2014,
        end: 2019,
      },
      {
        club: "Barcelona",
        start: 2019,
        end: 2021,
      },
      {
        club: "Atlético Madrid",
        start: 2021,
        end: 2027,
      },
    ],
  },
  Casemiro: {
    birthYear: 1992,
    stints: [
      {
        club: "Real Madrid",
        start: 2013,
        end: 2022,
      },
      {
        club: "Manchester United",
        start: 2022,
        end: 2027,
      },
    ],
  },
  "Gerard Piqué": {
    birthYear: 1987,
    stints: [
      {
        club: "Manchester United",
        start: 2004,
        end: 2008,
      },
      {
        club: "Barcelona",
        start: 2008,
        end: 2022,
      },
    ],
  },
  "Dani Carvajal": {
    birthYear: 1992,
    stints: [
      {
        club: "Real Madrid",
        start: 2010,
        end: 2012,
      },
      {
        club: "Bayer Leverkusen",
        start: 2012,
        end: 2013,
      },
      {
        club: "Real Madrid",
        start: 2013,
        end: 2027,
      },
    ],
  },
  "Thibaut Courtois": {
    birthYear: 1992,
    stints: [
      { club: "Genk", start: 2008, end: 2011 },
      { club: "Atlético Madrid", start: 2011, end: 2014 },
      { club: "Chelsea", start: 2014, end: 2018 },
      { club: "Real Madrid", start: 2018, end: 2027 },
    ],
  },
  "Thiago Silva": {
    birthYear: 1984,
    stints: [
      { club: "Fluminense", start: 2006, end: 2009 },
      { club: "AC Milan", start: 2009, end: 2012 },
      { club: "PSG", start: 2012, end: 2020 },
      { club: "Chelsea", start: 2020, end: 2024 },
      { club: "Fluminense", start: 2024, end: 2027 },
    ],
  },
  "Edinson Cavani": {
    birthYear: 1987,
    stints: [
      { club: "Palermo", start: 2006, end: 2010 },
      { club: "Napoli", start: 2010, end: 2013 },
      { club: "PSG", start: 2013, end: 2020 },
      { club: "Manchester United", start: 2020, end: 2022 },
      { club: "Boca Juniors", start: 2023, end: 2027 },
    ],
  },
  "Radamel Falcao": {
    birthYear: 1986,
    stints: [
      { club: "River Plate", start: 2005, end: 2009 },
      { club: "Porto", start: 2009, end: 2011 },
      { club: "Atlético Madrid", start: 2011, end: 2013 },
      { club: "Monaco", start: 2013, end: 2019 },
      { club: "Galatasaray", start: 2019, end: 2021 },
      { club: "Rayo Vallecano", start: 2021, end: 2024 },
    ],
  },
  "Viktor Gyökeres": {
    birthYear: 1998,
    stints: [
      { club: "Coventry City", start: 2021, end: 2023 },
      { club: "Sporting CP", start: 2023, end: 2025 },
      { club: "Arsenal", start: 2025, end: 2027 },
    ],
  },
  "Martín Zubimendi": {
    birthYear: 1999,
    stints: [
      { club: "Real Sociedad", start: 2019, end: 2025 },
      { club: "Arsenal", start: 2025, end: 2027 },
    ],
  },
  "Dean Huijsen": {
    birthYear: 2005,
    stints: [
      { club: "Juventus", start: 2023, end: 2024 },
      { club: "Bournemouth", start: 2024, end: 2025 },
      { club: "Real Madrid", start: 2025, end: 2027 },
    ],
  },
  "Jeremie Frimpong": {
    birthYear: 2000,
    stints: [
      { club: "Celtic", start: 2019, end: 2021 },
      { club: "Bayer Leverkusen", start: 2021, end: 2025 },
      { club: "Liverpool", start: 2025, end: 2027 },
    ],
  },
  "Milos Kerkez": {
    birthYear: 2003,
    stints: [
      { club: "AZ Alkmaar", start: 2022, end: 2023 },
      { club: "Bournemouth", start: 2023, end: 2025 },
      { club: "Liverpool", start: 2025, end: 2027 },
    ],
  },
  "Omar Marmoush": {
    birthYear: 1999,
    stints: [
      { club: "Wolfsburg", start: 2020, end: 2023 },
      { club: "Eintracht Frankfurt", start: 2023, end: 2025 },
      { club: "Manchester City", start: 2025, end: 2027 },
    ],
  },
  "Tijjani Reijnders": {
    birthYear: 1998,
    stints: [
      { club: "AZ Alkmaar", start: 2020, end: 2023 },
      { club: "AC Milan", start: 2023, end: 2025 },
      { club: "Manchester City", start: 2025, end: 2027 },
    ],
  },
  "Rayan Cherki": {
    birthYear: 2003,
    stints: [
      { club: "Lyon", start: 2019, end: 2025 },
      { club: "Manchester City", start: 2025, end: 2027 },
    ],
  },
  "Michael Olise": {
    birthYear: 2001,
    stints: [
      { club: "Reading", start: 2019, end: 2021 },
      { club: "Crystal Palace", start: 2021, end: 2024 },
      { club: "Bayern Munich", start: 2024, end: 2027 },
    ],
  },
  "Désiré Doué": {
    birthYear: 2005,
    stints: [
      { club: "Rennes", start: 2022, end: 2024 },
      { club: "PSG", start: 2024, end: 2027 },
    ],
  },
  "João Neves": {
    birthYear: 2004,
    stints: [
      { club: "Benfica", start: 2022, end: 2024 },
      { club: "PSG", start: 2024, end: 2027 },
    ],
  },
  "Estevão Willian": {
    birthYear: 2007,
    stints: [
      { club: "Palmeiras", start: 2023, end: 2025 },
      { club: "Chelsea", start: 2025, end: 2027 },
    ],
  },
  "Pau Cubarsí": {
    birthYear: 2007,
    stints: [
      { club: "Barcelona", start: 2023, end: 2027 },
    ],
  },
  "Julián Álvarez": {
    birthYear: 2000,
    stints: [
      { club: "River Plate", start: 2018, end: 2022 },
      { club: "Manchester City", start: 2022, end: 2024 },
      { club: "Atlético Madrid", start: 2024, end: 2027 },
    ],
  },
  "Juninho Pernambucano": {
    birthYear: 1975,
    stints: [
      { club: "Vasco da Gama", start: 1995, end: 2001 },
      { club: "Lyon", start: 2001, end: 2009 },
      { club: "Al Gharafa", start: 2009, end: 2011 },
      { club: "Vasco da Gama", start: 2011, end: 2013 },
    ],
  },
  "Adriano": {
    birthYear: 1982,
    stints: [
      { club: "Flamengo", start: 2000, end: 2001 },
      { club: "Parma", start: 2002, end: 2004 },
      { club: "Inter Milan", start: 2004, end: 2009 },
      { club: "Flamengo", start: 2009, end: 2010 },
    ],
  },
  "Hernán Crespo": {
    birthYear: 1975,
    stints: [
      { club: "River Plate", start: 1993, end: 1996 },
      { club: "Parma", start: 1996, end: 2000 },
      { club: "Lazio", start: 2000, end: 2002 },
      { club: "Inter Milan", start: 2002, end: 2003 },
      { club: "Chelsea", start: 2003, end: 2008 },
      { club: "AC Milan", start: 2004, end: 2005 },
      { club: "Inter Milan", start: 2006, end: 2009 },
    ],
  },
  "Jaap Stam": {
    birthYear: 1972,
    stints: [
      { club: "PSV", start: 1996, end: 1998 },
      { club: "Manchester United", start: 1998, end: 2001 },
      { club: "Lazio", start: 2001, end: 2004 },
      { club: "AC Milan", start: 2004, end: 2006 },
      { club: "Ajax", start: 2006, end: 2007 },
    ],
  },
  "Roberto Ayala": {
    birthYear: 1973,
    stints: [
      { club: "River Plate", start: 1994, end: 1995 },
      { club: "Napoli", start: 1995, end: 1998 },
      { club: "AC Milan", start: 1998, end: 2000 },
      { club: "Valencia", start: 2000, end: 2007 },
      { club: "Real Zaragoza", start: 2007, end: 2010 },
    ],
  },
  "Walter Samuel": {
    birthYear: 1978,
    stints: [
      { club: "Boca Juniors", start: 1997, end: 2000 },
      { club: "AS Roma", start: 2000, end: 2004 },
      { club: "Real Madrid", start: 2004, end: 2005 },
      { club: "Inter Milan", start: 2005, end: 2014 },
      { club: "Basel", start: 2014, end: 2016 },
    ],
  },
  "Júlio César": {
    birthYear: 1979,
    stints: [
      { club: "Flamengo", start: 1997, end: 2005 },
      { club: "Inter Milan", start: 2005, end: 2012 },
      { club: "Queens Park Rangers", start: 2012, end: 2014 },
      { club: "Benfica", start: 2014, end: 2017 },
    ],
  },
  "Dida": {
    birthYear: 1973,
    stints: [
      { club: "Cruzeiro", start: 1994, end: 1998 },
      { club: "Corinthians", start: 1999, end: 2002 },
      { club: "AC Milan", start: 2000, end: 2010 },
    ],
  },
  "Antonio Di Natale": {
    birthYear: 1977,
    stints: [
      { club: "Empoli", start: 1999, end: 2004 },
      { club: "Udinese", start: 2004, end: 2016 },
    ],
  },
  "Roy Makaay": {
    birthYear: 1975,
    stints: [
      { club: "Vitesse", start: 1993, end: 1997 },
      { club: "Tenerife", start: 1997, end: 1999 },
      { club: "Deportivo La Coruña", start: 1999, end: 2003 },
      { club: "Bayern Munich", start: 2003, end: 2007 },
      { club: "Feyenoord", start: 2007, end: 2010 },
    ],
  },
  "Mário Jardel": {
    birthYear: 1973,
    stints: [
      { club: "Grêmio", start: 1995, end: 1996 },
      { club: "Porto", start: 1996, end: 2000 },
      { club: "Galatasaray", start: 2000, end: 2001 },
      { club: "Sporting CP", start: 2001, end: 2003 },
    ],
  },
  "Henrik Larsson": {
    birthYear: 1971,
    stints: [
      { club: "Feyenoord", start: 1993, end: 1997 },
      { club: "Celtic", start: 1997, end: 2004 },
      { club: "Barcelona", start: 2004, end: 2006 },
      { club: "Manchester United", start: 2007, end: 2007 },
    ],
  },

  // --- RETIRED 2010s STARS & 2025-2027 TRANSFERS ---
  "Raphaël Varane": {
    birthYear: 1993,
    stints: [
      { club: "Real Madrid", start: 2011, end: 2021 },
      { club: "Manchester United", start: 2021, end: 2024 },
      { club: "Como 1907", start: 2024, end: 2024 },
    ],
  },
  "Diego Godín": {
    birthYear: 1986,
    stints: [
      { club: "Villarreal", start: 2007, end: 2010 },
      { club: "Atlético Madrid", start: 2010, end: 2019 },
      { club: "Inter Milan", start: 2019, end: 2020 },
      { club: "Cagliari", start: 2020, end: 2022 },
      { club: "Vélez Sarsfield", start: 2022, end: 2023 },
    ],
  },
  "Giorgio Chiellini": {
    birthYear: 1984,
    stints: [
      { club: "Fiorentina", start: 2004, end: 2005 },
      { club: "Juventus", start: 2005, end: 2022 },
      { club: "LAFC", start: 2022, end: 2023 },
    ],
  },
  "Leonardo Bonucci": {
    birthYear: 1987,
    stints: [
      { club: "Juventus", start: 2010, end: 2017 },
      { club: "AC Milan", start: 2017, end: 2018 },
      { club: "Juventus", start: 2018, end: 2023 },
      { club: "Union Berlin", start: 2023, end: 2024 },
      { club: "Fenerbahçe", start: 2024, end: 2024 },
    ],
  },
  "Mats Hummels": {
    birthYear: 1988,
    stints: [
      { club: "Bayern Munich", start: 2007, end: 2008 },
      { club: "Borussia Dortmund", start: 2008, end: 2016 },
      { club: "Bayern Munich", start: 2016, end: 2019 },
      { club: "Borussia Dortmund", start: 2019, end: 2024 },
      { club: "AS Roma", start: 2024, end: 2025 },
    ],
  },
  "Jérôme Boateng": {
    birthYear: 1988,
    stints: [
      { club: "Hamburger SV", start: 2007, end: 2010 },
      { club: "Manchester City", start: 2010, end: 2011 },
      { club: "Bayern Munich", start: 2011, end: 2021 },
      { club: "Lyon", start: 2021, end: 2023 },
      { club: "Salernitana", start: 2024, end: 2024 },
    ],
  },
  "Javier Mascherano": {
    birthYear: 1984,
    stints: [
      { club: "River Plate", start: 2003, end: 2005 },
      { club: "Corinthians", start: 2005, end: 2006 },
      { club: "West Ham", start: 2006, end: 2007 },
      { club: "Liverpool", start: 2007, end: 2010 },
      { club: "Barcelona", start: 2010, end: 2018 },
      { club: "Estudiantes", start: 2019, end: 2020 },
    ],
  },
  "Wesley Sneijder": {
    birthYear: 1984,
    stints: [
      { club: "Ajax", start: 2002, end: 2007 },
      { club: "Real Madrid", start: 2007, end: 2009 },
      { club: "Inter Milan", start: 2009, end: 2013 },
      { club: "Galatasaray", start: 2013, end: 2017 },
      { club: "Nice", start: 2017, end: 2018 },
    ],
  },
  "Gonzalo Higuaín": {
    birthYear: 1987,
    stints: [
      { club: "River Plate", start: 2005, end: 2006 },
      { club: "Real Madrid", start: 2007, end: 2013 },
      { club: "Napoli", start: 2013, end: 2016 },
      { club: "Juventus", start: 2016, end: 2020 },
      { club: "AC Milan", start: 2018, end: 2019 },
      { club: "Chelsea", start: 2019, end: 2019 },
      { club: "Inter Miami", start: 2020, end: 2022 },
    ],
  },
  "Cesc Fàbregas": {
    birthYear: 1987,
    stints: [
      { club: "Arsenal", start: 2003, end: 2011 },
      { club: "Barcelona", start: 2011, end: 2014 },
      { club: "Chelsea", start: 2014, end: 2019 },
      { club: "Monaco", start: 2019, end: 2022 },
      { club: "Como 1907", start: 2022, end: 2023 },
    ],
  },
  "Juan Mata": {
    birthYear: 1988,
    stints: [
      { club: "Valencia", start: 2007, end: 2011 },
      { club: "Chelsea", start: 2011, end: 2014 },
      { club: "Manchester United", start: 2014, end: 2022 },
      { club: "Galatasaray", start: 2022, end: 2023 },
    ],
  },
  "Mesut Özil": {
    birthYear: 1988,
    stints: [
      { club: "Schalke 04", start: 2006, end: 2008 },
      { club: "Werder Bremen", start: 2008, end: 2010 },
      { club: "Real Madrid", start: 2010, end: 2013 },
      { club: "Arsenal", start: 2013, end: 2021 },
      { club: "Fenerbahçe", start: 2021, end: 2022 },
      { club: "İstanbul Başakşehir", start: 2022, end: 2023 },
    ],
  },
  "Ivan Rakitić": {
    birthYear: 1988,
    stints: [
      { club: "Schalke 04", start: 2007, end: 2011 },
      { club: "Sevilla", start: 2011, end: 2014 },
      { club: "Barcelona", start: 2014, end: 2020 },
      { club: "Sevilla", start: 2020, end: 2024 },
    ],
  },
  "Jordi Alba": {
    birthYear: 1989,
    stints: [
      { club: "Valencia", start: 2009, end: 2012 },
      { club: "Barcelona", start: 2012, end: 2023 },
      { club: "Inter Miami", start: 2023, end: 2027 },
    ],
  },
  "Romelu Lukaku": {
    birthYear: 1993,
    stints: [
      { club: "Chelsea", start: 2011, end: 2014 },
      { club: "Everton", start: 2013, end: 2017 },
      { club: "Manchester United", start: 2017, end: 2019 },
      { club: "Inter Milan", start: 2019, end: 2021 },
      { club: "Chelsea", start: 2021, end: 2022 },
      { club: "Inter Milan", start: 2022, end: 2023 },
      { club: "AS Roma", start: 2023, end: 2024 },
      { club: "Napoli", start: 2024, end: 2027 },
    ],
  },
  "Kyle Walker": {
    birthYear: 1990,
    stints: [
      { club: "Tottenham", start: 2009, end: 2017 },
      { club: "Manchester City", start: 2017, end: 2025 },
      { club: "AC Milan", start: 2025, end: 2025 },
      { club: "Burnley", start: 2025, end: 2027 },
    ],
  },
  "João Cancelo": {
    birthYear: 1994,
    stints: [
      { club: "Valencia", start: 2014, end: 2018 },
      { club: "Juventus", start: 2018, end: 2019 },
      { club: "Manchester City", start: 2019, end: 2023 },
      { club: "Bayern Munich", start: 2023, end: 2023 },
      { club: "Barcelona", start: 2023, end: 2024 },
      { club: "Al-Hilal", start: 2024, end: 2027 },
    ],
  },
  "Ederson": {
    birthYear: 1993,
    stints: [
      { club: "Benfica", start: 2015, end: 2017 },
      { club: "Manchester City", start: 2017, end: 2025 },
      { club: "Fenerbahçe", start: 2025, end: 2027 },
    ],
  },
  "Raheem Sterling": {
    birthYear: 1994,
    stints: [
      { club: "Liverpool", start: 2012, end: 2015 },
      { club: "Manchester City", start: 2015, end: 2022 },
      { club: "Chelsea", start: 2022, end: 2024 },
      { club: "Arsenal", start: 2024, end: 2025 },
      { club: "Chelsea", start: 2025, end: 2027 },
    ],
  },
  "Christian Eriksen": {
    birthYear: 1992,
    stints: [
      { club: "Ajax", start: 2010, end: 2013 },
      { club: "Tottenham", start: 2013, end: 2020 },
      { club: "Inter Milan", start: 2020, end: 2021 },
      { club: "Brentford", start: 2022, end: 2022 },
      { club: "Manchester United", start: 2022, end: 2025 },
      { club: "Wolfsburg", start: 2025, end: 2027 },
    ],
  },
  "Mario Götze": {
    birthYear: 1992,
    stints: [
      { club: "Borussia Dortmund", start: 2009, end: 2013 },
      { club: "Bayern Munich", start: 2013, end: 2016 },
      { club: "Borussia Dortmund", start: 2016, end: 2020 },
      { club: "PSV", start: 2020, end: 2022 },
      { club: "Eintracht Frankfurt", start: 2022, end: 2027 },
    ],
  },
  "Hugo Lloris": {
    birthYear: 1986,
    stints: [
      { club: "Nice", start: 2005, end: 2008 },
      { club: "Lyon", start: 2008, end: 2012 },
      { club: "Tottenham", start: 2012, end: 2023 },
      { club: "LAFC", start: 2024, end: 2027 },
    ],
  },
  "Keylor Navas": {
    birthYear: 1986,
    stints: [
      { club: "Levante", start: 2011, end: 2014 },
      { club: "Real Madrid", start: 2014, end: 2019 },
      { club: "PSG", start: 2019, end: 2024 },
      { club: "Newell's Old Boys", start: 2025, end: 2027 },
    ],
  },
  "Isco": {
    birthYear: 1992,
    stints: [
      { club: "Málaga", start: 2011, end: 2013 },
      { club: "Real Madrid", start: 2013, end: 2022 },
      { club: "Sevilla", start: 2022, end: 2022 },
      { club: "Real Betis", start: 2023, end: 2027 },
    ],
  },
  "Xavi Simons": {
    birthYear: 2003,
    stints: [
      { club: "PSV", start: 2022, end: 2023 },
      { club: "RB Leipzig", start: 2023, end: 2025 },
      { club: "Tottenham", start: 2025, end: 2027 },
    ],
  },
  "Alejandro Garnacho": {
    birthYear: 2004,
    stints: [
      { club: "Manchester United", start: 2022, end: 2025 },
      { club: "Chelsea", start: 2025, end: 2027 },
    ],
  },
  "Alexander Isak": {
    birthYear: 1999,
    stints: [
      { club: "Borussia Dortmund", start: 2017, end: 2019 },
      { club: "Real Sociedad", start: 2019, end: 2022 },
      { club: "Newcastle", start: 2022, end: 2025 },
      { club: "Liverpool", start: 2025, end: 2027 },
    ],
  },
  "Gianluigi Donnarumma": {
    birthYear: 1999,
    stints: [
      { club: "AC Milan", start: 2015, end: 2021 },
      { club: "PSG", start: 2021, end: 2025 },
      { club: "Manchester City", start: 2025, end: 2027 },
    ],
  },
  "Bryan Mbeumo": {
    birthYear: 1999,
    stints: [
      { club: "Brentford", start: 2019, end: 2025 },
      { club: "Manchester United", start: 2025, end: 2027 },
    ],
  },
  "Eberechi Eze": {
    birthYear: 1998,
    stints: [
      { club: "Queens Park Rangers", start: 2016, end: 2020 },
      { club: "Crystal Palace", start: 2020, end: 2025 },
      { club: "Arsenal", start: 2025, end: 2027 },
    ],
  },
  "Hugo Ekitike": {
    birthYear: 2002,
    stints: [
      { club: "Reims", start: 2020, end: 2022 },
      { club: "PSG", start: 2022, end: 2024 },
      { club: "Eintracht Frankfurt", start: 2024, end: 2025 },
      { club: "Liverpool", start: 2025, end: 2027 },
    ],
  },
  "Benjamin Šeško": {
    birthYear: 2003,
    stints: [
      { club: "Red Bull Salzburg", start: 2021, end: 2023 },
      { club: "RB Leipzig", start: 2023, end: 2025 },
      { club: "Manchester United", start: 2025, end: 2027 },
    ],
  },
  "Piero Hincapié": {
    birthYear: 2002,
    stints: [
      { club: "Bayer Leverkusen", start: 2021, end: 2025 },
      { club: "Arsenal", start: 2025, end: 2027 },
    ],
  },
  "Lucas Chevalier": {
    birthYear: 2001,
    stints: [
      { club: "Lille", start: 2021, end: 2025 },
      { club: "PSG", start: 2025, end: 2027 },
    ],
  },
  "Dávid Hancko": {
    birthYear: 1997,
    stints: [
      { club: "Feyenoord", start: 2022, end: 2025 },
      { club: "Atlético Madrid", start: 2025, end: 2027 },
    ],
  },
  "Nick Woltemade": {
    birthYear: 2002,
    stints: [
      { club: "Werder Bremen", start: 2020, end: 2024 },
      { club: "VfB Stuttgart", start: 2024, end: 2025 },
      { club: "Newcastle", start: 2025, end: 2027 },
    ],
  },
  "Matteo Retegui": {
    birthYear: 1999,
    stints: [
      { club: "Genoa", start: 2023, end: 2024 },
      { club: "Atalanta", start: 2024, end: 2025 },
      { club: "Al-Qadsiah", start: 2025, end: 2027 },
    ],
  },
  "Luis Díaz": {
    birthYear: 1997,
    stints: [
      { club: "Porto", start: 2019, end: 2022 },
      { club: "Liverpool", start: 2022, end: 2025 },
      { club: "Bayern Munich", start: 2025, end: 2027 },
    ],
  },
  "Marcus Rashford": {
    birthYear: 1997,
    stints: [
      { club: "Manchester United", start: 2015, end: 2025 },
      { club: "Aston Villa", start: 2025, end: 2025 },
      { club: "Barcelona", start: 2025, end: 2027 },
    ],
  },
  "Jonathan Tah": {
    birthYear: 1996,
    stints: [
      { club: "Hamburger SV", start: 2013, end: 2015 },
      { club: "Bayer Leverkusen", start: 2015, end: 2025 },
      { club: "Bayern Munich", start: 2025, end: 2027 },
    ],
  },
  "João Pedro": {
    birthYear: 2001,
    stints: [
      { club: "Watford", start: 2020, end: 2023 },
      { club: "Brighton", start: 2023, end: 2025 },
      { club: "Chelsea", start: 2025, end: 2027 },
    ],
  },
  "Mohammed Kudus": {
    birthYear: 2000,
    stints: [
      { club: "Ajax", start: 2020, end: 2023 },
      { club: "West Ham", start: 2023, end: 2025 },
      { club: "Tottenham", start: 2025, end: 2027 },
    ],
  },
  "João Palhinha": {
    birthYear: 1995,
    stints: [
      { club: "Sporting CP", start: 2020, end: 2022 },
      { club: "Fulham", start: 2022, end: 2024 },
      { club: "Bayern Munich", start: 2024, end: 2025 },
      { club: "Tottenham", start: 2025, end: 2027 },
    ],
  },
  "Anthony Elanga": {
    birthYear: 2002,
    stints: [
      { club: "Manchester United", start: 2021, end: 2023 },
      { club: "Nottingham Forest", start: 2023, end: 2025 },
      { club: "Newcastle", start: 2025, end: 2027 },
    ],
  },
  "Yoane Wissa": {
    birthYear: 1996,
    stints: [
      { club: "Lorient", start: 2018, end: 2021 },
      { club: "Brentford", start: 2021, end: 2025 },
      { club: "Newcastle", start: 2025, end: 2027 },
    ],
  },
  "Noni Madueke": {
    birthYear: 2002,
    stints: [
      { club: "PSV", start: 2019, end: 2023 },
      { club: "Chelsea", start: 2023, end: 2025 },
      { club: "Arsenal", start: 2025, end: 2027 },
    ],
  },
  "Illia Zabarnyi": {
    birthYear: 2002,
    stints: [
      { club: "Dynamo Kyiv", start: 2020, end: 2023 },
      { club: "Bournemouth", start: 2023, end: 2025 },
      { club: "PSG", start: 2025, end: 2027 },
    ],
  },

  // --- ALL-HISTORY LEGENDS (1950s - 2010s) ---
  "Alfredo Di Stéfano": {
    birthYear: 1926,
    stints: [
      { club: "River Plate", start: 1945, end: 1949 },
      { club: "Millonarios", start: 1949, end: 1953 },
      { club: "Real Madrid", start: 1953, end: 1964 },
      { club: "Espanyol", start: 1964, end: 1966 },
    ],
  },
  "Ferenc Puskás": {
    birthYear: 1927,
    stints: [
      { club: "Real Madrid", start: 1958, end: 1966 },
    ],
  },
  "Eusébio": {
    birthYear: 1942,
    stints: [
      { club: "Benfica", start: 1960, end: 1975 },
    ],
  },
  "George Best": {
    birthYear: 1946,
    stints: [
      { club: "Manchester United", start: 1963, end: 1974 },
      { club: "Fulham", start: 1976, end: 1977 },
    ],
  },
  "Bobby Charlton": {
    birthYear: 1937,
    stints: [
      { club: "Manchester United", start: 1956, end: 1973 },
      { club: "Preston North End", start: 1974, end: 1975 },
    ],
  },
  "Bobby Moore": {
    birthYear: 1941,
    stints: [
      { club: "West Ham", start: 1958, end: 1974 },
      { club: "Fulham", start: 1974, end: 1977 },
    ],
  },
  "Gordon Banks": {
    birthYear: 1937,
    stints: [
      { club: "Leicester City", start: 1959, end: 1967 },
      { club: "Stoke City", start: 1967, end: 1972 },
    ],
  },
  "Jimmy Greaves": {
    birthYear: 1940,
    stints: [
      { club: "Chelsea", start: 1957, end: 1961 },
      { club: "AC Milan", start: 1961, end: 1961 },
      { club: "Tottenham", start: 1961, end: 1970 },
      { club: "West Ham", start: 1970, end: 1971 },
    ],
  },
  "Denis Law": {
    birthYear: 1940,
    stints: [
      { club: "Manchester City", start: 1960, end: 1961 },
      { club: "Torino", start: 1961, end: 1962 },
      { club: "Manchester United", start: 1962, end: 1973 },
      { club: "Manchester City", start: 1973, end: 1974 },
    ],
  },
  "Paco Gento": {
    birthYear: 1933,
    stints: [
      { club: "Racing Santander", start: 1952, end: 1953 },
      { club: "Real Madrid", start: 1953, end: 1971 },
    ],
  },
  "Raymond Kopa": {
    birthYear: 1931,
    stints: [
      { club: "Reims", start: 1951, end: 1956 },
      { club: "Real Madrid", start: 1956, end: 1959 },
      { club: "Reims", start: 1959, end: 1967 },
    ],
  },
  "Luis Suárez Miramontes": {
    birthYear: 1935,
    stints: [
      { club: "Deportivo La Coruña", start: 1953, end: 1954 },
      { club: "Barcelona", start: 1955, end: 1961 },
      { club: "Inter Milan", start: 1961, end: 1970 },
      { club: "Sampdoria", start: 1970, end: 1973 },
    ],
  },
  "Giacinto Facchetti": {
    birthYear: 1942,
    stints: [
      { club: "Inter Milan", start: 1960, end: 1978 },
    ],
  },
  "Sandro Mazzola": {
    birthYear: 1942,
    stints: [
      { club: "Inter Milan", start: 1960, end: 1977 },
    ],
  },
  "Gianni Rivera": {
    birthYear: 1943,
    stints: [
      { club: "AC Milan", start: 1960, end: 1979 },
    ],
  },
  "Gigi Riva": {
    birthYear: 1944,
    stints: [
      { club: "Cagliari", start: 1963, end: 1976 },
    ],
  },
  "Didi": {
    birthYear: 1928,
    stints: [
      { club: "Fluminense", start: 1949, end: 1956 },
      { club: "Botafogo", start: 1956, end: 1959 },
      { club: "Real Madrid", start: 1959, end: 1960 },
      { club: "Botafogo", start: 1960, end: 1962 },
    ],
  },
  "Nílton Santos": {
    birthYear: 1925,
    stints: [
      { club: "Botafogo", start: 1948, end: 1964 },
    ],
  },
  "Djalma Santos": {
    birthYear: 1929,
    stints: [
      { club: "Palmeiras", start: 1959, end: 1968 },
    ],
  },
  "Jairzinho": {
    birthYear: 1944,
    stints: [
      { club: "Botafogo", start: 1959, end: 1974 },
      { club: "Marseille", start: 1974, end: 1975 },
      { club: "Cruzeiro", start: 1976, end: 1976 },
    ],
  },
  "Roberto Rivellino": {
    birthYear: 1946,
    stints: [
      { club: "Corinthians", start: 1965, end: 1974 },
      { club: "Fluminense", start: 1975, end: 1978 },
      { club: "Al-Hilal", start: 1978, end: 1981 },
    ],
  },
  "Carlos Alberto Torres": {
    birthYear: 1944,
    stints: [
      { club: "Fluminense", start: 1963, end: 1966 },
      { club: "Santos", start: 1966, end: 1974 },
      { club: "Fluminense", start: 1974, end: 1977 },
      { club: "Flamengo", start: 1977, end: 1977 },
      { club: "New York Cosmos", start: 1977, end: 1980 },
    ],
  },
  "Tostão": {
    birthYear: 1947,
    stints: [
      { club: "Cruzeiro", start: 1963, end: 1972 },
      { club: "Vasco da Gama", start: 1972, end: 1973 },
    ],
  },
  "Johan Neeskens": {
    birthYear: 1951,
    stints: [
      { club: "Ajax", start: 1970, end: 1974 },
      { club: "Barcelona", start: 1974, end: 1979 },
      { club: "New York Cosmos", start: 1979, end: 1984 },
    ],
  },
  "Ruud Krol": {
    birthYear: 1949,
    stints: [
      { club: "Ajax", start: 1968, end: 1980 },
      { club: "Napoli", start: 1980, end: 1984 },
    ],
  },
  "Rob Rensenbrink": {
    birthYear: 1947,
    stints: [
      { club: "Club Brugge", start: 1969, end: 1971 },
      { club: "Anderlecht", start: 1971, end: 1980 },
    ],
  },
  "Paul Breitner": {
    birthYear: 1951,
    stints: [
      { club: "Bayern Munich", start: 1970, end: 1974 },
      { club: "Real Madrid", start: 1974, end: 1977 },
      { club: "Bayern Munich", start: 1978, end: 1983 },
    ],
  },
  "Sepp Maier": {
    birthYear: 1944,
    stints: [
      { club: "Bayern Munich", start: 1962, end: 1980 },
    ],
  },
  "Berti Vogts": {
    birthYear: 1946,
    stints: [
      { club: "Borussia Mönchengladbach", start: 1965, end: 1979 },
    ],
  },
  "Günter Netzer": {
    birthYear: 1944,
    stints: [
      { club: "Borussia Mönchengladbach", start: 1963, end: 1973 },
      { club: "Real Madrid", start: 1973, end: 1976 },
    ],
  },
  "Karl-Heinz Rummenigge": {
    birthYear: 1955,
    stints: [
      { club: "Bayern Munich", start: 1974, end: 1984 },
      { club: "Inter Milan", start: 1984, end: 1987 },
    ],
  },
  "Kenny Dalglish": {
    birthYear: 1951,
    stints: [
      { club: "Celtic", start: 1969, end: 1977 },
      { club: "Liverpool", start: 1977, end: 1990 },
    ],
  },
  "Kevin Keegan": {
    birthYear: 1951,
    stints: [
      { club: "Liverpool", start: 1971, end: 1977 },
      { club: "Hamburger SV", start: 1977, end: 1980 },
      { club: "Southampton", start: 1980, end: 1982 },
      { club: "Newcastle", start: 1982, end: 1984 },
    ],
  },
  "Ian Rush": {
    birthYear: 1961,
    stints: [
      { club: "Liverpool", start: 1980, end: 1987 },
      { club: "Juventus", start: 1987, end: 1988 },
      { club: "Liverpool", start: 1988, end: 1996 },
      { club: "Leeds United", start: 1996, end: 1997 },
    ],
  },
  "Graeme Souness": {
    birthYear: 1953,
    stints: [
      { club: "Middlesbrough", start: 1972, end: 1978 },
      { club: "Liverpool", start: 1978, end: 1984 },
      { club: "Sampdoria", start: 1984, end: 1986 },
      { club: "Rangers", start: 1986, end: 1991 },
    ],
  },
  "John Barnes": {
    birthYear: 1963,
    stints: [
      { club: "Watford", start: 1981, end: 1987 },
      { club: "Liverpool", start: 1987, end: 1997 },
      { club: "Newcastle", start: 1997, end: 1999 },
    ],
  },
  "Gary Lineker": {
    birthYear: 1960,
    stints: [
      { club: "Leicester City", start: 1978, end: 1985 },
      { club: "Everton", start: 1985, end: 1986 },
      { club: "Barcelona", start: 1986, end: 1989 },
      { club: "Tottenham", start: 1989, end: 1992 },
    ],
  },
  "Michel Platini": {
    birthYear: 1955,
    stints: [
      { club: "Nancy", start: 1972, end: 1979 },
      { club: "Saint-Étienne", start: 1979, end: 1982 },
      { club: "Juventus", start: 1982, end: 1987 },
    ],
  },
  "Eric Cantona": {
    birthYear: 1966,
    stints: [
      { club: "Auxerre", start: 1983, end: 1988 },
      { club: "Marseille", start: 1988, end: 1991 },
      { club: "Leeds United", start: 1992, end: 1992 },
      { club: "Manchester United", start: 1992, end: 1997 },
    ],
  },
  "Jean-Pierre Papin": {
    birthYear: 1963,
    stints: [
      { club: "Club Brugge", start: 1985, end: 1986 },
      { club: "Marseille", start: 1986, end: 1992 },
      { club: "AC Milan", start: 1992, end: 1994 },
      { club: "Bayern Munich", start: 1994, end: 1996 },
      { club: "Bordeaux", start: 1996, end: 1998 },
    ],
  },
  "Zico": {
    birthYear: 1953,
    stints: [
      { club: "Flamengo", start: 1971, end: 1983 },
      { club: "Udinese", start: 1983, end: 1985 },
      { club: "Flamengo", start: 1985, end: 1989 },
    ],
  },
  "Sócrates": {
    birthYear: 1954,
    stints: [
      { club: "Corinthians", start: 1978, end: 1984 },
      { club: "Fiorentina", start: 1984, end: 1985 },
      { club: "Flamengo", start: 1986, end: 1987 },
    ],
  },
  "Paulo Roberto Falcão": {
    birthYear: 1953,
    stints: [
      { club: "Internacional", start: 1973, end: 1980 },
      { club: "AS Roma", start: 1980, end: 1985 },
      { club: "São Paulo", start: 1985, end: 1986 },
    ],
  },
  "Careca": {
    birthYear: 1960,
    stints: [
      { club: "São Paulo", start: 1983, end: 1987 },
      { club: "Napoli", start: 1987, end: 1993 },
    ],
  },
  "Roberto Baggio": {
    birthYear: 1967,
    stints: [
      { club: "Fiorentina", start: 1985, end: 1990 },
      { club: "Juventus", start: 1990, end: 1995 },
      { club: "AC Milan", start: 1995, end: 1997 },
      { club: "Bologna", start: 1997, end: 1998 },
      { club: "Inter Milan", start: 1998, end: 2000 },
      { club: "Brescia", start: 2000, end: 2004 },
    ],
  },
  "Dino Zoff": {
    birthYear: 1942,
    stints: [
      { club: "Udinese", start: 1961, end: 1963 },
      { club: "Napoli", start: 1967, end: 1972 },
      { club: "Juventus", start: 1972, end: 1983 },
    ],
  },
  "Gaetano Scirea": {
    birthYear: 1953,
    stints: [
      { club: "Atalanta", start: 1972, end: 1974 },
      { club: "Juventus", start: 1974, end: 1988 },
    ],
  },
  "Marco Tardelli": {
    birthYear: 1954,
    stints: [
      { club: "Como 1907", start: 1974, end: 1975 },
      { club: "Juventus", start: 1975, end: 1985 },
      { club: "Inter Milan", start: 1985, end: 1987 },
    ],
  },
  "Paolo Rossi": {
    birthYear: 1956,
    stints: [
      { club: "Juventus", start: 1981, end: 1985 },
      { club: "AC Milan", start: 1985, end: 1986 },
      { club: "Hellas Verona", start: 1986, end: 1987 },
    ],
  },
  "Giuseppe Bergomi": {
    birthYear: 1963,
    stints: [
      { club: "Inter Milan", start: 1979, end: 1999 },
    ],
  },
  "Walter Zenga": {
    birthYear: 1960,
    stints: [
      { club: "Inter Milan", start: 1982, end: 1994 },
      { club: "Sampdoria", start: 1994, end: 1996 },
    ],
  },
  "Gianluca Vialli": {
    birthYear: 1964,
    stints: [
      { club: "Cremonese", start: 1980, end: 1984 },
      { club: "Sampdoria", start: 1984, end: 1992 },
      { club: "Juventus", start: 1992, end: 1996 },
      { club: "Chelsea", start: 1996, end: 1999 },
    ],
  },
  "Roberto Mancini": {
    birthYear: 1964,
    stints: [
      { club: "Bologna", start: 1981, end: 1982 },
      { club: "Sampdoria", start: 1982, end: 1997 },
      { club: "Lazio", start: 1997, end: 2000 },
    ],
  },
  "Daniel Passarella": {
    birthYear: 1953,
    stints: [
      { club: "River Plate", start: 1974, end: 1982 },
      { club: "Fiorentina", start: 1982, end: 1986 },
      { club: "Inter Milan", start: 1986, end: 1988 },
      { club: "River Plate", start: 1988, end: 1989 },
    ],
  },
  "Mario Kempes": {
    birthYear: 1954,
    stints: [
      { club: "Rosario Central", start: 1974, end: 1976 },
      { club: "Valencia", start: 1976, end: 1981 },
      { club: "River Plate", start: 1981, end: 1982 },
      { club: "Valencia", start: 1982, end: 1984 },
    ],
  },
  "Hugo Sánchez": {
    birthYear: 1958,
    stints: [
      { club: "UNAM Pumas", start: 1976, end: 1981 },
      { club: "Atlético Madrid", start: 1981, end: 1985 },
      { club: "Real Madrid", start: 1985, end: 1992 },
      { club: "Club América", start: 1992, end: 1993 },
      { club: "Rayo Vallecano", start: 1993, end: 1994 },
    ],
  },
  "Rudi Völler": {
    birthYear: 1960,
    stints: [
      { club: "Werder Bremen", start: 1982, end: 1987 },
      { club: "AS Roma", start: 1987, end: 1992 },
      { club: "Marseille", start: 1992, end: 1994 },
      { club: "Bayer Leverkusen", start: 1994, end: 1996 },
    ],
  },
  "Jürgen Klinsmann": {
    birthYear: 1964,
    stints: [
      { club: "VfB Stuttgart", start: 1984, end: 1989 },
      { club: "Inter Milan", start: 1989, end: 1992 },
      { club: "Monaco", start: 1992, end: 1994 },
      { club: "Tottenham", start: 1994, end: 1995 },
      { club: "Bayern Munich", start: 1995, end: 1997 },
      { club: "Tottenham", start: 1998, end: 1998 },
    ],
  },
  "Andreas Brehme": {
    birthYear: 1960,
    stints: [
      { club: "1. FC Kaiserslautern", start: 1981, end: 1986 },
      { club: "Bayern Munich", start: 1986, end: 1988 },
      { club: "Inter Milan", start: 1988, end: 1992 },
      { club: "1. FC Kaiserslautern", start: 1993, end: 1998 },
    ],
  },
  "Jürgen Kohler": {
    birthYear: 1965,
    stints: [
      { club: "1. FC Köln", start: 1987, end: 1989 },
      { club: "Bayern Munich", start: 1989, end: 1991 },
      { club: "Juventus", start: 1991, end: 1995 },
      { club: "Borussia Dortmund", start: 1995, end: 2002 },
    ],
  },
  "Matthias Sammer": {
    birthYear: 1967,
    stints: [
      { club: "VfB Stuttgart", start: 1990, end: 1992 },
      { club: "Inter Milan", start: 1992, end: 1993 },
      { club: "Borussia Dortmund", start: 1993, end: 1998 },
    ],
  },
  "Ronald Koeman": {
    birthYear: 1963,
    stints: [
      { club: "Ajax", start: 1983, end: 1986 },
      { club: "PSV", start: 1986, end: 1989 },
      { club: "Barcelona", start: 1989, end: 1995 },
      { club: "Feyenoord", start: 1995, end: 1997 },
    ],
  },
  "Dejan Savićević": {
    birthYear: 1966,
    stints: [
      { club: "Red Star Belgrade", start: 1988, end: 1992 },
      { club: "AC Milan", start: 1992, end: 1998 },
    ],
  },
  "Zvonimir Boban": {
    birthYear: 1968,
    stints: [
      { club: "Dinamo Zagreb", start: 1985, end: 1991 },
      { club: "AC Milan", start: 1991, end: 2001 },
    ],
  },
  "Marcel Desailly": {
    birthYear: 1968,
    stints: [
      { club: "Nantes", start: 1986, end: 1992 },
      { club: "Marseille", start: 1992, end: 1993 },
      { club: "AC Milan", start: 1993, end: 1998 },
      { club: "Chelsea", start: 1998, end: 2004 },
    ],
  },
  "Lilian Thuram": {
    birthYear: 1972,
    stints: [
      { club: "Monaco", start: 1991, end: 1996 },
      { club: "Parma", start: 1996, end: 2001 },
      { club: "Juventus", start: 2001, end: 2006 },
      { club: "Barcelona", start: 2006, end: 2008 },
    ],
  },
  "Christian Vieri": {
    birthYear: 1973,
    stints: [
      { club: "Juventus", start: 1996, end: 1997 },
      { club: "Atlético Madrid", start: 1997, end: 1998 },
      { club: "Lazio", start: 1998, end: 1999 },
      { club: "Inter Milan", start: 1999, end: 2005 },
      { club: "AC Milan", start: 2005, end: 2006 },
    ],
  },
  "Gianfranco Zola": {
    birthYear: 1966,
    stints: [
      { club: "Napoli", start: 1989, end: 1993 },
      { club: "Parma", start: 1993, end: 1996 },
      { club: "Chelsea", start: 1996, end: 2003 },
      { club: "Cagliari", start: 2003, end: 2005 },
    ],
  },
  "Luca Toni": {
    birthYear: 1977,
    stints: [
      { club: "Palermo", start: 2003, end: 2005 },
      { club: "Fiorentina", start: 2005, end: 2007 },
      { club: "Bayern Munich", start: 2007, end: 2010 },
      { club: "AS Roma", start: 2010, end: 2010 },
      { club: "Juventus", start: 2011, end: 2012 },
      { club: "Hellas Verona", start: 2013, end: 2016 },
    ],
  },
  "Daniele De Rossi": {
    birthYear: 1983,
    stints: [
      { club: "AS Roma", start: 2001, end: 2019 },
      { club: "Boca Juniors", start: 2019, end: 2020 },
    ],
  },
  "Diego Milito": {
    birthYear: 1979,
    stints: [
      { club: "Racing Club", start: 1999, end: 2003 },
      { club: "Genoa", start: 2004, end: 2005 },
      { club: "Real Zaragoza", start: 2005, end: 2008 },
      { club: "Genoa", start: 2008, end: 2009 },
      { club: "Inter Milan", start: 2009, end: 2014 },
      { club: "Racing Club", start: 2014, end: 2016 },
    ],
  },
  "Esteban Cambiasso": {
    birthYear: 1980,
    stints: [
      { club: "Independiente", start: 1998, end: 2001 },
      { club: "River Plate", start: 2001, end: 2002 },
      { club: "Real Madrid", start: 2002, end: 2004 },
      { club: "Inter Milan", start: 2004, end: 2014 },
      { club: "Leicester City", start: 2014, end: 2015 },
    ],
  },
  "Maicon": {
    birthYear: 1981,
    stints: [
      { club: "Cruzeiro", start: 2001, end: 2004 },
      { club: "Monaco", start: 2004, end: 2006 },
      { club: "Inter Milan", start: 2006, end: 2012 },
      { club: "Manchester City", start: 2012, end: 2013 },
      { club: "AS Roma", start: 2013, end: 2016 },
    ],
  },
  "Fernando Redondo": {
    birthYear: 1969,
    stints: [
      { club: "Tenerife", start: 1990, end: 1994 },
      { club: "Real Madrid", start: 1994, end: 2000 },
      { club: "AC Milan", start: 2000, end: 2004 },
    ],
  },
  "Fernando Hierro": {
    birthYear: 1968,
    stints: [
      { club: "Real Valladolid", start: 1987, end: 1989 },
      { club: "Real Madrid", start: 1989, end: 2003 },
      { club: "Bolton Wanderers", start: 2004, end: 2005 },
    ],
  },
  "Deco": {
    birthYear: 1977,
    stints: [
      { club: "Porto", start: 1999, end: 2004 },
      { club: "Barcelona", start: 2004, end: 2008 },
      { club: "Chelsea", start: 2008, end: 2010 },
      { club: "Fluminense", start: 2010, end: 2013 },
    ],
  },
  "Patrick Kluivert": {
    birthYear: 1976,
    stints: [
      { club: "Ajax", start: 1994, end: 1997 },
      { club: "AC Milan", start: 1997, end: 1998 },
      { club: "Barcelona", start: 1998, end: 2004 },
      { club: "Newcastle", start: 2004, end: 2005 },
      { club: "Valencia", start: 2005, end: 2006 },
      { club: "PSV", start: 2006, end: 2007 },
    ],
  },
  "Marc Overmars": {
    birthYear: 1973,
    stints: [
      { club: "Ajax", start: 1992, end: 1997 },
      { club: "Arsenal", start: 1997, end: 2000 },
      { club: "Barcelona", start: 2000, end: 2004 },
    ],
  },
  "Edwin van der Sar": {
    birthYear: 1970,
    stints: [
      { club: "Ajax", start: 1990, end: 1999 },
      { club: "Juventus", start: 1999, end: 2001 },
      { club: "Fulham", start: 2001, end: 2005 },
      { club: "Manchester United", start: 2005, end: 2011 },
    ],
  },
  "Ruud van Nistelrooy": {
    birthYear: 1976,
    stints: [
      { club: "PSV", start: 1998, end: 2001 },
      { club: "Manchester United", start: 2001, end: 2006 },
      { club: "Real Madrid", start: 2006, end: 2010 },
      { club: "Hamburger SV", start: 2010, end: 2011 },
      { club: "Málaga", start: 2011, end: 2012 },
    ],
  },
  "Robin van Persie": {
    birthYear: 1983,
    stints: [
      { club: "Feyenoord", start: 2001, end: 2004 },
      { club: "Arsenal", start: 2004, end: 2012 },
      { club: "Manchester United", start: 2012, end: 2015 },
      { club: "Fenerbahçe", start: 2015, end: 2018 },
      { club: "Feyenoord", start: 2018, end: 2019 },
    ],
  },
  "Patrice Evra": {
    birthYear: 1981,
    stints: [
      { club: "Monaco", start: 2002, end: 2006 },
      { club: "Manchester United", start: 2006, end: 2014 },
      { club: "Juventus", start: 2014, end: 2017 },
      { club: "Marseille", start: 2017, end: 2017 },
    ],
  },
  "Sol Campbell": {
    birthYear: 1974,
    stints: [
      { club: "Tottenham", start: 1992, end: 2001 },
      { club: "Arsenal", start: 2001, end: 2006 },
      { club: "Portsmouth", start: 2006, end: 2009 },
    ],
  },
  "Santi Cazorla": {
    birthYear: 1984,
    stints: [
      { club: "Villarreal", start: 2003, end: 2011 },
      { club: "Málaga", start: 2011, end: 2012 },
      { club: "Arsenal", start: 2012, end: 2018 },
      { club: "Villarreal", start: 2018, end: 2020 },
      { club: "Al Sadd", start: 2020, end: 2023 },
      { club: "Real Oviedo", start: 2023, end: 2027 },
    ],
  },
  "Alexis Sánchez": {
    birthYear: 1988,
    stints: [
      { club: "Udinese", start: 2008, end: 2011 },
      { club: "Barcelona", start: 2011, end: 2014 },
      { club: "Arsenal", start: 2014, end: 2018 },
      { club: "Manchester United", start: 2018, end: 2019 },
      { club: "Inter Milan", start: 2019, end: 2022 },
      { club: "Marseille", start: 2022, end: 2023 },
      { club: "Inter Milan", start: 2023, end: 2024 },
      { club: "Udinese", start: 2024, end: 2027 },
    ],
  },
  "Michael Essien": {
    birthYear: 1982,
    stints: [
      { club: "Lyon", start: 2003, end: 2005 },
      { club: "Chelsea", start: 2005, end: 2014 },
      { club: "Real Madrid", start: 2012, end: 2013 },
      { club: "AC Milan", start: 2014, end: 2015 },
    ],
  },
  "Ricardo Carvalho": {
    birthYear: 1978,
    stints: [
      { club: "Porto", start: 2001, end: 2004 },
      { club: "Chelsea", start: 2004, end: 2010 },
      { club: "Real Madrid", start: 2010, end: 2013 },
      { club: "Monaco", start: 2013, end: 2016 },
    ],
  },
  "César Azpilicueta": {
    birthYear: 1989,
    stints: [
      { club: "Osasuna", start: 2007, end: 2010 },
      { club: "Marseille", start: 2010, end: 2012 },
      { club: "Chelsea", start: 2012, end: 2023 },
      { club: "Atlético Madrid", start: 2023, end: 2025 },
      { club: "Sevilla", start: 2025, end: 2027 },
    ],
  },
  "Fernandinho": {
    birthYear: 1985,
    stints: [
      { club: "Shakhtar Donetsk", start: 2005, end: 2013 },
      { club: "Manchester City", start: 2013, end: 2022 },
      { club: "Athletico Paranaense", start: 2022, end: 2024 },
    ],
  },
  "Jamie Carragher": {
    birthYear: 1978,
    stints: [
      { club: "Liverpool", start: 1996, end: 2013 },
    ],
  },
  "Michael Owen": {
    birthYear: 1979,
    stints: [
      { club: "Liverpool", start: 1996, end: 2004 },
      { club: "Real Madrid", start: 2004, end: 2005 },
      { club: "Newcastle", start: 2005, end: 2009 },
      { club: "Manchester United", start: 2009, end: 2012 },
    ],
  },
  "Robbie Fowler": {
    birthYear: 1975,
    stints: [
      { club: "Liverpool", start: 1993, end: 2001 },
      { club: "Leeds United", start: 2001, end: 2003 },
      { club: "Manchester City", start: 2003, end: 2006 },
      { club: "Liverpool", start: 2006, end: 2007 },
    ],
  },
  "Stefan Effenberg": {
    birthYear: 1968,
    stints: [
      { club: "Borussia Mönchengladbach", start: 1987, end: 1990 },
      { club: "Bayern Munich", start: 1990, end: 1992 },
      { club: "Fiorentina", start: 1992, end: 1994 },
      { club: "Borussia Mönchengladbach", start: 1994, end: 1998 },
      { club: "Bayern Munich", start: 1998, end: 2002 },
    ],
  },
  "Bixente Lizarazu": {
    birthYear: 1969,
    stints: [
      { club: "Bordeaux", start: 1988, end: 1996 },
      { club: "Athletic Club", start: 1996, end: 1997 },
      { club: "Bayern Munich", start: 1997, end: 2006 },
    ],
  },
  "Giovane Élber": {
    birthYear: 1972,
    stints: [
      { club: "VfB Stuttgart", start: 1994, end: 1997 },
      { club: "Bayern Munich", start: 1997, end: 2003 },
      { club: "Lyon", start: 2003, end: 2005 },
    ],
  },
  "Claudio Pizarro": {
    birthYear: 1978,
    stints: [
      { club: "Werder Bremen", start: 1999, end: 2001 },
      { club: "Bayern Munich", start: 2001, end: 2007 },
      { club: "Chelsea", start: 2007, end: 2008 },
      { club: "Werder Bremen", start: 2008, end: 2012 },
      { club: "Bayern Munich", start: 2012, end: 2015 },
      { club: "Werder Bremen", start: 2015, end: 2020 },
    ],
  },
  "Zé Roberto": {
    birthYear: 1974,
    stints: [
      { club: "Bayer Leverkusen", start: 1998, end: 2002 },
      { club: "Bayern Munich", start: 2002, end: 2009 },
      { club: "Hamburger SV", start: 2009, end: 2011 },
      { club: "Grêmio", start: 2012, end: 2014 },
      { club: "Palmeiras", start: 2015, end: 2017 },
    ],
  },
  "Lúcio": {
    birthYear: 1978,
    stints: [
      { club: "Bayer Leverkusen", start: 2001, end: 2004 },
      { club: "Bayern Munich", start: 2004, end: 2009 },
      { club: "Inter Milan", start: 2009, end: 2012 },
      { club: "Juventus", start: 2012, end: 2012 },
    ],
  },
  "Pauleta": {
    birthYear: 1973,
    stints: [
      { club: "Deportivo La Coruña", start: 1998, end: 2000 },
      { club: "Bordeaux", start: 2000, end: 2003 },
      { club: "PSG", start: 2003, end: 2008 },
    ],
  },
  "Stanley Matthews": {
    birthYear: 1915,
    stints: [
      { club: "Blackpool", start: 1947, end: 1961 },
      { club: "Stoke City", start: 1961, end: 1965 },
    ],
  },
  "Sándor Kocsis": {
    birthYear: 1929,
    stints: [
      { club: "Barcelona", start: 1958, end: 1965 },
    ],
  },
  "Josef Masopust": {
    birthYear: 1931,
    stints: [
      { club: "Slavia Prague", start: 1952, end: 1968 },
    ],
  },
  "Uwe Seeler": {
    birthYear: 1936,
    stints: [
      { club: "Hamburger SV", start: 1953, end: 1972 },
    ],
  },
  "Mário Coluna": {
    birthYear: 1935,
    stints: [
      { club: "Benfica", start: 1954, end: 1970 },
      { club: "Lyon", start: 1970, end: 1971 },
    ],
  },
  "Vavá": {
    birthYear: 1934,
    stints: [
      { club: "Vasco da Gama", start: 1952, end: 1958 },
      { club: "Atlético Madrid", start: 1958, end: 1961 },
      { club: "Palmeiras", start: 1961, end: 1964 },
    ],
  },
  "Gilmar": {
    birthYear: 1930,
    stints: [
      { club: "Corinthians", start: 1951, end: 1961 },
      { club: "Santos", start: 1961, end: 1969 },
    ],
  },
  "Angelo Peruzzi": {
    birthYear: 1970,
    stints: [
      { club: "AS Roma", start: 1987, end: 1991 },
      { club: "Juventus", start: 1991, end: 1999 },
      { club: "Inter Milan", start: 1999, end: 2000 },
      { club: "Lazio", start: 2000, end: 2007 },
    ],
  },
  "Gianluca Pagliuca": {
    birthYear: 1966,
    stints: [
      { club: "Sampdoria", start: 1987, end: 1994 },
      { club: "Inter Milan", start: 1994, end: 1999 },
      { club: "Bologna", start: 1999, end: 2005 },
    ],
  },
  "Francesco Toldo": {
    birthYear: 1971,
    stints: [
      { club: "Fiorentina", start: 1993, end: 2001 },
      { club: "Inter Milan", start: 2001, end: 2010 },
    ],
  },
  "Giuseppe Signori": {
    birthYear: 1968,
    stints: [
      { club: "Lazio", start: 1992, end: 1997 },
      { club: "Sampdoria", start: 1997, end: 1998 },
      { club: "Bologna", start: 1998, end: 2004 },
    ],
  },
  "Fabio Quagliarella": {
    birthYear: 1983,
    stints: [
      { club: "Sampdoria", start: 2006, end: 2007 },
      { club: "Udinese", start: 2007, end: 2009 },
      { club: "Napoli", start: 2009, end: 2010 },
      { club: "Juventus", start: 2010, end: 2014 },
      { club: "Torino", start: 2014, end: 2016 },
      { club: "Sampdoria", start: 2016, end: 2023 },
    ],
  },
  "Iván Zamorano": {
    birthYear: 1967,
    stints: [
      { club: "Sevilla", start: 1990, end: 1992 },
      { club: "Real Madrid", start: 1992, end: 1996 },
      { club: "Inter Milan", start: 1996, end: 2001 },
      { club: "Club América", start: 2001, end: 2002 },
      { club: "Colo-Colo", start: 2003, end: 2003 },
    ],
  },
  "Predrag Mijatović": {
    birthYear: 1969,
    stints: [
      { club: "Partizan", start: 1990, end: 1993 },
      { club: "Valencia", start: 1993, end: 1996 },
      { club: "Real Madrid", start: 1996, end: 1999 },
      { club: "Fiorentina", start: 1999, end: 2002 },
    ],
  },
  "Kolo Touré": {
    birthYear: 1981,
    stints: [
      { club: "Arsenal", start: 2002, end: 2009 },
      { club: "Manchester City", start: 2009, end: 2013 },
      { club: "Liverpool", start: 2013, end: 2016 },
      { club: "Celtic", start: 2016, end: 2017 },
    ],
  },
  "Gilberto Silva": {
    birthYear: 1976,
    stints: [
      { club: "Atlético Mineiro", start: 2000, end: 2002 },
      { club: "Arsenal", start: 2002, end: 2008 },
      { club: "Panathinaikos", start: 2008, end: 2011 },
      { club: "Grêmio", start: 2011, end: 2012 },
    ],
  },
  "Freddie Ljungberg": {
    birthYear: 1977,
    stints: [
      { club: "Arsenal", start: 1998, end: 2007 },
      { club: "West Ham", start: 2007, end: 2008 },
      { club: "Seattle Sounders", start: 2009, end: 2010 },
    ],
  },
  "Jens Lehmann": {
    birthYear: 1969,
    stints: [
      { club: "Schalke 04", start: 1988, end: 1998 },
      { club: "AC Milan", start: 1998, end: 1999 },
      { club: "Borussia Dortmund", start: 1999, end: 2003 },
      { club: "Arsenal", start: 2003, end: 2008 },
      { club: "VfB Stuttgart", start: 2008, end: 2010 },
    ],
  },
  "Branislav Ivanović": {
    birthYear: 1984,
    stints: [
      { club: "Lokomotiv Moscow", start: 2006, end: 2008 },
      { club: "Chelsea", start: 2008, end: 2017 },
      { club: "Zenit Saint Petersburg", start: 2017, end: 2020 },
    ],
  },
  "Pablo Zabaleta": {
    birthYear: 1985,
    stints: [
      { club: "San Lorenzo", start: 2002, end: 2005 },
      { club: "Espanyol", start: 2005, end: 2008 },
      { club: "Manchester City", start: 2008, end: 2017 },
      { club: "West Ham", start: 2017, end: 2020 },
    ],
  },
  "Sami Hyypiä": {
    birthYear: 1973,
    stints: [
      { club: "Willem II", start: 1995, end: 1999 },
      { club: "Liverpool", start: 1999, end: 2009 },
      { club: "Bayer Leverkusen", start: 2009, end: 2011 },
    ],
  },
  "Willy Sagnol": {
    birthYear: 1977,
    stints: [
      { club: "Saint-Étienne", start: 1995, end: 1997 },
      { club: "Monaco", start: 1997, end: 2000 },
      { club: "Bayern Munich", start: 2000, end: 2009 },
    ],
  },
  "Mario Gómez": {
    birthYear: 1985,
    stints: [
      { club: "VfB Stuttgart", start: 2003, end: 2009 },
      { club: "Bayern Munich", start: 2009, end: 2013 },
      { club: "Fiorentina", start: 2013, end: 2015 },
      { club: "Beşiktaş", start: 2015, end: 2016 },
      { club: "Wolfsburg", start: 2016, end: 2017 },
      { club: "VfB Stuttgart", start: 2018, end: 2020 },
    ],
  },
  "Oleh Blokhin": {
    birthYear: 1952,
    stints: [
      { club: "Dynamo Kyiv", start: 1969, end: 1988 },
    ],
  },
  "Zbigniew Boniek": {
    birthYear: 1956,
    stints: [
      { club: "Juventus", start: 1982, end: 1985 },
      { club: "AS Roma", start: 1985, end: 1988 },
    ],
  },
  "Teófilo Cubillas": {
    birthYear: 1949,
    stints: [
      { club: "Alianza Lima", start: 1966, end: 1972 },
      { club: "Porto", start: 1974, end: 1977 },
      { club: "Alianza Lima", start: 1977, end: 1978 },
    ],
  },
  "Elías Figueroa": {
    birthYear: 1946,
    stints: [
      { club: "Peñarol", start: 1967, end: 1971 },
      { club: "Internacional", start: 1971, end: 1976 },
      { club: "Colo-Colo", start: 1982, end: 1982 },
    ],
  },
  "Jean Tigana": {
    birthYear: 1955,
    stints: [
      { club: "Lyon", start: 1978, end: 1981 },
      { club: "Bordeaux", start: 1981, end: 1989 },
      { club: "Marseille", start: 1989, end: 1991 },
    ],
  },
  "Claudio Gentile": {
    birthYear: 1953,
    stints: [
      { club: "Juventus", start: 1973, end: 1984 },
      { club: "Fiorentina", start: 1984, end: 1987 },
    ],
  },
  "Antonio Cabrini": {
    birthYear: 1957,
    stints: [
      { club: "Cremonese", start: 1973, end: 1975 },
      { club: "Atalanta", start: 1975, end: 1976 },
      { club: "Juventus", start: 1976, end: 1989 },
      { club: "Bologna", start: 1989, end: 1991 },
    ],
  },
  "Michel Preud'homme": {
    birthYear: 1959,
    stints: [
      { club: "Standard Liège", start: 1977, end: 1986 },
      { club: "Mechelen", start: 1986, end: 1994 },
      { club: "Benfica", start: 1994, end: 1999 },
    ],
  },
  "Enzo Scifo": {
    birthYear: 1966,
    stints: [
      { club: "Anderlecht", start: 1983, end: 1987 },
      { club: "Inter Milan", start: 1987, end: 1988 },
      { club: "Bordeaux", start: 1988, end: 1989 },
      { club: "Auxerre", start: 1989, end: 1991 },
      { club: "Torino", start: 1991, end: 1993 },
      { club: "Monaco", start: 1993, end: 1997 },
      { club: "Anderlecht", start: 1997, end: 2000 },
    ],
  },
  "Dragan Stojković": {
    birthYear: 1965,
    stints: [
      { club: "Red Star Belgrade", start: 1986, end: 1990 },
      { club: "Marseille", start: 1990, end: 1994 },
    ],
  },
  "Robert Prosinečki": {
    birthYear: 1969,
    stints: [
      { club: "Red Star Belgrade", start: 1987, end: 1991 },
      { club: "Real Madrid", start: 1991, end: 1994 },
      { club: "Real Oviedo", start: 1994, end: 1995 },
      { club: "Barcelona", start: 1995, end: 1996 },
      { club: "Sevilla", start: 1996, end: 1997 },
    ],
  },
  "Siniša Mihajlović": {
    birthYear: 1969,
    stints: [
      { club: "Red Star Belgrade", start: 1990, end: 1992 },
      { club: "AS Roma", start: 1992, end: 1994 },
      { club: "Sampdoria", start: 1994, end: 1998 },
      { club: "Lazio", start: 1998, end: 2004 },
      { club: "Inter Milan", start: 2004, end: 2006 },
    ],
  },
  "Dejan Stanković": {
    birthYear: 1978,
    stints: [
      { club: "Red Star Belgrade", start: 1995, end: 1998 },
      { club: "Lazio", start: 1998, end: 2004 },
      { club: "Inter Milan", start: 2004, end: 2013 },
    ],
  },
  "Marek Hamšík": {
    birthYear: 1987,
    stints: [
      { club: "Brescia", start: 2004, end: 2007 },
      { club: "Napoli", start: 2007, end: 2019 },
      { club: "Trabzonspor", start: 2021, end: 2023 },
    ],
  },
  "Edin Džeko": {
    birthYear: 1986,
    stints: [
      { club: "Wolfsburg", start: 2007, end: 2011 },
      { club: "Manchester City", start: 2011, end: 2015 },
      { club: "AS Roma", start: 2015, end: 2021 },
      { club: "Inter Milan", start: 2021, end: 2023 },
      { club: "Fenerbahçe", start: 2023, end: 2025 },
      { club: "Fiorentina", start: 2025, end: 2027 },
    ],
  },
  "David Trezeguet": {
    birthYear: 1977,
    stints: [
      { club: "Monaco", start: 1995, end: 2000 },
      { club: "Juventus", start: 2000, end: 2010 },
      { club: "River Plate", start: 2012, end: 2013 },
    ],
  },
  "Nicolas Anelka": {
    birthYear: 1979,
    stints: [
      { club: "Arsenal", start: 1997, end: 1999 },
      { club: "Real Madrid", start: 1999, end: 2000 },
      { club: "PSG", start: 2000, end: 2002 },
      { club: "Manchester City", start: 2002, end: 2005 },
      { club: "Fenerbahçe", start: 2005, end: 2006 },
      { club: "Bolton Wanderers", start: 2006, end: 2008 },
      { club: "Chelsea", start: 2008, end: 2012 },
    ],
  },
  "Emmanuel Petit": {
    birthYear: 1970,
    stints: [
      { club: "Monaco", start: 1988, end: 1997 },
      { club: "Arsenal", start: 1997, end: 2000 },
      { club: "Barcelona", start: 2000, end: 2001 },
      { club: "Chelsea", start: 2001, end: 2004 },
    ],
  },
  "Fabien Barthez": {
    birthYear: 1971,
    stints: [
      { club: "Marseille", start: 1992, end: 1995 },
      { club: "Monaco", start: 1995, end: 2000 },
      { club: "Manchester United", start: 2000, end: 2004 },
      { club: "Marseille", start: 2004, end: 2006 },
    ],
  },
  "Sonny Anderson": {
    birthYear: 1970,
    stints: [
      { club: "Marseille", start: 1993, end: 1994 },
      { club: "Monaco", start: 1994, end: 1997 },
      { club: "Barcelona", start: 1997, end: 1999 },
      { club: "Lyon", start: 1999, end: 2003 },
      { club: "Villarreal", start: 2003, end: 2004 },
    ],
  },
  "Bebeto": {
    birthYear: 1964,
    stints: [
      { club: "Flamengo", start: 1983, end: 1989 },
      { club: "Vasco da Gama", start: 1989, end: 1992 },
      { club: "Deportivo La Coruña", start: 1992, end: 1996 },
    ],
  },
  "Aldair": {
    birthYear: 1965,
    stints: [
      { club: "Flamengo", start: 1985, end: 1989 },
      { club: "Benfica", start: 1989, end: 1990 },
      { club: "AS Roma", start: 1990, end: 2003 },
    ],
  },
  "Emerson": {
    birthYear: 1976,
    stints: [
      { club: "Grêmio", start: 1994, end: 1997 },
      { club: "Bayer Leverkusen", start: 1997, end: 2000 },
      { club: "AS Roma", start: 2000, end: 2004 },
      { club: "Juventus", start: 2004, end: 2006 },
      { club: "Real Madrid", start: 2006, end: 2007 },
      { club: "AC Milan", start: 2007, end: 2009 },
    ],
  },
  "Hulk": {
    birthYear: 1986,
    stints: [
      { club: "Porto", start: 2008, end: 2012 },
      { club: "Zenit Saint Petersburg", start: 2012, end: 2016 },
      { club: "Atlético Mineiro", start: 2021, end: 2027 },
    ],
  },
  "David Luiz": {
    birthYear: 1987,
    stints: [
      { club: "Benfica", start: 2007, end: 2011 },
      { club: "Chelsea", start: 2011, end: 2014 },
      { club: "PSG", start: 2014, end: 2016 },
      { club: "Chelsea", start: 2016, end: 2019 },
      { club: "Arsenal", start: 2019, end: 2021 },
      { club: "Flamengo", start: 2021, end: 2024 },
      { club: "Fortaleza", start: 2025, end: 2027 },
    ],
  },
  "Filipe Luís": {
    birthYear: 1985,
    stints: [
      { club: "Deportivo La Coruña", start: 2006, end: 2010 },
      { club: "Atlético Madrid", start: 2010, end: 2014 },
      { club: "Chelsea", start: 2014, end: 2015 },
      { club: "Atlético Madrid", start: 2015, end: 2019 },
      { club: "Flamengo", start: 2019, end: 2023 },
    ],
  },
  "Koke": {
    birthYear: 1992,
    stints: [
      { club: "Atlético Madrid", start: 2009, end: 2027 },
    ],
  },
};

const AUGUST_2026_HISTORIES: Record<string, VerifiedHistory> = {
  "Enzo Fernández": {
    birthYear: 2001,
    stints: [
      { club: "River Plate", start: 2019, end: 2022 },
      { club: "Benfica", start: 2022, end: 2023 },
      { club: "Chelsea", start: 2023, end: 2026 },
      { club: "Manchester City", start: 2026, end: 2027 },
    ],
  },
  "Elliot Anderson": {
    birthYear: 2002,
    stints: [
      { club: "Newcastle", start: 2021, end: 2024 },
      { club: "Nottingham Forest", start: 2024, end: 2026 },
      { club: "Manchester City", start: 2026, end: 2027 },
    ],
  },
  "Morgan Rogers": {
    birthYear: 2002,
    stints: [
      { club: "Middlesbrough", start: 2023, end: 2024 },
      { club: "Aston Villa", start: 2024, end: 2026 },
      { club: "Chelsea", start: 2026, end: 2027 },
    ],
  },
  "Emiliano Martínez": {
    birthYear: 1992,
    stints: [
      { club: "Arsenal", start: 2012, end: 2020 },
      { club: "Aston Villa", start: 2020, end: 2026 },
      { club: "Chelsea", start: 2026, end: 2027 },
    ],
  },
  "Bradley Barcola": {
    birthYear: 2002,
    stints: [
      { club: "Lyon", start: 2021, end: 2023 },
      { club: "PSG", start: 2023, end: 2026 },
      { club: "Liverpool", start: 2026, end: 2027 },
    ],
  },
  "Bruno Guimarães": {
    birthYear: 1997,
    stints: [
      { club: "Athletico Paranaense", start: 2017, end: 2020 },
      { club: "Lyon", start: 2020, end: 2022 },
      { club: "Newcastle", start: 2022, end: 2026 },
      { club: "Arsenal", start: 2026, end: 2027 },
    ],
  },
  "Ezri Konsa": {
    birthYear: 1997,
    stints: [
      { club: "Brentford", start: 2018, end: 2019 },
      { club: "Aston Villa", start: 2019, end: 2026 },
      { club: "Arsenal", start: 2026, end: 2027 },
    ],
  },
  "Christos Tzolis": {
    birthYear: 2002,
    stints: [
      { club: "PAOK", start: 2020, end: 2021 },
      { club: "Norwich City", start: 2021, end: 2023 },
      { club: "Fortuna Düsseldorf", start: 2023, end: 2024 },
      { club: "Club Brugge", start: 2024, end: 2026 },
      { club: "Arsenal", start: 2026, end: 2027 },
    ],
  },
  "Nicolas Jackson": {
    birthYear: 2001,
    stints: [
      { club: "Villarreal", start: 2021, end: 2023 },
      { club: "Chelsea", start: 2023, end: 2026 },
      { club: "Aston Villa", start: 2026, end: 2027 },
    ],
  },
  "Leon Goretzka": {
    birthYear: 1995,
    stints: [
      { club: "Schalke 04", start: 2013, end: 2018 },
      { club: "Bayern Munich", start: 2018, end: 2026 },
      { club: "Aston Villa", start: 2026, end: 2027 },
    ],
  },
  "João Gomes": {
    birthYear: 2001,
    stints: [
      { club: "Flamengo", start: 2020, end: 2023 },
      { club: "Wolverhampton Wanderers", start: 2023, end: 2026 },
      { club: "Aston Villa", start: 2026, end: 2027 },
    ],
  },
  "Johan Manzambi": {
    birthYear: 2005,
    stints: [
      { club: "SC Freiburg", start: 2024, end: 2026 },
      { club: "Aston Villa", start: 2026, end: 2027 },
    ],
  },
  "Ibrahim Mbaye": {
    birthYear: 2008,
    stints: [
      { club: "PSG", start: 2024, end: 2026 },
      { club: "Aston Villa", start: 2026, end: 2027 },
    ],
  },
  "Yan Diomande": {
    birthYear: 2006,
    stints: [
      { club: "Leganés", start: 2024, end: 2025 },
      { club: "RB Leipzig", start: 2025, end: 2026 },
      { club: "Real Madrid", start: 2026, end: 2027 },
    ],
  },
  "Rodri": {
    birthYear: 1996,
    stints: [
      { club: "Villarreal", start: 2015, end: 2018 },
      { club: "Atlético Madrid", start: 2018, end: 2019 },
      { club: "Manchester City", start: 2019, end: 2026 },
      { club: "Barcelona", start: 2026, end: 2027 },
    ],
  },
  "Gabriel Jesus": {
    birthYear: 1997,
    stints: [
      { club: "Palmeiras", start: 2015, end: 2017 },
      { club: "Manchester City", start: 2017, end: 2022 },
      { club: "Arsenal", start: 2022, end: 2026 },
      { club: "Barcelona", start: 2026, end: 2027 },
    ],
  },
  "Gabriel Martinelli": {
    birthYear: 2001,
    stints: [
      { club: "Arsenal", start: 2019, end: 2026 },
      { club: "Al-Hilal", start: 2026, end: 2027 },
    ],
  },
  "Jakub Kiwior": {
    birthYear: 2000,
    stints: [
      { club: "Spezia", start: 2021, end: 2023 },
      { club: "Arsenal", start: 2023, end: 2026 },
      { club: "Porto", start: 2026, end: 2027 },
    ],
  },
  "Leandro Trossard": {
    birthYear: 1994,
    stints: [
      { club: "Genk", start: 2016, end: 2019 },
      { club: "Brighton", start: 2019, end: 2023 },
      { club: "Arsenal", start: 2023, end: 2026 },
      { club: "Beşiktaş", start: 2026, end: 2027 },
    ],
  },
  "Geovany Quenda": {
    birthYear: 2007,
    stints: [
      { club: "Sporting CP", start: 2024, end: 2027 },
    ],
  },
  "Morten Hjulmand": {
    birthYear: 1999,
    stints: [
      { club: "Lecce", start: 2021, end: 2023 },
      { club: "Sporting CP", start: 2023, end: 2027 },
    ],
  },
  "Pedro Gonçalves": {
    birthYear: 1998,
    stints: [
      { club: "Famalicão", start: 2019, end: 2020 },
      { club: "Sporting CP", start: 2020, end: 2027 },
    ],
  },
  "Francisco Trincão": {
    birthYear: 1999,
    stints: [
      { club: "Braga", start: 2018, end: 2020 },
      { club: "Barcelona", start: 2020, end: 2022 },
      { club: "Sporting CP", start: 2022, end: 2027 },
    ],
  },
  "Samu Aghehowa": {
    birthYear: 2004,
    stints: [
      { club: "Alavés", start: 2023, end: 2024 },
      { club: "Porto", start: 2024, end: 2027 },
    ],
  },
  "Rodrigo Mora": {
    birthYear: 2007,
    stints: [
      { club: "Porto", start: 2024, end: 2027 },
    ],
  },
  "Vangelis Pavlidis": {
    birthYear: 1998,
    stints: [
      { club: "AZ Alkmaar", start: 2021, end: 2024 },
      { club: "Benfica", start: 2024, end: 2027 },
    ],
  },
  "Tomás Araújo": {
    birthYear: 2002,
    stints: [
      { club: "Benfica", start: 2021, end: 2027 },
    ],
  },
  "Orkun Kökçü": {
    birthYear: 2000,
    stints: [
      { club: "Feyenoord", start: 2018, end: 2023 },
      { club: "Benfica", start: 2023, end: 2027 },
    ],
  },
  "Kerem Aktürkoğlu": {
    birthYear: 1998,
    stints: [
      { club: "Galatasaray", start: 2020, end: 2024 },
      { club: "Benfica", start: 2024, end: 2027 },
    ],
  },
  "Joey Veerman": {
    birthYear: 1998,
    stints: [
      { club: "Heerenveen", start: 2019, end: 2022 },
      { club: "PSV", start: 2022, end: 2027 },
    ],
  },
  "Jerdy Schouten": {
    birthYear: 1997,
    stints: [
      { club: "Bologna", start: 2019, end: 2023 },
      { club: "PSV", start: 2023, end: 2027 },
    ],
  },
  "Malik Tillman": {
    birthYear: 2002,
    stints: [
      { club: "Rangers", start: 2022, end: 2023 },
      { club: "PSV", start: 2023, end: 2027 },
    ],
  },
  "Kenneth Taylor": {
    birthYear: 2002,
    stints: [
      { club: "Ajax", start: 2020, end: 2027 },
    ],
  },
  "Mika Godts": {
    birthYear: 2005,
    stints: [
      { club: "Ajax", start: 2023, end: 2027 },
    ],
  },
  "Quinten Timber": {
    birthYear: 2001,
    stints: [
      { club: "Utrecht", start: 2021, end: 2022 },
      { club: "Feyenoord", start: 2022, end: 2027 },
    ],
  },
  "Igor Paixão": {
    birthYear: 2000,
    stints: [
      { club: "Coritiba", start: 2019, end: 2022 },
      { club: "Feyenoord", start: 2022, end: 2027 },
    ],
  },
  "Barış Alper Yılmaz": {
    birthYear: 2000,
    stints: [
      { club: "Galatasaray", start: 2021, end: 2027 },
    ],
  },
  "Yunus Akgün": {
    birthYear: 2000,
    stints: [
      { club: "Galatasaray", start: 2018, end: 2027 },
    ],
  },
  "Rafa Silva": {
    birthYear: 1993,
    stints: [
      { club: "Braga", start: 2013, end: 2016 },
      { club: "Benfica", start: 2016, end: 2024 },
      { club: "Beşiktaş", start: 2024, end: 2027 },
    ],
  },
  "Semih Kılıçsoy": {
    birthYear: 2005,
    stints: [
      { club: "Beşiktaş", start: 2023, end: 2027 },
    ],
  },
  "Youssef En-Nesyri": {
    birthYear: 1997,
    stints: [
      { club: "Sevilla", start: 2020, end: 2024 },
      { club: "Fenerbahçe", start: 2024, end: 2027 },
    ],
  },
  "Sebastian Szymański": {
    birthYear: 1999,
    stints: [
      { club: "Feyenoord", start: 2022, end: 2023 },
      { club: "Fenerbahçe", start: 2023, end: 2027 },
    ],
  },
  "Jhon Durán": {
    birthYear: 2003,
    stints: [
      { club: "Aston Villa", start: 2023, end: 2025 },
      { club: "Al-Nassr", start: 2025, end: 2027 },
    ],
  },
  "Ivan Toney": {
    birthYear: 1996,
    stints: [
      { club: "Brentford", start: 2020, end: 2024 },
      { club: "Al-Ahli", start: 2024, end: 2027 },
    ],
  },
  "Moussa Diaby": {
    birthYear: 1999,
    stints: [
      { club: "Bayer Leverkusen", start: 2019, end: 2023 },
      { club: "Aston Villa", start: 2023, end: 2024 },
      { club: "Al-Ittihad", start: 2024, end: 2027 },
    ],
  },
  "Riqui Puig": {
    birthYear: 1999,
    stints: [
      { club: "Barcelona", start: 2018, end: 2022 },
      { club: "LA Galaxy", start: 2022, end: 2027 },
    ],
  },
  "Denis Bouanga": {
    birthYear: 1994,
    stints: [
      { club: "Saint-Étienne", start: 2019, end: 2022 },
      { club: "LAFC", start: 2022, end: 2027 },
    ],
  },
  "Gerson": {
    birthYear: 1997,
    stints: [
      { club: "Flamengo", start: 2019, end: 2021 },
      { club: "Marseille", start: 2021, end: 2022 },
      { club: "Flamengo", start: 2023, end: 2027 },
    ],
  },
  "Yuri Alberto": {
    birthYear: 2001,
    stints: [
      { club: "Internacional", start: 2020, end: 2022 },
      { club: "Corinthians", start: 2022, end: 2027 },
    ],
  },
  "Rodrigo Garro": {
    birthYear: 1998,
    stints: [
      { club: "Talleres", start: 2022, end: 2023 },
      { club: "Corinthians", start: 2024, end: 2027 },
    ],
  },
  "Vitor Roque": {
    birthYear: 2005,
    stints: [
      { club: "Athletico Paranaense", start: 2022, end: 2023 },
      { club: "Barcelona", start: 2024, end: 2024 },
      { club: "Real Betis", start: 2024, end: 2025 },
      { club: "Palmeiras", start: 2025, end: 2027 },
    ],
  },
  "Igor Jesus": {
    birthYear: 2001,
    stints: [
      { club: "Coritiba", start: 2019, end: 2020 },
      { club: "Botafogo", start: 2024, end: 2027 },
    ],
  },
  "Miguel Borja": {
    birthYear: 1993,
    stints: [
      { club: "Palmeiras", start: 2017, end: 2019 },
      { club: "River Plate", start: 2022, end: 2027 },
    ],
  },
  "Kevin Zenón": {
    birthYear: 2001,
    stints: [
      { club: "Unión", start: 2020, end: 2023 },
      { club: "Boca Juniors", start: 2024, end: 2027 },
    ],
  },
  "Adrián Martínez": {
    birthYear: 1992,
    stints: [
      { club: "Racing Club", start: 2024, end: 2027 },
    ],
  },
  "Nico Paz": {
    birthYear: 2004,
    stints: [
      { club: "Real Madrid", start: 2023, end: 2024 },
      { club: "Como 1907", start: 2024, end: 2027 },
    ],
  },
};

Object.entries(AUGUST_2026_HISTORIES).forEach(([name, hist]) => {
  VERIFIED_HISTORIES[name] = hist;
});


