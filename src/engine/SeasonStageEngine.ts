import { Club, CustomPlayer, SeasonResult } from "../types";
import { getEraAdjustedClub, getEraAdjustedClubs } from "./SimulationEngine";
import { getLeagueAndClubStandard } from "../utils/ovrSystem";

// Seeded PRNG for deterministic season generation
let _currentSeed = 123456789;
function setSeed(str: string) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  }
  _currentSeed = h >>> 0;
}
function seededRandom() {
  let t = _currentSeed += 0x6D2B79F5;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return (((t ^ (t >>> 14)) >>> 0) / 4294967296);
}
function seededGetRandomInt(min: number, max: number) {
  return Math.floor(seededRandom() * (max - min + 1)) + min;
}
function seededSample<T>(arr: T[]): T | undefined {
  if (!arr || arr.length === 0) return undefined;
  return arr[seededGetRandomInt(0, arr.length - 1)];
}

import {
  getCountryForLeague,
  getNationalCupLeagues,
  getLeagueTier,
  getPromotedLeague,
  getRelegatedLeague,
  isReserveOrBTeam,
  canClubPromote,
  isYouthLeagueName,
  isTopDivisionLeague as resolveCanonicalTopDivisionLeague,
  getCupNameForLeague as resolveCanonicalCupName,
} from "../utils/clubUtils";
import {
  getHistoricalLeagueSpec,
  getHistoricalLeagueRosterNames,
  isClubActiveInYear,
  getHistoricalClubDisplayName,
  recordCareerPromotionsAndRelegations,
} from "../utils/historicalCompetitions";

export interface LeagueTeamStanding {
  rank: number;
  name: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  gf: number;
  ga: number;
  gd: number;
  points: number;
  ovr: number;
  isPlayerTeam: boolean;
  status?: "CHAMPIONS" | "PROMOTED" | "UCL" | "UEL" | "RELEGATED";
}

export interface KnockoutMatch {
  home: string;
  away: string;
  homeScore: number;
  awayScore: number;
  aggregateHome?: number;
  aggregateAway?: number;
  isTwoLegged?: boolean;
  leg1Home?: number;
  leg1Away?: number;
  leg2Home?: number;
  leg2Away?: number;
  homePens?: number;
  awayPens?: number;
  decidedBy?: "FT" | "AET" | "PENS" | "AGG";
  winner: string;
  isPlayerMatch?: boolean;
  playerGoals?: number;
  playerAssists?: number;
  playerRating?: number;
}

export interface DomesticCupState {
  name: string;
  currentStage: "R32" | "R16" | "QF" | "SF" | "F" | "WINNER" | "ELIMINATED";
  bracket: Record<string, KnockoutMatch[]>;
  winner?: string;
  isPlayerAlive: boolean;
  isPlayerInCup?: boolean;
  playerReachedStage: string;
}

export interface UCLSwissStanding {
  rank: number;
  name: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  gf: number;
  ga: number;
  gd: number;
  points: number;
  ovr: number;
  isPlayerTeam: boolean;
}

export interface UCLGroupStanding {
  groupName: string;
  teams: LeagueTeamStanding[];
}

export interface UCLState {
  name: string; // e.g. "UEFA Champions League", "UEFA Europa League", "UEFA Conference League", "Copa Libertadores", etc.
  shortName: string; // e.g. "UCL", "UEL", "UECL", "Libertadores", "Sudamericana"
  tier?: "UCL" | "UEL" | "UECL" | "LIBERTADORES" | "SUDAMERICANA" | "CONCACAF" | "LEAGUES_CUP" | "ACL" | "ACL_TWO" | "CAF" | "CAF_CONFED";
  themeColor?: {
    primary: string; // Hex color e.g. #1e1b4b
    accent: string;  // Hex color e.g. #38bdf8 or #f97316 or #10b981
    text: string;    // CSS class or hex
    badgeBg: string; // Tailwind class
    headerGradient: string; // Tailwind class
  };
  format: "SWISS_36" | "GROUPS_32" | "EUROPEAN_CUP";
  year: number;
  swissTable?: UCLSwissStanding[];
  groups?: UCLGroupStanding[];
  knockoutBrackets: Record<string, KnockoutMatch[]>; // 'PLAYOFFS', 'R32', 'R16', 'QF', 'SF', 'F'
  currentStage: "LEAGUE_PHASE" | "GROUPS" | "PLAYOFFS" | "R16" | "QF" | "SF" | "F" | "FINISHED";
  isPlayerInUcl: boolean;
  isPlayerAlive: boolean;
  playerReachedStage: string;
  winner?: string;
}

export type LeagueScheduleCycle =
  | "AUG_MAY_FESTIVE"
  | "AUG_MAY_WINTER_BREAK"
  | "CALENDAR_FEB_NOV"
  | "APERTURA_CLAUSURA";

export interface LeagueStageMeta {
  num: 1 | 2 | 3 | 4 | 5;
  period: string;
  shortPeriod: string;
  title: string;
  isWinterBreak?: boolean;
}

export interface LeagueTimelineStep {
  name: string;
  line: string;
  stageNumber: 1 | 2 | 3 | 4 | 5;
  seasonFraction: number;
}

export interface LeagueScheduleProfile {
  cycle: LeagueScheduleCycle;
  cycleLabel: string;
  totalLeagueMatches: number;
  pointsPerWin: number;
  stageMeta: LeagueStageMeta[];
  stageWeights: number[];
  cupRoundToStageIdx: Record<"R16" | "QF" | "SF" | "F", number>;
  continentalKoStageIdx: Record<"R32" | "PLAYOFFS" | "R16" | "QF" | "SF" | "F", number>;
  windowLabels: { preSeason: string; midSeason: string };
  buildTimeline: (isFirstHalf: boolean, goals: number, trophiesCount: number) => LeagueTimelineStep[];
}

export function getLeagueScheduleProfile(league: string, year: number): LeagueScheduleProfile {
  const l = (league || "").toLowerCase();
  const histSpec = getHistoricalLeagueSpec(league, year);
  const totalLeagueMatches = histSpec.matchesPerSeason || 38;
  const pointsPerWin = histSpec.pointsPerWin || 3;

  const isCalendarYear =
    l.includes("mls") ||
    l.includes("major league soccer") ||
    l.includes("brasileirão") ||
    l.includes("brasileirao") ||
    l.includes("série a") && (l.includes("brasil") || l.includes("brazil")) ||
    l.includes("série b") && (l.includes("brasil") || l.includes("brazil")) ||
    l.includes("primera división") ||
    l.includes("primera division") ||
    l.includes("liga profesional") ||
    l.includes("primera nacional") ||
    l.includes("j1") ||
    l.includes("j2") ||
    l.includes("j3") ||
    l.includes("j-league") ||
    l.includes("k-league") ||
    l.includes("k league") ||
    l.includes("chinese super") ||
    l.includes("csl") ||
    l.includes("eliteserien") ||
    l.includes("allsvenskan") ||
    l.includes("veikkausliiga") ||
    l.includes("league of ireland") ||
    l.includes("canadian premier") ||
    l.includes("uruguay") ||
    l.includes("chile") ||
    l.includes("ecuador") ||
    l.includes("peru") ||
    l.includes("paraguay") ||
    l.includes("bolivia");

  const isSplitSeason =
    l.includes("liga mx") ||
    l.includes("expansión") ||
    l.includes("expansion") ||
    l.includes("categoría primera") ||
    l.includes("categoria primera") ||
    l.includes("costa rica");

  const isWinterBreak =
    !isCalendarYear &&
    !isSplitSeason &&
    (l.includes("bundesliga") ||
      l.includes("2. bundesliga") ||
      l.includes("3. liga") ||
      l.includes("ligue 1") ||
      l.includes("ligue 2") ||
      l.includes("eredivisie") ||
      l.includes("eerste divisie") ||
      l.includes("swiss") ||
      l.includes("austrian") ||
      l.includes("russian") ||
      l.includes("ekstraklasa") ||
      l.includes("ukraine") ||
      l.includes("czech") ||
      l.includes("belgian") ||
      l.includes("superliga"));

  if (isCalendarYear) {
    const isMLS = l.includes("mls") || l.includes("major league") || l.includes("canadian");
    const isBrasil = l.includes("brasil") || l.includes("brazil") || l.includes("brasileirão") || l.includes("brasileirao");
    const stageMeta: LeagueStageMeta[] = isMLS
      ? [
          { num: 1, period: "Feb – Apr", shortPeriod: "Feb–Apr", title: "Spring Kickoff" },
          { num: 2, period: "May – Jun", shortPeriod: "May–Jun", title: "Summer Swing & Cup" },
          { num: 3, period: "Jul – Aug", shortPeriod: "Jul–Aug", title: "Mid-Season & Leagues Cup" },
          { num: 4, period: "Sep – Oct", shortPeriod: "Sep–Oct", title: "Decision Day Push" },
          { num: 5, period: "Nov – Dec", shortPeriod: "Nov–Dec", title: "MLS Cup Playoffs" },
        ]
      : isBrasil
      ? [
          { num: 1, period: "Feb – Apr", shortPeriod: "Feb–Apr", title: "State / Opening Rounds" },
          { num: 2, period: "May – Jun", shortPeriod: "May–Jun", title: "Campeonato Grind" },
          { num: 3, period: "Jul – Aug", shortPeriod: "Jul–Aug", title: "Mid-Season Window" },
          { num: 4, period: "Sep – Oct", shortPeriod: "Sep–Oct", title: "Continental Knockouts" },
          { num: 5, period: "Nov – Dec", shortPeriod: "Nov–Dec", title: "Title Run-In" },
        ]
      : [
          { num: 1, period: "Feb – Apr", shortPeriod: "Feb–Apr", title: "Spring Opener" },
          { num: 2, period: "May – Jun", shortPeriod: "May–Jun", title: "Mid-Year Campaign" },
          { num: 3, period: "Jul – Aug", shortPeriod: "Jul–Aug", title: "Mid-Season Window" },
          { num: 4, period: "Sep – Oct", shortPeriod: "Sep–Oct", title: "Autumn Knockouts" },
          { num: 5, period: "Nov – Dec", shortPeriod: "Nov–Dec", title: "Season Finale" },
        ];

    return {
      cycle: "CALENDAR_FEB_NOV",
      cycleLabel: isMLS ? "Feb–Dec Calendar + Playoffs" : "Feb–Dec Calendar Year",
      totalLeagueMatches,
      pointsPerWin,
      stageMeta,
      stageWeights: [0.20, 0.24, 0.20, 0.22, 0.14],
      cupRoundToStageIdx: { R16: 1, QF: 2, SF: 3, F: 4 },
      continentalKoStageIdx: { R32: 1, PLAYOFFS: 2, R16: 2, QF: 3, SF: 3, F: 4 },
      windowLabels: { preSeason: "February Pre-Season", midSeason: "July Mid-Season Window" },
      buildTimeline: (isFirstHalf, goals, trophiesCount) =>
        isFirstHalf
          ? [
              { name: "February Pre-Season", line: "Pre-season camp wrapped up. Matchday 1 fitness targets locked.", stageNumber: 1, seasonFraction: 0.04 },
              { name: "March Opening Fixtures", line: "Calendar-year campaign underway across domestic and cup fronts.", stageNumber: 1, seasonFraction: 0.14 },
              { name: "April Sprint", line: goals > 5 ? "Clinical early finishing firing the club up the standings." : "Disciplined tactical shape building early momentum.", stageNumber: 1, seasonFraction: 0.24 },
              { name: "May Fixtures & Cup", line: "Busy May schedule mixing league travel and cup rounds.", stageNumber: 2, seasonFraction: 0.37 },
              { name: "June Mid-Season Checkpoint", line: "Halfway mark reached ahead of the mid-season transfer window.", stageNumber: 2, seasonFraction: 0.50 },
            ]
          : [
              { name: "July Mid-Season Window", line: "Mid-year squad reinforcements and tactical tweaks locked in.", stageNumber: 3, seasonFraction: 0.55 },
              { name: "August Summer Clash", line: "High-intensity derby and regional continental fixtures underway.", stageNumber: 3, seasonFraction: 0.66 },
              { name: "September Run-In", line: "Final third of the campaign intensifies across every table.", stageNumber: 4, seasonFraction: 0.78 },
              { name: "October Knockout Fever", line: trophiesCount > 0 ? "Surging toward silverware in decisive autumn knockouts." : "Key points decided against direct title and playoff rivals.", stageNumber: 4, seasonFraction: 0.90 },
              { name: "November–December Finale", line: "Championship standings and playoff silverware settled.", stageNumber: 5, seasonFraction: 1.0 },
            ],
    };
  }

  if (isSplitSeason) {
    return {
      cycle: "APERTURA_CLAUSURA",
      cycleLabel: "Apertura / Clausura Split",
      totalLeagueMatches,
      pointsPerWin,
      stageMeta: [
        { num: 1, period: "Jul – Sep", shortPeriod: "Jul–Sep", title: "Apertura Opener" },
        { num: 2, period: "Oct – Dec", shortPeriod: "Oct–Dec", title: "Apertura Liguilla" },
        { num: 3, period: "Jan – Feb", shortPeriod: "Jan–Feb", title: "Clausura Kickoff" },
        { num: 4, period: "Mar – Apr", shortPeriod: "Mar–Apr", title: "Continental & Run-In" },
        { num: 5, period: "May", shortPeriod: "May", title: "Clausura Liguilla" },
      ],
      stageWeights: [0.22, 0.24, 0.20, 0.20, 0.14],
      cupRoundToStageIdx: { R16: 1, QF: 2, SF: 3, F: 4 },
      continentalKoStageIdx: { R32: 2, PLAYOFFS: 2, R16: 3, QF: 3, SF: 4, F: 4 },
      windowLabels: { preSeason: "July Pre-Season", midSeason: "January Clausura Window" },
      buildTimeline: (isFirstHalf, goals, trophiesCount) =>
        isFirstHalf
          ? [
              { name: "July Apertura Kickoff", line: "Opening tournament training blocks and tactical drills complete.", stageNumber: 1, seasonFraction: 0.04 },
              { name: "August Apertura Push", line: "Early Apertura league rhythm and continental qualifying tested.", stageNumber: 1, seasonFraction: 0.15 },
              { name: "September Table Battle", line: goals > 5 ? "Sharp finishing driving top-half Apertura momentum." : "Balanced midfield control keeping clean sheets intact.", stageNumber: 1, seasonFraction: 0.25 },
              { name: "October–November Fixtures", line: "Late Apertura push for direct Liguilla qualification.", stageNumber: 2, seasonFraction: 0.38 },
              { name: "December Apertura Finale", line: "First half concludes before the short winter break.", stageNumber: 2, seasonFraction: 0.50 },
            ]
          : [
              { name: "January Clausura Window", line: "Winter reinforcements integrated ahead of the Clausura kickoff.", stageNumber: 3, seasonFraction: 0.55 },
              { name: "February Clausura Fixtures", line: "Spring fixtures and Champions Cup ties demand full intensity.", stageNumber: 3, seasonFraction: 0.66 },
              { name: "March Continental Surge", line: "League table and continental knockout progression collide.", stageNumber: 4, seasonFraction: 0.78 },
              { name: "April Qualification Push", line: trophiesCount > 0 ? "Liguilla momentum peaking at the decisive hour." : "Final regular-season points decide playoff seeding.", stageNumber: 4, seasonFraction: 0.90 },
              { name: "May Clausura Liguilla", line: "Championship playoffs and domestic honors finalized.", stageNumber: 5, seasonFraction: 1.0 },
            ],
    };
  }

  if (isWinterBreak) {
    return {
      cycle: "AUG_MAY_WINTER_BREAK",
      cycleLabel: "Aug–May + Winter Break",
      totalLeagueMatches,
      pointsPerWin,
      stageMeta: [
        { num: 1, period: "Aug – Oct", shortPeriod: "Aug–Oct", title: "Early Campaign" },
        { num: 2, period: "Nov – Mid Dec", shortPeriod: "Nov–Dec", title: "Hinrunde Finale" },
        { num: 3, period: "Late Jan – Feb", shortPeriod: "Jan–Feb", title: "Winter Restart", isWinterBreak: true },
        { num: 4, period: "Mar – Apr", shortPeriod: "Mar–Apr", title: "Spring Knockouts" },
        { num: 5, period: "May", shortPeriod: "May", title: "Season Finale" },
      ],
      stageWeights: [0.22, 0.24, 0.18, 0.22, 0.14],
      cupRoundToStageIdx: { R16: 1, QF: 2, SF: 3, F: 4 },
      continentalKoStageIdx: { R32: 1, PLAYOFFS: 2, R16: 3, QF: 3, SF: 4, F: 4 },
      windowLabels: { preSeason: "August Pre-Season", midSeason: "Winter Break Camp" },
      buildTimeline: (isFirstHalf, goals, trophiesCount) =>
        isFirstHalf
          ? [
              { name: "August Pre-Season", line: "Summer fitness camp and opening cup tie completed.", stageNumber: 1, seasonFraction: 0.04 },
              { name: "September Fixtures", line: "Domestic and continental campaigns hit full stride.", stageNumber: 1, seasonFraction: 0.15 },
              { name: "October Momentum", line: goals > 5 ? "Spectacular goal conversion lifting stadium energy." : "Compact tactical discipline setting the league tempo.", stageNumber: 1, seasonFraction: 0.26 },
              { name: "November Grind", line: "Colder nights and tight midweek cup/continental turnarounds.", stageNumber: 2, seasonFraction: 0.38 },
              { name: "Mid-December Winter Break", line: "Hinrunde wraps up ahead of the scheduled winter pause.", stageNumber: 2, seasonFraction: 0.50 },
            ]
          : [
              { name: "Winter Break Restart", line: "Warm-weather training camp complete; Rückrunde kicks off.", stageNumber: 3, seasonFraction: 0.55 },
              { name: "February Restart Clash", line: "Fresh legs tested in high-stakes February fixtures.", stageNumber: 3, seasonFraction: 0.66 },
              { name: "March Title & KO Battles", line: "Spring European knockouts and domestic run-in intensify.", stageNumber: 4, seasonFraction: 0.78 },
              { name: "April Semi-Final Push", line: trophiesCount > 0 ? "Battling on all fronts with silverware within reach." : "Crucial points battled under relentless spring pressure.", stageNumber: 4, seasonFraction: 0.90 },
              { name: "May Finale", line: "Final matchday and cup final silverware settled.", stageNumber: 5, seasonFraction: 1.0 },
            ],
    };
  }

  // Default: Aug–May Festive (Premier League, La Liga, Serie A, Championship, Portugal, Scotland, etc.)
  return {
    cycle: "AUG_MAY_FESTIVE",
    cycleLabel: "Aug–May Continuous",
    totalLeagueMatches,
    pointsPerWin,
    stageMeta: [
      { num: 1, period: "Aug – Oct", shortPeriod: "Aug–Oct", title: "Early Campaign" },
      { num: 2, period: "Nov – Dec", shortPeriod: "Nov–Dec", title: "Festive Marathon" },
      { num: 3, period: "Jan – Feb", shortPeriod: "Jan–Feb", title: "Winter Crunch" },
      { num: 4, period: "Mar – Apr", shortPeriod: "Mar–Apr", title: "Title & KO Race" },
      { num: 5, period: "May – Jun", shortPeriod: "May–Jun", title: "Season Finale" },
    ],
    stageWeights: [0.22, 0.24, 0.20, 0.20, 0.14],
    cupRoundToStageIdx: { R16: 1, QF: 2, SF: 3, F: 4 },
    continentalKoStageIdx: { R32: 1, PLAYOFFS: 2, R16: 3, QF: 3, SF: 4, F: 4 },
    windowLabels: { preSeason: "August Pre-Season", midSeason: "January Transfer Window" },
    buildTimeline: (isFirstHalf, goals, trophiesCount) =>
      isFirstHalf
        ? [
            { name: "August Pre-Season", line: "Squad chemistry drills wrapped. Opening matchday playbook set.", stageNumber: 1, seasonFraction: 0.04 },
            { name: "September Fixtures", line: "Domestic campaign and early continental nights underway.", stageNumber: 1, seasonFraction: 0.15 },
            { name: "October Momentum", line: goals > 5 ? "Relentless finishing run sparking fan excitement across the league!" : "Executing disciplined tactical routines to control match tempos.", stageNumber: 1, seasonFraction: 0.25 },
            { name: "November Heavy Schedule", line: "Busy autumn calendar and cup draws demand squad depth.", stageNumber: 2, seasonFraction: 0.38 },
            { name: "December Festive Run", line: "Dense festive fixture list navigated heading into January.", stageNumber: 2, seasonFraction: 0.50 },
          ]
        : [
            { name: "January Winter Window", line: "Mid-season tactical refinements applied as the second half opens.", stageNumber: 3, seasonFraction: 0.55 },
            { name: "February Cup & Derby Clash", line: "High-intensity rivalry fixtures and knockout draws tested.", stageNumber: 3, seasonFraction: 0.66 },
            { name: "March Title Battles", line: "Championship and European qualification races heat up.", stageNumber: 4, seasonFraction: 0.78 },
            { name: "April Cup & European Fever", line: trophiesCount > 0 ? "Peaking for silverware in high-stakes elimination rounds." : "Every fixture carries season-defining weight in the run-in.", stageNumber: 4, seasonFraction: 0.90 },
            { name: "May Grand Finale", line: "League table and final cup silverware concluded.", stageNumber: 5, seasonFraction: 1.0 },
          ],
  };
}

export interface SeasonStagePart {
  partIndex: number; // 1 to 5
  title: string;
  period: string; // e.g. "Aug - Oct: Early Campaign"
  leagueMatchesCount: number;
  cupMatchesCount: number;
  uclMatchesCount: number;
  playerGoals: number;
  playerAssists: number;
  playerMatches: number;
  isUpcoming?: boolean;
  tickerLogs: string[];
  highlightMatches: {
    competition: string;
    opponent: string;
    score: string;
    result: "WIN" | "DRAW" | "LOSS";
    playerGoals: number;
    playerAssists: number;
    playerRating: number;
    notes: string;
  }[];
}

export interface SeasonStageData {
  leagueName: string;
  scheduleCycle?: LeagueScheduleCycle;
  pointsPerWin?: number;
  totalLeagueMatches?: number;
  isFirstHalfOnly?: boolean;
  stageMeta?: LeagueStageMeta[];
  leagueTable: LeagueTeamStanding[];
  firstHalfLeagueTable?: LeagueTeamStanding[];
  domesticCup: DomesticCupState;
  ucl: UCLState;
  parts: SeasonStagePart[];
}

