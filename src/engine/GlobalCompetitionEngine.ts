import type {
  CanonicalClub,
  CanonicalCompetition,
  CanonicalFixture,
  CanonicalPlayer,
  ClubSeasonHistoryRecord,
  SharedWorldSnapshot,
  WorldEvolutionDigest,
  WorldGenderScope,
} from "../types/globalDatabase";
import type { LeagueTableEntry, ScoutDate } from "../types/scoutCareer";
import { canClubPromote, isYouthLeagueName } from "../utils/clubUtils";
import {
  getCanonicalClubSquad,
  hashCanonicalSeed,
  makeCanonicalCompetitionId,
  normalizeCanonicalNameKey,
  recomputeWorldCoverageStats,
} from "./GlobalDatabaseEngine";
import {
  addCalendarDays,
  canonicalizeScheduleLeague,
  compareScoutDates,
  sortLeagueStandings,
} from "./LeagueScheduleEngine";
import {
  buildSyntheticSquadLineup,
  simulateUnifiedTacticalMatch,
  type UnifiedSquadMember,
} from "./UnifiedMatchEngine";

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function seededUnit(seed: string): number {
  return (hashCanonicalSeed(seed) % 100000) / 100000;
}

function poissonGoals(expected: number, seed: string): number {
  const u = seededUnit(seed);
  const e = Math.exp(-expected);
  let p = e;
  let cum = p;
  for (let g = 0; g <= 6; g++) {
    if (u < cum) return g;
    p = (p * expected) / (g + 1);
    cum += p;
  }
  return 6;
}

function snapToWeekend(d: ScoutDate, preferSunday = false): ScoutDate {
  const dow = new Date(Date.UTC(d.year, d.month - 1, d.day)).getUTCDay();
  const targetDow = preferSunday ? 0 : 6;
  const diff = (targetDow - dow + 7) % 7;
  const signedDiff = diff > 3 ? diff - 7 : diff;
  return addCalendarDays(d, signedDiff);
}

function getCompetitionRoundDate(
  seasonYear: number,
  matchdayIdx: number,
  totalMatchdays: number,
  calendarYearSeason: boolean,
  divisionLevel: number,
  leagueHash: number,
): ScoutDate {
  const startDate: ScoutDate = calendarYearSeason
    ? { year: seasonYear, month: 3, day: 1 }
    : { year: seasonYear, month: 8, day: divisionLevel >= 3 ? 9 : 15 };
  const seasonSpanDays = calendarYearSeason ? 270 : 276;
  const spacing = totalMatchdays > 1 ? seasonSpanDays / (totalMatchdays - 1) : 7;
  const rawOffset = Math.round(matchdayIdx * spacing);
  const rawDate = addCalendarDays(startDate, rawOffset);

  if (totalMatchdays >= 36 && (matchdayIdx === 14 || matchdayIdx === 20 || matchdayIdx === 28)) {
    return rawDate;
  }
  const preferSunday = (matchdayIdx + leagueHash) % 3 === 0;
  return snapToWeekend(rawDate, preferSunday);
}

function generateDoubleRoundRobinIds(
  clubIds: string[],
  seasonSeed: string,
): Array<Array<{ homeId: string; awayId: string }>> {
  const teams = [...clubIds].sort(
    (a, b) => hashCanonicalSeed(`${seasonSeed}_${a}`) - hashCanonicalSeed(`${seasonSeed}_${b}`),
  );
  const BYE = "__BYE__";
  if (teams.length % 2 === 1) teams.push(BYE);

  const n = teams.length;
  const half = n / 2;
  const firstHalf: Array<Array<{ homeId: string; awayId: string }>> = [];
  const rotating = teams.slice(1);

  for (let round = 0; round < n - 1; round++) {
    const line = [teams[0], ...rotating];
    const matches: Array<{ homeId: string; awayId: string }> = [];
    for (let i = 0; i < half; i++) {
      const t1 = line[i];
      const t2 = line[n - 1 - i];
      if (t1 === BYE || t2 === BYE) continue;
      const flip = (round + i) % 2 === 1;
      matches.push(flip ? { homeId: t2, awayId: t1 } : { homeId: t1, awayId: t2 });
    }
    firstHalf.push(matches);
    const last = rotating.pop()!;
    rotating.unshift(last);
  }

  const secondHalf = firstHalf.map((round) =>
    round.map((m) => ({ homeId: m.awayId, awayId: m.homeId })),
  );
  return [...firstHalf, ...secondHalf];
}

export function canonicalPlayerToUnifiedMember(
  p: CanonicalPlayer,
  isFeatured = false,
): UnifiedSquadMember {
  const a = p.attributes;
  return {
    id: p.id,
    name: p.name,
    position: p.position,
    age: p.age,
    nationality: p.nationality,
    ovr: p.ovr,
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
      p.position === "GK"
        ? clamp(Math.round((a.positioning + a.agility + a.composure) / 3 + 6), 46, 96)
        : 28,
    form: p.form || p.avgMatchRating || 6.8,
    bigMatch: p.hiddenBigMatch || 68,
    isFeatured,
  };
}

