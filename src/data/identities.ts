export const footballIdentities: Record<string, string[]> = {
  "ST": [
    "Goal Poacher",
    "Complete Forward",
    "Target Man",
    "False 9",
    "Clinical Finisher",
    "Fox in the Box",
    "Big Game Striker",
    "Pressing Forward"
  ],
  "CF": [
    "Goal Poacher",
    "Complete Forward",
    "Target Man",
    "False 9",
    "Clinical Finisher",
    "Fox in the Box",
    "Big Game Striker",
    "Pressing Forward"
  ],
  "LW": [
    "Explosive Winger",
    "Inside Forward",
    "Traditional Winger",
    "Flair Artist",
    "Speed Demon",
    "Chance Creator",
    "Dribbling Specialist",
    "Counter Attack Weapon"
  ],
  "RW": [
    "Explosive Winger",
    "Inside Forward",
    "Traditional Winger",
    "Flair Artist",
    "Speed Demon",
    "Chance Creator",
    "Dribbling Specialist",
    "Counter Attack Weapon"
  ],
  "LM": [
    "Explosive Winger",
    "Inside Forward",
    "Traditional Winger",
    "Flair Artist",
    "Speed Demon",
    "Chance Creator",
    "Dribbling Specialist",
    "Counter Attack Weapon"
  ],
  "RM": [
    "Explosive Winger",
    "Inside Forward",
    "Traditional Winger",
    "Flair Artist",
    "Speed Demon",
    "Chance Creator",
    "Dribbling Specialist",
    "Counter Attack Weapon"
  ],
  "WING": [
    "Explosive Winger",
    "Inside Forward",
    "Traditional Winger",
    "Flair Artist",
    "Speed Demon",
    "Chance Creator",
    "Dribbling Specialist",
    "Counter Attack Weapon"
  ],
  "FB": [
    "Attacking Full Back",
    "Defensive Full Back",
    "Wing Back",
    "Complete Full Back",
    "Crossing Specialist",
    "Inverted Full Back",
    "Pace Machine",
    "Tireless Runner"
  ],
  "CAM": [
    "Playmaker",
    "Advanced Creator",
    "Shadow Striker",
    "Free Roamer",
    "Number 10",
    "Chance Machine",
    "Maestro",
    "Vision Master"
  ],
  "CM": [
    "Box-to-Box",
    "Deep Playmaker",
    "Engine",
    "Tempo Controller",
    "Complete Midfielder",
    "Press Resistant",
    "Tactical Leader",
    "Late Runner"
  ],
  "CDM": [
    "Ball Winner",
    "Anchor",
    "Deep Controller",
    "Destroyer",
    "Holding Midfielder",
    "Defensive Shield",
    "Press Breaker",
    "Tactical Brain"
  ],
  "LB": [
    "Attacking Full Back",
    "Defensive Full Back",
    "Wing Back",
    "Complete Full Back",
    "Crossing Specialist",
    "Inverted Full Back",
    "Pace Machine",
    "Tireless Runner"
  ],
  "LWB": [
    "Attacking Full Back",
    "Defensive Full Back",
    "Wing Back",
    "Complete Full Back",
    "Crossing Specialist",
    "Inverted Full Back",
    "Pace Machine",
    "Tireless Runner"
  ],
  "RB": [
    "Attacking Full Back",
    "Defensive Full Back",
    "Wing Back",
    "Complete Full Back",
    "Crossing Specialist",
    "Inverted Full Back",
    "Pace Machine",
    "Tireless Runner"
  ],
  "RWB": [
    "Attacking Full Back",
    "Defensive Full Back",
    "Wing Back",
    "Complete Full Back",
    "Crossing Specialist",
    "Inverted Full Back",
    "Pace Machine",
    "Tireless Runner"
  ],
  "CB": [
    "Ball Playing Defender",
    "No-Nonsense Defender",
    "Sweeper",
    "Stopper",
    "Aerial Monster",
    "Defensive General",
    "Physical Wall",
    "Last Man"
  ],
  "GK": [
    "Shot Stopper",
    "Sweeper Keeper",
    "Penalty Specialist",
    "Commanding Goalkeeper",
    "Distribution Expert",
    "Reflex Monster",
    "Calm Leader",
    "Big Match Goalkeeper"
  ]
};

