import { QuizDifficulty, QuizEra, DifficultyTier } from "../types/quiz";
import { RAW_PLAYERS } from "../data/players";
import { VERIFIED_HISTORIES } from "../data/verifiedHistories";
import { REAL_LIFE_WIKIPEDIA_DB } from "../data/realLifeWikipediaDatabase";
import { CLUBS } from "../data/db";
import { GLOBAL_FOOTBALL_DATABASE } from "../data/expansion/globalFootballDatabase";
import { VERIFIED_MANAGERS } from "../data/expansion/verifiedManagers";
import { SEPTEMBER_2026_ROSTER } from "../data/september2026Roster";

export interface CandidateEntity {
  name: string;
  type: "player" | "club" | "manager" | "nation" | "year" | "number";
  nation?: string;
  position?: string;
  era?: string | number;
  clubs?: string[];
  tier?: number; // 1 (superstar/elite) to 4 (obscure)
}

export class SmartDistractorEngine {
  // Comprehensive player metadata cache
  private static playerMetadataMap: Map<string, CandidateEntity> | null = null;

  // Normalize accents, prefixes (FC, CF, AC), punctuation, and whitespace for collision-free matching
  public static normalizeKey(text: string): string {
    return (text || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/\b(fc|cf|ac|as|sc|ss|afc|real|club)\b/g, " ")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  }

