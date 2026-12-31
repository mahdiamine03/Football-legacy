import type { AgentCareerSave } from "../types/agentCareer";
import type {
  CanonicalClub,
  CanonicalFixture,
  CanonicalPlayer,
  CanonicalRepresentationStatus,
  CanonicalTransferRecord,
  SharedWorldSnapshot,
  WorldEvolutionDigest,
} from "../types/globalDatabase";
import type {
  LeagueTableEntry,
  ScoutCareerSave,
  ScoutDate,
  WorldTransferRecord,
} from "../types/scoutCareer";
import {
  buildCanonicalGlobalDatabase,
  canonicalClubToRecruitmentProfile,
  canonicalPlayerToScoutWorldPlayer,
  findCanonicalPlayerByName,
  normalizeCanonicalNameKey,
  recomputeAllClubProfilesFromSquads,
  recomputeWorldCoverageStats,
} from "./GlobalDatabaseEngine";
import {
  advanceWorldCompetitionsToDate,
  ensureCanonicalCompetitionsScheduled,
  findCanonicalFixture,
  simulateAuthoritativeFixture,
} from "./GlobalCompetitionEngine";
import {
  compareScoutDates,
  type LeagueSeasonSchedule,
  type ScheduledMatchFixture,
} from "./LeagueScheduleEngine";
import { publishSharedWorldEvent } from "./SharedWorldBridge";
import {
  evolveCanonicalWorldEndOfSeason,
  evolveCanonicalWorldTick,
  executeCanonicalTransfer,
} from "./WorldEvolutionEngine";

export const DEFAULT_SHARED_UNIVERSE_ID = "global_shared_v1";
const STORAGE_PREFIX = "football_legacy_shared_world_v2_";

const MEMORY_UNIVERSES = new Map<string, SharedWorldSnapshot>();

function rebuildLookups(world: SharedWorldSnapshot): void {
  const playerMap: Record<string, string> = {};
  for (const p of Object.values(world.playersById)) {
    playerMap[p.dedupeKey] = p.id;
  }
  const clubMap: Record<string, string> = {};
  for (const c of Object.values(world.clubsById)) {
    clubMap[c.dedupeKey] = c.id;
  }
  world.playerIdByDedupeKey = playerMap;
  world.clubIdByNameKey = clubMap;
}

import {
  clearStorageError,
  reportStorageError,
} from "../utils/storage";
import {
  deleteSharedWorldFromIdb,
  loadSharedWorldFromIdb,
  saveSharedWorldToIdb,
} from "../utils/idb";

const WORLD_VERSIONS = new Map<string, number>();
const LAST_SCOUT_SYNC_VERSION = new WeakMap<ScoutCareerSave, number>();
const SCHEDULE_CACHE = new WeakMap<
  SharedWorldSnapshot,
  { seasonYear: number; version: number; schedule: LeagueSeasonSchedule }
>();
const PERSIST_ERROR_LISTENERS = new Set<(err: string | null) => void>();
let lastPersistError: string | null = null;
const PENDING_PERSIST_TIMERS = new Map<string, ReturnType<typeof setTimeout>>();

export function getSharedWorldVersion(universeId = DEFAULT_SHARED_UNIVERSE_ID): number {
  return WORLD_VERSIONS.get(universeId) || 0;
}

function bumpSharedWorldVersion(universeId: string): number {
  const next = (WORLD_VERSIONS.get(universeId) || 0) + 1;
  WORLD_VERSIONS.set(universeId, next);
  return next;
}

export function getLastSharedWorldPersistError(): string | null {
  return lastPersistError;
}

export function subscribeSharedWorldPersistError(
  listener: (err: string | null) => void,
): () => void {
  PERSIST_ERROR_LISTENERS.add(listener);
  return () => {
    PERSIST_ERROR_LISTENERS.delete(listener);
  };
}

function notifyPersistError(err: string | null): void {
  lastPersistError = err;
  for (const fn of PERSIST_ERROR_LISTENERS) {
    try {
      fn(err);
    } catch {
      // listener error shouldn't break persistence
    }
  }
  if (err) {
    reportStorageError(err);
  } else {
    clearStorageError();
  }
}

