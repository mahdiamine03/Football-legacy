import React, { useState } from "react";
import { CustomPlayer, JourneyState, PositionRetraining } from "../types";
import { getCompatibleRetrainingPositions, calculatePositionSuitability, completePositionChange } from "../utils/positionEngine";
import { calculateOvr } from "../utils/ovrSystem";
import { Compass, RefreshCw, Zap, Activity, CheckCircle2, ArrowRight, ShieldCheck, Info, Sparkles, Award } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface Props {
  player: CustomPlayer;
  setPlayer: React.Dispatch<React.SetStateAction<CustomPlayer>>;
  state: JourneyState;
  setState: React.Dispatch<React.SetStateAction<JourneyState>>;
  prepPointsLeft: number;
  setPrepPointsLeft: React.Dispatch<React.SetStateAction<number>>;
  playSound: (sound: string) => void;
}

export const PositionRetrainingHub: React.FC<Props> = ({
  player,
  setPlayer,
  state,
  setState,
  prepPointsLeft,
  setPrepPointsLeft,
  playSound,
}) => {
  const [selectedTargetPos, setSelectedTargetPos] = useState<string | null>(null);
  const [notification, setNotification] = useState<{ text: string; subtext: string } | null>(null);

  const curPos = (player.position || "ST").toUpperCase();
  const atts = player.attributes || ({} as any);
  const currentOvr = calculateOvr(atts, curPos);

  const compatibleList = getCompatibleRetrainingPositions(curPos);
  const retraining = player.positionRetraining;

  const currentRetrainingTarget = retraining?.isRetrainingActive ? retraining.targetPosition : null;

  const startOrTrainPosition = (targetPos: string) => {
    if (prepPointsLeft < 1) return;
    if ((state.fitness ?? 80) <= 7) return;

    const suit = calculatePositionSuitability(player, targetPos);
    const projOvr = calculateOvr(atts, targetPos);

    const prevProg = retraining?.targetPosition === targetPos ? retraining.progress : 0;
    const newProg = Math.min(100, prevProg + 35);

    if (newProg >= 100) {
      playSound("achievement");
      setNotification({
        text: `🎯 POSITION FAMILIARITY MASTERED: ${targetPos}!`,
        subtext: `You have reached 100% tactical readiness to play ${targetPos}. You can now execute the switch!`,
      });
    } else {
      playSound("click");
      setNotification({
        text: `Tactical Retraining: +35% ${targetPos}`,
        subtext: `Familiarity now at ${newProg}% readiness`,
      });
    }

    setTimeout(() => setNotification(null), 3000);

    setPrepPointsLeft((prev) => prev - 1);
    setState((prev) => ({
      ...prev,
      fitness: Math.max(5, (prev.fitness ?? 80) - 7),
      managerRel: Math.min(100, (prev.managerRel ?? 75) + 1),
    }));

    setPlayer((prev) => ({
      ...prev,
      positionRetraining: {
        targetPosition: targetPos,
        progress: newProg,
        matchesTrained: (retraining?.matchesTrained || 0) + 1,
        suitabilityScore: suit.suitabilityScore,
        projectedOvr: projOvr,
        isRetrainingActive: true,
      },
    }));
  };

  const executeSwitch = (targetPos: string) => {
    const res = completePositionChange(player, targetPos);
    playSound("achievement");
    setNotification({
      text: `🔄 OFFICIAL POSITION SWITCH: ${targetPos}!`,
      subtext: res.headline,
    });
    setTimeout(() => setNotification(null), 4000);

    setPlayer(res.updatedPlayer);
    setState((prev) => ({
      ...prev,
      historyEvents: [...(prev.historyEvents || []), res.headline],
    }));
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -15, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="p-3.5 rounded-xl bg-amber-500 text-slate-950 shadow-md flex items-center justify-between font-bold"
          >
            <div className="flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-slate-950 shrink-0" />
              <div>
                <p className="text-xs sm:text-sm uppercase tracking-wider">{notification.text}</p>
                <p className="text-xs font-semibold opacity-85">{notification.subtext}</p>
              </div>
            </div>
            <Award className="w-5 h-5 text-slate-950 shrink-0" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Banner */}
      <div className="p-4 sm:p-5 rounded-xl paper-darker border border-[var(--border-color)] shadow-xs">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-400 block">
              Optional Tactical Re-Specialization
            </span>
            <h3 className="text-lg sm:text-xl font-display font-extrabold text-[var(--text-primary)] flex items-center gap-2">
              <Compass className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
              <span>Position Retraining Center</span>
            </h3>
            <p className="text-xs text-[var(--text-secondary)] max-w-2xl leading-relaxed">
              Transition to an adjacent or complementary tactical position throughout your career. Train positional awareness, tactical positioning, and spacing to increase familiarity before executing a complete role change.
            </p>
          </div>

          <div className="px-4 py-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-center shrink-0 w-full md:w-auto">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)] block mb-0.5">
              Current Primary Role
            </span>
            <div className="text-xl font-bold text-blue-600 dark:text-blue-400 font-mono flex items-center justify-center gap-2 tabular-nums">
              <span>{curPos}</span>
              <span className="text-xs text-[var(--text-muted)] font-normal">({currentOvr} OVR)</span>
            </div>
            {player.secondaryPositions && player.secondaryPositions.length > 0 && (
              <div className="text-[10px] text-[var(--text-muted)] font-mono mt-0.5">
                Secondary: {player.secondaryPositions.join(", ")}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Compatible Positions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {compatibleList.map((comp) => {
          const suit = calculatePositionSuitability(player, comp.targetPosition);
          const projOvr = calculateOvr(atts, comp.targetPosition);
          const isCurrentActive = retraining?.targetPosition === comp.targetPosition && retraining?.isRetrainingActive;
          const prog = isCurrentActive ? retraining.progress : 0;
          const canTrain = prepPointsLeft >= 1 && (state.fitness ?? 80) > 7;

          return (
            <div
              key={comp.targetPosition}
              className={`p-4 rounded-xl border transition-colors flex flex-col justify-between h-full shadow-xs ${
                isCurrentActive
                  ? "paper-darker border-blue-500/50 ring-1 ring-blue-500/25"
                  : "paper-bg border-[var(--border-color)] hover:border-blue-500/40"
              }`}
            >
              <div>
                {/* Header */}
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-2xl font-black font-mono p-2 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-blue-600 dark:text-blue-400 shrink-0">
                      {comp.targetPosition}
                    </span>
                    <div className="min-w-0">
                      <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-500/35 inline-block">
                        {comp.category} Retraining
                      </span>
                      <h4 className="font-black text-sm text-[var(--text-primary)] mt-1">{comp.name}</h4>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] block">Projected OVR</span>
                    <span
                      className={`text-sm font-black font-mono ${
                        projOvr >= currentOvr ? "text-emerald-600 dark:text-emerald-400" : "text-amber-700 dark:text-amber-400"
                      }`}
                    >
                      {projOvr} OVR
                    </span>
                  </div>
                </div>

                {/* Real-Life Examples */}
                <div className="p-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-xs text-[var(--text-secondary)] mb-3 flex items-center gap-2">
                  <Info className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                  <span>
                    <strong className="text-[var(--text-primary)]">Real-world Icons:</strong> {comp.realLifeExamples}
                  </span>
                </div>

                {/* Tactical Suitability */}
                <div className="space-y-1.5 mb-4">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-[var(--text-muted)]">Tactical Natural Suitability:</span>
                    <span className="font-bold text-blue-700 dark:text-blue-300">{suit.suitabilityScore}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-[var(--bg-primary)] rounded-full overflow-hidden border border-[var(--border-color)]">
                    <div
                      className="h-full bg-blue-500 rounded-full"
                      style={{ width: `${suit.suitabilityScore}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary)] leading-snug">{comp.tacticalStyle}</p>
                </div>
              </div>

              {/* Progress & Actions */}
              <div className="pt-3 border-t border-[var(--border-color)] space-y-2">
                <div className="flex items-center justify-between text-xs font-mono text-[var(--text-muted)]">
                  <span>Tactical Familiarity</span>
                  <span className="font-bold text-blue-600 dark:text-blue-400">{prog}% Ready</span>
                </div>

                <div className="w-full h-2 bg-[var(--bg-primary)] rounded-full overflow-hidden mb-3 border border-[var(--border-color)]">
                  <div
                    className="h-full bg-gradient-to-r from-blue-600 to-emerald-400 transition-all duration-300"
                    style={{ width: `${prog}%` }}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={!canTrain}
                    onClick={() => startOrTrainPosition(comp.targetPosition)}
                    className={`h-9 px-3 rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 transition-colors ${
                      canTrain
                        ? "bg-blue-600 hover:bg-blue-500 text-white cursor-pointer"
                        : "paper-darker text-[var(--text-muted)] cursor-not-allowed border border-[var(--border-color)] opacity-65"
                    }`}
                  >
                    <Zap className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    <span>Train (+35% · 1 AP)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => executeSwitch(comp.targetPosition)}
                    className="h-9 px-3 rounded-lg font-bold text-xs bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                    <span>Switch Role</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
