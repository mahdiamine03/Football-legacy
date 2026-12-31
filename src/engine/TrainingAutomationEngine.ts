import {
  AttributeName,
  AutoSkillFocus,
  CustomPlayer,
  JourneyState,
  TrainingAutomationConfig,
} from "../types";
import { calculateOvr } from "../utils/ovrSystem";
import { MASTER_PLAYSTYLE_TRAITS } from "../utils/playstyleEngine";

export const PRE_SEASON_AP_BUDGET = 4;
export const MID_SEASON_AP_BUDGET = 3;

export const DEFAULT_TRAINING_AUTOMATION: TrainingAutomationConfig = {
  mode: "manual",
  skillFocus: "position_core",
  autoPlaystyle: true,
  targetPlaystyle: null,
  autoWeakFoot: false,
  autoPositionRetrain: false,
  fitnessGuard: true,
};

export function getTrainingAutomationConfig(
  state: JourneyState,
): TrainingAutomationConfig {
  return {
    ...DEFAULT_TRAINING_AUTOMATION,
    ...(state.trainingAutomation || {}),
  };
}

export interface AutoTrainingResult {
  updatedPlayer: CustomPlayer;
  updatedState: JourneyState;
  apSpent: number;
  summaryLines: string[];
  attributeGains: Record<string, number>;
  unlockedPlaystyles: string[];
  weakFootUpgraded: boolean;
  ovrDelta: number;
}

const POSITION_CORE_ATTRS: Record<string, AttributeName[]> = {
  ST: ["finishing", "positioning", "shotPower", "composure", "pace", "dribbling", "heading"],
  CF: ["finishing", "dribbling", "positioning", "passing", "composure", "vision"],
  LW: ["pace", "dribbling", "finishing", "crossing", "passing", "agility"],
  RW: ["pace", "dribbling", "finishing", "crossing", "passing", "agility"],
  CAM: ["vision", "passing", "dribbling", "finishing", "composure", "longShots"],
  CM: ["passing", "vision", "stamina", "dribbling", "interceptions", "composure"],
  LM: ["pace", "crossing", "dribbling", "stamina", "passing"],
  RM: ["pace", "crossing", "dribbling", "stamina", "passing"],
  CDM: ["defensiveAwareness", "interceptions", "tackling", "passing", "stamina", "strength"],
  CB: ["defensiveAwareness", "tackling", "interceptions", "strength", "heading", "composure"],
  LB: ["pace", "defensiveAwareness", "stamina", "crossing", "tackling", "passing"],
  RB: ["pace", "defensiveAwareness", "stamina", "crossing", "tackling", "passing"],
  LWB: ["pace", "stamina", "crossing", "defensiveAwareness", "dribbling", "passing"],
  RWB: ["pace", "stamina", "crossing", "defensiveAwareness", "dribbling", "passing"],
  GK: ["gkReflexes", "gkDiving", "gkHandling", "gkPositioning", "gkKicking", "reactions"],
};

const FOCUS_ATTRS: Record<AutoSkillFocus, AttributeName[]> = {
  position_core: ["finishing", "passing", "dribbling", "pace", "composure"],
  balanced: ["passing", "dribbling", "stamina", "composure", "pace", "strength"],
  attacking: ["finishing", "shotPower", "positioning", "longShots", "dribbling", "composure"],
  playmaking: ["vision", "passing", "dribbling", "crossing", "composure", "ballControl"],
  physical: ["pace", "acceleration", "stamina", "strength", "agility", "jumping"],
  defending: ["defensiveAwareness", "tackling", "interceptions", "slidingTackle", "heading", "strength"],
  goalkeeping: ["gkReflexes", "gkDiving", "gkHandling", "gkPositioning", "gkKicking", "reactions"],
};

