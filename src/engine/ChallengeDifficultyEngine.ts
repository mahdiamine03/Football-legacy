import { 
  DifficultyTier, 
  DifficultyVariables,
  WhoAmIItem,
  CareerPathItem,
  MissingLinkItem,
  StatComparisonItem,
  HigherLowerItem
} from "../types/quiz";
import { RAW_PLAYERS } from "../data/players";
import { REAL_LIFE_WIKIPEDIA_DB } from "../data/realLifeWikipediaDatabase";

export class ChallengeDifficultyEngine {
  
  // Evaluates player popularity/recognition.
  // 0 = extremely famous (Messi, Ronaldo), 100 = completely obscure.
  static getPlayerRecognitionScore(playerName: string): number {
    const raw = RAW_PLAYERS[playerName] || Object.values(RAW_PLAYERS).find(p => p.name === playerName);
    const wiki = REAL_LIFE_WIKIPEDIA_DB[playerName];
    
    let score = 50; // default medium

    // High appearances/goals or multiple Ballon d'Ors = very famous
    if (wiki) {
      if (wiki.ballonDors && wiki.ballonDors > 0) score -= 30;
      if (wiki.worldCups && wiki.worldCups > 0) score -= 15;
      if (wiki.championsLeagues && wiki.championsLeagues > 1) score -= 10;
      if (wiki.goals && wiki.goals > 400) score -= 20;
      if (wiki.appearances && wiki.appearances > 600) score -= 10;
    }

    if (raw) {
      if (raw.potential >= 92 || raw.rating >= 90) score -= 20;
      else if (raw.potential >= 88) score -= 10;
    }

    // Common elite names
    const eliteNames = ["Lionel Messi", "Cristiano Ronaldo", "Pele", "Diego Maradona", "Zinedine Zidane", "Ronaldo Nazario", "Ronaldinho"];
    if (eliteNames.includes(playerName)) {
      score = 0;
    }

    return Math.max(0, Math.min(100, score));
  }

  // Evaluates era difficulty. 
  // Modern = easier (lower score), Older = harder (higher score)
  static getEraFactor(year: number): number {
    if (year >= 2020) return 10;
    if (year >= 2010) return 20;
    if (year >= 2000) return 40;
    if (year >= 1990) return 60;
    if (year >= 1980) return 80;
    return 100; // Pre-1980
  }

  // Calculate difficulty for Who Am I
  static evaluateWhoAmI(item: WhoAmIItem, cluesRevealed: number): DifficultyVariables {
    const recognition = this.getPlayerRecognitionScore(item.playerName);
    
    // Fewer clues revealed = harder
    const maxClues = item.clues.length;
    const clueAmount = Math.max(0, 100 - ((cluesRevealed / maxClues) * 100));

    // Calculate base score
    const baseDifficultyScore = (recognition * 0.4) + (clueAmount * 0.6);
    const tier = this.determineTier(baseDifficultyScore);

    return {
      playerRecognitionScore: recognition,
      eraFactor: 30, // generic for this mode unless we extract year
      clueAmount,
      answerSimilarity: 60, // standard distractor similarity
      statComplexity: 20,
      baseDifficultyScore,
      tier
    };
  }

  // Calculate difficulty for Career Path
  static evaluateCareerPath(item: CareerPathItem, isBlind: boolean = false): DifficultyVariables {
    const recognition = this.getPlayerRecognitionScore(item.playerName);
    const clueAmount = isBlind ? 100 : 20; // 100 = very few clues (blind)

    const baseDifficultyScore = (recognition * 0.5) + (clueAmount * 0.5);
    const tier = this.determineTier(baseDifficultyScore);

    return {
      playerRecognitionScore: recognition,
      eraFactor: 30,
      clueAmount,
      answerSimilarity: 70, 
      statComplexity: 10,
      baseDifficultyScore,
      tier
    };
  }

  // Calculate difficulty for Missing Link
  static evaluateMissingLink(item: MissingLinkItem): DifficultyVariables {
    const recognition = this.getPlayerRecognitionScore(item.playerName);
    
    // Similarity of distractor clubs (if they are top clubs, it's harder)
    let answerSimilarity = 50;
    
    const baseDifficultyScore = (recognition * 0.4) + (answerSimilarity * 0.6);
    const tier = this.determineTier(baseDifficultyScore);

    return {
      playerRecognitionScore: recognition,
      eraFactor: 40,
      clueAmount: 40,
      answerSimilarity,
      statComplexity: 10,
      baseDifficultyScore,
      tier
    };
  }

