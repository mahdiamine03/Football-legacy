import React, { useState } from "react";
import { CustomPlayer, JourneyState } from "../types";
import { Star, Zap, Activity, Sparkles, CheckCircle2, Award, ShieldAlert, TrendingUp } from "lucide-react";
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

interface WFDrill {
  id: string;
  title: string;
  desc: string;
  apCost: number;
  fitnessCost: number;
  xpGain: number;
  badge: string;
  icon: string;
}

const WEAK_FOOT_DRILLS: WFDrill[] = [
  {
    id: "wf_wall_passing",
    title: "Weak-Foot Wall Rebound & First Touch",
    desc: "Repetitive rhythmic passing off rebound boards strictly using the non-dominant foot to develop muscle memory and ankle lock.",
    apCost: 1,
    fitnessCost: 5,
    xpGain: 25,
    badge: "FUNDAMENTAL",
    icon: "🧱",
  },
  {
    id: "wf_first_touch_press",
    title: "Weak-Foot Control Under Heavy Press",
    desc: "Receiving high-velocity driven balls with the weaker foot to open up body shape and escape tight midfield markers.",
    apCost: 1,
    fitnessCost: 7,
    xpGain: 30,
    badge: "CONTROL",
    icon: "⚡",
  },
  {
    id: "wf_precision_finishing",
    title: "Non-Dominant Angle Precision Finishing",
    desc: "Targeted shooting sessions into corner netting from difficult weak-side angles with simulated defender pressure.",
    apCost: 1,
    fitnessCost: 9,
    xpGain: 35,
    badge: "FINISHING",
    icon: "🎯",
  },
  {
    id: "wf_ambidextrous_clinic",
    title: "Ambidextrous Striking & Curler Masterclass",
    desc: "High-intensity dead-ball and open-play curlers testing max power, dipping trajectory, and curve off the non-preferred foot.",
    apCost: 2,
    fitnessCost: 12,
    xpGain: 65,
    badge: "MASTERCLASS",
    icon: "🚀",
  },
];

