import { CustomPlayer, PlaystyleTrait, JourneyState } from "../types";

export const MASTER_PLAYSTYLE_TRAITS: PlaystyleTrait[] = [
  // Scoring
  {
    id: "finesse_shot",
    name: "Finesse Shot",
    category: "Scoring",
    description: "Curls bending finishes into the far corner with devastating precision and whip.",
    icon: "🎯",
    requiredAttributes: { finishing: 80, curve: 78 },
    recommendedPositions: ["ST", "CF", "LW", "RW", "CAM"],
    inGameEffect: "+15% scoring conversion on angled shots and curling attempts.",
  },
  {
    id: "power_header",
    name: "Power Header",
    category: "Scoring",
    description: "Dominates aerial crosses with bullet headers and explosive leap timing.",
    icon: "💥",
    requiredAttributes: { heading: 82, jumping: 78, strength: 75 },
    recommendedPositions: ["ST", "CB"],
    inGameEffect: "+15% heading goal rate from crosses and set pieces.",
  },
  {
    id: "dead_ball_specialist",
    name: "Dead Ball Specialist",
    category: "Scoring",
    description: "Lethal threat from direct free-kicks, curving strikes over the wall into top bins.",
    icon: "🪄",
    requiredAttributes: { freeKick: 82, curve: 80 },
    recommendedPositions: ["CAM", "CM", "LW", "RW", "LB", "RB"],
    inGameEffect: "Guarantees 2-5 direct free-kick goals per season.",
  },
  {
    id: "long_ranger",
    name: "Long Ranger",
    category: "Scoring",
    description: "Unleashes venomous, dipping strikes from 25+ yards out that catch keepers off-guard.",
    icon: "🚀",
    requiredAttributes: { longShots: 82, shotPower: 84 },
    recommendedPositions: ["CAM", "CM", "CDM", "ST"],
    inGameEffect: "+18% conversion on outside-the-box attempts.",
  },
  {
    id: "acrobatic_finisher",
    name: "Acrobatic Finisher",
    category: "Scoring",
    description: "Executes spectacular bicycle kicks, volleys, and scorpion finishes from awkward angles.",
    icon: "🤸",
    requiredAttributes: { volleys: 80, agility: 80 },
    recommendedPositions: ["ST", "CF", "LW", "RW"],
    inGameEffect: "High probability of generating viral GOTY-candidate goals.",
  },

  // Playmaking
  {
    id: "incisive_pass",
    name: "Incisive Pass",
    category: "Playmaking",
    description: "Threads defense-splitting ground through-balls straight into the stride of forwards.",
    icon: "⚡",
    requiredAttributes: { vision: 82, passing: 82 },
    recommendedPositions: ["CAM", "CM", "ST", "CF"],
    inGameEffect: "+22% key passes completed and +15% season assists.",
  },
  {
    id: "whipped_crosser",
    name: "Whipped Crosser",
    category: "Playmaking",
    description: "Delivers vicious, swerving crosses with pinpoint accuracy to back post runners.",
    icon: "🌀",
    requiredAttributes: { crossing: 82, curve: 78 },
    recommendedPositions: ["LW", "RW", "LM", "RM", "LB", "RB", "LWB", "RWB"],
    inGameEffect: "+25% crossing completion and massive assist generation from wide areas.",
  },
  {
    id: "long_ball_maestro",
    name: "Long Ball Maestro",
    category: "Playmaking",
    description: "Pings 60-yard diagonal switches and pinpoint lofted balls to switch play.",
    icon: "📡",
    requiredAttributes: { longPassing: 83, vision: 80 },
    recommendedPositions: ["CM", "CDM", "CB"],
    inGameEffect: "Dictates match tempo and unlocks deep playmaking counters.",
  },
  {
    id: "tiki_taka_master",
    name: "Tiki-Taka Master",
    category: "Playmaking",
    description: "Operates with lightning 1-touch one-twos in tight central spaces.",
    icon: "🔄",
    requiredAttributes: { passing: 85, ballControl: 84, composure: 80 },
    recommendedPositions: ["CAM", "CM", "CDM"],
    inGameEffect: "Boosts team possession rate and raises player pass accuracy to 91%+.",
  },

  // Dribbling & Agility
  {
    id: "technical_dribbler",
    name: "Technical Dribbler",
    category: "Dribbling",
    description: "Glides through packed defensive blocks with close ball control and body feints.",
    icon: "👟",
    requiredAttributes: { dribbling: 84, ballControl: 84, agility: 80 },
    recommendedPositions: ["LW", "RW", "CAM", "ST"],
    inGameEffect: "+20% successful dribbles per game; wins crucial free-kicks.",
  },
  {
    id: "speedster",
    name: "Speedster (Rapid)",
    category: "Dribbling",
    description: "Blistering top-end pace and explosive burst that leaves fullbacks in the dust.",
    icon: "⚡",
    requiredAttributes: { pace: 86, acceleration: 86 },
    recommendedPositions: ["LW", "RW", "ST", "LB", "RB"],
    inGameEffect: "Generates solo breakaway counters.",
    isPhysicalPaceBased: true,
    fadesWithAge: true,
  },
  {
    id: "press_resistant",
    name: "Press Resistant",
    category: "Dribbling",
    description: "Shields the ball under intense multi-man pressure without turning it over.",
    icon: "🧱",
    requiredAttributes: { ballControl: 84, balance: 82, composure: 82 },
    recommendedPositions: ["CM", "CDM", "CAM"],
    inGameEffect: "Cuts midfield turnover rate by 40% and boosts match rating stability.",
  },

  // Defending
  {
    id: "interceptor",
    name: "Interceptor",
    category: "Defending",
    description: "Reads opposing passing intentions before they develop, cutting off passing lanes.",
    icon: "🛑",
    requiredAttributes: { interceptions: 82, defensiveAwareness: 80 },
    recommendedPositions: ["CB", "CDM", "LB", "RB"],
    inGameEffect: "+25% interceptions per match; anchors team defensive counter prevention.",
  },
  {
    id: "bruiser_enforcer",
    name: "Bruiser / Enforcer",
    category: "Defending",
    description: "Imposes overpowering physical presence, pushing attackers off the ball in shoulder duels.",
    icon: "🛡️",
    requiredAttributes: { strength: 84, aggression: 82, tackling: 78 },
    recommendedPositions: ["CB", "CDM"],
    inGameEffect: "+20% ground duels won; intimidates opposing forwards.",
  },
  {
    id: "aerial_fortress",
    name: "Aerial Fortress",
    category: "Defending",
    description: "Unbeatable in defensive aerial clearances, repelling crosses with authority.",
    icon: "🏰",
    requiredAttributes: { heading: 84, jumping: 82, strength: 80 },
    recommendedPositions: ["CB"],
    inGameEffect: "Cuts conceded corner goals by 50% and elevates team clean sheet odds.",
  },

  // Mental / Leadership
  {
    id: "leadership",
    name: "Leadership",
    category: "Mental",
    description: "Vocal leader who rallies teammates during deficits and commands team discipline.",
    icon: "👑",
    requiredAttributes: { composure: 82 },
    recommendedPositions: ["CB", "CM", "GK", "ST"],
    inGameEffect: "Boosts teammate performance by +10% and improves club locker-room cohesion.",
  },
  {
    id: "deep_lying_maestro",
    name: "Deep-Lying Maestro (Veteran Evolution)",
    category: "Mental",
    description: "Evolved veteran role: Dictates the entire match tempo from deep with supreme football IQ.",
    icon: "🧠",
    requiredAttributes: { passing: 82, vision: 82, composure: 84 },
    recommendedPositions: ["CM", "CDM", "CAM"],
    inGameEffect: "Maintains elite world-class performance and ratings even after losing physical speed.",
  },
  {
    id: "fox_in_the_box",
    name: "Fox In The Box (Veteran Evolution)",
    category: "Scoring",
    description: "Evolved veteran poacher: Supreme penalty box movement, converting half-chances instinctively.",
    icon: "🦊",
    requiredAttributes: { finishing: 84, positioning: 85, composure: 82 },
    recommendedPositions: ["ST", "CF"],
    inGameEffect: "Maintains high goal output in veteran years without relying on sprint pace.",
  },
];