export function serializeSharedWorldForStorage(
  snapshot: SharedWorldSnapshot,
): string {
  // Always strip lookup maps & bulky event/lineup blobs on un-attended background fixtures
  const slimFixtures: Record<string, CanonicalFixture> = {};
  for (const [fid, f] of Object.entries(snapshot.fixturesById)) {
    if (f.attended || (!f.events && !f.homeLineup && !f.awayLineup && !f.tacticalObservations)) {
      slimFixtures[fid] = f;
    } else {
      slimFixtures[fid] = {
        ...f,
        events: undefined,
        homeLineup: undefined,
        awayLineup: undefined,
        tacticalObservations: undefined,
      };
    }
  }
  const slimSnapshot: SharedWorldSnapshot = {
    ...snapshot,
    fixturesById: slimFixtures,
    transferLedger: snapshot.transferLedger.slice(0, 1200),
    playerIdByDedupeKey: undefined,
    clubIdByNameKey: undefined,
  };
  return JSON.stringify(slimSnapshot);
}

function removeLegacyLocalStorageWorld(universeId: string): void {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.removeItem(`${STORAGE_PREFIX}${universeId}`);
    }
  } catch {
    // ignore unavailable storage
  }
}

function tryReadFromLocalStorage(universeId: string): SharedWorldSnapshot | null {
  try {
    if (typeof window === "undefined" || !window.localStorage) return null;
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${universeId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SharedWorldSnapshot;
    if (!parsed || parsed.version !== 2 || !parsed.playersById || !parsed.clubsById) {
      return null;
    }
    rebuildLookups(parsed);
    return parsed;
  } catch (e: any) {
    console.warn("Failed to read legacy shared world from localStorage:", e?.message || e);
    return null;
  }
}

export async function hydrateSharedWorldFromIdb(
  universeId = DEFAULT_SHARED_UNIVERSE_ID,
): Promise<SharedWorldSnapshot | null> {
  const mem = MEMORY_UNIVERSES.get(universeId);
  if (mem) return mem;
  const raw = await loadSharedWorldFromIdb(universeId);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as SharedWorldSnapshot;
    if (!parsed || parsed.version !== 2 || !parsed.playersById || !parsed.clubsById) {
      return null;
    }
    rebuildLookups(parsed);
    ensureCanonicalCompetitionsScheduled(parsed, parsed.seasonYear);
    MEMORY_UNIVERSES.set(universeId, parsed);
    bumpSharedWorldVersion(universeId);
    removeLegacyLocalStorageWorld(universeId);
    return parsed;
  } catch (e: any) {
    notifyPersistError(`Shared world save failed to parse: ${e?.message || "Corrupted data"}`);
    return null;
  }
}

export function saveSharedWorld(snapshot: SharedWorldSnapshot): void {
  snapshot.updatedAt = Date.now();
  MEMORY_UNIVERSES.set(snapshot.universeId, snapshot);
  bumpSharedWorldVersion(snapshot.universeId);

  if (typeof indexedDB === "undefined") {
    // Node/headless environments have no IndexedDB; keep cleanly in memory
    return;
  }

  // Coalesce rapid back-to-back writes to avoid blocking the main thread with repeated multi-MB IDB puts
  const existingTimer = PENDING_PERSIST_TIMERS.get(snapshot.universeId);
  if (existingTimer) {
    clearTimeout(existingTimer);
  }
  const timer = setTimeout(() => {
    PENDING_PERSIST_TIMERS.delete(snapshot.universeId);
    void persistSharedWorldNow(snapshot);
  }, 80);
  PENDING_PERSIST_TIMERS.set(snapshot.universeId, timer);
}

export async function persistSharedWorldNow(
  snapshot: SharedWorldSnapshot,
): Promise<boolean> {
  if (typeof indexedDB === "undefined") return true;
  try {
    const json = serializeSharedWorldForStorage(snapshot);
    const res = await saveSharedWorldToIdb(snapshot.universeId, json);
    if (!res.ok) {
      notifyPersistError(
        `Could not save shared world (${Math.round(json.length / (1024 * 1024))} MB): ${res.error || "Storage error"}`,
      );
      return false;
    }
    removeLegacyLocalStorageWorld(snapshot.universeId);
    if (lastPersistError) notifyPersistError(null);
    return true;
  } catch (e: any) {
    notifyPersistError(
      `Failed to save shared world: ${e?.message || "Storage quota or serialization error"}`,
    );
    return false;
  }
}