export function computeScaledLeagueStandings(
  leagueTable: LeagueTeamStanding[],
  stageFactor: number,
  pointsPerWin: number = 3,
  firstHalfLeagueTable?: LeagueTeamStanding[]
): LeagueTeamStanding[] {
  if (!leagueTable || leagueTable.length === 0) return [];
  if (stageFactor <= 0) {
    return leagueTable.map((team, idx) => ({
      ...team,
      played: 0,
      won: 0,
      drawn: 0,
      lost: 0,
      gf: 0,
      ga: 0,
      gd: 0,
      points: 0,
      rank: idx + 1,
    }));
  }

  if (firstHalfLeagueTable && firstHalfLeagueTable.length > 0 && stageFactor >= 0.49) {
    const halfMap = new Map<string, LeagueTeamStanding>();
    for (const row of firstHalfLeagueTable) {
      halfMap.set(canonicalizeClubName(row.name).toLowerCase(), row);
    }
    const t2 = Math.min(1, Math.max(0, (stageFactor - 0.5) / 0.5));
    const interpolated = leagueTable.map((fullRow) => {
      const halfRow = halfMap.get(canonicalizeClubName(fullRow.name).toLowerCase());
      if (!halfRow || fullRow.played < halfRow.played) {
        const played = Math.max(0, Math.round(fullRow.played * stageFactor));
        const won = Math.min(played, Math.round(fullRow.won * stageFactor));
        const drawn = Math.min(played - won, Math.round(fullRow.drawn * stageFactor));
        const lost = Math.max(0, played - won - drawn);
        const gf = Math.max(won, Math.round(fullRow.gf * stageFactor));
        const ga = Math.max(lost, Math.round(fullRow.ga * stageFactor));
        return {
          ...fullRow,
          played,
          won,
          drawn,
          lost,
          gf,
          ga,
          gd: gf - ga,
          points: won * pointsPerWin + drawn,
        };
      }
      const played = halfRow.played + Math.round((fullRow.played - halfRow.played) * t2);
      const won = Math.min(
        played,
        Math.max(halfRow.won, halfRow.won + Math.round((fullRow.won - halfRow.won) * t2))
      );
      const drawn = Math.min(
        played - won,
        Math.max(0, halfRow.drawn + Math.round((fullRow.drawn - halfRow.drawn) * t2))
      );
      const lost = Math.max(0, played - won - drawn);
      const gf = Math.max(halfRow.gf, halfRow.gf + Math.round((fullRow.gf - halfRow.gf) * t2));
      const ga = Math.max(halfRow.ga, halfRow.ga + Math.round((fullRow.ga - halfRow.ga) * t2));
      return {
        ...fullRow,
        played,
        won,
        drawn,
        lost,
        gf,
        ga,
        gd: gf - ga,
        points: won * pointsPerWin + drawn,
      };
    });

    interpolated.sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.gd !== a.gd) return b.gd - a.gd;
      if (b.won !== a.won) return b.won - a.won;
      return a.rank - b.rank;
    });
    return interpolated.map((team, idx) => ({ ...team, rank: idx + 1 }));
  }

  const scaled = leagueTable.map((team) => {
    const scaledPlayed = Math.max(0, Math.round(team.played * stageFactor));
    if (scaledPlayed === 0) {
      return {
        ...team,
        played: 0,
        won: 0,
        drawn: 0,
        lost: 0,
        gf: 0,
        ga: 0,
        gd: 0,
        points: 0,
      };
    }
    const scaledWon = Math.min(scaledPlayed, Math.round(team.won * stageFactor));
    const scaledDrawn = Math.min(scaledPlayed - scaledWon, Math.round(team.drawn * stageFactor));
    const scaledLost = Math.max(0, scaledPlayed - scaledWon - scaledDrawn);
    const scaledPts = scaledWon * pointsPerWin + scaledDrawn;
    const scaledGf = Math.max(scaledWon, Math.round((team.gf ?? 0) * stageFactor));
    const scaledGa = Math.max(scaledLost, Math.round((team.ga ?? 0) * stageFactor));
    const scaledGd = team.gf !== undefined && team.ga !== undefined ? scaledGf - scaledGa : Math.round(team.gd * stageFactor);
    return {
      ...team,
      played: scaledPlayed,
      won: scaledWon,
      drawn: scaledDrawn,
      lost: scaledLost,
      gf: scaledGf,
      ga: scaledGa,
      points: scaledPts,
      gd: scaledGd,
    };
  });

  scaled.sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.gd !== a.gd) return b.gd - a.gd;
    return b.won - a.won;
  });

  return scaled.map((team, idx) => ({ ...team, rank: idx + 1 }));
}

export type WorldRegion = "EUROPE" | "SOUTH_AMERICA" | "NORTH_AMERICA" | "ASIA" | "AFRICA";

export function getRegionForLeague(league: string): WorldRegion {
  const l = (league || "").toLowerCase();
  if (
    l.includes("primera división") ||
    l.includes("primera division") ||
    l.includes("primera nacional") ||
    l.includes("primera b") ||
    l.includes("brasileirão") ||
    l.includes("brasileirao") ||
    l.includes("série b") ||
    l.includes("serie b") && (l.includes("brasil") || l.includes("brazil")) ||
    l.includes("série c") ||
    l.includes("série d") ||
    l.includes("serie d") ||
    l.includes("liga profesional") ||
    l.includes("uruguay") ||
    l.includes("chile") ||
    l.includes("colombia") ||
    l.includes("categoría primera") ||
    l.includes("categoria primera") ||
    l.includes("peru") ||
    l.includes("ecuador") ||
    l.includes("bolivia") ||
    l.includes("paraguay") ||
    l.includes("argentin") ||
    l.includes("brazil") ||
    l.includes("brasil")
  ) {
    return "SOUTH_AMERICA";
  }
  if (
    l.includes("mls") ||
    l.includes("major league soccer") ||
    l.includes("nasl") ||
    l.includes("usl") ||
    l.includes("liga mx") ||
    l.includes("expansión") ||
    l.includes("expansion") ||
    l.includes("mexico") ||
    l.includes("canadian") ||
    l.includes("concacaf") ||
    l.includes("costa rica") ||
    l.includes("honduras")
  ) {
    return "NORTH_AMERICA";
  }
  if (
    l.includes("saudi") ||
    l.includes("j-league") ||
    l.includes("j1") ||
    l.includes("j2") ||
    l.includes("j3") ||
    l.includes("k-league") ||
    l.includes("k league") ||
    l.includes("qatar") ||
    l.includes("uae") ||
    l.includes("emirates") ||
    l.includes("csl") ||
    l.includes("chinese") ||
    l.includes("persian") ||
    l.includes("iran") ||
    l.includes("a-league") ||
    l.includes("japan") ||
    l.includes("korea") ||
    l.includes("australia") ||
    l.includes("indian") ||
    l.includes("uzbek") ||
    l.includes("asian")
  ) {
    return "ASIA";
  }
  if (
    l.includes("egypt") ||
    l.includes("moroc") ||
    l.includes("botola") ||
    l.includes("tunis") ||
    l.includes("south african") ||
    l.includes("psl") ||
    l.includes("congo") ||
    l.includes("linafoot") ||
    l.includes("algeria") ||
    l.includes("nigeria") ||
    l.includes("ghana") ||
    l.includes("ivory") ||
    l.includes("ivoire") ||
    l.includes("senegal") ||
    l.includes("caf")
  ) {
    return "AFRICA";
  }
  return "EUROPE";
}

export function isTopDivisionLeague(league: string): boolean {
  return resolveCanonicalTopDivisionLeague(league);
}

export function getContinentalCompetitionName(league: string, year: number): string {
  const region = getRegionForLeague(league);
  switch (region) {
    case "SOUTH_AMERICA":
      return "Copa Libertadores";
    case "NORTH_AMERICA":
      return year < 2008
        ? "CONCACAF Champions' Cup"
        : year < 2024
        ? "CONCACAF Champions League"
        : "CONCACAF Champions Cup";
    case "ASIA":
      return year < 2003
        ? "Asian Club Championship"
        : year >= 2024
        ? "AFC Champions League Elite"
        : "AFC Champions League";
    case "AFRICA":
      return year < 1997 ? "African Cup of Champions Clubs" : "CAF Champions League";
    case "EUROPE":
    default:
      if (year < 1992) return "European Champion Clubs' Cup";
      return "UEFA Champions League";
  }
}

export function getContinentalShortName(league: string, year: number): string {
  const region = getRegionForLeague(league);
  switch (region) {
    case "SOUTH_AMERICA":
      return "Libertadores";
    case "NORTH_AMERICA":
      return year < 2008 ? "CONCACAF Cup" : "CONCACAF";
    case "ASIA":
      return year < 2003 ? "Asian Cup" : year >= 2024 ? "ACL Elite" : "ACL";
    case "AFRICA":
      return "CAF CL";
    case "EUROPE":
    default:
      if (year < 1992) return "European Cup";
      return "UCL";
  }
}

export interface ContinentalTrophySpec {
  region: WorldRegion;
  topStarted: boolean;
  topName: string;
  secondaryStarted: boolean;
  secondaryName: string;
  cupWinnersStarted: boolean;
  cupWinnersName: string;
  tertiaryStarted: boolean;
  tertiaryName: string;
  superCupStarted: boolean;
  superCupName: string;
}

export function getContinentalTrophySpecForLeague(league: string, year: number): ContinentalTrophySpec {
  const region = getRegionForLeague(league);

  if (region === "SOUTH_AMERICA") {
    return {
      region,
      topStarted: year >= 1960,
      topName: "Copa Libertadores",
      secondaryStarted: year >= 1988,
      secondaryName:
        year < 1998
          ? "Supercopa Libertadores"
          : year < 2002
          ? "Copa Mercosur"
          : "Copa Sudamericana",
      cupWinnersStarted: false,
      cupWinnersName: "",
      tertiaryStarted: false,
      tertiaryName: "",
      superCupStarted: year >= 1989,
      superCupName: "Recopa Sudamericana",
    };
  }

  if (region === "NORTH_AMERICA") {
    return {
      region,
      topStarted: year >= 1962,
      topName:
        year < 2008
          ? "CONCACAF Champions' Cup"
          : year < 2024
          ? "CONCACAF Champions League"
          : "CONCACAF Champions Cup",
      secondaryStarted: year >= 2019,
      secondaryName: "Leagues Cup",
      cupWinnersStarted: year >= 1991 && year <= 1998,
      cupWinnersName: "CONCACAF Cup Winners' Cup",
      tertiaryStarted: false,
      tertiaryName: "",
      superCupStarted: year >= 2018,
      superCupName: "Campeones Cup",
    };
  }

  if (region === "ASIA") {
    return {
      region,
      topStarted: (year >= 1967 && year <= 1971) || year >= 1985,
      topName:
        year < 2003
          ? "Asian Club Championship"
          : year < 2024
          ? "AFC Champions League"
          : "AFC Champions League Elite",
      secondaryStarted: year >= 2004,
      secondaryName: year < 2024 ? "AFC Cup" : "AFC Champions League Two",
      cupWinnersStarted: year >= 1990 && year <= 2002,
      cupWinnersName: "Asian Cup Winners' Cup",
      tertiaryStarted: false,
      tertiaryName: "",
      superCupStarted: year >= 1995 && year <= 2002,
      superCupName: "Asian Super Cup",
    };
  }

  if (region === "AFRICA") {
    return {
      region,
      topStarted: year >= 1964,
      topName: year < 1997 ? "African Cup of Champions Clubs" : "CAF Champions League",
      secondaryStarted: year >= 1992,
      secondaryName: year < 2004 ? "CAF Cup" : "CAF Confederation Cup",
      cupWinnersStarted: year >= 1975 && year <= 2003,
      cupWinnersName: "African Cup Winners' Cup",
      tertiaryStarted: false,
      tertiaryName: "",
      superCupStarted: year >= 1993,
      superCupName: "CAF Super Cup",
    };
  }

  // EUROPE (UEFA)
  return {
    region: "EUROPE",
    topStarted: year >= 1955,
    topName: year < 1992 ? "European Champion Clubs' Cup" : "UEFA Champions League",
    secondaryStarted: year >= 1955,
    secondaryName:
      year < 1971
        ? "Inter-Cities Fairs Cup"
        : year < 2009
        ? "UEFA Cup"
        : "UEFA Europa League",
    cupWinnersStarted: year >= 1960 && year <= 1999,
    cupWinnersName: "European Cup Winners' Cup",
    tertiaryStarted: year >= 2021,
    tertiaryName: year >= 2024 ? "UEFA Conference League" : "UEFA Europa Conference League",
    superCupStarted: year >= 1973,
    superCupName: "UEFA Super Cup",
  };
}

export function getCupNameForLeague(league: string, year: number = 2025): string {
  return resolveCanonicalCupName(league, year);
}

export function getLeagueCupNameForLeague(league: string, year: number = 2025): string | null {
  if (isYouthLeagueName(league)) return null;
  const l = (league || "").toLowerCase();

  // Check specific non-England leagues BEFORE generic England matching
  // Japan J.League Cup (1992+)
  if (l.includes("j1") || l.includes("j-league") || l.includes("j.league") || l.includes("j league") || l.includes("japan")) {
    if (year >= 1992) return year < 2016 ? "J.League Yamazaki Nabisco Cup" : "J.League YBC Levain Cup";
    return null;
  }

  // Korea League Cup (1992-2011)
  if (l.includes("k league") || l.includes("k-league") || l.includes("korea")) {
    if (year >= 1992 && year <= 2011) return "Korean League Cup";
    return null;
  }

  // UAE League Cup (2008+)
  if (l.includes("uae") || l.includes("emirates")) {
    if (year >= 2008) return "UAE League Cup";
    return null;
  }

  // Israel Toto Cup (1984+)
  if (l.includes("israeli") || l.includes("israel")) {
    if (year >= 1984) return "Toto Cup";
    return null;
  }

  // Scotland Scottish League Cup (1947+)
  if (l.includes("scottish") || l.includes("scotland")) {
    if (year >= 1947) return "Scottish League Cup";
    return null;
  }

  // Northern Ireland League Cup (1986+)
  if (l.includes("northern irish") || l.includes("nifl") || l.includes("irish premiership")) {
    if (year >= 1986) return "Northern Ireland Football League Cup";
    return null;
  }

  // Ireland League of Ireland Cup (1973-2020)
  if (l.includes("league of ireland") || (l.includes("ireland") && !l.includes("northern"))) {
    if (year >= 1973 && year <= 2020) return "League of Ireland Cup";
    return null;
  }

  // Wales Welsh League Cup (1992+)
  if (l.includes("cymru") || l.includes("welsh") || l.includes("wales")) {
    if (year >= 1992) return "Welsh League Cup";
    return null;
  }

  // Belgium League Cup (1997-2000)
  if (l.includes("belgian") || l.includes("jupiler")) {
    if (year >= 1997 && year <= 2000) return "Belgian League Cup";
    return null;
  }

  // China League Cup (2004-2005)
  if (l.includes("csl") || l.includes("chinese")) {
    if (year >= 2004 && year <= 2005) return "Chinese Super League Cup";
    return null;
  }

  // Poland Ekstraklasa Cup (1999-2002, 2006-2009)
  if (l.includes("ekstraklasa")) {
    if ((year >= 1999 && year <= 2002) || (year >= 2006 && year <= 2009)) return "Ekstraklasa Cup";
    return null;
  }

  // Portugal Taça da Liga (2008+)
  if (l.includes("primeira liga") || l.includes("liga portugal") || l.includes("portugal")) {
    if (year >= 2008) return "Taça da Liga";
    return null;
  }

  // Argentina Copa de la Liga Profesional (2020-2024)
  if ((l.includes("liga profesional") || l.includes("argentin")) && !l.includes("nacional") && !l.includes("primera b")) {
    if (year >= 2020 && year <= 2024) return "Copa de la Liga Profesional";
    return null;
  }

  // France Coupe de la Ligue (1995-2020)
  if (
    (l.includes("ligue 1") || l.includes("division 1") || l.includes("ligue 2")) &&
    !l.includes("tunis") &&
    !l.includes("algeria") &&
    !l.includes("congo") &&
    !l.includes("senegal") &&
    !l.includes("ivory") &&
    !l.includes("mali") &&
    !l.includes("morocc")
  ) {
    if (year >= 1995 && year <= 2020) return "Coupe de la Ligue";
    return null;
  }

  // Germany DFB-Ligapokal (1997-2007)
  if ((l.includes("bundesliga") || l.includes("2. bundesliga")) && !l.includes("austrian") && !l.includes("ddr")) {
    if (year >= 1997 && year <= 2007) return "DFB-Ligapokal";
    return null;
  }

  // Spain Copa de la Liga (1983-1986)
  if (l.includes("la liga") && !l.includes("la liga 2") && !l.includes("segunda")) {
    if (year >= 1983 && year <= 1986) return "Copa de la Liga";
    return null;
  }

  // England League Cup (founded 1960/61) - top 4 tiers only
  if (
    (l.includes("premier league") ||
      l.includes("first division") ||
      l.includes("championship") ||
      l.includes("second division") ||
      l.includes("league one") ||
      l.includes("third division") ||
      l.includes("league two") ||
      l.includes("fourth division")) &&
    !l.includes("scottish") &&
    !l.includes("russian") &&
    !l.includes("ukrain") &&
    !l.includes("egypt") &&
    !l.includes("saudi") &&
    !l.includes("uae") &&
    !l.includes("qatar") &&
    !l.includes("indian") &&
    !l.includes("canadian") &&
    !l.includes("nigeria") &&
    !l.includes("ghana") &&
    !l.includes("kenya") &&
    !l.includes("south african") &&
    !l.includes("usl") &&
    !l.includes("austral") &&
    !l.includes("chinese") &&
    !l.includes("israel") &&
    !l.includes("cypriot") &&
    !l.includes("georgia") &&
    !l.includes("bosnia") &&
    !l.includes("azerbaijan") &&
    !l.includes("kazakh") &&
    !l.includes("armenia") &&
    !l.includes("irish")
  ) {
    if (year < 1961) return null;
    if (year <= 1981) return "Football League Cup";
    if (year <= 1986) return "Milk Cup";
    if (year <= 1990) return "Littlewoods Cup";
    if (year <= 1992) return "Rumbelows Cup";
    if (year <= 1998) return "Coca-Cola Cup";
    if (year <= 2003) return "Worthington Cup";
    if (year <= 2012) return "Carling Cup";
    if (year <= 2016) return "Capital One Cup";
    return "Carabao Cup";
  }

  return null;
}

export function getSuperCupNameForLeague(league: string, year: number = 2025): string | null {
  if (isYouthLeagueName(league)) return null;
  const l = (league || "").toLowerCase();

  // Africa (checked first)
  if (l.includes("egyptian") || l.includes("egypt")) {
    return year >= 2001 ? "Egyptian Super Cup" : null;
  }
  if (l.includes("algeria")) {
    return year === 1981 || (year >= 1992 && year <= 1995) || year === 2006 || year === 2007 || year >= 2013
      ? "Algerian Super Cup"
      : null;
  }
  if (l.includes("tunis")) {
    return (year >= 1960 && year <= 2001) || year >= 2019 ? "Tunisian Super Cup" : null;
  }
  if (l.includes("south african") || l === "psl" || l.includes("betway premiership") || l.includes("dstv premiership")) {
    if (year >= 2008) return "MTN 8";
    if (year >= 2003) return "SAA Supa 8";
    if (year >= 1972) return "BP Top 8";
    return null;
  }
  if (l.includes("moroccan") || l.includes("botola")) {
    // Morocco has no regular annual domestic Super Cup
    return null;
  }

  // Asia & Oceania (checked before generic England/Pro League rules)
  if (l.includes("saudi")) {
    return year >= 2013 ? "Saudi Super Cup" : null;
  }
  if (l.includes("uae") || l.includes("emirates")) {
    return year === 1990 || (year >= 1992 && year <= 1996) || year >= 2008 ? "UAE Super Cup" : null;
  }
  if (l.includes("qatar stars") || l.includes("qatar")) {
    return year >= 1977 && year <= 2019 ? "Sheikh Jassim Cup" : null;
  }
  if (l.includes("persian gulf") || l.includes("iran")) {
    return year === 2005 || year >= 2016 ? "Iranian Super Cup" : null;
  }
  if (l.includes("j1") || l.includes("j-league") || l.includes("j.league") || l.includes("j league") || l.includes("japan")) {
    return year >= 1994 ? "Japanese Super Cup" : null;
  }
  if (l.includes("korean") || l.includes("k-league") || l.includes("k league") || l.includes("korea")) {
    return year >= 1999 && year <= 2006 ? "Korean Super Cup" : null;
  }
  if (l.includes("csl") || l.includes("chinese") || l.includes("china")) {
    return (year >= 1995 && year <= 2003) || year >= 2012 ? "Chinese FA Super Cup" : null;
  }
  if (l.includes("australia") || l.includes("a-league") || l.includes("india") || l.includes("indian") || l.includes("new zealand")) {
    return null;
  }

  // South, Central & North America (checked before Spain/Italy/France)
  if (l.includes("brasileirão") || l.includes("brasileirao") || ((l.includes("brazil") || l.includes("brasil")) && !l.includes("série b") && !l.includes("série c") && !l.includes("série d"))) {
    return year === 1990 || year === 1991 || year >= 2020 ? "Supercopa do Brasil" : null;
  }
  if (l.includes("argentin") || l.includes("liga profesional")) {
    return year >= 2012 && !l.includes("nacional") && !l.includes("primera b") ? "Supercopa Argentina" : null;
  }
  if (l.includes("colombia") || l.includes("categoría primera")) {
    return year >= 2012 ? "Superliga Colombiana" : null;
  }
  if (l.includes("chile") && !l.includes("primera b")) {
    return year >= 2013 ? "Supercopa de Chile" : null;
  }
  if (l.includes("uruguay")) {
    return year >= 2018 ? "Supercopa Uruguaya" : null;
  }
  if (l.includes("ecuador")) {
    return year >= 2020 ? "Supercopa Ecuador" : null;
  }
  if (l.includes("peru")) {
    return year === 2020 ? "Supercopa Peruana" : null;
  }
  if (l.includes("liga mx") || (l.includes("mexico") && !l.includes("expansión"))) {
    return (year >= 1942 && year <= 1995) || (year >= 2003 && year <= 2006) || year >= 2015
      ? "Campeón de Campeones"
      : null;
  }
  if (l.includes("mls") || l.includes("usl") || l.includes("canadian")) {
    return null;
  }

  // Non-Big-5 European nations
  if (l.includes("scottish") || l.includes("scotland")) return null; // Scotland has no Super Cup
  if (l.includes("ireland") || l.includes("fai")) {
    return year >= 2014 && !l.includes("northern") ? "President of Ireland's Cup" : null;
  }
  if (l.includes("primeira liga") || l.includes("liga portugal") || l.includes("portugal")) {
    return year >= 1979 && !l.includes("segunda") && !l.includes("liga 2") && !l.includes("liga 3")
      ? "Supertaça Cândido de Oliveira"
      : null;
  }
  if (l.includes("belgian") || l.includes("jupiler")) {
    return year >= 1979 ? "Belgian Super Cup" : null;
  }
  if (l.includes("süper lig") || l.includes("super lig") || (l.includes("turk") && !l.includes("tff") && !l.includes("1. lig"))) {
    if (year >= 1966 && year <= 1998) return "Presidential Cup";
    if (year >= 2006) return "Turkish Super Cup";
    return null;
  }
  if (l.includes("austrian") || l.includes("austria")) {
    return year >= 1986 && year <= 2004 ? "Austrian Supercup" : null;
  }
  if (l.includes("danish") || l.includes("denmark")) {
    return year >= 1994 && year <= 2004 ? "Danish Supercup" : null;
  }
  if (l.includes("swedish") || l.includes("sweden") || l.includes("allsvenskan")) {
    return year >= 2007 && year <= 2015 ? "Svenska Supercupen" : null;
  }
  if (l.includes("norwegian") || l.includes("norway") || l.includes("eliteserien")) {
    return year === 2009 || year === 2010 || year === 2017 || year === 2018 ? "Mesterfinalen" : null;
  }
  if (l.includes("swiss") || l.includes("switzerland")) {
    return year >= 1986 && year <= 1990 ? "Swiss Super Cup" : null;
  }
  if (l.includes("ekstraklasa") || l.includes("poland") || l.includes("polish")) {
    return year >= 1983 ? "Superpuchar Polski" : null;
  }
  if (l.includes("russian") || l.includes("russia") || l.includes("soviet")) {
    if (year <= 1991) return [1977, 1981, 1984, 1985, 1986, 1987, 1988].includes(year) ? "Soviet Super Cup" : null;
    return year >= 2003 ? "Russian Super Cup" : null;
  }
  if (l.includes("ukrain")) {
    if (year <= 1991) return [1977, 1981, 1984, 1985, 1986, 1987, 1988].includes(year) ? "Soviet Super Cup" : null;
    return year >= 2004 ? "Ukrainian Super Cup" : null;
  }
  if (l.includes("croat") || l === "hnl") {
    return year >= 1992 ? "Croatian Super Cup" : null;
  }
  if (l.includes("romanian") || l.includes("superliga rom") || l.includes("liga i")) {
    return year >= 1994 ? "Supercupa României" : null;
  }
  if (l.includes("greek") || l.includes("greece")) {
    return (year >= 1987 && year <= 1996) || year === 2007 || year >= 2025 ? "Greek Super Cup" : null;
  }
  if (l.includes("hungar") || l.includes("nb i")) {
    return year >= 1992 && year <= 2016 ? "Szuperkupa" : null;
  }
  if (l.includes("bulgar") || l.includes("parva liga")) {
    return year === 1989 || year >= 2004 ? "Bulgarian Supercup" : null;
  }
  if (l.includes("czech")) {
    return year >= 2010 && year <= 2015 ? "Czech Supercup" : null;
  }
  if (l.includes("slovak")) {
    return year >= 1994 && year <= 2016 ? "Slovak Super Cup" : null;
  }
  if (l.includes("israeli") || l.includes("israel")) {
    return (year >= 1957 && year <= 1990) || year >= 2015 ? "Israel Super Cup" : null;
  }

  // Big 5 European Leagues
  // Spain
  if (l.includes("la liga") && !l.includes("la liga 2") && !l.includes("segunda")) {
    if (year >= 1947 && year <= 1953) return "Copa Eva Duarte";
    if (year >= 1982) return "Supercopa de España";
    return null;
  }

  // Italy
  if (l.includes("serie a") && !l.includes("brasil") && !l.includes("brazil") && !l.includes("ecuador")) {
    return year >= 1988 ? "Supercoppa Italiana" : null;
  }

  // Germany
  if (l.includes("bundesliga") && !l.includes("austrian") && !l.includes("2.") && !l.includes("ddr")) {
    if (year >= 1987 && year <= 1996) return "DFB-Supercup";
    if (year >= 2010 && year <= 2024) return "DFL-Supercup";
    if (year >= 2025) return "Franz Beckenbauer Supercup";
    return null;
  }

  // France
  if (
    (l.includes("ligue 1") || l.includes("division 1")) &&
    !l.includes("tunis") &&
    !l.includes("algeria") &&
    !l.includes("congo") &&
    !l.includes("senegal") &&
    !l.includes("ivory") &&
    !l.includes("mali") &&
    !l.includes("morocc")
  ) {
    if ((year >= 1955 && year <= 1973) || (year >= 1985 && year <= 1986)) return "Challenge des Champions";
    if (year >= 1995) return "Trophée des Champions";
    return null;
  }

  // Netherlands
  if (l.includes("eredivisie")) {
    if (year >= 1996) return "Johan Cruyff Shield";
    if (year >= 1994) return "Dutch Supercup";
    if (year >= 1991) return "PTT Telecom Cup";
    return null;
  }

  // England (strict top-flight check)
  if (
    (l.includes("premier league") || l.includes("first division")) &&
    !l.includes("scottish") &&
    !l.includes("russian") &&
    !l.includes("ukrain") &&
    !l.includes("egypt") &&
    !l.includes("saudi") &&
    !l.includes("uae") &&
    !l.includes("qatar") &&
    !l.includes("indian") &&
    !l.includes("canadian") &&
    !l.includes("nigeria") &&
    !l.includes("ghana") &&
    !l.includes("kenya") &&
    !l.includes("south african") &&
    !l.includes("israel") &&
    !l.includes("cypriot") &&
    !l.includes("georgia") &&
    !l.includes("bosnia") &&
    !l.includes("azerbaijan") &&
    !l.includes("kazakh") &&
    !l.includes("armenia") &&
    !l.includes("irish") &&
    !l.includes("welsh")
  ) {
    if (year < 1908) return null;
    return year <= 2001 ? "FA Charity Shield" : "FA Community Shield";
  }

  return null;
}

