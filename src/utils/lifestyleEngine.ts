import {
  LifestyleData,
  SpendTier,
  LifestyleCategoryKey,
  CareerArchetype,
  PropertyItem,
  StaffSpecialist,
  FinancialLedger,
  NetWorthPoint,
  Child,
  ChildDNA,
} from "../types/lifestyle";
import { CustomPlayer, JourneyState } from "../types";
import { getEraEconomicFactors } from "./transferEconomics";
import { getCurrency } from "./currency";

export const CATEGORY_LABELS: Record<LifestyleCategoryKey, { title: string; icon: string; desc: string }> = {
  home: { title: "Home & Property", icon: "Home", desc: "Housing quality, comfort, and private recovery facilities." },
  health: { title: "Health & Nutrition", icon: "HeartPulse", desc: "Medical care, organic nutrition, chef, and physical health." },
  training: { title: "Personal Training", icon: "Dumbbell", desc: "Off-pitch coaching, private facilities, and skill work." },
  family: { title: "Family & Upbringing", icon: "Users", desc: "Support for parents, kids, family events, and stability." },
  relationship: { title: "Relationship & Dating", icon: "Heart", desc: "Date nights, gifts, anniversaries, and quality time." },
  entertainment: { title: "Entertainment & Leisure", icon: "Sparkles", desc: "VIP events, hobbies, gaming, and relaxing experiences." },
  fashion: { title: "Fashion & Style", icon: "Shirt", desc: "Designer clothing, watches, stylists, and red carpet looks." },
  travel: { title: "Travel & Vacations", icon: "Plane", desc: "First-class travel, luxury weekend getaways, and retreats." },
  socialLife: { title: "Social Life & VIP", icon: "GlassWater", desc: "Nightlife, dining with celebrities, and host parties." },
  charity: { title: "Charity & Foundation", icon: "HandHeart", desc: "Community projects, youth foundations, and philanthropy." },
  business: { title: "Business & Investments", icon: "Briefcase", desc: "Capital allocation, startups, real estate, and ventures." },
  security: { title: "Security & Privacy", icon: "ShieldCheck", desc: "Bodyguards, secure transport, and privacy measures." },
};

export const TIER_COST_MULTIPLIERS: Record<SpendTier, number> = {
  Low: 0.2,
  Balanced: 1.0,
  High: 2.8,
  Luxury: 6.5,
};