function applyResultToStandingsTable(
  table: LeagueTableEntry[],
  leagueName: string,
  homeClub: string,
  awayClub: string,
  homeGoals: number,
  awayGoals: number,
  options?: {
    deferSort?: boolean;
    rowMap?: Map<string, LeagueTableEntry>;
  },
): LeagueTableEntry[] {
  const hRes: "W" | "D" | "L" = homeGoals > awayGoals ? "W" : homeGoals === awayGoals ? "D" : "L";
  const aRes: "W" | "D" | "L" = awayGoals > homeGoals ? "W" : homeGoals === awayGoals ? "D" : "L";
  const homeKey = normalizeCanonicalNameKey(homeClub);
  const awayKey = normalizeCanonicalNameKey(awayClub);

  if (options?.rowMap) {
    let hRow = options.rowMap.get(homeKey);
    if (hRow) {
      hRow.played += 1;
      if (hRes === "W") {
        hRow.won += 1;
        hRow.points += 3;
      } else if (hRes === "D") {
        hRow.drawn += 1;
        hRow.points += 1;
      } else {
        hRow.lost += 1;
      }
      hRow.goalsFor += homeGoals;
      hRow.goalsAgainst += awayGoals;
      hRow.form = [hRes, ...hRow.form].slice(0, 5);
    } else {
      hRow = {
        clubName: homeClub,
        league: leagueName,
        played: 1,
        won: hRes === "W" ? 1 : 0,
        drawn: hRes === "D" ? 1 : 0,
        lost: hRes === "L" ? 1 : 0,
        goalsFor: homeGoals,
        goalsAgainst: awayGoals,
        points: hRes === "W" ? 3 : hRes === "D" ? 1 : 0,
        form: [hRes],
      };
      table.push(hRow);
      options.rowMap.set(homeKey, hRow);
    }

    let aRow = options.rowMap.get(awayKey);
    if (aRow) {
      aRow.played += 1;
      if (aRes === "W") {
        aRow.won += 1;
        aRow.points += 3;
      } else if (aRes === "D") {
        aRow.drawn += 1;
        aRow.points += 1;
      } else {
        aRow.lost += 1;
      }
      aRow.goalsFor += awayGoals;
      aRow.goalsAgainst += homeGoals;
      aRow.form = [aRes, ...aRow.form].slice(0, 5);
    } else {
      aRow = {
        clubName: awayClub,
        league: leagueName,
        played: 1,
        won: aRes === "W" ? 1 : 0,
        drawn: aRes === "D" ? 1 : 0,
        lost: aRes === "L" ? 1 : 0,
        goalsFor: awayGoals,
        goalsAgainst: homeGoals,
        points: aRes === "W" ? 3 : aRes === "D" ? 1 : 0,
        form: [aRes],
      };
      table.push(aRow);
      options.rowMap.set(awayKey, aRow);
    }

    return options.deferSort ? table : sortLeagueStandings(table);
  }

  let foundHome = false;
  let foundAway = false;

  const updated = table.map((row) => {
    const key = normalizeCanonicalNameKey(row.clubName);
    if (key === homeKey) {
      foundHome = true;
      return {
        ...row,
        played: row.played + 1,
        won: row.won + (hRes === "W" ? 1 : 0),
        drawn: row.drawn + (hRes === "D" ? 1 : 0),
        lost: row.lost + (hRes === "L" ? 1 : 0),
        goalsFor: row.goalsFor + homeGoals,
        goalsAgainst: row.goalsAgainst + awayGoals,
        points: row.points + (hRes === "W" ? 3 : hRes === "D" ? 1 : 0),
        form: [hRes, ...row.form].slice(0, 5),
      };
    }
    if (key === awayKey) {
      foundAway = true;
      return {
        ...row,
        played: row.played + 1,
        won: row.won + (aRes === "W" ? 1 : 0),
        drawn: row.drawn + (aRes === "D" ? 1 : 0),
        lost: row.lost + (aRes === "L" ? 1 : 0),
        goalsFor: row.goalsFor + awayGoals,
        goalsAgainst: row.goalsAgainst + homeGoals,
        points: row.points + (aRes === "W" ? 3 : aRes === "D" ? 1 : 0),
        form: [aRes, ...row.form].slice(0, 5),
      };
    }
    return row;
  });

  if (!foundHome) {
    updated.push({
      clubName: homeClub,
      league: leagueName,
      played: 1,
      won: hRes === "W" ? 1 : 0,
      drawn: hRes === "D" ? 1 : 0,
      lost: hRes === "L" ? 1 : 0,
      goalsFor: homeGoals,
      goalsAgainst: awayGoals,
      points: hRes === "W" ? 3 : hRes === "D" ? 1 : 0,
      form: [hRes],
    });
  }
  if (!foundAway) {
    updated.push({
      clubName: awayClub,
      league: leagueName,
      played: 1,
      won: aRes === "W" ? 1 : 0,
      drawn: aRes === "D" ? 1 : 0,
      lost: aRes === "L" ? 1 : 0,
      goalsFor: awayGoals,
      goalsAgainst: homeGoals,
      points: aRes === "W" ? 3 : aRes === "D" ? 1 : 0,
      form: [aRes],
    });
  }

  return options?.deferSort ? updated : sortLeagueStandings(updated);
}

/**
 * Generates full season schedules and initial tables for every competition
 * in the canonical world snapshot. Never marks generated schedules as verified real fixtures.
 */
const scheduledSeasonByWorld = new WeakMap<SharedWorldSnapshot, number>();