export function getOrInitSharedWorld(
  startYear = 2026,
  universeId = DEFAULT_SHARED_UNIVERSE_ID,
): SharedWorldSnapshot {
  const mem = MEMORY_UNIVERSES.get(universeId);
  if (mem) {
    ensureCanonicalCompetitionsScheduled(mem, mem.seasonYear);
    return mem;
  }

  const stored = tryReadFromLocalStorage(universeId);
  if (stored) {
    ensureCanonicalCompetitionsScheduled(stored, stored.seasonYear);
    MEMORY_UNIVERSES.set(universeId, stored);
    bumpSharedWorldVersion(universeId);
    // Migrate oversized legacy localStorage entry into IndexedDB asynchronously
    void persistSharedWorldNow(stored);
    return stored;
  }

  const fresh = buildCanonicalGlobalDatabase(startYear, {
    universeId,
    includeSquadCompletion: true,
  });
  ensureCanonicalCompetitionsScheduled(fresh, startYear);
  fresh.stats = recomputeWorldCoverageStats(fresh);
  saveSharedWorld(fresh);
  return fresh;
}

export function resetSharedWorld(
  startYear = 2026,
  universeId = DEFAULT_SHARED_UNIVERSE_ID,
): SharedWorldSnapshot {
  MEMORY_UNIVERSES.delete(universeId);
  WORLD_VERSIONS.delete(universeId);
  const existingTimer = PENDING_PERSIST_TIMERS.get(universeId);
  if (existingTimer) {
    clearTimeout(existingTimer);
    PENDING_PERSIST_TIMERS.delete(universeId);
  }
  removeLegacyLocalStorageWorld(universeId);
  if (typeof indexedDB !== "undefined") {
    void deleteSharedWorldFromIdb(universeId);
  }
  return getOrInitSharedWorld(startYear, universeId);
}

export function flushSharedWorld(
  universeId = DEFAULT_SHARED_UNIVERSE_ID,
): void {
  const existingTimer = PENDING_PERSIST_TIMERS.get(universeId);
  if (existingTimer) {
    clearTimeout(existingTimer);
    PENDING_PERSIST_TIMERS.delete(universeId);
  }
  const world = MEMORY_UNIVERSES.get(universeId);
  if (world) {
    void persistSharedWorldNow(world);
  }
}

/**
 * Advances the shared canonical world up to `targetDate`.
 * Ensures competitions, season rollovers, injuries, transfers, and job vacancies run monotonically.
 */
