import { CustomPlayer } from "../types";
import { motion } from "motion/react";
import {
  Play,
  X,
  ArrowLeft,
  ArrowRight,
  Home,
  Zap,
  Target,
  Activity,
  Shield,
  Footprints,
  TrendingUp,
} from "lucide-react";
import { NATION_CODES, getNationFlagUrl } from "../utils/logos";
import { RealPlayerImage } from "./RealPlayerImage";
import { ClubLogo } from "./ClubLogo";
import { getPositionalRatings } from "../utils/positionalRatings";
import { getPeakCurvePresetMeta } from "../utils/ovrSystem";
import { RealVsWhatIfComparison } from "./RealVsWhatIfComparison";

interface Props {
  player: CustomPlayer;
  msg: string;
  scenario?: any;
  onSimulate: () => void;
  onJourney?: () => void;
  onCancel: () => void;
  onExitToMenu?: () => void;
}

export function WhatIfPreviewScreen({
  player,
  msg,
  scenario,
  onSimulate,
  onJourney,
  onCancel,
  onExitToMenu,
}: Props) {
  const attrs = player.attributes;
  const posRatings = getPositionalRatings(attrs);
  const nationCode = NATION_CODES[player.nation] || "un";

  const attrGroups = [
    {
      name: "Pace",
      val: Math.round((attrs.pace + attrs.acceleration) / 2),
      icon: <Zap className="w-4 h-4" />,
    },
    {
      name: "Shooting",
      val: Math.round((attrs.finishing * 2 + attrs.longShots) / 3),
      icon: <Target className="w-4 h-4" />,
    },
    {
      name: "Passing",
      val: Math.round((attrs.passing * 2 + attrs.vision + attrs.crossing) / 4),
      icon: <ArrowRight className="w-4 h-4" />,
    },
    {
      name: "Dribbling",
      val: Math.round(
        (attrs.dribbling * 2 + attrs.ballControl + attrs.agility) / 4,
      ),
      icon: <Footprints className="w-4 h-4" />,
    },
    {
      name: "Defending",
      val: Math.round((attrs.defensiveAwareness + attrs.tackling) / 2),
      icon: <Shield className="w-4 h-4" />,
    },
    {
      name: "Physical",
      val: Math.round((attrs.stamina + attrs.strength + attrs.heading) / 3),
      icon: <Activity className="w-4 h-4" />,
    },
  ];

  const getColor = (val: number) => {
    if (val >= 90) return "text-amber-700 dark:text-amber-400 bg-amber-400/10 border-amber-500/30";
    if (val >= 80)
      return "text-emerald-700 dark:text-emerald-400 bg-emerald-400/10 border-emerald-500/30";
    if (val >= 70) return "text-sky-700 dark:text-sky-400 bg-sky-400/10 border-sky-500/30";
    if (val >= 60) return "text-[var(--text-tertiary)] paper-darker border-[var(--border-color)]";
    return "text-rose-700 dark:text-rose-400 bg-rose-400/10 border-rose-500/30";
  };

  const getBarColor = (val: number) => {
    if (val >= 90) return "bg-amber-400";
    if (val >= 80) return "bg-emerald-400";
    if (val >= 70) return "bg-sky-400";
    if (val >= 60) return "bg-slate-400";
    return "bg-rose-400";
  };

  const isTimeTravel = Boolean(player.isTimeTravelCareer || onExitToMenu);

  return (
    <div className="flex-1 flex flex-col items-center justify-center min-h-[70vh] max-w-4xl mx-auto w-full px-3 sm:px-4 pb-28 sm:pb-8">
      {/* Top Navigation & Exit Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 mb-5 sm:mb-6 pb-4 border-b border-[var(--border-color)]">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-2 px-3.5 py-2.5 min-h-[44px] rounded-xl paper-darker hover:bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-color)] text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{isTimeTravel ? "Back to Time Traveler" : "Back to Menu"}</span>
        </button>

        <div className="flex items-center gap-2">
          {isTimeTravel && onExitToMenu && (
            <button
              type="button"
              onClick={onExitToMenu}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 min-h-[44px] rounded-xl paper-darker hover:bg-rose-500/10 text-[var(--text-tertiary)] hover:text-rose-600 dark:hover:text-rose-400 border border-[var(--border-color)] hover:border-rose-500/30 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
            >
              <Home className="w-3.5 h-3.5" />
              <span className="hidden xs:inline">Main Menu</span>
            </button>
          )}
          <button
            type="button"
            onClick={onSimulate}
            className={`hidden sm:inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl ${
              isTimeTravel
                ? "bg-amber-600 hover:bg-amber-500 text-white"
                : "bg-indigo-600 hover:bg-indigo-500 text-white"
            } text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-sm`}
          >
            <Zap className="w-3.5 h-3.5 fill-current" />
            {isTimeTravel ? "Fast Sim Timeline" : "Fast Sim Career"}
          </button>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-6 sm:mb-10"
      >
        <span
          className={`${isTimeTravel ? "bg-amber-500/20 text-amber-700 dark:text-amber-400 border border-amber-500/30" : "bg-indigo-500/20 text-indigo-700 dark:text-indigo-400"} px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold uppercase tracking-widest mb-3 sm:mb-4 inline-flex items-center gap-2`}
        >
          {isTimeTravel ? (
            <>
              <Zap className="w-4 h-4" /> Timestream Intercepted
            </>
          ) : (
            "What If Scenario"
          )}
        </span>
        <h2 className="text-2xl sm:text-4xl md:text-5xl font-black font-display text-[var(--text-primary)] max-w-3xl leading-tight mb-4">
          {msg}
        </h2>
        {scenario && (
          <div className="flex items-center justify-center gap-6 mt-4">
            <div className="flex flex-col">
              <span className="text-xs uppercase tracking-widest text-[var(--text-faint)] font-bold">
                Realism
              </span>
              <span
                className={`text-xl font-bold font-display ${scenario.realism > 75 ? "text-emerald-600" : scenario.realism > 40 ? "text-amber-600" : "text-rose-600"}`}
              >
                {scenario.realism}%
              </span>
            </div>
            <div className="w-px h-8 paper-darker"></div>
            <div className="flex flex-col">
              <span className="text-xs uppercase tracking-widest text-[var(--text-faint)] font-bold">
                Likelihood
              </span>
              <span className="text-xl font-bold text-[var(--text-primary)] uppercase font-display">
                {scenario.likelihood}
              </span>
            </div>
          </div>
        )}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1], delay: 0.1 }}
        className={`w-full paper-darker border ${isTimeTravel ? "border-amber-500/40 shadow-[0_0_40px_rgba(217,119,6,0.15)]" : "border-[var(--border-color)] shadow-2xl"} rounded-2xl sm:rounded-[2rem] p-4 sm:p-8 relative overflow-hidden`}
      >
        {/* Profile Header */}
        <div className="flex flex-col md:flex-row items-center gap-5 sm:gap-8 mb-6 sm:mb-10 pb-6 sm:pb-8 border-b border-[var(--border-color)]">
          <div className="relative">
            <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-3xl border-4 border-[var(--border-color)] flex items-center justify-center overflow-hidden paper-darker shadow-xl">
              <RealPlayerImage
                name={player.name}
                fallbackBg="transparent"
                position={player.position}
                className="w-full h-full object-cover"
              />
            </div>
          {getNationFlagUrl(player.nation) && (
            <div className="absolute -bottom-3 -right-3 w-10 h-10 rounded-full overflow-hidden border-2 border-[var(--border-color)] shadow-lg">
              <img
                src={getNationFlagUrl(player.nation)}
                alt={player.nation}
                className="w-full h-full object-cover"
              />
            </div>
          )}
          </div>

          <div className="flex-1 text-center md:text-left">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 sm:gap-3 text-xs sm:text-sm font-medium mb-3">
              <span className="paper-darker px-3 py-1 rounded-full text-[var(--text-tertiary)] font-bold">
                {player.nation}
              </span>
              <span className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 px-3 py-1 rounded-full border border-emerald-500/20 font-bold uppercase tracking-wider text-xs">
                {player.position || "CM"}
              </span>
              <span className="flex gap-2 items-center bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 px-3 py-1 rounded-full border border-indigo-500/20 font-bold uppercase tracking-wider text-xs">
                <ClubLogo
                  clubName={player.startClub || ""}
                  year={player.startYear || scenario?.startYear}
                  className="w-4 h-4 object-contain"
                />
                {scenario?.scenarioProfile?.eraClubName || player.startClub}
                {(player.startYear || scenario?.startYear) && (
                  <span className="font-mono opacity-80">
                    ({player.startYear || scenario?.startYear})
                  </span>
                )}
              </span>
              {scenario?.scenarioProfile && (
                <span className="bg-amber-500/15 text-amber-700 dark:text-amber-400 px-3 py-1 rounded-full border border-amber-500/30 font-mono tabular-nums font-black text-xs">
                  Age {player.startAge} · {scenario.scenarioProfile.startOvr} OVR
                  {" → "}
                  {scenario.scenarioProfile.peakPot} POT
                </span>
              )}
              {scenario?.scenarioProfile?.scenarioModifierLabel && (
                <span className="bg-purple-500/15 text-purple-700 dark:text-purple-400 px-3 py-1 rounded-full border border-purple-500/30 font-black uppercase tracking-wider text-[11px]">
                  {scenario.scenarioProfile.scenarioModifierLabel}
                </span>
              )}
            </div>
            <h3 className="text-2xl sm:text-4xl font-display font-black text-[var(--text-primary)]">
              {player.name}
            </h3>
            {player.peakConfig && (
              <div className="mt-2.5 flex flex-wrap items-center justify-center md:justify-start gap-x-4 gap-y-1 text-xs font-mono tabular-nums text-[var(--text-secondary)]">
                <span className="inline-flex items-center gap-1.5 font-bold text-[var(--theme-accent)]">
                  <TrendingUp className="w-3.5 h-3.5" />
                  Peak {player.peakConfig.peakOvr} OVR
                </span>
                <span>
                  Launch {player.ovr ?? "—"} OVR
                </span>
                <span>
                  Prime Ages {player.peakConfig.peakStartAge}–{player.peakConfig.peakEndAge}
                </span>
                <span className="text-[var(--text-muted)]">
                  {player.peakConfig.curvePreset === "custom"
                    ? "Custom Curve"
                    : getPeakCurvePresetMeta(player.peakConfig.curvePreset).label}
                </span>
              </div>
            )}
            {scenario?.eraContext && (
              <p className="mt-2 text-xs text-amber-700 dark:text-amber-400 font-semibold bg-amber-500/10 border border-amber-500/25 rounded-xl px-3.5 py-2 inline-block">
                {scenario.eraContext}
              </p>
            )}
            {scenario?.scenarioProfile && (
              <div className="mt-3 flex flex-wrap items-center justify-center md:justify-start gap-2 text-[11px] font-bold">
                <span className="paper-darker border border-[var(--border-color)] rounded-lg px-2.5 py-1 text-[var(--text-secondary)]">
                  Injury Risk: {scenario.scenarioProfile.resolvedHiddenBoosts.injuryRisk}%
                </span>
                <span className="paper-darker border border-[var(--border-color)] rounded-lg px-2.5 py-1 text-[var(--text-secondary)]">
                  Longevity: {scenario.scenarioProfile.resolvedHiddenBoosts.longevity}
                </span>
                <span className="paper-darker border border-[var(--border-color)] rounded-lg px-2.5 py-1 text-[var(--text-secondary)]">
                  Clutch: {scenario.scenarioProfile.resolvedHiddenBoosts.clutchFactor}
                </span>
                {scenario.scenarioProfile.loyaltyMode === "loyal" && (
                  <span className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg px-2.5 py-1 text-emerald-600">
                    One-Club Loyalty Lock
                  </span>
                )}
                {scenario.scenarioProfile.preCareerMode === "fresh-slate" && (
                  <span className="bg-sky-500/10 border border-sky-500/30 rounded-lg px-2.5 py-1 text-sky-600">
                    Fresh 0-Stat Slate
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Real History vs Point of Divergence Comparison */}
        {(scenario?.realHistory || scenario?.scenarioProfile?.realHistory) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8 pb-8 border-b border-[var(--border-color)]">
            <div className="paper-darker border border-[var(--border-color)] rounded-2xl p-4">
              <div className="text-[11px] font-black uppercase tracking-widest text-[var(--text-muted)] mb-1.5">
                Real History
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {scenario?.realHistory || scenario?.scenarioProfile?.realHistory}
              </p>
            </div>
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4">
              <div className="text-[11px] font-black uppercase tracking-widest text-amber-600 mb-1.5">
                Point of Divergence ({player.startYear || scenario?.startYear})
              </div>
              <p className="text-xs text-[var(--text-primary)] leading-relaxed font-medium">
                {scenario?.divergencePoint ||
                  scenario?.scenarioProfile?.divergencePoint ||
                  scenario?.description}
              </p>
            </div>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {/* Face Stats */}
          <div>
            <h4 className="text-[var(--text-muted)] font-bold uppercase tracking-widest text-sm mb-6">
              Modified Attributes
            </h4>
            <div className="space-y-4">
              {attrGroups.map((g) => (
                <div key={g.name} className="flex items-center gap-3 sm:gap-4">
                  <div className="w-24 sm:w-28 flex items-center gap-1.5 sm:gap-2 text-[var(--text-tertiary)] font-bold text-xs sm:text-sm shrink-0">
                    {g.icon} {g.name}
                  </div>
                  <div className="flex-1 h-2 paper-darker rounded-full overflow-hidden flex items-center">
                    <div
                      className={`h-full rounded-full ${getBarColor(g.val)}`}
                      style={{ width: `${g.val}%` }}
                    ></div>
                  </div>
                  <div
                    className={`w-12 h-8 flex items-center justify-center rounded-lg border font-bold text-sm ${getColor(g.val)}`}
                  >
                    {g.val}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Positional OVRs */}
          <div>
            <h4 className="text-[var(--text-muted)] font-bold uppercase tracking-widest text-sm mb-6">
              Positional Ratings
            </h4>
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
              {Object.entries({
                ST: posRatings.ST,
                WING: posRatings.WING,
                CAM: posRatings.CAM,
                CM: posRatings.CM,
                CDM: posRatings.CDM,
                CB: posRatings.CB,
                FB: posRatings.FB,
              }).map(([pos, ovr]) => (
                <div
                  key={pos}
                  className={`flex flex-col items-center justify-center p-2.5 sm:p-3 rounded-xl border ${getColor(ovr)}`}
                >
                  <span className="text-xl sm:text-2xl font-black font-display">
                    {ovr}
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-widest opacity-80">
                    {pos}
                  </span>
                </div>
              ))}
            </div>

            {/* Hidden Traits Mini-view */}
            <div className="mt-6 flex flex-wrap gap-2">
              <span className="text-xs font-bold text-[var(--text-faint)] uppercase tracking-widest mb-1 w-full">
                Key Mental/Physical Traits
              </span>
              {player.hiddenAttributes.injuryRisk < 15 && (
                <span className="bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-[10px] px-2 py-1 rounded border border-emerald-500/30 uppercase font-black">
                  Injury Free
                </span>
              )}
              {player.hiddenAttributes.longevity > 85 && (
                <span className="bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 text-[10px] px-2 py-1 rounded border border-indigo-500/30 uppercase font-black">
                  Long Career
                </span>
              )}
              {player.hiddenAttributes.clutchFactor > 85 && (
                <span className="bg-amber-500/20 text-amber-700 dark:text-amber-300 text-[10px] px-2 py-1 rounded border border-amber-500/30 uppercase font-black">
                  Clutch Performer
                </span>
              )}
              {player.attributes.stamina > 90 && (
                <span className="bg-rose-500/20 text-rose-700 dark:text-rose-300 text-[10px] px-2 py-1 rounded border border-rose-500/30 uppercase font-black">
                  Relentless Engine
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Timeline Legacy Goals Section */}
        {scenario &&
          scenario.legacyGoals &&
          scenario.legacyGoals.length > 0 && (
            <div className="mt-10 pt-8 border-t border-[var(--border-color)]">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                  <Target className="w-4 h-4 text-emerald-600" />
                </div>
                <div>
                  <h4 className="text-emerald-600 font-black uppercase tracking-widest text-[11px] leading-none mb-1">
                    Timeline Legacy Objectives
                  </h4>
                  <p className="text-[10px] text-[var(--text-faint)] font-semibold uppercase tracking-wider">
                    Milestones to Rewrite Football History
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {scenario.legacyGoals.map((goal: string, idx: number) => (
                  <div
                    key={idx}
                    className="paper-darker border border-[var(--border-color)] p-3.5 rounded-xl flex items-start gap-2.5"
                  >
                    <span className="w-5 h-5 rounded-md bg-emerald-500/15 text-emerald-600 font-black text-xs flex items-center justify-center shrink-0 border border-emerald-500/30">
                      {idx + 1}
                    </span>
                    <span className="text-xs font-medium text-[var(--text-secondary)] leading-snug">
                      {goal}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

        {/* Consequences & Chain Reactions Section */}
        {scenario &&
          scenario.consequences &&
          scenario.consequences.length > 0 && (
            <div className="mt-8 pt-8 border-t border-[var(--border-color)]">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center border border-amber-500/20">
                  <Zap className="w-4 h-4 text-amber-600" />
                </div>
                <div>
                  <h4 className="text-amber-600 font-black uppercase tracking-widest text-[11px] leading-none mb-1">
                    Timestream Consequence Engine
                  </h4>
                  <p className="text-[10px] text-[var(--text-faint)] font-semibold uppercase tracking-wider">
                    Anticipated Alternate History Chain Reactions
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {scenario.consequences.map((conseq: string, index: number) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.15 + index * 0.05 }}
                    className="flex gap-3 paper-darker border border-[var(--border-color)] p-4 rounded-xl hover:border-[var(--border-color)] transition-colors group relative overflow-hidden"
                  >
                    <div className="absolute right-0 top-0 w-8 h-8 bg-indigo-500/5 rounded-bl-full pointer-events-none group-hover:scale-125 transition-transform duration-300"></div>
                    <div className="flex-shrink-0 w-6 h-6 rounded-lg bg-indigo-500/15 text-indigo-600 flex items-center justify-center font-bold text-xs border border-indigo-500/25">
                      {index + 1}
                    </div>
                    <p className="text-xs text-[var(--text-tertiary)] leading-relaxed font-sans">
                      {conseq}
                    </p>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

        {/* Wikipedia Real Life vs What If Baseline Comparison */}
        <div className="mt-10 pt-8 border-t border-[var(--border-color)]">
          <RealVsWhatIfComparison player={player} scenarioName={msg} />
        </div>
      </motion.div>

      {/* Action Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1], delay: 0.2 }}
        className="flex flex-col sm:flex-row gap-3 mt-8 sm:mt-10 w-full max-w-4xl border-t border-[var(--border-color)] pt-6 sm:pt-8"
      >
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 paper-darker hover:bg-[var(--bg-tertiary)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] font-bold py-3.5 min-h-[44px] px-3 rounded-2xl transition-all border border-[var(--border-color)] flex items-center justify-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{isTimeTravel ? "Back to Time Traveler" : "Exit to Menu"}</span>
        </button>
        {isTimeTravel && onExitToMenu && (
          <button
            type="button"
            onClick={onExitToMenu}
            className="flex-1 paper-darker hover:bg-rose-500/10 text-[var(--text-tertiary)] hover:text-rose-600 font-bold py-3.5 min-h-[44px] px-3 rounded-2xl transition-all border border-[var(--border-color)] hover:border-rose-500/30 flex items-center justify-center gap-2 cursor-pointer"
          >
            <X className="w-4 h-4" />
            <span>Exit to Main Menu</span>
          </button>
        )}
        {onJourney && (
          <button
            type="button"
            onClick={onJourney}
            className="flex-[1.5] bg-[var(--bg-tertiary)] hover:bg-[var(--bg-quaternary)] text-[var(--text-primary)] font-bold py-3.5 min-h-[44px] px-3 rounded-2xl transition-all flex items-center justify-center gap-2 relative overflow-hidden group border border-[var(--border-color)] shadow-lg cursor-pointer"
          >
            <div className="absolute inset-0 bg-[var(--bg-tertiary)] translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out"></div>
            <Play className="w-5 h-5 relative z-10" />
            <span className="relative z-10 tracking-wide text-sm sm:text-base">
              Play Interactive Journey
            </span>
          </button>
        )}
        <button
          type="button"
          onClick={onSimulate}
          className={`flex-[2] ${isTimeTravel ? "bg-amber-600 hover:bg-amber-500 text-white shadow-[0_0_30px_rgba(217,119,6,0.3)]" : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-[0_0_30px_rgba(79,70,229,0.3)]"} font-bold py-3.5 min-h-[44px] px-3 rounded-2xl transition-all flex items-center justify-center gap-2 relative overflow-hidden group border border-[var(--border-color)] cursor-pointer`}
        >
          <div className="absolute inset-0 bg-[var(--bg-tertiary)] translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out"></div>
          <Zap className="w-5 h-5 fill-current relative z-10" />
          <span className="relative z-10 tracking-wide text-sm sm:text-base">
            {isTimeTravel ? "Fast Sim Timeline" : "Fast Sim Career"}
          </span>
        </button>
      </motion.div>

      {/* Mobile Sticky Action Bar */}
      <div className="sm:hidden sticky-mobile-bar flex items-center gap-2">
        {onJourney && (
          <button
            type="button"
            onClick={onJourney}
            className="flex-1 min-h-[44px] px-3 py-2.5 rounded-xl paper-darker border border-[var(--border-color)] text-[var(--text-primary)] font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5"
          >
            <Play className="w-4 h-4" /> Journey
          </button>
        )}
        <button
          type="button"
          onClick={onSimulate}
          className={`flex-[1.3] min-h-[44px] px-3 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 text-white shadow-md ${
            isTimeTravel ? "bg-amber-600" : "bg-indigo-600"
          }`}
        >
          <Zap className="w-4 h-4 fill-current" />
          {isTimeTravel ? "Fast Sim Timeline" : "Fast Sim Career"}
        </button>
      </div>
    </div>
  );
}