export function canonicalizeClubName(name: string): string {
  const n = (name || "").toLowerCase().trim();
  if (n === "dortmund" || n === "bvb" || n === "borussia dortmund") return "Borussia Dortmund";
  if (n === "gladbach" || n === "borussia mönchengladbach" || n === "borussia monchengladbach") return "Borussia Mönchengladbach";
  if (n === "bayern" || n === "fc bayern" || n === "bayern munich" || n === "fc bayern münchen") return "Bayern Munich";
  if (n === "leverkusen" || n === "bayer leverkusen") return "Bayer Leverkusen";
  if (n === "leipzig" || n === "rb leipzig") return "RB Leipzig";
  if (n === "stuttgart" || n === "vfb stuttgart") return "VfB Stuttgart";
  if (n === "frankfurt" || n === "eintracht frankfurt") return "Eintracht Frankfurt";
  if (n === "man city" || n === "manchester city") return "Manchester City";
  if (n === "man united" || n === "man utd" || n === "manchester united") return "Manchester United";
  if (n === "newcastle" || n === "newcastle united") return "Newcastle";
  if (n === "spurs" || n === "tottenham" || n === "tottenham hotspur") return "Tottenham";
  if (n === "wolves" || n === "wolverhampton" || n === "wolverhampton wanderers") return "Wolverhampton Wanderers";
  if (n === "west brom" || n === "west bromwich" || n === "west bromwich albion") return "West Bromwich Albion";
  if (n === "qpr" || n === "queens park rangers") return "Queens Park Rangers";
  if (n === "inter" || n === "internazionale" || n === "inter milan") return "Inter Milan";
  if (n === "milan" || n === "ac milan") return "AC Milan";
  if (n === "juve" || n === "juventus") return "Juventus";
  if (n === "verona" || n === "hellas verona") return "Hellas Verona";
  if (n === "psg" || n === "paris saint-germain" || n === "paris saint germain") return "PSG";
  if (n === "atletico madrid" || n === "atlético madrid") return "Atlético Madrid";
  if (n === "athletic bilbao" || n === "athletic club") return "Athletic Club";
  if (n === "real madrid cf" || n === "real madrid") return "Real Madrid";
  if (n === "barcelona" || n === "fc barcelona") return "Barcelona";
  if (n === "schalke" || n === "schalke 04") return "Schalke 04";
  if (n === "hamburg" || n === "hamburger sv" || n === "hsv") return "Hamburger SV";
  if (n === "hertha" || n === "hertha bsc" || n === "hertha berlin") return "Hertha BSC";
  if (n === "cologne" || n === "fc koln" || n === "1. fc köln" || n === "fc köln") return "1. FC Köln";
  if (n === "1860 munich" || n === "tsv 1860 munich") return "TSV 1860 Munich";
  if (n === "kaiserslautern" || n === "1. fc kaiserslautern") return "1. FC Kaiserslautern";
  if (n === "nuremberg" || n === "1. fc nürnberg" || n === "1. fc nurnberg") return "1. FC Nürnberg";
  if (n === "braga" || n === "sc braga" || n === "sporting de braga") return "Sporting de Braga";
  if (n === "vitória guimarães" || n === "vitoria guimaraes" || n === "vitória de guimarães") return "Vitória de Guimarães";
  if (n === "utrecht" || n === "fc utrecht") return "FC Utrecht";
  if (n === "freiburg" || n === "sc freiburg") return "SC Freiburg";
  if (n === "heidenheim" || n === "1. fc heidenheim") return "1. FC Heidenheim";
  if (n === "hoffenheim" || n === "tsg hoffenheim") return "TSG Hoffenheim";
  if (n === "estoril" || n === "estoril praia") return "Estoril Praia";
  if (n === "hearts" || n === "heart of midlothian") return "Heart of Midlothian";
  if (n === "st mirren" || n === "st. mirren") return "St. Mirren";
  if (n === "st johnstone" || n === "st. johnstone") return "St. Johnstone";
  if (n === "morton" || n === "greenock morton") return "Greenock Morton";
  if (n === "gimnasia lp" || n === "gimnasia y esgrima lp") return "Gimnasia y Esgrima LP";
  if (n === "colón" || n === "colon" || n === "colón de santa fe") return "Colón de Santa Fe";
  if (n === "unión" || n === "union de santa fe" || n === "unión de santa fe") return "Unión de Santa Fe";
  if (n === "dc united" || n === "d.c. united") return "D.C. United";
  if (n === "montreal" || n === "montreal impact" || n === "cf montréal" || n === "cf montreal") return "CF Montréal";
  if (n === "st. louis city" || n === "st. louis city sc") return "St. Louis City SC";
  if (n === "dallas" || n === "fc dallas") return "FC Dallas";
  if (n === "bodrum" || n === "bodrum fk") return "Bodrum FK";
  return name.trim();
}

const LEAGUE_FULL_ROSTERS: Record<string, string[]> = {
  "Premier League": [
    "Manchester City", "Arsenal", "Liverpool", "Aston Villa", "Tottenham", "Chelsea", "Newcastle", "Manchester United",
    "West Ham", "Brighton", "Bournemouth", "Crystal Palace", "Wolverhampton Wanderers", "Fulham", "Everton", "Brentford",
    "Nottingham Forest", "Burnley", "Leeds United", "Sunderland"
  ],
  "La Liga": [
    "Real Madrid", "Barcelona", "Girona", "Atlético Madrid", "Athletic Club", "Real Sociedad", "Real Betis", "Villarreal",
    "Valencia", "Alavés", "Osasuna", "Getafe", "Celta Vigo", "Sevilla", "Rayo Vallecano", "Mallorca", "Espanyol", "Levante", "Elche", "Real Oviedo"
  ],
  "Serie A": [
    "Inter Milan", "AC Milan", "Juventus", "Atalanta", "Bologna", "AS Roma", "Lazio", "Fiorentina",
    "Torino", "Napoli", "Genoa", "Sassuolo", "Hellas Verona", "Lecce", "Udinese", "Cagliari", "Parma", "Como 1907", "Pisa", "Cremonese"
  ],
  "Bundesliga": [
    "Bayer Leverkusen", "Bayern Munich", "VfB Stuttgart", "RB Leipzig", "Borussia Dortmund", "Eintracht Frankfurt", "TSG Hoffenheim", "SC Freiburg",
    "1. FC Heidenheim", "Werder Bremen", "Wolfsburg", "FC Augsburg", "Mainz 05", "Borussia Mönchengladbach", "Union Berlin", "FC St. Pauli", "1. FC Köln", "Hamburger SV"
  ],
  "2. Bundesliga": [
    "Schalke 04", "VfL Bochum", "Holstein Kiel", "Hertha BSC", "Fortuna Düsseldorf", "Karlsruher SC", "Hannover 96", "SC Paderborn", "Greuther Fürth",
    "SV Elversberg", "1. FC Nürnberg", "1. FC Magdeburg", "Eintracht Braunschweig", "1. FC Kaiserslautern", "Darmstadt 98", "Preußen Münster", "Arminia Bielefeld", "Dynamo Dresden"
  ],
  "Ligue 1": [
    "PSG", "Monaco", "Brest", "Lille", "Nice", "Lyon", "Lens", "Marseille",
    "Rennes", "Toulouse", "Strasbourg", "Nantes", "Le Havre", "Auxerre", "Angers", "Lorient", "Paris FC", "Metz"
  ],
  "Ligue 2": [
    "Reims", "Saint-Étienne", "Montpellier", "Clermont Foot", "Rodez", "Laval", "Guingamp", "Pau", "Grenoble Foot",
    "Bastia", "Annecy", "Dunkerque", "Troyes", "Red Star", "Amiens", "Nancy", "Le Mans", "Boulogne"
  ],
  "Eredivisie": [
    "Ajax", "PSV", "Feyenoord", "AZ Alkmaar", "FC Twente", "FC Utrecht", "Heerenveen", "Sparta Rotterdam",
    "NEC Nijmegen", "Go Ahead Eagles", "Fortuna Sittard", "Heracles Almelo", "PEC Zwolle", "FC Groningen",
    "NAC Breda", "FC Volendam", "Excelsior", "Telstar"
  ],
  "Eerste Divisie": [
    "Willem II", "RKC Waalwijk", "Almere City", "Vitesse", "Roda JC", "ADO Den Haag", "SC Cambuur",
    "De Graafschap", "VVV-Venlo", "FC Emmen", "FC Eindhoven", "MVV Maastricht", "Dordrecht",
    "TOP Oss", "Helmond Sport", "FC Den Bosch", "Jong Ajax", "Jong PSV", "Jong AZ", "Jong FC Utrecht"
  ],
  "Primeira Liga": [
    "Benfica", "Porto", "Sporting CP", "Sporting de Braga", "Vitória de Guimarães", "Moreirense", "Arouca", "Famalicão",
    "Casa Pia", "Santa Clara", "Rio Ave", "Gil Vicente", "Estoril Praia", "Nacional da Madeira", "Estrela da Amadora", "AVS", "Tondela", "Alverca"
  ],
  "Primera División": [
    "River Plate", "Boca Juniors", "Racing Club", "Independiente", "San Lorenzo", "Vélez Sarsfield", "Estudiantes", "Lanús",
    "Talleres", "Rosario Central", "Newell's Old Boys", "Argentinos Juniors", "Defensa y Justicia", "Huracán", "Belgrano", "Godoy Cruz",
    "Banfield", "Gimnasia y Esgrima LP", "Platense", "Instituto", "Unión de Santa Fe", "Tigre", "Central Córdoba", "Barracas Central",
    "Atlético Tucumán", "Sarmiento", "Deportivo Riestra", "Independiente Rivadavia", "Aldosivi", "San Martín de San Juan"
  ],
  "Brasileirão": [
    "Palmeiras", "Flamengo", "Botafogo", "Atlético Mineiro", "Grêmio", "Red Bull Bragantino", "Fluminense", "Internacional",
    "Fortaleza", "São Paulo", "Corinthians", "Cruzeiro", "Vasco da Gama", "Bahia", "Juventude", "Santos", "Vitória", "Sport Recife", "Ceará", "Mirassol"
  ],
  "MLS": [
    "Inter Miami", "Columbus Crew", "FC Cincinnati", "LAFC", "Real Salt Lake", "New York Red Bulls", "NYCFC", "Atlanta United",
    "LA Galaxy", "Seattle Sounders", "Houston Dynamo", "Orlando City", "Minnesota United", "Philadelphia Union", "Portland Timbers",
    "St. Louis City SC", "Nashville SC", "Colorado Rapids", "Austin FC", "Toronto FC", "Vancouver Whitecaps", "CF Montréal",
    "Chicago Fire", "New England Revolution", "D.C. United", "FC Dallas", "Sporting Kansas City", "San Jose Earthquakes", "Charlotte FC", "San Diego FC"
  ],
  "NASL": [
    "New York Cosmos", "Tampa Bay Rowdies", "Seattle Sounders", "Los Angeles Aztecs", "Fort Lauderdale Strikers", "Vancouver Whitecaps", "Portland Timbers",
    "Chicago Sting", "Minnesota Kicks", "San Jose Earthquakes", "Toronto Blizzard", "Dallas Tornado", "Tulsa Roughnecks", "Washington Diplomats", "San Diego Sockers", "Montreal Manic"
  ],
  "Saudi Pro League": [
    "Al-Hilal", "Al-Nassr", "Al-Ahli", "Al-Ittihad", "Al-Taawoun", "Al-Ettifaq", "Al-Fateh", "Al-Shabab",
    "Damac", "Al-Fayha", "Al-Khaleej", "Al-Riyadh", "Al-Okhdood", "Al-Kholood", "Al-Qadsiah", "NEOM SC", "Al-Najma", "Al-Hazem"
  ],
  "Süper Lig": [
    "Galatasaray", "Fenerbahçe", "Trabzonspor", "Beşiktaş", "Başakşehir", "Kasımpaşa", "Alanyaspor", "Rizespor",
    "Antalyaspor", "Gaziantep", "Samsunspor", "Kayserispor", "Konyaspor", "Göztepe", "Eyüpspor", "Kocaelispor", "Gençlerbirliği", "Fatih Karagümrük"
  ],
  "Championship": [
    "Leicester City", "Ipswich Town", "Southampton", "Sheffield United", "Norwich City", "Watford", "West Bromwich Albion", "Middlesbrough",
    "Coventry City", "Preston North End", "Bristol City", "Millwall", "Stoke City", "Queens Park Rangers", "Blackburn Rovers",
    "Sheffield Wednesday", "Hull City", "Swansea City", "Derby County", "Portsmouth", "Oxford United", "Birmingham City", "Charlton Athletic", "Wrexham AFC"
  ],
  "EFL Championship": [
    "Leicester City", "Ipswich Town", "Southampton", "Sheffield United", "Norwich City", "Watford", "West Bromwich Albion", "Middlesbrough",
    "Coventry City", "Preston North End", "Bristol City", "Millwall", "Stoke City", "Queens Park Rangers", "Blackburn Rovers",
    "Sheffield Wednesday", "Hull City", "Swansea City", "Derby County", "Portsmouth", "Oxford United", "Birmingham City", "Charlton Athletic", "Wrexham AFC"
  ],
  "EFL League One": [
    "Bolton Wanderers", "Cardiff City", "Plymouth Argyle", "Luton Town", "Huddersfield Town", "Reading", "Barnsley", "Blackpool",
    "Wycombe Wanderers", "Stockport County", "Leyton Orient", "Wigan Athletic", "Lincoln City", "Peterborough United", "Exeter City",
    "Stevenage", "Mansfield Town", "Rotherham United", "Northampton Town", "Burton Albion", "Doncaster Rovers", "Bradford City", "Port Vale", "AFC Wimbledon"
  ],
  "EFL League Two": [
    "Milton Keynes Dons", "Crawley Town", "Crewe Alexandra", "Barrow", "Bristol Rovers",
    "Walsall", "Gillingham", "Harrogate Town", "Notts County", "Tranmere Rovers", "Accrington Stanley", "Cambridge United",
    "Newport County", "Swindon Town", "Salford City", "Grimsby Town", "Colchester United", "Shrewsbury Town", "Cheltenham Town", "Fleetwood Town", "Oldham Athletic", "Chesterfield", "Bromley", "Barnet"
  ],
  "Segunda División": [
    "Las Palmas", "Leganés", "Real Valladolid", "Racing Santander", "Deportivo La Coruña", "Málaga",
    "Sporting Gijón", "Eibar", "Burgos", "Albacete", "Real Zaragoza", "Huesca", "Mirandés",
    "Cádiz", "Almería", "Granada", "Córdoba", "Castellón", "Ceuta", "Cultural Leonesa", "Real Sociedad B", "FC Andorra"
  ],
  "Scottish Premiership": [
    "Celtic", "Rangers", "Heart of Midlothian", "Kilmarnock", "St. Mirren", "Dundee FC", "Aberdeen", "Hibernian", "Motherwell", "Dundee United", "Falkirk", "Livingston"
  ],
  "Serie B": [
    "Monza", "Venezia", "Empoli", "Frosinone", "Catanzaro", "Palermo", "Sampdoria", "Modena",
    "Reggiana", "Südtirol", "Bari", "Spezia", "Cesena", "Juve Stabia", "Mantova", "Carrarese", "Padova", "Virtus Entella", "Avellino", "Pescara"
  ]
};

function getLeagueTeamCount(leagueName: string, year: number = 2025): number {
  return getHistoricalLeagueSpec(leagueName, year).teamCount;
}

export function getPointsPerWinForLeague(leagueName: string, year: number): number {
  return getHistoricalLeagueSpec(leagueName, year).pointsPerWin;
}

export function getEraGoalscoringProfile(leagueName: string, year: number) {
  const l = (leagueName || "").toLowerCase();
  const isItalian = l.includes("serie a") || l.includes("serie b");

  if (year < 1970) {
    // 1950s-1960s: High scoring era (3.4 - 4.2 goals per game)
    return { avgGfMultiplier: 1.35, defenseTightness: 0.85 };
  } else if (year < 1990) {
    // 1970s-1980s: Tactically structured era
    return { avgGfMultiplier: 0.95, defenseTightness: 1.05 };
  } else if (year < 2000) {
    // 1990s: Iconic Italian defensive dominance / tactical rigor
    return isItalian
      ? { avgGfMultiplier: 0.82, defenseTightness: 1.25 }
      : { avgGfMultiplier: 0.92, defenseTightness: 1.10 };
  } else if (year < 2015) {
    // 2000s-2010s: Balanced modern era
    return { avgGfMultiplier: 1.0, defenseTightness: 1.0 };
  } else {
    // 2015+: High-pressing attacking era
    return { avgGfMultiplier: 1.08, defenseTightness: 0.98 };
  }
}

