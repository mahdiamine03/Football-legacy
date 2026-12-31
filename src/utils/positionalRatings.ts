export function getPositionalRatings(attrs: any): Record<string, number> {
  if (!attrs) {
    return { ST: 60, WING: 60, CAM: 60, CM: 60, CDM: 60, FB: 60, CB: 60, GK: 60 };
  }

  const safe = (v: any, fallback = 60) =>
    typeof v === "number" && !isNaN(v) ? v : fallback;

  const finishing = safe(attrs.finishing);
  const positioning = safe(attrs.positioning);
  const shotPower = safe(attrs.shotPower, finishing);
  const volleys = safe(attrs.volleys, finishing);
  const heading = safe(attrs.heading);
  const pace = safe(attrs.pace);
  const acceleration = safe(attrs.acceleration, pace);
  const ballControl = safe(attrs.ballControl);
  const dribbling = safe(attrs.dribbling);
  const strength = safe(attrs.strength);
  const composure = safe(attrs.composure, ballControl);
  const crossing = safe(attrs.crossing);
  const agility = safe(attrs.agility, acceleration);
  const balance = safe(attrs.balance, agility);
  const vision = safe(attrs.vision);
  const passing = safe(attrs.passing);
  const longPassing = safe(attrs.longPassing, passing);
  const longShots = safe(attrs.longShots, shotPower);
  const curve = safe(attrs.curve, crossing);
  const stamina = safe(attrs.stamina);
  const tackling = safe(attrs.tackling);
  const slidingTackle = safe(attrs.slidingTackle, tackling);
  const defensiveAwareness = safe(attrs.defensiveAwareness);
  const interceptions = safe(attrs.interceptions, defensiveAwareness);
  const reactions = safe(attrs.reactions, composure);
  const aggression = safe(attrs.aggression, strength);
  const jumping = safe(attrs.jumping, heading);

  // ST: Evaluate Complete Forward, Agile Poacher / False 9, and Target Man
  const stComplete =
    finishing * 0.25 +
    positioning * 0.18 +
    shotPower * 0.10 +
    volleys * 0.04 +
    heading * 0.08 +
    pace * 0.07 +
    acceleration * 0.07 +
    ballControl * 0.08 +
    dribbling * 0.07 +
    composure * 0.06;
  const stPoacher =
    finishing * 0.30 +
    positioning * 0.22 +
    acceleration * 0.10 +
    pace * 0.08 +
    dribbling * 0.08 +
    ballControl * 0.08 +
    agility * 0.06 +
    composure * 0.08;
  const stTarget =
    finishing * 0.26 +
    positioning * 0.18 +
    heading * 0.16 +
    strength * 0.14 +
    shotPower * 0.10 +
    ballControl * 0.08 +
    composure * 0.08;
  const ST = Math.min(99, Math.round(Math.max(stComplete, stPoacher, stTarget)));

  // WING (LW/RW/LM/RM): Evaluate Classic Winger, Inside Forward, and Wide Playmaker
  const wingClassic =
    pace * 0.17 +
    acceleration * 0.17 +
    dribbling * 0.20 +
    ballControl * 0.12 +
    crossing * 0.12 +
    finishing * 0.08 +
    agility * 0.08 +
    vision * 0.06;
  const wingInside =
    dribbling * 0.20 +
    finishing * 0.18 +
    pace * 0.14 +
    acceleration * 0.14 +
    ballControl * 0.12 +
    positioning * 0.08 +
    agility * 0.07 +
    composure * 0.07;
  const wingPlaymaker =
    dribbling * 0.20 +
    ballControl * 0.16 +
    vision * 0.16 +
    passing * 0.14 +
    crossing * 0.10 +
    acceleration * 0.12 +
    agility * 0.06 +
    curve * 0.06;
  const WING = Math.min(99, Math.round(Math.max(wingClassic, wingInside, wingPlaymaker)));

  // CAM: Evaluate Visionary No. 10 vs Shadow Striker / Goalscoring CAM
  const camPlaymaker =
    vision * 0.22 +
    passing * 0.20 +
    ballControl * 0.16 +
    dribbling * 0.15 +
    composure * 0.08 +
    positioning * 0.07 +
    longShots * 0.06 +
    agility * 0.06;
  const camShadowStriker =
    finishing * 0.18 +
    positioning * 0.16 +
    vision * 0.16 +
    passing * 0.15 +
    ballControl * 0.14 +
    dribbling * 0.13 +
    longShots * 0.08;
  const CAM = Math.min(99, Math.round(Math.max(camPlaymaker, camShadowStriker)));

  // CM: Evaluate Orchestrator/Playmaker CM vs Box-to-Box Engine CM
  const cmOrchestrator =
    passing * 0.25 +
    longPassing * 0.14 +
    vision * 0.22 +
    ballControl * 0.17 +
    composure * 0.10 +
    dribbling * 0.06 +
    reactions * 0.06;
  const cmBoxToBox =
    passing * 0.19 +
    stamina * 0.16 +
    ballControl * 0.14 +
    vision * 0.13 +
    tackling * 0.12 +
    defensiveAwareness * 0.10 +
    interceptions * 0.08 +
    reactions * 0.04 +
    longShots * 0.04;
  const CM = Math.min(99, Math.round(Math.max(cmOrchestrator, cmBoxToBox)));

  // CDM: Evaluate Destroyer/Anchor vs Regista/Deep-Lying Playmaker
  const cdmDestroyer =
    defensiveAwareness * 0.24 +
    tackling * 0.22 +
    interceptions * 0.18 +
    slidingTackle * 0.08 +
    strength * 0.10 +
    stamina * 0.10 +
    reactions * 0.08;
  const cdmRegista =
    passing * 0.23 +
    longPassing * 0.13 +
    vision * 0.18 +
    defensiveAwareness * 0.18 +
    interceptions * 0.12 +
    ballControl * 0.09 +
    composure * 0.07;
  const CDM = Math.min(99, Math.round(Math.max(cdmDestroyer, cdmRegista)));

  // FB: Evaluate Balanced Lockdown FB, Attacking Wing-Back, and Complete Modern/Historical Full-Back
  const fbBalanced =
    defensiveAwareness * 0.18 +
    tackling * 0.18 +
    interceptions * 0.14 +
    pace * 0.14 +
    acceleration * 0.10 +
    stamina * 0.14 +
    crossing * 0.06 +
    reactions * 0.06;
  const fbAttacking =
    crossing * 0.18 +
    pace * 0.16 +
    acceleration * 0.14 +
    stamina * 0.15 +
    dribbling * 0.11 +
    passing * 0.10 +
    tackling * 0.10 +
    agility * 0.06;
  const fbInverted =
    passing * 0.18 +
    vision * 0.14 +
    ballControl * 0.12 +
    defensiveAwareness * 0.18 +
    tackling * 0.16 +
    interceptions * 0.12 +
    stamina * 0.10;
  const FB = Math.min(99, Math.round(Math.max(fbBalanced, fbAttacking, fbInverted)));

  // CB: Evaluate Stopper/Aerial CB, Ball-Playing CB, and Libero/Sweeper CB
  const cbStopper =
    defensiveAwareness * 0.26 +
    tackling * 0.25 +
    interceptions * 0.14 +
    slidingTackle * 0.09 +
    heading * 0.11 +
    strength * 0.10 +
    jumping * 0.05;
  const cbBallPlaying =
    defensiveAwareness * 0.25 +
    tackling * 0.23 +
    interceptions * 0.15 +
    passing * 0.10 +
    ballControl * 0.08 +
    composure * 0.07 +
    strength * 0.07 +
    pace * 0.05;
  const cbLibero =
    defensiveAwareness * 0.26 +
    interceptions * 0.16 +
    tackling * 0.18 +
    passing * 0.14 +
    vision * 0.10 +
    ballControl * 0.08 +
    composure * 0.08;
  const CB = Math.min(99, Math.round(Math.max(cbStopper, cbBallPlaying, cbLibero)));

  // GK: Evaluate Shot-Stopper vs Sweeper Keeper using dedicated GK attributes or core GK attributes
  const gkReflexes = safe(attrs.gkReflexes, reactions);
  const gkDiving = safe(attrs.gkDiving, Math.round((agility + jumping) / 2));
  const gkPositioning = safe(attrs.gkPositioning, positioning);
  const gkHandling = safe(attrs.gkHandling, Math.max(composure, reactions - 2));
  const gkKicking = safe(attrs.gkKicking, passing);

  const gkStopper =
    gkReflexes * 0.28 +
    gkDiving * 0.24 +
    gkPositioning * 0.24 +
    gkHandling * 0.16 +
    reactions * 0.08;
  const gkSweeper =
    gkReflexes * 0.25 +
    gkDiving * 0.21 +
    gkPositioning * 0.22 +
    gkHandling * 0.14 +
    gkKicking * 0.10 +
    composure * 0.08;
  const GK = Math.min(99, Math.round(Math.max(gkStopper, gkSweeper)));

  return { ST, WING, CAM, CM, CDM, FB, CB, GK };
}

