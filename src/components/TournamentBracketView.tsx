import React, { useMemo } from "react";
import { Trophy, Check, Lock } from "lucide-react";
import { ClubLogo } from "./ClubLogo";
import { getNationFlagUrl } from "../utils/logos";

export interface UniversalBracketMatch {
  home?: string;
  away?: string;
  homeTeam?: string;
  awayTeam?: string;
  homeName?: string;
  awayName?: string;
  homeScore?: number;
  awayScore?: number;
  homeGoals?: number;
  awayGoals?: number;
  aggregateHome?: number;
  aggregateAway?: number;
  leg1Home?: number;
  leg1Away?: number;
  leg2Home?: number;
  leg2Away?: number;
  isTwoLegged?: boolean;
  decidedBy?: string;
  homePens?: number;
  awayPens?: number;
  penalties?: { home: number; away: number };
  winner?: string;
  isPlayerMatch?: boolean;
  extraTime?: boolean;
}

export type BracketAccent = "amber" | "violet" | "emerald" | "cyan" | "gold";

interface TournamentBracketViewProps {
  brackets: Record<string, UniversalBracketMatch[]>;
  variant?: "club" | "nation";
  accent?: BracketAccent;
  userTeam?: string;
  competitionTitle?: string;
  year?: number;
  finalTitle?: string;
  /** Optional round unlock check for progressive simulation views */
  isRoundUnlocked?: (roundKey: string) => boolean;
  /** Surface mode hint */
  forceDark?: boolean;
  /** Optional compact className override */
  className?: string;
}

const ROUND_ORDER = ["PLAYOFFS", "R32", "R16", "QF", "SF", "F"];

const ROUND_LABELS: Record<string, string> = {
  PLAYOFFS: "Play-offs",
  R32: "Round of 32",
  R16: "Round of 16",
  QF: "Quarter-Finals",
  SF: "Semi-Finals",
  F: "Final",
};

const ACCENT_STYLES: Record<
  BracketAccent,
  {
    headerText: string;
    headerBar: string;
    lineActive: string;
    playerBorder: string;
    playerBg: string;
    playerGlow: string;
    championBorder: string;
    championBg: string;
    championText: string;
    winnerScore: string;
  }
