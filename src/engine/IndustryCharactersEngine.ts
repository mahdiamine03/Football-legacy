/**
 * IndustryCharactersEngine.ts
 *
 * Shared Phase 3 engine governing all 10 professional personalities, persistent character
 * memories, and personality-weighted persuasion/negotiation evaluation across Agent
 * and Scout careers.
 */

import { CharacterMemoryEntry, IndustryPersonality, MemorySentiment } from "../types/industryCharacters";

export interface PersonalityProfileSpec {
  id: IndustryPersonality;
  label: string;
  shortTag: string;
  decisionBias: string;
  dialogueTone: string;
  riskAppetite: number; // 0..100
  financialWeight: number; // 0.6..1.5
  tacticalWeight: number; // 0.6..1.5
  youthWeight: number; // 0.6..1.5
  relationshipWeight: number; // 0.6..1.5
  negotiationThreshold: number; // 45..78
}

export const INDUSTRY_PERSONALITIES: Record<IndustryPersonality, PersonalityProfileSpec> = {
  AMBITIOUS: {
    id: "AMBITIOUS",
    label: "Ambitious",
    shortTag: "Ambitious",
    decisionBias: "Favors high-ceiling profiles, upward mobility, and competitive projection.",
    dialogueTone: "Forward-looking, demanding, focused on stature and honours.",
    riskAppetite: 78,
    financialWeight: 0.9,
    tacticalWeight: 1.15,
    youthWeight: 1.15,
    relationshipWeight: 0.85,
    negotiationThreshold: 62,
  },
  CONSERVATIVE: {
    id: "CONSERVATIVE",
    label: "Conservative",
    shortTag: "Conservative",
    decisionBias: "Requires proven league minutes, minimal injury flags, and thorough verification.",
    dialogueTone: "Measured, sceptical of unproven hype, procedural.",
    riskAppetite: 25,
    financialWeight: 1.15,
    tacticalWeight: 1.1,
    youthWeight: 0.75,
    relationshipWeight: 1.0,
    negotiationThreshold: 68,
  },
  FINANCIALLY_CAUTIOUS: {
    id: "FINANCIALLY_CAUTIOUS",
    label: "Financially Cautious",
    shortTag: "Cost-Disciplined",
    decisionBias: "Prioritizes fee ceiling, wage structure discipline, and clear resale value.",
    dialogueTone: "Analytical around amortisation, wage caps, and downside protection.",
    riskAppetite: 35,
    financialWeight: 1.45,
    tacticalWeight: 0.9,
    youthWeight: 1.15,
    relationshipWeight: 0.9,
    negotiationThreshold: 66,
  },
  YOUTH_FOCUSED: {
    id: "YOUTH_FOCUSED",
    label: "Youth-Focused",
    shortTag: "Youth Architect",
    decisionBias: "Champions U23 development pathways, coachability, and future asset appreciation.",
    dialogueTone: "Patient with rawness, enthusiastic about ceiling and minutes pathway.",
    riskAppetite: 68,
    financialWeight: 1.0,
    tacticalWeight: 1.05,
    youthWeight: 1.5,
    relationshipWeight: 1.05,
    negotiationThreshold: 54,
  },
  RESULTS_ORIENTED: {
    id: "RESULTS_ORIENTED",
    label: "Results-Oriented",
    shortTag: "Win-Now",
    decisionBias: "Wants immediate matchday impact and tactical readiness over long-term projects.",
    dialogueTone: "Direct, impatient with uncertainty, centered on next matchday.",
    riskAppetite: 52,
    financialWeight: 0.85,
    tacticalWeight: 1.35,
    youthWeight: 0.7,
    relationshipWeight: 0.85,
    negotiationThreshold: 65,
  },
  LOYAL: {
    id: "LOYAL",
    label: "Loyal",
    shortTag: "Loyal",
    decisionBias: "Values long-term continuity, kept promises, and steady personal communication.",
    dialogueTone: "Warm with trusted allies, deeply alienated by broken commitments.",
    riskAppetite: 42,
    financialWeight: 0.9,
    tacticalWeight: 0.95,
    youthWeight: 1.0,
    relationshipWeight: 1.45,
    negotiationThreshold: 55,
  },
  DIFFICULT_TO_NEGOTIATE: {
    id: "DIFFICULT_TO_NEGOTIATE",
    label: "Difficult to Negotiate With",
    shortTag: "Hard Bargainer",
    decisionBias: "Pushes back on opening terms, demands concessions, and walks away if pressured.",
    dialogueTone: "Guarded, terse, tests counterpart preparation and leverage.",
    riskAppetite: 48,
    financialWeight: 1.35,
    tacticalWeight: 1.0,
    youthWeight: 0.9,
    relationshipWeight: 0.75,
    negotiationThreshold: 74,
  },
  RELATIONSHIP_ORIENTED: {
    id: "RELATIONSHIP_ORIENTED",
    label: "Relationship-Oriented",
    shortTag: "Relationship-Led",
    decisionBias: "Opens doors faster when trust, mutual respect, and personal rapport are established.",
    dialogueTone: "Collaborative, candid, receptive to constructive follow-ups.",
    riskAppetite: 58,
    financialWeight: 0.95,
    tacticalWeight: 1.0,
    youthWeight: 1.05,
    relationshipWeight: 1.4,
    negotiationThreshold: 52,
  },
  DATA_DRIVEN: {
    id: "DATA_DRIVEN",
    label: "Data-Driven",
    shortTag: "Data-Driven",
    decisionBias: "Demands multi-match sample metrics, tactical role fit, and objective benchmarks.",
    dialogueTone: "Evidence-based, unswayed by reputation alone, focused on output curves.",
    riskAppetite: 60,
    financialWeight: 1.2,
    tacticalWeight: 1.3,
    youthWeight: 1.15,
    relationshipWeight: 0.85,
    negotiationThreshold: 61,
  },
  REPUTATION_CONSCIOUS: {
    id: "REPUTATION_CONSCIOUS",
    label: "Reputation-Conscious",
    shortTag: "Status-Minded",
    decisionBias: "Weighs agency/club prestige, public optics, and top-tier market credibility heavily.",
    dialogueTone: "Formal, sensitive to standing, media perception, and peer status.",
    riskAppetite: 44,
    financialWeight: 1.05,
    tacticalWeight: 1.0,
    youthWeight: 0.9,
    relationshipWeight: 1.1,
    negotiationThreshold: 67,
  },
};