export const getIdentityMatchModifiers = (arc: string) => {
  let goalMult = 1.0;
  let assistMult = 1.0;
  let ratingBonus = 0;

  const a = (arc || "").toLowerCase();

  if (a.includes("poacher") || a.includes("clinical") || a.includes("fox in the box") || a.includes("goal machine") || a.includes("sniper")) {
    goalMult = 1.25;
    assistMult = 0.65; // Realistic assists for poachers (layoffs, rebounds, short passes)
  } else if (a.includes("target man") || a.includes("complete") || a.includes("false 9") || a.includes("superstar") || a.includes("no. 9") || a.includes("deep-lying")) {
    goalMult = 1.20;
    assistMult = 1.05; // High link-up assist multiplier
  } else if (a.includes("inside forward") || a.includes("inverted") || a.includes("speedster") || a.includes("advanced forward")) {
    goalMult = 1.18;
    assistMult = 0.85;
  } else if (a.includes("playmaker") || a.includes("visionary") || a.includes("no. 10") || a.includes("architect")) {
    goalMult = 0.75;
    assistMult = 1.35;
  } else if (a.includes("winger") || a.includes("crosser")) {
    goalMult = 0.90;
    assistMult = 1.25;
  } else if (a.includes("engine") || a.includes("box-to-box")) {
    goalMult = 0.85;
    assistMult = 0.90;
    if (Math.random() > 0.5) ratingBonus = 0.2;
  } else if (a.includes("defender") || a.includes("stopper") || a.includes("destroyer") || a.includes("anchor")) {
    goalMult = 0.35;
    assistMult = 0.35;
  } else if (a.includes("keeper") || a.includes("goalkeeper") || a.includes("shot-stopper")) {
    goalMult = 0.0;
    assistMult = 0.05;
  }

  return { goalMult, assistMult, ratingBonus };
};

export const getIdentitiesForPosition = (pos: string, height?: number, weight?: number): string[] => {
  return footballIdentities[pos] || footballIdentities["CM"];
};

export const checkIdentityPhysicalRequirements = (id: string, height: number, weight: number): { valid: boolean, reason?: string } => {
  // Too big/heavy for speed-based traits
  if (["Explosive Winger", "Speed Demon", "Pace Machine", "Counter Attack Weapon"].includes(id) && (height > 188 || weight > 85)) {
    return { valid: false, reason: "Too tall/heavy for speed-based traits (Max 188cm / 85kg)." };
  }
  // Too small/light for physical/target traits
  if (["Target Man", "Physical Wall", "Aerial Monster", "Complete Forward"].includes(id) && (height < 182 || weight < 78)) {
    return { valid: false, reason: "Too short/light for physical traits (Min 182cm / 78kg)." };
  }
  // Dribblers usually aren't giant
  if (["Flair Artist", "Dribbling Specialist", "Inside Forward", "Fox in the Box"].includes(id) && (height > 192 || weight > 88)) {
    return { valid: false, reason: "Too tall/heavy for agile dribbling traits (Max 192cm / 88kg)." };
  }
  return { valid: true };
};