> = {
  amber: {
    headerText: "text-amber-600 dark:text-amber-400",
    headerBar: "bg-amber-500",
    lineActive: "rgba(245, 158, 11, 0.55)",
    playerBorder: "border-amber-500/70",
    playerBg: "bg-amber-500/10 dark:bg-amber-500/15",
    playerGlow: "shadow-[0_0_0_1px_rgba(245,158,11,0.35),0_8px_22px_-12px_rgba(245,158,11,0.5)]",
    championBorder: "border-amber-500/50",
    championBg: "bg-gradient-to-br from-amber-500/15 via-amber-500/5 to-transparent dark:from-amber-500/20 dark:via-slate-900/90 dark:to-slate-950",
    championText: "text-amber-600 dark:text-amber-300",
    winnerScore: "text-amber-600 dark:text-amber-300",
  },
  violet: {
    headerText: "text-violet-600 dark:text-violet-300",
    headerBar: "bg-violet-500",
    lineActive: "rgba(139, 92, 246, 0.55)",
    playerBorder: "border-violet-500/75",
    playerBg: "bg-violet-500/10 dark:bg-violet-500/15",
    playerGlow: "shadow-[0_0_0_1px_rgba(139,92,246,0.35),0_8px_22px_-12px_rgba(139,92,246,0.5)]",
    championBorder: "border-violet-500/50",
    championBg: "bg-gradient-to-br from-violet-500/15 via-indigo-500/5 to-transparent dark:from-violet-500/20 dark:via-slate-900/90 dark:to-slate-950",
    championText: "text-violet-600 dark:text-violet-300",
    winnerScore: "text-violet-600 dark:text-violet-300",
  },
  emerald: {
    headerText: "text-emerald-600 dark:text-emerald-400",
    headerBar: "bg-emerald-500",
    lineActive: "rgba(16, 185, 129, 0.5)",
    playerBorder: "border-emerald-500/75",
    playerBg: "bg-emerald-500/10 dark:bg-emerald-500/15",
    playerGlow: "shadow-[0_0_0_1px_rgba(16,185,129,0.35),0_8px_22px_-12px_rgba(16,185,129,0.45)]",
    championBorder: "border-emerald-500/50",
    championBg: "bg-gradient-to-br from-emerald-500/15 via-emerald-500/5 to-transparent dark:from-emerald-500/20 dark:via-slate-900/90 dark:to-slate-950",
    championText: "text-emerald-600 dark:text-emerald-300",
    winnerScore: "text-emerald-600 dark:text-emerald-300",
  },
  cyan: {
    headerText: "text-cyan-600 dark:text-cyan-300",
    headerBar: "bg-cyan-500",
    lineActive: "rgba(6, 182, 212, 0.55)",
    playerBorder: "border-cyan-500/75",
    playerBg: "bg-cyan-500/10 dark:bg-cyan-500/15",
    playerGlow: "shadow-[0_0_0_1px_rgba(6,182,212,0.35),0_8px_22px_-12px_rgba(6,182,212,0.45)]",
    championBorder: "border-cyan-500/50",
    championBg: "bg-gradient-to-br from-cyan-500/15 via-sky-500/5 to-transparent dark:from-cyan-500/20 dark:via-slate-900/90 dark:to-slate-950",
    championText: "text-cyan-600 dark:text-cyan-300",
    winnerScore: "text-cyan-600 dark:text-cyan-300",
  },
  gold: {
    headerText: "text-amber-300",
    headerBar: "bg-amber-400",
    lineActive: "rgba(251, 191, 36, 0.55)",
    playerBorder: "border-amber-400/80",
    playerBg: "bg-amber-500/15",
    playerGlow: "shadow-[0_0_0_1px_rgba(251,191,36,0.4),0_8px_24px_-12px_rgba(251,191,36,0.55)]",
    championBorder: "border-amber-400/60",
    championBg: "bg-gradient-to-br from-amber-500/25 via-slate-900/95 to-slate-950",
    championText: "text-amber-300",
    winnerScore: "text-amber-300",
  },
};

function extractTeamName(value: unknown): string {
  if (typeof value === "string") return value.trim();
  if (value && typeof value === "object" && "name" in value && typeof (value as { name?: unknown }).name === "string") {
    return (value as { name: string }).name.trim();
  }
  return "";
}

function getTeamNames(m: UniversalBracketMatch): { home: string; away: string } {
  const home =
    extractTeamName(m.home) ||
    extractTeamName(m.homeTeam) ||
    extractTeamName(m.homeName) ||
    "TBD";
  const away =
    extractTeamName(m.away) ||
    extractTeamName(m.awayTeam) ||
    extractTeamName(m.awayName) ||
    "TBD";
  return { home, away };
}

function getScores(m: UniversalBracketMatch): {
  homeScore: number | null;
  awayScore: number | null;
  homePens: number | null;
  awayPens: number | null;
  isAet: boolean;
  isPens: boolean;
  hasScore: boolean;
} {
  const rawHome = m.isTwoLegged && m.aggregateHome != null ? m.aggregateHome : (m.homeScore ?? m.homeGoals ?? null);
  const rawAway = m.isTwoLegged && m.aggregateAway != null ? m.aggregateAway : (m.awayScore ?? m.awayGoals ?? null);
  const homePens = m.homePens ?? m.penalties?.home ?? null;
  const awayPens = m.awayPens ?? m.penalties?.away ?? null;
  const isPens = m.decidedBy === "PENS" || (homePens != null && awayPens != null);
  const isAet = m.decidedBy === "AET" || Boolean(m.extraTime);
  const hasScore = rawHome != null && rawAway != null;
  return {
    homeScore: rawHome != null ? Number(rawHome) : null,
    awayScore: rawAway != null ? Number(rawAway) : null,
    homePens: homePens != null ? Number(homePens) : null,
    awayPens: awayPens != null ? Number(awayPens) : null,
    isAet,
    isPens,
    hasScore,
  };
}