export const ALL_INDUSTRY_PERSONALITIES: IndustryPersonality[] = Object.keys(
  INDUSTRY_PERSONALITIES,
) as IndustryPersonality[];

export function mapLegacyClubPersonality(
  legacy?: string,
  role?: string,
  divisionLevel = 1,
): IndustryPersonality {
  if (legacy && legacy in INDUSTRY_PERSONALITIES) {
    return legacy as IndustryPersonality;
  }
  switch (legacy) {
    case "DATA_DRIVEN":
      return "DATA_DRIVEN";
    case "OLD_SCHOOL":
      return role === "MANAGER" ? "RESULTS_ORIENTED" : "CONSERVATIVE";
    case "COST_CONSCIOUS":
      return "FINANCIALLY_CAUTIOUS";
    case "AMBITIOUS":
      return divisionLevel === 1 ? "REPUTATION_CONSCIOUS" : "AMBITIOUS";
    case "PRAGMATIC":
    default:
      if (role === "YOUTH_SCOUT") return "YOUTH_FOCUSED";
      if (role === "ASSISTANT_MANAGER") return "RESULTS_ORIENTED";
      if (role === "REGIONAL_SCOUT") return "RELATIONSHIP_ORIENTED";
      return "RELATIONSHIP_ORIENTED";
  }
}

export function formatPersonalityTag(p?: string): string {
  if (!p) return "Balanced";
  const spec = INDUSTRY_PERSONALITIES[p as IndustryPersonality];
  if (spec) return spec.label;
  return p
    .toLowerCase()
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export function appendCharacterMemory(
  existing: CharacterMemoryEntry[] | undefined,
  entry: Omit<CharacterMemoryEntry, "id">,
  maxEntries = 14,
): CharacterMemoryEntry[] {
  const list = Array.isArray(existing) ? [...existing] : [];
  const next: CharacterMemoryEntry = {
    id: `mem_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    ...entry,
  };
  return [next, ...list].slice(0, maxEntries);
}

export function evaluatePersonalityPersuasion(params: {
  personality: IndustryPersonality;
  relationship: number;
  trust: number;
  authority?: number;
  evidenceStrength: number; // 0..100
  financialDiscipline: number; // 0..100
  tacticalAlignment: number; // 0..100
  youthOrientation: number; // 0..100
  userReputation: number; // 0..100
}): {
  score: number;
  accepted: boolean;
  toneResponse: string;
} {
  const spec = INDUSTRY_PERSONALITIES[params.personality] || INDUSTRY_PERSONALITIES.RELATIONSHIP_ORIENTED;
  const relFactor = ((params.relationship + params.trust) / 2 - 50) * 0.28 * spec.relationshipWeight;
  const finFactor = (params.financialDiscipline - 50) * 0.24 * spec.financialWeight;
  const tacFactor = (params.tacticalAlignment - 50) * 0.26 * spec.tacticalWeight;
  const youthFactor = (params.youthOrientation - 50) * 0.18 * spec.youthWeight;
  const evFactor = (params.evidenceStrength - 50) * 0.34;
  const repFactor =
    params.personality === "REPUTATION_CONSCIOUS"
      ? (params.userReputation - 50) * 0.3
      : (params.userReputation - 45) * 0.12;

  const raw = 54 + relFactor + finFactor + tacFactor + youthFactor + evFactor + repFactor;
  const score = Math.max(8, Math.min(98, Math.round(raw)));
  const accepted = score >= spec.negotiationThreshold;

  const toneResponse = accepted
    ? `${spec.label} stance satisfied (${score}/${spec.negotiationThreshold}): ${spec.decisionBias}`
    : `${spec.label} resistance (${score}/${spec.negotiationThreshold}): ${spec.dialogueTone}`;

  return { score, accepted, toneResponse };
}
