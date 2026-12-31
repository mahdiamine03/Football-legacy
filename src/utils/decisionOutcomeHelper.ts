import { JourneyState, StakeholderImpact } from "../types";

export interface DecisionOutcomeSnapshot {
  morale: number;
  managerRel: number;
  fansRel: number;
  teammatesRel: number;
  reputation: number;
  fitness: number;
  money: number;
  currency: string;
}

const formatCompactMoneyDelta = (diff: number, currency: string): string => {
  const sign = diff > 0 ? "+" : "-";
  const abs = Math.abs(diff);
  if (abs >= 1_000_000) {
    return `${sign}${currency}${(abs / 1_000_000).toFixed(abs % 1_000_000 === 0 ? 0 : 1)}M`;
  }
  if (abs >= 1_000) {
    return `${sign}${currency}${Math.round(abs / 1_000)}k`;
  }
  return `${sign}${currency}${abs.toLocaleString()}`;
};

export function buildDecisionSnapshot(
  state: JourneyState,
  currency = "$",
): DecisionOutcomeSnapshot {
  return {
    morale: Math.round(state.morale ?? 50),
    managerRel: Math.round(state.managerRel ?? 50),
    fansRel: Math.round(state.fansRel ?? 50),
    teammatesRel: Math.round(state.teammatesRel ?? 50),
    reputation: Math.round(state.reputation ?? 50),
    fitness: Math.round(state.fitness ?? 80),
    money: Math.round(state.money ?? 0),
    currency,
  };
}

export function computeDecisionImpacts(
  prevState: JourneyState,
  nextState: JourneyState,
  choiceEffectText?: string,
  currency = "$",
): StakeholderImpact[] {
  const impacts: StakeholderImpact[] = [];

  const numericMetrics: Array<{
    label: string;
    diff: number;
    type: StakeholderImpact["type"];
    unit?: string;
    isMoney?: boolean;
  }> = [
    {
      label: "Morale",
      diff: Math.round((nextState.morale ?? 0) - (prevState.morale ?? 0)),
      type: "morale",
    },
    {
      label: "Manager Trust",
      diff: Math.round((nextState.managerRel ?? 0) - (prevState.managerRel ?? 0)),
      type: "manager",
    },
    {
      label: "Fan Support",
      diff: Math.round((nextState.fansRel ?? 0) - (prevState.fansRel ?? 0)),
      type: "fans",
    },
    {
      label: "Squad Chemistry",
      diff: Math.round((nextState.teammatesRel ?? 0) - (prevState.teammatesRel ?? 0)),
      type: "teammates",
    },
    {
      label: "Reputation",
      diff: Math.round((nextState.reputation ?? 0) - (prevState.reputation ?? 0)),
      type: "reputation",
    },
    {
      label: "Aura",
      diff: Math.round((nextState.aura ?? 0) - (prevState.aura ?? 0)),
      type: "reputation",
    },
    {
      label: "Fitness",
      diff: Math.round((nextState.fitness ?? 0) - (prevState.fitness ?? 0)),
      type: "fitness",
    },
    {
      label: "Bank Balance",
      diff: Math.round((nextState.money ?? 0) - (prevState.money ?? 0)),
      type: "money",
      isMoney: true,
    },
    {
      label: "Weekly Wage",
      diff: Math.round((nextState.currentWage ?? 0) - (prevState.currentWage ?? 0)),
      type: "money",
      unit: "k/wk",
    },
    {
      label: "Contract Length",
      diff: Math.round((nextState.contractYearsLeft ?? 0) - (prevState.contractYearsLeft ?? 0)),
      type: "manager",
      unit: "y",
    },
  ];

  const coveredKeywords = new Set<string>();
  for (const m of numericMetrics) {
    if (m.diff === 0) continue;
    const change = m.isMoney
      ? formatCompactMoneyDelta(m.diff, currency)
      : `${m.diff > 0 ? "+" : ""}${m.diff}${m.unit || ""}`;
    impacts.push({
      label: m.label,
      change,
      isPositive: m.diff > 0,
      type: m.type,
    });
    coveredKeywords.add(m.label.toLowerCase());
    if (m.type) coveredKeywords.add(m.type);
  }

  // Structural / state-flag impacts
  const nextAny = nextState as unknown as Record<string, unknown>;
  if (nextState.pendingTransfer?.club?.name) {
    impacts.push({
      label: "Transfer Agreed",
      change: nextState.pendingTransfer.club.name,
      isPositive: true,
      type: "reputation",
    });
  } else if (nextState.pendingNegotiation?.club?.name) {
    impacts.push({
      label: "Contract Talks",
      change: nextState.pendingNegotiation.club.name,
      isPositive: true,
      type: "manager",
    });
  }
  if (nextState.isForcingTransfer) {
    impacts.push({
      label: "Transfer Window",
      change: "Exit Requested",
      isPositive: true,
      type: "reputation",
    });
  }
  if (typeof nextAny.newNation === "string" && nextAny.newNation) {
    impacts.push({
      label: "National Allegiance",
      change: nextAny.newNation,
      isPositive: true,
      type: "reputation",
    });
  }
  const evo = nextAny.playstyleEvolution as { newPosition?: string } | undefined;
  if (evo?.newPosition) {
    impacts.push({
      label: "Position Shift",
      change: evo.newPosition,
      isPositive: true,
      type: "fitness",
    });
  }

  // Add non-redundant qualitative notes from choiceEffectText only if no numeric diff already covers it
  if (choiceEffectText && impacts.length === 0) {
    const parts = choiceEffectText
      .split(/[,.;]+/)
      .map((p) => p.trim())
      .filter((p) => p.length > 2 && p.length < 56)
      .slice(0, 4);
    for (const part of parts) {
      const lower = part.toLowerCase();
      const isNeg =
        part.startsWith("-") ||
        /\b(lose|loss|risk|fine|drop|injury|strained|hurt|anger)\b/i.test(lower);
      impacts.push({
        label: "Outcome Effect",
        change: part,
        isPositive: !isNeg,
        type: isNeg ? "morale" : "reputation",
      });
    }
  }

  return impacts;
}