const POSITION_PLAYSTYLE_CATEGORIES: Record<string, string[]> = {
  ST: ["Scoring", "Mental", "Dribbling"],
  CF: ["Scoring", "Playmaking", "Dribbling"],
  LW: ["Dribbling", "Scoring", "Playmaking"],
  RW: ["Dribbling", "Scoring", "Playmaking"],
  CAM: ["Playmaking", "Dribbling", "Scoring"],
  CM: ["Playmaking", "Mental", "Defending"],
  LM: ["Dribbling", "Playmaking", "Scoring"],
  RM: ["Dribbling", "Playmaking", "Scoring"],
  CDM: ["Defending", "Playmaking", "Mental"],
  CB: ["Defending", "Mental"],
  LB: ["Defending", "Dribbling", "Playmaking"],
  RB: ["Defending", "Dribbling", "Playmaking"],
  LWB: ["Dribbling", "Defending", "Playmaking"],
  RWB: ["Dribbling", "Defending", "Playmaking"],
  GK: ["Mental", "Defending"],
};

function formatAttrLabel(key: string): string {
  return key
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (s) => s.toUpperCase())
    .trim();
}

export function getAutoFocusOptions(position: string): {
  id: AutoSkillFocus;
  label: string;
  desc: string;
}[] {
  const isGK = (position || "").toUpperCase() === "GK";
  if (isGK) {
    return [
      { id: "goalkeeping", label: "Goalkeeping Core", desc: "Reflexes, Diving, Handling & Positioning" },
      { id: "position_core", label: "Sweeper Keeper", desc: "Kicking, Composure, Reflexes & Positioning" },
      { id: "physical", label: "Athletic Conditioning", desc: "Jumping, Agility, Stamina & Strength" },
      { id: "balanced", label: "Balanced Maintenance", desc: "All-round keeper sharpness & composure" },
    ];
  }
  return [
    { id: "position_core", label: "Position Core", desc: `Key attributes weighted for ${(position || "ST").toUpperCase()} OVR` },
    { id: "attacking", label: "Attacking & Finishing", desc: "Finishing, Shot Power, Positioning & Long Shots" },
    { id: "playmaking", label: "Playmaking & Vision", desc: "Vision, Passing, Dribbling & Crossing" },
    { id: "physical", label: "Physical & Pace", desc: "Pace, Stamina, Physicality & Agility" },
    { id: "defending", label: "Defending & Pressing", desc: "Defending, Tackling, Interceptions & Heading" },
    { id: "balanced", label: "Balanced All-Round", desc: "Even development across technical & physical stats" },
  ];
}

