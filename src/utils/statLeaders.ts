import { SeasonResult } from "../types";
import { getTopScorerAwardName } from "./leagueBroadcastThemes";

export interface StatLeaderSignal {
  id: "goals" | "assists" | "ga" | "rating" | "cleansheets";
  label: string;
  shortLabel: string;
  valueText: string;
  tone: "gold" | "sky" | "emerald" | "purple" | "amber";
  rank: number;
  detail: string;
}

export interface LeaderboardEntry {
  rank: number;
  name: string;
  club: string;
  value: number;
  valueFormatted: string;
  isPlayer: boolean;
}

export interface SeasonStatLeaderboards {
  goals: LeaderboardEntry[];
  assists: LeaderboardEntry[];
  ga: LeaderboardEntry[];
  rating: LeaderboardEntry[];
  cleanSheets: LeaderboardEntry[];
  activeSignals: StatLeaderSignal[];
}

const RIVAL_NAMES_BY_REGION: Record<string, string[]> = {
  england: ["Harry Kane", "Cole Palmer", "Bukayo Saka", "Erling Haaland", "Ollie Watkins", "Mohamed Salah", "Bruno Fernandes", "Martin Ødegaard"],
  germany: ["Jamal Musiala", "Florian Wirtz", "Serhou Guirassy", "Harry Kane", "Joshua Kimmich", "Xavi Simons", "Omar Marmoush", "Loïs Openda"],
  spain: ["Kylian Mbappé", "Vinícius Júnior", "Robert Lewandowski", "Lamine Yamal", "Jude Bellingham", "Antoine Griezmann", "Raphinha", "Pedri"],
  italy: ["Lautaro Martínez", "Marcus Thuram", "Rafael Leão", "Mateo Retegui", "Nicolò Barella", "Christian Pulisic", "Khvicha Kvaratskhelia", "Dušan Vlahović"],
  france: ["Ousmane Dembélé", "Bradley Barcola", "Jonathan David", "Mason Greenwood", "Rayan Cherki", "Achraf Hakimi", "Alexandre Lacazette", "Vitinha"],
  default: ["Mateo Silva", "Lucas Fernández", "Marco Rossi", "Thomas Müller", "Diogo Costa", "Alexei Petrov", "Youssef Hakimi", "David Carter"],
};

const getRegionNames = (leagueName: string): string[] => {
  const l = (leagueName || "").toLowerCase();
  if (l.includes("premier") || l.includes("first division") || l.includes("championship")) return RIVAL_NAMES_BY_REGION.england;
  if (l.includes("bundesliga") || l.includes("oberliga")) return RIVAL_NAMES_BY_REGION.germany;
  if (l.includes("la liga") || l.includes("laliga") || l.includes("segunda")) return RIVAL_NAMES_BY_REGION.spain;
  if (l.includes("serie a") && !l.includes("brasil") && !l.includes("brazil")) return RIVAL_NAMES_BY_REGION.italy;
  if (l.includes("ligue 1") || l.includes("division 1")) return RIVAL_NAMES_BY_REGION.france;
  return RIVAL_NAMES_BY_REGION.default;
};

const seeded = (seed: number): number => {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
};

