import { CustomPlayer, PositionRetraining } from "../types";
import { calculateOvr } from "./ovrSystem";
import { getPositionalRatings } from "./positionalRatings";

export interface PositionTransitionProfile {
  targetPosition: string;
  name: string;
  category: "Attack" | "Midfield" | "Defense";
  realLifeExamples: string;
  tacticalStyle: string;
  keyAttributes: string[];
}

export const POSITION_TRANSITION_MAP: Record<string, PositionTransitionProfile[]> = {
  ST: [
    {
      targetPosition: "CF",
      name: "Centre Forward (False 9)",
      category: "Attack",
      realLifeExamples: "Lionel Messi, Karim Benzema, Roberto Firmino",
      tacticalStyle: "Drops into midfield pockets to create overloads and link play.",
      keyAttributes: ["Vision", "Passing", "Ball Control", "Finishing"],
    },
    {
      targetPosition: "LW",
      name: "Left Winger (Inverted Forward)",
      category: "Attack",
      realLifeExamples: "Thierry Henry, Kylian Mbappé",
      tacticalStyle: "Cuts inside onto dominant right foot from wide left channels.",
      keyAttributes: ["Pace", "Dribbling", "Finishing", "Agility"],
    },
    {
      targetPosition: "RW",
      name: "Right Winger",
      category: "Attack",
      realLifeExamples: "Mohamed Salah, Rodrygo",
      tacticalStyle: "Exploits wide spaces to stretch backlines and attack half-spaces.",
      keyAttributes: ["Pace", "Crossing", "Dribbling", "Positioning"],
    },
    {
      targetPosition: "CAM",
      name: "Central Attacking Midfielder",
      category: "Midfield",
      realLifeExamples: "Harry Kane, Wayne Rooney",
      tacticalStyle: "Operates as the primary creative playmaker behind a front line.",
      keyAttributes: ["Passing", "Vision", "Long Shots", "Composure"],
    },
  ],
  LW: [
    {
      targetPosition: "ST",
      name: "Striker / Number 9",
      category: "Attack",
      realLifeExamples: "Cristiano Ronaldo, Thierry Henry, Pierre-Emerick Aubameyang",
      tacticalStyle: "Transitions from wide threat to primary central goalscorer.",
      keyAttributes: ["Finishing", "Positioning", "Shot Power", "Heading"],
    },
    {
      targetPosition: "CAM",
      name: "Central Attacking Midfielder (10)",
      category: "Midfield",
      realLifeExamples: "Eden Hazard, Ronaldinho, Neymar Jr.",
      tacticalStyle: "Given free creative reign in the central #10 zone.",
      keyAttributes: ["Vision", "Passing", "Ball Control", "Dribbling"],
    },
    {
      targetPosition: "RW",
      name: "Right Winger (Flank Swap)",
      category: "Attack",
      realLifeExamples: "Leroy Sané, Ousmane Dembélé",
      tacticalStyle: "Switches to right flank for direct crossing or touchline beating.",
      keyAttributes: ["Crossing", "Pace", "Dribbling", "Acceleration"],
    },
    {
      targetPosition: "LM",
      name: "Wide Left Midfielder",
      category: "Midfield",
      realLifeExamples: "Ryan Giggs, David Silva",
      tacticalStyle: "Balanced two-way wide midfielder tracking back and maintaining shape.",
      keyAttributes: ["Crossing", "Stamina", "Passing", "Defensive Awareness"],
    },
  ],
  RW: [
    {
      targetPosition: "ST",
      name: "Striker / Central Forward",
      category: "Attack",
      realLifeExamples: "Mohamed Salah, Son Heung-min",
      tacticalStyle: "Central goal threat exploiting direct vertical runs behind CBs.",
      keyAttributes: ["Finishing", "Positioning", "Composure", "Pace"],
    },
    {
      targetPosition: "CAM",
      name: "Central Attacking Midfielder (10)",
      category: "Midfield",
      realLifeExamples: "Lionel Messi, Bernardo Silva, Phil Foden",
      tacticalStyle: "Conducts team possession and orchestrates tempo centrally.",
      keyAttributes: ["Vision", "Passing", "Agility", "Ball Control"],
    },
    {
      targetPosition: "LW",
      name: "Left Winger (Flank Swap)",
      category: "Attack",
      realLifeExamples: "Gareth Bale, Angel Di Maria",
      tacticalStyle: "Switches to opposite wing to offer inverted shooting threat.",
      keyAttributes: ["Pace", "Dribbling", "Curve", "Finishing"],
    },
    {
      targetPosition: "RM",
      name: "Wide Right Midfielder",
      category: "Midfield",
      realLifeExamples: "David Beckham",
      tacticalStyle: "Master crosser and workhorse down the right touchline.",
      keyAttributes: ["Crossing", "Stamina", "Passing", "Vision"],
    },
  ],
  CAM: [
    {
      targetPosition: "CM",
      name: "Central Midfielder (8)",
      category: "Midfield",
      realLifeExamples: "Luka Modrić, Andres Iniesta, Kevin De Bruyne",
      tacticalStyle: "Complete box-to-box midfielder linking defense with attack.",
      keyAttributes: ["Passing", "Stamina", "Long Passing", "Tackling"],
    },
    {
      targetPosition: "ST",
      name: "Striker / Second Striker",
      category: "Attack",
      realLifeExamples: "Antoine Griezmann, Thomas Müller",
      tacticalStyle: "Operates in the shadow of the defensive line to finish moves.",
      keyAttributes: ["Finishing", "Positioning", "Composure", "Volleys"],
    },
    {
      targetPosition: "LW",
      name: "Left Winger (Inverted Playmaker)",
      category: "Attack",
      realLifeExamples: "Philippe Coutinho, Isco",
      tacticalStyle: "Cuts inside from left flank into central playmaking pockets.",
      keyAttributes: ["Dribbling", "Curve", "Agility", "Passing"],
    },
    {
      targetPosition: "CDM",
      name: "Deep-Lying Playmaker (Regista)",
      category: "Midfield",
      realLifeExamples: "Andrea Pirlo, Cesc Fàbregas",
      tacticalStyle: "Orchestrates from the base of midfield with unmatched passing range.",
      keyAttributes: ["Long Passing", "Vision", "Interceptions", "Composure"],
    },
  ],
  CM: [
    {
      targetPosition: "CAM",
      name: "Attacking Midfielder (10)",
      category: "Midfield",
      realLifeExamples: "Frank Lampard, Paul Pogba",
      tacticalStyle: "Arrives late into penalty box to score and unlock defenses.",
      keyAttributes: ["Vision", "Finishing", "Long Shots", "Ball Control"],
    },
    {
      targetPosition: "CDM",
      name: "Defensive Midfielder (6)",
      category: "Midfield",
      realLifeExamples: "Toni Kroos, Sergio Busquets, Rodri",
      tacticalStyle: "Screens the defensive backline and resets possession securely.",
      keyAttributes: ["Defensive Awareness", "Interceptions", "Tackling", "Passing"],
    },
  ],
  CDM: [
    {
      targetPosition: "CB",
      name: "Ball-Playing Centre Back",
      category: "Defense",
      realLifeExamples: "Javier Mascherano, John Stones, Declan Rice",
      tacticalStyle: "Steps into defense to provide elite passing out from the back.",
      keyAttributes: ["Defensive Awareness", "Tackling", "Heading", "Strength"],
    },
    {
      targetPosition: "CM",
      name: "Box-to-Box Midfielder (8)",
      category: "Midfield",
      realLifeExamples: "N'Golo Kanté, Arturo Vidal",
      tacticalStyle: "High-intensity engine breaking up play and driving forward.",
      keyAttributes: ["Stamina", "Passing", "Dribbling", "Pace"],
    },
  ],
  LB: [
    {
      targetPosition: "LWB",
      name: "Left Wing-Back",
      category: "Defense",
      realLifeExamples: "Alphonso Davies, Marcelo",
      tacticalStyle: "Attacking wide defender providing overlapping width and crosses.",
      keyAttributes: ["Pace", "Crossing", "Stamina", "Dribbling"],
    },
    {
      targetPosition: "CB",
      name: "Left Centre Back (in back 3)",
      category: "Defense",
      realLifeExamples: "David Alaba, Josko Gvardiol",
      tacticalStyle: "Combines defensive solidity with agile recovery speed and passing.",
      keyAttributes: ["Defensive Awareness", "Tackling", "Strength", "Heading"],
    },
    {
      targetPosition: "LM",
      name: "Left Midfielder / Winger",
      category: "Midfield",
      realLifeExamples: "Gareth Bale",
      tacticalStyle: "Converted attacking winger utilizing pace and left-footed whip.",
      keyAttributes: ["Pace", "Crossing", "Finishing", "Dribbling"],
    },
  ],
  RB: [
    {
      targetPosition: "RWB",
      name: "Right Wing-Back",
      category: "Defense",
      realLifeExamples: "Achraf Hakimi, Trent Alexander-Arnold",
      tacticalStyle: "High-flying offensive wingback acting as an auxiliary playmaker.",
      keyAttributes: ["Crossing", "Passing", "Pace", "Stamina"],
    },
    {
      targetPosition: "CB",
      name: "Right Centre Back",
      category: "Defense",
      realLifeExamples: "Sergio Ramos, Jules Koundé",
      tacticalStyle: "Moves inside to dominate aerial duels and physical contests.",
      keyAttributes: ["Defensive Awareness", "Tackling", "Heading", "Jumping"],
    },
    {
      targetPosition: "CDM",
      name: "Inverted Fullback / Midfielder",
      category: "Midfield",
      realLifeExamples: "Joshua Kimmich, Philipp Lahm",
      tacticalStyle: "Tucks inside to form a midfield pivot during build-up.",
      keyAttributes: ["Passing", "Vision", "Defensive Awareness", "Composure"],
    },
  ],
  CB: [
    {
      targetPosition: "CDM",
      name: "Defensive Midfield Destroyer",
      category: "Midfield",
      realLifeExamples: "Fernando Hierro, Marcel Desailly, Marquinhos",
      tacticalStyle: "Anchor in front of defense shielding the penalty area.",
      keyAttributes: ["Tackling", "Interceptions", "Strength", "Passing"],
    },
    {
      targetPosition: "RB",
      name: "Defensive Right Back",
      category: "Defense",
      realLifeExamples: "Benjamin Pavard, Branislav Ivanovic",
      tacticalStyle: "Locks down the right flank against tricky wingers.",
      keyAttributes: ["Tackling", "Defensive Awareness", "Stamina", "Pace"],
    },
  ],
};

