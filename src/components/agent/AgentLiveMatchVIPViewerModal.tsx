import React, { useState, useEffect, useMemo, useRef } from "react";
import { AgentMatchFixture, AgentClient, AgentClubProfile } from "../../types/agentCareer";
import { simulateRealisticMatch } from "../../engine/AgentCareerEngine";
import type { UnifiedRichLineupPlayer } from "../../engine/UnifiedMatchEngine";
import {
  X,
  Play,
  Pause,
  FastForward,
  SkipForward,
  CheckCircle2,
  Briefcase,
  Eye,
  MessageSquare,
  Award,
  MapPin,
  Users,
  Activity,
  BarChart3,
} from "lucide-react";
import ClubLogo from "../ClubLogo";
import { CompetitionLogo } from "../CompetitionLogo";
import { playSound } from "../../utils/audio";

export interface InteractiveMatchOutcome {
  homeScore: number;
  awayScore: number;
  homeXG: number;
  awayXG: number;
  clientRating: number;
  clientGoals: number;
  clientAssists: number;
  clientKeyStatLabel: string;
  clientKeyStatValue: number;
  cleanSheet: boolean;
  shots?: number;
  shotsOnTarget?: number;
  passAccuracy?: number;
  keyPasses?: number;
  dribbles?: number;
  tackles?: number;
  interceptions?: number;
  saves?: number;
  clientXG?: number;
  clientXA?: number;
  managerStyle?: string;
  homeFormation?: string;
  awayFormation?: string;
  homePossession?: number;
  awayPossession?: number;
  homeShots?: number;
  awayShots?: number;
  homeShotsOnTarget?: number;
  awayShotsOnTarget?: number;
  homePassAccuracy?: number;
  awayPassAccuracy?: number;
  homeTackles?: number;
  awayTackles?: number;
  manOfTheMatchName?: string;
  summaryText: string;
  execMeetingOutcome?: string;
  trustDelta: number;
  repDelta: number;
  clubRelationshipDelta: number;
  scoutInterestTriggered: boolean;
}

interface Props {
  fixture: AgentMatchFixture;
  client?: AgentClient;
  allClients?: AgentClient[];
  clubProfiles?: AgentClubProfile[];
  onClose: () => void;
  onMatchFinished: (result: InteractiveMatchOutcome) => void;
}

interface FeedLogEntry {
  minute: number;
  text: string;
  category: "GOAL" | "SAVE" | "BIG_CHANCE" | "SUB" | "CARD" | "TACTICAL_SHIFT" | "KEY_PASS" | "DRIBBLE" | "TACKLE" | "WHISTLE" | "VIP";
  team?: "HOME" | "AWAY";
  scoutingTag?: string;
}

function shortSurname(name: string): string {
  const parts = name.trim().split(/\s+/);
  const last = parts[parts.length - 1] || name;
  return last.length > 10 ? `${last.slice(0, 9)}.` : last;
}

function computePitchCoordinates(
  formation: string,
  players: UnifiedRichLineupPlayer[],
  side: "HOME" | "AWAY",
  momentumTilt: number,
) {
  const parsed = formation
    .split("-")
    .map((n) => parseInt(n, 10))
    .filter((n) => Number.isFinite(n) && n > 0);
  const lines = parsed.length >= 2 && parsed.reduce((a, b) => a + b, 0) === 10 ? parsed : [4, 3, 3];

  const posRank = (pos: string) => {
    if (pos === "GK") return 0;
    if (pos === "LB" || pos === "LWB") return 1;
    if (pos === "CB") return 2;
    if (pos === "RB" || pos === "RWB") return 3;
    if (pos === "CDM") return 4;
    if (pos === "LM" || pos === "CM") return 5;
    if (pos === "RM" || pos === "CAM") return 6;
    if (pos === "LW") return 7;
    if (pos === "ST" || pos === "CF") return 8;
    if (pos === "RW") return 9;
    return 5;
  };

  const sorted = [...players.slice(0, 11)].sort((a, b) => posRank(a.position) - posRank(b.position));
  if (sorted.length === 0) return [];

  const shiftX = Math.max(-20, Math.min(20, momentumTilt * 0.44));
  const out: Array<UnifiedRichLineupPlayer & { x: number; y: number }> = [];

  const gk = sorted[0];
  out.push({
    ...gk,
    x: side === "HOME" ? 36 : 604,
    y: 170,
  });

  const outfield = sorted.slice(1);
  let cursor = 0;
  lines.forEach((count, lineIdx) => {
    const t = lines.length === 1 ? 0.5 : lineIdx / (lines.length - 1);
    const baseX = side === "HOME" ? 98 + t * 182 : 542 - t * 182;
    const x =
      side === "HOME"
        ? Math.max(66, Math.min(310, baseX + shiftX))
        : Math.max(330, Math.min(574, baseX + shiftX));

    for (let i = 0; i < count && cursor < outfield.length; i++) {
      const p = outfield[cursor++];
      const y = count === 1 ? 170 : 42 + (i / (count - 1)) * 256;
      out.push({ ...p, x, y });
    }
  });

  while (cursor < outfield.length) {
    const p = outfield[cursor++];
    out.push({
      ...p,
      x: side === "HOME" ? 210 : 430,
      y: 65 + (cursor % 4) * 65,
    });
  }

  return out;
}

const TelemetryStatBar: React.FC<{
  label: string;
  homeVal: string;
  awayVal: string;
  homePct: number;
}> = ({ label, homeVal, awayVal, homePct }) => {
  const clamped = Math.max(8, Math.min(92, homePct));
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
        <span className="font-bold text-[var(--text-primary)]">{homeVal}</span>
        <span className="font-sans text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
          {label}
        </span>
        <span className="font-bold text-[var(--text-primary)]">{awayVal}</span>
      </div>
      <div className="h-1.5 w-full bg-[var(--bg-tertiary)] overflow-hidden flex">
        <div
          className="h-full bg-indigo-500 transition-all duration-300"
          style={{ width: `${clamped}%` }}
        />
        <div className="h-full flex-1 bg-amber-500/80" />
      </div>
    </div>
  );
};