  public static isSameEntity(a: string, b: string): boolean {
    const rawA = (a || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
    const rawB = (b || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
    if (!rawA || !rawB) return false;
    if (rawA === rawB) return true;
    const normA = this.normalizeKey(a);
    const normB = this.normalizeKey(b);
    if (normA && normB && normA === normB) return true;
    // Catch aliases like "PSG" vs "Paris Saint-Germain" or "Barcelona" vs "FC Barcelona"
    const aliases: Record<string, string> = {
      psg: "paris saint germain",
      barca: "barcelona",
      "man utd": "manchester united",
      "man city": "manchester city",
      spurs: "tottenham hotspur",
      inter: "inter milan",
      juve: "juventus",
      bayern: "bayern munich",
      bvb: "borussia dortmund",
      atleti: "atletico madrid",
    };
    const canonA = aliases[rawA] || aliases[normA] || normA;
    const canonB = aliases[rawB] || aliases[normB] || normB;
    return canonA === canonB;
  }

  // Initialize and index metadata
  private static getPlayerIndex(): Map<string, CandidateEntity> {
    if (this.playerMetadataMap) return this.playerMetadataMap;

    const index = new Map<string, CandidateEntity>();
    const seenNormalized = new Map<string, string>();

    const upsertPlayer = (entry: CandidateEntity) => {
      const key = this.normalizeKey(entry.name);
      const existingName = seenNormalized.get(key);
      if (existingName) {
        const existing = index.get(existingName)!;
        existing.clubs = Array.from(new Set([...(existing.clubs || []), ...(entry.clubs || [])]));
        if (entry.era) existing.era = entry.era;
        if (entry.tier && (!existing.tier || entry.tier < existing.tier)) existing.tier = entry.tier;
        if (entry.nation && existing.nation === "International") existing.nation = entry.nation;
        return;
      }
      seenNormalized.set(key, entry.name);
      index.set(entry.name, entry);
    };

    // 0. September 2026 Roster (Modern 2026 active superstars & updated clubs)
    SEPTEMBER_2026_ROSTER.forEach((p) => {
      upsertPlayer({
        name: p.name,
        type: "player",
        nation: p.nationality,
        position:
          p.position === "GK"
            ? "Goalkeeper"
            : ["CB", "LB", "RB", "RWB", "LWB"].includes(p.position)
            ? "Defender"
            : ["CDM", "CM", "CAM"].includes(p.position)
            ? "Midfielder"
            : "Forward",
        era: p.birthYear + 25,
        clubs: [p.club],
        tier: p.ovr >= 88 ? 1 : p.ovr >= 83 ? 2 : 3,
      });
    });

    // 1. Raw Players
    Object.values(RAW_PLAYERS).forEach((p) => {
      const isTopTier = (p.realStats?.bdos && p.realStats.bdos > 0) || (p.realStats?.ucls && p.realStats.ucls > 2);
      const isSecondTier = (p.realStats?.ucls && p.realStats.ucls > 0) || (p.realStats?.goals && p.realStats.goals > 150);
      upsertPlayer({
        name: p.name,
        type: "player",
        nation: p.nation,
        position: p.type || "Forward",
        era: p.birthYear ? p.birthYear + 25 : 2015,
        clubs: p.club ? [p.club] : [],
        tier: isTopTier ? 1 : isSecondTier ? 2 : 3,
      });
    });

    // 2. Verified Histories
    Object.entries(VERIFIED_HISTORIES).forEach(([name, hist]) => {
      const clubs = hist.stints ? hist.stints.map((s) => s.club) : [];
      const birth = hist.birthYear || 1985;
      const raw = RAW_PLAYERS[name] || Object.values(RAW_PLAYERS).find((p) => p.name === name);
      upsertPlayer({
        name,
        type: "player",
        nation: raw?.nation || "International",
        position: raw?.type || "Forward",
        era: birth + 25,
        clubs,
        tier: 1,
      });
    });

    // 3. Wikipedia Database
    Object.entries(REAL_LIFE_WIKIPEDIA_DB).forEach(([name, wiki]) => {
      upsertPlayer({
        name,
        type: "player",
        nation: "International",
        position: "Forward",
        era: 2005,
        clubs: wiki.realClubs || [],
        tier: wiki.ballonDors ? 1 : 2,
      });
    });

    // 4. Global Football Database
    GLOBAL_FOOTBALL_DATABASE.forEach((g) => {
      upsertPlayer({
        name: g.name,
        type: "player",
        nation: g.nation,
        position: g.position,
        era: g.birthYear + 25,
        clubs: g.clubs,
        tier: g.popularityTier === "Household" ? 1 : g.popularityTier === "Recognizable" ? 2 : g.popularityTier === "Hardcore" ? 3 : 4,
      });
    });

    this.playerMetadataMap = index;
    return index;
  }

  private static lookupPlayer(index: Map<string, CandidateEntity>, name: string): CandidateEntity | undefined {
    const direct = index.get(name);
    if (direct) return direct;
    for (const [k, v] of index.entries()) {
      if (this.isSameEntity(k, name)) return v;
    }
    return undefined;
  }

  // Multi-dimensional similarity scoring between two entities (0 - 100)
  public static calculatePlayerSimilarity(nameA: string, nameB: string): number {
    if (this.isSameEntity(nameA, nameB)) return 100;

    const index = this.getPlayerIndex();
    const pA = this.lookupPlayer(index, nameA);
    const pB = this.lookupPlayer(index, nameB);

    if (!pA || !pB) return 20; // baseline if unknown

    let score = 0;

    // 1. Position Alignment (weight 30%)
    if (pA.position && pB.position) {
      if (pA.position.toLowerCase() === pB.position.toLowerCase()) {
        score += 30;
      } else if (
        (pA.position === "Forward" && pB.position === "Midfielder") ||
        (pA.position === "Midfielder" && pB.position === "Forward")
      ) {
        score += 15;
      } else if (
        (pA.position === "Defender" && pB.position === "Midfielder") ||
        (pA.position === "Midfielder" && pB.position === "Defender")
      ) {
        score += 12;
      }
    }

    // 2. Era Alignment (weight 25%)
    const eraA = typeof pA.era === "number" ? pA.era : 2010;
    const eraB = typeof pB.era === "number" ? pB.era : 2010;
    const eraDiff = Math.abs(eraA - eraB);
    if (eraDiff <= 3) score += 25;
    else if (eraDiff <= 6) score += 20;
    else if (eraDiff <= 10) score += 12;
    else if (eraDiff <= 15) score += 5;

    // 3. Nationality / Confederation (weight 20%)
    if (pA.nation && pB.nation && pA.nation !== "International") {
      if (pA.nation.toLowerCase() === pB.nation.toLowerCase()) {
        score += 20;
      }
    }

    // 4. Club and League Overlap (weight 15%)
    if (pA.clubs && pB.clubs && pA.clubs.length > 0 && pB.clubs.length > 0) {
      const sharedClubs = pA.clubs.filter((c) =>
        pB.clubs!.some((bc) => this.isSameEntity(bc, c))
      );
      if (sharedClubs.length > 0) {
        score += 15;
      }
    }

    // 5. Stature / Tier Alignment (weight 10%)
    if (pA.tier && pB.tier) {
      const tierDiff = Math.abs(pA.tier - pB.tier);
      if (tierDiff === 0) score += 10;
      else if (tierDiff === 1) score += 5;
    }

    return Math.min(99, Math.max(5, score));
  }

  // Get Smart Distractors for a Player Question (strict diacritic/alias collision protection)
  public static getSmartPlayerDistractors(
    targetPlayer: string,
    tier: DifficultyTier = "FAN",
    count: number = 3,
    excludedNames: string[] = []
  ): string[] {
    const index = this.getPlayerIndex();
    const blocked = [targetPlayer, ...excludedNames];

    const candidates = Array.from(index.keys()).filter(
      (n) => !blocked.some((b) => this.isSameEntity(n, b))
    );

    // Target similarity range based on difficulty tier
    let minSim = 35;
    let maxSim = 65;

    if (tier === "ROOKIE") {
      minSim = 25;
      maxSim = 55;
    } else if (tier === "FAN") {
      minSim = 45;
      maxSim = 72;
    } else if (tier === "EXPERT") {
      minSim = 60;
      maxSim = 84;
    } else if (tier === "ANALYST") {
      minSim = 70;
      maxSim = 91;
    } else if (tier === "HISTORIAN") {
      minSim = 78;
      maxSim = 95;
    } else if (tier === "LEGENDARY") {
      minSim = 84;
      maxSim = 99;
    }

    // Score all candidates
    const scored = candidates.map((name) => {
      const sim = this.calculatePlayerSimilarity(targetPlayer, name);
      const sweetSpot = (minSim + maxSim) / 2;
      const penalty = Math.abs(sim - sweetSpot);
      return { name, sim, penalty };
    });

    scored.sort((a, b) => a.penalty - b.penalty);

    const withinRange = scored.filter((s) => s.sim >= minSim);
    const pool = withinRange.length >= count ? withinRange : scored;

    const topSlice = this.shuffle(pool.slice(0, Math.max(count * 3, 10)));
    const selected: string[] = [];
    for (const item of topSlice) {
      if (!selected.some((s) => this.isSameEntity(s, item.name))) {
        selected.push(item.name);
      }
      if (selected.length === count) break;
    }

    return selected;
  }

  // Get Smart Distractors for a Club Question
  public static getSmartClubDistractors(
    targetClub: string,
    tier: DifficultyTier = "FAN",
    count: number = 3,
    excludedClubs: string[] = []
  ): string[] {
    const LEAGUE_CLUSTERS: Record<string, string[]> = {
      premier_league: [
        "Manchester United", "Manchester City", "Liverpool", "Arsenal", "Chelsea",
        "Tottenham Hotspur", "Newcastle United", "Aston Villa", "Everton", "West Ham United",
        "Leicester City", "Leeds United", "Brighton & Hove Albion", "Crystal Palace"
      ],
      la_liga: [
        "Real Madrid", "FC Barcelona", "Atlético Madrid", "Sevilla", "Valencia",
        "Athletic Bilbao", "Villarreal", "Real Sociedad", "Real Betis", "Deportivo La Coruña"
      ],
      serie_a: [
        "Juventus", "Inter Milan", "AC Milan", "AS Roma", "Lazio", "Napoli", "Fiorentina",
        "Atalanta", "Parma", "Bologna", "Torino"
      ],
      bundesliga: [
        "Bayern Munich", "Borussia Dortmund", "Bayer Leverkusen", "RB Leipzig", "Schalke 04",
        "Wolfsburg", "VfB Stuttgart", "Werder Bremen", "Eintracht Frankfurt", "Hamburger SV"
      ],
      ligue_1: [
        "Paris Saint-Germain", "Olympique de Marseille", "Olympique Lyonnais", "AS Monaco",
        "Lille", "Bordeaux", "Nice", "Rennes"
      ],
      super_lig: [
        "Galatasaray", "Fenerbahçe", "Beşiktaş", "Trabzonspor", "İstanbul Başakşehir"
      ],
      saudi_pro: [
        "Al-Hilal", "Al-Nassr", "Al-Ittihad", "Al-Ahli", "Al-Qadsiah"
      ],
      south_america: [
        "Boca Juniors", "River Plate", "Santos", "Flamengo", "São Paulo", "Palmeiras",
        "Corinthians", "Grêmio", "Peñarol", "Nacional", "Atlético Nacional"
      ],
      africa: [
        "Al Ahly", "Zamalek", "TP Mazembe", "Raja Casablanca", "Wydad Casablanca",
        "Espérance de Tunis", "Mamelodi Sundowns"
      ],
      other_europe: [
        "Ajax", "PSV Eindhoven", "Feyenoord", "Benfica", "Porto", "Sporting CP",
        "Celtic", "Rangers", "Olympiacos", "Dynamo Kyiv", "Steaua Bucharest"
      ]
    };

    let targetCluster: string[] = [];
    for (const cluster of Object.values(LEAGUE_CLUSTERS)) {
      if (cluster.some((c) => this.isSameEntity(c, targetClub))) {
        targetCluster = cluster;
        break;
      }
    }

    if (targetCluster.length === 0) {
      targetCluster = [
        ...LEAGUE_CLUSTERS.premier_league,
        ...LEAGUE_CLUSTERS.la_liga,
        ...LEAGUE_CLUSTERS.serie_a,
        ...LEAGUE_CLUSTERS.bundesliga
      ];
    }

    const blocked = [targetClub, ...excludedClubs];
    const availableInCluster = targetCluster.filter(
      (c) => !blocked.some((b) => this.isSameEntity(c, b))
    );

    const uniquePick = (list: string[], needed: number): string[] => {
      const out: string[] = [];
      for (const item of this.shuffle(list)) {
        if (!out.some((o) => this.isSameEntity(o, item)) && !blocked.some((b) => this.isSameEntity(b, item))) {
          out.push(item);
        }
        if (out.length === needed) break;
      }
      return out;
    };

    if (availableInCluster.length >= count) {
      return uniquePick(availableInCluster, count);
    }

    // Fallback: pool all clubs
    const allClubs = Object.values(CLUBS).map((c) => c.name);
    return uniquePick([...availableInCluster, ...allClubs], count);
  }

  // Get Smart Distractors for Manager Questions
  public static getSmartManagerDistractors(
    targetManager: string,
    tier: DifficultyTier = "FAN",
    count: number = 3
  ): string[] {
    const target = VERIFIED_MANAGERS.find((m) => this.isSameEntity(m.name, targetManager));

    const otherManagers = VERIFIED_MANAGERS.filter(
      (m) => !this.isSameEntity(m.name, targetManager)
    );

    if (!target) {
      return this.shuffle(otherManagers.map((m) => m.name)).slice(0, count);
    }

    // Sort other managers by era, nationality, and European stature similarity
    const scored = otherManagers.map((m) => {
      let sim = 40;
      if (m.famousEra === target.famousEra) sim += 30;
      if (m.nationality === target.nationality) sim += 20;
      if (Math.abs(m.championsLeagues - target.championsLeagues) <= 1) sim += 10;
      return { name: m.name, sim };
    });

    scored.sort((a, b) => b.sim - a.sim);
    const poolSize = tier === "LEGENDARY" || tier === "HISTORIAN" ? Math.max(count + 2, 5) : Math.max(count * 2, 7);
    const top = scored.slice(0, poolSize);
    return this.shuffle(top).slice(0, count).map((s) => s.name);
  }

  // Get Smart Distractors for Numeric / Stat Values
  public static getSmartNumericDistractors(
    correctValue: number,
    format: "integer" | "fee_millions" | "year" = "integer",
    count: number = 3
  ): string[] {
    const distractors: number[] = [];

    if (format === "year") {
      // Plausible nearby years (±1, ±2, ±3, ±4) capped at 2026
      const deltas = [-3, -2, -1, 1, 2, 3, -4, 4, -5, 5];
      for (const d of this.shuffle(deltas)) {
        const val = correctValue + d;
        if (val !== correctValue && !distractors.includes(val) && val >= 1930 && val <= 2026) {
          distractors.push(val);
        }
        if (distractors.length === count) break;
      }
      return distractors.map(String);
    }

    if (format === "fee_millions") {
      // Tight, realistic transfer fee bands (±10–25%)
      const ratios = [0.82, 1.18, 0.72, 1.28, 0.9, 1.12];
      for (const r of this.shuffle(ratios)) {
        const val = Math.round(correctValue * r);
        if (val !== correctValue && !distractors.includes(val) && val > 0) {
          distractors.push(val);
        }
        if (distractors.length === count) break;
      }
      return distractors.map((v) => `€${v}m`);
    }

    // Default integer stats (e.g. goals, apps, trophies)
    if (correctValue <= 12) {
      const candidates = [correctValue - 1, correctValue + 1, correctValue + 2, correctValue - 2, correctValue + 3, correctValue - 3]
        .filter((v) => v >= 0 && v !== correctValue);
      const unique = Array.from(new Set(candidates));
      return this.shuffle(unique).slice(0, count).map(String);
    }

    const variance = Math.max(2, Math.round(correctValue * 0.1));
    const deltas = [-variance, variance, -variance * 2, variance * 2, -Math.round(variance * 1.5), Math.round(variance * 1.5)];
    for (const d of this.shuffle(deltas)) {
      const val = correctValue + d;
      if (val !== correctValue && !distractors.includes(val) && val > 0) {
        distractors.push(val);
      }
      if (distractors.length === count) break;
    }

    return distractors.map(String);
  }

  // Utility shuffle
  private static shuffle<T>(arr: T[]): T[] {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }
}
