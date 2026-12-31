import { WhoAmIItem, DifficultyTier, WhoAmIClue, QuestionDossier } from "../types/quiz";
import { RAW_PLAYERS } from "../data/players";
import { VERIFIED_HISTORIES } from "../data/verifiedHistories";
import { REAL_LIFE_WIKIPEDIA_DB } from "../data/realLifeWikipediaDatabase";
import { GLOBAL_FOOTBALL_DATABASE, GlobalPlayerProfile } from "../data/expansion/globalFootballDatabase";
import { SmartDistractorEngine } from "./SmartDistractorEngine";

export type MysteryFormat = "career" | "trophies" | "teammates" | "transfers" | "records";

export class MysteryDeductionEngine {
  // Generate a complete Who Am I Challenge with dynamically organized clues by Information Entropy
  public static generateMysteryPlayer(preferredFormat?: MysteryFormat, tier: DifficultyTier = "FAN"): WhoAmIItem {
    // 1. Pick candidate with sufficient rich clues
    const globalCandidates = GLOBAL_FOOTBALL_DATABASE.filter((p) => p.vagueClues.length > 0);
    const useGlobal = Math.random() > 0.35 || globalCandidates.length > 0;

    if (useGlobal && globalCandidates.length > 0) {
      const selected = globalCandidates[Math.floor(Math.random() * globalCandidates.length)];
      return this.buildFromGlobalProfile(selected, tier);
    }

    // Fallback to verified history or raw player
    const verifiedKeys = Object.keys(VERIFIED_HISTORIES);
    const key = verifiedKeys[Math.floor(Math.random() * verifiedKeys.length)];
    const hist = VERIFIED_HISTORIES[key];
    const raw = RAW_PLAYERS[key] || Object.values(RAW_PLAYERS).find((p) => p.name === key);

    const playerName = key;
    const clubs = hist.stints.map((s) => s.club);
    const nation = raw?.nation || "International";
    const position = raw?.type || "Forward";
    const startYear = hist.stints[0]?.start ? `${hist.stints[0].start}` : "1990s";

    const clueItems: WhoAmIClue[] = [
      { label: "1. Career Era & Scope", value: `Began senior professional football around ${startYear}.`, costPoints: 100 },
      { label: "2. Tactical Role", value: `Operated on the pitch primarily as a ${position}.`, costPoints: 150 },
      { label: "3. International Horizon", value: `Accumulated international honours representing ${nation}.`, costPoints: 150 },
      { label: "4. Club Journeys", value: `Represented ${clubs.length} top-tier clubs including ${clubs[Math.floor(clubs.length / 2)] || clubs[0]}.`, costPoints: 200 },
      { label: "5. Silverware Stint", value: `Celebrated domestic and continental glory with ${clubs[0]}.`, costPoints: 200 },
      { label: "6. Iconic Legacy", value: `Immortalized for his era with ${clubs[clubs.length - 1] || clubs[0]}.`, costPoints: 200 },
    ];

    const distractors = SmartDistractorEngine.getSmartPlayerDistractors(playerName, tier, 3);
    const options = this.shuffle([playerName, ...distractors]);

    const revealDossier: QuestionDossier = {
      title: `${playerName} • Mystery Legend`,
      playerName,
      era: startYear,
      facts: [
        `Nation: ${nation}`,
        `Position: ${position}`,
        `Clubs: ${clubs.join(" ➔ ")}`,
      ],
      legacyImpact: `A defining figure of ${nation} football lore and European competitions.`,
    };

    return {
      id: `mystery_hist_${playerName.replace(/\s+/g, "_")}`,
      playerName,
      nation,
      position,
      clues: clueItems,
      options,
      correctAnswer: playerName,
      revealDossier,
    };
  }

  private static buildFromGlobalProfile(profile: GlobalPlayerProfile, tier: DifficultyTier): WhoAmIItem {
    // Organize clues strictly by increasing information value (Information Entropy)
    // Clue 1: Broad vague career span / league count / general milestone (100 pts)
    // Clue 2: Tactical role and playing style (150 pts)
    // Clue 3: International milestones (150 pts)
    // Clue 4: Early club or secondary stint (200 pts)
    // Clue 5: Major trophy or memorable tournament match (200 pts)
    // Clue 6: Definitive iconic signature fact (200 pts)
    const clueItems: WhoAmIClue[] = [
      { label: "1. Global Scope & Era", value: profile.vagueClues[0] || `Played senior football during the ${profile.era} era.`, costPoints: 100 },
      { label: "2. Tactical Role & Archetype", value: profile.mediumClues[0] || `Operated as a ${profile.detailedRole}.`, costPoints: 150 },
      { label: "3. International Milestones", value: profile.mediumClues[1] || `Earned ${profile.internationalCaps} caps for ${profile.nation} (${profile.internationalGoals} goals).`, costPoints: 150 },
      { label: "4. Domestic Clubs & Journeys", value: profile.vagueClues[1] || `Represented ${profile.clubs.length} clubs across his career.`, costPoints: 200 },
      { label: "5. Continental Silverware", value: profile.revealingClues[0] || `Major honors include: ${profile.majorHonours.join(", ")}.`, costPoints: 200 },
      { label: "6. Immortal Signature Clue", value: profile.uniqueSignatureClue || profile.careerHighlights[0], costPoints: 200 },
    ];

    const distractors = SmartDistractorEngine.getSmartPlayerDistractors(profile.name, tier, 3);
    const options = this.shuffle([profile.name, ...distractors]);

    const revealDossier: QuestionDossier = {
      title: `${profile.name} • ${profile.nation} Icon`,
      playerName: profile.name,
      era: profile.era,
      facts: [
        `Nation: ${profile.nation} (${profile.confederation})`,
        `Position: ${profile.detailedRole}`,
        `Senior Career: ${profile.seniorApps} appearances, ${profile.seniorGoals} goals.`,
        `International: ${profile.internationalCaps} caps, ${profile.internationalGoals} goals.`,
        ...profile.careerHighlights.slice(0, 2),
      ],
      legacyImpact: profile.careerHighlights[0] || "A titan of the world game.",
    };

    return {
      id: `mystery_global_${profile.name.replace(/\s+/g, "_")}`,
      playerName: profile.name,
      nation: profile.nation,
      position: profile.position,
      clues: clueItems,
      options,
      correctAnswer: profile.name,
      revealDossier,
    };
  }

  private static shuffle<T>(arr: T[]): T[] {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }
}
