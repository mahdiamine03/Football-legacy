import { CustomPlayer, FormStreak, JourneyState } from "../types";

export interface FormStreakTemplate {
  name: string;
  type: "hot" | "cold";
  badge: string;
  description: string;
  ratingModifier: number;
  conversionModifier: number;
  minDuration: number;
  maxDuration: number;
  headlineTemplate: string;
}

const HOT_STREAK_TEMPLATES: FormStreakTemplate[] = [
  {
    name: "In The Zone (Scoring Frenzy)",
    type: "hot",
    badge: "🔥 HOT STREAK",
    description: "Every touch in the final third turns to gold. Instinctive positioning, clinical execution, and unshakable confidence under pressure.",
    ratingModifier: 1.16,
    conversionModifier: 1.25,
    minDuration: 6,
    maxDuration: 12,
    headlineTemplate: "{player} enters unstoppable scoring frenzy with world-class purple patch",
  },
  {
    name: "Golden Playmaking Groove",
    type: "hot",
    badge: "⚡ MAESTRO FORM",
    description: "Splitting defensive lines with telepathic precision. Vision, composure, and match tempo are operating at elite peak levels.",
    ratingModifier: 1.14,
    conversionModifier: 1.22,
    minDuration: 7,
    maxDuration: 14,
    headlineTemplate: "Pundits marvel as {player} dictates matches with transcendent playmaking masterclass",
  },
  {
    name: "Defensive Fortress & Dominance",
    type: "hot",
    badge: "🛡️ UNBEATABLE FORM",
    description: "Impassable in 1-on-1 duels, reading opposition pass lanes two steps ahead, winning critical aerial battles.",
    ratingModifier: 1.15,
    conversionModifier: 1.18,
    minDuration: 8,
    maxDuration: 12,
    headlineTemplate: "Uncompromising backline hero: {player} shuts down top strikers in dominant run of form",
  },
  {
    name: "Clutch Big-Game Resonance",
    type: "hot",
    badge: "⭐ CLUTCH SPARK",
    description: "Thriving under the brightest floodlights. Stepping up in high-stakes derbies, title clashes, and knockout fixtures.",
    ratingModifier: 1.18,
    conversionModifier: 1.28,
    minDuration: 5,
    maxDuration: 10,
    headlineTemplate: "{player} cements reputation as ultimate big-game match-winner",
  },
  {
    name: "Brick Wall Between the Sticks",
    type: "hot",
    badge: "🧤 SHOT-STOPPER FORM",
    description: "Pulling off gravity-defying fingertip saves and commanding the six-yard box with icy calm. Strikers look beaten before pulling the trigger.",
    ratingModifier: 1.15,
    conversionModifier: 1.12,
    minDuration: 6,
    maxDuration: 12,
    headlineTemplate: "Unbeatable {player} produces miraculous shot-stopping streak to lock down clean sheets",
  },
];

const COLD_STREAK_TEMPLATES: FormStreakTemplate[] = [
  {
    name: "Goal Drought & Dry Spell",
    type: "cold",
    badge: "❄️ COLD SLUMP",
    description: "Rattling the woodwork and facing inspired goalkeepers. Hesitation in decisive split-seconds has created an unusual goal drought.",
    ratingModifier: 0.88,
    conversionModifier: 0.80,
    minDuration: 6,
    maxDuration: 10,
    headlineTemplate: "Goal drought weighs heavily on {player} amid rare slump in front of net",
  },
  {
    name: "Confidence Crisis & Slump",
    type: "cold",
    badge: "📉 CONFIDENCE SLUMP",
    description: "Second-guessing passes and struggling for sharpness under high press after a tactical system shift or heavy fixture fatigue.",
    ratingModifier: 0.90,
    conversionModifier: 0.82,
    minDuration: 5,
    maxDuration: 9,
    headlineTemplate: "Media questions tactical fit as {player} searches for lost rhythm",
  },
  {
    name: "Post-Injury Rustiness",
    type: "cold",
    badge: "🩹 RUSTY FORM",
    description: "Returning to competitive pace following physical recovery. Gradually regaining match sharpness, timing, and full acceleration.",
    ratingModifier: 0.89,
    conversionModifier: 0.85,
    minDuration: 4,
    maxDuration: 8,
    headlineTemplate: "{player} working through rehabilitation rustiness to rediscover top gear",
  },
  {
    name: "Defensive Concentration Dip",
    type: "cold",
    badge: "⚠️ POSITIONING DIP",
    description: "Uncharacteristic split-second lapses in marking, anticipation, and box organization have put extra pressure on the backline.",
    ratingModifier: 0.89,
    conversionModifier: 0.86,
    minDuration: 5,
    maxDuration: 9,
    headlineTemplate: "Pundits scrutinize rare defensive concentration lapse from {player}",
  },
];

