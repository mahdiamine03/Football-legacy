import { calculateOvr } from "./ovrSystem";
import { HiddenAttributes } from "../types";

/**
 * Generates realistic longevity adhering to real-world football rarity.
 * True longevity (Modrić, Cristiano Ronaldo, Buffon, Maldini, Zanetti) is rare (<5% of players).
 * Most footballers experience physical regression in their early 30s.
 */
export function generateRealisticLongevity(
  backstory?: string,
  archetype?: string
): number {
  const rand = Math.random();
  let baseLongevity: number;

  if (rand < 0.10) {
    // 10% Early burnout / high physical mileage (e.g. Pato, Owen, Adriano, Hazard) -> 35 to 52
    baseLongevity = Math.floor(Math.random() * 18) + 35;
  } else if (rand < 0.78) {
    // 68% Standard professional longevity (holds peak until 30-31, gradual decline 31-35) -> 55 to 74
    baseLongevity = Math.floor(Math.random() * 20) + 55;
  } else if (rand < 0.95) {
    // 17% Resilient veteran (solid into 34-35, reaches 800-940+ career games) -> 76 to 87
    baseLongevity = Math.floor(Math.random() * 12) + 76;
  } else {
    // 5% Ultra-rare ironman legend (Modrić / CR7 / Buffon / Maldini / Zanetti tier, reaches 1,000+ games) -> 88 to 98
    baseLongevity = Math.floor(Math.random() * 11) + 88;
  }

  // Subtle backstory modifiers
  if (backstory === "Wonderkid" || backstory === "Natural Prodigy") {
    baseLongevity = Math.max(35, baseLongevity - 2);
  } else if (backstory === "Hard Worker" || backstory === "Disciplined Professional") {
    baseLongevity = baseLongevity >= 85 ? Math.min(98, baseLongevity + 3) : Math.min(86, baseLongevity + 6);
  } else if (backstory === "Late Bloomer") {
    baseLongevity = baseLongevity >= 85 ? Math.min(97, baseLongevity + 3) : Math.min(86, baseLongevity + 5);
  }

  // Archetype subtle affinities
  if (archetype === "Engine" || archetype === "Box-to-Box" || archetype === "Tireless Runner") {
    baseLongevity = baseLongevity >= 85 ? Math.min(98, baseLongevity + 3) : Math.min(87, baseLongevity + 5);
  } else if (archetype === "Explosive Winger" || archetype === "Speed Demon") {
    baseLongevity = Math.max(34, baseLongevity - 3);
  } else if (archetype?.includes("Goalkeeper") || archetype?.includes("Keeper")) {
    baseLongevity = Math.min(97, baseLongevity + 8); // Goalkeepers naturally age more gracefully
  }

  return Math.max(30, Math.min(99, Math.round(baseLongevity)));
}

/**
 * Generates balanced, realistic hidden attributes with authentic rarity for longevity.
 */
export function generateRealisticHiddenAttributes(
  backstory?: string,
  archetype?: string
): HiddenAttributes {
  return {
    leadership: Math.floor(Math.random() * 32) + 45,
    bigMatchPerformance: Math.floor(Math.random() * 30) + 50,
    consistency: Math.floor(Math.random() * 28) + 52,
    injuryRisk: Math.floor(Math.random() * 40) + 28, // 28 - 67 standard injury risk
    clutchFactor: Math.floor(Math.random() * 30) + 50,
    longevity: generateRealisticLongevity(backstory, archetype),
  };
}

