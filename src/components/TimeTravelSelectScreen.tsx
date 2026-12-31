import React, { useState, useMemo, useEffect } from "react";
import {
  ArrowLeft,
  Clock,
  Sparkles,
  Shield,
  Zap,
  HeartPulse,
  Trophy,
  Search,
  Shuffle,
  Sliders,
  Compass,
  CheckCircle2,
  Flame,
  Calendar,
  ChevronRight,
  GitBranch,
  History,
  Play,
  Award,
} from "lucide-react";
import {
  TIME_TRAVEL_SCENARIOS,
  TimeTravelScenario,
  TimeTravelTheme,
  TimeMachineOvrMode,
  TimeMachinePhysicalProfile,
  TimeMachinePreCareerMode,
  TimeMachineLoyaltyMode,
  TimeMachineRoleEvolution,
  TimeMachineScoringFocus,
  enrichTimeTravelScenario,
  getEraTacticalContext,
  computeScenarioPlayerProfile,
  ScenarioPlayerProfile,
} from "../data/timeTravelGenerator";
import { CLUBS } from "../data/db";
import { RAW_PLAYERS } from "../data/players";
import { applyHistoricalClubDivision } from "../utils/clubUtils";
import { ClubLogo } from "./ClubLogo";
import { RealPlayerImage } from "./RealPlayerImage";
import { TemporalNexusEmblem } from "./FootballLegacyLogo";
import { PlayerAttributes } from "../types";
import { useTutorial } from "./tutorials/TutorialContext";
import { SpotlightTourOverlay } from "./tutorials/SpotlightTourOverlay";
import {
  buildTimeTravelSteps,
  getTimeTravelCustomTabTourConfig,
  TOUR_INTROS,
} from "./tutorials/tutorialScripts";

interface Props {
  onSelect: (scenario: TimeTravelScenario) => void;
  onBack?: () => void;
  onCancel?: () => void;
}

const ERA_FILTERS = [
  { id: "ALL", label: "All Eras" },
  { id: "1950s-70s", label: "1950s–70s Golden" },
  { id: "1980s-90s", label: "1980s–90s Classics" },
  { id: "2000s", label: "2000s Galacticos" },
  { id: "2010s", label: "2010s Modern" },
  { id: "2020s", label: "2020s Contemporary" },
  { id: "Cross-Era", label: "Cross-Era Paradox" },
] as const;

const THEME_FILTERS: { id: "ALL" | TimeTravelTheme; label: string }[] = [
  { id: "ALL", label: "All Themes" },
  { id: "transfer", label: "Sliding Doors Transfers" },
  { id: "injury", label: "Unbroken / Injury-Free" },
  { id: "rivalry", label: "Rivalry & Betrayals" },
  { id: "redemption", label: "Redemption & Longevity" },
  { id: "manager", label: "Manager Reunions" },
  { id: "golden-era", label: "Golden Era Dynasties" },
  { id: "cross-era", label: "Cross-Era Time Jumps" },
];

const THEME_LABELS: Record<string, string> = {
  transfer: "Transfer Divergence",
  injury: "Unbroken / Injury-Free",
  rivalry: "Rivalry Twist",
  international: "International Twist",
  redemption: "Redemption Arc",
  manager: "Managerial Reunion",
  "golden-era": "Golden Era",
  "cross-era": "Temporal Paradox",
};

function computeSixCoreGroups(
  atts: PlayerAttributes,
  pos: string,
): { label: string; value: number }[] {
  if (pos === "GK") {
    const anyAtts = atts as any;
    const div = atts.gkDiving ?? anyAtts.diving ?? 75;
    const han = atts.gkHandling ?? anyAtts.handling ?? 75;
    const kic = atts.gkKicking ?? anyAtts.kicking ?? 72;
    const ref = atts.gkReflexes ?? anyAtts.reflexes ?? 78;
    const spd = ((atts.pace ?? 50) + (atts.acceleration ?? 50)) / 2;
    const gpos = atts.gkPositioning ?? anyAtts.positioning ?? 76;
    return [
      { label: "DIV", value: Math.round(div) },
      { label: "HAN", value: Math.round(han) },
      { label: "KIC", value: Math.round(kic) },
      { label: "REF", value: Math.round(ref) },
      { label: "SPD", value: Math.round(spd) },
      { label: "POS", value: Math.round(gpos) },
    ];
  }
  return [
    {
      label: "PAC",
      value: Math.round((atts.pace + atts.acceleration) / 2),
    },
    {
      label: "SHO",
      value: Math.round(
        (atts.finishing * 2 + atts.shotPower + atts.longShots + atts.volleys) /
          5,
      ),
    },
    {
      label: "PAS",
      value: Math.round(
        (atts.passing * 2 + atts.vision + atts.crossing + atts.longPassing) / 5,
      ),
    },
    {
      label: "DRI",
      value: Math.round(
        (atts.dribbling * 2 + atts.ballControl + atts.agility + atts.balance) /
          5,
      ),
    },
    {
      label: "DEF",
      value: Math.round(
        (atts.tackling +
          atts.interceptions +
          atts.defensiveAwareness +
          atts.heading) /
          4,
      ),
    },
    {
      label: "PHY",
      value: Math.round(
        (atts.stamina + atts.strength * 2 + atts.aggression) / 4,
      ),
    },
  ];
}