// Generate Era-appropriate League standings and Teams
export function generateLeagueSeason(
  playerClub: Club,
  year: number,
  playerLeagueFinish: number,
  options?: {
    isFirstHalf?: boolean;
    skipWorldMutation?: boolean;
    firstHalfTable?: LeagueTeamStanding[];
    fixedLeagueTable?: LeagueTeamStanding[];
  }
): LeagueTeamStanding[] {
  if (options?.fixedLeagueTable && options.fixedLeagueTable.length > 0) {
    return options.fixedLeagueTable.map((row) => ({ ...row }));
  }

  let cleanClub = { ...playerClub };
  if (cleanClub.name && cleanClub.name.includes(" & ")) {
    cleanClub.name = cleanClub.name.split(" & ")[0].trim();
  } else if (cleanClub.name && cleanClub.name.includes(" / ")) {
    cleanClub.name = cleanClub.name.split(" / ")[0].trim();
  }

  const playerEraClub = getEraAdjustedClub(cleanClub, year);
  // Self-heal polluted saves where a historical/foreign club (e.g. East Fife) was misassigned to another country's league
  if (
    playerEraClub.league &&
    getCountryForLeague(playerEraClub.league) !== getCountryForLeague(cleanClub.league)
  ) {
    cleanClub = {
      ...cleanClub,
      league: playerEraClub.league,
      country: playerEraClub.country || getCountryForLeague(playerEraClub.league),
    };
  }

  const histSpec = getHistoricalLeagueSpec(cleanClub.league, year);
  const allEraClubs = getEraAdjustedClubs(year);
  const ptsPerWin = histSpec.pointsPerWin;
  const eraGoals = getEraGoalscoringProfile(cleanClub.league, year);
  const playerCanonicalName = canonicalizeClubName(playerEraClub.name || cleanClub.name);
  const targetTeamCount = histSpec.teamCount;

  // Track unique canonical names already added to the league
  const addedNames = new Set<string>();
  addedNames.add(playerCanonicalName.toLowerCase());

  const leagueClubs: Club[] = [
    {
      ...playerEraClub,
      name: playerCanonicalName,
      league: cleanClub.league,
    }
  ];

  // If continuing from a 1st-half snapshot in the same league, preserve the exact club roster from 1st half
  const firstHalfRows = options?.firstHalfTable && options.firstHalfTable.length > 0 ? options.firstHalfTable : null;
  if (firstHalfRows) {
    for (const hRow of firstHalfRows) {
      if (leagueClubs.length >= targetTeamCount) break;
      const cName = canonicalizeClubName(hRow.name);
      const cKey = cName.toLowerCase();
      if (!addedNames.has(cKey)) {
        addedNames.add(cKey);
        const existingEraClub = allEraClubs.find(
          (c) => canonicalizeClubName(c.name).toLowerCase() === cKey
        );
        leagueClubs.push(
          existingEraClub
            ? { ...existingEraClub, name: cName, league: cleanClub.league }
            : {
                id: `half_${cKey.replace(/\s+/g, "_")}`,
                name: cName,
                league: cleanClub.league,
                reputation: Math.max(58, Math.min(95, Math.round(((hRow.ovr || 72) - 41) / 0.48))),
                tier: histSpec.tier === 1 ? 3 : (Math.min(4, histSpec.tier + 1) as any),
              }
        );
      }
    }
  }

  // 1A. Pull clubs currently assigned to this league in allEraClubs (respects career promotion/relegation overrides & era balance)
  const sameLeagueEraClubs = allEraClubs.filter((c) => {
    if (!c?.name || !c?.league) return false;
    const isSameLeague =
      getHistoricalLeagueSpec(c.league, year).canonicalName === histSpec.canonicalName;
    const cName = canonicalizeClubName(c.name);
    return (
      isSameLeague &&
      !addedNames.has(cName.toLowerCase()) &&
      isClubActiveInYear(cName, year, cleanClub.league)
    );
  });

  for (const c of sameLeagueEraClubs) {
    if (leagueClubs.length >= targetTeamCount) break;
    const cName = canonicalizeClubName(c.name);
    if (!addedNames.has(cName.toLowerCase())) {
      addedNames.add(cName.toLowerCase());
      leagueClubs.push({
        ...c,
        name: cName,
        league: cleanClub.league,
      });
    }
  }

  // 1B. Supplement with authentic decade/year historical roster from historicalCompetitions.ts if needed
  const fallbackStatureTier = histSpec.tier === 1 ? 3 : Math.min(4, histSpec.tier + 1);
  const fallbackStatureRep = histSpec.tier === 1 ? 75 : histSpec.tier === 2 ? 68 : 63;

  const eraRosterNames = getHistoricalLeagueRosterNames(cleanClub.league, year);
  for (const rawName of eraRosterNames) {
    if (leagueClubs.length >= targetTeamCount) break;
    const canonicalName = canonicalizeClubName(rawName);
    if (
      !addedNames.has(canonicalName.toLowerCase()) &&
      isClubActiveInYear(canonicalName, year, cleanClub.league)
    ) {
      addedNames.add(canonicalName.toLowerCase());
      const existingEraClub = allEraClubs.find(
        (c) => canonicalizeClubName(c.name).toLowerCase() === canonicalName.toLowerCase()
      );
      leagueClubs.push(
        existingEraClub
          ? { ...existingEraClub, name: canonicalName, league: cleanClub.league }
          : getEraAdjustedClub(
              {
                id: `hist_${canonicalName.toLowerCase().replace(/\s+/g, "_")}`,
                name: canonicalName,
                league: cleanClub.league,
                reputation: fallbackStatureRep,
                tier: fallbackStatureTier as any,
              },
              year
            )
      );
    }
  }

  // 2. Static LEAGUE_FULL_ROSTERS fallback (filtered by founding year)
  const normPlayerLeague = (cleanClub.league || "Premier League").trim().toLowerCase();
  const rosterKey = Object.keys(LEAGUE_FULL_ROSTERS).find((k) => {
    const kNorm = k.trim().toLowerCase();
    if (kNorm === normPlayerLeague) return true;
    const kHas2 = kNorm.includes("2") || kNorm.includes(" B");
    const pHas2 = normPlayerLeague.includes("2") || normPlayerLeague.includes(" B");
    if (kHas2 !== pHas2) return false;
    const kClean = kNorm.replace(/^(efl|1\.|2\.)\s*/, "");
    const pClean = normPlayerLeague.replace(/^(efl|1\.|2\.)\s*/, "");
    return kClean === pClean;
  });

  if (rosterKey && leagueClubs.length < targetTeamCount) {
    const predefinedNames = LEAGUE_FULL_ROSTERS[rosterKey];
    for (const rawName of predefinedNames) {
      const canonicalName = canonicalizeClubName(rawName);
      if (
        !addedNames.has(canonicalName.toLowerCase()) &&
        isClubActiveInYear(canonicalName, year, cleanClub.league) &&
        leagueClubs.length < targetTeamCount
      ) {
        addedNames.add(canonicalName.toLowerCase());
        const existingEraClub = allEraClubs.find(
          (c) => canonicalizeClubName(c.name).toLowerCase() === canonicalName.toLowerCase()
        );
        leagueClubs.push(
          existingEraClub
            ? { ...existingEraClub, name: canonicalName, league: cleanClub.league }
            : getEraAdjustedClub(
                {
                  id: `predef_${canonicalName.toLowerCase().replace(/\s+/g, "_")}`,
                  name: canonicalName,
                  league: cleanClub.league,
                  reputation: fallbackStatureRep,
                  tier: fallbackStatureTier as any,
                },
                year
              )
        );
      }
    }
  }

  // 3. Strictly fill remaining slots with active clubs from the SAME country (and senior/youth parity)
  if (leagueClubs.length < targetTeamCount) {
    const playerCountry = getCountryForLeague(cleanClub.league);
    const isTargetTopFlight = isTopDivisionLeague(cleanClub.league);
    const isTargetYouth = isYouthLeagueName(cleanClub.league);
    const countryBackups = allEraClubs.filter((c) => {
      if (!c?.name) return false;
      if (isYouthLeagueName(c.league) !== isTargetYouth) return false;
      const cName = canonicalizeClubName(c.name);
      if (isTargetTopFlight && isReserveOrBTeam(cName)) return false;
      if (!canClubPromote(cName, getLeagueTier(cleanClub.league), cleanClub.league)) return false;
      const isSameCountry = getCountryForLeague(c.league) === playerCountry;
      return (
        isSameCountry &&
        !addedNames.has(cName.toLowerCase()) &&
        isClubActiveInYear(cName, year, cleanClub.league)
      );
    });

    countryBackups.sort((a, b) => (b.reputation || 70) - (a.reputation || 70));

    while (leagueClubs.length < targetTeamCount && countryBackups.length > 0) {
      const c = countryBackups.shift()!;
      const cName = canonicalizeClubName(c.name);
      if (!addedNames.has(cName.toLowerCase())) {
        addedNames.add(cName.toLowerCase());
        leagueClubs.push({
          ...c,
          name: cName,
          league: cleanClub.league,
        });
      }
    }

    let counter = 1;
    while (leagueClubs.length < targetTeamCount) {
      const genName = `${playerCountry} FC ${counter++}`;
      leagueClubs.push({
        id: `gen_${genName.toLowerCase().replace(/\s+/g, "_")}`,
        name: genName,
        league: cleanClub.league,
        reputation: Math.max(58, fallbackStatureRep - 3),
        tier: fallbackStatureTier as any,
      });
    }
  }

  // Ensure player's club is always at index 0 before slicing
  const finalClubs = leagueClubs.slice(0, targetTeamCount);

  // Assign era/league-calibrated OVRs and dynamic season form variance
  const teamOvrMap = new Map<string, number>();
  const teamFormOvrMap = new Map<string, number>();

  finalClubs.forEach((c) => {
    if (!c?.name) return;
    const baseOvr = getLeagueAndClubStandard(c, year).clubExpectedOvr;

    // Organic seasonal variance so clubs can surge or slump realistically
    const formVariance = (seededRandom() - 0.5) * 8.0 + (seededRandom() - 0.5) * 4.0;
    const formOvr = baseOvr + formVariance;

    teamOvrMap.set(c.name, baseOvr);
    teamFormOvrMap.set(c.name, formOvr);
  });

  const totalMatches = histSpec.matchesPerSeason;

  const otherClubs = finalClubs
    .filter((c) => c && c.name && canonicalizeClubName(c.name).toLowerCase() !== playerCanonicalName.toLowerCase())
    .sort((a, b) => (teamFormOvrMap.get(b.name) || 74) - (teamFormOvrMap.get(a.name) || 74));

  const targetIndex = Math.max(0, Math.min(otherClubs.length, (playerLeagueFinish || 1) - 1));
  const fullRankedClubs: Club[] = [...otherClubs];
  fullRankedClubs.splice(targetIndex, 0, finalClubs[0]);

  let standings: LeagueTeamStanding[];
  const halfRowByCanon = new Map<string, LeagueTeamStanding>();
  if (firstHalfRows) {
    for (const r of firstHalfRows) {
      halfRowByCanon.set(canonicalizeClubName(r.name).toLowerCase(), r);
    }
  }

  const isSecondDivision = !isTopDivisionLeague(cleanClub.league || "Premier League");
  const isYouthDiv = isYouthLeagueName(cleanClub.league || "");
  const relSpots = isYouthDiv ? 0 : (histSpec.relegationSpots ?? 3);
  const uclSpots = isYouthDiv ? 0 : (histSpec.uclSpots ?? 4);
  const promSpots = isYouthDiv ? 0 : Math.max(2, Math.min(4, histSpec.relegationSpots || 3));
  const promLeague = isYouthDiv ? null : getPromotedLeague(cleanClub.league || "Premier League");
  const relLeague = isYouthDiv ? null : getRelegatedLeague(cleanClub.league || "Premier League");

  const assignRowStatus = (
    clubName: string,
    rank: number,
    orderedClubs: Club[]
  ): "CHAMPIONS" | "PROMOTED" | "UCL" | "UEL" | "RELEGATED" | undefined => {
    const canTeamPromote = promLeague ? canClubPromote(clubName, promLeague.tier, promLeague.league) : false;
    if (rank === 1) {
      return isSecondDivision && promLeague && canTeamPromote ? "PROMOTED" : "CHAMPIONS";
    }
    if (isSecondDivision) {
      if (canTeamPromote && promLeague) {
        const eligibleTeamsAbove = orderedClubs
          .slice(0, rank)
          .filter((c) => canClubPromote(c.name, promLeague.tier, promLeague.league)).length;
        if (eligibleTeamsAbove <= promSpots) return "PROMOTED";
        if (relSpots > 0 && relLeague && rank > targetTeamCount - relSpots) return "RELEGATED";
      } else if (relSpots > 0 && relLeague && rank > targetTeamCount - relSpots) {
        return "RELEGATED";
      }
      return undefined;
    }
    if (!isYouthDiv) {
      if (rank <= uclSpots) return "UCL";
      if (rank <= uclSpots + Math.max(1, Math.min(2, uclSpots))) return "UEL";
      if (relSpots > 0 && relLeague && rank > targetTeamCount - relSpots) return "RELEGATED";
    }
    return undefined;
  };

  // Convert target points into a realistic W-D-L record with authentic draw rates
  // (instead of Math.floor(pts / ptsPerWin), which gave teams only 0-2 draws and inflated relegated wins).
  const decomposeRecordFromPoints = (
    targetPts: number,
    matches: number,
    ptsWin: number,
    rankFraction: number, // 1 = top of table, 0 = bottom of table
    options?: { isRelegated?: boolean; minDraws?: number }
  ): { won: number; drawn: number; lost: number; points: number } => {
    if (matches <= 0) return { won: 0, drawn: 0, lost: 0, points: 0 };
    const safePts = Math.max(0, Math.min(matches * ptsWin, Math.round(targetPts)));

    // Authentic draw rate curve: top teams draw less, mid-table peaks, bottom teams still draw ~22-27%
    const centerBell = 1 - Math.abs(rankFraction - 0.45) * 1.4; // peaks near mid-table
    const baseDrawRate =
      ptsWin === 3
        ? 0.195 + Math.max(0, centerBell) * 0.085 // ~19.5% top/bottom to ~28% mid-table
        : 0.26 + Math.max(0, centerBell) * 0.07; // 2-pt era had higher draw rates (~26-33%)
    const drawJitter = seededGetRandomInt(-2, 2);
    const desiredDraws = Math.max(
      options?.minDraws ?? 0,
      Math.round(matches * baseDrawRate) + drawJitter
    );

    // Feasible drawn range satisfying:
    //   1) (safePts - drawn) % ptsWin === 0
    //   2) won = (safePts - drawn) / ptsWin >= 0  => drawn <= safePts
    //   3) won + drawn <= matches => safePts - drawn + ptsWin * drawn <= ptsWin * matches
    //      => (ptsWin - 1) * drawn <= ptsWin * matches - safePts
    const maxDrawn = Math.min(
      matches,
      safePts,
      Math.floor((ptsWin * matches - safePts) / Math.max(1, ptsWin - 1))
    );
    const minDrawn = Math.max(0, safePts - matches * ptsWin);

    const targetResidue = safePts % ptsWin;
    let drawn = Math.max(minDrawn, Math.min(maxDrawn, desiredDraws));
    // Snap drawn to the exact residue class mod ptsWin so won is a clean integer
    const rem = (drawn - targetResidue + ptsWin * 100) % ptsWin;
    if (rem !== 0) {
      const up = drawn + (ptsWin - rem);
      const down = drawn - rem;
      if (up <= maxDrawn && (down < minDrawn || Math.abs(up - desiredDraws) <= Math.abs(down - desiredDraws))) {
        drawn = up;
      } else if (down >= minDrawn) {
        drawn = down;
      } else if (up <= maxDrawn) {
        drawn = up;
      }
    }

    let won = Math.max(0, Math.min(matches, Math.floor((safePts - drawn) / ptsWin)));
    let lost = Math.max(0, matches - won - drawn);

    // Prevent extreme relegated outliers (e.g. winning 10+ games in a 38-game relegation season)
    if (options?.isRelegated && ptsWin === 3 && matches >= 20) {
      const maxRelWins = Math.max(4, Math.floor(matches * 0.24)); // <= 9 in 38g, typically 4-8
      while (won > maxRelWins && lost >= 2 && drawn + 3 <= matches) {
        won -= 1;
        lost -= 2;
        drawn += 3;
      }
    }

    // Recompute exact points from final W/D
    return {
      won,
      drawn,
      lost,
      points: won * ptsWin + drawn,
    };
  };

  // Enforce mathematically valid league-wide zero-sum invariants:
  // sum(won) === sum(lost), sum(drawn) is even, sum(gf) === sum(ga)
  // In the 3-pt era, trading 1W+2L <-> 3D keeps EVERY team's played & points 100% unchanged!
  const reconcileTableZeroSum = (
    rows: Array<{
      played: number;
      won: number;
      drawn: number;
      lost: number;
      gf: number;
      ga: number;
      gd: number;
      points: number;
      isPlayerTeam?: boolean;
      status?: string;
    }>,
    ptsWin: number
  ) => {
    if (rows.length < 2) return;

    const sumWLDelta = () => rows.reduce((acc, r) => acc + (r.won - r.lost), 0);
    let safety = 0;
    let delta = sumWLDelta();

    while (delta !== 0 && safety++ < 250) {
      if (ptsWin === 3) {
        if (delta < 0) {
          // sumW < sumL -> convert 1W + 2L => 3D (increases W - L by +1, points unchanged)
          const candidates = rows
            .filter((r) => r.won >= 1 && r.lost >= 2 && r.drawn + 3 <= r.played)
            .sort((a, b) => {
              // Prefer teams with fewer draws & relegated teams that still have plenty of wins
              const aBonus = a.status === "RELEGATED" && a.won >= 7 ? -6 : 0;
              const bBonus = b.status === "RELEGATED" && b.won >= 7 ? -6 : 0;
              return (a.drawn + aBonus) - (b.drawn + bBonus);
            });
          const pick = candidates[0];
          if (!pick) break;
          pick.won -= 1;
          pick.lost -= 2;
          pick.drawn += 3;
        } else {
          // sumW > sumL -> convert 3D => 1W + 2L (decreases W - L by -1, points unchanged)
          // Strongly avoid pushing relegated teams toward 10+ wins
          const candidates = rows
            .filter((r) => r.drawn >= 4 && r.status !== "RELEGATED")
            .sort((a, b) => b.drawn - a.drawn);
          const fallback = rows.filter((r) => r.drawn >= 3).sort((a, b) => b.drawn - a.drawn);
          const pick = candidates[0] || fallback[0];
          if (!pick) break;
          pick.won += 1;
          pick.lost += 2;
          pick.drawn -= 3;
        }
      } else {
        // 2-pt era: preserve W+D+L = played and adjust a non-player mid-table team smoothly
        if (delta > 0) {
          const pick = rows.find((r) => !r.isPlayerTeam && r.won >= 1 && r.status !== "CHAMPIONS") || rows[rows.length - 1];
          if (!pick || pick.won < 1) break;
          pick.won -= 1;
          pick.drawn += 1;
          pick.points = pick.won * ptsWin + pick.drawn;
        } else {
          const pick = rows.find((r) => !r.isPlayerTeam && r.drawn >= 1 && r.status !== "RELEGATED") || rows[0];
          if (!pick || pick.drawn < 1) break;
          pick.won += 1;
          pick.drawn -= 1;
          pick.points = pick.won * ptsWin + pick.drawn;
        }
      }
      delta = sumWLDelta();
    }

    // Balance total league goals scored vs goals conceded (sum(GF) === sum(GA))
    let gfDiff = rows.reduce((acc, r) => acc + (r.gf - r.ga), 0);
    let gSafety = 0;
    while (gfDiff !== 0 && gSafety++ < 800) {
      if (gfDiff > 0) {
        // Excess GF: bump GA on lower-table teams (or trim GF on very high-scoring teams)
        const target =
          gSafety % 2 === 0
            ? [...rows].sort((a, b) => (b.gf - b.won) - (a.gf - a.won))[0]
            : [...rows].sort((a, b) => (b.lost - b.won) - (a.lost - a.won))[0];
        if (!target) break;
        if (gSafety % 2 === 0 && target.gf > target.won) {
          target.gf -= 1;
        } else {
          target.ga += 1;
        }
        target.gd = target.gf - target.ga;
        gfDiff -= 1;
      } else {
        // Excess GA: bump GF on higher-table teams (or trim GA on high-conceding teams)
        const target =
          gSafety % 2 === 0
            ? [...rows].sort((a, b) => (b.ga - b.lost) - (a.ga - a.lost))[0]
            : [...rows].sort((a, b) => (b.won - b.lost) - (a.won - a.lost))[0];
        if (!target) break;
        if (gSafety % 2 === 0 && target.ga > target.lost) {
          target.ga -= 1;
        } else {
          target.gf += 1;
        }
        target.gd = target.gf - target.ga;
        gfDiff += 1;
      }
    }
  };

  if (firstHalfRows && halfRowByCanon.has(playerCanonicalName.toLowerCase())) {
    const buildSecondHalfFromPts = (
      baseHalf: LeagueTeamStanding,
      targetFinalPts: number,
      remMatches: number,
      rankFraction: number = 0.5,
      isRelegated: boolean = false
    ) => {
      const clampedFinalPts = Math.max(
        baseHalf.points,
        Math.min(baseHalf.points + remMatches * ptsPerWin, targetFinalPts)
      );
      const pts2 = Math.max(0, clampedFinalPts - baseHalf.points);
      const splitRec = decomposeRecordFromPoints(pts2, remMatches, ptsPerWin, rankFraction, {
        isRelegated,
      });
      const w2 = splitRec.won;
      const d2 = splitRec.drawn;
      const l2 = splitRec.lost;
      const won = baseHalf.won + w2;
      const drawn = baseHalf.drawn + d2;
      const lost = baseHalf.lost + l2;
      const exactPts = won * ptsPerWin + drawn;
      const gf2 = Math.max(
        w2,
        Math.round((w2 * 2.05 + d2 * 1.05 + l2 * 0.55 + seededGetRandomInt(-1, 3)) * eraGoals.avgGfMultiplier)
      );
      const ga2 = Math.max(
        l2,
        Math.round((l2 * 2.05 + d2 * 1.05 + w2 * 0.55 + seededGetRandomInt(-1, 3)) / eraGoals.defenseTightness)
      );
      const gf = baseHalf.gf + gf2;
      const ga = baseHalf.ga + ga2;
      return {
        played: baseHalf.played + remMatches,
        won,
        drawn,
        lost,
        gf,
        ga,
        gd: gf - ga,
        points: exactPts,
      };
    };

    const nonPlayerEntries = otherClubs.map((club) => {
      const cName = club.name;
      const cKey = canonicalizeClubName(cName).toLowerCase();
      const baseHalf = halfRowByCanon.get(cKey);
      const formOvr = teamFormOvrMap.get(cName) || 74;
      const strengthRatio = Math.max(0.18, Math.min(0.85, (formOvr - 52) / 42));
      const remMatches = baseHalf ? Math.max(0, totalMatches - baseHalf.played) : Math.floor(totalMatches / 2);
      const expectedPts2 = Math.round(
        remMatches *
          (ptsPerWin === 3 ? 0.55 + strengthRatio * 1.85 : 0.45 + strengthRatio * 1.1) +
          seededGetRandomInt(-4, 4)
      );
      const fallbackHalf: LeagueTeamStanding = baseHalf || {
        rank: 10,
        name: cName,
        played: totalMatches - remMatches,
        won: Math.round((totalMatches - remMatches) * 0.4),
        drawn: Math.round((totalMatches - remMatches) * 0.25),
        lost: Math.max(0, totalMatches - remMatches - Math.round((totalMatches - remMatches) * 0.4) - Math.round((totalMatches - remMatches) * 0.25)),
        gf: 20,
        ga: 20,
        gd: 0,
        points: Math.round((totalMatches - remMatches) * 0.4) * ptsPerWin + Math.round((totalMatches - remMatches) * 0.25),
        ovr: teamOvrMap.get(cName) || 75,
        isPlayerTeam: false,
      };
      const built = buildSecondHalfFromPts(fallbackHalf, fallbackHalf.points + expectedPts2, remMatches);
      return { club, baseHalf: fallbackHalf, remMatches, ...built };
    });

    nonPlayerEntries.sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.gd !== a.gd) return b.gd - a.gd;
      return b.won - a.won;
    });

    const pClub = finalClubs[0];
    const playerHalf = halfRowByCanon.get(playerCanonicalName.toLowerCase())!;
    const playerRemMatches = Math.max(0, totalMatches - playerHalf.played);
    const upperBound =
      targetIndex > 0 ? nonPlayerEntries[targetIndex - 1].points : playerHalf.points + playerRemMatches * ptsPerWin;
    const lowerBound =
      targetIndex < nonPlayerEntries.length ? nonPlayerEntries[targetIndex].points : playerHalf.points;
    const desiredMid = Math.round((upperBound + lowerBound) / 2);
    const playerBuilt = buildSecondHalfFromPts(playerHalf, desiredMid, playerRemMatches);

    // Ensure non-player neighbors stay coherent relative to the player's bounded full-season points
    for (let i = 0; i < nonPlayerEntries.length; i++) {
      const entry = nonPlayerEntries[i];
      if (i < targetIndex && entry.points < playerBuilt.points) {
        const minNeeded = Math.min(entry.baseHalf.points + entry.remMatches * ptsPerWin, playerBuilt.points + 1);
        Object.assign(entry, buildSecondHalfFromPts(entry.baseHalf, minNeeded, entry.remMatches));
      } else if (i >= targetIndex && entry.points > playerBuilt.points) {
        const maxAllowed = Math.max(entry.baseHalf.points, playerBuilt.points - (i === targetIndex ? 1 : 2));
        Object.assign(entry, buildSecondHalfFromPts(entry.baseHalf, maxAllowed, entry.remMatches));
      }
    }

    const combinedRows = [
      ...nonPlayerEntries.slice(0, targetIndex).map((e) => ({ ...e, isPlayerTeam: false })),
      {
        club: pClub,
        baseHalf: playerHalf,
        remMatches: playerRemMatches,
        ...playerBuilt,
        isPlayerTeam: true,
      },
      ...nonPlayerEntries.slice(targetIndex).map((e) => ({ ...e, isPlayerTeam: false })),
    ];

    // Sort strictly descending by Points -> GD -> GF -> Won (matching FIFA/UEFA table standards)
    combinedRows.sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.gd !== a.gd) return b.gd - a.gd;
      if (b.gf !== a.gf) return b.gf - a.gf;
      if (b.won !== a.won) return b.won - a.won;
      return a.isPlayerTeam === b.isPlayerTeam ? 0 : a.isPlayerTeam ? -1 : 1;
    });

    const orderedClubs = combinedRows.map((r) => r.club);
    standings = combinedRows.map((row, idx) => {
      const rank = idx + 1;
      const clubName = row.club.name || "Club";
      const safePlayed = row.won + row.drawn + row.lost;
      const safeGf = Math.max(row.won, row.gf);
      const safeGa = Math.max(row.lost, row.ga);
      return {
        rank,
        name: clubName,
        played: safePlayed,
        won: row.won,
        drawn: row.drawn,
        lost: row.lost,
        gf: safeGf,
        ga: safeGa,
        gd: safeGf - safeGa,
        points: row.won * ptsPerWin + row.drawn,
        ovr: teamOvrMap.get(clubName) || row.baseHalf.ovr || 75,
        isPlayerTeam: row.isPlayerTeam,
        status: assignRowStatus(clubName, rank, orderedClubs),
      };
    });
    reconcileTableZeroSum(standings, ptsPerWin);
    standings.sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.gd !== a.gd) return b.gd - a.gd;
      if (b.gf !== a.gf) return b.gf - a.gf;
      return b.won - a.won;
    });
    const finalSortedClubsSplit = standings.map((r) => ({ name: r.name } as Club));
    standings = standings.map((row, idx) => ({
      ...row,
      rank: idx + 1,
      status: assignRowStatus(row.name, idx + 1, finalSortedClubsSplit),
    }));
  } else {
    // Realistic champion-to-relegation point curve scaled to match count & era points per win.
    // Top contenders pull slightly ahead and relegation-zone teams drop off naturally
    // so league-wide average PPG matches ~25% draw rate and relegated teams don't rack up 10+ wins.
    const champSpine =
      ptsPerWin === 3 ? totalMatches * 2.08 : totalMatches * 1.38;
    const bottomSpine =
      ptsPerWin === 3 ? totalMatches * 0.72 : totalMatches * 0.56;
    const topPullMax =
      ptsPerWin === 3 ? totalMatches * 0.18 : totalMatches * 0.08;
    const bottomDropMax =
      ptsPerWin === 3 ? totalMatches * 0.18 : totalMatches * 0.08;
    const spineJitter = seededGetRandomInt(ptsPerWin === 3 ? -3 : -2, ptsPerWin === 3 ? 4 : 2);

    const generatedPoints: number[] = [];
    for (let idx = 0; idx < fullRankedClubs.length; idx++) {
      const fraction = idx / Math.max(1, fullRankedClubs.length - 1);
      const topGap = Math.pow(Math.max(0, 1 - fraction / 0.25), 1.6) * topPullMax;
      const bottomDrop = Math.pow(Math.max(0, (fraction - 0.72) / 0.28), 1.5) * bottomDropMax;
      const targetPt = champSpine - fraction * (champSpine - bottomSpine) + topGap - bottomDrop + spineJitter;
      let pts = Math.round(targetPt + seededGetRandomInt(-1, 1));

      if (idx > 0 && pts > generatedPoints[idx - 1]) {
        pts = generatedPoints[idx - 1] - seededGetRandomInt(0, 1);
      }
      const minPtsFloor = Math.max(4, Math.round(totalMatches * (ptsPerWin === 3 ? 0.34 : 0.32)));
      const maxPtsCap = Math.round(totalMatches * (ptsPerWin === 3 ? 2.65 : 1.72));
      generatedPoints.push(Math.max(minPtsFloor, Math.min(maxPtsCap, pts)));
    }

    standings = fullRankedClubs
      .filter((c): c is Club => Boolean(c && c.name))
      .map((club, idx) => {
        const rank = idx + 1;
        const clubName = club.name || "Club";
        const isPlayer = canonicalizeClubName(clubName).toLowerCase() === playerCanonicalName.toLowerCase();
        const targetPts = generatedPoints[idx];
        const rankFraction = 1 - (rank - 1) / Math.max(1, fullRankedClubs.length - 1);
        const isRelegationZone = !isYouthDiv && relSpots > 0 && rank > targetTeamCount - relSpots;

        const rec = decomposeRecordFromPoints(targetPts, totalMatches, ptsPerWin, rankFraction, {
          isRelegated: isRelegationZone,
        });
        const { won, drawn, lost, points: exactPoints } = rec;

        // Coherent GF & GA directly tied to W/D/L and rank so GD matches standing naturally
        const rawGf = Math.round(
          (won * 2.02 + drawn * 1.05 + lost * 0.56 + rankFraction * 4 + seededGetRandomInt(-2, 3)) *
            eraGoals.avgGfMultiplier
        );
        const rawGa = Math.round(
          (lost * 2.02 + drawn * 1.05 + won * 0.56 + (1 - rankFraction) * 4 + seededGetRandomInt(-2, 3)) /
            eraGoals.defenseTightness
        );

        let gf = Math.max(won, Math.max(12, rawGf));
        let ga = Math.max(lost, Math.max(12, rawGa));
        if (won > lost + 4 && gf <= ga) {
          gf = ga + Math.max(3, Math.round((won - lost) * 1.1));
        } else if (lost > won + 4 && gf >= ga) {
          ga = gf + Math.max(3, Math.round((lost - won) * 1.1));
        }
        const gd = gf - ga;

        return {
          rank,
          name: clubName,
          played: won + drawn + lost,
          won,
          drawn,
          lost,
          gf,
          ga,
          gd,
          points: exactPoints,
          ovr: teamOvrMap.get(clubName) || 75,
          isPlayerTeam: isPlayer,
          status: assignRowStatus(clubName, rank, fullRankedClubs),
        };
      });

    // Enforce consistent final table ordering (Points -> GD -> GF -> Won)
    standings.sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.gd !== a.gd) return b.gd - a.gd;
      if (b.gf !== a.gf) return b.gf - a.gf;
      return b.won - a.won;
    });

    const preliminaryClubs = standings.map((r) => ({ name: r.name } as Club));
    standings = standings.map((row, idx) => ({
      ...row,
      rank: idx + 1,
      status: assignRowStatus(row.name, idx + 1, preliminaryClubs),
    }));

    // Enforce exact league-wide mathematical balance: sum(W) === sum(L), even sum(D), sum(GF) === sum(GA)
    reconcileTableZeroSum(standings, ptsPerWin);

    // Re-sort strictly descending after zero-sum GF/GA balancing
    standings.sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.gd !== a.gd) return b.gd - a.gd;
      if (b.gf !== a.gf) return b.gf - a.gf;
      return b.won - a.won;
    });
    const finalSortedClubs = standings.map((r) => ({ name: r.name } as Club));
    standings = standings.map((row, idx) => ({
      ...row,
      rank: idx + 1,
      status: assignRowStatus(row.name, idx + 1, finalSortedClubs),
    }));
  }

  // Record dynamic promotions and relegations into career state ONLY on completed non-preview full seasons
  if (!options?.isFirstHalf && !options?.skipWorldMutation) {
    const promotedTo = getPromotedLeague(cleanClub.league || "Premier League");
    const relegatedTo = getRelegatedLeague(cleanClub.league || "Premier League");
    recordCareerPromotionsAndRelegations(
      cleanClub.league || "Premier League",
      promotedTo,
      relegatedTo,
      standings,
      allEraClubs,
      year
    );
  }

  return standings;
}

