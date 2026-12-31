import { getCurrency } from "../utils/currency";
import {
  CustomPlayer,
  SeasonResult,
  FootballRecord,
  BrokenRecordEvent,
} from "../types";

export const INITIAL_RECORDS: FootballRecord[] = [
  // --- CAREER CATEGORY ---
  {
    id: "career_goals",
    name: "All-Time Career Goals",
    category: "career",
    description:
      "The ultimate target for all strikers in professional football.",
    holder: "Cristiano Ronaldo",
    value: 938,
    unit: "goals",
    previousHolders: [
      { holder: "Lionel Messi", value: 865, year: 2026 },
      { holder: "Pelé", value: 762, year: 1977 },
      { holder: "Romário", value: 755, year: 2007 },
      { holder: "Josef Bican", value: 720, year: 1955 },
    ],
  },
  {
    id: "career_assists",
    name: "All-Time Career Assists",
    category: "career",
    description: "The highest standard of playmaking vision and unselfishness.",
    holder: "Lionel Messi",
    value: 388,
    unit: "assists",
    previousHolders: [
      { holder: "Thomas Müller", value: 310, year: 2026 },
      { holder: "Kevin De Bruyne", value: 308, year: 2026 },
      { holder: "Luis Figo", value: 283, year: 2009 },
      { holder: "Ryan Giggs", value: 271, year: 2014 },
      { holder: "Johan Cruyff", value: 254, year: 1984 },
    ],
  },
  {
    id: "career_appearances",
    name: "All-Time Outfield Appearances",
    category: "career",
    description: "Supernatural durability and consistency across decades.",
    holder: "Cristiano Ronaldo",
    value: 1270,
    unit: "appearances",
    previousHolders: [
      { holder: "Rogerio Ceni", value: 1225, year: 2015 },
      { holder: "Peter Shilton", value: 1205, year: 1997 },
      { holder: "Roberto Carlos", value: 1090, year: 2015 },
      { holder: "Paolo Maldini", value: 1028, year: 2009 },
    ],
  },
  {
    id: "career_trophies",
    name: "Most Career Trophies",
    category: "career",
    description: "Total team silverware accumulated over a full career.",
    holder: "Lionel Messi",
    value: 46,
    unit: "trophies",
    previousHolders: [
      { holder: "Dani Alves", value: 43, year: 2021 },
      { holder: "Hossam Ashour", value: 39, year: 2022 },
      { holder: "Ryan Giggs", value: 36, year: 2014 },
    ],
  },
  {
    id: "career_hattricks",
    name: "Most Career Hat-Tricks",
    category: "career",
    description: "Matches with 3 or more goals in professional matches.",
    holder: "Cristiano Ronaldo",
    value: 66,
    unit: "hat-tricks",
    previousHolders: [
      { holder: "Pelé", value: 92, year: 1977 }, // Historically accepted but unofficial
      { holder: "Lionel Messi", value: 57, year: 2023 },
    ],
  },
  {
    id: "career_free_kicks",
    name: "Most Direct Free-Kick Goals",
    category: "career",
    description: "All-time set-piece excellence.",
    holder: "Juninho Pernambucano",
    value: 77,
    unit: "free-kick goals",
    previousHolders: [
      { holder: "Pelé", value: 70, year: 1977 },
      { holder: "Lionel Messi", value: 66, year: 2026 },
      { holder: "Ronaldinho", value: 66, year: 2018 },
    ],
  },
  {
    id: "career_penalties",
    name: "Most Penalty Goals",
    category: "career",
    description: "Ice-cold execution from 12 yards.",
    holder: "Cristiano Ronaldo",
    value: 175,
    unit: "penalty goals",
    previousHolders: [
      { holder: "Ronald Koeman", value: 113, year: 1997 },
      { holder: "Roberto Baggio", value: 101, year: 2004 },
    ],
  },
  {
    id: "career_finals_goals",
    name: "Most Goals in Tournament Finals",
    category: "career",
    description: "Unchecked lethality on the biggest match days of all.",
    holder: "Lionel Messi",
    value: 37,
    unit: "finals goals",
    previousHolders: [
      { holder: "Pelé", value: 29, year: 1977 },
      { holder: "Cristiano Ronaldo", value: 22, year: 2022 },
    ],
  },
  {
    id: "career_knockout_goals",
    name: "Most Career Knockout Stage Goals",
    category: "career",
    description: "Performance when the pressure rises to its maximum.",
    holder: "Cristiano Ronaldo",
    value: 88,
    unit: "knockout goals",
    previousHolders: [{ holder: "Raúl González", value: 45, year: 2012 }],
  },
  {
    id: "career_comebacks",
    name: "Most Career Comeback Victories",
    category: "career",
    description: "Famous late team turnarounds where the player was key.",
    holder: "Sergio Ramos",
    value: 50,
    unit: "comeback wins",
    previousHolders: [{ holder: "Roy Keane", value: 37, year: 2005 }],
  },
  {
    id: "career_clean_sheets",
    name: "All-Time Career Clean Sheets",
    category: "career",
    description: "Defensive & goalkeeping shutouts across all top-flight competitions.",
    holder: "Gianluigi Buffon",
    value: 506,
    unit: "clean sheets",
    previousHolders: [
      { holder: "Iker Casillas", value: 440, year: 2019 },
      { holder: "Edwin van der Sar", value: 440, year: 2011 },
      { holder: "Petr Čech", value: 397, year: 2019 },
    ],
  },
  {
    id: "career_ucl_goals",
    name: "All-Time Champions League Goals",
    category: "career",
    description: "Scoring supremacy on Europe's premier club stage.",
    holder: "Cristiano Ronaldo",
    value: 140,
    unit: "UCL goals",
    previousHolders: [
      { holder: "Lionel Messi", value: 129, year: 2023 },
      { holder: "Robert Lewandowski", value: 94, year: 2024 },
      { holder: "Raúl González", value: 71, year: 2011 },
    ],
  },
  {
    id: "career_ucl_assists",
    name: "All-Time Champions League Assists",
    category: "career",
    description: "All-time creative leadership in UEFA Champions League nights.",
    holder: "Cristiano Ronaldo",
    value: 42,
    unit: "UCL assists",
    previousHolders: [
      { holder: "Ángel Di María", value: 41, year: 2024 },
      { holder: "Lionel Messi", value: 40, year: 2023 },
    ],
  },
  {
    id: "career_league_titles",
    name: "Most Career Domestic League Titles",
    category: "career",
    description: "Sustained domestic dominance across decades.",
    holder: "Ryan Giggs",
    value: 13,
    unit: "league titles",
    previousHolders: [
      { holder: "Paco Gento", value: 12, year: 1971 },
      { holder: "Thomas Müller", value: 12, year: 2023 },
    ],
  },

  // --- SEASONAL CATEGORY ---
  {
    id: "season_goals",
    name: "Most Goals in a Single Season",
    category: "seasonal",
    description:
      "The absolute high-water mark of scoring in a single club season.",
    holder: "Lionel Messi",
    value: 73,
    unit: "goals",
    previousHolders: [
      { holder: "Gerd Müller", value: 67, year: 1973 },
      { holder: "Dixie Dean", value: 63, year: 1928 },
    ],
  },
  {
    id: "season_assists",
    name: "Most Assists in a Single Season",
    category: "seasonal",
    description: "Playmaking genius across a domestic and European calendar.",
    holder: "Lionel Messi / Thomas Müller",
    value: 21,
    unit: "assists",
    previousHolders: [
      { holder: "Kevin De Bruyne", value: 20, year: 2020 },
      { holder: "Thierry Henry", value: 20, year: 2003 },
    ],
  },
  {
    id: "season_matches",
    name: "Most Matches in a Single Season",
    category: "seasonal",
    description:
      "Playing almost every fixture including cups and international duties.",
    holder: "Bruno Fernandes / Pedri",
    value: 72,
    unit: "matches",
    previousHolders: [{ holder: "Frank Lampard", value: 68, year: 2007 }],
  },
  {
    id: "season_rating",
    name: "Highest Season Average Rating",
    category: "seasonal",
    description:
      "Elite rating standard indicating pure dominance in every match.",
    holder: "Lionel Messi",
    value: 8.85,
    unit: "average rating",
    previousHolders: [{ holder: "Diego Maradona", value: 8.42, year: 1987 }],
  },
  {
    id: "season_motm",
    name: "Most MOTM Awards in a Season",
    category: "seasonal",
    description:
      "Matches where the player was officially the best on the pitch.",
    holder: "Lionel Messi",
    value: 32,
    unit: "MOTMs",
    previousHolders: [{ holder: "Cristiano Ronaldo", value: 24, year: 2015 }],
  },
  {
    id: "season_clean_sheets",
    name: "Most Clean Sheets in a Season",
    category: "seasonal",
    description:
      "Defensive steel keeping opponents locked out matching trophies.",
    holder: "John Terry",
    value: 25,
    unit: "clean sheets",
    previousHolders: [{ holder: "Nemanja Vidić", value: 22, year: 2009 }],
  },
  {
    id: "season_ucl_goals",
    name: "Most Goals in a Single UCL Campaign",
    category: "seasonal",
    description: "An unstoppable continental scoring streak in a single European season.",
    holder: "Cristiano Ronaldo",
    value: 17,
    unit: "goals",
    scope: "UEFA Champions League",
    previousHolders: [
      { holder: "Karim Benzema", value: 15, year: 2022 },
      { holder: "Robert Lewandowski", value: 15, year: 2020 },
    ],
  },

  // --- CLUB CATEGORY ---
  {
    id: "club_goals_season_realmadr",
    name: "Real Madrid Most Goals in a Season",
    category: "club",
    description: "All-time scoring bar for the capital club of Spain.",
    holder: "Cristiano Ronaldo",
    value: 61,
    unit: "goals",
    scope: "Real Madrid",
  },
  {
    id: "club_goals_season_barcelona",
    name: "Barcelona Most Goals in a Season",
    category: "club",
    description: "The golden limit of goalscoring inside Camp Nou.",
    holder: "Lionel Messi",
    value: 73,
    unit: "goals",
    scope: "Barcelona",
  },
  {
    id: "club_goals_season_manunited",
    name: "Manchester United Most Goals in a Season",
    category: "club",
    description: "Old Trafford single-season record since Denis Law.",
    holder: "Denis Law",
    value: 46,
    unit: "goals",
    scope: "Manchester United",
  },
  {
    id: "club_goals_season_liverpool",
    name: "Liverpool Most Goals in a Season",
    category: "club",
    description: "Anfield top-tier seasonal scoring peak.",
    holder: "Mohamed Salah",
    value: 44,
    unit: "goals",
    scope: "Liverpool",
  },
  {
    id: "club_goals_season_bayern",
    name: "Bayern Munich Most Goals in a Season",
    category: "club",
    description: "Deutscher Meister top-scoring season.",
    holder: "Gerd Müller",
    value: 67,
    unit: "goals",
    scope: "Bayern Munich",
  },
  {
    id: "club_goals_season_psg",
    name: "PSG Most Goals in a Season",
    category: "club",
    description: "Le Parc des Princes seasonal goal record.",
    holder: "Zlatan Ibrahimović",
    value: 50,
    unit: "goals",
    scope: "Paris Saint-Germain",
  },
  {
    id: "club_goals_season_mancity",
    name: "Manchester City Most Goals in a Season",
    category: "club",
    description: "The Etihad single-season gold standard.",
    holder: "Erling Haaland",
    value: 52,
    unit: "goals",
    scope: "Manchester City",
  },
  {
    id: "club_goals_season_juventus",
    name: "Juventus Most Goals in a Season",
    category: "club",
    description: "Bianconeri single-season scoring benchmark in Turin.",
    holder: "Cristiano Ronaldo / Ferenc Hirzer",
    value: 37,
    unit: "goals",
    scope: "Juventus",
  },

  // --- LEAGUE CATEGORY ---
  {
    id: "league_goals_premier",
    name: "Premier League Single Season Goals",
    category: "league",
    description: "The Premier League scoring record across 38 matches.",
    holder: "Erling Haaland",
    value: 36,
    unit: "goals",
    scope: "Premier League",
  },
  {
    id: "league_goals_laliga",
    name: "La Liga Single Season Goals",
    category: "league",
    description: "Pichichi record of all-time in the Spanish top tier.",
    holder: "Lionel Messi",
    value: 50,
    unit: "goals",
    scope: "La Liga",
  },
  {
    id: "league_goals_serie_a",
    name: "Serie A Single Season Goals",
    category: "league",
    description: "Capocannoniere historical peak in tactical Italian football.",
    holder: "Gonzalo Higuaín / Ciro Immobile",
    value: 36,
    unit: "goals",
    scope: "Serie A",
  },
  {
    id: "league_goals_bundesliga",
    name: "Bundesliga Single Season Goals",
    category: "league",
    description: "The legendary German Torjägerkanone maximum.",
    holder: "Robert Lewandowski",
    value: 41,
    unit: "goals",
    scope: "Bundesliga",
  },
  {
    id: "league_goals_ligue1",
    name: "Ligue 1 Single Season Goals",
    category: "league",
    description: "French top tier goal scorer mark since Skoblar.",
    holder: "Josip Skoblar",
    value: 44,
    unit: "goals",
    scope: "Ligue 1",
  },
  {
    id: "league_assists_premier",
    name: "Premier League Single Season Assists",
    category: "league",
    description: "Creative heights in physical English football.",
    holder: "Thierry Henry / Kevin De Bruyne",
    value: 20,
    unit: "assists",
    scope: "Premier League",
  },
  {
    id: "league_assists_laliga",
    name: "La Liga Single Season Assists",
    category: "league",
    description: "Playmaking season mastery in Spain.",
    holder: "Lionel Messi",
    value: 21,
    unit: "assists",
    scope: "La Liga",
  },

  // --- AWARD CATEGORY ---
  {
    id: "award_ballondor",
    name: "Total Ballon d'Or Titles",
    category: "award",
    description: "Individual golden balls signifying global player dominance.",
    holder: "Lionel Messi",
    value: 8,
    unit: "Ballon d'Ors",
    previousHolders: [
      { holder: "Cristiano Ronaldo", value: 5, year: 2017 },
      { holder: "Michel Platini", value: 3, year: 1985 },
      { holder: "Johan Cruyff", value: 3, year: 1974 },
    ],
  },
  {
    id: "award_golden_boots",
    name: "Total Seasonal Golden Boots",
    category: "award",
    description: "Most times of being top league scorer in career.",
    holder: "Lionel Messi",
    value: 8,
    unit: "Golden Boots",
    previousHolders: [
      { holder: "Eusébio", value: 7, year: 1973 },
      { holder: "Gerd Müller", value: 7, year: 1978 },
    ],
  },
  {
    id: "award_golden_shoe_euro",
    name: "Most European Golden Shoes",
    category: "award",
    description:
      "Trophies won for being the top scorer across all European leagues.",
    holder: "Lionel Messi",
    value: 6,
    unit: "European Golden Shoes",
    previousHolders: [{ holder: "Cristiano Ronaldo", value: 4, year: 2015 }],
  },
  {
    id: "award_tots_selections",
    name: "Most Team of the Season Selections",
    category: "award",
    description: "Silverware of consistent domestic peak performance.",
    holder: "Cristiano Ronaldo / Lionel Messi",
    value: 15,
    unit: "TOTS selections",
    previousHolders: [{ holder: "Paolo Maldini", value: 12, year: 2005 }],
  },
  {
    id: "award_ucl_tots_selections",
    name: "Most UCL Team of the Season Selections",
    category: "award",
    description: "Silverware signifying elite European top-stage persistence.",
    holder: "Cristiano Ronaldo",
    value: 12,
    unit: "UCL TOTS selections",
  },
  {
    id: "award_fifa_the_best",
    name: "Most FIFA World Player / The Best Honors",
    category: "award",
    description: "Recognized as the planet's finest by FIFA coaches, captains, and media.",
    holder: "Lionel Messi",
    value: 8,
    unit: "awards",
    previousHolders: [
      { holder: "Cristiano Ronaldo", value: 5, year: 2017 },
      { holder: "Zinedine Zidane", value: 3, year: 2003 },
    ],
  },

  // --- INTERNATIONAL CATEGORY ---
  {
    id: "intl_goals",
    name: "All-Time International Goals",
    category: "international",
    description: "All-time top goalscorer in international football history.",
    holder: "Cristiano Ronaldo",
    value: 138,
    unit: "goals",
    previousHolders: [
      { holder: "Lionel Messi", value: 109, year: 2024 },
      { holder: "Ali Daei", value: 108, year: 2006 },
      { holder: "Ferenc Puskás", value: 84, year: 1956 },
    ],
  },
  {
    id: "intl_worldcup_titles",
    name: "Most World Cup Trophies",
    category: "international",
    description: "The golden pinnacle of international dominance.",
    holder: "Pelé",
    value: 3,
    unit: "World Cups",
    previousHolders: [{ holder: "Garrincha", value: 2, year: 1962 }],
  },
  {
    id: "intl_worldcup_goals_tot",
    name: "All-Time World Cup Tournament Goals",
    category: "international",
    description:
      "Maximum goals scored across multiple World Cup championships.",
    holder: "Miroslav Klose",
    value: 16,
    unit: "goals",
    previousHolders: [
      { holder: "Ronaldo Nazário", value: 15, year: 2006 },
      { holder: "Gerd Müller", value: 14, year: 1974 },
      { holder: "Just Fontaine", value: 13, year: 1958 },
    ],
  },
  {
    id: "intl_worldcup_goals_single",
    name: "Most Goals in a Single World Cup Edition",
    category: "international",
    description: "Lethality in a single summer World Cup.",
    holder: "Just Fontaine",
    value: 13,
    unit: "goals",
    scope: "1958 Edition",
  },
  {
    id: "intl_euro_goals",
    name: "All-Time UEFA Euro Tournament Goals",
    category: "international",
    description: "All-time goals in the European Championships.",
    holder: "Cristiano Ronaldo",
    value: 14,
    unit: "goals",
    previousHolders: [{ holder: "Michel Platini", value: 9, year: 1984 }],
  },
  {
    id: "intl_caps",
    name: "All-Time International Caps",
    category: "international",
    description: "Senior international appearances representing your nation.",
    holder: "Cristiano Ronaldo",
    value: 219,
    unit: "caps",
    previousHolders: [
      { holder: "Bader Al-Mutawa", value: 196, year: 2022 },
      { holder: "Soh Chin Ann", value: 195, year: 1984 },
    ],
  },

  // --- TRANSFER CATEGORY ---
  {
    id: "transfer_fee_single",
    name: "World Record Single Transfer Fee",
    category: "transfer",
    description: "The absolute market-shattering buyout standard.",
    holder: "Neymar Jr (PSG)",
    value: 222,
    unit: "M",
    previousHolders: [
      { holder: "Paul Pogba", value: 105, year: 2016 },
      { holder: "Gareth Bale", value: 100, year: 2013 },
      { holder: "Cristiano Ronaldo", value: 94, year: 2009 },
      { holder: "Zinedine Zidane", value: 77, year: 2001 },
    ],
  },
  {
    id: "transfer_wage_single",
    name: "Highest Weekly Wage Ever Recorded",
    category: "transfer",
    description:
      "Premium contract weekly wage from oil-backed or state-backed giants.",
    holder: "Cristiano Ronaldo (Al Nassr) / Lionel Messi (Barca contract)",
    value: 1200,
    unit: "K / week",
    previousHolders: [
      { holder: "Neymar Jr", value: 650, year: 2017 },
      { holder: "Wayne Rooney", value: 300, year: 2014 },
    ],
  },
  {
    id: "transfer_accumulated_fees",
    name: "Highest Accumulated Career Transfer Fees",
    category: "transfer",
    description: "Total transfer value generated across a full nomadic career.",
    holder: "Romelu Lukaku / Neymar Jr",
    value: 360,
    unit: "M (total)",
    previousHolders: [{ holder: "Ángel Di María", value: 179, year: 2015 }],
  },

  // --- LONGEVITY CATEGORY ---
  {
    id: "long_bdo_winner",
    name: "Oldest Ballon d'Or Winner",
    category: "longevity",
    description:
      "Reaching the individual pinnacle at an advanced career stage.",
    holder: "Stanley Matthews",
    value: 41,
    unit: "years old",
    previousHolders: [{ holder: "Karim Benzema", value: 34, year: 2022 }],
  },
  {
    id: "long_youngest_bdo",
    name: "Youngest Ballon d'Or Winner",
    category: "longevity",
    description:
      "Conquering world football's highest individual award at a historic young age.",
    holder: "Ronaldo Nazário",
    value: 21,
    unit: "years old",
    scope: "Lower age wins",
    previousHolders: [{ holder: "Michael Owen", value: 22, year: 2001 }],
  },
  {
    id: "long_ucl_winner",
    name: "Oldest Champions League Winner",
    category: "longevity",
    description: "Lifting the major European Cup at an incredible age.",
    holder: "Paolo Maldini",
    value: 38,
    unit: "years old",
    previousHolders: [
      { holder: "Alessandro Costacurta", value: 37, year: 2003 },
    ],
  },
  {
    id: "long_streak_goals_season",
    name: "Consecutive Club Seasons Scoring 20+ Goals",
    category: "longevity",
    description: "The golden proof of uninterrupted seasonal dominance.",
    holder: "Lionel Messi / Cristiano Ronaldo",
    value: 13,
    unit: "consecutive seasons",
    previousHolders: [{ holder: "Gerd Müller", value: 9, year: 1978 }],
  },
  {
    id: "long_top_tier_seasons",
    name: "Most Professional Seasons Played at Tier 1-2",
    category: "longevity",
    description:
      "Decades spent at the top level of European or South American football.",
    holder: "Ryan Giggs / Paolo Maldini",
    value: 22,
    unit: "seasons",
    previousHolders: [{ holder: "Francesco Totti", value: 20, year: 2017 }],
  },

  // --- LEGACY CATEGORY ---
  {
    id: "legacy_goat_score",
    name: "All-Time Record GOAT Score",
    category: "legacy",
    description:
      "The absolute algorithmic index of footballing career perfection.",
    holder: "Lionel Messi EST.",
    value: 14500,
    unit: "points",
    previousHolders: [
      { holder: "Cristiano Ronaldo", value: 13200, year: 2023 },
      { holder: "Diego Maradona", value: 9200, year: 1997 },
      { holder: "Pelé", value: 8900, year: 1977 },
    ],
  },
  {
    id: "legacy_different_clubs_champions",
    name: "Trophies Won with Distinct Professional Clubs",
    category: "legacy",
    description:
      "Winning silverware across multiple leagues, countries, and atmospheres.",
    holder: "Zlatan Ibrahimović / Dani Alves",
    value: 5,
    unit: "distinct clubs",
    previousHolders: [{ holder: "Clarence Seedorf", value: 4, year: 2012 }],
  },
  {
    id: "legacy_ucl_distinct_clubs",
    name: "UCL Titles Won with Distinct Clubs",
    category: "legacy",
    description: "Lifting the Champions League with different giants.",
    holder: "Clarence Seedorf (Ajax, Real Madrid, Milan)",
    value: 3,
    unit: "distinct clubs",
    previousHolders: [{ holder: "Marcel Desailly", value: 2, year: 1994 }],
  },
  {
    id: "career_legendary_seasons",
    name: "Most Legendary Seasons (9.6+ Avg Rating or 60+ Gls or Ballon d'Or)",
    category: "legacy",
    description: "Seasons of absolute, undisputed footballing perfection.",
    holder: "Lionel Messi",
    value: 8,
    unit: "legendary seasons",
    previousHolders: [
      { holder: "Diego Maradona", value: 3, year: 1991 },
      { holder: "Pelé", value: 6, year: 1970 },
    ],
  },
  {
    id: "season_clean_sweeps",
    name: "Most Domestic & Continental Trebles",
    category: "legacy",
    description:
      "Winning the League, Domestic Cup, and Champions League in one season.",
    holder:
      "Lionel Messi / Andrés Iniesta / Xavi / Piqué / Busquets / Dani Alves (Barcelona) / Neuer / Müller / Alaba / Boateng / Martinez (Bayern Munich)",
    value: 2,
    unit: "trebles",
    previousHolders: [{ holder: "Johan Cruyff (Ajax)", value: 1, year: 1972 }],
  },
];

