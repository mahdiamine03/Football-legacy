import { getGameStorage } from "./storage";
import imgCareerJourney from "../assets/images/mode_career_journey_1796900932299.webp";
import imgAgentCareer from "../assets/images/mode_agent_career_1796901019105.webp";
import imgScoutCareer from "../assets/images/mode_scout_career.webp";
import imgLegendDraft from "../assets/images/mode_legend_draft_1796900953023.webp";
import imgTimeTraveler from "../assets/images/mode_time_traveler_1796901019896.webp";
import imgWhatIfSandbox from "../assets/images/mode_whatif_sandbox_1796900943409.webp";
import imgQuizArena from "../assets/images/mode_quiz_arena_1796900944609.webp";

export type TutorialId =
  | "launch_modes"
  | "career_journey"
  | "agent_career"
  | "scout_career"
  | "draft"
  | "time_travel"
  | "sandbox"
  | "quiz"
  // Career Journey in-tab tours
  | "journey_tab_training"
  | "journey_tab_agent"
  | "journey_tab_transfer_market"
  | "journey_tab_sponsors"
  | "journey_tab_interviews"
  | "journey_tab_social"
  | "journey_tab_assets"
  | "journey_tab_lifestyle"
  | "journey_tab_lookbook"
  | "journey_tab_player_card"
  | "journey_tab_international"
  // Agent Career in-tab tours
  | "agent_tab_actions"
  | "agent_tab_calendar"
  | "agent_tab_roster"
  | "agent_tab_scouting"
  | "agent_tab_transfers"
  | "agent_tab_contracts"
  | "agent_tab_sponsors"
  | "agent_tab_clubs"
  | "agent_tab_matches"
  | "agent_tab_inbox"
  | "agent_tab_headquarters"
  | "agent_tab_leaderboard"
  | "agent_tab_legacy"
  // Scout Career in-tab tours
  | "scout_tab_matches"
  | "scout_tab_discover"
  | "scout_tab_dossiers"
  | "scout_tab_assignments"
  | "scout_tab_recruitment"
  | "scout_tab_department"
  // Time Traveler in-tab tour
  | "tt_tab_custom"
  // Football Legacy Quiz sub-mode tours
  | "quiz_tab_gauntlet"
  | "quiz_tab_millionaire"
  | "quiz_tab_challenges"
  | "quiz_tab_mastery";

export const TUTORIAL_STORAGE_KEY = "legacy_tutorials_seen";

export const MODE_ARTWORK = {
  career_journey: imgCareerJourney,
  agent_career: imgAgentCareer,
  scout_career: imgScoutCareer,
  draft: imgLegendDraft,
  time_travel: imgTimeTraveler,
  sandbox: imgWhatIfSandbox,
  quiz: imgQuizArena,
} as const;

export interface TutorialMetaItem {
  id: TutorialId;
  title: string;
  subtitle: string;
  modeLabel: string;
  accentColor: string;
  gameStateTarget?: string;
}

export const TUTORIAL_REGISTRY: TutorialMetaItem[] = [
  {
    id: "launch_modes",
    title: "All Game Modes Overview",
    subtitle: "How to play and progress across every Football Legacy mode, save slot, and archive.",
    modeLabel: "Main Menu",
    accentColor: "#b45309",
    gameStateTarget: "MENU",
  },
  {
    id: "career_journey",
    title: "Career Journey Tour",
    subtitle: "How to spend Action Points, develop OVR, negotiate contracts, and progress season by season to GOAT status.",
    modeLabel: "Career Journey",
    accentColor: "#2563eb",
    gameStateTarget: "CAREER_JOURNEY",
  },
  {
    id: "agent_career",
    title: "Agent Career Tour",
    subtitle: "How to sign clients, pass FIFA exams, negotiate deals, upgrade HQ, and climb rival agency rankings.",
    modeLabel: "Agent Career",
    accentColor: "#d97706",
    gameStateTarget: "AGENT_CAREER",
  },
  {
    id: "scout_career",
    title: "Scout Career Tour",
    subtitle: "How to attend matches, deepen 4-stage dossiers, fulfill club briefs, win transfer windows, and lead a scouting department.",
    modeLabel: "Scout Career",
    accentColor: "#10b981",
    gameStateTarget: "SCOUT_CAREER",
  },
  {
    id: "draft",
    title: "Legend Draft Tour",
    subtitle: "How to draft attributes from legends, stack Chemistry bonuses, and launch your prospect into a career.",
    modeLabel: "Legend Draft",
    accentColor: "#7c3aed",
    gameStateTarget: "DRAFTING",
  },
  {
    id: "time_travel",
    title: "Time Traveler Tour",
    subtitle: "How to pick curated 1950s–2020s timelines or engineer custom cross-era careers and compare real history.",
    modeLabel: "Time Traveler",
    accentColor: "#ea580c",
    gameStateTarget: "TIME_TRAVEL_SELECT",
  },
  {
    id: "sandbox",
    title: "Custom Sandbox Tour",
    subtitle: "How to sculpt any player's peak OVR curve, traits, and durability, then simulate or play the timeline.",
    modeLabel: "What-If Sandbox",
    accentColor: "#0d9488",
    gameStateTarget: "MENU",
  },
  {
    id: "quiz",
    title: "Football Legacy Quiz Tour",
    subtitle: "How to climb Football IQ ranks via Gauntlet, €1M Millionaire, 10 Challenges, Daily Cups, and Mastery Radar.",
    modeLabel: "Quiz Arena",
    accentColor: "#ca8a04",
    gameStateTarget: "QUIZ",
  },
];

export type TutorialSeenMap = Partial<Record<TutorialId, boolean>>;

export function getSeenTutorials(): TutorialSeenMap {
  try {
    const raw = getGameStorage().getItem(TUTORIAL_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object") {
      return parsed as TutorialSeenMap;
    }
    return {};
  } catch {
    return {};
  }
}

export function hasSeenTutorial(id: TutorialId): boolean {
  const map = getSeenTutorials();
  return map[id] === true;
}

export function markTutorialSeen(id: TutorialId): TutorialSeenMap {
  const current = getSeenTutorials();
  const next: TutorialSeenMap = { ...current, [id]: true };
  try {
    getGameStorage().setItem(TUTORIAL_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Non-fatal fallback
  }
  return next;
}

export function resetSingleTutorial(id: TutorialId): TutorialSeenMap {
  const current = getSeenTutorials();
  const next: TutorialSeenMap = { ...current };
  delete next[id];
  try {
    getGameStorage().setItem(TUTORIAL_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Non-fatal fallback
  }
  return next;
}

export function resetAllTutorials(): TutorialSeenMap {
  try {
    getGameStorage().setItem(TUTORIAL_STORAGE_KEY, JSON.stringify({}));
  } catch {
    // Non-fatal fallback
  }
  return {};
}

let modeArtworkPreloaded = false;
export function preloadModeArtwork(): void {
  if (modeArtworkPreloaded || typeof window === "undefined") return;
  modeArtworkPreloaded = true;
  Object.values(MODE_ARTWORK).forEach((src) => {
    const img = new Image();
    img.decoding = "async";
    img.src = src;
  });
}

preloadModeArtwork();