function resolveWinnerSide(m: UniversalBracketMatch): "home" | "away" | null {
  const { home, away } = getTeamNames(m);
  if (m.winner) {
    const w = extractTeamName(m.winner).toLowerCase();
    if (w && w === home.toLowerCase()) return "home";
    if (w && w === away.toLowerCase()) return "away";
  }
  const { homeScore, awayScore, homePens, awayPens, hasScore } = getScores(m);
  if (!hasScore || homeScore == null || awayScore == null) return null;
  if (homeScore > awayScore) return "home";
  if (awayScore > homeScore) return "away";
  if (homePens != null && awayPens != null) {
    if (homePens > awayPens) return "home";
    if (awayPens > homePens) return "away";
  }
  return null;
}

const TeamBadge: React.FC<{ name: string; variant: "club" | "nation"; year?: number }> = ({
  name,
  variant,
  year,
}) => {
  if (!name || name === "TBD" || name === "Bye") {
    return (
      <span className="w-4 h-4 rounded-full bg-slate-500/20 border border-slate-500/30 shrink-0 inline-block" />
    );
  }
  if (variant === "nation") {
    const flagUrl = getNationFlagUrl(name);
    if (flagUrl) {
      return (
        <img
          src={flagUrl}
          alt={name}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className="w-[18px] h-[13px] rounded-[2px] object-cover shrink-0 ring-1 ring-black/15"
        />
      );
    }
    return (
      <span className="w-[18px] h-[13px] rounded-[2px] bg-slate-700/80 text-[8px] font-bold text-slate-200 flex items-center justify-center shrink-0">
        {name.slice(0, 2).toUpperCase()}
      </span>
    );
  }
  return <ClubLogo clubName={name} year={year} className="w-4 h-4 object-contain shrink-0" />;
};

const BracketConnectors: React.FC<{
  leftCount: number;
  rightCount: number;
  height: number;
  strokeColor: string;
  dashed?: boolean;
}> = ({ leftCount, rightCount, height, strokeColor, dashed }) => {
  const paths = useMemo(() => {
    const out: string[] = [];
    if (leftCount <= 0 || rightCount <= 0) return out;
    const midX = 16;
    const endX = 32;

    if (leftCount === rightCount * 2) {
      for (let i = 0; i < rightCount; i++) {
        const yTop = ((2 * i + 0.5) / leftCount) * height;
        const yBot = ((2 * i + 1.5) / leftCount) * height;
        const yMid = ((i + 0.5) / rightCount) * height;
        out.push(`M 0 ${yTop} H ${midX} V ${yBot} H 0`);
        out.push(`M ${midX} ${yMid} H ${endX}`);
      }
    } else if (leftCount === rightCount) {
      for (let i = 0; i < leftCount; i++) {
        const y = ((i + 0.5) / leftCount) * height;
        out.push(`M 0 ${y} H ${endX}`);
      }
    } else {
      // Fallback: smooth line from each right node center horizontally
      for (let i = 0; i < rightCount; i++) {
        const yMid = ((i + 0.5) / rightCount) * height;
        out.push(`M 0 ${yMid} H ${endX}`);
      }
    }
    return out;
  }, [leftCount, rightCount, height]);

  return (
    <svg
      width={32}
      height={height}
      viewBox={`0 0 32 ${height}`}
      className="shrink-0 overflow-visible pointer-events-none select-none"
      aria-hidden="true"
    >
      {paths.map((d, idx) => (
        <path
          key={idx}
          d={d}
          fill="none"
          stroke={strokeColor}
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={dashed ? "3 3" : undefined}
        />
      ))}
    </svg>
  );
};

