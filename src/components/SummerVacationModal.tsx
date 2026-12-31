import { getCurrency } from "../utils/currency";
import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Palmtree,
  Compass,
  Sparkles,
  Award,
  CheckCircle2,
  Camera,
  ChevronRight,
  ChevronLeft,
  Calendar,
  MapPin,
  ShieldCheck,
  Check,
  RotateCcw,
  Activity,
  Heart,
  Users,
  TrendingUp,
} from "lucide-react";
import { CustomPlayer, JourneyState } from "../types";
import {
  VACATION_DESTINATIONS,
  VacationDestination,
  SummerVacationRecord,
  generateSummerVacationDates,
} from "../data/vacationData";
import { getNationFlagUrl } from "../utils/logos";

interface Props {
  player: CustomPlayer;
  state: JourneyState;
  onCompleteVacation: (
    updatedPlayer: CustomPlayer,
    updatedState: JourneyState,
    record: SummerVacationRecord,
  ) => void;
  playSound?: (sound: string) => void;
  showToast?: (msg: string, type?: "success" | "warning" | "info" | "error") => void;
}

const THEME_META: Record<
  VacationDestination["theme"],
  { label: string; accent: string; postcardGradient: string }
> = {
  luxury_party: {
    label: "Luxury & Nightlife",
    accent: "text-amber-700 dark:text-amber-400",
    postcardGradient: "from-amber-900 via-orange-950 to-slate-950",
  },
  wellness_recovery: {
    label: "Total Recovery",
    accent: "text-teal-700 dark:text-teal-400",
    postcardGradient: "from-cyan-900 via-teal-950 to-slate-950",
  },
  celebrity_bootcamp: {
    label: "Elite Conditioning",
    accent: "text-rose-700 dark:text-rose-400",
    postcardGradient: "from-rose-900 via-indigo-950 to-slate-950",
  },
  zen_mindset: {
    label: "Zen & Focus",
    accent: "text-emerald-700 dark:text-emerald-400",
    postcardGradient: "from-emerald-900 via-slate-900 to-slate-950",
  },
  charity_roots: {
    label: "Roots & Community",
    accent: "text-emerald-700 dark:text-emerald-400",
    postcardGradient: "from-emerald-900 via-teal-950 to-slate-950",
  },
  alpine_endurance: {
    label: "Alpine Endurance",
    accent: "text-sky-700 dark:text-sky-400",
    postcardGradient: "from-sky-900 via-slate-900 to-slate-950",
  },
  family_estate: {
    label: "Family & Reset",
    accent: "text-amber-700 dark:text-amber-400",
    postcardGradient: "from-stone-800 via-amber-950 to-slate-950",
  },
};