export function advanceSharedWorld(
  universeId: string,
  targetDate: ScoutDate,
  options?: {
    priorityLeagues?: Set<string>;
    focusPlayerIds?: string[];
    excludePlayerIds?: Set<string>;
    excludeRetirementIds?: Set<string>;
    sourceMode?: "AGENT" | "SCOUT";
    deferPersist?: boolean;
  },
): {
  world: SharedWorldSnapshot;
  newlyPlayed: CanonicalFixture[];
  transfers: CanonicalTransferRecord[];
  seasonDigest?: WorldEvolutionDigest;
} {
  const world = getOrInitSharedWorld(targetDate.year, universeId);
  if (compareScoutDates(targetDate, world.currentDate) <= 0) {
    return {
      world,
      newlyPlayed: [],
      transfers: [],
    };
  }

  const prevDate = { ...world.currentDate };
  const newlyPlayed: CanonicalFixture[] = [];
  let seasonDigest: WorldEvolutionDigest | undefined;

  // Check if crossing July 1 season rollover boundary (e.g. June 2027 -> July 2027)
  const expectedActiveSeasonYear =
    targetDate.month >= 7 ? targetDate.year : targetDate.year - 1;

  if (expectedActiveSeasonYear > world.seasonYear) {
    // Finish remaining old season fixtures up to June 30 before rolling
    const juneEnd: ScoutDate = { year: expectedActiveSeasonYear, month: 6, day: 30 };
    const tailPlayed = advanceWorldCompetitionsToDate(
      world,
      juneEnd,
      options?.priorityLeagues,
      options?.focusPlayerIds,
    );
    newlyPlayed.push(...tailPlayed);

    seasonDigest = evolveCanonicalWorldEndOfSeason(world, expectedActiveSeasonYear, {
      excludeRetirementIds: options?.excludeRetirementIds,
    });
  }

  const tickPlayed = advanceWorldCompetitionsToDate(
    world,
    targetDate,
    options?.priorityLeagues,
    options?.focusPlayerIds,
    { deferStats: true },
  );
  newlyPlayed.push(...tickPlayed);

  const evo = evolveCanonicalWorldTick(world, prevDate, targetDate, {
    excludePlayerIds: options?.excludePlayerIds,
    deferStats: true,
  });

  if (!options?.deferPersist) {
    world.stats = recomputeWorldCoverageStats(world);
  }

  world.currentDate = { ...targetDate };
  bumpSharedWorldVersion(universeId);
  if (!options?.deferPersist) {
    saveSharedWorld(world);
  }

  for (const tr of evo.transfersExecuted.slice(0, 3)) {
    publishSharedWorldEvent({
      sourceMode: options?.sourceMode || "SCOUT",
      type: "TRANSFER_COMPLETED",
      headline: `${tr.playerName} joins ${tr.toClubName}`,
      detail: `${tr.dealType === "FREE" ? "Free transfer" : `€${tr.feeM.toFixed(1)}M`} from ${tr.fromClubName} (${tr.toLeague}).`,
      playerName: tr.playerName,
      fromClubName: tr.fromClubName,
      clubName: tr.toClubName,
      position: tr.position,
      league: tr.toLeague,
      feeMillions: tr.feeM,
      dateLabel: tr.dateLabel,
    });
  }

  return {
    world,
    newlyPlayed,
    transfers: evo.transfersExecuted,
    seasonDigest,
  };
}

/**
 * Shared atomic transfer executor invoked by BOTH Agent Career deals and Scout Career signings.
 */
export function executeSharedTransfer(
  universeId: string,
  args: {
    playerIdOrName: string;
    toClubIdOrName: string;
    feeM: number;
    weeklyWageK: number;
    contractYears: number;
    dealType?: CanonicalTransferRecord["dealType"];
    reason: string;
    initiatedBy: CanonicalTransferRecord["initiatedBy"];
    date?: ScoutDate;
  },
): CanonicalTransferRecord | null {
  const world = getOrInitSharedWorld(args.date?.year || 2026, universeId);
  const rec = executeCanonicalTransfer(world, args);
  if (!rec) return null;

  recomputeAllClubProfilesFromSquads(world.clubsById, world.playersById);
  world.stats = recomputeWorldCoverageStats(world);
  saveSharedWorld(world);

  publishSharedWorldEvent({
    sourceMode: args.initiatedBy === "AGENT_CAREER" ? "AGENT" : "SCOUT",
    type: "TRANSFER_COMPLETED",
    headline: `${rec.playerName} completes move to ${rec.toClubName}`,
    detail: `${rec.dealType === "FREE" ? "Free transfer" : `€${rec.feeM.toFixed(1)}M`} from ${rec.fromClubName} · ${rec.contractYears}y deal (€${rec.weeklyWageK}K/w).`,
    playerName: rec.playerName,
    fromClubName: rec.fromClubName,
    clubName: rec.toClubName,
    position: rec.position,
    league: rec.toLeague,
    feeMillions: rec.feeM,
    dateLabel: rec.dateLabel,
  });

  return rec;
}