export const applyIdentityAttributes = (player: any) => {
  const arc = player.archetype || "";
  
  // Strikers & Finishers
  if (["Goal Poacher", "Clinical Finisher", "Fox in the Box", "Poacher"].includes(arc)) {
    player.attributes.finishing = Math.min(99, player.attributes.finishing + 6);
    player.attributes.positioning = Math.min(99, player.attributes.positioning + 5);
    player.hiddenAttributes.clutchFactor = Math.min(99, player.hiddenAttributes.clutchFactor + 3);
  } else if (["Big Game Striker", "Big Match Goalkeeper"].includes(arc)) {
    player.attributes.finishing = Math.min(99, player.attributes.finishing + 4);
    player.hiddenAttributes.clutchFactor = Math.min(99, player.hiddenAttributes.clutchFactor + 12);
  } else if (["Complete Forward", "Target Man", "Aerial Monster"].includes(arc)) {
    player.attributes.finishing = Math.min(99, player.attributes.finishing + 4);
    player.attributes.strength = Math.min(99, player.attributes.strength + 4);
    player.attributes.heading = Math.min(99, player.attributes.heading + 6);
  } else if (["False 9", "Playmaker", "Advanced Creator", "Number 10", "Chance Machine", "Maestro", "Vision Master", "Deep Playmaker"].includes(arc)) {
    player.attributes.passing = Math.min(99, player.attributes.passing + 6);
    player.attributes.vision = Math.min(99, player.attributes.vision + 6);
    player.attributes.ballControl = Math.min(99, player.attributes.ballControl + 4);
  } else if (["Explosive Winger", "Speed Demon", "Pace Machine", "Counter Attack Weapon"].includes(arc)) {
    player.attributes.pace = Math.min(99, player.attributes.pace + 7);
    player.attributes.acceleration = Math.min(99, player.attributes.acceleration + 6);
    player.attributes.agility = Math.min(99, player.attributes.agility + 5);
  } else if (["Inside Forward", "Flair Artist", "Dribbling Specialist", "Dribbling Wizard"].includes(arc)) {
    player.attributes.dribbling = Math.min(99, player.attributes.dribbling + 7);
    player.attributes.agility = Math.min(99, player.attributes.agility + 5);
    player.attributes.balance = Math.min(99, player.attributes.balance + 4);
  } else if (["Engine", "Box-to-Box", "Tireless Runner", "Tempo Controller"].includes(arc)) {
    player.attributes.stamina = Math.min(99, player.attributes.stamina + 8);
    player.attributes.tackling = Math.min(99, player.attributes.tackling + 4);
    player.hiddenAttributes.consistency = Math.min(99, player.hiddenAttributes.consistency + 5);
  } else if (["Ball Winner", "Anchor", "Destroyer", "Defensive Shield", "No-Nonsense Defender", "Physical Wall", "Stopper"].includes(arc)) {
    player.attributes.defensiveAwareness = Math.min(99, player.attributes.defensiveAwareness + 8);
    player.attributes.tackling = Math.min(99, player.attributes.tackling + 6);
    player.attributes.strength = Math.min(99, player.attributes.strength + 5);
  } else if (["Ball Playing Defender", "Sweeper", "Deep Controller"].includes(arc)) {
    player.attributes.defensiveAwareness = Math.min(99, player.attributes.defensiveAwareness + 5);
    player.attributes.passing = Math.min(99, player.attributes.passing + 6);
    player.attributes.vision = Math.min(99, player.attributes.vision + 5);
  } else if (["Attacking Full Back", "Wing Back", "Crossing Specialist"].includes(arc)) {
    player.attributes.crossing = Math.min(99, player.attributes.crossing + 7);
    player.attributes.stamina = Math.min(99, player.attributes.stamina + 5);
    player.attributes.pace = Math.min(99, player.attributes.pace + 4);
  } else if (arc.includes("Goalkeeper") || arc.includes("Keeper") || arc.includes("Stopper") || ["Penalty Specialist", "Distribution Expert", "Reflex Monster", "Calm Leader"].includes(arc)) {
    player.attributes.defensiveAwareness = Math.min(99, player.attributes.defensiveAwareness + 6);
    player.attributes.agility = Math.min(99, player.attributes.agility + 5);
    if (arc === "Sweeper Keeper" || arc === "Distribution Expert") {
      player.attributes.passing = Math.min(99, player.attributes.passing + 15);
      player.attributes.vision = Math.min(99, player.attributes.vision + 12);
    }
  }
};
