import { CustomPlayer, SeasonResult, Club, Manager } from "../types";
import { getLeagueProfile } from "../utils/clubUtils";
import { getScenarioPlayerSignature } from "../data/scenarioPlayerProfiles";

export interface TacticalContext {
  managerStyle: string; // "possession", "counter_attack", "crossing", "pressing", "attacking", "defensive", "pragmatic"
  teamTier: number; // 1 = World Class, 2 = Top, 3 = Mid, 4 = Lower
  teamReputation: number; // 0-100
  teamAverageOvr?: number; // Average OVR of player's club squad (e.g. 86 for Real Madrid, 72 for mid-table, 62 for lower)
  leagueAverageOvr?: number; // Average OVR of opponents in the league/competition (e.g. 82 for Premier League, 73 for Championship)
  competitionTier?: number; // 1 = World Class / UCL, 2 = Top League, 3 = Lower Div, 4 = Domestic Cup
  competitionName?: string; // e.g. "Champions League", "Premier League", "FA Cup"
  leagueName?: string; // Domestic league name for league-specific tactical & statistical environment
  currentYear?: number; // Year for historical era and league format calibration
  teammatePlaymaking: number; // 0-100 (determines quality of passes delivered to player)
  teammateFinishing: number; // 0-100 (determines conversion rate of player's key passes)
  teammateDefending: number; // 0-100 (determines team clean sheet likelihood)
  goalShareMult?: number; // Balances frontline scoring distribution across elite attacking partnerships
  assistSynergyMult?: number; // Scales teammate finishing off player's passes in iconic frontlines
}

export interface MatchEvent {
  minute: number;
  type:
    | "SHOT"
    | "PASS"
    | "KEY_PASS"
    | "CROSS"
    | "DRIBBLE"
    | "TACKLE"
    | "INTERCEPT"
    | "CLEAR"
    | "SAVE"
    | "CLAIM"
    | "FOUL";
  success: boolean;
  isGoal?: boolean;
  isAssist?: boolean;
  xG?: number;
  xA?: number;
  description?: string;
}

export interface SingleMatchResult {
  matches: number; // 1
  goals: number;
  assists: number;
  shots: number;
  shotsOnTarget: number;
  xG: number;
  xA: number;
  passes: number;
  completedPasses: number;
  passAccuracy: number;
  keyPasses: number;
  crosses: number;
  completedCrosses: number;
  dribbles: number;
  completedDribbles: number;
  tackles: number;
  tacklesWon: number;
  interceptions: number;
  clearances: number;
  recoveries: number;
  duels: number;
  duelsWon: number;
  saves: number;
  cleanSheet: boolean;
  goalsConceded: number;
  fouls: number;
  rating: number;
}

export interface DecisionWeights {
  shoot: number;
  shortPass: number;
  keyPass: number;
  longPass: number;
  cross: number;
  dribble: number;
  holdBall: number;
  tackle: number;
  intercept: number;
  clear: number;
  press: number;
  save: number;
  claim: number;
}

/**
 * LAYER 1: TRAIT & POSITION DECISION MATRIX
 * Returns decision probability weights for a given position and archetype/trait.
 */
