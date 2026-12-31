import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Award,
  Binoculars,
  CheckCircle2,
  Clock,
  Crosshair,
  FastForward,
  FileText,
  Focus,
  MapPin,
  MonitorPlay,
  Pause,
  Play,
  SkipForward,
  Sparkles,
  X,
} from "lucide-react";
import type {
  MatchLineupPlayer,
  MatchScoutEvent,
  ScoutCareerSave,
  ScoutFixture,
  ScoutMatchFocusLens,
  ScoutMatchResult,
  ScoutObservationReport,
} from "../../types/scoutCareer";
import {
  finalizeAttendedFixture,
  formatScoutDate,
  getFixtureLineupCandidates,
  simulateScoutFixtureMatch,
} from "../../engine/ScoutCareerEngine";
import { ClubLogo } from "../ClubLogo";
import { CompetitionLogo } from "../CompetitionLogo";
import { playSound } from "../../utils/audio";

interface Props {
  save: ScoutCareerSave;
  fixture: ScoutFixture;
  onClose: () => void;
  onCompleteMatch: (updatedSave: ScoutCareerSave) => void;
  onOpenDossier: (playerId: string, initialTab?: "DOSSIER" | "WRITE_REPORT") => void;
}

const MAX_FOCUS_SLOTS = 4;

const FOCUS_LENS_OPTIONS: Array<{
  id: ScoutMatchFocusLens;
  label: string;
  desc: string;
}> = [
  { id: "BALANCED", label: "Balanced", desc: "General all-phase scouting" },
  { id: "BALL_PROGRESSION", label: "Progression", desc: "Passing, vision & build-up" },
  { id: "DEFENSIVE_STRUCTURE", label: "Defense", desc: "Tackles, positioning & GK" },
  { id: "FINAL_THIRD", label: "Final Third", desc: "Finishing, runs & 1v1 wingers" },
  { id: "YOUTH_MENTALITY", label: "U21 & Mental", desc: "Faster mental/trait reads on U21s" },
];

const POSITION_GROUP_OPTIONS: Array<{
  id: NonNullable<ScoutMatchResult["positionGroupFocus"]>;
  label: string;
  desc: string;
}> = [
  { id: "ALL", label: "Individual Targets", desc: "Track selected players + match standouts" },
  { id: "DEFENSE_GK", label: "GK & Defense", desc: "Observe keepers, centre-backs & full-backs" },
  { id: "MIDFIELD", label: "Midfield Unit", desc: "Observe pivots, #8s & playmakers" },
  { id: "ATTACK_WING", label: "Attack & Wing", desc: "Observe strikers & wide forwards" },
  { id: "U21_PROSPECTS", label: "U21 Prospects", desc: "Prioritize every U21 starter & cameo sub" },
];

const EVENT_TYPE_COLOR: Record<MatchScoutEvent["type"], string> = {
  GOAL: "text-emerald-600 dark:text-emerald-400",
  ASSIST: "text-emerald-600 dark:text-emerald-300",
  BIG_CHANCE: "text-amber-600 dark:text-amber-300",
  SAVE: "text-sky-600 dark:text-sky-400",
  SUB: "text-violet-600 dark:text-violet-300",
  TACTICAL_SHIFT: "text-[var(--accent-primary)]",
  KEY_PASS: "text-cyan-600 dark:text-cyan-300",
  DRIBBLE: "text-teal-600 dark:text-teal-300",
  TACKLE: "text-orange-600 dark:text-orange-300",
  CARD: "text-amber-600 dark:text-amber-400",
  INJURY: "text-rose-600 dark:text-rose-400",
};

const QUICK_SCOUT_TAGS = [
  "Standout Target",
  "High Upside",
  "Needs Re-Watch",
  "Tactical Mismatch",
] as const;

interface PitchPlayerNode {
  playerId: string;
  name: string;
  position: string;
  age: number;
  rating?: number;
  goals?: number;
  isMotm?: boolean;
}

function getShortSurname(name: string): string {
  const parts = name.trim().split(/\s+/);
  const last = parts[parts.length - 1] || name;
  return last.length > 11 ? `${last.slice(0, 10)}.` : last;
}

function computeHalfCoordinates(
  formation: string,
  players: PitchPlayerNode[],
  side: "HOME" | "AWAY",
): Array<PitchPlayerNode & { x: number; y: number }> {
  // Parse formation rows e.g. "4-2-3-1" -> [4, 2, 3, 1]
  const parsed = formation
    .split("-")
    .map((n) => parseInt(n, 10))
    .filter((n) => Number.isFinite(n) && n > 0);
  const lines = parsed.length >= 2 && parsed.reduce((a, b) => a + b, 0) === 10 ? parsed : [4, 3, 3];

  const starters = players.slice(0, 11);
  if (starters.length === 0) return [];

  // Sort starters cleanly from GK -> DEF -> MID -> FWD so formation slots look authentic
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

  const ordered = [...starters].sort((a, b) => posRank(a.position) - posRank(b.position));
  const placed: Array<PitchPlayerNode & { x: number; y: number }> = [];

  // GK
  const gk = ordered[0];
  placed.push({
    ...gk,
    x: side === "HOME" ? 36 : 604,
    y: 180,
  });

  const outfield = ordered.slice(1);
  let cursor = 0;
  const totalLines = lines.length;
  // Home outfield x spans 96..280, Away spans 544..360
  lines.forEach((count, lineIdx) => {
    const t = totalLines === 1 ? 0.5 : lineIdx / (totalLines - 1);
    const x =
      side === "HOME"
        ? 98 + t * 182
        : 542 - t * 182;

    for (let i = 0; i < count && cursor < outfield.length; i++) {
      const p = outfield[cursor++];
      const y =
        count === 1
          ? 180
          : 44 + (i / (count - 1)) * 272;
      placed.push({ ...p, x, y });
    }
  });

  // Any overflow players
  while (cursor < outfield.length) {
    const p = outfield[cursor++];
    placed.push({
      ...p,
      x: side === "HOME" ? 210 : 430,
      y: 70 + (cursor % 4) * 70,
    });
  }

  return placed;
}