export function getEraAdjustedProperties(year: number = 2024): PropertyItem[] {
  const { feeMod } = getEraEconomicFactors(year);

  if (year < 1980) {
    return [
      {
        id: "prop_apt_studio",
        name: "Victorian Flat near Ground",
        tier: "Low",
        purchasePrice: Math.max(8000, Math.round(180000 * feeMod)),
        annualMaintenance: Math.max(300, Math.round(6000 * feeMod)),
        recoveryEfficiencyBonus: 0.0,
        familyHappinessBonus: 0,
        auraBonus: 0,
        description: "Cozy brick flat walking distance to the stadium.",
        owned: true,
      },
      {
        id: "prop_penthouse_city",
        name: "Capital Townhouse with Garden",
        tier: "Balanced",
        purchasePrice: Math.max(45000, Math.round(1200000 * feeMod)),
        annualMaintenance: Math.max(1500, Math.round(35000 * feeMod)),
        recoveryEfficiencyBonus: 0.015,
        familyHappinessBonus: 10,
        auraBonus: 5,
        description: "Refined multi-story home with private garden and study.",
        owned: false,
      },
      {
        id: "prop_suburban_estate",
        name: "Country Manor & Orchard",
        tier: "High",
        purchasePrice: Math.max(120000, Math.round(3800000 * feeMod)),
        annualMaintenance: Math.max(3500, Math.round(85000 * feeMod)),
        recoveryEfficiencyBonus: 0.025,
        familyHappinessBonus: 25,
        auraBonus: 10,
        description: "Quiet countryside escape with cobblestone driveway and tennis court.",
        owned: false,
      },
      {
        id: "prop_luxury_villa",
        name: "Riviera Summer Villa",
        tier: "High",
        purchasePrice: Math.max(350000, Math.round(9500000 * feeMod)),
        annualMaintenance: Math.max(8000, Math.round(210000 * feeMod)),
        recoveryEfficiencyBonus: 0.035,
        familyHappinessBonus: 35,
        auraBonus: 18,
        description: "Overlooking the Mediterranean with private terrace and sauna.",
        owned: false,
      },
      {
        id: "prop_elite_mansion",
        name: "Historic Country Estate & Stables",
        tier: "Luxury",
        purchasePrice: Math.max(950000, Math.round(28000000 * feeMod)),
        annualMaintenance: Math.max(25000, Math.round(650000 * feeMod)),
        recoveryEfficiencyBonus: 0.05,
        familyHappinessBonus: 50,
        auraBonus: 30,
        description: "Gated estate with horse stables, wine cellar, and private grass pitch.",
        owned: false,
      },
    ];
  }

  if (year < 2000) {
    return [
      {
        id: "prop_apt_studio",
        name: "City Center Modern Flat",
        tier: "Low",
        purchasePrice: Math.max(35000, Math.round(180000 * feeMod)),
        annualMaintenance: Math.max(1200, Math.round(6000 * feeMod)),
        recoveryEfficiencyBonus: 0.0,
        familyHappinessBonus: 0,
        auraBonus: 0,
        description: "Modern apartment close to club facilities.",
        owned: true,
      },
      {
        id: "prop_penthouse_city",
        name: "Luxury Skyline Penthouse",
        tier: "Balanced",
        purchasePrice: Math.max(180000, Math.round(1200000 * feeMod)),
        annualMaintenance: Math.max(5500, Math.round(35000 * feeMod)),
        recoveryEfficiencyBonus: 0.015,
        familyHappinessBonus: 10,
        auraBonus: 5,
        description: "High-rise penthouse with balcony views and underground parking.",
        owned: false,
      },
      {
        id: "prop_suburban_estate",
        name: "Cheshire Gated Footballer Mansion",
        tier: "High",
        purchasePrice: Math.max(550000, Math.round(3800000 * feeMod)),
        annualMaintenance: Math.max(14000, Math.round(85000 * feeMod)),
        recoveryEfficiencyBonus: 0.025,
        familyHappinessBonus: 25,
        auraBonus: 10,
        description: "Gated residence with outdoor pool, tennis court, and security gates.",
        owned: false,
      },
      {
        id: "prop_luxury_villa",
        name: "Mediterranean Seaside Villa",
        tier: "High",
        purchasePrice: Math.max(1400000, Math.round(9500000 * feeMod)),
        annualMaintenance: Math.max(35000, Math.round(210000 * feeMod)),
        recoveryEfficiencyBonus: 0.035,
        familyHappinessBonus: 35,
        auraBonus: 18,
        description: "Oceanfront luxury featuring private hydrotherapy spa and gym.",
        owned: false,
      },
      {
        id: "prop_elite_mansion",
        name: "Grand Renaissance Compound",
        tier: "Luxury",
        purchasePrice: Math.max(3800000, Math.round(28000000 * feeMod)),
        annualMaintenance: Math.max(90000, Math.round(650000 * feeMod)),
        recoveryEfficiencyBonus: 0.05,
        familyHappinessBonus: 50,
        auraBonus: 30,
        description: "World-class compound with private floodlit grass pitch and supercar vault.",
        owned: false,
      },
    ];
  }

  return [
    {
      id: "prop_apt_studio",
      name: "Downtown Starter Apartment",
      tier: "Low",
      purchasePrice: 180000,
      annualMaintenance: 6000,
      recoveryEfficiencyBonus: 0.0,
      familyHappinessBonus: 0,
      auraBonus: 0,
      description: "Compact modern studio close to the club training ground.",
      owned: true,
    },
    {
      id: "prop_penthouse_city",
      name: "Luxury City Penthouse",
      tier: "Balanced",
      purchasePrice: 1200000,
      annualMaintenance: 35000,
      recoveryEfficiencyBonus: 0.015,
      familyHappinessBonus: 10,
      auraBonus: 5,
      description: "High-rise penthouse with skyline views, sauna, and concierge service.",
      owned: false,
    },
    {
      id: "prop_suburban_estate",
      name: "Suburban Family Estate",
      tier: "High",
      purchasePrice: 3800000,
      annualMaintenance: 85000,
      recoveryEfficiencyBonus: 0.025,
      familyHappinessBonus: 25,
      auraBonus: 10,
      description: "Gated estate with lush gardens, tennis court, and high family security.",
      owned: false,
    },
    {
      id: "prop_luxury_villa",
      name: "Mediterranean Coastal Villa",
      tier: "High",
      purchasePrice: 9500000,
      annualMaintenance: 210000,
      recoveryEfficiencyBonus: 0.035,
      familyHappinessBonus: 35,
      auraBonus: 18,
      description: "Oceanfront retreat featuring indoor recovery pool, gym, and private helipad.",
      owned: false,
    },
    {
      id: "prop_elite_mansion",
      name: "Grand Golden Estate & Sports Complex",
      tier: "Luxury",
      purchasePrice: 28000000,
      annualMaintenance: 650000,
      recoveryEfficiencyBonus: 0.05,
      familyHappinessBonus: 50,
      auraBonus: 30,
      description: "World-class compound with private full-sized grass pitch, elite medical wing, and museum hall.",
      owned: false,
    },
  ];
}

