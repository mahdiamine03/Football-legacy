import React, { useEffect, useState, useCallback, useMemo, useRef } from "react";
import { motion } from "motion/react";
import {
  ArrowRight,
  Check,
  Volume2,
  VolumeX,
  Trophy,
} from "lucide-react";
import { FootballLegacyLogo } from "./FootballLegacyLogo";
import { getThemeById, isLightTheme } from "../data/themes";
import { getGameStorage } from "../utils/storage";
import {
  BootProgressSnapshot,
  getLatestBootSnapshot,
  runRealGameBoot,
} from "../utils/gameBoot";
import {
  playSound,
  warmAudioEngine,
  isAudioUnlocked,
  isSoundEnabled,
  setSoundEnabled,
} from "../utils/audio";
import { ensureVoicesLoaded } from "../utils/tutorialNarration";

interface Props {
  onComplete: () => void;
  onHydrate?: () => Promise<void> | void;
}

const ERA_COORDINATES = [
  { year: "1950", label: "Classic Era", cx: 64, cy: 146, unlockStage: 1 },
  { year: "1970", label: "Total Football", cx: 126, cy: 96, unlockStage: 2 },
  { year: "1992", label: "Modern League", cx: 196, cy: 128, unlockStage: 3 },
  { year: "2009", label: "Tactical Peak", cx: 266, cy: 76, unlockStage: 3 },
  { year: "2026", label: "Global Era", cx: 334, cy: 108, unlockStage: 4 },
] as const;

const BOOT_CHECKPOINTS = [
  { id: 1, num: "01", label: "Surface & Type" },
  { id: 2, num: "02", label: "Audio & Saves" },
  { id: 3, num: "03", label: "World Index" },
  { id: 4, num: "04", label: "Match Engine" },
] as const;