export const getDecisionWeights = (
  position: string,
  traitOrArchetype: string,
  managerStyle: string,
  attributes?: any,
  relativeContext?: { playerOvr?: number; teamAverageOvr?: number; leagueAverageOvr?: number },
): DecisionWeights => {
  const pos = (position || "ST").toUpperCase();
  const arc = (traitOrArchetype || "").toLowerCase();
  const mgr = (managerStyle || "").toLowerCase();

  // Baseline weights by position
  let weights: DecisionWeights = {
    shoot: 10,
    shortPass: 30,
    keyPass: 10,
    longPass: 5,
    cross: 5,
    dribble: 10,
    holdBall: 10,
    tackle: 5,
    intercept: 5,
    clear: 5,
    press: 5,
    save: 0,
    claim: 0,
  };

  if (["ST", "CF"].includes(pos)) {
    weights = {
      shoot: 16,
      shortPass: 33,
      keyPass: 15,
      longPass: 2,
      cross: 5,
      dribble: 14,
      holdBall: 12,
      tackle: 4,
      intercept: 3,
      clear: 0,
      press: 7,
      save: 0,
      claim: 0,
    };
  } else if (["LW", "RW", "WING"].includes(pos)) {
    weights = {
      shoot: 12,
      shortPass: 26,
      keyPass: 18,
      longPass: 4,
      cross: 20,
      dribble: 18,
      holdBall: 6,
      tackle: 3,
      intercept: 2,
      clear: 0,
      press: 5,
      save: 0,
      claim: 0,
    };
  } else if (["LM", "RM"].includes(pos)) {
    weights = {
      shoot: 8,
      shortPass: 32,
      keyPass: 18,
      longPass: 6,
      cross: 20,
      dribble: 14,
      holdBall: 6,
      tackle: 4,
      intercept: 3,
      clear: 1,
      press: 5,
      save: 0,
      claim: 0,
    };
  } else if (["CAM", "AM"].includes(pos)) {
    const isShadowStriker =
      arc.includes("shadow striker") ||
      arc.includes("second striker");
    weights = {
      shoot: isShadowStriker ? 12 : 9,
      shortPass: 35,
      keyPass: 24,
      longPass: 9,
      cross: 8,
      dribble: 13,
      holdBall: 8,
      tackle: 3,
      intercept: 2,
      clear: 0,
      press: 4,
      save: 0,
      claim: 0,
    };
  } else if (["CM"].includes(pos)) {
    weights = {
      shoot: 8,
      shortPass: 40,
      keyPass: 12,
      longPass: 14,
      cross: 4,
      dribble: 8,
      holdBall: 8,
      tackle: 8,
      intercept: 6,
      clear: 1,
      press: 5,
      save: 0,
      claim: 0,
    };
  } else if (["CDM", "DM"].includes(pos)) {
    weights = {
      shoot: 2,
      shortPass: 46,
      keyPass: 8,
      longPass: 16,
      cross: 2,
      dribble: 4,
      holdBall: 10,
      tackle: 16,
      intercept: 14,
      clear: 6,
      press: 8,
      save: 0,
      claim: 0,
    };
  } else if (["LB", "RB", "LWB", "RWB", "FB"].includes(pos)) {
    weights = {
      shoot: 2,
      shortPass: 32,
      keyPass: 10,
      longPass: 8,
      cross: 20,
      dribble: 12,
      holdBall: 6,
      tackle: 14,
      intercept: 12,
      clear: 6,
      press: 6,
      save: 0,
      claim: 0,
    };
  } else if (["CB"].includes(pos)) {
    weights = {
      shoot: 1,
      shortPass: 38,
      keyPass: 2,
      longPass: 10,
      cross: 1,
      dribble: 2,
      holdBall: 8,
      tackle: 20,
      intercept: 18,
      clear: 18,
      press: 5,
      save: 0,
      claim: 0,
    };
  } else if (pos === "GK") {
    weights = {
      shoot: 0,
      shortPass: 15,
      keyPass: 0,
      longPass: 25,
      cross: 0,
      dribble: 0,
      holdBall: 10,
      tackle: 0,
      intercept: 2,
      clear: 15,
      press: 0,
      save: 45,
      claim: 20,
    };
  }

  // LAYER 2: TRAIT & ARCHETYPE MODIFIERS (What the player TRIES to do across all 50+ archetypes)
  if (arc.includes("poacher") || arc.includes("fox in the box") || arc.includes("clinical finisher") || arc.includes("goal machine")) {
    weights.shoot *= 1.75;
    weights.keyPass *= 0.78;
    weights.dribble *= 0.65;
    weights.cross *= 0.45;
    weights.holdBall *= 1.2;
    weights.shortPass *= 1.15;
  } else if (arc.includes("complete forward") || arc.includes("all-around striker")) {
    weights.shoot *= 1.45;
    weights.keyPass *= 1.20;
    weights.dribble *= 1.20;
    weights.holdBall *= 1.30;
  } else if (arc.includes("pressing forward") || arc.includes("defensive forward")) {
    weights.press *= 1.90;
    weights.tackle *= 1.45;
    weights.shoot *= 1.20;
    weights.shortPass *= 1.20;
  } else if (arc.includes("false 9") || arc.includes("deep-lying forward")) {
    weights.shoot *= 0.75;
    weights.keyPass *= 1.45;
    weights.shortPass *= 1.50;
    weights.dribble *= 1.30;
    weights.holdBall *= 1.40;
  } else if (arc.includes("traditional winger") || arc.includes("crosser") || arc.includes("wide playmaker")) {
    weights.cross *= 2.15;
    weights.dribble *= 1.55;
    weights.keyPass *= 1.25;
    weights.shoot *= 0.60;
  } else if (arc.includes("inside forward") || arc.includes("sniper") || arc.includes("inverted winger") || arc.includes("goalscoring winger")) {
    weights.shoot *= 1.70;
    weights.dribble *= 1.50;
    weights.cross *= 0.45;
  } else if (arc.includes("explosive winger") || arc.includes("speed demon") || arc.includes("speedster")) {
    weights.dribble *= 1.65;
    weights.shoot *= 1.35;
    weights.cross *= 1.25;
  } else if (arc.includes("flair") || arc.includes("dribbling wizard") || arc.includes("showman") || arc.includes("street")) {
    weights.dribble *= 1.85;
    weights.keyPass *= 1.20;
    weights.shoot *= 1.15;
  } else if (arc.includes("ball playing defender") || arc.includes("libero") || arc.includes("modern cb")) {
    weights.longPass *= 2.0;
    weights.shortPass *= 1.6;
    weights.clear *= 0.45;
    weights.intercept *= 1.35;
  } else if (arc.includes("stopper") || arc.includes("no-nonsense") || arc.includes("aerial monster") || arc.includes("enforcer")) {
    weights.tackle *= 1.55;
    weights.clear *= 1.50;
    weights.intercept *= 1.25;
    weights.dribble *= 0.50;
  } else if (arc.includes("cover defender") || arc.includes("reader")) {
    weights.intercept *= 1.65;
    weights.shortPass *= 1.30;
    weights.tackle *= 1.15;
  } else if (arc.includes("inverted full back") || arc.includes("inverted wing back")) {
    weights.shortPass *= 1.55;
    weights.keyPass *= 1.35;
    weights.longPass *= 1.40;
    weights.cross *= 0.65;
    weights.intercept *= 1.25;
  } else if (arc.includes("attacking full back") || arc.includes("wing back") || arc.includes("overlapping")) {
    weights.cross *= 1.75;
    weights.dribble *= 1.35;
    weights.keyPass *= 1.25;
    weights.shoot *= 1.20;
  } else if (arc.includes("destroyer") || arc.includes("ball winner") || arc.includes("anchor")) {
    weights.tackle *= 1.95;
    weights.intercept *= 1.70;
    weights.press *= 1.75;
    weights.shortPass *= 0.85;
    weights.keyPass *= 0.35;
  } else if (arc.includes("regista") || arc.includes("deep-lying playmaker") || arc.includes("deep controller") || arc.includes("tempo controller")) {
    weights.shortPass *= 1.70;
    weights.longPass *= 1.85;
    weights.keyPass *= 1.35;
    weights.holdBall *= 1.35;
    weights.shoot *= 0.65;
  } else if (arc.includes("sweeper keeper")) {
    weights.claim *= 1.5;
    weights.longPass *= 1.6;
    weights.intercept *= 2.0;
    weights.clear *= 0.6;
  } else if (arc.includes("target man") || arc.includes("physical giant")) {
    weights.holdBall *= 1.8;
    weights.shoot *= 1.25;
    weights.shortPass *= 1.35;
    weights.keyPass *= 1.1;
  } else if (arc.includes("playmaker") || arc.includes("maestro") || arc.includes("number 10") || arc.includes("chance creator") || arc.includes("orchestrator")) {
    weights.keyPass *= 1.35;
    weights.shortPass *= 1.6;
    weights.longPass *= 1.4;
    weights.shoot *= 0.75;
  } else if (arc.includes("box-to-box") || arc.includes("engine") || arc.includes("complete midfielder")) {
    weights.press *= 1.6;
    weights.tackle *= 1.4;
    weights.keyPass *= 1.1;
    weights.shoot *= 1.25;
  } else if (arc.includes("shadow striker") || arc.includes("second striker") || arc.includes("goalscoring")) {
    weights.shoot *= 1.7;
    weights.shortPass *= 1.25;
    weights.keyPass *= 1.05;
  }

  // Playstyle Trait Modifiers on Decision Selection
  const playerTraits: string[] = (relativeContext as any)?.traits || [];
  if (playerTraits.length > 0) {
    const tStr = playerTraits.join(" | ").toLowerCase();
    if (tStr.includes("long ranger")) weights.shoot *= 1.22;
    if (tStr.includes("finesse shot") || tStr.includes("fox in the box")) weights.shoot *= 1.15;
    if (tStr.includes("incisive pass") || tStr.includes("deep-lying maestro")) weights.keyPass *= 1.22;
    if (tStr.includes("tiki-taka")) weights.shortPass *= 1.25;
    if (tStr.includes("long ball maestro")) weights.longPass *= 1.35;
    if (tStr.includes("whipped crosser")) weights.cross *= 1.35;
    if (tStr.includes("technical dribbler") || tStr.includes("speedster")) weights.dribble *= 1.25;
    if (tStr.includes("press resistant")) weights.holdBall *= 1.25;
    if (tStr.includes("interceptor")) weights.intercept *= 1.28;
    if (tStr.includes("bruiser") || tStr.includes("dives into tackles")) weights.tackle *= 1.25;
  }

  if (attributes) {
    const paceAvg = ((attributes.pace || 50) + (attributes.acceleration || 50)) / 2;
    const vision = attributes.vision || 50;
    const passing = attributes.passing || 50;
    const finishing = attributes.finishing || 50;
    const positioning = attributes.positioning || 50;
    const crossing = attributes.crossing || 50;
    const dribbling = attributes.dribbling || 50;
    const agility = attributes.agility || 50;
    const strength = attributes.strength || 50;
    const heading = attributes.heading || 50;
    const tackling = attributes.tackling || 50;
    const defAware = attributes.defensiveAwareness || 50;

    // ATTRIBUTE SYNERGY 1: VISION & PLAYMAKER MASTER CLASS
    // High vision creates supernatural key pass volume for attacking playmakers (CAM, Winger, CM)
    const isAttackingPosition = ["CAM", "AM", "CM", "LM", "RM", "LW", "RW", "WING"].includes(pos);
    const isForwardPosition = ["ST", "CF"].includes(pos);
    
    if (vision >= 90) {
      const visionMultiplier = isAttackingPosition ? (1.30 + (vision - 90) * 0.02) : 1.15;
      weights.keyPass *= visionMultiplier;
      weights.shortPass *= 1.15;
      weights.longPass *= 1.10;
      if (crossing >= 80) weights.cross *= 1.20;
    } else if (vision >= 84 || passing >= 84) {
      const modestMultiplier = isAttackingPosition ? 1.18 : 1.08;
      weights.keyPass *= modestMultiplier;
      weights.shortPass *= 1.10;
      weights.longPass *= 1.05;
    }

    if (paceAvg >= 75 && vision >= 72 && passing >= 72 && isAttackingPosition) {
      const paceSynergy = 1.10 + (paceAvg - 75) * 0.005;
      weights.keyPass *= paceSynergy;
      weights.shortPass *= 1.05;
      weights.dribble *= 1.05;
    }

    // ATTRIBUTE SYNERGY 2: PACY FINISHER & GOALSCORING MIDFIELDER (Pace + Positioning + Finishing + Long Shots)
    const longShotsVal = attributes.longShots || 50;
    if (paceAvg >= 75 && positioning >= 75 && finishing >= 75) {
      weights.shoot *= 1.45;
      weights.holdBall *= 0.65;
    } else if (["CAM", "AM", "CM", "LM", "RM"].includes(pos)) {
      if (finishing >= 80 || positioning >= 80 || longShotsVal >= 80) {
        weights.shoot *= 1.55;
      }
      if (finishing >= 88 || longShotsVal >= 88) {
        weights.shoot *= 1.35;
      }
    }

    // ATTRIBUTE SYNERGY 3: PACY WING CREATOR (Pace + Dribbling + Crossing/Vision)
    if (paceAvg >= 75 && dribbling >= 75 && (crossing >= 75 || vision >= 75)) {
      weights.cross *= 1.5;
      weights.keyPass *= 1.35;
      weights.dribble *= 1.4;
    } else if (crossing >= 88) {
      weights.cross *= 1.6;
    } else if (crossing >= 82) {
      weights.cross *= 1.25;
    }

    // ATTRIBUTE SYNERGY 4: PRESS-RESISTANT MAESTRO (Agility/Balance + Dribbling/BallControl + Vision)
    if (agility >= 78 && dribbling >= 78 && vision >= 78) {
      weights.keyPass *= 1.25;
      weights.shortPass *= 1.30;
    }

    // ATTRIBUTE SYNERGY 5: PHYSICAL TARGET MAN (Strength + Heading + Positioning)
    if (strength >= 80 && heading >= 75) {
      weights.holdBall *= 1.6;
      weights.shoot *= 1.25;
      weights.cross *= 0.8;
    }

    // ATTRIBUTE SYNERGY 6: PACY HIGH-PRESS BALL WINNER (Pace + Tackling + Defensive Awareness)
    if (paceAvg >= 75 && tackling >= 75 && defAware >= 75) {
      weights.press *= 1.5;
      weights.tackle *= 1.4;
      weights.intercept *= 1.35;
    }
  }

  // TACTICAL & MANAGER MODIFIERS
  if (mgr.includes("possession")) {
    weights.shortPass *= 1.6;
    weights.holdBall *= 1.4;
    weights.longPass *= 0.6;
  } else if (mgr.includes("counter")) {
    weights.dribble *= 1.5;
    weights.longPass *= 1.5;
    weights.shoot *= 1.3;
  } else if (mgr.includes("crossing")) {
    weights.cross *= 2.0;
  } else if (mgr.includes("pressing")) {
    weights.press *= 1.8;
    weights.tackle *= 1.5;
  }

  // RELATIVE TALISMAN vs ROLE PLAYER DECISION SHIFTS
  if (relativeContext && relativeContext.playerOvr && relativeContext.teamAverageOvr) {
    const teamDelta = relativeContext.playerOvr - relativeContext.teamAverageOvr;
    if (teamDelta >= 5) {
      // Talisman effect: Player demands the ball and drives offensive actions
      const talismanFactor = 1.0 + Math.min(0.35, (teamDelta - 4) * 0.022);
      weights.shoot *= talismanFactor;
      weights.keyPass *= (1.0 + Math.min(0.40, (teamDelta - 4) * 0.025));
      weights.dribble *= (1.0 + Math.min(0.25, (teamDelta - 4) * 0.015));
      weights.shortPass *= 0.88; // Fewer safe side-passes
    } else if (teamDelta <= -5) {
      // Role player effect: Plays simpler link-up, deferring key actions to star teammates
      weights.shortPass *= 1.25;
      weights.shoot *= 0.82;
    }
  }

  return weights;
};

