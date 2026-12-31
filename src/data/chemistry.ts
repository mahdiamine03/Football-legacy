import { CustomPlayer } from "../types";

export interface ChemistryRule {
  name: string;
  description: string;
  score: number;
  condition: (player: CustomPlayer) => boolean;
}

export const CHEMISTRY_RULES: ChemistryRule[] = [
  {
    name: "Football Evolution (+10 All)",
    description: "Drafted players from 4+ different decades",
    score: 15,
    condition: (p) => {
      const decades = new Set(
        Object.values(p.draftHistory)
          .map((h) => h && Math.floor(h.year / 10) * 10)
          .filter(Boolean),
      );
      return decades.size >= 4;
    },
  },
  {
    name: "Midfield Genius (+15 Vision/Pass)",
    description: "Drafted Messi, Iniesta, and Modrić/Xavi",
    score: 20,
    condition: (p) =>
      hasPlayers(p, ["Lionel Messi", "Andrés Iniesta"]) &&
      (hasPlayers(p, ["Luka Modrić"]) || hasPlayers(p, ["Xavi"])),
  },
  {
    name: "Speed Monster (+15 Pace)",
    description: "Drafted Ronaldo, Bale, and Mbappé/Henry",
    score: 18,
    condition: (p) =>
      hasPlayers(p, ["Cristiano Ronaldo", "Gareth Bale"]) &&
      (hasPlayers(p, ["Kylian Mbappé"]) || hasPlayers(p, ["Thierry Henry"])),
  },
  {
    name: "Defensive Titan (+20 Defense)",
    description: "Drafted Maldini, Beckenbauer, and Van Dijk/Ramos",
    score: 20,
    condition: (p) =>
      hasPlayers(p, ["Paolo Maldini", "Franz Beckenbauer"]) &&
      (hasPlayers(p, ["Virgil van Dijk"]) || hasPlayers(p, ["Sergio Ramos"])),
  },
  {
    name: "Brazilian Magic (+15 Flair)",
    description: "Drafted 3+ of Ronaldinho, Neymar, Rivaldo, Pelé, R9",
    score: 15,
    condition: (p) => {
      const brazilians = [
        "Ronaldinho",
        "Neymar",
        "Rivaldo",
        "Pelé",
        "Ronaldo Nazário",
      ];
      let count = 0;
      brazilians.forEach((b) => {
        if (hasPlayers(p, [b])) count++;
      });
      return count >= 3;
    },
  },
  {
    name: "Total Football (+10 Intel)",
    description: "Drafted 3+ Dutch legends",
    score: 10,
    condition: (p) => getCountBy(p, "nation", "Netherlands") >= 3,
  },
  {
    name: "Galácticos (+10 Prestige)",
    description: "Drafted 4+ Real Madrid legends",
    score: 10,
    condition: (p) => getCountBy(p, "club", "Real Madrid") >= 4,
  },
];

const getCountBy = (
  player: CustomPlayer,
  key: "nation" | "club",
  value: string,
) => {
  const history = Object.values(player.draftHistory);
  let count = 0;
  history.forEach((h) => {
    if (h && h[key] === value) count++;
  });
  return count;
};

const hasPlayers = (player: CustomPlayer, names: string[]) => {
  const historyNames = Object.values(player.draftHistory).map((h) => h?.name);
  return names.every((name) => historyNames.includes(name));
};

export const calculateChemistry = (
  player: CustomPlayer,
): { bonuses: string[]; score: number } => {
  const bonuses: string[] = [];
  let score = 0;

  CHEMISTRY_RULES.forEach((rule) => {
    if (rule.condition(player)) {
      bonuses.push(rule.name);
      score += rule.score;
    }
  });

  return { bonuses, score };
};

export const determineArchetype = (
  attributes: Record<string, number>,
): string => {
  const a = attributes;
  if (a.finishing > 90 && a.heading > 85 && a.strength > 85)
    return "Target Man";
  if (a.finishing > 92 && a.pace > 88 && a.dribbling > 85)
    return "Complete Forward";
  if (a.finishing > 95 && a.positioning > 95) return "Goal Machine";
  if (a.pace > 95 && a.acceleration > 95 && a.dribbling > 90)
    return "Speed Demon";
  if (a.passing > 92 && a.vision > 92 && a.ballControl > 90) return "Playmaker";
  if (a.passing > 85 && a.finishing > 85 && a.stamina > 90 && a.tackling > 80)
    return "Box-to-Box";
  if (a.tackling > 90 && a.defensiveAwareness > 90 && a.stamina > 85)
    return "Defensive Maestro";
  if (a.dribbling > 92 && a.passing > 90 && a.finishing > 85)
    return "False Nine";

  // Averages
  const avg =
    Object.values(a || {}).reduce((sum, val) => sum + val, 0) /
    (Object.keys(a || {}).length || 1);
  if (avg > 90) return "GOAT Candidate";
  if (avg > 85) return "Total Footballer";

  return "Versatile Pro";
};