export function syncSharedRepresentation(
  universeId: string,
  playerIdOrName: string,
  status: CanonicalRepresentationStatus,
  agencyName?: string,
  contractYearsLeft = 3,
): CanonicalPlayer | null {
  const world = getOrInitSharedWorld(2026, universeId);
  const player =
    world.playersById[playerIdOrName] ||
    findCanonicalPlayerByName(world, playerIdOrName);
  if (!player) return null;

  player.representationStatus = status;
  player.currentAgencyName = status === "UNREPRESENTED" ? undefined : agencyName;
  player.agencyContractYearsLeft = status === "UNREPRESENTED" ? 0 : contractYearsLeft;
  world.stats = recomputeWorldCoverageStats(world);
  saveSharedWorld(world);
  return player;
}

/**
 * Resolves a fixture from the canonical world store:
 * - If already simulated, returns the exact canonical result without re-simulating.
 * - Otherwise executes `UnifiedMatchEngine` once and persists the result permanently.
 */
export function getOrCommitAuthoritativeFixture(
  universeId: string,
  args: {
    fixtureId?: string;
    league?: string;
    homeClub?: string;
    awayClub?: string;
    date?: ScoutDate;
    attended?: boolean;
    focusPlayerIds?: string[];
  },
  options?: { deferPersist?: boolean },
): CanonicalFixture | undefined {
  const world = getOrInitSharedWorld(args.date?.year || 2026, universeId);
  const existing = findCanonicalFixture(world, args);
  if (!existing) return undefined;

  const result = simulateAuthoritativeFixture(world, existing.id, {
    attended: args.attended,
    focusPlayerIds: args.focusPlayerIds,
  });
  if (!options?.deferPersist) {
    saveSharedWorld(world);
  }
  return result;
}

/**
 * Projects Canonical World competitions & standings cleanly into `LeagueSeasonSchedule`
 * so Agent Career and Scout Career share identical schedules, fixtures, and tables.
 */
export function sharedSnapshotToLeagueSchedule(
  world: SharedWorldSnapshot,
): LeagueSeasonSchedule {
  const currentVer = getSharedWorldVersion(world.universeId);
  const cached = SCHEDULE_CACHE.get(world);
  if (cached && cached.seasonYear === world.seasonYear && cached.version === currentVer) {
    return cached.schedule;
  }
  const fixturesByLeague: Record<string, ScheduledMatchFixture[]> = {};
  const standings: Record<string, LeagueTableEntry[]> = {};
  const divisionMeta: LeagueSeasonSchedule["divisionMeta"] = {};

  for (const comp of Object.values(world.competitionsById)) {
    const fids = world.fixtureIdsByLeague[comp.name] || [];
    if (fids.length === 0) continue;
    const fixtures: ScheduledMatchFixture[] = [];
    let maxMd = 0;
    for (const fid of fids) {
      const cf = world.fixturesById[fid];
      if (!cf) continue;
      if (cf.matchday > maxMd) maxMd = cf.matchday;
      fixtures.push({
        id: cf.id,
        league: cf.league,
        country: cf.country,
        region: cf.region,
        divisionLevel: cf.divisionLevel,
        gender: cf.gender,
        isOfficialSchedule: cf.isOfficialSchedule,
        matchday: cf.matchday,
        date: { ...cf.date },
        homeClub: cf.homeClub,
        awayClub: cf.awayClub,
        homeStrength: cf.homeStrength,
        awayStrength: cf.awayStrength,
        played: cf.played,
        attended: cf.attended,
        homeGoals: cf.homeGoals,
        awayGoals: cf.awayGoals,
        homeXG: cf.homeXG,
        awayXG: cf.awayXG,
      });
    }
    fixturesByLeague[comp.name] = fixtures;
    standings[comp.name] = (world.standingsByLeague[comp.name] || []).map((r) => ({
      ...r,
      form: [...r.form],
    }));
    divisionMeta[comp.name] = {
      country: comp.country,
      region: comp.region,
      divisionLevel: comp.divisionLevel,
      gender: comp.gender,
      format: comp.format,
      isOfficialSchedule: comp.isOfficialSchedule,
      calendarYearSeason: comp.calendarYearSeason,
      promotionSpots: comp.promotionSpots,
      playoffSpots: comp.playoffSpots,
      relegationSpots: comp.relegationSpots,
      continentalSpots: comp.continentalSpots,
      totalMatchdays: maxMd,
    };
  }

  const projected: LeagueSeasonSchedule = {
    seasonYear: world.seasonYear,
    seasonLabel: world.seasonLabel,
    fixturesByLeague,
    standings,
    divisionMeta,
    lastSimulatedDate: { ...world.currentDate },
  };
  SCHEDULE_CACHE.set(world, {
    seasonYear: world.seasonYear,
    version: currentVer,
    schedule: projected,
  });
  return projected;
}

