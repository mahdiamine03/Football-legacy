import { getGameStorage, resetAllGameData } from "../utils/storage";
import { playSound, isSoundEnabled, setSoundEnabled } from "../utils/audio";
import { getThemeById, isLightTheme } from "../data/themes";
import {
  scheduleScrollAfterSettle,
  scrollContainerTo,
  scrollElementIntoContainer,
} from "../utils/scroll";
import React, { useState, useEffect, useMemo, useRef } from "react";
import { createPortal } from "react-dom";
import { HallOfFameModal } from "./HallOfFameModal";
import { AchievementIcon } from "./AchievementIcon";
import { AchievementsView } from "./AchievementsView";
import { ACHIEVEMENTS, getUnlockedAchievements, checkTimelineAchievements } from "../data/achievements";
import {
  Menu,
  Zap,
  User,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  X,
  Trophy,
  Play,
  Settings,
  History,
  Activity,
  Shield,
  Dices,
  Award,
  Globe,
  Star,
  Flame,
  Lightbulb,
  Target,
  Crown,
  Battery,
  Scale,
  Users,
  Clock,
  Eye,
  Cpu,
  Diamond,
  BookOpen,
  HelpCircle,
  Flag,
  Compass,
  Maximize,
  Minimize,
  Hourglass,
  LayoutTemplate,
  Lock,
  FolderOpen,
  FlaskConical,
  Palette,
  Calendar,
  CheckCircle2,
  Palmtree,
  TrendingUp,
  Volume2,
  VolumeX,
  Trash2,
  Database,
  SlidersHorizontal,
  Sun,
  Moon,
  Image as ImageIcon,
} from "lucide-react";
import { SemanticIcon } from "./SemanticIcon";
import { motion, AnimatePresence } from "motion/react";
import { PRESET_SCENARIOS } from "../data/whatIfGenerator";
import { RAW_PLAYERS, CALIBRATED_PLAYER_POTENTIALS } from "../data/players";
import { CLUBS } from "../data/db";
import { getIdentitiesForPosition, checkIdentityPhysicalRequirements } from "../data/identities";
import { traitExamples } from "../data/traitExamples";
import {
  PEAK_CURVE_PRESETS,
  computeStartOvrForPeakConfig,
  projectPeakTrajectoryPoints,
  normalizePeakConfig,
  getPeakCurvePresetMeta,
} from "../utils/ovrSystem";
import type { PeakCurvePreset, PlayerPeakConfig } from "../types";
import { PlayerAvatar, DEFAULT_AVATAR, AvatarOptions } from "./PlayerAvatar";

import { FootballLegacyLogo } from "./FootballLegacyLogo";
import { SavedCareersModal } from "./SavedCareersModal";
import { SeasonSimTesterModal } from "./SeasonSimTesterModal";
import { HistoricalDatabaseModal } from "./HistoricalDatabaseModal";
import { ThemeSwitcherModal } from "./ThemeSwitcherModal";
import CreditsModal from "./CreditsModal";
import { FeaturesShowcaseModal } from "./FeaturesShowcaseModal";
import PressKitGalleryModal from "./PressKitGalleryModal";
import { CareerSaveSlot, getAllSaveSlots, loadFromSlot } from "../utils/saveSlots";
import { MODE_ARTWORK } from "../utils/tutorials";
import { AccoladeTrophyGraphic } from "./AccoladeTrophyGraphic";
import {
  PlaybookIcon,
  AlmanacBookIcon,
  RecordsLedgerIcon,
  ClubCrestArchiveIcon,
  FootballQuirksIcon,
  MatchSimPitchIcon,
} from "./MenuIcons";
import {
  ToolkitCrestIcon,
  ThemePaletteIcon,
  SystemsCodexIcon,
  GuideCompassIcon,
  ArchiveTrophyIcon,
  SettingsDialIcon,
  ProfileCrestIcon,
  QuirksWhistleIcon,
  AwardsMedalIcon,
  SimLabIcon,
  CreditsScrollIcon,
  DatabaseTowerIcon,
  SavedSlotsIcon,
  SoundWaveIcon,
} from "./TacticalIcons";
import { useTutorial } from "./tutorials/TutorialContext";
import { SpotlightTourOverlay } from "./tutorials/SpotlightTourOverlay";
import {
  buildMainMenuModesSteps,
  buildSandboxSteps,
  TOUR_INTROS,
} from "./tutorials/tutorialScripts";
import {
  CAREER_OBJECTIVE_CATEGORIES,
  CareerObjectiveCategory,
  CareerObjectiveIconKey,
  evaluateHallOfFameObjective,
  getObjectiveDef,
  getSetupObjectives,
  isPositionRecommendedForObjective,
} from "../data/careerObjectives";

const renderObjectiveIcon = (
  iconKey: CareerObjectiveIconKey,
  className = "w-4 h-4 shrink-0",
) => {
  switch (iconKey) {
    case "globe":
      return <Globe className={className} />;
    case "crown":
      return <Crown className={className} />;
    case "star":
      return <Star className={className} />;
    case "shield":
      return <Shield className={className} />;
    case "target":
      return <Target className={className} />;
    case "award":
      return <Award className={className} />;
    case "clock":
      return <Clock className={className} />;
    case "flame":
      return <Flame className={className} />;
    case "compass":
      return <Compass className={className} />;
    case "trophy":
    default:
      return <Trophy className={className} />;
  }
};

interface ArchiveDropdownMenuProps {
  onOpenHallOfFame: () => void;
  onOpenFrivolities: () => void;
  onOpenAchievements: () => void;
  onOpenSimTester: () => void;
  onOpenPressKit: () => void;
  onOpenCredits: () => void;
}

const ArchiveDropdownMenu = React.memo(function ArchiveDropdownMenu({
  onOpenHallOfFame,
  onOpenFrivolities,
  onOpenAchievements,
  onOpenSimTester,
  onOpenPressKit,
  onOpenCredits,
}: ArchiveDropdownMenuProps) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div className="relative shrink-0" ref={menuRef}>
      <button
        type="button"
        onClick={() => {
          playSound("click");
          setOpen((prev) => !prev);
        }}
        aria-expanded={open}
        aria-haspopup="menu"
        data-active={open ? "true" : undefined}
        title="Museum, Quirks, Awards, Sim Tester & Credits"
        className="fl-dock-btn"
      >
        <span className="fl-icon-chip">
          <ArchiveTrophyIcon className="w-[15px] h-[15px]" />
        </span>
        <span className="hidden lg:inline">Archive</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[var(--text-muted)] transition-transform duration-150 shrink-0 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            key="archive-dropdown-menu"
            role="menu"
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.13, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: "top right" }}
            className="fl-dropdown absolute top-full right-0 mt-2 w-72 text-[var(--text-primary)] p-2 z-50"
          >
            <div className="px-2.5 py-1.5 text-[10px] font-mono font-bold uppercase tracking-[0.12em] text-[var(--text-muted)]">
              Archives &amp; Utilities
            </div>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onOpenHallOfFame();
              }}
              className="w-full px-2.5 py-2 rounded-[9px_4px_9px_4px] hover:bg-[var(--bg-secondary)] flex items-center gap-2.5 text-left transition-colors cursor-pointer group"
            >
              <span className="fl-icon-chip group-hover:scale-105 transition-transform">
                <ArchiveTrophyIcon className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="text-xs font-bold text-[var(--text-primary)] leading-tight">
                  World Football Museum
                </div>
                <div className="text-[11px] text-[var(--text-muted)] truncate">
                  Hall of Fame &amp; saved legends
                </div>
              </div>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onOpenFrivolities();
              }}
              className="w-full px-2.5 py-2 rounded-[9px_4px_9px_4px] hover:bg-[var(--bg-secondary)] flex items-center gap-2.5 text-left transition-colors cursor-pointer group"
            >
              <span className="fl-icon-chip group-hover:scale-105 transition-transform">
                <QuirksWhistleIcon className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="text-xs font-bold text-[var(--text-primary)] leading-tight">
                  Football Quirks &amp; Facts
                </div>
                <div className="text-[11px] text-[var(--text-muted)] truncate">
                  Frivolities &amp; strange records
                </div>
              </div>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onOpenAchievements();
              }}
              className="w-full px-2.5 py-2 rounded-[9px_4px_9px_4px] hover:bg-[var(--bg-secondary)] flex items-center gap-2.5 text-left transition-colors cursor-pointer group"
            >
              <span className="fl-icon-chip group-hover:scale-105 transition-transform">
                <AwardsMedalIcon className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="text-xs font-bold text-[var(--text-primary)] leading-tight">
                  Achievements
                </div>
                <div className="text-[11px] text-[var(--text-muted)] truncate">
                  Career milestones &amp; unlocks
                </div>
              </div>
            </button>

            <div className="my-1.5 border-t border-[var(--border-color)]/70" />

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onOpenSimTester();
              }}
              className="w-full px-2.5 py-2 rounded-[9px_4px_9px_4px] hover:bg-[var(--bg-secondary)] flex items-center gap-2.5 text-left transition-colors cursor-pointer group"
            >
              <span className="fl-icon-chip group-hover:scale-105 transition-transform">
                <SimLabIcon className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="text-xs font-bold text-[var(--text-primary)] leading-tight">
                  Season Sim Tester
                </div>
                <div className="text-[11px] text-[var(--text-muted)] truncate">
                  Benchmark OVR &amp; season engine
                </div>
              </div>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onOpenPressKit();
              }}
              className="w-full px-2.5 py-2 rounded-[9px_4px_9px_4px] hover:bg-[var(--bg-secondary)] flex items-center gap-2.5 text-left transition-colors cursor-pointer group"
            >
              <span className="fl-icon-chip group-hover:scale-105 transition-transform">
                <ImageIcon className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="text-xs font-bold text-[var(--text-primary)] leading-tight">
                  Cover Art &amp; Library Kit
                </div>
                <div className="text-[11px] text-[var(--text-muted)] truncate">
                  Posters, banners, icon &amp; screenshots
                </div>
              </div>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onOpenCredits();
              }}
              className="w-full px-2.5 py-2 rounded-[9px_4px_9px_4px] hover:bg-[var(--bg-secondary)] flex items-center gap-2.5 text-left transition-colors cursor-pointer group"
            >
              <span className="fl-icon-chip group-hover:scale-105 transition-transform">
                <CreditsScrollIcon className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="text-xs font-bold text-[var(--text-primary)] leading-tight">
                  Credits &amp; Sources
                </div>
                <div className="text-[11px] text-[var(--text-muted)] truncate">
                  Historical data &amp; attribution
                </div>
              </div>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});

interface Props {
  onStart: (
    name: string,
    nation: string,
    position?: string,
    objective?: string,
    selectedGuide?: string,
    archetype?: string,
    height?: number,
    weight?: number,
    bodyShape?: "Lean" | "Average" | "Stocky",
    personality?:
      | "Professional"
      | "Maverick"
      | "Leader"
      | "Ambitious"
      | "Loyalist"
      | "Showboat"
      | "Temperamental"
      | "Enigma",
    preferredFoot?: "Left" | "Right" | "Both",
    startYear?: number,
    avatar?: any,
    shirtNumber?: string,
    nickname?: string,
    secondNation?: string,
    origin?: string,
    backstory?: string
  ) => void;
  onGuide: () => void;
  onWhatIf: (presetScenario?: any) => void;
  onTimeTravel: () => void;
  onQuickJourney?: (
    name: string,
    nation: string,
    position?: string,
    objective?: string,
    selectedGuide?: string,
    archetype?: string,
    height?: number,
    weight?: number,
    bodyShape?: "Lean" | "Average" | "Stocky",
    personality?:
      | "Professional"
      | "Maverick"
      | "Leader"
      | "Ambitious"
      | "Loyalist"
      | "Showboat"
      | "Temperamental"
      | "Enigma",
    preferredFoot?: "Left" | "Right" | "Both",
    startYear?: number,
    avatar?: any,
    shirtNumber?: string,
    nickname?: string,
    secondNation?: string,
    origin?: string,
    backstory?: string, lifestyleEnabled?: boolean
  ) => void;
  onResumeJourney?: (slot?: CareerSaveSlot) => void;
  onHOF?: () => void;
  onRecords?: () => void;
  onFrivolities?: () => void;
  onSettings?: () => void;
  onStartAgentCareer?: () => void;
  onStartScoutCareer?: () => void;
  onQuiz?: () => void;
  hallOfFame?: any[];
  onHallOfFameChange?: (updated: any[]) => void;
  onWipeSaveData?: () => void;
}