export const TimeTravelSelectScreen: React.FC<Props> = ({
  onSelect,
  onBack,
  onCancel,
}) => {
  const [activeTab, setActiveTab] = useState<"curated" | "custom">("curated");
  const [eraFilter, setEraFilter] = useState<string>("ALL");
  const [themeFilter, setThemeFilter] = useState<"ALL" | TimeTravelTheme>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedScenario, setSelectedScenario] =
    useState<TimeTravelScenario>(TIME_TRAVEL_SCENARIOS[0]);

  // Curated Scenario Quick Machine Overrides (Optional per-launch customization)
  const [curatedOvrMode, setCuratedOvrMode] =
    useState<TimeMachineOvrMode>("scenario");
  const [curatedCustomStartOvr, setCuratedCustomStartOvr] =
    useState<number>(88);
  const [curatedCustomPeakPot, setCuratedCustomPeakPot] = useState<number>(95);
  const [curatedPhysicalProfile, setCuratedPhysicalProfile] = useState<
    "default" | TimeMachinePhysicalProfile
  >("default");
  const [curatedPreCareerMode, setCuratedPreCareerMode] = useState<
    "default" | TimeMachinePreCareerMode
  >("default");
  const [curatedLoyaltyMode, setCuratedLoyaltyMode] =
    useState<TimeMachineLoyaltyMode>("normal");
  const [curatedRoleEvolution, setCuratedRoleEvolution] =
    useState<TimeMachineRoleEvolution>("default");
  const [curatedScoringFocus, setCuratedScoringFocus] =
    useState<TimeMachineScoringFocus>("default");

  // Custom Time Machine Builder State
  const [customPlayerSearch, setCustomPlayerSearch] = useState("");
  const [selectedPlayerName, setSelectedPlayerName] =
    useState<string>("Lionel Messi");
  const [customYear, setCustomYear] = useState<number>(1986);
  const [autoSyncAge, setAutoSyncAge] = useState<boolean>(false);
  const [customAge, setCustomAge] = useState<number>(21);
  const [customOvrMode, setCustomOvrMode] =
    useState<TimeMachineOvrMode>("scenario");
  const [customStartOvrSlider, setCustomStartOvrSlider] = useState<number>(89);
  const [customPeakPotSlider, setCustomPeakPotSlider] = useState<number>(98);
  const [customPhysicalProfile, setCustomPhysicalProfile] =
    useState<TimeMachinePhysicalProfile>("authentic");
  const [customPreCareerMode, setCustomPreCareerMode] =
    useState<TimeMachinePreCareerMode>("fresh-slate");
  const [customLoyaltyMode, setCustomLoyaltyMode] =
    useState<TimeMachineLoyaltyMode>("normal");
  const [customRoleEvolution, setCustomRoleEvolution] =
    useState<TimeMachineRoleEvolution>("default");
  const [customScoringFocus, setCustomScoringFocus] =
    useState<TimeMachineScoringFocus>("default");
  const [customClubSearch, setCustomClubSearch] = useState("");
  const [selectedClubName, setSelectedClubName] = useState<string>("Napoli");
  const [customTheme, setCustomTheme] =
    useState<TimeTravelTheme>("cross-era");
  const [customPresetBoost, setCustomPresetBoost] = useState<
    | "prime"
    | "unbreakable"
    | "clutch"
    | "speedster"
    | "playmaker"
    | "clinical"
    | "authentic"
  >("prime");
  const [customTitle, setCustomTitle] = useState<string>("");

  const { triggerFirstTimeTour, openTour, activeTour } = useTutorial();
  const timeTravelSteps = useMemo(
    () => buildTimeTravelSteps({ setActiveTab }),
    [],
  );
  const customTabTourConfig = useMemo(
    () => getTimeTravelCustomTabTourConfig(),
    [],
  );

  useEffect(() => {
    const timer = setTimeout(() => triggerFirstTimeTour("time_travel"), 350);
    return () => clearTimeout(timer);
  }, [triggerFirstTimeTour]);

  // Precompute profiles for all curated scenarios
  const scenarioProfiles = useMemo(() => {
    const map = new Map<string, ScenarioPlayerProfile>();
    for (const s of TIME_TRAVEL_SCENARIOS) {
      map.set(s.id, computeScenarioPlayerProfile(s));
    }
    return map;
  }, []);

  // Deduplicated legend/star list from RAW_PLAYERS for Custom Builder
  const uniquePlayers = useMemo(() => {
    const map = new Map<
      string,
      {
        name: string;
        club: string;
        peakYear: number;
        birthYear: number;
        type: string;
        nationality?: string;
      }
    >();
    for (const p of RAW_PLAYERS) {
      if (!map.has(p.name)) {
        map.set(p.name, {
          name: p.name,
          club: p.club,
          peakYear: p.peakYear,
          birthYear: p.birthYear || p.peakYear - 26,
          type: p.type,
          nationality: p.nation,
        });
      }
    }
    for (const s of TIME_TRAVEL_SCENARIOS) {
      if (!map.has(s.player)) {
        map.set(s.player, {
          name: s.player,
          club: s.startClub,
          peakYear: s.startYear,
          birthYear: s.startYear - s.startAge,
          type: "FW",
        });
      }
    }
    return Array.from(map.values()).sort((a, b) =>
      a.name.localeCompare(b.name),
    );
  }, []);

  const filteredScenarios = useMemo(() => {
    return TIME_TRAVEL_SCENARIOS.filter((s) => {
      if (eraFilter !== "ALL" && s.eraTag !== eraFilter) return false;
      if (themeFilter !== "ALL" && s.theme !== themeFilter) return false;
      if (searchQuery.trim() !== "") {
        const q = searchQuery.toLowerCase();
        const profile = scenarioProfiles.get(s.id);
        const matchTitle = s.title.toLowerCase().includes(q);
        const matchPlayer = s.player.toLowerCase().includes(q);
        const matchClub =
          s.startClub.toLowerCase().includes(q) ||
          (profile?.eraClubName || "").toLowerCase().includes(q);
        const matchLeague =
          (s.targetLeague || "").toLowerCase().includes(q) ||
          (profile?.eraLeagueName || "").toLowerCase().includes(q);
        const matchYear = String(s.startYear).includes(q);
        if (
          !matchTitle &&
          !matchPlayer &&
          !matchClub &&
          !matchLeague &&
          !matchYear
        ) {
          return false;
        }
      }
      return true;
    });
  }, [eraFilter, themeFilter, searchQuery, scenarioProfiles]);

  const filteredCustomPlayers = useMemo(() => {
    const q = customPlayerSearch.trim().toLowerCase();
    if (!q) return uniquePlayers.slice(0, 36);
    return uniquePlayers
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.club.toLowerCase().includes(q) ||
          (p.nationality || "").toLowerCase().includes(q),
      )
      .slice(0, 36);
  }, [uniquePlayers, customPlayerSearch]);

  // Era-adjusted clubs for the selected customYear
  const eraAdjustedCustomClubs = useMemo(() => {
    return CLUBS.map((c) => applyHistoricalClubDivision(c, customYear));
  }, [customYear]);

  const filteredCustomClubs = useMemo(() => {
    const q = customClubSearch.trim().toLowerCase();
    const sorted = [...eraAdjustedCustomClubs].sort(
      (a, b) => b.reputation - a.reputation,
    );
    if (!q) return sorted.slice(0, 32);
    return sorted
      .filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.league.toLowerCase().includes(q),
      )
      .slice(0, 32);
  }, [eraAdjustedCustomClubs, customClubSearch]);

  const handleSelectScenarioCard = (scenario: TimeTravelScenario) => {
    setSelectedScenario(scenario);
    const baseProf =
      scenarioProfiles.get(scenario.id) ||
      computeScenarioPlayerProfile(scenario);
    setCuratedOvrMode("scenario");
    setCuratedCustomStartOvr(baseProf.startOvr);
    setCuratedCustomPeakPot(baseProf.peakPot);
    setCuratedPhysicalProfile("default");
    setCuratedPreCareerMode("default");
    setCuratedLoyaltyMode("normal");
    setCuratedRoleEvolution("default");
    setCuratedScoringFocus("default");
  };

  const handleSelectCustomPlayer = (playerName: string) => {
    setSelectedPlayerName(playerName);
    const found = uniquePlayers.find((p) => p.name === playerName);
    let nextAge = customAge;
    if (found && autoSyncAge) {
      nextAge = Math.max(16, Math.min(40, customYear - found.birthYear));
      setCustomAge(nextAge);
    }
    // Sync default slider values to the newly selected player's scenario baseline
    const previewProf = computeScenarioPlayerProfile({
      id: `preview-${playerName}`,
      title: playerName,
      description: "",
      player: playerName,
      startYear: customYear,
      startAge: nextAge,
      startClub: selectedClubName,
      realism: 65,
      likelihood: "Custom",
      theme: customTheme,
      ovrMode: "scenario",
    });
    setCustomStartOvrSlider(previewProf.startOvr);
    setCustomPeakPotSlider(previewProf.peakPot);
  };

  const handleCustomYearChange = (yr: number) => {
    setCustomYear(yr);
    if (autoSyncAge) {
      const found = uniquePlayers.find((p) => p.name === selectedPlayerName);
      if (found) {
        const calcAge = Math.max(16, Math.min(40, yr - found.birthYear));
        setCustomAge(calcAge);
      }
    }
  };

  const handleCustomThemeChange = (nextTheme: TimeTravelTheme) => {
    setCustomTheme(nextTheme);
    if (nextTheme === "cross-era") {
      setCustomPreCareerMode("fresh-slate");
    } else if (customPreCareerMode === "fresh-slate") {
      setCustomPreCareerMode("verified");
    }
    if (nextTheme === "injury") {
      setCustomPhysicalProfile("injury-immune");
    } else if (nextTheme === "redemption") {
      setCustomPhysicalProfile("ironman");
    }
  };

  const customBuiltScenario = useMemo<TimeTravelScenario>(() => {
    const clubObj =
      eraAdjustedCustomClubs.find(
        (c) => c.name.toLowerCase() === selectedClubName.toLowerCase(),
      ) ||
      CLUBS.find(
        (c) => c.name.toLowerCase() === selectedClubName.toLowerCase(),
      ) ||
      CLUBS[0];

    let boosts: Partial<PlayerAttributes> = {};
    let hiddenBoosts: TimeTravelScenario["hiddenBoosts"] = {
      consistency: 90,
      clutchFactor: 90,
    };

    if (customPresetBoost === "prime") {
      boosts = {
        finishing: 95,
        dribbling: 95,
        vision: 94,
        pace: 94,
        composure: 95,
      };
      hiddenBoosts = {
        consistency: 96,
        clutchFactor: 96,
        bigMatchPerformance: 96,
      };
    } else if (customPresetBoost === "unbreakable") {
      boosts = { stamina: 97, strength: 92, balance: 95 };
      hiddenBoosts = { injuryRisk: 5, longevity: 98, consistency: 96 };
    } else if (customPresetBoost === "clutch") {
      boosts = { composure: 99, finishing: 96, penalties: 97, freeKicks: 95 };
      hiddenBoosts = {
        clutchFactor: 99,
        bigMatchPerformance: 99,
        consistency: 95,
      };
    } else if (customPresetBoost === "speedster") {
      boosts = {
        pace: 99,
        acceleration: 99,
        agility: 98,
        dribbling: 97,
      };
      hiddenBoosts = { injuryRisk: 10, clutchFactor: 94 };
    } else if (customPresetBoost === "playmaker") {
      boosts = {
        vision: 99,
        passing: 98,
        longPassing: 97,
        ballControl: 98,
        freeKicks: 95,
      };
      hiddenBoosts = { consistency: 97, longevity: 95 };
    } else if (customPresetBoost === "clinical") {
      boosts = {
        finishing: 99,
        positioning: 98,
        shotPower: 96,
        heading: 94,
        composure: 97,
      };
      hiddenBoosts = { clutchFactor: 97, bigMatchPerformance: 96 };
    } else if (customPresetBoost === "authentic") {
      boosts = {};
      hiddenBoosts = {};
    }

    const defaultTitle =
      customTheme === "cross-era"
        ? `${selectedPlayerName} in ${customYear} ${clubObj.name}`
        : `${selectedPlayerName} Joins ${clubObj.name} (${customYear})`;

    return enrichTimeTravelScenario({
      id: `custom-${selectedPlayerName.toLowerCase().replace(/\s+/g, "-")}-${customYear}-${clubObj.name.toLowerCase().replace(/\s+/g, "-")}`,
      title: customTitle.trim() || defaultTitle,
      description: `Custom Time Machine timeline: A ${customAge}-year-old ${selectedPlayerName} steps onto the pitch for ${clubObj.name} (${clubObj.league}) in ${customYear}.`,
      player: selectedPlayerName,
      startYear: customYear,
      startAge: customAge,
      startClub: clubObj.name,
      targetLeague: clubObj.league,
      boosts,
      hiddenBoosts,
      forcePrimeOvr: customOvrMode === "prime",
      ovrMode: customOvrMode,
      scenarioStartOvr:
        customOvrMode === "custom" ? customStartOvrSlider : undefined,
      scenarioPeakPot:
        customOvrMode === "custom"
          ? Math.max(customStartOvrSlider, customPeakPotSlider)
          : undefined,
      physicalProfile: customPhysicalProfile,
      preCareerMode: customPreCareerMode,
      loyaltyMode: customLoyaltyMode,
      roleEvolution: customRoleEvolution,
      scoringFocus: customScoringFocus,
      realism: customTheme === "cross-era" ? 15 : 65,
      likelihood:
        customTheme === "cross-era" ? "Temporal Paradox" : "Custom Timeline",
      theme: customTheme,
      eraContext: getEraTacticalContext(
        customYear,
        customTheme,
        clubObj.league,
      ),
      legacyGoals: [
        `Lead ${clubObj.name} to domestic and continental glory starting in ${customYear}`,
        `Win multiple Ballon d'Or awards in the ${Math.floor(customYear / 10) * 10}s era`,
        `Rewrite ${selectedPlayerName}'s historical trophy and goalscoring legacy`,
      ],
      consequences: [
        `${selectedPlayerName}'s arrival in ${customYear} immediately transforms ${clubObj.name} into a title contender.`,
        `The tactical landscape of ${clubObj.league} adapts to contain ${selectedPlayerName}.`,
        `European knockout brackets and Ballon d'Or podiums are permanently altered.`,
      ],
    });
  }, [
    selectedPlayerName,
    customYear,
    customAge,
    selectedClubName,
    customTheme,
    customPresetBoost,
    customTitle,
    customOvrMode,
    customStartOvrSlider,
    customPeakPotSlider,
    customPhysicalProfile,
    customPreCareerMode,
    customLoyaltyMode,
    customRoleEvolution,
    customScoringFocus,
    eraAdjustedCustomClubs,
  ]);

  const customProfile = useMemo(
    () => computeScenarioPlayerProfile(customBuiltScenario),
    [customBuiltScenario],
  );

  const customStartCoreGroups = useMemo(
    () =>
      computeSixCoreGroups(
        customProfile.startingAttributes,
        customProfile.position,
      ),
    [customProfile],
  );
  const customPrimeCoreGroups = useMemo(
    () =>
      computeSixCoreGroups(
        customProfile.primeAttributes,
        customProfile.position,
      ),
    [customProfile],
  );

  const baseActiveScenario =
    selectedScenario || filteredScenarios[0] || TIME_TRAVEL_SCENARIOS[0];

  // Merge any Curated Dossier overrides into the active curated scenario
  const activeScenario = useMemo<TimeTravelScenario>(() => {
    const merged: TimeTravelScenario = {
      ...baseActiveScenario,
      ovrMode: curatedOvrMode,
      forcePrimeOvr:
        curatedOvrMode === "prime"
          ? true
          : curatedOvrMode === "age-curved"
            ? false
            : baseActiveScenario.forcePrimeOvr,
      scenarioStartOvr:
        curatedOvrMode === "custom"
          ? curatedCustomStartOvr
          : baseActiveScenario.scenarioStartOvr,
      scenarioPeakPot:
        curatedOvrMode === "custom"
          ? Math.max(curatedCustomStartOvr, curatedCustomPeakPot)
          : baseActiveScenario.scenarioPeakPot,
      physicalProfile:
        curatedPhysicalProfile !== "default"
          ? curatedPhysicalProfile
          : baseActiveScenario.physicalProfile,
      preCareerMode:
        curatedPreCareerMode !== "default"
          ? curatedPreCareerMode
          : baseActiveScenario.preCareerMode,
      loyaltyMode: curatedLoyaltyMode,
      roleEvolution:
        curatedRoleEvolution !== "default"
          ? curatedRoleEvolution
          : baseActiveScenario.roleEvolution,
      scoringFocus:
        curatedScoringFocus !== "default"
          ? curatedScoringFocus
          : baseActiveScenario.scoringFocus,
    };
    return merged;
  }, [
    baseActiveScenario,
    curatedOvrMode,
    curatedCustomStartOvr,
    curatedCustomPeakPot,
    curatedPhysicalProfile,
    curatedPreCareerMode,
    curatedLoyaltyMode,
    curatedRoleEvolution,
    curatedScoringFocus,
  ]);

  const activeProfile = useMemo(
    () => computeScenarioPlayerProfile(activeScenario),
    [activeScenario],
  );

  const handleRandomScenario = () => {
    const pool =
      filteredScenarios.length > 0 ? filteredScenarios : TIME_TRAVEL_SCENARIOS;
    const randomPick = pool[Math.floor(Math.random() * pool.length)];
    if (randomPick) {
      handleSelectScenarioCard(randomPick);
    }
  };

  const startCoreGroups = useMemo(
    () =>
      computeSixCoreGroups(
        activeProfile.startingAttributes,
        activeProfile.position,
      ),
    [activeProfile],
  );
  const primeCoreGroups = useMemo(
    () =>
      computeSixCoreGroups(
        activeProfile.primeAttributes,
        activeProfile.position,
      ),
    [activeProfile],
  );

  return (
    <div className="min-h-[100dvh] paper-bg text-[var(--text-primary)] flex flex-col p-3 sm:p-4 md:p-6 pb-24 lg:pb-6 relative">
      <div className="max-w-full w-full z-10 flex flex-col flex-1">
        {/* Top Command Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 sm:gap-4 pb-4 sm:pb-5 mb-4 sm:mb-5 border-b border-[var(--border-color)]">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack || onCancel}
              className="flex items-center gap-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors px-3.5 py-2 min-h-[44px] rounded-md paper-darker border border-[var(--border-color)] hover:border-[var(--text-primary)] text-sm font-bold shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>

            <TemporalNexusEmblem className="w-10 h-10 sm:w-11 sm:h-11 shrink-0" />

            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl md:text-2xl font-black font-display tracking-tight text-[var(--text-primary)] uppercase leading-tight truncate">
                Temporal Nexus · Time Traveler
              </h1>
              <p className="text-[11px] sm:text-xs text-[var(--text-muted)] font-mono tabular-nums mt-0.5 line-clamp-1 sm:line-clamp-none">
                {TIME_TRAVEL_SCENARIOS.length} Verified Scenarios · 1950–2027 Era Rules · Age-Curved OVR → Peak POT
              </p>
            </div>
          </div>

          {/* Mode Switcher & Replay Tutorial */}
          <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto shrink-0 w-full lg:w-auto">
            <button
              type="button"
              onClick={() => openTour("time_travel")}
              className="flex items-center justify-center gap-1.5 px-3 py-2 min-h-[40px] rounded-md paper-darker hover:bg-[var(--bg-tertiary)] border border-[var(--border-color)] hover:border-[var(--theme-accent)] text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title="Replay Time Traveler Interactive Tour"
            >
              <Compass className="w-4 h-4 text-[var(--theme-accent)] shrink-0" />
              <span>Tour</span>
            </button>
            <div data-tour="tt-tabs" className="flex-1 lg:flex-none overflow-x-auto scrollbar-none flex items-center gap-1.5 paper-darker p-1 rounded-md border border-[var(--border-color)]">
              <button
                data-tour="tt-curated-btn"
                onClick={() => setActiveTab("curated")}
                className={`flex-1 lg:flex-none flex items-center justify-center gap-2 px-3 sm:px-4 py-2 min-h-[40px] rounded-sm text-[11px] sm:text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
                  activeTab === "curated"
                    ? "bg-[var(--text-primary)] text-[var(--bg-primary)] shadow-sm"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                <Compass className="w-4 h-4 shrink-0" />
                Curated ({TIME_TRAVEL_SCENARIOS.length})
              </button>
              <button
                data-tour="tt-custom-btn"
                onClick={() => {
                  setActiveTab("custom");
                  if (!activeTour) {
                    window.setTimeout(() => triggerFirstTimeTour(customTabTourConfig.id), 240);
                  }
                }}
                className={`flex-1 lg:flex-none flex items-center justify-center gap-2 px-3 sm:px-4 py-2 min-h-[40px] rounded-sm text-[11px] sm:text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
                  activeTab === "custom"
                    ? "bg-[var(--text-primary)] text-[var(--bg-primary)] shadow-sm"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                <Sliders className="w-4 h-4 shrink-0" />
                Custom Time Machine
              </button>
            </div>
          </div>
        </div>

        {activeTab === "curated" ? (
          <>
            {/* Filter & Search Toolbar */}
            <div data-tour="tt-filters" className="paper-darker border border-[var(--border-color)] rounded-md p-3 sm:p-3.5 mb-5 flex flex-col gap-3">
              <div className="flex flex-col xl:flex-row gap-3 items-stretch xl:items-center justify-between">
                {/* Era Tabs */}
                <div className="flex flex-nowrap sm:flex-wrap overflow-x-auto scrollbar-none items-center gap-1.5 pb-0.5 sm:pb-0">
                  {ERA_FILTERS.map((era) => {
                    const active = eraFilter === era.id;
                    return (
                      <button
                        key={era.id}
                        onClick={() => setEraFilter(era.id)}
                        className={`px-3 py-1.5 min-h-[38px] rounded-sm text-xs font-bold whitespace-nowrap shrink-0 transition-all border ${
                          active
                            ? "bg-[var(--text-primary)] text-[var(--bg-primary)] border-[var(--text-primary)]"
                            : "paper-bg text-[var(--text-secondary)] border-[var(--border-color)] hover:border-[var(--text-primary)] hover:text-[var(--text-primary)]"
                        }`}
                      >
                        {era.label}
                      </button>
                    );
                  })}
                </div>

                {/* Search & Randomize */}
                <div className="flex items-center gap-2 shrink-0">
                  <div className="relative flex-1 sm:w-64">
                    <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search player, club, year..."
                      className="w-full paper-bg border border-[var(--border-color)] rounded-sm pl-9 pr-3 py-2 min-h-[40px] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--text-primary)]"
                    />
                  </div>
                  <button
                    data-tour="tt-surprise-btn"
                    onClick={handleRandomScenario}
                    className="flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-sm paper-bg hover:bg-[var(--bg-tertiary)] border border-[var(--border-color)] hover:border-[var(--text-primary)] text-xs font-bold text-[var(--text-primary)] transition-colors shrink-0"
                    title="Select Random Scenario"
                  >
                    <Shuffle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                    <span className="hidden xs:inline">Surprise Me</span>
                  </button>
                </div>
              </div>

              {/* Theme Filter Row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2.5 border-t border-[var(--border-color)]">
                <div className="flex flex-nowrap sm:flex-wrap overflow-x-auto scrollbar-none items-center gap-1.5 pb-0.5 sm:pb-0">
                  {THEME_FILTERS.map((tf) => {
                    const active = themeFilter === tf.id;
                    return (
                      <button
                        key={tf.id}
                        onClick={() => setThemeFilter(tf.id)}
                        className={`px-2.5 py-1.5 min-h-[36px] rounded-sm text-[11px] font-bold whitespace-nowrap shrink-0 transition-all border ${
                          active
                            ? "bg-[var(--bg-tertiary)] text-[var(--text-primary)] border-[var(--text-primary)]"
                            : "bg-transparent text-[var(--text-muted)] border-transparent hover:text-[var(--text-primary)] hover:border-[var(--border-color)]"
                        }`}
                      >
                        {tf.label}
                      </button>
                    );
                  })}
                </div>
                <span className="text-[11px] font-mono tabular-nums text-[var(--text-muted)] shrink-0 sm:ml-auto">
                  Showing {filteredScenarios.length} of{" "}
                  {TIME_TRAVEL_SCENARIOS.length}
                </span>
              </div>
            </div>

            {/* Split-View Workspace: Independent Scrollable Left Scenario Grid (7 cols) + Pinned Right Dossier (5 cols) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start flex-1 min-h-0">
              {/* Left Column: Independent Scrollable Scenario Cards */}
              <div className="lg:col-span-7 lg:max-h-[calc(100vh-225px)] lg:overflow-y-auto custom-scrollbar pr-1.5 grid grid-cols-1 md:grid-cols-2 gap-3.5 content-start">
                {filteredScenarios.map((scenario) => {
                  const profile =
                    scenarioProfiles.get(scenario.id) ||
                    computeScenarioPlayerProfile(scenario);
                  const isSelected = activeScenario.id === scenario.id;
                  const isCrossEra = scenario.theme === "cross-era";
                  const totalMajorTrophies =
                    profile.preCareerStats.leagueTitles +
                    profile.preCareerStats.championsLeagues +
                    profile.preCareerStats.worldCups +
                    profile.preCareerStats.continentalCups;

                  return (
                    <div
                      key={scenario.id}
                      onClick={() => handleSelectScenarioCard(scenario)}
                      className={`cv-auto group rounded-md p-4 transition-colors cursor-pointer flex flex-col justify-between border ${
                        isSelected
                          ? "paper-darker border-[var(--text-primary)] ring-1 ring-[var(--text-primary)]"
                          : "paper-bg border-[var(--border-color)] hover:paper-darker hover:border-[var(--text-muted)]"
                      }`}
                    >
                      <div>
                        {/* Clean Unboxed Metadata Line — Full Readout */}
                        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[11px] font-mono tabular-nums text-[var(--text-muted)] mb-2">
                          <span>
                            <strong className="text-amber-600 dark:text-amber-400 font-bold">
                              {scenario.startYear}
                            </strong>
                            {" · "}
                            {scenario.eraTag}
                            {" · "}
                            {THEME_LABELS[scenario.theme || "transfer"]}
                          </span>
                          <span className="text-[var(--text-muted)] shrink-0">
                            {scenario.realism}% Realism
                          </span>
                        </div>

                        {/* Title */}
                        <h3 className="text-base font-black font-display text-[var(--text-primary)] leading-snug mb-1.5">
                          {scenario.title}
                        </h3>

                        {/* Concise Description */}
                        <p className="text-xs text-[var(--text-secondary)] line-clamp-2 leading-relaxed mb-3.5">
                          {scenario.description}
                        </p>
                      </div>

                      <div>
                        {/* Spacious 2-Row Player & Destination Box — Zero Name/Club Truncation */}
                        <div className="p-2.5 rounded-sm bg-[var(--bg-tertiary)]/55 border border-[var(--border-color)] mb-2.5 space-y-2">
                          {/* Row 1: Player Portrait + Full Name & Age + OVR -> POT */}
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <RealPlayerImage
                                name={scenario.player}
                                className="w-10 h-10 rounded-full ring-1 ring-[var(--border-color)] shrink-0 object-cover"
                              />
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-[var(--text-primary)] leading-tight">
                                  {scenario.player}
                                </div>
                                <div className="text-[11px] text-[var(--text-muted)] font-mono tabular-nums mt-0.5">
                                  {profile.position} · Age {scenario.startAge}
                                </div>
                              </div>
                            </div>

                            <div className="text-right shrink-0 font-mono tabular-nums">
                              <div className="text-xs font-black">
                                <span className="text-emerald-600 dark:text-emerald-400">
                                  {profile.startOvr} OVR
                                </span>
                                <span className="text-[var(--text-muted)] mx-1">
                                  →
                                </span>
                                <span className="text-amber-600 dark:text-amber-400">
                                  {profile.peakPot} POT
                                </span>
                              </div>
                              <div className="text-[10px] text-[var(--text-muted)] truncate max-w-[165px]">
                                {profile.scenarioModifierLabel}
                              </div>
                            </div>
                          </div>

                          {/* Row 2: Era Destination Club & Year-Accurate Club Power */}
                          <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--border-color)]/70">
                            <div className="flex items-center gap-2 min-w-0">
                              <ClubLogo
                                clubName={scenario.startClub}
                                className="w-5 h-5 object-contain shrink-0"
                                year={scenario.startYear}
                              />
                              <span className="text-xs font-bold text-[var(--text-primary)] truncate">
                                {profile.eraClubName}
                              </span>
                            </div>
                            <span className="text-[11px] font-mono tabular-nums text-[var(--text-muted)] shrink-0">
                              <strong className="text-amber-600 dark:text-amber-400">
                                {profile.clubEraPower} PWR
                              </strong>{" "}
                              · {profile.eraLeagueName}
                            </span>
                          </div>
                        </div>

                        {/* Pre-Scenario Career Baseline + Direct Launch Action */}
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                          <div className="text-[11px] font-mono tabular-nums text-[var(--text-muted)]">
                            {isCrossEra ? (
                              <span className="text-purple-600 dark:text-purple-300 font-semibold">
                                Paradox Arrival · Fresh Ledger
                              </span>
                            ) : (
                              <span>
                                Pre-{scenario.startYear}:{" "}
                                <strong className="text-[var(--text-primary)]">
                                  {profile.preCareerStats.totalMatches}
                                </strong>{" "}
                                Apps ·{" "}
                                <strong className="text-[var(--text-primary)]">
                                  {profile.preCareerStats.totalGoals}
                                </strong>{" "}
                                Gls ·{" "}
                                <strong className="text-amber-600 dark:text-amber-400">
                                  {totalMajorTrophies}
                                </strong>{" "}
                                Trophies
                              </span>
                            )}
                          </div>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelect(scenario);
                            }}
                            className={`px-3 py-1 rounded-sm text-[11px] font-bold uppercase tracking-wider flex items-center gap-1 transition-all shrink-0 border ${
                              isSelected
                                ? "bg-[var(--text-primary)] text-[var(--bg-primary)] border-[var(--text-primary)]"
                                : "paper-darker text-[var(--text-primary)] border-[var(--border-color)] hover:bg-[var(--text-primary)] hover:text-[var(--bg-primary)]"
                            }`}
                          >
                            <Play className="w-3 h-3 fill-current" />
                            Launch
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {filteredScenarios.length === 0 && (
                  <div className="col-span-full py-16 text-center paper-darker rounded-md border border-[var(--border-color)]">
                    <Clock className="w-10 h-10 text-[var(--text-muted)] mx-auto mb-3" />
                    <h3 className="text-base font-bold text-[var(--text-primary)] mb-1">
                      No matching timelines found
                    </h3>
                    <p className="text-xs text-[var(--text-muted)] mb-4">
                      Adjust your filters or build any scenario in the Custom
                      Time Machine.
                    </p>
                    <button
                      onClick={() => {
                        setEraFilter("ALL");
                        setThemeFilter("ALL");
                        setSearchQuery("");
                      }}
                      className="px-4 py-2 rounded-sm bg-[var(--text-primary)] text-[var(--bg-primary)] text-xs font-bold uppercase tracking-wider"
                    >
                      Reset Filters
                    </button>
                  </div>
                )}
              </div>

              {/* Right Column: Pinned Live Scenario Dossier (5 cols) */}
              <div data-tour="tt-dossier" className="lg:col-span-5 lg:max-h-[calc(100vh-225px)] lg:overflow-y-auto custom-scrollbar paper-darker border border-[var(--border-color)] rounded-md p-4 shadow-lg flex flex-col gap-3.5">
                {/* Dossier Header with Instant Launch Action */}
                <div className="flex items-start justify-between gap-3 pb-3 border-b border-[var(--border-color)]">
                  <div className="min-w-0">
                    <div className="text-[11px] font-mono tabular-nums uppercase tracking-wider text-amber-600 dark:text-amber-400 font-bold mb-1">
                      Scenario Dossier · {activeScenario.startYear} ·{" "}
                      {activeScenario.eraTag} · {activeScenario.realism}% Realism
                    </div>
                    <h2 className="text-xl font-black font-display text-[var(--text-primary)] leading-tight">
                      {activeScenario.title}
                    </h2>
                  </div>
                  <button
                    onClick={() => onSelect(activeScenario)}
                    className="px-3.5 py-2 rounded-sm bg-[var(--text-primary)] hover:opacity-90 text-[var(--bg-primary)] font-black uppercase tracking-wider text-xs shadow-sm flex items-center gap-1.5 shrink-0 transition-all"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    Launch
                  </button>
                </div>

                {/* Subject & Destination Summary — Full Names Without Clipping */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 paper-bg border border-[var(--border-color)] rounded-sm p-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <RealPlayerImage
                      key={activeScenario.player}
                      name={activeScenario.player}
                      className="w-12 h-12 rounded-full ring-2 ring-[var(--border-color)] shrink-0 object-cover"
                    />
                    <div className="min-w-0">
                      <div className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] font-bold">
                        Temporal Subject
                      </div>
                      <div className="text-sm font-black text-[var(--text-primary)] leading-snug">
                        {activeScenario.player}
                      </div>
                      <div className="text-xs text-[var(--text-secondary)] font-mono tabular-nums">
                        {activeProfile.position} · Age {activeScenario.startAge}{" "}
                        (b. {activeProfile.birthYear})
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 min-w-0 sm:border-l border-t sm:border-t-0 border-[var(--border-color)] pt-2.5 sm:pt-0 sm:pl-3">
                    <ClubLogo
                      clubName={activeScenario.startClub}
                      className="w-11 h-11 object-contain shrink-0"
                      year={activeScenario.startYear}
                    />
                    <div className="min-w-0">
                      <div className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] font-bold">
                        {activeScenario.startYear} Destination ({activeProfile.clubEraPower} Era Power)
                      </div>
                      <div className="text-sm font-black text-[var(--text-primary)] leading-snug">
                        {activeProfile.eraClubName}
                      </div>
                      <div className="text-xs text-amber-600 dark:text-amber-400 font-mono tabular-nums">
                        {activeProfile.eraLeagueName} · {activeProfile.clubEraLabel}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Real History vs Point of Divergence Comparison */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="paper-bg border border-[var(--border-color)] rounded-sm p-3">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                      <History className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                      Real History
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                      {activeProfile.realHistory}
                    </p>
                  </div>

                  <div className="bg-[var(--bg-tertiary)]/70 border border-[var(--border-color)] rounded-sm p-3">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-1.5">
                      <GitBranch className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                      Point of Divergence ({activeScenario.startYear})
                    </div>
                    <p className="text-xs text-[var(--text-primary)] leading-relaxed">
                      {activeProfile.divergencePoint}
                    </p>
                  </div>
                </div>

                {/* Starting Rating vs Peak Potential & 6 Core Attribute Groups */}
                <div className="paper-bg border border-[var(--border-color)] rounded-sm p-3.5">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                        Scenario OVR &amp; Potential Calibration
                      </div>
                      <div className="text-xs font-bold text-amber-600 dark:text-amber-400 mt-0.5">
                        {activeProfile.scenarioModifierLabel}
                      </div>
                      <div className="text-[11px] text-[var(--text-secondary)]">
                        {activeProfile.startOvr < activeProfile.peakPot
                          ? `Starts at ${activeProfile.startOvr} OVR (Age ${activeScenario.startAge}) → Develops toward ${activeProfile.peakPot} POT`
                          : `Starts at Peak Form (${activeProfile.startOvr} OVR / ${activeProfile.peakPot} POT)`}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 font-mono tabular-nums shrink-0">
                      <div className="px-2.5 py-1 rounded-sm paper-darker border border-[var(--border-color)] text-center">
                        <div className="text-[9px] uppercase text-[var(--text-muted)] font-bold">
                          Start OVR
                        </div>
                        <div className="text-base font-black text-emerald-600 dark:text-emerald-400">
                          {activeProfile.startOvr}
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
                      <div className="px-2.5 py-1 rounded-sm paper-darker border border-[var(--border-color)] text-center">
                        <div className="text-[9px] uppercase text-[var(--text-muted)] font-bold">
                          Peak POT
                        </div>
                        <div className="text-base font-black text-amber-600 dark:text-amber-400">
                          {activeProfile.peakPot}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 6 Core Attribute Groups */}
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 pt-2 border-t border-[var(--border-color)]">
                    {startCoreGroups.map((g, idx) => {
                      const primeVal = primeCoreGroups[idx]?.value || g.value;
                      return (
                        <div
                          key={g.label}
                          className="paper-darker rounded-sm p-2 text-center border border-[var(--border-color)]"
                        >
                          <div className="text-[10px] font-bold text-[var(--text-muted)]">
                            {g.label}
                          </div>
                          <div className="text-xs font-black font-mono tabular-nums text-[var(--text-primary)] mt-0.5">
                            {g.value}
                            {primeVal > g.value && (
                              <span className="text-[10px] text-amber-600 dark:text-amber-400 block">
                                →{primeVal}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Quick Machine Settings for This Scenario */}
                <div className="paper-bg border border-[var(--border-color)] rounded-sm p-3.5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
                      <Sliders className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                      Scenario Machine Settings
                    </span>
                    <span className="text-[10px] font-mono tabular-nums text-[var(--text-muted)]">
                      Injury Risk: {activeProfile.resolvedHiddenBoosts.injuryRisk}% · Longevity: {activeProfile.resolvedHiddenBoosts.longevity}
                    </span>
                  </div>

                  {/* Rating Mode Buttons */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {(
                      [
                        { id: "scenario", label: "Scenario Story" },
                        { id: "age-curved", label: "Age-Curved" },
                        { id: "prime", label: "Force Prime" },
                        { id: "custom", label: "Custom OVR/POT" },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          setCuratedOvrMode(m.id);
                          if (m.id === "custom") {
                            setCuratedCustomStartOvr(activeProfile.startOvr);
                            setCuratedCustomPeakPot(activeProfile.peakPot);
                          }
                        }}
                        className={`px-2 py-2 min-h-[38px] rounded-sm text-[10px] font-bold whitespace-nowrap transition-all border ${
                          curatedOvrMode === m.id
                            ? "bg-[var(--text-primary)] text-[var(--bg-primary)] border-[var(--text-primary)]"
                            : "paper-darker text-[var(--text-secondary)] border-[var(--border-color)] hover:text-[var(--text-primary)]"
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>

                  {curatedOvrMode === "custom" && (
                    <div className="grid grid-cols-2 gap-3 pt-1">
                      <div className="paper-darker p-2 rounded-sm border border-[var(--border-color)]">
                        <div className="flex justify-between text-[10px] font-mono tabular-nums mb-1">
                          <span className="text-[var(--text-muted)] font-bold">START OVR</span>
                          <span className="text-emerald-600 dark:text-emerald-400 font-black">{curatedCustomStartOvr}</span>
                        </div>
                        <input
                          type="range"
                          min={70}
                          max={99}
                          value={curatedCustomStartOvr}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setCuratedCustomStartOvr(val);
                            if (val > curatedCustomPeakPot) {
                              setCuratedCustomPeakPot(val);
                            }
                          }}
                          className="w-full accent-emerald-600 cursor-pointer"
                        />
                      </div>
                      <div className="paper-darker p-2 rounded-sm border border-[var(--border-color)]">
                        <div className="flex justify-between text-[10px] font-mono tabular-nums mb-1">
                          <span className="text-[var(--text-muted)] font-bold">PEAK POT</span>
                          <span className="text-amber-600 dark:text-amber-400 font-black">{curatedCustomPeakPot}</span>
                        </div>
                        <input
                          type="range"
                          min={75}
                          max={99}
                          value={curatedCustomPeakPot}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setCuratedCustomPeakPot(Math.max(val, curatedCustomStartOvr));
                          }}
                          className="w-full accent-amber-600 cursor-pointer"
                        />
                      </div>
                    </div>
                  )}

                  {/* Physical Profile & Pre-Career History Selectors */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                    <div>
                      <label className="block text-[9px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                        Physical Profile
                      </label>
                      <select
                        value={curatedPhysicalProfile}
                        onChange={(e) =>
                          setCuratedPhysicalProfile(e.target.value as any)
                        }
                        className="w-full paper-darker border border-[var(--border-color)] rounded-sm px-2 py-1 text-[11px] text-[var(--text-primary)] focus:outline-none"
                      >
                        <option value="default">Scenario Default</option>
                        <option value="authentic">Authentic Body</option>
                        <option value="injury-immune">Injury Immunity (5%)</option>
                        <option value="ironman">Ironman Longevity (97)</option>
                        <option value="peak-form">Peak Form + Clutch</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[9px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                        Pre-Career Stats
                      </label>
                      <select
                        value={curatedPreCareerMode}
                        onChange={(e) =>
                          setCuratedPreCareerMode(e.target.value as any)
                        }
                        className="w-full paper-darker border border-[var(--border-color)] rounded-sm px-2 py-1 text-[11px] text-[var(--text-primary)] focus:outline-none"
                      >
                        <option value="default">Scenario Default</option>
                        <option value="verified">Keep Pre-{activeScenario.startYear} Stats</option>
                        <option value="fresh-slate">Fresh Zero-Stat Slate</option>
                        <option value="full-career">Full Real Career Totals</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[9px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                        Club Loyalty
                      </label>
                      <select
                        value={curatedLoyaltyMode}
                        onChange={(e) =>
                          setCuratedLoyaltyMode(e.target.value as any)
                        }
                        className="w-full paper-darker border border-[var(--border-color)] rounded-sm px-2 py-1 text-[11px] text-[var(--text-primary)] focus:outline-none"
                      >
                        <option value="normal">Realistic Transfers</option>
                        <option value="loyal">One-Club Loyalty Lock</option>
                        <option value="nomad">Galáctico Mercenary</option>
                      </select>
                    </div>
                  </div>

                  {/* Positional Evolution Arc & Tactical Scoring Role */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1.5 border-t border-[var(--border-color)]/60">
                    <div>
                      <label className="block text-[9px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                        Positional Evolution ({activeProfile.evolutionLabel})
                      </label>
                      <select
                        value={curatedRoleEvolution}
                        onChange={(e) =>
                          setCuratedRoleEvolution(
                            e.target.value as TimeMachineRoleEvolution,
                          )
                        }
                        className="w-full paper-darker border border-[var(--border-color)] rounded-sm px-2 py-1 text-[11px] text-[var(--text-primary)] focus:outline-none"
                      >
                        <option value="default">Scenario Evolution Default</option>
                        <option value="keep-role">Keep Starting Role ({activeProfile.position})</option>
                        <option value="winger-to-st">Winger → ST #9 Poacher (CR7 Arc)</option>
                        <option value="winger-to-cam">Winger → False 9 / CAM #10 (Messi Arc)</option>
                        <option value="st-to-false9">ST → Deep-Lying False 9 / Creator</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[9px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                        Tactical Scoring Focus
                      </label>
                      <select
                        value={curatedScoringFocus}
                        onChange={(e) =>
                          setCuratedScoringFocus(
                            e.target.value as TimeMachineScoringFocus,
                          )
                        }
                        className="w-full paper-darker border border-[var(--border-color)] rounded-sm px-2 py-1 text-[11px] text-[var(--text-primary)] focus:outline-none"
                      >
                        <option value="default">Scenario Default ({activeProfile.scoringFocus})</option>
                        <option value="balanced">Balanced Tactical Output</option>
                        <option value="focal-scorer">Primary Focal Goalscorer</option>
                        <option value="historic-peak">Historic 60–73G Peak Unlocks</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Verified Pre-Scenario Career Ledger */}
                <div className="paper-bg border border-[var(--border-color)] rounded-sm p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
                      <Award className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                      Pre-{activeScenario.startYear} Career Baseline
                    </span>
                    <span className="text-[10px] font-mono text-[var(--text-muted)]">
                      {activeProfile.preCareerStats.careerNote}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 font-mono tabular-nums text-center">
                    <div className="paper-darker rounded-sm p-2 border border-[var(--border-color)]">
                      <div className="text-xs font-black text-[var(--text-primary)]">
                        {activeProfile.preCareerStats.totalMatches}
                      </div>
                      <div className="text-[9px] uppercase text-[var(--text-muted)]">
                        Matches
                      </div>
                    </div>
                    <div className="paper-darker rounded-sm p-2 border border-[var(--border-color)]">
                      <div className="text-xs font-black text-emerald-600 dark:text-emerald-400">
                        {activeProfile.preCareerStats.totalGoals}
                      </div>
                      <div className="text-[9px] uppercase text-[var(--text-muted)]">
                        Goals
                      </div>
                    </div>
                    <div className="paper-darker rounded-sm p-2 border border-[var(--border-color)]">
                      <div className="text-xs font-black text-sky-600 dark:text-sky-400">
                        {activeProfile.preCareerStats.totalAssists}
                      </div>
                      <div className="text-[9px] uppercase text-[var(--text-muted)]">
                        Assists
                      </div>
                    </div>
                    <div className="paper-darker rounded-sm p-2 border border-[var(--border-color)]">
                      <div className="text-xs font-black text-amber-600 dark:text-amber-400">
                        {activeProfile.preCareerStats.leagueTitles}
                      </div>
                      <div className="text-[9px] uppercase text-[var(--text-muted)]">
                        Leagues
                      </div>
                    </div>
                    <div className="paper-darker rounded-sm p-2 border border-[var(--border-color)]">
                      <div className="text-xs font-black text-indigo-600 dark:text-indigo-400">
                        {activeProfile.preCareerStats.championsLeagues}
                      </div>
                      <div className="text-[9px] uppercase text-[var(--text-muted)]">
                        UCL / Cup
                      </div>
                    </div>
                    <div className="paper-darker rounded-sm p-2 border border-[var(--border-color)]">
                      <div className="text-xs font-black text-yellow-600 dark:text-yellow-400">
                        {activeProfile.preCareerStats.ballonDors}
                      </div>
                      <div className="text-[9px] uppercase text-[var(--text-muted)]">
                        Ballon d&apos;Or
                      </div>
                    </div>
                  </div>
                </div>

                {/* Era Competition & Tactical Rules */}
                <div className="paper-bg border border-[var(--border-color)] rounded-sm p-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono tabular-nums text-[11px] text-amber-600 dark:text-amber-400 font-bold mb-1">
                    <span>{activeProfile.eraLeagueName}</span>
                    <span>
                      {activeProfile.eraTeamCount} Clubs ·{" "}
                      {activeProfile.eraMatchesPerSeason} Matches ·{" "}
                      {activeProfile.eraPointsPerWin} Pts/Win
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
                    {activeScenario.eraContext}
                  </p>
                </div>

                {/* Legacy Goals */}
                {activeScenario.legacyGoals &&
                  activeScenario.legacyGoals.length > 0 && (
                    <div className="space-y-1.5">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
                        <Trophy className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        Timeline Legacy Objectives
                      </div>
                      {activeScenario.legacyGoals.map((goal, idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-2 text-xs text-[var(--text-secondary)]"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                          <span>{goal}</span>
                        </div>
                      ))}
                    </div>
                  )}

                {/* Primary Launch Button */}
                <button
                  data-tour="tt-launch-btn"
                  onClick={() => onSelect(activeScenario)}
                  className="w-full py-3.5 rounded-sm bg-[var(--text-primary)] hover:opacity-90 text-[var(--bg-primary)] font-black uppercase tracking-wider text-sm shadow-md flex items-center justify-center gap-2 transition-all"
                >
                  <Sparkles className="w-4 h-4" />
                  Launch {activeScenario.startYear} Timestream ({activeProfile.startOvr} OVR → {activeProfile.peakPot} POT)
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </>
        ) : (
          /* CUSTOM TIME MACHINE BUILDER — Full Sandbox & Machine Settings */
          <div data-tour="tt-custom-builder" className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Builder Controls (7 cols) */}
            <div className="lg:col-span-7 lg:max-h-[calc(100vh-145px)] lg:overflow-y-auto custom-scrollbar paper-darker border border-[var(--border-color)] rounded-md p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-3">
                <div>
                  <h2 className="text-lg font-black font-display uppercase tracking-wide text-[var(--text-primary)] flex items-center gap-2">
                    <Sliders className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                    Custom Time Machine Sandbox
                  </h2>
                  <p className="text-xs text-[var(--text-muted)]">
                    Configure player, target era (1950–2026), starting OVR &amp;
                    potential ceiling, physical resilience, and pre-career
                    ledger.
                  </p>
                </div>
              </div>

              {/* Step 1: Select Player */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                    1. Select Player ({uniquePlayers.length} Legends &amp;
                    Stars)
                  </label>
                  <span className="text-xs font-bold text-amber-600 dark:text-amber-400">
                    Selected: {selectedPlayerName}
                  </span>
                </div>
                <div className="relative mb-2">
                  <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={customPlayerSearch}
                    onChange={(e) => setCustomPlayerSearch(e.target.value)}
                    placeholder="Search Pelé, Maradona, Messi, Ronaldo, R9, Yamal, Cruyff..."
                    className="w-full paper-bg border border-[var(--border-color)] rounded-sm pl-9 pr-4 py-1.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--text-primary)]"
                  />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-36 overflow-y-auto p-1.5 paper-bg rounded-sm border border-[var(--border-color)] custom-scrollbar">
                  {filteredCustomPlayers.map((p, pIdx) => (
                    <button
                      key={`${p.name}-${p.club}-${pIdx}`}
                      onClick={() => handleSelectCustomPlayer(p.name)}
                      className={`flex items-center gap-2 p-2 rounded-sm text-left transition-all border ${
                        selectedPlayerName === p.name
                          ? "bg-[var(--bg-tertiary)] border-[var(--text-primary)] text-[var(--text-primary)]"
                          : "paper-darker border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      <RealPlayerImage
                        name={p.name}
                        className="w-7 h-7 rounded-full shrink-0 object-cover"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate">
                          {p.name}
                        </div>
                        <div className="text-[10px] text-[var(--text-muted)] font-mono tabular-nums truncate">
                          {p.type} · Peak {p.peakYear}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Step 2: Target Year & Starting Age */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="paper-bg p-4 rounded-sm border border-[var(--border-color)]">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                      2A. Target Year
                    </label>
                    <span className="text-lg font-black text-amber-600 dark:text-amber-400 font-mono tabular-nums">
                      {customYear}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1950}
                    max={2026}
                    value={customYear}
                    onChange={(e) =>
                      handleCustomYearChange(Number(e.target.value))
                    }
                    className="w-full accent-amber-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-[var(--text-muted)] font-mono mt-1">
                    <span>1950</span>
                    <span>1970</span>
                    <span>1990</span>
                    <span>2010</span>
                    <span>2026</span>
                  </div>
                </div>

                <div className="paper-bg p-4 rounded-sm border border-[var(--border-color)]">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
                      <Flame className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      2B. Starting Age
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setAutoSyncAge(!autoSyncAge)}
                        className={`px-2 py-0.5 rounded-sm text-[10px] font-bold border ${
                          autoSyncAge
                            ? "bg-[var(--text-primary)] border-[var(--text-primary)] text-[var(--bg-primary)]"
                            : "paper-darker border-[var(--border-color)] text-[var(--text-muted)]"
                        }`}
                      >
                        {autoSyncAge ? "Real Birth Age" : "Manual Age"}
                      </button>
                      <span className="text-lg font-black text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">
                        {customAge} yrs
                      </span>
                    </div>
                  </div>
                  <input
                    type="range"
                    min={16}
                    max={38}
                    value={customAge}
                    onChange={(e) => {
                      setAutoSyncAge(false);
                      setCustomAge(Number(e.target.value));
                    }}
                    className="w-full accent-emerald-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-[var(--text-muted)] font-mono mt-1">
                    <span>16 (Wonderkid)</span>
                    <span>24 (Peak)</span>
                    <span>32 (Veteran)</span>
                    <span>38</span>
                  </div>
                </div>
              </div>

              {/* Step 3: Starting OVR & Peak Potential Calibration */}
              <div className="paper-bg p-4 rounded-sm border border-[var(--border-color)] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                      3. Starting OVR &amp; Peak Potential Mode
                    </label>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Active:{" "}
                      <strong className="text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">
                        {customProfile.startOvr} OVR
                      </strong>{" "}
                      →{" "}
                      <strong className="text-amber-600 dark:text-amber-400 font-mono tabular-nums">
                        {customProfile.peakPot} POT
                      </strong>{" "}
                      ({customProfile.scenarioModifierLabel})
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {(
                      [
                        { id: "scenario", label: "Scenario Auto" },
                        { id: "age-curved", label: "Age-Curved" },
                        { id: "prime", label: "Prime OVR" },
                        { id: "custom", label: "Custom Sliders" },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          setCustomOvrMode(m.id);
                          if (m.id === "custom") {
                            setCustomStartOvrSlider(customProfile.startOvr);
                            setCustomPeakPotSlider(customProfile.peakPot);
                          }
                        }}
                        className={`px-2.5 py-1 rounded-sm text-[10px] font-bold uppercase tracking-wider transition-all border whitespace-nowrap ${
                          customOvrMode === m.id
                            ? "bg-[var(--text-primary)] text-[var(--bg-primary)] border-[var(--text-primary)]"
                            : "paper-darker text-[var(--text-muted)] border-[var(--border-color)] hover:text-[var(--text-primary)]"
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sliders are always interactive; dragging automatically switches to Custom Sliders mode */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[var(--border-color)]">
                  <div className="paper-darker p-3 rounded-sm border border-[var(--border-color)]">
                    <div className="flex items-center justify-between mb-1.5 font-mono tabular-nums">
                      <span className="text-[11px] font-bold uppercase text-[var(--text-muted)]">
                        Starting OVR
                      </span>
                      <span className="text-sm font-black text-emerald-600 dark:text-emerald-400">
                        {customOvrMode === "custom"
                          ? customStartOvrSlider
                          : customProfile.startOvr}{" "}
                        OVR
                      </span>
                    </div>
                    <input
                      type="range"
                      min={68}
                      max={99}
                      value={
                        customOvrMode === "custom"
                          ? customStartOvrSlider
                          : customProfile.startOvr
                      }
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setCustomOvrMode("custom");
                        setCustomStartOvrSlider(val);
                        if (val > customPeakPotSlider) {
                          setCustomPeakPotSlider(val);
                        }
                      }}
                      className="w-full accent-emerald-600 cursor-pointer"
                    />
                    <div className="flex justify-between text-[9px] text-[var(--text-muted)] font-mono mt-1">
                      <span>68 (Prospect)</span>
                      <span>84 (Starter)</span>
                      <span>92 (World Class)</span>
                      <span>99</span>
                    </div>
                  </div>

                  <div className="paper-darker p-3 rounded-sm border border-[var(--border-color)]">
                    <div className="flex items-center justify-between mb-1.5 font-mono tabular-nums">
                      <span className="text-[11px] font-bold uppercase text-[var(--text-muted)]">
                        Peak Potential (POT)
                      </span>
                      <span className="text-sm font-black text-amber-600 dark:text-amber-400">
                        {customOvrMode === "custom"
                          ? Math.max(customStartOvrSlider, customPeakPotSlider)
                          : customProfile.peakPot}{" "}
                        POT
                      </span>
                    </div>
                    <input
                      type="range"
                      min={72}
                      max={99}
                      value={
                        customOvrMode === "custom"
                          ? Math.max(customStartOvrSlider, customPeakPotSlider)
                          : customProfile.peakPot
                      }
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setCustomOvrMode("custom");
                        setCustomPeakPotSlider(
                          Math.max(val, customStartOvrSlider),
                        );
                      }}
                      className="w-full accent-amber-600 cursor-pointer"
                    />
                    <div className="flex justify-between text-[9px] text-[var(--text-muted)] font-mono mt-1">
                      <span>72</span>
                      <span>86 (Star)</span>
                      <span>94 (Generational)</span>
                      <span>99 (GOAT)</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Step 4: Select Era-Authentic Destination Club */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                    4. Select {customYear} Destination Club
                  </label>
                  <span className="text-xs font-bold text-amber-600 dark:text-amber-400">
                    Selected: {selectedClubName}
                  </span>
                </div>
                <div className="relative mb-2">
                  <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={customClubSearch}
                    onChange={(e) => setCustomClubSearch(e.target.value)}
                    placeholder="Search club or league (Real Madrid, Napoli, Santos, Arsenal, Blackburn...)"
                    className="w-full paper-bg border border-[var(--border-color)] rounded-sm pl-9 pr-4 py-1.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--text-primary)]"
                  />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-36 overflow-y-auto p-1.5 paper-bg rounded-sm border border-[var(--border-color)] custom-scrollbar">
                  {filteredCustomClubs.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => setSelectedClubName(c.name)}
                      className={`flex items-center gap-2 p-2 rounded-sm text-left transition-all border ${
                        selectedClubName === c.name
                          ? "bg-[var(--bg-tertiary)] border-[var(--text-primary)] text-[var(--text-primary)]"
                          : "paper-darker border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      <ClubLogo
                        clubName={c.name}
                        className="w-6 h-6 object-contain shrink-0"
                        year={customYear}
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate">
                          {c.name}
                        </div>
                        <div className="text-[10px] text-[var(--text-muted)] truncate">
                          {c.league}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Step 5: Timeline Theme & Temporal Attribute Boost */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                    5A. Timeline Theme
                  </label>
                  <select
                    value={customTheme}
                    onChange={(e) =>
                      handleCustomThemeChange(e.target.value as TimeTravelTheme)
                    }
                    className="w-full paper-bg border border-[var(--border-color)] rounded-sm px-3 py-2.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--text-primary)]"
                  >
                    <option value="cross-era">
                      Cross-Era Paradox (Time Jump)
                    </option>
                    <option value="transfer">Sliding Doors Transfer</option>
                    <option value="injury">
                      Unbroken / Injury-Free (+3 POT Ceiling)
                    </option>
                    <option value="redemption">
                      Redemption &amp; Discipline (+2 POT Ceiling)
                    </option>
                    <option value="rivalry">Rivalry &amp; Betrayal Twist</option>
                    <option value="golden-era">
                      Golden Era Dynasty (+1 POT)
                    </option>
                    <option value="manager">
                      Managerial Reunion (+1 POT)
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                    5B. Temporal Attribute Boost
                  </label>
                  <select
                    value={customPresetBoost}
                    onChange={(e) =>
                      setCustomPresetBoost(e.target.value as any)
                    }
                    className="w-full paper-bg border border-[var(--border-color)] rounded-sm px-3 py-2.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--text-primary)]"
                  >
                    <option value="prime">
                      All-Around Prime Boost (+OVR &amp; Big Match)
                    </option>
                    <option value="unbreakable">
                      Unbreakable Body (97 Stamina, 5% Injury Risk, 98 Longevity)
                    </option>
                    <option value="clutch">
                      Finals &amp; Ballon d&apos;Or Clutch (99 Composure &amp;
                      Clutch)
                    </option>
                    <option value="speedster">
                      Supersonic Speedster (99 Pace, Acceleration &amp;
                      Dribbling)
                    </option>
                    <option value="playmaker">
                      Omniscient Maestro (99 Vision, Passing &amp; Ball Control)
                    </option>
                    <option value="clinical">
                      Lethal #9 Finisher (99 Finishing, 98 Positioning &amp; Power)
                    </option>
                    <option value="authentic">
                      Pure Unmodified Player Attributes
                    </option>
                  </select>
                </div>
              </div>

              {/* Step 6: Machine Settings — Physical Profile, Pre-Career History & Loyalty */}
              <div className="paper-bg p-4 rounded-sm border border-[var(--border-color)] space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
                    <HeartPulse className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    6. Advanced Machine Settings (Physical, History &amp; Loyalty)
                  </label>
                  <span className="text-[10px] font-mono tabular-nums text-[var(--text-muted)]">
                    Injury Risk: {customProfile.resolvedHiddenBoosts.injuryRisk}% · Longevity: {customProfile.resolvedHiddenBoosts.longevity}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                      Physical &amp; Longevity
                    </label>
                    <select
                      value={customPhysicalProfile}
                      onChange={(e) =>
                        setCustomPhysicalProfile(
                          e.target.value as TimeMachinePhysicalProfile,
                        )
                      }
                      className="w-full paper-darker border border-[var(--border-color)] rounded-sm px-2.5 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--text-primary)]"
                    >
                      <option value="authentic">Authentic Player Body</option>
                      <option value="injury-immune">
                        Injury Immunity (5% Risk, 90+ Longevity)
                      </option>
                      <option value="ironman">
                        Ironman Longevity (Play to Age 40)
                      </option>
                      <option value="peak-form">
                        Peak Physical + 97 Clutch Form
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                      Pre-Career History Mode
                    </label>
                    <select
                      value={customPreCareerMode}
                      onChange={(e) =>
                        setCustomPreCareerMode(
                          e.target.value as TimeMachinePreCareerMode,
                        )
                      }
                      className="w-full paper-darker border border-[var(--border-color)] rounded-sm px-2.5 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--text-primary)]"
                    >
                      <option value="verified">
                        Keep Pre-{customYear} Real Stats
                      </option>
                      <option value="fresh-slate">
                        Fresh Zero-Stat Slate (0 Apps / 0 Trophies)
                      </option>
                      <option value="full-career">
                        Carry Full Real-Career Totals
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                      Club Loyalty &amp; Transfers
                    </label>
                    <select
                      value={customLoyaltyMode}
                      onChange={(e) =>
                        setCustomLoyaltyMode(
                          e.target.value as TimeMachineLoyaltyMode,
                        )
                      }
                      className="w-full paper-darker border border-[var(--border-color)] rounded-sm px-2.5 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--text-primary)]"
                    >
                      <option value="normal">Realistic Career Transfers</option>
                      <option value="loyal">
                        One-Club Loyalty ({selectedClubName})
                      </option>
                      <option value="nomad">
                        Galáctico Mercenary (Frequent Moves)
                      </option>
                    </select>
                  </div>
                </div>

                {/* Positional Evolution & Tactical Scoring Focus in Custom Time Machine */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[var(--border-color)]">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                      Positional Evolution Arc ({customProfile.evolutionLabel})
                    </label>
                    <select
                      value={customRoleEvolution}
                      onChange={(e) =>
                        setCustomRoleEvolution(
                          e.target.value as TimeMachineRoleEvolution,
                        )
                      }
                      className="w-full paper-darker border border-[var(--border-color)] rounded-sm px-2.5 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--text-primary)]"
                    >
                      <option value="default">Player Historical Arc Default</option>
                      <option value="keep-role">
                        Keep Natural Position ({customProfile.position})
                      </option>
                      <option value="winger-to-st">
                        LW/RW → ST #9 Poacher (Cristiano Arc)
                      </option>
                      <option value="winger-to-cam">
                        LW/RW → False 9 / CAM #10 (Messi Arc)
                      </option>
                      <option value="st-to-false9">
                        ST → Deep-Lying False 9 / Playmaker
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                      Tactical Scoring Role
                    </label>
                    <select
                      value={customScoringFocus}
                      onChange={(e) =>
                        setCustomScoringFocus(
                          e.target.value as TimeMachineScoringFocus,
                        )
                      }
                      className="w-full paper-darker border border-[var(--border-color)] rounded-sm px-2.5 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--text-primary)]"
                    >
                      <option value="default">
                        Player Default ({customProfile.scoringFocus})
                      </option>
                      <option value="balanced">Balanced Tactical System</option>
                      <option value="focal-scorer">
                        Primary Focal Goalscorer
                      </option>
                      <option value="historic-peak">
                        Historic 60–73G Peak Ceiling
                      </option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Optional Custom Title */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                  Optional Scenario Title
                </label>
                <input
                  type="text"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder={customBuiltScenario.title}
                  className="w-full paper-bg border border-[var(--border-color)] rounded-sm px-3.5 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--text-primary)]"
                />
              </div>
            </div>

            {/* Top-Aligned Live Preview Card (5 cols) */}
            <div className="lg:col-span-5">
              <div className="paper-darker border border-[var(--border-color)] rounded-md p-5 flex flex-col gap-4 shadow-lg">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-mono uppercase tracking-wider font-bold text-amber-600 dark:text-amber-400">
                      Custom Time Machine Preview · {customBuiltScenario.eraTag}
                    </span>
                    <span className="text-xl font-black text-amber-600 dark:text-amber-400 font-mono tabular-nums">
                      {customBuiltScenario.startYear}
                    </span>
                  </div>

                  <h3 className="text-2xl font-black font-display text-[var(--text-primary)] mb-1.5">
                    {customBuiltScenario.title}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed mb-4">
                    {customBuiltScenario.description}
                  </p>

                  {/* Player & Club Preview Card */}
                  <div className="paper-bg rounded-sm p-3.5 border border-[var(--border-color)] mb-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <RealPlayerImage
                        key={customBuiltScenario.player}
                        name={customBuiltScenario.player}
                        className="w-12 h-12 rounded-full ring-2 ring-[var(--border-color)] object-cover shrink-0"
                      />
                      <div>
                        <div className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] font-bold">
                          Time Traveler ({customProfile.position})
                        </div>
                        <div className="text-sm font-black text-[var(--text-primary)]">
                          {customBuiltScenario.player}
                        </div>
                        <div className="text-xs text-emerald-600 dark:text-emerald-400 font-mono tabular-nums font-bold">
                          Age {customBuiltScenario.startAge} ·{" "}
                          {customProfile.startOvr} OVR → {customProfile.peakPot}{" "}
                          POT
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 sm:text-right border-t sm:border-t-0 pt-2.5 sm:pt-0 border-[var(--border-color)]">
                      <div>
                        <div className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] font-bold">
                          Destination ({customProfile.clubEraPower} Era Power)
                        </div>
                        <div className="text-sm font-black text-[var(--text-primary)]">
                          {customProfile.eraClubName}
                        </div>
                        <div className="text-xs text-amber-600 dark:text-amber-400 font-mono tabular-nums">
                          {customProfile.eraLeagueName} · {customProfile.clubEraLabel}
                        </div>
                      </div>
                      <ClubLogo
                        clubName={customBuiltScenario.startClub}
                        className="w-10 h-10 object-contain shrink-0"
                        year={customBuiltScenario.startYear}
                      />
                    </div>
                  </div>

                  {/* Live 6 Core Attribute Groups (Start -> Prime) */}
                  <div className="paper-bg border border-[var(--border-color)] rounded-sm p-3.5 mb-3.5">
                    <div className="flex items-center justify-between text-[10px] font-mono tabular-nums uppercase tracking-wider text-[var(--text-muted)] font-bold mb-2">
                      <span>{customProfile.scenarioModifierLabel}</span>
                      <span>
                        Inj. Risk: {customProfile.resolvedHiddenBoosts.injuryRisk}% · Longevity: {customProfile.resolvedHiddenBoosts.longevity}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                      {customStartCoreGroups.map((g, idx) => {
                        const primeVal =
                          customPrimeCoreGroups[idx]?.value || g.value;
                        return (
                          <div
                            key={g.label}
                            className="paper-darker rounded-sm p-2 text-center border border-[var(--border-color)]"
                          >
                            <div className="text-[10px] font-bold text-[var(--text-muted)]">
                              {g.label}
                            </div>
                            <div className="text-xs font-black font-mono tabular-nums text-[var(--text-primary)] mt-0.5">
                              {g.value}
                              {primeVal > g.value && (
                                <span className="text-[10px] text-amber-600 dark:text-amber-400 block">
                                  →{primeVal}
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Era Rules & Context */}
                  <div className="paper-bg border border-[var(--border-color)] rounded-sm p-3.5 mb-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono tabular-nums uppercase tracking-wider text-amber-600 dark:text-amber-400 font-bold mb-1">
                      <span>Era Competition Engine</span>
                      <span>
                        {customProfile.eraTeamCount} Clubs ·{" "}
                        {customProfile.eraMatchesPerSeason} Matches ·{" "}
                        {customProfile.eraPointsPerWin} Pts/Win
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                      {customBuiltScenario.eraContext}
                    </p>
                  </div>

                  {/* Pre-Scenario Career Baseline */}
                  <div className="paper-bg border border-[var(--border-color)] rounded-sm p-3.5 mb-2">
                    <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                      <span>Pre-{customBuiltScenario.startYear} Career Ledger</span>
                      <span className="font-mono text-amber-600 dark:text-amber-400">
                        {customProfile.preCareerStats.careerNote}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 text-center font-mono tabular-nums">
                      <div className="paper-darker rounded-sm p-2 border border-[var(--border-color)]">
                        <div className="text-xs font-black text-[var(--text-primary)]">
                          {customProfile.preCareerStats.totalMatches}
                        </div>
                        <div className="text-[9px] text-[var(--text-muted)] uppercase">
                          Apps
                        </div>
                      </div>
                      <div className="paper-darker rounded-sm p-2 border border-[var(--border-color)]">
                        <div className="text-xs font-black text-emerald-600 dark:text-emerald-400">
                          {customProfile.preCareerStats.totalGoals}
                        </div>
                        <div className="text-[9px] text-[var(--text-muted)] uppercase">
                          Goals
                        </div>
                      </div>
                      <div className="paper-darker rounded-sm p-2 border border-[var(--border-color)]">
                        <div className="text-xs font-black text-sky-600 dark:text-sky-400">
                          {customProfile.preCareerStats.totalAssists}
                        </div>
                        <div className="text-[9px] text-[var(--text-muted)] uppercase">
                          Asts
                        </div>
                      </div>
                      <div className="paper-darker rounded-sm p-2 border border-[var(--border-color)]">
                        <div className="text-xs font-black text-amber-600 dark:text-amber-400">
                          {customProfile.preCareerStats.leagueTitles}
                        </div>
                        <div className="text-[9px] text-[var(--text-muted)] uppercase">
                          Leagues
                        </div>
                      </div>
                      <div className="paper-darker rounded-sm p-2 border border-[var(--border-color)]">
                        <div className="text-xs font-black text-indigo-600 dark:text-indigo-400">
                          {customProfile.preCareerStats.championsLeagues}
                        </div>
                        <div className="text-[9px] text-[var(--text-muted)] uppercase">
                          UCL
                        </div>
                      </div>
                      <div className="paper-darker rounded-sm p-2 border border-[var(--border-color)]">
                        <div className="text-xs font-black text-yellow-600 dark:text-yellow-400">
                          {customProfile.preCareerStats.ballonDors}
                        </div>
                        <div className="text-[9px] text-[var(--text-muted)] uppercase">
                          BDO
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5 pt-3 border-t border-[var(--border-color)]">
                  <button
                    data-tour="tt-custom-launch-btn"
                    onClick={() => onSelect(customBuiltScenario)}
                    className="w-full py-3.5 min-h-[44px] rounded-sm bg-[var(--text-primary)] hover:opacity-90 text-[var(--bg-primary)] font-black uppercase tracking-wider text-sm shadow-md flex items-center justify-center gap-2 transition-all"
                  >
                    <Sparkles className="w-4 h-4" />
                    Launch Custom Timestream ({customProfile.startOvr} OVR → {customProfile.peakPot} POT)
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Sticky Launch Bar */}
      <div className="lg:hidden sticky-mobile-bar flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[10px] font-mono uppercase tracking-wider text-amber-600 dark:text-amber-400 font-bold truncate">
            {activeTab === "curated"
              ? `${activeScenario.startYear} · ${activeScenario.player}`
              : `${customBuiltScenario.startYear} · ${customBuiltScenario.player}`}
          </div>
          <div className="text-xs font-black text-[var(--text-primary)] truncate">
            {activeTab === "curated"
              ? activeScenario.title
              : customBuiltScenario.title}
          </div>
        </div>
        <button
          type="button"
          onClick={() =>
            onSelect(activeTab === "curated" ? activeScenario : customBuiltScenario)
          }
          className="px-4 py-2.5 min-h-[44px] rounded-lg bg-[var(--text-primary)] text-[var(--bg-primary)] font-black text-xs uppercase tracking-wider flex items-center gap-1.5 shrink-0 shadow-md"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          Launch
        </button>
      </div>

      <SpotlightTourOverlay
        tourId="time_travel"
        tourTitle="Time Traveler Tour"
        steps={timeTravelSteps}
        intro={TOUR_INTROS.time_travel}
        onFinish={() => setActiveTab("curated")}
      />
      {activeTab === "custom" && (
        <SpotlightTourOverlay
          tourId={customTabTourConfig.id}
          tourTitle={customTabTourConfig.title}
          steps={customTabTourConfig.steps}
        />
      )}
    </div>
  );
};