// Generate Domestic Cup Bracket and Progression
export function generateDomesticCup(
  playerClub: Club,
  leagueName: string,
  year: number,
  playerWonCup: boolean
): DomesticCupState {
  const cupName = getCupNameForLeague(leagueName, year);
  const allEraClubs = getEraAdjustedClubs(year);
  const nationalLeagues = getNationalCupLeagues(leagueName).map((l) => l.toLowerCase());

  const playerEraClub = getEraAdjustedClub(playerClub, year);
  const playerCanon = canonicalizeClubName(playerEraClub.name || playerClub.name);
  const isSameClub = (a: string, b: string) =>
    canonicalizeClubName(a).toLowerCase() === canonicalizeClubName(b).toLowerCase();

  // Collect eligible non-reserve senior clubs from all national leagues in that country
  const isYouthPlayer = isYouthLeagueName(leagueName) || isYouthLeagueName(playerClub.league || "");
  const targetCountry = getCountryForLeague(leagueName);
  const nationalClubs = allEraClubs.filter(
    (c) =>
      !isReserveOrBTeam(c.name) &&
      !isYouthLeagueName(c.league) &&
      (nationalLeagues.includes(c.league.toLowerCase()) ||
        getCountryForLeague(c.league) === targetCountry)
  );

  const isPlayerEligibleForCup =
    !isYouthPlayer && !isReserveOrBTeam(playerCanon) && !isReserveOrBTeam(playerClub.name);

  if (isPlayerEligibleForCup && !nationalClubs.some((c) => isSameClub(c.name, playerCanon))) {
    nationalClubs.push({ ...playerEraClub, name: playerCanon });
  }

  const topFlightClubs = nationalClubs
    .filter((c) => getLeagueTier(c.league) === 1)
    .sort((a, b) => (b.reputation || 75) - (a.reputation || 75));
  const lowerTierClubs = nationalClubs
    .filter((c) => getLeagueTier(c.league) >= 2)
    .sort((a, b) => (b.reputation || 68) - (a.reputation || 68));

  let cupClubs: Club[] = [];
  const pushUniqueClub = (c: Club) => {
    if (!c?.name || cupClubs.length >= 16 || isReserveOrBTeam(c.name)) return;
    if (!cupClubs.some((existing) => isSameClub(existing.name, c.name))) {
      cupClubs.push(c);
    }
  };

  // Always include eligible player's club first so it is never dropped
  if (isPlayerEligibleForCup) {
    pushUniqueClub({ ...playerEraClub, name: playerCanon });
  }

  // Always keep top 6 domestic giants in the Round of 16 draw + 5 varied top-flight sides
  if (topFlightClubs.length > 0) {
    topFlightClubs.slice(0, 6).forEach(pushUniqueClub);
    const remainingTop = topFlightClubs.slice(6).sort(() => 0.5 - seededRandom());
    remainingTop.slice(0, 6).forEach(pushUniqueClub);
  }

  // Fill remaining slots (typically 4-5) with lower-tier cup giant-killers
  if (lowerTierClubs.length > 0) {
    const topLower = lowerTierClubs.slice(0, 8).sort(() => 0.5 - seededRandom());
    const restLower = lowerTierClubs.slice(8).sort(() => 0.5 - seededRandom());
    [...topLower, ...restLower].forEach(pushUniqueClub);
  }

  // If still short, fill from remaining top-flight or country backups
  if (cupClubs.length < 16) {
    topFlightClubs.forEach(pushUniqueClub);
    const playerCountry = getCountryForLeague(leagueName);
    const countryBackupClubs = allEraClubs.filter(
      (c) =>
        !cupClubs.some((cc) => isSameClub(cc.name, c.name)) &&
        getCountryForLeague(c.league) === playerCountry
    );
    while (cupClubs.length < 16 && countryBackupClubs.length > 0) {
      pushUniqueClub(countryBackupClubs.shift()!);
    }
    let genCount = 1;
    while (cupClubs.length < 16) {
      const name = `${playerCountry} Cup Side ${genCount++}`;
      cupClubs.push({
        id: `gen_cup_${name.toLowerCase().replace(/\s+/g, "_")}`,
        name,
        league: leagueName,
        reputation: 68,
        tier: 3,
      } as Club);
    }
  }

  cupClubs = cupClubs.slice(0, 16).map((c) => ({ ...c, name: canonicalizeClubName(c.name) }));

  // Seed R16 draw: top 8 reputation clubs placed in separate bracket slots vs unseeded pot
  // so major giants collide in QF/SF/Final instead of all meeting in R16
  const sortedByRep = [...cupClubs].sort((a, b) => (b.reputation || 75) - (a.reputation || 75));
  const seededPot = sortedByRep.slice(0, 8).sort(() => 0.5 - seededRandom());
  const unseededPot = sortedByRep.slice(8, 16).sort(() => 0.5 - seededRandom());
  const seededR16Order: Club[] = [];
  for (let i = 0; i < 8; i++) {
    // Randomize home/away venue for single-leg cup magic
    if (seededRandom() < 0.55) {
      seededR16Order.push(seededPot[i], unseededPot[i]);
    } else {
      seededR16Order.push(unseededPot[i], seededPot[i]);
    }
  }
  cupClubs = seededR16Order;

  const stages: ("R16" | "QF" | "SF" | "F")[] = ["R16", "QF", "SF", "F"];
  const bracket: Record<string, KnockoutMatch[]> = {};

  let playerAlive = true;
  let playerStage = "R16";
  const playerRep = playerEraClub.reputation || 78;
  // Strong clubs reach deeper average cup rounds even when they fall short of the trophy
  const nonWinExitRoll = seededRandom();
  const nonWinMaxStage =
    playerRep >= 90
      ? nonWinExitRoll < 0.22 ? 0 : nonWinExitRoll < 0.52 ? 1 : nonWinExitRoll < 0.80 ? 2 : 3
      : playerRep >= 82
        ? nonWinExitRoll < 0.34 ? 0 : nonWinExitRoll < 0.68 ? 1 : nonWinExitRoll < 0.89 ? 2 : 3
        : nonWinExitRoll < 0.52 ? 0 : nonWinExitRoll < 0.82 ? 1 : nonWinExitRoll < 0.95 ? 2 : 3;
  const playerMaxStageIndex = playerWonCup ? 4 : nonWinMaxStage;

  let currentParticipants = cupClubs.map((c) => c.name);
  if (isPlayerEligibleForCup && !currentParticipants.some((n) => isSameClub(n, playerCanon))) {
    currentParticipants[0] = playerCanon;
  }

  const clubStrengthMap = new Map<string, number>();
  cupClubs.forEach((c) => {
    clubStrengthMap.set(c.name.toLowerCase(), c.reputation || 75);
  });

  const hasTwoLeggedSemi = /copa del rey|coppa italia|copa do brasil|taça de portugal|carabao|league cup/i.test(cupName);

  const simulateRealisticMatch = (
    teamA: string,
    teamB: string,
    isPlayerMatch: boolean,
    sIdx: number,
    stageName: "R16" | "QF" | "SF" | "F"
  ): KnockoutMatch => {
    let winner = teamA;
    const isTeamAPlayer = isSameClub(teamA, playerCanon);
    const aOvr = clubStrengthMap.get(teamA.toLowerCase()) || allEraClubs.find((c) => isSameClub(c.name, teamA))?.reputation || 76;
    const bOvr = clubStrengthMap.get(teamB.toLowerCase()) || allEraClubs.find((c) => isSameClub(c.name, teamB))?.reputation || 76;

    if (isPlayerMatch) {
      const playerParticipant = isTeamAPlayer ? teamA : teamB;
      const oppParticipant = isTeamAPlayer ? teamB : teamA;
      if (sIdx < playerMaxStageIndex) {
        winner = playerParticipant;
      } else {
        winner = oppParticipant;
        playerAlive = false;
      }
    } else {
      const matchupSwing = (seededRandom() - 0.5) * 7.5;
      const diff = (aOvr - bOvr + matchupSwing) * 0.024;
      const probA = Math.max(0.18, Math.min(0.82, 0.5 + diff));
      winner = seededRandom() < probA ? teamA : teamB;
    }

    const isWinnerA = winner === teamA;

    // Two-legged semi-final where historically accurate
    if (stageName === "SF" && hasTwoLeggedSemi) {
      const tieRoll = seededRandom();
      let leg1Home = 1, leg1Away = 1, leg2Home = 1, leg2Away = 0;
      let homePens: number | undefined;
      let awayPens: number | undefined;
      let decidedBy: "FT" | "AET" | "PENS" = "FT";

      if (tieRoll < 0.34) {
        leg1Home = isWinnerA ? 2 : 1;
        leg1Away = isWinnerA ? 1 : 2;
        leg2Home = 1;
        leg2Away = 1;
      } else if (tieRoll < 0.64) {
        leg1Home = isWinnerA ? 2 : 0;
        leg1Away = isWinnerA ? 0 : 2;
        leg2Home = isWinnerA ? 1 : 0;
        leg2Away = isWinnerA ? 0 : 1;
      } else if (tieRoll < 0.84) {
        leg1Home = isWinnerA ? 1 : 2;
        leg1Away = isWinnerA ? 2 : 1;
        leg2Home = isWinnerA ? 2 : 0;
        leg2Away = isWinnerA ? 0 : 2;
      } else if (tieRoll < 0.92) {
        leg1Home = 1;
        leg1Away = 1;
        leg2Home = isWinnerA ? 2 : 1;
        leg2Away = isWinnerA ? 1 : 2;
        decidedBy = "AET";
      } else {
        leg1Home = isWinnerA ? 1 : 0;
        leg1Away = isWinnerA ? 0 : 1;
        leg2Home = isWinnerA ? 0 : 1;
        leg2Away = isWinnerA ? 1 : 0;
        const winPens = seededGetRandomInt(4, 5);
        const losePens = winPens === 4 ? seededGetRandomInt(2, 3) : seededGetRandomInt(3, 4);
        homePens = isWinnerA ? winPens : losePens;
        awayPens = isWinnerA ? losePens : winPens;
        decidedBy = "PENS";
      }

      return {
        home: teamA,
        away: teamB,
        homeScore: leg2Home,
        awayScore: leg2Away,
        aggregateHome: leg1Home + leg2Home,
        aggregateAway: leg1Away + leg2Away,
        isTwoLegged: true,
        leg1Home,
        leg1Away,
        leg2Home,
        leg2Away,
        homePens,
        awayPens,
        decidedBy,
        winner,
        isPlayerMatch,
      };
    }

    const scoreRoll = seededRandom();
    let homeScore = 1;
    let awayScore = 0;
    let homePens: number | undefined;
    let awayPens: number | undefined;
    let decidedBy: "FT" | "AET" | "PENS" = "FT";

    if (scoreRoll < 0.26) {
      homeScore = isWinnerA ? 2 : 1;
      awayScore = isWinnerA ? 1 : 2;
    } else if (scoreRoll < 0.48) {
      homeScore = isWinnerA ? 1 : 0;
      awayScore = isWinnerA ? 0 : 1;
    } else if (scoreRoll < 0.65) {
      homeScore = isWinnerA ? 3 : 1;
      awayScore = isWinnerA ? 1 : 3;
    } else if (scoreRoll < 0.77) {
      homeScore = isWinnerA ? 2 : 0;
      awayScore = isWinnerA ? 0 : 2;
    } else if (scoreRoll < 0.87) {
      homeScore = isWinnerA ? 3 : 2;
      awayScore = isWinnerA ? 2 : 3;
      if (seededRandom() < 0.55) decidedBy = "AET";
    } else {
      // Genuine Penalty Shootout tie!
      const baseDraw = seededGetRandomInt(0, 2);
      homeScore = baseDraw;
      awayScore = baseDraw;
      const winPens = seededGetRandomInt(4, 5);
      const losePens = winPens === 4 ? seededGetRandomInt(2, 3) : seededGetRandomInt(3, 4);
      homePens = isWinnerA ? winPens : losePens;
      awayPens = isWinnerA ? losePens : winPens;
      decidedBy = "PENS";
    }

    return {
      home: teamA,
      away: teamB,
      homeScore,
      awayScore,
      homePens,
      awayPens,
      decidedBy,
      winner,
      isPlayerMatch,
    };
  };

  for (let sIdx = 0; sIdx < stages.length; sIdx++) {
    const stageName = stages[sIdx];
    const matches: KnockoutMatch[] = [];
    const nextParticipants: string[] = [];

    for (let i = 0; i < currentParticipants.length; i += 2) {
      const teamA = currentParticipants[i];
      const teamB = currentParticipants[i + 1] || "Wildcard FC";
      const isPlayerMatch = isSameClub(teamA, playerCanon) || isSameClub(teamB, playerCanon);

      if (isPlayerMatch) {
        playerStage = stageName;
      }

      const match = simulateRealisticMatch(teamA, teamB, isPlayerMatch, sIdx, stageName);
      matches.push(match);
      nextParticipants.push(match.winner);
    }

    bracket[stageName] = matches;
    currentParticipants = nextParticipants;
  }

  const finalMatch = bracket["F"]?.[0];
  const finalWinner = finalMatch?.winner || currentParticipants[0] || (playerWonCup ? playerCanon : "Opponent FC");
  const roundDisplay: Record<string, string> = {
    R16: "Round of 16",
    QF: "Quarter-Finals",
    SF: "Semi-Finals",
    F: "Final Runner-Up",
  };

  return {
    name: cupName,
    currentStage: !isPlayerEligibleForCup ? "ELIMINATED" : playerWonCup ? "WINNER" : (playerStage as any),
    bracket,
    winner: finalWinner,
    isPlayerAlive: isPlayerEligibleForCup && playerWonCup,
    isPlayerInCup: isPlayerEligibleForCup,
    playerReachedStage: !isPlayerEligibleForCup
      ? isYouthPlayer
        ? "Ineligible (Youth Division)"
        : "Ineligible (Reserve Side)"
      : playerWonCup
      ? "Trophy Winner"
      : (roundDisplay[playerStage] || `${playerStage} Round`),
  };
}

export function getCompetitionTheme(tier: string) {
  if (tier === "UEL") {
    return {
      primary: "#ea580c",
      accent: "#f97316",
      text: "text-orange-400",
      badgeBg: "bg-orange-950/80 border-orange-500/50 text-orange-300",
      headerGradient: "from-amber-950 via-stone-900 to-orange-950",
    };
  }
  if (tier === "UECL") {
    return {
      primary: "#059669",
      accent: "#10b981",
      text: "text-emerald-400",
      badgeBg: "bg-emerald-950/80 border-emerald-500/50 text-emerald-300",
      headerGradient: "from-teal-950 via-slate-900 to-emerald-950",
    };
  }
  if (tier === "SUDAMERICANA") {
    return {
      primary: "#dc2626",
      accent: "#ef4444",
      text: "text-red-400",
      badgeBg: "bg-red-950/80 border-red-500/50 text-red-300",
      headerGradient: "from-red-950 via-slate-900 to-rose-950",
    };
  }
  // Default UCL / Top Tier
  return {
    primary: "#1e1b4b",
    accent: "#38bdf8",
    text: "text-blue-400",
    badgeBg: "bg-indigo-950/80 border-indigo-500/50 text-sky-300",
    headerGradient: "from-indigo-950 via-slate-900 to-blue-950",
  };
}