export const WeakFootTrainingHub: React.FC<Props> = ({
  player,
  setPlayer,
  state,
  setState,
  prepPointsLeft,
  setPrepPointsLeft,
  playSound,
}) => {
  const [notification, setNotification] = useState<{ text: string; subtext: string } | null>(null);

  const currentWf = player.weakFoot || 3;
  const currentXp = player.weakFootProgress || 0;
  const isMaxed = currentWf >= 5;

  const getTierLabel = (stars: number) => {
    switch (stars) {
      case 1:
        return { label: "One-Footed Reliance", color: "text-rose-600 dark:text-rose-400", desc: "Severe shooting & passing penalties when forced onto weak foot." };
      case 2:
        return { label: "Reluctant Off-Foot", color: "text-amber-700 dark:text-amber-400", desc: "Noticeable hesitation; struggles to finish difficult off-foot chances." };
      case 3:
        return { label: "Standard Competence", color: "text-blue-600 dark:text-blue-400", desc: "Solid professional baseline; comfortable for standard short passes." };
      case 4:
        return { label: "Very Strong & Dangerous", color: "text-emerald-600 dark:text-emerald-400", desc: "Can curl, drive, and score clinical finishes from either side." };
      case 5:
        return { label: "5★ Ambidextrous Mastery", color: "text-amber-600 dark:text-amber-300", desc: "100% complete two-footed mastery. Defenders cannot force onto a weak side!" };
      default:
        return { label: "Standard Competence", color: "text-blue-600 dark:text-blue-400", desc: "" };
    }
  };

  const tierInfo = getTierLabel(currentWf);

  const executeDrill = (drill: WFDrill) => {
    if (isMaxed) return;
    if (prepPointsLeft < drill.apCost) return;
    if ((state.fitness ?? 80) <= drill.fitnessCost) return;

    const newXp = currentXp + drill.xpGain;
    let newWf = currentWf;
    let remXp = newXp;
    let didUpgrade = false;

    if (newXp >= 100) {
      newWf = Math.min(5, currentWf + 1);
      remXp = newWf >= 5 ? 100 : newXp - 100;
      didUpgrade = true;
      playSound("achievement");
      setNotification({
        text: `⭐ WEAK-FOOT UPGRADE: Reached ${newWf}★ Stars!`,
        subtext: newWf === 5 ? "Achieved legendary 5★ Ambidextrous Mastery!" : `Now unlocked ${newWf}-Star weak foot capability!`,
      });
    } else {
      playSound("click");
      setNotification({
        text: `+${drill.xpGain} Weak-Foot XP`,
        subtext: `${remXp}/100 XP towards ${currentWf + 1}★ Stars`,
      });
    }

    setTimeout(() => setNotification(null), 3000);

    setPrepPointsLeft((prev) => prev - drill.apCost);
    setState((prev) => ({
      ...prev,
      fitness: Math.max(5, (prev.fitness ?? 80) - drill.fitnessCost),
      managerRel: Math.min(100, (prev.managerRel ?? 75) + 1),
    }));

    setPlayer((prev) => ({
      ...prev,
      weakFoot: newWf,
      weakFootProgress: remXp,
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

      {/* Weak-Foot Status Hero Banner */}
      <div className="p-4 sm:p-5 rounded-xl paper-darker border border-[var(--border-color)] shadow-xs relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/35">
                Non-Dominant Foot Laboratory
              </span>
              <span className="text-xs text-[var(--text-muted)] font-mono">
                Preferred: <strong className="text-[var(--text-primary)]">{player.preferredFoot || "Right"}</strong>
              </span>
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-[var(--text-primary)] flex flex-wrap items-center gap-x-2 gap-y-1">
              <span>Weak-Foot Ability:</span>
              <span className={tierInfo.color}>{tierInfo.label}</span>
            </h3>
            <p className="text-xs text-[var(--text-secondary)] max-w-xl leading-relaxed">
              {tierInfo.desc}
            </p>
          </div>

          {/* Star Visualizer & XP Progress */}
          <div className="p-5 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-center shrink-0 w-full md:w-64 shadow-inner">
            <div className="flex items-center justify-center gap-1.5 mb-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`w-7 h-7 transition-all ${
                    star <= currentWf
                      ? "text-amber-500 dark:text-amber-400 fill-amber-500 dark:fill-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.45)]"
                      : "text-[var(--text-faint)] opacity-35"
                  }`}
                />
              ))}
            </div>

            <div className="text-xs font-mono font-bold text-[var(--text-secondary)] mb-2">
              {isMaxed ? (
                <span className="text-amber-700 dark:text-amber-300 flex items-center justify-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Maxed 5★ Mastery
                </span>
              ) : (
                <span>Next Star: {currentXp} / 100 XP</span>
              )}
            </div>

            {/* Progress Bar */}
            <div className="w-full h-2.5 bg-[var(--bg-tertiary)] rounded-full overflow-hidden p-0.5 border border-[var(--border-color)]">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${isMaxed ? 100 : currentXp}%` }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="h-full bg-gradient-to-r from-amber-500 to-amber-300 rounded-full shadow-md"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Drill Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {WEAK_FOOT_DRILLS.map((drill) => {
          const canAfford = !isMaxed && prepPointsLeft >= drill.apCost && (state.fitness ?? 80) > drill.fitnessCost;

          return (
            <div
              key={drill.id}
              className="p-4 rounded-xl paper-bg border border-[var(--border-color)] hover:border-amber-500/45 transition-colors shadow-xs flex flex-col justify-between h-full"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-xl w-9 h-9 rounded-lg paper-darker border border-[var(--border-color)] flex items-center justify-center shrink-0">
                      {drill.icon}
                    </span>
                    <div className="min-w-0">
                      <span className="text-[11px] font-mono uppercase tracking-wider text-amber-700 dark:text-amber-400 font-semibold block">
                        {drill.badge}
                      </span>
                      <h4 className="font-bold text-sm text-[var(--text-primary)] leading-snug">{drill.title}</h4>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/30 text-xs font-mono font-bold shrink-0">
                    +{drill.xpGain} XP
                  </span>
                </div>

                <p className="text-xs text-[var(--text-secondary)] leading-relaxed mb-3.5">
                  {drill.desc}
                </p>
              </div>

              <div className="pt-3 border-t border-[var(--border-color)]/60 flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 text-xs font-mono tabular-nums shrink-0">
                  <span className="text-amber-700 dark:text-amber-400 font-bold">{drill.apCost} AP</span>
                  <span className="text-rose-600 dark:text-rose-400 font-semibold">-{drill.fitnessCost}% Fit</span>
                </div>

                <button
                  type="button"
                  disabled={!canAfford}
                  onClick={() => executeDrill(drill)}
                  className={`flex-1 h-9 px-3 rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 transition-colors ${
                    isMaxed
                      ? "paper-darker text-[var(--text-muted)] cursor-not-allowed border border-[var(--border-color)]"
                      : canAfford
                      ? "bg-amber-500 text-slate-950 hover:bg-amber-400 cursor-pointer"
                      : "paper-darker text-[var(--text-muted)] cursor-not-allowed border border-[var(--border-color)] opacity-65"
                  }`}
                >
                  {isMaxed ? (
                    <span>Weak-Foot Maxed (5★)</span>
                  ) : prepPointsLeft < drill.apCost ? (
                    <span>Need {drill.apCost} AP</span>
                  ) : (state.fitness ?? 80) <= drill.fitnessCost ? (
                    <span>Too Fatigued</span>
                  ) : (
                    <>
                      <span>Execute Drill</span>
                      <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