/**
 * Checks which new traits the player qualifies for or has progressed.
 */
export function checkPlaystyleEvolution(
  player: CustomPlayer,
  state: JourneyState
): {
  developedTraits: string[];
  fadedTraits: string[];
  updatedTraits: string[];
  notes: string[];
} {
  const currentTraits = [...(player.traits || [])];
  const retiredTraits = [...(player.retiredTraits || [])];
  const atts = player.attributes || ({} as any);
  const age = state.age || 20;

  const developedTraits: string[] = [];
  const fadedTraits: string[] = [];
  const notes: string[] = [];

  // 1. Check Trait Development (unlocking traits when player reaches required attributes)
  for (const traitDef of MASTER_PLAYSTYLE_TRAITS) {
    if (currentTraits.includes(traitDef.name) || retiredTraits.includes(traitDef.name)) {
      continue;
    }

    // Check if attributes meet requirements
    let meetsRequirements = true;
    for (const [attrKey, minVal] of Object.entries(traitDef.requiredAttributes)) {
      if ((atts[attrKey] || 0) < minVal) {
        meetsRequirements = false;
        break;
      }
    }

    // Check if XP threshold was reached via training
    const traitXP = (player.playstyleXP && player.playstyleXP[traitDef.name]) || 0;
    const meetsXP = traitXP >= 100;

    if (meetsRequirements || meetsXP) {
      currentTraits.push(traitDef.name);
      developedTraits.push(traitDef.name);
      notes.push(`✨ PLAYSTYLE EVOLUTION: Unlocked trait "${traitDef.name}" (${traitDef.description})`);
    }
  }

  // 2. Check Trait Fading (Age-related physical pace decline past age 31)
  if (age >= 31) {
    const pace = atts.pace || 70;
    const accel = atts.acceleration || 70;

    if (currentTraits.includes("Speedster") && (pace < 78 || accel < 78)) {
      // Remove Speedster
      const idx = currentTraits.indexOf("Speedster");
      if (idx > -1) {
        currentTraits.splice(idx, 1);
        retiredTraits.push("Speedster");
        fadedTraits.push("Speedster");
        notes.push(`⏳ PLAYSTYLE ADAPTATION: As sprint pace naturally declined with age, "Speedster" was retired.`);

        // If high finishing/positioning, adapt into Fox in the box or Deep Playmaker
        if (atts.finishing >= 80 && !currentTraits.includes("Fox In The Box (Veteran Evolution)")) {
          currentTraits.push("Fox In The Box (Veteran Evolution)");
          developedTraits.push("Fox In The Box (Veteran Evolution)");
          notes.push(`🧬 EVOLUTION: Adapted into a lethal "Fox In The Box" penalty-box poacher!`);
        } else if (atts.passing >= 80 && !currentTraits.includes("Deep-Lying Maestro (Veteran Evolution)")) {
          currentTraits.push("Deep-Lying Maestro (Veteran Evolution)");
          developedTraits.push("Deep-Lying Maestro (Veteran Evolution)");
          notes.push(`🧬 EVOLUTION: Re-invented role into a masterclass "Deep-Lying Maestro"!`);
        }
      }
    }
  }

  return {
    developedTraits,
    fadedTraits,
    updatedTraits: currentTraits,
    notes,
  };
}