/**
 * Strips the redundant 25,000+ fixture `worldSchedule` before persisting saves
 * backed by SharedWorldStore (saves ~8.5 MB per save slot).
 */
export function stripWorldScheduleForPersist<
  T extends { sharedUniverseId?: string; worldSchedule?: LeagueSeasonSchedule },
>(save: T): T {
  if (!save.sharedUniverseId || !save.worldSchedule) return save;
  const copy = { ...save };
  delete copy.worldSchedule;
  return copy;
}

/**
 * Re-attaches the live canonical `worldSchedule` when loading a slimmed save.
 */
export function hydrateScheduleForSave<
  T extends { sharedUniverseId?: string; worldSchedule?: LeagueSeasonSchedule; leagueStandings?: Record<string, LeagueTableEntry[]> },
>(save: T, fallbackYear = 2026): T {
  if (!save.sharedUniverseId) return save;
  if (save.worldSchedule && Object.keys(save.worldSchedule.fixturesByLeague || {}).length > 0) {
    return save;
  }
  const world = getOrInitSharedWorld(fallbackYear, save.sharedUniverseId);
  const schedule = sharedSnapshotToLeagueSchedule(world);
  return {
    ...save,
    worldSchedule: schedule,
    leagueStandings: schedule.standings,
  };
}

function resolveCanonicalMatchForName(
  world: SharedWorldSnapshot,
  id: string,
  name: string,
): CanonicalPlayer | undefined {
  if (world.playersById[id]) return world.playersById[id];
  return findCanonicalPlayerByName(world, name);
}

/**
 * Synchronizes a ScoutCareerSave from the canonical shared world:
 * - Updates clubs, contracts, values, stats, injuries, and standings from canonical state
 * - NEVER breaks Scout Fog-of-War (`save.knowledge` remains intact!)
 * - Detects if a shortlisted / formally recommended player signed elsewhere in Agent Career or AI World
 */