/**
 * LAYER 3: ACTION SUCCESS PROBABILITY
 * Evaluates probability of success for an attempted action based on player attributes, opponent capability, and situational factors.
 */
export const calculateActionSuccess = (
  action: keyof DecisionWeights,
  player: CustomPlayer,
  tactics: TacticalContext,
  matchContext: {
    opponentDifficulty: number; // 0-100
    fatigue: number; // 0-1 (0 = fresh, 1 = exhausted)
    confidence: number; // 0.5 - 1.5
    isHome: boolean;
    isBigMatch: boolean;
  },
): { success: boolean; isGoal?: boolean; isAssist?: boolean; xG?: number; xA?: number } => {
  const atts = player.attributes || ({} as any);
  const opp = matchContext.opponentDifficulty;
  const fat = matchContext.fatigue;
  const conf = matchContext.confidence;
  const homeBonus = matchContext.isHome ? 1.05 : 0.96;

  const playerOvr = (player as any).ovr || (player as any).currentAbility || 72;
  const oppDifficulty = Math.max(45, opp);

  // Derive Team & League relative baselines using LeagueProfile
  const teamTier = tactics.teamTier || 2;
  const teamReputation = tactics.teamReputation || 75;
  const leagueProfile = getLeagueProfile(
    tactics.leagueName || tactics.competitionName || "Premier League",
    tactics.currentYear || 2024,
    teamTier,
    teamReputation
  );
  const teamAverageOvr = tactics.teamAverageOvr ?? Math.min(92, Math.max(55, Math.round(52 + (teamReputation * 0.38) + (5 - Math.min(4, teamTier)) * 2)));
  const leagueAverageOvr = tactics.leagueAverageOvr ?? Math.round(leagueProfile.avgOvr);

  const teamDelta = playerOvr - teamAverageOvr; // Positive = Talisman, Negative = Role Player on elite team
  const leagueDelta = playerOvr - oppDifficulty; // Positive = Outclasses opponent, Negative = Under-leveled

  const playerTraitsLower = (player.traits || []).map((t) => t.toLowerCase());
  const hasTrait = (kw: string) => playerTraitsLower.some((t) => t.includes(kw));

  // Ability factor: 96+ GOAT immortal tier unlocks unmatched execution; lower OVR in lower divisions reduced
  const abilityFactor = playerOvr >= 96 ? 1.25 + (playerOvr - 96) * 0.05 : playerOvr >= 90 ? 1.10 + (playerOvr - 90) * 0.025 : playerOvr < 78 ? Math.min(1.0, Math.pow(playerOvr / 78, 2.0)) : 1.0;

  // League Class Gap Multiplier: Outclassing opposition defenders creates effortless execution
  const leagueClassMultiplier = leagueDelta >= 0 ? (1.0 + Math.min(0.40, leagueDelta * 0.018)) : (1.0 + Math.max(-0.35, leagueDelta * 0.020));

  // Leadership trait steadies performance under pressure
  const leadershipFactor = hasTrait("leadership") ? 1.04 : 1.0;

  // Relative quality ratio: Player OVR vs Opponent Defense rating
  const relativeQuality = Math.max(0.45, Math.min(1.85, (playerOvr / oppDifficulty) * abilityFactor * leagueClassMultiplier * leadershipFactor));

  // Big Match Pressure check
  let bigMatchFactor = 1.0;
  if (matchContext.isBigMatch) {
    const bigMatchPerf = player.hiddenAttributes?.bigMatchPerformance || 70;
    bigMatchFactor = 0.85 + (bigMatchPerf / 100) * 0.3; // 0.85 to 1.15
    if (hasTrait("leadership") || (player.hiddenAttributes?.clutchFactor || 65) >= 85) {
      bigMatchFactor = Math.max(1.0, bigMatchFactor * 1.06);
    }
  }

  const randomRoll = Math.random();

  if (action === "shoot") {
    const finishing = atts.finishing || 70;
    const composure = atts.composure || 70;
    const positioning = atts.positioning || 70;
    const longShots = atts.longShots || 65;
    const shotPower = atts.shotPower || 70;
    const paceAvg = ((atts.pace || 70) + (atts.acceleration || 70)) / 2;
    const strength = atts.strength || 70;
    const heading = atts.heading || 70;
    const freeKicks = atts.freeKicks || 60;

    // Is it inside the box or outside?
    const pPos = (player.position || "").toUpperCase();
    const isCAMPos = ["CAM", "AM", "CM"].includes(pPos);
    const isStrikerPos = ["ST", "CF", "STRIKER"].includes(pPos);
    const isInsideBox = Math.random() < (isStrikerPos ? 0.72 : isCAMPos ? 0.52 : 0.62);
    let xG = isInsideBox
      ? 0.12 + (positioning / 100) * 0.14 + (composure / 100) * 0.06
      : 0.03 + (longShots / 100) * 0.04 + (shotPower / 100) * 0.02;

    // Adjust xG by team setup, archetype & traits
    if ((player.archetype?.toLowerCase().includes("poacher") || hasTrait("fox in the box")) && isInsideBox) {
      xG += 0.04;
    }
    if (hasTrait("acrobatic") && isInsideBox) {
      xG += 0.03;
    }
    if (hasTrait("power header") && isInsideBox && heading >= 78) {
      xG += 0.035;
    }
    if (!isInsideBox && (hasTrait("long ranger") || hasTrait("dead ball") || freeKicks >= 85)) {
      xG += 0.025;
    }

    // SYNERGY: Pacy Finisher off-the-ball breakaways behind defense produce 1v1s with higher xG
    if (paceAvg >= 78 && positioning >= 75 && finishing >= 75 && isInsideBox) {
      xG += 0.06; // High xG 1v1 breakaway chance
    } else if (paceAvg >= 72 && positioning >= 72 && isInsideBox) {
      xG += 0.03;
    }

    // SYNERGY: Shadow Striker / Attacking Midfield Late Box Runs (moderate bonus only for true shadow strikers)
    if (isCAMPos && (player.archetype || "").toLowerCase().includes("shadow") && (finishing >= 80 || positioning >= 82)) {
      xG += 0.025;
    }

    const volleys = atts.volleys || finishing;
    const curve = atts.curve || 65;
    const reactions = atts.reactions || positioning;
    const jumping = atts.jumping || 68;

    // SYNERGY: Aerial & Physical Dominator converts set pieces & physical duels inside the box
    if (strength >= 80 && heading >= 78 && jumping >= 76 && isInsideBox) {
      xG += 0.04;
    }

    let shotAttribute = isInsideBox
      ? (finishing * 0.40 + composure * 0.20 + positioning * 0.16 + reactions * 0.08 + volleys * 0.08 + paceAvg * 0.08)
      : (longShots * 0.40 + shotPower * 0.30 + curve * 0.12 + finishing * 0.10 + composure * 0.08);

    const posShotScale = isCAMPos ? 0.21 : isStrikerPos ? 0.25 : 0.23;
    let baseSuccessProb = (shotAttribute / 100) * posShotScale * relativeQuality * leagueProfile.goalMultiplier * (1 - fat * 0.12) * conf * homeBonus * bigMatchFactor;
    
    // Playstyle Trait Conversion Boosts
    if (hasTrait("finesse shot") || curve >= 86) baseSuccessProb *= 1.08;
    if (isInsideBox && (hasTrait("fox in the box") || hasTrait("acrobatic") || volleys >= 86)) baseSuccessProb *= 1.10;
    if (isInsideBox && (hasTrait("power header") || (heading >= 85 && jumping >= 82))) baseSuccessProb *= 1.08;
    if (!isInsideBox && hasTrait("long ranger")) baseSuccessProb *= 1.14;
    if (!isInsideBox && (hasTrait("dead ball") || freeKicks >= 86)) baseSuccessProb *= 1.10;

    // Pace + Finishing Synergy boost
    if (paceAvg >= 82 && finishing >= 82 && !isCAMPos) baseSuccessProb *= 1.06;
    
    // Contextual Goal Balance: Punish players who lack finishing relative to the opponent's level
    const levelThreshold = opp;
    if (isInsideBox && finishing < levelThreshold) {
      const deficit = levelThreshold - finishing;
      baseSuccessProb *= Math.max(0.40, 1 - (deficit * 0.025));
    } else if (isInsideBox && finishing < levelThreshold + 4) {
      baseSuccessProb *= 0.85;
    }
    
    if (!isInsideBox && longShots < levelThreshold) {
      const deficit = levelThreshold - longShots;
      baseSuccessProb *= Math.max(0.30, 1 - (deficit * 0.03));
    } else if (!isInsideBox && longShots < levelThreshold + 4) {
      baseSuccessProb *= 0.70;
    }

    const goalShareMult = tactics.goalShareMult ?? 1.0;
    const goalProb = Math.min(0.44, baseSuccessProb * goalShareMult * Math.min(1.25, xG * 1.40));
    const isGoal = randomRoll < goalProb;

    return { success: isGoal || randomRoll < baseSuccessProb * 1.2, isGoal, xG: Math.round(xG * 100) / 100 };
  }

  if (action === "keyPass") {
    const vision = atts.vision || 70;
    const passing = atts.passing || 70;
    const longPassing = atts.longPassing || passing;
    const curve = atts.curve || 68;
    const composure = atts.composure || 70;
    const paceAvg = ((atts.pace || 70) + (atts.acceleration || 70)) / 2;

    const passQuality = (vision * 0.40 + passing * 0.35 + longPassing * 0.10 + curve * 0.05 + composure * 0.10) / 100;
    let passSuccessProb = passQuality * 0.55 * relativeQuality * leagueProfile.technicalEmphasis * (1 - fat * 0.15) * conf * homeBonus;
    const arch = (player.archetype || "").toLowerCase();
    const isPlaymaker =
      arch.includes("playmaker") ||
      arch.includes("maestro") ||
      arch.includes("number 10") ||
      arch.includes("creator") ||
      arch.includes("orchestrator") ||
      arch.includes("regista") ||
      arch.includes("tempo controller") ||
      arch.includes("deep controller") ||
      hasTrait("incisive pass") ||
      hasTrait("tiki-taka") ||
      hasTrait("deep-lying maestro");
    
    if (isPlaymaker) passSuccessProb *= 1.15;
    if (hasTrait("incisive pass")) passSuccessProb *= 1.10;
    if (hasTrait("long ball maestro")) passSuccessProb *= 1.08;
    if (vision >= 95) passSuccessProb *= 1.25;
    else if (vision >= 90) passSuccessProb *= 1.18;
    else if (vision >= 85) passSuccessProb *= 1.10;

    // REALISTIC ATTRIBUTE SYNERGY: PACY PLAYMAKER (Pace + Vision + Passing)
    if (paceAvg >= 82 && vision >= 75 && passing >= 75) {
      passSuccessProb *= 1.15;
    } else if (paceAvg >= 75 && vision >= 72 && passing >= 72) {
      passSuccessProb *= 1.08;
    } else if (paceAvg < 65 && vision < 85) {
      passSuccessProb *= 0.90;
    }

    // Contextual Assist Balance: Punish players who lack vision/passing relative to the opponent's level
    const levelThreshold = opp;
    if (vision < levelThreshold || passing < levelThreshold) {
      const deficit = Math.max(levelThreshold - vision, levelThreshold - passing);
      passSuccessProb *= Math.max(0.45, 1 - (deficit * 0.03));
    } else if (vision < levelThreshold + 4) {
      passSuccessProb *= 0.85;
    }

    const isKeyPassSuccess = randomRoll < passSuccessProb;

    let isAssist = false;
    let xA = isKeyPassSuccess ? Number((0.08 + (vision / 100) * 0.10 + (passing / 100) * 0.08 + (paceAvg >= 75 ? 0.02 : 0)).toFixed(2)) : 0.01;

    if (isKeyPassSuccess) {
      // Teammate finishing probability calibrated to real-world Opta conversion rates (~8-12%)
      let teammateFinishingProb = ((tactics.teammateFinishing / 100) * 0.046 + (passQuality * 0.026)) * leagueProfile.assistMultiplier;
      if (isPlaymaker) teammateFinishingProb += 0.008;
      if (hasTrait("incisive pass")) teammateFinishingProb += 0.009;
      
      // Balance Assist Inflation: non-playmakers' passes are moderately harder to finish against higher levels
      if (vision < levelThreshold || passing < levelThreshold) {
        const deficit = Math.max(levelThreshold - vision, levelThreshold - passing);
        teammateFinishingProb *= Math.max(0.65, 1 - (deficit * 0.02)); 
      }

      // Role Player on Elite Team Boost (setting up world-class finishes)
      if (teamDelta < -4) {
        teammateFinishingProb += Math.min(0.012, Math.abs(teamDelta) * 0.002);
      } else if (teamDelta > 4) {
        teammateFinishingProb -= Math.min(0.012, (teamDelta - 4) * 0.0025); // Lower conversion on weaker teams
      }

      // Striker & Playmaker box synergy
      const playerPos = (player.position || "").toUpperCase();
      const isForward = ["ST", "CF"].includes(playerPos);
      const isCentralCreator = ["CAM", "AM"].includes(playerPos);
      if (isForward) {
        teammateFinishingProb += 0.010;
      } else if (isCentralCreator) {
        teammateFinishingProb += 0.011; // Central No.10 through-balls into 1v1s
      }

      // Pacy Playmaker Assist Conversion Synergy (for attacking players)
      const isAttacker = ["CAM", "AM", "CM", "LM", "RM", "LW", "RW", "WING", "ST", "CF"].includes(playerPos);
      if (isAttacker) {
        if (paceAvg >= 82 && vision >= 78) {
          teammateFinishingProb += 0.005;
        } else if (paceAvg >= 75 && vision >= 72) {
          teammateFinishingProb += 0.0025;
        }

        if (vision >= 94) {
          teammateFinishingProb += 0.009;
        } else if (vision >= 89) {
          teammateFinishingProb += 0.006;
        } else if (vision >= 84) {
          teammateFinishingProb += 0.003;
        }
      }

      teammateFinishingProb *= tactics.assistSynergyMult ?? 1.0;
      isAssist = Math.random() < Math.min(0.18, teammateFinishingProb);
    }

    return { success: isKeyPassSuccess, isAssist, xA: Math.round(xA * 100) / 100 };
  }

  if (action === "cross") {
    const crossing = atts.crossing || 70;
    const curve = atts.curve || 65;
    const vision = atts.vision || 70;
    const paceAvg = ((atts.pace || 70) + (atts.acceleration || 70)) / 2;
    const crossQuality = (crossing * 0.5 + curve * 0.2 + vision * 0.2 + paceAvg * 0.1) / 100;
    let crossProb = crossQuality * 0.40 * relativeQuality * conf;
    const arch = (player.archetype || "").toLowerCase();
    const isCrosser =
      arch.includes("crosser") ||
      arch.includes("playmaker") ||
      arch.includes("winger") ||
      arch.includes("wide midfielder") ||
      arch.includes("wing back") ||
      arch.includes("attacking full back") ||
      hasTrait("whipped crosser");
    
    if (isCrosser) crossProb *= 1.20;
    if (hasTrait("whipped crosser")) crossProb *= 1.15;
    if (paceAvg >= 78 && crossing >= 75) crossProb *= 1.15; // Pacy winger reaching byline for cutbacks
    if (crossing >= 95) crossProb *= 1.30;
    else if (crossing >= 90) crossProb *= 1.20;
    else if (crossing >= 85) crossProb *= 1.10;
    
    // Contextual Assist Balance: Heavily punish poor crossers relative to the opponent's level
    const levelThreshold = opp;
    if (crossing < levelThreshold) {
      const deficit = levelThreshold - crossing;
      crossProb *= Math.max(0.40, 1 - (deficit * 0.03));
    } else if (crossing < levelThreshold + 4) {
      crossProb *= 0.85;
    }

    const success = randomRoll < crossProb;
    let isAssist = false;
    let xA = success ? Number((0.06 + (crossing / 100) * 0.08 + (curve / 100) * 0.04 + (paceAvg >= 78 ? 0.02 : 0)).toFixed(2)) : 0.01;
    if (success) {
      let teammateHeadingProb = ((tactics.teammateFinishing / 100) * 0.030 + (crossQuality * 0.022)) * leagueProfile.assistMultiplier;
      if (isCrosser) teammateHeadingProb += 0.010;
      if (hasTrait("whipped crosser")) teammateHeadingProb += 0.010;
      if (paceAvg >= 78 && crossing >= 75) teammateHeadingProb += 0.012; // Cutbacks across the 6-yard box
      
      // Balance Assist Inflation: poor crossers' crosses are harder to finish against this level
      if (crossing < levelThreshold) {
        const deficit = levelThreshold - crossing;
        teammateHeadingProb *= Math.max(0.50, 1 - (deficit * 0.035));
      }
      
      if (crossing >= 95) {
        teammateHeadingProb += 0.018;
      } else if (crossing >= 90) {
        teammateHeadingProb += 0.012;
      } else if (crossing >= 85) {
        teammateHeadingProb += 0.006;
      }
      teammateHeadingProb *= tactics.assistSynergyMult ?? 1.0;
      isAssist = Math.random() < Math.min(0.14, teammateHeadingProb);
    }

    return { success, isAssist, xA };
  }

  if (action === "dribble") {
    const dribbling = atts.dribbling || 70;
    const ballControl = atts.ballControl || 70;
    const agility = atts.agility || 70;
    const balance = atts.balance || agility;
    const flair = atts.flair || dribbling;
    const acceleration = atts.acceleration || 70;

    const dribbleScore = (dribbling * 0.30 + ballControl * 0.22 + agility * 0.16 + balance * 0.12 + flair * 0.08 + acceleration * 0.12) / 100;
    const oppTackle = opp / 100;
    let successProb = (dribbleScore * 0.75 - oppTackle * 0.25) * relativeQuality * conf * (1 - fat * 0.15);
    if (hasTrait("technical dribbler") || hasTrait("speedster") || hasTrait("press resistant")) {
      successProb *= 1.15;
    }

    return { success: randomRoll < Math.max(0.2, successProb) };
  }

  if (action === "tackle") {
    const tackling = atts.tackling || 65;
    const slidingTackle = atts.slidingTackle || tackling;
    const defensiveAwareness = atts.defensiveAwareness || 65;
    const strength = atts.strength || 65;
    const aggression = atts.aggression || 65;
    const paceAvg = ((atts.pace || 70) + (atts.acceleration || 70)) / 2;
    const vision = atts.vision || 60;

    const tackleScore = (tackling * 0.35 + slidingTackle * 0.12 + defensiveAwareness * 0.25 + strength * 0.12 + aggression * 0.06 + paceAvg * 0.10) / 100;
    let successProb = tackleScore * 0.70 * relativeQuality * (1 - fat * 0.1) * homeBonus;
    if (hasTrait("bruiser") || hasTrait("dives into tackles") || hasTrait("defensive anchor")) {
      successProb *= 1.14;
    }
    const success = randomRoll < Math.max(0.25, successProb);

    // High-press turnover assist synergy: Pacy defender/CDM winning ball high up triggers transition assist
    let isAssist = false;
    if (success && paceAvg >= 75 && tackling >= 72 && vision >= 70 && Math.random() < 0.035) {
      isAssist = true;
    }

    return { success, isAssist, xA: isAssist ? 0.08 : 0 };
  }

  if (action === "intercept") {
    const defensiveAwareness = atts.defensiveAwareness || 65;
    const interceptionsAttr = atts.interceptions || defensiveAwareness;
    const reactions = atts.reactions || 68;
    const acceleration = atts.acceleration || 65;

    const interceptScore = (defensiveAwareness * 0.38 + interceptionsAttr * 0.35 + reactions * 0.12 + acceleration * 0.15) / 100;
    const traitMult = hasTrait("interceptor") ? 1.16 : 1.0;
    return { success: randomRoll < interceptScore * 0.65 * relativeQuality * traitMult };
  }

  if (action === "save") {
    const gkReflexes = atts.gkReflexes || atts.reactions || 75;
    const gkDiving = atts.gkDiving || 75;
    const gkPositioning = atts.gkPositioning || 75;
    const gkHandling = atts.gkHandling || 72;
    const gkKicking = atts.gkKicking || 70;

    const saveScore = (gkReflexes * 0.34 + gkDiving * 0.26 + gkPositioning * 0.22 + gkHandling * 0.12 + gkKicking * 0.06) / 100;
    return { success: randomRoll < saveScore * 0.80 * relativeQuality * conf };
  }

  // Default short/long pass/clear/press/claim
  const generalPassScore = ((atts.passing || 70) * 0.7 + (atts.composure || 70) * 0.3) / 100;
  const passTraitBoost = (hasTrait("tiki-taka") || hasTrait("long ball maestro") || hasTrait("press resistant") || hasTrait("deep-lying maestro")) ? 1.06 : 1.0;
  const success = randomRoll < Math.min(0.96, generalPassScore * 0.82 * relativeQuality * passTraitBoost);
  
  let isAssist = false;
  if ((action === "shortPass" || action === "holdBall") && success) {
    // Chance a short pass / hold-up lay-off in or near the box becomes an assist
    const pos = (player.position || "ST").toUpperCase();
    const isAttacker = ["ST", "CF", "LW", "RW", "WING", "CAM", "AM"].includes(pos);
    const layoffAssistProb = isAttacker ? 0.015 : 0.003;
    
    if (Math.random() < layoffAssistProb * (tactics.teammateFinishing / 100)) {
      isAssist = true;
    }
  }
  
  return { success, isAssist };
};