export const initializeRecordsBook = (): FootballRecord[] => {
  return JSON.parse(JSON.stringify(INITIAL_RECORDS));
};

export const evaluateAndProgressRecords = (
  player: CustomPlayer,
  currentSeasons: SeasonResult[],
  currentYear: number,
  currentClub: string,
): { updatedBook: FootballRecord[]; newBrokenEvents: BrokenRecordEvent[] } => {
  // Ensure we have a recordsBook initialized
  const book = player.recordsBook
    ? [...player.recordsBook]
    : initializeRecordsBook();
  const existingBrokenIds = new Set(player.recordsBroken || []);
  const newBrokenEvents: BrokenRecordEvent[] = [];

  // 1. Calculate general player statistics (separating Past Career Summary from individual seasons)
  const singleSeasons = currentSeasons.filter(
    (s) => s.club !== "Past Career Summary",
  );
  const hasSummarySeason = currentSeasons.some(
    (s) => s.club === "Past Career Summary",
  );
  const preStats = !hasSummarySeason ? player.careerStats : undefined;

  const totalGoals =
    currentSeasons.reduce((sum, s) => sum + s.goals, 0) +
    (preStats?.totalGoals || 0);
  const totalAssists =
    currentSeasons.reduce((sum, s) => sum + s.assists, 0) +
    (preStats?.totalAssists || 0);
  const totalMatches =
    currentSeasons.reduce((sum, s) => sum + s.matches, 0) +
    (preStats?.totalMatches || 0);
  const totalTrophies =
    currentSeasons.reduce((sum, s) => sum + s.trophies.length, 0) +
    ((preStats?.championsLeagues || 0) +
      (preStats?.leagueTitles || 0) +
      (preStats?.worldCups || 0) +
      (preStats?.continentalCups || 0));
  const ballonDors =
    currentSeasons.reduce(
      (sum, s) =>
        sum +
        (s.individualAwards?.filter((a) => a === "Ballon d'Or").length || 0),
      0,
    ) + (preStats?.ballonDors || 0);
  const goldenBoots =
    currentSeasons.reduce(
      (sum, s) =>
        sum +
        (s.individualAwards?.filter((a) => a === "Golden Boot").length || 0),
      0,
    ) + (preStats?.goldenBoots || 0);
  const goldenShoes =
    currentSeasons.reduce(
      (sum, s) =>
        sum +
        (s.individualAwards?.filter((a) => a === "European Golden Shoe")
          .length || 0),
      0,
    ) + (preStats?.europeanGoldenShoes || 0);
  const totalCleanSheets =
    currentSeasons.reduce((sum, s) => sum + (s.cleanSheets || 0), 0) +
    (preStats?.totalCleanSheets || 0);
  const leagueTitles =
    currentSeasons.reduce(
      (sum, s) =>
        sum +
        s.trophies.filter(
          (t) =>
            (t.includes("League") || t.includes("Liga") || t.includes("Serie") || t.includes("Bundesliga") || t.includes("Ligue")) &&
            !t.includes("Champions") &&
            !t.includes("Europa") &&
            !t.includes("Conference"),
        ).length,
      0,
    ) + (preStats?.leagueTitles || 0);
  const ucls =
    currentSeasons.reduce(
      (sum, s) =>
        sum +
        s.trophies.filter(
          (t) =>
            t.includes("Champions League") ||
            t === "UCL" ||
            t.includes("Champions Cup"),
        ).length,
      0,
    ) + (preStats?.championsLeagues || 0);
  const worldCups =
    currentSeasons.reduce(
      (sum, s) =>
        sum +
        s.trophies.filter((t) => t.includes("World Cup") || t === "WC").length,
      0,
    ) + (preStats?.worldCups || 0);
  const legendarySeasons =
    singleSeasons.filter(
      (s) =>
        s.averageRating >= 9.6 ||
        s.goals >= 60 ||
        s.individualAwards?.includes("Ballon d'Or"),
    ).length + (player.careerStats?.legendarySeasons || 0);

  const trebles = singleSeasons.filter((s) => {
    const hasLeague = s.trophies.some(
      (t) => t.includes("League") && !t.includes("Champions"),
    );
    const hasCup = s.trophies.some(
      (t) => t.includes("Cup") && !t.includes("World"),
    );
    const hasUCL = s.trophies.some(
      (t) => t.includes("Champions League") || t === "UCL",
    );
    return hasLeague && hasCup && hasUCL;
  }).length;

  // Hats estimation: season-by-season (plus estimated pre-scenario hat-tricks)
  const preGoalsForHats = hasSummarySeason
    ? currentSeasons.find((s) => s.club === "Past Career Summary")?.goals || 0
    : preStats?.totalGoals || 0;
  const careerHatTricks =
    singleSeasons.reduce((sum, s) => {
      const hats =
        Math.floor(s.goals / 8) + (s.goals > 30 ? 2 : s.goals > 15 ? 1 : 0);
      return sum + Math.max(0, hats);
    }, 0) + Math.floor(preGoalsForHats / 9);

  // Finals goals estimation
  const careerFinalsGoals = singleSeasons.reduce((sum, s) => {
    const finalG =
      s.trophies.length > 0 ? (s.goals > 22 ? 2 : s.goals > 10 ? 1 : 0) : 0;
    return sum + finalG;
  }, 0);

  // Knockout stage goals
  const careerKnockoutGoals = Math.round(totalGoals * 0.23);

  // Comebacks estimation
  const careerComebacks = singleSeasons.reduce((sum, s) => {
    const earns =
      (s.trophies.length > 0 ? 1 : 0) + (s.averageRating > 7.65 ? 1 : 0);
    return sum + earns;
  }, 0);

  // Free kicks vs penalty estimation based on finishing and passing
  const playerFreeKickStat = player.attributes?.freeKicks || 70;
  const careerFreeKicks = Math.round((playerFreeKickStat / 80) * (totalGoals * 0.1));

  const playerPenaltyStat = player.attributes?.penalties || 70;
  const careerPenalties = Math.round((playerPenaltyStat / 80) * (totalGoals * 0.16));

  // Seasonals (strictly single-season, never Past Career Summary!)
  const maxSeasonGoals = singleSeasons.reduce(
    (max, s) => Math.max(max, s.goals),
    0,
  );
  const maxSeasonAssists = singleSeasons.reduce(
    (max, s) => Math.max(max, s.assists),
    0,
  );
  const maxSeasonMatches = singleSeasons.reduce(
    (max, s) => Math.max(max, s.matches),
    0,
  );
  const maxSeasonRating = singleSeasons.reduce(
    (max, s) => Math.max(max, s.averageRating),
    0,
  );
  const maxSeasonCleanSheets = singleSeasons.reduce(
    (max, s) => Math.max(max, s.cleanSheets || 0),
    0,
  );
  const maxSeasonMOTMs = singleSeasons.reduce(
    (max, s) => Math.max(max, s.motms || 0),
    0,
  );

  // TOTS selections count
  const totsSelections = singleSeasons.filter((s) =>
    s.individualAwards?.includes("Team of the Season"),
  ).length;
  const uclTotsSelections = singleSeasons.filter((s) =>
    s.individualAwards?.includes("UCL Team of the Season"),
  ).length;

  // Age based
  const activeAge =
    singleSeasons.length > 0
      ? singleSeasons[singleSeasons.length - 1].age
      : 17;

  // Consecutive scoring
  let currentScoringStreak = 0;
  let maxScoringStreak = 0;
  singleSeasons.forEach((s) => {
    if (s.goals >= 20) {
      currentScoringStreak++;
      if (currentScoringStreak > maxScoringStreak)
        maxScoringStreak = currentScoringStreak;
    } else {
      currentScoringStreak = 0;
    }
  });

  // Trophies with distinct clubs
  const distinctClubs = Array.from(
    new Set(
      singleSeasons.filter((s) => s.trophies.length > 0).map((s) => s.club),
    ),
  );
  const careerDistinctTrophyClubsCount = distinctClubs.length;

  // UCL different clubs
  const distinctUclClubs = Array.from(
    new Set(
      singleSeasons
        .filter(
          (s) =>
            s.trophies.includes("Champions League") ||
            s.trophies.includes("UCL") ||
            s.trophies.includes("European Champions Cup"),
        )
        .map((s) => s.club),
    ),
  );
  const careerDistinctUclClubsCount = distinctUclClubs.length;

  // Transfer fees
  const transferFeesList = currentSeasons
    .filter((s) => s.isTransfer && s.transferInfo)
    .map((s) => s.transferInfo?.fee || 0);
  const maxTransferFeeByPlayer =
    transferFeesList.length > 0 ? Math.max(...transferFeesList) : 0;
  const totalAccumulatedFees = transferFeesList.reduce((sum, f) => sum + f, 0);

  // Weekly wages
  const wagesList = currentSeasons
    .filter((s) => s.transferInfo)
    .map((s) => s.transferInfo?.wage || 0);
  const maxWeeklyWage = wagesList.length > 0 ? Math.max(...wagesList) : 0;

  // GOAT Score
  const goatScore = player.goatScore || 0;

  // 2. Map record checks
  book.forEach((record) => {
    // If already broken by player in an earlier loop, keep it
    if (record.brokenByPlayer) return;

    let currentValueToCompare = 0;

    switch (record.id) {
      // Career
      case "career_goals":
        currentValueToCompare = totalGoals;
        break;
      case "career_assists":
        currentValueToCompare = totalAssists;
        break;
      case "career_appearances":
        currentValueToCompare = totalMatches;
        break;
      case "career_trophies":
        currentValueToCompare = totalTrophies;
        break;
      case "career_hattricks":
        currentValueToCompare = careerHatTricks;
        break;
      case "career_free_kicks":
        currentValueToCompare = careerFreeKicks;
        break;
      case "career_penalties":
        currentValueToCompare = careerPenalties;
        break;
      case "career_finals_goals":
        currentValueToCompare = careerFinalsGoals;
        break;
      case "career_knockout_goals":
        currentValueToCompare = careerKnockoutGoals;
        break;
      case "career_comebacks":
        currentValueToCompare = careerComebacks;
        break;
      case "career_clean_sheets":
        currentValueToCompare = totalCleanSheets;
        break;
      case "career_ucl_goals":
        currentValueToCompare = Math.round(totalGoals * 0.16);
        break;
      case "career_ucl_assists":
        currentValueToCompare = Math.round(totalAssists * 0.14);
        break;
      case "career_league_titles":
        currentValueToCompare = leagueTitles;
        break;

      // Seasonal
      case "season_goals":
        currentValueToCompare = maxSeasonGoals;
        break;
      case "season_assists":
        currentValueToCompare = maxSeasonAssists;
        break;
      case "season_matches":
        currentValueToCompare = maxSeasonMatches;
        break;
      case "season_rating":
        currentValueToCompare = maxSeasonRating;
        break;
      case "season_motm":
        currentValueToCompare = maxSeasonMOTMs;
        break;
      case "season_clean_sheets":
        currentValueToCompare = maxSeasonCleanSheets;
        break;
      case "season_ucl_goals":
        currentValueToCompare = singleSeasons.reduce(
          (max, s) =>
            Math.max(
              max,
              s.trophies.some((t) => t.includes("Champions League") || t === "UCL")
                ? Math.round(s.goals * 0.28)
                : 0,
            ),
          0,
        );
        break;

      // Awards
      case "award_ballondor":
        currentValueToCompare = ballonDors;
        break;
      case "award_golden_boots":
        currentValueToCompare = goldenBoots;
        break;
      case "award_golden_shoe_euro":
        currentValueToCompare = goldenShoes;
        break;
      case "award_tots_selections":
        currentValueToCompare = totsSelections;
        break;
      case "award_ucl_tots_selections":
        currentValueToCompare = uclTotsSelections;
        break;
      case "award_fifa_the_best":
        currentValueToCompare = ballonDors;
        break;

      // International
      case "intl_goals":
        currentValueToCompare =
          player.nation === "Portugal" || player.nation === "Argentina"
            ? totalGoals - Math.round(totalGoals * 0.8)
            : Math.round(totalGoals * 0.22);
        break; // realistic proportional intl goals
      case "intl_caps":
        currentValueToCompare = Math.round(totalMatches * 0.18);
        break;
      case "intl_worldcup_titles":
        currentValueToCompare = worldCups;
        break;
      case "intl_worldcup_goals_tot":
        currentValueToCompare = Math.min(18, Math.round(totalGoals * 0.015) + worldCups * 2);
        break; // WC scoring estimate
      case "intl_worldcup_goals_single":
        currentValueToCompare = currentSeasons.reduce(
          (max, s) => Math.max(max, s.trophies.includes("World Cup") ? Math.min(10, Math.round(s.goals * 0.15)) : 0),
          0,
        );
        break;
      case "intl_euro_goals":
        currentValueToCompare =
          player.nation === "England" ||
          player.nation === "Germany" ||
          player.nation === "France" ||
          player.nation === "Spain" ||
          player.nation === "Italy" ||
          player.nation === "Portugal"
            ? Math.min(15, Math.round(totalGoals * 0.018))
            : 0;
        break;

      // Club single-season records (dynamic detection matching current club)
      case "club_goals_season_realmadr":
        if (currentClub === "Real Madrid")
          currentValueToCompare = maxSeasonGoals;
        break;
      case "club_goals_season_barcelona":
        if (currentClub === "Barcelona") currentValueToCompare = maxSeasonGoals;
        break;
      case "club_goals_season_manunited":
        if (currentClub === "Manchester United")
          currentValueToCompare = maxSeasonGoals;
        break;
      case "club_goals_season_liverpool":
        if (currentClub === "Liverpool") currentValueToCompare = maxSeasonGoals;
        break;
      case "club_goals_season_bayern":
        if (currentClub === "Bayern Munich")
          currentValueToCompare = maxSeasonGoals;
        break;
      case "club_goals_season_psg":
        if (currentClub === "Paris Saint-Germain" || currentClub === "PSG")
          currentValueToCompare = maxSeasonGoals;
        break;
      case "club_goals_season_mancity":
        if (currentClub === "Manchester City")
          currentValueToCompare = maxSeasonGoals;
        break;
      case "club_goals_season_juventus":
        if (currentClub === "Juventus")
          currentValueToCompare = maxSeasonGoals;
        break;

      // League single-season records
      case "league_goals_premier":
        if (currentSeasons.some((s) => s.league === "Premier League"))
          currentValueToCompare = currentSeasons
            .filter((s) => s.league === "Premier League")
            .reduce((max, s) => Math.max(max, s.goals), 0);
        break;
      case "league_goals_laliga":
        if (currentSeasons.some((s) => s.league === "La Liga"))
          currentValueToCompare = currentSeasons
            .filter((s) => s.league === "La Liga")
            .reduce((max, s) => Math.max(max, s.goals), 0);
        break;
      case "league_goals_serie_a":
        if (currentSeasons.some((s) => s.league === "Serie A"))
          currentValueToCompare = currentSeasons
            .filter((s) => s.league === "Serie A")
            .reduce((max, s) => Math.max(max, s.goals), 0);
        break;
      case "league_goals_bundesliga":
        if (currentSeasons.some((s) => s.league === "Bundesliga"))
          currentValueToCompare = currentSeasons
            .filter((s) => s.league === "Bundesliga")
            .reduce((max, s) => Math.max(max, s.goals), 0);
        break;
      case "league_goals_ligue1":
        if (currentSeasons.some((s) => s.league === "Ligue 1"))
          currentValueToCompare = currentSeasons
            .filter((s) => s.league === "Ligue 1")
            .reduce((max, s) => Math.max(max, s.goals), 0);
        break;
      case "league_assists_premier":
        if (currentSeasons.some((s) => s.league === "Premier League"))
          currentValueToCompare = currentSeasons
            .filter((s) => s.league === "Premier League")
            .reduce((max, s) => Math.max(max, s.assists), 0);
        break;
      case "league_assists_laliga":
        if (currentSeasons.some((s) => s.league === "La Liga"))
          currentValueToCompare = currentSeasons
            .filter((s) => s.league === "La Liga")
            .reduce((max, s) => Math.max(max, s.assists), 0);
        break;

      // Transfer
      case "transfer_fee_single":
        currentValueToCompare = maxTransferFeeByPlayer;
        break;
      case "transfer_wage_single":
        currentValueToCompare = maxWeeklyWage;
        break;
      case "transfer_accumulated_fees":
        currentValueToCompare = totalAccumulatedFees;
        break;

      // Longevity
      case "long_bdo_winner":
        currentValueToCompare =
          ballonDors > 0
            ? currentSeasons
                .filter((s) => s.individualAwards?.includes("Ballon d'Or"))
                .reduce((max, s) => Math.max(max, s.age), 0)
            : 0;
        break;
      case "long_youngest_bdo":
        currentValueToCompare =
          ballonDors > 0
            ? currentSeasons
                .filter((s) => s.individualAwards?.includes("Ballon d'Or"))
                .reduce((min, s) => Math.min(min, s.age), 99)
            : 99;
        break;
      case "long_ucl_winner":
        currentValueToCompare =
          ucls > 0
            ? currentSeasons
                .filter(
                  (s) =>
                    s.trophies.includes("Champions League") ||
                    s.trophies.includes("UCL"),
                )
                .reduce((max, s) => Math.max(max, s.age), 0)
            : 0;
        break;
      case "long_streak_goals_season":
        currentValueToCompare = maxScoringStreak;
        break;
      case "long_top_tier_seasons":
        currentValueToCompare = currentSeasons.length;
        break;

      // Legacy
      case "legacy_goat_score":
        currentValueToCompare = goatScore;
        break;
      case "legacy_different_clubs_champions":
        currentValueToCompare = careerDistinctTrophyClubsCount;
        break;
      case "legacy_ucl_distinct_clubs":
        currentValueToCompare = careerDistinctUclClubsCount;
        break;
      case "career_legendary_seasons":
        currentValueToCompare = legendarySeasons;
        break;
      case "season_clean_sweeps":
        currentValueToCompare = trebles;
        break;

      default:
        // Additional generic club & dynamic league records
        break;
    }

    const isLowerBetter = record.id === "long_youngest_bdo";
    const isBroken = isLowerBetter
      ? currentValueToCompare > 0 && currentValueToCompare < record.value
      : currentValueToCompare > record.value;

    // Check if the record is smashed
    if (isBroken) {
      // Record is broken
      record.brokenByPlayer = true;
      record.brokenYear = currentYear;
      record.playerValueAtBreak = currentValueToCompare;
      record.dateBroken = new Date().toLocaleDateString();

      // Ensure previousHolders records this breakthrough
      if (!record.previousHolders) record.previousHolders = [];
      record.previousHolders.unshift({
        holder: record.holder,
        value: record.value,
        year: currentYear - 1,
      });

      // Update the current holder and value for this record in-depth
      record.holder = player.name;
      record.value = currentValueToCompare;

      newBrokenEvents.push({
        recordId: record.id,
        recordName: record.name,
        category: record.category,
        previousHolder: record.previousHolders[0].holder,
        previousValue: record.previousHolders[0].value,
        newValue: currentValueToCompare,
        year: currentYear,
        club: currentClub,
        dateBroken: record.dateBroken,
      });
    }
  });

  return {
    updatedBook: book,
    newBrokenEvents,
  };
};

