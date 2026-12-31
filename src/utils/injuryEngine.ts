import { CustomPlayer, JourneyState, RealInjuryRecord, InjurySeverity } from "../types";

export interface InjuryDefinition {
  name: string;
  category: "Muscular" | "Ligament" | "Bone" | "Joint" | "Head/Other";
  bodyPart: "Knee" | "Hamstring" | "Ankle" | "Foot" | "Groin" | "Calf" | "Shoulder" | "Head" | "Thigh";
  severity: InjurySeverity;
  minDays: number;
  maxDays: number;
  minMatches: number;
  maxMatches: number;
  rehabMethod: string;
  recurrenceVulnerability: number; // 0-100% added risk of re-injury on same body part
  impactDescription: string;
}

export const REAL_INJURY_DATABASE: InjuryDefinition[] = [
  // Muscular Injuries
  {
    name: "Grade 1 Hamstring Strain",
    category: "Muscular",
    bodyPart: "Hamstring",
    severity: "minor",
    minDays: 10,
    maxDays: 20,
    minMatches: 2,
    maxMatches: 4,
    rehabMethod: "Cryotherapy & Active Rest",
    recurrenceVulnerability: 10,
    impactDescription: "Minor muscle fiber micro-tear sustained while accelerating down the wing.",
  },
  {
    name: "Grade 2 Hamstring Muscle Tear",
    category: "Muscular",
    bodyPart: "Hamstring",
    severity: "moderate",
    minDays: 30,
    maxDays: 50,
    minMatches: 5,
    maxMatches: 8,
    rehabMethod: "Targeted Physiotherapy & Isometric Strengthening",
    recurrenceVulnerability: 25,
    impactDescription: "Partial tear of the biceps femoris muscle during a high-speed sprint.",
  },
  {
    name: "Grade 3 Complete Hamstring Avulsion",
    category: "Muscular",
    bodyPart: "Hamstring",
    severity: "severe",
    minDays: 75,
    maxDays: 120,
    minMatches: 12,
    maxMatches: 18,
    rehabMethod: "Surgical Tendon Repair & Hydrotherapy",
    recurrenceVulnerability: 35,
    impactDescription: "Severe complete tendon tear requiring orthopedic surgical re-attachment.",
  },
  {
    name: "Adductor Longus Groin Strain",
    category: "Muscular",
    bodyPart: "Groin",
    severity: "minor",
    minDays: 14,
    maxDays: 28,
    minMatches: 2,
    maxMatches: 5,
    rehabMethod: "Core Stability & Pelvic Alignment Therapy",
    recurrenceVulnerability: 15,
    impactDescription: "Groin muscle over-extension suffered during an explosive change of direction.",
  },
  {
    name: "Calf Muscle (Soleus) Tear",
    category: "Muscular",
    bodyPart: "Calf",
    severity: "moderate",
    minDays: 24,
    maxDays: 45,
    minMatches: 4,
    maxMatches: 7,
    rehabMethod: "Shockwave Therapy & Resistance Band Progression",
    recurrenceVulnerability: 20,
    impactDescription: "Calf muscle strain sustained under heavy fixture congestion.",
  },

  // Ligament & Tendon Injuries
  {
    name: "Anterior Cruciate Ligament (ACL) Rupture",
    category: "Ligament",
    bodyPart: "Knee",
    severity: "catastrophic",
    minDays: 180,
    maxDays: 270,
    minMatches: 24,
    maxMatches: 36,
    rehabMethod: "Patellar Autograft Reconstruction & Long-Term Kinetic Rehab",
    recurrenceVulnerability: 30,
    impactDescription: "Catastrophic rotational knee twist resulting in a full ACL rupture.",
  },
  {
    name: "Medial Collateral Ligament (MCL) Sprain",
    category: "Ligament",
    bodyPart: "Knee",
    severity: "moderate",
    minDays: 35,
    maxDays: 60,
    minMatches: 5,
    maxMatches: 9,
    rehabMethod: "Hinged Knee Brace & Quadriceps Kinetic Loading",
    recurrenceVulnerability: 15,
    impactDescription: "Lateral impact to the outside of the knee causing medial ligament stretch.",
  },
  {
    name: "Lateral Meniscus Cartilage Tear",
    category: "Ligament",
    bodyPart: "Knee",
    severity: "major",
    minDays: 45,
    maxDays: 80,
    minMatches: 8,
    maxMatches: 13,
    rehabMethod: "Keyhole Arthroscopic Meniscectomy",
    recurrenceVulnerability: 20,
    impactDescription: "Knee cartilage tear sustained while pivoting on dry turf.",
  },
  {
    name: "Achilles Tendon Rupture",
    category: "Ligament",
    bodyPart: "Ankle",
    severity: "catastrophic",
    minDays: 190,
    maxDays: 280,
    minMatches: 26,
    maxMatches: 38,
    rehabMethod: "Percutaneous Achilles Repair & Gradual Weight-Bearing Cast",
    recurrenceVulnerability: 30,
    impactDescription: "Sudden explosive push-off causing complete rupture of the Achilles tendon.",
  },
  {
    name: "High Ankle Syndesmosis Sprain",
    category: "Ligament",
    bodyPart: "Ankle",
    severity: "moderate",
    minDays: 30,
    maxDays: 55,
    minMatches: 5,
    maxMatches: 9,
    rehabMethod: "Immobilization Boot & Proprioception Training",
    recurrenceVulnerability: 15,
    impactDescription: "Violent rotational tackle resulting in high ankle ligament damage.",
  },

  // Bone & Joint Injuries
  {
    name: "Fifth Metatarsal Stress Fracture",
    category: "Bone",
    bodyPart: "Foot",
    severity: "major",
    minDays: 60,
    maxDays: 95,
    minMatches: 9,
    maxMatches: 15,
    rehabMethod: "Titanium Screw Fixation & Non-Weight Bearing Cast",
    recurrenceVulnerability: 20,
    impactDescription: "Jones fracture of the outer fifth metatarsal bone from repetitive high impact.",
  },
  {
    name: "Fractured Clavicle (Collarbone)",
    category: "Bone",
    bodyPart: "Shoulder",
    severity: "moderate",
    minDays: 40,
    maxDays: 65,
    minMatches: 6,
    maxMatches: 10,
    rehabMethod: "Sling Support & Laser Bone Healing Therapy",
    recurrenceVulnerability: 5,
    impactDescription: "Heavy fall following an aerial collision causing a cracked collarbone.",
  },
  {
    name: "Shoulder Subluxation & Labrum Tear",
    category: "Joint",
    bodyPart: "Shoulder",
    severity: "moderate",
    minDays: 35,
    maxDays: 60,
    minMatches: 5,
    maxMatches: 9,
    rehabMethod: "Rotator Cuff Stabilization & Conservative Rehab",
    recurrenceVulnerability: 25,
    impactDescription: "Shoulder pop and capsule stretch after getting caught awkwardly in a duel.",
  },

  // Contact / Head
  {
    name: "Concussion Protocol & Whiplash",
    category: "Head/Other",
    bodyPart: "Head",
    severity: "minor",
    minDays: 10,
    maxDays: 18,
    minMatches: 1,
    maxMatches: 3,
    rehabMethod: "Mandatory Step-Wise Neurological Clearance",
    recurrenceVulnerability: 10,
    impactDescription: "Clash of heads in a contested aerial duel resulting in grade 1 concussion.",
  },
  {
    name: "Severe Bone Contusion (Dead Leg)",
    category: "Head/Other",
    bodyPart: "Thigh",
    severity: "minor",
    minDays: 8,
    maxDays: 16,
    minMatches: 1,
    maxMatches: 2,
    rehabMethod: "Cold Compression & Lymphatic Drainage",
    recurrenceVulnerability: 5,
    impactDescription: "Heavy knee-to-quadriceps collision causing deep hematoma and stiffness.",
  },
];