export function syncScoutSaveFromSharedWorld(
  save: ScoutCareerSave,
  options?: { force?: boolean },
): {
  save: ScoutCareerSave;
  externalTransfersNotified: string[];
} {
  const universeId = save.sharedUniverseId || DEFAULT_SHARED_UNIVERSE_ID;
  const world = getOrInitSharedWorld(save.currentDate.year, universeId);
  const currentVer = getSharedWorldVersion(universeId);

  if (!options?.force && LAST_SCOUT_SYNC_VERSION.get(save) === currentVer && save.worldSchedule) {
    return { save, externalTransfersNotified: [] };
  }

  const nextPlayers = { ...save.players };
  const nextClubs = { ...save.clubProfiles };
  const externalTransfersNotified: string[] = [];

  for (const c of Object.values(world.clubsById)) {
    if (c.name === "Free Agent") continue;
    nextClubs[c.name] = canonicalClubToRecruitmentProfile(c);
  }

  // Update existing players & track external moves
  const movedPlayerNewClubs = new Map<string, { newClub: string; oldClub: string }>();

  for (const [pid, wp] of Object.entries(nextPlayers)) {
    const canon = resolveCanonicalMatchForName(world, pid, wp.name);
    if (!canon) continue;
    if (canon.isRetired) {
      delete nextPlayers[pid];
      continue;
    }

    const prevClub = wp.club;
    const canonClub = canon.isFreeAgent ? "Free Agent" : canon.clubName;
    if (normalizeCanonicalNameKey(prevClub) !== normalizeCanonicalNameKey(canonClub)) {
      movedPlayerNewClubs.set(pid, { oldClub: prevClub, newClub: canonClub });
    }

    const adapted = canonicalPlayerToScoutWorldPlayer(canon);
    nextPlayers[pid] = {
      ...wp,
      ...adapted,
      id: wp.id, // preserve save's ID key if legacy ID differed
    };
  }

  // Add newly emerged canonical players (e.g. youth intakes / expanded women's & lower-div coverage) if poolMode isn't strictly GENERATED_WORLD
  if (save.playerPoolMode !== "GENERATED_WORLD") {
    const existingNames = new Set<string>();
    for (const wp of Object.values(nextPlayers)) {
      existingNames.add(normalizeCanonicalNameKey(wp.name));
    }
    for (const canon of Object.values(world.playersById)) {
      if (canon.isRetired) continue;
      if (!nextPlayers[canon.id]) {
        const normName = normalizeCanonicalNameKey(canon.name);
        if (!existingNames.has(normName)) {
          nextPlayers[canon.id] = canonicalPlayerToScoutWorldPlayer(canon);
          existingNames.add(normName);
        }
      }
    }
  }

  // Check shortlisted or formally recommended targets that signed elsewhere in shared world
  const employerNorm = normalizeCanonicalNameKey(save.employment.clubName || "");
  let nextFormal = save.formalRecommendations ? [...save.formalRecommendations] : undefined;
  let nextShortlist = [...save.shortlist];
  const nextInbox = [...save.inbox];

  for (const [pid, move] of movedPlayerNewClubs.entries()) {
    const isEmployerMove = normalizeCanonicalNameKey(move.newClub) === employerNorm;
    if (isEmployerMove) continue;

    // Update pending formal recommendation if still active
    if (nextFormal) {
      nextFormal = nextFormal.map((rec) => {
        if (
          rec.playerId === pid &&
          rec.status !== "SIGNED" &&
          rec.status !== "REJECTED" &&
          rec.status !== "NO_LONGER_AVAILABLE"
        ) {
          externalTransfersNotified.push(`${rec.playerName} (${move.newClub})`);
          const note = `Signed for ${move.newClub} before ${save.employment.clubName} finalized an approach (moved from ${move.oldClub}).`;
          return {
            ...rec,
            status: "NO_LONGER_AVAILABLE" as const,
            lastUpdated: { ...save.currentDate },
            statusHistory: [
              { date: { ...save.currentDate }, status: "NO_LONGER_AVAILABLE" as const, note },
              ...rec.statusHistory,
            ],
          };
        }
        return rec;
      });
    }

    const slIdx = nextShortlist.findIndex((s) => s.playerId === pid);
    if (slIdx >= 0 && !externalTransfersNotified.some((m) => m.includes(nextPlayers[pid]?.name || ""))) {
      externalTransfersNotified.push(`${nextPlayers[pid]?.name || pid} (${move.newClub})`);
    }
    if (slIdx >= 0) {
      nextShortlist[slIdx] = {
        ...nextShortlist[slIdx],
        note: `${nextShortlist[slIdx].note ? nextShortlist[slIdx].note + " · " : ""}Moved to ${move.newClub} (${world.currentDate.month}/${world.currentDate.year})`,
      };
    }
  }

  if (externalTransfersNotified.length > 0) {
    nextInbox.unshift({
      id: `sw_ext_${Date.now()}_${externalTransfersNotified.length}`,
      date: { ...save.currentDate },
      fromName: "Global Transfer Market Desk",
      fromRole: "Recruitment Intelligence",
      category: "TRANSFER_RESULT",
      subject: `Watchlist Transfer Alert: ${externalTransfersNotified[0]}`,
      body: `Confirmed in the global market: ${externalTransfersNotified.join(", ")} completed a move. Target club availability and contract status have been updated across your shortlist.`,
      read: false,
      actioned: false,
    });
  }

  const recentWorldTransfers: WorldTransferRecord[] = world.transferLedger.slice(0, 60).map((t) => ({
    id: t.id,
    date: { ...t.date },
    playerId: t.playerId,
    playerName: t.playerName,
    position: t.position,
    age: t.age,
    fromClub: t.fromClubName,
    toClub: t.toClubName,
    toLeague: t.toLeague,
    fee: t.feeM,
    reason: t.reason,
  }));

  const schedule = sharedSnapshotToLeagueSchedule(world);

  const syncedSave: ScoutCareerSave = {
    ...save,
    sharedUniverseId: universeId,
    players: nextPlayers,
    clubProfiles: nextClubs,
    worldSchedule: schedule,
    leagueStandings: schedule.standings,
    recentWorldTransfers,
    formalRecommendations: nextFormal,
    shortlist: nextShortlist,
    inbox: nextInbox.slice(0, 80),
  };
  LAST_SCOUT_SYNC_VERSION.set(syncedSave, currentVer);

  return {
    save: syncedSave,
    externalTransfersNotified,
  };
}