// Generate Era and Region Appropriate Continental Tournament (UCL, UEL, UECL, Libertadores, Sudamericana, CONCACAF, ACL, CAF)
export function generateUCLSeason(
  playerClub: Club,
  year: number,
  playerWonUcl: boolean,
  leagueFinish: number = 3,
  playerGa: number = 0,
  wonCup: boolean = false,
  forcedTier?: "UCL" | "UEL" | "UECL" | "LIBERTADORES" | "SUDAMERICANA" | "CONCACAF" | "LEAGUES_CUP" | "ACL" | "ACL_TWO" | "CAF" | "CAF_CONFED"
): UCLState {
  const playerRegion = getRegionForLeague(playerClub.league);
  const isYouthPlayer = isYouthLeagueName(playerClub.league);
  const isTopDiv = !isYouthPlayer && isTopDivisionLeague(playerClub.league);

  const isUclSuperGiantClub = (name: string, rep?: number): boolean =>
    (rep || 0) >= 90 ||
    /real madrid|barcelona|bayern|manchester city|man city|paris saint-germain|\bpsg\b|liverpool|inter milan|\binter\b|arsenal|juventus|ac milan|atlético madrid|atletico madrid|borussia dortmund|chelsea|manchester united|man united/i.test(
      name || ""
    );

  const isTopUclRegularClub = (name: string, rep?: number): boolean =>
    isUclSuperGiantClub(name, rep) ||
    (rep || 0) >= 86 ||
    /bayer leverkusen|rb leipzig|napoli|porto|benfica|sporting cp|ajax|psv|celtic/i.test(
      name || ""
    );

  const playerIsSuperGiant = isUclSuperGiantClub(playerClub.name, playerClub.reputation);
  const playerIsTopRegular = isTopUclRegularClub(playerClub.name, playerClub.reputation);

  let compTier: NonNullable<UCLState["tier"]> = "UCL";
  let compName = getContinentalCompetitionName(playerClub.league, year);
  let shortName = getContinentalShortName(playerClub.league, year);

  const secondaryEurName =
    year < 1971 ? "Inter-Cities Fairs Cup" : year < 2009 ? "UEFA Cup" : "UEFA Europa League";
  const secondaryEurShort =
    year < 1971 ? "Fairs Cup" : year < 2009 ? "UEFA Cup" : "UEL";

  const leagueHistSpec = getHistoricalLeagueSpec(playerClub.league, year);
  const leagueUclSpots = isTopDiv ? Math.max(1, leagueHistSpec.uclSpots ?? (year < 1997 ? 1 : year < 2002 ? 3 : 4)) : 0;

  if (playerRegion === "EUROPE") {
    if (forcedTier === "UCL" && (isTopDiv || playerWonUcl)) {
      compTier = "UCL";
      compName = year < 1992 ? "European Champion Clubs' Cup" : "UEFA Champions League";
      shortName = year < 1992 ? "European Cup" : "UCL";
    } else if (forcedTier === "UEL") {
      compTier = "UEL";
      compName = secondaryEurName;
      shortName = secondaryEurShort;
    } else if (forcedTier === "UECL" && year >= 2021 && !playerIsTopRegular && leagueFinish > 1) {
      compTier = "UECL";
      compName = "UEFA Conference League";
      shortName = "UECL";
    } else if (playerWonUcl || (isTopDiv && leagueFinish <= leagueUclSpots)) {
      compTier = "UCL";
      compName = year < 1992 ? "European Champion Clubs' Cup" : "UEFA Champions League";
      shortName = year < 1992 ? "European Cup" : "UCL";
    } else if (wonCup && year >= 1960 && year <= 1999) {
      compTier = "UEL";
      compName = "European Cup Winners' Cup";
      shortName = "CWC";
    } else if (wonCup || (isTopDiv && leagueFinish <= leagueUclSpots + 2)) {
      compTier = "UEL";
      compName = secondaryEurName;
      shortName = secondaryEurShort;
    } else if (year >= 2021 && isTopDiv && leagueFinish <= leagueUclSpots + 3) {
      compTier = "UECL";
      compName = "UEFA Conference League";
      shortName = "UECL";
    } else {
      compTier = "UCL";
      compName = year < 1992 ? "European Champion Clubs' Cup" : "UEFA Champions League";
      shortName = year < 1992 ? "European Cup" : "UCL";
    }
  } else if (playerRegion === "SOUTH_AMERICA") {
    if (forcedTier === "SUDAMERICANA" && year >= 2002) {
      compTier = "SUDAMERICANA";
      compName = "Copa Sudamericana";
      shortName = "Sudamericana";
    } else if (forcedTier === "LIBERTADORES" || playerWonUcl || (isTopDiv && leagueFinish <= Math.max(2, leagueUclSpots)) || year < 2002) {
      compTier = "LIBERTADORES";
      compName = "Copa Libertadores";
      shortName = "Libertadores";
    } else if (isTopDiv && leagueFinish <= Math.max(2, leagueUclSpots) + 4) {
      compTier = "SUDAMERICANA";
      compName = "Copa Sudamericana";
      shortName = "Sudamericana";
    } else {
      compTier = "LIBERTADORES";
      compName = "Copa Libertadores";
      shortName = "Libertadores";
    }
  } else if (playerRegion === "ASIA") {
    if (forcedTier === "ACL_TWO" && year >= 2004) {
      compTier = "ACL_TWO";
      compName = year < 2024 ? "AFC Cup" : "AFC Champions League Two";
      shortName = year < 2024 ? "AFC Cup" : "ACL Two";
    } else if (year >= 2004 && isTopDiv && !playerWonUcl && leagueFinish > leagueUclSpots && (wonCup || leagueFinish <= leagueUclSpots + 2)) {
      compTier = "ACL_TWO";
      compName = year < 2024 ? "AFC Cup" : "AFC Champions League Two";
      shortName = year < 2024 ? "AFC Cup" : "ACL Two";
    } else {
      compTier = "ACL";
      compName = getContinentalCompetitionName(playerClub.league, year);
      shortName = getContinentalShortName(playerClub.league, year);
    }
  } else if (playerRegion === "AFRICA") {
    if (forcedTier === "CAF_CONFED" && year >= 1992) {
      compTier = "CAF_CONFED";
      compName = year < 2004 ? "CAF Cup" : "CAF Confederation Cup";
      shortName = "CAF Confed";
    } else if (year >= 1992 && isTopDiv && !playerWonUcl && leagueFinish > leagueUclSpots && (wonCup || leagueFinish <= leagueUclSpots + 2)) {
      compTier = "CAF_CONFED";
      compName = year < 2004 ? "CAF Cup" : "CAF Confederation Cup";
      shortName = "CAF Confed";
    } else {
      compTier = "CAF";
      compName = getContinentalCompetitionName(playerClub.league, year);
      shortName = getContinentalShortName(playerClub.league, year);
    }
  } else if (playerRegion === "NORTH_AMERICA") {
    if (forcedTier === "LEAGUES_CUP" && year >= 2019) {
      compTier = "LEAGUES_CUP";
      compName = "Leagues Cup";
      shortName = "Leagues Cup";
    } else if (year >= 2019 && isTopDiv && !playerWonUcl && leagueFinish > leagueUclSpots && leagueFinish <= leagueUclSpots + 4) {
      compTier = "LEAGUES_CUP";
      compName = "Leagues Cup";
      shortName = "Leagues Cup";
    } else {
      compTier = "CONCACAF";
      compName = getContinentalCompetitionName(playerClub.league, year);
      shortName = getContinentalShortName(playerClub.league, year);
    }
  }

  const themeColor = getCompetitionTheme(
    compTier === "ACL_TWO" || compTier === "CAF_CONFED" ? "UEL" : compTier === "LEAGUES_CUP" ? "UECL" : compTier
  );

  const isModernSwiss = playerRegion === "EUROPE" && year >= 2024;
  const isEuropeanCupKnockout =
    (playerRegion === "EUROPE" && year < 1992) ||
    (playerRegion === "EUROPE" && compTier === "UEL" && year < 2004);
  const format: "SWISS_36" | "GROUPS_32" | "EUROPEAN_CUP" = isModernSwiss
    ? "SWISS_36"
    : isEuropeanCupKnockout
    ? "EUROPEAN_CUP"
    : "GROUPS_32";

  const allClubs = getEraAdjustedClubs(year);

  // STRICT RULE: Candidates MUST belong to the SAME region, be TOP DIVISION senior clubs, and be active in this year!
  const regionalTopCandidates = allClubs.filter(
    (c) =>
      getRegionForLeague(c.league) === playerRegion &&
      !isYouthLeagueName(c.league) &&
      isTopDivisionLeague(c.league) &&
      isClubActiveInYear(c.name, year, c.league)
  );

  const seenInitialUcl = new Set<string>();
  let uclTeams: Club[] = [];
  for (const c of regionalTopCandidates) {
    const canon = canonicalizeClubName(c.name);
    const key = canon.toLowerCase();
    if (!seenInitialUcl.has(key)) {
      seenInitialUcl.add(key);
      uclTeams.push({ ...c, name: canon });
    }
  }

  const isSameCanonClub = (a: string, b: string) =>
    canonicalizeClubName(a).toLowerCase() === canonicalizeClubName(b).toLowerCase();

  // Filter candidate clubs by continental tier so UCL giants (Real Madrid, Bayern, Man City, Barcelona, etc.) never populate or win UEL / Conference League!
  if (playerRegion === "EUROPE") {
    if (compTier === "UECL") {
      uclTeams = uclTeams.filter(
        (c) =>
          c.name === playerClub.name ||
          (!isTopUclRegularClub(c.name, c.reputation) && (c.reputation || 78) <= 84)
      );
      const authenticUeclClubs: Array<{ name: string; league: string; reputation: number }> = [
        { name: "Fiorentina", league: "Serie A", reputation: 82 },
        { name: "Real Betis", league: "La Liga", reputation: 82 },
        { name: "Aston Villa", league: "Premier League", reputation: 82 },
        { name: "West Ham", league: "Premier League", reputation: 81 },
        { name: "Olympiacos", league: "Greek Super League", reputation: 80 },
        { name: "Club Brugge", league: "Belgian Pro League", reputation: 80 },
        { name: "AZ Alkmaar", league: "Eredivisie", reputation: 79 },
        { name: "Eintracht Frankfurt", league: "Bundesliga", reputation: 81 },
        { name: "Lille", league: "Ligue 1", reputation: 81 },
        { name: "Nice", league: "Ligue 1", reputation: 80 },
        { name: "Rennes", league: "Ligue 1", reputation: 79 },
        { name: "Lens", league: "Ligue 1", reputation: 79 },
        { name: "Freiburg", league: "Bundesliga", reputation: 79 },
        { name: "Mainz 05", league: "Bundesliga", reputation: 77 },
        { name: "Heidenheim", league: "Bundesliga", reputation: 75 },
        { name: "Hoffenheim", league: "Bundesliga", reputation: 77 },
        { name: "Osasuna", league: "La Liga", reputation: 78 },
        { name: "Celta Vigo", league: "La Liga", reputation: 78 },
        { name: "Rayo Vallecano", league: "La Liga", reputation: 77 },
        { name: "Mallorca", league: "La Liga", reputation: 77 },
        { name: "Bologna", league: "Serie A", reputation: 79 },
        { name: "Torino", league: "Serie A", reputation: 78 },
        { name: "Udinese", league: "Serie A", reputation: 77 },
        { name: "Brighton", league: "Premier League", reputation: 80 },
        { name: "Crystal Palace", league: "Premier League", reputation: 78 },
        { name: "Fulham", league: "Premier League", reputation: 78 },
        { name: "Gent", league: "Belgian Pro League", reputation: 78 },
        { name: "Anderlecht", league: "Belgian Pro League", reputation: 78 },
        { name: "Genk", league: "Belgian Pro League", reputation: 78 },
        { name: "PAOK", league: "Greek Super League", reputation: 78 },
        { name: "Panathinaikos", league: "Greek Super League", reputation: 78 },
        { name: "AEK Athens", league: "Greek Super League", reputation: 77 },
        { name: "Braga", league: "Primeira Liga", reputation: 80 },
        { name: "Vitória Guimarães", league: "Primeira Liga", reputation: 77 },
        { name: "FC Twente", league: "Eredivisie", reputation: 78 },
        { name: "Utrecht", league: "Eredivisie", reputation: 76 },
        { name: "FC Copenhagen", league: "Danish Superliga", reputation: 77 },
        { name: "Bodø/Glimt", league: "Eliteserien", reputation: 77 },
        { name: "Slavia Prague", league: "Czech First League", reputation: 77 },
        { name: "Viktoria Plzeň", league: "Czech First League", reputation: 76 },
        { name: "Legia Warsaw", league: "Ekstraklasa", reputation: 76 },
        { name: "Basel", league: "Swiss Super League", reputation: 77 },
        { name: "Rapid Wien", league: "Austrian Bundesliga", reputation: 76 },
      ];
      for (const ac of authenticUeclClubs) {
        const canonName = canonicalizeClubName(ac.name);
        if (isClubActiveInYear(canonName, year, ac.league) && !uclTeams.some((t) => isSameCanonClub(t.name, canonName))) {
          uclTeams.push({
            id: `uecl_${canonName}`,
            name: canonName,
            league: ac.league,
            reputation: ac.reputation,
            tier: 2,
          });
        }
      }
    } else if (compTier === "UEL") {
      uclTeams = uclTeams.filter(
        (c) =>
          c.name === playerClub.name ||
          (!isUclSuperGiantClub(c.name, c.reputation) && (c.reputation || 80) <= 88)
      );
      const authenticUelClubs: Array<{ name: string; league: string; reputation: number }> = [
        { name: "Sevilla", league: "La Liga", reputation: 85 },
        { name: "Villarreal", league: "La Liga", reputation: 84 },
        { name: "Real Sociedad", league: "La Liga", reputation: 83 },
        { name: "Athletic Club", league: "La Liga", reputation: 84 },
        { name: "Real Betis", league: "La Liga", reputation: 82 },
        { name: "AS Roma", league: "Serie A", reputation: 85 },
        { name: "Atalanta", league: "Serie A", reputation: 85 },
        { name: "Lazio", league: "Serie A", reputation: 83 },
        { name: "Fiorentina", league: "Serie A", reputation: 82 },
        { name: "Eintracht Frankfurt", league: "Bundesliga", reputation: 83 },
        { name: "Stuttgart", league: "Bundesliga", reputation: 82 },
        { name: "Freiburg", league: "Bundesliga", reputation: 80 },
        { name: "Tottenham", league: "Premier League", reputation: 85 },
        { name: "Newcastle", league: "Premier League", reputation: 84 },
        { name: "Aston Villa", league: "Premier League", reputation: 83 },
        { name: "West Ham", league: "Premier League", reputation: 81 },
        { name: "Brighton", league: "Premier League", reputation: 80 },
        { name: "Lyon", league: "Ligue 1", reputation: 83 },
        { name: "Marseille", league: "Ligue 1", reputation: 84 },
        { name: "Monaco", league: "Ligue 1", reputation: 83 },
        { name: "Lille", league: "Ligue 1", reputation: 82 },
        { name: "Ajax", league: "Eredivisie", reputation: 85 },
        { name: "PSV", league: "Eredivisie", reputation: 84 },
        { name: "Feyenoord", league: "Eredivisie", reputation: 82 },
        { name: "Sporting CP", league: "Primeira Liga", reputation: 84 },
        { name: "Porto", league: "Primeira Liga", reputation: 85 },
        { name: "Benfica", league: "Primeira Liga", reputation: 85 },
        { name: "Braga", league: "Primeira Liga", reputation: 81 },
        { name: "Rangers", league: "Scottish Premiership", reputation: 80 },
        { name: "Fenerbahçe", league: "Süper Lig", reputation: 81 },
        { name: "Galatasaray", league: "Süper Lig", reputation: 82 },
      ];
      for (const ac of authenticUelClubs) {
        const canonName = canonicalizeClubName(ac.name);
        if (isClubActiveInYear(canonName, year, ac.league) && !uclTeams.some((t) => isSameCanonClub(t.name, canonName))) {
          uclTeams.push({
            id: `uel_${canonName}`,
            name: canonName,
            league: ac.league,
            reputation: ac.reputation,
            tier: 2,
          });
        }
      }
    }
  }

  // Strictly determine if player's club actually qualified for this continental tournament tier
  const isReserveClub = isReserveOrBTeam(playerClub.name);
  const isPlayerInUcl =
    !isYouthPlayer &&
    !isReserveClub &&
    (playerWonUcl ||
      (Boolean(forcedTier) && (isTopDiv || wonCup)) ||
      (compTier === "UCL" && isTopDiv && leagueFinish <= leagueUclSpots) ||
      (compTier === "LIBERTADORES" && isTopDiv && (leagueFinish <= Math.max(2, leagueUclSpots) || wonCup)) ||
      (compTier === "UEL" && (wonCup || (isTopDiv && leagueFinish <= leagueUclSpots + 2))) ||
      (compTier === "UECL" &&
        year >= 2021 &&
        isTopDiv &&
        leagueFinish > leagueUclSpots + 2 &&
        leagueFinish <= leagueUclSpots + 3) ||
      (compTier === "SUDAMERICANA" &&
        year >= 2002 &&
        isTopDiv &&
        leagueFinish > Math.max(2, leagueUclSpots) &&
        leagueFinish <= Math.max(2, leagueUclSpots) + 4) ||
      ((compTier === "ACL" || compTier === "CAF" || compTier === "CONCACAF") &&
        isTopDiv &&
        (leagueFinish <= Math.max(1, leagueUclSpots) || wonCup)) ||
      ((compTier === "ACL_TWO" || compTier === "CAF_CONFED") &&
        (wonCup || (isTopDiv && leagueFinish <= Math.max(1, leagueUclSpots) + 2))) ||
      (compTier === "LEAGUES_CUP" &&
        isTopDiv &&
        leagueFinish <= Math.max(2, leagueUclSpots) + 4));

  if (isPlayerInUcl && !uclTeams.some((c) => isSameCanonClub(c.name, playerClub.name))) {
    const eraPlayer = getEraAdjustedClub(playerClub, year);
    uclTeams.unshift({ ...eraPlayer, name: canonicalizeClubName(eraPlayer.name) });
  } else if (!isPlayerInUcl) {
    uclTeams = uclTeams.filter((c) => !isSameCanonClub(c.name, playerClub.name));
  }

  const requiredCount = isModernSwiss ? 36 : 32;

  // If candidate count is less than 32/36, pad with era-active top roster teams from that region (respecting tier restrictions)
  const regionalRosterKeys = Object.keys(LEAGUE_FULL_ROSTERS).filter(
    (k) => getRegionForLeague(k) === playerRegion && isTopDivisionLeague(k)
  );

  for (const rKey of regionalRosterKeys) {
    if (uclTeams.length >= requiredCount + 16) break;
    const eraPoolNames = getHistoricalLeagueRosterNames(rKey, year);
    const sourceNames = eraPoolNames.length > 0 ? eraPoolNames : LEAGUE_FULL_ROSTERS[rKey];
    for (const teamName of sourceNames) {
      if (compTier === "UECL" && isTopUclRegularClub(teamName)) continue;
      if (compTier === "UEL" && isUclSuperGiantClub(teamName)) continue;
      const canonTeam = canonicalizeClubName(teamName);
      if (
        isClubActiveInYear(canonTeam, year, rKey) &&
        !uclTeams.some((t) => isSameCanonClub(t.name, canonTeam))
      ) {
        uclTeams.push({
          id: `cont_${canonTeam}`,
          name: canonTeam,
          league: rKey,
          reputation: compTier === "UECL" ? 78 : compTier === "UEL" ? 81 : 82,
          tier: compTier === "UCL" ? 1 : 2,
        });
      }
      if (uclTeams.length >= requiredCount + 16) break;
    }
  }

  // Compute dynamic year-seeded club form cycle & tactical variance so UCL rankings and qualifiers change every season
  const getClubHash = (name: string): number => {
    let h = 5381;
    for (let i = 0; i < name.length; i++) {
      h = (h * 33) ^ name.charCodeAt(i);
    }
    return Math.abs(h);
  };

  const clubFormMap = new Map<string, number>();
  const clubBaseOvrMap = new Map<string, number>();

  uclTeams.forEach((c) => {
    const baseRep = c.reputation || (compTier === "UECL" ? 78 : compTier === "UEL" ? 81 : 82);
    const baseOvr = Math.min(88, Math.max(72, Math.round(52 + baseRep * 0.37)));
    const h = getClubHash(c.name);
    // Multi-year era cycle + seasonal surge/slump so giants can dip and challengers can surge
    const cycleWave = Math.sin(year * 0.93 + (h % 97) * 0.17) * 4.2 + Math.cos(year * 0.51 + (h % 53) * 0.23) * 2.6;
    const seasonSurge = (seededRandom() - 0.5) * 9.5 + (seededRandom() - 0.5) * 4.5;
    const formScore = baseOvr + cycleWave + seasonSurge;
    clubBaseOvrMap.set(c.name, baseOvr);
    clubFormMap.set(c.name, formScore);
  });

  const playerCanon = canonicalizeClubName(playerClub.name || "");
  const isSameClub = (a: string, b: string) =>
    canonicalizeClubName(a).toLowerCase() === canonicalizeClubName(b).toLowerCase();

  // Sort candidate pool by this season's continental form while guaranteeing playerClub is included if qualified (and strictly deduplicated)
  const playerEraClubObj = { ...getEraAdjustedClub(playerClub, year), name: playerCanon };
  const seenCanon = new Set<string>(isPlayerInUcl ? [playerCanon.toLowerCase()] : []);
  const nonPlayerCandidates: Club[] = [];
  for (const c of uclTeams) {
    if (isSameClub(c.name, playerCanon)) continue;
    const canon = canonicalizeClubName(c.name);
    const key = canon.toLowerCase();
    if (seenCanon.has(key)) continue;
    seenCanon.add(key);
    nonPlayerCandidates.push({ ...c, name: canon });
  }
  nonPlayerCandidates.sort(
    (a, b) =>
      (clubFormMap.get(b.name) || clubFormMap.get(canonicalizeClubName(b.name)) || 80) -
      (clubFormMap.get(a.name) || clubFormMap.get(canonicalizeClubName(a.name)) || 80)
  );

  if (isPlayerInUcl) {
    uclTeams = [playerEraClubObj, ...nonPlayerCandidates.slice(0, requiredCount - 1)];
  } else {
    uclTeams = nonPlayerCandidates.slice(0, requiredCount);
  }

  const defaultTierWinner =
    compTier === "UECL"
      ? "Fiorentina"
      : compTier === "UEL"
        ? "Sevilla"
        : compTier === "LIBERTADORES"
          ? "Flamengo"
          : compTier === "SUDAMERICANA"
            ? "Athlético Paranaense"
            : "Real Madrid";

  // Helper for realistic two-legged vs single-leg Final continental knockout simulation
  const simulateKnockout = (
    teamA: string,
    teamB: string,
    isPlayerMatch: boolean,
    forcePlayerWin: boolean,
    forcePlayerLoss: boolean,
    sName: string
  ): KnockoutMatch => {
    const aForm = clubFormMap.get(teamA) ?? clubFormMap.get(canonicalizeClubName(teamA)) ?? 81;
    const bForm = clubFormMap.get(teamB) ?? clubFormMap.get(canonicalizeClubName(teamB)) ?? 81;

    let winner = teamA;
    if (isPlayerMatch && forcePlayerWin) {
      winner = isSameClub(teamA, playerCanon) ? teamA : teamB;
    } else if (isPlayerMatch && forcePlayerLoss) {
      winner = isSameClub(teamA, playerCanon) ? teamB : teamA;
    } else {
      const matchupSwing = (seededRandom() - 0.5) * 6.5;
      const diff = (aForm - bForm + matchupSwing) * 0.025;
      const probA = Math.max(0.24, Math.min(0.76, 0.5 + diff));
      winner = seededRandom() < probA ? teamA : teamB;
    }

    const isWinnerA = winner === teamA;
    // UEFA Cup pre-1998 and Libertadores pre-2019 had two-legged finals; all modern European & cup finals are single-leg neutral matches
    const isTwoLegged =
      sName !== "F" ||
      (compTier === "UEL" && year < 1998) ||
      (compTier === "LIBERTADORES" && year < 2019);

    if (!isTwoLegged) {
      // Single-leg Final
      const roll = seededRandom();
      let hScore = 1;
      let aScore = 0;
      let homePens: number | undefined;
      let awayPens: number | undefined;
      let decidedBy: "FT" | "AET" | "PENS" = "FT";

      if (roll < 0.28) {
        hScore = isWinnerA ? 1 : 0;
        aScore = isWinnerA ? 0 : 1;
      } else if (roll < 0.54) {
        hScore = isWinnerA ? 2 : 1;
        aScore = isWinnerA ? 1 : 2;
      } else if (roll < 0.72) {
        hScore = isWinnerA ? 2 : 0;
        aScore = isWinnerA ? 0 : 2;
      } else if (roll < 0.84) {
        hScore = isWinnerA ? 3 : 1;
        aScore = isWinnerA ? 1 : 3;
      } else if (roll < 0.91) {
        hScore = isWinnerA ? 2 : 1;
        aScore = isWinnerA ? 1 : 2;
        decidedBy = "AET";
      } else {
        const d = seededGetRandomInt(0, 2);
        hScore = d;
        aScore = d;
        const winPens = seededGetRandomInt(4, 5);
        const losePens = winPens === 4 ? seededGetRandomInt(2, 3) : seededGetRandomInt(3, 4);
        homePens = isWinnerA ? winPens : losePens;
        awayPens = isWinnerA ? losePens : winPens;
        decidedBy = "PENS";
      }

      return {
        home: teamA,
        away: teamB,
        homeScore: hScore,
        awayScore: aScore,
        homePens,
        awayPens,
        isTwoLegged: false,
        decidedBy,
        winner,
        isPlayerMatch,
      };
    }

    // Two-legged tie: simulate Leg 1 & Leg 2 cleanly so agg === leg1 + leg2 mathematically!
    const tieRoll = seededRandom();
    let leg1Home = 1;
    let leg1Away = 1;
    let leg2Home = 1;
    let leg2Away = 0;
    let homePens: number | undefined;
    let awayPens: number | undefined;
    let decidedBy: "AGG" | "AET" | "PENS" = "AGG";

    if (tieRoll < 0.30) {
      // Narrow 1-goal aggregate win (e.g. 1-1 & 2-1 -> agg 3-2)
      leg1Home = 1;
      leg1Away = 1;
      leg2Home = isWinnerA ? 2 : 1;
      leg2Away = isWinnerA ? 1 : 2;
    } else if (tieRoll < 0.56) {
      // Clean aggregate triumph (e.g. 2-0 & 1-1 -> agg 3-1)
      leg1Home = isWinnerA ? 2 : 0;
      leg1Away = isWinnerA ? 0 : 2;
      leg2Home = 1;
      leg2Away = 1;
    } else if (tieRoll < 0.76) {
      // Away win + home win comeback (e.g. 1-2 & 3-1 -> agg 4-3)
      leg1Home = isWinnerA ? 1 : 2;
      leg1Away = isWinnerA ? 2 : 1;
      leg2Home = isWinnerA ? 3 : 1;
      leg2Away = isWinnerA ? 1 : 3;
    } else if (tieRoll < 0.89) {
      // Extra time 2nd-leg decider (1-1 & 2-1 AET -> agg 3-2)
      leg1Home = seededGetRandomInt(0, 1);
      leg1Away = leg1Home;
      leg2Home = isWinnerA ? 2 : 1;
      leg2Away = isWinnerA ? 1 : 2;
      decidedBy = "AET";
    } else {
      // Level aggregate after 210 mins -> Penalty shootout!
      leg1Home = isWinnerA ? 1 : 0;
      leg1Away = isWinnerA ? 0 : 1;
      leg2Home = isWinnerA ? 0 : 1;
      leg2Away = isWinnerA ? 1 : 0;
      const winPens = seededGetRandomInt(4, 5);
      const losePens = winPens === 4 ? seededGetRandomInt(2, 3) : seededGetRandomInt(3, 4);
      homePens = isWinnerA ? winPens : losePens;
      awayPens = isWinnerA ? losePens : winPens;
      decidedBy = "PENS";
    }

    const aggH = leg1Home + leg2Home;
    const aggA = leg1Away + leg2Away;

    return {
      home: teamA,
      away: teamB,
      homeScore: leg2Home,
      awayScore: leg2Away,
      aggregateHome: aggH,
      aggregateAway: aggA,
      isTwoLegged: true,
      leg1Home,
      leg1Away,
      leg2Home,
      leg2Away,
      homePens,
      awayPens,
      decidedBy,
      winner,
      isPlayerMatch,
    };
  };

  if (format === "EUROPEAN_CUP") {
    const knockoutBrackets: Record<string, KnockoutMatch[]> = {};
    const koParticipants = [...uclTeams].slice(0, 32).map((c) => canonicalizeClubName(c.name));
    while (koParticipants.length < 32) {
      koParticipants.push(`Continental Champion ${koParticipants.length + 1}`);
    }
    const stages = ["R32", "R16", "QF", "SF", "F"];
    let currentParticipants = [...koParticipants];

    const rep = playerEraClubObj.reputation || 80;
    const exitRoll = seededRandom();
    const nonWinMaxStage =
      rep >= 91
        ? exitRoll < 0.14 ? 0 : exitRoll < 0.35 ? 1 : exitRoll < 0.65 ? 2 : exitRoll < 0.86 ? 3 : 4
        : rep >= 85
          ? exitRoll < 0.25 ? 0 : exitRoll < 0.55 ? 1 : exitRoll < 0.82 ? 2 : exitRoll < 0.94 ? 3 : 4
          : exitRoll < 0.45 ? 0 : exitRoll < 0.78 ? 1 : exitRoll < 0.93 ? 2 : 3;
    const koMaxStage = playerWonUcl ? 5 : nonWinMaxStage;

    let playerExitedAt: number | null = null;
    for (let sIdx = 0; sIdx < stages.length; sIdx++) {
      const sName = stages[sIdx];
      const matches: KnockoutMatch[] = [];
      const next: string[] = [];

      for (let i = 0; i < currentParticipants.length; i += 2) {
        const teamA = currentParticipants[i];
        const teamB = currentParticipants[i + 1] || "European Champion FC";
        const isPlayerMatch = isSameClub(teamA, playerCanon) || isSameClub(teamB, playerCanon);
        const forceWin = isPlayerMatch && sIdx < koMaxStage;
        const forceLoss = isPlayerMatch && sIdx >= koMaxStage;

        const match = simulateKnockout(teamA, teamB, isPlayerMatch, forceWin, forceLoss, sName);
        if (isPlayerMatch && !isSameClub(match.winner, playerCanon)) {
          playerExitedAt = sIdx;
        }
        matches.push(match);
        next.push(match.winner);
      }

      knockoutBrackets[sName] = matches;
      currentParticipants = next;
    }

    const koStageLabels = ["First Round (R32)", "Round of 16", "Quarter-Finals", "Semi-Finals", "Final Runner-Up"];
    const koResolvedLabel = !isPlayerInUcl
      ? "Did Not Qualify"
      : playerWonUcl
        ? `${compName} Champions 🏆`
        : koStageLabels[Math.min(koStageLabels.length - 1, playerExitedAt ?? koMaxStage)];

    return {
      name: compName,
      shortName,
      tier: compTier,
      themeColor,
      format: "EUROPEAN_CUP",
      year,
      knockoutBrackets,
      currentStage: "FINISHED",
      isPlayerInUcl,
      isPlayerAlive: playerWonUcl,
      playerReachedStage: koResolvedLabel,
      winner: playerWonUcl ? playerCanon : currentParticipants[0] || defaultTierWinner,
    };
  } else if (isModernSwiss) {
    // Authentic 36-Team Swiss League Phase + Knockout Play-offs (9–24) + R16/QF/SF/F
    const swissOrder = [...uclTeams].sort((a, b) => {
      const aBoost = isPlayerInUcl && isSameClub(a.name, playerCanon) && playerWonUcl ? 7.5 : 0;
      const bBoost = isPlayerInUcl && isSameClub(b.name, playerCanon) && playerWonUcl ? 7.5 : 0;
      const aPerf = (clubFormMap.get(a.name) || 80) + aBoost + (seededRandom() - 0.5) * 7.5;
      const bPerf = (clubFormMap.get(b.name) || 80) + bBoost + (seededRandom() - 0.5) * 7.5;
      return bPerf - aPerf;
    });

    // If player won the trophy, ensure they finished top 24 in League Phase so they enter knockouts naturally
    if (isPlayerInUcl && playerWonUcl) {
      const curIdx = swissOrder.findIndex((c) => isSameClub(c.name, playerCanon));
      if (curIdx > 15) {
        const [pClub] = swissOrder.splice(curIdx, 1);
        swissOrder.splice(seededGetRandomInt(0, 7), 0, pClub);
      }
    }

    const swissTable: UCLSwissStanding[] = swissOrder.map((c, idx) => {
      const isPlayer = isSameClub(c.name, playerCanon);
      const ovr = clubBaseOvrMap.get(c.name) || (c.reputation ? Math.round(c.reputation * 0.9) : 82);
      const rank = idx + 1;

      const rankFrac = 1 - (rank - 1) / 35;
      const targetPts = Math.round(3 + rankFrac * 17 + seededGetRandomInt(-1, 1));
      const drawBias = Math.max(0, 1 - Math.abs(rankFrac - 0.45) * 1.5);
      const desiredD = Math.max(0, Math.min(3, Math.round(1.1 + drawBias * 1.4 + seededGetRandomInt(-1, 1))));
      const safePts = Math.max(0, Math.min(24, targetPts));
      const maxD = Math.min(8, safePts, Math.floor((24 - safePts) / 2));
      let drawn = Math.min(maxD, desiredD);
      const rem = (drawn - (safePts % 3) + 30) % 3;
      if (rem !== 0) {
        if (drawn + (3 - rem) <= maxD) drawn += 3 - rem;
        else if (drawn - rem >= 0) drawn -= rem;
      }
      const won = Math.min(8, Math.max(0, Math.floor((safePts - drawn) / 3)));
      const lost = Math.max(0, 8 - won - drawn);
      const exactPts = won * 3 + drawn;

      const gf = Math.max(won, Math.round(won * 2.05 + drawn * 1.05 + lost * 0.55 + seededGetRandomInt(0, 3)));
      const ga = Math.max(lost, Math.round(lost * 2.05 + drawn * 1.05 + won * 0.55 + seededGetRandomInt(0, 3)));

      return {
        rank,
        name: canonicalizeClubName(c.name),
        played: 8,
        won,
        drawn,
        lost,
        gf,
        ga,
        gd: gf - ga,
        points: exactPts,
        ovr,
        isPlayerTeam: isPlayer,
      };
    });

    // Balance Swiss table W===L and GF===GA
    {
      let sDelta = swissTable.reduce((s, r) => s + (r.won - r.lost), 0);
      let sGuard = 0;
      while (sDelta !== 0 && sGuard++ < 80) {
        if (sDelta < 0) {
          const p = swissTable.find((r) => r.won >= 1 && r.lost >= 2 && r.drawn + 3 <= 8);
          if (!p) break;
          p.won -= 1; p.lost -= 2; p.drawn += 3;
        } else {
          const p = [...swissTable].sort((a, b) => b.drawn - a.drawn).find((r) => r.drawn >= 3);
          if (!p) break;
          p.won += 1; p.lost += 2; p.drawn -= 3;
        }
        sDelta = swissTable.reduce((s, r) => s + (r.won - r.lost), 0);
      }
      let gDiff = swissTable.reduce((s, r) => s + (r.gf - r.ga), 0);
      let gGuard = 0;
      while (gDiff !== 0 && gGuard++ < 200) {
        if (gDiff > 0) {
          const p = [...swissTable].sort((a, b) => b.lost - a.lost)[0];
          if (!p) break;
          p.ga += 1; p.gd = p.gf - p.ga; gDiff -= 1;
        } else {
          const p = [...swissTable].sort((a, b) => b.won - a.won)[0];
          if (!p) break;
          p.gf += 1; p.gd = p.gf - p.ga; gDiff += 1;
        }
      }
    }

    swissTable.sort((a, b) => b.points - a.points || b.gd - a.gd || b.gf - a.gf);
    swissTable.forEach((t, i) => (t.rank = i + 1));

    const playerSwissRow = swissTable.find((t) => t.isPlayerTeam);
    const knockoutBrackets: Record<string, KnockoutMatch[]> = {};

    const top8Seeds = swissTable.slice(0, 8).map((t) => t.name);
    const playoffSeeded = swissTable.slice(8, 16).map((t) => t.name);
    const playoffUnseeded = swissTable.slice(16, 24).map((t) => t.name).sort(() => 0.5 - seededRandom());

    const rep = playerEraClubObj.reputation || 82;
    const koRoll = seededRandom();
    const targetDepth: number = playerWonUcl
      ? 5
      : rep >= 90
        ? koRoll < 0.12 ? 0 : koRoll < 0.32 ? 1 : koRoll < 0.58 ? 2 : koRoll < 0.84 ? 3 : 4
        : rep >= 84
          ? koRoll < 0.24 ? 0 : koRoll < 0.48 ? 1 : koRoll < 0.74 ? 2 : koRoll < 0.92 ? 3 : 4
          : koRoll < 0.38 ? 0 : koRoll < 0.68 ? 1 : koRoll < 0.90 ? 2 : 3;

    // 1. Knockout Play-offs (Ranks 9-16 vs 17-24)
    const playoffMatches: KnockoutMatch[] = [];
    const playoffWinners: string[] = [];
    let playerExitedRound: string | null = null;
    if (isPlayerInUcl && playerSwissRow && playerSwissRow.rank > 24) {
      playerExitedRound = "League Phase (Eliminated)";
    }

    for (let i = 0; i < 8; i++) {
      const teamA = playoffSeeded[i] || `Seeded Club ${i + 1}`;
      const teamB = playoffUnseeded[i] || `Unseeded Club ${i + 1}`;
      const isPlayerMatch = isSameClub(teamA, playerCanon) || isSameClub(teamB, playerCanon);
      const forceWin = isPlayerMatch && (playerWonUcl || targetDepth >= 1);
      const forceLoss = isPlayerMatch && !playerWonUcl && targetDepth === 0;
      const match = simulateKnockout(teamA, teamB, isPlayerMatch, forceWin, forceLoss, "PLAYOFFS");
      if (isPlayerMatch && !isSameClub(match.winner, playerCanon)) {
        playerExitedRound = "Knockout Play-offs";
      }
      playoffMatches.push(match);
      playoffWinners.push(match.winner);
    }
    knockoutBrackets["PLAYOFFS"] = playoffMatches;

    // 2. Round of 16 -> QF -> SF -> Final
    const shuffledPlayoffWinners = [...playoffWinners].sort(() => 0.5 - seededRandom());
    let currentParticipants: string[] = [];
    for (let i = 0; i < 8; i++) {
      currentParticipants.push(top8Seeds[i], shuffledPlayoffWinners[i] || playoffWinners[i]);
    }

    const stages = ["R16", "QF", "SF", "F"];
    const roundTitles = ["Round of 16", "Quarter-Finals", "Semi-Finals", "Final Runner-Up"];
    for (let sIdx = 0; sIdx < stages.length; sIdx++) {
      const sName = stages[sIdx];
      const depthIdx = sIdx + 1;
      const matches: KnockoutMatch[] = [];
      const next: string[] = [];

      for (let i = 0; i < currentParticipants.length; i += 2) {
        const teamA = currentParticipants[i];
        const teamB = currentParticipants[i + 1] || "Regional Giant FC";
        const isPlayerMatch = isSameClub(teamA, playerCanon) || isSameClub(teamB, playerCanon);
        const forceWin = isPlayerMatch && depthIdx < targetDepth;
        const forceLoss = isPlayerMatch && depthIdx >= targetDepth;

        const match = simulateKnockout(teamA, teamB, isPlayerMatch, forceWin, forceLoss, sName);
        if (isPlayerMatch && !isSameClub(match.winner, playerCanon)) {
          playerExitedRound = roundTitles[sIdx];
        }
        matches.push(match);
        next.push(match.winner);
      }

      knockoutBrackets[sName] = matches;
      currentParticipants = next;
    }

    const resolvedSwissLabel = !isPlayerInUcl
      ? "Did Not Qualify"
      : playerWonUcl
        ? `${compName} Champions 🏆`
        : (playerExitedRound || "Round of 16");

    return {
      name: compName,
      shortName,
      tier: compTier,
      themeColor,
      format: "SWISS_36",
      year,
      swissTable,
      knockoutBrackets,
      currentStage: "FINISHED",
      isPlayerInUcl,
      isPlayerAlive: playerWonUcl,
      playerReachedStage: resolvedSwissLabel,
      winner: playerWonUcl ? playerCanon : currentParticipants[0] || defaultTierWinner,
    };
  } else {
    // Classic 32-Team Group Stage (8 groups of 4, 6 matches per club) with honest group outcomes (NO forced #1!)
    const sortedByForm = [...uclTeams].sort((a, b) => (clubFormMap.get(b.name) || 80) - (clubFormMap.get(a.name) || 80));
    const pot1 = sortedByForm.slice(0, 8).sort(() => 0.5 - seededRandom());
    const pot2 = sortedByForm.slice(8, 16).sort(() => 0.5 - seededRandom());
    const pot3 = sortedByForm.slice(16, 24).sort(() => 0.5 - seededRandom());
    const pot4 = sortedByForm.slice(24, 32).sort(() => 0.5 - seededRandom());

    const groups: UCLGroupStanding[] = [];
    const groupLetters = ["A", "B", "C", "D", "E", "F", "G", "H"];

    for (let g = 0; g < 8; g++) {
      const gLetter = groupLetters[g];
      const gTeams = [pot1[g], pot2[g], pot3[g], pot4[g]].filter(Boolean);

      const rankedGroupTeams = [...gTeams].sort((a, b) => {
        const aChampionBoost = isPlayerInUcl && playerWonUcl && isSameClub(a.name, playerCanon) ? 9.5 : 0;
        const bChampionBoost = isPlayerInUcl && playerWonUcl && isSameClub(b.name, playerCanon) ? 9.5 : 0;
        const aRoll = (clubFormMap.get(a.name) || 80) + aChampionBoost + (seededRandom() - 0.5) * 7.5;
        const bRoll = (clubFormMap.get(b.name) || 80) + bChampionBoost + (seededRandom() - 0.5) * 7.5;
        return bRoll - aRoll;
      });

      const groupStandings: LeagueTeamStanding[] = rankedGroupTeams.map((c, idx) => {
        const isPlayer = isSameClub(c.name, playerCanon);
        const targetPts =
          idx === 0
            ? seededGetRandomInt(12, 16)
            : idx === 1
            ? seededGetRandomInt(9, 12)
            : idx === 2
            ? seededGetRandomInt(4, 8)
            : seededGetRandomInt(1, 4);
        const safePts = Math.max(0, Math.min(18, targetPts));
        const maxD = Math.min(6, safePts, Math.floor((18 - safePts) / 2));
        let drawn = Math.min(maxD, idx === 1 || idx === 2 ? seededGetRandomInt(1, 2) : seededGetRandomInt(0, 2));
        const rem = (drawn - (safePts % 3) + 30) % 3;
        if (rem !== 0) {
          if (drawn + (3 - rem) <= maxD) drawn += 3 - rem;
          else if (drawn - rem >= 0) drawn -= rem;
        }
        const won = Math.min(6, Math.max(0, Math.floor((safePts - drawn) / 3)));
        const lost = Math.max(0, 6 - won - drawn);
        const exactPts = won * 3 + drawn;

        const gf = Math.max(won, Math.round(won * 2.0 + drawn * 1.05 + lost * 0.5 + seededGetRandomInt(0, 3)));
        const ga = Math.max(lost, Math.round(lost * 2.0 + drawn * 1.05 + won * 0.5 + seededGetRandomInt(0, 3)));

        return {
          rank: idx + 1,
          name: canonicalizeClubName(c.name),
          played: 6,
          won,
          drawn,
          lost,
          gf,
          ga,
          gd: gf - ga,
          points: exactPts,
          ovr: clubBaseOvrMap.get(c.name) || (c.reputation ? Math.round(c.reputation * 0.9) : 82),
          isPlayerTeam: isPlayer,
        };
      });

      // Enforce exact 4-team group W===L and GF===GA balance
      {
        let sDelta = groupStandings.reduce((s, r) => s + (r.won - r.lost), 0);
        let sGuard = 0;
        while (sDelta !== 0 && sGuard++ < 24) {
          if (sDelta < 0) {
            const p = groupStandings.find((r) => r.won >= 1 && r.lost >= 2 && r.drawn + 3 <= 6);
            if (!p) break;
            p.won -= 1; p.lost -= 2; p.drawn += 3;
          } else {
            const p = [...groupStandings].sort((a, b) => b.drawn - a.drawn).find((r) => r.drawn >= 3);
            if (!p) break;
            p.won += 1; p.lost += 2; p.drawn -= 3;
          }
          sDelta = groupStandings.reduce((s, r) => s + (r.won - r.lost), 0);
        }
        let gDiff = groupStandings.reduce((s, r) => s + (r.gf - r.ga), 0);
        let gGuard = 0;
        while (gDiff !== 0 && gGuard++ < 60) {
          if (gDiff > 0) {
            const p = [...groupStandings].sort((a, b) => b.lost - a.lost)[0];
            if (!p) break;
            p.ga += 1; p.gd = p.gf - p.ga; gDiff -= 1;
          } else {
            const p = [...groupStandings].sort((a, b) => b.won - a.won)[0];
            if (!p) break;
            p.gf += 1; p.gd = p.gf - p.ga; gDiff += 1;
          }
        }
      }

      groupStandings.sort((a, b) => b.points - a.points || b.gd - a.gd || b.gf - a.gf);
      groupStandings.forEach((t, i) => (t.rank = i + 1));

      groups.push({ groupName: `Group ${gLetter}`, teams: groupStandings });
    }

    const playerGroup = groups.find((g) => g.teams.some((t) => t.isPlayerTeam));
    const playerGroupRank = playerGroup?.teams.find((t) => t.isPlayerTeam)?.rank ?? 99;
    let playerExitedLabel: string | null = null;
    if (isPlayerInUcl && playerGroupRank > 2 && !playerWonUcl) {
      playerExitedLabel = playerGroupRank === 3 ? "Group Stage (3rd Place)" : "Group Stage (4th Place)";
    }

    const knockoutBrackets: Record<string, KnockoutMatch[]> = {};
    const stages = ["R16", "QF", "SF", "F"];
    const roundTitles = ["Round of 16", "Quarter-Finals", "Semi-Finals", "Final Runner-Up"];

    const groupWinners = groups.map((g) => g.teams[0]?.name).filter(Boolean);
    const groupRunnersUp = groups.map((g) => g.teams[1]?.name).filter(Boolean).sort(() => 0.5 - seededRandom());
    const top16Names: string[] = [];
    for (let i = 0; i < 8; i++) {
      if (groupWinners[i]) top16Names.push(groupWinners[i]);
      if (groupRunnersUp[i]) top16Names.push(groupRunnersUp[i]);
    }
    if (isPlayerInUcl && playerWonUcl && !top16Names.some((n) => isSameClub(n, playerCanon))) {
      top16Names[top16Names.length - 1] = playerCanon;
    }

    const rep = playerEraClubObj.reputation || 82;
    const koRoll = seededRandom();
    const maxStage = playerWonUcl
      ? 4
      : rep >= 90
        ? koRoll < 0.25 ? 0 : koRoll < 0.58 ? 1 : koRoll < 0.84 ? 2 : 3
        : rep >= 84
          ? koRoll < 0.38 ? 0 : koRoll < 0.72 ? 1 : koRoll < 0.92 ? 2 : 3
          : koRoll < 0.55 ? 0 : koRoll < 0.85 ? 1 : 2;

    let currentParticipants = [...top16Names];

    for (let sIdx = 0; sIdx < stages.length; sIdx++) {
      const sName = stages[sIdx];
      const matches: KnockoutMatch[] = [];
      const next: string[] = [];

      for (let i = 0; i < currentParticipants.length; i += 2) {
        const teamA = currentParticipants[i];
        const teamB = currentParticipants[i + 1] || "Regional Power FC";
        const isPlayerMatch = isSameClub(teamA, playerCanon) || isSameClub(teamB, playerCanon);
        const forceWin = isPlayerMatch && sIdx < maxStage;
        const forceLoss = isPlayerMatch && sIdx >= maxStage;

        const match = simulateKnockout(teamA, teamB, isPlayerMatch, forceWin, forceLoss, sName);
        if (isPlayerMatch && !isSameClub(match.winner, playerCanon)) {
          playerExitedLabel = roundTitles[sIdx];
        }
        matches.push(match);
        next.push(match.winner);
      }

      knockoutBrackets[sName] = matches;
      currentParticipants = next;
    }

    const resolvedGroupLabel = !isPlayerInUcl
      ? "Did Not Qualify"
      : playerWonUcl
        ? `${compName} Champions 🏆`
        : (playerExitedLabel || "Round of 16");

    return {
      name: compName,
      shortName,
      tier: compTier,
      themeColor,
      format: "GROUPS_32",
      year,
      groups,
      knockoutBrackets,
      currentStage: "FINISHED",
      isPlayerInUcl,
      isPlayerAlive: playerWonUcl,
      playerReachedStage: resolvedGroupLabel,
      winner: playerWonUcl ? playerCanon : currentParticipants[0] || groupWinners[0] || defaultTierWinner,
    };
  }
}