function CustomSelect({
  value,
  onChange,
  options,
  placeholder = "Select...",
  className = "",
}: {
  value: string;
  onChange: (val: string) => void;
  options: { label: string; value: string; group?: string }[] | string[];
  placeholder?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const displayValue = value
    ? typeof options[0] === "string"
      ? value
      : (options as { label: string; value: string }[]).find(
          (o) => o.value === value,
        )?.label || value
    : placeholder;

  // Group options if they are objects with a group property
  let groupedOptions: { group: string; items: any[] }[] = [];
  let isGrouped = false;
  if (options.length > 0 && typeof options[0] !== "string" && (options[0] as any).group) {
    isGrouped = true;
    const groupMap = new Map<string, any[]>();
    for (const opt of options as any[]) {
      const g = opt.group || "Other";
      if (!groupMap.has(g)) groupMap.set(g, []);
      groupMap.get(g)!.push(opt);
    }
    groupedOptions = Array.from(groupMap.entries()).map(([group, items]) => ({ group, items }));
  }

  return (
    <div className={`relative z-10 hover:z-[100] focus-within:z-[100] ${className}`}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between text-left focus:outline-none transition-all duration-200 hover:text-blue-600 group"
      >
        <span className="truncate">{displayValue}</span>
        <ChevronDown
          className={`w-4 h-4 text-[var(--text-faint)] group-hover:text-blue-600 transition-transform duration-300 ${
            open ? "rotate-180" : ""
          } shrink-0 ml-2`}
        />
      </button>
      <AnimatePresence>
        {open && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={(e) => {
                e.stopPropagation();
                setOpen(false);
              }}
            />
            <motion.div
              initial={{ opacity: 0, y: 5, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 5, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="absolute top-full left-0 mt-2 w-full min-w-[200px] max-h-60 overflow-y-auto bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-md shadow-[0_10px_40px_rgba(0,0,0,0.8)] z-50 py-1 custom-scrollbar"
            >
              {isGrouped ? (
                groupedOptions.map((group) => (
                  <div key={group.group}>
                    <div className="px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-[var(--text-faint)] bg-[var(--bg-tertiary)] sticky top-0">
                      {group.group}
                    </div>
                    {group.items.map((opt: any, optIdx: number) => {
                      const optVal = opt.value;
                      const optLabel = opt.label;
                      return (
                        <button
                          key={`${optVal}-${optIdx}`}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onChange(optVal);
                            setOpen(false);
                          }}
                          className={`w-full text-left px-4 py-2 text-sm font-medium transition-all duration-200 ${
                            value === optVal
                              ? "bg-[var(--bg-tertiary)] text-blue-500 border-l-2 border-blue-500"
                              : "text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] hover:text-[var(--text-primary)] border-l-2 border-transparent"
                          }`}
                        >
                          {optLabel}
                        </button>
                      );
                    })}
                  </div>
                ))
              ) : (
                options.map((opt: any, optIdx: number) => {
                  const optVal = typeof opt === "string" ? opt : opt.value;
                  const optLabel = typeof opt === "string" ? opt : opt.label;
                  return (
                    <button
                      key={`${optVal}-${optIdx}`}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onChange(optVal);
                        setOpen(false);
                      }}
                      className={`w-full text-left px-4 py-2.5 text-sm font-medium transition-all duration-200 ${
                        value === optVal
                          ? "bg-[var(--bg-tertiary)] text-blue-500 border-l-2 border-blue-500"
                          : "text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] hover:text-[var(--text-primary)] border-l-2 border-transparent"
                      }`}
                    >
                      {optLabel}
                    </button>
                  );
                })
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}




export function MainMenu({
  onStart,
  onGuide,
  onWhatIf,
  onTimeTravel,
  onQuickJourney,
  onResumeJourney,
  onHOF,
  onRecords,
  onFrivolities,
  onSettings,
  onStartAgentCareer,
  onStartScoutCareer,
  onQuiz,
  hallOfFame = [],
  onHallOfFameChange,
  onWipeSaveData,
}: Props) {
  const { activeTour, openTour, triggerFirstTimeTour } = useTutorial();
  const sandboxTourSteps = useMemo(() => buildSandboxSteps(), []);
  const [setupMode, setSetupMode] = useState<"DRAFT" | "JOURNEY" | "NONE">(
    "NONE",
  );
  const [name, setName] = useState(() => getGameStorage().getItem("legacy_profile_name") || "");
  const [nickname, setNickname] = useState(() => getGameStorage().getItem("legacy_profile_nickname") || "");
  const [playerNumber, setPlayerNumber] = useState(() => getGameStorage().getItem("legacy_profile_number") || "10");
  const [nation, setNation] = useState("Argentina");
  const [secondNation, setSecondNation] = useState("");
  const [origin, setOrigin] = useState("Local Academy");
  const [backstory, setBackstory] = useState("Hard Worker");
  const [position, setPosition] = useState("ST");
  const [archetype, setArchetype] = useState("Balanced");
  const [height, setHeight] = useState<number>(180);
  const [weight, setWeight] = useState<number>(70);
  const [lifestyleEnabled, setLifestyleEnabled] = useState(false);
  const [bodyShape, setBodyShape] = useState<"Lean" | "Average" | "Stocky">(
    "Average",
  );
  const [personality, setPersonality] = useState<
    | "Professional"
    | "Maverick"
    | "Leader"
    | "Ambitious"
    | "Loyalist"
    | "Showboat"
    | "Temperamental"
    | "Enigma"
  >("Professional");
  const [preferredFoot, setPreferredFoot] = useState<"Left" | "Right" | "Both">(
    "Right",
  );
  const [objective, setObjective] = useState("Win World Cup");
  const [objectiveCategory, setObjectiveCategory] =
    useState<CareerObjectiveCategory>("all");
  const [startYear, setStartYear] = useState<number>(new Date().getFullYear());
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showHallOfFameModal, setShowHallOfFameModal] = useState(false);
  const [showAchievementsModal, setShowAchievementsModal] = useState(false);
  const [showSavedCareersModal, setShowSavedCareersModal] = useState(false);
  const [showSeasonSimTester, setShowSeasonSimTester] = useState(() => {
    try {
      return getGameStorage().getItem("legacy_sim_tester_open") === "true";
    } catch {
      return false;
    }
  });
  useEffect(() => {
    try {
      getGameStorage().setItem("legacy_sim_tester_open", showSeasonSimTester ? "true" : "false");
    } catch {}
  }, [showSeasonSimTester]);
  const [showThemeSwitcher, setShowThemeSwitcher] = useState(false);
  const [showHistoricalDbModal, setShowHistoricalDbModal] = useState(false);
  const [showCreditsModal, setShowCreditsModal] = useState(false);
  const [showPressKitModal, setShowPressKitModal] = useState(false);
  const [showFeaturesModal, setShowFeaturesModal] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);

  // Ensure the Main Menu overview is visible whenever the live launch_modes tour runs
  useEffect(() => {
    if (activeTour === "launch_modes" && setupMode !== "NONE") {
      setSetupMode("NONE");
    }
  }, [activeTour, setupMode]);

  const mainMenuTourSteps = useMemo(
    () =>
      buildMainMenuModesSteps({
        onOpenJourney: () => setSetupMode("JOURNEY"),
        onOpenAgent: () => onStartAgentCareer?.(),
        onOpenScout: () => onStartScoutCareer?.(),
        onOpenQuiz: () => onQuiz?.(),
        onOpenDraft: () => setSetupMode("DRAFT"),
        onOpenTimeTravel: () => onTimeTravel(),
        onOpenSandbox: () => {
          setSetupMode("NONE");
          setCustomWhatIfOpen(true);
          const scrollToBox = () => {
            const el = document.getElementById("sandbox-designer-container");
            if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
          };
          requestAnimationFrame(() => requestAnimationFrame(scrollToBox));
          setTimeout(scrollToBox, 140);
          setTimeout(() => triggerFirstTimeTour("sandbox"), 420);
        },
      }),
    [onStartAgentCareer, onStartScoutCareer, onQuiz, onTimeTravel, triggerFirstTimeTour],
  );
  const [sidebarSuccessMsg, setSidebarSuccessMsg] = useState("");
  const [toolkitTab, setToolkitTab] = useState<"tools" | "presets">("tools");
  const [toolkitConfirmWipe, setToolkitConfirmWipe] = useState(false);
  const [toolkitSoundOn, setToolkitSoundOn] = useState(() => isSoundEnabled());
  const [toolkitThemeId, setToolkitThemeId] = useState(
    () => getGameStorage().getItem("app_theme") || "paper",
  );
  const sidebarMsgTimerRef = useRef<number | null>(null);

  const flashSidebarMsg = (msg: string, duration = 2200) => {
    setSidebarSuccessMsg(msg);
    if (sidebarMsgTimerRef.current) {
      window.clearTimeout(sidebarMsgTimerRef.current);
    }
    sidebarMsgTimerRef.current = window.setTimeout(() => {
      setSidebarSuccessMsg("");
      sidebarMsgTimerRef.current = null;
    }, duration);
  };

  useEffect(() => {
    if (!showSidebar) return;
    setToolkitSoundOn(isSoundEnabled());
    setToolkitThemeId(getGameStorage().getItem("app_theme") || "paper");
    setToolkitConfirmWipe(false);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowSidebar(false);
        setSidebarSuccessMsg("");
        setToolkitConfirmWipe(false);
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [showSidebar]);

  useEffect(() => {
    if (!showThemeSwitcher) {
      setToolkitThemeId(getGameStorage().getItem("app_theme") || "paper");
    }
  }, [showThemeSwitcher]);

  useEffect(() => {
    return () => {
      if (sidebarMsgTimerRef.current) {
        window.clearTimeout(sidebarMsgTimerRef.current);
      }
    };
  }, []);

  const toolkitSavedSlotsCount = useMemo(() => {
    if (!showSidebar) return 0;
    try {
      return getAllSaveSlots().length;
    } catch {
      return 0;
    }
  }, [showSidebar]);

  const toolkitUnlockedAchievementsCount = useMemo(() => {
    if (!showSidebar) return 0;
    try {
      return getUnlockedAchievements().length;
    } catch {
      return 0;
    }
  }, [showSidebar]);

  const [selectedGuide, setSelectedGuide] = useState("Diminishing Returns");
  const [jerseyTheme, setJerseyTheme] = useState<
    "blue" | "crimson" | "obsidian" | "emerald" | "gold" | "white" | "violet"
  >("blue");
  const [avatar, setAvatar] = useState<AvatarOptions>(DEFAULT_AVATAR);
  const [avatarTab, setAvatarTab] = useState<"hair_skin" | "eyes_expression">(
    "hair_skin",
  );
  const [setupStep, setSetupStep] = useState<"identity" | "appearance" | "career">("identity");
  const setupScrollRef = useRef<HTMLDivElement | null>(null);
  const appearanceTopRef = useRef<HTMLDivElement | null>(null);
  const menuHairGridRef = useRef<HTMLDivElement | null>(null);
  const prevSetupStepRef = useRef(setupStep);
  const prevAvatarTabRef = useRef(avatarTab);

  useEffect(() => {
    if (setupMode !== "NONE") {
      setSetupStep("identity");
      if (setupScrollRef.current) {
        setupScrollRef.current.scrollTop = 0;
      }
    }
  }, [setupMode]);

  useEffect(() => {
    if (setupMode === "NONE") return;
    if (prevSetupStepRef.current === setupStep) return;
    prevSetupStepRef.current = setupStep;
    return scheduleScrollAfterSettle(() => {
      scrollContainerTo(setupScrollRef.current, 0, "smooth", 240);
      if (setupStep === "appearance" && avatarTab === "hair_skin" && menuHairGridRef.current) {
        const selected = menuHairGridRef.current.querySelector<HTMLElement>(
          `[data-hair-id="${avatar.hairStyle}"]`,
        );
        scrollElementIntoContainer(menuHairGridRef.current, selected, {
          block: "center",
          behavior: "smooth",
        });
      }
    }, 60);
  }, [setupStep, setupMode, avatarTab, avatar.hairStyle]);

  useEffect(() => {
    if (setupMode === "NONE" || setupStep !== "appearance") return;
    if (prevAvatarTabRef.current === avatarTab) return;
    prevAvatarTabRef.current = avatarTab;
    return scheduleScrollAfterSettle(() => {
      if (appearanceTopRef.current) {
        scrollElementIntoContainer(setupScrollRef.current, appearanceTopRef.current, {
          block: "start",
          offsetTop: 12,
          behavior: "smooth",
        });
      }
      if (avatarTab === "hair_skin" && menuHairGridRef.current) {
        const selected = menuHairGridRef.current.querySelector<HTMLElement>(
          `[data-hair-id="${avatar.hairStyle}"]`,
        );
        scrollElementIntoContainer(menuHairGridRef.current, selected, {
          block: "center",
          behavior: "smooth",
        });
      }
    }, 35);
  }, [avatarTab, setupMode, setupStep, avatar.hairStyle]);

  useEffect(() => {
    if (setupMode === "NONE" || setupStep !== "appearance" || avatarTab !== "hair_skin") return;
    const container = menuHairGridRef.current;
    if (!container) return;
    const selected = container.querySelector<HTMLElement>(
      `[data-hair-id="${avatar.hairStyle}"]`,
    );
    scrollElementIntoContainer(container, selected, {
      block: "nearest",
      behavior: "smooth",
    });
  }, [avatar.hairStyle, setupMode, setupStep, avatarTab]);

  // Fullscreen state & handler
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const identities = getIdentitiesForPosition(position);
    const isValid = checkIdentityPhysicalRequirements(archetype, height, weight).valid;
    if (!identities.includes(archetype) || !isValid) {
      // Find the first valid identity
      const firstValid = identities.find(id => checkIdentityPhysicalRequirements(id, height, weight).valid);
      if (firstValid) setArchetype(firstValid);
    }
  }, [position, height, weight]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement
        .requestFullscreen()
        .then(() => {
          setIsFullscreen(true);
        })
        .catch((err) => {
          console.warn(
            "Fullscreen permission or environment constraints prevented automatic launch.",
            err,
          );
        });
    } else {
      if (document.exitFullscreen) {
        document
          .exitFullscreen()
          .then(() => {
            setIsFullscreen(false);
          })
          .catch((err) => {
            console.warn("Could not exit fullscreen gracefully.", err);
          });
      }
    }
  };

  // Custom Sandbox Scenario Variables
  const [customWhatIfOpen, setCustomWhatIfOpen] = useState(false);
  const [sandPlayerName, setSandPlayerName] = useState("Son Heung-min");
  const [sandPlayerFocus, setSandPlayerFocus] = useState(false);
  const [sandNation, setSandNation] = useState("South Korea");
  const [sandClub, setSandClub] = useState("Tottenham");
  const [sandClubFocus, setSandClubFocus] = useState(false);
  const [sandYear, setSandYear] = useState(2015);
  const [sandAge, setSandAge] = useState(23);
  const [sandTheme, setSandTheme] = useState<
    "transfer" | "injury" | "mentality" | "manager" | "tactical" | "competition"
  >("transfer");
  const [sandPosition, setSandPosition] = useState("LW");
  const [sandLikelihood, setSandLikelihood] = useState("Plausible");
  const [sandConseqA, setSandConseqA] = useState(
    "He signs for Real Madrid in his prime, forming a devastating wing counter-attack duo.",
  );
  const [sandConseqB, setSandConseqB] = useState(
    "Tottenham struggles to substitute his elite pace, delaying their historic peaks.",
  );
  const [sandBoostDribbling, setSandBoostDribbling] = useState(8);
  const [sandBoostFinishing, setSandBoostFinishing] = useState(6);
  const [sandBoostPace, setSandBoostPace] = useState(8);
  const [sandBoostPassing, setSandBoostPassing] = useState(10);
  const [sandBoostVision, setSandBoostVision] = useState(10);
  const [sandBoostStrength, setSandBoostStrength] = useState(5);
  const [sandBoostInjury, setSandBoostInjury] = useState(40);
  const [sandBoostLongevity, setSandBoostLongevity] = useState(80);
  const [sandBoostClutch, setSandBoostClutch] = useState(85);
  const [sandPeakOvr, setSandPeakOvr] = useState(91);
  const [sandPeakStartAge, setSandPeakStartAge] = useState(24);
  const [sandPeakEndAge, setSandPeakEndAge] = useState(30);
  const [sandPeakCurve, setSandPeakCurve] = useState<PeakCurvePreset>("standard");

  const activeSandPeakConfig = useMemo<PlayerPeakConfig>(
    () =>
      normalizePeakConfig({
        peakOvr: sandPeakOvr,
        peakStartAge: sandPeakStartAge,
        peakEndAge: sandPeakEndAge,
        curvePreset: sandPeakCurve,
      }),
    [sandPeakOvr, sandPeakStartAge, sandPeakEndAge, sandPeakCurve]
  );

  const sandProjectedStartOvr = useMemo(
    () => computeStartOvrForPeakConfig(sandAge, activeSandPeakConfig),
    [sandAge, activeSandPeakConfig]
  );

  const sandTrajectoryPoints = useMemo(
    () =>
      projectPeakTrajectoryPoints(
        sandAge,
        activeSandPeakConfig,
        Math.max(38, activeSandPeakConfig.peakEndAge + 5)
      ),
    [sandAge, activeSandPeakConfig]
  );

  const applySandPeakPreset = (presetId: Exclude<PeakCurvePreset, "custom">) => {
    const meta = PEAK_CURVE_PRESETS[presetId];
    setSandPeakCurve(presetId);
    setSandPeakStartAge(meta.peakStartAge);
    setSandPeakEndAge(meta.peakEndAge);
    if (presetId === "longevity_goat") {
      setSandBoostLongevity((prev) => Math.max(prev, 92));
    } else if (presetId === "early_peak") {
      setSandBoostLongevity((prev) => Math.min(prev, 76));
    }
  };

  const handleRandomizeSandbox = () => {
    const randomPlayer =
      RAW_PLAYERS[Math.floor(Math.random() * RAW_PLAYERS.length)];
    const randomClub = CLUBS[Math.floor(Math.random() * CLUBS.length)];
    const randomYear = Math.floor(Math.random() * (2024 - 1955 + 1)) + 1955;

    setSandPlayerName(randomPlayer.name);
    setSandNation(randomPlayer.nation);
    setSandClub(randomClub.name);
    setSandYear(randomYear);
    setSandAge(Math.floor(Math.random() * (26 - 18 + 1)) + 18);
    setSandPosition(randomPlayer.type);

    const presetKeys: Array<Exclude<PeakCurvePreset, "custom">> = [
      "early_peak",
      "standard",
      "late_bloomer",
      "longevity_goat",
    ];
    const pickedPreset = presetKeys[Math.floor(Math.random() * presetKeys.length)];
    const presetMeta = PEAK_CURVE_PRESETS[pickedPreset];
    const calibratedPeak = CALIBRATED_PLAYER_POTENTIALS[randomPlayer.name.toLowerCase()];
    const randomPeakOvr = calibratedPeak
      ? Math.max(78, Math.min(99, calibratedPeak))
      : Math.floor(Math.random() * 14) + 84;
    setSandPeakCurve(pickedPreset);
    setSandPeakOvr(randomPeakOvr);
    setSandPeakStartAge(presetMeta.peakStartAge);
    setSandPeakEndAge(presetMeta.peakEndAge);

    setSandBoostDribbling(Math.floor(Math.random() * 15));
    setSandBoostFinishing(Math.floor(Math.random() * 15));
    setSandBoostPace(Math.floor(Math.random() * 15));
    setSandBoostPassing(Math.floor(Math.random() * 15));
    setSandBoostVision(Math.floor(Math.random() * 15));
    setSandBoostStrength(Math.floor(Math.random() * 15));
    setSandBoostInjury(Math.floor(Math.random() * 50) + 10);
    setSandBoostLongevity(
      pickedPreset === "longevity_goat"
        ? 92 + Math.floor(Math.random() * 7)
        : Math.floor(Math.random() * 26) + 70
    );
    setSandBoostClutch(Math.floor(Math.random() * 30) + 70);

    const conseqAPool = [
      `He signs for ${randomClub.name} in his prime, forming a devastating duo.`,
      `The tactical setup at ${randomClub.name} unlocks his true potential, winning multiple Golden Boots.`,
      `${randomPlayer.name} completely transforms modern football tactics in this new timeline.`,
      `He inspires a new golden generation at ${randomClub.name}, dominating Europe.`,
    ];
    const conseqBPool = [
      `His former club struggles to substitute his elite pace, delaying their historic peaks.`,
      `The high-profile move causes a rift in the dressing room before history remembers him as a legend.`,
      `Rival clubs are forced to drastically overspend to counter his presence.`,
      `${randomClub.name} experiences an immediate financial and performance surge.`,
    ];
    setSandConseqA(conseqAPool[Math.floor(Math.random() * conseqAPool.length)]);
    setSandConseqB(conseqBPool[Math.floor(Math.random() * conseqBPool.length)]);
  };

  const handleLaunchCustomWhatIf = () => {
    if (!sandPlayerName.trim() || !sandClub.trim()) return;
    const customScenario = {
      name: `What if ${sandPlayerName} joined ${sandClub} in ${sandYear}?`,
      player: sandPlayerName,
      nation: sandNation,
      startClub: sandClub,
      startAge: sandAge,
      startYear: sandYear,
      startPosition: sandPosition,
      peakConfig: activeSandPeakConfig,
      boosts: {
        dribbling: 80 + sandBoostDribbling,
        finishing: 80 + sandBoostFinishing,
        pace: 80 + sandBoostPace,
        passing: 80 + sandBoostPassing,
        vision: 80 + sandBoostVision,
        strength: 80 + sandBoostStrength,
        injuryRisk: sandBoostInjury,
        longevity: sandBoostLongevity,
        consistency: sandBoostLongevity,
        clutchFactor: sandBoostClutch,
      },
      realism:
        sandLikelihood === "Plausible"
          ? 85
          : sandLikelihood === "Unlikely"
            ? 50
            : 10,
      likelihood: sandLikelihood,
      whatIfTheme: sandTheme,
      consequences: [
        sandConseqA ||
          `${sandPlayerName} completely transforms modern football tactics in this new timeline.`,
        sandConseqB ||
          `${sandClub} experiences an immediate financial and performance surge.`,
        `Alternative records are established as traditional power rankings are permanently rewritten.`,
      ],
    };
    checkTimelineAchievements("sandbox");
    onWhatIf(customScenario);
  };

  const NATION_CULTURES: Record<string, { firsts: string[]; lasts: string[] }> =
    {
      England: {
        firsts: [
          "Jack",
          "Harry",
          "George",
          "Charlie",
          "Thomas",
          "James",
          "Oliver",
          "William",
          "Henry",
          "Teddy",
          "Bobby",
          "Danny",
          "Luke",
          "Declan",
          "Marcus",
          "Mason",
          "Conor",
          "Harvey",
          "Cole",
          "Jude",
          "Phil",
          "Bukayo",
          "Trent",
          "Jamie",
          "Raheem",
          "Jordan",
          "Kyle",
          "Dominic",
          "Kobbie",
          "Ezri",
          "Rico",
          "Marc",
          "Kieran",
          "Aaron",
          "Jarrod",
          "Ollie",
          "John",
          "Adam",
          "Callum",
          "Eberechi",
        ],
        lasts: [
          "Cole",
          "Shearer",
          "Kane",
          "Rooney",
          "Beckham",
          "Gerrard",
          "Lampard",
          "Terry",
          "Ferdinand",
          "Scholes",
          "Owen",
          "Wright",
          "Vardy",
          "Walker",
          "Stones",
          "Rice",
          "Palmer",
          "Mainoo",
          "Saka",
          "Alexander-Arnold",
          "Foden",
          "Bellingham",
          "Grealish",
          "Trippier",
          "Rashford",
          "Sterling",
          "Henderson",
          "Pickford",
          "Considine",
          "Gallagher",
          "Watkins",
          "Bowen",
          "Eze",
          "Guéhi",
          "Ramsdale",
          "Chilwell",
          "Shaw",
          "Maguire",
        ],
      },
      Spain: {
        firsts: [
          "Andrés",
          "Iker",
          "Sergio",
          "Carles",
          "David",
          "Xavi",
          "Raúl",
          "Gerard",
          "Cesc",
          "Alvaro",
          "Gavi",
          "Lamine",
          "Nico",
          "Ferran",
          "Pedri",
          "Rodri",
          "Alejandro",
          "Pau",
          "Dani",
          "Mikel",
          "Hector",
          "Aymeric",
          "Unai",
          "Robin",
          "Martin",
          "Marc",
          "Jesus",
          "Fabian",
          "Joselu",
          "Alex",
          "Robert",
          "Jose",
          "Borja",
          "Yeremy",
          "Marmol",
          "Koke",
          "Marcos",
        ],
        lasts: [
          "Casillas",
          "Puyol",
          "Ramos",
          "Iniesta",
          "Hernández",
          "González",
          "García",
          "Torres",
          "Villa",
          "Alba",
          "Busquets",
          "Piqué",
          "Silva",
          "Mata",
          "Fabregas",
          "Olmo",
          "Williams",
          "Cubarsí",
          "Yamal",
          "Merino",
          "Bellerín",
          "Laporte",
          "Simón",
          "Le Normand",
          "Zubimendi",
          "Ruiz",
          "Carvajal",
          "Grimaldo",
          "Vivian",
          "Baena",
          "Navas",
          "Joselu",
          "Morata",
          "Llorente",
          "Aspas",
          "Oyarzabal",
          "Pino",
        ],
      },
      Argentina: {
        firsts: [
          "Lionel",
          "Diego",
          "Angel",
          "Lautaro",
          "Julian",
          "Enzo",
          "Alexis",
          "Rodrigo",
          "Lisandro",
          "Cristian",
          "Nahuel",
          "Gonzalo",
          "Hernán",
          "Walter",
          "Javier",
          "Gabriel",
          "Juan",
          "Esteban",
          "Claudio",
          "Mauro",
          "Paulo",
          "Emiliano",
          "Leonardo",
          "Giovani",
          "Leandro",
          "Nicolas",
          "Exequiel",
          "Valentin",
          "Lucas",
          "Franco",
          "Guido",
          "Geronimo",
        ],
        lasts: [
          "Messi",
          "Maradona",
          "Di María",
          "Martinez",
          "Alvarez",
          "Fernández",
          "Mac Allister",
          "De Paul",
          "Romero",
          "Montiel",
          "Agüero",
          "Higuaín",
          "Zanetti",
          "Mascherano",
          "Batistuta",
          "Riquelme",
          "Crespo",
          "Simeone",
          "Verón",
          "Ortega",
          "Dybala",
          "Paredes",
          "Lo Celso",
          "Acuña",
          "Tagliafico",
          "Otamendi",
          "Palacios",
          "Carboni",
          "Rulli",
          "Armani",
          "Molina",
          "Correa",
        ],
      },
      Brazil: {
        firsts: [
          "Neymar",
          "Gabriel",
          "Lucas",
          "Ronaldo",
          "Thiago",
          "Matheus",
          "Felipe",
          "Roberto",
          "Arthur",
          "Bruno",
          "Alisson",
          "Ederson",
          "Richarlison",
          "Casemiro",
          "Vinícius",
          "Danilo",
          "Douglas",
          "Alex",
          "Marcos",
          "Rodrygo",
          "Endrick",
          "Vitor",
          "Savio",
          "Raphinha",
          "Bremer",
          "Andreas",
          "João",
          "Gerson",
          "Coutinho",
          "Eder",
          "Carlos",
          "Luis",
          "Bento",
        ],
        lasts: [
          "Silva",
          "Santos",
          "Souza",
          "Alves",
          "Lima",
          "Junior",
          "Nascimento",
          "Barbosa",
          "Araújo",
          "Gomes",
          "Rodrigues",
          "Menezes",
          "Costa",
          "Ribeiro",
          "Neves",
          "Oliveira",
          "Pinto",
          "Cardoso",
          "Teixeira",
          "Guimarães",
          "Roque",
          "Moreira",
          "Pereira",
          "Mendes",
          "Neto",
          "Paquetá",
          "Martinelli",
          "Militão",
          "Guimarães",
          "Magalhães",
          "Ederson",
          "Alisson",
        ],
      },
      France: {
        firsts: [
          "Kylian",
          "Thierry",
          "Zinedine",
          "Karim",
          "Antoine",
          "Paul",
          "Hugo",
          "N'Golo",
          "Raphaël",
          "Olivier",
          "Kingsley",
          "Eduardo",
          "Aurélien",
          "William",
          "Ousmane",
          "Marcus",
          "Bradley",
          "Warren",
          "Theo",
          "Jules",
          "Dayot",
          "Ibrahima",
          "Ferland",
          "Youssouf",
          "Christopher",
          "Adrien",
          "Jonathan",
          "Benjamin",
          "Lucas",
          "Nabil",
          "Corentin",
        ],
        lasts: [
          "Mbappé",
          "Henry",
          "Zidane",
          "Benzema",
          "Griezmann",
          "Pogba",
          "Lloris",
          "Kanté",
          "Varane",
          "Giroud",
          "Coman",
          "Camavinga",
          "Tchouaméni",
          "Saliba",
          "Dembélé",
          "Thuram",
          "Barcola",
          "Zaïre-Emery",
          "Hernández",
          "Koundé",
          "Upamecano",
          "Konaté",
          "Mendy",
          "Fofana",
          "Nkunku",
          "Rabiot",
          "Clauss",
          "Pavard",
          "Hernandez",
          "Griezmann",
          "Lloris",
          "Areola",
        ],
      },
      Germany: {
        firsts: [
          "Manuel",
          "Thomas",
          "Toni",
          "Bastian",
          "Philipp",
          "Joshua",
          "Jamal",
          "Florian",
          "Kai",
          "Leroy",
          "Serge",
          "Marc-André",
          "Mats",
          "Jerome",
          "Lukas",
          "Oliver",
          "Miroslav",
          "Michael",
          "Mesut",
          "Ilkay",
          "Robert",
          "Maximilian",
          "Waldemar",
          "David",
          "Deniz",
          "Emre",
          "Nico",
          "Robin",
          "Benjamin",
          "Chris",
          "Antonio",
          "Alexander",
        ],
        lasts: [
          "Neuer",
          "Müller",
          "Kroos",
          "Schweinsteiger",
          "Lahm",
          "Kimmich",
          "Musiala",
          "Wirtz",
          "Havertz",
          "Sané",
          "Gnabry",
          "Ter Stegen",
          "Hummels",
          "Boateng",
          "Podolski",
          "Kahn",
          "Klose",
          "Ballack",
          "Özil",
          "Gündogan",
          "Andrich",
          "Mittelstädt",
          "Raum",
          "Anton",
          "Beier",
          "Undav",
          "Can",
          "Schlotterbeck",
          "Rüdiger",
          "Henrichs",
          "Koch",
          "Führich",
        ],
      },
      Italy: {
        firsts: [
          "Gianluigi",
          "Francesco",
          "Alessandro",
          "Andrea",
          "Giorgio",
          "Leonardo",
          "Marco",
          "Federico",
          "Nicolò",
          "Gianluca",
          "Ciro",
          "Lorenzo",
          "Manuel",
          "Davide",
          "Giacomo",
          "Roberto",
          "Paolo",
          "Filippo",
          "Fabio",
          "Christian",
          "Mateo",
          "Riccardo",
          "Moise",
          "Stephan",
          "Bryan",
          "Matteo",
          "Giacomo",
          "Michael",
          "Alex",
          "Destiny",
          "Samuele",
        ],
        lasts: [
          "Buffon",
          "Totti",
          "Del Piero",
          "Pirlo",
          "Chiellini",
          "Bonucci",
          "Verratti",
          "Chiesa",
          "Barella",
          "Scamacca",
          "Immobile",
          "Insigne",
          "Locatelli",
          "Frattesi",
          "Raspadori",
          "Baggio",
          "Maldini",
          "Inzaghi",
          "Cannavaro",
          "Vieri",
          "Retegui",
          "Calafiori",
          "Kean",
          "El Shaarawy",
          "Cristante",
          "Mancini",
          "Darmian",
          "Donnarumma",
          "Bastoni",
          "Dimarco",
          "Di Lorenzo",
          "Meret",
        ],
      },
      Portugal: {
        firsts: [
          "Cristiano",
          "Bernardo",
          "Bruno",
          "Diogo",
          "João",
          "Rafael",
          "Ruben",
          "Gonçalo",
          "Pedro",
          "Francisco",
          "Vitinha",
          "Nelson",
          "Nuno",
          "Otávio",
          "Danilo",
          "Luis",
          "Rui",
          "Pepe",
          "Ricardo",
          "Nani",
          "Jose",
          "Matheus",
          "Antonio",
          "Chico",
          "Pedro",
        ],
        lasts: [
          "Ronaldo",
          "Silva",
          "Fernandes",
          "Jota",
          "Felix",
          "Leão",
          "Dias",
          "Ramos",
          "Neto",
          "Conceição",
          "Vitinha",
          "Semedo",
          "Mendes",
          "Pereira",
          "Figo",
          "Costa",
          "Patrício",
          "Ferreira",
          "Quaresma",
          "Nani",
          "Sanches",
          "Nunes",
          "Silva",
          "Inácio",
          "Palhinha",
        ],
      },
      Netherlands: {
        firsts: [
          "Virgil",
          "Frenkie",
          "Memphis",
          "Cody",
          "Nathan",
          "Xavi",
          "Stefan",
          "Jeremie",
          "Matthijs",
          "Denzel",
          "Tijjani",
          "Joshua",
          "Brian",
          "Bart",
          "Wesley",
          "Arjen",
          "Robin",
          "Ruud",
          "Edgar",
          "Dennis",
          "Daley",
          "Micky",
          "Ryan",
          "Quinten",
          "Lutsharel",
          "Justin",
          "Georginio",
          "Teun",
          "Wout",
          "Steven",
          "Sven",
        ],
        lasts: [
          "van Dijk",
          "de Jong",
          "Depay",
          "Gakpo",
          "Aké",
          "Simons",
          "de Vrij",
          "Frimpong",
          "de Ligt",
          "Dumfries",
          "Reijnders",
          "Zirkzee",
          "Brobbey",
          "Verbruggen",
          "Sneijder",
          "Robben",
          "van Persie",
          "van Nistelrooy",
          "Davids",
          "Bergkamp",
          "Blind",
          "van de Ven",
          "Gravenberch",
          "Timber",
          "Geertruida",
          "Kluivert",
          "Wijnaldum",
          "Koopmeiners",
          "Weghorst",
          "Malen",
          "de Vrij",
          "Schouten",
        ],
      },
      Belgium: {
        firsts: [
          "Kevin",
          "Romelu",
          "Eden",
          "Thibaut",
          "Jeremy",
          "Leandro",
          "Amadou",
          "Youri",
          "Charles",
          "Timothy",
          "Wout",
          "Arthur",
          "Johan",
          "Orel",
          "Aster",
          "Thorgan",
          "Yannick",
          "Toby",
          "Jan",
          "Dries",
          "Koen",
          "Zeno",
          "Ameen",
          "Maxim",
        ],
        lasts: [
          "De Bruyne",
          "Lukaku",
          "Hazard",
          "Courtois",
          "Doku",
          "Trossard",
          "Onana",
          "Tielemans",
          "De Ketelaere",
          "Castagne",
          "Faes",
          "Theate",
          "Bakayoko",
          "Mangala",
          "Vranckx",
          "Hazard",
          "Carrasco",
          "Alderweireld",
          "Vertonghen",
          "Mertens",
          "Casteels",
          "Debast",
          "Al-Dakhil",
          "De Cuyper",
        ],
      },
      Norway: {
        firsts: [
          "Erling",
          "Martin",
          "Alexander",
          "Kristoffer",
          "Julian",
          "Sander",
          "Oscar",
          "Antonio",
          "Hugo",
          "Jørgen",
          "Morten",
          "Ola",
          "Patrick",
          "Marcus",
          "Leo",
          "Andreas",
        ],
        lasts: [
          "Haaland",
          "Ødegaard",
          "Sørloth",
          "Ajer",
          "Ryerson",
          "Berge",
          "Bobb",
          "Nusa",
          "Vetlesen",
          "Strand Larsen",
          "Thorsby",
          "Solbakken",
          "Berg",
          "Pedersen",
          "Østigård",
          "Hanche-Olsen",
        ],
      },
      Sweden: {
        firsts: [
          "Zlatan",
          "Alexander",
          "Dejan",
          "Emil",
          "Victor",
          "Viktor",
          "Robin",
          "Ludwig",
          "Ken",
          "Jens",
          "Jesper",
          "Anthony",
          "Hugo",
          "Gustaf",
          "Samuel",
          "Carl",
        ],
        lasts: [
          "Ibrahimović",
          "Isak",
          "Kulusevski",
          "Forsberg",
          "Lindelöf",
          "Gyökeres",
          "Olsen",
          "Augustinsson",
          "Sema",
          "Cajuste",
          "Karlström",
          "Elanga",
          "Larsson",
          "Nilsson",
          "Dahl",
          "Starfelt",
        ],
      },
      Croatia: {
        firsts: [
          "Luka",
          "Mateo",
          "Ivan",
          "Marcelo",
          "Joško",
          "Andrej",
          "Mario",
          "Domagoj",
          "Nikola",
          "Lovro",
          "Borna",
          "Martin",
          "Josip",
          "Dominik",
          "Duje",
          "Bruno",
        ],
        lasts: [
          "Modrić",
          "Kovačić",
          "Perišić",
          "Brozović",
          "Gvardiol",
          "Kramarić",
          "Pašalić",
          "Vida",
          "Vlašić",
          "Majer",
          "Sosa",
          "Baturina",
          "Šutalo",
          "Livaković",
          "Ćaleta-Car",
          "Petković",
        ],
      },
    };

  const CONTINENT_FALLBACKS: Record<
    string,
    { firsts: string[]; lasts: string[] }
  > = {
    Europe: {
      firsts: [
        "Luka",
        "Mateo",
        "Robert",
        "Piotr",
        "Krasimir",
        "Hristo",
        "Andriy",
        "Oleksandr",
        "Granit",
        "Xherdan",
        "Yann",
        "Zlatan",
        "Henrik",
        "Emil",
        "Christian",
        "Rasmus",
        "Alexander",
        "Erling",
        "Martin",
        "Dominik",
      ],
      lasts: [
        "Modrić",
        "Kovačić",
        "Lewandowski",
        "Zieliński",
        "Balakov",
        "Stoichkov",
        "Shevchenko",
        "Zinchenko",
        "Xhaka",
        "Shaqiri",
        "Sommer",
        "Ibrahimović",
        "Larsson",
        "Forsberg",
        "Eriksen",
        "Højlund",
        "Isak",
        "Haaland",
        "Ødegaard",
        "Szoboszlai",
      ],
    },
    "South America": {
      firsts: [
        "Luis",
        "Federico",
        "Darwin",
        "James",
        "Luis",
        "Duvan",
        "Alexis",
        "Arturo",
        "Moisés",
        "Pervis",
        "Gianluca",
        "Paolo",
        "Salomón",
        "Tomás",
        "Marcelo",
      ],
      lasts: [
        "Suárez",
        "Valverde",
        "Núñez",
        "Rodríguez",
        "Díaz",
        "Zapata",
        "Sánchez",
        "Vidal",
        "Caicedo",
        "Estupiñán",
        "Lapadula",
        "Guerrero",
        "Rondón",
        "Rincón",
        "Moreno",
      ],
    },
    "North America": {
      firsts: [
        "Christian",
        "Weston",
        "Tyler",
        "Sergiño",
        "Alphonso",
        "Jonathan",
        "Cyle",
        "Santiago",
        "Hirving",
        "Raúl",
        "Guillermo",
        "Leon",
        "Michail",
        "Bobby",
      ],
      lasts: [
        "Pulisic",
        "McKennie",
        "Adams",
        "Dest",
        "Davies",
        "David",
        "Larin",
        "Giménez",
        "Lozano",
        "Jiménez",
        "Ochoa",
        "Bailey",
        "Antonio",
        "Decordova-Reid",
      ],
    },
    Africa: {
      firsts: [
        "Sadio",
        "Kalidou",
        "Nicolas",
        "Achraf",
        "Yassine",
        "Hakim",
        "Sebastien",
        "Franck",
        "Wilfried",
        "Vincent",
        "Karl",
        "Mohamed",
        "Omar",
        "Riyad",
        "Said",
        "Thomas",
        "Mohammed",
        "Victor",
        "Ademola",
        "Alex",
      ],
      lasts: [
        "Mané",
        "Koulibaly",
        "Jackson",
        "Hakimi",
        "Bounou",
        "Ziyech",
        "Haller",
        "Kessié",
        "Zaha",
        "Aboubakar",
        "Toko Ekambi",
        "Salah",
        "Marmoush",
        "Mahrez",
        "Benrahma",
        "Partey",
        "Kudus",
        "Osimhen",
        "Lookman",
        "Iwobi",
      ],
    },
    "Asia & Oceania": {
      firsts: [
        "Kaoru",
        "Takefusa",
        "Wataru",
        "Son",
        "Hwang",
        "Kim",
        "Harry",
        "Mathew",
        "Jackson",
        "Salem",
        "Firas",
        "Ali",
        "Mehdi",
        "Sardar",
        "Chris",
        "Wu",
        "Sunil",
      ],
      lasts: [
        "Mitoma",
        "Kubo",
        "Endo",
        "Heung-min",
        "Hee-chan",
        "Min-jae",
        "Souttar",
        "Ryan",
        "Irvine",
        "Al-Dawsari",
        "Al-Buraikan",
        "Al-Bulaihi",
        "Taremi",
        "Azmoun",
        "Wood",
        "Lei",
        "Chhetri",
      ],
    },
  };

  const continents: Record<string, string[]> = {
    Europe: [
      "France",
      "Germany",
      "Spain",
      "Italy",
      "England",
      "Portugal",
      "Netherlands",
      "Belgium",
      "Croatia",
      "Wales",
      "Sweden",
      "Denmark",
      "Norway",
      "Poland",
      "Bulgaria",
      "Romania",
      "Ireland",
      "Ukraine",
      "Switzerland",
      "Austria",
      "Scotland",
      "Northern Ireland",
      "Greece",
      "Turkey",
      "Serbia",
      "Hungary",
      "Slovakia",
      "Slovenia",
    ],
    "South America": [
      "Argentina",
      "Brazil",
      "Uruguay",
      "Colombia",
      "Chile",
      "Ecuador",
      "Peru",
      "Venezuela",
      "Bolivia",
      "Paraguay",
    ],
    "North America": [
      "USA",
      "Mexico",
      "Jamaica",
      "El Salvador",
      "Costa Rica",
      "Panama",
      "Honduras",
      "Canada",
    ],
    Africa: [
      "Senegal",
      "Morocco",
      "Ivory Coast",
      "Cameroon",
      "Egypt",
      "Algeria",
      "Liberia",
      "Ghana",
      "Nigeria",
      "Mali",
      "Guinea",
      "South Africa",
      "Tunisia",
    ],
    "Asia & Oceania": [
      "Japan",
      "South Korea",
      "Australia",
      "Saudi Arabia",
      "Iran",
      "New Zealand",
      "China",
      "India",
    ],
  };

  Object.keys(continents).forEach((k) => continents[k].sort());

  const handleRandomize = () => {
    const continentKeys = Object.keys(continents);
    const randomCont =
      continentKeys[Math.floor(Math.random() * continentKeys.length)];
    const nationsInCont = continents[randomCont];
    const randomNation =
      nationsInCont[Math.floor(Math.random() * nationsInCont.length)];
    setNation(randomNation);

    let firsts: string[] = [];
    let lasts: string[] = [];

    if (NATION_CULTURES[randomNation]) {
      firsts = NATION_CULTURES[randomNation].firsts;
      lasts = NATION_CULTURES[randomNation].lasts;
    } else if (CONTINENT_FALLBACKS[randomCont]) {
      firsts = CONTINENT_FALLBACKS[randomCont].firsts;
      lasts = CONTINENT_FALLBACKS[randomCont].lasts;
    } else {
      firsts = [
        "Alex", "Leo", "Cristiano", "Kylian", "Erling", "Jude", "Vinicius", "Kevin", "Luka", "Pedri",
        "Marcus", "Phil", "Bukayo", "Jamal", "Florian", "Bruno", "Bernardo", "Ruben", "Joao", "Enzo",
        "Darwin", "Gavi", "Rodri", "Thibaut", "Alisson", "Ederson", "Virgil", "Trent", "Andrew", "Reece",
        "Mason", "Declan", "Harry", "Son", "Mohamed", "Sadio", "Robert", "Karim", "Neymar", "Antoine",
        "Ousmane", "Aurelien", "Eduardo", "Dayot", "Ibrahima", "Jules", "Theo", "Lucas", "Benjamin", "Federico"
      ];
      lasts = [
        "Hunter", "Silva", "Martinez", "Odegaard", "Rashford", "Foden", "Saka", "Musiala", "Wirtz", "Bellingham",
        "Haaland", "Mbappe", "Messi", "Ronaldo", "Fernandes", "Dias", "Cancelo", "Felix", "Nunez", "Alvarez",
        "Perez", "Garcia", "Rodriguez", "Gomez", "Fernandez", "Lopez", "Diaz", "Torres", "Ruiz", "Hernandez",
        "De Bruyne", "Courtois", "Van Dijk", "Alexander-Arnold", "Robertson", "James", "Mount", "Rice", "Kane",
        "Heung-min", "Salah", "Mane", "Lewandowski", "Benzema", "Griezmann", "Dembele", "Tchouameni", "Camavinga",
        "Upamecano", "Konate", "Kounde", "Hernandez", "Pavard", "Valverde", "Vinicius Jr", "Rodrygo", "Militao"
      ];
    }

    const randomName = `${firsts[Math.floor(Math.random() * firsts.length)]} ${lasts[Math.floor(Math.random() * lasts.length)]}`;
    setName(randomName);

    const positions = [
      "ST",
      "LW",
      "RW",
      "CAM",
      "CM",
      "CDM",
      "LB",
      "RB",
      "CB",
      "GK",
    ];
    const chosenPos = positions[Math.floor(Math.random() * positions.length)];
    setPosition(chosenPos);

    const h = Math.floor(Math.random() * (195 - 165 + 1)) + 165;
    setHeight(h);

    const shapes = ["Lean", "Average", "Stocky"] as const;
    const shape = shapes[Math.floor(Math.random() * shapes.length)];
    setBodyShape(shape);

    let minW = h - 110;
    let maxW = h - 90;
    if (shape === "Lean") {
      minW = h - 115;
      maxW = h - 100;
    } else if (shape === "Stocky") {
      minW = h - 100;
      maxW = h - 85;
    }
    const w = Math.floor(Math.random() * (maxW - minW + 1)) + minW;
    setWeight(w);

    const feet = ["Left", "Right", "Both"] as const;
    // Make 'Both' rarer
    const f = Math.random();
    if (f < 0.15) setPreferredFoot("Both");
    else if (f < 0.4) setPreferredFoot("Left");
    else setPreferredFoot("Right");

    const setupGoals = getSetupObjectives("all");
    const posGoals = setupGoals.filter((g) =>
      isPositionRecommendedForObjective(g, chosenPos),
    );
    const goalPool =
      posGoals.length > 0 && Math.random() < 0.5 ? posGoals : setupGoals;
    setObjective(
      goalPool[Math.floor(Math.random() * goalPool.length)]?.id || "Win World Cup",
    );

    // Create completely randomized premium player avatar
    const skins = [
      "fair",
      "pale",
      "tanned",
      "olive",
      "light-brown",
      "golden",
      "bronzed",
      "dark-brown",
      "black",
      "espresso",
      
    ];
    const hairStyles = [
      "none",
      "short-crop",
      "buzzcut",
      "messy-fringe",
      "pompadour",
      "undercut",
      "afro",
      "long-locks",
      "dreadlocks",
      "topknot",
      "braids",
      "curly-fade",
      "slicked-back",
      "mullet",
      "mohawk",
      "spiky",
      "surfer-shag",
      "top-bun",
    ];
    const hairColors = [
      "brown",
      "black",
      "blonde",
      "golden-blonde",
      "red",
      "gray",
      "white",
      "platinum",
      
    ];
    const brows = [
      "normal",
      "thick",
      "thin",
      "determined",
      "angry",
      "notched",
      "monobrow",
    ];
    const eyesList = [
      "normal",
      "serious",
      "happy",
      "determined",
      "focused",
      "wink",
      "star-eyes",
      "glowing-blue",
    ];
    const beardList = [
      "none",
      "stubble",
      "beard",
      "mustache",
      "goatee",
      "heavy-beard",
      "handlebar",
      "mutton-chops",
      "horseshoe",
    ];
    const mouthList = [
      "smile",
      "neutral",
      "determined",
      "grin",
      "smirk",
      "chewing-gum",
      "shouting",
      "tongue-out",
    ];
    const subtleGear = [
      "headband",
      "retro-headband",
      "ear-studs",
      "double-ear-studs",
      "bandage",
      "eye-tape",
      "neck-warmer",
      "classic-glasses",
      "gold-chain",
    ];
    const pickedAccessory =
      Math.random() < 0.82
        ? "none"
        : subtleGear[Math.floor(Math.random() * subtleGear.length)];
    const bodyList = ["slim", "lean", "athletic", "broad", "stocky", "muscular", "titan"] as const;
    const shoulderList = ["narrow", "standard", "wide", "broad"] as const;
    const neckList = ["slender", "balanced", "thick", "power"] as const;
    const chestList = ["compact", "athletic", "broad", "heavy"] as const;
    const faceList = ["oval", "chiseled", "athletic-taper", "square", "rugged", "diamond", "heart", "broad", "narrow", "round"] as const;
    const jawList = ["soft", "natural", "defined", "razor"] as const;
    const cheekList = ["soft", "balanced", "high", "sculpted"] as const;
    const browThickList = ["light", "natural", "bold", "heavy"] as const;
    const lipFullList = ["thin", "balanced", "full"] as const;

    setAvatar({
      skin: skins[Math.floor(Math.random() * skins.length)] as any,
      faceShape: faceList[Math.floor(Math.random() * faceList.length)] as any,
      bodyShape: bodyList[Math.floor(Math.random() * bodyList.length)] as any,
      shoulderWidth: shoulderList[Math.floor(Math.random() * shoulderList.length)] as any,
      neckBuild: neckList[Math.floor(Math.random() * neckList.length)] as any,
      chestBuild: chestList[Math.floor(Math.random() * chestList.length)] as any,
      jawDefinition: jawList[Math.floor(Math.random() * jawList.length)] as any,
      cheekStructure: cheekList[Math.floor(Math.random() * cheekList.length)] as any,
      browThickness: browThickList[Math.floor(Math.random() * browThickList.length)] as any,
      lipFullness: lipFullList[Math.floor(Math.random() * lipFullList.length)] as any,
      hairStyle: hairStyles[
        Math.floor(Math.random() * hairStyles.length)
      ] as any,
      hairColor: hairColors[
        Math.floor(Math.random() * hairColors.length)
      ] as any,
      eyebrows: brows[Math.floor(Math.random() * brows.length)] as any,
      eyes: eyesList[Math.floor(Math.random() * eyesList.length)] as any,
      facialHair: beardList[
        Math.floor(Math.random() * beardList.length)
      ] as any,
      mouth: mouthList[Math.floor(Math.random() * mouthList.length)] as any,
      accessory: pickedAccessory as any,
    });
  };

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    // Pick random story origin automatically since choice is removed from UI
    const guides = [
      "Diminishing Returns",
      "Position Fit & Balance",
      "Era Bonuses",
      "Chemistry & Synergies",
      "Hidden Traits",
    ];
    const randomGuide = guides[Math.floor(Math.random() * guides.length)];
    const randomBackstory = ["Wonderkid", "Hard Worker", "Late Bloomer", "Journeyman Prospect"][Math.floor(Math.random() * 4)];

    if (setupMode === "DRAFT") {
      onStart(
        name,
        nation,
        position,
        objective,
        randomGuide,
        archetype,
        height,
        weight,
        bodyShape,
        personality,
        preferredFoot,
        startYear,
        avatar,
        playerNumber,
        nickname,
        secondNation,
      );
    } else if (setupMode === "JOURNEY" && onQuickJourney) {
      onQuickJourney(
        name,
        nation,
        position,
        objective,
        randomGuide,
        archetype,
        height,
        weight,
        bodyShape,
        personality as any,
        preferredFoot as any,
        startYear,
        avatar,
        playerNumber,
        nickname,
        secondNation,
        origin,
        randomBackstory, lifestyleEnabled
      );
    }
  };

  const totalTrophies =
    hallOfFame?.reduce(
      (acc, p) =>
        acc +
        (p.careerStats?.leagueTitles || 0) +
        (p.careerStats?.championsLeagues || 0) +
        (p.careerStats?.continentalCups || 0) +
        ((p.careerStats as any)?.domesticCups || 0) +
        ((p.careerStats as any)?.internationalTrophies || 0),
      0,
    ) || 0;
  const totalBallonDors =
    hallOfFame?.reduce((acc, p) => acc + (p.careerStats?.ballonDors || 0), 0) ||
    0;
  const totalGoals =
    hallOfFame?.reduce((acc, p) => acc + (p.careerStats?.totalGoals || 0), 0) ||
    0;
  const totalWorldCups =
    hallOfFame?.reduce((acc, p) => acc + (p.careerStats?.worldCups || 0), 0) ||
    0;

  const hofTop3 = [...(hallOfFame || [])]
    .sort((a, b) => (b.goatScore || 0) - (a.goatScore || 0))
    .slice(0, 3);
  const displayTop3 =
    hofTop3.length > 0
      ? hofTop3.map((p, idx) => ({
          rank: idx + 1,
          name: p.name,
          score: (p.goatScore || 0).toLocaleString(),
          rankColor:
            idx === 0
              ? "bg-yellow-500 text-slate-900"
              : idx === 1
                ? "bg-slate-300 text-slate-900"
                : "bg-amber-700 text-[var(--text-primary)]",
        }))
      : [
          {
            rank: 1,
            name: "Lionel Messi (ARG)",
            score: "99,850",
            rankColor: "bg-yellow-500 text-slate-900",
          },
          {
            rank: 2,
            name: name ? `${name} (YOU)` : "Amine (YOU)",
            score: "96,420",
            rankColor: "bg-slate-300 text-slate-900",
          },
          {
            rank: 3,
            name: "Cristiano Ronaldo (POR)",
            score: "95,910",
            rankColor: "bg-amber-700 text-[var(--text-primary)]",
          },
        ];

  return (
    <div className="flex-1 flex flex-col w-full h-full text-[var(--text-secondary)] font-sans relative overflow-visible bg-transparent">
      {/* Dynamic Background */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-indigo-500/10 via-transparent to-transparent opacity-80"></div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_var(--tw-gradient-stops))] from-indigo-500/10 via-transparent to-transparent opacity-80"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_right,_var(--tw-gradient-stops))] from-indigo-500/10 via-transparent to-transparent opacity-80"></div>
      </div>

      {/* Top Bar */}
      <header className="flex flex-col sm:flex-row justify-between items-center gap-2 sm:gap-0 py-1.5 sm:py-2 px-0.5 sm:px-1 z-20 shrink-0 border-b border-transparent relative">
        {/* Mobile Header (2-tier responsive layout — zero horizontal clipping) */}
        <div className="w-full sm:hidden flex flex-col gap-2.5">
          {/* Row 1: Menu + Logo + Settings & Profile */}
          <div className="w-full flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setShowSidebar(true)}
              className="fl-btn-icon w-10 h-10 text-[var(--text-primary)]"
              title="Open Legacy Toolkit"
              aria-label="Open Legacy Toolkit"
            >
              <ToolkitCrestIcon className="w-[18px] h-[18px]" />
            </button>

            <div className="flex-1 flex justify-center items-center min-w-0 px-1">
              <FootballLegacyLogo className="w-40 max-w-full h-auto drop-shadow-sm" />
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={onSettings}
                title="Settings"
                aria-label="Settings"
                className="fl-btn-icon w-10 h-10"
              >
                <SettingsDialIcon className="w-[18px] h-[18px]" />
              </button>
              <button
                type="button"
                onClick={() => setShowProfileModal(true)}
                title="Edit Profile"
                aria-label="Edit Profile"
                className="fl-btn-icon w-10 h-10"
              >
                <ProfileCrestIcon className="w-[18px] h-[18px]" />
              </button>
            </div>
          </div>

          {/* Row 2: 6 Quick Action Buttons in an evenly-spaced 6-column grid */}
          <div className="grid grid-cols-6 gap-1.5 w-full">
            <button
              type="button"
              onClick={() => setShowThemeSwitcher(true)}
              title="Change Visual Theme"
              className="fl-mobile-tile"
            >
              <ThemePaletteIcon className="w-4 h-4" />
              <span className="text-[9px] font-bold tracking-tight leading-none text-[var(--text-secondary)]">Themes</span>
            </button>
            <button
              type="button"
              onClick={onGuide}
              title="How to Play"
              className="fl-mobile-tile"
            >
              <GuideCompassIcon className="w-4 h-4" />
              <span className="text-[9px] font-bold tracking-tight leading-none text-[var(--text-secondary)]">Guide</span>
            </button>
            <button
              type="button"
              onClick={() => setShowHallOfFameModal(true)}
              title="World Football Museum"
              className="fl-mobile-tile"
            >
              <ArchiveTrophyIcon className="w-4 h-4" />
              <span className="text-[9px] font-bold tracking-tight leading-none text-[var(--text-secondary)]">Museum</span>
            </button>
            <button
              type="button"
              onClick={onFrivolities}
              title="Football Frivolities & Quirks"
              className="fl-mobile-tile"
            >
              <QuirksWhistleIcon className="w-4 h-4" />
              <span className="text-[9px] font-bold tracking-tight leading-none text-[var(--text-secondary)]">Quirks</span>
            </button>
            <button
              type="button"
              onClick={() => setShowAchievementsModal(true)}
              title="Achievements"
              className="fl-mobile-tile"
            >
              <AwardsMedalIcon className="w-4 h-4" />
              <span className="text-[9px] font-bold tracking-tight leading-none text-[var(--text-secondary)]">Awards</span>
            </button>
            <button
              type="button"
              onClick={() => setShowCreditsModal(true)}
              title="Credits & Sources"
              className="fl-mobile-tile"
            >
              <CreditsScrollIcon className="w-4 h-4" />
              <span className="text-[9px] font-bold tracking-tight leading-none text-[var(--text-secondary)]">Credits</span>
            </button>
          </div>
        </div>

        {/* Desktop Left Zone: Sculptural Command Dock for Toolkit & Themes */}
        <div className="hidden sm:flex flex-1 justify-start items-center gap-2 order-1 min-w-0">
          <div className="fl-dock">
            <button
              type="button"
              onClick={() => setShowSidebar(true)}
              className="fl-dock-btn"
              title="Open Legacy Toolkit"
            >
              <span className="fl-icon-chip">
                <ToolkitCrestIcon className="w-[15px] h-[15px]" />
              </span>
              <span className="hidden lg:inline">Toolkit</span>
            </button>
            <span className="fl-dock-divider" aria-hidden="true" />
            <button
              type="button"
              onClick={() => setShowThemeSwitcher(true)}
              title="Switch Visual Theme"
              className="fl-dock-btn"
            >
              <span className="fl-icon-chip">
                <ThemePaletteIcon className="w-[15px] h-[15px]" />
              </span>
              <span className="hidden xl:inline">Themes</span>
            </button>
          </div>
        </div>

        {/* Desktop Center Zone: Brand Logo */}
        <div className="hidden sm:flex justify-center items-center order-2 px-4 shrink-0">
          <FootballLegacyLogo className="w-52 lg:w-56 h-auto drop-shadow-lg" />
        </div>

        {/* Desktop Right Zone: Grouped Reference Dock + Account Icon Pair */}
        <div className="hidden sm:flex flex-1 justify-end items-center gap-2.5 order-3 min-w-0">
          <div className="fl-dock">
            <button
              type="button"
              onClick={() => setShowFeaturesModal(true)}
              title="Gameplay Systems & Almanac"
              className="fl-dock-btn"
            >
              <span className="fl-icon-chip">
                <SystemsCodexIcon className="w-[15px] h-[15px]" />
              </span>
              <span className="hidden md:inline">Systems</span>
            </button>
            <span className="fl-dock-divider" aria-hidden="true" />
            <button
              type="button"
              onClick={onGuide}
              title="How to Play & Field Guide"
              className="fl-dock-btn"
            >
              <span className="fl-icon-chip">
                <GuideCompassIcon className="w-[15px] h-[15px]" />
              </span>
              <span className="hidden md:inline">Guide</span>
            </button>
            <span className="fl-dock-divider" aria-hidden="true" />
            <ArchiveDropdownMenu
              onOpenHallOfFame={() => setShowHallOfFameModal(true)}
              onOpenFrivolities={onFrivolities}
              onOpenAchievements={() => setShowAchievementsModal(true)}
              onOpenSimTester={() => setShowSeasonSimTester(true)}
              onOpenPressKit={() => setShowPressKitModal(true)}
              onOpenCredits={() => setShowCreditsModal(true)}
            />
          </div>

          <div aria-hidden="true" className="h-5 w-px bg-[var(--border-color)]/80 shrink-0" />

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onSettings}
              title="Settings"
              aria-label="Settings"
              className="fl-btn-icon"
            >
              <SettingsDialIcon className="w-[18px] h-[18px]" />
            </button>
            <button
              type="button"
              onClick={() => setShowProfileModal(true)}
              title="Edit Profile"
              aria-label="Edit Profile"
              className="fl-btn-icon"
            >
              <ProfileCrestIcon className="w-[18px] h-[18px]" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 px-0.5 sm:px-1 pt-1 pb-6 relative min-h-0">
        {/* Welcome Hero Area */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="w-full mb-6 flex flex-col md:flex-row paper-bg border border-[var(--border-color)] rounded-2xl overflow-hidden shadow-lg relative group"
        >
          {/* Background Layers */}
          <div className="absolute inset-0 paper-bg opacity-85 pointer-events-none z-0"></div>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-indigo-500/10 via-transparent to-transparent pointer-events-none z-0"></div>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,_var(--tw-gradient-stops))] from-amber-500/5 via-transparent to-transparent pointer-events-none z-0"></div>
          
          {/* Left Column - Content */}
          <div className="flex-1 p-5 sm:p-8 md:p-9 flex flex-col justify-center border-b md:border-b-0 md:border-r border-[var(--border-color)] relative z-10">
            <motion.h2 
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1, duration: 0.35 }}
              className="text-[11px] sm:text-xs font-mono font-bold uppercase text-[var(--theme-accent)] tracking-[0.22em] mb-1.5"
            >
              {new Date().getHours() < 12
                ? "Good Morning,"
                : new Date().getHours() < 18
                  ? "Good Afternoon,"
                  : "Good Evening,"}
            </motion.h2>
            <motion.h1 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="text-3xl sm:text-5xl lg:text-7xl font-black text-[var(--text-primary)] font-display tracking-wide uppercase tracking-tight leading-none mb-3 sm:mb-4 break-words"
            >
              {name || "AMINE"}
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4, duration: 0.5 }}
              className="text-xs sm:text-sm text-[var(--text-muted)] mb-5 sm:mb-10 max-w-sm"
            >
              Build the greatest football story ever told.
            </motion.p>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.6 }}
              className="mt-auto"
            >
              <h3 className="text-[11px] font-black uppercase text-purple-500 tracking-[0.2em] mb-3 relative flex items-center gap-2">
                CURRENT GOAL
              </h3>
            {(() => {
              const hofGoal = evaluateHallOfFameObjective(objective, hallOfFame);
              return (
                <>
                  <div className="flex items-center gap-3 mb-2">
                    {renderObjectiveIcon(
                      hofGoal.def.iconKey,
                      "w-6 h-6 text-amber-500 shrink-0",
                    )}
                    <span className="font-display tracking-wide uppercase font-bold text-[var(--text-primary)] text-xl sm:text-2xl truncate">
                      {hofGoal.def.label}
                    </span>
                  </div>
                  <div className="text-xs font-mono text-[var(--text-muted)] mb-5">
                    {hofGoal.def.targetLabel} · {hofGoal.def.difficulty}
                  </div>

                  <h4 className="text-[11px] font-black uppercase text-[var(--text-muted)] tracking-[0.1em] mb-2">
                    PROGRESS
                  </h4>

                  <div className="flex items-center gap-4 mb-3">
                    <div className="h-2.5 flex-1 paper-darker rounded-sm overflow-hidden">
                      <div
                        className="h-full bg-purple-600 rounded-sm shadow-[0_0_15px_#9333ea] transition-all duration-300"
                        style={{ width: `${hofGoal.progressPercent}%` }}
                      />
                    </div>
                    <span className="text-[var(--text-primary)] font-mono font-bold tracking-wider text-sm min-w-[44px] text-right tabular-nums">
                      {hofGoal.progressPercent}%
                    </span>
                  </div>

                  <div className="text-xs text-[var(--text-muted)] uppercase tracking-widest mb-6 font-mono tabular-nums">
                    {hofGoal.statusLabel} · {hofGoal.progressText}
                  </div>
                </>
              );
            })()}

              {/* Theme Color Selector seamlessly placed under progress */}
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3.5 p-2 px-3 rounded-lg border border-[var(--border-color)] w-max max-w-full shadow-lg paper-bg">
                {[
                  {
                    id: "blue",
                    color: "bg-blue-500",
                    ring: "ring-blue-500",
                  },
                  {
                    id: "crimson",
                    color: "bg-red-500",
                    ring: "ring-red-500",
                  },
                  {
                    id: "obsidian",
                    color: "bg-slate-600",
                    ring: "ring-slate-500",
                  },
                  {
                    id: "emerald",
                    color: "bg-emerald-500",
                    ring: "ring-emerald-500",
                  },
                  {
                    id: "gold",
                    color: "bg-amber-400",
                    ring: "ring-amber-400",
                  },
                  {
                    id: "white",
                    color: "bg-slate-100",
                    ring: "ring-slate-400",
                  },
                  {
                    id: "violet",
                    color: "bg-purple-600",
                    ring: "ring-purple-500",
                  },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setJerseyTheme(t.id as any)}
                    title={`${t.id.charAt(0).toUpperCase() + t.id.slice(1)} Kit`}
                    className={`w-7 h-7 rounded-md border border-black/20 ${t.color} ${
                      jerseyTheme === t.id
                        ? `ring-2 ring-offset-2 ring-offset-[var(--bg-primary)] ${t.ring} scale-110 shadow-sm`
                        : "opacity-75 hover:opacity-100 hover:scale-105"
                    } transition-all duration-200 cursor-pointer`}
                  />
                ))}
              </div>
            </motion.div>
          </div>

          {/* Right Column - Jersey Viewer */}
          <div className="flex-1 relative bg-[var(--bg-tertiary)] min-h-[230px] sm:min-h-[340px] md:min-h-[400px] flex items-center justify-center overflow-hidden">
            {/* Top light effect simulating a closet/locker light */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-[1px] bg-[var(--theme-accent)] shadow-[0_0_80px_35px_rgba(255,255,255,0.12)] z-0" />

            {/* Subtle gradient fade at bottom */}
            <div className="absolute bottom-0 left-0 w-full h-1/4 bg-gradient-to-t from-[var(--bg-secondary)]/80 to-transparent z-10 pointer-events-none" />

            <div className="w-[210px] h-[240px] sm:w-[280px] sm:h-[340px] md:w-[320px] md:h-[400px] scale-95 sm:scale-100 flex items-center justify-center relative translate-y-2 sm:translate-y-4">
              <svg
                viewBox="0 0 120 120"
                className="w-full h-full drop-shadow-[0_25px_35px_rgba(0,0,0,0.8)] z-10"
              >
                <defs>
                  <linearGradient
                    id="jerseyGrad"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="100%"
                  >
                    <stop
                      offset="0%"
                      stopColor={
                        jerseyTheme === "crimson"
                          ? "#b91c1c"
                          : jerseyTheme === "obsidian"
                            ? "#1e293b"
                            : jerseyTheme === "emerald"
                              ? "#047857"
                              : jerseyTheme === "gold"
                                ? "#b45309"
                                : jerseyTheme === "white"
                                  ? "#e2e8f0"
                                  : jerseyTheme === "violet"
                                    ? "#6d28d9"
                                    : "#1d4ed8"
                      }
                    />
                    <stop
                      offset="50%"
                      stopColor={
                        jerseyTheme === "crimson"
                          ? "#ef4444"
                          : jerseyTheme === "obsidian"
                            ? "#334155"
                            : jerseyTheme === "emerald"
                              ? "#10b981"
                              : jerseyTheme === "gold"
                                ? "#f59e0b"
                                : jerseyTheme === "white"
                                  ? "#ffffff"
                                  : jerseyTheme === "violet"
                                    ? "#8b5cf6"
                                    : "#3b82f6"
                      }
                    />
                    <stop
                      offset="100%"
                      stopColor={
                        jerseyTheme === "crimson"
                          ? "#7f1d1d"
                          : jerseyTheme === "obsidian"
                            ? "#0f172a"
                            : jerseyTheme === "emerald"
                              ? "#064e3b"
                              : jerseyTheme === "gold"
                                ? "#78350f"
                                : jerseyTheme === "white"
                                  ? "#cbd5e1"
                                  : jerseyTheme === "violet"
                                    ? "#4c1d95"
                                    : "#1e3a8a"
                      }
                    />
                  </linearGradient>
                  <path
                    id="backCurvePath"
                    d="M 30,48 Q 60,39 90,48"
                    fill="transparent"
                  />
                </defs>

                {/* Metal Hanger */}
                <path
                  d="M48,16 C48,9 72,9 72,16"
                  fill="none"
                  stroke="#64748b"
                  strokeWidth="1.5"
                />
                <path
                  d="M60,9 C55,6 65,3 60,0.5"
                  fill="none"
                  stroke="#475569"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />

                {/* Jersey Main Body */}
                <path
                  d="M30,26 L12,40 L18,52 L34,44 L34,106 L86,106 L86,44 L102,52 L108,40 L90,26 C90,26 80,32 60,32 C40,32 30,26 30,26 Z"
                  fill="url(#jerseyGrad)"
                  stroke="rgba(255,255,255,0.15)"
                  strokeWidth="0.5"
                />

                {/* Sleeve Cuffs */}
                <path
                  d="M12,40 L18,52"
                  stroke="#fbbf24"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <path
                  d="M102,52 L108,40"
                  stroke="#fbbf24"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />

                {/* Inner Stripes */}
                <path
                  d="M42,42 L42,106 M51,34 L51,106 M69,34 L69,106 M78,42 L78,106"
                  stroke="rgba(0,0,0,0.15)"
                  strokeWidth="0.8"
                />

                {/* Back Collar Tab */}
                <path d="M50,26 C50,30 70,30 70,26 Z" fill="#0f172a" />
                <rect
                  x="56"
                  y="27"
                  width="8"
                  height="1.5"
                  fill="#fbbf24"
                  rx="0.5"
                  opacity="0.9"
                />

                {/* Name */}
                <text
                  className="font-display tracking-wide uppercase font-black uppercase tracking-[0.15em] text-[#fbbf24]"
                  fontSize="4.5"
                  fill="#fbbf24"
                  textAnchor="middle"
                >
                  <textPath href="#backCurvePath" startOffset="50%">
                    {name || "AMINE"}
                  </textPath>
                </text>

                {/* Number */}
                <text
                  x="60"
                  y="88"
                  textAnchor="middle"
                  fill="#ffffff"
                  className="font-display tracking-wide uppercase font-black drop-shadow-md"
                  fontSize="38"
                  letterSpacing="-1.5px"
                >
                  {playerNumber || "10"}
                </text>
              </svg>
            </div>
          </div>
        </motion.div>

        {/* Resume Active Career & Save Slots */}
        {(() => {
          const hasActiveJourney = Boolean(
            getGameStorage().getItem("legacy_journey_active_player") && onResumeJourney,
          );
          const activePlayerName =
            getGameStorage().getItem("legacy_journey_player_name") || name || "Active Career";
          const saveSlotCount = getAllSaveSlots().length;

          return (
            <div
              data-tour="menu-saves-tools"
              className={`grid grid-cols-1 ${hasActiveJourney ? "md:grid-cols-2" : ""} gap-3.5 mb-8`}
            >
              {hasActiveJourney && onResumeJourney && (
                <button
                  type="button"
                  data-tour="menu-continue-btn"
                  onClick={() => {
                    playSound("contract_sign");
                    onResumeJourney();
                  }}
                  className="w-full min-h-[84px] relative overflow-hidden group rounded-2xl p-5 flex items-center justify-between text-left transition-all bg-gradient-to-r from-slate-900 via-slate-900 to-emerald-950 border border-emerald-500/40 hover:border-emerald-400 shadow-md hover:-translate-y-0.5 cursor-pointer"
                >
                  <img
                    src={MODE_ARTWORK.career_journey}
                    alt=""
                    loading="eager"
                    decoding="async"
                    fetchPriority="high"
                    className="absolute right-0 top-0 w-3/5 h-full object-cover object-center opacity-35 group-hover:opacity-50 group-hover:scale-105 transition-all duration-500 pointer-events-none"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/90 to-slate-950/25 pointer-events-none" />

                  <div className="flex items-center gap-4 relative z-10 min-w-0 flex-1">
                    <div className="w-12 h-12 rounded-xl bg-emerald-500 text-slate-950 flex items-center justify-center shrink-0 shadow-md group-hover:scale-105 transition-transform">
                      <Play className="w-6 h-6 fill-current ml-0.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] font-mono font-bold uppercase tracking-[0.18em] text-emerald-400 mb-0.5">
                        Resume Active Save
                      </div>
                      <h4 className="font-display font-black text-white text-lg sm:text-xl uppercase tracking-wide truncate leading-tight">
                        Continue Journey
                      </h4>
                      <p className="text-xs font-medium text-slate-300 truncate mt-0.5">
                        Player: <span className="font-bold text-amber-300">{activePlayerName}</span>
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-emerald-400 group-hover:translate-x-1 transition-transform relative z-10 shrink-0 ml-2" />
                </button>
              )}

              <button
                type="button"
                data-tour="menu-saves-btn"
                onClick={() => {
                  playSound("dossier_open");
                  setShowSavedCareersModal(true);
                }}
                className="w-full min-h-[84px] relative overflow-hidden group paper-bg hover:paper-darker rounded-2xl p-5 flex items-center justify-between text-left transition-all border border-[var(--border-color)] hover:border-blue-500/60 shadow-sm hover:-translate-y-0.5 cursor-pointer"
              >
                <div className="flex items-center gap-4 relative z-10 min-w-0 flex-1">
                  <div className="w-12 h-12 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform">
                    <FolderOpen className="w-6 h-6" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[10px] font-mono font-bold uppercase tracking-[0.18em] text-blue-600 dark:text-blue-400 mb-0.5 tabular-nums">
                      Career Archive · {saveSlotCount} {saveSlotCount === 1 ? "Slot" : "Slots"}
                    </div>
                    <h4 className="font-display font-black text-[var(--text-primary)] text-lg sm:text-xl uppercase tracking-wide truncate leading-tight">
                      Saved Careers
                    </h4>
                    <p className="text-xs font-medium text-[var(--text-secondary)] truncate mt-0.5">
                      Load, rename, or manage your saved career timelines
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-[var(--text-muted)] group-hover:text-blue-600 dark:group-hover:text-blue-400 group-hover:translate-x-1 transition-all relative z-10 shrink-0 ml-2" />
              </button>
            </div>
          );
        })()}

        {/* Flagship Career Modes */}
        <section className="mb-8">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-xs font-mono font-black tracking-[0.2em] uppercase text-[var(--text-primary)]">
                Career Modes
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Three full football-world simulations — play on the pitch, run an agency, or lead club scouting.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                playSound("click");
                openTour("launch_modes");
              }}
              className="min-h-[36px] px-3 py-1.5 rounded-lg paper-bg hover:paper-darker border border-[var(--border-color)] hover:border-[var(--theme-accent)] text-[11px] font-bold uppercase tracking-wider text-[var(--text-primary)] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Compass className="w-3.5 h-3.5 text-[var(--theme-accent)] shrink-0" />
              <span>Interactive Mode Tour</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-7">
            {/* JOURNEY */}
            <button
              type="button"
              id="btn-mode-journey"
              data-tooltip="Journey — Rise from academy debut to Ballon d'Or legend across seasons, choices & trophies."
              onClick={() => {
                playSound("click");
                setSetupMode("JOURNEY");
              }}
              className="group relative overflow-hidden rounded-2xl paper-bg border border-[var(--border-color)] ring-1 ring-inset ring-black/[0.04] dark:ring-white/[0.06] hover:border-blue-500/80 p-6 flex items-center justify-center text-center transition-all duration-300 min-h-[168px] sm:min-h-[188px] shadow-sm hover:shadow-[0_16px_36px_-10px_rgba(37,99,235,0.45)] hover:-translate-y-0.5 cursor-pointer"
            >
              <img
                src={MODE_ARTWORK.career_journey}
                alt=""
                loading="eager"
                decoding="async"
                fetchPriority="high"
                className="absolute inset-0 w-full h-full object-cover object-center opacity-[0.35] dark:opacity-[0.42] saturate-[0.9] group-hover:opacity-100 group-focus-visible:opacity-100 group-hover:saturate-100 scale-100 group-hover:scale-105 transition-all duration-300 ease-out pointer-events-none"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-white/55 via-white/20 to-white/10 dark:from-slate-950/60 dark:via-slate-950/30 dark:to-slate-950/15 opacity-100 group-hover:opacity-0 group-focus-visible:opacity-0 transition-opacity duration-300 pointer-events-none" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-slate-950/25 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-300 pointer-events-none" />
              <h4 className="relative z-10 font-display font-black text-[var(--text-primary)] group-hover:text-white group-focus-visible:text-white text-2xl sm:text-3xl uppercase tracking-wider leading-none transition-all duration-200 drop-shadow-[0_1px_8px_rgba(255,255,255,0.55)] dark:drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)] group-hover:drop-shadow-[0_2px_14px_rgba(0,0,0,0.9)]">
                Journey
              </h4>
            </button>

            {/* AGENT */}
            <button
              type="button"
              id="btn-mode-agent-career"
              data-tooltip="Agent — Found an agency, sign talent, negotiate transfers, and build an international empire."
              onClick={onStartAgentCareer}
              className="group relative overflow-hidden rounded-2xl paper-bg border border-[var(--border-color)] ring-1 ring-inset ring-black/[0.04] dark:ring-white/[0.06] hover:border-amber-500/80 p-6 flex items-center justify-center text-center transition-all duration-300 min-h-[168px] sm:min-h-[188px] shadow-sm hover:shadow-[0_16px_36px_-10px_rgba(245,158,11,0.42)] hover:-translate-y-0.5 cursor-pointer"
            >
              <img
                src={MODE_ARTWORK.agent_career}
                alt=""
                loading="eager"
                decoding="async"
                fetchPriority="high"
                className="absolute inset-0 w-full h-full object-cover object-center opacity-[0.35] dark:opacity-[0.42] saturate-[0.9] group-hover:opacity-100 group-focus-visible:opacity-100 group-hover:saturate-100 scale-100 group-hover:scale-105 transition-all duration-300 ease-out pointer-events-none"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-white/55 via-white/20 to-white/10 dark:from-slate-950/60 dark:via-slate-950/30 dark:to-slate-950/15 opacity-100 group-hover:opacity-0 group-focus-visible:opacity-0 transition-opacity duration-300 pointer-events-none" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-slate-950/25 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-300 pointer-events-none" />
              <h4 className="relative z-10 font-display font-black text-[var(--text-primary)] group-hover:text-white group-focus-visible:text-white text-2xl sm:text-3xl uppercase tracking-wider leading-none transition-all duration-200 drop-shadow-[0_1px_8px_rgba(255,255,255,0.55)] dark:drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)] group-hover:drop-shadow-[0_2px_14px_rgba(0,0,0,0.9)]">
                Agent
              </h4>
            </button>

            {/* SCOUT */}
            <button
              type="button"
              id="btn-mode-scout-career"
              data-tooltip="Scout — Watch live fixtures, file scouting dossiers, uncover hidden gems, and lead club recruitment."
              onClick={onStartScoutCareer}
              className="group relative overflow-hidden rounded-2xl paper-bg border border-[var(--border-color)] ring-1 ring-inset ring-black/[0.04] dark:ring-white/[0.06] hover:border-emerald-500/80 p-6 flex items-center justify-center text-center transition-all duration-300 min-h-[168px] sm:min-h-[188px] shadow-sm hover:shadow-[0_16px_36px_-10px_rgba(16,185,129,0.42)] hover:-translate-y-0.5 cursor-pointer"
            >
              <img
                src={MODE_ARTWORK.scout_career}
                alt=""
                loading="eager"
                decoding="async"
                fetchPriority="high"
                className="absolute inset-0 w-full h-full object-cover object-center opacity-[0.35] dark:opacity-[0.42] saturate-[0.9] group-hover:opacity-100 group-focus-visible:opacity-100 group-hover:saturate-100 scale-100 group-hover:scale-105 transition-all duration-300 ease-out pointer-events-none"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-white/55 via-white/20 to-white/10 dark:from-slate-950/60 dark:via-slate-950/30 dark:to-slate-950/15 opacity-100 group-hover:opacity-0 group-focus-visible:opacity-0 transition-opacity duration-300 pointer-events-none" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-slate-950/25 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-300 pointer-events-none" />
              <h4 className="relative z-10 font-display font-black text-[var(--text-primary)] group-hover:text-white group-focus-visible:text-white text-2xl sm:text-3xl uppercase tracking-wider leading-none transition-all duration-200 drop-shadow-[0_1px_8px_rgba(255,255,255,0.55)] dark:drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)] group-hover:drop-shadow-[0_2px_14px_rgba(0,0,0,0.9)]">
                Scout
              </h4>
            </button>
          </div>

          {/* Special & Arcade Modes (4-column balanced grid) */}
          <div className="flex items-center gap-3 mb-4">
            <h3 className="text-[11px] font-mono font-black tracking-[0.2em] uppercase text-[var(--text-muted)] shrink-0">
              Challenges & Timelines
            </h3>
            <div className="h-px bg-[var(--border-color)] flex-1" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-8">
            {/* QUIZ */}
            <button
              type="button"
              id="btn-mode-legacy-quiz"
              data-tooltip="Quiz — Millionaire, 30-Stage Gauntlet & 10 football trivia challenges."
              onClick={onQuiz}
              className="group relative overflow-hidden rounded-2xl paper-bg border border-[var(--border-color)] ring-1 ring-inset ring-black/[0.04] dark:ring-white/[0.06] hover:border-yellow-500/80 p-5 flex items-center justify-center text-center transition-all duration-300 min-h-[126px] sm:min-h-[144px] shadow-sm hover:shadow-[0_14px_30px_-10px_rgba(234,179,8,0.38)] hover:-translate-y-0.5 cursor-pointer"
            >
              <img
                src={MODE_ARTWORK.quiz}
                alt=""
                loading="eager"
                decoding="async"
                fetchPriority="high"
                className="absolute inset-0 w-full h-full object-cover object-center opacity-[0.33] dark:opacity-[0.40] saturate-[0.9] group-hover:opacity-100 group-focus-visible:opacity-100 group-hover:saturate-100 scale-100 group-hover:scale-105 transition-all duration-300 ease-out pointer-events-none"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-white/55 via-white/20 to-white/10 dark:from-slate-950/60 dark:via-slate-950/30 dark:to-slate-950/15 opacity-100 group-hover:opacity-0 group-focus-visible:opacity-0 transition-opacity duration-300 pointer-events-none" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-slate-950/25 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-300 pointer-events-none" />
              <h4 className="relative z-10 font-display font-black text-[var(--text-primary)] group-hover:text-white group-focus-visible:text-white text-xl uppercase tracking-wider leading-tight transition-all duration-200 drop-shadow-[0_1px_8px_rgba(255,255,255,0.55)] dark:drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)] group-hover:drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
                Quiz
              </h4>
            </button>

            {/* DRAFT */}
            <button
              type="button"
              data-tour="menu-mode-draft"
              data-tooltip="Legend Draft — Draft attributes from football icons and build elite hybrid chemistry."
              onClick={() => {
                playSound("draft_card");
                setSetupMode("DRAFT");
              }}
              className="group relative overflow-hidden rounded-2xl paper-bg border border-[var(--border-color)] ring-1 ring-inset ring-black/[0.04] dark:ring-white/[0.06] hover:border-purple-500/80 p-5 flex items-center justify-center text-center transition-all duration-300 min-h-[126px] sm:min-h-[144px] shadow-sm hover:shadow-[0_14px_30px_-10px_rgba(168,85,247,0.38)] hover:-translate-y-0.5 cursor-pointer"
            >
              <img
                src={MODE_ARTWORK.draft}
                alt=""
                loading="eager"
                decoding="async"
                fetchPriority="high"
                className="absolute inset-0 w-full h-full object-cover object-center opacity-[0.33] dark:opacity-[0.40] saturate-[0.9] group-hover:opacity-100 group-focus-visible:opacity-100 group-hover:saturate-100 scale-100 group-hover:scale-105 transition-all duration-300 ease-out pointer-events-none"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-white/55 via-white/20 to-white/10 dark:from-slate-950/60 dark:via-slate-950/30 dark:to-slate-950/15 opacity-100 group-hover:opacity-0 group-focus-visible:opacity-0 transition-opacity duration-300 pointer-events-none" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-slate-950/25 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-300 pointer-events-none" />
              <h4 className="relative z-10 font-display font-black text-[var(--text-primary)] group-hover:text-white group-focus-visible:text-white text-xl uppercase tracking-wider leading-tight transition-all duration-200 drop-shadow-[0_1px_8px_rgba(255,255,255,0.55)] dark:drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)] group-hover:drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
                Legend Draft
              </h4>
            </button>

            {/* TIME TRAVELER */}
            <button
              type="button"
              data-tour="menu-mode-timetravel"
              data-tooltip="Time Traveler — Jump into 1950–2026 eras and rewrite iconic football history."
              onClick={onTimeTravel}
              className="group relative overflow-hidden rounded-2xl paper-bg border border-[var(--border-color)] ring-1 ring-inset ring-black/[0.04] dark:ring-white/[0.06] hover:border-orange-500/80 p-5 flex items-center justify-center text-center transition-all duration-300 min-h-[126px] sm:min-h-[144px] shadow-sm hover:shadow-[0_14px_30px_-10px_rgba(249,115,22,0.38)] hover:-translate-y-0.5 cursor-pointer"
            >
              <img
                src={MODE_ARTWORK.time_travel}
                alt=""
                loading="eager"
                decoding="async"
                fetchPriority="high"
                className="absolute inset-0 w-full h-full object-cover object-center opacity-[0.33] dark:opacity-[0.40] saturate-[0.9] group-hover:opacity-100 group-focus-visible:opacity-100 group-hover:saturate-100 scale-100 group-hover:scale-105 transition-all duration-300 ease-out pointer-events-none"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-white/55 via-white/20 to-white/10 dark:from-slate-950/60 dark:via-slate-950/30 dark:to-slate-950/15 opacity-100 group-hover:opacity-0 group-focus-visible:opacity-0 transition-opacity duration-300 pointer-events-none" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-slate-950/25 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-300 pointer-events-none" />
              <h4 className="relative z-10 font-display font-black text-[var(--text-primary)] group-hover:text-white group-focus-visible:text-white text-xl uppercase tracking-wider leading-tight transition-all duration-200 drop-shadow-[0_1px_8px_rgba(255,255,255,0.55)] dark:drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)] group-hover:drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
                Time Traveler
              </h4>
            </button>

            {/* SANDBOX */}
            <button
              type="button"
              data-tour="menu-mode-sandbox"
              data-tooltip="Sandbox — Sculpt custom peak curves, traits & What-If career timelines."
              onClick={() => {
                playSound("click");
                setCustomWhatIfOpen(true);
                const scrollToBox = () => {
                  const el = document.getElementById("sandbox-designer-container");
                  if (el) {
                    el.scrollIntoView({ behavior: "smooth", block: "start" });
                  }
                };
                requestAnimationFrame(() => {
                  requestAnimationFrame(scrollToBox);
                });
                setTimeout(scrollToBox, 120);
                setTimeout(() => triggerFirstTimeTour("sandbox"), 180);
              }}
              className="group relative overflow-hidden rounded-2xl paper-bg border border-[var(--border-color)] ring-1 ring-inset ring-black/[0.04] dark:ring-white/[0.06] hover:border-teal-500/80 p-5 flex items-center justify-center text-center transition-all duration-300 min-h-[126px] sm:min-h-[144px] shadow-sm hover:shadow-[0_14px_30px_-10px_rgba(20,184,166,0.38)] hover:-translate-y-0.5 cursor-pointer"
            >
              <img
                src={MODE_ARTWORK.sandbox}
                alt=""
                loading="eager"
                decoding="async"
                fetchPriority="high"
                className="absolute inset-0 w-full h-full object-cover object-center opacity-[0.33] dark:opacity-[0.40] saturate-[0.9] group-hover:opacity-100 group-focus-visible:opacity-100 group-hover:saturate-100 scale-100 group-hover:scale-105 transition-all duration-300 ease-out pointer-events-none"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-white/55 via-white/20 to-white/10 dark:from-slate-950/60 dark:via-slate-950/30 dark:to-slate-950/15 opacity-100 group-hover:opacity-0 group-focus-visible:opacity-0 transition-opacity duration-300 pointer-events-none" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-slate-950/25 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-300 pointer-events-none" />
              <h4 className="relative z-10 font-display font-black text-[var(--text-primary)] group-hover:text-white group-focus-visible:text-white text-xl uppercase tracking-wider leading-tight transition-all duration-200 drop-shadow-[0_1px_8px_rgba(255,255,255,0.55)] dark:drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)] group-hover:drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
                Sandbox
              </h4>
            </button>
          </div>

          {/* Archives, Reference & Tools (Balanced 3x2 Grid) */}
          <div className="flex items-center gap-3 mb-4">
            <h3 className="text-[11px] font-mono font-black tracking-[0.2em] uppercase text-[var(--text-muted)] shrink-0">
              Archives, Guides & Tools
            </h3>
            <div className="h-px bg-[var(--border-color)] flex-1" />
          </div>

          <div
            data-tour="menu-archives"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 mb-10"
          >
            <button
              type="button"
              data-tour="menu-howtoplay-btn"
              onClick={onGuide}
              className="w-full group paper-bg hover:paper-darker border border-[var(--border-color)] hover:border-emerald-500/60 rounded-xl p-4 flex items-center gap-3.5 text-left transition-all duration-200 shadow-2xs hover:-translate-y-0.5 cursor-pointer"
            >
              <div className="w-11 h-11 rounded-xl paper-darker border border-[var(--border-color)] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <PlaybookIcon className="w-7 h-7" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-[var(--text-primary)] text-sm leading-tight truncate">
                  How to Play &amp; Guide
                </h4>
                <p className="text-xs text-[var(--text-secondary)] line-clamp-2 leading-snug mt-0.5">
                  Career mechanics, draft rules, chemistry &amp; GOAT paths
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-emerald-600 dark:group-hover:text-emerald-400 group-hover:translate-x-0.5 transition-all shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => {
                playSound("dossier_open");
                setShowFeaturesModal(true);
              }}
              className="w-full group paper-bg hover:paper-darker border border-[var(--border-color)] hover:border-amber-500/60 rounded-xl p-4 flex items-center gap-3.5 text-left transition-all duration-200 shadow-2xs hover:-translate-y-0.5 cursor-pointer"
            >
              <div className="w-11 h-11 rounded-xl paper-darker border border-[var(--border-color)] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <AlmanacBookIcon className="w-7 h-7" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-[var(--text-primary)] text-sm leading-tight truncate">
                  Systems Almanac
                </h4>
                <p className="text-xs text-[var(--text-secondary)] line-clamp-2 leading-snug mt-0.5">
                  Simulation physics, club rise/fall, Bosman &amp; agency rules
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-amber-700 dark:group-hover:text-amber-400 group-hover:translate-x-0.5 transition-all shrink-0" />
            </button>

            <button
              type="button"
              data-tour="menu-records-btn"
              onClick={onRecords}
              className="w-full group paper-bg hover:paper-darker border border-[var(--border-color)] hover:border-amber-500/60 rounded-xl p-4 flex items-center gap-3.5 text-left transition-all duration-200 shadow-2xs hover:-translate-y-0.5 cursor-pointer"
            >
              <div className="w-11 h-11 rounded-xl paper-darker border border-[var(--border-color)] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <RecordsLedgerIcon className="w-7 h-7" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-[var(--text-primary)] text-sm leading-tight truncate">
                  World Records Book
                </h4>
                <p className="text-xs text-[var(--text-secondary)] line-clamp-2 leading-snug mt-0.5">
                  Legendary milestones and breakthroughs across history
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-amber-600 dark:group-hover:text-amber-400 group-hover:translate-x-0.5 transition-all shrink-0" />
            </button>

            <button
              type="button"
              data-tour="menu-eradb-btn"
              onClick={() => {
                playSound("dossier_open");
                setShowHistoricalDbModal(true);
              }}
              className="w-full group paper-bg hover:paper-darker border border-[var(--border-color)] hover:border-emerald-500/60 rounded-xl p-4 flex items-center gap-3.5 text-left transition-all duration-200 shadow-2xs hover:-translate-y-0.5 cursor-pointer"
            >
              <div className="w-11 h-11 rounded-xl paper-darker border border-[var(--border-color)] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <ClubCrestArchiveIcon className="w-7 h-7" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-[var(--text-primary)] text-sm leading-tight truncate">
                  1950–Today Club DB
                </h4>
                <p className="text-xs text-[var(--text-secondary)] line-clamp-2 leading-snug mt-0.5">
                  Inspect teams, crests, founding years &amp; league formats
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-emerald-600 dark:group-hover:text-emerald-400 group-hover:translate-x-0.5 transition-all shrink-0" />
            </button>

            <button
              type="button"
              onClick={onFrivolities}
              className="w-full group paper-bg hover:paper-darker border border-[var(--border-color)] hover:border-sky-500/60 rounded-xl p-4 flex items-center gap-3.5 text-left transition-all duration-200 shadow-2xs hover:-translate-y-0.5 cursor-pointer"
            >
              <div className="w-11 h-11 rounded-xl paper-darker border border-[var(--border-color)] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <FootballQuirksIcon className="w-7 h-7" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-[var(--text-primary)] text-sm leading-tight truncate">
                  Frivolities &amp; Quirks
                </h4>
                <p className="text-xs text-[var(--text-secondary)] line-clamp-2 leading-snug mt-0.5">
                  Weird facts, anomalies, and unusual football feats
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-sky-600 dark:group-hover:text-sky-400 group-hover:translate-x-0.5 transition-all shrink-0" />
            </button>

            <button
              type="button"
              data-tour="menu-simtester-btn"
              onClick={() => {
                playSound("modal_open");
                setShowSeasonSimTester(true);
              }}
              className="w-full group paper-bg hover:paper-darker border border-[var(--border-color)] hover:border-indigo-500/60 rounded-xl p-4 flex items-center gap-3.5 text-left transition-all duration-200 shadow-2xs hover:-translate-y-0.5 cursor-pointer"
            >
              <div className="w-11 h-11 rounded-xl paper-darker border border-[var(--border-color)] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <MatchSimPitchIcon className="w-7 h-7" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-[var(--text-primary)] text-sm leading-tight truncate">
                  Season Sim Tester
                </h4>
                <p className="text-xs text-[var(--text-secondary)] line-clamp-2 leading-snug mt-0.5">
                  Benchmark stats, OVR curves &amp; age progression quickly
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-indigo-600 dark:group-hover:text-indigo-400 group-hover:translate-x-0.5 transition-all shrink-0" />
            </button>
          </div>
        </section>

        {/* Custom Sandbox / What-If Creator */}
        <div
          id="sandbox-designer-container"
          className="mb-10 scroll-mt-6 paper-bg rounded-[2.5rem] border border-[var(--border-color)] p-6 md:p-8 relative shadow-sm hover:border-[var(--border-color)] transition-colors duration-500"
        >
          <div className="absolute inset-0 rounded-[2.5rem] overflow-hidden pointer-events-none">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-indigo-500/10 via-transparent to-transparent" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,_var(--tw-gradient-stops))] from-indigo-500/10 via-transparent to-transparent" />
          </div>

          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4 relative z-10">
            <div>
              <h3 className="text-sm font-black tracking-widest uppercase text-indigo-700 flex items-center gap-3 drop-shadow-md">
                <span className="p-1.5 rounded-sm paper-bg shadow-inner border border-[var(--border-color)]">
                  <Cpu className="w-5 h-5 text-blue-600" />
                </span>
                Epoch Custom Alternate Timeline Sandbox
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-2 font-medium max-w-lg leading-relaxed">
                Design absolute alternative histories or transfer thresholds.
                Generate consequences to test them yourself!
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto mt-2 md:mt-0">
              {customWhatIfOpen && (
                <>
                  <button
                    type="button"
                    onClick={() => openTour("sandbox")}
                    className="min-h-[44px] flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-sm paper-bg hover:paper-darker border border-[var(--border-color)] hover:border-[var(--theme-accent)] text-[var(--text-primary)] font-bold text-[10px] transition-all uppercase tracking-widest cursor-pointer whitespace-nowrap"
                  >
                    <Compass className="w-4 h-4 text-[var(--theme-accent)]" /> Tour
                  </button>
                  <button
                    type="button"
                    onClick={handleRandomizeSandbox}
                    className="flex-1 md:flex-none min-h-[44px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-sm paper-bg hover:paper-darker border border-[var(--border-color)] text-pink-700 dark:text-pink-400 font-bold text-[10px] transition-all uppercase tracking-widest shadow-inner cursor-pointer whitespace-nowrap"
                  >
                    <Dices className="w-4 h-4" /> Randomize
                  </button>
                </>
              )}
              <button
                id="toggle-sandbox-btn"
                type="button"
                onClick={() => {
                  const nextOpen = !customWhatIfOpen;
                  setCustomWhatIfOpen(nextOpen);
                  if (nextOpen) {
                    const scrollToBox = () => {
                      const el = document.getElementById("sandbox-designer-container");
                      if (el) {
                        el.scrollIntoView({ behavior: "smooth", block: "start" });
                      }
                    };
                    requestAnimationFrame(() => {
                      requestAnimationFrame(scrollToBox);
                    });
                    setTimeout(scrollToBox, 120);
                    setTimeout(() => triggerFirstTimeTour("sandbox"), 420);
                  }
                }}
                className="flex-1 md:flex-none min-h-[44px] flex items-center justify-center gap-2 px-5 py-2.5 rounded-sm paper-bg hover:paper-darker border border-[var(--border-color)] text-indigo-700 dark:text-indigo-400 font-bold text-[10px] transition-all uppercase tracking-widest shadow-inner cursor-pointer whitespace-nowrap"
              >
                {customWhatIfOpen ? "Close Config" : "Launch Console"}
              </button>
            </div>
          </div>

          <AnimatePresence>
            {customWhatIfOpen && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="space-y-4 pt-4 border-t border-[var(--border-color)] relative z-20"
              >
                <div data-tour="sandbox-identity" className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4">
                  <div>
                    <label className="text-[10px] font-black uppercase text-[var(--text-faint)] tracking-wider block mb-1">
                      Target Player Name
                    </label>
                    <div className="relative z-20 hover:z-[100] focus-within:z-[100]">
                      <input
                        id="sand-player-name"
                        type="text"
                        value={sandPlayerName}
                        onFocus={() => {
                          setSandPlayerFocus(true);
                          setSandClubFocus(false);
                        }}
                        onClick={() => {
                          setSandPlayerFocus(true);
                          setSandClubFocus(false);
                        }}
                        onChange={(e) => {
                          setSandPlayerName(e.target.value);
                          setSandPlayerFocus(true);
                        }}
                        className="w-full paper-bg border border-[var(--border-color)] rounded-sm px-3 py-2.5 text-xs font-bold text-[var(--text-primary)] focus:outline-none focus:border-[var(--border-color)] focus:ring-1 focus:ring-[#c4bca0] transition-all shadow-inner placeholder:text-[var(--text-faint)]"
                        placeholder="e.g. Son Heung-min"
                      />
                      {sandPlayerFocus && (
                        <>
                          <div
                            className="fixed inset-0 z-40"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSandPlayerFocus(false);
                            }}
                          />
                          <div className="absolute z-50 w-full mt-1 paper-bg border border-[var(--border-color)] rounded-md shadow-2xl max-h-60 overflow-y-auto custom-scrollbar overscroll-contain touch-pan-y">
                            {RAW_PLAYERS.filter((p) =>
                              sandPlayerName.trim().length === 0
                                ? true
                                : p.name
                                    .toLowerCase()
                                    .includes(sandPlayerName.toLowerCase()) ||
                                  p.club
                                    .toLowerCase()
                                    .includes(sandPlayerName.toLowerCase())
                            )
                              .slice(0, 50)
                              .map((p, pIdx) => (
                                <button
                                  key={`${p.name}-${p.club}-${pIdx}`}
                                  type="button"
                                  onClick={() => {
                                    setSandPlayerName(p.name);
                                    setSandNation(p.nation);
                                    if (p.type) setSandPosition(p.type);
                                    const calibrated = CALIBRATED_PLAYER_POTENTIALS[p.name.toLowerCase()];
                                    if (calibrated) {
                                      setSandPeakOvr(Math.max(75, Math.min(99, calibrated)));
                                    }
                                    setSandPlayerFocus(false);
                                  }}
                                  className="w-full text-left px-3 py-2.5 text-xs font-bold text-[var(--text-tertiary)] hover:bg-indigo-500/20 hover:text-[var(--text-primary)] transition-all border-b border-[var(--border-color)]/30 last:border-0 flex items-center justify-between"
                                >
                                  <div>
                                    <span className="text-[var(--text-primary)]">{p.name}</span>
                                    <span className="text-[10px] text-[var(--text-faint)] ml-1.5 font-normal">
                                      ({p.nation} • {p.club})
                                    </span>
                                  </div>
                                  <span className="text-[10px] uppercase px-1.5 py-0.5 rounded paper-darker text-indigo-400 font-mono">
                                    {p.type || "FW"}
                                  </span>
                                </button>
                              ))}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase text-[var(--text-faint)] tracking-wider block mb-1">
                      Destination Club
                    </label>
                    <div className="relative z-20 hover:z-[100] focus-within:z-[100]">
                      <input
                        id="sand-club-dest"
                        type="text"
                        value={sandClub}
                        onFocus={() => {
                          setSandClubFocus(true);
                          setSandPlayerFocus(false);
                        }}
                        onClick={() => {
                          setSandClubFocus(true);
                          setSandPlayerFocus(false);
                        }}
                        onChange={(e) => {
                          setSandClub(e.target.value);
                          setSandClubFocus(true);
                        }}
                        className="w-full paper-bg border border-[var(--border-color)] rounded-sm px-3 py-2.5 text-xs font-bold text-[var(--text-primary)] focus:outline-none focus:border-[var(--border-color)] focus:ring-1 focus:ring-[#c4bca0] transition-all shadow-inner placeholder:text-[var(--text-faint)]"
                        placeholder="e.g. Real Madrid or Barcelona"
                      />
                      {sandClubFocus && (
                        <>
                          <div
                            className="fixed inset-0 z-40"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSandClubFocus(false);
                            }}
                          />
                          <div className="absolute z-50 w-full mt-1 paper-bg border border-[var(--border-color)] rounded-sm shadow-xl max-h-60 overflow-y-auto custom-scrollbar overscroll-contain touch-pan-y">
                            {CLUBS.filter((c) =>
                              sandClub.trim().length === 0
                                ? true
                                : c.name
                                    .toLowerCase()
                                    .includes(sandClub.toLowerCase()) ||
                                  c.league
                                    .toLowerCase()
                                    .includes(sandClub.toLowerCase())
                            )
                              .slice(0, 50)
                              .map((c, cIdx) => (
                                <button
                                  key={`${c.id}-${c.name}-${cIdx}`}
                                  type="button"
                                  onClick={() => {
                                    setSandClub(c.name);
                                    setSandClubFocus(false);
                                  }}
                                  className="w-full text-left px-3 py-2.5 text-xs font-bold text-[var(--text-tertiary)] hover:bg-indigo-500/20 hover:text-[var(--text-primary)] transition-colors border-b border-[var(--border-color)]/30 last:border-0 flex items-center justify-between"
                                >
                                  <span className="text-[var(--text-primary)]">{c.name}</span>
                                  <span className="text-[10px] text-[var(--text-faint)] font-normal">
                                    {c.league}
                                  </span>
                                </button>
                              ))}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase text-[var(--text-faint)] tracking-wider block mb-1">
                      Starting Nationality
                    </label>
                    <input
                      id="sand-nat"
                      type="text"
                      value={sandNation}
                      onChange={(e) => setSandNation(e.target.value)}
                      className="w-full paper-bg  border border-[var(--border-color)] rounded-sm px-3 py-2.5 text-xs font-bold text-[var(--text-primary)] focus:outline-none focus:border-[var(--border-color)] focus:ring-1 focus:ring-[#c4bca0] transition-all shadow-inner placeholder:text-[var(--text-faint)]"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase text-[var(--text-faint)] tracking-wider block mb-1">
                      Alternate Year
                    </label>
                    <input
                      id="sand-start-year"
                      type="number"
                      value={sandYear}
                      onChange={(e) =>
                        setSandYear(Number(e.target.value) || 2015)
                      }
                      min={1950}
                      max={2026}
                      className="w-full paper-bg  border border-[var(--border-color)] rounded-sm px-3 py-2.5 text-xs font-bold text-[var(--text-primary)] focus:outline-none focus:border-[var(--border-color)] focus:ring-1 focus:ring-[#c4bca0] transition-all shadow-inner placeholder:text-[var(--text-faint)]"
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label
                        htmlFor="sand-start-age"
                        className="text-[10px] font-black uppercase text-[var(--text-faint)] tracking-wider"
                      >
                        Starting Age
                      </label>
                      <span className="text-[10px] font-mono font-bold text-[var(--theme-accent)]">
                        {sandAge} YRS
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        id="sand-start-age"
                        type="number"
                        value={sandAge}
                        onChange={(e) =>
                          setSandAge(
                            Math.max(15, Math.min(40, Number(e.target.value) || 18))
                          )
                        }
                        min={15}
                        max={40}
                        className="w-16 paper-bg border border-[var(--border-color)] rounded-sm px-2.5 py-2.5 text-xs font-bold font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--border-color)] shadow-inner"
                      />
                      <div className="flex-1 flex flex-col gap-1">
                        <input
                          type="range"
                          min={15}
                          max={40}
                          value={sandAge}
                          onChange={(e) => setSandAge(Number(e.target.value))}
                          className="w-full accent-[var(--theme-accent)] cursor-pointer h-1.5"
                        />
                        <div className="flex items-center justify-between gap-1">
                          {[
                            { age: 17, label: "17 Youth" },
                            { age: 21, label: "21 Break" },
                            { age: 26, label: "26 Prime" },
                            { age: 32, label: "32 Vet" },
                          ].map((preset) => (
                            <button
                              key={preset.age}
                              type="button"
                              onClick={() => setSandAge(preset.age)}
                              className={`px-1.5 py-0.5 text-[8px] font-mono font-bold uppercase border transition-colors cursor-pointer ${
                                sandAge === preset.age
                                  ? "bg-[var(--text-primary)] text-[var(--bg-primary)] border-[var(--text-primary)]"
                                  : "paper-darker text-[var(--text-muted)] border-[var(--border-color)] hover:text-[var(--text-primary)]"
                              }`}
                            >
                              {preset.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="text-[10px] font-black uppercase text-[var(--text-faint)] tracking-wider block mb-1">
                      Theme Category
                    </label>
                    <CustomSelect
                      value={sandTheme}
                      onChange={(val) => setSandTheme(val as any)}
                      options={[
                        {
                          value: "transfer",
                          label: "🔁 High-Profile Transfer Hijack",
                        },
                        {
                          value: "injury",
                          label: "🏥 Alternate Medical Recovery",
                        },
                        {
                          value: "mentality",
                          label: "🧠 Hyper-Focused Mentality Boost",
                        },
                        {
                          value: "manager",
                          label: "📋 Tactical Manager Swaps",
                        },
                        {
                          value: "tactical",
                          label: "📐 Revolutionary Cruyffian System",
                        },
                      ]}
                      className="w-full paper-bg  border border-[var(--border-color)] rounded-sm px-3 py-2.5 text-xs font-bold text-[var(--text-primary)] focus:outline-none focus:border-[var(--border-color)] focus:ring-1 focus:ring-[#c4bca0] transition-all shadow-inner placeholder:text-[var(--text-faint)]"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase text-[var(--text-faint)] tracking-wider block mb-1">
                      Start Position
                    </label>
                    <CustomSelect
                      value={sandPosition}
                      onChange={setSandPosition}
                      options={[
                        "ST",
                        "WING",
                        "CAM",
                        "CM",
                        "CDM",
                        "FB",
                        "CB",
                        "LW",
                        "RW",
                      ]}
                      className="w-full paper-bg  border border-[var(--border-color)] rounded-sm px-3 py-2.5 text-xs font-bold text-[var(--text-primary)] focus:outline-none focus:border-[var(--border-color)] focus:ring-1 focus:ring-[#c4bca0] transition-all shadow-inner placeholder:text-[var(--text-faint)]"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase text-[var(--text-faint)] tracking-wider block mb-1">
                      Sim Likelihood
                    </label>
                    <CustomSelect
                      value={sandLikelihood}
                      onChange={setSandLikelihood}
                      options={[
                        {
                          value: "Plausible",
                          label: "🟢 Plausible (85% Realism)",
                        },
                        {
                          value: "Unlikely",
                          label: "🟡 Unlikely (50% Realism)",
                        },
                        {
                          value: "Fanciful",
                          label: "🔴 Fanciful (10% Realism)",
                        },
                      ]}
                      className="w-full paper-bg  border border-[var(--border-color)] rounded-sm px-3 py-2.5 text-xs font-bold text-[var(--text-primary)] focus:outline-none focus:border-[var(--border-color)] focus:ring-1 focus:ring-[#c4bca0] transition-all shadow-inner placeholder:text-[var(--text-faint)]"
                    />
                  </div>
                </div>

                {/* Peak Trajectory & Career Curve Configuration */}
                <div data-tour="sandbox-curve" className="paper-bg rounded-md p-5 border border-[var(--border-color)]">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 mb-4 border-b border-[var(--border-color)]">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-[var(--theme-accent)] shrink-0" />
                      <div>
                        <span className="text-[11px] font-black uppercase tracking-widest text-[var(--text-primary)] block">
                          Career Peak &amp; Trajectory Curve
                        </span>
                        <span className="text-[10.5px] text-[var(--text-muted)]">
                          Control peak OVR ceiling, prime age window, and career longevity arc.
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-[11px] font-mono tabular-nums">
                      <span className="text-[var(--text-muted)]">
                        Start <strong className="text-[var(--text-primary)]">{sandProjectedStartOvr}</strong>
                      </span>
                      <span className="text-[var(--text-faint)]">→</span>
                      <span className="text-[var(--text-muted)]">
                        Peak <strong className="text-[var(--theme-accent)]">{activeSandPeakConfig.peakOvr}</strong>
                      </span>
                      <span className="text-[var(--text-faint)]">·</span>
                      <span className="text-[var(--text-muted)]">
                        Prime <strong className="text-[var(--text-primary)]">{activeSandPeakConfig.peakStartAge}–{activeSandPeakConfig.peakEndAge}</strong>
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                    {/* Left Controls */}
                    <div className="lg:col-span-7 space-y-4">
                      {/* Curve Presets */}
                      <div>
                        <label className="text-[10px] font-black uppercase text-[var(--text-faint)] tracking-wider block mb-1.5">
                          Trajectory Curve Preset
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                          {(
                            ["early_peak", "standard", "late_bloomer", "longevity_goat"] as const
                          ).map((presetKey) => {
                            const presetMeta = PEAK_CURVE_PRESETS[presetKey];
                            const isActive = sandPeakCurve === presetKey;
                            return (
                              <button
                                key={presetKey}
                                type="button"
                                onClick={() => applySandPeakPreset(presetKey)}
                                className={`px-2.5 py-2 text-left rounded-sm border transition-colors cursor-pointer ${
                                  isActive
                                    ? "bg-[var(--text-primary)] text-[var(--bg-primary)] border-[var(--text-primary)]"
                                    : "paper-darker text-[var(--text-secondary)] border-[var(--border-color)] hover:text-[var(--text-primary)]"
                                }`}
                              >
                                <div className="text-[10px] font-black uppercase tracking-wide leading-tight">
                                  {presetMeta.shortLabel}
                                </div>
                                <div className="text-[9px] font-mono opacity-75 mt-0.5 tabular-nums">
                                  Ages {presetMeta.peakStartAge}–{presetMeta.peakEndAge}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                        <p className="text-[10px] text-[var(--text-muted)] mt-1.5">
                          {sandPeakCurve === "custom"
                            ? "Custom prime window configured manually."
                            : getPeakCurvePresetMeta(sandPeakCurve).description}
                        </p>
                      </div>

                      {/* Peak OVR Target */}
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label
                            htmlFor="sand-peak-ovr"
                            className="text-[10px] font-black uppercase text-[var(--text-faint)] tracking-wider"
                          >
                            Peak OVR Target
                          </label>
                          <div className="flex items-center gap-2 font-mono tabular-nums">
                            <span className="text-[10px] font-bold uppercase text-[var(--text-muted)]">
                              {activeSandPeakConfig.peakOvr >= 95
                                ? "All-Time GOAT"
                                : activeSandPeakConfig.peakOvr >= 91
                                  ? "Generational Icon"
                                  : activeSandPeakConfig.peakOvr >= 87
                                    ? "World-Class Star"
                                    : activeSandPeakConfig.peakOvr >= 82
                                      ? "Top-Flight Starter"
                                      : "Squad Pro"}
                            </span>
                            <span className="text-xs font-black text-[var(--theme-accent)]">
                              {activeSandPeakConfig.peakOvr} OVR
                            </span>
                          </div>
                        </div>
                        <input
                          id="sand-peak-ovr"
                          type="range"
                          min={75}
                          max={99}
                          value={sandPeakOvr}
                          onChange={(e) => setSandPeakOvr(Number(e.target.value))}
                          className="w-full accent-[var(--theme-accent)] cursor-pointer h-1.5"
                        />
                        <div className="flex items-center justify-between gap-1.5 mt-1.5">
                          {[
                            { ovr: 82, label: "82 Pro" },
                            { ovr: 88, label: "88 Star" },
                            { ovr: 93, label: "93 Icon" },
                            { ovr: 97, label: "97 GOAT" },
                          ].map((tier) => (
                            <button
                              key={tier.ovr}
                              type="button"
                              onClick={() => setSandPeakOvr(tier.ovr)}
                              className={`flex-1 py-1 text-[9px] font-mono font-bold uppercase border rounded-sm transition-colors cursor-pointer ${
                                sandPeakOvr === tier.ovr
                                  ? "bg-[var(--text-primary)] text-[var(--bg-primary)] border-[var(--text-primary)]"
                                  : "paper-darker text-[var(--text-muted)] border-[var(--border-color)] hover:text-[var(--text-primary)]"
                              }`}
                            >
                              {tier.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Peak Age Window Sliders */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <div className="flex items-center justify-between text-[10px] mb-1">
                            <label
                              htmlFor="sand-peak-start"
                              className="font-black uppercase text-[var(--text-faint)] tracking-wider"
                            >
                              Peak Start Age
                            </label>
                            <span className="font-mono font-bold tabular-nums text-[var(--text-primary)]">
                              {activeSandPeakConfig.peakStartAge} yrs
                            </span>
                          </div>
                          <input
                            id="sand-peak-start"
                            type="range"
                            min={19}
                            max={30}
                            value={sandPeakStartAge}
                            onChange={(e) => {
                              const nextStart = Number(e.target.value);
                              setSandPeakStartAge(nextStart);
                              if (sandPeakEndAge < nextStart + 2) {
                                setSandPeakEndAge(Math.min(37, nextStart + 2));
                              }
                              setSandPeakCurve("custom");
                            }}
                            className="w-full accent-[var(--theme-accent)] cursor-pointer h-1.5"
                          />
                        </div>
                        <div>
                          <div className="flex items-center justify-between text-[10px] mb-1">
                            <label
                              htmlFor="sand-peak-end"
                              className="font-black uppercase text-[var(--text-faint)] tracking-wider"
                            >
                              Peak End Age
                            </label>
                            <span className="font-mono font-bold tabular-nums text-[var(--text-primary)]">
                              {activeSandPeakConfig.peakEndAge} yrs
                            </span>
                          </div>
                          <input
                            id="sand-peak-end"
                            type="range"
                            min={Math.min(35, sandPeakStartAge + 2)}
                            max={37}
                            value={activeSandPeakConfig.peakEndAge}
                            onChange={(e) => {
                              setSandPeakEndAge(Math.max(sandPeakStartAge + 2, Number(e.target.value)));
                              setSandPeakCurve("custom");
                            }}
                            className="w-full accent-[var(--theme-accent)] cursor-pointer h-1.5"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Right Live SVG Trajectory Preview */}
                    <div className="lg:col-span-5 paper-darker border border-[var(--border-color)] rounded-sm p-3.5">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-black uppercase tracking-wider text-[var(--text-muted)]">
                          Projected OVR Curve
                        </span>
                        <span className="text-[10px] font-mono tabular-nums text-[var(--text-faint)]">
                          Ages {sandTrajectoryPoints[0]?.age}–{sandTrajectoryPoints[sandTrajectoryPoints.length - 1]?.age}
                        </span>
                      </div>
                      {(() => {
                        const pts = sandTrajectoryPoints;
                        const w = 320;
                        const h = 132;
                        const padL = 26;
                        const padR = 12;
                        const padT = 14;
                        const padB = 22;
                        const plotW = w - padL - padR;
                        const plotH = h - padT - padB;
                        const minAge = pts[0]?.age ?? 18;
                        const maxAge = pts[pts.length - 1]?.age ?? 38;
                        const ageSpan = Math.max(1, maxAge - minAge);
                        const minOvr = 55;
                        const maxOvr = 100;

                        const xOf = (a: number) => padL + ((a - minAge) / ageSpan) * plotW;
                        const yOf = (o: number) =>
                          padT + ((maxOvr - Math.max(minOvr, Math.min(maxOvr, o))) / (maxOvr - minOvr)) * plotH;

                        const linePoints = pts.map((pt) => `${xOf(pt.age).toFixed(1)},${yOf(pt.ovr).toFixed(1)}`).join(" ");
                        const areaPath =
                          pts.length > 1
                            ? `M ${xOf(pts[0].age).toFixed(1)},${(padT + plotH).toFixed(1)} ` +
                              pts.map((pt) => `L ${xOf(pt.age).toFixed(1)},${yOf(pt.ovr).toFixed(1)}`).join(" ") +
                              ` L ${xOf(pts[pts.length - 1].age).toFixed(1)},${(padT + plotH).toFixed(1)} Z`
                            : "";

                        const peakBandX1 = xOf(Math.max(minAge, activeSandPeakConfig.peakStartAge));
                        const peakBandX2 = xOf(Math.min(maxAge, activeSandPeakConfig.peakEndAge));
                        const peakMidAge = Math.round(
                          (Math.max(minAge, activeSandPeakConfig.peakStartAge) +
                            Math.min(maxAge, activeSandPeakConfig.peakEndAge)) /
                            2
                        );
                        const startPt = pts[0];

                        return (
                          <svg
                            viewBox={`0 0 ${w} ${h}`}
                            className="w-full h-36 overflow-visible"
                            role="img"
                            aria-label={`Projected OVR career trajectory peaking at ${activeSandPeakConfig.peakOvr} between ages ${activeSandPeakConfig.peakStartAge} and ${activeSandPeakConfig.peakEndAge}`}
                          >
                            {/* Horizontal OVR gridlines */}
                            {[65, 75, 85, 95].map((gridOvr) => {
                              const gy = yOf(gridOvr);
                              return (
                                <g key={gridOvr}>
                                  <line
                                    x1={padL}
                                    y1={gy}
                                    x2={w - padR}
                                    y2={gy}
                                    stroke="var(--border-color)"
                                    strokeDasharray="2 3"
                                    strokeWidth="1"
                                  />
                                  <text
                                    x={padL - 5}
                                    y={gy + 3}
                                    textAnchor="end"
                                    fontSize="9"
                                    fill="var(--text-faint)"
                                    fontFamily="monospace"
                                  >
                                    {gridOvr}
                                  </text>
                                </g>
                              );
                            })}

                            {/* Prime Peak Window Band */}
                            {peakBandX2 > peakBandX1 && (
                              <rect
                                x={peakBandX1}
                                y={padT}
                                width={peakBandX2 - peakBandX1}
                                height={plotH}
                                fill="var(--theme-accent)"
                                opacity="0.11"
                              />
                            )}

                            {/* Area + Trajectory Line */}
                            {areaPath && (
                              <path d={areaPath} fill="var(--theme-accent)" opacity="0.12" />
                            )}
                            <polyline
                              fill="none"
                              stroke="var(--theme-accent)"
                              strokeWidth="2.25"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              points={linePoints}
                            />

                            {/* Start & Peak Markers */}
                            {startPt && (
                              <circle
                                cx={xOf(startPt.age)}
                                cy={yOf(startPt.ovr)}
                                r="3.2"
                                fill="var(--bg-primary)"
                                stroke="var(--text-primary)"
                                strokeWidth="1.8"
                              />
                            )}
                            <circle
                              cx={xOf(peakMidAge)}
                              cy={yOf(activeSandPeakConfig.peakOvr)}
                              r="3.8"
                              fill="var(--theme-accent)"
                              stroke="var(--bg-primary)"
                              strokeWidth="1.5"
                            />
                            <text
                              x={xOf(peakMidAge)}
                              y={Math.max(10, yOf(activeSandPeakConfig.peakOvr) - 6)}
                              textAnchor="middle"
                              fontSize="9.5"
                              fontWeight="700"
                              fill="var(--theme-accent)"
                              fontFamily="monospace"
                            >
                              {activeSandPeakConfig.peakOvr}
                            </text>

                            {/* Age axis labels */}
                            {[minAge, activeSandPeakConfig.peakStartAge, activeSandPeakConfig.peakEndAge, maxAge]
                              .filter((v, idx, arr) => v >= minAge && v <= maxAge && arr.indexOf(v) === idx)
                              .map((ageTick) => (
                                <text
                                  key={ageTick}
                                  x={xOf(ageTick)}
                                  y={h - 5}
                                  textAnchor="middle"
                                  fontSize="9"
                                  fill="var(--text-faint)"
                                  fontFamily="monospace"
                                >
                                  {ageTick}
                                </text>
                              ))}
                          </svg>
                        );
                      })()}
                      <div className="grid grid-cols-3 gap-2 pt-2.5 mt-1 border-t border-[var(--border-color)] text-center font-mono tabular-nums">
                        <div>
                          <div className="text-[9px] uppercase text-[var(--text-faint)]">Launch OVR</div>
                          <div className="text-xs font-black text-[var(--text-primary)]">{sandProjectedStartOvr}</div>
                        </div>
                        <div>
                          <div className="text-[9px] uppercase text-[var(--text-faint)]">Peak OVR</div>
                          <div className="text-xs font-black text-[var(--theme-accent)]">{activeSandPeakConfig.peakOvr}</div>
                        </div>
                        <div>
                          <div className="text-[9px] uppercase text-[var(--text-faint)]">Prime Span</div>
                          <div className="text-xs font-black text-[var(--text-primary)]">
                            {activeSandPeakConfig.peakEndAge - activeSandPeakConfig.peakStartAge + 1} yrs
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Boost Scales */}
                <div data-tour="sandbox-boosts" className="paper-bg  rounded-md p-5 border border-[var(--border-color)] shadow-inner">
                  <span className="text-[10.5px] font-black uppercase tracking-widest text-[var(--text-muted)] block mb-3">
                    Custom Timestream Attribute Boosts
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                    <div>
                      <div className="flex justify-between items-center text-[10px] mb-1">
                        <span className="font-bold text-[var(--text-muted)]">
                          DRIBBLING
                        </span>
                        <span className="text-blue-600 font-mono">
                          +{sandBoostDribbling}
                        </span>
                      </div>
                      <input
                        id="sand-boost-dribb"
                        type="range"
                        min="0"
                        max="19"
                        value={sandBoostDribbling}
                        onChange={(e) =>
                          setSandBoostDribbling(Number(e.target.value))
                        }
                        className="w-full accent-indigo-500 h-1 paper-darker rounded shadow-sm cursor-pointer"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between items-center text-[10px] mb-1">
                        <span className="font-bold text-[var(--text-muted)]">
                          FINISHING
                        </span>
                        <span className="text-blue-600 font-mono">
                          +{sandBoostFinishing}
                        </span>
                      </div>
                      <input
                        id="sand-boost-finish"
                        type="range"
                        min="0"
                        max="19"
                        value={sandBoostFinishing}
                        onChange={(e) =>
                          setSandBoostFinishing(Number(e.target.value))
                        }
                        className="w-full accent-indigo-500 h-1 paper-darker rounded shadow-sm cursor-pointer"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between items-center text-[10px] mb-1">
                        <span className="font-bold text-[var(--text-muted)]">PACE</span>
                        <span className="text-blue-600 font-mono">
                          +{sandBoostPace}
                        </span>
                      </div>
                      <input
                        id="sand-boost-pace"
                        type="range"
                        min="0"
                        max="19"
                        value={sandBoostPace}
                        onChange={(e) =>
                          setSandBoostPace(Number(e.target.value))
                        }
                        className="w-full accent-indigo-500 h-1 paper-darker rounded shadow-sm cursor-pointer"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between items-center text-[10px] mb-1">
                        <span className="font-bold text-[var(--text-muted)]">
                          PASSING
                        </span>
                        <span className="text-blue-600 font-mono">
                          +{sandBoostPassing}
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="19"
                        value={sandBoostPassing}
                        onChange={(e) =>
                          setSandBoostPassing(Number(e.target.value))
                        }
                        className="w-full accent-indigo-500 h-1 paper-darker rounded shadow-sm cursor-pointer"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between items-center text-[10px] mb-1">
                        <span className="font-bold text-[var(--text-muted)]">VISION</span>
                        <span className="text-blue-600 font-mono">
                          +{sandBoostVision}
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="19"
                        value={sandBoostVision}
                        onChange={(e) =>
                          setSandBoostVision(Number(e.target.value))
                        }
                        className="w-full accent-indigo-500 h-1 paper-darker rounded shadow-sm cursor-pointer"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between items-center text-[10px] mb-1">
                        <span className="font-bold text-[var(--text-muted)]">
                          STRENGTH
                        </span>
                        <span className="text-blue-600 font-mono">
                          +{sandBoostStrength}
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="19"
                        value={sandBoostStrength}
                        onChange={(e) =>
                          setSandBoostStrength(Number(e.target.value))
                        }
                        className="w-full accent-indigo-500 h-1 paper-darker rounded shadow-sm cursor-pointer"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between items-center text-[10px] mb-1">
                        <span className="font-bold text-[var(--text-muted)]">
                          LONGEVITY
                        </span>
                        <span className="text-blue-600 font-mono">
                          {sandBoostLongevity}
                        </span>
                      </div>
                      <input
                        id="sand-boost-longe"
                        type="range"
                        min="50"
                        max="99"
                        value={sandBoostLongevity}
                        onChange={(e) =>
                          setSandBoostLongevity(Number(e.target.value))
                        }
                        className="w-full accent-indigo-500 h-1 paper-darker rounded shadow-sm cursor-pointer"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between items-center text-[10px] mb-1">
                        <span className="font-bold text-[var(--text-muted)]">CLUTCH</span>
                        <span className="text-blue-600 font-mono">
                          {sandBoostClutch}
                        </span>
                      </div>
                      <input
                        id="sand-boost-clutch"
                        type="range"
                        min="50"
                        max="99"
                        value={sandBoostClutch}
                        onChange={(e) =>
                          setSandBoostClutch(Number(e.target.value))
                        }
                        className="w-full accent-indigo-500 h-1 paper-darker rounded shadow-sm cursor-pointer"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between items-center text-[10px] mb-1">
                        <span className="font-bold text-[var(--text-muted)]">
                          INJURY RISK
                        </span>
                        <span className="text-blue-600 font-mono">
                          {sandBoostInjury}%
                        </span>
                      </div>
                      <input
                        id="sand-boost-injury"
                        type="range"
                        min="10"
                        max="85"
                        value={sandBoostInjury}
                        onChange={(e) =>
                          setSandBoostInjury(Number(e.target.value))
                        }
                        className="w-full accent-indigo-500 h-1 paper-darker rounded shadow-sm cursor-pointer"
                      />
                    </div>
                  </div>
                </div>

                {/* Consequences Writing */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="text-[10px] font-black uppercase text-[var(--text-faint)] tracking-wider block mb-1">
                      Alternative Outcome Peak A
                    </label>
                    <textarea
                      id="sand-conseq-a"
                      value={sandConseqA}
                      onChange={(e) => setSandConseqA(e.target.value)}
                      rows={2}
                      className="w-full paper-bg  border border-[var(--border-color)] rounded-sm px-3 py-2.5 text-[var(--text-secondary)] focus:outline-none focus:border-[var(--border-color)] focus:ring-1 focus:ring-[#c4bca0] transition-all shadow-inner placeholder:text-[var(--text-faint)]"
                      placeholder="e.g. Creates a golden era..."
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase text-[var(--text-faint)] tracking-wider block mb-1">
                      Alternative Outcome Peak B
                    </label>
                    <textarea
                      id="sand-conseq-b"
                      value={sandConseqB}
                      onChange={(e) => setSandConseqB(e.target.value)}
                      rows={2}
                      className="w-full paper-bg  border border-[var(--border-color)] rounded-sm px-3 py-2.5 text-[var(--text-secondary)] focus:outline-none focus:border-[var(--border-color)] focus:ring-1 focus:ring-[#c4bca0] transition-all shadow-inner placeholder:text-[var(--text-faint)]"
                      placeholder="e.g. Destabilizes structural balances..."
                    />
                  </div>
                </div>

                {/* Launch Trigger */}
                <button
                  id="launch-sandbox-btn"
                  data-tour="sandbox-launch"
                  onClick={handleLaunchCustomWhatIf}
                  disabled={!sandPlayerName.trim() || !sandClub.trim()}
                  className="w-full py-4 bg-[var(--theme-accent)] text-white font-black text-xs tracking-[0.18em] uppercase rounded-md transition-all duration-200 border border-[var(--theme-accent)] hover:brightness-110 active:scale-[0.99] disabled:opacity-50 mt-5 shadow-sm cursor-pointer"
                >
                  <div className="flex items-center justify-center gap-2.5">
                    <Play className="w-4 h-4 fill-current" />
                    <span>Launch Sandbox Timeline</span>
                  </div>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Popular What-If Timelines Panel */}
        <div className="mb-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-[11px] font-black tracking-widest uppercase text-[var(--text-tertiary)] flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-[var(--text-tertiary)]" /> Popular What-If
                Timeline Thresholds
              </h3>
              <p className="text-[10.5px] text-[var(--text-muted)] mt-1 font-sans leading-relaxed">
                <strong className="text-amber-600">Pivotal Eras:</strong> What
                if Neymar never left Barcelona? What if Ronaldo joined Arsenal?
                What if Messi suffered a major injury in 2012? What if Guardiola
                never joined Manchester City? What if Lewandowski stayed at
                Dortmund? What if Bale avoided injuries? What if Mbappé joined
                Real Madrid in 2017?
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {PRESET_SCENARIOS.slice(0, 7).map((preset, idx) => {
              const borderHover =
                preset.player === "Neymar"
                  ? "hover:border-[var(--border-color)] hover:shadow-sm"
                  : preset.player === "Cristiano Ronaldo"
                    ? "hover:border-[var(--border-color)] hover:shadow-sm"
                    : preset.player === "Lionel Messi"
                      ? "hover:border-[var(--border-color)] hover:shadow-sm"
                      : preset.player === "Kevin De Bruyne"
                        ? "hover:border-[var(--border-color)] hover:shadow-sm"
                        : preset.player === "Robert Lewandowski"
                          ? "hover:border-[var(--border-color)] hover:shadow-sm"
                          : preset.player === "Gareth Bale"
                            ? "hover:border-[var(--border-color)] hover:shadow-sm"
                            : "hover:border-[var(--border-color)] hover:shadow-sm";

              return (
                <button
                  key={idx}
                  onClick={() => onWhatIf(preset)}
                  className={`paper-bg  border border-[var(--border-color)] rounded-sm p-3.5 text-left hover:paper-bg transition-all group flex flex-col justify-between min-h-[110px] relative overflow-hidden ${borderHover}`}
                >
                  <div className="absolute top-0 right-0 w-12 h-12 bg-[var(--bg-tertiary)] rounded-sm translate-x-4 -translate-y-4 group-hover:scale-150 transition-transform duration-300"></div>
                  <span className="text-[9px] font-black uppercase tracking-wider text-[var(--text-faint)] group-hover:text-[var(--text-primary)] transition-colors">
                    Epoch #{idx + 1} • {preset.whatIfTheme}
                  </span>
                  <p className="text-[11.5px] font-bold text-[var(--text-primary)] leading-normal group-hover:text-[var(--text-secondary)] group-active:scale-[0.98] transition-all my-1.5">
                    {preset.name}
                  </p>
                  <div className="flex items-center justify-between w-full mt-auto pt-1 border-t border-[var(--border-color)] text-[9px] font-extrabold uppercase tracking-widest text-[var(--text-muted)]">
                    <span>{preset.player}</span>
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-0.5 text-blue-600 text-[8px]">
                      Initiate <ChevronRight className="w-2.5 h-2.5" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Your Legacy So Far */}
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-4">
            <h3 className="text-[11px] font-mono font-black tracking-[0.2em] uppercase text-[var(--text-muted)] shrink-0">
              Your Legacy So Far
            </h3>
            <div className="h-px bg-[var(--border-color)] flex-1" />
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div
              data-tooltip="Total Major Trophies — Combined club & international silverware won across all completed Hall of Fame careers."
              className="paper-bg rounded-2xl p-4 sm:p-5 border border-[var(--border-color)] hover:border-indigo-500/50 transition-all duration-200 flex items-center gap-3.5 sm:gap-4 group shadow-2xs"
            >
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl paper-darker border border-[var(--border-color)] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <AccoladeTrophyGraphic type="champions_league" className="w-10 h-10 sm:w-12 sm:h-12" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-2xl sm:text-3xl font-black font-mono tabular-nums text-[var(--text-primary)] leading-none tracking-tight">
                  {totalTrophies.toLocaleString()}
                </div>
                <div className="text-[11px] font-semibold text-[var(--text-muted)] mt-1.5 truncate">
                  Trophies
                </div>
              </div>
            </div>

            <div
              data-tooltip="Ballon d'Ors — Total Golden Balls claimed across your saved Hall of Fame legends."
              className="paper-bg rounded-2xl p-4 sm:p-5 border border-[var(--border-color)] hover:border-amber-500/50 transition-all duration-200 flex items-center gap-3.5 sm:gap-4 group shadow-2xs"
            >
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl paper-darker border border-[var(--border-color)] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <AccoladeTrophyGraphic type="ballon_dor" className="w-10 h-10 sm:w-12 sm:h-12" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-2xl sm:text-3xl font-black font-mono tabular-nums text-[var(--text-primary)] leading-none tracking-tight">
                  {totalBallonDors.toLocaleString()}
                </div>
                <div className="text-[11px] font-semibold text-[var(--text-muted)] mt-1.5 truncate">
                  Ballon d&apos;Ors
                </div>
              </div>
            </div>

            <div
              data-tooltip="Career Goals — Cumulative senior club & international goals scored across your Hall of Fame archive."
              className="paper-bg rounded-2xl p-4 sm:p-5 border border-[var(--border-color)] hover:border-emerald-500/50 transition-all duration-200 flex items-center gap-3.5 sm:gap-4 group shadow-2xs"
            >
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl paper-darker border border-[var(--border-color)] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <AccoladeTrophyGraphic type="golden_boot" className="w-10 h-10 sm:w-12 sm:h-12" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-2xl sm:text-3xl font-black font-mono tabular-nums text-[var(--text-primary)] leading-none tracking-tight">
                  {totalGoals.toLocaleString()}
                </div>
                <div className="text-[11px] font-semibold text-[var(--text-muted)] mt-1.5 truncate">
                  Goals
                </div>
              </div>
            </div>

            <div
              data-tooltip="FIFA World Cups — International World Cup titles lifted across all completed careers."
              className="paper-bg rounded-2xl p-4 sm:p-5 border border-[var(--border-color)] hover:border-amber-500/50 transition-all duration-200 flex items-center gap-3.5 sm:gap-4 group shadow-2xs"
            >
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl paper-darker border border-[var(--border-color)] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <AccoladeTrophyGraphic type="world_cup" className="w-10 h-10 sm:w-12 sm:h-12" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-2xl sm:text-3xl font-black font-mono tabular-nums text-[var(--text-primary)] leading-none tracking-tight">
                  {totalWorldCups.toLocaleString()}
                </div>
                <div className="text-[11px] font-semibold text-[var(--text-muted)] mt-1.5 truncate">
                  World Cups
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Hall Of Fame preview */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-4 border-b border-[var(--border-color)] pb-4">
            <h3 className="text-[11px] font-black tracking-widest uppercase text-[var(--text-tertiary)]">
              Hall of Fame
            </h3>
            {onHOF && (
              <button
                onClick={() => setShowHallOfFameModal(true)}
                className="text-[10px] font-bold text-purple-600 hover:text-purple-700 flex items-center transition-colors uppercase tracking-[0.1em]"
              >
                View Full Rankings{" "}
                <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
              </button>
            )}
          </div>

          <div className="space-y-1">
            {displayTop3.map((item, idx) => (
              <div
                key={item.rank}
                className={`flex items-center gap-4 py-3 ${idx !== 2 ? "border-b border-[var(--border-color)]" : ""} px-2 hover:paper-darker rounded-sm transition-colors`}
              >
                <div
                  className={`w-6 h-6 rounded-sm flex items-center justify-center font-black text-[11px] ${item.rankColor} shadow-sm`}
                >
                  {item.rank}
                </div>
                <div className="w-9 h-9 rounded-sm paper-bg border border-[var(--border-color)] flex items-center justify-center shadow-inner overflow-hidden">
                  <User className="w-5 h-5 text-[var(--text-faint)] mt-1" />
                </div>
                <span className="text-[var(--text-secondary)] font-bold flex-1 text-sm">
                  {item.name}
                </span>
                <div className="flex flex-col items-end">
                  <span className="text-[8px] font-black uppercase text-purple-500 tracking-[0.1em] mb-0.5">
                    Goat Score
                  </span>
                  <span className="text-xl font-black text-purple-600 leading-none">
                    {item.score}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* New Career / Journey Setup Studio Modal */}
      <AnimatePresence>
        {setupMode !== "NONE" && (
          <motion.div
            key="career-setup-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setSetupMode("NONE")}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 lg:p-6 bg-black/78 overflow-hidden"
          >
            <motion.form
              key="career-setup-dialog"
              onSubmit={handleStart}
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, y: 18, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: 0.985 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-6xl h-[94dvh] sm:h-[88dvh] max-h-[860px] paper-bg border border-[var(--border-color)] rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden"
            >
              {/* Top Studio Header Bar */}
              <div className="px-4 sm:px-6 py-3.5 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] flex items-center justify-between gap-3 shrink-0">
                <div className="min-w-0">
                  <div className="text-[10px] font-mono font-bold uppercase tracking-[0.18em] text-[var(--theme-accent)]">
                    {setupMode === "DRAFT" ? "Legend Draft Setup" : "Career Journey Setup"}
                  </div>
                  <h2 className="text-lg sm:text-2xl font-display font-black uppercase tracking-tight text-[var(--text-primary)] leading-tight truncate">
                    Create Your Prospect
                  </h2>
                </div>

                {/* Desktop 3-Step Segmented Switcher */}
                <div className="hidden md:flex items-center p-1 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] gap-1 shrink-0">
                  {(
                    [
                      { id: "identity", num: "01", label: "Identity & Build" },
                      { id: "appearance", num: "02", label: "Appearance" },
                      { id: "career", num: "03", label: "Style & Era" },
                    ] as const
                  ).map((step) => {
                    const active = setupStep === step.id;
                    return (
                      <button
                        key={step.id}
                        type="button"
                        onClick={() => setSetupStep(step.id)}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                          active
                            ? "bg-[var(--text-primary)] text-[var(--bg-primary)] shadow-xs"
                            : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                        }`}
                      >
                        <span className="font-mono text-[10px] opacity-70">{step.num}</span>
                        <span>{step.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Right Utility Controls */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleRandomize}
                    title="Randomize full player profile"
                    className="h-9 px-3 rounded-lg bg-[var(--bg-primary)] hover:bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer"
                  >
                    <Dices className="w-3.5 h-3.5 text-[var(--theme-accent)] shrink-0" />
                    <span className="hidden sm:inline">Randomize</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSetupMode("NONE")}
                    aria-label="Close setup"
                    className="w-9 h-9 rounded-lg flex items-center justify-center bg-[var(--bg-primary)] hover:bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Mobile / Tablet Compact Step Strip */}
              <div className="md:hidden px-4 py-2 border-b border-[var(--border-color)] bg-[var(--bg-primary)] flex items-center gap-1.5 shrink-0">
                {(
                  [
                    { id: "identity", num: "1", label: "Identity" },
                    { id: "appearance", num: "2", label: "Look" },
                    { id: "career", num: "3", label: "Style & Era" },
                  ] as const
                ).map((step) => {
                  const active = setupStep === step.id;
                  return (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => setSetupStep(step.id)}
                      className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer border ${
                        active
                          ? "bg-[var(--text-primary)] text-[var(--bg-primary)] border-[var(--text-primary)]"
                          : "bg-[var(--bg-secondary)] text-[var(--text-muted)] border-[var(--border-color)]"
                      }`}
                    >
                      <span className="font-mono text-[10px] opacity-75">{step.num}.</span>
                      <span>{step.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Split-Pane Main Workspace */}
              <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
                {/* LEFT COLUMN: Active Setup Step Form */}
                <div
                  ref={setupScrollRef}
                  className="lg:col-span-8 overflow-y-auto custom-scrollbar p-4 sm:p-6 space-y-6 overscroll-contain"
                  style={{ WebkitOverflowScrolling: "touch" }}
                >
                  <AnimatePresence mode="wait">
                    {/* STEP 1: IDENTITY & PHYSICAL BUILD */}
                    {setupStep === "identity" && (
                      <motion.div
                        key="step-identity"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.16 }}
                        className="space-y-6"
                      >
                        {/* Player Bio Row */}
                        <div>
                          <div className="flex items-center justify-between mb-3">
                            <h3 className="text-xs font-mono font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                              Player Profile
                            </h3>
                            <span className="text-[11px] text-[var(--text-faint)]">
                              Required to register contract
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                            <div className="sm:col-span-6 bg-[var(--bg-secondary)] border border-[var(--border-color)] focus-within:border-[var(--theme-accent)] rounded-xl px-3.5 py-2.5 transition-colors">
                              <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-[var(--text-muted)] mb-1">
                                Full Name
                              </label>
                              <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="e.g. Amine Mahdi"
                                className="w-full bg-transparent border-none p-0 text-[var(--text-primary)] font-bold text-base focus:ring-0 focus:outline-none placeholder:text-[var(--text-faint)]"
                              />
                            </div>

                            <div className="sm:col-span-4 bg-[var(--bg-secondary)] border border-[var(--border-color)] focus-within:border-[var(--theme-accent)] rounded-xl px-3.5 py-2.5 transition-colors">
                              <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-[var(--text-muted)] mb-1">
                                Origin Path
                              </label>
                              <CustomSelect
                                value={origin}
                                onChange={(val: any) => setOrigin(val)}
                                options={[
                                  "Local Academy",
                                  "Elite Youth Academy",
                                  "Street Football",
                                  "Semi-Pro Club",
                                  "School Football",
                                  "University Football",
                                ]}
                                className="w-full text-[var(--text-primary)] font-semibold text-sm"
                              />
                            </div>

                            <div className="sm:col-span-2 bg-[var(--bg-secondary)] border border-[var(--border-color)] focus-within:border-[var(--theme-accent)] rounded-xl px-3.5 py-2.5 transition-colors">
                              <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-[var(--text-muted)] mb-1">
                                Shirt #
                              </label>
                              <div className="flex items-center gap-1">
                                <span className="text-[var(--text-faint)] font-mono text-sm">#</span>
                                <input
                                  type="text"
                                  value={playerNumber}
                                  onChange={(e) =>
                                    setPlayerNumber(e.target.value.replace(/\D/g, "").slice(0, 2))
                                  }
                                  placeholder="10"
                                  className="w-full bg-transparent border-none p-0 text-[var(--text-primary)] font-mono font-bold text-base focus:ring-0 focus:outline-none placeholder:text-[var(--text-faint)] tabular-nums"
                                />
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                            <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-xl px-3.5 py-2.5 relative hover:z-[60] focus-within:z-[60]">
                              <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-[var(--text-muted)] mb-1">
                                Primary Nationality
                              </label>
                              <div className="flex items-center gap-2">
                                <Globe className="w-4 h-4 text-[var(--theme-accent)] shrink-0" />
                                <CustomSelect
                                  value={nation}
                                  onChange={setNation}
                                  options={Object.entries(continents)
                                    .flatMap(([group, nats]) =>
                                      nats.map((n) => ({ label: n, value: n, group })),
                                    )
                                    .sort((a, b) => a.label.localeCompare(b.label))}
                                  className="w-full text-[var(--text-primary)] font-semibold text-sm"
                                />
                              </div>
                            </div>

                            <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-xl px-3.5 py-2.5 relative hover:z-[55] focus-within:z-[55]">
                              <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-[var(--text-muted)] mb-1">
                                Dual Nationality <span className="opacity-60 font-normal normal-case">(Optional)</span>
                              </label>
                              <div className="flex items-center gap-2">
                                <Globe className="w-4 h-4 text-[var(--text-faint)] shrink-0" />
                                <CustomSelect
                                  value={secondNation || "None"}
                                  onChange={(val) => setSecondNation(val === "None" ? "" : val)}
                                  options={[
                                    { label: "None", value: "None", group: "Settings" },
                                    ...Object.entries(continents)
                                      .flatMap(([group, nats]) =>
                                        nats.map((n) => ({ label: n, value: n, group })),
                                      )
                                      .sort((a, b) => a.label.localeCompare(b.label)),
                                  ]}
                                  className="w-full text-[var(--text-primary)] font-semibold text-sm"
                                />
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Position Selector Grid */}
                        <div>
                          <div className="flex items-center justify-between mb-2.5">
                            <h3 className="text-xs font-mono font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                              Primary Position
                            </h3>
                            <span className="text-xs font-mono font-bold text-[var(--theme-accent)]">
                              {position}
                            </span>
                          </div>
                          <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
                            {[
                              "ST",
                              "LW",
                              "RW",
                              "CAM",
                              "CM",
                              "CDM",
                              "LB",
                              "RB",
                              "CB",
                              "GK",
                            ].map((pos) => {
                              const active = position === pos;
                              return (
                                <button
                                  key={pos}
                                  type="button"
                                  onClick={() => setPosition(pos)}
                                  className={`py-2.5 rounded-lg text-xs font-mono font-bold border transition-all cursor-pointer ${
                                    active
                                      ? "bg-[var(--text-primary)] text-[var(--bg-primary)] border-[var(--text-primary)] shadow-xs"
                                      : "bg-[var(--bg-secondary)] text-[var(--text-secondary)] border-[var(--border-color)] hover:border-[var(--theme-accent)]"
                                  }`}
                                >
                                  {pos}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Physical Profile & Mentality */}
                        <div>
                          <h3 className="text-xs font-mono font-bold uppercase tracking-[0.14em] text-[var(--text-muted)] mb-2.5">
                            Physical Profile &amp; Mentality
                          </h3>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {/* Height Slider */}
                            <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-xl p-3.5">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[var(--text-muted)]">
                                  Height
                                </span>
                                <span className="text-sm font-mono font-bold text-[var(--text-primary)] tabular-nums">
                                  {height} cm
                                </span>
                              </div>
                              <input
                                type="range"
                                value={height}
                                onChange={(e) => {
                                  const h = Number(e.target.value) || 180;
                                  setHeight(h);
                                  let minW = h - 125;
                                  let maxW = h - 75;
                                  if (bodyShape === "Lean") {
                                    minW = h - 130;
                                    maxW = h - 85;
                                  } else if (bodyShape === "Stocky") {
                                    minW = h - 115;
                                    maxW = h - 65;
                                  }
                                  setWeight(Math.floor((minW + maxW) / 2));
                                }}
                                min="150"
                                max="210"
                                className="w-full accent-[var(--theme-accent)] bg-[var(--bg-tertiary)] h-1.5 rounded-full appearance-none outline-none"
                              />
                            </div>

                            {/* Weight Slider */}
                            <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-xl p-3.5">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[var(--text-muted)]">
                                  Weight
                                </span>
                                <span className="text-sm font-mono font-bold text-[var(--text-primary)] tabular-nums">
                                  {weight} kg
                                </span>
                              </div>
                              <input
                                type="range"
                                value={weight}
                                onChange={(e) => setWeight(Number(e.target.value) || 70)}
                                min={
                                  bodyShape === "Lean"
                                    ? height - 130
                                    : bodyShape === "Stocky"
                                      ? height - 115
                                      : height - 125
                                }
                                max={
                                  bodyShape === "Lean"
                                    ? height - 85
                                    : bodyShape === "Stocky"
                                      ? height - 65
                                      : height - 75
                                }
                                className="w-full accent-[var(--theme-accent)] bg-[var(--bg-tertiary)] h-1.5 rounded-full appearance-none outline-none"
                              />
                            </div>

                            {/* Preferred Foot */}
                            <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-xl p-3.5">
                              <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-[var(--text-muted)] mb-2">
                                Preferred Foot
                              </label>
                              <div className="grid grid-cols-3 gap-1.5">
                                {(["Left", "Right", "Both"] as const).map((foot) => (
                                  <button
                                    key={foot}
                                    type="button"
                                    onClick={() => setPreferredFoot(foot)}
                                    className={`py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                                      preferredFoot === foot
                                        ? "bg-[var(--text-primary)] text-[var(--bg-primary)] border-[var(--text-primary)]"
                                        : "bg-[var(--bg-primary)] text-[var(--text-muted)] border-[var(--border-color)] hover:text-[var(--text-primary)]"
                                    }`}
                                  >
                                    {foot}
                                  </button>
                                ))}
                              </div>
                            </div>

                            {/* Body Shape */}
                            <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-xl p-3.5">
                              <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-[var(--text-muted)] mb-2">
                                Frame Build
                              </label>
                              <div className="grid grid-cols-3 gap-1.5">
                                {(["Lean", "Average", "Stocky"] as const).map((shape) => (
                                  <button
                                    key={shape}
                                    type="button"
                                    onClick={() => {
                                      setBodyShape(shape);
                                      let minW = height - 125;
                                      let maxW = height - 75;
                                      if (shape === "Lean") {
                                        minW = height - 130;
                                        maxW = height - 85;
                                      } else if (shape === "Stocky") {
                                        minW = height - 115;
                                        maxW = height - 65;
                                      }
                                      setWeight(Math.floor((minW + maxW) / 2));
                                    }}
                                    className={`py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                                      bodyShape === shape
                                        ? "bg-[var(--text-primary)] text-[var(--bg-primary)] border-[var(--text-primary)]"
                                        : "bg-[var(--bg-primary)] text-[var(--text-muted)] border-[var(--border-color)] hover:text-[var(--text-primary)]"
                                    }`}
                                  >
                                    {shape}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>

                          {/* Personality Row */}
                          <div className="mt-3 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-xl p-3.5">
                            <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-[var(--text-muted)] mb-2">
                              Personality Archetype
                            </label>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                              {(
                                [
                                  "Professional",
                                  "Maverick",
                                  "Leader",
                                  "Ambitious",
                                  "Loyalist",
                                  "Showboat",
                                  "Temperamental",
                                  "Enigma",
                                ] as const
                              ).map((pers) => (
                                <button
                                  key={pers}
                                  type="button"
                                  onClick={() => setPersonality(pers)}
                                  className={`py-1.5 px-2.5 rounded-lg text-xs font-semibold border transition-colors text-center truncate cursor-pointer ${
                                    personality === pers
                                      ? "bg-[var(--text-primary)] text-[var(--bg-primary)] border-[var(--text-primary)]"
                                      : "bg-[var(--bg-primary)] text-[var(--text-secondary)] border-[var(--border-color)] hover:border-[var(--theme-accent)]"
                                  }`}
                                >
                                  {pers}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Journey Lifestyle Mode Toggle */}
                        {setupMode === "JOURNEY" && (
                          <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-xl p-4 flex items-center justify-between gap-4">
                            <div className="flex items-start gap-3 min-w-0">
                              <div className="w-9 h-9 rounded-lg bg-[var(--bg-primary)] border border-[var(--border-color)] flex items-center justify-center shrink-0">
                                <Palmtree className="w-4 h-4 text-emerald-500" />
                              </div>
                              <div className="min-w-0">
                                <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                                  Off-Pitch Lifestyle Mode
                                </div>
                                <p className="text-xs text-[var(--text-muted)] leading-snug mt-0.5">
                                  Include family milestones, investments, cars, and personal story events alongside matches.
                                </p>
                              </div>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer shrink-0">
                              <input
                                type="checkbox"
                                className="sr-only peer"
                                checked={lifestyleEnabled}
                                onChange={(e) => setLifestyleEnabled(e.target.checked)}
                              />
                              <div className="w-11 h-6 bg-[var(--bg-tertiary)] border border-[var(--border-color)] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-5 after:content-[''] after:absolute after:top-[3px] after:left-[3px] after:bg-white after:rounded-full after:h-[18px] after:w-[18px] after:shadow-xs after:transition-all peer-checked:bg-emerald-500 peer-checked:border-emerald-500" />
                            </label>
                          </div>
                        )}
                      </motion.div>
                    )}

                    {/* STEP 2: APPEARANCE & AVATAR STUDIO */}
                    {setupStep === "appearance" && (
                      <motion.div
                        key="step-appearance"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.16 }}
                        className="space-y-5"
                      >
                        <div ref={appearanceTopRef} className="flex items-center justify-between gap-3">
                          <div className="inline-flex items-center p-1 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] gap-1">
                            <button
                              type="button"
                              onClick={() => setAvatarTab("hair_skin")}
                              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                                avatarTab === "hair_skin"
                                  ? "bg-[var(--text-primary)] text-[var(--bg-primary)]"
                                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                              }`}
                            >
                              Hair &amp; Skin
                            </button>
                            <button
                              type="button"
                              onClick={() => setAvatarTab("eyes_expression")}
                              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                                avatarTab === "eyes_expression"
                                  ? "bg-[var(--text-primary)] text-[var(--bg-primary)]"
                                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                              }`}
                            >
                              Face &amp; Gear
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              const skins = [
                                "fair",
                                "pale",
                                "tanned",
                                "olive",
                                "light-brown",
                                "golden",
                                "bronzed",
                                "dark-brown",
                                "black",
                                "espresso",
                              ];
                              const styles = [
                                "none",
                                "short-crop",
                                "buzzcut",
                                "messy-fringe",
                                "pompadour",
                                "undercut",
                                "afro",
                                "long-locks",
                                "dreadlocks",
                                "topknot",
                                "braids",
                                "curly-fade",
                                "slicked-back",
                                "mullet",
                                "mohawk",
                                "spiky",
                                "surfer-shag",
                                "top-bun",
                              ];
                              const colors = [
                                "brown",
                                "black",
                                "blonde",
                                "golden-blonde",
                                "red",
                                "gray",
                                "white",
                                "platinum",
                              ];
                              const brows = [
                                "normal",
                                "thick",
                                "thin",
                                "determined",
                                "angry",
                                "notched",
                                "monobrow",
                              ];
                              const eyesList = [
                                "normal",
                                "serious",
                                "happy",
                                "determined",
                                "focused",
                                "wink",
                                "star-eyes",
                                "glowing-blue",
                              ];
                              const beardList = [
                                "none",
                                "stubble",
                                "beard",
                                "mustache",
                                "goatee",
                                "heavy-beard",
                                "handlebar",
                                "mutton-chops",
                                "horseshoe",
                              ];
                              const mouthList = [
                                "smile",
                                "neutral",
                                "determined",
                                "grin",
                                "smirk",
                                "chewing-gum",
                                "shouting",
                                "tongue-out",
                              ];
                              const subtleGear = [
                                "headband",
                                "retro-headband",
                                "ear-studs",
                                "double-ear-studs",
                                "bandage",
                                "eye-tape",
                                "neck-warmer",
                                "classic-glasses",
                                "gold-chain",
                              ];
                              const pickedAccessory =
                                Math.random() < 0.82
                                  ? "none"
                                  : subtleGear[Math.floor(Math.random() * subtleGear.length)];
                              const bodyList = ["slim", "lean", "athletic", "broad", "stocky", "muscular", "titan"] as const;
                              const shoulderList = ["narrow", "standard", "wide", "broad"] as const;
                              const neckList = ["slender", "balanced", "thick", "power"] as const;
                              const chestList = ["compact", "athletic", "broad", "heavy"] as const;
                              const faceList = ["oval", "chiseled", "athletic-taper", "square", "rugged", "diamond", "heart", "broad", "narrow", "round"] as const;
                              const jawList = ["soft", "natural", "defined", "razor"] as const;
                              const cheekList = ["soft", "balanced", "high", "sculpted"] as const;
                              const browThickList = ["light", "natural", "bold", "heavy"] as const;
                              const lipFullList = ["thin", "balanced", "full"] as const;

                              setAvatar({
                                ...avatar,
                                skin: skins[Math.floor(Math.random() * skins.length)] as any,
                                faceShape: faceList[Math.floor(Math.random() * faceList.length)] as any,
                                bodyShape: bodyList[Math.floor(Math.random() * bodyList.length)] as any,
                                shoulderWidth: shoulderList[Math.floor(Math.random() * shoulderList.length)] as any,
                                neckBuild: neckList[Math.floor(Math.random() * neckList.length)] as any,
                                chestBuild: chestList[Math.floor(Math.random() * chestList.length)] as any,
                                jawDefinition: jawList[Math.floor(Math.random() * jawList.length)] as any,
                                cheekStructure: cheekList[Math.floor(Math.random() * cheekList.length)] as any,
                                browThickness: browThickList[Math.floor(Math.random() * browThickList.length)] as any,
                                lipFullness: lipFullList[Math.floor(Math.random() * lipFullList.length)] as any,
                                hairStyle: styles[Math.floor(Math.random() * styles.length)] as any,
                                hairColor: colors[Math.floor(Math.random() * colors.length)] as any,
                                eyebrows: brows[Math.floor(Math.random() * brows.length)] as any,
                                eyes: eyesList[Math.floor(Math.random() * eyesList.length)] as any,
                                facialHair: beardList[Math.floor(Math.random() * beardList.length)] as any,
                                mouth: mouthList[Math.floor(Math.random() * mouthList.length)] as any,
                                accessory: pickedAccessory as any,
                              });
                            }}
                            className="px-3 py-1.5 rounded-lg bg-[var(--bg-secondary)] hover:bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5 cursor-pointer"
                          >
                            <Dices className="w-3.5 h-3.5 text-[var(--theme-accent)]" />
                            Random Look
                          </button>
                        </div>

                        {/* Mobile sticky compact avatar preview */}
                        <div className="lg:hidden sticky top-0 z-20 flex items-center gap-3 p-2.5 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] shadow-sm">
                          <div className="w-14 h-14 flex items-center justify-center shrink-0">
                            <PlayerAvatar avatarOpts={avatar} nationName={nation} size={56} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="font-bold text-sm text-[var(--text-primary)] truncate">
                              {name.trim() || "Unnamed Prospect"}
                            </div>
                            <div className="text-[11px] text-[var(--text-muted)] truncate">
                              {position} · {nation} · {(avatar.faceShape || "oval").replace(/^\w/, (c) => c.toUpperCase())} face
                            </div>
                          </div>
                        </div>

                        {avatarTab === "hair_skin" ? (
                          <div className="space-y-5">
                            {/* Skin Tone */}
                            <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-xl p-4">
                              <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-[var(--text-muted)] mb-2.5">
                                Skin Tone
                              </label>
                              <div className="flex flex-wrap gap-2">
                                {[
                                  { value: "pale", label: "Pale Porcelain", hex: "#fff0e5" },
                                  { value: "fair", label: "Rosy Fair", hex: "#ffdcc4" },
                                  { value: "olive", label: "Mediterranean Olive", hex: "#d2b48c" },
                                  { value: "tanned", label: "Tanned", hex: "#ec975d" },
                                  { value: "golden", label: "Golden", hex: "#e2a440" },
                                  { value: "light-brown", label: "Caramel", hex: "#c68642" },
                                  { value: "bronzed", label: "Sun-kissed Bronze", hex: "#b87d4b" },
                                  { value: "dark-brown", label: "Bronze Dark", hex: "#8d5524" },
                                  { value: "black", label: "Rich Black", hex: "#472211" },
                                  { value: "espresso", label: "Deep Espresso", hex: "#2a1409" },
                                  { value: "blue-avatar", label: "Cyberpunk Blue", hex: "#38bdf8" },
                                  { value: "alien-green", label: "Sci-Fi Green", hex: "#4ade80" },
                                ].map((item) => (
                                  <button
                                    key={item.value}
                                    type="button"
                                    onClick={() => setAvatar({ ...avatar, skin: item.value as any })}
                                    className={`w-8 h-8 rounded-lg flex items-center justify-center border-2 transition-all cursor-pointer ${
                                      avatar.skin === item.value
                                        ? "border-[var(--theme-accent)] scale-110 shadow-md"
                                        : "border-black/15 hover:scale-105"
                                    }`}
                                    style={{ backgroundColor: item.hex }}
                                    title={item.label}
                                  >
                                    {avatar.skin === item.value && (
                                      <span className="w-2 h-2 rounded-full bg-white ring-1 ring-black/40" />
                                    )}
                                  </button>
                                ))}
                              </div>
                            </div>

                            {/* Facial & Body Build Structure */}
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                              {[
                                {
                                  label: "Body Build",
                                  val: avatar.bodyShape || "athletic",
                                  key: "bodyShape",
                                  opts: ["slim", "lean", "athletic", "broad", "stocky", "muscular", "titan"],
                                },
                                {
                                  label: "Shoulders",
                                  val: avatar.shoulderWidth || "standard",
                                  key: "shoulderWidth",
                                  opts: ["narrow", "standard", "wide", "broad"],
                                },
                                {
                                  label: "Chest Frame",
                                  val: avatar.chestBuild || "athletic",
                                  key: "chestBuild",
                                  opts: ["compact", "athletic", "broad", "heavy"],
                                },
                                {
                                  label: "Neck Build",
                                  val: avatar.neckBuild || "balanced",
                                  key: "neckBuild",
                                  opts: ["slender", "balanced", "thick", "power"],
                                },
                                {
                                  label: "Face Shape",
                                  val: avatar.faceShape || "oval",
                                  key: "faceShape",
                                  opts: ["oval", "chiseled", "athletic-taper", "square", "rugged", "broad", "diamond", "heart", "narrow", "triangle", "rectangle", "round"],
                                },
                                {
                                  label: "Jawline",
                                  val: avatar.jawDefinition || "natural",
                                  key: "jawDefinition",
                                  opts: ["soft", "natural", "defined", "razor"],
                                },
                                {
                                  label: "Cheekbones",
                                  val: avatar.cheekStructure || "balanced",
                                  key: "cheekStructure",
                                  opts: ["soft", "balanced", "high", "sculpted"],
                                },
                                {
                                  label: "Nose",
                                  val: avatar.noseShape || "straight",
                                  key: "noseShape",
                                  opts: ["straight", "roman", "button", "wide", "pointed", "aquiline", "upturned", "broad"],
                                },
                                {
                                  label: "Ears",
                                  val: avatar.earShape || "normal",
                                  key: "earShape",
                                  opts: ["normal", "pointed", "large", "small", "cauliflower"],
                                },
                                {
                                  label: "Kit Fit",
                                  val: avatar.jerseyFit || "standard",
                                  key: "jerseyFit",
                                  opts: ["slim-pro", "standard", "retro-loose"],
                                },
                              ].map((field) => (
                                <div
                                  key={field.key}
                                  className="bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-xl px-3 py-2.5"
                                >
                                  <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-[var(--text-muted)] mb-1">
                                    {field.label}
                                  </label>
                                  <select
                                    value={field.val}
                                    onChange={(e) =>
                                      setAvatar({
                                        ...avatar,
                                        [field.key]: e.target.value as any,
                                      })
                                    }
                                    className="w-full bg-transparent text-[var(--text-primary)] text-xs font-semibold focus:outline-none capitalize cursor-pointer"
                                  >
                                    {field.opts.map((opt) => (
                                      <option
                                        key={opt}
                                        value={opt}
                                        className="bg-[var(--bg-secondary)] text-[var(--text-primary)] capitalize"
                                      >
                                        {opt.replace("-", " ")}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              ))}
                            </div>

                            {/* Hair Style */}
                            <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-xl p-4">
                              <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-[var(--text-muted)] mb-2.5">
                                Hair Style
                              </label>
                              <div
                                ref={menuHairGridRef}
                                className="grid grid-cols-3 sm:grid-cols-4 gap-1.5 max-h-44 overflow-y-auto custom-scrollbar pr-1"
                              >
                                {[
                                  { value: "none", label: "Bald" },
                                  { value: "short-crop", label: "Short Crop" },
                                  { value: "buzzcut", label: "Buzzcut" },
                                  { value: "messy-fringe", label: "Messy Fringe" },
                                  { value: "pompadour", label: "Pompadour" },
                                  { value: "undercut", label: "Undercut" },
                                  { value: "afro", label: "Afro" },
                                  { value: "long-locks", label: "Long Locks" },
                                  { value: "dreadlocks", label: "Dreadlocks" },
                                  { value: "topknot", label: "Topknot" },
                                  { value: "braids", label: "Braids" },
                                  { value: "curly-fade", label: "Curly Fade" },
                                  { value: "slicked-back", label: "Slicked Back" },
                                  { value: "mullet", label: "Mullet" },
                                  { value: "mohawk", label: "Mohawk" },
                                  { value: "spiky", label: "Spiky Cut" },
                                  { value: "surfer-shag", label: "Surfer Shag" },
                                  { value: "top-bun", label: "Top Bun" },
                                  { value: "bowl-cut", label: "Bowl Cut" },
                                  { value: "classic-part", label: "Classic Part" },
                                  { value: "shaved-sides", label: "Shaved Sides" },
                                  { value: "wild-mane", label: "Wild Mane" },
                                  { value: "textured-crop", label: "Textured Crop" },
                                ].map((item) => (
                                  <button
                                    key={item.value}
                                    type="button"
                                    data-hair-id={item.value}
                                    onClick={() =>
                                      setAvatar({ ...avatar, hairStyle: item.value as any })
                                    }
                                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors text-left truncate cursor-pointer ${
                                      avatar.hairStyle === item.value
                                        ? "bg-[var(--text-primary)] text-[var(--bg-primary)] border-[var(--text-primary)]"
                                        : "bg-[var(--bg-primary)] text-[var(--text-secondary)] border-[var(--border-color)] hover:border-[var(--theme-accent)]"
                                    }`}
                                  >
                                    {item.label}
                                  </button>
                                ))}
                              </div>
                            </div>

                            {/* Hair Color */}
                            <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-xl p-4">
                              <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-[var(--text-muted)] mb-2.5">
                                Hair Color
                              </label>
                              <div className="flex flex-wrap gap-2">
                                {[
                                  { value: "black", label: "Black", hex: "#111111" },
                                  { value: "brown", label: "Brown", hex: "#5C4033" },
                                  { value: "blonde", label: "Blonde", hex: "#D4AF37" },
                                  { value: "golden-blonde", label: "Golden Blonde", hex: "#FACC15" },
                                  { value: "red", label: "Ginger", hex: "#C04000" },
                                  { value: "gray", label: "Gray", hex: "#888888" },
                                  { value: "white", label: "White", hex: "#F0F0F0" },
                                  { value: "platinum", label: "Platinum", hex: "#E5E4E2" },
                                  { value: "neon-blue", label: "Neon Blue", hex: "#00D2FF" },
                                  { value: "neon-green", label: "Neon Green", hex: "#39FF14" },
                                  { value: "neon-pink", label: "Neon Pink", hex: "#ec4899" },
                                  { value: "neon-purple", label: "Electric Violet", hex: "#a855f7" },
                                  { value: "emerald-green", label: "Emerald Green", hex: "#047857" },
                                  { value: "burgundy", label: "Burgundy", hex: "#800020" },
                                  { value: "rose-gold", label: "Rose Gold", hex: "#B76E79" },
                                  { value: "silver", label: "Silver Fox", hex: "#C0C0C0" },
                                ].map((item) => (
                                  <button
                                    key={item.value}
                                    type="button"
                                    onClick={() =>
                                      setAvatar({ ...avatar, hairColor: item.value as any })
                                    }
                                    className={`w-7 h-7 rounded-lg flex items-center justify-center border-2 transition-all cursor-pointer ${
                                      avatar.hairColor === item.value
                                        ? "border-[var(--theme-accent)] scale-110 shadow-md"
                                        : "border-black/20 hover:scale-105"
                                    }`}
                                    style={{ backgroundColor: item.hex }}
                                    title={item.label}
                                  >
                                    {avatar.hairColor === item.value && (
                                      <span className="w-1.5 h-1.5 rounded-full bg-white ring-1 ring-black/50" />
                                    )}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-5">
                            {/* Facial Hair */}
                            <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-xl p-4">
                              <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-[var(--text-muted)] mb-2.5">
                                Facial Hair
                              </label>
                              <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                                {[
                                  { value: "none", label: "Clean" },
                                  { value: "stubble", label: "Stubble" },
                                  { value: "designer-stubble", label: "Designer" },
                                  { value: "beard", label: "Beard" },
                                  { value: "full-beard", label: "Full Beard" },
                                  { value: "mustache", label: "Stache" },
                                  { value: "chevron-mustache", label: "Chevron" },
                                  { value: "goatee", label: "Goatee" },
                                  { value: "french-beard", label: "French" },
                                  { value: "soul-patch", label: "Soul Patch" },
                                  { value: "heavy-beard", label: "Heavy" },
                                  { value: "handlebar", label: "Handlebar" },
                                  { value: "mutton-chops", label: "Sideburns" },
                                  { value: "horseshoe", label: "Horseshoe" },
                                ].map((item) => (
                                  <button
                                    key={item.value}
                                    type="button"
                                    onClick={() =>
                                      setAvatar({ ...avatar, facialHair: item.value as any })
                                    }
                                    className={`px-2 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors text-center truncate cursor-pointer ${
                                      avatar.facialHair === item.value
                                        ? "bg-[var(--text-primary)] text-[var(--bg-primary)] border-[var(--text-primary)]"
                                        : "bg-[var(--bg-primary)] text-[var(--text-secondary)] border-[var(--border-color)] hover:border-[var(--theme-accent)]"
                                    }`}
                                  >
                                    {item.label}
                                  </button>
                                ))}
                              </div>
                            </div>

                            {/* Eye Color */}
                            <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-xl p-4">
                              <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-[var(--text-muted)] mb-2.5">
                                Eye Color
                              </label>
                              <div className="flex flex-wrap gap-2">
                                {[
                                  { value: "blue", hex: "#3b82f6" },
                                  { value: "brown", hex: "#78350f" },
                                  { value: "green", hex: "#16a34a" },
                                  { value: "hazel", hex: "#d97706" },
                                  { value: "gray", hex: "#64748b" },
                                  { value: "red", hex: "#dc2626" },
                                  { value: "purple", hex: "#a855f7" },
                                ].map((item) => (
                                  <button
                                    key={item.value}
                                    type="button"
                                    onClick={() =>
                                      setAvatar({ ...avatar, eyeColor: item.value as any })
                                    }
                                    className={`w-7 h-7 rounded-lg flex items-center justify-center border-2 transition-all cursor-pointer ${
                                      avatar.eyeColor === item.value
                                        ? "border-[var(--theme-accent)] scale-110 shadow-md"
                                        : "border-black/20 hover:scale-105"
                                    }`}
                                    style={{ backgroundColor: item.hex }}
                                  >
                                    {avatar.eyeColor === item.value && (
                                      <span className="w-1.5 h-1.5 rounded-full bg-white ring-1 ring-black/50" />
                                    )}
                                  </button>
                                ))}
                              </div>
                            </div>

                            {/* Eyes, Eyebrows, Mouth, Gear */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-xl px-3.5 py-2.5">
                                <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-[var(--text-muted)] mb-1">
                                  Eyes Look
                                </label>
                                <select
                                  value={avatar.eyes}
                                  onChange={(e) =>
                                    setAvatar({ ...avatar, eyes: e.target.value as any })
                                  }
                                  className="w-full bg-transparent text-[var(--text-primary)] text-xs font-semibold focus:outline-none capitalize cursor-pointer"
                                >
                                  {[
                                    "normal",
                                    "serious",
                                    "happy",
                                    "determined",
                                    "focused",
                                    "wink",
                                    "star-eyes",
                                    "glowing-blue",
                                  ].map((e) => (
                                    <option
                                      key={e}
                                      value={e}
                                      className="bg-[var(--bg-secondary)] text-[var(--text-primary)] capitalize"
                                    >
                                      {e.replace("-", " ")}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-xl px-3.5 py-2.5">
                                <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-[var(--text-muted)] mb-1">
                                  Eyebrows
                                </label>
                                <select
                                  value={avatar.eyebrows}
                                  onChange={(e) =>
                                    setAvatar({ ...avatar, eyebrows: e.target.value as any })
                                  }
                                  className="w-full bg-transparent text-[var(--text-primary)] text-xs font-semibold focus:outline-none capitalize cursor-pointer"
                                >
                                  {[
                                    "normal",
                                    "thick",
                                    "thin",
                                    "determined",
                                    "angry",
                                    "notched",
                                    "monobrow",
                                  ].map((eb) => (
                                    <option
                                      key={eb}
                                      value={eb}
                                      className="bg-[var(--bg-secondary)] text-[var(--text-primary)] capitalize"
                                    >
                                      {eb.replace("-", " ")}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-xl px-3.5 py-2.5">
                                <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-[var(--text-muted)] mb-1">
                                  Brow Density
                                </label>
                                <select
                                  value={avatar.browThickness || "natural"}
                                  onChange={(e) =>
                                    setAvatar({ ...avatar, browThickness: e.target.value as any })
                                  }
                                  className="w-full bg-transparent text-[var(--text-primary)] text-xs font-semibold focus:outline-none capitalize cursor-pointer"
                                >
                                  {["light", "natural", "bold", "heavy"].map((bt) => (
                                    <option
                                      key={bt}
                                      value={bt}
                                      className="bg-[var(--bg-secondary)] text-[var(--text-primary)] capitalize"
                                    >
                                      {bt}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-xl px-3.5 py-2.5">
                                <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-[var(--text-muted)] mb-1">
                                  Expression
                                </label>
                                <select
                                  value={avatar.mouth}
                                  onChange={(e) =>
                                    setAvatar({ ...avatar, mouth: e.target.value as any })
                                  }
                                  className="w-full bg-transparent text-[var(--text-primary)] text-xs font-semibold focus:outline-none capitalize cursor-pointer"
                                >
                                  {[
                                    "smile",
                                    "slight-smile",
                                    "neutral",
                                    "focused",
                                    "determined",
                                    "tight-lips",
                                    "grin",
                                    "smirk",
                                    "open-mouth",
                                    "mouthguard",
                                    "chewing-gum",
                                    "shouting",
                                    "tongue-out",
                                  ].map((m) => (
                                    <option
                                      key={m}
                                      value={m}
                                      className="bg-[var(--bg-secondary)] text-[var(--text-primary)] capitalize"
                                    >
                                      {m.replace("-", " ")}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-xl px-3.5 py-2.5">
                                <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-[var(--text-muted)] mb-1">
                                  Lip Fullness
                                </label>
                                <select
                                  value={avatar.lipFullness || "balanced"}
                                  onChange={(e) =>
                                    setAvatar({ ...avatar, lipFullness: e.target.value as any })
                                  }
                                  className="w-full bg-transparent text-[var(--text-primary)] text-xs font-semibold focus:outline-none capitalize cursor-pointer"
                                >
                                  {["thin", "balanced", "full"].map((lf) => (
                                    <option
                                      key={lf}
                                      value={lf}
                                      className="bg-[var(--bg-secondary)] text-[var(--text-primary)] capitalize"
                                    >
                                      {lf}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-xl px-3.5 py-2.5">
                                <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-[var(--text-muted)] mb-1">
                                  Gear &amp; Accessory
                                </label>
                                <select
                                  value={avatar.accessory}
                                  onChange={(e) =>
                                    setAvatar({ ...avatar, accessory: e.target.value as any })
                                  }
                                  className="w-full bg-transparent text-[var(--text-primary)] text-xs font-semibold focus:outline-none capitalize cursor-pointer"
                                >
                                  {[
                                    "none",
                                    "headband",
                                    "sports-goggles",
                                    "face-mask",
                                    "ear-studs",
                                    "classic-glasses",
                                    "earring",
                                    "nose-ring",
                                    "bandage",
                                    "gold-chain",
                                    "crown",
                                    "retro-visor",
                                    "scouter",
                                    "face-paint",
                                    "aviators",
                                    "cap",
                                    "goggles",
                                    "pirate-patch",
                                    "vr-headset",
                                    "cyber-implant",
                                  ].map((acc) => (
                                    <option
                                      key={acc}
                                      value={acc}
                                      className="bg-[var(--bg-secondary)] text-[var(--text-primary)] capitalize"
                                    >
                                      {acc === "none" ? "No accessory" : acc.replace("-", " ")}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </div>
                          </div>
                        )}
                      </motion.div>
                    )}

                    {/* STEP 3: PLAYSTYLE, AMBITION & ERA */}
                    {setupStep === "career" && (
                      <motion.div
                        key="step-career"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.16 }}
                        className="space-y-6"
                      >
                        {/* Playing Trait / Identity */}
                        <div>
                          <div className="flex items-center justify-between mb-2.5">
                            <h3 className="text-xs font-mono font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                              Playing Identity ({position})
                            </h3>
                            <span className="text-[11px] text-[var(--text-faint)]">
                              Matched to height &amp; frame
                            </span>
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                            {getIdentitiesForPosition(position).map((traitId) => {
                              const isActive = archetype === traitId;
                              const physicalCheck = checkIdentityPhysicalRequirements(
                                traitId,
                                height,
                                weight,
                              );
                              const isLocked = !physicalCheck.valid;

                              return (
                                <button
                                  key={traitId}
                                  type="button"
                                  onClick={() => {
                                    if (!isLocked) setArchetype(traitId);
                                  }}
                                  disabled={isLocked}
                                  className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between gap-1 ${
                                    isActive
                                      ? "bg-[var(--bg-secondary)] border-[var(--theme-accent)] ring-1 ring-[var(--theme-accent)]"
                                      : isLocked
                                        ? "opacity-45 bg-[var(--bg-primary)] border-dashed border-[var(--border-color)] cursor-not-allowed"
                                        : "bg-[var(--bg-secondary)]/70 border-[var(--border-color)] hover:border-[var(--theme-accent)] cursor-pointer"
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-bold text-[var(--text-primary)] leading-tight">
                                      {traitId}
                                    </span>
                                    {isLocked ? (
                                      <Lock className="w-3.5 h-3.5 text-[var(--text-faint)] shrink-0" />
                                    ) : (
                                      <Zap
                                        className={`w-3.5 h-3.5 shrink-0 ${
                                          isActive
                                            ? "text-[var(--theme-accent)]"
                                            : "text-[var(--text-faint)]"
                                        }`}
                                      />
                                    )}
                                  </div>
                                  <span className="text-[11px] text-[var(--text-muted)] leading-snug line-clamp-2">
                                    {isLocked
                                      ? physicalCheck.reason
                                      : traitExamples[traitId] || "Signature role profile"}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Starting Era */}
                        <div>
                          <div className="flex items-center justify-between mb-2.5">
                            <h3 className="text-xs font-mono font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                              Starting Era
                            </h3>
                            <span className="text-xs font-mono font-bold text-[var(--theme-accent)] tabular-nums">
                              Season {startYear}
                            </span>
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            {[
                              { label: "1950s", subLabel: "Di Stéfano & Puskás", year: 1955 },
                              { label: "1960s", subLabel: "Pelé & Eusébio", year: 1965 },
                              { label: "1970s", subLabel: "Cruyff & Beckenbauer", year: 1974 },
                              { label: "1980s", subLabel: "Maradona & Platini", year: 1982 },
                              { label: "1990s", subLabel: "Baggio & R9", year: 1994 },
                              { label: "2000s", subLabel: "Zidane & Ronaldinho", year: 2004 },
                              { label: "2010s", subLabel: "Messi & CR7", year: 2012 },
                              { label: "2020s", subLabel: "Mbappé & Haaland", year: 2022 },
                              {
                                label: "Present",
                                subLabel: "Current Day",
                                year: new Date().getFullYear(),
                              },
                            ].map((era) => {
                              const active = startYear === era.year;
                              return (
                                <button
                                  key={era.label}
                                  type="button"
                                  onClick={() => setStartYear(era.year)}
                                  className={`px-3 py-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                                    active
                                      ? "bg-[var(--text-primary)] text-[var(--bg-primary)] border-[var(--text-primary)] shadow-xs"
                                      : "bg-[var(--bg-secondary)] border-[var(--border-color)] hover:border-[var(--theme-accent)]"
                                  }`}
                                >
                                  <div className="text-xs font-mono font-bold leading-tight">
                                    {era.label}
                                  </div>
                                  <div
                                    className={`text-[10px] truncate mt-0.5 ${
                                      active ? "opacity-75" : "text-[var(--text-muted)]"
                                    }`}
                                  >
                                    {era.subLabel}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Ultimate Career Goal */}
                        <div>
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
                            <div>
                              <h3 className="text-xs font-mono font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                                Ultimate Career Dream
                              </h3>
                              <p className="text-[11px] text-[var(--text-faint)] mt-0.5">
                                Tracked live every season and graded upon retirement.
                              </p>
                            </div>
                            <div
                              role="tablist"
                              aria-label="Filter career objectives"
                              className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)]"
                            >
                              {CAREER_OBJECTIVE_CATEGORIES.map((cat) => {
                                const active = objectiveCategory === cat.id;
                                return (
                                  <button
                                    key={cat.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={active}
                                    onClick={() => setObjectiveCategory(cat.id)}
                                    className={`px-2.5 py-1.5 min-h-[32px] rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                                      active
                                        ? "bg-[var(--bg-primary)] text-[var(--text-primary)] shadow-xs border border-[var(--theme-accent)]/60"
                                        : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                                    }`}
                                  >
                                    {cat.label}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {getSetupObjectives(objectiveCategory).map((goal) => {
                              const isActive = objective === goal.id;
                              const isRecommended = isPositionRecommendedForObjective(
                                goal,
                                position,
                              );
                              return (
                                <button
                                  key={goal.id}
                                  type="button"
                                  onClick={() => setObjective(goal.id)}
                                  className={`min-h-[76px] p-3 rounded-xl border text-left transition-all flex items-start gap-3 cursor-pointer ${
                                    isActive
                                      ? "bg-[var(--bg-secondary)] border-[var(--theme-accent)] ring-1 ring-[var(--theme-accent)] text-[var(--text-primary)]"
                                      : "bg-[var(--bg-secondary)]/60 border-[var(--border-color)] hover:border-[var(--theme-accent)] text-[var(--text-secondary)]"
                                  }`}
                                >
                                  <div
                                    className={`mt-0.5 p-2 rounded-lg border shrink-0 ${
                                      isActive
                                        ? "bg-[var(--bg-primary)] border-[var(--theme-accent)]/50 text-[var(--theme-accent)]"
                                        : "bg-[var(--bg-primary)]/70 border-[var(--border-color)] text-[var(--text-faint)]"
                                    }`}
                                  >
                                    {renderObjectiveIcon(goal.iconKey, "w-4 h-4")}
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <div className="text-xs font-bold text-[var(--text-primary)] leading-tight truncate">
                                      {goal.label}
                                    </div>
                                    <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] font-mono text-[var(--text-muted)] tabular-nums">
                                      <span className="text-[var(--text-secondary)] font-semibold">
                                        {goal.targetLabel}
                                      </span>
                                      <span aria-hidden="true">·</span>
                                      <span>{goal.difficulty}</span>
                                      {isRecommended && (
                                        <>
                                          <span aria-hidden="true">·</span>
                                          <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                                            Fits {position}
                                          </span>
                                        </>
                                      )}
                                    </div>
                                    <p className="mt-1 text-[11px] text-[var(--text-faint)] leading-snug line-clamp-2">
                                      {goal.description}
                                    </p>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Inline Stepper Navigation at Bottom of Left Column */}
                  <div className="pt-4 border-t border-[var(--border-color)] flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        setSetupStep(setupStep === "career" ? "appearance" : "identity")
                      }
                      disabled={setupStep === "identity"}
                      className="px-3.5 py-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-secondary)] text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5 disabled:opacity-35 disabled:cursor-not-allowed hover:border-[var(--theme-accent)] transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      Back
                    </button>

                    <div className="text-[11px] font-mono text-[var(--text-muted)]">
                      Step {setupStep === "identity" ? "1" : setupStep === "appearance" ? "2" : "3"} of 3
                    </div>

                    {setupStep !== "career" ? (
                      <button
                        type="button"
                        onClick={() =>
                          setSetupStep(setupStep === "identity" ? "appearance" : "career")
                        }
                        className="px-4 py-2 rounded-lg bg-[var(--bg-secondary)] hover:bg-[var(--bg-tertiary)] border border-[var(--theme-accent)] text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        Next: {setupStep === "identity" ? "Appearance" : "Style & Era"}
                        <ChevronRight className="w-3.5 h-3.5 text-[var(--theme-accent)]" />
                      </button>
                    ) : (
                      <span className="text-[11px] font-mono font-bold text-emerald-600 dark:text-emerald-400">
                        Ready to sign
                      </span>
                    )}
                  </div>
                </div>

                {/* RIGHT COLUMN: Sticky Live Scouting Dossier & Primary Launch CTA */}
                <div className="hidden lg:flex lg:col-span-4 border-l border-[var(--border-color)] bg-[var(--bg-secondary)] flex-col justify-between p-5 overflow-y-auto custom-scrollbar">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-[0.18em] text-[var(--text-muted)]">
                        Scouting Dossier
                      </span>
                      <span className="text-[11px] font-mono font-bold text-[var(--theme-accent)] tabular-nums">
                        #{playerNumber || "10"} · {position}
                      </span>
                    </div>

                    {/* Live Portrait Frame */}
                    <div className="rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-color)] p-5 flex flex-col items-center text-center">
                      <div className="w-32 h-32 flex items-center justify-center">
                        <PlayerAvatar
                          avatarOpts={avatar}
                          nationName={nation}
                          size={128}
                        />
                      </div>
                      <h3 className="mt-3 font-display font-black text-xl uppercase tracking-tight text-[var(--text-primary)] truncate max-w-full">
                        {name.trim() || "Unnamed Prospect"}
                      </h3>
                      <div className="mt-1 text-xs font-mono text-[var(--text-muted)] tabular-nums">
                        {nation}
                        {secondNation ? ` / ${secondNation}` : ""}
                      </div>
                      <div className="mt-3 pt-3 w-full border-t border-[var(--border-color)]/70 grid grid-cols-3 gap-2 text-center">
                        <div>
                          <div className="text-[10px] font-mono uppercase text-[var(--text-faint)]">
                            Height
                          </div>
                          <div className="text-xs font-mono font-bold text-[var(--text-primary)] tabular-nums">
                            {height} cm
                          </div>
                        </div>
                        <div className="border-x border-[var(--border-color)]/70">
                          <div className="text-[10px] font-mono uppercase text-[var(--text-faint)]">
                            Weight
                          </div>
                          <div className="text-xs font-mono font-bold text-[var(--text-primary)] tabular-nums">
                            {weight} kg
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] font-mono uppercase text-[var(--text-faint)]">
                            Foot
                          </div>
                          <div className="text-xs font-mono font-bold text-[var(--text-primary)]">
                            {preferredFoot}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Hairline Summary Telemetry Rows */}
                    <div className="divide-y divide-[var(--border-color)]/70 border-y border-[var(--border-color)]/70 text-xs">
                      <div className="py-2 flex items-center justify-between gap-3">
                        <span className="text-[var(--text-muted)]">Identity</span>
                        <span className="font-bold text-[var(--text-primary)] truncate">
                          {archetype}
                        </span>
                      </div>
                      <div className="py-2 flex items-center justify-between gap-3">
                        <span className="text-[var(--text-muted)]">Origin</span>
                        <span className="font-semibold text-[var(--text-primary)] truncate">
                          {origin}
                        </span>
                      </div>
                      <div className="py-2 flex items-center justify-between gap-3">
                        <span className="text-[var(--text-muted)]">Personality</span>
                        <span className="font-semibold text-[var(--text-primary)] truncate">
                          {personality} · {bodyShape}
                        </span>
                      </div>
                      <div className="py-2 flex items-center justify-between gap-3">
                        <span className="text-[var(--text-muted)]">Starting Era</span>
                        <span className="font-mono font-bold text-[var(--text-primary)] tabular-nums">
                          {startYear}
                        </span>
                      </div>
                      {(() => {
                        const selectedGoal = getObjectiveDef(objective);
                        return (
                          <div className="py-2 space-y-1">
                            <div className="flex items-center justify-between gap-3">
                              <span className="text-[var(--text-muted)]">Career Goal</span>
                              <span className="font-bold text-[var(--theme-accent)] truncate">
                                {selectedGoal.shortLabel}
                              </span>
                            </div>
                            <div className="text-[11px] font-mono text-[var(--text-faint)] text-right truncate">
                              {selectedGoal.targetLabel} · {selectedGoal.difficulty}
                            </div>
                          </div>
                        );
                      })()}
                      {setupMode === "JOURNEY" && (
                        <div className="py-2 flex items-center justify-between gap-3">
                          <span className="text-[var(--text-muted)]">Lifestyle</span>
                          <span className="font-semibold text-[var(--text-primary)]">
                            {lifestyleEnabled ? "Enabled" : "Match Focus Only"}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Primary Submit CTA */}
                  <div className="pt-4 space-y-2">
                    {!name.trim() && (
                      <p className="text-[11px] text-center text-amber-600 dark:text-amber-400 font-medium">
                        Enter a player name to begin your career.
                      </p>
                    )}
                    <button
                      type="submit"
                      disabled={!name.trim()}
                      className="w-full py-3.5 px-5 rounded-xl bg-[var(--theme-accent)] hover:brightness-110 text-white font-display font-black text-base uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <span>
                        {setupMode === "DRAFT" ? "Start Legend Draft" : "Start Career Journey"}
                      </span>
                      <ChevronRight className="w-4 h-4 stroke-[3]" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Mobile / Tablet Sticky Launch Footer */}
              <div className="lg:hidden px-4 py-3 border-t border-[var(--border-color)] bg-[var(--bg-secondary)] flex items-center justify-between gap-3 shrink-0 pb-safe">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[var(--text-primary)] truncate">
                    {name.trim() || "Enter Name"} · {position}
                  </div>
                  <div className="text-[11px] font-mono text-[var(--text-muted)] truncate">
                    {archetype} · {startYear}
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={!name.trim()}
                  className="px-5 py-2.5 rounded-xl bg-[var(--theme-accent)] text-white font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 shrink-0 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-md"
                >
                  <span>{setupMode === "DRAFT" ? "Start Draft" : "Start Career"}</span>
                  <ChevronRight className="w-4 h-4 stroke-[2.5]" />
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      
      {/* Achievements Modal */}
      <AnimatePresence>
        {showAchievementsModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 10 }}
              className="paper-bg border border-[var(--border-color)] rounded-t-3xl sm:rounded-xl w-full max-w-4xl max-h-[90dvh] sm:max-h-[85dvh] overflow-hidden shadow-2xl relative flex flex-col pb-safe"
            >
              <div className="p-4 sm:p-6 border-b border-[var(--border-color)] flex justify-between items-center paper-bg shrink-0 z-10">
                <h3 className="text-xl sm:text-2xl font-display tracking-wide uppercase font-black text-[var(--text-primary)] tracking-wider flex items-center gap-3">
                  <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-amber-600"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>
                  Achievements
                </h3>
                <button
                  type="button"
                  onClick={() => setShowAchievementsModal(false)}
                  className="min-h-[44px] min-w-[44px] rounded-sm paper-darker hover:paper-bg text-[var(--text-muted)] hover:text-[var(--text-primary)] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="p-4 sm:p-6 overflow-y-auto overflow-x-hidden flex-1 min-h-0 custom-scrollbar overscroll-contain touch-pan-y relative">
                <AchievementsView />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Profile Edit Modal */}
      <AnimatePresence>
        {showProfileModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 10 }}
              className="paper-bg border border-[var(--border-color)] rounded-t-3xl sm:rounded-xl p-5 sm:p-6 w-full max-w-sm max-h-[90dvh] overflow-y-auto pb-safe custom-scrollbar overscroll-contain touch-pan-y shadow-2xl relative"
            >
              <button
                type="button"
                onClick={() => setShowProfileModal(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center absolute top-3 right-3 text-[var(--text-faint)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>

              <h3 className="text-xl font-display tracking-wide uppercase font-black text-[var(--text-primary)] uppercase tracking-wider mb-6 flex items-center gap-2">
                <User className="w-5 h-5 text-purple-600" /> My Profile
              </h3>

              <div className="space-y-4">
                <div>
                  <label className="block text-[11px] font-black text-[var(--text-muted)] uppercase tracking-widest mb-2">
                    Player Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Amine"
                    maxLength={15}
                    className="w-full paper-bg border border-[var(--border-color)] rounded-sm p-3 text-[var(--text-primary)] font-medium focus:border-[var(--border-color)] focus:ring-1 focus:ring-[#c4bca0] outline-none transition placeholder-slate-600"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-black text-[var(--text-muted)] uppercase tracking-widest mb-2">
                    Nickname (Optional)
                  </label>
                  <input
                    type="text"
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    placeholder="e.g. El Pibe"
                    maxLength={20}
                    className="w-full paper-bg border border-[var(--border-color)] rounded-sm p-3 text-[var(--text-primary)] font-medium focus:border-[var(--border-color)] focus:ring-1 focus:ring-[#c4bca0] outline-none transition placeholder-slate-600"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-black text-[var(--text-muted)] uppercase tracking-widest mb-2">
                    Kit Number
                  </label>
                  <input
                    type="text"
                    maxLength={2}
                    value={playerNumber}
                    onChange={(e) =>
                      setPlayerNumber(e.target.value.replace(/\D/g, ""))
                    }
                    placeholder="10"
                    className="w-full paper-bg border border-[var(--border-color)] rounded-sm p-3 text-[var(--text-primary)] font-medium focus:border-[var(--border-color)] focus:ring-1 focus:ring-[#c4bca0] outline-none transition placeholder-slate-600"
                  />
                </div>

                
                <button
                  type="button"
                  onClick={() => {
                    getGameStorage().setItem("legacy_profile_name", name);
                    getGameStorage().setItem("legacy_profile_nickname", nickname);
                    getGameStorage().setItem("legacy_profile_number", playerNumber);
                    setShowProfileModal(false);
                  }}
                  className="min-h-[44px] w-full mt-4 bg-purple-600 hover:bg-purple-500 text-white font-black uppercase tracking-widest text-xs py-3.5 rounded-sm transition-colors shadow-sm cursor-pointer"
                >
                  Save Profile
                </button>


                <div className="mt-6 pt-4 border-t border-[var(--border-color)] space-y-2 text-center text-xs text-[var(--text-muted)]">
                  <p className="cursor-pointer hover:text-amber-500 transition-colors" onClick={() => setShowHallOfFameModal(true)}>Hall of Fame Legends: <span className="text-amber-600 font-bold">{hallOfFame.length}</span></p>
                  <p>Global Achievements: <span className="text-amber-600 font-bold">{getUnlockedAchievements().length} / {ACHIEVEMENTS.length}</span></p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      <AnimatePresence>
        {showHallOfFameModal && (
          <HallOfFameModal hallOfFame={hallOfFame} onClose={() => setShowHallOfFameModal(false)} />
        )}
      </AnimatePresence>
      </AnimatePresence>

      {/* Slide-out Toolkit Drawer (Portaled to body so transforms never clip it) */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {showSidebar && (() => {
              const closeToolkit = () => {
                setShowSidebar(false);
                setSidebarSuccessMsg("");
                setToolkitConfirmWipe(false);
              };
              const activeThemeDef = getThemeById(toolkitThemeId);
              const currentlyLight = isLightTheme(toolkitThemeId);
              const closeAndRun = (fn?: () => void) => {
                closeToolkit();
                fn?.();
              };

              const archiveItems = [
                {
                  id: "saves",
                  title: "Saved Careers",
                  desc: "Resume or manage career slots",
                  meta: toolkitSavedSlotsCount > 0 ? `${toolkitSavedSlotsCount}` : undefined,
                  icon: SavedSlotsIcon,
                  onClick: () => closeAndRun(() => setShowSavedCareersModal(true)),
                },
                {
                  id: "museum",
                  title: "World Football Museum",
                  desc: "Hall of Fame and retired legends",
                  meta: hallOfFame.length > 0 ? `${hallOfFame.length}` : undefined,
                  icon: ArchiveTrophyIcon,
                  onClick: () => closeAndRun(() => setShowHallOfFameModal(true)),
                },
                {
                  id: "awards",
                  title: "Achievements & Awards",
                  desc: "Career milestones and trophies",
                  meta: `${toolkitUnlockedAchievementsCount}/${ACHIEVEMENTS.length}`,
                  icon: AwardsMedalIcon,
                  onClick: () => closeAndRun(() => setShowAchievementsModal(true)),
                },
                {
                  id: "history",
                  title: "Historical Database",
                  desc: "Clubs and competition formats from 1950",
                  icon: DatabaseTowerIcon,
                  onClick: () => closeAndRun(() => setShowHistoricalDbModal(true)),
                },
                {
                  id: "tester",
                  title: "Season Sim Tester",
                  desc: "Test match and stat simulation balance",
                  icon: SimLabIcon,
                  onClick: () => closeAndRun(() => setShowSeasonSimTester(true)),
                },
                {
                  id: "quirks",
                  title: "Football Quirks & Facts",
                  desc: "Strange records and trivia archives",
                  icon: QuirksWhistleIcon,
                  onClick: () => closeAndRun(onFrivolities),
                },
              ];

              const referenceItems = [
                {
                  id: "systems",
                  title: "Gameplay Systems",
                  desc: "Overview of progression and simulation rules",
                  icon: SystemsCodexIcon,
                  onClick: () => closeAndRun(() => setShowFeaturesModal(true)),
                },
                {
                  id: "guide",
                  title: "How to Play Guide",
                  desc: "Field guide for Journey, Agent, and Scout",
                  icon: GuideCompassIcon,
                  onClick: () => closeAndRun(onGuide),
                },
                {
                  id: "settings",
                  title: "Settings",
                  desc: "Audio, simulation speed, backups, and display",
                  icon: SettingsDialIcon,
                  onClick: () => closeAndRun(onSettings),
                },
                {
                  id: "presskit",
                  title: "Cover Art & Library Kit",
                  desc: "Posters, banners, icon & edited screenshots",
                  icon: ImageIcon,
                  onClick: () => closeAndRun(() => setShowPressKitModal(true)),
                },
                {
                  id: "credits",
                  title: "Credits & Sources",
                  desc: "Project contributors and data references",
                  icon: CreditsScrollIcon,
                  onClick: () => closeAndRun(() => setShowCreditsModal(true)),
                },
              ];

              return (
                <React.Fragment key="toolkit-portal-root">
                  {/* Backdrop */}
                  <motion.div
                    key="toolkit-backdrop"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.16 }}
                    onClick={closeToolkit}
                    className="fixed inset-0 bg-black/68 z-[9990]"
                  />

                  {/* Drawer */}
                  <motion.aside
                    key="toolkit-drawer"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Toolkit"
                    initial={{ x: "-100%" }}
                    animate={{ x: 0 }}
                    exit={{ x: "-100%" }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="fixed left-0 top-0 bottom-0 w-[min(92vw,372px)] bg-[var(--bg-primary)] text-[var(--text-primary)] border-r border-[var(--border-color)] z-[9991] flex flex-col shadow-2xl"
                  >
                    {/* Header */}
                    <div className="px-5 pt-5 pb-4 border-b border-[var(--border-color)] bg-[var(--bg-secondary)]/60 shrink-0">
                      <div className="flex items-start justify-between gap-3 mb-4">
                        <div className="min-w-0">
                          <h2 className="font-display font-bold text-lg tracking-tight text-[var(--text-primary)] leading-tight">
                            Toolkit
                          </h2>
                          <p className="text-xs text-[var(--text-muted)] mt-0.5 truncate">
                            {activeThemeDef.name} · {currentlyLight ? "Light" : "Dark"} ·{" "}
                            {toolkitSoundOn ? "Sound On" : "Muted"}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={closeToolkit}
                          aria-label="Close Toolkit"
                          className="fl-btn-icon w-9 h-9"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Segmented Tab Switcher */}
                      <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[var(--bg-primary)] border border-[var(--border-color)]">
                        <button
                          type="button"
                          onClick={() => {
                            setToolkitTab("tools");
                            playSound("click");
                          }}
                          className={`h-9 px-3 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                            toolkitTab === "tools"
                              ? "bg-[var(--text-primary)] text-[var(--bg-primary)]"
                              : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                          }`}
                        >
                          <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
                          <span>Tools</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setToolkitTab("presets");
                            playSound("click");
                          }}
                          className={`h-9 px-3 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                            toolkitTab === "presets"
                              ? "bg-[var(--text-primary)] text-[var(--bg-primary)]"
                              : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                          }`}
                        >
                          <User className="w-3.5 h-3.5 shrink-0" />
                          <span>Quick Setup</span>
                        </button>
                      </div>
                    </div>

                    {/* Inline Feedback Banner */}
                    {sidebarSuccessMsg && (
                      <div className="mx-5 mt-3 px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--theme-accent)]/40 text-xs font-medium text-[var(--text-primary)] flex items-center gap-2 shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[var(--theme-accent)] shrink-0" />
                        <span className="truncate">{sidebarSuccessMsg}</span>
                      </div>
                    )}

                    {/* Scrollable Body */}
                    <div
                      className="flex-1 min-h-0 overflow-y-auto px-5 py-4 custom-scrollbar overscroll-contain touch-pan-y"
                      style={{ WebkitOverflowScrolling: "touch" }}
                    >
                      {toolkitTab === "tools" ? (
                        <div className="space-y-6">
                          {/* Appearance & Audio Quick Strip */}
                          <section>
                            <h3 className="text-[11px] font-semibold text-[var(--text-muted)] mb-2.5">
                              Appearance &amp; Audio
                            </h3>
                            <div className="grid grid-cols-3 gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  playSound("click");
                                  closeToolkit();
                                  setShowThemeSwitcher(true);
                                }}
                                className="fl-btn min-h-[64px] px-2 py-2 flex-col gap-1.5"
                              >
                                <ThemePaletteIcon className="w-[18px] h-[18px]" />
                                <span className="text-[11px] font-bold text-[var(--text-primary)] whitespace-nowrap">
                                  Themes
                                </span>
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  const nextTheme = currentlyLight
                                    ? "floodlight-navy"
                                    : "paper";
                                  getGameStorage().setItem("app_theme", nextTheme);
                                  document.documentElement.setAttribute(
                                    "data-theme",
                                    nextTheme,
                                  );
                                  setToolkitThemeId(nextTheme);
                                  playSound("click");
                                  flashSidebarMsg(
                                    `Switched to ${getThemeById(nextTheme).name}`,
                                  );
                                }}
                                className="fl-btn min-h-[64px] px-2 py-2 flex-col gap-1.5"
                              >
                                {currentlyLight ? (
                                  <Moon className="w-[18px] h-[18px] text-[var(--text-secondary)]" />
                                ) : (
                                  <Sun className="w-[18px] h-[18px] text-amber-500" />
                                )}
                                <span className="text-[11px] font-bold text-[var(--text-primary)] whitespace-nowrap">
                                  {currentlyLight ? "Dark" : "Light"}
                                </span>
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  const next = !toolkitSoundOn;
                                  setSoundEnabled(next);
                                  setToolkitSoundOn(next);
                                  if (next) playSound("click");
                                  flashSidebarMsg(
                                    next ? "Sound effects enabled" : "Sound effects muted",
                                  );
                                }}
                                className="fl-btn min-h-[64px] px-2 py-2 flex-col gap-1.5"
                              >
                                <SoundWaveIcon
                                  className="w-[18px] h-[18px]"
                                  muted={!toolkitSoundOn}
                                />
                                <span className="text-[11px] font-bold text-[var(--text-primary)] whitespace-nowrap">
                                  {toolkitSoundOn ? "Sound On" : "Muted"}
                                </span>
                              </button>
                            </div>
                          </section>

                          {/* Archives & Utilities */}
                          <section className="pt-4 border-t border-[var(--border-color)]">
                            <h3 className="text-[11px] font-semibold text-[var(--text-muted)] mb-2">
                              Archives &amp; Utilities
                            </h3>
                            <div className="divide-y divide-[var(--border-color)]/70">
                              {archiveItems.map((item) => {
                                const Icon = item.icon;
                                return (
                                  <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => {
                                      playSound("click");
                                      item.onClick();
                                    }}
                                    className="w-full py-2.5 px-2 -mx-2 rounded-[10px_4px_10px_4px] hover:bg-[var(--bg-secondary)] flex items-center gap-3 text-left transition-colors cursor-pointer group"
                                  >
                                    <span className="fl-icon-chip group-hover:scale-105 transition-transform">
                                      <Icon className="w-[15px] h-[15px]" />
                                    </span>
                                    <div className="min-w-0 flex-1">
                                      <div className="text-[13px] font-semibold text-[var(--text-primary)] leading-tight truncate">
                                        {item.title}
                                      </div>
                                      <div className="text-[11px] text-[var(--text-muted)] leading-snug truncate mt-0.5">
                                        {item.desc}
                                      </div>
                                    </div>
                                    {item.meta && (
                                      <span className="text-[11px] font-mono tabular-nums text-[var(--text-muted)] shrink-0">
                                        {item.meta}
                                      </span>
                                    )}
                                    <ChevronRight className="w-3.5 h-3.5 text-[var(--text-faint)] group-hover:text-[var(--text-primary)] group-hover:translate-x-0.5 transition-all shrink-0" />
                                  </button>
                                );
                              })}
                            </div>
                          </section>

                          {/* Reference & Help */}
                          <section className="pt-4 border-t border-[var(--border-color)]">
                            <h3 className="text-[11px] font-semibold text-[var(--text-muted)] mb-2">
                              Reference &amp; Help
                            </h3>
                            <div className="divide-y divide-[var(--border-color)]/70">
                              {referenceItems.map((item) => {
                                const Icon = item.icon;
                                return (
                                  <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => {
                                      playSound("click");
                                      item.onClick();
                                    }}
                                    className="w-full py-2.5 px-2 -mx-2 rounded-[10px_4px_10px_4px] hover:bg-[var(--bg-secondary)] flex items-center gap-3 text-left transition-colors cursor-pointer group"
                                  >
                                    <span className="fl-icon-chip group-hover:scale-105 transition-transform">
                                      <Icon className="w-[15px] h-[15px]" />
                                    </span>
                                    <div className="min-w-0 flex-1">
                                      <div className="text-[13px] font-semibold text-[var(--text-primary)] leading-tight truncate">
                                        {item.title}
                                      </div>
                                      <div className="text-[11px] text-[var(--text-muted)] leading-snug truncate mt-0.5">
                                        {item.desc}
                                      </div>
                                    </div>
                                    <ChevronRight className="w-3.5 h-3.5 text-[var(--text-faint)] group-hover:text-[var(--text-primary)] group-hover:translate-x-0.5 transition-all shrink-0" />
                                  </button>
                                );
                              })}
                            </div>
                          </section>

                          {/* Save Data Tools */}
                          <section className="pt-4 border-t border-[var(--border-color)] space-y-2">
                            <h3 className="text-[11px] font-semibold text-[var(--text-muted)] mb-2">
                              Data Management
                            </h3>
                            <button
                              type="button"
                              onClick={() => {
                                const saved = getGameStorage().getItem("legacy_hall_of_fame");
                                let currentHof: any[] = [];
                                if (saved) {
                                  try {
                                    currentHof = JSON.parse(saved);
                                  } catch {}
                                }
                                const legends = [
                                  {
                                    id: "legend_" + Date.now() + "_1",
                                    name: "Pelé",
                                    nation: "Brazil",
                                    position: "ST",
                                    archetype: "Balanced",
                                    objective: "Score 1000 Goals",
                                    goatScore: 98450,
                                    careerStats: {
                                      leagueTitles: 6,
                                      championsLeagues: 3,
                                      continentalCups: 2,
                                      domesticCups: 5,
                                      internationalTrophies: 3,
                                      worldCups: 3,
                                      ballonDors: 0,
                                      totalGoals: 1281,
                                      totalAssists: 340,
                                      seasons: 21,
                                      goldenBoots: 0,
                                      europeanGoldenShoes: 0,
                                      legendarySeasons: 6,
                                      averageRating: 0,
                                    },
                                    history: [],
                                  },
                                  {
                                    id: "legend_" + Date.now() + "_2",
                                    name: "Diego Maradona",
                                    nation: "Argentina",
                                    position: "CAM",
                                    archetype: "Playmaker",
                                    objective: "Undisputed GOAT",
                                    goatScore: 97890,
                                    careerStats: {
                                      leagueTitles: 4,
                                      championsLeagues: 0,
                                      continentalCups: 1,
                                      domesticCups: 3,
                                      internationalTrophies: 2,
                                      worldCups: 1,
                                      ballonDors: 0,
                                      totalGoals: 345,
                                      totalAssists: 260,
                                      seasons: 18,
                                      goldenBoots: 0,
                                      europeanGoldenShoes: 0,
                                      legendarySeasons: 3,
                                      averageRating: 0,
                                    },
                                    history: [],
                                  },
                                ];
                                const nextHof = [...legends, ...currentHof].slice(0, 50);
                                getGameStorage().setItem(
                                  "legacy_hall_of_fame",
                                  JSON.stringify(nextHof),
                                );
                                onHallOfFameChange?.(nextHof);
                                playSound("success");
                                flashSidebarMsg("Added Pelé & Maradona to the Museum.");
                              }}
                              className="w-full min-h-[42px] px-3.5 py-2.5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-secondary)]/50 hover:bg-[var(--bg-secondary)] hover:border-[var(--theme-accent)] flex items-center justify-between text-xs font-semibold text-[var(--text-primary)] transition-colors cursor-pointer"
                            >
                              <span>Seed Museum Legends</span>
                              <Award className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                            </button>

                            {!toolkitConfirmWipe ? (
                              <button
                                type="button"
                                onClick={() => setToolkitConfirmWipe(true)}
                                className="w-full min-h-[42px] px-3.5 py-2.5 rounded-lg border border-[var(--border-color)] hover:border-rose-500/60 hover:bg-rose-500/10 flex items-center justify-between text-xs font-semibold text-rose-600 dark:text-rose-400 transition-colors cursor-pointer"
                              >
                                <span>Wipe All Save Data</span>
                                <Trash2 className="w-4 h-4 shrink-0" />
                              </button>
                            ) : (
                              <div className="p-3 rounded-lg border border-rose-500/40 bg-rose-500/10 space-y-2.5">
                                <p className="text-xs text-[var(--text-primary)] leading-snug">
                                  Delete all Journey, Agent, Scout saves and Museum records? Theme and audio preferences stay saved.
                                </p>
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      const hadSetup =
                                        getGameStorage().getItem("legacy_setup_complete");
                                      await resetAllGameData({ preserveSettings: true });
                                      if (hadSetup) {
                                        getGameStorage().setItem(
                                          "legacy_setup_complete",
                                          hadSetup,
                                        );
                                      }
                                      onWipeSaveData?.();
                                      setToolkitConfirmWipe(false);
                                      flashSidebarMsg("All save data has been cleared.");
                                    }}
                                    className="flex-1 h-9 px-3 rounded-md bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                                  >
                                    Confirm Wipe
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setToolkitConfirmWipe(false)}
                                    className="h-9 px-3 rounded-md border border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] text-xs font-semibold transition-colors cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            )}
                          </section>
                        </div>
                      ) : (
                        <div className="space-y-6">
                          {/* Active Preset Summary */}
                          <div className="pb-3 border-b border-[var(--border-color)]">
                            <div className="text-[11px] font-semibold text-[var(--text-muted)]">
                              Current quick setup
                            </div>
                            <div className="text-sm font-semibold text-[var(--text-primary)] mt-0.5 truncate">
                              {name || "Unnamed Player"} · {position} · {startYear}
                            </div>
                            <div className="text-xs text-[var(--text-muted)] truncate mt-0.5">
                              {archetype} · {personality} · {nation}
                            </div>
                          </div>

                          {/* Legend Profile Presets */}
                          <section>
                            <h3 className="text-[11px] font-semibold text-[var(--text-muted)] mb-2.5">
                              Legend Profiles
                            </h3>
                            <div className="grid grid-cols-2 gap-2">
                              {[
                                { label: "Leo 10", name: "Lionel Messi", number: "10", nation: "Argentina", pos: "CAM" },
                                { label: "CR7", name: "Cristiano Ronaldo", number: "7", nation: "Portugal", pos: "ST" },
                                { label: "Zizou 5", name: "Zinedine Zidane", number: "5", nation: "France", pos: "CAM" },
                                { label: "R10", name: "Ronaldinho", number: "10", nation: "Brazil", pos: "WING" },
                                { label: "O Rei 10", name: "Pelé", number: "10", nation: "Brazil", pos: "ST" },
                                { label: "R9", name: "Ronaldo Nazário", number: "9", nation: "Brazil", pos: "ST" },
                                { label: "Johan 14", name: "Johan Cruyff", number: "14", nation: "Netherlands", pos: "CAM" },
                                { label: "Il Capitano", name: "Paolo Maldini", number: "3", nation: "Italy", pos: "CB" },
                              ].map((preset) => {
                                const isActive = name === preset.name;
                                return (
                                  <button
                                    key={preset.label}
                                    type="button"
                                    onClick={() => {
                                      setName(preset.name);
                                      setPlayerNumber(preset.number);
                                      setNation(preset.nation);
                                      setPosition(preset.pos);
                                      playSound("click");
                                      flashSidebarMsg(`Profile set to ${preset.name}`);
                                    }}
                                    className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                                      isActive
                                        ? "bg-[var(--bg-secondary)] border-[var(--theme-accent)] text-[var(--text-primary)]"
                                        : "border-[var(--border-color)] hover:bg-[var(--bg-secondary)]/60 text-[var(--text-primary)]"
                                    }`}
                                  >
                                    <span className="text-xs font-semibold block leading-tight">
                                      {preset.label}
                                    </span>
                                    <span className="text-[11px] text-[var(--text-muted)] block truncate mt-0.5">
                                      {preset.nation} · {preset.pos}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          </section>

                          {/* Starting Era */}
                          <section className="pt-4 border-t border-[var(--border-color)]">
                            <h3 className="text-[11px] font-semibold text-[var(--text-muted)] mb-2.5">
                              Starting Era
                            </h3>
                            <div className="grid grid-cols-3 gap-2">
                              {[
                                { year: 1998, label: "90s" },
                                { year: 2005, label: "2000s" },
                                { year: 2010, label: "2010s" },
                                { year: 2015, label: "Modern" },
                                { year: new Date().getFullYear(), label: "Current" },
                              ].map((era) => {
                                const isActive = startYear === era.year;
                                return (
                                  <button
                                    key={era.year}
                                    type="button"
                                    onClick={() => {
                                      setStartYear(era.year);
                                      playSound("click");
                                      flashSidebarMsg(`Starting era set to ${era.year}`);
                                    }}
                                    className={`min-h-[44px] p-2 rounded-lg border flex flex-col items-center justify-center transition-colors cursor-pointer ${
                                      isActive
                                        ? "bg-[var(--text-primary)] text-[var(--bg-primary)] border-[var(--text-primary)]"
                                        : "border-[var(--border-color)] text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]/60 hover:text-[var(--text-primary)]"
                                    }`}
                                  >
                                    <span className="text-[11px] font-semibold leading-tight">
                                      {era.label}
                                    </span>
                                    <span className="text-[10px] font-mono tabular-nums opacity-75">
                                      {era.year}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          </section>

                          {/* Objective */}
                          <section className="pt-4 border-t border-[var(--border-color)]">
                            <h3 className="text-[11px] font-semibold text-[var(--text-muted)] mb-2.5">
                              Objective
                            </h3>
                            <div className="grid grid-cols-2 gap-2">
                              {[
                                "Win World Cup",
                                "Win 5 UCLs",
                                "Undisputed GOAT",
                                "Score 1000 Goals",
                                "Treble Winner",
                                "Clean Sheet Titan",
                              ].map((objId) => {
                                const objDef = getObjectiveDef(objId);
                                const isActive = objective === objId;
                                return (
                                  <button
                                    key={objId}
                                    type="button"
                                    onClick={() => {
                                      setObjective(objId);
                                      playSound("click");
                                      flashSidebarMsg(`Objective set to ${objDef.shortLabel}`);
                                    }}
                                    className={`min-h-[38px] px-2.5 py-2 rounded-lg border text-center transition-colors cursor-pointer ${
                                      isActive
                                        ? "bg-[var(--bg-secondary)] border-[var(--theme-accent)] text-[var(--theme-accent)] font-semibold"
                                        : "border-[var(--border-color)] text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]/60 hover:text-[var(--text-primary)]"
                                    }`}
                                  >
                                    <span className="text-[11px] block truncate">
                                      {objDef.shortLabel}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          </section>

                          {/* Archetype & Personality */}
                          <section className="pt-4 border-t border-[var(--border-color)] space-y-4">
                            <div>
                              <h3 className="text-[11px] font-semibold text-[var(--text-muted)] mb-2.5">
                                Archetype
                              </h3>
                              <div className="grid grid-cols-3 gap-2">
                                {["Balanced", "Playmaker", "Target Man", "Poacher", "Speedster", "Engine"].map((arch) => {
                                  const isActive = archetype === arch;
                                  return (
                                    <button
                                      key={arch}
                                      type="button"
                                      onClick={() => {
                                        setArchetype(arch);
                                        playSound("click");
                                        flashSidebarMsg(`Archetype set to ${arch}`);
                                      }}
                                      className={`min-h-[36px] px-2 py-1.5 rounded-lg border text-[11px] font-medium text-center transition-colors cursor-pointer ${
                                        isActive
                                          ? "bg-[var(--bg-secondary)] border-[var(--theme-accent)] text-[var(--theme-accent)] font-semibold"
                                          : "border-[var(--border-color)] text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]/60 hover:text-[var(--text-primary)]"
                                      }`}
                                    >
                                      {arch}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            <div>
                              <h3 className="text-[11px] font-semibold text-[var(--text-muted)] mb-2.5">
                                Personality
                              </h3>
                              <div className="grid grid-cols-3 gap-2">
                                {["Professional", "Maverick", "Leader", "Ambitious", "Loyalist", "Showboat"].map((pers) => {
                                  const isActive = personality === pers;
                                  return (
                                    <button
                                      key={pers}
                                      type="button"
                                      onClick={() => {
                                        setPersonality(pers as any);
                                        playSound("click");
                                        flashSidebarMsg(`Personality set to ${pers}`);
                                      }}
                                      className={`min-h-[36px] px-2 py-1.5 rounded-lg border text-[11px] font-medium text-center transition-colors cursor-pointer ${
                                        isActive
                                          ? "bg-[var(--bg-secondary)] border-[var(--theme-accent)] text-[var(--theme-accent)] font-semibold"
                                          : "border-[var(--border-color)] text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]/60 hover:text-[var(--text-primary)]"
                                      }`}
                                    >
                                      {pers}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          </section>

                          {/* Avatar & Kit Color */}
                          <section className="pt-4 border-t border-[var(--border-color)] space-y-4">
                            <div>
                              <h3 className="text-[11px] font-semibold text-[var(--text-muted)] mb-2.5">
                                Avatar Presets
                              </h3>
                              <div className="grid grid-cols-2 gap-2">
                                {[
                                  { label: "Classic 10", opts: { hairStyle: "medium-flow", hairColor: "brown", skin: "olive", facialHair: "none" } },
                                  { label: "The Viking", opts: { hairStyle: "long-tied", hairColor: "blonde", skin: "fair", facialHair: "full-beard" } },
                                  { label: "El Fenomeno", opts: { hairStyle: "buzzcut", hairColor: "black", skin: "brown", facialHair: "none" } },
                                  { label: "The Maestro", opts: { hairStyle: "short-fade", hairColor: "gray", skin: "fair", facialHair: "goatee" } },
                                ].map((preset) => (
                                  <button
                                    key={preset.label}
                                    type="button"
                                    onClick={() => {
                                      setAvatar((prev) => ({ ...prev, ...(preset.opts as any) }));
                                      playSound("click");
                                      flashSidebarMsg(`Avatar set to ${preset.label}`);
                                    }}
                                    className="min-h-[36px] px-2.5 py-2 rounded-lg border border-[var(--border-color)] hover:bg-[var(--bg-secondary)]/60 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                                  >
                                    {preset.label}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div>
                              <h3 className="text-[11px] font-semibold text-[var(--text-muted)] mb-2.5">
                                Kit Color
                              </h3>
                              <div className="grid grid-cols-4 gap-2">
                                {[
                                  { id: "blue", label: "Blue", swatch: "#2563eb" },
                                  { id: "crimson", label: "Crimson", swatch: "#dc2626" },
                                  { id: "obsidian", label: "Obsidian", swatch: "#18181b" },
                                  { id: "emerald", label: "Emerald", swatch: "#059669" },
                                  { id: "gold", label: "Gold", swatch: "#eab308" },
                                  { id: "white", label: "White", swatch: "#f8fafc" },
                                  { id: "violet", label: "Violet", swatch: "#7c3aed" },
                                ].map((theme) => {
                                  const isActive = jerseyTheme === theme.id;
                                  return (
                                    <button
                                      key={theme.id}
                                      type="button"
                                      onClick={() => {
                                        setJerseyTheme(theme.id as any);
                                        playSound("click");
                                        flashSidebarMsg(`Kit color set to ${theme.label}`);
                                      }}
                                      className={`min-h-[50px] p-2 rounded-lg border flex flex-col items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                                        isActive
                                          ? "border-[var(--theme-accent)] bg-[var(--bg-secondary)]"
                                          : "border-[var(--border-color)] hover:bg-[var(--bg-secondary)]/50"
                                      }`}
                                    >
                                      <span
                                        className="w-5 h-5 rounded-full border border-black/15"
                                        style={{ backgroundColor: theme.swatch }}
                                      />
                                      <span className="text-[10px] font-medium text-[var(--text-secondary)]">
                                        {theme.label}
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          </section>

                          {/* Quiet Tips */}
                          <section className="pt-4 border-t border-[var(--border-color)] space-y-2 text-[11px] text-[var(--text-muted)] leading-relaxed">
                            <p>
                              <strong className="text-[var(--text-primary)]">Ballon d&apos;Or:</strong> Matching your archetype to your position boosts weekly match ratings.
                            </p>
                            <p>
                              <strong className="text-[var(--text-primary)]">Chemistry:</strong> Playing alongside compatriots grants a 10% stat synergy bonus.
                            </p>
                            <p>
                              <strong className="text-[var(--text-primary)]">World Cup:</strong> Lifting an international trophy carries the largest career legacy multiplier.
                            </p>
                          </section>
                        </div>
                      )}
                    </div>

                    {/* Footer */}
                    <div className="px-5 py-3 border-t border-[var(--border-color)] bg-[var(--bg-secondary)]/60 flex items-center justify-between gap-2 shrink-0">
                      <span className="text-[11px] text-[var(--text-muted)] truncate">
                        Football Legacy
                      </span>
                      <button
                        type="button"
                        onClick={() => closeAndRun(() => setShowCreditsModal(true))}
                        className="text-[11px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Credits &amp; Sources
                      </button>
                    </div>
                  </motion.aside>
                </React.Fragment>
              );
            })()}
          </AnimatePresence>,
          document.body,
        )}

      {/* Credits & Sources Modal */}
      <CreditsModal
        isOpen={showCreditsModal}
        onClose={() => setShowCreditsModal(false)}
      />

      {/* Saved Careers Modal */}
      {showSavedCareersModal && (
        <SavedCareersModal
          isOpen={showSavedCareersModal}
          onClose={() => setShowSavedCareersModal(false)}
          onSelectSlot={(slot) => {
            if (onResumeJourney) {
              onResumeJourney(slot);
            }
          }}
          onNewCareerInSlot={() => {
            setShowSavedCareersModal(false);
            setSetupMode("JOURNEY");
          }}
        />
      )}

      {/* Season Simulation Stats Sandbox Modal */}
      <SeasonSimTesterModal
        isOpen={showSeasonSimTester}
        onClose={() => setShowSeasonSimTester(false)}
      />

      {/* 1950-Today Historical Club & Competition Format Inspector Modal */}
      <HistoricalDatabaseModal
        isOpen={showHistoricalDbModal}
        onClose={() => setShowHistoricalDbModal(false)}
        initialYear={startYear}
      />

      {/* Quick Visual Theme Switcher Modal */}
      <ThemeSwitcherModal
        isOpen={showThemeSwitcher}
        onClose={() => setShowThemeSwitcher(false)}
      />

      {/* Game Features & Simulation Systems Showcase Modal */}
      <FeaturesShowcaseModal
        isOpen={showFeaturesModal}
        onClose={() => setShowFeaturesModal(false)}
        onOpenFullGuide={onGuide}
      />

      {/* Cover Art, Library Assets & Edited Screenshot Showcase Gallery */}
      <PressKitGalleryModal
        isOpen={showPressKitModal}
        onClose={() => setShowPressKitModal(false)}
      />

      <SpotlightTourOverlay
        tourId="launch_modes"
        tourTitle="Football Legacy Mode Tour"
        steps={mainMenuTourSteps}
        intro={TOUR_INTROS.launch_modes}
      />

      <SpotlightTourOverlay
        tourId="sandbox"
        tourTitle="Custom What-If Sandbox Tour"
        steps={sandboxTourSteps}
        intro={TOUR_INTROS.sandbox}
      />
    </div>
  );
}
