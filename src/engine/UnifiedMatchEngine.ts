import type { CustomPlayer } from "../types";
import type { AgentClient, AgentClubProfile } from "../types/agentCareer";
import type {
  ClubRecruitmentProfile,
  MatchLineupPlayer,
  MatchScoutEvent,
  ScoutMatchResult,
  ScoutWorldPlayer,
} from "../types/scoutCareer";

export type UnifiedTacticalStyle =
  | "possession"
  | "pressing"
  | "counter_attack"
  | "crossing"
  | "attacking"
  | "defensive"
  | "pragmatic";

export interface UnifiedSquadMember {
  id: string;
  name: string;
  position: string;
  age: number;
  nationality: string;
  ovr: number;
  finishing: number;
  passing: number;
  vision: number;
  crossing: number;
  dribbling: number;
  tackling: number;
  positioning: number;
  pace: number;
  stamina: number;
  strength: number;
  composure: number;
  aerial: number;
  goalkeeping: number;
  form?: number; // ~5.5-8.5 match form
  bigMatch?: number; // 0-100
  isFeatured?: boolean;
}

export interface UnifiedMatchMinuteSnapshot {
  minute: number;
  homeScore: number;
  awayScore: number;
  homePossession: number;
  awayPossession: number;
  homeShots: number;
  awayShots: number;
  homeShotsOnTarget: number;
  awayShotsOnTarget: number;
  homeXG: number;
  awayXG: number;
  homePasses: number;
  awayPasses: number;
  homePassAccuracy: number;
  awayPassAccuracy: number;
  homeTackles: number;
  awayTackles: number;
  ballX: number; // 0..100 (0 = Home Goal, 50 = Midfield, 100 = Away Goal)
  ballY: number; // 10..90
  momentum: number; // -50 (Away) .. +50 (Home)
}

export interface UnifiedRichLineupPlayer extends MatchLineupPlayer {
  redCard?: boolean;
  staminaRemaining?: number;
  isFeatured?: boolean;
  minuteRatings?: number[]; // Rating progression sampled cleanly every 5 minutes (0..90 -> 19 entries)
}

export interface UnifiedMatchSimulationOutput {
  homeGoals: number;
  awayGoals: number;
  wentToExtraTime: boolean;
  penaltiesWinner?: "HOME" | "AWAY";
  penaltiesScore?: string;
  homeFormation: string;
  awayFormation: string;
  homeStyle: UnifiedTacticalStyle;
  awayStyle: UnifiedTacticalStyle;
  homePossession: number;
  awayPossession: number;
  homeShots: number;
  awayShots: number;
  homeShotsOnTarget: number;
  awayShotsOnTarget: number;
  homeXG: number;
  awayXG: number;
  homePasses: number;
  awayPasses: number;
  homePassAccuracy: number;
  awayPassAccuracy: number;
  homeTackles: number;
  awayTackles: number;
  homeInterceptions: number;
  awayInterceptions: number;
  homeSaves: number;
  awaySaves: number;
  homeFouls: number;
  awayFouls: number;
  homeYellows: number;
  awayYellows: number;
  homeReds: number;
  awayReds: number;
  manOfTheMatchId: string;
  homeLineup: UnifiedRichLineupPlayer[];
  awayLineup: UnifiedRichLineupPlayer[];
  events: MatchScoutEvent[];
  momentumTimeline: Array<{ minute: number; homePressure: number; goalTeam?: "HOME" | "AWAY" }>;
  minuteSnapshots: UnifiedMatchMinuteSnapshot[];
  tacticalObservations: string[];
  notableMoments: string[];
  standoutPlayerIds: string[];
  postMatchSummary: string;
}