export const TournamentBracketView: React.FC<TournamentBracketViewProps> = ({
  brackets,
  variant = "club",
  accent = "amber",
  userTeam = "",
  year,
  finalTitle,
  isRoundUnlocked,
  forceDark = false,
  className = "",
}) => {
  const styles = ACCENT_STYLES[accent];
  const userTeamLower = userTeam.trim().toLowerCase();

  const orderedRounds = useMemo(() => {
    const keys = Object.keys(brackets || {}).filter(
      (k) => Array.isArray(brackets[k]) && brackets[k].length > 0
    );
    keys.sort((a, b) => {
      const ia = ROUND_ORDER.indexOf(a);
      const ib = ROUND_ORDER.indexOf(b);
      if (ia === -1 && ib === -1) return a.localeCompare(b);
      if (ia === -1) return -1;
      if (ib === -1) return 1;
      return ia - ib;
    });
    return keys;
  }, [brackets]);

  if (orderedRounds.length === 0) return null;

  // Separate PLAYOFFS visually from the pure binary tree if present
  const maxMatchesInTree = Math.max(...orderedRounds.map((r) => brackets[r].length));
  const rowPitch = maxMatchesInTree >= 12 ? 78 : maxMatchesInTree >= 8 ? 82 : 96;
  const treeHeight = Math.max(240, maxMatchesInTree * rowPitch);

  const finalRoundKey = orderedRounds[orderedRounds.length - 1];
  const finalUnlocked = !isRoundUnlocked || isRoundUnlocked(finalRoundKey);
  const finalMatch = finalRoundKey === "F" ? brackets[finalRoundKey]?.[0] : null;
  const championWinner = finalUnlocked && finalMatch ? (() => {
    const side = resolveWinnerSide(finalMatch);
    if (!side) return null;
    const names = getTeamNames(finalMatch);
    const scores = getScores(finalMatch);
    const champName = side === "home" ? names.home : names.away;
    const runnerName = side === "home" ? names.away : names.home;
    const scoreText =
      scores.hasScore && scores.homeScore != null && scores.awayScore != null
        ? `${scores.homeScore}–${scores.awayScore}${
            scores.isPens && scores.homePens != null && scores.awayPens != null
              ? ` (${scores.homePens}–${scores.awayPens}p)`
              : scores.isAet
              ? " AET"
              : ""
          }`
        : "";
    return { champName, runnerName, scoreText, isUserChamp: Boolean(userTeamLower) && champName.toLowerCase() === userTeamLower };
  })() : null;

  const surfaceCard = forceDark
    ? "bg-slate-900/90 border-white/10"
    : "bg-[var(--bg-secondary)]/95 border-[var(--border-color)]";
  const surfaceLocked = forceDark
    ? "bg-slate-900/40 border-white/10"
    : "bg-[var(--bg-tertiary)]/55 border-[var(--border-color)]/70";
  const dividerClass = forceDark ? "border-white/[0.07]" : "border-[var(--border-color)]/60";
  const textPrimary = forceDark ? "text-slate-100" : "text-[var(--text-primary)]";
  const textMuted = forceDark ? "text-slate-400" : "text-[var(--text-muted)]";
  const scorePillBg = forceDark ? "bg-slate-950/70" : "bg-[var(--bg-tertiary)]/80";
  const neutralLine = forceDark ? "rgba(148, 163, 184, 0.25)" : "rgba(100, 116, 139, 0.3)";

  return (
    <div className={`w-full overflow-x-auto pb-3 scroll-gpu-layer ${className}`}>
      <div className="inline-flex min-w-full items-start px-1 pt-1">
        {orderedRounds.map((roundKey, rIdx) => {
          const matches = brackets[roundKey] || [];
          const unlocked = !isRoundUnlocked || isRoundUnlocked(roundKey);
          const isFinal = roundKey === "F";
          const nextRoundKey = orderedRounds[rIdx + 1];
          const nextMatchesCount = nextRoundKey ? (brackets[nextRoundKey] || []).length : 0;
          const nextUnlocked = nextRoundKey ? (!isRoundUnlocked || isRoundUnlocked(nextRoundKey)) : false;
          const label = isFinal && finalTitle ? finalTitle : (ROUND_LABELS[roundKey] || roundKey);
          const colWidth = isFinal ? "w-[224px]" : "w-[206px]";

          return (
            <React.Fragment key={roundKey}>
              <div className={`${colWidth} shrink-0 flex flex-col`}>
                {/* Round Header */}
                <div className="mb-3 px-0.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={`w-1.5 h-3.5 rounded-full shrink-0 ${unlocked ? styles.headerBar : "bg-slate-500/40"}`} />
                    <span className={`text-[11px] font-black uppercase tracking-wider truncate ${unlocked ? styles.headerText : textMuted}`}>
                      {label}
                    </span>
                  </div>
                  <span className={`text-[10px] font-mono tabular-nums shrink-0 ${textMuted}`}>
                    {unlocked
                      ? `${matches.length} ${matches.length === 1 ? "tie" : "ties"}`
                      : "Pending"}
                  </span>
                </div>

                {/* Match Slots Container (Exact vertical alignment across rounds) */}
                <div
                  className="flex flex-col justify-around"
                  style={{ height: `${treeHeight}px` }}
                >
                  {matches.map((m, idx) => {
                    if (!unlocked) {
                      return (
                        <div
                          key={`${roundKey}-locked-${idx}`}
                          className={`h-[56px] rounded-lg border border-dashed ${surfaceLocked} px-3 flex items-center justify-between gap-2`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <Lock className={`w-3 h-3 shrink-0 opacity-60 ${textMuted}`} />
                            <span className={`text-[11px] font-medium truncate ${textMuted}`}>
                              TBD vs TBD
                            </span>
                          </div>
                          <span className={`text-[10px] font-mono tabular-nums opacity-60 ${textMuted}`}>
                            —
                          </span>
                        </div>
                      );
                    }

                    const { home, away } = getTeamNames(m);
                    const scores = getScores(m);
                    const winnerSide = resolveWinnerSide(m);
                    const isUserMatch =
                      Boolean(m.isPlayerMatch) ||
                      (Boolean(userTeamLower) &&
                        (home.toLowerCase() === userTeamLower ||
                          away.toLowerCase() === userTeamLower));
                    const isHomeWin = winnerSide === "home";
                    const isAwayWin = winnerSide === "away";
                    const hasLegs =
                      Boolean(m.isTwoLegged) &&
                      m.leg1Home != null &&
                      m.leg1Away != null &&
                      m.leg2Home != null &&
                      m.leg2Away != null;
                    const metaNote = hasLegs
                      ? `L1 ${m.leg1Home}-${m.leg1Away} · L2 ${m.leg2Home}-${m.leg2Away}${scores.isAet ? " · AET" : ""}`
                      : scores.isPens && scores.homePens != null && scores.awayPens != null
                      ? `Pens ${scores.homePens}–${scores.awayPens}`
                      : scores.isAet
                      ? "After Extra Time"
                      : "";

                    return (
                      <div
                        key={`${roundKey}-${idx}`}
                        className={`rounded-lg border overflow-hidden transition-colors ${
                          isUserMatch
                            ? `${styles.playerBg} ${styles.playerBorder} ${styles.playerGlow}`
                            : isFinal
                            ? `${surfaceCard} ${styles.championBorder}`
                            : surfaceCard
                        }`}
                      >
                        {/* Home Team Row */}
                        <div
                          className={`px-2.5 h-[29px] flex items-center justify-between gap-2 border-b ${dividerClass} ${
                            isHomeWin ? "bg-emerald-500/[0.06]" : ""
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0 flex-1">
                            <TeamBadge name={home} variant={variant} year={year} />
                            <span
                              className={`text-[11.5px] truncate ${
                                isHomeWin
                                  ? `font-bold ${textPrimary}`
                                  : isAwayWin
                                  ? `font-normal opacity-60 ${textMuted}`
                                  : `font-medium ${textPrimary}`
                              }`}
                              title={home}
                            >
                              {home}
                            </span>
                            {isHomeWin && (
                              <Check className="w-3 h-3 text-emerald-500 shrink-0 ml-auto" strokeWidth={3} />
                            )}
                          </div>
                          <div className={`px-1.5 py-0.5 rounded min-w-[26px] text-center font-mono text-[11px] font-bold tabular-nums shrink-0 ${scorePillBg} ${isHomeWin ? styles.winnerScore : isAwayWin ? `${textMuted} opacity-65` : textPrimary}`}>
                            {scores.homeScore != null ? scores.homeScore : "–"}
                            {scores.isPens && scores.homePens != null && (
                              <sup className="text-[8.5px] ml-0.5 opacity-90">{scores.homePens}</sup>
                            )}
                          </div>
                        </div>

                        {/* Away Team Row */}
                        <div
                          className={`px-2.5 h-[29px] flex items-center justify-between gap-2 ${
                            isAwayWin ? "bg-emerald-500/[0.06]" : ""
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0 flex-1">
                            <TeamBadge name={away} variant={variant} year={year} />
                            <span
                              className={`text-[11.5px] truncate ${
                                isAwayWin
                                  ? `font-bold ${textPrimary}`
                                  : isHomeWin
                                  ? `font-normal opacity-60 ${textMuted}`
                                  : `font-medium ${textPrimary}`
                              }`}
                              title={away}
                            >
                              {away}
                            </span>
                            {isAwayWin && (
                              <Check className="w-3 h-3 text-emerald-500 shrink-0 ml-auto" strokeWidth={3} />
                            )}
                          </div>
                          <div className={`px-1.5 py-0.5 rounded min-w-[26px] text-center font-mono text-[11px] font-bold tabular-nums shrink-0 ${scorePillBg} ${isAwayWin ? styles.winnerScore : isHomeWin ? `${textMuted} opacity-65` : textPrimary}`}>
                            {scores.awayScore != null ? scores.awayScore : "–"}
                            {scores.isPens && scores.awayPens != null && (
                              <sup className="text-[8.5px] ml-0.5 opacity-90">{scores.awayPens}</sup>
                            )}
                          </div>
                        </div>

                        {/* Compact tie meta line (only when legs / AET / penalties exist) */}
                        {metaNote && (
                          <div
                            className={`px-2.5 py-0.5 border-t ${dividerClass} flex items-center justify-between gap-1 text-[9.5px] font-mono tabular-nums ${textMuted} ${
                              forceDark ? "bg-slate-950/50" : "bg-[var(--bg-tertiary)]/40"
                            }`}
                          >
                            <span className="truncate">{hasLegs ? "2-Leg Agg" : scores.isPens ? "Penalties" : "Extra Time"}</span>
                            <span className="shrink-0 font-semibold">{metaNote}</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Tree Connector Lines to Next Round */}
              {nextRoundKey && (
                <div className="pt-[28px] shrink-0">
                  <BracketConnectors
                    leftCount={matches.length}
                    rightCount={nextMatchesCount}
                    height={treeHeight}
                    strokeColor={unlocked && nextUnlocked ? styles.lineActive : neutralLine}
                    dashed={!unlocked || !nextUnlocked}
                  />
                </div>
              )}
            </React.Fragment>
          );
        })}

        {/* Champion Spotlight Column */}
        {championWinner && (
          <>
            <div className="pt-[28px] shrink-0">
              <BracketConnectors
                leftCount={1}
                rightCount={1}
                height={treeHeight}
                strokeColor={styles.lineActive}
              />
            </div>
            <div className="w-[196px] shrink-0 flex flex-col">
              <div className="mb-3 px-0.5 flex items-center gap-2">
                <Trophy className={`w-3.5 h-3.5 ${styles.championText}`} />
                <span className={`text-[11px] font-black uppercase tracking-wider ${styles.championText}`}>
                  Champion
                </span>
              </div>
              <div
                className="flex flex-col justify-center"
                style={{ height: `${treeHeight}px` }}
              >
                <div
                  className={`rounded-xl border p-4 text-center ${styles.championBorder} ${styles.championBg} ${
                    championWinner.isUserChamp ? styles.playerGlow : ""
                  }`}
                >
                  <div className="w-11 h-11 mx-auto mb-2.5 rounded-full bg-amber-500/15 border border-amber-500/35 flex items-center justify-center">
                    {variant === "nation" ? (
                      <TeamBadge name={championWinner.champName} variant="nation" year={year} />
                    ) : (
                      <ClubLogo
                        clubName={championWinner.champName}
                        year={year}
                        className="w-7 h-7 object-contain"
                      />
                    )}
                  </div>
                  <div className={`text-sm font-black tracking-tight leading-snug ${textPrimary}`}>
                    {championWinner.champName}
                  </div>
                  <div className={`text-[10.5px] mt-1 font-medium ${textMuted}`}>
                    def. {championWinner.runnerName}
                  </div>
                  {championWinner.scoreText && (
                    <div className={`text-[11px] font-mono font-bold tabular-nums mt-2 pt-2 border-t ${dividerClass} ${styles.championText}`}>
                      {championWinner.scoreText}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default TournamentBracketView;