export function ensureCanonicalCompetitionsScheduled(
  world: SharedWorldSnapshot,
  seasonYear = world.seasonYear,
  forceRebuild = false,
): void {
  if (!forceRebuild && scheduledSeasonByWorld.get(world) === seasonYear) {
    return;
  }
  const dateLabel = `${world.currentDate.year}-${String(world.currentDate.month).padStart(2, "0")}-${String(world.currentDate.day).padStart(2, "0")}`;

  for (const comp of Object.values(world.competitionsById)) {
    const existingIds = world.fixtureIdsByLeague[comp.name] || [];
    const hasSeasonFixtures =
      !forceRebuild &&
      existingIds.some((fid) => world.fixturesById[fid]?.seasonYear === seasonYear);
    if (hasSeasonFixtures) continue;

    // Collect valid clubs belonging to this competition + gender
    const validClubs = comp.clubIds
      .map((cid) => world.clubsById[cid])
      .filter(
        (c): c is CanonicalClub =>
          Boolean(c && c.name !== "Free Agent" && c.gender === comp.gender),
      );

    // Also include any club assigned to this competition name + gender not yet in clubIds
    for (const c of Object.values(world.clubsById)) {
      if (
        c.name !== "Free Agent" &&
        c.gender === comp.gender &&
        normalizeCanonicalNameKey(canonicalizeScheduleLeague(c.league)) ===
          normalizeCanonicalNameKey(canonicalizeScheduleLeague(comp.name)) &&
        !validClubs.some((vc) => vc.id === c.id)
      ) {
        validClubs.push(c);
        if (!comp.clubIds.includes(c.id)) comp.clubIds.push(c.id);
      }
    }

    if (validClubs.length < 2) continue;

    const leagueClubs = validClubs.slice(0, 24);
    const rounds = generateDoubleRoundRobinIds(
      leagueClubs.map((c) => c.id),
      `${comp.id}_${seasonYear}`,
    );
    const leagueHash = hashCanonicalSeed(comp.name) % 7;
    const fixtureIds: string[] = [];

    rounds.forEach((roundPairs, rIdx) => {
      const mdDate = getCompetitionRoundDate(
        seasonYear,
        rIdx,
        rounds.length,
        comp.calendarYearSeason,
        comp.divisionLevel,
        leagueHash,
      );

      roundPairs.forEach((pair, mIdx) => {
        const home = world.clubsById[pair.homeId];
        const away = world.clubsById[pair.awayId];
        if (!home || !away) return;

        const matchDate =
          !comp.calendarYearSeason && mIdx % 4 === 0 && rIdx % 2 === 0
            ? snapToWeekend(mdDate, true)
            : mdDate;

        const fid = `cfix_${seasonYear}_${hashCanonicalSeed(comp.id).toString(36)}_md${rIdx + 1}_${mIdx}`;
        const fixture: CanonicalFixture = {
          id: fid,
          competitionId: comp.id,
          league: comp.name,
          country: comp.country,
          region: comp.region,
          divisionLevel: comp.divisionLevel,
          gender: comp.gender,
          seasonYear,
          matchday: rIdx + 1,
          date: matchDate,
          isOfficialSchedule: false,
          homeClubId: home.id,
          awayClubId: away.id,
          homeClub: home.name,
          awayClub: away.name,
          homeStrength: clamp(home.avgSquadOvr ? Math.round((home.reputation + home.avgSquadOvr) / 2) : home.reputation, 42, 95),
          awayStrength: clamp(away.avgSquadOvr ? Math.round((away.reputation + away.avgSquadOvr) / 2) : away.reputation, 42, 95),
          played: false,
          attended: false,
          provenance: {
            source: "Generated Season Schedule",
            lastVerifiedDate: dateLabel,
            completenessPct: 100,
            verificationStatus: "SIMULATED",
            notes: "Simulated competition calendar — not an official real-world 2026 fixture list.",
          },
        };
        world.fixturesById[fid] = fixture;
        fixtureIds.push(fid);
      });
    });

    world.fixtureIdsByLeague[comp.name] = fixtureIds;
    world.standingsByLeague[comp.name] = sortLeagueStandings(
      leagueClubs.map((c) => ({
        clubName: c.name,
        league: comp.name,
        played: 0,
        won: 0,
        drawn: 0,
        lost: 0,
        goalsFor: 0,
        goalsAgainst: 0,
        points: 0,
        form: [],
      })),
    );
  }

  scheduledSeasonByWorld.set(world, seasonYear);
  world.stats = recomputeWorldCoverageStats(world);
}

function recordPlayerMatchPerformance(
  p: CanonicalPlayer,
  args: {
    rating: number;
    goals: number;
    assists: number;
    cleanSheet: boolean;
    minutes: number;
    xg: number;
    xa: number;
    shots: number;
    keyPasses: number;
    tackles: number;
    interceptions: number;
    dribbles: number;
    passAccuracy: number;
    duelsWonPct: number;
    opponent: string;
    competition: string;
    date: ScoutDate;
    resultScore: string;
    recordRecentLog?: boolean;
  },
): void {
  const prevApps = p.seasonApps;
  p.seasonApps += 1;
  p.seasonGoals += args.goals;
  p.seasonAssists += args.assists;
  if (args.cleanSheet) p.seasonCleanSheets += 1;
  p.seasonMinutes += args.minutes;
  p.seasonXG = Number((p.seasonXG + args.xg).toFixed(2));
  p.seasonXA = Number((p.seasonXA + args.xa).toFixed(2));
  p.seasonShots += args.shots;
  p.seasonKeyPasses += args.keyPasses;
  p.seasonTackles += args.tackles;
  p.seasonInterceptions += args.interceptions;
  p.seasonDribbles += args.dribbles;
  p.seasonPassAccuracy =
    prevApps === 0
      ? args.passAccuracy
      : Math.round((p.seasonPassAccuracy * prevApps + args.passAccuracy) / (prevApps + 1));
  p.seasonDuelsWonPct =
    prevApps === 0
      ? args.duelsWonPct
      : Math.round((p.seasonDuelsWonPct * prevApps + args.duelsWonPct) / (prevApps + 1));
  p.avgMatchRating = Number(
    ((p.avgMatchRating * prevApps + args.rating) / (prevApps + 1)).toFixed(2),
  );
  p.form = Number((p.form * 0.65 + args.rating * 0.35).toFixed(2));

  p.careerAppearances += 1;
  p.careerGoals += args.goals;
  p.careerAssists += args.assists;

  if (args.recordRecentLog || p.representationStatus === "PLAYER_AGENCY") {
    p.recentMatchLog = [
      {
        dateLabel: `${args.date.year}-${String(args.date.month).padStart(2, "0")}-${String(args.date.day).padStart(2, "0")}`,
        opponent: args.opponent,
        competition: args.competition,
        score: args.resultScore,
        minutes: args.minutes,
        goals: args.goals,
        assists: args.assists,
        xg: Number(args.xg.toFixed(2)),
        xa: Number(args.xa.toFixed(2)),
        keyPasses: args.keyPasses,
        tackles: args.tackles + args.interceptions,
        dribbles: args.dribbles,
        saves: 0,
        passAccuracy: Math.round(args.passAccuracy),
        rating: Number(args.rating.toFixed(1)),
      },
      ...p.recentMatchLog,
    ].slice(0, 3);
  }
}