  // Calculate difficulty for Stat Comparison
  static evaluateStatComparison(item: StatComparisonItem): DifficultyVariables {
    const recA = this.getPlayerRecognitionScore(item.playerA.name);
    const recB = this.getPlayerRecognitionScore(item.playerB.name);
    const avgRec = (recA + recB) / 2;

    // The closer the stats, the higher the similarity score
    const valA = item.playerA.statValue;
    const valB = item.playerB.statValue;
    const ratio = Math.min(valA, valB) / Math.max(valA, valB); // e.g. 0.9 = very close = 90%
    const answerSimilarity = ratio * 100;

    let statComplexity = 30; // base for goals/assists
    if (item.statCategory.includes("xG") || item.statCategory.includes("Progressive")) {
      statComplexity = 80;
    } else if (item.statCategory.includes("Ballon d'Or") || item.statCategory.includes("World Cup")) {
      statComplexity = 10; // easy to know
    }

    const baseDifficultyScore = (avgRec * 0.3) + (answerSimilarity * 0.5) + (statComplexity * 0.2);
    const tier = this.determineTier(baseDifficultyScore);

    return {
      playerRecognitionScore: avgRec,
      eraFactor: 30,
      clueAmount: 20, // Not many clues besides the names
      answerSimilarity,
      statComplexity,
      baseDifficultyScore,
      tier
    };
  }

  // Calculate difficulty for Higher Lower
  static evaluateHigherLower(item: HigherLowerItem): DifficultyVariables {
    const recA = this.getPlayerRecognitionScore(item.playerName);
    const recB = this.getPlayerRecognitionScore(item.comparisonTarget.playerName);
    const avgRec = (recA + recB) / 2;

    const valA = item.statValue;
    const valB = item.comparisonTarget.statValue;
    const ratio = Math.min(valA, valB) / Math.max(valA, valB);
    const answerSimilarity = ratio * 100;

    const baseDifficultyScore = (avgRec * 0.4) + (answerSimilarity * 0.6);
    const tier = this.determineTier(baseDifficultyScore);

    return {
      playerRecognitionScore: avgRec,
      eraFactor: 20,
      clueAmount: 10,
      answerSimilarity,
      statComplexity: 20,
      baseDifficultyScore,
      tier
    };
  }
  
  static getGenericDifficultyFromTier(difficulty: "easy" | "medium" | "hard" | "legendary"): DifficultyVariables {
    let score = 20;
    let tier: DifficultyTier = "FAN";
    if (difficulty === "easy") { score = 10; tier = "ROOKIE"; }
    else if (difficulty === "medium") { score = 40; tier = "EXPERT"; }
    else if (difficulty === "hard") { score = 70; tier = "ANALYST"; }
    else if (difficulty === "legendary") { score = 95; tier = "LEGENDARY"; }
    
    return {
      playerRecognitionScore: score,
      eraFactor: score,
      clueAmount: score,
      answerSimilarity: score,
      statComplexity: score,
      baseDifficultyScore: score,
      tier
    }
  }

  // Determines the tier based on a 0-100 score
  static determineTier(score: number): DifficultyTier {
    if (score < 15) return "ROOKIE";
    if (score < 35) return "FAN";
    if (score < 55) return "EXPERT";
    if (score < 75) return "ANALYST";
    if (score < 90) return "HISTORIAN";
    return "LEGENDARY";
  }

  // Dynamic adaptive difficulty logic
  static getAdaptiveDifficultyParams(accuracy: number, currentStreak: number) {
    let modifier = 0;
    if (currentStreak >= 10) modifier += 20; // increase difficulty
    else if (currentStreak >= 5) modifier += 10;
    
    if (accuracy < 0.4) modifier -= 15; // reduce difficulty
    else if (accuracy > 0.8) modifier += 10;

    return Math.max(-20, Math.min(20, modifier)); // -20 (easier) to +20 (harder)
  }
}