export const DEFAULT_PROPERTIES: PropertyItem[] = getEraAdjustedProperties(2024);

export function getEraAdjustedSpecialists(year: number = 2024): StaffSpecialist[] {
  const { wageMod } = getEraEconomicFactors(year);

  return [
    {
      id: "spec_trainer",
      role: year < 1990 ? "Physical Conditioning Trainer" : "Personal Performance Coach",
      name: year < 1985 ? "Bob 'Iron' Miller" : "Marco Rossi",
      annualSalary: Math.max(3500, Math.round(80000 * wageMod)),
      perkDescription: "+3% Training growth & agility retention.",
      fatigueRecoveryBonus: 0.01,
      injuryRiskReduction: 0.01,
      moraleBoost: 1,
    },
    {
      id: "spec_nutritionist",
      role: "Sports Nutritionist",
      name: "Dr. Elena Vance",
      annualSalary: Math.max(4000, Math.round(95000 * wageMod)),
      perkDescription: "+2% Stamina maintenance & optimal metabolic recovery.",
      fatigueRecoveryBonus: 0.015,
      injuryRiskReduction: 0.015,
      moraleBoost: 1,
    },
    {
      id: "spec_chef",
      role: year < 1990 ? "Personal Athlete Chef" : "Michelin Private Chef",
      name: "Chef Jean-Luc",
      annualSalary: Math.max(5000, Math.round(120000 * wageMod)),
      perkDescription: "Tailored organic meals. +2% Fatigue recovery.",
      fatigueRecoveryBonus: 0.02,
      injuryRiskReduction: 0.01,
      moraleBoost: 2,
    },
    {
      id: "spec_physio",
      role: "Physiotherapist",
      name: "Sven Lindqvist",
      annualSalary: Math.max(6000, Math.round(140000 * wageMod)),
      perkDescription: "-3% Injury probability & rapid muscle tissue repair.",
      fatigueRecoveryBonus: 0.02,
      injuryRiskReduction: 0.03,
      moraleBoost: 1,
    },
    {
      id: "spec_psychologist",
      role: year < 1990 ? "Sports Mindset Mentor" : "Sports Psychologist",
      name: "Dr. Aris Thorne",
      annualSalary: Math.max(4500, Math.round(110000 * wageMod)),
      perkDescription: "Clutch composure & +3 Morale during pressure matches.",
      fatigueRecoveryBonus: 0.005,
      injuryRiskReduction: 0.005,
      moraleBoost: 4,
    },
    {
      id: "spec_doctor",
      role: "Sports Medicine Doctor",
      name: "Dr. Hiroshi Sato",
      annualSalary: Math.max(9000, Math.round(220000 * wageMod)),
      perkDescription: "Elite preventive diagnosis & -4% Injury risk.",
      fatigueRecoveryBonus: 0.025,
      injuryRiskReduction: 0.04,
      moraleBoost: 2,
    },
  ];
}

export const DEFAULT_SPECIALISTS: StaffSpecialist[] = getEraAdjustedSpecialists(2024);