export interface UnifiedMatchInput {
  seedKey: string;
  homeClubName: string;
  awayClubName: string;
  competitionName: string;
  homeFormation?: string;
  awayFormation?: string;
  homeStyle?: string;
  awayStyle?: string;
  homeStrength?: number;
  awayStrength?: number;
  homeStarters: UnifiedSquadMember[];
  awayStarters: UnifiedSquadMember[];
  homeBench?: UnifiedSquadMember[];
  awayBench?: UnifiedSquadMember[];
  isKnockoutCup?: boolean;
  isBigMatch?: boolean;
  focusPlayerIds?: string[];
  playerRatingBoosts?: Record<string, number>;
  forcedScore?: { home: number; away: number };
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function hashSeed(input: string): number {
  const safe = String(input || "default-seed");
  let h = 2166136261;
  for (let i = 0; i < safe.length; i++) {
    h ^= safe.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0);
}

class DeterministicRng {
  private state: number;
  constructor(seedStr: string) {
    this.state = hashSeed(seedStr) || 123456789;
  }
  next(): number {
    // Mulberry32 PRNG
    let t = (this.state += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  range(min: number, max: number): number {
    return min + this.next() * (max - min);
  }
  int(min: number, maxInclusive: number): number {
    return Math.floor(min + this.next() * (maxInclusive - min + 1));
  }
  pickWeighted<T>(items: T[], weightFn: (item: T) => number): T {
    let total = 0;
    const weights = items.map((item) => {
      const w = Math.max(0.01, weightFn(item));
      total += w;
      return w;
    });
    let r = this.next() * total;
    for (let i = 0; i < items.length; i++) {
      r -= weights[i];
      if (r <= 0) return items[i];
    }
    return items[items.length - 1];
  }
}

export function normalizeUnifiedStyle(raw?: string): UnifiedTacticalStyle {
  const txt = (raw || "").toLowerCase();
  if (txt.includes("possess") || txt.includes("positional") || txt.includes("control") || txt.includes("tiki")) {
    return "possession";
  }
  if (txt.includes("press") || txt.includes("gegen") || txt.includes("high-intensity")) {
    return "pressing";
  }
  if (txt.includes("counter") || txt.includes("vertical") || txt.includes("transition")) {
    return "counter_attack";
  }
  if (txt.includes("cross") || txt.includes("wing") || txt.includes("3-5-2") || txt.includes("3-4-3")) {
    return "crossing";
  }
  if (txt.includes("defens") || txt.includes("compact") || txt.includes("low")) {
    return "defensive";
  }
  if (txt.includes("attack") || txt.includes("fluid")) {
    return "attacking";
  }
  return "pragmatic";
}

// ============================================================================
// CONVERTERS FROM SCOUT & AGENT MODELS TO UNIFIED SQUAD MEMBERS
// ============================================================================

export function worldPlayerToUnifiedMember(wp: ScoutWorldPlayer, isFeatured = false): UnifiedSquadMember {
  const a = wp.trueAttributes;
  return {
    id: wp.id,
    name: wp.name,
    position: wp.position,
    age: wp.age,
    nationality: wp.nationality,
    ovr: wp.trueOvr,
    finishing: a.finishing,
    passing: a.passing,
    vision: a.vision,
    crossing: a.crossing,
    dribbling: a.dribbling,
    tackling: a.tackling,
    positioning: a.positioning,
    pace: a.pace,
    stamina: a.stamina,
    strength: a.strength,
    composure: a.composure,
    aerial: a.aerial,
    goalkeeping:
      wp.position === "GK"
        ? clamp(Math.round((a.positioning + a.agility + a.composure) / 3 + 6), 48, 96)
        : 30,
    form: wp.form ?? wp.avgMatchRating ?? 6.8,
    bigMatch: wp.hiddenBigMatch ?? 68,
    isFeatured,
  };
}

export function agentClientToUnifiedMember(client: AgentClient): UnifiedSquadMember {
  const ovr = clamp(client.ovr || 72, 42, 96);
  const pos = (client.position || "CM").toUpperCase();
  const isGK = pos === "GK";
  const isDef = ["CB", "LB", "RB", "LWB", "RWB", "CDM"].includes(pos);
  const isMid = ["CM", "CAM", "LM", "RM"].includes(pos);
  const isAtt = ["ST", "CF", "LW", "RW"].includes(pos);

  const formBoost =
    client.form === "hot" ? 7.6 : client.form === "good" ? 7.1 : client.form === "poor" ? 6.1 : 6.7;

  return {
    id: client.id,
    name: client.name,
    position: pos,
    age: client.age || 22,
    nationality: client.nationality || "England",
    ovr,
    finishing: clamp(isAtt ? ovr + 3 : isMid ? ovr - 4 : isDef ? ovr - 18 : 25, 25, 97),
    passing: clamp(isMid ? ovr + 3 : isDef ? ovr - 4 : isAtt ? ovr - 5 : ovr - 12, 35, 96),
    vision: clamp(isMid ? ovr + 2 : isAtt ? ovr - 3 : ovr - 8, 35, 96),
    crossing: clamp(["LB", "RB", "LWB", "RWB", "LW", "RW", "LM", "RM"].includes(pos) ? ovr + 2 : ovr - 9, 30, 95),
    dribbling: clamp(["LW", "RW", "CAM", "LM", "RM", "ST"].includes(pos) ? ovr + 2 : isDef ? ovr - 12 : 35, 30, 96),
    tackling: clamp(isDef ? ovr + 4 : pos === "CM" ? ovr - 4 : isAtt ? ovr - 24 : 25, 22, 96),
    positioning: clamp(ovr + (isDef || isGK ? 2 : 0), 40, 96),
    pace: clamp(["LW", "RW", "ST", "LB", "RB"].includes(pos) ? ovr + 2 : ovr - 3, 40, 97),
    stamina: clamp(ovr - 2 + (client.age <= 26 ? 4 : -3), 45, 95),
    strength: clamp(pos === "CB" || pos === "ST" || pos === "CDM" ? ovr + 2 : ovr - 4, 40, 96),
    composure: clamp(ovr, 40, 96),
    aerial: clamp(pos === "CB" || pos === "ST" ? ovr + 3 : ovr - 6, 35, 95),
    goalkeeping: isGK ? clamp(ovr + 3, 45, 97) : 28,
    form: formBoost,
    bigMatch: clamp(ovr - 4, 45, 95),
    isFeatured: true,
  };
}

export function customPlayerToUnifiedMember(player: CustomPlayer, isFeatured = false): UnifiedSquadMember {
  const a: any = player.attributes || {};
  const ovr = clamp(player.ovr || 72, 42, 97);
  const safeId =
    (player as { id?: string }).id ||
    `custom-${player.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return {
    id: safeId,
    name: player.name,
    position: (player.position || "CM").toUpperCase(),
    age: player.age || 23,
    nationality: player.nation || "International",
    ovr,
    finishing: a.finishing ?? ovr,
    passing: a.passing ?? ovr,
    vision: a.vision ?? ovr,
    crossing: a.crossing ?? ovr - 4,
    dribbling: a.dribbling ?? ovr,
    tackling: a.tackling ?? ovr - 5,
    positioning: a.positioning ?? ovr,
    pace: a.pace ?? ovr,
    stamina: a.stamina ?? ovr,
    strength: a.strength ?? ovr - 2,
    composure: a.composure ?? ovr,
    aerial: a.heading ?? a.jumping ?? ovr - 4,
    goalkeeping: a.saves ?? (player.position === "GK" ? ovr + 2 : 28),
    form: 6.9,
    bigMatch: a.bigMatchPerformance ?? a.clutchFactor ?? 68,
    isFeatured,
  };
}

// ============================================================================
// SYNTHETIC BALANCED SQUAD BUILDER (FOR CLUBS WITHOUT FULL 14-MAN ROSTERS)
// ============================================================================

const FIRST_NAMES_POOL = [
  "Lucas", "Mateo", "Liam", "Noah", "Hugo", "Callum", "Oliver", "Marc", "Daniel", "Leo",
  "Sam", "Enzo", "Kieran", "Julian", "Theo", "Harry", "Diego", "Toby", "Emil", "Ruben",
  "Nico", "Gabriel", "Stefan", "Arthur", "Ivan", "Tomas", "Ben", "Adam", "Felix", "Jonas",
];

const LAST_NAMES_POOL = [
  "Silva", "Carter", "Morales", "Keller", "Bennett", "Costa", "Schmidt", "Taylor", "Bauer", "Davies",
  "Moreau", "Rossi", "Reyes", "Jensen", "Novak", "Santos", "Wright", "Weber", "Fletcher", "Vidal",
  "Nunez", "Martins", "Kowalski", "Walker", "Almeida", "Gomez", "Kramer", "Hughes", "Fischer", "Reid",
];

function getFormationPositions(formation: string): string[] {
  switch (formation) {
    case "4-2-3-1":
      return ["GK", "LB", "CB", "CB", "RB", "CDM", "CDM", "LW", "CAM", "RW", "ST"];
    case "3-5-2":
      return ["GK", "CB", "CB", "CB", "LWB", "CDM", "CM", "CM", "RWB", "ST", "ST"];
    case "4-4-2":
      return ["GK", "LB", "CB", "CB", "RB", "LM", "CM", "CM", "RM", "ST", "ST"];
    case "3-4-3":
      return ["GK", "CB", "CB", "CB", "LM", "CM", "CM", "RM", "LW", "ST", "RW"];
    case "4-1-4-1":
      return ["GK", "LB", "CB", "CB", "RB", "CDM", "LM", "CM", "CM", "RM", "ST"];
    case "5-3-2":
      return ["GK", "LWB", "CB", "CB", "CB", "RWB", "CM", "CM", "CM", "ST", "ST"];
    case "4-3-3":
    default:
      return ["GK", "LB", "CB", "CB", "RB", "CDM", "CM", "CM", "LW", "ST", "RW"];
  }
}

function posCompatibilityBucket(pos: string): "GK" | "CB" | "FB" | "DM" | "CM" | "AM" | "WING" | "ST" {
  const p = pos.toUpperCase();
  if (p === "GK") return "GK";
  if (p === "CB") return "CB";
  if (["LB", "RB", "LWB", "RWB"].includes(p)) return "FB";
  if (p === "CDM") return "DM";
  if (p === "CAM") return "AM";
  if (["LW", "RW", "LM", "RM"].includes(p)) return "WING";
  if (["ST", "CF"].includes(p)) return "ST";
  return "CM";
}

function createSyntheticMember(
  id: string,
  name: string,
  pos: string,
  age: number,
  ovr: number,
  nationality: string,
): UnifiedSquadMember {
  const bucket = posCompatibilityBucket(pos);
  const clampedOvr = clamp(ovr, 42, 93);
  return {
    id,
    name,
    position: pos,
    age,
    nationality,
    ovr: clampedOvr,
    finishing: clamp(bucket === "ST" ? clampedOvr + 3 : bucket === "WING" || bucket === "AM" ? clampedOvr : bucket === "CM" ? clampedOvr - 6 : clampedOvr - 18, 26, 93),
    passing: clamp(bucket === "CM" || bucket === "AM" || bucket === "DM" ? clampedOvr + 2 : clampedOvr - 5, 35, 92),
    vision: clamp(bucket === "AM" || bucket === "CM" ? clampedOvr + 2 : clampedOvr - 7, 35, 92),
    crossing: clamp(bucket === "FB" || bucket === "WING" ? clampedOvr + 2 : clampedOvr - 10, 30, 90),
    dribbling: clamp(bucket === "WING" || bucket === "AM" || bucket === "ST" ? clampedOvr + 2 : bucket === "CB" ? clampedOvr - 14 : clampedOvr - 4, 30, 92),
    tackling: clamp(bucket === "CB" || bucket === "FB" || bucket === "DM" ? clampedOvr + 3 : bucket === "CM" ? clampedOvr - 4 : clampedOvr - 24, 22, 92),
    positioning: clamp(clampedOvr, 40, 92),
    pace: clamp(bucket === "WING" || bucket === "FB" || bucket === "ST" ? clampedOvr + 2 : clampedOvr - 4, 40, 93),
    stamina: clamp(clampedOvr - 1 + (age <= 26 ? 3 : -3), 46, 92),
    strength: clamp(bucket === "CB" || bucket === "ST" || bucket === "DM" ? clampedOvr + 2 : clampedOvr - 4, 42, 92),
    composure: clamp(clampedOvr - 1, 40, 92),
    aerial: clamp(bucket === "CB" || bucket === "ST" ? clampedOvr + 3 : clampedOvr - 6, 36, 92),
    goalkeeping: bucket === "GK" ? clamp(clampedOvr + 2, 46, 93) : 28,
    form: 6.7,
    bigMatch: clamp(clampedOvr - 4, 45, 90),
    isFeatured: false,
  };
}

export function buildSyntheticSquadLineup(
  clubName: string,
  clubStrength: number,
  formation: string,
  seedPrefix: string,
  injectedPlayers: UnifiedSquadMember[] = [],
  nationality = "International",
): { starters: UnifiedSquadMember[]; bench: UnifiedSquadMember[] } {
  const rng = new DeterministicRng(`${seedPrefix}_${clubName}`);
  const slots = getFormationPositions(formation);
  const targetOvrBase = clamp(Math.round(48 + clubStrength * 0.44), 48, 88);

  const starters: Array<UnifiedSquadMember | null> = new Array(slots.length).fill(null);

  // Place injected real players into best-fitting slots first
  const remainingInjected: UnifiedSquadMember[] = [];
  for (const player of injectedPlayers) {
    const pBucket = posCompatibilityBucket(player.position);
    let slotIdx = slots.findIndex((s, i) => !starters[i] && s.toUpperCase() === player.position.toUpperCase());
    if (slotIdx < 0) {
      slotIdx = slots.findIndex((s, i) => !starters[i] && posCompatibilityBucket(s) === pBucket);
    }
    if (slotIdx < 0 && player.position !== "GK") {
      slotIdx = slots.findIndex((s, i) => !starters[i] && s !== "GK");
    }
    if (slotIdx >= 0) {
      starters[slotIdx] = player;
    } else {
      remainingInjected.push(player);
    }
  }

  const usedNames = new Set<string>(injectedPlayers.map((p) => p.name));
  const pickUniqueName = () => {
    for (let t = 0; t < 20; t++) {
      const fn = FIRST_NAMES_POOL[rng.int(0, FIRST_NAMES_POOL.length - 1)];
      const ln = LAST_NAMES_POOL[rng.int(0, LAST_NAMES_POOL.length - 1)];
      const full = `${fn} ${ln}`;
      if (!usedNames.has(full)) {
        usedNames.add(full);
        return full;
      }
    }
    return `Player ${rng.int(10, 99)}`;
  };

  for (let i = 0; i < slots.length; i++) {
    if (!starters[i]) {
      const ovr = clamp(targetOvrBase + rng.int(-4, 4), 45, 90);
      const age = rng.int(19, 32);
      starters[i] = createSyntheticMember(
        `${seedPrefix}_syn_${i}`,
        pickUniqueName(),
        slots[i],
        age,
        ovr,
        nationality,
      );
    }
  }

  const benchPositions = ["CB", "CM", "ST"];
  const bench: UnifiedSquadMember[] = [...remainingInjected];
  while (bench.length < 3) {
    const bPos = benchPositions[bench.length % benchPositions.length];
    const ovr = clamp(targetOvrBase - rng.int(2, 6), 44, 86);
    const age = rng.int(18, 29);
    bench.push(
      createSyntheticMember(
        `${seedPrefix}_bench_${bench.length}`,
        pickUniqueName(),
        bPos,
        age,
        ovr,
        nationality,
      ),
    );
  }

  return {
    starters: starters as UnifiedSquadMember[],
    bench: bench.slice(0, 4),
  };
}

// ============================================================================
// CORE MINUTE-BY-MINUTE UNIFIED TACTICAL MATCH ENGINE (MINUTES 1–90 + ET/PENS)
// ============================================================================

interface InternalParticipant {
  member: UnifiedSquadMember;
  side: "HOME" | "AWAY";
  slotPos: string;
  onPitch: boolean;
  stamina: number;
  minutesPlayed: number;
  subbedInMinute?: number;
  subbedOutMinute?: number;
  isSub: boolean;
  goals: number;
  assists: number;
  shots: number;
  shotsOnTarget: number;
  passes: number;
  completedPasses: number;
  keyPasses: number;
  crosses: number;
  completedCrosses: number;
  dribbles: number;
  dribblesAttempted: number;
  tackles: number;
  tacklesWon: number;
  interceptions: number;
  clearances: number;
  recoveries: number;
  duels: number;
  duelsWon: number;
  saves: number;
  fouls: number;
  yellowCard: boolean;
  redCard: boolean;
  xg: number;
  xa: number;
  goalsConcededOnPitch: number;
  liveRating: number;
  minuteRatings: number[];
}

function createInternalParticipant(
  member: UnifiedSquadMember,
  side: "HOME" | "AWAY",
  isSub: boolean,
): InternalParticipant {
  return {
    member,
    side,
    slotPos: member.position,
    onPitch: !isSub,
    stamina: 100,
    minutesPlayed: 0,
    isSub,
    goals: 0,
    assists: 0,
    shots: 0,
    shotsOnTarget: 0,
    passes: 0,
    completedPasses: 0,
    keyPasses: 0,
    crosses: 0,
    completedCrosses: 0,
    dribbles: 0,
    dribblesAttempted: 0,
    tackles: 0,
    tacklesWon: 0,
    interceptions: 0,
    clearances: 0,
    recoveries: 0,
    duels: 0,
    duelsWon: 0,
    saves: 0,
    fouls: 0,
    yellowCard: false,
    redCard: false,
    xg: 0,
    xa: 0,
    goalsConcededOnPitch: 0,
    liveRating: 6.4,
    minuteRatings: [6.4],
  };
}

function getStyleModifiers(style: UnifiedTacticalStyle) {
  switch (style) {
    case "possession":
      return { possBonus: 7, passVolume: 1.22, passAccBonus: 4, attackTempo: 0.96, pressIntensity: 1.05, crossFreq: 0.78, defCompact: 1.02, staminaDrain: 0.98 };
    case "pressing":
      return { possBonus: 2, passVolume: 0.98, passAccBonus: -1, attackTempo: 1.14, pressIntensity: 1.32, crossFreq: 0.92, defCompact: 0.96, staminaDrain: 1.22 };
    case "counter_attack":
      return { possBonus: -8, passVolume: 0.78, passAccBonus: -2, attackTempo: 1.08, pressIntensity: 0.95, crossFreq: 1.05, defCompact: 1.14, staminaDrain: 1.02 };
    case "crossing":
      return { possBonus: 0, passVolume: 0.94, passAccBonus: -1, attackTempo: 1.06, pressIntensity: 1.0, crossFreq: 1.55, defCompact: 1.0, staminaDrain: 1.05 };
    case "attacking":
      return { possBonus: 3, passVolume: 1.06, passAccBonus: 1, attackTempo: 1.22, pressIntensity: 1.1, crossFreq: 1.12, defCompact: 0.88, staminaDrain: 1.12 };
    case "defensive":
      return { possBonus: -10, passVolume: 0.74, passAccBonus: -2, attackTempo: 0.82, pressIntensity: 0.88, crossFreq: 0.85, defCompact: 1.24, staminaDrain: 0.92 };
    case "pragmatic":
    default:
      return { possBonus: 0, passVolume: 1.0, passAccBonus: 0, attackTempo: 1.0, pressIntensity: 1.0, crossFreq: 1.0, defCompact: 1.04, staminaDrain: 1.0 };
  }
}

export function simulateUnifiedTacticalMatch(
  input: UnifiedMatchInput,
): UnifiedMatchSimulationOutput {
  const rng = new DeterministicRng(input.seedKey);
  const homeFormation = input.homeFormation || "4-3-3";
  const awayFormation = input.awayFormation || "4-2-3-1";
  const homeStyle = normalizeUnifiedStyle(input.homeStyle);
  const awayStyle = normalizeUnifiedStyle(input.awayStyle);

  const homeStyleMod = getStyleModifiers(homeStyle);
  const awayStyleMod = getStyleModifiers(awayStyle);

  const homeStarters = input.homeStarters.slice(0, 11);
  const awayStarters = input.awayStarters.slice(0, 11);
  const homeBench = (input.homeBench || []).slice(0, 4);
  const awayBench = (input.awayBench || []).slice(0, 4);

  const homeParts: InternalParticipant[] = [
    ...homeStarters.map((m) => createInternalParticipant(m, "HOME", false)),
    ...homeBench.map((m) => createInternalParticipant(m, "HOME", true)),
  ];
  const awayParts: InternalParticipant[] = [
    ...awayStarters.map((m) => createInternalParticipant(m, "AWAY", false)),
    ...awayBench.map((m) => createInternalParticipant(m, "AWAY", true)),
  ];

  const avgStarterOvr = (parts: InternalParticipant[], fallbackRep?: number) => {
    const xi = parts.filter((p) => !p.isSub);
    if (xi.length === 0) return clamp(Math.round(50 + (fallbackRep || 72) * 0.42), 50, 86);
    return xi.reduce((s, p) => s + p.member.ovr, 0) / xi.length;
  };

  const homeBaseOvr = input.homeStrength
    ? clamp(48 + input.homeStrength * 0.44, 48, 89)
    : avgStarterOvr(homeParts);
  const awayBaseOvr = input.awayStrength
    ? clamp(48 + input.awayStrength * 0.44, 48, 89)
    : avgStarterOvr(awayParts);

  const focusSet = new Set(input.focusPlayerIds || []);
  const boostMap = input.playerRatingBoosts || {};

  const events: MatchScoutEvent[] = [];
  const minuteSnapshots: UnifiedMatchMinuteSnapshot[] = [];

  let homeScore = 0;
  let awayScore = 0;
  let homeXG = 0;
  let awayXG = 0;
  let homeShots = 0;
  let awayShots = 0;
  let homeShotsOnTarget = 0;
  let awayShotsOnTarget = 0;
  let homePasses = 0;
  let awayPasses = 0;
  let homeCompletedPasses = 0;
  let awayCompletedPasses = 0;
  let homeTackles = 0;
  let awayTackles = 0;
  let homeInterceptions = 0;
  let awayInterceptions = 0;
  let homeSaves = 0;
  let awaySaves = 0;
  let homeFouls = 0;
  let awayFouls = 0;
  let homeYellows = 0;
  let awayYellows = 0;
  let homeReds = 0;
  let awayReds = 0;
  let homePossMinutes = 0;
  let ballX = 50;
  let ballY = 50;

  // Planned realistic substitution schedule (2-3 subs per side between 60' and 83')
  const planSideSubs = (parts: InternalParticipant[]) => {
    const subs = parts.filter((p) => p.isSub);
    const outCandidates = parts
      .filter((p) => !p.isSub && p.member.position !== "GK")
      .sort((a, b) => a.member.stamina - b.member.stamina);
    const plans: Array<{ minute: number; subIn: InternalParticipant; subOut: InternalParticipant }> = [];
    const maxSubs = Math.min(3, subs.length, outCandidates.length);
    for (let i = 0; i < maxSubs; i++) {
      const subMin = clamp(61 + i * 7 + rng.int(0, 5), 60, 84);
      plans.push({
        minute: subMin,
        subIn: subs[i],
        subOut: outCandidates[i],
      });
    }
    return plans;
  };
  const homeSubPlans = planSideSubs(homeParts);
  const awaySubPlans = planSideSubs(awayParts);

  const onPitch = (side: "HOME" | "AWAY") =>
    (side === "HOME" ? homeParts : awayParts).filter((p) => p.onPitch && !p.redCard);

  const getTeamEffectiveOvr = (side: "HOME" | "AWAY") => {
    const active = onPitch(side);
    const base = side === "HOME" ? homeBaseOvr : awayBaseOvr;
    if (active.length === 0) return base;
    const redPenalty = (side === "HOME" ? homeReds : awayReds) * 7.5;
    const avgFatigue =
      active.reduce((s, p) => s + p.stamina, 0) / active.length;
    const fatigueAdj = (avgFatigue - 80) * 0.06;
    return base - redPenalty + fatigueAdj;
  };

  // Momentum buckets (18 x 5-min windows)
  const bucketMomentumAccum = new Array(18).fill(0);
  const bucketGoalTeam: Array<"HOME" | "AWAY" | undefined> = new Array(18).fill(undefined);

  // Snapshot minute 0 kickoff
  minuteSnapshots.push({
    minute: 0,
    homeScore: 0,
    awayScore: 0,
    homePossession: 50,
    awayPossession: 50,
    homeShots: 0,
    awayShots: 0,
    homeShotsOnTarget: 0,
    awayShotsOnTarget: 0,
    homeXG: 0,
    awayXG: 0,
    homePasses: 0,
    awayPasses: 0,
    homePassAccuracy: 80,
    awayPassAccuracy: 80,
    homeTackles: 0,
    awayTackles: 0,
    ballX: 50,
    ballY: 50,
    momentum: 0,
  });

  // Helper to update a player's live match rating cleanly
  const bumpRating = (p: InternalParticipant, delta: number) => {
    p.liveRating = Number(clamp(p.liveRating + delta, 4.5, 9.9).toFixed(2));
  };

  // Pick players for match actions based on positional weight & attributes
  const pickShooter = (side: "HOME" | "AWAY") => {
    const candidates = onPitch(side).filter((p) => p.member.position !== "GK");
    return rng.pickWeighted(candidates, (p) => {
      const pos = p.member.position;
      const posW =
        ["ST", "CF"].includes(pos)
          ? 34
          : ["LW", "RW"].includes(pos)
            ? 22
            : pos === "CAM"
              ? 18
              : ["LM", "RM"].includes(pos)
                ? 11
                : pos === "CM"
                  ? 7
                  : pos === "CDM"
                    ? 2.5
                    : ["LB", "RB", "LWB", "RWB"].includes(pos)
                      ? 2.2
                      : 1.5;
      const staminaFactor = clamp(0.65 + (p.stamina / 100) * 0.35, 0.55, 1.05);
      return posW * (0.65 + (p.member.finishing / 100) * 0.65) * staminaFactor * (p.member.isFeatured ? 1.15 : 1);
    });
  };

  const pickCreator = (side: "HOME" | "AWAY", excludeId: string) => {
    const candidates = onPitch(side).filter((p) => p.member.id !== excludeId && p.member.position !== "GK");
    if (candidates.length === 0) return undefined;
    return rng.pickWeighted(candidates, (p) => {
      const pos = p.member.position;
      const posW =
        pos === "CAM"
          ? 28
          : ["LW", "RW", "LM", "RM"].includes(pos)
            ? 24
            : pos === "CM"
              ? 20
              : ["LB", "RB", "LWB", "RWB"].includes(pos)
                ? 13
                : ["ST", "CF"].includes(pos)
                  ? 10
                  : pos === "CDM"
                    ? 9
                    : 2;
      return posW * (0.6 + (p.member.vision + p.member.passing) / 220);
    });
  };

  const pickDefender = (side: "HOME" | "AWAY") => {
    const candidates = onPitch(side).filter((p) => p.member.position !== "GK");
    return rng.pickWeighted(candidates, (p) => {
      const pos = p.member.position;
      const posW =
        pos === "CB"
          ? 28
          : pos === "CDM"
            ? 24
            : ["LB", "RB", "LWB", "RWB"].includes(pos)
              ? 22
              : pos === "CM"
                ? 14
                : 3;
      return posW * (0.6 + p.member.tackling / 140);
    });
  };

  const getKeeper = (side: "HOME" | "AWAY") => {
    return (
      onPitch(side).find((p) => p.member.position === "GK") ||
      (side === "HOME" ? homeParts : awayParts)[0]
    );
  };

  // Pre-seed soft tactical shift events
  const emitTacticalShiftIfTrailing = (minute: number) => {
    if (minute === 65 && Math.abs(homeScore - awayScore) >= 1) {
      const trailingSide: "HOME" | "AWAY" = homeScore < awayScore ? "HOME" : "AWAY";
      const clubName = trailingSide === "HOME" ? input.homeClubName : input.awayClubName;
      events.push({
        minute,
        team: trailingSide,
        type: "TACTICAL_SHIFT",
        description: `${clubName} push their full-backs higher and switch to an aggressive press chasing an equalizer.`,
        scoutingTag: "Tactical Adaptation",
      });
    }
  };

  // Run minute loop: 1..90
  for (let m = 1; m <= 90; m++) {
    // 1. Minutes & stamina decay for active players
    for (const p of [...homeParts, ...awayParts]) {
      if (p.onPitch && !p.redCard) {
        p.minutesPlayed += 1;
        const mod = p.side === "HOME" ? homeStyleMod : awayStyleMod;
        const pos = p.member.position;
        const roleDrain = pos === "GK" ? 0.08 : ["CM", "CDM", "LW", "RW", "LWB", "RWB"].includes(pos) ? 0.56 : 0.46;
        const stamResist = clamp(1.22 - p.member.stamina / 190, 0.65, 1.15);
        p.stamina = Math.max(24, p.stamina - roleDrain * mod.staminaDrain * stamResist);
      }
    }

    // 2. Execute scheduled tactical substitutions (60'-84')
    for (const plan of homeSubPlans) {
      if (plan.minute === m && plan.subOut.onPitch && !plan.subOut.redCard) {
        plan.subOut.onPitch = false;
        plan.subOut.subbedOutMinute = m;
        plan.subIn.onPitch = true;
        plan.subIn.subbedInMinute = m;
        events.push({
          minute: m,
          team: "HOME",
          type: "SUB",
          playerId: plan.subIn.member.id,
          playerName: plan.subIn.member.name,
          description: `${input.homeClubName} substitute ${plan.subOut.member.name} for ${plan.subIn.member.age}-year-old ${plan.subIn.member.position} ${plan.subIn.member.name}.`,
          scoutingTag: plan.subIn.member.age <= 21 ? "Youth Cameo" : "Tactical Substitution",
        });
      }
    }
    for (const plan of awaySubPlans) {
      if (plan.minute === m && plan.subOut.onPitch && !plan.subOut.redCard) {
        plan.subOut.onPitch = false;
        plan.subOut.subbedOutMinute = m;
        plan.subIn.onPitch = true;
        plan.subIn.subbedInMinute = m;
        events.push({
          minute: m,
          team: "AWAY",
          type: "SUB",
          playerId: plan.subIn.member.id,
          playerName: plan.subIn.member.name,
          description: `${input.awayClubName} bring on ${plan.subIn.member.age}-year-old ${plan.subIn.member.position} ${plan.subIn.member.name} for ${plan.subOut.member.name}.`,
          scoutingTag: plan.subIn.member.age <= 21 ? "Youth Cameo" : "Tactical Substitution",
        });
      }
    }

    emitTacticalShiftIfTrailing(m);

    // 3. Determine possession owner & territorial wave for minute m
    const hEffOvr = getTeamEffectiveOvr("HOME") + 1.8; // Slight home advantage
    const aEffOvr = getTeamEffectiveOvr("AWAY");
    const ovrPossEdge = (hEffOvr - aEffOvr) * 1.1;
    const stylePossEdge = (homeStyleMod.possBonus - awayStyleMod.possBonus) * 0.9;
    const waveOffset = Math.sin((m + (hashSeed(input.seedKey) % 19)) * 0.21) * 9;
    const homePossProb = clamp((50 + ovrPossEdge + stylePossEdge + waveOffset) / 100, 0.25, 0.75);

    const activeSide: "HOME" | "AWAY" = rng.next() < homePossProb ? "HOME" : "AWAY";
    const defSide: "HOME" | "AWAY" = activeSide === "HOME" ? "AWAY" : "HOME";
    const activeClub = activeSide === "HOME" ? input.homeClubName : input.awayClubName;
    const activeMod = activeSide === "HOME" ? homeStyleMod : awayStyleMod;
    const defMod = defSide === "HOME" ? homeStyleMod : awayStyleMod;

    if (activeSide === "HOME") homePossMinutes += 1;

    // 4. Simulate realistic passes in this minute (4-9 passes per minute for possessing team, 2-4 brief touches for defending)
    const activeList = onPitch(activeSide);
    const passesThisMin = clamp(Math.round(rng.range(4, 9) * activeMod.passVolume), 3, 12);
    const activeAvgPass =
      activeList.reduce((s, p) => s + p.member.passing, 0) / Math.max(1, activeList.length);
    const basePassAcc = clamp((69 + (activeAvgPass - 60) * 0.42 + activeMod.passAccBonus - (defMod.pressIntensity - 1) * 5) / 100, 0.64, 0.93);

    for (let pi = 0; pi < passesThisMin; pi++) {
      const passer = rng.pickWeighted(activeList, (p) => {
        const pos = p.member.position;
        return pos === "CM" || pos === "CDM"
          ? 24
          : pos === "CB" || pos === "CAM"
            ? 18
            : ["LB", "RB", "LWB", "RWB"].includes(pos)
              ? 15
              : ["LW", "RW", "LM", "RM"].includes(pos)
                ? 11
                : pos === "GK"
                  ? 5
                  : 7;
      });
      passer.passes += 1;
      const completed = rng.next() < basePassAcc;
      if (completed) {
        passer.completedPasses += 1;
      }
      if (activeSide === "HOME") {
        homePasses += 1;
        if (completed) homeCompletedPasses += 1;
      } else {
        awayPasses += 1;
        if (completed) awayCompletedPasses += 1;
      }
    }

    // 5. Defensive duels, tackles, interceptions, dribbles & fouls
    const phaseRoll = rng.next();
    if (phaseRoll < 0.24 * defMod.pressIntensity) {
      const tackler = pickDefender(defSide);
      const carrier = pickCreator(activeSide, "") || activeList[0];
      tackler.tackles += 1;
      tackler.duels += 1;
      carrier.duels += 1;

      const tackleSuccessProb = clamp(0.48 + (tackler.member.tackling - carrier.member.dribbling) * 0.008, 0.28, 0.78);
      if (rng.next() < tackleSuccessProb) {
        tackler.tacklesWon += 1;
        tackler.duelsWon += 1;
        tackler.recoveries += 1;
        bumpRating(tackler, 0.05);
        if (defSide === "HOME") homeTackles += 1;
        else awayTackles += 1;

        if (rng.next() < 0.14 || focusSet.has(tackler.member.id)) {
          if (focusSet.has(tackler.member.id) || (tackler.tacklesWon + tackler.interceptions) === 4) {
            events.push({
              minute: m,
              team: defSide,
              type: "TACKLE",
              playerId: tackler.member.id,
              playerName: tackler.member.name,
              description: `${tackler.member.name} wins a crucial 1v1 challenge against ${carrier.member.name} to halt the break.`,
              scoutingTag: "Defensive Duel & Timing",
            });
          }
        }
      } else {
        carrier.dribblesAttempted += 1;
        carrier.dribbles += 1;
        carrier.duelsWon += 1;
        bumpRating(carrier, 0.05);

        // Tactical foul check
        if (rng.next() < 0.24) {
          tackler.fouls += 1;
          if (defSide === "HOME") homeFouls += 1;
          else awayFouls += 1;

          // Card check (realistic ~3.2 yellow cards per match)
          if (rng.next() < 0.14) {
            if (!tackler.yellowCard) {
              tackler.yellowCard = true;
              if (defSide === "HOME") homeYellows += 1;
              else awayYellows += 1;
              bumpRating(tackler, -0.25);
              events.push({
                minute: m,
                team: defSide,
                type: "CARD",
                playerId: tackler.member.id,
                playerName: tackler.member.name,
                description: `Yellow card for ${tackler.member.name} after bringing down ${carrier.member.name}.`,
                scoutingTag: "Discipline",
              });
            } else if (!tackler.redCard && rng.next() < 0.18) {
              tackler.redCard = true;
              tackler.onPitch = false;
              if (defSide === "HOME") homeReds += 1;
              else awayReds += 1;
              bumpRating(tackler, -0.9);
              events.push({
                minute: m,
                team: defSide,
                type: "CARD",
                playerId: tackler.member.id,
                playerName: tackler.member.name,
                description: `RED CARD! ${tackler.member.name} receives a second booking and is sent off!`,
                scoutingTag: "Red Card · Discipline Risk",
              });
            }
          }
        } else if (focusSet.has(carrier.member.id) && carrier.dribbles === 2) {
          events.push({
            minute: m,
            team: activeSide,
            type: "DRIBBLE",
            playerId: carrier.member.id,
            playerName: carrier.member.name,
            description: `${carrier.member.name} beats ${tackler.member.name} cleanly in space (${carrier.dribbles} completed dribbles).`,
            scoutingTag: "1v1 Ball Carrying",
          });
        }
      }
    } else if (rng.next() < 0.20) {
      const interceptor = pickDefender(defSide);
      interceptor.interceptions += 1;
      interceptor.recoveries += 1;
      bumpRating(interceptor, 0.04);
      if (defSide === "HOME") homeInterceptions += 1;
      else awayInterceptions += 1;
    }

    // 6. Chance Creation & Shooting Sequence (~24-28 shot attempts per full 90' combined)
    const teamEffDiff = (activeSide === "HOME" ? hEffOvr - aEffOvr : aEffOvr - hEffOvr);
    let shotProb = clamp(
      (0.255 + teamEffDiff * 0.0055) * activeMod.attackTempo / defMod.defCompact,
      0.12,
      0.46,
    );

    // If forcedScore is provided (e.g. WorldSchedule parity), subtly adjust late-game pressure without faking numbers
    if (input.forcedScore) {
      const targetForSide = activeSide === "HOME" ? input.forcedScore.home : input.forcedScore.away;
      const curForSide = activeSide === "HOME" ? homeScore : awayScore;
      if (curForSide < targetForSide && m >= 55) shotProb = Math.min(0.58, shotProb * 1.28);
    }

    // Track ball spatial zone dynamically
    ballX = clamp(
      activeSide === "HOME"
        ? rng.range(54, 88)
        : rng.range(12, 46),
      10,
      90,
    );
    ballY = clamp(rng.range(16, 84), 12, 88);

    const slotIdx = Math.min(17, Math.floor((m - 1) / 5));

    if (rng.next() < shotProb) {
      const shooter = pickShooter(activeSide);
      const creator = pickCreator(activeSide, shooter.member.id);
      const oppGk = getKeeper(defSide);
      const isCross = rng.next() < 0.24 * activeMod.crossFreq;

      if (creator) {
        creator.keyPasses += 1;
        bumpRating(creator, 0.09);
        if (isCross) {
          creator.crosses += 1;
          if (rng.next() < 0.56) creator.completedCrosses += 1;
        }
        if (focusSet.has(creator.member.id) && creator.keyPasses === 2) {
          events.push({
            minute: m,
            team: activeSide,
            type: "KEY_PASS",
            playerId: creator.member.id,
            playerName: creator.member.name,
            description: `${creator.member.name} dissects ${defSide === "HOME" ? input.homeClubName : input.awayClubName}'s line with a progressive key pass into ${shooter.member.name}.`,
            scoutingTag: "Vision & Chance Creation",
          });
        }
      }

      // Compute realistic shot xG (0.04 long shot up to 0.44 tap-in/1v1)
      const atkEdge = ((shooter.member.finishing + shooter.member.positioning) / 2 - (oppGk.member.goalkeeping + 65) / 2) * 0.0018;
      const bigChanceRoll = rng.next();
      const baseShotXG =
        bigChanceRoll < 0.12
          ? rng.range(0.24, 0.42)
          : bigChanceRoll < 0.42
            ? rng.range(0.09, 0.20)
            : rng.range(0.03, 0.08);
      const shotXG = Number(clamp(baseShotXG + atkEdge, 0.03, 0.48).toFixed(2));

      shooter.shots += 1;
      shooter.xg = Number((shooter.xg + shotXG).toFixed(2));
      if (creator) creator.xa = Number((creator.xa + shotXG * 0.65).toFixed(2));

      if (activeSide === "HOME") {
        homeShots += 1;
        homeXG = Number((homeXG + shotXG).toFixed(2));
        ballX = rng.range(84, 96);
      } else {
        awayShots += 1;
        awayXG = Number((awayXG + shotXG).toFixed(2));
        ballX = rng.range(4, 16);
      }

      // Shot resolution: On Target vs Off Target/Blocked vs GOAL (P(goal) ~= shotXG)
      const accuracyProb = clamp(0.41 + (shooter.member.finishing - 64) * 0.005 + (shotXG > 0.22 ? 0.14 : 0), 0.28, 0.72);
      const onTarget = rng.next() < accuracyProb;

      if (onTarget) {
        shooter.shotsOnTarget += 1;
        if (activeSide === "HOME") homeShotsOnTarget += 1;
        else awayShotsOnTarget += 1;

        const gkSaveModifier = (oppGk.member.goalkeeping - 72) * 0.0035;
        let goalProb = clamp((shotXG / accuracyProb) * 0.94 - gkSaveModifier + (shooter.member.composure - 70) * 0.0025, 0.10, 0.76);

        if (input.forcedScore) {
          const targetForSide = activeSide === "HOME" ? input.forcedScore.home : input.forcedScore.away;
          const curForSide = activeSide === "HOME" ? homeScore : awayScore;
          if (curForSide >= targetForSide) goalProb = 0;
        }

        if (rng.next() < goalProb) {
          // GOAL!
          shooter.goals += 1;
          bumpRating(shooter, 0.85);

          const hasAssist = Boolean(creator && rng.next() < 0.78);
          if (hasAssist && creator) {
            creator.assists += 1;
            bumpRating(creator, 0.48);
          }

          if (activeSide === "HOME") {
            homeScore += 1;
            ballX = 98;
            for (const p of onPitch("AWAY")) {
              p.goalsConcededOnPitch += 1;
              if (p.member.position === "GK" || ["CB", "LB", "RB", "CDM"].includes(p.member.position)) {
                bumpRating(p, -0.24);
              }
            }
          } else {
            awayScore += 1;
            ballX = 2;
            for (const p of onPitch("HOME")) {
              p.goalsConcededOnPitch += 1;
              if (p.member.position === "GK" || ["CB", "LB", "RB", "CDM"].includes(p.member.position)) {
                bumpRating(p, -0.24);
              }
            }
          }

          bucketGoalTeam[slotIdx] = activeSide;
          bucketMomentumAccum[slotIdx] += activeSide === "HOME" ? 18 : -18;

          const finishDesc = isCross
            ? `meets ${creator?.member.name || "a teammate"}'s whipped cross to power a header past ${oppGk.member.name}`
            : hasAssist && creator
              ? `latches onto ${creator.member.name}'s incisive pass and finishes clinically past ${oppGk.member.name}`
              : `finds space inside the box and drives a composed finish past ${oppGk.member.name}`;

          events.push({
            minute: m,
            team: activeSide,
            type: "GOAL",
            playerId: shooter.member.id,
            playerName: shooter.member.name,
            description: `GOAL! ${shooter.member.name} ${finishDesc} for ${activeClub} (${shotXG.toFixed(2)} xG)!`,
            scoutingTag: "Goal · Composure & End-Product",
          });
        } else {
          // SAVED by GK
          oppGk.saves += 1;
          bumpRating(oppGk, shotXG >= 0.24 ? 0.22 : 0.11);
          if (defSide === "HOME") homeSaves += 1;
          else awaySaves += 1;

          if (shotXG >= 0.22 || focusSet.has(oppGk.member.id) || focusSet.has(shooter.member.id)) {
            events.push({
              minute: m,
              team: defSide,
              type: "SAVE",
              playerId: oppGk.member.id,
              playerName: oppGk.member.name,
              description: `Crucial save! ${oppGk.member.name} denies ${shooter.member.name}'s close-range effort (${shotXG.toFixed(2)} xG).`,
              scoutingTag: "Shot-Stopping & Reflexes",
            });
          }
        }
      } else {
        // Defender clearance / block or big chance missed
        const defClr = pickDefender(defSide);
        defClr.clearances += 1;
        if (shotXG >= 0.25) {
          events.push({
            minute: m,
            team: activeSide,
            type: "BIG_CHANCE",
            playerId: shooter.member.id,
            playerName: shooter.member.name,
            description: `Big chance for ${activeClub}! ${shooter.member.name} flashes an effort just wide (${shotXG.toFixed(2)} xG).`,
            scoutingTag: "Movement & Off-Ball Runs",
          });
        }
      }
    }

    // Update momentum accumulator
    const possTilt = activeSide === "HOME" ? 1.8 : -1.8;
    bucketMomentumAccum[slotIdx] += possTilt;

    // 7. Record minute-by-minute cumulative snapshot + sample player rating every 5 minutes
    const currentHomePoss = Math.round((homePossMinutes / m) * 100);
    const currentHomePassAcc = homePasses > 0 ? Math.round((homeCompletedPasses / homePasses) * 100) : 80;
    const currentAwayPassAcc = awayPasses > 0 ? Math.round((awayCompletedPasses / awayPasses) * 100) : 80;

    minuteSnapshots.push({
      minute: m,
      homeScore,
      awayScore,
      homePossession: clamp(currentHomePoss, 25, 75),
      awayPossession: 100 - clamp(currentHomePoss, 25, 75),
      homeShots,
      awayShots,
      homeShotsOnTarget,
      awayShotsOnTarget,
      homeXG,
      awayXG,
      homePasses,
      awayPasses,
      homePassAccuracy: clamp(currentHomePassAcc, 62, 95),
      awayPassAccuracy: clamp(currentAwayPassAcc, 62, 95),
      homeTackles,
      awayTackles,
      ballX: Number(ballX.toFixed(1)),
      ballY: Number(ballY.toFixed(1)),
      momentum: clamp(Math.round(bucketMomentumAccum[slotIdx] * 1.4), -45, 45),
    });

    if (m % 5 === 0) {
      for (const p of [...homeParts, ...awayParts]) {
        const curBoost = boostMap[p.member.id] && m >= 45 ? boostMap[p.member.id] : 0;
        p.minuteRatings.push(Number(clamp(p.liveRating + curBoost, 4.5, 9.9).toFixed(1)));
      }
    }
  }

  // Reconcile forcedScore if the league schedule had a specific pre-recorded scoreline that hasn't been reached yet
  const reconcileForcedGoals = (side: "HOME" | "AWAY", target: number) => {
    let cur = side === "HOME" ? homeScore : awayScore;
    const parts = (side === "HOME" ? homeParts : awayParts).filter((p) => p.member.position !== "GK" && !p.redCard);
    const oppGk = getKeeper(side === "HOME" ? "AWAY" : "HOME");
    const clubName = side === "HOME" ? input.homeClubName : input.awayClubName;
    while (cur < target && parts.length > 0) {
      const m = rng.int(68, 89);
      const shooter = pickShooter(side);
      const creator = pickCreator(side, shooter.member.id);
      shooter.goals += 1;
      shooter.shots += 1;
      shooter.shotsOnTarget += 1;
      shooter.xg = Number((shooter.xg + 0.34).toFixed(2));
      bumpRating(shooter, 0.85);
      if (creator && rng.next() < 0.78) {
        creator.assists += 1;
        creator.keyPasses += 1;
        creator.xa = Number((creator.xa + 0.25).toFixed(2));
        bumpRating(creator, 0.48);
      }
      if (side === "HOME") {
        homeScore += 1;
        homeShots += 1;
        homeShotsOnTarget += 1;
        homeXG = Number((homeXG + 0.34).toFixed(2));
      } else {
        awayScore += 1;
        awayShots += 1;
        awayShotsOnTarget += 1;
        awayXG = Number((awayXG + 0.34).toFixed(2));
      }
      events.push({
        minute: m,
        team: side,
        type: "GOAL",
        playerId: shooter.member.id,
        playerName: shooter.member.name,
        description: `GOAL! ${shooter.member.name} strikes late past ${oppGk.member.name} for ${clubName}!`,
        scoutingTag: "Goal · Clutch Finishing",
      });
      cur += 1;
    }
  };

  if (input.forcedScore) {
    reconcileForcedGoals("HOME", input.forcedScore.home);
    reconcileForcedGoals("AWAY", input.forcedScore.away);
  }

  // Knockout cup extra-time / penalties tiebreaker if level after 90'
  let wentToExtraTime = false;
  let penaltiesWinner: "HOME" | "AWAY" | undefined;
  let penaltiesScore: string | undefined;

  if (input.isKnockoutCup && !input.forcedScore && homeScore === awayScore) {
    wentToExtraTime = true;
    const homeEdge = clamp(0.51 + (homeBaseOvr - awayBaseOvr) * 0.015, 0.25, 0.78);
    const etGoalChance = 0.56;
    if (rng.next() < etGoalChance) {
      const winnerSide: "HOME" | "AWAY" = rng.next() < homeEdge ? "HOME" : "AWAY";
      const shooter = pickShooter(winnerSide);
      const etMin = rng.int(94, 118);
      shooter.goals += 1;
      shooter.shots += 1;
      shooter.shotsOnTarget += 1;
      shooter.xg = Number((shooter.xg + 0.32).toFixed(2));
      bumpRating(shooter, 0.75);
      if (winnerSide === "HOME") {
        homeScore += 1;
        homeShots += 1;
        homeShotsOnTarget += 1;
        homeXG = Number((homeXG + 0.32).toFixed(2));
      } else {
        awayScore += 1;
        awayShots += 1;
        awayShotsOnTarget += 1;
        awayXG = Number((awayXG + 0.32).toFixed(2));
      }
      events.push({
        minute: etMin,
        team: winnerSide,
        type: "GOAL",
        playerId: shooter.member.id,
        playerName: shooter.member.name,
        description: `EXTRA-TIME WINNER! ${shooter.member.name} fires home in minute ${etMin}' for ${winnerSide === "HOME" ? input.homeClubName : input.awayClubName}!`,
        scoutingTag: "Extra-Time Clutch",
      });
    } else {
      penaltiesWinner = rng.next() < homeEdge ? "HOME" : "AWAY";
      penaltiesScore = penaltiesWinner === "HOME" ? "5–4 pens" : "4–5 pens";
      if (penaltiesWinner === "HOME") homeScore += 1;
      else awayScore += 1;
      events.push({
        minute: 120,
        team: penaltiesWinner,
        type: "GOAL",
        description: `PENALTY SHOOTOUT: ${penaltiesWinner === "HOME" ? input.homeClubName : input.awayClubName} advance (${penaltiesScore})!`,
        scoutingTag: "Shootout Nerve",
      });
    }
  }

  events.sort((a, b) => a.minute - b.minute);

  // Final result / clean-sheet / OVR rating calibration per player
  const finalizeParticipant = (p: InternalParticipant, sideGF: number, sideGA: number): UnifiedRichLineupPlayer => {
    let rating = p.liveRating + (boostMap[p.member.id] || 0);
    if (sideGF > sideGA) rating += 0.22;
    else if (sideGF < sideGA) rating -= 0.14;

    if (sideGA === 0 && p.minutesPlayed >= 60 && ["GK", "CB", "LB", "RB", "LWB", "RWB", "CDM"].includes(p.member.position)) {
      rating += 0.32;
    } else if (sideGA >= 3 && p.member.position === "GK") {
      rating -= 0.30;
    }
    if (p.minutesPlayed >= 75) {
      rating += (p.member.ovr - 70) * 0.008;
    }
    if (p.isSub && p.goals === 0 && p.assists === 0) {
      rating = clamp(rating, 6.0, 7.2);
    }

    const finalRating = Number(clamp(rating, 4.8, 9.9).toFixed(1));
    const passAcc = p.passes > 0 ? Math.round((p.completedPasses / p.passes) * 100) : 78;

    const keyMoment =
      p.goals >= 2
        ? `Brace (${p.goals} goals, ${p.xg.toFixed(2)} xG)`
        : p.goals === 1
          ? `Scored (${p.shotsOnTarget}/${Math.max(1, p.shots)} on target)`
          : p.assists >= 1
            ? `Provided ${p.assists} assist(s), ${p.keyPasses} key passes`
            : p.member.position === "GK" && p.saves >= 4
              ? `Commanding display (${p.saves} saves)`
              : p.tacklesWon + p.interceptions >= 5
                ? `Defensive anchor (${p.tacklesWon} tackles, ${p.interceptions} int)`
                : p.dribbles >= 4
                  ? `Explosive ball carrying (${p.dribbles} dribbles)`
                  : undefined;

    return {
      playerId: p.member.id,
      name: p.member.name,
      position: p.member.position,
      age: p.member.age,
      nationality: p.member.nationality,
      rating: finalRating,
      goals: p.goals,
      assists: p.assists,
      minutesPlayed: p.minutesPlayed,
      shots: p.shots,
      shotsOnTarget: p.shotsOnTarget,
      passes: p.passes,
      completedPasses: p.completedPasses,
      passAccuracy: passAcc,
      keyPasses: p.keyPasses,
      crosses: p.crosses,
      completedCrosses: p.completedCrosses,
      dribbles: p.dribbles,
      dribblesAttempted: p.dribblesAttempted,
      tackles: p.tackles,
      tacklesWon: p.tacklesWon,
      interceptions: p.interceptions,
      clearances: p.clearances,
      recoveries: p.recoveries,
      duels: p.duels,
      duelsWon: p.duelsWon,
      saves: p.saves,
      xg: Number(p.xg.toFixed(2)),
      xa: Number(p.xa.toFixed(2)),
      fouls: p.fouls,
      yellowCard: p.yellowCard,
      redCard: p.redCard,
      staminaRemaining: Math.round(p.stamina),
      isFeatured: p.member.isFeatured,
      minuteRatings: p.minuteRatings,
      isSub: p.isSub,
      subbedInMinute: p.subbedInMinute,
      subbedOutMinute: p.subbedOutMinute,
      keyMoment,
    };
  };

  const homeLineup = homeParts.map((p) => finalizeParticipant(p, homeScore, awayScore));
  const awayLineup = awayParts.map((p) => finalizeParticipant(p, awayScore, homeScore));

  // Authoritative snapshot at 90' synced to final scoreline
  const finalHomePoss = clamp(Math.round((homePossMinutes / 90) * 100), 28, 72);
  const finalAwayPoss = 100 - finalHomePoss;
  const finalHomePassAcc = homePasses > 0 ? clamp(Math.round((homeCompletedPasses / homePasses) * 100), 64, 94) : 80;
  const finalAwayPassAcc = awayPasses > 0 ? clamp(Math.round((awayCompletedPasses / awayPasses) * 100), 64, 94) : 80;

  if (minuteSnapshots[minuteSnapshots.length - 1]) {
    minuteSnapshots[minuteSnapshots.length - 1] = {
      ...minuteSnapshots[minuteSnapshots.length - 1],
      homeScore,
      awayScore,
      homePossession: finalHomePoss,
      awayPossession: finalAwayPoss,
      homeShots,
      awayShots,
      homeShotsOnTarget,
      awayShotsOnTarget,
      homeXG,
      awayXG,
      homePasses,
      awayPasses,
      homePassAccuracy: finalHomePassAcc,
      awayPassAccuracy: finalAwayPassAcc,
      homeTackles,
      awayTackles,
    };
  }

  const momentumTimeline = bucketMomentumAccum.map((val, i) => ({
    minute: (i + 1) * 5,
    homePressure: clamp(Math.round(val * 1.45), -44, 44),
    goalTeam: bucketGoalTeam[i],
  }));

  const sortedAll = [...homeLineup, ...awayLineup].sort((a, b) => b.rating - a.rating);
  const motm = sortedAll[0];
  const standoutPlayerIds = sortedAll.slice(0, 4).map((l) => l.playerId);
  const bestYouth = sortedAll.find((l) => l.age <= 21);

  const tacticalObservations: string[] = [
    `Tactical Matchup: ${input.homeClubName} (${homeFormation} · ${homeStyle.replace("_", " ")}) vs ${input.awayClubName} (${awayFormation} · ${awayStyle.replace("_", " ")}).`,
    `Ball Control & Passing: ${input.homeClubName} held ${finalHomePoss}% possession (${finalHomePassAcc}% pass accuracy across ${homePasses} passes) vs ${input.awayClubName}'s ${finalAwayPoss}% (${finalAwayPassAcc}% across ${awayPasses} passes).`,
    `Chance Quality: ${homeShots} shots (${homeShotsOnTarget} on target, ${homeXG.toFixed(2)} xG) vs ${awayShots} shots (${awayShotsOnTarget} on target, ${awayXG.toFixed(2)} xG).`,
  ];
  if (motm) {
    tacticalObservations.push(
      `Match Standout: ${motm.name} (${motm.position}, ${motm.age}y) posted ${motm.rating.toFixed(1)} rating (${motm.goals}G, ${motm.assists}A, ${motm.keyPasses || 0} KP, ${motm.passAccuracy || 0}% pass).`,
    );
  }
  if (bestYouth && bestYouth.playerId !== motm?.playerId) {
    tacticalObservations.push(
      `U21 Standout: ${bestYouth.age}-year-old ${bestYouth.name} (${bestYouth.position}) earned ${bestYouth.rating.toFixed(1)} across ${bestYouth.minutesPlayed} minutes.`,
    );
  }

  const notableMoments = events
    .filter((e) => e.type === "GOAL" || e.type === "SAVE" || e.type === "SUB" || e.type === "CARD" || (e.playerId && focusSet.has(e.playerId)))
    .slice(0, 8)
    .map((e) => `${e.minute}' — ${e.description}`);

  return {
    homeGoals: homeScore,
    awayGoals: awayScore,
    wentToExtraTime,
    penaltiesWinner,
    penaltiesScore,
    homeFormation,
    awayFormation,
    homeStyle,
    awayStyle,
    homePossession: finalHomePoss,
    awayPossession: finalAwayPoss,
    homeShots,
    awayShots,
    homeShotsOnTarget,
    awayShotsOnTarget,
    homeXG,
    awayXG,
    homePasses,
    awayPasses,
    homePassAccuracy: finalHomePassAcc,
    awayPassAccuracy: finalAwayPassAcc,
    homeTackles,
    awayTackles,
    homeInterceptions,
    awayInterceptions,
    homeSaves,
    awaySaves,
    homeFouls,
    awayFouls,
    homeYellows,
    awayYellows,
    homeReds,
    awayReds,
    manOfTheMatchId: motm?.playerId || "",
    homeLineup,
    awayLineup,
    events,
    momentumTimeline,
    minuteSnapshots,
    tacticalObservations,
    notableMoments,
    standoutPlayerIds,
    postMatchSummary: `${input.homeClubName} ${homeScore}–${awayScore} ${input.awayClubName}${penaltiesScore ? ` (${penaltiesScore})` : ""} (${input.competitionName}) · xG ${homeXG.toFixed(2)}–${awayXG.toFixed(2)} · Poss ${finalHomePoss}%–${finalAwayPoss}%.`,
  };
}