export const generateBaseAttributes = (position: string, archetype: string) => {
  const posUpper = (position || "ST").toUpperCase();
  const isGK = posUpper === "GK";
  const isDEF = ["CB", "LB", "RB", "LWB", "RWB", "FB"].includes(posUpper);
  const isMID = ["CDM", "DM", "CM", "CAM", "AM", "RM", "LM"].includes(posUpper);
  const isATT = ["RW", "LW", "WING", "WINGER", "LM", "RM", "LF", "RF", "ST", "CF", "STRIKER"].includes(posUpper);
  const isWinger = ["RW", "LW", "WING", "WINGER", "LM", "RM", "LF", "RF"].includes(posUpper);

  const base = {
    finishing: isATT ? (isWinger ? 56 : 60) : isMID ? 48 : isDEF ? 30 : 12,
    longShots: isATT ? 55 : isMID ? 55 : isDEF ? 32 : 12,
    volleys: isATT ? 54 : isMID ? 45 : isDEF ? 25 : 10,
    shotPower: isATT ? 58 : isMID ? 52 : isDEF ? 45 : 20,
    passing: isMID ? 62 : isWinger ? 58 : isDEF ? 50 : isATT ? 52 : 30,
    longPassing: isMID ? 60 : isWinger ? 52 : isDEF ? 48 : isATT ? 42 : 30,
    curve: isMID ? 55 : isATT ? 58 : isDEF ? 38 : 15,
    crossing: ["RM", "LM", "RW", "LW", "LB", "RB", "LWB", "RWB", "WING", "WINGER", "FB"].includes(posUpper) ? 62 : 40,
    vision: isMID ? 60 : isWinger ? 58 : isATT ? 52 : isDEF ? 38 : 20,
    dribbling: isWinger ? 68 : isATT ? 62 : isMID ? 58 : isDEF ? 42 : 12,
    ballControl: isWinger ? 66 : isATT ? 62 : isMID ? 60 : isDEF ? 48 : 18,
    agility: isWinger ? 70 : isATT ? 65 : isMID ? 58 : isDEF ? 48 : 25,
    balance: isWinger ? 66 : isATT ? 62 : isMID ? 58 : isDEF ? 50 : 25,
    reactions: 58,
    composure: 58,
    pace: isWinger ? 72 : isATT ? 68 : isDEF ? 58 : isMID ? 58 : 32,
    acceleration: isWinger ? 72 : isATT ? 68 : isDEF ? 58 : isMID ? 58 : 32,
    defensiveAwareness: isDEF ? 62 : isMID ? 48 : isATT ? 28 : 12,
    tackling: isDEF ? 62 : isMID ? 48 : isATT ? 28 : 12,
    slidingTackle: isDEF ? 60 : isMID ? 45 : isATT ? 22 : 10,
    interceptions: isDEF ? 62 : isMID ? 48 : isATT ? 22 : 10,
    heading: ["CB", "ST", "CF", "CDM", "STRIKER"].includes(posUpper) ? 62 : 42,
    jumping: ["CB", "ST", "CF", "CDM", "STRIKER"].includes(posUpper) ? 62 : 48,
    aggression: isDEF ? 60 : isMID ? 50 : 42,
    stamina: isMID ? 65 : ["LB", "RB", "LWB", "RWB", "FB", "WING", "WINGER", "LM", "RM"].includes(posUpper) ? 65 : 58,
    strength: ["CB", "ST", "CF", "CDM", "STRIKER"].includes(posUpper) ? 65 : 48,
    positioning: isATT ? 60 : isMID ? 52 : 38,
    freeKicks: isMID ? 52 : isATT ? 50 : 28,
    penalties: isATT ? 55 : 38,
    saves: isGK ? 68 : 10,
    gkDiving: isGK ? 68 : 10,
    gkHandling: isGK ? 68 : 10,
    gkKicking: isGK ? 62 : 10,
    gkPositioning: isGK ? 68 : 10,
    gkReflexes: isGK ? 70 : 10,
  };

  // Add wide organic variance (-7 to +8) so every player has distinct strengths and flaws
  for (const key in base) {
    (base as any)[key] = Math.max(10, Math.min(99, (base as any)[key] + Math.floor(Math.random() * 16) - 7));
  }

  // Apply Archetype Bonus with secondary trade-offs
  const arc = archetype || "";
  if (["Goal Poacher", "Clinical Finisher", "Fox in the Box", "Poacher", "Big Game Striker", "Goal Machine"].includes(arc)) {
    base.finishing += 14; base.positioning += 13; base.reactions += 9; base.passing -= 4; base.longPassing -= 5;
  } else if (["Complete Forward", "Target Man", "Aerial Monster"].includes(arc)) {
    base.strength += 14; base.heading += 13; base.finishing += 8; base.shotPower += 9; base.agility -= 4;
  } else if (["Playmaker", "Advanced Creator", "Number 10", "Chance Machine", "Maestro", "Vision Master", "Deep Playmaker", "Chance Creator"].includes(arc)) {
    base.passing += 14; base.vision += 15; base.ballControl += 10; base.curve += 9; base.tackling -= 4; base.strength -= 3;
  } else if (["Explosive Winger", "Speed Demon", "Pace Machine", "Counter Attack Weapon"].includes(arc)) {
    base.pace += 16; base.acceleration += 16; base.agility += 11; base.strength -= 5; base.heading -= 5;
  } else if (["Inside Forward", "Flair Artist", "Dribbling Specialist", "Dribbling Wizard"].includes(arc)) {
    base.dribbling += 16; base.agility += 11; base.balance += 9; base.ballControl += 9; base.defensiveAwareness -= 5;
  } else if (["Engine", "Box-to-Box", "Tireless Runner", "Tempo Controller", "Complete Midfielder"].includes(arc)) {
    base.stamina += 18; base.passing += 8; base.tackling += 9; base.interceptions += 9;
  } else if (["Ball Winner", "Anchor", "Destroyer", "Defensive Shield", "Defensive Anchor", "Physical Wall", "Stopper"].includes(arc)) {
    base.defensiveAwareness += 14; base.tackling += 14; base.interceptions += 14; base.strength += 11; base.finishing -= 6;
  } else if (["Ball Playing Defender", "Sweeper", "Deep Controller"].includes(arc)) {
    base.passing += 14; base.vision += 11; base.ballControl += 9; base.defensiveAwareness += 9;
  } else if (["No-Nonsense Defender", "Last Man"].includes(arc)) {
    base.strength += 16; base.tackling += 14; base.aggression += 14; base.heading += 11; base.dribbling -= 6; base.passing -= 5;
  } else if (["Attacking Full Back", "Wing Back", "Crossing Specialist"].includes(arc)) {
    base.crossing += 16; base.stamina += 11; base.pace += 12; base.heading -= 4;
  } else if (arc.includes("Goalkeeper") || arc.includes("Keeper") || arc.includes("Stopper") || ["Penalty Specialist", "Distribution Expert", "Reflex Monster", "Calm Leader"].includes(arc)) {
    base.saves += 12; base.gkDiving += 12; base.gkReflexes += 12; base.gkPositioning += 12; base.gkHandling += 12;
    if (arc === "Sweeper Keeper" || arc === "Distribution Expert") {
      base.gkKicking += 14; base.passing += 10; base.vision += 8;
    }
  }

  for (const key in base) {
    (base as any)[key] = Math.max(10, Math.min(99, (base as any)[key]));
  }

  return base;
};