export const ARCHETYPE_PRESETS: Record<CareerArchetype, Record<LifestyleCategoryKey, SpendTier>> = {
  Professional: {
    home: "Balanced",
    health: "Luxury",
    training: "Luxury",
    family: "Balanced",
    relationship: "Balanced",
    entertainment: "Low",
    fashion: "Low",
    travel: "Low",
    socialLife: "Low",
    charity: "Balanced",
    business: "Low",
    security: "Balanced",
  },
  Celebrity: {
    home: "Luxury",
    health: "Balanced",
    training: "Balanced",
    family: "Low",
    relationship: "High",
    entertainment: "Luxury",
    fashion: "Luxury",
    travel: "Luxury",
    socialLife: "Luxury",
    charity: "High",
    business: "Balanced",
    security: "Luxury",
  },
  FamilyMan: {
    home: "High",
    health: "High",
    training: "Balanced",
    family: "Luxury",
    relationship: "Luxury",
    entertainment: "Balanced",
    fashion: "Low",
    travel: "High",
    socialLife: "Low",
    charity: "High",
    business: "Low",
    security: "High",
  },
  Businessman: {
    home: "High",
    health: "Balanced",
    training: "Balanced",
    family: "Balanced",
    relationship: "Balanced",
    entertainment: "Balanced",
    fashion: "High",
    travel: "High",
    socialLife: "High",
    charity: "Balanced",
    business: "Luxury",
    security: "High",
  },
  SimpleLegend: {
    home: "Low",
    health: "Balanced",
    training: "High",
    family: "Balanced",
    relationship: "Balanced",
    entertainment: "Low",
    fashion: "Low",
    travel: "Low",
    socialLife: "Low",
    charity: "Balanced",
    business: "Low",
    security: "Low",
  },
};

export function getBaseCategoryAnnualCost(category: LifestyleCategoryKey, wageWeekly: number): number {
  // Weekly wage in thousands € (e.g. 50 = €50,000/week -> €2.6M/year)
  const annualWage = wageWeekly * 52 * 1000;
  // Scaled base category expense (typically 0.5% to 2% of annual salary for Balanced tier)
  const basePercentages: Record<LifestyleCategoryKey, number> = {
    home: 0.025,
    health: 0.015,
    training: 0.018,
    family: 0.02,
    relationship: 0.012,
    entertainment: 0.015,
    fashion: 0.012,
    travel: 0.015,
    socialLife: 0.015,
    charity: 0.01,
    business: 0.025,
    security: 0.01,
  };
  const baseCost = Math.max(2500, annualWage * basePercentages[category]);
  return baseCost;
}

export function calculateFamilyEnvironmentScore(
  player: CustomPlayer,
  lifestyle: LifestyleData
): number {
  let score = 50; // default baseline

  // Relationship impact
  if (lifestyle.relationship) {
    const rel = lifestyle.relationship;
    const stability = (rel.happiness * 0.4) + (rel.trust * 0.4) + (rel.compatibility * 0.2);
    score += (stability - 50) * 0.4;
  } else {
    score -= 10; // Single parent / missing partner stability
  }

  // Home quality
  const activeProp = lifestyle.properties?.find((p) => p.id === lifestyle.activePropertyId) || DEFAULT_PROPERTIES[0];
  score += activeProp.familyHappinessBonus * 0.4;

  // Family budget tier
  const familyTier = lifestyle.budget?.family || "Balanced";
  if (familyTier === "Luxury") score += 15;
  else if (familyTier === "High") score += 10;
  else if (familyTier === "Low") score -= 10;

  // Financial stability
  if (lifestyle.debt && lifestyle.debt > 500000) score -= 15;
  if (lifestyle.money > 2000000) score += 10;

  return Math.min(100, Math.max(0, Math.round(score)));
}

export interface LifestyleEffects {
  fatigueRecoveryBonus: number; // percentage (-0.06 to +0.08)
  injuryRiskReduction: number; // percentage (-0.08 to +0.08)
  injuryRiskIncrease: number; // explicit percentage increase for bad lifestyle (0 to 0.15)
  trainingGrowthBoost: number; // multiplier addition (-0.06 to +0.12)
  moraleBonus: number; // -8 to +8
  auraBonus: number; // 0 to 40
  performanceModifier: number; // 0.75 to 1.10 (multiplier on match sharpness and ratings)
  matchAvailabilityMult: number; // 0.80 to 1.05 (multiplier on playable matches)
  managerTrustImpact: number; // -12 to +5 (drift per season)
  burnoutRisk: boolean;
  lifestyleScore: number; // 0 to 100
  lifestyleTierLabel: string;
  warnings: string[];
  positives: string[];
}