/**
 * LAYER 3 & 4: MATCH SIMULATOR
 * Simulates 1 single match and returns comprehensive player statistics.
 */
export const simulateSingleMatch = (
  player: CustomPlayer,
  tactics: TacticalContext,
  matchContext: {
    opponentDifficulty: number;
    fatigue: number;
    confidence: number;
    isHome: boolean;
    isBigMatch: boolean;
  },
): SingleMatchResult => {
  const playerOvr = (player as any).ovr || (player as any).currentAbility || 72;
  const teamTier = tactics.teamTier || 2;
  const teamReputation = tactics.teamReputation || 75;
  const leagueProfile = getLeagueProfile(
    tactics.leagueName || tactics.competitionName || "Premier League",
    tactics.currentYear || 2024,
    teamTier,
    teamReputation
  );
  const teamAverageOvr = tactics.teamAverageOvr ?? Math.min(92, Math.max(55, Math.round(52 + (teamReputation * 0.38) + (5 - Math.min(4, teamTier)) * 2)));
  const leagueAverageOvr = tactics.leagueAverageOvr ?? Math.round(leagueProfile.avgOvr);

  const teamDelta = playerOvr - teamAverageOvr; // Positive = Talisman, Negative = Role player

  const weights = getDecisionWeights(player.position, player.archetype || "", tactics.managerStyle, player.attributes, {
    playerOvr,
    teamAverageOvr,
    leagueAverageOvr,
    traits: player.traits || [],
  } as any);
  const totalWeight = Object.values(weights).reduce((a, b) => a + b, 0);

  // Teammate & Squad boosts: Elite playmakers delivery
  const playmakingBoost = (tactics.teammatePlaymaking / 100);

  // Determine number of possession opportunities for this player (~25 to 55 per match)
  const pos = (player.position || "ST").toUpperCase();
  let baseEvents = 35;
  if (["CM", "CAM", "CDM"].includes(pos)) baseEvents = 50;
  else if (["LW", "RW", "LM", "RM", "LB", "RB"].includes(pos)) baseEvents = 42;
  else if (pos === "GK") baseEvents = 18;

  // Talisman Possession Share Multiplier: Stars on weaker teams get far more touches & usage share
  const talismanShare = teamDelta > 0 ? (1.0 + Math.min(0.35, teamDelta * 0.020)) : (1.0 + Math.max(-0.22, teamDelta * 0.015));

  // Team control factor based on club tier & reputation
  const teamControlFactor = 0.80 + (tactics.teamReputation / 100) * 0.30 + (5 - Math.min(4, tactics.teamTier)) * 0.04;
  const numPossessions = Math.floor(baseEvents * teamControlFactor * talismanShare * (0.85 + Math.random() * 0.3));

  let goals = 0;
  let assists = 0;
  let shots = 0;
  let shotsOnTarget = 0;
  let xG = 0;
  let xA = 0;
  let passes = 0;
  let completedPasses = 0;
  let keyPasses = 0;
  let crosses = 0;
  let completedCrosses = 0;
  let dribbles = 0;
  let completedDribbles = 0;
  let tackles = 0;
  let tacklesWon = 0;
  let interceptions = 0;
  let clearances = 0;
  let recoveries = 0;
  let duels = 0;
  let duelsWon = 0;
  let saves = 0;
  let fouls = 0;

  for (let i = 0; i < numPossessions; i++) {
    // Select Action weighted by decision frequency
    let roll = Math.random() * totalWeight;
    let selectedAction: keyof DecisionWeights = "shortPass";

    for (const [actKey, w] of Object.entries(weights)) {
      roll -= w;
      if (roll <= 0) {
        selectedAction = actKey as keyof DecisionWeights;
        break;
      }
    }

    const actionRes = calculateActionSuccess(selectedAction, player, tactics, matchContext);

    if (selectedAction === "shoot") {
      shots++;
      xG += actionRes.xG || 0.08;
      if (actionRes.success || actionRes.isGoal) shotsOnTarget++;
      if (actionRes.isGoal) goals++;
    } else if (selectedAction === "keyPass") {
      passes++;
      xA += actionRes.xA || 0.1;
      if (actionRes.success) {
        completedPasses++;
        keyPasses++;
        if (actionRes.isAssist) assists++;
      }
    } else if (selectedAction === "shortPass" || selectedAction === "longPass" || selectedAction === "holdBall") {
      passes++;
      if (actionRes.success) {
        completedPasses++;
        if (actionRes.isAssist) {
          assists++;
          xA += 0.15;
          keyPasses++; // A short pass that gets an assist is by definition a key pass
        }
      }
    } else if (selectedAction === "cross") {
      crosses++;
      xA += actionRes.xA || 0.05;
      if (actionRes.success) {
        completedCrosses++;
        keyPasses++; // A completed cross is a key pass creating a scoring opportunity
        if (actionRes.isAssist) assists++;
      }
    } else if (selectedAction === "dribble") {
      dribbles++;
      duels++;
      if (actionRes.success) {
        completedDribbles++;
        duelsWon++;
      }
    } else if (selectedAction === "tackle" || selectedAction === "press") {
      tackles++;
      duels++;
      if (actionRes.success) {
        tacklesWon++;
        duelsWon++;
        recoveries++;
        if (actionRes.isAssist) {
          assists++;
          xA += 0.08;
        }
      } else if (Math.random() < 0.15) {
        fouls++;
      }
    } else if (selectedAction === "intercept") {
      if (actionRes.success) {
        interceptions++;
        recoveries++;
      }
    } else if (selectedAction === "clear") {
      if (actionRes.success) clearances++;
    } else if (selectedAction === "save" || selectedAction === "claim") {
      if (actionRes.success) saves++;
    }
  }

  // Teammates creating extra opportunities for striker/wingers if playmaking quality is high
  if (["ST", "CF", "LW", "RW"].includes(pos) && playmakingBoost > 0.6) {
    const extraChances = Math.floor((playmakingBoost - 0.5) * 3);
    for (let c = 0; c < extraChances; c++) {
      if (Math.random() < 0.4) {
        shots++;
        const shotRes = calculateActionSuccess("shoot", player, tactics, matchContext);
        xG += shotRes.xG || 0.1;
        if (shotRes.isGoal) goals++;
        else if (shotRes.success) shotsOnTarget++;
      }
    }
  }

  // Clean sheet probability calculation (calibrated to real-world European top-flight 28%-48% clean sheet rates)
  let cleanSheet = false;
  let goalsConceded = 0;

  if (pos === "GK" || ["CB", "LB", "RB", "LWB", "RWB", "FB", "CDM"].includes(pos)) {
    const playerDefMetric =
      pos === "GK"
        ? ((player.attributes?.gkReflexes || 75) * 0.4 +
            (player.attributes?.gkPositioning || 75) * 0.35 +
            (player.attributes?.gkDiving || 75) * 0.25)
        : ((player.attributes?.defensiveAwareness || 70) * 0.55 +
            (player.attributes?.tackling || 70) * 0.45);
    const defStrength = (tactics.teammateDefending * 0.55 + playerDefMetric * 0.45) / 100;
    const oppFactor = matchContext.opponentDifficulty < 75 ? 1.12 : matchContext.opponentDifficulty > 83 ? 0.82 : 0.96;
    const cleanSheetProb = Math.min(0.54, Math.max(0.14, defStrength * 0.46 * leagueProfile.cleanSheetMultiplier * oppFactor));
    cleanSheet = Math.random() < cleanSheetProb;
    goalsConceded = cleanSheet ? 0 : Math.floor(Math.random() * 2.4) + 1;
  }

  // Pass Accuracy calculation
  const passAccuracy = passes > 0 ? Math.round((completedPasses / passes) * 100) : 80;

  // Match Rating calculation (natural formula grounded in match events, NOT hardcoded OVR!)
  let rating = 6.0;
  rating += goals * 1.1;
  rating += assists * 0.8;
  rating += keyPasses * 0.25;
  rating += completedDribbles * 0.2;
  rating += tacklesWon * 0.2;
  rating += interceptions * 0.2;
  rating += saves * 0.3;
  if (cleanSheet) rating += 0.5;
  rating -= (shots - shotsOnTarget) * 0.1;
  rating -= fouls * 0.15;
  if (goalsConceded > 2) rating -= 0.4;

  // Talisman carrying bonus: Star carrying team on their back gets MOTM rating recognition
  if (teamDelta >= 5 && (goals > 0 || assists > 0 || rating >= 7.0)) {
    rating += Math.min(0.5, (teamDelta - 4) * 0.03);
  }

  rating = Math.max(5.0, Math.min(10.0, Math.round(rating * 10) / 10));

  return {
    matches: 1,
    goals,
    assists,
    shots,
    shotsOnTarget,
    xG: Math.round(xG * 100) / 100,
    xA: Math.round(xA * 100) / 100,
    passes,
    completedPasses,
    passAccuracy,
    keyPasses,
    crosses,
    completedCrosses,
    dribbles,
    completedDribbles,
    tackles,
    tacklesWon,
    interceptions,
    clearances,
    recoveries,
    duels,
    duelsWon,
    saves,
    cleanSheet,
    goalsConceded,
    fouls,
    rating,
  };
};