/**
 * Generates realistic, position-specific attributes calibrated to a target OVR rating
 * while preserving organic per-attribute individuality (no flat clones).
 */
export function generateRealisticAttributes(
  position: string = "ST",
  archetype: string = "Complete Forward",
  targetOvr: number = 78
): Record<string, number> {
  const base = generateBaseAttributes(position, archetype);
  const pos = (position || "ST").toUpperCase();

  let keyStatKeys: string[] = [];
  let nonKeyStatKeys: string[] = [];

  if (["ST", "CF", "STRIKER"].includes(pos)) {
    keyStatKeys = ["finishing", "positioning", "shotPower", "volleys", "pace", "acceleration", "dribbling", "ballControl", "reactions", "composure", "heading", "strength", "jumping", "penalties"];
    nonKeyStatKeys = ["tackling", "slidingTackle", "defensiveAwareness", "interceptions", "gkDiving", "gkReflexes", "gkHandling", "gkPositioning", "gkKicking", "saves"];
  } else if (["RW", "LW", "WING", "WINGER", "LM", "RM", "LF", "RF"].includes(pos)) {
    keyStatKeys = ["pace", "acceleration", "dribbling", "agility", "ballControl", "crossing", "finishing", "positioning", "vision", "passing", "balance", "curve", "reactions", "composure"];
    nonKeyStatKeys = ["tackling", "slidingTackle", "defensiveAwareness", "interceptions", "gkDiving", "gkReflexes", "gkHandling", "gkPositioning", "gkKicking", "saves"];
  } else if (["CAM", "AM"].includes(pos)) {
    keyStatKeys = ["vision", "passing", "longPassing", "ballControl", "dribbling", "longShots", "curve", "freeKicks", "composure", "reactions", "agility", "balance", "positioning", "finishing"];
    nonKeyStatKeys = ["tackling", "slidingTackle", "gkDiving", "gkReflexes", "gkHandling", "gkPositioning", "gkKicking", "saves"];
  } else if (["CM"].includes(pos)) {
    keyStatKeys = ["passing", "longPassing", "vision", "ballControl", "stamina", "reactions", "composure", "dribbling", "tackling", "interceptions", "defensiveAwareness", "longShots"];
    nonKeyStatKeys = ["gkDiving", "gkReflexes", "gkHandling", "gkPositioning", "gkKicking", "saves", "slidingTackle"];
  } else if (["CDM", "DM"].includes(pos)) {
    keyStatKeys = ["tackling", "slidingTackle", "interceptions", "defensiveAwareness", "passing", "longPassing", "stamina", "strength", "reactions", "aggression", "composure", "heading"];
    nonKeyStatKeys = ["finishing", "volleys", "gkDiving", "gkReflexes", "gkHandling", "gkPositioning", "gkKicking", "saves"];
  } else if (["LB", "RB", "LWB", "RWB", "FB"].includes(pos)) {
    keyStatKeys = ["pace", "acceleration", "stamina", "crossing", "tackling", "slidingTackle", "defensiveAwareness", "interceptions", "agility", "dribbling", "passing", "reactions"];
    nonKeyStatKeys = ["finishing", "volleys", "gkDiving", "gkReflexes", "gkHandling", "gkPositioning", "gkKicking", "saves"];
  } else if (["CB"].includes(pos)) {
    keyStatKeys = ["tackling", "slidingTackle", "defensiveAwareness", "interceptions", "heading", "jumping", "strength", "aggression", "reactions", "composure", "passing"];
    nonKeyStatKeys = ["finishing", "dribbling", "volleys", "crossing", "gkDiving", "gkReflexes", "gkHandling", "gkPositioning", "gkKicking", "saves"];
  } else if (["GK"].includes(pos)) {
    keyStatKeys = ["gkDiving", "gkHandling", "gkKicking", "gkPositioning", "gkReflexes", "reactions", "composure", "saves", "jumping"];
    nonKeyStatKeys = ["finishing", "dribbling", "tackling", "crossing", "slidingTackle", "volleys", "longShots"];
  } else {
    keyStatKeys = ["pace", "finishing", "passing", "dribbling", "tackling", "reactions", "composure"];
    nonKeyStatKeys = ["gkDiving", "gkReflexes", "gkHandling", "gkPositioning", "gkKicking", "saves"];
  }

  for (const k of nonKeyStatKeys) {
    if (k.startsWith("gk") || k === "saves") {
      (base as any)[k] = pos === "GK" ? (base as any)[k] : Math.min(20, (base as any)[k]);
    } else {
      (base as any)[k] = Math.min(54, Math.max(15, Math.round((base as any)[k] * (0.48 + Math.random() * 0.25))));
    }
  }

  // Assign random per-attribute affinities so scaling preserves distinct peaks and valleys
  const affinities: Record<string, number> = {};
  for (const k of keyStatKeys) {
    affinities[k] = 0.55 + Math.random() * 0.95; // 0.55x to 1.50x scaling weight
  }

  let attempts = 0;
  let currentCalculated = calculateOvr(base, position);

  while (attempts < 85 && currentCalculated !== targetOvr) {
    const diff = targetOvr - currentCalculated;
    const stepDir = diff > 0 ? 1 : -1;

    for (const k of keyStatKeys) {
      if ((base as any)[k] !== undefined) {
        // Probabilistic weighted step so attributes diverge organically instead of moving in lockstep
        if (Math.random() < affinities[k] * 0.75) {
          const stepMagnitude = Math.abs(diff) > 6 && affinities[k] > 1.05 ? 2 : 1;
          let val = (base as any)[k] + stepDir * stepMagnitude;
          val = Math.max(18, Math.min(99, val));
          (base as any)[k] = val;
        }
      }
    }

    currentCalculated = calculateOvr(base, position);
    if (currentCalculated === targetOvr) break;
    attempts++;
  }

  return base;
}