export function calculateLifestyleEffects(
  player: CustomPlayer,
  lifestyle: LifestyleData
): LifestyleEffects {
  let fatigueRecoveryBonus = 0; // percentage
  let injuryRiskReduction = 0; // percentage
  let injuryRiskIncrease = 0;
  let trainingGrowthBoost = 0; // multiplier addition
  let moraleBonus = 0;
  let auraBonus = 0;
  let performanceModifier = 1.0;
  let matchAvailabilityMult = 1.0;
  let managerTrustImpact = 0;
  let burnoutRisk = false;
  let baseScore = 55;

  const warnings: string[] = [];
  const positives: string[] = [];

  // 1. Health budget tier
  const healthTier = lifestyle.budget?.health || "Balanced";
  if (healthTier === "Luxury") {
    fatigueRecoveryBonus += 0.04;
    injuryRiskReduction += 0.04;
    performanceModifier += 0.04;
    trainingGrowthBoost += 0.03;
    baseScore += 15;
    positives.push("Elite Organic Nutrition & Recovery: Maximizes match stamina & physical resilience.");
  } else if (healthTier === "High") {
    fatigueRecoveryBonus += 0.02;
    injuryRiskReduction += 0.02;
    performanceModifier += 0.02;
    trainingGrowthBoost += 0.02;
    baseScore += 8;
    positives.push("High Health Investment: Strong recovery and balanced nutrition.");
  } else if (healthTier === "Low") {
    fatigueRecoveryBonus -= 0.04;
    injuryRiskReduction -= 0.03;
    injuryRiskIncrease += 0.06;
    performanceModifier -= 0.07;
    trainingGrowthBoost -= 0.04;
    matchAvailabilityMult *= 0.94;
    managerTrustImpact -= 2;
    baseScore -= 16;
    warnings.push("Low Health Budget: Cheap diet & poor recovery lead to heavy fatigue, slower pace, and +6% injury vulnerability.");
  }

  // 2. Training budget tier
  const trainingTier = lifestyle.budget?.training || "Balanced";
  if (trainingTier === "Luxury") {
    trainingGrowthBoost += 0.06;
    performanceModifier += 0.03;
    managerTrustImpact += 2;
    baseScore += 12;
    positives.push("Luxury Private Training: Extra tactical and technical coaching sharpens on-pitch instincts.");
  } else if (trainingTier === "High") {
    trainingGrowthBoost += 0.04;
    performanceModifier += 0.02;
    baseScore += 6;
    positives.push("High Training Budget: Consistent technical sharpening drills.");
  } else if (trainingTier === "Low") {
    trainingGrowthBoost -= 0.05;
    performanceModifier -= 0.06;
    managerTrustImpact -= 3;
    baseScore -= 14;
    warnings.push("Low Training Investment: Neglecting personal development causes tactical rustiness & sluggish match sharpness.");
  }

  // 3. Home Property bonus
  const activeProp = lifestyle.properties?.find((p) => p.id === lifestyle.activePropertyId) || DEFAULT_PROPERTIES[0];
  fatigueRecoveryBonus += activeProp.recoveryEfficiencyBonus;
  auraBonus += activeProp.auraBonus;
  if (activeProp.recoveryEfficiencyBonus >= 0.03) {
    baseScore += 8;
    positives.push(`Elite Residence (${activeProp.name}): Private recovery facilities accelerate rest between games.`);
  }

  // 4. Staff specialists
  if (lifestyle.specialists && lifestyle.specialists.length > 0) {
    lifestyle.specialists.forEach((spec) => {
      fatigueRecoveryBonus += spec.fatigueRecoveryBonus;
      injuryRiskReduction += spec.injuryRiskReduction;
      moraleBonus += spec.moraleBoost;
      performanceModifier += 0.01;
      baseScore += 3;
    });
    positives.push(`Private Staff Support (${lifestyle.specialists.length} Specialists): Dedicated physical & mental preparation.`);
  }

  // 5. Fashion & Social Life (Nightlife & Distractions)
  const fashionTier = lifestyle.budget?.fashion || "Balanced";
  const socialTier = lifestyle.budget?.socialLife || "Balanced";
  if (fashionTier === "Luxury") auraBonus += 8;

  if (socialTier === "Luxury") {
    auraBonus += 10;
    // Check burnout risk if social is high but health/training low
    if (healthTier === "Low" || trainingTier === "Low") {
      burnoutRisk = true;
      fatigueRecoveryBonus -= 0.05;
      performanceModifier -= 0.10;
      matchAvailabilityMult *= 0.88;
      injuryRiskIncrease += 0.08;
      managerTrustImpact -= 7;
      moraleBonus -= 4;
      baseScore -= 24;
      warnings.push("Excessive VIP Nightlife & Partying: Late nights without recovery discipline cause severe match day slumps, hangover sluggishness, and manager fury.");
    } else if (healthTier === "Balanced" && trainingTier === "Balanced") {
      performanceModifier -= 0.03;
      managerTrustImpact -= 2;
      fatigueRecoveryBonus -= 0.02;
      baseScore -= 6;
      warnings.push("Active Nightlife: High social exposure slightly taxes physical freshness before matchdays.");
    } else {
      // High health balances luxury social
      auraBonus += 4;
      baseScore += 2;
    }
  } else if (socialTier === "High" && healthTier === "Low") {
    burnoutRisk = true;
    performanceModifier -= 0.05;
    matchAvailabilityMult *= 0.94;
    managerTrustImpact -= 3;
    baseScore -= 12;
    warnings.push("Late Night Socializing: Weak nutrition and irregular sleep disrupt match conditioning.");
  }

  // 6. Relationship & Family Domestic Stability
  if (lifestyle.relationship) {
    const rel = lifestyle.relationship;
    if (rel.happiness < 30) {
      moraleBonus -= 6;
      performanceModifier -= 0.05;
      baseScore -= 12;
      warnings.push("Severe Domestic Conflict: Strained relationship and personal stress are causing on-pitch lapses in concentration.");
    } else if (rel.happiness >= 75) {
      moraleBonus += 4;
      performanceModifier += 0.02;
      baseScore += 8;
      positives.push("Harmonious Home Life: Emotional stability and peace of mind provide steady matchday focus.");
    }
  }

  // 7. Financial Stress (Debt)
  if (lifestyle.debt && lifestyle.debt > 500000) {
    moraleBonus -= 5;
    performanceModifier -= 0.04;
    baseScore -= 14;
    warnings.push(`Heavy Debt Burden (${getCurrency()}${lifestyle.debt.toLocaleString()}): Financial anxiety and agent pressure distract from pitch performance.`);
  }

  // 8. Charity boost
  const charityTier = lifestyle.budget?.charity || "Balanced";
  if (charityTier === "Luxury" || charityTier === "High") {
    auraBonus += 6;
    moraleBonus += 2;
    baseScore += 5;
    positives.push("Community Philanthropy: Elevated public goodwill and positive psychological grounding.");
  }

  // Final score clamping
  const finalScore = Math.min(100, Math.max(0, Math.round(baseScore)));
  let lifestyleTierLabel = "Disciplined Athlete";
  if (finalScore >= 82) {
    lifestyleTierLabel = "Elite Professional (Role Model)";
  } else if (finalScore >= 65) {
    lifestyleTierLabel = "Disciplined Athlete";
  } else if (finalScore >= 45) {
    lifestyleTierLabel = "Moderate Distractions";
  } else if (finalScore >= 25) {
    lifestyleTierLabel = "Unprofessional & Volatile";
  } else {
    lifestyleTierLabel = "Self-Destructive Lifestyle";
  }

  return {
    fatigueRecoveryBonus: Math.max(-0.06, Math.min(0.08, fatigueRecoveryBonus)),
    injuryRiskReduction: Math.max(-0.06, Math.min(0.08, injuryRiskReduction)),
    injuryRiskIncrease: Math.min(0.15, Math.max(0, injuryRiskIncrease)),
    trainingGrowthBoost: Math.max(-0.06, Math.min(0.12, trainingGrowthBoost)),
    moraleBonus: Math.max(-10, Math.min(10, moraleBonus)),
    auraBonus: Math.min(50, Math.max(0, auraBonus)),
    performanceModifier: Math.max(0.72, Math.min(1.10, performanceModifier)),
    matchAvailabilityMult: Math.max(0.80, Math.min(1.05, matchAvailabilityMult)),
    managerTrustImpact: Math.max(-12, Math.min(6, managerTrustImpact)),
    burnoutRisk,
    lifestyleScore: finalScore,
    lifestyleTierLabel,
    warnings,
    positives,
  };
}