/**
 * Returns available compatible retraining positions for the player's current position.
 */
export function getCompatibleRetrainingPositions(currentPos: string): PositionTransitionProfile[] {
  const norm = (currentPos || "ST").toUpperCase();
  if (POSITION_TRANSITION_MAP[norm]) {
    return POSITION_TRANSITION_MAP[norm];
  }
  // Fallbacks for equivalent designations
  if (norm === "CF") return POSITION_TRANSITION_MAP["ST"];
  if (norm === "LWB") return POSITION_TRANSITION_MAP["LB"];
  if (norm === "RWB") return POSITION_TRANSITION_MAP["RB"];
  if (norm === "LM") return POSITION_TRANSITION_MAP["LW"];
  if (norm === "RM") return POSITION_TRANSITION_MAP["RW"];
  return POSITION_TRANSITION_MAP["ST"];
}

/**
 * Calculates suitability and projected OVR for target position.
 */
export function calculatePositionSuitability(
  player: CustomPlayer,
  targetPos: string
): {
  projectedOvr: number;
  currentOvr: number;
  suitabilityScore: number; // 0 to 100
  deltaOvr: number;
} {
  const currentPos = player.position || "ST";
  const atts = player.attributes || {};
  const currentOvr = calculateOvr(atts, currentPos);
  const projectedOvr = calculateOvr(atts, targetPos);
  const deltaOvr = projectedOvr - currentOvr;

  // Suitability calculation: base 70 + delta bonus
  let suitabilityScore = Math.min(100, Math.max(30, 75 + (deltaOvr * 5)));

  return {
    projectedOvr,
    currentOvr,
    suitabilityScore,
    deltaOvr,
  };
}

/**
 * Performs immediate position switch or confirms completed retraining.
 */
export function completePositionChange(
  player: CustomPlayer,
  newPosition: string
): {
  updatedPlayer: CustomPlayer;
  oldPosition: string;
  newOvr: number;
  headline: string;
} {
  const oldPosition = player.position || "ST";
  const newOvr = calculateOvr(player.attributes, newPosition);
  
  // Add old position to secondaryPositions if not already there
  const secondaryPositions = [...(player.secondaryPositions || [])];
  if (!secondaryPositions.includes(oldPosition)) {
    secondaryPositions.push(oldPosition);
  }

  const updatedPlayer: CustomPlayer = {
    ...player,
    position: newPosition,
    ovr: newOvr,
    secondaryPositions,
    positionRetraining: null,
  };

  const headline = `🔄 TACTICAL TRANSFORMATION: ${player.name} officially transitions from ${oldPosition} to ${newPosition} (New OVR: ${newOvr})!`;

  return {
    updatedPlayer,
    oldPosition,
    newOvr,
    headline,
  };
}