/**
 * Single authoritative match simulation powered by UnifiedMatchEngine.
 * Idempotent: if the fixture already has `played === true`, returns the exact recorded fixture
 * without ever re-simulating or double-counting standings/player statistics.
 */
export function simulateAuthoritativeFixture(
  world: SharedWorldSnapshot,
  fixtureId: string,
  options?: {
    attended?: boolean;
    focusPlayerIds?: string[];
    deferSort?: boolean;
    standingsRowMap?: Map<string, LeagueTableEntry>;
  },
): CanonicalFixture | undefined {
  const fixture = world.fixturesById[fixtureId];
  if (!fixture) return undefined;

  if (fixture.played) {
    if (options?.attended && !fixture.attended) {
      fixture.attended = true;
    }
    return fixture;
  }

  const homeClub = world.clubsById[fixture.homeClubId];
  const awayClub = world.clubsById[fixture.awayClubId];

  const homePool = getCanonicalClubSquad(world, fixture.homeClubId)
    .filter((p) => !p.injuryStatus.injured)
    .slice(0, 18);
  const awayPool = getCanonicalClubSquad(world, fixture.awayClubId)
    .filter((p) => !p.injuryStatus.injured)
    .slice(0, 18);

  const focusSet = new Set(options?.focusPlayerIds || []);
  const homeMembers = homePool.map((p) =>
    canonicalPlayerToUnifiedMember(p, focusSet.has(p.id)),
  );
  const awayMembers = awayPool.map((p) =>
    canonicalPlayerToUnifiedMember(p, focusSet.has(p.id)),
  );

  const homeLineupBuilt = buildSyntheticSquadLineup(
    fixture.homeClub,
    fixture.homeStrength,
    homeClub?.formation || "4-3-3",
    `${fixture.id}_home`,
    homeMembers,
    homeClub?.country || fixture.country,
  );
  const awayLineupBuilt = buildSyntheticSquadLineup(
    fixture.awayClub,
    fixture.awayStrength,
    awayClub?.formation || "4-3-3",
    `${fixture.id}_away`,
    awayMembers,
    awayClub?.country || fixture.country,
  );

  const sim = simulateUnifiedTacticalMatch({
    seedKey: fixture.id,
    homeClubName: fixture.homeClub,
    awayClubName: fixture.awayClub,
    competitionName: fixture.league,
    homeFormation: homeClub?.formation || "4-3-3",
    awayFormation: awayClub?.formation || "4-3-3",
    homeStyle: homeClub?.tacticalIdentity || "Balanced Pragmatic",
    awayStyle: awayClub?.tacticalIdentity || "Balanced Pragmatic",
    homeStrength: fixture.homeStrength,
    awayStrength: fixture.awayStrength,
    homeStarters: homeLineupBuilt.starters,
    awayStarters: awayLineupBuilt.starters,
    homeBench: homeLineupBuilt.bench,
    awayBench: awayLineupBuilt.bench,
    isBigMatch: fixture.divisionLevel === 1,
    focusPlayerIds: options?.focusPlayerIds || [],
  });

  const motmLine = [...sim.homeLineup, ...sim.awayLineup].find(
    (l) => l.playerId === sim.manOfTheMatchId,
  );

  const keepDetailedFixture =
    Boolean(options?.attended) || (options?.focusPlayerIds?.length || 0) > 0;

  fixture.played = true;
  fixture.attended = Boolean(options?.attended);
  fixture.homeGoals = sim.homeGoals;
  fixture.awayGoals = sim.awayGoals;
  fixture.homeXG = sim.homeXG;
  fixture.awayXG = sim.awayXG;
  fixture.homePossession = sim.homePossession;
  fixture.awayPossession = sim.awayPossession;
  fixture.homeShots = sim.homeShots;
  fixture.awayShots = sim.awayShots;
  fixture.homeShotsOnTarget = sim.homeShotsOnTarget;
  fixture.awayShotsOnTarget = sim.awayShotsOnTarget;
  fixture.manOfTheMatchName = motmLine?.name;
  fixture.simulationEngine = "UNIFIED_MATCH_ENGINE";
  if (keepDetailedFixture) {
    fixture.homeLineup = sim.homeLineup;
    fixture.awayLineup = sim.awayLineup;
    fixture.events = sim.events;
    fixture.tacticalObservations = sim.tacticalObservations;
  }

  const scoreStr = `${sim.homeGoals}-${sim.awayGoals}`;
  const reverseScoreStr = `${sim.awayGoals}-${sim.homeGoals}`;

  for (const lp of sim.homeLineup) {
    const canonP = world.playersById[lp.playerId];
    if (!canonP || lp.minutesPlayed <= 0) continue;
    recordPlayerMatchPerformance(canonP, {
      rating: lp.rating,
      goals: lp.goals,
      assists: lp.assists,
      cleanSheet: sim.awayGoals === 0 && ["GK", "CB", "LB", "RB", "LWB", "RWB", "CDM"].includes(canonP.position),
      minutes: lp.minutesPlayed,
      xg: lp.xg ?? lp.goals * 0.42,
      xa: lp.xa ?? lp.assists * 0.34,
      shots: lp.shots ?? lp.goals,
      keyPasses: lp.keyPasses ?? lp.assists,
      tackles: lp.tackles ?? 1,
      interceptions: lp.interceptions ?? 1,
      dribbles: lp.dribbles ?? 1,
      passAccuracy: lp.passAccuracy ?? 78,
      duelsWonPct: 54,
      opponent: fixture.awayClub,
      competition: fixture.league,
      date: fixture.date,
      resultScore: scoreStr,
      recordRecentLog: Boolean(options?.attended) || focusSet.has(lp.playerId),
    });
  }

  for (const lp of sim.awayLineup) {
    const canonP = world.playersById[lp.playerId];
    if (!canonP || lp.minutesPlayed <= 0) continue;
    recordPlayerMatchPerformance(canonP, {
      rating: lp.rating,
      goals: lp.goals,
      assists: lp.assists,
      cleanSheet: sim.homeGoals === 0 && ["GK", "CB", "LB", "RB", "LWB", "RWB", "CDM"].includes(canonP.position),
      minutes: lp.minutesPlayed,
      xg: lp.xg ?? lp.goals * 0.42,
      xa: lp.xa ?? lp.assists * 0.34,
      shots: lp.shots ?? lp.goals,
      keyPasses: lp.keyPasses ?? lp.assists,
      tackles: lp.tackles ?? 1,
      interceptions: lp.interceptions ?? 1,
      dribbles: lp.dribbles ?? 1,
      passAccuracy: lp.passAccuracy ?? 76,
      duelsWonPct: 51,
      opponent: fixture.homeClub,
      competition: fixture.league,
      date: fixture.date,
      resultScore: reverseScoreStr,
      recordRecentLog: Boolean(options?.attended) || focusSet.has(lp.playerId),
    });
  }

  world.standingsByLeague[fixture.league] = applyResultToStandingsTable(
    world.standingsByLeague[fixture.league] || [],
    fixture.league,
    fixture.homeClub,
    fixture.awayClub,
    sim.homeGoals,
    sim.awayGoals,
    { deferSort: options?.deferSort, rowMap: options?.standingsRowMap },
  );

  return fixture;
}

