import { QuizEra } from "../../types/quiz";

export interface GlobalPlayerProfile {
  name: string;
  nation: string;
  confederation: "CAF" | "CONMEBOL" | "UEFA" | "AFC" | "CONCACAF" | "OFC";
  birthYear: number;
  position: "Goalkeeper" | "Defender" | "Midfielder" | "Forward";
  detailedRole: string;
  era: QuizEra;
  clubs: string[];
  seniorApps: number;
  seniorGoals: number;
  internationalCaps: number;
  internationalGoals: number;
  majorHonours: string[];
  careerHighlights: string[];
  cultTag?: "Cult Hero" | "Journeyman" | "One-Club Legend" | "Continental Icon" | "Goalscoring Goalkeeper" | "Defensive Titan";
  vagueClues: string[];
  mediumClues: string[];
  revealingClues: string[];
  uniqueSignatureClue: string;
  popularityTier: "Household" | "Recognizable" | "Hardcore" | "Obscure";
}

export const GLOBAL_FOOTBALL_DATABASE: GlobalPlayerProfile[] = [
  // ==========================================
  // 1. CULT HEROES & JOURNEYMEN
  // ==========================================
  {
    name: "Sebastián Abreu",
    nation: "Uruguay",
    confederation: "CONMEBOL",
    birthYear: 1976,
    position: "Forward",
    detailedRole: "Target Man / Striker",
    era: "2000s",
    clubs: ["Defensor Sporting", "San Lorenzo", "Deportivo La Coruña", "Grêmio", "Tecos", "Cruz Azul", "América", "Dorados", "Monterrey", "San Luis", "Tigres", "River Plate", "Beitar Jerusalem", "Real Sociedad", "Aris", "Botafogo", "Figueirense", "Nacional", "Rosario Central", "Aucas", "Sol de América", "Santa Tecla", "Bangu", "Central Español", "Puerto Montt", "Audax Italiano", "Rio Branco", "Magallanes", "Boston River", "Athletic Club (MG)", "Sud América", "Olimpia de Minas"],
    seniorApps: 850,
    seniorGoals: 432,
    internationalCaps: 70,
    internationalGoals: 26,
    majorHonours: ["Copa América Champion (2011)", "Guinness World Record for Most Professional Clubs (32)"],
    careerHighlights: [
      "Represented an official world-record 32 distinct professional football clubs across 11 countries.",
      "Scored the audacious chipped 'Panenka' penalty to beat Ghana in the 2010 World Cup quarter-final shootout.",
      "Nicknamed 'El Loco' across world football."
    ],
    cultTag: "Journeyman",
    vagueClues: [
      "Represented professional clubs in more than 10 different countries throughout his career.",
      "Scored over 400 total career goals across South America, Europe, and Central America.",
      "Featured in multiple FIFA World Cup tournament squads."
    ],
    mediumClues: [
      "Famously nicknamed 'El Loco' for his eccentric personality and daring style of play.",
      "Had a stint in Spanish football with Deportivo La Coruña and Real Sociedad.",
      "Played alongside Diego Forlán and Luis Suárez in an immortal national team era."
    ],
    revealingClues: [
      "Chipped the legendary Panenka penalty down the middle in the 2010 World Cup shootout against Ghana.",
      "Holds the Guinness World Record for representing 32 different professional clubs."
    ],
    uniqueSignatureClue: "The Uruguayan striker who holds the world record for 32 clubs and scored the 2010 Panenka vs Ghana.",
    popularityTier: "Hardcore"
  },
  {
    name: "Jay-Jay Okocha",
    nation: "Nigeria",
    confederation: "CAF",
    birthYear: 1973,
    position: "Midfielder",
    detailedRole: "Attacking Midfielder / Playmaker",
    era: "2000s",
    clubs: ["Borussia Neunkirchen", "Eintracht Frankfurt", "Fenerbahçe", "Paris Saint-Germain", "Bolton Wanderers", "Qatar SC", "Hull City"],
    seniorApps: 512,
    seniorGoals: 101,
    internationalCaps: 73,
    internationalGoals: 14,
    majorHonours: ["Olympic Gold Medal (1996)", "Africa Cup of Nations (1994)", "BBC African Footballer of the Year (2003, 2004)"],
    careerHighlights: [
      "Renowned as one of the greatest dribblers and flair playmakers in football history.",
      "Scored the iconic 1993 Bundesliga goal for Frankfurt where he turned Oliver Kahn and five defenders inside out.",
      "Mentored a young Ronaldinho during their overlapping stint at Paris Saint-Germain.",
      "Captained Sam Allardyce's Bolton Wanderers to a historic League Cup final and European qualification."
    ],
    cultTag: "Cult Hero",
    vagueClues: [
      "Played senior football in Germany, Turkey, France, and England.",
      "Wore the number 10 jersey and was renowned worldwide for unmatched street flair and dribbling trickery.",
      "Won an Olympic Gold medal during the 1990s."
    ],
    mediumClues: [
      "Humiliated legendary goalkeeper Oliver Kahn with a solo dribble for Eintracht Frankfurt in 1993.",
      "Served as a creative mentor to a young Ronaldinho at Paris Saint-Germain.",
      "Subject of the famous English terrace chant: 'So good they named him twice'."
    ],
    revealingClues: [
      "The Nigerian wizard who captained Bolton Wanderers alongside Youri Djorkaeff and Iván Campo.",
      "Led Nigeria's 'Super Eagles' to the 1994 AFCON title and 1996 Atlanta Olympic Gold."
    ],
    uniqueSignatureClue: "Augustine 'Jay-Jay' Okocha: so good they named him twice, Bolton and Nigeria wizard.",
    popularityTier: "Recognizable"
  },
  {
    name: "Juninho Pernambucano",
    nation: "Brazil",
    confederation: "CONMEBOL",
    birthYear: 1975,
    position: "Midfielder",
    detailedRole: "Central Midfielder / Set-Piece Specialist",
    era: "2000s",
    clubs: ["Sport Recife", "Vasco da Gama", "Lyon", "Al-Gharafa", "New York Red Bulls"],
    seniorApps: 624,
    seniorGoals: 153,
    internationalCaps: 40,
    internationalGoals: 6,
    majorHonours: ["7x Ligue 1 Consecutive Titles with Lyon (2002–2008)", "Copa Libertadores (1998 with Vasco)", "FIFA Confederations Cup (2005)"],
    careerHighlights: [
      "Widely considered the greatest free-kick taker in association football history with 77 official direct free-kick goals.",
      "Pioneered and perfected the modern 'knuckleball' free-kick technique adopted by Pirlo and Cristiano Ronaldo.",
      "Captained Olympique Lyonnais to 7 consecutive French Ligue 1 championships."
    ],
    cultTag: "Cult Hero",
    vagueClues: [
      "Won the Copa Libertadores before moving to Europe to dominate a top-5 league.",
      "Represented Brazil at the 2006 FIFA World Cup in Germany.",
      "Scored more than 70 direct free-kicks throughout his senior professional career."
    ],
    mediumClues: [
      "Captained a European club to seven consecutive domestic league championships in the 2000s.",
      "Pioneered the 'knuckleball' strike that eliminated spin and made the ball swerve unpredictably.",
      "Scored legendary Champions League free-kicks against Barcelona, Real Madrid, and Bayern Munich."
    ],
    revealingClues: [
      "The undisputed free-kick king of Olympique Lyonnais who scored 44 free-kicks for the French club alone.",
      "From Recife, Brazil, sharing a famous moniker with Middlesbrough's Juninho Paulista."
    ],
    uniqueSignatureClue: "Antônio Augusto Ribeiro Reis Jr., 'Juninho Pernambucano', undisputed king of the knuckleball free-kick for Lyon.",
    popularityTier: "Recognizable"
  },
  {
    name: "Nicolas Anelka",
    nation: "France",
    confederation: "UEFA",
    birthYear: 1979,
    position: "Forward",
    detailedRole: "Striker / Second Striker",
    era: "2000s",
    clubs: ["Paris Saint-Germain", "Arsenal", "Real Madrid", "Liverpool", "Manchester City", "Fenerbahçe", "Bolton Wanderers", "Chelsea", "Shanghai Shenhua", "Juventus", "West Bromwich Albion", "Mumbai City"],
    seniorApps: 669,
    seniorGoals: 210,
    internationalCaps: 69,
    internationalGoals: 14,
    majorHonours: ["UEFA Champions League (2000 with Real Madrid, 2012 with Chelsea)", "Premier League (1998 with Arsenal, 2010 with Chelsea)", "UEFA Euro 2000 Champion"],
    careerHighlights: [
      "Nicknamed 'Le Sulk' by English media during his volatile early career.",
      "Amassed over £100 million in combined transfer fees across moves to Arsenal, Real Madrid, PSG, Man City, and Chelsea.",
      "Won the Champions League with both Real Madrid (2000) and Chelsea (2012 squad member)."
    ],
    cultTag: "Journeyman",
    vagueClues: [
      "Won the UEFA European Championship with France and the Champions League with two different clubs.",
      "Played for four different Premier League clubs who have won the title.",
      "Accumulated more than 10 senior professional club moves in Europe and Asia."
    ],
    mediumClues: [
      "Earned the media moniker 'Le Sulk' early in his English career.",
      "Won the Premier League Golden Boot in 2008–09 with 19 goals.",
      "Scored crucial semi-final goals for Real Madrid against Bayern Munich in the 1999–2000 Champions League."
    ],
    revealingClues: [
      "Missed the decisive penalty in the torrential rain of Moscow for Chelsea against Man United in 2008.",
      "French journeyman forward who starred for Arsenal, Real Madrid, Liverpool, Man City, and Chelsea."
    ],
    uniqueSignatureClue: "Nicolas Anelka, the ultimate French mercenary forward who conquered Europe with Real Madrid and Chelsea.",
    popularityTier: "Recognizable"
  },
  {
    name: "Christian Vieri",
    nation: "Italy",
    confederation: "UEFA",
    birthYear: 1973,
    position: "Forward",
    detailedRole: "Center Forward / Poacher",
    era: "2000s",
    clubs: ["Torino", "Pisa", "Ravenna", "Venezia", "Atalanta", "Juventus", "Atlético Madrid", "Lazio", "Inter Milan", "AC Milan", "Monaco", "Sampdoria", "Fiorentina"],
    seniorApps: 476,
    seniorGoals: 236,
    internationalCaps: 49,
    internationalGoals: 23,
    majorHonours: ["World Transfer Record (£32m to Inter in 1999)", "Pichichi Trophy (1997–98: 24 goals in 24 games)", "Capocannoniere (2002–03)", "Serie A Footballer of the Year (1999)"],
    careerHighlights: [
      "Once the most expensive footballer on Earth when Massimo Moratti paid £32m (€49m) to bring him to Inter Milan in 1999.",
      "Won the Pichichi in Spain with Atlético Madrid scoring 24 goals in 24 appearances.",
      "Scored 9 World Cup goals across just 9 games for Italy (1998 and 2002), tied with Roberto Baggio and Paolo Rossi."
    ],
    cultTag: "Journeyman",
    vagueClues: [
      "Scored 9 goals in 9 matches across two FIFA World Cup tournaments.",
      "Played for 12 different Italian and European clubs across his career.",
      "Once broke the world transfer record fee in the late 1990s."
    ],
    mediumClues: [
      "Scored 24 goals in 24 matches for Atlético Madrid to win the Pichichi before instantly moving to Lazio.",
      "Formed an iconic, injury-curtailed strike partnership with Ronaldo Nazário at Inter Milan.",
      "Spent his childhood growing up in Sydney, Australia, where he initially played cricket."
    ],
    revealingClues: [
      "Nicknamed 'Bobo', the fearsome Italian number 9 who transferred to Inter Milan for a world-record £32m in 1999.",
      "Shares Italy's all-time World Cup scoring record with Paolo Rossi and Roberto Baggio."
    ],
    uniqueSignatureClue: "Christian 'Bobo' Vieri, Italy and Inter Milan's world-record powerhouse striker.",
    popularityTier: "Recognizable"
  },
  {
    name: "Dirk Kuyt",
    nation: "Netherlands",
    confederation: "UEFA",
    birthYear: 1980,
    position: "Forward",
    detailedRole: "Forward / Utility Winger / Wing-back",
    era: "2000s",
    clubs: ["Utrecht", "Feyenoord", "Liverpool", "Fenerbahçe", "Quick Boys"],
    seniorApps: 798,
    seniorGoals: 282,
    internationalCaps: 104,
    internationalGoals: 24,
    majorHonours: ["Eredivisie (2017 with Feyenoord)", "League Cup (2012 with Liverpool)", "World Cup Runner-up (2010)", "World Cup 3rd Place (2014)"],
    careerHighlights: [
      "Fabled for his superhuman stamina and work rate, transitioning from Dutch striker to right-winger and even wing-back under Louis van Gaal.",
      "Scored a famous Premier League hat-trick for Liverpool against Manchester United in 2011 from a combined distance of about 6 yards.",
      "Captained Feyenoord to their first league title in 18 years on the final day of 2016–17 by scoring a hat-trick at age 36."
    ],
    cultTag: "Cult Hero",
    vagueClues: [
      "Earned over 100 international caps for the Netherlands, appearing in a World Cup final.",
      "Began his career as a prolific central striker before becoming famous as a tireless workhorse winger.",
      "Scored in a UEFA Champions League final defeat in Athens."
    ],
    mediumClues: [
      "Scored a historic hat-trick against Manchester United in 2011 where all three goals were close-range tap-ins.",
      "Started as a wing-back at age 33 for Louis van Gaal at the 2014 World Cup in Brazil.",
      "Son of a fisherman from Katwijk aan Zee."
    ],
    revealingClues: [
      "Scored Liverpool's consolation header in the 2007 Champions League final against AC Milan.",
      "Scored a final-day hat-trick for Feyenoord to win the Eredivisie in 2017 before retiring."
    ],
    uniqueSignatureClue: "Dirk Kuyt, Liverpool and Feyenoord's tireless Dutch workhorse cult icon.",
    popularityTier: "Recognizable"
  },
  {
    name: "Shunsuke Nakamura",
    nation: "Japan",
    confederation: "AFC",
    birthYear: 1978,
    position: "Midfielder",
    detailedRole: "Playmaker / Left-Footed Free-Kick Specialist",
    era: "2000s",
    clubs: ["Yokohama F. Marinos", "Reggina", "Celtic", "Espanyol", "Júbilo Iwata", "Yokohama FC"],
    seniorApps: 755,
    seniorGoals: 131,
    internationalCaps: 98,
    internationalGoals: 24,
    majorHonours: ["3x Scottish Premier League (2006, 2007, 2008 with Celtic)", "SPFA Players' Player of the Year (2007)", "2x AFC Asian Cup Champion (2000, 2004)"],
    careerHighlights: [
      "First Asian footballer nominated for the Ballon d'Or (2007) and first to win Scottish Player of the Year.",
      "Scored an immortal 30-yard free-kick against Edwin van der Sar and Manchester United to seal Celtic's last-16 UCL place in 2006.",
      "Played professional football until age 44 in Japan."
    ],
    cultTag: "Continental Icon",
    vagueClues: [
      "Won the AFC Asian Cup twice and starred across Europe in Italy, Scotland, and Spain.",
      "Renowned worldwide for an infallible left-footed set-piece technique.",
      "Named player of the year in a major European league in 2007."
    ],
    mediumClues: [
      "Became the first Japanese player to score in the UEFA Champions League.",
      "Played for Reggina in Serie A before moving to the Scottish Premiership.",
      "Scored stunning set-piece goals home and away against Manchester United in the 2006–07 UCL group stage."
    ],
    revealingClues: [
      "The Celtic FC number 25 left-footed icon celebrated with green-and-white hoops across Glasgow.",
      "Scored the title-winning free-kick against Kilmarnock in 2007."
    ],
    uniqueSignatureClue: "Shunsuke Nakamura, Japan and Celtic's magical left-footed free-kick maestro.",
    popularityTier: "Recognizable"
  },

  // ==========================================
  // 2. GOALSCORING GOALKEEPERS & TITANS
  // ==========================================
  {
    name: "Rogério Ceni",
    nation: "Brazil",
    confederation: "CONMEBOL",
    birthYear: 1973,
    position: "Goalkeeper",
    detailedRole: "Sweeper-Keeper / Set-Piece Taker",
    era: "2000s",
    clubs: ["Sinop", "São Paulo"],
    seniorApps: 1237,
    seniorGoals: 131,
    internationalCaps: 17,
    internationalGoals: 0,
    majorHonours: ["FIFA World Cup (2002 squad)", "3x Copa Libertadores", "FIFA Club World Cup (2005)", "3x Brazilian Série A (2006, 2007, 2008)"],
    careerHighlights: [
      "All-time record goalscorer among goalkeepers in football history with 131 official goals (69 penalties, 61 free-kicks, 1 open play).",
      "Played 1,237 official matches for São Paulo FC over 25 years (1990–2015).",
      "Produced a man-of-the-match performance with impossible saves to defeat European champions Liverpool 1-0 in the 2005 Club World Cup final."
    ],
    cultTag: "Goalscoring Goalkeeper",
    vagueClues: [
      "Spent an entire 25-year professional career almost exclusively at a single South American club.",
      "Won the 2002 World Cup with Brazil as a squad goalkeeper.",
      "Has scored more goals than most professional midfielders in the modern era."
    ],
    mediumClues: [
      "Scored 131 official goals despite playing between the posts.",
      "Produced a historic goalkeeping masterclass to deny Liverpool in the 2005 FIFA Club World Championship final in Yokohama.",
      "Expert taker of both direct free-kicks and penalties."
    ],
    revealingClues: [
      "São Paulo's immortal captain who holds the Guinness record for most goals scored by a goalkeeper (131 goals in 1,237 games)."
    ],
    uniqueSignatureClue: "Rogério Ceni, the record-breaking Brazilian goalkeeper who scored 131 career goals for São Paulo.",
    popularityTier: "Hardcore"
  },
  {
    name: "José Luis Chilavert",
    nation: "Paraguay",
    confederation: "CONMEBOL",
    birthYear: 1965,
    position: "Goalkeeper",
    detailedRole: "Goalkeeper / Captain / Free-Kick Taker",
    era: "1990s",
    clubs: ["Sportivo Luqueño", "Guaraní", "San Lorenzo", "Real Zaragoza", "Vélez Sarsfield", "Strasbourg", "Peñarol"],
    seniorApps: 728,
    seniorGoals: 67,
    internationalCaps: 74,
    internationalGoals: 8,
    majorHonours: ["3x IFFHS World's Best Goalkeeper (1995, 1997, 1998)", "Copa Libertadores (1994)", "Intercontinental Cup (1994 with Vélez against AC Milan)"],
    careerHighlights: [
      "Scored 67 career goals, including 8 international goals for Paraguay.",
      "Only goalkeeper in football history to score a hat-trick in a single professional match (for Vélez vs Ferro Carril Oeste in 1999, all penalties).",
      "First goalkeeper to take direct free-kicks in the FIFA World Cup finals (1998 in France)."
    ],
    cultTag: "Goalscoring Goalkeeper",
    vagueClues: [
      "Named IFFHS World's Best Goalkeeper on three separate occasions in the 1990s.",
      "Scored 8 international goals for his country in World Cup qualifiers and friendlies.",
      "Captained his nation at the 1998 and 2002 FIFA World Cups."
    ],
    mediumClues: [
      "The only goalkeeper in world football history to score a hat-trick in a single match.",
      "Shut out Fabio Capello's AC Milan in Tokyo to win the 1994 Intercontinental Cup for Vélez Sarsfield.",
      "Famously fired a thunderous free-kick that rattled the crossbar against Bulgaria at France 1998."
    ],
    revealingClues: [
      "Paraguay's fierce bulldog goalkeeper with 67 career goals and a fiery temperament.",
      "Scored 48 goals for Argentine side Vélez Sarsfield."
    ],
    uniqueSignatureClue: "José Luis Chilavert, Paraguay's iconic hat-trick scoring, free-kick taking goalkeeper.",
    popularityTier: "Hardcore"
  },
  {
    name: "René Higuita",
    nation: "Colombia",
    confederation: "CONMEBOL",
    birthYear: 1966,
    position: "Goalkeeper",
    detailedRole: "Sweeper-Keeper / Showman",
    era: "1990s",
    clubs: ["Millonarios", "Atlético Nacional", "Real Valladolid", "Veracruz", "Independiente Medellín", "Junior", "Deportivo Pereira"],
    seniorApps: 450,
    seniorGoals: 43,
    internationalCaps: 68,
    internationalGoals: 3,
    majorHonours: ["Copa Libertadores (1989 with Atlético Nacional)", "Copa América 3rd Place (1987, 1993, 1995)"],
    careerHighlights: [
      "Pioneered the modern sweeper-keeper archetype, acting as a free sweeper outside his box in the 1990 World Cup.",
      "Invented the immortal 'Scorpion Kick' save at Wembley Stadium against England in September 1995.",
      "Scored 43 professional goals from penalties and free-kicks."
    ],
    cultTag: "Cult Hero",
    vagueClues: [
      "Starred for Colombia alongside Carlos Valderrama during their 1990s golden generation.",
      "Scored over 40 professional career goals despite playing in goal.",
      "Nicknamed 'El Loco' in South American football."
    ],
    mediumClues: [
      "Caught in possession 35 yards from goal by Roger Milla in the 1990 World Cup round of 16.",
      "Won the 1989 Copa Libertadores with Atlético Nacional after saving 4 penalties in the shootout.",
      "His high-risk sweeper play influenced FIFA to adopt the back-pass rule in 1992."
    ],
    revealingClues: [
      "Famous for clearing Jamie Redknapp's cross with an acrobatic 'Scorpion Kick' at Wembley Stadium in 1995.",
      "Wild-haired Colombian goalkeeper celebrated as one of the most eccentric showmen in history."
    ],
    uniqueSignatureClue: "René Higuita, Colombia's legendary goalkeeper famous for the 1995 Wembley Scorpion Kick.",
    popularityTier: "Recognizable"
  },

  // ==========================================
  // 3. AFRICAN CONTINENTAL LEGENDS
  // ==========================================
  {
    name: "Roger Milla",
    nation: "Cameroon",
    confederation: "CAF",
    birthYear: 1952,
    position: "Forward",
    detailedRole: "Striker / Poacher",
    era: "1990s",
    clubs: ["Éclair de Douala", "Léopards Douala", "Tonnerre Yaoundé", "Valenciennes", "Monaco", "Bastia", "Saint-Étienne", "Montpellier", "JS Saint-Pierroise", "Pelita Jaya"],
    seniorApps: 480,
    seniorGoals: 215,
    internationalCaps: 77,
    internationalGoals: 43,
    majorHonours: ["2x Africa Cup of Nations (1984, 1988)", "2x African Footballer of the Year (1976, 1990)", "All-Time Oldest World Cup Goalscorer (42 years, 39 days)"],
    careerHighlights: [
      "Led Cameroon to the 1990 World Cup quarter-finals, the first African nation in history to reach the final eight.",
      "Celebrated every goal by running to the corner flag and dancing the Makossa, revolutionizing football celebrations.",
      "Became the oldest goalscorer in World Cup history at USA 1994, scoring against Russia at age 42."
    ],
    cultTag: "Continental Icon",
    vagueClues: [
      "Won the African Footballer of the Year award in two different decades (1976 and 1990).",
      "Scored goals in two separate FIFA World Cup tournaments in the 1990s.",
      "Played top-flight football in France for Monaco, Bastia, and Saint-Étienne."
    ],
    mediumClues: [
      "Came out of semi-retirement on the island of Réunion at age 38 after a personal plea from his country's president.",
      "Scored 4 goals at Italia '90 coming exclusively off the bench as a super-sub.",
      "Pioneered the corner-flag dance celebration that captivated the world in 1990."
    ],
    revealingClues: [
      "Holds the record as the oldest goalscorer in FIFA World Cup history (42 years, 39 days vs Russia in 1994).",
      "Cameroonian hero whose goals propelled the Indomitable Lions to the 1990 quarter-finals."
    ],
    uniqueSignatureClue: "Roger Milla, Cameroon's corner-flag dancing hero and oldest World Cup goalscorer in history.",
    popularityTier: "Household"
  },
  {
    name: "George Weah",
    nation: "Liberia",
    confederation: "CAF",
    birthYear: 1966,
    position: "Forward",
    detailedRole: "Complete Center Forward",
    era: "1990s",
    clubs: ["Mighty Barrolle", "Invincible Eleven", "Tonnerre Yaoundé", "Monaco", "Paris Saint-Germain", "AC Milan", "Chelsea", "Manchester City", "Marseille", "Al-Jazira"],
    seniorApps: 478,
    seniorGoals: 193,
    internationalCaps: 75,
    internationalGoals: 18,
    majorHonours: ["Ballon d'Or (1995 - Only African winner in history)", "FIFA World Player of the Year (1995)", "3x African Footballer of the Year (1989, 1994, 1995)", "2x Serie A Titles with AC Milan"],
    careerHighlights: [
      "The only African player in history to win the Ballon d'Or and FIFA World Player of the Year (1995).",
      "Scored one of the greatest solo goals in Serie A history for AC Milan against Verona in 1996, running box-to-box past 7 players.",
      "Later served as the 25th President of Liberia (2018–2024)."
    ],
    cultTag: "Continental Icon",
    vagueClues: [
      "Discovered in Cameroon by Arsène Wenger, who brought him to European football at Monaco in 1988.",
      "Played for both Paris Saint-Germain and AC Milan in the 1990s.",
      "Served as head of state of his home country after retiring from professional sports."
    ],
    mediumClues: [
      "Scored a legendary 90-meter coast-to-coast solo goal against Hellas Verona at the San Siro in 1996.",
      "Won the FA Cup with Chelsea in 2000 during a brief Premier League loan spell.",
      "Personally financed his national team's travel, kit, and wages for World Cup qualification matches."
    ],
    revealingClues: [
      "The first and only African footballer ever to win the Ballon d'Or (1995).",
      "Liberian football deity who was elected President of Liberia in 2017."
    ],
    uniqueSignatureClue: "George Weah, the 1995 Ballon d'Or laureate from Liberia who became President of his country.",
    popularityTier: "Household"
  },
  {
    name: "Mohamed Aboutrika",
    nation: "Egypt",
    confederation: "CAF",
    birthYear: 1978,
    position: "Midfielder",
    detailedRole: "Attacking Midfielder / Number 10",
    era: "2000s",
    clubs: ["Tersana", "Al Ahly", "Baniyas"],
    seniorApps: 400,
    seniorGoals: 167,
    internationalCaps: 100,
    internationalGoals: 38,
    majorHonours: ["2x Africa Cup of Nations (2006, 2008)", "5x CAF Champions League (2005, 2006, 2008, 2012, 2013)", "7x Egyptian Premier League Titles", "FIFA Club World Cup Bronze Medal (2006)"],
    careerHighlights: [
      "Revered as 'The Magician' and 'Saint of African Football', choosing to spend his peak career in Cairo rather than moving to Europe.",
      "Scored the winning penalty in the 2006 AFCON final shootout and the winning goal in the 2008 AFCON final against Cameroon.",
      "Top scorer at the 2006 FIFA Club World Cup with Al Ahly."
    ],
    cultTag: "Continental Icon",
    vagueClues: [
      "Accumulated 100 caps for Egypt and won two consecutive Africa Cup of Nations trophies.",
      "Won 5 CAF Champions League titles with the most decorated club in Africa.",
      "Consistently voted among the top African footballers despite never playing for a European club."
    ],
    mediumClues: [
      "Scored the 77th-minute winner against Cameroon in the 2008 AFCON final in Accra.",
      "Top goalscorer at the 2006 FIFA Club World Cup with Al Ahly.",
      "Known as 'El Magico' or 'The Smiling Assassin' across Arab and African football."
    ],
    revealingClues: [
      "Al Ahly's beloved talismanic number 22 who steered Egypt's golden generation under Hassan Shehata.",
      "Famed for revealing a 'Sympathize with Gaza' shirt during the 2008 AFCON tournament."
    ],
    uniqueSignatureClue: "Mohamed Aboutrika, Al Ahly and Egypt's 'Magician' who ruled African football in the 2000s.",
    popularityTier: "Hardcore"
  },
  {
    name: "Rabah Madjer",
    nation: "Algeria",
    confederation: "CAF",
    birthYear: 1958,
    position: "Forward",
    detailedRole: "Forward / Winger",
    era: "1980s",
    clubs: ["NA Hussein Dey", "Racing Paris", "Tours", "Porto", "Valencia", "Qatar SC"],
    seniorApps: 345,
    seniorGoals: 147,
    internationalCaps: 86,
    internationalGoals: 28,
    majorHonours: ["European Cup Champion (1987 with Porto)", "Intercontinental Cup (1987)", "African Footballer of the Year (1987)", "Africa Cup of Nations (1990)"],
    careerHighlights: [
      "Scored one of the most famous backheels in football history in the 1987 European Cup final to beat Bayern Munich 2-1.",
      "Scored Algeria's opening goal in their shock 2-1 victory over West Germany at the 1982 World Cup in Gijón.",
      "In French and Portuguese football, a backheel goal is colloquially known as a 'Madjer'."
    ],
    cultTag: "Continental Icon",
    vagueClues: [
      "Scored in both a European Cup final and an Intercontinental Cup final in the same calendar year.",
      "Starred for Algeria at the 1982 World Cup, helping defeat European champions West Germany.",
      "Won African Footballer of the Year in 1987."
    ],
    mediumClues: [
      "His signature backheel in the 1987 final gave his club its first-ever European Cup victory over Bayern Munich.",
      "In French football culture, any cheeky backheel finish is named after him.",
      "Coached the Algerian national team on three separate occasions after retiring."
    ],
    revealingClues: [
      "The Porto and Algeria icon whose 1987 European Cup backheel against Bayern is etched into football mythology.",
      "First Algerian and Arab player to win the European Cup."
    ],
    uniqueSignatureClue: "Rabah Madjer, the Algerian Porto wizard whose 1987 backheel against Bayern named a whole skill after him.",
    popularityTier: "Hardcore"
  },

  // ==========================================
  // 4. SOUTH AMERICAN TITANS & ICONS
  // ==========================================
  {
    name: "Zico",
    nation: "Brazil",
    confederation: "CONMEBOL",
    birthYear: 1953,
    position: "Midfielder",
    detailedRole: "Attacking Midfielder / Trequartista",
    era: "1980s",
    clubs: ["Flamengo", "Udinese", "Kashima Antlers"],
    seniorApps: 698,
    seniorGoals: 476,
    internationalCaps: 71,
    internationalGoals: 48,
    majorHonours: ["Copa Libertadores (1981)", "Intercontinental Cup (1981 with Flamengo)", "3x South American Footballer of the Year (1977, 1981, 1982)", "4x Brazilian Série A"],
    careerHighlights: [
      "Nicknamed 'The White Pelé', revered as one of the greatest passers, dribblers, and free-kick takers of all time.",
      "Dismantled Bob Paisley's European champions Liverpool 3-0 in Tokyo to win the 1981 Intercontinental Cup with Flamengo.",
      "Orchestrated the legendary Brazil 1982 World Cup midfield alongside Sócrates, Falcão, and Toninho Cerezo.",
      "Pioneered Japanese professional football by launching the J.League with Kashima Antlers in the 1990s."
    ],
    cultTag: "One-Club Legend",
    vagueClues: [
      "Scored 48 goals in 71 matches for Brazil, making him one of their all-time leading scorers.",
      "Named South American Footballer of the Year three times in the 1970s and 1980s.",
      "Starred in the 1982 World Cup team widely hailed as the greatest side never to win the tournament."
    ],
    mediumClues: [
      "Nicknamed 'The White Pelé' for his extraordinary vision and scoring record from midfield.",
      "Led Flamengo to victory over Liverpool in Tokyo to become world club champions in 1981.",
      "Had a celebrated two-season spell in Serie A with Udinese, narrowly missing the Capocannoniere to Platini."
    ],
    revealingClues: [
      "Arthur Antunes Coimbra, beloved king of Flamengo's Maracanã who later managed Japan at the 2006 World Cup.",
      "Master of the dead ball who scored over 100 career free-kicks."
    ],
    uniqueSignatureClue: "Zico ('The White Pelé'), Flamengo and Brazil's maestro who defined the 1982 Jogo Bonito.",
    popularityTier: "Household"
  },
  {
    name: "Sócrates",
    nation: "Brazil",
    confederation: "CONMEBOL",
    birthYear: 1954,
    position: "Midfielder",
    detailedRole: "Central Playmaker / Deep Midfielder",
    era: "1980s",
    clubs: ["Botafogo-SP", "Corinthians", "Fiorentina", "Flamengo", "Santos", "Garforth Town"],
    seniorApps: 540,
    seniorGoals: 207,
    internationalCaps: 60,
    internationalGoals: 22,
    majorHonours: ["South American Footballer of the Year (1983)", "3x Campeonato Paulista", "Pelé FIFA 100"],
    careerHighlights: [
      "A qualified medical doctor who never gave up medicine while captaining Brazil at the 1982 World Cup.",
      "Co-founded the 'Corinthians Democracy' movement during Brazil's military dictatorship, requiring all club decisions (from lineups to meal times) to be decided by equal vote.",
      "Famed for taking penalties without a run-up and executing no-look backheels with both feet."
    ],
    cultTag: "Continental Icon",
    vagueClues: [
      "Captained Brazil at the 1982 FIFA World Cup in Spain.",
      "Held a full degree in medicine and practiced as a physician after his football career.",
      "Took part in political resistance against a military dictatorship through his football club."
    ],
    mediumClues: [
      "Famous for taking penalties standing directly in front of the ball without a traditional run-up.",
      "Pioneered the 'Democracia Corinthiana' movement where players and kit-men voted equally on tactics.",
      "Tall, bearded intellectual midfielder renowned for telepathic backheel passes."
    ],
    revealingClues: [
      "Dr. Sócrates Brasileiro Sampaio de Souza Vieira de Oliveira, elder brother of 1994 World Cup winner Raí.",
      "Corinthians and Brazil's iconic doctor-philosopher-captain."
    ],
    uniqueSignatureClue: "Dr. Sócrates, Brazil's chain-smoking physician, philosopher, and captain of the 1982 World Cup masterpiece.",
    popularityTier: "Household"
  },
  {
    name: "Enzo Francescoli",
    nation: "Uruguay",
    confederation: "CONMEBOL",
    birthYear: 1961,
    position: "Forward",
    detailedRole: "Attacking Midfielder / Second Striker",
    era: "1990s",
    clubs: ["Montevideo Wanderers", "River Plate", "Racing Club Paris", "Marseille", "Cagliari", "Torino"],
    seniorApps: 592,
    seniorGoals: 242,
    internationalCaps: 73,
    internationalGoals: 17,
    majorHonours: ["3x Copa América Champion (1983, 1987, 1995)", "Copa Libertadores (1996 with River Plate)", "2x South American Footballer of the Year (1984, 1995)"],
    careerHighlights: [
      "Nicknamed 'El Príncipe' (The Prince) for his regal posture, supreme elegance, and effortless ball control.",
      "The boyhood idol of Zinedine Zidane, who named his eldest son Enzo in Francescoli's honor.",
      "Captained River Plate to the 1996 Copa Libertadores title alongside young talents Hernán Crespo and Ariel Ortega."
    ],
    cultTag: "Continental Icon",
    vagueClues: [
      "Won the Copa América three times with Uruguay across three different decades.",
      "Named South American Footballer of the Year in both 1984 and 1995.",
      "Spent his peak European seasons in France with Racing Paris and Marseille, and in Italy with Cagliari."
    ],
    mediumClues: [
      "Revered in Buenos Aires as 'El Príncipe' for his fluid and majestic elegance on the pitch.",
      "The ultimate childhood footballing hero of French maestro Zinedine Zidane.",
      "Led River Plate to victory over América de Cali in the 1996 Copa Libertadores final."
    ],
    revealingClues: [
      "Uruguayan number 10 icon who wore the diagonal red sash of River Plate with unmatched distinction.",
      "Zinedine Zidane famously slept in Francescoli's River Plate shirt as a teenager."
    ],
    uniqueSignatureClue: "Enzo Francescoli ('El Príncipe'), River Plate and Uruguay's elegant icon who inspired Zinedine Zidane.",
    popularityTier: "Hardcore"
  },
  {
    name: "Elías Figueroa",
    nation: "Chile",
    confederation: "CONMEBOL",
    birthYear: 1946,
    position: "Defender",
    detailedRole: "Sweeper / Libero",
    era: "1970s",
    clubs: ["Unión La Calera", "Santiago Wanderers", "Peñarol", "Internacional", "Palestino", "Fort Lauderdale Strikers", "Colo-Colo"],
    seniorApps: 620,
    seniorGoals: 34,
    internationalCaps: 47,
    internationalGoals: 2,
    majorHonours: ["3x Consecutive South American Footballer of the Year (1974, 1975, 1976)", "2x Brazilian Série A (1975, 1976)", "2x Uruguayan Primera División (1967, 1968)"],
    careerHighlights: [
      "Widely recognized by historians as the greatest South American center-back in football history.",
      "Only defender in history to win South American Footballer of the Year three times in a row, edging out Pelé, Zico, and Rivelino.",
      "Scored the famous 'Gol Iluminado' (Illuminated Goal) in the 1975 Brazilian championship final, headed through a single ray of sunlight at the Beira-Rio."
    ],
    cultTag: "Defensive Titan",
    vagueClues: [
      "Won the South American Footballer of the Year award three consecutive times in the 1970s.",
      "Played in three FIFA World Cups (1966, 1974, 1982) as captain of his national team.",
      "Dominated both Uruguayan and Brazilian domestic leagues with Peñarol and Internacional."
    ],
    mediumClues: [
      "Famous quote by Pelé: 'Figueroa is the only defender who ever made me look normal.'",
      "Scored the mystical 'Gol Iluminado' through a single beam of sunshine to win the 1975 Brazilian Série A.",
      "Revered in Porto Alegre as Internacional's greatest-ever player."
    ],
    revealingClues: [
      "Chile's undisputed greatest footballer in history, known simply as 'Don Elías'.",
      "The imperial libero who captained Chile at Germany 1974."
    ],
    uniqueSignatureClue: "Don Elías Figueroa, Chile's legendary libero and 3-time South American Footballer of the Year.",
    popularityTier: "Obscure"
  },
  {
    name: "Teófilo Cubillas",
    nation: "Peru",
    confederation: "CONMEBOL",
    birthYear: 1949,
    position: "Midfielder",
    detailedRole: "Attacking Midfielder / Inside Forward",
    era: "1970s",
    clubs: ["Alianza Lima", "Basel", "Porto", "Fort Lauderdale Strikers", "South Florida Sun", "Miami Sharks"],
    seniorApps: 546,
    seniorGoals: 268,
    internationalCaps: 81,
    internationalGoals: 26,
    majorHonours: ["Copa América Champion (1975)", "South American Footballer of the Year (1972)", "10 FIFA World Cup Goals across 1970 and 1978 tournaments"],
    careerHighlights: [
      "One of only three players in World Cup history (along with Miroslav Klose and Thomas Müller) to score 5 or more goals in two separate tournaments (1970 and 1978).",
      "Scored the famous outside-of-the-boot free-kick around the wall against Scotland at the 1978 World Cup in Argentina.",
      "Pelé famously declared: 'Do not worry about my retirement, for I have a worthy successor: Teófilo Cubillas.'"
    ],
    cultTag: "Continental Icon",
    vagueClues: [
      "Scored 10 career FIFA World Cup goals, including 5 goals in two separate tournaments.",
      "Won the Copa América in 1975, defeating Colombia in the final.",
      "Named South American Footballer of the Year in 1972 ahead of Pelé and Jairzinho."
    ],
    mediumClues: [
      "Scored an extraordinary outside-of-the-boot free-kick against Scotland's Alan Rough at the 1978 World Cup.",
      "Formed an unforgettable Peru side with Héctor Chumpitaz and Hugo Sotil in the 1970s.",
      "Nicknamed 'El Nene' (The Kid) in Lima, where he debuted for Alianza Lima at age 16."
    ],
    revealingClues: [
      "Peru's undisputed greatest footballer of all time, whose diagonal sash jersey became iconic at Mexico 1970 and Argentina 1978."
    ],
    uniqueSignatureClue: "Teófilo Cubillas ('El Nene'), Peru's legendary number 10 and 10-goal World Cup virtuoso.",
    popularityTier: "Hardcore"
  },

  // ==========================================
  // 5. ASIAN & OCEANIC PIONEERS
  // ==========================================
  {
    name: "Cha Bum-kun",
    nation: "South Korea",
    confederation: "AFC",
    birthYear: 1953,
    position: "Forward",
    detailedRole: "Winger / Striker",
    era: "1980s",
    clubs: ["Air Force FC", "SV Darmstadt 98", "Eintracht Frankfurt", "Bayer Leverkusen"],
    seniorApps: 372,
    seniorGoals: 121,
    internationalCaps: 136,
    internationalGoals: 58,
    majorHonours: ["2x UEFA Cup Champion (1980 with Frankfurt, 1988 with Leverkusen)", "DFB-Pokal (1981)", "AFC Asian Player of the Century (IFFHS)"],
    careerHighlights: [
      "Pioneered Asian players in European football, scoring 98 Bundesliga goals without taking a single penalty.",
      "Won the UEFA Cup with two different German clubs: Eintracht Frankfurt (1980) and Bayer Leverkusen (1988).",
      "Nicknamed 'Cha Boom' by German fans for his explosive pace and devastating shooting power."
    ],
    cultTag: "Continental Icon",
    vagueClues: [
      "Won two European trophies (UEFA Cups) with two different clubs from the same country in the 1980s.",
      "Named Asian Player of the Century by the IFFHS.",
      "Scored nearly 100 goals in the German Bundesliga without ever taking penalties."
    ],
    mediumClues: [
      "Nicknamed 'Cha Boom' by German supporters who were astonished by his athletic speed and thunderous shooting.",
      "Scored the dramatic 81st-minute equalizer for Bayer Leverkusen in the 1988 UEFA Cup final comeback vs Espanyol.",
      "Lothar Matthäus once described him as 'the best attacker in the world' during his peak."
    ],
    revealingClues: [
      "South Korea's trailblazing forward who ruled the Bundesliga in the 1980s and father of World Cup player Cha Du-ri.",
      "All-time leading goalscorer for the South Korean national team with 58 goals."
    ],
    uniqueSignatureClue: "Cha Bum-kun ('Cha Boom'), South Korea's pioneer who conquered Germany and won 2 UEFA Cups.",
    popularityTier: "Hardcore"
  },
  {
    name: "Hidetoshi Nakata",
    nation: "Japan",
    confederation: "AFC",
    birthYear: 1977,
    position: "Midfielder",
    detailedRole: "Central Attacking Midfielder",
    era: "2000s",
    clubs: ["Bellmare Hiratsuka", "Perugia", "Roma", "Parma", "Bologna", "Fiorentina", "Bolton Wanderers"],
    seniorApps: 388,
    seniorGoals: 56,
    internationalCaps: 77,
    internationalGoals: 11,
    majorHonours: ["Serie A Scudetto (2001 with Roma)", "Coppa Italia (2002 with Parma)", "2x Asian Footballer of the Year (1997, 1998)", "Nominated 3x for Ballon d'Or"],
    careerHighlights: [
      "First Japanese football superstar to achieve mainstream European cultural prominence.",
      "Came off the bench for Francesco Totti to score a crucial 25-yard screamer against Juventus, sealing Roma's 2001 Scudetto.",
      "Shocked world football by retiring from the game at just 29 years old after the 2006 World Cup."
    ],
    cultTag: "Continental Icon",
    vagueClues: [
      "Won the Italian Serie A Scudetto in 2001 playing alongside Francesco Totti and Gabriel Batistuta.",
      "Named Asian Footballer of the Year twice in the late 1990s.",
      "Shocked the world by retiring from all professional football at the age of 29."
    ],
    mediumClues: [
      "Scored twice on his Serie A debut for minnows Perugia against Juventus in 1998.",
      "Scored and equalized against Juventus in Turin to virtually clinch the 2000–01 league title for Fabio Capello's Roma.",
      "Known as an international fashion icon and cultural ambassador after his retirement."
    ],
    revealingClues: [
      "Japan's premier football superstar of the 1998, 2002, and 2006 World Cups who famously wore the number 7.",
      "Played for Perugia, Roma, Parma, and finished his career on loan at Bolton Wanderers."
    ],
    uniqueSignatureClue: "Hidetoshi Nakata, the trailblazing Japanese playmaker who won the Scudetto with Roma and retired at 29.",
    popularityTier: "Recognizable"
  },
  {
    name: "Wynton Rufer",
    nation: "New Zealand",
    confederation: "OFC",
    birthYear: 1962,
    position: "Forward",
    detailedRole: "Striker",
    era: "1990s",
    clubs: ["Stop Out", "Wellington Diamond Harbour", "Miramar Rangers", "Zürich", "Aarau", "Grasshoppers", "Werder Bremen", "JEF United", "Kaiserslautern", "Central United", "Football Kingz"],
    seniorApps: 540,
    seniorGoals: 224,
    internationalCaps: 23,
    internationalGoals: 12,
    majorHonours: ["European Cup Winners' Cup (1992 with Werder Bremen)", "Bundesliga Champion (1993)", "2x DFB-Pokal", "Oceania Footballer of the Century (IFFHS)"],
    careerHighlights: [
      "Voted Oceania Footballer of the Century by the IFFHS.",
      "Scored the second goal in the 1992 European Cup Winners' Cup final in Lisbon as Werder Bremen beat Monaco 2-0.",
      "Top goalscorer in the 1993–94 UEFA Champions League with 8 goals, tied with Hristo Stoichkov."
    ],
    cultTag: "Continental Icon",
    vagueClues: [
      "Won a major European trophy with a German club in the 1990s.",
      "Named Oceania Footballer of the Century by international football historians.",
      "Finished as joint-top goalscorer of the UEFA Champions League in 1993–94."
    ],
    mediumClues: [
      "Played for New Zealand's 'All Whites' at their debut 1982 FIFA World Cup in Spain.",
      "Scored in the 1992 European Cup Winners' Cup final against Arsène Wenger's Monaco.",
      "Spearheaded Otto Rehhagel's memorable Werder Bremen side alongside Andreas Herzog."
    ],
    revealingClues: [
      "New Zealand's undisputed greatest-ever footballer who won the Bundesliga and Cup Winners' Cup with Werder Bremen.",
      "Known affectionately as 'Kiwi' throughout German football."
    ],
    uniqueSignatureClue: "Wynton Rufer, New Zealand's Oceania Player of the Century and Werder Bremen European champion.",
    popularityTier: "Obscure"
  },

  // ==========================================
  // 6. HISTORICAL ERAS (1930s–1970s)
  // ==========================================
  {
    name: "Giuseppe Meazza",
    nation: "Italy",
    confederation: "UEFA",
    birthYear: 1910,
    position: "Forward",
    detailedRole: "Inside Forward / Striker",
    era: "all",
    clubs: ["Inter Milan", "AC Milan", "Juventus", "Varese", "Atalanta"],
    seniorApps: 518,
    seniorGoals: 311,
    internationalCaps: 53,
    internationalGoals: 33,
    majorHonours: ["2x FIFA World Cup Champion (1934, 1938)", "World Cup Golden Ball (1934)", "3x Serie A Titles with Inter Milan", "3x Capocannoniere"],
    careerHighlights: [
      "One of only four players to start and win two World Cup finals (1934 and 1938), captaining Italy to the 1938 title in Paris.",
      "Milan's legendary Stadio San Siro was officially renamed Stadio Giuseppe Meazza in his honor in 1980.",
      "Scored a penalty against Brazil in the 1938 World Cup semi-final while holding up his shorts after the elastic snapped."
    ],
    cultTag: "Continental Icon",
    vagueClues: [
      "Won back-to-back FIFA World Cups as a key attacker and captain in the 1930s.",
      "Scored over 300 career goals in Italian football before 1950.",
      "A world-famous European football stadium is officially named in his honor."
    ],
    mediumClues: [
      "Starred under legendary manager Vittorio Pozzo in the 1934 and 1938 triumphs.",
      "Famously scored a 1938 World Cup semi-final penalty while holding his broken shorts with his left hand.",
      "All-time top goalscorer for Inter Milan with 284 goals."
    ],
    revealingClues: [
      "The Italian football icon after whom the San Siro stadium in Milan is officially named.",
      "Captained the Azzurri to glory at the 1938 World Cup in France."
    ],
    uniqueSignatureClue: "Giuseppe Meazza, 2-time World Cup champion and namesake of Milan's iconic San Siro stadium.",
    popularityTier: "Hardcore"
  },
  {
    name: "Raymond Kopa",
    nation: "France",
    confederation: "UEFA",
    birthYear: 1931,
    position: "Midfielder",
    detailedRole: "Attacking Playmaker / Right Inside Forward",
    era: "all",
    clubs: ["Angers", "Reims", "Real Madrid"],
    seniorApps: 541,
    seniorGoals: 123,
    internationalCaps: 45,
    internationalGoals: 18,
    majorHonours: ["Ballon d'Or Winner (1958)", "3x European Cup Champion (1957, 1958, 1959 with Real Madrid)", "World Cup 3rd Place & Best Player (1958)", "4x French Division 1"],
    careerHighlights: [
      "First French player to win the Ballon d'Or (1958).",
      "Won three consecutive European Cups as the creative engine of Real Madrid alongside Alfredo Di Stéfano and Ferenc Puskás.",
      "Orchestrated France's sensational 1958 World Cup campaign, supplying the passes for Just Fontaine's record 13 goals."
    ],
    cultTag: "Continental Icon",
    vagueClues: [
      "Won three consecutive European Cups with Real Madrid in the 1950s.",
      "Won the Ballon d'Or in 1958 and stood on the podium four consecutive times (1956–1959).",
      "Born to Polish immigrant parents and worked in coal mines as a teenager, losing a finger in an accident."
    ],
    mediumClues: [
      "Formed the legendary strike force of Real Madrid with Di Stéfano, Puskás, and Gento.",
      "Provided the assists for Just Fontaine's unmatched 13-goal tournament at Sweden 1958.",
      "Nicknamed 'Little Napoleon' by the British press for his peerless spatial command and dribbling."
    ],
    revealingClues: [
      "The first French winner of the Ballon d'Or (1958), born Raymond Kopaszewski.",
      "Led Stade de Reims to the inaugural 1956 European Cup final before transferring to Real Madrid."
    ],
    uniqueSignatureClue: "Raymond Kopa ('Little Napoleon'), France's first Ballon d'Or winner and Real Madrid 3-time European champion.",
    popularityTier: "Hardcore"
  },
  {
    name: "Garrincha",
    nation: "Brazil",
    confederation: "CONMEBOL",
    birthYear: 1933,
    position: "Forward",
    detailedRole: "Right Winger",
    era: "all",
    clubs: ["Botafogo", "Corinthians", "Portuguesa Santista", "Flamengo", "Red Star Paris", "Olaria"],
    seniorApps: 450,
    seniorGoals: 160,
    internationalCaps: 50,
    internationalGoals: 12,
    majorHonours: ["2x FIFA World Cup Champion (1958, 1962)", "World Cup Golden Boot & Golden Ball (1962)", "World Team of the 20th Century"],
    careerHighlights: [
      "Virtually single-handedly carried Brazil to victory at the 1962 World Cup after Pelé was injured in the second group game.",
      "Brazil never lost a single international match when Pelé and Garrincha played on the pitch together (36 wins, 4 draws).",
      "Overcame severe physical deformities (his left leg was six centimeters shorter and curved outward) to become the greatest dribbler in history."
    ],
    cultTag: "Continental Icon",
    vagueClues: [
      "Won back-to-back FIFA World Cups in 1958 and 1962.",
      "Born with severe spinal deformation and one leg 6cm shorter than the other.",
      "Known in his homeland as 'A Alegria do Povo' (The Joy of the People)."
    ],
    mediumClues: [
      "Won both the Golden Ball (best player) and Golden Boot at the 1962 World Cup in Chile after Pelé's injury.",
      "Revered as the greatest right-winger and pure dribbler in football history.",
      "Brazil never lost a single match when he and Pelé played together."
    ],
    revealingClues: [
      "Manoel Francisco dos Santos, beloved bird-named ('Garrincha') icon of Botafogo and Brazil.",
      "Tormented defenders with his signature body-feint down the right flank."
    ],
    uniqueSignatureClue: "Garrincha ('The Joy of the People'), Brazil's crooked-legged dribbling genius who won the 1962 World Cup.",
    popularityTier: "Household"
  },
  {
    name: "Gaetano Scirea",
    nation: "Italy",
    confederation: "UEFA",
    birthYear: 1953,
    position: "Defender",
    detailedRole: "Libero / Sweeper",
    era: "1980s",
    clubs: ["Atalanta", "Juventus"],
    seniorApps: 597,
    seniorGoals: 34,
    internationalCaps: 78,
    internationalGoals: 2,
    majorHonours: ["FIFA World Cup Champion (1982)", "European Cup (1985 with Juventus)", "UEFA Cup (1977)", "European Cup Winners' Cup (1984)", "7x Serie A Titles"],
    careerHighlights: [
      "One of only five players in European football history to win all three major UEFA club competitions plus the Intercontinental Cup and the World Cup.",
      "Celebrated as the ultimate gentleman of football: in over 700 competitive matches, he was never once sent off or received a red card.",
      "Set up Marco Tardelli's iconic celebration goal in the 1982 World Cup final against West Germany."
    ],
    cultTag: "Defensive Titan",
    vagueClues: [
      "Won the 1982 FIFA World Cup starting as Italy's defensive orchestrator in every match.",
      "Won every official European club competition with Juventus in the late 1970s and 1980s.",
      "Never received a red card in his entire professional playing career across more than 700 matches."
    ],
    mediumClues: [
      "Revered alongside Franz Beckenbauer and Franco Baresi as one of the purest liberos in history.",
      "Teamed with Dino Zoff, Claudio Gentile, and Antonio Cabrini to form Italy's impenetrable 1982 defensive backline.",
      "Assisted Marco Tardelli's immortal second goal in the 1982 World Cup final in Madrid."
    ],
    revealingClues: [
      "Juventus and Italy's saintly sweeper who tragically passed away in a car accident in Poland in 1989 while scouting.",
      "The Curva Scirea at the Juventus Stadium is named in his eternal honor."
    ],
    uniqueSignatureClue: "Gaetano Scirea, Italy's gentleman libero who won every trophy in football without ever being sent off.",
    popularityTier: "Hardcore"
  },
  {
    name: "Mario Kempes",
    nation: "Argentina",
    confederation: "CONMEBOL",
    birthYear: 1954,
    position: "Forward",
    detailedRole: "Forward / Attacking Midfielder",
    era: "1980s",
    clubs: ["Instituto", "Rosario Central", "Valencia", "River Plate", "Hércules", "First Vienna", "St. Pölten", "Kremser SC", "Fernández Vial", "Pelita Jaya"],
    seniorApps: 552,
    seniorGoals: 300,
    internationalCaps: 43,
    internationalGoals: 20,
    majorHonours: ["FIFA World Cup Champion (1978)", "World Cup Golden Ball & Golden Boot (1978: 6 goals)", "European Cup Winners' Cup (1980 with Valencia)", "2x Pichichi (1976–77, 1977–78)"],
    careerHighlights: [
      "The solitary foreign-based player in César Luis Menotti's squad to conquer the 1978 World Cup for Argentina.",
      "Scored two goals in the 1978 World Cup final in Buenos Aires against the Netherlands (3-1 after extra time).",
      "Won back-to-back Pichichi trophies in Spain with Valencia before guiding them to European glory in 1980."
    ],
    cultTag: "Continental Icon",
    vagueClues: [
      "Won the Golden Boot and Golden Ball at the same FIFA World Cup tournament.",
      "The only player playing outside Argentina selected in their first World Cup-winning squad.",
      "Won two Pichichi awards in Spain with Valencia in the late 1970s."
    ],
    mediumClues: [
      "Scored twice in the 1978 World Cup final amid confetti showers at the Estadio Monumental.",
      "Nicknamed 'El Matador' for his relentless, galloping runs into the penalty box.",
      "Later became a globally renowned Spanish-language commentator on FIFA video games."
    ],
    revealingClues: [
      "The flowing-haired Argentine striker who delivered Argentina's maiden World Cup title in 1978.",
      "Mario Alberto Kempes, 'El Matador' of Valencia and Rosario Central."
    ],
    uniqueSignatureClue: "Mario Kempes ('El Matador'), hero of Argentina's 1978 World Cup triumph with 6 goals.",
    popularityTier: "Recognizable"
  }
];