export const AgentLiveMatchVIPViewerModal: React.FC<Props> = ({
  fixture,
  client,
  allClients = [],
  clubProfiles = [],
  onClose,
  onMatchFinished,
}) => {
  const baseSim = useMemo(
    () =>
      simulateRealisticMatch(
        fixture,
        client,
        clubProfiles,
        undefined,
        undefined,
        allClients,
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [fixture.id],
  );

  const sim = baseSim.unifiedSim;
  const pos = (client?.position || fixture.featuredClientPosition || "CM").toUpperCase();
  const clientName = client?.name || fixture.featuredClientName || "Featured Talent";
  const isClientHome =
    fixture.isClientHome !== undefined
      ? fixture.isClientHome
      : client
        ? fixture.homeClubName.toLowerCase() === (client.club?.name || "").toLowerCase()
        : true;

  const [minute, setMinute] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isHalfTimePause, setIsHalfTimePause] = useState(false);
  const [playSpeed, setPlaySpeed] = useState<1 | 2 | 3>(1);
  const [finished, setFinished] = useState(false);
  const [inspectorTab, setInspectorTab] = useState<"COMMENTARY" | "LINEUPS" | "CLIENT">("COMMENTARY");
  const [lineupSideTab, setLineupSideTab] = useState<"HOME" | "AWAY">(isClientHome ? "HOME" : "AWAY");

  // VIP Directors' Box actions
  const [vipUsed, setVipUsed] = useState({
    directorLobby: false,
    briefScouts: false,
    pepTalk: false,
  });
  const [clubRelDelta, setClubRelDelta] = useState(1);
  const [scoutInterestTriggered, setScoutInterestTriggered] = useState(false);
  const [execOutcomes, setExecOutcomes] = useState<string[]>([]);
  const [vipLogEntries, setVipLogEntries] = useState<FeedLogEntry[]>([
    {
      minute: 0,
      text: `Seated in the Directors' Box at ${fixture.venue || `${fixture.homeClubName} Stadium`} for ${fixture.homeClubName} vs ${fixture.awayClubName}.`,
      category: "WHISTLE",
    },
  ]);

  const htPausedRef = useRef(false);
  const goalSoundMinutesRef = useRef<Set<number>>(new Set());

  // Live snapshot lookup from UnifiedMatchEngine minuteSnapshots
  const currentSnap = useMemo(() => {
    const snaps = sim.minuteSnapshots;
    if (!snaps || snaps.length === 0) {
      return {
        minute,
        homeScore: baseSim.homeScore,
        awayScore: baseSim.awayScore,
        homePossession: sim.homePossession,
        awayPossession: sim.awayPossession,
        homeShots: sim.homeShots,
        awayShots: sim.awayShots,
        homeShotsOnTarget: sim.homeShotsOnTarget,
        awayShotsOnTarget: sim.awayShotsOnTarget,
        homeXG: sim.homeXG,
        awayXG: sim.awayXG,
        homePasses: sim.homePasses,
        awayPasses: sim.awayPasses,
        homePassAccuracy: sim.homePassAccuracy,
        awayPassAccuracy: sim.awayPassAccuracy,
        homeTackles: sim.homeTackles,
        awayTackles: sim.awayTackles,
        ballX: 50,
        ballY: 50,
        momentum: 0,
      };
    }
    return snaps[Math.min(minute, snaps.length - 1)];
  }, [sim, baseSim, minute]);

  // Helper to read live dynamic rating at current minute
  const getLivePlayerRating = (lp: UnifiedRichLineupPlayer): number => {
    const pepBoost = vipUsed.pepTalk && client && lp.playerId === client.id && minute >= 45 ? 0.35 : 0;
    if (finished || minute >= 90) {
      return Number(Math.max(4.6, Math.min(9.9, lp.rating + pepBoost)).toFixed(1));
    }
    if (lp.minuteRatings && lp.minuteRatings.length > 0) {
      const idx = Math.min(lp.minuteRatings.length - 1, Math.floor(minute / 5));
      return Number(Math.max(4.6, Math.min(9.9, (lp.minuteRatings[idx] ?? 6.4) + pepBoost)).toFixed(1));
    }
    return Number(Math.max(4.6, Math.min(9.9, lp.rating + pepBoost)).toFixed(1));
  };

  // Trigger audio cues cleanly on goals and HT/FT
  useEffect(() => {
    sim.events.forEach((ev) => {
      if (ev.minute <= minute && ev.type === "GOAL" && !goalSoundMinutesRef.current.has(ev.minute)) {
        goalSoundMinutesRef.current.add(ev.minute);
        if (minute > 0 && !finished) playSound("goal");
      }
    });
  }, [minute, sim.events, finished]);

  // Playback loop (2-minute ticks for smooth pitch animation)
  useEffect(() => {
    if (!isPlaying || finished) return;
    const stepMs = playSpeed === 3 ? 115 : playSpeed === 2 ? 220 : 380;
    const timer = window.setInterval(() => {
      setMinute((prev) => {
        const next = Math.min(90, prev + 2);
        if (!htPausedRef.current && prev < 45 && next >= 45) {
          htPausedRef.current = true;
          setIsPlaying(false);
          setIsHalfTimePause(true);
          setVipLogEntries((logs) => [
            {
              minute: 45,
              text: `Half-Time Whistle (${fixture.homeClubName} ${sim.minuteSnapshots[45]?.homeScore ?? currentSnap.homeScore}–${sim.minuteSnapshots[45]?.awayScore ?? currentSnap.awayScore} ${fixture.awayClubName}). Ideal window for Directors' Box lobbying or a Touchline Note.`,
              category: "WHISTLE",
            },
            ...logs,
          ]);
          return 45;
        }
        if (next >= 90) {
          window.clearInterval(timer);
          setIsPlaying(false);
          setFinished(true);
          playSound("whistle");
          setVipLogEntries((logs) => [
            {
              minute: 90,
              text: `Full-Time: ${fixture.homeClubName} ${sim.homeGoals}–${sim.awayGoals} ${fixture.awayClubName}${sim.penaltiesScore ? ` (${sim.penaltiesScore})` : ""}.`,
              category: "WHISTLE",
            },
            ...logs,
          ]);
          return 90;
        }
        return next;
      });
    }, stepMs);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, finished, playSpeed]);

  const handleSkipToFullTime = () => {
    playSound("whistle");
    htPausedRef.current = true;
    setIsHalfTimePause(false);
    setIsPlaying(false);
    setMinute(90);
    setFinished(true);
    setVipLogEntries((logs) => [
      {
        minute: 90,
        text: `Full-Time: ${fixture.homeClubName} ${sim.homeGoals}–${sim.awayGoals} ${fixture.awayClubName}${sim.penaltiesScore ? ` (${sim.penaltiesScore})` : ""}.`,
        category: "WHISTLE",
      },
      ...logs,
    ]);
  };

  // Client entry & live client metrics up to current minute
  const clientLineupPool = isClientHome ? sim.homeLineup : sim.awayLineup;
  const clientEntry = client
    ? clientLineupPool.find((lp) => lp.playerId === client.id) || clientLineupPool[0]
    : undefined;

  const liveClientStats = useMemo(() => {
    const visibleEvs = sim.events.filter((e) => e.minute <= minute && e.playerId === client?.id);
    const liveGoals = finished ? baseSim.clientGoals : visibleEvs.filter((e) => e.type === "GOAL").length;
    const progress = minute / 90;
    const liveAssists = finished
      ? baseSim.clientAssists
      : Math.min(baseSim.clientAssists, Math.round(baseSim.clientAssists * progress));
    const liveKeyStat = finished
      ? baseSim.clientKeyStatValue
      : Math.max(liveGoals, Math.round(baseSim.clientKeyStatValue * progress));
    const rating = clientEntry
      ? getLivePlayerRating(clientEntry)
      : Number(Math.max(4.6, Math.min(9.9, 6.4 + (vipUsed.pepTalk ? 0.35 : 0))).toFixed(1));
    return {
      liveGoals,
      liveAssists,
      liveKeyStat,
      rating,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sim.events, minute, finished, client?.id, clientEntry, baseSim, vipUsed.pepTalk]);

  // Combined reverse-chronological match feed up to `minute`
  const commentaryFeed = useMemo(() => {
    const visibleSimEvents: FeedLogEntry[] = sim.events
      .filter((ev) => ev.minute <= minute)
      .map((ev) => ({
        minute: ev.minute,
        text: ev.description,
        category: ev.type as FeedLogEntry["category"],
        team: ev.team,
        scoutingTag: ev.scoutingTag,
      }));

    return [...vipLogEntries, ...visibleSimEvents].sort((a, b) => b.minute - a.minute);
  }, [sim.events, vipLogEntries, minute]);

  const latestVisibleEvent = useMemo(() => {
    const evs = sim.events.filter((e) => e.minute <= minute);
    return evs[evs.length - 1];
  }, [sim.events, minute]);

  // Active 11 per side on pitch at `minute`
  const activeHomeStarters = useMemo(
    () =>
      sim.homeLineup
        .filter(
          (lp) =>
            (!lp.isSub && (!lp.subbedOutMinute || lp.subbedOutMinute > minute)) ||
            (lp.isSub && (lp.subbedInMinute ?? 99) <= minute),
        )
        .slice(0, 11),
    [sim.homeLineup, minute],
  );
  const activeAwayStarters = useMemo(
    () =>
      sim.awayLineup
        .filter(
          (lp) =>
            (!lp.isSub && (!lp.subbedOutMinute || lp.subbedOutMinute > minute)) ||
            (lp.isSub && (lp.subbedInMinute ?? 99) <= minute),
        )
        .slice(0, 11),
    [sim.awayLineup, minute],
  );

  const homePitchNodes = useMemo(
    () => computePitchCoordinates(sim.homeFormation, activeHomeStarters, "HOME", currentSnap.momentum),
    [sim.homeFormation, activeHomeStarters, currentSnap.momentum],
  );
  const awayPitchNodes = useMemo(
    () => computePitchCoordinates(sim.awayFormation, activeAwayStarters, "AWAY", currentSnap.momentum),
    [sim.awayFormation, activeAwayStarters, currentSnap.momentum],
  );

  const ballCoords = useMemo(() => {
    const bx = 14 + (Math.max(2, Math.min(98, currentSnap.ballX)) / 100) * 612;
    const by = 14 + (Math.max(6, Math.min(94, currentSnap.ballY)) / 100) * 312;
    return { x: bx, y: by };
  }, [currentSnap.ballX, currentSnap.ballY]);

  // VIP Directors' Box Actions
  const handleDirectorLobby = () => {
    if (vipUsed.directorLobby || finished) return;
    playSound("click");
    setVipUsed((p) => ({ ...p, directorLobby: true }));

    const currentPerf = liveClientStats.rating;
    if (currentPerf >= 6.8 || minute < 20) {
      const gain = currentPerf >= 7.6 ? 6 : 4;
      setClubRelDelta((d) => d + gain);
      const msg = `Productive Directors' Box conversation with club leadership (+${gain} club relationship).`;
      setExecOutcomes((o) => [...o, msg]);
      setVipLogEntries((logs) => [{ minute, text: `VIP Box: ${msg}`, category: "VIP" }, ...logs]);
    } else {
      setClubRelDelta((d) => d - 2);
      const msg = `Over-pitched during a sluggish ${currentPerf}/10 display — Sporting Director cooled off (-2 club relationship).`;
      setExecOutcomes((o) => [...o, msg]);
      setVipLogEntries((logs) => [{ minute, text: `VIP Box: ${msg}`, category: "VIP" }, ...logs]);
    }
  };

  const handleBriefScouts = () => {
    if (vipUsed.briefScouts || finished) return;
    playSound("click");
    setVipUsed((p) => ({ ...p, briefScouts: true }));

    const projectedGood = Math.max(liveClientStats.rating, baseSim.clientRating) >= 7.1;
    if (projectedGood) {
      setScoutInterestTriggered(true);
      const msg = `Visiting European scouts were impressed by ${clientName} and flagged him for their shortlist (+Market Interest & +1 Rep).`;
      setExecOutcomes((o) => [...o, msg]);
      setVipLogEntries((logs) => [{ minute, text: `VIP Box: ${msg}`, category: "VIP" }, ...logs]);
    } else {
      const msg = `Shared dossier with visiting scouts, who noted ${clientName}'s profile but want to watch another fixture before bidding.`;
      setExecOutcomes((o) => [...o, msg]);
      setVipLogEntries((logs) => [{ minute, text: `VIP Box: ${msg}`, category: "VIP" }, ...logs]);
    }
  };

  const handlePepTalk = () => {
    if (vipUsed.pepTalk || finished) return;
    playSound("click");
    setVipUsed((p) => ({ ...p, pepTalk: true }));
    const msg = `Sent composed tactical encouragement to ${clientName} (+0.35 match focus & +2 extra Client Trust).`;
    setExecOutcomes((o) => [...o, msg]);
    setVipLogEntries((logs) => [{ minute, text: `Touchline Note: ${msg}`, category: "VIP" }, ...logs]);
  };

  const handleConfirmFinish = () => {
    const finalRating = Number(
      Math.max(4.6, Math.min(9.9, baseSim.clientRating + (vipUsed.pepTalk ? 0.35 : 0))).toFixed(1),
    );
    const trustDelta = Math.max(2, baseSim.trustDelta + (vipUsed.pepTalk ? 2 : 0));
    const repDelta = baseSim.repDelta + (scoutInterestTriggered ? 1 : 0);
    const cleanSheet = isClientHome ? sim.awayGoals === 0 : sim.homeGoals === 0;

    onMatchFinished({
      homeScore: sim.homeGoals,
      awayScore: sim.awayGoals,
      homeXG: sim.homeXG,
      awayXG: sim.awayXG,
      clientRating: finalRating,
      clientGoals: baseSim.clientGoals,
      clientAssists: baseSim.clientAssists,
      clientKeyStatLabel: baseSim.clientKeyStatLabel,
      clientKeyStatValue: baseSim.clientKeyStatValue,
      cleanSheet,
      shots: baseSim.shots,
      shotsOnTarget: baseSim.shotsOnTarget,
      passAccuracy: baseSim.passAccuracy,
      keyPasses: baseSim.keyPasses,
      dribbles: baseSim.dribbles,
      tackles: baseSim.tackles,
      interceptions: baseSim.interceptions,
      saves: baseSim.saves,
      clientXG: baseSim.clientXG,
      clientXA: baseSim.clientXA,
      managerStyle: baseSim.managerStyle,
      homeFormation: sim.homeFormation,
      awayFormation: sim.awayFormation,
      homePossession: sim.homePossession,
      awayPossession: sim.awayPossession,
      homeShots: sim.homeShots,
      awayShots: sim.awayShots,
      homeShotsOnTarget: sim.homeShotsOnTarget,
      awayShotsOnTarget: sim.awayShotsOnTarget,
      homePassAccuracy: sim.homePassAccuracy,
      awayPassAccuracy: sim.awayPassAccuracy,
      homeTackles: sim.homeTackles,
      awayTackles: sim.awayTackles,
      manOfTheMatchName: baseSim.manOfTheMatchName,
      summaryText: `${fixture.homeClubName} ${sim.homeGoals}–${sim.awayGoals} ${fixture.awayClubName} (xG ${sim.homeXG.toFixed(2)}–${sim.awayXG.toFixed(2)}). ${clientName} (${pos}): ${finalRating}/10.`,
      execMeetingOutcome: execOutcomes.length > 0 ? execOutcomes.join(" ") : undefined,
      trustDelta,
      repDelta,
      clubRelationshipDelta: clubRelDelta,
      scoutInterestTriggered,
    });
  };

  const clientIdsSet = useMemo(() => {
    const s = new Set<string>();
    if (client) s.add(client.id);
    allClients.forEach((c) => s.add(c.id));
    return s;
  }, [client, allClients]);

  const fixtureYear = Number(fixture.date?.match(/\b(19\d{2}|20\d{2})\b/)?.[1]) || undefined;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-2.5 sm:p-5 overflow-y-auto">
      <div className="paper-darker rounded-2xl border border-[var(--border-color)] shadow-2xl max-w-6xl w-full p-4 sm:p-6 space-y-4 my-auto max-h-[94vh] overflow-y-auto custom-scrollbar">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border-color)] pb-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
              <CompetitionLogo
                competitionName={fixture.competition}
                year={fixtureYear}
                className="w-4 h-4 object-contain shrink-0"
              />
              <span className="font-bold text-indigo-600 dark:text-indigo-400">{fixture.competition}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {fixture.venue || `${fixture.homeClubName} Stadium`}
              </span>
              <span aria-hidden="true">·</span>
              <span>{fixture.date}</span>
            </div>
            <h2 className="text-base sm:text-lg font-black text-[var(--text-primary)] mt-0.5">
              Directors' Box Live Matchday Suite
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="min-w-[40px] min-h-[40px] p-2 rounded-xl paper-bg hover:bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors flex items-center justify-center shrink-0"
            aria-label="Close live match viewer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Live Scoreboard, Telemetry & Momentum Flow */}
        <div className="p-4 sm:p-5 rounded-xl paper-bg border border-[var(--border-color)] space-y-4">
          <div className="grid grid-cols-3 items-center gap-3 text-center">
            <div className="flex flex-col items-center gap-1">
              <ClubLogo
                clubName={fixture.homeClubName}
                year={fixtureYear}
                className="w-10 h-10 sm:w-12 sm:h-12 object-contain"
              />
              <span className="text-xs sm:text-sm font-black text-[var(--text-primary)] leading-tight">
                {fixture.homeClubName}
              </span>
              <span className="text-[11px] font-mono tabular-nums text-[var(--text-muted)]">
                {sim.homeFormation} · {sim.homeStyle.replace("_", " ")} · xG {currentSnap.homeXG.toFixed(2)}
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-mono tabular-nums font-bold text-emerald-600 dark:text-emerald-400">
                {finished
                  ? sim.penaltiesScore
                    ? `FT (${sim.penaltiesScore})`
                    : sim.wentToExtraTime
                      ? "FULL TIME (AET)"
                      : "FULL TIME"
                  : minute === 0
                    ? "KICK-OFF"
                    : isHalfTimePause
                      ? "HALF TIME · 45'"
                      : `${minute}'`}
              </div>
              <div className="text-3xl sm:text-4xl font-black font-mono tabular-nums text-[var(--text-primary)] tracking-tight">
                {currentSnap.homeScore} – {currentSnap.awayScore}
              </div>

              {!finished && (
                <div className="flex items-center justify-center gap-1.5 pt-1 flex-wrap">
                  <button
                    type="button"
                    onClick={() => {
                      playSound("click");
                      setIsHalfTimePause(false);
                      setIsPlaying((p) => !p);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1 transition-colors whitespace-nowrap"
                  >
                    {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>
                      {isPlaying ? "Pause" : isHalfTimePause ? "2nd Half" : minute === 0 ? "Kick Off" : "Resume"}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPlaySpeed((s) => (s === 1 ? 2 : s === 2 ? 3 : 1))}
                    className="px-2.5 py-1.5 rounded-lg paper-darker border border-[var(--border-color)] text-xs font-mono font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] whitespace-nowrap"
                  >
                    <FastForward className="w-3 h-3 inline mr-1" />
                    {playSpeed}x
                  </button>
                  <button
                    type="button"
                    onClick={handleSkipToFullTime}
                    className="px-2.5 py-1.5 rounded-lg paper-darker border border-[var(--border-color)] text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-1 whitespace-nowrap"
                  >
                    <SkipForward className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Full-Time</span>
                  </button>
                </div>
              )}
            </div>

            <div className="flex flex-col items-center gap-1">
              <ClubLogo
                clubName={fixture.awayClubName}
                year={fixtureYear}
                className="w-10 h-10 sm:w-12 sm:h-12 object-contain"
              />
              <span className="text-xs sm:text-sm font-black text-[var(--text-primary)] leading-tight">
                {fixture.awayClubName}
              </span>
              <span className="text-[11px] font-mono tabular-nums text-[var(--text-muted)]">
                {sim.awayFormation} · {sim.awayStyle.replace("_", " ")} · xG {currentSnap.awayXG.toFixed(2)}
              </span>
            </div>
          </div>

          {/* Match Clock Bar */}
          <div className="h-1.5 w-full bg-[var(--bg-tertiary)] overflow-hidden">
            <div
              className="h-full bg-indigo-500 transition-all duration-200"
              style={{ width: `${Math.min(100, (minute / 90) * 100)}%` }}
            />
          </div>

          {/* 5-Metric Team Comparison Bars */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-1">
            <TelemetryStatBar
              label="Possession"
              homeVal={`${currentSnap.homePossession}%`}
              awayVal={`${currentSnap.awayPossession}%`}
              homePct={currentSnap.homePossession}
            />
            <TelemetryStatBar
              label="Shots (On Target)"
              homeVal={`${currentSnap.homeShots} (${currentSnap.homeShotsOnTarget})`}
              awayVal={`${currentSnap.awayShots} (${currentSnap.awayShotsOnTarget})`}
              homePct={
                currentSnap.homeShots + currentSnap.awayShots > 0
                  ? (currentSnap.homeShots / (currentSnap.homeShots + currentSnap.awayShots)) * 100
                  : 50
              }
            />
            <TelemetryStatBar
              label="Expected Goals (xG)"
              homeVal={currentSnap.homeXG.toFixed(2)}
              awayVal={currentSnap.awayXG.toFixed(2)}
              homePct={
                currentSnap.homeXG + currentSnap.awayXG > 0
                  ? (currentSnap.homeXG / (currentSnap.homeXG + currentSnap.awayXG)) * 100
                  : 50
              }
            />
            <TelemetryStatBar
              label="Passes (Acc %)"
              homeVal={`${currentSnap.homePasses} (${currentSnap.homePassAccuracy}%)`}
              awayVal={`${currentSnap.awayPasses} (${currentSnap.awayPassAccuracy}%)`}
              homePct={
                currentSnap.homePasses + currentSnap.awayPasses > 0
                  ? (currentSnap.homePasses / (currentSnap.homePasses + currentSnap.awayPasses)) * 100
                  : 50
              }
            />
            <TelemetryStatBar
              label="Tackles Won"
              homeVal={`${currentSnap.homeTackles}`}
              awayVal={`${currentSnap.awayTackles}`}
              homePct={
                currentSnap.homeTackles + currentSnap.awayTackles > 0
                  ? (currentSnap.homeTackles / (currentSnap.homeTackles + currentSnap.awayTackles)) * 100
                  : 50
              }
            />
          </div>

          {/* 18-Slot 5-Min Momentum Flow Chart */}
          <div className="pt-2 border-t border-[var(--border-color)] space-y-1">
            <div className="flex items-center justify-between text-[10px] font-mono text-[var(--text-muted)]">
              <span className="font-sans font-bold uppercase tracking-wider">Match Momentum Flow</span>
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 bg-indigo-500 inline-block" />
                  {fixture.homeClubName}
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 bg-amber-500 inline-block" />
                  {fixture.awayClubName}
                </span>
              </div>
            </div>
            <div className="grid grid-cols-18 gap-0.5 h-10 items-center bg-[var(--bg-primary)]/40 border border-[var(--border-color)] px-1">
              {sim.momentumTimeline.map((slot) => {
                const isFuture = minute < slot.minute - 4;
                const h = Math.max(12, Math.min(92, (Math.abs(slot.homePressure) / 45) * 100));
                const isHome = slot.homePressure >= 0;
                return (
                  <div
                    key={slot.minute}
                    className="h-full flex flex-col items-center justify-center relative"
                    title={`${slot.minute}' Momentum`}
                  >
                    {!isFuture && (
                      <div
                        className={`w-full transition-all duration-200 ${
                          isHome ? "bg-indigo-500/80 mb-auto mt-1" : "bg-amber-500/80 mt-auto mb-1"
                        }`}
                        style={{ height: `${h * 0.45}%` }}
                      />
                    )}
                    {!isFuture && slot.goalTeam && (
                      <span
                        className={`absolute w-1.5 h-1.5 rounded-full bg-emerald-400 ${
                          slot.goalTeam === "HOME" ? "top-0.5" : "bottom-0.5"
                        }`}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Half-Time VIP Prompt */}
        {isHalfTimePause && !finished && (
          <div className="p-3.5 rounded-xl border border-indigo-500/50 bg-indigo-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Half-Time Whistle (45') · Directors' Box Window
              </div>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Use Lobby Director, Brief Scouts, or send a Touchline Note to {clientName} before the second half kicks off.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                playSound("click");
                setIsHalfTimePause(false);
                setIsPlaying(true);
              }}
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Kick Off 2nd Half</span>
            </button>
          </div>
        )}

        {/* 2D Tactical Pitch + Directors' Box Decisions Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Live 2D Tactical Formation Pitch */}
          <div className="lg:col-span-7 rounded-xl paper-bg border border-[var(--border-color)] overflow-hidden">
            <div className="px-3.5 py-2 border-b border-[var(--border-color)] flex items-center justify-between gap-2 text-[11px]">
              <span className="font-bold text-[var(--text-primary)] flex items-center gap-2">
                <span>Live Tactical Pitch (22 Players + Subs)</span>
              </span>
              <span className="font-mono text-[10px] text-[var(--text-muted)]">
                Ring = Your Client · Numbers = Live Match Rating
              </span>
            </div>
            <div className="p-2 bg-[#0a1610]">
              <svg
                viewBox="0 0 640 340"
                className="w-full h-auto max-h-[290px] block select-none"
                role="img"
                aria-label="Live tactical match pitch"
              >
                {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                  <rect
                    key={i}
                    x={i * 80}
                    y={0}
                    width={80}
                    height={340}
                    fill={i % 2 === 0 ? "#0e2217" : "#11281c"}
                  />
                ))}
                <rect x={14} y={14} width={612} height={312} fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth={1.5} />
                <line x1={320} y1={14} x2={320} y2={326} stroke="rgba(255,255,255,0.22)" strokeWidth={1.5} />
                <circle cx={320} cy={170} r={42} fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth={1.5} />
                <rect x={14} y={84} width={86} height={172} fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth={1.3} />
                <rect x={540} y={84} width={86} height={172} fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth={1.3} />

                {[
                  ...homePitchNodes.map((n) => ({ node: n, side: "HOME" as const })),
                  ...awayPitchNodes.map((n) => ({ node: n, side: "AWAY" as const })),
                ].map(({ node, side }, idx) => {
                  const isClients = clientIdsSet.has(node.playerId);
                  const isActor = latestVisibleEvent?.playerId === node.playerId;
                  const liveRat = getLivePlayerRating(node);
                  const liveGoals = sim.events.filter(
                    (e) => e.minute <= minute && e.type === "GOAL" && e.playerId === node.playerId,
                  ).length;

                  return (
                    <g
                      key={`${side}-${node.playerId}-${idx}`}
                      style={{
                        transform: `translate(${node.x}px, ${node.y}px)`,
                        transition: "transform 340ms cubic-bezier(0.22, 1, 0.36, 1)",
                      }}
                    >
                      {isClients && (
                        <circle r={19} fill="none" stroke="#10b981" strokeWidth={2.4} />
                      )}
                      {isActor && !isClients && (
                        <circle r={18} fill="none" stroke="#fbbf24" strokeWidth={1.6} strokeDasharray="3 2" />
                      )}
                      <circle
                        r={13}
                        fill={isClients ? "#064e3b" : "#0b1712"}
                        stroke={isClients ? "#34d399" : side === "HOME" ? "#818cf8" : "#f59e0b"}
                        strokeWidth={isClients ? 2.2 : 1.6}
                      />
                      <text
                        y={3.5}
                        textAnchor="middle"
                        fontSize="8.5"
                        fontWeight="800"
                        fontFamily="monospace"
                        fill="#f4f4f5"
                      >
                        {minute >= 4 ? liveRat.toFixed(1) : node.position}
                      </text>
                      <rect x={-29} y={15} width={58} height={12} rx={2} fill="rgba(9,13,11,0.85)" />
                      <text
                        y={23.5}
                        textAnchor="middle"
                        fontSize="8"
                        fontWeight={isClients ? "800" : "600"}
                        fill={isClients ? "#34d399" : "#e4e4e7"}
                      >
                        {shortSurname(node.name)}
                      </text>
                      {liveGoals > 0 && (
                        <g transform="translate(11, -10)">
                          <circle r={5.5} fill="#10b981" />
                          <text y={2.5} textAnchor="middle" fontSize="7" fontWeight="900" fill="#052e16" fontFamily="monospace">
                            {liveGoals}
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })}

                {/* Match Ball */}
                <g
                  style={{
                    transform: `translate(${ballCoords.x}px, ${ballCoords.y}px)`,
                    transition: "transform 320ms cubic-bezier(0.22, 1, 0.36, 1)",
                  }}
                >
                  <circle r={16} fill="rgba(251,191,36,0.16)" stroke="#fbbf24" strokeWidth={1.2} strokeDasharray="3 3" />
                  <circle r={5} fill="#ffffff" stroke="#18181b" strokeWidth={1.5} />
                </g>

                {latestVisibleEvent && (
                  <g transform="translate(320, 26)">
                    <rect x={-165} y={-11} width={330} height={20} rx={2} fill="rgba(9,13,11,0.88)" stroke="rgba(255,255,255,0.18)" />
                    <text y={2.5} textAnchor="middle" fontSize="8.5" fontWeight="700" fontFamily="monospace" fill={latestVisibleEvent.type === "GOAL" ? "#34d399" : "#fbbf24"}>
                      {`${latestVisibleEvent.minute}' ${latestVisibleEvent.type.replace(/_/g, " ")}${latestVisibleEvent.playerName ? ` · ${latestVisibleEvent.playerName}` : ""}`.slice(0, 48)}
                    </text>
                  </g>
                )}
              </svg>
            </div>
          </div>

          {/* Right Column: Featured Client Live Telemetry + VIP Directors' Box Actions */}
          <div className="lg:col-span-5 space-y-4">
            {/* Client Spotlight Card */}
            <div className="p-4 rounded-xl paper-bg border border-[var(--border-color)] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-semibold text-[var(--text-muted)] block">
                    Featured Client ({pos})
                  </span>
                  <h3 className="text-sm font-black text-[var(--text-primary)]">{clientName}</h3>
                </div>
                <div className="text-right font-mono tabular-nums">
                  <span className="text-[11px] font-sans text-[var(--text-muted)] block">Live Rating</span>
                  <span
                    className={`text-lg font-black ${
                      liveClientStats.rating >= 7.5
                        ? "text-emerald-600 dark:text-emerald-400"
                        : liveClientStats.rating >= 6.5
                          ? "text-amber-600 dark:text-amber-400"
                          : "text-rose-600 dark:text-rose-400"
                    }`}
                  >
                    {liveClientStats.rating.toFixed(1)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[var(--border-color)] text-center font-mono tabular-nums text-xs">
                <div>
                  <span className="text-[11px] font-sans text-[var(--text-muted)] block">
                    {pos === "GK" ? "Clean Sheet" : "Goals"}
                  </span>
                  <strong className="text-sm font-black text-[var(--text-primary)]">
                    {pos === "GK"
                      ? (isClientHome ? currentSnap.awayScore === 0 : currentSnap.homeScore === 0)
                        ? "Yes"
                        : "No"
                      : liveClientStats.liveGoals}
                  </strong>
                </div>
                <div>
                  <span className="text-[11px] font-sans text-[var(--text-muted)] block">
                    {pos === "GK" ? "Conceded" : "Assists"}
                  </span>
                  <strong className="text-sm font-black text-[var(--text-primary)]">
                    {pos === "GK"
                      ? isClientHome
                        ? currentSnap.awayScore
                        : currentSnap.homeScore
                      : liveClientStats.liveAssists}
                  </strong>
                </div>
                <div>
                  <span className="text-[11px] font-sans text-[var(--text-muted)] block">
                    {baseSim.clientKeyStatLabel}
                  </span>
                  <strong className="text-sm font-black text-indigo-600 dark:text-indigo-400">
                    {liveClientStats.liveKeyStat}
                  </strong>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2 pt-2 border-t border-[var(--border-color)] text-center font-mono tabular-nums text-[11px]">
                <div>
                  <span className="text-[10px] font-sans text-[var(--text-muted)] block">Pass %</span>
                  <strong className="text-xs font-bold text-[var(--text-primary)]">{baseSim.passAccuracy}%</strong>
                </div>
                <div>
                  <span className="text-[10px] font-sans text-[var(--text-muted)] block">
                    {pos === "GK" ? "Saves" : "xG / xA"}
                  </span>
                  <strong className="text-xs font-bold text-[var(--text-primary)]">
                    {pos === "GK"
                      ? baseSim.saves
                      : `${baseSim.clientXG.toFixed(2)} / ${baseSim.clientXA.toFixed(2)}`}
                  </strong>
                </div>
                <div>
                  <span className="text-[10px] font-sans text-[var(--text-muted)] block">
                    {pos === "GK" ? "Clean Sheet" : "Dribbles"}
                  </span>
                  <strong className="text-xs font-bold text-[var(--text-primary)]">
                    {pos === "GK" ? (baseSim.cleanSheet ? "Yes" : "No") : baseSim.dribbles}
                  </strong>
                </div>
                <div>
                  <span className="text-[10px] font-sans text-[var(--text-muted)] block">System</span>
                  <strong className="text-xs font-bold capitalize text-indigo-600 dark:text-indigo-400 truncate block">
                    {baseSim.managerStyle.replace("_", " ")}
                  </strong>
                </div>
              </div>
            </div>

            {/* Directors' Box VIP Decisions */}
            <div className="p-4 rounded-xl paper-bg border border-[var(--border-color)] space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-black text-[var(--text-primary)] flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-amber-500" />
                  Directors' Box Decisions
                </span>
                <span className="text-[11px] text-[var(--text-muted)] font-mono tabular-nums">
                  Club Rel: {clubRelDelta >= 0 ? `+${clubRelDelta}` : clubRelDelta}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  disabled={vipUsed.directorLobby || finished}
                  onClick={handleDirectorLobby}
                  className={`p-2.5 rounded-lg border text-left transition-all text-xs ${
                    vipUsed.directorLobby
                      ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
                      : "paper-darker border-[var(--border-color)] hover:border-indigo-500/50 text-[var(--text-primary)]"
                  }`}
                >
                  <Briefcase className="w-3.5 h-3.5 mb-1 text-indigo-500" />
                  <div className="font-bold leading-tight">Lobby Director</div>
                  <div className="text-[10px] text-[var(--text-muted)] mt-0.5">
                    {vipUsed.directorLobby ? "Completed" : "+4 to +6 Rel if 6.8+"}
                  </div>
                </button>

                <button
                  type="button"
                  disabled={vipUsed.briefScouts || finished}
                  onClick={handleBriefScouts}
                  className={`p-2.5 rounded-lg border text-left transition-all text-xs ${
                    vipUsed.briefScouts
                      ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
                      : "paper-darker border-[var(--border-color)] hover:border-amber-500/50 text-[var(--text-primary)]"
                  }`}
                >
                  <Eye className="w-3.5 h-3.5 mb-1 text-amber-500" />
                  <div className="font-bold leading-tight">Brief Scouts</div>
                  <div className="text-[10px] text-[var(--text-muted)] mt-0.5">
                    {vipUsed.briefScouts ? "Completed" : "Sparks rumor if 7.1+"}
                  </div>
                </button>

                <button
                  type="button"
                  disabled={vipUsed.pepTalk || finished}
                  onClick={handlePepTalk}
                  className={`p-2.5 rounded-lg border text-left transition-all text-xs ${
                    vipUsed.pepTalk
                      ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
                      : "paper-darker border-[var(--border-color)] hover:border-emerald-500/50 text-[var(--text-primary)]"
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5 mb-1 text-emerald-500" />
                  <div className="font-bold leading-tight">Touchline Note</div>
                  <div className="text-[10px] text-[var(--text-muted)] mt-0.5">
                    {vipUsed.pepTalk ? "Sent" : "+0.35 Rating & +2 Trust"}
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Lower Tabbed Inspector: Commentary / 22-Man Lineups / Match Summary */}
        <div className="rounded-xl paper-bg border border-[var(--border-color)] overflow-hidden">
          <div className="px-4 py-2 border-b border-[var(--border-color)] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              {[
                { id: "COMMENTARY", label: `Live Feed (${commentaryFeed.length})`, icon: Activity },
                { id: "LINEUPS", label: "Match Lineups & Ratings (22 + Subs)", icon: Users },
                { id: "CLIENT", label: "Tactical Breakdown", icon: BarChart3 },
              ].map((t) => {
                const Icon = t.icon;
                const active = inspectorTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setInspectorTab(t.id as any)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap ${
                      active
                        ? "bg-indigo-600 text-white"
                        : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)]"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            {inspectorTab === "LINEUPS" && (
              <div className="flex items-center gap-1 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setLineupSideTab("HOME")}
                  className={`px-2.5 py-1 rounded border ${
                    lineupSideTab === "HOME"
                      ? "border-indigo-500 bg-indigo-500/15 text-indigo-600 dark:text-indigo-400"
                      : "border-[var(--border-color)] text-[var(--text-muted)]"
                  }`}
                >
                  {fixture.homeClubName}
                </button>
                <button
                  type="button"
                  onClick={() => setLineupSideTab("AWAY")}
                  className={`px-2.5 py-1 rounded border ${
                    lineupSideTab === "AWAY"
                      ? "border-amber-500 bg-amber-500/15 text-amber-600 dark:text-amber-400"
                      : "border-[var(--border-color)] text-[var(--text-muted)]"
                  }`}
                >
                  {fixture.awayClubName}
                </button>
              </div>
            )}
          </div>

          <div className="p-3.5 max-h-60 overflow-y-auto custom-scrollbar">
            {inspectorTab === "COMMENTARY" && (
              <div className="space-y-1.5">
                {commentaryFeed.map((entry, idx) => (
                  <div
                    key={`${entry.minute}_${idx}`}
                    className={`text-xs flex items-start gap-2.5 py-1.5 border-b last:border-b-0 border-[var(--border-color)]/60 ${
                      entry.category === "GOAL"
                        ? "font-bold text-emerald-700 dark:text-emerald-400"
                        : entry.category === "VIP"
                          ? "font-semibold text-indigo-700 dark:text-indigo-300"
                          : entry.category === "CARD"
                            ? "font-semibold text-amber-700 dark:text-amber-400"
                            : "text-[var(--text-secondary)]"
                    }`}
                  >
                    <span className="font-mono tabular-nums font-bold text-[var(--text-muted)] w-8 shrink-0">
                      {entry.minute}'
                    </span>
                    <div className="leading-relaxed">
                      {entry.scoutingTag && (
                        <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)] mr-1.5">
                          [{entry.scoutingTag}]
                        </span>
                      )}
                      <span>{entry.text}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {inspectorTab === "LINEUPS" && (
              <div className="divide-y divide-[var(--border-color)]/60">
                {(lineupSideTab === "HOME" ? sim.homeLineup : sim.awayLineup).map((lp, i) => {
                  const isClients = clientIdsSet.has(lp.playerId);
                  const liveRat = getLivePlayerRating(lp);
                  const isMotm = finished && sim.manOfTheMatchId === lp.playerId;
                  return (
                    <div
                      key={`${lineupSideTab}-${lp.playerId}-${i}`}
                      className={`py-2 px-2 flex items-center justify-between gap-2 text-xs ${
                        isClients ? "bg-emerald-500/8" : ""
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-8 font-mono text-[11px] font-bold text-indigo-600 dark:text-indigo-400 shrink-0">
                          {lp.position}
                        </span>
                        <div className="min-w-0">
                          <div className="font-semibold text-[var(--text-primary)] truncate flex items-center gap-1.5">
                            <span className="truncate">{lp.name}</span>
                            {isClients && (
                              <span className="text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400">
                                CLIENT
                              </span>
                            )}
                            {isMotm && (
                              <span className="text-[10px] font-mono font-bold text-amber-500">
                                ★ MOTM
                              </span>
                            )}
                            {lp.isSub && lp.subbedInMinute && (
                              <span className="text-[10px] font-mono text-violet-500">
                                IN {lp.subbedInMinute}'
                              </span>
                            )}
                            {lp.subbedOutMinute && (
                              <span className="text-[10px] font-mono text-[var(--text-muted)]">
                                OUT {lp.subbedOutMinute}'
                              </span>
                            )}
                            {lp.yellowCard && <span className="inline-block w-2 h-2.5 bg-amber-400" title="Yellow Card" />}
                            {lp.redCard && <span className="inline-block w-2 h-2.5 bg-rose-500" title="Red Card" />}
                          </div>
                          <div className="text-[10px] font-mono tabular-nums text-[var(--text-muted)] truncate">
                            {lp.age}y · {lp.minutesPlayed}'
                            {lp.goals > 0 ? ` · ${lp.goals}G` : ""}
                            {lp.assists > 0 ? ` · ${lp.assists}A` : ""}
                            {(lp.shots || 0) > 0 ? ` · ${lp.shots} Sh` : ""}
                            {(lp.saves || 0) > 0 ? ` · ${lp.saves} Sv` : ""}
                            {(lp.keyPasses || 0) > 0 ? ` · ${lp.keyPasses} KP` : ""}
                            {((lp.tacklesWon || 0) + (lp.interceptions || 0)) > 0
                              ? ` · ${(lp.tacklesWon || 0) + (lp.interceptions || 0)} T+I`
                              : ""}
                            {typeof lp.passAccuracy === "number" ? ` · ${lp.passAccuracy}% Pass` : ""}
                          </div>
                        </div>
                      </div>
                      <span
                        className={`font-mono tabular-nums text-xs font-black px-2 py-0.5 border shrink-0 ${
                          liveRat >= 7.6
                            ? "text-emerald-600 dark:text-emerald-400 border-emerald-500/40 bg-emerald-500/10"
                            : "text-[var(--text-primary)] border-[var(--border-color)] paper-darker"
                        }`}
                      >
                        {liveRat.toFixed(1)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {inspectorTab === "CLIENT" && (
              <div className="space-y-2 text-xs text-[var(--text-secondary)]">
                {sim.tacticalObservations.map((obs, i) => (
                  <div key={i} className="py-1 border-b last:border-b-0 border-[var(--border-color)]/60">
                    {obs}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Full-Time Confirmation Footer */}
        {finished && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-[var(--border-color)]">
            <div className="text-xs text-[var(--text-secondary)] space-y-0.5">
              <div className="font-bold text-[var(--text-primary)]">
                Matchday Debrief Ready{baseSim.manOfTheMatchName ? ` · MOTM: ${baseSim.manOfTheMatchName}` : ""}
              </div>
              <div className="font-mono tabular-nums text-[11px] text-[var(--text-muted)]">
                Client Trust +{Math.max(2, baseSim.trustDelta + (vipUsed.pepTalk ? 2 : 0))} · Club Rel{" "}
                {clubRelDelta >= 0 ? `+${clubRelDelta}` : clubRelDelta}
                {scoutInterestTriggered ? " · Scout Shortlist Triggered" : ""}
              </div>
            </div>
            <button
              type="button"
              onClick={handleConfirmFinish}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs flex items-center justify-center gap-2 transition-colors shadow-md whitespace-nowrap"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Log Full-Time Report & Depart Stadium</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