function fastSimulateBackgroundFixture(
  world: SharedWorldSnapshot,
  fixture: CanonicalFixture,
  formBoostMap: Map<string, number>,
  options?: {
    deferSort?: boolean;
    standingsRowMap?: Map<string, LeagueTableEntry>;
  },
): CanonicalFixture {
  if (fixture.played) return fixture;

  const hForm = formBoostMap.get(fixture.homeClub) || 0;
  const aForm = formBoostMap.get(fixture.awayClub) || 0;
  const delta = fixture.homeStrength + 2.5 + hForm - (fixture.awayStrength + aForm);
  const divVariance = fixture.divisionLevel >= 4 ? 0.14 : 0.08;
  const hNoise = (seededUnit(`${fixture.id}_hn`) - 0.5) * divVariance * 2;
  const aNoise = (seededUnit(`${fixture.id}_an`) - 0.5) * divVariance * 2;

  const homeXG = Number(clamp(1.36 + delta * 0.048 + hNoise, 0.28, 3.35).toFixed(2));
  const awayXG = Number(clamp(1.08 - delta * 0.044 + aNoise, 0.22, 2.95).toFixed(2));
  const homeGoals = poissonGoals(homeXG, `${fixture.id}_hg`);
  const awayGoals = poissonGoals(awayXG, `${fixture.id}_ag`);

  fixture.played = true;
  fixture.homeGoals = homeGoals;
  fixture.awayGoals = awayGoals;
  fixture.homeXG = homeXG;
  fixture.awayXG = awayXG;
  fixture.simulationEngine = "POISSON_FAST_SIM";

  const creditSquad = (
    clubId: string,
    opponentName: string,
    goalsFor: number,
    goalsAgainst: number,
    resultStr: string,
  ) => {
    const club = world.clubsById[clubId];
    const squad: CanonicalPlayer[] = [];
    if (club) {
      for (const pid of club.squadPlayerIds) {
        const pl = world.playersById[pid];
        if (pl && !pl.isRetired && !pl.injuryStatus.injured) {
          squad.push(pl);
          if (squad.length >= 11) break;
        }
      }
    } else {
      for (const pl of getCanonicalClubSquad(world, clubId)) {
        if (!pl.injuryStatus.injured) {
          squad.push(pl);
          if (squad.length >= 11) break;
        }
      }
    }
    if (squad.length === 0) return;

    const attackers = squad.filter((p) => ["ST", "CF", "LW", "RW", "CAM"].includes(p.position));
    const creators = squad.filter((p) => ["CAM", "CM", "LW", "RW", "LB", "RB"].includes(p.position));

    const goalMap = new Map<string, number>();
    const assistMap = new Map<string, number>();
    for (let g = 0; g < goalsFor; g++) {
      const pool = attackers.length > 0 ? attackers : squad;
      const scorer = pool[hashCanonicalSeed(`${fixture.id}_gs_${g}_${clubId}`) % pool.length];
      goalMap.set(scorer.id, (goalMap.get(scorer.id) || 0) + 1);
      if (seededUnit(`${fixture.id}_as_roll_${g}`) < 0.72) {
        const cPool = (creators.length > 0 ? creators : squad).filter((c) => c.id !== scorer.id);
        if (cPool.length > 0) {
          const assister = cPool[hashCanonicalSeed(`${fixture.id}_as_${g}_${clubId}`) % cPool.length];
          assistMap.set(assister.id, (assistMap.get(assister.id) || 0) + 1);
        }
      }
    }

    const won = goalsFor > goalsAgainst;
    const drew = goalsFor === goalsAgainst;
    for (const p of squad) {
      const g = goalMap.get(p.id) || 0;
      const a = assistMap.get(p.id) || 0;
      const base = won ? 7.05 : drew ? 6.65 : 6.2;
      const rating = clamp(base + g * 0.75 + a * 0.45 + (seededUnit(`${fixture.id}_${p.id}`) - 0.5) * 0.7, 5.1, 9.6);
      recordPlayerMatchPerformance(p, {
        rating,
        goals: g,
        assists: a,
        cleanSheet: goalsAgainst === 0 && ["GK", "CB", "LB", "RB", "CDM"].includes(p.position),
        minutes: 84,
        xg: g * 0.41,
        xa: a * 0.31,
        shots: g + (["ST", "LW", "RW"].includes(p.position) ? 1 : 0),
        keyPasses: a + (["CAM", "CM"].includes(p.position) ? 1 : 0),
        tackles: ["CB", "LB", "RB", "CDM", "CM"].includes(p.position) ? 2 : 0,
        interceptions: ["CB", "CDM"].includes(p.position) ? 1 : 0,
        dribbles: ["LW", "RW", "CAM"].includes(p.position) ? 2 : 0,
        passAccuracy: 77,
        duelsWonPct: 52,
        opponent: opponentName,
        competition: fixture.league,
        date: fixture.date,
        resultScore: resultStr,
      });
    }
  };

  creditSquad(fixture.homeClubId, fixture.awayClub, homeGoals, awayGoals, `${homeGoals}-${awayGoals}`);
  creditSquad(fixture.awayClubId, fixture.homeClub, awayGoals, homeGoals, `${awayGoals}-${homeGoals}`);

  world.standingsByLeague[fixture.league] = applyResultToStandingsTable(
    world.standingsByLeague[fixture.league] || [],
    fixture.league,
    fixture.homeClub,
    fixture.awayClub,
    homeGoals,
    awayGoals,
    { deferSort: options?.deferSort, rowMap: options?.standingsRowMap },
  );

  return fixture;
}