/**
 * Convenience helper to adapt UnifiedMatchSimulationOutput cleanly into ScoutMatchResult
 */
export function unifiedOutputToScoutMatchResult(
  sim: UnifiedMatchSimulationOutput,
  focusPlayerIds: string[] = [],
): ScoutMatchResult {
  return {
    homeGoals: sim.homeGoals,
    awayGoals: sim.awayGoals,
    homeFormation: sim.homeFormation,
    awayFormation: sim.awayFormation,
    homePossession: sim.homePossession,
    awayPossession: sim.awayPossession,
    homeShots: sim.homeShots,
    awayShots: sim.awayShots,
    homeShotsOnTarget: sim.homeShotsOnTarget,
    awayShotsOnTarget: sim.awayShotsOnTarget,
    homeXG: sim.homeXG,
    awayXG: sim.awayXG,
    homePassAccuracy: sim.homePassAccuracy,
    awayPassAccuracy: sim.awayPassAccuracy,
    manOfTheMatchId: sim.manOfTheMatchId,
    homeLineup: sim.homeLineup,
    awayLineup: sim.awayLineup,
    events: sim.events,
    tacticalObservations: sim.tacticalObservations,
    notableMoments: sim.notableMoments,
    standoutPlayerIds: sim.standoutPlayerIds,
    focusedPlayerIds: focusPlayerIds,
    engineSource: "LAYERED_MATCH_SIMULATION",
    momentumTimeline: sim.momentumTimeline,
    postMatchSummary: sim.postMatchSummary,
  };
}