export const evaluateTeamOfTheSeason = (
  position: string,
  matches: number,
  averageRating: number,
  goals: number,
  assists: number,
  cleanSheets: number,
  tackles: number,
  interceptions: number,
  wonLeague: boolean,
  wonUcl: boolean,
  consistency: number, // 0-100
  tier: number,
): { leagueTOTS: boolean; uclTOTS: boolean } => {

  const pos = (position || "ST").toUpperCase();
  const isGK = pos === "GK";

  // Requires meaningful playing time and elite rating
  if (matches < 22 || averageRating < (isGK ? 6.9 : 7.28)) {
    return { leagueTOTS: false, uclTOTS: false };
  }

  const isDef = ["CB", "LB", "RB", "LWB", "RWB", "GK", "FB"].includes(pos);
  const isMid = ["CM", "CDM", "CAM", "RM", "LM", "DM"].includes(pos);
  const isAtt = ["ST", "CF", "LW", "RW", "AM"].includes(pos);

  // Performance calculation score
  let score = averageRating * 10; // e.g. 7.4 rating -> 74 score
  score += consistency / 50; // up to +2
  if (wonLeague) score += 1.5;
  if (tier === 1) score += 1.0;

  // Let's check position qualifications

  let qualifies = false;
  if (isGK) {
    const defensivePower = cleanSheets * 0.5;
    qualifies = score >= 70.0 && defensivePower >= 4.0;
  } else if (isDef) {

    const defensivePower =
      cleanSheets * 0.4 + ((tackles + interceptions) / matches) * 3.5;
    qualifies = score >= 74.0 && defensivePower >= 4.0;
  } else if (isMid) {
    qualifies =
      score >= 74.5 && (goals + assists >= 6 || averageRating >= 7.35);
  } else if (isAtt) {
    qualifies = score >= 75.0 && (goals + assists * 0.8 >= 12 || goals >= 10);
  } else {
    qualifies = score >= 74.5;
  }


  // Continental TOTS
  let uclTOTS = false;
  if (wonUcl && averageRating >= (isGK ? 7.15 : 7.38) && matches >= 25) {
    uclTOTS = true;
  } else if (
    tier === 1 &&
    averageRating >= (isGK ? 7.3 : 7.55) &&
    matches >= 25 &&

    Math.random() < 0.45
  ) {
    uclTOTS = true;
  }

  return { leagueTOTS: qualifies, uclTOTS: uclTOTS };
};
export {};
