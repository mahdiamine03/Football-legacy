import React, { useState } from "react";
import { CustomPlayer, JourneyState } from "../types";
import { getNationFlagUrl } from "../utils/logos";
import { ClubLogo } from "./ClubLogo";
import { PlayerAvatar } from "./PlayerAvatar";
import {
  getOvrBenchmark,
  getPotentialValue,
  getPotentialTier,
  getLeagueAndClubStandard,
  evaluatePlayerSquadRole,
} from "../utils/ovrSystem";
import {
  Zap,
  ChevronRight,
  Users,
  CheckCircle2,
  Sparkles,
  FileText,
  Activity,
  Briefcase,
  Target,
} from "lucide-react";

interface SeasonIntroPanelProps {
  player: CustomPlayer;
  state: JourneyState;
  onComplete: (focusRegime?: string) => void;
  playSound: (sound: string) => void;
}

export const SeasonIntroPanel: React.FC<SeasonIntroPanelProps> = ({
  player,
  state,
  onComplete,
  playSound,
}) => {
  const age =
    (player.startAge || 18) + (state.year - (player.startYear || new Date().getFullYear()));
  const ovr = state.ovr || 60;
  const potVal = getPotentialValue({ ...player, ovr, age });
  const potTier = getPotentialTier(potVal);
  const isDebut = (state.careerSeasons || []).length === 0;
  const seasonNumber = (state.careerSeasons || []).length + 1;

  const leagueStd = getLeagueAndClubStandard(state.club, state.year);
  const roleEval = evaluatePlayerSquadRole(ovr, potVal, age, state.club, state.year);
  const managerName =
    (state.club as any)?.manager?.name || state.manager?.name || "The Manager";
  const managerStyle =
    (state.club as any)?.manager?.style || state.manager?.style || "Structured Tactical Football";

  const [selectedFocus, setSelectedFocus] = useState<string>("tactical");

  const getSeasonHeadline = () => {
    if (isDebut) return "Breaking Into Professional Football";
    if (age >= 33) return "Defending an Enduring Legacy";
    if ((state.reputation || 50) > 85 && ovr >= 86) {
      return "Commanding the Biggest Stage";
    }
    if (leagueStd.divisionLevel === 1 && leagueStd.clubExpectedOvr >= 82) {
      return "Delivering Under Continental Pressure";
    }
    if (leagueStd.divisionLevel >= 2) {
      return "Proving Top-Flight Pedigree";
    }
    return "Establishing First-Team Authority";
  };

  const getStoryNarrative = () => {
    const clubName = state.club?.name || "your club";

    const p1 = isDebut
      ? `As pre-season testing concludes at ${clubName} ahead of the ${state.year} campaign, ${player.name} (${ovr} OVR / ${potVal} POT) enters senior football at age ${age}. Operating in ${leagueStd.leagueName} (${leagueStd.leagueStrength} OVR league average), every training session is an audition for minutes.`
      : age >= 33
        ? `The ${state.year} season marks Campaign #${seasonNumber} in ${player.name}'s career. At ${age} years old and rated ${ovr} OVR, tactical reading of the game and leadership in the ${clubName} dressing room must compensate for the relentless physical toll of ${leagueStd.leagueName}.`
        : `Campaign #${seasonNumber} (${state.year}) begins with ${player.name} rated at ${ovr} OVR (Ceiling: ${potVal} POT) against ${clubName}'s starting XI benchmark of ${leagueStd.clubExpectedOvr} OVR.`;

    const p2 = `Manager ${managerName} has drilled a system built around ${managerStyle}. Within this hierarchy, ${player.name} is projected as ${roleEval.roleTitle} (${roleEval.statusDescription})`;

    const p3 =
      (state.fansRel || 50) > 80
        ? `Supporters at ${(state.club as any)?.stadiumName || clubName} view ${player.name} as a central figure in the club's mandate: ${leagueStd.boardObjective}.`
        : `The board has set a clear institutional target for ${state.year}: ${leagueStd.boardObjective}. Consistent match ratings against ${leagueStd.leagueName} opposition (${leagueStd.leagueStrength} OVR standard) will dictate both playing time and development.`;

    return { p1, p2, p3 };
  };

  const narrative = getStoryNarrative();

  const focusOptions = [
    {
      id: "poacher",
      title: "Goalscoring Poacher",
      icon: <Zap className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />,
      effect: "+2 Finishing, +2 Positioning, +6% Morale",
      desc: "Box-movement reps, first-time finishing drills, and penalty-spot composure.",
    },
    {
      id: "playmaker",
      title: "Creative Playmaker",
      icon: <Sparkles className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />,
      effect: "+2 Vision, +2 Passing, +6% Manager Trust",
      desc: "Half-space scanning, line-breaking through balls, and set-piece delivery.",
    },
    {
      id: "tactical",
      title: "Tactical & Silverware",
      icon: <FileText className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />,
      effect: "+2 Composure, +8% Trust, +5% Chemistry",
      desc: "Match-board study of pressing triggers and positional automatisms.",
    },
    {
      id: "physical",
      title: "Ironman Conditioning",
      icon: <Activity className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0" />,
      effect: "+2 Stamina, +12% Fitness, Injury Shield",
      desc: "High-load aerobic base building and neuromuscular injury prevention.",
    },
    {
      id: "leadership",
      title: "Dressing Room Captaincy",
      icon: <Users className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />,
      effect: "+15% Chemistry, +8% Squad Morale",
      desc: "Mentoring academy graduates and uniting the senior locker room core.",
    },
    {
      id: "media",
      title: "Commercial & Global Aura",
      icon: <Briefcase className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />,
      effect: "+12 Aura, +12% Fans, Brand Boost",
      desc: "Broadcast features, signature boot campaigns, and supporter outreach.",
    },
  ];

  const activeFocusObj = focusOptions.find((f) => f.id === selectedFocus) || focusOptions[2];
  const bench = getOvrBenchmark(ovr, player.position);

  const handleStart = () => {
    playSound("whistle");
    onComplete(selectedFocus);
  };

  return (
    <div className="w-full h-full paper-bg border border-[var(--border-color)] rounded-xl shadow-xs flex flex-col overflow-hidden panel-enter">
      {/* Unified Full-Width Masthead Header */}
      <div className="px-4 sm:px-6 py-3.5 border-b border-[var(--border-color)] shrink-0 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl paper-darker border border-[var(--border-color)] p-1.5 flex items-center justify-center shrink-0">
            <ClubLogo
              clubName={state.club?.name || "FC"}
              year={state.year}
              className="w-full h-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] font-mono font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">
              <span>Season {state.year} Dossier</span>
              <span aria-hidden="true" className="text-[var(--text-faint)]">·</span>
              <span className="tabular-nums">Campaign #{seasonNumber}</span>
              <span aria-hidden="true" className="text-[var(--text-faint)]">·</span>
              <span className="text-amber-700 dark:text-amber-400">{leagueStd.leagueTierLabel}</span>
            </div>
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 mt-0.5">
              <h1 className="text-2xl sm:text-3xl font-black font-display uppercase tracking-tight text-[var(--text-primary)] leading-none">
                {state.club?.name || "Football Club"}
              </h1>
              <span className="text-xs sm:text-sm font-semibold text-[var(--text-muted)] truncate">
                — {getSeasonHeadline()}
              </span>
            </div>
          </div>
        </div>

        {/* Inline Competition & Standard Calibration (no nested boxes) */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono tabular-nums lg:text-right shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-[var(--border-color)]">
          <div>
            <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] block">
              Competition
            </span>
            <span className="font-bold text-[var(--text-primary)]">
              {leagueStd.leagueName} · Div {leagueStd.divisionLevel}
            </span>
          </div>
          <div className="h-6 w-px bg-[var(--border-color)] hidden sm:block" />
          <div>
            <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] block">
              League / Club XI
            </span>
            <span className="font-bold text-[var(--text-primary)]">
              {leagueStd.leagueStrength} OVR / {leagueStd.clubExpectedOvr} OVR
            </span>
          </div>
          <div className="h-6 w-px bg-[var(--border-color)] hidden sm:block" />
          <div>
            <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] block">
              Match Share
            </span>
            <span className="font-black text-indigo-700 dark:text-indigo-400">
              {Math.round(roleEval.expectedMatchShare * 100)}%
            </span>
          </div>
        </div>
      </div>

      {/* Full-Width 12-Column Split Workspace */}
      <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[var(--border-color)]">
        {/* Left Column (4 cols): Player Registration + Board Mandate & Standing */}
        <div className="lg:col-span-4 p-4 sm:p-5 flex flex-col justify-between gap-5 paper-darker">
          {/* Player Registration Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2 text-[10px] font-mono font-bold uppercase tracking-widest">
              <span className="text-[var(--text-muted)]">Player Registration</span>
              <span className="text-emerald-700 dark:text-emerald-400 truncate">
                {bench.shortBadge}
              </span>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl flex items-center justify-center overflow-hidden">
                <PlayerAvatar
                  playerName={player.name}
                  avatarOpts={player.avatar}
                  clubName={state.club?.name}
                  nationName={player.nation}
                  size={76}
                  className="mx-auto max-w-full max-h-full"
                />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-xl font-black font-display uppercase tracking-tight text-[var(--text-primary)] truncate leading-tight">
                  {player.name}
                </h3>
                <p className="text-[11px] font-mono text-[var(--text-muted)] uppercase tracking-wider mt-0.5 flex items-center gap-1.5 flex-wrap">
                  <span className="inline-flex items-center gap-1.5">
                    <img
                      src={getNationFlagUrl(player.nation)}
                      alt={player.nation}
                      referrerPolicy="no-referrer"
                      className="w-4 h-3 object-cover rounded-[2px]"
                    />
                    {player.nation}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[var(--text-primary)] font-bold">{player.position}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{age} Yrs</span>
                </p>

                <div className="mt-2 flex items-baseline gap-2.5 tabular-nums font-mono">
                  <span className="text-base font-black text-[var(--text-primary)]">{ovr} OVR</span>
                  <span className="text-[var(--text-faint)] text-xs">→</span>
                  <span className="text-base font-black text-amber-700 dark:text-amber-400">
                    {potVal} POT
                  </span>
                  <span className="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-400 ml-auto">
                    {potTier.replace(" Potential", "")}
                  </span>
                </div>
              </div>
            </div>

            {/* Flat 3-Column Comparison Strip */}
            <div className="grid grid-cols-3 divide-x divide-[var(--border-color)] border-y border-[var(--border-color)] py-2.5 tabular-nums">
              <div className="pr-2 min-w-0">
                <span className="text-[9px] font-mono uppercase tracking-wider text-[var(--text-muted)] block">
                  Squad Role
                </span>
                <span className="text-xs font-bold text-[var(--text-primary)] truncate block mt-0.5">
                  {roleEval.shortRole}
                </span>
              </div>
              <div className="px-2.5 min-w-0">
                <span className="text-[9px] font-mono uppercase tracking-wider text-[var(--text-muted)] block">
                  vs Club XI ({leagueStd.clubExpectedOvr})
                </span>
                <span
                  className={`text-xs font-mono font-bold block mt-0.5 ${
                    roleEval.ovrDeltaVsClub >= 0
                      ? "text-emerald-700 dark:text-emerald-400"
                      : "text-amber-700 dark:text-amber-400"
                  }`}
                >
                  {roleEval.ovrDeltaVsClub >= 0
                    ? `+${roleEval.ovrDeltaVsClub}`
                    : roleEval.ovrDeltaVsClub}{" "}
                  OVR
                </span>
              </div>
              <div className="pl-2.5 min-w-0">
                <span className="text-[9px] font-mono uppercase tracking-wider text-[var(--text-muted)] block">
                  vs League ({leagueStd.leagueStrength})
                </span>
                <span
                  className={`text-xs font-mono font-bold block mt-0.5 ${
                    roleEval.ovrDeltaVsLeague >= 0
                      ? "text-emerald-700 dark:text-emerald-400"
                      : "text-amber-700 dark:text-amber-400"
                  }`}
                >
                  {roleEval.ovrDeltaVsLeague >= 0
                    ? `+${roleEval.ovrDeltaVsLeague}`
                    : roleEval.ovrDeltaVsLeague}{" "}
                  OVR
                </span>
              </div>
            </div>
          </div>

          {/* Board Mandate & Institutional Standing */}
          <div className="space-y-3 pt-2 border-t border-[var(--border-color)] lg:border-t-0 lg:pt-0">
            <h4 className="text-[10px] font-mono font-bold uppercase tracking-[0.16em] text-[var(--text-muted)] flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5 text-[var(--theme-accent)] shrink-0" />
              <span>Board Mandate &amp; Standing</span>
            </h4>

            <div className="space-y-2 text-xs tabular-nums">
              <div className="flex justify-between items-center gap-3 pb-1.5 border-b border-[var(--border-color)]/70">
                <span className="text-[var(--text-muted)] font-mono uppercase text-[10px]">
                  Board Objective
                </span>
                <span className="text-[var(--text-primary)] font-bold text-right">
                  {leagueStd.shortObjective}
                </span>
              </div>
              <div className="flex justify-between items-center gap-3 pb-1.5 border-b border-[var(--border-color)]/70">
                <span className="text-[var(--text-muted)] font-mono uppercase text-[10px]">
                  Club Standing
                </span>
                <span className="text-[var(--text-secondary)] font-semibold text-right">
                  {leagueStd.clubTierLabel}
                </span>
              </div>
              <div className="flex justify-between items-center gap-3 pb-1.5 border-b border-[var(--border-color)]/70">
                <span className="text-[var(--text-muted)] font-mono uppercase text-[10px]">
                  Manager &amp; System
                </span>
                <span className="text-[var(--text-secondary)] font-semibold text-right truncate">
                  {managerName} · {managerStyle}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1 tabular-nums">
              <div>
                <div className="flex justify-between text-[10px] font-mono mb-1">
                  <span className="uppercase text-[var(--text-muted)]">Manager Trust</span>
                  <span className="text-emerald-700 dark:text-emerald-400 font-bold">
                    {state.managerRel || 50}%
                  </span>
                </div>
                <div className="w-full bg-[var(--bg-primary)] h-1.5 rounded-full overflow-hidden border border-[var(--border-color)]">
                  <div
                    className="bg-emerald-500 h-full transition-all"
                    style={{ width: `${state.managerRel || 50}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[10px] font-mono mb-1">
                  <span className="uppercase text-[var(--text-muted)]">Fan Backing</span>
                  <span className="text-sky-700 dark:text-sky-400 font-bold">
                    {state.fansRel || 50}%
                  </span>
                </div>
                <div className="w-full bg-[var(--bg-primary)] h-1.5 rounded-full overflow-hidden border border-[var(--border-color)]">
                  <div
                    className="bg-sky-500 h-full transition-all"
                    style={{ width: `${state.fansRel || 50}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column (8 cols): Tactical Briefing + Full 3x2 Pre-Season Regime Grid */}
        <div className="lg:col-span-8 p-4 sm:p-5 flex flex-col justify-between gap-4">
          {/* Scouting & Tactical Outlook */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--border-color)]">
              <h4 className="text-[10px] font-mono font-bold uppercase tracking-[0.16em] text-[var(--text-muted)]">
                Pre-Season Technical Briefing &amp; Tactical Outlook
              </h4>
              <span className="text-[10px] font-mono font-semibold text-[var(--text-muted)] tabular-nums">
                {leagueStd.boardObjective}
              </span>
            </div>
            <div className="space-y-2 text-[13px] text-[var(--text-secondary)] leading-relaxed">
              <p>{narrative.p1}</p>
              <p>{narrative.p2}</p>
              <p>{narrative.p3}</p>
            </div>
          </div>

          {/* Pre-Season Training Regime Selector — 3 Columns on Wide Screens */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-[10px] font-mono font-bold uppercase tracking-[0.16em] text-[var(--text-muted)]">
                Select Pre-Season Training Regime
              </h4>
              <span className="text-[11px] font-mono text-[var(--text-muted)]">
                Immediate pre-season boost
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
              {focusOptions.map((f) => {
                const isSelected = selectedFocus === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      playSound("tick");
                      setSelectedFocus(f.id);
                    }}
                    className={`text-left p-3 rounded-xl border transition-colors cursor-pointer flex flex-col justify-between gap-1.5 ${
                      isSelected
                        ? "paper-bg border-[var(--theme-accent)] ring-1 ring-[var(--theme-accent)]/35 shadow-xs"
                        : "paper-darker border-[var(--border-color)] hover:border-[var(--theme-accent)]/55"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1.5 mb-1">
                        <div className="flex items-center gap-1.5 font-bold text-xs text-[var(--text-primary)] min-w-0">
                          {f.icon}
                          <span className="truncate">{f.title}</span>
                        </div>
                        {isSelected && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[var(--theme-accent)] shrink-0" />
                        )}
                      </div>
                      <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-mono font-bold leading-snug">
                        {f.effect}
                      </p>
                    </div>
                    <p className="text-[11px] text-[var(--text-muted)] leading-snug">
                      {f.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Pinned Bottom Kickoff Bar */}
      <div className="px-4 sm:px-6 py-3 border-t border-[var(--border-color)] paper-bg shrink-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="text-xs min-w-0">
          <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] mr-2">
            Active Regime:
          </span>
          <span className="font-bold text-[var(--text-primary)]">{activeFocusObj.title}</span>
          <span className="hidden md:inline text-[var(--text-faint)] mx-2">·</span>
          <span className="hidden md:inline font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
            {activeFocusObj.effect}
          </span>
        </div>

        <button
          type="button"
          onClick={handleStart}
          className="w-full sm:w-auto min-h-[40px] px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase tracking-wider text-xs rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
        >
          <span>Begin {state.year} Season</span>
          <ChevronRight className="w-4 h-4 shrink-0" />
        </button>
      </div>
    </div>
  );
};