/**
 * Advances every league in the shared canonical world up to `targetDate`.
 * Priority leagues & any fixture containing a focus player use full `UnifiedMatchEngine`.
 * Background leagues use fast authoritative Poisson simulation so zero leagues freeze.
 */
export function advanceWorldCompetitionsToDate(
  world: SharedWorldSnapshot,
  targetDate: ScoutDate,
  priorityLeagues: Set<string> = new Set(),
  focusPlayerIds: string[] = [],
  options?: { deferStats?: boolean },
): CanonicalFixture[] {
  ensureCanonicalCompetitionsScheduled(world, world.seasonYear);
  const focusSet = new Set(focusPlayerIds);
  const focusClubIds = new Set<string>();
  for (const pid of focusPlayerIds) {
    const p = world.playersById[pid];
    if (p && !p.isFreeAgent) focusClubIds.add(p.clubId);
  }

  const newlyPlayed: CanonicalFixture[] = [];
  const normalizedPriority = new Set(
    Array.from(priorityLeagues).map((l) => canonicalizeScheduleLeague(l).toLowerCase()),
  );
  const dirtyLeagues = new Set<string>();

  let unifiedCountThisTick = 0;
  const MAX_UNIFIED_PER_TICK = 6;

  for (const [league, fids] of Object.entries(world.fixtureIdsByLeague)) {
    let leagueHasDueFixture = false;
    for (let i = 0; i < fids.length; i++) {
      const candidate = world.fixturesById[fids[i]];
      if (candidate && !candidate.played && compareScoutDates(candidate.date, targetDate) <= 0) {
        leagueHasDueFixture = true;
        break;
      }
    }
    if (!leagueHasDueFixture) continue;

    const table = (world.standingsByLeague[league] || []).map((row) => ({
      ...row,
      form: [...row.form],
    }));
    world.standingsByLeague[league] = table;

    const standingsRowMap = new Map<string, LeagueTableEntry>();
    const formBoostMap = new Map<string, number>();
    for (const row of table) {
      standingsRowMap.set(normalizeCanonicalNameKey(row.clubName), row);
      const formPts = row.form.reduce((s, r) => s + (r === "W" ? 1 : r === "L" ? -1 : 0), 0);
      formBoostMap.set(row.clubName, formPts * 0.45);
    }

    const isPriorityLeague = normalizedPriority.has(canonicalizeScheduleLeague(league).toLowerCase());

    for (const fid of fids) {
      const f = world.fixturesById[fid];
      if (!f || f.played) continue;
      if (compareScoutDates(f.date, targetDate) > 0) continue;

      const rowMapForFixture = f.league === league ? standingsRowMap : undefined;
      const hasFocusClub = focusClubIds.has(f.homeClubId) || focusClubIds.has(f.awayClubId);
      const useFullUnified =
        hasFocusClub ||
        (isPriorityLeague && unifiedCountThisTick < MAX_UNIFIED_PER_TICK);

      if (useFullUnified) {
        const res = simulateAuthoritativeFixture(world, f.id, {
          focusPlayerIds: focusSet.size > 0 ? Array.from(focusSet) : undefined,
          deferSort: true,
          standingsRowMap: rowMapForFixture,
        });
        if (res) {
          newlyPlayed.push(res);
          dirtyLeagues.add(res.league);
          unifiedCountThisTick++;
        }
      } else {
        const res = fastSimulateBackgroundFixture(world, f, formBoostMap, {
          deferSort: true,
          standingsRowMap: rowMapForFixture,
        });
        newlyPlayed.push(res);
        dirtyLeagues.add(res.league);
      }
    }
  }

  for (const dirtyLeague of dirtyLeagues) {
    if (world.standingsByLeague[dirtyLeague]) {
      world.standingsByLeague[dirtyLeague] = sortLeagueStandings(world.standingsByLeague[dirtyLeague]);
    }
  }

  if (!options?.deferStats) {
    world.stats = recomputeWorldCoverageStats(world);
  }
  return newlyPlayed;
}

export function findCanonicalFixture(
  world: SharedWorldSnapshot,
  query: {
    fixtureId?: string;
    league?: string;
    homeClub?: string;
    awayClub?: string;
    date?: ScoutDate;
  },
): CanonicalFixture | undefined {
  if (query.fixtureId && world.fixturesById[query.fixtureId]) {
    return world.fixturesById[query.fixtureId];
  }
  const hNorm = query.homeClub ? normalizeCanonicalNameKey(query.homeClub) : "";
  const aNorm = query.awayClub ? normalizeCanonicalNameKey(query.awayClub) : "";
  const canonLeague = query.league ? canonicalizeScheduleLeague(query.league) : "";
  const lgNorm = canonLeague ? normalizeCanonicalNameKey(canonLeague) : "";

  if (canonLeague && world.fixtureIdsByLeague[canonLeague]) {
    for (const fid of world.fixtureIdsByLeague[canonLeague]) {
      const f = world.fixturesById[fid];
      if (!f) continue;
      if (hNorm && normalizeCanonicalNameKey(f.homeClub) !== hNorm) continue;
      if (aNorm && normalizeCanonicalNameKey(f.awayClub) !== aNorm) continue;
      if (query.date && compareScoutDates(f.date, query.date) !== 0) continue;
      return f;
    }
  }

  for (const f of Object.values(world.fixturesById)) {
    if (lgNorm && normalizeCanonicalNameKey(canonicalizeScheduleLeague(f.league)) !== lgNorm) continue;
    if (hNorm && normalizeCanonicalNameKey(f.homeClub) !== hNorm) continue;
    if (aNorm && normalizeCanonicalNameKey(f.awayClub) !== aNorm) continue;
    if (query.date && compareScoutDates(f.date, query.date) !== 0) continue;
    return f;
  }
  return undefined;
}