export function calculateFinancialLedger(
  player: CustomPlayer,
  state: JourneyState
): FinancialLedger {
  const wageWeekly = state.currentWage || 10; // in thousands €
  const grossSalary = wageWeekly * 52 * 1000;

  // Sponsorships
  let grossSponsorship = 0;
  if (state.activeSponsor) grossSponsorship += (state.activeSponsor.annualPayout || 0) * 1000;
  if (player.lifestyle?.sponsorships) {
    player.lifestyle.sponsorships.forEach((s) => {
      grossSponsorship += s.annualPayout || 20000;
    });
  }

  // Business income
  let businessIncome = 0;
  if (player.lifestyle?.businesses) {
    player.lifestyle.businesses.forEach((b) => {
      if (b.status === "active") businessIncome += b.incomePerSeason;
    });
  }

  // Performance bonuses estimated
  const goalBonus = (state.contractDetails?.goalBonus || 0) * 1000 * 12;
  const assistBonus = (state.contractDetails?.assistBonus || 0) * 1000 * 8;
  const trophyBonus = (state.contractDetails?.trophyBonus || 0) * 1000;
  const grossBonuses = goalBonus + assistBonus + trophyBonus;

  // Investments income (e.g. 5% yield on money)
  const totalMoney = state.money !== undefined ? state.money : (player.lifestyle?.money || 25000);
  const investmentsIncome = Math.round(totalMoney * 0.04);

  const totalGrossIncome = grossSalary + grossSponsorship + businessIncome + grossBonuses + investmentsIncome;

  // Expenses
  // 1. Taxes (~30% average)
  const taxes = Math.round(grossSalary * 0.32);

  // 2. Agent fees (~5%)
  const insuranceAgent = Math.round(grossSalary * 0.05);

  // 3. Home property maintenance
  const activeProp = player.lifestyle?.properties?.find((p) => p.id === player.lifestyle?.activePropertyId) || DEFAULT_PROPERTIES[0];
  const homeMaintenance = activeProp.annualMaintenance;

  // 4. Lifestyle Budget categories
  let totalLifestyleBudgets = 0;
  const budget = player.lifestyle?.budget || ARCHETYPE_PRESETS.Professional;
  (Object.keys(budget) as LifestyleCategoryKey[]).forEach((catKey) => {
    const tier = budget[catKey] || "Balanced";
    const baseCost = getBaseCategoryAnnualCost(catKey, wageWeekly);
    totalLifestyleBudgets += Math.round(baseCost * TIER_COST_MULTIPLIERS[tier]);
  });

  // 5. Staff Specialists
  let staffSalaries = 0;
  if (player.lifestyle?.specialists) {
    player.lifestyle.specialists.forEach((spec) => {
      staffSalaries += spec.annualSalary;
    });
  }

  const totalExpenses = taxes + insuranceAgent + homeMaintenance + totalLifestyleBudgets + staffSalaries;

  const monthlyIncome = Math.round(totalGrossIncome / 12);
  const monthlyExpenses = Math.round(totalExpenses / 12);
  const disposableIncome = Math.max(0, monthlyIncome - monthlyExpenses);

  // Assets calculation
  const propertyValue = player.lifestyle?.properties
    ?.filter((p) => p.owned)
    .reduce((sum, p) => sum + p.purchasePrice, 0) || activeProp.purchasePrice;

  const totalNetWorth = totalMoney + propertyValue - (player.lifestyle?.debt || 0);

  return {
    income: {
      salary: grossSalary,
      bonuses: grossBonuses,
      sponsorships: grossSponsorship,
      investments: investmentsIncome,
      business: businessIncome,
      prizes: trophyBonus,
    },
    expenses: {
      homeMaintenance,
      lifestyleBudgets: totalLifestyleBudgets,
      staffSalaries,
      familyAllowance: Math.round(totalLifestyleBudgets * 0.15),
      entertainmentLuxury: Math.round(totalLifestyleBudgets * 0.2),
      businessCapEx: Math.round(businessIncome * 0.2),
      charity: Math.round(totalLifestyleBudgets * 0.08),
      taxes,
      insuranceAgent,
    },
    monthlyIncome,
    monthlyExpenses,
    disposableIncome,
    savings: totalMoney,
    investments: Math.round(totalMoney * 0.3),
    netWorth: totalNetWorth,
  };
}