/**
 * Evaluates whether a rare Form Cycle triggers for the upcoming season/cycle.
 * Note: Base player attributes are never altered.
 */
export function rollFormCycle(
  player: CustomPlayer,
  state: JourneyState,
  recentInjury?: boolean
): FormStreak | null {
  const consistency = player.hiddenAttributes?.consistency || 70;
  const morale = state.morale || 75;
  const managerRel = state.managerRel || 75;
  
  // Consistency acts as an anchor against wild swings
  const consistencyResistance = Math.max(0.2, (consistency - 50) / 100);

  // Base probability: Form streaks are realistic and rare (~14% total chance)
  const roll = Math.random();

  // If returning from injury, higher chance of temporary rustiness
  if (recentInjury && Math.random() < 0.35) {
    const template = COLD_STREAK_TEMPLATES[2]; // Post-injury rustiness
    const duration = Math.floor(Math.random() * (template.maxDuration - template.minDuration + 1)) + template.minDuration;
    return {
      type: "cold",
      name: template.name,
      badge: template.badge,
      description: template.description,
      ratingModifier: template.ratingModifier,
      conversionModifier: template.conversionModifier,
      matchesDuration: duration,
      matchesRemaining: duration,
      triggerReason: "Returning to competitive match fitness after rehabilitation",
      headline: template.headlineTemplate.replace("{player}", player.name),
      isActive: true,
    };
  }

  // Hot Streak Evaluation (Rare: ~8-10%, boosted by high morale & manager trust)
  let hotChance = 0.08 * (1 - consistencyResistance * 0.4);
  if (morale >= 85) hotChance += 0.04;
  if (managerRel >= 85) hotChance += 0.03;
  if (player.personality === "Showboat" && morale > 80) hotChance += 0.05;

  const posUpper = (player.position || "").toUpperCase();
  const isGK = posUpper === "GK";
  const isDefender = ["CB", "LB", "RB", "LWB", "RWB", "CDM", "DM"].includes(posUpper);
  const isPlaymaker = ["CAM", "AM", "CM", "LM", "RM"].includes(posUpper);

  if (roll < hotChance) {
    let template: FormStreakTemplate;
    if (isGK) {
      template = HOT_STREAK_TEMPLATES[4]; // Brick Wall Goalkeeping
    } else if (isDefender) {
      template = HOT_STREAK_TEMPLATES[2]; // Defensive Fortress
    } else if (isPlaymaker && Math.random() < 0.6) {
      template = HOT_STREAK_TEMPLATES[1]; // Playmaking Groove
    } else if (Math.random() < 0.4) {
      template = HOT_STREAK_TEMPLATES[3]; // Clutch Big Game
    } else {
      template = HOT_STREAK_TEMPLATES[0]; // Scoring Frenzy
    }

    const duration = Math.floor(Math.random() * (template.maxDuration - template.minDuration + 1)) + template.minDuration;
    return {
      type: "hot",
      name: template.name,
      badge: template.badge,
      description: template.description,
      ratingModifier: template.ratingModifier,
      conversionModifier: template.conversionModifier,
      matchesDuration: duration,
      matchesRemaining: duration,
      triggerReason: morale >= 85 ? "Peak dressing room confidence and tactical synergy" : "Electric physical sharpness and momentum",
      headline: template.headlineTemplate.replace("{player}", player.name),
      isActive: true,
    };
  }

  // Cold Streak Evaluation (Rare: ~6-8%, boosted by low morale / manager friction)
  let coldChance = 0.06 * (1 - consistencyResistance * 0.6);
  if (morale <= 45) coldChance += 0.05;
  if (managerRel <= 45) coldChance += 0.04;
  if (player.personality === "Temperamental") coldChance += 0.04;

  if (roll > 1.0 - coldChance) {
    const template =
      isGK || isDefender
        ? (Math.random() < 0.6 ? COLD_STREAK_TEMPLATES[3] : COLD_STREAK_TEMPLATES[1])
        : (Math.random() < 0.5 ? COLD_STREAK_TEMPLATES[0] : COLD_STREAK_TEMPLATES[1]);
    const duration = Math.floor(Math.random() * (template.maxDuration - template.minDuration + 1)) + template.minDuration;
    return {
      type: "cold",
      name: template.name,
      badge: template.badge,
      description: template.description,
      ratingModifier: template.ratingModifier,
      conversionModifier: template.conversionModifier,
      matchesDuration: duration,
      matchesRemaining: duration,
      triggerReason: morale <= 45 ? "Dressing room friction and media scrutiny" : "Temporary dip in match rhythm and tactical fatigue",
      headline: template.headlineTemplate.replace("{player}", player.name),
      isActive: true,
    };
  }

  // Steady, normal form
  return null;
}
