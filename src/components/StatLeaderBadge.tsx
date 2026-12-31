import React from "react";
import { Crown, Sparkles, Shield, Target, TrendingUp } from "lucide-react";
import type { StatLeaderSignal } from "../utils/statLeaders";

const TONE_CLASSES: Record<StatLeaderSignal["tone"], string> = {
  gold: "bg-amber-400/20 text-amber-800 dark:text-amber-300 border-amber-500/45",
  sky: "bg-sky-400/20 text-sky-800 dark:text-sky-300 border-sky-500/45",
  emerald: "bg-emerald-400/20 text-emerald-800 dark:text-emerald-300 border-emerald-500/45",
  purple: "bg-purple-400/20 text-purple-800 dark:text-purple-300 border-purple-500/45",
  amber: "bg-orange-400/20 text-orange-800 dark:text-orange-300 border-orange-500/45",
};

const ICON_BY_ID: Record<StatLeaderSignal["id"], React.ComponentType<{ className?: string }>> = {
  goals: Crown,
  assists: Sparkles,
  ga: TrendingUp,
  rating: Target,
  cleansheets: Shield,
};

export const StatLeaderBadge: React.FC<{
  signal: StatLeaderSignal;
  compact?: boolean;
}> = ({ signal, compact = false }) => {
  const Icon = ICON_BY_ID[signal.id] || Crown;
  return (
    <span
      title={`${signal.label} (${signal.valueText}) — ${signal.detail}`}
      className={`inline-flex items-center gap-1 rounded-md border font-black uppercase tracking-wider whitespace-nowrap ${
        compact ? "px-1.5 py-0.5 text-[9px]" : "px-2 py-1 text-[10px]"
      } ${TONE_CLASSES[signal.tone]}`}
    >
      <Icon className={compact ? "w-2.5 h-2.5 shrink-0" : "w-3 h-3 shrink-0"} />
      <span>{compact ? signal.shortLabel : `#1 ${signal.label}`}</span>
      {!compact && <span className="font-mono opacity-85">· {signal.valueText}</span>}
    </span>
  );
};

export const StatLeaderStrip: React.FC<{
  signals: StatLeaderSignal[];
  compact?: boolean;
}> = ({ signals, compact = false }) => {
  if (!signals || signals.length === 0) return null;
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {signals.map((s) => (
        <StatLeaderBadge key={s.id} signal={s} compact={compact} />
      ))}
    </div>
  );
};
