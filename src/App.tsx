import {
  getGameStorage,
  initFileHandle,
  verifyFilePermission,
  resetAllGameData,
} from "./utils/storage";
import { playSound, warmAudioEngine } from "./utils/audio";
import { stopNarration, primeNarrationOnGesture } from "./utils/tutorialNarration";
import { runRealGameBoot } from "./utils/gameBoot";
import { useState, useEffect, useLayoutEffect, useRef, useCallback, lazy, Suspense, type ComponentType, type LazyExoticComponent } from "react";
import { motion, AnimatePresence, MotionConfig } from "motion/react";
import { CustomPlayer } from "./types";
import { MainMenu } from "./components/MainMenu";
import { CinematicLaunchOverlay } from "./components/CinematicLaunchOverlay";
import { ModernUtilityBar } from "./components/SaveStatusIndicator";
import { PlayerAvatar } from "./components/PlayerAvatar";

function isChunkLoadError(err: unknown): boolean {
  const msg = err instanceof Error ? `${err.name}: ${err.message}` : String(err || "");
  return /Failed to fetch dynamically imported module|Importing a module script failed|Loading chunk|ChunkLoadError|Outdated Optimize Dep/i.test(
    msg,
  );
}

function lazyWithRetry<T extends ComponentType<any>>(
  factory: () => Promise<{ default: T }>,
  chunkKey: string,
): LazyExoticComponent<T> {
  return lazy(async () => {
    const reloadFlag = `fl_chunk_reload_${chunkKey}`;
    try {
      const mod = await factory();
      try {
        window.sessionStorage.removeItem(reloadFlag);
      } catch {}
      return mod;
    } catch (firstErr) {
      if (isChunkLoadError(firstErr)) {
        // Retry once after a short delay to ride out transient proxy/dev-server hiccups
        await new Promise((r) => setTimeout(r, 350));
        try {
          const mod = await factory();
          try {
            window.sessionStorage.removeItem(reloadFlag);
          } catch {}
          return mod;
        } catch (secondErr) {
          // If still stale after retry, perform one guarded reload to sync with the latest server bundle/hashes
          let alreadyReloaded = false;
          try {
            alreadyReloaded = window.sessionStorage.getItem(reloadFlag) === "1";
            if (!alreadyReloaded) {
              window.sessionStorage.setItem(reloadFlag, "1");
            }
          } catch {
            alreadyReloaded = true;
          }
          if (!alreadyReloaded) {
            window.location.reload();
            return new Promise<{ default: T }>(() => {});
          }
          throw secondErr;
        }
      }
      throw firstErr;
    }
  });
}

const InitialSetupScreen = lazyWithRetry(
  () => import("./components/InitialSetupScreen").then((m) => ({ default: m.InitialSetupScreen })),
  "InitialSetupScreen",
);
const DraftScreen = lazyWithRetry(
  () => import("./components/DraftScreen").then((m) => ({ default: m.DraftScreen })),
  "DraftScreen",
);
const CareerScreen = lazyWithRetry(
  () => import("./components/CareerScreen").then((m) => ({ default: m.CareerScreen })),
  "CareerScreen",
);
const CareerJourneyScreen = lazyWithRetry(
  () => import("./components/CareerJourneyScreen").then((m) => ({ default: m.CareerJourneyScreen })),
  "CareerJourneyScreen",
);
const WhatIfPreviewScreen = lazyWithRetry(
  () => import("./components/WhatIfPreviewScreen").then((m) => ({ default: m.WhatIfPreviewScreen })),
  "WhatIfPreviewScreen",
);
import { calculateChemistry, determineArchetype } from "./data/chemistry";
import { generateBaseAttributes, generateRealisticLongevity } from "./utils/attributeGenerator";
import { simulateCareer } from "./engine/SimulationEngine";
import {
  assignSecretCareerAtStart,
  processCareerStoryline,
} from "./engine/storylineEngine";
import { RAW_PLAYERS, getFullAttributes } from "./data/players";
import { REAL_LIFE_WIKIPEDIA_DB } from "./data/realLifeWikipediaDatabase";
import { getScenarioPlayerSignature } from "./data/scenarioPlayerProfiles";
import {
  generateWhatIfScenario,
  getWhatIfPreCareerStats,
} from "./data/whatIfGenerator";
const TimeTravelSelectScreen = lazyWithRetry(
  () => import("./components/TimeTravelSelectScreen").then((m) => ({ default: m.TimeTravelSelectScreen })),
  "TimeTravelSelectScreen",
);
import {
  TimeTravelScenario,
  computeScenarioPlayerProfile,
} from "./data/timeTravelGenerator";
const GuideScreen = lazyWithRetry(() => import("./components/GuideScreen"), "GuideScreen");
const HallOfFameScreen = lazyWithRetry(() => import("./components/HallOfFameScreen"), "HallOfFameScreen");
const SettingsScreen = lazyWithRetry(() => import("./components/SettingsScreen"), "SettingsScreen");
const WorldRecordsScreen = lazyWithRetry(() => import("./components/WorldRecordsScreen"), "WorldRecordsScreen");
const FrivolityExplorer = lazyWithRetry(
  () => import("./components/FrivolityExplorer").then((m) => ({ default: m.FrivolityExplorer })),
  "FrivolityExplorer",
);
import { NATION_CODES, getNationFlagUrl } from "./utils/logos";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { AchievementIcon } from "./components/AchievementIcon";
import { CheckCircle2, AlertTriangle, Info, Bell, Trophy, Award, Sparkles, X } from "lucide-react";

import {
  incrementGlobalStats,
  checkCareerAchievements,
  checkDraftAchievements,
  checkTimelineAchievements,
  checkMuseumAndRecordsAchievements,
  resetGlobalProfileCache,
} from "./data/achievements";
import { getPositionalRatings } from "./utils/positionalRatings";
import { getComparisonPlayer } from "./utils/playerComparison";
import {
  enrichPlayerWithOvrAndPotential,
  calculateOvr,
  getPotentialValue,
  getPotentialTier,
  normalizePeakConfig,
  computeStartOvrForPeakConfig,
  syncAttributesToTargetOvr,
} from "./utils/ovrSystem";
import {
  createNewSlotId,
  saveToSlot,
  getActiveSlotId,
  loadFromSlot,
  getAllSaveSlots,
} from "./utils/saveSlots";
import { ensurePlayerLifestyle } from "./utils/lifestyleEngine";

const AgentModeWrapper = lazyWithRetry(
  () => import("./components/agent/AgentModeWrapper").then((m) => ({ default: m.AgentModeWrapper })),
  "AgentModeWrapper",
);
const ScoutModeWrapper = lazyWithRetry(
  () => import("./components/scout/ScoutModeWrapper").then((m) => ({ default: m.ScoutModeWrapper })),
  "ScoutModeWrapper",
);

import { AgentCareerSave, AgentProfileState } from "./types/agentCareer";
const FootballLegacyQuizHub = lazyWithRetry(
  () => import("./components/quiz/FootballLegacyQuizHub").then((m) => ({ default: m.FootballLegacyQuizHub })),
  "FootballLegacyQuizHub",
);
import { useTutorial } from "./components/tutorials/TutorialContext";
import { TutorialId } from "./utils/tutorials";
import { CustomCursor } from "./components/CustomCursor";
import { GlobalTooltipLayer } from "./components/GlobalTooltipLayer";
import { scrollAppTo } from "./utils/scroll";

export type GameState =
  | "SETUP"
  | "MENU"
  | "GUIDE"
  | "DRAFTING"
  | "WHAT_IF_PREVIEW"
  | "JOURNEY_CHOICE"
  | "SIMULATING"
  | "RESULTS"
  | "CAREER_JOURNEY"
  | "HALL_OF_FAME"
  | "SETTINGS"
  | "TIME_TRAVEL_SELECT"
  | "TIME_TRAVEL_PREVIEW"
  | "WORLD_RECORDS"
  | "FRIVOLITIES"
  | "AGENT_CAREER"
  | "SCOUT_CAREER"
  | "QUIZ";