/**
 * Calculates lingering recurrence vulnerability from past injuries
 */
export function calculateVulnerabilityModifier(history: RealInjuryRecord[] = []): number {
  if (!history || history.length === 0) return 0;
  
  // Recent major/catastrophic injuries leave lingering joint/muscle vulnerability
  let extraRisk = 0;
  for (const inj of history.slice(-4)) {
    if (inj.severity === "catastrophic") extraRisk += 8;
    else if (inj.severity === "severe") extraRisk += 5;
    else if (inj.severity === "major") extraRisk += 3;
    else if (inj.severity === "moderate") extraRisk += 1.5;
  }
  return Math.min(25, extraRisk);
}

/**
 * Rolls for a realistic real-world medical injury during season simulation.
 */
export function rollRealInjury(
  player: CustomPlayer,
  state: JourneyState,
  lifestyleProtection: { injuryRiskReduction?: number; injuryRiskIncrease?: number } = {},
  eraInjuryMultiplier: number = 1.0
): RealInjuryRecord | null {
  const hidden = player.hiddenAttributes || ({} as any);
  const stamina = player.attributes?.stamina || 65;
  const fitness = state.fitness ?? 85;
  const history = player.injuryHistory || [];

  const residualVulnerability = calculateVulnerabilityModifier(history);
  const baseRisk = (hidden.injuryRisk || 50) * 0.22;
  const staminaProtection = (stamina - 60) * 0.15;
  const fitnessPenalty = fitness < 50 ? (50 - fitness) * 0.45 : 0;
  const lifestyleMod = ((lifestyleProtection.injuryRiskIncrease || 0) * 40) - ((lifestyleProtection.injuryRiskReduction || 0) * 35);
  
  const totalInjuryProbability = Math.max(
    2.5,
    Math.min(38, (baseRisk - staminaProtection + fitnessPenalty + lifestyleMod + residualVulnerability) * eraInjuryMultiplier * 0.65)
  );

  const roll = Math.random() * 100;
  if (roll > totalInjuryProbability) {
    return null; // Stayed healthy throughout the season!
  }

  // Determine severity tier based on roll depth
  const severityRoll = Math.random() * 100;
  let targetSeverity: InjurySeverity;

  // Catastrophic is very rare (ACL, Achilles ~2.5% of injury occurrences)
  if (severityRoll < 3.0) {
    targetSeverity = "catastrophic";
  } else if (severityRoll < 12.0) {
    targetSeverity = "severe";
  } else if (severityRoll < 32.0) {
    targetSeverity = "major";
  } else if (severityRoll < 68.0) {
    targetSeverity = "moderate";
  } else {
    targetSeverity = "minor";
  }

  // Check if player has recurring body part vulnerability
  const pastBodyParts = history.map((h) => h.bodyPart);
  const recurringDef = REAL_INJURY_DATABASE.find(
    (d) => d.severity === targetSeverity && pastBodyParts.includes(d.bodyPart)
  );

  const pool = REAL_INJURY_DATABASE.filter((d) => d.severity === targetSeverity);
  const def = (recurringDef && Math.random() < 0.4) ? recurringDef : (pool[Math.floor(Math.random() * pool.length)] || REAL_INJURY_DATABASE[0]);

  const daysOut = Math.floor(Math.random() * (def.maxDays - def.minDays + 1)) + def.minDays;
  const matchesMissed = Math.floor(Math.random() * (def.maxMatches - def.minMatches + 1)) + def.minMatches;
  const isRecurring = pastBodyParts.includes(def.bodyPart);

  const injuryRecord: RealInjuryRecord = {
    id: `inj_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
    name: def.name,
    category: def.category,
    severity: def.severity,
    daysOut,
    matchesMissed,
    seasonYear: state.year,
    age: state.age,
    club: typeof state.club === "object" ? state.club.name : (state.club || "Club"),
    rehabMethod: def.rehabMethod,
    isRecurring,
    bodyPart: def.bodyPart,
    impactSummary: def.impactDescription,
    recoveryStatus: def.severity === "catastrophic" || def.severity === "severe" ? "Residual Vulnerability" : "Recovered",
    vulnerabilityPercent: def.recurrenceVulnerability,
  };

  return injuryRecord;
}

/**
 * Calculates injury recurrence risk percentage based on player history
 */
export function calculateInjuryRecurrenceRisk(player: CustomPlayer): {
  riskScore: number;
  riskLevel: "Low" | "Moderate" | "Elevated" | "High";
  vulnerableAreas: string[];
} {
  const history = player.injuryHistory || [];
  const vuln = calculateVulnerabilityModifier(history);
  const hiddenRisk = (player.hiddenAttributes?.injuryRisk || 50) * 0.2;
  const riskScore = Math.min(100, Math.round(vuln * 2 + hiddenRisk));

  let riskLevel: "Low" | "Moderate" | "Elevated" | "High" = "Low";
  if (riskScore > 50) riskLevel = "High";
  else if (riskScore > 35) riskLevel = "Elevated";
  else if (riskScore > 20) riskLevel = "Moderate";

  const vulnerableAreas = Array.from(new Set(history.map((h) => h.bodyPart)));

  return {
    riskScore,
    riskLevel,
    vulnerableAreas,
  };
}

/**
 * Returns color classes for injury severity badge
 */
export function getSeverityTierColor(severity: InjurySeverity): string {
  switch (severity) {
    case "catastrophic":
      return "bg-rose-950/80 text-rose-300 border-rose-600";
    case "severe":
      return "bg-red-950/80 text-red-300 border-red-600";
    case "major":
      return "bg-orange-950/80 text-orange-300 border-orange-600";
    case "moderate":
      return "bg-amber-950/80 text-amber-300 border-amber-600";
    case "minor":
    default:
      return "bg-emerald-950/80 text-emerald-300 border-emerald-600";
  }
}

/**
 * Creates a formatted medical report inbox message
 */
export function generateMedicalInboxReport(injury: RealInjuryRecord, player: CustomPlayer): { subject: string; body: string } {
  const severityBadge = injury.severity.toUpperCase();
  return {
    subject: `🏥 Medical Department Report: ${injury.name} (${injury.daysOut} Days Out)`,
    body: `Club Chief Medical Officer has confirmed the diagnosis for ${player.name}.\n\n` +
      `• Diagnosis: ${injury.name}\n` +
      `• Anatomical Region: ${injury.bodyPart} (${injury.category})\n` +
      `• Severity Tier: ${severityBadge}\n` +
      `• Expected Rehabilitation Duration: ~${injury.daysOut} Days (${injury.matchesMissed} competitive matches missed)\n` +
      `• Prescribed Rehabilitation Protocol: ${injury.rehabMethod}\n` +
      `• Medical Summary: ${injury.impactSummary}\n` +
      (injury.isRecurring ? `⚠️ WARNING: This is an aggregated aggravation of a previous ${injury.bodyPart} issue.\n` : "") +
      `\nThe player will commence targeted rehabilitation immediately with club physios.`,
  };
}