export function generateChildDevelopment(
  child: Child,
  fatherPlayer: CustomPlayer,
  familyEnvScore: number,
  currentYear: number
): Child {
  const updatedChild = { ...child };
  const age = currentYear - child.birthYear;

  // Status progression
  if (age < 1) updatedChild.status = "Baby";
  else if (age < 13) updatedChild.status = "Child";
  else if (age < 16) updatedChild.status = "Teenager";
  else if (age < 18) {
    if (updatedChild.dna.footballInterest >= 55) updatedChild.status = "Youth Player";
    else updatedChild.status = "Teenager";
  } else {
    if (updatedChild.dna.footballInterest >= 75) updatedChild.status = "Professional";
    else updatedChild.status = "Other Career";
  }

  // Academic and football growth
  let eduBonus = 0;
  if (child.educationInvestment === "International Elite") eduBonus = 15;
  else if (child.educationInvestment === "Private Academy") eduBonus = 8;

  let academyBonus = 0;
  if (child.academyInvestment === "Personal Specialist") academyBonus = 18;
  else if (child.academyInvestment === "Elite Academy") academyBonus = 12;
  else if (child.academyInvestment === "Local Club") academyBonus = 5;

  const familyEffect = (familyEnvScore - 50) * 0.2;

  updatedChild.academicProgress = Math.min(100, Math.max(10, (child.academicProgress || 50) + eduBonus + familyEffect + (child.dna.academicTendency * 0.1)));
  updatedChild.footballProgress = Math.min(100, Math.max(10, (child.footballProgress || 40) + academyBonus + (familyEffect * 0.8) + (child.dna.footballInterest * 0.15)));

  return updatedChild;
}