export function executeAutoTrainingSession(
  player: CustomPlayer,
  state: JourneyState,
  apAvailable: number,
  configOverride?: Partial<TrainingAutomationConfig>,
): AutoTrainingResult {
  const config: TrainingAutomationConfig = {
    ...getTrainingAutomationConfig(state),
    ...(configOverride || {}),
  };

  if (apAvailable <= 0) {
    return {
      updatedPlayer: player,
      updatedState: state,
      apSpent: 0,
      summaryLines: ["No Action Points remaining in this training window."],
      attributeGains: {},
      unlockedPlaystyles: [],
      weakFootUpgraded: false,
      ovrDelta: 0,
    };
  }

  const pos = (player.position || "ST").toUpperCase();
  const isGK = pos === "GK";
  const attrs: CustomPlayer["attributes"] = { ...player.attributes };
  const oldOvr = calculateOvr(attrs, pos);

  let fitness = state.fitness ?? 80;
  let morale = state.morale ?? 75;
  let managerRel = state.managerRel ?? 75;
  let apLeft = apAvailable;
  let apSpent = 0;

  let traits = [...(player.traits || [])];
  let playstyleXP: Record<string, number> = { ...(player.playstyleXP || {}) };
  let weakFoot = player.weakFoot || 3;
  let weakFootProgress = player.weakFootProgress || 0;
  let positionRetraining = player.positionRetraining ? { ...player.positionRetraining } : undefined;

  const summaryLines: string[] = [];
  const attributeGains: Record<string, number> = {};
  const unlockedPlaystyles: string[] = [];
  let weakFootUpgraded = false;

  // Step 1: Fitness Guard — prevent injury risk before pushing hard drills
  if (config.fitnessGuard && fitness < 55 && apLeft >= 1) {
    fitness = Math.min(100, fitness + 18);
    morale = Math.min(100, morale + 4);
    apLeft -= 1;
    apSpent += 1;
    summaryLines.push("Fitness Guard Recovery: +18% Fitness, +4 Morale (1 AP)");
  }

  // Step 2: Auto Position Retraining (1 AP if an active target isn't at 100%)
  if (
    config.autoPositionRetrain &&
    positionRetraining?.isRetrainingActive &&
    positionRetraining.progress < 100 &&
    apLeft >= 1 &&
    fitness > 15
  ) {
    const newProg = Math.min(100, positionRetraining.progress + 35);
    positionRetraining = {
      ...positionRetraining,
      progress: newProg,
      matchesTrained: (positionRetraining.matchesTrained || 0) + 1,
    };
    fitness = Math.max(10, fitness - 7);
    managerRel = Math.min(100, managerRel + 1);
    apLeft -= 1;
    apSpent += 1;
    summaryLines.push(
      `Position Retraining (${positionRetraining.targetPosition}): ${newProg}% Familiarity (1 AP)`,
    );
  }

  // Step 3: Auto Playstyle Mastery (1 AP)
  if (config.autoPlaystyle && apLeft >= 1 && fitness > 15) {
    const preferredCats = POSITION_PLAYSTYLE_CATEGORIES[pos] || ["Playmaking", "Mental"];
    let targetTrait = config.targetPlaystyle
      ? MASTER_PLAYSTYLE_TRAITS.find(
          (t) => t.name === config.targetPlaystyle && !traits.includes(t.name),
        )
      : undefined;

    if (!targetTrait) {
      // Prefer an in-progress trait first, otherwise pick best category match
      const inProgress = MASTER_PLAYSTYLE_TRAITS.find(
        (t) => !traits.includes(t.name) && (playstyleXP[t.name] || 0) > 0,
      );
      targetTrait =
        inProgress ||
        MASTER_PLAYSTYLE_TRAITS.find(
          (t) => !traits.includes(t.name) && preferredCats.includes(t.category),
        ) ||
        MASTER_PLAYSTYLE_TRAITS.find((t) => !traits.includes(t.name));
    }

    if (targetTrait) {
      const prevXp = playstyleXP[targetTrait.name] || 0;
      const gainXp = 40;
      const nextXp = Math.min(100, prevXp + gainXp);
      playstyleXP[targetTrait.name] = nextXp;
      fitness = Math.max(10, fitness - 7);
      managerRel = Math.min(100, managerRel + 1);
      apLeft -= 1;
      apSpent += 1;

      if (nextXp >= 100 && !traits.includes(targetTrait.name)) {
        traits.push(targetTrait.name);
        unlockedPlaystyles.push(targetTrait.name);
        morale = Math.min(100, morale + 5);
        summaryLines.push(`Unlocked Playstyle Trait: ${targetTrait.name}! (1 AP)`);
      } else {
        summaryLines.push(
          `Playstyle Mastery (${targetTrait.name}): +${gainXp} XP -> ${nextXp}/100 (1 AP)`,
        );
      }
    }
  }

  // Step 4: Auto Weak-Foot Lab (1 AP if not maxed at 5★)
  if (config.autoWeakFoot && weakFoot < 5 && apLeft >= 1 && fitness > 15) {
    const wfGain = 30;
    const totalXp = weakFootProgress + wfGain;
    if (totalXp >= 100) {
      weakFoot = Math.min(5, weakFoot + 1);
      weakFootProgress = weakFoot >= 5 ? 100 : totalXp - 100;
      weakFootUpgraded = true;
      morale = Math.min(100, morale + 4);
      summaryLines.push(`Weak-Foot Upgraded to ${weakFoot}★ Stars! (1 AP)`);
    } else {
      weakFootProgress = totalXp;
      summaryLines.push(`Weak-Foot Lab: +${wfGain} XP (${weakFootProgress}/100 toward ${weakFoot + 1}★) (1 AP)`);
    }
    fitness = Math.max(10, fitness - 7);
    managerRel = Math.min(100, managerRel + 1);
    apLeft -= 1;
    apSpent += 1;
  }

  // Step 5: Spend all remaining AP on targeted skill attribute drills
  const rawPool =
    config.skillFocus === "position_core"
      ? POSITION_CORE_ATTRS[pos] || FOCUS_ATTRS.position_core
      : isGK && config.skillFocus !== "physical"
        ? FOCUS_ATTRS.goalkeeping
        : FOCUS_ATTRS[config.skillFocus] || FOCUS_ATTRS.balanced;

  // Keep only attributes that actually exist on CustomPlayer["attributes"] and are < 99
  const validPool = rawPool.filter(
    (k) => typeof attrs[k] === "number" && (attrs[k] as number) < 99,
  );
  const fallbackPool = (Object.keys(attrs) as AttributeName[]).filter(
    (k) => typeof attrs[k] === "number" && (attrs[k] as number) < 99,
  );
  const targetPool = validPool.length > 0 ? validPool : fallbackPool;

  const devMultiplier = state.developmentBoost && state.developmentBoost > 1 ? 1.15 : 1;
  const ageFactor = state.age <= 23 ? 1.1 : state.age >= 32 ? 0.75 : 1.0;

  let drillIndex = 0;
  while (apLeft > 0 && targetPool.length > 0) {
    // If fitness drops critically low mid-session and fitnessGuard is active, recover instead
    if (config.fitnessGuard && fitness < 35) {
      fitness = Math.min(100, fitness + 15);
      apLeft -= 1;
      apSpent += 1;
      summaryLines.push("Auto Recovery Session: +15% Fitness (1 AP)");
      continue;
    }

    // Pick 2 attributes per AP (prioritizing lower stats in the focus pool for realistic well-rounded growth)
    const sortedPool = [...targetPool].sort(
      (a, b) => ((attrs[a] as number) || 50) - ((attrs[b] as number) || 50),
    );
    const primary = sortedPool[drillIndex % sortedPool.length];
    const secondary = sortedPool[(drillIndex + 1) % sortedPool.length];

    const primaryVal = (attrs[primary] as number) || 60;
    const primaryGain = primaryVal >= 90 ? 1 : Math.round(1.5 * devMultiplier * ageFactor);
    const actualPrimaryGain = Math.min(99 - primaryVal, Math.max(1, primaryGain));

    if (actualPrimaryGain > 0) {
      attrs[primary] = primaryVal + actualPrimaryGain;
      attributeGains[primary as string] = (attributeGains[primary as string] || 0) + actualPrimaryGain;
    }

    if (secondary && secondary !== primary) {
      const secVal = (attrs[secondary] as number) || 60;
      const actualSecGain = Math.min(99 - secVal, 1);
      if (actualSecGain > 0) {
        attrs[secondary] = secVal + actualSecGain;
        attributeGains[secondary as string] = (attributeGains[secondary as string] || 0) + actualSecGain;
      }
    }

    fitness = Math.max(10, fitness - 7);
    managerRel = Math.min(100, managerRel + 1);
    apLeft -= 1;
    apSpent += 1;
    drillIndex += 2;
  }

  const gainEntries = Object.entries(attributeGains);
  if (gainEntries.length > 0) {
    const formatted = gainEntries
      .map(([k, v]) => `+${v} ${formatAttrLabel(k)}`)
      .join(", ");
    summaryLines.push(`Skill Drills (${config.skillFocus.replace("_", " ")}): ${formatted}`);
  }

  const newOvr = calculateOvr(attrs, pos);
  const ovrDelta = newOvr - oldOvr;

  const updatedPlayer: CustomPlayer = {
    ...player,
    attributes: attrs,
    ovr: newOvr,
    traits,
    playstyleXP,
    weakFoot,
    weakFootProgress,
    ...(positionRetraining ? { positionRetraining } : {}),
  };

  const updatedState: JourneyState = {
    ...state,
    ovr: newOvr,
    fitness,
    morale,
    managerRel,
    trainingAutomation: config,
    lastAutoTrainingSummary: {
      year: state.year,
      isMidSeason: Boolean(state.isMidSeason),
      apSpent,
      summaryLines,
    },
  };

  return {
    updatedPlayer,
    updatedState,
    apSpent,
    summaryLines,
    attributeGains,
    unlockedPlaystyles,
    weakFootUpgraded,
    ovrDelta,
  };
}
