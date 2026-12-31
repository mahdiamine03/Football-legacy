import { CustomPlayer } from "../types";
import { RAW_PLAYERS } from "../data/players";

export function getComparisonPlayer(player: CustomPlayer) {
  let closestPlayer = RAW_PLAYERS[0];
  let minDistance = Infinity;

  const playerPos = player.position || "ST";
  
  // Weights for different positions to emphasize key attributes
  const weights: Record<string, Record<string, number>> = {
    "ST": { finishing: 1.5, positioning: 1.2, pace: 1, strength: 1, heading: 1.2 },
    "LW": { pace: 1.5, dribbling: 1.5, crossing: 1, finishing: 1 },
    "RW": { pace: 1.5, dribbling: 1.5, crossing: 1, finishing: 1 },
    "CAM": { passing: 1.5, vision: 1.5, dribbling: 1.2, longShots: 1 },
    "CM": { passing: 1.2, stamina: 1.5, vision: 1.2, ballControl: 1 },
    "CDM": { tackling: 1.5, defensiveAwareness: 1.5, stamina: 1.2, strength: 1.2 },
    "CB": { tackling: 1.5, defensiveAwareness: 1.5, strength: 1.5, heading: 1.2 },
    "LB": { pace: 1.2, stamina: 1.2, crossing: 1, tackling: 1 },
    "RB": { pace: 1.2, stamina: 1.2, crossing: 1, tackling: 1 },
    "GK": { gkDiving: 1.5, gkReflexes: 1.5, gkHandling: 1.2, gkPositioning: 1.2 },
  };

  const currentWeights = weights[playerPos] || { pace: 1, passing: 1, dribbling: 1, tackling: 1 };

  for (const raw of RAW_PLAYERS) {
    // Only compare within same broad position group
    const isAttacker = ["ST", "CF", "LW", "RW"].includes(playerPos);
    const rawIsAttacker = ["ST", "CF", "LW", "RW"].includes(raw.type);
    
    const isMid = ["CAM", "CM", "RM", "LM"].includes(playerPos);
    const rawIsMid = ["CAM", "CM", "RM", "LM", "AM"].includes(raw.type);
    
    const isDef = ["CDM", "CB", "LB", "RB", "LWB", "RWB"].includes(playerPos);
    const rawIsDef = ["DM", "CB", "LB", "RB", "FB"].includes(raw.type);
    
    const isGk = playerPos === "GK";
    const rawIsGk = raw.type === "GK";

    if ((isAttacker && !rawIsAttacker) || 
        (isMid && !rawIsMid) || 
        (isDef && !rawIsDef) || 
        (isGk && !rawIsGk)) {
      continue;
    }

    let distance = 0;
    let matchedAttrs = 0;

    const rawOverrides = (raw.overrides || {}) as any;
    const playerAttrs = (player.attributes || {}) as any;

    for (const [attr, weight] of Object.entries(currentWeights)) {
      const pVal = playerAttrs[attr] || 75;
      // Assume a default of 85 for legends if not provided
      const rVal = rawOverrides[attr] || 85; 
      
      distance += Math.pow(Math.abs(pVal - rVal), 2) * weight;
      matchedAttrs++;
    }

    // Add penalty if the exact position or archetype differs
    if (raw.type !== playerPos && raw.type !== player.archetype) {
      distance += 200; 
    }

    if (matchedAttrs > 0 && distance < minDistance) {
      minDistance = distance;
      closestPlayer = raw;
    }
  }

  return closestPlayer;
}