const TacticalFormationPitch: React.FC<{
  homeClub: string;
  awayClub: string;
  homeFormation: string;
  awayFormation: string;
  homePlayers: PitchPlayerNode[];
  awayPlayers: PitchPlayerNode[];
  focusedIds: string[];
  clubNeedPositions?: string[];
  highlightedPlayerId?: string;
  latestEvent?: MatchScoutEvent;
  liveBallCoords?: { ballX: number; ballY: number };
  momentumTilt?: number;
  showRatings?: boolean;
  onSelectPlayer: (playerId: string) => void;
}> = ({
  homeClub,
  awayClub,
  homeFormation,
  awayFormation,
  homePlayers,
  awayPlayers,
  focusedIds,
  clubNeedPositions = [],
  highlightedPlayerId,
  latestEvent,
  liveBallCoords,
  momentumTilt = 0,
  showRatings,
  onSelectPlayer,
}) => {
  const shiftX = Math.max(-22, Math.min(22, momentumTilt * 0.48));
  const homeNodes = useMemo(
    () =>
      computeHalfCoordinates(homeFormation, homePlayers, "HOME").map((n) => ({
        ...n,
        x: n.position === "GK" ? n.x : Math.max(66, Math.min(312, n.x + shiftX)),
      })),
    [homeFormation, homePlayers, shiftX],
  );
  const awayNodes = useMemo(
    () =>
      computeHalfCoordinates(awayFormation, awayPlayers, "AWAY").map((n) => ({
        ...n,
        x: n.position === "GK" ? n.x : Math.max(328, Math.min(574, n.x + shiftX)),
      })),
    [awayFormation, awayPlayers, shiftX],
  );

  // Compute live ball & active zone coordinates from live snapshot + latest highlight event
  const ballState = useMemo(() => {
    if (latestEvent) {
      const allNodes = [...homeNodes, ...awayNodes];
      const targetNode = latestEvent.playerId
        ? allNodes.find((n) => n.playerId === latestEvent.playerId)
        : undefined;

      if (targetNode) {
        const isHomeEvent = latestEvent.team === "HOME";
        let x = targetNode.x;
        let y = targetNode.y;
        if (latestEvent.type === "GOAL") {
          x = isHomeEvent ? 592 : 48;
          y = 180 + ((latestEvent.minute % 5) - 2) * 14;
        } else if (latestEvent.type === "BIG_CHANCE") {
          x = isHomeEvent ? 555 : 85;
          y = Math.max(95, Math.min(265, targetNode.y));
        } else if (latestEvent.type === "SAVE") {
          x = isHomeEvent ? 52 : 588;
          y = 180 + ((latestEvent.minute % 3) - 1) * 18;
        } else {
          x = Math.max(36, Math.min(604, targetNode.x + (isHomeEvent ? 18 : -18)));
          y = Math.max(36, Math.min(324, targetNode.y - 6));
        }
        return { x, y, event: latestEvent };
      }
    }

    if (liveBallCoords) {
      const x = 14 + (Math.max(2, Math.min(98, liveBallCoords.ballX)) / 100) * 612;
      const y = 14 + (Math.max(6, Math.min(94, liveBallCoords.ballY)) / 100) * 332;
      return { x, y, event: latestEvent };
    }

    if (!latestEvent) return null;
    const isHome = latestEvent.team === "HOME";
    const x =
      latestEvent.type === "GOAL"
        ? isHome
          ? 590
          : 50
        : latestEvent.type === "BIG_CHANCE"
          ? isHome
            ? 540
            : 100
          : isHome
            ? 385
            : 255;
    const y = 90 + ((latestEvent.minute * 37) % 180);
    return { x, y, event: latestEvent };
  }, [latestEvent, liveBallCoords, homeNodes, awayNodes]);

  const renderNode = (node: PitchPlayerNode & { x: number; y: number }, side: "HOME" | "AWAY", idx: number) => {
    const isFocused = focusedIds.includes(node.playerId);
    const isHighlighted = highlightedPlayerId === node.playerId;
    const matchesNeed = clubNeedPositions.includes(node.position);
    const baseFill = side === "HOME" ? "#10b981" : "#38bdf8";

    return (
      <g
        key={`${side}-${node.playerId}-${idx}`}
        style={{
          transform: `translate(${node.x}px, ${node.y}px)`,
          transition: "transform 340ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
        onClick={() => onSelectPlayer(node.playerId)}
        className="cursor-pointer"
      >
        {matchesNeed && !isFocused && (
          <circle
            r={18}
            fill="none"
            stroke="#f59e0b"
            strokeWidth={1.5}
            strokeDasharray="3 2.5"
            opacity={0.85}
          />
        )}
        {isHighlighted && (
          <circle
            r={23}
            fill="none"
            stroke="#fbbf24"
            strokeWidth={2}
            strokeDasharray="4 2"
            opacity={0.95}
          />
        )}
        {isFocused && (
          <circle
            r={18}
            fill="none"
            stroke="var(--accent-primary)"
            strokeWidth={2.2}
          />
        )}
        <circle
          r={13.5}
          fill={isFocused ? "#18181b" : "#0b1712"}
          stroke={isFocused ? "var(--accent-primary)" : baseFill}
          strokeWidth={isFocused ? 2.2 : 1.6}
        />
        <text
          y={3.5}
          textAnchor="middle"
          fontSize="8.5"
          fontWeight="700"
          fontFamily="monospace"
          fill={isFocused ? "var(--accent-primary)" : "#f4f4f5"}
        >
          {showRatings && typeof node.rating === "number" ? node.rating.toFixed(1) : node.position}
        </text>
        <rect
          x={-30}
          y={16}
          width={60}
          height={13}
          rx={2}
          fill="rgba(9,13,11,0.82)"
        />
        <text
          y={25}
          textAnchor="middle"
          fontSize="8.5"
          fontWeight={isFocused ? "700" : "600"}
          fill={isFocused ? "var(--accent-primary)" : "#e4e4e7"}
        >
          {getShortSurname(node.name)}
        </text>
        {(node.goals || 0) > 0 && (
          <g transform="translate(11, -11)">
            <circle r={6} fill="#10b981" stroke="#052e16" strokeWidth={1} />
            <text
              y={2.8}
              textAnchor="middle"
              fontSize="7.5"
              fontWeight="800"
              fontFamily="monospace"
              fill="#052e16"
            >
              {node.goals}
            </text>
          </g>
        )}
        {node.isMotm && (
          <g transform="translate(-12, -11)">
            <circle r={5.5} fill="#fbbf24" />
            <text
              y={2.5}
              textAnchor="middle"
              fontSize="7"
              fontWeight="900"
              fill="#000"
            >
              ★
            </text>
          </g>
        )}
      </g>
    );
  };

  return (
    <div className="border border-[var(--border-color)] bg-[var(--bg-secondary)]">
      <div className="px-4 py-2 border-b border-[var(--border-color)] flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="flex items-center gap-3 font-mono">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 bg-emerald-500 inline-block" />
            <span className="font-sans font-bold text-[var(--text-primary)]">{homeClub}</span>
            <span className="text-[var(--text-secondary)]">({homeFormation})</span>
          </span>
          <span className="text-[var(--text-secondary)]">vs</span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 bg-sky-400 inline-block" />
            <span className="font-sans font-bold text-[var(--text-primary)]">{awayClub}</span>
            <span className="text-[var(--text-secondary)]">({awayFormation})</span>
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-[10px] text-[var(--text-secondary)]">
          {clubNeedPositions.length > 0 && (
            <span className="inline-flex items-center gap-1.5 text-amber-600 dark:text-amber-400 font-semibold">
              <span className="w-2.5 h-2.5 rounded-full border border-dashed border-amber-500 inline-block" />
              Club Need ({clubNeedPositions.slice(0, 3).join("/")})
            </span>
          )}
          <span>
            {showRatings
              ? "Click any player dot to open dossier"
              : "Click any player dot to toggle Focus Tracking"}
          </span>
        </div>
      </div>
      <div className="p-2.5 bg-[#0a1610]">
        <svg
          viewBox="0 0 640 360"
          className="w-full h-auto max-h-[300px] block select-none"
          role="img"
          aria-label="Interactive tactical formation pitch"
        >
          {/* Pitch turf bands */}
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <rect
              key={i}
              x={i * 80}
              y={0}
              width={80}
              height={360}
              fill={i % 2 === 0 ? "#0e2217" : "#11281c"}
            />
          ))}
          {/* Outer Pitch Lines */}
          <rect
            x={14}
            y={14}
            width={612}
            height={332}
            fill="none"
            stroke="rgba(255,255,255,0.22)"
            strokeWidth={1.5}
          />
          {/* Halfway line & center circle */}
          <line
            x1={320}
            y1={14}
            x2={320}
            y2={346}
            stroke="rgba(255,255,255,0.22)"
            strokeWidth={1.5}
          />
          <circle
            cx={320}
            cy={180}
            r={44}
            fill="none"
            stroke="rgba(255,255,255,0.22)"
            strokeWidth={1.5}
          />
          <circle cx={320} cy={180} r={2.5} fill="rgba(255,255,255,0.35)" />
          {/* Left Penalty Area */}
          <rect
            x={14}
            y={88}
            width={88}
            height={184}
            fill="none"
            stroke="rgba(255,255,255,0.2)"
            strokeWidth={1.3}
          />
          <rect
            x={14}
            y={132}
            width={32}
            height={96}
            fill="none"
            stroke="rgba(255,255,255,0.18)"
            strokeWidth={1.2}
          />
          {/* Right Penalty Area */}
          <rect
            x={538}
            y={88}
            width={88}
            height={184}
            fill="none"
            stroke="rgba(255,255,255,0.2)"
            strokeWidth={1.3}
          />
          <rect
            x={594}
            y={132}
            width={32}
            height={96}
            fill="none"
            stroke="rgba(255,255,255,0.18)"
            strokeWidth={1.2}
          />

          {/* Player Nodes */}
          {homeNodes.map((n, idx) => renderNode(n, "HOME", idx))}
          {awayNodes.map((n, idx) => renderNode(n, "AWAY", idx))}

          {/* Live Action Zone & Animated Match Ball */}
          {ballState && (
            <g
              style={{
                transform: `translate(${ballState.x}px, ${ballState.y}px)`,
                transition: "transform 360ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            >
              <circle
                r={20}
                fill={
                  ballState.event?.type === "GOAL"
                    ? "rgba(16, 185, 129, 0.25)"
                    : "rgba(251, 191, 36, 0.16)"
                }
                stroke={ballState.event?.type === "GOAL" ? "#10b981" : "#fbbf24"}
                strokeWidth={1.4}
                strokeDasharray="3 3"
              />
              <circle r={5.5} fill="#ffffff" stroke="#18181b" strokeWidth={1.6} />
              <circle r={1.8} fill="#18181b" />
            </g>
          )}

          {/* Live Pitch Event Ticker Caption */}
          {ballState?.event && (
            <g transform="translate(320, 26)">
              <rect
                x={-152}
                y={-11}
                width={304}
                height={20}
                rx={2}
                fill="rgba(9, 13, 11, 0.88)"
                stroke="rgba(255, 255, 255, 0.18)"
                strokeWidth={1}
              />
              <text
                y={2.5}
                textAnchor="middle"
                fontSize="9"
                fontWeight="700"
                fontFamily="monospace"
                fill={ballState.event.type === "GOAL" ? "#34d399" : "#fbbf24"}
              >
                {`${ballState.event.minute}' ${ballState.event.type.replace(/_/g, " ")}${
                  ballState.event.playerName ? ` · ${ballState.event.playerName}` : ""
                }`.slice(0, 44)}
              </text>
            </g>
          )}
        </svg>
      </div>
    </div>
  );
};

const MomentumTimelineBar: React.FC<{
  timeline: Array<{ minute: number; homePressure: number; goalTeam?: "HOME" | "AWAY" }>;
  homeClub: string;
  awayClub: string;
  currentMinute?: number;
}> = ({ timeline, homeClub, awayClub, currentMinute }) => {
  if (!timeline || timeline.length === 0) return null;
  return (
    <div className="pt-2 border-t border-[var(--border-color)] space-y-1.5">
      <div className="flex items-center justify-between text-[10px] font-mono text-[var(--text-secondary)]">
        <span className="font-sans font-bold uppercase tracking-wider">
          Match Momentum Flow
        </span>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 bg-emerald-500 inline-block" />
            {homeClub}
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 bg-sky-500 inline-block" />
            {awayClub}
          </span>
        </div>
      </div>
      <div className="relative h-12 bg-[var(--bg-primary)] border border-[var(--border-color)] px-1.5 flex items-center gap-1">
        <div className="absolute inset-x-0 top-1/2 h-px bg-[var(--border-color)] pointer-events-none" />
        <div className="absolute inset-y-0 left-1/2 w-px border-l border-dashed border-[var(--border-color)] pointer-events-none" />
        {timeline.map((slot) => {
          const isFuture = typeof currentMinute === "number" && slot.minute > currentMinute;
          const mag = Math.min(20, Math.max(3, Math.round((Math.abs(slot.homePressure) / 100) * 20)));
          const isHomeDom = slot.homePressure >= 0;
          return (
            <div
              key={slot.minute}
              className="flex-1 h-full flex flex-col items-center justify-center relative"
              title={`${slot.minute}': ${
                isHomeDom ? homeClub : awayClub
              } pressure (${Math.abs(slot.homePressure)}%)`}
            >
              {!isFuture && (
                <div
                  className={`w-full max-w-[14px] transition-all duration-300 ${
                    isHomeDom ? "bg-emerald-500/80 self-center" : "bg-sky-500/80 self-center"
                  }`}
                  style={{
                    height: `${mag}px`,
                    transform: isHomeDom
                      ? `translateY(-${mag / 2}px)`
                      : `translateY(${mag / 2}px)`,
                  }}
                />
              )}
              {!isFuture && slot.goalTeam && (
                <span
                  className={`absolute w-1.5 h-1.5 rounded-full ${
                    slot.goalTeam === "HOME"
                      ? "top-0.5 bg-amber-400"
                      : "bottom-0.5 bg-amber-400"
                  }`}
                  title={`${slot.minute}' GOAL`}
                />
              )}
            </div>
          );
        })}
      </div>
      <div className="flex items-center justify-between text-[9px] font-mono text-[var(--text-secondary)]">
        <span>0'</span>
        <span>HT (45')</span>
        <span>90'</span>
      </div>
    </div>
  );
};

const StatBarRow: React.FC<{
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
        <span className="font-sans text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
          {label}
        </span>
        <span className="font-bold text-[var(--text-primary)]">{awayVal}</span>
      </div>
      <div className="h-1.5 w-full bg-[var(--bg-primary)] border border-[var(--border-color)] flex overflow-hidden">
        <div
          className="h-full bg-[var(--accent-primary)] transition-all duration-300"
          style={{ width: `${clamped}%` }}
        />
        <div className="h-full flex-1 bg-sky-500/60" />
      </div>
    </div>
  );
};

export const ScoutMatchAttendanceModal: React.FC<Props> = ({
  save,
  fixture,
  onClose,
  onCompleteMatch,
  onOpenDossier,
}) => {
  const [focusedIds, setFocusedIds] = useState<string[]>(
    fixture.result?.focusedPlayerIds || [],
  );
  const [focusLens, setFocusLens] = useState<ScoutMatchFocusLens>(
    fixture.result?.focusLens || "BALANCED",
  );
  const [positionGroupFocus, setPositionGroupFocus] = useState<
    NonNullable<ScoutMatchResult["positionGroupFocus"]>
  >(fixture.result?.positionGroupFocus || "ALL");
  const [completedFixture, setCompletedFixture] = useState<ScoutFixture | null>(
    fixture.completed && fixture.result ? fixture : null,
  );
  const [generatedReports, setGeneratedReports] = useState<ScoutObservationReport[]>([]);

  // Live Matchday Playback State
  const [liveResult, setLiveResult] = useState<ScoutMatchResult | null>(null);
  const [liveMinute, setLiveMinute] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isHalfTimePause, setIsHalfTimePause] = useState<boolean>(false);
  const [isRemoteMode, setIsRemoteMode] = useState<boolean>(false);
  const [playSpeed, setPlaySpeed] = useState<1 | 3>(1);
  const [liveSideTab, setLiveSideTab] = useState<"HOME" | "AWAY">("HOME");
  const [liveScoutNotes, setLiveScoutNotes] = useState<Record<string, string>>({});

  const finalizedRef = useRef(false);
  const htPausedRef = useRef(false);
  const isRemoteModeRef = useRef(false);
  isRemoteModeRef.current = isRemoteMode;
  const focusedIdsRef = useRef<string[]>(focusedIds);
  focusedIdsRef.current = focusedIds;
  const focusLensRef = useRef<ScoutMatchFocusLens>(focusLens);
  focusLensRef.current = focusLens;
  const positionGroupFocusRef = useRef<NonNullable<ScoutMatchResult["positionGroupFocus"]>>(positionGroupFocus);
  positionGroupFocusRef.current = positionGroupFocus;
  const liveScoutNotesRef = useRef<Record<string, string>>(liveScoutNotes);
  liveScoutNotesRef.current = liveScoutNotes;

  const lineups = useMemo(
    () => getFixtureLineupCandidates(fixture, save.players),
    [fixture, save.players],
  );

  const homeProfile = save.clubProfiles[fixture.homeClub];
  const awayProfile = save.clubProfiles[fixture.awayClub];
  const homeFormation = homeProfile?.formation || "4-3-3";
  const awayFormation = awayProfile?.formation || "4-2-3-1";

  const employerClubName = save.employment.clubName;
  const employerWeakPositions = useMemo(() => {
    if (!employerClubName) return [] as string[];
    const prof = save.clubProfiles[employerClubName];
    if (!prof) return [] as string[];
    const set = new Set<string>([
      ...(prof.weakPositions || []),
      ...prof.priorityNeeds.map((n) => n.position),
    ]);
    return Array.from(set);
  }, [employerClubName, save.clubProfiles]);

  const toggleFocus = useCallback((playerId: string) => {
    playSound("click");
    setFocusedIds((prev) => {
      if (prev.includes(playerId)) return prev.filter((id) => id !== playerId);
      if (prev.length >= MAX_FOCUS_SLOTS) return [...prev.slice(1), playerId];
      return [...prev, playerId];
    });
  }, []);

  const toggleQuickTag = useCallback((playerId: string, tag: string) => {
    playSound("click");
    setLiveScoutNotes((prev) => {
      const existing = prev[playerId]
        ? prev[playerId].split(" · ").filter(Boolean)
        : [];
      const next = existing.includes(tag)
        ? existing.filter((t) => t !== tag)
        : [...existing, tag];
      return {
        ...prev,
        [playerId]: next.join(" · "),
      };
    });
  }, []);

  const commitFullTime = useCallback(
    (
      simResult: ScoutMatchResult,
      focusList: string[],
      lens: ScoutMatchFocusLens,
      remoteOverride?: boolean,
    ) => {
      if (finalizedRef.current) return;
      finalizedRef.current = true;
      setIsPlaying(false);
      setIsHalfTimePause(false);
      setLiveMinute(90);
      const outcome = finalizeAttendedFixture(
        save,
        fixture.id,
        simResult,
        focusList,
        lens,
        liveScoutNotesRef.current,
        remoteOverride ?? isRemoteModeRef.current,
        positionGroupFocusRef.current,
      );
      setCompletedFixture(outcome.fixture);
      setGeneratedReports(outcome.generatedReports);
      setLiveResult(null);
      onCompleteMatch(outcome.updatedSave);
    },
    [save, fixture.id, onCompleteMatch],
  );

  const handleStartLiveMatch = (remote: boolean = false) => {
    playSound("click");
    finalizedRef.current = false;
    htPausedRef.current = false;
    setIsHalfTimePause(false);
    setIsRemoteMode(remote);
    isRemoteModeRef.current = remote;
    const activeFocus = remote ? focusedIds.slice(0, 2) : focusedIds;
    if (remote && focusedIds.length > 2) setFocusedIds(activeFocus);
    const sim = simulateScoutFixtureMatch(save, fixture.id, activeFocus);
    setLiveResult(sim);
    setLiveMinute(1);
    setIsPlaying(true);
  };

  const handleInstantFullTime = () => {
    playSound("click");
    finalizedRef.current = false;
    setIsRemoteMode(false);
    isRemoteModeRef.current = false;
    const sim = simulateScoutFixtureMatch(save, fixture.id, focusedIds);
    commitFullTime(sim, focusedIds, focusLens, false);
  };

  // Match Clock Interval (with automatic interactive pause at 45' Half-Time)
  useEffect(() => {
    if (!liveResult || !isPlaying) return;
    const stepMs = playSpeed === 3 ? 110 : 290;
    const timer = window.setInterval(() => {
      setLiveMinute((prev) => {
        const next = Math.min(90, prev + 2);
        if (!htPausedRef.current && prev < 45 && next >= 45) {
          htPausedRef.current = true;
          setIsPlaying(false);
          setIsHalfTimePause(true);
          return 45;
        }
        return next;
      });
    }, stepMs);
    return () => window.clearInterval(timer);
  }, [liveResult, isPlaying, playSpeed]);

  // Finalize automatically at 90'
  useEffect(() => {
    if (liveResult && liveMinute >= 90 && !finalizedRef.current) {
      const doneTimer = window.setTimeout(() => {
        commitFullTime(liveResult, focusedIdsRef.current, focusLensRef.current);
      }, 380);
      return () => window.clearTimeout(doneTimer);
    }
  }, [liveResult, liveMinute, commitFullTime]);

  const result = completedFixture?.result;
  const totalFunds = save.profile.travelBudget + save.profile.personalFunds;
  const canAfford = totalFunds >= fixture.travelCost;

  // Derived Live Telemetry up to liveMinute (true event-driven snapshots when available)
  const liveTelemetry = useMemo(() => {
    if (!liveResult) return null;
    const progress = Math.max(0.05, Math.min(1, liveMinute / 90));
    const visibleEvents = liveResult.events.filter((e) => e.minute <= liveMinute);
    const snap = liveResult.minuteSnapshots?.[Math.min(liveMinute, liveResult.minuteSnapshots.length - 1)];

    const homeGoals = snap ? snap.homeScore : visibleEvents.filter((e) => e.type === "GOAL" && e.team === "HOME").length;
    const awayGoals = snap ? snap.awayScore : visibleEvents.filter((e) => e.type === "GOAL" && e.team === "AWAY").length;

    const hPossLive = snap
      ? snap.homePossession
      : Math.round(50 + ((liveResult.homePossession ?? 50) - 50) * Math.min(1, progress * 1.15));
    const aPossLive = 100 - hPossLive;

    const hShots = snap ? snap.homeShots : Math.max(homeGoals, Math.round((liveResult.homeShots ?? 10) * progress));
    const aShots = snap ? snap.awayShots : Math.max(awayGoals, Math.round((liveResult.awayShots ?? 10) * progress));
    const hSoT = snap ? snap.homeShotsOnTarget : Math.max(homeGoals, Math.round((liveResult.homeShotsOnTarget ?? 4) * progress));
    const aSoT = snap ? snap.awayShotsOnTarget : Math.max(awayGoals, Math.round((liveResult.awayShotsOnTarget ?? 4) * progress));
    const hXG = snap ? snap.homeXG : Number(((liveResult.homeXG ?? 1.1) * progress).toFixed(2));
    const aXG = snap ? snap.awayXG : Number(((liveResult.awayXG ?? 1.0) * progress).toFixed(2));
    const hPasses = snap ? snap.homePasses : Math.round((liveResult.homePasses ?? 410) * progress);
    const aPasses = snap ? snap.awayPasses : Math.round((liveResult.awayPasses ?? 390) * progress);
    const hPassAcc = snap ? snap.homePassAccuracy : (liveResult.homePassAccuracy ?? 80);
    const aPassAcc = snap ? snap.awayPassAccuracy : (liveResult.awayPassAccuracy ?? 79);
    const hTackles = snap ? snap.homeTackles : Math.round((liveResult.homeTackles ?? 14) * progress);
    const aTackles = snap ? snap.awayTackles : Math.round((liveResult.awayTackles ?? 14) * progress);

    const latestEvent = visibleEvents[visibleEvents.length - 1];
    const latestEventPlayerId = latestEvent?.playerId;

    const getPlayerLiveRating = (lp: MatchLineupPlayer): number => {
      if (lp.minuteRatings && lp.minuteRatings.length > 0) {
        const idx = Math.min(lp.minuteRatings.length - 1, Math.floor(liveMinute / 5));
        return lp.minuteRatings[idx] ?? lp.rating;
      }
      const pEvents = visibleEvents.filter((e) => e.playerId === lp.playerId);
      let r = 6.4;
      for (const pe of pEvents) {
        if (pe.type === "GOAL") r += 0.85;
        else if (pe.type === "ASSIST") r += 0.5;
        else if (pe.type === "SAVE") r += 0.22;
        else if (pe.type === "KEY_PASS" || pe.type === "DRIBBLE" || pe.type === "TACKLE") r += 0.14;
        else if (pe.type === "CARD") r -= 0.3;
      }
      return Number(Math.max(4.8, Math.min(9.9, r)).toFixed(1));
    };

    return {
      visibleEvents: [...visibleEvents].reverse(),
      homeGoals,
      awayGoals,
      hPossLive,
      aPossLive,
      hShots,
      aShots,
      hSoT,
      aSoT,
      hXG,
      aXG,
      hPasses,
      aPasses,
      hPassAcc,
      aPassAcc,
      hTackles,
      aTackles,
      liveBallCoords: snap ? { ballX: snap.ballX, ballY: snap.ballY } : undefined,
      momentumTilt: snap ? snap.momentum : 0,
      latestEvent,
      latestEventPlayerId,
      getPlayerLiveRating,
    };
  }, [liveResult, liveMinute]);

  const renderLensSelector = () => (
    <div className="border border-[var(--border-color)] bg-[var(--bg-secondary)] p-3.5 space-y-3">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-primary)] flex items-center gap-1.5">
            <Focus className="w-3.5 h-3.5" />
            Scout Observation Lens
          </span>
          <span className="text-[11px] text-[var(--text-secondary)]">
            {FOCUS_LENS_OPTIONS.find((l) => l.id === focusLens)?.desc}
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
          {FOCUS_LENS_OPTIONS.map((opt) => {
            const active = focusLens === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  playSound("click");
                  setFocusLens(opt.id);
                }}
                className={`px-2.5 py-2 text-xs font-bold uppercase tracking-wider border text-center whitespace-nowrap transition-colors ${
                  active
                    ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/15 text-[var(--accent-primary)]"
                    : "border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="pt-2.5 border-t border-[var(--border-color)] space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-primary)]">
            Position Group Focus
          </span>
          <span className="text-[11px] text-[var(--text-secondary)]">
            {POSITION_GROUP_OPTIONS.find((g) => g.id === positionGroupFocus)?.desc}
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
          {POSITION_GROUP_OPTIONS.map((opt) => {
            const active = positionGroupFocus === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  playSound("click");
                  setPositionGroupFocus(opt.id);
                }}
                className={`px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider border text-center whitespace-nowrap transition-colors ${
                  active
                    ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 text-[var(--accent-primary)]"
                    : "border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  const renderTacticalMatchupStrip = () => {
    if (!homeProfile?.tacticalBlueprint && !awayProfile?.tacticalBlueprint) return null;
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
        {[
          { sideKey: "HOME", club: fixture.homeClub, prof: homeProfile, form: homeFormation, accent: "text-emerald-600 dark:text-emerald-400" },
          { sideKey: "AWAY", club: fixture.awayClub, prof: awayProfile, form: awayFormation, accent: "text-sky-600 dark:text-sky-400" },
        ].map((side) => (
          <div
            key={`${side.sideKey}-${side.club}`}
            className="px-3.5 py-2.5 border border-[var(--border-color)] bg-[var(--bg-secondary)] flex items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <div className="font-bold truncate">
                <span className={`font-mono mr-1.5 ${side.accent}`}>{side.form}</span>
                {side.club}
              </div>
              <div className="text-[11px] text-[var(--text-secondary)] truncate mt-0.5">
                {side.prof?.tacticalBlueprint?.buildUpStyle || side.prof?.tacticalPhilosophy || "Balanced approach"}
              </div>
              {side.prof?.seasonObjectives?.primaryGoal && (
                <div className="text-[10px] text-[var(--text-secondary)] truncate mt-0.5">
                  Goal: <span className="font-semibold text-[var(--text-primary)]">{side.prof.seasonObjectives.primaryGoal}</span>
                  {side.prof.seasonObjectives.boardPressure !== "CALM" && (
                    <span
                      className={`ml-1.5 font-mono font-bold uppercase ${
                        side.prof.seasonObjectives.boardPressure === "CRITICAL"
                          ? "text-red-600 dark:text-red-400"
                          : "text-amber-600 dark:text-amber-400"
                      }`}
                    >
                      · {side.prof.seasonObjectives.boardPressure.replace(/_/g, " ")}
                    </span>
                  )}
                </div>
              )}
            </div>
            {side.prof?.seasonObjectives && (
              <div className="text-right font-mono tabular-nums text-[10px] text-[var(--text-secondary)] shrink-0">
                <div className="font-bold text-[var(--text-primary)]">
                  #{side.prof.seasonObjectives.currentLeaguePos} · {side.prof.seasonObjectives.points} pts
                </div>
                <div>{side.prof.tacticalBlueprint?.pressingIntensity.split(" ")[0] || "Mid"} Press</div>
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };

  const renderPostMatchLineupTable = (
    sideKey: "HOME" | "AWAY",
    teamName: string,
    formation: string | undefined,
    lineup: MatchLineupPlayer[],
    matchRes: ScoutMatchResult,
  ) => (
    <div
      key={`${sideKey}-${teamName}`}
      className="border border-[var(--border-color)] bg-[var(--bg-secondary)]"
    >
      <div className="px-4 py-2.5 border-b border-[var(--border-color)] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <ClubLogo clubName={teamName} year={save.currentDate.year} className="w-5 h-5 object-contain shrink-0" />
          <span className="text-xs font-bold uppercase tracking-wider truncate">
            {teamName}
          </span>
          {formation && (
            <span className="text-[10px] font-mono text-[var(--text-secondary)]">
              ({formation})
            </span>
          )}
        </div>
        <span className="text-[10px] text-[var(--text-secondary)] shrink-0">
          Click observed player for dossier
        </span>
      </div>
      <div className="divide-y divide-[var(--border-color)]">
        {lineup.map((lp, lpIdx) => {
          const wasFocused = matchRes.focusedPlayerIds.includes(lp.playerId);
          const isMotm = matchRes.manOfTheMatchId === lp.playerId;
          const isStandout = matchRes.standoutPlayerIds.includes(lp.playerId);
          const known = Boolean(save.knowledge[lp.playerId]);

          const statParts: string[] = [`${lp.minutesPlayed}'`];
          if (lp.goals > 0) statParts.push(`${lp.goals}G`);
          if (lp.assists > 0) statParts.push(`${lp.assists}A`);
          if ((lp.shots || 0) > 0) {
            statParts.push(`${lp.shots} Sh${typeof lp.shotsOnTarget === "number" ? `(${lp.shotsOnTarget})` : ""}`);
          }
          if (lp.position === "GK" && (lp.saves || 0) > 0) statParts.push(`${lp.saves} Sv`);
          if ((lp.xg || 0) >= 0.1 || (lp.xa || 0) >= 0.1) {
            statParts.push(`${(lp.xg || 0).toFixed(2)}xG/${(lp.xa || 0).toFixed(2)}xA`);
          }
          if ((lp.keyPasses || 0) > 0) statParts.push(`${lp.keyPasses} KP`);
          const defActions = (lp.tacklesWon || 0) + (lp.interceptions || 0);
          if (defActions > 0) statParts.push(`${defActions} T+I`);
          const clrRec = (lp.clearances || 0) + (lp.recoveries || 0);
          if (clrRec > 0) statParts.push(`${clrRec} Clr/Rec`);
          if ((lp.duelsWon || 0) > 0) statParts.push(`${lp.duelsWon} Duels`);
          if ((lp.dribbles || 0) > 0) statParts.push(`${lp.dribbles} Drb`);
          if (typeof lp.passAccuracy === "number") statParts.push(`${lp.passAccuracy}% Pass`);

          return (
            <button
              key={`${sideKey}-${lp.playerId}-${lpIdx}`}
              type="button"
              onClick={() => {
                if (known) {
                  playSound("click");
                  onOpenDossier(lp.playerId);
                }
              }}
              disabled={!known}
              className={`w-full px-4 py-2 flex items-center justify-between gap-2 text-left transition-colors ${
                known
                  ? "hover:bg-[var(--bg-primary)] cursor-pointer"
                  : "opacity-65 cursor-default"
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 font-mono text-[11px] font-bold text-[var(--accent-primary)] shrink-0">
                  {lp.position}
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate flex items-center gap-1.5">
                    <span className="truncate">{lp.name}</span>
                    {isMotm && (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-mono font-bold uppercase text-amber-600 dark:text-amber-300 shrink-0">
                        <Award className="w-3 h-3" />
                        MOTM
                      </span>
                    )}
                    {wasFocused && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" />
                    )}
                    {lp.yellowCard && (
                      <span
                        className="inline-block w-2 h-2.5 bg-amber-400 shrink-0"
                        title="Yellow Card"
                      />
                    )}
                    {lp.isSub && lp.subbedInMinute && (
                      <span className="text-[10px] font-mono text-violet-600 dark:text-violet-300 shrink-0">
                        SUB {lp.subbedInMinute}'
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-[var(--text-secondary)] truncate font-mono tabular-nums">
                    {lp.age}y · {statParts.join(" · ")}
                    {isStandout && !isMotm ? " · Standout" : ""}
                  </div>
                </div>
              </div>
              <span
                className={`font-mono tabular-nums text-xs font-bold shrink-0 px-1.5 py-0.5 border ${
                  lp.rating >= 7.8
                    ? "text-emerald-700 dark:text-emerald-400 border-emerald-500/40 bg-emerald-500/10"
                    : lp.rating >= 6.8
                      ? "text-[var(--text-primary)] border-[var(--border-color)] bg-[var(--bg-primary)]"
                      : "text-amber-700 dark:text-amber-400 border-amber-500/35 bg-amber-500/10"
                }`}
              >
                {lp.rating.toFixed(1)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
      <div className="scout-theme-shell scout-modal-frame w-full max-w-6xl max-h-[92vh] flex flex-col border border-[var(--border-color)] overflow-hidden">
        {/* Modal Header */}
        <div className="scout-command-header px-5 py-4 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <CompetitionLogo
              competitionName={fixture.competition}
              year={save.currentDate.year}
              className="w-8 h-8 object-contain shrink-0"
            />
            <div className="min-w-0">
              <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--accent-primary)] truncate">
                {fixture.competition} · {fixture.competitionType.replace(/_/g, " ")}
              </div>
              <div className="text-base sm:text-lg font-bold truncate">
                {fixture.homeClub} vs {fixture.awayClub}
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-[var(--text-secondary)] mt-0.5">
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {formatScoutDate(fixture.date)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {fixture.venue}
                </span>
                <span className="font-mono tabular-nums">
                  Trip Cost: €{fixture.travelCost.toLocaleString()}
                  {fixture.travelCost >= 450
                    ? ` (Transport €${Math.round(fixture.travelCost * 0.65).toLocaleString()} + Lodging €${Math.round(fixture.travelCost * 0.35).toLocaleString()})`
                    : " (Local Travel)"}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              if (liveResult && !finalizedRef.current) {
                commitFullTime(liveResult, focusedIdsRef.current, focusLensRef.current);
              } else {
                onClose();
              }
            }}
            className="p-2 border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] shrink-0"
            aria-label="Close match scouting modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* ==================== PHASE 1: PRE-MATCH ==================== */}
          {!liveResult && !result && (
            <>
              <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
                    <Crosshair className="w-4 h-4 text-[var(--accent-primary)]" />
                    Pre-Match Focus Targets ({focusedIds.length}/{MAX_FOCUS_SLOTS})
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] mt-1">
                    Click players on the tactical pitch or lineups below to track them closely, choose your Scout Observation Lens, then kick off live. Focused targets unlock +2 scouting stages & deep match analytics.
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0 flex-wrap">
                  <button
                    type="button"
                    onClick={() => handleStartLiveMatch(false)}
                    disabled={!canAfford}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold uppercase tracking-widest bg-[var(--accent-primary)] text-[var(--accent-foreground)] hover:opacity-90 whitespace-nowrap disabled:opacity-40"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    {canAfford ? "Attend Stadium Live" : "Insufficient Funds"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStartLiveMatch(true)}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-bold uppercase tracking-wider border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] whitespace-nowrap"
                    title="Observe remotely via match feed (€0 travel, up to 2 focus targets, +1 stage)"
                  >
                    <MonitorPlay className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                    Watch Remotely (€0)
                  </button>
                  <button
                    type="button"
                    onClick={handleInstantFullTime}
                    disabled={!canAfford}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-bold uppercase tracking-wider border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] whitespace-nowrap disabled:opacity-40"
                    title="Simulate directly to full-time scouting report"
                  >
                    <SkipForward className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                    Instant FT
                  </button>
                </div>
              </div>

              {renderLensSelector()}
              {renderTacticalMatchupStrip()}

              {/* Interactive Pre-Match 2D Formation Pitch */}
              <TacticalFormationPitch
                homeClub={fixture.homeClub}
                awayClub={fixture.awayClub}
                homeFormation={homeFormation}
                awayFormation={awayFormation}
                homePlayers={lineups.homePlayers.map((p) => ({
                  playerId: p.id,
                  name: p.name,
                  position: p.position,
                  age: p.age,
                }))}
                awayPlayers={lineups.awayPlayers.map((p) => ({
                  playerId: p.id,
                  name: p.name,
                  position: p.position,
                  age: p.age,
                }))}
                focusedIds={focusedIds}
                clubNeedPositions={employerWeakPositions}
                onSelectPlayer={toggleFocus}
              />

              {/* Pre-Match Starting XIs + Bench */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {[
                  {
                    team: fixture.homeClub,
                    formation: homeFormation,
                    starters: lineups.homePlayers,
                    bench: lineups.homeBench,
                    label: "Home XI",
                  },
                  {
                    team: fixture.awayClub,
                    formation: awayFormation,
                    starters: lineups.awayPlayers,
                    bench: lineups.awayBench,
                    label: "Away XI",
                  },
                ].map((side) => (
                  <div
                    key={side.label}
                    className="border border-[var(--border-color)] bg-[var(--bg-secondary)]"
                  >
                    <div className="px-4 py-3 border-b border-[var(--border-color)] flex items-center justify-between">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <ClubLogo
                          clubName={side.team}
                          year={save.currentDate.year}
                          className="w-6 h-6 object-contain shrink-0"
                        />
                        <span className="text-sm font-bold truncate">{side.team}</span>
                      </div>
                      <span className="text-[11px] font-mono uppercase text-[var(--accent-primary)]">
                        {side.label} · {side.formation}
                      </span>
                    </div>

                    <div className="divide-y divide-[var(--border-color)]">
                      {side.starters.map((p, pIdx) => {
                        const isFocused = focusedIds.includes(p.id);
                        const k = save.knowledge[p.id];
                        return (
                          <button
                            key={`${side.label}-starter-${p.id}-${pIdx}`}
                            type="button"
                            onClick={() => toggleFocus(p.id)}
                            className={`w-full px-4 py-2 flex items-center justify-between gap-3 text-left transition-colors ${
                              isFocused
                                ? "bg-[var(--accent-primary)]/12"
                                : "hover:bg-[var(--bg-primary)]"
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span className="w-9 text-[11px] font-mono font-bold text-[var(--accent-primary)] shrink-0">
                                {p.position}
                              </span>
                              <div className="min-w-0">
                                <div className="text-xs font-semibold truncate flex items-center gap-1.5">
                                  <span>{p.name}</span>
                                  {p.age <= 20 && (
                                    <span className="text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400">
                                      U20
                                    </span>
                                  )}
                                  {employerWeakPositions.includes(p.position) && (
                                    <span className="text-[10px] font-mono font-bold uppercase text-amber-600 dark:text-amber-400">
                                      CLUB NEED
                                    </span>
                                  )}
                                </div>
                                <div className="text-[11px] text-[var(--text-secondary)] truncate font-mono tabular-nums">
                                  {p.age}y · {p.nationality}
                                  {p.seasonApps > 0
                                    ? ` · ${p.seasonApps} apps (${p.seasonGoals}G/${p.seasonAssists}A · ${(p.form ?? p.avgMatchRating).toFixed(1)})`
                                    : ""}
                                  {k
                                    ? ` · Stage ${k.knowledgeStage} (${k.estOvrMin}–${k.estOvrMax})`
                                    : " · Unscouted"}
                                </div>
                              </div>
                            </div>
                            <span
                              className={`text-[10px] font-bold uppercase tracking-wider whitespace-nowrap shrink-0 ${
                                isFocused
                                  ? "text-[var(--accent-primary)]"
                                  : "text-[var(--text-secondary)]"
                              }`}
                            >
                              {isFocused ? "Focused ✓" : "Focus"}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {side.bench.length > 0 && (
                      <div className="border-t border-[var(--border-color)] bg-[var(--bg-primary)]/50">
                        <div className="px-4 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                          Matchday Substitutes ({side.bench.length})
                        </div>
                        <div className="divide-y divide-[var(--border-color)]/60">
                          {side.bench.map((p, bIdx) => {
                            const isFocused = focusedIds.includes(p.id);
                            return (
                              <button
                                key={`${side.label}-bench-${p.id}-${bIdx}`}
                                type="button"
                                onClick={() => toggleFocus(p.id)}
                                className={`w-full px-4 py-1.5 flex items-center justify-between gap-2 text-left text-xs ${
                                  isFocused
                                    ? "bg-[var(--accent-primary)]/12"
                                    : "hover:bg-[var(--bg-primary)]"
                                }`}
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <span className="w-9 text-[10px] font-mono text-[var(--text-secondary)] shrink-0">
                                    {p.position}
                                  </span>
                                  <span className="truncate font-medium">
                                    {p.name}{" "}
                                    <span className="text-[10px] text-[var(--text-secondary)]">
                                      ({p.age}y · {p.nationality})
                                    </span>
                                  </span>
                                </div>
                                <span
                                  className={`text-[10px] font-bold uppercase ${
                                    isFocused
                                      ? "text-[var(--accent-primary)]"
                                      : "text-[var(--text-secondary)]"
                                  }`}
                                >
                                  {isFocused ? "Focused ✓" : "Watch"}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}

          {/* ==================== PHASE 2: LIVE MATCHDAY OBSERVATION ==================== */}
          {liveResult && liveTelemetry && (
            <>
              {/* Live Scoreboard & Playback Controls */}
              <div className="p-4 sm:p-5 border border-[var(--accent-primary)]/50 bg-[var(--bg-secondary)] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="text-[11px] font-mono font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
                    MATCH CLOCK · {liveMinute >= 90 ? "FULL TIME" : liveMinute === 45 ? "HALF TIME" : `${liveMinute}'`} · LENS: {FOCUS_LENS_OPTIONS.find((l) => l.id === focusLens)?.label}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        playSound("click");
                        setIsHalfTimePause(false);
                        setIsPlaying((p) => !p);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold uppercase border border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] whitespace-nowrap"
                    >
                      {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      {isPlaying ? "Pause" : isHalfTimePause ? "Start 2nd Half" : "Resume"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playSound("click");
                        setPlaySpeed((s) => (s === 1 ? 3 : 1));
                      }}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 text-[11px] font-mono font-bold border whitespace-nowrap ${
                        playSpeed === 3
                          ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/15 text-[var(--accent-primary)]"
                          : "border-[var(--border-color)] bg-[var(--bg-primary)]"
                      }`}
                    >
                      <FastForward className="w-3.5 h-3.5" />
                      {playSpeed}x
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playSound("click");
                        commitFullTime(liveResult, focusedIdsRef.current, focusLensRef.current);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold uppercase bg-[var(--accent-primary)] text-[var(--accent-foreground)] hover:opacity-90 whitespace-nowrap"
                    >
                      <SkipForward className="w-3.5 h-3.5" />
                      Skip to FT
                    </button>
                  </div>
                </div>

                {/* Live Score Header */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3 flex-1 justify-end sm:justify-start">
                    <ClubLogo clubName={fixture.homeClub} year={save.currentDate.year} className="w-9 h-9 object-contain" />
                    <div>
                      <div className="text-base sm:text-lg font-bold">{fixture.homeClub}</div>
                      <div className="text-[10px] font-mono text-[var(--text-secondary)]">
                        {liveResult.homeFormation || homeFormation}
                      </div>
                    </div>
                  </div>
                  <div className="px-5 py-2 border border-[var(--border-color)] bg-[var(--bg-primary)] font-mono tabular-nums text-2xl font-black tracking-wider">
                    {liveTelemetry.homeGoals} — {liveTelemetry.awayGoals}
                  </div>
                  <div className="flex items-center gap-3 flex-1 justify-start sm:justify-end">
                    <div className="text-right">
                      <div className="text-base sm:text-lg font-bold">{fixture.awayClub}</div>
                      <div className="text-[10px] font-mono text-[var(--text-secondary)]">
                        {liveResult.awayFormation || awayFormation}
                      </div>
                    </div>
                    <ClubLogo clubName={fixture.awayClub} year={save.currentDate.year} className="w-9 h-9 object-contain" />
                  </div>
                </div>

                {/* Minute Progress Bar */}
                <div className="h-2 w-full bg-[var(--bg-primary)] border border-[var(--border-color)] overflow-hidden">
                  <div
                    className="h-full bg-[var(--accent-primary)] transition-all duration-200"
                    style={{ width: `${Math.min(100, (liveMinute / 90) * 100)}%` }}
                  />
                </div>

                {/* Live Telemetry Comparison */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 pt-1">
                  <StatBarRow
                    label="Possession"
                    homeVal={`${liveTelemetry.hPossLive}%`}
                    awayVal={`${liveTelemetry.aPossLive}%`}
                    homePct={liveTelemetry.hPossLive}
                  />
                  <StatBarRow
                    label="Shots (On Target)"
                    homeVal={`${liveTelemetry.hShots} (${liveTelemetry.hSoT})`}
                    awayVal={`${liveTelemetry.aShots} (${liveTelemetry.aSoT})`}
                    homePct={
                      liveTelemetry.hShots + liveTelemetry.aShots > 0
                        ? (liveTelemetry.hShots / (liveTelemetry.hShots + liveTelemetry.aShots)) * 100
                        : 50
                    }
                  />
                  <StatBarRow
                    label="Expected Goals (xG)"
                    homeVal={liveTelemetry.hXG.toFixed(2)}
                    awayVal={liveTelemetry.aXG.toFixed(2)}
                    homePct={
                      liveTelemetry.hXG + liveTelemetry.aXG > 0
                        ? (liveTelemetry.hXG / (liveTelemetry.hXG + liveTelemetry.aXG)) * 100
                        : 50
                    }
                  />
                  <StatBarRow
                    label="Passes (Accuracy)"
                    homeVal={`${liveTelemetry.hPasses} (${liveTelemetry.hPassAcc}%)`}
                    awayVal={`${liveTelemetry.aPasses} (${liveTelemetry.aPassAcc}%)`}
                    homePct={
                      liveTelemetry.hPasses + liveTelemetry.aPasses > 0
                        ? (liveTelemetry.hPasses / (liveTelemetry.hPasses + liveTelemetry.aPasses)) * 100
                        : 50
                    }
                  />
                  <StatBarRow
                    label="Tackles Won"
                    homeVal={`${liveTelemetry.hTackles}`}
                    awayVal={`${liveTelemetry.aTackles}`}
                    homePct={
                      liveTelemetry.hTackles + liveTelemetry.aTackles > 0
                        ? (liveTelemetry.hTackles / (liveTelemetry.hTackles + liveTelemetry.aTackles)) * 100
                        : 50
                    }
                  />
                </div>

                {/* Live Momentum Timeline */}
                {liveResult.momentumTimeline && liveResult.momentumTimeline.length > 0 && (
                  <MomentumTimelineBar
                    timeline={liveResult.momentumTimeline}
                    homeClub={fixture.homeClub}
                    awayClub={fixture.awayClub}
                    currentMinute={liveMinute}
                  />
                )}
              </div>

              {/* Interactive Half-Time Tactical Review Banner */}
              {isHalfTimePause && (
                <div className="p-4 border border-[var(--accent-primary)] bg-[var(--accent-primary)]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                      Half-Time Tactical Review (45')
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                      Adjust your Observation Lens, switch focus targets, or stamp quick-tags on standout performers before kicking off the second half.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      playSound("click");
                      setIsHalfTimePause(false);
                      setIsPlaying(true);
                    }}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-widest bg-[var(--accent-primary)] text-[var(--accent-foreground)] hover:opacity-90 shrink-0 whitespace-nowrap"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    Kick Off 2nd Half
                  </button>
                </div>
              )}

              {/* Live Interactive Pitch */}
              <TacticalFormationPitch
                homeClub={fixture.homeClub}
                awayClub={fixture.awayClub}
                homeFormation={liveResult.homeFormation || homeFormation}
                awayFormation={liveResult.awayFormation || awayFormation}
                homePlayers={liveResult.homeLineup
                  .filter(
                    (lp) =>
                      (!lp.isSub && (!lp.subbedOutMinute || lp.subbedOutMinute > liveMinute)) ||
                      (lp.isSub && (lp.subbedInMinute ?? 99) <= liveMinute),
                  )
                  .slice(0, 11)
                  .map((lp) => ({
                    playerId: lp.playerId,
                    name: lp.name,
                    position: lp.position,
                    age: lp.age,
                    rating: liveTelemetry.getPlayerLiveRating(lp),
                    goals: liveTelemetry.visibleEvents.filter(
                      (e) => e.type === "GOAL" && e.playerId === lp.playerId,
                    ).length,
                  }))}
                awayPlayers={liveResult.awayLineup
                  .filter(
                    (lp) =>
                      (!lp.isSub && (!lp.subbedOutMinute || lp.subbedOutMinute > liveMinute)) ||
                      (lp.isSub && (lp.subbedInMinute ?? 99) <= liveMinute),
                  )
                  .slice(0, 11)
                  .map((lp) => ({
                    playerId: lp.playerId,
                    name: lp.name,
                    position: lp.position,
                    age: lp.age,
                    rating: liveTelemetry.getPlayerLiveRating(lp),
                    goals: liveTelemetry.visibleEvents.filter(
                      (e) => e.type === "GOAL" && e.playerId === lp.playerId,
                    ).length,
                  }))}
                focusedIds={focusedIds}
                clubNeedPositions={employerWeakPositions}
                highlightedPlayerId={liveTelemetry.latestEventPlayerId}
                latestEvent={liveTelemetry.latestEvent}
                liveBallCoords={liveTelemetry.liveBallCoords}
                momentumTilt={liveTelemetry.momentumTilt}
                showRatings={liveMinute >= 5}
                onSelectPlayer={toggleFocus}
              />

              {/* Focused Targets Live Telemetry & Quick-Tag Scouting Notebook */}
              {focusedIds.length > 0 && (
                <div className="border border-[var(--border-color)] bg-[var(--bg-secondary)] p-3.5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-primary)] flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5" />
                      Focused Targets Live Notebook ({focusedIds.length}/{MAX_FOCUS_SLOTS})
                    </span>
                    <span className="text-[11px] text-[var(--text-secondary)]">
                      Quick-tags are stamped straight into each player's scouting report & dossier at Full Time
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {focusedIds.map((pid) => {
                      const lp =
                        liveResult.homeLineup.find((p) => p.playerId === pid) ||
                        liveResult.awayLineup.find((p) => p.playerId === pid);
                      if (!lp) return null;
                      const pEvents = liveTelemetry.visibleEvents.filter((e) => e.playerId === pid);
                      const goals = pEvents.filter((e) => e.type === "GOAL").length;
                      const keyPasses = pEvents.filter((e) => e.type === "KEY_PASS" || e.type === "ASSIST").length;
                      const dribbles = pEvents.filter((e) => e.type === "DRIBBLE").length;
                      const tackles = pEvents.filter((e) => e.type === "TACKLE").length;
                      const saves = pEvents.filter((e) => e.type === "SAVE").length;
                      const activeTags = (liveScoutNotes[pid] || "").split(" · ").filter(Boolean);

                      const actionSummary = [
                        goals > 0 ? `${goals}G` : null,
                        keyPasses > 0 ? `${keyPasses} KP` : null,
                        dribbles > 0 ? `${dribbles} Drb` : null,
                        tackles > 0 ? `${tackles} Tkl` : null,
                        saves > 0 ? `${saves} Sv` : null,
                      ]
                        .filter(Boolean)
                        .join(" · ");

                      return (
                        <div
                          key={pid}
                          className="p-2.5 border border-[var(--border-color)] bg-[var(--bg-primary)] space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="min-w-0 flex items-center gap-2">
                              <span className="font-mono text-[10px] font-bold text-[var(--accent-primary)]">
                                {lp.position}
                              </span>
                              <span className="text-xs font-bold truncate">{lp.name}</span>
                              <span className="text-[10px] font-mono text-[var(--text-secondary)]">
                                {lp.age}y
                              </span>
                            </div>
                            <span className="text-[10px] font-mono tabular-nums text-[var(--text-secondary)] shrink-0">
                              {actionSummary || `${pEvents.length} involvements`}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {QUICK_SCOUT_TAGS.map((tag) => {
                              const tagged = activeTags.includes(tag);
                              return (
                                <button
                                  key={tag}
                                  type="button"
                                  onClick={() => toggleQuickTag(pid, tag)}
                                  className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider border transition-colors ${
                                    tagged
                                      ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/15 text-[var(--accent-primary)]"
                                      : "border-[var(--border-color)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)]"
                                  }`}
                                >
                                  {tagged ? `✓ ${tag}` : `+ ${tag}`}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {renderLensSelector()}

              {/* Live Events Feed + Mid-Match Focus Switcher */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-2">
                      <Binoculars className="w-4 h-4 text-[var(--accent-primary)]" />
                      Live Pitch Commentary ({liveTelemetry.visibleEvents.length} events)
                    </div>
                    <span className="text-[10px] font-mono text-[var(--accent-primary)]">
                      Focus Slots: {focusedIds.length}/{MAX_FOCUS_SLOTS}
                    </span>
                  </div>
                  <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                    {liveTelemetry.visibleEvents.length === 0 ? (
                      <div className="p-6 text-center text-xs text-[var(--text-secondary)] border border-[var(--border-color)] bg-[var(--bg-primary)]">
                        Teams settling into shape in the opening minutes...
                      </div>
                    ) : (
                      liveTelemetry.visibleEvents.map((ev, idx) => {
                        const isPlayerFocused = Boolean(
                          ev.playerId && focusedIds.includes(ev.playerId),
                        );
                        return (
                          <div
                            key={`${ev.minute}-${idx}`}
                            className="p-2.5 border border-[var(--border-color)] bg-[var(--bg-primary)] flex items-start gap-3"
                          >
                            <span className="font-mono tabular-nums text-xs font-bold text-[var(--accent-primary)] w-8 shrink-0 pt-0.5">
                              {ev.minute}'
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 flex-wrap mb-0.5 text-[10px]">
                                <span
                                  className={`font-mono font-bold uppercase ${
                                    EVENT_TYPE_COLOR[ev.type] || "text-[var(--text-secondary)]"
                                  }`}
                                >
                                  {ev.type.replace(/_/g, " ")}
                                </span>
                                <span className="text-[var(--text-secondary)]">
                                  · {ev.scoutingTag}
                                </span>
                              </div>
                              <div className="text-xs leading-relaxed">{ev.description}</div>
                            </div>
                            {ev.playerId && (
                              <button
                                type="button"
                                onClick={() => toggleFocus(ev.playerId!)}
                                className={`text-[10px] font-bold uppercase px-2 py-1 border shrink-0 whitespace-nowrap ${
                                  isPlayerFocused
                                    ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/15 text-[var(--accent-primary)]"
                                    : "border-[var(--border-color)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)]"
                                }`}
                              >
                                {isPlayerFocused ? "Focused ✓" : "+ Focus"}
                              </button>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Live Lineup Quick-Focus Panel */}
                <div className="lg:col-span-5 border border-[var(--border-color)] bg-[var(--bg-secondary)] flex flex-col">
                  <div className="px-3 py-2 border-b border-[var(--border-color)] flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                      Live Roster Tracker
                    </span>
                    <div className="flex border border-[var(--border-color)] bg-[var(--bg-primary)] text-[10px] font-bold">
                      <button
                        type="button"
                        onClick={() => setLiveSideTab("HOME")}
                        className={`px-2.5 py-1 ${
                          liveSideTab === "HOME"
                            ? "bg-[var(--accent-primary)] text-[var(--accent-foreground)]"
                            : "text-[var(--text-secondary)]"
                        }`}
                      >
                        Home
                      </button>
                      <button
                        type="button"
                        onClick={() => setLiveSideTab("AWAY")}
                        className={`px-2.5 py-1 ${
                          liveSideTab === "AWAY"
                            ? "bg-[var(--accent-primary)] text-[var(--accent-foreground)]"
                            : "text-[var(--text-secondary)]"
                        }`}
                      >
                        Away
                      </button>
                    </div>
                  </div>
                  <div className="divide-y divide-[var(--border-color)] max-h-72 overflow-y-auto">
                    {(liveSideTab === "HOME"
                      ? liveResult.homeLineup
                      : liveResult.awayLineup
                    )
                      .filter((lp) => !lp.isSub || (lp.subbedInMinute ?? 99) <= liveMinute)
                      .map((lp, lpIdx) => {
                        const isFocused = focusedIds.includes(lp.playerId);
                        const liveGoals = liveTelemetry.visibleEvents.filter(
                          (e) => e.type === "GOAL" && e.playerId === lp.playerId,
                        ).length;
                        const playerLiveRat = liveTelemetry.getPlayerLiveRating(lp);
                        return (
                          <button
                            key={`${liveSideTab}-${lp.playerId}-${lpIdx}`}
                            type="button"
                            onClick={() => toggleFocus(lp.playerId)}
                            className={`w-full px-3 py-2 flex items-center justify-between gap-2 text-left text-xs ${
                              isFocused
                                ? "bg-[var(--accent-primary)]/12"
                                : "hover:bg-[var(--bg-primary)]"
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="w-8 font-mono text-[10px] font-bold text-[var(--accent-primary)] shrink-0">
                                {lp.position}
                              </span>
                              <div className="min-w-0">
                                <div className="font-semibold truncate flex items-center gap-1.5">
                                  <span className="truncate">{lp.name}</span>
                                  {lp.isSub && (
                                    <span className="text-[10px] font-mono text-violet-600 dark:text-violet-300 shrink-0">
                                      (SUB)
                                    </span>
                                  )}
                                  {employerWeakPositions.includes(lp.position) && (
                                    <span className="text-[10px] font-mono font-bold text-amber-600 dark:text-amber-400 shrink-0">
                                      NEED
                                    </span>
                                  )}
                                </div>
                                <div className="text-[10px] text-[var(--text-secondary)] font-mono">
                                  {lp.age}y{liveGoals > 0 ? ` · ${liveGoals}G` : ""}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <span
                                className={`font-mono tabular-nums text-[11px] font-bold px-1.5 py-0.5 border ${
                                  playerLiveRat >= 7.5
                                    ? "text-emerald-600 dark:text-emerald-400 border-emerald-500/35 bg-emerald-500/10"
                                    : "text-[var(--text-primary)] border-[var(--border-color)] bg-[var(--bg-primary)]"
                                }`}
                              >
                                {playerLiveRat.toFixed(1)}
                              </span>
                              <span
                                className={`text-[10px] font-bold uppercase ${
                                  isFocused
                                    ? "text-[var(--accent-primary)]"
                                    : "text-[var(--text-secondary)]"
                                }`}
                              >
                                {isFocused ? "Focused ✓" : "+ Focus"}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ==================== PHASE 3: POST-MATCH SCOUTING REPORT ==================== */}
          {!liveResult && result && (
            <>
              {/* Post-Match Scoreboard & Match Telemetry */}
              <div className="p-5 border border-[var(--border-color)] bg-[var(--bg-secondary)] space-y-4">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3 flex-1 justify-end sm:justify-start">
                    <ClubLogo clubName={fixture.homeClub} year={save.currentDate.year} className="w-10 h-10 object-contain" />
                    <div>
                      <div className="text-lg font-bold">{fixture.homeClub}</div>
                      {result.homeFormation && (
                        <div className="text-[10px] font-mono text-[var(--text-secondary)]">
                          Formation {result.homeFormation}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="px-5 py-2 border border-[var(--border-color)] bg-[var(--bg-primary)] font-mono tabular-nums text-2xl font-black tracking-wider">
                      {result.homeGoals} — {result.awayGoals}
                    </div>
                    {result.focusLens && (
                      <div className="text-[10px] font-mono uppercase text-[var(--accent-primary)] mt-1">
                        Lens: {FOCUS_LENS_OPTIONS.find((l) => l.id === result.focusLens)?.label || result.focusLens}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-3 flex-1 justify-start sm:justify-end">
                    <div className="text-right">
                      <div className="text-lg font-bold">{fixture.awayClub}</div>
                      {result.awayFormation && (
                        <div className="text-[10px] font-mono text-[var(--text-secondary)]">
                          Formation {result.awayFormation}
                        </div>
                      )}
                    </div>
                    <ClubLogo clubName={fixture.awayClub} year={save.currentDate.year} className="w-10 h-10 object-contain" />
                  </div>
                </div>

                {/* Full-Time Match Telemetry Bars */}
                {typeof result.homePossession === "number" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-3 border-t border-[var(--border-color)]">
                    <StatBarRow
                      label="Possession"
                      homeVal={`${result.homePossession}%`}
                      awayVal={`${result.awayPossession ?? 100 - result.homePossession}%`}
                      homePct={result.homePossession}
                    />
                    <StatBarRow
                      label="Shots (On Target)"
                      homeVal={`${result.homeShots ?? 0} (${result.homeShotsOnTarget ?? 0})`}
                      awayVal={`${result.awayShots ?? 0} (${result.awayShotsOnTarget ?? 0})`}
                      homePct={
                        (result.homeShots ?? 0) + (result.awayShots ?? 0) > 0
                          ? ((result.homeShots ?? 0) /
                              ((result.homeShots ?? 0) + (result.awayShots ?? 0))) *
                            100
                          : 50
                      }
                    />
                    <StatBarRow
                      label="Expected Goals (xG)"
                      homeVal={(result.homeXG ?? 0).toFixed(2)}
                      awayVal={(result.awayXG ?? 0).toFixed(2)}
                      homePct={
                        (result.homeXG ?? 0) + (result.awayXG ?? 0) > 0
                          ? ((result.homeXG ?? 0) /
                              ((result.homeXG ?? 0) + (result.awayXG ?? 0))) *
                            100
                          : 50
                      }
                    />
                    <StatBarRow
                      label="Pass Accuracy"
                      homeVal={`${result.homePassAccuracy ?? 80}%`}
                      awayVal={`${result.awayPassAccuracy ?? 80}%`}
                      homePct={
                        ((result.homePassAccuracy ?? 80) /
                          ((result.homePassAccuracy ?? 80) + (result.awayPassAccuracy ?? 80))) *
                        100
                      }
                    />
                  </div>
                )}

                {result.momentumTimeline && result.momentumTimeline.length > 0 && (
                  <MomentumTimelineBar
                    timeline={result.momentumTimeline}
                    homeClub={fixture.homeClub}
                    awayClub={fixture.awayClub}
                  />
                )}

                <p className="text-xs text-[var(--text-secondary)] text-center">
                  {result.postMatchSummary}
                </p>
              </div>

              {/* Post-Match Ratings Pitch */}
              <TacticalFormationPitch
                homeClub={fixture.homeClub}
                awayClub={fixture.awayClub}
                homeFormation={result.homeFormation || homeFormation}
                awayFormation={result.awayFormation || awayFormation}
                homePlayers={result.homeLineup
                  .filter((lp) => !lp.isSub)
                  .map((lp) => ({
                    playerId: lp.playerId,
                    name: lp.name,
                    position: lp.position,
                    age: lp.age,
                    rating: lp.rating,
                    goals: lp.goals,
                    isMotm: result.manOfTheMatchId === lp.playerId,
                  }))}
                awayPlayers={result.awayLineup
                  .filter((lp) => !lp.isSub)
                  .map((lp) => ({
                    playerId: lp.playerId,
                    name: lp.name,
                    position: lp.position,
                    age: lp.age,
                    rating: lp.rating,
                    goals: lp.goals,
                    isMotm: result.manOfTheMatchId === lp.playerId,
                  }))}
                focusedIds={result.focusedPlayerIds}
                clubNeedPositions={employerWeakPositions}
                showRatings
                onSelectPlayer={(pid) => {
                  if (save.knowledge[pid]) {
                    playSound("click");
                    onOpenDossier(pid);
                  }
                }}
              />

              {/* Tactical Observations + Match Events */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4">
                  <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-3 flex items-center gap-2">
                    <Binoculars className="w-4 h-4 text-[var(--accent-primary)]" />
                    Match Events & Live Scouting Log
                  </div>
                  <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                    {result.events.map((ev, i) => (
                      <div
                        key={i}
                        className="p-2.5 border border-[var(--border-color)] bg-[var(--bg-primary)] flex items-start gap-3"
                      >
                        <span className="font-mono tabular-nums text-xs font-bold text-[var(--accent-primary)] w-8 shrink-0">
                          {ev.minute}'
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap mb-0.5 text-[10px]">
                            <span
                              className={`font-mono font-bold uppercase ${
                                EVENT_TYPE_COLOR[ev.type] || "text-[var(--text-secondary)]"
                              }`}
                            >
                              {ev.type.replace(/_/g, " ")}
                            </span>
                            <span className="text-[var(--text-secondary)]">
                              · {ev.scoutingTag}
                            </span>
                          </div>
                          <div className="text-xs font-medium">{ev.description}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-5 space-y-4">
                  <div className="border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4">
                    <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-2.5 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[var(--accent-primary)]" />
                      Tactical Observations
                    </div>
                    <ul className="space-y-2 text-xs text-[var(--text-secondary)]">
                      {result.tacticalObservations.map((obs, idx) => (
                        <li key={idx} className="leading-relaxed">
                          · {obs}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {generatedReports.length > 0 && (
                    <div className="border border-[var(--accent-primary)]/50 bg-[var(--bg-secondary)] p-4 space-y-2.5">
                      <div className="text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)] flex items-center gap-2">
                        <FileText className="w-4 h-4" />
                        {generatedReports.length} Live Observation Notes Logged
                      </div>
                      <p className="text-xs text-[var(--text-secondary)]">
                        Review what you observed, then click <strong className="text-[var(--text-primary)]">Write Report</strong> on any observed player to author your official scouting verdict and add them to your watchlist.
                      </p>
                      <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                        {[...result.homeLineup, ...result.awayLineup]
                          .filter((lp) => Boolean(save.knowledge[lp.playerId]))
                          .sort((a, b) => {
                            const aFoc = result.focusedPlayerIds.includes(a.playerId) ? 0 : 1;
                            const bFoc = result.focusedPlayerIds.includes(b.playerId) ? 0 : 1;
                            if (aFoc !== bFoc) return aFoc - bFoc;
                            return b.rating - a.rating;
                          })
                          .slice(0, 6)
                          .map((lp) => {
                            const k = save.knowledge[lp.playerId];
                            return (
                              <div
                                key={lp.playerId}
                                className="p-2 border border-[var(--border-color)] bg-[var(--bg-primary)] flex items-center justify-between gap-2 text-[11px]"
                              >
                                <div className="min-w-0">
                                  <div className="font-bold truncate">
                                    {lp.name}{" "}
                                    <span className="font-mono font-normal text-[var(--text-secondary)]">
                                      ({lp.position} · {lp.age}y · {lp.rating.toFixed(1)})
                                    </span>
                                  </div>
                                  {k && (
                                    <div className="font-mono text-[10px] text-[var(--text-secondary)]">
                                      Stage {k.knowledgeStage}/4 · Est {k.estOvrMin}–{k.estOvrMax} OVR ({k.confidence}% conf)
                                    </div>
                                  )}
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    playSound("click");
                                    onOpenDossier(lp.playerId, "WRITE_REPORT");
                                  }}
                                  className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-foreground)] hover:opacity-90 whitespace-nowrap shrink-0"
                                >
                                  Write Report
                                </button>
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Player Ratings & Box Score Tables */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {renderPostMatchLineupTable(
                  "HOME",
                  fixture.homeClub,
                  result.homeFormation,
                  result.homeLineup,
                  result,
                )}
                {renderPostMatchLineupTable(
                  "AWAY",
                  fixture.awayClub,
                  result.awayFormation,
                  result.awayLineup,
                  result,
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