export function getSeasonStatLeaders(season?: SeasonResult | null): StatLeaderSignal[] {
  if (!season) return [];
  const signals: StatLeaderSignal[] = [];
  const awards = (season.individualAwards || []).map((a) => a.toLowerCase());
  const matches = season.matches ?? season.appearances ?? 0;
  const goals = season.goals || 0;
  const assists = season.assists || 0;
  const cs = season.cleanSheets || 0;
  const rating = season.averageRating || 0;
  const league = season.league || "";
  const year = season.year || 2025;
  const scorerAwardName = getTopScorerAwardName(league, year);

  const wonGoalsAward = awards.some((a) =>
    /golden boot|pichichi|capocannoniere|torjägerkanone|top scorer|buteur|artilheiro|topscorer|gol kralı|bola de prata/.test(a)
  );
  const wonAssistsAward = awards.some((a) => /playmaker|assist|creator/.test(a));
  const wonGloveAward = awards.some((a) => /golden glove|clean sheet|goalkeeper of the year|best keeper/.test(a));
  const wonPlayerAward = awards.some((a) => /ballon d'or|player of the year|player of the season|mvp|best player|the best/.test(a));

  if (wonGoalsAward || (matches >= 18 && goals >= 26)) {
    signals.push({
      id: "goals",
      label: `${scorerAwardName} Leader`,
      shortLabel: scorerAwardName,
      valueText: `${goals} G`,
      tone: "gold",
      rank: 1,
      detail: `Leading goalscorer in ${league || "the league"}`,
    });
  }
  if (wonAssistsAward || (matches >= 18 && assists >= 15)) {
    signals.push({
      id: "assists",
      label: "Assists Leader",
      shortLabel: "Playmaker #1",
      valueText: `${assists} A`,
      tone: "sky",
      rank: 1,
      detail: `Top assist provider in ${league || "the league"}`,
    });
  }
  if (matches >= 18 && goals + assists >= 34) {
    signals.push({
      id: "ga",
      label: "G+A Leader",
      shortLabel: "G+A #1",
      valueText: `${goals + assists} G+A`,
      tone: "amber",
      rank: 1,
      detail: "Most direct goal contributions this season",
    });
  }
  if (wonGloveAward || (matches >= 18 && cs >= 17)) {
    signals.push({
      id: "cleansheets",
      label: "Golden Glove Leader",
      shortLabel: "Golden Glove",
      valueText: `${cs} CS`,
      tone: "emerald",
      rank: 1,
      detail: "Most clean sheets recorded",
    });
  }
  if (wonPlayerAward || (matches >= 15 && rating >= 8.15)) {
    signals.push({
      id: "rating",
      label: "Top Avg Rating",
      shortLabel: "Rating #1",
      valueText: rating.toFixed(2),
      tone: "purple",
      rank: 1,
      detail: "Highest match rating across the campaign",
    });
  }

  return signals;
}

export function buildSeasonLeaderboards(
  season: SeasonResult | null | undefined,
  playerName: string,
  playerClub: string
): SeasonStatLeaderboards {
  const league = season?.league || "Premier League";
  const year = season?.year || 2025;
  const seedBase = year * 31 + (playerName?.length || 5) * 17;
  const names = getRegionNames(league);
  const clubsFromTable = (season?.leagueTableSnapshot || [])
    .map((r) => r.name)
    .filter((n) => n && n.toLowerCase() !== (playerClub || "").toLowerCase());

  const pickClub = (idx: number) =>
    clubsFromTable[idx % Math.max(1, clubsFromTable.length)] || ["Title Rival FC", "Metro United", "Athletic Club", "Capital City", "Real Sporting"][idx % 5];

  const pGoals = season?.goals || 0;
  const pAssists = season?.assists || 0;
  const pGA = pGoals + pAssists;
  const pRating = Number((season?.averageRating || 6.9).toFixed(2));
  const pCS = season?.cleanSheets || 0;

  const activeSignals = getSeasonStatLeaders(season);
  const isLeading = (id: StatLeaderSignal["id"]) => activeSignals.some((s) => s.id === id);

  const buildBoard = (
    pVal: number,
    leadBench: number,
    spread: number,
    isFloat: boolean,
    forcePlayerTop: boolean,
    offset: number
  ): LeaderboardEntry[] => {
    const rivals: LeaderboardEntry[] = [];
    for (let i = 0; i < 5; i++) {
      const rName = names[(i + offset) % names.length];
      let val = leadBench - i * spread - seeded(seedBase + i + offset * 7) * (spread * 0.45);
      if (forcePlayerTop && val >= pVal) {
        val = pVal - (isFloat ? 0.08 + i * 0.09 : 1 + i * 2);
      }
      const cleanVal = isFloat
        ? Math.max(6.2, Number(val.toFixed(2)))
        : Math.max(1, Math.round(val));
      rivals.push({
        rank: 0,
        name: rName,
        club: pickClub(i + offset),
        value: cleanVal,
        valueFormatted: isFloat ? cleanVal.toFixed(2) : String(cleanVal),
        isPlayer: false,
      });
    }

    const entries: LeaderboardEntry[] = [
      {
        rank: 0,
        name: playerName || "You",
        club: playerClub || season?.club || "Your Club",
        value: pVal,
        valueFormatted: isFloat ? pVal.toFixed(2) : String(pVal),
        isPlayer: true,
      },
      ...rivals,
    ];

    entries.sort((a, b) => {
      if (b.value !== a.value) return b.value - a.value;
      return a.isPlayer ? -1 : 1;
    });

    return entries.map((e, i) => ({ ...e, rank: i + 1 }));
  };

  return {
    goals: buildBoard(pGoals, 25, 3, false, isLeading("goals"), 0),
    assists: buildBoard(pAssists, 14, 2, false, isLeading("assists"), 2),
    ga: buildBoard(pGA, 33, 4, false, isLeading("ga"), 1),
    rating: buildBoard(pRating, 8.05, 0.22, true, isLeading("rating"), 3),
    cleanSheets: buildBoard(pCS, 16, 2, false, isLeading("cleansheets"), 4),
    activeSignals,
  };
}
