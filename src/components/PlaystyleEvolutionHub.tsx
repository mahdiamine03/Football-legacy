import React, { useState } from "react";
import { CustomPlayer, JourneyState, PlaystyleTrait } from "../types";
import { MASTER_PLAYSTYLE_TRAITS } from "../utils/playstyleEngine";
import { Sparkles, Zap, Activity, CheckCircle2, Lock, Flame, Brain, Shield, Crosshair, Dna, Info, Award } from "lucide-react";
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

export const PlaystyleEvolutionHub: React.FC<Props> = ({
  player,
  setPlayer,
  state,
  setState,
  prepPointsLeft,
  setPrepPointsLeft,
  playSound,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [notification, setNotification] = useState<{ text: string; subtext: string } | null>(null);

  const currentTraits = player.traits || [];
  const playstyleXP = player.playstyleXP || {};
  const atts = player.attributes || ({} as any);
  const age = state.age || 20;

  const categories = ["All", "Scoring", "Playmaking", "Dribbling", "Defending", "Mental"];

  const filteredTraits = MASTER_PLAYSTYLE_TRAITS.filter((t) => {
    if (selectedCategory === "All") return true;
    return t.category === selectedCategory;
  });

  const meetsTraitReqs = (trait: PlaystyleTrait) =>
    Object.entries(trait.requiredAttributes).every(([attr, minVal]) => (atts[attr] || 0) >= minVal);

  const trainTraitXP = (trait: PlaystyleTrait) => {
    if (currentTraits.includes(trait.name)) return;
    if (prepPointsLeft < 1) return;
    if ((state.fitness ?? 80) <= 7) return;

    const xpBonus = meetsTraitReqs(trait) ? 50 : 35;
    const currentXP = playstyleXP[trait.name] || 0;
    const newXP = currentXP + xpBonus;
    const didUnlock = newXP >= 100;

    let updatedTraits = [...currentTraits];
    if (didUnlock) {
      updatedTraits.push(trait.name);
      playSound("achievement");
      setNotification({
        text: `✨ TRAIT UNLOCKED: ${trait.name}!`,
        subtext: trait.inGameEffect,
      });
    } else {
      playSound("click");
      setNotification({
        text: `+${xpBonus} XP for ${trait.name}`,
        subtext: `${newXP}/100 XP towards unlocking`,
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
      traits: updatedTraits,
      playstyleXP: {
        ...playstyleXP,
        [trait.name]: Math.min(100, newXP),
      },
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
            <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-purple-700 dark:text-purple-400 block">
              Playstyle Evolution &amp; Specialization Lab
            </span>
            <h3 className="text-lg sm:text-xl font-display font-extrabold text-[var(--text-primary)] flex items-center gap-2">
              <Dna className="w-5 h-5 text-purple-600 dark:text-purple-400 shrink-0" />
              <span>Traits &amp; Dynamic Playstyle Masteries</span>
            </h3>
            <p className="text-xs text-[var(--text-secondary)] max-w-2xl leading-relaxed">
              Traits define your signature on-pitch identity. Develop new traits by hitting attribute thresholds or spending Action Points on specialized mastery drills. As you age past 30+, physical traits evolve into veteran masteries.
            </p>
          </div>

          <div className="px-4 py-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-center shrink-0 w-full md:w-auto">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)] block mb-0.5">
              Active Traits
            </span>
            <div className="text-xl font-bold text-amber-700 dark:text-amber-400 font-mono tabular-nums">
              {currentTraits.length} <span className="text-xs text-[var(--text-muted)] font-normal">Unlocked</span>
            </div>
          </div>
        </div>

        {/* Category Filters */}
        <div className="flex items-center gap-1.5 mt-4 overflow-x-auto no-scrollbar pb-0.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`h-8 px-3 rounded-lg font-semibold text-xs transition-colors shrink-0 cursor-pointer border ${
                selectedCategory === cat
                  ? "bg-purple-600 text-white border-purple-500"
                  : "bg-[var(--bg-primary)] text-[var(--text-secondary)] border-[var(--border-color)] hover:text-[var(--text-primary)]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Traits Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
        {filteredTraits.map((trait) => {
          const isUnlocked = currentTraits.includes(trait.name);
          const xp = playstyleXP[trait.name] || 0;
          const canAfford = !isUnlocked && prepPointsLeft >= 1 && (state.fitness ?? 80) > 7;
          const xpGainForTrait = meetsTraitReqs(trait) ? 50 : 35;

          // Check attribute requirements
          const reqList = Object.entries(trait.requiredAttributes);

          return (
            <div
              key={trait.id}
              className={`p-4 rounded-xl border transition-colors flex flex-col justify-between h-full shadow-xs relative overflow-hidden ${
                isUnlocked
                  ? "paper-darker border-amber-500/50 ring-1 ring-amber-500/25"
                  : "paper-bg border-[var(--border-color)] hover:border-purple-500/40"
              }`}
            >
              <div>
                {/* Header */}
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-2xl p-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] shrink-0">
                      {trait.icon}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded bg-[var(--bg-primary)] text-purple-700 dark:text-purple-300 border border-[var(--border-color)]">
                          {trait.category}
                        </span>
                        {trait.fadesWithAge && (
                          <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30">
                            Ages past 31
                          </span>
                        )}
                      </div>
                      <h4 className="font-black text-sm text-[var(--text-primary)] mt-1">{trait.name}</h4>
                    </div>
                  </div>

                  {isUnlocked && (
                    <span className="px-2 py-1 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/35 text-[10px] font-black uppercase tracking-wider flex items-center gap-1 shrink-0">
                      <CheckCircle2 className="w-3 h-3" /> Unlocked
                    </span>
                  )}
                </div>

                {/* Description */}
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed mb-3">
                  {trait.description}
                </p>

                {/* In-Game Match Effect */}
                <div className="p-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-xs text-emerald-700 dark:text-emerald-400 font-medium mb-3 flex items-start gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span>{trait.inGameEffect}</span>
                </div>

                {/* Requirements */}
                <div className="space-y-1 mb-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] block">
                    Stat Requirements:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {reqList.map(([attr, minVal]) => {
                      const cur = atts[attr] || 0;
                      const hasIt = cur >= minVal;
                      return (
                        <span
                          key={attr}
                          className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                            hasIt
                              ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40 font-bold"
                              : "bg-[var(--bg-primary)] text-[var(--text-muted)] border-[var(--border-color)]"
                          }`}
                        >
                          {attr.replace(/([A-Z])/g, " $1")}: {cur}/{minVal}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Progress & Actions */}
              {!isUnlocked && (
                <div className="pt-2 border-t border-[var(--border-color)]">
                  <div className="flex items-center justify-between text-xs font-mono text-[var(--text-muted)] mb-1.5">
                    <span>Mastery Progress</span>
                    <span className="font-bold text-amber-700 dark:text-amber-300">{xp}/100 XP</span>
                  </div>

                  <div className="w-full h-2 bg-[var(--bg-primary)] rounded-full overflow-hidden mb-3 border border-[var(--border-color)]">
                    <div
                      className="h-full bg-gradient-to-r from-purple-500 to-amber-400 transition-all duration-300"
                      style={{ width: `${xp}%` }}
                    />
                  </div>

                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={() => trainTraitXP(trait)}
                    className={`w-full h-9 px-3 rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 transition-colors ${
                      canAfford
                        ? "bg-purple-600 hover:bg-purple-500 text-white cursor-pointer"
                        : "paper-darker text-[var(--text-muted)] cursor-not-allowed border border-[var(--border-color)] opacity-65"
                    }`}
                  >
                    {prepPointsLeft < 1 ? (
                      <span>Need 1 AP</span>
                    ) : (state.fitness ?? 80) <= 7 ? (
                      <span>Too Fatigued</span>
                    ) : (
                      <>
                        <Zap className="w-3.5 h-3.5 text-amber-300" />
                        <span>Focus Mastery (+{xpGainForTrait} XP · 1 AP)</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