export const SummerVacationModal: React.FC<Props> = ({
  player,
  state,
  onCompleteVacation,
  playSound,
  showToast,
}) => {
  const availableMoney =
    typeof state?.money === "number" && Number.isFinite(state.money) ? state.money : 0;
  const currentYear =
    typeof state?.year === "number" && Number.isFinite(state.year)
      ? state.year
      : new Date().getFullYear();
  const playerName = player?.name || "Player";

  const [step, setStep] = useState<"DESTINATION" | "ACTIVITY" | "POLAROID">("DESTINATION");
  const [selectedDestination, setSelectedDestination] = useState<VacationDestination>(
    VACATION_DESTINATIONS[0],
  );
  const [selectedActivityId, setSelectedActivityId] = useState<string>(
    VACATION_DESTINATIONS[0]?.activities?.[0]?.id ?? "",
  );
  const [randomEvent, setRandomEvent] = useState<{
    title: string;
    description: string;
    outcome: string;
    type: "positive" | "controversial" | "inspiring" | "viral";
  } | null>(() => {
    const first = VACATION_DESTINATIONS[0];
    return first?.randomEvents?.[0] || null;
  });

  const bodyScrollRef = useRef<HTMLDivElement>(null);
  const vacationDates = generateSummerVacationDates(currentYear);

  useEffect(() => {
    if (bodyScrollRef.current) {
      bodyScrollRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [step]);

  const handleSelectDestination = (dest: VacationDestination) => {
    if (playSound) playSound("tick");
    setSelectedDestination(dest);
    setSelectedActivityId(dest.activities?.[0]?.id ?? "");

    const rand = dest.randomEvents?.length
      ? dest.randomEvents[Math.floor(Math.random() * dest.randomEvents.length)]
      : null;
    setRandomEvent(rand);
  };

  const handleProceedToActivities = () => {
    if (availableMoney < (selectedDestination.cost ?? 0)) {
      if (showToast) showToast("Insufficient funds for this luxury vacation package!", "warning");
      return;
    }
    if (playSound) playSound("milestone");
    setStep("ACTIVITY");
  };

  const handleProceedToPolaroid = () => {
    if (playSound) playSound("camera");
    setStep("POLAROID");
  };

  const handleFinalizeVacation = () => {
    if (playSound) playSound("success");

    const activity =
      selectedDestination.activities?.find((a) => a.id === selectedActivityId) ||
      selectedDestination.activities?.[0];
    const perks = selectedDestination.perks;
    const destinationCost = selectedDestination.cost ?? 0;

    let updatedPlayer = { ...player };
    if (perks.attributeBoost) {
      const attrName = perks.attributeBoost.attribute as keyof typeof updatedPlayer.attributes;
      if (updatedPlayer.attributes && typeof updatedPlayer.attributes[attrName] === "number") {
        updatedPlayer.attributes = {
          ...updatedPlayer.attributes,
          [attrName]: Math.min(99, Number(updatedPlayer.attributes[attrName]) + perks.attributeBoost.amount),
        };
      }
    }

    if (activity?.statMod) {
      Object.entries(activity.statMod).forEach(([k, v]) => {
        if (typeof v === "number" && updatedPlayer.attributes && k in updatedPlayer.attributes) {
          const key = k as keyof typeof updatedPlayer.attributes;
          updatedPlayer.attributes = {
            ...updatedPlayer.attributes,
            [key]: Math.min(99, Number(updatedPlayer.attributes[key]) + v),
          };
        }
      });
    }

    const newFitness = Math.max(20, Math.min(100, (state?.fitness || 75) + perks.fitnessChange));
    const newMorale = Math.max(10, Math.min(100, (state?.morale || 70) + perks.moraleChange));
    const newFansRel = Math.max(0, Math.min(100, (state?.fansRel || 60) + perks.fansRelChange));
    const newTeammatesRel = Math.max(0, Math.min(100, (state?.teammatesRel || 60) + perks.teammatesRelChange));
    const newManagerRel = Math.max(
      0,
      Math.min(100, (state?.managerRel || 60) + (perks.managerRelChange || 0)),
    );
    const activityTitle = activity?.title || "Off-Season Recovery";
    const outcomeSummary = activity?.outcomeSummary || "Completed off-season recovery.";

    const record: SummerVacationRecord = {
      year: currentYear,
      destinationId: selectedDestination.id,
      destinationName: selectedDestination.name,
      location: `${selectedDestination.location}, ${selectedDestination.country}`,
      activityTitle,
      cost: destinationCost,
      notes: `${outcomeSummary} ${randomEvent ? `[Event: ${randomEvent.title} - ${randomEvent.outcome}]` : ""}`,
      polaroidCaption: selectedDestination.polaroidCaption,
      dateRange: vacationDates,
      statSummary: `Fitness ${perks.fitnessChange >= 0 ? `+${perks.fitnessChange}%` : `${perks.fitnessChange}%`} • Morale +${perks.moraleChange}% • Fans +${perks.fansRelChange}%`,
    };

    const historyEntry = `[SUMMER VACATION ${currentYear}] Spent the off-season break in ${selectedDestination.location}, ${selectedDestination.country} (${selectedDestination.name}). ${activityTitle}: ${outcomeSummary}`;

    const updatedState: JourneyState = {
      ...state,
      money: Math.max(0, availableMoney - destinationCost),
      fitness: newFitness,
      morale: newMorale,
      fansRel: newFansRel,
      teammatesRel: newTeammatesRel,
      managerRel: newManagerRel,
      historyEvents: [...(state?.historyEvents || []), historyEntry],
    };

    onCompleteVacation(updatedPlayer, updatedState, record);
  };

  const handleQuickSkipVacation = () => {
    if (playSound) playSound("click");
    const newFitness = Math.min(100, (state?.fitness || 75) + 12);
    const newMorale = Math.min(100, (state?.morale || 70) + 5);
    const record: SummerVacationRecord = {
      year: currentYear,
      destinationId: "home_recovery",
      destinationName: "Home Recovery Camp",
      location: "Private Training & Rest",
      activityTitle: "Quiet Off-Season Conditioning",
      cost: 0,
      notes: "Skipped luxury travel for focused recovery and light conditioning before pre-season.",
      polaroidCaption: `Focused summer reset (${currentYear})`,
      dateRange: vacationDates,
      statSummary: `Fitness +12% · Morale +5% · ${getCurrency()}0 Spent`,
    };
    const updatedState: JourneyState = {
      ...state,
      money: availableMoney,
      fitness: newFitness,
      morale: newMorale,
      historyEvents: [
        ...(state?.historyEvents || []),
        `[SUMMER BREAK ${currentYear}] Completed a quiet recovery break (+12% Fitness, +5% Morale).`,
      ],
    };
    onCompleteVacation(player, updatedState, record);
  };

  const selectedActivity =
    selectedDestination.activities?.find((a) => a.id === selectedActivityId) ||
    selectedDestination.activities?.[0];
  const selectedTheme = THEME_META[selectedDestination.theme];
  const canAffordSelected = availableMoney >= (selectedDestination.cost ?? 0);

  const steps: { id: "DESTINATION" | "ACTIVITY" | "POLAROID"; num: string; label: string }[] = [
    { id: "DESTINATION", num: "01", label: "Destination & Package" },
    { id: "ACTIVITY", num: "02", label: "Summer Activities" },
    { id: "POLAROID", num: "03", label: "Postcard & Perks" },
  ];
  const currentStepIdx = steps.findIndex((s) => s.id === step);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 lg:p-6 bg-black/75 backdrop-blur-md font-sans">
      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-5xl paper-bg border border-[var(--border-color)] rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92dvh] pb-safe"
      >
        {/* Clean Theme-Native Editorial Header */}
        <div className="px-5 sm:px-6 pt-4 pb-3 border-b border-[var(--border-color)] shrink-0">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl paper-darker border border-[var(--border-color)] flex items-center justify-center text-[var(--theme-accent)] shrink-0 mt-0.5">
                <Palmtree className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-mono font-semibold text-[var(--text-muted)]">
                  <span className="uppercase tracking-wider text-amber-700 dark:text-amber-400 font-bold">
                    Official Summer Holiday
                  </span>
                  <span aria-hidden="true" className="text-[var(--text-faint)]">·</span>
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Calendar className="w-3 h-3 shrink-0" />
                    {vacationDates}
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-[var(--text-primary)] font-display tracking-tight uppercase leading-tight mt-0.5">
                  Off-Season Summer Vacation
                </h2>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  Choose how to recharge before pre-season training begins.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <div className="text-left md:text-right pr-3 md:border-r border-[var(--border-color)] tabular-nums">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] block">
                  Available Funds
                </span>
                <span className="text-sm sm:text-base font-black font-mono text-emerald-700 dark:text-emerald-400">
                  {getCurrency()}
                  {availableMoney.toLocaleString()}
                </span>
              </div>
              <button
                type="button"
                onClick={handleQuickSkipVacation}
                className="min-h-[38px] px-3.5 py-2 rounded-xl paper-darker hover:border-[var(--theme-accent)] border border-[var(--border-color)] text-[var(--text-primary)] text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                title="Take a free recovery break (+12% Fitness, +5% Morale) and continue straight to the Transfer Window"
              >
                <span>Quick Rest &amp; Skip</span>
                <ChevronRight className="w-3.5 h-3.5 text-[var(--text-muted)]" />
              </button>
            </div>
          </div>

          {/* Crisp Editorial Step Rail */}
          <div className="mt-3.5 pt-2.5 border-t border-[var(--border-color)] flex items-center gap-2 sm:gap-6 overflow-x-auto no-scrollbar">
            {steps.map((s, idx) => {
              const isActive = s.id === step;
              const isCompleted = idx < currentStepIdx;
              const canJumpBack = idx < currentStepIdx;

              return (
                <React.Fragment key={s.id}>
                  <button
                    type="button"
                    disabled={!canJumpBack}
                    onClick={() => {
                      if (canJumpBack) {
                        if (playSound) playSound("tick");
                        setStep(s.id);
                      }
                    }}
                    className={`flex items-center gap-2 py-1 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                      canJumpBack ? "cursor-pointer hover:text-[var(--text-primary)]" : "cursor-default"
                    } ${
                      isActive
                        ? "text-[var(--text-primary)] font-bold"
                        : isCompleted
                          ? "text-emerald-700 dark:text-emerald-400"
                          : "text-[var(--text-muted)]"
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-mono font-black shrink-0 ${
                        isActive
                          ? "bg-[var(--theme-accent)] text-white"
                          : isCompleted
                            ? "bg-emerald-600/15 text-emerald-700 dark:text-emerald-400 border border-emerald-600/30"
                            : "paper-darker text-[var(--text-muted)] border border-[var(--border-color)]"
                      }`}
                    >
                      {isCompleted ? <Check className="w-3 h-3" /> : s.num}
                    </span>
                    <span>{s.label}</span>
                  </button>
                  {idx < steps.length - 1 && (
                    <ChevronRight className="w-3.5 h-3.5 text-[var(--text-faint)] shrink-0" />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Independently Scrollable Body */}
        <div
          ref={bodyScrollRef}
          className="flex-1 min-h-0 overflow-y-auto custom-scrollbar px-5 sm:px-6 py-4"
        >
          <AnimatePresence mode="wait">
            {/* STEP 1: DESTINATION SELECTION */}
            {step === "DESTINATION" && (
              <motion.div
                key="dest-step"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className="space-y-3.5"
              >
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-1">
                  <div>
                    <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--text-primary)] flex items-center gap-1.5">
                      <Compass className="w-3.5 h-3.5 text-[var(--theme-accent)]" />
                      <span>Select Holiday Destination</span>
                    </h3>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                      Each destination offers distinct physical recovery, morale, fan appeal, and off-season skill perks.
                    </p>
                  </div>
                  <span className="text-[11px] font-mono text-[var(--text-muted)] tabular-nums">
                    {VACATION_DESTINATIONS.length} Curated Packages
                  </span>
                </div>

                {/* Destination Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {VACATION_DESTINATIONS.map((dest) => {
                    const isSelected = selectedDestination.id === dest.id;
                    const destCost = dest.cost ?? 0;
                    const canAfford = availableMoney >= destCost;
                    const themeInfo = THEME_META[dest.theme];

                    return (
                      <button
                        key={dest.id}
                        type="button"
                        onClick={() => handleSelectDestination(dest)}
                        className={`text-left p-4 rounded-xl border transition-colors cursor-pointer relative flex flex-col justify-between gap-3 ${
                          isSelected
                            ? "paper-bg border-[var(--theme-accent)] shadow-sm ring-1 ring-[var(--theme-accent)]/35"
                            : "paper-darker border-[var(--border-color)] hover:border-[var(--theme-accent)]/55"
                        } ${!canAfford ? "opacity-60" : ""}`}
                      >
                        <div className="space-y-2">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 text-[10px] font-mono font-bold uppercase tracking-wider mb-1">
                                <img
                                  src={getNationFlagUrl(dest.country)}
                                  alt={dest.country}
                                  referrerPolicy="no-referrer"
                                  className="w-4 h-3 object-cover rounded-[2px] border border-black/15 shrink-0"
                                />
                                <span className={themeInfo.accent}>{themeInfo.label}</span>
                                <span aria-hidden="true" className="text-[var(--text-faint)]">·</span>
                                <span className="text-[var(--text-muted)] truncate normal-case font-sans font-medium">
                                  {dest.location}, {dest.country}
                                </span>
                              </div>
                              <h4 className="font-black text-sm sm:text-[15px] text-[var(--text-primary)] font-display uppercase tracking-wide leading-snug">
                                {dest.name}
                              </h4>
                            </div>

                            <div className="text-right shrink-0 tabular-nums">
                              <div className="flex items-center justify-end gap-1.5">
                                <span
                                  className={`text-sm font-mono font-black ${
                                    canAfford
                                      ? "text-emerald-700 dark:text-emerald-400"
                                      : "text-rose-700 dark:text-rose-400"
                                  }`}
                                >
                                  {getCurrency()}
                                  {destCost.toLocaleString()}
                                </span>
                                {isSelected && (
                                  <CheckCircle2 className="w-4 h-4 text-[var(--theme-accent)] shrink-0" />
                                )}
                              </div>
                              <span className="text-[10px] font-mono text-[var(--text-muted)] block">
                                {canAfford ? "All-Inclusive" : "Insufficient Funds"}
                              </span>
                            </div>
                          </div>

                          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                            {dest.description}
                          </p>
                        </div>

                        {/* Unboxed Tabular Impact Strip */}
                        <div className="pt-2.5 border-t border-[var(--border-color)]/80 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-mono font-bold tabular-nums">
                          {dest.perks.fitnessChange !== 0 && (
                            <span
                              className={
                                dest.perks.fitnessChange > 0
                                  ? "text-emerald-700 dark:text-emerald-400"
                                  : "text-rose-700 dark:text-rose-400"
                              }
                            >
                              Fitness {dest.perks.fitnessChange > 0 ? `+${dest.perks.fitnessChange}%` : `${dest.perks.fitnessChange}%`}
                            </span>
                          )}
                          <span aria-hidden="true" className="text-[var(--text-faint)]">·</span>
                          <span className="text-sky-700 dark:text-sky-400">
                            Morale +{dest.perks.moraleChange}%
                          </span>
                          {dest.perks.fansRelChange > 0 && (
                            <>
                              <span aria-hidden="true" className="text-[var(--text-faint)]">·</span>
                              <span className="text-indigo-700 dark:text-indigo-400">
                                Fans +{dest.perks.fansRelChange}%
                              </span>
                            </>
                          )}
                          {dest.perks.attributeBoost && (
                            <>
                              <span aria-hidden="true" className="text-[var(--text-faint)]">·</span>
                              <span className="text-amber-700 dark:text-amber-400">
                                +{dest.perks.attributeBoost.amount} {dest.perks.attributeBoost.attribute.toUpperCase()}
                              </span>
                            </>
                          )}
                          {dest.perks.injuryResistanceBonus && (
                            <>
                              <span aria-hidden="true" className="text-[var(--text-faint)]">·</span>
                              <span className="inline-flex items-center gap-1 text-teal-700 dark:text-teal-400">
                                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                                Injury Shield
                              </span>
                            </>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* STEP 2: ACTIVITIES & SUMMER STORYLINE */}
            {step === "ACTIVITY" && (
              <motion.div
                key="activity-step"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
              >
                {/* Left: Signature Activities */}
                <div className="lg:col-span-8 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--text-primary)] flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-[var(--theme-accent)]" />
                        <span>Choose Signature Summer Activity</span>
                      </h3>
                      <p className="text-xs text-[var(--text-muted)] mt-0.5">
                        Pick your highlight itinerary event in {selectedDestination.location}.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {selectedDestination.activities.map((act, idx) => {
                      const isSelected = selectedActivityId === act.id;

                      return (
                        <button
                          key={act.id}
                          type="button"
                          onClick={() => {
                            if (playSound) playSound("tick");
                            setSelectedActivityId(act.id);
                          }}
                          className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer flex items-start gap-3.5 ${
                            isSelected
                              ? "paper-bg border-[var(--theme-accent)] ring-1 ring-[var(--theme-accent)]/35 shadow-xs"
                              : "paper-darker border-[var(--border-color)] hover:border-[var(--theme-accent)]/50"
                          }`}
                        >
                          <span
                            className={`text-xs font-mono font-black pt-0.5 tabular-nums shrink-0 ${
                              isSelected ? "text-[var(--theme-accent)]" : "text-[var(--text-faint)]"
                            }`}
                          >
                            0{idx + 1}
                          </span>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <h5 className="font-bold text-sm text-[var(--text-primary)] leading-snug">
                                {act.title}
                              </h5>
                              {isSelected && (
                                <CheckCircle2 className="w-4 h-4 text-[var(--theme-accent)] shrink-0" />
                              )}
                            </div>
                            <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
                              {act.description}
                            </p>
                            <div className="mt-2 pt-2 border-t border-[var(--border-color)]/60 text-[11px] font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                              {act.outcomeSummary}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Right: Destination Summary & Dynamic Encounter */}
                <div className="lg:col-span-4 space-y-3.5">
                  <div className="paper-darker border border-[var(--border-color)] rounded-xl p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                          <img
                            src={getNationFlagUrl(selectedDestination.country)}
                            alt={selectedDestination.country}
                            referrerPolicy="no-referrer"
                            className="w-4 h-3 object-cover rounded-[2px] border border-black/15 shrink-0"
                          />
                          <span>{selectedDestination.country}</span>
                        </div>
                        <h4 className="text-sm font-black font-display uppercase tracking-wide text-[var(--text-primary)] leading-tight">
                          {selectedDestination.name}
                        </h4>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStep("DESTINATION")}
                        className="px-2.5 py-1 rounded-lg paper-bg border border-[var(--border-color)] hover:border-[var(--theme-accent)] text-[11px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-1 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                      >
                        <RotateCcw className="w-3 h-3" />
                        Change
                      </button>
                    </div>

                    <p className="text-xs italic text-[var(--text-muted)]">
                      &ldquo;{selectedDestination.tagline}&rdquo;
                    </p>

                    <div className="pt-2.5 border-t border-[var(--border-color)] space-y-1.5 text-xs font-mono tabular-nums">
                      <div className="flex justify-between">
                        <span className="text-[var(--text-muted)]">Package Cost</span>
                        <span className="font-bold text-[var(--text-primary)]">
                          {getCurrency()}
                          {(selectedDestination.cost ?? 0).toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[var(--text-muted)]">Fitness Impact</span>
                        <span
                          className={`font-bold ${
                            selectedDestination.perks.fitnessChange >= 0
                              ? "text-emerald-700 dark:text-emerald-400"
                              : "text-rose-700 dark:text-rose-400"
                          }`}
                        >
                          {selectedDestination.perks.fitnessChange >= 0
                            ? `+${selectedDestination.perks.fitnessChange}%`
                            : `${selectedDestination.perks.fitnessChange}%`}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[var(--text-muted)]">Morale Boost</span>
                        <span className="font-bold text-sky-700 dark:text-sky-400">
                          +{selectedDestination.perks.moraleChange}%
                        </span>
                      </div>
                      {selectedDestination.perks.attributeBoost && (
                        <div className="flex justify-between">
                          <span className="text-[var(--text-muted)]">Attribute Bonus</span>
                          <span className="font-bold text-amber-700 dark:text-amber-400">
                            +{selectedDestination.perks.attributeBoost.amount}{" "}
                            {selectedDestination.perks.attributeBoost.attribute.toUpperCase()}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {randomEvent && (
                    <div className="p-4 paper-darker border border-indigo-500/35 rounded-xl space-y-1.5">
                      <div className="flex items-center justify-between text-[10px] font-mono font-bold uppercase tracking-wider">
                        <span className="text-indigo-700 dark:text-indigo-400">Summer Encounter</span>
                        <span className="text-[var(--text-muted)]">{randomEvent.type}</span>
                      </div>
                      <h5 className="text-sm font-bold text-[var(--text-primary)] leading-snug">
                        {randomEvent.title}
                      </h5>
                      <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                        {randomEvent.description}
                      </p>
                      <p className="text-[11px] font-mono text-indigo-700 dark:text-indigo-400 font-bold pt-1">
                        {randomEvent.outcome}
                      </p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* STEP 3: POSTCARD & RECAP */}
            {step === "POLAROID" && (
              <motion.div
                key="polaroid-step"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center py-1"
              >
                {/* Left: Editorial Travel Postcard */}
                <div className="lg:col-span-6 flex justify-center">
                  <div className="w-full max-w-md bg-white text-slate-900 p-3.5 pb-5 rounded-2xl shadow-lg border border-slate-200 font-sans">
                    <div
                      className={`h-52 sm:h-56 rounded-xl bg-gradient-to-br ${selectedTheme.postcardGradient} relative overflow-hidden flex flex-col justify-between p-4`}
                    >
                      <div className="flex justify-between items-center gap-2">
                        <div className="flex items-center gap-2">
                          <img
                            src={getNationFlagUrl(selectedDestination.country)}
                            alt={selectedDestination.country}
                            referrerPolicy="no-referrer"
                            className="w-6 h-4 object-cover rounded-[3px] border border-white/30 shrink-0"
                          />
                          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-white/90">
                            {selectedDestination.country}
                          </span>
                        </div>
                        <span className="text-[10px] font-mono uppercase tracking-wider text-amber-200 font-bold tabular-nums">
                          {vacationDates}
                        </span>
                      </div>

                      <div className="my-auto py-2">
                        <div className="text-[10px] font-mono uppercase tracking-widest text-amber-300 font-bold">
                          {selectedTheme.label}
                        </div>
                        <h4 className="text-xl sm:text-2xl font-black text-white font-display tracking-wide uppercase leading-tight mt-0.5">
                          {selectedDestination.location}
                        </h4>
                        <p className="text-xs text-slate-200 mt-1">
                          {selectedDestination.name}
                        </p>
                      </div>

                      <div className="flex justify-between items-center text-[11px] font-mono text-slate-200 border-t border-white/15 pt-2">
                        <span className="font-semibold">{playerName}</span>
                        <span className="tabular-nums">No. {player?.shirtNumber || "10"}</span>
                      </div>
                    </div>

                    <div className="mt-3.5 px-1.5 text-center">
                      <p className="font-serif italic text-sm text-slate-800 font-semibold leading-snug">
                        &ldquo;{selectedDestination.polaroidCaption}&rdquo;
                      </p>
                      <p className="text-[10px] font-mono text-slate-500 mt-1 uppercase tracking-wider">
                        {playerName} · Off-Season {currentYear}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Right: Summary & Gains Breakdown */}
                <div className="lg:col-span-6 space-y-4">
                  <div>
                    <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-amber-700 dark:text-amber-400">
                      Off-Season Summary · {currentYear}
                    </div>
                    <h3 className="text-xl sm:text-2xl font-black text-[var(--text-primary)] font-display tracking-tight uppercase mt-0.5">
                      Ready for Pre-Season
                    </h3>
                    <p className="text-xs text-[var(--text-muted)] mt-1 leading-relaxed">
                      You are returning to the training ground recovered and mentally sharp for the upcoming campaign.
                    </p>
                  </div>

                  {/* 2x2 Tabular Gains Grid */}
                  <div className="grid grid-cols-2 gap-2.5 font-mono tabular-nums">
                    <div className="p-3 paper-darker rounded-xl border border-[var(--border-color)]">
                      <span className="text-[10px] text-[var(--text-muted)] uppercase font-bold flex items-center gap-1.5">
                        <Activity className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        Fitness
                      </span>
                      <span
                        className={`text-lg font-black block mt-0.5 ${
                          selectedDestination.perks.fitnessChange >= 0
                            ? "text-emerald-700 dark:text-emerald-400"
                            : "text-rose-700 dark:text-rose-400"
                        }`}
                      >
                        {selectedDestination.perks.fitnessChange >= 0
                          ? `+${selectedDestination.perks.fitnessChange}%`
                          : `${selectedDestination.perks.fitnessChange}%`}
                      </span>
                    </div>

                    <div className="p-3 paper-darker rounded-xl border border-[var(--border-color)]">
                      <span className="text-[10px] text-[var(--text-muted)] uppercase font-bold flex items-center gap-1.5">
                        <Heart className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                        Morale
                      </span>
                      <span className="text-lg font-black text-sky-700 dark:text-sky-400 block mt-0.5">
                        +{selectedDestination.perks.moraleChange}%
                      </span>
                    </div>

                    <div className="p-3 paper-darker rounded-xl border border-[var(--border-color)]">
                      <span className="text-[10px] text-[var(--text-muted)] uppercase font-bold flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                        Fan Respect
                      </span>
                      <span className="text-lg font-black text-indigo-700 dark:text-indigo-400 block mt-0.5">
                        +{selectedDestination.perks.fansRelChange}%
                      </span>
                    </div>

                    <div className="p-3 paper-darker rounded-xl border border-[var(--border-color)]">
                      <span className="text-[10px] text-[var(--text-muted)] uppercase font-bold flex items-center gap-1.5">
                        <Award className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                        Total Cost
                      </span>
                      <span className="text-lg font-black text-[var(--text-primary)] block mt-0.5">
                        {getCurrency()}
                        {(selectedDestination.cost ?? 0).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {/* Highlight Activity & Perk Notes */}
                  <div className="p-3.5 paper-darker border border-[var(--border-color)] rounded-xl space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--text-muted)]">
                        Selected Activity
                      </span>
                      {selectedDestination.perks.attributeBoost && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold text-amber-700 dark:text-amber-400">
                          <TrendingUp className="w-3.5 h-3.5" />+
                          {selectedDestination.perks.attributeBoost.amount}{" "}
                          {selectedDestination.perks.attributeBoost.attribute.toUpperCase()}
                        </span>
                      )}
                    </div>
                    <p className="font-bold text-[var(--text-primary)]">
                      {selectedActivity?.title || "Off-Season Recovery"}
                    </p>
                    <p className="text-[var(--text-secondary)] leading-relaxed">
                      {selectedActivity?.outcomeSummary || "Completed off-season recovery."}
                    </p>
                    {randomEvent && (
                      <p className="text-[11px] font-mono text-indigo-700 dark:text-indigo-400 pt-1.5 border-t border-[var(--border-color)]/70">
                        Encounter: {randomEvent.title} — {randomEvent.outcome}
                      </p>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Sticky Footer Action Bar */}
        <div className="px-5 sm:px-6 py-3 border-t border-[var(--border-color)] paper-bg shrink-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {step === "DESTINATION" && (
            <>
              <div className="flex items-center gap-2.5 text-xs min-w-0">
                <MapPin className="w-4 h-4 text-[var(--theme-accent)] shrink-0" />
                <div className="truncate">
                  <span className="text-[var(--text-muted)]">Selected: </span>
                  <span className="font-bold text-[var(--text-primary)]">
                    {selectedDestination.name}
                  </span>
                  <span className="text-[var(--text-muted)] font-mono tabular-nums ml-1.5">
                    ({getCurrency()}
                    {(selectedDestination.cost ?? 0).toLocaleString()})
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={handleProceedToActivities}
                disabled={!canAffordSelected}
                className="min-h-[40px] px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Confirm &amp; Plan Activities</span>
                <ChevronRight className="w-4 h-4 shrink-0" />
              </button>
            </>
          )}

          {step === "ACTIVITY" && (
            <>
              <button
                type="button"
                onClick={() => {
                  if (playSound) playSound("tick");
                  setStep("DESTINATION");
                }}
                className="min-h-[38px] px-4 py-2 rounded-xl paper-darker border border-[var(--border-color)] hover:border-[var(--theme-accent)] text-[var(--text-primary)] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <ChevronLeft className="w-4 h-4 shrink-0" />
                <span>Back to Destinations</span>
              </button>
              <button
                type="button"
                onClick={handleProceedToPolaroid}
                className="min-h-[40px] px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Camera className="w-4 h-4 shrink-0" />
                <span>Preview Postcard &amp; Perks</span>
                <ChevronRight className="w-4 h-4 shrink-0" />
              </button>
            </>
          )}

          {step === "POLAROID" && (
            <>
              <button
                type="button"
                onClick={() => {
                  if (playSound) playSound("tick");
                  setStep("ACTIVITY");
                }}
                className="min-h-[38px] px-4 py-2 rounded-xl paper-darker border border-[var(--border-color)] hover:border-[var(--theme-accent)] text-[var(--text-primary)] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <ChevronLeft className="w-4 h-4 shrink-0" />
                <span>Back to Activities</span>
              </button>
              <button
                type="button"
                onClick={handleFinalizeVacation}
                className="min-h-[40px] px-6 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Conclude Vacation &amp; Return for Pre-Season</span>
              </button>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
};
