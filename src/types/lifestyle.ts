export type SpendTier = "Low" | "Balanced" | "High" | "Luxury";

export type LifestyleCategoryKey =
  | "home"
  | "health"
  | "training"
  | "family"
  | "relationship"
  | "entertainment"
  | "fashion"
  | "travel"
  | "socialLife"
  | "charity"
  | "business"
  | "security";

export type CareerArchetype =
  | "Professional"
  | "Celebrity"
  | "FamilyMan"
  | "Businessman"
  | "SimpleLegend";

export interface CategorySpending {
  tier: SpendTier;
  annualCost: number;
}

export interface PropertyItem {
  id: string;
  name: string;
  tier: SpendTier;
  purchasePrice: number;
  annualMaintenance: number;
  recoveryEfficiencyBonus: number; // e.g. 0.02 = +2%
  familyHappinessBonus: number;
  auraBonus: number;
  description: string;
  owned: boolean;
}

export interface StaffSpecialist {
  id: string;
  role:
    | "Personal Trainer"
    | "Nutritionist"
    | "Personal Chef"
    | "Physiotherapist"
    | "Sports Doctor"
    | "Sports Psychologist"
    | "Recovery Specialist"
    | "Massage Therapist"
    | string;
  name: string;
  annualSalary: number;
  perkDescription: string;
  fatigueRecoveryBonus: number;
  injuryRiskReduction: number;
  moraleBoost: number;
}

export interface Relationship {
  partnerId?: string;
  partnerName: string;
  partnerOccupation?: string;
  partnerArchetype?: string;
  partnerBio?: string;
  partnerTraits?: string[];
  status: "dating" | "engaged" | "married" | "divorced";
  happiness: number; // 0-100
  trust: number; // 0-100
  compatibility: number; // 0-100
  timeSpent: number; // 0-100
  careerPressure: number; // 0-100
  yearsTogether: number;
  datingHistory?: { activity: string; cost: number; dateYear: number; outcome: string }[];
  engagementRing?: { name: string; carat: number; cost: number; style: string };
  weddingVenue?: { name: string; location: string; cost: number; guests: number };
  honeymoonLocation?: string;
  anniversaryMilestones?: { year: number; event: string; gift: string }[];
  relationshipEvents?: { id: string; title: string; story: string; choiceMade: string; year: number }[];
}

export interface PartnerProspect {
  id: string;
  name: string;
  age: number;
  occupation: string;
  archetype:
    | "Childhood Sweetheart"
    | "Supermodel & Fashion Icon"
    | "High-Profile Tech Executive"
    | "Olympic Athlete & Tennis Star"
    | "Renowned Musician & Pop Star"
    | "Sports Journalist & Broadcaster"
    | "Surgeon & Philanthropist"
    | "Architect & Designer";
  bio: string;
  avatarEmoji: string;
  personalityTraits: string[];
  lifestyleCompatibility: number;
  socialMediaFollowersBoost: number;
  preferredActivities: string[];
  initialDialogue: string;
}

export interface ChildDNA {
  potential: number;
  positionPreference?: string;
  footballInterest: number; // 0-100
  heightTendency: number;
  bodyType: "Lean" | "Average" | "Stocky";
  preferredFoot: "Left" | "Right" | "Both";
  academicTendency: number; // 0-100
}

export interface Child {
  id: string;
  name: string;
  birthYear: number;
  gender: "M" | "F";
  dna: ChildDNA;
  status: "Baby" | "Child" | "Teenager" | "Youth Player" | "Professional" | "Other Career";
  familyEnvironmentScore?: number; // 0-100
  educationInvestment?: "Public" | "Private Academy" | "International Elite";
  academyInvestment?: "None" | "Local Club" | "Elite Academy" | "Personal Specialist";
  academicProgress?: number; // 0-100
  footballProgress?: number; // 0-100
}

export interface NetWorthPoint {
  age: number;
  year: number;
  netWorth: number;
  liquidCash: number;
  totalAssets: number;
  totalDebt: number;
}

export interface FinancialLedger {
  income: {
    salary: number;
    bonuses: number;
    sponsorships: number;
    investments: number;
    business: number;
    prizes: number;
  };
  expenses: {
    homeMaintenance: number;
    lifestyleBudgets: number;
    staffSalaries: number;
    familyAllowance: number;
    entertainmentLuxury: number;
    businessCapEx: number;
    charity: number;
    taxes: number;
    insuranceAgent: number;
  };
  monthlyIncome: number;
  monthlyExpenses: number;
  disposableIncome: number;
  savings: number;
  investments: number;
  netWorth: number;
}

export interface Business {
  id: string;
  name: string;
  type: string;
  status: "active" | "failed" | "sold";
  incomePerSeason: number;
  cost: number;
  riskLevel?: "Low" | "Medium" | "High";
}

export interface Sponsorship {
  id: string;
  brand: string;
  bonus: string;
  annualPayout?: number;
}

export interface TimelineEvent {
  year: number;
  type: "football" | "lifestyle" | "family" | "financial";
  title: string;
  description: string;
}

export interface LifestyleData {
  enabled: boolean;
  points: number;
  money: number;
  careerArchetype?: CareerArchetype;
  budget: Record<LifestyleCategoryKey, SpendTier>;
  properties?: PropertyItem[];
  activePropertyId?: string;
  specialists?: StaffSpecialist[];
  home: {
    tier: string;
    name: string;
    upgrades: string[];
  };
  cars: string[];
  transport: string[];
  staff: string[];
  luxuryItems: string[];
  businesses: Business[];
  hobbies: string[];
  collectibles: string[];
  sponsorships: Sponsorship[];
  relationship?: Relationship;
  children: Child[];
  familyEnvironmentScore?: number;
  timeline: TimelineEvent[];
  followers: number;
  financialLedger?: FinancialLedger;
  netWorthHistory?: NetWorthPoint[];
  debt?: number;
}