// Generate the complete 5-part Seasonal Structure
export function generateFullSeasonStageData(
  playerClub: Club,
  year: number,
  season: SeasonResult,
  options?: {
    isFirstHalf?: boolean;
    skipWorldMutation?: boolean;
    firstHalfTable?: LeagueTeamStanding[];
    fixedLeagueTable?: LeagueTeamStanding[];
  }
): SeasonStageData {
  const isFirstHalf = Boolean(options?.isFirstHalf);
  setSeed(`${playerClub.name}_${year}_${season.leagueFinish || 1}`);
  let cleanClub = { ...playerClub };
  if (cleanClub.name && cleanClub.name.includes(" & ")) {
    cleanClub.name = cleanClub.name.split(" & ")[0].trim();
  } else if (cleanClub.name && cleanClub.name.includes(" / ")) {
    cleanClub.name = cleanClub.name.split(" / ")[0].trim();
  }

  const scheduleProfile = getLeagueScheduleProfile(cleanClub.league, year);
  const expectedDomesticCup = getCupNameForLeague(cleanClub.league, year).toLowerCase();
  const expectedLeagueCup = (getLeagueCupNameForLeague(cleanClub.league, year) || "").toLowerCase();
  const expectedSuperCup = (getSuperCupNameForLeague(cleanClub.league, year) || "").toLowerCase();

  const wonLeagueTitle =
    season.trophies?.some(
      (t) =>
        (/title/i.test(t) ||
          t.toLowerCase() === (cleanClub.league || "").toLowerCase() ||
          /premier league|la liga|serie a|bundesliga|ligue 1|eredivisie|primeira liga|brasileirão|primera división/i.test(t)) &&
        !/cup|super|copa|champions|europa|conference|shield|trophée|supercoppa|supercopa|supertaça|mtn 8/i.test(t)
    ) || false;

  const wonCup =
    season.trophies?.some((t) => {
      const tl = t.toLowerCase();
      if (expectedLeagueCup && tl === expectedLeagueCup) return false;
      if (expectedSuperCup && tl === expectedSuperCup) return false;
      if (tl === expectedDomesticCup) return true;
      return (
        /cup|copa|pokal|coupe|taça|beker/i.test(t) &&
        !/super|world|intercontinental|champions|europa|conference|libertadores|sudamericana|leagues cup|league cup|carabao|carling|milk|littlewoods|rumbelows|coca-cola|worthington|capital one|coupe de la ligue|ligapokal|copa de la liga|taça da liga|shield|trophée|campeón|campeones/i.test(
          t
        )
      );
    }) || false;

  const wonTopContinental =
    season.trophies?.some(
      (t) =>
        /champions league|european cup|european champion clubs|libertadores|\bucl\b|concacaf champions|afc champions|asian club|african cup of champions|caf champions/i.test(
          t
        ) && !/two/i.test(t)
    ) || false;

  const wonSecondaryContinental =
    season.trophies?.some((t) =>
      /europa league|uefa cup|fairs cup|cup winners|sudamericana|afc cup|champions league two|caf cup|caf confederation|leagues cup/i.test(
        t
      )
    ) || false;

  const wonTertiaryContinental =
    season.trophies?.some((t) =>
      /conference league|supercopa libertadores|copa mercosur/i.test(t)
    ) || false;

  const wonAnyContinental = wonTopContinental || wonSecondaryContinental || wonTertiaryContinental;
  const region = getRegionForLeague(cleanClub.league);
  const forcedTier: UCLState["tier"] | undefined =
    wonTopContinental
      ? region === "SOUTH_AMERICA"
        ? "LIBERTADORES"
        : region === "ASIA"
        ? "ACL"
        : region === "AFRICA"
        ? "CAF"
        : region === "NORTH_AMERICA"
        ? "CONCACAF"
        : "UCL"
      : wonSecondaryContinental
        ? region === "SOUTH_AMERICA"
          ? "SUDAMERICANA"
          : region === "ASIA"
          ? "ACL_TWO"
          : region === "AFRICA"
          ? "CAF_CONFED"
          : region === "NORTH_AMERICA"
          ? "LEAGUES_CUP"
          : "UEL"
        : wonTertiaryContinental
          ? "UECL"
          : undefined;

  const resolvedLeagueFinish = wonLeagueTitle
    ? 1
    : season.leagueFinish
      ? season.leagueFinish
      : wonTertiaryContinental
        ? 6
        : wonSecondaryContinental
          ? 5
          : 3;

  const totalG = season.goals || 0;
  const totalA = season.assists || 0;
  const totalM = season.matches || 0;

  const leagueTable = generateLeagueSeason(cleanClub, year, resolvedLeagueFinish, {
    isFirstHalf,
    skipWorldMutation: options?.skipWorldMutation,
    firstHalfTable: options?.firstHalfTable,
    fixedLeagueTable: options?.fixedLeagueTable,
  });
  const domesticCup = generateDomesticCup(cleanClub, cleanClub.league, year, wonCup);
  const ucl = generateUCLSeason(
    cleanClub,
    year,
    wonAnyContinental,
    resolvedLeagueFinish,
    totalG + totalA,
    wonCup,
    forcedTier
  );

  // When simulating 1st half only, totalG/A/M only cover stages 1 & 2, so allocate 100% of those stats
  // across stages 1 & 2 and mark stages 3-5 as scheduled upcoming fixtures.
  const firstHalfWeights = [0.48, 0.52, 0, 0, 0];
  const partWeights = isFirstHalf ? firstHalfWeights : scheduleProfile.stageWeights;
  const parts: SeasonStagePart[] = [];

  let accumG = 0;
  let accumA = 0;
  let accumM = 0;

  const stageTitles = scheduleProfile.stageMeta.map((m, idx) => {
    let title = m.title;
    if (idx === 0 && ucl.isPlayerInUcl) {
      title = `${m.title} & ${ucl.shortName}`;
    } else if (idx === 1 && domesticCup.isPlayerInCup !== false) {
      title = `${m.title} & Cup`;
    } else if (idx === 2 && ucl.isPlayerInUcl) {
      title = `${m.title} & ${ucl.shortName}`;
    }
    return { title, period: `${m.period} · Part ${idx + 1}` };
  });

  const totalLeagueMatches = scheduleProfile.totalLeagueMatches;

  const matchCommentaries = [
    "Delivered a stunning curling strike from outside the penalty area.",
    "Engineered a pinpoint defense-splitting pass for the winning assist.",
    "Masterclass positional discipline, dictating tempo across the pitch.",
    "Clutch stoppage-time finish under immense stadium pressure.",
    "Explosive pace on the counter-attack, beating the full-back with ease.",
    "Dominant physical display in midfield, breaking up key opposition attacks.",
    "Silky close-control dribble inside the box leading directly to a goal.",
    "Executed a picture-perfect dead-ball delivery onto the striker's head.",
    "Commanded the pitch with relentless high-pressing and tactical awareness.",
    "Cool penalty conversion sending the opposing goalkeeper the wrong way."
  ];

  const playerCanonLower = canonicalizeClubName(cleanClub.name || "").toLowerCase();
  const isSameClubCanon = (n: string) => canonicalizeClubName(n || "").toLowerCase() === playerCanonLower;

  // Pre-collect actual cup & continental player knockout ties mapped to this league's calendar stages
  const cupPlayerRoundsByStage = new Map<number, { round: string; match: KnockoutMatch }>();
  const cupRoundToStageIdx = scheduleProfile.cupRoundToStageIdx;
  (["R16", "QF", "SF", "F"] as const).forEach((r) => {
    const found = (domesticCup.bracket[r] || []).find((m) => m.isPlayerMatch);
    if (found) {
      cupPlayerRoundsByStage.set(cupRoundToStageIdx[r], { round: r, match: found });
    }
  });

  const uclPlayerRounds: Array<{ round: string; match: KnockoutMatch }> = (["R32", "PLAYOFFS", "R16", "QF", "SF", "F"] as const)
    .flatMap((r) => (ucl.knockoutBrackets?.[r] || []).filter((m) => m.isPlayerMatch).map((match) => ({ round: r, match })));
  const uclKoByStage = new Map<number, { round: string; match: KnockoutMatch }>();
  const koStageMap = scheduleProfile.continentalKoStageIdx;
  uclPlayerRounds.forEach((entry) => {
    const key = entry.round as keyof typeof koStageMap;
    const mappedIdx = koStageMap[key] ?? 3;
    if (entry.round === "R16" && uclKoByStage.has(mappedIdx)) {
      uclKoByStage.set(Math.min(4, mappedIdx + 1), entry);
    } else if (!uclKoByStage.has(mappedIdx) || entry.round === "F") {
      uclKoByStage.set(mappedIdx, entry);
    }
  });
  const sfEntry = uclPlayerRounds.find((e) => e.round === "SF");
  if (sfEntry && !uclKoByStage.has(4)) {
    uclKoByStage.set(4, sfEntry);
  }

  let accumSchedLg = 0;

  for (let i = 0; i < 5; i++) {
    const isUpcomingStage = isFirstHalf && i >= 2;
    const isLastActiveStage = isFirstHalf ? i === 1 : i === 4;

    const pG = isUpcomingStage
      ? 0
      : isLastActiveStage
      ? Math.max(0, totalG - accumG)
      : Math.round(totalG * partWeights[i]);
    const pA = isUpcomingStage
      ? 0
      : isLastActiveStage
      ? Math.max(0, totalA - accumA)
      : Math.round(totalA * partWeights[i]);
    const pM = isUpcomingStage
      ? 0
      : isLastActiveStage
      ? Math.max(totalM > 0 ? 1 : 0, totalM - accumM)
      : Math.max(totalM > 0 ? 1 : 0, Math.round(totalM * partWeights[i]));

    accumG += pG;
    accumA += pA;
    accumM += pM;

    const stageCupEntry = cupPlayerRoundsByStage.get(i);
    const stageUclKoEntry = uclKoByStage.get(i);

    let uclMatches = 0;
    if (ucl.isPlayerInUcl && !isUpcomingStage) {
      if (ucl.format === "EUROPEAN_CUP") {
        uclMatches = stageUclKoEntry ? (stageUclKoEntry.match.isTwoLegged ? 2 : 1) : 0;
      } else {
        if (i === 0) uclMatches = Math.min(3, Math.floor(pM * 0.25));
        else if (i === 1) uclMatches = Math.min(3, Math.floor(pM * 0.25));
        else if (i === 2) uclMatches = stageUclKoEntry ? 2 : Math.min(2, Math.floor(pM * 0.18));
        else if (i === 3) uclMatches = stageUclKoEntry ? 2 : 0;
        else if (i === 4) uclMatches = stageUclKoEntry ? (stageUclKoEntry.round === "F" ? 1 : 2) : 0;
      }
    }

    const cupMatches = !isUpcomingStage && stageCupEntry ? (stageCupEntry.match.isTwoLegged ? 2 : 1) : 0;

    // Scheduled league fixtures for this stage aligned with league's actual matchday calendar
    const schedLg = i === 4
      ? Math.max(1, totalLeagueMatches - accumSchedLg)
      : Math.max(1, Math.round(totalLeagueMatches * scheduleProfile.stageWeights[i]));
    const startMatchday = accumSchedLg + 1;
    const endMatchday = Math.min(totalLeagueMatches, accumSchedLg + schedLg);
    accumSchedLg += schedLg;

    const leagueMatches = isUpcomingStage ? schedLg : Math.max(1, Math.min(schedLg, pM - uclMatches - cupMatches));

    const topOpponents = leagueTable.slice(0, 10).map((t) => t.name).filter((n) => n !== playerClub.name);
    const opp1 = topOpponents[(i * 2) % Math.max(1, topOpponents.length)] || "Rival FC";
    const opp2 = topOpponents[(i * 2 + 1) % Math.max(1, topOpponents.length)] || "Derby FC";

    if (isUpcomingStage) {
      parts.push({
        partIndex: i + 1,
        title: stageTitles[i].title,
        period: stageTitles[i].period,
        leagueMatchesCount: schedLg,
        cupMatchesCount: stageCupEntry ? (stageCupEntry.match.isTwoLegged ? 2 : 1) : 0,
        uclMatchesCount: ucl.isPlayerInUcl && stageUclKoEntry ? 2 : 0,
        playerGoals: 0,
        playerAssists: 0,
        playerMatches: 0,
        isUpcoming: true,
        tickerLogs: [
          `[${stageTitles[i].period}] Scheduled for Second Half (MD ${startMatchday}–${endMatchday}).`,
        ],
        highlightMatches: [
          {
            competition: `League Matchday ${startMatchday}`,
            opponent: opp1,
            score: "vs",
            result: "DRAW",
            playerGoals: 0,
            playerAssists: 0,
            playerRating: 6.5,
            notes: `Scheduled in ${scheduleProfile.stageMeta[i].period}.`,
          },
        ],
      });
      continue;
    }

    let remainingG = pG;
    let remainingA = pA;

    const g1 = Math.min(remainingG, seededGetRandomInt(0, Math.min(2, remainingG + 1)));
    remainingG -= g1;
    const a1 = Math.min(remainingA, seededGetRandomInt(0, Math.min(1, remainingA + 1)));
    remainingA -= a1;

    const note1 = g1 > 0 || a1 > 0 ? seededSample(matchCommentaries) || "Decisive individual contribution in the final third." : "Maintained strong positional structure and possession control.";

    const highlights: SeasonStagePart["highlightMatches"] = [
      {
        competition: `League Matchday ${startMatchday}`,
        opponent: opp1,
        score: g1 > 0 ? `${seededGetRandomInt(2, 4)} - ${seededGetRandomInt(0, 1)}` : `${seededGetRandomInt(1, 2)} - ${seededGetRandomInt(1, 2)}`,
        result: g1 > 0 ? "WIN" : "DRAW",
        playerGoals: g1,
        playerAssists: a1,
        playerRating: Number((7.1 + g1 * 0.85 + a1 * 0.45 + (seededRandom() * 0.4)).toFixed(1)),
        notes: note1,
      },
    ];

    if (leagueMatches > 2) {
      const g2 = Math.min(remainingG, seededGetRandomInt(0, Math.min(2, remainingG + 1)));
      remainingG -= g2;
      const a2 = Math.min(remainingA, seededGetRandomInt(0, Math.min(1, remainingA + 1)));
      remainingA -= a2;

      const note2 = g2 > 0 || a2 > 0 ? seededSample(matchCommentaries) || "Clutch offensive impact breaking through defensive lines." : "Disciplined tactical presence thwarting opponent transitions.";

      highlights.push({
        competition: `League Matchday ${endMatchday}`,
        opponent: opp2,
        score: g2 > 0 ? `${seededGetRandomInt(2, 3)} - ${seededGetRandomInt(0, 1)}` : `${seededGetRandomInt(0, 1)} - ${seededGetRandomInt(0, 1)}`,
        result: g2 > 0 ? "WIN" : "DRAW",
        playerGoals: g2,
        playerAssists: a2,
        playerRating: Number((6.9 + g2 * 0.85 + a2 * 0.45 + (seededRandom() * 0.4)).toFixed(1)),
        notes: note2,
      });
    }

    if (cupMatches > 0 && stageCupEntry) {
      const m = stageCupEntry.match;
      const gCup = Math.min(remainingG, seededGetRandomInt(0, Math.min(1, remainingG + 1)));
      remainingG -= gCup;
      const aCup = Math.min(remainingA, seededGetRandomInt(0, Math.min(1, remainingA + 1)));
      remainingA -= aCup;

      const playerIsHome = isSameClubCanon(m.home);
      const opponent = playerIsHome ? m.away : m.home;
      const pScore = m.isTwoLegged && m.aggregateHome != null && m.aggregateAway != null
        ? (playerIsHome ? m.aggregateHome : m.aggregateAway)
        : (playerIsHome ? m.homeScore : m.awayScore);
      const oScore = m.isTwoLegged && m.aggregateHome != null && m.aggregateAway != null
        ? (playerIsHome ? m.aggregateAway : m.aggregateHome)
        : (playerIsHome ? m.awayScore : m.homeScore);
      const didWin = isSameClubCanon(m.winner);
      const aggLabel = m.isTwoLegged ? " (Agg)" : "";
      const penText =
        m.decidedBy === "PENS" && m.homePens != null && m.awayPens != null
          ? ` (${playerIsHome ? `${m.homePens}-${m.awayPens}` : `${m.awayPens}-${m.homePens}`} P)`
          : m.decidedBy === "AET"
            ? " (AET)"
            : "";

      const roundLabelMap: Record<string, string> = {
        R16: "Round of 16",
        QF: "Quarter-Final",
        SF: "Semi-Final",
        F: didWin ? "Final 🏆" : "Final",
      };

      highlights.push({
        competition: `${domesticCup.name} (${roundLabelMap[stageCupEntry.round] || stageCupEntry.round})`,
        opponent,
        score: `${pScore} - ${oScore}${aggLabel}${penText}`,
        result: didWin ? "WIN" : "LOSS",
        playerGoals: gCup,
        playerAssists: aCup,
        playerRating: Number(((didWin ? 7.2 : 6.6) + gCup * 0.8 + aCup * 0.4).toFixed(1)),
        notes: didWin
          ? `${domesticCup.name} knockout progression under high stakes.`
          : `Heartbreaking ${domesticCup.name} elimination in ${roundLabelMap[stageCupEntry.round] || stageCupEntry.round}.`,
      });
    }

    if (uclMatches > 0) {
      const gUcl = Math.min(remainingG, remainingG);
      remainingG -= gUcl;
      const aUcl = Math.min(remainingA, remainingA);
      remainingA -= aUcl;

      const koEntry = stageUclKoEntry;

      if (koEntry) {
        const m = koEntry.match;
        const playerIsHome = isSameClubCanon(m.home);
        const opponent = playerIsHome ? m.away : m.home;
        const pScore = playerIsHome ? m.homeScore : m.awayScore;
        const oScore = playerIsHome ? m.awayScore : m.homeScore;
        const aggStr =
          m.isTwoLegged && m.aggregateHome != null && m.aggregateAway != null
            ? ` (Agg ${playerIsHome ? `${m.aggregateHome}-${m.aggregateAway}` : `${m.aggregateAway}-${m.aggregateHome}`})`
            : "";
        const penStr =
          m.decidedBy === "PENS" && m.homePens != null && m.awayPens != null
            ? ` (${playerIsHome ? `${m.homePens}-${m.awayPens}` : `${m.awayPens}-${m.homePens}`} P)`
            : m.decidedBy === "AET"
              ? " (AET)"
              : "";
        const didWin = isSameClubCanon(m.winner);
        const koLabelMap: Record<string, string> = {
          R32: "First Round",
          PLAYOFFS: "Knockout Play-off",
          R16: "Round of 16",
          QF: "Quarter-Final",
          SF: "Semi-Final",
          F: didWin ? "Final 🏆" : "Final",
        };

        highlights.push({
          competition: `${ucl.shortName} (${koLabelMap[koEntry.round] || koEntry.round})`,
          opponent,
          score: `${pScore} - ${oScore}${aggStr}${penStr}`,
          result: didWin ? "WIN" : "LOSS",
          playerGoals: gUcl,
          playerAssists: aUcl,
          playerRating: Number(((didWin ? 7.4 : 6.7) + gUcl * 0.8 + aUcl * 0.4).toFixed(1)),
          notes: didWin
            ? `Advanced in ${ucl.shortName} knockout action against ${opponent}.`
            : `Knocked out of ${ucl.shortName} (${koLabelMap[koEntry.round] || koEntry.round}) by ${opponent}.`,
        });
      } else {
        let uclStageText = `${ucl.name} (League Phase)`;
        if (year < 2024 && ucl.name.includes("Champions League")) uclStageText = `${ucl.name} (Group Stage)`;

        const defaultOpponentsByRegion: Record<string, string[]> = {
          EUROPE: ["Real Madrid", "Bayern Munich", "PSG", "Inter Milan", "Barcelona", "Arsenal", "Man City"],
          SOUTH_AMERICA: ["Boca Juniors", "River Plate", "Flamengo", "Palmeiras", "São Paulo", "Fluminense"],
          NORTH_AMERICA: ["Inter Miami", "Club América", "LAFC", "Tigres UANL", "Seattle Sounders"],
          ASIA: ["Al Hilal", "Al Nassr", "Urawa Red Diamonds", "Al Ittihad", "Jeonbuk Hyundai"],
          AFRICA: ["Al Ahly", "Zamalek", "Wydad Casablanca", "Mamelodi Sundowns", "Raja Casablanca"]
        };

        const playerRegion = getRegionForLeague(playerClub.league);
        const uclOpponent = seededSample(
          ucl.swissTable?.map((t) => t.name).filter((n) => !isSameClubCanon(n)) ||
          ucl.groups?.flatMap((g) => g.teams.map((t) => t.name)).filter((n) => !isSameClubCanon(n)) ||
          defaultOpponentsByRegion[playerRegion] ||
          ["Continental Giant FC"]
        ) || "Continental Powerhouse";

        const isDraw = gUcl === 0 && seededRandom() < 0.35;
        const isLoss = !wonAnyContinental && !isDraw && seededRandom() < 0.28;
        const res: "WIN" | "DRAW" | "LOSS" = isLoss ? "LOSS" : isDraw ? "DRAW" : "WIN";
        const sc = res === "WIN" ? `${seededGetRandomInt(2, 3)} - ${seededGetRandomInt(0, 1)}` : res === "DRAW" ? "1 - 1" : `1 - ${seededGetRandomInt(2, 3)}`;

        highlights.push({
          competition: uclStageText,
          opponent: uclOpponent,
          score: sc,
          result: res,
          playerGoals: gUcl,
          playerAssists: aUcl,
          playerRating: Number(((res === "WIN" ? 7.5 : res === "DRAW" ? 7.0 : 6.5) + gUcl * 0.8 + aUcl * 0.4).toFixed(1)),
          notes: `High voltage ${ucl.shortName} continental fixture under international scrutiny.`,
        });
      }
    }

    parts.push({
      partIndex: i + 1,
      title: stageTitles[i].title,
      period: stageTitles[i].period,
      leagueMatchesCount: leagueMatches,
      cupMatchesCount: cupMatches,
      uclMatchesCount: uclMatches,
      playerGoals: pG,
      playerAssists: pA,
      playerMatches: pM,
      isUpcoming: false,
      tickerLogs: [
        `[${stageTitles[i].period}] Stage ${i + 1} fixtures underway for ${playerClub.name}. (${leagueMatches} League, ${cupMatches} Cup, ${uclMatches} ${ucl.shortName})`,
        `Stage output: ${pM} Apps • ${pG} Goals • ${pA} Assists.`,
        `Current League Standing: #${leagueTable.find((t) => t.isPlayerTeam)?.rank || season.leagueFinish} in ${playerClub.league}`,
      ],
      highlightMatches: highlights,
    });
  }

  return {
    leagueName: cleanClub.league,
    scheduleCycle: scheduleProfile.cycle,
    pointsPerWin: scheduleProfile.pointsPerWin,
    totalLeagueMatches,
    isFirstHalfOnly: isFirstHalf,
    stageMeta: scheduleProfile.stageMeta,
    leagueTable,
    firstHalfLeagueTable: options?.firstHalfTable,
    domesticCup,
    ucl,
    parts,
  };
}