/**
 * LAYER 5: SEASON VALIDATION ENGINE
 * Validates generated season statistics against realistic football distributions.
 * Prevents impossible stat inflation while preserving ultra-rare historic seasons.
 */
export const validateAndNormalizeSeasonStats = (
  seasonStats: SingleMatchResult,
  player: CustomPlayer,
  tactics: TacticalContext,
  numMatches: number,
): SingleMatchResult => {
  const pos = (player.position || "ST").toUpperCase();
  const ovr = player.ovr || 75;
  const isGOATCandidate = ovr >= 92 && (player.attributes?.finishing || 50) >= 88;
  const isImmortalGOAT = ovr >= 96;
  const sig = getScenarioPlayerSignature(player.name);
  const isScenarioMode = Boolean(
    (player as any).isTimeTravelCareer ||
      (player as any).whatIfTitle ||
      player.objective === "Rewrite History" ||
      (Array.isArray(player.chemistryBonuses) &&
        (player.chemistryBonuses.includes("What If...") ||
          player.chemistryBonuses.includes("Time Traveler"))),
  );

  let { goals, assists, rating, cleanSheet, saves, keyPasses, passes, completedPasses } = seasonStats;

  // 1. Goal Distribution Validation
  // Realistic soft thresholds per position & OVR (38 match baseline) — smooth taper instead of flat walls
  let maxGoalsCap = 20;
  if (["ST", "CF"].includes(pos)) {
    if (ovr < 60) maxGoalsCap = 9;
    else if (ovr < 68) maxGoalsCap = 14;
    else if (ovr < 75) maxGoalsCap = 19;
    else if (ovr < 82) maxGoalsCap = 25;
    else if (ovr < 88) maxGoalsCap = 31;
    else if (ovr < 93) maxGoalsCap = 37;
    else if (ovr < 96) maxGoalsCap = isGOATCandidate ? 46 : 41;
    else maxGoalsCap = isGOATCandidate ? 54 : 45;
  } else if (["LW", "RW", "WING"].includes(pos)) {
    if (ovr < 60) maxGoalsCap = 5;
    else if (ovr < 68) maxGoalsCap = 9;
    else if (ovr < 75) maxGoalsCap = 14;
    else if (ovr < 82) maxGoalsCap = 19;
    else if (ovr < 88) maxGoalsCap = 24;
    else if (ovr < 93) maxGoalsCap = 29;
    else if (ovr < 96) maxGoalsCap = isGOATCandidate ? 37 : 32;
    else maxGoalsCap = isGOATCandidate ? 44 : 36;
  } else if (["CAM", "AM"].includes(pos)) {
    const isShadowStriker =
      (player.archetype || "").toLowerCase().includes("shadow") ||
      ((player.attributes?.finishing || 50) >= 85 && (player.attributes?.positioning || 50) >= 85);
    if (ovr < 60) maxGoalsCap = 3;
    else if (ovr < 68) maxGoalsCap = 6;
    else if (ovr < 75) maxGoalsCap = 10;
    else if (ovr < 82) maxGoalsCap = isShadowStriker ? 14 : 11;
    else if (ovr < 88) maxGoalsCap = isShadowStriker ? 18 : 14;
    else if (ovr < 93) maxGoalsCap = isShadowStriker ? 21 : 17;
    else maxGoalsCap = isShadowStriker ? 24 : 19;
  } else if (["CM", "LM", "RM"].includes(pos)) {
    const isGoalscoringCM = (player.attributes?.finishing || 50) >= 78 || (player.attributes?.longShots || 50) >= 80;
    if (ovr < 60) maxGoalsCap = 2;
    else if (ovr < 68) maxGoalsCap = 4;
    else if (ovr < 75) maxGoalsCap = 7;
    else if (ovr < 82) maxGoalsCap = isGoalscoringCM ? 11 : 8;
    else if (ovr < 88) maxGoalsCap = isGoalscoringCM ? 14 : 10;
    else if (ovr < 94) maxGoalsCap = isGoalscoringCM ? 17 : 12;
    else maxGoalsCap = isGoalscoringCM ? 19 : 14;
  } else if (["CDM", "DM"].includes(pos)) {
    if (ovr < 60) maxGoalsCap = 1;
    else if (ovr < 68) maxGoalsCap = 2;
    else if (ovr < 75) maxGoalsCap = 3;
    else if (ovr < 82) maxGoalsCap = 5;
    else maxGoalsCap = 6;
  } else if (["LB", "RB", "LWB", "RWB", "CB"].includes(pos)) {
    if (ovr < 60) maxGoalsCap = 1;
    else if (ovr < 75) maxGoalsCap = 2;
    else if (ovr < 85) maxGoalsCap = 3;
    else maxGoalsCap = 5;
  } else if (pos === "GK") {
    maxGoalsCap = 0;
  }

  if (isScenarioMode && sig?.goalSoftCapOverride && ovr >= 82) {
    const scaledSigGoals = Math.round(
      sig.goalSoftCapOverride * Math.min(1.04, Math.max(0.72, ovr / 93)),
    );
    maxGoalsCap = Math.max(maxGoalsCap, scaledSigGoals);
  }

  // Relative league dominance multiplier for season caps
  const teamTier = tactics.teamTier || 2;
  const teamReputation = tactics.teamReputation || 75;
  const leagueAverageOvr = tactics.leagueAverageOvr ?? Math.min(88, Math.max(55, Math.round(50 + (5 - Math.min(4, teamTier)) * 8 + (teamReputation * 0.12))));
  const leagueDelta = ovr - leagueAverageOvr;

  if (leagueDelta >= 6) {
    const dominanceBoost = 1.0 + Math.min(0.22, (leagueDelta - 5) * 0.018);
    maxGoalsCap = Math.round(maxGoalsCap * dominanceBoost);
  } else if (leagueDelta <= -6) {
    const strugglePenalty = Math.max(0.65, 1.0 + (leagueDelta + 5) * 0.02);
    maxGoalsCap = Math.round(maxGoalsCap * strugglePenalty);
  }

  // Scale goal threshold proportionally based on matches played, with natural per-season breathing room
  const seasonCapNoise = 0.86 + Math.random() * 0.28;
  const softGoalThreshold = Math.max(0, Math.round(maxGoalsCap * (numMatches / 38) * seasonCapNoise));

  if (goals > softGoalThreshold) {
    // Smooth logarithmic/progressive taper so high seasons still vary naturally instead of hitting a flat wall
    const excess = goals - softGoalThreshold;
    const taperedExcess = Math.round(Math.pow(excess, 0.76) * (isGOATCandidate ? 0.65 : 0.50));
    goals = softGoalThreshold + taperedExcess;
  }

  // 2. Dynamic Assist Distribution Validation
  const vision = player.attributes?.vision || 60;
  const passing = player.attributes?.passing || 60;
  const crossing = player.attributes?.crossing || 60;
  const pace = Math.max(player.attributes?.pace || 50, player.attributes?.acceleration || 50);

  let pacyPlaymakerSynergyBonus = 0;
  if (pace >= 80 && vision >= 78 && passing >= 78) {
    pacyPlaymakerSynergyBonus = 3 + Math.floor((pace - 80) * 0.2);
  } else if (pace >= 75 && vision >= 74) {
    pacyPlaymakerSynergyBonus = 2;
  }

  const createScore = (vision * 0.42 + passing * 0.36 + crossing * 0.22) + pacyPlaymakerSynergyBonus;

  const arch = (player.archetype || "").toLowerCase();
  const isPlaymakerArch =
    arch.includes("playmaker") ||
    arch.includes("creator") ||
    arch.includes("maestro") ||
    arch.includes("architect") ||
    arch.includes("number 10") ||
    arch.includes("no. 10") ||
    arch.includes("chance") ||
    arch.includes("vision");

  const isPoacherArch =
    arch.includes("poacher") ||
    arch.includes("finisher") ||
    arch.includes("fox in the box") ||
    arch.includes("goal machine");

  const isDefensiveArch =
    arch.includes("destroyer") ||
    arch.includes("anchor") ||
    arch.includes("defender") ||
    arch.includes("wall") ||
    arch.includes("ball winner");

  let baseMaxAssists = 6;
  if (pos === "GK") {
    baseMaxAssists = passing >= 78 && vision >= 68 ? 1 : 0;
  } else if (pos === "CB") {
    const isBallPlayingCB = passing >= 75 || vision >= 72 || isPlaymakerArch || arch.includes("ball playing");
    baseMaxAssists = ovr < 65 ? 1 : (isBallPlayingCB ? 3 : 2);
  } else if (["LB", "RB", "LWB", "RWB", "FB"].includes(pos)) {
    const isAttackingFB = crossing >= 78 || (passing >= 78 && vision >= 75) || arch.includes("attacking") || arch.includes("wing back");
    baseMaxAssists = ovr < 65 ? 2 : (isAttackingFB ? 9 : 5);
  } else if (["CDM", "DM"].includes(pos)) {
    const isDeepPlaymaker = isPlaymakerArch || (passing >= 80 && vision >= 80) || arch.includes("deep lying") || arch.includes("regista");
    baseMaxAssists = ovr < 65 ? 2 : (isDeepPlaymaker ? 8 : 4);
  } else if (["ST", "CF"].includes(pos)) {
    const isFalse9OrCreator =
      isPlaymakerArch ||
      arch.includes("false 9") ||
      (vision >= 87 && passing >= 84);
    const isCompleteOrTarget =
      arch.includes("complete") ||
      arch.includes("target man") ||
      (vision >= 82 && passing >= 80);
    const isRarePlaymakingOutlier =
      isFalse9OrCreator && vision >= 90 && Math.random() < 0.025;
    baseMaxAssists =
      ovr < 65
        ? 2
        : ovr < 75
          ? 4
          : isRarePlaymakingOutlier
            ? 14
            : isFalse9OrCreator
              ? 8.5
              : isPoacherArch
                ? 4
                : isCompleteOrTarget
                  ? 6.5
                  : 5.5;
  } else if (["LW", "RW", "WING"].includes(pos)) {
    const isCrosser = arch.includes("traditional winger") || arch.includes("crosser") || crossing >= 85;
    const isInsideForward = arch.includes("inside forward") || arch.includes("inverted") || arch.includes("sniper");
    baseMaxAssists = ovr < 65 ? 3 : (ovr < 75 ? 6 : (isPlaymakerArch || createScore >= 84 ? 13 : (isCrosser ? 12 : (isInsideForward ? 9 : 10))));
  } else if (["CAM", "AM"].includes(pos)) {
    const isShadowStriker = arch.includes("shadow striker") || arch.includes("second striker");
    baseMaxAssists = ovr < 65 ? 4 : (ovr < 75 ? 8 : (isPlaymakerArch || createScore >= 82 ? 16 : (isShadowStriker ? 10 : 13)));
  } else if (["CM", "LM", "RM"].includes(pos)) {
    const isBoxToBox = arch.includes("box-to-box") || arch.includes("engine");
    baseMaxAssists = ovr < 65 ? 3 : (ovr < 75 ? 6 : (isPlaymakerArch || createScore >= 82 ? 13 : (isDefensiveArch ? 6 : (isBoxToBox ? 9 : 10))));
  }

  const isStrikerRole = ["ST", "CF"].includes(pos);
  const attrModifier =
    (createScore - 72) * (isStrikerRole ? 0.09 : 0.18);
  let softAssistsThreshold = Math.round(
    Math.max(1, baseMaxAssists + attrModifier),
  );

  if (isScenarioMode && sig?.assistSoftCapOverride && ovr >= 82) {
    const scaledSigAssists = Math.round(
      sig.assistSoftCapOverride * Math.min(1.06, Math.max(0.75, ovr / 92)),
    );
    softAssistsThreshold = Math.max(softAssistsThreshold, scaledSigAssists);
  }

  if (leagueDelta >= 6) {
    const dominanceBoost = 1.0 + Math.min(0.18, (leagueDelta - 5) * 0.015);
    softAssistsThreshold = Math.round(softAssistsThreshold * dominanceBoost);
  } else if (leagueDelta <= -6) {
    const strugglePenalty = Math.max(0.65, 1.0 + (leagueDelta + 5) * 0.02);
    softAssistsThreshold = Math.round(softAssistsThreshold * strugglePenalty);
  }

  const matchScaleFactor = numMatches >= 48 ? (numMatches / 42) : (numMatches / 38);
  const assistSeasonNoise = 0.82 + Math.random() * 0.32;
  softAssistsThreshold = Math.max(1, Math.round(softAssistsThreshold * matchScaleFactor * assistSeasonNoise));

  const hasScenarioPlaymakerOverride = Boolean(isScenarioMode && sig?.assistSoftCapOverride && sig.assistSoftCapOverride >= 13);
  if (assists > softAssistsThreshold) {
    const excessA = assists - softAssistsThreshold;
    assists =
      softAssistsThreshold +
      Math.round(
        Math.pow(excessA, isStrikerRole && !hasScenarioPlaymakerOverride ? 0.60 : 0.74) *
          (isStrikerRole && !hasScenarioPlaymakerOverride ? 0.34 : 0.54),
      );
  }

  // 3. Average Rating Cap Validation based on OVR (calibrated to realistic Sofascore/WhoScored season averages)
  let avgRating = rating / Math.max(1, numMatches);
  let ratingCeiling = 7.58;
  if (ovr < 60) ratingCeiling = 6.75;
  else if (ovr < 68) ratingCeiling = 7.05;
  else if (ovr < 75) ratingCeiling = 7.32;
  else if (ovr < 82) ratingCeiling = 7.58;
  else if (ovr < 88) ratingCeiling = 7.85;
  else if (ovr < 93) ratingCeiling = 8.10;
  else if (ovr < 96) ratingCeiling = 8.32;
  else ratingCeiling = 8.55; // 96+ Historic GOAT Rating Ceiling

  if (avgRating > ratingCeiling) {
    avgRating = ratingCeiling + (avgRating - ratingCeiling) * 0.12;
  }
  if (avgRating < 5.75) {
    avgRating = 5.75;
  }

  let { xG, xA } = seasonStats;
  if (seasonStats.goals > 0 && goals !== seasonStats.goals) {
    xG = (xG || seasonStats.goals * 0.9) * (goals / seasonStats.goals);
  } else if (goals > 0 && (!xG || xG === 0)) {
    xG = goals * 0.92;
  }
  if (seasonStats.assists > 0 && assists !== seasonStats.assists) {
    xA = (xA || seasonStats.assists * 0.88) * (assists / seasonStats.assists);
  } else if (assists > 0 && (!xA || xA === 0)) {
    xA = assists * 0.90;
  }

  // 4. Clean Sheet & GK Save Validation (Prevents unrealistic 35+ clean sheets or save spikes)
  const rawCleanSheets = (seasonStats as any).cleanSheets || 0;
  const maxCleanSheetRate =
    teamTier === 1 && ovr >= 88
      ? 0.56
      : teamTier <= 2 && ovr >= 82
        ? 0.48
        : teamTier <= 3
          ? 0.38
          : 0.30;
  const maxCleanSheetsCap = Math.max(1, Math.round(numMatches * maxCleanSheetRate));
  const validatedCleanSheets =
    rawCleanSheets > maxCleanSheetsCap
      ? maxCleanSheetsCap + Math.floor((rawCleanSheets - maxCleanSheetsCap) * 0.15)
      : rawCleanSheets;

  let validatedSaves = saves;
  if (pos === "GK" && numMatches > 0) {
    const minRealisticSaves = Math.round(numMatches * 2.1);
    const maxRealisticSaves = Math.round(numMatches * 4.4);
    validatedSaves = Math.max(minRealisticSaves, Math.min(maxRealisticSaves, saves));
  }

  const out: SingleMatchResult = {
    ...seasonStats,
    goals: Math.max(0, goals),
    assists: Math.max(0, assists),
    saves: validatedSaves,
    xG: Number(Math.max(0, xG || 0).toFixed(1)),
    xA: Number(Math.max(0, xA || 0).toFixed(1)),
    rating: Math.round(avgRating * numMatches * 10) / 10,
  };
  (out as any).cleanSheets = validatedCleanSheets;
  return out;
};