function getContinentalCompetitionName(
  country: string,
  region: string,
  gender: WorldGenderScope,
): string {
  if (gender === "WOMEN") {
    if (region === "NORTH_AMERICA") return "Concacaf W Champions Cup";
    return "UEFA Women's Champions League";
  }
  if (region === "SOUTH_AMERICA") return "Copa Libertadores";
  if (region === "ASIA") return "AFC Champions League Elite";
  if (region === "AFRICA") return "CAF Champions League";
  if (region === "NORTH_AMERICA") return "Concacaf Champions Cup";
  if (country === "Australia") return "AFC Champions League Elite";
  return "UEFA Champions League";
}

/**
 * Rolls all competitions to `nextSeasonYear`:
 * 1) Records SIMULATED season champions & club history snapshots
 * 2) Assigns continental competition qualifiers
 * 3) Executes authentic promotion & relegation strictly isolated by (country + gender)
 * 4) Syncs every moved club and squad player's competition & division level
 * 5) Generates next season's canonical schedules cleanly
 */
export function rolloverWorldCompetitionsSeason(
  world: SharedWorldSnapshot,
  nextSeasonYear: number,
  worldStatsContext?: { retirementsCount?: number; youthIntakeCount?: number; transfersCount?: number },
): WorldEvolutionDigest {
  const completedYear = world.seasonYear;
  const completedLabel = world.seasonLabel;
  const champions: WorldEvolutionDigest["champions"] = [];
  const promotions: WorldEvolutionDigest["promotions"] = [];
  const relegations: WorldEvolutionDigest["relegations"] = [];
  const continentalQualifiers: WorldEvolutionDigest["continentalQualifiers"] = [];

  // Map clubs by normalized name + gender for clean table-row resolution
  const findClub = (clubName: string, gender: WorldGenderScope): CanonicalClub | undefined => {
    const norm = normalizeCanonicalNameKey(clubName);
    return Object.values(world.clubsById).find(
      (c) => c.gender === gender && normalizeCanonicalNameKey(c.name) === norm,
    );
  };

  // 1) Record champions, continental spots & club season history before swaps
  for (const comp of Object.values(world.competitionsById)) {
    const table = sortLeagueStandings(world.standingsByLeague[comp.name] || []);
    if (table.length === 0) continue;
    const anyPlayed = table.some((r) => r.played >= 4);
    if (!anyPlayed) continue;

    const champRow = table[0];
    const runnerUpRow = table[1];

    comp.historicalChampions.unshift({
      seasonYear: completedYear,
      champion: champRow.clubName,
      runnerUp: runnerUpRow?.clubName,
      verificationStatus: "SIMULATED",
    });

    const championLeagueLabel =
      comp.gender === "WOMEN" &&
      !/\b(women|wsl|liga f|frauen|premi[eè]re ligue|nwsl|femen[ií]|femenin[oa]|f[eé]minines?|femminile)\b/i.test(comp.name)
        ? `${comp.name} (Women)`
        : comp.name;

    champions.push({
      league: championLeagueLabel,
      club: champRow.clubName,
      verificationStatus: "SIMULATED",
    });

    const contComp = getContinentalCompetitionName(comp.country, comp.region, comp.gender);
    if (comp.divisionLevel === 1 && comp.continentalSpots > 0) {
      for (const qRow of table.slice(0, comp.continentalSpots)) {
        continentalQualifiers.push({
          competition: contComp,
          league: comp.name,
          clubName: qRow.clubName,
        });
      }
    }

    table.forEach((row, idx) => {
      const club = findClub(row.clubName, comp.gender);
      if (!club) return;
      let outcome: ClubSeasonHistoryRecord["outcome"] = "MID_TABLE";
      if (idx === 0) outcome = "CHAMPIONS";
      else if (comp.divisionLevel > 1 && idx < comp.promotionSpots) outcome = "PROMOTED";
      else if (comp.relegationSpots > 0 && idx >= table.length - comp.relegationSpots) outcome = "RELEGATED";
      else if (comp.divisionLevel === 1 && comp.continentalSpots > 0 && idx < comp.continentalSpots) outcome = "CONTINENTAL";
      else if (idx >= table.length - comp.relegationSpots - 2) outcome = "SURVIVED";

      club.historicalSeasons.unshift({
        seasonYear: completedYear,
        seasonLabel: completedLabel,
        league: comp.name,
        divisionLevel: comp.divisionLevel,
        position: idx + 1,
        played: row.played,
        won: row.won,
        drawn: row.drawn,
        lost: row.lost,
        goalsFor: row.goalsFor,
        goalsAgainst: row.goalsAgainst,
        points: row.points,
        outcome,
        verificationStatus: "SIMULATED",
      });
      if (club.historicalSeasons.length > 20) {
        club.historicalSeasons = club.historicalSeasons.slice(0, 20);
      }
    });
  }

  // 2) Country + Gender isolated promotion & relegation swaps
  const byCountryGender = new Map<string, CanonicalCompetition[]>();
  for (const comp of Object.values(world.competitionsById)) {
    if (comp.isYouth || comp.divisionLevel >= 8 || isYouthLeagueName(comp.name)) continue;
    const key = `${comp.country}__${comp.gender}`;
    const arr = byCountryGender.get(key) || [];
    arr.push(comp);
    byCountryGender.set(key, arr);
  }

  for (const comps of byCountryGender.values()) {
    const sorted = [...comps].sort((a, b) => a.divisionLevel - b.divisionLevel);
    for (let i = 0; i < sorted.length - 1; i++) {
      const upper = sorted[i];
      const lower = sorted[i + 1];
      if (lower.divisionLevel !== upper.divisionLevel + 1) continue;

      const upperTable = sortLeagueStandings(world.standingsByLeague[upper.name] || []);
      const lowerTable = sortLeagueStandings(world.standingsByLeague[lower.name] || []);
      if (upperTable.length < 4 || lowerTable.length < 4) continue;
      if (!upperTable.some((r) => r.played >= 6) || !lowerTable.some((r) => r.played >= 6)) continue;

      const swapCount = Math.min(
        upper.relegationSpots,
        lower.promotionSpots + (lower.playoffSpots > 0 ? 1 : 0),
        Math.floor(upperTable.length / 4),
        Math.floor(lowerTable.length / 4),
      );
      if (swapCount <= 0) continue;

      const relegatedRows = upperTable.slice(-swapCount);
      const eligibleLower = lowerTable.filter((r) =>
        canClubPromote(r.clubName, upper.divisionLevel, upper.name),
      );
      const autoCount = Math.min(swapCount, lower.promotionSpots);
      const promotedRows = eligibleLower.slice(0, autoCount);
      if (promotedRows.length < swapCount && lower.playoffSpots > 0) {
        const playoffPool = eligibleLower.slice(autoCount, autoCount + lower.playoffSpots);
        if (playoffPool.length > 0) {
          const wIdx = hashCanonicalSeed(`canon_po_${lower.id}_${nextSeasonYear}`) % playoffPool.length;
          promotedRows.push(playoffPool[wIdx]);
        }
      }

      const finalSwap = Math.min(relegatedRows.length, promotedRows.length);
      for (let s = 0; s < finalSwap; s++) {
        const upClub = findClub(promotedRows[s].clubName, upper.gender);
        const downClub = findClub(relegatedRows[s].clubName, upper.gender);
        if (!upClub || !downClub) continue;

        // Swap competition memberships cleanly
        upper.clubIds = upper.clubIds.filter((id) => id !== downClub.id);
        if (!upper.clubIds.includes(upClub.id)) upper.clubIds.push(upClub.id);

        lower.clubIds = lower.clubIds.filter((id) => id !== upClub.id);
        if (!lower.clubIds.includes(downClub.id)) lower.clubIds.push(downClub.id);

        // Update promoted club & players
        upClub.leagueId = upper.id;
        upClub.league = upper.name;
        upClub.divisionLevel = upper.divisionLevel;
        upClub.reputation = clamp(upClub.reputation + 3, 45, 93);
        upClub.transferBudgetM = Number((upClub.transferBudgetM * 1.25 + 2).toFixed(2));
        for (const pid of upClub.squadPlayerIds) {
          const pl = world.playersById[pid];
          if (pl) {
            pl.leagueId = upper.id;
            pl.league = upper.name;
            pl.divisionLevel = upper.divisionLevel;
          }
        }

        // Update relegated club & players
        downClub.leagueId = lower.id;
        downClub.league = lower.name;
        downClub.divisionLevel = lower.divisionLevel;
        downClub.reputation = clamp(downClub.reputation - 3, 42, 91);
        downClub.transferBudgetM = Number(Math.max(0.25, downClub.transferBudgetM * 0.72).toFixed(2));
        for (const pid of downClub.squadPlayerIds) {
          const pl = world.playersById[pid];
          if (pl) {
            pl.leagueId = lower.id;
            pl.league = lower.name;
            pl.divisionLevel = lower.divisionLevel;
          }
        }

        promotions.push({ clubName: upClub.name, fromLeague: lower.name, toLeague: upper.name });
        relegations.push({ clubName: downClub.name, fromLeague: upper.name, toLeague: lower.name });
      }
    }
  }

  // 3) Advance season metadata & archive old fixtures compactly (keep played memory bounded if > 4 seasons)
  world.seasonYear = nextSeasonYear;
  world.seasonLabel = `${nextSeasonYear}/${String((nextSeasonYear + 1) % 100).padStart(2, "0")}`;

  // Prune fixtures older than 1 season so snapshot stays fast & within storage budget
  for (const [fid, fix] of Object.entries(world.fixturesById)) {
    if (fix.seasonYear < nextSeasonYear - 1) {
      delete world.fixturesById[fid];
    }
  }
  for (const lg of Object.keys(world.fixtureIdsByLeague)) {
    world.fixtureIdsByLeague[lg] = (world.fixtureIdsByLeague[lg] || []).filter(
      (fid) => Boolean(world.fixturesById[fid]),
    );
  }

  ensureCanonicalCompetitionsScheduled(world, nextSeasonYear, true);

  const recentTransfers = world.transferLedger.filter((t) => t.seasonYear === completedYear);
  const avgFeeM =
    recentTransfers.length > 0
      ? Number((recentTransfers.reduce((s, t) => s + t.feeM, 0) / recentTransfers.length).toFixed(2))
      : 0;
  const avgWageK =
    recentTransfers.length > 0
      ? Number((recentTransfers.reduce((s, t) => s + t.weeklyWageK, 0) / recentTransfers.length).toFixed(1))
      : 0;

  const digest: WorldEvolutionDigest = {
    seasonYear: completedYear,
    seasonLabel: completedLabel,
    champions,
    promotions,
    relegations,
    continentalQualifiers,
    retirementsCount: worldStatsContext?.retirementsCount || 0,
    youthIntakeCount: worldStatsContext?.youthIntakeCount || 0,
    transfersCount: worldStatsContext?.transfersCount || recentTransfers.length,
    avgFeeM,
    avgWageK,
  };

  world.seasonEvolutionLog.unshift(digest);
  if (world.seasonEvolutionLog.length > 25) {
    world.seasonEvolutionLog = world.seasonEvolutionLog.slice(0, 25);
  }

  // Ensure competition registry helper doesn't drift if called repeatedly
  void makeCanonicalCompetitionId;
  return digest;
}