export const CinematicLaunchOverlay: React.FC<Props> = ({
  onComplete,
  onHydrate,
}) => {
  const [snapshot, setSnapshot] = useState<BootProgressSnapshot>(() => {
    const existing = getLatestBootSnapshot();
    if (existing) return existing;
    return {
      stage: 1,
      percent: 6,
      headline: "Initializing Match Universe",
      detail: "Preparing typography, audio studio, and historical database",
      leaguesCount: 0,
      clubsCount: 0,
      playersCount: 0,
      recordsCount: 0,
      quizCount: 0,
      achievementsCount: 0,
      saveSlotsCount: 0,
      completed: false,
    };
  });

  const [introBeatDone, setIntroBeatDone] = useState(false);
  const [closingOut, setClosingOut] = useState(false);
  const [soundOn, setSoundOn] = useState(() => isSoundEnabled());
  const finishedRef = useRef(false);
  const audioBootPlayedRef = useRef(false);
  const lastStageSoundRef = useRef<number>(1);
  const onHydrateRef = useRef(onHydrate);
  onHydrateRef.current = onHydrate;
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const exitTimerRef = useRef<number | null>(null);

  const activeTheme = useMemo(() => {
    try {
      const saved =
        getGameStorage().getItem("app_theme") ||
        document.documentElement.getAttribute("data-theme") ||
        "paper";
      document.documentElement.setAttribute("data-theme", saved);
      return getThemeById(saved);
    } catch {
      return getThemeById("paper");
    }
  }, []);

  const prefersReducedMotion = useMemo(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  );

  const finalizeExit = useCallback(
    (skipped = false) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      try {
        sessionStorage.setItem("legacy_intro_shown", "true");
      } catch {}

      if (skipped) {
        warmAudioEngine();
        ensureVoicesLoaded();
        playSound("click");
        onCompleteRef.current();
        return;
      }

      if (isAudioUnlocked()) {
        playSound("boot_ready");
      }
      setClosingOut(true);
      exitTimerRef.current = window.setTimeout(() => {
        onCompleteRef.current();
      }, prefersReducedMotion ? 60 : 200);
    },
    [prefersReducedMotion],
  );

  useEffect(() => {
    return () => {
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
      }
    };
  }, []);

  // Run genuine asynchronous boot pipeline + bounded reveal beat + strict non-hang failsafe
  useEffect(() => {
    let cancelled = false;

    const minRevealMs = prefersReducedMotion ? 140 : 1050;
    const beatTimer = window.setTimeout(() => {
      if (!cancelled) setIntroBeatDone(true);
    }, minRevealMs);

    // Absolute safety ceiling so no browser/iframe/storage anomaly can ever freeze the boot screen
    const failsafeTimer = window.setTimeout(() => {
      if (!cancelled && !finishedRef.current) {
        setIntroBeatDone(true);
        setSnapshot((prev) => ({
          ...prev,
          stage: 4,
          percent: 100,
          headline: "Match & Career Engine Ready",
          completed: true,
        }));
        finalizeExit(false);
      }
    }, 4200);

    void runRealGameBoot({
      onHydrate: async () => {
        if (onHydrateRef.current) {
          await onHydrateRef.current();
        }
      },
      onProgress: (next) => {
        if (cancelled) return;
        setSnapshot(next);
        if (next.stage > lastStageSoundRef.current) {
          lastStageSoundRef.current = next.stage;
          if (isAudioUnlocked()) {
            playSound("boot_step");
          }
        }
      },
    });

    return () => {
      cancelled = true;
      window.clearTimeout(beatTimer);
      window.clearTimeout(failsafeTimer);
    };
  }, [prefersReducedMotion, finalizeExit]);

  // Complete cleanly once real boot finishes and the opening reveal beat lands
  useEffect(() => {
    if (snapshot.completed && introBeatDone && !finishedRef.current) {
      finalizeExit(false);
    }
  }, [snapshot.completed, introBeatDone, finalizeExit]);

  // Keyboard shortcuts to skip or proceed cleanly
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === " " || e.key === "Enter") {
        e.preventDefault();
        finalizeExit(true);
      } else {
        warmAudioEngine();
        ensureVoicesLoaded();
        if (!audioBootPlayedRef.current && isAudioUnlocked()) {
          audioBootPlayedRef.current = true;
          playSound("boot_sting");
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [finalizeExit]);

  const handleStageTap = () => {
    warmAudioEngine();
    ensureVoicesLoaded();
    if (!audioBootPlayedRef.current) {
      audioBootPlayedRef.current = true;
      playSound("boot_sting");
    }
  };

  const handleToggleAudio = (e: React.MouseEvent) => {
    e.stopPropagation();
    const next = !soundOn;
    setSoundEnabled(next);
    setSoundOn(next);
    if (next) {
      warmAudioEngine();
      playSound("click");
    }
  };

  const isDarkTheme = !isLightTheme(activeTheme.id);
  const isBlueprint =
    activeTheme.id === "blueprint" || activeTheme.id === "cyberpunk";

  const activeStageNumber = snapshot.completed ? 5 : snapshot.stage;

  return (
    <div
      onPointerDown={handleStageTap}
      style={{
        backgroundColor: "var(--bg-primary)",
        backgroundImage: "var(--paper-texture)",
        color: "var(--text-primary)",
        opacity: closingOut ? 0 : 1,
        transform: closingOut ? "scale(1.01)" : "scale(1)",
        transition: "opacity 200ms cubic-bezier(0.16, 1, 0.3, 1), transform 200ms cubic-bezier(0.16, 1, 0.3, 1)",
      }}
      className="fixed inset-0 z-50 w-full h-[100dvh] flex flex-col justify-between overflow-hidden select-none"
    >
      {/* Full-Bleed Architectural Pitch Blueprint & Crisp Floodlight Sweep */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Subtle Directional Floodlight Sweep — sharp broadcast angle, not generic blobs */}
        <div
          aria-hidden="true"
          className="absolute -inset-y-12 left-[8%] w-[52%] -skew-x-12"
          style={{
            opacity: isDarkTheme ? 0.1 : 0.07,
            background: `linear-gradient(90deg, transparent 0%, ${activeTheme.accentPreview}30 48%, ${activeTheme.accentSecondaryPreview}12 72%, transparent 100%)`,
          }}
        />

        {/* Crisp Architectural Pitch Linework */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1280 720"
          preserveAspectRatio="xMidYMid slice"
          className="w-full h-full"
          style={{ opacity: isBlueprint ? 0.24 : isDarkTheme ? 0.14 : 0.11 }}
          fill="none"
        >
          {/* Outer Touchline Frame */}
          <motion.rect
            x="64"
            y="48"
            width="1152"
            height="624"
            stroke={activeTheme.borderPreview}
            strokeWidth="1.2"
            strokeDasharray={isBlueprint ? "7 5" : undefined}
            initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          />
          {/* Halfway Rule */}
          <motion.line
            x1="640"
            y1="48"
            x2="640"
            y2="672"
            stroke={activeTheme.borderPreview}
            strokeWidth="1"
            initial={prefersReducedMotion ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.65, delay: 0.08, ease: "easeOut" }}
          />
          {/* Penalty Areas */}
          <motion.rect
            x="64"
            y="198"
            width="148"
            height="324"
            stroke={activeTheme.borderPreview}
            strokeWidth="1"
            initial={prefersReducedMotion ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.65, delay: 0.12, ease: "easeOut" }}
          />
          <motion.rect
            x="1068"
            y="198"
            width="148"
            height="324"
            stroke={activeTheme.borderPreview}
            strokeWidth="1"
            initial={prefersReducedMotion ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.65, delay: 0.12, ease: "easeOut" }}
          />
          {/* Center Kickoff Circle */}
          <motion.circle
            cx="640"
            cy="360"
            r="128"
            stroke={activeTheme.accentPreview}
            strokeWidth="1.5"
            initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.75, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
          />
          <circle cx="640" cy="360" r="4" fill={activeTheme.accentPreview} />
        </svg>

        {/* Four Corner Broadcast Registration Brackets */}
        <span aria-hidden="true" className="absolute top-3 left-3 w-3 h-3 border-t border-l border-[var(--theme-accent)]/50" />
        <span aria-hidden="true" className="absolute top-3 right-3 w-3 h-3 border-t border-r border-[var(--theme-accent)]/50" />
        <span aria-hidden="true" className="absolute bottom-3 left-3 w-3 h-3 border-b border-l border-[var(--theme-accent)]/50" />
        <span aria-hidden="true" className="absolute bottom-3 right-3 w-3 h-3 border-b border-r border-[var(--theme-accent)]/50" />
      </div>

      {/* Top Broadcast Masthead Bar */}
      <header className="relative z-10 w-full border-b border-[var(--border-color)]/80 bg-[var(--bg-primary)]/70">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-12 flex items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2.5 min-w-0 font-mono">
            <span className="font-bold tracking-[0.16em] uppercase text-[var(--text-primary)] whitespace-nowrap">
              Football Legacy
            </span>
            <span aria-hidden="true" className="text-[var(--text-faint)]">/</span>
            <span className="text-[var(--text-muted)] truncate">
              {activeTheme.name} · {activeTheme.surfaceTextureName}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline-flex items-center gap-1.5 font-mono text-[var(--text-muted)] tabular-nums">
              <Trophy className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--theme-accent)" }} />
              <span>1950–2027</span>
            </span>

            <button
              type="button"
              onClick={handleToggleAudio}
              aria-label={soundOn ? "Mute game audio" : "Enable game audio"}
              className="h-8 px-2.5 rounded-md border border-[var(--border-color)] hover:border-[var(--theme-accent)]/60 text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--bg-secondary)]/60 font-mono text-[11px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-accent)]"
            >
              {soundOn ? (
                <Volume2 className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--theme-accent)" }} />
              ) : (
                <VolumeX className="w-3.5 h-3.5 shrink-0 text-[var(--text-muted)]" />
              )}
              <span>{soundOn ? "Audio On" : "Muted"}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Split Editorial & Tactical Title Stage */}
      <main className="relative z-10 w-full max-w-6xl mx-auto px-5 sm:px-8 py-4 my-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Focal Zone: Crest, Headline & Live 4-Checkpoint Sequence */}
          <div className="lg:col-span-7 space-y-5">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-3.5"
            >
              <div className="text-[11px] font-mono uppercase tracking-[0.22em] font-semibold text-[var(--text-muted)]">
                World Football Career &amp; Historical Simulation
              </div>

              {/* Crest Lockup with Controlled Broadcast Specular Sweep */}
              <div className="relative inline-block overflow-hidden py-1">
                {!prefersReducedMotion && (
                  <motion.div
                    aria-hidden="true"
                    initial={{ x: "-130%", opacity: 0 }}
                    animate={{ x: "160%", opacity: [0, 0.42, 0] }}
                    transition={{ duration: 0.95, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className="pointer-events-none absolute inset-y-0 w-1/3 skew-x-[-20deg]"
                    style={{
                      background:
                        "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.28) 50%, transparent 100%)",
                    }}
                  />
                )}
                <FootballLegacyLogo className="w-64 sm:w-80 md:w-[340px] h-auto" />
              </div>

              <h1
                className="font-display font-black tracking-tight text-[var(--text-primary)] leading-[1.06]"
                style={{
                  fontSize: "clamp(1.75rem, 3.2vw, 2.75rem)",
                  textWrap: "balance",
                }}
              >
                Seventy-Seven Seasons of World Football.
              </h1>

              <p className="text-sm text-[var(--text-secondary)] max-w-xl leading-relaxed">
                Shape a dynasty across changing rules, authentic historical leagues, transfer negotiations, and international tournaments.
              </p>

              {/* Unboxed Modes Index */}
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono text-[var(--text-muted)] pt-0.5">
                <span className="text-[var(--text-primary)] font-semibold">Player Career</span>
                <span aria-hidden="true">·</span>
                <span>Football Agent</span>
                <span aria-hidden="true">·</span>
                <span>Talent Scout</span>
                <span aria-hidden="true">·</span>
                <span>Time Travel</span>
              </div>
            </motion.div>

            {/* Hairline-Separated 4-Stage Boot Sequence Strip */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="pt-4 border-t border-[var(--border-color)]/80 grid grid-cols-2 sm:grid-cols-4 gap-3"
            >
              {BOOT_CHECKPOINTS.map((cp) => {
                const isDone = snapshot.completed || activeStageNumber > cp.id;
                const isCurrent = !snapshot.completed && activeStageNumber === cp.id;
                return (
                  <div key={cp.id} className="space-y-1.5 min-w-0">
                    <div className="flex items-center justify-between gap-1 text-[11px] font-mono tabular-nums">
                      <span
                        className={
                          isCurrent
                            ? "font-bold text-[var(--theme-accent)]"
                            : isDone
                              ? "font-semibold text-[var(--text-primary)]"
                              : "text-[var(--text-faint)]"
                        }
                      >
                        {cp.num}
                      </span>
                      {isDone ? (
                        <Check
                          className="w-3.5 h-3.5 shrink-0"
                          style={{ color: "var(--theme-accent)" }}
                        />
                      ) : (
                        <span className="text-[10px] text-[var(--text-faint)]">
                          {isCurrent ? "Active" : "Queued"}
                        </span>
                      )}
                    </div>
                    <div className="h-[2px] w-full bg-[var(--border-color)]/60 overflow-hidden">
                      <div
                        className="h-full w-full origin-left transition-transform duration-200 ease-out"
                        style={{
                          backgroundColor: isDone || isCurrent ? activeTheme.accentPreview : "transparent",
                          transform: isDone ? "scaleX(1)" : isCurrent ? "scaleX(0.55)" : "scaleX(0)",
                        }}
                      />
                    </div>
                    <div
                      className={`text-xs font-medium truncate ${
                        isDone || isCurrent
                          ? "text-[var(--text-primary)]"
                          : "text-[var(--text-muted)]"
                      }`}
                    >
                      {cp.label}
                    </div>
                  </div>
                );
              })}
            </motion.div>
          </div>

          {/* Right Complementary Zone: Tactical Era Atlas & Live Archive Telemetry */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.48, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="hidden md:flex lg:col-span-5 flex-col border border-[var(--border-color)] bg-[var(--bg-secondary)]/55 overflow-hidden"
            style={{ borderRadius: activeTheme.cardRadius }}
          >
            {/* Header Strip */}
            <div className="px-4 py-2.5 border-b border-[var(--border-color)] flex items-center justify-between gap-2 text-[11px] font-mono">
              <span className="uppercase tracking-[0.14em] font-bold text-[var(--text-primary)]">
                Matchday Era Atlas
              </span>
              <span className="text-[var(--text-muted)] tabular-nums">
                {snapshot.completed ? "Synchronized" : `Stage ${snapshot.stage} of 4`}
              </span>
            </div>

            {/* Interactive SVG Tactical Pitch + Era Trajectory */}
            <div className="px-4 py-3 relative">
              <svg
                viewBox="0 0 400 200"
                className="w-full h-auto"
                fill="none"
                role="img"
                aria-label="Historical football era timeline across tactical pitch coordinates"
              >
                {/* Crisp Pitch Drafting Perimeter */}
                <rect
                  x="16"
                  y="14"
                  width="368"
                  height="172"
                  stroke={activeTheme.borderPreview}
                  strokeWidth="1"
                  strokeOpacity="0.85"
                />
                <line
                  x1="200"
                  y1="14"
                  x2="200"
                  y2="186"
                  stroke={activeTheme.borderPreview}
                  strokeWidth="0.9"
                  strokeOpacity="0.55"
                />
                <circle
                  cx="200"
                  cy="100"
                  r="34"
                  stroke={activeTheme.borderPreview}
                  strokeWidth="0.9"
                  strokeOpacity="0.55"
                />
                <rect
                  x="16"
                  y="56"
                  width="42"
                  height="88"
                  stroke={activeTheme.borderPreview}
                  strokeWidth="0.9"
                  strokeOpacity="0.55"
                />
                <rect
                  x="342"
                  y="56"
                  width="42"
                  height="88"
                  stroke={activeTheme.borderPreview}
                  strokeWidth="0.9"
                  strokeOpacity="0.55"
                />

                {/* Connecting Era Progression Trajectory */}
                <motion.path
                  d="M 64 146 Q 95 110 126 96 T 196 128 T 266 76 T 334 108"
                  stroke={activeTheme.accentPreview}
                  strokeWidth="1.75"
                  strokeDasharray="4 3"
                  initial={prefersReducedMotion ? false : { pathLength: 0 }}
                  animate={{ pathLength: Math.max(0.25, snapshot.percent / 100) }}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                />

                {/* Era Nodes Illuminating by Real Boot Stage */}
                {ERA_COORDINATES.map((node) => {
                  const unlocked = snapshot.completed || snapshot.stage >= node.unlockStage;
                  return (
                    <g key={node.year}>
                      <circle
                        cx={node.cx}
                        cy={node.cy}
                        r={unlocked ? 10 : 7}
                        fill="var(--bg-primary)"
                        stroke={unlocked ? activeTheme.accentPreview : activeTheme.borderPreview}
                        strokeWidth={unlocked ? 1.75 : 1}
                        opacity={unlocked ? 1 : 0.5}
                      />
                      <circle
                        cx={node.cx}
                        cy={node.cy}
                        r="3"
                        fill={unlocked ? activeTheme.accentPreview : activeTheme.borderPreview}
                      />
                      <text
                        x={node.cx}
                        y={node.cy - 14}
                        textAnchor="middle"
                        fontFamily="var(--font-theme-mono, ui-monospace, monospace)"
                        fontSize="8.5"
                        fontWeight="700"
                        fill={unlocked ? "var(--text-primary)" : "var(--text-muted)"}
                      >
                        {node.year}
                      </text>
                      <text
                        x={node.cx}
                        y={node.cy + 20}
                        textAnchor="middle"
                        fontFamily="var(--font-theme-sans, system-ui, sans-serif)"
                        fontSize="7.5"
                        fill="var(--text-muted)"
                      >
                        {node.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Live Verified Archive Counters (4-Col Tabular Strip) */}
            <div className="grid grid-cols-4 border-t border-[var(--border-color)] divide-x divide-[var(--border-color)] bg-[var(--bg-primary)]/50">
              <div className="px-3 py-2.5">
                <div className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
                  Leagues
                </div>
                <div className="text-base font-display font-bold tabular-nums text-[var(--text-primary)] mt-0.5">
                  {snapshot.leaguesCount > 0 ? snapshot.leaguesCount : "—"}
                </div>
              </div>
              <div className="px-3 py-2.5">
                <div className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
                  Clubs
                </div>
                <div className="text-base font-display font-bold tabular-nums text-[var(--text-primary)] mt-0.5">
                  {snapshot.clubsCount > 0 ? snapshot.clubsCount.toLocaleString() : "—"}
                </div>
              </div>
              <div className="px-3 py-2.5">
                <div className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
                  Players
                </div>
                <div className="text-base font-display font-bold tabular-nums text-[var(--text-primary)] mt-0.5">
                  {snapshot.playersCount > 0 ? snapshot.playersCount.toLocaleString() : "—"}
                </div>
              </div>
              <div className="px-3 py-2.5">
                <div className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
                  Records
                </div>
                <div className="text-base font-display font-bold tabular-nums text-[var(--text-primary)] mt-0.5">
                  {snapshot.recordsCount > 0 ? snapshot.recordsCount : "—"}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </main>

      {/* Bottom Edge-to-Edge Broadcast Progress Ledger */}
      <footer className="relative z-10 w-full border-t border-[var(--border-color)] bg-[var(--bg-secondary)]/80">
        {/* Razor-Sharp 3px GPU-Composited Progress Rail Along Top Edge */}
        <div className="h-[3px] w-full bg-[var(--border-color)]/45 overflow-hidden">
          <div
            className="h-full w-full origin-left transition-transform duration-150 ease-out"
            style={{
              backgroundColor: activeTheme.accentPreview,
              transform: `scaleX(${Math.max(0.04, snapshot.percent / 100)})`,
            }}
          />
        </div>

        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Left: Real Stage Headline, Detail & Keyboard Cue */}
          <div className="min-w-0 space-y-0.5">
            <div className="text-xs sm:text-sm font-bold text-[var(--text-primary)] truncate">
              {snapshot.headline}
            </div>
            <div className="flex flex-wrap items-center gap-x-2 text-[11px] font-mono text-[var(--text-muted)]">
              <span className="truncate">{snapshot.detail}</span>
              <span aria-hidden="true" className="hidden md:inline text-[var(--text-faint)]">·</span>
              <span className="hidden md:inline text-[var(--text-faint)]">
                Enter, Space, or Esc to continue
              </span>
            </div>
          </div>

          {/* Right: Tabular Progress Percentage + Primary Action */}
          <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
            <div className="font-display font-black text-2xl leading-none tabular-nums" style={{ color: "var(--theme-accent)" }}>
              {snapshot.percent}%
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                finalizeExit(true);
              }}
              className="min-h-[40px] px-4 py-2 rounded-lg font-bold text-xs uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer transition-opacity hover:opacity-90 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[var(--theme-accent)]"
              style={{
                backgroundColor: activeTheme.accentPreview,
                color: (() => {
                  const hex = activeTheme.accentPreview.replace("#", "");
                  if (hex.length !== 6) return "#ffffff";
                  const r = parseInt(hex.slice(0, 2), 16) / 255;
                  const g = parseInt(hex.slice(2, 4), 16) / 255;
                  const b = parseInt(hex.slice(4, 6), 16) / 255;
                  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
                  return lum > 0.52 ? "#0f172a" : "#ffffff";
                })(),
              }}
            >
              <span>{snapshot.completed ? "Enter Game" : "Continue"}</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