/**
 * FULL LAYERED SEASON SIMULATOR
 * Simulates a full season by accumulating match events across all played matches.
 */
export const simulateSeasonLayered = (
  player: CustomPlayer,
  tactics: TacticalContext,
  numMatchesToSimulate: number,
  isBigMatchCount: number = 6,
): SingleMatchResult => {
  const accumulatedStats: SingleMatchResult = {
    matches: numMatchesToSimulate,
    goals: 0,
    assists: 0,
    shots: 0,
    shotsOnTarget: 0,
    xG: 0,
    xA: 0,
    passes: 0,
    completedPasses: 0,
    passAccuracy: 0,
    keyPasses: 0,
    crosses: 0,
    completedCrosses: 0,
    dribbles: 0,
    completedDribbles: 0,
    tackles: 0,
    tacklesWon: 0,
    interceptions: 0,
    clearances: 0,
    recoveries: 0,
    duels: 0,
    duelsWon: 0,
    saves: 0,
    cleanSheet: false,
    goalsConceded: 0,
    fouls: 0,
    rating: 0,
  };

  let cleanSheetCount = 0;

  // Opponent difficulty scales dynamically based on actual league average OVR & club tier
  const leagueProfile = getLeagueProfile(
    tactics.leagueName || tactics.competitionName || "Premier League",
    tactics.currentYear || 2024,
    tactics.teamTier || 2,
    tactics.teamReputation || 75
  );
  const baseTierOpponent = tactics.leagueAverageOvr ?? Math.round(leagueProfile.avgOvr);

  // Tactical Matchup & Rare Breakout / Purple Patch Modifiers
  const playerAge = player.age || (tactics.currentYear || 2025) - ((player as any).birthYear || 2003);
  const mgrStyle = (tactics.managerStyle || "balanced").toLowerCase();
  const isBreakoutSeasonCandidate = playerAge >= 18 && playerAge <= 23;
  // Truly rare breakout (~4.5% youth) or peak purple patch (~3% prime)
  const breakoutRoll = Math.random();
  const isPurplePatchSeason =
    (isBreakoutSeasonCandidate && breakoutRoll < 0.045) ||
    (playerAge >= 24 && playerAge <= 30 && breakoutRoll < 0.03);

  // Modest tactical synergy bonus (keeps average match confidence centered near 1.0)
  const tacticalSynergyBoost =
    (mgrStyle.includes("attack") || mgrStyle.includes("pressing")) &&
    ((player.attributes?.pace || 75) >= 84 || (player.attributes?.vision || 75) >= 84)
      ? 0.05
      : mgrStyle.includes("possession") && (player.attributes?.passing || 75) >= 84
        ? 0.04
        : 0.0;

  for (let m = 1; m <= numMatchesToSimulate; m++) {
    const isHome = m % 2 === 0;
    const isBigMatch = m <= isBigMatchCount;
    let opponentDifficulty = baseTierOpponent + Math.floor(Math.random() * 11) - 5;
    if (isBigMatch) opponentDifficulty += 6; // Big match pressure vs top teams
    opponentDifficulty = Math.max(45, Math.min(96, opponentDifficulty));
    const fatigue = Math.min(0.3, (m % 5) * 0.06); // accumulates slightly over fixtures
    const baseConfidence = 0.84 + Math.random() * 0.30; // centered around 0.99
    const confidence = Math.min(
      1.26,
      baseConfidence + tacticalSynergyBoost + (isPurplePatchSeason ? 0.08 : 0),
    );

    const matchRes = simulateSingleMatch(player, tactics, {
      opponentDifficulty,
      fatigue,
      confidence,
      isHome,
      isBigMatch,
    });

    accumulatedStats.goals += matchRes.goals;
    accumulatedStats.assists += matchRes.assists;
    accumulatedStats.shots += matchRes.shots;
    accumulatedStats.shotsOnTarget += matchRes.shotsOnTarget;
    accumulatedStats.xG += matchRes.xG;
    accumulatedStats.xA += matchRes.xA;
    accumulatedStats.passes += matchRes.passes;
    accumulatedStats.completedPasses += matchRes.completedPasses;
    accumulatedStats.keyPasses += matchRes.keyPasses;
    accumulatedStats.crosses += matchRes.crosses;
    accumulatedStats.completedCrosses += matchRes.completedCrosses;
    accumulatedStats.dribbles += matchRes.dribbles;
    accumulatedStats.completedDribbles += matchRes.completedDribbles;
    accumulatedStats.tackles += matchRes.tackles;
    accumulatedStats.tacklesWon += matchRes.tacklesWon;
    accumulatedStats.interceptions += matchRes.interceptions;
    accumulatedStats.clearances += matchRes.clearances;
    accumulatedStats.recoveries += matchRes.recoveries;
    accumulatedStats.duels += matchRes.duels;
    accumulatedStats.duelsWon += matchRes.duelsWon;
    accumulatedStats.saves += matchRes.saves;
    accumulatedStats.goalsConceded += matchRes.goalsConceded;
    accumulatedStats.fouls += matchRes.fouls;
    accumulatedStats.rating += matchRes.rating;

    if (matchRes.cleanSheet) cleanSheetCount++;
  }

  accumulatedStats.passAccuracy =
    accumulatedStats.passes > 0
      ? Math.round((accumulatedStats.completedPasses / accumulatedStats.passes) * 100)
      : 82;

  accumulatedStats.cleanSheet = cleanSheetCount > 0;
  // Store clean sheets in cleanSheets property dynamically
  (accumulatedStats as any).cleanSheets = cleanSheetCount;

  // Run Season Validation Engine
  const validatedStats = validateAndNormalizeSeasonStats(
    accumulatedStats,
    player,
    tactics,
    numMatchesToSimulate,
  );

  return validatedStats;
};