/**
 * Synchronizes an AgentCareerSave from the canonical shared world:
 * - Updates agency clients' clubs, contracts, values, wages, form, stats
 * - Syncs canonical worldSchedule, standings, and transfer feed
 */
export function syncAgentSaveFromSharedWorld(
  save: AgentCareerSave,
  options?: { deferPersist?: boolean; skipScheduleRebuild?: boolean },
): AgentCareerSave {
  const universeId = save.sharedUniverseId || DEFAULT_SHARED_UNIVERSE_ID;
  const world = getOrInitSharedWorld(save.currentYear, universeId);

  const nextClients = save.clients.map((client) => {
    const canon = resolveCanonicalMatchForName(world, client.id, client.name);
    if (!canon) return client;

    // Ensure canonical representation marks player as AGENT client
    if (canon.representationStatus !== "PLAYER_AGENCY") {
      canon.representationStatus = "PLAYER_AGENCY";
      canon.currentAgencyName = save.agent.agencyName;
      canon.agencyContractYearsLeft = client.representationAgreement?.durationYears || 3;
    }

    const updatedClub = canon.isFreeAgent ? "Free Agent" : canon.clubName;
    const syncedForm: "hot" | "good" | "neutral" | "poor" =
      canon.form >= 7.35
        ? "hot"
        : canon.form >= 6.85
          ? "good"
          : canon.form < 6.3
            ? "poor"
            : "neutral";

    return {
      ...client,
      club: {
        ...client.club,
        name: updatedClub,
        league: canon.league,
      },
      contract: {
        ...client.contract,
        wage: canon.weeklyWageK,
        yearsLeft: canon.contractYearsLeft,
      },
      salary: canon.weeklyWageK,
      ovr: canon.ovr,
      potential: canon.potential,
      age: canon.age,
      marketValue: canon.marketValueM,
      form: syncedForm,
    };
  });

  const schedule =
    options?.skipScheduleRebuild &&
    save.worldSchedule &&
    save.worldSchedule.seasonYear === world.seasonYear &&
    Object.keys(save.worldSchedule.fixturesByLeague || {}).length > 0
      ? save.worldSchedule
      : sharedSnapshotToLeagueSchedule(world);
  const worldFeed = world.transferLedger.slice(0, 40).map((t) => ({
    id: t.id,
    date: t.dateLabel,
    playerName: t.playerName,
    position: t.position,
    fromClub: t.fromClubName,
    toClub: t.toClubName,
    toLeague: t.toLeague,
    fee: t.feeM,
    type: (t.dealType === "RENEWAL" ? "PERMANENT" : t.dealType) as "PERMANENT" | "FREE" | "LOAN" | "LOAN_TO_BUY",
    headline: `${t.playerName} (${t.position}) joined ${t.toClubName} from ${t.fromClubName}${t.feeM > 0 ? ` for €${t.feeM.toFixed(1)}M` : " on a free"}`,
  }));

  if (!options?.deferPersist) {
    saveSharedWorld(world);
  }

  return {
    ...save,
    sharedUniverseId: universeId,
    clients: nextClients,
    worldSchedule: schedule,
    leagueStandings: schedule.standings,
    worldTransferFeed: worldFeed.length > 0 ? worldFeed : save.worldTransferFeed,
  };
}

export function getCanonicalClubsMap(universeId = DEFAULT_SHARED_UNIVERSE_ID): Record<string, CanonicalClub> {
  return getOrInitSharedWorld(2026, universeId).clubsById;
}