export function ensurePlayerLifestyle(player: CustomPlayer, initialMoney: number = 25000, year: number = 2024): LifestyleData {
  const eraProps = getEraAdjustedProperties(year);
  const defaultStarterCar = year < 1980 ? "Used Austin Mini / Ford Cortina" : year < 2000 ? "Used Peugeot 205 / Golf Mk2" : year < 2015 ? "Used Golf Mk4 / Ford Focus" : "Used Hatchback";
  const defaultStarterHobbies = year < 1980 ? ["Billiards", "Vinyl Records"] : year < 2000 ? ["Video Games", "Card Games"] : ["Video Games", "Gym"];

  if (!player.lifestyle) {
    player.lifestyle = {
      enabled: true,
      points: 25,
      money: initialMoney,
      careerArchetype: "Professional",
      budget: { ...ARCHETYPE_PRESETS.Professional },
      properties: [...eraProps],
      activePropertyId: eraProps[0]?.id || "prop_apt_studio",
      specialists: [],
      home: {
        tier: "Low",
        name: eraProps[0]?.name || "Starter Apartment",
        upgrades: [],
      },
      cars: [defaultStarterCar],
      transport: ["Public Transport Pass"],
      staff: [],
      luxuryItems: [],
      businesses: [],
      hobbies: defaultStarterHobbies,
      collectibles: [],
      sponsorships: [],
      children: [],
      timeline: [],
      followers: year < 1995 ? 0 : 12000,
    };
  }

  // Ensure missing subfields are safely populated
  if (!player.lifestyle.budget) {
    player.lifestyle.budget = { ...ARCHETYPE_PRESETS.Professional };
  }
  if (!player.lifestyle.properties || player.lifestyle.properties.length === 0) {
    player.lifestyle.properties = [...eraProps];
  }
  if (!player.lifestyle.activePropertyId) {
    player.lifestyle.activePropertyId = player.lifestyle.properties[0].id;
  }
  if (!player.lifestyle.netWorthHistory) {
    player.lifestyle.netWorthHistory = [];
  }
  if (!player.lifestyle.children) {
    player.lifestyle.children = [];
  }
  if (!player.lifestyle.timeline) {
    player.lifestyle.timeline = [];
  }

  return player.lifestyle;
}

