import { VerifiedStadium } from "./types";

export const VERIFIED_STADIUMS: VerifiedStadium[] = [
  {
    name: "Santiago Bernabéu",
    club: "Real Madrid",
    city: "Madrid",
    country: "Spain",
    capacity: 85000,
    openedYear: 1947,
    historicMatchesHosted: [
      "1982 FIFA World Cup Final (Italy 3-1 West Germany)",
      "1957, 1969, 1980, 2010 UEFA Champions League Finals",
      "2018 Copa Libertadores Final (River Plate 3-1 Boca Juniors)"
    ],
    nickname: "La Casa Blanca / El Templo Blanco",
    architecturalFeature: "Retractable roof, 360-degree video halo board, and underground subterranean pitch greenhouse system."
  },
  {
    name: "Camp Nou",
    club: "Barcelona",
    city: "Barcelona",
    country: "Spain",
    capacity: 99354,
    openedYear: 1957,
    historicMatchesHosted: [
      "1999 UEFA Champions League Final (Man Utd 2-1 Bayern Munich)",
      "1989 European Cup Final (AC Milan 4-0 Steaua)",
      "1982 FIFA World Cup Opening Match (Belgium 1-0 Argentina)"
    ],
    nickname: "Spotify Camp Nou",
    architecturalFeature: "Largest stadium in Europe by capacity, renowned for steep open-air grandstands."
  },
  {
    name: "Old Trafford",
    club: "Manchester United",
    city: "Manchester",
    country: "England",
    capacity: 74310,
    openedYear: 1910,
    historicMatchesHosted: [
      "2003 UEFA Champions League Final (AC Milan 0-0 Juventus, 3-2 pens)",
      "1966 FIFA World Cup matches",
      "Euro 1996 matches"
    ],
    nickname: "The Theatre of Dreams",
    architecturalFeature: "Sir Alex Ferguson Stand and the famous Munich Tunnel memorial clock."
  },
  {
    name: "San Siro (Stadio Giuseppe Meazza)",
    club: "AC Milan & Inter Milan",
    city: "Milan",
    country: "Italy",
    capacity: 75923,
    openedYear: 1926,
    historicMatchesHosted: [
      "2001 UEFA Champions League Final (Bayern Munich 1-1 Valencia, 5-4 pens)",
      "2016 UEFA Champions League Final (Real Madrid 1-1 Atlético Madrid, 5-3 pens)",
      "1990 FIFA World Cup Opening Match (Cameroon 1-0 Argentina)"
    ],
    nickname: "La Scala del Calcio",
    architecturalFeature: "Eleven monumental cylindrical spiral concrete ramp towers erected for Italia '90."
  },
  {
    name: "Anfield",
    club: "Liverpool",
    city: "Liverpool",
    country: "England",
    capacity: 61276,
    openedYear: 1884,
    historicMatchesHosted: [
      "2019 UCL Semi-final 2nd leg (Liverpool 4-0 Barcelona)",
      "Euro 1996 group and quarter-final fixtures",
      "Iconic European nights against Saint-Étienne (1977), Olympiacos (2004)"
    ],
    nickname: "Anfield / The Kop",
    architecturalFeature: "The legendary Spion Kop terrace and the iconic 'This Is Anfield' tunnel plaque."
  },
  {
    name: "Allianz Arena",
    club: "Bayern Munich",
    city: "Munich",
    country: "Germany",
    capacity: 75024,
    openedYear: 2005,
    historicMatchesHosted: [
      "2012 UEFA Champions League Final 'Finale Dahoam' (Chelsea 1-1 Bayern, 4-3 pens)",
      "2006 FIFA World Cup Opening Match (Germany 4-2 Costa Rica)",
      "UEFA Euro 2020 & 2024 matches"
    ],
    nickname: "Schlauchboot (The Inflatable Dinghy)",
    architecturalFeature: "World's first stadium with a full color-changing ETFE plastic foil cushion exterior."
  },
  {
    name: "Signal Iduna Park (Westfalenstadion)",
    club: "Borussia Dortmund",
    city: "Dortmund",
    country: "Germany",
    capacity: 81365,
    openedYear: 1974,
    historicMatchesHosted: [
      "2006 FIFA World Cup Semi-final (Italy 2-0 Germany aet)",
      "2001 UEFA Cup Final (Liverpool 5-4 Alavés golden goal)",
      "1974 FIFA World Cup fixtures"
    ],
    nickname: "Die Gelbe Wand (The Yellow Wall)",
    architecturalFeature: "The Südtribüne, Europe's largest free-standing standing terrace holding 25,000 passionate supporters."
  },
  {
    name: "Estádio do Maracanã",
    club: "Flamengo & Fluminense",
    city: "Rio de Janeiro",
    country: "Brazil",
    capacity: 78838,
    openedYear: 1950,
    historicMatchesHosted: [
      "1950 FIFA World Cup Decider 'Maracanaço' (Uruguay 2-1 Brazil, attendance 199,854)",
      "2014 FIFA World Cup Final (Germany 1-0 Argentina aet)",
      "2021 Copa América Final (Argentina 1-0 Brazil)"
    ],
    nickname: "O Templo do Futebol",
    architecturalFeature: "Circular colossal bowl that held an estimated 200,000 spectators for the 1950 World Cup final."
  },
  {
    name: "Wembley Stadium",
    club: "England National Team",
    city: "London",
    country: "England",
    capacity: 90000,
    openedYear: 2007, // Rebuilt on the 1923 Empire Stadium site
    historicMatchesHosted: [
      "2011 UEFA Champions League Final (Barcelona 3-1 Man Utd)",
      "2013 UEFA Champions League Final (Bayern Munich 2-1 Dortmund)",
      "2024 UEFA Champions League Final (Real Madrid 2-0 Dortmund)",
      "UEFA Euro 2020 Final (Italy 1-1 England, 3-2 pens)"
    ],
    nickname: "The Home of Football",
    architecturalFeature: "The 134-meter tall steel arch supporting the North and South roofs, visible across London."
  },
  {
    name: "Stade de France",
    club: "France National Team",
    city: "Saint-Denis (Paris)",
    country: "France",
    capacity: 81338,
    openedYear: 1998,
    historicMatchesHosted: [
      "1998 FIFA World Cup Final (France 3-0 Brazil)",
      "2000 & 2006 & 2022 UEFA Champions League Finals",
      "UEFA Euro 2016 Final (Portugal 1-0 France aet)"
    ],
    nickname: "Le Grand Stade",
    architecturalFeature: "Elliptical floating roof suspended 46 meters above the pitch."
  },
  {
    name: "Estadio Azteca",
    club: "Club América & Mexico National Team",
    city: "Mexico City",
    country: "Mexico",
    capacity: 87523,
    openedYear: 1966,
    historicMatchesHosted: [
      "1970 FIFA World Cup Final (Brazil 4-1 Italy)",
      "1986 FIFA World Cup Final (Argentina 3-2 West Germany)",
      "1986 Quarter-final (Maradona's 'Hand of God' & 'Goal of the Century')"
    ],
    nickname: "El Coloso de Santa Úrsula",
    architecturalFeature: "The only stadium in history to host two FIFA World Cup Finals and Pelé/Maradona crowning moments."
  },
  {
    name: "La Bombonera (Estadio Alberto J. Armando)",
    club: "Boca Juniors",
    city: "Buenos Aires",
    country: "Argentina",
    capacity: 54000,
    openedYear: 1940,
    historicMatchesHosted: [
      "Multiple Copa Libertadores Finals (1977, 1978, 2000, 2001, 2003, 2007)",
      "2018 Copa Libertadores Final 1st leg (Boca Juniors 2-2 River Plate)"
    ],
    nickname: "La Bombonera (The Chocolate Box)",
    architecturalFeature: "Unique 'D' shape with three steep tiered grandstands and one flat vertical wall of corporate suites that vibrates with crowd bouncing."
  },
  {
    name: "El Monumental (Estadio Mâs Monumental)",
    club: "River Plate",
    city: "Buenos Aires",
    country: "Argentina",
    capacity: 84567,
    openedYear: 1938,
    historicMatchesHosted: [
      "1978 FIFA World Cup Final (Argentina 3-1 Netherlands aet)",
      "1987, 2011 Copa América Finals",
      "Copa Libertadores Finals (1986, 1996, 2015)"
    ],
    nickname: "El Monumental",
    architecturalFeature: "Largest football stadium in South America following modern expansions."
  },
  {
    name: "Stadio Olimpico",
    club: "AS Roma & Lazio",
    city: "Rome",
    country: "Italy",
    capacity: 70634,
    openedYear: 1937,
    historicMatchesHosted: [
      "1990 FIFA World Cup Final (West Germany 1-0 Argentina)",
      "1996 UEFA Champions League Final (Juventus 1-1 Ajax, 4-2 pens)",
      "2009 UEFA Champions League Final (Barcelona 2-0 Man Utd)"
    ],
    nickname: "L'Olimpico",
    architecturalFeature: "Historic marble statues and Curva Sud (Roma) / Curva Nord (Lazio) ultras zones."
  },
  {
    name: "Johan Cruyff Arena (Amsterdam ArenA)",
    club: "Ajax",
    city: "Amsterdam",
    country: "Netherlands",
    capacity: 55865,
    openedYear: 1996,
    historicMatchesHosted: [
      "1998 UEFA Champions League Final (Real Madrid 1-0 Juventus)",
      "2013 UEFA Europa League Final (Chelsea 2-1 Benfica)",
      "Euro 2000 & Euro 2020 matches"
    ],
    nickname: "De ArenA",
    architecturalFeature: "First stadium in Europe equipped with a fully retractable sliding roof."
  },
  {
    name: "Celtic Park",
    club: "Celtic",
    city: "Glasgow",
    country: "Scotland",
    capacity: 60411,
    openedYear: 1892,
    historicMatchesHosted: [
      "Historic Old Firm derbies",
      "Celtic 2-1 Barcelona (2012 Champions League shock)"
    ],
    nickname: "Paradise / Parkhead",
    architecturalFeature: "The Jock Stein Stand and the iconic Kerrydale clover street entrance."
  },
  {
    name: "Estádio da Luz",
    club: "Benfica",
    city: "Lisbon",
    country: "Portugal",
    capacity: 64642,
    openedYear: 2003,
    historicMatchesHosted: [
      "2014 UEFA Champions League Final 'La Décima' (Real Madrid 4-1 Atlético Madrid aet)",
      "2020 UEFA Champions League Final (Bayern Munich 1-0 PSG)",
      "UEFA Euro 2004 Final (Greece 1-0 Portugal)"
    ],
    nickname: "A Catedral (The Cathedral)",
    architecturalFeature: "Iconic polycarbonate roof arches and the traditional pre-match flight of the live eagle Águia Vitória."
  },
  {
    name: "Metropolitano Stadium (Cívitas Metropolitano)",
    club: "Atlético Madrid",
    city: "Madrid",
    country: "Spain",
    capacity: 70460,
    openedYear: 2017,
    historicMatchesHosted: [
      "2019 UEFA Champions League Final (Liverpool 2-0 Tottenham Hotspur)"
    ],
    nickname: "El Metropolitano",
    architecturalFeature: "Futuristic PTFE tensile cable-stayed roof floating above the vibrant red-and-white terraces."
  },
  {
    name: "Stadio Diego Armando Maradona (Stadio San Paolo)",
    club: "Napoli",
    city: "Naples",
    country: "Italy",
    capacity: 54726,
    openedYear: 1959,
    historicMatchesHosted: [
      "1990 FIFA World Cup Semi-Final (Argentina 1-1 Italy, 4-3 pens in front of Maradona's Neapolitans)",
      "Napoli's 1987, 1990, 2023 Scudetto celebrations"
    ],
    nickname: "Il San Paolo / Stadio Maradona",
    architecturalFeature: "Two-tiered concrete bowl in the Fuorigrotta quarter surrounded by volcanic stone."
  },
  {
    name: "Olympiastadion Berlin",
    club: "Hertha BSC & Germany DFB-Pokal Final",
    city: "Berlin",
    country: "Germany",
    capacity: 74475,
    openedYear: 1936,
    historicMatchesHosted: [
      "2006 FIFA World Cup Final (Italy 1-1 France, 5-3 pens)",
      "2015 UEFA Champions League Final (Barcelona 3-1 Juventus)",
      "UEFA Euro 2024 Final (Spain 2-1 England)"
    ],
    nickname: "Das Olympiastadion",
    architecturalFeature: "Monumental stone colonnade, Olympic bell tower, and the Marathon Gate opening."
  },
  {
    name: "Parc des Princes",
    club: "Paris Saint-Germain (PSG)",
    city: "Paris",
    country: "France",
    capacity: 47929,
    openedYear: 1972,
    historicMatchesHosted: [
      "1984 UEFA European Championship Final (France 2-0 Spain)",
      "1981 European Cup Final (Liverpool 1-0 Real Madrid)",
      "1975 European Cup Final (Bayern Munich 2-0 Leeds United)"
    ],
    nickname: "Le Parc",
    architecturalFeature: "Award-winning brutalist concrete rib exoskeleton designed by architect Roger Taillibert."
  }
];