export default function App() {
  const [hasVerifiedPermission, setHasVerifiedPermission] = useState(false);
  const [gameState, setGameState] = useState<GameState>("MENU");
  const [agentCareerSave, setAgentCareerSave] = useState<AgentCareerSave | null>(() => {
    try {
      const saved = getGameStorage().getItem("legacy_active_agent_career");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    scrollAppTo(0, 0);
  }, [gameState]);

  const [playerInfo, setPlayerInfo] = useState<{
    name: string;
    nickname?: string;
    nation: string;
    secondNation?: string;
    position: string;
    objective: string;
    selectedGuide: string;
    archetype?: string;
    height?: number;
    weight?: number;
    bodyShape?: "Lean" | "Average" | "Stocky";
    personality?:
      | "Professional"
      | "Maverick"
      | "Leader"
      | "Ambitious"
      | "Loyalist"
      | "Showboat"
      | "Temperamental"
      | "Enigma";
    preferredFoot?: "Left" | "Right" | "Both";
    startYear?: number;
    avatar?: any;
    shirtNumber?: string;
    preferredNumber?: number;
    origin?: string;
    backstory?: string;
  }>({
    name: "Unknown",
    nation: "Unknown",
    position: "ST",
    objective: "Win World Cup",
    selectedGuide: "None",
    archetype: "Balanced",
    height: 180,
    weight: 75,
    bodyShape: "Average",
    personality: "Professional",
    preferredFoot: "Right",
  });
  const [player, setPlayer] = useState<CustomPlayer | null>(null);
  const [whatIfMsg, setWhatIfMsg] = useState<string>("");
  const [whatIfScenario, setWhatIfScenario] = useState<any>(null);
  const [hallOfFame, setHallOfFame] = useState<CustomPlayer[]>([]);
  const [toast, setToast] = useState<{
    message: string;
    type: "info" | "success" | "warning";
  } | null>(null);
  
  const [achievementToast, setAchievementToast] = useState<{
    id: string;
    title: string;
    description: string;
    icon: string;
    category?: string;
  } | null>(null);

  const achievementTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { openTour, triggerFirstTimeTour, refreshSeenFromStorage, resetAll } = useTutorial();

  useEffect(() => {
    const handleAchievement = (e: any) => {
      setAchievementToast(e.detail);
      playSound("achievement");
      if (achievementTimerRef.current) {
        clearTimeout(achievementTimerRef.current);
      }
      achievementTimerRef.current = setTimeout(() => {
        setAchievementToast(null);
        achievementTimerRef.current = null;
      }, 5000);
    };
    window.addEventListener("achievement_unlocked", handleAchievement);
    return () => {
      window.removeEventListener("achievement_unlocked", handleAchievement);
      if (achievementTimerRef.current) {
        clearTimeout(achievementTimerRef.current);
      }
    };
  }, []);

  const [initialLaunchLoading, setInitialLaunchLoading] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem("legacy_intro_shown") !== "true";
    } catch {
      return true;
    }
  });

  const showToast = useCallback(
    (
      message: string,
      type: "info" | "success" | "warning" = "info",
    ) => {
      setToast({ message, type });
    },
    [],
  );

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const isLoadedRef = useRef(false);
  const prevGameStateRef = useRef<GameState | null>(null);
  const [slotSessionKey, setSlotSessionKey] = useState(0);

  const hydrateFromStorage = useCallback(
    (fromImportedOrRestoredFile = false) => {
      const storage = getGameStorage();

      // 1. Load Hall of Fame
      const savedHof = storage.getItem("legacy_hall_of_fame");
      if (savedHof) {
        try {
          setHallOfFame(JSON.parse(savedHof));
        } catch {}
      } else {
        setHallOfFame([]);
      }

      // 2. Load Agent Career Save
      const savedAgent = storage.getItem("legacy_active_agent_career");
      if (savedAgent) {
        try {
          setAgentCareerSave(JSON.parse(savedAgent));
        } catch {}
      }

      // 3. Load Active Game State & Player
      const savedState = storage.getItem("legacy_active_game_state");
      const savedPlayer =
        storage.getItem("legacy_active_player") ||
        storage.getItem("legacy_journey_active_player");
      const savedPlayerInfo = storage.getItem("legacy_active_player_info");
      const savedWhatIfMsg = storage.getItem("legacy_active_what_if_msg");
      const savedWhatIfScenario = storage.getItem(
        "legacy_active_what_if_scenario",
      );

      let loadedPlayer: CustomPlayer | null = null;
      let loadedState: GameState = storage.getItem("legacy_setup_complete")
        ? "MENU"
        : "SETUP";
      let loadedInfo: any = {
        name: storage.getItem("legacy_profile_name") || "Unknown",
        nickname: storage.getItem("legacy_profile_nickname") || "",
        nation: storage.getItem("legacy_profile_nation") || "Unknown",
        position: storage.getItem("legacy_profile_position") || "ST",
        objective: "Win World Cup",
        selectedGuide: "None",
        archetype: "Balanced",
      };

      try {
        if (savedState) loadedState = savedState as GameState;
        if (savedPlayer) loadedPlayer = JSON.parse(savedPlayer);
        if (savedPlayerInfo) loadedInfo = JSON.parse(savedPlayerInfo);

        if (
          [
            "SIMULATING",
            "RESULTS",
            "CAREER_JOURNEY",
            "JOURNEY_CHOICE",
            "WHAT_IF_PREVIEW",
            "TIME_TRAVEL_PREVIEW",
          ].includes(loadedState) &&
          !loadedPlayer
        ) {
          loadedState = "MENU";
        }

        if (savedWhatIfMsg) setWhatIfMsg(savedWhatIfMsg);
        else setWhatIfMsg("");

        if (savedWhatIfScenario) {
          setWhatIfScenario(JSON.parse(savedWhatIfScenario));
        } else {
          setWhatIfScenario(null);
        }
      } catch (e) {
        console.error("Failed to restore active game session", e);
        loadedState = storage.getItem("legacy_setup_complete")
          ? "MENU"
          : "SETUP";
      }

      if (!storage.getItem("legacy_setup_complete")) {
        loadedState = "SETUP";
      } else if (!fromImportedOrRestoredFile) {
        // Always launch onto the Main Menu while keeping hydrated saves ready to resume
        loadedState = "MENU";
      } else if (loadedState === "SETTINGS") {
        // When importing from Settings screen, take user to their restored career or Main Menu
        loadedState = loadedPlayer ? "CAREER_JOURNEY" : "MENU";
      }

      setGameState(loadedState);
      setPlayer(loadedPlayer);
      setPlayerInfo(loadedInfo);
      prevGameStateRef.current = loadedState;
      isLoadedRef.current = true;
      refreshSeenFromStorage();
    },
    [refreshSeenFromStorage],
  );

  // Trigger interactive Launch Mode Overview immediately on first entry to Main Menu
  useEffect(() => {
    if (!initialLaunchLoading && gameState === "MENU") {
      const raf = requestAnimationFrame(() => triggerFirstTimeTour("launch_modes"));
      return () => cancelAnimationFrame(raf);
    }
  }, [initialLaunchLoading, gameState, triggerFirstTimeTour]);

  const bootHydratedRef = useRef(false);

  const runBootHydration = useCallback(async () => {
    if (bootHydratedRef.current) return;
    bootHydratedRef.current = true;
    try {
      hydrateFromStorage(false);
    } catch (err) {
      console.error("Failed initial storage hydration:", err);
    }
    try {
      await Promise.race([
        initFileHandle(() => {
          hydrateFromStorage(true);
          showToast("Restored career save from local backup!", "success");
        }),
        new Promise<void>((resolve) => setTimeout(resolve, 1000)),
      ]);
    } catch (err) {
      console.warn("Backup file handle check skipped during boot:", err);
    }
  }, [hydrateFromStorage, showToast]);

  const handleGlobalClick = () => {
    warmAudioEngine();
    primeNarrationOnGesture();
    if (!hasVerifiedPermission) {
      setHasVerifiedPermission(true);
      void verifyFilePermission(() => {
        hydrateFromStorage(true);
        showToast("Restored career save from linked local file!", "success");
      });
    }
  };

  useEffect(() => {
    if (!initialLaunchLoading && !bootHydratedRef.current) {
      void runRealGameBoot({ onHydrate: runBootHydration });
    }
  }, [initialLaunchLoading, runBootHydration]);

  // Always reset scroll position to the very top whenever entering a new page/mode
  useLayoutEffect(() => {
    scrollAppTo(0, 0);
    if (typeof window !== "undefined") {
      window.scrollTo(0, 0);
    }
  }, [gameState, initialLaunchLoading]);

  useEffect(() => {
    if (!isLoadedRef.current) return;

    const prevState = prevGameStateRef.current;
    prevGameStateRef.current = gameState;

    if (prevState && prevState !== gameState && prevState !== "SETUP") {
      if (gameState === "MENU") {
        playSound("modal_close");
      } else if (gameState !== "SETUP") {
        playSound("tab_switch");
      }
    }

    if (gameState === "MENU") {
      // Only clear active game state if explicitly transitioning back to MENU from an active mode
      if (prevState && prevState !== "MENU" && prevState !== "SETUP") {
        getGameStorage().setItem("legacy_active_game_state", "MENU");
      }
      return;
    }

    if (gameState !== "SETUP") {
      getGameStorage().setItem("legacy_active_game_state", gameState);
      if (player) {
        getGameStorage().setItem("legacy_active_player", JSON.stringify(player));
      }
      getGameStorage().setItem(
        "legacy_active_player_info",
        JSON.stringify(playerInfo),
      );
      getGameStorage().setItem("legacy_active_what_if_msg", whatIfMsg);
      if (whatIfScenario) {
        getGameStorage().setItem(
          "legacy_active_what_if_scenario",
          JSON.stringify(whatIfScenario),
        );
      } else {
        getGameStorage().removeItem("legacy_active_what_if_scenario");
      }
    }
  }, [gameState, player, playerInfo, whatIfMsg, whatIfScenario]);

  const saveToHallOfFame = (finalPlayer: CustomPlayer, state?: any) => {
    setHallOfFame((prev) => {
      const exists = prev.some(
        (p) =>
          p.name === finalPlayer.name &&
          p.goatScore === finalPlayer.goatScore &&
          p.careerStats?.totalGoals === finalPlayer.careerStats?.totalGoals
      );
      if (exists) return prev; // Avoid duplicate saves & stat farming

      // Increment global stats
      if (finalPlayer.careerStats) {
        incrementGlobalStats(
          finalPlayer.careerStats.totalGoals,
          finalPlayer.careerStats.totalAssists,
          finalPlayer.careerStats.ballonDors,
          finalPlayer.careerStats.worldCups,
          finalPlayer.careerSeasons?.length || 0
        );
      }
      if (state) checkCareerAchievements(state, finalPlayer);

      const newHof = [...prev, finalPlayer].sort(
        (a, b) => b.goatScore - a.goatScore,
      );
      checkMuseumAndRecordsAchievements({
        hallOfFame: newHof,
        brokenRecordsCount: finalPlayer.recordsBroken?.length || 0,
      });
      if ((finalPlayer as any).isTimeTravelCareer || (finalPlayer as any).whatIfTitle) {
        checkTimelineAchievements("completed", finalPlayer);
      }
      getGameStorage().setItem("legacy_hall_of_fame",
        JSON.stringify(newHof.slice(0, 50)),
      ); // Keep top 50
      return newHof;
    });
  };

  const deleteFromHallOfFame = (playerToDelete: CustomPlayer) => {
    setHallOfFame((prev) => {
      const newHof = prev.filter(
        (p) =>
          !(
            p.name === playerToDelete.name &&
            p.goatScore === playerToDelete.goatScore
          ),
      );
      getGameStorage().setItem("legacy_hall_of_fame", JSON.stringify(newHof));
      return newHof;
    });
  };

  const startDraft = (
    name: string,
    nation: string,
    position: string = "ST",
    objective: string = "Win World Cup",
    selectedGuide: string = "None",
    archetype: string = "Balanced",
    height: number = 180,
    weight: number = 75,
    bodyShape: "Lean" | "Average" | "Stocky" = "Average",
    personality:
      | "Professional"
      | "Maverick"
      | "Leader"
      | "Ambitious" = "Professional",
    preferredFoot: "Left" | "Right" | "Both" = "Right",
    startYear?: number,
    avatar?: any,
    shirtNumber?: string,
    nickname?: string,
    secondNation?: string,
    origin?: string,
    backstory?: string
  ) => {
    getGameStorage().removeItem("legacy_journey_player_name");
    getGameStorage().removeItem("legacy_journey_active_player");
    getGameStorage().removeItem("legacy_journey_state");
    getGameStorage().removeItem("legacy_journey_phase");
    getGameStorage().removeItem("legacy_journey_current_scenario");
    getGameStorage().removeItem("legacy_journey_latest_season_result");

    setWhatIfMsg("");
    setPlayerInfo({
      name,
      nickname,
      nation,
      secondNation,
      position,
      objective,
      selectedGuide,
      archetype,
      height,
      weight,
      bodyShape,
      personality,
      preferredFoot,
      startYear,
      avatar,
      shirtNumber,
      preferredNumber: shirtNumber ? parseInt(shirtNumber, 10) : undefined,
      origin,
      backstory
    });
    setGameState("DRAFTING");
  };

  const handleDraftComplete = (draftedPlayer: CustomPlayer) => {
    // Determine chemistry and archetype
    const { bonuses, score } = calculateChemistry(draftedPlayer);

    // If the user chose an explicit archetype in setup, use it. Otherwise compute it dynamically based on the final stats!
    const finalArchetype =
      playerInfo.archetype && playerInfo.archetype !== "Balanced"
        ? playerInfo.archetype
        : determineArchetype(draftedPlayer.attributes);

    const posRatings = getPositionalRatings(draftedPlayer.attributes);

    // Use chosen position
    const bestPos = playerInfo.position;

    // Apply baseline height and foot adjustments
    let heightBonus = 0;
    if (playerInfo.height && playerInfo.height > 190) heightBonus = 3;
    else if (playerInfo.height && playerInfo.height < 175) heightBonus = -2;

    if (heightBonus !== 0) {
      draftedPlayer.attributes.heading = Math.min(
        99,
        Math.max(1, draftedPlayer.attributes.heading + heightBonus * 2),
      );
      draftedPlayer.attributes.strength = Math.min(
        99,
        Math.max(1, draftedPlayer.attributes.strength + heightBonus * 2),
      );
      draftedPlayer.attributes.agility = Math.max(
        1,
        draftedPlayer.attributes.agility - heightBonus * 2,
      );
    }

    // Weight / Body shape adjustments
    let weightPenalty = 0;
    if (playerInfo.weight && playerInfo.weight >= 90)
      weightPenalty = Math.floor((playerInfo.weight - 85) / 5) * 2;
    if (playerInfo.weight && playerInfo.weight <= 65) weightPenalty = -2;

    if (weightPenalty > 0) {
      draftedPlayer.attributes.pace = Math.max(
        1,
        draftedPlayer.attributes.pace - weightPenalty,
      );
      draftedPlayer.attributes.acceleration = Math.max(
        1,
        draftedPlayer.attributes.acceleration - weightPenalty,
      );
      draftedPlayer.attributes.agility = Math.max(
        1,
        draftedPlayer.attributes.agility - weightPenalty,
      );
      draftedPlayer.attributes.strength = Math.min(
        99,
        draftedPlayer.attributes.strength + weightPenalty,
      );
    } else if (weightPenalty < 0) {
      draftedPlayer.attributes.pace = Math.min(
        99,
        draftedPlayer.attributes.pace - weightPenalty,
      );
      draftedPlayer.attributes.acceleration = Math.min(
        99,
        draftedPlayer.attributes.acceleration - weightPenalty,
      );
      draftedPlayer.attributes.agility = Math.min(
        99,
        draftedPlayer.attributes.agility - weightPenalty,
      );
      draftedPlayer.attributes.strength = Math.max(
        1,
        draftedPlayer.attributes.strength + weightPenalty,
      );
    }

    if (playerInfo.bodyShape === "Stocky") {
      draftedPlayer.attributes.strength = Math.min(
        99,
        draftedPlayer.attributes.strength + 3,
      );
      draftedPlayer.attributes.agility = Math.max(
        1,
        draftedPlayer.attributes.agility - 2,
      );
      draftedPlayer.attributes.acceleration = Math.max(
        1,
        draftedPlayer.attributes.acceleration - 2,
      );
    } else if (playerInfo.bodyShape === "Lean") {
      draftedPlayer.attributes.agility = Math.min(
        99,
        draftedPlayer.attributes.agility + 3,
      );
      draftedPlayer.attributes.acceleration = Math.min(
        99,
        draftedPlayer.attributes.acceleration + 3,
      );
      draftedPlayer.attributes.strength = Math.max(
        1,
        draftedPlayer.attributes.strength - 3,
      );
    }

    // Apply chosen Trait (Archetype) bonuses if the player chose one
    if (playerInfo.archetype && playerInfo.archetype !== "Balanced") {
      if (playerInfo.archetype === "Complete Forward") {
        draftedPlayer.attributes.finishing += 4;
        draftedPlayer.attributes.strength += 3;
        draftedPlayer.attributes.heading += 3;
      }
      if (playerInfo.archetype === "Playmaker") {
        draftedPlayer.attributes.passing += 4;
        draftedPlayer.attributes.vision += 4;
        draftedPlayer.attributes.ballControl += 4;
      }
      if (playerInfo.archetype === "Engine") {
        draftedPlayer.attributes.stamina += 6;
        draftedPlayer.attributes.tackling += 4;
        draftedPlayer.attributes.defensiveAwareness += 3;
      }
      if (playerInfo.archetype === "Speed Demon") {
        draftedPlayer.attributes.pace += 5;
        draftedPlayer.attributes.acceleration += 5;
        draftedPlayer.attributes.agility += 4;
      }
      if (playerInfo.archetype === "Defensive Anchor") {
        draftedPlayer.attributes.defensiveAwareness += 5;
        draftedPlayer.attributes.tackling += 5;
        draftedPlayer.attributes.strength += 4;
      }
      if (playerInfo.archetype === "Poacher") {
        draftedPlayer.attributes.finishing += 6;
        draftedPlayer.attributes.positioning += 6;
        draftedPlayer.attributes.agility += 3;
      }
      if (playerInfo.archetype === "Target Man") {
        draftedPlayer.attributes.heading += 6;
        draftedPlayer.attributes.strength += 6;
        draftedPlayer.attributes.finishing += 3;
      }
      if (playerInfo.archetype === "Maestro") {
        draftedPlayer.attributes.freeKicks += 8;
        draftedPlayer.attributes.crossing += 5;
        draftedPlayer.attributes.longShots += 4;
      }

      Object.keys(draftedPlayer.attributes).forEach((k) => {
        (draftedPlayer.attributes as any)[k] = Math.min(
          99,
          Math.max(1, (draftedPlayer.attributes as any)[k] || 50),
        );
      });
    }

    
    const compPlayer = getComparisonPlayer(draftedPlayer as any);
    const finalizedPlayer = enrichPlayerWithOvrAndPotential(
      assignSecretCareerAtStart({
        ...draftedPlayer,
        name: playerInfo.name,
        nickname: playerInfo.nickname,
        nation: playerInfo.nation,
        secondNation: playerInfo.secondNation,
        origin: playerInfo.origin as any,
        backstory: playerInfo.backstory as any,
        avatar: playerInfo.avatar,
        objective: playerInfo.objective,
        selectedGuide: playerInfo.selectedGuide,
        startYear: playerInfo.startYear || new Date().getFullYear(),
        chemistryBonuses: bonuses,
        chemistryScore: score,
        archetype: finalArchetype,
        position: bestPos,
        height: playerInfo.height,
        weight: playerInfo.weight,
        bodyShape: playerInfo.bodyShape,
        personality: playerInfo.personality,
        preferredFoot: playerInfo.preferredFoot,
        shirtNumber: playerInfo.shirtNumber,
        preferredNumber: playerInfo.shirtNumber ? parseInt(playerInfo.shirtNumber, 10) : undefined,
        comparisonPlayer: compPlayer.name,
        comparisonNation: compPlayer.nation,
      }),
    );

    const newSlotId = createNewSlotId();
    saveToSlot(newSlotId, {
      player: finalizedPlayer,
      playerInfo,
      gameState: "JOURNEY_CHOICE",
    });

    checkDraftAchievements(finalizedPlayer, score);

    setPlayer(finalizedPlayer);
    setGameState("JOURNEY_CHOICE");
  };

  const startFastSim = () => {
    setGameState("SIMULATING");
  };

  const startCareerJourney = () => {
    const existingActiveSlotId =
      gameState === "JOURNEY_CHOICE" ? getActiveSlotId() : null;
    getGameStorage().removeItem("legacy_journey_player_name");
    getGameStorage().removeItem("legacy_journey_slot_id");
    getGameStorage().removeItem("legacy_journey_active_player");
    getGameStorage().removeItem("legacy_journey_state");
    getGameStorage().removeItem("legacy_journey_phase");
    getGameStorage().removeItem("legacy_journey_current_scenario");
    getGameStorage().removeItem("legacy_journey_latest_season_result");
    if (player) {
      const targetSlotId = existingActiveSlotId || createNewSlotId();
      saveToSlot(targetSlotId, {
        player,
        playerInfo,
        gameState: "CAREER_JOURNEY",
        whatIfMsg,
        whatIfScenario,
      });
    }
    setSlotSessionKey((k) => k + 1);
    setGameState("CAREER_JOURNEY");
  };

  const startQuickJourney = (
    name: string,
    nation: string,
    position?: string,
    objective?: string,
    selectedGuide: string = "None",
    archetype: string = "Balanced",
    height: number = 180,
    weight: number = 75,
    bodyShape: "Lean" | "Average" | "Stocky" = "Average",
    personality:
      | "Professional"
      | "Maverick"
      | "Leader"
      | "Ambitious" | "Loyalist" | "Showboat" | "Temperamental" | "Enigma" = "Professional",
    preferredFoot: "Left" | "Right" | "Both" = "Right",
    startYear?: number,
    avatar?: any,
    shirtNumber?: string,
    nickname?: string,
    secondNation?: string,
    origin?: string,
    backstory?: string, lifestyleEnabled?: boolean
  ) => {
    getGameStorage().removeItem("legacy_journey_player_name");
    getGameStorage().removeItem("legacy_journey_active_player");
    getGameStorage().removeItem("legacy_journey_state");
    getGameStorage().removeItem("legacy_journey_phase");
    getGameStorage().removeItem("legacy_journey_current_scenario");
    getGameStorage().removeItem("legacy_journey_latest_season_result");

    setWhatIfMsg("");
    let attrs = generateBaseAttributes(position || "ST", archetype) as any;

    let heightBonus = 0;
    if (height > 190) heightBonus = 3;
    else if (height < 175) heightBonus = -2;

    if (heightBonus !== 0) {
      attrs.heading += heightBonus * 2;
      attrs.strength += heightBonus * 2;
      attrs.agility -= heightBonus * 2;
    }

    // Weight / Body shape adjustments
    let weightPenalty = 0;
    if (weight && weight >= 90)
      weightPenalty = Math.floor((weight - 85) / 5) * 2;
    if (weight && weight <= 65) weightPenalty = -2;

    if (weightPenalty > 0) {
      attrs.pace -= weightPenalty;
      attrs.acceleration -= weightPenalty;
      attrs.agility -= weightPenalty;
      attrs.strength += weightPenalty;
    } else if (weightPenalty < 0) {
      attrs.pace -= weightPenalty;
      attrs.acceleration -= weightPenalty;
      attrs.agility -= weightPenalty;
      attrs.strength += weightPenalty;
    }

    if (bodyShape === "Stocky") {
      attrs.strength += 3;
      attrs.agility -= 2;
      attrs.acceleration -= 2;
    } else if (bodyShape === "Lean") {
      attrs.agility += 3;
      attrs.acceleration += 3;
      attrs.strength -= 3;
    }

    if (archetype === "Complete Forward") {
      attrs.finishing += 15;
      attrs.strength += 10;
      attrs.heading += 10;
      attrs.positioning += 10;
    }
    if (archetype === "Playmaker") {
      attrs.passing += 15;
      attrs.vision += 15;
      attrs.ballControl += 15;
      attrs.agility += 10;
    }
    if (archetype === "Engine") {
      attrs.stamina += 20;
      attrs.tackling += 15;
      attrs.defensiveAwareness += 10;
      attrs.passing += 10;
    }
    if (archetype === "Speed Demon") {
      attrs.pace += 20;
      attrs.acceleration += 20;
      attrs.agility += 15;
      attrs.stamina -= 5;
    }
    if (archetype === "Defensive Anchor") {
      attrs.defensiveAwareness += 20;
      attrs.tackling += 20;
      attrs.strength += 10;
      attrs.stamina += 10;
    }
    if (archetype === "Poacher") {
      attrs.finishing += 20;
      attrs.positioning += 20;
      attrs.agility += 10;
      attrs.passing -= 5;
      attrs.vision -= 5;
    }
    if (archetype === "Target Man") {
      attrs.heading += 20;
      attrs.strength += 20;
      attrs.finishing += 10;
      attrs.pace -= 10;
      attrs.acceleration -= 10;
    }
    if (archetype === "Maestro") {
      attrs.freeKicks += 25;
      attrs.crossing += 20;
      attrs.longShots += 15;
      attrs.vision += 10;
    }
    if (archetype === "Explosive Winger") {
      attrs.pace += 20;
      attrs.acceleration += 20;
      attrs.dribbling += 15;
      attrs.agility += 15;
      attrs.crossing += 10;
    }
    if (archetype === "Inside Forward" || archetype === "Inside Forward / Inverted Winger" || archetype === "Dribbling Wizard") {
      attrs.finishing += 15;
      attrs.dribbling += 15;
      attrs.ballControl += 15;
      attrs.curve += 15;
      attrs.longShots += 10;
      attrs.agility += 10;
    }

    Object.keys(attrs).forEach((k) => {
      attrs[k] = Math.min(99, Math.max(1, attrs[k] || 50));
    });

    const player = enrichPlayerWithOvrAndPotential(
      assignSecretCareerAtStart({
        name,
        nickname,
        nation,
        secondNation,
        origin: origin as any,
        backstory: backstory as any,
        avatar,
        objective: objective || "Win World Cup",
        selectedGuide,
        archetype: archetype !== "Balanced" ? archetype : "Playmaker", // default fallback for quick journey
        position: position || "ST",
        height,
        weight,
        bodyShape,
        personality,
        preferredFoot,
        shirtNumber,
        preferredNumber: shirtNumber ? parseInt(shirtNumber, 10) : undefined,
        attributes: attrs,
        hiddenAttributes: {
          leadership: 60,
          bigMatchPerformance: 65,
          consistency: 65,
          injuryRisk: 50,
          clutchFactor: 65,
          longevity: generateRealisticLongevity(backstory, archetype),
        },
        draftHistory: {} as any,
        chemistryBonuses: ["Youth Prospect", "Rising Star"],
        chemistryScore: 100,
        startAge: backstory === "Wonderkid" ? 17 : backstory === "Hard Worker" ? 19 : backstory === "Journeyman Prospect" ? 20 : backstory === "Late Bloomer" ? 21 : 18,
        lifestyle: lifestyleEnabled ? ensurePlayerLifestyle({} as any, 0, startYear || 2024) : undefined,
        careerStats: {
          totalMatches: 0,
          totalGoals: 0,
          totalAssists: 0,
          averageRating: 0,
          ballonDors: 0,
          championsLeagues: 0,
          leagueTitles: 0,
          worldCups: 0,
          continentalCups: 0,
          goldenBoots: 0,
          europeanGoldenShoes: 0,
          legendarySeasons: 0,
        },
        careerSeasons: [],
        goatScore: 0,
        recordsBroken: [],
        startYear: startYear || new Date().getFullYear(),
      }),
    );

    const nextPlayerInfo = {
      name,
      nickname,
      nation,
      secondNation,
      origin,
      backstory,
      position: position || "ST",
      objective: objective || "Win World Cup",
      selectedGuide,
      archetype,
      height,
      weight,
      bodyShape,
      personality,
      preferredFoot,
      startYear,
      avatar,
      shirtNumber,
      preferredNumber: shirtNumber ? parseInt(shirtNumber, 10) : undefined,
    };

    setPlayerInfo(nextPlayerInfo);

    const newSlotId = createNewSlotId();
    saveToSlot(newSlotId, {
      player,
      playerInfo: nextPlayerInfo,
      gameState: "CAREER_JOURNEY",
    });

    setSlotSessionKey((k) => k + 1);
    setPlayer(player);
    setGameState("CAREER_JOURNEY");
  };

  useEffect(() => {
    if (gameState === "SIMULATING" && player) {
      // Small timeout for visual effect
      const timer = setTimeout(() => {
        const simulated = processCareerStoryline(simulateCareer(player));
        if (whatIfScenario && whatIfScenario.baseTemplatePlayer) {
          let baseSimulatedStats: any;
          const baseName = typeof whatIfScenario.baseTemplatePlayer === "string"
            ? whatIfScenario.baseTemplatePlayer
            : whatIfScenario.baseTemplatePlayer?.name;
          const wikiDb = REAL_LIFE_WIKIPEDIA_DB[whatIfScenario.player] || (baseName ? REAL_LIFE_WIKIPEDIA_DB[baseName] : undefined);
          
          if (wikiDb) {
            baseSimulatedStats = {
              totalMatches: wikiDb.appearances || 0,
              totalGoals: wikiDb.goals || 0,
              totalAssists: wikiDb.assists || 0,
              championsLeagues: wikiDb.championsLeagues || 0,
              worldCups: wikiDb.worldCups || 0,
              ballonDors: wikiDb.ballonDors || 0,
              goldenBoots: wikiDb.goldenBoots || 0,
              europeanGoldenShoes: wikiDb.europeanGoldenShoes || 0,
            };
          } else if (whatIfScenario.realStats) {
            baseSimulatedStats = {
              totalMatches: whatIfScenario.realStats.appearances || 0,
              totalGoals: whatIfScenario.realStats.goals || 0,
              totalAssists: whatIfScenario.realStats.assists || 0,
              championsLeagues: whatIfScenario.realStats.ucls || 0,
              worldCups: whatIfScenario.realStats.wcs || 0,
              ballonDors: whatIfScenario.realStats.bdos || 0,
              goldenBoots: whatIfScenario.realStats.goldenBoots || 0,
              europeanGoldenShoes:
                whatIfScenario.realStats.europeanGoldenShoes || 0,
            };
          } else {
            // Do not simulate, as it provides inaccurate/random baseline
            baseSimulatedStats = {
              totalMatches: 0,
              totalGoals: 0,
              totalAssists: 0,
              championsLeagues: 0,
              worldCups: 0,
              ballonDors: 0,
              goldenBoots: 0,
              europeanGoldenShoes: 0,
            };
          }
          (simulated as any).whatIfBaselineStats = baseSimulatedStats;
        }
        setPlayer(simulated);
        setGameState("RESULTS");
      }, 700);
      return () => clearTimeout(timer);
    }
  }, [gameState, player, whatIfScenario]);

  const handleWhatIf = (customScenario?: any) => {
    const scenario = customScenario || generateWhatIfScenario();
    const sig = getScenarioPlayerSignature(scenario.player);

    // Find the real template for this player to base stats on
    const template = RAW_PLAYERS.find(
      (p) =>
        p.name.toLowerCase() === scenario.player.toLowerCase() ||
        (sig && p.name.toLowerCase() === sig.canonicalName.toLowerCase()),
    );
    const wikiDb =
      REAL_LIFE_WIKIPEDIA_DB[scenario.player] ||
      (sig ? REAL_LIFE_WIKIPEDIA_DB[sig.canonicalName] : undefined);
    let baseAttrs: any;
    let archetype = "CM"; // default fallback

    if (template) {
      const templateAtts = getFullAttributes(template);
      baseAttrs = {
        ...templateAtts,
        ...(sig?.defaultAttributePatches || {}),
        ...scenario.boosts,
      };
    } else {
      // Fallback
      baseAttrs = {
        ...generateBaseAttributes(scenario.startPosition || "CM", archetype),
        ...(sig?.defaultAttributePatches || {}),
        ...scenario.boosts,
      };
    }

    // Dynamically calculate archetype and position
    archetype = sig?.archetypeOverride || determineArchetype(baseAttrs);
    const posRatings = getPositionalRatings(baseAttrs);
    const bestPos =
      scenario.startPosition ||
      Object.keys(posRatings).reduce((a, b) =>
        posRatings[a] > posRatings[b] ? a : b,
      );

    const resolvedRealStats =
      template?.realStats ||
      (wikiDb
        ? {
            appearances: wikiDb.appearances,
            goals: wikiDb.goals,
            assists: wikiDb.assists,
            bdos: wikiDb.ballonDors,
            ucls: wikiDb.championsLeagues,
            wcs: wikiDb.worldCups,
            goldenBoots: wikiDb.goldenBoots,
            europeanGoldenShoes: wikiDb.europeanGoldenShoes,
          }
        : undefined);

    const whatIfPreStats = getWhatIfPreCareerStats(scenario);
    const whatIfPastStats = {
      totalMatches: whatIfPreStats.totalMatches,
      totalGoals: whatIfPreStats.totalGoals,
      totalAssists: whatIfPreStats.totalAssists,
      averageRating: whatIfPreStats.totalMatches > 0 ? 7.42 : 0,
      ballonDors: whatIfPreStats.ballonDors,
      championsLeagues: whatIfPreStats.championsLeagues,
      leagueTitles: whatIfPreStats.leagueTitles,
      worldCups: whatIfPreStats.worldCups,
      continentalCups: whatIfPreStats.continentalCups,
      goldenBoots: whatIfPreStats.goldenBoots,
      europeanGoldenShoes: whatIfPreStats.europeanGoldenShoes,
      legendarySeasons: 0,
    };

    const resolvedPeakConfig = scenario.peakConfig
      ? normalizePeakConfig(scenario.peakConfig)
      : undefined;
    const resolvedStartAge = scenario.startAge || 20;

    const whatIfPlayer = enrichPlayerWithOvrAndPotential(
      assignSecretCareerAtStart({
        name: scenario.player,
        nation: scenario.nation,
        objective: "Rewrite History",
        attributes: baseAttrs as any,
        hiddenAttributes: {
          leadership: baseAttrs.leadership || 70,
          bigMatchPerformance: baseAttrs.bigMatchPerformance || 75,
          consistency: baseAttrs.consistency || 74,
          injuryRisk: baseAttrs.injuryRisk || 45,
          clutchFactor: baseAttrs.clutchFactor || 75,
          longevity: baseAttrs.longevity || generateRealisticLongevity(undefined, archetype),
          ...scenario.boosts,
          ...(resolvedPeakConfig
            ? {
                dynamicPotential: resolvedPeakConfig.peakOvr,
                basePotential: resolvedPeakConfig.peakOvr,
                careerPeakOffset: 0,
              }
            : {}),
        },
        draftHistory: {} as any,
        chemistryBonuses: [scenario.name, "What If..."],
        chemistryScore: 250,
        archetype,
        position: bestPos,
        height: template?.height,
        preferredFoot: template?.preferredFoot,
        startClub: scenario.startClub,
        startAge: resolvedStartAge,
        startYear:
          scenario.startYear ||
          (template?.birthYear
            ? template.birthYear + resolvedStartAge
            : template?.peakYear
              ? template.peakYear - (26 - resolvedStartAge)
              : undefined),
        roleEvolution: sig?.recommendedRoleEvolution,
        evolutionAge: sig?.recommendedEvolutionAge,
        targetEvolutionPosition: sig?.recommendedTargetPos,
        scoringFocus: sig?.recommendedScoringFocus,
        peakConfig: resolvedPeakConfig,
        careerStats: whatIfPastStats,
        preCareerBaseline: {
          ...whatIfPastStats,
          note: whatIfPreStats.careerNote,
        },
        careerSeasons: [],
        goatScore: 0,
        recordsBroken: [],
        realStats: resolvedRealStats,
      }),
    );

    if (resolvedPeakConfig) {
      const targetLaunchOvr = computeStartOvrForPeakConfig(
        resolvedStartAge,
        resolvedPeakConfig
      );
      const syncedOvr = syncAttributesToTargetOvr(
        whatIfPlayer,
        targetLaunchOvr,
        resolvedPeakConfig.peakOvr
      );
      whatIfPlayer.ovr = syncedOvr;
      whatIfPlayer.potential = resolvedPeakConfig.peakOvr;
      whatIfPlayer.potentialTier = getPotentialTier(resolvedPeakConfig.peakOvr);
      if (whatIfPlayer.hiddenAttributes) {
        whatIfPlayer.hiddenAttributes.dynamicPotential = resolvedPeakConfig.peakOvr;
        whatIfPlayer.hiddenAttributes.basePotential = resolvedPeakConfig.peakOvr;
        whatIfPlayer.hiddenAttributes.careerPeakOffset = 0;
      }
    } else {
      const templatePeakOvr = template
        ? calculateOvr(getFullAttributes(template), template.type)
        : 0;
      if (templatePeakOvr > 0 && whatIfPlayer.potential < templatePeakOvr) {
        whatIfPlayer.potential = Math.max(whatIfPlayer.potential, templatePeakOvr);
        whatIfPlayer.potentialTier = getPotentialTier(whatIfPlayer.potential);
      }
    }

    // Create base template player to simulate a baseline real career for comparison
    const baseTemplateAtts = template ? getFullAttributes(template) : (whatIfPlayer.attributes as any);
    const baseTemplatePlayer: CustomPlayer = {
      ...whatIfPlayer,
      attributes: baseTemplateAtts,
      hiddenAttributes: {
        ...whatIfPlayer.hiddenAttributes,
        injuryRisk: baseTemplateAtts?.injuryRisk ?? 48,
        longevity: baseTemplateAtts?.longevity ?? 62,
      },
      startClub: template?.club || "Unknown FC",
      chemistryBonuses: [],
    };

    setWhatIfScenario({
      ...scenario,
      baseTemplatePlayer,
      realStats: resolvedRealStats,
    });
    setPlayer(whatIfPlayer);
    setWhatIfMsg(scenario.name);
    setGameState("WHAT_IF_PREVIEW");
  };

  const handleTimeTravelSelect = (scenario: TimeTravelScenario) => {
    const profile = computeScenarioPlayerProfile(scenario);
    const sig = getScenarioPlayerSignature(scenario.player);
    const template = RAW_PLAYERS.find(
      (p) =>
        p.name.toLowerCase() === scenario.player.toLowerCase() ||
        (sig && p.name.toLowerCase() === sig.canonicalName.toLowerCase()),
    );

    const baseAttrs: any = { ...profile.startingAttributes };
    const archetype: string =
      sig?.archetypeOverride || determineArchetype(baseAttrs) || "ST";
    const bestPos = profile.position || template?.type || "ST";

    const loyaltyValue =
      profile.loyaltyMode === "loyal"
        ? 99
        : profile.loyaltyMode === "nomad"
          ? 22
          : 68;

    let baseHidden: any = {
      injuryRisk: profile.resolvedHiddenBoosts.injuryRisk,
      longevity: profile.resolvedHiddenBoosts.longevity,
      clutchFactor: profile.resolvedHiddenBoosts.clutchFactor,
      bigMatchPerformance: profile.resolvedHiddenBoosts.bigMatchPerformance,
      consistency: profile.resolvedHiddenBoosts.consistency,
      professionalism: 86,
      trainingWorkRate: 86,
      loyalty: loyaltyValue,
      mediaHandling: 68,
      leadership: (template as any)?.leadership || 78,
      dynamicPotential: profile.peakPot,
    };
    if (scenario.hiddenBoosts) {
      baseHidden = {
        ...baseHidden,
        ...scenario.hiddenBoosts,
        ...profile.resolvedHiddenBoosts,
        loyalty: loyaltyValue,
        dynamicPotential: profile.peakPot,
      };
    }

    const pastStats = {
      totalMatches: profile.preCareerStats.totalMatches,
      totalGoals: profile.preCareerStats.totalGoals,
      totalAssists: profile.preCareerStats.totalAssists,
      averageRating: profile.preCareerStats.totalMatches > 0 ? 7.45 : 0,
      ballonDors: profile.preCareerStats.ballonDors,
      championsLeagues: profile.preCareerStats.championsLeagues,
      leagueTitles: profile.preCareerStats.leagueTitles,
      worldCups: profile.preCareerStats.worldCups,
      continentalCups: profile.preCareerStats.continentalCups,
      goldenBoots: profile.preCareerStats.goldenBoots,
      europeanGoldenShoes: profile.preCareerStats.europeanGoldenShoes,
      legendarySeasons: 0,
    };

    const enrichedBase = enrichPlayerWithOvrAndPotential(
      assignSecretCareerAtStart({
        name: scenario.player,
        nation:
          template?.nation ||
          profile.nationality ||
          "Unknown",
        objective: "Rewrite History",
        attributes: baseAttrs,
        hiddenAttributes: baseHidden,
        draftHistory: {} as any,
        chemistryBonuses: [
          scenario.title,
          profile.scenarioModifierLabel || "Time Traveler",
        ],
        chemistryScore: 250,
        archetype,
        position: bestPos,
        startClub: scenario.startClub,
        startAge: scenario.startAge,
        startYear: scenario.startYear,
        whatIfTitle: scenario.title,
        whatIfTheme: scenario.theme || "transfer",
        careerStats: pastStats,
        preCareerBaseline: {
          ...pastStats,
          note: profile.preCareerStats.careerNote,
        },
        careerSeasons: [],
        goatScore: 0,
        recordsBroken: [],
        realStats: template?.realStats || {
          appearances: profile.realCareerTotals.appearances,
          goals: profile.realCareerTotals.goals,
          assists: profile.realCareerTotals.assists,
          bdos: profile.realCareerTotals.ballonDors,
          ucls: profile.realCareerTotals.championsLeagues,
          wcs: profile.realCareerTotals.worldCups,
          goldenBoots: profile.realCareerTotals.goldenBoots,
          europeanGoldenShoes: profile.realCareerTotals.europeanGoldenShoes,
        },
      }),
    );

    const ttPlayer: CustomPlayer = {
      ...enrichedBase,
      ovr: profile.startOvr,
      potential: profile.peakPot,
      potentialTier: getPotentialTier(profile.peakPot),
      isTimeTravelCareer: true,
      roleEvolution: profile.roleEvolution,
      evolutionAge: profile.evolutionAge,
      targetEvolutionPosition: profile.targetEvolutionPosition,
      scoringFocus: profile.scoringFocus,
      signaturePeakNote: profile.evolutionLabel,
      hiddenAttributes: {
        ...enrichedBase.hiddenAttributes,
        ...baseHidden,
        dynamicPotential: profile.peakPot,
      },
    };

    const ttBaseAtts = template
      ? getFullAttributes(template)
      : (ttPlayer.attributes as any);
    const baseTemplatePlayer: CustomPlayer = {
      ...ttPlayer,
      ovr: profile.baseTemplateOvr,
      attributes: ttBaseAtts,
      hiddenAttributes: {
        ...ttPlayer.hiddenAttributes,
        injuryRisk: (ttBaseAtts as any)?.injuryRisk ?? 48,
        longevity: (ttBaseAtts as any)?.longevity ?? 62,
      },
      startClub: template?.club || "Unknown FC",
      chemistryBonuses: [],
    };

    setWhatIfScenario({
      ...scenario,
      baseTemplatePlayer,
      scenarioProfile: profile,
      realStats: ttPlayer.realStats,
      name: scenario.title,
    });
    checkTimelineAchievements("timetravel");

    setPlayer(ttPlayer);
    setWhatIfMsg(scenario.title);
    setGameState("TIME_TRAVEL_PREVIEW");
  };

  const restart = () => {
    getGameStorage().removeItem("legacy_active_game_state");
    getGameStorage().removeItem("legacy_active_player");
    getGameStorage().removeItem("legacy_active_player_info");
    getGameStorage().removeItem("legacy_active_what_if_msg");
    getGameStorage().removeItem("legacy_active_what_if_scenario");
    getGameStorage().removeItem("legacy_journey_player_name");
    getGameStorage().removeItem("legacy_journey_active_player");
    getGameStorage().removeItem("legacy_journey_state");
    getGameStorage().removeItem("legacy_journey_phase");
    getGameStorage().removeItem("legacy_journey_current_scenario");
    getGameStorage().removeItem("legacy_journey_latest_season_result");
    getGameStorage().removeItem("legacy_draft_player_name");
    getGameStorage().removeItem("legacy_draft_current_step");
    getGameStorage().removeItem("legacy_drafted_stats");
    getGameStorage().removeItem("legacy_draft_history");
    setPlayer(null);
    setGameState("MENU");
  };

  const handleResetData = async () => {
    stopNarration();
    resetAll();
    resetGlobalProfileCache();
    await resetAllGameData({ preserveSettings: true });
    prevGameStateRef.current = "SETUP";
    setHallOfFame([]);
    setAgentCareerSave(null);
    setPlayer(null);
    setWhatIfMsg("");
    setWhatIfScenario(null);
    setPlayerInfo({
      name: "Unknown",
      nation: "Unknown",
      position: "ST",
      objective: "Win World Cup",
      selectedGuide: "None",
      archetype: "Balanced",
      height: 180,
      weight: 75,
      bodyShape: "Average",
      personality: "Professional",
      preferredFoot: "Right",
    });
    setSlotSessionKey((k) => k + 1);
    refreshSeenFromStorage();
    setGameState("SETUP");
    showToast("All game data reset! Starting fresh.", "success");
  };

  return (
    <MotionConfig reducedMotion="user">
    <ErrorBoundary>
      <div
        id="main-scroll-container"
        onClickCapture={handleGlobalClick}
        className="h-[100dvh] bg-[var(--bg-primary)] text-[var(--text-primary)] font-sans selection:bg-indigo-500/30 w-full overflow-y-auto overflow-x-clip custom-scrollbar relative"
      >
        <div className="relative w-full min-h-[100dvh] flex flex-col">
          {initialLaunchLoading ? (
            <CinematicLaunchOverlay
              key="cinematicLaunchOverlay"
              onHydrate={runBootHydration}
              onComplete={() => setInitialLaunchLoading(false)}
            />
          ) : (
            <div
              key="mainAppContent"
              className="w-full min-h-[100dvh] flex flex-col panel-enter"
            >

              {gameState !== "SETUP" && (
                <ModernUtilityBar
                  gameState={gameState}
                  onRestoredFromBackup={() => hydrateFromStorage(true)}
                  onNotify={showToast}
                  onReplayTutorial={(() => {
                    const tourMap: Partial<Record<GameState, TutorialId>> = {
                      MENU: "launch_modes",
                      CAREER_JOURNEY: "career_journey",
                      AGENT_CAREER: "agent_career",
                      SCOUT_CAREER: "scout_career",
                      DRAFTING: "draft",
                      TIME_TRAVEL_SELECT: "time_travel",
                      QUIZ: "quiz",
                    };
                    const targetTour = tourMap[gameState];
                    return targetTour ? () => openTour(targetTour) : undefined;
                  })()}
                  tutorialLabel={gameState === "MENU" ? "Mode Tour" : "Tutorial"}
                />
              )}

              <div
                className={`relative w-full flex-1 flex flex-col ${
                  gameState === "CAREER_JOURNEY" ||
                  gameState === "AGENT_CAREER" ||
                  gameState === "SCOUT_CAREER"
                    ? "px-2 sm:px-3 lg:px-4 py-1.5 sm:py-2"
                    : gameState === "MENU"
                      ? "px-2 sm:px-4 lg:px-5 pt-1 pb-4"
                      : "px-2 sm:px-4 lg:px-5 py-2 sm:py-3"
                }`}
              >
                <Suspense
                  fallback={
                    <div className="w-full min-h-[60vh] flex flex-col items-center justify-center gap-3 text-slate-400">
                      <div className="w-7 h-7 rounded-full border-2 border-slate-700 border-t-amber-400 animate-spin" />
                      <span className="text-xs uppercase tracking-widest font-medium">Loading mode…</span>
                    </div>
                  }
                >
                  {gameState === "SETUP" && (
                    <InitialSetupScreen key="initialSetupScreen" onComplete={() => setGameState("MENU")} />
                  )}
                  {gameState === "MENU" && (
                    <div key="MENU" className="w-full h-full flex flex-col flex-1 panel-enter">
                      <MainMenu
                        onStart={startDraft}
                        onGuide={() => setGameState("GUIDE")}
                        onWhatIf={handleWhatIf}
                        onTimeTravel={() => setGameState("TIME_TRAVEL_SELECT")}
                        onQuickJourney={startQuickJourney}
                        onResumeJourney={(selectedSlot) => {
                          const slot = selectedSlot || (() => {
                            const activeSlotId = getActiveSlotId();
                            return activeSlotId ? loadFromSlot(activeSlotId) : null;
                          })();

                          if (slot && slot.player) {
                            setPlayer(slot.player);
                            if (slot.playerInfo) {
                              setPlayerInfo(slot.playerInfo);
                            }
                            setWhatIfMsg(slot.whatIfMsg || "");
                            setWhatIfScenario(slot.whatIfScenario || null);
                            const validResumeStates: GameState[] = [
                              "CAREER_JOURNEY",
                              "JOURNEY_CHOICE",
                              "RESULTS",
                              "WHAT_IF_PREVIEW",
                              "TIME_TRAVEL_PREVIEW",
                            ];
                            const targetState =
                              slot.gameState && validResumeStates.includes(slot.gameState as GameState)
                                ? (slot.gameState as GameState)
                                : "CAREER_JOURNEY";
                            setSlotSessionKey((k) => k + 1);
                            setGameState(targetState);
                            return;
                          }

                          const savedPlayer = getGameStorage().getItem("legacy_journey_active_player");
                          if (savedPlayer) {
                            try {
                              const parsedPlayer = JSON.parse(
                                savedPlayer,
                              ) as CustomPlayer;
                              setPlayer(parsedPlayer);
                              setPlayerInfo({
                                name: parsedPlayer.name || "Unknown",
                                nation: parsedPlayer.nation || "Unknown",
                                position: parsedPlayer.position || "ST",
                                objective:
                                  parsedPlayer.objective || "Win World Cup",
                                selectedGuide:
                                  parsedPlayer.selectedGuide || "None",
                                archetype: parsedPlayer.archetype || "Balanced",
                                height: parsedPlayer.height || 180,
                                weight: parsedPlayer.weight || 75,
                                bodyShape: parsedPlayer.bodyShape || "Average",
                                personality:
                                  parsedPlayer.personality || "Professional",
                                preferredFoot:
                                  parsedPlayer.preferredFoot || "Right",
                                startYear:
                                  parsedPlayer.startYear ||
                                  new Date().getFullYear(),
                                avatar: parsedPlayer.avatar,
                                shirtNumber: parsedPlayer.shirtNumber,
                                preferredNumber: parsedPlayer.shirtNumber ? parseInt(parsedPlayer.shirtNumber, 10) : undefined,
                              });
                              setGameState("CAREER_JOURNEY");
                            } catch (e) {
                              console.error(
                                "Failed to restore saved journey player",
                                e,
                              );
                              setGameState("CAREER_JOURNEY");
                            }
                          } else {
                            setGameState("CAREER_JOURNEY");
                          }
                        }}
                        onHOF={() => setGameState("HALL_OF_FAME")}
                        onRecords={() => setGameState("WORLD_RECORDS")}
                        onFrivolities={() => setGameState("FRIVOLITIES")}
                        onSettings={() => setGameState("SETTINGS")}
                        onQuiz={() => setGameState("QUIZ")}
                        onStartAgentCareer={() => {
                          setGameState("AGENT_CAREER");
                        }}
                        onStartScoutCareer={() => {
                          setGameState("SCOUT_CAREER");
                        }}
                        hallOfFame={hallOfFame}
                        onHallOfFameChange={(updated) => setHallOfFame(updated)}
                        onWipeSaveData={() => {
                          setHallOfFame([]);
                          setPlayer(null);
                          setAgentCareerSave(null);
                          setWhatIfMsg("");
                          setWhatIfScenario(null);
                          setGameState("MENU");
                        }}
                      />
                    </div>
                  )}

                  {gameState === "GUIDE" && (
                    <div key="GUIDE" className="w-full h-full flex flex-col flex-1 panel-enter">
                      <GuideScreen onBack={() => setGameState("MENU")} />
                    </div>
                  )}

                  {gameState === "DRAFTING" && (
                    <div key="DRAFTING" className="w-full flex-1 flex flex-col items-center justify-center panel-enter">
                      <DraftScreen
                        onComplete={handleDraftComplete}
                        targetPosition={playerInfo.position}
                        targetArchetype={playerInfo.archetype}
                        targetName={playerInfo.name}
                        selectedGuide={playerInfo.selectedGuide}
                        targetHeight={playerInfo.height}
                        targetWeight={playerInfo.weight}
                        targetBodyShape={playerInfo.bodyShape}
                        onCancel={() => setGameState("MENU")}
                      />
                    </div>
                  )}

                  {gameState === "TIME_TRAVEL_SELECT" && (
                    <div key="TIME_TRAVEL_SELECT" className="w-full flex-1 flex flex-col panel-enter">
                      <TimeTravelSelectScreen
                        onSelect={handleTimeTravelSelect}
                        onCancel={() => setGameState("MENU")}
                      />
                    </div>
                  )}

                  {gameState === "TIME_TRAVEL_PREVIEW" &&
                    player &&
                    whatIfScenario && (
                      <div key="TIME_TRAVEL_PREVIEW" className="w-full h-full flex items-center justify-center flex-1 panel-enter">
                        <WhatIfPreviewScreen
                          player={player}
                          msg={whatIfMsg}
                          scenario={whatIfScenario}
                          onSimulate={startFastSim}
                          onJourney={startCareerJourney}
                          onCancel={() => setGameState("TIME_TRAVEL_SELECT")}
                          onExitToMenu={() => setGameState("MENU")}
                        />
                      </div>
                    )}

                  {gameState === "WHAT_IF_PREVIEW" &&
                    player &&
                    whatIfScenario && (
                      <div key="WHAT_IF_PREVIEW" className="w-full h-full flex items-center justify-center flex-1 panel-enter">
                        <WhatIfPreviewScreen
                          player={player}
                          msg={whatIfMsg}
                          scenario={whatIfScenario}
                          onSimulate={startFastSim}
                          onJourney={startCareerJourney}
                          onCancel={() => setGameState("MENU")}
                        />
                      </div>
                    )}

                  {gameState === "JOURNEY_CHOICE" && player && (
                    <div key="JOURNEY_CHOICE" className="w-full flex-1 flex flex-col items-center justify-center pb-24 md:pb-8 panel-enter">
                      <div className="flex flex-col items-center justify-center w-full py-2 sm:py-6">
                        <div className="w-full max-w-[1440px] paper-bg border border-[var(--border-color)] rounded-2xl p-5 sm:p-8 shadow-sm overflow-hidden relative">
                          <div className="flex flex-col items-center justify-center mb-6 sm:mb-8">
                            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-emerald-600 dark:text-emerald-400 mb-2">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Prospect Evaluation Verified</span>
                            </div>
                            <h2 className="text-2xl sm:text-4xl font-display font-black text-[var(--text-primary)] text-center tracking-tight uppercase">
                              Scouting Report Complete
                            </h2>
                          </div>

                          <div className="flex flex-col md:flex-row gap-6 sm:gap-10 items-center justify-center">
                            {/* Final Card Display */}
                            <div className="relative w-full max-w-[300px] sm:w-80 h-auto shrink-0 group">
                              <div className="relative paper-darker border border-[var(--border-color)] rounded-xl p-5 sm:p-6 shadow-sm flex flex-col items-center overflow-hidden">
                                <div className="w-full flex justify-between items-start mb-4">
                                  <div className="flex flex-col items-center">
                                    <span className="text-4xl sm:text-5xl font-display font-black text-[var(--text-primary)]">
                                      {(() => {
                                        const posRating = getPositionalRatings(
                                          player.attributes,
                                        );
                                        if (player.ovr) return player.ovr;
                                        const pos = (
                                          player.position ||
                                          playerInfo.position ||
                                          "ST"
                                        ).toUpperCase();
                                        if (["ST", "CF"].includes(pos))
                                          return posRating.ST;
                                        if (
                                          [
                                            "LW",
                                            "RW",
                                            "LM",
                                            "RM",
                                            "WING",
                                          ].includes(pos)
                                        )
                                          return posRating.WING;
                                        if (["CAM", "AM"].includes(pos))
                                          return posRating.CAM;
                                        if (["CM"].includes(pos))
                                          return posRating.CM;
                                        if (["CDM", "DM"].includes(pos))
                                          return posRating.CDM;
                                        if (
                                          [
                                            "LB",
                                            "RB",
                                            "LWB",
                                            "RWB",
                                            "FB",
                                          ].includes(pos)
                                        )
                                          return posRating.FB;
                                        if (["CB"].includes(pos))
                                          return posRating.CB;
                                        if (["GK"].includes(pos))
                                          return posRating.GK;
                                        return Math.round(
                                          (
                                            Object.values(
                                              player.attributes || {},
                                            ) as number[]
                                          ).reduce(
                                            (a: number, b: number) => a + b,
                                            0,
                                          ) /
                                            (Object.keys(
                                              player.attributes || {},
                                            ).length || 1),
                                        );
                                      })()}
                                    </span>
                                    <span className="text-xs uppercase font-bold text-[var(--text-muted)]">
                                      OVR
                                    </span>
                                  </div>
                                  <div className="flex flex-col items-end gap-2">
                                    <img
                                      src={getNationFlagUrl(player.nation)}
                                      alt={player.nation}
                                      className="w-8 border border-[var(--border-color)] shadow-sm rounded-sm"
                                    />
                                  </div>
                                </div>

                                <div className="relative w-36 h-36 sm:w-40 sm:h-40 mb-4 flex-shrink-0 flex items-center justify-center">
                                  <div className="absolute inset-0 bg-indigo-500/10 rounded-full blur-md"></div>
                                  <PlayerAvatar
                                    avatarOpts={
                                      player.avatar || playerInfo.avatar
                                    }
                                    nationName={player.nation}
                                    size={140}
                                  />
                                </div>

                                <h3 className="text-xl sm:text-2xl font-black font-display text-[var(--text-primary)] text-center w-full truncate mb-1">
                                  {player.name}
                                </h3>
                                <p className="text-xs sm:text-sm font-bold tracking-widest text-indigo-600 dark:text-indigo-400 uppercase mb-4">
                                  {player.archetype}
                                </p>

                                <div className="w-full grid grid-cols-2 gap-x-4 gap-y-2 text-sm pt-4 border-t border-[var(--border-color)]">
                                  <div className="flex justify-between">
                                    <span className="text-[var(--text-muted)]">PAC</span>
                                    <span className="font-bold text-[var(--text-primary)]">
                                      {Math.round(
                                        (player.attributes.pace +
                                          player.attributes.acceleration) /
                                          2,
                                      )}
                                    </span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-[var(--text-muted)]">DRI</span>
                                    <span className="font-bold text-[var(--text-primary)]">
                                      {Math.round(
                                        (player.attributes.dribbling +
                                          player.attributes.ballControl +
                                          player.attributes.agility) /
                                          3,
                                      )}
                                    </span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-[var(--text-muted)]">SHO</span>
                                    <span className="font-bold text-[var(--text-primary)]">
                                      {Math.round(
                                        (player.attributes.finishing +
                                          player.attributes.longShots) /
                                          2,
                                      )}
                                    </span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-[var(--text-muted)]">DEF</span>
                                    <span className="font-bold text-[var(--text-primary)]">
                                      {Math.round(
                                        (player.attributes.tackling +
                                          player.attributes
                                            .defensiveAwareness) /
                                          2,
                                      )}
                                    </span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-[var(--text-muted)]">PAS</span>
                                    <span className="font-bold text-[var(--text-primary)]">
                                      {Math.round(
                                        (player.attributes.passing +
                                          player.attributes.vision) /
                                          2,
                                      )}
                                    </span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-[var(--text-muted)]">PHY</span>
                                    <span className="font-bold text-[var(--text-primary)]">
                                      {Math.round(
                                        (player.attributes.strength +
                                          player.attributes.stamina) /
                                          2,
                                      )}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Stats & Actions */}
                            <div className="flex-1 flex flex-col justify-center max-w-md w-full relative z-10 min-w-0">
                              <div className="paper-darker p-4 sm:p-5 rounded-2xl border border-[var(--border-color)] mb-4 sm:mb-6">
                                <h4 className="text-xs uppercase tracking-widest font-bold text-[var(--text-muted)] mb-3 border-b border-[var(--border-color)] pb-2">
                                  Player Profile
                                </h4>
                                <div className="space-y-3">
                                  <div className="grid grid-cols-2 gap-4">
                                    <div>
                                      <p className="text-xs text-[var(--text-muted)] mb-1 leading-none uppercase font-bold">
                                        Potential Tier
                                      </p>
                                      <p className="text-sm font-black text-amber-600 dark:text-amber-400 font-display">
                                        {(() => {
                                          const potVal = getPotentialValue(player);
                                          const potTier = player.potentialTier || getPotentialTier(potVal);
                                          return `${potTier} (${potVal} POT)`;
                                        })()}
                                      </p>
                                    </div>
                                    <div>
                                      <p className="text-xs text-[var(--text-muted)] mb-1 leading-none uppercase font-bold">
                                        Resilience
                                      </p>
                                      <p className="text-sm font-bold text-[var(--text-primary)]">
                                        {player.hiddenAttributes.injuryRisk < 30
                                          ? "Ironman"
                                          : player.hiddenAttributes.injuryRisk <
                                              60
                                            ? "Average"
                                            : "Injury Prone"}{" "}
                                        /{" "}
                                        {player.hiddenAttributes.consistency >
                                        75
                                          ? "Consistent"
                                          : player.hiddenAttributes
                                                .consistency > 45
                                            ? "Variable"
                                            : "Streaky"}
                                      </p>
                                    </div>
                                  </div>
                                  <div>
                                    <p className="text-xs text-[var(--text-muted)] mb-1 leading-none uppercase font-bold">
                                      Top Attributes
                                    </p>
                                    <div className="flex gap-2 flex-wrap mb-3 text-xs sm:text-sm">
                                      {Object.entries(player.attributes)
                                        .sort((a: any, b: any) => b[1] - a[1])
                                        .slice(0, 3)
                                        .map(([attr, val]) => (
                                          <span
                                            key={attr}
                                            className="paper-bg text-[var(--text-secondary)] px-2 py-0.5 rounded border border-[var(--border-color)] font-medium"
                                          >
                                            <span className="text-[var(--text-muted)] capitalize mr-1">
                                              {attr
                                                .replace(/([A-Z])/g, " $1")
                                                .trim()}
                                              :
                                            </span>
                                            <span className="font-bold text-[var(--text-primary)]">
                                              {val}
                                            </span>
                                          </span>
                                        ))}
                                    </div>
                                  </div>
                                  <div>
                                    <p className="text-xs text-[var(--text-muted)] mb-1 leading-none uppercase font-bold">
                                      Best Hidden Traits
                                    </p>
                                    <div className="flex gap-2 flex-wrap">
                                      {(player.hiddenAttributes?.dynamicPotential ?? 0) >= 80 && (
                                        <span className="bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30 px-2 py-0.5 rounded text-xs font-bold">
                                          ⚡ High Dynamic Potential ({Math.round(player.hiddenAttributes.dynamicPotential!)})
                                        </span>
                                      )}
                                      {player.hiddenAttributes.clutchFactor >
                                        80 && (
                                        <span className="bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded text-xs font-bold">
                                          Clutch Player
                                        </span>
                                      )}
                                      {player.hiddenAttributes.longevity >
                                        80 && (
                                        <span className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded text-xs font-bold">
                                          High Longevity
                                        </span>
                                      )}
                                      {player.hiddenAttributes.leadership >
                                        80 && (
                                        <span className="bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-500/30 px-2 py-0.5 rounded text-xs font-bold">
                                          Natural Leader
                                        </span>
                                      )}
                                      {player.hiddenAttributes
                                        .bigMatchPerformance > 80 && (
                                        <span className="bg-purple-500/15 text-purple-700 dark:text-purple-300 border border-purple-500/30 px-2 py-0.5 rounded text-xs font-bold">
                                          Big Match Player
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                  {(player.chemistryBonuses ?? []).length >
                                    0 && (
                                    <div>
                                      <p className="text-xs text-[var(--text-muted)] mb-1 leading-none uppercase font-bold">
                                        Chemistry Active
                                      </p>
                                      <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                                        +{player.chemistryScore} overall boost
                                        applied
                                      </p>
                                    </div>
                                  )}
                                </div>
                              </div>

                              <div className="paper-darker p-4 sm:p-5 rounded-2xl border border-[var(--border-color)] mb-4 sm:mb-6">
                                <h4 className="text-xs uppercase tracking-widest font-bold text-[var(--text-muted)] mb-3 border-b border-[var(--border-color)] pb-2">
                                  Expected Path & Comparison
                                </h4>
                                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                                  <div className="flex items-center gap-3 w-full sm:w-auto">
                                    <div className="w-12 h-12 paper-bg rounded-full border border-[var(--border-color)] flex items-center justify-center text-xl overflow-hidden shrink-0">
                                      <img
                                        src={getNationFlagUrl(player.comparisonNation)}
                                        alt={player.comparisonNation}
                                        className="w-full h-full object-cover opacity-70"
                                      />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <p className="text-[10px] text-[var(--text-muted)] mb-0.5 leading-none uppercase tracking-widest font-bold">Statistical Match</p>
                                      <p className="text-sm font-bold text-indigo-600 dark:text-indigo-400 truncate tracking-wide">
                                        {player.comparisonPlayer || "Unknown"}
                                      </p>
                                    </div>
                                  </div>

                                  <div className="w-full sm:flex-1 grid grid-cols-3 gap-2 sm:border-l border-t sm:border-t-0 border-[var(--border-color)] sm:pl-4 pt-3 sm:pt-0 mt-1 sm:mt-0">
                                    <div>
                                      <p className="text-[10px] text-[var(--text-muted)] uppercase font-bold leading-none">Exp. Goals</p>
                                      <p className="text-sm font-bold text-[var(--text-primary)]">{(() => {
                                        const pos = player.position || "ST";
                                        const isAttacker = ["ST", "CF", "LW", "RW"].includes(pos);
                                        const isMid = ["CAM", "CM", "LM", "RM"].includes(pos);
                                        const isDef = ["CB", "LB", "RB", "CDM"].includes(pos);
                                        
                                        let base = 50;
                                        if (isAttacker) base = 300;
                                        if (isMid) base = 100;
                                        if (isDef) base = 25;
                                        
                                        const potVal = getPotentialValue(player);
                                        const mult = potVal >= 93 ? 2.2 : potVal >= 88 ? 1.55 : potVal >= 84 ? 1.2 : 1.0;
                                        return Math.floor(base * mult) + "+";
                                      })()}</p>
                                    </div>
                                    <div>
                                      <p className="text-[10px] text-[var(--text-muted)] uppercase font-bold leading-none">Exp. Apps</p>
                                      <p className="text-sm font-bold text-[var(--text-primary)]">{(() => {
                                        const ironman = player.hiddenAttributes.longevity >= 85 && player.hiddenAttributes.injuryRisk < 35;
                                        const potVal = getPotentialValue(player);
                                        const mult = potVal >= 90 ? 1.18 : 1.0;
                                        return Math.floor((ironman ? 640 : 460) * mult) + "+";
                                      })()}</p>
                                    </div>
                                    <div>
                                      <p className="text-[10px] text-[var(--text-muted)] uppercase font-bold leading-none">Peak Ceiling</p>
                                      <p className="text-sm font-bold font-mono text-emerald-600 dark:text-emerald-400 tabular-nums">{`${getPotentialValue(player)} POT`}</p>
                                    </div>
                                  </div>
                                </div>
                              </div>
                              <div className="hidden md:grid grid-cols-1 gap-3 mb-3">
                                <button
                                  type="button"
                                  onClick={startFastSim}
                                  className="min-h-[48px] bg-emerald-600 hover:bg-emerald-500 border border-emerald-500 rounded-xl py-3.5 font-black font-display tracking-widest text-white shadow-sm transition-colors flex items-center justify-center gap-3 cursor-pointer"
                                >
                                  <svg
                                    className="w-5 h-5 text-emerald-100"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={3}
                                      d="M13 10V3L4 14h7v7l9-11h-7z"
                                    />
                                  </svg>
                                  SIMULATE CAREER INSTANTLY
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setGameState("MENU")}
                                  className="min-h-[44px] paper-darker border border-[var(--border-color)] hover:border-[var(--theme-accent)] rounded-xl py-3 font-bold text-sm text-[var(--text-primary)] transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
                                >
                                  Back to Menu
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Sticky Mobile Action Bar */}
                      <div className="md:hidden sticky-mobile-bar paper-darker border-t border-[var(--border-color)] px-3 pt-2 flex items-center gap-2 shadow-lg">
                        <button
                          type="button"
                          onClick={() => setGameState("MENU")}
                          className="min-h-[44px] px-4 rounded-xl paper-bg border border-[var(--border-color)] text-[var(--text-secondary)] font-bold text-xs cursor-pointer"
                        >
                          Menu
                        </button>
                        <button
                          type="button"
                          onClick={startFastSim}
                          className="min-h-[44px] flex-1 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md cursor-pointer"
                        >
                          Simulate Career
                        </button>
                      </div>
                    </div>
                  )}

                  {gameState === "SIMULATING" && (
                    <div key="SIMULATING" className="w-full flex-1 flex flex-col items-center justify-center space-y-8 h-full min-h-[60vh] panel-enter">
                      <div
                        className={`w-16 h-16 border-4 ${player?.objective === "Rewrite History" ? "border-amber-500/30 border-t-amber-500 shadow-[0_0_30px_rgba(217,119,6,0.5)]" : "border-indigo-500/30 border-t-indigo-500"} rounded-full animate-spin`}
                      ></div>
                      <div className="text-center">
                        <h2
                          className={`text-3xl font-bold tracking-tight bg-gradient-to-r ${player?.objective === "Rewrite History" ? "from-amber-400 to-orange-400" : "from-indigo-400 to-cyan-400"}  text-[var(--text-primary)] mb-2`}
                        >
                          {player?.objective === "Rewrite History"
                            ? "Calculating New Timestream..."
                            : "Simulating Career..."}
                        </h2>
                        {whatIfMsg ? (
                          <p className="text-amber-600 text-xl font-bold font-display">
                            {whatIfMsg}
                          </p>
                        ) : (
                          <p className="text-slate-600 text-lg">
                            Generating transfers, matches, and trophies
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {gameState === "RESULTS" && player && (
                    <div key="RESULTS" className="w-full flex-1 pt-8 pb-16 panel-enter">
                      <CareerScreen
                        player={player}
                        onRestart={restart}
                        onBackToTimeTravel={
                          player.isTimeTravelCareer
                            ? () => setGameState("TIME_TRAVEL_SELECT")
                            : undefined
                        }
                        onSaveToHallOfFame={saveToHallOfFame}
                        isSaved={hallOfFame.some(
                          (h) =>
                            h.name === player.name &&
                            h.goatScore === player.goatScore &&
                            h.careerStats.totalGoals ===
                              player.careerStats.totalGoals,
                        )}
                      />
                    </div>
                  )}

                  {gameState === "CAREER_JOURNEY" && player && (
                    <div key="CAREER_JOURNEY" className="w-full flex-1 panel-enter">
                      <CareerJourneyScreen
                        key={`${player.name}-${slotSessionKey}`}
                        player={player}
                        onExit={() => {
                          // Allow user to return to menu and manually reload to resume
                          setGameState("MENU");
                        }}
                        onSwitchSlot={(slot) => {
                          setPlayer(slot.player);
                          if (slot.playerInfo) setPlayerInfo(slot.playerInfo);
                          setWhatIfMsg(slot.whatIfMsg || "");
                          setWhatIfScenario(slot.whatIfScenario || null);
                          setSlotSessionKey((k) => k + 1);
                          setGameState((slot.gameState as GameState) || "CAREER_JOURNEY");
                        }}
                        onRetire={(finalPlayer, finalState) => {
                          if (
                            whatIfScenario &&
                            whatIfScenario.baseTemplatePlayer
                          ) {
                            let baseSimulatedStats: any;
                            const baseName = typeof whatIfScenario.baseTemplatePlayer === "string"
                              ? whatIfScenario.baseTemplatePlayer
                              : whatIfScenario.baseTemplatePlayer?.name;
                            const wikiDb = REAL_LIFE_WIKIPEDIA_DB[whatIfScenario.player] || (baseName ? REAL_LIFE_WIKIPEDIA_DB[baseName] : undefined);

                            if (wikiDb) {
                              baseSimulatedStats = {
                                totalMatches: wikiDb.appearances || 0,
                                totalGoals: wikiDb.goals || 0,
                                totalAssists: wikiDb.assists || 0,
                                championsLeagues: wikiDb.championsLeagues || 0,
                                worldCups: wikiDb.worldCups || 0,
                                ballonDors: wikiDb.ballonDors || 0,
                                goldenBoots: wikiDb.goldenBoots || 0,
                                europeanGoldenShoes: wikiDb.europeanGoldenShoes || 0,
                              };
                            } else if (whatIfScenario.realStats) {
            baseSimulatedStats = {
              totalMatches: whatIfScenario.realStats.appearances || 0,
              totalGoals: whatIfScenario.realStats.goals || 0,
              totalAssists: whatIfScenario.realStats.assists || 0,
              championsLeagues: whatIfScenario.realStats.ucls || 0,
              worldCups: whatIfScenario.realStats.wcs || 0,
              ballonDors: whatIfScenario.realStats.bdos || 0,
              goldenBoots: whatIfScenario.realStats.goldenBoots || 0,
              europeanGoldenShoes:
                whatIfScenario.realStats.europeanGoldenShoes || 0,
            };
          } else {
            // Do not simulate, as it provides inaccurate/random baseline
            baseSimulatedStats = {
              totalMatches: 0,
              totalGoals: 0,
              totalAssists: 0,
              championsLeagues: 0,
              worldCups: 0,
              ballonDors: 0,
              goldenBoots: 0,
              europeanGoldenShoes: 0,
            };
          }
                            (finalPlayer as any).whatIfBaselineStats =
                              baseSimulatedStats;
                          }
                          const withStory = processCareerStoryline(finalPlayer);
                          saveToHallOfFame(withStory, finalState);
                          setPlayer(withStory);
                          setGameState("RESULTS");
                        }}
                      />
                    </div>
                  )}

                  {gameState === "HALL_OF_FAME" && (
                    <div key="HALL_OF_FAME" className="w-full h-full flex flex-col flex-1 panel-enter">
                      <HallOfFameScreen
                        hallOfFame={hallOfFame}
                        onBack={() => setGameState("MENU")}
                        onDeletePlayer={deleteFromHallOfFame}
                        onImportPlayer={saveToHallOfFame}
                      />
                    </div>
                  )}

                  {gameState === "WORLD_RECORDS" && (
                    <div key="WORLD_RECORDS" className="w-full h-full flex flex-col flex-1 panel-enter">
                      <WorldRecordsScreen onBack={() => setGameState("MENU")} />
                    </div>
                  )}

                  {gameState === "FRIVOLITIES" && (
                    <div key="FRIVOLITIES" className="w-full h-full flex flex-col flex-1 panel-enter">
                      <FrivolityExplorer
                        player={
                          player ||
                          ({
                            name: "Lars Sunder",
                            nation: "Germany",
                            position: "ST",
                            startClub: "Real Madrid",
                            careerSeasons: [],
                            attributes: {} as any,
                            hiddenAttributes: {} as any,
                            draftHistory: {} as any,
                            chemistryBonuses: [],
                            chemistryScore: 100,
                            archetype: "Striker",
                            careerStats: {} as any,
                            goatScore: 1000,
                            recordsBroken: [],
                          } as CustomPlayer)
                        }
                        state={undefined}
                        onBack={() => setGameState("MENU")}
                        onOpenMuseum={() => setGameState("HALL_OF_FAME")}
                        onOpenLegacyBook={() => setGameState("WORLD_RECORDS")}
                      />
                    </div>
                  )}

                  {gameState === "SETTINGS" && (
                    <div key="SETTINGS" className="w-full h-full flex flex-col flex-1 panel-enter">
                      <SettingsScreen
                        onBack={() => setGameState("MENU")}
                        onResetData={handleResetData}
                        hallOfFame={hallOfFame}
                        onImportHallOfFame={(data) => {
                          setHallOfFame(data);
                          getGameStorage().setItem("legacy_hall_of_fame",
                            JSON.stringify(data.slice(0, 50)),
                          );
                        }}
                        onHotReloadSaveData={() => {
                          hydrateFromStorage(true);
                          showToast("Career save restored without reloading!", "success");
                        }}
                      />
                    </div>
                  )}

                  {gameState === "AGENT_CAREER" && (
                    <div key="AGENT_CAREER" className="w-full h-full flex flex-col flex-1 panel-enter">
                      <AgentModeWrapper 
                        initialSave={agentCareerSave}
                        onExitToMainMenu={() => setGameState("MENU")}
                        onSetSave={(save) => {
                          setAgentCareerSave(save);
                          if (!save) {
                            getGameStorage().removeItem("legacy_active_agent_career");
                          } else if (save.sharedUniverseId) {
                            // Full multi-slot save is persisted inside IndexedDB by AgentModeWrapper
                            getGameStorage().removeItem("legacy_active_agent_career");
                          }
                        }}
                      />
                    </div>
                  )}

                  {gameState === "SCOUT_CAREER" && (
                    <div key="SCOUT_CAREER" className="w-full h-full flex flex-col flex-1 panel-enter">
                      <ScoutModeWrapper
                        onExitToMainMenu={() => setGameState("MENU")}
                      />
                    </div>
                  )}

                  {gameState === "QUIZ" && (
                    <div key="QUIZ" className="w-full h-full flex flex-col flex-1 panel-enter">
                      <FootballLegacyQuizHub
                        onBackToMainMenu={() => setGameState("MENU")}
                      />
                    </div>
                  )}
                </Suspense>
              </div>


            </div>
          )}
        {/* Editorial Global Notifications */}
        <AnimatePresence>
          {toast && (() => {
            const cleanMessage = toast.message
              .replace(/^[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F]+\s*/gu, "")
              .trim();
            const tone =
              toast.type === "success"
                ? {
                    bar: "bg-emerald-600 dark:bg-emerald-400",
                    iconWrap:
                      "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25",
                    label: "Confirmed",
                  }
                : toast.type === "warning"
                  ? {
                      bar: "bg-amber-600 dark:bg-amber-400",
                      iconWrap:
                        "bg-amber-500/12 text-amber-800 dark:text-amber-300 border-amber-500/25",
                      label: "Notice",
                    }
                  : {
                      bar: "bg-[var(--theme-accent)]",
                      iconWrap:
                        "bg-[var(--bg-secondary)] text-[var(--theme-accent)] border-[var(--border-color)]",
                      label: "Update",
                    };

            return (
              <motion.div
                key="global-toast"
                initial={{ opacity: 0, y: 18, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.98 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="fixed bottom-20 md:bottom-6 left-3 right-3 sm:left-auto sm:right-6 z-[999] sm:w-[368px] rounded-xl border border-[var(--border-color)] overflow-hidden shadow-[0_18px_40px_-14px_rgba(15,23,42,0.36)]"
                style={{ backgroundColor: "var(--bg-primary)" }}
              >
                <div className={`h-[2px] w-full ${tone.bar}`} />
                <div className="flex items-start gap-3 px-4 py-3.5">
                  <div
                    className={`shrink-0 w-7 h-7 rounded-lg border flex items-center justify-center mt-0.5 ${tone.iconWrap}`}
                  >
                    {toast.type === "success" && <CheckCircle2 className="w-4 h-4" />}
                    {toast.type === "warning" && <AlertTriangle className="w-4 h-4" />}
                    {toast.type === "info" && <Info className="w-4 h-4" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)] mb-0.5">
                      {tone.label}
                    </div>
                    <div className="text-[13px] font-medium leading-snug text-[var(--text-primary)] break-words">
                      {cleanMessage}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setToast(null)}
                    aria-label="Dismiss notification"
                    className="shrink-0 w-6 h-6 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] flex items-center justify-center transition-colors cursor-pointer -mr-1 -mt-0.5"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            );
          })()}

          {achievementToast && (
            <motion.div
              key="achievement-toast"
              initial={{ opacity: 0, y: -18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="fixed top-4 left-3 right-3 sm:left-auto sm:top-6 sm:right-6 z-[999] sm:w-[380px] rounded-xl border border-[var(--border-color)] overflow-hidden shadow-[0_20px_44px_-14px_rgba(15,23,42,0.38)]"
              style={{ backgroundColor: "var(--bg-primary)" }}
            >
              <div className="h-[2px] w-full bg-amber-500" />
              <div className="flex items-start gap-3.5 p-4">
                <div className="shrink-0">
                  <AchievementIcon
                    achievementId={achievementToast.id}
                    category={achievementToast.category}
                    iconStr={achievementToast.icon}
                    isUnlocked={true}
                    size="xl"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[10px] font-semibold tracking-[0.14em] uppercase text-amber-700 dark:text-amber-400 mb-0.5 flex items-center gap-1.5">
                    <Trophy className="w-3.5 h-3.5 shrink-0" />
                    <span>Achievement Unlocked</span>
                  </div>
                  <div className="font-display font-bold text-[15px] leading-snug mb-0.5 text-[var(--text-primary)] truncate">
                    {achievementToast.title}
                  </div>
                  <div className="text-xs text-[var(--text-muted)] line-clamp-2 leading-relaxed">
                    {achievementToast.description}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setAchievementToast(null)}
                  aria-label="Dismiss achievement notification"
                  className="shrink-0 w-6 h-6 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] flex items-center justify-center transition-colors cursor-pointer -mr-1 -mt-0.5"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        </div>
      </div>
      <CustomCursor />
      <GlobalTooltipLayer />
    </ErrorBoundary>
    </MotionConfig>
  );
}
